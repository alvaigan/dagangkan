<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\ProductCategory;

class ProductCategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $categories = ProductCategory::withCount('transactions')
            ->orderBy('name')
            ->get();

        return Inertia::render('Settings/Categories', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:product_categories,name'],
            'transaction_type' => ['required', 'in:income,expense'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        ProductCategory::create($validated);

        return redirect()->route('settings.categories')
            ->with('success', 'Kategori berhasil ditambahkan.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ProductCategory $category)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:product_categories,name,' . $category->id],
            'transaction_type' => ['required', 'in:income,expense'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $category->update($validated);

        return redirect()->route('settings.categories')
            ->with('success', 'Kategori berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ProductCategory $category)
    {
        // Check if category has transactions
        if ($category->transactions()->count() > 0) {
            return redirect()->route('settings.categories')
                ->with('error', 'Kategori tidak dapat dihapus karena masih memiliki transaksi.');
        }

        $category->delete();

        return redirect()->route('settings.categories')
            ->with('success', 'Kategori berhasil dihapus.');
    }
}
