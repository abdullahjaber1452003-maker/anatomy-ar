/* 🏥 بيانات محطة التمريض الذكية — assets/ward-data.js
   Strict ES5 100% (iOS 12+ safe: var & function only).
   Connects to assets/trio.js, nursin_weekly_wrong_v1, nursin_weekly_exam_v1,
   window.QUIZ, window.LT_EXAMS_QUIZ, and persists nursin_ward_memory_v1. */
(function (w, d) {
  "use strict";
  if (w.NursinWardData) return;

  var MEM_K = "nursin_ward_memory_v1";
  var WRONG_K = "nursin_weekly_wrong_v1";
  var EXAM_K = "nursin_weekly_exam_v1";
  var WEAK_K = "nursin_weak_v1";

  function lsGet(k, def) {
    try {
      var v = JSON.parse(w.localStorage.getItem(k) || "null");
      return v != null ? v : def;
    } catch (e) {
      return def;
    }
  }
  function lsSet(k, v) {
    try {
      w.localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch (e) {
      return false;
    }
  }
  function todayKey() {
    try {
      return new Date().toISOString().slice(0, 10);
    } catch (e) {
      return "2026-01-01";
    }
  }

  /* ---- Ward Memory (Sync-Ready Schema) ---- */
  function loadMemory() {
    var m = lsGet(MEM_K, null);
    if (!m || typeof m !== "object") {
      m = {
        v: 1,
        at: Date.now(),
        streak: 1,
        lastDay: todayKey(),
        corrected: 0,
        answered: 0,
        right: 0,
        tenMinDone: 0,
        inboxDecisions: {},
        weakTopics: {}
      };
    }
    if (!m.inboxDecisions) m.inboxDecisions = {};
    if (!m.weakTopics) m.weakTopics = {};
    return m;
  }

  function saveMemory(m) {
    m.v = 1;
    m.at = Date.now();
    var td = todayKey();
    if (m.lastDay !== td) {
      m.streak = (m.streak | 0) + 1;
      m.lastDay = td;
    }
    lsSet(MEM_K, m);
    try {
      d.dispatchEvent(new CustomEvent("nursin:ward-update"));
    } catch (e) {}
    return m;
  }

  function recordAnswer(isRight, topicKey) {
    var m = loadMemory();
    m.answered = (m.answered | 0) + 1;
    if (isRight) {
      m.right = (m.right | 0) + 1;
      m.corrected = (m.corrected | 0) + 1;
    } else if (topicKey) {
      m.weakTopics[topicKey] = (m.weakTopics[topicKey] | 0) + 1;
    }
    return saveMemory(m);
  }

  function setInboxDecision(id, decision) {
    var m = loadMemory();
    m.inboxDecisions[id] = { d: decision, ts: Date.now() };
    if (decision === "done") m.corrected = (m.corrected | 0) + 1;
    return saveMemory(m);
  }

  /* ---- 5 Connected Ward Zones (normalized 0..1 coordinates) ---- */
  var ZONES = [
    { id: "er",       name: "طوارئ ER",              sub: "حالات حرجة",      x: 0.04, y: 0.06, w: 0.42, h: 0.40, col: "#f43f5e", bg: "rgba(244,63,94,0.10)" },
    { id: "icu",      name: "العناية المركزة ICU",   sub: "مراقبة ECG",      x: 0.54, y: 0.06, w: 0.42, h: 0.40, col: "#f59e0b", bg: "rgba(245,158,11,0.10)" },
    { id: "pharmacy", name: "صيدلية الجناح",         sub: "أدوية وجرعات",    x: 0.04, y: 0.56, w: 0.28, h: 0.38, col: "#10b981", bg: "rgba(16,185,129,0.10)" },
    { id: "desk",     name: "مكتب المراجعة المركزي", sub: "خطة الصبح",      x: 0.36, y: 0.56, w: 0.28, h: 0.38, col: "#2dd4bf", bg: "rgba(45,212,191,0.12)" },
    { id: "lt_hall",  name: "قاعة تحضير الـ LT",     sub: "دورات رسمية",    x: 0.68, y: 0.56, w: 0.28, h: 0.38, col: "#38bdf8", bg: "rgba(56,189,248,0.10)" }
  ];

  /* ---- 3 Existing Teachers (linked to assets/trio.js) ---- */
  var STAFF = [
    {
      id: "osman",
      kind: "teacher",
      name: "أ. عثمان",
      role: "المنسّق · التشريح والباطنية والـ LT",
      av: "assets/avatars/a04.webp",
      coat: "#ffffff",
      accent: "#0284c7",
      zone: "desk",
      waypoints: [{ x: 0.50, y: 0.72 }, { x: 0.82, y: 0.72 }, { x: 0.50, y: 0.50 }],
      lines: [
        "راجع أضعف جهاز عندك قبل البدء!",
        "تذكّر: ارتفاع Troponine هو أدق علامة للـ IDM.",
        "جاهز لخطة الـ 10 دقائق اليوم؟"
      ]
    },
    {
      id: "evy",
      kind: "teacher",
      name: "أ. إيفي",
      role: "الأدوية والصيدلية السريرية",
      av: "assets/avatars/a02.webp",
      coat: "#ffffff",
      accent: "#0d9488",
      zone: "pharmacy",
      waypoints: [{ x: 0.14, y: 0.74 }, { x: 0.24, y: 0.76 }, { x: 0.28, y: 0.65 }],
      lines: [
        "افحص البوتاسيوم والنبض قبل إعطاء Digoxin!",
        "ترياق الـ Héparine هو Protamine، والـ AVK هو Vitamine K.",
        "راقب جرعة الإنسولين مع الأكل لتجنّب Hypoglycémie."
      ]
    },
    {
      id: "issam",
      kind: "teacher",
      name: "أ. عصام",
      role: "الطوارئ والحالات الحرجة",
      av: "assets/avatars/a01.webp",
      coat: "#ffffff",
      accent: "#10b981",
      zone: "er",
      waypoints: [{ x: 0.25, y: 0.34 }, { x: 0.74, y: 0.34 }, { x: 0.50, y: 0.36 }],
      lines: [
        "ألم صدري > 20 دقيقة؟ تخطيط ECG خلال 10 دقائق!",
        "بالـ AVC: ممنوع Aspirine قبل Scanner cérébral!",
        "راقب التشبّع SpO₂ والـ Diurèse عند مريض الصدمة."
      ]
    }
  ];

  /* ---- 4 Nursing Interns (زملاء الدراسة) ---- */
  var INTERNS = [
    {
      id: "intern_sara",
      kind: "intern",
      name: "سارة (متدرّبة)",
      role: "زميلة دراسة · طوارئ",
      scrub: "#0284c7",
      waypoints: [{ x: 0.18, y: 0.38 }, { x: 0.44, y: 0.68 }, { x: 0.22, y: 0.68 }],
      lines: ["لا تنسَ فحص البوتاسيوم قبل الديجوكسين!", "تأكّد من نبض المريض (<60 نوقف الجرعة)."]
    },
    {
      id: "intern_karim",
      kind: "intern",
      name: "كريم (متدرّب)",
      role: "زميل دراسة · قاعة الـ LT",
      scrub: "#0369a1",
      waypoints: [{ x: 0.76, y: 0.78 }, { x: 0.56, y: 0.78 }, { x: 0.76, y: 0.36 }],
      lines: ["هدا السؤال تكرر بآخر دورتين LT!", "الـ TCA للـ Héparine والـ INR للـ AVK."]
    },
    {
      id: "intern_layla",
      kind: "intern",
      name: "ليلى (متدرّبة)",
      role: "زميلة دراسة · العناية ICU",
      scrub: "#0ea5e9",
      waypoints: [{ x: 0.66, y: 0.36 }, { x: 0.86, y: 0.38 }, { x: 0.52, y: 0.52 }],
      lines: ["غلاسكو ≤ 8 يعني تنبيب فوراً!", "راقب علامات النزيف عند مرضى المميّعات."]
    },
    {
      id: "intern_tarek",
      kind: "intern",
      name: "طارق (متدرّب)",
      role: "زميل دراسة · الصيدلية",
      scrub: "#0284c7",
      waypoints: [{ x: 0.16, y: 0.82 }, { x: 0.48, y: 0.82 }, { x: 0.84, y: 0.82 }],
      lines: ["بالصدمة التأقية: Adrénaline IM فوراً!", "افحص السكر بالدم قبل أي تشخيص غيبوبة."]
    }
  ];

  /* ---- 3 Interactive Patient Beds (ER & ICU) ---- */
  var BEDS = [
    {
      id: "bed1",
      kind: "bed",
      zone: "er",
      x: 0.16, y: 0.23,
      label: "سرير 1 · طوارئ ER",
      patient: "السيد ربيع (58 سنة)",
      dx: "ألم صدري ضاغط منذ 35 دقيقة",
      vitals: { BP: "95/60", HR: 118, SpO2: "89%", RR: 24, crit: true },
      caseQ: "وصل المريض بألم صدري ضاغط يمتد للكتف الأيسر مع تعرّق بارد و SpO₂ = 89%، ما الأولوية التمريضية الفورية؟",
      options: [
        "إجراء تخطيط ECG خلال 10 دقائق + وضع أكسجين + فتح خط وريدي",
        "إعطاء مسكّن بالعضل IM والانتظار ساعة للمراقبة",
        "إرسال المريض للمشي لتخفيف التشنّج العضلي"
      ],
      ans: 0,
      explain: "في الاشتباه بالجلطة القلبية (IDM): يجب عمل ECG خلال ≤ 10 دقائق، إعطاء الأوكسجين لأن SpO₂ < 90%، وفتح خط وريدي مع منع الحقن العضلية IM."
    },
    {
      id: "bed2",
      kind: "bed",
      zone: "er",
      x: 0.35, y: 0.23,
      label: "سرير 2 · طوارئ ER",
      patient: "السيدة سلمى (67 سنة)",
      dx: "ضعف نصفي مفاجئ وصعوبة كلام",
      vitals: { BP: "175/95", HR: 88, SpO2: "96%", RR: 18, crit: false },
      caseQ: "مريضة وصلت بأعراض سكتة دماغية (AVC) حادة. ما الإجراء الإلزامي قبل إعطاء أي مميّع أو Aspirine؟",
      options: [
        "إجراء صورة طبقية للدماغ (Scanner cérébral / TDM) فوراً",
        "إعطاء حبة Aspirine 300mg فوراً قبل الأشعة",
        "تخفيض الضغط بسرعة إلى 100/60"
      ],
      ans: 0,
      explain: "ممنوع منعاً باتاً إعطاء Aspirine أو مضاد تخثّر قبل Scanner cérébral للتفريق بين الجلطة الإقفارية والنزيف الدماغي، ولا يُخفّض الضغط بحدّة."
    },
    {
      id: "bed3",
      kind: "bed",
      zone: "icu",
      x: 0.75, y: 0.23,
      label: "سرير 3 · العناية ICU",
      patient: "السيد فادي (72 سنة)",
      dx: "قصور قلب + علاج بـ Digoxin & Furosémide",
      vitals: { BP: "105/68", HR: 52, SpO2: "94%", RR: 20, crit: true },
      caseQ: "عند تحضير جرعة Digoxin الصباحية، لاحظت أن النبض HR = 52/min والبوتاسيوم K⁺ = 3.0 mEq/L. ماذا تفعل؟",
      options: [
        "إيقاف جرعة Digoxin مؤقتاً وإبلاغ الطبيب فوراً",
        "إعطاء نصف الجرعة فقط مع كوب ماء",
        "إعطاء الجرعة كاملة لأن النبض فوق 45"
      ],
      ans: 0,
      explain: "تباطؤ النبض (< 60/min) ونقص البوتاسيوم (Hypokaliémie بسبب Lasilix/Furosémide) يسببان تسمّماً بالديجوكسين؛ نوقف الجرعة ونبلغ الطبيب."
    }
  ];

  var PHARMA_ALERTS = [
    {
      id: "ph_dig",
      q: "💊 تنبيه Digoxin: النبض أقل من 60/د أو نقص البوتاسيوم K⁺ يزيد خطر التسمم بالديجوكسين (رؤية صفراء، غثيان، اضطراب نظم).",
      o: ["نوقف الجرعة إذا النبض < 60 ونفحص K⁺", "نعطي الدواء دائماً بغض النظر عن النبض", "نعطي Digoxin مع مضاد حيوي IM"],
      a: 0,
      x: "القاعدة الذهبية للـ Digoxin: قِس النبض لمدة دقيقة كاملة قبل الإعطاء (< 60 = إيقاف وإبلاغ) وراقب البوتاسيوم."
    },
    {
      id: "ph_hep",
      q: "💊 تنبيه Héparine vs AVK: مريض على Héparine IV ظهر لديه نزيف باللثة و TCA = 4× الشاهد.",
      o: ["إيقاف الـ Héparine وتحضير Sulfate de protamine", "إعطاء Vitamine K فوراً", "مضاعفة سرعة التسريب"],
      a: 0,
      x: "ترياق Héparine هو Sulfate de protamine ومراقبتها بالـ TCA؛ أما AVK فترياقها Vitamine K ومراقبتها بالـ INR."
    },
    {
      id: "ph_ins",
      q: "💊 تنبيه Insuline: متى يُحقن الإنسولين السريع (Rapide) مقارنة بوجبة المريض، وأين يُحقن؟",
      o: ["تحت الجلد SC قبل الوجبة بـ 15–30 دقيقة مع تدوير المواقع", "بالعضل IM بعد الأكل بساعتين", "تحت الجلد في نفس النقطة يومياً"],
      a: 0,
      x: "يُحقن الإنسولين تحت الجلد SC مع تدوير المواقع (Rotation) لمنع Lipodystrophie، ويجب تناول الوجبة لتجنّب Hypoglycémie."
    }
  ];

  /* ---- Pull Real Mistakes & Quiz Data ---- */
  function getWeeklyWrongs() {
    var map = lsGet(WRONG_K, {});
    var out = [], ks = Object.keys(map), i;
    for (i = 0; i < ks.length; i++) {
      if (map[ks[i]] && map[ks[i]].q) out.push(map[ks[i]]);
    }
    out.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return out;
  }

  function getWeakSummary() {
    var wrongs = getWeeklyWrongs();
    var counts = {};
    var i, item, title;
    for (i = 0; i < wrongs.length; i++) {
      item = wrongs[i];
      title = item.examTitle || "دورة رسمية LT";
      counts[title] = (counts[title] || 0) + 1;
    }
    var wk = lsGet(WEAK_K, {});
    var wItems = (wk && wk.items) ? wk.items : {};
    var qBank = w.QUIZ || [];
    var qTop = w.QTOP || {};
    var mapQ = {};
    for (i = 0; i < qBank.length; i++) mapQ[qBank[i].id] = qBank[i];
    var wKeys = Object.keys(wItems);
    for (i = 0; i < wKeys.length; i++) {
      var qObj = mapQ[wKeys[i]];
      if (qObj && qObj.t) {
        var lbl = qTop[qObj.t] || qObj.t;
        counts[lbl] = (counts[lbl] || 0) + ((wItems[wKeys[i]].miss | 0) || 1);
      }
    }
    var arr = Object.keys(counts).map(function (k) { return { name: k, count: counts[k] }; });
    arr.sort(function (a, b) { return b.count - a.count; });
    if (!arr.length) {
      return [
        { name: "أدوية القلب (Digoxin / Anticoagulants)", count: 0 },
        { name: "تخطيط القلب ECG والطوارئ", count: 0 },
        { name: "الأعصاب (Glasgow / AVC)", count: 0 }
      ];
    }
    return arr.slice(0, 3);
  }

  function getInboxItems() {
    var mem = loadMemory();
    var wrongs = getWeeklyWrongs();
    var out = [];
    var i;
    for (i = 0; i < wrongs.length && out.length < 4; i++) {
      var wr = wrongs[i];
      var id = "wr_" + (wr.qid || i);
      var dec = mem.inboxDecisions[id] ? mem.inboxDecisions[id].d : "";
      if (dec === "done") continue;
      out.push({
        id: id,
        kind: "wrong",
        tag: dec === "later" ? "⏳ مؤجّل · خطأ بدورة LT" : "❌ خطأ مسجّل من دورة الأسبوع",
        q: wr.q,
        o: wr.o,
        a: wr.a,
        x: wr.x || "",
        examTitle: wr.examTitle || "دورة LT"
      });
    }
    for (i = 0; i < PHARMA_ALERTS.length && out.length < 4; i++) {
      var pa = PHARMA_ALERTS[i];
      var pdec = mem.inboxDecisions[pa.id] ? mem.inboxDecisions[pa.id].d : "";
      if (pdec === "done") continue;
      out.push({
        id: pa.id,
        kind: "pharma",
        tag: pdec === "later" ? "⏳ مؤجّل · تنبيه دوائي" : "💊 تنبيه صيدلية الجناح",
        q: pa.q,
        o: pa.o,
        a: pa.a,
        x: pa.x
      });
    }
    return out;
  }

  function getQuickMistakePool(limit) {
    var wrongs = getWeeklyWrongs();
    var out = wrongs.slice(0, limit || 8);
    if (out.length < (limit || 8) && w.QUIZ && w.QUIZ.length) {
      var q = w.QUIZ;
      for (var i = 0; i < q.length && out.length < (limit || 8); i++) {
        if (q[i] && q[i].q && q[i].o && q[i].a != null) {
          out.push({
            qid: q[i].id,
            examTitle: (w.QTOP && w.QTOP[q[i].t]) || q[i].t || "كويز التمريض",
            q: q[i].q,
            o: q[i].o,
            a: q[i].a,
            x: q[i].x || ""
          });
        }
      }
    }
    return out;
  }

  function computeKPIs() {
    var mem = loadMemory();
    var wrongs = getWeeklyWrongs();
    var ex = lsGet(EXAM_K, {});
    var exKeys = Object.keys(ex);
    var exScore = 0, exTot = 0;
    for (var i = 0; i < exKeys.length; i++) {
      if (ex[exKeys[i]] && ex[exKeys[i]].total) {
        exScore += ex[exKeys[i]].score | 0;
        exTot += ex[exKeys[i]].total | 0;
      }
    }
    var acc = (mem.answered | 0) > 0
      ? Math.round(((mem.right | 0) / (mem.answered | 0)) * 100)
      : (exTot > 0 ? Math.round((exScore / exTot) * 100) : 78);
    var readiness = Math.max(15, Math.min(99, Math.round(acc * 0.7 + Math.min(30, (mem.corrected | 0) * 3) - Math.min(20, wrongs.length * 2))));
    return {
      readiness: readiness,
      corrected: mem.corrected | 0,
      accuracy: acc,
      streak: mem.streak | 0,
      wrongCount: wrongs.length
    };
  }

  w.NursinWardData = {
    MEM_K: MEM_K,
    ZONES: ZONES,
    STAFF: STAFF,
    INTERNS: INTERNS,
    BEDS: BEDS,
    PHARMA_ALERTS: PHARMA_ALERTS,
    loadMemory: loadMemory,
    saveMemory: saveMemory,
    recordAnswer: recordAnswer,
    setInboxDecision: setInboxDecision,
    getWeeklyWrongs: getWeeklyWrongs,
    getWeakSummary: getWeakSummary,
    getInboxItems: getInboxItems,
    getQuickMistakePool: getQuickMistakePool,
    computeKPIs: computeKPIs
  };
})(window, document);
