/* 📞 «سجل المكالمات» (Abdullah, Dec 22 2026): the last calls with Laila (nursin_calls_v1, kept by
   assets/call.js), each with its AI summary when it arrived, plus the full transcript. Read-only. */
(function (w, d) {
  "use strict";
  var root = d.getElementById("callsapp");
  if (!root) return;
  var K = "nursin_calls_v1";
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function css() {
    if (d.getElementById("cvcss")) return;
    var s = d.createElement("style"); s.id = "cvcss";
    s.textContent =
      ".cvw{max-width:700px;margin:0 auto;display:flex;flex-direction:column;gap:10px}" +
      ".cvcard{background:#fff;border:1px solid rgba(15,118,110,.16);border-radius:18px;padding:12px 13px;box-shadow:0 12px 26px -24px rgba(15,23,42,.5)}" +
      ".cvh{display:flex;align-items:center;gap:8px;flex-wrap:wrap}" +
      ".cvh b{font-size:13.5px}" +
      ".cvmeta{margin-inline-start:auto;font-size:10.5px;font-weight:800;color:#115e59;background:#dcf5ef;border-radius:999px;padding:2px 9px;white-space:nowrap}" +
      ".cvsum{margin:8px 0 0;font-size:12.5px;line-height:1.8;white-space:pre-line;color:#0f172a;background:#f8fdfb;border:1px dashed rgba(15,118,110,.25);border-radius:12px;padding:9px 11px}" +
      ".cvsum.none{color:#64748b;font-weight:600}" +
      ".cvtr{margin-top:8px}" +
      ".cvtr summary{cursor:pointer;font-size:11.5px;font-weight:800;color:#0f766e}" +
      ".cvtr p{font-size:12px;line-height:1.7;margin:6px 0 0;padding:6px 9px;border-radius:10px}" +
      ".cvtr p.cv-me{background:#fefce8}" +
      ".cvtr p.cv-nu{background:#f0fdfa}";
    (d.head || d.documentElement).appendChild(s);
  }
  function draw() {
    css();
    var list = [];
    try { list = JSON.parse(w.localStorage.getItem(K) || "[]") || []; } catch (e) {}
    if (!list.length) {
      root.innerHTML = '<div class="cvw"><div class="cvcard" style="text-align:center">' +
        '<p style="font-size:36px;margin:4px 0">📞</p>' +
        '<p><b>' + esc(T("ما في مكالمات محفوظة بعد", "Aucun appel enregistré")) + '</b></p>' +
        '<p class="small">' + esc(T("كل ما تحكي مع ليلى، بتنحفظ آخر ٥ مكالمات هون مع الملخص والنص الكامل.", "Tes 5 derniers appels avec Laila, avec résumé et transcription.")) + '</p>' +
        '<p><a class="btn pri" href="index.html">' + esc(T("اتصل فيها من الرئيسية", "Appeler depuis l'accueil")) + '</a></p>' +
        '</div></div>';
      return;
    }
    root.innerHTML = '<div class="cvw">' + list.map(function (c) {
      var dt = new Date(c.at || Date.now());
      var when = dt.toLocaleDateString() + " · " + dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      var mins = Math.max(1, Math.round((c.secs || 0) / 60));
      return '<div class="cvcard">' +
        '<div class="cvh"><b>📞 ' + esc(when) + '</b><span class="cvmeta">' + esc(mins + T(" دقيقة", " min") + " · " + (c.turns || 0) + T(" سؤال", " q")) + '</span></div>' +
        (c.sum ? '<p class="cvsum">' + esc(c.sum) + '</p>' : '<p class="cvsum none">' + esc(T("الملخص لسا ما وصل لهالمكالمة.", "Pas encore de résumé pour cet appel.")) + '</p>') +
        ((c.log && c.log.length) ? '<details class="cvtr"><summary>' + esc(T("شوف النص الكامل (" + c.log.length + ")", "Voir la transcription (" + c.log.length + ")")) + '</summary>' +
          c.log.map(function (m) {
            if (!m || !m.t) return "";
            var who = m.who === "me" ? T("أنت", "Toi") : m.who === "sys" ? "⚠️" : "ليلى";
            return '<p class="' + (m.who === "me" ? "cv-me" : "cv-nu") + '"><b>' + esc(who) + ':</b> ' + esc(m.t) + '</p>';
          }).join("") + '</details>' : "") +
        '</div>';
    }).join("") + '</div>';
  }
  draw();
})(window, document);
