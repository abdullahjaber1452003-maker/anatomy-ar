/* Builds assets/points-data.js from assets/discuss-data.js.
   It keeps only what «⚡ 5 دقايق» shows for each lesson (heading points + 2 short points),
   so the lesson pages do not load the big 960KB discuss-data.js.
   Run: node tools/gen-points.js */
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const root = path.resolve(__dirname, "..");
const src = fs.readFileSync(path.join(root, "assets/discuss-data.js"), "utf8");
const ctx = { window: {} };
vm.runInNewContext(src, ctx);
const L = (ctx.window.NDISC && ctx.window.NDISC.L) || {};

function clip(s, n) {
  s = String(s || "").trim();
  if (s.length <= n) return s;
  var c = s.slice(0, n), p = Math.max(c.lastIndexOf("."), c.lastIndexOf("؟"), c.lastIndexOf("!"), c.lastIndexOf("،"));
  return (p > n * 0.5 ? c.slice(0, p + 1) : c.replace(/\s+\S*$/, "")) + " …";
}

const out = {};
Object.keys(L).forEach(function (id) {
  const D = L[id] || {}, h = (D.h || []).slice(0, 6), b = [], seen = {};
  (D.b || []).forEach(function (row) {
    if (b.length >= 2) return;
    var tx = String((row && row[1]) || "").trim();
    if (!tx || seen[tx]) return;
    seen[tx] = 1;
    b.push([row[0], clip(tx, 320)]);
  });
  if (h.length || b.length) out[id] = { h: h, b: b };
});

const body = "/* ⚡ نقاط الدروس لـ «5 دقايق» — GENERATED from assets/discuss-data.js by tools/gen-points.js. Do not edit by hand. */\nwindow.NDPTS=" + JSON.stringify({ v: 1, L: out }) + ";\n";
fs.writeFileSync(path.join(root, "assets/points-data.js"), body);
console.log("lessons:", Object.keys(out).length, "bytes:", Buffer.byteLength(body));
