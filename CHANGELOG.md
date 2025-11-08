# Changelog

## [2025-11-03] - Cash Balancing & Reconciliation System

### 🔧 Cash Balancing Executed
Dilakukan balancing untuk menyesuaikan saldo sistem dengan saldo fisik real.

#### Before Balancing
- **Modal Tersedia (System)**: Rp 6.714.330
- **Cash Balance (DB)**: Rp 7.425.998
- **Saldo Fisik Real**: Rp 711.668
- **Selisih**: Rp 6.817.314

#### Root Cause
- Kesalahan perhitungan cutoff sebelumnya
- Modal kembali tidak selalu match dengan expense yang sebenarnya
- Company cash percentage tidak akurat

#### Solution Implemented
1. **Transaksi Balancing**
   - Code: `BALANCE-20251103133152`
   - Type: `EXPENSE`
   - Amount: Rp 6.714.330
   - Description: "Balancing Adjustment - Penyesuaian modal tersedia menjadi Rp 0 (saldo fisik). Selisih dari kesalahan perhitungan cutoff sebelumnya."
   - Marked as `is_cutoff_processed = true` (tidak akan masuk cutoff berikutnya)

2. **Update Cash Balance**
   - New Balance: Rp 711.668
   - Notes: "Balancing adjustment dengan saldo fisik"

#### After Balancing
- **Modal Tersedia**: Rp 0 ✅
- **Cash Balance (DB)**: Rp 711.668 ✅
- **Match dengan Real**: YES ✅

### ✨ New Features

#### 1. Reconciliation Script
**File**: `reconcile-cash.php`

Script untuk validasi dan reconciliation berkala saldo kas dengan saldo fisik.

**Usage**:
```bash
php reconcile-cash.php
```

**Features**:
- Tampilkan data sistem vs saldo fisik
- Hitung selisih otomatis
- Rekomendasi balancing
- Execute balancing jika diperlukan

#### 2. Balancing Documentation
**File**: `docs/BALANCING_2025-11-03.md`

Dokumentasi lengkap proses balancing untuk audit trail.

**Contains**:
- Executive summary
- Root cause analysis
- Solusi yang dipilih
- Step-by-step execution
- Hasil akhir
- Action items untuk ke depan

### 📋 Process Improvements

#### Validasi Setiap Cutoff
```php
// Before saving cutoff, validate:
$expectedCash = $modalKembali + $companyCash;
$actualCash = // Check physical cash

if (abs($expectedCash - $actualCash) > 1000) {
    // Investigate before proceed
    throw new Exception("Cash mismatch detected!");
}
```

#### Reconciliation Berkala
- **Weekly**: Cek saldo fisik vs sistem
- **Monthly**: Full reconciliation
- **Per Cutoff**: Wajib validasi sebelum finalize

### 🎯 Best Practices Established

1. **Real-time Recording**
   - ✅ Setiap expense wajib dicatat real-time
   - ✅ Jangan menunda pencatatan

2. **Validation at Cutoff**
   - ✅ Setiap cutoff wajib validasi dengan saldo fisik
   - ✅ Jangan proceed jika ada selisih signifikan

3. **Single Source of Truth**
   - ✅ Gunakan Cash Balance (DB) sebagai sumber kebenaran
   - ✅ Jangan hitung ulang dari transactions (bisa drift)

4. **Regular Reconciliation**
   - ✅ Jalankan `reconcile-cash.php` setiap minggu/bulan
   - ✅ Jika ada selisih > Rp 1.000, segera investigate

5. **Audit Trail**
   - ✅ Semua balancing terekam di transaksi
   - ✅ Dokumentasi lengkap tersedia

### 🔍 Monitoring

**Key Metrics to Watch**:
- Modal Tersedia (should match physical modal)
- Cash Balance (DB) vs Physical Cash
- Selisih < Rp 1.000 (tolerance)

**Alert Triggers**:
- Selisih > Rp 1.000 → Investigate
- Selisih > Rp 10.000 → Urgent investigation
- Trend increasing → Review process

### 📝 Notes

- Transaksi balancing diberi flag `is_cutoff_processed = true` agar tidak masuk cutoff berikutnya
- Kas Perusahaan calculated (Rp 814.652) masih berbeda dengan target (Rp 711.668) karena historical dari cutoff sebelumnya
- Untuk laporan, selalu gunakan Cash Balance (DB) sebagai referensi

### 👥 Contributors
- @alvaigan - Balancing execution & documentation

---

## [2025-11-03] - Dashboard Enhancement: Cash Balance Breakdown

### ✨ New Features
- **Cash Balance Breakdown**: Saldo kas saat ini sekarang menampilkan detail pecahan:
  - 💰 **Kas Perusahaan**: Total kas yang berasal dari distribusi company cash (% dari profit perusahaan)
  - 📦 **Modal Tersedia**: Modal yang tersedia untuk restocking (Capital Injection + Modal Kembali - Belanja)
  - Detail breakdown: Capital Injection, Modal Kembali, Total Belanja

### 🔄 Changes

#### 1. DashboardController - New Method
**File**: `app/Http/Controllers/DashboardController.php`

**Added**:
- Method `calculateCashBreakdown()`: Menghitung pecahan kas secara real-time
  - Capital Injection (modal awal)
  - Total Expenses (semua belanja/pengeluaran)
  - Modal Kembali (dari cutoff calculations)
  - Company Cash (dari cutoff dengan persentase)
  - Available Modal (modal tersedia = injection + kembali - expenses)

**Logic**:
```php
Modal Tersedia = Capital Injection + Modal Kembali - Total Expenses
Total Kas = Modal Tersedia + Kas Perusahaan
```

#### 2. Dashboard.jsx - Enhanced UI
**File**: `resources/js/Pages/Dashboard.jsx`

**Changes**:
- Card "Saldo Kas Saat Ini" sekarang menampilkan:
  - Total saldo kas (header)
  - Breakdown section dengan:
    - Kas Perusahaan (company cash)
    - Modal Tersedia (available modal)
    - Detail: Capital Injection, Modal Kembali, Total Belanja

**UI Features**:
- 💰 Emoji icons untuk visual clarity
- Border separator untuk breakdown section
- Color-coded values (red untuk expenses)
- Real-time calculation (berubah saat ada transaksi baru)

### 📊 Impact

#### Real-time Updates
**Saat Transaksi Expense Baru**:
- ✅ Modal Tersedia berkurang sesuai nilai expense
- ✅ Kas Perusahaan tetap (tidak berubah)
- ✅ Total Kas berkurang sesuai expense

**Example**:
```
Sebelum Expense Rp 100.000:
  Kas Perusahaan: Rp 814.652
  Modal Tersedia: Rp 8.204.330
  Total Kas: Rp 9.018.982

Sesudah Expense Rp 100.000:
  Kas Perusahaan: Rp 814.652 (tidak berubah ✅)
  Modal Tersedia: Rp 8.104.330 (-100.000 ✅)
  Total Kas: Rp 8.918.982 (-100.000 ✅)
```

### 🎯 Business Logic

**Kas Perusahaan**:
- Berasal dari profit yang sudah di-cutoff
- Hanya bertambah saat cutoff baru
- Tidak terpengaruh oleh transaksi expense sehari-hari

**Modal Tersedia**:
- Modal untuk operasional dan restocking
- Berkurang saat ada belanja (expense)
- Bertambah saat:
  - Ada capital injection baru
  - Modal kembali dari cutoff

### 🧪 Testing

**Test Case**: Dashboard Breakdown Display
```bash
# Access dashboard
open http://localhost:5501

# Check card "Saldo Kas Saat Ini"
# Should show:
# - Total: Rp 9.018.982
# - Kas Perusahaan: Rp 814.652
# - Modal Tersedia: Rp 8.204.330
```

**Test Case**: Real-time Update on Expense
```php
// Add new expense
Transaction::create([
    'type' => 'expense',
    'amount' => 100000,
    'transaction_date' => now(),
    'description' => 'Test expense'
]);

// Refresh dashboard
// Modal Tersedia should decrease by Rp 100.000
// Kas Perusahaan should remain the same
```

### 📝 Notes

- Breakdown dihitung real-time setiap kali dashboard diload
- Tidak ada perubahan di database schema
- Semua perhitungan menggunakan data existing
- Compatible dengan filter periode cutoff

### 🔗 Related Changes

- See also: [2025-11-03] Perbaikan Saldo Kas & Logic Cutoff

---

## [2025-11-03] - Perbaikan Saldo Kas & Logic Cutoff

### ✨ New Features
- **Cash Balance Breakdown**: Saldo kas saat ini sekarang menampilkan detail pecahan:
  - 💰 **Kas Perusahaan**: Total kas yang berasal dari distribusi company cash (% dari profit perusahaan)
  - 📦 **Modal Tersedia**: Modal yang tersedia untuk restocking (Capital Injection + Modal Kembali - Belanja)
  - Detail breakdown: Capital Injection, Modal Kembali, Total Belanja

### 🔄 Changes

#### 1. DashboardController - New Method
**File**: `app/Http/Controllers/DashboardController.php`

**Added**:
- Method `calculateCashBreakdown()`: Menghitung pecahan kas secara real-time
  - Capital Injection (modal awal)
  - Total Expenses (semua belanja/pengeluaran)
  - Modal Kembali (dari cutoff calculations)
  - Company Cash (dari cutoff dengan persentase)
  - Available Modal (modal tersedia = injection + kembali - expenses)

**Logic**:
```php
Modal Tersedia = Capital Injection + Modal Kembali - Total Expenses
Total Kas = Modal Tersedia + Kas Perusahaan
```

#### 2. Dashboard.jsx - Enhanced UI
**File**: `resources/js/Pages/Dashboard.jsx`

**Changes**:
- Card "Saldo Kas Saat Ini" sekarang menampilkan:
  - Total saldo kas (header)
  - Breakdown section dengan:
    - Kas Perusahaan (company cash)
    - Modal Tersedia (available modal)
    - Detail: Capital Injection, Modal Kembali, Total Belanja

**UI Features**:
- 💰 Emoji icons untuk visual clarity
- Border separator untuk breakdown section
- Color-coded values (red untuk expenses)
- Real-time calculation (berubah saat ada transaksi baru)

### 📊 Impact

#### Real-time Updates
**Saat Transaksi Expense Baru**:
- ✅ Modal Tersedia berkurang sesuai nilai expense
- ✅ Kas Perusahaan tetap (tidak berubah)
- ✅ Total Kas berkurang sesuai expense

**Example**:
```
Sebelum Expense Rp 100.000:
  Kas Perusahaan: Rp 814.652
  Modal Tersedia: Rp 8.204.330
  Total Kas: Rp 9.018.982

Sesudah Expense Rp 100.000:
  Kas Perusahaan: Rp 814.652 (tidak berubah ✅)
  Modal Tersedia: Rp 8.104.330 (-100.000 ✅)
  Total Kas: Rp 8.918.982 (-100.000 ✅)
```

### 🎯 Business Logic

**Kas Perusahaan**:
- Berasal dari profit yang sudah di-cutoff
- Hanya bertambah saat cutoff baru
- Tidak terpengaruh oleh transaksi expense sehari-hari

**Modal Tersedia**:
- Modal untuk operasional dan restocking
- Berkurang saat ada belanja (expense)
- Bertambah saat:
  - Ada capital injection baru
  - Modal kembali dari cutoff

### 🧪 Testing

**Test Case**: Dashboard Breakdown Display
```bash
# Access dashboard
open http://localhost:5501

# Check card "Saldo Kas Saat Ini"
# Should show:
# - Total: Rp 9.018.982
# - Kas Perusahaan: Rp 814.652
# - Modal Tersedia: Rp 8.204.330
```

**Test Case**: Real-time Update on Expense
```php
// Add new expense
Transaction::create([
    'type' => 'expense',
    'amount' => 100000,
    'transaction_date' => now(),
    'description' => 'Test expense'
]);

// Refresh dashboard
// Modal Tersedia should decrease by Rp 100.000
// Kas Perusahaan should remain the same
```

### 📝 Notes

- Breakdown dihitung real-time setiap kali dashboard diload
- Tidak ada perubahan di database schema
- Semua perhitungan menggunakan data existing
- Compatible dengan filter periode cutoff

### 🔗 Related Changes

- See also: [2025-11-03] Perbaikan Saldo Kas & Logic Cutoff

---

## [2025-11-03] - Perbaikan Saldo Kas & Logic Cutoff

### 🐛 Bug Fixed
- **Saldo Kas Negatif setelah Cutoff**: Memperbaiki masalah di mana saldo kas selalu menunjukkan nilai negatif setelah cutoff dilakukan.

### ✨ Changes

#### 1. CutoffController - Logic Perbaikan
**File**: `app/Http/Controllers/CutoffController.php`

**Masalah**:
- Saat cutoff, hanya `company_cash_percentage` dari `company_amount` yang ditambahkan ke saldo kas
- Modal (capital_amount) yang kembali dari penjualan **TIDAK** ditambahkan ke kas
- Menyebabkan saldo kas menjadi negatif karena modal untuk restocking tidak masuk ke perhitungan

**Solusi**:
```php
// SEBELUM (SALAH):
\App\Models\CashBalance::addToBalance(
    $companyCashAmount,  // Hanya company cash
    'Kas perusahaan (' . $validated['company_cash_percentage'] . '%) dari cutoff'
);

// SESUDAH (BENAR):
\App\Models\CashBalance::addToBalance(
    $totalCapitalAmount + $companyCashAmount,  // Modal + Company Cash
    'Modal kembali (Rp ' . number_format($totalCapitalAmount, 0, ',', '.') . ') + Kas perusahaan ' . $validated['company_cash_percentage'] . '% (Rp ' . number_format($companyCashAmount, 0, ',', '.') . ') dari cutoff periode ' . $validated['start_date'] . ' - ' . $validated['end_date']
);
```

**Penjelasan**:
- `$totalCapitalAmount`: Modal yang kembali dari penjualan (digunakan untuk restocking)
- `$companyCashAmount`: Bagian kas perusahaan dari profit
- Keduanya harus ditambahkan ke saldo kas saat cutoff

#### 2. Reset Saldo Kas
**Masalah**:
- Saldo kas yang ada menunjukkan **Rp -2.649.718** (negatif)
- Seharusnya **Rp 9.018.982** (positif)
- Selisih: **Rp 11.668.700** (tepat sama dengan total modal dari 3 cutoff yang belum ditambahkan)

**Solusi**:
```sql
UPDATE cash_balance 
SET current_balance = 9018982,
    notes = 'Koreksi saldo: menambahkan modal yang kembali dari cutoff (Rp 11.668.700) yang sebelumnya tidak termasuk dalam perhitungan',
    updated_at = NOW()
```

**Perhitungan yang Benar**:
```
Capital Injection:        Rp  9.226.982
- Expense:                Rp 12.691.352
= Subtotal:               Rp -3.464.370

+ Modal Kembali:
  - Cutoff 1:             Rp  4.032.800
  - Cutoff 2:             Rp  3.460.150
  - Cutoff 3:             Rp  4.175.750
  Total Modal:            Rp 11.668.700

+ Company Cash:
  - Cutoff 1 (100%):      Rp    510.080
  - Cutoff 2 (30%):       Rp    139.062
  - Cutoff 3 (30%):       Rp    165.510
  Total Company Cash:     Rp    814.652

= TOTAL SALDO KAS:        Rp  9.018.982 ✅
```

### 📊 Impact

#### Sebelum Perbaikan:
- ❌ Saldo Kas: **Rp -2.649.718** (negatif)
- ❌ Modal dari cutoff tidak masuk ke kas
- ❌ Tidak bisa restocking karena kas negatif
- ❌ Data keuangan tidak akurat

#### Sesudah Perbaikan:
- ✅ Saldo Kas: **Rp 9.018.982** (positif)
- ✅ Modal dari cutoff otomatis masuk ke kas
- ✅ Dapat restocking dengan modal yang kembali
- ✅ Data keuangan akurat dan sesuai realitas bisnis

### 🔄 Business Logic

**Alur Cutoff yang Benar**:
1. **Penjualan**: Uang masuk dari customer
2. **Cutoff**: Hitung profit dan bagikan
   - **Modal (Capital)**: Kembali ke kas untuk restocking
   - **Fee**: Dibagikan ke fee recipients
   - **Company**: Dibagi menjadi:
     - **Company Cash** (X%): Masuk ke kas perusahaan
     - **Management Fee** (Y%): Masuk ke saldo management fee
3. **Kas Perusahaan** = Modal Kembali + Company Cash

### 🧪 Testing

**Test Case 1: Verifikasi Saldo**
```bash
docker-compose exec app php artisan tinker --execute="
  echo 'Cash Balance: Rp ' . number_format(\App\Models\CashBalance::getCurrentBalance(), 0, ',', '.');
"
```
**Expected**: `Cash Balance: Rp 9.018.982`

**Test Case 2: Cutoff Baru**
Setiap cutoff baru akan otomatis menambahkan modal + company cash ke saldo kas.

### 📝 Notes

- Data transaksi dan cutoff sebelumnya **TIDAK** diubah
- Hanya perhitungan saldo kas yang dikoreksi
- Logic cutoff baru sudah otomatis benar
- Dokumentasi deskripsi transaksi lebih lengkap

### 👥 Contributors
- @alvaigan - Bug fix & implementation
