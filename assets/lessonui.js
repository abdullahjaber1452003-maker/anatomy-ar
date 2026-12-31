/* 🧭 «٣ شحطات» بصفحة الدرس (Abdullah, Dec 22 2026): a sticky 3-way switch on top of every
   lesson page - 📖 الدرس · 🧠 ادرس بطريقتك · 🎯 اختبر واسأل. The two hubs gather the site's
   real study tools (حفظي، حِيَل، خريطة، صوت، كويز، عثمان، نقاش، ملاحظات...) so the student
   chooses how to study instead of hunting links. Pure enhancement: with the script off the
   page behaves exactly as before; nothing is rewritten, main is only hidden while a hub is open. */
(function (w, d) {
  "use strict";
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function css() {
    if (d.getElementById("lucss")) return;
    var s = d.createElement("style"); s.id = "lucss";
    s.textContent =
      ".lu-tabs{position:sticky;z-index:40;display:flex;gap:6px;padding:8px 0 9px;margin:0 0 10px;background:linear-gradient(180deg,var(--hd,#f2fbf8) 72%,rgba(242,251,248,0));}" +
      "body.ui .lu-tabs{background:linear-gradient(180deg,var(--hzglass,rgba(247,251,250,.95)) 72%,rgba(247,251,250,0))}" +
      ".lu-tab{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;font-family:inherit;font-size:12px;font-weight:800;line-height:1.2;color:#115e59;background:#fff;border:1px solid rgba(15,118,110,.18);border-radius:14px;padding:7px 4px 6px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
      ".lu-tab i{font-style:normal;font-size:17px;line-height:1}" +
      ".lu-tab.on{background:linear-gradient(150deg,#0f766e,#115e59);color:#fff;border-color:transparent;box-shadow:0 8px 18px -10px rgba(15,118,110,.9)}" +
      ".lu-hub{max-width:760px;margin:0 auto 18px;padding:2px 2px 10px}" +
      ".lu-hhub{border-radius:18px;background:linear-gradient(160deg,#e6f7f3,#f6fdfb);border:1px solid rgba(15,118,110,.16);padding:14px 13px 13px;margin:0 0 12px}" +
      ".lu-hhub h2{margin:0 0 3px;font-size:18px;line-height:1.4}" +
      ".lu-hhub p{margin:0;font-size:12.5px;font-weight:600;color:#64748b;line-height:1.6}" +
      ".lu-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}" +
      "@media (min-width:560px){.lu-grid{grid-template-columns:repeat(3,1fr)}}" +
      ".lu-card{position:relative;display:flex;flex-direction:column;gap:3px;text-align:start;text-decoration:none;font-family:inherit;color:#0f172a;background:#fff;border:1px solid rgba(15,118,110,.16);border-radius:15px;padding:11px 11px 10px;cursor:pointer;box-shadow:0 10px 22px -20px rgba(15,23,42,.5)}" +
      ".lu-card:active{transform:scale(.98)}" +
      ".lu-card .li{font-size:21px;line-height:1.15}" +
      ".lu-card b{font-size:13px;line-height:1.35}" +
      ".lu-card small{font-size:11px;color:#64748b;line-height:1.5}" +
      ".lu-card .lt{position:absolute;top:8px;inset-inline-end:8px;font-size:9px;font-weight:800;background:#dcf5ef;color:#115e59;border-radius:999px;padding:1px 7px}" +
      ".lu-card .la{position:absolute;bottom:7px;inset-inline-end:9px;color:#0f766e;font-weight:800;font-size:13px}" +
      ".lu-card.hot{border-color:rgba(15,118,110,.45);box-shadow:0 10px 22px -14px rgba(15,118,110,.75)}" +
      ".lu-note{margin-top:12px;font-size:11.5px;color:#64748b;line-height:1.7;background:#fff;border:1px dashed rgba(15,118,110,.25);border-radius:12px;padding:9px 11px}" +
      "body.lu-hub-on #main > *:not(.lu-tabs):not(.lu-hub),body.lu-hub-on main > *:not(.lu-tabs):not(.lu-hub){display:none!important}";
    (d.head || d.documentElement).appendChild(s);
  }

  function topic() {
    var t = d.querySelector("[data-t]");
    if (t) return t.getAttribute("data-t");
    return (location.pathname.split("/").pop() || "").replace(/\.html$/i, "");
  }
  function subjName(t) {
    try { var S = w.NLESSONS && w.NLESSONS.subjects; if (S && S[t] && S[t].ar) return S[t].ar; } catch (e) {}
    return "";
  }
  function quizHref(t) {
    try { var S = w.NLESSONS && w.NLESSONS.subjects; if (S && S[t]) return "quiz.html?t=" + encodeURIComponent(t); } catch (e) {}
    return "quiz.html";
  }

  function card(c) {
    return '<a class="lu-card' + (c.hot ? " hot" : "") + '" href="' + esc(c.href) + '">' +
      '<span class="li" aria-hidden="true">' + c.i + "</span><b>" + esc(c.t) + "</b><small>" + esc(c.s) + "</small>" +
      (c.tag ? '<span class="lt">' + esc(c.tag) + "</span>" : "") + '<span class="la" aria-hidden="true">‹</span></a>';
  }

  function build() {
    var main = d.getElementById("main") || d.querySelector("main");
    if (!main || d.querySelector(".lu-tabs")) return;
    css();
    var tp = topic(), sn = subjName(tp);
    var tabs = d.createElement("div");
    tabs.className = "lu-tabs";
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", T("أقسام الدرس", "Sections de la leçon"));
    tabs.innerHTML =
      '<button type="button" class="lu-tab on" role="tab" aria-selected="true" data-lu="les"><i aria-hidden="true">📖</i>' + esc(T("الدرس", "Leçon")) + "</button>" +
      '<button type="button" class="lu-tab" role="tab" aria-selected="false" data-lu="study"><i aria-hidden="true">🧠</i>' + esc(T("ادرس بطريقتك", "Étudier à ma façon")) + "</button>" +
      '<button type="button" class="lu-tab" role="tab" aria-selected="false" data-lu="prac"><i aria-hidden="true">🎯</i>' + esc(T("اختبر واسأل", "S'entraîner")) + "</button>";

    var studyCards = [
      { i: "🃏", t: T("بطاقات حفظي", "Mes cartes"), s: T("المراجعة المستحقة اليوم — أقوى شي لتثبيت المعلومة", "Les cartes à réviser aujourd'hui"), href: "hifzi.html#due", tag: T("الأقوى", "Top"), hot: true },
      { i: "🧠", t: T("حِيَل الحفظ", "Astuces mémo"), s: T("جملة وحدة بتثبّت الفكرة لكل درس", "Une phrase qui fixe l'idée"), href: "hifzi.html#tricks" },
      { i: "🗺️", t: T("خريطة ذهنية", "Carte mentale"), s: T("الفروع كلها عالشاشة دفعة وحدة", "Toutes les branches d'un coup"), href: "mindmap.html" },
      { i: "🧩", t: T("أدوات التعلّم التفاعلي", "Outils interactifs"), s: T("كل الأدوات بمكان واحد", "Tous les outils ensemble"), href: "tools.html" },
      { i: "🎧", t: T("اسمع الدرس", "Écouter la leçon"), s: T("صوت ليلى وإنت ماشي أو رايح عالدوام", "La voix de Laila en déplacement"), href: "podcast.html?s=" + encodeURIComponent(tp) },
      { i: "👥", t: T("ذاكر مع رفيق", "Étudier à deux"), s: T("إنت ورفيقك عم تحلّوا سوا", "À deux, en direct"), href: "study-buddy.html" }
    ];
    studyCards.unshift({ i: "🎨", t: T("كوميكس", "BD"), s: T("القصة بتحكي الدرس بلوحات", "La leçon en bulles"), href: d.getElementById("comics") ? "#comics" : "comics.html", tag: T("جديد", "Nouveau"), hot: true, back: true });
    var pracCards = [
      { i: "🎯", t: T("كويز المادة", "Quiz de la matière"), s: T("أسئلة مع شرح بعد كل جواب", "Questions avec correction"), href: quizHref(tp), tag: T("فعّال", "Efficace"), hot: true },
      { i: "🧪", t: T("امتحانات LT", "Examens LT"), s: T("أسئلة LT بأساليب الامتحان", "Questions style LT"), href: "lt-exams.html" },
      { i: "👨‍🏫", t: T("اسأل عثمان", "Demander à Osman"), s: T("شرح فوري باللبناني مع المصطلحات الفرنسية", "Explication en libanais + termes français"), href: "tutor.html" },
      { i: "🎓", t: T("شرح معمّق", "Explication approfondie"), s: T("اسأل الأساتذة: إيفي، عصام، عثمان", "Demande à un professeur"), href: "deep.html?s=" + encodeURIComponent(tp), hot: true },
      { i: "💬", t: T("نقاش الدرس", "Discussion"), s: T("احكي مع الطلاب والأستاذ عن هالدرس", "Avec les élèves et le professeur"), href: "discuss.html" },
      { i: "📓", t: T("ملاحظاتي", "Mes notes"), s: T("كل شي كتبته وراجعته", "Tout ce que tu as écrit"), href: "notes.html" },
      { i: "📅", t: T("خطة الامتحان", "Plan d'examen"), s: T("رتّب دراستك عالامتحان", "Organise ta révision"), href: "exam-prep.html" }
    ];
    function hub(k, cards) {
      var h = d.createElement("section");
      h.className = "lu-hub";
      h.id = "lu-" + k;
      h.hidden = true;
      h.setAttribute("role", "tabpanel");
      h.innerHTML = '<div class="lu-hhub"><h2>' + (k === "study" ? "🧠 " + esc(T("كيف بدك تدرس هالدرس؟", "Comment étudier cette leçon ?")) : "🎯 " + esc(T("اختبر حالك واسأل", "Teste-toi et demande"))) + "</h2>" +
        "<p>" + esc(sn ? T("كل الطرق من نفس محتوى ", "Toutes les méthodes du contenu de ") + sn : T("اختار الطريقة اللي بتريحك.", "Choisis ce qui te convient.")) + "</p></div>" +
        '<div class="lu-grid">' + cards.map(card).join("") + "</div>" +
        (k === "study" ? '<div class="lu-note">💡 ' + esc(T("الأسئلة وإعادة الشرح بكلامك والتكرار المتباعد بتثبّتوا المعلومة أكتر من إعادة القراءة.", "Les questions, l'explication avec tes mots et la répétition espacée fixent mieux que relire.")) + "</div>" : "");
      main.insertBefore(h, tabs.nextSibling);
      if (k === "study") {
        var cm = h.querySelector('a[href="#comics"]');
        if (cm) cm.addEventListener("click", function (e) { e.preventDefault(); setMode("les"); setTimeout(function () { var c = d.getElementById("comics"); if (c) c.scrollIntoView({ behavior: "smooth", block: "center" }); }, 80); });
      }
    }
    main.insertBefore(tabs, main.firstChild);
    hub("study", studyCards);
    hub("prac", pracCards);

    var off = 0;
    try { var tb = d.querySelector(".topbar"); if (tb) { var cs = getComputedStyle(tb); if (cs.position === "sticky" || cs.position === "fixed") off = Math.round(tb.getBoundingClientRect().height); } } catch (e) {}
    tabs.style.top = off + "px";

    var bs = [].slice.call(tabs.querySelectorAll(".lu-tab"));
    function setMode(k) {
      d.body.classList.toggle("lu-hub-on", k !== "les");
      bs.forEach(function (b) {
        var on = b.getAttribute("data-lu") === k;
        b.className = "lu-tab" + (on ? " on" : "");
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      var sh = d.getElementById("lu-study"), ph = d.getElementById("lu-prac");
      if (sh) sh.hidden = k !== "study";
      if (ph) ph.hidden = k !== "prac";
      try { w.scrollTo(0, 0); } catch (e) {}
    }
    bs.forEach(function (b) { b.addEventListener("click", function () { setMode(b.getAttribute("data-lu")); }); });
    w.NursinLessonUI = { setMode: setMode, topic: tp };
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", build); else build();
})(window, document);
