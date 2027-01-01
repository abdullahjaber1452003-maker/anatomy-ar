(function (w, d) {
  "use strict";
  if (w.NPodSleep) return;

  var t = 0, iv = 0, endAt = 0, curMins = 0, doneMsg = "";

  function stopAll() {
    try {
      if (w.NursinPodcast && typeof w.NursinPodcast.stop === "function") {
        w.NursinPodcast.stop();
      }
    } catch (e) {}
    try { if (w.speechSynthesis && w.speechSynthesis.cancel) w.speechSynthesis.cancel(); } catch (e2) {}
    var aud = d.getElementsByTagName("audio");
    for (var i = 0; i < aud.length; i++) {
      try { aud[i].pause(); } catch (e3) {}
    }
    try {
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused";
    } catch (e4) {}
  }

  function fmt(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function updateCd() {
    var cd = d.getElementById("npodslp-cd");
    if (!cd) return;
    if (doneMsg) { cd.textContent = doneMsg; return; }
    if (!endAt) { cd.textContent = ""; return; }
    var rem = endAt - Date.now();
    cd.textContent = rem > 0 ? fmt(rem) : "توقّف ✓";
  }

  function setTimer(mins) {
    curMins = mins | 0;
    doneMsg = "";
    clearTimeout(t); clearInterval(iv);
    if (!curMins) { endAt = 0; updateCd(); return; }
    endAt = Date.now() + curMins * 60000;
    updateCd();
    iv = setInterval(function () {
      if (endAt - Date.now() <= 0) { clearInterval(iv); updateCd(); }
      else updateCd();
    }, 1000);
    t = setTimeout(function () {
      stopAll();
      endAt = 0;
      curMins = 0;
      doneMsg = "توقّف ✓";
      var sel = d.getElementById("npodslp-sel");
      if (sel) sel.value = "0";
      updateCd();
    }, curMins * 60000);
  }

  function buildEl() {
    var bar = d.createElement("span");
    bar.id = "npodslp";
    bar.className = "podsleep";
    var lbl = d.createElement("span");
    lbl.textContent = "🌙 نوم";
    var sel = d.createElement("select");
    sel.id = "npodslp-sel";
    sel.setAttribute("aria-label", "مؤقّت نوم للبودكاست");
    var opts = [[0, "إيقاف"], [10, "10 د"], [20, "20 د"], [30, "30 د"]];
    for (var i = 0; i < opts.length; i++) {
      var o = d.createElement("option");
      o.value = String(opts[i][0]);
      o.textContent = opts[i][1];
      if (opts[i][0] === curMins) o.selected = true;
      sel.appendChild(o);
    }
    var cd = d.createElement("span");
    cd.id = "npodslp-cd";
    cd.className = "podsleep-cd";
    sel.onchange = function () { setTimer(parseInt(sel.value, 10) || 0); };
    bar.appendChild(lbl); bar.appendChild(sel); bar.appendChild(cd);
    return bar;
  }

  function mount() {
    var old = d.getElementById("npodslp");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var slot = d.getElementById("pod-sleep-slot");
    var bar = buildEl();
    if (slot) {
      slot.innerHTML = "";
      slot.appendChild(bar);
    } else {
      bar.className = "podsleep podsleep-float";
      d.body.appendChild(bar);
    }
    updateCd();
  }

  w.NPodSleep = { stop: stopAll, set: setTimer, mount: mount };
  d.addEventListener("nursin:podrender", mount);
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", mount);
  else mount();
})(window, document);
