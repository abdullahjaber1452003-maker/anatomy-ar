/* 🧰 Home tidy-up (Abdullah, Dec 22 2026): one animated «كل الأقسام والأدوات» tray instead of a
   long stack of cards, and the subjects become a compact horizontal strip.
   Pure enhancement: it only re-parents blocks INSIDE #trio-mob-root (so trio.js's delegated
   clicks keep working), never touches the lesson content, and re-applies itself after every
   re-render while remembering whether the tray was open. */
(function (w, d) {
  "use strict";
  var OPEN = false, PATH_OPEN = false;
  /* everything below the hero, gathered by what it is for - each group opens on tap */
  var GROUPS = [
    { k: "subs", e: "📚", t: "المواد والتقدّم", sel: [".trio-sechd", ".trio-subgrid", ".trio-allsubs"] },
    { k: "learn", e: "🧰", t: "أدوات وتعلّم", sel: [".trio-mob-actions", ".trio-mob-subacts", "#trio-weekly-card", ".trio-mob-trio"] },
    { k: "exam", e: "⚠️", t: "فخاخ وامتحانات", sel: [".trio-mob-trap"] }
  ];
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
      ".trio-subgrid .trio-sc{flex:0 0 168px!important;min-width:168px!important;scroll-snap-align:start}" +
      /* مسار اليوم: a slim progress strip, and the full path opens as its own page */
      ".hmpath{width:100%;display:flex;align-items:center;gap:10px;border:1px solid rgba(15,118,110,.18);background:#fff;border-radius:16px;padding:9px 11px;margin:12px 0;font-family:inherit;cursor:pointer;text-align:start;box-shadow:0 10px 22px -22px rgba(15,23,42,.5);-webkit-tap-highlight-color:transparent}" +
      ".hmpath .hmpg{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:800;color:#0f766e;background:#e2f0ed;position:relative}" +
      ".hmpath .hmpg i{position:absolute;inset:3px;border-radius:50%;background:#fff;display:grid;place-items:center;font-style:normal;font-size:11.5px;font-weight:800;color:#0f766e}" +
      ".hmpath .hmtx{flex:1;min-width:0}" +
      ".hmpath .hmtx b{display:block;font-size:13.5px;line-height:1.35}" +
      ".hmpath .hmtx small{display:block;color:#64748b;font-size:10.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".hmpath .hmgo{flex:none;font-size:11px;font-weight:800;color:#0f766e;background:#dcf5ef;border-radius:999px;padding:5px 10px}" +
      "body.hmpath-closed #path{display:none!important}" +
      "body.hmpath-open{overflow:hidden}" +
      "body.hmpath-open #path{position:fixed;inset:0;z-index:2147483200;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--hd,#f2fbf8);margin:0;padding:8px 14px calc(22px + env(safe-area-inset-bottom));box-sizing:border-box}" +
      ".hmpath-back{position:sticky;top:0;z-index:6;display:flex;align-items:center;gap:9px;padding:6px 0 10px;background:var(--hd,#f2fbf8)}" +
      ".hmpath-back .hmpath-x{width:34px;height:34px;flex:none;border-radius:11px;border:1px solid rgba(15,118,110,.22);background:#fff;font-family:inherit;font-size:17px;line-height:1;color:#0f766e;cursor:pointer}" +
      ".hmpath-back b{font-size:15px}" +
      ".hmpath-back .hmpg2{margin-inline-start:auto;font-size:11px;font-weight:800;color:#0f766e;background:#dcf5ef;border-radius:999px;padding:2px 9px}" +
      /* روشتة الإنقاذ المثبتة فوق */
      ".hmrx{border-radius:18px;padding:12px 13px;color:#fff;background:linear-gradient(150deg,#b45309,#92400e 55%,#7c2d12);box-shadow:0 16px 30px -22px rgba(180,83,9,.9);margin:12px 0}" +
      ".hmrx .hrxh{display:flex;align-items:center;gap:8px;font-weight:800;font-size:14px}" +
      ".hmrx .hrxtag{margin-inline-start:auto;font-size:9.5px;font-weight:800;background:rgba(255,255,255,.18);padding:2px 8px;border-radius:999px;white-space:nowrap}" +
      ".hmrx .hrxx{border:0;background:rgba(255,255,255,.16);color:#fff;width:26px;height:26px;border-radius:50%;font-family:inherit;font-size:13px;cursor:pointer;flex:none;line-height:1}" +
      ".hmrx .hrxt{margin:8px 0 0;font-size:12.5px;line-height:1.8;font-weight:600;white-space:pre-line;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer}" +
      ".hmrx.open .hrxt{-webkit-line-clamp:unset;display:block}" +
      ".hmrx .hrxf{display:flex;align-items:center;gap:8px;margin-top:9px}" +
      ".hmrx .hrxb{border:0;border-radius:999px;background:#fff;color:#92400e;font-family:inherit;font-weight:800;font-size:12px;padding:7px 13px;cursor:pointer}" +
      ".hmrx .hrxf small{font-size:10.5px;font-weight:700;opacity:.92}" +
      ".hmrx.said{background:linear-gradient(150deg,#0f766e,#115e59 60%,#0b3b3a);box-shadow:0 16px 30px -22px rgba(15,118,110,.9)}" +
      ".hmrx.said .hrxb{background:#99f6e4;color:#115e59}" +
      ".hmg{border-top:1px solid rgba(15,118,110,.12);padding:1px 0}" +
      ".hmg:first-of-type{border-top:0}" +
      ".hmg > summary{list-style:none;display:flex;align-items:center;gap:9px;padding:10px 4px;cursor:pointer;font-size:13px;font-weight:800;color:#0f172a;-webkit-tap-highlight-color:transparent}" +
      ".hmg > summary::-webkit-details-marker{display:none}" +
      ".hmg .hme{width:30px;height:30px;border-radius:10px;background:#dcf5ef;display:grid;place-items:center;font-size:16px;flex:none}" +
      ".hmg .hmtx2{flex:1;min-width:0}" +
      ".hmg .hmtx2 small{display:block;color:#64748b;font-size:10px;font-weight:600}" +
      ".hmg .hmch2{color:#0f766e;font-size:14px;transition:transform .3s}" +
      ".hmg[open] .hmch2{transform:rotate(180deg)}" +
      ".hmg .hmgb{display:grid;gap:8px;padding:0 2px 10px}" +
      ".hmg .hmgb > *{margin:0}" +
      "body.hm-pending #trio-mob-root{opacity:0}" +
      ".hmquick{display:flex;gap:7px;margin:10px 0 2px;flex-wrap:wrap}" +
      ".hmquick a{flex:1;min-width:0;text-align:center;text-decoration:none;font-size:12px;font-weight:800;color:#115e59;background:#fff;border:1px solid rgba(15,118,110,.18);border-radius:999px;padding:7px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      /* the tools row is already in #hmquick — hide the duplicate link inside the tray */
      ".hmtools{display:none!important}";
    (d.head || d.documentElement).appendChild(s);
  }
  function apply() {
    css();
    rxUI();
    var box = d.getElementById("trio-mob-root");
    if (!box) { done(); return; }
    quickUI();
    pathUI();
    levelUI();
    if (box.querySelector(".hmtray")) { toolsLink(box); syncSubsLink(); done(); return; }
    var groups = [];
    GROUPS.forEach(function (g) {
      var nodes = [];
      g.sel.forEach(function (sel) { var n = box.querySelector(sel); if (n && n.parentNode === box) nodes.push(n); });
      if (nodes.length) groups.push({ g: g, nodes: nodes });
    });
    var total = 0; groups.forEach(function (x) { total += x.nodes.length; });
    if (total < 3) { done(); return; }
    var wrap = d.createElement("section");
    wrap.className = "hmtray" + (OPEN ? " open" : "");
    var head = d.createElement("button");
    head.type = "button"; head.className = "hmhead"; head.setAttribute("aria-expanded", OPEN ? "true" : "false");
    head.innerHTML = '<span class="hmi" aria-hidden="true">🧰</span><span class="hmt">كل الأقسام والأدوات<small>مواد · أدوات تعلّم · فخاخ امتحان — افتح القسم يلي بدك ياه</small></span><span class="hmch" aria-hidden="true">⌄</span>';
    var body = d.createElement("div");
    body.className = "hmbody";
    groups[0].nodes[0].parentNode.insertBefore(wrap, groups[0].nodes[0]);
    wrap.appendChild(head);
    wrap.appendChild(body);
    groups.forEach(function (x) {
      var det = d.createElement("details");
      det.className = "hmg"; det.setAttribute("data-g", x.g.k);
      var sm = d.createElement("summary");
      sm.innerHTML = '<span class="hme" aria-hidden="true">' + x.g.e + '</span><span class="hmtx2"><b>' + x.g.t + '</b><small>' + x.nodes.length + ' أقسام</small></span><span class="hmch2" aria-hidden="true">⌄</span>';
      var bd = d.createElement("div");
      bd.className = "hmgb";
      x.nodes.forEach(function (n) { bd.appendChild(n); });
      det.appendChild(sm);
      det.appendChild(bd);
      body.appendChild(det);
    });
    head.addEventListener("click", function () {
      OPEN = !OPEN;
      wrap.className = "hmtray" + (OPEN ? " open" : "");
      head.setAttribute("aria-expanded", OPEN ? "true" : "false");
    });
    toolsLink(box);
    syncSubsLink();
    done();
  }
  function done() { d.body.classList.remove("hm-pending"); }
  /* the 3 stations above everything: level · tools · my memory */
  function quickUI() {
    var box = d.getElementById("trio-mob-root"); if (!box || d.getElementById("hmquick")) return;
    var motive = d.createElement("div");
    motive.className = "hmmotive";
    motive.style.cssText = "background:linear-gradient(135deg,#0f766e,#115e59);color:#fff;padding:12px 14px;border-radius:18px;font-size:12.5px;font-weight:700;margin:8px 0;box-shadow:0 8px 22px rgba(15,118,110,.28)";
    
    var done = 0, total = 16;
    try {
      var r = JSON.parse(w.localStorage.getItem("nursin:partq") || "{}");
      done = Object.keys(r).length;
    } catch (e) {}
    var pct = Math.min(100, Math.round((done / total) * 100));

    motive.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px"><span>📊 تقدّمك اليوم (' + done + '/' + total + ')</span><a href="plan.html" style="background:#99f6e4;color:#0f766e;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:800;text-decoration:none">الخطة ›</a></div>' +
      '<div style="width:100%;height:8px;background:rgba(255,255,255,.2);border-radius:999px;overflow:hidden"><div style="width:' + pct + '%;height:100%;background:#5eead4;border-radius:999px;transition:width .4s"></div></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:11px;opacity:.88"><span>أجزاء وكويزات المنجزة</span><span>' + pct + '%</span></div>';

    var row = d.createElement("div");
    row.className = "hmquick"; row.id = "hmquick";
    row.innerHTML = '<a href="tools.html">🧩 الأدوات</a><a href="comics.html">🎨 الكوميكس</a><a href="hifzi.html">🗺️ حفظي</a>';

    box.insertBefore(motive, box.firstChild);
    box.insertBefore(row, motive.nextSibling);
  }
  /* «كل الدورات» led to the courses page; the student expects all subjects - open the subjects group in place */
  function syncSubsLink() {
    var a = d.querySelector(".trio-sechd a");
    if (!a || a.getAttribute("data-hmall")) return;
    a.setAttribute("data-hmall", "1");
    a.textContent = "كل المواد ←";
    a.removeAttribute("href");
    a.setAttribute("role", "button");
    a.setAttribute("tabindex", "0");
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var all = d.querySelector(".trio-allsubs");
      var det = all && all.closest ? all.closest(".hmg") : null;
      if (det) det.open = true;
      var tr = d.querySelector(".hmtray"), hd = tr && tr.querySelector(".hmhead");
      if (hd && tr && tr.className.indexOf("open") < 0) hd.click();
      if (all) setTimeout(function () { try { all.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (x) { all.scrollIntoView(); } }, 140);
    });
  }
  /* a shortcut to the interactive-tools page as the first row of the tray */
  function toolsLink(box) {
    var body = box.querySelector(".hmtray .hmbody");
    if (!body || body.querySelector(".hmtools")) return;
    var a = d.createElement("a");
    a.className = "hmpath hmtools"; a.href = "tools.html";
    a.style.margin = "2px 0 4px";
    a.innerHTML = '<span class="hmpg" style="background:#e0f2fe"><i>🧩</i></span><span class="hmtx"><b>أدوات التعلّم التفاعلي</b><small>كل الأدوات بمكان واحد · أداة اليوم</small></span><span class="hmgo">افتح ‹</span>';
    body.insertBefore(a, body.firstChild);
  }
  function pathInfo(p) {
    var h = p.querySelector(".hzph"), rg = h && h.querySelector(".hzrg"), tx = h && h.querySelector(".tx");
    var pg = rg ? rg.textContent.replace(/\s+/g, " ").trim() : "";
    var sub = tx ? tx.textContent.replace(/\s+/g, " ").trim().replace(/^🧭\s*/, "").replace(/^مسار اليوم\s*/, "") : "";
    return { pg: pg || "🧭", sub: sub };
  }
  function pathUI() {
    var p = d.getElementById("path");
    if (!p) return;
    var info = pathInfo(p);
    var strip = d.getElementById("hmpath");
    if (!strip) {
      strip = d.createElement("button");
      strip.type = "button"; strip.id = "hmpath"; strip.className = "hmpath";
      strip.innerHTML = '<span class="hmpg"><i></i></span><span class="hmtx"><b>🧭 مسار اليوم</b><small></small></span><span class="hmgo">افتح ‹</span>';
      p.parentNode.insertBefore(strip, p);
      strip.addEventListener("click", function () { setPathOpen(true); });
    }
    var pgEl = strip.querySelector(".hmpg i");
    if (pgEl && pgEl.textContent !== info.pg) pgEl.textContent = info.pg;
    var ring = strip.querySelector(".hmpg"), m = /(\d+)\s*\/\s*(\d+)/.exec(info.pg);
    if (ring && m && +m[2] > 0) {
      var pct = Math.max(0, Math.min(100, Math.round(100 * (+m[1]) / (+m[2]))));
      ring.style.background = "conic-gradient(#14b8a6 0 " + pct + "%, #e2f0ed " + pct + "% 100%)";
    }
    var sm = strip.querySelector(".hmtx small");
    if (sm) sm.textContent = info.sub || "خطواتك اليومية: درس بعد درس";
    d.body.classList.toggle("hmpath-closed", !PATH_OPEN);
    d.body.classList.toggle("hmpath-open", PATH_OPEN);
    if (PATH_OPEN && !p.querySelector(".hmpath-back")) {
      var bar = d.createElement("div");
      bar.className = "hmpath-back";
      bar.innerHTML = '<button type="button" class="hmpath-x" aria-label="رجوع">‹</button><b>🧭 مسار اليوم</b><span class="hmpg2"></span>';
      p.insertBefore(bar, p.firstChild);
      bar.querySelector(".hmpath-x").addEventListener("click", function () { setPathOpen(false); });
    }
    var pg2 = p.querySelector(".hmpath-back .hmpg2");
    if (pg2) pg2.textContent = info.pg;
  }
  function setPathOpen(on) {
    PATH_OPEN = on;
    pathUI();
    if (on) { try { w.scrollTo(0, 0); } catch (e) {} }
  }

  /* 🎯 مستواك: one strip above the subjects, with the last placement result when there is one */
  function levelUI() {
    var box = d.getElementById("trio-mob-root");
    var sechd = box && (box.querySelector(".hmtray") || box.querySelector(".trio-mob-actions") || box.querySelector(".trio-sechd"));
    if (!sechd) return;
    var a = d.getElementById("hmlevel");
    if (!a) {
      a = d.createElement("a");
      a.id = "hmlevel"; a.className = "hmpath hmlevel"; a.href = "level.html";
      a.innerHTML = '<span class="hmpg" style="background:#fef3c7"><i>🎯</i></span><span class="hmtx"><b>اختبر مستواك</b><small></small></span><span class="hmgo">افتح ‹</span>';
      sechd.parentNode.insertBefore(a, sechd);
    }
    var sm = a.querySelector(".hmtx small");
    var saved = null;
    try { saved = JSON.parse(w.localStorage.getItem("nursin_level_v1") || "null"); } catch (e) {}

    var now = Date.now(), cooldownDays = 3;
    var lastAt = saved && saved.at ? saved.at : 0;
    var diffDays = Math.floor((now - lastAt) / 86400000);
    var ready = !saved || diffDays >= cooldownDays;

    if (sm) {
      if (saved && saved.overall != null) {
        if (ready) sm.textContent = "مستواك السابق " + saved.overall + "% · اختبر مستواك مجدداً بذكاء 🎯";
        else sm.textContent = "مستواك " + saved.overall + "% · التقييم القادم متاح خلال " + Math.max(1, cooldownDays - diffDays) + " أيام (بعد تقدم دراسي)";
      } else {
        sm.textContent = "اختبار تحديد المستوى الذكي · ٢٠ سؤال لتقييم جاهزيتك";
      }
    }
  }

  /* 🚑 روشتة الإنقاذ: the smart lab saves its plan in nursin_rx_v1; it is pinned above everything
     on the home until the student commits, dismisses it, or 3 days pass. */
  function rxUI() {
    var cc = d.getElementById("callcard");
    if (!cc || !cc.parentNode) return;
    var rx = null;
    try { rx = JSON.parse(w.localStorage.getItem("nursin_rx_v1") || "null"); } catch (e) {}
    var old = d.getElementById("hmrx");
    if (!rx || !rx.text || Date.now() - (+rx.at || 0) > 72 * 3600e3) { if (old) old.parentNode.removeChild(old); return; }
    var card = old;
    if (!card) {
      card = d.createElement("section");
      card.id = "hmrx"; card.className = "hmrx";
      card.innerHTML = '<div class="hrxh">🚑 روشتة إنقاذ اليوم<span class="hrxtag">من المختبر الذكي</span><button type="button" class="hrxx" aria-label="شيلها">✕</button></div>' +
        '<p class="hrxt"></p>' +
        '<div class="hrxf"><button type="button" class="hrxb"></button><small></small></div>';
      cc.parentNode.insertBefore(card, cc);
      card.querySelector(".hrxx").addEventListener("click", function () {
        try { w.localStorage.removeItem("nursin_rx_v1"); } catch (e) {}
        if (card.parentNode) card.parentNode.removeChild(card);
      });
      card.querySelector(".hrxt").addEventListener("click", function () { card.classList.toggle("open"); });
      card.querySelector(".hrxb").addEventListener("click", function () {
        var o = null; try { o = JSON.parse(w.localStorage.getItem("nursin_rx_v1") || "null"); } catch (e) {}
        if (!o) return;
        o.said = !o.said;
        try { w.localStorage.setItem("nursin_rx_v1", JSON.stringify(o)); } catch (e) {}
        rxUI();
      });
    }
    var open = card.classList.contains("open");
    card.className = "hmrx" + (rx.said ? " said" : "") + (open ? " open" : "");
    card.querySelector(".hrxt").textContent = String(rx.text).slice(0, 3000);
    card.querySelector(".hrxb").textContent = rx.said ? "✅ ملتزم فيها" : "التزمت فيها ✓";
    card.querySelector(".hrxf small").textContent = rx.said ? "برافو! خلّيها بالبال اليوم." : "اضغط لتثبيت التزامك";
  }

  function boot() {
    try { d.body.classList.add("hm-pending"); setTimeout(function () { d.body.classList.remove("hm-pending"); }, 4000); } catch (e) {}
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
