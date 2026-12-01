/**
 * IMPOR EXCEL (.xlsx)
 * -----------------------------------------------------------------------------
 * Membaca file Excel "Pengisian" dari alur manual lama dan mengisi form.
 * Tanpa library: .xlsx adalah arsip ZIP berisi XML, didekompresi dengan
 * DecompressionStream bawaan browser (juga tersedia di Node 18+ untuk pengujian).
 *
 * Alur: readWorkbook(arrayBuffer) → { sheetName: rows[][] }
 *       mapPengisian(rows, jenis)  → { values, imported, skipped, jenisDetected }
 */
(function (root) {
  const NS = (root.DocTemp = root.DocTemp || {});

  /* ---------------------------------------------------------------- ZIP */
  async function inflateRaw(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function unzip(buffer) {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    // End of Central Directory: cari dari belakang (komentar ZIP maks 65535 byte)
    let eocd = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Bukan file .xlsx yang valid.");
    const count = view.getUint16(eocd + 10, true);
    let p = view.getUint32(eocd + 16, true);
    const dec = new TextDecoder("utf-8");
    const files = {};
    for (let n = 0; n < count; n++) {
      if (view.getUint32(p, true) !== 0x02014b50) throw new Error("Struktur ZIP rusak.");
      const method = view.getUint16(p + 10, true);
      const compSize = view.getUint32(p + 20, true);
      const nameLen = view.getUint16(p + 28, true);
      const extraLen = view.getUint16(p + 30, true);
      const commentLen = view.getUint16(p + 32, true);
      const localOffset = view.getUint32(p + 42, true);
      const name = dec.decode(bytes.subarray(p + 46, p + 46 + nameLen));
      p += 46 + nameLen + extraLen + commentLen;
      if (!/\.(xml|rels)$/i.test(name)) continue; // hanya butuh XML
      const lNameLen = view.getUint16(localOffset + 26, true);
      const lExtraLen = view.getUint16(localOffset + 28, true);
      const start = localOffset + 30 + lNameLen + lExtraLen;
      const data = bytes.subarray(start, start + compSize);
      const raw = method === 0 ? data : method === 8 ? await inflateRaw(data) : null;
      if (raw) files[name] = dec.decode(raw);
    }
    return files;
  }

  /* ---------------------------------------------------------------- XML */
  function unescapeXml(s) {
    return s
      .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
      .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
  }
  function attrs(tag) {
    const out = {};
    tag.replace(/([\w:]+)="([^"]*)"/g, (_, k, v) => (out[k] = unescapeXml(v)));
    return out;
  }
  const textOf = (xml) => unescapeXml((xml.match(/<t(?:\s[^>]*)?>[\s\S]*?<\/t>/g) || []).map((t) => t.replace(/<[^>]+>/g, "")).join(""));

  function colIndex(ref) {
    const letters = ref.match(/^[A-Z]+/)[0];
    let n = 0;
    for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n - 1;
  }

  async function readWorkbook(buffer) {
    const files = await unzip(buffer);
    const wb = files["xl/workbook.xml"];
    if (!wb) throw new Error("File tidak berisi workbook Excel.");
    const rels = {};
    (files["xl/_rels/workbook.xml.rels"] || "").replace(/<Relationship\b[^>]*>/g, (tag) => {
      const a = attrs(tag);
      rels[a.Id] = a.Target.replace(/^\/?(xl\/)?/, "xl/");
    });
    const shared = (files["xl/sharedStrings.xml"] || "").match(/<si>[\s\S]*?<\/si>/g)?.map(textOf) || [];

    const sheets = {};
    (wb.match(/<sheet\b[^>]*>/g) || []).forEach((tag) => {
      const a = attrs(tag);
      const xml = files[rels[a["r:id"]]];
      if (!xml) return;
      const rows = [];
      (xml.match(/<c\b[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g) || []).forEach((cell) => {
        const open = cell.match(/^<c\b[^>]*?\/?>/)[0];
        const ca = attrs(open);
        if (!ca.r) return;
        const v = (cell.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
        let value = "";
        if (ca.t === "s") value = v !== undefined ? shared[Number(v)] ?? "" : "";
        else if (ca.t === "inlineStr") value = textOf(cell);
        else if (v !== undefined) value = unescapeXml(v);
        const r = Number(ca.r.match(/\d+/)[0]) - 1;
        (rows[r] = rows[r] || [])[colIndex(ca.r)] = value;
      });
      sheets[a.name] = rows;
    });
    return sheets;
  }

  /* ------------------------------------------------------------ mapping */
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const clean = (s) => String(s ?? "").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, " ").trim();

  // Label pada Excel manual → key form. Label form DocTemp sendiri ditambahkan otomatis.
  const ALIASES = {
    "judul pengadaan": "judulPengadaan", "judul pekerjaan": "judulPengadaan",
    "no rks": "noRks", "nomor rks": "noRks",
    "tanggal rks": "_tanggal", "bulan rks": "_bulan", "tahun rks": "_tahun",
    "metode pengadaan": "metodePengadaan",
    "metode penyampaian dokumen penawaran": "metodePenyampaian", "metode penyampaian": "metodePenyampaian",
    "spt": "sptTahun", "spt tahun": "sptTahun",
    "ppn": "ppnTahun", "ppn tahun": "ppnTahun",
    "laporan keuangan tahun": "laporanKeuanganTahun", "lap keuangan": "laporanKeuanganTahun",
    "metode evaluasi": "metodeEvaluasi",
    "pengguna": "pengguna", "pengguna jasa": "pengguna",
    "direksi pekerjaan": "direksiPekerjaan", "pengawas pekerjaan": "pengawasPekerjaan",
    "pengalaman pekerjaan sejenis": "pengalamanSejenis", "pengalaman sejenis": "pengalamanSejenis",
    "proyek": "proyek",
    "jenis perjanjian": "jenisPerjanjian", "jenis perjanjian kontrak": "jenisPerjanjian",
    "tata cara pembayaran": "tataCaraPembayaran",
    "disusun oleh": "@disusun", "disusun": "@disusun",
    "mengetahui": "@mengetahui", "menyetujui": "@menyetujui",
    "jenis pekerjaan": "_jenis",
  };

  function aliasMap() {
    const map = { ...ALIASES };
    const F = NS.engine ? NS.engine.FIELDS : {};
    Object.values(F).forEach((f) => { const k = norm(f.label); if (!map[k]) map[k] = f.key; });
    return map;
  }

  /** Pilih sheet "Pengisian", atau sheet dengan label dikenal terbanyak. */
  function pickSheet(sheets) {
    const names = Object.keys(sheets);
    const named = names.find((n) => /pengisian/i.test(n));
    if (named) return named;
    const map = aliasMap();
    let best = names[0], score = -1;
    names.forEach((n) => {
      const s = (sheets[n] || []).reduce((acc, row) => acc + ((row || []).some((c) => map[norm(c)]) ? 1 : 0), 0);
      if (s > score) { score = s; best = n; }
    });
    return best;
  }

  function mapPengisian(rows, jenis) {
    const E = NS.engine;
    const map = aliasMap();
    const values = {};
    const skipped = [];
    const parts = {};
    let role = null;
    let jenisDetected = null;

    (rows || []).forEach((row) => {
      if (!row) return;
      for (let c = 0; c < row.length; c++) {
        const label = row[c];
        const key = map[norm(label)] || (norm(label) === "nama" && role ? role + "Nama" : null);
        if (!key) continue;
        const raw = row.slice(c + 1).find((v) => clean(v) !== "");
        const value = clean(raw);
        if (key.startsWith("@")) role = key.slice(1);
        const target = key.startsWith("@") ? key.slice(1) + "Jabatan" : key;
        if (target === "_jenis") {
          if (/konsultan/i.test(value)) jenisDetected = "konsultansi";
          else if (/konstruksi/i.test(value)) jenisDetected = "konstruksi";
        } else if (target.startsWith("_")) {
          parts[target] = value;
        } else if (value) {
          assign(target, value, clean(label));
        }
        break; // satu label per baris
      }
    });

    function assign(key, value, label) {
      const f = E.FIELDS[key];
      if (!f) return;
      if (f.type === "select") {
        const opt = E.optionsFor(f, jenis).find((o) => norm(o) === norm(value));
        if (!opt) return skipped.push({ label, value, reason: "tidak tersedia untuk " + NS.MASTER.jenis[jenis].label });
        value = opt;
      }
      if (f.type === "year" || f.type === "number") value = value.replace(/\.0+$/, "");
      const err = E.validateField(key, value, jenis);
      if (err) return skipped.push({ label, value, reason: err.replace(/\.$/, "").toLowerCase() });
      values[key] = value;
    }

    // Tanggal: Excel manual memisahkan tanggal, bulan (nama), dan tahun
    if (parts._tanggal || parts._bulan || parts._tahun) {
      const d = Number(parts._tanggal);
      const m = NS.MASTER.bulan.findIndex((b) => norm(b) === norm(parts._bulan));
      const y = Number(parts._tahun);
      const date = new Date(y, m, d);
      if (d >= 1 && m >= 0 && y > 1900 && date.getDate() === d) {
        values.tanggalRks = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
      } else {
        skipped.push({ label: "Tanggal RKS", value: [parts._tanggal, parts._bulan, parts._tahun].filter(Boolean).join(" "), reason: "tanggal tidak lengkap/valid" });
      }
    }

    return { values, imported: Object.keys(values).length, skipped, jenisDetected };
  }

  async function importFile(file, jenis) {
    const sheets = await readWorkbook(await file.arrayBuffer());
    const sheetName = pickSheet(sheets);
    return { sheetName, ...mapPengisian(sheets[sheetName], jenis) };
  }

  NS.xlsxImport = { unzip, readWorkbook, pickSheet, mapPengisian, importFile };
})(typeof window !== "undefined" ? window : globalThis);
