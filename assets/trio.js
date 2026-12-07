/* 👨‍🏫 فريق الأساتذة الثلاثة (عثمان + عصام + مس إيفي) — assets/trio.js
   ALL Mobile Home Tabs under Trio Hero open directly underneath on the SAME page:
   • 🧭 مسار اليوم (path)
   • 🏫 المعهد والإتقان (tools)
   • 📊 بطاقات التقدّم (prog)
   • 🏥 لايف (live — interactive clinical case right here)
   • 🎯 امتحان LT (lt — LT exam trap & practice right here)
   • ⚡ كويز (quiz — instant quiz right here)
   • 📚 المواد (subs — all subjects grid right here)
   ES5 compatible. */
(function (w, d) {
  "use strict";
  if (w.NursinTrio) return;

  var TAB_K = "nursin_trio_tab_v1";
  var TEACHERS = [
    { id: "osman", name: "عثمان", full: "الأستاذ عثمان", role: "خبير الـ LT والأساس العلمي", av: "assets/avatars/a04.webp", cls: "c-os", pill: "فخ الامتحان" },
    { id: "issam", name: "عصام", full: "الأستاذ عصام", role: "ممرض الطوارئ والمستشفى", av: "assets/avatars/a01.webp", cls: "c-is", pill: "قصة مريض" },
    { id: "evy", name: "مس إيفي", full: "مس إيفي", role: "تبسيط الفكرة وحِيَل الحفظ", av: "assets/avatars/a02.webp", cls: "c-evy", pill: "تشبيه بسيط" }
  ];

  var TOPICS = [
    {
      title: "الجلطة (Infarctus) vs الذبحة (Angor)",
      href: "cardio.html#infarctus",
      evy: "تخيّل الشريان متل نبريج مي: بالذبحة انعصر شوي وبيمشي الحال بالراحة، بالجلطة تسكّر عالآخر.",
      osman: "قاعدة الـ LT: بالجلطة وجع > ٢٠ دقيقة لا يزول بالـ Trinitrine + ارتفاع Troponine وتغيّر ECG.",
      issam: "إجراء الطوارئ: تخطيط ECG خلال ١٠ دقايق، أكسجين إذا SpO₂ < 90%، و Aspirine فوراً!",
      q: { q: "مريض عندو وجع صدر مستمر ٤٠ دقيقة وما ارتاح بالـ Trinitrine، شو التشخيص الأقرب؟", o: ["ذبحة مستقرة", "جلطة قلبية", "التهاب معدة", "ربو"], a: 1 }
    },
    {
      title: "أنواع الصدمات (Les chocs)",
      href: "rea.html#r4",
      evy: "الصدمة يعني الدم مش عم يوصل للأعضاء: إما الخزّان فاضي (نزيف)، أو المضخّة تعبانة (قلب)، أو المواسير توسّعت.",
      osman: "بالامتحان: الصدمة التأقية (Anaphylactique) علاجها الأول Adrénaline بالعضل فوراً بلا تأخير.",
      issam: "بالمستشفى: ضغط 80/50 مع جلد بارد ونبض 125 = أول خطوة خطين وريد ومحلول Isotonique!",
      q: { q: "شو الدواء المنقذ الأول في الصدمة التأقية (Choc anaphylactique)؟", o: ["Lasilix", "Adrénaline IM", "Digoxine", "Héparine"], a: 1 }
    },
    {
      title: "مضادات التخثر (Héparine vs AVK)",
      href: "pharma.html#g-coag",
      evy: "الـ Héparine سريع بالوريد ومضاده Protamine، والـ AVK حبوب بطيئة ومضاده Vitamine K!",
      osman: "مراقبة الـ Héparine بالـ TCA، أما الـ AVK فمراقبته بالـ INR (المستهدف غالباً 2–3).",
      issam: "قبل ما تعطي المريض المميّع انتبه لعلامات النزيف: لثة عم تنزف، بول أحمر، أو كدمات جديدة.",
      q: { q: "شو الترياق (Antidote) عند نزيف من جرعة زائدة للـ Héparine؟", o: ["Vitamine K", "Sulfate de protamine", "Naloxone", "Atropine"], a: 1 }
    },
    {
      title: "مقياس غلاسكو (Score de Glasgow)",
      href: "neuro.html#glasgow",
      evy: "احفظ الأرقام بالترتيب 4 – 5 – 6: العين من 4، الكلام من 5، والحركة من 6!",
      osman: "الرقم الحاسم بالـ LT: علامة 8 أو أقل تعني غيبوبة تستدعي تحضير التنبيب (Intubation).",
      issam: "بالطوارئ: قيّم العين والكلام قبل ما تضغط عالألم، وانتبه للفرق بين Décortication (3) و Décérébration (2).",
      q: { q: "من أي علامة على مقياس Glasgow منحضّر المريض للتنبيب؟", o: ["12 أو أقل", "8 أو أقل", "15", "10 فقط"], a: 1 }
    }
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function wide() {
    try { return !!(w.matchMedia && w.matchMedia("(min-width:1024px)").matches); } catch (e) { return false; }
  }
  function isNight() {
    return d.documentElement.getAttribute("data-theme") === "night";
  }
  function pageName() {
    try { return (location.pathname.split("/").pop() || "index.html").toLowerCase() || "index.html"; } catch (e) { return "index.html"; }
  }
  var VALID_TABS = { path: 1, daily: 1, tools: 1, prog: 1, live: 1, lt: 1, quiz: 1, subs: 1 };
  function getTab() {
    try { var v = w.localStorage.getItem(TAB_K); return VALID_TABS[v] ? v : "path"; } catch (e) { return "path"; }
  }
  function setTab(v) {
    try { if (VALID_TABS[v]) w.localStorage.setItem(TAB_K, v); } catch (e) {}
  }
  function injectCss() {
    if (d.getElementById("ntrio-css")) return;
    var lk = d.createElement("link");
    lk.id = "ntrio-css";
    lk.rel = "stylesheet";
    lk.href = "assets/trio.css?v=20261207d";
    (d.head || d.documentElement).appendChild(lk);
  }

  function subPct(key) {
    var L = w.NursinLessons;
    if (!L || !L.parts) return 0;
    var rm = L.readMap ? L.readMap() : {};
    var ps = L.parts.filter(function (x) { return x.s === key; });
    if (!ps.length) return 0;
    var done = 0;
    for (var i = 0; i < ps.length; i++) if (L.isRead(ps[i], rm)) done++;
    return Math.round((done / ps.length) * 100);
  }

  function ringSvg(pct, col) {
    var r = 18, c = 2 * Math.PI * r, off = c - (Math.max(4, pct) / 100) * c;
    return '<svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="' + r + '" fill="none" stroke="rgba(15,23,42,.08)" stroke-width="4"/><circle cx="23" cy="23" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>';
  }

  function topBarHtml() {
    var UI = w.NursinUI, av = UI && UI.avHtml ? UI.avHtml("trio-uav") : '<span class="trio-uav">🙂</span>';
    var nm = (w.NursinName && w.NursinName.current && w.NursinName.current().name) || (w.Nursin && w.Nursin.me && w.Nursin.me.name) || "بطل التمريض";
    return '<div class="trio-topbar">' +
      '<button type="button" class="trio-user" data-hz="avatar" style="background:none;border:0;padding:0;text-align:start;cursor:pointer">' +
        av + '<span><small>أهلاً بك،</small><b dir="auto">' + esc(nm) + "</b></span></button>" +
      '<span class="trio-brand">nursin.store</span>' +
      '<div class="trio-tacts">' +
        '<button type="button" class="trio-ibtn" data-hz="bell" aria-label="الإشعارات">🔔</button>' +
        '<button type="button" class="trio-ibtn" data-hz="search" aria-label="بحث">🔍</button>' +
      "</div>" +
    "</div>";
  }

  /* ---------------- Mobile Home: ALL 7 Tabs Render Directly Underneath ---------------- */
  var mobTopicIdx = 0, mobRole = "issam", liveIdx = 0, quizIdx = 0, ltIdx = 0;

  function pickPool(kind) {
    if (kind === "live" && w.LINKQ && w.LINKQ.length) return w.LINKQ;
    return (w.QUIZ && w.QUIZ.length) ? w.QUIZ : [];
  }

  function renderInlineQuestion(kind, title, idx, linkHref, linkLabel) {
    var pool = pickPool(kind);
    if (!pool.length) {
      return '<div class="trio-panel"><div class="trio-panel-hd"><span>' + esc(title) + '</span><a class="btn sm pri" href="' + linkHref + '">' + esc(linkLabel) + "</a></div><p class=\"small\">جاري تحميل الأسئلة…</p></div>";
    }
    var q = pool[idx % pool.length];
    return '<div class="trio-panel" data-qkind="' + kind + '">' +
      '<div class="trio-panel-hd"><span>' + esc(title) + '</span><button type="button" class="btn sm" data-qnext="' + kind + '">↻ سؤال تاني</button></div>' +
      '<p style="font-size:13.5px;font-weight:800;line-height:1.5;margin:0 0 8px">' + esc(q.q) + "</p>" +
      (q.o || []).map(function (opt, i) {
        return '<button type="button" class="trio-qopt" data-qopt="' + i + '" data-qans="' + q.a + '" data-qexp="' + esc(q.x || "") + '">' + esc(opt) + "</button>";
      }).join("") +
      '<p class="small" id="trio-qfb" style="margin:6px 0 8px;font-weight:700"></p>' +
      '<div style="display:flex;justify-content:flex-end"><a class="btn sm pri" href="' + linkHref + '">' + esc(linkLabel) + "</a></div>" +
    "</div>";
  }

  function renderMobileHome() {
    if (pageName() !== "index.html" || wide()) return;
    var hz = d.getElementById("hz");
    if (!hz) return;
    var box = d.getElementById("trio-mob-root");
    if (!box) {
      box = d.createElement("div");
      box.id = "trio-mob-root";
      hz.insertBefore(box, hz.firstChild);
    }

    var activeTab = getTab();
    d.body.classList.toggle("trio-tab-path", activeTab === "path");

    var tp = TOPICS[mobTopicIdx % TOPICS.length];
    var qstrip =
      '<div class="trio-qstrip" role="tablist" aria-label="أقسام الرئيسية">' +
        '<button type="button" class="trio-qp' + (activeTab === "path" ? " on" : "") + '" data-ttab="path" role="tab" aria-selected="' + (activeTab === "path") + '">🧭 مسار اليوم</button>' +
        '<button type="button" class="trio-qp' + (activeTab === "daily" ? " on" : "") + '" data-ttab="daily" role="tab" aria-selected="' + (activeTab === "daily") + '">🎭 تحدّي اليوم</button>' +
        '<button type="button" class="trio-qp' + (activeTab === "tools" ? " on" : "") + '" data-ttab="tools" role="tab" aria-selected="' + (activeTab === "tools") + '">🏫 المعهد والإتقان</button>' +
        '<button type="button" class="trio-qp' + (activeTab === "prog" ? " on" : "") + '" data-ttab="prog" role="tab" aria-selected="' + (activeTab === "prog") + '">📊 بطاقات التقدّم</button>' +
        '<button type="button" class="trio-qp' + (activeTab === "live" ? " on" : "") + '" data-ttab="live" role="tab" aria-selected="' + (activeTab === "live") + '">🏥 لايف</button>' +
        '<button type="button" class="trio-qp' + (activeTab === "lt" ? " on" : "") + '" data-ttab="lt" role="tab" aria-selected="' + (activeTab === "lt") + '">🎯 امتحان LT</button>' +
        '<button type="button" class="trio-qp' + (activeTab === "quiz" ? " on" : "") + '" data-ttab="quiz" role="tab" aria-selected="' + (activeTab === "quiz") + '">⚡ كويز</button>' +
        '<button type="button" class="trio-qp' + (activeTab === "subs" ? " on" : "") + '" data-ttab="subs" role="tab" aria-selected="' + (activeTab === "subs") + '">📚 المواد</button>' +
      "</div>";

    var panelHtml = "";
    if (activeTab === "daily") {
      panelHtml = '<div class="trio-sechd"><span>🎭 تحدّي اليوم التفاعلي</span><a class="btn sm" href="learn.html?mode=daily">فتح بصفحة التعلّم ←</a></div><div id="trio-daily-box"><p class="small">⏳ عم حضّرلك تحدّي اليوم…</p></div>';
    } else if (activeTab === "tools") {
      panelHtml =
        '<div class="trio-sechd"><span>أدوات المعهد والإتقان</span></div>' +
        '<div class="trio-tools">' +
          '<a class="trio-tool" href="classes.html"><span>🏫</span><b>معهد الزهراء لايف</b><small>قاعة الزهراء + ادرس لايف</small></a>' +
          '<a class="trio-tool" href="learn.html?mode=daily"><span>🎭</span><b>تحدّي اليوم التفاعلي</b><small>القاضي · الطوارئ · الغلطة القاتلة</small></a>' +
          '<a class="trio-tool" href="learn.html"><span>📖</span><b>التعلّم والإتقان</b><small>فقرة فقرة + إتقان</small></a>' +
          '<a class="trio-tool" href="midterm.html"><span>🎯</span><b>خطة الامتحان / 20 ودورات LT</b><small>أرشيف وحلول</small></a>' +
          '<a class="trio-tool" href="games.html#live"><span>🏥</span><b>المستشفى لايف</b><small>حالة اليوم السريرية</small></a>' +
        "</div>";
    } else if (activeTab === "prog") {
      var subCards = [
        { k: "rea", n: "قسم العناية المركزة", s: "Réanimation · طوارئ", href: "rea.html", col: "#0d9488" },
        { k: "cardio", n: "أمراض القلب", s: "Cardiologie · تخطيط", href: "cardio.html", col: "#ec4899" },
        { k: "pharma", n: "علم الأدوية", s: "Pharmacologie · جرعات", href: "pharma.html", col: "#f59e0b" },
        { k: "neuro", n: "قسم الأعصاب", s: "Neurologie · وعي", href: "neuro.html", col: "#10b981" }
      ];
      panelHtml =
        '<div class="trio-sechd"><span>بطاقات التقدّم</span></div>' +
        '<div class="trio-subgrid">' +
          subCards.map(function (sc) {
            var p = subPct(sc.k);
            return '<div class="trio-sc">' +
              '<div class="trio-sc-top"><div><b>' + esc(sc.n) + "</b><small>" + esc(sc.s) + "</small></div>" +
              '<div class="trio-sc-ring">' + ringSvg(p, sc.col) + "<span>" + p + "%</span></div></div>" +
              '<div class="trio-sc-acts"><a class="go" href="' + sc.href + '">ابدأ</a><a class="qz" href="quiz.html?t=' + sc.k + '">Quiz ⭐</a></div>' +
            "</div>";
          }).join("") +
        "</div>";
    } else if (activeTab === "live") {
      panelHtml = renderInlineQuestion("live", "🏥 حالة سريرية لايف عالطاير", liveIdx, "games.html#live", "غرفة الطوارئ كاملة ←");
    } else if (activeTab === "lt") {
      panelHtml = renderInlineQuestion("lt", "🎯 سؤال من دورات الـ LT", ltIdx, "midterm.html", "خطة الامتحان والدورات ←");
    } else if (activeTab === "quiz") {
      panelHtml = renderInlineQuestion("quiz", "⚡ كويز فوري", quizIdx, "quiz.html", "افتح الكويز الكامل ←");
    } else if (activeTab === "subs") {
      var SB = (w.NLESSONS && w.NLESSONS.subjects) || {};
      var keys = Object.keys(SB);
      panelHtml = '<div class="trio-sechd"><span>📚 كل المواد الدراسية</span></div><div class="trio-tools">' +
        keys.map(function (k) {
          var s = SB[k], p = subPct(k);
          return '<a class="trio-tool" href="' + esc(s.page || (k + ".html")) + '"><span>' + (s.e || "📘") + "</span><b>" + esc(s.ar || k) + "</b><small>" + esc(s.fr || "") + " · " + p + "%</small></a>";
        }).join("") +
      "</div>";
    }

    if (isNight()) {
      var q = tp.q;
      var readyPct = Math.min(98, Math.max(35, Math.round((subPct("cardio") + subPct("neuro") + subPct("rea") + subPct("pharma")) / 4) || 72));
      box.innerHTML = topBarHtml() +
        '<section class="trio-hero" aria-label="جلسة تدريس حيّة">' +
          '<h2 class="trio-hero-hd">جلسة تدريس حيّة</h2>' +
          '<div class="trio-row3">' +
            TEACHERS.map(function (t) {
              return '<button type="button" class="trio-mem' + (mobRole === t.id ? " on" : "") + '" data-tmem="' + t.id + '" style="background:rgba(255,255,255,.06)">' +
                '<img class="trio-av" src="' + t.av + '" alt="' + esc(t.name) + '"><b style="color:#ecfeff">' + esc(t.name) + "</b></button>";
            }).join("") +
          "</div>" +
          '<p style="margin:0 0 6px;font-size:14px;font-weight:900;color:#5eead4">' + esc(tp.title) + "</p>" +
          '<div class="trio-dark-3">' +
            '<div class="trio-dc c-evy"><div class="trio-dc-hd"><img src="assets/avatars/a02.webp" alt=""><span>مس إيفي</span></div>' + esc(tp.evy) + "</div>" +
            '<div class="trio-dc c-os"><div class="trio-dc-hd"><img src="assets/avatars/a04.webp" alt=""><span>عثمان</span></div>' + esc(tp.osman) + "</div>" +
            '<div class="trio-dc c-is"><div class="trio-dc-hd"><img src="assets/avatars/a01.webp" alt=""><span>عصام</span></div>' + esc(tp.issam) + "</div>" +
          "</div>" +
          '<button type="button" class="trio-swap" id="trio-swap-btn">اشرحولي بطريقة تانية ↻</button>' +
          '<div class="trio-mq">' +
            '<p class="trio-mq-q">' + esc(q.q) + "</p>" +
            '<div class="trio-mq-opts">' +
              q.o.map(function (opt, idx) {
                return '<button type="button" class="trio-mq-opt" data-tmq="' + idx + '">' + esc(opt) + "</button>";
              }).join("") +
            "</div>" +
          "</div>" +
          '<a class="trio-cta" href="' + esc(tp.href) + '">افتح الدرس كامل ←</a>' +
        "</section>" +
        '<div class="trio-gauge">' +
          '<div style="display:flex;align-items:center;gap:10px">' +
            '<div class="trio-sc-ring">' + ringSvg(readyPct, "#2dd4bf") + '<span style="color:#5eead4">' + readyPct + "%</span></div>" +
            '<div><b>مقياس الجاهزية اليومي</b><small>تقدّمك مع الفريق الثلاثي</small></div>' +
          "</div>" +
          '<a class="btn sm" href="quiz.html?t=review" style="background:rgba(45,212,191,.18);color:#5eead4;border:1px solid rgba(94,234,212,.3)">راجع هلّق</a>' +
        "</div>" + qstrip + panelHtml;
    } else {
      var activeMsg = mobRole === "evy" ? tp.evy : mobRole === "osman" ? tp.osman : tp.issam;
      box.innerHTML = topBarHtml() +
        '<section class="trio-hero" aria-label="فريق الأساتذة الثلاثة">' +
          '<h2 class="trio-hero-hd">فريق الأساتذة الثلاثة</h2>' +
          '<div class="trio-bubble">جاهز تدرس «' + esc(tp.title) + "» بـ ٣ طرق سهلة؟</div>" +
          '<div class="trio-row3">' +
            TEACHERS.map(function (t) {
              return '<button type="button" class="trio-mem' + (mobRole === t.id ? " on" : "") + '" data-tmem="' + t.id + '">' +
                '<img class="trio-av" src="' + t.av + '" alt="' + esc(t.name) + '"><b>' + esc(t.name) + "</b><small>" + esc(t.role) + "</small></button>";
            }).join("") +
          "</div>" +
          '<div class="trio-pills">' +
            '<button type="button" class="trio-pill' + (mobRole === "evy" ? " on" : "") + '" data-tmem="evy">✍️ تشبيه بسيط</button>' +
            '<button type="button" class="trio-pill' + (mobRole === "issam" ? " on" : "") + '" data-tmem="issam">👨‍⚕️ قصة مريض</button>' +
            '<button type="button" class="trio-pill' + (mobRole === "osman" ? " on" : "") + '" data-tmem="osman">👏 فخ الامتحان</button>' +
          "</div>" +
          '<div class="trio-preview">' + esc(activeMsg) + "</div>" +
          '<div style="display:flex;gap:8px">' +
            '<a class="trio-cta" style="flex:1" href="' + esc(tp.href) + '">ابدأ الشرح الآن ←</a>' +
            '<button type="button" class="trio-pill" id="trio-swap-btn" style="padding:0 14px;border-radius:999px">↻ تاني</button>' +
          "</div>" +
        "</section>" + qstrip + panelHtml;
    }
    if (activeTab === "daily") {
      var db = d.getElementById("trio-daily-box");
      if (db) {
        if (w.NursinDailyStrat) w.NursinDailyStrat.render(db);
        else {
          var ds = d.createElement("script");
          ds.src = "assets/learn-daily.js?v=20261208a";
          ds.onload = function () { if (w.NursinDailyStrat && d.getElementById("trio-daily-box")) w.NursinDailyStrat.render(d.getElementById("trio-daily-box")); };
          (d.head || d.body || d.documentElement).appendChild(ds);
        }
      }
    }

    box.onclick = function (e) {
      var m = e.target.closest && e.target.closest("[data-tmem]");
      if (m) { mobRole = m.getAttribute("data-tmem"); renderMobileHome(); return; }
      var tb = e.target.closest && e.target.closest("[data-ttab]");
      if (tb) { setTab(tb.getAttribute("data-ttab")); renderMobileHome(); return; }
      if (e.target && e.target.id === "trio-swap-btn") { mobTopicIdx = (mobTopicIdx + 1) % TOPICS.length; renderMobileHome(); return; }
      var qnx = e.target.closest && e.target.closest("[data-qnext]");
      if (qnx) {
        var kd = qnx.getAttribute("data-qnext");
        if (kd === "live") liveIdx++; else if (kd === "lt") ltIdx++; else quizIdx++;
        renderMobileHome();
        return;
      }
      var qo = e.target.closest && e.target.closest("[data-qopt]");
      if (qo) {
        var pk = +qo.getAttribute("data-qopt"), ans = +qo.getAttribute("data-qans"), exp = qo.getAttribute("data-qexp");
        var pnl = qo.closest(".trio-panel"), allO = pnl ? pnl.querySelectorAll("[data-qopt]") : [];
        for (var i = 0; i < allO.length; i++) {
          allO[i].disabled = true;
          if (i === ans) allO[i].classList.add("ok");
          else if (i === pk) allO[i].classList.add("bad");
        }
        var fb = d.getElementById("trio-qfb");
        if (fb) fb.textContent = (pk === ans ? "✅ صح! " : "❌ ") + exp;
        return;
      }
      var qBtn = e.target.closest && e.target.closest("[data-tmq]");
      if (qBtn) {
        var pk2 = +qBtn.getAttribute("data-tmq"), cor = tp.q.a;
        var all = box.querySelectorAll("[data-tmq]");
        for (var j = 0; j < all.length; j++) {
          all[j].disabled = true;
          if (j === cor) all[j].classList.add("ok");
          else if (j === pk2) all[j].classList.add("bad");
        }
      }
    };
  }

  /* ---------------- Lesson Page Trio Strip (All Devices) ---------------- */
  function attachToLessons() {
    var dets = d.querySelectorAll("details.topic");
    for (var i = 0; i < dets.length; i++) {
      var det = dets[i];
      if (det.getAttribute("data-trio-done") || det.getAttribute("data-learnskip")) continue;
      det.setAttribute("data-trio-done", "1");
      var body = det.querySelector(".tbody") || det;
      var sum = det.querySelector("summary");
      var title = String((sum && sum.textContent) || "الدرس").replace(/\s+/g, " ").trim();
      var lid = det.getAttribute("data-lid") || "";
      if (!lid && det.id) {
        var pg = pageName().replace(/\.html$/i, "");
        var mp = { preventive: "prev", community: "comm" };
        pg = mp[pg] || pg;
        if (pg) lid = pg + ":" + det.id.replace(/-p\d+$/, "");
      }

      var tr = (w.TRICKS && lid && w.TRICKS[lid] && w.TRICKS[lid][0]) ? w.TRICKS[lid][0] : null;
      var firstP = body.querySelector("p,li");
      var simp = tr ? (tr.t + ": " + tr.m) : (firstP ? String(firstP.textContent || "").trim().slice(0, 170) : "ركّز على الفكرة الأساسية واربطها بالمصطلح الفرنسي.");
      var msgs = {
        evy: "👩‍🏫 مس إيفي (التبسيط): الفكرة الأساسية بدرس «" + title.slice(0, 45) + "» — " + simp,
        osman: "👨‍🏫 الأستاذ عثمان (للامتحان): احفظ المصطلحات الفرنسية المفتاحية والجدول السريري بهالفقرة لأنها بتيجي بأسئلة الـ LT.",
        issam: "🩺 الأستاذ عصام (بالمستشفى): اسأل حالك دايماً: شو أول علامة خطر بشوفها عند المريض، وشو التصرف التمريضي الأول؟"
      };

      var bar = d.createElement("div");
      bar.className = "trio-les-bar";
      bar.innerHTML =
        '<div class="trio-les-top"><b style="font-size:12.5px">👨‍🏫 فريق الأساتذة الثلاثة معك بهالدرس:</b>' +
        '<div class="trio-les-avs">' +
          '<button type="button" class="trio-les-btn on" data-tl="evy"><img src="assets/avatars/a02.webp" alt="">مس إيفي</button>' +
          '<button type="button" class="trio-les-btn" data-tl="osman"><img src="assets/avatars/a04.webp" alt="">عثمان</button>' +
          '<button type="button" class="trio-les-btn" data-tl="issam"><img src="assets/avatars/a01.webp" alt="">عصام</button>' +
        "</div></div>" +
        '<p class="trio-les-msg">' + esc(msgs.evy) + "</p>";

      (function (bEl, mObj) {
        bEl.addEventListener("click", function (ev) {
          var bt = ev.target.closest && ev.target.closest("[data-tl]");
          if (!bt) return;
          var k = bt.getAttribute("data-tl");
          var all = bEl.querySelectorAll("[data-tl]");
          for (var j = 0; j < all.length; j++) all[j].classList.toggle("on", all[j] === bt);
          var msgEl = bEl.querySelector(".trio-les-msg");
          if (msgEl) msgEl.textContent = mObj[k] || mObj.evy;
        });
      })(bar, msgs);

      body.insertBefore(bar, body.firstChild);
    }
  }

  function boot() {
    injectCss();
    renderMobileHome();
    attachToLessons();
    [800, 2200].forEach(function (t) { setTimeout(function () { renderMobileHome(); attachToLessons(); }, t); });
    try {
      new MutationObserver(function () { renderMobileHome(); }).observe(d.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    } catch (e) {}
  }

  w.NursinTrio = { TEACHERS: TEACHERS, TOPICS: TOPICS, boot: boot, renderMobile: renderMobileHome };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 140); });
  else setTimeout(boot, 140);
})(window, document);
