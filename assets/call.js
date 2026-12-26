/* 📞 «اتصال من ممرضة» - free talk with a nurse, by voice (Abdullah, Dec 19 2026).
   Home page card (#callcard, Pro plans only; never in the discuss tab): rings like an incoming call, then a full-screen call.
   Upgraded Dec 21 2026:
   - Sleek dark teal glassmorphic call UI matching the new design (live badge, 3-way speed pill, quick chips, floating bar).
   - Interactive tappable choice buttons ([[opt1|opt2|opt3]]) stripped before TTS and rendered under the caption card.
   - Full site lesson knowledge + weak points + recent/pinned lessons via buildContext().
   - Screen Wake Lock + MediaSession + fixed visibilitychange resume (keeps screen awake & auto-resumes when returning).
   - Smart microphone permission check with one-time Safari Allow guidance (strict ES5 for iOS 12+). */
(function (w, d) {
  "use strict";
  var API = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";
  var VOICE_API = API.replace(/\/+$/, "") + "/tts";
  var AUDIO_RATE = 1.0;
  var VOX_RATE = 1.25;
  var SPEEDS = ["slow", "normal", "fast"], RATE_KEY = "nursin_call_rate_v1";
  var speed = lsGet(RATE_KEY); if (SPEEDS.indexOf(speed) < 0) speed = "slow";
  var CK = "nursin_calls_v1", KEEP = 5, KEEP_MSG = 10;
  var NURSE = "ليلى", NURSE_ROLE = "ممرضة الجناح الباطني";
  var IDLE_MS = 38000;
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
    + "ميزة تفاعلية مهمة: إذا طرحتي سؤال اختيار من متعدد أو سألتي الطالب يختار بين خيارات (مثلاً 2 لـ 4 احتمالات)، أضيفي الخيارات بآخر السطر تماماً بهالصيغة فقط بدون إيموجي: [[خيار 1|خيار 2|خيار 3]] — وما تكتبيهم جوّا النص نفسه أو تعيديهم بأرقام. "
    + "احكي بجمل قصيرة واضحة ولفظك هادي، وإذا المصطلح الفرنسي ممكن ينقال بالعربي الأوضح (tension = ضغط الدم) استعملي الاثنين. "
    + "إذا الطالب ما فهم عليك، عيدي نفس الفكرة بجملة أبسط وما تزيدي تفاصيل. وإذا إنتِ ما فهمتي كلمة، عيدي آخر شي فهمتيه واسأليه: «قصدك ...؟» قبل ما تجاوبي. "
    + "إذا السؤال خطر (جرعة دواء، تشخيص شخصي) ذكّريه يراجع الطبيب. ما تقولي إنك ذكاء اصطناعي ولا تذكري إنك مسجلة، كوني ليلى الممرضة وبس.";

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

  /* ---------- styles (sleek dark teal glassmorphic design) ---------- */
  function css() {
    if (d.getElementById("callcss")) return;
    var s = d.createElement("style"); s.id = "callcss";
    s.textContent =
      "html body .callcard.callcard.callcard.callcard.callcard,.callcard{position:relative;overflow:hidden;background:linear-gradient(135deg,#0f766e 0%,#115e59 52%,#0b3b3a 100%)!important;border:0!important;border-radius:18px!important;color:#f0fdfa!important;padding:10px 12px!important;box-shadow:0 16px 36px -22px rgba(15,118,110,.85)!important}" +
      ".callcard *{box-sizing:border-box}" +
      ".callcard::after{content:'';position:absolute;inset-inline-end:-46px;top:-70px;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle,rgba(94,234,212,.32),rgba(94,234,212,0) 68%);pointer-events:none}" +
      ".callcard .callhead{display:flex;align-items:center;gap:10px;position:relative;z-index:1}" +
      ".callcard .callav2{position:relative;flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:22px;background:linear-gradient(145deg,rgba(255,255,255,.24),rgba(255,255,255,.08));border:2px solid rgba(153,246,228,.55);box-shadow:0 0 0 4px rgba(94,234,212,.1);overflow:hidden}" +
      ".callcard .calldot{position:absolute;inset-inline-end:0;bottom:1px;width:11px;height:11px;border-radius:50%;background:#34d399;border:2px solid #115e59}" +
      ".callcard .calltx{flex:1;min-width:0}" +
      ".callcard h2{margin:0 0 1px;font-size:15px;line-height:1.35;color:#fff!important;display:flex;align-items:center;gap:6px;flex-wrap:wrap}" +
      ".callcard .protag{background:#99f6e4;color:#0f766e;font-size:9px;font-weight:800;letter-spacing:.6px;padding:2px 7px;border-radius:999px;vertical-align:middle}" +
      ".callcard .callsub{margin:0;font-size:11px;font-weight:700;color:#ccfbf1;display:flex;align-items:center;gap:6px;flex-wrap:wrap}" +
      ".callcard .callon2{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:600;color:#bbf7d0;background:rgba(6,78,59,.45);padding:1px 7px;border-radius:999px}" +
      ".callcard .callon2 i{width:6px;height:6px;border-radius:50%;background:#4ade80;display:inline-block;animation:calllive 1.8s ease-in-out infinite}" +
      "@keyframes calllive{0%,100%{opacity:1}50%{opacity:.35}}" +
      ".callcard .calldesc{margin:0 0 10px;font-size:13.5px;line-height:1.75;color:rgba(240,253,250,.88)!important}" +
      ".callcard .callchips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}" +
      ".callcard .callchips span{font-size:11.5px;font-weight:600;color:#d1fae5;background:rgba(255,255,255,.11);border:1px solid rgba(255,255,255,.12);padding:3px 9px;border-radius:999px}" +
      ".callcard .calllast{margin:2px 0 0;font-size:10.5px;color:rgba(240,253,250,.72);text-decoration:none;display:inline-block}" +
      ".callcard .callnote2{margin:2px 0 0;font-size:11px;color:#fde68a;display:flex;align-items:center;gap:4px}" +
      ".callcard .callnote2 .ic{width:13px;height:13px}" +
      ".callcard .callcta{flex:none;background:#fff!important;color:#0f766e!important;border:0!important;font-weight:800!important;font-size:12.5px!important;border-radius:999px!important;padding:8px 13px!important;display:inline-flex!important;align-items:center;gap:5px;box-shadow:0 8px 20px -10px rgba(0,0,0,.45);cursor:pointer;white-space:nowrap}" +
      ".callcard .callcta:hover{background:#f0fdfa!important}" +
      ".callcard .callcta .ic{width:15px;height:15px}" +
      /* Full-screen call overlay */
      ".callov{position:fixed;inset:0;width:100%;height:100vh;height:100dvh;z-index:2147483500;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top,0px)) 16px calc(14px + env(safe-area-inset-bottom,0px));color:#f0fdfa;direction:inherit;overflow:hidden;background-color:#062626;" +
      "background-image:radial-gradient(110% 70% at 50% 10%,#158f83 0%,#0d4e4a 45%,#062626 100%)}" +
      ".callov[hidden]{display:none!important}" +
      "body.callon{overflow:hidden}" +
      ".callin{width:min(420px,100%);height:100%;max-height:100%;display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center;position:relative;z-index:1;overflow:hidden}" +
      ".callhdr{width:100%;display:flex;flex-direction:column;align-items:center;gap:2px;padding-top:2px;flex:0 0 auto}" +
      ".callhdr-t{font-size:13.5px;font-weight:700;color:rgba(240,253,250,.92);letter-spacing:.2px}" +
      ".callhero{display:flex;flex-direction:column;align-items:center;gap:6px;flex:0 0 auto}" +
      ".callavwrap{position:relative;width:118px;height:118px;display:grid;place-items:center}" +
      ".callavwrap::before{content:'';position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 120deg,#5eead4,#38bdf8,#10b981,#5eead4);opacity:.82;filter:blur(1.5px);box-shadow:0 0 32px -4px rgba(94,234,212,.6)}" +
      ".callavwrap::after{content:'';position:absolute;inset:-8px;border-radius:50%;border:1.5px solid rgba(153,246,228,.35);pointer-events:none}" +
      ".callav{width:104px;height:104px;border-radius:50%;background:radial-gradient(circle at 35% 22%,#e6fffa 0%,#99f6e4 42%,#134e4a 100%);display:grid;place-items:center;font-size:52px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.55),0 14px 32px -10px rgba(0,0,0,.55);position:relative;z-index:1;overflow:hidden}" +
      ".callav img,.callav2 img{width:100%;height:100%;object-fit:cover;object-position:center 68%;transform:scale(1.28);border-radius:50%;display:block}" +
      ".callname{font-weight:800;font-size:20px;line-height:1.28;color:#fff}" +
      ".callstate{font-size:13px;font-weight:600;color:rgba(204,251,241,.92);min-height:18px}" +
      /* Waveform */
      ".callwave{display:flex;align-items:center;justify-content:center;gap:5px;height:24px;opacity:.45;transition:opacity .3s;flex:0 0 auto}" +
      ".callwave i{display:block;width:4px;height:20px;border-radius:99px;background:linear-gradient(180deg,#5eead4,#38bdf8);transform:scaleY(.24);transition:background .3s}" +
      /* Unified Timer + 3-way Speed bar */
      ".callbar{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 10px;border-radius:999px;background:rgba(6,38,38,.58);border:1px solid rgba(153,246,228,.25);flex:0 0 auto;position:relative;z-index:3}" +
      ".callbar[hidden]{display:none!important}" +
      ".calltimer{font-variant-numeric:tabular-nums;font-size:12.5px;font-weight:700;color:#ecfdf5;display:inline-flex;align-items:center;gap:4px;padding-inline:6px;white-space:nowrap}" +
      ".callsep{width:1px;height:18px;background:rgba(255,255,255,.22);flex:none}" +
      ".callspdgrp{display:flex;align-items:center;gap:4px;flex:1;justify-content:space-around}" +
      "#callov .callspd{flex:1;border:0!important;background:transparent!important;color:rgba(240,253,250,.82)!important;font-family:inherit;font-size:12px!important;font-weight:700!important;padding:5px 8px!important;border-radius:999px!important;cursor:pointer;transition:all .15s;-webkit-tap-highlight-color:transparent;box-shadow:none!important;min-height:0!important}" +
      "#callov .callspd.on{background:#10b981!important;color:#fff!important;box-shadow:0 3px 10px -2px rgba(16,185,129,.75)!important}" +
      /* Caption card + Quick chips + Interactive choices */
      ".callmid{width:100%;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:8px;justify-content:flex-start;overflow:hidden;position:relative;z-index:2}" +
      ".callcapwrap{width:100%;flex:1 1 auto;min-height:70px;display:flex;flex-direction:column;gap:8px;background:rgba(6,38,38,.52);border:1px solid rgba(153,246,228,.22);border-radius:20px;padding:12px 14px;overflow:hidden}" +
      ".callcap{width:100%;flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;text-align:start;font-size:14.5px;line-height:1.68;scrollbar-width:thin}" +
      ".callcap p{margin:0 0 7px}.callcap p:last-child{margin-bottom:0}" +
      ".callcap .who{font-weight:800;color:#5eead4;margin-inline-end:4px}" +
      ".callcap .me .who{color:#fde68a}.callcap .me{color:#fef3c7}.callcap .live{color:rgba(255,255,255,.68);font-style:italic}.callcap .live .who{color:rgba(253,230,138,.88)}" +
      ".callcap .sys{color:#fde68a;font-size:12.5px;background:rgba(15,23,42,.45);border-radius:10px;padding:6px 10px}" +
      ".callqchips{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-start;flex:0 0 auto}" +
      ".callqchips[hidden]{display:none!important}" +
      "#callov .callqchip{display:inline-flex!important;align-items:center;gap:4px;font-family:inherit;font-size:11.5px!important;font-weight:700!important;color:#ecfdf5!important;background:rgba(255,255,255,.12)!important;border:1px solid rgba(153,246,228,.28)!important;padding:5px 11px!important;border-radius:999px!important;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:none!important;min-height:0!important}" +
      "#callov .callqchip:active{transform:scale(.96)}" +
      ".callopts{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;width:100%;flex:0 0 auto}" +
      ".callopts[hidden]{display:none!important}" +
      "#callov .callopt{flex:1 1 44%;min-width:120px;font-family:inherit;font-size:13.5px!important;font-weight:700!important;line-height:1.35!important;color:#f0fdfa!important;background:rgba(16,185,129,.22)!important;border:1px solid rgba(110,231,183,.52)!important;border-radius:14px!important;padding:9px 12px!important;cursor:pointer;box-shadow:0 4px 12px -6px rgba(0,0,0,.45)!important;transition:transform .12s,background .15s;-webkit-tap-highlight-color:transparent;min-height:0!important}" +
      "#callov .callopt:active{transform:scale(.96)}" +
      "#callov .callopt.pick{background:#10b981!important;color:#fff!important;border-color:#6ee7b7!important}" +
      "#callov .callopt:disabled{opacity:.78;cursor:default}" +
      /* Bottom floating action dock */
      ".calldock{width:100%;padding:12px 16px 10px;border-radius:26px;background:rgba(6,38,38,.74);border:1px solid rgba(153,246,228,.22);box-shadow:0 12px 30px -12px rgba(0,0,0,.6);flex:0 0 auto;position:relative;z-index:3}" +
      ".callbtns{display:flex;align-items:center;justify-content:space-around;gap:14px;width:100%}" +
      ".callbwrap{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:68px}" +
      "#callov .callbtns button{width:54px;height:54px;min-height:54px!important;border-radius:50%!important;border:0!important;cursor:pointer;color:#0f766e!important;background:rgba(240,253,250,.94)!important;display:grid!important;place-items:center;padding:0!important;font-family:inherit;transition:transform .12s,background .2s;-webkit-tap-highlight-color:transparent;box-shadow:0 8px 20px -10px rgba(0,0,0,.55)!important}" +
      "#callov .callbtns button:active{transform:scale(.92)}" +
      "#callov .callbtns button .ic{width:24px;height:24px;pointer-events:none}" +
      "#callov .callbwrap.big button{width:64px;height:64px;min-height:64px!important}#callov .callbwrap.big button .ic{width:28px;height:28px}" +
      ".callbwrap .callblb{font-size:11px;font-weight:700;color:rgba(240,253,250,.88);line-height:1.2}" +
      "#callov .callbtns button.red{background:#ef4444!important;color:#fff!important;box-shadow:0 10px 24px -8px rgba(239,68,68,.9)!important}" +
      "#callov .callbtns button.green{background:#10b981!important;color:#fff!important;box-shadow:0 10px 24px -8px rgba(16,185,129,.9)!important}" +
      "#callov .callbtns button.off{background:rgba(220,38,38,.9)!important;color:#fff!important}" +
      "#callov .callbtns button.hot{background:#5eead4!important;color:#064e3b!important;box-shadow:0 0 0 5px rgba(94,234,212,.25)!important}" +
      ".callnote{font-size:11px;color:rgba(204,251,241,.74);margin-top:6px;line-height:1.4;min-height:14px}" +
      /* Animations */
      ".callov.ring .callavwrap::before{animation:callhalo 1.6s ease-in-out infinite}" +
      ".callov.ring .callavwrap{animation:callbump 1.6s ease-in-out infinite}" +
      "@keyframes callhalo{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.07)}}" +
      "@keyframes callbump{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}" +
      ".callov.live .callwave{opacity:.82}" +
      ".callov.speak .callavwrap::before{animation:callhalo 1.2s ease-in-out infinite}" +
      ".callov.speak .callav{animation:calltalk .55s ease-in-out infinite alternate}" +
      "@keyframes calltalk{0%{transform:scale(1) translateY(0)}100%{transform:scale(1.045) translateY(-2px)}}" +
      ".callov.listen .callav{animation:calllisten 1.8s ease-in-out infinite}" +
      "@keyframes calllisten{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}" +
      ".callov.think .callav{animation:callthinkav 1.4s ease-in-out infinite}" +
      "@keyframes callthinkav{0%,100%{transform:rotate(-1.5deg) scale(.99)}50%{transform:rotate(1.5deg) scale(1.01)}}" +
      ".callov.speak .callwave{opacity:1}" +
      ".callov.speak .callwave i{animation:callbar .78s ease-in-out infinite}" +
      ".callov.speak .callwave i:nth-child(2){animation-delay:.1s}.callov.speak .callwave i:nth-child(3){animation-delay:.2s}.callov.speak .callwave i:nth-child(4){animation-delay:.3s}.callov.speak .callwave i:nth-child(5){animation-delay:.4s}.callov.speak .callwave i:nth-child(6){animation-delay:.5s}.callov.speak .callwave i:nth-child(7){animation-delay:.6s}" +
      ".callov.listen .callwave{opacity:.92}" +
      ".callov.listen .callwave i{animation:callbar 1.45s ease-in-out infinite}" +
      ".callov.listen .callwave i:nth-child(2){animation-delay:.18s}.callov.listen .callwave i:nth-child(3){animation-delay:.36s}.callov.listen .callwave i:nth-child(4){animation-delay:.54s}.callov.listen .callwave i:nth-child(5){animation-delay:.72s}.callov.listen .callwave i:nth-child(6){animation-delay:.9s}.callov.listen .callwave i:nth-child(7){animation-delay:1.08s}" +
      "@keyframes callbar{0%,100%{transform:scaleY(.22)}50%{transform:scaleY(1)}}" +
      ".callov.think .callwave i{animation:callthink 1.15s ease-in-out infinite;background:#fde68a;opacity:.85}" +
      ".callov.think .callwave i:nth-child(2){animation-delay:.14s}.callov.think .callwave i:nth-child(3){animation-delay:.28s}.callov.think .callwave i:nth-child(4){animation-delay:.42s}.callov.think .callwave i:nth-child(5){animation-delay:.56s}" +
      "@keyframes callthink{0%,100%{transform:scaleY(.2);opacity:.4}50%{transform:scaleY(.6);opacity:.9}}" +
      ".callov.muted .callav{filter:grayscale(.35)}" +
      "@media (max-height:660px){.callavwrap{width:92px;height:92px}.callav{width:80px;height:80px;font-size:42px}.callname{font-size:18px}.callcap{font-size:13.5px}.calldock{padding:9px 14px 8px}#callov .callbtns button{width:48px;height:48px;min-height:48px!important}#callov .callbwrap.big button{width:58px;height:58px;min-height:58px!important}.callnote{display:none}}" +
      "@media (max-width:360px){.callcard .callhead{gap:7px}.callcard .callav2{width:34px;height:34px;font-size:17px}.callcard h2{font-size:13.5px}.callcard .callsub{font-size:10px}.callcard .callcta{padding:7px 10px!important;font-size:11.5px!important}#callov .callopt{flex:1 1 100%}}";
    d.head.appendChild(s);
  }

  /* ---------- the home card (index.html) ---------- */
  function render() {
    var box = d.getElementById("callcard"); if (!box) return;
    css();
    var ok = paid(), past = lsGet(CK) || [], last = past[0], h;
    h = '<div class="callhead" style="gap:8px"><span class="callav2" aria-hidden="true" style="width:36px;height:36px;font-size:18px"><img src="assets/nurse-laila.jpg" alt=""><i class="calldot"></i></span><div class="calltx">';
    h += '<h2 style="font-size:14px;margin-bottom:1px">' + T("اتصال من ممرضة", "Appel d'une infirmière") + ' <span class="protag">PRO</span> <span class="callon2" style="font-size:9px;padding:0 5px"><i></i>' + T("تلقائي", "Auto") + '</span></h2>';
    h += '<p class="callsub" style="font-size:10px">' + NURSE + ' · ' + NURSE_ROLE + '</p>';
    h += '</div>';
    h += ok
      ? '<button type="button" class="btn pri callcta" id="callgo" style="padding:6px 11px!important;font-size:11.5px!important">' + svg("phone") + T("اتصل", "Appeler") + '</button>'
      : '<button type="button" class="btn pri callcta" id="callpro" style="padding:6px 11px!important;font-size:11.5px!important">' + T("شوف Pro", "Voir Pro") + '</button>';
    h += '</div>';
    box.innerHTML = h;
    var b;
    if ((b = d.getElementById("callpro"))) b.onclick = function () { try { w.NursinPro.open(T("اتصال من ممرضة", "Appel d'une infirmière")); } catch (e) {} };
    if ((b = d.getElementById("callgo"))) b.onclick = ring;
    checkAutoCall();
  }
  function checkAutoCall() {
    if (!paid() || st !== "idle") return;
    var today = new Date().toISOString().slice(0, 10);
    var ak = "nursin_autocall_" + today;
    if (lsGet(ak)) return;
    lsSet(ak, 1);
    setTimeout(function () {
      if (paid() && st === "idle" && d.visibilityState === "visible") {
        ring();
      }
    }, 90000); // automatic check-in call after 90 seconds
  }

  /* ---------- state ---------- */
  var ov = null, st = "idle", t0 = 0, tickT = 0, ringT = 0;
  var hist = [], log = [], busy = false, liveEl = null, speakTok = 0, turnTok = 0, callGen = 0;
  var curPhase = "", btnsMode = "", muteTts = false, micHintShown = false;
  var wakeLock = null;

  /* audio state (Web Audio) */
  var voiceAC = null, voiceGain = null, voiceSrc = [], nextAt = 0, voiceAbort = null, voiceDrainT = 0, voiceHasAudio = false;
  var greetCache = {};

  /* legacy emergency fallback */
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

  /* ---------- Screen Wake Lock + MediaSession ---------- */
  function reqWakeLock() {
    try {
      if (w.navigator && w.navigator.wakeLock && typeof w.navigator.wakeLock.request === "function" && !wakeLock && st === "live") {
        w.navigator.wakeLock.request("screen").then(function (lk) {
          wakeLock = lk;
          lk.addEventListener("release", function () { if (wakeLock === lk) wakeLock = null; });
        }, function () {});
      }
    } catch (e) {}
  }
  function relWakeLock() {
    try { if (wakeLock && wakeLock.release) wakeLock.release().catch(function () {}); } catch (e) {}
    wakeLock = null;
  }
  function setupMediaSession() {
    try {
      if (w.navigator && "mediaSession" in w.navigator && typeof w.MediaMetadata === "function") {
        w.navigator.mediaSession.metadata = new w.MediaMetadata({
          title: NURSE + " · " + NURSE_ROLE,
          artist: "nursin.store",
          album: T("مكالمة تعليمية", "Appel éducatif")
        });
      }
    } catch (e) {}
  }

  /* ---------- Smart Mic Permission Check (no forced bypass; clear Safari guide) ---------- */
  function checkMicPerm() {
    try {
      if (!w.navigator || !w.navigator.permissions || !w.navigator.permissions.query) return;
      w.navigator.permissions.query({ name: "microphone" }).then(function (res) {
        if (res && res.state === "denied" && !micHintShown) {
          micHintShown = true;
          cap("sys", T("الميكروفون محظور بالمتصفح. لتشغيله تلقائياً دائماً: افتح إعدادات الموقع (AA أو القفل جنب العنوان) ← الميكروفون ← سماح.",
            "Le micro est bloqué. Pour l'activer toujours : réglages du site ← Micro ← Autoriser."));
        }
      }, function () {});
    } catch (e) {}
  }

  /* ---------- UI Build ---------- */
  function speedBarHtml() {
    return SPEEDS.map(function (sp) {
      return '<button type="button" class="callspd' + (sp === speed ? " on" : "") + '" data-callspd="' + sp + '">' + speedName(sp) + "</button>";
    }).join("");
  }
  function build() {
    if (ov) return;
    css();
    ov = d.createElement("div"); ov.id = "callov"; ov.className = "callov"; ov.hidden = true;
    ov.innerHTML = '<div class="callin">'
      + '<div class="callhdr"><div class="callhdr-t">' + T("مكالمة تعليمية · دراسة التمريض", "Appel éducatif · Soins infirmiers") + '</div></div>'
      + '<div class="callhero">'
      + '<div class="callavwrap"><div class="callav" aria-hidden="true"><img src="assets/nurse-laila.jpg" alt=""></div></div>'
      + '<div class="callname">' + NURSE + ' · ' + NURSE_ROLE + '</div>'
      + '<div class="callstate" id="callstate"></div>'
      + '</div>'
      + '<div class="callwave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>'
      + '<div class="callbar" id="callbar" hidden>'
      + '<span class="calltimer" id="calltimer">⏱ 00:00</span>'
      + '<span class="callsep" aria-hidden="true"></span>'
      + '<div class="callspdgrp" id="callspdgrp">' + speedBarHtml() + '</div>'
      + '</div>'
      + '<div class="callmid">'
      + '<div class="callcapwrap">'
      + '<div class="callcap" id="callcap" aria-live="polite"></div>'
      + '<div class="callqchips" id="callqchips" hidden>'
      + '<a class="callqchip" id="callleslink" href="#" hidden>📖 ' + T("افتح الدرس المرتبط", "Ouvrir la leçon") + '</a>'
      + '<button type="button" class="callqchip" id="callhint">💡 ' + T("تلميح سريع", "Indice rapide") + '</button>'
      + '</div>'
      + '</div>'
      + '<div class="callopts" id="callopts" hidden></div>'
      + '</div>'
      + '<div class="calldock">'
      + '<div class="callbtns" id="callbtns"></div>'
      + '<div class="callnote" id="callnote"></div>'
      + '</div>'
      + '</div>';
    d.body.appendChild(ov);
    var grp = el("callspdgrp");
    if (grp) grp.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-callspd]") : null;
      if (!b) return;
      var sp = b.getAttribute("data-callspd");
      if (SPEEDS.indexOf(sp) < 0) return;
      speed = sp; lsSet(RATE_KEY, speed); syncSpeedBtns();
    });
    var hb = el("callhint");
    if (hb) hb.onclick = function () {
      if (st !== "live" || busy) return;
      if (speaking) interrupt();
      setTimeout(function () {
        if (st === "live" && !busy && !speaking) heard(T("عطيني تلميح سريع عن آخر سؤال أو موضوع عم نحكي فيه", "Donne-moi un petit indice"));
      }, 80);
    };
    var oc = el("callopts");
    if (oc) oc.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".callopt") : null;
      if (!b || b.disabled) return;
      var val = b.getAttribute("data-val") || "";
      if (!val) return;
      b.className = "callopt pick";
      var all = oc.querySelectorAll(".callopt");
      for (var i = 0; i < all.length; i++) all[i].disabled = true;
      if (speaking || busy) interrupt();
      setTimeout(function () {
        clearOpts();
        if (st === "live") heard(val);
      }, 120);
    });
  }
  function syncSpeedBtns() {
    var grp = el("callspdgrp"); if (!grp) return;
    var bs = grp.querySelectorAll("[data-callspd]");
    for (var i = 0; i < bs.length; i++) {
      var on = bs[i].getAttribute("data-callspd") === speed;
      bs[i].className = "callspd" + (on ? " on" : "");
    }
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
  function clearOpts() {
    var oc = el("callopts");
    if (oc) { oc.innerHTML = ""; oc.hidden = true; }
  }
  function showOpts(list) {
    var oc = el("callopts"); if (!oc) return;
    if (!list || !list.length) { clearOpts(); return; }
    oc.innerHTML = "";
    for (var i = 0; i < list.length && i < 4; i++) {
      var btn = d.createElement("button");
      btn.type = "button"; btn.className = "callopt";
      btn.textContent = list[i]; btn.setAttribute("data-val", list[i]);
      oc.appendChild(btn);
    }
    oc.hidden = false;
  }
  function parseChoices(raw) {
    var s = String(raw || ""), opts = [];
    var m = /\[\[([^\]]+)\]\]/.exec(s);
    if (m) {
      var parts = m[1].split("|");
      for (var i = 0; i < parts.length; i++) {
        var tx = String(parts[i] || "").replace(/^\s+|\s+$/g, "");
        if (tx) opts.push(tx);
      }
      s = s.replace(m[0], "").replace(/\s+/g, " ").trim();
    }
    return { text: s, opts: opts };
  }
  function updateLessonLink(text) {
    var lnk = el("callleslink"), chips = el("callqchips");
    if (!lnk || !chips) return;
    var NL = w.NLESSONS, found = null, res = lsGet("nursin_resume_v1");
    var t = String(text || "").toLowerCase();
    var kw = [
      ["endo", /الدرقية|درقية|الغدد|غدة|سكري|سكر|إنسولين|انسولين|thyro|diab|glyc|insul|endo/],
      ["hemato", /أنيميا|انيميا|فقر الدم|نزيف|تخثر|هيموغلوبين|hémato|hemato|aném|anem/],
      ["cardio", /القلب|قلب|ضغط|نبض|جلطة|شريان|cardio|hta|infarct|tension/],
      ["neuro", /أعصاب|اعصاب|دماغ|شلل|صرع|وعي|neuro|avc|glasgow/],
      ["pharm", /دواء|أدوية|ادوية|جرعة|مضاد|pharm|dose|antibio/],
      ["reanim", /إنعاش|انعاش|إسعاف|اسعاف|تنفس اصطناعي|réa|rea|cpr|oxyg/]
    ];
    if (NL && NL.subjects) {
      for (var q = 0; q < kw.length; q++) {
        var sk = kw[q][0];
        if (NL.subjects[sk] && kw[q][1].test(t)) {
          found = { href: NL.subjects[sk].page, label: NL.subjects[sk].ar || sk };
          break;
        }
      }
      if (!found) {
        for (var k in NL.subjects) {
          if (!Object.prototype.hasOwnProperty.call(NL.subjects, k)) continue;
          var S = NL.subjects[k];
          if ((S.ar && t.indexOf(S.ar.split(" ")[0].toLowerCase()) >= 0) || (S.fr && t.indexOf(S.fr.split(" ")[0].toLowerCase()) >= 0)) {
            found = { href: S.page, label: S.ar || k };
            break;
          }
        }
      }
    }
    if (!found && res && res.u && res.t) found = { href: res.u, label: String(res.t).slice(0, 26) };
    if (found && found.href) {
      lnk.href = found.href;
      lnk.textContent = "📖 " + T("افتح الدرس: ", "Leçon : ") + found.label;
      lnk.hidden = false;
    } else {
      lnk.hidden = true;
    }
    chips.hidden = (st !== "live");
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
      if (ml) ml.textContent = off ? T("مكتوم", "Coupé") : mlabel;
    }
    if (mu) {
      mu.innerHTML = muteTts ? svg("volOff") : svg("vol");
      mu.className = muteTts ? "off" : "";
      var ulabel = muteTts ? T("شغّل الصوت", "Son") : T("كتم الصوت", "Silence");
      mu.setAttribute("aria-label", ulabel);
      if (ul) ul.textContent = ulabel;
    }
  }
  function timer(on) {
    clearInterval(tickT); tickT = 0;
    var bar = el("callbar"), bd = el("callbadge"), chips = el("callqchips"), tm = el("calltimer");
    if (bar) bar.hidden = !on;
    if (bd) bd.hidden = !on;
    if (chips) chips.hidden = !on;
    if (on) syncSpeedBtns();
    if (!on) return;
    tickT = setInterval(function () {
      var s = Math.max(0, Math.round((Date.now() - t0) / 1000));
      if (tm) tm.textContent = "⏱ " + pad(Math.floor(s / 60)) + ":" + pad(s % 60);
    }, 1000);
  }

  /* ---------- audio context + ringtone ---------- */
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
      if (!d.hidden && st === "live") {
        if (!muteTts) acResume();
        reqWakeLock();
        if (listening && !speaking && !busy) setTimeout(function () { micResume(); }, 250);
      }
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

  /* ---------- prefetch greeting ---------- */
  function greetText() { return T(GREET_AR, GREET_FR); }
  function prefetchGreet() {
    var lang = FR() ? "fr" : "ar", text = greetText(), key = lang + ":" + speed, cur = greetCache[key];
    if (cur && cur.promise) return cur.promise;
    var c = ensureAC();
    var entry = { promise: null };
    var ctl = w.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} }, 16000);
    entry.promise = aiToken().then(function (tok) {
      var hd = { "Content-Type": "application/json" };
      if (tok) hd.Authorization = "Bearer " + tok;
      return fetch(VOICE_API, {
        method: "POST", headers: hd,
        body: JSON.stringify({ text: text, lang: lang, rate: speed }),
        signal: ctl ? ctl.signal : undefined
      });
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

  /* ---------- legacy emergency fallback ---------- */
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
    return String(t || "").replace(/\[\[[^\]]*\]\]/g, "").replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "").replace(/[\uFE0E\uFE0F]/g, "").replace(/[*_#`]/g, "").replace(/\s+/g, " ").trim();
  }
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

  /* ---------- primary voice (Worker neural TTS -> Web Audio) ---------- */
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
    var merged = [];
    for (i = 0; i < sents.length; i++) {
      if (sents[i].length < 16 && i + 1 < sents.length && sents[i].length + 1 + sents[i + 1].length <= 170) {
        sents[i + 1] = sents[i] + " " + sents[i + 1];
      } else merged.push(sents[i]);
    }
    var parts = [];
    for (i = 0; i < merged.length; i++) {
      var chunks = merged[i].length > 170 ? clipParts(merged[i], 170) : [merged[i]];
      for (j = 0; j < chunks.length; j++) parts.push(chunks[j]);
    }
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
  /* the voice endpoint only answers a signed-in student (Firebase ID token) */
  function aiToken() {
    var A = w.NursinFB;
    try { if (A && A.user && A.user.getIdToken) return A.user.getIdToken().then(function (t) { return String(t || ""); }, function () { return ""; }); } catch (e) {}
    return Promise.resolve("");
  }
  function ttsPart(text, c, ctl) {
    return aiToken().then(function (tok) {
      var hd = { "Content-Type": "application/json" };
      if (tok) hd.Authorization = "Bearer " + tok;
      return fetch(VOICE_API, {
        method: "POST", headers: hd,
        body: JSON.stringify({ text: text, lang: FR() ? "fr" : "ar", rate: speed }),
        signal: ctl ? ctl.signal : undefined
      });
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
  function makePartsPlayer(my, cb) {
    /* ordered per-sentence voice: parts are pushed while the reply is still arriving, fetched in parallel,
       and scheduled strictly in order (one in flight at a time so a faster later sentence never jumps ahead). */
    var c = voiceAC;
    var ctl = w.AbortController ? new AbortController() : null;
    voiceAbort = ctl;
    var jobs = [], idx = 0, started = false, ended = false, done = false, inflight = false;
    var firstTimer = 0, absTimer = 0;
    function timers() {
      if (firstTimer) return;
      firstTimer = setTimeout(function () {
        if (!started && !done) { try { if (ctl) ctl.abort(); } catch (e) {} finish(false); }
      }, 14000);
      absTimer = setTimeout(function () {
        try { if (ctl) ctl.abort(); } catch (e) {}
        finish(started);
      }, 90000);
    }
    function finish(ok) {
      if (done) return; done = true;
      clearTimeout(firstTimer); clearTimeout(absTimer);
      if (voiceAbort === ctl) voiceAbort = null;
      if (my === speakTok) cb(ok);
    }
    if (ctl && ctl.signal) ctl.signal.addEventListener("abort", function () {
      if (my !== speakTok) { done = true; clearTimeout(firstTimer); clearTimeout(absTimer); if (voiceAbort === ctl) voiceAbort = null; }
    });
    function next() {
      if (done || my !== speakTok || inflight) return;
      if (idx >= jobs.length) {
        if (!ended) return;
        if (!started) return finish(false);
        waitDrain(my, function () { finish(true); });
        return;
      }
      inflight = true;
      var job = jobs[idx++];
      job.then(function (buf) {
        inflight = false;
        if (done || my !== speakTok) return;
        if (!buf) return finish(started);
        scheduleBuffer(buf); started = true;
        next();
      }, function () {
        inflight = false;
        if (done || my !== speakTok) return;
        if (!started) return finish(false);
        cap("sys", T("كمّلنا الجملة اللي وصلت، عيديلي آخر شي إذا بدك.", "La fin de la phrase n'est pas arrivée, redis-moi la fin si tu veux."));
        waitDrain(my, function () { finish(true); });
      });
    }
    return {
      add: function (text) {
        if (done || !c || !text) return;
        timers();
        var j = ttsPartRetry(text, c, ctl);
        j.catch(function () {});
        jobs.push(j);
        next();
      },
      end: function () { ended = true; next(); }
    };
  }
  function playParts(text, my, cb) {
    var c = voiceAC;
    if (!c || typeof c.decodeAudioData !== "function" || typeof fetch !== "function") return cb(false);
    var parts = speechParts(text);
    if (!parts.length) return cb(true);
    var pl = makePartsPlayer(my, cb);
    for (var i = 0; i < parts.length; i++) pl.add(parts[i]);
    pl.end();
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
  function speak(text, done, pre, opts) {
    text = clean(text) || text;
    cap("nurse", text);
    updateLessonLink(text);
    showOpts(opts || []);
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

  /* ---------- voice in (SpeechRecognition) ---------- */
  function SRc() { return w.SpeechRecognition || w.webkitSpeechRecognition || null; }
  /* the student's own language: Lebanese Arabic (Chrome may not know ar-LB -> we fall back to ar-SA), French in FR mode */
  var micLangFix = "";
  function recLang() { return micLangFix || (FR() ? "fr-FR" : "ar-LB"); }
  function retryClear() { if (micRetryT) { clearTimeout(micRetryT); micRetryT = 0; } }
  function makeRec() {
    var C = SRc(); if (!C) return null;
    var r = new C(); r.lang = recLang(); r.continuous = true; r.interimResults = true;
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
      if (e.error === "language-not-supported") {
        /* ar-LB unknown to this browser: keep the call going in the closest supported Arabic */
        if (!micLangFix) { micLangFix = FR() ? "fr-FR" : "ar-SA"; dropRec(); setTimeout(function () { if (listening && st === "live") micTryStart(0); }, 150); }
        return;
      }
      if (e.error === "no-speech" || e.error === "aborted") return;
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        listening = false; clearTimeout(idleT); idleT = 0; setState("", "live");
        if (!micHintShown) {
          micHintShown = true;
          cap("sys", T("لتفعيل المايك تلقائياً دائماً: افتح إعدادات الموقع بالمتصفح (AA أو القفل جنب العنوان) ← الميكروفون ← سماح.",
            "Pour activer le micro toujours : réglages du site ← Micro ← Autoriser."));
        }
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
    turnTok++;
    if (aiCtl) { try { aiCtl.abort(); } catch (e) {} aiCtl = null; }
    stopVoice();
    speaking = false; micHold = false; busy = false;
    dropRec(); liveClear(); clearTimeout(idleT); idleT = 0;
    if (SRc()) {
      listening = true; micFail = 0;
      lastHeardAt = Date.now();
      setState(T("احكي… بسمعك", "Je t'écoute…"), "listen");
      micTryStart(0);
      armIdle();
    }
    updateBtns();
  }
  function heard(text) {
    text = String(text || "").replace(/\s+/g, " ").trim().slice(0, 500);
    if (!text || busy || speaking) return;
    if (text.replace(/[^\u0600-\u06FFa-zA-Z]/g, "").length < 2) return;
    var now = Date.now();
    if (text === lastFinalTxt && now - lastFinalAt < 2500) return;
    lastHeardAt = now; lastFinalAt = now; lastFinalTxt = text; idleNudged = 0;
    clearOpts();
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

  /* ---------- the nurse's brain ---------- */
  function nurseReply() {
    var gen = callGen, turn = ++turnTok;
    busy = true; updateBtns();
    setState(T("عم تفكّر…", "Elle réfléchit…"), "think");
    var shown = "", hold = "", opts = null, my = 0, player = null, capP = null;

    function alive() { return gen === callGen && turn === turnTok && st === "live"; }
    function afterSpeak() {
      if (!alive()) return;
      busy = false; updateBtns(); armIdle();
    }
    function capPush(txt) {
      var c = el("callcap"); if (!c || !txt) return;
      if (!capP) {
        capP = d.createElement("p");
        var b = d.createElement("b"); b.className = "who"; b.textContent = NURSE + ": ";
        capP.appendChild(b);
        c.appendChild(capP);
      }
      capP.appendChild(d.createTextNode(txt));
      c.scrollTop = c.scrollHeight;
    }
    var split = streamSplitter(function (part) {
      part = clean(part);
      if (!part || !alive()) return;
      if (!player && !muteTts) {
        my = ++speakTok;
        speaking = true; micHold = true; micPause();
        setState(T("بتحكي…", "Elle parle…"), "speak");
        player = makePartsPlayer(my, function (ok) {
          if (my !== speakTok) return;
          speaking = false; micHold = false;
          if (listening) setState(T("بسمعك… احكي", "Je t'écoute…"), "listen"); else setState("", "live");
          setTimeout(function () { if (my === speakTok) micResume(); }, 450);
          if (!ok) legacy();
          afterSpeak();
        });
      }
      if (player) player.add(part);
    }, function () {
      if (player) player.end();
      else if (alive()) {
        if (muteTts) setState(T("ردّت ليلى (الصوت مكتوم)", "Laila a répondu (son coupé)"), listening ? "listen" : "live");
        afterSpeak();
        setTimeout(function () { if (alive()) micResume(); }, 280);
      }
    });
    function legacy() {
      if (!shown || muteTts) return;
      cap("sys", T("الصوت الجديد ما وصل، رح كمّل بصوت احتياطي.", "La nouvelle voix n'est pas disponible, je passe au son de secours."));
      voxSayAll(shown, my, function () {});
    }
    function finishText() {
      var parsed = parseChoices(shown);
      shown = parsed.text || shown;
      if (parsed.opts.length) opts = parsed.opts;
      updateLessonLink(shown);
      showOpts(opts || []);
      hist.push({ role: "assistant", text: shown });
      if (hist.length > KEEP_MSG) hist = hist.slice(-KEEP_MSG);
      log.push({ who: "nurse", t: shown });
    }
    function feed(delta) {
      hold += delta;
      var out = "";
      for (;;) {
        var open = hold.indexOf("[[");
        if (open < 0) {
          if (hold.charAt(hold.length - 1) === "[") { out += hold.slice(0, -1); hold = "["; }
          else { out += hold; hold = ""; }
          break;
        }
        out += hold.slice(0, open);
        var close = hold.indexOf("]]", open + 2);
        if (close < 0) { hold = hold.slice(open); break; }
        if (opts === null) {
          opts = [];
          var bits = hold.slice(open + 2, close).split("|");
          for (var i = 0; i < bits.length; i++) { var tx = bits[i].replace(/^\s+|\s+$/g, ""); if (tx) opts.push(tx); }
        }
        hold = hold.slice(close + 2);
      }
      if (!out) return;
      shown += out;
      capPush(out);
      split.push(out + " ");
    }
    function attempt(n) {
      aiStream(gen, turn, feed).then(function () {
        if (!alive()) return;
        if (hold) { var rest = hold.replace(/\[\[[\s\S]*$/, ""); hold = ""; if (rest) { shown += rest; capPush(rest); split.push(rest); } }
        shown = clean(shown);
        if (!shown || busyText(shown)) throw new Error("empty");
        split.end();
        finishText();
      }).catch(function () {
        if (!alive()) return;
        if (!shown && n < 2) { setTimeout(function () { if (alive()) attempt(n + 1); }, 280); return; }
        if (shown) { split.end(); finishText(); return; }
        /* no streaming at all (very old browser / worker): one plain request, then speak it whole */
        aiReply(gen, turn).then(function (raw) {
          if (!alive()) return;
          var txt = clean(raw || "");
          if (!txt || busyText(txt)) {
            speak(T(FAIL_AR, FAIL_FR), function () { if (alive()) { busy = false; updateBtns(); armIdle(); } });
            return;
          }
          var parsed = parseChoices(txt);
          hist.push({ role: "assistant", text: parsed.text || txt });
          if (hist.length > KEEP_MSG) hist = hist.slice(-KEEP_MSG);
          speak(parsed.text || txt, function () {
            if (gen !== callGen || turn !== turnTok) return;
            busy = false; updateBtns(); armIdle();
          }, null, parsed.opts);
        });
      });
    }
    attempt(1);
  }
  function streamSplitter(onPart, onEnd) {
    /* cuts streamed text into speakable parts (sentence ends first, then clauses / spaces near 170 chars);
       tiny fragments wait for the next sentence so her melody stays natural. */
    var buf = "", carry = "";
    function take(final) {
      for (;;) {
        var s = buf, cut = -1, i, j;
        if (!s) return;
        if (final) cut = s.length;
        else {
          for (i = 0; i < s.length; i++) {
            if (".?!؟…\n".indexOf(s.charAt(i)) >= 0) {
              j = i + 1;
              while (j < s.length && ".?!؟…\n\"'”’»)]}".indexOf(s.charAt(j)) >= 0) j++;
              cut = j; i = j - 1;
            }
          }
          if (cut < 0 && s.length > 170) {
            for (i = 170; i > 60; i--) { if (".!?؟…،,;؛\n ".indexOf(s.charAt(i - 1)) >= 0) { cut = i; break; } }
          }
        }
        if (cut <= 0) return;
        var piece = s.slice(0, cut).trim();
        buf = s.slice(cut);
        if (!piece) continue;
        if (carry) { piece = carry + " " + piece; carry = ""; }
        if (!final && piece.length < 16) { carry = piece; continue; }
        onPart(piece);
      }
    }
    return {
      push: function (t) { buf += t; take(false); },
      end: function () { if (carry) { buf = carry + " " + buf; carry = ""; } take(true); onEnd(); }
    };
  }
  function aiStream(gen, turn, onDelta) {
    var ctl = w.AbortController ? new AbortController() : null;
    aiCtl = ctl;
    var to = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} }, 30000);
    return NursinAIFetch(API, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: hist.slice(-8), context: buildContext(), stream: true }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      var ct = (r.headers.get("content-type") || "").toLowerCase();
      if (!r.body || typeof r.body.getReader !== "function" || ct.indexOf("event-stream") < 0 || !w.TextDecoder) throw new Error("no stream");
      var reader = r.body.getReader(), dec = new w.TextDecoder("utf-8"), buf = "", full = "";
      function pump() {
        return reader.read().then(function (res) {
          if (res.done) return full;
          if (gen !== callGen || turn !== turnTok) { try { reader.cancel(); } catch (e) {} return full; }
          buf += dec.decode(res.value, { stream: true }).replace(/\r\n/g, "\n");
          var i;
          while ((i = buf.indexOf("\n\n")) >= 0) {
            var evt = buf.slice(0, i); buf = buf.slice(i + 2);
            var lines = evt.split("\n");
            for (var li = 0; li < lines.length; li++) {
              var line = lines[li];
              if (line.indexOf("data:") !== 0) continue;
              var data = line.slice(5).trim();
              if (!data || data === "[DONE]") continue;
              var j; try { j = JSON.parse(data); } catch (e) { continue; }
              if (j && j.d) { full += j.d; onDelta(j.d); }
            }
          }
          return pump();
        });
      }
      return pump();
    }).then(function (txt) {
      clearTimeout(to); if (aiCtl === ctl) aiCtl = null;
      return txt;
    }, function (err) {
      clearTimeout(to); if (aiCtl === ctl) aiCtl = null;
      throw err;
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
      return NursinAIFetch(API, {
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
    st = "ring"; hist = []; log = []; micHold = false; speaking = false; busy = false; muteTts = false; listening = false; micHintShown = false;
    lastHeardAt = 0; lastFinalAt = 0; lastFinalTxt = ""; idleNudged = 0; curPhase = ""; btnsMode = "ring";
    stopVoice(); stopSources(); clearOpts();
    if (aiCtl) { try { aiCtl.abort(); } catch (e) {} aiCtl = null; }
    clearTimeout(idleT); idleT = 0; timer(false);
    greetCache = {}; voxBad = 0; voxTry = 0;
    elsReset();
    ov.hidden = false; refreshPhase(); d.body.classList.add("callon");
    if (el("callcap")) el("callcap").innerHTML = "";
    liveClear();
    var nt = el("callnote"); if (nt) nt.textContent = "";
    setState(T("ممرضة بتتصل فيك…", "Une infirmière t'appelle…"), "ring");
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
  function elsReset() { var c = el("callcap"); if (c) c.scrollTop = 0; }
  function accept() {
    ringStop();
    callGen++;
    ensureAC(); acResume(); sessionType("play-and-record");
    unlockVox();
    st = "live"; t0 = Date.now(); timer(true);
    setupMediaSession();
    reqWakeLock();
    checkMicPerm();
    btnsMode = "call";
    curPhase = "live";
    buttons([
      { id: "callmic", icon: svg("mic"), label: T("المايك", "Micro"), on: micTap },
      { id: "callend", icon: svg("hang"), label: T("إنهاء", "Terminer"), cls: "red big", on: end },
      { id: "callmute", icon: svg("vol"), label: T("كتم الصوت", "Silence"), on: mute }
    ]);
    var nt = el("callnote"); if (nt) nt.textContent = T("احكي عادي أو اختار من الأزرار… واضغط عالمايك للمقاطعة 🎤", "Parle ou choisis un bouton · touche le micro pour couper 🎤");
    refreshPhase(); updateBtns();
    var greet = greetText();
    hist = [{ role: "assistant", text: greet }];
    if (el("callcap")) el("callcap").innerHTML = "";
    var entry = greetCache[(FR() ? "fr" : "ar") + ":" + speed];
    var pre = entry && entry.promise ? entry.promise : prefetchGreet();
    setState(T("بتحكي…", "Elle parle…"), "speak");
    if (!SRc()) {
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
    relWakeLock();
    var secs = st === "live" ? Math.max(1, Math.round((Date.now() - t0) / 1000)) : 0;
    var entry = null;
    if (st === "live" && log.length) {
      var past = lsGet(CK) || [];
      entry = { at: Date.now(), secs: secs, turns: log.filter(function (x) { return x.who === "me"; }).length, log: log.slice(-60) };
      past.unshift(entry);
      lsSet(CK, past.slice(0, KEEP));
    }
    st = "idle"; curPhase = ""; btnsMode = ""; muteTts = false;
    closeAC(); sessionType("auto"); clearOpts();
    if (ov) { ov.hidden = true; ov.className = "callov"; }
    d.body.classList.remove("callon");
    liveClear();
    render();
    if (entry) summarize(entry);
  }

  /* after hang-up: a short summary of the call (what you talked about, the key medical point, a new word)
     saved into the same history entry - the call is already closed, so a failure is silent */
  function summarize(entry) {
    if (!w.fetch || !entry || !entry.log || entry.log.length < 2) return;
    var lines = [];
    for (var i = 0; i < entry.log.length; i++) {
      var m = entry.log[i];
      if (!m || !m.t) continue;
      lines.push((m.who === "me" ? "الطالب: " : (m.who === "sys" ? "(ملاحظة): " : "ليلى: ")) + m.t);
    }
    var body = lines.join("\n").slice(0, 2600);
    if (body.length < 20) return;
    var ctl = w.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} }, 25000);
    NursinAIFetch(API, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "summary",
        messages: [{ role: "user", text: "هيدي محادثة مكالمة تعليمية مع ممرضة:\n" + body }],
        context: "أنت بتلخّص مكالمة تعليمية لممرضة. رجّع ملخص قصير جداً بالعربي اللبناني: ٢-٤ نقاط قصيرة - عن شو حكيتوا، أهم معلومة طبية، وكلمة جديدة إذا في. بلا ماركداون وبلا رموز."
      }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    }).then(function (j) {
      clearTimeout(to);
      var t = String((j && j.text) || "").trim();
      if (!t || t.indexOf("صار في مشكلة") === 0) return;
      var cur = lsGet(CK) || [];
      for (var k = 0; k < cur.length; k++) if (cur[k] && cur[k].at === entry.at) { cur[k].sum = t.slice(0, 700); break; }
      lsSet(CK, cur);
      if (st === "idle") render();
    }).catch(function () { clearTimeout(to); });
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
