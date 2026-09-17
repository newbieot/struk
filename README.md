# Struk Studio

Generator struk thermal statis. Buka `index.html` untuk versi utama atau `beta.html` untuk versi beta. Keduanya memakai tampilan bersama dari `app.css` dan `app.js`; tidak membutuhkan proses build.

Versi sebelum perombakan disimpan utuh di `old/index.html` dan dapat diakses melalui `/old/`. Versi beta lamanya tetap tersedia di `/old/beta`. Sumber arsip: commit `6eb19d7`.

Deploy produksi memakai integrasi GitHub → Cloudflare Pages (project `struk`, branch `main`). Domain tujuan: `struk.posnew.com`; domain bawaan: `struk.pages.dev`.

## Mega Plastik

Pilih **Stationary → Mega Plastik** melalui kartu atau pilihan desain. Template mengisi contoh transaksi dari foto: alamat, waktu 4 Mei 2026 pukul 11.47, dua barang, total Rp315.000, dan catatan toko. Semua kolom yang sebelumnya bisa diedit tetap tersedia.

Template memakai lebar konten 58 mm dan font 9 px agar susunan referensi muat. Pengaturan cetak dapat diubah di **Sentuhan akhir → Pengaturan cetak**. Ketika keluar dari Mega Plastik, data Stationary, tanggal, dan pengaturan ukuran sebelumnya dipulihkan. Versi beta menyimpan keranjang Mega Plastik terpisah dari keranjang Stationary biasa.

Harga satuan tape pada foto dibulatkan menjadi Rp9.167, sedangkan enam buah berjumlah Rp55.000. Contoh menggunakan harga satuan 9166,67 dan pembulatan per baris ke rupiah agar total sesuai foto.

## Fitur yang dipertahankan

- Seluruh kategori dan template lama di masing-masing halaman.
- Edit bisnis, alamat, tanggal, logo, catatan, tambah/hapus barang, perhitungan langsung, kalibrasi kertas, dan cetak.
- Khusus beta: Sembako dan template Swalayan, pilihan font, nomor struk manual/acak, kasir acak, acak urutan barang, serta penyimpanan keranjang lokal.

## Verifikasi

Dengan Node.js dan Playwright tersedia, jalankan `node tests/smoke.cjs`. Gunakan variabel `BROWSER_CHANNEL=msedge` untuk Microsoft Edge atau Chromium bawaan Playwright jika variabel tidak ditentukan. `SCREENSHOT_DIR` opsional untuk menyimpan gambar review.

Pengujian mencakup 113 kombinasi kategori/template lama, Mega Plastik, perhitungan, logo, teks aman, pemulihan data, fitur beta, tampilan 320–1440 px, dan pemisahan tampilan cetak. Pencetakan fisik tetap memerlukan printer dengan kertas thermal 58 mm.
