(function (w, d) {
  "use strict";
  var PK = "nursin_explan_v1", WK = "nursin_wriex_v1", CK = "nursin_excheat_v1";
  var API = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function norm(s) {
    return String(s || "").toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .replace(/[^a-z0-9\u0621-\u064A]+/g, " ").trim();
  }

  function css() {
    if (d.getElementById("epcss")) return;
    var s = d.createElement("style"); s.id = "epcss";
    s.textContent =
      ".epcard{background:var(--card,#fff);border:1px solid rgba(127,127,127,.2);border-radius:16px;padding:14px;margin-bottom:14px}" +
      ".ephd{margin:0 0 8px;font-size:18px;font-weight:800}" +
      ".epbar{height:10px;border-radius:99px;background:rgba(127,127,127,.18);overflow:hidden;margin:8px 0}" +
      ".epbar i{display:block;height:100%;background:linear-gradient(90deg,#0f766e,#16a34a)}" +
      ".epchips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}" +
      ".epchip{padding:5px 10px;border-radius:999px;border:1px solid rgba(127,127,127,.3);background:transparent;color:inherit;cursor:pointer;font-size:13px}" +
      ".epchip.on{background:#0f766e;color:#fff;border-color:#0f766e}" +
      ".eplpick{margin:6px 0 8px;padding:8px 10px;border-radius:12px;background:rgba(127,127,127,.07);border:1px solid rgba(127,127,127,.18)}" +
      ".eplpick summary{cursor:pointer;font-size:13px;font-weight:700}" +
      ".epday{border-top:1px dashed rgba(127,127,127,.25);padding:8px 0}" +
      ".epday h4{margin:0 0 6px;font-size:14px}" +
      ".epul{margin:0;padding-inline-start:18px;font-size:14px}" +
      ".epul li{margin:5px 0}" +
      ".epul.eplist{list-style:none;padding-inline-start:0}" +
      ".epul.eplist li{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:3px 0}" +
      ".eprevbtn{border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;border-radius:7px;padding:1px 6px;font-size:12px;cursor:pointer;line-height:1.4;flex-shrink:0}" +
      ".eprevbtn.on{background:#16a34a;color:#fff;border-color:#16a34a}" +
      ".epprev{font-size:11px;padding:1px 7px;border-radius:999px;background:rgba(245,158,11,.15);color:#b45309;font-weight:700;white-space:nowrap}" +
      ".epcheat{border:1.5px solid rgba(15,118,110,.38);background:linear-gradient(180deg,rgba(15,118,110,.06),var(--card,#fff))}" +
      ".epcheat-ai{white-space:pre-wrap;font-size:14px;line-height:1.8;padding:11px 12px;border-radius:12px;background:rgba(245,158,11,.09);border:1px solid rgba(245,158,11,.3);margin:8px 0}" +
      ".epcheat-sec{padding:9px 11px;border-radius:12px;background:rgba(15,118,110,.05);border:1px solid rgba(15,118,110,.16);margin:7px 0;font-size:13.5px;line-height:1.7}" +
      ".epta{width:100%;min-height:110px;box-sizing:border-box;font:inherit;font-size:15px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;margin:8px 0}" +
      ".epres{margin-top:10px;padding:10px;border-radius:12px;background:rgba(15,118,110,.07);border:1px solid rgba(15,118,110,.3);font-size:14px;line-height:1.65}" +
      ".epcase{padding:10px;border-radius:12px;background:rgba(124,58,237,.06);border:1px solid rgba(124,58,237,.25);margin:8px 0;font-size:14px;line-height:1.6}" +
      "@media print{body *{visibility:hidden}#ep-cheat-card,#ep-cheat-card *{visibility:visible}#ep-cheat-card{position:absolute;left:0;top:0;width:100%;border:0;box-shadow:none;padding:10px}.ep-noprint{display:none!important}}";
    (d.head || d.body).appendChild(s);
  }

  function todayStr() { return new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10); }
  function daysLeft(dt) {
    if (!dt) return 7;
    var a = Date.parse(todayStr() + "T12:00:00Z"), b = Date.parse(dt + "T12:00:00Z");
    return Math.max(1, Math.min(60, Math.ceil((b - a) / 864e5)));
  }
  function partKey(x, L) {
    return L && L.key ? L.key(x) : (x.s + ":" + (x.l || x.t) + (x.p ? "#" + x.p : ""));
  }
  function pSc(x, L, rm, pq, ln, rt) {
    var pk = partKey(x, L),
      b = x.s + ":" + (x.l || x.t), o = ln[x.href] || null, r = (rt[b] && rt[b].s != null) ? rt[b].s : null;
    if ((L && L.isRead ? L.isRead(x, rm) : !!rm[pk]) || pq[pk] || pq[b] || (o && (o.fd || o.m === 1 || o.ph === "done" || (o.pct != null && o.pct >= 80))) || (r != null && r >= 75)) return 1;
    if ((o && ((o.i | 0) > 0 || (o.ans && Object.keys(o.ans).length))) || (r != null && r >= 35)) return 0.5;
    return 0;
  }
  function examSc(x, cs, revMap, L, rm, pq, ln) {
    var pk = partKey(x, L), b = x.s + ":" + (x.l || x.t);
    if (revMap && revMap[pk]) return 1;
    var rmTs = Math.max(+rm[pk] || 0, x.p ? (+rm[b] || 0) : 0);
    var pqTs = Math.max(+(pq[pk] && pq[pk].t) || 0, +(pq[b] && pq[b].t) || 0);
    var o = ln[x.href] || null;
    var lnFinTs = (o && o.finTs) ? +o.finTs : 0;
    if (rmTs >= cs || pqTs >= cs || lnFinTs >= cs) return 1;
    if (o && (+o.ts || 0) >= cs && ((o.i | 0) > 0 || (o.ans && Object.keys(o.ans).length))) return 0.5;
    return 0;
  }
  function admEx(sk) {
    var M = w.NursinMid, arr = (M && M.EXAMS && M.EXAMS.length) ? M.EXAMS : ((lsGet("nursin_exams_cfg_v1") || {}).list || []),
      td = todayStr(), b = null;
    arr.forEach(function (e) {
      if (e && e.subs && e.subs.indexOf(sk) > -1) {
        if (!b || (e.d >= td && (b.d < td || e.d < b.d))) b = e;
      }
    });
    return b;
  }
  function adminUpcoming(SB) {
    var M = w.NursinMid, arr = (M && M.EXAMS && M.EXAMS.length) ? M.EXAMS : ((lsGet("nursin_exams_cfg_v1") || {}).list || []),
      td = todayStr(), out = { subjs: [], dates: {}, lessons: {}, exams: [], sig: "" }, sigs = [];
    arr.filter(function (e) { return e && e.d && e.d >= td && Array.isArray(e.subs) && e.subs.length; })
      .sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; })
      .forEach(function (e) {
        var addedAny = false;
        e.subs.forEach(function (sk) {
          if (sk === "*" || !SB[sk]) return;
          if (out.subjs.indexOf(sk) < 0) {
            out.subjs.push(sk);
            out.dates[sk] = e.d;
            if (e.lessons && Array.isArray(e.lessons[sk]) && e.lessons[sk].length) {
              out.lessons[sk] = e.lessons[sk].slice();
            }
            addedAny = true;
          }
        });
        if (addedAny) {
          out.exams.push(e);
          sigs.push(e.d + ":" + e.subs.join(",") + ":" + JSON.stringify(e.lessons || {}));
        }
      });
    out.sig = sigs.join("|");
    return out;
  }
  function uniqueLessonsFor(sk, P) {
    var out = [], seen = {};
    P.forEach(function (x) {
      if (x.s !== sk) return;
      var id = x.l || x.t;
      if (seen[id]) return;
      seen[id] = 1;
      out.push({ id: id, n: x.n || id, t: x.t, l: x.l });
    });
    return out;
  }
  function chosenLessons(cfg, sk) {
    if (cfg.lessons && Array.isArray(cfg.lessons[sk]) && cfg.lessons[sk].length) return cfg.lessons[sk];
    var ae0 = admEx(sk);
    return (ae0 && ae0.lessons && Array.isArray(ae0.lessons[sk]) && ae0.lessons[sk].length) ? ae0.lessons[sk] : null;
  }

  function calcPlan(cfg) {
    if (!cfg.dates || typeof cfg.dates !== "object") cfg.dates = {};
    if (!cfg.lessons || typeof cfg.lessons !== "object") cfg.lessons = {};
    if (!cfg.cycleStart || typeof cfg.cycleStart !== "object") cfg.cycleStart = {};
    if (!cfg.rev || typeof cfg.rev !== "object") cfg.rev = {};
    var td = todayStr(),
      def = cfg.date || new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
      NL = w.NLESSONS || {},
      P = ((w.NursinLessons && w.NursinLessons.parts && w.NursinLessons.parts.length) ? w.NursinLessons.parts : (NL.parts || NL.list || [])),
      L = w.NursinLessons,
      rm = L && L.readMap ? L.readMap() : (lsGet("nursin_read_v1") || {}),
      pq = lsGet("nursin_partq_v1") || {},
      ln = lsGet("nursin_learn_v1") || {},
      rt = (lsGet("nursin_ret_v1") || {}).L || {},
      subjs = cfg.subjs && cfg.subjs.length ? cfg.subjs : ["cardio", "neuro"],
      tot = 0, dn = 0, todo = [], minDl = 90, maxDl = 1, byS = {}, byHref = {}, sigParts = [], selMeta = [], cfgDirty = false;
    subjs.forEach(function (sk) {
      var ae0 = admEx(sk);
      if (!cfg.dates[sk] || cfg.dates[sk] < td) cfg.dates[sk] = (ae0 && ae0.d >= td) ? ae0.d : def;
      var dl = daysLeft(cfg.dates[sk]);
      if (dl < minDl) minDl = dl;
      if (dl > maxDl) maxDl = dl;
      var ck = sk + "@" + cfg.dates[sk];
      if (!cfg.cycleStart[ck]) { cfg.cycleStart[ck] = Date.now(); cfgDirty = true; }
      var cs = +cfg.cycleStart[ck] || Date.now();
      var revMap = cfg.rev[ck] || {};
      var al = chosenLessons(cfg, sk);
      sigParts.push(sk + ":" + cfg.dates[sk] + ":" + cs + ":" + (al ? al.slice().sort().join(".") : "all"));
      var m = P.filter(function (x) { return x.s === sk && (!al || al.indexOf(x.l || x.t) > -1); }), sd = 0;
      if (!m.length && al) m = P.filter(function (x) { return x.s === sk; });
      m.forEach(function (x) {
        var sc = examSc(x, cs, revMap, L, rm, pq, ln);
        var prev = pSc(x, L, rm, pq, ln, rt) >= 0.5;
        var pk = partKey(x, L);
        sd += sc;
        byHref[x.href] = { x: x, done: sc >= 1, dl: dl, prev: prev, ck: ck, pk: pk };
        if (sc < 1) todo.push({ x: x, done: false, dl: dl, prev: prev, ck: ck, pk: pk });
      });
      var uls = uniqueLessonsFor(sk, m);
      selMeta.push({ sk: sk, lessons: uls });
      byS[sk] = { dl: dl, pct: m.length ? Math.min(100, Math.round(100 * sd / m.length)) : 0, date: cfg.dates[sk], ck: ck };
      tot += m.length; dn += sd;
    });
    var dl = Math.max(1, minDl === 90 ? 7 : minDl), sig = sigParts.sort().join("|"), days = [];
    var studyCap = Math.max(1, Math.min(14, maxDl));
    var planOk = false;
    if (cfg.plan && cfg.plan.d === td && cfg.plan.sig === sig && Array.isArray(cfg.plan.days) && cfg.plan.days.length) {
      planOk = true;
      for (var di0 = 0; di0 < cfg.plan.days.length; di0++) {
        var row0 = cfg.plan.days[di0] || [];
        for (var j0 = 0; j0 < row0.length; j0++) {
          var it0 = byHref[row0[j0]];
          if (it0 && !it0.done && di0 >= it0.dl) { planOk = false; break; }
        }
        if (!planOk) break;
      }
    }
    if (planOk) {
      days = cfg.plan.days.map(function (arr) {
        return arr.map(function (h) { return byHref[h] || null; }).filter(Boolean);
      }).filter(function (arr) { return arr.length > 0; });
      if (cfgDirty) lsSet(PK, cfg);
    } else {
      var buckets = [];
      for (var b = 0; b < studyCap; b++) buckets.push([]);
      todo.sort(function (a, b) { return a.dl - b.dl; });
      todo.forEach(function (item) {
        var allow = Math.max(1, Math.min(studyCap, item.dl));
        var best = 0;
        for (var k = 1; k < allow; k++) {
          if (buckets[k].length < buckets[best].length) best = k;
        }
        buckets[best].push(item);
      });
      days = buckets.filter(function (arr) { return arr.length > 0; });
      cfg.plan = { d: td, sig: sig, days: days.map(function (arr) { return arr.map(function (it) { return it.x.href; }); }) };
      lsSet(PK, cfg);
    }
    return { tot: tot, done: Math.round(dn * 10) / 10, pct: tot ? Math.min(100, Math.round(100 * dn / tot)) : 0, dl: dl, days: days, byS: byS, sig: sig, selMeta: selMeta };
  }

  /* ---------------- ⚡ خلاصة ليلة الامتحان التلقائية (تتجهّز فوراً أول ما تحدّد المواد والدروس) ---------------- */
  var cheatBusy = false, cheatAutoTried = {};
  function cheatStore() { return lsGet(CK) || {}; }
  function buildLocalCheat(pl, SB) {
    var Q = w.QUIZ || [], C = w.CASES || [], secs = [];
    (pl.selMeta || []).forEach(function (sm) {
      var sbAr = (SB[sm.sk] && SB[sm.sk].ar) ? SB[sm.sk].ar : sm.sk;
      var sbE = (SB[sm.sk] && SB[sm.sk].e) ? SB[sm.sk].e : "📘";
      var pts = [], seen = {};
      sm.lessons.forEach(function (les) {
        var matched = Q.filter(function (q) {
          if (!q || !q.x) return false;
          if (les.l && q.l) return q.t === les.t && q.l === les.l;
          return q.t === les.t;
        });
        matched.slice(0, 3).forEach(function (q) {
          var ans = (q.o && q.o[q.a]) ? q.o[q.a] : "";
          var line = (les.n ? les.n + ": " : "") + (ans ? ans + " — " : "") + q.x;
          var k = norm(line).slice(0, 60);
          if (!seen[k]) { seen[k] = 1; pts.push(line); }
        });
      });
      if (!pts.length) {
        sm.lessons.slice(0, 6).forEach(function (les) { pts.push("راجع درس: " + les.n); });
      }
      var cMatch = C.filter(function (c) {
        var cid = String(c.id || ""), sp = cid.split(":");
        return sp[0] === sm.sk && sm.lessons.some(function (l) { return !sp[1] || l.id === sp[1]; });
      })[0];
      if (cMatch && cMatch.qs && cMatch.qs.length) {
        pts.push("🩺 حالة متوقّعة: " + cMatch.pt.slice(0, 95) + "… ← أهم جواب: " + (cMatch.qs[0].o ? cMatch.qs[0].o[cMatch.qs[0].a] : ""));
      }
      secs.push({ sk: sm.sk, title: sbE + " " + sbAr, lessons: sm.lessons.map(function (l) { return l.n; }), pts: pts.slice(0, 7) });
    });
    return secs;
  }

  function fetchOsmanCheat(root, pl, SB, force) {
    var store = cheatStore(), rec = store[pl.sig];
    if (!force && rec && rec.ai) return;
    if (cheatBusy) return;
    if (!force && cheatAutoTried[pl.sig]) return;
    cheatAutoTried[pl.sig] = 1;
    var secs = buildLocalCheat(pl, SB);
    var seedTxt = secs.map(function (sc) {
      return sc.title + " (" + sc.lessons.slice(0, 6).join("، ") + "):\n- " + sc.pts.slice(0, 5).join("\n- ");
    }).join("\n\n").slice(0, 4200);
    if (!seedTxt) return;
    cheatBusy = true;
    render(root);
    var prompt =
      "إنت الأستاذ عثمان (مدرّس تمريض LT بلبنان). الطالب حدّد المواد والدروس الداخلة بامتحانه الجاي، وبدّه «⚡ خلاصة ليلة الامتحان (5 دقايق)» جاهزة ومرتّبة لهالدروس تحديداً فقط.\n" +
      "اكتبها بالعربي اللبناني الواضح مع إبقاء المصطلحات الفرنسية كما هي، بلا نجوم (**) وبلا مقدمات، مقسّمة هيك:\n" +
      "1) 🔑 أهم الأفكار والمقارنات يلي بتتكرّر بالامتحان (نقاط قصيرة واضحة)\n" +
      "2) 📏 أهم الأرقام والمقاييس والترياقات (إذا وجدت بالدروس)\n" +
      "3) ⚠️ 3 فخاخ امتحانية انتبه منها\n\n" +
      "المواد والدروس المحدّدة:\n" + seedTxt;

    w.fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", text: prompt }], context: w.Osman && w.Osman.persona ? w.Osman.persona() : "" })
    }).then(function (r) { if (!r.ok) throw 1; return r.json(); }).then(function (j) {
      cheatBusy = false;
      var txt = j && j.text ? String(j.text).replace(/\*\*?/g, "").trim() : "";
      if (txt && txt.length > 30) {
        var st2 = cheatStore();
        st2[pl.sig] = { ai: txt, at: Date.now() };
        var ks = Object.keys(st2);
        if (ks.length > 8) delete st2[ks[0]];
        lsSet(CK, st2);
      }
      render(root);
    }).catch(function () {
      cheatBusy = false;
      render(root);
    });
  }

  var caseIdx = 0;
  function pickCase(cfg) {
    var C = w.CASES || []; if (!C.length) return null;
    var subjs = cfg.subjs || [];
    var st = C.filter(function (c) {
      var p = String(c.id || "").split(":"), s = c.s || p[0], lid = c.l || p[1] || "";
      if (subjs.indexOf(s) < 0) return false;
      var al = chosenLessons(cfg, s);
      return !al || !lid || al.indexOf(lid) > -1;
    });
    if (!st.length) st = C.filter(function (c) { var s = c.s || String(c.id || "").split(":")[0]; return subjs.indexOf(s) > -1; });
    return st.length ? st[caseIdx - Math.floor(caseIdx / st.length) * st.length] : null;
  }

  function render(root) {
    css();
    if (w.NursinPro && !w.NursinPro.canUse()) {
      root.innerHTML = "<div class='epcard' style='text-align:center;padding:22px'><h2 class='ephd'>🔒 خطة الامتحان ومصحّح الكتابي (/20) — PRO</h2><p class='small'>خلصت فترة التجربة المجانية (٣ أيام). فعّل اشتراك Pro بـ <b>$4 / شهر</b> عبر Whish Money لتكمل خطة الامتحان والتصحيح الكتابي الرسمي بالصوت.</p><p style='display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px'><button type='button' class='btn pri' id='epprogo'>⭐ فعّل Pro ($4/شهر)</button><a class='btn' href='index.html'>🏠 رجوع للرئيسية</a></p></div>";
      var pg = d.getElementById("epprogo"); if (pg) pg.onclick = function () { w.NursinPro.open("خطة الامتحان والمصحّح الكتابي"); };
      return;
    }
    var NL = w.NLESSONS || {}, SB = NL.subjects || {},
      P = ((w.NursinLessons && w.NursinLessons.parts && w.NursinLessons.parts.length) ? w.NursinLessons.parts : (NL.parts || NL.list || [])),
      adm = adminUpcoming(SB),
      cfg = lsGet(PK) || { date: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), subjs: ["cardio", "neuro", "henderson"], lessons: {} };
    if (!cfg.lessons || typeof cfg.lessons !== "object") cfg.lessons = {};
    if (!cfg.dates || typeof cfg.dates !== "object") cfg.dates = {};
    var isAuto = !!(adm.subjs.length && cfg.manualSig !== adm.sig);
    if (isAuto) {
      var prevSig = (cfg.subjs || []).join(",") + "|" + JSON.stringify(cfg.dates || {}) + "|" + JSON.stringify(cfg.lessons || {});
      cfg.subjs = adm.subjs.slice();
      cfg.dates = {};
      cfg.lessons = {};
      adm.subjs.forEach(function (sk) {
        cfg.dates[sk] = adm.dates[sk];
        if (adm.lessons[sk]) cfg.lessons[sk] = adm.lessons[sk].slice();
      });
      cfg.auto = true;
      cfg.admSig = adm.sig;
      var newSig = cfg.subjs.join(",") + "|" + JSON.stringify(cfg.dates) + "|" + JSON.stringify(cfg.lessons);
      if (prevSig !== newSig) {
        delete cfg.plan;
        lsSet(PK, cfg);
      }
    }
    var pl = calcPlan(cfg), cs = pickCase(cfg), hist = lsGet(WK) || [];
    var autoBanner = isAuto
      ? "<div style='padding:10px 12px;border-radius:12px;background:rgba(15,118,110,.1);border:1px solid rgba(15,118,110,.32);margin:8px 0'>" +
        "<div style='font-weight:800;font-size:14px;margin-bottom:6px'>📅 امتحاناتك الجاية (محدّدة تلقائياً من جدول المعهد)</div>" +
        cfg.subjs.map(function (k) {
          var sb = SB[k] || { ar: k }, st = (pl.byS && pl.byS[k]) || { pct: 0, dl: 7, date: cfg.dates[k] };
          var picked = chosenLessons(cfg, k), uls = uniqueLessonsFor(k, P);
          var lNote = picked && uls.length ? " · " + picked.length + "/" + uls.length + " دروس" : "";
          return "<div style='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:5px 8px;border-radius:9px;background:var(--card,#fff);margin:4px 0;font-size:13px'>" +
            "<span><b>" + esc((sb.e || "📘") + " " + sb.ar) + "</b>" + esc(lNote) + "</span>" +
            "<small>📅 " + esc(st.date) + " · <b>" + (st.dl <= 1 ? "بكرا!" : "باقي " + st.dl + " يوم") + "</b> · " + st.pct + "٪</small></div>";
        }).join("") + "</div>"
      : (adm.subjs.length
        ? "<div style='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.35);margin:8px 0;font-size:13px'>" +
          "<span>⚙️ عم تعرض خطة مخصّصة يدوياً</span>" +
          "<button type='button' class='btn sm pri' id='epauto'>🔄 رجّع لجدول المعهد التلقائي</button></div>"
        : "<p class='small' style='margin:6px 0'>📌 ما في امتحانات قادمة مبرمجة حالياً بجدول المعهد — فيك تختار أي مادة بدك تحضّرلها تحت:</p>");

    var datesHtml = cfg.subjs.map(function (k) {
      var sb = SB[k] || { ar: k }, st = (pl.byS && pl.byS[k]) || { pct: 0, dl: 7, date: cfg.dates[k] };
      var uls = uniqueLessonsFor(k, P), picked = chosenLessons(cfg, k);
      var lPickH = uls.length > 1
        ? '<details class="eplpick"><summary>📚 دروس ' + esc(sb.ar) + ' الداخلة (' + (picked ? picked.length + '/' + uls.length : 'الكل ' + uls.length) + ')</summary><div class="epchips">' +
          '<button type="button" class="epchip' + (!picked ? ' on' : '') + '" data-eplall="' + esc(k) + '">الكل</button>' +
          uls.map(function (ls) {
            var on = !picked || picked.indexOf(ls.id) > -1;
            return '<button type="button" class="epchip' + (on ? ' on' : '') + '" data-epl="' + esc(k) + '" data-eplid="' + esc(ls.id) + '">' + esc(ls.n) + '</button>';
          }).join("") + '</div></details>'
        : '';
      return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:6px 10px;border-radius:10px;background:rgba(15,118,110,.08);margin:5px 0;font-size:13px"><span><b>' + esc(sb.ar) + '</b> <small>(' + st.pct + '٪ · ' + (st.dl <= 1 ? 'الامتحان بكرا!' : st.dl + ' يوم') + ')</small></span><input type="date" data-epdt="' + esc(k) + '" value="' + esc(st.date) + '" style="font:inherit;padding:4px 8px;border-radius:8px;border:1px solid rgba(127,127,127,.35)"></div>' + lPickH;
    }).join("");

    var sbHtml = Object.keys(SB).map(function (k) {
      var on = cfg.subjs.indexOf(k) > -1;
      return "<button type='button' class='epchip" + (on ? " on" : "") + "' data-eps='" + esc(k) + "'>" + esc((SB[k].e || "📚") + " " + SB[k].ar) + "</button>";
    }).join("");

    function L_lab(x) { return x.n + (x.p ? " - الجزء " + x.p : ""); }
    var planNote = pl.dl <= 1 ? "⚡ امتحانك بكرا — كل الدروس الباقية مجدولة لليوم فقط (ما في شي لبكرا يوم الامتحان!)" : "📌 كل الدروس موزّعة قبل يوم الامتحان فقط (المقصّر بيتوزّع تلقائياً عالأيام الباقية)";
    var planHtml = pl.days.length
      ? ("<p style='margin:6px 0 4px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap'><small style='opacity:.85'>" + planNote + "</small><span style='display:flex;gap:6px;flex-wrap:wrap'><button type='button' class='btn sm' id='epreplan'>🔄 إعادة توزيع</button><button type='button' class='btn sm' id='epresetrev' title='تصفير مراجعة هالامتحان فقط مع بقاء تقدّمك السابق محفوظ'>🔁 ابدأ مراجعة جديدة</button></span></p>" +
        pl.days.slice(0, 7).map(function (arr, di) {
          var dnN = arr.filter(function (it) { return it.done; }).length;
          return "<div class='epday'><h4>" + (di === 0 ? "🔥 اليوم" : di === 1 ? "📅 بكرا" : "📅 بعد " + di + " أيام") + " (" + dnN + "/" + arr.length + " منجز)" + (dnN === arr.length && arr.length ? " ✅" : "") + "</h4><ul class='epul eplist'>" +
            arr.map(function (it) {
              var x = it.x;
              return "<li" + (it.done ? " style='opacity:.65'" : "") + "><button type='button' class='eprevbtn" + (it.done ? " on" : "") + "' data-eprev='" + esc(it.ck + "|" + it.pk) + "' title='علّم كمراجع لهالامتحان'>" + (it.done ? "✅" : "⬜") + "</button><a" + (it.done ? " style='text-decoration:line-through'" : "") + " href='learn.html?u=" + encodeURIComponent(x.href) + "&rev=1'>📖 " + esc(L_lab(x)) + "</a> · <a href='" + esc(x.href) + "'>📄</a>" + (!it.done && it.prev ? "<small class='epprev'>📚 دارسه من قبل</small>" : "") + "</li>";
            }).join("") + "</ul></div>";
        }).join(""))
      : "<div style='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:6px 0'><p style='margin:0'>🎉 راجعت كل أجزاء هالامتحان! راجع <b>⚡ خلاصة ليلة الامتحان</b> تحت وصحّح ورقتك.</p><button type='button' class='btn sm' id='epresetrev'>🔁 ابدأ مراجعة جديدة</button></div>";

    /* ⚡ خلاصة ليلة الامتحان الجاهزة تلقائياً */
    var localSecs = buildLocalCheat(pl, SB);
    var savedCheat = cheatStore()[pl.sig] || null;
    var cheatStatus = savedCheat && savedCheat.ai
      ? "✅ جاهزة ومحفوظة لليلة الامتحان (مخصّصة لموادك ودروسك المحدّدة)"
      : (cheatBusy ? "⏳ الأستاذ عثمان عم يجهّزلك خلاصة ليلة الامتحان المركّزة…" : "⚡ جاهزة تلقائياً من بنك دروسك — وجاري تجهيز نسخة عثمان المركّزة");
    var cheatHtml =
      "<div class='epcard epcheat' id='ep-cheat-card'>" +
      "<div style='display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap'>" +
      "<h2 class='ephd' style='margin:0'>⚡ خلاصة ليلة الامتحان (جاهزة تلقائياً)</h2>" +
      "<div class='ep-noprint' style='display:flex;gap:6px;flex-wrap:wrap'>" +
      "<button type='button' class='btn sm pri' id='epcheatgo'" + (cheatBusy ? " disabled" : "") + ">" + (cheatBusy ? "⏳ عم تتجهّز…" : (savedCheat && savedCheat.ai ? "🔄 حدّث خلاصة عثمان" : "✨ جهّز خلاصة عثمان")) + "</button>" +
      "<button type='button' class='btn sm' id='epprint'>🖨️ حفظ PDF</button>" +
      "</div></div>" +
      "<p class='small' style='margin:6px 0'>" + esc(cheatStatus) + "</p>" +
      (savedCheat && savedCheat.ai ? "<div class='epcheat-ai'><b>👨‍🏫 خلاصة عثمان لليلة الامتحان (5 دقايق):</b>\n\n" + esc(savedCheat.ai) + "</div>" : "") +
      "<details" + (savedCheat && savedCheat.ai ? "" : " open") + "><summary style='cursor:pointer;font-weight:700;font-size:13.5px;margin:6px 0'>📌 النقاط الذهبية المستخرجة من الدروس المحدّدة (" + localSecs.length + " مواد)</summary>" +
      localSecs.map(function (sc) {
        return "<div class='epcheat-sec'><b>" + esc(sc.title) + "</b><ul class='epul' style='margin-top:4px'>" +
          sc.pts.map(function (pt) { return "<li>" + esc(pt) + "</li>"; }).join("") + "</ul></div>";
      }).join("") + "</details></div>";

    var cHtml = cs
      ? "<div class='epcase'><p><b>👤 " + esc(cs.pt) + "</b></p><p>📈 " + esc(cs.v) + "</p><p><b>❓ المطلوب (امتحان رسمي /20):</b></p><ol style='margin:4px 0;padding-inline-start:18px'>" +
        cs.qs.map(function (q) { return "<li>" + esc(q.q) + "</li>"; }).join("") + "</ol></div>" +
        "<textarea class='epta' id='epta' placeholder='اكتب جوابك الكامل هون (التشخيص، حاجة Henderson بالاسم، التدخّل، والمراقبة)…'></textarea>" +
        "<div style='display:flex;flex-wrap:wrap;gap:8px'><button type='button' class='btn pri' id='epgrade'>📊 صحّح الامتحان (/20)</button><button type='button' class='btn' id='epmic'>🎤 احكي بصوتك</button><button type='button' class='btn' id='epnext'>🔄 حالة تانية</button></div><div id='epout'></div>"
      : "<p class='small'>⏳ ما في حالة سريرية للمواد المختارة حالياً - جرّب الأسئلة السريعة فوق.</p>";

    var pickerBlock = isAuto
      ? "<details class='eplpick' style='margin-top:10px'><summary>⚙️ تخصيص مواد أو تواريخ أخرى يدوياً (اختياري)</summary><div style='margin-top:8px'>" + datesHtml + "<div class='epchips'>" + sbHtml + "</div></div></details>"
      : (datesHtml + "<div class='epchips'>" + sbHtml + "</div>");
    root.innerHTML =
      "<div class='epcard'><h2 class='ephd'>📅 خطة ليلة الامتحان ومؤشر الجاهزية</h2><p class='small'>جاهزيتك لهالامتحان: <b>" + pl.pct + "%</b> (" + pl.done + " من " + pl.tot + " جزء) · باقي <b>" + pl.dl + "</b> يوم</p><div class='epbar'><i style='width:" + pl.pct + "%'></i></div><p class='small' style='margin:2px 0 6px;opacity:.82'>🔄 كل امتحان بيبلّش بمراجعة جديدة لكل الدروس (تقدّمك السابق محفوظ، والدروس يلي درستها من قبل بتظهر للمراجعة).</p>" + autoBanner + planHtml + pickerBlock + "</div>" +
      cheatHtml +
      "<div class='epcard'><h2 class='ephd'>✍️ مصحّح الامتحان الكتابي الرسمي (من 20)</h2>" + cHtml + (hist.length ? "<p class='small' style='margin-top:8px'>آخر علامة محفوظة: <b>" + esc(hist[0].sc) + "</b></p>" : "") + "</div>";

    var auBtn = d.getElementById("epauto");
    if (auBtn) auBtn.addEventListener("click", function () {
      delete cfg.manualSig; delete cfg.plan; lsSet(PK, cfg); render(root);
      try { d.dispatchEvent(new Event("nursin:explan")); } catch (e) {}
    });
    [].forEach.call(root.querySelectorAll("[data-epdt]"), function (el) {
      el.addEventListener("change", function () {
        cfg.dates[this.getAttribute("data-epdt")] = this.value;
        if (adm.sig) cfg.manualSig = adm.sig;
        lsSet(PK, cfg); render(root);
        try { d.dispatchEvent(new Event("nursin:explan")); } catch (e) {}
      });
    });
    [].forEach.call(root.querySelectorAll("[data-eps]"), function (b) {
      b.addEventListener("click", function () {
        var k = this.getAttribute("data-eps"), i = cfg.subjs.indexOf(k);
        if (i > -1) { if (cfg.subjs.length > 1) cfg.subjs.splice(i, 1); } else cfg.subjs.push(k);
        if (adm.sig) cfg.manualSig = adm.sig;
        delete cfg.plan;
        lsSet(PK, cfg); render(root);
        try { d.dispatchEvent(new Event("nursin:explan")); } catch (e) {}
      });
    });
    [].forEach.call(root.querySelectorAll("[data-eplall]"), function (b) {
      b.addEventListener("click", function () {
        var k = this.getAttribute("data-eplall");
        delete cfg.lessons[k]; delete cfg.plan;
        lsSet(PK, cfg); render(root);
      });
    });
    [].forEach.call(root.querySelectorAll("[data-epl]"), function (b) {
      b.addEventListener("click", function () {
        var k = this.getAttribute("data-epl"), lid = this.getAttribute("data-eplid");
        var uls = uniqueLessonsFor(k, P).map(function (u) { return u.id; });
        var cur = chosenLessons(cfg, k) ? chosenLessons(cfg, k).slice() : uls.slice();
        var ix = cur.indexOf(lid);
        if (ix > -1) { if (cur.length > 1) cur.splice(ix, 1); } else cur.push(lid);
        if (cur.length >= uls.length) delete cfg.lessons[k]; else cfg.lessons[k] = cur;
        delete cfg.plan;
        lsSet(PK, cfg); render(root);
      });
    });
    [].forEach.call(root.querySelectorAll("[data-eprev]"), function (b) {
      b.addEventListener("click", function () {
        var p0 = String(this.getAttribute("data-eprev") || "").split("|"), ck = p0[0], pk = p0.slice(1).join("|");
        if (!ck || !pk) return;
        if (!cfg.rev || typeof cfg.rev !== "object") cfg.rev = {};
        if (!cfg.rev[ck] || typeof cfg.rev[ck] !== "object") cfg.rev[ck] = {};
        if (cfg.rev[ck][pk]) delete cfg.rev[ck][pk]; else cfg.rev[ck][pk] = Date.now();
        lsSet(PK, cfg); render(root);
        try { d.dispatchEvent(new Event("nursin:explan")); } catch (e) {}
      });
    });
    var rp = d.getElementById("epreplan");
    if (rp) rp.addEventListener("click", function () { delete cfg.plan; lsSet(PK, cfg); render(root); });
    var rr = d.getElementById("epresetrev");
    if (rr) rr.addEventListener("click", function () {
      if (!cfg.cycleStart || typeof cfg.cycleStart !== "object") cfg.cycleStart = {};
      if (!cfg.rev || typeof cfg.rev !== "object") cfg.rev = {};
      var nowTs = Date.now();
      (cfg.subjs || []).forEach(function (sk) {
        var ck = sk + "@" + (cfg.dates && cfg.dates[sk] ? cfg.dates[sk] : "");
        cfg.cycleStart[ck] = nowTs;
        delete cfg.rev[ck];
      });
      delete cfg.plan; lsSet(PK, cfg); render(root);
      try { d.dispatchEvent(new Event("nursin:explan")); } catch (e) {}
    });
    var cg = d.getElementById("epcheatgo");
    if (cg) cg.addEventListener("click", function () { fetchOsmanCheat(root, pl, SB, true); });
    var prBtn = d.getElementById("epprint");
    if (prBtn) prBtn.addEventListener("click", function () { try { w.print(); } catch (e) {} });

    // Auto-prepare Osman's exam-night summary in the background once per unique exam selection!
    if (!(savedCheat && savedCheat.ai) && !cheatBusy && !cheatAutoTried[pl.sig] && (w.QUIZ || []).length) {
      setTimeout(function () { fetchOsmanCheat(root, pl, SB, false); }, 500);
    }

    var nx = d.getElementById("epnext");
    if (nx) nx.addEventListener("click", function () { caseIdx++; render(root); });
    var mc = d.getElementById("epmic"), SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (mc) {
      if (!SR) mc.style.display = "none";
      else mc.addEventListener("click", function () {
        var r = new SR(); r.lang = "ar-LB"; r.interimResults = false; mc.textContent = "🔴 عم يسجّل…";
        r.onresult = function (ev) { var ta = d.getElementById("epta"); if (ta && ev.results[0]) ta.value = (ta.value + " " + ev.results[0][0].transcript).trim(); mc.textContent = "🎤 احكي بصوتك"; };
        r.onerror = r.onend = function () { mc.textContent = "🎤 احكي بصوتك"; };
        r.start();
      });
    }
    var gr = d.getElementById("epgrade");
    if (gr && cs) gr.addEventListener("click", function () {
      var ta = d.getElementById("epta"), said = (ta ? ta.value : "").trim(), out = d.getElementById("epout");
      if (said.length < 10) { out.innerHTML = "<p class='small'>✍️ اكتب جوابك أوّل.</p>"; return; }
      gr.disabled = true; out.innerHTML = "<p class='small'>⏳ الأستاذ عثمان عم يصحّح ورقتك من 20…</p>";
      var ansTxt = cs.qs.map(function (q, i) { return (i + 1) + ") " + q.o[q.a] + " - " + q.x; }).join("\n");
      var hit = 0, ns = norm(said);
      cs.qs.forEach(function (q) { var ws = norm(q.o[q.a]).split(" ").filter(function (z) { return z.length > 3; }); if (ws.some(function (z) { return ns.indexOf(z) > -1; })) hit++; });
      var loc20 = Math.round(20 * hit / Math.max(1, cs.qs.length));
      var model = "<p><b>🏆 الأجوبة النموذجية (20/20):</b></p><ul class='epul'>" + cs.qs.map(function (q, i) { return "<li><b>" + (i + 1) + ")</b> " + esc(q.o[q.a]) + "<br><small>" + esc(q.x) + "</small></li>"; }).join("") + "</ul>";
      var pr = "إنت مصحّح امتحان تمريض رسمي بلبنان (الأستاذ عثمان). الحالة:\n" + cs.pt + " | " + cs.v + "\nالأسئلة:\n" + cs.qs.map(function (q, i) { return (i + 1) + ") " + q.q; }).join("\n") + "\nسلّم التصحيح الرسمي:\n" + ansTxt + "\n\nورقة الطالب:\n«" + said + "»\n\nصحّح من 20 بالعربي اللبناني بلا نجوم بهالشكل بالظبط:\n📊 العلامة: X/20\n✅ شو أخدت عليه علامة:\n❌ شو نقصك:\n💡 نصيحة للامتحان الرسمي:";
      w.fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: [{ role: "user", text: pr }], context: w.Osman && w.Osman.persona ? w.Osman.persona() : "" }) })
        .then(function (r) { if (!r.ok) throw 1; return r.json(); })
        .then(function (j) {
          gr.disabled = false;
          var t = j && j.text ? String(j.text).replace(/\*\*?/g, "").trim() : ""; if (!t) throw 1;
          var m = /(\d{1,2})\s*\/\s*20/.exec(t);
          hist.unshift({ sc: (m ? m[1] : loc20) + "/20", t: Date.now() }); lsSet(WK, hist.slice(0, 10));
          out.innerHTML = "<div class='epres'>" + t.split(/\n+/).map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + model + "</div>";
        }).catch(function () {
          gr.disabled = false;
          hist.unshift({ sc: loc20 + "/20", t: Date.now() }); lsSet(WK, hist.slice(0, 10));
          out.innerHTML = "<div class='epres'><p><b>📊 العلامة (تقييم تلقائي): " + loc20 + "/20</b></p>" + model + "</div>";
        });
    });
  }

  function boot() {
    var r = d.getElementById("ep-app"); if (!r) return;
    ["nursin:pro", "nursin:auth", "nursin:me", "nursin:mid"].forEach(function (ev) { d.addEventListener(ev, function () { render(r); }); });
    if (w.NursinMid && w.NursinMid.fetchExams) w.NursinMid.fetchExams(false);
    render(r);
    if (!w.CASES || !w.QUIZ) setTimeout(function () { render(r); }, 750);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(window, document);
