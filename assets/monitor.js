/* assets/monitor.js — live JS error & performance monitor (strict ES5, iOS 12 safe) */
(function (w, d) {
  "use strict";
  if (w.NursinMonitor) return;

  var ERR_KEY = "nursin_errlog_v1";
  var PERF_KEY = "nursin_perf_v1";
  var MAX_ERR = 30;

  function readJson(k, fb) {
    try {
      var v = w.localStorage.getItem(k);
      return v ? JSON.parse(v) : fb;
    } catch (e) {
      return fb;
    }
  }

  function writeJson(k, val) {
    try {
      w.localStorage.setItem(k, JSON.stringify(val));
    } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function pageName() {
    return (w.location && w.location.pathname ? w.location.pathname.split("/").pop() : "") || "index.html";
  }

  function isAdminPage() {
    return /^admin(?:\.html)?$/i.test(pageName());
  }

  function logError(msg, src, line, col) {
    var list = readJson(ERR_KEY, []);
    if (!Array.isArray(list)) list = [];
    var item = {
      t: new Date().toISOString(),
      p: pageName(),
      m: String(msg || "Unknown error").slice(0, 240),
      s: String(src || "").split("/").pop().slice(0, 80),
      l: line ? Number(line) : 0,
      c: col ? Number(col) : 0,
      w: w.innerWidth || 0
    };
    list.unshift(item);
    if (list.length > MAX_ERR) list.length = MAX_ERR;
    writeJson(ERR_KEY, list);

    try {
      if (typeof w.gtag === "function") {
        w.gtag("event", "exception", {
          description: item.p + ": " + item.m + (item.s ? " (" + item.s + ":" + item.l + ")" : ""),
          fatal: false
        });
      }
    } catch (e) {}
  }

  w.addEventListener("error", function (ev) {
    if (!ev) return;
    logError(ev.message || "Script error", ev.filename || "", ev.lineno || 0, ev.colno || 0);
  });

  w.addEventListener("unhandledrejection", function (ev) {
    var r = ev && ev.reason;
    var msg = (r && r.message) ? r.message : String(r || "Unhandled promise rejection");
    logError(msg, "promise", 0, 0);
  });

  function recordPerfAndBoot() {
    setTimeout(function () {
      try {
        var nav = w.performance && w.performance.getEntriesByType ? w.performance.getEntriesByType("navigation")[0] : null;
        var loadMs = 0;
        var domMs = 0;
        if (nav && nav.loadEventEnd > 0) {
          loadMs = Math.round(nav.loadEventEnd - nav.startTime);
          domMs = Math.round(nav.domContentLoadedEventEnd - nav.startTime);
        } else if (w.performance && w.performance.timing) {
          var t = w.performance.timing;
          if (t.loadEventEnd > 0 && t.navigationStart > 0) {
            loadMs = t.loadEventEnd - t.navigationStart;
            domMs = t.domContentLoadedEventEnd - t.navigationStart;
          }
        }
        if (loadMs > 0) {
          writeJson(PERF_KEY, {
            p: pageName(),
            loadMs: loadMs,
            domMs: domMs,
            at: new Date().toISOString()
          });
        }
      } catch (e) {}
      if (isAdminPage()) renderAdmin();
    }, 150);
  }

  if (d.readyState === "complete") {
    recordPerfAndBoot();
  } else {
    w.addEventListener("load", recordPerfAndBoot);
    if (d.readyState === "interactive" && isAdminPage()) {
      setTimeout(renderAdmin, 50);
    }
  }

  function storageKB() {
    var total = 0;
    try {
      for (var i = 0; i < w.localStorage.length; i++) {
        var k = w.localStorage.key(i);
        var v = w.localStorage.getItem(k) || "";
        total += (k.length + v.length) * 2;
      }
    } catch (e) {}
    return Math.round(total / 1024);
  }

  function runChecks(outEl) {
    var urls = [
      "manifest.json",
      "assets/sync.js",
      "assets/desk-modes.js",
      "assets/trio.js",
      "assets/smart-lab.js",
      "assets/weekly-exam.js"
    ];
    outEl.innerHTML = "<p>⏳ جاري فحص الملفات الأساسية…</p>";
    var results = [];
    var idx = 0;

    function next() {
      if (idx >= urls.length) {
        var html = '<ul style="margin:8px 0 0;padding-right:18px;font-size:13px">';
        for (var i = 0; i < results.length; i++) {
          var r = results[i];
          html += "<li>" + (r.ok ? "✅" : "❌") + " <code>" + esc(r.u) + "</code> — " + (r.ok ? ("OK (" + r.ms + " ms)") : ("خطأ " + esc(r.st))) + "</li>";
        }
        html += "</ul>";
        outEl.innerHTML = html;
        return;
      }
      var u = urls[idx++];
      var t0 = Date.now();
      w.fetch(u + "?_chk=" + t0, { cache: "no-store" })
        .then(function (res) {
          results.push({ u: u, ok: res.ok, st: res.status, ms: Date.now() - t0 });
          next();
        })
        .catch(function () {
          results.push({ u: u, ok: false, st: "network", ms: Date.now() - t0 });
          next();
        });
    }
    next();
  }

  function renderAdmin() {
    var main = d.getElementById("main");
    if (!main) return;
    var box = d.getElementById("nursin-mon-box");
    if (!box) {
      box = d.createElement("section");
      box.id = "nursin-mon-box";
      box.style.cssText = "margin:14px 0;padding:16px;border:1px solid #cbd5e1;border-radius:14px;background:var(--card,#fff)";
      var appEl = d.getElementById("admin-app");
      if (appEl && appEl.parentNode === main) main.insertBefore(box, appEl);
      else main.appendChild(box);
    }

    var errs = readJson(ERR_KEY, []);
    if (!Array.isArray(errs)) errs = [];
    var perf = readJson(PERF_KEY, null);
    var syncOk = !!(w.NursinSync && w.NursinFB);
    var kb = storageKB();

    var errHtml = "";
    if (!errs.length) {
      errHtml = '<p style="color:#0f766e;margin:8px 0">✅ ما في أي أخطاء JavaScript مسجّلة على هالجهاز.</p>';
    } else {
      errHtml = '<ul style="margin:8px 0;padding-right:18px;font-size:13px;max-height:220px;overflow:auto">';
      for (var i = 0; i < errs.length; i++) {
        var e = errs[i];
        errHtml += '<li style="margin-bottom:6px"><b>' + esc(e.p) + "</b> — " + esc(e.m) +
          (e.s ? " <code>" + esc(e.s) + (e.l ? ":" + e.l : "") + "</code>" : "") +
          ' <small style="opacity:.7">(' + esc(String(e.t || "").slice(0, 16).replace("T", " ")) + ")</small></li>";
      }
      errHtml += "</ul>";
    }

    box.innerHTML =
      '<h2 style="margin:0 0 10px;font-size:18px">🩺 مراقبة صحة الموقع والأخطاء</h2>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;font-size:13px">' +
      '<span style="padding:4px 10px;border-radius:999px;background:#f1f5f9">⚠️ الأخطاء: <b>' + errs.length + "</b></span>" +
      '<span style="padding:4px 10px;border-radius:999px;background:#f1f5f9">⚡ التحميل: <b>' + (perf ? perf.loadMs + " ms" : "—") + "</b></span>" +
      '<span style="padding:4px 10px;border-radius:999px;background:#f1f5f9">💾 التخزين: <b>' + kb + " KB</b></span>" +
      '<span style="padding:4px 10px;border-radius:999px;background:#f1f5f9">☁️ المزامنة: <b>' + (syncOk ? "جاهزة ✅" : "غير مسجّل دخول") + "</b></span>" +
      "</div>" +
      errHtml +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">' +
      '<button type="button" id="nmon-ping" class="btn" style="padding:8px 14px;cursor:pointer">🔍 فحص فوري للملفات</button>' +
      '<button type="button" id="nmon-copy" class="btn" style="padding:8px 14px;cursor:pointer">📋 نسخ تقرير الأخطاء</button>' +
      '<button type="button" id="nmon-clr" class="btn" style="padding:8px 14px;cursor:pointer">🗑️ مسح السجل</button>' +
      "</div>" +
      '<div id="nmon-res" style="margin-top:10px"></div>';

    var pingBtn = d.getElementById("nmon-ping");
    var copyBtn = d.getElementById("nmon-copy");
    var clrBtn = d.getElementById("nmon-clr");
    var resEl = d.getElementById("nmon-res");

    if (pingBtn) pingBtn.onclick = function () { runChecks(resEl); };
    if (clrBtn) clrBtn.onclick = function () {
      writeJson(ERR_KEY, []);
      renderAdmin();
    };
    if (copyBtn) copyBtn.onclick = function () {
      var txt = JSON.stringify({ perf: perf, storageKB: kb, errors: errs }, null, 2);
      if (w.navigator && w.navigator.clipboard && w.navigator.clipboard.writeText) {
        w.navigator.clipboard.writeText(txt).then(function () {
          resEl.innerHTML = "<p>✅ تم نسخ التقرير للحافظة.</p>";
        });
      }
    };
  }

  w.NursinMonitor = {
    getErrors: function () { return readJson(ERR_KEY, []); },
    clearErrors: function () { writeJson(ERR_KEY, []); },
    logError: logError,
    renderAdmin: renderAdmin
  };
})(window, document);
