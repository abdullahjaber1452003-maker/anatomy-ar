/* 💻 Desktop & iMac Study Modes (assets/desk-modes.js)
   Active ONLY on wide screens (>= 1024 px). Zero changes to phone/tablet layouts.
   Includes:
   1. 🏥 Ward Command Center on index.html (Pomodoro 25:00 timer + quick clinical case + department progress cards).
   2. 🖥️ Split-Screen Clinical Studio on lesson pages (live mini-quiz + Tricks/Slides + quick scratchpad beside the lesson).
   3. 🌙 Dark Glass OLED toggle + 🎙️ Persistent Desktop Podcast Bar + ⌨️ Keyboard shortcuts.
   ES5 compatible. */
(function (w, d) {
  "use strict";
  if (w.NursinDeskModes) return;

  var MODE_K = "nursin_dkmode_v1";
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
    if (d.getElementById("dkm-css")) return;
    var s = d.createElement("style");
    s.id = "dkm-css";
    s.textContent =
      "@media (min-width:1024px){" +
        ".dkm-bar{display:flex;gap:6px;flex-wrap:wrap;padding:8px 10px;margin:6px 0 8px;border-radius:14px;background:var(--hzaccsoft,rgba(13,148,136,.08));border:1px solid var(--hzedge)}" +
        ".dkm-pill{flex:1;min-width:68px;padding:6px 8px;border-radius:10px;border:1px solid transparent;background:transparent;color:var(--hzink);font:700 12px/1.2 'Cairo',sans-serif;cursor:pointer;text-align:center}" +
        ".dkm-pill.on{background:var(--card,#fff);border-color:var(--hzedge);box-shadow:0 2px 8px rgba(0,0,0,.06)}" +
        "html[data-theme='night'] .dkm-pill.on{background:#1e293b;color:#5fd6c6}" +
        /* Ward Command Center */
        ".dkw-wrap{display:grid;grid-template-columns:280px minmax(0,1fr) 310px;gap:16px;margin:0 0 22px;align-items:stretch}" +
        ".dkw-card{background:var(--hzglass2);border:1px solid var(--hzedge);border-radius:20px;padding:16px 18px;box-shadow:var(--hzshadow);display:flex;flex-direction:column;justify-content:space-between}" +
        ".dkw-h{display:flex;align-items:center;justify-content:space-between;font-size:13.5px;font-weight:900;margin:0 0 10px;color:var(--hzink)}" +
        ".dkw-timer{font-size:34px;font-weight:900;letter-spacing:1px;text-align:center;margin:4px 0 10px;font-variant-numeric:tabular-nums;color:#0f766e}" +
        "html[data-theme='night'] .dkw-timer{color:#5fd6c6}" +
        ".dkw-tacts{display:flex;gap:6px;justify-content:center}" +
        ".dkw-depts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}" +
        ".dkw-dept{display:flex;align-items:center;gap:9px;padding:10px 12px;border-radius:14px;background:var(--card,#fff);border:1px solid var(--hzedge);text-decoration:none;color:var(--hzink);transition:transform .14s}" +
        ".dkw-dept:hover{transform:translateY(-2px);border-color:#0f766e}" +
        ".dkw-dept b{display:block;font-size:13px}.dkw-dept small{display:block;font-size:11.5px;opacity:.7}" +
        ".dkw-caseq{font-size:13px;font-weight:700;line-height:1.5;margin:0 0 8px}" +
        ".dkw-copt{display:block;width:100%;text-align:start;padding:6px 10px;margin:4px 0;border-radius:10px;border:1px solid var(--hzedge);background:var(--card,#fff);color:var(--hzink);font:600 12px/1.35 'Cairo',sans-serif;cursor:pointer}" +
        ".dkw-copt.ok{background:rgba(22,163,74,.16);border-color:#16a34a}.dkw-copt.bad{background:rgba(220,38,38,.14);border-color:#dc2626}" +
        /* Split-Screen Studio on Lesson Pages */
        "body.ui main#main.wrap.dkles.dkstudio{grid-template-columns:minmax(0,1fr) 360px;column-gap:26px}" +
        "body.ui main#main.wrap.dkles.dkstudio>nav.dkout{width:360px;box-sizing:border-box;padding:14px}" +
        ".dks-tabs{display:flex;gap:5px;margin:0 0 10px;padding-bottom:8px;border-bottom:1px solid var(--hzedge)}" +
        ".dks-tab{flex:1;padding:6px 8px;border-radius:10px;border:1px solid transparent;background:transparent;color:var(--hzink);font:700 12px/1.2 'Cairo',sans-serif;cursor:pointer}" +
        ".dks-tab.on{background:#0f766e;color:#fff}" +
        ".dks-box{font-size:13.5px;line-height:1.6}" +
        ".dks-q{font-weight:800;margin:0 0 8px}" +
        ".dks-opt{display:block;width:100%;text-align:start;padding:7px 10px;margin:5px 0;border-radius:10px;border:1px solid var(--hzedge);background:var(--card,#fff);color:var(--hzink);font:600 12.5px/1.4 'Cairo',sans-serif;cursor:pointer}" +
        ".dks-opt.ok{background:rgba(22,163,74,.16);border-color:#16a34a}.dks-opt.bad{background:rgba(220,38,38,.14);border-color:#dc2626}" +
        ".dks-ta{width:100%;min-height:150px;box-sizing:border-box;border-radius:12px;border:1px solid var(--hzedge);padding:10px;background:var(--card,#fff);color:var(--hzink);font:600 13px/1.6 'Cairo',sans-serif;resize:vertical}" +
        /* Persistent Podcast Audio Bar */
        ".dkpod{position:fixed;bottom:14px;inset-inline-start:248px;inset-inline-end:20px;z-index:44;max-width:740px;margin-inline:auto;padding:8px 14px;border-radius:16px;background:var(--hzglass2);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid var(--hzedge);box-shadow:0 12px 32px rgba(0,0,0,.18);display:flex;align-items:center;gap:10px;font-family:'Cairo',sans-serif}" +
        ".dkpod b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}" +
        ".dkpod button{padding:5px 10px;border-radius:999px;border:1px solid var(--hzedge);background:var(--card,#fff);color:var(--hzink);font:700 12px/1.2 'Cairo',sans-serif;cursor:pointer}" +
        "body.dkpod-on{padding-bottom:76px}" +
      "}" +
      "@media (max-width:1023px){.dkw-wrap,.dkm-bar,.dkpod{display:none!important}}";
    (d.head || d.documentElement).appendChild(s);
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
        var firstOpen = d.querySelector("details.topic[open]") || d.querySelector("details.topic");
        if (firstOpen && w.NursinSlides) {
          var sb = firstOpen.querySelector(".nsl-btn");
          if (sb) { sb.click(); return; }
        }
        if (w.NursinSlides) w.NursinSlides.open({ title: d.title, subTitle: "nursin.store", body: d.querySelector("main#main"), lid: "" });
      }
    });
    if (ft) side.insertBefore(box, ft);
    else side.appendChild(box);
  }

  /* ---------------- 2. Ward Command Center on index.html ---------------- */
  function subjectPct(subKey) {
    var L = w.NursinLessons;
    if (!L || !L.parts) return 0;
    var rm = L.readMap ? L.readMap() : {};
    var ps = L.parts.filter(function (x) { return x.s === subKey; });
    if (!ps.length) return 0;
    var done = 0;
    for (var i = 0; i < ps.length; i++) if (L.isRead(ps[i], rm)) done++;
    return Math.round((done / ps.length) * 100);
  }

  function mountWardCenter() {
    if (pageName() !== "index.html" || !wide()) return;
    var main = d.querySelector("main#main");
    var hz = d.getElementById("hz");
    if (!main || !hz || d.getElementById("dkw-wrap")) return;

    var wbox = d.createElement("section");
    wbox.id = "dkw-wrap";
    wbox.className = "dkw-wrap";
    wbox.setAttribute("aria-label", "لوحة قيادة المستشفى");

    // Pomodoro state
    var sec = 25 * 60, timerId = null, isBreak = false;
    function fmt(s) {
      var m = Math.floor(s / 60), r = s % 60;
      return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
    }

    // Quick clinical case from LINKQ or QUIZ
    var pool = (w.LINKQ && w.LINKQ.length ? w.LINKQ : (w.QUIZ || []).slice(0, 40));
    var cIdx = pool.length ? Math.floor(Math.random() * pool.length) : -1;

    function renderCaseHtml() {
      if (cIdx < 0 || !pool[cIdx]) return '<p class="small">افتح أي درس لتبدأ التحدي السريع.</p>';
      var q = pool[cIdx];
      return '<p class="dkw-caseq">' + esc(q.q) + "</p>" +
        (q.o || []).slice(0, 3).map(function (opt, idx) {
          return '<button type="button" class="dkw-copt" data-dkwc="' + idx + '">' + esc(opt) + "</button>";
        }).join("") +
        '<p class="small" id="dkw-cfb" style="margin:6px 0 0"></p>';
    }

    var depts = [
      ["cardio.html", "❤️", "القلب", "cardio"],
      ["neuro.html", "🧠", "الأعصاب", "neuro"],
      ["hemato.html", "🩸", "أمراض الدم", "hemato"],
      ["rea.html", "🚑", "الإنعاش", "rea"],
      ["pharma.html", "💊", "الأدوية", "pharma"],
      ["preventive.html", "🛡️", "الوقائية", "prev"]
    ];

    wbox.innerHTML =
      '<div class="dkw-card">' +
        '<div class="dkw-h"><span>⏱️ مؤقّت التركيز</span><span id="dkw-mode-lbl">دراسة</span></div>' +
        '<div class="dkw-timer" id="dkw-tm">' + fmt(sec) + '</div>' +
        '<div class="dkw-tacts">' +
          '<button type="button" class="btn sm pri" id="dkw-start">▶ ابدأ</button>' +
          '<button type="button" class="btn sm" id="dkw-rst">↺ 25د</button>' +
          '<button type="button" class="btn sm" id="dkw-brk">☕ 5د</button>' +
        '</div>' +
      '</div>' +
      '<div class="dkw-card">' +
        '<div class="dkw-h"><span>🏥 أقسام المستشفى السريعة</span><a href="hifzi.html" style="font-size:12px;text-decoration:none;color:#0f766e">خريطة حفظي ←</a></div>' +
        '<div class="dkw-depts">' +
          depts.map(function (dp) {
            var pct = subjectPct(dp[3]);
            return '<a class="dkw-dept" href="' + dp[0] + '"><span style="font-size:20px">' + dp[1] + '</span><span><b>' + dp[2] + "</b><small>" + pct + "٪ منجز</small></span></a>";
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="dkw-card">' +
        '<div class="dkw-h"><span>🩺 حالة عالطاير</span><button type="button" class="btn sm" id="dkw-nextc">↻ جديدة</button></div>' +
        '<div id="dkw-cbox">' + renderCaseHtml() + '</div>' +
      '</div>';

    main.insertBefore(wbox, hz);

    var tmEl = d.getElementById("dkw-tm"), stBtn = d.getElementById("dkw-start"), lbl = d.getElementById("dkw-mode-lbl");
    function tick() {
      if (sec <= 0) {
        clearInterval(timerId); timerId = null;
        stBtn.textContent = "▶ ابدأ";
        try { if (w.Notification && Notification.permission === "granted") new Notification("nursin.store", { body: isBreak ? "انتهت الاستراحة! يلا نكمل 💪" : "برافو! خلصت 25 دقيقة تركيز 🎉" }); } catch (e) {}
        return;
      }
      sec--; tmEl.textContent = fmt(sec);
    }
    stBtn.addEventListener("click", function () {
      if (timerId) { clearInterval(timerId); timerId = null; stBtn.textContent = "▶ كمّل"; }
      else { timerId = setInterval(tick, 1000); stBtn.textContent = "⏸️ إيقاف"; }
    });
    d.getElementById("dkw-rst").addEventListener("click", function () {
      clearInterval(timerId); timerId = null; isBreak = false; sec = 25 * 60;
      lbl.textContent = "دراسة"; tmEl.textContent = fmt(sec); stBtn.textContent = "▶ ابدأ";
    });
    d.getElementById("dkw-brk").addEventListener("click", function () {
      clearInterval(timerId); timerId = null; isBreak = true; sec = 5 * 60;
      lbl.textContent = "استراحة"; tmEl.textContent = fmt(sec); stBtn.textContent = "▶ ابدأ";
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
  }

  /* ---------------- 3. Split-Screen Clinical Studio on Lesson Pages ---------------- */
  function enhanceLessonStudio() {
    if (!wide()) return;
    var main = d.querySelector("main#main.dkles");
    var dkOut = main && main.querySelector("nav.dkout");
    if (!main || !dkOut || dkOut.getAttribute("data-studio")) return;
    dkOut.setAttribute("data-studio", "1");
    main.classList.add("dkstudio");

    var origList = dkOut.innerHTML;
    var tab = lsGet(MODE_K, "list");

    var bar = d.createElement("div");
    bar.className = "dks-tabs";
    bar.innerHTML =
      '<button type="button" class="dks-tab' + (tab === "list" ? " on" : "") + '" data-dkst="list">📑 الفهرس</button>' +
      '<button type="button" class="dks-tab' + (tab === "quiz" ? " on" : "") + '" data-dkst="quiz">⚡ اختبار</button>' +
      '<button type="button" class="dks-tab' + (tab === "note" ? " on" : "") + '" data-dkst="note">📝 ملاحظة</button>';

    var body = d.createElement("div");
    body.className = "dks-box";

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
        body.innerHTML = origList;
      } else if (tab === "quiz") {
        var lid = currentTopicId(), pts = lid.split(":");
        var qs = (w.QUIZ || []).filter(function (q) {
          return q && (pts[1] ? (q.t === pts[0] && q.l === pts[1]) : q.t === pts[0]);
        });
        if (!qs.length) qs = (w.QUIZ || []).filter(function (q) { return q && q.t === pts[0]; });
        if (!qs.length) {
          body.innerHTML = '<p class="small">افتح أي درس من الصفحة واضغط هنا لاختبار سريع على نفس الدرس.</p>';
          return;
        }
        var qi = Math.floor(Math.random() * qs.length), q = qs[qi];
        body.innerHTML = '<p class="dks-q">' + esc(q.q) + "</p>" +
          (q.o || []).map(function (opt, idx) {
            return '<button type="button" class="dks-opt" data-dksq="' + idx + '">' + esc(opt) + "</button>";
          }).join("") +
          '<p class="small" id="dks-qfb"></p>' +
          '<p style="margin-top:8px"><button type="button" class="btn sm" id="dks-nextq">سؤال تاني ←</button></p>';
        body.onclick = function (ev) {
          var ob = ev.target.closest && ev.target.closest("[data-dksq]");
          if (ob) {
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
        };
      } else if (tab === "note") {
        var nk = NOTE_K + ":" + pageName();
        var saved = "";
        try { saved = w.localStorage.getItem(nk) || ""; } catch (e) {}
        body.innerHTML = '<p class="small" style="margin:0 0 6px">ملاحظاتك السريعة لهالمادة (بتنحفظ تلقائياً):</p>' +
          '<textarea class="dks-ta" id="dks-ta" placeholder="اكتب ملاحظة، رقم، أو تذكير...">' + esc(saved) + "</textarea>";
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

  /* ---------------- 4. Persistent Desktop Podcast Bar ---------------- */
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
    var bar = d.createElement("div");
    bar.id = "dkpod";
    bar.className = "dkpod";
    var eps = (w.PODCAST && w.PODCAST.episodes) || [
      { title: "🎙️ بودكاست: جلطة القلب (Infarctus)", src: "assets/discuss-audio/cardio-infarctus.mp3" },
      { title: "🎙️ بودكاست: قصور القلب والأدوية", src: "assets/discuss-audio/cardio-ic.mp3" },
      { title: "🎙️ بودكاست: غازات الدم ABG", src: "assets/discuss-audio/rea-r1.mp3" }
    ];
    var ei = 0, spd = 1;
    bar.innerHTML =
      '<button type="button" id="dkp-play">▶ تشغيل</button>' +
      '<b id="dkp-ttl">' + esc(eps[0].title || eps[0].t || "بودكاست المراجعة") + "</b>" +
      '<button type="button" id="dkp-spd">1x</button>' +
      '<button type="button" id="dkp-next">التالي ⏭</button>' +
      '<a href="podcast.html" style="font-size:12px;text-decoration:none;color:#0f766e;font-weight:700">كل الحلقات</a>' +
      '<button type="button" id="dkp-x">✕</button>';
    d.body.appendChild(bar);
    d.body.classList.add("dkpod-on");

    podAudio = new Audio(eps[0].src || eps[0].audio || "");
    var pb = d.getElementById("dkp-play"), ttl = d.getElementById("dkp-ttl");
    pb.addEventListener("click", function () {
      if (podAudio.paused) { podAudio.play().catch(function () {}); pb.textContent = "⏸️ إيقاف"; }
      else { podAudio.pause(); pb.textContent = "▶ تشغيل"; }
    });
    d.getElementById("dkp-spd").addEventListener("click", function () {
      spd = spd === 1 ? 1.25 : spd === 1.25 ? 1.5 : 1;
      podAudio.playbackRate = spd;
      this.textContent = spd + "x";
    });
    d.getElementById("dkp-next").addEventListener("click", function () {
      ei = (ei + 1) % eps.length;
      podAudio.src = eps[ei].src || eps[ei].audio || "";
      podAudio.playbackRate = spd;
      ttl.textContent = eps[ei].title || eps[ei].t || "حلقة " + (ei + 1);
      podAudio.play().catch(function () {});
      pb.textContent = "⏸️ إيقاف";
    });
    d.getElementById("dkp-x").addEventListener("click", function () {
      lsSet(POD_K, false);
      togglePodBar(false);
      var pBtn = d.querySelector("[data-dkm='pod']");
      if (pBtn) pBtn.classList.remove("on");
    });
  }

  function boot() {
    if (!wide()) return;
    injectCss();
    addSidebarControls();
    mountWardCenter();
    enhanceLessonStudio();
    setTimeout(enhanceLessonStudio, 1400);
    setTimeout(enhanceLessonStudio, 3000);
    if (lsGet(POD_K, false)) togglePodBar(true);
  }

  w.NursinDeskModes = { boot: boot };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 180); });
  else setTimeout(boot, 180);
})(window, document);
