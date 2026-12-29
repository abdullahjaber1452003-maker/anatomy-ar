/* 🎯 «تقدّمك» (Dec 29 2026, phase 4): one progress page with three tabs —
   🎯 مستواك (assets/level.js, #lvapp) · 🗺️ حفظي (hifzi.html opened in ?embed=1 inside the tab,
   loaded on first open, links open at the top level) · 🎯 نقاط ضعفك (assets/weak.js, #weak).
   level.html is this page; hifzi.html and quiz.html#weak stay as they are, so every old link works. */
(function (w, d) {
  "use strict";
  var tabs = d.querySelectorAll ? d.querySelectorAll("[data-pv]") : [];
  var panes = { level: d.getElementById("pv-level"), hifzi: d.getElementById("pv-hifzi"), weak: d.getElementById("pv-weak") };
  var box = d.getElementById("pv-hifzbox"), fr = null, hzT = 0, cur = "", booted = false;
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function css() {
    if (d.getElementById("pvcss")) return;
    var s = d.createElement("style"); s.id = "pvcss";
    s.textContent =
      ".pv-tabs{display:flex;gap:5px;padding:4px;border-radius:999px;background:rgba(127,127,127,.12);margin:0 0 12px}" +
      ".pv-tab{flex:1;min-width:0;padding:9px 8px;border-radius:999px;border:0;background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;-webkit-tap-highlight-color:transparent;transition:background-color .16s,color .16s}" +
      ".pv-tab.on{background:#0f766e;color:#fff;box-shadow:0 2px 8px rgba(15,118,110,.3)}" +
      ".pv-tab:focus-visible{outline:2px solid var(--pri,#0f766e);outline-offset:2px}" +
      ".pv-panel[hidden]{display:none!important}" +
      ".pv-frwrap{min-height:420px}" +
      ".pv-frwrap iframe{display:block;width:100%;min-height:420px;border:0;border-radius:18px;background:var(--bg,transparent);overflow:hidden}" +
      ".pv-alt{margin:8px 2px 0}" +
      ".pv-hint{margin:0 2px 10px;font-size:12px;color:var(--mut,#64748b);line-height:1.7}" +
      "@media(max-width:400px){.pv-tabs{gap:4px;padding:3px}.pv-tab{font-size:12px;padding:8px 4px}}";
    (d.head || d.documentElement).appendChild(s);
  }
  function valid(n) { return n === "level" || n === "hifzi" || n === "weak"; }
  function fromHash() { var h = (location.hash || "").replace(/^#/, ""); return valid(h) ? h : "level"; }
  function sizeFrame() {
    if (!fr || !fr.contentDocument) return;
    try {
      var sh = fr.contentDocument.documentElement.scrollHeight || 0;
      if (sh > 200) fr.style.height = Math.min(20000, sh + 24) + "px";
    } catch (e) {}
  }
  function bindFrame() {
    if (!fr) return;
    try {
      var cd = fr.contentDocument, cw = fr.contentWindow; if (!cd || !cw) return;
      if (!cw.__pvBound) {
        cw.__pvBound = true;
        cd.addEventListener("click", function (e) {
          var a = e.target && e.target.closest ? e.target.closest("a[href]") : null; if (!a) return;
          var h = a.getAttribute("href") || "";
          if (!h || h.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(h)) return;
          a.setAttribute("target", "_top");
        }, true);
      }
      sizeFrame();
    } catch (e) {}
  }
  function ensureFrame() {
    if (fr) return;
    css();
    fr = d.createElement("iframe");
    fr.title = T("حفظي — خريطة الحفظ ونقاط ضعفك", "Ma mémoire — carte de mémorisation et points faibles");
    fr.setAttribute("loading", "lazy");
    fr.src = "hifzi.html?embed=1";
    fr.addEventListener("load", bindFrame);
    if (box) box.appendChild(fr);
    if (!hzT) hzT = setInterval(function () { if (cur === "hifzi" && !d.hidden) bindFrame(); }, 900);
  }
  function show(n) {
    if (!valid(n)) n = "level";
    cur = n;
    for (var i = 0; i < tabs.length; i++) {
      var b = tabs[i], on = b.getAttribute("data-pv") === n;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.setAttribute("tabindex", on ? "0" : "-1");
    }
    Object.keys(panes).forEach(function (k) { if (panes[k]) panes[k].hidden = k !== n; });
    if (n === "hifzi") { ensureFrame(); setTimeout(sizeFrame, 700); setTimeout(sizeFrame, 2200); }
    else if (fr) sizeFrame();
  }
  function go(n, keep) {
    if (!valid(n)) n = "level";
    show(n);
    if (keep) { try { history.replaceState(null, "", "#" + n); } catch (e) {} }
    else { try { location.hash = n; } catch (e) {} }
  }
  function boot() {
    if (booted) return; booted = true;
    css();
    show(fromHash());
    for (var i = 0; i < tabs.length; i++) {
      (function (b) {
        b.addEventListener("click", function () { go(b.getAttribute("data-pv"), false); });
        b.addEventListener("keydown", function (e) {
          var i = Array.prototype.indexOf.call(tabs, b), nx = -1;
          if (e.key === "ArrowLeft") nx = (i + (FR() ? -1 : 1) + tabs.length) % tabs.length;      // RTL: left = next
          else if (e.key === "ArrowRight") nx = (i + (FR() ? 1 : -1) + tabs.length) % tabs.length;
          else if (e.key === "Home") nx = 0;
          else if (e.key === "End") nx = tabs.length - 1;
          if (nx < 0) return;
          e.preventDefault();
          tabs[nx].focus(); go(tabs[nx].getAttribute("data-pv"), false);
        });
      })(tabs[i]);
    }
    w.addEventListener("hashchange", function () { show(fromHash()); });
    w.addEventListener("message", function (e) {
      if (e.origin !== location.origin) return;
      var m = e.data; if (!m || typeof m !== "object") return;
      if (m.nz === "close") location.href = "index.html";      // a link back to home inside embedded حفظي leaves this page
    });
    d.addEventListener("visibilitychange", function () { if (!d.hidden && cur === "hifzi") sizeFrame(); });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
  w.NursinProgress = { show: show, go: go, valid: valid };
})(window, document);
