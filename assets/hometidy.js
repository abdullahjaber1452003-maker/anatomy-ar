/* 🧰 Home tidy-up (Abdullah, Dec 22 2026): one animated «كل الأقسام والأدوات» tray instead of a
   long stack of cards, and the subjects become a compact horizontal strip.
   Pure enhancement: it only re-parents blocks INSIDE #trio-mob-root (so trio.js's delegated
   clicks keep working), never touches the lesson content, and re-applies itself after every
   re-render while remembering whether the tray was open. */
(function (w, d) {
  "use strict";
  var OPEN = false;
  var SEL = [".trio-mob-actions", ".trio-mob-subacts", "#trio-weekly-card", ".trio-mob-trio", ".trio-mob-trap", ".trio-allsubs"];
  function css() {
    if (d.getElementById("hmtcss")) return;
    var s = d.createElement("style"); s.id = "hmtcss";
    s.textContent =
      ".hmtray{margin:12px 0 4px;border-radius:18px;border:1px solid rgba(15,118,110,.16);background:#fff;overflow:hidden;box-shadow:0 10px 22px -22px rgba(15,23,42,.5)}" +
      ".hmtray .hmhead{width:100%;display:flex;align-items:center;gap:9px;border:0;background:#fff;font-family:inherit;padding:11px 12px;cursor:pointer;font-size:13.5px;font-weight:800;color:#0f172a;text-align:start;-webkit-tap-highlight-color:transparent}" +
      ".hmtray .hmi{width:34px;height:34px;border-radius:11px;background:#dcf5ef;display:grid;place-items:center;font-size:18px;flex:none}" +
      ".hmtray .hmt{flex:1;min-width:0}" +
      ".hmtray .hmt small{display:block;color:#64748b;font-size:10.5px;font-weight:600;line-height:1.5}" +
      ".hmtray .hmch{margin-inline-start:auto;color:#0f766e;font-size:16px;transition:transform .35s;flex:none}" +
      ".hmtray.open .hmch{transform:rotate(180deg)}" +
      ".hmtray .hmbody{max-height:0;overflow:hidden;transition:max-height .5s cubic-bezier(.2,.8,.2,1);padding:0 10px}" +
      ".hmtray.open .hmbody{max-height:3200px;padding:0 10px 10px}" +
      ".hmtray .hmbody > *{margin-top:9px}" +
      /* the subjects: one compact horizontal strip instead of two rows of big cards */
      ".trio-subgrid{display:flex!important;grid-template-columns:none!important;overflow-x:auto!important;gap:8px!important;padding-bottom:4px;scrollbar-width:none;scroll-snap-type:x proximity}" +
      ".trio-subgrid::-webkit-scrollbar{display:none}" +
      ".trio-subgrid .trio-sc{flex:0 0 168px!important;min-width:168px!important;scroll-snap-align:start}";
    (d.head || d.documentElement).appendChild(s);
  }
  function apply() {
    var box = d.getElementById("trio-mob-root");
    if (!box) return;
    css();
    if (box.querySelector(".hmtray")) return;
    var nodes = [];
    SEL.forEach(function (sel) { var n = box.querySelector(sel); if (n && n.parentNode === box) nodes.push(n); });
    if (nodes.length < 3) return;
    var wrap = d.createElement("section");
    wrap.className = "hmtray" + (OPEN ? " open" : "");
    var head = d.createElement("button");
    head.type = "button"; head.className = "hmhead"; head.setAttribute("aria-expanded", OPEN ? "true" : "false");
    head.innerHTML = '<span class="hmi" aria-hidden="true">🧰</span><span class="hmt">كل الأقسام والأدوات<small>دورة الأسبوع · المختبر الذكي · المواد · اسأل الأساتذة · فخاخ · وأكتر</small></span><span class="hmch" aria-hidden="true">⌄</span>';
    var body = d.createElement("div");
    body.className = "hmbody";
    /* keep the compact subjects strip above the tray */
    var anchor = box.querySelector(".trio-subgrid");
    if (anchor && anchor.parentNode === box) anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    else nodes[0].parentNode.insertBefore(wrap, nodes[0]);
    wrap.appendChild(head);
    wrap.appendChild(body);
    nodes.forEach(function (n) { body.appendChild(n); });
    head.addEventListener("click", function () {
      OPEN = !OPEN;
      wrap.className = "hmtray" + (OPEN ? " open" : "");
      head.setAttribute("aria-expanded", OPEN ? "true" : "false");
    });
  }
  function boot() {
    var tries = 0;
    (function seek() {
      var box = d.getElementById("trio-mob-root");
      if (!box) { if (++tries < 80) setTimeout(seek, 250); return; }
      apply();
      if (!w.MutationObserver) return;
      var t = 0;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(apply, 160);
      }).observe(box, { childList: true });
    })();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(window, document);
