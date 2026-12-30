/* 🏥 بيانات محطة التمريض الذكية — assets/ward-data.js
   Strict ES5 100% (iOS 12+ safe: var & function only, no let/const/arrow/template/find/includes).
   Connects to assets/trio.js, nursin_weekly_wrong_v1, nursin_weekly_exam_v1, nursin_weak_v1,
   window.QUIZ, and persists nursin_ward_memory_v1. */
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
      return new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
    } catch (e) {
      return "2026-01-01";
    }
  }
  function nowTime() {
    try {
      return new Date(Date.now() + 3 * 36e5).toISOString().slice(11, 16);
    } catch (e) {
      return "12:00";
    }
  }
  function qHash(s) {
    var str = String(s || ""), h = 0, i;
    for (i = 0; i < str.length; i++) {
      h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    }
    return "q" + Math.abs(h);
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
        weakTopics: {},
        resolvedWrongs: {},
        dailyPlan: null,
        reportDone: {},
        customShiftDay: "",
        customShiftId: "",
        approvalsDone: {},
        logs: []
      };
    }
    if (!m.inboxDecisions) m.inboxDecisions = {};
    if (!m.weakTopics) m.weakTopics = {};
    if (!m.resolvedWrongs) m.resolvedWrongs = {};
    if (!m.reportDone) m.reportDone = {};
    if (!m.approvalsDone) m.approvalsDone = {};
    if (!m.logs) m.logs = [];
    return m;
  }

  function saveMemory(m) {
    m.v = 1;
    m.at = Date.now();
    var td = todayKey();
    if (m.lastDay !== td) {
      m.streak = (m.streak | 0) + 1;
      m.lastDay = td;
      m.reportDone = {};
      m.approvalsDone = {};
      m.customShiftDay = "";
      m.customShiftId = "";
    }
    lsSet(MEM_K, m);
    pushWardCloud(m);
    try {
      d.dispatchEvent(new CustomEvent("nursin:ward-update"));
    } catch (e) {}
    return m;
  }

  var cloudTimer = 0;
  function pushWardCloud(m) {
    var A = w.NursinFB;
    if (!A || !A.user || !A.fs || !A.db) return;
    if (cloudTimer) w.clearTimeout(cloudTimer);
    cloudTimer = w.setTimeout(function () {
      try {
        A.fs.setDoc(A.fs.doc(A.db, "users", A.user.uid), { wardMemory: m }, { merge: true }).catch(function () {});
      } catch (e) {}
    }, 900);
  }

  function pullWardCloud() {
    var A = w.NursinFB;
    if (!A || !A.user || !A.fs || !A.db) return;
    try {
      A.fs.getDoc(A.fs.doc(A.db, "users", A.user.uid)).then(function (snap) {
        if (!snap || !snap.exists()) return;
        var data = snap.data();
        var remote = data && data.wardMemory;
        var local = loadMemory();
        var rAt = remote && typeof remote === "object" ? Number(remote.at || 0) : 0;
        var lAt = Number(local.at || 0);
        if (remote && rAt > lAt) {
          lsSet(MEM_K, remote);
          try {
            d.dispatchEvent(new CustomEvent("nursin:sync"));
            d.dispatchEvent(new CustomEvent("nursin:ward-update"));
          } catch (e) {}
        } else if (lAt > rAt && (local.answered || local.corrected || local.tenMinDone)) {
          pushWardCloud(local);
        }
      }).catch(function () {});
    } catch (e) {}
  }

  d.addEventListener("nursin:auth", pullWardCloud);
  if (w.NursinFB && w.NursinFB.user) pullWardCloud();

  function addLog(who, text, kind) {
    var m = loadMemory();
    m.logs.unshift({
      t: nowTime(),
      who: who,
      text: text,
      kind: kind || "info"
    });
    if (m.logs.length > 18) m.logs = m.logs.slice(0, 18);
    saveMemory(m);
  }

  function getLogs() {
    var m = loadMemory();
    if (!m.logs.length) {
      var sh = getShiftByDay();
      return [
        { t: nowTime(), who: "أ. عثمان", text: "فتح مناوبة: " + sh.title, kind: "info" },
        { t: nowTime(), who: "أ. إيفي", text: "تنتظر موافقتك على تنبيه دوائي بالصيدلية", kind: "warn" },
        { t: nowTime(), who: "أ. عصام", text: "يفحص سرير 1 و 2 في طوارئ ER", kind: "info" }
      ];
    }
    return m.logs;
  }

  function resolveQuestionError(qObj) {
    if (!qObj) return;
    var m = loadMemory();
    var keyId = qObj.qid || qObj.id || qHash(qObj.q);
    m.resolvedWrongs[keyId] = Date.now();
    if (qObj.q) m.resolvedWrongs[qHash(qObj.q)] = Date.now();
    if (qObj.qid) m.inboxDecisions["wr_" + qObj.qid] = { d: "done", ts: Date.now() };
    if (qObj.id) m.inboxDecisions[qObj.id] = { d: "done", ts: Date.now() };
    saveMemory(m);

    var wrongsMap = lsGet(WRONG_K, {});
    var changed = false;
    var ks = Object.keys(wrongsMap), i, k, entry;
    for (i = 0; i < ks.length; i++) {
      k = ks[i];
      entry = wrongsMap[k];
      if (!entry) continue;
      if (k === String(qObj.qid) || entry.qid === qObj.qid || (qObj.q && entry.q === qObj.q)) {
        delete wrongsMap[k];
        changed = true;
      }
    }
    if (changed) {
      lsSet(WRONG_K, wrongsMap);
      try { d.dispatchEvent(new CustomEvent("nursin:weekly-update")); } catch (e) {}
    }

    if (w.Weak && typeof w.Weak.record === "function" && qObj.q) {
      try {
        w.Weak.record({ id: qObj.qid || qObj.id, q: qObj.q, t: qObj.t || "cardio" }, true);
        w.Weak.record({ id: qObj.qid || qObj.id, q: qObj.q, t: qObj.t || "cardio" }, true);
      } catch (e) {}
    }
  }

  function recordAnswer(isRight, topicKey, qObj) {
    var m = loadMemory();
    m.answered = (m.answered | 0) + 1;
    if (isRight) {
      m.right = (m.right | 0) + 1;
      m.corrected = (m.corrected | 0) + 1;
      saveMemory(m);
      if (qObj) resolveQuestionError(qObj);
      addLog("أنت", "أجبت صح على سؤال (" + (topicKey || "تدريب") + ")", "ok");
    } else {
      if (topicKey) m.weakTopics[topicKey] = (m.weakTopics[topicKey] | 0) + 1;
      saveMemory(m);
      addLog("أنت", "تم تسجيل مراجعة إضافية في " + (topicKey || "التدريب"), "warn");
    }
    return loadMemory();
  }

  function setInboxDecision(id, decision) {
    var m = loadMemory();
    m.inboxDecisions[id] = { d: decision, ts: Date.now() };
    if (decision === "done") {
      m.corrected = (m.corrected | 0) + 1;
      saveMemory(m);
      if (id.indexOf("wr_") === 0) resolveQuestionError({ qid: id.slice(3) });
      addLog("صندوق الصبح", "تم إنهاء بطاقة مراجعة", "ok");
    } else {
      saveMemory(m);
      addLog("صندوق الصبح", "تم تأجيل بطاقة لوقت لاحق", "info");
    }
    return loadMemory();
  }

  /* ---- 5 Connected Ward Zones ---- */
  var ZONES = [
    { id: "er",       name: "طوارئ ER",              sub: "حالات حرجة",      x: 0.04, y: 0.06, w: 0.42, h: 0.40, col: "#f43f5e", bg: "rgba(244,63,94,0.10)" },
    { id: "icu",      name: "العناية المركزة ICU",   sub: "مراقبة ECG",      x: 0.54, y: 0.06, w: 0.42, h: 0.40, col: "#f59e0b", bg: "rgba(245,158,11,0.10)" },
    { id: "pharmacy", name: "صيدلية الجناح",         sub: "أدوية وجرعات",    x: 0.04, y: 0.56, w: 0.28, h: 0.38, col: "#10b981", bg: "rgba(16,185,129,0.10)" },
    { id: "desk",     name: "مكتب المراجعة المركزي", sub: "خطة الصبح",      x: 0.36, y: 0.56, w: 0.28, h: 0.38, col: "#2dd4bf", bg: "rgba(45,212,191,0.12)" },
    { id: "lt_hall",  name: "قاعة تحضير الـ LT",     sub: "دورات رسمية",    x: 0.68, y: 0.56, w: 0.28, h: 0.38, col: "#38bdf8", bg: "rgba(56,189,248,0.10)" }
  ];

  /* ---- Unified Daily Ward Shifts + Pending Approvals ---- */
  var SHIFTS = [
    {
      id: "shift_cardio",
      shortLabel: "❤️ الجلطة والـ ECG",
      title: "الجلطة القلبية وتخطيط ECG (IDM)",
      badge: "Cardio · طوارئ",
      lessonHref: "cardio.html#infarctus",
      topics: ["infarctus", "ecg", "angor", "pharma"],
      brief: "الطاقم كلّه مركز اليوم على سرعة تشخيص الـ IDM وقراءة الـ ECG ومنع أخطاء الحقن والمميعات.",
      approvals: [
        {
          id: "app_c1",
          staffId: "evy",
          title: "طلب صرف Trinitrine تحت اللسان لمريض جلطة سفلية (IDM inférieur + V4R)",
          detail: "ضغط المريض 85/55 mmHg مع امتداد للبطين الأيمن.",
          correctAction: "reject",
          explain: "ممتاز! بالجلطة السفلية الممتدة للبطين الأيمن (V4R) مع هبوط ضغط، Trinitrine ممنوعة لأنها تسقط العود الوريدي وتفاقم الصدمة."
        },
        {
          id: "app_c2",
          staffId: "issam",
          title: "إجراء ECG خلال 10 دقائق + فتح خط وريدي لمريض ألم صدري ضاغط",
          detail: "التشبّع SpO₂ = 89% والمريض يتعرّق بارداً.",
          correctAction: "approve",
          explain: "قرار سليم! ECG خلال ≤ 10 دقائق + خط وريدي + أكسجين عند SpO₂ < 90% هي الأولوية الفورية."
        }
      ],
      reports: [
        {
          staffId: "osman",
          status: "📋 ملف الـ LT",
          did: "راجعت أسئلة الدورات الرسمية لـ Infarctus وجمعت أخطاءك السابقة بخطة الـ 10 دقائق.",
          saw: "أكتر فخ بيتكرر بالـ LT هو الخلط بين توقيت ارتفاع Myoglobine و Troponine.",
          zibda: "الـ Troponine I/T هي الأدق والأكثر نوعية للقلب (ترتفع خلال 3–4 ساعات وتبقى 7–10 أيام)، بينما Myoglobine ترتفع أسرع (1–2 ساعة) لكنها غير نوعية للقلب.",
          q: {
            qid: "sh_c_osman",
            examTitle: "مناوبة IDM · أ. عثمان",
            q: "ما هو الواسم المخبري الأكثر نوعية (Spécifique) لتأكيد احتشاء عضلة القلب (IDM)؟",
            o: ["Troponine I / T", "Myoglobine فقط", "CRP"],
            a: 0,
            x: "الـ Troponine هي المعيار الذهبي النوعي لعضلة القلب، وتبدأ بالارتفاع بعد 3–4 ساعات من الألم."
          }
        },
        {
          staffId: "evy",
          status: "💊 تدقيق الصيدلية",
          did: "فحصت بروتوكول المميعات (Héparine / Aspirine) وموسّعات الشرايين (Trinitrine) لمرضى الألم الصدري.",
          saw: "خطأ شائع: إعطاء Trinitrine تحت اللسان لمريض جلطة سفلية/يمنى مع هبوط ضغط!",
          zibda: "معلومة سريرية ذهبية (خارج الكتاب): بالـ IDM السفلي مع امتداد للبطين الأيمن (تحقق عبر V4R)، يُمنع إعطاء Trinitrine أو مدرات البول لأنها تسقط الحمل القلبي وتسبب صدمة هبوط ضغط حاد.",
          q: {
            qid: "sh_c_evy",
            examTitle: "مناوبة الصيدلية · أ. إيفي",
            q: "مريض IDM يتلقى Héparine IV وظهر لديه نزيف باللثة مع TCA = 4× الشاهد، ما الترياق النوعي؟",
            o: ["Sulfate de protamine", "Vitamine K", "Naloxone"],
            a: 0,
            x: "ترياق Héparine هو Sulfate de protamine (ومراقبتها بالـ TCA)، بينما Vitamine K ترياق للـ AVK."
          }
        },
        {
          staffId: "issam",
          status: "🚨 سرير 1 حرج",
          did: "استلمت حالة السيد ربيع بالـ ER: ألم صدري ضاغط منذ 35 دقيقة وتعرّق بارد.",
          saw: "التشبّع SpO₂ هبط لـ 89٪ مع ارتفاع واضح بقطعة ST على التخطيط.",
          zibda: "قاعدة Door-to-ECG: لازم يتعمل الـ ECG خلال ≤ 10 دقائق، ممنوع الحقن العضلي IM تماماً (يرفع CPK ويزيد خطر النزف مع حالّات الخثرة)، والأكسجين يُعطى إذا SpO₂ < 90٪.",
          q: {
            qid: "sh_c_issam",
            examTitle: "مناوبة الطوارئ · أ. عصام",
            q: "لماذا نمنع الحقن العضلي (IM) عند مريض الاشتباه بجلطة قلبية IDM؟",
            o: ["يرفع أنزيم CPK ويزيد خطر النزف عند إعطاء المميعات", "لأنه يبطئ امتصاص الأكسجين", "لأنه يرفع البوتاسيوم بالدم"],
            a: 0,
            x: "الحقن العضلي يرفع إنزيمات العضلات (CPK) فيشوّه التشخيص، ويسبب أوراماً دموية خطيرة مع المميعات."
          }
        },
        {
          staffId: "intern_sara",
          status: "🩺 فرز ER",
          did: "سجّلت العلامات الحيوية لأربع حالات ألم صدري وصلوا اليوم.",
          saw: "مريض سكري عمره 64 سنة وصل بغثيان وضيق نفس بدون ألم صدري واضح!",
          zibda: "معلومة سريرية مهمة: مرضى السكري والمسنّين والنساء غالباً بيجوا بـ «جلطة صامتة» (ضيق نفس، تعرّق، ألم معدة) — أي ضيق نفس مفاجئ عند مريض سكري يستوجب ECG فوراً.",
          q: {
            qid: "sh_c_sara",
            examTitle: "تقرير سارة · طوارئ",
            q: "مريض سكري 66 سنة يشكو فجأة من تعرّق بارد وألم شرسوفي (معدة) بدون ألم صدر، ما أول فحص؟",
            o: ["تخطيط قلب ECG فوراً لنفي جلطة سفلية صامتة", "إعطاؤه دواء للمعدة وإرساله للمنزل", "انتظار 6 ساعات للمراقبة"],
            a: 0,
            x: "الجلطة السفلية قد تتظاهر بألم شرسوفي وغثيان خاصة عند مرضى السكري؛ الـ ECG إلزامي فوراً."
          }
        },
        {
          staffId: "intern_karim",
          status: "📝 أرشيف LT",
          did: "قارنت أسئلة الـ ECG بين دورات الـ LT الرسمية آخر 3 سنين.",
          saw: "الأسئلة بتركّز دايماً على الفرق بين موجة P ومركّب QRS وقطعة ST.",
          zibda: "خليها قاعدة سريعة: P = انقباض الأذينين، QRS = انقباض البطينين، ارتفاع ST = إصابة حادة (IDM)، انقلاب T = إقفار (Ischémie).",
          q: {
            qid: "sh_c_karim",
            examTitle: "تقرير كريم · قاعة LT",
            q: "ما العلامة الكلاسيكية على الـ ECG التي تدل على احتشاء حاد عابر للجدار (STEMI)؟",
            o: ["ارتفاع قطعة ST (Sus-décalage de ST / Onde de Pardee)", "طول فترة PR فقط", "تسطّح موجة P"],
            a: 0,
            x: "ارتفاع قطعة ST (Onde de Pardee) هو علامة الانسداد الشرياني الكامل الحاد ويستدعي فتح الشريان فوراً."
          }
        }
      ]
    },
    {
      id: "shift_neuro",
      shortLabel: "🧠 السكتة والـ HTIC",
      title: "السكتة الدماغية والضغط القحفي (AVC & HTIC)",
      badge: "Neuro · عناية",
      lessonHref: "neuro.html#avc",
      topics: ["avc", "htic", "glasgow", "brain"],
      brief: "الطاقم يتابع اليوم التفريق بين الـ AVC الإقفاري والنزفي وحساب مقياس Glasgow ومنع ارتفاع الضغط القحفي.",
      approvals: [
        {
          id: "app_n1",
          staffId: "evy",
          title: "أمر بإعطاء Aspirine 300mg فوراً لمريضة اشتباه AVC قبل صورة السكانر",
          detail: "المريضة عندها ضعف نصفي مفاجئ وصعوبة كلام، والـ Scanner بعد ما طلع.",
          correctAction: "reject",
          explain: "قرار منقذ للحياة! ممنوع إعطاء Aspirine أو أي مميّع قبل Scanner cérébral لنفي النزيف الدماغي."
        },
        {
          id: "app_n2",
          staffId: "issam",
          title: "رفع رأس السرير 30° مع استقامة الرقبة لمريض HTIC",
          detail: "الضغط داخل القحف مرتفع ونريد تسهيل التصريف الوريدي الدماغي.",
          correctAction: "approve",
          explain: "صح! رفع الرأس 30° بوضعية محايدة يسهّل العود الوريدي ويخفض الضغط داخل القحف."
        }
      ],
      reports: [
        {
          staffId: "osman",
          status: "📋 ملف الـ LT",
          did: "راجعت أخطاء الطلاب بمقياس Glasgow وعلامات ارتفاع الضغط داخل القحف (HTIC).",
          saw: "أغلب الطلاب بينسوا إنّ أقل درجة لـ Glasgow هي 3 مش 0!",
          zibda: "سلم غلاسكو (3 إلى 15): فتح العين (E: 1–4) + الرد الكلامي (V: 1–5) + الرد الحركي (M: 1–6). إذا كان المجموع ≤ 8 يعني غيبوبة شديدة تستوجب التنبيب (Intubation) لحماية مجرى الهواء.",
          q: {
            qid: "sh_n_osman",
            examTitle: "مناوبة Neuro · أ. عثمان",
            q: "متى يصبح التنبيب الرغامي (Intubation) ضرورياً لحماية مجرى التنفس حسب مقياس Glasgow؟",
            o: ["عندما يكون Glasgow ≤ 8", "عندما يكون Glasgow = 13", "عندما يكون Glasgow = 15"],
            a: 0,
            x: "القاعدة الذهبية: Less than 8, intubate — أي غلاسكو ≤ 8 يستدعي حماية مجرى الهواء بالتنبيب."
          }
        },
        {
          staffId: "evy",
          status: "💊 تدقيق الصيدلية",
          did: "دقّقت مواعيد حالّات الخثرة (Thrombolyse / rt-PA) وموانع Aspirine بالـ AVC.",
          saw: "وصول طلب لصرف Aspirine قبل ما تطلع نتيجة صورة السكانر!",
          zibda: "قاعدة صارمة: ممنوع Aspirine أو Héparine قبل Scanner cérébral! وإذا كان AVC إقفاري مؤهل للـ Thrombolyse، نافذتها الذهبية عادة خلال ≤ 4.5 ساعات ويجب أن يكون الضغط < 185/110 قبل الحقن.",
          q: {
            qid: "sh_n_evy",
            examTitle: "مناوبة الصيدلية · أ. إيفي",
            q: "ما الإجراء الإلزامي الأول قبل إعطاء أي مميّع أو Aspirine لمريض يشتبه بإصابته بـ AVC؟",
            o: ["إجراء Scanner cérébral (TDM) لنفي النزيف الدماغي", "إعطاء Aspirine 300mg فوراً", "إعطاء مدّر بول لخفض الضغط لـ 90/60"],
            a: 0,
            x: "لا يمكن التمييز سريرياً بين الجلطة الإقفارية والنزيف الدماغي بدون Scanner؛ إعطاء المميّع لنزيف قاتل."
          }
        },
        {
          staffId: "issam",
          status: "🚨 مراقبة HTIC",
          did: "ضبطت وضعية الرأس لمريض HTIC وتأكدت من عدم تخفيض ضغطه بسرعة.",
          saw: "تجمّع علامات Cushing: ارتفاع ضغط انقباضي + تباطؤ نبض + اضطراب تنفس!",
          zibda: "ثلاثي كوشينغ (Triade de Cushing: HTA + Bradycardie + Bradypnée) علامة متأخرة وخطيرة لارتفاع الضغط القحفي وانفتاق الدماغ! نرفع الرأس 30° بوضعية مستقيمة دون ثني الرقبة.",
          q: {
            qid: "sh_n_issam",
            examTitle: "مناوبة الطوارئ · أ. عصام",
            q: "ما هي الوضعية التمريضية الصحيحة لمريض لديه ارتفاع الضغط داخل القحف (HTIC)؟",
            o: ["رفع رأس السرير 30° مع إبقاء الرأس والرقبة على استقامة واحدة", "وضعية Trendelenburg (الرأس للأسفل)", "استلقاء مسطّح تماماً 0°"],
            a: 0,
            x: "رفع الرأس 30° على خط مستقيم يسهّل التصريف الوريدي من الدماغ ويخفض الضغط القحفي."
          }
        },
        {
          staffId: "intern_layla",
          status: "🧠 متابعة ICU",
          did: "راقبت حدقتي العينين (Pupilles) كل ساعة عند مريض رضّ دماغي.",
          saw: "لاحظت توسّع حدقة واحدة وثباتها (Anisocorie / Mydriase unilatérale).",
          zibda: "توسّع حدقة واحدة فجأة مع بطء استجابة للضوء علامة إنذار أحمر على ضغط العصب الثالث (III) وانفتاق دماغي (Engagement) — تبليغ الطبيب فوراً!",
          q: {
            qid: "sh_n_layla",
            examTitle: "تقرير ليلى · ICU",
            q: "ماذا يعني ظهور توسّع مفاجئ في حدقة عين واحدة (Mydriase unilatérale aréactive) عند مريض ICU عصبي؟",
            o: ["علامة خطيرة لانضغاط دماغي (Engagement) تستدعي إبلاغ الطبيب فوراً", "تأثير طبيعي للنوم العميق", "حساسية خفيفة من الضوء"],
            a: 0,
            x: "التفاوت المفاجئ بالحدقتين (Anisocorie) مع فقدان المنعكس الضوئي يدل على انفتاق دماغي طارئ."
          }
        }
      ]
    },
    {
      id: "shift_ic_pharma",
      shortLabel: "💊 الديجوكسين والمدرّات",
      title: "قصور القلب، الديجوكسين والمدرّات (IC & Digoxin)",
      badge: "Pharma · Cardio",
      lessonHref: "cardio.html#ic",
      topics: ["ic", "pharma", "arythmies"],
      brief: "الطاقم يركّز اليوم على مراقبة مريض قصور القلب (OAP)، توازن البوتاسيوم مع Furosémide، وقواعد أمان Digoxin.",
      approvals: [
        {
          id: "app_p1",
          staffId: "evy",
          title: "إعطاء الجرعة الصباحية من Digoxin للسيد فادي",
          detail: "النبض الحالي HR = 52/min والبوتاسيوم K⁺ = 3.0 mEq/L.",
          correctAction: "reject",
          explain: "صح! نبض أقل من 60/د مع نقص بوتاسيوم يسببان تسمّماً خطيراً بالديجوكسين؛ نوقف الجرعة ونبلغ الطبيب."
        },
        {
          id: "app_p2",
          staffId: "issam",
          title: "إجلاس مريض OAP بوضعية Demi-assis مع تدلّي الساقين وإعطاء O₂",
          detail: "المريض يشكو من ضيق نفس حاد مع بلغم زهري رغوي.",
          correctAction: "approve",
          explain: "تدخّل مثالي! الجلوس وتدلّي الساقين يقلل العود الوريدي ويخفف احتقان الرئة فوراً."
        }
      ],
      reports: [
        {
          staffId: "osman",
          status: "📋 ملف الـ LT",
          did: "فرزت أسئلة قصور القلب الأيمن مقابل الأيسر والوذمة الرئوية الحادة (OAP).",
          saw: "أسئلة الـ LT دائماً بتربط بين ضيق النفس عند الاستلقاء (Orthopnée) وقصور القلب الأيسر.",
          zibda: "قصور القلب الأيسر ← احتقان رئوي (Orthopnée, Crépitants, OAP بلغم زهري رغوي). قصور القلب الأيمن ← احتقان محيطي (وذمة الساقين، انتفاخ أوردة العنق Turgescence jugulaire، ضخامة كبد).",
          q: {
            qid: "sh_p_osman",
            examTitle: "مناوبة القلب · أ. عثمان",
            q: "مريض يستيقظ ليلاً بضيق نفس شديد مع بلغم رغوي زهري اللون وخرخرة بالرئتين، ما التشخيص الأرجح؟",
            o: ["وذمة رئوية حادة (OAP) بسبب قصور القلب الأيسر", "التهاب زائدة دودية", "نوبة حصى كلوية"],
            a: 0,
            x: "البلغم الرغوي الزهري وضيق النفس الاضطجاعي علامتان كلاسيكيتان للوذمة الرئوية الحادة (OAP)."
          }
        },
        {
          staffId: "evy",
          status: "💊 سرير 3 حرج",
          did: "راجعت تحاليل السيد فادي بالـ ICU قبل إعطاء جرعة Digoxin الصباحية.",
          saw: "النبض = 52/د والبوتاسيوم K⁺ = 3.0 mEq/L بسبب مدرّ البول Furosémide!",
          zibda: "نقص البوتاسيوم (Hypokaliémie) يضاعف سمّية الديجوكسين لأن K⁺ والـ Digoxin بيتنافسوا على نفس المضخة (Na⁺/K⁺-ATPase). علامات التسمم: غثيان، رؤية هالات صفراء/خضراء، وتباطؤ نبض < 60.",
          q: {
            qid: "sh_p_evy",
            examTitle: "مناوبة الصيدلية · أ. إيفي",
            q: "قبل إعطاء Digoxin وجدت HR = 52/min و K⁺ = 3.0 mEq/L، ما التصرف الصحيح؟",
            o: ["إيقاف الجرعة مؤقتاً وإبلاغ الطبيب فوراً", "إعطاء نصف الحبة فقط", "إعطاء الدواء لأن المريض غير متألم"],
            a: 0,
            x: "نبض < 60/د أو نقص البوتاسيوم يمنع إعطاء Digoxin فوراً ويستوجب إبلاغ الطبيب."
          }
        },
        {
          staffId: "issam",
          status: "🚨 تدخل OAP",
          did: "وضعت مريض الوذمة الرئوية الحادة بوضعية الجلوس مع تدلّي الساقين وحسبت الـ Diurèse.",
          saw: "أخطاء متكررة بالامتحان بوضعية مريض OAP أثناء نوبة الاختناق.",
          zibda: "بمريض OAP: نُجلسه فوراً (Demi-assis / جالس مع تدلّي الساقين لتقليل العود الوريدي للرئتين)، نفتح أكسجين عالي التركيز، ونراقب إدرار البول (Diurèse) بعد Furosémide IV.",
          q: {
            qid: "sh_p_issam",
            examTitle: "مناوبة الطوارئ · أ. عصام",
            q: "ما الوضعية الإسعافية الأولى لمريض يعاني من وذمة رئوية حادة (OAP)؟",
            o: ["وضعية الجلوس (Assis / Demi-assis) مع تدلّي الساقين", "الاستلقاء المسطّح على الظهر", "وضعية Trendelenburg"],
            a: 0,
            x: "الجلوس وتدلّي الساقين يقلل العود الوريدي للقلب والرئتين فيخفف الاحتقان الرئوي فوراً."
          }
        },
        {
          staffId: "intern_tarek",
          status: "🧪 مخبر الجناح",
          did: "تابعت أثر مدرّات البول (Lasilix vs Aldactone) على شوارد الدم.",
          saw: "المريض سأل ليش عم ياخد بوتاسيوم مع Lasilix بينما رفيقه عالـ Spironolactone ما بياخد!",
          zibda: "مدرّات العروة (Furosémide / Lasilix) تطرد البوتاسيوم فتسبب Hypokaliémie، بينما Spironolactone (Aldactone) حافظ للبوتاسيوم وقد يرفع K⁺ (Hyperkaliémie).",
          q: {
            qid: "sh_p_tarek",
            examTitle: "تقرير طارق · صيدلية",
            q: "أي من مدرّات البول التالية يُعتبر «حافظاً للبوتاسيوم» (Épargneur de potassium)؟",
            o: ["Spironolactone (Aldactone)", "Furosémide (Lasilix)", "Hydrochlorothiazide"],
            a: 0,
            x: "الـ Spironolactone يحفظ البوتاسيوم، بينما Furosémide والثيا زيدات تطرد البوتاسيوم."
          }
        }
      ]
    },
    {
      id: "shift_rea",
      shortLabel: "🚨 الصدمات والـ ABG",
      title: "الصدمات وغازات الدم والإنعاش (Chocs & ABG)",
      badge: "Réa · إنعاش",
      lessonHref: "rea.html#r1",
      topics: ["rea", "choc", "embolie"],
      brief: "الطاقم يراجع اليوم قراءة غازات الدم الشرياني (ABG)، بروتوكول الصدمة التأقية، وإنعاش توقف القلب ABCDE.",
      approvals: [
        {
          id: "app_r1",
          staffId: "evy",
          title: "حقن Adrénaline بالعضل (IM) في منتصف الفخذ لحالة صدمة تأقية",
          detail: "المريض لديه طفح جلدي + Stridor + ضغط 70/40 بعد مضاد حيوي.",
          correctAction: "approve",
          explain: "صحيح 100%! Adrénaline IM بالعضل في الفخذ الوحشي هي العلاج المنقذ للحياة فوراً بالصدمة التأقية."
        },
        {
          id: "app_r2",
          staffId: "issam",
          title: "إعطاء صدمة كهربائية (Défibrillation) لمريض إيقاعه Asystole (خط مستقيم)",
          detail: "جهاز المراقبة يظهر خطاً مستقيماً كاملاً بدون أي نشاط كهربائي.",
          correctAction: "reject",
          explain: "ممتاز! الـ Asystole إيقاع غير قابل للصدمة الكهربائية؛ نكمل فوراً الضغطات الصدرية RCP + Adrénaline IV."
        }
      ],
      reports: [
        {
          staffId: "osman",
          status: "📋 ملف الـ LT",
          did: "لخّصت أرقام غازات الدم الشرياني ABG اللي بتيجي كل سنة بالامتحان الرسمي.",
          saw: "الخلط الأكبر بين الحماض التنفسي (PaCO₂ مرتفع) والاستقلابي (HCO₃⁻ منخفض).",
          zibda: "الأرقام الذهبية: pH = 7.35–7.45، PaCO₂ = 35–45 mmHg (تنفسي)، HCO₃⁻ = 22–26 mEq/L (استقلابي). طريقة ROME: Respiratory Opposite (pH و PaCO₂ بعكس بعض)، Metabolic Equal (pH و HCO₃⁻ بنفس الاتجاه).",
          q: {
            qid: "sh_r_osman",
            examTitle: "مناوبة الإنعاش · أ. عثمان",
            q: "نتيجة ABG: pH = 7.26، PaCO₂ = 58 mmHg، HCO₃⁻ = 24 mEq/L. ما التفسير الصحيح؟",
            o: ["حماض تنفسي غير معاوض (Acidose respiratoire)", "قلاء استقلابي", "حماض استقلابي"],
            a: 0,
            x: "الـ pH منخفض (< 7.35) والـ PaCO₂ مرتفع (> 45) بينما HCO₃⁻ طبيعي، إذاً حماض تنفسي."
          }
        },
        {
          staffId: "evy",
          status: "💊 طوارئ الصدمة",
          did: "جهّزت حقنة Adrénaline وعلّمت المتدربين الفرق بين طرق إعطائها بالصدمة التأقية وتوقف القلب.",
          saw: "ناس بتخلط بين العضل IM بالصدمة التأقية والوريدي IV بتوقف القلب!",
          zibda: "بالصدمة التأقية (Choc anaphylactique): Adrénaline تُعطى فوراً بالعضل IM في منتصف الفخذ الوحشي (0.3–0.5 mg). أما بتوقّف القلب (ACR): تُعطى IV (1 mg كل 3–5 دقائق).",
          q: {
            qid: "sh_r_evy",
            examTitle: "مناوبة الصيدلية · أ. إيفي",
            q: "ما هو العلاج الأول والمنقذ للحياة في الصدمة التأقية (Choc anaphylactique)؟",
            o: ["Adrénaline بالعضل (IM) فوراً", "كورتيزون فقط عبر الفم", "مضاد حيوي وريدي"],
            a: 0,
            x: "الأدرينالين IM هو خط الدفاع الأول فوراً لأنه يقبض الأوعية ويوسّع القصبات ويثبّت الضغط."
          }
        },
        {
          staffId: "issam",
          status: "🚨 إنعاش ACR",
          did: "درّبت الفريق على إيقاع الضغطات الصدرية (RCP) والتنفس الاصطناعي + فحص النبض السباتي.",
          saw: "تأخير بدء الضغطات الصدرية بيقلل فرصة النجاة 10٪ كل دقيقة!",
          zibda: "نسبة الإنعاش للبالغين: 30 ضغطة صدرية مقابل نفَسين (30:2) بمعدل 100–120 ضغطة/دقيقة وعمق 5–6 سم، وفحص النبض السباتي لا يتجاوز 10 ثوانٍ.",
          q: {
            qid: "sh_r_issam",
            examTitle: "مناوبة الإنعاش · أ. عصام",
            q: "ما هي نسبة الضغطات الصدرية إلى الأنفاس في الإنعاش القلبي الرئوي (RCP) للبالغين؟",
            o: ["30 ضغطة مقابل نفَسين (30:2)", "15 ضغطة مقابل 5 أنفاس", "5 ضغطات مقابل نفَس واحد"],
            a: 0,
            x: "النسبة المعيارية للبالغين هي 30 ضغطة صدرية متبوعة بنفَسين إنقاذيين."
          }
        },
        {
          staffId: "intern_karim",
          status: "📝 قاعة LT",
          did: "راجعت فرق الإيقاعات القابلة للصدمة الكهربائية مقابل غير القابلة للصدمة.",
          saw: "سؤال متكرر: هل نصدم مريض Asystole بالصدمة الكهربائية؟ الجواب لا!",
          zibda: "الإيقاعات القابلة للصدمة (Chocables): الرجفان البطيني (FV) وتسرّع القلب البطيني بدون نبض (TV sans pouls). أما Asystole والنشاط الكهربائي بلا نبض (AESP/PEA) فلا يُصدمون بل نكمل RCP + Adrénaline.",
          q: {
            qid: "sh_r_karim",
            examTitle: "تقرير كريم · إنعاش",
            q: "أي من الإيقاعات التالية قابل للصدمة الكهربائية (Rythme chocable) بجهاز إزالة الرجفان؟",
            o: ["الرجفان البطيني (FV) و TV بدون نبض", "توقف الانقباض التام (Asystole)", "النبض الجيبي الطبيعي"],
            a: 0,
            x: "الـ FV والـ TV بدون نبض هما الإيقاعان اللذان يُعالجان بالصدمة الكهربائية الفورية."
          }
        }
      ]
    }
  ];

  /* ---- 3 Existing Teachers ---- */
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
      lines: ["بجهّز خطة الـ 10 دقائق!", "الـ Troponine أدق علامة للـ IDM.", "شوف تقريري للزبدة اليوم!"]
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
      lines: ["بدقّق جرعات اليوم بالصيدلية.", "افحص K⁺ والنبض قبل Digoxin!", "Protamine للـ Héparine و Vit K للـ AVK."]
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
      lines: ["ECG خلال 10 دقائق للألم الصدري!", "ممنوع Aspirine قبل Scanner!", "راقب SpO₂ والنبض على السرير 1."]
    }
  ];

  /* ---- 4 Nursing Interns ---- */
  var INTERNS = [
    {
      id: "intern_sara",
      kind: "intern",
      name: "سارة (متدرّبة)",
      role: "زميلة دراسة · طوارئ ER",
      scrub: "#0284c7",
      waypoints: [{ x: 0.18, y: 0.38 }, { x: 0.44, y: 0.68 }, { x: 0.22, y: 0.68 }],
      lines: ["بفرز حالات الطوارئ هلق!", "انتبه للجلطة الصامتة عند السكري!"]
    },
    {
      id: "intern_karim",
      kind: "intern",
      name: "كريم (متدرّب)",
      role: "زميل دراسة · قاعة الـ LT",
      scrub: "#0369a1",
      waypoints: [{ x: 0.76, y: 0.78 }, { x: 0.56, y: 0.78 }, { x: 0.76, y: 0.36 }],
      lines: ["بلخّص أسئلة دورات الـ LT!", "الـ TCA للـ Héparine والـ INR للـ AVK."]
    },
    {
      id: "intern_layla",
      kind: "intern",
      name: "ليلى (متدرّبة)",
      role: "زميلة دراسة · العناية ICU",
      scrub: "#0ea5e9",
      waypoints: [{ x: 0.66, y: 0.36 }, { x: 0.86, y: 0.38 }, { x: 0.52, y: 0.52 }],
      lines: ["غلاسكو ≤ 8 يعني تنبيب فوراً!", "براقب حدقتي العين بالـ ICU."]
    },
    {
      id: "intern_tarek",
      kind: "intern",
      name: "طارق (متدرّب)",
      role: "زميل دراسة · الصيدلية والمخبر",
      scrub: "#0284c7",
      waypoints: [{ x: 0.16, y: 0.82 }, { x: 0.48, y: 0.82 }, { x: 0.84, y: 0.82 }],
      lines: ["Adrénaline IM بالصدمة التأقية!", "براجع شوارد البوتاسيوم بالملفات."]
    }
  ];

  /* ---- 3 Interactive Patient Beds with Labs, Order Traps, SBAR & Henderson ---- */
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
      labs: [
        { k: "Troponine I", v: "4.8 ng/mL ↑", flag: "crit" },
        { k: "K⁺", v: "4.1 mEq/L", flag: "ok" },
        { k: "Glycémie", v: "1.35 g/L", flag: "ok" },
        { k: "ECG", v: "Sus-décalage ST", flag: "crit" }
      ],
      orderTrap: {
        order: "إعطاء مسكّن Morphine بالعضل (IM) في العضلة الإليوية فوراً.",
        isSafe: false,
        explain: "خطأ خطير! الحقن العضلي IM ممنوع في الجلطة القلبية لأنه يرفع إنزيم CPK ويزيد خطر النزف مع المميعات؛ يُعطى المسكّن وريدياً IV."
      },
      sbar: {
        S: "السيد ربيع (58 سنة) في سرير 1 طوارئ بألم صدري ضاغط منذ 35 دقيقة و SpO₂ = 89%.",
        B: "مدخّن، ارتفاع ST على التخطيط، وارتفاع Troponine I إلى 4.8.",
        A: "اشتباه قوي باحتشاء عضلة القلب الحاد (STEMI) مع نقص أكسجة.",
        R: "تم عمل ECG وفتح خط وريدي وإعطاء O₂؛ يرجى التحضير الفوري للقسطرة (Coronarographie)."
      },
      henderson: "الحاجة رقم 1 (التنفّس والحفاظ على الدورة الدموية) + الحاجة رقم 11 (تجنّب الأخطار).",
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
      labs: [
        { k: "Glycémie", v: "1.10 g/L", flag: "ok" },
        { k: "INR", v: "1.0", flag: "ok" },
        { k: "Plaquettes", v: "240,000", flag: "ok" },
        { k: "Scanner TDM", v: "قيد الانتظار ⏳", flag: "warn" }
      ],
      orderTrap: {
        order: "إعطاء Aspirine 300mg + Lovenox فوراً قبل خروج نتيجة الـ Scanner.",
        isSafe: false,
        explain: "ممنوع! يجب انتظار Scanner cérébral للتأكّد أنه لا يوجد نزيف دماغي قبل إعطاء أي مميّع."
      },
      sbar: {
        S: "السيدة سلمى (67 سنة) في سرير 2 بضعف نصفي أيمن مفاجئ وعُسر كلام منذ 40 دقيقة.",
        B: "ضغطها 175/95، سكر الدم طبيعي 1.10 g/L (نفينا نقص السكر).",
        A: "اشتباه سكتة دماغية حادة (AVC) — لم تصدر صورة الـ Scanner بعد.",
        R: "نحتاج أولوية قصوى للـ Scanner cérébral فوراً وتقييم الأهلية للـ Thrombolyse."
      },
      henderson: "الحاجة رقم 10 (التواصل والتعبير) + الحاجة رقم 4 (التحرّك والمحافظة على وضعية سليمة).",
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
      labs: [
        { k: "K⁺", v: "3.0 mEq/L ↓", flag: "crit" },
        { k: "Créatinine", v: "14 mg/L", flag: "warn" },
        { k: "Digoxinémie", v: "2.6 ng/mL ↑", flag: "crit" },
        { k: "HR", v: "52 bpm ↓", flag: "crit" }
      ],
      orderTrap: {
        order: "إعطاء حبة Digoxin 0.25mg الصباحية الآن رغم النبض 52/د.",
        isSafe: false,
        explain: "خطر تسمّم بالديجوكسين! النبض < 60/د مع نقص البوتاسيوم K⁺ = 3.0 يمنع إعطاء الجرعة تماماً."
      },
      sbar: {
        S: "السيد فادي (72 سنة) في سرير 3 ICU يعاني من تباطؤ نبض HR = 52/min.",
        B: "يتلقى Digoxin + Furosémide، وآخر فحص أظهر K⁺ = 3.0 mEq/L.",
        A: "خطر تسمّم بالديجوكسين بسبب نقص البوتاسيوم الناتج عن مدرّ البول.",
        R: "تم إيقاف جرعة Digoxin الصباحية؛ نرجو مراجعة تعويض البوتاسيوم وتعديل الجرعة."
      },
      henderson: "الحاجة رقم 3 (التخلّص/الإطراح ومراقبة الـ Diurèse) + الحاجة رقم 11 (الأمان الدوائي).",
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

  function getShiftByDay() {
    var m = loadMemory();
    var td = todayKey();
    var i;
    if (m.customShiftDay === td && m.customShiftId) {
      for (i = 0; i < SHIFTS.length; i++) {
        if (SHIFTS[i].id === m.customShiftId) return SHIFTS[i];
      }
    }
    var dayNum = Math.floor(Date.parse(td + "T12:00:00Z") / 864e5);
    if (isNaN(dayNum)) dayNum = 0;
    return SHIFTS[Math.abs(dayNum) % SHIFTS.length];
  }

  function assignShift(shiftId) {
    var m = loadMemory();
    var td = todayKey();
    m.customShiftDay = td;
    m.customShiftId = shiftId || "";
    /* Rebuild today's daily plan to match the newly assigned topic if not yet completed */
    if (!m.dailyPlan || m.dailyPlan.day !== td || !m.dailyPlan.completed) {
      m.dailyPlan = null;
    }
    saveMemory(m);
    var sh = getShiftByDay();
    addLog("أنت (القائد)", "وجّهت الطاقم لمناوبة: " + sh.title, "info");
    return sh;
  }

  function getPendingApprovals() {
    var m = loadMemory();
    var sh = getShiftByDay();
    var list = sh.approvals || [];
    var out = [], i;
    for (i = 0; i < list.length; i++) {
      if (!m.approvalsDone[list[i].id]) out.push(list[i]);
    }
    return out;
  }

  function resolveApproval(appId, action) {
    var sh = getShiftByDay();
    var list = sh.approvals || [], item = null, i;
    for (i = 0; i < list.length; i++) {
      if (list[i].id === appId) { item = list[i]; break; }
    }
    if (!item) return { ok: false, explain: "" };
    var ok = action === item.correctAction;
    var m = loadMemory();
    m.approvalsDone[appId] = { action: action, ok: ok, ts: Date.now() };
    if (ok) m.corrected = (m.corrected | 0) + 1;
    saveMemory(m);
    var st = findStaff(item.staffId);
    addLog(st ? st.name : "الطاقم", (ok ? "✅ وافقت بالقرار الصحيح: " : "⚠️ راجعت تنبيه: ") + item.title.slice(0, 32), ok ? "ok" : "warn");
    return { ok: ok, explain: item.explain };
  }

  function findStaff(id) {
    var i;
    for (i = 0; i < STAFF.length; i++) if (STAFF[i].id === id) return STAFF[i];
    for (i = 0; i < INTERNS.length; i++) if (INTERNS[i].id === id) return INTERNS[i];
    return null;
  }

  function getWeeklyWrongs() {
    var m = loadMemory();
    var map = lsGet(WRONG_K, {});
    var out = [], ks = Object.keys(map), i, wr, rTs;
    for (i = 0; i < ks.length; i++) {
      wr = map[ks[i]];
      if (!wr || !wr.q) continue;
      rTs = m.resolvedWrongs[wr.qid] || m.resolvedWrongs[qHash(wr.q)] || 0;
      if (rTs && rTs >= (wr.ts || 0)) continue;
      out.push(wr);
    }
    out.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return out;
  }

  function getWeakSummary() {
    var m = loadMemory();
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
      if (!qObj) continue;
      var resAt = m.resolvedWrongs[wKeys[i]] || m.resolvedWrongs[qHash(qObj.q)] || 0;
      if (resAt && resAt >= (wItems[wKeys[i]].last || 0)) continue;
      if (qObj.t) {
        var lbl = qTop[qObj.t] || qObj.t;
        counts[lbl] = (counts[lbl] || 0) + ((wItems[wKeys[i]].miss | 0) || 1);
      }
    }
    var arr = Object.keys(counts).map(function (k) { return { name: k, count: counts[k], cleared: false }; });
    arr.sort(function (a, b) { return b.count - a.count; });
    if (!arr.length) {
      var sh = getShiftByDay();
      return [
        { name: sh.title, count: 0, cleared: true }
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
        qid: wr.qid,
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
        qid: pa.id,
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
    var maxN = limit || 6;
    var wrongs = getWeeklyWrongs();
    var out = [], seen = {}, i;
    for (i = 0; i < wrongs.length && out.length < maxN; i++) {
      var wq = wrongs[i];
      var k = wq.qid || qHash(wq.q);
      if (seen[k]) continue;
      seen[k] = true;
      out.push({
        qid: k,
        examTitle: wq.examTitle || "خطأ دورة LT",
        q: wq.q,
        o: wq.o,
        a: wq.a,
        x: wq.x || "",
        t: wq.t || ""
      });
    }
    var sh = getShiftByDay();
    for (i = 0; i < sh.reports.length && out.length < maxN; i++) {
      var rq = sh.reports[i].q;
      if (rq && !seen[rq.qid]) {
        seen[rq.qid] = true;
        out.push(rq);
      }
    }
    if (out.length < maxN && w.QUIZ && w.QUIZ.length) {
      var q = w.QUIZ;
      for (i = 0; i < q.length && out.length < maxN; i++) {
        if (q[i] && q[i].q && q[i].o && !Array.isArray(q[i].a)) {
          var qk = q[i].id || qHash(q[i].q);
          if (seen[qk]) continue;
          if (sh.topics && sh.topics.indexOf(q[i].t) < 0 && out.length >= 3) continue;
          seen[qk] = true;
          out.push({
            qid: qk,
            examTitle: (w.QTOP && w.QTOP[q[i].t]) || q[i].t || "كويز التمريض",
            q: q[i].q,
            o: q[i].o,
            a: q[i].a,
            x: q[i].x || "",
            t: q[i].t || ""
          });
        }
      }
      for (i = 0; i < q.length && out.length < maxN; i++) {
        if (q[i] && q[i].q && q[i].o && !Array.isArray(q[i].a)) {
          var qk2 = q[i].id || qHash(q[i].q);
          if (seen[qk2]) continue;
          seen[qk2] = true;
          out.push({
            qid: qk2,
            examTitle: (w.QTOP && w.QTOP[q[i].t]) || q[i].t || "كويز التمريض",
            q: q[i].q,
            o: q[i].o,
            a: q[i].a,
            x: q[i].x || "",
            t: q[i].t || ""
          });
        }
      }
    }
    return out;
  }

  function getDailyPlan() {
    var m = loadMemory();
    var td = todayKey();
    var sh = getShiftByDay();
    if (!m.dailyPlan || m.dailyPlan.day !== td || !m.dailyPlan.items || !m.dailyPlan.items.length) {
      var pool = getQuickMistakePool(6);
      m.dailyPlan = {
        day: td,
        shiftId: sh.id,
        shiftTitle: sh.title,
        items: pool,
        doneIds: [],
        completed: false
      };
      saveMemory(m);
    }
    return m.dailyPlan;
  }

  function markPlanQuestionDone(qid) {
    var m = loadMemory();
    var plan = getDailyPlan();
    if (!plan.doneIds) plan.doneIds = [];
    if (plan.doneIds.indexOf(qid) < 0) {
      plan.doneIds.push(qid);
    }
    if (plan.doneIds.length >= plan.items.length) {
      plan.completed = true;
      m.tenMinDone = (m.tenMinDone | 0) + 1;
      addLog("الجناح 🎉", "اكتملت خطة اليوم! تفعيل وضع الاحتفال", "ok");
    }
    m.dailyPlan = plan;
    saveMemory(m);
    return plan;
  }

  function getPlanProgress() {
    var plan = getDailyPlan();
    var doneMap = {}, i;
    for (i = 0; i < (plan.doneIds || []).length; i++) doneMap[plan.doneIds[i]] = true;
    var remaining = [];
    for (i = 0; i < plan.items.length; i++) {
      if (!doneMap[plan.items[i].qid]) remaining.push(plan.items[i]);
    }
    return {
      plan: plan,
      total: plan.items.length,
      doneCount: plan.items.length - remaining.length,
      remaining: remaining,
      completed: remaining.length === 0
    };
  }

  function markReportDone(staffId) {
    var m = loadMemory();
    m.reportDone[staffId] = Date.now();
    saveMemory(m);
    var st = findStaff(staffId);
    addLog(st ? st.name : "تقرير", "تم إنجاز سؤال التقرير اليومي", "ok");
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
    SHIFTS: SHIFTS,
    STAFF: STAFF,
    INTERNS: INTERNS,
    BEDS: BEDS,
    PHARMA_ALERTS: PHARMA_ALERTS,
    loadMemory: loadMemory,
    saveMemory: saveMemory,
    addLog: addLog,
    getLogs: getLogs,
    recordAnswer: recordAnswer,
    resolveQuestionError: resolveQuestionError,
    setInboxDecision: setInboxDecision,
    getShiftByDay: getShiftByDay,
    assignShift: assignShift,
    getPendingApprovals: getPendingApprovals,
    resolveApproval: resolveApproval,
    findStaff: findStaff,
    getWeeklyWrongs: getWeeklyWrongs,
    getWeakSummary: getWeakSummary,
    getInboxItems: getInboxItems,
    getQuickMistakePool: getQuickMistakePool,
    getDailyPlan: getDailyPlan,
    markPlanQuestionDone: markPlanQuestionDone,
    getPlanProgress: getPlanProgress,
    markReportDone: markReportDone,
    computeKPIs: computeKPIs
  };
})(window, document);
