<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Transaction;
use App\Models\CutoffPeriod;
use App\Models\Product;

class DashboardController extends Controller
{
    public function index()
    {
        $request = request();

        // Get cutoff filter (cutoff_period_id) or default to "current" (unprocessed transactions)
        $cutoffPeriodId = $request->query('cutoff_period_id');

        // Get all cutoff periods for filter dropdown
        $cutoffPeriods = CutoffPeriod::where('status', 'completed')
            ->orderBy('end_date', 'desc')
            ->get()
            ->map(function ($period) {
                return [
                    'id' => $period->id,
                    'label' => date('d M Y', strtotime($period->start_date)) . ' - ' . date('d M Y', strtotime($period->end_date)),
                    'start_date' => $period->start_date,
                    'end_date' => $period->end_date,
                ];
            });

        // Determine if showing current data or specific cutoff period
        $isCurrentData = empty($cutoffPeriodId) || $cutoffPeriodId === 'current';

        $productsData = [];
        $transactions = [];
        $totalIncome = 0;
        $totalExpense = 0;
        $totalProfit = 0;
        $periodInfo = null;

        if ($isCurrentData) {
            // Show CURRENT data (unprocessed transactions since last cutoff)
            $lastCutoff = CutoffPeriod::where('status', 'completed')
                ->orderBy('end_date', 'desc')
                ->first();

            $startDate = $lastCutoff ? $lastCutoff->end_date : '2000-01-01';
            $endDate = now()->toDateString();

            $periodInfo = [
                'type' => 'current',
                'label' => 'Data Terkini (Belum Di-Cutoff)',
                'start_date' => $startDate,
                'end_date' => $endDate,
            ];

            // Get products with their transactions
            $products = Product::with([
                'transactions' => function ($query) use ($startDate) {
                    $query->where('is_cutoff_processed', false)
                        ->whereDate('transaction_date', '>', $startDate);
                }
            ])->get();

            foreach ($products as $product) {
                $income = $product->transactions->where('type', 'income')->sum('amount');
                $expense = $product->transactions->where('type', 'expense')->sum('amount');

                // Calculate quantity and profit
                $quantitySold = $product->selling_price > 0 ? $income / $product->selling_price : 0;
                $profit = $quantitySold * $product->profit_per_unit;

                if ($income > 0 || $expense > 0) {
                    $productsData[] = [
                        'id' => $product->id,
                        'code' => $product->product_code,
                        'name' => $product->name,
                        'capital_price' => (float) $product->cost_price,
                        'selling_price' => (float) $product->selling_price,
                        'income' => (float) $income,
                        'expense' => (float) $expense,
                        'quantity_sold' => (float) $quantitySold,
                        'profit' => (float) $profit,
                        'transaction_count' => $product->transactions->count(),
                    ];

                    $totalIncome += $income;
                    $totalExpense += $expense;
                    $totalProfit += $profit;
                }
            }

            // Get recent unprocessed transactions
            $transactions = Transaction::with(['product', 'category'])
                ->where('is_cutoff_processed', false)
                ->whereDate('transaction_date', '>', $startDate)
                ->orderBy('transaction_date', 'desc')
                ->orderBy('created_at', 'desc')
                ->take(20)
                ->get();

        } else {
            // Show SPECIFIC CUTOFF PERIOD data
            $cutoffPeriod = CutoffPeriod::with([
                'calculations.product',
                'calculations.feeDistributions.feeRecipient'
            ])->findOrFail($cutoffPeriodId);

            $periodInfo = [
                'type' => 'cutoff',
                'label' => 'Cutoff: ' . date('d M Y', strtotime($cutoffPeriod->start_date)) . ' - ' . date('d M Y', strtotime($cutoffPeriod->end_date)),
                'start_date' => $cutoffPeriod->start_date,
                'end_date' => $cutoffPeriod->end_date,
                'cutoff_id' => $cutoffPeriod->id,
            ];

            // Get products from cutoff calculations
            foreach ($cutoffPeriod->calculations as $calc) {
                $productsData[] = [
                    'id' => $calc->product_id,
                    'code' => $calc->product->product_code ?? '',
                    'name' => $calc->product->name ?? '',
                    'capital_price' => (float) ($calc->product->cost_price ?? 0),
                    'selling_price' => (float) ($calc->product->selling_price ?? 0),
                    'income' => (float) $calc->total_income_amount,
                    'expense' => 0, // Cutoff doesn't track expenses per product
                    'quantity_sold' => (float) $calc->quantity_sold,
                    'profit' => (float) $calc->total_profit,
                    'fee_amount' => (float) $calc->fee_amount,
                    'company_amount' => (float) $calc->company_amount,
                    'capital_amount' => (float) $calc->capital_amount,
                ];

                $totalIncome += $calc->total_income_amount;
                $totalProfit += $calc->total_profit;
            }

            // Get transactions from this cutoff period
            $transactions = Transaction::with(['product', 'category'])
                ->where('type', 'income')
                ->whereBetween('transaction_date', [$cutoffPeriod->start_date, $cutoffPeriod->end_date])
                ->orderBy('transaction_date', 'desc')
                ->orderBy('created_at', 'desc')
                ->take(20)
                ->get();

            // Get expenses for the same period (if any)
            $periodExpenses = Transaction::where('type', 'expense')
                ->whereBetween('transaction_date', [$cutoffPeriod->start_date, $cutoffPeriod->end_date])
                ->sum('amount');

            $totalExpense = $periodExpenses;
        }

        // Get current cash balance (not affected by filter)
        $currentCash = \App\Models\CashBalance::getCurrentBalance();

        // Calculate cash breakdown
        $cashBreakdown = $this->calculateCashBreakdown();

        // Calculate estimated cash after cutoff (only for current data)
        $estimatedCash = $currentCash;
        if ($isCurrentData) {
            // Get active profit sharing config
            $profitSharingConfig = \App\Models\ProfitSharingConfig::active()->first();
            if ($profitSharingConfig) {
                $companyPercentage = $profitSharingConfig->company_percentage / 100;
                $estimatedCashIncrease = $totalProfit * $companyPercentage;
                $estimatedCash = $currentCash + $estimatedCashIncrease;
            }
        }

        return Inertia::render('Dashboard', [
            'cutoff_periods' => $cutoffPeriods,
            'selected_cutoff' => $cutoffPeriodId,
            'is_current_data' => $isCurrentData,
            'period_info' => $periodInfo,
            'products_data' => $productsData,
            'transactions' => $transactions,
            'summary' => [
                'total_income' => (float) $totalIncome,
                'total_expense' => (float) $totalExpense,
                'total_profit' => (float) $totalProfit,
                'net' => (float) ($totalIncome - $totalExpense),
            ],
            'cash' => [
                'current_balance' => (float) $currentCash,
                'estimated_after_cutoff' => (float) $estimatedCash,
                'breakdown' => $cashBreakdown,
            ],
        ]);
    }

    /**
     * Calculate cash breakdown: company cash vs modal
     */
    private function calculateCashBreakdown()
    {
        // 1. Capital Injection (modal awal)
        $capitalInjection = Transaction::where('type', 'capital_injection')->sum('amount');

        // 2. Total Expenses (belanja/pengeluaran)
        $totalExpenses = Transaction::where('type', 'expense')->sum('amount');

        // 3. Modal yang kembali dari cutoff
        $modalKembali = \DB::table('cutoff_calculations')
            ->sum('capital_amount');

        // 4. Company Cash dari cutoff
        $companyCash = \DB::table('cutoff_calculations as cc')
            ->join('cutoff_periods as cp', 'cc.cutoff_period_id', '=', 'cp.id')
            ->selectRaw('SUM((cc.company_amount * cp.company_cash_percentage) / 100) as total_company_cash')
            ->value('total_company_cash') ?? 0;

        // Modal yang tersedia = Capital Injection + Modal Kembali - Expenses
        $availableModal =  $modalKembali - $totalExpenses;

        // Total kas = Modal Tersedia + Company Cash
        $totalCash = $availableModal + $companyCash;

        return [
            'capital_injection' => (float) $capitalInjection,
            'total_expenses' => (float) $totalExpenses,
            'modal_kembali' => (float) $modalKembali,
            'available_modal' => (float) $availableModal,
            'company_cash' => (float) $companyCash,
            'total_cash' => (float) $totalCash,
        ];
    }
}
