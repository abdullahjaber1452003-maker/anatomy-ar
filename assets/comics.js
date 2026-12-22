/* 🎨 «كوميكس» — draws the strips of assets/comics-data.js into [data-comic] slots
   (Abdullah, Dec 22 2026). Mobile-first horizontal strip (RTL: first panel on the right),
   pure HTML/CSS - no images, no external requests, works offline and in both themes.
   Usage: <section data-comic="endo-hypo"></section> + comics-data.js + this file. */
(function (w, d) {
  "use strict";
  var WHO = {
    nurse: { ar: "ليلى", fr: "Laila", av: "👩‍⚕️" },
    student: { ar: "إنت", fr: "Toi", av: "🧑‍🎓" },
    patient: { ar: "المريض", fr: "Patient", av: "🧑" }
  };
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function L(o) { return String((o && (FR() ? o.fr || o.ar : o.ar)) || ""); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function css() {
    if (d.getElementById("cmxcss")) return;
    var s = d.createElement("style"); s.id = "cmxcss";
    s.textContent =
      ".cmx{margin:18px 0 10px;padding:14px 12px 12px;border-radius:20px;background:linear-gradient(180deg,rgba(15,118,110,.09),rgba(15,118,110,.02));border:1px solid rgba(15,118,110,.18)}" +
      ".cmx *{box-sizing:border-box}" +
      ".cmxhd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 4px 10px}" +
      ".cmxhd b{font-size:16px;line-height:1.4}" +
      ".cmxhd small{color:var(--mut,#64748b);font-size:12px;font-weight:600}" +
      ".cmxtag{font-size:10px;font-weight:800;letter-spacing:.5px;background:#0f766e;color:#fff;border-radius:999px;padding:2px 9px}" +
      ".cmstrip{display:flex;gap:14px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;padding:6px 4px 14px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}" +
      ".cmpanel{flex:0 0 min(88%,340px);scroll-snap-align:center;background:#fffdf5;border:3px solid #0f172a;border-radius:14px;box-shadow:5px 6px 0 rgba(15,23,42,.9);overflow:hidden;display:flex;flex-direction:column;position:relative;color:#0f172a}" +
      ".cmscene{position:relative;height:96px;display:grid;place-items:center;font-size:44px;line-height:1;background-color:#bae6fd;background-image:radial-gradient(rgba(15,23,42,.15) 1.2px,transparent 1.3px);background-size:9px 9px;border-bottom:2px solid #0f172a}" +
      ".cmcap{position:absolute;top:7px;inset-inline-start:7px;background:#fef3c7;border:2px solid #0f172a;border-radius:4px;font-size:10.5px;font-weight:700;line-height:1.45;padding:2px 7px;max-width:82%;transform:rotate(-1.2deg);box-shadow:2px 2px 0 rgba(15,23,42,.85)}" +
      ".cmbody{display:flex;flex-direction:column;gap:9px;padding:12px 11px 13px;flex:1}" +
      ".cmrow{display:flex;gap:7px;align-items:flex-start}" +
      ".cmav{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:15px;background:#e2e8f0;border:2px solid #0f172a}" +
      ".cmbub{position:relative;background:#fff;border:2px solid #0f172a;border-radius:10px;padding:6px 9px 7px;font-size:13px;line-height:1.6;font-weight:600;min-width:0}" +
      ".cmbub::before{content:'';position:absolute;top:8px;inset-inline-start:-9px;border:4px solid transparent;border-inline-end:6px solid #0f172a}" +
      ".cmbub::after{content:'';position:absolute;top:10px;inset-inline-start:-5px;border:3px solid transparent;border-inline-end:4px solid #fff}" +
      ".cmwho{font-size:10px;font-weight:800;color:#0f766e;display:block;margin-bottom:1px}" +
      ".cmrow.who-nurse .cmbub{background:#ecfeff}.cmrow.who-nurse .cmbub::after{border-inline-end-color:#ecfeff}" +
      ".cmrow.who-patient .cmbub{background:#fff7ed}.cmrow.who-patient .cmbub::after{border-inline-end-color:#fff7ed}" +
      ".cmrow.who-student .cmbub{background:#fefce8}.cmrow.who-student .cmbub::after{border-inline-end-color:#fefce8}" +
      ".cmnav{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:2px}" +
      ".cmbtn{width:34px;height:34px;border-radius:50%;border:2px solid #0f172a;background:#fff;font-size:17px;font-weight:800;cursor:pointer;display:grid;place-items:center;padding:0;font-family:inherit;color:#0f172a;line-height:1}" +
      ".cmbtn:active{transform:scale(.93)}" +
      ".cmbtn:disabled{opacity:.35;cursor:default}" +
      ".cmdots{display:flex;gap:6px;align-items:center}" +
      ".cmdot{width:8px;height:8px;border-radius:50%;background:rgba(15,118,110,.3);border:0;padding:0;cursor:pointer;transition:transform .15s}" +
      ".cmdot.on{background:#0f766e;transform:scale(1.3)}" +
      ".cmxft{margin:9px 4px 0;font-size:12px;font-weight:700;color:#0f766e;display:flex;gap:6px;align-items:center}" +
      "@media (max-width:420px){.cmpanel{flex-basis:92%}}" +
      "@media (prefers-color-scheme:dark){.cmbub{color:#0f172a}}";
    (d.head || d.documentElement).appendChild(s);
  }
  function render(slot, key) {
    if (key === "all") {
      slot.innerHTML = "";
      Object.keys(w.COMICS || {}).forEach(function (k) {
        var sec = d.createElement("section");
        slot.appendChild(sec);
        render(sec, k);
      });
      return;
    }
    var strip = w.COMICS && w.COMICS[key];
    if (!strip) return;
    css();
    slot.className = "cmx";
    slot.setAttribute("dir", "rtl");
    var h = '<div class="cmxhd"><span class="cmxtag">COMICS</span><b>🎨 ' + esc(L(strip.t)) + '</b><small>' + esc(L(strip.sub)) + "</small></div>";
    h += '<div class="cmstrip" role="region" aria-label="' + esc(L(strip.t)) + '">';
    strip.panels.forEach(function (p, i) {
      h += '<article class="cmpanel" aria-label="' + (i + 1) + ' / ' + strip.panels.length + '">' +
        '<div class="cmscene"><span aria-hidden="true">' + esc(p.scene || "💬") + '</span>' + (p.cap ? '<div class="cmcap">' + esc(L(p.cap)) + "</div>" : "") + "</div>" +
        '<div class="cmbody">' +
        (p.items || []).map(function (it) {
          var who = WHO[it.who] || WHO.nurse;
          return '<div class="cmrow who-' + esc(it.who || "nurse") + '"><span class="cmav" aria-hidden="true">' + who.av + '</span><div class="cmbub"><span class="cmwho">' + esc(FR() ? who.fr : who.ar) + "</span>" + esc(L(it.say)) + "</div></div>";
        }).join("") +
        "</div></article>";
    });
    h += "</div>";
    h += '<div class="cmnav"><button type="button" class="cmbtn cmp" aria-label="السابق">›</button><div class="cmdots" role="tablist">' +
      strip.panels.map(function (x, i) { return '<button type="button" class="cmdot' + (i ? "" : " on") + '" role="tab" aria-label="' + (i + 1) + '" data-i="' + i + '"></button>'; }).join("") +
      '</div><button type="button" class="cmbtn cmn" aria-label="التالي">‹</button></div>';
    if (strip.foot) h += '<p class="cmxft">🧠 ' + esc(L(strip.foot)) + "</p>";
    slot.innerHTML = h;

    var sc = slot.querySelector(".cmstrip"), panels = [].slice.call(slot.querySelectorAll(".cmpanel"));
    var dots = [].slice.call(slot.querySelectorAll(".cmdot")), bp = slot.querySelector(".cmp"), bn = slot.querySelector(".cmn");
    function idxNow() {
      /* the panel the student is actually looking at = the one with the most visible width */
      var sr = sc.getBoundingClientRect(), best = 0, bv = -1;
      panels.forEach(function (p, i) {
        var r = p.getBoundingClientRect();
        var vis = Math.min(r.right, sr.right) - Math.max(r.left, sr.left);
        if (vis > bv) { bv = vis; best = i; }
      });
      return best;
    }
    function sync(i) {
      if (i == null) i = idxNow();
      dots.forEach(function (x, k) { x.className = "cmdot" + (k === i ? " on" : ""); });
      bp.disabled = i <= 0; bn.disabled = i >= panels.length - 1;
    }
    function go(i) {
      i = Math.max(0, Math.min(panels.length - 1, i));
      try { panels[i].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); }
      catch (e) { sc.scrollLeft = 0; }
      sync(i);
    }
    bp.onclick = function () { go(idxNow() - 1); };
    bn.onclick = function () { go(idxNow() + 1); };
    dots.forEach(function (x) { x.onclick = function () { go(+x.getAttribute("data-i")); }; });
    var t = 0;
    sc.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(function () { sync(); }, 120); });
    sync(0);
  }
  function boot() {
    [].forEach.call(d.querySelectorAll("[data-comic]"), function (slot) { try { render(slot, slot.getAttribute("data-comic")); } catch (e) {} });
  }
  w.NursinComics = { render: render, boot: boot };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(window, document);
