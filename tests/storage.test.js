const test = require("node:test");
const assert = require("node:assert/strict");
const { NS } = require("./load");

function memoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    keys: () => [...m.keys()],
  };
}

test("draf: buat, simpan, ambil, dan urutkan terbaru di atas", async () => {
  const store = NS.createDraftStore(memoryStorage());
  const a = store.create("konsultansi", { judulPengadaan: "A" }, { judul: "A" });
  await new Promise((r) => setTimeout(r, 5));
  const b = store.create("konstruksi", { judulPengadaan: "B" }, { judul: "B" });
  assert.ok(a && b && a !== b);
  assert.deepEqual(store.list().map((d) => d.judul), ["B", "A"]);
  assert.equal(store.get(a).values.judulPengadaan, "A");
  assert.equal(store.get(b).jenis, "konstruksi");
});

test("draf: duplikat dan hapus", () => {
  const store = NS.createDraftStore(memoryStorage());
  const id = store.create("konsultansi", { judulPengadaan: "Kajian" }, { judul: "Kajian" });
  const copy = store.duplicate(id);
  assert.equal(store.get(copy).values.judulPengadaan, "Kajian (salinan)");
  assert.equal(store.list().length, 2);
  store.remove(id);
  assert.equal(store.get(id), null);
  assert.deepEqual(store.list().map((d) => d.id), [copy]);
});

test("draf: migrasi format lama satu-draf-per-jenis", () => {
  const storage = memoryStorage();
  storage.setItem("doctemp:draft:konsultansi", JSON.stringify({ values: { judulPengadaan: "Lama" }, savedAt: "2025-01-01" }));
  const store = NS.createDraftStore(storage);
  store.migrateLegacy();
  assert.equal(storage.getItem("doctemp:draft:konsultansi"), null);
  const [d] = store.list();
  assert.equal(d.judul, "Lama");
  assert.equal(store.get(d.id).jenis, "konsultansi");
});

test("draf: data rusak di storage tidak membuat aplikasi error", () => {
  const storage = memoryStorage();
  storage.setItem("doctemp:v2:index", "{bukan json");
  const store = NS.createDraftStore(storage);
  assert.deepEqual(store.list(), []);
});

test("riwayat: undo/redo dan cabang baru menghapus redo", () => {
  const h = NS.createHistory({ a: "" });
  h.push({ a: "1" });
  h.push({ a: "12" });
  assert.equal(h.push({ a: "12" }), false, "snapshot sama diabaikan");
  assert.deepEqual(h.undo(), { a: "1" });
  assert.deepEqual(h.undo(), { a: "" });
  assert.equal(h.undo(), null);
  assert.deepEqual(h.redo(), { a: "1" });
  h.push({ a: "1x" });
  assert.equal(h.canRedo(), false);
});

test("riwayat: dibatasi agar tidak menghabiskan memori", () => {
  const h = NS.createHistory({ n: 0 }, 5);
  for (let i = 1; i <= 10; i++) h.push({ n: i });
  let steps = 0;
  while (h.undo()) steps++;
  assert.equal(steps, 4);
});
