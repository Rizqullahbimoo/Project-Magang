const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { NS } = require("./load");

const X = NS.xlsxImport;
const fixture = () => fs.readFileSync(path.join(__dirname, "fixtures", "pengisian-contoh.xlsx"));

test("membaca semua sheet dari file .xlsx", async () => {
  const sheets = await X.readWorkbook(fixture());
  assert.deepEqual(Object.keys(sheets).sort(), ["Master", "Pengisian"]);
  assert.equal(sheets.Master[0][0], "Master", "inline string terbaca");
  assert.equal(X.pickSheet(sheets), "Pengisian");
});

test("memetakan sheet Pengisian ke field form", async () => {
  const sheets = await X.readWorkbook(fixture());
  const r = X.mapPengisian(sheets.Pengisian, "konsultansi");
  assert.equal(r.jenisDetected, "konsultansi");
  assert.equal(r.values.judulPengadaan, "Pekerjaan Jasa Konsultansi Uji Coba & Validasi");
  assert.equal(r.values.noRks, "001.RKS/P.00.03/PLNE01200/2025");
  assert.equal(r.values.tanggalRks, "2025-08-14", "tanggal + bulan + tahun digabung");
  assert.equal(r.values.metodePenyampaian, "Satu Tahap Dua Sampul");
  assert.equal(r.values.sptTahun, "2024");
  // "Nama" mengikuti peran di baris sebelumnya
  assert.equal(r.values.disusunJabatan, "Manajer Perencana");
  assert.equal(r.values.disusunNama, "Budi Santoso");
  assert.equal(r.values.mengetahuiNama, "Siti Rahmawati");
  assert.equal(r.values.direksiPekerjaan, undefined, "sel kosong tidak diimpor");
});

test("isian tidak valid dilewati dengan alasan", async () => {
  const sheets = await X.readWorkbook(fixture());
  const r = X.mapPengisian(sheets.Pengisian, "konsultansi");
  const reasons = Object.fromEntries(r.skipped.map((s) => [s.label, s.reason]));
  assert.match(reasons["Laporan Keuangan Tahun"], /4 digit/);
  assert.match(reasons["Metode Evaluasi"], /tidak tersedia/);
  assert.equal(r.values.metodeEvaluasi, undefined);
});

test("tanggal tidak valid dilaporkan, tidak dipaksa masuk", () => {
  const rows = [[null, "Tanggal RKS", "xxx"], [null, "Bulan RKS", "November"], [null, "Tahun RKS", "2024"]];
  const r = X.mapPengisian(rows, "konsultansi");
  assert.equal(r.values.tanggalRks, undefined);
  assert.equal(r.skipped[0].label, "Tanggal RKS");
});

test("file yang bukan .xlsx ditolak dengan pesan jelas", async () => {
  await assert.rejects(X.readWorkbook(Buffer.from("bukan zip")), /xlsx/);
});
