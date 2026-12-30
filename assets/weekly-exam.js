/* 📅 «دورة الأسبوع» + «أخطائي بالدورة» + «📜 سجل الدورات» — assets/weekly-exam.js
   Weekly rotating 15-question official Lebanese LT exam loop powered by window.LT_EXAMS_QUIZ.
   Saves solved exams in nursin_weekly_history_v1 and supports «📝 إضافة لملاحظاتي» on every question.
   Strict ES5 (iOS 12 compatible). */
(function (w, d) {
  "use strict";
  if (w.NursinWeeklyExam) return;

  var EXAM_K = "nursin_weekly_exam_v1";
  var WRONG_K = "nursin_weekly_wrong_v1";
  var WRONG_CL_K = "nursin_weekly_cleared_v1";
  var HISTORY_K = "nursin_weekly_history_v1";
  var WEEK_SIZE = 15;
  var L4 = "abcd";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lsGet(k, def) {
    try { var v = JSON.parse(w.localStorage.getItem(k) || "null"); return v != null ? v : def; } catch (e) { return def; }
  }
  function lsSet(k, v) {
    try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function hash(s) {
    var h = 2166136261; s = String(s || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : (h * 16777619) | 0;
    }
    return h >>> 0;
  }

  function beirutWeekId() {
    var now = new Date();
    try {
      var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut", year: "numeric", month: "2-digit", day: "2-digit" }).format(now).split("-");
      now = new Date(Date.UTC(+parts[0], +parts[1] - 1, +parts[2]));
    } catch (e) {}
    var dayNum = now.getUTCDay() || 7;
    now.setUTCDate(now.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
    var weekNo = Math.ceil((((now - yearStart) / 86400000) + 1) / 7);
    return now.getUTCFullYear() + "-W" + (weekNo < 10 ? "0" : "") + weekNo;
  }

  function ensureBank(cb) {
    if (w.LT_EXAMS_QUIZ) { cb(w.LT_EXAMS_QUIZ); return; }
    var existing = d.querySelector('script[data-ltbank="1"]');
    if (existing) {
      var tm = setInterval(function () {
        if (w.LT_EXAMS_QUIZ) { clearInterval(tm); cb(w.LT_EXAMS_QUIZ); }
      }, 80);
      setTimeout(function () { clearInterval(tm); cb(w.LT_EXAMS_QUIZ || null); }, 8000);
      return;
    }
    var sc = d.createElement("script");
    sc.src = "assets/lt-exams-quiz.js?v=20261212b";
    sc.setAttribute("data-ltbank", "1");
    sc.onload = function () { cb(w.LT_EXAMS_QUIZ || null); };
    sc.onerror = function () { cb(null); };
    (d.head || d.body || d.documentElement).appendChild(sc);
  }

  function flattenBank(bank) {
    var out = [];
    if (!bank) return out;
    var keys = Object.keys(bank);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], ex = bank[k];
      if (!ex || !ex.qs || !ex.qs.length) continue;
      for (var j = 0; j < ex.qs.length; j++) {
        var q = ex.qs[j];
        if (!q || !q.q || !q.o || q.o.length < 2) continue;
        if (q.a == null && !q.id) continue;
        out.push({
          qid: k + "#" + j,
          id: q.id || "",
          examKey: k,
          examTitle: ex.title || k,
          q: q.q,
          o: q.o.slice(),
          a: q.a == null ? null : q.a,
          multi: !!q.multi || Array.isArray(q.a),
          x: q.x || "",
          _src: q
        });
      }
    }
    return out;
  }

  function hydrateItems(items, cb) {
    var N = w.Nursin, todo = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it && it.a == null && (it.id || it.qid)) todo.push(it);
    }
    if (!todo.length || !N || typeof N.checkAnswer !== "function") { cb(); return; }
    var left = todo.length, called = false;
    function fin() { if (called) return; called = true; cb(); }
    todo.forEach(function (it) {
      Promise.resolve().then(function () { return N.checkAnswer(it.id || it.qid, -1); }).then(function (r) {
        if (r) {
          if (r.a != null) it.a = Array.isArray(r.a) ? r.a.slice().sort(function (x, y) { return x - y; }) : r.a;
          if (r.x != null) it.x = r.x;
          if (r.why) it.why = r.why;
          if (it._src) { it._src.a = it.a; if (it.x) it._src.x = it.x; if (it.why) it._src.why = it.why; }
        }
      }, function () {}).then(function () { if (--left === 0) fin(); });
    });
  }

  function pickWeeklySet(bank, weekId) {
    var all = flattenBank(bank);
    if (!all.length) return [];
    var scored = all.map(function (item) {
      return { item: item, h: hash(weekId + "::" + item.qid) };
    });
    scored.sort(function (a, b) { return a.h - b.h; });
    return scored.slice(0, Math.min(WEEK_SIZE, scored.length)).map(function (x) { return x.item; });
  }

  function getWrongList() {
    var map = lsGet(WRONG_K, {});
    var out = [];
    var ks = Object.keys(map);
    for (var i = 0; i < ks.length; i++) {
      if (map[ks[i]] && map[ks[i]].q) out.push(map[ks[i]]);
    }
    out.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return out;
  }

  function getHistoryList() {
    var list = lsGet(HISTORY_K, []);
    return Array.isArray(list) ? list : [];
  }

  function saveHistory(wk, items, st) {
    var list = getHistoryList();
    var sc = 0;
    var qsOut = [];
    for (var i = 0; i < items.length; i++) {
      var q = items[i], pk = st.ans ? st.ans[i] : null;
      var ok = pk != null && isOkPick(q, pk);
      if (ok) sc++;
      qsOut.push({
        qid: q.qid || String(hash(q.q)),
        id: q.id || "",
        examTitle: q.examTitle || "دورة رسمية LT",
        q: q.q,
        o: q.o,
        a: q.a,
        multi: !!q.multi,
        x: q.x || "",
        picked: pk,
        ok: ok
      });
    }
    var rec = {
      id: wk + "_" + Date.now(),
      weekId: wk,
      ts: Date.now(),
      score: sc,
      total: items.length,
      pct: items.length ? Math.round((sc / items.length) * 100) : 0,
      items: qsOut
    };
    list.unshift(rec);
    if (list.length > 40) list = list.slice(0, 40);
    lsSet(HISTORY_K, list);
    try { d.dispatchEvent(new CustomEvent("nursin:weekly-update")); } catch (e) {}
  }

  function recordWrong(item, ok) {
    var map = lsGet(WRONG_K, {});
    var key = item.qid || String(hash(item.q));
    if (ok) {
      if (map[key]) { delete map[key]; lsSet(WRONG_K, map); }
      var cl = lsGet(WRONG_CL_K, {});
      cl[key] = Date.now();
      lsSet(WRONG_CL_K, cl);
    } else {
      map[key] = {
        qid: key,
        id: item.id || "",
        examTitle: item.examTitle || "دورة رسمية LT",
        q: item.q,
        o: item.o,
        a: item.a,
        multi: !!item.multi,
        x: item.x || "",
        ts: Date.now()
      };
      lsSet(WRONG_K, map);
    }
    if (w.Weak && typeof w.Weak.record === "function" && item && item.q) {
      try {
        w.Weak.record({ id: key, q: item.q, t: item.examKey || "cardio" }, !!ok);
      } catch (e) {}
    }
    try { d.dispatchEvent(new CustomEvent("nursin:weekly-update")); } catch (e) {}
  }

  function isOkPick(q, k) {
    if (!q.multi && !Array.isArray(q.a)) return k === q.a;
    if (!Array.isArray(k)) return false;
    var a = (Array.isArray(q.a) ? q.a : [q.a]).slice().sort(function (x, y) { return x - y; });
    var ks = k.slice().sort(function (x, y) { return x - y; });
    if (a.length !== ks.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== ks[i]) return false;
    return true;
  }

  function openNoteForQ(q) {
    if (!q) return;
    var meta = {
      refType: "q",
      refId: q.qid || ("wk_" + hash(q.q)),
      refText: q.q,
      subject: "other",
      lesson: q.examTitle || "دورة الأسبوع LT"
    };
    if (w.NursinNotes && w.NursinNotes.open) {
      w.NursinNotes.open(meta);
      return;
    }
    var sc = d.createElement("script");
    sc.src = "assets/notes.js?v=20261213f";
    sc.onload = function () {
      if (w.NursinNotes && w.NursinNotes.open) w.NursinNotes.open(meta);
    };
    (d.head || d.body || d.documentElement).appendChild(sc);
  }

  function fmtDate(ts) {
    try {
      return new Intl.DateTimeFormat("ar-LB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(ts));
    } catch (e) {
      return new Date(ts).toLocaleDateString();
    }
  }

  function getStatus() {
    var wk = beirutWeekId();
    var st = lsGet(EXAM_K, {});
    var cur = st[wk] || { idx: 0, ans: {}, done: false, score: 0, total: WEEK_SIZE };
    var wrongCount = getWrongList().length;
    var histCount = getHistoryList().length;
    var answered = cur.ans ? Object.keys(cur.ans).length : 0;
    return {
      weekId: wk,
      done: !!cur.done,
      answered: answered,
      total: cur.total || WEEK_SIZE,
      score: cur.score || 0,
      wrongCount: wrongCount,
      histCount: histCount
    };
  }

  function injectCss() {
    if (d.getElementById("wkexam-css")) return;
    var s = d.createElement("style");
    s.id = "wkexam-css";
    s.textContent =
      ".wk-card{padding:16px 18px;border-radius:22px;background:rgba(255,255,255,.88);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1.5px solid rgba(255,255,255,.96);box-shadow:0 16px 38px rgba(15,23,42,.08);font-family:'Cairo',system-ui,sans-serif;color:#0f292e}" +
      "html[data-theme='night'] .wk-card{background:rgba(15,23,42,.84);border-color:rgba(94,234,212,.22);color:#ecfeff}" +
      ".wk-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}" +
      ".wk-hd b{font-size:15px;font-weight:900}" +
      ".wk-badge{font-size:11px;font-weight:800;padding:3px 10px;border-radius:999px;background:rgba(13,148,136,.14);color:#0f766e}" +
      ".wk-badge.warn{background:rgba(245,158,11,.16);color:#b45309}" +
      ".wk-badge.ok{background:rgba(16,185,129,.18);color:#047857}" +
      "html[data-theme='night'] .wk-badge{color:#5eead4;background:rgba(94,234,212,.14)}" +
      ".wk-bar{height:7px;border-radius:99px;background:rgba(15,23,42,.08);overflow:hidden;margin:8px 0 10px}" +
      "html[data-theme='night'] .wk-bar{background:rgba(255,255,255,.12)}" +
      ".wk-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#0d9488,#10b981)}" +
      ".wk-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}" +
      ".wk-btn{flex:1;min-width:120px;padding:9px 12px;border-radius:14px;border:1px solid rgba(13,148,136,.24);background:#fff;color:#0f766e;font:800 12.5px/1.2 'Cairo',sans-serif;cursor:pointer;text-align:center}" +
      ".wk-btn.pri{background:linear-gradient(135deg,#0d9488,#0f766e);color:#fff;border-color:transparent}" +
      ".wk-btn.sm{flex:0 0 auto;min-width:0;padding:6px 10px;font-size:11.5px;border-radius:10px}" +
      "html[data-theme='night'] .wk-btn{background:rgba(255,255,255,.08);color:#5eead4;border-color:rgba(94,234,212,.28)}" +
      "html[data-theme='night'] .wk-btn.pri{background:linear-gradient(135deg,#0d9488,#14b8a6);color:#fff}" +
      ".wk-bd{position:fixed;inset:0;z-index:96;background:rgba(15,23,42,.42);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Cairo',system-ui,sans-serif}" +
      ".wk-mod{width:100%;max-width:600px;max-height:88vh;display:flex;flex-direction:column;border-radius:26px;background:rgba(255,255,255,.96);border:1.5px solid #fff;box-shadow:0 24px 64px rgba(15,23,42,.24);overflow:hidden;color:#0f292e}" +
      "html[data-theme='night'] .wk-mod{background:rgba(10,30,34,.96);border-color:rgba(94,234,212,.25);color:#ecfeff}" +
      ".wk-mhd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 16px;border-bottom:1px solid rgba(15,118,110,.12)}" +
      ".wk-mbody{flex:1;overflow-y:auto;padding:16px}" +
      ".wk-opt{display:flex;align-items:flex-start;gap:9px;width:100%;text-align:start;padding:10px 12px;margin:6px 0;border-radius:14px;border:1px solid rgba(13,148,136,.22);background:#fff;color:inherit;font:700 13px/1.45 'Cairo',sans-serif;cursor:pointer}" +
      "html[data-theme='night'] .wk-opt{background:rgba(255,255,255,.07)}" +
      ".wk-opt.ok{background:rgba(16,185,129,.22);border-color:#10b981}" +
      ".wk-opt.bad{background:rgba(239,68,68,.2);border-color:#ef4444}" +
      ".wk-opt.msel{background:rgba(13,148,136,.15);border-color:#0d9488}" +
      ".wk-exp{margin-top:10px;padding:10px 12px;border-radius:14px;background:rgba(240,253,250,.92);border:1px solid rgba(13,148,136,.2);font-size:13px;line-height:1.6}" +
      "html[data-theme='night'] .wk-exp{background:rgba(255,255,255,.06)}" +
      ".wk-hcard{padding:12px;border-radius:16px;border:1px solid rgba(13,148,136,.22);background:rgba(240,253,250,.55);margin-bottom:10px}" +
      "html[data-theme='night'] .wk-hcard{background:rgba(255,255,255,.05);border-color:rgba(94,234,212,.2)}" +
      ".wk-hq{padding:10px;border-radius:12px;background:rgba(255,255,255,.8);border:1px solid rgba(15,23,42,.08);margin-top:8px;font-size:12.5px}" +
      "html[data-theme='night'] .wk-hq{background:rgba(15,23,42,.7);border-color:rgba(94,234,212,.15)}";
    (d.head || d.documentElement).appendChild(s);
  }

  function renderHistory(hostEl, onClose) {
    var list = getHistoryList();
    if (!list.length) {
      hostEl.innerHTML =
        '<div style="text-align:center;padding:18px">' +
          '<p style="font-size:28px;margin:0 0 8px">📜</p>' +
          '<p style="font-weight:800;margin:0 0 12px">بعد ما خلّصت أي دورة أسبوعية لهلّق — حلّ أول دورة لتنسجل هون مع مراجعة كل أسئلتها.</p>' +
          '<button type="button" class="wk-btn pri" id="wk-go-week">🚀 ابدأ دورة الأسبوع</button>' +
        '</div>';
      var gw = hostEl.querySelector("#wk-go-week");
      if (gw) gw.addEventListener("click", function () { renderRunner(hostEl, "week", onClose); });
      return;
    }

    hostEl.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
        '<b>📜 سجل الدورات المحلولة (' + list.length + ')</b>' +
        '<button type="button" class="wk-btn sm" id="wk-back-week">📅 دورة الأسبوع</button>' +
      '</div>' +
      list.map(function (rec, idx) {
        var qsHtml = (rec.items || []).map(function (q, qi) {
          var aa = Array.isArray(q.a) ? q.a : [q.a];
          var rightTxt = aa.map(function (ix) { return (q.o || [])[ix] || ""; }).join(" + ");
          return '<div class="wk-hq">' +
            '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">' +
              '<p style="margin:0 0 4px;font-weight:800">' + (q.ok ? "✅" : "❌") + " " + esc(q.q) + '</p>' +
              '<button type="button" class="wk-btn sm" data-wkhnote="' + idx + ":" + qi + '">📝 لملاحظاتي</button>' +
            '</div>' +
            '<p style="margin:2px 0;color:#047857;font-weight:700">الجواب الصح: ' + esc(rightTxt) + '</p>' +
            (q.x ? '<p style="margin:2px 0;opacity:.85">' + esc(q.x) + '</p>' : "") +
          '</div>';
        }).join("");
        return '<details class="wk-hcard"' + (idx === 0 ? " open" : "") + '>' +
          '<summary style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:800">' +
            '<span>📅 ' + esc(rec.weekId) + " · <small style='opacity:.75'>" + esc(fmtDate(rec.ts)) + "</small></span>" +
            '<span class="wk-badge ' + (rec.pct >= 80 ? "ok" : "warn") + '">' + rec.score + "/" + rec.total + " (" + rec.pct + "٪)</span>" +
          '</summary>' +
          qsHtml +
        '</details>';
      }).join("");

    var bw = hostEl.querySelector("#wk-back-week");
    if (bw) bw.addEventListener("click", function () { renderRunner(hostEl, "week", onClose); });
    var nbs = hostEl.querySelectorAll("[data-wkhnote]");
    for (var i = 0; i < nbs.length; i++) {
      nbs[i].addEventListener("click", function () {
        var ps = this.getAttribute("data-wkhnote").split(":");
        var rec = list[+ps[0]], q = rec && rec.items ? rec.items[+ps[1]] : null;
        if (q) openNoteForQ(q);
      });
    }
  }

  function renderRunner(hostEl, mode, onClose) {
    injectCss();
    if (mode === "history") {
      renderHistory(hostEl, onClose);
      return;
    }
    hostEl.innerHTML = '<p class="small" style="text-align:center;padding:20px">⏳ عم نحمّل أسئلة الدورة الرسمية…</p>';
    ensureBank(function (bank) {
      var wk = beirutWeekId();
      var isWrong = mode === "wrong";
      var items = isWrong ? getWrongList() : pickWeeklySet(bank, wk);
      if (!items.length) {
        hostEl.innerHTML =
          '<div style="text-align:center;padding:18px">' +
            '<p style="font-size:28px;margin:0 0 8px">' + (isWrong ? "🎉" : "😕") + "</p>" +
            "<p style=\"font-weight:800;margin:0 0 12px\">" + (isWrong ? "ما عندك أي أخطاء مسجّلة بالدورة حالياً!" : "تعذّر تحميل بنك الدورات الرسمية حالياً.") + "</p>" +
            (onClose ? '<button type="button" class="wk-btn pri" id="wk-close-empty">رجوع</button>' : "") +
          "</div>";
        var ce = hostEl.querySelector("#wk-close-empty");
        if (ce && onClose) ce.addEventListener("click", onClose);
        return;
      }

      hydrateItems(items, function () {
      var allSt = lsGet(EXAM_K, {});
      var st = !isWrong ? (allSt[wk] || { idx: 0, ans: {}, done: false, score: 0, total: items.length, histSaved: false }) : { idx: 0, ans: {}, done: false, score: 0, total: items.length };
      var curIdx = (!isWrong && st.done) ? items.length : Math.max(0, Math.min(items.length - 1, st.idx | 0));
      var mPick = [];
      var wrongView = "quiz";
      var fcIdx = 0;
      var fcFlipped = false;

      function speakWrongCard(q, flipped, btn) {
        if (!w.speechSynthesis || typeof w.SpeechSynthesisUtterance !== "function") {
          if (btn) btn.textContent = "🔇 غير مدعوم";
          return;
        }
        if (w.speechSynthesis.speaking) {
          w.speechSynthesis.cancel();
          if (btn) btn.textContent = "🔊 اسمع";
          return;
        }
        var aa = Array.isArray(q.a) ? q.a : [q.a];
        var rightTxt = aa.map(function (ix) { return (q.o || [])[ix] || ""; }).join(" و ");
        var txt = "السؤال: " + q.q;
        if (flipped) txt += ". الجواب الصحيح: " + rightTxt + (q.x ? ". التوضيح: " + q.x : "");
        var utt = new w.SpeechSynthesisUtterance(txt);
        utt.lang = "ar-LB";
        utt.rate = 0.96;
        utt.onend = function () { if (btn) btn.textContent = "🔊 اسمع"; };
        utt.onerror = function () { if (btn) btn.textContent = "🔊 اسمع"; };
        if (btn) btn.textContent = "⏹ إيقاف";
        w.speechSynthesis.cancel();
        w.speechSynthesis.speak(utt);
      }

      function saveWeek() {
        if (isWrong) return;
        var sc = 0;
        for (var i = 0; i < items.length; i++) {
          if (st.ans[i] != null && isOkPick(items[i], st.ans[i])) sc++;
        }
        st.score = sc;
        st.total = items.length;
        st.idx = curIdx;
        st.done = Object.keys(st.ans).length >= items.length;
        if (st.done && !st.histSaved) {
          st.histSaved = true;
          saveHistory(wk, items, st);
        }
        allSt[wk] = st;
        lsSet(EXAM_K, allSt);
        try { d.dispatchEvent(new CustomEvent("nursin:weekly-update")); } catch (e) {}
      }

      function draw() {
        var modeSwitchHtml = isWrong
          ? '<div style="display:flex;gap:6px;margin-bottom:10px">' +
              '<button type="button" class="wk-btn sm' + (wrongView === "quiz" ? " pri" : "") + '" id="wk-wv-quiz">📝 حلّ الأسئلة</button>' +
              '<button type="button" class="wk-btn sm' + (wrongView === "cards" ? " pri" : "") + '" id="wk-wv-cards">🃏 بطاقات صوتية (' + items.length + ')</button>' +
            '</div>'
          : "";

        if (isWrong && wrongView === "cards") {
          if (fcIdx >= items.length) fcIdx = 0;
          var fq = items[fcIdx];
          var faa = Array.isArray(fq.a) ? fq.a : [fq.a];
          var fRight = faa.map(function (ix) { return (fq.o || [])[ix] || ""; }).join(" + ");
          hostEl.innerHTML =
            modeSwitchHtml +
            '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;opacity:.85;margin-bottom:8px">' +
              '<span>' + esc(fq.examTitle) + '</span>' +
              '<span style="display:flex;align-items:center;gap:6px"><span>بطاقة ' + (fcIdx + 1) + ' / ' + items.length + '</span><button type="button" class="wk-btn sm" id="wk-fc-tts">🔊 اسمع</button></span>' +
            '</div>' +
            '<div class="wk-hcard" style="padding:14px">' +
              '<p style="font-size:14.5px;font-weight:800;line-height:1.6;margin:0 0 10px">' + esc(fq.q) + '</p>' +
              (fcFlipped
                ? '<div class="wk-exp" style="margin-top:0"><b>✅ الجواب الصح:</b> ' + esc(fRight) + (fq.x ? '<br><br><b>💡 التوضيح:</b> ' + esc(fq.x) : '') + '</div>'
                : '<button type="button" class="wk-btn pri" id="wk-fc-flip" style="width:100%">👁️ اكشف الجواب والتوضيح</button>') +
            '</div>' +
            '<div class="wk-acts">' +
              '<button type="button" class="wk-btn sm" id="wk-fc-note">📝 لملاحظاتي</button>' +
              '<button type="button" class="wk-btn sm" id="wk-fc-clear">✅ فهمتها (شيل من أخطائي)</button>' +
              '<button type="button" class="wk-btn pri" id="wk-fc-next">التالي ←</button>' +
            '</div>';
          var wvq = hostEl.querySelector("#wk-wv-quiz");
          if (wvq) wvq.addEventListener("click", function () { wrongView = "quiz"; draw(); });
          var ftt = hostEl.querySelector("#wk-fc-tts");
          if (ftt) ftt.addEventListener("click", function () { speakWrongCard(fq, fcFlipped, ftt); });
          var ffl = hostEl.querySelector("#wk-fc-flip");
          if (ffl) ffl.addEventListener("click", function () { fcFlipped = true; draw(); });
          var fnt = hostEl.querySelector("#wk-fc-note");
          if (fnt) fnt.addEventListener("click", function () { openNoteForQ(fq); });
          var fcl = hostEl.querySelector("#wk-fc-clear");
          if (fcl) fcl.addEventListener("click", function () {
            recordWrong(fq, true);
            items.splice(fcIdx, 1);
            fcFlipped = false;
            if (!items.length) { renderRunner(hostEl, "wrong", onClose); return; }
            if (fcIdx >= items.length) fcIdx = 0;
            draw();
          });
          var fnx = hostEl.querySelector("#wk-fc-next");
          if (fnx) fnx.addEventListener("click", function () {
            fcFlipped = false;
            fcIdx = (fcIdx + 1) % items.length;
            draw();
          });
          return;
        }

        if (st.done && curIdx >= items.length) {
          var sc = 0;
          for (var i = 0; i < items.length; i++) if (isOkPick(items[i], st.ans[i])) sc++;
          var pct = Math.round((sc / items.length) * 100);
          hostEl.innerHTML =
            '<div style="text-align:center;padding:14px">' +
              '<p style="font-size:32px;margin:0 0 6px">' + (pct >= 80 ? "🏆" : pct >= 55 ? "👏" : "💪") + " <b>" + sc + " / " + items.length + " (" + pct + "٪)</b></p>" +
              '<p style="font-size:13.5px;margin:0 0 14px">' + (pct >= 80 ? "ممتاز! جاهز للـ LT بهالأسبوع وانحفظت الدورة بالسجل." : "كل غلطة تسجّلت تلقائياً بقسم «أخطائي بالدورة» وبوضع التعلّم والإتقان لتراجعها.") + "</p>" +
              '<div class="wk-acts">' +
                '<button type="button" class="wk-btn" id="wk-retry">🔁 عيد الدورة</button>' +
                '<button type="button" class="wk-btn" id="wk-gohist">📜 سجل الدورات (' + getHistoryList().length + ')</button>' +
                (getWrongList().length ? '<button type="button" class="wk-btn pri" id="wk-gowrong">🎯 راجع أخطائي (' + getWrongList().length + ")</button>" : "") +
              "</div>" +
            "</div>";
          var rt = hostEl.querySelector("#wk-retry");
          if (rt) rt.addEventListener("click", function () {
            st = { idx: 0, ans: {}, done: false, score: 0, total: items.length, histSaved: false };
            curIdx = 0; saveWeek(); draw();
          });
          var gh = hostEl.querySelector("#wk-gohist");
          if (gh) gh.addEventListener("click", function () { renderHistory(hostEl, onClose); });
          var gw = hostEl.querySelector("#wk-gowrong");
          if (gw) gw.addEventListener("click", function () { renderRunner(hostEl, "wrong", onClose); });
          return;
        }

        var q = items[curIdx];
        var picked = st.ans[curIdx];
        var isM = !!q.multi || Array.isArray(q.a);
        var aa = Array.isArray(q.a) ? q.a : [q.a];
        var pa = Array.isArray(picked) ? picked : (picked != null ? [picked] : []);
        var pctBar = Math.round(((curIdx + (picked != null ? 1 : 0)) / items.length) * 100);

        hostEl.innerHTML =
          modeSwitchHtml +
          '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;opacity:.85;margin-bottom:6px;gap:6px;flex-wrap:wrap">' +
            "<span>" + esc(q.examTitle) + "</span>" +
            '<span style="display:flex;align-items:center;gap:6px"><span>سؤال ' + (curIdx + 1) + " / " + items.length + '</span><button type="button" class="wk-btn sm" id="wk-note-q">📝 إضافة لملاحظاتي</button></span>' +
          "</div>" +
          '<div class="wk-bar"><i style="width:' + Math.max(4, pctBar) + '%"></i></div>' +
          '<p style="font-size:14.5px;font-weight:800;line-height:1.55;margin:0 0 10px">' + esc(q.q) + "</p>" +
          (isM && picked == null ? '<p class="small" style="font-weight:700;color:#0f766e;margin:0 0 6px">☑️ اختار كل الإجابات الصح ثم اكبس تأكيد</p>' : "") +
          (q.o || []).map(function (opt, oi) {
            var cls = picked == null ? (isM && mPick.indexOf(oi) > -1 ? " msel" : "") : (aa.indexOf(oi) > -1 ? " ok" : pa.indexOf(oi) > -1 ? " bad" : "");
            return '<button type="button" class="wk-opt' + cls + '" data-wko="' + oi + '"' + (picked != null ? " disabled" : "") + '><span style="font-weight:900;opacity:.7">' + L4.charAt(oi) + ".</span><span>" + esc(opt) + "</span></button>";
          }).join("") +
          (isM && picked == null ? '<p style="margin:8px 0 0"><button type="button" class="wk-btn pri" id="wk-msub"' + (mPick.length ? "" : " disabled") + ">✅ تأكيد الإجابة</button></p>" : "") +
          (picked != null ? '<div class="wk-exp">' + (isOkPick(q, picked) ? "✅ <b>صح!</b> " : "❌ <b>توضيح:</b> ") + esc(q.x || "") + "</div>" : "") +
          '<div class="wk-acts" style="margin-top:12px">' +
            (picked != null ? '<button type="button" class="wk-btn pri" id="wk-next">' + (curIdx + 1 < items.length ? "السؤال التالي ←" : "🏁 عرض النتيجة") + "</button>" : "") +
          "</div>";

        var wvc = hostEl.querySelector("#wk-wv-cards");
        if (wvc) wvc.addEventListener("click", function () { wrongView = "cards"; fcFlipped = false; draw(); });
        var nq = hostEl.querySelector("#wk-note-q");
        if (nq) nq.addEventListener("click", function () { openNoteForQ(q); });

        var opts = hostEl.querySelectorAll("[data-wko]");
        for (var i = 0; i < opts.length; i++) {
          opts[i].addEventListener("click", function () {
            if (picked != null) return;
            var oi = +this.getAttribute("data-wko");
            if (isM) {
              var mi = mPick.indexOf(oi);
              if (mi > -1) mPick.splice(mi, 1); else mPick.push(oi);
              draw();
              return;
            }
            if (q.a != null) {
              st.ans[curIdx] = oi;
              recordWrong(q, isOkPick(q, oi));
              saveWeek();
              draw();
              return;
            }
            var Nw = w.Nursin;
            if (!Nw || typeof Nw.checkAnswer !== "function") return;
            Nw.checkAnswer(q.id || q.qid, oi).then(function (r) {
              if (r) { if (r.a != null) q.a = r.a; if (r.x != null) q.x = r.x; if (r.why) q.why = r.why; }
              st.ans[curIdx] = oi;
              recordWrong(q, isOkPick(q, oi));
              saveWeek();
              draw();
            }, function () {});
          });
        }
        var ms = hostEl.querySelector("#wk-msub");
        if (ms) ms.addEventListener("click", function () {
          if (!mPick.length || picked != null) return;
          var pk = mPick.slice().sort(function (a, b) { return a - b; });
          mPick = [];
          if (q.a != null) {
            st.ans[curIdx] = pk;
            recordWrong(q, isOkPick(q, pk));
            saveWeek();
            draw();
            return;
          }
          var Nm = w.Nursin;
          if (!Nm || typeof Nm.checkAnswer !== "function") return;
          Nm.checkAnswer(q.id || q.qid, pk).then(function (r) {
            if (r) { if (r.a != null) q.a = Array.isArray(r.a) ? r.a.slice().sort(function (x, y) { return x - y; }) : r.a; if (r.x != null) q.x = r.x; if (r.why) q.why = r.why; }
            st.ans[curIdx] = pk;
            recordWrong(q, isOkPick(q, pk));
            saveWeek();
            draw();
          }, function () {});
        });
        var nx = hostEl.querySelector("#wk-next");
        if (nx) nx.addEventListener("click", function () {
          mPick = [];
          if (curIdx + 1 < items.length) { curIdx++; saveWeek(); draw(); }
          else { st.done = true; curIdx = items.length; saveWeek(); draw(); }
        });
      }
      draw();
      });
    });
  }

  function openModal(mode) {
    injectCss();
    var old = d.getElementById("wk-bd"); if (old) old.remove();
    var bd = d.createElement("div");
    bd.id = "wk-bd";
    bd.className = "wk-bd";
    var ttl = mode === "wrong" ? "🎯 أخطائي بالدورة الرسمية" : mode === "history" ? "📜 سجل الدورات المحلولة" : "📅 دورة الأسبوع الرسمية (LT)";
    bd.innerHTML =
      '<div class="wk-mod" role="dialog" aria-modal="true">' +
        '<div class="wk-mhd"><b>' + ttl + '</b><button type="button" class="tc-x" id="wk-x" style="width:32px;height:32px;border-radius:50%;border:0;background:rgba(15,23,42,.08);cursor:pointer">✕</button></div>' +
        '<div class="wk-mbody" id="wk-mbody"></div>' +
      "</div>";
    d.body.appendChild(bd);
    function close() { bd.remove(); }
    d.getElementById("wk-x").addEventListener("click", close);
    bd.addEventListener("click", function (e) { if (e.target === bd) close(); });
    renderRunner(d.getElementById("wk-mbody"), mode || "week", close);
  }

  function renderCard(hostEl) {
    if (!hostEl) return;
    injectCss();
    function paintCard() {
      var st = getStatus();
      var pct = Math.round((st.answered / Math.max(1, st.total)) * 100);
      var badge = st.done
        ? '<span class="wk-badge ok">✅ خلّصت (' + st.score + "/" + st.total + ")</span>"
        : st.answered > 0
        ? '<span class="wk-badge">' + st.answered + "/" + st.total + " سؤال</span>"
        : '<span class="wk-badge warn">' + st.total + " سؤال LT</span>";
      hostEl.innerHTML =
        '<div class="wk-card">' +
          '<div class="wk-hd"><b>📅 دورة الأسبوع الرسمية</b>' + badge + "</div>" +
          '<p class="small" style="margin:0;opacity:.85">أسئلة دورات LT لبنانية مختارة لهالأسبوع (' + esc(st.weekId) + ") مع شرح طبي فوري.</p>" +
          '<div class="wk-bar"><i style="width:' + Math.max(4, pct) + '%"></i></div>' +
          '<div class="wk-acts">' +
            '<button type="button" class="wk-btn pri" data-wkgo="week">' + (st.done ? "🔁 مراجعة دورة الأسبوع" : st.answered ? "▶ كمّل الدورة" : "🚀 ابدأ دورة الأسبوع") + "</button>" +
            (st.wrongCount ? '<button type="button" class="wk-btn" data-wkgo="wrong">🎯 أخطائي (' + st.wrongCount + ")</button>" : "") +
            '<button type="button" class="wk-btn" data-wkgo="history">📜 سجل الدورات (' + st.histCount + ")</button>" +
          "</div>" +
        "</div>";
    }
    paintCard();
    hostEl.onclick = function (e) {
      var b = e.target.closest && e.target.closest("[data-wkgo]");
      if (b) openModal(b.getAttribute("data-wkgo"));
    };
    if (!hostEl.getAttribute("data-wklistened")) {
      hostEl.setAttribute("data-wklistened", "1");
      d.addEventListener("nursin:weekly-update", function () { if (d.body.contains(hostEl)) paintCard(); });
    }
  }

  w.NursinWeeklyExam = {
    getStatus: getStatus,
    getHistoryList: getHistoryList,
    renderCard: renderCard,
    renderInline: renderRunner,
    openModal: openModal
  };
})(window, document);
