# DocTemp – Sistem Informasi Pembuatan Dokumen RKS

[![Tests](https://github.com/rizqullahbimoo/Project-Magang/actions/workflows/test.yml/badge.svg)](https://github.com/rizqullahbimoo/Project-Magang/actions/workflows/test.yml)
![Tanpa dependensi runtime](https://img.shields.io/badge/dependensi-0%20(build--free)-0b67a8)
![Vanilla JS](https://img.shields.io/badge/JavaScript-vanilla-f7df1e)

Aplikasi web untuk menyusun dokumen **Rencana Kerja dan Syarat-Syarat (RKS)** pengadaan
**Jasa Konsultansi** dan **Jasa Konstruksi**. Proyek ini dibuat selama magang di
**PT Prima Layanan Nasional Enjiniring (PLNE)**.

🔗 **Demo:** https://rizqullahbimoo.github.io/Project-Magang/

![Editor DocTemp: form data master di kiri, pratinjau A4 dengan penanda klausul otomatis di kanan](docs/screenshots/editor.png)

## Latar Belakang

Sebelumnya dokumen RKS disusun secara manual:

1. Data diisi di Excel (sheet *Pengisian*).
2. Rumus `IF` di sheet *Master* memilih paragraf klausul sesuai metode pengadaan.
3. Word **Mail Merge** menarik data dari sheet *Data* ke template dokumen.

Alur ini rapuh. Sumber data Mail Merge terkunci ke path file di satu laptop, beberapa
isian tidak tersambung ke dokumen, dan rujukan antar-bagian harus diperbaiki manual.

DocTemp memindahkan seluruh alur tersebut ke satu aplikasi web:

| Alur manual | DocTemp |
|---|---|
| Sheet *Pengisian* | Form data master dengan validasi & indikator kelengkapan, **atau impor langsung file Excel lama** |
| Sheet *Master* (daftar pilihan + rumus IF) | `js/master.js`: pilihan & pustaka klausul |
| Sheet *Data* | `engine.buildData()`: nilai turunan (tanggal, bulan, tahun, terbilang) |
| Template Word + Mail Merge | `js/templates.js` + pratinjau A4 real-time |
| File `.docx` tersimpan di satu laptop | Unduh **Word (.docx)** / **PDF**, banyak draf tersimpan otomatis |

## Fitur

**Penyusunan dokumen**
- **Klausul otomatis.** Paragraf penyampaian penawaran, evaluasi, negosiasi, dan pembayaran
  berganti sesuai metode yang dipilih.
- **Pratinjau A4 real-time** dengan sampul berkop, daftar isi bernomor halaman, header/footer,
  blok tanda tangan, dan contoh format lampiran (surat penawaran, pakta integritas, dll.).
- **Penomoran & rujukan otomatis.** "BAB IV klausul 4.7" atau "BAB V Lampiran 2" selalu konsisten.
- **Penanda isian.** Data dari form, klausul otomatis, dan isian kosong diberi warna berbeda.
  Klik bagian dokumen untuk langsung menuju field terkait.

**Pengelolaan data**
- **Impor dari Excel (.xlsx).** File "Pengisian" dari alur manual lama langsung mengisi form.
  Isian yang tidak valid dilaporkan beserta alasannya. Dibuat tanpa library: `.xlsx` dibaca
  sebagai ZIP + XML dengan `DecompressionStream` bawaan browser.
- **Banyak draf** tersimpan otomatis di browser: buka, duplikat, dan hapus dari beranda.
- **Undo/Redo** (Ctrl+Z / Ctrl+Y). Ketikan beruntun digabung menjadi satu langkah.
- **Validasi** field wajib, format tahun, dan jangka waktu, dengan peringatan sebelum mengunduh.
- Simpan/buka draf sebagai file `.json` untuk dipindahkan antar-komputer.

**Ekspor**
- **Word (.docx) asli** dengan heading, daftar isi otomatis, header, dan footer bernomor halaman.
- **PDF** lewat dialog cetak, jadi teks tetap bisa dipilih dan dicari.
- Berjalan **offline**: library `docx` disertakan di repo, tidak bergantung pada CDN.

**Tampilan**
- Responsif. Di layar kecil, form dan pratinjau dipisah menjadi dua tab.
- Navigasi keyboard, label form yang terhubung, dan kontras warna yang memenuhi standar keterbacaan.

## Tangkapan Layar

| Beranda & daftar draf | Menu editor |
|---|---|
| ![Daftar draf di beranda](docs/screenshots/beranda-draf.png) | ![Menu impor Excel dan draf](docs/screenshots/menu.png) |

| Hasil Word: lampiran | Hasil Word: pengesahan |
|---|---|
| ![Lampiran Pakta Integritas pada file Word](docs/screenshots/word-lampiran.png) | ![Blok tanda tangan pada file Word](docs/screenshots/word-pengesahan.png) |

| Seluler: form | Seluler: pratinjau |
|---|---|
| <img src="docs/screenshots/mobile-form.png" width="260" alt="Form di layar seluler"> | <img src="docs/screenshots/mobile-preview.png" width="260" alt="Pratinjau di layar seluler"> |

## Arsitektur

```
 Form (fields.js) ──┐
 Impor Excel ───────┤                ┌─► preview.js ──► Pratinjau A4 / PDF
 Draf (drafts.js) ──┼─► engine.js ───┤
                    │   compileDocument()   └─► export-docx.js ─► Word (.docx)
 master.js ─────────┤   (data + klausul +
 templates.js ──────┘    penomoran → blok)
```

`engine.compileDocument()` menghasilkan **satu daftar blok** (judul, paragraf, butir daftar,
tanda tangan, dst.) yang dipakai bersama oleh pratinjau HTML dan ekspor Word, sehingga
isi keduanya selalu identik.

```
├── index.html            Beranda: pilih jenis dokumen, daftar draf
├── editor.html           Editor (editor.html?jenis=… atau ?draft=…)
├── css/style.css         Gaya aplikasi, kertas A4, dan aturan cetak
├── js/
│   ├── master.js         Daftar pilihan & pustaka klausul (≈ sheet Master)
│   ├── fields.js         Definisi form + data contoh fiktif (≈ sheet Pengisian)
│   ├── templates.js      Kerangka dokumen per BAB (≈ template Word)
│   ├── engine.js         Data turunan, validasi, mail merge → blok dokumen
│   ├── preview.js        Render & pemecahan halaman A4, daftar isi
│   ├── export-docx.js    Ekspor .docx
│   ├── xlsx-import.js    Pembaca .xlsx tanpa library
│   ├── drafts.js         Penyimpanan banyak draf (localStorage)
│   ├── history.js        Undo/Redo
│   ├── app.js / home.js  Interaksi editor & beranda
│   └── logo-data.js      Logo (base64) untuk disematkan ke .docx
├── vendor/docx/          Library docx 8.5.0 (MIT)
├── tests/                Unit test (node:test) + fixture Excel fiktif
└── docs/screenshots/     Gambar untuk README
```

Menambah field cukup dilakukan di `fields.js`, lalu memakainya di `templates.js`
sebagai `{namaField}`. Form, validasi, impor Excel, dan pratinjau mengikuti otomatis.

## Menjalankan

Tidak perlu instalasi atau build. Buka `index.html` di browser, atau jalankan server lokal:

```bash
python -m http.server 8000
# buka http://localhost:8000
```

## Pengujian

```bash
npm test        # node --test, tanpa dependensi (Node 20+)
```

24 unit test mencakup terbilang, validasi, pemilihan klausul, penomoran & rujukan,
penyimpanan draf, undo/redo, dan impor Excel. Test dijalankan otomatis oleh
GitHub Actions di Node 20 dan 22 setiap kali ada push.

## Teknologi

HTML, CSS, JavaScript (tanpa framework, tanpa build) ·
[docx](https://docx.js.org) 8.5 · [Font Awesome](https://fontawesome.com) 6 · Plus Jakarta Sans ·
`node:test` · GitHub Actions

## Catatan

Isi dokumen adalah ringkasan poin-poin utama RKS untuk keperluan demonstrasi.
Seluruh nama dan data contoh bersifat fiktif. Template dan data asli perusahaan
tidak disertakan di repositori ini.

## Kontributor

| Nama | Peran |
|---|---|
| **Muhammad Rizqullah Bimo** | Developer: analisis alur manual, pengembangan aplikasi, pengujian |
| **Naufal Saqib Athaya** | UI/UX Designer: perancangan antarmuka dan pengalaman pengguna |

Keduanya mahasiswa Teknik Informatika ITERA, peserta program magang di PT PLNE.
