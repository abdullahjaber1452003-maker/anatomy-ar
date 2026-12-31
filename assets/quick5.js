/* ⚡ «5 دقايق»: a small 5-minute review lesson of its own — one ordered sequence of questions
   (due reviews, then weak points, then a mixed set), every answer verified by the server
   (Nursin.checkAnswer); right answers are marked متقنة and wrong ones بدها مراجعة + saved to
   weak points / spaced repetition. No page navigation or history changes while it is open. */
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
    "#nq5tm{font-variant-numeric:tabular-nums;background:rgba(16,185,129,.22);border:1px solid rgba(110,231,183,.5);padding:4px 10px;border-radius:999px;font-size:13px;font-weight:800;white-space:nowrap}" +
    "#nq5tm.low{background:rgba(239,68,68,.25);border-color:rgba(252,165,165,.6)}" +
    ".nq5top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;font-size:12px;color:#99f6e4}" +
    ".nq5prog{height:5px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:12px}" +
    ".nq5prog i{display:block;height:100%;background:linear-gradient(90deg,#2dd4bf,#10b981);border-radius:99px;width:0}" +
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

  var ov = null, btn = null, timer = 0, left = 300;
  var S = null;  // current session state

  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function topicOf(q) { var T0 = w.QTOP || {}; return T0[q.t] || q.t || ""; }

  function validQ(q) { return !!(q && q.id && q.q && q.o && q.o.length >= 2); }
  function bank() { var out = [], L = w.QUIZ || [], i; for (i = 0; i < L.length; i++) if (validQ(L[i])) out.push(L[i]); return out; }

  function pickSession() {
    var out = [], seen = {}, i, list;
    function add(q) { if (!validQ(q) || seen[q.id]) return; seen[q.id] = 1; out.push(q); }
    try { if (w.NursinSRS && typeof w.NursinSRS.questions === "function") { list = w.NursinSRS.questions() || []; for (i = 0; i < list.length && i < 5; i++) add(list[i]); } } catch (e) {}
    try { if (w.Weak && typeof w.Weak.questions === "function") { list = w.Weak.questions() || []; for (i = 0; i < list.length && i < 4; i++) add(list[i]); } } catch (e) {}
    var all = bank();
    if (all.length) {
      var pool = shuffle(all.slice()), byT = {}, i2;
      for (i2 = 0; i2 < pool.length && out.length < 10; i2++) { var q = pool[i2]; add(q); }
    }
    return out.slice(0, 10);
  }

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
    ov.innerHTML = '<div id="nq5card"><div id="nq5hdr"><strong>⚡ ' + T("مراجعة سريعة (5 دقائق)", "Révision éclair (5 min)") + '</strong><span id="nq5tm">05:00</span><button type="button" class="nq5b" id="nq5x" style="flex:0 0 auto;min-width:0;padding:5px 10px" aria-label="' + T("إغلاق", "Fermer") + '">✕</button></div><div id="nq5body"></div></div>';
    d.body.appendChild(ov);
    d.getElementById("nq5x").onclick = close;
    d.getElementById("nq5body").addEventListener("click", onBodyClick);

    var sync = function () { btn.hidden = !!d.querySelector(".obx,.trov,.wncard,.hzsheet,.gsheet"); if (ov && !ov.hidden) btn.hidden = true; };    // never cover the welcome card / tour / sheets or our own overlay
    sync(); setInterval(sync, 600);
  }

  function body() { return d.getElementById("nq5body"); }
  function stopTimer() { if (timer) { clearInterval(timer); timer = 0; } }
  function setTimerText() {
    var tm = d.getElementById("nq5tm");
    if (!tm) return;
    tm.textContent = fmt(Math.max(0, left));
    if (left <= 30) tm.className = "low"; else tm.className = "";
  }
  function startTimer() {
    stopTimer();
    setTimerText();
    timer = setInterval(function () {
      if (!S || S.done) { stopTimer(); return; }
      left--;
      setTimerText();
      if (left <= 0) {
        stopTimer();
        if (S.busy) { S.timeUp = true; return; }
        finish();
      }
    }, 1000);
  }

  function renderLoading() { body().innerHTML = '<p class="nq5note">⏳ ' + T("عم نجهّز مراجعتك…", "Préparation de ta révision…") + "</p>"; }

  function renderQ() {
    var q = S.qs[S.i], h = "";
    if (!q) { finish(); return; }
    var pct = Math.round((S.i / S.qs.length) * 100);
    h += '<div class="nq5top"><span>' + T("سؤال ", "Question ") + (S.i + 1) + " / " + S.qs.length + '</span><span>✅ ' + S.right + " · ❌ " + S.wrong + "</span></div>";
    h += '<div class="nq5prog"><i style="width:' + pct + '%"></i></div>';
    h += '<span class="nq5tp">' + esc(topicOf(q)) + "</span>";
    h += '<p class="nq5q">' + esc(q.q) + "</p>";
    for (var i = 0; i < q.o.length; i++) h += '<button type="button" class="nq5opt" data-nq5opt="' + i + '">' + esc(q.o[i]) + "</button>";
    h += '<div id="nq5fb"></div><div class="nq5act" id="nq5acts"></div>';
    body().innerHTML = h;
    S.busy = false; S.res = null; S.pick = -1;
    var first = body().querySelector("[data-nq5opt]"); if (first && first.focus) { try { first.focus(); } catch (e) {} }
  }

  function pick(i) {
    if (!S || S.busy || S.res) return;
    var q = S.qs[S.i];
    if (!q || !q.o[i]) return;
    var N = w.Nursin;
    if (!N || typeof N.checkAnswer !== "function") {
      showErr(T("ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", "Vérification impossible. Réessaie."), true);
      return;
    }
    S.busy = true;
    var opts = body().querySelectorAll("[data-nq5opt]");
    for (var k = 0; k < opts.length; k++) opts[k].disabled = true;
    var fb = d.getElementById("nq5fb");
    if (fb) fb.innerHTML = '<p class="nq5note">⏳ ' + T("عم نتأكّد من الجواب…", "Vérification…") + "</p>";
    N.checkAnswer(q.id, i).then(function (r) {
      if (!S || S.done || S.qs[S.i] !== q) return;
      S.busy = false;
      if (!r || typeof r !== "object") { answerFailed(T("ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", "Vérification impossible. Réessaie.")); return; }
      S.pick = i;
      S.res = r;
      var ok = !!r.right;
      S.logs.push({ q: q, pick: i, ok: ok, a: r.a, x: r.x == null ? "" : String(r.x), why: r.why || null });
      if (ok) S.right++; else S.wrong++;
      try { if (w.Weak && typeof w.Weak.record === "function") w.Weak.record(q, ok); } catch (e) {}
      try { if (w.NursinSRS && typeof w.NursinSRS.record === "function") w.NursinSRS.record(q, ok); } catch (e) {}
      try { d.dispatchEvent(new CustomEvent("nursin:answer", { detail: { qid: q.id, ok: ok, set: "quick5" } })); } catch (e) {}
      showResult(q, i, r, ok);
      if (S.timeUp) { finish(); return; }
    }, function (err) {
      if (!S || S.done || S.qs[S.i] !== q) return;
      S.busy = false;
      answerFailed((err && err.ar) || T("ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", "Vérification impossible. Réessaie."));
      if (S.timeUp) { finish(); }
    });
  }

  function answerFailed(msg) {
    var opts = body().querySelectorAll("[data-nq5opt]");
    for (var k = 0; k < opts.length; k++) opts[k].disabled = false;
    showErr(msg, false);
  }
  function showErr(msg, retry) {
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
    stopTimer();
    var h = '<div class="nq5sumh">' + T("خلصت المراجعة ✅", "Révision terminée ✅") + "</div>";
    h += '<p class="nq5note">✅ ' + S.right + T(" متقنة · ", " maîtrisées · ") + "❌ " + S.wrong + T(" بدها مراجعة", " à revoir");
    var used = 300 - Math.max(0, left);
    h += " · ⏱️ " + fmt(used) + "</p>";
    if (S.logs.length) {
      for (var i = 0; i < S.logs.length; i++) {
        var it = S.logs[i];
        h += '<div class="nq5row ' + (it.ok ? "ok" : "no") + '"><span class="nq5tag">' + (it.ok ? "✅ " + T("متقنة", "OK") : "❌ " + T("بدها مراجعة", "À revoir")) + '</span><span class="nq5tx">' + esc(it.q.q) + "</span></div>";
      }
    } else {
      h += '<p class="nq5note">' + T("ما جاوبت ولا سؤال هالمرة.", "Aucune question répondue cette fois.") + "</p>";
    }
    if (!S.logs.length && S.qs.length) h += '<p class="nq5note">' + T("في " + S.qs.length + " أسئلة جاهزة — جرّب مرة تانية.", S.qs.length + " questions prêtes — réessaie.") + "</p>";
    h += '<div class="nq5act">';
    if (S.wrong > 0) h += '<button type="button" class="nq5b pri" data-nq5again="wrong">🔁 ' + T("راجع يلي بدها مراجعة (" + S.wrong + ")", "Revoir les " + S.wrong + " à revoir") + "</button>";
    h += '<button type="button" class="nq5b" data-nq5again="new">🔄 ' + T("مراجعة جديدة", "Nouvelle révision") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + "</button></div>";
    body().innerHTML = h;
    var f = body().querySelector("[data-nq5again], [data-nq5close]"); if (f && f.focus) { try { f.focus(); } catch (e) {} }
  }

  function start(list) {
    stopTimer();
    S = { qs: list, i: 0, right: 0, wrong: 0, logs: [], busy: false, res: null, pick: -1, done: false, timeUp: false };
    left = 300;
    startTimer();
    if (!S.qs.length) {
      S.done = true; stopTimer();
      body().innerHTML = '<div class="nq5sumh">⚡ ' + T("مراجعة سريعة", "Révision éclair") + '</div><p class="nq5note">⚠️ ' + T("ما قدرنا نجيب أسئلة هلّق. جرّب بعد شوي.", "Impossible de charger les questions. Réessaie dans un instant.") + '</p><div class="nq5act"><button type="button" class="nq5b pri" data-nq5again="new">🔄 ' + T("جرّب كمان مرّة", "Réessayer") + '</button><button type="button" class="nq5b" data-nq5close="1">' + T("إغلاق", "Fermer") + "</button></div>";
      return;
    }
    renderQ();
  }

  function onBodyClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var o = t.closest("[data-nq5opt]");
    if (o) { pick(+o.getAttribute("data-nq5opt")); return; }
    if (t.closest("[data-nq5next]")) { next(); return; }
    var ag = t.closest("[data-nq5again]");
    if (ag) {
      var mode = ag.getAttribute("data-nq5again");
      if (mode === "wrong" && S) {
        var wl = [], i;
        for (i = 0; i < S.logs.length; i++) if (!S.logs[i].ok) wl.push(S.logs[i].q);
        if (wl.length) { start(wl); return; }
      }
      renderLoading();
      setTimeout(function () { start(pickSession()); }, 30);
      return;
    }
    if (t.closest("[data-nq5close]")) { close(); return; }
  }

  function onKey(e) {
    if (!ov || ov.hidden) return;
    var k = e.key || "";
    if (k === "Escape" || k === "Esc") { e.preventDefault(); close(); return; }
    if (e.type === "keydown") {
      var idx = "1234".indexOf(k); if (idx < 0) idx = "abcd".indexOf(k.toLowerCase());
      if (idx >= 0 && k.length === 1 && S && !S.done && !S.busy && !S.res) {
        var q = S.qs[S.i];
        if (q && q.o[idx] != null) { e.preventDefault(); pick(idx); return; }
      }
      if (k === "Enter" || k === " ") {
        var ae = d.activeElement;
        if (ae && ae.getAttribute && ae.getAttribute("data-nq5next") && S && S.res) { e.preventDefault(); next(); return; }
      }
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
    renderLoading();
    setTimeout(function () { if (ov && !ov.hidden) start(pickSession()); }, 20);
  }

  function close() {
    stopTimer();
    if (ov) ov.hidden = true;
    if (S) { S.done = true; S = null; }
    if (d.body) d.body.style.overflow = prevOverflow || "";
    d.removeEventListener("keydown", onKey, true);
    d.removeEventListener("keyup", onKey, true);
    if (btn) { btn.hidden = !!d.querySelector(".obx,.trov,.wncard,.hzsheet,.gsheet"); try { btn.focus(); } catch (e) {} }
  }

  w.NQuick5 = { open: open, close: close };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", build);
  else build();
})(window, document);
