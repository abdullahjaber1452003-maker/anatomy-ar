/* ⚡ «5 دقايق» (Dec 31 2026): a daily review of 5–6 lessons, shown as tabs.
   ① It shows a random list of 5–6 lessons: «🔁 بدها مراجعة» or «✅ متذكرها» for each.
   ② Lessons marked «بدها مراجعة» become tabs. Each tab has the lesson explanation (from
      assets/points-data.js, loaded lazily — the small file built from discuss-data.js by tools/gen-points.js)
      and right under it a short test on that lesson:
      2 multiple-choice questions + 1 «اكتب الجواب» question, all checked (answers never sit in the page;
      the typed answer is compared with the correct option text).
   ③ Finishing a tab asks that lesson again tomorrow (or 3 days later when all its answers were right);
      «متذكرها» comes back after 7 days. The list is fixed per day (seeded by the day).
  ④ «🔁 علّمه للمراجعة» at the end of every lesson (details.topic): marks it due tomorrow.
   Saved in localStorage nursin_quick5_v1 { day, x, ids, items: { lessonId: { s, d, due } } }; it follows the account through assets/sync.js
   (event «nursin:quick5-update» out, «nursin:sync» in). */
(function (w, d) {
  "use strict";
  if (w.NQuick5) return;

  var css = "#nq5btn{position:fixed;left:12px;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:9900;background:linear-gradient(135deg,#0f766e,#0d9488);color:#fff;border:0;border-radius:999px;padding:8px 12px;font-family:inherit;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 8px 20px -6px rgba(15,118,110,.6);cursor:pointer}#nq5btn[hidden]{display:none!important}" +
    "#nq5ov{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483400;background:rgba(6,24,24,.82);display:flex;align-items:center;justify-content:center;padding:12px;font-family:inherit}" +
    "#nq5ov[hidden]{display:none!important}" +
    "#nq5card{width:min(460px,100%);max-height:88vh;max-height:88dvh;overflow:auto;-webkit-overflow-scrolling:touch;background:#0f2e2d;color:#f0fdfa;border:1px solid rgba(153,246,228,.3);border-radius:20px;padding:16px;box-shadow:0 20px 50px -15px rgba(0,0,0,.65);direction:rtl;text-align:right;box-sizing:border-box}" +
    "#nq5card *{box-sizing:border-box}" +
    "#nq5stick{position:sticky;top:-1px;z-index:2;background:#0f2e2d;margin:-16px -16px 12px;padding:14px 16px 8px}" +
    "#nq5hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}" +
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
    "#nq5tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}" +
    "#nq5tabs[hidden]{display:none!important}" +
    "#nq5tabs::-webkit-scrollbar{display:none}" +
    ".nq5tab{flex:0 0 auto;max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);color:#ccfbf1;border-radius:999px;padding:7px 11px;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer}" +
    ".nq5tab.on{background:linear-gradient(135deg,#0f766e,#10b981);color:#fff;border-color:#10b981}" +
    ".nq5tab.done:not(.on){border-color:rgba(16,185,129,.6);color:#a7f3d0}" +
    ".nq5les{background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.13);border-radius:13px;padding:11px 12px;margin-bottom:12px}" +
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
    "#nq5card .nq5in{display:block;width:100%;padding:11px 12px!important;min-height:0;border-radius:12px!important;border:1px solid rgba(255,255,255,.22)!important;background:rgba(255,255,255,.08)!important;color:#f0fdfa!important;font-family:inherit;font-size:14px;line-height:1.6;margin:0 0 8px}" +
    "#nq5card .nq5in::placeholder{color:#94a3b8!important}" +
    "#nq5card .nq5in:focus{outline:2px solid #2dd4bf!important;outline-offset:1px;border-color:rgba(255,255,255,.22)!important;box-shadow:none!important}" +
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
  var ov = null, btn = null, S = null, ptsBusy = false;

  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function topicOf(q) { var T0 = w.QTOP || {}; return T0[q.t] || q.t || ""; }
  function validQ(q) { return !!(q && q.id && q.q && q.o && q.o.length >= 2); }
  function clip(s, n) {
    s = String(s || "").trim();
    if (s.length <= n) return s;
    var c = s.slice(0, n), p = Math.max(c.lastIndexOf("."), c.lastIndexOf("؟"), c.lastIndexOf("!"), c.lastIndexOf("،"));
    return (p > n * 0.5 ? c.slice(0, p + 1) : c.replace(/\s+\S*$/, "")) + " …";
  }
  function nrm(s) {
    return String(s == null ? "" : s).toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .replace(/[^a-z0-9\u0621-\u064A]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function sameText(got, right) {
    var a = nrm(got), b = nrm(right);
    if (!a || !b) return false;
    if (a === b) return true;
    var at = a.split(" "), hit = 0;
    if (at.every(function (x) { return x.length < 2 || b.indexOf(x) > -1; })) return true;
    at.forEach(function (x) { if (x.length >= 3 && b.indexOf(x) > -1) hit++; });
    return hit >= 2 && hit / at.length >= 0.6;
  }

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
  function save(x) {
    try { localStorage.setItem(LS, JSON.stringify(x)); } catch (e) {}
    try { d.dispatchEvent(new CustomEvent("nursin:quick5-update")); } catch (e) {}
  }
  function stateOf(st, id, day) { var it = st.items[id]; return it && it.d === day ? it.s : ""; }

  /* ---------------- the lesson list (from NLESSONS, only lessons that have questions) ---------------- */
  var EMO = { law: "⚖️", mgmt: "📋", quality: "🏅", pharma: "💊", rea: "🚑", prev: "🛡️", hemato: "🩸", endo: "🩺" };
  function catalog() {
    var out = [], seen = {}, L = (w.NLESSONS && w.NLESSONS.list) || [], Q = w.QUIZ || [], subjAll = (w.NLESSONS && w.NLESSONS.subjects) || {}, i;
    var hasQ = {};
    for (i = 0; i < Q.length; i++) { var q = Q[i]; if (!validQ(q)) continue; hasQ[q.t + "|" + (q.l || "")] = 1; }
    for (i = 0; i < L.length; i++) {
      var les = L[i]; if (!les || !les.s || !les.t || !les.n) continue;
      var id = les.s + ":" + (les.l || les.t); if (seen[id]) continue;
      if (!hasQ[les.t + "|" + (les.l || "")]) continue;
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
    ov.innerHTML = '<div id="nq5card"><div id="nq5stick"><div id="nq5hdr"><strong>⚡ ' + T("مراجعة سريعة (5 دقائق)", "Révision éclair (5 min)") + '</strong><button type="button" class="nq5b" id="nq5x" style="flex:0 0 auto;min-width:0;padding:5px 10px" aria-label="' + T("إغلاق", "Fermer") + '">✕</button></div><div id="nq5tabs" role="tablist" aria-label="' + T("دروس المراجعة", "Leçons à revoir") + '" hidden></div></div><div id="nq5body"></div></div>';
    d.body.appendChild(ov);
    d.getElementById("nq5x").onclick = close;
    d.getElementById("nq5body").addEventListener("click", onBodyClick);
    d.getElementById("nq5tabs").addEventListener("click", onBodyClick);

    var sync = function () { btn.hidden = !!d.querySelector(".obx,.trov,.wncard,.hzsheet,.gsheet"); if (ov && !ov.hidden) btn.hidden = true; };
    sync(); setInterval(sync, 600);
  }

  function body() { return d.getElementById("nq5body"); }
  function hideTabs() { var tb = d.getElementById("nq5tabs"); if (tb) { tb.hidden = true; tb.innerHTML = ""; } }
  function record(q, ok) {
    try { if (w.Weak && typeof w.Weak.record === "function") w.Weak.record(q, ok); } catch (e) {}
    try { if (w.NursinSRS && typeof w.NursinSRS.record === "function") w.NursinSRS.record(q, ok); } catch (e) {}
    try { d.dispatchEvent(new CustomEvent("nursin:answer", { detail: { qid: q.id, ok: ok, set: "quick5" } })); } catch (e) {}
  }

  /* ---------------- ① the daily checklist ---------------- */
  function renderList() {
    hideTabs();
    var day = today(), st = load(), ids = ensureList(st, day), cat = catalog(), byId = {}, i;
    for (i = 0; i < cat.length; i++) byId[cat[i].id] = cat[i];
    ids = ids.filter(function (id) { return byId[id]; });
    S = { stage: "list", day: day, ids: ids, byId: byId, rev: [], tab: 0, tabs: {} };
    if (!ids.length) {
      S.stage = "done";
      body().innerHTML = '<div class="nq5sumh">⚡ ' + T("مراجعة سريعة", "Révision éclair") + '</div><p class="nq5note">⚠️ ' + T("ما قدرنا نجيب دروس هلّق. جرّب بعد شوي.", "Impossible de charger les leçons. Réessaie dans un instant.") + '</p><div class="nq5act"><button type="button" class="nq5b pri" data-nq5new="1">🔄 ' + T("جرّب كمان مرّة", "Réessayer") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + '</button></div>';
      return;
    }
    var doneN = 0;
    for (i = 0; i < ids.length; i++) if (stateOf(st, ids[i], day)) doneN++;
    if (doneN === ids.length) { showTabs(); return; }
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
    var cnt = d.getElementById("nq5cnt"), bar = d.getElementById("nq5bar"), tot = S.ids.length;
    if (cnt) cnt.innerHTML = '<bdi dir="ltr">' + doneN + " / " + tot + "</bdi>";
    if (bar) bar.style.width = (tot ? Math.round(doneN / tot * 100) : 0) + "%";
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
    var cnt = d.getElementById("nq5cnt"), bar = d.getElementById("nq5bar"), tot = S.ids.length;
    if (cnt) cnt.innerHTML = '<bdi dir="ltr">' + doneN + " / " + tot + "</bdi>";
    if (bar) bar.style.width = (tot ? Math.round(doneN / tot * 100) : 0) + "%";
    if (doneN === S.ids.length) setTimeout(function () { if (ov && !ov.hidden && S && S.stage === "list") showTabs(); }, 300);
  }

  /* ---------------- ② the tabs: explanation + test for each lesson ---------------- */
  var qzBusy = false;
  function loadQZ(cb) {
    if (w.QUIZ && w.QUIZ.length) { cb(); return; }
    if (qzBusy) return;
    qzBusy = true;
    var s = d.createElement("script");
    s.src = "assets/quiz-data.js?v=20261230f";
    s.async = true;
    s.setAttribute("data-nq5quiz", "1");
    s.onload = function () { qzBusy = false; cb(); };
    s.onerror = function () { qzBusy = false; cb(); };
    (d.head || d.documentElement).appendChild(s);
  }

  function startFlow() {
    if (w.QUIZ && w.QUIZ.length) { renderList(); return; }
    body().innerHTML = '<p class="nq5note">⏳ ' + T("عم نجهّز الأسئلة…", "Préparation des questions…") + "</p>";
    loadQZ(function () {
      if (!ov || ov.hidden || S) return;
      if (w.QUIZ && w.QUIZ.length) { renderList(); return; }
      S = { stage: "done" };
      body().innerHTML = '<div class="nq5sumh">⚡ ' + T("مراجعة سريعة", "Révision éclair") + '</div><p class="nq5note">⚠️ ' + T("ما قدرنا نجيب الأسئلة هلّق. جرّب بعد شوي.", "Impossible de charger les questions. Réessaie dans un instant.") + '</p><div class="nq5act"><button type="button" class="nq5b pri" data-nq5new="1">🔄 ' + T("جرّب كمان مرّة", "Réessayer") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + "</button></div>";
    });
  }

  function ptsOf(id) {
    if (w.NDPTS && w.NDPTS.L && w.NDPTS.L[id]) return w.NDPTS.L[id];
    if (w.NDISC && w.NDISC.L) return w.NDISC.L[id] || null;
    return null;
  }
  function loadPTS(cb) {
    if (w.NDPTS && w.NDPTS.L) { cb(); return; }
    if (ptsBusy) return;
    ptsBusy = true;
    var s = d.createElement("script");
    s.src = "assets/points-data.js?v=20270101a";
    s.async = true;
    s.setAttribute("data-nq5pts", "1");
    s.onload = function () { ptsBusy = false; cb(); };
    s.onerror = function () { ptsBusy = false; cb(); };
    (d.head || d.documentElement).appendChild(s);
  }

  function showTabs() {
    if (!S) return;
    var st = load(), rev = [];
    S.ids.forEach(function (id) { if (stateOf(st, id, S.day) === "rev") rev.push(id); });
    S.rev = rev; S.stage = "tabs"; S.tab = 0; S.tabs = {};
    if (!rev.length) { showDoneAll(); return; }
    if ((w.NDPTS && w.NDPTS.L) || (w.NDISC && w.NDISC.L)) { paintTabs(); return; }
    body().innerHTML = '<p class="nq5note">⏳ ' + T("عم نجهّز الدروس…", "Préparation des leçons…") + "</p>";
    loadPTS(function () { if (ov && !ov.hidden && S && S.stage === "tabs") paintTabs(); });
  }

  function paintTabs() {
    var tb = d.getElementById("nq5tabs"); if (!tb) return;
    var h = "";
    S.rev.forEach(function (id, k) {
      var l = S.byId[id], Tb = S.tabs[id];
      h += '<button type="button" role="tab" aria-selected="' + (k === S.tab) + '" class="nq5tab' + (k === S.tab ? " on" : "") + (Tb && Tb.finished ? " done" : "") + '" data-nq5tab="' + k + '" title="' + esc(l.n) + '">' + esc(l.e) + " " + (Tb && Tb.finished ? "✓ " : "") + esc(l.n) + "</button>";
    });
    tb.innerHTML = h; tb.hidden = false;
    body().innerHTML = '<div id="nq5tabc"></div>';
    var card = d.getElementById("nq5card"); if (card) card.scrollTop = 0;
    renderTabBody();
  }

  function curT() { return (S && S.rev && S.rev.length) ? (S.tabs[S.rev[S.tab]] || null) : null; }

  function newTab(l) {
    var Q = w.QUIZ || [], qs = [];
    for (var i = 0; i < Q.length; i++) { var q = Q[i]; if (validQ(q) && q.t === l.t && (q.l || "") === l.l) qs.push(q); }
    shuffle(qs); qs = qs.slice(0, 3);
    return {
      qs: qs.map(function (q, k) { return { q: q, mode: k === 2 ? "write" : "mc", a: null, x: "", tried: false, busy: false, res: null, done: false, ok: false, pick: -1, got: "" }; }),
      i: 0, right: 0, wrong: 0, finished: false
    };
  }

  function renderTabBody() {
    var id = S.rev[S.tab], l = S.byId[id];
    var Tb = S.tabs[id] || (S.tabs[id] = newTab(l));
    var D = ptsOf(id);
    var h = '<div class="nq5les"><div class="nq5lh"><span class="nq5subj">' + esc(l.e) + " " + esc(l.subj) + '</span><a class="nq5open" href="' + esc(l.href) + '">' + T("افتح الدرس ↗", "Ouvrir la leçon ↗") + "</a></div><h4>" + esc(l.n) + "</h4>";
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
    h += '</div><div id="nq5qz"></div>';
    d.getElementById("nq5tabc").innerHTML = h;
    renderTabQ();
  }

  function hydrate(it, cb) {
    it.tried = true;
    var N = w.Nursin;
    if (!N || typeof N.checkAnswer !== "function") { it.mode = "mc"; cb(); return; }
    Promise.resolve().then(function () { return N.checkAnswer(it.q.id, -1); }).then(function (r) {
      if (r && typeof r.a === "number" && it.q.o && it.q.o[r.a] != null) { it.a = r.a; it.x = typeof r.x === "string" ? r.x : ""; }
      else it.mode = "mc";
      cb();
    }, function () { it.mode = "mc"; cb(); });
  }

  function renderTabQ() {
    var Tb = curT(), el = d.getElementById("nq5qz"); if (!el || !Tb) return;
    if (Tb.finished) { renderTabResult(); return; }
    if (Tb.i >= Tb.qs.length) { finishTab(Tb); return; }
    var it = Tb.qs[Tb.i];
    if (it.mode === "write" && it.a == null && !it.tried) {
      el.innerHTML = '<p class="nq5note">⏳ ' + T("عم نجهّز السؤال…", "Préparation de la question…") + "</p>";
      hydrate(it, function () { if (ov && !ov.hidden && S && S.stage === "tabs" && curT() === Tb) renderTabQ(); });
      return;
    }
    var q = it.q, h = "";
    h += '<div class="nq5top"><span>' + T("سؤال ", "Question ") + '<bdi dir="ltr">' + (Tb.i + 1) + " / " + Tb.qs.length + '</bdi></span><span><bdi dir="ltr">✅ ' + Tb.right + '</bdi> · <bdi dir="ltr">❌ ' + Tb.wrong + "</bdi></span></div>";
    h += '<span class="nq5tp">' + (it.mode === "write" ? "✍️ " + T("اكتب الجواب", "Écris la réponse") : esc(topicOf(q))) + "</span>";
    h += '<p class="nq5q">' + esc(q.q) + "</p>";
    if (it.mode === "mc") {
      for (var i = 0; i < q.o.length; i++) h += '<button type="button" class="nq5opt" data-nq5opt="' + i + '">' + esc(q.o[i]) + "</button>";
      h += '<div id="nq5fb"></div><div class="nq5act" id="nq5acts"></div>';
    } else {
      h += '<input type="text" id="nq5inp" class="nq5in" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="' + T("اكتب جوابك هون…", "Écris ta réponse ici…") + '" value="' + esc(it.got) + '">';
      h += '<div id="nq5fb"></div><div class="nq5act" id="nq5acts"><button type="button" class="nq5b pri" id="nq5chk" data-nq5check="1">' + T("تحقّق", "Vérifier") + "</button></div>";
    }
    el.innerHTML = h;
    it.busy = false; it.res = null;
    if (it.done) { paintAnswered(Tb, it); return; }
    var first = el.querySelector("[data-nq5opt], #nq5inp");
    if (first && first.focus && it.mode === "mc") { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }

  function paintAnswered(Tb, it) {
    var fb = d.getElementById("nq5fb"), acts = d.getElementById("nq5acts"), q = it.q;
    if (it.mode === "mc") {
      var opts = body().querySelectorAll("[data-nq5opt]"), correct = (it.res && it.res.a != null) ? it.res.a : null;
      for (var k = 0; k < opts.length; k++) {
        var b = opts[k], idx = +b.getAttribute("data-nq5opt");
        b.disabled = true;
        if (correct != null && idx === correct) b.className = "nq5opt ok";
        else if (idx === it.pick) b.className = "nq5opt bad";
        else b.className = "nq5opt dim";
      }
    } else {
      var inp = d.getElementById("nq5inp"), chk = d.getElementById("nq5chk");
      if (inp) inp.disabled = true; if (chk) chk.disabled = true;
    }
    var h = '<div class="nq5fb ' + (it.ok ? "good" : "bad") + '"><b>' + (it.ok ? "✅ " + T("متقنة", "Maîtrisée") : "❌ " + T("بدها مراجعة", "À revoir")) + "</b>";
    if (it.mode === "write") {
      if (!it.ok && it.a != null && q.o[it.a] != null) h += "<span>" + T("الجواب الصح: ", "Bonne réponse : ") + esc(q.o[it.a]) + "</span>";
      if (it.got) h += "<small>" + T("كتبت: ", "Tu as écrit : ") + esc(it.got) + "</small>";
      if (it.x) h += "<small>" + esc(it.x) + "</small>";
    } else {
      var ci = (it.res && it.res.a != null) ? it.res.a : null;
      if (!it.ok && ci != null && q.o[ci] != null) h += "<span>" + T("الجواب الصح: ", "Bonne réponse : ") + esc(q.o[ci]) + "</span>";
      if (it.ok && q.o[it.pick] != null) h += "<span>" + esc(q.o[it.pick]) + "</span>";
      if (!it.ok && it.res && it.res.why && it.res.why[it.pick]) h += "<small>" + esc(it.res.why[it.pick]) + "</small>";
      if (it.res && it.res.x) h += "<small>" + esc(it.res.x) + "</small>";
    }
    h += "</div>";
    if (fb) fb.innerHTML = h;
    if (acts) {
      var last = Tb.i >= Tb.qs.length - 1;
      acts.innerHTML = '<button type="button" class="nq5b pri" data-nq5next="1">' + (last ? T("شوف النتيجة", "Voir le bilan") : T("التالي ←", "Suivant →")) + "</button>";
      var nb = acts.querySelector("[data-nq5next]"); if (nb && nb.focus) { try { nb.focus({ preventScroll: true }); } catch (e) {} }
    }
  }

  function pickOpt(i) {
    var Tb = curT(); if (!Tb || S.stage !== "tabs") return;
    var it = Tb.qs[Tb.i];
    if (!it || it.mode !== "mc" || it.done || it.busy) return;
    var q = it.q;
    if (!q || !q.o[i]) return;
    var N = w.Nursin;
    if (!N || typeof N.checkAnswer !== "function") { showErr(T("ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", "Vérification impossible. Réessaie.")); return; }
    it.busy = true; it.pick = i;
    var opts = body().querySelectorAll("[data-nq5opt]");
    for (var k = 0; k < opts.length; k++) opts[k].disabled = true;
    var fb = d.getElementById("nq5fb");
    if (fb) fb.innerHTML = '<p class="nq5note">⏳ ' + T("عم نتأكّد من الجواب…", "Vérification…") + "</p>";
    N.checkAnswer(q.id, i).then(function (r) {
      if (!ov || ov.hidden || !S || S.stage !== "tabs" || curT() !== Tb || Tb.qs[Tb.i] !== it) return;
      it.busy = false;
      if (!r || typeof r !== "object") { answerFailed(it); return; }
      it.res = r; it.done = true; it.ok = !!r.right;
      countAnswer(Tb, it);
      paintAnswered(Tb, it);
    }, function (err) {
      if (!ov || ov.hidden || !S || S.stage !== "tabs" || curT() !== Tb || Tb.qs[Tb.i] !== it) return;
      it.busy = false;
      answerFailed(it, (err && err.ar) || T("ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", "Vérification impossible. Réessaie."));
    });
  }

  function submitWrite() {
    var Tb = curT(); if (!Tb || S.stage !== "tabs") return;
    var it = Tb.qs[Tb.i];
    if (!it || it.mode !== "write" || it.done || it.busy) return;
    var inp = d.getElementById("nq5inp"); if (!inp) return;
    var txt = inp.value.replace(/^\s+|\s+$/g, "");
    if (!txt) { try { inp.focus(); } catch (e) {} return; }
    if (it.a == null || !it.q.o || it.q.o[it.a] == null) { showErr(T("ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", "Vérification impossible. Réessaie.")); return; }
    it.got = txt; it.ok = sameText(txt, it.q.o[it.a]); it.done = true;
    countAnswer(Tb, it);
    paintAnswered(Tb, it);
  }

  function countAnswer(Tb, it) {
    if (it.ok) Tb.right++; else Tb.wrong++;
    record(it.q, it.ok);
  }

  function answerFailed(it, msg) {
    it.pick = -1;
    var opts = body().querySelectorAll("[data-nq5opt]");
    for (var k = 0; k < opts.length; k++) opts[k].disabled = (it.mode === "mc");
    showErr(msg || T("ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", "Vérification impossible. Réessaie."));
  }
  function showErr(msg) {
    var fb = d.getElementById("nq5fb");
    if (fb) fb.innerHTML = '<div class="nq5err">⚠️ ' + esc(msg) + "</div>";
  }

  function nextQ() {
    var Tb = curT(); if (!Tb) return;
    var it = Tb.qs[Tb.i];
    if (!it || !it.done || it.busy) return;
    if (Tb.i >= Tb.qs.length - 1) { finishTab(Tb); return; }
    Tb.i++;
    renderTabQ();
  }

  function finishTab(Tb) {
    if (Tb.finished) return;
    Tb.finished = true;
    var lid = S.rev[S.tab], st = load(), item = st.items[lid];
    var bad = Tb.qs.some(function (x) { return !x.ok; });
    if (item) { item.due = addDays(S.day, bad ? 1 : 3); item.qz = bad ? 0 : 1; item.qd = S.day; save(st); }
    renderTabResult();
  }

  function renderTabResult() {
    var Tb = curT(), el = d.getElementById("nq5qz"); if (!el || !Tb) return;
    var last = S.tab >= S.rev.length - 1;
    var h = '<div class="nq5sumh">' + (Tb.wrong ? "📌 " : "🎉 ") + T("خلصت هالدرس", "Leçon terminée") + "</div>";
    h += '<p class="nq5note"><bdi dir="ltr">✅ ' + Tb.right + "</bdi> " + T("صح", "justes") + ' · <bdi dir="ltr">❌ ' + Tb.wrong + "</bdi> " + T("غلط", "faux") + "</p>";
    Tb.qs.forEach(function (x) {
      h += '<div class="nq5row ' + (x.ok ? "ok" : "no") + '"><span class="nq5tag">' + (x.ok ? "✅ " + T("متقنة", "OK") : "❌ " + T("بدها مراجعة", "À revoir")) + '</span><span class="nq5tx">' + esc(x.q.q) + "</span></div>";
    });
    h += '<div class="nq5act">' + (last
      ? '<button type="button" class="nq5b pri" data-nq5finish="1">✓ ' + T("شوف الخلاصة", "Voir le bilan") + "</button>"
      : '<button type="button" class="nq5b pri" data-nq5tab="next">' + T("التبويب التالي ←", "Onglet suivant →") + "</button>")
      + '<button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + "</button></div>";
    el.innerHTML = h;
    var tbs = d.getElementById("nq5tabs");
    var tb = tbs ? tbs.querySelector('[data-nq5tab="' + S.tab + '"]') : null;
    if (tb) { tb.className = "nq5tab on done"; if (tb.textContent.indexOf("✓") < 0) tb.textContent = "✓ " + tb.textContent; }
    var f = el.querySelector("[data-nq5finish],[data-nq5tab]"); if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) {} }
  }

  function finishAll() {
    if (!S) return;
    hideTabs();
    S.stage = "done";
    var r = 0, ww = 0;
    S.rev.forEach(function (id) { var Tb = S.tabs[id]; if (!Tb) return; r += Tb.right; ww += Tb.wrong; });
    var h = '<div class="nq5sumh">🎉 ' + T("خلصت مراجعة اليوم", "Révision du jour terminée") + "</div>";
    h += '<p class="nq5note"><bdi dir="ltr">✅ ' + r + "</bdi> " + T("صح", "justes") + ' · <bdi dir="ltr">❌ ' + ww + "</bdi> " + T("غلط", "faux") + "</p>";
    S.rev.forEach(function (id) {
      var Tb = S.tabs[id], l = S.byId[id]; if (!Tb || !l) return;
      var bad = Tb.qs.some(function (x) { return !x.ok; });
      h += '<div class="nq5row ' + (bad ? "no" : "ok") + '"><span class="nq5tag">' + (bad ? "❌ " + T("بدها مراجعة", "À revoir") : "✅ " + T("متقنة", "OK")) + '</span><span class="nq5tx">' + esc(l.n) + "</span></div>";
    });
    h += '<div class="nq5act"><button type="button" class="nq5b pri" data-nq5again="1">🔁 ' + T("راجع التبويبات مرّة تانية", "Revoir les onglets") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + "</button></div>";
    body().innerHTML = h;
    var card = d.getElementById("nq5card"); if (card) card.scrollTop = 0;
    var f = body().querySelector("[data-nq5again],[data-nq5close]"); if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) {} }
  }

  function showDoneAll() {
    hideTabs();
    S.stage = "done";
    body().innerHTML = '<div class="nq5sumh">🎉 ' + T("ما في شي بدها مراجعة اليوم", "Rien à revoir aujourd'hui") + "</div>" +
      '<p class="nq5note">' + T("كل الدروس يلي طلعتلك متذكّرها 👏 بكرا بتطلع لستة جديدة.", "Tu te souviens de toutes les leçons 👏 Une nouvelle liste demain.") + "</p>" +
      '<div class="nq5act"><button type="button" class="nq5b pri" data-nq5new="1">🔄 ' + T("مراجعة جديدة", "Nouvelle liste") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + "</button></div>";
  }

  function onBodyClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var o = t.closest("[data-nq5opt]");
    if (o) { pickOpt(+o.getAttribute("data-nq5opt")); return; }
    if (t.closest("[data-nq5check]")) { submitWrite(); return; }
    if (t.closest("[data-nq5next]")) { nextQ(); return; }
    var tb = t.closest("[data-nq5tab]");
    if (tb && S && S.stage === "tabs") {
      var v = tb.getAttribute("data-nq5tab");
      var k = v === "next" ? S.tab + 1 : +v;
      if (k >= 0 && k < S.rev.length && k !== S.tab) { S.tab = k; paintTabs(); }
      return;
    }
    if (t.closest("[data-nq5finish]")) { finishAll(); return; }
    if (t.closest("[data-nq5again]")) { showTabs(); return; }
    var pk = t.closest("[data-nq5pick]");
    if (pk) { pickItem(pk.getAttribute("data-id"), pk.getAttribute("data-nq5pick")); return; }
    if (t.closest("[data-nq5new]")) {
      var st = load(); st.day = ""; st.ids = []; st.x = (st.x || 0) + 1; save(st);
      S = null;
      startFlow();
      return;
    }
    if (t.closest("[data-nq5close]")) { close(); return; }
  }

  function onKey(e) {
    if (!ov || ov.hidden) return;
    var k = e.key || "";
    if (k === "Escape" || k === "Esc") { e.preventDefault(); close(); return; }
    if (e.type === "keydown" && S && S.stage === "tabs") {
      var Tb = curT(), it = Tb && Tb.qs[Tb.i];
      if (it && !it.done && !it.busy) {
        if (it.mode === "mc") {
          var idx = "1234".indexOf(k); if (idx < 0) idx = "abcd".indexOf(k.toLowerCase());
          if (idx >= 0 && k.length === 1) {
            var q = it.q;
            if (q && q.o[idx] != null) { e.preventDefault(); pickOpt(idx); return; }
          }
        } else if (k === "Enter" && d.activeElement && d.activeElement.id === "nq5inp") {
          e.preventDefault(); submitWrite(); return;
        }
      }
      if (k === "Enter" && it && it.done) {
        var ae = d.activeElement;
        if (ae && ae.getAttribute && ae.getAttribute("data-nq5next")) { e.preventDefault(); nextQ(); return; }
      }
    }
    e.stopPropagation();
  }

  /* ---------------- ④ «🔁 علّمه للمراجعة» at the end of each lesson ---------------- */
  function herePage() { return location.pathname.split("/").pop() || "index.html"; }
  function pageAnchors() {
    var out = {}, pg = herePage(), L = (w.NLESSONS && w.NLESSONS.list) || [], i;
    for (i = 0; i < L.length; i++) {
      var x = L[i]; if (!x || !x.s || !x.n) continue;
      var h = String(x.href || "").split("#");
      if (!h[1] || (h[0].split("/").pop() || "") !== pg) continue;
      out[h[1]] = x.s + ":" + (x.l || x.t);
    }
    return out;
  }
  function markOn(it) { return !!(it && it.due); }
  function paintMark(b, it) {
    var on = markOn(it);
    b.className = "nq5revbtn" + (on ? " on" : "");
    b.textContent = on ? "✅ " + T("بالمراجعة", "En révision") + " · " + String(it.due).slice(8) + "/" + String(it.due).slice(5, 7) : "🔁 " + T("علّمه للمراجعة", "À revoir demain");
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.title = on ? T("اضغط لتشيله من المراجعة", "Touche pour retirer de la révision") : T("بيرجعلك بكرا بمراجعة «5 دقايق»", "Revient demain dans « 5 min »");
  }
  function markScan() {
    if (!d.body) return;
    var anchors = pageAnchors(), a, any = false, st;
    for (a in anchors) { if (Object.prototype.hasOwnProperty.call(anchors, a)) { any = true; break; } }
    if (!any) return;
    if (!d.getElementById("nq5revst")) {
      var s = d.createElement("style"); s.id = "nq5revst";
      s.textContent = ".nq5rev{margin:16px 0 4px;padding-top:12px;border-top:1px dashed rgba(15,118,110,.35);text-align:center}" +
        ".nq5revbtn{font-family:inherit;font-size:12px;font-weight:700;border-radius:999px;padding:7px 14px;border:1px solid #0d9488;background:#fff;color:#0f766e;cursor:pointer}" +
        ".nq5revbtn.on{background:#0d9488;color:#fff}" +
        ".nq5revbtn:focus-visible{outline:2px solid #0d9488;outline-offset:2px}";
      (d.head || d.documentElement).appendChild(s);
    }
    st = load();
    var all = d.querySelectorAll("details.topic");
    for (a in anchors) {
      if (!Object.prototype.hasOwnProperty.call(anchors, a)) continue;
      var last = null, i;
      for (i = 0; i < all.length; i++) {
        var eid = all[i].id || "";
        if (eid === a || eid.indexOf(a + "-p") === 0) last = all[i];
      }
      if (!last) continue;
      var id = anchors[a], wrap = last.querySelector(".nq5rev");
      if (!wrap) {
        wrap = d.createElement("div"); wrap.className = "nq5rev";
        wrap.innerHTML = '<button type="button" class="nq5revbtn" data-nq5rev="' + esc(id) + '"></button>';
        last.appendChild(wrap);
      }
      var b = wrap.querySelector("[data-nq5rev]");
      if (b) paintMark(b, st.items[id]);
    }
  }
  function toggleMark(id) {
    var st = load(), it = st.items[id];
    if (markOn(it)) it.due = "";
    else {
      it = it || {};
      if (typeof it.d !== "string") it.d = "";
      if (!it.s) it.s = "rev";
      it.due = addDays(today(), 1);
      st.items[id] = it;
    }
    save(st);
    markScan();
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
    startFlow();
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
  d.addEventListener("click", function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest("[data-nq5rev]");
    if (b) toggleMark(b.getAttribute("data-nq5rev"));
  });
  d.addEventListener("nursin:sync", markScan);
  setInterval(markScan, 1200);
})(window, document);
