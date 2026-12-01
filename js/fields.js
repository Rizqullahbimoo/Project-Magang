/**
 * DEFINISI FORM (Data Master)
 * -----------------------------------------------------------------------------
 * Padanan sheet "Pengisian" pada Excel manual. Form di halaman editor dibuat
 * otomatis dari daftar ini, sehingga menambah field cukup di satu tempat.
 *
 * type    : text | textarea | select | date | year | number
 * options : nama daftar pilihan di MASTER.pilihan (bisa berbeda per jenis)
 * list    : true → isi textarea dipecah per baris menjadi butir daftar
 */
window.DocTemp = window.DocTemp || {};

window.DocTemp.FIELD_GROUPS = [
  {
    id: "identitas",
    title: "Identitas Pengadaan",
    icon: "fa-file-signature",
    fields: [
      { key: "judulPengadaan", label: "Judul Pengadaan", type: "text", required: true, placeholder: "Pekerjaan Jasa ... " },
      { key: "noRks", label: "Nomor RKS", type: "text", required: true, placeholder: "000.RKS/P.00.03/PLNE01200/2025" },
      { key: "tanggalRks", label: "Tanggal RKS", type: "date", required: true },
      { key: "tempatRks", label: "Tempat Penetapan", type: "text", required: true, default: "Jakarta" },
      { key: "pengguna", label: "Pengguna Jasa", type: "text", required: true, placeholder: "Direktur ..." },
      { key: "proyek", label: "Proyek / Unit", type: "text", required: true, placeholder: "Nama proyek atau unit kerja" },
      { key: "sumberDana", label: "Sumber Dana", type: "text", required: true, default: "Anggaran Operasi PT PLN Enjiniring" },
    ],
  },
  {
    id: "metode",
    title: "Metode Pengadaan",
    icon: "fa-sitemap",
    hint: "Pilihan di sini menentukan paragraf klausul yang dipakai di BAB I dan BAB III.",
    fields: [
      { key: "metodePengadaan", label: "Metode Pengadaan", type: "select", options: "metodePengadaan", required: true },
      { key: "metodePenyampaian", label: "Metode Penyampaian Dokumen Penawaran", type: "select", options: "metodePenyampaian", required: true },
      { key: "metodeEvaluasi", label: "Metode Evaluasi", type: "select", options: "metodeEvaluasi", required: true },
      { key: "jenisPerjanjian", label: "Jenis Perjanjian/Kontrak", type: "select", options: "jenisPerjanjian", required: true },
      { key: "tataCaraPembayaran", label: "Tata Cara Pembayaran", type: "select", options: "tataCaraPembayaran", required: true },
    ],
  },
  {
    id: "pelaksanaan",
    title: "Pelaksanaan Pekerjaan",
    icon: "fa-person-digging",
    fields: [
      { key: "lokasiPekerjaan", label: "Lokasi Pekerjaan", type: "text", required: true, placeholder: "Kantor Pusat PT PLN Enjiniring, Jakarta" },
      { key: "jangkaWaktu", label: "Jangka Waktu (hari kalender)", type: "number", required: true, min: 1, max: 3650, placeholder: "90" },
      { key: "direksiPekerjaan", label: "Direksi Pekerjaan", type: "text", required: true, placeholder: "Vice President ..." },
      { key: "pengawasPekerjaan", label: "Pengawas Pekerjaan", type: "text", required: true, placeholder: "Manajer ..." },
      { key: "lingkupPekerjaan", label: "Lingkup Pekerjaan", type: "textarea", list: true, rows: 4, help: "Satu butir per baris." },
    ],
  },
  {
    id: "kualifikasi",
    title: "Kualifikasi Penyedia",
    icon: "fa-clipboard-check",
    fields: [
      { key: "sptTahun", label: "SPT Tahunan Tahun", type: "year", required: true },
      { key: "ppnTahun", label: "PPN Tahun", type: "year", required: true },
      { key: "laporanKeuanganTahun", label: "Laporan Keuangan Tahun", type: "year", required: true },
      { key: "pengalamanSejenis", label: "Pengalaman Pekerjaan Sejenis", type: "text", required: true, placeholder: "pekerjaan kajian/konsultansi proses bisnis" },
      { key: "persyaratanPersonil", label: "Persyaratan Personil / Tenaga Ahli", type: "textarea", list: true, rows: 4, help: "Satu butir per baris." },
    ],
  },
  {
    id: "pengesahan",
    title: "Pengesahan Dokumen",
    icon: "fa-pen-nib",
    fields: [
      { key: "disusunJabatan", label: "Disusun oleh (Jabatan)", type: "text", required: true, placeholder: "Manajer Sub Bidang Perencana Pengadaan" },
      { key: "disusunNama", label: "Disusun oleh (Nama)", type: "text", required: true },
      { key: "mengetahuiJabatan", label: "Mengetahui (Jabatan)", type: "text", required: true, placeholder: "Vice President ..." },
      { key: "mengetahuiNama", label: "Mengetahui (Nama)", type: "text", required: true },
      { key: "menyetujuiJabatan", label: "Menyetujui (Jabatan)", type: "text", required: true, placeholder: "Vice President ..." },
      { key: "menyetujuiNama", label: "Menyetujui (Nama)", type: "text", required: true },
    ],
  },
];

/** Data contoh fiktif untuk demo (tombol "Isi Contoh"). */
window.DocTemp.SAMPLE = {
  konsultansi: {
    judulPengadaan: "Pekerjaan Jasa Konsultansi Kajian Digitalisasi Proses Pengadaan PT PLN Enjiniring",
    noRks: "012.RKS/P.00.03/PLNE01200/2025",
    tanggalRks: "2025-08-14",
    tempatRks: "Jakarta",
    pengguna: "Direktur Operasi",
    proyek: "Program Transformasi Digital",
    sumberDana: "Anggaran Operasi PT PLN Enjiniring Tahun 2025",
    metodePengadaan: "Seleksi Terbatas",
    metodePenyampaian: "Satu Tahap Dua Sampul",
    metodeEvaluasi: "Sistem Kualitas dan Biaya",
    jenisPerjanjian: "Perjanjian/Kontrak Lumsum",
    tataCaraPembayaran: "Angsuran/Termin",
    lokasiPekerjaan: "Kantor Pusat PT PLN Enjiniring, Jakarta",
    jangkaWaktu: "120",
    direksiPekerjaan: "Vice President Teknologi Informasi",
    pengawasPekerjaan: "Manajer Sistem Informasi",
    lingkupPekerjaan:
      "Pemetaan proses bisnis pengadaan saat ini (as-is)\nPerancangan proses bisnis usulan (to-be)\nPenyusunan kebutuhan sistem informasi pengadaan\nPenyusunan peta jalan (roadmap) implementasi",
    sptTahun: "2024",
    ppnTahun: "2024",
    laporanKeuanganTahun: "2024",
    pengalamanSejenis: "pekerjaan konsultansi kajian proses bisnis atau transformasi digital",
    persyaratanPersonil:
      "1 (satu) Ketua Tim, S1 Teknik Industri/Informatika, pengalaman minimal 8 tahun\n2 (dua) Analis Proses Bisnis, S1 Teknik Industri/Manajemen, pengalaman minimal 3 tahun\n1 (satu) Analis Sistem Informasi, S1 Informatika/Sistem Informasi, pengalaman minimal 3 tahun",
    disusunJabatan: "Manajer Sub Bidang Perencana Pengadaan",
    disusunNama: "Budi Santoso",
    mengetahuiJabatan: "Vice President Pemasaran",
    mengetahuiNama: "Siti Rahmawati",
    menyetujuiJabatan: "Vice President Sumber Daya Enjiniring dan Umum",
    menyetujuiNama: "Andi Pratama",
  },
  konstruksi: {
    judulPengadaan: "Pekerjaan Pembangunan Gedung Gardu Induk 150 kV Contoh",
    noRks: "027.RKS/P.00.03/PLNE01200/2025",
    tanggalRks: "2025-09-02",
    tempatRks: "Jakarta",
    pengguna: "Direktur Proyek",
    proyek: "Proyek Gardu Induk 150 kV Contoh",
    sumberDana: "Anggaran Investasi PT PLN Enjiniring Tahun 2025",
    metodePengadaan: "Tender Terbuka",
    metodePenyampaian: "Satu Tahap Satu Sampul",
    metodeEvaluasi: "Sistem Gugur",
    jenisPerjanjian: "Perjanjian/Kontrak Harga Satuan",
    tataCaraPembayaran: "Angsuran/Termin",
    lokasiPekerjaan: "Kabupaten Contoh, Provinsi Contoh",
    jangkaWaktu: "240",
    direksiPekerjaan: "Vice President Konstruksi",
    pengawasPekerjaan: "Manajer Proyek Gardu Induk",
    lingkupPekerjaan:
      "Pekerjaan persiapan dan mobilisasi\nPekerjaan pondasi dan struktur gedung kontrol\nPekerjaan arsitektur dan mekanikal-elektrikal\nPengujian, serah terima, dan demobilisasi",
    sptTahun: "2024",
    ppnTahun: "2024",
    laporanKeuanganTahun: "2024",
    pengalamanSejenis: "pekerjaan konstruksi gedung atau gardu induk",
    persyaratanPersonil:
      "1 (satu) Manajer Proyek, S1 Teknik Sipil, SKK Ahli Madya, pengalaman minimal 10 tahun\n1 (satu) Ahli K3 Konstruksi, SKK Ahli Muda K3, pengalaman minimal 5 tahun\n2 (dua) Pelaksana Lapangan, D3 Teknik Sipil, pengalaman minimal 5 tahun",
    disusunJabatan: "Manajer Sub Bidang Perencana Pengadaan",
    disusunNama: "Budi Santoso",
    mengetahuiJabatan: "Vice President Konstruksi",
    mengetahuiNama: "Dewi Lestari",
    menyetujuiJabatan: "Vice President Sumber Daya Enjiniring dan Umum",
    menyetujuiNama: "Andi Pratama",
  },
};
