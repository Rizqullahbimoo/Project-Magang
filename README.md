# Project-Magang – Aplikasi Pembuatan Dokumen Template

## Deskripsi
Project ini merupakan hasil dari kegiatan Magang di **PT Prima Layanan Nasional Enjiniring (PLNE)**.  
Aplikasi berbasis web ini dikembangkan untuk membantu pembuatan dokumen template secara cepat dan konsisten, khususnya untuk **Jasa Konsultansi** dan **Jasa Konstruksi**.

## Fitur Utama
- Halaman **Home** dengan navigasi ke menu Jasa Konsultansi dan Jasa Konstruksi.
- Form input untuk **Data Master** (judul pengadaan, nomor RKS, tahun, metode, pihak terkait, dsb).
- Pratinjau dokumen otomatis dengan format menyerupai kertas A4.
- Opsi **Download** dokumen dalam format `.docx` atau `.pdf`.
- Tampilan responsif dan terintegrasi dengan **FontAwesome** untuk ikon.

## Struktur Proyek
```
📂 Project-Magang
├── index.html              # Halaman utama (sebelumnya home-simple.html)
├── konsultansi.html        # Halaman editor untuk Jasa Konsultansi
├── konstruksi.html         # Halaman editor untuk Jasa Konstruksi
├── konsultansi.js          # Template dan logic Konsultansi
├── konstruksi.js           # Template dan logic Konstruksi
├── script.js               # Script utama (rendering & download)
├── style.css               # Gaya tampilan (CSS)
├── asset/                  # Logo dan gambar pendukung
└── README.md               # Dokumentasi proyek
```

## Cara Menjalankan
1. Clone repo:
   ```bash
   git clone https://github.com/rizqullahbimoo/Project-Magang.git
   cd Project-Magang
   ```
2. Buka file `index.html` di browser.
3. Navigasikan ke halaman Konsultansi atau Konstruksi untuk mulai membuat template dokumen.
4. Masukkan data yang dibutuhkan, pratinjau dokumen akan muncul otomatis.
5. Klik tombol **Download** untuk menyimpan dokumen dalam format `.docx` atau `.pdf`.

## Deploy
Proyek ini dapat diakses secara online melalui **GitHub Pages**:  
👉 [https://rizqullahbimoo.github.io/Project-Magang/](https://rizqullahbimoo.github.io/Project-Magang/)

## Teknologi yang Digunakan
- HTML, CSS, JavaScript
- Library:  
  - [FontAwesome](https://fontawesome.com/)  
  - [html-docx-js](https://www.npmjs.com/package/html-docx-js)  
  - [html2pdf.js](https://github.com/eKoopmans/html2pdf.js)

## Kontributor
- **Muhammad Rizqullah Bimo** – Mahasiswa Teknik Informatika ITERA (Program Magang).
- **Naufal Saqib Athaya** - Mahasiswa Teknik Informatika ITERA (Program Magang) .
