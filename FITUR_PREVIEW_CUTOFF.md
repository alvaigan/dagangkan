# 📋 FITUR PREVIEW CUTOFF

## ✅ Implementasi Selesai

Fitur preview cutoff telah berhasil diimplementasikan untuk memungkinkan pengguna **meninjau dan mengecek perhitungan** sebelum menyimpan data cutoff ke database.

---

## 🎯 Flow Proses Cutoff

### **1. Form Input** (`/cutoff/create`)
User mengisi:
- **Tanggal Mulai** & **Tanggal Selesai**
- **Deskripsi** (opsional)
- **Pilihan Produk**: Semua produk ATAU produk tertentu (checkbox)

Klik **"Preview Perhitungan"** → Submit ke `/cutoff/preview`

### **2. Preview Page** (`/cutoff/preview`)
Menampilkan:
- ⚙️ **Konfigurasi Profit Sharing Aktif** (fee % vs company %)
- 📊 **Summary Cards**:
  - Total Penjualan
  - Total Fee
  - Kas Perusahaan
  - Modal
- 📦 **Per-Product Breakdown**:
  - Info produk (kode, nama, harga jual, profit/unit)
  - Jumlah transaksi
  - Quantity terjual (decimal precision)
  - Total profit
  - Fee amount dengan distribusi ke penerima
  - Company amount
  - Capital amount
- ⚠️ **Alert Info**: Petunjuk untuk meninjau dan konfirmasi

User dapat:
- **"Kembali & Edit"** → Kembali ke form tanpa menyimpan
- **"Konfirmasi & Simpan"** → Simpan ke database

### **3. Simpan ke Database** (`POST /cutoff`)
Setelah konfirmasi:
- Buat `CutoffPeriod` baru
- Buat `CutoffCalculation` per produk
- Buat `CutoffFeeDistribution` per penerima fee
- Buat `CapitalBalance` untuk kas perusahaan
- Update transaksi jadi `is_cutoff_processed = true`
- Redirect ke halaman detail cutoff (`/cutoff/{id}`)

---

## 🔧 Perubahan Teknis

### **Backend**

#### **CutoffController.php**

**Method Baru: `preview()`**
```php
public function preview(Request $request)
```
- Validasi input sama dengan `store()`
- Load produk & transaksi yang belum di-cutoff
- Hitung semua data TANPA menyimpan ke database
- Return `Inertia::render('Cutoff/Preview')` dengan:
  - `formData`: Input user untuk dikirim ke `store()` nanti
  - `profitSharingConfig`: Config aktif
  - `previewData[]`: Array perhitungan per produk
  - `summary`: Total keseluruhan

**Method Update: `store()`**
- Tambah filter `where('is_cutoff_processed', false)` agar tidak double-process transaksi
- Logic penyimpanan tetap sama

#### **routes/web.php**
```php
Route::post('/cutoff/preview', [CutoffController::class, 'preview'])->name('cutoff.preview');
Route::post('/cutoff', [CutoffController::class, 'store'])->name('cutoff.store');
```

### **Frontend**

#### **Cutoff/Create.jsx**
```jsx
const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = selectAll ? { ...data, product_ids: [] } : data;
    post(route('cutoff.preview'), { data: submitData }); // Changed from cutoff.store
};
```

#### **Cutoff/Preview.jsx** (NEW FILE)
Komponen baru dengan fitur:
- Tampilan summary cards dengan icon
- Profit sharing config highlight
- Per-product breakdown dengan:
  - Product header (kode, nama, harga)
  - Calculation details (qty, profit, fee, kas, modal)
  - Fee distribution ke penerima
- Action buttons:
  - **Kembali & Edit**: `router.visit('/cutoff/create')` dengan `preserveState`
  - **Konfirmasi & Simpan**: `post(route('cutoff.store'))`

---

## 📊 Data yang Ditampilkan di Preview

### **Summary (Top Cards)**
| Metric | Deskripsi | Sumber |
|--------|-----------|--------|
| **Total Penjualan** | Sum semua income transaksi | `sum(transactions.amount)` |
| **Total Fee** | Fee untuk petugas | `sum(fee_amount)` |
| **Kas Perusahaan** | Kas dari profit | `sum(company_amount)` |
| **Modal** | Income - Profit | `sum(capital_amount)` |

### **Per Product Breakdown**
| Field | Formula | Format |
|-------|---------|--------|
| **Total Penjualan** | Sum income transaksi produk | Currency |
| **Qty Terjual** | `total_income / selling_price` | Decimal (4 digit) |
| **Total Profit** | `qty_sold × profit_per_unit` | Currency |
| **Fee** | `total_profit × (fee_% / 100)` | Currency |
| **Kas** | `total_profit × (company_% / 100)` | Currency |
| **Modal** | `total_income - total_profit` | Currency |

### **Fee Distribution**
Untuk setiap produk yang punya alokasi fee:
```
Penerima (Percentage%) → Amount
Contoh: Wa Dulah (100%) → Rp 403,846
```

---

## 🧪 Testing Instructions

### **1. Persiapan Data**

```bash
# Cek transaksi yang tersedia
sqlite3 database/database.sqlite "
SELECT id, transaction_date, amount, product_id, is_cutoff_processed 
FROM transactions 
WHERE type='income' AND product_id IS NOT NULL 
ORDER BY transaction_date;
"
```

Expected result:
```
3|2025-10-19 00:00:00|1700000|1|0
4|2025-10-20 00:00:00|400000|1|0
```

### **2. Test Flow Preview**

#### **Step 1: Buka Form**
- URL: `http://localhost:8000/cutoff/create`
- Isi:
  - Tanggal Mulai: `19/10/2025`
  - Tanggal Selesai: `21/10/2025`
  - Produk: Centang **"Semua Produk"** (default)
- Klik: **"Preview Perhitungan"**

#### **Step 2: Review Preview**
Expected di halaman preview:
- ✅ **Summary Cards**:
  - Total Penjualan: **Rp 2,100,000**
  - Total Fee: **Rp 403,846** (50% dari profit)
  - Kas Perusahaan: **Rp 403,846** (50% dari profit)
  - Modal: **Rp 1,292,308**

- ✅ **Product "Levis" Details**:
  - Total Penjualan: Rp 2,100,000
  - Qty Terjual: **32.3077** units
  - Total Profit: Rp 807,692
  - Fee: Rp 403,846
  - Kas: Rp 403,846
  - Modal: Rp 1,292,308
  - **Distribusi Fee**: Wa Dulah (100%) → Rp 403,846

#### **Step 3: Test Action Buttons**

**Test A: Kembali & Edit**
- Klik "Kembali & Edit"
- ✅ Harus kembali ke form `/cutoff/create`
- ✅ Data form harus terjaga (dates, description)

**Test B: Konfirmasi & Simpan**
- Klik "Konfirmasi & Simpan"
- ✅ Data tersimpan ke database
- ✅ Redirect ke `/cutoff/{id}` (detail page)
- ✅ Transaksi marked as processed

### **3. Verifikasi Database**

```bash
# Check cutoff period created
sqlite3 database/database.sqlite "
SELECT id, start_date, end_date, status, description 
FROM cutoff_periods 
ORDER BY id DESC LIMIT 1;
"

# Check calculations
sqlite3 database/database.sqlite "
SELECT id, product_id, quantity_sold, total_profit, fee_amount, company_amount 
FROM cutoff_calculations 
WHERE cutoff_period_id = (SELECT MAX(id) FROM cutoff_periods);
"

# Check fee distributions
sqlite3 database/database.sqlite "
SELECT cd.id, fr.name, cd.percentage, cd.amount 
FROM cutoff_fee_distributions cd 
JOIN fee_recipients fr ON cd.fee_recipient_id = fr.id 
WHERE cutoff_calculation_id IN (
    SELECT id FROM cutoff_calculations 
    WHERE cutoff_period_id = (SELECT MAX(id) FROM cutoff_periods)
);
"

# Check capital balance
sqlite3 database/database.sqlite "
SELECT id, balance, description 
FROM capital_balances 
WHERE cutoff_period_id = (SELECT MAX(id) FROM cutoff_periods);
"

# Check transactions marked as processed
sqlite3 database/database.sqlite "
SELECT COUNT(*) as processed_count 
FROM transactions 
WHERE is_cutoff_processed = 1;
"
```

### **4. Test Edge Cases**

#### **Test: Tidak Ada Transaksi**
- Input dates: `01/01/2025` - `05/01/2025` (periode kosong)
- Expected: Error message "Tidak ada transaksi penjualan yang belum di-cutoff"

#### **Test: Product Selection**
- Uncheck "Semua Produk"
- Pilih hanya "Levis"
- Expected: Preview hanya tampilkan 1 produk (Levis)

#### **Test: Double Process Prevention**
- Jalankan cutoff untuk periode `19/10/2025 - 21/10/2025`
- Coba cutoff lagi dengan periode yang sama
- Expected: Tidak ada transaksi karena sudah `is_cutoff_processed = 1`

---

## 🎨 UI/UX Highlights

### **Alert Box**
```
⚠️ Tinjau Perhitungan
Periksa detail perhitungan di bawah ini. Jika sudah sesuai, 
klik "Konfirmasi & Simpan" untuk menyimpan data cutoff.
```

### **Color Coding**
- 🔵 **Blue**: Total Income
- 🟣 **Purple**: Fee amounts
- 🟢 **Green**: Company cash
- ⚪ **Gray**: Capital/Modal
- 🟡 **Yellow**: Profit amounts

### **Responsive Design**
- Summary: 4 columns on desktop, stack on mobile
- Product breakdown: Grid layout adapts to screen size
- Buttons: Full width on mobile

---

## ✅ **Status: READY FOR TESTING**

Semua komponen sudah:
- ✅ Backend method `preview()` dan `store()` lengkap
- ✅ Route `/cutoff/preview` terdaftar
- ✅ Frontend `Preview.jsx` dengan UI lengkap
- ✅ Form `Create.jsx` submit ke preview
- ✅ Build frontend sukses
- ✅ Dokumentasi lengkap

**Next Step**: User test di browser → `http://localhost:8000/cutoff/create`
