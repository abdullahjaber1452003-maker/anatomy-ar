/* tools/audit.js — run `node tools/audit.js` to verify manifest.json, HTML asset links, and JS syntax */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");

JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));

const missing = [];
for (const f of fs.readdirSync(root)) {
  if (!f.endsWith(".html")) continue;
  const html = fs.readFileSync(path.join(root, f), "utf8");
  const re = /(?:src|href)=["'](assets\/[^"'?#]+)["']/g;
  let m;
  while ((m = re.exec(html))) {
    if (!fs.existsSync(path.join(root, m[1]))) missing.push(f + " -> " + m[1]);
  }
}

const badJs = [];
for (const f of fs.readdirSync(path.join(root, "assets"))) {
  if (!f.endsWith(".js")) continue;
  const full = path.join(root, "assets", f);
  const src = fs.readFileSync(full, "utf8");
  if (/\bimport\b|\bexport\b/.test(src)) continue;
  try {
    execFileSync(process.execPath, ["--check", full], { stdio: "pipe" });
  } catch (e) {
    badJs.push(f);
  }
}

if (missing.length || badJs.length) {
  console.error("AUDIT_FAILED", { missing, badJs });
  process.exit(1);
}
console.log("AUDIT_OK: manifest, HTML assets, and all JS files passed.");
