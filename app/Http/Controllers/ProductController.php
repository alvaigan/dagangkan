<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\FeeRecipient;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $products = Product::orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('Products/Index', [
            'products' => $products,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $feeRecipients = FeeRecipient::active()->orderBy('name')->get(['id', 'name']);

        return Inertia::render('Products/Create', [
            'feeRecipients' => $feeRecipients,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'unit' => ['nullable', 'string', 'max:50'],
            'cost_price' => ['required', 'numeric', 'min:0'],
            'selling_price' => ['required', 'numeric', 'min:0'],
            'allocations' => ['nullable', 'array'],
            'allocations.*.fee_recipient_id' => ['required_with:allocations', 'integer', 'exists:fee_recipients,id'],
            'allocations.*.percentage' => ['required_with:allocations', 'numeric', 'min:0', 'max:100'],
        ]);

        // Extract allocations separately to avoid mass-assign errors
        $allocations = collect($validated['allocations'] ?? [])->filter(function ($row) {
            return isset($row['fee_recipient_id']) && $row['fee_recipient_id'] && isset($row['percentage']);
        })->values();

        // Validate unique recipients and total <= 100
        if ($allocations->isNotEmpty()) {
            $total = $allocations->sum('percentage');
            if ($total > 100.0001) {
                return back()->withErrors(['allocations' => 'Total persentase alokasi tidak boleh melebihi 100%.'])->withInput();
            }
            $duplicates = $allocations->groupBy('fee_recipient_id')->filter(fn($g) => $g->count() > 1);
            if ($duplicates->isNotEmpty()) {
                return back()->withErrors(['allocations' => 'Penerima fee tidak boleh duplikat.'])->withInput();
            }
        }

        $product = Product::create(collect($validated)->except('allocations')->toArray());

        // Sync allocations to pivot table
        if ($allocations->isNotEmpty()) {
            $syncData = [];
            foreach ($allocations as $row) {
                $syncData[$row['fee_recipient_id']] = ['percentage' => $row['percentage']];
            }
            $product->feeRecipients()->sync($syncData);
        }

        return redirect()->route('settings.products')
            ->with('success', 'Produk berhasil ditambahkan dengan kode: ' . $product->product_code);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Product $product)
    {
        $product->load(['feeAllocations.feeRecipient']);
        $feeRecipients = FeeRecipient::active()->orderBy('name')->get(['id', 'name']);

        return Inertia::render('Products/Edit', [
            'product' => $product,
            'feeRecipients' => $feeRecipients,
            'currentAllocations' => $product->feeAllocations->map(fn($a) => [
                'fee_recipient_id' => $a->fee_recipient_id,
                'recipient_name' => optional($a->feeRecipient)->name,
                'percentage' => (float) $a->percentage,
            ]),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'unit' => ['nullable', 'string', 'max:50'],
            'cost_price' => ['required', 'numeric', 'min:0'],
            'selling_price' => ['required', 'numeric', 'min:0'],
            'allocations' => ['nullable', 'array'],
            'allocations.*.fee_recipient_id' => ['required_with:allocations', 'integer', 'exists:fee_recipients,id'],
            'allocations.*.percentage' => ['required_with:allocations', 'numeric', 'min:0', 'max:100'],
        ]);

        $allocations = collect($validated['allocations'] ?? [])->filter(function ($row) {
            return isset($row['fee_recipient_id']) && $row['fee_recipient_id'] && isset($row['percentage']);
        })->values();

        if ($allocations->isNotEmpty()) {
            $total = $allocations->sum('percentage');
            if ($total > 100.0001) {
                return back()->withErrors(['allocations' => 'Total persentase alokasi tidak boleh melebihi 100%.'])->withInput();
            }
            $duplicates = $allocations->groupBy('fee_recipient_id')->filter(fn($g) => $g->count() > 1);
            if ($duplicates->isNotEmpty()) {
                return back()->withErrors(['allocations' => 'Penerima fee tidak boleh duplikat.'])->withInput();
            }
        }

        $product->update(collect($validated)->except('allocations')->toArray());

        // Sync allocations
        $syncData = [];
        foreach ($allocations as $row) {
            $syncData[$row['fee_recipient_id']] = ['percentage' => $row['percentage']];
        }
        $product->feeRecipients()->sync($syncData);

        return redirect()->route('settings.products')
            ->with('success', 'Produk berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Product $product)
    {
        $product->delete();

        return redirect()->route('settings.products')
            ->with('success', 'Produk berhasil dihapus.');
    }
}
