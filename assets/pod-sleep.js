(function (w, d) {
  "use strict";
  if (w.NPodSleep) return;

  var t = 0, iv = 0, endAt = 0;
  function stopAll() {
    try { if (w.speechSynthesis && w.speechSynthesis.cancel) w.speechSynthesis.cancel(); } catch (e) {}
    var aud = d.getElementsByTagName("audio");
    for (var i = 0; i < aud.length; i++) {
      try { aud[i].pause(); } catch (e) {}
    }
  }
  function fmt(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }
  function mount() {
    if (d.getElementById("npodslp")) return;
    var bar = d.createElement("div");
    bar.id = "npodslp";
    bar.style.cssText = "position:fixed;right:12px;bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:9900;display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;background:rgba(15,46,45,.92);border:1px solid rgba(153,246,228,.35);color:#f0fdfa;font-size:12px;font-weight:700;direction:rtl;box-shadow:0 8px 20px -8px rgba(0,0,0,.5)";
    var lbl = d.createElement("span");
    lbl.textContent = "🌙 نوم:";
    var sel = d.createElement("select");
    sel.style.cssText = "background:#134e4a;color:#fff;border:0;border-radius:8px;padding:3px 6px;font-family:inherit;font-size:12px;font-weight:700";
    var opts = [[0, "إيقاف"], [10, "10 د"], [20, "20 د"], [30, "30 د"]];
    for (var i = 0; i < opts.length; i++) {
      var o = d.createElement("option");
      o.value = String(opts[i][0]);
      o.textContent = opts[i][1];
      sel.appendChild(o);
    }
    var cd = d.createElement("span");
    cd.style.fontVariantNumeric = "tabular-nums";
    cd.textContent = "";
    sel.onchange = function () {
      var mins = parseInt(sel.value, 10) || 0;
      clearTimeout(t); clearInterval(iv);
      if (!mins) { cd.textContent = ""; return; }
      endAt = Date.now() + mins * 60000;
      cd.textContent = fmt(endAt - Date.now());
      iv = setInterval(function () {
        var rem = endAt - Date.now();
        if (rem <= 0) { clearInterval(iv); cd.textContent = "توقّف"; }
        else { cd.textContent = fmt(rem); }
      }, 1000);
      t = setTimeout(function () {
        stopAll();
        sel.value = "0";
        cd.textContent = "توقّف ✓";
      }, mins * 60000);
    };
    bar.appendChild(lbl); bar.appendChild(sel); bar.appendChild(cd);
    d.body.appendChild(bar);
  }
  w.NPodSleep = { stop: stopAll };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", mount);
  else mount();
})(window, document);