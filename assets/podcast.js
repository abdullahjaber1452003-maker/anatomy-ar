/* 🎙️ «بودكاست التمريض» — حلقات يومية تلقائية طويلة (١٥–٢٠ دقيقة) عبر الذكاء الاصطناعي (Worker الموقع) + أرشيف جاهز.
   • كل يوم بتوقيت بيروت بيختار درس جديد تلقائياً من كل دروس الموقع (NLESSONS.list)، مع أولوية لمواد الامتحان القريب.
   • بيولّد حوار بودكاست طويل وممتع بين «الأستاذ عثمان» و«سارة» على ٤ فصول متتالية (١٥–٢٠ دقيقة استماع):
     ١) المقدمة والأساسيات  ٢) التفاصيل السريرية  ٣) حالة مريض ودور التمريض  ٤) فخاخ الامتحان والملخّص + سؤال تثبيت.
   • أول ما يجهز الفصل الأول (خلال ثواني) بيقدر الطالب يبلّش يسمع فوراً، وباقي الفصول بتتجهّز بالخلفية وتنضاف تلقائياً.
   • بيحفظ مكان التوقّف بكل حلقة (ويتزامن سحابياً عبر sync.js)، وبيدعم ملفات MP3 أو الصوت الطبيعي عبر Worker (/tts)
     مع سرعة هادية/عادية/سريعة، وصوت الجهاز فقط كخيار احتياطي أوفلاين. */
(function (w, d) {
  "use strict";
  var API = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";
  var VOICE_API = API.replace(/\/+$/, "") + "/tts";
  var PK = "nursin_pod_v1", AIK = "nursin_pod_ai_v1", POSK = "nursin_pod_pos_v1", RATEK = "nursin_pod_rate_v1", LASTK = "nursin_pod_last_v1";
  var SPEEDS = ["slow", "normal", "fast"];
  var SPEED_NUM = { slow: 0.9, normal: 1.0, fast: 1.25 };
  var SPEED_LBL = { slow: "هادية", normal: "عادية", fast: "سريعة" };
  var CHAPTERS = [
    { id: 1, name: "١. المقدمة والأساسيات والمصطلحات", prompt: "ابدأوا حلقة بودكاست تمريضي طبيعي وممتع باللهجة اللبنانية المبسطة والمفهومة مع المصطلحات الفرنسية الطبية ومعناها بالعربي. هذا هو الفصل الأول (المقدمة والأساسيات): ترحيب سريع من سارة بالأستاذ عثمان، شرح الفكرة الأساسية للدرس بأسلوب قصصي واضح، وأهم المصطلحات الفرنسية ومعانيها. اكتب ١٤ إلى ١٦ تبادل حواري غني ومفصّل (كل مداخلة ٢ إلى ٤ جمل واضحة)." },
    { id: 2, name: "٢. التفاصيل السريرية والأعراض والأرقام", prompt: "كمّلوا نفس حلقة البودكاست — هذا الفصل الثاني (التفاصيل السريرية): ادخلوا بعمق بالأعراض، الأسباب، الآلية، الأرقام أو القيم الطبيعية، والفروقات الأساسية بالدرس مع أمثلة سهلة للتذكر. لا تعيدوا الترحيب. اكتب ١٤ إلى ١٦ تبادل حواري غني ومفصّل (كل مداخلة ٢ إلى ٤ جمل)." },
    { id: 3, name: "٣. حالة مريض واقعية والدور التمريضي", prompt: "كمّلوا نفس حلقة البودكاست — هذا الفصل الثالث (تطبيق سريري بالمستشفى): الأستاذ عثمان يطرح حالة مريض واقعية من الطوارئ أو القسم مرتبطة بهذا الدرس، وسارة تسأله خطوة بخطوة عن الدور التمريضي، المراقبة، الأولويات، والأدوية أو التدخلات اللازمة. اكتب ١٤ إلى ١٦ تبادل حواري غني ومفصّل (كل مداخلة ٢ إلى ٤ جمل)." },
    { id: 4, name: "٤. فخاخ الامتحان والملخّص الذهبي", prompt: "اختموا حلقة البودكاست — هذا الفصل الرابع والأخير (فخاخ الامتحان والملخّص): أشهر الأخطاء والأسئلة التي تأتي في امتحانات التمريض على هذا الدرس، طرق حفظ ذكية وسريعة، ملخّص من ٣ نقاط ذهبية، ووداع لطيف من عثمان وسارة. اكتب ١٢ إلى ١٤ تبادل حواري، ثم في آخر سطرين أضف سؤال اختيار من متعدد بصيغة JSON حرفياً هكذا: QUIZ:{\"q\":\"السؤال\",\"o\":[\"خيار 1\",\"خيار 2\",\"خيار 3\"],\"a\":0,\"x\":\"شرح قصير\"}" }
  ];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function qparam(k) {
    try {
      var m = new RegExp("[?&]" + k + "=([^&#]*)").exec((w.location && w.location.search) || "");
      return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
    } catch (e) { return ""; }
  }
  function today() {
    try {
      var o = {};
      new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut", year: "numeric", month: "2-digit", day: "2-digit" })
        .formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
      if (o.year && o.month && o.day) return o.year + "-" + o.month + "-" + o.day;
    } catch (e) {}
    return new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10);
  }
  function hash(s) { var h = 2166136261; s = String(s || ""); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul ? Math.imul(h, 16777619) : (h * 16777619) | 0; } return h >>> 0; }
  function subjInfo(s) {
    var S = (w.NLESSONS && w.NLESSONS.subjects) || {};
    var EMO = { cardio: "🫀", neuro: "🧠", henderson: "📋", medsurg: "🏥", rea: "🚑", pharma: "💊", law: "⚖️", mgmt: "🏢", quality: "✅", geri: "👴", comm: "🏘️", prev: "🛡️", hemato: "🩸", endo: "🩺" };
    return { ar: (S[s] && S[s].ar) || s, e: EMO[s] || (S[s] && S[s].e) || "🎙️" };
  }
  function pickDailyLesson(day) {
    day = day || today();
    var L = (w.NLESSONS && w.NLESSONS.list) || [];
    if (!L.length) return null;
    var pool = L;
    try {
      var fx = w.NursinMid && w.NursinMid.focus ? w.NursinMid.focus(day) : null;
      if (fx && fx.subs && fx.subs.length && fx.subs[0] !== "*") {
        var fp = L.filter(function (l) {
          if (fx.subs.indexOf(l.s) < 0) return false;
          if (fx.lessons && fx.lessons[l.s] && fx.lessons[l.s].indexOf(l.l || l.t) < 0) return false;
          return true;
        });
        if (fp.length) pool = fp;
      }
    } catch (e) {}
    var idx = hash("nursin-pod-" + day) % pool.length;
    return pool[idx];
  }
  function aiStore() {
    var o = lsGet(AIK);
    return o && typeof o === "object" ? o : {};
  }
  function saveAiEp(ep) {
    var st = aiStore();
    st[ep.id] = ep;
    var keys = Object.keys(st).sort(function (a, b) { return (st[b].ts || 0) - (st[a].ts || 0); });
    if (keys.length > 12) keys.slice(12).forEach(function (k) { delete st[k]; });
    lsSet(AIK, st);
  }
  var dailyEps = [];
  function staticEps() { return Array.isArray(w.NPODCAST) ? w.NPODCAST : []; }
  function allEps() {
    var st = aiStore(), out = [], seen = {};
    dailyEps.forEach(function (e) { if (e && e.id && !seen[e.id]) { out.push(e); seen[e.id] = 1; } });
    Object.keys(st).sort(function (a, b) { return (st[b].ts || 0) - (st[a].ts || 0); }).forEach(function (k) {
      if (st[k] && st[k].id && !seen[st[k].id]) { out.push(st[k]); seen[st[k].id] = 1; }
    });
    staticEps().forEach(function (e) { if (!seen[e.id]) out.push(e); });
    return out;
  }
  function estMins(lines) {
    var words = 0;
    (lines || []).forEach(function (l) { words += String(l.tx || "").trim().split(/\s+/).filter(Boolean).length; });
    return Math.max(1, Math.round(words / 125));
  }
  function todayEp() {
    var dk = today();
    for (var i = 0; i < dailyEps.length; i++) if (dailyEps[i] && dailyEps[i].day === dk && dailyEps[i].audio) return dailyEps[i];
    if (dailyEps.length && dailyEps[0] && dailyEps[0].audio) return dailyEps[0];
    var list = staticEps();
    if (list.length) {
      var base = Date.parse("2026-11-19T12:00:00Z"), now = Date.parse(dk + "T12:00:00Z");
      return list[Math.max(0, Math.round((now - base) / 864e5)) % list.length];
    }
    var st = aiStore(), id = "ai-" + dk;
    if (st[id]) return st[id];
    return null;
  }
  function state() {
    var o = lsGet(PK);
    return o && typeof o === "object" ? o : { done: {}, q: {} };
  }
  function markDone(id) {
    var st = state(); st.done = st.done || {};
    if (!st.done[id]) { st.done[id] = Date.now(); lsSet(PK, st); }
    try { d.dispatchEvent(new CustomEvent("nursin:podcast", { detail: { id: id } })); } catch (e) {}
  }
  function getPos(id) { var o = lsGet(POSK) || {}; return o[id] | 0; }
  function setPos(id, idx) {
    var o = lsGet(POSK) || {};
    o[id] = idx | 0;
    lsSet(POSK, o);
    try { d.dispatchEvent(new CustomEvent("nursin:podcast", { detail: { id: id, pos: idx | 0 } })); } catch (e) {}
  }

  /* ---------------- Home card ---------------- */
  function homeHtml() {
    var ep = todayEp(); if (!ep) return "";
    var dn = !!(state().done || {})[ep.id];
    var dur = ep.lines && ep.lines.length ? "~" + estMins(ep.lines) + " د" : ep.dur;
    return '<a class="podcard" href="podcast.html"><span style="display:flex;align-items:center;gap:10px"><span style="font-size:1.5rem" aria-hidden="true">🎙️</span><span><b>' +
      (dn ? "✅ " : "") + 'بودكاست اليوم · ' + esc(ep.subj) + ' (' + esc(dur) + ')</b><small>' + esc(ep.title.replace(/^بودكاست اليوم:\s*/, "")) + '</small></span></span><span class="btn sm pri">' +
      (dn ? "اسمع تاني" : "▶ اسمع") + "</span></a>";
  }

  /* ---------------- AI Long-Form Podcast Generator (4 Chapters = 15–20 min) ---------------- */
  var genBusy = false, genStatus = "", genErr = "";
  function lessonFacts(ep) {
    var Q = w.QUIZ || [], pts = [];
    for (var i = 0; i < Q.length && pts.length < 14; i++) {
      var q = Q[i];
      if (q.t === ep.lessonT && (!ep.lessonL || q.l === ep.lessonL)) {
        pts.push("- " + q.q + " ← " + (q.o && q.o[q.a] ? q.o[q.a] : "") + (q.x ? " (" + q.x + ")" : ""));
      }
    }
    return pts.length ? "\nنقاط ومعلومات معتمدة من درس الموقع (التزم بها وتوسّع بشرحها بأسلوب حواري):\n" + pts.join("\n") : "";
  }
  function parseDialogue(raw) {
    var lines = [], quiz = null;
    var qm = /QUIZ\s*:\s*(\{[\s\S]*?\})/.exec(raw);
    if (qm) {
      try {
        var parsed = JSON.parse(qm[1]);
        if (parsed && parsed.q && Array.isArray(parsed.o) && parsed.o.length >= 2) quiz = parsed;
      } catch (e) {}
      raw = raw.replace(qm[0], "");
    }
    String(raw || "").replace(/\r\n?/g, "\n").split("\n").forEach(function (row) {
      row = row.replace(/^\s*[-*•\d.)]+\s*/, "").replace(/\*\*/g, "").trim();
      if (!row || row.length < 6) return;
      var m = /^(سارة|الأستاذ\s*عثمان|عثمان)\s*[:：\-—]\s*(.+)$/.exec(row);
      if (m) {
        var sp = /سارة/.test(m[1]) ? "سارة" : "عثمان";
        var tx = m[2].trim();
        if (tx.length > 3) lines.push({ sp: sp, tx: tx });
      } else if (lines.length && !/^QUIZ|^الفصل|^#/.test(row)) {
        lines[lines.length - 1].tx += " " + row;
      }
    });
    return { lines: lines, quiz: quiz };
  }
  function callWorker(prompt, context) {
    var ctl = ("AbortController" in w) ? new w.AbortController() : null;
    var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 55000);
    return NursinAIFetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", text: prompt }], context: context }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      clearTimeout(tm);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (j) {
      var t = j && j.text;
      if (!t || typeof t !== "string" || /^\s*صار في مشكلة/.test(t)) throw new Error("busy");
      return t;
    }, function (e) { clearTimeout(tm); throw e; });
  }
  function generateEpisode(ep) {
    if (genBusy || !ep) return;
    var Q0 = w.QUIZ || [], need = [], n0 = 0, i0, q0;
    for (i0 = 0; i0 < Q0.length && n0 < 14; i0++) {
      q0 = Q0[i0];
      if (q0.t === ep.lessonT && (!ep.lessonL || q0.l === ep.lessonL)) {
        n0++;
        if (q0.a == null && !q0._pdc) need.push(q0);
      }
    }
    var N0 = w.Nursin;
    if (need.length && N0 && typeof N0.checkAnswer === "function") {
      genBusy = true; genErr = "";
      need.forEach(function (q) { q._pdc = 1; });
      Promise.all(need.map(function (q) {
        return N0.checkAnswer(q.id, -1).then(function (r) {
          if (r && typeof r === "object") { if (r.a != null) q.a = r.a; if (typeof r.x === "string") q.x = r.x; if (r.why != null) q.why = r.why; }
        }, function () {});
      })).then(function () { genBusy = false; generateEpisode2(ep); }, function () { genBusy = false; generateEpisode2(ep); });
      return;
    }
    generateEpisode2(ep);
  }
  function generateEpisode2(ep) {
    if (genBusy || !ep) return;
    genBusy = true; genErr = "";
    var startCh = ep.chaptersDone | 0;
    if (startCh >= CHAPTERS.length) { genBusy = false; return; }
    var facts = lessonFacts(ep);
    var sysCtx = "أنت كاتب سيناريو لبودكاست تمريضي تعليمي لطلاب التمريض في لبنان (nursin.store). " +
      "الحوار بين شخصيتين فقط: «سارة» (طالبة تمريض ذكية تسأل أسئلة عملية وتلخّص) و«عثمان» (الأستاذ عثمان، ممرض وأستاذ خبير يشرح بأسلوب دافئ وواضح وممتع). " +
      "قاعدة صارمة للتنسيق: اكتب كل مداخلة في سطر يبدأ بـ «سارة: » أو «عثمان: » فقط، بلا عناوين جانبية وبلا نجوم وبلا إيموجي وبلا مؤثرات صوتية بين أقواس.";

    function nextChapter(idx) {
      if (idx >= CHAPTERS.length) {
        ep.pending = false;
        ep.chaptersDone = CHAPTERS.length;
        ep.dur = "~" + estMins(ep.lines) + " د";
        ep.ts = Date.now();
        saveAiEp(ep);
        genBusy = false; genStatus = "";
        render();
        return;
      }
      var ch = CHAPTERS[idx];
      genStatus = "⏳ جاري تحضير " + ch.name + " (" + (idx + 1) + " من " + CHAPTERS.length + ")…";
      render();
      var prevTail = ep.lines.length ? "\nآخر مداخلتين من الفصل السابق للاستمرار بسلاسة:\n" + ep.lines.slice(-2).map(function (l) { return l.sp + ": " + l.tx; }).join("\n") : "";
      var userPrompt = "موضوع حلقة البودكاست: «" + ep.lessonName + "» (مادة: " + ep.subj + ")." + facts + prevTail + "\n\n" + ch.prompt;

      callWorker(userPrompt, sysCtx).then(function (raw) {
        var parsed = parseDialogue(raw);
        if (parsed.lines.length) {
          ep.lines.push({ sp: "عنوان", tx: "📌 " + ch.name, chapter: true });
          parsed.lines.forEach(function (l) { ep.lines.push(l); });
        }
        if (parsed.quiz) ep.quiz = parsed.quiz;
        ep.pending = false;
        ep.chaptersDone = idx + 1;
        ep.dur = "~" + estMins(ep.lines) + " د";
        ep.ts = Date.now();
        saveAiEp(ep);
        render();
        setTimeout(function () { nextChapter(idx + 1); }, 400);
      }, function () {
        genBusy = false; genStatus = "";
        if (!ep.lines.length) genErr = "تعذّر توليد الحلقة هلق (الأستاذ عثمان مشغول شوي أو ما في إنترنت). جرّب الزر تحت أو اسمع حلقات الأرشيف.";
        render();
      });
    }
    nextChapter(startCh);
  }

  /* ---------------- Hybrid Player (MP3 + Worker Neural Voice + Device Fallback) ---------------- */
  var root = null, curEp = null, subFilter = "all";
  var speed = lsGet(RATEK); if (SPEEDS.indexOf(speed) < 0) speed = "normal";
  var playing = false, mode = "tts", rate = SPEED_NUM[speed] || 1, lineIdx = 0;
  var au = null, auEp = "", epMode = {}, renderEpId = "";
  var ttsAu = null, ttsUrl = "", ttsCtl = null, ttsCtl2 = null, ttsTimer = 0, arVoice = null, speakToken = 0, usingNeural = true;

  function pickVoice() {
    if (!w.speechSynthesis || !w.speechSynthesis.getVoices) return null;
    var vs = w.speechSynthesis.getVoices() || [];
    for (var i = 0; i < vs.length; i++) if (/^ar-LB/i.test(vs[i].lang)) return vs[i];
    for (var j = 0; j < vs.length; j++) if (/^ar/i.test(vs[j].lang)) return vs[j];
    return null;
  }
  function chunkText(s, max) {
    max = max || 170;
    var out = [], clean = String(s || "").replace(/[*#`>_~]/g, " ").replace(/\s+/g, " ").trim();
    if (!clean) return out;
    clean.replace(/([.!؟?،:\n])\s*/g, "$1\u0001").split("\u0001").forEach(function (p) {
      p = p.trim(); if (!p) return;
      while (p.length > max) {
        var cut = p.lastIndexOf(" ", max); if (cut < 40) cut = max;
        out.push(p.slice(0, cut)); p = p.slice(cut).trim();
      }
      if (out.length && out[out.length - 1].length + p.length < max) out[out.length - 1] += " " + p;
      else out.push(p);
    });
    return out;
  }
  function fmtSec(s) {
    s = Math.max(0, Math.floor(s || 0));
    var m = Math.floor(s / 60); s %= 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function clearTtsAudio() {
    if (ttsCtl) { try { ttsCtl.abort(); } catch (e) {} ttsCtl = null; }
    if (ttsCtl2) { try { ttsCtl2.abort(); } catch (e) {} ttsCtl2 = null; }
    if (ttsAu) { try { ttsAu.pause(); } catch (e) {} ttsAu = null; }
    if (ttsUrl) { try { if (w.URL && w.URL.revokeObjectURL) w.URL.revokeObjectURL(ttsUrl); } catch (e) {} ttsUrl = ""; }
  }
  function stopAll() {
    playing = false;
    speakToken++;
    clearTimeout(ttsTimer);
    clearTtsAudio();
    try { if (w.speechSynthesis) w.speechSynthesis.cancel(); } catch (e) {}
    if (au) { try { au.pause(); } catch (e) {} }
    msState();
  }
  function updateUI() {
    if (!root) return;
    var pb = root.querySelector(".podplay"), bar = root.querySelector(".podbar > i"), tm = root.querySelector(".podtm");
    if (pb) pb.textContent = playing ? "⏸️ إيقاف مؤقت" : "▶️ استماع";
    if (mode === "mp3" && au && auEp === curEp.id && au.duration) {
      if (bar) bar.style.width = Math.min(100, (100 * au.currentTime / au.duration)).toFixed(1) + "%";
      if (tm) tm.textContent = fmtSec(au.currentTime) + " / " + fmtSec(au.duration);
    } else if (curEp && curEp.lines && curEp.lines.length) {
      var n = curEp.lines.length;
      if (bar) bar.style.width = Math.min(100, (100 * (lineIdx + (playing ? 1 : 0)) / Math.max(1, n))).toFixed(1) + "%";
      if (tm) tm.textContent = (lineIdx + 1) + " / " + n;
      root.querySelectorAll(".podline").forEach(function (el) {
        el.classList.toggle("on", +el.getAttribute("data-idx") === lineIdx);
      });
    }
  }
  function msState() {
    try { if ("mediaSession" in navigator) navigator.mediaSession.playbackState = playing ? "playing" : "paused"; } catch (e) {}
  }
  function msPos() {
    try {
      if (!("mediaSession" in navigator) || typeof navigator.mediaSession.setPositionState !== "function") return;
      if (mode === "mp3" && au && curEp && auEp === curEp.id && au.duration && isFinite(au.duration) && au.duration > 0) {
        navigator.mediaSession.setPositionState({ duration: au.duration, playbackRate: au.playbackRate || 1, position: Math.max(0, Math.min(au.duration, au.currentTime || 0)) });
      }
    } catch (e) {}
  }
  function msAct(name, fn) { try { navigator.mediaSession.setActionHandler(name, fn); } catch (e) {} }
  function setupMediaSession(ep) {
    if (!("mediaSession" in navigator)) return;
    try {
      var md = { title: ep.title, artist: "بودكاست التمريض · الأستاذ عثمان وسارة", album: ep.subj || "", artwork: [{ src: "assets/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] };
      if (w.MediaMetadata) navigator.mediaSession.metadata = new w.MediaMetadata(md);
    } catch (e) {}
    msAct("play", function () { if (!playing) togglePlay(); });
    msAct("pause", function () { if (playing) togglePlay(); });
    msAct("seekbackward", function () { jump(-15); });
    msAct("seekforward", function () { jump(15); });
    msAct("seekto", function (d) {
      if (mode === "mp3" && au && au.duration && d && d.seekTime != null) { try { au.currentTime = Math.max(0, Math.min(au.duration, d.seekTime)); } catch (e) {} updateUI(); }
    });
    msAct("nexttrack", function () { stepEp(1); });
    msAct("previoustrack", function () { stepEp(-1); });
    msState();
  }
  function stepLine(idx, dir) {
    var ls = (curEp && curEp.lines) || [];
    for (var i = idx + dir; i >= 0 && i < ls.length; i += dir) if (!ls[i].chapter) return i;
    var best = -1;
    for (var j = 0; j < ls.length; j++) if (!ls[j].chapter) { best = j; if (dir > 0) break; }
    if (dir < 0) { best = -1; for (var k = ls.length - 1; k >= 0; k--) if (!ls[k].chapter) { best = k; break; } }
    return best >= 0 ? best : Math.max(0, Math.min(ls.length - 1, idx));
  }
  function jump(d) {
    if (!curEp) return;
    if (mode === "mp3" && au && auEp === curEp.id) {
      if (!au.duration || !isFinite(au.duration)) return;
      try { au.currentTime = Math.max(0, Math.min(Math.max(0, au.duration - 0.5), (au.currentTime || 0) + d)); } catch (e) {}
      updateUI();
      return;
    }
    lineIdx = stepLine(lineIdx, d > 0 ? 1 : -1);
    if (playing) speakLine(lineIdx); else updateUI();
  }
  function stepEp(dir) {
    var list = allEps(); if (!list.length) return;
    var i = -1, k;
    for (k = 0; k < list.length; k++) if (curEp && list[k].id === curEp.id) { i = k; break; }
    if (i < 0) i = 0;
    selectEp(list[(i + dir + list.length) % list.length].id);
  }
  function seekBar(bar, e) {
    if (!curEp) return;
    var r = bar.getBoundingClientRect ? bar.getBoundingClientRect() : null;
    if (!r || !r.width) return;
    var x = e ? (e.clientX != null ? e.clientX : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : 0)) : 0;
    var rtl = false;
    try { rtl = (d.documentElement.getAttribute("dir") || "") === "rtl" || (w.getComputedStyle && w.getComputedStyle(bar).direction === "rtl"); } catch (er) {}
    var ratio = rtl ? (r.right - x) / r.width : (x - r.left) / r.width;
    ratio = Math.max(0, Math.min(1, ratio));
    if (mode === "mp3" && au && auEp === curEp.id) {
      if (au.duration && isFinite(au.duration)) { try { au.currentTime = ratio * au.duration; } catch (er2) {} updateUI(); }
      return;
    }
    var ls = curEp.lines || [], n = ls.length;
    if (!n) return;
    var idx = Math.min(n - 1, Math.floor(ratio * n));
    while (idx < n && ls[idx].chapter) idx++;
    if (idx >= n) { idx = Math.min(n - 1, Math.floor(ratio * n)); while (idx >= 0 && ls[idx].chapter) idx--; }
    if (idx < 0) return;
    lineIdx = idx;
    if (playing) speakLine(idx); else { setPos(curEp.id, idx); updateUI(); }
  }
  function lessonFor(ep) {
    var L = (w.NLESSONS && w.NLESSONS.list) || [], i, h = String((ep && ep.href) || "");
    if (ep && ep.lessonT) {
      for (i = 0; i < L.length; i++) if (L[i].t === ep.lessonT && (L[i].l || "") === (ep.lessonL || "")) return L[i];
      for (i = 0; i < L.length; i++) if (L[i].t === ep.lessonT && !ep.lessonL) return L[i];
    }
    var m = /^([a-z0-9-]+)\.html#(.+)$/.exec(h);
    if (m) for (i = 0; i < L.length; i++) if (L[i].s === m[1] && ((L[i].l || L[i].t) === m[2] || L[i].t === m[2])) return L[i];
    if (ep && ep.s && h) for (i = 0; i < L.length; i++) if (L[i].s === ep.s && L[i].href === h) return L[i];
    return null;
  }
  function speakLine(idx) {
    if (!curEp || !curEp.lines || !curEp.lines.length) { playing = false; updateUI(); return; }
    while (idx < curEp.lines.length && curEp.lines[idx].chapter) idx++;
    if (idx >= curEp.lines.length) {
      if (genBusy) {
        ttsTimer = setTimeout(function () { if (playing) speakLine(idx); }, 1200);
        return;
      }
      playing = false;
      markDone(curEp.id);
      setPos(curEp.id, 0);
      updateUI();
      return;
    }
    lineIdx = idx;
    setPos(curEp.id, idx);
    updateUI();
    var lineEl = root && root.querySelector('.podline[data-idx="' + idx + '"]');
    if (lineEl && lineEl.scrollIntoView) try { lineEl.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {}
    var tok = ++speakToken;
    clearTtsAudio();
    try { if (w.speechSynthesis) w.speechSynthesis.cancel(); } catch (e) {}
    var L = curEp.lines[idx];
    var cleanTx = String(L.tx || "").replace(/[*#`>_~]/g, " ").replace(/\s+/g, " ").trim();
    if (!cleanTx) { ttsTimer = setTimeout(function () { if (playing && tok === speakToken) speakLine(idx + 1); }, 150); return; }

    function fallbackDevice() {
      if (!playing || mode !== "tts" || tok !== speakToken) return;
      if (!w.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") { playing = false; updateUI(); return; }
      usingNeural = false;
      var parts = chunkText(cleanTx, 170), pi = 0;
      arVoice = arVoice || pickVoice();
      function sayNext() {
        if (!playing || mode !== "tts" || tok !== speakToken) return;
        if (pi >= parts.length) {
          ttsTimer = setTimeout(function () { if (playing && tok === speakToken) speakLine(idx + 1); }, 260);
          return;
        }
        var u = new SpeechSynthesisUtterance(parts[pi++]);
        if (arVoice) u.voice = arVoice;
        u.lang = (arVoice && arVoice.lang) || "ar-LB";
        u.rate = rate;
        u.pitch = L.sp === "سارة" ? 1.12 : 0.94;
        u.onend = function () { sayNext(); };
        u.onerror = function () { if (tok === speakToken) { playing = false; updateUI(); } };
        w.speechSynthesis.speak(u);
      }
      sayNext();
    }

    if (!w.fetch || !w.Blob || !w.URL || (w.navigator && w.navigator.onLine === false)) { fallbackDevice(); return; }
    var partsN = chunkText(cleanTx, 500);
    function ttsBlob(text, ctl) {
      var to = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} }, 14000);
      return fetch(VOICE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text, lang: "ar", rate: speed }),
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        clearTimeout(to);
        if (!r.ok) throw new Error("tts " + r.status);
        return r.blob();
      }, function (e) { clearTimeout(to); throw e; });
    }
    function playChunk(ci, pre, preCtl) {
      if (!playing || mode !== "tts" || tok !== speakToken) return;
      if (ci >= partsN.length) {
        ttsTimer = setTimeout(function () { if (playing && tok === speakToken) speakLine(idx + 1); }, 220);
        return;
      }
      var ctl = pre ? preCtl : (w.AbortController ? new w.AbortController() : null);
      ttsCtl = ctl;
      var bp = pre || ttsBlob(partsN[ci], ctl);
      var ctl2 = null, bp2 = null;
      if (ci + 1 < partsN.length) {
        ctl2 = w.AbortController ? new w.AbortController() : null;
        ttsCtl2 = ctl2;
        bp2 = ttsBlob(partsN[ci + 1], ctl2);
        if (bp2 && bp2.catch) bp2.catch(function () {});
      }
      bp.then(function (blob) {
        if (!playing || mode !== "tts" || tok !== speakToken) return;
        if (ttsCtl === ctl) ttsCtl = null;
        usingNeural = true;
        var url = w.URL.createObjectURL(blob);
        ttsUrl = url;
        var a = new Audio(url);
        ttsAu = a;
        a.addEventListener("ended", function () {
          if (tok !== speakToken) return;
          if (ttsAu === a) ttsAu = null;
          if (ttsUrl === url) ttsUrl = "";
          try { w.URL.revokeObjectURL(url); } catch (e) {}
          if (ttsCtl2 === ctl2) ttsCtl2 = null;
          playChunk(ci + 1, bp2, ctl2);
        });
        a.addEventListener("error", function () {
          if (tok !== speakToken) return;
          clearTtsAudio();
          fallbackDevice();
        });
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () { if (tok === speakToken) { clearTtsAudio(); fallbackDevice(); } });
      }, function () {
        if (ttsCtl === ctl) ttsCtl = null;
        if (ttsCtl2 === ctl2) ttsCtl2 = null;
        if (playing && mode === "tts" && tok === speakToken) fallbackDevice();
      });
    }
    playChunk(0, null, null);
  }
  function startMP3(ep) {
    if (au) { try { au.pause(); } catch (e) {} }
    au = new Audio(ep.audio);
    auEp = ep.id;
    au.playbackRate = rate;
    var savedSec = getPos("t:" + ep.id);
    if (savedSec > 3) {
      au.addEventListener("loadedmetadata", function () {
        if (au && auEp === ep.id && au.duration && savedSec < au.duration - 5) au.currentTime = savedSec;
        msPos();
      }, { once: true });
    }
    var lastSec = -1;
    au.addEventListener("timeupdate", function () {
      if (auEp !== ep.id) return;
      var sec = Math.floor(au.currentTime || 0);
      if (sec > 1 && sec !== lastSec) { lastSec = sec; setPos("t:" + ep.id, sec); }
      if (mode === "mp3") updateUI();
      msPos();
    });
    au.addEventListener("ended", function () {
      if (auEp !== ep.id) return;
      playing = false; setPos("t:" + ep.id, 0); markDone(ep.id); msState(); updateUI();
    });
    function fallbackMP3() {
      if (curEp !== ep) return;
      epMode[ep.id] = "tts";
      mode = "tts";
      var md = root && root.querySelector(".podmode");
      if (md) md.textContent = usingNeural ? "🎙️ صوت طبيعي" : "🗣️ صوت الجهاز (أوفلاين)";
      if (playing) speakLine(lineIdx);
      updateUI();
    }
    au.addEventListener("error", function () { if (auEp === ep.id) fallbackMP3(); });
    setupMediaSession(ep);
    var pr = au.play();
    if (pr && pr.catch) pr.catch(function (err) {
      if (err && err.name === "AbortError") return;
      if (auEp === ep.id) fallbackMP3();
    });
  }
  function togglePlay() {
    if (!curEp) return;
    if (curEp.ai && (!curEp.lines || !curEp.lines.length)) {
      generateEpisode(curEp);
      return;
    }
    if (playing) {
      stopAll();
      updateUI();
      return;
    }
    playing = true;
    try { var Nt = w.Nursin; if (Nt && Nt.track) Nt.track("podcast_play", { episode: String(curEp.id || "").slice(0, 40), surface: "podcast" }); } catch (e) {}
    if (mode === "mp3" && curEp.audio) {
      if (!au || auEp !== curEp.id) startMP3(curEp);
      else {
        au.playbackRate = rate;
        if (au.ended) { try { au.currentTime = 0; } catch (e) {} }
        var pr = au.play();
        if (pr && pr.catch) pr.catch(function (err) {
          if (err && err.name === "AbortError") return;
          if (playing && curEp && curEp.audio) { epMode[curEp.id] = "tts"; mode = "tts"; speakLine(lineIdx); updateUI(); }
        });
      }
    } else {
      speakLine(lineIdx);
    }
    updateUI(); msState();
  }
  function setSpeed(sp) {
    if (SPEEDS.indexOf(sp) < 0) sp = "normal";
    speed = sp;
    rate = SPEED_NUM[sp] || 1;
    lsSet(RATEK, sp);
    if (au) au.playbackRate = rate;
    var rb = root && root.querySelector("[data-podrate]");
    if (rb) rb.textContent = "🎚️ " + SPEED_LBL[speed];
    if (playing && mode === "tts") speakLine(lineIdx);
    updateUI();
  }
  function selectEp(id) {
    var list = allEps();
    var td = todayEp(), ep = null, i;
    if (td && td.id === id) ep = td;
    else for (i = 0; i < list.length; i++) if (list[i].id === id) { ep = list[i]; break; }
    if (!ep) return;
    stopAll();
    curEp = ep;
    lineIdx = getPos(curEp.id);
    mode = epMode[curEp.id] || (curEp.audio ? "mp3" : "tts");
    renderEpId = curEp.id;
    lsSet(LASTK, curEp.id);
    render();
    if (curEp.ai && (curEp.chaptersDone | 0) < CHAPTERS.length && !genBusy && !(w.navigator && w.navigator.onLine === false)) generateEpisode(curEp);
    if (ep !== td) try { root.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
  }
  function createCustomEpisode(lesIdx) {
    var L = (w.NLESSONS && w.NLESSONS.list) || [], les = L[lesIdx];
    if (!les) return;
    stopAll();
    var si = subjInfo(les.s), id = "ai-custom-" + les.s + "-" + (les.l || les.t);
    var st = aiStore();
    lsSet(LASTK, id);
    if (st[id] && (st[id].chaptersDone | 0) >= CHAPTERS.length) {
      curEp = st[id]; lineIdx = getPos(curEp.id); mode = epMode[curEp.id] || (curEp.audio ? "mp3" : "tts"); renderEpId = curEp.id; render(); return;
    }
    curEp = st[id] || {
      id: id, ai: true, pending: true, day: today(), s: les.s, subj: si.ar, e: si.e,
      title: les.n, lessonName: les.n, lessonT: les.t, lessonL: les.l || "",
      dur: "١٥–٢٠ د", href: les.href, audio: "", lines: [], chaptersDone: 0, ts: Date.now()
    };
    lineIdx = getPos(curEp.id);
    mode = epMode[curEp.id] || "tts";
    renderEpId = curEp.id;
    render();
    generateEpisode(curEp);
  }

  function ensurePodQuiz(ep) {
    var q = ep && ep.quiz;
    if (!q || q.a != null || !q.id || q._hyd) return;
    var N = w.Nursin;
    if (!N || typeof N.checkAnswer !== "function") return;
    q._hyd = 1;
    Promise.resolve().then(function () { return N.checkAnswer(q.id, -1); }).then(function (r) {
      if (r) { if (r.a != null) q.a = r.a; if (r.x != null) q.x = r.x; if (r.why) q.why = r.why; }
      if (curEp === ep) render();
    }, function () {});
  }

  function render() {
    if (!root) return;
    var tdEp = todayEp(), list = allEps();
    if (!curEp) { curEp = tdEp || list[0]; lineIdx = curEp ? getPos(curEp.id) : 0; }
    if (!curEp) { root.innerHTML = '<div class="podhero"><p>ما في حلقات متوفرة حالياً.</p></div>'; return; }
    ensurePodQuiz(curEp);
    if (curEp.id !== renderEpId) { renderEpId = curEp.id; mode = epMode[curEp.id] || (curEp.audio ? "mp3" : "tts"); }
    var st = state(), isDone = !!(st.done || {})[curEp.id], qAns = (st.q || {})[curEp.id];
    var isToday = tdEp && tdEp.id === curEp.id;
    var durTxt = curEp.lines && curEp.lines.length ? "~" + estMins(curEp.lines) + " د" : curEp.dur;

    var subMap = {};
    list.forEach(function (x) { subMap[x.subj] = x.e; });
    var filtered = subFilter === "all" ? list : list.filter(function (x) { return x.subj === subFilter; });
    var allLessons = (w.NLESSONS && w.NLESSONS.list) || [];

    var les = lessonFor(curEp);
    var lhref = (les && les.href) || curEp.href || "index.html";
    var lkey = les ? (les.l || les.t) : "";
    var lid = les ? les.s + ":" + lkey : "";
    var qh = les ? "quiz.html?t=" + encodeURIComponent(les.s) + "&l=" + encodeURIComponent(lkey) + "&n=10" : (curEp.s ? "quiz.html?t=" + encodeURIComponent(curEp.s) : "");
    var subjPage = "";
    try { var SB = w.NLESSONS && w.NLESSONS.subjects && w.NLESSONS.subjects[curEp.s]; if (SB && SB.page) subjPage = SB.page; } catch (e) {}
    var rel = [];
    if (curEp.s) for (var ri = 0; ri < allLessons.length && rel.length < 4; ri++) {
      var rl = allLessons[ri];
      if (rl.s === curEp.s && rl.href !== lhref) rel.push(rl);
    }
    var h = '<section class="podhero">' +
      '<div class="podtop">' +
      '<span class="podbadge">' + esc(curEp.e) + " " + (isToday ? "حلقة اليوم · " : "") + esc(curEp.subj) + " · " + esc(durTxt) + (isDone ? " ✅" : "") + '</span>' +
      '<span class="podmode">' + (mode === "mp3" ? "🎧 صوت طبيعي (MP3)" : usingNeural ? "🎙️ صوت طبيعي" : "🗣️ صوت الجهاز (أوفلاين)") + '</span></div>' +
      '<h1>' + esc(curEp.title) + '</h1>' +
      '<div class="podctrl">' +
      '<button type="button" class="btn pri podplay" data-podplay' + (curEp.ai && !curEp.lines.length && genBusy ? ' disabled' : '') + '>' + (playing ? "⏸️ إيقاف مؤقت" : "▶️ استماع") + '</button>' +
      '<button type="button" class="btn sm" data-podprev title="السابق">' + (mode === "mp3" ? "⏪ ١٥ث" : "⏮️") + '</button>' +
      '<button type="button" class="btn sm" data-podnext title="التالي">' + (mode === "mp3" ? "١٥ث ⏩" : "⏭️") + '</button>' +
      '<div class="podprog"><div class="podbar" data-podbar title="اضغط للتنقّل"><i></i></div><span class="podtm"></span></div>' +
      '<button type="button" class="btn sm" data-podrate>🎚️ ' + SPEED_LBL[speed] + '</button>' +
      '<span id="pod-sleep-slot" class="podsleep-slot"></span>' +
      '</div>' +
      '<p class="podsub">حوار معمّق بين الأستاذ عثمان وسارة · <a href="' + esc(lhref) + '">اقرا الدرس كامل ←</a></p>' +
      '<div class="podlinks">' +
      (qh ? '<a class="btn sm" href="' + esc(qh) + '">📝 كويز الدرس</a>' : '') +
      (lid ? '<a class="btn sm" href="discuss.html#l=' + encodeURIComponent(lid) + '">💬 ناقش الدرس</a>' : '') +
      (subjPage ? '<a class="btn sm" href="' + esc(subjPage) + '">📚 دروس ' + esc(curEp.subj || "") + '</a>' : '') +
      '</div>' +
      (rel.length ? '<p class="podrel"><span>دروس قريبة:</span> ' + rel.map(function (x) {
        var nm = String(x.n || "");
        return '<a class="chip" href="' + esc(x.href) + '">📖 ' + esc(nm.length > 28 ? nm.slice(0, 27) + "…" : nm) + '</a>';
      }).join(" ") + '</p>' : '');

    if (genStatus) {
      h += '<p class="podgen">' + esc(genStatus) + (curEp.lines.length ? ' — فيك تكبس <b>استماع</b> هلّق والباقي بيكمّل لحاله 🎧' : '') + '</p>';
    }
    if (genErr) {
      h += '<p class="poderr">' + esc(genErr) + ' <button type="button" class="btn sm pri" data-podretry>🔄 جرّب مرّة تانية</button></p>';
    }

    if (curEp.lines && curEp.lines.length) {
      var chapPills = [];
      for (var ci = 0; ci < curEp.lines.length; ci++) {
        if (curEp.lines[ci].chapter) {
          var nextPlay = ci + 1;
          while (nextPlay < curEp.lines.length && curEp.lines[nextPlay].chapter) nextPlay++;
          if (nextPlay < curEp.lines.length) {
            var clbl = String(curEp.lines[ci].tx || "").replace(/^📌\s*/, "");
            chapPills.push('<button type="button" class="chip podchapbtn" data-idx="' + nextPlay + '">' + esc(clbl) + '</button>');
          }
        }
      }
      if (chapPills.length) h += '<div class="podchaps" aria-label="فصول الحلقة">' + chapPills.join("") + '</div>';
      h += '<div class="podlines">' + curEp.lines.map(function (L, idx) {
        if (L.chapter) return '<div class="podchap">' + esc(L.tx) + '</div>';
        return '<button type="button" class="podline' + (idx === lineIdx ? " on" : "") + '" data-idx="' + idx + '">' +
          '<span class="podsp' + (L.sp === "سارة" ? " sara" : "") + '">' + (L.sp === "سارة" ? "👩‍⚕️ " : "👨‍🏫 ") + esc(L.sp) + '</span>' +
          '<span class="podtx">' + esc(L.tx) + '</span></button>';
      }).join("") + '</div>';
    } else if (!genBusy) {
      h += '<p style="margin-top:12px"><button type="button" class="btn pri" data-podretry>✨ جهّز حلقة اليوم الآن (١٥–٢٠ دقيقة)</button></p>';
    }

    if (curEp.quiz) {
      var q = curEp.quiz, qDone = qAns != null && q.a != null;
      h += '<div class="podquiz"><h3>🎯 سؤال سريع لتثبيت الحلقة</h3><p>' + esc(q.q) + '</p><div class="podqopts">' +
        q.o.map(function (opt, k) {
          var cls = "podqopt";
          if (qDone) { if (k === q.a) cls += " ok"; else if (k === qAns) cls += " bad"; }
          return '<button type="button" class="' + cls + '" data-podq="' + k + '"' + (qAns != null ? " disabled" : "") + '>' + esc(opt) + '</button>';
        }).join("") + '</div>' +
        (qDone ? '<p class="small" style="margin-top:8px"><b>' + (qAns === q.a ? "✅ صح! " : "❌ ") + '</b>' + esc(q.x) + '</p>' : (qAns != null ? '<p class="small" style="margin-top:8px">⏳ عم نتحقّق من جوابك…</p>' : "")) +
        '</div>';
    }
    h += '</section>';

    if (allLessons.length) {
      h += '<section class="podmake"><h2>✨ ولّد حلقة بودكاست (١٥–٢٠ د) عن أي درس</h2>' +
        '<div class="podmakerow"><select id="pod-les-sel" aria-label="اختار درس">' +
        allLessons.map(function (l, i) { var si = subjInfo(l.s); return '<option value="' + i + '">' + esc(si.e + " " + si.ar + " — " + l.n) + '</option>'; }).join("") +
        '</select><button type="button" class="btn pri" data-podmake' + (genBusy ? ' disabled' : '') + '>🎙️ ولّد الحلقة</button></div></section>';
    }

    h += '<section class="podarch"><h2>🎧 الأرشيف والحلقات (' + list.length + ')</h2>' +
      '<div class="podchips"><button type="button" class="chip' + (subFilter === "all" ? " on" : "") + '" data-podsub="all">الكل</button>' +
      Object.keys(subMap).map(function (sb) {
        return '<button type="button" class="chip' + (subFilter === sb ? " on" : "") + '" data-podsub="' + esc(sb) + '">' + esc(subMap[sb]) + " " + esc(sb) + "</button>";
      }).join("") + '</div>' +
      '<ul class="podlist">' + filtered.map(function (ep) {
        var dn = !!(st.done || {})[ep.id], cur = ep.id === curEp.id, td = tdEp && tdEp.id === ep.id;
        return '<li><button type="button" class="poditem' + (cur ? " cur" : "") + '" data-podep="' + esc(ep.id) + '">' +
          '<div><small>' + esc(ep.e) + " " + esc(ep.subj) + " · " + esc(ep.dur) + (td ? " · 🌟 اليوم" : "") + (dn ? " · ✅" : "") + '</small><br><b>' + esc(ep.title) + '</b></div>' +
          '<span class="small">' + (ep.audio ? "🎧 MP3" : ep.ai ? "✨ بودكاست طويل" : "🗣️ صوت تلقائي") + '</span></button></li>';
      }).join("") + '</ul></section>';

    var sy = 0; try { sy = w.pageYOffset || 0; } catch (e) {}
    root.innerHTML = h;
    if (sy) try { w.scrollTo(0, sy); } catch (e2) {}
    updateUI();
    try { d.dispatchEvent(new CustomEvent("nursin:podrender")); } catch (e3) {}
  }

  function onClick(e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var b;
    if ((b = t.closest("[data-podplay]"))) { togglePlay(); return; }
    if ((b = t.closest("[data-podretry]"))) { if (curEp && curEp.ai) generateEpisode(curEp); return; }
    if ((b = t.closest("[data-podmake]"))) {
      var sel = d.getElementById("pod-les-sel");
      if (sel) createCustomEpisode(+sel.value);
      return;
    }
    if ((b = t.closest("[data-podrate]"))) { var ni = (SPEEDS.indexOf(speed) + 1) % SPEEDS.length; setSpeed(SPEEDS[ni]); return; }
    if ((b = t.closest("[data-podprev]"))) { jump(-15); return; }
    if ((b = t.closest("[data-podnext]"))) { jump(15); return; }
    if ((b = t.closest("[data-podbar]"))) { seekBar(b, e); return; }
    if ((b = t.closest("[data-idx]"))) {
      var idx = +b.getAttribute("data-idx");
      if (mode === "tts") { lineIdx = idx; playing = true; speakLine(idx); }
      return;
    }
    if ((b = t.closest("[data-podq]"))) {
      if (!curEp || !curEp.quiz) return;
      var k = +b.getAttribute("data-podq"), st = state(), qq = curEp.quiz;
      if (qq.a == null && qq.id) {
        var Nq = w.Nursin;
        if (!Nq || typeof Nq.checkAnswer !== "function" || qq._busy) return;
        qq._busy = 1;
        var ep0 = curEp;
        Nq.checkAnswer(qq.id, k).then(function (r) {
          qq._busy = 0;
          if (r) { if (r.a != null) qq.a = r.a; if (r.x != null) qq.x = r.x; if (r.why) qq.why = r.why; }
          st.q = st.q || {}; st.q[ep0.id] = k; lsSet(PK, st);
          markDone(ep0.id);
          render();
        }, function () { qq._busy = 0; });
        return;
      }
      st.q = st.q || {}; st.q[curEp.id] = k; lsSet(PK, st);
      markDone(curEp.id);
      render();
      return;
    }
    if ((b = t.closest("[data-podsub]"))) { subFilter = b.getAttribute("data-podsub"); render(); return; }
    if ((b = t.closest("[data-podep]"))) { selectEp(b.getAttribute("data-podep")); return; }
  }

  function loadDaily() {
    if (!w.fetch) return Promise.resolve();
    return fetch("assets/podcasts/daily.json?d=" + today())
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (arr) {
        if (Array.isArray(arr) && arr.length) {
          dailyEps = arr;
          try { d.dispatchEvent(new CustomEvent("nursin:podcast")); } catch (e) {}
        }
      }, function () {});
  }
  function init() {
    loadDaily().then(function () {
      root = d.getElementById("pod-app"); if (!root) return;
      if (w.speechSynthesis && w.speechSynthesis.onvoiceschanged !== undefined) {
        w.speechSynthesis.onvoiceschanged = function () { arVoice = pickVoice(); };
      }
      arVoice = pickVoice();
      curEp = null; renderEpId = "";
      var lp = qparam("l"), sp = qparam("s"), done = false;
      if (sp && !lp && w.NLESSONS && w.NLESSONS.subjects && w.NLESSONS.subjects[sp]) subFilter = sp;
      if (lp) {
        var lm = /^([a-z0-9]+):([a-z0-9]+)$/.exec(lp), LL = (w.NLESSONS && w.NLESSONS.list) || [];
        if (lm) for (var li = 0; li < LL.length; li++) if (LL[li].s === lm[1] && (LL[li].l || LL[li].t) === lm[2]) { createCustomEpisode(li); done = true; break; }
      }
      if (!done) {
        var lastId = lsGet(LASTK);
        if (lastId) {
          var td0 = todayEp(), ls0 = allEps(), hit0 = null, hi;
          if (td0 && td0.id === lastId) hit0 = td0;
          else for (hi = 0; hi < ls0.length; hi++) if (ls0[hi].id === lastId) { hit0 = ls0[hi]; break; }
          if (hit0) { stopAll(); curEp = hit0; lineIdx = getPos(hit0.id); mode = epMode[hit0.id] || (hit0.audio ? "mp3" : "tts"); renderEpId = hit0.id; render(); done = true; }
        }
      }
      if (!done) render();
      root.addEventListener("click", onClick);
      w.addEventListener("pagehide", stopAll);
      if (curEp && curEp.ai && !curEp.audio && (curEp.chaptersDone | 0) < CHAPTERS.length && !(w.navigator && w.navigator.onLine === false)) {
        generateEpisode(curEp);
      }
    });
  }

  w.NursinPodcast = { todayEp: todayEp, homeHtml: homeHtml, state: state, pickDailyLesson: pickDailyLesson, loadDaily: loadDaily, stop: stopAll };
  if (d && d.addEventListener) {
    if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init);
    else init();
  }
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : null);
