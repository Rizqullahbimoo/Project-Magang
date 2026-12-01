/**
 * MASTER DATA
 * -----------------------------------------------------------------------------
 * Padanan sheet "Master" pada file Excel manual:
 *   1. Daftar pilihan (dropdown) untuk setiap jenis pekerjaan.
 *   2. Pustaka klausul: paragraf panjang yang dipilih otomatis sesuai metode
 *      (menggantikan rumus IF(...) di sheet "Data").
 */
window.DocTemp = window.DocTemp || {};

window.DocTemp.MASTER = {
  bulan: [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ],

  jenis: {
    konsultansi: {
      label: "Jasa Konsultansi",
      jenisPekerjaan: "Pengadaan Jasa Konsultansi",
      penyedia: "Penyedia Jasa Konsultansi",
    },
    konstruksi: {
      label: "Jasa Konstruksi",
      jenisPekerjaan: "Pengadaan Jasa Konstruksi",
      penyedia: "Penyedia Jasa Konstruksi",
    },
  },

  pilihan: {
    metodePengadaan: {
      konsultansi: ["Seleksi Umum", "Seleksi Terbatas", "Penunjukan Langsung"],
      konstruksi: ["Tender Terbuka", "Tender Cepat", "Penunjukan Langsung"],
    },
    metodePenyampaian: {
      semua: ["Satu Tahap Satu Sampul", "Satu Tahap Dua Sampul", "Dua Tahap"],
    },
    metodeEvaluasi: {
      konsultansi: ["Sistem Kualitas", "Sistem Biaya Terendah", "Sistem Kualitas dan Biaya"],
      konstruksi: ["Sistem Gugur", "Sistem Nilai"],
    },
    jenisPerjanjian: {
      konsultansi: ["Kontrak Waktu Penugasan", "Perjanjian/Kontrak Lumsum", "Kontrak Payung"],
      konstruksi: ["Perjanjian/Kontrak Lumsum", "Perjanjian/Kontrak Harga Satuan", "Gabungan Lumsum dan Harga Satuan"],
    },
    tataCaraPembayaran: {
      semua: ["Angsuran/Termin", "Bulanan/Monthly", "Sekaligus"],
    },
  },

  /* ------------------------------------------------------------------------
   * PUSTAKA KLAUSUL
   * ---------------------------------------------------------------------- */
  klausul: {
    // Dipilih berdasarkan "Metode Penyampaian Dokumen Penawaran"
    penyampaian: {
      "Satu Tahap Satu Sampul": [
        "Peserta mengajukan penawaran dalam satu sampul yang berisi kelengkapan data administrasi, teknis, dan harga serta Aplikasi Kualifikasi (apabila ada) sesuai yang dipersyaratkan.",
        "Pada sampul penawaran ditulis “Dokumen Penawaran” dan dibuat rangkap 2 (dua), terdiri dari 1 (satu) set dokumen asli dan 1 (satu) set softcopy dalam media flashdisk/USB.",
        "Cover dokumen minimal mencantumkan nama pekerjaan, nama Penyedia Barang/Jasa, dan tanggal penawaran.",
        "Dokumen penawaran yang disampaikan setelah batas akhir pemasukan ditolak dan dikembalikan kepada Calon Penyedia dalam keadaan tertutup.",
        "Penawaran tidak dapat ditarik, diubah, diganti, atau ditambah setelah batas akhir waktu pemasukan penawaran.",
      ],
      "Satu Tahap Dua Sampul": [
        "Peserta mengajukan penawaran dalam dua sampul yang diserahkan secara bersamaan.",
        "Sampul Satu berisi Penawaran Administrasi, Penawaran Teknis, dan Aplikasi Kualifikasi, dengan tulisan “Penawaran Administrasi, Teknis & Aplikasi Kualifikasi”.",
        "Sampul Dua berisi Penawaran Harga, dengan tulisan “Penawaran Harga”.",
        "Sampul Satu dan Sampul Dua dimasukkan ke dalam satu Sampul Penutup, masing-masing dibuat rangkap 2 (dua): 1 (satu) set asli dan 1 (satu) set softcopy.",
        "Dokumen penawaran yang disampaikan setelah batas akhir pemasukan ditolak dan dikembalikan kepada Calon Penyedia dalam keadaan tertutup.",
        "Penawaran tidak dapat ditarik, diubah, diganti, atau ditambah setelah batas akhir waktu pemasukan penawaran.",
      ],
      "Dua Tahap": [
        "Peserta mengajukan Sampul Satu yang berisi Penawaran Administrasi, Penawaran Teknis, dan Aplikasi Kualifikasi.",
        "Undangan pengajuan Sampul Dua disampaikan hanya kepada Peserta yang lulus evaluasi Sampul Satu.",
        "Sampul Dua berisi Penawaran Harga, dengan tulisan “Penawaran Harga”.",
        "Masing-masing sampul dibuat rangkap 2 (dua): 1 (satu) set dokumen asli dan 1 (satu) set softcopy dalam media flashdisk/USB.",
        "Dokumen penawaran yang disampaikan setelah batas akhir pemasukan ditolak dan dikembalikan kepada Calon Penyedia dalam keadaan tertutup.",
      ],
    },

    // Dipilih berdasarkan "Metode Evaluasi" (berbeda per jenis pekerjaan)
    evaluasi: {
      konsultansi: {
        "Sistem Kualitas": {
          administrasi: [
            "Unsur yang dievaluasi pada tahap administrasi berdasarkan ketentuan dalam Dokumen RKS ini.",
            "Evaluasi administrasi menghasilkan kesimpulan memenuhi syarat (lulus) atau tidak memenuhi syarat (tidak lulus).",
          ],
          teknis: [
            "Evaluasi teknis dilakukan terhadap penawaran yang lulus administrasi dengan memberikan penilaian (skor) terhadap unsur-unsur teknis.",
            "Pejabat Pelaksana Pengadaan menyusun daftar urutan mulai dari nilai teknis terbaik.",
            "Apabila diperlukan, Penyedia dapat diminta memaparkan penawaran teknisnya.",
          ],
          biaya: [
            "Sampul biaya yang dibuka hanya milik Penyedia dengan nilai teknis terbaik; sampul Penyedia lainnya tidak dibuka.",
            "Selanjutnya dilakukan klarifikasi dan negosiasi.",
          ],
          negosiasi:
            "Kesempatan pertama klarifikasi dan negosiasi diberikan kepada Penyedia dengan nilai teknis terbaik. Apabila tidak tercapai kesepakatan, kesempatan diberikan kepada Penyedia dengan nilai teknis terbaik kedua, dan seterusnya.",
        },
        "Sistem Biaya Terendah": {
          administrasi: [
            "Unsur yang dievaluasi pada tahap administrasi berdasarkan ketentuan dalam Dokumen RKS ini.",
            "Evaluasi administrasi menghasilkan kesimpulan memenuhi syarat (lulus) atau tidak memenuhi syarat (tidak lulus).",
          ],
          teknis: [
            "Evaluasi teknis dilakukan terhadap penawaran yang lulus administrasi dengan memberikan penilaian (skor) terhadap unsur-unsur teknis.",
            "Penyedia dengan nilai teknis yang memenuhi ambang batas diundang ke tahap pembukaan penawaran biaya.",
            "Penawaran biaya milik Penyedia yang tidak memenuhi ambang batas dikembalikan dalam keadaan tertutup.",
          ],
          biaya: [
            "Pembukaan penawaran biaya dilakukan di hadapan Penyedia yang lulus evaluasi teknis.",
            "Hasil pembukaan penawaran biaya dituangkan dalam berita acara yang ditandatangani Pejabat Pelaksana Pengadaan dan wakil Penyedia.",
          ],
          negosiasi:
            "Kesempatan pertama klarifikasi dan/atau negosiasi diberikan kepada Penyedia dengan penawaran terendah. Apabila tidak tercapai kesepakatan, kesempatan diberikan kepada penawaran terendah kedua, dan seterusnya.",
        },
        "Sistem Kualitas dan Biaya": {
          administrasi: [
            "Unsur yang dievaluasi pada tahap administrasi berdasarkan ketentuan dalam Dokumen RKS ini.",
            "Evaluasi administrasi menghasilkan kesimpulan memenuhi syarat (lulus) atau tidak memenuhi syarat (tidak lulus).",
          ],
          teknis: [
            "Evaluasi teknis dilakukan terhadap penawaran yang lulus administrasi dengan memberikan penilaian (skor) terhadap unsur-unsur teknis.",
            "Penyedia dengan nilai teknis yang memenuhi ambang batas diundang ke tahap pembukaan penawaran biaya.",
            "Penawaran biaya milik Penyedia yang tidak memenuhi ambang batas dikembalikan dalam keadaan tertutup.",
          ],
          biaya: [
            "Pembukaan penawaran biaya dilakukan di hadapan Penyedia yang lulus evaluasi teknis dan dituangkan dalam berita acara.",
            "Penawaran biaya terendah diberi nilai tertinggi: NPB = (Penawaran Biaya Terendah / Penawaran Peserta) × 100%.",
            "Nilai akhir merupakan gabungan nilai teknis (bobot 70–80) dan nilai biaya (bobot 20–30) dengan total bobot 100.",
          ],
          negosiasi:
            "Kesempatan pertama klarifikasi dan negosiasi diberikan kepada Penyedia dengan nilai akhir terbaik. Apabila tidak tercapai kesepakatan, kesempatan diberikan kepada nilai akhir terbaik kedua, dan seterusnya.",
        },
      },
      konstruksi: {
        "Sistem Gugur": {
          administrasi: [
            "Evaluasi administrasi dilakukan terhadap kelengkapan dokumen sesuai persyaratan dalam Dokumen RKS ini.",
            "Penawaran yang tidak memenuhi salah satu persyaratan administrasi dinyatakan gugur.",
          ],
          teknis: [
            "Evaluasi teknis dilakukan dengan sistem gugur terhadap metode pelaksanaan, jadwal, peralatan, dan personil inti.",
            "Penawaran yang tidak memenuhi salah satu persyaratan teknis dinyatakan gugur.",
          ],
          biaya: [
            "Evaluasi harga dilakukan terhadap penawaran yang lulus evaluasi administrasi dan teknis.",
            "Penawaran harga terendah yang responsif ditetapkan sebagai calon pemenang.",
          ],
          negosiasi:
            "Klarifikasi dan negosiasi dilakukan kepada calon pemenang dengan penawaran harga terendah yang responsif.",
        },
        "Sistem Nilai": {
          administrasi: [
            "Evaluasi administrasi dilakukan terhadap kelengkapan dokumen sesuai persyaratan dalam Dokumen RKS ini.",
            "Evaluasi administrasi menghasilkan kesimpulan lulus atau tidak lulus.",
          ],
          teknis: [
            "Evaluasi teknis dilakukan dengan memberikan nilai (skor) terhadap metode pelaksanaan, jadwal, peralatan, dan personil inti.",
            "Penawaran dengan nilai teknis di bawah ambang batas dinyatakan gugur.",
          ],
          biaya: [
            "Nilai akhir merupakan gabungan nilai teknis dan nilai harga sesuai bobot yang ditetapkan.",
            "Penawaran dengan nilai akhir tertinggi ditetapkan sebagai calon pemenang.",
          ],
          negosiasi:
            "Klarifikasi dan negosiasi dilakukan kepada calon pemenang dengan nilai akhir tertinggi; apabila tidak tercapai kesepakatan, dilanjutkan ke peringkat berikutnya.",
        },
      },
    },

    // Dipilih berdasarkan "Tata Cara Pembayaran"
    pembayaran: {
      "Angsuran/Termin":
        "Pembayaran dilakukan secara bertahap (termin) sesuai progres pekerjaan yang dibuktikan dengan Berita Acara Pemeriksaan Pekerjaan yang disetujui Direksi Pekerjaan.",
      "Bulanan/Monthly":
        "Pembayaran dilakukan setiap bulan berdasarkan laporan bulanan yang telah diperiksa dan disetujui oleh Direksi Pekerjaan.",
      Sekaligus:
        "Pembayaran dilakukan sekaligus sebesar 100% (seratus persen) setelah pekerjaan selesai dan dinyatakan diterima dengan Berita Acara Serah Terima Pekerjaan.",
    },
  },
};
