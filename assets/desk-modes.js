/* 💻 Desktop & iMac Visual Study Modes (assets/desk-modes.js)
   Active ONLY on wide screens (>= 1024 px). Zero changes to phone/tablet layouts.
   Loads assets/desk-studio.css and delivers the 3 visual experiences:
   1. 🏥 Ward Command Center on index.html (floating 25:00 timer pill + 2x2 colorful SVG-ring department cards + Vital-Signs SVG waveform case card).
   2. 🖥️ Split-Screen Clinical Studio on lesson pages (Quiz Card + Osman Tutor Card beside styled lesson cards + Visual Mind-Map toggle).
   3. 🌙 Dark Glass OLED toggle + 🎙️ Waveform Podcast Bar.
   ES5 compatible. */
(function (w, d) {
  "use strict";
  if (w.NursinDeskModes) return;

  var MODE_K = "nursin_dkmode_v2";
  var NOTE_K = "nursin_dknote_v1";
  var POD_K = "nursin_dkpod_v1";
  var DKQ = "(min-width:1024px)";

  function wide() {
    try { return !!(w.matchMedia && w.matchMedia(DKQ).matches); } catch (e) { return false; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lsGet(k, def) {
    try { var v = JSON.parse(w.localStorage.getItem(k) || "null"); return v != null ? v : def; } catch (e) { return def; }
  }
  function lsSet(k, v) {
    try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function pageName() {
    try { return (location.pathname.split("/").pop() || "index.html").toLowerCase() || "index.html"; } catch (e) { return "index.html"; }
  }

  function injectCss() {
    if (d.getElementById("dkm-studio-css")) return;
    var lk = d.createElement("link");
    lk.id = "dkm-studio-css";
    lk.rel = "stylesheet";
    lk.href = "assets/desk-studio.css?v=20261206a";
    (d.head || d.documentElement).appendChild(lk);
  }

  function ensureScript(src, readyCheck, cb) {
    if (readyCheck()) { cb(); return; }
    var sc = d.createElement("script");
    sc.src = src;
    sc.onload = function () { cb(); };
    sc.onerror = function () { cb(); };
    (d.head || d.body || d.documentElement).appendChild(sc);
  }

  /* ---------------- 1. Sidebar Switcher ---------------- */
  function addSidebarControls() {
    var side = d.querySelector("aside.hzside");
    if (!side || side.querySelector(".dkm-bar")) return;
    var ft = side.querySelector(".dkft");
    var box = d.createElement("div");
    box.className = "dkm-bar";
    var isNight = d.documentElement.getAttribute("data-theme") === "night";
    var podOn = !!lsGet(POD_K, false);
    box.innerHTML =
      '<button type="button" class="dkm-pill' + (isNight ? " on" : "") + '" data-dkm="night">' + (isNight ? "☀️ نهاري" : "🌙 ليلي") + "</button>" +
      '<button type="button" class="dkm-pill' + (podOn ? " on" : "") + '" data-dkm="pod">🎙️ بودكاست</button>' +
      '<button type="button" class="dkm-pill" data-dkm="slides">🎞️ سلايدات</button>';
    box.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-dkm]");
      if (!b) return;
      var k = b.getAttribute("data-dkm");
      if (k === "night") {
        var cur = d.documentElement.getAttribute("data-theme") === "night" ? "classic" : "night";
        if (w.NursinTheme && w.NursinTheme.set) w.NursinTheme.set(cur);
        b.classList.toggle("on", cur === "night");
        b.textContent = cur === "night" ? "☀️ نهاري" : "🌙 ليلي";
      } else if (k === "pod") {
        var next = !lsGet(POD_K, false);
        lsSet(POD_K, next);
        b.classList.toggle("on", next);
        togglePodBar(next);
      } else if (k === "slides") {
        openSlidesSmart();
      }
    });
    var br = side.querySelector(".dkbr");
    if (br && br.nextSibling) side.insertBefore(box, br.nextSibling);
    else if (ft) side.insertBefore(box, ft);
    else side.appendChild(box);
  }

  function openSlidesSmart() {
    ensureScript("assets/slides.js?v=20261206a", function () { return !!w.NursinSlides; }, function () {
      if (!w.NursinSlides) return;
      var firstOpen = d.querySelector("details.topic[open]") || d.querySelector("details.topic");
      if (firstOpen) {
        var sb = firstOpen.querySelector(".nsl-btn");
        if (sb) { sb.click(); return; }
        var bd = firstOpen.querySelector(".tbody") || firstOpen;
        var sum = firstOpen.querySelector("summary");
        w.NursinSlides.open({
          title: (sum && sum.textContent ? sum.textContent.replace(/\s+/g, " ").trim() : d.title),
          subTitle: d.title,
          body: bd,
          lid: firstOpen.getAttribute("data-lid") || ""
        });
        return;
      }
      if (w.NursinSlides.pick) w.NursinSlides.pick();
      else w.NursinSlides.open(null);
    });
  }

  /* ---------------- 2. Image 2: Ward Command Center on index.html ---------------- */
  function subjectStats(subKey) {
    var L = w.NursinLessons;
    if (!L || !L.parts) return { pct: 0, done: 0, tot: 0 };
    var rm = L.readMap ? L.readMap() : {};
    var ps = L.parts.filter(function (x) { return x.s === subKey; });
    if (!ps.length) return { pct: 0, done: 0, tot: 0 };
    var done = 0;
    for (var i = 0; i < ps.length; i++) if (L.isRead(ps[i], rm)) done++;
    return { pct: Math.round((done / ps.length) * 100), done: done, tot: ps.length };
  }

  function ringSvg(pct, color) {
    var r = 30, c = 2 * Math.PI * r;
    var off = c - (Math.max(4, pct) / 100) * c;
    return '<svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">' +
      '<circle cx="36" cy="36" r="' + r + '" fill="none" stroke="rgba(15,23,42,0.08)" stroke-width="6"/>' +
      '<circle cx="36" cy="36" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      "</svg>";
  }

  function mountWardCenter() {
    if (pageName() !== "index.html" || !wide()) return;
    var main = d.querySelector("main#main");
    var hz = d.getElementById("hz");
    if (!main || !hz || d.getElementById("dkw-shell")) return;

    var wbox = d.createElement("section");
    wbox.id = "dkw-shell";
    wbox.className = "dkw-shell";
    wbox.setAttribute("aria-label", "لوحة قيادة المستشفى");

    var sec = 25 * 60, timerId = null, isBreak = false;
    function fmt(s) {
      var m = Math.floor(s / 60), r = s % 60;
      return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
    }

    var pool = (w.LINKQ && w.LINKQ.length ? w.LINKQ : (w.QUIZ || []).slice(0, 40));
    var cIdx = pool.length ? Math.floor(Math.random() * pool.length) : -1;

    function renderCaseHtml() {
      if (cIdx < 0 || !pool[cIdx]) return '<p class="small">افتح أي درس لتبدأ التحدي السريع.</p>';
      var q = pool[cIdx];
      return '<p class="small" style="font-weight:700;line-height:1.5;margin:0 0 6px">' + esc(q.q) + "</p>" +
        (q.o || []).slice(0, 3).map(function (opt, idx) {
          return '<button type="button" class="dkw-copt" data-dkwc="' + idx + '">' + esc(opt) + "</button>";
        }).join("") +
        '<p class="small" id="dkw-cfb" style="margin:6px 0 0"></p>';
    }

    var depts = [
      { href: "cardio.html", icon: "🫀", title: "قسم القلب", sub: "Cardiologie", key: "cardio", cls: "c-blue", col: "#2563eb" },
      { href: "neuro.html", icon: "🧠", title: "قسم الأعصاب", sub: "Neurologie", key: "neuro", cls: "c-mint", col: "#0d9488" },
      { href: "hemato.html", icon: "🩸", title: "أمراض الدم", sub: "Hématologie", key: "hemato", cls: "c-rose", col: "#e11d48" },
      { href: "rea.html", icon: "🚑", title: "قسم الإنعاش", sub: "Réanimation", key: "rea", cls: "c-amber", col: "#d97706" }
    ];

    wbox.innerHTML =
      '<div class="dkw-top">' +
        '<div class="dkw-brand"><h2>🏥 لوحة قيادة المستشفى</h2><small>اختر القسم وابدأ جلسة تركيز سريعة</small></div>' +
        '<div class="dkw-timer-pill">' +
          '<div><small style="display:block;font-size:11px;opacity:.7;font-weight:700" id="dkw-mode-lbl">⏱️ مؤقّت التركيز</small><div class="dkw-tm-num" id="dkw-tm">' + fmt(sec) + '</div></div>' +
          '<button type="button" class="dkw-play-ring" id="dkw-start" aria-label="ابدأ المؤقت">▶</button>' +
          '<button type="button" class="btn sm" id="dkw-rst">25د</button>' +
          '<button type="button" class="btn sm" id="dkw-brk">☕ 5د</button>' +
        "</div>" +
      "</div>" +
      '<div class="dkw-grid">' +
        '<div class="dkw-depts">' +
          depts.map(function (dp) {
            var st = subjectStats(dp.key);
            return '<a class="dkw-dept ' + dp.cls + '" href="' + dp.href + '">' +
              '<div class="dkw-ring">' + ringSvg(st.pct, dp.col) + "<span>" + dp.icon + "</span></div>" +
              '<div class="dkw-dinfo"><b>' + dp.title + "</b><small>" + dp.sub + " · " + st.done + "/" + st.tot + " جزء</small>" +
              '<div class="dkw-bar"><i style="width:' + Math.max(4, st.pct) + "%;background:" + dp.col + '"></i></div></div></a>';
          }).join("") +
        "</div>" +
        '<div class="dkw-vitals">' +
          '<div class="dkw-vhd"><span>🩺 حالة سريرية عالطاير</span><button type="button" class="btn sm" id="dkw-nextc">↻ جديدة</button></div>' +
          '<div class="dkw-vrow"><span class="small"><b>HR</b> 104 bpm</span><svg width="110" height="22" viewBox="0 0 110 22"><path d="M0 12 L18 12 L24 4 L30 19 L36 12 L58 12 L64 3 L70 19 L76 12 L110 12" fill="none" stroke="#ef4444" stroke-width="2"/></svg><span class="dkw-vbadge warn">Warning</span></div>' +
          '<div class="dkw-vrow"><span class="small"><b>BP</b> 118/76</span><svg width="110" height="22" viewBox="0 0 110 22"><path d="M0 14 Q18 6, 36 13 T72 11 T110 12" fill="none" stroke="#2563eb" stroke-width="2"/></svg><span class="dkw-vbadge ok">Normal</span></div>' +
          '<div class="dkw-vrow"><span class="small"><b>SpO₂</b> 98%</span><svg width="110" height="22" viewBox="0 0 110 22"><path d="M0 15 Q20 8, 40 14 T80 10 T110 13" fill="none" stroke="#16a34a" stroke-width="2"/></svg><span class="dkw-vbadge ok">Normal</span></div>' +
          '<div id="dkw-cbox">' + renderCaseHtml() + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="dkw-strat" aria-label="استراتيجيات المذاكرة والامتحان">' +
        '<a class="dkw-stcard" href="learn.html"><span>🧠</span><div><b>الاستدعاء النشط</b><small>اقرأ فقرة واختبر حالك فوراً</small></div></a>' +
        '<a class="dkw-stcard" href="quiz.html?t=review"><span>🔁</span><div><b>التكرار المتباعد</b><small>راجع الأسئلة المستحقّة اليوم</small></div></a>' +
        '<a class="dkw-stcard" href="midterm.html"><span>🎯</span><div><b>فخاخ الامتحان + 25/5</b><small>تدرّب على أسئلة الـ LT الصعبة</small></div></a>' +
        '<button type="button" class="dkw-stcard" id="dkw-st-slides"><span>🎞️</span><div><b>سلايدات &amp; الورقة البيضا</b><small>حوّل أي درس لسلايدات PDF</small></div></button>' +
      "</div>";

    main.insertBefore(wbox, hz);

    var tmEl = d.getElementById("dkw-tm"), stBtn = d.getElementById("dkw-start"), lbl = d.getElementById("dkw-mode-lbl");
    function tick() {
      if (sec <= 0) {
        clearInterval(timerId); timerId = null; stBtn.textContent = "▶";
        try { if (w.Notification && Notification.permission === "granted") new Notification("nursin.store", { body: isBreak ? "انتهت الاستراحة! يلا نكمل 💪" : "برافو! خلصت 25 دقيقة تركيز 🎉" }); } catch (e) {}
        return;
      }
      sec--; tmEl.textContent = fmt(sec);
    }
    stBtn.addEventListener("click", function () {
      if (timerId) { clearInterval(timerId); timerId = null; stBtn.textContent = "▶"; }
      else { timerId = setInterval(tick, 1000); stBtn.textContent = "⏸"; }
    });
    d.getElementById("dkw-rst").addEventListener("click", function () {
      clearInterval(timerId); timerId = null; isBreak = false; sec = 25 * 60;
      lbl.textContent = "⏱️ مؤقّت التركيز"; tmEl.textContent = fmt(sec); stBtn.textContent = "▶";
    });
    d.getElementById("dkw-brk").addEventListener("click", function () {
      clearInterval(timerId); timerId = null; isBreak = true; sec = 5 * 60;
      lbl.textContent = "☕ استراحة"; tmEl.textContent = fmt(sec); stBtn.textContent = "▶";
    });

    var cbox = d.getElementById("dkw-cbox");
    cbox.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-dkwc]");
      if (!b || cIdx < 0) return;
      var q = pool[cIdx], pick = +b.getAttribute("data-dkwc");
      var btns = cbox.querySelectorAll("[data-dkwc]");
      for (var i = 0; i < btns.length; i++) {
        btns[i].disabled = true;
        if (i === q.a) btns[i].classList.add("ok");
        else if (i === pick) btns[i].classList.add("bad");
      }
      var fb = d.getElementById("dkw-cfb");
      if (fb) fb.textContent = (pick === q.a ? "✅ صح! " : "❌ ") + (q.x || "");
    });
    d.getElementById("dkw-nextc").addEventListener("click", function () {
      if (!pool.length) return;
      cIdx = (cIdx + 1) % pool.length;
      cbox.innerHTML = renderCaseHtml();
    });
    var stSl = d.getElementById("dkw-st-slides");
    if (stSl) stSl.addEventListener("click", function () { openSlidesSmart(); });
  }

  /* ---------------- 3. Image 1 & 3: Split-Screen Studio + Visual Mind-Map on Lesson Pages ---------------- */
  function attachMindMapButtons() {
    if (!wide()) return;
    var dets = d.querySelectorAll("details.topic");
    for (var i = 0; i < dets.length; i++) {
      var det = dets[i];
      if (det.getAttribute("data-dkmm") || det.getAttribute("data-learnskip")) continue;
      det.setAttribute("data-dkmm", "1");
      var body = det.querySelector(".tbody") || det;
      var slBtn = body.querySelector(".nsl-btn");
      if (!slBtn) continue;
      var mmBtn = d.createElement("button");
      mmBtn.type = "button";
      mmBtn.className = "nsl-btn";
      mmBtn.style.marginInlineStart = "6px";
      mmBtn.textContent = "🗺️ خريطة ذهنية للدرس";
      (function (btn, dEl, bEl) {
        btn.addEventListener("click", function () {
          var existing = bEl.querySelector(".dkmm-wrap");
          if (existing) { existing.remove(); btn.textContent = "🗺️ خريطة ذهنية للدرس"; return; }
          var title = String((dEl.querySelector("summary") && dEl.querySelector("summary").textContent) || "الدرس").replace(/\s+/g, " ").trim();
          var heads = bEl.querySelectorAll("h2,h3,h4,.qlab");
          var nodes = [];
          for (var h = 0; h < heads.length && nodes.length < 6; h++) {
            var ht = String(heads[h].textContent || "").trim();
            var nx = heads[h].nextElementSibling;
            var nt = nx ? String(nx.textContent || "").replace(/\s+/g, " ").trim().slice(0, 140) : "";
            if (ht) nodes.push({ t: ht, b: nt || "اضغط لإظهار أو إخفاء التفاصيل للمراجعة" });
          }
          if (!nodes.length) nodes.push({ t: "النقاط الأساسية", b: String(bEl.textContent || "").replace(/\s+/g, " ").trim().slice(0, 180) });
          var wrap = d.createElement("div");
          wrap.className = "dkmm-wrap";
          wrap.innerHTML = '<div class="dkmm-center">🗺️ ' + esc(title.slice(0, 70)) + '</div><div class="dkmm-branches">' +
            nodes.map(function (nd) { return '<div class="dkmm-node" title="اضغط للتغطية/الكشف"><b>' + esc(nd.t) + "</b><p>" + esc(nd.b) + "</p></div>"; }).join("") +
            "</div>";
          wrap.addEventListener("click", function (ev) {
            var card = ev.target.closest && ev.target.closest(".dkmm-node");
            if (card) card.classList.toggle("blur");
          });
          bEl.insertBefore(wrap, btn.nextSibling);
          btn.textContent = "✕ إخفاء الخريطة";
        });
      })(mmBtn, det, body);
      slBtn.parentNode.insertBefore(mmBtn, slBtn.nextSibling);
    }
  }

  function enhanceLessonStudio() {
    if (!wide()) return;
    var main = d.querySelector("main#main.dkles");
    var dkOut = main && main.querySelector("nav.dkout");
    if (!main || !dkOut || dkOut.getAttribute("data-studio")) return;
    dkOut.setAttribute("data-studio", "1");
    main.classList.add("dkstudio");

    var origList = dkOut.innerHTML;
    var tab = lsGet(MODE_K, "studio");

    var bar = d.createElement("div");
    bar.className = "dks-pillbar";
    bar.innerHTML =
      '<button type="button" class="dks-tab' + (tab === "studio" ? " on" : "") + '" data-dkst="studio">⚡ الاستوديو</button>' +
      '<button type="button" class="dks-tab' + (tab === "list" ? " on" : "") + '" data-dkst="list">📑 الفهرس</button>' +
      '<button type="button" class="dks-tab' + (tab === "note" ? " on" : "") + '" data-dkst="note">📝 ملاحظة</button>';

    var body = d.createElement("div");
    body.style.display = "flex";
    body.style.flexDirection = "column";
    body.style.gap = "14px";

    dkOut.innerHTML = "";
    dkOut.appendChild(bar);
    dkOut.appendChild(body);

    function currentTopicId() {
      var openDet = main.querySelector("details.topic[open][id]") || main.querySelector("details.topic[id]");
      if (!openDet) return "";
      var pg = pageName().replace(/\.html$/, "");
      var keyMap = { preventive: "prev", community: "comm" };
      var sub = keyMap[pg] || pg;
      return sub + ":" + openDet.id.replace(/-p\d+$/, "");
    }

    function renderStudio() {
      var ts = bar.querySelectorAll(".dks-tab");
      for (var i = 0; i < ts.length; i++) ts[i].classList.toggle("on", ts[i].getAttribute("data-dkst") === tab);
      if (tab === "list") {
        body.innerHTML = '<div class="dks-gcard">' + origList + "</div>";
      } else if (tab === "studio") {
        var lid = currentTopicId(), pts = lid.split(":");
        var qs = (w.QUIZ || []).filter(function (q) {
          return q && (pts[1] ? (q.t === pts[0] && q.l === pts[1]) : q.t === pts[0]);
        });
        if (!qs.length) qs = (w.QUIZ || []).filter(function (q) { return q && q.t === pts[0]; });
        var qCard = '<div class="dks-gcard"><p class="small" style="font-weight:800;margin:0 0 6px;color:#0f766e">⚡ اختبار فوري على الدرس</p>';
        var q = null;
        if (qs.length) {
          q = qs[Math.floor(Math.random() * qs.length)];
          qCard += '<p class="dks-q">' + esc(q.q) + "</p>" +
            (q.o || []).map(function (opt, idx) {
              return '<button type="button" class="dks-opt" data-dksq="' + idx + '"><span>' + "abcd".charAt(idx) + ".</span><span>" + esc(opt) + "</span></button>";
            }).join("") +
            '<p class="small" id="dks-qfb"></p>' +
            '<p style="margin:8px 0 0"><button type="button" class="btn sm pri" id="dks-nextq">سؤال تاني ←</button></p>';
        } else {
          qCard += '<p class="small">افتح أي درس أو اضغط لتجربة سؤال من المادة.</p>';
        }
        qCard += "</div>";

        var tr = (w.TRICKS && lid && w.TRICKS[lid] && w.TRICKS[lid][0]) ? w.TRICKS[lid][0] : null;
        var tutorMsg = tr ? ("💡 " + tr.t + ": " + tr.m) : "أهلاً! اقرأ الفقرة وجاوب على السؤال فوق، وإذا استصعبت شي اسألني فوراً.";
        var tutorCard = '<div class="dks-gcard"><div class="dks-tutor">' +
          '<img src="assets/avatars/a01.webp" alt="الأستاذ عثمان">' +
          '<div class="dks-bubble"><b style="display:block;margin-bottom:3px">👨‍🏫 الأستاذ عثمان</b>' + esc(tutorMsg) + "</div>" +
          '</div><p style="margin:10px 0 0;display:flex;gap:6px"><a class="btn sm" href="tutor.html">💬 اسأل عثمان</a><button type="button" class="btn sm" id="dks-opensl">🎞️ سلايدات & PDF</button></p></div>';

        body.innerHTML = qCard + tutorCard;
        body.onclick = function (ev) {
          var ob = ev.target.closest && ev.target.closest("[data-dksq]");
          if (ob && q) {
            var pk = +ob.getAttribute("data-dksq");
            var bs = body.querySelectorAll("[data-dksq]");
            for (var j = 0; j < bs.length; j++) {
              bs[j].disabled = true;
              if (j === q.a) bs[j].classList.add("ok");
              else if (j === pk) bs[j].classList.add("bad");
            }
            var fb = d.getElementById("dks-qfb");
            if (fb) fb.textContent = (pk === q.a ? "✅ صح! " : "❌ ") + (q.x || "");
            return;
          }
          if (ev.target && ev.target.id === "dks-nextq") renderStudio();
          if (ev.target && ev.target.id === "dks-opensl") {
            var firstOpen = main.querySelector("details.topic[open]") || main.querySelector("details.topic");
            var sb = firstOpen && firstOpen.querySelector(".nsl-btn");
            if (sb) sb.click();
          }
        };
      } else if (tab === "note") {
        var nk = NOTE_K + ":" + pageName();
        var saved = "";
        try { saved = w.localStorage.getItem(nk) || ""; } catch (e) {}
        body.innerHTML = '<div class="dks-gcard"><p class="small" style="margin:0 0 8px;font-weight:800">📝 ملاحظاتك السريعة لهالمادة (بتنحفظ تلقائياً):</p>' +
          '<textarea class="dks-ta" id="dks-ta" placeholder="اكتب ملاحظة، رقم، أو تذكير...">' + esc(saved) + "</textarea></div>";
        var ta = d.getElementById("dks-ta");
        if (ta) ta.addEventListener("input", function () {
          try { w.localStorage.setItem(nk, ta.value); } catch (e) {}
        });
      }
    }

    bar.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-dkst]");
      if (!b) return;
      tab = b.getAttribute("data-dkst");
      lsSet(MODE_K, tab);
      renderStudio();
    });
    renderStudio();
  }

  /* ---------------- 4. Image 3: Persistent Waveform Podcast Bar ---------------- */
  var podAudio = null;
  function togglePodBar(show) {
    var old = d.getElementById("dkpod");
    if (!show) {
      if (podAudio) { try { podAudio.pause(); } catch (e) {} }
      if (old) old.remove();
      d.body.classList.remove("dkpod-on");
      return;
    }
    if (old || !wide()) return;
    ensureScript("assets/podcast-data.js?v=20261206a", function () { return !!(w.NPODCAST && w.NPODCAST.length); }, function () {
      if (!lsGet(POD_K, false) || d.getElementById("dkpod")) return;
      var eps = (w.NPODCAST && w.NPODCAST.length) ? w.NPODCAST : [
        { title: "الفرق بين الذبحة (Angor) والجلطة القلبية (Infarctus)", audio: "assets/podcasts/ep01.mp3", e: "🫀" },
        { title: "مقياس غلاسكو (Glasgow) بـ ٣ دقايق", audio: "assets/podcasts/ep02.mp3", e: "🧠" },
        { title: "قاعدة الـ ABG السريعة", audio: "assets/podcasts/ep03.mp3", e: "🚑" }
      ];
      var bar = d.createElement("div");
      bar.id = "dkpod";
      bar.className = "dkpod";
      var ei = 0, spd = 1;
      var waves = "";
      for (var i = 0; i < 20; i++) {
        var ht = 6 + ((i * 7) % 14);
        waves += '<i style="height:' + ht + 'px"></i>';
      }
      var opts = eps.map(function (ep, idx) {
        return '<option value="' + idx + '">' + esc((ep.e ? ep.e + " " : "") + (ep.title || "حلقة " + (idx + 1))) + "</option>";
      }).join("");
      bar.innerHTML =
        '<button type="button" id="dkp-prev" aria-label="الحلقة السابقة">⏮</button>' +
        '<button type="button" id="dkp-play">▶ تشغيل</button>' +
        '<select id="dkp-sel" aria-label="اختر حلقة البودكاست">' + opts + "</select>" +
        '<div class="dkpod-wave" aria-hidden="true">' + waves + "</div>" +
        '<button type="button" id="dkp-spd">1x</button>' +
        '<button type="button" id="dkp-next" aria-label="الحلقة التالية">⏭</button>' +
        '<button type="button" id="dkp-x" aria-label="إغلاق">✕</button>';
      d.body.appendChild(bar);
      d.body.classList.add("dkpod-on");

      podAudio = new Audio(eps[0].audio || "");
      podAudio.preload = "metadata";
      var pb = d.getElementById("dkp-play"), sel = d.getElementById("dkp-sel");
      function setPlayingUI(on) {
        pb.textContent = on ? "⏸️ إيقاف" : "▶ تشغيل";
        bar.classList.toggle("playing", !!on);
      }
      function loadAndPlay(nextIdx, autoPlay) {
        ei = (nextIdx + eps.length) % eps.length;
        if (sel) sel.value = String(ei);
        podAudio.src = eps[ei].audio || "";
        podAudio.playbackRate = spd;
        if (autoPlay) {
          var p = podAudio.play();
          if (p && p.then) p.then(function () { setPlayingUI(true); }, function () { setPlayingUI(false); });
          else setPlayingUI(true);
        } else {
          setPlayingUI(false);
        }
      }
      podAudio.addEventListener("ended", function () { loadAndPlay(ei + 1, true); });
      podAudio.addEventListener("error", function () { setPlayingUI(false); });
      pb.addEventListener("click", function () {
        if (podAudio.paused) {
          var p = podAudio.play();
          if (p && p.then) p.then(function () { setPlayingUI(true); }, function () { setPlayingUI(false); });
          else setPlayingUI(true);
        } else {
          podAudio.pause();
          setPlayingUI(false);
        }
      });
      if (sel) sel.addEventListener("change", function () { loadAndPlay(+sel.value, true); });
      d.getElementById("dkp-spd").addEventListener("click", function () {
        spd = spd === 1 ? 1.25 : spd === 1.25 ? 1.5 : 1;
        podAudio.playbackRate = spd;
        this.textContent = spd + "x";
      });
      d.getElementById("dkp-prev").addEventListener("click", function () { loadAndPlay(ei - 1, true); });
      d.getElementById("dkp-next").addEventListener("click", function () { loadAndPlay(ei + 1, true); });
      d.getElementById("dkp-x").addEventListener("click", function () {
        lsSet(POD_K, false);
        togglePodBar(false);
        var pBtn = d.querySelector("[data-dkm='pod']");
        if (pBtn) pBtn.classList.remove("on");
      });
    });
  }

  function boot() {
    if (!wide()) return;
    injectCss();
    addSidebarControls();
    mountWardCenter();
    enhanceLessonStudio();
    attachMindMapButtons();
    [1200, 2600].forEach(function (t) {
      setTimeout(function () {
        enhanceLessonStudio();
        attachMindMapButtons();
      }, t);
    });
    if (lsGet(POD_K, false)) togglePodBar(true);
  }

  w.NursinDeskModes = { boot: boot };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 160); });
  else setTimeout(boot, 160);
})(window, document);
