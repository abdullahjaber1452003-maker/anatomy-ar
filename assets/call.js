/* 📞 «اتصال من ممرضة» - free talk with a nurse, by voice (Abdullah, Dec 19 2026: «يجيني اتصال من ممرض ويسألني شي واتكلم معه عن هالشي» + «حكي حر» + «صوت بس» + «Pro بس»).
   The card on discuss.html rings like an incoming call (accept / decline), then a full-screen call: the nurse (ليلى) speaks with
   speechSynthesis, the student answers with the microphone (SpeechRecognition, no typing), and the nurse's replies come from the
   same AI endpoint as the tutor (assets/tutor.js: POST {messages:[{role,text}], context}) with a nurse persona - if it is offline
   or fails, a small scripted list keeps the call going. Paid Pro plan only (NursinPro mode «pro»/«admin», never the trial), like
   the offline pack. No server of our own, nothing saved but the last calls on this phone (nursin_calls_v1). */
(function (w, d) {
  "use strict";
  var API = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";
  var CK = "nursin_calls_v1", KEEP = 5, KEEP_MSG = 10;
  var NURSE = "ليلى", NURSE_ROLE = "ممرضة الجناح الباطني";
  var PERSONA = "أنتِ ممرضة اسمها ليلى بتشتغي بجناح الباطنية بمستشفى بلبنان، وبتحكي بالهاتف مع طالب/ة تمريض. "
    + "احكي بالعربي اللبناني البسيط مع المصطلحات الطبية بالفرنسي (tension، perfusion، glycémie، sonde...). "
    + "كوني ودودة وطبيعية، ردودك قصيرة (جملة أو جملتين كتير)، واسألي دايماً سؤال واحد بآخر الرد. "
    + "إذا الطالب سألك عن شي طبي جاوبيه من أساسيات التمريض، وإذا السؤال خطر (جرعة دواء، تشخيص شخصي) ذكّريه يراجع الطبيب أو المرجع الرسمي. "
    + "ما تكرري نفسك، وكأنك فعلاً على التلفون: بلا علامات ماركداون، بلا لستات، نص عادي بس.";
  var FALLBACK = [
    "حكيني شوي - شو أكتر شي شغل عليه هالأسبوع بدراستك؟",
    "بتشوفي كتير مرضى سكري بالجناح؟ كيف بتتعاملي معهن؟",
    "بيني وبينك، الـ perfusion كتير بتتعبني... عندك نصيحة؟",
    "طيب شو أكتر شي بتحسيه صعب بمادة التمريض؟",
    "يلا أنا رح رجع للجناح... شكراً عالحكي، اتصل فيني وقت بدك."
  ];

  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mode() { var P = w.NursinPro; try { return P && P.status ? P.status().mode : ""; } catch (e) { return ""; } }
  function paid() { var m = mode(); return m === "pro" || m === "admin"; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- styles ---------- */
  function css() {
    if (d.getElementById("callcss")) return;
    var s = d.createElement("style"); s.id = "callcss";
    s.textContent =
      ".callcard h2{margin:0 0 6px}" +
      ".callov{position:fixed;inset:0;z-index:2147483500;display:flex;align-items:center;justify-content:center;padding:18px;color:#fff;" +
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
      ".callcap p{margin:0 0 6px}.callcap .me{color:#99f6e4;font-style:italic}" +
      ".callbtns{display:flex;gap:16px;margin-top:8px}" +
      ".callbtns button{width:62px;height:62px;border-radius:50%;border:0;font-size:24px;cursor:pointer;color:#fff;background:rgba(255,255,255,.16);font-family:inherit}" +
      ".callbtns button.big{width:70px;height:70px;font-size:27px}" +
      ".callbtns #callend{background:#dc2626}.callbtns #callyes{background:#16a34a}" +
      ".callbtns button.off{background:rgba(220,38,38,.85)}" +
      ".callbtns button[disabled]{opacity:.4}" +
      ".callnote{font-size:12px;opacity:.6;max-width:100%}";
    d.head.appendChild(s);
  }

  /* ---------- the card on discuss.html ---------- */
  function render() {
    var box = d.getElementById("callcard"); if (!box) return;
    var ok = paid(), past = lsGet(CK) || [], last = past[0];
    var h = '<h2>📞 ' + T("اتصال من ممرضة", "Appel d'une infirmière") + ' <span class="protag">PRO</span></h2>';
    h += '<p class="small">' + T("ممرضة من الجناح بتتصل فيك وبتسألك، وبترد عليها بصوتك - تمرين حكي حر من غير كتابة.",
      "Une infirmière t'appelle et te pose des questions ; tu réponds à la voix - conversation libre, sans écrire.") + '</p>';
    if (!ok) {
      h += '<p class="small">🔒 ' + T("هيدي الميزة لمشتركي خطة الدفع.", "Cette fonction est réservée aux abonnés Pro.") + '</p>';
      h += '<p><button type="button" class="btn pri" id="callpro">' + T("شوف خطة Pro", "Voir le plan Pro") + '</button></p>';
    } else {
      if (last) h += '<p class="small">📞 ' + T("آخر مكالمة: ", "Dernier appel : ") + new Date(last.at).toLocaleDateString() + " · " + Math.max(1, Math.round(last.secs / 60)) + T(" دقيقة", " min") + '</p>';
      h += '<p><button type="button" class="btn pri" id="callgo">' + T("📞 جرّب مكالمة من ممرضة", "📞 Essayer l'appel") + '</button></p>';
    }
    box.innerHTML = h;
    var b;
    if ((b = d.getElementById("callpro"))) b.onclick = function () { w.NursinPro.open(T("اتصال من ممرضة", "Appel d'une infirmière")); };
    if ((b = d.getElementById("callgo"))) b.onclick = ring;
  }

  /* ---------- the call overlay ---------- */
  var ov = null, st = "idle", t0 = 0, tickT = 0, ringT = 0, ac = null, rec = null, listening = false, speaking = false, muteTts = false;
  var hist = [], turn = 0, log = [], fbIdx = 0, lastHeard = 0, idleT = 0, busy = false;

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
    var p = d.createElement("p"); if (who === "me") p.className = "me";
    p.textContent = (who === "me" ? T("أنت: ", "Toi : ") : who === "sys" ? "⚠️ " : NURSE + ": ") + text;
    c.appendChild(p); c.scrollTop = c.scrollHeight;
    log.push({ who: who, t: text });
  }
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

  /* ---------- voice out (the nurse) ---------- */
  function pickVoice() {
    var vs = (w.speechSynthesis && w.speechSynthesis.getVoices()) || [];
    var ar = vs.filter(function (v) { return /^ar/i.test(v.lang || ""); });
    var fem = ar.filter(function (v) { return /female|salma|hoda|zaynab|layla|laila|amany|sana|nada|mariam|هدى|سلمى|زينب/i.test(v.name || ""); });
    return fem[0] || ar[0] || null;
  }
  function speak(text, done) {
    cap("nurse", text);
    if (!w.speechSynthesis || muteTts) { setState(""); done && done(); return; }
    try { w.speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(text), v = pickVoice();
    if (v) u.voice = v; u.lang = (v && v.lang) || "ar-SA"; u.rate = 0.98; u.pitch = 1.06;
    speaking = true; setState(T("بتحكي…", "Elle parle…")); micPause();
    var ended = false, wd;
    var fin = function () {
      if (ended) return; ended = true; clearTimeout(wd);
      speaking = false; setState(listening ? T("بسمعك… احكي", "Je t'écoute…") : ""); micResume(); done && done();
    };
    // some phones silently drop the utterance (no onend): a watchdog keeps the call going
    wd = setTimeout(fin, Math.min(30000, 2500 + text.length * 95));
    u.onend = fin; u.onerror = fin;
    try { w.speechSynthesis.speak(u); } catch (e) { fin(); }
  }
  if (w.speechSynthesis) { try { w.speechSynthesis.onvoiceschanged = function () {}; } catch (e) {} }

  /* ---------- voice in (the student, mic only) ---------- */
  function SRc() { return w.SpeechRecognition || w.webkitSpeechRecognition || null; }
  function micStart() {
    var C = SRc(); if (!C) return;
    if (!rec) {
      rec = new C(); rec.lang = "ar-SA"; rec.continuous = true; rec.interimResults = true;
      rec.onresult = function (e) {
        var fin = "";
        for (var i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) fin += e.results[i][0].transcript;
        if (fin) heard(fin.trim());
      };
      rec.onerror = function (e) {
        if (e.error === "no-speech" || e.error === "aborted") return;
        if (e.error === "not-allowed" || e.error === "service-not-allowed") { setState(""); cap("sys", T("لازم تسمح للميكروفون من إعدادات المتصفح.", "Autorise le micro dans le navigateur.")); listening = false; return; }
        setState("");
      };
      rec.onend = function () { if (listening && !speaking) { try { rec.start(); } catch (e) {} } };
    }
    listening = true;
    try { rec.start(); } catch (e) {}
    setState(T("بسمعك… احكي", "Je t'écoute…"));
    armIdle();
  }
  function micPause() { if (rec && listening) { try { rec.stop(); } catch (e) {} } }
  function micResume() { if (rec && listening && !speaking) { try { rec.start(); } catch (e) {} } }
  function micStop() { listening = false; clearTimeout(idleT); if (rec) { try { rec.stop(); } catch (e) {} } }

  function heard(text) {
    if (!text || busy) return;
    lastHeard = Date.now();
    cap("me", text);
    hist.push({ role: "user", text: text });
    if (hist.length > KEEP_MSG) hist = hist.slice(-KEEP_MSG);
    nurseReply();
  }
  function armIdle() {
    clearTimeout(idleT);
    idleT = setTimeout(function () {
      if (st !== "live" || speaking) return;
      speak(T("ما سمعتك منيح… في شي؟ احكي أقرب للتلفون.", "Je ne t'entends pas bien… tu parles ? Rapproche-toi du téléphone."), armIdle);
    }, 22000);
  }

  /* ---------- the nurse's brain: the AI endpoint, else the scripted lines ---------- */
  function nurseReply() {
    busy = true;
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
    build(); st = "ring"; hist = []; log = []; fbIdx = 0; turn = 0;
    ov.hidden = false; ov.className = "callov ring"; d.body.classList.add("callon");
    if (el("callcap")) el("callcap").innerHTML = "";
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
    ov.className = "callov"; st = "live"; t0 = Date.now(); timer(true);
    var tm = el("calltimer"); if (tm) tm.hidden = false;
    buttons([
      { id: "callmute", icon: "🔊", label: T("كتم الصوت", "Couper le son"), on: mute },
      { id: "callend", icon: "📴", label: T("إنهاء", "Terminer"), cls: "big", on: end }
    ]);
    var note = el("callnote");
    if (!SRc()) {
      // voice-only by design: without the mic recognition there is nothing to answer with
      if (note) note.textContent = T("المتصفح ما بيدعم الاستماع للصوت. جرّب Chrome أو Edge على أندرويد.", "Ce navigateur ne reconnaît pas la voix. Essaie Chrome ou Edge sur Android.");
      setState("");
      speak(T("أهلين؟ … الو؟ ما بسمعك…", "Allô ? … Je ne t'entends pas…"), null);
      return;
    }
    var greet = T("أهلين! معك ليلى، ممرضة من الجناح الباطني. كيف فيني ساعدك اليوم؟", "Allô ! Ici Laila, infirmière du service de médecine. Comment puis-je t'aider ?");
    hist.push({ role: "assistant", text: greet });
    speak(greet, function () { micStart(); });
  }
  function mute() {
    muteTts = !muteTts;
    var b = el("callmute"); if (b) { b.textContent = muteTts ? "🔇" : "🔊"; b.className = muteTts ? "off" : ""; }
    if (muteTts && w.speechSynthesis) { try { w.speechSynthesis.cancel(); } catch (e) {} }
  }
  function end() {
    ringStop();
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
    if (!d.getElementById("callcard")) return;
    render();
    d.addEventListener("nursin:pro", render);
  }
  w.NursinCall = { ring: ring, end: end, accept: accept };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(window, document);
