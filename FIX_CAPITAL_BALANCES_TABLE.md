# Fix Applied - Missing capital_balances Table

## Problem
Error saat eksekusi cutoff:
```
SQLSTATE[HY000]: General error: 1 no such table: capital_balances
```

## Root Cause
Migration untuk tabel `capital_balances` tidak pernah dibuat sebelumnya, padahal dibutuhkan oleh `CutoffController@store` untuk menyimpan balance kas perusahaan.

## Fixes Applied

### 1. Created capital_balances Table
**Migration:** `2025_10_21_032434_create_capital_balances_table.php`

**Schema:**
```php
Schema::create('capital_balances', function (Blueprint $table) {
    $table->id();
    $table->foreignId('cutoff_period_id')->constrained('cutoff_periods')->onDelete('cascade');
    $table->decimal('balance', 15, 2)->default(0);
    $table->text('description')->nullable();
    $table->timestamps();
});
```

**Fields:**
- `id`: Primary key
- `cutoff_period_id`: Foreign key ke cutoff_periods
- `balance`: Saldo kas perusahaan dari cutoff (decimal 15,2)
- `description`: Deskripsi balance
- `created_at`, `updated_at`: Timestamps

### 2. Fixed quantity_sold Type
**Problem:** Field `quantity_sold` di `cutoff_calculations` bertipe `integer`, seharusnya `decimal` karena:
- Quantity sold = total_income / selling_price
- Hasil bisa pecahan (contoh: 2100000 / 65000 = 32.31 unit)

**Migration:** `2025_10_21_032702_fix_quantity_sold_type_in_cutoff_calculations.php`

**Changed:**
- `quantity_sold` dari `integer` → `decimal(15, 4)`

## Verification

### Check All Tables
```bash
sqlite3 database/database.sqlite "SELECT name FROM sqlite_master WHERE type='table' AND (name LIKE '%cutoff%' OR name LIKE '%fee%' OR name LIKE '%capital%') ORDER BY name;"
```

**Result:**
- ✅ capital_balances
- ✅ cutoff_calculations
- ✅ cutoff_fee_distributions
- ✅ cutoff_periods
- ✅ fee_recipients
- ✅ product_fee_allocations

### Verify capital_balances Schema
```bash
sqlite3 database/database.sqlite "SELECT sql FROM sqlite_master WHERE name='capital_balances';"
```

### Verify quantity_sold Type
```bash
sqlite3 database/database.sqlite "PRAGMA table_info(cutoff_calculations);"
```

## Testing

### 1. Ready to Test Cutoff Again
Sekarang cutoff siap untuk ditest ulang:
1. Buka: http://localhost:8000/cutoff/create
2. Isi form:
   - Tanggal Mulai: 2025-10-19
   - Tanggal Selesai: 2025-10-21
   - Deskripsi: Test after fix
3. Klik "Eksekusi Cutoff"

### 2. Expected Results
Dengan data existing:
- **Produk**: Levis (Modal: 40k, Jual: 65k, Profit: 25k)
- **Transaksi**: 2 income (1.7jt + 400k = 2.1jt)
- **Alokasi**: Wa Dulah 100%
- **Config**: 50% Fee / 50% Company

**Calculation:**
- Quantity Sold: 2,100,000 / 65,000 = **32.3077** unit (now can store decimal!)
- Total Profit: 32.3077 × 25,000 = **807,692**
- Fee (50%): **403,846** → Wa Dulah 100% = 403,846
- Company (50%): **403,846** (saved to capital_balances)
- Capital: 2,100,000 - 807,692 = **1,292,308**

### 3. What Gets Saved

**cutoff_periods:**
```sql
id: 1
start_date: 2025-10-19
end_date: 2025-10-21
description: Test after fix
status: completed
```

**cutoff_calculations:**
```sql
cutoff_period_id: 1
product_id: 1 (Levis)
total_income_amount: 2100000
quantity_sold: 32.3077
selling_price: 65000
profit_per_unit: 25000
total_profit: 807692
fee_amount: 403846
company_amount: 403846
capital_amount: 1292308
```

**cutoff_fee_distributions:**
```sql
cutoff_calculation_id: 1
fee_recipient_id: 1 (Wa Dulah)
percentage: 100
amount: 403846
```

**capital_balances:** (THIS IS NEW!)
```sql
cutoff_period_id: 1
balance: 403846
description: Kas dari cutoff periode 2025-10-19 - 2025-10-21
```

## Files Modified
1. `database/migrations/2025_10_21_032434_create_capital_balances_table.php` - NEW
2. `database/migrations/2025_10_21_032702_fix_quantity_sold_type_in_cutoff_calculations.php` - NEW

## Commands Run
```bash
# Create migrations
php artisan make:migration create_capital_balances_table
php artisan make:migration fix_quantity_sold_type_in_cutoff_calculations

# Run migrations
php artisan migrate

# Verify
sqlite3 database/database.sqlite "SELECT sql FROM sqlite_master WHERE name='capital_balances';"
sqlite3 database/database.sqlite "PRAGMA table_info(cutoff_calculations);"
```

## Status
✅ **FIXED** - Cutoff siap untuk dioperasikan!

All required tables are now present and properly configured.
