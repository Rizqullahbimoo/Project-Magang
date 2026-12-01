/**
 * BERANDA: daftar draf tersimpan (buka, duplikat, hapus).
 */
(function (NS) {
  const store = NS.drafts;
  const list = document.getElementById("draft-list");
  const LABEL = { konsultansi: "Jasa Konsultansi", konstruksi: "Jasa Konstruksi" };
  const ICON = { konsultansi: "fa-briefcase", konstruksi: "fa-helmet-safety" };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function when(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    const today = new Date();
    const sameDay = d.toDateString() === today.toDateString();
    const time = d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    return sameDay ? "Hari ini, " + time : d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) + ", " + time;
  }

  function render() {
    if (!store) {
      list.innerHTML = '<p class="empty-state">Penyimpanan browser tidak tersedia (mode privat?). Draf tidak dapat disimpan.</p>';
      return;
    }
    const drafts = store.list();
    if (!drafts.length) {
      list.innerHTML =
        '<div class="empty-state"><i class="fa-regular fa-folder-open"></i><div><strong>Belum ada draf.</strong> ' +
        "Pilih jenis dokumen di atas untuk mulai. Setiap perubahan tersimpan otomatis.</div></div>";
      return;
    }
    list.innerHTML = drafts
      .map((d) => {
        const p = d.progress || { done: 0, total: 1 };
        const pct = Math.round((p.done / p.total) * 100);
        const href = "editor.html?draft=" + encodeURIComponent(d.id);
        return (
          '<article class="draft-row">' +
          '<span class="draft-icon jenis-' + esc(d.jenis) + '"><i class="fa-solid ' + (ICON[d.jenis] || "fa-file") + '"></i></span>' +
          '<div class="draft-main">' +
          '<a class="draft-title" href="' + href + '">' + esc(d.judul || "Tanpa judul") + "</a>" +
          '<div class="draft-meta"><span>' + esc(LABEL[d.jenis] || d.jenis) + "</span><span>" + esc(when(d.updatedAt)) + "</span></div>" +
          "</div>" +
          '<div class="draft-progress" title="' + p.done + " dari " + p.total + ' isian wajib">' +
          '<div class="mini-bar"><div style="width:' + pct + '%" class="' + (pct === 100 ? "is-complete" : "") + '"></div></div>' +
          "<span>" + pct + "%</span></div>" +
          '<div class="draft-actions">' +
          '<a class="btn btn-ghost" href="' + href + '">Buka</a>' +
          '<button type="button" class="icon-btn" data-dup="' + esc(d.id) + '" title="Duplikat" aria-label="Duplikat draf"><i class="fa-regular fa-copy"></i></button>' +
          '<button type="button" class="icon-btn is-danger" data-del="' + esc(d.id) + '" title="Hapus" aria-label="Hapus draf"><i class="fa-regular fa-trash-can"></i></button>' +
          "</div></article>"
        );
      })
      .join("");
  }

  function confirmDelete(judul) {
    const dlg = document.getElementById("confirm-dialog");
    document.getElementById("confirm-title").textContent = "Hapus draf?";
    document.getElementById("confirm-message").textContent = "“" + (judul || "Tanpa judul") + "” akan dihapus permanen dari browser ini dan tidak bisa dikembalikan.";
    dlg.returnValue = "";
    dlg.showModal();
    return new Promise((resolve) => dlg.addEventListener("close", () => resolve(dlg.returnValue === "ok"), { once: true }));
  }

  list.addEventListener("click", async (e) => {
    const dup = e.target.closest("[data-dup]");
    const del = e.target.closest("[data-del]");
    if (dup) {
      store.duplicate(dup.dataset.dup);
      render();
    }
    if (del) {
      const meta = store.list().find((d) => d.id === del.dataset.del);
      if (await confirmDelete(meta && meta.judul)) {
        store.remove(del.dataset.del);
        render();
      }
    }
  });

  if (store) store.migrateLegacy();
  render();
  // Perbarui bila draf diubah di tab lain.
  window.addEventListener("storage", render);
})(window.DocTemp);
