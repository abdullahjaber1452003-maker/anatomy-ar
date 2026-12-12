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
    lk.href = "assets/desk-studio.css?v=20261212c";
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
      return '<p class="small" style="font-weight:800;line-height:1.45;margin:0 0 6px">' + esc(q.q) + "</p>" +
        (q.o || []).slice(0, 3).map(function (opt, idx) {
          return '<button type="button" class="dkw-copt" data-dkwc="' + idx + '">' + esc(opt) + "</button>";
        }).join("") +
        '<p class="small" id="dkw-cfb" style="margin:6px 0 0"></p>';
    }

    function getTrioTopics() {
      return (w.NursinTrioChat && w.NursinTrioChat.TOPICS) || [
        { key: "cardio", title: "الذبحة الصدرية (Angor) والجلطة (Infarctus)", sub: "أمراض القلب", href: "cardio.html#infarctus", explain: { evy: ["بالذبحة الشريان متضيّق مؤقتاً ويرتاح بالراحة؛ بالجلطة تسكّر تماماً (> 20 دقيقة)."], osman: ["بالجلطة يرتفع Troponine ويظهر Sus-décalage ST على ECG."], issam: ["ECG خلال 10 دقايق + O₂ إذا SpO₂ < 90% + Aspirine."] }, qs: [] },
        { key: "pharma", title: "مضادات التخثّر (Héparine vs AVK)", sub: "علم الأدوية", href: "pharma.html#g-coag", explain: { evy: ["Héparine سريعة بالوريد (ترياقها Protamine)؛ AVK حبوب (ترياقها Vitamine K)."], osman: ["مراقبة Héparine بالـ TCA · مراقبة AVK بالـ INR (2–3)."], issam: ["راقب علامات النزيف وامنع الحقن العضلية IM."] }, qs: [] },
        { key: "rea", title: "أنواع الصدمات (Les chocs)", sub: "العناية المركزة", href: "rea.html#r4", explain: { evy: ["هبوط ضغط + تسارع نبض + قلة بول."], osman: ["بالصدمة التأقية العلاج الأول Adrénaline IM فوراً."], issam: ["خطين وريد 16G/18G + NaCl 0.9% + مراقبة Diurèse."] }, qs: [] }
      ];
    }
    var tIdx = 0;

    var traps = [];
    if (w.TRICKS) {
      var tks = Object.keys(w.TRICKS);
      for (var ti = 0; ti < tks.length && traps.length < 18; ti++) {
        var arr = w.TRICKS[tks[ti]];
        if (arr && arr[0]) traps.push(arr[0].t + ": " + arr[0].m);
      }
    }
    if (!traps.length) traps.push("ترياق الـ Héparine هو Protamine، أما ترياق الـ AVK فهو Vitamine K!");
    var trIdx = 0;

    var depts = [
      { href: "cardio.html", icon: "🫀", title: "القلبية", sub: "Cardio", key: "cardio", cls: "c-rose", col: "#ffffff" },
      { href: "neuro.html", icon: "🧠", title: "العصبية", sub: "Neuro", key: "neuro", cls: "c-blue", col: "#ffffff" },
      { href: "hemato.html", icon: "🩸", title: "أمراض الدم", sub: "Hemato", key: "hemato", cls: "c-amber", col: "#ffffff" },
      { href: "rea.html", icon: "🚑", title: "العناية المركزة", sub: "Rea", key: "rea", cls: "c-mint", col: "#ffffff" }
    ];

    function renderTrioHtml() {
      var list = getTrioTopics();
      var tp = list[tIdx % list.length];
      return '<div class="dkw-trio-hd"><b>👨‍🏫 فريق الأساتذة الثلاثة لايف — ' + esc(tp.title) + '</b><span class="small" style="opacity:.78">اضغط على أي أستاذ للشرح والمناقشة</span></div>' +
        '<div class="dkw-trio-body">' +
          '<div class="dkw-trio-tpills">' +
            list.map(function (item, idx) {
              return '<button type="button" class="dkw-tpill' + (idx === (tIdx % list.length) ? " on" : "") + '" data-dktp="' + idx + '">' + esc(item.title.split("(")[0].trim()) + "</button>";
            }).join("") +
          "</div>" +
          '<div class="dkw-trio-avs">' +
            '<button type="button" class="dkw-tav" data-dktch="osman"><img src="assets/avatars/a04.webp" alt="أ. عثمان"><span>أ. عثمان</span><small>خبير الـ LT</small><em>💬 شوف الشرح</em></button>' +
            '<button type="button" class="dkw-tav" data-dktch="issam"><img src="assets/avatars/a01.webp" alt="أ. عصام"><span>أ. عصام</span><small>الطوارئ والمستشفى</small><em>💬 شوف الشرح</em></button>' +
            '<button type="button" class="dkw-tav" data-dktch="evy"><img src="assets/avatars/a02.webp" alt="أ. إيفي"><span>أ. إيفي</span><small>التبسيط والحفظ</small><em>💬 شوف الشرح</em></button>' +
          "</div>" +
        "</div>";
    }

    function resumeCardHtml() {
      var R = w.NursinResume, r = null;
      try { r = R && R.get ? R.get() : null; } catch (e) {}
      if (r && r.u) {
        var go = r.done && r.nx ? r.nx.u : r.u;
        var lbl = (r.done && r.nx ? r.nx.t : r.t) || "آخر درس";
        var href = "learn.html?u=" + encodeURIComponent(go);
        return "<a class=\"dkw-resume\" href=\"" + esc(href) + "\"><div><b>▶ كمّل من وين وقفت: " + esc(lbl) + "</b><small>" + esc(r.h || "ادخل دغري على وضع التعلّم التفاعلي") + "</small></div><span class=\"dkw-resume-pill\">كمّل الدرس ←</span></a>";
      }
      return "<a class=\"dkw-resume\" href=\"learn.html?mode=daily\"><div><b>🎯 ابدأ جلسة اليوم التفاعلية</b><small>تحدّي اليوم + درس فقرة فقرة + دورة الأسبوع</small></div><span class=\"dkw-resume-pill\">ابدأ الآن ←</span></a>";
    }
    function allSubsHtml() {
      var SB = (w.NLESSONS && w.NLESSONS.subjects) || {};
      var keys = Object.keys(SB);
      if (!keys.length) return "";
      var skip = { cardio: 1, neuro: 1, hemato: 1, rea: 1 };
      var chips = keys.filter(function (k) { return !skip[k]; }).map(function (k) {
        var s = SB[k], st = subjectStats(k);
        return '<a class="dkw-subchip" href="' + esc(s.page || s.href || (k + ".html")) + '"><span>' + (s.e || "📘") + '</span><div><b>' + esc(s.ar || k) + '</b><small>' + esc(s.fr || "") + " · " + st.pct + '%</small></div></a>';
      }).join("");
      return chips ? '<div class="dkw-allsubs" aria-label="باقي المواد">' + chips + '</div>' : "";
    }
    wbox.innerHTML =
      '<div class="dkw-top">' +
        '<div class="dkw-brand"><h2>🏥 لوحة قيادة المستشفى</h2><small>غرفة الدراسة المتكاملة · فريق الأساتذة الثلاثة معك أول بأول</small></div>' +
        '<div class="dkw-timer-pill">' +
          '<div><small style="display:block;font-size:11px;opacity:.7;font-weight:700" id="dkw-mode-lbl">🍅 مؤقّت بومودورو</small><div class="dkw-tm-num" id="dkw-tm">' + fmt(sec) + '</div></div>' +
          '<button type="button" class="dkw-play-ring" id="dkw-start" aria-label="ابدأ المؤقت">▶</button>' +
          '<button type="button" class="btn sm" id="dkw-rst">25د</button>' +
          '<button type="button" class="btn sm" id="dkw-brk">☕ 5د</button>' +
        "</div>" +
      "</div>" +
      resumeCardHtml() +
      '<div class="dkw-bento">' +
        '<div class="dkw-col-main">' +
          '<div class="dkw-depts">' +
            depts.map(function (dp) {
              var st = subjectStats(dp.key);
              return '<a class="dkw-dept ' + dp.cls + '" href="' + dp.href + '">' +
                '<div class="dkw-dinfo"><b>' + dp.title + "</b><small>" + dp.sub + " · " + st.done + "/" + st.tot + " جزء</small></div>" +
                '<div class="dkw-ring">' + ringSvg(st.pct, dp.col) + "<span>" + st.pct + "%</span></div></a>";
            }).join("") +
          "</div>" +
          allSubsHtml() +
          '<div class="dkw-trio" id="dkw-trio">' + renderTrioHtml() + "</div>" +
        "</div>" +
        '<div class="dkw-col-side">' +
          '<div id="dkw-weekly-card"></div>' +
          '<div class="dkw-vitals">' +
            '<div class="dkw-vhd"><span>🩺 الحالة السريرية السريعة</span><button type="button" class="btn sm" id="dkw-nextc">↻ جديدة</button></div>' +
            '<div id="dkw-cbox">' + renderCaseHtml() + "</div>" +
          "</div>" +
          '<div class="dkw-vitals dkw-trap">' +
            '<div class="dkw-vhd"><span>⚠️ فخاخ امتحان LT</span><span class="dkw-vbadge warn">Warning</span></div>' +
            '<p class="small" id="dkw-trap-tx" style="margin:0;line-height:1.55;font-weight:700">' + esc(traps[0]) + "</p>" +
            '<p style="margin:4px 0 0;text-align:end"><button type="button" class="btn sm" id="dkw-trap-nx">الفخ التالي ←</button></p>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="dkw-bottom">' +
        '<div class="dkw-strat" aria-label="استراتيجيات المذاكرة والامتحان">' +
          '<a class="dkw-stcard" href="learn.html?mode=daily"><span>🎭</span><div><b>تحدّي اليوم التفاعلي</b><small>القاضي · الطوارئ · الغلطة القاتلة</small></div></a>' +
          '<a class="dkw-stcard" href="learn.html"><span>🧠</span><div><b>الاسترجاع النشط</b><small>اقرأ فقرة واختبر حالك</small></div></a>' +
          '<a class="dkw-stcard" href="quiz.html?t=review"><span>🔁</span><div><b>التكرار المتباعد</b><small>راجع الأسئلة المستحقّة</small></div></a>' +
          '<a class="dkw-stcard" href="midterm.html"><span>🎯</span><div><b>تقنية بومودورو &amp; LT</b><small>تدريب على أسئلة الفصل</small></div></a>' +
          '<a class="dkw-stcard" href="learn.html?mode=weekly"><span>📅</span><div><b>دورة الأسبوع (LT)</b><small>15 سؤال رسمي + أخطائي</small></div></a>' +
          '<a class="dkw-stcard" href="learn.html?mode=smart"><span>🧠</span><div><b>المختبر الذكي</b><small>تحليل · مصادر · استيراد</small></div></a>' +
        "</div>" +
        '<div class="dkw-pathmini">' +
          '<b>🧭 المسار اليومي</b>' +
          '<div class="dkw-steps"><a href="#path" class="on">1</a><i></i><a href="learn.html">2</a><i></i><a href="quiz.html?t=review">3</a><i></i><a href="midterm.html">4</a></div>' +
          '<a class="btn sm pri" href="#path">افتح المسار ↓</a>' +
        "</div>" +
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
      lbl.textContent = "🍅 مؤقّت بومودورو"; tmEl.textContent = fmt(sec); stBtn.textContent = "▶";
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

    var trioEl = d.getElementById("dkw-trio");
    trioEl.addEventListener("click", function (e) {
      var tpBtn = e.target.closest && e.target.closest("[data-dktp]");
      if (tpBtn) {
        tIdx = +tpBtn.getAttribute("data-dktp");
        trioEl.innerHTML = renderTrioHtml();
        return;
      }
      var tchBtn = e.target.closest && e.target.closest("[data-dktch]");
      if (tchBtn) {
        var list = getTrioTopics();
        var tp = list[tIdx % list.length];
        if (w.NursinTrioChat && w.NursinTrioChat.openModal) {
          w.NursinTrioChat.openModal(tchBtn.getAttribute("data-dktch"), tp);
        }
      }
    });

    var trapNx = d.getElementById("dkw-trap-nx");
    if (trapNx) trapNx.addEventListener("click", function () {
      trIdx = (trIdx + 1) % traps.length;
      var tx = d.getElementById("dkw-trap-tx");
      if (tx) tx.textContent = traps[trIdx];
    });

    var wkHost = d.getElementById("dkw-weekly-card");
    if (wkHost) {
      ensureScript("assets/weekly-exam.js?v=20261212c", function () { return !!w.NursinWeeklyExam; }, function () {
        if (w.NursinWeeklyExam && d.getElementById("dkw-weekly-card")) w.NursinWeeklyExam.renderCard(d.getElementById("dkw-weekly-card"));
      });
    }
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
