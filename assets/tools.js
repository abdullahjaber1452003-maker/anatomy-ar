/* 🧩 «أدوات التعلّم التفاعلي» (Abdullah, Dec 22 2026): one page that gathers every interactive
   study tool of the site into 4 tabs (افهم · ثبّت · تمرّن · خطّط), with a «أداة اليوم» pick so the
   student always has one concrete thing to do. Pure links - each tool keeps its own page. */
(function (w, d) {
  "use strict";
  var root = d.getElementById("tlapp");
  if (!root) return;
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var TABS = [
    { k: "learn", e: "📖", n: T("افهم", "Comprendre") },
    { k: "fix", e: "🧠", n: T("ثبّت", "Mémoriser") },
    { k: "train", e: "🎯", n: T("تمرّن", "S'entraîner") },
    { k: "plan", e: "🗓️", n: T("خطّط", "Planifier") }
  ];
  var TOOLS = [
    { k: "learn", i: "🎓", t: T("شرح معمّق", "Explication approfondie"), s: T("اسأل إيفي أو عصام أو عثمان عن أي درس", "Demande à un professeur"), href: "deep.html", tag: T("جديد", "Nouveau") },
    { k: "learn", i: "🎨", t: T("كوميكس", "BD"), s: T("الدرس محكي كقصة مصوّرة", "La leçon en BD"), href: "comics.html", tag: T("جديد", "Nouveau") },
    { k: "learn", i: "🗺️", t: T("خريطة ذهنية", "Carte mentale"), s: T("شوف الدرس كله كفروع مترابطة", "La leçon en branches"), href: "mindmap.html" },
    { k: "learn", i: "🖼️", t: T("درس مصوّر", "Leçon illustrée"), s: T("الشرح بالصور بدل النص الطويل", "Avec des images"), href: "photo-lesson.html" },
    { k: "learn", i: "🧊", t: T("مجسّمات 3D", "Modèles 3D"), s: T("شوف التشريح بعينك", "L'anatomie en 3D"), href: "3d.html" },
    { k: "learn", i: "🎧", t: T("بودكاست", "Podcast"), s: T("اسمع الدرس وإنت ماشي", "Écoute la leçon"), href: "podcast.html" },
    { k: "fix", i: "🃏", t: T("بطاقاتي", "Mes cartes"), s: T("المراجعة المتباعدة لكل شي حفظته", "Révision espacée"), href: "hifzi.html#due", tag: T("الأقوى", "Top") },
    { k: "fix", i: "🧠", t: T("حِيَل الحفظ", "Astuces mémo"), s: T("جملة وحدة بتثبّت الفكرة", "Une phrase qui fixe l'idée"), href: "hifzi.html#tricks" },
    { k: "fix", i: "🎯", t: T("اختبر مستواك", "Ton niveau"), s: T("٢٠ سؤال وبتعرف وين إنت بكل مادة", "20 questions, ton niveau"), href: "level.html" },
    { k: "fix", i: "📝", t: T("الكويز", "Quiz"), s: T("أسئلة مع شرح بعد كل جواب", "Avec correction"), href: "quiz.html" },
    { k: "train", i: "🏥", t: T("محطة التمريض", "Station de soins"), s: T("حالات حقيقية وقراري إنت", "Cas réels, tu décides"), href: "ward.html" },
    { k: "train", i: "🎮", t: T("الألعاب", "Jeux"), s: T("تعلّم وإنت عم تلعب", "Apprendre en jouant"), href: "games.html" },
    { k: "train", i: "⚔️", t: T("تحدي لايف", "Défi live"), s: T("إنت ورفيقك نفس السؤال", "Le même défi à deux"), href: "live.html" },
    { k: "train", i: "👨‍🏫", t: T("اسأل عثمان", "Demander à Osman"), s: T("شرح فوري لأي شي", "Explication immédiate"), href: "tutor.html" },
    { k: "plan", i: "📅", t: T("الامتحانات", "Examens"), s: T("مواعيدك وعلاماتك بمكان واحد", "Dates et notes"), href: "exams.html" },
    { k: "plan", i: "🧪", t: T("امتحانات LT", "Examens LT"), s: T("أسئلة الدورات الرسمية", "Questions officielles"), href: "lt-exams.html" },
    { k: "plan", i: "🗓️", t: T("خطة الامتحان", "Plan d'examen"), s: T("رتّب مراجعتك عالموعد", "Organise ta révision"), href: "exam-prep.html" },
    { k: "plan", i: "👥", t: T("ذاكر مع رفيق", "Étudier à deux"), s: T("إنت ورفيقك سوا", "À deux"), href: "study-buddy.html" }
  ];
  var tab = "learn";
  function css() {
    if (d.getElementById("tlcss")) return;
    var s = d.createElement("style"); s.id = "tlcss";
    s.textContent =
      ".tlw{max-width:700px;margin:0 auto}" +
      ".tlrec{background:linear-gradient(150deg,#0f766e,#115e59);color:#fff;border-radius:18px;padding:12px 13px;margin:0 0 10px;display:flex;align-items:center;gap:10px}" +
      ".tlrec .ri{flex:none;width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.16);display:grid;place-items:center;font-size:21px}" +
      ".tlrec .rt{flex:1;min-width:0}" +
      ".tlrec .rt small{display:block;font-size:10px;font-weight:800;opacity:.85;letter-spacing:.3px}" +
      ".tlrec .rt b{display:block;font-size:14px}" +
      ".tlrec .rt span{display:block;font-size:11px;opacity:.9;font-weight:600}" +
      ".tlrec a{flex:none;background:#fff;color:#115e59;text-decoration:none;font-weight:800;font-size:11.5px;border-radius:999px;padding:6px 12px}" +
      ".tltabs{display:flex;gap:6px;margin:0 0 10px}" +
      ".tltab{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;font-family:inherit;font-size:11.5px;font-weight:800;border:1px solid rgba(15,118,110,.18);background:#fff;color:#115e59;border-radius:13px;padding:7px 4px 6px;cursor:pointer}" +
      ".tltab i{font-style:normal;font-size:16px;line-height:1}" +
      ".tltab.on{background:linear-gradient(150deg,#0f766e,#115e59);color:#fff;border-color:transparent}" +
      ".tlgrid{display:grid;grid-template-columns:1fr 1fr;gap:9px}" +
      "@media (min-width:560px){.tlgrid{grid-template-columns:repeat(3,1fr)}}" +
      ".tlcard{position:relative;display:flex;flex-direction:column;gap:3px;text-decoration:none;color:#0f172a;background:#fff;border:1px solid rgba(15,118,110,.16);border-radius:15px;padding:11px 11px 10px;box-shadow:0 10px 22px -20px rgba(15,23,42,.5)}" +
      ".tlcard .ti{font-size:21px;line-height:1.15}" +
      ".tlcard b{font-size:13px;line-height:1.35}" +
      ".tlcard small{font-size:11px;color:#64748b;line-height:1.5}" +
      ".tlcard .tg{position:absolute;top:8px;inset-inline-end:8px;font-size:9px;font-weight:800;background:#dcf5ef;color:#115e59;border-radius:999px;padding:1px 7px}" +
      ".tlcard .ta{position:absolute;bottom:7px;inset-inline-end:9px;color:#0f766e;font-weight:800;font-size:13px}";
    (d.head || d.documentElement).appendChild(s);
  }
  function rec() {
    var pool = ["deep.html", "hifzi.html#due", "level.html", "ward.html", "mindmap.html", "podcast.html", "quiz.html"];
    var pickHref = pool[Math.floor(Date.now() / 864e5) % pool.length];
    for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].href === pickHref) return TOOLS[i];
    return TOOLS[0];
  }
  function draw() {
    css();
    var r = rec();
    root.innerHTML = '<div class="tlw">' +
      '<div class="tlrec"><span class="ri" aria-hidden="true">' + r.i + '</span><span class="rt"><small>🎯 ' + esc(T("أداة اليوم", "Outil du jour")) + '</small><b>' + esc(r.t) + '</b><span>' + esc(r.s) + '</span></span><a href="' + esc(r.href) + '">' + esc(T("افتح", "Ouvrir")) + ' ‹</a></div>' +
      '<div class="tltabs" role="tablist">' + TABS.map(function (t) {
        return '<button type="button" class="tltab' + (t.k === tab ? " on" : "") + '" role="tab" aria-selected="' + (t.k === tab) + '" data-k="' + t.k + '"><i aria-hidden="true">' + t.e + '</i>' + esc(t.n) + '</button>';
      }).join("") + '</div>' +
      '<div class="tlgrid">' + TOOLS.filter(function (x) { return x.k === tab; }).map(function (x) {
        return '<a class="tlcard" href="' + esc(x.href) + '"><span class="ti" aria-hidden="true">' + x.i + '</span><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small>' + (x.tag ? '<span class="tg">' + esc(x.tag) + '</span>' : "") + '<span class="ta" aria-hidden="true">‹</span></a>';
      }).join("") + '</div>' +
      '</div>';
    root.querySelector(".tltabs").onclick = function (e) {
      var b = e.target.closest && e.target.closest("[data-k]");
      if (!b) return;
      tab = b.getAttribute("data-k");
      draw();
    };
  }
  draw();
})(window, document);
