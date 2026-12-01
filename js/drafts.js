/**
 * PENYIMPANAN DRAF
 * -----------------------------------------------------------------------------
 * Menyimpan banyak draf di localStorage browser:
 *   doctemp:v2:index        → daftar ringkas semua draf (untuk beranda)
 *   doctemp:v2:draft:<id>   → isian form lengkap satu draf
 *
 * createDraftStore(storage) menerima objek mirip localStorage sehingga bisa
 * diuji di Node dengan penyimpanan tiruan.
 */
(function (root) {
  const NS = (root.DocTemp = root.DocTemp || {});
  const INDEX_KEY = "doctemp:v2:index";
  const DRAFT_KEY = (id) => "doctemp:v2:draft:" + id;
  const LEGACY_KEYS = { konsultansi: "doctemp:draft:konsultansi", konstruksi: "doctemp:draft:konstruksi" };

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function createDraftStore(storage) {
    function read(key, fallback) {
      try {
        const raw = storage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    }
    function write(key, value) {
      try {
        storage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) {
        return false;
      }
    }

    const store = {
      /** Daftar draf, terbaru di atas. */
      list() {
        const idx = read(INDEX_KEY, []);
        return Array.isArray(idx) ? idx.slice().sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || "")) : [];
      },

      get(id) {
        return id ? read(DRAFT_KEY(id), null) : null;
      },

      /** Simpan/menimpa draf. meta: { judul, progress: { done, total } } */
      save(id, jenis, values, meta = {}) {
        const updatedAt = new Date().toISOString();
        const ok = write(DRAFT_KEY(id), { id, jenis, values, updatedAt });
        if (!ok) return false;
        const idx = read(INDEX_KEY, []).filter((d) => d.id !== id);
        idx.push({ id, jenis, judul: meta.judul || "", progress: meta.progress || null, updatedAt });
        return write(INDEX_KEY, idx);
      },

      create(jenis, values, meta) {
        const id = newId();
        return store.save(id, jenis, values, meta) ? id : null;
      },

      duplicate(id) {
        const d = store.get(id);
        if (!d) return null;
        const meta = store.list().find((m) => m.id === id) || {};
        const judul = meta.judul ? meta.judul + " (salinan)" : "";
        const values = { ...d.values };
        if (values.judulPengadaan) values.judulPengadaan += " (salinan)";
        return store.create(d.jenis, values, { judul, progress: meta.progress });
      },

      remove(id) {
        try { storage.removeItem(DRAFT_KEY(id)); } catch (e) { /* abaikan */ }
        return write(INDEX_KEY, read(INDEX_KEY, []).filter((d) => d.id !== id));
      },

      /** Memindahkan draf format lama (satu draf per jenis) ke format baru. */
      migrateLegacy() {
        Object.entries(LEGACY_KEYS).forEach(([jenis, key]) => {
          const old = read(key, null);
          if (old && old.values) {
            store.create(jenis, old.values, { judul: old.values.judulPengadaan || "" });
          }
          try { storage.removeItem(key); } catch (e) { /* abaikan */ }
        });
      },
    };
    return store;
  }

  NS.createDraftStore = createDraftStore;
  if (typeof localStorage !== "undefined") {
    let ls = null;
    try { ls = localStorage; } catch (e) { /* mode privat / diblokir */ }
    if (ls) NS.drafts = createDraftStore(ls);
  }
})(typeof window !== "undefined" ? window : globalThis);
