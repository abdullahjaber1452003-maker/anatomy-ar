/* 🫧 nursin UI shell — the «Liquid Glass» design on EVERY page (Abdullah, Oct 31 2026 6:45 AM: «المفروض هيدا الشي يتم على الكل… بس افقس
   على الاستاذ عثمان بترجع بيطلعلي الشكل القديم… بدنا هالشي يتم كل النظام»). Loaded on all pages (before home.js on the home page).
     ① the floating glass pill nav: اليوم · المواد · raised «تدرّب» · المجتمع · أنا (TABS), with the sliding glass bubble on the CURRENT page's tab
        (PAGES' tab number = group order of «الكل»; -1 = no lit tab). It hides while scrolling down and comes back on the
        way up, and stays away during an active quiz / game / live round, flashcards, a patient case, the search and while typing.
     ② the compact glass header on inner pages: back (RTL ›) · page title · the page's own buttons (🔎, ✅ goals, 🔔, دخول) · the fixed 👨‍🏫 tutor button · the avatar,
        which opens the same picker as the home. Theme, language, name, avatar, install and how-to live in «أنا» settings (assets/me.js).
     ③ the sheets (glass, swipe down / backdrop / Esc to close): «الكل» = the page index in five groups (اليوم · المواد · تدرّب · المجتمع · أنا),
        «المواد», the avatar picker (+ account rows).
     ④ the avatar: 12 original cartoon avatars (assets/avatars/a01–a12.webp) or an own photo (square 256 px, ≤ 40 KB, on this device;
        signed in → users/{uid}/avatar/main, rules v18); the cartoon id + its URL go on the profile so friends see it.
   No ad markup anywhere in this file. Styles: assets/ui.css. The home page keeps its own header / «مسار اليوم» in assets/home.js. */
(function (w, d) {
  var AK = "nursin_avatar_v1", AVN = 12, AVRE = /^a(0[1-9]|1[0-2])$/;
  var OWNER = "abdullahjaber1452003@gmail.com";
  var page = "index.html";
  try { page = (location.pathname.split("/").pop() || "index.html").toLowerCase(); if (!/\.html$/.test(page)) page = "index.html"; } catch (e) {}
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function N() { return w.Nursin || {}; }
  function reduced() { try { return w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }

  /* ---------------- every page: its title, its nav tab (0 اليوم · 1 Reels · 2 تدرّب · 3 المجتمع · 4 أنا; -1 = no lit tab), where «back» goes ---------------- */
  var PAGES = {
    "index.html": ["🏠", "الرئيسية", "Accueil", 0], "reels.html": ["🎬", "Reels", "Reels", 1], "medsurg.html": ["🏥", "Med-Surg", "Med-Surg", -1], "cardio.html": ["🫀", "القلب", "Cardiologie", -1, "medsurg.html"],
    "neuro.html": ["🧠", "الأعصاب", "Neurologie", -1, "medsurg.html"], "henderson.html": ["🧩", "Henderson", "Henderson", -1, "medsurg.html"], "rea.html": ["🚑", "الإنعاش", "Réanimation", -1],
    "pharma.html": ["💊", "الأدوية", "Pharmacologie", -1], "law.html": ["⚖️", "القانون", "Législation", -1], "mgmt.html": ["🏢", "الإدارة", "Management", -1],
    "quality.html": ["✅", "الجودة والاعتماد", "Qualité", -1], "geri.html": ["👴", "الشيخوخة", "Gériatrie", -1], "preventive.html": ["🛡️", "الصحة الوقائية", "Santé préventive", -1], "hemato.html": ["🩸", "أمراض الدم", "Hématologie", -1], "community.html": ["🏘️", "صحة المجتمع", "Santé communautaire", -1],
    "materials.html": ["📚", "المواد", "Matières", -1],
    "3d.html": ["🧊", "المجسّمات 3D", "Anatomie 3D", 2], "mindmap.html": ["🗺️", "الخرائط الذهنية", "Cartes mentales", 2], "discuss.html": ["💬", "نقاش", "Discussion", 3], "learn.html": ["📖", "وضع التعلّم", "Mode apprentissage", 2], "ward.html": ["🏥", "محطة التمريض الذكية", "Station infirmière", 4], "tutor.html": ["👨‍🏫", "الأستاذ عثمان", "Professeur Osman", -1], "hifzi.html": ["🗺️", "حفظي", "Ma mémoire", 4],
    "quiz.html": ["⚡", "الكويز", "Quiz", 2], "exams.html": ["📅", "الامتحانات", "Examens", 2], "midterm.html": ["🎯", "امتحان الفصل", "Examen de mi-semestre", 2], "games.html": ["🎮", "الألعاب", "Jeux", 2], "live.html": ["🔴", "تحدّي لايف", "Défi live", 0],
    "train.html": ["🎯", "تدرّب", "S'entraîner", 2],
    "friends.html": ["👥", "أصحابي", "Amis", 3], "chat.html": ["💬", "المحادثات", "Discussions", 3], "classes.html": ["🏫", "الصفوف", "Classes", 3], "notes.html": ["📒", "ملاحظاتي", "Mes notes", 4], "highlights.html": ["🖍️", "تعليماتي", "Mes surlignages", 4], "suggest.html": ["🛠️", "اقتراحاتك", "Tes idées", 3], "homework.html": ["📌", "الوظائف", "Devoirs", 0],
    "social.html": ["👥", "المجتمع", "Communauté", 3],
    "me.html": ["👤", "أنا", "Moi", 4], "about.html": ["ℹ️", "من نحن", "À propos", 4], "privacy.html": ["🔒", "سياسة الخصوصية", "Confidentialité", 4], "credits.html": ["📜", "المصادر والتراخيص", "Sources", 4],
    "admin.html": ["⚙️", "لوحة الأدمن", "Admin", 4], "404.html": ["🧭", "الصفحة مش موجودة", "Page introuvable", -1],
    "calls.html": ["📞", "سجل المكالمات", "Historique d'appels", 3], "comics.html": ["🎨", "كوميكس الدروس", "BD des leçons", 4], "deep.html": ["🎓", "شرح معمّق", "Explication approfondie", 4], "endo.html": ["🩺", "الغدد الصمّ والسكري", "Endocrinologie", 1],
    "exam-prep.html": ["🧾", "خطة الامتحان والمصحّح", "Plan d'examen", 2], "level.html": ["🎯", "تقدّمك", "Progression", 4], "lt-exams.html": ["📜", "دورات LT الرسمية", "LT officiel", 2], "photo-lesson.html": ["📸", "درس من صورة", "Leçon en photo", 4],
    "plan.html": ["👨‍🏫", "خطة عثمان", "Plan d'Osman", 0], "podcast.html": ["🎙️", "البودكاست", "Podcast", 3], "study-buddy.html": ["🌍", "شريك الدراسة لايف", "Étudier ensemble", 3], "lt-course-med.html": ["🩺", "دورة LT: الطبية", "LT : Médical", 2], "lt-course-surg.html": ["🔪", "دورة LT: الجراحة", "LT : Chirurgie", 2], "lt-course-rea.html": ["🚑", "دورة LT: الإنعاش", "LT : Réanimation", 2], "lt-course-comm.html": ["🏘️", "دورة LT: صحة المجتمع", "LT : Santé comm.", 2], "lt-course-mgmt.html": ["🏢", "دورة LT: الإدارة", "LT : Gestion", 2], "lt-course-law.html": ["⚖️", "دورة LT: القانون", "LT : Législation", 2], "lt-course-geri.html": ["👴", "دورة LT: الشيخوخة", "LT : Gériatrie", 2], "lt-course-psych.html": ["🧠", "دورة LT: النفسية", "LT : Santé mentale", 2], "lt-course-2021.html": ["📜", "دورة LT 2021 الرسمية", "LT 2021 officiel", 2], "lt-course.html": ["🎓", "دورات LT (أسئلة + حلول)", "Cours LT", 2], "glossary.html": ["📖", "قاموس المصطلحات", "Glossaire", 2], "tools.html": ["🧩", "أدوات التعلّم", "Outils d'étude", 4]
  };
  /* the five main tabs (Dec 29 2026): one list for the bottom bar, the desktop side nav and PAGES' tab numbers (= group order of ALL) */
  var TABS = [
    ["index.html", "🏠", "اليوم", "Aujourd'hui"],
    ["reels.html", "🎬", "Reels", "Reels"],
    ["train.html", "🎯", "تدرّب", "S'entraîner"],
    ["social.html", "👥", "المجتمع", "Communauté"],
    ["me.html", "👤", "أنا", "Moi"]
  ];
  function navTab() { var t = info().tab; return t >= 0 && t < 5 ? t : -1; }
  function info(p) { var x = PAGES[p || page] || ["📄", "nursin", "nursin", 4]; return { e: x[0], ar: x[1], fr: x[2], tab: x[3], up: x[4] || "index.html" }; }

  /* ---------------- «الكل» (Dec 29 2026): a real page index — five groups, 6–8 main links each: اليوم · المواد · تدرّب · المجتمع · أنا.
     No action buttons inside any more (theme / language / avatar / name / install / ❓ how-to / 🆕 what's-new moved to 👤 أنا ← ⚙️ الإعدادات).
     [href, emoji, ar, fr, badge-key]; folding + kept choice (nursin_menu_v1) unchanged. */
  var ALL = [
    { k: "today", e: "☀️", ar: "اليوم", fr: "Aujourd'hui", items: [
      ["index.html", "🏠", "الرئيسية", "Accueil"], ["index.html#path", "🧭", "مسار اليوم", "Parcours du jour"], ["quiz.html?t=review", "🔁", "مراجعة اليوم", "Révision", "due"], ["homework.html", "📌", "الوظائف", "Devoirs", "hw"],
      ["live.html", "🔴", "تحدّي لايف", "Défi live"], ["index.html#duel", "🏆", "البطولة", "Tournoi"], ["materials.html", "📚", "المواد", "Matières"], ["plan.html", "👨‍🏫", "خطة عثمان", "Plan d'Osman"]] },
    { k: "materials", e: "📚", ar: "المواد", fr: "Matières", items: [
      ["medsurg.html", "🏥", "Med-Surg", "Med-Surg"], ["cardio.html", "🫀", "القلب", "Cardio"], ["neuro.html", "🧠", "الأعصاب", "Neuro"], ["henderson.html", "🧩", "Henderson", "Henderson"],
      ["pharma.html", "💊", "الأدوية", "Pharmaco"], ["rea.html", "🚑", "الإنعاش", "Réa"], ["preventive.html", "🛡️", "الصحة الوقائية", "Préventive"], ["hemato.html", "🩸", "أمراض الدم", "Hémato"]] },
    { k: "train", e: "🎯", ar: "تدرّب", fr: "S'entraîner", items: [
      ["quiz.html", "⚡", "الكويز", "Quiz"], ["exams.html", "📅", "الامتحانات", "Examens"], ["midterm.html", "🎯", "امتحان الفصل", "Examen de mi-semestre"], ["lt-exams.html", "📜", "دورات LT الرسمية", "LT officiel"],
      ["exam-prep.html", "🧾", "خطة الامتحان والمصحّح", "Plan d'examen"], ["games.html", "🎮", "الألعاب", "Jeux"], ["mindmap.html", "🗺️", "الخرائط الذهنية", "Cartes mentales"], ["learn.html", "📖", "وضع التعلّم", "Mode apprentissage"]] },
    { k: "community", e: "👥", ar: "المجتمع", fr: "Communauté", items: [
      ["friends.html", "👥", "أصحابي", "Amis"], ["chat.html", "💬", "المحادثات", "Discussions"], ["classes.html", "🏫", "الصفوف", "Classes"], ["suggest.html", "🛠️", "اقتراحاتك", "Tes idées"],
      ["discuss.html", "💬", "نقاش", "Discussion"], ["study-buddy.html", "🌍", "شريك الدراسة لايف", "Étudier ensemble"], ["podcast.html", "🎙️", "البودكاست", "Podcast"], ["calls.html", "📞", "سجل المكالمات", "Historique d'appels"]] },
    { k: "me", e: "👤", ar: "أنا", fr: "Moi", items: [
      ["me.html", "👤", "أنا", "Moi et réglages"], ["level.html", "🎯", "تقدّمك", "Progression"], ["hifzi.html", "🗺️", "حفظي", "Ma mémoire"], ["tools.html", "🧩", "أدوات التعلّم", "Outils d'étude"],
      ["ward.html", "🏥", "محطة التمريض الذكية", "Station infirmière"], ["comics.html", "🎨", "كوميكس الدروس", "BD des leçons"], ["deep.html", "🎓", "شرح معمّق", "Explication approfondie"], ["photo-lesson.html", "📸", "درس من صورة", "Leçon en photo"]] }
  ];
  var EXTRA = { materials: ["law.html", "mgmt.html", "quality.html", "geri.html", "endo.html", "community.html"], train: ["3d.html"], me: ["notes.html", "highlights.html", "about.html", "privacy.html", "credits.html"] };   // pages outside the short groups: same group when it opens on them
  /* every subject page with lessons (the flat «المواد» sheet + the desktop side nav) — assets/lessons.js can add a new one at runtime.
     ONE order with the home «موادي» and the «الكل» groups (assets/home.js SUBJ): Med-Surg · القلب · الأعصاب · Henderson · 💉 التسريب ·
     الأدوية · الإنعاش · الوقائية · الدم · الغدد · الشيخوخة · صحة المجتمع · القانون · الإدارة · الجودة · 3D */
  var SUBJECTS = [
    ["medsurg.html", "🏥", "Med-Surg", "Med-Surg"], ["cardio.html", "🫀", "القلب", "Cardio"], ["neuro.html", "🧠", "الأعصاب", "Neuro"], ["henderson.html", "🧩", "Henderson", "Henderson"],
    ["medsurg.html#iv", "💉", "التسريب", "Perfusion"], ["pharma.html", "💊", "الأدوية", "Pharmaco"], ["rea.html", "🚑", "الإنعاش", "Réa"], ["preventive.html", "🛡️", "الصحة الوقائية", "Préventive"],
    ["hemato.html", "🩸", "أمراض الدم", "Hémato"], ["endo.html", "🩺", "الغدد الصمّ والسكري", "Endocrinologie"], ["geri.html", "👴", "الشيخوخة", "Gériatrie"], ["community.html", "🏘️", "صحة المجتمع", "Santé comm."],
    ["law.html", "⚖️", "القانون", "Législation"], ["mgmt.html", "🏢", "الإدارة", "Management"], ["quality.html", "✅", "الجودة والاعتماد", "Qualité"], ["3d.html", "🧊", "المجسّمات 3D", "Anatomie 3D"] ];
  var ADMIN = ["admin" + ".html", "🛠️", "لوحة الأدمن", "Admin"];     // shown to the owner only (assets/nav.js did the same in ☰)
  function owner() { var A = w.NursinFB, u = A && A.user; return !!(u && u.email === OWNER && u.emailVerified); }

  /* ---------------- the device's lessons (for «البطاقات», «حالة مريض», «الورقة البيضا», «علِّم عثمان» from any page) ---------------- */
  function fcHref(l) { var p = String(l.href).split("#"); return p[0] + "?fc=" + encodeURIComponent(l.id) + (p[1] ? "#" + p[1] : ""); }
  function lessonsNow() {
    var R = w.NursinRet, list = R && R.list ? R.list() : [], src = (w.NLESSONS && w.NLESSONS.list) || [], LS = w.NursinLessons, rm = {};
    try { rm = LS && LS.readMap ? LS.readMap() || {} : {}; } catch (e) {}
    var qc = {}; (w.QUIZ || []).forEach(function (q) { var k = q.t + "|" + (q.l || ""); qc[k] = (qc[k] | 0) + 1; });
    var byT = {}; (w.QUIZ || []).forEach(function (q) { byT[q.t] = (byT[q.t] | 0) + 1; });
    return src.map(function (l, i) {
      var id = l.s + ":" + (l.l || l.t), r = list[i] && list[i].id === id ? list[i] : null;
      var read = false; try { read = LS && LS.isRead ? !!LS.isRead(l, rm) : false; } catch (e) {}
      return { id: id, s: l.s, t: l.t, l: l.l || "", n: l.n, href: l.href, score: r ? r.score : null, read: read, q: l.l ? (qc[l.t + "|" + l.l] | 0) : (byT[l.t] | 0) , added: l.added || "" };
    });
  }
  function lastNow(L) {
    var NN = w.NursinNav, x = NN && NN.lastLesson ? NN.lastLesson() : null; if (!x) return null;
    var id = "", base = x.href.split("#")[0], h = x.href.split("#")[1] || "";
    L.forEach(function (l) { if (!id && l.href.split("#")[0] === base && (l.href.split("#")[1] || "") === h.replace(/-p\d+$/, "")) id = l.id; });
    return { id: id, href: x.href, name: String(x.name || "").replace(/^\S+\s/, ""), part: x.part || "" };
  }
  function lastLes() { var L = lessonsNow(), l = lastNow(L), c = null; if (l && l.id) L.forEach(function (x) { if (x.id === l.id) c = x; }); if (!c) c = L.filter(function (x) { return x.score != null; })[0] || L.filter(function (x) { return x.q >= 3; })[0]; return c; }
  function partKey(l) { var P = (w.NLESSONS && w.NLESSONS.parts) || [], k = l.id; for (var i = 0; i < P.length; i++) { var x = P[i]; if (x.s + ":" + (x.l || x.t) === l.id) { k = l.id + (x.p ? "#" + x.p : ""); break; } } return k; }
  function caseLes() {
    var L = lessonsNow(), cs = {}; ((w.Retain && w.Retain.CASE_IDS) || []).forEach(function (c) { cs[c] = 1; });
    var l = lastNow(L); if (l && cs[l.id]) return L.filter(function (x) { return x.id === l.id; })[0];
    return L.filter(function (x) { return cs[x.id] && x.score != null; }).sort(function (a, b) { return a.score - b.score; })[0] || L.filter(function (x) { return cs[x.id]; })[0] || null;
  }

  /* ---------------- avatar ---------------- */
  function avId(k) { return AVRE.test(k || "") ? k : ""; }
  function avUrl(k) { return "assets/avatars/" + k + ".webp"; }
  function myAvatar() {
    var n = N(); if (n.myPhoto) try { return n.myPhoto(); } catch (e) {}
    var a = lsGet(AK); if (a && avId(a.k)) return avUrl(a.k); if (a && a.k === "up" && /^data:image\//.test(a.img || "")) return a.img;
    return (n.me && n.me.photo) || "";
  }
  function avHtml(cls) {
    var p = myAvatar(), me = N().me;
    if (p) return '<img class="' + cls + '" src="' + esc(p) + '" alt="" referrerpolicy="no-referrer">';
    return '<span class="' + cls + ' hzavx" aria-hidden="true">' + (me && me.name ? esc(Array.from(me.name)[0]) : "🙂") + "</span>";
  }
  // square crop + resize to 256 px, webp (jpeg where the browser can't encode webp), ≤ 40 KB
  function shrink(file) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type || "")) return rej(new Error("type"));
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        try {
          var s = Math.min(img.naturalWidth, img.naturalHeight), sx = (img.naturalWidth - s) / 2, sy = (img.naturalHeight - s) / 2;
          var cv = d.createElement("canvas"); cv.width = cv.height = 256; var g = cv.getContext("2d");
          g.imageSmoothingQuality = "high"; g.drawImage(img, sx, sy, s, s, 0, 0, 256, 256); URL.revokeObjectURL(url);
          var out = "", q;
          for (q = 0.86; q >= 0.4; q -= 0.08) { out = cv.toDataURL("image/webp", q); if (out.indexOf("data:image/webp") !== 0) break; if (out.length <= 40000) return res(out); }
          for (q = 0.86; q >= 0.3; q -= 0.08) { out = cv.toDataURL("image/jpeg", q); if (out.length <= 40000) return res(out); }
          rej(new Error("big"));
        } catch (e) { rej(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error("read")); };
      img.src = url;
    });
  }
  function setAvatar(a) {           // a = {k:"a01".."a12"} | {k:"up", img} | null
    if (a && !(avId(a.k) || (a.k === "up" && /^data:image\/(webp|jpeg|png);base64,/.test(a.img || "") && a.img.length <= 45000))) return false;
    if (a) { a.at = Date.now(); if (!lsSet(AK, a)) return false; } else try { localStorage.removeItem(AK); } catch (e) {}
    try { d.dispatchEvent(new CustomEvent("nursin:avatar")); } catch (e) {}
    var n = N(); if (n.badge) try { n.badge(); } catch (e) {}
    sync(a); return true;
  }
  // signed in: the cartoon id + its URL go on the profile (friends, ranking and classes then show it); an own photo goes to the
  // owner-only doc users/{uid}/avatar/main (rules v18 — until they are published it simply stays on this device)
  function sync(a) {
    var A = w.NursinFB; if (!A || !A.user || !A.fs) return;
    var F = A.fs, uid = A.user.uid, ref = F.doc(A.db, "users", uid), gp = String(A.user.photoURL || "").slice(0, 500);
    var k = a ? (avId(a.k) || "up") : "";
    var ph = avId(k) ? "https://nursin.store/" + avUrl(k) : gp;
    F.setDoc(ref, { av: k, photo: ph }, { merge: true }).then(function () { if (A.profile) { A.profile.av = k; A.profile.photo = ph; } }, function (e) { console.warn("nursin: avatar", e && e.code); });
    if (k === "up") F.setDoc(F.doc(A.db, "users", uid, "avatar", "main"), { img: a.img, at: Date.now() }).catch(function (e) { if (!(e && e.code === "permission-denied")) console.warn("nursin: avatar img", e && e.code); });
  }
  // another device chose an avatar: take it here too (cartoon from the profile; own photo from the owner-only doc)
  function pull() {
    var A = w.NursinFB, pr = A && A.profile; if (!A || !A.user || !pr) return;
    var loc = lsGet(AK), k = pr.av || "";
    if (avId(k) && (!loc || loc.k !== k)) { lsSet(AK, { k: k, at: Date.now() }); avChanged(); }
    else if (k === "up" && (!loc || loc.k !== "up") && A.fs) {
      A.fs.getDoc(A.fs.doc(A.db, "users", A.user.uid, "avatar", "main")).then(function (s) {
        var x = s.exists() ? s.data() : null; if (x && /^data:image\//.test(x.img || "")) { lsSet(AK, { k: "up", img: x.img, at: Date.now() }); avChanged(); var n = N(); if (n.badge) n.badge(); }
      }, function () {});
    }
  }
  function avChanged() { try { d.dispatchEvent(new CustomEvent("nursin:avatar")); } catch (e) {} }

  /* ---------------- sheets (glass, drag down to close, backdrop / Esc close) ---------------- */
  var sh = null, scr = null, opener = null;
  function closeSheet() {
    var s = sh, c = scr; sh = scr = null; d.documentElement.classList.remove("hzsheeton");
    if (s) { s.classList.add("out"); setTimeout(function () { s.remove(); }, reduced() ? 0 : 260); }
    if (c) { c.classList.add("out"); setTimeout(function () { c.remove(); }, reduced() ? 0 : 260); }
    navCur(); focusMode();
    var o = opener; opener = null; if (o && o.focus) try { o.focus({ preventScroll: true }); } catch (e) {}
  }
  function openSheet(cls, label, html, from) {
    if (sh) closeSheet();
    try { if (w.NursinNav && w.NursinNav.close) w.NursinNav.close(); } catch (e) {}
    opener = from || null;
    scr = d.createElement("div"); scr.className = "hzscrim"; scr.addEventListener("click", closeSheet);
    sh = d.createElement("div"); sh.className = "hzsheet " + cls; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-label", label);
    sh.innerHTML = '<div class="hzgrab" aria-hidden="true"><i></i></div><div class="hzshd"><h2>' + esc(label) + '</h2><button class="hzx" type="button" aria-label="' + T("سكّر", "Fermer") + '">✕</button></div><div class="hzshb">' + html + "</div>";
    d.body.appendChild(scr); d.body.appendChild(sh); d.documentElement.classList.add("hzsheeton");
    sh.querySelector(".hzx").addEventListener("click", closeSheet);
    drag(sh);
    setTimeout(function () { var f = sh && sh.querySelector(".hzx"); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} }, 60);
    return sh;
  }
  // swipe down to close — any sheet-like element (onClose decides how it closes); the body list must be scrolled to the top first
  function drag(el, onClose, bodySel) {
    var y0 = 0, dy = 0, on = false, t0 = 0, body = el.querySelector(bodySel || ".hzshb");
    el.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      var inHead = e.target.closest && e.target.closest(".hzgrab,.hzshd,.gsh,.uigrab");
      if (!inHead && body && body.scrollTop > 0) return;
      if (!inHead && el.scrollTop > 0) return;
      if (!inHead && e.target.closest && e.target.closest("input,textarea,select,canvas,.hzchips,.hzsubs,[data-noswipe]")) return;
      on = true; y0 = e.touches[0].clientY; dy = 0; t0 = Date.now(); el.style.transition = "none";
    }, { passive: true });
    el.addEventListener("touchmove", function (e) {
      if (!on) return; dy = e.touches[0].clientY - y0;
      if (dy < 0) { dy = 0; } el.style.transform = dy ? "translateY(" + dy + "px)" : "";
    }, { passive: true });
    function end() {
      if (!on) return; on = false; el.style.transition = "";
      var fast = dy > 40 && Date.now() - t0 < 250;
      if (dy > 110 || fast) { if (onClose) { el.style.transform = ""; onClose(el); } else closeSheet(); } else el.style.transform = "";
    }
    el.addEventListener("touchend", end); el.addEventListener("touchcancel", end);
  }
  function badges() {
    var S = w.NursinSRS, due = S && S.count ? S.count() : 0;
    var pn = w.NursinHL && w.NursinHL.pen && w.NursinHL.pen();
    var hwn = 0; try { var HWX = w.NursinHW; hwn = HWX && HWX.open ? HWX.open().length : 0; } catch (e) {}   // 📌 homework not handed in yet (index / homework.html)
    return { due: due > 0 ? String(due) : "", pen: pn ? T("شغّال", "ON") : "", hw: hwn > 0 ? String(hwn) : "" };
  }
  /* 🗂️ the five folding groups: which group holds a page, which groups are open, the toggle */
  var MENU = "nursin_menu_v1";
  function menuState() { try { var o = JSON.parse(localStorage.getItem(MENU) || "null"); if (o && typeof o === "object" && o.o && typeof o.o === "object") return o; } catch (e) {} return { o: {} }; }
  function menuSave(k, open) { var s = menuState(); s.o[k] = !!open; s.at = Date.now(); try { localStorage.setItem(MENU, JSON.stringify(s)); } catch (e) {} }
  function groupOf(p) {                                                 // the group of a page = the group of its plain link (no ?query / #part)
    p = String(p || page).toLowerCase(); if (p === "admin.html") return "me";
    for (var i = 0; i < ALL.length; i++) for (var j = 0; j < ALL[i].items.length; j++) { var h = ALL[i].items[j][0]; if (h === p) return ALL[i].k; }
    for (var k in EXTRA) if (EXTRA[k].indexOf(p) > -1) return k;
    return "";
  }
  function isOpen(k, i, cur, st) {
    if (cur && k === cur) return true;                                  // the current page's group always opens
    if (Object.prototype.hasOwnProperty.call(st.o, k)) return !!st.o[k];
    return cur ? false : i === 0;                                       // nothing kept yet: the first group (or the current one)
  }
  function groupItems(g, cap) {
    var items = g.items;
    if (g.k === "me" && owner()) items = items.concat([ADMIN]);
    if (cap && items.length > cap) items = items.slice(0, cap);
    return items;
  }
  function tile(it, b) {
    var bd = it[4] ? b[it[4]] : "", here = it[0] === page;
    var inner = '<span class="ie" aria-hidden="true">' + it[1] + (bd ? "<em>" + esc(bd) + "</em>" : "") + "</span><b>" + esc(T(it[2], it[3])) + "</b>";
    return '<a class="it' + (bd ? " hl" : "") + (here ? " here" : "") + '" href="' + esc(it[0]) + '"' + (here ? ' aria-current="page"' : "") + ">" + inner + "</a>";
  }
  function groupHtml(g, i, b, cur, st, pre, cap) {
    var items = groupItems(g, cap), id = (pre || "hzg-") + g.k, open = isOpen(g.k, i, cur, st);
    var bds = items.filter(function (it) { return it[4] && b[it[4]]; }).map(function (it) { return '<em data-b="' + it[4] + '">' + it[1] + " " + esc(b[it[4]]) + "</em>"; }).join("");
    return '<section class="hzgrp hzfold' + (open ? " open" : "") + (cur === g.k ? " cur" : "") + '" data-g="' + g.k + '"><h3><button type="button" class="hzgh" id="' + id + '-h" aria-expanded="' + open + '" aria-controls="' + id + '">' +
      '<span class="ge" aria-hidden="true">' + g.e + '</span><span class="gtx"><span class="gl1"><span class="gn">' + esc(T(g.ar, g.fr)) + '</span><span class="gc" aria-label="' + items.length + " " + T("رابط", "liens") + '">' + items.length + "</span></span>" +
      (bds ? '<span class="gbd">' + bds + "</span>" : "") + '</span><span class="gcv" aria-hidden="true"></span></button></h3>' +
      '<div class="hzgw" id="' + id + '" role="region" aria-labelledby="' + id + '-h"' + (open ? "" : " inert") + '><div class="hzgwi"><div class="hzgr">' + items.map(function (it) { return tile(it, b); }).join("") + "</div></div></div></section>";
  }
  function toggleGroup(btn) {
    var s = btn && btn.closest ? btn.closest(".hzfold") : null; if (!s) return false;
    var open = !s.classList.contains("open"), wr = s.querySelector(".hzgw");
    s.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (wr) { if (open) wr.removeAttribute("inert"); else wr.setAttribute("inert", ""); }
    menuSave(s.getAttribute("data-g"), open);
    if (open && s.scrollIntoView) setTimeout(function () { try { s.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" }); } catch (e) {} }, 340);
    return open;
  }
  function allHtml(only) {
    var b = badges(), st = menuState(), cur = groupOf(page);
    return '<button class="hzsrch hzsrch-s" type="button" data-hz="search"><span class="e" aria-hidden="true">🔍</span><span class="ph">' + T("دوّر على درس، سؤال، دوا…", "Cherche une leçon, une question, un médicament…") + "</span></button>" +
      (only ? ALL.filter(function (g) { return g.k === only; }).map(function (g) {          // «المواد» (the nav's 📚): that one group, flat
        var items = groupItems(g);
        return '<section class="hzgrp"><h3>' + g.e + " " + T(g.ar, g.fr) + "<small>" + items.length + " " + T("مادة", "matières") + '</small></h3><div class="hzgr">' + items.map(function (it) { return tile(it, b); }).join("") + "</div></section>";
      }).join("") : '<div class="hzfolds">' + ALL.map(function (g, i) { return groupHtml(g, i, b, cur, st); }).join("") + "</div>");
  }
  // the same groups as a stand-alone accordion (home «المزيد»): no forced-current group, ≤ 8 links each, ids prefixed.
  // `skip` drops groups by key (the home hides «materials» — its hub link sits in the «today» group).
  function foldsHtml(pre, skip) {
    var b = badges(), st = menuState(), pf = pre || "hzm-";
    return '<div class="hzfolds">' + ALL.filter(function (g) { return !skip || skip.indexOf(g.k) < 0; }).map(function (g, i) { return groupHtml(g, i, b, "", st, pf, 8); }).join("") + "</div>";
  }
  // the hash-items of «الكل»: buttons that reuse what the site already has
  function act(k, from) {
    var l;
    switch (k) {
      case "search": closeSheet(); if (w.NursinSearch) setTimeout(function () { w.NursinSearch.open(); }, 60); else location.href = "hifzi.html"; return;
      case "avatar": closeSheet(); setTimeout(function () { picker(from); }, 280); return;
      case "name": closeSheet(); setTimeout(function () { if (w.NursinName) w.NursinName.open(from); else location.href = "me.html"; }, 280); return;   // ✏️ assets/name.js
      case "theme": closeSheet(); if (w.NursinTheme) setTimeout(function () { w.NursinTheme.open(); }, 280); else location.href = "me.html"; return;
      case "lang": if (w.Lang && w.Lang.set) w.Lang.set(FR() ? "ar" : "fr"); return;
      case "goals": closeSheet(); location.href = "index.html#path"; return;
      case "howto": closeSheet(); setTimeout(function () { if (w.NursinTour) w.NursinTour.replay(); else location.href = "index.html#tour"; }, 300); return;   // ❓ 30i assets/tour.js
      case "whatsnew": closeSheet(); setTimeout(function () { if (w.NursinWN) w.NursinWN.open(true); }, 300); return;                                        // 🆕 30i assets/whatsnew.js   // 30e: the goals are «🧭 مسار اليوم» now
      case "online": closeSheet(); if (N().me && w.NursinOnline) w.NursinOnline.open(); else location.href = "friends.html"; return;
      case "install": closeSheet(); if (w.NursinPWA && w.NursinPWA.install) w.NursinPWA.install(); return;
      case "pen":                                                                  // 🖍️ assets/highlight.js
        if (w.NursinHL && w.NursinHL.togglePen) { w.NursinHL.togglePen(); var it = d.querySelector('.hzsheet [data-hz="pen"]'), b2 = badges().pen; if (it) { it.classList.toggle("hl", !!b2); var ie = it.querySelector(".ie"); if (ie) { var em = ie.querySelector("em"); if (b2) { if (!em) { em = d.createElement("em"); ie.appendChild(em); } em.textContent = b2; } else if (em) em.remove(); } } }
        return;
      case "bell": closeSheet(); var bl = d.querySelector(".topbar .annbell"); if (bl) bl.click(); return;
      case "cards": l = lastLes(); location.href = l ? fcHref(l) : "hifzi.html"; return;
      case "case":
        if (!w.Retain) { location.href = "index.html#ui-case"; return; }           // the case list lives in assets/retain.js (home + lesson pages)
        l = caseLes(); location.href = l ? l.href.split("#")[0] + "?case=" + encodeURIComponent(l.id) : "medsurg.html"; return;
      case "blank": case "teach": l = lastLes(); location.href = l ? l.href.split("#")[0] + "?" + k + "=" + encodeURIComponent(partKey(l)) : "medsurg.html"; return;
    }
  }
  function openAll(only, from) {
    if (only === "learn") only = "materials";
    var s = openSheet("hzall", only ? T("📚 المواد", "📚 Les matières") : T("كل شي بالموقع", "Tout le site"), allHtml(only), from);
    s.addEventListener("click", function (e) {
      var gh = e.target.closest && e.target.closest(".hzgh"); if (gh) { e.preventDefault(); toggleGroup(gh); return; }     // 🗂️ open / close a group
      var b = e.target.closest && e.target.closest("[data-hz]"); if (b) { e.preventDefault(); act(b.getAttribute("data-hz"), from); return; }
      var a = e.target.closest && e.target.closest("a.it"); if (!a) return;
      var hr = a.getAttribute("href");
      if (hr === "index.html#duel" && page === "index.html") { e.preventDefault(); closeSheet(); if (w.HomePath && w.HomePath.openDuel) { w.HomePath.openDuel(); return; } var du = d.getElementById("duel"); if (du) du.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }); return; }
      if (hr.split("#")[0] === page && hr.indexOf("#") > 0) closeSheet();                 // same page, another section: just close
    });
    return s;
  }
  // the account rows under the picker: sign in (signed out) or level + friends, and «أنا»
  function accountHtml() {
    var me = N().me, h = '<div class="uiacc">';
    if (!me) h += '<a class="uirow pri" href="friends.html"><span class="ie" aria-hidden="true">🔐</span><span><b>' + T("سجّل دخول بغوغل", "Connexion avec Google") + "</b><small>" + T("نقاطك، أصحابك وصورتك على كل أجهزتك", "Tes points, tes amis et ton avatar sur tous tes appareils") + "</small></span></a>";
    else {
      var lv = "", P = N().progress; try { if (P) { var g = P(me.points); lv = "Lv " + g.level + " · " + g.points + T(" نقطة", " pts"); } } catch (e) {}
      h += '<a class="uirow" href="friends.html"><span class="ie" aria-hidden="true">🏆</span><span><b>' + T("أصحابي", "Amis et niveau") + "</b><small dir=\"auto\">" + esc(lv || T("نقاطك والترتيب", "Tes points et le classement")) + "</small></span></a>";
    }
    var nm = w.NursinName ? w.NursinName.current() : { name: me && me.name };       // ✏️ «غيّر اسمك» (assets/name.js)
    h += '<a class="uirow" href="me.html#ui-name" data-nm-open><span class="ie" aria-hidden="true">✏️</span><span><b>' + T("غيّر اسمك", "Changer ton nom") + "</b><small dir=\"auto\">" + (nm && nm.name ? esc(nm.name) : T("الاسم يلي بيبيّن بالموقع", "Le nom affiché sur le site")) + "</small></span></a>";
    h += '<a class="uirow" href="me.html"><span class="ie" aria-hidden="true">👤</span><span><b>' + T("أنا", "Moi et réglages") + "</b><small>" + T("السلسلة، البومودورو، المظهر، الإشعارات", "Série, pomodoro, apparence, notifications") + "</small></span></a>";
    return h + "</div>";
  }
  function picker(from) {
    var cur = lsGet(AK) || {}, me = N().me, nm = w.NursinName ? w.NursinName.current().name : (me && me.name);
    var h = '<p class="hzpk-now">' + avHtml("hzpkav") + '<span><b dir="auto">' + (nm ? esc(nm) : T("صورتك", "Ton avatar")) + '</b> <button class="hznmb" type="button" data-nm-open aria-label="' + T("غيّر اسمك", "Changer ton nom") + '">✏️ ' + T("غيّر اسمك", "Changer ton nom") + "</button><small>" +
      T("اختار صورة من عندك أو شخصية كرتونية", "Choisis ta photo ou un personnage") + "</small></span></p>" +
      '<div class="hzpk-row"><label class="hzbtn pri"><input type="file" accept="image/*" class="hzfile" hidden>📷 ' + T("صورتي", "Ma photo") + "</label>" +
      '<button class="hzbtn" type="button" data-av="">↩️ ' + T("بلا", "Aucun") + "</button></div>" +
      '<p class="hzpk-msg" role="status"></p><div class="hzavgrid">';
    for (var i = 1; i <= AVN; i++) { var k = "a" + (i < 10 ? "0" : "") + i; h += '<button type="button" class="hzavb' + (cur.k === k ? " on" : "") + '" data-av="' + k + '" aria-pressed="' + (cur.k === k) + '" aria-label="' + T("شخصية ", "Personnage ") + i + '"><img src="' + avUrl(k) + '" alt="" loading="lazy" width="72" height="72"></button>'; }
    h += "</div>" + (me ? '<p class="hzpk-note">' + T("الشخصية الكرتونية بتبيّن لأصحابك وصفّك كمان. صورتك من عندك بتضل إلك.", "Le personnage est aussi visible par tes amis et ta classe. Ta photo reste à toi.") + "</p>"
      : '<p class="hzpk-note">' + T("محفوظة على هالجهاز. ", "Gardé sur cet appareil. ") + '<a href="friends.html">' + T("سجّل دخول", "Connecte-toi") + "</a>" + T(" تا تبيّن على كل أجهزتك.", " pour la voir sur tous tes appareils.") + "</p>") + accountHtml();
    var s = openSheet("hzpick", T("🧑‍⚕️ صورتك", "🧑‍⚕️ Ton avatar"), h, from);
    var msg = s.querySelector(".hzpk-msg");
    function after() { var n = s.querySelector(".hzpk-now"); if (n) { var old = n.querySelector(".hzpkav"); if (old) old.outerHTML = avHtml("hzpkav"); } avChanged(); [].forEach.call(s.querySelectorAll(".hzavb"), function (b) { var on = (lsGet(AK) || {}).k === b.getAttribute("data-av"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); }
    s.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-av]"); if (!b) return;
      var k = b.getAttribute("data-av"); setAvatar(k ? { k: k } : null); msg.textContent = k ? T("✅ تمام!", "✅ C'est fait !") : ""; after();
      if (k) setTimeout(function () { if (sh === s) closeSheet(); }, 550);
    });
    s.querySelector(".hzfile").addEventListener("change", function () {
      var f = this.files && this.files[0]; if (!f) return; msg.textContent = "⏳ …";
      shrink(f).then(function (img) { if (setAvatar({ k: "up", img: img })) { msg.textContent = T("✅ حطّينا صورتك", "✅ Ta photo est en place"); after(); setTimeout(function () { if (sh === s) closeSheet(); }, 650); } else msg.textContent = T("⚠️ ما في محل عالجهاز", "⚠️ Plus de place sur l'appareil"); },
        function () { msg.textContent = T("⚠️ ما قدرنا نقرا هالصورة، جرّب وحدة تانية", "⚠️ Impossible de lire cette image, essaie une autre"); });
    });
    return s;
  }

  /* ---------------- ① the floating glass nav ---------------- */
  var GRID = '<svg width="21" height="21" viewBox="0 0 22 22" fill="currentColor"><rect x="1" y="1" width="8.5" height="8.5" rx="3"/><rect x="12.5" y="1" width="8.5" height="8.5" rx="4.25"/><rect x="1" y="12.5" width="8.5" height="8.5" rx="3"/><rect x="12.5" y="12.5" width="8.5" height="8.5" rx="3"/></svg>';
  var CHAT_UNREAD_K = "nursin_chat_unread_v1";
  function chatBadgeCss() {
    if (d.getElementById("uichatbcss")) return;
    var s = d.createElement("style");
    s.id = "uichatbcss";
    s.textContent =
      ".dki[href='chat.html']{position:relative}" +
      ".uichatb{position:absolute;top:2px;left:6px;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#ef4444;color:#fff;font-style:normal;font-size:11px;font-weight:800;line-height:18px;text-align:center;box-shadow:0 2px 6px rgba(239,68,68,.55);pointer-events:none;z-index:3}" +
      ".dki[href='chat.html'] .uichatb{top:50%;left:10px;transform:translateY(-50%)}";
    (d.head || d.body).appendChild(s);
  }
  function setChatBadge(n) {
    var count = Math.max(0, n | 0);
    try { localStorage.setItem(CHAT_UNREAD_K, String(count)); } catch (e) {}
    if (count > 0) chatBadgeCss();
    var txt = count > 9 ? "9+" : String(count);
    var links = d.querySelectorAll('a.dki[href="chat.html"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], b = a.querySelector(".uichatb");
      if (count > 0) {
        if (!b) { b = d.createElement("em"); b.className = "uichatb"; b.setAttribute("aria-label", T("رسائل غير مقروءة", "Messages non lus")); a.appendChild(b); }
        b.textContent = txt;
      } else if (b) {
        b.remove();
      }
    }
  }
  function navHtml() {
    var tab = navTab(), cur = function (i) { return tab === i ? ' aria-current="page"' : ""; };
    var a = function (i) {
      var t = TABS[i];
      return '<a class="hzt" href="' + t[0] + '" data-t="' + i + '"' + cur(i) + '><span class="g" aria-hidden="true">' + t[1] + "</span><span>" + T(t[2], t[3]) + "</span></a>";
    };
    var m = TABS[2];
    return '<nav class="hznav" aria-label="' + T("التنقّل", "Navigation") + '"><span class="hzblob" aria-hidden="true"></span>' + a(0) + a(1) +
      '<a class="hzmid' + (tab === 2 ? " on" : "") + '" href="' + m[0] + '" aria-label="' + T(m[2], m[3]) + '"' + cur(2) + '><span class="g" aria-hidden="true">' + m[1] + "</span><span>" + T(m[2], m[3]) + "</span></a>" + a(3) + a(4) + "</nav>";
  }
  var nav = null;
  function blobTo(t) {
    if (!nav) return; var b = nav.querySelector(".hzblob"); if (!b) return;
    if (!t) { b.style.opacity = "0"; [].forEach.call(nav.querySelectorAll(".hzt"), function (x) { x.classList.remove("on"); }); return; }
    var nr = nav.getBoundingClientRect(), r = t.getBoundingClientRect();
    b.style.opacity = ""; b.style.width = r.width + "px"; b.style.transform = "translateX(" + (r.left - nr.left) + "px)";
    [].forEach.call(nav.querySelectorAll(".hzt"), function (x) { x.classList.toggle("on", x === t); });
  }
  function navCur() { if (nav) { var tab = navTab(); blobTo(tab === 2 ? null : nav.querySelector('[data-t="' + tab + '"]')); } }
  function navHome() { navCur(); }

  /* nav visibility: away while scrolling down, back on the way up / at the top / at the end; away in «focus» moments */
  var lastY = 0, hidden = false, ticking = false;
  function setHidden(on) { if (!nav || on === hidden) return; hidden = on; d.documentElement.classList.toggle("uinavaway", on); }
  function onScroll() {
    if (ticking) return; ticking = true;
    (w.requestAnimationFrame || setTimeout)(function () {
      ticking = false;
      var y = w.scrollY || w.pageYOffset || 0, dy = y - lastY, end = y + w.innerHeight >= d.documentElement.scrollHeight - 40;
      if (y < 80 || end) setHidden(false); else if (dy > 10) setHidden(true); else if (dy < -10) setHidden(false);
      if (Math.abs(dy) > 10 || y < 80) lastY = y;
    });
  }
  function typing() { var a = d.activeElement; if (!a || a === d.body) return false; if (a.isContentEditable) return true; if (a.tagName === "TEXTAREA" || a.tagName === "SELECT") return true; return a.tagName === "INPUT" && !/^(checkbox|radio|button|submit|range|file|color|reset)$/i.test(a.type || "text"); }
  function vis(el) { return !!(el && el.getClientRects().length && !el.closest("[hidden]")); }
  // a round, an exam, a full-screen moment: the nav steps aside (consistent on every page)
  function busyRound() {
    var h = d.documentElement, q;
    if (/(^| )(fcon|rton|ers-on|duelon|srchon|g3on)( |$)/.test(h.className)) return true;
    if (page === "quiz.html") {                     // from the first answer of a quiz until its score (the quiz page always shows a quiz ready)
      q = d.getElementById("quiz");
      if (!q || !vis(q) || q.querySelector(".score") || !q.querySelector(".opt")) quizOn = false;
      else if (q.querySelector(".opt.picked,.opt.ok,.opt.bad,.opt.pick,.opt:disabled,.wxclk")) quizOn = true;
      if (quizOn) return true;
      q = d.getElementById("pmode"); if (q && !q.hidden && q.querySelector("input,textarea,.opt")) return true;
    }
    if (page === "games.html") { q = d.getElementById("garea"); if (q && !q.hidden && q.children.length && !q.querySelector("[data-again]")) return true; }
    if (page === "live.html" && d.getElementById("lboard")) return true;
    if (d.querySelector(".srchbox,.fcwrap,.ers,.pwasheet")) { var o = d.querySelector(".srchbox,.fcwrap,.ers,.pwasheet"); if (vis(o)) return true; }
    return false;
  }
  var fT = 0, quizOn = false;
  function focusMode() {                          // throttled, not debounced: busy pages (timers, live boards) mutate the DOM all the time
    if (fT) return;
    fT = setTimeout(function () {
      fT = 0;
      var on = !!nav && (busyRound() || (typing() && w.innerWidth < 860));
      d.documentElement.classList.toggle("uifocus", on);
    }, 40);
  }

  /* ---------------- ② the compact glass header (inner pages) ---------------- */
  var CHEV = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function goBack() {
    var same = false; try { same = !!d.referrer && new URL(d.referrer).origin === location.origin && d.referrer !== location.href; } catch (e) {}
    if (same && w.history.length > 1) w.history.back(); else location.href = info().up;
  }
  var hav = null;
  function drawAv() { if (hav) hav.innerHTML = avHtml("uiavi"); }
  function header() {
    var bar = d.querySelector(".topbar .bar"); if (!bar || page === "index.html" || bar.querySelector(".uiav")) return;
    var I = info(), b = bar.querySelector(".uiback"), t = bar.querySelector(".uititle");
    if (!b) { b = d.createElement("a"); b.className = "uiback"; b.href = I.up; b.innerHTML = CHEV; bar.insertBefore(b, bar.firstChild); }
    if (!t) { t = d.createElement("div"); t.className = "uititle"; bar.insertBefore(t, b.nextSibling); }
    b.setAttribute("aria-label", T("رجوع", "Retour"));
    t.innerHTML = '<span class="e" aria-hidden="true">' + I.e + "</span><b>" + esc(T(I.ar, I.fr)) + "</b>";      // the page's title (French in 🇫🇷 mode)
    b.addEventListener("click", function (e) { e.preventDefault(); goBack(); });
    hav = d.createElement("button"); hav.type = "button"; hav.className = "uiav"; hav.setAttribute("data-hz", "avatar"); hav.setAttribute("aria-label", T("صورتك وحسابك", "Ton avatar et ton compte"));
    bar.appendChild(hav); drawAv();
    if (page !== "tutor.html" && !bar.querySelector(".uitut")) {            // 👨‍🏫 fixed tutor button in every page's header
      var tu = d.createElement("a"); tu.className = "uitut"; tu.href = "tutor.html"; tu.setAttribute("aria-label", T("الأستاذ عثمان", "Professeur Osman")); tu.title = T("الأستاذ عثمان", "Professeur Osman");
      tu.style.cssText = "order:8;flex:0 0 40px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;text-decoration:none;font-size:19px;line-height:1;background:var(--hzbox);border:1px solid var(--hzedge);box-shadow:inset 0 1px 0 var(--hzhi)";
      tu.innerHTML = '<span aria-hidden="true">👨‍🏫</span>';
      bar.insertBefore(tu, hav);
    }
    var pb = w.NursinHL && w.NursinHL.headerBtn && w.NursinHL.headerBtn();       // 🖊️ pen mode switch on lesson pages (assets/highlight.js)
    if (pb) bar.insertBefore(pb, hav);
  }

  /* ---------------- clicks anywhere on [data-hz] (nav, header avatar, the home's header / chips / cards) ---------------- */
  function hzClick(e) {
    var b = e.target.closest && e.target.closest("[data-hz]"); if (!b || (sh && sh.contains(b))) return;
    var k = b.getAttribute("data-hz"); e.preventDefault();
    if (b.classList.contains("hzt")) blobTo(b);
    if (k === "all") openAll("", b); else if (k === "learn") openAll("learn", b); else if (k === "avatar") picker(b);
    else act(k, b);
  }

  /* ---------------- 💻 30b desktop / laptop (≥1024 px; Abdullah approved Nov 4 2026, he studies on a Mac too) ----------------
     Built ONLY when the screen is wide: under 1024 px nothing here touches the page, so the phone layout stays exactly as it was.
     ① a persistent side navigation (main sections + every subject; right in Arabic, left in 🇫🇷) in place of the bottom glass bar,
     ② on subject pages a sticky «📑 دروس هالمادة» list beside the lessons (a click opens the lesson and scrolls to it),
     ③ keyboard: 1/2/3/4 or a/b/c/d choose a quiz answer, Enter goes to the next question / sends a one-line answer, Ctrl/⌘+Enter sends a written answer. */
  var DKQ = "(min-width:1024px)", dkSide = null, dkOut = null;
  function dkWide() { try { return !!(w.matchMedia && w.matchMedia(DKQ).matches); } catch (e) { return false; } }
  var DKMAIN = [["index.html", "🏠", "الرئيسية", "Accueil"], ["ward.html", "🏥", "محطة التمريض", "Station infirmière"], ["reels.html", "🎬", "Reels", "Reels"], ["learn.html", "📖", "التعلّم والإتقان", "Apprentissage"],
    ["learn.html?mode=smart", "🧠", "المختبر الذكي", "Labo intelligent"], ["learn.html?mode=daily", "🎭", "تحدّي اليوم", "Défi du jour"], ["learn.html?mode=weekly", "📅", "دورة الأسبوع LT", "Session hebdo"],
    ["lt-exams.html", "📜", "دورات شهادة LT", "Annales LT"], ["exam-prep.html", "📝", "خطة الامتحان /20", "Plan /20"],
    ["chat.html", "💬", "المحادثات", "Discussions"], ["tutor.html", "👨‍🏫", "الأستاذ عثمان", "Prof. Osman"], ["mindmap.html", "🗺️", "الخرائط الذهنية", "Cartes mentales"], ["discuss.html", "💬", "نقاش", "Discussion"],
    ["quiz.html", "⚡", "كويز", "Quiz"], ["quiz.html?t=review", "🔁", "مراجعة اليوم", "Révision"], ["midterm.html", "🎯", "امتحان الفصل", "Examen"],
    ["classes.html", "🏫", "الصفوف", "Classes"], ["games.html", "🎮", "الألعاب", "Jeux"], ["games.html#live", "🔴", "حالة لايف", "Cas en direct"], ["notes.html", "📒", "ملاحظاتي", "Mes notes"], ["friends.html", "👥", "أصحابي", "Amis"]];
  /* 🎬 30t (Abdullah, Nov 8 2026 2:27 PM: «ليش ما موجود كمان لل pc لل mac؟»): «🎬 Reels» in the side navigation right after الرئيسية,
     as in the phone bar (it lights on reels.html); the subjects list under «📚 المواد» stays. */
  function dkItem(it) {
    var here = (page + (location.search || "") + (location.hash || "")), on = it[0] === here || (it[0] === page && !/[?#]/.test(it[0]) && ((!location.search && !location.hash) || page === "reels.html"));
    return '<a class="dki' + (on ? " on" : "") + '" href="' + it[0] + '"' + (on ? ' aria-current="page"' : "") + '><span class="ie" aria-hidden="true">' + it[1] + "</span><span>" + esc(T(it[2], it[3])) + "</span></a>";
  }
  function sideNav() {
    if (dkSide || !dkWide() || !d.body) return;
    var h = '<a class="dkbr" href="index.html"><span aria-hidden="true">🩺</span><span>nursin</span></a>';
    TABS.forEach(function (t) { if (t[0] !== "reels.html") h += dkItem(t); });         // Reels sits in DKMAIN below — one entry, no duplicate tab
    DKMAIN.forEach(function (it) { if (it[0] !== "index.html") h += dkItem(it); });
    h += '<a class="dkh" href="materials.html" style="display:block;text-decoration:none"' + (page === "materials.html" ? ' aria-current="page"' : "") + '>📚 ' + esc(T("المواد", "Matières")) + "</a>";
    SUBJECTS.forEach(function (it) { h += dkItem(it); });
    h += '<div class="dkft"><button class="dki" type="button" data-hz="all"><span class="ie" aria-hidden="true">☰</span><span>' + esc(T("كل شي", "Tout")) + "</span></button>" +
      '<a class="dki" href="me.html"><span class="ie" aria-hidden="true">👤</span><span>' + esc(T("أنا", "Moi et réglages")) + "</span></a></div>";
    dkSide = d.createElement("aside"); dkSide.className = "hzside"; dkSide.setAttribute("aria-label", T("التنقّل", "Navigation")); dkSide.innerHTML = h;
    d.body.appendChild(dkSide);
  }
  function dkTopics() {
    var m = d.querySelector("main#main"); if (!m || m.classList.contains("qpage")) return [];
    return [].filter.call(m.querySelectorAll("details.topic[id]"), function (x) { return !(x.parentElement && x.parentElement.closest && x.parentElement.closest("details.topic")) && x.offsetParent !== null; });
  }
  function dkTitle(t) {
    var s = t.querySelector("summary"), x = s && (s.querySelector(".t") || s);
    var b = x && (x.querySelector("b,strong") || x), txt = String((b && b.textContent) || "").replace(/\s+/g, " ").trim();
    return txt.length > 96 ? txt.slice(0, 94) + "…" : txt;
  }
  function lessonList() {
    if (!dkWide()) return;
    var m = d.querySelector("main#main"), ts = dkTopics(); if (!m) return;
    if (ts.length < 2) { if (dkOut) { dkOut.remove(); dkOut = null; m.classList.remove("dkles"); } return; }
    if (dkOut && dkOut.__n === ts.length) return;
    var h = "<b>📑 " + esc(T("دروس هالمادة", "Leçons de la matière")) + "</b>";
    ts.forEach(function (t, i) { h += '<a href="#' + esc(t.id) + '" data-dkl="' + esc(t.id) + '"><span class="n">' + (i + 1) + '</span><span dir="auto">' + esc(dkTitle(t)).replace(/\(([A-Za-z\u00C0-\u024F][^()]*)\)/g, '<bdi dir="ltr">($1)</bdi>') + "</span></a>"; });   // a French parenthetical stays one LTR piece (30a fix)
    if (!dkOut) {
      dkOut = d.createElement("nav"); dkOut.className = "dkout"; dkOut.setAttribute("aria-label", T("دروس هالمادة", "Leçons"));
      dkOut.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest("[data-dkl]"); if (!a) return;
        var t = d.getElementById(a.getAttribute("data-dkl")); if (!t) return;
        e.preventDefault(); t.open = true;
        try { t.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (x) { t.scrollIntoView(true); }
        try { history.replaceState(null, "", "#" + t.id); } catch (x) {}
        dkMark();
      });
      m.insertBefore(dkOut, m.firstChild); m.classList.add("dkles");
    }
    dkOut.innerHTML = h; dkOut.__n = ts.length; dkMark();
  }
  function dkMark() {
    if (!dkOut) return; var cur = null;
    dkTopics().forEach(function (t) { if (t.getBoundingClientRect().top < 120) cur = t.id; });
    [].forEach.call(dkOut.querySelectorAll("[data-dkl]"), function (a) { a.classList.toggle("on", a.getAttribute("data-dkl") === cur); });
  }
  function dkVis(el) { if (!el || el.offsetParent === null && getComputedStyle(el).position !== "fixed") return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < w.innerHeight; }
  function dkEditable(el) { return !!(el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))); }
  // the quiz on screen now: the group of open answer buttons (.opt) nearest the middle of the screen
  function dkOpts() {
    var groups = [], seen = [];
    [].forEach.call(d.querySelectorAll("button.opt:not([disabled])"), function (b) {
      var p = b.parentElement; if (!p || seen.indexOf(p) >= 0 || !dkVis(b)) return; seen.push(p);
      groups.push([].filter.call(p.querySelectorAll("button.opt"), function (x) { return x.parentElement === p && dkVis(x); }));
    });
    var mid = w.innerHeight / 2, best = null, bd = 1e9;
    groups.forEach(function (g) { if (!g.length) return; var r = g[0].getBoundingClientRect(), dd = Math.abs((r.top + g[g.length - 1].getBoundingClientRect().bottom) / 2 - mid); if (dd < bd) { bd = dd; best = g; } });
    return best;
  }
  function dkNext() {
    var c = [].filter.call(d.querySelectorAll("#next,[data-xnext],button.btn.pri,button.btn"), function (b) { return !b.disabled && !b.hidden && dkVis(b) && /^\s*(التالي|Suivant)/.test(b.textContent || ""); });
    return c[0] || null;
  }
  function dkKey(e) {
    if (!dkWide() || e.defaultPrevented || e.altKey || e.isComposing) return;
    var el = d.activeElement, k = e.key || "";
    if (k === "Enter") {
      if (el && el.tagName === "TEXTAREA") {
        if (!(e.ctrlKey || e.metaKey)) return;
        var box = el.closest && el.closest(".qcard,section,form,div"), sb = null;
        while (box && !sb) { sb = [].filter.call(box.querySelectorAll("button.pri,button[type=submit]"), function (b) { return !b.disabled && dkVis(b); })[0] || null; box = box.parentElement && box.parentElement.closest && box.parentElement.closest(".qcard,section,div"); }
        if (sb) { e.preventDefault(); sb.click(); } return;
      }
      if (el && el.tagName === "INPUT" && /^(text|search|)$/.test(el.type || "") && !(el.form)) {
        var bx = el.parentElement, b2 = null, n = 0;
        while (bx && !b2 && n++ < 4) { b2 = [].filter.call(bx.querySelectorAll("button"), function (b) { return !b.disabled && dkVis(b); })[0] || null; bx = bx.parentElement; }
        if (b2) { e.preventDefault(); b2.click(); } return;
      }
      if (e.ctrlKey || e.metaKey || dkEditable(el) || (el && el !== d.body && /^(BUTTON|A|SUMMARY)$/.test(el.tagName) && !el.disabled)) return;
      var nx = dkNext(); if (nx) { e.preventDefault(); nx.click(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || dkEditable(el)) return;
    var i = "1234".indexOf(k); if (i < 0) i = "abcd".indexOf(k.toLowerCase()); if (i < 0 || k.length !== 1) return;
    var g = dkOpts(); if (!g || !g[i]) return;
    e.preventDefault(); g[i].click();
  }
  function loadScript(src) {
    if (d.querySelector("script[src^=\"" + src.split("?")[0] + "\"]")) return;
    var s = d.createElement("script"); s.src = src; s.defer = true; (d.body || d.head).appendChild(s);
  }
  function desktop() {
    sideNav(); lessonList();
    [900, 2500, 5000].forEach(function (t) { setTimeout(lessonList, t); });
    if (dkWide()) loadScript("assets/desk-modes.js?v=20261230f");
  }
  w.NursinDesk = { wide: dkWide, side: sideNav, lessons: lessonList, opts: dkOpts, key: dkKey };
  function syncSubjects() {
    var LS = (w.NLESSONS && w.NLESSONS.subjects) || {}, grp = SUBJECTS;
    if (!grp) return;
    var has = {};
    grp.forEach(function (it) { has[String(it[0]).split("#")[0]] = 1; });
    Object.keys(LS).forEach(function (k) {
      var s = LS[k];
      if (!s || !s.href) return;
      var href = String(s.href).split("#")[0];
      if (!PAGES[href]) PAGES[href] = [s.e || "📘", s.ar || k, s.fr || s.ar || k, 1];
      if (!has[href]) {
        has[href] = 1;
        grp.push([href, s.e || "📘", s.ar || k, s.fr || s.ar || k]);
      }
    });
  }
  function init() {
    if (!d.body || !d.body.classList.contains("ui")) return;              // only pages that load the shell (body.ui)
    syncSubjects();
    d.documentElement.classList.add("uion");
    header();
    var h1 = page !== "index.html" && d.querySelector("main h1");
    if (h1 && w.IntersectionObserver) {
      d.documentElement.classList.add("uih1");
      new IntersectionObserver(function (es) { es.forEach(function (x) { d.documentElement.classList.toggle("uitl", !x.isIntersecting && x.boundingClientRect.top < 70); }); }, { rootMargin: "-60px 0px 0px 0px" }).observe(h1);
    }
    var tmp = d.createElement("div"); tmp.innerHTML = navHtml(); nav = tmp.firstChild; d.body.appendChild(nav);
    nav.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a.hzt"); if (a) blobTo(a); });
    d.addEventListener("click", hzClick);
    setTimeout(navCur, 30); w.addEventListener("resize", function () { if (!sh) navCur(); });
    lastY = w.scrollY || 0; w.addEventListener("scroll", onScroll, { passive: true });
    d.addEventListener("focusin", focusMode); d.addEventListener("focusout", focusMode);
    try { new MutationObserver(focusMode).observe(d.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }); } catch (e) {}
    try { new MutationObserver(focusMode).observe(d.documentElement, { attributes: true, attributeFilter: ["class"] }); } catch (e) {}
    focusMode();
    // 💻 30b laptop layout: only when the screen is ≥ 1024 px (and if a window is widened later); the phone never runs it
    desktop(); d.addEventListener("keydown", dkKey);
    loadScript("assets/slides.js?v=20261230f"); loadScript("assets/trio.js?v=20261230g");
    if (page === "chat.html") setChatBadge(0); else { var cu = 0; try { cu = parseInt(localStorage.getItem(CHAT_UNREAD_K) || "0", 10) || 0; } catch (e) {} if (cu > 0) setChatBadge(cu); }
    try { var mq = w.matchMedia(DKQ), mqf = function () { if (mq.matches) desktop(); }; if (mq.addEventListener) mq.addEventListener("change", mqf); else if (mq.addListener) mq.addListener(mqf); } catch (e) {}
    w.addEventListener("scroll", function () { if (dkOut) dkMark(); }, { passive: true });
    ["nursin:avatar", "nursin:auth", "nursin:me"].forEach(function (ev) { d.addEventListener(ev, drawAv); });
    d.addEventListener("nursin:auth", function () { setTimeout(pull, 1500); });
    setTimeout(drawAv, 1500); setTimeout(drawAv, 4000); setTimeout(pull, 5000);
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && sh) closeSheet(); });
    // the old sheets (goals, theme, nav) and the note / card overlays also close with a swipe down
    try {
      new MutationObserver(function (ms) {
        ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1 || n.__uidrag) return;
          if (n.classList.contains("gsheet")) { n.__uidrag = 1; drag(n, function () { var x = n.querySelector(".gx,.gox,[aria-label='سكّر']"); if (x) x.click(); else { n.remove(); var s = d.querySelector(".gscrim"); if (s) s.remove(); } }, ".gil"); }
        }); });
      }).observe(d.body, { childList: true });
    } catch (e) {}
    // links from other pages: index.html#ui-case etc. run the action here
    try { useWire(); } catch (e) {}
    var m = /^#ui-(case|cards|blank|teach|search|avatar|goals|theme|name)$/.exec(location.hash || "");
    if (m) setTimeout(function () { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} if (m[1] === "avatar") picker(null); else if (m[1] === "name") { if (w.NursinName) w.NursinName.open(null); } else act(m[1], null); }, 900);
  }
  /* 🎮 last-used dates (Abdullah, Oct 31 2026 7:48 PM: «يقترح… هذا المستخدم يلو يومين ملعب شي او ما فتح هيدا الشي يفوت على يصير» —
     what wasn't opened for 2 days joins «🧭 مسار اليوم», assets/home.js). Kept on this device only: localStorage nursin_use_v1
     {s: first day this was counted (ms), f: {games, cards, cases, quiz, notes, highlights, tutor: last use ms}}. Counted from real use:
     a finished game round / the games page, a flashcard answered (nursin:flash), a patient case opened (Retain.openCase), a quiz
     finished (nursin:quiz-done) or the quiz page, the notes / highlights / tutor pages. Old records fill it the first time
     (nursin_study_v1 games of a day, notes and highlights saved). No network, no ads. */
  var UK = "nursin_use_v1", UF = ["games", "cards", "cases", "quiz", "notes", "highlights", "tutor"];
  function useGet() { var o = null; try { o = JSON.parse(localStorage.getItem(UK) || "null"); } catch (e) {} if (!o || typeof o !== "object" || !o.f || typeof o.f !== "object") o = { s: 0, f: {} }; return o; }
  function useSet(o) { try { localStorage.setItem(UK, JSON.stringify(o)); } catch (e) {} }
  function useMark(f, t) {
    if (UF.indexOf(f) < 0) return; var o = useGet(); t = t || Date.now();
    if (!o.s) o.s = t; if (!(o.f[f] >= t)) { o.f[f] = t; useSet(o); try { d.dispatchEvent(new CustomEvent("nursin:use", { detail: { f: f } })); } catch (e) {} }
  }
  function useFill() {                                  // first run: what the older records already know
    var o = useGet(); if (o.s) return; o.s = Date.now();
    function ls(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
    function mx(obj, pick) { var m = 0; try { for (var k in obj) { var v = pick(obj[k]); if (+v > m) m = +v; } } catch (e) {} return m; }
    var st = ls("nursin_study_v1"); if (st && st.td && (st.tg | 0) > 0) { var t = Date.parse(st.td + "T12:00:00Z"); if (t) o.f.games = Math.max(o.f.games || 0, t); }
    var nt = ls("nursin_notes_v1"), nm = nt && nt.n ? mx(nt.n, function (x) { return x && (x.updatedAt || x.createdAt); }) : 0; if (nm) o.f.notes = nm;
    var hl = ls("nursin_hl_v1"), hm = hl && hl.h ? mx(hl.h, function (x) { return x && (x.u || x.y || x.t); }) : 0; if (hm) o.f.highlights = hm;
    useSet(o);
  }
  function useWire() {
    try { useFill(); } catch (e) {}
    var pf = { "games.html": "games", "quiz.html": "quiz", "notes.html": "notes", "highlights.html": "highlights", "tutor.html": "tutor" }[page];
    if (pf && pf !== "quiz" && pf !== "games") useMark(pf);
    if (/[?&]fc=/.test(location.search || "")) useMark("cards");
    if (/[?&]case=/.test(location.search || "")) useMark("cases");
    d.addEventListener("nursin:flash", function () { useMark("cards"); });
    d.addEventListener("nursin:quiz-done", function () { useMark("quiz"); });
    d.addEventListener("nursin:study", function () { var st = null; try { st = JSON.parse(localStorage.getItem("nursin_study_v1") || "null"); } catch (e) {} if (st && (st.tg | 0) > 0 && st.td === (N().dayKey ? N().dayKey() : st.td)) useMark("games"); });
    if (page === "games.html") setTimeout(function () { useMark("games"); }, 20000);   // 20 s on the games page counts as playing
    (function wrapCase(n) { var R = w.Retain; if (R && R.openCase && !R.openCase.__use) { var o = R.openCase; R.openCase = function () { useMark("cases"); return o.apply(this, arguments); }; R.openCase.__use = 1; } else if (n < 20) setTimeout(function () { wrapCase(n + 1); }, 500); })(0);
  }
  /* 🔤 Site-wide BiDi auto-fixer: isolates French terms, parenthetical Latin phrases, and medical units/ratios in Arabic text so RTL never scrambles word order */
  var BIDI_SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CODE|PRE|SVG|BDI|NOSCRIPT|IFRAME)$/;
  var BIDI_RE = /\([^()\u0600-\u06FF]*[A-Za-z\u00C0-\u024F][^()\u0600-\u06FF]*\)|(?:[<>≤≥±]\s*)?[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F0-9'’\-\/\+\.]*(?:(?:\s+|[:\/\-–+,]\s*)[A-Za-z\u00C0-\u024F0-9%°≤≥<>±\+\-\/\.]+)*|[<>≤≥±]\s*\d+(?:[.,\/]\d+)?(?:\s*%|\s*mmHg|\s*bpm|\s*°C)?/g;
  function bidiFixNode(root) {
    if (!root || !d.createTreeWalker) return;
    if (d.documentElement && d.documentElement.getAttribute("lang") === "fr") return;
    var tw = d.createTreeWalker(root, 4, null, false), nodes = [], n;
    while ((n = tw.nextNode())) {
      var p = n.parentNode;
      if (!p || p.nodeType !== 1 || BIDI_SKIP.test(p.tagName) || (p.closest && p.closest("bdi,.bdl,script,style,textarea,input,code,pre,svg,[data-nobidi],[contenteditable]"))) continue;
      var s = n.nodeValue;
      if (!s || s.length < 3 || !/[\u0600-\u06FF]/.test(s) || !/[A-Za-z\u00C0-\u024F<>≤≥±]/.test(s)) continue;
      nodes.push(n);
    }
    for (var i = 0; i < nodes.length; i++) {
      var tn = nodes[i], txt = tn.nodeValue;
      if (!tn.parentNode) continue;
      BIDI_RE.lastIndex = 0;
      var frag = d.createDocumentFragment(), at = 0, m, changed = false;
      while ((m = BIDI_RE.exec(txt))) {
        var raw = m[0], trimEnd = raw.replace(/[\s,.:;،؛؟!]+$/, ""), idx = m.index;
        if (!trimEnd || trimEnd.length < 2) { if (!m[0].length) BIDI_RE.lastIndex++; continue; }
        if (idx > at) frag.appendChild(d.createTextNode(txt.slice(at, idx)));
        var b = d.createElement("bdi"); b.dir = "ltr"; b.className = "bdl"; b.textContent = trimEnd;
        frag.appendChild(b);
        at = idx + trimEnd.length;
        changed = true;
      }
      if (changed) {
        if (at < txt.length) frag.appendChild(d.createTextNode(txt.slice(at)));
        tn.parentNode.replaceChild(frag, tn);
      }
    }
  }
  function bidiBoot() {
    try { bidiFixNode(d.body); } catch (e) {}
    var bt = 0;
    try {
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          if (ms[i].addedNodes && ms[i].addedNodes.length) {
            clearTimeout(bt);
            bt = setTimeout(function () { try { bidiFixNode(d.body); } catch (e) {} }, 180);
            return;
          }
        }
      }).observe(d.body, { childList: true, subtree: true });
    } catch (e) {}
  }
  w.NursinUI = { ALL: ALL, SUBJECTS: SUBJECTS, PAGES: PAGES, TABS: TABS, info: info, open: openAll, groupOf: groupOf, menuState: menuState, allHtml: allHtml, foldsHtml: foldsHtml, toggleGroup: toggleGroup, openSheet: openSheet, close: closeSheet, drag: drag, picker: picker, act: act,
    setAvatar: setAvatar, avUrl: avUrl, avHtml: avHtml, myAvatar: myAvatar, AKEY: AK, AVN: AVN, shrink: shrink, pull: pull, fcHref: fcHref,
    lessonsNow: lessonsNow, lastNow: lastNow, lastLes: lastLes, caseLes: caseLes, blobTo: blobTo, navCur: navCur, navHome: navHome, focusMode: focusMode,
    busyRound: busyRound, isOpen: function () { return !!sh; }, page: page, use: useMark, usage: useGet, UKEY: UK, bidiFix: bidiFixNode, setChatBadge: setChatBadge };
  /* ☕ Global break watcher on non-home pages so «👨‍🏫 عثمان: تعا لهون وليه! 👀» fires everywhere */
  function brkWatch() {
    if (page === "index.html") return;
    function check() {
      var st = lsGet("nursin_qbrk_v1");
      if (!st || !st.end || st.notified || Date.now() < st.end) return;
      st.notified = true; lsSet("nursin_qbrk_v1", st);
      var ttl = T("👨‍🏫 عثمان: تعا لهون وليه! 👀", "⏰ Pause terminée ! Reviens 💪");
      var body = T("خلص البريك يلا عالدرس!", "Tes " + (st.mins || 5) + " min sont finies — c'est reparti !");
      try { if (navigator.vibrate) navigator.vibrate([250, 120, 250]); } catch (e) {}
      try {
        if (navigator.serviceWorker && navigator.serviceWorker.ready) {
          navigator.serviceWorker.ready.then(function (reg) { if (reg && reg.showNotification) reg.showNotification(ttl, { body: body, icon: "/assets/icon-192.png", tag: "nursin-break", renotify: true, dir: "rtl", lang: "ar", data: { u: "/#path" } }); }).catch(function () {});
        }
        if (w.Notification && Notification.permission === "granted") new Notification(ttl, { body: body, icon: "/assets/icon-192.png", tag: "nursin-break", dir: "rtl", lang: "ar" });
      } catch (e) {}
      var old = d.getElementById("uibrktoast"); if (old) old.remove();
      var t = d.createElement("div"); t.id = "uibrktoast";
      t.style.cssText = "position:fixed;top:14px;left:12px;right:12px;z-index:120;max-width:440px;margin:0 auto;padding:13px 15px;border-radius:18px;background:linear-gradient(135deg,#0f766e,#115e59);color:#fff;box-shadow:0 12px 32px rgba(0,0,0,.35);border:2px solid #f59e0b;display:flex;align-items:center;justify-content:space-between;gap:10px";
      t.innerHTML = '<div><b style="display:block;font-size:15px">' + esc(ttl) + '</b><small style="opacity:.92">' + esc(body) + '</small></div><a href="index.html#path" class="btn sm" style="background:#f59e0b;color:#111;border:0;font-weight:800;flex-shrink:0;text-decoration:none">▶ ' + esc(T("يلا عالدرس", "Go")) + '</a>';
      d.body.appendChild(t);
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 18000);
    }
    setInterval(check, 2000);
    d.addEventListener("visibilitychange", function () { if (!d.hidden) check(); });
    check();
  }
  if (!d || !d.getElementById) return;
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", function () { setTimeout(init, 0); setTimeout(bidiBoot, 120); setTimeout(brkWatch, 400); }); else { setTimeout(init, 0); setTimeout(bidiBoot, 120); setTimeout(brkWatch, 400); }
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : null);
