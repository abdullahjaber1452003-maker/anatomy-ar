/* 📞 «اتصال من ممرضة» - free talk with a nurse, by voice (Abdullah, Dec 19 2026: «يجيني اتصال من ممرض ويسألني شي واتكلم معه عن هالشي» + «حكي حر» + «صوت بس» + «Pro بس» + «خلي واقعي وطبيعي... يعطيني معلومة يدرسني يفهمني ويبادلني الرأي» + «زر الاتصال يكون واضح بالصفحة الرئيسية... مختفي تماماً عن زر النقاش»).
   The card on the home page (index.html #callcard) rings like an incoming call (accept / decline), then a full-screen call: the nurse
   (ليلى) speaks with speechSynthesis (the best Arabic voice this phone has, and the student can switch voices), the student answers
   with the microphone (SpeechRecognition, live preview, no typing), and the nurse's replies come from the same AI endpoint as the tutor
   (assets/tutor.js: POST {messages:[{role,text}], context}) with a warm teaching persona (reacts, explains one point, gives an opinion,
   asks back) - if it is offline or fails, a scripted list keeps the call going. Paid Pro plan only (NursinPro mode «pro»/«admin»,
   never the trial), like the offline pack. No server of our own, nothing saved but the last calls on this phone (nursin_calls_v1). */
(function (w, d) {
  "use strict";
  var API = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";
  /* the nurse's voice: the site's own voice (Google's Arabic TTS), the SAME voice on every phone - not the phone's/Siri's.
     If it can't be reached, the phone's Arabic voice is the fallback, and a soft tone is the last resort (always a sound). */
  var TTS = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=";
  var netBad = 0;   // consecutive TTS failures: after 2 we keep to the phone's Arabic voice for this call
  var CK = "nursin_calls_v1", VK = "nursin_call_voice_v1", KEEP = 5, KEEP_MSG = 10;
  var NURSE = "ليلى", NURSE_ROLE = "ممرضة الجناح الباطني";
  var PERSONA = "أنتِ ممرضة اسمها ليلى بتشتغي بجناح الباطنية بمستشفى بلبنان، وبتحكي بالهاتف مع طالب/ة تمريض. "
    + "كوني طبيعية ودافئة متل ممرضة حقيقية على التلفون: علّقي على الجواب بجملة قصيرة (أي صح، بصير كتير، فهمت عليك)، "
    + "بعدها علّميها معلومة صغيرة مفيدة من التمريض، أو عبّري عن رأيك انتِ (برأيي، أنا بشوف إنو...)، وإذا في شي مبهم اسأليها توضح. "
    + "بعد كل جواب اسألي سؤال واحد بس ترجع للطالب. احكي بالعربي اللبناني البسيط مع المصطلحات الطبية بالفرنسي (tension، perfusion، glycémie، sonde...). "
    + "ردودك قصيرة: جملتين أو تلاتة كتير، بلا ماركداون وبلا لستات وبلا رموز - نص عادي متل الكلام. "
    + "استعملي كلمات طبيعية بالحكي: أي، طيب، خليني قللك، يعني، بصير كتير. "
    + "إذا الطالب سألك سؤال طبي جاوبيه من أساسيات التمريض، وإذا السؤال خطر (جرعة دواء، تشخيص شخصي) ذكّريه يراجع الطبيب. ما تكرري نفسك.";
  var FALLBACK = [
    "أي، سمعتك. قلي، شو أكتر شي شاغل بالك بدراستك هالأسبوع؟",
    "بصير كتير بهالوقت محتاجة تكوني عارفة أساسيات الـ perfusion: راقبي الموقع، السوائل الداخلة والخارجة، وأي redness أو swelling. شو أكتر شي بتنسيه بهالموضوع؟",
    "بتشوفي كتير مرضى سكري بالجناح؟ أنا برأيي أهم شي التثقيف: الأكل، الحركة، وفحص القدمين. إنت شو بتعملي معهن؟",
    "بيني وبينك، الـ tension كتير بتتعبني بالأيام المشغولة. عن إنتِ كيف بتاخديها بهدوء؟",
    "طيب، حلو الحكي معك. أنا رح رجع للجناح، شكراً! في شي كمان بدك تسألي عنه قبل ما سكّر؟"
  ];

  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) w.localStorage.removeItem(k); else w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function mode() { var P = w.NursinPro; try { return P && P.status ? P.status().mode : ""; } catch (e) { return ""; } }
  function paid() { var m = mode(); return m === "pro" || m === "admin"; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- styles ---------- */
  function css() {
    if (d.getElementById("callcss")) return;
    var s = d.createElement("style"); s.id = "callcss";
    s.textContent =
      ".callcard{background:linear-gradient(135deg,rgba(15,118,110,.14),rgba(13,148,136,.05));border:1.5px solid rgba(15,118,110,.4)}" +
      ".callcard h2{margin:0 0 8px}" +
      ".callcard .callrow{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}" +
      ".callcard .callav2{font-size:36px;width:58px;height:58px;border-radius:50%;background:rgba(15,118,110,.15);display:grid;place-items:center;flex:none}" +
      ".callcard .calltx{flex:1;min-width:190px}" +
      ".callov{position:fixed;inset:0;z-index:2147483500;display:flex;align-items:center;justify-content:center;padding:18px;padding-bottom:calc(18px + env(safe-area-inset-bottom,0px));color:#fff;" +
      "background:radial-gradient(120% 90% at 50% 0%,#115e59 0%,#0f172a 60%,#020617 100%)}" +
      ".callov[hidden]{display:none}" +
      "body.callon{overflow:hidden}" +
      ".callin{width:min(430px,100%);display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center}" +
      ".callav{width:108px;height:108px;border-radius:50%;background:rgba(255,255,255,.13);display:grid;place-items:center;font-size:52px;box-shadow:0 0 0 8px rgba(255,255,255,.07)}" +
      ".callov.ring .callav{animation:callpulse 1.5s ease-in-out infinite}" +
      "@keyframes callpulse{0%,100%{box-shadow:0 0 0 8px rgba(255,255,255,.07)}50%{box-shadow:0 0 0 24px rgba(255,255,255,.03)}}" +
      ".callname{font-weight:800;font-size:19px}.callname small{display:block;font-weight:600;font-size:12px;opacity:.7}" +
      ".callstate{opacity:.85;font-size:14px;min-height:20px}" +
      ".calltimer{font-variant-numeric:tabular-nums;font-size:13px;opacity:.65}" +
      ".callcap{width:100%;box-sizing:border-box;min-height:56px;max-height:32vh;overflow:auto;text-align:start;font-size:15px;line-height:1.65;" +
      "background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:10px 14px}" +
      ".callcap p{margin:0 0 6px}.callcap .me{color:#99f6e4;font-style:italic}.callcap .live{opacity:.55}.callcap .sys{color:#fca5a5;font-size:13px}" +
      ".callbtns{display:flex;gap:14px;margin-top:8px;flex-wrap:wrap;justify-content:center}" +
      ".callbtns button{width:60px;height:60px;border-radius:50%;border:0;font-size:23px;cursor:pointer;color:#fff;background:rgba(255,255,255,.16);font-family:inherit}" +
      ".callbtns button.big{width:70px;height:70px;font-size:27px}" +
      ".callbtns #callend{background:#dc2626}.callbtns #callyes{background:#16a34a}" +
      ".callbtns #callmic.off{background:rgba(220,38,38,.85)}" +
      ".callnote{font-size:12px;opacity:.6;max-width:100%}";
    d.head.appendChild(s);
  }

  /* ---------- the home card (index.html) ---------- */
  function render() {
    var box = d.getElementById("callcard"); if (!box) return;
    css();
    var ok = paid(), past = lsGet(CK) || [], last = past[0], h;
    h = '<h2>📞 ' + T("اتصال من ممرضة", "Appel d'une infirmière") + ' <span class="protag">PRO</span></h2>';
    h += '<div class="callrow"><span class="callav2" aria-hidden="true">👩‍⚕️</span><div class="calltx">';
    h += '<p class="small" style="margin:0 0 8px">' + T("ممرضة من الجناح بتتصل فيك، بتحكيك وبتسألك، وبترد عليها بصوتك - حكي حر متل أي اتصال حقيقي.",
      "Une infirmière t'appelle, te parle et te questionne ; tu réponds à la voix - une vraie conversation.") + '</p>';
    if (!ok) {
      h += '<p class="small" style="margin:0 0 8px">🔒 ' + T("هيدي الميزة لمشتركي خطة الدفع.", "Cette fonction est réservée aux abonnés Pro.") + '</p>';
      h += '<button type="button" class="btn pri" id="callpro">' + T("شوف خطة Pro", "Voir le plan Pro") + '</button>';
    } else {
      if (last) h += '<p class="small" style="margin:0 0 8px">📞 ' + T("آخر مكالمة: ", "Dernier appel : ") + new Date(last.at).toLocaleDateString() + " · " + Math.max(1, Math.round(last.secs / 60)) + T(" دقيقة", " min") + '</p>';
      h += '<button type="button" class="btn pri" id="callgo">' + T("📞 اتصل بممرضة", "📞 Appeler l'infirmière") + '</button>';
    }
    h += '</div></div>';
    box.innerHTML = h;
    var b;
    if ((b = d.getElementById("callpro"))) b.onclick = function () { w.NursinPro.open(T("اتصال من ممرضة", "Appel d'une infirmière")); };
    if ((b = d.getElementById("callgo"))) b.onclick = ring;
  }

  /* ---------- the call overlay ---------- */
  var ov = null, st = "idle", t0 = 0, tickT = 0, ringT = 0, ac = null, rec = null, listening = false, speaking = false, muteTts = false;
  var hist = [], log = [], fbIdx = 0, idleT = 0, busy = false, liveEl = null, speakTok = 0, ac2 = null, voxWin = null, voxFrame = null, micHold = false;

  function build() {
    if (ov) return;
    css();
    ov = d.createElement("div"); ov.id = "callov"; ov.className = "callov"; ov.hidden = true;
    ov.innerHTML = '<div class="callin">'
      + '<div class="callav" aria-hidden="true">👩‍⚕️</div>'
      + '<div class="callname">' + NURSE + '<small>' + NURSE_ROLE + '</small></div>'
      + '<div class="callstate" id="callstate"></div>'
      + '<div class="calltimer" id="calltimer" hidden></div>'
      + '<div class="callcap" id="callcap" aria-live="polite"></div>'
      + '<div class="callbtns" id="callbtns"></div>'
      + '<div class="callnote" id="callnote"></div>'
      + '</div>';
    d.body.appendChild(ov);
  }
  function el(id) { return d.getElementById(id); }
  function setState(s) { var e = el("callstate"); if (e) e.textContent = s || ""; }
  function cap(who, text) {
    var c = el("callcap"); if (!c || !text) return;
    var p = d.createElement("p");
    if (who === "me") p.className = "me"; else if (who === "sys") p.className = "sys";
    p.textContent = (who === "me" ? T("أنت: ", "Toi : ") : who === "sys" ? "⚠️ " : NURSE + ": ") + text;
    c.appendChild(p); c.scrollTop = c.scrollHeight;
    if (who !== "live") log.push({ who: who, t: text });
  }
  function live(text) {
    var c = el("callcap"); if (!c) return;
    if (!liveEl) { liveEl = d.createElement("p"); liveEl.className = "live"; c.appendChild(liveEl); }
    liveEl.textContent = T("أنت: ", "Toi : ") + text;
    c.scrollTop = c.scrollHeight;
  }
  function liveClear() { if (liveEl && liveEl.parentNode) liveEl.parentNode.removeChild(liveEl); liveEl = null; }
  function buttons(list) {
    var b = el("callbtns"); if (!b) return; b.innerHTML = "";
    list.forEach(function (x) {
      var btn = d.createElement("button"); btn.type = "button"; btn.id = x.id; if (x.cls) btn.className = x.cls;
      btn.textContent = x.icon; btn.setAttribute("aria-label", x.label || x.icon);
      btn.onclick = x.on; b.appendChild(btn);
    });
  }
  function timer(on) {
    clearInterval(tickT);
    var tm = el("calltimer"); if (tm) tm.hidden = !on;
    if (!on) return;
    tickT = setInterval(function () {
      var s = Math.max(0, Math.round((Date.now() - t0) / 1000));
      if (tm) tm.textContent = pad(Math.floor(s / 60)) + ":" + pad(s % 60);
    }, 1000);
  }

  /* ---------- ringtone (only after a tap: the browser's audio rule) ---------- */
  function ringStart() {
    var AC = w.AudioContext || w.webkitAudioContext; if (!AC) return;
    ringStop();
    try { ac = new AC(); } catch (e) { return; }
    var burst = function () {
      if (!ac || ac.state === "closed") return;
      [0, 0.32].forEach(function (off) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + off;
        o.type = "sine"; o.frequency.value = 880;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.3);
      });
    };
    burst(); ringT = setInterval(burst, 1800);
  }
  function ringStop() { clearInterval(ringT); ringT = 0; if (ac) { try { ac.close(); } catch (e) {} ac = null; } }

  /* ---------- voice out (the nurse): the best Arabic voice this phone has ---------- */
  function allVoices() { return ((w.speechSynthesis && w.speechSynthesis.getVoices()) || []); }
  function arVoices() { return allVoices().filter(function (v) { return /^ar/i.test(v.lang || ""); }); }
  function voiceScore(v) {
    var n = (v.name || "") + " " + (v.voiceURI || ""), sc = /^ar/i.test(v.lang || "") ? 10 : 0;
    if (!sc) return -1;
    if (/female|woman|girl|salma|hoda|zaynab|layla|laila|amany|sana|nada|mariam|hala|هدى|سلمى|زينب|ليلى|هالة|عائشة/i.test(n)) sc += 5;
    if (/natural|neural|enhanced|premium|online|wavenet|studio/i.test(n)) sc += 4;   // the nicer cloud/neural voices
    if (/google/i.test(n)) sc += 2;
    if (v.localService === false) sc += 1;
    return sc;
  }
  function pickVoice() {
    var vs = allVoices(); if (!vs.length) return null;
    var saved = lsGet(VK);
    if (saved) { var f = vs.filter(function (v) { return v.voiceURI === saved; })[0]; if (f) return f; }
    var ar = arVoices(), best = null, bs = -1;
    ar.forEach(function (v) { var s = voiceScore(v); if (s > bs) { bs = s; best = v; } });
    return best;                                     // no Arabic voice: let the engine choose with lang ar-SA
  }
  // iPhone loads its voices late (often after the first speech): wait a bit before saying «ما في صوت عربي»
  function whenVoices(cb) {
    if (allVoices().length) return cb();
    var done = false, t = setTimeout(function () { if (!done) { done = true; cb(); } }, 1800);
    try {
      var h = function () { if (done) return; done = true; clearTimeout(t); cb(); };
      if (w.speechSynthesis.addEventListener) w.speechSynthesis.addEventListener("voiceschanged", h);
      else w.speechSynthesis.onvoiceschanged = h;
    } catch (e) { if (!done) { done = true; clearTimeout(t); cb(); } }
  }
  function voiceList() { return arVoices().sort(function (a, b) { return voiceScore(b) - voiceScore(a); }); }
  function voiceName(v) { return v ? (v.name || v.lang) + " (" + v.lang + ")" : T("الصوت الافتراضي", "Voix par défaut"); }
  function cycleVoice() {
    var vs = voiceList(); if (vs.length < 2) return;
    var cur = pickVoice(), i = vs.indexOf(cur), nx = vs[(i + 1) % vs.length];
    lsSet(VK, nx.voiceURI);
    cap("sys", T("الصوت: ", "Voix : ") + voiceName(nx));
    previewVoice();
    voiceBtn(); voiceNote();
  }
  function previewVoice() {
    var v = pickVoice(); if (!w.speechSynthesis) return;
    try { w.speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(T("أهلين، معك ليلى. كيف فيني ساعدك اليوم؟", "Allô, ici Laila. Comment puis-je t'aider ?"));
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "ar-SA";
    u.rate = 0.95; u.pitch = 1;
    try { w.speechSynthesis.speak(u); } catch (e) {}
  }
  function voiceBtn() {
    var b = el("callvoice"); if (!b) return;
    b.hidden = !(netBad >= 1 && voiceList().length > 1);   // the phone's voice is only a backup: offer it only if the site voice failed
  }
  function voiceNote() {
    var n = el("callnote"); if (!n) return;
    var online = w.navigator && w.navigator.onLine !== false;
    var msg = "";
    if (!(online && netBad < 2) && !pickVoice()) msg = T("صوت الموقع ما وصل، وما في صوت عربي على هالتلفون - نزّل صوت عربي من: الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات ← العربية.",
      "La voix du site est injoignable et ce téléphone n'a pas de voix arabe - Réglages → Accessibilité → Contenu énoncé → Voix → Arabe.");
    if (!SRc()) msg += (msg ? " " : "") + T("والمتصفح ما بيدعم الاستماع للصوت - جرّب Chrome أو Edge.",
      "Et ce navigateur ne reconnaît pas la voix - essaie Chrome ou Edge.");
    n.textContent = msg;
  }
  function sents(t) {
    var out = [], cur = "";
    for (var i = 0; i < t.length; i++) {
      var ch = t[i]; cur += ch;
      if (".!?؟…".indexOf(ch) >= 0 && (i + 1 >= t.length || /[\s»")]/.test(t[i + 1]))) { out.push(cur.trim()); cur = ""; }
    }
    if (cur.trim()) out.push(cur.trim());
    var merged = [];
    out.forEach(function (s) {
      if (!s) return;
      if (merged.length && (s.length < 14 || merged[merged.length - 1].length < 14)) merged[merged.length - 1] += " " + s;
      else merged.push(s);
    });
    return merged.length ? merged : [t];
  }
  function speak(text, done) {
    cap("nurse", text);
    var my = ++speakTok;
    if (muteTts) { setState(""); done && done(); return; }
    speaking = true; micHold = true; setState(T("بتحكي…", "Elle parle…")); micPause(); aSession("playback");
    var parts = sents(text), i = 0;
    function finAll() {
      if (my !== speakTok) return;
      speaking = false; setState(listening ? T("بسمعك… احكي", "Je t'écoute…") : ""); micHold = false;
      setTimeout(function () { micResume(); }, 280);   // let the speaker close before the mic opens (iPhone keeps one audio session)
      done && done();
    }
    function next() {
      if (my !== speakTok) return;
      if (i >= parts.length) return finAll();
      var txt = parts[i++];
      var after = function () { if (my !== speakTok) return; setTimeout(next, 110); };   // a short breath between sentences
      if (netBad < 2 && w.navigator && w.navigator.onLine !== false) {
        sayNet(txt, function (ok) {
          if (my !== speakTok) return;
          if (ok) { netBad = 0; return after(); }
          netBad++; if (netBad === 2) { voiceNote(); voiceBtn(); }
          devSay(txt, after);
        });
      } else devSay(txt, after);
    }
    setTimeout(next, 260);   // the mic closes first, then the voice starts
  }
  /* the site's voice (same on every phone) - falls back to the phone's Arabic voice, then a soft tone: always a sound.
     The audio plays inside a hidden same-origin iframe whose document is «no-referrer»: the voice service refuses
     requests that carry a Referer, and this way the rest of the page keeps its normal referrer for ads/analytics. */
  function makeVox() {
    if (voxFrame || !d.body) return;
    voxFrame = d.createElement("iframe");
    voxFrame.style.cssText = "display:none;width:0;height:0;border:0";
    voxFrame.setAttribute("aria-hidden", "true");
    voxFrame.setAttribute("tabindex", "-1");
    voxFrame.onload = function () { try { voxWin = voxFrame.contentWindow; } catch (e) {} };
    voxFrame.srcdoc = '<!doctype html><html><head><meta name="referrer" content="no-referrer"></head><body></body></html>';
    d.body.appendChild(voxFrame);
  }
  function clean(t) { return String(t || "").replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "").replace(/[*_#`]/g, ""); }
  /* iOS: one audio session - 'play-and-record' while the mic is open, 'playback' while the nurse talks */
  function aSession(t) { try { if (w.navigator && navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} }
  function netSay(txt, cb) {
    if (!voxWin) return cb(false);
    var a;
    try { a = new voxWin.Audio(TTS + encodeURIComponent(clean(txt).slice(0, 190))); } catch (e) { return cb(false); }
    playAudio(a, txt, cb);
  }
  /* the same voice fetched by the Service Worker (its request carries no Referer), played from the page itself:
     the safer path on iPhone, where audio inside a frame can stay locked */
  var ttsSeq = 0, ttsWait = {};
  function ttsInit() {
    if (!w.navigator || !navigator.serviceWorker || !navigator.serviceWorker.addEventListener) return;
    navigator.serviceWorker.addEventListener("message", function (e) {
      var m = e.data || {};
      if (m.type !== "nursin-tts" || m.id == null) return;
      var f = ttsWait[m.id]; if (!f) return;
      delete ttsWait[m.id];
      f(m.fail ? null : m.buf);
    });
  }
  function swSay(txt, cb) {
    var ctl = w.navigator && navigator.serviceWorker && navigator.serviceWorker.controller;
    if (!ctl || !ctl.postMessage) return cb(false);
    var id = ++ttsSeq, done = false;
    var to = setTimeout(function () { if (done) return; done = true; delete ttsWait[id]; cb(false); }, 6000);
    ttsWait[id] = function (buf) {
      if (done) return; done = true; clearTimeout(to);
      if (!buf) return cb(false);
      try { playAudio(new Audio(URL.createObjectURL(new Blob([buf], { type: "audio/mpeg" }))), txt, cb); }
      catch (e) { cb(false); }
    };
    try { ctl.postMessage({ type: "nursin-tts", id: id, text: clean(txt) }); } catch (e) { clearTimeout(to); delete ttsWait[id]; cb(false); }
  }
  function sayNet(txt, cb) {
    swSay(txt, function (ok) { if (ok) return cb(true); netSay(txt, cb); });
  }
  function playAudio(a, txt, cb) {
    var done = false, wd = setTimeout(function () { fin(false); }, Math.min(20000, 3500 + txt.length * 110));
    function fin(ok) { if (done) return; done = true; clearTimeout(wd); try { a.pause(); } catch (e) {} cb(ok); }
    try { a.playbackRate = 1.2; } catch (e) {}   // the voice service speaks a bit slowly: 1.2 sounds like a person
    a.onloadedmetadata = function () {
      try {
        var dd = +a.duration || 0;
        if (dd > 0 && dd < 120) { clearTimeout(wd); wd = setTimeout(function () { fin(false); }, Math.min(20000, 1000 + dd * 1200)); }
      } catch (e) {}
    };
    a.onended = function () { fin(true); };
    a.onerror = function () { fin(false); };
    try { var p = a.play(); if (p && p.catch) p.catch(function () { fin(false); }); } catch (e) { fin(false); }
  }
  function devSay(txt, cb) {
    if (!w.speechSynthesis) return beep(cb);
    var v = pickVoice();
    if (!v) return beep(cb);                    // no Arabic voice: never read Arabic in an English/Siri voice
    var u = new SpeechSynthesisUtterance(txt);
    u.voice = v; u.lang = v.lang; u.rate = 1; u.pitch = 1;
    var ended = false, wd, sw, started = false;
    function fin() { if (ended) return; ended = true; clearTimeout(wd); clearTimeout(sw); cb(); }
    wd = setTimeout(fin, Math.min(30000, 2000 + txt.length * 95));      // a phone that silently drops the utterance
    sw = setTimeout(function () { if (!started) fin(); }, 2500);        // iOS: a voice that never starts
    u.onstart = function () { started = true; clearTimeout(sw); };
    u.onend = fin; u.onerror = fin;
    try { w.speechSynthesis.speak(u); if (w.speechSynthesis.paused) w.speechSynthesis.resume(); } catch (e) { fin(); }
  }
  function beep(cb) {
    try {
      var AC = w.AudioContext || w.webkitAudioContext;
      if (!AC) return cb();
      if (!ac2) ac2 = new AC();
      if (ac2.state === "suspended") ac2.resume();
      var o = ac2.createOscillator(), g = ac2.createGain(), t = ac2.currentTime;
      o.frequency.value = 640;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(ac2.destination); o.start(t); o.stop(t + 0.2);
    } catch (e) {}
    setTimeout(cb, 240);
  }
  function unlockAudio() {
    try {
      var AC = w.AudioContext || w.webkitAudioContext;
      if (!AC) return;
      if (!ac2) ac2 = new AC();
      if (ac2.state === "suspended") ac2.resume();
      var b = ac2.createBuffer(1, 1, 22050), s = ac2.createBufferSource();
      s.buffer = b; s.connect(ac2.destination); s.start(0);
    } catch (e) {}
  }
  /* a silent WAV played inside the tap: iPhone then lets the page play the nurse's audio later */
  var SILENT = "data:audio/wav;base64,UklGRkQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";
  function unlockMain() {
    try { var a = new Audio(SILENT); a.volume = 0.01; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  /* ---------- voice in (the student, mic only) ---------- */
  function SRc() { return w.SpeechRecognition || w.webkitSpeechRecognition || null; }
  function micStart() {
    var C = SRc(); if (!C) return;
    aSession("play-and-record");
    if (!rec) {
      rec = new C(); rec.lang = "ar-SA"; rec.continuous = true; rec.interimResults = true;
      rec.onresult = function (e) {
        var fin = "", mix = "";
        for (var i = e.resultIndex; i < e.results.length; i++) {
          var tx = e.results[i][0].transcript;
          if (e.results[i].isFinal) fin += tx; else mix += tx;
        }
        if (mix) live(mix.trim());
        if (fin) { liveClear(); heard(fin.trim()); }
      };
      rec.onerror = function (e) {
        if (e.error === "no-speech" || e.error === "aborted") return;
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          listening = false; micBtn(); setState("");
          cap("sys", T("لازم تسمح للميكروفون من إعدادات المتصفح.", "Autorise le micro dans le navigateur."));
          return;
        }
        if (e.error === "audio-capture") { cap("sys", T("ما في ميكروفون متاح.", "Aucun micro disponible.")); return; }
        if (e.error === "network") { setTimeout(function () { if (listening && !speaking) { try { rec.start(); } catch (x) {} } }, 800); return; }
        setState("");
      };
      rec.onend = function () { if (listening && !speaking) setTimeout(function () { if (listening && !speaking) { try { rec.start(); } catch (e) {} } }, 150); };
    }
    listening = true; micBtn();
    try { rec.start(); } catch (e) {}
    setState(T("بسمعك… احكي", "Je t'écoute…"));
    armIdle();
  }
  function micPause() { if (rec && listening) { try { rec.stop(); } catch (e) {} } }
  function micResume() { if (micHold) return; if (rec && listening && !speaking) { try { rec.start(); } catch (e) {} } }
  function micStop() { listening = false; clearTimeout(idleT); liveClear(); if (rec) { try { rec.stop(); } catch (e) {} } micBtn(); }
  function micBtn() {
    var b = el("callmic"); if (!b) return;
    b.textContent = listening ? "🎤" : "🔇";
    b.className = listening ? "" : "off";
  }

  function heard(text) {
    if (!text || busy) return;
    cap("me", text);
    hist.push({ role: "user", text: text });
    if (hist.length > KEEP_MSG) hist = hist.slice(-KEEP_MSG);
    nurseReply();
  }
  function armIdle() {
    clearTimeout(idleT);
    idleT = setTimeout(function () {
      if (st !== "live" || speaking || busy) return;
      speak(T("ما سمعتك منيح… في شي؟ احكي أقرب للتلفون.", "Je ne t'entends pas bien… tu parles ? Rapproche-toi du téléphone."), armIdle);
    }, 22000);
  }

  /* ---------- the nurse's brain: the AI endpoint, else the scripted lines ---------- */
  function nurseReply() {
    busy = true;
    netBad = 0;                        // every turn gets a fresh try of the site's voice (a one-off failure must not silence the call)
    setState(T("عم تفكّر…", "Elle réfléchit…"));
    aiReply().then(function (txt) {
      if (st !== "live") { busy = false; return; }
      if (!txt) { txt = FB(); }
      hist.push({ role: "assistant", text: txt });
      if (hist.length > KEEP_MSG) hist = hist.slice(-KEEP_MSG);
      speak(txt, function () { busy = false; armIdle(); });
    });
  }
  function FB() {
    var x = FALLBACK[Math.min(fbIdx, FALLBACK.length - 1)]; fbIdx++;
    return x;
  }
  function aiReply() {
    var ctl = w.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    return fetch(API, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: hist.slice(-8), context: PERSONA }), signal: ctl ? ctl.signal : undefined
    }).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (j) { clearTimeout(to); return j && typeof j.text === "string" ? j.text.trim() : ""; })
      .catch(function () { clearTimeout(to); return ""; });
  }

  /* ---------- states ---------- */
  function ring() {
    if (!paid()) { try { w.NursinPro.open(T("اتصال من ممرضة", "Appel d'une infirmière")); } catch (e) {} return; }
    build(); st = "ring"; hist = []; log = []; fbIdx = 0; micHold = false;
    ov.hidden = false; ov.className = "callov ring"; d.body.classList.add("callon");
    if (el("callcap")) el("callcap").innerHTML = "";
    liveClear();
    setState(T("ممرضة بتتصل فيك…", "Une infirmière t'appelle…"));
    var tm = el("calltimer"); if (tm) tm.hidden = true;
    var nt = el("callnote"); if (nt) nt.textContent = "";
    buttons([
      { id: "callno", icon: "📵", label: T("رفض", "Refuser"), on: end },
      { id: "callyes", icon: "📞", label: T("ردّ", "Répondre"), cls: "big", on: accept }
    ]);
    ringStart();
  }
  function accept() {
    ringStop();
    unlockAudio();                 // iOS: the tap that answers unlocks every later sound
    unlockMain();
    netBad = 0;
    ov.className = "callov"; st = "live"; t0 = Date.now(); timer(true);
    var tm = el("calltimer"); if (tm) tm.hidden = false;
    var btns = [
      { id: "callmic", icon: "🎤", label: T("الميكروفون", "Micro"), on: function () { if (listening) micStop(); else micStart(); } },
      { id: "callmute", icon: "🔊", label: T("كتم الصوت", "Couper le son"), on: mute },
      { id: "callvoice", icon: "🎚️", label: T("غيّر صوت الممرضة", "Changer la voix"), on: cycleVoice }
    ];
    btns.push({ id: "callend", icon: "📴", label: T("إنهاء", "Terminer"), cls: "big", on: end });
    buttons(btns);
    voiceBtn();
    voiceNote();
    whenVoices(function () { if (st === "live") { voiceBtn(); voiceNote(); } });
    if (!SRc()) {
      // voice-only by design: without mic recognition there is nothing to answer with
      setState("");
      speak(T("ألو؟ … الو؟ ما بسمعك… يمكن الخط سيء.", "Allô ? … Je ne t'entends pas…"), null);
      return;
    }
    var greet = T("ألو؟ أهلين، معك ليلى من جناح الباطنية. كيفك اليوم؟ شو في شي بدك تحكي فيه؟", "Allô ? Ici Laila, infirmière du service de médecine. Comment vas-tu ?");
    hist.push({ role: "assistant", text: greet });
    speak(greet, function () { micStart(); });
  }
  function mute() {
    muteTts = !muteTts;
    var b = el("callmute"); if (b) b.textContent = muteTts ? "🔇" : "🔊";
    if (muteTts && w.speechSynthesis) { try { w.speechSynthesis.cancel(); } catch (e) {} speakTok++; speaking = false; micResume(); }
  }
  function end() {
    ringStop();
    speakTok++;
    if (w.speechSynthesis) { try { w.speechSynthesis.cancel(); } catch (e) {} }
    micStop(); speaking = false; busy = false; clearInterval(tickT);
    var secs = st === "live" ? Math.max(1, Math.round((Date.now() - t0) / 1000)) : 0;
    if (st === "live" && log.length) {
      var past = lsGet(CK) || [];
      past.unshift({ at: Date.now(), secs: secs, turns: log.filter(function (x) { return x.who === "me"; }).length, log: log.slice(-60) });
      lsSet(CK, past.slice(0, KEEP));
    }
    st = "idle";
    if (ov) ov.hidden = true;
    d.body.classList.remove("callon");
    render();
  }

  function boot() {
    if (!d.body) return;
    makeVox();
    ttsInit();
    render();
    d.addEventListener("nursin:pro", render);
  }
  w.NursinCall = { ring: ring, end: end, accept: accept };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(window, document);
