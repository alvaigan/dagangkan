<?php

namespace App\Http\Controllers;

use App\Models\CutoffCalculation;
use App\Models\CutoffFeeDistribution;
use App\Models\CutoffPeriod;
use App\Models\Product;
use App\Models\ProfitSharingConfig;
use App\Models\Transaction;
use App\Models\CapitalBalance;
use App\Models\ManagementFeeBalance;
use App\Models\Investor;
use App\Models\InvestorReturn;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CutoffController extends Controller
{
    public function index()
    {
        $cutoffPeriods = CutoffPeriod::with('calculations.product')
            ->orderBy('end_date', 'desc')
            ->paginate(20);

        return Inertia::render('Cutoff/Index', [
            'cutoffPeriods' => $cutoffPeriods,
        ]);
    }

    public function create()
    {
        $profitSharingConfig = ProfitSharingConfig::active()->first();

        if (!$profitSharingConfig) {
            return redirect()->route('settings.profit-sharing')
                ->with('error', 'Harap atur konfigurasi profit sharing terlebih dahulu.');
        }

        // Get all products for selection
        $products = Product::orderBy('name')->get(['id', 'name', 'product_code']);

        return Inertia::render('Cutoff/Create', [
            'profitSharingConfig' => $profitSharingConfig,
            'products' => $products,
        ]);
    }

    /**
     * Preview cutoff calculations without saving
     */
    public function preview(Request $request)
    {
        $validated = $request->validate([
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'description' => ['nullable', 'string', 'max:1000'],
            'product_ids' => ['nullable', 'array'],
            'product_ids.*' => ['integer', 'exists:products,id'],
        ]);

        // DEBUG: Log received dates
        Log::info('Preview Request', [
            'start_date_raw' => $request->input('start_date'),
            'end_date_raw' => $request->input('end_date'),
            'start_date_validated' => $validated['start_date'],
            'end_date_validated' => $validated['end_date'],
        ]);

        // Get active profit sharing config
        $profitSharingConfig = ProfitSharingConfig::active()->first();

        if (!$profitSharingConfig) {
            return back()->withErrors(['error' => 'Konfigurasi profit sharing tidak ditemukan.']);
        }

        // Get products: specific selection OR all products
        $productsQuery = Product::with('feeAllocations.feeRecipient');

        if (!empty($validated['product_ids'])) {
            $productsQuery->whereIn('id', $validated['product_ids']);
        }

        $products = $productsQuery->get();

        $previewData = [];
        $totalFeeAmount = 0;
        $totalCompanyAmount = 0;
        $totalCapitalAmount = 0;
        $totalIncomeAmount = 0;

        foreach ($products as $product) {
            // Get income transactions for this product in the period
            $query = Transaction::where('type', 'income')
                ->where('product_id', $product->id)
                ->whereDate('transaction_date', '>=', $validated['start_date'])
                ->whereDate('transaction_date', '<=', $validated['end_date'])
                ->where('is_cutoff_processed', false);

            // DEBUG: Log query
            Log::info('Query for product ' . $product->id, [
                'sql' => $query->toSql(),
                'bindings' => $query->getBindings(),
            ]);

            $incomeTransactions = $query->get();

            if ($incomeTransactions->isEmpty()) {
                continue; // Skip products with no sales
            }

            $productIncomeAmount = $incomeTransactions->sum('amount');

            // Calculate quantity sold
            $quantitySold = $product->selling_price > 0
                ? $productIncomeAmount / $product->selling_price
                : 0;

            // Calculate total profit
            $totalProfit = $quantitySold * $product->profit_per_unit;

            // Calculate fee and company portions
            $feeAmount = $totalProfit * ($profitSharingConfig->fee_percentage / 100);
            $companyAmount = $totalProfit * ($profitSharingConfig->company_percentage / 100);

            // Calculate capital (income - profit)
            $capitalAmount = $productIncomeAmount - $totalProfit;

            // Calculate fee distributions
            $feeDistributions = [];
            if ($product->feeAllocations->isNotEmpty()) {
                foreach ($product->feeAllocations as $allocation) {
                    $recipientFee = $feeAmount * ($allocation->percentage / 100);
                    $feeDistributions[] = [
                        'recipient_name' => $allocation->feeRecipient->name,
                        'percentage' => $allocation->percentage,
                        'amount' => $recipientFee,
                    ];
                }
            }

            $previewData[] = [
                'product' => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'cost_price' => $product->cost_price,
                    'product_code' => $product->product_code,
                    'selling_price' => $product->selling_price,
                    'profit_per_unit' => $product->profit_per_unit,
                ],
                'total_income_amount' => $productIncomeAmount,
                'quantity_sold' => $quantitySold,
                'total_profit' => $totalProfit,
                'fee_amount' => $feeAmount,
                'company_amount' => $companyAmount,
                'capital_amount' => $capitalAmount,
                'fee_distributions' => $feeDistributions,
                'transaction_count' => $incomeTransactions->count(),
            ];

            $totalFeeAmount += $feeAmount;
            $totalCompanyAmount += $companyAmount;
            $totalCapitalAmount += $capitalAmount;
            $totalIncomeAmount += $productIncomeAmount;
        }

        if (empty($previewData)) {
            return back()->withErrors(['error' => 'Tidak ada transaksi penjualan yang belum di-cutoff untuk periode dan produk yang dipilih.']);
        }

        // Get active investors for distribution preview
        $activeInvestors = Investor::active()->get(['id', 'name', 'profit_share_percentage']);
        $totalInvestorPercentage = $activeInvestors->sum('profit_share_percentage');

        return Inertia::render('Cutoff/Preview', [
            'formData' => $validated,
            'profitSharingConfig' => $profitSharingConfig,
            'previewData' => $previewData,
            'activeInvestors' => $activeInvestors,
            'totalInvestorPercentage' => $totalInvestorPercentage,
            'summary' => [
                'total_income_amount' => $totalIncomeAmount,
                'total_fee_amount' => $totalFeeAmount,
                'total_company_amount' => $totalCompanyAmount,
                'total_capital_amount' => $totalCapitalAmount,
            ],
        ]);
    }

    /**
     * Confirm and save cutoff after preview
     */
    public function store(Request $request)
    {
        // Debug log incoming request
        Log::info('Cutoff Store Request', [
            'all_data' => $request->all(),
            'has_company_cash' => $request->has('company_cash_percentage'),
            'has_management_fee' => $request->has('management_fee_percentage'),
        ]);

        $validated = $request->validate([
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'description' => ['nullable', 'string', 'max:1000'],
            'product_ids' => ['nullable', 'array'], // Optional: specific products
            'product_ids.*' => ['integer', 'exists:products,id'],
            'company_cash_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'management_fee_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'investor_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        Log::info('After Validation', [
            'company_cash' => $validated['company_cash_percentage'],
            'management_fee' => $validated['management_fee_percentage'],
            'investor' => $validated['investor_percentage'],
            'total' => $validated['company_cash_percentage'] + $validated['management_fee_percentage'] + $validated['investor_percentage'],
            'equals_100' => ($validated['company_cash_percentage'] + $validated['management_fee_percentage'] + $validated['investor_percentage']) == 100,
        ]);

        // Validate split percentages total 100
        $totalDistribution = $validated['company_cash_percentage'] + $validated['management_fee_percentage'] + $validated['investor_percentage'];
        if ($totalDistribution != 100) {
            Log::warning('Split validation failed', [
                'total' => $totalDistribution,
            ]);
            return back()->withErrors(['error' => 'Total persentase distribusi kas perusahaan harus 100%.']);
        }

        // Validate investor distribution if investor_percentage > 0
        if ($validated['investor_percentage'] > 0) {
            $activeInvestors = Investor::active()->get();
            if ($activeInvestors->isEmpty()) {
                return back()->withErrors(['error' => 'Tidak ada investor aktif. Tambahkan investor terlebih dahulu atau set persentase investor ke 0.']);
            }

            $totalInvestorShare = $activeInvestors->sum('profit_share_percentage');
            if ($totalInvestorShare != 100) {
                return back()->withErrors(['error' => 'Total profit share investor harus 100%. Saat ini: ' . $totalInvestorShare . '%']);
            }
        }

        Log::info('Validation passed, proceeding with cutoff');

        // Get active profit sharing config
        $profitSharingConfig = ProfitSharingConfig::active()->first();

        if (!$profitSharingConfig) {
            return back()->withErrors(['error' => 'Konfigurasi profit sharing tidak ditemukan.']);
        }

        DB::beginTransaction();

        try {
            Log::info('Creating cutoff period...');

            // Create cutoff period
            $cutoffPeriod = CutoffPeriod::create([
                'start_date' => $validated['start_date'],
                'end_date' => $validated['end_date'],
                'description' => $validated['description'] ?? 'Cutoff periode ' . $validated['start_date'] . ' - ' . $validated['end_date'],
                'status' => 'pending',
                'company_cash_percentage' => $validated['company_cash_percentage'],
                'management_fee_percentage' => $validated['management_fee_percentage'],
                'investor_distribution_percentage' => $validated['investor_percentage'],
                'investor_total_amount' => 0, // Will be updated after calculating
            ]);

            Log::info('Cutoff period created', ['id' => $cutoffPeriod->id]);

            // Get products: specific selection OR all products
            $productsQuery = Product::with('feeAllocations.feeRecipient');

            if (!empty($validated['product_ids'])) {
                $productsQuery->whereIn('id', $validated['product_ids']);
            }

            $products = $productsQuery->get();

            Log::info('Products loaded', ['count' => $products->count()]);

            $totalCompanyAmount = 0;
            $totalCapitalAmount = 0;

            foreach ($products as $product) {
                // Get income transactions for this product in the period
                $incomeTransactions = Transaction::where('type', 'income')
                    ->where('product_id', $product->id)
                    ->whereDate('transaction_date', '>=', $validated['start_date'])
                    ->whereDate('transaction_date', '<=', $validated['end_date'])
                    ->where('is_cutoff_processed', false)
                    ->get();

                if ($incomeTransactions->isEmpty()) {
                    continue; // Skip products with no sales
                }

                $totalIncomeAmount = $incomeTransactions->sum('amount');

                // Calculate quantity sold
                $quantitySold = $product->selling_price > 0
                    ? $totalIncomeAmount / $product->selling_price
                    : 0;

                // Calculate total profit
                $totalProfit = $quantitySold * $product->profit_per_unit;

                // Calculate fee and company portions
                $feeAmount = $totalProfit * ($profitSharingConfig->fee_percentage / 100);
                $companyAmount = $totalProfit * ($profitSharingConfig->company_percentage / 100);

                // Calculate capital (income - profit)
                $capitalAmount = $totalIncomeAmount - $totalProfit;

                $totalCompanyAmount += $companyAmount;
                $totalCapitalAmount += $capitalAmount;

                // Create cutoff calculation
                $calculation = CutoffCalculation::create([
                    'cutoff_period_id' => $cutoffPeriod->id,
                    'product_id' => $product->id,
                    'total_income_amount' => $totalIncomeAmount,
                    'quantity_sold' => $quantitySold,
                    'selling_price' => $product->selling_price,
                    'profit_per_unit' => $product->profit_per_unit,
                    'total_profit' => $totalProfit,
                    'fee_amount' => $feeAmount,
                    'company_amount' => $companyAmount,
                    'capital_amount' => $capitalAmount,
                ]);

                // Distribute fees to recipients
                if ($product->feeAllocations->isNotEmpty()) {
                    foreach ($product->feeAllocations as $allocation) {
                        $recipientFee = $feeAmount * ($allocation->percentage / 100);

                        CutoffFeeDistribution::create([
                            'cutoff_calculation_id' => $calculation->id,
                            'fee_recipient_id' => $allocation->fee_recipient_id,
                            'percentage' => $allocation->percentage,
                            'amount' => $recipientFee,
                        ]);
                    }
                }
            }

            // Create capital balance entry (company amount goes to cash)
            CapitalBalance::create([
                'cutoff_period_id' => $cutoffPeriod->id,
                'balance' => $totalCompanyAmount,
                'description' => 'Kas dari cutoff periode ' . $validated['start_date'] . ' - ' . $validated['end_date'],
            ]);

            // Split company amount to cash, management fee, and investor
            $companyCashAmount = ($totalCompanyAmount * $validated['company_cash_percentage']) / 100;
            $managementFeeAmount = ($totalCompanyAmount * $validated['management_fee_percentage']) / 100;
            $investorTotalAmount = ($totalCompanyAmount * $validated['investor_percentage']) / 100;

            // Update cutoff period with investor total amount
            $cutoffPeriod->update(['investor_total_amount' => $investorTotalAmount]);

            // Distribute to investors if investor_percentage > 0
            if ($validated['investor_percentage'] > 0) {
                $activeInvestors = Investor::active()->get();

                foreach ($activeInvestors as $investor) {
                    $investorReturn = ($investorTotalAmount * $investor->profit_share_percentage) / 100;

                    InvestorReturn::create([
                        'cutoff_period_id' => $cutoffPeriod->id,
                        'investor_id' => $investor->id,
                        'return_amount' => $investorReturn,
                        'return_percentage' => $investor->profit_share_percentage,
                        'payment_status' => 'pending',
                    ]);
                }
            }

            // Add to cash balance: modal yang kembali + kas perusahaan
            \App\Models\CashBalance::addToBalance(
                $totalCapitalAmount + $companyCashAmount,
                'Modal kembali (Rp ' . number_format($totalCapitalAmount, 0, ',', '.') . ') + Kas perusahaan ' . $validated['company_cash_percentage'] . '% (Rp ' . number_format($companyCashAmount, 0, ',', '.') . ') dari cutoff periode ' . $validated['start_date'] . ' - ' . $validated['end_date']
            );

            // Add to management fee balance
            ManagementFeeBalance::addToBalance(
                $managementFeeAmount,
                'Fee manajemen (' . $validated['management_fee_percentage'] . '%) dari cutoff periode ' . $validated['start_date'] . ' - ' . $validated['end_date']
            );

            // Update cutoff period status
            $cutoffPeriod->update(['status' => 'completed']);

            // Mark transactions as processed (only for processed products)
            $processedProductIds = $products->pluck('id')->toArray();
            Transaction::where('type', 'income')
                ->whereIn('product_id', $processedProductIds)
                ->whereDate('transaction_date', '>=', $validated['start_date'])
                ->whereDate('transaction_date', '<=', $validated['end_date'])
                ->update(['is_cutoff_processed' => true]);

            DB::commit();

            Log::info('Cutoff completed successfully', ['cutoff_id' => $cutoffPeriod->id]);

            return redirect()->route('cutoff.show', $cutoffPeriod)
                ->with('success', 'Cutoff berhasil diproses.');

        } catch (\Exception $e) {
            DB::rollBack();

            Log::error('Cutoff creation failed', [
                'error' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString()
            ]);

            return back()->withErrors(['error' => 'Terjadi kesalahan: ' . $e->getMessage()]);
        }
    }

    public function show(CutoffPeriod $cutoffPeriod)
    {
        $cutoffPeriod->load([
            'calculations.product',
            'calculations.feeDistributions.feeRecipient',
            'capitalBalances',
            'investorReturns.investor'
        ]);

        $profitSharingConfig = ProfitSharingConfig::first();

        return Inertia::render('Cutoff/Show', [
            'cutoffPeriod' => $cutoffPeriod,
            'profitSharingConfig' => $profitSharingConfig,
        ]);
    }

    /**
     * Delete the latest cutoff period and rollback all changes
     */
    public function destroy($id)
    {
        DB::beginTransaction();

        try {
            $cutoffPeriod = CutoffPeriod::findOrFail($id);

            // Only allow deleting the latest cutoff
            $latestCutoff = CutoffPeriod::orderBy('id', 'desc')->first();
            if ($cutoffPeriod->id !== $latestCutoff->id) {
                return back()->with('error', 'Hanya cutoff terakhir yang dapat dihapus.');
            }

            Log::info("Starting cutoff deletion", ['cutoff_id' => $cutoffPeriod->id]);

            // 1. Calculate total impact on cash balance
            $totalModalKembali = DB::table('cutoff_calculations')
                ->where('cutoff_period_id', $cutoffPeriod->id)
                ->sum('capital_amount');

            $totalCompanyCash = DB::table('cutoff_calculations as cc')
                ->where('cutoff_period_id', $cutoffPeriod->id)
                ->selectRaw('SUM((company_amount * ' . $cutoffPeriod->company_cash_percentage . ') / 100)')
                ->value('SUM((company_amount * ' . $cutoffPeriod->company_cash_percentage . ') / 100)');

            $totalImpact = $totalModalKembali + $totalCompanyCash;

            Log::info("Calculated impact", [
                'modal_kembali' => $totalModalKembali,
                'company_cash' => $totalCompanyCash,
                'total_impact' => $totalImpact
            ]);

            // 2. Calculate management fee impact
            $totalManagementFee = DB::table('cutoff_calculations')
                ->where('cutoff_period_id', $cutoffPeriod->id)
                ->sum('fee_amount');

            // 3. Reset transactions is_cutoff_processed flag
            $affectedTransactions = Transaction::where('type', 'income')
                ->whereDate('transaction_date', '>=', $cutoffPeriod->start_date)
                ->whereDate('transaction_date', '<=', $cutoffPeriod->end_date)
                ->where('is_cutoff_processed', true)
                ->update(['is_cutoff_processed' => false]);

            Log::info("Reset transactions", ['count' => $affectedTransactions]);

            // 4. Delete cutoff fee distributions (cascade from calculations)
            DB::table('cutoff_fee_distributions')
                ->whereIn('cutoff_calculation_id', function($query) use ($cutoffPeriod) {
                    $query->select('id')
                        ->from('cutoff_calculations')
                        ->where('cutoff_period_id', $cutoffPeriod->id);
                })
                ->delete();

            // 5. Delete cutoff calculations
            $deletedCalculations = DB::table('cutoff_calculations')
                ->where('cutoff_period_id', $cutoffPeriod->id)
                ->delete();

            Log::info("Deleted calculations", ['count' => $deletedCalculations]);

            // 6. Delete capital balances
            $deletedCapitalBalances = DB::table('capital_balances')
                ->where('cutoff_period_id', $cutoffPeriod->id)
                ->delete();

            Log::info("Deleted capital balances", ['count' => $deletedCapitalBalances]);

            // 7. Update cash balance (subtract the impact)
            $cashBalance = DB::table('cash_balance')->first();
            $newCashBalance = $cashBalance->current_balance - $totalImpact;

            DB::table('cash_balance')->update([
                'current_balance' => $newCashBalance,
                'notes' => 'Rollback dari cutoff period ' . $cutoffPeriod->start_date . ' - ' . $cutoffPeriod->end_date . ' (deleted). ' .
                          'Dikurangi modal kembali Rp ' . number_format($totalModalKembali, 0, ',', '.') .
                          ' dan kas perusahaan Rp ' . number_format($totalCompanyCash, 0, ',', '.'),
                'updated_at' => now()
            ]);

            Log::info("Updated cash balance", [
                'old_balance' => $cashBalance->current_balance,
                'new_balance' => $newCashBalance
            ]);

            // 8. Update management fee balance (subtract the fee)
            if ($totalManagementFee > 0) {
                $feeBalance = ManagementFeeBalance::first();
                if ($feeBalance) {
                    $feeBalance->current_balance -= $totalManagementFee;
                    $feeBalance->notes = 'Rollback dari cutoff period ' . $cutoffPeriod->start_date . ' - ' . $cutoffPeriod->end_date . ' (deleted). ' .
                                        'Dikurangi management fee Rp ' . number_format($totalManagementFee, 0, ',', '.');
                    $feeBalance->save();

                    Log::info("Updated management fee balance", [
                        'amount_reduced' => $totalManagementFee,
                        'new_balance' => $feeBalance->current_balance
                    ]);
                }
            }

            // 9. Finally, delete the cutoff period itself
            $cutoffPeriod->delete();

            Log::info("Deleted cutoff period", ['cutoff_id' => $id]);

            DB::commit();

            return redirect()->route('cutoff.index')->with('success',
                'Cutoff berhasil dihapus. ' . $affectedTransactions . ' transaksi di-reset, ' .
                'cash balance dikurangi Rp ' . number_format($totalImpact, 0, ',', '.')
            );

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("Failed to delete cutoff", [
                'cutoff_id' => $id,
                'error' => $e->getMessage()
            ]);

            return back()->with('error', 'Gagal menghapus cutoff: ' . $e->getMessage());
        }
    }
}
