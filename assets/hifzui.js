/* 🧭 «حفظي» بثلاث شحطات (Abdullah, Dec 22 2026): the long retention page becomes 3 tabs -
   📌 راجع (due + weekly + weak) · 🗺️ خريطتي (where you are + the map) · 🎨 حِيَل ورسومات (common
   mistakes + diagrams + memory tricks). It only re-parents the existing sections into 3 groups
   (ids stay the same, so hifz.js / weak.js / diagrams.js / extra.js keep filling them) and shows
   one group at a time; with the script off the page is exactly as before. */
(function (w, d) {
  "use strict";
  var main = d.getElementById("main") || d.querySelector("main");
  if (!main || d.querySelector(".hf-tabs")) return;
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  var GROUPS = [
    { k: "rev", e: "📌", n: T("راجع", "Réviser"), ids: ["due", "wexhifz", "weak"] },
    { k: "map", e: "🗺️", n: T("خريطتي", "Ma carte"), ids: ["cover", "rosm", "rsum", "rleg", "rmap"] },
    { k: "art", e: "🎨", n: T("حِيَل ورسومات", "Astuces & schémas"), ids: ["cmist", "ndggal", "tricks"] }
  ];
  function css() {
    if (d.getElementById("hfcss")) return;
    var s = d.createElement("style"); s.id = "hfcss";
    s.textContent =
      ".hf-tabs{position:sticky;z-index:40;display:flex;gap:6px;padding:8px 0 9px;margin:0 0 10px;background:linear-gradient(180deg,var(--hd,#f2fbf8) 72%,rgba(242,251,248,0))}" +
      "body.ui .hf-tabs{background:linear-gradient(180deg,var(--hzglass,rgba(247,251,250,.95)) 72%,rgba(247,251,250,0))}" +
      ".hf-tab{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;font-family:inherit;font-size:12px;font-weight:800;line-height:1.2;color:#115e59;background:#fff;border:1px solid rgba(15,118,110,.18);border-radius:14px;padding:7px 4px 6px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
      ".hf-tab i{font-style:normal;font-size:17px;line-height:1}" +
      ".hf-tab.on{background:linear-gradient(150deg,#0f766e,#115e59);color:#fff;border-color:transparent;box-shadow:0 8px 18px -10px rgba(15,118,110,.9)}" +
      ".hf-g{min-width:0}" +
      ".hf-g[hidden]{display:none!important}";
    (d.head || d.documentElement).appendChild(s);
  }
  css();
  var groups = [];
  GROUPS.forEach(function (g, gi) {
    var box = d.createElement("div");
    box.className = "hf-g"; box.setAttribute("data-g", g.k);
    var nodes = [];
    g.ids.forEach(function (id) { var n = d.getElementById(id); if (n && n.parentNode === main) nodes.push(n); });
    if (!nodes.length) return;
    main.insertBefore(box, nodes[0]);
    nodes.forEach(function (n) { box.appendChild(n); });
    box.hidden = gi !== 0;
    groups.push({ g: g, box: box });
  });
  if (groups.length < 2) return;
  var bar = d.createElement("div");
  bar.className = "hf-tabs"; bar.setAttribute("role", "tablist");
  bar.innerHTML = groups.map(function (x, i) {
    return '<button type="button" class="hf-tab' + (i ? "" : " on") + '" role="tab" aria-selected="' + (i ? "false" : "true") + '" data-g="' + x.g.k + '"><i aria-hidden="true">' + x.g.e + "</i>" + x.g.n + "</button>";
  }).join("");
  main.insertBefore(bar, groups[0].box);
  var off = 0;
  try { var tb = d.querySelector(".topbar"); if (tb) { var cs = getComputedStyle(tb); if (cs.position === "sticky" || cs.position === "fixed") off = Math.round(tb.getBoundingClientRect().height); } } catch (e) {}
  bar.style.top = off + "px";
  bar.onclick = function (e) {
    var b = e.target.closest && e.target.closest("[data-g]");
    if (!b) return;
    var k = b.getAttribute("data-g");
    groups.forEach(function (x) { x.box.hidden = x.g.k !== k; });
    [].forEach.call(bar.querySelectorAll(".hf-tab"), function (t) {
      var on = t.getAttribute("data-g") === k;
      t.className = "hf-tab" + (on ? " on" : "");
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    try { w.scrollTo(0, 0); } catch (x) {}
  };
  w.NursinHifzUI = { groups: groups.map(function (x) { return x.g.k; }) };
})(window, document);
