(function (w, d) {
  "use strict";
  if (w.NQuick5) return;

  var css = "#nq5btn{position:fixed;left:12px;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:9900;background:linear-gradient(135deg,#0f766e,#0d9488);color:#fff;border:0;border-radius:999px;padding:8px 12px;font-family:inherit;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 8px 20px -6px rgba(15,118,110,.6);cursor:pointer}#nq5btn[hidden]{display:none!important}" +
    "#nq5ov{position:fixed;inset:0;z-index:2147483400;background:rgba(6,24,24,.78);display:flex;align-items:center;justify-content:center;padding:16px}" +
    "#nq5ov[hidden]{display:none!important}" +
    "#nq5card{width:min(440px,100%);max-height:86vh;max-height:86dvh;overflow:auto;background:#0f2e2d;color:#f0fdfa;border:1px solid rgba(153,246,228,.3);border-radius:20px;padding:18px;box-shadow:0 20px 50px -15px rgba(0,0,0,.65);direction:rtl;text-align:right}" +
    "#nq5hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}" +
    "#nq5tm{font-variant-numeric:tabular-nums;background:rgba(16,185,129,.22);border:1px solid rgba(110,231,183,.5);padding:4px 10px;border-radius:999px;font-size:13px;font-weight:800}" +
    ".nq5item{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:11px 12px;margin-bottom:9px}" +
    ".nq5act{display:flex;gap:8px;margin-top:8px}" +
    ".nq5b{flex:1;border:0;border-radius:10px;padding:8px 10px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}" +
    ".nq5ok{background:#10b981;color:#fff}.nq5no{background:#ef4444;color:#fff}.nq5cl{background:rgba(255,255,255,.14);color:#f0fdfa}";

  var timer = 0, left = 300;
  function fmt(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }
  function getTopics() {
    var out = [];
    try {
      if (w.NursinWeak && typeof w.NursinWeak.top === "function") {
        var t = w.NursinWeak.top(5) || [];
        for (var i = 0; i < t.length; i++) {
          var item = t[i];
          var label = typeof item === "string" ? item : (item.label || item.topic || item.id || item.k || "");
          if (label) out.push(String(label));
        }
      }
    } catch (e) {}
    if (!out.length) {
      out = [
        "علامات الخطر في فقر الدم (Anémie)",
        "تقييم الغدة الدرقية (Thyroïde)",
        "علامات نقص السكر (Hypoglycémie)",
        "الخطوات الأولى لـ AVC (تقييم Glasgow)",
        "حساب جرعة الدواء الأساسية (Dose)"
      ];
    }
    return out;
  }
  function build() {
    if (d.getElementById("nq5ov")) return;
    var st = d.createElement("style");
    st.textContent = css;
    d.head.appendChild(st);

    var btn = d.createElement("button");
    btn.id = "nq5btn";
    btn.type = "button";
    btn.textContent = "⚡ 5 دقايق";
    btn.onclick = open;
    d.body.appendChild(btn);
    var sync = function () { btn.hidden = !!d.querySelector(".obx,.trov,.wncard,.hzsheet,.gsheet"); };    // never cover the welcome card / tour / sheets
    sync(); setInterval(sync, 600);

    var ov = d.createElement("div");
    ov.id = "nq5ov";
    ov.hidden = true;
    ov.innerHTML = '<div id="nq5card"><div id="nq5hdr"><strong>⚡ مراجعة سريعة (5 دقائق)</strong><span id="nq5tm">05:00</span><button type="button" class="nq5b nq5cl" id="nq5x" style="flex:0 0 auto;padding:5px 10px">إغلاق</button></div><div id="nq5list"></div><div id="nq5sum" style="margin-top:8px;font-size:13px;color:#a7f3d0"></div></div>';
    d.body.appendChild(ov);
    d.getElementById("nq5x").onclick = close;
  }
  function render() {
    var list = d.getElementById("nq5list"), sum = d.getElementById("nq5sum");
    var topics = getTopics();
    var ok = 0, no = 0;
    list.innerHTML = "";
    sum.textContent = "قيّم كل نقطة بسرعة: عرفتها أو بدها مراجعة.";
    for (var i = 0; i < topics.length; i++) {
      (function (tp, idx) {
        var box = d.createElement("div");
        box.className = "nq5item";
        var p = d.createElement("div");
        p.style.fontWeight = "700";
        p.textContent = (idx + 1) + ". " + tp;
        var act = d.createElement("div");
        act.className = "nq5act";
        var b1 = d.createElement("button"); b1.type = "button"; b1.className = "nq5b nq5ok"; b1.textContent = "عرفتها ✓";
        var b2 = d.createElement("button"); b2.type = "button"; b2.className = "nq5b nq5no"; b2.textContent = "بدها مراجعة";
        b1.onclick = function () {
          if (b1.disabled) return;
          ok++; b1.disabled = b2.disabled = true; b2.style.opacity = ".35";
          sum.textContent = "النتيجة: " + ok + " متقنة · " + no + " بدها مراجعة";
        };
        b2.onclick = function () {
          if (b2.disabled) return;
          no++; b1.disabled = b2.disabled = true; b1.style.opacity = ".35";
          try { if (w.NursinWeak && w.NursinWeak.record) w.NursinWeak.record(tp, false); } catch (e) {}
          sum.textContent = "النتيجة: " + ok + " متقنة · " + no + " بدها مراجعة (تم تثبيتها)";
        };
        act.appendChild(b1); act.appendChild(b2);
        box.appendChild(p); box.appendChild(act);
        list.appendChild(box);
      })(topics[i], i);
    }
  }
  function open() {
    build();
    var ov = d.getElementById("nq5ov"), tm = d.getElementById("nq5tm");
    left = 300; tm.textContent = fmt(left);
    render();
    ov.hidden = false;
    clearInterval(timer);
    timer = setInterval(function () {
      left--;
      if (left <= 0) {
        clearInterval(timer);
        tm.textContent = "انتهى الوقت";
      } else {
        tm.textContent = fmt(left);
      }
    }, 1000);
  }
  function close() {
    clearInterval(timer);
    var ov = d.getElementById("nq5ov");
    if (ov) ov.hidden = true;
  }

  w.NQuick5 = { open: open, close: close };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", build);
  else build();
})(window, document);