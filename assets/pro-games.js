/* assets/pro-games.js — 3 Keyboard+Mouse & Touch Nursing Games with sticky clinical takeaways
   1. triage    (🚑 فرز الطوارئ السريع): Arrow keys / 1-4 / Swipe
   2. detective (🔍 محقّق التناقض):      1-4 + Enter / Click to catch the deadly error
   3. shockroom (⚡ غرفة الصدمة):        1-3 + Dose Slider + Space Shock/Inject
   Strict ES5 (iOS 12 safe). */
(function (w, d) {
  "use strict";
  if (w.NursinProGames) return;

  var BEST_K = "nursin_games_v1";
  var WEAK_K = "nursin_pro_weak_v1";

  var TRIAGE_ITEMS = [
    { id: "tr1", q: "ألم صدري ضاغط + ارتفاع ST على ECG", vit: "BP 100/65 · HR 108 · SpO2 93%", lane: 0, tip: "ارتفاع ST مع ألم صدري = جلطة قلبية (IDM) → قسم القلب فوراً." },
    { id: "tr2", q: "شلل نصفي مفاجئ + اعوجاج فم + صعوبة كلام", vit: "BP 185/100 · GCS 12 · SpO2 96%", lane: 1, tip: "الخلل العصبي المفاجئ (FAST+) = جلطة دماغية AVC → قسم الأعصاب + سكانر." },
    { id: "tr3", q: "فقدان وعي + ضغط 75/40 + SpO2 78%", vit: "BP 75/40 · GCS 6 · RR 8", lane: 2, tip: "هبوط وعي وضغط وأكسجة معاً = خطر فوري على الحياة → الإنعاش ABC." },
    { id: "tr4", q: "مريض قصور كلوي وُصف له Ibuprofène 600mg", vit: "Créatinine 3.6 mg/dL · Oligurie", lane: 3, tip: "مضادات الالتهاب NSAIDs سامة للكلى وممنوعة بالقصور الكلوي → مراجعة الأدوية." },
    { id: "tr5", q: "تسرّع بطيني مع رجفان أذيني غير منتظم", vit: "HR 155 · BP 95/60 · ECG غير منتظم", lane: 0, tip: "اضطراب نظم القلب الحاد يتطلب مراقبة وتدخلاً في قسم القلب." },
    { id: "tr6", q: "ثلاثي كوشينغ: تباطؤ نبض + ضغط مرتفع + تنفس غير منتظم", vit: "HR 48 · BP 195/105 · GCS 8", lane: 1, tip: "ثلاثي Cushing يعني ارتفاع الضغط داخل الجمجمة HTIC → طوارئ الأعصاب." },
    { id: "tr7", q: "تورّم شفاه + صرير حنجري بعد حقنة مضاد حيوي", vit: "BP 70/38 · SpO2 84% · Stridor", lane: 2, tip: "صدمة تحسسية (Choc anaphylactique) → إنعاش فوري بـ Adrénaline IM." },
    { id: "tr8", q: "أمر بحقن KCl مباشرة بالوريد (IVD) بدون تخفيف", vit: "K+ 2.8 mEq/L · وصفة خطيرة", lane: 3, tip: "حقن KCl غير مخفف وريدياً يسبب توقف قلب فوري → خطأ دوائي قاتل." }
  ];

  var DETECTIVE_CASES = [
    {
      id: "dt1",
      title: "المريض كمال (58 سنة) — قصور كلوي حاد",
      cards: [
        { lbl: "التشخيص", txt: "قصور كلوي حاد (IRA) مع احتباس سوائل" },
        { lbl: "الدواء الموصوف", txt: "Ibuprofène 600mg كل 8 ساعات للألم", bad: 1 },
        { lbl: "الفحص المخبري", txt: "Créatinine 3.8 mg/dL (مرتفع جداً)" },
        { lbl: "الرعاية التمريضية", txt: "قياس الصادر والوارد البولي بدقة يومياً" }
      ],
      tip: "مضادات الالتهاب (NSAIDs متل Ibuprofène) ممنوعة تماماً بالقصور الكلوي لأنها تدمّر التروية الكلوية."
    },
    {
      id: "dt2",
      title: "المريضة سارة (34 سنة) — نوبة ربو حادة",
      cards: [
        { lbl: "الأعراض", txt: "ضيق تنفس + صفير Sibilants + SpO2 88%" },
        { lbl: "العلاج الإسعافي", txt: "تبخيرة Salbutamol + أكسجين مرطّب" },
        { lbl: "الدواء الإضافي", txt: "Propranolol (حاصر بيتا غير انتقائي)", bad: 1 },
        { lbl: "الرعاية التمريضية", txt: "وضعية نصف جالس Semi-Fowler ومراقبة التنفس" }
      ],
      tip: "حاصرات بيتا غير الانتقائية (Propranolol) تسبب تشنج قصبي شديد وممنوعة عند مرضى الربو!"
    },
    {
      id: "dt3",
      title: "المريض سامي (64 سنة) — نزيف دماغي حاد",
      cards: [
        { lbl: "التشخيص", txt: "نزيف دماغي AVC hémorragique على السكانر" },
        { lbl: "الدواء", txt: "بدء Héparine IV بجرعة علاجية فوراً", bad: 1 },
        { lbl: "المراقبة العصبية", txt: "تقييم مقياس Glasgow والحدقتين كل ساعة" },
        { lbl: "الوضعية", txt: "رفع رأس السرير 30° على خط الوسط" }
      ],
      tip: "المميعات (Héparine / Aspirine) ممنوعة منعاً باتاً في النزيف الدماغي لأنها تزيد النزف."
    },
    {
      id: "dt4",
      title: "المريض نبيل (49 سنة) — نقص بوتاسيوم",
      cards: [
        { lbl: "المخبر", txt: "بوتاسيوم الدم K+ = 2.7 mEq/L" },
        { lbl: "تخطيط القلب", txt: "تسطّح موجة T وظهور موجة U" },
        { lbl: "طريقة الإعطاء", txt: "حقن KCl وريدياً سريعاً IVD خلال دقيقة", bad: 1 },
        { lbl: "المراقبة", txt: "وضع المريض على مونيتور ECG مستمر" }
      ],
      tip: "KCl لا يُعطى أبداً وريدياً مباشراً IVD؛ يجب دائماً تخفيفه وإعطاؤه ببطء عبر مضخة تسريب."
    },
    {
      id: "dt5",
      title: "المريض طارق (71 سنة) — وذمة رئوية حادة OAP",
      cards: [
        { lbl: "الأعراض", txt: "قشع رغوي وردي + خراخر + ضيق تنفس" },
        { lbl: "الوضعية", txt: "استلقاء مسطّح تماماً على الظهر مع رفع الساقين", bad: 1 },
        { lbl: "الدواء", txt: "Furosémide (Lasilix) وريدي + أكسجين" },
        { lbl: "المتابعة", txt: "مراقبة كمية البول وتشبع الأكسجين SpO2" }
      ],
      tip: "بالـ OAP يُمنع تسطيح المريض أو رفع ساقيه! يجب إجلاسه مع تدلي الساقين لتقليل عودة الدم للرئتين."
    }
  ];

  var SHOCK_CASES = [
    {
      id: "sr1",
      who: "أحمد (62 سنة) — توقف قلب / رجفان بطيني (VF)",
      rhythm: "VF — رجفان بطيني خطير (بلا نبض)",
      ecg: "M0,20 L18,10 L28,28 L38,6 L50,30 L62,9 L75,26 L90,12 L105,28 L120,8 L135,27 L150,11 L170,29 L190,8 L210,27 L230,11 L260,26 L290,9 L320,22",
      bp: "0 / 0", spo2: "74%", hr: "VF",
      opts: [
        "⚡ صدمة كهربائية 200J فوراً + CPR",
        "💉 إعطاء Furosémide (Lasilix) وريدي",
        "💊 إعطاء Propranolol فموي"
      ],
      ans: 0,
      needDose: false,
      tip: "الرجفان البطيني (VF) والـ TV بلا نبض علاجهما الفوري الصدمة الكهربائية (Défibrillation 200J) مع CPR."
    },
    {
      id: "sr2",
      who: "ليلى (55 سنة) — صدمة إنتانية مع هبوط ضغط حاد",
      rhythm: "تسرّع جيبي + هبوط ضغط شديد (MAP 48)",
      ecg: "M0,20 L25,20 L30,14 L35,20 L40,26 L46,4 L52,29 L58,20 L70,15 L78,20 L105,20 L110,14 L115,20 L120,26 L126,4 L132,29 L138,20 L150,15 L158,20 L320,20",
      bp: "74 / 42", spo2: "91%", hr: "136",
      opts: [
        "💉 مضخة Noradrénaline + سوائل وريدية",
        "⚡ صدمة كهربائية 200J",
        "💊 إعطاء Trinitrine تحت اللسان"
      ],
      ans: 0,
      needDose: true,
      doseLabel: "ضبط مضخة Noradrénaline (µg/kg/min)",
      minDose: 0.1,
      maxDose: 1.0,
      targetMin: 0.2,
      targetMax: 0.6,
      tip: "بالصدمة الإنتانية (Choc septique) نرفع الضغط بـ Noradrénaline على المضخة الذكية بجرعة مضبوطة (0.2–0.6) بعد السوائل."
    },
    {
      id: "sr3",
      who: "فؤاد (69 سنة) — تباطؤ نبض شديد مع دوخة وهبوط ضغط",
      rhythm: "Bradycardie sévère (36 bpm)",
      ecg: "M0,20 L60,20 L66,15 L72,20 L80,25 L86,4 L92,28 L98,20 L115,15 L125,20 L240,20 L246,15 L252,20 L260,25 L266,4 L272,28 L278,20 L295,15 L305,20 L320,20",
      bp: "82 / 50", spo2: "92%", hr: "36",
      opts: [
        "💉 حقن Atropine 0.5–1 mg IV",
        "💊 إعطاء Digoxine لخفض النبض",
        "⚡ صدمة كهربائية غير متزامنة"
      ],
      ans: 0,
      needDose: false,
      tip: "تباطؤ النبض العرضي (Bradycardie مع هبوط ضغط) خط علاجه الأول هو Atropine وريدياً."
    },
    {
      id: "sr4",
      who: "ريم (48 سنة) — وذمة رئوية حادة واحتقان شديد",
      rhythm: "تسرّع جيبي + صعوبة تنفس (OAP)",
      ecg: "M0,20 L20,20 L26,15 L32,20 L37,24 L43,6 L49,27 L55,20 L66,14 L74,20 L100,20 L106,15 L112,20 L117,24 L123,6 L129,27 L135,20 L146,14 L154,20 L320,20",
      bp: "175 / 100", spo2: "83%", hr: "124",
      opts: [
        "💉 Furosémide (Lasilix) IV + أكسجين + إجلاس",
        "💧 تسريب 1000mL سيروم ملحي سريع",
        "💊 إعطاء Salbutamol فقط بدون مدر"
      ],
      ans: 0,
      needDose: true,
      doseLabel: "جرعة Furosémide IV (mg)",
      minDose: 10,
      maxDose: 120,
      targetMin: 40,
      targetMax: 80,
      tip: "بالـ OAP مع ضغط مرتفع نعطي Furosémide 40–80mg IV لطرد السوائل من الرئتين مع أكسجين ووضعية الجلوس."
    }
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function readWeak() {
    try { return JSON.parse(w.localStorage.getItem(WEAK_K) || "{}") || {}; } catch (e) { return {}; }
  }
  function markWeak(id, ok) {
    var m = readWeak();
    if (ok) delete m[id];
    else m[id] = (m[id] | 0) + 1;
    try { w.localStorage.setItem(WEAK_K, JSON.stringify(m)); } catch (e) {}
  }

  function saveBest(key, sc) {
    try {
      var b = JSON.parse(w.localStorage.getItem(BEST_K) || "null") || {};
      var nw = (b[key] | 0) < sc;
      if (nw) { b[key] = sc; w.localStorage.setItem(BEST_K, JSON.stringify(b)); }
      return nw;
    } catch (e) { return false; }
  }
  function enterFs(area){if(!area._home){var sp=d.createElement("span");sp.id="garea-home";if(area.parentNode)area.parentNode.insertBefore(sp,area);area._home=sp;}area._prevY=w.scrollY||0;d.body.appendChild(area);area.hidden=false;area.classList.add("pg-fs");d.body.classList.add("nursin-game-fs");area.style.cssText="position:relative!important;z-index:2147483647!important;width:100%!important;max-width:none!important;min-height:100dvh!important;margin:0!important;border-radius:0!important;border:0!important;background:#061215!important;overflow:visible!important;box-sizing:border-box!important;display:block!important;";w.scrollTo(0,0);}
  function exitFs(area){area.classList.remove("pg-fs");d.body.classList.remove("nursin-game-fs");area.style.cssText="";if(area._home&&area._home.parentNode)area._home.parentNode.insertBefore(area,area._home);if(area._prevY)w.scrollTo(0,area._prevY);}
  function getBest(key) {
    try {
      var b = JSON.parse(w.localStorage.getItem(BEST_K) || "null") || {};
      return b[key] | 0;
    } catch (e) { return 0; }
  }

  function finishScreen(area, key, title, score, learned, replayFn) {
    var nb = saveBest(key, score);
    var pts = Math.min(20, score);
    var sumHtml = learned.length
      ? '<div class="pg-sum"><b>🧠 زبدة اللي علقت براسك اليوم:</b><ul>' +
        learned.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") +
        "</ul></div>"
      : "";
    area.innerHTML =
      '<div class="pg-wrap">' +
        "<h2>" + title + " — خلصت الجولة!</h2>" +
        '<p style="font-size:18px;margin:8px 0">النتيجة: <b>' + score + "</b>" + (nb ? " 🏆 <b>أحسن نتيجة جديدة!</b>" : " (الأفضل: " + getBest(key) + ")") + "</p>" +
        '<p class="small" id="gpts"></p>' +
        sumHtml +
        '<div class="sbtns" style="margin-top:14px">' +
          '<button type="button" class="pg-btn" id="pg-again">🔁 جولة جديدة</button>' +
          '<button type="button" class="pg-btn sec" data-back="1">🎮 كل الألعاب</button>' +
        "</div>" +
      "</div>";
    if (w.NursinStudy) {
      w.NursinStudy.activity("game", pts, title, d.getElementById("gpts"));
    }
    var finKey = function (e) {
      if (area.hidden || !d.getElementById("pg-again")) { d.removeEventListener("keydown", finKey); return; }
      if (e.key === "Escape") { e.preventDefault(); d.removeEventListener("keydown", finKey); exitFs(area); area.hidden = true; area.innerHTML = ""; }
      else if (e.key === "Enter" || e.key === "r" || e.key === "R") { e.preventDefault(); d.removeEventListener("keydown", finKey); replayFn(); }
    };
    d.addEventListener("keydown", finKey);
    var ag = d.getElementById("pg-again");
    if (ag) ag.onclick = function () { d.removeEventListener("keydown", finKey); replayFn(); };
    var bk = area.querySelector("[data-back]"); if (bk) bk.addEventListener("click", function () { d.removeEventListener("keydown", finKey); exitFs(area); area.hidden = true; area.innerHTML = ""; });
    var cb = d.querySelector('[data-progame="' + key + '"] .gbest');
    if (cb) cb.textContent = "أحسن نتيجة: " + getBest(key);
  }

  /* =====================================================================
     1. 🚑 فرز الطوارئ السريع (Triage Rush)
     ===================================================================== */
  function startTriage() {
    var area = d.getElementById("garea");
    if (!area) return;
    enterFs(area);

    var weak = readWeak();
    var deck = TRIAGE_ITEMS.slice().sort(function (a, b) { return (weak[b.id] | 0) - (weak[a.id] | 0); });
    deck = shuffle(deck).slice(0, 6);

    var idx = 0, score = 0, combo = 1, lives = 3, y = 8, speed = 0.75, paused = false;
    var learned = [];
    var raf = 0, lastT = Date.now(), keyBound = null;
    var lanes = ["❤️ القلب", "🧠 الأعصاب", "🚑 الإنعاش", "💊 الأدوية"];

    function render() {
      var item = deck[idx];
      area.innerHTML =
        '<div class="pg-wrap">' +
          '<div class="pg-top">' +
            '<div class="pg-title">🚑 فرز الطوارئ السريع</div>' +
            '<div class="pg-stats">' +
              '<span class="pg-pill">الحالة: <b>' + (idx + 1) + "/" + deck.length + "</b></span>" +
              '<span class="pg-pill">النقاط: <b id="tr-sc">' + score + "</b></span>" +
              '<span class="pg-pill gold">كومبو ×<b id="tr-cb">' + combo + "</b></span>" +
              '<span class="pg-pill" id="tr-hp">' + (lives === 3 ? "❤️❤️❤️" : lives === 2 ? "❤️❤️🤍" : lives === 1 ? "❤️🤍🤍" : "💔") + "</span>" +
              '<button type="button" class="btn gx" id="pg-exit" aria-label="إغلاق">✕</button>' +
            "</div>" +
          "</div>" +
          '<div class="pg-keys">' +
            '<span>⌨️ بالكيبورد: <span class="pg-kbd">←</span> القلب · <span class="pg-kbd">↑</span> الأعصاب · <span class="pg-kbd">↓</span> الإنعاش · <span class="pg-kbd">→</span> الأدوية (أو <span class="pg-kbd">1-4</span>)</span>' +
            '<span>📱 بالماوس/التليفون: اضغط عالقسم الصح</span>' +
          "</div>" +
          '<div class="tr-arena" id="tr-arena">' +
            '<div class="tr-card" id="tr-card" style="top:' + y + 'px"><b>' + esc(item.q) + "</b><small>" + esc(item.vit) + "</small></div>" +
            '<div class="tr-danger"></div>' +
          "</div>" +
          '<div class="tr-lanes" id="tr-lanes">' +
            lanes.map(function (l, i) {
              var k = ["←", "↑", "↓", "→"][i];
              return '<button type="button" class="tr-lane" data-lane="' + i + '"><span>' + l + '</span><span class="pg-kbd">' + (i + 1) + " / " + k + "</span></button>";
            }).join("") +
          "</div>" +
          '<div id="tr-fb"></div>' +
        "</div>";
    }

    function pickLane(ln) {
      if (paused || idx >= deck.length) return;
      paused = true;
      var item = deck[idx];
      var ok = ln === item.lane;
      markWeak(item.id, ok);
      if (learned.indexOf(item.tip) < 0) learned.push(item.tip);

      var btns = area.querySelectorAll(".tr-lane");
      for (var i = 0; i < btns.length; i++) {
        if (i === item.lane) btns[i].classList.add("ok");
        else if (i === ln && !ok) btns[i].classList.add("bad");
      }

      var fb = d.getElementById("tr-fb");
      if (ok) {
        score += 3 * combo;
        combo = Math.min(4, combo + 1);
        if (fb) fb.innerHTML = '<div class="pg-fb ok">✅ <b>صح!</b> 🧠 ثبتها براسك: ' + esc(item.tip) + "</div>";
      } else {
        combo = 1;
        lives--;
        if (fb) fb.innerHTML = '<div class="pg-fb bad">❌ <b>القسم الصح: ' + lanes[item.lane] + "</b><br>🧠 ثبتها براسك: " + esc(item.tip) + "</div>";
      }

      setTimeout(function () {
        idx++;
        if (lives <= 0 || idx >= deck.length) {
          cleanup();
          return finishScreen(area, "triage", "🚑 فرز الطوارئ السريع", score, learned, startTriage);
        }
        y = 8;
        paused = false;
        lastT = Date.now();
        render();
      }, ok ? 1200 : 2100);
    }

    function tick() {
      if (!d.getElementById("tr-card")) return;
      var now = Date.now();
      var dt = Math.min(100, now - lastT);
      lastT = now;
      if (!paused) {
        y += speed * (dt / 16);
        var card = d.getElementById("tr-card");
        var ar = d.getElementById("tr-arena");
        var lim = ar ? Math.max(120, ar.clientHeight - 85) : 200;
        if (card) card.style.top = y + "px";
        if (y >= lim) pickLane(-1);
      }
      raf = w.requestAnimationFrame ? w.requestAnimationFrame(tick) : setTimeout(tick, 30);
    }

    var sx = 0, sy = 0, swiping = false;
    function onTouchStart(e) {
      if (paused || !e.touches || !e.touches[0]) return;
      if (e.target && e.target.closest && e.target.closest("#tr-arena")) {
        sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiping = true;
      }
    }
    function onTouchEnd(e) {
      if (!swiping || paused || !e.changedTouches || !e.changedTouches[0]) { swiping = false; return; }
      swiping = false;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 36 && Math.abs(dy) < 36) return;
      if (Math.abs(dx) > Math.abs(dy)) pickLane(dx < 0 ? 0 : 3);
      else pickLane(dy < 0 ? 1 : 2);
    }

    function cleanup() {
      if (w.cancelAnimationFrame && raf) w.cancelAnimationFrame(raf);
      if (keyBound) d.removeEventListener("keydown", keyBound);
      area.removeEventListener("touchstart", onTouchStart);
      area.removeEventListener("touchend", onTouchEnd);
    }

    keyBound = function (e) {
      if (area.hidden || !d.getElementById("tr-lanes")) return;
      if (e.key === "Escape") { e.preventDefault(); cleanup(); exitFs(area); area.hidden = true; area.innerHTML = ""; return; }
      var map = { ArrowLeft: 0, "1": 0, ArrowUp: 1, "2": 1, ArrowDown: 2, "3": 2, ArrowRight: 3, "4": 3 };
      if (e.key in map) { e.preventDefault(); pickLane(map[e.key]); }
    };

    area.onclick = function (e) {
      var b = e.target.closest && e.target.closest("[data-lane]");
      if (b) return pickLane(+b.getAttribute("data-lane"));
      if (e.target.id === "pg-exit") { cleanup(); exitFs(area); area.hidden = true; area.innerHTML = ""; }
    };

    area.addEventListener("touchstart", onTouchStart, { passive: true });
    area.addEventListener("touchend", onTouchEnd, { passive: true });
    d.addEventListener("keydown", keyBound);
    render();
    area.scrollIntoView({ block: "start", behavior: "smooth" });
    raf = w.requestAnimationFrame ? w.requestAnimationFrame(tick) : setTimeout(tick, 30);
  }

  /* =====================================================================
     2. 🔍 محقّق التناقض — صيد الخطأ القاتل (Clinical Detective)
     ===================================================================== */
  function startDetective() {
    var area = d.getElementById("garea");
    if (!area) return;
    enterFs(area);

    var weak = readWeak();
    var cases = DETECTIVE_CASES.slice().sort(function (a, b) { return (weak[b.id] | 0) - (weak[a.id] | 0); });
    cases = shuffle(cases).slice(0, 5);

    var idx = 0, score = 0, sel = -1, locked = false, learned = [], keyBound = null;

    function render() {
      var prevY = w.scrollY || 0;
      var c = cases[idx];
      area.innerHTML =
        '<div class="pg-wrap">' +
          '<div class="pg-top">' +
            '<div class="pg-title">🔍 محقّق التناقض — صيد الخطأ</div>' +
            '<div class="pg-stats">' +
              '<span class="pg-pill">الملف: <b>' + (idx + 1) + "/" + cases.length + "</b></span>" +
              '<span class="pg-pill">النقاط: <b>' + score + "</b></span>" +
              '<button type="button" class="btn gx" id="pg-exit" aria-label="إغلاق">✕</button>' +
            "</div>" +
          "</div>" +
          '<p style="margin:6px 0;font-weight:700;color:#fde68a">📋 ' + esc(c.title) + "</p>" +
          '<div class="pg-keys"><span>⌨️ بالكيبورد: أرقام <span class="pg-kbd">1-4</span> للتحديد + <span class="pg-kbd">Enter</span> للإدانة · 🖱️ أو اكبس عالبطاقة الغلط</span></div>' +
          '<div class="dt-grid" id="dt-grid">' +
            c.cards.map(function (cd, i) {
              return '<button type="button" class="dt-card' + (sel === i ? " sel" : "") + '" data-dt="' + i + '">' +
                '<div class="dt-tag"><span>' + esc(cd.lbl) + '</span><span class="pg-kbd">' + (i + 1) + "</span></div>" +
                '<div style="font-size:14px;line-height:1.5">' + esc(cd.txt) + "</div>" +
              "</button>";
            }).join("") +
          "</div>" +
          '<div style="display:flex;justify-content:flex-end;gap:8px">' +
            '<button type="button" class="pg-btn" id="dt-go"' + (sel < 0 ? " disabled" : "") + ">🚨 إدانة هذا الخطأ (Enter)</button>" +
          "</div>" +
          '<div id="dt-fb"></div>' +
        "</div>";
      w.scrollTo(0, prevY);
    }

    function submit() {
      if (locked || sel < 0) return;
      locked = true;
      var c = cases[idx];
      var picked = c.cards[sel];
      var ok = !!(picked && picked.bad);
      markWeak(c.id, ok);
      if (learned.indexOf(c.tip) < 0) learned.push(c.tip);

      var btns = area.querySelectorAll(".dt-card");
      for (var i = 0; i < btns.length; i++) {
        if (c.cards[i].bad) btns[i].classList.add("ok");
        else if (i === sel && !ok) btns[i].classList.add("bad");
      }

      if (ok) score += 4;
      var fb = d.getElementById("dt-fb");
      if (fb) {
        fb.innerHTML = '<div class="pg-fb ' + (ok ? "ok" : "bad") + '">' +
          (ok ? "✅ <b>صِدت الخطأ القاتل!</b>" : "❌ <b>مش هيدي الغلطة!</b>") +
          "<br>🧠 ثبتها براسك: " + esc(c.tip) +
          '<div style="margin-top:8px"><button type="button" class="pg-btn" id="dt-nx">الملف التالي ⬅️</button></div></div>';
      }
      var nx = d.getElementById("dt-nx");
      if (nx) nx.onclick = nextCase;
    }

    function nextCase() {
      idx++;
      if (idx >= cases.length) {
        cleanup();
        return finishScreen(area, "detective", "🔍 محقّق التناقض", score, learned, startDetective);
      }
      sel = -1; locked = false; render();
    }

    function cleanup() {
      if (keyBound) d.removeEventListener("keydown", keyBound);
    }

    keyBound = function (e) {
      if (area.hidden || !d.getElementById("dt-grid")) return;
      if (e.key === "Escape") { e.preventDefault(); cleanup(); exitFs(area); area.hidden = true; area.innerHTML = ""; return; }
      if (e.key >= "1" && e.key <= "4") {
        if (locked) return;
        e.preventDefault();
        sel = Number(e.key) - 1;
        render();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (locked) nextCase();
        else submit();
      }
    };

    area.onclick = function (e) {
      var cd = e.target.closest && e.target.closest("[data-dt]");
      if (cd && !locked) {
        var i = +cd.getAttribute("data-dt");
        if (sel === i) submit();
        else { sel = i; render(); }
        return;
      }
      if (e.target.id === "dt-go") return submit();
      if (e.target.id === "pg-exit") { cleanup(); exitFs(area); area.hidden = true; area.innerHTML = ""; }
    };

    d.addEventListener("keydown", keyBound);
    render();
    area.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  /* =====================================================================
     3. ⚡ غرفة الصدمة — نبض وجرعة (Shock Room)
     ===================================================================== */
  function startShockRoom() {
    var area = d.getElementById("garea");
    if (!area) return;
    enterFs(area);

    var cases = shuffle(SHOCK_CASES);
    var idx = 0, score = 0, pick = 0, dose = 0, locked = false, learned = [], keyBound = null;

    function initCase() {
      var c = cases[idx];
      pick = 0;
      locked = false;
      dose = c.needDose ? c.minDose : 0;
    }

    function render() {
      var prevY = w.scrollY || 0;
      var c = cases[idx];
      var step = c.needDose ? (c.maxDose <= 2 ? 0.05 : 5) : 1;
      area.innerHTML =
        '<div class="pg-wrap">' +
          '<div class="pg-top">' +
            '<div class="pg-title">⚡ غرفة الصدمة — نبض وجرعة</div>' +
            '<div class="pg-stats">' +
              '<span class="pg-pill">المريض: <b>' + (idx + 1) + "/" + cases.length + "</b></span>" +
              '<span class="pg-pill">النقاط: <b>' + score + "</b></span>" +
              '<button type="button" class="btn gx" id="pg-exit" aria-label="إغلاق">✕</button>' +
            "</div>" +
          "</div>" +
          '<p style="margin:6px 0;font-weight:700;color:#fde68a">🏥 ' + esc(c.who) + "</p>" +
          '<div class="pg-keys"><span>⌨️ بالكيبورد: <span class="pg-kbd">1-3</span> لاختيار التدخّل · <span class="pg-kbd">↑ ↓</span> للجرعة · <span class="pg-kbd">Space</span> للتنفيذ / الصدمة</span></div>' +
          '<div class="sr-grid" id="sr-grid">' +
            '<div class="sr-mon">' +
              '<div style="font-size:12px;color:#5eead4;font-weight:800;margin-bottom:6px">' + esc(c.rhythm) + "</div>" +
              '<svg viewBox="0 0 320 34" preserveAspectRatio="none" style="width:100%;height:48px"><path fill="none" stroke="#2dd4bf" stroke-width="2.2" d="' + c.ecg + '"/></svg>' +
              '<div class="sr-vitals">' +
                '<div class="sr-v"><small>BP الضغط</small><br><b dir="ltr">' + esc(c.bp) + "</b></div>" +
                '<div class="sr-v"><small>HR النبض</small><br><b dir="ltr">' + esc(c.hr) + "</b></div>" +
                '<div class="sr-v"><small>SpO2 الأكسجة</small><br><b dir="ltr">' + esc(c.spo2) + "</b></div>" +
              "</div>" +
            "</div>" +
            '<div class="sr-pump">' +
              c.opts.map(function (o, i) {
                return '<button type="button" class="sr-act' + (pick === i ? " sel" : "") + '" data-sr="' + i + '"><span>' + esc(o) + '</span><span class="pg-kbd">' + (i + 1) + "</span></button>";
              }).join("") +
              (c.needDose
                ? '<div style="margin-top:6px;padding:8px;border-radius:10px;background:rgba(0,0,0,0.3)">' +
                    '<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>' + esc(c.doseLabel) + '</span><b id="sr-dv" dir="ltr">' + dose + "</b></div>" +
                    '<input id="sr-rng" type="range" min="' + c.minDose + '" max="' + c.maxDose + '" step="' + step + '" value="' + dose + '" style="width:100%">' +
                  "</div>"
                : "") +
              '<button type="button" class="pg-btn shock" id="sr-fire">⚡ تنفيذ / صدمة (Space)</button>' +
            "</div>" +
          "</div>" +
          '<div id="sr-fb"></div>' +
        "</div>";

      w.scrollTo(0, prevY);
      var rng = d.getElementById("sr-rng");
      if (rng) {
        rng.oninput = function () {
          dose = Number(rng.value);
          var dv = d.getElementById("sr-dv");
          if (dv) dv.textContent = dose;
        };
      }
    }

    function fire() {
      if (locked) return;
      locked = true;
      var c = cases[idx];
      var actionOk = pick === c.ans;
      var doseOk = !c.needDose || (dose >= c.targetMin && dose <= c.targetMax);
      var ok = actionOk && doseOk;
      markWeak(c.id, ok);
      if (learned.indexOf(c.tip) < 0) learned.push(c.tip);

      var btns = area.querySelectorAll(".sr-act");
      for (var i = 0; i < btns.length; i++) {
        if (i === c.ans) btns[i].classList.add("ok");
        else if (i === pick && !actionOk) btns[i].classList.add("bad");
      }

      if (ok) score += 5;
      var msg = ok
        ? "✅ <b>تم إنقاذ المريض وعاد النظم طبيعي!</b>"
        : (!actionOk
          ? "❌ <b>التدخّل الصح: " + esc(c.opts[c.ans]) + "</b>"
          : "⚠️ <b>الإجراء صح بس الجرعة خارج النطاق الآمن (" + c.targetMin + "–" + c.targetMax + ")!</b>");

      var fb = d.getElementById("sr-fb");
      if (fb) {
        fb.innerHTML = '<div class="pg-fb ' + (ok ? "ok" : "bad") + '">' + msg +
          "<br>🧠 ثبتها براسك: " + esc(c.tip) +
          '<div style="margin-top:8px"><button type="button" class="pg-btn" id="sr-nx">الحالة التالية ⬅️</button></div></div>';
      }
      var nx = d.getElementById("sr-nx");
      if (nx) nx.onclick = nextCase;
    }

    function nextCase() {
      idx++;
      if (idx >= cases.length) {
        cleanup();
        return finishScreen(area, "shockroom", "⚡ غرفة الصدمة", score, learned, startShockRoom);
      }
      initCase();
      render();
    }

    function cleanup() {
      if (keyBound) d.removeEventListener("keydown", keyBound);
    }

    keyBound = function (e) {
      if (area.hidden || !d.getElementById("sr-grid")) return;
      if (e.key === "Escape") { e.preventDefault(); cleanup(); exitFs(area); area.hidden = true; area.innerHTML = ""; return; }
      if (e.key >= "1" && e.key <= "3") {
        if (locked) return;
        e.preventDefault();
        pick = Number(e.key) - 1;
        render();
      } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !locked) {
        var rng = d.getElementById("sr-rng");
        if (!rng) return;
        e.preventDefault();
        var st = Number(rng.step || 1);
        dose = Number(rng.value) + (e.key === "ArrowUp" ? st : -st);
        dose = Math.max(Number(rng.min), Math.min(Number(rng.max), Math.round(dose * 100) / 100));
        rng.value = dose;
        var dv = d.getElementById("sr-dv");
        if (dv) dv.textContent = dose;
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (locked) nextCase();
        else fire();
      }
    };

    area.onclick = function (e) {
      var b = e.target.closest && e.target.closest("[data-sr]");
      if (b && !locked) { pick = +b.getAttribute("data-sr"); render(); return; }
      if (e.target.id === "sr-fire") return fire();
      if (e.target.id === "pg-exit") { cleanup(); exitFs(area); area.hidden = true; area.innerHTML = ""; }
    };

    d.addEventListener("keydown", keyBound);
    initCase();
    render();
    area.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function wire() {
    var map = { triage: startTriage, detective: startDetective, shockroom: startShockRoom };
    var cards = d.querySelectorAll("[data-progame]");
    for (var i = 0; i < cards.length; i++) {
      (function (btn) {
        var k = btn.getAttribute("data-progame");
        var bb = btn.querySelector(".gbest");
        if (bb) bb.textContent = "أحسن نتيجة: " + getBest(k);
        btn.addEventListener("click", function () {
          if (map[k]) map[k]();
        });
      })(cards[i]);
    }
  }

  w.NursinProGames = { triage: startTriage, detective: startDetective, shockroom: startShockRoom };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", wire);
  else wire();
})(window, document);
