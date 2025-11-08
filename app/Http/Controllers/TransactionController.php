<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Transaction;
use App\Models\ProductCategory;
use App\Models\CutoffPeriod;
use Illuminate\Validation\Rule;

class TransactionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Transaction::with(['category', 'product']);

        // Search by transaction code or description
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('transaction_code', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter by date range
        if ($request->filled('start_date')) {
            $query->whereDate('transaction_date', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->whereDate('transaction_date', '<=', $request->end_date);
        }

        // Filter by type
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        $transactions = $query->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->withQueryString();

        // Get all cutoff periods to check if transaction is in cutoff
        $cutoffPeriods = CutoffPeriod::where('status', 'completed')
            ->select('start_date', 'end_date')
            ->get();

        // Add is_in_cutoff flag to each transaction
        $transactions->getCollection()->transform(function ($transaction) use ($cutoffPeriods) {
            $transaction->is_in_cutoff = $this->isTransactionInCutoff($transaction, $cutoffPeriods);
            return $transaction;
        });

        return Inertia::render('Transactions/Index', [
            'transactions' => $transactions,
            'filters' => $request->only(['search', 'start_date', 'end_date', 'type']),
        ]);
    }

    /**
     * Check if transaction is in a cutoff period
     */
    private function isTransactionInCutoff($transaction, $cutoffPeriods)
    {
        // For capital_injection, check if date is within any cutoff period
        // For others, check is_cutoff_processed flag
        if ($transaction->type === 'capital_injection') {
            foreach ($cutoffPeriods as $period) {
                if ($transaction->transaction_date >= $period->start_date &&
                    $transaction->transaction_date <= $period->end_date) {
                    return true;
                }
            }
            return false;
        }

        return $transaction->is_cutoff_processed;
    }

    /**
     * Export transactions to Excel
     */
    public function export(Request $request)
    {
        $query = Transaction::with(['category', 'product']);

        // Apply same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('transaction_code', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('start_date')) {
            $query->whereDate('transaction_date', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->whereDate('transaction_date', '<=', $request->end_date);
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        $transactions = $query->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();

        $cutoffPeriods = CutoffPeriod::where('status', 'completed')
            ->select('start_date', 'end_date')
            ->get();

        // Create CSV content
        $filename = 'transactions_' . date('Y-m-d_His') . '.csv';
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function() use ($transactions, $cutoffPeriods) {
            $file = fopen('php://output', 'w');

            // Add BOM for Excel UTF-8 support
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            // Header row
            fputcsv($file, [
                'Kode Transaksi',
                'Tanggal',
                'Tipe',
                'Kategori',
                'Produk',
                'Jumlah',
                'Deskripsi',
                'Status Cutoff',
            ]);

            // Data rows
            foreach ($transactions as $transaction) {
                $isInCutoff = $this->isTransactionInCutoff($transaction, $cutoffPeriods);

                $type = match($transaction->type) {
                    'income' => 'Pemasukan',
                    'expense' => 'Pengeluaran',
                    'capital_injection' => 'Injeksi Modal',
                    default => $transaction->type,
                };

                fputcsv($file, [
                    $transaction->transaction_code,
                    date('d/m/Y', strtotime($transaction->transaction_date)),
                    $type,
                    $transaction->category?->name ?? '-',
                    $transaction->product?->name ?? '-',
                    $transaction->amount,
                    $transaction->description ?? '-',
                    $isInCutoff ? 'Sudah Di-Cutoff' : 'Belum Di-Cutoff',
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $categories = ProductCategory::all();
        $products = \App\Models\Product::all();

        return Inertia::render('Transactions/Create', [
            'categories' => $categories,
            'products' => $products,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => ['required', Rule::in(['income', 'expense', 'capital_injection'])],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'description' => ['nullable', 'string', 'max:1000'],
            'category_id' => [
                Rule::requiredIf($request->type !== 'capital_injection'),
                'nullable',
                'exists:product_categories,id',
            ],
            'product_id' => ['nullable', 'exists:products,id'],
            'transaction_date' => ['required', 'date'],
        ]);

        // Validate category matches transaction type
        if (!empty($validated['category_id']) && $validated['type'] !== 'capital_injection') {
            $category = ProductCategory::find($validated['category_id']);

            // income harus kategori income (Penjualan)
            // expense harus kategori expense (Belanja/Operasional)
            $expectedType = $validated['type'] === 'income' ? 'income' : 'expense';

            if ($category && $category->transaction_type !== $expectedType) {
                return back()->withErrors([
                    'category_id' => 'Kategori tidak sesuai dengan jenis transaksi.'
                ])->withInput();
            }
        }

        $transaction = Transaction::create($validated);

        return redirect()->route('transactions.index')
            ->with('success', 'Transaksi berhasil ditambahkan dengan kode: ' . $transaction->transaction_code);
    }

    /**
     * Display the specified resource.
     */
    public function show(Transaction $transaction)
    {
        $transaction->load(['category', 'product']);

        return Inertia::render('Transactions/Show', [
            'transaction' => $transaction,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Transaction $transaction)
    {
        $categories = ProductCategory::all();
        $products = \App\Models\Product::all();

        return Inertia::render('Transactions/Edit', [
            'transaction' => $transaction,
            'categories' => $categories,
            'products' => $products,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Transaction $transaction)
    {
        $validated = $request->validate([
            'type' => ['required', Rule::in(['income', 'expense', 'capital_injection'])],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'description' => ['nullable', 'string', 'max:1000'],
            'category_id' => [
                Rule::requiredIf($request->type !== 'capital_injection'),
                'nullable',
                'exists:product_categories,id',
            ],
            'product_id' => ['nullable', 'exists:products,id'],
            'transaction_date' => ['required', 'date'],
        ]);

        // Validate category matches transaction type
        if (!empty($validated['category_id']) && $validated['type'] !== 'capital_injection') {
            $category = ProductCategory::find($validated['category_id']);

            $expectedType = $validated['type'] === 'income' ? 'income' : 'expense';

            if ($category && $category->transaction_type !== $expectedType) {
                return back()->withErrors([
                    'category_id' => 'Kategori tidak sesuai dengan jenis transaksi.'
                ])->withInput();
            }
        }

        $transaction->update($validated);

        return redirect()->route('transactions.index')
            ->with('success', 'Transaksi berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Transaction $transaction)
    {
        $transaction->delete();

        return redirect()->route('transactions.index')
            ->with('success', 'Transaksi berhasil dihapus.');
    }
}
