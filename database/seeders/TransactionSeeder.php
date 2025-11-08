<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class TransactionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = Carbon::now();
        $today = $now->toDateString();
        $yesterday = $now->copy()->subDay()->toDateString();

        // Get first product if available
        $product = DB::table('products')->first();
        $productId = $product ? $product->id : null;

        // Get categories if available
        $categories = DB::table('product_categories')->limit(3)->get();
        $category1 = $categories->get(0)?->id ?? null;
        $category2 = $categories->get(1)?->id ?? null;

        // Sample transactions
        $transactions = [
            // Capital injection
            [
                'transaction_code' => 'TRX-' . date('Ymd') . '-001',
                'type' => 'capital_injection',
                'amount' => 5000000,
                'description' => 'Modal awal untuk bisnis',
                'category_id' => null,
                'product_id' => null,
                'transaction_date' => $yesterday,
                'is_cutoff_processed' => false,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ];

        // Add income transactions only if we have a product
        if ($productId) {
            $transactions[] = [
                'transaction_code' => 'TRX-' . date('Ymd') . '-002',
                'type' => 'income',
                'amount' => 150000,
                'description' => 'Penjualan produk',
                'category_id' => $category1,
                'product_id' => $productId,
                'transaction_date' => $today,
                'is_cutoff_processed' => false,
                'created_at' => $now,
                'updated_at' => $now,
            ];

            $transactions[] = [
                'transaction_code' => 'TRX-' . date('Ymd') . '-003',
                'type' => 'income',
                'amount' => 200000,
                'description' => 'Penjualan produk',
                'category_id' => $category1,
                'product_id' => $productId,
                'transaction_date' => $today,
                'is_cutoff_processed' => false,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        // Add expense transactions
        $transactions[] = [
            'transaction_code' => 'TRX-' . date('Ymd') . '-004',
            'type' => 'expense',
            'amount' => 50000,
            'description' => 'Beli stok',
            'category_id' => $category1,
            'product_id' => null,
            'transaction_date' => $today,
            'is_cutoff_processed' => false,
            'created_at' => $now,
            'updated_at' => $now,
        ];

        $transactions[] = [
            'transaction_code' => 'TRX-' . date('Ymd') . '-005',
            'type' => 'expense',
            'amount' => 25000,
            'description' => 'Biaya operasional',
            'category_id' => $category2,
            'product_id' => null,
            'transaction_date' => $today,
            'is_cutoff_processed' => false,
            'created_at' => $now,
            'updated_at' => $now,
        ];

        DB::table('transactions')->insert($transactions);

        // Note: Capital balances are now managed through the cutoff system
        // No need to manually update capital_balances table
    }
}
