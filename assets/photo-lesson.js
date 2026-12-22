/* 📸 أضف درس من صورة — صوّر صفحة الدفتر أو الكتاب (أو الصق النص) وبيتحوّل فوراً لدرس مرتّب + خلاصة + كويز تفاعلي محفوظ بالموقع. ES5 (iOS 12+). */
(function (w, d) {
  "use strict";
  var SK = "nursin_custom_lessons_v1";
  var API = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";
  var TESS_URL = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
  var st = {
    subj: "medsurg",
    title: "",
    raw: "",
    imgData: "",
    busy: false,
    status: "",
    openId: "",
    qAns: {}
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function list() { var a = lsGet(SK); return Array.isArray(a) ? a : []; }
  function saveList(a) { lsSet(SK, a.slice(0, 30)); }

  function css() {
    if (d.getElementById("plcss")) return;
    var s = d.createElement("style"); s.id = "plcss";
    s.textContent =
      ".plcard{background:var(--card,#fff);border:1px solid rgba(127,127,127,.22);border-radius:16px;padding:15px;margin-bottom:14px}" +
      ".plhd{margin:0 0 6px;font-size:19px;font-weight:800}" +
      ".pldrop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:18px 12px;border:2px dashed rgba(15,118,110,.45);border-radius:14px;background:rgba(15,118,110,.06);cursor:pointer;text-align:center;margin:10px 0}" +
      ".plprev{max-width:100%;max-height:220px;border-radius:12px;border:1px solid rgba(127,127,127,.25);margin:8px auto;display:block;object-fit:contain}" +
      ".plinp,.plta,.plsel{width:100%;box-sizing:border-box;font:inherit;font-size:14.5px;padding:10px 12px;border-radius:12px;border:1px solid rgba(127,127,127,.32);background:transparent;color:inherit;margin:6px 0}" +
      ".plta{min-height:110px;line-height:1.65}" +
      ".plstat{padding:9px 12px;border-radius:12px;background:rgba(14,165,233,.1);border:1px solid rgba(14,165,233,.3);font-size:13.5px;margin:8px 0}" +
      ".plitem{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 13px;border-radius:14px;border:1px solid rgba(127,127,127,.22);margin:8px 0;background:var(--card,#fff)}" +
      ".plsec{padding:10px 12px;border-radius:12px;background:rgba(15,118,110,.06);border:1px solid rgba(15,118,110,.2);margin:8px 0;line-height:1.75;font-size:14.5px}" +
      ".plq{padding:10px 12px;border-radius:12px;border:1px solid rgba(127,127,127,.24);margin:8px 0}" +
      ".plopt{display:block;width:100%;text-align:right;padding:9px 11px;margin:5px 0;border-radius:10px;border:1px solid rgba(127,127,127,.3);background:var(--card,#fff);color:inherit;font:inherit;font-size:14px;cursor:pointer}" +
      ".plopt.ok{border-color:#16a34a;background:rgba(22,163,74,.14);font-weight:700}" +
      ".plopt.bad{border-color:#dc2626;background:rgba(220,38,38,.12)}";
    (d.head || d.body).appendChild(s);
  }

  function loadTess() {
    if (w.Tesseract) return Promise.resolve(w.Tesseract);
    return new Promise(function (res, rej) {
      var s = d.createElement("script");
      s.src = TESS_URL;
      s.onload = function () { if (w.Tesseract) res(w.Tesseract); else rej(new Error("no tess")); };
      s.onerror = function () { rej(new Error("net")); };
      d.head.appendChild(s);
    });
  }

  function shrinkThumb(file) {
    return new Promise(function (res) {
      try {
        var u = URL.createObjectURL(file), im = new Image();
        im.onload = function () {
          var max = 720, rw = im.width, rh = im.height;
          if (rw > max || rh > max) {
            if (rw >= rh) { rh = Math.round(rh * max / rw); rw = max; }
            else { rw = Math.round(rw * max / rh); rh = max; }
          }
          var cv = d.createElement("canvas"); cv.width = rw; cv.height = rh;
          cv.getContext("2d").drawImage(im, 0, 0, rw, rh);
          URL.revokeObjectURL(u);
          res(cv.toDataURL("image/jpeg", 0.72));
        };
        im.onerror = function () { URL.revokeObjectURL(u); res(""); };
        im.src = u;
      } catch (e) { res(""); }
    });
  }

  function runOcr(root, file) {
    st.busy = true;
    st.status = "📸 عم نقرأ الكلام من الصورة (عربي + فرنسي)… أول مرّة بتاخد ثواني قليلة.";
    render(root);
    shrinkThumb(file).then(function (thumb) {
      st.imgData = thumb || "";
      return loadTess().then(function (T) {
        return T.recognize(file, "ara+fra+eng", {
          logger: function (m) {
            if (m && m.status === "recognizing text" && typeof m.progress === "number") {
              var pct = Math.round(m.progress * 100);
              var el = d.getElementById("plstat");
              if (el) el.textContent = "🔍 جاري استخراج النص من الصورة: " + pct + "%";
            }
          }
        });
      });
    }).then(function (out) {
      var txt = (out && out.data && out.data.text) ? String(out.data.text).trim() : "";
      st.busy = false;
      if (txt.length >= 10) {
        st.raw = (st.raw ? st.raw + "\n\n" : "") + txt;
        st.status = "✅ استخرجنا النص من الصورة! راجعه بسرعة واكبس «✨ حوّل لدرس + كويز» تحت.";
      } else {
        st.status = "⚠️ الصورة مش واضحة كفاية للاستخراج التلقائي — فيك تنسخ النص من الآيفون (Live Text) وتلصقه بالمربع تحت.";
      }
      render(root);
    }).catch(function () {
      st.busy = false;
      st.status = "⚠️ ما قدرنا نحمّل محرّك قراءة الصور هلّق — الصق النص مباشرة بالمربع تحت (أو جرّب مرّة تانية).";
      render(root);
    });
  }

  function parseJsonBlock(txt) {
    var s = String(txt || "").trim();
    var m = s.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try { return JSON.parse(m[0]); } catch (e) { return null; }
  }

  function buildLesson(root) {
    var raw = String(st.raw || "").trim();
    if (raw.length < 20) {
      st.status = "✍️ ارفع صورة واضحة أو الصق نص الدرس أوّل (على الأقل سطرين).";
      render(root);
      return;
    }
    st.busy = true;
    st.status = "🧑‍🏫 الأستاذ عثمان عم يرتّب الدرس ويجهّز خلاصة + أسئلة كويز…";
    render(root);
    var SB = (w.NLESSONS && w.NLESSONS.subjects) || {};
    var sbName = (SB[st.subj] && SB[st.subj].ar) ? SB[st.subj].ar : st.subj;
    var prompt =
      "إنت الأستاذ عثمان (مدرّس تمريض LT بلبنان). الطالب رفع صورة/نص درس لمادة «" + sbName + "».\n" +
      "صحّح أي أخطاء OCR إن وجدت ورتّب الدرس بدون ما تحذف المعلومات الأساسية، ورجّعلي JSON صالح فقط (بلا أي كلام قبله أو بعده، وبلا ```json) بهالشكل بالضبط:\n" +
      '{"title":"عنوان واضح للدرس","summary":"خلاصة سريعة للامتحان بـ 3 نقاط","sections":[{"h":"عنوان فقرة","pts":["نقطة 1 مع المصطلح الفرنسي","نقطة 2"]}],"quiz":[{"q":"سؤال واقعي من الدرس","o":["خيار 1","خيار 2","خيار 3"],"a":0,"x":"شرح قصير ليش صح"}]}\n' +
      "اعمل 3 إلى 4 أسئلة كويز واقعية من النص فقط.\n\nالنص المستخرج:\n" + raw.slice(0, 6500);

    w.NursinAIFetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", text: prompt }], context: w.Osman && w.Osman.persona ? w.Osman.persona() : "" })
    }).then(function (r) { if (!r.ok) throw 1; return r.json(); }).then(function (j) {
      var obj = parseJsonBlock(j && j.text ? j.text : "");
      if (!obj || !obj.title) {
        obj = {
          title: st.title.trim() || ("درس مضاف — " + sbName),
          summary: raw.slice(0, 260),
          sections: [{ h: "محتوى الدرس", pts: raw.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 20) }],
          quiz: []
        };
      }
      var item = {
        id: "cl_" + Date.now(),
        subj: st.subj,
        subjAr: sbName,
        title: st.title.trim() || obj.title,
        summary: obj.summary || "",
        sections: Array.isArray(obj.sections) ? obj.sections : [],
        quiz: Array.isArray(obj.quiz) ? obj.quiz : [],
        img: st.imgData && st.imgData.length < 180000 ? st.imgData : "",
        at: Date.now()
      };
      var arr = list();
      arr.unshift(item);
      saveList(arr);
      st.busy = false;
      st.title = "";
      st.raw = "";
      st.imgData = "";
      st.openId = item.id;
      st.qAns = {};
      st.status = "✅ انضاف الدرس «" + item.title + "» وصار جاهز للدراسة والكويز تحت!";
      render(root);
    }).catch(function () {
      var item = {
        id: "cl_" + Date.now(),
        subj: st.subj,
        subjAr: sbName,
        title: st.title.trim() || ("درس محفوظ — " + sbName),
        summary: "درس محفوظ محلياً من نصّك/صورتك.",
        sections: [{ h: "نص الدرس", pts: raw.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 25) }],
        quiz: [],
        img: st.imgData && st.imgData.length < 180000 ? st.imgData : "",
        at: Date.now()
      };
      var arr = list();
      arr.unshift(item);
      saveList(arr);
      st.busy = false;
      st.openId = item.id;
      st.status = "✅ انحفظ الدرس محلياً! (تعذّر ترتيب الذكاء الاصطناعي مؤقتاً، بس الدرس محفوظ وجاهز).";
      render(root);
    });
  }

  function lessonHtmlCode(it) {
    var secs = (it.sections || []).map(function (sc) {
      return "<h3>" + esc(sc.h) + "</h3><ul>" + (sc.pts || []).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>";
    }).join("");
    return '<details class="topic"><summary>' + esc(it.title) + '</summary><div class="tbody">' + secs + "</div></details>";
  }

  function renderViewer(it) {
    var secsH = (it.sections || []).map(function (sc) {
      return '<div class="plsec"><b style="display:block;margin-bottom:4px">📌 ' + esc(sc.h) + '</b><ul style="margin:0;padding-inline-start:18px">' +
        (sc.pts || []).map(function (p) { return '<li style="margin:4px 0">' + esc(p) + '</li>'; }).join("") + '</ul></div>';
    }).join("");
    var qH = (it.quiz || []).length ? '<h3 style="margin:14px 0 6px;font-size:16px">📝 كويز سريع على هالدرس (' + it.quiz.length + ' أسئلة)</h3>' +
      it.quiz.map(function (q, qi) {
        var pk = st.qAns[it.id + ":" + qi];
        return '<div class="plq"><p style="margin:0 0 6px;font-weight:700">' + (qi + 1) + ') ' + esc(q.q) + '</p>' +
          (q.o || []).map(function (op, oi) {
            var c = pk == null ? "" : (oi === q.a ? " ok" : (oi === pk ? " bad" : ""));
            return '<button type="button" class="plopt' + c + '" data-plq="' + qi + '" data-plo="' + oi + '"' + (pk != null ? ' disabled' : '') + '>' + esc(op) + '</button>';
          }).join("") +
          (pk != null ? '<p class="small" style="margin:6px 0 0;color:' + (pk === q.a ? '#15803d' : '#b91c1c') + '">' + (pk === q.a ? '✅ صح! ' : '❌ الجواب الصح: ' + esc(q.o[q.a]) + ' — ') + esc(q.x || '') + '</p>' : '') +
          '</div>';
      }).join("") : "";
    return '<div class="plcard" style="border-color:#0f766e">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
      '<div><small style="opacity:.75">' + esc(it.subjAr || it.subj) + '</small><h2 class="plhd" style="margin:2px 0 0">📖 ' + esc(it.title) + '</h2></div>' +
      '<button type="button" class="btn sm" data-plclose="1">❌ إغلاق</button></div>' +
      (it.summary ? '<div class="plsec" style="background:rgba(245,158,11,.1);border-color:rgba(245,158,11,.35)"><b>⚡ خلاصة سريعة:</b><br>' + esc(it.summary).replace(/\n/g, "<br>") + '</div>' : '') +
      secsH +
      (it.img ? '<details style="margin:8px 0"><summary class="small" style="cursor:pointer;font-weight:700">🖼️ عرض صورة الصفحة الأصلية</summary><img class="plprev" src="' + it.img + '" alt="صورة الدرس"></details>' : '') +
      qH +
      '<p style="margin:12px 0 0;display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="btn sm" data-plcopy="' + esc(it.id) + '">📋 نسخ كود HTML للدرس</button>' +
      '<button type="button" class="btn sm" data-pldel="' + esc(it.id) + '" style="color:#dc2626">🗑️ حذف الدرس</button></p></div>';
  }

  function render(root) {
    css();
    var SB = (w.NLESSONS && w.NLESSONS.subjects) || {
      medsurg: { ar: "Med-Surg" }, cardio: { ar: "القلب" }, neuro: { ar: "الأعصاب" },
      pharma: { ar: "الأدوية" }, rea: { ar: "الإنعاش" }, geri: { ar: "الشيخوخة" },
      comm: { ar: "صحة المجتمع" }, prev: { ar: "الصحة الوقائية" }, law: { ar: "القانون" },
      mgmt: { ar: "الإدارة" }, quality: { ar: "الجودة" }
    };
    var opts = Object.keys(SB).map(function (k) {
      return '<option value="' + esc(k) + '"' + (st.subj === k ? ' selected' : '') + '>' + esc((SB[k].e || "📚") + " " + (SB[k].ar || k)) + '</option>';
    }).join("");
    var arr = list();
    var active = null;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === st.openId) { active = arr[i]; break; }

    var listH = arr.length ? arr.map(function (it) {
      return '<div class="plitem"><div><b>📖 ' + esc(it.title) + '</b><small style="display:block;opacity:.75">' + esc(it.subjAr || it.subj) + ' · ' + ((it.quiz || []).length) + ' أسئلة كويز</small></div>' +
        '<button type="button" class="btn sm pri" data-plopen="' + esc(it.id) + '">افتح ←</button></div>';
    }).join("") : '<p class="small">لسّا ما ضفت دروس من صور — جرّب ترفع صورة صفحة فوق وهتنحفظ هون دغري.</p>';

    root.innerHTML =
      (active ? renderViewer(active) : '') +
      '<div class="plcard"><h1 class="plhd">📸 أضف درس من صورة (مباشرة بالموقع)</h1>' +
      '<p class="small" style="margin:0 0 8px">صوّر صفحة الدفتر أو الكتاب (أو الصق النص)، والأستاذ عثمان بيرتّبلك ياها دغري كدرس كامل مع خلاصة وكويز!</p>' +
      '<label class="small" style="font-weight:700">1) اختار المادة:</label><select class="plsel" id="plsubj">' + opts + '</select>' +
      '<label class="small" style="font-weight:700">2) عنوان الدرس (اختياري — عثمان بيقترحه لحاله):</label><input class="plinp" id="pltitle" type="text" placeholder="مثلاً: درس الصدمة الإنتانية…" value="' + esc(st.title) + '">' +
      '<label class="pldrop"><input type="file" id="plfile" accept="image/*" hidden><span style="font-size:26px">📷</span><b>اضغط لتصوير أو اختيار صورة الصفحة</b><small style="opacity:.78">بيقرا العربي والفرنسي تلقائياً (أو أضف أكتر من صورة ورا بعض)</small></label>' +
      (st.imgData ? '<img class="plprev" src="' + st.imgData + '" alt="معاينة الصورة">' : '') +
      (st.status ? '<div class="plstat" id="plstat">' + esc(st.status) + '</div>' : '') +
      '<label class="small" style="font-weight:700">3) النص المستخرج (أو الصق النص هون مباشرة):</label>' +
      '<textarea class="plta" id="plraw" placeholder="النص بيطلع هون لحاله بعد اختيار الصورة، أو فيك تلصقه مباشرة من الآيفون…">' + esc(st.raw) + '</textarea>' +
      '<p style="margin:8px 0 0;display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="btn pri" id="plgo"' + (st.busy ? ' disabled' : '') + '>' + (st.busy ? '⏳ عم يتجهّز…' : '✨ حوّل لدرس + خلاصة + كويز') + '</button>' +
      (st.raw ? '<button type="button" class="btn" id="plclr">🗑️ مسح</button>' : '') +
      '</p></div>' +
      '<div class="plcard"><h2 class="plhd" style="font-size:17px">📚 دروسك المضافة من صور (' + arr.length + ')</h2>' + listH + '</div>';

    var sel = d.getElementById("plsubj"); if (sel) sel.onchange = function () { st.subj = this.value; };
    var ttl = d.getElementById("pltitle"); if (ttl) ttl.oninput = function () { st.title = this.value; };
    var rawEl = d.getElementById("plraw"); if (rawEl) rawEl.oninput = function () { st.raw = this.value; };
    var fl = d.getElementById("plfile");
    if (fl) fl.onchange = function () { if (this.files && this.files[0]) runOcr(root, this.files[0]); };
    var go = d.getElementById("plgo"); if (go) go.onclick = function () { buildLesson(root); };
    var cl = d.getElementById("plclr"); if (cl) cl.onclick = function () { st.raw = ""; st.imgData = ""; st.status = ""; render(root); };

    [].forEach.call(root.querySelectorAll("[data-plopen]"), function (b) {
      b.onclick = function () { st.openId = this.getAttribute("data-plopen"); st.qAns = {}; render(root); w.scrollTo(0, 0); };
    });
    [].forEach.call(root.querySelectorAll("[data-plclose]"), function (b) {
      b.onclick = function () { st.openId = ""; render(root); };
    });
    [].forEach.call(root.querySelectorAll("[data-pldel]"), function (b) {
      b.onclick = function () {
        var id = this.getAttribute("data-pldel");
        saveList(list().filter(function (x) { return x.id !== id; }));
        if (st.openId === id) st.openId = "";
        render(root);
      };
    });
    [].forEach.call(root.querySelectorAll("[data-plcopy]"), function (b) {
      b.onclick = function () {
        var id = this.getAttribute("data-plcopy"), found = null;
        list().forEach(function (x) { if (x.id === id) found = x; });
        if (!found) return;
        var code = lessonHtmlCode(found);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(function () { b.textContent = "✅ اننسخ الكود!"; setTimeout(function () { b.textContent = "📋 نسخ كود HTML للدرس"; }, 1800); });
        }
      };
    });
    [].forEach.call(root.querySelectorAll("[data-plq]"), function (b) {
      b.onclick = function () {
        if (!active) return;
        var qi = +this.getAttribute("data-plq"), oi = +this.getAttribute("data-plo");
        st.qAns[active.id + ":" + qi] = oi;
        render(root);
      };
    });
  }

  function boot() {
    var r = d.getElementById("pl-app");
    if (r) render(r);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window, document);
