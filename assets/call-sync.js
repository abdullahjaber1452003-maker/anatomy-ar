(function (w, d) {
  "use strict";
  var KEY = "nursin_call_stats_v1";
  var started = 0;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null") || { calls: 0, minutes: 0, lastTopic: "", lastAt: 0 }; }
    catch (e) { return { calls: 0, minutes: 0, lastTopic: "", lastAt: 0 }; }
  }
  function save(st) {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    try {
      var ev = d.createEvent ? d.createEvent("Event") : null;
      if (ev && ev.initEvent) { ev.initEvent("nursin:callstats", true, true); w.dispatchEvent(ev); }
    } catch (e) {}
  }
  function finish() {
    if (!started) return;
    var mins = Math.max(1, Math.round((Date.now() - started) / 60000));
    started = 0;
    var st = load();
    st.calls = (st.calls || 0) + 1;
    st.minutes = (st.minutes || 0) + mins;
    st.lastAt = Date.now();
    var lk = d.getElementById("callleslink");
    if (lk && lk.textContent) st.lastTopic = lk.textContent.replace(/^.*?:\s*/, "");
    save(st);
  }
  function watch() {
    var ov = d.getElementById("callov");
    if (!ov) return;
    var isLive = !ov.hidden && ov.className.indexOf("live") >= 0;
    if (isLive && !started) started = Date.now();
    else if (!isLive && started) finish();
  }
  w.NCallStats = { get: load, finish: finish };
  setInterval(watch, 2000);
  w.addEventListener("pagehide", finish);
})(window, document);