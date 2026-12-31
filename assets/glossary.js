/* 📖 قاموس المصطلحات French ↔ Arabic — عرض، بحث، 10 مصطلحات اليوم، والاستماع + «اكتب اللي سمعت» (ES5، iOS 12).
   تدريب محلي تعليمي بدون نقاط ولا تصحيح من السيرفر (ليست أسئلة مقيّمة). */
(function (w, d) {
  "use strict";
  var CATS = [["all", "الكل", "Tout"], ["base", "أساسيات", "Bases"], ["vitals", "العلامات الحيوية", "Constantes"], ["hygiene", "النظافة والوقاية", "Hygiène"], ["meds", "الأدوية", "Médicaments"], ["wounds", "الجراح والضمادات", "Plaies"], ["inj", "الحقن والتسريب", "Injections"], ["cardio", "القلب والإنعاش", "Cardio"], ["resp", "التنفّس", "Respiratoire"], ["dig", "الهضم والسكري", "Digestif"], ["org", "مصطلحات مهنية", "Professionnel"], ["exam", "التحاليل والصور", "Examens"]];
  var state = { q: "", cat: "all", mode: "list", dict: null };
  function G() { return w.GLOSSARY || []; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function today() { try { return w.Nursin && w.Nursin.dayKey ? w.Nursin.dayKey() : new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); } catch (e) { return new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10); } }
  function norm(s) { return String(s || "").toLowerCase().normalize ? String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim() : String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function seedOf(day) { var h = 0, i; for (i = 0; i < day.length; i++) h = ((h << 5) - h + day.charCodeAt(i)) | 0; return Math.abs(h); }
  function daily10() {
    var L = G().slice(), day = today(), s = seedOf(day), out = [], n = Math.min(10, L.length);
    for (var k = 0; k < n; k++) { s = (s * 1103515245 + 12345) & 0x7fffffff; var i = s % L.length; out.push(L[i]); L.splice(i, 1); }
    return out;
  }
  var voices = null;
  function frVoice() {
    try {
      if (!w.speechSynthesis) return null;
      if (!voices) voices = w.speechSynthesis.getVoices() || [];
      for (var i = 0; i < voices.length; i++) if (/^fr/i.test(voices[i].lang || "")) return voices[i];
    } catch (e) {}
    return null;
  }
  function speak(text, btn) {
    if (!w.speechSynthesis || !w.SpeechSynthesisUtterance) { toast("🔇 المتصفح ما بيدعم الصوت — جرّب Chrome أو Safari"); return; }
    try {
      w.speechSynthesis.cancel();
      var u = new w.SpeechSynthesisUtterance(text);
      u.lang = "fr-FR"; u.rate = 0.88; var v = frVoice(); if (v) u.voice = v;
      w.speechSynthesis.speak(u);
    } catch (e) { toast("🔇 ما قدرنا نشغّل الصوت"); }
  }
  function toast(m) { var t = d.getElementById("gltoast"); if (!t) { t = d.createElement("div"); t.id = "gltoast"; t.setAttribute("role", "status"); t.style.cssText = "position:fixed;inset-inline:16px;bottom:96px;z-index:99;background:#0f766e;color:#fff;padding:10px 14px;border-radius:12px;text-align:center;font-weight:800"; d.body.appendChild(t); } t.textContent = m; t.hidden = false; clearTimeout(toast.tm); toast.tm = setTimeout(function () { t.hidden = true; }, 2200); }
  function card(x, withDict) {
    return '<li class="glit"><span class="glt"><b dir="ltr" lang="fr">' + esc(x.f) + '</b><small>' + esc(x.a) + '</small></span>' +
      '<button type="button" class="glspk" data-glspk="' + esc(x.f) + '" aria-label="اسمع ' + esc(x.f) + '">🔊</button>' +
      (withDict ? '<button type="button" class="glwrite" data-glwrite="' + esc(x.f) + '" aria-label="اكتب اللي سمعت">✍️</button>' : '') + '</li>';
  }
  function dictHtml() {
    var D = state.dict; if (!D) return "";
    var x = D.list[D.idx % D.list.length], done = D.idx >= D.list.length, res = D.res[D.idx];
    if (done) return '<section class="qcard" id="gldict"><h2>✍️ اكتب اللي سمعت</h2><p><b>خلصت الجولة! 🎉</b> صح: ' + D.ok + ' · غلط: ' + D.bad + '</p><div class="glrow"><button type="button" class="btn pri" data-gldact="again">🔁 جرّب مرة تانية</button><button type="button" class="btn" data-gldact="close">📖 رجوع للقاموس</button></div></section>';
    var fb = "";
    if (res === "ok") fb = '<p class="glfeed ok">✅ صح! <b lang="fr">' + esc(x.f) + '</b> = ' + esc(x.a) + '</p>';
    else if (res === "bad") fb = '<p class="glfeed bad">❌ غلط — الصح: <b lang="fr">' + esc(x.f) + '</b> = ' + esc(x.a) + '</p>';
    return '<section class="qcard" id="gldict"><h2>✍️ اكتب اللي سمعت (' + (D.idx + 1) + ' / ' + D.list.length + ')</h2>' +
      '<p class="small">اسمع المصطلح الفرنسي واكتبو — تدريب محلي بدون نقاط.</p>' +
      '<div class="glrow"><button type="button" class="btn pri" data-gldact="say">🔊 اسمع</button><input type="text" id="glin" dir="ltr" lang="fr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="اكتب الكلمة الفرنسية…" value="' + (res === "bad" ? esc(D.val || "") : "") + '"' + (res ? " disabled" : "") + '>' +
      (res ? '<button type="button" class="btn" data-gldact="next">التالي ←</button>' : '<button type="button" class="btn" data-gldact="check">تحقّق ✓</button>') + '</div>' + fb +
      '<div class="glrow"><button type="button" class="btn" data-gldact="close">📖 القاموس</button></div></section>';
  }
  function listHtml() {
    var L = G(), q = norm(state.q), out = [], i;
    for (i = 0; i < L.length; i++) {
      var x = L[i]; if (state.cat !== "all" && x.c !== state.cat) continue;
      if (q && norm(x.f).indexOf(q) < 0 && norm(x.a).indexOf(q) < 0 && String(x.a).indexOf(state.q.trim()) < 0) continue;
      out.push(x);
    }
    return '<p class="small">📚 ' + out.length + ' مصطلح من أصل ' + L.length + ' — ابحث بالفرنسي أو العربي، واضغط 🔊 لتسمع اللفظ.</p><ul class="gllist">' + out.map(function (x) { return card(x, false); }).join("") + '</ul>';
  }
  function render() {
    var root = d.getElementById("glmain"); if (!root) return;
    var daily = daily10();
    var h = '<section class="qcard" id="gldaily"><h2>🗣️ 10 مصطلحات اليوم</h2><p class="small">' + esc(today()) + ' — ١٠ كلمات تحفظهم بالسمع والكتابة.</p><ul class="gllist">' + daily.map(function (x) { return card(x, true); }).join("") + '</ul><div class="glrow"><button type="button" class="btn pri" data-gldact="start">✍️ اكتب اللي سمعت</button></div></section>';
    if (state.mode === "dict") h += dictHtml();
    h += '<section class="qcard" id="gllistsec"><h2>📖 كل المصطلحات</h2><div class="glrow"><input type="search" id="glq" placeholder="ابحث: Cardio… أو القلب" aria-label="ابحث في القاموس" value="' + esc(state.q) + '"></div><div class="glchips">' + CATS.map(function (c) { return '<button type="button" class="glchip' + (state.cat === c[0] ? " on" : "") + '" data-glcat="' + c[0] + '">' + c[1] + '</button>'; }).join("") + '</div><div id="gllist">' + listHtml() + '</div></section>';
    root.innerHTML = h;
  }
  function startDict() {
    state.mode = "dict"; state.dict = { list: daily10(), idx: 0, ok: 0, bad: 0, res: {}, val: "" };
    render();
  }
  if (d && d.addEventListener) {
    d.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target : null; if (!t) return;
      var sp = t.closest("[data-glspk]"); if (sp) { speak(sp.getAttribute("data-glspk"), sp); return; }
      var wr = t.closest("[data-glwrite]"); if (wr) {
        var f = wr.getAttribute("data-glwrite"), L = G(), one = null;
        for (var i = 0; i < L.length; i++) if (L[i].f === f) { one = L[i]; break; }
        if (one) { state.mode = "dict"; state.dict = { list: [one], idx: 0, ok: 0, bad: 0, res: {}, val: "" }; render(); setTimeout(function () { speak(one.f); }, 150); }
        return;
      }
      var act = t.closest("[data-gldact]"); if (act) {
        var a = act.getAttribute("data-gldact"), D = state.dict;
        if (a === "start") { startDict(); return; }
        if (a === "close") { state.mode = "list"; state.dict = null; render(); return; }
        if (!D) return;
        if (a === "again") { startDict(); return; }
        if (a === "say") { speak(D.list[D.idx % D.list.length].f); return; }
        if (a === "check") {
          var inp = d.getElementById("glin"), v = inp ? inp.value : "", x = D.list[D.idx % D.list.length];
          D.val = v; var ok = norm(v) === norm(x.f);
          D.res[D.idx] = ok ? "ok" : "bad"; if (ok) D.ok++; else D.bad++;
          render(); return;
        }
        if (a === "next") { D.idx++; D.val = ""; render(); return; }
        return;
      }
      var ch = t.closest("[data-glcat]"); if (ch) { state.cat = ch.getAttribute("data-glcat"); render(); return; }
    });
    d.addEventListener("input", function (e) {
      if (e.target && e.target.id === "glq") { state.q = e.target.value; var box = d.getElementById("gllist"); if (box) box.innerHTML = listHtml(); }
    });
    if (w.speechSynthesis && w.speechSynthesis.onvoiceschanged !== undefined) { try { w.speechSynthesis.onvoiceschanged = function () { voices = w.speechSynthesis.getVoices() || []; }; } catch (e) {} }
  }
  w.NursinGlossary = { daily10: daily10, list: G, norm: norm, normAll: norm };
  function boot() { render(); }
  if (d && d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else if (d) setTimeout(boot, 0);
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : null);
