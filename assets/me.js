/* 👤 «أنا» (me.html) — Abdullah, Oct 29 2026 11:39 PM: the 5th tab of the bottom bar. Everything about the student himself in one page:
   his points + level (assets/account.js), 🔥 streak + ⏱️ pomodoro + weekly card (assets/study.js #study), study board (studytime #stboard),
   🔔 «إشعارات الأستاذ عثمان» + quiet hours (the same switch as the «درس اليوم» sheet, assets/goals.js), ✏️ his name (Oct 31, assets/name.js), 🎨 theme, 🌐 language, 🎁 prizes,
   📲 install, about/privacy/credits and the owner's admin page. Signed out: a 🔒 sign-in card where an account is needed. No ads here. */
(function (w, d) {
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var OWNER = "abdullahjaber1452003@gmail.com";
  function signed() { var G = w.NursinGate; return G ? !!G.signedIn : !!(w.Nursin && w.Nursin.me); }
  function card() {
    var el = d.getElementById("mecard"); if (!el) return;
    var N = w.Nursin || {}, me = N.me;
    if (!me || !signed()) {
      el.innerHTML = '<h2>👤 ' + esc(T("أنا", "Moi")) + '</h2><p class="small">' + esc(T("🔒 سجّل دخول بغوغل (ببلاش) تا تنحفظ نقاطك وتطلع بالليفل، وتلعب بالبطولة مع صفّك.", "🔒 Connecte-toi avec Google (gratuit) pour garder tes points, monter de niveau et jouer au tournoi avec ta classe.")) + '</p><p><a class="btn pri" href="friends.html">' + esc(T("👤 سجّل دخول", "👤 Se connecter")) + "</a></p>";
      return;
    }
    var g = N.progress ? N.progress(me.points | 0) : { level: 1, points: me.points | 0, pct: 0, left: 0 };
    var pst = w.NursinPro && w.NursinPro.status ? w.NursinPro.status() : null;
    var isAdm = pst && pst.mode === "admin", isPr = pst && (pst.mode === "admin" || pst.mode === "pro");
    var avRaw = N.avatar ? N.avatar(N.myPhoto ? N.myPhoto() : me.photo, me.name, "av meav") : "";
    var avBox = isPr
      ? '<span style="position:relative;display:inline-flex;flex-direction:column;align-items:center;flex-shrink:0"><span style="border-radius:50%;padding:2.5px;background:linear-gradient(135deg,#0f766e,#f59e0b);box-shadow:0 0 12px rgba(245,158,11,.45);display:inline-flex">' + avRaw + '</span><button type="button" data-proopen style="margin-top:-10px;z-index:2;padding:2px 8px;border-radius:999px;border:1.5px solid var(--card,#fff);background:' + (isAdm ? 'linear-gradient(135deg,#0f766e,#f59e0b)' : 'linear-gradient(135deg,#f59e0b,#d97706)') + ';color:#fff;font:inherit;font-size:10px;font-weight:900;cursor:pointer;white-space:nowrap">' + (isAdm ? '👑 أدمن · PRO' : '⭐ PRO') + '</button></span>'
      : avRaw;
    el.innerHTML = '<div class="meh">' + avBox + '<div><h2 dir="auto">' + esc((w.NursinName && w.NursinName.current().name) || me.name || T("أنا", "Moi")) + '</h2><p class="small"><b>Lv ' + g.level + "</b> · " + esc(T(g.points + " نقطة", g.points + " points")) + (g.left ? " · " + esc(T("باقي " + g.left + " للّيفل الجاي", "encore " + g.left + " pour le niveau suivant")) : "") + "</p>" +
      '<i class="lvbar mebar"><i style="width:' + (g.pct | 0) + '%"></i></i></div></div><p><a class="btn" href="friends.html">' + esc(T("🏆 الليفل والترتيب", "🏆 Niveau et classement")) + '</a> <a class="btn" href="index.html#duel">' + esc(T("🎁 جوائز البطولة", "🎁 Prix du tournoi")) + '</a> <a class="btn" href="index.html#avatar">' + esc(T("🧑‍⚕️ غيّر صورتك", "🧑‍⚕️ Changer d'avatar")) + '</a> <a class="btn" href="me.html#ui-name" data-nm-open>' + esc(T("✏️ غيّر اسمك", "✏️ Changer ton nom")) + "</a></p>";
  }
  function push() {
    var el = d.getElementById("mepush"), G = w.NursinGoals; if (!el) return;
    if (!signed() || !G || !G.pushHtml) { el.innerHTML = '<h2>' + esc(T("🔔 إشعارات الأستاذ عثمان", "🔔 Notifications du Professeur Osman")) + '</h2><p class="small">' + esc(T("🔒 بدّها حساب. سجّل دخول وبيصير عثمان يذكّرك إيمتى لازم تدرس.", "🔒 Il faut un compte. Connecte-toi et Osman te rappellera quand étudier.")) + "</p>"; return; }
    el.innerHTML = '<h2>' + esc(T("🔔 إشعارات الأستاذ عثمان", "🔔 Notifications du Professeur Osman")) + "</h2>" + G.pushHtml();
  }
  function owner() { var A = w.NursinFB, u = A && A.user; return !!(u && u.email === OWNER && u.emailVerified); }
  function settings() {
    var el = d.getElementById("meset"); if (!el) return;
    var P = w.NursinPWA, r = function (href, e, n, s) { return '<a class="gi" href="' + href + '"><span class="gie" aria-hidden="true">' + e + '</span><span class="git"><b>' + esc(n) + "</b>" + (s ? "<small>" + esc(s) + "</small>" : "") + "</span></a>"; };
    var b = function (attr, e, n, s) { return '<button class="gi" type="button" ' + attr + '><span class="gie" aria-hidden="true">' + e + '</span><span class="git"><b>' + esc(n) + "</b>" + (s ? "<small>" + esc(s) + "</small>" : "") + "</span></button>"; };
    var nm = w.NursinName ? w.NursinName.current() : { name: "" };            // ✏️ «غيّر اسمك» (assets/name.js) — signed out: a name for this device only
    var h = b("data-nm-open", "✏️", T("غيّر اسمك", "Changer ton nom"), nm.name ? nm.name : T("الاسم يلي بيبيّن بالترحيب وعند أصحابك", "Le nom affiché dans l'accueil et chez tes amis")) +
      b("data-me-av", "🧑‍⚕️", T("صورتي", "Mon avatar"), T("صورة من عندك أو شخصية كرتونية", "Ta photo ou un personnage")) +
      b("data-theme-open", "🎨", T("المظهر", "Apparence"), T("كلاسيك، ليلي، وردي…", "Classique, nuit, rose…")) +
      b("data-me-lang", "🌐", T("لغة الدراسة", "Langue d'étude"), T("اضغط لتبديلها: فرنسي وعربي ↔ فرنسي بس", "Touche pour basculer : français+arabe ↔ français seulement")) +
      r("friends.html#fpush", "📳", T("إشعارات هالجهاز", "Notifications de cet appareil"), T("رسائل أصحابك + الدروس الجديدة", "Messages de tes amis + nouvelles leçons")) +
      b("data-me-howto", "❓", T("كيف بستعمل", "Comment ça marche"), T("رجّع شرح الجولة من الأوّل", "Revoir la visite guidée")) +
      b("data-me-wn", "🆕", T("شو الجديد", "Nouveautés"), T("آخر الإضافات والتحديثات بالموقع", "Les dernières nouveautés du site")) +
      r("level.html", "🎯", T("تقدّمك", "Ta progression"), T("مستواك، خريطة حفظك، ونقاط ضعفك", "Ton niveau, ta mémoire et tes points faibles")) +
      r("notes.html", "📒", T("ملاحظاتي", "Mes notes"), T("كل ملاحظاتك مرتّبة حسب المادة والدرس", "Toutes tes notes, rangées par matière et leçon")) +
      r("highlights.html", "🖍️", T("تعليماتي", "Mes surlignages"), T("كل يلي علّمتو بالقلم بالدروس، مرتّب حسب المادة واللون", "Tout ce que tu as surligné dans les leçons, par matière et couleur")) +
      r("suggest.html", "🛠️", T("شو بدك نضيف أو نعدّل؟", "Une idée pour le site ?"), T("اقترح إضافة أو تعديل، أو خبّرنا عن مشكلة", "Propose un ajout, une modification, ou signale un problème"));
    if (P && P.installable && P.installable()) h += b("data-me-inst", "📲", T("حمّل التطبيق", "Installer l'appli"), T("Nursin متل التطبيق عالتلفون", "Nursin comme une appli sur ton téléphone"));
    h += r("about.html", "ℹ️", T("من نحن", "À propos"), "") + r("privacy.html", "🔒", T("سياسة الخصوصية", "Confidentialité"), "") + r("credits.html", "📚", T("المصادر والتراخيص", "Sources et licences"), "");
    if (owner()) h += r("admin.html", "⚙️", T("لوحة الأدمن", "Administration"), "");
    el.innerHTML = h;
    if (el && el.id === "meset") el.innerHTML += '<details class="qcard" style="margin-top:10px"><summary>🎓 ' + T("دورات LT — أسئلة + حلول", "Cours LT — questions + corrigés") + '</summary><nav class="gil">' + [["lt-course.html","🎓",T("كل دورات LT (أسئلة + حلول)","Tous les cours LT")],["lt-course-med.html","🩺",T("دورة LT: الطبية","LT : Médical")],["lt-course-surg.html","🔪",T("دورة LT: الجراحة","LT : Chirurgie")],["lt-course-rea.html","🚑",T("دورة LT: الإنعاش","LT : Réanimation")],["lt-course-comm.html","🏘️",T("دورة LT: صحة المجتمع","LT : Santé comm.")],["lt-course-mgmt.html","🏢",T("دورة LT: الإدارة","LT : Gestion")],["lt-course-law.html","⚖️",T("دورة LT: القانون","LT : Législation")],["lt-course-geri.html","👴",T("دورة LT: الشيخوخة","LT : Gériatrie")],["lt-course-psych.html","🧠",T("دورة LT: النفسية","LT : Santé mentale")],["lt-course-2021.html","📜",T("دورة LT 2021 الرسمية","LT 2021 officiel")]].map(function (x) { return r(x[0], x[1], x[2], ""); }).join("") + r("glossary.html", "📖", T("قاموس المصطلحات", "Glossaire"), T("فرنسي ↔ عربي مع اللفظ الصوتي", "Français ↔ arabe avec audio")) + '</nav></details>';
  }
  d.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : e.target.parentElement;
    if (t.closest("#mepush .gopsw")) { e.preventDefault(); if (w.NursinGoals && w.NursinGoals.toggle) w.NursinGoals.toggle(); return; }
    if (t.closest("[data-me-lang]")) { var U = w.NursinUI; if (U && U.act) U.act("lang"); else if (w.Lang && w.Lang.set) w.Lang.set(FR() ? "ar" : "fr"); return; }
    if (t.closest("[data-me-av]")) { e.preventDefault(); var UA = w.NursinUI; if (UA && UA.act) UA.act("avatar", t.closest(".gi")); else location.href = "index.html#avatar"; return; }
    if (t.closest("[data-me-howto]")) { e.preventDefault(); var UH = w.NursinUI; if (UH && UH.act) UH.act("howto"); else location.href = "index.html#tour"; return; }
    if (t.closest("[data-me-wn]")) { e.preventDefault(); var UW = w.NursinUI; if (UW && UW.act) UW.act("whatsnew"); return; }
    if (t.closest("[data-me-inst]")) { var P = w.NursinPWA; if (P && P.install) P.install(); else if (w.NursinNav) w.NursinNav.open("more"); }
  });
  function all() { card(); push(); settings(); }
  ["nursin:auth", "nursin:gate", "nursin:me", "nursin:gpush", "nursin:name"].forEach(function (ev) { d.addEventListener(ev, function () { setTimeout(all, 30); }); });
  w.NursinMe = { draw: all };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", all); else all();
  setTimeout(all, 1500);
})(window, document);
