# Testing Guide - Product Management Feature

## 🧪 Test Checklist

### **Setup**
- [x] Migrations dijalankan
- [x] Seeders dijalankan (3 kategori: Penjualan, Belanja, Operasional)
- [x] Frontend di-build
- [ ] Server Laravel berjalan
- [ ] Browser terbuka

---

## 📋 Test Cases - Product Management

### **Test 1: Akses Menu Produk**
1. Buka: `http://localhost:8000/settings`
2. ✅ Harus ada 2 cards: "Kategori Transaksi" dan "Produk"
3. ✅ Card Produk warna hijau dengan icon Package
4. Klik card "Produk"
5. ✅ Redirect ke `/settings/products`

---

### **Test 2: List Produk (Kosong)**
URL: `http://localhost:8000/settings/products`

**Expected:**
- ✅ Page title: "Kelola Produk"
- ✅ Empty state: Icon Package + text "Belum ada produk"
- ✅ Button "Tambah Produk Pertama" (hijau)
- ✅ Breadcrumbs: Pengaturan > Produk

---

### **Test 3: Create Produk - Happy Path**
URL: `http://localhost:8000/settings/products/create`

**Input Data:**
```
Nama Produk: Kopi Arabika Premium
Kategori: Penjualan
Satuan Jual: Kg
Deskripsi: Kopi arabika pilihan dari dataran tinggi
Harga Modal: 50000
Harga Jual: 75000
Stok Saat Ini: 10
Minimum Stok: 5
```

**Expected:**
- ✅ Form memiliki semua field diatas
- ✅ Keuntungan per Unit otomatis terhitung: Rp 25.000 (hijau)
- ✅ Keuntungan update real-time saat ubah harga modal/jual
- ✅ Submit berhasil
- ✅ Redirect ke `/settings/products`
- ✅ Muncul success message dengan kode produk
- ✅ Produk muncul di list dengan product_code: PRD-20251020-0001

---

### **Test 4: Auto-Generate Product Code**
Tambah produk kedua dengan data apapun.

**Expected:**
- ✅ Product code otomatis: PRD-20251020-0002
- ✅ Sequence increment dengan benar
- ✅ Format: PRD-YYYYMMDD-####

---

### **Test 5: Profit Calculation**
Test perhitungan keuntungan:

**Case A: Profit Positif**
- Harga Modal: 10000
- Harga Jual: 15000
- ✅ Keuntungan: Rp 5.000 (hijau)

**Case B: Profit Negatif (Rugi)**
- Harga Modal: 15000
- Harga Jual: 10000
- ✅ Keuntungan: -Rp 5.000 (merah)

**Case C: Breakeven**
- Harga Modal: 10000
- Harga Jual: 10000
- ✅ Keuntungan: Rp 0 (hijau)

---

### **Test 6: Edit Produk**
1. Klik button Edit (icon pen) pada produk
2. ✅ Form ter-populate dengan data produk
3. ✅ Product Code ditampilkan (readonly)
4. Ubah data (misal: ubah harga jual)
5. ✅ Keuntungan per unit update otomatis
6. Submit
7. ✅ Data berhasil diupdate
8. ✅ Profit di database terupdate otomatis

---

### **Test 7: Validation**
**Required Fields Test:**
- Submit form kosong
- ✅ Error muncul untuk: Nama Produk, Harga Modal, Harga Jual

**Numeric Validation:**
- Input huruf di Harga Modal/Jual
- ✅ Error: harus numeric

**Min Value:**
- Input -100 di Harga Modal
- ✅ Error: minimum 0

---

### **Test 8: Delete Produk**
1. Klik button Delete (icon trash) pada produk
2. ✅ Muncul confirm dialog
3. Klik OK
4. ✅ Produk terhapus dari list
5. ✅ Success message muncul

---

### **Test 9: Pagination**
1. Tambah 21+ produk (lebih dari 20)
2. ✅ Pagination muncul di bottom table
3. ✅ Showing X to Y of Z results
4. Klik page 2
5. ✅ Load data page 2

---

### **Test 10: Kategori Integration**
Test apakah kategori Penjualan, Belanja, Operasional bisa dipilih:

1. Buka create produk
2. ✅ Dropdown kategori berisi:
   - (Kosong) Pilih Kategori (Opsional)
   - Penjualan
   - Belanja
   - Operasional
3. Pilih "Penjualan"
4. Submit
5. ✅ Produk tersimpan dengan category_id yang benar

---

### **Test 11: Table Display**
Di list produk, verify kolom table:

**Expected Columns:**
1. ✅ Kode Produk (font mono)
2. ✅ Nama Produk + Unit (sub text)
3. ✅ Kategori (atau "-" jika kosong)
4. ✅ Harga Modal (format currency)
5. ✅ Harga Jual (format currency)
6. ✅ Keuntungan (hijau jika positif, merah jika negatif)
7. ✅ Aksi (Edit + Delete buttons)

---

### **Test 12: Settings Page**
Buka: `http://localhost:8000/settings`

**Expected Card Produk:**
- ✅ Title: "Produk"
- ✅ Description: "Kelola data produk, harga modal, harga jual, dan keuntungan per unit"
- ✅ Icon: Package (hijau)
- ✅ Background: bg-green-100
- ✅ Hover: scale & shadow effect
- ✅ Clickable ke `/settings/products`

---

### **Test 13: Kategori dengan Transaction Type**
Buka: `http://localhost:8000/settings/categories`

**Expected:**
- ✅ Setiap kategori menampilkan badge:
  - "Penjualan" → Badge hijau "Pemasukan"
  - "Belanja" → Badge merah "Pengeluaran"
  - "Operasional" → Badge merah "Pengeluaran"
- ✅ Form create/edit ada dropdown "Jenis Transaksi"
- ✅ Dropdown options: Pemasukan, Pengeluaran

---

## 🎯 Success Criteria

**PASS jika semua ini OK:**
- ✅ Menu produk muncul di settings
- ✅ CRUD produk berfungsi sempurna
- ✅ Product code auto-generate dengan format benar
- ✅ Profit auto-calculate dan update real-time
- ✅ Validation bekerja
- ✅ Delete dengan konfirmasi
- ✅ Pagination berfungsi (jika >20 data)
- ✅ Kategori terintegrasi
- ✅ UI/UX responsif dan rapi

---

## 🐛 Bug Report Template

Jika menemukan bug, catat dengan format:

```
**Bug:** [Judul singkat]
**Steps to Reproduce:**
1. ...
2. ...
3. ...

**Expected:** ...
**Actual:** ...
**Screenshot:** [jika ada]
```

---

## 📝 Testing Notes

**Browser:** Chrome/Firefox/Safari
**Date:** 20 Oktober 2025
**Tester:** [Nama Anda]

### Test Results:
- [ ] Test 1-5: Basic CRUD ✅/❌
- [ ] Test 6-8: Edit & Delete ✅/❌
- [ ] Test 9: Pagination ✅/❌
- [ ] Test 10-11: Integration ✅/❌
- [ ] Test 12-13: UI/UX ✅/❌

### Issues Found:
1. ...
2. ...

---

**Ready to test!** 🚀
Start Laravel server: `php artisan serve`
Open browser: `http://localhost:8000/settings`
