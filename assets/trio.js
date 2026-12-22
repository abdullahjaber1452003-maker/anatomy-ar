/* 👨‍🏫 فريق الأساتذة الثلاثة (عثمان + عصام + مس إيفي) — assets/trio.js
   Matches the approved Mobile & Desktop Glass Designs. ES5 compatible. */
(function (w, d) {
  "use strict";
  if (w.NursinTrio) return;

  var WORKER = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";
  var TAB_K = "nursin_trio_tab_v1";
  var TEACHERS = [
    { id: "evy",   name: "أ. إيفي",  full: "مس إيفي",     role: "تبسيط الفكرة بعمق وحِيَل الحفظ", av: "assets/avatars/a02.webp", color: "#0d9488", placeholder: "ناقش أ. إيفي واسألها عن أي تفصيل…",   chips: [{ k: "deep", label: "🧠 اشرحيلي بتعمّق" }, { k: "simplify", label: "✨ بسّطيلي بتشبيه" }, { k: "case", label: "🩺 مثال سريري" }, { k: "quiz", label: "🎯 اسألني سؤال" }, { k: "coteach", label: "🤝 مداخلة أستاذ تاني" }] },
    { id: "issam", name: "أ. عصام",  full: "الأستاذ عصام", role: "ممرض الطوارئ والمستشفى",           av: "assets/avatars/a01.webp", color: "#059669", placeholder: "اسأل أ. عصام عن التصرّف بالمستشفى…", chips: [{ k: "deep", label: "🏥 البروتوكول الكامل" }, { k: "case", label: "🚑 سيناريو طوارئ" }, { k: "simplify", label: "🩺 أول إجراء" }, { k: "quiz", label: "🎯 اختبرني" }, { k: "coteach", label: "🤝 مداخلة أستاذ تاني" }] },
    { id: "osman", name: "أ. عثمان", full: "الأستاذ عثمان",role: "خبير الـ LT والأساس العلمي",        av: "assets/avatars/a04.webp", color: "#0284c7", placeholder: "اسأل أ. عثمان عن أسئلة الـ LT…",     chips: [{ k: "deep", label: "📘 شرح علمي شامل" }, { k: "trap", label: "⚠️ فخاخ الـ LT" }, { k: "simplify", label: "✨ لخّصلي الفكرة" }, { k: "quiz", label: "🎯 سؤال LT" }, { k: "coteach", label: "🤝 مداخلة أستاذ تاني" }] }
  ];
  var TMAP = { evy: TEACHERS[0], issam: TEACHERS[1], osman: TEACHERS[2] };

  var TOPICS = [
    {
      key: "cardio",
      title: "الذبحة الصدرية (Angor) والجلطة (Infarctus)",
      sub: "أمراض القلب · Cardiologie",
      href: "cardio.html#infarctus",
      explain: {
        evy: [
          "الفرق الأساسي بين الذبحة (Angor) والجلطة (Infarctus) هو بدرجة انسداد الشريان التاجي:",
          "بالذبحة: الشريان متضيّق مؤقتاً — الوجع بيطلع مع المجهود وبيرتاح بالراحة أو Trinitrine تحت اللسان خلال 5–10 دقايق.",
          "بالجلطة: الشريان تسكّر تماماً بخثرة — الوجع شديد (> 20–30 دقيقة)، لا يزول بالراحة ولا بالـ Trinitrine، مع تعرّق بارد وغثيان.",
          "سرّ الحفظ: ذبحة = إنذار مؤقّت يزول بالراحة · جلطة = نخر عضلة قلبية + ارتفاع Troponine."
        ],
        osman: [
          "مقارنة الـ LT بين Angor و Infarctus:",
          "المدّة والاستجابة: Angor أقل من 15 دقيقة ويستجيب للـ Trinitrine · IDM أكثر من 20–30 دقيقة ومقاوم للـ Trinitrine.",
          "الفحوصات: بالجلطة يرتفع Troponine (أدق علامة) + يظهر على ECG ارتفاع قطعة ST (Sus-décalage ST).",
          "فخ الامتحان: مريض سكري أو مسن ممكن تجيه جلطة بدون وجع صدر واضح (Infarctus silencieux) مع ضيق نفس أو هبوط ضغط."
        ],
        issam: [
          "بأول 10 دقايق لوصول مريض وجع صدر عالطوارئ:",
          "1️⃣ تخطيط قلب ECG فوراً (≤ 10 دقايق) + قياس العلامات الحيوية (TA, FC, SpO₂).",
          "2️⃣ راحة تامة بالتخت، أكسجين إذا SpO₂ < 90%، وفتح خط وريدي.",
          "3️⃣ تحضير Aspirine + مضاد تخثر وتجهيز المريض للقسطرة (Coronarographie) إذا تأكد STEMI."
        ]
      },
      qs: [
        { q: "مريض وصل بألم صدري ضاغط منذ 35 دقيقة لم يزُل بعد حبتين Trinitrine، أي فحص يؤكّد نخر عضلة القلب؟", o: ["Troponine I/T", "Amylase sérique", "D-Dimères فقط"], a: 0, x: "الـ Troponine هي العلامة الحيوية الأكثر نوعية لنخر عضلة القلب (IDM)." },
        { q: "متى نعطي الأوكسجين لمريض الجلطة القلبية حسب التوصيات الحديثة؟", o: ["إذا كانت SpO₂ < 90% أو بوجود ضيق نفس واضح", "لكل مريض حتى لو SpO₂ = 99%", "فقط بعد خروج نتيجة الـ Troponine"], a: 0, x: "إعطاء O₂ عند تشبّع طبيعي ≥ 95% قد يضيّق الأوعية التاجية؛ يُعطى عند SpO₂ < 90%." }
      ]
    },
    {
      key: "pharma",
      title: "مضادات التخثّر (Héparine vs AVK)",
      sub: "علم الأدوية · Pharmacologie",
      href: "pharma.html#g-coag",
      explain: {
        evy: [
          "فرّق بين المميّعين بهالقاعدة السهلة:",
          "Héparine (إبر): مفعولها فوري وسريع، نراقبها بالـ TCA، وترياقها Sulfate de protamine.",
          "AVK مثل Sintrom / Warfarine (حبوب): مفعولها بطيء، نراقبها بالـ INR، وترياقها Vitamine K."
        ],
        osman: [
          "قواعد الـ LT في الـ Anticoagulants:",
          "HNF تُراقَب بالـ TCA (الهدف: 1.5 إلى 2.5 ضعف الشاهد)، مع مراقبة الصفائح خوفاً من TIH.",
          "AVK تُراقَب بالـ INR (الهدف غالباً بين 2 و 3). ممنوع حقن IM لمريض يأخذ مميّعات."
        ],
        issam: [
          "بالمستشفى قبل إعطاء المميّع:",
          "1️⃣ افحص TCA أو INR — إذا TCA > 3× أو INR > 4 وقّف الجرعة وبلّغ الطبيب فوراً.",
          "2️⃣ راقب علامات النزيف: لثة، Hématurie، Méléna، أو كدمات واسعة."
        ]
      },
      qs: [
        { q: "مريض يعالج بـ Héparine IV ظهرت عنده نتيجة TCA = 3.9 ضعف الشاهد مع نزيف باللثة. ما الإجراء الأول؟", o: ["إيقاف التسريب فوراً وتحضير Sulfate de protamine", "تخفيض السرعة للنصف وإعطاء Vitamine K", "إعطاء حقنة Lovenox بالعضل"], a: 0, x: "تجاوز الـ TCA لـ 3 أضعاف مع نزيف يستدعي إيقاف الـ Héparine وتحضير Sulfate de protamine." }
      ]
    },
    {
      key: "rea",
      title: "أنواع الصدمات (Les chocs) والتصرّف الفوري",
      sub: "العناية المركزة · Réanimation",
      href: "rea.html#r4",
      explain: {
        evy: [
          "الصدمة تعني نقص تروية الأعضاء: نقص حجم (نزيف)، قلبية (فشل ضخ)، أو توسّع أوعية (إنتانية/تأقية).",
          "العلامات المشتركة: هبوط ضغط (TA ↓) + تسارع نبض (FC ↑) + قلّة بول (Oligurie)."
        ],
        osman: [
          "الصدمة التأقية: الدواء المنقذ رقم 1 هو Adrénaline IM في منتصف الفخذ الخارجي فوراً.",
          "الصدمة القلبية: يُمنع إعطاء سوائل غزيرة لأنها تسبب وذمة رئوية (OAP)."
        ],
        issam: [
          "عند مريض بضغط 75/45 وجلد بارد ونبض 130: خطين وريد 16G/18G + NaCl 0.9% + O₂ + مراقبة Diurèse ≥ 30 ml/h."
        ]
      },
      qs: [
        { q: "بعد 3 دقائق من بدء تسريب مضاد حيوي وريدي، هبط الضغط إلى 70/40 مع Stridor. ما التدخل الأول؟", o: ["إيقاف التسريب فوراً وحقن Adrénaline IM", "إعطاء Hydrocortisone فقط والانتظار 15 دقيقة", "إعطاء Furosémide IV"], a: 0, x: "في Choc anaphylactique، إيقاف المسبب + Adrénaline IM فوراً هو الإجراء المنقذ للحياة." }
      ]
    },
    {
      key: "neuro",
      title: "مقياس غلاسكو (Score de Glasgow) والـ AVC",
      sub: "الأعصاب · Neurologie",
      href: "neuro.html#glasgow",
      explain: {
        evy: [
          "Glasgow يقيس الوعي من 3 إلى 15: عين (1–4) + كلام (1–5) + حركة (1–6). علامة ≤ 8 = غيبوبة وتحضير التنبيب."
        ],
        osman: [
          "في الـ AVC الحادة: ممنوع إعطاء Aspirine أو مميّع قبل إجراء Scanner cérébral (TDM) للتفريق بين Ischémique و Hémorragique."
        ],
        issam: [
          "قيّم الوعي بالنداء قبل الضغط المؤلم، وافحص الـ Glycémie capillaire والحدقتين (Mydriase unilatérale = خطر HTIC)."
        ]
      },
      qs: [
        { q: "مريض وصل بضعف نصفي مفاجئ واشتباه AVC. أي فحص يجب إجراؤه قبل إعطاء Aspirine؟", o: ["Scanner cérébral (TDM) بدون حقن مادة ظليلة", "تخطيط عضلات (EMG)", "صورة أشعة للصدر (Rx Thorax)"], a: 0, x: "الـ TDM الدماغي يفرّق بين الجلطة الإقفارية والنزيف؛ إعطاء مميع في حالة نزيف قاتل." }
      ]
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
  var VALID_TABS = { path: 1, weekly: 1, quiz: 1, subs: 1 };
  function getTab() {
    try {
      var v = w.localStorage.getItem(TAB_K);
      if (v === "live" || v === "lt") return "quiz";
      if (v === "prog" || v === "tools") return "subs";
      if (v === "daily") return "path";
      return VALID_TABS[v] ? v : "path";
    } catch (e) { return "path"; }
  }
  function setTab(v) {
    try { if (VALID_TABS[v]) w.localStorage.setItem(TAB_K, v); } catch (e) {}
  }
  function injectCss() {
    if (d.getElementById("ntrio-css")) return;
    var lk = d.createElement("link");
    lk.id = "ntrio-css";
    lk.rel = "stylesheet";
    lk.href = "assets/trio.css?v=20261214p";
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

  /* ---------------- Shared Interactive Teacher Chat (Desktop Modal + Mobile Inline Sheet) ---------------- */
  function fmtChat(s) {
    var safe = esc(String(s == null ? "" : s));
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    return safe;
  }
  function isBusyReply(txt) {
    if (!txt || txt.length < 18) return true;
    if (txt.length < 180 && /في ضغط|حاول لاحقاً|حاول بعد|مشغول حالياً|غير متاح حالياً|service busy|rate limit|overload/i.test(txt)) return true;
    return false;
  }
  function localReply(teacherId, topic, userMsg) {
    var msg = String(userMsg || "").toLowerCase();
    var exp = (topic.explain && topic.explain[teacherId]) || topic.explain.evy || [];
    if (/بسط|بسّط|لخص|لخّص/.test(msg)) return exp.slice(0, 3).join("\n");
    if (/مثال|طوارئ|حالة|مريض/.test(msg) || (/سرير/.test(msg) && msg.indexOf("التطبيق السريري") < 0)) return (topic.explain.issam || exp).slice(0, 3).join("\n");
    if (/فخ|lt/.test(msg)) return (topic.explain.osman || exp).slice(0, 3).join("\n");
    return exp.join("\n");
  }
  function askWorker(teacherId, topic, userMsg, threadHistory, cb) {
    if (typeof threadHistory === "function") { cb = threadHistory; threadHistory = []; }
    if ((w.navigator && w.navigator.onLine === false) || !w.fetch) { cb(localReply(teacherId, topic, userMsg), false); return; }
    var T = TMAP[teacherId] || TEACHERS[0];
    var roleStyle = teacherId === "evy"
      ? "أسلوبك: اشرح الفيزيولوجيا المرضية ببساطة (ليش هيك بيصير؟)، قدّم تشبيهاً عملياً ذكياً، فرّق بين المفاهيم المتشابهة، وأعطِ حيلة حفظ للامتحان."
      : teacherId === "issam"
      ? "أسلوبك: اشرح التصرّف السريري بالمستشفى خطوة بخطوة: التقييم الأولي وعلامات الخطر (ABCDE)، أول تدخّل تمريضي منقذ، المراقبة (Surveillance) والأدوية، وأهم ممنوعات."
      : "أسلوبك: اشرح بمنهجية امتحان الـ LT اللبناني الرسمي: المصطلحات الفرنسية المفتاحية بالحرف مع معناها، القيم الطبيعية والحدود الحرجة، وفخاخ أسئلة الدورات الرسمية.";
    var lessonCtx = topic.rawText ? ("\nنص الفقرة/الدرس المرجعي:\n" + String(topic.rawText).slice(0, 2200)) : "";
    var sys =
      "أنت " + T.full + " (" + T.role + ") على منصة nursin.store للتمريض في لبنان.\n" +
      "الموضوع الحالي: «" + topic.title + "» (" + (topic.sub || "") + ").\n" +
      roleStyle + "\n" +
      "قدّم شرحاً غنياً، متعمّقاً، ومرتّباً بعناوين ونقاط واضحة بالعربي اللبناني السلس مع المصطلحات الطبية الفرنسية مع معناها. لا تختصر بشكل سطحي، ولا تعتذر أو تحيل الطالب لصفحة أخرى." +
      lessonCtx;
    var msgs = [];
    var hist = (threadHistory || []).filter(function (m) { return m && (m.role === "me" || m.role === "ai") && m.text && m.text.indexOf("⏳") !== 0; }).slice(-6);
    for (var hi = 0; hi < hist.length; hi++) {
      msgs.push({ role: hist[hi].role === "me" ? "user" : "assistant", text: hist[hi].text });
    }
    msgs.push({ role: "user", text: userMsg });
    var done = false;
    var tm = setTimeout(function () { if (!done) { done = true; cb(localReply(teacherId, topic, userMsg), false); } }, 45000);
    w.NursinAIFetch(WORKER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: msgs, context: sys })
    }).then(function (r) { if (!r.ok) throw 1; return r.json(); }).then(function (j) {
      if (done) return; done = true; clearTimeout(tm);
      var t = String((j && j.text) || "").trim();
      if (isBusyReply(t)) cb(localReply(teacherId, topic, userMsg), false);
      else cb(t, true);
    }).catch(function () {
      if (done) return; done = true; clearTimeout(tm);
      cb(localReply(teacherId, topic, userMsg), false);
    });
  }
  function askCoTeacher(mainId, topic, lastReply, cb) {
    if ((w.navigator && w.navigator.onLine === false) || !w.fetch) { cb(null); return; }
    var coMap = { evy: "issam", issam: "osman", osman: "evy" };
    var coId = coMap[mainId] || "osman";
    var M = TMAP[mainId] || TEACHERS[0], C = TMAP[coId] || TEACHERS[2];
    var coAngle = coId === "issam"
      ? "تدخّل بنقطة سريرية منقذة بالمستشفى أو علامة خطر عالطوارئ تتعلق بكلام " + M.name
      : coId === "osman"
      ? "تدخّل بفخ امتحان LT رسمي أو مصطلح فرنسي دقيق يكمّل كلام " + M.name
      : "تدخّل بتشبيه سريع أو حيلة حفظ ذكية تثبّت كلام " + M.name;
    var sys =
      "أنت " + C.full + " (" + C.role + ") تشارك " + M.full + " في تدريس طالب تمريض في لبنان حول «" + topic.title + "».\n" +
      coAngle + " بأسلوب قصير وحاد الذكاء (2 إلى 4 أسطر فقط) واختم بسؤال ذكي واحد يتحدّى الطالب.";
    var done = false;
    var tm = setTimeout(function () { if (!done) { done = true; cb(null); } }, 24000);
    w.NursinAIFetch(WORKER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", text: "قال " + M.name + ":\n" + String(lastReply || "").slice(0, 700) + "\n\nأضف مداخلتك السريعة كأستاذ مشارك:" }],
        context: sys
      })
    }).then(function (r) { if (!r.ok) throw 1; return r.json(); }).then(function (j) {
      if (done) return; done = true; clearTimeout(tm);
      var t = String((j && j.text) || "").trim();
      cb(isBusyReply(t) ? null : { teacherId: coId, text: t });
    }).catch(function () { if (!done) { done = true; cb(null); } });
  }
  function pickSmartQuiz(topic) {
    if (w.QUIZ && w.QUIZ.length) {
      var matched = w.QUIZ.filter(function (q) {
        return q && q.t === topic.key && q.o && q.o.length >= 3 && q.q && q.q.length > 28;
      });
      if (matched.length) return matched[Math.floor(Math.random() * matched.length)];
    }
    var list = topic.qs || [];
    return list[Math.floor(Math.random() * list.length)] || null;
  }
  function injectChatCss() {
    if (d.getElementById("trio-chat-css")) return;
    var s = d.createElement("style"); s.id = "trio-chat-css";
    s.textContent =
      ".tc-backdrop{position:fixed;inset:0;z-index:95;background:rgba(15,23,42,.36);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Cairo',system-ui,sans-serif}" +
      ".tc-modal{width:100%;max-width:560px;max-height:86vh;display:flex;flex-direction:column;border-radius:26px;background:rgba(255,255,255,.94);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1.5px solid rgba(255,255,255,.98);box-shadow:0 24px 64px rgba(15,23,42,.22);overflow:hidden;color:#0f292e}" +
      "html[data-theme='night'] .tc-modal{background:rgba(10,32,34,.95);border-color:rgba(94,234,212,.28);color:#ecfeff}" +
      ".tc-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 15px;border-bottom:1px solid rgba(15,118,110,.12)}" +
      ".tc-hd-who{display:flex;align-items:center;gap:10px;min-width:0}" +
      ".tc-hd-who img{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2.5px solid #0d9488;flex:none}" +
      ".tc-hd-who b{display:block;font-size:14.5px;font-weight:900;line-height:1.25}" +
      ".tc-hd-who small{display:block;font-size:11.5px;color:#0f766e;font-weight:700}" +
      "html[data-theme='night'] .tc-hd-who small{color:#5eead4}" +
      ".tc-x{width:32px;height:32px;border-radius:50%;border:0;background:rgba(15,23,42,.06);color:inherit;font-size:15px;cursor:pointer;flex:none}" +
      ".tc-body{flex:1;overflow-y:auto;padding:12px 15px;display:flex;flex-direction:column;gap:9px}" +
      ".tc-exp{padding:11px 13px;border-radius:16px;background:rgba(240,253,250,.92);border:1px solid rgba(13,148,136,.16);font-size:13px;line-height:1.68}" +
      "html[data-theme='night'] .tc-exp{background:rgba(255,255,255,.06);border-color:rgba(94,234,212,.2)}" +
      ".tc-exp ul{margin:0;padding-inline-start:18px}.tc-exp li{margin:4px 0}" +
      ".tc-chips{display:flex;gap:6px;flex-wrap:wrap}" +
      ".tc-chip{padding:6px 11px;border-radius:999px;border:1px solid rgba(13,148,136,.24);background:#fff;color:#0f766e;font:800 11.5px/1.2 'Cairo',sans-serif;cursor:pointer}" +
      "html[data-theme='night'] .tc-chip{background:rgba(255,255,255,.08);color:#5eead4;border-color:rgba(94,234,212,.28)}" +
      ".tc-msg{max-width:90%;padding:9px 12px;border-radius:16px;font-size:13px;line-height:1.6;white-space:pre-line}" +
      ".tc-msg.me{align-self:flex-start;background:linear-gradient(135deg,#0d9488,#0f766e);color:#fff;border-bottom-right-radius:4px}" +
      ".tc-msg.ai{align-self:flex-end;background:rgba(255,255,255,.95);border:1px solid rgba(13,148,136,.16);color:#0f292e;border-bottom-left-radius:4px}" +
      "html[data-theme='night'] .tc-msg.ai{background:rgba(255,255,255,.09);color:#ecfeff;border-color:rgba(94,234,212,.2)}" +
      ".tc-qbox{padding:10px 12px;border-radius:16px;background:rgba(240,253,250,.92);border:1px solid rgba(13,148,136,.22)}" +
      "html[data-theme='night'] .tc-qbox{background:rgba(6,40,37,.8)}" +
      ".tc-qopt{display:block;width:100%;text-align:start;padding:8px 10px;margin:4px 0;border-radius:11px;border:1px solid rgba(13,148,136,.22);background:#fff;color:inherit;font:700 12.5px/1.4 'Cairo',sans-serif;cursor:pointer}" +
      "html[data-theme='night'] .tc-qopt{background:rgba(255,255,255,.07)}" +
      ".tc-qopt.ok{background:rgba(16,185,129,.22);border-color:#10b981}" +
      ".tc-qopt.bad{background:rgba(239,68,68,.2);border-color:#ef4444}" +
      ".tc-foot{display:flex;align-items:center;gap:8px;padding:9px 13px;border-top:1px solid rgba(15,118,110,.12);background:rgba(255,255,255,.78)}" +
      "html[data-theme='night'] .tc-foot{background:rgba(5,25,26,.85)}" +
      ".tc-inp{flex:1;padding:9px 13px;border-radius:999px;border:1px solid rgba(13,148,136,.25);background:#fff;color:inherit;font:600 13px/1.2 'Cairo',sans-serif}" +
      "html[data-theme='night'] .tc-inp{background:rgba(255,255,255,.08)}" +
      ".tc-send{width:38px;height:38px;border-radius:50%;border:0;background:linear-gradient(135deg,#0d9488,#14b8a6);color:#fff;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none}" +
      ".tc-sheet{border-radius:24px;background:rgba(255,255,255,.92);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1.5px solid rgba(255,255,255,.98);box-shadow:0 18px 46px rgba(15,118,110,.12);overflow:hidden;margin-bottom:12px;font-family:'Cairo',system-ui,sans-serif;color:#0f292e}" +
      "html[data-theme='night'] .tc-sheet{background:linear-gradient(165deg,rgba(10,56,52,.92),rgba(4,24,23,.95));border-color:rgba(94,234,212,.25);color:#ecfeff}" +
      ".tc-sheet .tc-body{max-height:330px}";
    (d.head || d.documentElement).appendChild(s);
  }
  function buildInteractiveBody(container, teacherId, topic) {
    var T = TMAP[teacherId] || TEACHERS[0];
    var expLines = (topic.explain && topic.explain[teacherId]) || topic.explain.evy || [];
    var thread = [];
    var aiTurns = 0;
    function render() {
      var bodyEl = container.querySelector(".tc-body"); if (!bodyEl) return;
      var html =
        '<div class="tc-exp"><ul>' + expLines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul></div>" +
        '<div class="tc-chips">' +
          T.chips.map(function (c) { return '<button type="button" class="tc-chip" data-tcchip="' + c.k + '">' + esc(c.label) + "</button>"; }).join("") +
          (topic.href ? '<a class="tc-chip" href="' + esc(topic.href) + '" style="text-decoration:none">📄 افتح الدرس</a>' : "") +
        "</div>";
      thread.forEach(function (item, idx) {
        if (item.type === "quiz" && item.q) {
          var q = item.q;
          html += '<div class="tc-qbox">' +
            '<p style="margin:0 0 6px;font-weight:800;font-size:13px">🎯 ' + esc(q.q) + "</p>" +
            (q.o || []).map(function (opt, oi) {
              var cls = item.picked == null ? "" : (oi === q.a ? " ok" : (oi === item.picked ? " bad" : ""));
              return '<button type="button" class="tc-qopt' + cls + '" data-tcqo="' + idx + ":" + oi + '"' + (item.picked != null ? " disabled" : "") + ">" + esc(opt) + "</button>";
            }).join("") +
            (item.picked != null ? '<p class="small" style="margin:6px 0 0;font-weight:700">' + (item.picked === q.a ? "✅ صح! " : "❌ ") + esc(q.x || "") + "</p>" : "") +
          "</div>";
        } else if (item.role === "me") {
          html += '<div class="tc-msg me">' + esc(item.text) + "</div>";
        } else {
          var who = TMAP[item.tid || teacherId] || T;
          var canSave = item.text && item.text.indexOf("⏳") !== 0;
          html += '<div class="tc-msg ai' + (item.co ? " is-co" : "") + '">' +
            '<div class="tc-mwho"><img src="' + esc(who.av) + '" alt=""><b>' + esc(who.name) + "</b>" +
            (item.co ? '<span class="tc-cobadge">مداخلة</span><button type="button" class="tc-cosw" data-tcswitch="' + esc(who.id) + '">كمّل مع ' + esc(who.name) + " ↗</button>" : "") +
            "</div>" +
            '<div class="tc-mtxt">' + fmtChat(item.text) + "</div>" +
            (canSave ? '<div style="margin-top:6px"><button type="button" class="tc-chip" data-tcsave="' + idx + '" style="font-size:11px;padding:4px 9px">📝 احفظ بملاحظاتي</button></div>' : "") +
            "</div>";
        }
      });
      bodyEl.innerHTML = html;
      bodyEl.scrollTop = bodyEl.scrollHeight;
    }
    function saveReplyToNotes(whoName, replyText) {
      var meta = {
        refType: "q",
        refId: "trio_" + Date.now(),
        refText: whoName + ": " + String(replyText || "").slice(0, 600),
        subject: "other",
        lesson: topic.title || "مناقشة الأساتذة"
      };
      if (w.NursinNotes && w.NursinNotes.open) { w.NursinNotes.open(meta); return; }
      var sc = d.createElement("script");
      sc.src = "assets/notes.js?v=20261213f";
      sc.onload = function () { if (w.NursinNotes && w.NursinNotes.open) w.NursinNotes.open(meta); };
      (d.head || d.body || d.documentElement).appendChild(sc);
    }
    function sendUserText(txt, forceDeep) {
      if (!txt) return;
      thread.push({ role: "me", text: txt });
      thread.push({ role: "ai", tid: teacherId, text: "⏳ " + T.name + " عم يكتب…" });
      render();
      askWorker(teacherId, topic, txt, thread, function (reply, fromAI) {
        thread[thread.length - 1] = { role: "ai", tid: teacherId, text: reply };
        aiTurns++;
        render();
        if (fromAI && (forceDeep || aiTurns % 2 === 1)) {
          askCoTeacher(teacherId, topic, reply, function (co) {
            if (co && co.text) {
              thread.push({ role: "ai", tid: co.teacherId, co: true, text: co.text });
              render();
            }
          });
        }
      });
    }
    container.addEventListener("click", function (e) {
      var sv = e.target.closest && e.target.closest("[data-tcsave]");
      if (sv) {
        var si = +sv.getAttribute("data-tcsave");
        var msgItem = thread[si];
        if (msgItem && msgItem.text) {
          var whoObj = TMAP[msgItem.tid || teacherId] || T;
          saveReplyToNotes(whoObj.name, msgItem.text);
        }
        return;
      }
      var sw = e.target.closest && e.target.closest("[data-tcswitch]");
      if (sw) {
        openModal(sw.getAttribute("data-tcswitch"), topic);
        return;
      }
      var ch = e.target.closest && e.target.closest("[data-tcchip]");
      if (ch) {
        var k = ch.getAttribute("data-tcchip");
        if (k === "quiz") {
          var q = pickSmartQuiz(topic);
          if (q) { thread.push({ type: "quiz", q: q, picked: null }); render(); }
          return;
        }
        if (k === "coteach") {
          var lastAi = "";
          for (var ti = thread.length - 1; ti >= 0; ti--) { if (thread[ti].role === "ai" && !thread[ti].co && thread[ti].text.indexOf("⏳") !== 0) { lastAi = thread[ti].text; break; } }
          if (!lastAi) lastAi = expLines.join(" ");
          askCoTeacher(teacherId, topic, lastAi, function (co) {
            if (co && co.text) { thread.push({ role: "ai", tid: co.teacherId, co: true, text: co.text }); render(); }
          });
          return;
        }
        var pm = { deep: "اشرحيلي هالدرس بتعمّق وبشكل شامل مع ربط الفكرة بالامتحان والتطبيق السريري", simplify: "بسّطيلي هالفكرة أكتر بتشبيه عملي سريع", case: "اعطيني مثال سريري واقعي من المستشفى على هالدرس", trap: "شو أهم فخ بيجي بامتحان الـ LT على هالدرس؟" };
        sendUserText(pm[k] || ch.textContent, k === "deep");
        return;
      }
      var qo = e.target.closest && e.target.closest("[data-tcqo]");
      if (qo) {
        var ps = qo.getAttribute("data-tcqo").split(":");
        var qi = +ps[0], oi = +ps[1];
        if (thread[qi] && thread[qi].picked == null) { thread[qi].picked = oi; render(); }
        return;
      }
      var sb = e.target.closest && e.target.closest(".tc-send");
      if (sb) {
        var inp = container.querySelector(".tc-inp");
        if (inp && inp.value.trim()) { var v = inp.value.trim(); inp.value = ""; sendUserText(v); }
      }
    });
    var inpEl = container.querySelector(".tc-inp");
    if (inpEl) inpEl.addEventListener("keydown", function (e) { if (e.key === "Enter" && inpEl.value.trim()) { var v = inpEl.value.trim(); inp.value = ""; sendUserText(v); } });
    render();
  }
  function openModal(teacherId, topic) {
    injectCss(); injectChatCss();
    var old = d.getElementById("tc-backdrop"); if (old) old.remove();
    var T = TMAP[teacherId] || TEACHERS[0], tp = topic || TOPICS[0];
    var bd = d.createElement("div"); bd.id = "tc-backdrop"; bd.className = "tc-backdrop";
    bd.innerHTML =
      '<div class="tc-modal" role="dialog" aria-modal="true" aria-label="شرح ومناقشة مع ' + esc(T.name) + '">' +
        '<div class="tc-hd">' +
          '<div class="tc-hd-who"><img src="' + esc(T.av) + '" alt="' + esc(T.name) + '"><div><b>شرح ومناقشة مع ' + esc(T.name) + " — " + esc(tp.title) + "</b><small>" + esc(T.role) + " · " + esc(tp.sub) + "</small></div></div>" +
          '<button type="button" class="tc-x" aria-label="إغلاق">✕</button>' +
        "</div>" +
        '<div class="tc-body"></div>' +
        '<div class="tc-foot"><input type="text" class="tc-inp" placeholder="' + esc(T.placeholder) + '"><button type="button" class="tc-send" aria-label="إرسال">➤</button></div>' +
      "</div>";
    d.body.appendChild(bd);
    bd.querySelector(".tc-x").addEventListener("click", function () { bd.remove(); });
    bd.addEventListener("click", function (e) { if (e.target === bd) bd.remove(); });
    buildInteractiveBody(bd.querySelector(".tc-modal"), teacherId, tp);
    setTimeout(function () { var inp = bd.querySelector(".tc-inp"); if (inp && inp.focus) try { inp.focus(); } catch (e) {} }, 60);
  }
  function mountInlineSheet(hostEl, teacherId, topic, onSwap) {
    if (!hostEl) return;
    injectCss(); injectChatCss();
    var T = TMAP[teacherId] || TEACHERS[0], tp = topic || TOPICS[0];
    hostEl.innerHTML =
      '<div class="tc-sheet">' +
        '<div class="tc-hd">' +
          '<div class="tc-hd-who"><img src="' + esc(T.av) + '" alt="' + esc(T.name) + '"><div><b>شرح ' + esc(T.name) + " — " + esc(tp.title) + "</b><small>" + esc(tp.sub) + "</small></div></div>" +
          (onSwap ? '<button type="button" class="tc-chip" id="tc-mob-swap">↻ درس تاني</button>' : "") +
        "</div>" +
        '<div class="tc-body"></div>' +
        '<div class="tc-foot"><input type="text" class="tc-inp" placeholder="' + esc(T.placeholder) + '"><button type="button" class="tc-send" aria-label="إرسال">➤</button></div>' +
      "</div>";
    if (onSwap) {
      var sw = d.getElementById("tc-mob-swap");
      if (sw) sw.addEventListener("click", onSwap);
    }
    buildInteractiveBody(hostEl.querySelector(".tc-sheet"), teacherId, tp);
  }
  w.NursinTrioChat = { TEACHERS: TEACHERS, TOPICS: TOPICS, openModal: openModal, mountInlineSheet: mountInlineSheet };

  /* ---------------- Mobile Home: 1-Tap Dashboard (Matches Approved iPhone Design, keeps hznav intact) ---------------- */
  var mobTopicIdx = 0, mobTrapIdx = 0, quickOpen = false, liveIdx = 0, quizIdx = 0, ltIdx = 0, qKind = "quiz";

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

    d.body.classList.add("trio-tab-path");

    var mobHeroHtml = "";
    try {
      var mr = w.NursinResume && w.NursinResume.get ? w.NursinResume.get() : null;
      if (mr && mr.u) {
        var mgo = mr.done && mr.nx ? mr.nx.u : mr.u;
        var mlb = (mr.done && mr.nx ? mr.nx.t : mr.t) || "آخر درس";
        mobHeroHtml =
          '<a class="trio-mob-hero" href="learn.html?u=' + encodeURIComponent(mgo) + '">' +
            '<div><small>▶ كمّل من وين وقفت</small><b>' + esc(mlb) + '</b><span>' + esc(mr.h || "ادخل دغري على وضع التعلّم التفاعلي") + '</span></div>' +
            '<span class="trio-mob-hero-cta">كمّل ←</span>' +
          '</a>';
      }
    } catch (e) {}
    if (!mobHeroHtml) {
      mobHeroHtml =
        '<a class="trio-mob-hero" href="learn.html?mode=daily">' +
          '<div><small>🎯 جاهز للدراسة؟</small><b>ابدأ جلسة اليوم التفاعلية</b><span>تحدّي اليوم + درس فقرة فقرة + دورة الأسبوع</span></div>' +
          '<span class="trio-mob-hero-cta">ابدأ ←</span>' +
        '</a>';
    }

    var actionsHtml =
      '<div class="trio-mob-actions" aria-label="اختصارات سريعة">' +
        '<a class="trio-mact c-teal" href="learn.html?mode=weekly"><span>📅</span><div><b>دورة الأسبوع</b><small>15 سؤال رسمي LT</small></div></a>' +
        '<a class="trio-mact c-amber" href="learn.html?mode=daily"><span>🎭</span><div><b>تحدّي اليوم</b><small>سيناريو وتفاعل</small></div></a>' +
        '<button type="button" class="trio-mact c-blue' + (quickOpen ? " on" : "") + '" data-mact="quick"><span>⚡</span><div><b>تدريب سريع</b><small>' + (quickOpen ? "إغلاق التدريب" : "سؤال فوري هون") + '</small></div></button>' +
        '<a class="trio-mact c-rose" href="learn.html"><span>📖</span><div><b>التعلّم والإتقان</b><small>فقرة فقرة + قفل</small></div></a>' +
      '</div>' +
      '<div class="trio-mob-subacts">' +
        '<a class="trio-msact" href="ward.html">🏥 محطة التمريض</a>' +
        '<a class="trio-msact" href="classes.html">🏫 معهد الزهراء</a>' +
        '<a class="trio-msact" href="games.html#live">🏥 الطوارئ</a>' +
        '<a class="trio-msact" href="learn.html?mode=smart">🧠 المختبر الذكي</a>' +
        '<a class="trio-msact" href="lt-exams.html">📜 دورات LT</a>' +
        '<a class="trio-msact" href="exam-prep.html">📅 خطة /20</a>' +
        '<a class="trio-msact" href="midterm.html">🎯 كل الدورات</a>' +
      '</div>';

    var quickDrawerHtml = "";
    if (quickOpen) {
      var qBar = '<div style="display:flex;gap:6px;margin-bottom:8px">' +
        '<button type="button" class="trio-qp' + (qKind === "quiz" ? " on" : "") + '" data-qkindbtn="quiz" style="flex:1;text-align:center">⚡ كويز فوري</button>' +
        '<button type="button" class="trio-qp' + (qKind === "lt" ? " on" : "") + '" data-qkindbtn="lt" style="flex:1;text-align:center">🎯 سؤال LT</button>' +
        '<button type="button" class="trio-qp' + (qKind === "live" ? " on" : "") + '" data-qkindbtn="live" style="flex:1;text-align:center">🏥 حالة لايف</button>' +
      '</div>';
      if (qKind === "live") quickDrawerHtml = qBar + renderInlineQuestion("live", "🏥 حالة سريرية لايف", liveIdx, "games.html#live", "غرفة الطوارئ ←");
      else if (qKind === "lt") quickDrawerHtml = qBar + renderInlineQuestion("lt", "🎯 سؤال من دورات الـ LT", ltIdx, "midterm.html", "خطة الامتحان ←");
      else quickDrawerHtml = qBar + renderInlineQuestion("quiz", "⚡ كويز سريع", quizIdx, "quiz.html", "الكويز الكامل ←");
      quickDrawerHtml = '<div id="trio-quick-drawer" style="margin-bottom:12px">' + quickDrawerHtml + '</div>';
    }

    var trioStripHtml =
      '<div class="trio-mob-trio">' +
        '<div class="trio-sechd" style="margin:0 0 8px"><span>👨‍🏫 اسأل الأساتذة (شرح معمّق)</span><small style="font-size:11px;opacity:.75">اضغط للمناقشة</small></div>' +
        '<div class="trio-mob-tpills">' +
          TOPICS.map(function (item, idx) {
            return '<button type="button" class="trio-tpill-sm' + (idx === (mobTopicIdx % TOPICS.length) ? " on" : "") + '" data-mtpic="' + idx + '">' + esc(item.title.split("(")[0].trim()) + "</button>";
          }).join("") +
        '</div>' +
        '<div class="trio-tpills-row">' +
          TEACHERS.map(function (t) {
            return '<button type="button" class="trio-tpill" data-mopen="' + t.id + '"><img src="' + t.av + '" alt="' + esc(t.name) + '"><span>' + esc(t.name) + "</span></button>";
          }).join("") +
        '</div>' +
      '</div>';

    var subCards = [
      { k: "rea", n: "العناية المركزة", s: "Réanimation", href: "rea.html", col: "#0d9488" },
      { k: "cardio", n: "أمراض القلب", s: "Cardiologie", href: "cardio.html", col: "#ec4899" },
      { k: "pharma", n: "علم الأدوية", s: "Pharmacologie", href: "pharma.html", col: "#f59e0b" },
      { k: "neuro", n: "قسم الأعصاب", s: "Neurologie", href: "neuro.html", col: "#10b981" }
    ];
    var SB = (w.NLESSONS && w.NLESSONS.subjects) || {};
    var skip = { rea: 1, cardio: 1, pharma: 1, neuro: 1 };
    var restKeys = Object.keys(SB).filter(function (k) { return !skip[k]; });
    var subsHtml =
      '<div class="trio-sechd"><span>📊 المواد والتقدّم</span><a class="btn sm" href="midterm.html">كل الدورات ←</a></div>' +
      '<div class="trio-subgrid" style="margin-bottom:10px">' +
        subCards.map(function (sc) {
          var p = subPct(sc.k);
          return '<div class="trio-sc"><div class="trio-sc-top"><div><b>' + esc(sc.n) + "</b><small>" + esc(sc.s) + "</small></div>" +
            '<div class="trio-sc-ring">' + ringSvg(p, sc.col) + "<span>" + p + "%</span></div></div>" +
            '<div class="trio-sc-acts"><a class="go" href="' + sc.href + '">ابدأ</a><a class="qz" href="quiz.html?t=' + sc.k + '">Quiz ⭐</a></div></div>';
        }).join("") +
      '</div>' +
      (restKeys.length ? '<div class="trio-allsubs">' + restKeys.map(function (k) {
        var s = SB[k], p = subPct(k);
        return '<a class="trio-subchip" href="' + esc(s.page || (k + ".html")) + '"><span>' + (s.e || "📘") + '</span><div><b>' + esc(s.ar || k) + '</b><small>' + p + '%</small></div></a>';
      }).join("") + '</div>' : "");

    /* ⚠️ فخاخ الامتحان: every «حيلة حفظ» from tricks-data.js (234 today) with a remembered position,
       so «التالي» always moves on - even after leaving the page (nursin_trap_v1). */
    function trapPool() {
      var pool = [];
      if (w.TRICKS) {
        var tks = Object.keys(w.TRICKS);
        for (var ti = 0; ti < tks.length; ti++) {
          var arr = w.TRICKS[tks[ti]] || [];
          for (var ai = 0; ai < arr.length; ai++) {
            var tr = arr[ai];
            if (!tr || !tr.m) continue;
            pool.push({ ar: tr.t + ": " + tr.m, fr: tr.fr && tr.fr.m ? (tr.fr.t || tr.t) + ": " + tr.fr.m : "" });
          }
        }
      }
      return pool;
    }
    function trapAt(pool, i) {
      var x = pool[((i % pool.length) + pool.length) % pool.length];
      return (w.Lang && w.Lang.fr && x.fr) ? x.fr : x.ar;
    }
    function trapSave() { try { w.localStorage.setItem("nursin_trap_v1", String(mobTrapIdx)); } catch (e) {} }
    try { mobTrapIdx = parseInt(w.localStorage.getItem("nursin_trap_v1"), 10) || 0; } catch (e) { mobTrapIdx = 0; }
    var tpool = trapPool(), TRAP_FALLBACK = "ترياق الـ Héparine هو Protamine، أما ترياق الـ AVK فهو Vitamine K!";
    var trapHtml =
      '<div class="trio-mob-trap">' +
        '<div class="trio-sechd" style="margin:0 0 6px"><span>⚠️ فخاخ امتحان LT</span><button type="button" class="btn sm" id="trio-trap-nx">التالي ←</button></div>' +
        '<p class="small" id="trio-trap-tx" style="margin:0;line-height:1.55;font-weight:700">' + esc(tpool.length ? trapAt(tpool, mobTrapIdx) : TRAP_FALLBACK) + '</p>' +
      '</div>';

    box.innerHTML = topBarHtml() + mobHeroHtml + actionsHtml + quickDrawerHtml + '<div id="trio-weekly-card" style="margin-bottom:12px"></div>' + trioStripHtml + trapHtml + subsHtml;

    function withWeekly(cb) {
      if (w.NursinWeeklyExam) { cb(); return; }
      w.__wkQ = w.__wkQ || [];
      w.__wkQ.push(cb);
      if (w.__wkLoading) return;
      w.__wkLoading = true;
      var ws = d.createElement("script");
      ws.src = "assets/weekly-exam.js?v=20261212e";
      ws.onload = function () { w.__wkLoading = false; var q = w.__wkQ || []; w.__wkQ = []; q.forEach(function (fn) { try { fn(); } catch (e) {} }); };
      ws.onerror = function () { w.__wkLoading = false; };
      (d.head || d.body || d.documentElement).appendChild(ws);
    }
    withWeekly(function () { var wc = d.getElementById("trio-weekly-card"); if (wc && w.NursinWeeklyExam) w.NursinWeeklyExam.renderCard(wc); });

    /* the tricks file is big (193 KB): load it only when this card is on screen, then fill the trap in */
    function trapShow() {
      var ttx = d.getElementById("trio-trap-tx");
      if (!ttx) return;
      tpool = trapPool();
      if (tpool.length) ttx.textContent = trapAt(tpool, mobTrapIdx);
    }
    function withTricks(cb) {
      if (w.TRICKS) { cb(); return; }
      w.__tkQ = w.__tkQ || [];
      w.__tkQ.push(cb);
      if (w.__tkLoading) return;
      w.__tkLoading = true;
      var ts = d.createElement("script");
      ts.src = "assets/tricks-data.js?v=20261222a";
      ts.onload = function () { w.__tkLoading = false; var q = w.__tkQ || []; w.__tkQ = []; q.forEach(function (fn) { try { fn(); } catch (e) {} }); };
      ts.onerror = function () { w.__tkLoading = false; };
      (d.head || d.body || d.documentElement).appendChild(ts);
    }
    withTricks(trapShow);

    box.onclick = function (e) {
      var tnx = e.target.closest && e.target.closest("#trio-trap-nx");
      if (tnx) {
        tpool = trapPool();
        if (tpool.length) {
          mobTrapIdx = (mobTrapIdx + 1) % tpool.length;
          trapSave();
          var ttx = d.getElementById("trio-trap-tx");
          if (ttx) ttx.textContent = trapAt(tpool, mobTrapIdx);
        } else withTricks(trapShow);
        return;
      }
      var ma = e.target.closest && e.target.closest("[data-mact='quick']");
      if (ma) { quickOpen = !quickOpen; renderMobileHome(); return; }
      var mt = e.target.closest && e.target.closest("[data-mtpic]");
      if (mt) { mobTopicIdx = +mt.getAttribute("data-mtpic"); renderMobileHome(); return; }
      var mo = e.target.closest && e.target.closest("[data-mopen]");
      if (mo) { openModal(mo.getAttribute("data-mopen"), TOPICS[mobTopicIdx % TOPICS.length]); return; }
      var qkb = e.target.closest && e.target.closest("[data-qkindbtn]");
      if (qkb) { qKind = qkb.getAttribute("data-qkindbtn") || "quiz"; renderMobileHome(); return; }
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

      var cloneBody = body.cloneNode(true);
      var junk = cloneBody.querySelectorAll(".nbtn,.ntbar,.hlbar,.trio-les-bar,.lqz,.pqz,.partq,.adx,.ad-slot,.quickcheat,.dkmm-wrap,button,script,style");
      for (var ji = 0; ji < junk.length; ji++) if (junk[ji].parentNode) junk[ji].parentNode.removeChild(junk[ji]);
      var cleanTxt = String(cloneBody.textContent || "").replace(/\s+/g, " ").trim();
      var tr = (w.TRICKS && lid && w.TRICKS[lid] && w.TRICKS[lid][0]) ? w.TRICKS[lid][0] : null;
      var firstP = cloneBody.querySelector("p,li");
      var simp = tr ? (tr.t + ": " + tr.m) : (firstP ? String(firstP.textContent || "").trim().slice(0, 170) : "ركّز على الفكرة الأساسية واربطها بالمصطلح الفرنسي.");
      var lessonTopic = {
        key: (lid.split(":")[0] || "cardio"),
        title: title.slice(0, 55),
        sub: d.title || "دروس تمريض",
        rawText: cleanTxt.slice(0, 2200),
        explain: {
          evy: [simp, "اضغط على أي زر تحت لتبسيطها أكتر أو أخذ مثال سريري أو سؤال LT على هالدرس."],
          osman: ["التركيز بالامتحان: احفظ المصطلحات الفرنسية المفتاحية والجدول السريري بهالفقرة.", simp],
          issam: ["التصرّف التمريضي: حدّد أوّل علامة خطر عند المريض وأوّل إجراء منقذ للحياة.", simp]
        },
        qs: TOPICS[0].qs
      };

      var bar = d.createElement("div");
      bar.className = "trio-les-bar";
      bar.innerHTML =
        '<div class="trio-les-top"><b style="font-size:12.5px">👨‍🏫 اختر أستاذاً للشرح والمناقشة:</b>' +
        '<div class="trio-les-avs">' +
          '<button type="button" class="trio-les-btn" data-tl="evy"><img src="assets/avatars/a02.webp" alt="">أ. إيفي</button>' +
          '<button type="button" class="trio-les-btn" data-tl="osman"><img src="assets/avatars/a04.webp" alt="">أ. عثمان</button>' +
          '<button type="button" class="trio-les-btn" data-tl="issam"><img src="assets/avatars/a01.webp" alt="">أ. عصام</button>' +
        "</div></div>";

      (function (bEl, tpObj) {
        bEl.addEventListener("click", function (ev) {
          var bt = ev.target.closest && ev.target.closest("[data-tl]");
          if (!bt) return;
          openModal(bt.getAttribute("data-tl"), tpObj);
        });
      })(bar, lessonTopic);

      body.insertBefore(bar, body.firstChild);
    }
  }

  function boot() {
    injectCss();
    renderMobileHome();
    attachToLessons();
    [800, 2200].forEach(function (t) {
      setTimeout(function () {
        if (!d.getElementById("trio-mob-root") || (w.NLESSONS && !d.querySelector(".trio-allsubs"))) renderMobileHome();
        attachToLessons();
      }, t);
    });
    try {
      new MutationObserver(function () { renderMobileHome(); }).observe(d.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    } catch (e) {}
    d.addEventListener("nursin:sync", function () { renderMobileHome(); });
  }

  w.NursinTrio = { TEACHERS: TEACHERS, TOPICS: TOPICS, boot: boot, renderMobile: renderMobileHome };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 140); });
  else setTimeout(boot, 140);
})(window, document);
