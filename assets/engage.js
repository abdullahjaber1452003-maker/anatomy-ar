/* 🎯 المرحلة 3أ — التفاعل والاحتفاظ (ES5، iOS 12):
   • بعد أول كويز: اختيار هدف يومي (5/10/15 دقيقة) والتزام واضح + تقرير أسبوعي مختصر.
   • تجميد السلسلة (٢ بالأسبوع) وإصلاحها بمراجعة ٥ أسئلة.
   • إشعار «سلسلتك بخطر» مساءً (streakPush على البروفايل + workers cron) مع مفتاح تشغيل/إطفاء.
   البيانات محلية + الحقول المسموحة على users/{uid} (بدون أي أسرار). */
(function (w, d) {
  "use strict";
  var DG = "nursin_dgoal_v1", ASK = "nursin_dgoal_ask_v1", LOG = "nursin_studylog_v1", FZ = "nursin_freeze_v1", RP = "nursin_repair_v1", SP = "nursin_streakpush_v1";
  var FREEZE_MAX = 2, REPAIR_N = 5, REPAIR_PASS = 3;
  var TOPIC = { cardio: "القلب", neuro: "الأعصاب", medsurg: "Med-Surg", henderson: "Henderson", law: "القانون", mgmt: "الإدارة", quality: "الجودة", pharma: "الأدوية", rea: "الإنعاش", geri: "الشيخوخة", prev: "الوقاية", hemato: "الدم", comm: "صحة المجتمع", endo: "الغدد", link: "الروابط", psych: "النفسية" };

  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function N() { return w.Nursin || {}; }
  function today() { var n = N(); return n.dayKey ? n.dayKey() : new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10); }
  function addDays(day, n) { var t = Date.parse(day + "T12:00:00Z") + n * 864e5; return new Date(t).toISOString().slice(0, 10); }
  function weekStart(day) { var t = Date.parse(day + "T12:00:00Z"), dow = new Date(t).getUTCDay(); var back = (dow + 6) % 7; return new Date(t - back * 864e5).toISOString().slice(0, 10); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function toast(msg) { try { if (w.NursinStudy && w.NursinStudy.toast) { w.NursinStudy.toast(msg); return; } } catch (e) {} emit("nursin:engage-toast", { msg: msg }); }
  function emit(name, detail) { try { d.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) {} }

  /* ---- ⏱️ اليومي: دقائق اليوم + سجل الأسبوع ---- */
  function rec() { var o = lsGet("nursin_study_v1"); return o && typeof o === "object" ? o : {}; }
  function putRec(o) { lsSet("nursin_study_v1", o); }
  function minsToday() {
    var o = lsGet("nursin_stact_v1");
    var m = o && o.d === today() ? Math.floor(Math.max(o.s | 0, o.r | 0) / 60) : 0;
    var s = rec(); if (s.td === today()) { var q = s.tq | 0; if (q > 0) m = Math.max(m, Math.floor(q / 2)); }
    return m;
  }
  function logToday() {
    var l = lsGet(LOG) || {}, tk = today(), m = minsToday();
    l[tk] = Math.max(l[tk] | 0, m);
    Object.keys(l).forEach(function (k) { if (k < addDays(tk, -30)) delete l[k]; });
    lsSet(LOG, l);
    return l;
  }
  function weekMins() {
    var l = logToday(), tk = today(), sum = 0, i;
    for (i = 0; i < 7; i++) { var k = addDays(tk, -i); sum += l[k] | 0; }
    return sum;
  }

  /* ---- 🎯 الهدف اليومي ---- */
  function goal() { var g = lsGet(DG); return g && (g.min === 5 || g.min === 10 || g.min === 15) ? g : null; }
  function setGoal(m) { lsSet(DG, { min: m, at: Date.now() }); mirror({ dgoal: m }); render(); }
  function goalDone() { var g = goal(); return !!g && minsToday() >= g.min; }

  /* ---- 🔥 السلسلة: تجميد وإصلاح ---- */
  function freezeLedger() { var f = lsGet(FZ) || {}; if (f.wk !== weekStart(today())) f = { wk: weekStart(today()), n: 0, days: {} }; if (!f.days) f.days = {}; return f; }
  function freezesLeft() { var f = freezeLedger(); return Math.max(0, FREEZE_MAX - (f.n | 0)); }
  function streakInfo() {
    var o = rec(), tk = today(), sd = o.sDay || "", st = o.streak | 0;
    var alive = sd === tk || sd === addDays(tk, -1);
    var fz = freezeLedger();
    return { streak: st, sDay: sd, alive: alive, broken: !alive && st > 0, frozenToday: !!fz.days[tk], best: o.best | 0 };
  }
  function useFreeze() {
    var s = streakInfo(); if (!s.broken || s.frozenToday || freezesLeft() <= 0) return false;
    var o = rec(); o.sDay = addDays(today(), -1); putRec(o);
    var f = freezeLedger(); f.n = (f.n | 0) + 1; f.days[today()] = Date.now(); lsSet(FZ, f);
    mirror({ streakFreeze: f.n });
    toast("🧊 جمّدنا سلسلتك " + s.streak + " يوم — ضلّك " + freezesLeft() + " تجميد هالأسبوع");
    render(); return true;
  }
  function repairPending() { var r = lsGet(RP); return r && r.d === today() ? r : null; }
  function startRepair() {
    var s = streakInfo(); if (!s.broken) return;
    lsSet(RP, { d: today(), from: s.streak });
    w.location.href = "quiz.html?t=review&n=" + REPAIR_N + "&repair=1";
  }
  function finishRepair(score, total) {
    var r = repairPending(); if (!r) return false;
    if ((total | 0) < REPAIR_N || (score | 0) < REPAIR_PASS) { toast("🔁 خلّصت " + (score | 0) + "/" + (total | 0) + " — بدّك " + REPAIR_PASS + " صح من " + REPAIR_N + " لترجّع سلسلتك"); return false; }
    var o = rec(); o.sDay = addDays(today(), -1); o.streak = Math.max(o.streak | 0, r.from | 0); putRec(o);
    try { w.localStorage.removeItem(RP); } catch (e) {}
    toast("🔥 رجعت سلسلتك " + o.streak + " يوم! كمّل اليوم لتصير " + ((o.streak | 0) + 1) + " 🔥");
    render(); return true;
  }

  /* ---- 🔔 مفتاح إشعار «سلسلتك بخطر» ---- */
  function streakPushOn() { var o = lsGet(SP); return o && typeof o.on === "boolean" ? o.on : true; }
  function fbA() { var A = w.NursinFB; return A && A.user && A.fs && A.db ? A : null; }
  function mirror(extra) {
    var A = fbA(); if (!A) return;
    try { A.fs.setDoc(A.fs.doc(A.db, "users", A.user.uid), extra, { merge: true }).catch(function () {}); } catch (e) {}
  }
  function setStreakPush(on) {
    lsSet(SP, { on: !!on, at: Date.now() });
    mirror({ streakPush: !!on });
    if (on && w.NursinGoals && w.NursinGoals.pushOn && !w.NursinGoals.pushOn() && w.NursinGoals.toggle) { try { w.NursinGoals.toggle(); } catch (e) {} }
    render();
  }
  var syncUid = "";
  function syncPush() {
    var A = fbA(); if (!A || syncUid === A.user.uid) return; syncUid = A.user.uid;
    try {
      A.fs.getDoc(A.fs.doc(A.db, "users", A.user.uid)).then(function (s) {
        if (s.exists() && typeof s.data().streakPush === "boolean") { lsSet(SP, { on: s.data().streakPush }); render(); }
      }, function () {});
    } catch (e) {}
  }

  /* ---- 📊 التقرير الأسبوعي المختصر ---- */
  function weekReport() {
    var due = 0, topics = [], top = "", topN = 0;
    try { if (w.NursinSRS && w.NursinSRS.count) due = w.NursinSRS.count() | 0; } catch (e) {}
    try { if (w.Weak && w.Weak.topics) topics = (w.Weak.topics() || []).slice(0, 3); } catch (e) {}
    try {
      if (w.NursinRec && w.NursinRec.week) {
        var wk = w.NursinRec.week(Date.now());
        if (wk && wk.n) { top = wk.top || ""; topN = wk.topN | 0; }
      }
    } catch (e) {}
    var topLabel = top && w.NursinRec && w.NursinRec.label ? ((w.NursinRec.icon ? w.NursinRec.icon(top) + " " : "") + w.NursinRec.label(top)) : "";
    return { due: due, topics: topics, top: top, topN: topN, topLabel: topLabel, mins: weekMins() };
  }
  function reportHtml(R) {
    var t = R.topics.map(function (x) { return esc(TOPIC[x.t] || x.t || "مواضيع") + (x.miss ? " (" + (x.miss | 0) + " غلطة)" : ""); }).join(" · ");
    return '<div class="egrep"><b>📊 تقرير هالأسبوع</b><ul>' +
      '<li>🔁 مراجعات مستحقة اليوم: <b>' + R.due + '</b></li>' +
      '<li>🎯 أضعف مواضيعك: ' + (t || "ما في بعد — حلّ كويز") + '</li>' +
      '<li>🧠 أكثر سبب أخطاء: ' + (R.topN ? esc(R.topLabel) + " (" + R.topN + ")" : "ما في بعد") + '</li>' +
      '<li>⏱️ وقت الدراسة هالأسبوع: <b>' + R.mins + ' دقيقة</b></li></ul></div>';
  }

  /* ---- 🎨 الكرت ---- */
  function css() {
    if (d.getElementById("egcss")) return;
    var st = d.createElement("style"); st.id = "egcss";
    st.textContent = ".egcard{margin-top:14px}.egcard h2{margin:0 0 8px}.egrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}.egbtn{border:1.5px solid rgba(15,118,110,.4);background:rgba(15,118,110,.08);color:inherit;border-radius:12px;padding:8px 12px;font:inherit;font-weight:800;cursor:pointer}.egbtn.on{background:#0f766e;color:#fff;border-color:#0f766e}.egbar{height:9px;border-radius:9px;background:rgba(127,127,127,.22);overflow:hidden;flex:1;min-width:120px}.egbar i{display:block;height:100%;background:linear-gradient(90deg,#0f766e,#f59e0b)}.egsw{display:inline-flex;gap:8px;align-items:center;cursor:pointer;font:inherit;border:0;background:none;color:inherit;padding:0}.egsw i{width:42px;height:24px;border-radius:24px;background:rgba(127,127,127,.35);position:relative;transition:.15s}.egsw i::after{content:\"\";position:absolute;top:3px;inset-inline-start:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:.15s}.egsw[aria-checked=\"true\"] i{background:#0f766e}.egsw[aria-checked=\"true\"] i::after{inset-inline-start:21px}.egrep ul{margin:6px 0;padding-inline-start:20px;line-height:1.9;font-size:14px}.egm{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px}.egm .egcard{max-width:460px;width:100%;background:var(--card,#fff);color:var(--txt,#111);border-radius:18px;padding:16px;max-height:88vh;overflow:auto;box-shadow:0 18px 50px rgba(0,0,0,.35)}html[data-theme=\"night\"] .egm .egcard{background:#13201f;color:#e8efee}";
    (d.head || d.documentElement).appendChild(st);
  }
  function cardHtml() {
    var g = goal(), tk = today(), m = minsToday(), pct = g ? Math.min(100, Math.round(m / g.min * 100)) : 0, s = streakInfo();
    var h = '<h2>🎯 هدفك اليومي</h2>';
    if (!g) {
      h += '<p class="small">اختار هدف يومي واضغط «التزم ✓» — بسيطة وبتفرق.</p>';
      h += '<div class="egrow">' + [5, 10, 15].map(function (n) { return '<button type="button" class="egbtn" data-egset="' + n + '">' + n + ' دقيقة</button>'; }).join("") + '</div>';
    } else {
      h += '<div class="egrow"><span><b>' + m + ' / ' + g.min + ' دقيقة</b> ' + (m >= g.min ? "✅ خلّصت هدفك اليوم!" : "باقي " + (g.min - m) + " د") + '</span><span class="egbar" aria-hidden="true"><i style="width:' + Math.max(3, pct) + '%"></i></span></div>';
      h += '<div class="egrow"><small>التزمت: ' + g.min + ' دقيقة كل يوم.</small> ' + [5, 10, 15].map(function (n) { return '<button type="button" class="egbtn' + (n === g.min ? " on" : "") + '" data-egset="' + n + '">' + n + '</button>'; }).join("") + '</div>';
    }
    h += '<div class="egrow"><b>🔥 سلسلتك</b>';
    if (s.broken) {
      if (s.frozenToday) h += '<span>🧊 سلسلتك ' + s.streak + ' يوم محمية اليوم — ادرس اليوم لتكمل!</span>';
      else {
        h += '<span>⚠️ انقطعت سلسلتك ' + s.streak + ' يوم.</span></div><div class="egrow">' +
          (freezesLeft() > 0 ? '<button type="button" class="egbtn" data-egfreeze>🧊 جمّدها (ضلّك ' + freezesLeft() + ' هالأسبوع)</button>' : '<small>🧊 خلص التجميد هالأسبوع (٢/٢)</small>') +
          '<button type="button" class="egbtn" data-egrepair>🔁 رجّعها بمراجعة ' + REPAIR_N + ' أسئلة</button>';
      }
    } else if (s.streak > 0) {
      h += '<span>' + (s.sDay === tk ? "أحسنت! سلسلتك " + s.streak + " يوم ✨" : "سلسلتك " + s.streak + " يوم — ادرس اليوم لتبقى 🔥") + '</span>';
    } else h += '<span>ابدأ سلسلتك اليوم: أي كويز أو قراءة بتحسب 🔥</span>';
    h += '</div>';
    h += '<div class="egrow"><button type="button" class="egsw" role="switch" aria-checked="' + streakPushOn() + '" data-egsp><i aria-hidden="true"></i><span>🔔 إشعار «سلسلتك بخطر» مساءً إذا ما خلّصت هدفك</span></button></div>';
    h += '<p class="small">' + (fbA() ? "الإشعار بيوصل مع إشعارات الأستاذ عثمان (Web Push)." : "سجّل دخول وشغّل إشعارات الأستاذ عثمان ليوصل الإشعار.") + '</p>';
    h += reportHtml(weekReport());
    return h;
  }
  function render() {
    var el = d.getElementById("engbox"); if (!el) return;
    css(); el.className = "qcard egcard"; el.innerHTML = cardHtml();
  }
  function mount() {
    css();
    if (d.getElementById("engbox")) { render(); return; }
    var host = null, after = null;
    if (d.getElementById("pv-level")) { host = d.getElementById("pv-level"); after = d.getElementById("lvapp"); }
    else if (d.getElementById("study")) { after = d.getElementById("study"); host = after.parentNode; }
    else if (d.querySelector && d.querySelector("main")) { host = d.querySelector("main"); after = null; }
    if (!host) return;
    var sec = d.createElement("section"); sec.id = "engbox"; sec.className = "qcard egcard"; sec.setAttribute("aria-live", "polite");
    if (after && after.parentNode === host && after.nextSibling) host.insertBefore(sec, after.nextSibling); else host.appendChild(sec);
    render();
  }

  /* ---- نافذة أول كويز ---- */
  function openModal() {
    if (d.getElementById("egmodal")) return;
    css();
    var w0 = d.createElement("div"); w0.id = "egmodal"; w0.className = "egm"; w0.setAttribute("role", "dialog"); w0.setAttribute("aria-modal", "true");
    w0.innerHTML = '<div class="egcard"><h2>👏 خلّصت أول كويز! بدك التزم بهدف يومي بسيط؟</h2><p class="small">اختار 5 أو 10 أو 15 دقيقة كل يوم — وبتشوف تقدّمك وسلسلتك هون.</p>' +
      '<div class="egrow">' + [5, 10, 15].map(function (n) { return '<button type="button" class="egbtn" data-egpick="' + n + '">' + n + ' دقيقة</button>'; }).join("") + '</div>' +
      '<div class="egrow"><button type="button" class="egbtn on" data-egcommit disabled>✓ التزم بالهدف</button><button type="button" class="egbtn" data-eglater>بعدين</button></div>' +
      '<div id="egrep2" hidden></div></div>';
    d.body.appendChild(w0);
    var picked = 0;
    w0.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-egpick],[data-egcommit],[data-eglater]") : null; if (!b) return;
      if (b.hasAttribute("data-eglater")) { lsSet(ASK, today()); w0.parentNode.removeChild(w0); return; }
      if (b.hasAttribute("data-egpick")) {
        picked = +b.getAttribute("data-egpick"); var all = w0.querySelectorAll("[data-egpick]");
        for (var i = 0; i < all.length; i++) all[i].classList.toggle("on", all[i] === b);
        var cb = w0.querySelector("[data-egcommit]"); if (cb) cb.disabled = false;
        return;
      }
      if (b.hasAttribute("data-egcommit")) {
        if (!picked) return;
        setGoal(picked);
        w0.innerHTML = '<div class="egcard"><h2>✅ تم! التزمت ' + picked + ' دقيقة كل يوم</h2><p class="small">بعد كل جلسة دراستك رح ينحسب الوقت، وإذا ما خلّصت هدفك بنذكّرك مساءً (إذا شغّلت الإشعار).</p>' + reportHtml(weekReport()) + '<div class="egrow"><button type="button" class="egbtn on" data-eglater>تمام</button></div></div>';
      }
    });
  }
  function onQuizDone(e) {
    logToday();
    var det = (e && e.detail) || {};
    var qs = w.location && w.location.search ? w.location.search : "";
    if (repairPending() && (/[?&]repair=1/.test(qs) || (det.total | 0) >= REPAIR_N)) { finishRepair(det.score, det.total); render(); return; }
    if (!goal()) {
      var asked = lsGet(ASK);
      if (asked !== today()) { lsSet(ASK, today()); setTimeout(openModal, 700); return; }
    }
    render();
  }

  if (d && d.addEventListener) {
    d.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target : null; if (!t) return;
      var el = t.closest("[data-egset],[data-egfreeze],[data-egrepair],[data-egsp]"); if (!el) return;
      if (el.hasAttribute("data-egset")) { setGoal(+el.getAttribute("data-egset")); return; }
      if (el.hasAttribute("data-egfreeze")) { useFreeze(); return; }
      if (el.hasAttribute("data-egrepair")) { startRepair(); return; }
      if (el.hasAttribute("data-egsp")) { setStreakPush(!streakPushOn()); return; }
    });
    d.addEventListener("nursin:quiz-done", onQuizDone);
    d.addEventListener("nursin:study", function () { logToday(); render(); });
    d.addEventListener("nursin:srs", render);
    ["nursin:auth", "nursin:gate", "nursin:me", "nursin:gpush"].forEach(function (ev) { d.addEventListener(ev, function () { syncPush(); render(); }); });
    d.addEventListener("visibilitychange", function () { if (d.visibilityState === "hidden" || !d.hidden) { logToday(); if (!d.hidden) { render(); mount(); } } });
  }
  function boot() {
    var pg = (w.location && w.location.pathname) || "";
    if (/quiz\.html$/.test(pg) && /[?&]repair=1/.test(w.location.search || "")) {
      if (!repairPending()) { var s = streakInfo(); if (s.broken) lsSet(RP, { d: today(), from: s.streak }); }
    }
    logToday(); syncPush(); mount();
  }
  w.NursinEngage = { goal: goal, setGoal: setGoal, minsToday: minsToday, streakInfo: streakInfo, freezesLeft: freezesLeft, useFreeze: useFreeze, finishRepair: finishRepair, streakPushOn: streakPushOn, setStreakPush: setStreakPush, weekReport: weekReport, reportHtml: reportHtml, render: render, openModal: openModal, FREEZE_MAX: FREEZE_MAX };
  if (d && d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else if (d) setTimeout(boot, 0);
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : null);
