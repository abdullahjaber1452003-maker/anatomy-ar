/* assets/link-game.js — 🔗 سلسلة الإنقاذ (ربط الدروس)
   Cross-lesson clinical chain game: Mac Keyboard (1-4, Arrows/Tab, Space) + Mouse SVG connections & Phone Tap-to-Connect.
   Strict ES5 (iOS 12 safe). */
(function (w, d) {
  "use strict";
  if (w.NursinLinkGame) return;

  var BEST_K = "nursin_games_v1";
  var WEAK_K = "nursin_link_weak_v1";

  var CHAINS = [
    {
      id: "idm",
      subj: "القلب + الأدوية + الإنعاش",
      cols: [
        "ألم صدري ضاغط يمتد لليد اليسرى + ارتفاع ST",
        "احتشاء عضلة القلب الحاد (IDM)",
        "Aspirine + Héparine + Trinitrine (حسب الضغط)",
        "تخطيط قلب مستمر ECG ومراقبة علامات النزيف"
      ],
      x: "الجلطة القلبية (IDM) تحتاج تمييع فوري بالأسبرين والهيبارين مع مراقبة الـ ECG المستمر."
    },
    {
      id: "avc_h",
      subj: "الأعصاب + الإنعاش + الرعاية",
      cols: [
        "صداع صاعق مفاجئ + تقيؤ + هبوط وعي (GCS 8)",
        "نزيف دماغي حاد (AVC hémorragique)",
        "إيقاف المميعات فوراً + حماية مجرى الهواء / Intubation",
        "رفع رأس السرير 30° ومراقبة الحدقتين والـ GCS"
      ],
      x: "بالنزيف الدماغي ممنوع المميعات، والأولوية لحماية مجرى الهواء ووضعية 30° لتخفيف الضغط داخل القحف."
    },
    {
      id: "asthme",
      subj: "الطوارئ + الأدوية + Henderson",
      cols: [
        "ضيق تنفس حاد + صفير (Sibilants) + SpO2 88%",
        "نوبة ربو حادة (Crise d'asthme aiguë)",
        "تبخيرة Salbutamol (Ventoline) + Corticoïdes",
        "وضعية نصف جالس (Semi-Fowler) ومراقبة الأكسجة"
      ],
      x: "موسّع القصبات السريع بالاستنشاق مع وضعية الجلوس يفتح الشعب الهوائية فوراً."
    },
    {
      id: "ep",
      subj: "القلب + الإنعاش + الأدوية",
      cols: [
        "ضيق تنفس مفاجئ + ألم جنبي + تسرع نبض بعد عملية",
        "انصمام رئوي حاد (Embolie pulmonaire)",
        "أكسجين فوري + مضادات تخثر (Héparine / HBPM)",
        "راحة تامة بالسرير ومراقبة SpO2 والضغط"
      ],
      x: "الانصمام الرئوي حالة طارئة بعد الجراحة أو الرقود الطويل، وعلاجه الأساسي الأكسجين والهيبارين."
    },
    {
      id: "sepsis",
      subj: "الإنعاش + الأدوية + المراقبة",
      cols: [
        "حرارة 39.5° + هبوط ضغط 78/45 + تسرّع نبض",
        "صدمة إنتانية (Choc septique)",
        "سوائل وريدية + Noradrénaline + مضادات حيوية واسعة",
        "مراقبة الصادر البولي (Diurèse) والعلامات الحيوية"
      ],
      x: "الصدمة الإنتانية تتطلب إنعاشاً بالسوائل ودعم الضغط بـ Noradrénaline مع مضاد حيوي سريع."
    },
    {
      id: "oap",
      subj: "القلب + الأدوية + الرعاية",
      cols: [
        "ضيق تنفس ليلي + قشع رغوي وردي + خراخر رئوية",
        "وذمة رئوية حادة (OAP)",
        "مدر بولي وريدي Furosémide (Lasilix) + أكسجين",
        "إجلاس المريض مع تدلي الساقين ومراقبة البول"
      ],
      x: "بالـ OAP السوائل تتجمع بالرئتين، لذلك نعطي Lasilix لطرد السوائل مع إجلاس المريض."
    },
    {
      id: "hypok",
      subj: "الأدوية + القلب + الإنعاش",
      cols: [
        "ضعف عضلي + تسطّح موجة T + ظهور موجة U",
        "نقص بوتاسيوم الدم (Hypokaliémie)",
        "تعويض KCl ببطء شديد عبر مضخة تسريب",
        "مراقبة مستمرة للـ ECG (ممنوع حقن KCl وريدياً مباشرة)"
      ],
      x: "حقن البوتاسيوم KCl مباشرة بالوريد يسبّب توقف قلب فوري، يجب دائماً تخفيفه وإعطاؤه ببطء."
    },
    {
      id: "anaph",
      subj: "الطوارئ + الأدوية + المراقبة",
      cols: [
        "تورّم شفاه + صرير حنجري + هبوط ضغط بعد مضاد حيوي",
        "صدمة تحسسية (Choc anaphylactique)",
        "حقن Adrénaline عضلياً فوراً (IM)",
        "إيقاف الدواء المسبّب فوراً ومراقبة مجرى التنفس"
      ],
      x: "الأدرينالين العضلي (IM) هو خط الدفاع الأول والمنقذ للحياة في الصدمة التحسسية."
    },
    {
      id: "htic",
      subj: "الأعصاب + الإنعاش + الرعاية",
      cols: [
        "تباطؤ نبض + ارتفاع ضغط + عدم انتظام تنفس (Cushing)",
        "ارتفاع الضغط داخل القحف (HTIC)",
        "Mannitol وريدي + تجنّب السوائل زائدة الحجم",
        "إبقاء الرأس بزاوية 30° على خط الوسط ومراقبة الحدقتين"
      ],
      x: "ثلاثي كوشينغ علامة خطر لارتفاع الضغط داخل الجمجمة ويستدعي Mannitol ووضعية رأس 30°."
    },
    {
      id: "aki",
      subj: "الأدوية + الشيخوخة + الرعاية",
      cols: [
        "ارتفاع الكرياتينين + شحّ بول (Oligurie) + جفاف",
        "قصور كلوي حاد (IRA / AKI)",
        "إيقاف الأدوية السامة للكلى (NSAIDs) + إماهة محسوبة",
        "قياس مدخول ومخرج السوائل بدقة يومياً"
      ],
      x: "مضادات الالتهاب (NSAIDs) تزيد تدهور الكلى في القصور الكلوي ويجب إيقافها فوراً."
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
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function readWeak() {
    try { return JSON.parse(w.localStorage.getItem(WEAK_K) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveWeak(map) {
    try { w.localStorage.setItem(WEAK_K, JSON.stringify(map)); } catch (e) {}
  }

  function saveBest(sc) {
    try {
      var b = JSON.parse(w.localStorage.getItem(BEST_K) || "null") || {};
      var nw = (b.link | 0) < sc;
      if (nw) {
        b.link = sc;
        w.localStorage.setItem(BEST_K, JSON.stringify(b));
      }
      return nw;
    } catch (e) { return false; }
  }

  function enterFs(area){if(!area._home){var sp=d.createElement("span");sp.id="garea-home";if(area.parentNode)area.parentNode.insertBefore(sp,area);area._home=sp;}area._prevY=w.scrollY||0;d.body.appendChild(area);area.hidden=false;area.classList.add("pg-fs");d.body.classList.add("nursin-game-fs");area.style.cssText="position:relative!important;z-index:2147483647!important;width:100%!important;max-width:none!important;min-height:100dvh!important;margin:0!important;border-radius:0!important;border:0!important;background:#061215!important;overflow:visible!important;box-sizing:border-box!important;display:block!important;";w.scrollTo(0,0);}
  function exitFs(area){area.classList.remove("pg-fs");d.body.classList.remove("nursin-game-fs");area.style.cssText="";if(area._home&&area._home.parentNode)area._home.parentNode.insertBefore(area,area._home);if(area._prevY)w.scrollTo(0,area._prevY);}
  function getBest() {
    try {
      var b = JSON.parse(w.localStorage.getItem(BEST_K) || "null") || {};
      return b.link | 0;
    } catch (e) { return 0; }
  }

  function openLinkGame() {
    var area = d.getElementById("garea");
    if (!area) return;
    enterFs(area);

    var weak = readWeak();
    var pool = CHAINS.slice().sort(function (a, b) {
      return (weak[b.id] | 0) - (weak[a.id] | 0);
    });
    var rounds = shuffle(pool.slice(0, 6)).slice(0, 5);
    var ri = 0;
    var score = 0;
    var combo = 1;
    var activeCol = 0;
    var picks = [-1, -1, -1, -1];
    var colsData = [[], [], [], []];
    var locked = false;
    var timeLeft = 90;
    var timer = 0;

    function buildRound() {
      var target = rounds[ri];
      var decoys = shuffle(CHAINS.filter(function (c) { return c.id !== target.id; })).slice(0, 2);
      var group = [target].concat(decoys);
      colsData = [[], [], [], []];
      for (var c = 0; c < 4; c++) {
        var items = group.map(function (g) { return { id: g.id, text: g.cols[c] }; });
        colsData[c] = shuffle(items);
      }
      picks = [-1, -1, -1, -1];
      activeCol = 0;
      locked = false;
    }

    function drawLines() {
      var svg = d.getElementById("lg-svg");
      var board = d.getElementById("lg-board");
      if (!svg || !board) return;
      var br = board.getBoundingClientRect();
      var paths = "";
      for (var c = 0; c < 3; c++) {
        if (picks[c] < 0 || picks[c + 1] < 0) continue;
        var elA = board.querySelector('.lg-card[data-c="' + c + '"][data-i="' + picks[c] + '"]');
        var elB = board.querySelector('.lg-card[data-c="' + (c + 1) + '"][data-i="' + picks[c + 1] + '"]');
        if (!elA || !elB) continue;
        var ra = elA.getBoundingClientRect();
        var rb = elB.getBoundingClientRect();
        var x1 = ra.left - br.left;
        var y1 = ra.top - br.top + ra.height / 2;
        var x2 = rb.right - br.left;
        var y2 = rb.top - br.top + rb.height / 2;
        var mx = (x1 + x2) / 2;
        paths += '<path d="M ' + x1 + " " + y1 + " C " + mx + " " + y1 + ", " + mx + " " + y2 + ", " + x2 + " " + y2 +
          '" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" opacity="0.9"/>';
      }
      svg.innerHTML = paths;
    }

    function render() {
      var prevY = w.scrollY || 0;
      var target = rounds[ri];
      var labels = ["1. الأعراض", "2. التشخيص", "3. الدواء / التدخّل", "4. الرعاية التمريضية"];
      var allPicked = picks[0] >= 0 && picks[1] >= 0 && picks[2] >= 0 && picks[3] >= 0;

      var colsHtml = "";
      for (var c = 0; c < 4; c++) {
        var cardsHtml = "";
        for (var i = 0; i < colsData[c].length; i++) {
          var item = colsData[c][i];
          var cls = "lg-card" + (picks[c] === i ? " sel" : "");
          cardsHtml += '<button type="button" class="' + cls + '" data-c="' + c + '" data-i="' + i + '">' +
            '<span>' + esc(item.text) + '</span>' +
            '<span class="lg-k" dir="ltr">' + (i + 1) + "</span>" +
            "</button>";
        }
        colsHtml += '<div class="lg-col' + (activeCol === c ? " active" : "") + '" data-col="' + c + '">' +
          '<div class="lg-col-h">' + labels[c] + "</div>" + cardsHtml + "</div>";
      }

      area.innerHTML =
        '<div class="lg-wrap">' +
          '<div class="lg-top">' +
            '<div class="lg-title">🔗 سلسلة الإنقاذ — ربط الدروس <small style="font-weight:500;opacity:.75">(' + esc(target.subj) + ")</small></div>" +
            '<div class="lg-stats">' +
              '<span class="lg-pill">الحالة: <b>' + (ri + 1) + "/" + rounds.length + "</b></span>" +
              '<span class="lg-pill">النقاط: <b id="lg-sc">' + score + "</b></span>" +
              '<span class="lg-pill combo">مضاعف ×' + combo + "</span>" +
              '<span class="lg-pill" dir="ltr">⏱️ <b id="lg-tm">' + timeLeft + "s</b></span>" +
              '<button type="button" class="btn gx" id="lg-exit" aria-label="إغلاق">✕</button>' +
            "</div>" +
          "</div>" +
          '<div class="lg-ecg">' +
            '<span style="font-size:12px;color:#5eead4;font-weight:700">ECG LIVE</span>' +
            '<svg viewBox="0 0 320 30" preserveAspectRatio="none"><path class="lg-ecg-line" d="M0,16 L40,16 L46,12 L52,16 L58,16 L62,21 L68,4 L74,26 L79,16 L90,16 L96,11 L104,16 L150,16 L156,12 L162,16 L168,16 L172,21 L178,4 L184,26 L189,16 L200,16 L206,11 L214,16 L320,16"/></svg>' +
            '<span style="font-size:12px;color:#fde68a">78 bpm</span>' +
          "</div>" +
          '<div class="lg-hintbar">' +
            '<span>🎯 <b>المهمة:</b> اربط الـ ٤ حلقات لنفس المريض (أعراض ← تشخيص ← دوا ← رعاية)</span>' +
            '<span>⌨️ كيبورد: <kbd>1-3</kbd> اختيار (وينتقل تلقائياً) · <kbd>← →</kbd> تنقل · <kbd>Space</kbd> تحقق · <kbd>Esc</kbd> خروج</span>' +
          "</div>" +
          '<div class="lg-board" id="lg-board">' +
            '<svg class="lg-svg" id="lg-svg"></svg>' +
            colsHtml +
          "</div>" +
          '<div class="lg-foot">' +
            '<button type="button" class="lg-btn sec" id="lg-hint">💡 تلميح</button>' +
            '<button type="button" class="lg-btn" id="lg-check"' + (allPicked ? "" : " disabled") + ">✅ تحقّق من السلسلة (Space)</button>" +
          "</div>" +
          '<div id="lg-fb"></div>' +
        "</div>";

      w.scrollTo(0, prevY);
      setTimeout(drawLines, 20);
    }

    function selectCard(c, i) {
      if (locked) return;
      picks[c] = i;
      if (c < 3 && picks[c + 1] < 0) activeCol = c + 1;
      render();
    }

    function checkChain() {
      if (locked) return;
      if (picks[0] < 0 || picks[1] < 0 || picks[2] < 0 || picks[3] < 0) return;
      locked = true;
      var target = rounds[ri];
      var allRight = true;
      for (var c = 0; c < 4; c++) {
        var picked = colsData[c][picks[c]];
        var btn = area.querySelector('.lg-card[data-c="' + c + '"][data-i="' + picks[c] + '"]');
        if (picked && picked.id === target.id) {
          if (btn) btn.classList.add("ok");
        } else {
          allRight = false;
          if (btn) btn.classList.add("bad");
          for (var j = 0; j < colsData[c].length; j++) {
            if (colsData[c][j].id === target.id) {
              var rb = area.querySelector('.lg-card[data-c="' + c + '"][data-i="' + j + '"]');
              if (rb) rb.classList.add("ok");
            }
          }
        }
      }

      var fb = d.getElementById("lg-fb");
      if (allRight) {
        score += 4 * combo;
        combo = Math.min(3, combo + 1);
        if (weak[target.id]) { delete weak[target.id]; saveWeak(weak); }
        if (fb) fb.innerHTML = '<div class="lg-fb ok">✅ <b>سلسلة مثالية!</b> 💡 ' + esc(target.x) + '</div>';
      } else {
        combo = 1;
        weak[target.id] = (weak[target.id] | 0) + 1;
        saveWeak(weak);
        if (fb) fb.innerHTML = '<div class="lg-fb bad">❌ <b>في رابط غلط بالسلسلة:</b><br>✅ الصح: ' +
          target.cols.map(esc).join(" ← ") + "<br>💡 " + esc(target.x) +
          '<div style="margin-top:8px"><button type="button" class="lg-btn" id="lg-next">كمّل ⬅️</button></div></div>';
      }

      var goNext = function () {
        ri++;
        if (ri >= rounds.length) return finishGame();
        buildRound();
        render();
      };

      if (allRight) {
        setTimeout(goNext, 1400);
      } else {
        var nx = d.getElementById("lg-next");
        if (nx) nx.onclick = goNext;
      }
    }

    function doExitFs() { exitFs(area); }
    function finishGame() {
      clearInterval(timer);
      d.removeEventListener("keydown", onKey);
      var nb = saveBest(score);
      var pts = Math.min(20, score);
      area.innerHTML =
        '<div class="lg-wrap">' +
          '<h2>🔗 سلسلة الإنقاذ — خلصت الجولة!</h2>' +
          '<p style="font-size:18px;margin:10px 0">جمّعت <b>' + score + "</b> نقطة" + (nb ? " 🏆 <b>أحسن نتيجة جديدة!</b>" : " (أحسن نتيجة: " + getBest() + ")") + "</p>" +
          '<p class="small" id="gpts"></p>' +
          '<div class="sbtns" style="margin-top:14px">' +
            '<button type="button" class="lg-btn" id="lg-again">🔁 جولة جديدة</button>' +
            '<button type="button" class="lg-btn sec" data-back="1">🎮 كل الألعاب</button>' +
          "</div>" +
        "</div>";
      if (w.NursinStudy) {
        w.NursinStudy.activity("game", pts, "سلسلة الإنقاذ", d.getElementById("gpts"));
      }
      var finKey = function (e) {
        if (area.hidden || !d.getElementById("lg-again")) { d.removeEventListener("keydown", finKey); return; }
        if (e.key === "Escape") { e.preventDefault(); d.removeEventListener("keydown", finKey); doExitFs(); area.hidden = true; area.innerHTML = ""; }
        else if (e.key === "Enter" || e.key === "r" || e.key === "R") { e.preventDefault(); d.removeEventListener("keydown", finKey); openLinkGame(); }
      };
      d.addEventListener("keydown", finKey);
      var ag = d.getElementById("lg-again");
      if (ag) ag.onclick = function () { d.removeEventListener("keydown", finKey); openLinkGame(); };
      var bk = area.querySelector("[data-back]");
      if (bk) bk.addEventListener("click", function () { d.removeEventListener("keydown", finKey); doExitFs(); area.hidden = true; area.innerHTML = ""; });
      var cardBest = d.querySelector('[data-linkgame] .gbest');
      if (cardBest) cardBest.textContent = "أحسن نتيجة: " + getBest();
    }

    function onKey(e) {
      if (area.hidden || !d.getElementById("lg-board")) return;
      var k = e.key;
      if (k === "1" || k === "2" || k === "3") {
        var idx = Number(k) - 1;
        if (colsData[activeCol] && colsData[activeCol][idx]) {
          e.preventDefault();
          selectCard(activeCol, idx);
        }
      } else if (k === "ArrowLeft") {
        e.preventDefault();
        activeCol = Math.min(3, activeCol + 1);
        render();
      } else if (k === "ArrowRight") {
        e.preventDefault();
        activeCol = Math.max(0, activeCol - 1);
        render();
      } else if (k === "Escape") {
        e.preventDefault(); clearInterval(timer); d.removeEventListener("keydown", onKey); doExitFs(); area.hidden = true; area.innerHTML = "";
      } else if (k === " " || k === "Enter") {
        if (picks[0] >= 0 && picks[1] >= 0 && picks[2] >= 0 && picks[3] >= 0) {
          e.preventDefault();
          checkChain();
        }
      }
    }

    area.onclick = function (e) {
      var card = e.target.closest && e.target.closest(".lg-card");
      if (card) return selectCard(+card.getAttribute("data-c"), +card.getAttribute("data-i"));
      if (e.target.id === "lg-check") return checkChain();
      if (e.target.id === "lg-hint") {
        var target = rounds[ri];
        for (var j = 0; j < colsData[activeCol].length; j++) {
          if (colsData[activeCol][j].id === target.id) {
            selectCard(activeCol, j);
            break;
          }
        }
      }
      if (e.target.id === "lg-exit") {
        clearInterval(timer);
        d.removeEventListener("keydown", onKey);
        doExitFs(); area.hidden = true; area.innerHTML = "";
      }
    };

    d.addEventListener("keydown", onKey);
    buildRound();
    render();

    clearInterval(timer);
    timer = setInterval(function () {
      if (locked) return;
      timeLeft--;
      var el = d.getElementById("lg-tm");
      if (el) el.textContent = timeLeft + "s";
      if (timeLeft <= 0) finishGame();
    }, 1000);
  }

  function wireCard() {
    var btn = d.querySelector("[data-linkgame]");
    if (!btn) return;
    var bb = btn.querySelector(".gbest");
    if (bb) bb.textContent = "أحسن نتيجة: " + getBest();
    btn.addEventListener("click", openLinkGame);
  }

  w.NursinLinkGame = { open: openLinkGame };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", wireCard);
  else wireCard();
})(window, document);
