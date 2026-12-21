/* 📞 «اتصال من ممرضة» - free talk with a nurse, by voice (Abdullah, Dec 19 2026).
   Home page card (#callcard, Pro plans only; never in the discuss tab): rings like an incoming call, then a full-screen call.
   Voice out = the site's own natural Lebanese nurse voice (ar-LB-LaylaNeural, with a Gemini Flash TTS safety net), synthesized
   for free by our own worker in one consistent voice and played through the Web Audio API - no native <audio>, no
   «google.com» media tile, no device/Siri voice. Each sentence is fetched in parallel so she answers quickly, and a
   🎚️ pill on the call screen cycles her pace (هادية / عادية / سريعة) - prosody rate on the server, so the pitch stays natural.
   Voice in = the student only, SpeechRecognition (fresh recognizer each turn, live preview, tap mic to interrupt).
   Replies = the same AI endpoint as the tutor with a short warm Lebanese nurse persona; if it fails twice she says so honestly.
   Nothing leaves the phone except the turn text, and only the last 5 calls stay in nursin_calls_v1. */
(function (w, d) {
  "use strict";
  var API = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";
  var VOICE_API = API.replace(/\/+$/, "") + "/tts";
  /* the worker picks the voice (Lebanese Arabic / French) and returns ready MP3 or WAV audio.
     The phone's own voices are never used; the same nurse on every phone. */
  var AUDIO_RATE = 1.0;
  var VOX_RATE = 1.25;                // only for the rare emergency fallback (hidden Google TTS frame)
  /* her speaking speed: prosody rate on the worker side (keeps the pitch natural), remembered on this phone */
  var SPEEDS = ["slow", "normal", "fast"], RATE_KEY = "nursin_call_rate_v1";
  var speed = lsGet(RATE_KEY); if (SPEEDS.indexOf(speed) < 0) speed = "slow";
  var CK = "nursin_calls_v1", VK = "nursin_call_voice_v1", KEEP = 5, KEEP_MSG = 10;
  var NURSE = "ليلى", NURSE_ROLE = "ممرضة الجناح الباطني";
  var IDLE_MS = 38000;                // a gentle «لسا معي؟» only after a long real silence, never at 22s
  var GREET_AR = "ألو؟ أهلين، معك ليلى من جناح الباطنية. كيفك اليوم؟ شو في شي بدك تحكي فيه؟";
  var GREET_FR = "Allô ? Ici Laila, infirmière du service de médecine. Comment vas-tu ? De quoi veux-tu parler ?";
  var FAIL_AR = "ما وصلني جواب ع سؤالك، يمكن الخط عم يقطع. عيديلي السؤال بجملة قصيرة؟";
  var FAIL_FR = "Je n'ai pas reçu de réponse, la ligne coupe peut-être. Redis-moi ta question en une phrase ?";
  var PERSONA = "مهم: هيدي مكالمة هاتفية حقيقية مش شرح دراسي طويل؛ تجاهلي أي تعليمات عامة عن الشرح المفصّل والتزمي بهالشخصية. "
    + "أنتِ ليلى، ممرضة لبنانية بتشتغل بجناح الباطنية بمستشفى بلبنان، وعم تحكي عالتلفون مع طالب/ة تمريض. "
    + "جاوبي دغري وبوضوح ع آخر سؤال أو آخر شي قاله الطالب/ة أولاً، وما تتركي سؤاله وتروحي ع موضوع تاني. إذا الكلام مش واضح أو الكلمة مش مفهومة، اسأليها شو قصدها بدل ما تخمّني. "
    + "كوني دايماً هادية، لطيفة، ومهضومة متل ممرضة حقيقية قريبة من القلب عالتلفون: ابدي بردّ قصير فيه إحساس وتفاعل طبيعي (يا الله!، أي والله معك حق، أهلين فيكِ، حبيبي/حبيبتي، طيب اسمعيني، خليني قللك)، عبّري عن انفعال لطيف عند اللزوم (فرح، تعاطف، طمأنينة)، بعدها معلومة صغيرة مفيدة أو رأيكِ الشخصي، وبعدها سؤال واحد بس يرجّع للطالب/ة. "
    + "ردودك قصيرة كتير: جملة أو جملتين بس (بين 12 و30 كلمة)، بلا ماركداون وبلا لستات وبلا رموز وبلا إيموجي - نص عادي متل الكلام. "
    + "احكي بالعربي اللبناني البسيط مع المصطلحات الطبية بالفرنسي (tension، perfusion، glycémie، thyroïde، sonde...). استعملي تعابير طبيعية متنوعة وما تكرري نفس البداية كل مرة. "
    + "إذا السؤال خطر (جرعة دواء، تشخيص شخصي) ذكّريه يراجع الطبيب. ما تقولي إنك ذكاء اصطناعي ولا تذكري إنك مسجلة، كوني ليلى الممرضة وبس.";
  /* the worker answers «صار في مشكلة…» when it is busy / rate-limited: never read that out as if it were the nurse */
  function busyText(t) { return !t || typeof t !== "string" || /^\s*صار في مشكلة/.test(t); }

  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) w.localStorage.removeItem(k); else w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function mode() { var P = w.NursinPro; try { return P && P.status ? P.status().mode : ""; } catch (e) { return ""; } }
  function paid() { var m = mode(); return m === "pro" || m === "admin"; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function speedName(s) {
    s = s || speed;
    return s === "slow" ? T("هادية", "Douce") : s === "fast" ? T("سريعة", "Rapide") : T("عادية", "Normale");
  }

  function svg(n) {
    var p = {
      phone: '<path fill="currentColor" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>',
      hang: '<g transform="rotate(135 12 12)"><path fill="currentColor" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></g>',
      mic: '<path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/>',
      micOff: '<path fill="currentColor" d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3 3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z"/>',
      vol: '<path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>',
      volOff: '<path fill="currentColor" d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73 4.27 3zM12 4 9.91 6.09 12 8.18V4z"/>',
      lock: '<path fill="currentColor" d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>'
    };
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (p[n] || "") + "</svg>";
  }

  /* ---------- styles ---------- */
  function css() {
    if (d.getElementById("callcss")) return;
    var s = d.createElement("style"); s.id = "callcss";
    s.textContent =
      /* the global card refresh (body.ui .qcard / html.uion body.ui .qcard) sets background, border, radius and shadow
         with !important; this selector is deliberately heavier so the nurse-call card keeps its dark teal identity */
      "html body .callcard.callcard.callcard.callcard.callcard,.callcard{position:relative;overflow:hidden;background:linear-gradient(135deg,#0f766e 0%,#115e59 52%,#0b3b3a 100%)!important;border:0!important;border-radius:22px!important;color:#f0fdfa!important;padding:18px 20px!important;box-shadow:0 16px 36px -22px rgba(15,118,110,.85)!important}" +
      ".callcard *{box-sizing:border-box}" +
      ".callcard::after{content:'';position:absolute;inset-inline-end:-46px;top:-70px;width:190px;height:190px;border-radius:50%;background:radial-gradient(circle,rgba(94,234,212,.32),rgba(94,234,212,0) 68%);pointer-events:none}" +
      ".callcard .callhead{display:flex;align-items:flex-start;gap:14px;position:relative;z-index:1}" +
      ".callcard .callav2{position:relative;flex:none;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font-size:33px;background:linear-gradient(145deg,rgba(255,255,255,.24),rgba(255,255,255,.08));border:2px solid rgba(153,246,228,.55);box-shadow:0 0 0 6px rgba(94,234,212,.1)}" +
      ".callcard .calldot{position:absolute;inset-inline-end:1px;bottom:3px;width:13px;height:13px;border-radius:50%;background:#34d399;border:2px solid #115e59;box-shadow:0 0 0 2px rgba(52,211,153,.25)}" +
      ".callcard .calltx{flex:1;min-width:0}" +
      ".callcard h2{margin:0 0 4px;font-size:19px;line-height:1.35;color:#fff!important;display:flex;align-items:center;gap:8px;flex-wrap:wrap}" +
      ".callcard .protag{background:#99f6e4;color:#0f766e;font-size:10px;font-weight:800;letter-spacing:.6px;padding:3px 8px;border-radius:999px;vertical-align:middle}" +
      ".callcard .callsub{margin:0 0 7px;font-size:13px;font-weight:700;color:#ccfbf1;display:flex;align-items:center;gap:8px;flex-wrap:wrap}" +
      ".callcard .callon2{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;color:#bbf7d0;background:rgba(6,78,59,.45);padding:2px 8px;border-radius:999px}" +
      ".callcard .callon2 i{width:7px;height:7px;border-radius:50%;background:#4ade80;display:inline-block;animation:calllive 1.8s ease-in-out infinite}" +
      "@keyframes calllive{0%,100%{opacity:1}50%{opacity:.35}}" +
      ".callcard .calldesc{margin:0 0 10px;font-size:13.5px;line-height:1.75;color:rgba(240,253,250,.88)!important}" +
      ".callcard .callchips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}" +
      ".callcard .callchips span{font-size:11.5px;font-weight:600;color:#d1fae5;background:rgba(255,255,255,.11);border:1px solid rgba(255,255,255,.12);padding:3px 9px;border-radius:999px}" +
      ".callcard .calllast{margin:0 0 8px;font-size:12px;color:rgba(240,253,250,.7)}" +
      ".callcard .callnote2{margin:0 0 10px;font-size:13px;color:#fde68a}" +
      ".callcard .callcta{background:#fff!important;color:#0f766e!important;border:0!important;font-weight:800!important;border-radius:999px!important;padding:10px 20px!important;display:inline-flex!important;align-items:center;gap:7px;box-shadow:0 8px 20px -10px rgba(0,0,0,.45);cursor:pointer}" +
      ".callcard .callcta:hover{background:#f0fdfa!important}" +
      ".callcard .callcta .ic{width:18px;height:18px}" +
      ".callov{position:fixed;inset:0;z-index:2147483500;display:flex;align-items:center;justify-content:center;padding:14px;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px));color:#fff;direction:inherit;overflow:hidden;" +
      "background:radial-gradient(120% 85% at 50% 0%,#115e59 0%,#0f172a 56%,#020617 100%)}" +
      ".callov[hidden]{display:none}" +
      "body.callon{overflow:hidden}" +
      ".callin{width:min(420px,100%);max-height:100%;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;position:relative;z-index:1}" +
      ".callwave{display:flex;align-items:center;justify-content:center;gap:4px;height:24px;opacity:.35;transition:opacity .3s}" +
      ".callwave i{display:block;width:4px;height:18px;border-radius:99px;background:#5eead4;transform:scaleY(.28);transition:background .3s}" +
      ".callavwrap{position:relative;width:112px;height:112px;display:grid;place-items:center}" +
      ".callavwrap::before{content:'';position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 180deg,#2dd4bf,#0f766e,#5eead4,#0f766e);opacity:.55;filter:blur(1px)}" +
      ".callav{width:100px;height:100px;border-radius:50%;background:radial-gradient(circle at 35% 25%,#134e4a,#0f172a 75%);display:grid;place-items:center;font-size:48px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.16),0 14px 30px -12px rgba(0,0,0,.6);position:relative;z-index:1}" +
      ".callname{font-weight:800;font-size:20px;line-height:1.3;margin-top:2px}" +
      ".callname small{display:block;font-weight:600;font-size:12.5px;color:#99f6e4;opacity:.9;margin-top:2px}" +
      ".callstate{font-size:14px;font-weight:600;color:rgba(255,255,255,.88);min-height:22px;display:flex;align-items:center;justify-content:center;gap:6px}" +
      ".calltimer{font-variant-numeric:tabular-nums;font-size:12px;font-weight:700;color:#ccfbf1;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.1);padding:3px 11px;border-radius:999px}" +
      ".calltimer[hidden]{display:none}" +
      ".callpills{display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap}" +
      ".callspeed{font-family:inherit;font-size:12px;font-weight:700;color:#ccfbf1;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.1);padding:3px 11px;border-radius:999px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
      ".callspeed:active{transform:scale(.95)}" +
      ".callspeed[hidden]{display:none}" +
      ".callcap{width:100%;min-height:62px;max-height:27vh;overflow:auto;text-align:start;font-size:14.5px;line-height:1.7;background:rgba(2,6,23,.5);border:1px solid rgba(148,163,184,.18);border-radius:18px;padding:10px 14px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);scrollbar-width:thin}" +
      ".callcap p{margin:0 0 8px}.callcap p:last-child{margin-bottom:0}" +
      ".callcap .who{font-weight:800;color:#5eead4;margin-inline-end:3px}" +
      ".callcap .me .who{color:#fde68a}.callcap .me{color:#fef3c7}.callcap .live{color:rgba(255,255,255,.58);font-style:italic}.callcap .live .who{color:rgba(253,230,138,.8)}" +
      ".callcap .sys{color:#fca5a5;font-size:13px;background:rgba(127,29,29,.25);border-radius:10px;padding:5px 9px}" +
      ".callbtns{display:flex;align-items:flex-start;justify-content:center;gap:20px;margin-top:4px;width:100%}" +
      ".callbwrap{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:66px}" +
      ".callbtns button{width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;color:#fff;background:rgba(255,255,255,.13);display:grid;place-items:center;padding:0;font-family:inherit;transition:transform .12s,background .2s;-webkit-tap-highlight-color:transparent}" +
      ".callbtns button:active{transform:scale(.93)}" +
      ".callbtns button .ic{width:25px;height:25px;pointer-events:none}" +
      ".callbwrap.big button{width:70px;height:70px}.callbwrap.big button .ic{width:30px;height:30px}" +
      ".callbwrap .callblb{font-size:11px;font-weight:600;color:rgba(255,255,255,.72);line-height:1.25}" +
      ".callbtns button.red{background:#dc2626;box-shadow:0 10px 22px -10px rgba(220,38,38,.9)}" +
      ".callbtns button.green{background:#16a34a;box-shadow:0 10px 22px -10px rgba(22,163,74,.9)}" +
      ".callbtns button.off{background:rgba(220,38,38,.85)}" +
      ".callbtns button.hot{background:rgba(45,212,191,.28);box-shadow:0 0 0 4px rgba(45,212,191,.18)}" +
      ".callnote{font-size:11.5px;color:rgba(255,255,255,.55);max-width:100%;line-height:1.5;min-height:16px}" +
      ".callov.ring .callavwrap::before{animation:callhalo 1.6s ease-in-out infinite}" +
      ".callov.ring .callavwrap{animation:callbump 1.6s ease-in-out infinite}" +
      "@keyframes callhalo{0%,100%{opacity:.45;transform:scale(1)}50%{opacity:.95;transform:scale(1.08)}}" +
      "@keyframes callbump{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}" +
      ".callov.live .callwave{opacity:.72}" +
      ".callov.speak .callavwrap::before{animation:callhalo 1.3s ease-in-out infinite}" +
      ".callov.speak .callav{animation:calltalk .55s ease-in-out infinite alternate}" +
      "@keyframes calltalk{0%{transform:scale(1) translateY(0) rotate(-1.5deg)}100%{transform:scale(1.06) translateY(-3px) rotate(1.5deg)}}" +
      ".callov.listen .callav{animation:calllisten 1.8s ease-in-out infinite}" +
      "@keyframes calllisten{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}" +
      ".callov.think .callav{animation:callthinkav 1.4s ease-in-out infinite}" +
      "@keyframes callthinkav{0%,100%{transform:rotate(-2deg) scale(.98)}50%{transform:rotate(2deg) scale(1.02)}}" +
      ".callov.speak .callwave{opacity:1}" +
      ".callov.speak .callwave i{animation:callbar .82s ease-in-out infinite;background:#5eead4}" +
      ".callov.speak .callwave i:nth-child(2){animation-delay:.12s}.callov.speak .callwave i:nth-child(3){animation-delay:.24s}.callov.speak .callwave i:nth-child(4){animation-delay:.36s}.callov.speak .callwave i:nth-child(5){animation-delay:.48s}" +
      ".callov.listen .callwave{opacity:.85}" +
      ".callov.listen .callwave i{background:#99f6e4;animation:callbar 1.5s ease-in-out infinite}" +
      ".callov.listen .callwave i:nth-child(2){animation-delay:.2s}.callov.listen .callwave i:nth-child(3){animation-delay:.4s}.callov.listen .callwave i:nth-child(4){animation-delay:.6s}.callov.listen .callwave i:nth-child(5){animation-delay:.8s}" +
      "@keyframes callbar{0%,100%{transform:scaleY(.26)}50%{transform:scaleY(1)}}" +
      ".callov.think .callwave i{animation:callthink 1.2s ease-in-out infinite;background:#fde68a;opacity:.85}" +
      ".callov.think .callwave i:nth-child(2){animation-delay:.15s}.callov.think .callwave i:nth-child(3){animation-delay:.3s}.callov.think .callwave i:nth-child(4){animation-delay:.45s}.callov.think .callwave i:nth-child(5){animation-delay:.6s}" +
      "@keyframes callthink{0%,100%{transform:scaleY(.22);opacity:.4}50%{transform:scaleY(.62);opacity:.9}}" +
      ".callov.muted .callav{filter:grayscale(.35)}" +
      "@media (max-height:640px){.callin{gap:5px}.callavwrap{width:88px;height:88px}.callav{width:78px;height:78px;font-size:38px}.callname{font-size:18px}.callcap{max-height:22vh;font-size:13.5px;padding:8px 12px;min-height:48px}.callbtns button{width:54px;height:54px}.callbwrap.big button{width:64px;height:64px}.callnote{display:none}}" +
      "@media (max-width:360px){.callcard .callhead{gap:10px}.callcard .callav2{width:54px;height:54px;font-size:28px}.callbtns{gap:12px}}";
    d.head.appendChild(s);
  }

  /* ---------- the home card (index.html) ---------- */
  function render() {
    var box = d.getElementById("callcard"); if (!box) return;
    css();
    var ok = paid(), past = lsGet(CK) || [], last = past[0], h;
    var desc = T("ممرضة حقيقية الطابع بتتصل فيك عالتلفون: بتحكيك وبتسألك، وإنت بترد عليها بصوتك بس - حكي حر وطبيعي.",
      "Une infirmière t'appelle : elle te parle et te questionne, tu réponds uniquement à la voix - une conversation libre et naturelle.");
    if (!ok) {
      h = '<div class="callhead"><span class="callav2" aria-hidden="true">👩‍⚕️<i class="calldot"></i></span><div class="calltx">';
      h += '<h2>' + T("اتصال من ممرضة", "Appel d'une infirmière") + ' <span class="protag">PRO</span></h2>';
      h += '<p class="callsub">' + NURSE + ' · ' + NURSE_ROLE + '</p>';
      h += '<p class="small calldesc">' + desc + '</p>';
      h += '<p class="callnote2">' + svg("lock") + ' ' + T("هيدي الميزة لمشتركي خطة الدفع فقط.", "Cette fonction est réservée aux abonnés Pro.") + '</p>';
      h += '<button type="button" class="btn pri callcta" id="callpro">' + T("شوف خطة Pro", "Voir le plan Pro") + '</button>';
      h += '</div></div>';
    } else {
      h = '<div class="callhead"><span class="callav2" aria-hidden="true">👩‍⚕️<i class="calldot"></i></span><div class="calltx">';
      h += '<h2>' + T("اتصال من ممرضة", "Appel d'une infirmière") + ' <span class="protag">PRO</span></h2>';
      h += '<p class="callsub">' + NURSE + ' · ' + NURSE_ROLE + ' <span class="callon2"><i></i>' + T("متاحة الآن", "Disponible") + '</span></p>';
      h += '<p class="small calldesc">' + desc + '</p>';
      h += '<div class="callchips"><span>🎙️ ' + T("صوت بس", "Voix seule") + '</span><span>💬 ' + T("حكي حر", "Discussion libre") + '</span><span>⚡ ' + T("بدون كتابة", "Sans écrire") + '</span></div>';
      if (last) h += '<p class="calllast">📞 ' + T("آخر مكالمة: ", "Dernier appel : ") + new Date(last.at).toLocaleDateString() + ' · ' + Math.max(1, Math.round(last.secs / 60)) + T(" دقيقة", " min") + '</p>';
      h += '<button type="button" class="btn pri callcta" id="callgo">' + svg("phone") + T("اتصل بممرضة", "Appeler l'infirmière") + '</button>';
      h += '</div></div>';
    }
    box.innerHTML = h;
    var b;
    if ((b = d.getElementById("callpro"))) b.onclick = function () { try { w.NursinPro.open(T("اتصال من ممرضة", "Appel d'une infirmière")); } catch (e) {} };
    if ((b = d.getElementById("callgo"))) b.onclick = ring;
  }

  /* ---------- the call overlay ---------- */
  var ov = null, st = "idle", t0 = 0, tickT = 0, ringT = 0;
  var hist = [], log = [], busy = false, liveEl = null, speakTok = 0, turnTok = 0, callGen = 0;
  var curPhase = "", btnsMode = "";
  var muteTts = false;

  /* audio state (Web Audio) */
  var voiceAC = null, voiceGain = null, voiceSrc = [], nextAt = 0, voiceAbort = null, voiceDrainT = 0, voiceHasAudio = false;
  var greetCache = {};

  /* legacy emergency fallback (hidden Google TTS frame, only if our own voice is unreachable) */
  var voxWin = null, voxFrame = null, voxEl = null, voxTry = 0, voxBad = 0, voxClean = null, voxPendingUnlock = false;

  /* mic / idle state */
  var rec = null, listening = false, speaking = false, micFail = 0, micRetryT = 0, micHold = false, lastHeardAt = 0, lastFinalAt = 0, lastFinalTxt = "", idleT = 0, idleNudged = 0, aiCtl = null;

  function el(id) { return d.getElementById(id); }
  function preconnect(href, cors) {
    try {
      if (!href || d.querySelector('link[data-callpc="' + href + '"]')) return;
      var l = d.createElement("link"); l.rel = "preconnect"; l.href = href; if (cors) l.crossOrigin = "anonymous";
      l.setAttribute("data-callpc", href); d.head.appendChild(l);
    } catch (e) {}
  }
  function build() {
    if (ov) return;
    css();
    ov = d.createElement("div"); ov.id = "callov"; ov.className = "callov"; ov.hidden = true;
    ov.innerHTML = '<div class="callin">'
      + '<div class="callwave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'
      + '<div class="callavwrap"><div class="callav" aria-hidden="true">👩‍⚕️</div></div>'
      + '<div class="callname">' + NURSE + '<small>' + NURSE_ROLE + '</small></div>'
      + '<div class="callstate" id="callstate"></div>'
      + '<div class="callpills"><div class="calltimer" id="calltimer" hidden>00:00</div>'
      + '<button type="button" class="callspeed" id="callspeed" hidden aria-label="' + T("سرعة صوت ليلى", "Vitesse de la voix") + '">🎚️ ' + speedName() + '</button></div>'
      + '<div class="callcap" id="callcap" aria-live="polite"></div>'
      + '<div class="callbtns" id="callbtns"></div>'
      + '<div class="callnote" id="callnote"></div>'
      + '</div>';
    d.body.appendChild(ov);
    var spb = el("callspeed"); if (spb) spb.onclick = speedTap;
  }
  function speedTap() {
    speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    lsSet(RATE_KEY, speed);
    var sp = el("callspeed"); if (sp) sp.textContent = "🎚️ " + speedName();
  }
  function refreshPhase() {
    if (!ov) return;
    var c = "callov";
    if (st === "ring") c += " ring";
    else if (st === "live") c += " live" + (curPhase ? " " + curPhase : "");
    if (muteTts) c += " muted";
    if (ov.className !== c) ov.className = c;
  }
  function setPhase(p) { curPhase = p || ""; refreshPhase(); }
  function setState(s, p) {
    var e = el("callstate"); if (e) e.textContent = s || "";
    if (p !== undefined) setPhase(p);
    updateBtns();
  }
  function cap(who, text) {
    var c = el("callcap"); if (!c || !text) return;
    var p = d.createElement("p");
    if (who === "me") p.className = "me"; else if (who === "sys") p.className = "sys";
    if (who === "sys") {
      p.textContent = "⚠️ " + text;
    } else {
      var b = d.createElement("b"); b.className = "who";
      b.textContent = (who === "me" ? T("أنت", "Toi") : NURSE) + ": ";
      p.appendChild(b); p.appendChild(d.createTextNode(text));
    }
    c.appendChild(p); c.scrollTop = c.scrollHeight;
    if (who !== "live") log.push({ who: who, t: text });
  }
  function live(text) {
    var c = el("callcap"); if (!c) return;
    if (!liveEl) {
      liveEl = d.createElement("p"); liveEl.className = "live";
      var b = d.createElement("b"); b.className = "who"; b.textContent = T("أنت", "Toi") + ": ";
      liveEl.appendChild(b);
    }
    liveEl.textContent = "";
    var bb = d.createElement("b"); bb.className = "who"; bb.textContent = T("أنت", "Toi") + ": ";
    liveEl.appendChild(bb); liveEl.appendChild(d.createTextNode(text));
    if (liveEl.parentNode !== c) c.appendChild(liveEl);
    c.scrollTop = c.scrollHeight;
  }
  function liveClear() { if (liveEl && liveEl.parentNode) liveEl.parentNode.removeChild(liveEl); liveEl = null; }
  function buttons(list) {
    var b = el("callbtns"); if (!b) return; b.innerHTML = "";
    list.forEach(function (x) {
      var wrap = d.createElement("div"); wrap.className = "callbwrap" + (x.cls ? " " + x.cls : "");
      var btn = d.createElement("button"); btn.type = "button"; btn.id = x.id; if (x.cls) btn.className = x.cls;
      btn.innerHTML = x.icon; btn.setAttribute("aria-label", x.label);
      btn.onclick = x.on;
      var lb = d.createElement("span"); lb.className = "callblb"; lb.id = x.id + "lb"; lb.textContent = x.label;
      wrap.appendChild(btn); wrap.appendChild(lb); b.appendChild(wrap);
    });
  }
  function updateBtns() {
    if (btnsMode !== "call") return;
    var mb = el("callmic"), ml = el("callmiclb"), mu = el("callmute"), ul = el("callmutelb");
    if (mb) {
      var off = !listening && !speaking && !busy;
      var hot = speaking || busy;
      mb.innerHTML = off ? svg("micOff") : svg("mic");
      mb.className = off ? "off" : (hot ? "hot" : "");
      var mlabel = hot ? T("قاطع واحكي", "Interrompre") : (listening ? T("المايك", "Micro") : T("شغّل المايك", "Activer le micro"));
      mb.setAttribute("aria-label", mlabel);
      if (ml) ml.textContent = off ? T("المايك مكتوم", "Micro coupé") : mlabel;
    }
    if (mu) {
      mu.innerHTML = muteTts ? svg("volOff") : svg("vol");
      mu.className = muteTts ? "off" : "";
      var ulabel = muteTts ? T("شغّل الصوت", "Activer le son") : T("كتم الصوت", "Couper le son");
      mu.setAttribute("aria-label", ulabel);
      if (ul) ul.textContent = ulabel;
    }
  }
  function timer(on) {
    clearInterval(tickT); tickT = 0;
    var tm = el("calltimer"); if (tm) tm.hidden = !on;
    var sp = el("callspeed");
    if (sp) { sp.hidden = !on; if (on) sp.textContent = "🎚️ " + speedName(); }
    if (!on) return;
    tickT = setInterval(function () {
      var s = Math.max(0, Math.round((Date.now() - t0) / 1000));
      if (tm) tm.textContent = pad(Math.floor(s / 60)) + ":" + pad(s % 60);
    }, 1000);
  }

  /* ---------- audio context + ringtone (created inside the ring tap, reused for the voice) ---------- */
  function AC() { return w.AudioContext || w.webkitAudioContext || null; }
  function ensureAC() {
    if (voiceAC && voiceAC.state !== "closed") return voiceAC;
    var C = AC(); if (!C) return null;
    try {
      voiceAC = new C();
      voiceGain = voiceAC.createGain(); voiceGain.gain.value = 1;
      voiceGain.connect(voiceAC.destination);
      voiceSrc = []; nextAt = 0;
    } catch (e) { voiceAC = null; voiceGain = null; return null; }
    return voiceAC;
  }
  function acResume() {
    var c = ensureAC(); if (!c) return null;
    try { if (c.state === "suspended" || c.state === "interrupted") { var p = c.resume(); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
    return c;
  }
  try {
    d.addEventListener("visibilitychange", function () {
      if (!d.hidden && on && !muted && !muteTts) { acResume(); }
    });
  } catch (e) {}
  function sessionType(t) { try { if (w.navigator && w.navigator.audioSession) w.navigator.audioSession.type = t; } catch (e) {} }
  function ringStart() {
    var c = acResume(); if (!c) return;
    ringStop();
    sessionType("playback");
    var burst = function () {
      if (st !== "ring" || !voiceAC || voiceAC.state === "closed") return;
      [0, 0.34].forEach(function (off) {
        var o = voiceAC.createOscillator(), g = voiceAC.createGain(), t = voiceAC.currentTime + off + 0.02;
        o.type = "sine";
        try { o.frequency.setValueAtTime(740, t); o.frequency.exponentialRampToValueAtTime(920, t + 0.12); } catch (e) { o.frequency.value = 830; }
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        o.connect(g); g.connect(voiceAC.destination); o.start(t); o.stop(t + 0.32);
        o.onended = function () { try { o.disconnect(); g.disconnect(); } catch (e) {} };
      });
    };
    burst(); ringT = setInterval(burst, 2000);
  }
  function ringStop() { clearInterval(ringT); ringT = 0; }
  function stopSources() {
    clearInterval(voiceDrainT); voiceDrainT = 0;
    if (voiceAbort) { try { voiceAbort.abort(); } catch (e) {} voiceAbort = null; }
    var arr = voiceSrc.slice(); voiceSrc = [];
    for (var i = 0; i < arr.length; i++) {
      try { arr[i].onended = null; arr[i].stop(0); } catch (e) {}
      try { arr[i].disconnect(); } catch (e) {}
    }
    nextAt = 0;
  }
  function closeAC() {
    stopSources();
    if (voiceAC) { try { var p = voiceAC.close(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    voiceAC = null; voiceGain = null; voiceHasAudio = false;
  }

  /* ---------- prefetch the greeting while the phone is ringing (so she answers instantly) ---------- */
  function greetText() { return T(GREET_AR, GREET_FR); }
  function prefetchGreet() {
    var lang = FR() ? "fr" : "ar", text = greetText(), key = lang + ":" + speed, cur = greetCache[key];
    if (cur && cur.promise) return cur.promise;
    var c = ensureAC();
    var entry = { promise: null };
    var ctl = w.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} }, 16000);
    entry.promise = fetch(VOICE_API, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text, lang: lang, rate: speed }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error("tts " + r.status);
      return r.arrayBuffer();
    }).then(function (ab) {
      clearTimeout(to);
      if (!c) throw new Error("no audio");
      return new Promise(function (res, rej) {
        var done = false;
        function ok(b) { if (!done) { done = true; res(b); } }
        function bad(e) { if (!done) { done = true; rej(e || new Error("decode")); } }
        try {
          var ret = c.decodeAudioData(ab, ok, bad);
          if (ret && ret.then) ret.then(ok, bad);
        } catch (e) { bad(e); }
      });
    }).catch(function (e) {
      clearTimeout(to); entry.promise = null; throw e;
    });
    entry.promise.catch(function () {});
    greetCache[key] = entry;
    return entry.promise;
  }
  function warm() {
    try { preconnect(new URL(API).origin, true); } catch (e) {}
    try { fetch(API, { cache: "no-store" }).catch(function () {}); } catch (e) {}
  }

  /* ---------- legacy emergency fallback: hidden no-referrer frame with Google's Arabic TTS ----------
     Loaded once at boot but never given a real src until the primary voice fails twice; a single Audio element lives
     inside the frame and is unlocked by the ANSWER tap (iOS keeps it playable for the whole call). */
  var SILENT = "data:audio/wav;base64,UklGRqQ+AABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YYA+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
  function makeVox() {
    if (voxFrame || !d.body) return;
    voxFrame = d.createElement("iframe");
    voxFrame.style.cssText = "display:none;width:0;height:0;border:0";
    voxFrame.setAttribute("aria-hidden", "true"); voxFrame.setAttribute("tabindex", "-1");
    voxFrame.onload = function () {
      try {
        voxWin = voxFrame.contentWindow;
        voxEl = new voxWin.Audio();
        try { voxEl.defaultPlaybackRate = VOX_RATE; voxEl.playbackRate = VOX_RATE; } catch (e) {}
        if (voxPendingUnlock) { voxPendingUnlock = false; unlockVox(); }
      } catch (e) {}
    };
    voxFrame.srcdoc = '<!doctype html><html><head><meta name="referrer" content="no-referrer"></head><body></body></html>';
    d.body.appendChild(voxFrame);
  }
  function unlockVox() {
    if (!voxEl) { voxPendingUnlock = true; return; }
    voxPendingUnlock = false;
    try { voxEl.src = SILENT; var p = voxEl.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function clean(t) {
    return String(t || "").replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "").replace(/[\uFE0E\uFE0F]/g, "").replace(/[*_#`]/g, "").replace(/\s+/g, " ").trim();
  }
  /* split long replies at sentence / clause boundaries for the fallback service's 180-char limit */
  function voxChunks(text) {
    var s = clean(text), out = [], rest = s;
    while (rest.length > 175) {
      var lim = Math.min(175, rest.length), cut = -1, i;
      for (i = lim; i > 40; i--) { if (".!?؟…،,;؛\n".indexOf(rest.charAt(i - 1)) >= 0) { cut = i; break; } }
      if (cut < 0) for (i = lim; i > 40; i--) { if (/\s/.test(rest.charAt(i - 1))) { cut = i; break; } }
      if (cut < 0) cut = lim;
      out.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
    return out.length ? out : [s];
  }
  function voxSayChunk(txt, my, cb) {
    if (my !== speakTok) return cb(true);
    if (!voxEl) { setTimeout(function () { if (my === speakTok) voxSayChunk(txt, my, cb); }, 300); return; }
    var q = clean(txt).slice(0, 185);
    var url = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=" + encodeURIComponent(q) + "&n=" + (++voxTry);
    var finished = false, started = false, wd = 0;
    function onEnd() { fin(true); }
    function onErr() { fin(false); }
    function onPlaying() {
      if (started || finished) return;
      started = true;
      try { voxEl.playbackRate = VOX_RATE; } catch (e) {}
      clearTimeout(wd); wd = setTimeout(function () { fin(false); }, 26000);
    }
    function unhook() {
      clearTimeout(wd);
      if (voxClean === kill) voxClean = null;
      try { voxEl.removeEventListener("ended", onEnd); voxEl.removeEventListener("error", onErr); voxEl.removeEventListener("playing", onPlaying); } catch (e) {}
    }
    function kill() { if (finished) return; finished = true; unhook(); }
    function fin(ok) {
      if (finished) return; finished = true; unhook();
      if (my !== speakTok) return;
      try { voxEl.pause(); } catch (e) {}
      if (ok) { voxBad = 0; cb(true); return; }
      voxBad++;
      if (voxBad <= 3) setTimeout(function () { voxSayChunk(txt, my, cb); }, 250 * voxBad);
      else { cap("sys", T("الصوت ما وصل هالمرة، عم أكمّل المكالمة.", "La voix n'est pas passée cette fois, je continue.")); cb(true); }
    }
    voxClean = kill;
    voxEl.addEventListener("ended", onEnd); voxEl.addEventListener("error", onErr); voxEl.addEventListener("playing", onPlaying);
    try { voxEl.defaultPlaybackRate = VOX_RATE; voxEl.playbackRate = VOX_RATE; } catch (e) {}
    wd = setTimeout(function () { if (!started) fin(false); }, 10000);
    voxEl.src = url;
    try { voxEl.playbackRate = VOX_RATE; } catch (e) {}
    try { var p = voxEl.play(); if (p && p.catch) p.catch(function () { if (!started) fin(false); }); } catch (e) { fin(false); }
  }
  function voxSayAll(text, my, done) {
    var parts = voxChunks(text), i = 0;
    function next() {
      if (my !== speakTok) return;
      if (i >= parts.length) return done();
      var part = parts[i++];
      voxSayChunk(part, my, function () {
        if (my !== speakTok) return;
        if (i < parts.length) setTimeout(next, 50); else next();
      });
    }
    next();
  }

  /* ---------- primary voice: site-provided neural voice (MP3/WAV from our worker) -> Web Audio buffers ----------
     No native <audio> element (no «google.com» media tile) and never a phone/Siri voice; the same nurse on every phone.
     All sentences are requested from the worker in parallel, so she starts talking as soon as the first sentence is
     ready while the next ones are already decoded and queued (tiny natural breath between sentences). */
  function clipParts(s, LIM) {
    var out = [], rest = s;
    while (rest.length > LIM) {
      var cut = -1, i;
      for (i = LIM; i > 40; i--) { if (".!?؟…،,;؛\n".indexOf(rest.charAt(i - 1)) >= 0) { cut = i; break; } }
      if (cut < 0) for (i = LIM; i > 40; i--) { if (/\s/.test(rest.charAt(i - 1))) { cut = i; break; } }
      if (cut < 0) cut = LIM;
      out.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
    return out;
  }
  function speechParts(text) {
    var s = clean(text);
    if (!s) return [];
    var sents = [], start = 0, i, j;
    for (i = 0; i < s.length; i++) {
      if (".?!؟…\n".indexOf(s.charAt(i)) >= 0) {
        j = i + 1;
        while (j < s.length && ".?!؟…\n\"'”’»)]}".indexOf(s.charAt(j)) >= 0) j++;
        var piece = s.slice(start, j).trim();
        if (piece) sents.push(piece);
        start = j; i = j - 1;
      }
    }
    if (start < s.length) { var tail = s.slice(start).trim(); if (tail) sents.push(tail); }
    if (!sents.length) return [s];
    /* very short fragments join the next sentence so her melody stays natural */
    var merged = [];
    for (i = 0; i < sents.length; i++) {
      if (sents[i].length < 16 && i + 1 < sents.length && sents[i].length + 1 + sents[i + 1].length <= 170) {
        sents[i + 1] = sents[i] + " " + sents[i + 1];
      } else merged.push(sents[i]);
    }
    /* long sentences are cut at clause punctuation / spaces (each part is well under the worker's 600 limit) */
    var parts = [];
    for (i = 0; i < merged.length; i++) {
      var chunks = merged[i].length > 170 ? clipParts(merged[i], 170) : [merged[i]];
      for (j = 0; j < chunks.length; j++) parts.push(chunks[j]);
    }
    /* max 4 parallel requests per turn: merge the shortest adjacent pair(s) */
    while (parts.length > 4) {
      var best = -1, bestLen = 1e9;
      for (i = 0; i < parts.length - 1; i++) {
        var len = parts[i].length + 1 + parts[i + 1].length;
        if (len < bestLen) { bestLen = len; best = i; }
      }
      if (best < 0 || bestLen > 560) break;
      parts.splice(best, 2, parts[best] + " " + parts[best + 1]);
    }
    return parts;
  }
  function scheduleBuffer(buf) {
    var c = voiceAC; if (!c || !buf || typeof c.createBufferSource !== "function") return;
    if (c.state === "suspended") acResume();
    var src = c.createBufferSource(); src.buffer = buf;
    try { src.playbackRate.value = AUDIO_RATE; } catch (e) {}
    try { src.connect(voiceGain || c.destination); } catch (e) { return; }
    var t = Math.max(c.currentTime + 0.06, nextAt || 0);
    try { src.start(t); } catch (e) { try { src.start(0); t = c.currentTime; } catch (e2) { return; } }
    nextAt = t + (buf.duration / AUDIO_RATE) + 0.12;
    voiceSrc.push(src);
    src.onended = function () { var k = voiceSrc.indexOf(src); if (k >= 0) voiceSrc.splice(k, 1); };
    if (!voiceHasAudio) { voiceHasAudio = true; setState(T("بتحكي…", "Elle parle…"), "speak"); }
  }
  function waitDrain(my, cb) {
    if (my !== speakTok) return;
    var c = voiceAC; if (!c) return cb();
    clearInterval(voiceDrainT);
    var guard = Date.now();
    voiceDrainT = setInterval(function () {
      if (my !== speakTok || !voiceAC) { clearInterval(voiceDrainT); voiceDrainT = 0; return; }
      var left = (nextAt || 0) - 0.12 - voiceAC.currentTime;
      if (left <= 0.05 || Date.now() - guard > 60000) {
        clearInterval(voiceDrainT); voiceDrainT = 0;
        if (my === speakTok) cb();
      }
    }, 90);
  }
  function decodeBuf(c, ab) {
    return new Promise(function (res, rej) {
      var settled = false;
      function ok(b) { if (!settled) { settled = true; res(b); } }
      function bad(e) { if (!settled) { settled = true; rej(e || new Error("decode")); } }
      try { var ret = c.decodeAudioData(ab, ok, bad); if (ret && ret.then) ret.then(ok, bad); } catch (e) { bad(e); }
    });
  }
  function ttsPart(text, c, ctl) {
    return fetch(VOICE_API, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text, lang: FR() ? "fr" : "ar", rate: speed }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error("tts " + r.status);
      return r.arrayBuffer();
    }).then(function (ab) { return decodeBuf(c, ab); });
  }
  function ttsPartRetry(text, c, ctl) {
    function aborted() { return ctl && ctl.signal && ctl.signal.aborted; }
    return ttsPart(text, c, ctl).catch(function (e) {
      if (aborted()) throw e;
      return new Promise(function (r) { setTimeout(r, 280); }).then(function () {
        if (aborted()) throw new Error("aborted");
        return ttsPart(text, c, ctl);
      });
    });
  }
  function playParts(text, my, cb) {
    var c = voiceAC;
    if (!c || typeof c.decodeAudioData !== "function" || typeof fetch !== "function") return cb(false);
    var parts = speechParts(text);
    if (!parts.length) return cb(true);
    var ctl = w.AbortController ? new AbortController() : null;
    voiceAbort = ctl;
    var done = false, started = false;
    var firstTimer = setTimeout(function () {
      if (!started && !done) { try { if (ctl) ctl.abort(); } catch (e) {} finish(false); }
    }, 12000);
    var absTimer = setTimeout(function () {
      try { if (ctl) ctl.abort(); } catch (e) {}
      finish(started);
    }, 75000);
    function finish(ok) {
      if (done) return; done = true;
      clearTimeout(firstTimer); clearTimeout(absTimer);
      if (voiceAbort === ctl) voiceAbort = null;
      if (my === speakTok) cb(ok);
    }
    /* interrupted / ended: drop this turn's timers too, never retry an aborted request */
    if (ctl && ctl.signal) ctl.signal.addEventListener("abort", function () {
      if (my !== speakTok) { done = true; clearTimeout(firstTimer); clearTimeout(absTimer); if (voiceAbort === ctl) voiceAbort = null; }
    });
    var jobs = parts.map(function (p) {
      var j = ttsPartRetry(p, c, ctl);
      j.catch(function () {});
      return j;
    });
    var idx = 0;
    function next() {
      if (done || my !== speakTok) return;
      if (idx >= parts.length) {
        if (!started) return finish(false);
        waitDrain(my, function () { finish(true); });
        return;
      }
      var k = idx++;
      jobs[k].then(function (buf) {
        if (done || my !== speakTok) return;
        if (!buf) return finish(started);
        scheduleBuffer(buf); started = true;
        next();
      }, function () {
        if (done || my !== speakTok) return;
        if (!started) return finish(false);
        /* a later sentence failed: let what is already scheduled play out, then say so softly */
        cap("sys", T("كمّلنا الجملة اللي وصلت، عيديلي آخر شي إذا بدك.", "La fin de la phrase n'est pas arrivée, redis-moi la fin si tu veux."));
        waitDrain(my, function () { finish(true); });
      });
    }
    next();
  }
  function playVoice(text, my, pre, cb) {
    nextAt = 0; voiceHasAudio = false;
    function legacy() {
      if (my !== speakTok) return;
      cap("sys", T("الصوت الجديد ما وصل، رح كمّل بصوت احتياطي.", "La nouvelle voix n'est pas disponible, je passe au son de secours."));
      voxSayAll(text, my, function () { if (my === speakTok) cb(true); });
    }
    if (!voiceAC) return legacy();
    function primary() {
      if (my !== speakTok) return;
      setState(T("بتحكي…", "Elle parle…"), "speak");
      playParts(text, my, function (ok) {
        if (my !== speakTok) return;
        if (ok) cb(true); else legacy();
      });
    }
    if (pre) {
      Promise.resolve(pre).then(function (buf) {
        if (my !== speakTok) return;
        if (!buf) return primary();
        nextAt = 0; scheduleBuffer(buf);
        waitDrain(my, function () { if (my === speakTok) cb(true); });
      }).catch(function () { if (my === speakTok) primary(); });
    } else primary();
  }
  function stopVoice() {
    speakTok++;
    stopSources();
    if (voxClean) { try { voxClean(); } catch (e) {} voxClean = null; }
    try { if (voxEl) voxEl.pause(); } catch (e) {}
  }
  function speak(text, done, pre) {
    text = clean(text) || text;
    cap("nurse", text);
    var my = ++speakTok;
    if (muteTts) {
      setState(T("ردّت ليلى (الصوت مكتوم)", "Laila a répondu (son coupé)"), listening ? "listen" : "live");
      done && done();
      setTimeout(function () { if (my === speakTok) micResume(); }, 280);
      return;
    }
    speaking = true; micHold = true; micPause();
    setState(T("بتحكي…", "Elle parle…"), "speak");
    setTimeout(function () {
      if (my !== speakTok) return;
      playVoice(text, my, pre, function () {
        if (my !== speakTok) return;
        speaking = false; micHold = false;
        if (listening) setState(T("بسمعك… احكي", "Je t'écoute…"), "listen");
        else setState("", "live");
        setTimeout(function () { if (my === speakTok) micResume(); }, 450);
        done && done();
      });
    }, 60);
  }

  /* ---------- voice in: the student only (fresh recognizer each turn, live preview, tap mic to interrupt) ---------- */
  function SRc() { return w.SpeechRecognition || w.webkitSpeechRecognition || null; }
  function retryClear() { if (micRetryT) { clearTimeout(micRetryT); micRetryT = 0; } }
  function makeRec() {
    var C = SRc(); if (!C) return null;
    var r = new C(); r.lang = "ar-SA"; r.continuous = true; r.interimResults = true;
    r.onstart = function () {
      if (rec !== r) return; micFail = 0;
      lastHeardAt = Date.now();
      if (st === "live" && !speaking && !busy) setState(T("بسمعك… احكي", "Je t'écoute…"), "listen");
      armIdle();
    };
    r.onresult = function (e) {
      if (rec !== r || speaking || busy) return;
      var fin = "", mix = "";
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var tx = e.results[i][0].transcript;
        if (e.results[i].isFinal) fin += tx; else mix += tx;
      }
      if (mix || fin) lastHeardAt = Date.now();
      if (mix) { live(mix.trim()); armIdle(); }
      if (fin) { liveClear(); heard(fin.trim()); }
    };
    r.onerror = function (e) {
      if (rec !== r) return;
      if (e.error === "no-speech" || e.error === "aborted") return;
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        listening = false; clearTimeout(idleT); idleT = 0; setState("", "live");
        cap("sys", T("لازم تسمح للميكروفون من إعدادات المتصفح.", "Autorise le micro dans le navigateur."));
        updateBtns(); return;
      }
      if (e.error === "audio-capture") { micRetry(T("ما في ميكروفون متاح.", "Aucun micro disponible.")); return; }
      micRetry("");
    };
    r.onend = function () {
      if (rec !== r || !listening || speaking || micHold || busy || st !== "live") return;
      rec = null;
      if (micRetryT) return;
      setTimeout(function () { if (listening && !speaking && !micHold && !busy && st === "live" && !micRetryT) micTryStart(0); }, 120);
    };
    return r;
  }
  function dropRec() {
    retryClear();
    var r = rec; rec = null;
    if (!r) return;
    try { r.onstart = r.onresult = r.onerror = r.onend = null; } catch (e) {}
    try { r.abort(); } catch (e) {}
  }
  function micTryStart(n) {
    if (!listening || st !== "live" || speaking || micHold || busy) return;
    retryClear();
    if (!rec) rec = makeRec();
    if (!rec) return;
    try { rec.start(); }
    catch (e) { retryClear(); micRetryT = setTimeout(function () { micRetryT = 0; micTryStart(n + 1); }, Math.min(3000, 400 * (n + 1))); }
  }
  function micRetry(msg) {
    retryClear();
    micFail++;
    if (micFail === 3 && msg) cap("sys", msg);
    micRetryT = setTimeout(function () {
      micRetryT = 0;
      if (!listening || st !== "live") return;
      dropRec(); micTryStart(0);
    }, Math.min(5000, 600 + micFail * 400));
  }
  function micStart() {
    if (!SRc()) return;
    listening = true; micFail = 0; idleNudged = 0; micHold = false;
    setState(T("بسمعك… احكي", "Je t'écoute…"), "listen");
    micTryStart(0);
    armIdle(); updateBtns();
  }
  function micPause() { dropRec(); liveClear(); }
  function micResume() { if (micHold || !listening || speaking || busy || st !== "live") return; if (!rec) micTryStart(0); }
  function micStop() {
    listening = false; micFail = 0; clearTimeout(idleT); idleT = 0; liveClear(); micPause();
    if (st === "live" && !speaking && !busy) setState(T("المايك مكتوم - اضغط لتشغيله", "Micro coupé - touche pour activer"), "live");
    updateBtns();
  }
  function micTap() {
    if (speaking || busy) { interrupt(); return; }
    if (listening) micStop(); else if (SRc()) micStart();
  }
  function interrupt() {
    if (!SRc()) return;
    turnTok++;
    if (aiCtl) { try { aiCtl.abort(); } catch (e) {} aiCtl = null; }
    stopVoice();
    speaking = false; micHold = false; busy = false;
    dropRec(); liveClear(); clearTimeout(idleT); idleT = 0;
    listening = true; micFail = 0;
    lastHeardAt = Date.now();
    setState(T("احكي… بسمعك", "Je t'écoute…"), "listen");
    micTryStart(0);
    armIdle(); updateBtns();
  }
  function heard(text) {
    text = String(text || "").replace(/\s+/g, " ").trim().slice(0, 500);
    if (!text || busy || speaking) return;
    if (text.replace(/[^\u0600-\u06FFa-zA-Z]/g, "").length < 2) return;
    var now = Date.now();
    if (text === lastFinalTxt && now - lastFinalAt < 2500) return;
    lastHeardAt = now; lastFinalAt = now; lastFinalTxt = text; idleNudged = 0;
    cap("me", text);
    hist.push({ role: "user", text: text });
    if (hist.length > KEEP_MSG) hist = hist.slice(-KEEP_MSG);
    micPause(); clearTimeout(idleT); idleT = 0;
    nurseReply();
  }
  function armIdle() {
    clearTimeout(idleT); idleT = 0;
    if (st !== "live") return;
    var since = lastHeardAt ? Date.now() - lastHeardAt : 0;
    var wait = Math.max(4000, IDLE_MS - since);
    idleT = setTimeout(idleCheck, wait);
  }
  function idleCheck() {
    idleT = 0;
    if (st !== "live" || speaking || busy || micHold || !listening) return;
    if (micRetryT || micFail >= 2 || !rec) { idleT = setTimeout(idleCheck, 5000); return; }
    var quiet = Date.now() - (lastHeardAt || 0);
    if (quiet < IDLE_MS - 1500) { idleT = setTimeout(idleCheck, IDLE_MS - quiet); return; }
    if (idleNudged >= 1) return;
    idleNudged++;
    speak(T("ألو؟ لسا معي؟ إذا في شي اسألني براحتك.", "Allô ? Tu es toujours là ? Demande-moi ce que tu veux."), function () { armIdle(); });
  }

  /* ---------- the nurse's brain: the AI endpoint (one immediate retry on error/busy), else an honest line ---------- */
  function nurseReply() {
    var gen = callGen, turn = ++turnTok;
    busy = true; updateBtns();
    setState(T("عم تفكّر…", "Elle réfléchit…"), "think");
    aiReply(gen, turn).then(function (txt) {
      if (gen !== callGen || turn !== turnTok || st !== "live") return;
      if (!txt) txt = T(FAIL_AR, FAIL_FR);
      hist.push({ role: "assistant", text: txt });
      if (hist.length > KEEP_MSG) hist = hist.slice(-KEEP_MSG);
      speak(txt, function () {
        if (gen !== callGen || turn !== turnTok) return;
        busy = false; updateBtns(); armIdle();
      });
    });
  }
  function buildContext() {
    var out = PERSONA;
    try {
      var NL = w.NLESSONS;
      if (NL && NL.subjects && NL.list && NL.list.length) {
        var counts = {}, i, x;
        for (i = 0; i < NL.list.length; i++) {
          x = NL.list[i];
          counts[x.s] = (counts[x.s] | 0) + 1;
        }
        var subs = [];
        for (var sk in NL.subjects) {
          if (Object.prototype.hasOwnProperty.call(NL.subjects, sk)) {
            var S = NL.subjects[sk];
            subs.push((S.ar || sk) + (S.fr ? " (" + S.fr + ")" : "") + (counts[sk] ? " [" + counts[sk] + " دروس]" : ""));
          }
        }
        if (subs.length) out += "\nمواد الموقع اللي بتعرفيها وبتقدري تسألي وتجاوبي منها: " + subs.join("، ") + ".";
      }
      var res = lsGet("nursin_resume_v1");
      if (res && res.t) out += "\nآخر درس كان عم يقرأه الطالب: «" + String(res.t).slice(0, 70) + "».";
      var wk = NL && NL.weekLes ? NL.weekLes() : null, wkNames = [];
      if (wk && NL && NL.list) {
        for (var ws in wk) {
          if (!Object.prototype.hasOwnProperty.call(wk, ws)) continue;
          var arr = wk[ws] || [];
          for (var j = 0; j < arr.length && wkNames.length < 5; j++) {
            for (var k = 0; k < NL.list.length; k++) {
              var it = NL.list[k];
              if ((it.s + ":" + (it.l || it.t)) === arr[j]) { wkNames.push(it.n); break; }
            }
          }
        }
      }
      if (wkNames.length) out += "\nدروس هالأسبوع المثبّتة للطالب: " + wkNames.join("، ") + ".";
      if (w.NursinWeak && w.NursinWeak.top) {
        var wt = w.NursinWeak.top(3) || [], wn = [];
        for (var m = 0; m < wt.length; m++) if (wt[m] && wt[m].t) wn.push(wt[m].t);
        if (wn.length) out += "\nنقاط ضعف الطالب الحالية (ركّزي عليها بشكل لطيف إذا ناسبت الحوار): " + wn.join("، ") + ".";
      }
      out += "\nإذا سألك الطالب عن أي درس أو مصطلح طبي أو فحص أو دواء من مواد الموقع (القلب، الأعصاب، Henderson، Med-Surg، الإنعاش، الأدوية، أمراض الدم، الغدد الصماء والسكري، الشيخوخة، صحة المجتمع، الصحة الوقائية، القانون، الإدارة، الجودة)، جاوبي بدقة سريرية سريعة ومختصرة بلهجة لبنانية طبيعية.";
    } catch (e) {}
    return out;
  }
  function aiReply(gen, turn) {
    var tries = 0;
    var ctx = buildContext();
    function once() {
      tries++;
      var ctl = w.AbortController ? new AbortController() : null;
      aiCtl = ctl;
      var to = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} }, tries === 1 ? 9000 : 11000);
      return fetch(API, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: hist.slice(-8), context: ctx }), signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      }).then(function (j) {
        clearTimeout(to); if (aiCtl === ctl) aiCtl = null;
        if (gen !== callGen || turn !== turnTok) throw { stale: true };
        var t = j && typeof j.text === "string" ? j.text.trim() : "";
        if (busyText(t)) throw new Error("busy");
        return t;
      }).catch(function (err) {
        clearTimeout(to); if (aiCtl === ctl) aiCtl = null;
        if (err && err.stale) return "";
        if (gen !== callGen || turn !== turnTok) return "";
        if (tries < 2) return new Promise(function (res) { setTimeout(res, 280); }).then(once);
        return "";
      });
    }
    return once();
  }

  /* ---------- states ---------- */
  function ring() {
    if (!paid()) { try { w.NursinPro.open(T("اتصال من ممرضة", "Appel d'une infirmière")); } catch (e) {} return; }
    build();
    callGen++; turnTok++; speakTok++;
    st = "ring"; hist = []; log = []; micHold = false; speaking = false; busy = false; muteTts = false; listening = false;
    lastHeardAt = 0; lastFinalAt = 0; lastFinalTxt = ""; idleNudged = 0; curPhase = ""; btnsMode = "ring";
    stopVoice(); stopSources();
    if (aiCtl) { try { aiCtl.abort(); } catch (e) {} aiCtl = null; }
    clearTimeout(idleT); idleT = 0; timer(false);
    greetCache = {};
    voxBad = 0; voxTry = 0;
    elsReset();
    ov.hidden = false; refreshPhase(); d.body.classList.add("callon");
    if (el("callcap")) el("callcap").innerHTML = "";
    liveClear();
    var nt = el("callnote"); if (nt) nt.textContent = "";
    setState(T("ممرضة بتتصل فيك…", "Une infirmière t'appelle…"), "ring");
    var tm = el("calltimer"); if (tm) tm.hidden = true;
    buttons([
      { id: "callno", icon: svg("hang"), label: T("رفض", "Refuser"), cls: "red", on: end },
      { id: "callyes", icon: svg("phone"), label: T("ردّ", "Répondre"), cls: "green big", on: accept }
    ]);
    preconnect("https://summer-forest-fd40.abdullahjaber1452003.workers.dev", true);
    ensureAC(); acResume();
    ringStart();
    prefetchGreet();
    warm();
  }
  function elsReset() {
    var c = el("callcap"); if (c) c.scrollTop = 0;
  }
  function accept() {
    ringStop();
    callGen++;
    var my = ++speakTok;
    ensureAC(); acResume(); sessionType("play-and-record");
    unlockVox();
    st = "live"; t0 = Date.now(); timer(true);
    var tm = el("calltimer"); if (tm) tm.hidden = false;
    btnsMode = "call";
    curPhase = "live";
    buttons([
      { id: "callmic", icon: svg("mic"), label: T("المايك", "Micro"), on: micTap },
      { id: "callend", icon: svg("hang"), label: T("إنهاء", "Terminer"), cls: "red big", on: end },
      { id: "callmute", icon: svg("vol"), label: T("كتم الصوت", "Couper le son"), on: mute }
    ]);
    var nt = el("callnote"); if (nt) nt.textContent = T("احكي عادي… وإذا بدك تقاطع ليلى اضغط عالمايك 🎤", "Parle normalement… pour couper Laila, touche le micro 🎤");
    refreshPhase(); updateBtns();
    var greet = greetText();
    hist = [{ role: "assistant", text: greet }];
    if (el("callcap")) el("callcap").innerHTML = "";
    var entry = greetCache[(FR() ? "fr" : "ar") + ":" + speed];
    var pre = entry && entry.promise ? entry.promise : prefetchGreet();
    setState(T("بتحكي…", "Elle parle…"), "speak");
    if (!SRc()) {
      // voice-only by design: without mic recognition there is nothing to answer with
      setState("", "live");
      speak(greet, null, pre);
      return;
    }
    speak(greet, function () { if (st === "live") micStart(); }, pre);
  }
  function mute() {
    muteTts = !muteTts;
    if (muteTts && speaking) {
      stopVoice();
      speaking = false; micHold = false; busy = false;
      refreshPhase();
      setState(listening ? T("بسمعك… احكي", "Je t'écoute…") : "", listening ? "listen" : "live");
      setTimeout(function () { micResume(); }, 350);
      armIdle();
    } else {
      refreshPhase(); updateBtns();
      if (!muteTts && listening && !speaking && !busy) setState(T("بسمعك… احكي", "Je t'écoute…"), "listen");
    }
  }
  function end() {
    ringStop();
    callGen++; turnTok++;
    if (aiCtl) { try { aiCtl.abort(); } catch (e) {} aiCtl = null; }
    stopVoice();
    clearTimeout(idleT); idleT = 0; retryClear();
    listening = false; micFail = 0; micPause(); speaking = false; micHold = false; busy = false;
    clearInterval(tickT); tickT = 0;
    var secs = st === "live" ? Math.max(1, Math.round((Date.now() - t0) / 1000)) : 0;
    if (st === "live" && log.length) {
      var past = lsGet(CK) || [];
      past.unshift({ at: Date.now(), secs: secs, turns: log.filter(function (x) { return x.who === "me"; }).length, log: log.slice(-60) });
      lsSet(CK, past.slice(0, KEEP));
    }
    st = "idle"; curPhase = ""; btnsMode = ""; muteTts = false;
    closeAC(); sessionType("auto");
    if (ov) { ov.hidden = true; ov.className = "callov"; }
    d.body.classList.remove("callon");
    liveClear();
    render();
  }

  function boot() {
    if (!d.body) return;
    makeVox();
    render();
    d.addEventListener("nursin:pro", render);
  }
  w.NursinCall = { ring: ring, end: end, accept: accept };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(window, document);
