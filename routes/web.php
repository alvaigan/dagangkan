<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\ProductCategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\FeeRecipientController;
use App\Http\Controllers\ProfitSharingConfigController;
use App\Http\Controllers\CutoffController;
use App\Http\Controllers\InvestorController;
use App\Http\Controllers\InvestorReturnController;

Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
Route::get('/transactions/export', [TransactionController::class, 'export'])->name('transactions.export');
Route::resource('transactions', TransactionController::class);

// Settings routes
Route::get('/settings', [SettingsController::class, 'index'])->name('settings.index');

// Category management routes
Route::get('/settings/categories', [ProductCategoryController::class, 'index'])->name('settings.categories');
Route::post('/settings/categories', [ProductCategoryController::class, 'store']);
Route::put('/settings/categories/{category}', [ProductCategoryController::class, 'update'])->name('settings.categories.update');
Route::delete('/settings/categories/{category}', [ProductCategoryController::class, 'destroy'])->name('settings.categories.destroy');

// Product management routes
Route::get('/settings/products', [ProductController::class, 'index'])->name('settings.products');
Route::get('/settings/products/create', [ProductController::class, 'create'])->name('settings.products.create');
Route::post('/settings/products', [ProductController::class, 'store'])->name('settings.products.store');
Route::get('/settings/products/{product}/edit', [ProductController::class, 'edit'])->name('settings.products.edit');
Route::put('/settings/products/{product}', [ProductController::class, 'update'])->name('settings.products.update');
Route::delete('/settings/products/{product}', [ProductController::class, 'destroy'])->name('settings.products.destroy');

// Fee Recipients management routes
Route::get('/settings/fee-recipients', [FeeRecipientController::class, 'index'])->name('settings.fee-recipients');
Route::post('/settings/fee-recipients', [FeeRecipientController::class, 'store'])->name('settings.fee-recipients.store');
Route::put('/settings/fee-recipients/{feeRecipient}', [FeeRecipientController::class, 'update'])->name('settings.fee-recipients.update');
Route::delete('/settings/fee-recipients/{feeRecipient}', [FeeRecipientController::class, 'destroy'])->name('settings.fee-recipients.destroy');

// Profit Sharing Config routes
Route::get('/settings/profit-sharing', [ProfitSharingConfigController::class, 'index'])->name('settings.profit-sharing');
Route::post('/settings/profit-sharing', [ProfitSharingConfigController::class, 'store'])->name('settings.profit-sharing.store');
Route::put('/settings/profit-sharing/{profitSharingConfig}', [ProfitSharingConfigController::class, 'update'])->name('settings.profit-sharing.update');
Route::delete('/settings/profit-sharing/{profitSharingConfig}', [ProfitSharingConfigController::class, 'destroy'])->name('settings.profit-sharing.destroy');

// Cutoff routes
Route::get('/cutoff', [CutoffController::class, 'index'])->name('cutoff.index');
Route::get('/cutoff/create', [CutoffController::class, 'create'])->name('cutoff.create');
Route::post('/cutoff/preview', [CutoffController::class, 'preview'])->name('cutoff.preview');
Route::post('/cutoff', [CutoffController::class, 'store'])->name('cutoff.store');
Route::get('/cutoff/{cutoffPeriod}', [CutoffController::class, 'show'])->name('cutoff.show');
Route::delete('/cutoff/{cutoffPeriod}', [CutoffController::class, 'destroy'])->name('cutoff.destroy');

// Investor Management routes
Route::get('/investors', [InvestorController::class, 'index'])->name('investors.index');
Route::get('/investors/create', [InvestorController::class, 'create'])->name('investors.create');
Route::post('/investors', [InvestorController::class, 'store'])->name('investors.store');
Route::get('/investors/export', [InvestorController::class, 'export'])->name('investors.export');
Route::get('/investors/{investor}', [InvestorController::class, 'show'])->name('investors.show');
Route::get('/investors/{investor}/edit', [InvestorController::class, 'edit'])->name('investors.edit');
Route::put('/investors/{investor}', [InvestorController::class, 'update'])->name('investors.update');
Route::delete('/investors/{investor}', [InvestorController::class, 'destroy'])->name('investors.destroy');
Route::patch('/investors/{investor}/toggle-status', [InvestorController::class, 'toggleStatus'])->name('investors.toggle-status');
Route::get('/investors/{investor}/returns', [InvestorController::class, 'returns'])->name('investors.returns');

// Investor Returns routes
Route::patch('/investor-returns/{return}/mark-paid', [InvestorReturnController::class, 'markPaid'])->name('investor-returns.mark-paid');
Route::patch('/investor-returns/{return}/update-notes', [InvestorReturnController::class, 'updateNotes'])->name('investor-returns.update-notes');

// Test endpoint for debugging cutoff
Route::get('/test-cutoff-data', function() {
    try {
        $config = \App\Models\ProfitSharingConfig::where('is_active', 1)->first();

        if (!$config) {
            return response()->json([
                'success' => false,
                'error' => 'No active profit sharing config',
                'hint' => 'Go to /settings/profit-sharing and activate a config',
                'all_configs' => \App\Models\ProfitSharingConfig::all()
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
                'list' => $transactions->map(fn($t) => [
                    'id' => $t->id,
                    'amount' => $t->amount,
                    'date' => $t->transaction_date,
                    'product_id' => $t->product_id
                ])
            ],
            'products' => \App\Models\Product::with('feeAllocations.feeRecipient')->get()->map(fn($p) => [
                'id' => $p->id,
                'name' => $p->name,
                'cost_price' => $p->cost_price,
                'selling_price' => $p->selling_price,
                'profit_per_unit' => $p->profit_per_unit,
                'fee_allocations' => $p->feeAllocations->map(fn($a) => [
                    'recipient_id' => $a->fee_recipient_id,
                    'recipient_name' => $a->feeRecipient->name ?? 'Unknown',
                    'percentage' => $a->percentage
                ])
            ])
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'error' => $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine()
        ], 500);
    }
});
