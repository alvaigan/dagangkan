#!/usr/bin/env php
<?php
/**
 * Cash Reconciliation Script
 *
 * Script ini digunakan untuk validasi dan reconciliation saldo kas
 * dengan saldo fisik yang sebenarnya.
 *
 * Usage:
 *   php reconcile-cash.php
 */

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

echo "╔════════════════════════════════════════════════════════════════╗\n";
echo "║              CASH RECONCILIATION CHECKER                       ║\n";
echo "╚════════════════════════════════════════════════════════════════╝\n\n";

// 1. Get System Data
$capitalInjection = DB::table('transactions')
    ->where('type', 'capital_injection')
    ->sum('amount');

$totalExpenses = DB::table('transactions')
    ->where('type', 'expense')
    ->sum('amount');

$modalKembali = DB::table('cutoff_calculations')
    ->sum('capital_amount');

$companyCash = DB::table('cutoff_calculations as cc')
    ->join('cutoff_periods as cp', 'cc.cutoff_period_id', '=', 'cp.id')
    ->selectRaw('SUM((cc.company_amount * cp.company_cash_percentage) / 100) as total')
    ->value('total') ?? 0;

$availableModal = $capitalInjection + $modalKembali - $totalExpenses;
$totalCashCalculated = $availableModal + $companyCash;
$cashBalanceDB = DB::table('cash_balance')->value('current_balance');

// 2. Display System Data
echo "📊 DATA SISTEM:\n";
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
echo sprintf("  Capital Injection:    Rp %s\n", number_format($capitalInjection, 0, ',', '.'));
echo sprintf("  Total Expenses:       Rp %s\n", number_format($totalExpenses, 0, ',', '.'));
echo sprintf("  Modal Kembali:        Rp %s\n", number_format($modalKembali, 0, ',', '.'));
echo sprintf("  Company Cash:         Rp %s\n", number_format($companyCash, 0, ',', '.'));
echo "\n";
echo sprintf("  Modal Tersedia:       Rp %s\n", number_format($availableModal, 0, ',', '.'));
echo sprintf("  Total Kas (calc):     Rp %s\n", number_format($totalCashCalculated, 0, ',', '.'));
echo sprintf("  Cash Balance (DB):    Rp %s\n", number_format($cashBalanceDB, 0, ',', '.'));
echo "\n";

// 3. Ask for Physical Cash
echo "💰 SALDO FISIK (Input Manual):\n";
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
echo "  Masukkan saldo fisik yang sebenarnya di tangan:\n";
echo "  (Format: angka tanpa titik/koma, contoh: 711668)\n";
echo "\n";
echo "  Modal di Tangan (Rp): ";
$physicalModal = trim(fgets(STDIN));

echo "  Kas Perusahaan (Rp): ";
$physicalCompanyCash = trim(fgets(STDIN));

$physicalModal = (float) $physicalModal;
$physicalCompanyCash = (float) $physicalCompanyCash;
$physicalTotal = $physicalModal + $physicalCompanyCash;

echo "\n";

// 4. Calculate Differences
echo "🔍 ANALISIS SELISIH:\n";
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";

$modalDiff = $availableModal - $physicalModal;
$companyCashDiff = $companyCash - $physicalCompanyCash;
$totalDiff = $cashBalanceDB - $physicalTotal;

echo sprintf("  Modal Tersedia:\n");
echo sprintf("    System:  Rp %s\n", number_format($availableModal, 0, ',', '.'));
echo sprintf("    Fisik:   Rp %s\n", number_format($physicalModal, 0, ',', '.'));
echo sprintf("    Diff:    Rp %s (%s)\n",
    number_format(abs($modalDiff), 0, ',', '.'),
    $modalDiff > 0 ? 'System LEBIH' : ($modalDiff < 0 ? 'Fisik LEBIH' : 'MATCH')
);
echo "\n";

echo sprintf("  Kas Perusahaan:\n");
echo sprintf("    System:  Rp %s\n", number_format($companyCash, 0, ',', '.'));
echo sprintf("    Fisik:   Rp %s\n", number_format($physicalCompanyCash, 0, ',', '.'));
echo sprintf("    Diff:    Rp %s (%s)\n",
    number_format(abs($companyCashDiff), 0, ',', '.'),
    $companyCashDiff > 0 ? 'System LEBIH' : ($companyCashDiff < 0 ? 'Fisik LEBIH' : 'MATCH')
);
echo "\n";

echo sprintf("  Total Kas:\n");
echo sprintf("    DB:      Rp %s\n", number_format($cashBalanceDB, 0, ',', '.'));
echo sprintf("    Fisik:   Rp %s\n", number_format($physicalTotal, 0, ',', '.'));
echo sprintf("    Diff:    Rp %s (%s)\n",
    number_format(abs($totalDiff), 0, ',', '.'),
    $totalDiff > 0 ? 'DB LEBIH' : ($totalDiff < 0 ? 'Fisik LEBIH' : 'MATCH')
);
echo "\n";

// 5. Recommendation
$tolerance = 1000; // Rp 1.000 tolerance

if (abs($totalDiff) <= $tolerance) {
    echo "✅ STATUS: MATCH (dalam batas toleransi Rp " . number_format($tolerance, 0, ',', '.') . ")\n";
    echo "   Tidak perlu balancing.\n";
} else {
    echo "⚠️  STATUS: MISMATCH (selisih > Rp " . number_format($tolerance, 0, ',', '.') . ")\n";
    echo "   Perlu dilakukan balancing!\n";
    echo "\n";
    echo "💡 REKOMENDASI BALANCING:\n";
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";

    if ($modalDiff > 0) {
        echo sprintf("  1. Buat expense adjustment: Rp %s\n", number_format($modalDiff, 0, ',', '.'));
        echo "     Description: Balancing Adjustment - Modal Tersedia\n";
    } elseif ($modalDiff < 0) {
        echo sprintf("  1. Buat capital injection: Rp %s\n", number_format(abs($modalDiff), 0, ',', '.'));
        echo "     Description: Balancing Adjustment - Modal Kurang\n";
    }

    echo sprintf("  2. Update cash_balance ke: Rp %s\n", number_format($physicalTotal, 0, ',', '.'));
    echo "\n";
    echo "  Jalankan balancing? (y/n): ";
    $confirm = trim(fgets(STDIN));

    if (strtolower($confirm) === 'y') {
        echo "\n";
        echo "  Executing balancing...\n";

        DB::beginTransaction();
        try {
            // Create balancing transaction if needed
            if (abs($modalDiff) > $tolerance) {
                $category = DB::table('product_categories')->first();
                $type = $modalDiff > 0 ? 'expense' : 'capital_injection';
                $amount = abs($modalDiff);

                DB::table('transactions')->insert([
                    'transaction_code' => 'BALANCE-' . date('YmdHis'),
                    'type' => $type,
                    'transaction_date' => date('Y-m-d'),
                    'amount' => $amount,
                    'description' => 'Balancing Adjustment - Reconciliation pada ' . date('Y-m-d H:i:s') . '. Penyesuaian saldo sistem dengan saldo fisik.',
                    'category_id' => $category->id,
                    'is_cutoff_processed' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                echo "  ✅ Transaksi balancing dibuat\n";
            }

            // Update cash balance
            DB::table('cash_balance')->update([
                'current_balance' => $physicalTotal,
                'notes' => 'Reconciliation balancing pada ' . date('Y-m-d H:i:s') . '. Disesuaikan dengan saldo fisik: Modal Rp ' . number_format($physicalModal, 0, ',', '.') . ' + Kas Perusahaan Rp ' . number_format($physicalCompanyCash, 0, ',', '.') . ' = Total Rp ' . number_format($physicalTotal, 0, ',', '.'),
                'updated_at' => now()
            ]);

            echo "  ✅ Cash balance updated\n";

            DB::commit();
            echo "\n";
            echo "✅ BALANCING SELESAI!\n";

        } catch (\Exception $e) {
            DB::rollBack();
            echo "  ❌ ERROR: " . $e->getMessage() . "\n";
        }
    } else {
        echo "  Balancing dibatalkan.\n";
    }
}

echo "\n";
echo "🔚 Script selesai.\n";
