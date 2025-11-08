# Panduan Menggunakan Fitur Cutoff

## Persiapan Sebelum Cutoff

Sebelum menjalankan cutoff, pastikan:

1. **Profit Sharing Config sudah diatur**
   - Buka: Menu Pengaturan → Profit Sharing
   - Pastikan ada satu config yang aktif (ditandai dengan badge "Aktif")
   - Total persentase harus = 100% (Fee Petugas + Perusahaan)

2. **Penerima Fee sudah dibuat**
   - Buka: Menu Pengaturan → Penerima Fee
   - Buat penerima fee (contoh: Wa Dulah, Pak Anto, dll)
   - Pastikan status "Aktif"

3. **Produk sudah memiliki Alokasi Fee**
   - Buka: Menu Pengaturan → Produk
   - Edit produk yang ada
   - Scroll ke bagian "Alokasi Fee per Produk"
   - Tambah penerima fee dan tentukan persentase (total ≤ 100%)
   - Contoh: Wa Dulah 60%, Pak Anto 40%

4. **Ada Transaksi Income**
   - Buka: Menu Transaksi
   - Tambah transaksi dengan tipe "Income"
   - Pilih produk yang sudah ada

## Cara Menjalankan Cutoff

1. **Buka Halaman Cutoff**
   - Klik menu "Cutoff" di navigasi atas

2. **Buat Cutoff Baru**
   - Klik tombol "Buat Cutoff Baru"
   - Isi form:
     - Tanggal Mulai: Tanggal awal periode
     - Tanggal Selesai: Tanggal akhir periode
     - Deskripsi: (opsional) Catatan untuk cutoff ini
   - Klik "Eksekusi Cutoff"

3. **Sistem akan otomatis**:
   - Menghitung total penjualan per produk dalam periode
   - Menghitung profit berdasarkan formula: (income/selling_price) × profit_per_unit
   - Membagi profit sesuai config: Fee Petugas vs Perusahaan
   - Mendistribusikan fee ke penerima sesuai alokasi produk
   - Menghitung capital: income - profit
   - Membuat balance kas untuk perusahaan

4. **Lihat Hasil Cutoff**
   - Setelah eksekusi, akan redirect ke halaman detail
   - Anda bisa lihat:
     - Total Fee Petugas
     - Total Kas Perusahaan
     - Breakdown per produk
     - Distribusi fee ke setiap penerima

## Contoh Perhitungan

**Data:**
- Produk: Levis
- Harga Modal: Rp 40.000
- Harga Jual: Rp 65.000
- Profit per Unit: Rp 25.000
- Transaksi Income: Rp 1.700.000 (periode 19-20 Okt 2025)

**Alokasi Fee:**
- Wa Dulah: 100%

**Profit Sharing Config:**
- Fee Petugas: 50%
- Perusahaan: 50%

**Perhitungan:**
1. Quantity Sold = Rp 1.700.000 / Rp 65.000 = 26.15 unit
2. Total Profit = 26.15 × Rp 25.000 = Rp 653.846
3. Fee Petugas = Rp 653.846 × 50% = Rp 326.923
4. Perusahaan (Kas) = Rp 653.846 × 50% = Rp 326.923
5. Capital = Rp 1.700.000 - Rp 653.846 = Rp 1.046.154

**Distribusi Fee:**
- Wa Dulah: Rp 326.923 × 100% = Rp 326.923

## Troubleshooting

### "Harap atur konfigurasi profit sharing terlebih dahulu"
- Belum ada config yang aktif
- Solusi: Buka Pengaturan → Profit Sharing, buat atau aktifkan satu config

### Tidak ada data di hasil cutoff
- Tidak ada transaksi income dalam periode yang dipilih
- Solusi: Pastikan ada transaksi income dalam periode cutoff

### Fee tidak terdistribusi ke penerima
- Produk belum memiliki alokasi fee
- Solusi: Edit produk dan tambahkan alokasi fee ke penerima

## Tips

1. **Periode Cutoff**: Biasanya bulanan (1-31), mingguan, atau sesuai kebutuhan
2. **Backup Data**: Sebelum cutoff besar, backup database dulu
3. **Verifikasi**: Cek hasil cutoff sebelum membagikan fee ke petugas
4. **Transaksi Processed**: Setelah cutoff, transaksi ditandai sebagai "processed" dan tidak akan diproses ulang
