// Memuat script browser DocTemp ke Node agar bisa diuji tanpa bundler.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
const SCRIPTS = ["master", "fields", "templates", "engine", "drafts", "history", "xlsx-import"];

globalThis.window = globalThis;
for (const name of SCRIPTS) {
  const file = path.join(ROOT, "js", name + ".js");
  vm.runInThisContext(fs.readFileSync(file, "utf8"), { filename: file });
}

module.exports = { NS: globalThis.DocTemp, ROOT };
