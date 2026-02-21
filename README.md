# Kalkulator Splitter Ratio

## Apakah Ini?

Ini adalah website kalkulator untuk menghitung redaman splitter fiber optik. Dibuat dengan HTML, CSS (Tailwind), dan JavaScript murni.

---

## Cara Kerja Aplikasi (Penjelasan Manusiawi)

### 1. **State Management - "Buku Catatan Digital"**

Bayangkan aplikasi ini punya buku catatan kecil yang selalu dibawa kemana-mana. Di dalam buku itu ditulis:

- `currentSFP`: Angka SFP yang sedang dipakai sekarang
- `currentRatio`: Pilihan splitter yang sedang dipilih (1:2, 1:4, dll)
- `currentLoss`: Berapa banyak yang akan dikurangkan
- `currentHasil`: Hasil hitungan setelah dikurang
- `iterasi`: Hitungan ke berapa? (1,2,3,4...)
- `history`: Tempat menyimpan semua hitungan yang sudah dilakukan

Setiap kali pengguna melakukan sesuatu, buku catatan ini selalu diperbarui.

### 2. **Splitter Data - "Daftar Menu"**

Aplikasi ini punya daftar menu seperti di restoran:

| Menu | Yang Terjadi |
|------|--------------|
| 1:2 | Angka SFP dikurangi 4 |
| 1:4 | Angka SFP dikurangi 8 |
| 1:8 | Angka SFP dikurangi 10 |
| 1:16 | Angka SFP dikurangi 14 |

Jadi kalau pengguna punya SFP = 7 dan pilih menu 1:2, maka 7 - 4 = 3.

### 3. **Aturan Main di Awal**

Di awal permainan (hitungan pertama), pengguna cuma boleh memasukkan angka SFP tertentu saja, yaitu: **1, 3, 5, 7, 9**.

Kenapa? Karena di dunia fiber optik, nilai SFP awal biasanya ganjil. Kalau pengguna coba masukkan angka genap, aplikasi akan otomatis membetulkan ke angka ganjil terdekat.

### 4. **Toast Notification - "Asisten Pemberi Tahu"**

Ini adalah kotak notifikasi yang muncul sebentar terus hilang. Fungsinya memberi tahu pengguna:

- "Kamu berhasil menghitung!" (warna hijau)
- "Waduh, ada yang salah nih" (warna merah)
- "Hati-hati ya..." (warna kuning)
- "Informasi penting nih" (warna biru)

Toast ini muncul di tengah atas layar, punya efek kaca (glassmorphism), dan otomatis menghilang setelah 2.5 detik.

### 5. **DOM Elements - "Semua Bagian yang Bisa Dipegang"**

Ini adalah daftar semua tombol, kotak, dan tempat di halaman web yang sudah kita beri nama. Misalnya:

- `sfpInput`: Kotak tempat mengisi angka SFP
- `ratioSelect`: Pilihan menu splitter
- `hitungBtn`: Tombol "Hitung"
- `hasilCard`: Kotak tempat hasil hitungan muncul
- `historyContainer`: Tempat daftar riwayat perhitungan

### 6. **Alur Perhitungan**

**Langkah 1:** Pengguna mengisi angka SFP (misal: 7) dan memilih splitter ratio (misal: 1:2)

**Langkah 2:** Klik tombol "Hitung"

**Langkah 3:** Aplikasi menghitung: 7 + (-4) = 3

**Langkah 4:** Hasil (3) muncul di layar

**Langkah 5:** Pengguna ditanya: "Mau lanjut atau selesai?"

- Kalau **LANJUT**: Angka 3 tadi jadi SFP baru, dan pengguna bisa pilih ratio lagi
- Kalau **SELESAI**: Hitungan berakhir, hasil akhir ditampilkan

### 7. **History - "Buku Kenangan"**

Semua perhitungan yang sudah dilakukan disimpan di history. Pengguna bisa:

- Melihat kembali hitungan sebelumnya
- Klik item history untuk memakai data itu lagi
- Lihat statistik: total perhitungan dan rata-rata redaman
- Hapus history (dengan konfirmasi dulu)

### 8. **Modal Konfirmasi - "Nanya Dulu, Yakin?"**

Kalau pengguna mau menghapus history, muncul kotak dialog yang nanya: "Yakin mau dihapus?" dengan pilihan:

- **Batal**: Nggak jadi hapus
- **Hapus**: Lanjut hapus

Kotak ini juga punya efek kaca dan animasi halus.

---

## Fitur-Fitur Aplikasi

| Fitur | Deskripsi |
|-------|-----------|
| **Input SFP** | Kotak isi angka, cuma ganjil di awal |
| **Pilih Ratio** | Pilihan 1:2, 1:4, 1:8, 1:16 |
| **Tombol Hitung** | Mulai menghitung |
| **Hasil Perhitungan** | Menampilkan angka hasil dan rumusnya |
| **Tombol Lanjut** | Hitung lagi dengan hasil sebelumnya |
| **Tombol Selesai** | Akhiri perhitungan |
| **History** | Menyimpan 10 hitungan terakhir |
| **Statistik** | Total hitungan dan rata-rata |
| **Clear History** | Hapus semua history (dengan konfirmasi) |
| **Reset** | Mulai dari awal lagi |
| **Toast Notifikasi** | Pesan yang muncul sebentar |
| **Modal Konfirmasi** | Kotak dialog "Yakin?" |

---

## Struktur File

```
splitter-ratio/
├── index.html      # Halaman utama (HTML + Tailwind)
└── script.js       # Semua logika JavaScript
```

---

## Cara Menjalankan

1. Download atau clone repositori ini
2. Buka file `index.html` di browser
3. Selesai! Langsung bisa dipakai

Tidak perlu install apa-apa karena semua library (Tailwind, Font Awesome) sudah pakai CDN.

---

## Contoh Penggunaan

**Skenario:** Mau hitung dari SFP 7 dengan splitter 1:2

1. Isi kotak SFP dengan angka **7**
2. Pilih ratio **1:2**
3. Klik **Hitung**
4. Hasil: **3 dB** muncul
5. Klik **Lanjut** (karena mau hitung lagi)
6. Pilih ratio **1:4** untuk SFP = 3
7. Hasil: **-5 dB** (negatif)
8. Klik **Selesai**
9. Hasil akhir: **-5 dB**
10. Lihat history: ada 2 hitungan tersimpan

---

## Penjelasan Kode dengan Analogi

### State Management
```
let state = { ... }
```
**Analogi:** Buku catatan saku yang selalu dibawa programmer. Semua angka penting dicatat di sini.

### splitterData
```
const splitterData = { ... }
```
**Analogi:** Daftar menu di restoran. Setiap menu punya nama dan "bahan" yang harus dikurang.

### validSFP_Awal
```
const validSFP_Awal = [1, 3, 5, 7, 9]
```
**Analogi:** Peraturan main di level 1. Cuma angka-angka ini yang boleh dipakai.

### showToast()
```
function showToast() { ... }
```
**Analogi:** Asisten pribadi yang muncul bentar, ngasih tahu sesuatu, terus pergi lagi.

### hitungRedaman()
```
function hitungRedaman(sfp, ratioKey) { ... }
```
**Analogi:** Mesin kasir. Masukkan harga (SFP) dan pilihan menu (ratio), keluar total harganya.

### validasiInputAwal()
```
function validasiInputAwal(sfp, ratio) { ... }
```
**Analogi:** Satpam di pintu masuk. Ngecek tiket sudah diisi dengan benar belum.

### tambahHistory()
```
function tambahHistory(sfp, ratioKey, hasil, iterasi) { ... }
```
**Analogi:** Buku tamu. Setiap ada hitungan baru, dicatat di buku tamu.

### updateHistoryDisplay()
```
function updateHistoryDisplay() { ... }
```
**Analogi:** Petugas yang nempel catatan di papan pengumuman. Kalau ada tamu baru, catatannya ditampilkan.

### useHistoryItem()
```
window.useHistoryItem = function(index) { ... }
```
**Analogi:** "Pakai resep yang dulu". Kalau diklik, data lama dipakai lagi.

### updateStatistik()
```
function updateStatistik() { ... }
```
**Analogi:** Kasir yang hitung total penjualan dan rata-rata.

### resetPerhitungan()
```
function resetPerhitungan() { ... }
```
**Analogi:** Tombol "Mulai Lagi" di game. Semua balik ke awal, tapi skor tertinggi (history) tetap ada.

### showConfirmModal()
```
function showConfirmModal(message, onConfirm) { ... }
```
**Analogi:** Resepsionis yang nanya "Bapak/Ibu yakin?" sebelum melakukan sesuatu yang penting.

---

## Developer

Dibuat oleh **Zaki** dan **Aizar**

---

## Catatan Tambahan

- Aplikasi ini **tidak pakai database**, semua data cuma disimpan sementara di memori browser
- Kalau halaman di-refresh, semua history dan hasil perhitungan akan hilang
- Cocok untuk belajar JavaScript dasar dan manipulasi DOM

---

**Selamat mencoba!** 🎉
