/* 🎓 «شرح معمّق» (Abdullah, Dec 22 2026): a dedicated page where the student picks a lesson and
   one of the site's three professors (أ. إيفي، أ. عصام، أ. عثمان) and asks for a deep explanation.
   Same AI endpoint as the tutor, with a per-teacher persona + the chosen lesson in the context.
   Opens from any lesson page (?s=subject or ?u=subject:lesson) or from the lesson's 3-station hub. */
(function (w, d) {
  "use strict";
  var root = d.getElementById("dpapp");
  if (!root) return;
  var API = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";
  var TEACHERS = [
    { id: "evy", name: "أ. إيفي", av: "assets/avatars/a02.webp", color: "#0d9488", role: "تبسيط الفكرة بعمق وحِيَل الحفظ",
      style: "أنتِ المس إيفي، أستاذة تمريض لطيفة وبتشرحي بعمق وبتبسيط: تشبيهات من الحياة، حِيَل حفظ، وخطوات مرتّبة.",
      chips: [["🧠 اشرحيلي هالدرس بتعمّق", "deep"], ["✨ بسّطيلي الفكرة بتشبيه", "simplify"], ["🩺 مثال سريري من المستشفى", "case"], ["🎯 اسأليني سؤال على الدرس", "quiz"]] },
    { id: "issam", name: "أ. عصام", av: "assets/avatars/a01.webp", color: "#059669", role: "ممرض الطوارئ والمستشفى",
      style: "أنت الأستاذ عصام، ممرض طوارئ خبير: تركيز على البروتوكول، أول إجراء، والأمان السريري، بأمثلة واقعية.",
      chips: [["🏥 البروتوكول الكامل لحالة من الدرس", "deep"], ["🚑 سيناريو طوارئ على هالدرس", "case"], ["🩺 شو أول إجراء لازم نعمله؟", "simplify"], ["🎯 اختبرني بسؤال", "quiz"]] },
    { id: "osman", name: "أ. عثمان", av: "assets/avatars/a04.webp", color: "#0284c7", role: "خبير الـ LT والأساس العلمي",
      style: "أنت الأستاذ عثمان، خبير الـ LT والأساس العلمي: تفسير فيزيولوجي دقيق، فروقات بتمتحن، وفخاخ LT.",
      chips: [["📘 شرح علمي شامل للدرس", "deep"], ["⚠️ شو فخاخ الـ LT بها الدرس؟", "trap"], ["✨ لخّصلي الفكرة بسطرين", "simplify"], ["🎯 سؤال LT على الدرس", "quiz"]] }
  ];
  var KEEP = 10;
  var teacher = TEACHERS[2], subj = "", lesson = null, msgs = [], busy = false;

  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function NL() { return w.NLESSONS || {}; }
  function subjects() { return NL().subjects || {}; }
  function lessonsOf(k) {
    return (NL().list || []).filter(function (x) { return x && x.s === k; });
  }
  function lessonName(x) { return x.n || x.t || x.l || ""; }
  function lessonId(x) { return x.s + ":" + (x.l || x.t); }
  function subjectName(k) { var s = subjects()[k] || {}; return s.ar || k; }
  function subjectEmoji(k) { var s = subjects()[k] || {}; return s.e || "📘"; }
  function lessonHref(x) { return x.href || (subjects()[x.s] && subjects()[x.s].page) || (x.s + ".html"); }

  function pick(sel) {
    var S = subjects(), keys = Object.keys(S), i, u = "";
    if (sel === true) {
      /* read ?u= / ?s= once */
      u = String(location.search || "");
      var mu = /[?&]u=([^&#]+)/.exec(u), ms = /[?&]s=([^&#]+)/.exec(u);
      if (mu) sel = decodeURIComponent(mu[1]);
      else if (ms) sel = decodeURIComponent(ms[1]) + ":";
      else sel = "";
    }
    if (typeof sel !== "string" || !sel) sel = keys[0] || "";
    if (sel.indexOf(":") >= 0) {
      var p = sel.split(":");
      subj = S[p[0]] ? p[0] : (keys[0] || "");
      var ls = lessonsOf(subj);
      for (i = 0; i < ls.length; i++) if (String(ls[i].l || ls[i].t) === p[1]) { lesson = ls[i]; break; }
      if (!lesson) lesson = ls[0] || null;
    } else {
      subj = S[sel] ? sel : (keys[0] || "");
      lesson = lessonsOf(subj)[0] || null;
    }
  }

  function css() {
    if (d.getElementById("dpcss")) return;
    var s = d.createElement("style"); s.id = "dpcss";
    s.textContent =
      ".dpw{max-width:700px;margin:0 auto;display:flex;flex-direction:column;gap:10px}" +
      ".dpxlink{display:flex;align-items:center;gap:6px;background:#fff;border:1px solid rgba(15,118,110,.16);border-radius:13px;padding:8px 11px;font-size:12px;font-weight:800;color:#115e59;text-decoration:none}" +
      ".dptabs{display:flex;gap:6px}" +
      ".dptab{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;font-family:inherit;font-size:12.5px;font-weight:800;border:1px solid rgba(15,118,110,.18);background:#fff;color:#115e59;border-radius:13px;padding:8px 6px;cursor:pointer}" +
      ".dptab img{width:22px;height:22px;border-radius:50%;object-fit:cover}" +
      ".dptab.on{background:linear-gradient(150deg,#0f766e,#115e59);color:#fff;border-color:transparent}" +
      ".dppick{background:#fff;border:1px solid rgba(15,118,110,.16);border-radius:16px;padding:10px 11px}" +
      ".dppick .ph{font-size:11px;font-weight:800;color:#64748b;margin:0 0 6px;display:flex;align-items:center;gap:5px}" +
      ".dprow{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}" +
      ".dprow::-webkit-scrollbar{display:none}" +
      ".dpc{flex:0 0 auto;font-family:inherit;font-size:11.5px;font-weight:700;border:1px solid rgba(15,118,110,.18);background:#f8fdfb;color:#0f172a;border-radius:999px;padding:5px 10px;cursor:pointer;white-space:nowrap}" +
      ".dpc.on{background:#dcf5ef;border-color:#0f766e;color:#115e59}" +
      ".dpchips{display:flex;flex-wrap:wrap;gap:6px}" +
      ".dpchip{font-family:inherit;font-size:11.5px;font-weight:700;border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:999px;padding:5px 10px;cursor:pointer}" +
      ".dplog{background:#fff;border:1px solid rgba(15,118,110,.16);border-radius:18px;padding:11px;min-height:160px;max-height:38vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px}" +
      ".dpm{max-width:92%;font-size:13px;line-height:1.7;border-radius:14px;padding:8px 11px;white-space:pre-wrap;word-break:break-word}" +
      ".dpm.u{align-self:flex-start;background:#0f766e;color:#fff;border-end-start-radius:4px}" +
      ".dpm.a{align-self:flex-end;background:#f1f8f6;border:1px solid rgba(15,118,110,.12);border-start-end-radius:4px}" +
      ".dpm.a.err{background:#fef2f2;border-color:#fecaca;color:#991b1b}" +
      ".dpm .who{display:block;font-size:10px;font-weight:800;opacity:.75;margin-bottom:2px}" +
      ".dpm.typ{color:#64748b;font-style:italic}" +
      ".dpform{display:flex;gap:6px}" +
      ".dpinp{flex:1;min-width:0;border:1px solid rgba(15,118,110,.25);border-radius:13px;padding:11px;font-family:inherit;font-size:13px;background:#fff}" +
      ".dpsend{border:0;border-radius:13px;background:linear-gradient(150deg,#0f766e,#115e59);color:#fff;font-family:inherit;font-weight:800;font-size:13px;padding:0 16px;cursor:pointer}" +
      ".dpsend:disabled{opacity:.45}" +
      ".dpmeta{display:flex;align-items:center;gap:7px;font-size:11px;color:#64748b;font-weight:700}" +
      ".dpmeta a{margin-inline-start:auto;color:#0f766e;font-weight:800;text-decoration:none}";
    (d.head || d.documentElement).appendChild(s);
  }

  function shell() {
    css();
    root.innerHTML = '<div class="dpw">' +
      '<div class="dptabs" id="dptabs"></div>' +
      '<a class="dpxlink" href="comics.html">🎨 أو شوف الدرس ككوميكس ‹</a>' +
      '<div class="dppick"><p class="ph">📚 المادة</p><div class="dprow" id="dpsubs"></div>' +
        '<p class="ph" style="margin-top:8px">📖 الدرس</p><div class="dprow" id="dples"></div></div>' +
      '<div class="dpmeta"><span id="dpwho"></span><a id="dplink" href="#" hidden>افتح الدرس ‹</a></div>' +
      '<div class="dpchips" id="dpchips"></div>' +
      '<div class="dplog" id="dplog" aria-live="polite"></div>' +
      '<form class="dpform" id="dpform"><input class="dpinp" id="dpinp" placeholder="' + esc(T("اكتب سؤالك على الدرس…", "Écris ta question…")) + '" autocomplete="off"><button class="dpsend" type="submit" id="dpsend">' + esc(T("اسأل", "Envoyer")) + '</button></form>' +
      "</div>";
    d.getElementById("dptabs").onclick = function (e) {
      var b = e.target.closest && e.target.closest("[data-t]");
      if (!b) return;
      teacher = TEACHERS.filter(function (x) { return x.id === b.getAttribute("data-t"); })[0] || teacher;
      reset();
    };
    d.getElementById("dpsubs").onclick = function (e) {
      var b = e.target.closest && e.target.closest("[data-s]");
      if (!b) return;
      pick(b.getAttribute("data-s") + ":");
      paint();
    };
    d.getElementById("dples").onclick = function (e) {
      var b = e.target.closest && e.target.closest("[data-l]");
      if (!b) return;
      var ls = lessonsOf(subj), id = b.getAttribute("data-l");
      for (var i = 0; i < ls.length; i++) if (String(ls[i].l || ls[i].t) === id) lesson = ls[i];
      reset();
    };
    d.getElementById("dpchips").onclick = function (e) {
      var b = e.target.closest && e.target.closest("[data-q]");
      if (b) send(b.getAttribute("data-q"));
    };
    d.getElementById("dpform").onsubmit = function (e) {
      e.preventDefault();
      var inp = d.getElementById("dpinp");
      var v = inp ? inp.value.trim() : "";
      if (!v) return;
      inp.value = "";
      send(v);
    };
  }

  function paint() {
    var tt = d.getElementById("dptabs");
    if (tt) tt.innerHTML = TEACHERS.map(function (t) {
      return '<button type="button" class="dptab' + (t === teacher ? " on" : "") + '" data-t="' + t.id + '"><img src="' + t.av + '" alt="">' + esc(t.name) + "</button>";
    }).join("");
    var subs = d.getElementById("dpsubs"), S = subjects();
    if (subs) subs.innerHTML = Object.keys(S).map(function (k) {
      return '<button type="button" class="dpc' + (k === subj ? " on" : "") + '" data-s="' + esc(k) + '">' + esc((S[k].e || "📘") + " " + (S[k].ar || k)) + "</button>";
    }).join("");
    var les = d.getElementById("dples"), ls = lessonsOf(subj);
    if (les) les.innerHTML = ls.length ? ls.map(function (x) {
      var id = String(x.l || x.t);
      return '<button type="button" class="dpc' + (lesson === x ? " on" : "") + '" data-l="' + esc(id) + '">' + esc(lessonName(x)) + "</button>";
    }).join("") : '<span class="small">ما في دروس بهالمادة لسا.</span>';
    var chips = d.getElementById("dpchips");
    if (chips) chips.innerHTML = teacher.chips.map(function (c) { return '<button type="button" class="dpchip" data-q="' + esc(c[0]) + '">' + esc(c[0]) + "</button>"; }).join("");
    var who = d.getElementById("dpwho");
    if (who) who.textContent = "🎓 " + teacher.name + " · " + teacher.role + (lesson ? " · " + lessonName(lesson) : "");
    var lk = d.getElementById("dplink");
    if (lk) { if (lesson) { lk.href = lessonHref(lesson); lk.hidden = false; } else lk.hidden = true; }
    paintLog();
  }

  function paintLog() {
    var lg = d.getElementById("dplog");
    if (!lg) return;
    lg.innerHTML = msgs.map(function (m) {
      var who = m.role === "user" ? T("أنت", "Toi") : teacher.name;
      return '<div class="dpm ' + (m.role === "user" ? "u" : "a") + (m.err ? " err" : "") + (m.typ ? " typ" : "") + '"><span class="who">' + esc(who) + "</span>" + esc(m.text) + "</div>";
    }).join("");
    lg.scrollTop = lg.scrollHeight;
  }

  function welcome() {
    var t = lesson ? lessonName(lesson) : T("درس", "leçon");
    return T("أهلاً! أنا " + teacher.name + ". اسألني عن «" + t + "» — شرح معمّق، مثال سريري، أو فخاخ امتحان، وكل شي بجاوبك عليه.",
      "Salut ! Moi c'est " + teacher.name + ". Pose ta question sur « " + t + " » : explication, cas clinique ou pièges d'examen.");
  }
  function reset() {
    msgs = [{ role: "assistant", text: welcome() }];
    paint();
  }

  function context() {
    return teacher.style + " " +
      "الطالب عم يدرس الدرس: «" + (lesson ? lessonName(lesson) : "") + "» من مادة «" + subjectName(subj) + "» بموقع nursin.store (معهد تمريض بلبنان، برنامج LT). " +
      "هيدا وضع «شرح معمّق»: اشرح بعمق بس بخطوات واضحة، بالأمثلة السريرية، ولفظي المصطلحات الفرنسية متل ما بتنقال بالعربي. " +
      "جاوب بلبناني بسيط، خلّي الجواب مرتّب ومختصر (١٥٠ كلمة كحد أقصى إلا إذا طلب الطالب تفصيل أكتر)، واسأل سؤال متابعة واحد بالآخر.";
  }

  function send(text) {
    if (busy || !text) return;
    text = String(text).slice(0, 500);
    busy = true;
    msgs.push({ role: "user", text: text });
    msgs.push({ role: "assistant", text: "…", typ: true });
    paintLog();
    var sd = d.getElementById("dpsend"); if (sd) sd.disabled = true;
    var sent = msgs.filter(function (m) { return !m.typ; }).slice(-KEEP).map(function (m) { return { role: m.role, text: m.text }; });
    NursinAIFetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: sent, context: context() }) })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (j) {
        var t = String((j && j.text) || "").trim();
        if (!t || t.indexOf("صار في مشكلة") === 0) throw new Error("busy");
        msgs[msgs.length - 1] = { role: "assistant", text: t };
      })
      .catch(function () {
        msgs[msgs.length - 1] = { role: "assistant", text: T("ما وصلني جواب هالمرة، جرّب كمان مرة 🙏", "Pas de réponse cette fois, réessaie 🙏"), err: true };
      })
      .then(function () {
        busy = false;
        var sd2 = d.getElementById("dpsend"); if (sd2) sd2.disabled = false;
        paintLog();
      });
  }

  shell();
  pick(true);
  reset();
})(window, document);
