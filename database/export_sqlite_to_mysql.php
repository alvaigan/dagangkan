<?php

require __DIR__ . '/../vendor/autoload.php';

$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// SQLite connection config
$sqliteDb = database_path('database.sqlite');
$sqlitePdo = new PDO('sqlite:' . $sqliteDb);
$sqlitePdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

// MySQL connection (from Laravel config)
config(['database.default' => 'mysql']);
DB::purge();
DB::reconnect();

echo "🔄 Starting data migration from SQLite to MySQL...\n\n";

// Tables to migrate (order matters due to foreign keys)
$tables = [
    'users',
    'product_categories',
    'products',
    'fee_recipients',
    'product_fee_allocations',
    'profit_sharing_configs',
    'transactions',
    'cutoff_periods',
    'cutoff_calculations',
    'cutoff_fee_distributions',
    'capital_balances',
    'cash_balance',
    'management_fee_balance'
];

foreach ($tables as $table) {
    echo "📦 Migrating table: {$table}\n";

    try {
        // Get data from SQLite
        $stmt = $sqlitePdo->query("SELECT * FROM {$table}");
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if (empty($rows)) {
            echo "   ⚠️  No data to migrate\n\n";
            continue;
        }

        echo "   Found {" . count($rows) . "} rows\n";

        // Disable foreign key checks
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        // Truncate MySQL table
        DB::table($table)->truncate();

        // Insert data in chunks
        $chunks = array_chunk($rows, 100);
        $totalInserted = 0;

        foreach ($chunks as $chunk) {
            DB::table($table)->insert($chunk);
            $totalInserted += count($chunk);
        }

        // Re-enable foreign key checks
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        echo "   ✅ Successfully migrated {$totalInserted} rows\n\n";

    } catch (\Exception $e) {
        echo "   ❌ Error: " . $e->getMessage() . "\n\n";
    }
}

echo "✅ Migration completed!\n\n";

// Verify data
echo "📊 Verification:\n";
foreach ($tables as $table) {
    $sqliteCount = $sqlitePdo->query("SELECT COUNT(*) FROM {$table}")->fetchColumn();
    $mysqlCount = DB::table($table)->count();

    $status = ($sqliteCount == $mysqlCount) ? '✅' : '❌';
    echo "   {$status} {$table}: SQLite={$sqliteCount}, MySQL={$mysqlCount}\n";
}

echo "\n🎉 Done!\n";
