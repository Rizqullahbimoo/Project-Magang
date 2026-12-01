/**
 * APLIKASI EDITOR
 * -----------------------------------------------------------------------------
 * Menghubungkan form → data → pratinjau → unduhan, ditambah:
 * multi-draf (localStorage), undo/redo, validasi, impor Excel, impor/ekspor
 * draf JSON, dan zoom pratinjau.
 */
(function (NS) {
  const E = NS.engine;
  const $ = (sel) => document.querySelector(sel);
  const esc = NS.preview.esc;

  /* ------------------------------------------------------------ setup */
  const store = NS.drafts || null; // null bila localStorage diblokir
  if (store) store.migrateLegacy();

  const params = new URLSearchParams(location.search);
  let draftId = params.get("draft");
  let draft = draftId && store ? store.get(draftId) : null;
  const draftMissing = !!draftId && !draft;
  if (!draft) draftId = null;

  const jenis = draft ? draft.jenis : NS.MASTER.jenis[params.get("jenis")] ? params.get("jenis") : "konsultansi";
  const jenisInfo = NS.MASTER.jenis[jenis];
  const REQUIRED = Object.values(E.FIELDS).filter((f) => f.required).map((f) => f.key);

  document.title = "RKS " + jenisInfo.label + " · DocTemp";
  $("#doc-title").textContent = jenisInfo.label;

  const dom = { form: $("#master-form"), pages: $("#pages"), scroll: $("#preview-scroll"), workspace: $("#workspace") };

  let values = E.defaultValues(jenis);
  const touched = new Set();
  let lastDoc = null;

  /* ------------------------------------------------------- persistence */
  function progress() {
    const done = REQUIRED.filter((k) => !E.validateField(k, values[k], jenis)).length;
    return { done, total: REQUIRED.length };
  }

  function setSaveStatus(state, time) {
    const el = $("#save-status");
    const t = time ? time.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "";
    const map = {
      saved: ["fa-solid fa-circle-check", "Tersimpan otomatis " + t],
      saving: ["fa-solid fa-rotate", "Menyimpan…"],
      error: ["fa-solid fa-triangle-exclamation", "Penyimpanan lokal tidak tersedia"],
      idle: ["fa-regular fa-circle", "Belum ada perubahan"],
    };
    el.dataset.state = state;
    el.innerHTML = '<i class="' + map[state][0] + '"></i><span>' + map[state][1] + "</span>";
  }

  function saveNow() {
    if (!store) return setSaveStatus("error");
    const meta = { judul: values.judulPengadaan || "", progress: progress() };
    if (!draftId) {
      draftId = store.create(jenis, values, meta);
      if (draftId) history.replaceState(null, "", "editor.html?draft=" + encodeURIComponent(draftId));
      updateMenu();
    } else {
      store.save(draftId, jenis, values, meta);
    }
    draftId ? setSaveStatus("saved", new Date()) : setSaveStatus("error");
  }

  let saveTimer = null;
  function scheduleSave() {
    setSaveStatus("saving");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 500);
  }

  /* --------------------------------------------------------------- form */
  function fieldHtml(f) {
    const id = "f-" + f.key;
    const req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
    const describedBy = 'aria-describedby="e-' + f.key + (f.help ? " h-" + f.key : "") + '"';
    let control;
    if (f.type === "select") {
      control =
        '<select id="' + id + '" name="' + f.key + '" class="input" ' + describedBy + ">" +
        E.optionsFor(f, jenis).map((o) => "<option>" + esc(o) + "</option>").join("") +
        "</select>";
    } else if (f.type === "textarea") {
      control = '<textarea id="' + id + '" name="' + f.key + '" class="input" rows="' + (f.rows || 3) + '" ' + describedBy + "></textarea>";
    } else {
      const attrs = {
        text: 'type="text"',
        date: 'type="date"',
        year: 'type="text" inputmode="numeric" maxlength="4" placeholder="' + new Date().getFullYear() + '"',
        number: 'type="number" inputmode="numeric" min="' + (f.min ?? "") + '" max="' + (f.max ?? "") + '"',
      }[f.type];
      const ph = f.placeholder && f.type !== "year" ? ' placeholder="' + esc(f.placeholder) + '"' : "";
      control = '<input id="' + id + '" name="' + f.key + '" class="input" ' + attrs + ph + " " + describedBy + " />";
    }
    return (
      '<div class="field" data-key="' + f.key + '">' +
      '<label for="' + id + '">' + esc(f.label) + req + "</label>" +
      control +
      (f.help ? '<div class="field-help" id="h-' + f.key + '">' + esc(f.help) + "</div>" : "") +
      '<div class="field-error" id="e-' + f.key + '" role="alert"></div>' +
      "</div>"
    );
  }

  function buildForm() {
    dom.form.innerHTML = NS.FIELD_GROUPS.map(
      (g, i) =>
        '<details class="fgroup" data-group="' + g.id + '"' + (i < 2 ? " open" : "") + ">" +
        '<summary><span class="fg-icon"><i class="fa-solid ' + g.icon + '"></i></span>' +
        '<span class="fg-title">' + g.title + '</span><span class="fg-count" id="c-' + g.id + '"></span>' +
        '<i class="fa-solid fa-chevron-down fg-chevron"></i></summary>' +
        '<div class="fg-body">' +
        (g.hint ? '<p class="fg-hint"><i class="fa-solid fa-circle-info"></i> ' + g.hint + "</p>" : "") +
        g.fields.map(fieldHtml).join("") +
        "</div></details>"
    ).join("");
  }

  function fillForm() {
    Object.keys(E.FIELDS).forEach((k) => {
      const el = dom.form.elements[k];
      if (el && el.value !== (values[k] ?? "")) el.value = values[k] ?? "";
    });
  }

  function showFieldState(key, force) {
    const msg = E.validateField(key, values[key], jenis);
    const show = msg && (force || touched.has(key));
    const wrap = dom.form.querySelector('.field[data-key="' + key + '"]');
    if (!wrap) return;
    wrap.classList.toggle("has-error", !!show);
    wrap.querySelector(".field-error").textContent = show ? msg : "";
    dom.form.elements[key].setAttribute("aria-invalid", show ? "true" : "false");
  }

  function updateProgress() {
    const ok = (k) => !E.validateField(k, values[k], jenis);
    const { done, total } = progress();
    $("#progress-text").textContent = done + "/" + total;
    $("#progress-fill").style.width = (done / total) * 100 + "%";
    $("#progress-fill").classList.toggle("is-complete", done === total);
    NS.FIELD_GROUPS.forEach((g) => {
      const req = g.fields.filter((f) => f.required);
      const d = req.filter((f) => ok(f.key)).length;
      const el = $("#c-" + g.id);
      el.textContent = d + "/" + req.length;
      el.classList.toggle("is-complete", d === req.length);
    });
  }

  /* ----------------------------------------------------------- render */
  let renderTimer = null;
  function scheduleRender(delay = 250) {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderNow, delay);
  }
  function renderNow() {
    clearTimeout(renderTimer);
    lastDoc = E.compileDocument(jenis, values);
    const { pageCount } = NS.preview.render(dom.pages, lastDoc);
    $("#page-count").textContent = pageCount + " halaman";
    applyZoom();
  }

  /* ---------------------------------------------------------- history */
  const hist = NS.createHistory(values);
  let histTimer = null;
  function commitHistory() {
    clearTimeout(histTimer);
    histTimer = null;
    hist.push(values);
    updateUndoButtons();
  }
  function scheduleHistory() {
    clearTimeout(histTimer);
    histTimer = setTimeout(commitHistory, 600); // ketikan beruntun = satu langkah
  }
  function updateUndoButtons() {
    $("#btn-undo").disabled = !hist.canUndo() && !histTimer;
    $("#btn-redo").disabled = !hist.canRedo();
  }
  function applySnapshot(snap) {
    if (!snap) return;
    values = snap;
    fillForm();
    Object.keys(E.FIELDS).forEach((k) => showFieldState(k));
    updateProgress();
    scheduleSave();
    renderNow();
    updateUndoButtons();
  }
  function undo() {
    if (histTimer) commitHistory();
    applySnapshot(hist.undo());
  }
  function redo() {
    if (histTimer) commitHistory();
    applySnapshot(hist.redo());
  }
  $("#btn-undo").addEventListener("click", undo);
  $("#btn-redo").addEventListener("click", redo);
  document.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    const isUndo = k === "z" && !e.shiftKey;
    const isRedo = k === "y" || (k === "z" && e.shiftKey);
    if (!isUndo && !isRedo) return;
    // Di dalam kolom teks, biarkan undo bawaan browser (perubahannya tetap tercatat).
    const t = e.target;
    if (t.matches && t.matches("input:not([type=checkbox]):not([type=radio]), textarea")) return;
    if (document.querySelector("dialog[open]")) return;
    e.preventDefault();
    isUndo ? undo() : redo();
  });

  /* ------------------------------------------------------- form events */
  function onValuesChanged() {
    updateProgress();
    scheduleSave();
    scheduleRender();
  }

  dom.form.addEventListener("input", (e) => {
    const key = e.target.name;
    if (!key) return;
    values = { ...values, [key]: e.target.value };
    if (touched.has(key) || E.FIELDS[key].type === "select") showFieldState(key);
    onValuesChanged();
    scheduleHistory();
    updateUndoButtons();
  });
  dom.form.addEventListener("focusout", (e) => {
    const key = e.target.name;
    if (!key) return;
    touched.add(key);
    showFieldState(key);
  });

  /* ----------------------------------------------- preview → form link */
  const DERIVED_TO_FIELD = { tanggalRksPanjang: "tanggalRks", bulanRks: "tanggalRks", tahunRks: "tanggalRks" };
  function focusField(key) {
    const el = dom.form.elements[key];
    if (!el) return;
    setView("form");
    const group = el.closest("details");
    if (group) group.open = true;
    const wrap = el.closest(".field");
    wrap.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => el.focus({ preventScroll: true }), 250);
    wrap.classList.remove("flash");
    void wrap.offsetWidth;
    wrap.classList.add("flash");
  }

  dom.pages.addEventListener("click", (e) => {
    const target = e.target.closest("[data-field]");
    if (!target) return;
    const key = DERIVED_TO_FIELD[target.dataset.field] || target.dataset.field;
    if (E.FIELDS[key]) focusField(key);
  });

  $("#toggle-marks").addEventListener("change", (e) => {
    dom.pages.classList.toggle("show-marks", e.target.checked);
    $("#legend").classList.toggle("is-muted", !e.target.checked);
  });

  /* --------------------------------------------------------------- zoom */
  const PAGE_PX = 793.7; // 210mm pada 96 dpi
  let zoom = "fit";
  function currentZoom() {
    if (zoom !== "fit") return zoom;
    const avail = dom.scroll.clientWidth - 48;
    return Math.max(0.3, Math.min(1, avail / PAGE_PX));
  }
  function applyZoom() {
    const z = currentZoom();
    dom.pages.style.zoom = z;
    $("#zoom-fit").textContent = Math.round(z * 100) + "%";
    $("#zoom-fit").classList.toggle("is-fit", zoom === "fit");
  }
  $("#zoom-in").addEventListener("click", () => { zoom = Math.min(2, Math.round((currentZoom() + 0.1) * 10) / 10); applyZoom(); });
  $("#zoom-out").addEventListener("click", () => { zoom = Math.max(0.3, Math.round((currentZoom() - 0.1) * 10) / 10); applyZoom(); });
  $("#zoom-fit").addEventListener("click", () => { zoom = "fit"; applyZoom(); });
  window.addEventListener("resize", () => { if (zoom === "fit") applyZoom(); });

  /* ------------------------------------------------------ mobile tabs */
  function setView(view) {
    dom.workspace.dataset.view = view;
    document.querySelectorAll(".mobile-tabs [data-view]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === view)));
    if (view === "preview") requestAnimationFrame(applyZoom);
  }
  document.querySelectorAll(".mobile-tabs [data-view]").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));

  /* ------------------------------------------------------ toast/dialog */
  function toast(message, type = "info") {
    const el = document.createElement("div");
    el.className = "toast toast-" + type;
    const icon = { info: "fa-circle-info", success: "fa-circle-check", error: "fa-circle-exclamation", warn: "fa-triangle-exclamation" }[type];
    el.innerHTML = '<i class="fa-solid ' + icon + '"></i><span></span>';
    el.querySelector("span").textContent = message;
    $("#toasts").appendChild(el);
    setTimeout(() => el.classList.add("is-leaving"), 4000);
    setTimeout(() => el.remove(), 4500);
  }

  function confirmDialog({ title, message, okText = "Ya", danger = false }) {
    const dlg = $("#confirm-dialog");
    $("#confirm-title").textContent = title;
    $("#confirm-message").textContent = message;
    const ok = $("#confirm-ok");
    ok.textContent = okText;
    ok.classList.toggle("btn-danger", danger);
    ok.classList.toggle("btn-primary", !danger);
    dlg.returnValue = "";
    dlg.showModal();
    return new Promise((resolve) => dlg.addEventListener("close", () => resolve(dlg.returnValue === "ok"), { once: true }));
  }

  /* ------------------------------------------------------- actions */
  function hasUserData() {
    const def = E.defaultValues(jenis);
    return Object.keys(E.FIELDS).some((k) => (values[k] || "") !== (def[k] || ""));
  }

  /** Muat sekumpulan nilai (contoh/impor/reset) sebagai satu langkah undo. */
  function loadValues(newValues, { merge = false } = {}) {
    if (histTimer) commitHistory();
    const base = merge ? { ...values } : E.defaultValues(jenis);
    Object.keys(E.FIELDS).forEach((k) => { if (newValues[k] !== undefined) base[k] = String(newValues[k]); });
    values = base;
    touched.clear();
    fillForm();
    Object.keys(E.FIELDS).forEach((k) => showFieldState(k));
    updateProgress();
    scheduleSave();
    renderNow();
    commitHistory();
  }

  $("#btn-sample").addEventListener("click", async () => {
    if (hasUserData()) {
      const ok = await confirmDialog({ title: "Isi dengan data contoh?", message: "Isian form saat ini akan diganti dengan data contoh fiktif. Anda bisa membatalkannya dengan Undo.", okText: "Ganti" });
      if (!ok) return;
    }
    loadValues(NS.SAMPLE[jenis]);
    toast("Form diisi dengan data contoh.", "success");
  });

  // Menu "Lainnya"
  const menuBtn = $("#btn-more"), menu = $("#menu-more");
  function toggleMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  }
  function updateMenu() {
    menu.querySelector('[data-action="duplicate"]').hidden = !draftId;
  }
  menuBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleMenu(menu.hidden); });
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) toggleMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggleMenu(false); });

  menu.addEventListener("click", async (e) => {
    const action = e.target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    toggleMenu(false);
    if (action === "new") location.href = "editor.html?jenis=" + jenis;
    if (action === "duplicate") {
      saveNow();
      const id = store && store.duplicate(draftId);
      if (id) location.href = "editor.html?draft=" + encodeURIComponent(id);
      else toast("Gagal menduplikat draf.", "error");
    }
    if (action === "export") exportDraft();
    if (action === "import") $("#import-input").click();
    if (action === "import-excel") $("#excel-input").click();
    if (action === "reset") {
      const ok = await confirmDialog({ title: "Kosongkan form?", message: "Semua isian draf ini akan dikosongkan. Anda masih bisa membatalkannya dengan Undo.", okText: "Kosongkan", danger: true });
      if (!ok) return;
      loadValues({});
      toast("Form dikosongkan.", "info");
    }
  });

  function safeFileName(s) {
    return s.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function exportDraft() {
    const payload = { aplikasi: "DocTemp", versi: 1, jenis, disimpan: new Date().toISOString(), data: values };
    downloadBlob(
      new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
      safeFileName("Draf RKS " + jenisInfo.label + " " + new Date().toISOString().slice(0, 10)) + ".json"
    );
    toast("Draf disimpan sebagai file .json.", "success");
  }

  $("#import-input").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const payload = JSON.parse(await file.text());
      if (payload.aplikasi !== "DocTemp" || typeof payload.data !== "object") throw new Error("format");
      loadValues(payload.data);
      if (payload.jenis !== jenis) toast("Draf berasal dari dokumen " + (NS.MASTER.jenis[payload.jenis]?.label || "lain") + ". Periksa kembali pilihan metode.", "warn");
      else toast("Draf berhasil dibuka.", "success");
    } catch (err) {
      toast("File bukan draf DocTemp yang valid.", "error");
    }
  });

  /* ------------------------------------------------------ impor Excel */
  $("#excel-input").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    let result;
    try {
      result = await NS.xlsxImport.importFile(file, jenis);
    } catch (err) {
      console.error(err);
      return toast("Gagal membaca Excel: " + err.message, "error");
    }
    if (!result.imported) return toast("Tidak ada isian yang dikenali di file ini.", "warn");
    loadValues(result.values, { merge: true });
    showImportResult(file.name, result);
  });

  function showImportResult(fileName, r) {
    const dlg = $("#import-dialog");
    $("#import-summary").textContent = r.imported + " isian diimpor dari sheet “" + r.sheetName + "” (" + fileName + ").";
    const warn = $("#import-jenis");
    warn.hidden = !(r.jenisDetected && r.jenisDetected !== jenis);
    if (!warn.hidden) warn.querySelector("span").textContent = "File ini untuk " + NS.MASTER.jenis[r.jenisDetected].label + ", sedangkan editor ini untuk " + jenisInfo.label + ".";
    const box = $("#import-skipped");
    box.hidden = !r.skipped.length;
    $("#import-skipped-list").innerHTML = r.skipped
      .map((s) => "<li><strong>" + esc(s.label) + "</strong>" + (s.value ? " (“" + esc(s.value) + "”)" : "") + ": " + esc(s.reason) + "</li>")
      .join("");
    dlg.showModal();
  }
  $("#import-close").addEventListener("click", () => $("#import-dialog").close());

  /* -------------------------------------------------------- download */
  const dlg = $("#download-dialog");

  function missingFields() {
    return Object.entries(E.validateAll(values, jenis)).map(([k, msg]) => ({ key: k, label: E.FIELDS[k].label, msg }));
  }

  $("#btn-download").addEventListener("click", () => {
    const missing = missingFields();
    $("#doc-name").value = safeFileName("RKS - " + (values.judulPengadaan || jenisInfo.label));
    const box = $("#missing-box");
    box.hidden = !missing.length;
    if (missing.length) {
      $("#missing-title").textContent = missing.length + " isian belum lengkap/valid. Placeholder akan tercetak di dokumen:";
      $("#missing-list").innerHTML = missing.slice(0, 5).map((m) => "<li>" + esc(m.label) + "</li>").join("") +
        (missing.length > 5 ? "<li>dan " + (missing.length - 5) + " lainnya</li>" : "");
    }
    dlg.showModal();
  });

  $("#download-cancel").addEventListener("click", () => dlg.close());
  $("#missing-fix").addEventListener("click", () => {
    dlg.close();
    const missing = missingFields();
    missing.forEach((m) => { touched.add(m.key); showFieldState(m.key, true); });
    if (missing[0]) focusField(missing[0].key);
  });

  $("#download-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = safeFileName($("#doc-name").value) || "Dokumen RKS";
    const format = dlg.querySelector('input[name="format"]:checked').value;
    renderNow();
    if (format === "pdf") {
      dlg.close();
      const prevTitle = document.title;
      document.title = name;
      window.addEventListener("afterprint", () => (document.title = prevTitle), { once: true });
      setTimeout(() => window.print(), 50);
      return;
    }
    const btn = $("#download-submit");
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyiapkan…';
    try {
      await NS.exportDocx.download(lastDoc, name);
      dlg.close();
      toast("Dokumen Word berhasil dibuat. Saat dibuka, pilih \"Yes\" untuk memperbarui daftar isi.", "success");
    } catch (err) {
      console.error(err);
      toast("Gagal membuat DOCX: " + err.message, "error");
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-download"></i> Unduh';
    }
  });

  /* ------------------------------------------------------------ init */
  buildForm();
  if (draft) {
    Object.keys(E.FIELDS).forEach((k) => { if (draft.values[k] !== undefined) values[k] = String(draft.values[k]); });
    // nilai select yang tidak lagi valid → kembali ke default
    Object.values(E.FIELDS).forEach((f) => {
      if (f.type === "select" && !E.optionsFor(f, jenis).includes(values[f.key])) values[f.key] = E.optionsFor(f, jenis)[0];
    });
    setSaveStatus("saved", new Date(draft.updatedAt));
  } else if (!store) {
    setSaveStatus("error");
  }
  hist.reset(values);
  fillForm();
  updateProgress();
  updateUndoButtons();
  updateMenu();
  if (draftMissing) toast("Draf tidak ditemukan di browser ini. Membuka dokumen baru.", "warn");
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(renderNow);
})(window.DocTemp);
