const test = require("node:test");
const assert = require("node:assert/strict");
const { NS } = require("./load");

const E = NS.engine;
const textOf = (block) => (block.runs || []).map((r) => r.text).join("");
const allBlocks = (doc) => doc.chapters.flatMap((c) => c.blocks);
const findText = (doc, needle) => allBlocks(doc).map(textOf).find((t) => t.includes(needle));

test("terbilang menulis angka dalam bahasa Indonesia", () => {
  const cases = {
    0: "nol", 1: "satu", 11: "sebelas", 15: "lima belas", 20: "dua puluh", 90: "sembilan puluh",
    100: "seratus", 120: "seratus dua puluh", 365: "tiga ratus enam puluh lima",
    1000: "seribu", 1001: "seribu satu", 2025: "dua ribu dua puluh lima", 1500000: "satu juta lima ratus ribu",
  };
  for (const [n, expected] of Object.entries(cases)) assert.equal(E.terbilang(n), expected, "n=" + n);
});

test("buildData menurunkan tanggal panjang, bulan, dan tahun", () => {
  const d = E.buildData("konsultansi", { tanggalRks: "2025-08-14" });
  assert.equal(d.tanggalRksPanjang, "14 Agustus 2025");
  assert.equal(d.bulanRks, "Agustus");
  assert.equal(d.tahunRks, "2025");
  assert.equal(d.jenisJasa, "Jasa Konsultansi");
});

test("validasi field", () => {
  assert.equal(E.validateField("judulPengadaan", "", "konsultansi"), "Wajib diisi.");
  assert.equal(E.validateField("sptTahun", "2024", "konsultansi"), "");
  assert.match(E.validateField("sptTahun", "24", "konsultansi"), /4 digit/);
  assert.match(E.validateField("sptTahun", "1800", "konsultansi"), /rentang/);
  assert.match(E.validateField("jangkaWaktu", "abc", "konsultansi"), /bulat/);
  assert.match(E.validateField("jangkaWaktu", "0", "konsultansi"), /Minimal/);
  // Opsi select bergantung pada jenis pekerjaan
  assert.equal(E.validateField("metodeEvaluasi", "Sistem Gugur", "konstruksi"), "");
  assert.match(E.validateField("metodeEvaluasi", "Sistem Gugur", "konsultansi"), /tidak tersedia/);
});

for (const jenis of ["konsultansi", "konstruksi"]) {
  test(`data contoh ${jenis} lengkap dan valid`, () => {
    assert.deepEqual(E.validateAll(NS.SAMPLE[jenis], jenis), {});
    const doc = E.compileDocument(jenis, NS.SAMPLE[jenis]);
    const empty = allBlocks(doc).flatMap((b) => (b.runs || []).filter((r) => r.empty));
    assert.equal(empty.length, 0, "tidak boleh ada placeholder kosong");
  });

  test(`dokumen ${jenis} memiliki 6 BAB bernomor urut`, () => {
    const doc = E.compileDocument(jenis, NS.SAMPLE[jenis]);
    assert.deepEqual(doc.chapters.map((c) => c.no), ["BAB I", "BAB II", "BAB III", "BAB IV", "BAB V", "BAB VI"]);
    assert.ok(allBlocks(doc).some((b) => b.kind === "signature"), "ada blok tanda tangan");
  });
}

test("form kosong menghasilkan placeholder yang menunjuk ke field", () => {
  const doc = E.compileDocument("konsultansi", E.defaultValues("konsultansi"));
  const judul = doc.cover.judul[0];
  assert.equal(judul.empty, true);
  assert.equal(judul.field, "judulPengadaan");
  assert.equal(judul.text, "[Judul Pengadaan]");
});

test("rujukan antar-BAB dihitung otomatis dan selalu valid", () => {
  const doc = E.compileDocument("konsultansi", NS.SAMPLE.konsultansi);
  assert.equal(findText(doc, "Lingkup pekerjaan ini mengacu"), "Lingkup pekerjaan ini mengacu pada BAB IV klausul 4.7 Dokumen RKS ini.");
  assert.ok(findText(doc, "Pakta Integritas sesuai contoh").includes("BAB V Lampiran 2"));
  assert.ok(!allBlocks(doc).some((b) => textOf(b).includes("[rujukan")), "tidak ada rujukan yang gagal");

  // Rujukan harus menunjuk ke judul klausul yang benar
  const h2 = allBlocks(doc).filter((b) => b.kind === "h2");
  assert.equal(h2.find((b) => b.no === "4.7").title, "Lingkup Pekerjaan");
  assert.equal(h2.find((b) => b.no === "Lampiran 2").title, "Pakta Integritas");
});

test("klausul otomatis mengikuti metode evaluasi", () => {
  const base = NS.SAMPLE.konsultansi;
  const kb = E.compileDocument("konsultansi", { ...base, metodeEvaluasi: "Sistem Kualitas dan Biaya" });
  const kualitas = E.compileDocument("konsultansi", { ...base, metodeEvaluasi: "Sistem Kualitas" });
  assert.ok(findText(kb, "NPB ="), "rumus NPB hanya untuk Sistem Kualitas dan Biaya");
  assert.equal(findText(kualitas, "NPB ="), undefined);
  assert.ok(findText(kualitas, "nilai teknis terbaik kedua"));
});

test("klausul otomatis mengikuti metode penyampaian dan pembayaran", () => {
  const base = NS.SAMPLE.konsultansi;
  const satu = E.compileDocument("konsultansi", { ...base, metodePenyampaian: "Satu Tahap Satu Sampul" });
  const dua = E.compileDocument("konsultansi", { ...base, metodePenyampaian: "Satu Tahap Dua Sampul" });
  assert.ok(findText(satu, "dalam satu sampul"));
  assert.ok(findText(dua, "dalam dua sampul"));
  const bulanan = E.compileDocument("konsultansi", { ...base, tataCaraPembayaran: "Bulanan/Monthly" });
  assert.ok(findText(bulanan, "setiap bulan"));
});

test("textarea dipecah menjadi butir daftar bernomor", () => {
  const doc = E.compileDocument("konsultansi", { ...NS.SAMPLE.konsultansi, lingkupPekerjaan: "Satu\n\n  Dua  \nTiga" });
  const items = allBlocks(doc).filter((b) => b.kind === "li" && b.runs[0].field === "lingkupPekerjaan");
  assert.deepEqual(items.map((b) => b.marker + " " + textOf(b)), ["1) Satu", "2) Dua", "3) Tiga"]);
});

test("jangka waktu ditulis dengan terbilang", () => {
  const doc = E.compileDocument("konsultansi", { ...NS.SAMPLE.konsultansi, jangkaWaktu: "120" });
  assert.ok(findText(doc, "120 (seratus dua puluh) hari kalender"));
});
