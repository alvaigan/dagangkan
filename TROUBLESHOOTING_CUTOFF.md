# Troubleshooting Guide - Cutoff System

## Masalah yang Sering Terjadi

### 1. Error "Gagal membuat cutoff. Pastikan tanggal dan data valid"

**Kemungkinan Penyebab:**

#### A. Tidak Ada Profit Sharing Config Aktif
**Cek:**
```bash
php artisan tinker
>>> App\Models\ProfitSharingConfig::where('is_active', 1)->count()
```

**Solusi:**
- Buka halaman `/settings/profit-sharing`
- Buat config baru atau edit config existing
- Centang "Jadikan konfigurasi aktif"
- Pastikan total fee + company = 100%

#### B. Format Tanggal Salah
**Cek:**
- Tanggal harus format: YYYY-MM-DD (contoh: 2025-10-19)
- Tanggal selesai harus >= tanggal mulai

**Solusi:**
- Gunakan date picker di form
- Pastikan tidak ada typo manual

#### C. Database Migration Belum Lengkap
**Cek:**
```bash
php artisan migrate:status
```

**Solusi:**
```bash
php artisan migrate
```

#### D. Validation Error dari Backend
**Debug:**
1. Buka browser Developer Tools (F12)
2. Tab Network
3. Klik request POST /cutoff yang error
4. Lihat Response untuk detail error

**Common Validation Errors:**
- `start_date required`: Tanggal mulai kosong
- `end_date must be after or equal to start_date`: Tanggal selesai lebih kecil dari mulai
- `Konfigurasi profit sharing tidak ditemukan`: Tidak ada config aktif

### 2. Cutoff Berhasil Tapi Hasil Kosong

**Kemungkinan Penyebab:**

#### A. Tidak Ada Transaksi dalam Periode
**Cek:**
```bash
sqlite3 database/database.sqlite "SELECT COUNT(*) FROM transactions WHERE type='income' AND transaction_date BETWEEN '2025-10-19' AND '2025-10-20';"
```

**Solusi:**
- Buat transaksi income di halaman /transactions
- Pastikan tanggal transaksi dalam periode cutoff
- Pilih produk yang valid

#### B. Produk Tidak Memiliki Harga
**Cek:**
```bash
sqlite3 database/database.sqlite "SELECT id, name, cost_price, selling_price, profit_per_unit FROM products;"
```

**Solusi:**
- Edit produk dan pastikan cost_price dan selling_price terisi
- Profit per unit akan otomatis terhitung

#### C. Transaksi Sudah Diproses Cutoff Sebelumnya
**Cek:**
```bash
sqlite3 database/database.sqlite "SELECT id, amount, is_cutoff_processed FROM transactions WHERE type='income';"
```

**Solusi:**
- Transaksi yang `is_cutoff_processed = 1` tidak akan diproses lagi
- Buat transaksi baru atau sesuaikan periode cutoff

### 3. Fee Tidak Terdistribusi ke Penerima

**Kemungkinan Penyebab:**

#### A. Produk Tidak Memiliki Alokasi Fee
**Cek:**
```bash
sqlite3 database/database.sqlite "SELECT * FROM product_fee_allocations WHERE product_id=1;"
```

**Solusi:**
- Buka halaman `/settings/products`
- Edit produk
- Scroll ke "Alokasi Fee per Produk"
- Tambah penerima dan tentukan persentase

#### B. Penerima Fee Tidak Aktif
**Cek:**
```bash
sqlite3 database/database.sqlite "SELECT id, name, is_active FROM fee_recipients;"
```

**Solusi:**
- Buka `/settings/fee-recipients`
- Pastikan penerima yang dipilih statusnya "Aktif"

#### C. Total Alokasi = 0%
**Solusi:**
- Minimal ada satu penerima dengan persentase > 0
- Total bisa < 100% (sisa tidak didistribusikan)
- Total tidak boleh > 100%

### 4. Error 500 saat Eksekusi Cutoff

**Debug Steps:**

1. **Cek Error Log:**
```bash
tail -f storage/logs/laravel.log
```

2. **Cek Database Connection:**
```bash
php artisan tinker
>>> DB::connection()->getPdo()
```

3. **Cek Foreign Key Constraints:**
```bash
sqlite3 database/database.sqlite "PRAGMA foreign_keys;"
# Harus return: 1
```

4. **Test Manual:**
```bash
php artisan tinker
>>> use App\Models\CutoffPeriod;
>>> CutoffPeriod::create(['start_date' => '2025-10-19', 'end_date' => '2025-10-20', 'description' => 'Test', 'status' => 'pending']);
```

### 5. Halaman Cutoff Tidak Muncul di Menu

**Solusi:**
1. Pastikan `npm run build` sudah dijalankan
2. Hard refresh browser (Ctrl/Cmd + Shift + R)
3. Clear browser cache
4. Cek console browser untuk JavaScript errors

### 6. Redirect Setelah Cutoff Gagal

**Kemungkinan Penyebab:**
- Route `cutoff.show` tidak terdaftar
- CutoffPeriod ID tidak valid

**Cek:**
```bash
php artisan route:list --path=cutoff
```

**Solusi:**
- Pastikan ada route `GET cutoff/{cutoffPeriod}`
- Cek di `routes/web.php`

## Quick Test Checklist

Sebelum menjalankan cutoff, pastikan:

- [ ] Ada profit sharing config aktif (50%/50% atau konfigurasi lain)
- [ ] Ada minimal 1 fee recipient aktif
- [ ] Ada minimal 1 produk dengan harga valid
- [ ] Produk memiliki alokasi fee (opsional, bisa 0%)
- [ ] Ada transaksi income dalam periode yang dipilih
- [ ] Transaksi belum pernah diproses cutoff (`is_cutoff_processed = 0`)

## Test Data Command

Jika butuh test data:

```bash
php artisan tinker

# Create test transaction
>>> use App\Models\Transaction;
>>> Transaction::create([
    'type' => 'income',
    'amount' => 1000000,
    'transaction_date' => '2025-10-21',
    'product_id' => 1,
    'description' => 'Test income',
    'is_cutoff_processed' => false
]);

# Check
>>> Transaction::where('type', 'income')->where('is_cutoff_processed', false)->count()
```

## Kontak Support

Jika masalah masih berlanjut:
1. Screenshot error message
2. Copy error dari `storage/logs/laravel.log`
3. Catat langkah-langkah yang dilakukan
4. Laporkan ke developer
