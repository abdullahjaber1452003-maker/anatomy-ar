/* 🧠 المختبر الذكي (تحليل المستوى + مصادر خارجية لايف + استيراد دروس وأسئلة) — assets/smart-lab.js
   Strict ES5 compatible for iOS 12+. */
(function (w, d) {
  "use strict";
  if (w.NursinSmartLab) return;

  var WORKER = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";
  var IMP_K = "nursin_imported_v1";
  var tab = "analyze";
  var aiBusy = false;
  var aiPlanText = "";
  var extBusy = false;
  var extResults = [];
  var extBrief = "";
  var extQuery = "";
  var impBusy = false;
  var impStatus = "";
  var impAnswerState = {};
  var lastHost = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lsGet(k, def) {
    try {
      var raw = w.localStorage.getItem(k);
      return raw ? JSON.parse(raw) : def;
    } catch (e) { return def; }
  }
  function lsSet(k, v) {
    try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  function injectCss() {
    if (d.getElementById("nsmart-css")) return;
    var s = d.createElement("style");
    s.id = "nsmart-css";
    s.textContent =
      ".sl-wrap{display:flex;flex-direction:column;gap:12px;font-family:'Cairo',system-ui,sans-serif}" +
      ".sl-tabs{display:flex;gap:8px;flex-wrap:wrap}" +
      ".sl-tab{padding:8px 13px;border-radius:999px;border:1px solid rgba(13,148,136,.24);background:#fff;color:#0f292e;font:800 12.5px/1.2 'Cairo',sans-serif;cursor:pointer}" +
      ".sl-tab.on{background:linear-gradient(135deg,#0d9488,#0f766e);color:#fff;border-color:#0d9488}" +
      "html[data-theme='night'] .sl-tab{background:rgba(255,255,255,.07);color:#ecfeff;border-color:rgba(94,234,212,.25)}" +
      "html[data-theme='night'] .sl-tab.on{background:#14b8a6;color:#042f2e}" +
      ".sl-card{padding:14px 16px;border-radius:18px;background:rgba(255,255,255,.92);border:1.5px solid rgba(13,148,136,.18);box-shadow:0 10px 26px rgba(15,118,110,.07)}" +
      "html[data-theme='night'] .sl-card{background:rgba(6,40,37,.84);border-color:rgba(94,234,212,.22);color:#ecfeff}" +
      ".sl-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:10px}" +
      ".sl-kpi{padding:10px;border-radius:14px;background:rgba(240,253,250,.9);border:1px solid rgba(13,148,136,.16);text-align:center}" +
      "html[data-theme='night'] .sl-kpi{background:rgba(255,255,255,.06);border-color:rgba(94,234,212,.18)}" +
      ".sl-kpi b{display:block;font-size:18px;font-weight:900;color:#0f766e}" +
      "html[data-theme='night'] .sl-kpi b{color:#5eead4}" +
      ".sl-kpi small{font-size:11px;font-weight:700;opacity:.85}" +
      ".sl-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}" +
      ".sl-inp,.sl-ta{width:100%;padding:10px 12px;border-radius:12px;border:1.5px solid rgba(13,148,136,.25);background:#fff;color:inherit;font:600 13px/1.5 'Cairo',sans-serif;box-sizing:border-box}" +
      "html[data-theme='night'] .sl-inp,html[data-theme='night'] .sl-ta{background:rgba(15,23,42,.82);border-color:rgba(94,234,212,.25);color:#ecfeff}" +
      ".sl-pre{white-space:pre-line;font-size:13px;line-height:1.72;padding:11px 13px;border-radius:14px;background:rgba(240,253,250,.9);border:1px solid rgba(13,148,136,.18);margin-top:8px}" +
      "html[data-theme='night'] .sl-pre{background:rgba(15,23,42,.7);border-color:rgba(94,234,212,.2)}" +
      ".sl-src{padding:10px 12px;border-radius:14px;background:rgba(248,250,252,.92);border:1px solid rgba(15,23,42,.1);margin-top:8px}" +
      "html[data-theme='night'] .sl-src{background:rgba(255,255,255,.05);border-color:rgba(94,234,212,.16)}" +
      ".sl-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:800;background:rgba(13,148,136,.14);color:#0f766e}" +
      "html[data-theme='night'] .sl-badge{background:rgba(94,234,212,.18);color:#5eead4}";
    (d.head || d.documentElement).appendChild(s);
  }

  function askAI(prompt, sys, cb) {
    if ((w.navigator && w.navigator.onLine === false) || !w.fetch) {
      cb(null, "ما في إنترنت حالياً.");
      return;
    }
    var done = false;
    var tm = setTimeout(function () { if (!done) { done = true; cb(null, "انتهت مهلة الاتصال، جرّب مرة تانية."); } }, 45000);
    w.NursinAIFetch(WORKER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", text: prompt }],
        context: sys || "أنت مساعد طبي تمريضي ذكي لمنصة nursin.store في لبنان (برنامج LT)."
      })
    }).then(function (r) { if (!r.ok) throw 1; return r.json(); }).then(function (j) {
      if (done) return; done = true; clearTimeout(tm);
      var t = String((j && j.text) || "").trim();
      cb(t || null, t ? "" : "رد فارغ");
    }).catch(function () {
      if (done) return; done = true; clearTimeout(tm);
      cb(null, "تعذر الاتصال بالمساعد حالياً.");
    });
  }

  function gatherAnalytics() {
    var learn = lsGet("nursin_learn_v1", {});
    var weak = lsGet("nursin_weak_v1", {});
    var wkWrong = lsGet("nursin_weekly_wrong_v1", {});
    var parts = (w.NursinLessons && w.NursinLessons.parts) || [];
    var SB = (w.NursinLessons && w.NursinLessons.subjects) || (w.NLESSONS && w.NLESSONS.subjects) || {};
    var mastered = 0, started = 0;
    var subStats = {};
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], k = p.s || "other";
      if (!subStats[k]) subStats[k] = { key: k, name: (SB[k] && SB[k].ar) || k, total: 0, mastered: 0, wrong: 0 };
      subStats[k].total++;
      var st = learn[p.href] || learn[k + ":" + p.id];
      if (st) {
        started++;
        if (st.fd || (st.pct && st.pct >= 80)) { mastered++; subStats[k].mastered++; }
      }
    }
    var weakKeys = Object.keys(weak || {});
    for (var wi = 0; wi < weakKeys.length; wi++) {
      var wItem = weak[weakKeys[wi]];
      var sk = (wItem && wItem.s) || (weakKeys[wi].split(":")[0]) || "other";
      if (subStats[sk]) subStats[sk].wrong += (wItem && wItem.c) ? wItem.c : 1;
    }
    var list = Object.keys(subStats).map(function (k) { return subStats[k]; });
    list.sort(function (a, b) {
      var ra = (a.wrong * 2) + (a.total - a.mastered);
      var rb = (b.wrong * 2) + (b.total - b.mastered);
      return rb - ra;
    });
    var totalLessons = parts.length || 1;
    var readyPct = Math.min(100, Math.round(((mastered + started * 0.25) / totalLessons) * 100));
    return {
      totalLessons: parts.length,
      mastered: mastered,
      started: started,
      weakCount: weakKeys.length,
      wkWrongCount: Object.keys(wkWrong || {}).length,
      readyPct: readyPct,
      topWeak: list.slice(0, 4)
    };
  }

  function runExternalSearch(q, host) {
    var query = String(q || "").trim();
    if (!query || extBusy) return;
    extQuery = query;
    extBusy = true;
    extResults = [];
    extBrief = "";
    render(host);

    var frUrl = "https://fr.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(query.replace(/\s+/g, "_"));
    var arUrl = "https://ar.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(query.replace(/\s+/g, "_"));
    var pmUrl = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=3&term=" + encodeURIComponent(query);

    var reqs = [
      w.fetch(frUrl).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      w.fetch(arUrl).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      w.fetch(pmUrl).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ];

    Promise.all(reqs).then(function (res) {
      var fr = res[0], ar = res[1], pm = res[2];
      var out = [];
      if (fr && fr.extract) {
        out.push({ src: "Wikipedia FR", title: fr.title || query, text: fr.extract, url: (fr.content_urls && fr.content_urls.desktop && fr.content_urls.desktop.page) || "" });
      }
      if (ar && ar.extract) {
        out.push({ src: "Wikipedia AR", title: ar.title || query, text: ar.extract, url: (ar.content_urls && ar.content_urls.desktop && ar.content_urls.desktop.page) || "" });
      }
      var ids = (pm && pm.esearchresult && pm.esearchresult.idlist) || [];
      function finishWithAI() {
        extResults = out;
        var ctxText = out.map(function (o) { return "[" + o.src + "] " + o.title + ": " + String(o.text || "").slice(0, 400); }).join("\n");
        var prompt = "المصطلح الطبي: «" + query + "».\n" +
          (ctxText ? ("مقتطفات من مصادر خارجية:\n" + ctxText + "\n") : "") +
          "لخّص هالموضوع لطالب تمريض LT في لبنان: 1) التعريف السريع بالعربي والفرنسي 2) العلامات السريرية والإنذار 3) التصرّف التمريضي 4) سؤال محتمل بالامتحان الرسمي.";
        askAI(prompt, "أنت أ. عثمان + أ. عصام تشرحان مصدراً طبياً خارجياً بدقة امتحان الـ LT.", function (txt, err) {
          extBusy = false;
          extBrief = txt || err || "";
          render(host);
        });
      }
      if (ids.length) {
        var sumUrl = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=" + ids.join(",");
        w.fetch(sumUrl).then(function (r) { return r.ok ? r.json() : null; }).then(function (sj) {
          var resMap = (sj && sj.result) || {};
          for (var i = 0; i < ids.length; i++) {
            var item = resMap[ids[i]];
            if (item && item.title) {
              out.push({ src: "PubMed", title: item.title, text: (item.fulljournalname || item.source || "") + (item.pubdate ? " (" + item.pubdate + ")" : ""), url: "https://pubmed.ncbi.nlm.nih.gov/" + ids[i] + "/" });
            }
          }
          finishWithAI();
        }).catch(finishWithAI);
      } else {
        finishWithAI();
      }
    }).catch(function () {
      extBusy = false;
      render(host);
    });
  }

  function localParseLesson(rawTitle, rawText) {
    var lines = String(rawText || "").split(/\n+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 12; });
    var summary = lines.slice(0, 4).join("\n• ");
    var frMatches = String(rawText || "").match(/\b[A-ZÀ-ÿ][a-zà-ÿ\-]{3,}(?:\s+[a-zà-ÿ\-]{3,})?/g) || [];
    var uniqFr = [];
    for (var i = 0; i < frMatches.length && uniqFr.length < 8; i++) {
      if (uniqFr.indexOf(frMatches[i]) < 0) uniqFr.push(frMatches[i]);
    }
    var qs = [];
    if (lines.length >= 2) {
      qs.push({
        q: "حسب النص المستورد عن «" + (rawTitle || "الدرس") + "»، أي عبارة أدقّ؟",
        o: [lines[0].slice(0, 90), "لا توجد أي علاقة سريرية أو تمريضية", "يُمنع تطبيق أي مراقبة للمريض"],
        a: 0,
        x: lines[0].slice(0, 140)
      });
    }
    return {
      id: "imp_" + Date.now(),
      title: rawTitle || "درس مستورد",
      summary: summary ? "• " + summary : rawText.slice(0, 260),
      terms: uniqFr,
      qs: qs,
      ts: Date.now()
    };
  }

  function importTextOrFile(rawTitle, rawText, host) {
    var txt = String(rawText || "").trim();
    if (!txt || impBusy) return;
    impBusy = true;
    impStatus = "⏳ عم نحلّل المحتوى ونستخرج الملخص والأسئلة…";
    render(host);

    if (txt.charAt(0) === "[" || txt.charAt(0) === "{") {
      try {
        var parsed = JSON.parse(txt);
        var qArr = Array.isArray(parsed) ? parsed : (parsed.qs || parsed.questions || []);
        var item = {
          id: "imp_" + Date.now(),
          title: (parsed.title || rawTitle || "ملف JSON مستورد"),
          summary: parsed.summary || ("تم استيراد " + qArr.length + " سؤال بصيغة JSON."),
          terms: parsed.terms || [],
          qs: qArr.filter(function (q) { return q && q.q && q.o && q.o.length >= 2; }),
          ts: Date.now()
        };
        var list0 = lsGet(IMP_K, []);
        list0.unshift(item);
        lsSet(IMP_K, list0.slice(0, 20));
        try { d.dispatchEvent(new CustomEvent("nursin:import-update")); } catch (e) {}
        impBusy = false;
        impStatus = "✅ تم استيراد «" + item.title + "» بنجاح!";
        render(host);
        return;
      } catch (e) {}
    }

    var prompt = "عنوان الدرس: " + (rawTitle || "درس تمريض") + "\nالنص:\n" + txt.slice(0, 3000) +
      "\n\nأعد لي JSON فقط بهذا الشكل الدقيق (بدون markdown extra):\n" +
      '{"title":"عنوان مختصر","summary":"ملخص مرتب بـ 4 نقاط بالعربي اللبناني","terms":["مصطلح فرنسي - معناه"],"qs":[{"q":"سؤال اختيار من متعدد مستوى LT","o":["خيار صحيح","خيار خطأ 1","خيار خطأ 2"],"a":0,"x":"تعليل قصير"}]}';
    askAI(prompt, "أنت محرّر مناهج LT تمريضي. أرجع JSON صالح فقط.", function (ans) {
      var savedItem = null;
      if (ans) {
        try {
          var m = ans.match(/\{[\s\S]*\}/);
          if (m) {
            var j = JSON.parse(m[0]);
            if (j && j.summary) {
              savedItem = {
                id: "imp_" + Date.now(),
                title: j.title || rawTitle || "درس مستورد ذكياً",
                summary: String(j.summary),
                terms: Array.isArray(j.terms) ? j.terms : [],
                qs: Array.isArray(j.qs) ? j.qs : [],
                ts: Date.now()
              };
            }
          }
        } catch (e) {}
      }
      if (!savedItem) savedItem = localParseLesson(rawTitle, txt);
      var list = lsGet(IMP_K, []);
      list.unshift(savedItem);
      lsSet(IMP_K, list.slice(0, 20));
      try { d.dispatchEvent(new CustomEvent("nursin:import-update")); } catch (e) {}
      impBusy = false;
      impStatus = "✅ تم حفظ «" + savedItem.title + "» بملفاتك المستوردة (" + (savedItem.qs ? savedItem.qs.length : 0) + " أسئلة)!";
      render(host);
    });
  }

  function render(host) {
    if (!host) return;
    lastHost = host;
    injectCss();
    var html = '<div class="sl-wrap">';
    html += '<div class="sl-tabs">' +
      '<button type="button" class="sl-tab' + (tab === "analyze" ? " on" : "") + '" data-sltab="analyze">📊 محلّل مستواك</button>' +
      '<button type="button" class="sl-tab' + (tab === "external" ? " on" : "") + '" data-sltab="external">🌐 مصادر خارجية لايف</button>' +
      '<button type="button" class="sl-tab' + (tab === "import" ? " on" : "") + '" data-sltab="import">📥 استيراد دروس وأسئلة</button>' +
    "</div>";

    if (tab === "analyze") {
      var A = gatherAnalytics();
      html += '<div class="sl-card">' +
        '<div class="sl-kpis">' +
          '<div class="sl-kpi"><b>' + A.readyPct + '%</b><small>جاهزية الـ LT</small></div>' +
          '<div class="sl-kpi"><b>' + A.mastered + '/' + A.totalLessons + '</b><small>دروس متقنة</small></div>' +
          '<div class="sl-kpi"><b>' + (A.weakCount + A.wkWrongCount) + '</b><small>نقاط ضعف نشطة</small></div>' +
        "</div>" +
        '<b style="font-size:13.5px">🎯 أكثر المواد يلي محتاجة تركيز هلق:</b>' +
        '<div style="display:grid;gap:6px;margin:8px 0 10px">' +
          A.topWeak.map(function (s) {
            return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:12px;background:rgba(15,118,110,.07)"><span><b>' + esc(s.name) + '</b> <small>(' + s.mastered + '/' + s.total + ' متقن)</small></span><span class="sl-badge">أخطاء: ' + s.wrong + "</span></div>";
          }).join("") +
        "</div>" +
        '<button type="button" class="btn pri sm" id="sl-gen-plan"' + (aiBusy ? " disabled" : "") + ">" + (aiBusy ? "⏳ عم نحضّر روشتة الإنقاذ…" : "🧠 ولّد روشتة إنقاذ ذكية") + "</button>" +
        (aiPlanText ? '<div class="sl-pre">' + esc(aiPlanText) + "</div>" + '<p class="small" style="margin:6px 0 0">📌 انحطت عالرئيسية كتزام اليوم.</p>' : "") +
      "</div>";
    } else if (tab === "external") {
      html += '<div class="sl-card">' +
        '<p class="small" style="margin:0 0 8px">ابحث بأي مصطلح طبي (فرنسي أو إنجليزي أو عربي) — الموقع بيسحب من <b>Wikipedia FR/AR + PubMed</b> وبيلخّصه لك بمستوى الـ LT:</p>' +
        '<div class="sl-row" style="margin-bottom:8px">' +
          '<input type="text" class="sl-inp" id="sl-ext-q" style="flex:1" value="' + esc(extQuery) + '" placeholder="مثال: Infarctus du myocarde أو Choc anaphylactique…">' +
          '<button type="button" class="btn pri sm" id="sl-ext-go"' + (extBusy ? " disabled" : "") + ">" + (extBusy ? "⏳ جاري الجلب…" : "🔍 اجلب ولخّص") + "</button>" +
        "</div>" +
        '<div class="sl-row">' +
          ["Infarctus du myocarde", "Score de Glasgow", "Choc anaphylactique", "Insuffisance rénale"].map(function (ex) {
            return '<button type="button" class="sl-tab" data-slext="' + esc(ex) + '">' + esc(ex) + "</button>";
          }).join("") +
        "</div>" +
        (extBrief ? '<div class="sl-pre"><b>👨‍🏫 ملخص الأساتذة للـ LT:</b>\n' + esc(extBrief) + "</div>" : "") +
        extResults.map(function (r) {
          return '<div class="sl-src"><span class="sl-badge">' + esc(r.src) + '</span> <b style="font-size:13px">' + esc(r.title) + '</b><p class="small" style="margin:5px 0">' + esc(String(r.text || "").slice(0, 260)) + '</p>' +
            (r.url ? '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(r.url) + '">المصدر الأصلي ↗</a>' : "") +
          "</div>";
        }).join("") +
      "</div>";
    } else {
      var imps = lsGet(IMP_K, []);
      html += '<div class="sl-card">' +
        '<p class="small" style="margin:0 0 8px">الصق نص محاضرة / تلخيص، أو ارفع ملف (<b>.txt / .md / .json / .csv</b>)، والموقع بيحوّله تلقائياً لملخص + مصطلحات + كويز محفوظ بجهازك:</p>' +
        '<input type="text" class="sl-inp" id="sl-imp-title" placeholder="عنوان الدرس (اختياري)…" style="margin-bottom:8px">' +
        '<textarea class="sl-ta" id="sl-imp-txt" rows="4" placeholder="الصق نص المحاضرة أو JSON هون…"></textarea>' +
        '<div class="sl-row" style="margin-top:8px">' +
          '<input type="file" id="sl-imp-file" accept=".txt,.md,.json,.csv" style="font-size:12px">' +
          '<button type="button" class="btn pri sm" id="sl-imp-go"' + (impBusy ? " disabled" : "") + ">" + (impBusy ? "⏳ جاري التحليل…" : "✨ استيراد وتحويل ذكي") + "</button>" +
        "</div>" +
        (impStatus ? '<p class="small" style="margin:8px 0 0;font-weight:800">' + esc(impStatus) + "</p>" : "") +
      "</div>";
      if (imps.length) {
        imps.forEach(function (it, idx) {
          html += '<div class="sl-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
              '<b style="font-size:14px">📘 ' + esc(it.title) + "</b>" +
              '<div class="sl-row">' +
                '<button type="button" class="btn sm" data-slcopy="' + idx + '">📋 نسخ JSON</button>' +
                '<button type="button" class="btn sm" data-sldel="' + idx + '">🗑️</button>' +
              "</div>" +
            "</div>" +
            '<div class="sl-pre">' + esc(it.summary || "") + "</div>" +
            (it.terms && it.terms.length ? '<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">' + it.terms.map(function (t) { return '<span class="sl-badge">' + esc(t) + "</span>"; }).join("") + "</div>" : "") +
            (it.qs && it.qs.length ? '<div style="margin-top:10px">' + it.qs.map(function (q, qi) {
              var ak = idx + ":" + qi, pk = impAnswerState[ak];
              return '<div class="sl-src"><b>🎯 ' + esc(q.q) + "</b>" +
                (q.o || []).map(function (op, oi) {
                  var st = pk == null ? "" : (oi === q.a ? "background:rgba(16,185,129,.22);border-color:#10b981;" : (oi === pk ? "background:rgba(239,68,68,.18);border-color:#ef4444;" : ""));
                  return '<button type="button" class="trio-qopt" style="margin-top:5px;' + st + '" data-slqo="' + ak + ":" + oi + '"' + (pk != null ? " disabled" : "") + ">" + esc(op) + "</button>";
                }).join("") +
                (pk != null ? '<p class="small" style="margin:5px 0 0;font-weight:700">' + (pk === q.a ? "✅ صح! " : "❌ ") + esc(q.x || "") + "</p>" : "") +
              "</div>";
            }).join("") + "</div>" : "") +
          "</div>";
        });
      }
    }
    html += "</div>";
    host.innerHTML = html;

    host.onclick = function (e) {
      var tb = e.target.closest && e.target.closest("[data-sltab]");
      if (tb) { tab = tb.getAttribute("data-sltab") || "analyze"; render(host); return; }
      var ex = e.target.closest && e.target.closest("[data-slext]");
      if (ex) { runExternalSearch(ex.getAttribute("data-slext"), host); return; }
      var qbtn = e.target.closest && e.target.closest("[data-slqo]");
      if (qbtn) {
        var ps = qbtn.getAttribute("data-slqo").split(":");
        var ak = ps[0] + ":" + ps[1];
        if (impAnswerState[ak] == null) {
          var pickI = +ps[2];
          impAnswerState[ak] = pickI;
          var impList = lsGet(IMP_K, []), impItem = impList[+ps[0]], impQ = impItem && impItem.qs && impItem.qs[+ps[1]];
          if (impQ) {
            var qid = "imp_" + (impItem.id || ps[0]) + "_" + ps[1];
            var ok = pickI === impQ.a;
            try {
              if (w.Weak && w.Weak.record) w.Weak.record({ id: qid, t: impItem.title || "smart-lab" }, ok);
              else {
                var WK = "nursin_weak_v1", wd = lsGet(WK, null);
                if (!wd || typeof wd.items !== "object" || !wd.items) wd = { v: 1, items: {} };
                var it = wd.items[qid];
                if (!ok) {
                  if (!it) it = wd.items[qid] = { t: impItem.title || "smart-lab", miss: 0, streak: 0 };
                  it.miss = (it.miss | 0) + 1; it.streak = 0; it.last = Date.now();
                  lsSet(WK, wd);
                } else if (it) {
                  it.streak = (it.streak | 0) + 1; it.last = Date.now();
                  if (it.streak >= 2) delete wd.items[qid];
                  lsSet(WK, wd);
                }
              }
            } catch (e2) {}
          }
          render(host);
        }
        return;
      }
      var cpy = e.target.closest && e.target.closest("[data-slcopy]");
      if (cpy) {
        var list = lsGet(IMP_K, []), item = list[+cpy.getAttribute("data-slcopy")];
        if (item && w.navigator && w.navigator.clipboard) {
          w.navigator.clipboard.writeText(JSON.stringify(item, null, 2));
          impStatus = "✅ تم نسخ JSON للذاكرة.";
          render(host);
        }
        return;
      }
      var del = e.target.closest && e.target.closest("[data-sldel]");
      if (del) {
        var list2 = lsGet(IMP_K, []);
        list2.splice(+del.getAttribute("data-sldel"), 1);
        lsSet(IMP_K, list2);
        try { d.dispatchEvent(new CustomEvent("nursin:import-update")); } catch (e) {}
        render(host);
        return;
      }
    };

    var gp = d.getElementById("sl-gen-plan");
    if (gp) gp.onclick = function () {
      if (aiBusy) return;
      var A = gatherAnalytics();
      aiBusy = true; render(host);
      var prompt = "إحصائيات الطالب على nursin.store:\n- الجاهزية: " + A.readyPct + "%\n- الدروس المتقنة: " + A.mastered + " من " + A.totalLessons + "\n- نقاط الضعف المسجلة: " + (A.weakCount + A.wkWrongCount) + "\n- أكثر مواد فيها فجوات: " + A.topWeak.map(function (s) { return s.name + " (" + s.mastered + "/" + s.total + ", أخطاء:" + s.wrong + ")"; }).join("، ") +
        "\nاعطِ الطالب «روشتة إنقاذ ذكية» لليوم والأسبوع: 1) شو يبدأ فوراً وليش 2) تقسيم 45 دقيقة مذاكرة 3) نصيحة LT دقيقة.";
      askAI(prompt, "أنت المستشار الأكاديمي الذكي (إيفي + عثمان) لمنصة nursin.store.", function (txt, err) {
        aiBusy = false; aiPlanText = txt || err || ""; render(host);
        if (txt && String(txt).indexOf("صار في مشكلة") !== 0) { try { w.localStorage.setItem("nursin_rx_v1", JSON.stringify({ at: Date.now(), text: String(txt).slice(0, 3000), said: false })); } catch (e) {} }
      });
    };

    var eg = d.getElementById("sl-ext-go");
    if (eg) eg.onclick = function () {
      var qEl = d.getElementById("sl-ext-q");
      runExternalSearch(qEl ? qEl.value : "", host);
    };
    var eq = d.getElementById("sl-ext-q");
    if (eq) eq.onkeydown = function (e) { if (e.key === "Enter") runExternalSearch(eq.value, host); };

    var ig = d.getElementById("sl-imp-go");
    if (ig) ig.onclick = function () {
      var tEl = d.getElementById("sl-imp-title"), xEl = d.getElementById("sl-imp-txt");
      importTextOrFile(tEl ? tEl.value : "", xEl ? xEl.value : "", host);
    };
    var ifile = d.getElementById("sl-imp-file");
    if (ifile) ifile.onchange = function () {
      var f = ifile.files && ifile.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var tEl = d.getElementById("sl-imp-title");
        importTextOrFile((tEl && tEl.value) || f.name.replace(/\.[^.]+$/, ""), rd.result, host);
      };
      rd.readAsText(f);
    };
  }

  w.NursinSmartLab = { render: render };
  d.addEventListener("nursin:sync", function () {
    if (lastHost && d.body && d.body.contains(lastHost)) render(lastHost);
  });
})(window, document);
