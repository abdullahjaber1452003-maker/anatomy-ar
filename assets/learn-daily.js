/* 🎭 «تحدّي اليوم التفاعلي» — 5 rotating interactive study formats inside learn.html
   1) ⚖️ محكمة التمريض (القاضي عثمان)
   2) 🚑 مناوبة الطوارئ (الأستاذ عصام)
   3) 🔍 اكشف الغلطة القاتلة
   4) 🕵️ قصة تحقيق بوليسية (مس إيفي)
   5) 🎧 ملخص بودكاست + تثبيت
   One focused daily challenge per Beirut day, cached in localStorage (nursin_daily_strat_v1). ES5 (iOS 12). */
(function (w, d) {
  "use strict";
  var K = "nursin_daily_strat_v1";
  var WORKER = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";

  var FORMATS = [
    { id: "court",     icon: "⚖️", name: "محكمة التمريض (القاضي عثمان)", teacher: "القاضي عثمان", avatar: "assets/avatars/a04.webp", color: "#0f766e", badge: "دفاع وحكم نهائي" },
    { id: "er",        icon: "🚑", name: "مناوبة الطوارئ (الأستاذ عصام)", teacher: "الأستاذ عصام", avatar: "assets/avatars/a01.webp", color: "#dc2626", badge: "قرار سريري فوري" },
    { id: "error",     icon: "🔍", name: "اكشف الغلطة القاتلة",            teacher: "الفريق الثلاثي", avatar: "assets/avatars/a04.webp", color: "#d97706", badge: "تقرير ملغّم" },
    { id: "detective", icon: "🕵️", name: "قصة تحقيق بوليسية (مس إيفي)",  teacher: "مس إيفي",     avatar: "assets/avatars/a02.webp", color: "#7c3aed", badge: "لغز سريري" },
    { id: "podcast",   icon: "🎧", name: "ملخص بودكاست سريع + تثبيت",     teacher: "عثمان & إيفي", avatar: "assets/avatars/a02.webp", color: "#0284c7", badge: "استماع + سؤال" }
  ];

  // Built-in high-yield Lebanese LT nursing scenarios (instant & offline-safe)
  var BANK = {
    court: [
      {
        topic: "Anticoagulants — Héparine vs AVK",
        title: "⚖️ المتّهم: جرعة Héparine على TCA مرتفع!",
        vitals: "مريض DVT على Héparine IV · TCA = 3.8 × الشاهد · نزيف خفيف باللثة",
        story: "القاضي عثمان بيفتح الجلسة: «الممرض قرّر يعطي المريض حقنة Héparine الجديدة لأنو وقتها إجا، رغم إنو الـ TCA طلع 3.8 أضعاف الطبيعي وفي نزيف خفيف باللثة. شو حكمك؟ بتدافع عن الحقنة ولا بتوقّفها، وشو الترياق الجاهز؟»",
        prompt: "اكتب حكمك ودفاعك بكلمتين (أو اختار الحكم تحت):",
        o: [
          "بوقّف الـ Héparine فوراً، ببلّغ الطبيب، وبحضّر Sulfate de protamine كترياق",
          "بعطي نص الجرعة وبراقب الضغط بعد ساعتين",
          "بعطي Vitamine K فوراً لأنها ترياق كل مميّعات الدم"
        ],
        a: 0,
        kw: ["وقف", "بوقف", "protamine", "بروتامين", "ترياق", "نزيف"],
        verdict: "الحكم: براءة للممرض اليقظ! الـ TCA الطبيعي للعلاج بالـ Héparine بين 1.5 و 2.5 × الشاهد. فوق 3 مع نزيف = خطر نزيف قاتل! الترياق هو Sulfate de protamine (أما Vitamine K فللـ AVK/Warfarine).",
        rule: "قاعدة LT: Héparine ⇐ مراقبة TCA / ترياق Protamine · AVK ⇐ مراقبة INR / ترياق Vitamine K."
      },
      {
        topic: "Cardiologie — Digoxine",
        title: "⚖️ المتّهم: حبة Digoxine لمريض نبضه 48/د!",
        vitals: "FC = 48 bpm · غثيان ورؤية صفراء (Xanthopsie) · K+ = 3.1 mEq/L",
        story: "القاضي عثمان: «الممرض شاف نبض المريض 48/د وعندو غثيان وهبوط بوتاسيوم 3.1، ومع هيك عطاه حبة Digoxine. شو حكم المحكمة؟»",
        prompt: "دافع أو احكم على القرار:",
        o: [
          "ممنوع منعاً باتاً! بوقّف الـ Digoxine فوراً (النبض < 60) وببلّغ الطبيب لتصحيح البوتاسيوم",
          "بعطي الحبة مع عصير برتقال لرفع البوتاسيوم",
          "بعطيها بس إذا كان الضغط فوق 120/80"
        ],
        a: 0,
        kw: ["60", "نبض", "وقف", "بوتاسيوم", "تسمم", "digoxine"],
        verdict: "حكم القاضي: إدانة واضحة! القاعدة الذهبية للـ Digoxine: نقيس النبض دقيقة كاملة قبل كل جرعة؛ إذا FC < 60/د أو في علامات تسمم (غثيان، اضطراب رؤية، نقص K+) منوقّف الدواء فوراً!",
        rule: "قاعدة LT: نقص البوتاسيوم (Hypokaliémie) بيزيد سمّية الـ Digoxine بشكل خطير."
      }
    ],
    er: [
      {
        topic: "OAP — Œdème Aigu du Poumon",
        title: "🚑 مناوبة 02:30 فجراً — ضيق نفس حاد!",
        vitals: "TA 190/110 · FC 124 · SpO2 83% · رشفات رئوية (Crépitants) + بلغم زهري رغوي",
        story: "الأستاذ عصام بيناديك عالطوارئ: «المريض عم يختنق وما عم يقدر يتمدّد، شفايفه مزرّقة وعم يطلع بلغم زهري رغوي. شو أوّل ٣ ثواني بتعملهن قبل ما تتلفت؟»",
        prompt: "شو أوّل تدخّل تمريضي منقذ للحياة؟",
        o: [
          "بقعده بوضعية الجلوس (Demi-assise / رجليه مدلدلين) + أوكسجين عالي التركيز + فتح خط وريدي للـ Furosémide (Lasilix)",
          "بمدّده مسطّح (Décubitus dorsal) وبعطيه سيروم مالح سريع 500ml",
          "بعملّه شفط بلغم عميق وبعطيه مهدّئ لينام"
        ],
        a: 0,
        kw: ["جلوس", "جالس", "assise", "اوكسجين", "o2", "lasilix", "furosemide"],
        verdict: "عصام: «وحش! وضعية الجلوس مع تدلية الرجلين بتقلّل العائد الوريدي (Précharge) عالقلب فوراً، والأوكسجين + Lasilix IV بينزّلوا المي من الرئة. تسطيح المريض أو إعطاؤه سيروم بهالحالة قاتل!»",
        rule: "قاعدة الطوارئ: OAP = وضعية جلوس + O2 + Diurétiques (Lasilix) + Dérivés nitrés."
      },
      {
        topic: "Choc anaphylactique",
        title: "🚑 حساسية قاتلة بعد إبرة مضاد حيوي!",
        vitals: "TA 72/40 · FC 138 · SpO2 88% · صفير تنفسي (Stridor) وطفح جلدي عام",
        story: "الأستاذ عصام: «بعد 3 دقايق من الـ Amoxicilline IV، المريض وقع ضغطه وصار عنده بحّة وصفير تنفسي. شو الدواء المنقذ رقم 1 وكيف بتعطيه؟»",
        prompt: "اختار القرار الأسرع والصح:",
        o: [
          "بوقّف الإبرة فوراً + بعطي Adrénaline IM بوسط الفخذ الخارجي + برفع رجليه",
          "بعطي Corticoïdes بس وبنتظر 20 دقيقة",
          "بكمّل المضاد الحيوي ببطء مع شوية مي"
        ],
        a: 0,
        kw: ["adrenaline", "ادرينالين", "وقف", "im", "فخذ"],
        verdict: "عصام: «ممتاز! بالصدمة التأقية (Choc anaphylactique)، الـ Adrénaline IM هي الدواء الوحيد المنقذ فورياً لأنها بتضيّق الأوعية وبتفتح القصبات. الكورتيزون والـ Antihistaminiques بيجوا مساندة بعدين.»",
        rule: "قاعدة الطوارئ: Choc anaphylactique = إيقاف المسبّب + Adrénaline IM فوراً."
      }
    ],
    error: [
      {
        topic: "AVC ischémique vs hémorragique",
        title: "🔍 تقرير تمريضي ملغّم — اكشف الغلطة القاتلة!",
        vitals: "مريض واصل بضعف مفاجئ بنصف الجسم الأيمن + صعوبة بالكلام منذ 40 دقيقة",
        story: "اقرأ هالملاحظة بملف الطوارئ:\n«تم استقبال المريض باشتباه AVC، تم فتح خط وريدي، قياس السكّر في الدم، وإعطاؤه حبة Aspirine 300mg فوراً قبل انتظار الـ Scanner الدماغي لتذويب الجلطة.»\nوين الغلطة القاتلة؟",
        prompt: "اكتب الغلطة أو اختارها من تحت:",
        o: [
          "إعطاء Aspirine قبل الـ Scanner! إذا كانت الـ AVC نزفية رح يقتل المريض",
          "قياس السكّر في الدم ما إلو داعي بمرضى الأعصاب",
          "فتح خط وريدي ممنوع بحالات الـ AVC"
        ],
        a: 0,
        kw: ["aspirine", "اسبرين", "scanner", "سكانر", "نزيف", "نزفي"],
        verdict: "مسكتها! ممنوع منعاً باتاً إعطاء أي مميّع دم (Aspirine / Héparine / Thrombolyse) قبل عمل Scanner cérébral (TDM) للتأكّد إنه الـ AVC إقفارية (Ischémique) ومش نزفية (Hémorragique). أما قياس السكّر فضروري لأن الـ Hypoglycémie بتقلّد الـ AVC!",
        rule: "فخ الـ LT: لا مميّع قبل الـ TDM الدماغي! ودايماً قيس الـ Glycémie أولاً."
      },
      {
        topic: "Perfusion KCl",
        title: "🔍 وصفة ليلية خطيرة — أين الغلطة القاتلة؟",
        vitals: "K+ = 2.6 mEq/L · تخطيط قلب فيه موجة T مسطّحة",
        story: "الممرض المناوب شاف البوتاسيوم واطي (2.6) وكتب على الكيس:\n«تحضير أمبولة KCl 1g وإعطاؤها Bolus IV سريع بالوريد المباشر ليرتفع البوتاسيوم بسرعة.»\nشو الغلطة اللي بتوقّف القلب؟",
        prompt: "حدّد الغلطة القاتلة:",
        o: [
          "إعطاء الـ KCl وريدياً مباشراً (IVD / Bolus)! البوتاسيوم بيوقف القلب فوراً ولازم يتمدّد ببطء",
          "قياس تخطيط القلب قبل البوتاسيوم غلط",
          "رقم 2.6 طبيعي وما بيحتاج علاج"
        ],
        a: 0,
        kw: ["kcl", "مباشر", "bolus", "سريع", "قلب", "توقف", "تمديد"],
        verdict: "برافو! الـ KCl ممنوع يُعطى IV direct أبداً — بيسبب توقّف قلب فوري (Arrêt cardiaque)! لازم يتمدّد داخل كيس سيروم ويتعطى ببطء على مضخة مع مراقبة الـ ECG.",
        rule: "القاعدة الحديدية: KCl = JAMAIS en IV directe!"
      }
    ],
    detective: [
      {
        topic: "Embolie pulmonaire",
        title: "🕵️ لغز الخثرة الهاربة في الطابق الثالث!",
        vitals: "مريضة بعد عملية ورك بـ 4 أيام · ألم حاد بالصدر (Point de côté) + ضيق نفس مفاجئ + تسارع نبض 118",
        story: "مس إيفي بتهمسلك: «عنا جريمة غامضة! المريضة كانت نايمة بالتخت 4 أيام بعد الجراحة، وفجأة ركضت ضيقة النفس مع ألم طاعن بالصدر ونبض سريع، بس ساقها اليمين منفوخة ودافية شوي! مين الجاني اللي هرب من الرجل ووصل عالرئة؟»",
        prompt: "مين المجرم وشو أوّل إجراء بتعمله؟",
        o: [
          "الجاني: Embolie pulmonaire (من Phlébite بالرجل) — راحة تامة بالتخت، O2، ورفع الرأس",
          "الجاني: ذبحة صدرية مستقرة (Angor) — إعطاء Trinitrine تحت اللسان",
          "الجاني: ألم عضلي بعد الجراحة — زيادة مسكّنات الألم والمشي المبكر"
        ],
        a: 0,
        kw: ["embolie", "صمة", "جلطة", "رئة", "phlebite", "راحة", "اوكسجين"],
        verdict: "مس إيفي: «إصابة مباشرة يا محقّق! الخثرة تكوّنت بالوريد (TVP / Phlébite) بسبب قلّة الحركة بعد الجراحة، وهربت عالشريان الرئوي (Embolie pulmonaire). ممنوع نمشّي المريض أو ندلكله رجله! راحة + O2 + Anticoagulant.»",
        rule: "سر إيفي للحفظ: بعد جراحة عظام + ألم صدر مفاجئ + ضيق نفس = Embolie pulmonaire!"
      },
      {
        topic: "Hypoglycémie",
        title: "🕵️ لغز المريض اللي عم يتصرّف كأنه سكران!",
        vitals: "مريض سكري · عرق بارد غزير · رجفة · تخليط ذهني مفاجئ · أخذ Insuline وما تروّق",
        story: "مس إيفي: «المحققين فكّروه نعسان أو متوتّر! بس لما لمسنا جبينه لقيناه غرقان عرق بارد، وما أكل بعد إبرة الأنسولين الصباحية. مين الجاني وشو الحل السريع إذا واعي؟»",
        prompt: "اكشف الجاني والتصرّف الصح:",
        o: [
          "Hypoglycémie! بفحص السكّر فوراً وبعطيه 15g سكّر سريع (نص كباية عصير أو 3 حبات سكّر) إذا واعي",
          "Hyperglycémie! بعطيه إبرة Insuline زيادة فوراً",
          "جلطة! بتركه ينام ساعتين ليرتاح"
        ],
        a: 0,
        kw: ["hypo", "هبوط", "سكر", "عصير", "عرق", "15"],
        verdict: "مس إيفي: «ذكاء خارق! العرق البارد + الرجفة + التخليط = Hypoglycémie أكيدة (الدماغ ما بيتحمّل غياب السكّر). إذا واعي: قاعدة 15/15 (15g سكّر سريع ونفحص بعد 15 دقيقة). إذا غايب عن الوعي: G30% IV أو Glucagon!»",
        rule: "سر إيفي: عرق بارد ورجفة = هبوط سكّر (تحتاج سكّر) · عطش وتبوّل ورائحة أسيتون = ارتفاع سكّر."
      }
    ],
    podcast: [
      {
        topic: "Surveillance Post-Opératoire",
        title: "🎧 بودكاست دقيقة واحدة — أول 24 ساعة بعد العملية",
        vitals: "ملخص سريع من الأستاذ عثمان ومس إيفي قبل ما تطلع من المحطة",
        story: "«أهلين بطل! اليوم حلقتنا السريعة عن المراقبة بعد العملية (Surveillance post-op): أوّل شغلة بتتطّلع عليها هي مجرى التنفس والوعي (Score d'Aldrete)، تاني شغلة الضمادة (Pansement) إذا في دم عم ينزّ، تالت شغلة البول (Diurèse) لازم يكون على الأقل 30 ml/ساعة، ورابع شغلة الجرح والأنابيب (Drains). إذا شفت ضغط نازل مع نبض طالع والضمادة ناشفة؟ فكّر فوراً بنزيف داخلي!»",
        prompt: "سؤال التثبيت السريع على الحلقة: شو الحد الأدنى الطبيعي للبول بالساعة بعد العملية؟",
        o: [
          "على الأقل 30 ml / ساعة (أي أقل من هيك يعني خطر فشل كلوي أو نقص سوائل)",
          "5 ml / ساعة بكفّي",
          "500 ml / ساعة لازم ينزل"
        ],
        a: 0,
        kw: ["30", "مل", "ساعة", "بول", "diurese"],
        verdict: "عثمان وإيفي: «ممتاز! 30 ml/ساعة (أو 0.5 ml/kg/h) هو الرقم السحري بكل امتحانات الـ LT للـ Diurèse!»",
        rule: "قاعدة البودكاست: هبوط ضغط + تسارع نبض بعد الجراحة = نزيف حتى يثبت العكس!"
      }
    ]
  };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function beirutToday() {
    try {
      var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
      var m = {}; parts.forEach(function (p) { m[p.type] = p.value; });
      return m.year + "-" + m.month + "-" + m.day;
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
  }
  function dayNum(ymd) {
    var a = String(ymd).split("-");
    return Math.floor(Date.UTC(+a[0], (+a[1]) - 1, +a[2]) / 86400000);
  }
  function todayFormatIdx(offset) {
    var d0 = dayNum(beirutToday()) + (offset | 0);
    return ((d0 % FORMATS.length) + FORMATS.length) % FORMATS.length;
  }

  function pickTopicHint() {
    try {
      var path = lsGet("nursin_path_v1");
      if (path && path.steps && path.steps.length) {
        var st = path.steps[0];
        if (st && st.t) return st.t;
      }
      var N = w.NursinLessons;
      if (N && N.parts && N.parts.length) {
        var idx = dayNum(beirutToday()) % N.parts.length;
        return N.parts[idx].n || "Soins infirmiers LT";
      }
    } catch (e) {}
    return "Soins infirmiers — Préparation LT";
  }

  function snd(ok) {
    try {
      var C = w.AudioContext || w.webkitAudioContext; if (!C) return;
      var c = snd.c || (snd.c = new C()); if (c.state === "suspended" && c.resume) c.resume();
      (ok ? [660, 990] : [300, 220]).forEach(function (fq, i) {
        var o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + i * 0.11;
        o.type = ok ? "sine" : "triangle"; o.frequency.value = fq;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.08, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
        o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.22);
      });
    } catch (e) {}
  }

  function speakText(txt, btn) {
    try {
      if (!w.speechSynthesis || !w.SpeechSynthesisUtterance) return;
      if (speakText.b === btn) { w.speechSynthesis.cancel(); btn.textContent = "🔊 اسمع الحلقة"; speakText.b = null; return; }
      w.speechSynthesis.cancel();
      var cl = String(txt || "").replace(/[\u2600-\u27BF\uFE0F\u200D]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, " ").replace(/\s+/g, " ").trim();
      var ut = new w.SpeechSynthesisUtterance(cl);
      ut.lang = "ar-SA"; ut.rate = 0.96;
      speakText.b = btn; btn.textContent = "⏹️ وقّف الصوت";
      ut.onend = ut.onerror = function () { if (speakText.b === btn) { btn.textContent = "🔊 اسمع الحلقة"; speakText.b = null; } };
      w.speechSynthesis.speak(ut);
    } catch (e) {}
  }

  function css() {
    if (d.getElementById("lndailycss")) return;
    var s = d.createElement("style"); s.id = "lndailycss";
    s.textContent =
      ".lnd-card{background:var(--card,#fff);border:1px solid var(--line,#e2e8f0);border-radius:18px;padding:15px;box-shadow:0 8px 24px rgba(15,23,42,.06);margin-bottom:14px}" +
      ".lnd-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;flex-wrap:wrap}" +
      ".lnd-who{display:flex;align-items:center;gap:10px}" +
      ".lnd-who img{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #0f766e}" +
      ".lnd-who b{display:block;font-size:14.5px}" +
      ".lnd-who small{display:block;font-size:12px;opacity:.76}" +
      ".lnd-badge{padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(15,118,110,.12);color:#0f766e}" +
      ".lnd-title{margin:4px 0 8px;font-size:17px;font-weight:800;line-height:1.4}" +
      ".lnd-vitals{padding:8px 11px;border-radius:11px;background:rgba(2,132,199,.08);border:1px solid rgba(2,132,199,.22);font-size:12.5px;font-weight:700;margin-bottom:10px;line-height:1.55}" +
      ".lnd-story{font-size:15px;line-height:1.8;white-space:pre-line;margin:0 0 12px}" +
      ".lnd-prompt{font-weight:700;font-size:14px;margin:0 0 8px;color:var(--pri,#0f766e)}" +
      ".lnd-inpwrap{display:flex;gap:8px;margin:10px 0 12px}" +
      ".lnd-inp{flex:1;padding:10px 12px;border-radius:12px;border:1px solid var(--line,#cbd5e1);background:var(--bg,#f8fafc);color:inherit;font:inherit;font-size:14px}" +
      ".lnd-verdict{margin-top:12px;padding:13px;border-radius:14px;background:rgba(15,118,110,.08);border:1px solid rgba(15,118,110,.28);line-height:1.7;font-size:14.5px}" +
      ".lnd-verdict.bad{background:rgba(220,38,38,.08);border-color:rgba(220,38,38,.28)}" +
      ".lnd-rule{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(245,158,11,.13);font-size:13px;font-weight:700}" +
      ".lnd-foot{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center;justify-content:space-between}" +
      ".lnd-mini{font-size:12px;opacity:.78}";
    (d.head || d.documentElement).appendChild(s);
  }

  function getCachedToday(fmtId, ymd) {
    var c = lsGet(K);
    if (c && c.ymd === ymd && c.fmt === fmtId && c.sc) return c;
    return null;
  }

  function pickOfflineScenario(fmtId, ymd, extraIdx) {
    var list = BANK[fmtId] || BANK.court;
    var ix = (dayNum(ymd) + (extraIdx | 0)) % list.length;
    return list[ix];
  }

  function fetchAiScenario(fmt, topic, cb) {
    if ((w.navigator && w.navigator.onLine === false) || !w.fetch) { cb(null); return; }
    var roleDesc = {
      court: "محكمة التمريض بقيادة القاضي عثمان: حط حالة سريرية أو دوائية فيها قرار مشبوه واطلب من الطالب يحكم ويدافع",
      er: "مناوبة الطوارئ بقيادة الأستاذ عصام: مريض واصل بعلامات حيوية حرجة واطلب أوّل تدخل تمريضي منقذ",
      error: "تقرير تمريضي ملغّم فيه غلطة قاتلة مخفية بين السطور واطلب من الطالب يكشفها",
      detective: "قصة تحقيق بوليسية قصيرة من مس إيفي بتشبيه ممتع لأعراض مرض أو دواء ليحزره الطالب",
      podcast: "ملخص بودكاست لبناني سريع (4 أسطر) لمفهوم أساسي بالتمريض مع سؤال تثبيت واحد"
    }[fmt.id] || "تحدي تمريضي تفاعلي";

    var prompt =
      "أنت تصنع تحدّي اليوم التفاعلي لطالب تمريض لبناني (امتحان LT) عن موضوع: " + topic + ".\n" +
      "الأسلوب المطلوب حصراً: " + roleDesc + ".\n" +
      "أجب بـ JSON صالح فقط (بدون أي نص قبله أو بعده وبدون ```):\n" +
      '{"title":"عنوان قصير جذاب مع إيموجي","vitals":"سطر علامات حيوية أو سياق مختصر","story":"النص التفاعلي بالعربي اللبناني (٣-٤ جمل قصيرة مشوّقة)","prompt":"السؤال المباشر للطالب","o":["الخيار الصح (مختصر)","خيار غلط معقول 1","خيار غلط معقول 2"],"a":0,"kw":["كلمة1","كلمة2","كلمة3"],"verdict":"رد الأستاذ وتفسير الحكم بالعربي اللبناني","rule":"قاعدة ذهبية للـ LT بسطر واحد"}';

    w.NursinAIFetch(WORKER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", text: prompt }] })
    }).then(function (r) { if (!r.ok) throw 1; return r.json(); }).then(function (j) {
      var raw = String((j && j.text) || "").trim();
      var m = raw.match(/\{[\s\S]*\}/);
      if (!m) throw 1;
      var obj = JSON.parse(m[0]);
      if (!obj || !obj.story || !Array.isArray(obj.o) || obj.o.length < 2) throw 1;
      obj.a = typeof obj.a === "number" ? obj.a : 0;
      cb(obj);
    }).catch(function () { cb(null); });
  }

  function evaluateFreeText(fmt, sc, txt, cb) {
    var low = String(txt || "").toLowerCase();
    var kws = sc.kw || [];
    var hits = 0;
    kws.forEach(function (k) { if (low.indexOf(String(k).toLowerCase()) > -1) hits++; });
    if ((w.navigator && w.navigator.onLine === false) || !w.fetch) {
      cb(hits >= 1, hits >= 1 ? sc.verdict : "محاولة منيحة! بس انتبه للتفصيل الأساسي:\n" + sc.verdict);
      return;
    }
    var p = "الطالب جاوب على تحدّي (" + fmt.name + ") اللي قصته: «" + sc.story + "».\n" +
      "الجواب المرجعي الصحيح: «" + sc.verdict + "».\n" +
      "جواب الطالب كان: «" + txt + "».\n" +
      "قيّم جوابه بسطرين بالعربي اللبناني بأسلوب " + fmt.teacher + " (ابدأ بكلمة ✅ صح أو ⚠️ قريب/غلط، وشجّعه أو صحّحله المعلومة مباشرة بدون مقدمات).";
    w.NursinAIFetch(WORKER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", text: p }] })
    }).then(function (r) { if (!r.ok) throw 1; return r.json(); }).then(function (j) {
      var t = String((j && j.text) || "").replace(/\*\*?/g, "").trim();
      if (!t) throw 1;
      cb(t.indexOf("✅") > -1 || hits >= 1, t);
    }).catch(function () {
      cb(hits >= 1, (hits >= 1 ? "✅ برافو! " : "⚠️ انتبه: ") + sc.verdict);
    });
  }

  function render(container) {
    if (!container) return;
    css();
    var ymd = beirutToday();
    var state = lsGet(K) || {};
    var offset = (state.ymd === ymd && typeof state.offset === "number") ? state.offset : 0;
    var fmt = FORMATS[todayFormatIdx(offset)];
    var extraIdx = (state.ymd === ymd && state.extraIdx) ? state.extraIdx : 0;
    var cached = getCachedToday(fmt.id, ymd);

    var sc = (cached && cached.sc) ? cached.sc : pickOfflineScenario(fmt.id, ymd, extraIdx);
    var picked = (cached && cached.picked != null) ? cached.picked : null;
    var freeReply = (cached && cached.freeReply) ? cached.freeReply : null;
    var freeOk = (cached && typeof cached.freeOk === "boolean") ? cached.freeOk : null;

    function persist(patch) {
      var cur = lsGet(K) || {};
      if (cur.ymd !== ymd) cur = { ymd: ymd, offset: offset, extraIdx: extraIdx, fmt: fmt.id, sc: sc };
      for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) cur[k] = patch[k];
      lsSet(K, cur);
    }

    function paint(loadingAi) {
      var answered = picked != null || freeReply != null;
      var ok = picked != null ? (picked === sc.a) : !!freeOk;
      var L3 = "abcd";
      var h =
        '<div class="lnd-card">' +
          '<div class="lnd-top">' +
            '<div class="lnd-who">' +
              '<img src="' + esc(fmt.avatar) + '" alt="' + esc(fmt.teacher) + '">' +
              '<div><b>' + esc(fmt.icon + " " + fmt.name) + '</b><small>تحدّي اليوم (' + esc(ymd) + ') · ' + esc(sc.topic || "LT") + '</small></div>' +
            '</div>' +
            '<span class="lnd-badge">' + esc(fmt.badge) + '</span>' +
          '</div>' +
          '<div class="lnd-title">' + esc(sc.title) + '</div>' +
          (sc.vitals ? '<div class="lnd-vitals">🩺 ' + esc(sc.vitals) + '</div>' : '') +
          '<p class="lnd-story">' + esc(sc.story) + '</p>' +
          (fmt.id === "podcast" && w.speechSynthesis ? '<p style="margin:0 0 10px"><button type="button" class="btn sm" data-lnd="say">🔊 اسمع الحلقة</button></p>' : '') +
          '<p class="lnd-prompt">❓ ' + esc(sc.prompt || "شو قرارك؟") + '</p>' +
          (!answered ? (
            '<div class="lnd-inpwrap">' +
              '<input type="text" class="lnd-inp" id="lnd-free" placeholder="اكتب حكمك أو جوابك هون بأسلوبك…">' +
              '<button type="button" class="btn pri" data-lnd="send">إرسال</button>' +
            '</div>'
          ) : '') +
          '<div class="lnd-opts">' +
            (sc.o || []).map(function (opt, i) {
              var cls = "";
              if (picked != null) {
                if (i === sc.a) cls = " ok";
                else if (i === picked) cls = " bad";
              }
              return '<button type="button" class="opt' + cls + '" data-lndopt="' + i + '"' + (answered ? " disabled" : "") + '><span class="l" dir="ltr">' + L3.charAt(i) + '</span><span>' + esc(opt) + '</span></button>';
            }).join("") +
          '</div>' +
          (answered ? (
            '<div class="lnd-verdict' + (ok ? "" : " bad") + '">' +
              '<div><b>' + (ok ? "✅ أحسنت!" : "❌ انتبه للتركاية!") + '</b> ' + esc(freeReply || sc.verdict) + '</div>' +
              (sc.rule ? '<div class="lnd-rule">💎 ' + esc(sc.rule) + '</div>' : '') +
            '</div>'
          ) : '') +
          '<div class="lnd-foot">' +
            '<span class="lnd-mini">' + (loadingAi ? "⏳ عم حضّرلك سيناريو مخصّص لليوم…" : "كل يوم بينزل تحدّي واحد لحاله تلقائياً") + '</span>' +
            '<button type="button" class="btn sm" data-lnd="nextfmt">🎲 جولة تانية (' + esc(FORMATS[(todayFormatIdx(offset + 1))].icon) + ')</button>' +
          '</div>' +
        '</div>';

      container.innerHTML = h;

      var optBtns = container.querySelectorAll("[data-lndopt]");
      for (var i = 0; i < optBtns.length; i++) {
        optBtns[i].addEventListener("click", function () {
          if (picked != null || freeReply != null) return;
          picked = +this.getAttribute("data-lndopt");
          snd(picked === sc.a);
          persist({ fmt: fmt.id, sc: sc, picked: picked });
          try { if (w.NursinStudy && w.NursinStudy.activity) w.NursinStudy.activity("quiz"); } catch (e) {}
          paint(false);
        });
      }
      var sendBtn = container.querySelector('[data-lnd="send"]');
      var inp = d.getElementById("lnd-free");
      function submitFree() {
        if (!inp) return;
        var val = inp.value.trim();
        if (!val) return;
        sendBtn.disabled = true; sendBtn.textContent = "⏳…";
        evaluateFreeText(fmt, sc, val, function (isOk, msg) {
          freeOk = isOk; freeReply = msg;
          snd(isOk);
          persist({ fmt: fmt.id, sc: sc, freeOk: isOk, freeReply: msg });
          try { if (w.NursinStudy && w.NursinStudy.activity) w.NursinStudy.activity("quiz"); } catch (e) {}
          paint(false);
        });
      }
      if (sendBtn) sendBtn.addEventListener("click", submitFree);
      if (inp) inp.addEventListener("keydown", function (e) { if (e.key === "Enter") submitFree(); });

      var sayBtn = container.querySelector('[data-lnd="say"]');
      if (sayBtn) sayBtn.addEventListener("click", function () { speakText(sc.story, sayBtn); });

      var nxBtn = container.querySelector('[data-lnd="nextfmt"]');
      if (nxBtn) nxBtn.addEventListener("click", function () {
        offset = (offset + 1) % FORMATS.length;
        extraIdx = extraIdx + 1;
        fmt = FORMATS[todayFormatIdx(offset)];
        sc = pickOfflineScenario(fmt.id, ymd, extraIdx);
        picked = null; freeReply = null; freeOk = null;
        lsSet(K, { ymd: ymd, offset: offset, extraIdx: extraIdx, fmt: fmt.id, sc: sc });
        paint(true);
        fetchAiScenario(fmt, pickTopicHint(), function (aiSc) {
          if (aiSc) { sc = aiSc; persist({ fmt: fmt.id, sc: sc }); }
          paint(false);
        });
      });
    }

    if (cached && cached.sc) {
      paint(false);
    } else {
      paint(true);
      fetchAiScenario(fmt, pickTopicHint(), function (aiSc) {
        if (aiSc) {
          sc = aiSc;
          persist({ fmt: fmt.id, sc: sc });
        } else {
          persist({ fmt: fmt.id, sc: sc });
        }
        paint(false);
      });
    }
  }

  w.NursinDailyStrat = { render: render, FORMATS: FORMATS, beirutToday: beirutToday };
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : null);
