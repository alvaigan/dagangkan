<?php

namespace App\Http\Controllers;

use App\Models\Investor;
use App\Models\InvestorReturn;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Validation\Rule;

class InvestorController extends Controller
{
    /**
     * Display a listing of investors
     */
    public function index()
    {
        $investors = Investor::withCount('returns')
            ->with(['returns' => function ($query) {
                $query->select('investor_id')
                    ->selectRaw('SUM(return_amount) as total_returns')
                    ->selectRaw('SUM(CASE WHEN payment_status = "pending" THEN return_amount ELSE 0 END) as pending_returns')
                    ->selectRaw('SUM(CASE WHEN payment_status = "paid" THEN return_amount ELSE 0 END) as paid_returns')
                    ->groupBy('investor_id');
            }])
            ->orderBy('created_at', 'desc')
            ->get();

        // Calculate summary
        $activeInvestors = Investor::where('status', 'active')->count();
        $totalInvestment = Investor::where('status', 'active')->sum('investment_amount');
        $totalReturns = InvestorReturn::sum('return_amount');
        $pendingReturns = InvestorReturn::where('payment_status', 'pending')->sum('return_amount');
        $totalPercentage = Investor::where('status', 'active')->sum('profit_share_percentage');

        return Inertia::render('Investors/Index', [
            'investors' => $investors,
            'summary' => [
                'active_investors' => $activeInvestors,
                'total_investment' => $totalInvestment,
                'total_returns' => $totalReturns,
                'pending_returns' => $pendingReturns,
                'total_percentage' => $totalPercentage,
                'percentage_valid' => $totalPercentage == 100,
            ],
        ]);
    }

    /**
     * Show the form for creating a new investor
     */
    public function create()
    {
        $currentTotalPercentage = Investor::where('status', 'active')->sum('profit_share_percentage');
        $remainingPercentage = 100 - $currentTotalPercentage;

        return Inertia::render('Investors/Create', [
            'current_total_percentage' => $currentTotalPercentage,
            'remaining_percentage' => $remainingPercentage,
        ]);
    }

    /**
     * Store a newly created investor
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20'],
            'investment_amount' => ['required', 'numeric', 'min:0'],
            'profit_share_percentage' => [
                'required',
                'numeric',
                'min:0',
                'max:100',
                function ($attribute, $value, $fail) {
                    $currentTotal = Investor::where('status', 'active')->sum('profit_share_percentage');
                    $newTotal = $currentTotal + $value;

                    if ($newTotal > 100) {
                        $fail('Total persentase profit share melebihi 100%. Maksimal tersisa: ' . (100 - $currentTotal) . '%');
                    }
                },
            ],
            'investment_date' => ['required', 'date'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
            'notes' => ['nullable', 'string'],
        ]);

        // Calculate investment percentage
        $totalInvestment = Investor::where('status', 'active')->sum('investment_amount') + $validated['investment_amount'];
        $validated['investment_percentage'] = $totalInvestment > 0
            ? ($validated['investment_amount'] / $totalInvestment) * 100
            : 0;

        $investor = Investor::create($validated);

        return redirect()->route('investors.index')
            ->with('success', 'Investor berhasil ditambahkan: ' . $investor->name);
    }

    /**
     * Display the specified investor
     */
    public function show(Investor $investor)
    {
        $investor->load(['returns' => function ($query) {
            $query->with('cutoffPeriod')->orderBy('created_at', 'desc');
        }]);

        $stats = [
            'total_returns' => $investor->returns->sum('return_amount'),
            'paid_returns' => $investor->returns->where('payment_status', 'paid')->sum('return_amount'),
            'pending_returns' => $investor->returns->where('payment_status', 'pending')->sum('return_amount'),
            'total_cutoffs' => $investor->returns->count(),
        ];

        return Inertia::render('Investors/Show', [
            'investor' => $investor,
            'stats' => $stats,
        ]);
    }

    /**
     * Show the form for editing the specified investor
     */
    public function edit(Investor $investor)
    {
        $currentTotalPercentage = Investor::where('status', 'active')
            ->where('id', '!=', $investor->id)
            ->sum('profit_share_percentage');
        $remainingPercentage = 100 - $currentTotalPercentage;

        return Inertia::render('Investors/Edit', [
            'investor' => $investor,
            'current_total_percentage' => $currentTotalPercentage,
            'remaining_percentage' => $remainingPercentage,
        ]);
    }

    /**
     * Update the specified investor
     */
    public function update(Request $request, Investor $investor)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20'],
            'investment_amount' => ['required', 'numeric', 'min:0'],
            'profit_share_percentage' => [
                'required',
                'numeric',
                'min:0',
                'max:100',
                function ($attribute, $value, $fail) use ($investor) {
                    $currentTotal = Investor::where('status', 'active')
                        ->where('id', '!=', $investor->id)
                        ->sum('profit_share_percentage');
                    $newTotal = $currentTotal + $value;

                    if ($newTotal > 100) {
                        $fail('Total persentase profit share melebihi 100%. Maksimal tersisa: ' . (100 - $currentTotal) . '%');
                    }
                },
            ],
            'investment_date' => ['required', 'date'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
            'notes' => ['nullable', 'string'],
        ]);

        // Recalculate investment percentage
        $totalInvestment = Investor::where('status', 'active')
            ->where('id', '!=', $investor->id)
            ->sum('investment_amount') + $validated['investment_amount'];
        $validated['investment_percentage'] = $totalInvestment > 0
            ? ($validated['investment_amount'] / $totalInvestment) * 100
            : 0;

        $investor->update($validated);

        return redirect()->route('investors.index')
            ->with('success', 'Investor berhasil diperbarui: ' . $investor->name);
    }

    /**
     * Remove the specified investor
     */
    public function destroy(Investor $investor)
    {
        // Check if investor has returns
        if ($investor->returns()->count() > 0) {
            return back()->withErrors([
                'delete' => 'Tidak dapat menghapus investor yang sudah memiliki history return. Ubah status menjadi inactive sebagai gantinya.'
            ]);
        }

        $name = $investor->name;
        $investor->delete();

        return redirect()->route('investors.index')
            ->with('success', 'Investor berhasil dihapus: ' . $name);
    }

    /**
     * Toggle investor status
     */
    public function toggleStatus(Investor $investor)
    {
        $newStatus = $investor->status === 'active' ? 'inactive' : 'active';

        // If activating, check if total percentage will exceed 100%
        if ($newStatus === 'active') {
            $currentTotal = Investor::where('status', 'active')->sum('profit_share_percentage');
            $newTotal = $currentTotal + $investor->profit_share_percentage;

            if ($newTotal > 100) {
                return back()->withErrors([
                    'status' => 'Tidak dapat mengaktifkan investor. Total persentase akan melebihi 100%.'
                ]);
            }
        }

        $investor->update(['status' => $newStatus]);

        return back()->with('success', 'Status investor berhasil diubah');
    }

    /**
     * Export investors to Excel/CSV
     */
    public function export()
    {
        $investors = Investor::with(['returns'])->orderBy('name')->get();

        $filename = 'investors_' . date('Y-m-d_His') . '.csv';
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function() use ($investors) {
            $file = fopen('php://output', 'w');

            // Add BOM for Excel UTF-8 support
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            // Header row
            fputcsv($file, [
                'Nama',
                'Email',
                'Telepon',
                'Jumlah Investasi',
                'Persentase Investasi',
                'Persentase Profit Share',
                'Tanggal Investasi',
                'Status',
                'Total Return',
                'Return Pending',
                'Return Dibayar',
                'Catatan',
            ]);

            // Data rows
            foreach ($investors as $investor) {
                $totalReturns = $investor->returns->sum('return_amount');
                $pendingReturns = $investor->returns->where('payment_status', 'pending')->sum('return_amount');
                $paidReturns = $investor->returns->where('payment_status', 'paid')->sum('return_amount');

                fputcsv($file, [
                    $investor->name,
                    $investor->email ?? '-',
                    $investor->phone ?? '-',
                    $investor->investment_amount,
                    number_format($investor->investment_percentage, 2) . '%',
                    number_format($investor->profit_share_percentage, 2) . '%',
                    date('d/m/Y', strtotime($investor->investment_date)),
                    $investor->status === 'active' ? 'Aktif' : 'Tidak Aktif',
                    $totalReturns,
                    $pendingReturns,
                    $paidReturns,
                    $investor->notes ?? '-',
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Display investor returns history
     */
    public function returns(Investor $investor)
    {
        $returns = InvestorReturn::where('investor_id', $investor->id)
            ->with('cutoffPeriod')
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        $stats = [
            'total_returns' => $investor->returns->sum('return_amount'),
            'paid_returns' => $investor->returns->where('payment_status', 'paid')->sum('return_amount'),
            'pending_returns' => $investor->returns->where('payment_status', 'pending')->sum('return_amount'),
        ];

        return Inertia::render('Investors/Returns', [
            'investor' => $investor,
            'returns' => $returns,
            'stats' => $stats,
        ]);
    }
}
