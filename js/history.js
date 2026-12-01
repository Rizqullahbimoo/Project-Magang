/**
 * RIWAYAT PERUBAHAN (Undo/Redo)
 * -----------------------------------------------------------------------------
 * Menyimpan snapshot isian form. Ketikan beruntun digabung menjadi satu
 * langkah oleh pemanggil (debounce), sehingga Undo tidak membatalkan huruf
 * per huruf.
 */
(function (root) {
  const NS = (root.DocTemp = root.DocTemp || {});

  function createHistory(initial, limit = 100) {
    let stack = [JSON.stringify(initial)];
    let index = 0;
    return {
      /** Tambahkan snapshot; diabaikan bila sama dengan posisi saat ini. */
      push(snapshot) {
        const s = JSON.stringify(snapshot);
        if (s === stack[index]) return false;
        stack = stack.slice(0, index + 1);
        stack.push(s);
        if (stack.length > limit) stack.shift();
        index = stack.length - 1;
        return true;
      },
      undo() {
        if (index === 0) return null;
        index -= 1;
        return JSON.parse(stack[index]);
      },
      redo() {
        if (index >= stack.length - 1) return null;
        index += 1;
        return JSON.parse(stack[index]);
      },
      canUndo: () => index > 0,
      canRedo: () => index < stack.length - 1,
      reset(snapshot) {
        stack = [JSON.stringify(snapshot)];
        index = 0;
      },
    };
  }

  NS.createHistory = createHistory;
})(typeof window !== "undefined" ? window : globalThis);
