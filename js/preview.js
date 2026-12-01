/**
 * PRATINJAU HTML (kertas A4)
 * -----------------------------------------------------------------------------
 * Merender hasil compileDocument() menjadi halaman A4. Pemecahan halaman
 * dilakukan per blok (paragraf, butir daftar, judul), bukan per baris, dan judul
 * selalu ikut pindah bersama blok sesudahnya agar tidak tertinggal di dasar
 * halaman. Nomor halaman di Daftar Isi dihitung dari hasil pemecahan yang nyata.
 */
window.DocTemp = window.DocTemp || {};

(function (NS) {
  const COMPANY = "PT PRIMA LAYANAN NASIONAL ENJINIRING";
  const ADDRESS = "Jl. KS. Tubun I No. 2, RT.03/RW.02, Kota Bambu Selatan, Palmerah, Jakarta Barat 11420";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function runsHtml(runs) {
    return runs
      .map((r) => {
        if (!r.field) return esc(r.text);
        const cls = r.empty ? "ph" : r.auto ? "auto" : "val";
        const title = r.empty ? "Belum diisi – klik untuk mengisi" : r.auto ? "Klausul otomatis dari pilihan metode" : "Data dari form";
        return '<span class="' + cls + '" data-field="' + r.field + '" title="' + title + '">' + esc(r.text) + "</span>";
      })
      .join("");
  }

  function toRoman(n) {
    const map = [[10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]];
    let out = "";
    map.forEach(([v, s]) => { while (n >= v) { out += s; n -= v; } });
    return out;
  }

  /* --------------------------------------------------------------- blocks */
  function blockHtml(b) {
    switch (b.kind) {
      case "bab":
        return '<div class="b-bab"><div>' + esc(b.no) + "</div><div>" + esc(b.title) + "</div></div>";
      case "h2":
        return b.lampiran
          ? '<div class="b-h2 is-lampiran">' + esc(b.no) + " – " + esc(b.title) + "</div>"
          : '<div class="b-h2"><span class="num">' + esc(b.no) + "</span><span>" + esc(b.title) + "</span></div>";
      case "h3":
        return '<div class="b-h3 lv-' + b.level + '">' + esc(b.text) + "</div>";
      case "p":
        return '<p class="b-p lv-' + b.level + '">' + runsHtml(b.runs) + "</p>";
      case "li":
        return '<div class="b-li lv-' + b.level + '"><span class="mk">' + esc(b.marker) + '</span><span class="tx">' + runsHtml(b.runs) + "</span></div>";
      case "signature":
        return signatureHtml(b.sig);
      case "formline":
        return '<div class="b-form lv-' + b.level + '"><span class="lbl">' + esc(b.label) + '</span><span>:</span><span class="line"></span></div>';
      case "signbox":
        return (
          '<div class="b-signbox"><div>........................, ...................... 20....</div><div>Calon Penyedia,</div>' +
          '<div>PT/CV ........................................</div><div class="meterai">Meterai<br>Rp10.000</div>' +
          "<div>(........................................)</div><div>Direktur</div></div>"
        );
      case "toc-title":
        return '<div class="toc-title">DAFTAR ISI</div>';
      case "toc":
        return (
          '<div class="b-toc lv-' + b.level + '"><span class="t">' + esc(b.text) +
          '</span><span class="dots"></span><span class="pg">' + esc(b.page) + "</span></div>"
        );
      default:
        return "";
    }
  }

  function signatureHtml(s) {
    const col = (top, role, jab, nama) =>
      '<div class="sig-col"><div class="sig-top">' + top + "</div><div>" + role + '</div><div class="sig-jab">' + runsHtml(jab) +
      '</div><div class="sig-space"></div><div class="sig-nama">' + runsHtml(nama) + "</div></div>";
    return (
      '<div class="b-sig">' +
      '<div class="sig-row">' +
      col("&nbsp;", "Mengetahui,", s.mengetahuiJabatan, s.mengetahuiNama) +
      col(runsHtml(s.tempatTanggal), "Disusun oleh,", s.disusunJabatan, s.disusunNama) +
      "</div>" +
      '<div class="sig-row is-center">' + col("&nbsp;", "Menyetujui,", s.menyetujuiJabatan, s.menyetujuiNama) + "</div>" +
      "</div>"
    );
  }

  /* ---------------------------------------------------------------- pages */
  function coverHtml(doc) {
    const c = doc.cover;
    return (
      '<section class="page page-cover">' +
      '<div class="kop"><img src="asset/logo-plne.png" alt="Logo PLNE"><div class="kop-text"><div class="kop-name">' + COMPANY +
      '</div><div class="kop-addr">' + ADDRESS + "</div></div></div>" +
      '<div class="cover-body">' +
      '<div class="cover-judul">' + runsHtml(c.judul) + "</div>" +
      '<div class="cover-no">' + runsHtml(c.noRks) + "</div>" +
      '<div class="cover-doc">DOKUMEN RENCANA KERJA DAN SYARAT–SYARAT (RKS)</div>' +
      '<div class="cover-jenis">' + esc(c.jenis) + "</div>" +
      '<div class="cover-babs">' +
      c.babs.map((b) => '<div class="cover-bab"><span>' + esc(b.no) + "</span><span>" + esc(b.title) + "</span></div>").join("") +
      "</div></div>" +
      '<div class="cover-date">' + runsHtml(c.tanggal) + "</div>" +
      "</section>"
    );
  }

  function contentPageHtml(doc, bodyHtml, label) {
    return (
      '<section class="page page-content">' +
      '<header class="pg-header">' + esc(doc.headerText) + "</header>" +
      '<div class="pg-body">' + bodyHtml + "</div>" +
      '<footer class="pg-footer"><span class="pg-judul">' + runsHtml(doc.footerRuns) + '</span><span class="pg-num">' + esc(label) + "</span></footer>" +
      "</section>"
    );
  }

  /* ----------------------------------------------------------- pagination */
  function createMeasurer(doc) {
    const host = document.createElement("div");
    host.className = "measure-host";
    host.innerHTML = contentPageHtml(doc, "", "0");
    document.body.appendChild(host);
    const body = host.querySelector(".pg-body");
    return {
      body,
      destroy: () => host.remove(),
      fits() {
        return body.scrollHeight <= body.clientHeight + 1;
      },
    };
  }

  /** items: [{ html, keep, key }] → array halaman (array item). */
  function paginate(items, m) {
    const pages = [];
    let cur = [];
    m.body.innerHTML = "";
    items.forEach((item) => {
      if (item.breakBefore && cur.length) {
        pages.push(cur);
        cur = [];
        m.body.innerHTML = "";
      }
      m.body.insertAdjacentHTML("beforeend", item.html);
      if (m.fits() || !cur.length) {
        cur.push(item);
        return;
      }
      m.body.lastElementChild.remove();
      // Judul tidak boleh menjadi baris terakhir halaman: bawa ke halaman berikut.
      const carry = [];
      while (cur.length > 1 && cur[cur.length - 1].keep) carry.unshift(cur.pop());
      pages.push(cur);
      cur = carry.concat(item);
      m.body.innerHTML = cur.map((i) => i.html).join("");
    });
    if (cur.length) pages.push(cur);
    return pages;
  }

  /* --------------------------------------------------------------- render */
  function render(container, doc) {
    const m = createMeasurer(doc);
    try {
      // 1. Isi dokumen (setiap BAB mulai di halaman baru)
      const contentPages = [];
      const pageOf = {};
      doc.chapters.forEach((ch, ci) => {
        const items = ch.blocks.map((b, bi) => ({
          html: blockHtml(b),
          breakBefore: !!b.breakBefore,
          keep: b.kind === "bab" || b.kind === "h2" || b.kind === "h3",
          key: b.kind === "bab" || b.kind === "h2" ? ci + ":" + bi : null,
        }));
        paginate(items, m).forEach((page) => {
          contentPages.push(page);
          page.forEach((it) => { if (it.key && !(it.key in pageOf)) pageOf[it.key] = contentPages.length; });
        });
      });

      // 2. Daftar isi dengan nomor halaman sebenarnya
      const tocItems = [{ html: blockHtml({ kind: "toc-title" }), keep: true }];
      doc.chapters.forEach((ch, ci) =>
        ch.blocks.forEach((b, bi) => {
          if (b.kind !== "bab" && b.kind !== "h2") return;
          const text = b.kind === "bab" ? b.no + "  " + b.title : b.lampiran ? b.no + " – " + b.title : b.no + "  " + b.title;
          tocItems.push({ html: blockHtml({ kind: "toc", level: b.kind === "bab" ? 0 : 1, text, page: pageOf[ci + ":" + bi] }) });
        })
      );
      const tocPages = paginate(tocItems, m);

      // 3. Gabungkan: sampul, daftar isi (i, ii, ...), isi (1, 2, ...)
      let html = coverHtml(doc);
      tocPages.forEach((p, i) => (html += contentPageHtml(doc, p.map((x) => x.html).join(""), toRoman(i + 1))));
      contentPages.forEach((p, i) => (html += contentPageHtml(doc, p.map((x) => x.html).join(""), String(i + 1))));
      container.innerHTML = html;
      return { pageCount: 1 + tocPages.length + contentPages.length };
    } finally {
      m.destroy();
    }
  }

  NS.preview = { render, esc };
})(window.DocTemp);
