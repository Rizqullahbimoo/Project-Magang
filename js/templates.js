/**
 * KERANGKA DOKUMEN RKS
 * -----------------------------------------------------------------------------
 * Padanan file Word template. Hanya memuat poin-poin besar per BAB.
 *
 * Sintaks isi (items):
 *   "teks {field}"                 → paragraf, {field} diganti data form
 *   "{field|upper}"                → modifier: upper, terbilang
 *   "{@idKlausul}"                 → rujukan otomatis, mis. "BAB IV klausul 4.7"
 *   { list: [...], style }         → daftar (style: alpha | num | bullet)
 *   { listFrom: "field", style }   → daftar dari textarea (satu butir per baris)
 *   { clause: "penyampaian" }      → paragraf otomatis dari MASTER.klausul
 *   { sub: "Judul", items: [...] } → sub-bagian bercetak tebal
 *   { table: { head, rows, widths } }
 *   { signature: true }            → blok tanda tangan pengesahan RKS
 *   { formLines: ["Nama", ...] }   → baris isian "Nama : ......" (lampiran)
 *   { signBox: true }              → kolom tanda tangan calon penyedia
 *   "\n" di dalam teks             → baris baru dalam paragraf yang sama
 *
 * Penomoran BAB dan klausul dibuat otomatis, sehingga rujukan antarbagian
 * (yang di dokumen manual sering salah) selalu konsisten.
 */
window.DocTemp = window.DocTemp || {};

(function () {
  const LAMPIRAN = [
    { id: "lampSuratPenawaran", title: "Contoh Bentuk Surat Penawaran" },
    { id: "lampPakta", title: "Pakta Integritas" },
    { id: "lampTidakBangkrut", title: "Surat Pernyataan Tidak Dalam Pengawasan Pengadilan dan Tidak Bangkrut" },
    { id: "lampBlacklist", title: "Surat Pernyataan Tidak Termasuk Dalam Daftar Hitam" },
    { id: "lampKualifikasi", title: "Formulir Isian Kualifikasi" },
    { id: "lampK3", title: "Surat Pernyataan Mematuhi dan Memahami Peraturan K3" },
  ];

  function babInstruksi(jenis) {
    const isKonsultansi = jenis === "konsultansi";
    return {
      title: "INSTRUKSI KEPADA CALON PENYEDIA " + (isKonsultansi ? "JASA KONSULTANSI" : "JASA KONSTRUKSI"),
      sections: [
        { title: "Judul Pekerjaan", items: ["{judulPengadaan}."] },
        { title: "Lingkup Pekerjaan", items: ["Lingkup pekerjaan ini mengacu pada {@kakLingkup} Dokumen RKS ini."] },
        { title: "Lokasi Pekerjaan", items: ["Lokasi pekerjaan ini mengacu pada {@kakLokasi} Dokumen RKS ini."] },
        { title: "Jangka Waktu Pelaksanaan Pekerjaan", items: ["Jangka waktu pelaksanaan pekerjaan mengacu pada {@kakWaktu} Dokumen RKS ini."] },
        { title: "Sumber Dana", items: ["Sumber pendanaan pekerjaan ini mengacu pada {@kakDana} Dokumen RKS ini."] },
        { title: "Jenis Perjanjian/Kontrak", items: ["Jenis Perjanjian/Kontrak yang digunakan adalah {jenisPerjanjian}."] },
        {
          title: "Metode Pengadaan " + (isKonsultansi ? "Jasa Konsultansi" : "Jasa Konstruksi"),
          items: ["Pengadaan pekerjaan ini dilaksanakan dengan metode {metodePengadaan}."],
        },
        {
          id: "penyampaian",
          title: "Metode Penyampaian Dokumen Penawaran",
          items: [
            "Metode penyampaian dokumen penawaran yang digunakan adalah {metodePenyampaian} dengan ketentuan sebagai berikut:",
            { clause: "penyampaian" },
          ],
        },
        {
          title: "Persyaratan Calon Penyedia",
          items: [
            { sub: "Administrasi", items: [{
              style: "alpha",
              list: [
                "Melampirkan Pakta Integritas sesuai contoh pada {@lampPakta}.",
                "Melampirkan salinan akta pendirian beserta perubahannya (apabila ada) dan Nomor Induk Berusaha (NIB).",
                "Melampirkan surat pernyataan tidak dalam pengawasan pengadilan dan tidak bangkrut sesuai {@lampTidakBangkrut}.",
                "Melampirkan surat pernyataan tidak termasuk dalam daftar hitam sesuai {@lampBlacklist}.",
                "Melampirkan Formulir Isian Kualifikasi sesuai {@lampKualifikasi}.",
              ],
            }] },
            { sub: "Perpajakan dan Keuangan", items: [{
              style: "alpha",
              list: [
                "Telah memenuhi kewajiban perpajakan, dibuktikan dengan bukti penerimaan SPT Tahunan PPh Tahun {sptTahun} dan bukti setor PPN Tahun {ppnTahun}.",
                "Memiliki kemampuan keuangan yang memadai, dibuktikan dengan laporan keuangan Tahun {laporanKeuanganTahun} yang telah diaudit oleh Kantor Akuntan Publik.",
              ],
            }] },
            { sub: "Teknis", items: [{
              style: "alpha",
              list: [
                "Memiliki pengalaman {pengalamanSejenis} dalam kurun waktu 4 (empat) tahun terakhir.",
                "Menyediakan personil dengan kualifikasi sesuai {@kakPersonil} Dokumen RKS ini.",
                "Melampirkan surat pernyataan mematuhi peraturan K3 sesuai {@lampK3}.",
              ],
            }] },
          ],
        },
        {
          title: "Metode Evaluasi Penawaran",
          items: [
            "Evaluasi penawaran dilakukan dengan {metodeEvaluasi}, dengan tahapan sebagai berikut:",
            { sub: "Evaluasi Administrasi", items: [{ clause: "evaluasi.administrasi" }] },
            { sub: "Evaluasi Teknis", items: [{ clause: "evaluasi.teknis" }] },
            { sub: isKonsultansi ? "Evaluasi Biaya" : "Evaluasi Harga", items: [{ clause: "evaluasi.biaya" }] },
          ],
        },
        { title: "Klarifikasi dan Negosiasi", items: [{ clause: "evaluasi.negosiasi" }] },
        {
          title: "Penetapan dan Penunjukan Penyedia",
          items: [
            "Pejabat Pelaksana Pengadaan menetapkan calon Penyedia berdasarkan hasil evaluasi dan negosiasi, untuk selanjutnya diusulkan kepada {pengguna} guna diterbitkan Surat Penunjukan Penyedia.",
          ],
        },
      ],
    };
  }

  function babSSUP(jenis) {
    return {
      title: "SYARAT – SYARAT UMUM PERJANJIAN (SSUP)",
      sections: [
        {
          title: "Definisi",
          items: [
            "Istilah-istilah dalam Perjanjian/Kontrak ini diartikan sebagai berikut:",
            {
              style: "alpha",
              list: [
                "Pengguna Jasa adalah PT Prima Layanan Nasional Enjiniring yang dalam hal ini diwakili oleh {pengguna}.",
                "Penyedia Jasa adalah badan usaha yang ditetapkan sebagai pelaksana pekerjaan " + (jenis === "konsultansi" ? "jasa konsultansi" : "jasa konstruksi") + ".",
                "Direksi Pekerjaan adalah {direksiPekerjaan} yang ditunjuk oleh Pengguna Jasa untuk mengendalikan pelaksanaan pekerjaan.",
                "Pengawas Pekerjaan adalah {pengawasPekerjaan} yang ditunjuk untuk mengawasi pelaksanaan pekerjaan sehari-hari.",
              ],
            },
          ],
        },
        { title: "Bahasa dan Hukum", items: ["Perjanjian/Kontrak beserta seluruh dokumen pendukungnya menggunakan Bahasa Indonesia dan tunduk pada hukum yang berlaku di Republik Indonesia."] },
        {
          title: "Hak dan Kewajiban Penyedia Jasa",
          items: [{
            style: "alpha",
            list: [
              "Menerima pembayaran sesuai harga dan tata cara yang ditetapkan dalam Perjanjian/Kontrak.",
              "Melaksanakan pekerjaan sesuai jadwal, lingkup, dan mutu yang dipersyaratkan.",
              "Menyerahkan hasil pekerjaan kepada Pengguna Jasa melalui Direksi Pekerjaan.",
              "Menanggung seluruh risiko akibat kelalaian dalam pelaksanaan pekerjaan.",
            ],
          }],
        },
        { title: "Harga Perjanjian/Kontrak", items: ["Harga Perjanjian/Kontrak sudah termasuk seluruh biaya, keuntungan, serta pajak yang berlaku untuk menyelesaikan pekerjaan."] },
        { title: "Denda Keterlambatan", items: ["Keterlambatan penyelesaian pekerjaan dikenakan denda sebesar 1‰ (satu permil) dari nilai Perjanjian/Kontrak untuk setiap hari keterlambatan, dengan denda maksimum 5% (lima persen)."] },
        { title: "Penyelesaian Perselisihan", items: ["Perselisihan diselesaikan terlebih dahulu secara musyawarah. Apabila tidak tercapai kesepakatan, penyelesaian dilakukan melalui Pengadilan Negeri Jakarta Barat."] },
        { title: "Keselamatan dan Kesehatan Kerja (K3)", items: ["Penyedia Jasa wajib menerapkan ketentuan K3 sesuai peraturan perundang-undangan dan ketentuan yang berlaku di lingkungan Pengguna Jasa."] },
      ],
    };
  }

  function babSSKP() {
    return {
      title: "SYARAT – SYARAT KHUSUS PERJANJIAN (SSKP)",
      sections: [
        { title: "Pengguna Barang/Jasa", items: ["Pengguna Barang/Jasa dalam pekerjaan ini adalah {pengguna}."] },
        { title: "Jangka Waktu Pelaksanaan Pekerjaan", items: ["Jangka waktu pelaksanaan pekerjaan adalah {jangkaWaktu} ({jangkaWaktu|terbilang}) hari kalender sejak tanggal Surat Perintah Mulai Kerja (SPMK)."] },
        { title: "Tempat Penyerahan Hasil Pekerjaan", items: ["Hasil pekerjaan diserahkan di {lokasiPekerjaan}."] },
        {
          title: "Tata Cara Pembayaran",
          items: ["Tata cara pembayaran yang digunakan adalah {tataCaraPembayaran}.", { clause: "pembayaran" }],
        },
        { title: "Pajak dan Bea Materai", items: ["Seluruh pajak, retribusi, dan bea materai yang timbul akibat pelaksanaan pekerjaan menjadi tanggung jawab Penyedia Jasa sesuai peraturan yang berlaku."] },
      ],
    };
  }

  function babKAK(jenis) {
    const isKonsultansi = jenis === "konsultansi";
    return {
      title: isKonsultansi ? "KERANGKA ACUAN KERJA" : "SPESIFIKASI TEKNIS",
      sections: [
        {
          title: "Latar Belakang",
          items: ["Dalam rangka mendukung {proyek}, PT PLN Enjiniring memerlukan " + (isKonsultansi ? "jasa konsultansi" : "jasa konstruksi") + " untuk melaksanakan {judulPengadaan}."],
        },
        {
          title: "Maksud dan Tujuan",
          items: ["Maksud dan tujuan pekerjaan ini adalah memperoleh Penyedia Jasa yang kompeten untuk menyelesaikan pekerjaan secara tepat mutu, tepat waktu, dan tepat biaya."],
        },
        { id: "kakDana", title: "Sumber Pendanaan", items: ["Pekerjaan ini dibiayai dari {sumberDana}."] },
        { title: "Jenis Perjanjian", items: ["{jenisPerjanjian}."] },
        { id: "kakLokasi", title: "Lokasi Pekerjaan", items: ["{lokasiPekerjaan}."] },
        { id: "kakWaktu", title: "Jangka Waktu Pelaksanaan Pekerjaan", items: ["{jangkaWaktu} ({jangkaWaktu|terbilang}) hari kalender sejak tanggal SPMK."] },
        {
          id: "kakLingkup",
          title: "Lingkup Pekerjaan",
          items: ["Lingkup pekerjaan meliputi:", { listFrom: "lingkupPekerjaan", style: "num" }],
        },
        {
          id: "kakPersonil",
          title: isKonsultansi ? "Kualifikasi Tenaga Ahli" : "Kualifikasi Personil Inti",
          items: ["Penyedia Jasa wajib menyediakan personil dengan kualifikasi minimal sebagai berikut:", { listFrom: "persyaratanPersonil", style: "num" }],
        },
        {
          title: "Laporan Pekerjaan",
          items: [{
            style: "alpha",
            list: isKonsultansi
              ? ["Laporan Pendahuluan (Inception Report).", "Laporan Antara (Interim Report).", "Laporan Akhir (Final Report)."]
              : ["Laporan Harian dan Mingguan.", "Laporan Bulanan Progres Fisik.", "Gambar Terlaksana (As Built Drawing)."],
          }],
        },
      ],
    };
  }

  // Contoh format surat untuk tiap lampiran (diisi oleh calon penyedia).
  const PEMBUKA = ["Yang bertanda tangan di bawah ini:", { formLines: ["Nama", "Jabatan", "Bertindak untuk dan atas nama", "Alamat Perusahaan"] }];
  const LAMPIRAN_ISI = {
    lampSuratPenawaran: [
      { formLines: ["Nomor", "Lampiran"] },
      "Perihal: Penawaran {judulPengadaan}",
      "Kepada Yth.\nPejabat Pelaksana Pengadaan\nPT Prima Layanan Nasional Enjiniring\ndi Jakarta",
      "Sehubungan dengan Dokumen RKS Nomor {noRks} tanggal {tanggalRksPanjang}, dengan ini kami mengajukan penawaran untuk {judulPengadaan} dengan total harga penawaran sebesar Rp .................... (terbilang: ....................................) sudah termasuk PPN.",
      "Penawaran ini berlaku selama 60 (enam puluh) hari kalender sejak batas akhir pemasukan penawaran, dan pekerjaan akan kami selesaikan dalam waktu {jangkaWaktu} ({jangkaWaktu|terbilang}) hari kalender.",
      { signBox: true },
    ],
    lampPakta: [
      ...PEMBUKA,
      "dalam rangka pengadaan {judulPengadaan}, dengan ini menyatakan bahwa saya:",
      {
        style: "num",
        list: [
          "Tidak akan melakukan praktik Korupsi, Kolusi, dan Nepotisme (KKN).",
          "Akan melaporkan kepada pihak berwajib apabila mengetahui indikasi KKN dalam proses pengadaan ini.",
          "Akan mengikuti proses pengadaan secara bersih, transparan, dan profesional.",
          "Bersedia menerima sanksi sesuai ketentuan yang berlaku apabila melanggar pernyataan ini.",
        ],
      },
      { signBox: true },
    ],
    lampTidakBangkrut: [
      ...PEMBUKA,
      "dengan ini menyatakan dengan sebenarnya bahwa perusahaan kami tidak sedang dalam pengawasan pengadilan, tidak pailit, dan kegiatan usahanya tidak sedang dihentikan.",
      "Demikian pernyataan ini dibuat dengan sebenarnya untuk dipergunakan dalam pengadaan {judulPengadaan}.",
      { signBox: true },
    ],
    lampBlacklist: [
      ...PEMBUKA,
      "dengan ini menyatakan bahwa perusahaan kami beserta Direksi/Pengurusnya tidak sedang dikenakan sanksi dan tidak termasuk dalam Daftar Hitam (blacklist) di lingkungan PT PLN (Persero) Grup maupun instansi pemerintah.",
      { signBox: true },
    ],
    lampKualifikasi: [
      { sub: "A. Data Administrasi", items: [{ formLines: ["Nama Perusahaan", "Status (Pusat/Cabang)", "Alamat", "Telepon/Email", "NPWP", "Nomor Induk Berusaha (NIB)"] }] },
      { sub: "B. Data Pengurus", items: [{ formLines: ["Direktur Utama", "Direktur", "Komisaris"] }] },
      { sub: "C. Pengalaman Pekerjaan Sejenis", items: ["Diisi dengan daftar pengalaman {pengalamanSejenis} dalam 4 (empat) tahun terakhir, beserta nomor kontrak dan nilai pekerjaan."] },
      { signBox: true },
    ],
    lampK3: [
      ...PEMBUKA,
      "dengan ini menyatakan telah memahami dan bersedia mematuhi seluruh peraturan Keselamatan dan Kesehatan Kerja (K3) yang berlaku selama pelaksanaan {judulPengadaan}.",
      { signBox: true },
    ],
  };

  function babLampiran() {
    return {
      title: "LAMPIRAN",
      sections: LAMPIRAN.map((l) => ({ id: l.id, title: l.title, lampiran: true, items: LAMPIRAN_ISI[l.id] })),
    };
  }

  function babPenutup() {
    return {
      title: "PENUTUP",
      sections: [
        {
          untitled: true,
          items: [
            "Pelaksanaan Pengadaan {judulPengadaan} berpedoman pada Dokumen RKS ini. Perubahan atau penambahan atas hal-hal yang belum tercakup akan dicantumkan dalam Berita Acara Penjelasan yang merupakan bagian tidak terpisahkan dari Dokumen RKS ini.",
            { signature: true },
          ],
        },
      ],
    };
  }

  function buildTemplate(jenis) {
    return {
      jenis,
      babs: [babInstruksi(jenis), babSSUP(jenis), babSSKP(jenis), babKAK(jenis), babLampiran(), babPenutup()],
    };
  }

  window.DocTemp.buildTemplate = buildTemplate;
})();
