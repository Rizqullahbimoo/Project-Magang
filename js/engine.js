/**
 * ENGINE: data + mail merge
 * -----------------------------------------------------------------------------
 * 1. buildData()       → padanan sheet "Data": nilai form + nilai turunan
 *                         (tanggal panjang, bulan, tahun, dsb).
 * 2. compileDocument() → menggabungkan kerangka dokumen + data + klausul master
 *                         menjadi daftar blok datar yang dipakai bersama oleh
 *                         pratinjau HTML dan ekspor DOCX (hasilnya selalu sama).
 */
window.DocTemp = window.DocTemp || {};

(function (NS) {
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  const HEADER_TEXT = "RENCANA KERJA DAN SYARAT – SYARAT";

  /* ---------------------------------------------------------------- fields */
  const FIELDS = {};
  NS.FIELD_GROUPS.forEach((g) => g.fields.forEach((f) => (FIELDS[f.key] = { ...f, group: g.id })));

  const DERIVED_LABELS = { tanggalRksPanjang: "Tanggal RKS", bulanRks: "Bulan RKS", tahunRks: "Tahun RKS" };

  function labelOf(key) {
    return (FIELDS[key] && FIELDS[key].label) || DERIVED_LABELS[key] || key;
  }

  /** Daftar pilihan untuk sebuah field select sesuai jenis pekerjaan. */
  function optionsFor(field, jenis) {
    const src = NS.MASTER.pilihan[field.options] || {};
    return src[jenis] || src.semua || [];
  }

  function defaultValues(jenis) {
    const v = {};
    Object.values(FIELDS).forEach((f) => {
      if (f.default !== undefined) v[f.key] = f.default;
      else if (f.type === "select") v[f.key] = optionsFor(f, jenis)[0] || "";
      else v[f.key] = "";
    });
    return v;
  }

  /* ------------------------------------------------------------ validation */
  function validateField(key, raw, jenis) {
    const f = FIELDS[key];
    if (!f) return "";
    const value = String(raw ?? "").trim();
    if (!value) return f.required ? "Wajib diisi." : "";
    if (f.type === "year") {
      if (!/^\d{4}$/.test(value)) return "Tahun harus 4 digit, mis. 2024.";
      const y = Number(value);
      if (y < 1990 || y > 2100) return "Tahun di luar rentang wajar (1990–2100).";
    }
    if (f.type === "number") {
      if (!/^\d+$/.test(value)) return "Masukkan bilangan bulat.";
      const n = Number(value);
      if (f.min !== undefined && n < f.min) return "Minimal " + f.min + ".";
      if (f.max !== undefined && n > f.max) return "Maksimal " + f.max + ".";
    }
    if (f.type === "date" && isNaN(new Date(value + "T00:00:00").getTime())) return "Tanggal tidak valid.";
    if (f.type === "select" && !optionsFor(f, jenis).includes(value)) return "Pilihan tidak tersedia untuk jenis ini.";
    return "";
  }

  function validateAll(values, jenis) {
    const errors = {};
    Object.keys(FIELDS).forEach((k) => {
      const e = validateField(k, values[k], jenis);
      if (e) errors[k] = e;
    });
    return errors;
  }

  /* ------------------------------------------------------------- helpers */
  const SATUAN = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  function terbilang(n) {
    n = Math.floor(Number(n));
    if (isNaN(n)) return "";
    return n === 0 ? "nol" : eja(n);
  }
  function eja(n) {
    const terbilang = eja; // rekursi internal: 0 → "" (bukan "nol")
    if (n < 12) return SATUAN[n];
    if (n < 20) return terbilang(n - 10) + " belas";
    if (n < 100) return (terbilang(Math.floor(n / 10)) + " puluh " + terbilang(n % 10)).trim();
    if (n < 200) return ("seratus " + terbilang(n - 100)).trim();
    if (n < 1000) return (terbilang(Math.floor(n / 100)) + " ratus " + terbilang(n % 100)).trim();
    if (n < 2000) return ("seribu " + terbilang(n - 1000)).trim();
    if (n < 1e6) return (terbilang(Math.floor(n / 1000)) + " ribu " + terbilang(n % 1000)).trim();
    if (n < 1e9) return (terbilang(Math.floor(n / 1e6)) + " juta " + terbilang(n % 1e6)).trim();
    return (terbilang(Math.floor(n / 1e9)) + " miliar " + terbilang(n % 1e9)).trim();
  }

  /* ----------------------------------------------------------- buildData */
  function buildData(jenis, values) {
    const d = {};
    Object.keys(FIELDS).forEach((k) => (d[k] = String(values[k] ?? "").trim()));
    d.jenisJasa = NS.MASTER.jenis[jenis].label;
    d.jenisPekerjaan = NS.MASTER.jenis[jenis].jenisPekerjaan;
    d.tanggalRksPanjang = d.bulanRks = d.tahunRks = "";
    if (d.tanggalRks) {
      const dt = new Date(d.tanggalRks + "T00:00:00");
      if (!isNaN(dt.getTime())) {
        d.bulanRks = NS.MASTER.bulan[dt.getMonth()];
        d.tahunRks = String(dt.getFullYear());
        d.tanggalRksPanjang = dt.getDate() + " " + d.bulanRks + " " + d.tahunRks;
      }
    }
    return d;
  }

  /* ------------------------------------------------------ interpolation */
  /**
   * Mengubah teks bertanda {field} menjadi "runs":
   *   { text }                         teks biasa dari template
   *   { text, field }                  nilai dari form
   *   { text, field, empty: true }     field kosong → placeholder [Label]
   */
  function interpolate(text, data, refs) {
    const runs = [];
    const re = /\{(@?)(\w+)(?:\|(\w+))?\}/g;
    let last = 0;
    let m;
    while ((m = re.exec(text))) {
      if (m.index > last) runs.push({ text: text.slice(last, m.index) });
      const [, isRef, key, mod] = m;
      if (isRef) {
        runs.push({ text: refs[key] || "[rujukan ?]" });
      } else {
        let val = data[key] || "";
        if (!val) {
          runs.push({ text: "[" + labelOf(key) + "]", field: key, empty: true });
        } else {
          if (mod === "upper") val = val.toUpperCase();
          if (mod === "terbilang") val = terbilang(val);
          runs.push({ text: val, field: key });
        }
      }
      last = re.lastIndex;
    }
    if (last < text.length) runs.push({ text: text.slice(last) });
    return mergeText(runs);
  }

  function mergeText(runs) {
    const out = [];
    runs.forEach((r) => {
      const prev = out[out.length - 1];
      if (prev && !prev.field && !r.field && !prev.auto && !r.auto) prev.text += r.text;
      else out.push({ ...r });
    });
    return out;
  }

  const MARKERS = {
    alpha: (i) => String.fromCharCode(97 + (i % 26)) + ".",
    num: (i) => i + 1 + ")",
    bullet: () => "•",
  };

  /* ---------------------------------------------------- compileDocument */
  function compileDocument(jenis, values) {
    const data = buildData(jenis, values);
    const tpl = NS.buildTemplate(jenis);

    // Pass 1: penomoran otomatis + peta rujukan {@id}
    const refs = {};
    tpl.babs.forEach((bab, bi) => {
      bab.no = "BAB " + ROMAN[bi];
      let n = 0;
      bab.sections.forEach((s) => {
        if (s.untitled) return;
        n += 1;
        s.no = s.lampiran ? "Lampiran " + n : bi + 1 + "." + n;
        if (s.id) refs[s.id] = s.lampiran ? bab.no + " " + s.no : bab.no + " klausul " + s.no;
      });
    });

    // Pass 2: susun blok datar per BAB
    const chapters = tpl.babs.map((bab) => {
      const blocks = [{ kind: "bab", no: bab.no, title: bab.title }];
      bab.sections.forEach((s, si) => {
        // Setiap lampiran (kecuali yang pertama) dimulai di halaman baru.
        if (!s.untitled) blocks.push({ kind: "h2", no: s.no, title: s.title, lampiran: !!s.lampiran, breakBefore: !!s.lampiran && si > 0 });
        pushItems(blocks, s.items, s.untitled ? 0 : 1);
      });
      return { no: bab.no, title: bab.title, blocks };
    });

    function pushItems(blocks, items, level) {
      items.forEach((item) => {
        if (typeof item === "string") {
          blocks.push({ kind: "p", level, runs: interpolate(item, data, refs) });
        } else if (item.list) {
          item.list.forEach((t, i) =>
            blocks.push({ kind: "li", level, marker: MARKERS[item.style || "alpha"](i), runs: interpolate(t, data, refs) })
          );
        } else if (item.listFrom) {
          const lines = (data[item.listFrom] || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
          if (!lines.length) {
            blocks.push({ kind: "p", level, runs: [{ text: "[" + labelOf(item.listFrom) + "]", field: item.listFrom, empty: true }] });
          }
          lines.forEach((t, i) =>
            blocks.push({ kind: "li", level, marker: MARKERS[item.style || "num"](i), runs: [{ text: t, field: item.listFrom }] })
          );
        } else if (item.clause) {
          pushClause(blocks, item.clause, level);
        } else if (item.sub) {
          blocks.push({ kind: "h3", level, text: item.sub });
          pushItems(blocks, item.items, level + 1);
        } else if (item.signature) {
          blocks.push({ kind: "signature", sig: signatureRuns() });
        } else if (item.formLines) {
          item.formLines.forEach((label) => blocks.push({ kind: "formline", level, label }));
        } else if (item.signBox) {
          blocks.push({ kind: "signbox" });
        }
      });
    }

    function pushClause(blocks, path, level) {
      const [name, part] = path.split(".");
      const driver = { penyampaian: "metodePenyampaian", evaluasi: "metodeEvaluasi", pembayaran: "tataCaraPembayaran" }[name];
      let src = NS.MASTER.klausul[name];
      if (name === "evaluasi") src = src[jenis];
      let content = src && src[data[driver]];
      if (content && part) content = content[part];
      if (!content) {
        blocks.push({ kind: "p", level, runs: [{ text: "[" + labelOf(driver) + "]", field: driver, empty: true }] });
        return;
      }
      if (Array.isArray(content)) {
        content.forEach((t, i) => blocks.push({ kind: "li", level, marker: MARKERS.alpha(i), runs: [{ text: t, field: driver, auto: true }] }));
      } else {
        blocks.push({ kind: "p", level, runs: [{ text: content, field: driver, auto: true }] });
      }
    }

    function signatureRuns() {
      const r = (t) => interpolate(t, data, refs);
      return {
        tempatTanggal: r("{tempatRks}, {tanggalRksPanjang}"),
        mengetahuiJabatan: r("{mengetahuiJabatan|upper}"),
        mengetahuiNama: r("{mengetahuiNama|upper}"),
        disusunJabatan: r("{disusunJabatan|upper}"),
        disusunNama: r("{disusunNama|upper}"),
        menyetujuiJabatan: r("{menyetujuiJabatan|upper}"),
        menyetujuiNama: r("{menyetujuiNama|upper}"),
      };
    }

    const cover = {
      judul: interpolate("{judulPengadaan|upper}", data, refs),
      noRks: interpolate("NOMOR: {noRks}", data, refs),
      jenis: "PENGADAAN " + data.jenisJasa.toUpperCase(),
      babs: chapters.map((c) => ({ no: c.no, title: c.title })),
      tanggal: interpolate("{tempatRks|upper}, {bulanRks|upper} {tahunRks}", data, refs),
    };

    return {
      jenis,
      data,
      cover,
      chapters,
      headerText: HEADER_TEXT,
      footerRuns: interpolate("{judulPengadaan}", data, refs),
    };
  }

  NS.engine = { FIELDS, labelOf, optionsFor, defaultValues, validateField, validateAll, buildData, compileDocument, terbilang };
})(window.DocTemp);
