/* 🎞️ NotebookLM-style Visual Slide Deck & PDF Exporter (assets/slides.js)
   Turns any real lesson on nursin.store into clean 16:9 visual presentation slides + 1-click PDF export (@media print).
   If opened from a non-lesson page (e.g. Home sidebar), shows a Lesson Picker and fetches the chosen lesson's real HTML.
   ES5 compatible. */
(function (w, d) {
  "use strict";
  if (w.NursinSlides && w.NursinSlides.v === 2) return;

  var THEME_K = "nursin_slide_theme_v1";
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function textOf(el) {
    return String((el && (el.innerText || el.textContent)) || "").replace(/\s+/g, " ").trim();
  }
  function getTheme() {
    try { return w.localStorage.getItem(THEME_K) || "teal"; } catch (e) { return "teal"; }
  }
  function setTheme(t) {
    try { w.localStorage.setItem(THEME_K, t); } catch (e) {}
  }

  function injectCss() {
    if (d.getElementById("nsl-css")) return;
    var s = d.createElement("style");
    s.id = "nsl-css";
    s.textContent =
      ".nsl-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:999px;border:1px solid rgba(15,118,110,.35);background:rgba(15,118,110,.1);color:#0f766e;font:700 12.5px/1.3 'Cairo',sans-serif;cursor:pointer;text-decoration:none;transition:transform .12s,background .15s}" +
      "html[data-theme='night'] .nsl-btn{color:#5fd6c6;border-color:rgba(95,214,198,.4);background:rgba(95,214,198,.12)}" +
      ".nsl-btn:hover{background:rgba(15,118,110,.18);transform:translateY(-1px)}" +
      ".nsl-ov{position:fixed;inset:0;z-index:9990;background:rgba(9,14,22,.86);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);display:flex;flex-direction:column;font-family:'Cairo',system-ui,sans-serif;color:#fff}" +
      ".nsl-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 18px;border-bottom:1px solid rgba(255,255,255,.12);flex-wrap:wrap}" +
      ".nsl-top b{font-size:15px}" +
      ".nsl-acts{display:flex;align-items:center;gap:8px;flex-wrap:wrap}" +
      ".nsl-tbtn{padding:6px 11px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font:700 12.5px/1.2 'Cairo',sans-serif;cursor:pointer}" +
      ".nsl-tbtn.on{background:#0f766e;border-color:#5fd6c6}" +
      ".nsl-pdf{background:linear-gradient(135deg,#0f766e,#0d9488);border-color:transparent;padding:7px 14px}" +
      ".nsl-stage{flex:1;display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto;position:relative}" +
      ".nsl-card{width:100%;max-width:960px;aspect-ratio:16/9;max-height:100%;border-radius:22px;padding:34px 40px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 24px 64px rgba(0,0,0,.45);overflow-y:auto;position:relative}" +
      ".nsl-card[data-st='teal']{background:linear-gradient(145deg,#ffffff 0%,#f0fdfa 100%);color:#132a2e;border:1px solid #ccfbf1}" +
      ".nsl-card[data-st='dark']{background:linear-gradient(145deg,#0f172a 0%,#1e293b 100%);color:#f1f5f9;border:1px solid rgba(95,214,198,.25)}" +
      ".nsl-card[data-st='paper']{background:linear-gradient(145deg,#fffdf7 0%,#fef3c7 100%);color:#292524;border:1px solid #fde68a}" +
      ".nsl-kicker{font-size:12px;font-weight:800;letter-spacing:.3px;opacity:.72;display:flex;align-items:center;justify-content:space-between;gap:8px}" +
      ".nsl-h{font-size:clamp(20px,2.5vw,28px);font-weight:900;margin:8px 0 14px;line-height:1.35}" +
      ".nsl-card[data-st='teal'] .nsl-h{color:#0f766e}" +
      ".nsl-card[data-st='dark'] .nsl-h{color:#5fd6c6}" +
      ".nsl-card[data-st='paper'] .nsl-h{color:#92400e}" +
      ".nsl-list{margin:0;padding:0 18px 0 0;font-size:clamp(14px,1.4vw,16.5px);line-height:1.75}" +
      ".nsl-list li{margin-bottom:8px}" +
      ".nsl-pills{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}" +
      ".nsl-pill{padding:5px 12px;border-radius:999px;background:rgba(15,118,110,.12);font:700 13px/1.3 'Cairo',sans-serif}" +
      ".nsl-card[data-st='dark'] .nsl-pill{background:rgba(95,214,198,.16);color:#99f6e4}" +
      ".nsl-tbl{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}" +
      ".nsl-tbl th,.nsl-tbl td{border:1px solid rgba(127,127,127,.25);padding:7px 10px;text-align:start}" +
      ".nsl-tbl th{background:rgba(15,118,110,.12);font-weight:800}" +
      ".nsl-foot{display:flex;justify-content:space-between;align-items:center;font-size:11.5px;opacity:.65;padding-top:10px;border-top:1px solid rgba(127,127,127,.18)}" +
      ".nsl-nav{display:flex;align-items:center;justify-content:center;gap:14px;padding:12px 18px;border-top:1px solid rgba(255,255,255,.12)}" +
      ".nsl-dots{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:60%}" +
      ".nsl-dot{width:10px;height:10px;border-radius:99px;border:0;background:rgba(255,255,255,.28);cursor:pointer;padding:0}" +
      ".nsl-dot.on{width:26px;background:#5fd6c6}" +
      ".nsl-pick{width:100%;max-width:760px;max-height:80vh;overflow-y:auto;background:rgba(15,23,42,.92);border:1px solid rgba(94,234,212,.25);border-radius:22px;padding:22px 24px}" +
      ".nsl-pick input{width:100%;box-sizing:border-box;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font:700 14px 'Cairo',sans-serif;margin:10px 0 14px}" +
      ".nsl-pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}" +
      ".nsl-pitem{text-align:start;padding:10px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font:700 13px/1.4 'Cairo',sans-serif;cursor:pointer}" +
      ".nsl-pitem:hover{border-color:#5fd6c6;background:rgba(15,118,110,.3)}" +
      ".nsl-pitem small{display:block;font-size:11px;opacity:.7;margin-bottom:2px}" +
      "#nsl-print{display:none}" +
      "@media (max-width:700px){.nsl-card{aspect-ratio:auto;min-height:70vh;padding:20px 18px}}" +
      "@media print{" +
        "@page{size:A4 landscape;margin:0}" +
        "body>*:not(#nsl-print){display:none!important}" +
        "#nsl-print{display:block!important}" +
        ".nsl-print-page{width:297mm;height:209mm;padding:18mm 22mm;box-sizing:border-box;page-break-after:always;break-after:page;display:flex;flex-direction:column;justify-content:space-between;font-family:'Cairo',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
        ".nsl-print-page:last-child{page-break-after:auto;break-after:auto}" +
        ".nsl-card{max-width:none!important;height:100%!important;aspect-ratio:auto!important;box-shadow:none!important;border-radius:0!important;overflow:visible!important}" +
      "}";
    (d.head || d.documentElement).appendChild(s);
  }

  function cleanClone(bodyEl) {
    if (!bodyEl) return null;
    var cl = bodyEl.cloneNode(true);
    var rm = cl.querySelectorAll(".lqz,.pqz,.partq,.adx,.ad-slot,.rtrow,.rtmore,.pask-qrow,.pask-box,.nlrow,.nbtn,.nsl-btn,.dkmm-wrap,.quickcheat,button,script,style,nav,form");
    for (var i = 0; i < rm.length; i++) {
      if (rm[i].parentNode) rm[i].parentNode.removeChild(rm[i]);
    }
    return cl;
  }

  function extractSlides(title, subTitle, bodyEl, lid) {
    var cleanEl = cleanClone(bodyEl);
    var slides = [];
    var frTerms = [], seenFr = {};
    var rawTxt = textOf(cleanEl);
    var mFr = rawTxt.match(/\b[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9'\-]{3,}(?:\s+[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9'\-]{2,})?/g) || [];
    for (var i = 0; i < mFr.length && frTerms.length < 10; i++) {
      var k = mFr[i].toLowerCase();
      if (!seenFr[k] && !/^(https?|html|class|true|false|nursin|store)$/i.test(k)) { seenFr[k] = 1; frTerms.push(mFr[i]); }
    }

    slides.push({
      kicker: subTitle || "nursin.store · ملخّص بصري",
      title: title,
      bullets: [
        "ملخّص منظّم على طريقة NotebookLM جاهز للمراجعة والطباعة PDF.",
        frTerms.length ? "أبرز المصطلحات الطبية والفرنسية بالدرس:" : "مراجعة سريعة لأهم النقاط السريرية والامتحانية."
      ],
      pills: frTerms
    });

    if (cleanEl) {
      var kids = cleanEl.children || [];
      var curTitle = title, curBullets = [], curTable = "";
      function flush() {
        if (curBullets.length || curTable) {
          slides.push({ kicker: title, title: curTitle, bullets: curBullets.slice(0, 5), table: curTable });
          if (curBullets.length > 5) {
            for (var x = 5; x < curBullets.length; x += 5) {
              slides.push({ kicker: title, title: curTitle + " (تابع)", bullets: curBullets.slice(x, x + 5), table: "" });
            }
          }
        }
        curBullets = []; curTable = "";
      }
      function walkBlock(el) {
        if (!el || el.nodeType !== 1) return;
        if (/^(BUTTON|SCRIPT|STYLE|NAV|FORM)$/.test(el.tagName)) return;
        if (/^H[1-6]$/.test(el.tagName) || (el.classList && el.classList.contains("qlab"))) {
          flush();
          var htxt = textOf(el).replace(/[:：]\s*$/, "");
          if (htxt && htxt.length > 2) curTitle = htxt;
          return;
        }
        if (el.tagName === "TABLE" || (el.classList && el.classList.contains("lawtbl"))) {
          var tbl = el.tagName === "TABLE" ? el : el.querySelector("table");
          if (tbl) {
            flush();
            curTable = '<table class="nsl-tbl">' + tbl.innerHTML + "</table>";
            flush();
            return;
          }
        }
        if (el.tagName === "UL" || el.tagName === "OL") {
          var lis = el.querySelectorAll("li");
          for (var li = 0; li < lis.length; li++) {
            var lt = textOf(lis[li]);
            if (lt && lt.length > 4) curBullets.push(lt);
          }
          if (curBullets.length >= 5) flush();
          return;
        }
        if (/^(DIV|SECTION|ARTICLE)$/.test(el.tagName) && el.children && el.children.length > 1 && textOf(el).length > 350) {
          for (var k2 = 0; k2 < el.children.length; k2++) walkBlock(el.children[k2]);
          return;
        }
        var pt = textOf(el);
        if (pt && pt.length > 10 && !/اسأل عثمان|كويز هالجزء|أدوات إضافية|خريطة ذهنية/.test(pt)) {
          if (pt.length > 220) pt = pt.slice(0, 217) + "…";
          curBullets.push(pt);
          if (curBullets.length >= 5) flush();
        }
      }
      for (var c = 0; c < kids.length; c++) walkBlock(kids[c]);
      flush();
    }

    if (lid && w.TRICKS && w.TRICKS[lid] && w.TRICKS[lid].length) {
      var trs = w.TRICKS[lid];
      var trBullets = [];
      for (var t = 0; t < trs.length && t < 3; t++) {
        trBullets.push("💡 " + trs[t].t + ": " + trs[t].m);
      }
      slides.push({ kicker: "🧠 حِيَل الحفظ السريعة", title: "تثبيت سريع قبل الامتحان", bullets: trBullets });
    }

    if (lid && w.QUIZ && w.QUIZ.length) {
      var pts = lid.split(":");
      var qs = w.QUIZ.filter(function (q) {
        return q && (pts[1] ? (q.t === pts[0] && q.l === pts[1]) : q.t === pts[0]);
      }).slice(0, 3);
      if (qs.length) {
        slides.push({
          kicker: "⚡ اختبر حالك",
          title: "أبرز أسئلة الامتحان على الدرس",
          bullets: qs.map(function (q, idx) {
            return (idx + 1) + ". " + q.q + " ← ✅ (" + (q.o && q.o[q.a] ? q.o[q.a] : "") + ")";
          })
        });
      }
    }

    if (slides.length === 1 && rawTxt) {
      slides.push({ kicker: title, title: "نقاط أساسية للمراجعة", bullets: [rawTxt.slice(0, 340) + (rawTxt.length > 340 ? "…" : "")] });
    }
    return slides;
  }

  function renderSlideCard(sl, idx, total, st) {
    var h = '<div class="nsl-card" data-st="' + esc(st) + '">';
    h += '<div><div class="nsl-kicker"><span>' + esc(sl.kicker) + '</span><span>' + (idx + 1) + " / " + total + "</span></div>";
    h += '<h3 class="nsl-h">' + esc(sl.title) + "</h3>";
    if (sl.bullets && sl.bullets.length) {
      h += '<ul class="nsl-list">' + sl.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>";
    }
    if (sl.table) h += sl.table;
    if (sl.pills && sl.pills.length) {
      h += '<div class="nsl-pills">' + sl.pills.map(function (p) { return '<span class="nsl-pill" dir="ltr">' + esc(p) + "</span>"; }).join("") + "</div>";
    }
    h += '</div><div class="nsl-foot"><span>nursin.store · Notebook Slides</span><span>' + (idx + 1) + " / " + total + "</span></div></div>";
    return h;
  }

  function openPicker() {
    injectCss();
    var old = d.getElementById("nsl-ov");
    if (old) old.remove();
    var ov = d.createElement("div");
    ov.id = "nsl-ov";
    ov.className = "nsl-ov";
    var L = (w.NLESSONS && w.NLESSONS.list) || [];
    var SB = (w.NLESSONS && w.NLESSONS.subjects) || {};

    function drawList(q) {
      q = String(q || "").trim().toLowerCase();
      var items = L.filter(function (x) {
        var sn = (SB[x.s] && SB[x.s].ar) || x.s;
        return !q || x.n.toLowerCase().indexOf(q) > -1 || sn.toLowerCase().indexOf(q) > -1;
      }).slice(0, 36);
      var grid = ov.querySelector(".nsl-pgrid");
      if (!grid) return;
      grid.innerHTML = items.map(function (x) {
        var sn = (SB[x.s] && SB[x.s].ar) || x.s;
        var lid = x.s + ":" + (x.l || x.t);
        return '<button type="button" class="nsl-pitem" data-href="' + esc(x.href) + '" data-lid="' + esc(lid) + '" data-title="' + esc(x.n) + '" data-sub="' + esc(sn) + '"><small>' + esc(sn) + "</small>" + esc(x.n) + "</button>";
      }).join("");
    }

    ov.innerHTML =
      '<div class="nsl-top"><b>🎞️ اختر درساً لتحويله إلى سلايدات و PDF</b>' +
      '<button type="button" class="nsl-tbtn" data-nsla="close">✕</button></div>' +
      '<div class="nsl-stage"><div class="nsl-pick">' +
      '<b style="font-size:15px">ابحث أو اختر أي درس:</b>' +
      '<input type="search" id="nsl-q" placeholder="اكتب اسم الدرس أو المادة (مثال: قلب، دم، أدوية...)">' +
      '<div class="nsl-pgrid"></div></div></div>';

    d.body.appendChild(ov);
    drawList("");
    var inp = d.getElementById("nsl-q");
    if (inp) inp.addEventListener("input", function () { drawList(inp.value); });

    ov.addEventListener("click", function (e) {
      var c = e.target.closest && e.target.closest("[data-nsla='close']");
      if (c) { ov.remove(); return; }
      var b = e.target.closest && e.target.closest(".nsl-pitem");
      if (!b) return;
      var href = b.getAttribute("data-href"), lid = b.getAttribute("data-lid"), ttl = b.getAttribute("data-title"), sub = b.getAttribute("data-sub");
      var stg = ov.querySelector(".nsl-stage");
      if (stg) stg.innerHTML = '<p style="font-size:16px">⏳ جاري تجهيز سلايدات <b>' + esc(ttl) + "</b>…</p>";
      var pg = href.split("#")[0], an = href.split("#")[1] || "";

      function openFromEl(el) {
        var body = (el && el.querySelector && el.querySelector(".tbody")) || el;
        ov.remove();
        openDeck({ title: ttl, subTitle: sub, body: body, lid: lid });
      }
      function fallbackFromData() {
        var dEl = d.createElement("div");
        dEl.innerHTML = "<h3>" + esc(ttl) + "</h3><p>ملخّص سريع لأهم نقاط الدرس وحِيَل الحفظ والأسئلة الامتحانية.</p>";
        openFromEl(dEl);
      }
      function tryIframe() {
        var fr = d.createElement("iframe");
        fr.setAttribute("aria-hidden", "true");
        fr.style.cssText = "position:absolute;width:1px;height:1px;left:-9999px;top:0;border:0;opacity:0";
        fr.src = pg + "?embed=1" + (an ? "#" + an : "");
        var done = false, t0 = Date.now();
        var tm = setInterval(function () {
          if (done) return;
          var D2 = null; try { D2 = fr.contentDocument; } catch (er) {}
          if (D2) {
            var el = an ? D2.getElementById(an) : (D2.querySelector("details.topic") || D2.querySelector("main"));
            if (el && (el.innerText || "").trim().length > 80) {
              done = true; clearInterval(tm); fr.remove();
              openFromEl(el);
              return;
            }
          }
          if (Date.now() - t0 > 14000) {
            done = true; clearInterval(tm); fr.remove();
            fallbackFromData();
          }
        }, 250);
        d.body.appendChild(fr);
      }

      if (w.fetch && w.DOMParser) {
        fetch(pg).then(function (r) { return r.ok ? r.text() : ""; }).then(function (html) {
          if (!html) { tryIframe(); return; }
          var doc2 = new DOMParser().parseFromString(html, "text/html");
          var el = an ? doc2.getElementById(an) : (doc2.querySelector("details.topic") || doc2.querySelector("main"));
          if (el && textOf(el).length > 80) { openFromEl(el); return; }
          tryIframe();
        }).catch(function () { tryIframe(); });
      } else {
        tryIframe();
      }
    });
  }

  function openDeck(opts) {
    injectCss();
    if (!opts || !opts.body) { openPicker(); return; }
    var lid0 = opts.lid, needQ = [];
    if (lid0 && w.QUIZ && w.QUIZ.length) {
      var pts0 = String(lid0).split(":");
      needQ = w.QUIZ.filter(function (q) {
        return q && q.a == null && !q._slc && (pts0[1] ? (q.t === pts0[0] && q.l === pts0[1]) : q.t === pts0[0]);
      }).slice(0, 3);
    }
    if (needQ.length && w.Nursin && typeof w.Nursin.checkAnswer === "function") {
      needQ.forEach(function (q) { q._slc = 1; });
      Promise.all(needQ.map(function (q) {
        return w.Nursin.checkAnswer(q.id, -1).then(function (r) {
          if (r && typeof r === "object") { if (r.a != null) q.a = r.a; if (typeof r.x === "string") q.x = r.x; if (r.why != null) q.why = r.why; }
        }, function () {});
      })).then(function () { openDeck2(opts); });
      return;
    }
    openDeck2(opts);
  }
  function openDeck2(opts) {
    var title = opts.title || d.title || "ملخّص الدرس";
    var subTitle = opts.subTitle || "nursin.store";
    var slides = extractSlides(title, subTitle, opts.body, opts.lid);
    var idx = 0, st = getTheme();

    var old = d.getElementById("nsl-ov");
    if (old) old.remove();
    var ov = d.createElement("div");
    ov.id = "nsl-ov";
    ov.className = "nsl-ov";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");

    function draw() {
      var dots = slides.map(function (_, i) {
        return '<button type="button" class="nsl-dot' + (i === idx ? " on" : "") + '" data-nsli="' + i + '" aria-label="Slide ' + (i + 1) + '"></button>';
      }).join("");
      ov.innerHTML =
        '<div class="nsl-top"><b>🎞️ ' + esc(title) + " (" + slides.length + " شرائح)</b>" +
        '<div class="nsl-acts">' +
        '<button type="button" class="nsl-tbtn" data-nsla="pick">📚 درس آخر</button>' +
        '<button type="button" class="nsl-tbtn' + (st === "teal" ? " on" : "") + '" data-nslt="teal">🩺 طبي</button>' +
        '<button type="button" class="nsl-tbtn' + (st === "dark" ? " on" : "") + '" data-nslt="dark">🌙 داكن</button>' +
        '<button type="button" class="nsl-tbtn' + (st === "paper" ? " on" : "") + '" data-nslt="paper">📜 ورقي</button>' +
        '<button type="button" class="nsl-tbtn nsl-pdf" data-nsla="pdf">📄 حفظ PDF / طباعة</button>' +
        '<button type="button" class="nsl-tbtn" data-nsla="close">✕</button>' +
        "</div></div>" +
        '<div class="nsl-stage">' + renderSlideCard(slides[idx], idx, slides.length, st) + "</div>" +
        '<div class="nsl-nav">' +
        '<button type="button" class="nsl-tbtn" data-nsla="prev"' + (idx === 0 ? " disabled" : "") + ">→ السابق</button>" +
        '<div class="nsl-dots">' + dots + "</div>" +
        '<button type="button" class="nsl-tbtn" data-nsla="next"' + (idx >= slides.length - 1 ? " disabled" : "") + ">التالي ←</button>" +
        "</div>";
    }

    function printPdf() {
      var pr = d.getElementById("nsl-print");
      if (pr) pr.remove();
      pr = d.createElement("div");
      pr.id = "nsl-print";
      pr.innerHTML = slides.map(function (sl, i) {
        return '<div class="nsl-print-page">' + renderSlideCard(sl, i, slides.length, st) + "</div>";
      }).join("");
      d.body.appendChild(pr);
      setTimeout(function () { w.print(); }, 120);
    }

    function close() {
      d.removeEventListener("keydown", onKey);
      ov.remove();
    }

    function onKey(e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft" && idx < slides.length - 1) { idx++; draw(); }
      else if (e.key === "ArrowRight" && idx > 0) { idx--; draw(); }
    }

    ov.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-nsla],[data-nslt],[data-nsli]");
      if (!t) return;
      var act = t.getAttribute("data-nsla");
      var th = t.getAttribute("data-nslt");
      var si = t.getAttribute("data-nsli");
      if (th) { st = th; setTheme(th); draw(); return; }
      if (si != null) { idx = +si; draw(); return; }
      if (act === "close") close();
      else if (act === "pick") { close(); openPicker(); }
      else if (act === "prev" && idx > 0) { idx--; draw(); }
      else if (act === "next" && idx < slides.length - 1) { idx++; draw(); }
      else if (act === "pdf") printPdf();
    });

    d.addEventListener("keydown", onKey);
    d.body.appendChild(ov);
    draw();
  }

  function attachToLessons() {
    injectCss();
    var dets = d.querySelectorAll("details.topic");
    for (var i = 0; i < dets.length; i++) {
      var det = dets[i];
      if (det.getAttribute("data-nsl-done") || det.getAttribute("data-learnskip")) continue;
      det.setAttribute("data-nsl-done", "1");
      var body = det.querySelector(".tbody") || det;
      var sum = det.querySelector("summary");
      if (!body || !sum) continue;
      var btn = d.createElement("button");
      btn.type = "button";
      btn.className = "nsl-btn";
      btn.style.marginBottom = "10px";
      btn.textContent = "🎞️ سلايدات & PDF (Notebook)";
      (function (b, dEl, sEl) {
        b.addEventListener("click", function () {
          var t = textOf(sEl.querySelector(".t") || sEl);
          var lid = dEl.getAttribute("data-lid") || "";
          if (!lid && dEl.id) {
            var pg = (location.pathname.split("/").pop() || "").replace(/\.html$/i, "");
            var mapPg = { preventive: "prev", community: "comm" };
            pg = mapPg[pg] || pg;
            if (pg) lid = pg + ":" + dEl.id.replace(/-p\d+$/, "");
          }
          openDeck({ title: t, subTitle: d.title, body: b.parentNode, lid: lid });
        });
      })(btn, det, sum);
      body.insertBefore(btn, body.firstChild);
    }
  }

  w.NursinSlides = { v: 2, open: openDeck, pick: openPicker, attach: attachToLessons };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", function () { setTimeout(attachToLessons, 700); setTimeout(attachToLessons, 2200); });
  else { setTimeout(attachToLessons, 700); setTimeout(attachToLessons, 2200); }
})(window, document);
