/**
 * EKSPOR DOCX
 * -----------------------------------------------------------------------------
 * Menyusun file Word asli (bukan HTML yang di-rename) memakai library `docx`
 * dari blok yang sama dengan pratinjau. Hasilnya memiliki:
 *   - heading Word sungguhan (BAB = Heading 1, klausul = Heading 2)
 *   - Daftar Isi otomatis (field TOC, diperbarui saat dibuka di Word)
 *   - header "RENCANA KERJA DAN SYARAT – SYARAT", footer judul + nomor halaman
 *   - placeholder yang belum diisi ditandai highlight kuning
 */
window.DocTemp = window.DocTemp || {};

(function (NS) {
  const FONT = "Times New Roman";
  const CM = 567; // 1 cm dalam twip
  const PAGE = { width: 11906, height: 16838, top: 1418, right: 1134, bottom: 1134, left: 1418 };
  const CONTENT_WIDTH = PAGE.width - PAGE.left - PAGE.right;

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function build(doc, D) {
    const AL = D.AlignmentType;
    const NONE = { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" };
    const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };

    // "\n" di dalam teks menjadi baris baru (line break) pada paragraf yang sama.
    const textRuns = (runs, o = {}) =>
      runs.flatMap((r) =>
        r.text.split("\n").map(
          (t, i) => new D.TextRun({ text: t, break: i > 0 ? 1 : undefined, bold: o.bold, size: o.size, italics: o.italics, underline: o.underline, highlight: r.empty ? "yellow" : undefined })
        )
      );
    const para = (children, o = {}) => new D.Paragraph({ children, ...o });
    const plain = (text, o = {}) => new D.TextRun({ text, ...o });

    /**
     * Tabel tanpa garis: tata letak kolom yang rata di semua pembaca DOCX.
     * Indentasi dibuat dengan kolom kosong (lebih konsisten daripada tblInd).
     */
    const layoutTable = (cols, cellRows, o = {}) => {
      const widths = o.indent ? [o.indent, ...cols] : cols;
      const rows = o.indent ? cellRows.map((r) => [{ children: [para([])] }, ...r]) : cellRows;
      return new D.Table({
        width: { size: widths.reduce((a, b) => a + b, 0), type: D.WidthType.DXA },
        columnWidths: widths,
        borders: NO_BORDERS,
        rows: rows.map(
          (cells) =>
            new D.TableRow({
              cantSplit: true,
              children: cells.map((cell, i) =>
                new D.TableCell({
                  width: { size: widths[i], type: D.WidthType.DXA },
                  borders: cell.borders,
                  verticalAlign: cell.vAlign || D.VerticalAlign.BOTTOM,
                  children: cell.children,
                })
              ),
            })
        ),
      });
    };

    /* ---------------------------------------------------------- sampul */
    const logo = NS.logo;
    const kop = new D.Table({
      width: { size: 100, type: D.WidthType.PERCENTAGE },
      columnWidths: [2600, CONTENT_WIDTH - 2600],
      borders: { ...NO_BORDERS, bottom: { style: D.BorderStyle.DOUBLE, size: 6, color: "000000" } },
      rows: [
        new D.TableRow({
          children: [
            new D.TableCell({
              width: { size: 2600, type: D.WidthType.DXA },
              verticalAlign: D.VerticalAlign.CENTER,
              children: [para([new D.ImageRun({ data: b64ToBytes(logo.base64), transformation: { width: 150, height: Math.round((150 * logo.height) / logo.width) } })])],
            }),
            new D.TableCell({
              verticalAlign: D.VerticalAlign.CENTER,
              children: [
                para([plain("PT PRIMA LAYANAN NASIONAL ENJINIRING", { bold: true, size: 26 })]),
                para([plain("Jl. KS. Tubun I No. 2, RT.03/RW.02, Kota Bambu Selatan, Palmerah, Jakarta Barat 11420", { size: 18 })]),
              ],
            }),
          ],
        }),
      ],
    });

    const c = doc.cover;
    const center = (children, after = 120, before = 0) => para(children, { alignment: AL.CENTER, spacing: { before, after } });
    const coverChildren = [
      kop,
      center(textRuns(c.judul, { bold: true, size: 30 }), 160, 2200),
      center(textRuns(c.noRks, { bold: true, size: 24 }), 600),
      center([plain("DOKUMEN RENCANA KERJA DAN SYARAT–SYARAT (RKS)", { bold: true, size: 26 })]),
      center([plain(c.jenis, { bold: true, size: 24 })], 600),
      layoutTable(
        [1300, CONTENT_WIDTH - 2 * CM - 1300],
        c.babs.map((b) => [
          { children: [para([plain(b.no, { size: 22 })], { spacing: { after: 80 } })] },
          { children: [para([plain(b.title, { size: 22 })], { spacing: { after: 80 } })] },
        ]),
        { indent: 2 * CM }
      ),
      center(textRuns(c.tanggal, { bold: true, size: 24 }), 0, 2400),
    ];

    /* ---------------------------------------------------- header/footer */
    const header = new D.Header({
      children: [
        para([plain(doc.headerText, { bold: true, size: 20 })], {
          alignment: AL.CENTER,
          border: { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: "000000", space: 4 } },
        }),
      ],
    });
    const footer = new D.Footer({
      children: [
        para([...textRuns(doc.footerRuns, { size: 18, italics: true }), new D.TextRun({ children: ["\t", D.PageNumber.CURRENT], size: 18 })], {
          tabStops: [{ type: D.TabStopType.RIGHT, position: CONTENT_WIDTH }],
          border: { top: { style: D.BorderStyle.SINGLE, size: 6, color: "000000", space: 4 } },
        }),
      ],
    });

    /* ------------------------------------------------------------- isi */
    // Catatan: setiap "	" diberi tab stop eksplisit agar rata juga di LibreOffice
    // dan pembaca DOCX lain (tidak bergantung pada tab implisit hanging indent).
    const body = [];
    doc.chapters.forEach((ch, ci) => {
      ch.blocks.forEach((b) => {
        switch (b.kind) {
          case "bab":
            body.push(para([plain(b.no), plain(b.title, { break: 1 })], { heading: D.HeadingLevel.HEADING_1, pageBreakBefore: ci > 0 }));
            break;
          case "h2":
            body.push(
              b.lampiran
                ? para([plain(b.no + " – " + b.title)], { heading: D.HeadingLevel.HEADING_2, pageBreakBefore: !!b.breakBefore })
                : para([plain(b.no + "\t" + b.title)], { heading: D.HeadingLevel.HEADING_2, indent: { left: CM, hanging: CM }, tabStops: [{ type: D.TabStopType.LEFT, position: CM }] })
            );
            break;
          case "h3":
            body.push(para([plain(b.text, { bold: true })], { indent: { left: b.level * CM }, spacing: { before: 120, after: 60 } }));
            break;
          case "p":
            body.push(para(textRuns(b.runs), { alignment: AL.JUSTIFIED, indent: { left: b.level * CM }, spacing: { after: 120 } }));
            break;
          case "li":
            body.push(
              para([plain(b.marker + "\t"), ...textRuns(b.runs)], {
                alignment: AL.JUSTIFIED,
                indent: { left: b.level * CM + 425, hanging: 425 },
                tabStops: [{ type: D.TabStopType.LEFT, position: b.level * CM + 425 }],
                spacing: { after: 60 },
              })
            );
            break;
          case "signature":
            body.push(...signature(b.sig));
            break;
          case "formline": {
            const left = b.level * CM;
            const dotted = { bottom: { style: D.BorderStyle.DOTTED, size: 6, color: "000000" } };
            body.push(
              layoutTable(
                [5 * CM, 300, CONTENT_WIDTH - left - 5 * CM - 300],
                [[
                  { children: [para([plain(b.label)], { spacing: { before: 60 } })] },
                  { children: [para([plain(":")], { spacing: { before: 60 } })] },
                  { borders: dotted, children: [para([plain(" ")], { spacing: { before: 60 } })] },
                ]],
                { indent: left }
              )
            );
            break;
          }
          case "signbox": {
            const box = (text, o = {}, after = 0) => para([plain(text, o)], { alignment: AL.CENTER, indent: { left: CONTENT_WIDTH / 2 }, spacing: { after } });
            body.push(
              para([], { spacing: { after: 240 } }),
              box("........................, ...................... 20...."),
              box("Calon Penyedia,"),
              box("PT/CV ........................................", {}, 360),
              box("Meterai Rp10.000", { size: 16, color: "808080" }, 360),
              box("(........................................)"),
              box("Direktur")
            );
            break;
          }
        }
      });
    });

    function signature(s) {
      const half = CONTENT_WIDTH / 2;
      const cell = (children) => ({ vAlign: D.VerticalAlign.TOP, children: [center(children, 0)] });
      const pair = (l, r) => [cell(l), cell(r)];
      const gap = { vAlign: D.VerticalAlign.TOP, children: [para([], { spacing: { before: 1100 } })] };
      return [
        para([], { spacing: { after: 360 } }),
        layoutTable([half, half], [
          pair([plain(" ")], textRuns(s.tempatTanggal)),
          pair([plain("Mengetahui,")], [plain("Disusun oleh,")]),
          pair(textRuns(s.mengetahuiJabatan, { bold: true }), textRuns(s.disusunJabatan, { bold: true })),
          [gap, gap],
          pair(textRuns(s.mengetahuiNama, { bold: true, underline: {} }), textRuns(s.disusunNama, { bold: true, underline: {} })),
        ]),
        para([], { spacing: { after: 480 } }),
        center([plain("Menyetujui,")], 0),
        center(textRuns(s.menyetujuiJabatan, { bold: true }), 1400),
        center(textRuns(s.menyetujuiNama, { bold: true, underline: {} }), 0),
      ];
    }

    const margin = { top: PAGE.top, right: PAGE.right, bottom: PAGE.bottom, left: PAGE.left, header: 567, footer: 567 };
    const size = { width: PAGE.width, height: PAGE.height };

    return new D.Document({
      creator: "DocTemp",
      title: "Dokumen RKS",
      features: { updateFields: true },
      styles: {
        default: {
          document: { run: { font: FONT, size: 24 }, paragraph: { spacing: { line: 300 } } },
          heading1: { run: { font: FONT, size: 26, bold: true, color: "000000" }, paragraph: { alignment: AL.CENTER, spacing: { before: 0, after: 360 } } },
          heading2: { run: { font: FONT, size: 24, bold: true, color: "000000" }, paragraph: { spacing: { before: 240, after: 120 } } },
        },
      },
      sections: [
        { properties: { page: { size, margin } }, children: coverChildren },
        {
          properties: { page: { size, margin, pageNumbers: { start: 1, formatType: D.NumberFormat.LOWER_ROMAN } } },
          headers: { default: header },
          footers: { default: footer },
          children: [
            para([plain("DAFTAR ISI", { bold: true, size: 26 })], { alignment: AL.CENTER, spacing: { after: 360 } }),
            new D.TableOfContents("Daftar Isi", { hyperlink: true, headingStyleRange: "1-2" }),
          ],
        },
        {
          properties: { page: { size, margin, pageNumbers: { start: 1, formatType: D.NumberFormat.DECIMAL } } },
          headers: { default: header },
          footers: { default: footer },
          children: body,
        },
      ],
    });
  }

  async function download(doc, filename) {
    if (!window.docx) throw new Error("Library DOCX gagal dimuat. Periksa koneksi internet.");
    const blob = await window.docx.Packer.toBlob(build(doc, window.docx));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename + ".docx";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  NS.exportDocx = { build, download };
})(window.DocTemp);
