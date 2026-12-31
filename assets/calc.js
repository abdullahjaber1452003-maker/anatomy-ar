/* 🧮 حاسبات التمريض المجانية (ES5، iOS 12): الجرعة، الوزن، تسريب gtt/min وmL/h، وGCS.
   حسابات تعليمية مساعدة — ما بتغني عن مراجعة الطبيب/دليل المستشفى. */
(function (w, d) {
  "use strict";
  function num(id) { var el = d.getElementById(id); if (!el) return NaN; var v = parseFloat(String(el.value).replace(",", ".")); return isFinite(v) ? v : NaN; }
  function fmt(n, dec) { if (!isFinite(n)) return "—"; var p = Math.pow(10, dec == null ? 1 : dec); return String(Math.round(n * p) / p); }
  function set(id, txt, warn) { var el = d.getElementById(id); if (!el) return; el.textContent = txt; el.className = "calcres" + (warn ? " calcwarn" : ""); }
  function dose() {
    var d0 = num("cd-dose"), c = num("cd-conc");
    if (!(d0 > 0) || !(c > 0)) return set("cd-dose-out", "—");
    set("cd-dose-out", "الحجم = " + fmt(d0 / c, 2) + " mL (الجرعة " + fmt(d0, 2) + " mg ÷ التركيز " + fmt(c, 2) + " mg/mL)");
  }
  function wt() {
    var w0 = num("cw-wt"), pk = num("cw-perkg"), c = num("cw-conc");
    if (!(w0 > 0) || !(pk > 0)) return set("cw-out", "—");
    var tot = w0 * pk;
    if (!(c > 0)) return set("cw-out", "الجرعة الكلية = " + fmt(tot, 2) + " mg");
    set("cw-out", "الجرعة الكلية = " + fmt(tot, 2) + " mg → الحجم = " + fmt(tot / c, 2) + " mL");
  }
  function flow() {
    var v = num("cf-vol"), f = num("cf-factor"), t = num("cf-time"), u = d.getElementById("cf-unit") ? d.getElementById("cf-unit").value : "min";
    if (!(v > 0) || !(f > 0) || !(t > 0)) return set("cf-out", "—");
    var mins = u === "h" ? t * 60 : t;
    var gtt = v * f / mins;
    var mlh = v / (mins / 60);
    var warn = (gtt > 120 || mlh > 500) ? " — انتبه: سرعة عالية، راجع الوصفة" : "";
    set("cf-out", "⏱️ " + fmt(gtt, 0) + " gtt/min · 💧 " + fmt(mlh, 1) + " mL/h" + warn, !!warn);
  }
  function gcs() {
    var e = d.getElementById("cg-e"), v = d.getElementById("cg-v"), m = d.getElementById("cg-m");
    if (!e || !v || !m) return;
    var t = (+e.value || 0) + (+v.value || 0) + (+m.value || 0);
    if (!t) return set("cg-out", "—");
    var cat = t <= 8 ? "⚠️ اضطراب شديد/غياب وعي — ≤ 8 يعني حماية مجرى الهواء (تنبيب)" : t <= 12 ? "🟡 اضطراب متوسط" : "🟢 اضطراب بسيط";
    set("cg-out", "GCS = " + t + " / 15 — " + cat, t <= 8);
  }
  function all() { dose(); wt(); flow(); gcs(); }
  if (d && d.addEventListener) {
    d.addEventListener("input", function (e) { if (e.target && e.target.closest && e.target.closest("#calc")) all(); });
    d.addEventListener("change", function (e) { if (e.target && e.target.closest && e.target.closest("#calc")) all(); });
  }
  w.NursinCalc = { dose: dose, wt: wt, flow: flow, gcs: gcs, fmt: fmt };
  if (d && d.readyState === "loading") d.addEventListener("DOMContentLoaded", all); else if (d) setTimeout(all, 0);
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : null);
