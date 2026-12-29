# Struk Studio

Generator struk thermal statis. Buka `index.html` untuk versi utama atau `beta.html` untuk versi beta. Keduanya memakai tampilan bersama dari `app.css` dan `app.js`; tidak membutuhkan proses build.

Versi sebelum perombakan disimpan utuh di `old/index.html` dan dapat diakses melalui `/old/`. Versi beta lamanya tetap tersedia di `/old/beta`. Sumber arsip: commit `6eb19d7`.

Deploy produksi memakai integrasi GitHub → Cloudflare Pages (project `struk`, branch `main`). Domain tujuan: `struk.posnew.com`; domain bawaan: `struk.pages.dev`.

## Toko Fit Solution (khusus `/beta`)

Pilih **Toko Fit Solution** melalui kartu preset di bagian **01 Pilih desain struk**, daftar pilihan desain, atau pintasan **Preset 80 mm** di sidebar. Template mengikuti format struk referensi 42 kolom tanpa tulisan tangan tanggal di atasnya, dengan dukungan:

- **2 Memori siap pakai**:
  - **Memori 1**: 2 item (`HR STRUK THERMAL 80x80mm GOLD | 50-Roll/BOX` 1 BOX = 50 kuantitas + `Printer BLUEPRINT BP-LITE80L 80mm USB+LAN+RJ-11 Desktop Thermal Printer` 1 PCS), total Rp1.482.000, pembayaran default Tunai Rp1.500.000 (Kembali Rp18.000).
  - **Memori 2**: 1 item (`HR STRUK THERMAL 80x80mm GOLD | 50-Roll/BOX` 1 BOX = 50 kuantitas), total Rp575.000, pembayaran default Qris BCA.
  - Perubahan dapat disimpan per memori ke penyimpanan lokal browser (**Simpan ke memori**) atau dikembalikan ke contoh asli (**Reset default**).
- **Tanggal, waktu, dan pembayaran fleksibel**: ubah tanggal/waktu (otomatis memperbarui awalan `YYMMDD` pada nomor struk) dan pilih metode pembayaran (`Tunai` dengan hitung kembalian otomatis, `Qris BCA`, `Transfer BCA`, `Debit BCA`, `QRIS`, atau ketik sendiri).

## Dukungan Printer Blueprint Lite Series (80×80 mm)

Pilih ukuran kertas **Thermal 58 mm** atau **Thermal 80×80 mm (Blueprint Lite)** di bagian **Sentuhan akhir**. Mode 80×80 mm menyetel `@page` ke `80 mm` dengan lebar konten default `72 mm` (area cetak efektif Blueprint BP-LITE80L) dan slider lebar hingga `80 mm`.

## Mega Plastik

Pilih **Stationary → Mega Plastik** melalui kartu atau pilihan desain. Template mengisi contoh transaksi dari foto: alamat, waktu 4 Mei 2026 pukul 11.47, dua barang, total Rp315.000, dan catatan toko. Semua kolom yang sebelumnya bisa diedit tetap tersedia.

Template memakai lebar konten 58 mm dan font 9 px agar susunan referensi muat. Pengaturan cetak dapat diubah di **Sentuhan akhir → Pengaturan cetak**. Ketika keluar dari Mega Plastik, data Stationary, tanggal, dan pengaturan ukuran sebelumnya dipulihkan. Versi beta menyimpan keranjang Mega Plastik terpisah dari keranjang Stationary biasa.

Harga satuan tape pada foto dibulatkan menjadi Rp9.167, sedangkan enam buah berjumlah Rp55.000. Contoh menggunakan harga satuan 9166,67 dan pembulatan per baris ke rupiah agar total sesuai foto.

## Fitur yang dipertahankan

- Seluruh kategori dan template lama di masing-masing halaman.
- Edit bisnis, alamat, tanggal, logo, catatan, tambah/hapus barang, perhitungan langsung, kalibrasi kertas, dan cetak.
- Khusus beta: Toko Fit Solution (2 Memori, 80×80 mm), Sembako dan template Swalayan, pilihan font, nomor struk manual/acak, kasir acak, acak urutan barang, serta penyimpanan keranjang lokal.

## Verifikasi

Dengan Node.js dan Playwright tersedia, jalankan `node tests/smoke.cjs`. Gunakan variabel `BROWSER_CHANNEL=msedge` untuk Microsoft Edge atau Chromium bawaan Playwright jika variabel tidak ditentukan. `SCREENSHOT_DIR` opsional untuk menyimpan gambar review.

Pengujian mencakup 113 kombinasi kategori/template lama, Mega Plastik, Toko Fit Solution (Memori 1 & 2, tanggal/waktu, cara pembayaran, penyimpanan/reset memori, cetak 80 mm), perhitungan, logo, teks aman, pemulihan data, fitur beta, tampilan 320–1440 px, dan pemisahan tampilan cetak.
