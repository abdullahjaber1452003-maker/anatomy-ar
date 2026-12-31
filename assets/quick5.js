/* ⚡ «5 دقايق» (Dec 31 2026): a daily review of 5–6 lessons, not a quiz any more.
   ① It shows a random list of 5–6 lessons: «🔁 بدها مراجعة» or «✅ متذكرها» for each.
   ② Lessons marked «بدها مراجعة» open a study page: the lesson's points (from assets/discuss-data.js,
      loaded lazily) + a link to the full lesson.
   ③ «✍️ اختبر حالي» asks questions from those lessons only; every answer is verified by the server
      (Nursin.checkAnswer) and saved to weak points / spaced repetition as before.
   A lesson marked «بدها مراجعة» comes back tomorrow (or 3 days later when the self-test was all right);
   «متذكرها» comes back after 7 days. The list is fixed per day (seeded by the day, so it is random each day).
   Saved per browser in localStorage nursin_quick5_v1 { day, x, ids, items: { lessonId: { s, d, due } } }. */
(function (w, d) {
  "use strict";
  if (w.NQuick5) return;

  var css = "#nq5btn{position:fixed;left:12px;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:9900;background:linear-gradient(135deg,#0f766e,#0d9488);color:#fff;border:0;border-radius:999px;padding:8px 12px;font-family:inherit;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 8px 20px -6px rgba(15,118,110,.6);cursor:pointer}#nq5btn[hidden]{display:none!important}" +
    "#nq5ov{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483400;background:rgba(6,24,24,.82);display:flex;align-items:center;justify-content:center;padding:12px;font-family:inherit}" +
    "#nq5ov[hidden]{display:none!important}" +
    "#nq5card{width:min(460px,100%);max-height:88vh;max-height:88dvh;overflow:auto;-webkit-overflow-scrolling:touch;background:#0f2e2d;color:#f0fdfa;border:1px solid rgba(153,246,228,.3);border-radius:20px;padding:16px;box-shadow:0 20px 50px -15px rgba(0,0,0,.65);direction:rtl;text-align:right;box-sizing:border-box}" +
    "#nq5card *{box-sizing:border-box}" +
    "#nq5hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}" +
    "#nq5hdr strong{font-size:15px}" +
    ".nq5top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;font-size:12px;color:#99f6e4}" +
    ".nq5prog{height:5px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:12px}" +
    ".nq5prog i{display:block;height:100%;background:linear-gradient(90deg,#2dd4bf,#10b981);border-radius:99px;width:0;transition:width .2s}" +
    ".nq5row2{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:13px;padding:10px 11px;margin-bottom:9px}" +
    ".nq5row2.rev{border-color:rgba(245,158,11,.55);background:rgba(245,158,11,.10)}" +
    ".nq5row2.ok{border-color:rgba(16,185,129,.45);background:rgba(16,185,129,.09)}" +
    ".nq5row2 .nq5subj{display:inline-block;font-size:11px;font-weight:700;color:#99f6e4;margin-bottom:3px}" +
    ".nq5row2 b{display:block;font-size:14px;line-height:1.5;overflow-wrap:anywhere}" +
    ".nq5two{display:flex;gap:7px;margin-top:9px}" +
    ".nq5two button{flex:1;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#f0fdfa;border-radius:10px;padding:8px 6px;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer;line-height:1.3}" +
    ".nq5two button:active{transform:scale(.98)}" +
    ".nq5two button.on[data-nq5pick=\"rev\"]{background:rgba(245,158,11,.3);border-color:#f59e0b;color:#fde68a}" +
    ".nq5two button.on[data-nq5pick=\"ok\"]{background:rgba(16,185,129,.28);border-color:#10b981;color:#a7f3d0}" +
    ".nq5les{background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.13);border-radius:13px;padding:11px 12px;margin-bottom:10px}" +
    ".nq5lh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:2px}" +
    ".nq5lh .nq5subj{font-size:11px;font-weight:700;color:#99f6e4}" +
    "#nq5card .nq5open{font-size:11.5px;font-weight:700;color:#5eead4;text-decoration:none;white-space:nowrap}" +
    "#nq5card .nq5les h4{margin:0 0 6px;font-size:14px;line-height:1.5;color:#f0fdfa}" +
    ".nq5ul{margin:4px 0 6px;padding-inline-start:18px;font-size:12px;line-height:1.65;color:#ccfbf1}" +
    ".nq5pt{font-size:12.5px;line-height:1.7;color:#e6fffb;margin:5px 0;overflow-wrap:anywhere}" +
    ".nq5tp{display:inline-block;font-size:11px;font-weight:700;color:#99f6e4;background:rgba(45,212,191,.12);border:1px solid rgba(153,246,228,.25);border-radius:999px;padding:3px 9px;margin-bottom:8px}" +
    ".nq5q{font-size:15px;font-weight:800;line-height:1.65;margin:0 0 12px}" +
    ".nq5opt{display:block;width:100%;text-align:right;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);color:#f0fdfa;border-radius:12px;padding:10px 12px;margin-bottom:8px;font-family:inherit;font-size:13.5px;font-weight:600;line-height:1.55;cursor:pointer}" +
    ".nq5opt:disabled{cursor:default}" +
    ".nq5opt.ok{background:rgba(16,185,129,.25);border-color:#10b981}" +
    ".nq5opt.bad{background:rgba(239,68,68,.25);border-color:#ef4444}" +
    ".nq5opt.dim{opacity:.55}" +
    ".nq5fb{border-radius:12px;padding:10px 12px;margin-top:4px;font-size:13px;line-height:1.65;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06)}" +
    ".nq5fb.good{border-color:rgba(16,185,129,.55);background:rgba(16,185,129,.14)}" +
    ".nq5fb.bad{border-color:rgba(239,68,68,.55);background:rgba(239,68,68,.14)}" +
    ".nq5fb b{display:block;margin-bottom:3px}" +
    ".nq5fb small{display:block;color:#cbd5e1;margin-top:4px}" +
    ".nq5act{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}" +
    ".nq5b{flex:1;min-width:110px;border:0;border-radius:11px;padding:10px 12px;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer;background:rgba(255,255,255,.14);color:#f0fdfa}" +
    ".nq5b.pri{background:linear-gradient(135deg,#0f766e,#10b981);color:#fff}" +
    ".nq5b[disabled]{opacity:.45;cursor:default}" +
    ".nq5sumh{font-size:16px;font-weight:800;margin:4px 0 10px}" +
    ".nq5row{display:flex;align-items:flex-start;gap:8px;padding:9px 10px;border-radius:11px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);margin-bottom:7px;font-size:12.5px;line-height:1.55}" +
    ".nq5row .nq5tag{flex:0 0 auto;font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px;white-space:nowrap}" +
    ".nq5row.ok .nq5tag{background:rgba(16,185,129,.25);color:#6ee7b7;border:1px solid rgba(16,185,129,.5)}" +
    ".nq5row.no .nq5tag{background:rgba(239,68,68,.25);color:#fca5a5;border:1px solid rgba(239,68,68,.5)}" +
    ".nq5row .nq5tx{flex:1;min-width:0;overflow-wrap:anywhere}" +
    ".nq5note{font-size:12px;color:#a7f3d0;line-height:1.6;margin:6px 0 0}" +
    ".nq5err{background:rgba(239,68,68,.16);border:1px solid rgba(239,68,68,.5);border-radius:10px;padding:8px 10px;font-size:12.5px;font-weight:700;margin-top:8px}";

  var LS = "nursin_quick5_v1";
  var ov = null, btn = null, S = null, ndBusy = false;

  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function topicOf(q) { var T0 = w.QTOP || {}; return T0[q.t] || q.t || ""; }
  function clip(s, n) { s = String(s || "").trim(); if (s.length <= n) return s; var c = s.slice(0, n), p = Math.max(c.lastIndexOf("."), c.lastIndexOf("؟"), c.lastIndexOf("!"), c.lastIndexOf("،")); return (p > n * 0.5 ? c.slice(0, p + 1) : c.replace(/\s+\S*$/, "")) + " …"; }
  function validQ(q) { return !!(q && q.id && q.q && q.o && q.o.length >= 2); }

  function today() {
    var N = w.Nursin; if (N && N.dayKey) try { return N.dayKey(); } catch (e) {}
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    catch (e) { return new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10); }
  }
  function addDays(day, n) { var t = new Date(day + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function seedRng(s) {
    var h = 2166136261; s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return function () { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h ^= h >>> 13; h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0; return (h >>> 0) / 4294967296; };
  }
  function shuffleSeeded(a, rnd) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------------- the store ---------------- */
  function load() {
    var x = null; try { x = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
    if (!x || typeof x !== "object") x = {};
    if (!x.items || typeof x.items !== "object") x.items = {};
    if (typeof x.day !== "string") x.day = "";
    if (!Array.isArray(x.ids)) x.ids = [];
    return x;
  }
  function save(x) { try { localStorage.setItem(LS, JSON.stringify(x)); } catch (e) {} }
  function stateOf(st, id, day) { var it = st.items[id]; return it && it.d === day ? it.s : ""; }

  /* ---------------- the lesson list (from NLESSONS, only lessons that have questions) ---------------- */
  var EMO = { law: "⚖️", mgmt: "📋", quality: "🏅", pharma: "💊", rea: "🚑", prev: "🛡️", hemato: "🩸", endo: "🩺" };
  function catalog() {
    var out = [], seen = {}, L = (w.NLESSONS && w.NLESSONS.list) || [], Q = w.QUIZ || [], subjAll = (w.NLESSONS && w.NLESSONS.subjects) || {}, i;
    var qc = {};
    for (i = 0; i < Q.length; i++) { var q = Q[i]; if (!validQ(q)) continue; var k = q.t + "|" + (q.l || ""); qc[k] = 1; }
    for (i = 0; i < L.length; i++) {
      var les = L[i]; if (!les || !les.s || !les.t || !les.n) continue;
      var id = les.s + ":" + (les.l || les.t); if (seen[id]) continue;
      var key = les.t + "|" + (les.l || "");
      if (!qc[key]) continue;
      seen[id] = 1;
      var subj = subjAll[les.s] || {};
      out.push({
        id: id, s: les.s, t: les.t, l: les.l || "", n: les.n,
        href: les.href || ((subj.page || "index.html") + (les.t ? "#" + les.t : "")),
        e: subj.e || EMO[les.s] || "📖",
        subj: (FR() && subj.fr) ? subj.fr : (subj.ar || les.s)
      });
    }
    return out;
  }

  function ensureList(st, day) {
    if (st.day === day && st.ids.length) return st.ids;
    var cat = catalog(), rnd = seedRng("quick5:" + day + (st.x ? ":" + st.x : "")), due = [], pool = [], i;
    cat.forEach(function (l) {
      var it = st.items[l.id];
      if (it && it.due && it.due <= day) due.push(l.id);
      else if (!it || !it.due) pool.push(l.id);
    });
    var n = 5 + (rnd() < 0.5 ? 1 : 0), ids = [];
    shuffleSeeded(due, rnd);
    for (i = 0; i < due.length && ids.length < n; i++) ids.push(due[i]);
    shuffleSeeded(pool, rnd);
    for (i = 0; i < pool.length && ids.length < n; i++) ids.push(pool[i]);
    if (!ids.length) { // every lesson is scheduled later: bring the soonest due ones forward
      var soon = "";
      cat.forEach(function (l) { var it = st.items[l.id]; if (it && it.due && (!soon || it.due < soon)) soon = it.due; });
      var up = cat.filter(function (l) { return st.items[l.id] && st.items[l.id].due === soon; }).map(function (l) { return l.id; });
      shuffleSeeded(up, rnd);
      ids = up.slice(0, n);
    }
    st.day = day; st.ids = ids;
    save(st);
    return ids;
  }

  /* ---------------- shell ---------------- */
  function build() {
    if (d.getElementById("nq5ov")) { ov = d.getElementById("nq5ov"); btn = d.getElementById("nq5btn"); return; }
    var st = d.createElement("style");
    st.textContent = css;
    (d.head || d.documentElement).appendChild(st);

    btn = d.createElement("button");
    btn.id = "nq5btn";
    btn.type = "button";
    btn.textContent = T("⚡ 5 دقايق", "⚡ 5 min");
    btn.setAttribute("aria-haspopup", "dialog");
    btn.onclick = open;
    d.body.appendChild(btn);
    ov = d.createElement("div");
    ov.id = "nq5ov";
    ov.hidden = true;
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", T("مراجعة سريعة 5 دقائق", "Révision éclair 5 minutes"));
    ov.innerHTML = '<div id="nq5card"><div id="nq5hdr"><strong>⚡ ' + T("مراجعة سريعة (5 دقائق)", "Révision éclair (5 min)") + '</strong><button type="button" class="nq5b" id="nq5x" style="flex:0 0 auto;min-width:0;padding:5px 10px" aria-label="' + T("إغلاق", "Fermer") + '">✕</button></div><div id="nq5body"></div></div>';
    d.body.appendChild(ov);
    d.getElementById("nq5x").onclick = close;
    d.getElementById("nq5body").addEventListener("click", onBodyClick);

    var sync = function () { btn.hidden = !!d.querySelector(".obx,.trov,.wncard,.hzsheet,.gsheet"); if (ov && !ov.hidden) btn.hidden = true; };
    sync(); setInterval(sync, 600);
  }

  function body() { return d.getElementById("nq5body"); }

  /* ---------------- ① the daily checklist ---------------- */
  function renderList() {
    var day = today(), st = load(), ids = ensureList(st, day), cat = catalog(), byId = {}, i;
    for (i = 0; i < cat.length; i++) byId[cat[i].id] = cat[i];
    ids = ids.filter(function (id) { return byId[id]; });
    S = { stage: "list", day: day, ids: ids, byId: byId, rev: [], qs: [], lq: {}, i: 0, right: 0, wrong: 0, logs: [], busy: false, res: null, done: false };
    if (!ids.length) {
      S.stage = "done";
      body().innerHTML = '<div class="nq5sumh">⚡ ' + T("مراجعة سريعة", "Révision éclair") + '</div><p class="nq5note">⚠️ ' + T("ما قدرنا نجيب دروس هلّق. جرّب بعد شوي.", "Impossible de charger les leçons. Réessaie dans un instant.") + '</p><div class="nq5act"><button type="button" class="nq5b pri" data-nq5new="1">🔄 ' + T("جرّب كمان مرّة", "Réessayer") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + '</button></div>';
      return;
    }
    var doneN = 0;
    for (i = 0; i < ids.length; i++) if (stateOf(st, ids[i], day)) doneN++;
    if (doneN === ids.length) { showStudy(); return; }
    paintList();
  }

  function paintList() {
    var st = load(), h = "", doneN = 0;
    h += '<div class="nq5top"><span>' + T("شو بدها مراجعة اليوم؟", "À revoir aujourd'hui ?") + '</span><span id="nq5cnt"></span></div>';
    h += '<div class="nq5prog"><i id="nq5bar"></i></div><div id="nq5items">';
    S.ids.forEach(function (id) {
      var l = S.byId[id], s = stateOf(st, id, S.day);
      if (s) doneN++;
      h += '<div class="nq5row2' + (s ? " " + s : "") + '" data-row="' + esc(id) + '"><span class="nq5subj">' + esc(l.e) + " " + esc(l.subj) + '</span><b>' + esc(l.n) + '</b>' +
        '<div class="nq5two">' +
        '<button type="button" data-nq5pick="rev" data-id="' + esc(id) + '" class="' + (s === "rev" ? "on" : "") + '" aria-pressed="' + (s === "rev") + '">🔁 ' + T("بدها مراجعة", "À revoir") + '</button>' +
        '<button type="button" data-nq5pick="ok" data-id="' + esc(id) + '" class="' + (s === "ok" ? "on" : "") + '" aria-pressed="' + (s === "ok") + '">✅ ' + T("متذكرها", "Je m'en souviens") + '</button>' +
        '</div></div>';
    });
    h += "</div>";
    body().innerHTML = h;
    updateProgress(doneN);
  }

  function updateProgress(n) {
    var cnt = d.getElementById("nq5cnt"), bar = d.getElementById("nq5bar"), tot = S ? S.ids.length : 0;
    if (cnt) cnt.innerHTML = '<bdi dir="ltr">' + n + " / " + tot + "</bdi>";
    if (bar) bar.style.width = (tot ? Math.round(n / tot * 100) : 0) + "%";
  }

  function pickItem(id, choice) {
    if (!S || S.stage !== "list" || !S.byId[id]) return;
    var st = load();
    if (stateOf(st, id, S.day) === choice) return;
    st.items[id] = { s: choice, d: S.day, due: addDays(S.day, choice === "rev" ? 1 : 7) };
    save(st);
    var doneN = 0;
    S.ids.forEach(function (x) { if (stateOf(st, x, S.day)) doneN++; });
    var row = body().querySelector('[data-row="' + (w.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    if (row) {
      row.className = "nq5row2 " + choice;
      var bs = row.querySelectorAll("[data-nq5pick]");
      for (var i = 0; i < bs.length; i++) {
        var on = bs[i].getAttribute("data-nq5pick") === choice;
        bs[i].className = on ? "on" : "";
        bs[i].setAttribute("aria-pressed", on ? "true" : "false");
      }
    }
    updateProgress(doneN);
    if (doneN === S.ids.length) setTimeout(function () { if (ov && !ov.hidden && S && S.stage === "list") showStudy(); }, 300);
  }

  /* ---------------- ② the study page (NDISC is loaded lazily) ---------------- */
  function loadND(cb) {
    if (w.NDISC && w.NDISC.L) { cb(); return; }
    if (ndBusy) return;
    ndBusy = true;
    var s = d.createElement("script");
    s.src = "assets/discuss-data.js?v=20261221a";
    s.async = true;
    s.setAttribute("data-nq5disc", "1");
    s.onload = function () { ndBusy = false; cb(); };
    s.onerror = function () { ndBusy = false; cb(); };
    (d.head || d.documentElement).appendChild(s);
  }

  function showStudy() {
    if (!S) return;
    var st = load(), rev = [];
    S.ids.forEach(function (id) { if (stateOf(st, id, S.day) === "rev") rev.push(id); });
    S.rev = rev;
    S.stage = "study";
    if (!rev.length) { showDoneAll(); return; }
    if (w.NDISC && w.NDISC.L) { paintStudy(); return; }
    body().innerHTML = '<p class="nq5note">⏳ ' + T("عم نجهّز الدروس…", "Préparation des leçons…") + "</p>";
    loadND(function () { if (ov && !ov.hidden && S && S.stage === "study") paintStudy(); });
  }

  function paintStudy() {
    var h = '<div class="nq5sumh">📖 ' + T("دروس بدها مراجعة (" + S.rev.length + ")", "Leçons à revoir (" + S.rev.length + ")") + "</div>";
    h += '<p class="nq5note">' + T("اقرا النقاط بسرعة، وبعدين اختبر حالك بالأسئلة.", "Lis les points, puis teste-toi.") + "</p>";
    S.rev.forEach(function (id) {
      var l = S.byId[id]; if (!l) return;
      var D = (w.NDISC && w.NDISC.L) ? w.NDISC.L[id] : null;
      h += '<div class="nq5les"><div class="nq5lh"><span class="nq5subj">' + esc(l.e) + " " + esc(l.subj) + '</span><a class="nq5open" href="' + esc(l.href) + '">' + T("افتح الدرس ↗", "Ouvrir la leçon ↗") + "</a></div><h4>" + esc(l.n) + "</h4>";
      if (D && D.b && D.b.length) {
        if (D.h && D.h.length) {
          h += '<ul class="nq5ul">';
          D.h.slice(0, 6).forEach(function (x) { h += "<li>" + esc(x) + "</li>"; });
          h += "</ul>";
        }
        var pts = [], seenP = {};
        for (var i = 0; i < D.b.length && pts.length < 2; i++) {
          var tx = String(D.b[i][1] || "").trim();
          if (tx && !seenP[tx]) { seenP[tx] = 1; pts.push(clip(tx, 320)); }
        }
        pts.forEach(function (x) { h += '<p class="nq5pt">' + esc(x) + "</p>"; });
      } else {
        h += '<p class="nq5pt">' + T("افتح الدرس الكامل لتشوف الشرح — الأسئلة من نفس الدرس.", "Ouvre la leçon pour le cours complet — les questions viennent de cette leçon.") + "</p>";
      }
      h += "</div>";
    });
    h += '<div class="nq5act"><button type="button" class="nq5b pri" data-nq5start="1">✍️ ' + T("اختبر حالي", "Teste-moi") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + "</button></div>";
    body().innerHTML = h;
  }

  function showDoneAll() {
    S.stage = "done";
    body().innerHTML = '<div class="nq5sumh">🎉 ' + T("ما في شي بدها مراجعة اليوم", "Rien à revoir aujourd'hui") + "</div>" +
      '<p class="nq5note">' + T("كل الدروس يلي طلعتلك متذكّرها 👏 بكرا بتطلع لستة جديدة.", "Tu te souviens de toutes les leçons 👏 Une nouvelle liste demain.") + "</p>" +
      '<div class="nq5act"><button type="button" class="nq5b pri" data-nq5new="1">🔄 ' + T("مراجعة جديدة", "Nouvelle liste") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + "</button></div>";
  }

  /* ---------------- ③ the self-test (questions of the marked lessons only) ---------------- */
  function startQuiz() {
    if (!S || !S.rev || !S.rev.length) { showStudy(); return; }
    var Q = w.QUIZ || [], out = [], lq = {};
    S.rev.forEach(function (id) {
      var l = S.byId[id]; if (!l) return;
      var qs = [];
      for (var i = 0; i < Q.length; i++) { var q = Q[i]; if (validQ(q) && q.t === l.t && (q.l || "") === l.l) qs.push(q); }
      shuffle(qs);
      for (var k = 0; k < qs.length && k < 2; k++) { out.push(qs[k]); lq[qs[k].id] = id; }
    });
    shuffle(out);
    out = out.slice(0, 12);
    S.stage = "quiz"; S.qs = out; S.lq = lq; S.i = 0; S.right = 0; S.wrong = 0; S.logs = []; S.busy = false; S.res = null; S.done = false;
    if (!out.length) {
      S.done = true;
      body().innerHTML = '<div class="nq5sumh">✍️ ' + T("الاختبار", "Test") + '</div><p class="nq5note">⚠️ ' + T("ما في أسئلة جاهزة لهالدروس هلّق.", "Aucune question prête pour ces leçons.") + '</p><div class="nq5act"><button type="button" class="nq5b" data-nq5study="1">🔙 ' + T("رجوع للدروس", "Retour aux leçons") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + "</button></div>";
      return;
    }
    renderQ();
  }

  function renderQ() {
    var q = S.qs[S.i], h = "";
    if (!q) { finish(); return; }
    var pct = Math.round((S.i / S.qs.length) * 100);
    h += '<div class="nq5top"><span>' + T("سؤال ", "Question ") + '<bdi dir="ltr">' + (S.i + 1) + " / " + S.qs.length + '</bdi></span><span><bdi dir="ltr">✅ ' + S.right + '</bdi> · <bdi dir="ltr">❌ ' + S.wrong + "</bdi></span></div>";
    h += '<div class="nq5prog"><i style="width:' + pct + '%"></i></div>';
    h += '<span class="nq5tp">' + esc(topicOf(q)) + "</span>";
    h += '<p class="nq5q">' + esc(q.q) + "</p>";
    for (var i = 0; i < q.o.length; i++) h += '<button type="button" class="nq5opt" data-nq5opt="' + i + '">' + esc(q.o[i]) + "</button>";
    h += '<div id="nq5fb"></div><div class="nq5act" id="nq5acts"></div>';
    body().innerHTML = h;
    S.busy = false; S.res = null;
    var first = body().querySelector("[data-nq5opt]"); if (first && first.focus) { try { first.focus(); } catch (e) {} }
  }

  function pick(i) {
    if (!S || S.busy || S.res) return;
    var q = S.qs[S.i];
    if (!q || !q.o[i]) return;
    var N = w.Nursin;
    if (!N || typeof N.checkAnswer !== "function") {
      showErr(T("ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", "Vérification impossible. Réessaie."));
      return;
    }
    S.busy = true;
    var opts = body().querySelectorAll("[data-nq5opt]");
    for (var k = 0; k < opts.length; k++) opts[k].disabled = true;
    var fb = d.getElementById("nq5fb");
    if (fb) fb.innerHTML = '<p class="nq5note">⏳ ' + T("عم نتأكّد من الجواب…", "Vérification…") + "</p>";
    N.checkAnswer(q.id, i).then(function (r) {
      if (!S || S.done || S.stage !== "quiz" || S.qs[S.i] !== q) return;
      S.busy = false;
      if (!r || typeof r !== "object") { answerFailed(T("ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", "Vérification impossible. Réessaie.")); return; }
      S.res = r;
      var ok = !!r.right;
      S.logs.push({ q: q, lid: S.lq[q.id] || "", ok: ok });
      if (ok) S.right++; else S.wrong++;
      try { if (w.Weak && typeof w.Weak.record === "function") w.Weak.record(q, ok); } catch (e) {}
      try { if (w.NursinSRS && typeof w.NursinSRS.record === "function") w.NursinSRS.record(q, ok); } catch (e) {}
      try { d.dispatchEvent(new CustomEvent("nursin:answer", { detail: { qid: q.id, ok: ok, set: "quick5" } })); } catch (e) {}
      showResult(q, i, r, ok);
    }, function (err) {
      if (!S || S.done || S.stage !== "quiz" || S.qs[S.i] !== q) return;
      S.busy = false;
      answerFailed((err && err.ar) || T("ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", "Vérification impossible. Réessaie."));
    });
  }

  function answerFailed(msg) {
    var opts = body().querySelectorAll("[data-nq5opt]");
    for (var k = 0; k < opts.length; k++) opts[k].disabled = false;
    showErr(msg);
  }
  function showErr(msg) {
    var fb = d.getElementById("nq5fb");
    if (fb) fb.innerHTML = '<div class="nq5err">⚠️ ' + esc(msg) + "</div>";
  }

  function showResult(q, pickIdx, r, ok) {
    var opts = body().querySelectorAll("[data-nq5opt]"), correct = r.a;
    for (var k = 0; k < opts.length; k++) {
      var b = opts[k], idx = +b.getAttribute("data-nq5opt");
      b.disabled = true;
      if (correct != null && idx === correct) b.className = "nq5opt ok";
      else if (idx === pickIdx) b.className = "nq5opt bad";
      else b.className = "nq5opt dim";
    }
    var h = '<div class="nq5fb ' + (ok ? "good" : "bad") + '"><b>' + (ok ? "✅ " + T("متقنة", "Maîtrisée") : "❌ " + T("بدها مراجعة", "À revoir")) + "</b>";
    if (!ok && correct != null && q.o[correct] != null) h += "<span>" + T("الجواب الصح: ", "Bonne réponse : ") + esc(q.o[correct]) + "</span>";
    if (ok && q.o[pickIdx] != null) h += "<span>" + esc(q.o[pickIdx]) + "</span>";
    var why = r.why;
    if (!ok && why && why[pickIdx]) h += "<small>" + esc(why[pickIdx]) + "</small>";
    if (r.x) h += "<small>" + esc(r.x) + "</small>";
    h += "</div>";
    var fb = d.getElementById("nq5fb");
    if (fb) fb.innerHTML = h;
    var acts = d.getElementById("nq5acts");
    if (acts) {
      var last = S.i >= S.qs.length - 1;
      acts.innerHTML = '<button type="button" class="nq5b pri" data-nq5next="1">' + (last ? T("شوف النتيجة", "Voir le bilan") : T("التالي ←", "Suivant →")) + "</button>";
      var nb = acts.querySelector("[data-nq5next]"); if (nb && nb.focus) { try { nb.focus(); } catch (e) {} }
    }
  }

  function next() {
    if (!S || S.busy || !S.res) return;
    if (S.i >= S.qs.length - 1) { finish(); return; }
    S.i++;
    renderQ();
  }

  function finish() {
    if (!S || S.done) return;
    S.done = true;
    S.stage = "finish";
    var per = {};
    S.logs.forEach(function (it) {
      var lid = it.lid; if (!lid) return;
      var p = per[lid] || (per[lid] = { ok: 0, bad: 0 });
      if (it.ok) p.ok++; else p.bad++;
    });
    var st = load();
    Object.keys(per).forEach(function (lid) {
      var it = st.items[lid]; if (!it) return;
      it.due = addDays(S.day, per[lid].bad ? 1 : 3);
      it.qz = per[lid].bad ? 0 : 1; it.qd = S.day;
    });
    save(st);
    var h = '<div class="nq5sumh">' + T("خلص الاختبار ✅", "Test terminé ✅") + "</div>";
    h += '<p class="nq5note"><bdi dir="ltr">✅ ' + S.right + '</bdi> ' + T("صح", "justes") + " · <bdi dir=\"ltr\">❌ " + S.wrong + "</bdi> " + T("غلط", "faux") + "</p>";
    S.rev.forEach(function (lid) {
      var l = S.byId[lid], p = per[lid]; if (!l || !p) return;
      h += '<div class="nq5row ' + (p.bad ? "no" : "ok") + '"><span class="nq5tag">' + (p.bad ? "❌ " + T("بدها مراجعة", "À revoir") : "✅ " + T("متقنة", "OK")) + '</span><span class="nq5tx">' + esc(l.n) + "</span></div>";
    });
    for (var i = 0; i < S.logs.length; i++) {
      var it = S.logs[i];
      h += '<div class="nq5row ' + (it.ok ? "ok" : "no") + '"><span class="nq5tag">' + (it.ok ? "✅ " + T("متقنة", "OK") : "❌ " + T("بدها مراجعة", "À revoir")) + '</span><span class="nq5tx">' + esc(it.q.q) + "</span></div>";
    }
    h += '<div class="nq5act"><button type="button" class="nq5b pri" data-nq5study="1">🔁 ' + T("راجع الدروس", "Revoir les leçons") + '</button><button type="button" class="nq5b" data-nq5start="1">✍️ ' + T("حاول تاني", "Réessayer") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + "</button></div>";
    body().innerHTML = h;
    var f = body().querySelector("[data-nq5study], [data-nq5close]"); if (f && f.focus) { try { f.focus(); } catch (e) {} }
  }

  function onBodyClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var o = t.closest("[data-nq5opt]");
    if (o) { pick(+o.getAttribute("data-nq5opt")); return; }
    if (t.closest("[data-nq5next]")) { next(); return; }
    var pk = t.closest("[data-nq5pick]");
    if (pk) { pickItem(pk.getAttribute("data-id"), pk.getAttribute("data-nq5pick")); return; }
    if (t.closest("[data-nq5start]")) { startQuiz(); return; }
    if (t.closest("[data-nq5study]")) { showStudy(); return; }
    if (t.closest("[data-nq5new]")) {
      var st = load(); st.day = ""; st.ids = []; st.x = (st.x || 0) + 1; save(st);
      renderList();
      return;
    }
    if (t.closest("[data-nq5close]")) { close(); return; }
  }

  function onKey(e) {
    if (!ov || ov.hidden) return;
    var k = e.key || "";
    if (k === "Escape" || k === "Esc") { e.preventDefault(); close(); return; }
    if (e.type === "keydown" && S && S.stage === "quiz" && !S.done && !S.busy && !S.res) {
      var idx = "1234".indexOf(k); if (idx < 0) idx = "abcd".indexOf(k.toLowerCase());
      if (idx >= 0 && k.length === 1) {
        var q = S.qs[S.i];
        if (q && q.o[idx] != null) { e.preventDefault(); pick(idx); return; }
      }
    }
    if (e.type === "keydown" && (k === "Enter" || k === " ")) {
      var ae = d.activeElement;
      if (ae && ae.getAttribute && ae.getAttribute("data-nq5next") && S && S.res) { e.preventDefault(); next(); return; }
    }
    e.stopPropagation();
  }

  var prevOverflow = "";
  function open() {
    build();
    if (!ov) return;
    if (!ov.hidden) return;
    prevOverflow = d.body.style.overflow;
    d.body.style.overflow = "hidden";
    try { if (d.activeElement && d.activeElement.blur) d.activeElement.blur(); } catch (e) {}
    ov.hidden = false;
    if (btn) btn.hidden = true;
    d.addEventListener("keydown", onKey, true);
    d.addEventListener("keyup", onKey, true);
    S = null;
    renderList();
  }

  function close() {
    if (ov) ov.hidden = true;
    S = null;
    if (d.body) d.body.style.overflow = prevOverflow || "";
    d.removeEventListener("keydown", onKey, true);
    d.removeEventListener("keyup", onKey, true);
    if (btn) { btn.hidden = !!d.querySelector(".obx,.trov,.wncard,.hzsheet,.gsheet"); try { btn.focus(); } catch (e) {} }
  }

  w.NQuick5 = { open: open, close: close };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", build);
  else build();
})(window, document);
