/* 🎯 «اختبر مستواك» (Abdullah, Dec 22 2026): a short Duolingo-style placement test - about 20
   random questions from the site's own quiz bank, spread over every subject, no timer, no pressure.
   At the end it shows your level per subject (stored in nursin_level_v1) and links each one to
   its lesson page, so you know where you stand and where to go next. */
(function (w, d) {
  "use strict";
  var K = "nursin_level_v1", root = d.getElementById("lvapp");
  if (!root) return;
  var EMO = { cardio: "🫀", neuro: "🧠", pharma: "💊", rea: "🚑", endo: "🦋", hemato: "🩸", medsurg: "🏥", comm: "🏘️", community: "🏘️", geri: "👴", prev: "🛡️", preventive: "🛡️", law: "⚖️", mgmt: "🗂️", quality: "✅", henderson: "📋" };
  var PER_SUB = 2, MAX_Q = 20, MAX_SUB = 10;
  var set = [], idx = 0, res = {}, sel = -1;

  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function saved() { try { var o = JSON.parse(w.localStorage.getItem(K) || "null"); return o && o.subj ? o : null; } catch (e) { return null; } }
  function save(o) { try { w.localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function day(at) { try { return new Date(at).toLocaleDateString(FR() ? "fr" : "ar-LB"); } catch (e) { return ""; } }
  function subjInfo(k) {
    var S = (w.NLESSONS && w.NLESSONS.subjects) || {}, s = S[k] || {};
    return { k: k, name: s.ar || k, page: s.page || (k + ".html"), e: s.e || EMO[k] || "📘" };
  }
  function css() {
    if (d.getElementById("lvcss")) return;
    var s = d.createElement("style"); s.id = "lvcss";
    s.textContent =
      ".lvl-wrap{max-width:640px;margin:0 auto}" +
      ".lvl-card{background:#fff;border:1px solid rgba(15,118,110,.16);border-radius:20px;padding:16px 15px;box-shadow:0 14px 30px -26px rgba(15,23,42,.5)}" +
      ".lvl-icon{font-size:40px;text-align:center;line-height:1.2;margin:2px 0 8px}" +
      ".lvl-card h2{margin:0 0 6px;font-size:19px;text-align:center}" +
      ".lvl-card .small{color:#64748b;font-size:12.5px;line-height:1.7;text-align:center;margin:0 4px 12px}" +
      ".lvl-btn{display:block;width:100%;border:0;border-radius:15px;padding:13px;font-family:inherit;font-weight:800;font-size:14.5px;color:#fff;background:linear-gradient(150deg,#0f766e,#115e59);cursor:pointer;margin-top:10px}" +
      ".lvl-btn:disabled{opacity:.45}" +
      ".lvl-btn2{display:block;width:100%;border:1px solid rgba(15,118,110,.2);border-radius:15px;padding:11px;font-family:inherit;font-weight:800;font-size:13px;color:#0f766e;background:#fff;cursor:pointer;margin-top:8px}" +
      ".lvl-top{display:flex;align-items:center;gap:9px;margin-bottom:12px}" +
      ".lvl-bar{flex:1;height:8px;border-radius:99px;background:#e2f0ed;overflow:hidden}" +
      ".lvl-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#14b8a6,#0f766e);transition:width .25s}" +
      ".lvl-top span{flex:none;font-size:11px;font-weight:800;color:#0f766e}" +
      ".lvl-q{font-size:15px;font-weight:700;line-height:1.8;margin:0 0 12px}" +
      ".lvl-opts{display:flex;flex-direction:column;gap:8px}" +
      ".lvl-opt{width:100%;text-align:start;font-family:inherit;font-size:13.5px;font-weight:600;line-height:1.6;color:#0f172a;background:#f8fdfb;border:1.5px solid rgba(15,118,110,.18);border-radius:13px;padding:10px 12px;cursor:pointer}" +
      ".lvl-opt.on{border-color:#0f766e;background:#dcf5ef;box-shadow:0 0 0 2px rgba(15,118,110,.18)}" +
      ".lvl-big{display:flex;align-items:center;gap:13px;margin:2px 0 14px}" +
      ".lvl-ring{flex:none;width:66px;height:66px;border-radius:50%;display:grid;place-items:center;position:relative;background:conic-gradient(#0f766e 0 0%,#e2f0ed 0 100%)}" +
      ".lvl-ring::before{content:'';position:absolute;inset:8px;background:#fff;border-radius:50%}" +
      ".lvl-ring b{position:relative;font-size:14px;color:#0f766e}" +
      ".lvl-tx b{display:block;font-size:16px}" +
      ".lvl-tx small{display:block;color:#64748b;font-size:11.5px;font-weight:600}" +
      ".lvl-row{display:flex;align-items:center;gap:9px;background:#fff;border:1px solid rgba(15,118,110,.14);border-radius:13px;padding:8px 10px;margin-top:8px;text-decoration:none;color:#0f172a}" +
      ".lvl-row .lvl-e{font-size:18px;flex:none}" +
      ".lvl-row .lvl-n{font-size:12px;font-weight:800;width:92px;flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".lvl-row .lvl-b{flex:1;height:7px;border-radius:99px;background:#e2f0ed;overflow:hidden}" +
      ".lvl-row .lvl-b i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#14b8a6,#0f766e)}" +
      ".lvl-row .lvl-v{font-size:11px;font-weight:800;color:#115e59;width:36px;text-align:end;flex:none}" +
      ".lvl-row .lvl-a{color:#0f766e;font-weight:800;font-size:13px;flex:none}" +
      ".lvl-note{margin-top:12px;font-size:11px;color:#64748b;line-height:1.7}" +
      ".lvl-cal{margin-top:12px}" +
      ".lvl-cal h3{margin:0 0 6px;font-size:14px}" +
      ".lvl-cbig{display:flex;align-items:baseline;gap:8px;margin:2px 0 6px;font-size:12.5px;color:#334155}" +
      ".lvl-cbig b{font-size:24px;color:#0f766e}" +
      ".lvl-cal a.lvl-btn2{text-decoration:none;text-align:center}";
    (d.head || d.documentElement).appendChild(s);
  }

  function bank() {
    var Q = w.QUIZ || [], G = w.QGROUPS || {}, bySub = {};
    Q.forEach(function (q) {
      if (!q || !q.q || !q.o || Array.isArray(q.a)) return;
      for (var i = 0; i < q.o.length; i++) if (typeof q.o[i] !== "string") return;
      for (var k in G) if (G[k].indexOf(q.t) >= 0) { (bySub[k] = bySub[k] || []).push(q); return; }
    });
    return bySub;
  }
  function buildSet() {
    var bySub = bank(), subs = Object.keys(bySub).filter(function (k) { return bySub[k].length >= 2; });
    shuffle(subs);
    var out = [];
    subs.slice(0, MAX_SUB).forEach(function (k) {
      shuffle(bySub[k].slice()).slice(0, PER_SUB).forEach(function (q) { out.push({ s: k, q: q }); });
    });
    return shuffle(out).slice(0, MAX_Q);
  }

  function calCard() {
    var R = w.NursinRec;
    if (!R || !R.stats) return "";
    var st = R.stats(), h = '<div class="lvl-card lvl-cal">';
    h += '<h3>' + esc(T("🎯 دقة معايرة الثقة", "🎯 Calibration de la confiance")) + '</h3>';
    if (st.errPct == null) {
      h += '<p class="small" style="text-align:start;margin:0">' + esc(T("جاوب أسئلة الكويز وحدّد «متأكد / مش متأكد» تا نحسبلك دقة معايرة الثقة.", "Réponds aux questions du quiz avec « sûr / pas sûr » pour calculer ta calibration.")) + '</p>';
    } else {
      h += '<p class="lvl-cbig"><b>' + st.errPct + '%</b><span>' + esc(T("نسبة الأخطاء لما كنت متأكد", "d'erreurs quand tu étais sûr")) + '</span></p>';
      h += '<p class="small" style="text-align:start;margin:0">' + esc(
        T("من " + st.sure.n + " جواب متأكد (" + st.sure.b + " غلط)", "Sur " + st.sure.n + " réponses sûres (" + st.sure.b + " fausses)") +
        (st.unsureErrPct != null ? " · " + T("مش متأكد: " + st.unsureErrPct + "%", "peu sûr : " + st.unsureErrPct + " %") : "") +
        (st.avgMs != null ? " · " + T("متوسط الزمن " + Math.round(st.avgMs / 1000) + " ث", "temps moyen " + Math.round(st.avgMs / 1000) + " s") : "")
      ) + '</p>';
      if (st.sure.n >= 5 && st.errPct >= 15) h += '<p class="small" style="text-align:start;margin:4px 0 0;color:#b45309">' + esc(T("⚠️ وقتك متأكد كتير بتغلط — راجع السؤال قبل ما تختار.", "⚠️ Tu te dis sûr mais tu te trompes souvent — vérifie avant de choisir.")) + '</p>';
      if (st.errIds && st.errIds.length) h += '<a class="lvl-btn2" href="quiz.html?t=conferr">' + esc(T("🎯 درّب على أخطاء الثقة (" + st.errIds.length + ")", "🎯 Entraîne-toi sur les erreurs de confiance (" + st.errIds.length + ")")) + '</a>';
    }
    var wk = st.week || { n: 0 };
    h += '<h3 style="margin-top:14px">' + esc(T("🧠 أكثر سبب لأخطائك هالأسبوع", "🧠 Top raison de tes erreurs cette semaine")) + '</h3>';
    if (!wk.n || !wk.top) h += '<p class="small" style="text-align:start;margin:0">' + esc(T("ما في أخطاء مسجّلة هالأسبوع. لما تغلط اختار سبب الغلط وشوف هالبطاقة.", "Aucune erreur cette semaine. Choisis une raison après une erreur.")) + '</p>';
    else h += '<p class="lvl-cbig"><span>' + R.icon(wk.top) + '</span><b style="font-size:15px">' + esc(R.label(wk.top)) + '</b><span>' + wk.topN + '/' + wk.n + ' (' + wk.pct + '%)</span></p>';
    return h + '</div>';
  }

  function intro() {
    css();
    var s = saved();
    root.innerHTML = '<div class="lvl-wrap"><div class="lvl-card">' +
      '<div class="lvl-icon">🎯</div>' +
      '<h2>' + esc(T("اعرف وين مستواك بكل مادة", "Où en es-tu dans chaque matière ?")) + '</h2>' +
      '<p class="small">' + esc(T("حوالي ٢٠ سؤال موزعين عالمواد، بلا وقت وبلا ضغط. بالآخر بتشوف مستواك بكل مادة وبتقدر تروح عالدرس يلي بدك ياه.", "Environ 20 questions réparties sur toutes les matières, sans chrono. À la fin tu vois ton niveau par matière et tu peux ouvrir la leçon que tu veux.")) + '</p>' +
      (s ? '<p class="small">' + esc(T("آخر اختبار: " + day(s.at) + " · النتيجة " + (s.overall || 0) + "%", "Dernier test : " + day(s.at) + " · Résultat " + (s.overall || 0) + " %")) + '</p>' : '') +
      '<button type="button" class="lvl-btn" id="lvstart">' + esc(s ? T("🔁 عيد الاختبار", "🔁 Refaire le test") : T("🚀 بلّش الاختبار", "🚀 Commencer le test")) + '</button>' +
      (s ? '<button type="button" class="lvl-btn2" id="lvshow">' + esc(T("شوف نتيجتي السابقة", "Voir mon dernier résultat")) + '</button>' : '') +
      '</div>' + calCard() + '</div>';
    d.getElementById("lvstart").onclick = function () { set = buildSet(); idx = 0; res = {}; sel = -1; if (!set.length) { root.innerHTML = '<div class="lvl-wrap"><div class="lvl-card"><p class="small">' + esc(T("بنك الأسئلة لسا ما وصل.", "La banque de questions n'est pas encore là.")) + '</p></div></div>'; return; } question(); };
    var sh = d.getElementById("lvshow"); if (sh) sh.onclick = function () { showResults(s); };
  }

  function question() {
    css();
    var it = set[idx], q = it.q, info = subjInfo(it.s);
    sel = -1;
    root.innerHTML = '<div class="lvl-wrap"><div class="lvl-card lvl-quiz">' +
      '<div class="lvl-top"><div class="lvl-bar"><i style="width:' + Math.round(100 * idx / set.length) + '%"></i></div><span>' + esc(T("سؤال " + (idx + 1) + " من " + set.length, "Question " + (idx + 1) + " / " + set.length)) + '</span></div>' +
      '<p class="small" style="text-align:start;margin:0 0 6px">' + esc(info.e + " " + info.name) + '</p>' +
      '<p class="lvl-q">' + esc(q.q) + '</p>' +
      '<div class="lvl-opts">' + q.o.map(function (o, k) { return '<button type="button" class="lvl-opt" data-k="' + k + '">' + esc(o) + '</button>'; }).join("") + '</div>' +
      '<button type="button" class="lvl-btn" id="lvnext" disabled>' + esc(T("تحقق ←", "Vérifier ←")) + '</button>' +
      '</div></div>';
    var opts = root.querySelectorAll(".lvl-opt");
    [].forEach.call(opts, function (b) {
      b.onclick = function () {
        sel = +b.getAttribute("data-k");
        [].forEach.call(opts, function (x) { x.className = "lvl-opt" + (x === b ? " on" : ""); });
        d.getElementById("lvnext").disabled = false;
      };
    });
    d.getElementById("lvnext").onclick = function () {
      if (sel < 0) return;
      var btn = this; btn.disabled = true;
      var e = res[it.s] = res[it.s] || { r: 0, t: 0 }, done = function (r) {
        e.t++; if (r && r.right) e.r++;
        idx++;
        if (idx < set.length) question(); else finish();
      };
      var N = w.Nursin;
      if (q.a != null || !N || typeof N.grade !== "function") return done({ right: sel === q.a });
      N.grade(q, sel).then(done, function () { btn.disabled = false; });
    };
  }

  function finish() {
    var r = 0, t = 0;
    Object.keys(res).forEach(function (k) { r += res[k].r; t += res[k].t; });
    var o = { at: Date.now(), subj: res, overall: t ? Math.round(100 * r / t) : 0 };
    save(o);
    showResults(o);
  }

  function showResults(o) {
    css();
    if (!o) o = saved();
    if (!o) return intro();
    var keys = Object.keys(o.subj || {});
    var overall = o.overall || 0;
    var label = overall >= 75 ? T("متقدّم", "Avancé") : overall >= 45 ? T("متوسط", "Intermédiaire") : T("مبتدئ", "Débutant");
    var rows = keys.map(function (k) {
      var s = o.subj[k], pct = s.t ? Math.round(100 * s.r / s.t) : 0, inf = subjInfo(k);
      return '<a class="lvl-row" href="' + esc(inf.page) + '"><span class="lvl-e">' + inf.e + '</span><span class="lvl-n">' + esc(inf.name) + '</span>' +
        '<span class="lvl-b"><i style="width:' + pct + '%"></i></span><span class="lvl-v">' + pct + '%</span><span class="lvl-a">‹</span></a>';
    }).join("");
    root.innerHTML = '<div class="lvl-wrap"><div class="lvl-card">' +
      '<h2>' + esc(T("🎯 مستواك", "🎯 Ton niveau")) + '</h2>' +
      '<div class="lvl-big"><div class="lvl-ring" style="background:conic-gradient(#0f766e 0 ' + overall + '%,#e2f0ed ' + overall + '% 100%)"><b>' + overall + '%</b></div>' +
      '<div class="lvl-tx"><b>' + esc(T("مستواك: " + label, "Niveau : " + label)) + '</b><small>' + esc(T("آخر اختبار " + day(o.at) + " · اضغط ع مادة لتفتح دروسها", "Test du " + day(o.at) + " · touche une matière pour ses leçons")) + '</small></div></div>' +
      rows +
      '<button type="button" class="lvl-btn" id="lvstart">' + esc(T("🔁 عيد الاختبار", "🔁 Refaire le test")) + '</button>' +
      '<p class="lvl-note">' + esc(T("الأسئلة عشوائية من بنك الموقع بكل المواد، وكل مرة بتعيد فيها بتطلع أسئلة غيرها. النسبة بتخبرك وين إنت قوي ووين بدك تراجع.", "Questions tirées au hasard de la banque du site. Le pourcentage montre où tu es fort et où réviser.")) + '</p>' +
      '</div>' + calCard() + '</div>';
    d.getElementById("lvstart").onclick = function () { set = buildSet(); idx = 0; res = {}; sel = -1; if (set.length) question(); };
  }

  (function boot() {
    css();
    var s = saved();
    if (s) showResults(s); else intro();
  })();
})(window, document);
