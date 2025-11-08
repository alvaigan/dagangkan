# Cash Balance Logic Documentation

## Overview
Dokumen ini menjelaskan bagaimana sistem menghitung dan mengelola saldo kas perusahaan.

## Flow Diagram

```
┌─────────────────────┐
│  Capital Injection  │ (Rp 9.226.982)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Shopping/Expense  │ (Rp 12.691.352)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Income (Sales)    │ (Rp 15.482.000)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Cutoff Process    │
└──────────┬──────────┘
           │
           ├───► Modal Kembali (Capital) ──────┐
           │                                    │
           └───► Profit Split:                 │
                 ├─► Fee → Fee Recipients      │
                 └─► Company:                  │
                     ├─► Cash (X%) ────────────┤
                     └─► Management Fee (Y%)   │
                                                │
                                                ▼
                                    ┌───────────────────┐
                                    │   Cash Balance    │
                                    │  (Modal + Cash)   │
                                    └───────────────────┘
```

## Components

### 1. Cash Balance Table
```php
// Model: App\Models\CashBalance
Schema::create('cash_balance', function (Blueprint $table) {
    $table->id();
    $table->decimal('current_balance', 15, 2);
    $table->text('notes')->nullable();
    $table->timestamps();
});
```

### 2. Transactions
**Types**:
- `capital_injection`: Modal awal untuk belanja
- `expense`: Pengeluaran/belanja barang
- `income`: Pemasukan dari penjualan

### 3. Cutoff Process
**Components**:
- `total_income_amount`: Total penjualan
- `capital_amount`: Modal yang kembali (untuk restocking)
- `total_profit`: Keuntungan bersih
- `fee_amount`: Fee untuk recipients
- `company_amount`: Bagian perusahaan

**Company Split**:
- `company_cash_percentage`: % masuk ke kas (untuk operasional)
- `management_fee_percentage`: % masuk ke management fee

## Calculation Formula

### Cash Balance Calculation

```php
// Basic Calculation
$cashBalance = $capitalInjection - $expenses;

// After Each Cutoff
$cashBalance += $modalKembali + $companyCash;

// Breakdown:
// $modalKembali = sum of capital_amount from cutoff
// $companyCash = (company_amount * company_cash_percentage) / 100
```

### Example Calculation

```
Initial State:
--------------
Capital Injection:     Rp  9.226.982
Expenses:              Rp 12.691.352
                       ─────────────
Sub Total:             Rp -3.464.370

Cutoff 1 (Oct 10-17):
--------------------
Income:                Rp  5.114.000
Modal Kembali:         Rp  4.032.800
Company (100%):        Rp    510.080
                       ─────────────
Cash After Cutoff 1:   Rp  1.078.510

Cutoff 2 (Oct 17-23):
--------------------
Income:                Rp  4.388.000
Modal Kembali:         Rp  3.460.150
Company (30%):         Rp    139.062
                       ─────────────
Cash After Cutoff 2:   Rp  4.677.722

Cutoff 3 (Oct 24-29):
--------------------
Income:                Rp  5.980.000
Modal Kembali:         Rp  4.175.750
Company (30%):         Rp    165.510
                       ─────────────
Final Cash Balance:    Rp  9.018.982 ✅
```

## Code Implementation

### In CutoffController::store()

```php
// Calculate totals from cutoff calculations
$totalCapitalAmount = 0;  // Modal yang kembali
$totalCompanyAmount = 0;  // Total company profit

foreach ($products as $product) {
    // ... calculations ...
    
    $capitalAmount = $totalIncomeAmount - $totalProfit;
    $companyAmount = $totalProfit * ($profitSharingConfig->company_percentage / 100);
    
    $totalCapitalAmount += $capitalAmount;
    $totalCompanyAmount += $companyAmount;
}

// Split company amount
$companyCashAmount = ($totalCompanyAmount * $validated['company_cash_percentage']) / 100;
$managementFeeAmount = ($totalCompanyAmount * $validated['management_fee_percentage']) / 100;

// ✅ CORRECT: Add both modal and company cash to cash balance
\App\Models\CashBalance::addToBalance(
    $totalCapitalAmount + $companyCashAmount,  // Modal + Cash
    'Modal kembali (Rp ' . number_format($totalCapitalAmount, 0, ',', '.') . ') + Kas perusahaan ' . $validated['company_cash_percentage'] . '% (Rp ' . number_format($companyCashAmount, 0, ',', '.') . ') dari cutoff periode ' . $validated['start_date'] . ' - ' . $validated['end_date']
);

// Add to management fee balance
ManagementFeeBalance::addToBalance(
    $managementFeeAmount,
    'Fee manajemen (' . $validated['management_fee_percentage'] . '%) dari cutoff periode ' . $validated['start_date'] . ' - ' . $validated['end_date']
);
```

### In CashBalance Model

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CashBalance extends Model
{
    protected $table = 'cash_balance';
    
    protected $fillable = [
        'current_balance',
        'notes',
    ];

    protected $casts = [
        'current_balance' => 'decimal:2',
    ];

    /**
     * Add to cash balance
     */
    public static function addToBalance(float $amount, string $notes = null): self
    {
        $balance = self::firstOrCreate(
            ['id' => 1],
            ['current_balance' => 0]
        );

        $balance->current_balance += $amount;
        $balance->notes = $notes;
        $balance->save();

        return $balance;
    }

    /**
     * Subtract from cash balance
     */
    public static function subtractFromBalance(float $amount, string $notes = null): self
    {
        return self::addToBalance(-$amount, $notes);
    }

    /**
     * Get current balance
     */
    public static function getCurrentBalance(): float
    {
        $balance = self::first();
        return $balance ? (float) $balance->current_balance : 0;
    }
}
```

## Common Mistakes ❌

### Mistake 1: Not Adding Modal to Cash
```php
// ❌ WRONG: Only adding company cash
\App\Models\CashBalance::addToBalance(
    $companyCashAmount,  // Missing modal!
    'Kas perusahaan dari cutoff'
);
```

**Why Wrong?**: Modal yang kembali dari penjualan harus masuk ke kas untuk restocking. Tanpa modal ini, kas akan selalu kurang dan bisnis tidak bisa jalan.

### Mistake 2: Adding Full Company Amount
```php
// ❌ WRONG: Adding full company amount
\App\Models\CashBalance::addToBalance(
    $totalCapitalAmount + $totalCompanyAmount,  // Wrong!
    'Modal + company dari cutoff'
);
```

**Why Wrong?**: Company amount harus di-split dulu sesuai persentase. Tidak semua masuk ke kas, ada yang masuk ke management fee.

### Mistake 3: Forgetting to Update Management Fee
```php
// ❌ WRONG: Only updating cash, no management fee
\App\Models\CashBalance::addToBalance(
    $totalCapitalAmount + $companyCashAmount,
    'Modal + kas dari cutoff'
);
// Missing: ManagementFeeBalance::addToBalance(...)
```

**Why Wrong?**: Management fee harus dicatat terpisah untuk tracking yang jelas.

## Testing Checklist ✅

### Before Cutoff
- [ ] Verify capital injection recorded
- [ ] Verify all expenses recorded
- [ ] Verify all income transactions recorded
- [ ] Check current cash balance

### During Cutoff
- [ ] Select correct date range
- [ ] Verify product calculations
- [ ] Verify profit split percentages
- [ ] Check preview calculations

### After Cutoff
- [ ] Verify cash balance increased correctly
- [ ] Verify management fee balance updated
- [ ] Verify transactions marked as processed
- [ ] Verify cutoff period created with status 'completed'

### SQL Query for Verification
```sql
-- Check cash balance calculation
SELECT 
    (SELECT SUM(amount) FROM transactions WHERE type = 'capital_injection') as capital_injection,
    (SELECT SUM(amount) FROM transactions WHERE type = 'expense') as expenses,
    (SELECT SUM(cc.capital_amount) FROM cutoff_calculations cc) as modal_kembali,
    (
        SELECT SUM(
            (cc.company_amount * cp.company_cash_percentage) / 100
        )
        FROM cutoff_calculations cc
        JOIN cutoff_periods cp ON cc.cutoff_period_id = cp.id
    ) as company_cash,
    (SELECT current_balance FROM cash_balance LIMIT 1) as current_balance;

-- Expected: current_balance = capital_injection - expenses + modal_kembali + company_cash
```

## Best Practices 📋

1. **Always Add Modal to Cash**: Modal harus selalu kembali ke kas saat cutoff
2. **Split Company Amount Properly**: Jangan lupa split sesuai persentase
3. **Use Descriptive Notes**: Buat notes yang jelas untuk tracking
4. **Verify Before Commit**: Selalu verifikasi perhitungan sebelum commit transaksi
5. **Use Database Transactions**: Wrap cutoff process dalam DB transaction untuk data integrity

## Troubleshooting 🔧

### Cash Balance is Negative
**Possible Causes**:
1. Modal dari cutoff tidak ditambahkan
2. Expenses lebih besar dari capital injection
3. Cutoff process incomplete

**Solution**:
1. Check CutoffController logic
2. Verify all cutoffs processed correctly
3. Recalculate cash balance from scratch

### Cash Balance Doesn't Match Expected
**Steps**:
1. Calculate expected manually
2. Check all transactions
3. Check all cutoff calculations
4. Compare with actual balance
5. Identify discrepancy source
6. Apply correction if needed

## References

- **CutoffController**: `app/Http/Controllers/CutoffController.php`
- **CashBalance Model**: `app/Models/CashBalance.php`
- **ManagementFeeBalance Model**: `app/Models/ManagementFeeBalance.php`
- **Dashboard**: `resources/js/Pages/Dashboard.jsx`
- **Changelog**: `CHANGELOG.md`

## Version History

- **2025-11-03**: Fixed cash balance logic to include modal from cutoff
- **Initial**: Basic cash balance tracking
