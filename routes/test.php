<?php

use Illuminate\Support\Facades\Route;

Route::post('/test-cutoff-endpoint', function() {
    try {
        $config = \App\Models\ProfitSharingConfig::active()->first();

        if (!$config) {
            return response()->json([
                'success' => false,
                'error' => 'No active profit sharing config',
                'hint' => 'Go to /settings/profit-sharing and activate a config'
            ], 400);
        }

        $transactions = \App\Models\Transaction::where('type', 'income')
            ->where('is_cutoff_processed', false)
            ->whereBetween('transaction_date', ['2025-10-19', '2025-10-21'])
            ->get();

        return response()->json([
            'success' => true,
            'active_config' => [
                'name' => $config->name,
                'fee_percentage' => $config->fee_percentage,
                'company_percentage' => $config->company_percentage
            ],
            'unprocessed_transactions' => [
                'count' => $transactions->count(),
                'total_amount' => $transactions->sum('amount'),
                'transactions' => $transactions->map(fn($t) => [
                    'id' => $t->id,
                    'amount' => $t->amount,
                    'date' => $t->transaction_date,
                    'product_id' => $t->product_id
                ])
            ],
            'products' => \App\Models\Product::with('feeAllocations')->get()->map(fn($p) => [
                'id' => $p->id,
                'name' => $p->name,
                'cost_price' => $p->cost_price,
                'selling_price' => $p->selling_price,
                'profit_per_unit' => $p->profit_per_unit,
                'fee_allocations' => $p->feeAllocations->map(fn($a) => [
                    'recipient_id' => $a->fee_recipient_id,
                    'percentage' => $a->percentage
                ])
            ])
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString()
        ], 500);
    }
});
