# Fitur Delete Cutoff

## Deskripsi
Fitur untuk menghapus cutoff terakhir dan mengembalikan semua data ke kondisi sebelum cutoff dilakukan.

## Cara Penggunaan

### Melalui Web Interface
1. Buka halaman **Cutoff** (`/cutoff`)
2. Pada cutoff paling atas (cutoff terakhir), akan muncul tombol **Delete** (ikon trash) di samping tombol "Detail"
3. Klik tombol Delete
4. Modal konfirmasi akan muncul dengan detail lengkap tentang:
   - Periode cutoff
   - Jumlah data yang akan dihapus
   - Impact pada cash balance dan management fee balance
   - Peringatan bahwa tindakan tidak dapat dibatalkan
5. Jika yakin, klik tombol **"Ya, Hapus Cutoff"**
6. Sistem akan melakukan rollback otomatis

### Melalui API
```bash
DELETE /cutoff/{cutoffPeriodId}
```

## Yang Terjadi Saat Delete Cutoff

Sistem akan melakukan **8 langkah rollback** secara otomatis:

### 1. Menghitung Impact
Menghitung total impact pada cash balance:
- **Modal Kembali**: Total capital_amount dari cutoff_calculations
- **Kas Perusahaan**: Total company_amount × company_cash_percentage
- **Total Impact**: Modal Kembali + Kas Perusahaan

### 2. Reset Transactions
- Semua transaksi `income` dalam periode cutoff akan di-reset
- Field `is_cutoff_processed` diubah dari `true` menjadi `false`
- Transaksi tetap ada di database, hanya statusnya yang berubah

### 3. Delete Fee Distributions
- Menghapus semua `cutoff_fee_distributions` yang terkait dengan cutoff ini
- Data fee distribution dihapus permanen

### 4. Delete Cutoff Calculations
- Menghapus semua `cutoff_calculations` untuk cutoff period ini
- Data perhitungan profit sharing dihapus permanen

### 5. Delete Capital Balances
- Menghapus semua `capital_balances` yang terkait dengan cutoff ini
- Data saldo modal dihapus permanen

### 6. Update Cash Balance
- **Dikurangi** total impact (modal kembali + kas perusahaan)
- Field `notes` diupdate dengan keterangan rollback
- Field `updated_at` diupdate

### 7. Update Management Fee Balance
- **Dikurangi** total management fee dari cutoff ini
- Field `notes` diupdate dengan keterangan rollback
- Hanya dijalankan jika total fee > 0

### 8. Delete Cutoff Period
- Menghapus record `cutoff_periods` itu sendiri
- Cutoff period dihapus permanen

## Keamanan & Validasi

### ✅ Validasi yang Ada:
1. **Hanya cutoff terakhir yang bisa dihapus**
   - Sistem akan cek apakah cutoff yang akan dihapus adalah cutoff dengan ID tertinggi
   - Jika bukan cutoff terakhir, akan muncul error
   
2. **Transaction-safe dengan Database Transaction**
   - Semua operasi dibungkus dalam `DB::beginTransaction()`
   - Jika ada error di tengah proses, semua perubahan akan di-rollback
   - Data tetap konsisten

3. **Logging lengkap**
   - Setiap step dicatat di log file
   - Memudahkan debugging jika terjadi masalah

4. **Konfirmasi sebelum delete**
   - Modal konfirmasi menampilkan detail lengkap impact
   - User harus explicitly klik "Ya, Hapus Cutoff"

### ⚠️ Peringatan:
- **Tindakan tidak dapat dibatalkan** setelah berhasil dijalankan
- **Pastikan data fisik juga dikembalikan** (uang tunai, catatan manual, dll)
- **Backup data** sebelum menghapus cutoff penting

## Contoh Skenario

### Sebelum Delete Cutoff #3:
```
Cash Balance:             Rp 711.668
Management Fee Balance:   Rp 710.668
Total Transactions:       58
Processed Transactions:   33
Total Cutoffs:            3
```

### Impact Cutoff #3:
```
Modal Kembali:  Rp 4.175.750
Company Cash:   Rp 165.510
Total Impact:   Rp 4.341.260
Management Fee: Rp 827.550
```

### Setelah Delete Cutoff #3:
```
Cash Balance:             Rp -3.629.592  (711.668 - 4.341.260)
Management Fee Balance:   Rp -116.882     (710.668 - 827.550)
Total Transactions:       58              (tetap sama)
Processed Transactions:   25              (33 - 8 transactions)
Total Cutoffs:            2               (3 - 1)
```

### Data yang Dihapus:
- 2 cutoff calculations
- 1 capital balance
- 3 fee distributions
- 1 cutoff period

### Data yang Di-reset:
- 8 transactions (is_cutoff_processed: true → false)

## Testing

### Test Manual via UI:
1. Login ke aplikasi
2. Buka `/cutoff`
3. Klik tombol delete pada cutoff terakhir
4. Periksa modal konfirmasi menampilkan info yang benar
5. Klik "Ya, Hapus Cutoff"
6. Verifikasi redirect ke `/cutoff` dengan success message
7. Periksa cash balance dan management fee balance berkurang sesuai

### Test via Tinker:
```php
// Lihat kondisi sebelum delete
DB::table('cutoff_periods')->count();
DB::table('cash_balance')->first()->current_balance;

// Delete cutoff (via controller)
$controller = new App\Http\Controllers\CutoffController();
$controller->destroy(3);

// Verifikasi kondisi setelah delete
DB::table('cutoff_periods')->count(); // Berkurang 1
DB::table('cash_balance')->first()->current_balance; // Berkurang sesuai impact
```

## Technical Details

### File yang Dimodifikasi:

#### Backend:
1. **app/Http/Controllers/CutoffController.php**
   - Method `destroy($id)` - Logika delete dan rollback

2. **routes/web.php**
   - Route `DELETE /cutoff/{cutoffPeriod}`

#### Frontend:
3. **resources/js/Components/DeleteCutoffModal.jsx**
   - Modal konfirmasi dengan detail impact
   - Menampilkan semua data yang akan dihapus
   - Warning dan validasi

4. **resources/js/Pages/Cutoff/Index.jsx**
   - Tombol delete pada cutoff terakhir
   - State management untuk modal
   - Handle delete via Inertia router

### Dependencies:
- Laravel 11
- Inertia.js
- React
- Headless UI (untuk modal)
- Lucide React (untuk icons)

## Troubleshooting

### Error: "Hanya cutoff terakhir yang dapat dihapus"
**Penyebab**: Mencoba menghapus cutoff yang bukan cutoff terakhir
**Solusi**: Hanya cutoff dengan ID tertinggi yang bisa dihapus

### Error: "Column not found: management_fee_amount"
**Penyebab**: Bug di versi lama yang menggunakan kolom salah
**Solusi**: Sudah diperbaiki, menggunakan kolom `fee_amount` yang benar

### Cash balance atau fee balance menjadi negatif
**Penyebab**: Normal jika cutoff yang dihapus menambahkan kas lebih banyak dari kas yang tersedia
**Solusi**: Ini menunjukkan kondisi sebelum cutoff. Lakukan rekonsiliasi jika perlu

## Best Practices

1. **Backup database** sebelum delete cutoff penting
2. **Verifikasi data fisik** sesuai dengan kondisi sebelum cutoff
3. **Jangan delete cutoff** yang sudah lama (> 1 bulan) tanpa pertimbangan matang
4. **Gunakan fitur ini** hanya untuk koreksi kesalahan cutoff terbaru
5. **Dokumentasikan alasan** delete cutoff di notes atau log eksternal

## Future Improvements

1. **Soft delete** untuk cutoff periods (menambahkan `deleted_at` column)
2. **Restore capability** untuk mengembalikan cutoff yang sudah dihapus
3. **Audit trail** yang lebih detail tentang siapa yang delete kapan
4. **Konfirmasi ganda** dengan mengetik "DELETE" atau password
5. **Export data** cutoff sebelum delete untuk backup

---

**Dibuat**: 3 November 2025
**Terakhir Diupdate**: 3 November 2025
**Versi**: 1.0
