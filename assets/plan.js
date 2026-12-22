/* 👨‍🏫 «خطة عثمان» page (Abdullah, Dec 22 2026): the daily plan that used to fill the home footer
   now lives on its own tidy page (assets/planner.js draws it), and the home keeps a one-line link.
   Pro-gated like on the home; redraws itself when the plan or the Pro status changes. */
(function (w, d) {
  "use strict";
  var root = d.getElementById("planapp");
  if (!root) return;
  function T(ar, fr) { return (w.Lang && w.Lang.fr) ? fr : ar; }
  function draw() {
    if (!root) return;
    if (w.NursinPro && w.NursinPro.canUse && !w.NursinPro.canUse()) {
      root.innerHTML = '<div class="qcard" style="text-align:center"><p style="font-size:38px;margin:0">🔒</p>' +
        '<p><b>' + T("خطة عثمان اليومية لمشتركي Pro", "Le plan d'Osman est réservé aux abonnés Pro") + '</b></p>' +
        '<p class="small">' + T("بتوزّع كل الدروس عالمواد، مفرّقة عالنهار، وبتتصعّد لحالها إذا قصّرت.", "Toutes les leçons réparties sur la journée, qui s'adaptent à ton rythme.") + '</p>' +
        '<button type="button" class="btn pri" id="planpro">' + T("شوف خطة Pro", "Voir le plan Pro") + '</button></div>';
      var b = d.getElementById("planpro");
      if (b) b.onclick = function () { try { w.NursinPro.open(T("خطة عثمان اليومية", "Plan d'Osman")); } catch (e) {} };
      return;
    }
    var P = w.NursinPlanner;
    if (!P || !P.homeHtml) { root.innerHTML = '<p class="small">…</p>'; return; }
    root.innerHTML = P.homeHtml();
  }
  draw();
  ["nursin:planner", "nursin:pro", "nursin:sync", "nursin:ret", "nursin:srs", "nursin:me"].forEach(function (ev) { d.addEventListener(ev, draw); });
})(window, document);
