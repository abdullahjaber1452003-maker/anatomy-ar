/* 🧠 «شو سبب الغلط؟» + معايرة الثقة + زمن السؤال (Dec 30 2026, phase 2) — local only, no network.
   • nursin_wrongwhy_v1 {v:1, ev:[{q, r, ts}]} — one reason per wrong answer:
       no (ما فهمت) · forgot (نسيت) · confused (خلطت بين خيارين) · read (قرأت السؤال غلط) — last 7 days → weekly top reason.
   • nursin_cal_v1 {v:1, sure:{n,b}, unsure:{n,b}, err:{qid:ts}, ms:{n,sum,max}} —
       pre-answer confidence: «متأكد» vs «مش متأكد»; wrong while «متأكد» = خطأ ثقة (goes to quiz.html?t=conferr),
       calibration error rate = sure.b / sure.n. ms = time from question shown to answer tapped.
   ES5 (iOS 12). Cleared by the browser like every local counter. */
(function (w) {
  "use strict";
  var WK = "nursin_wrongwhy_v1", CK = "nursin_cal_v1", DAYM = 864e5, WEEK = 7 * DAYM;
  var RL = {
    no: { ar: "ما فهمت", fr: "Je n'ai pas compris", e: "😕" },
    forgot: { ar: "نسيت", fr: "J'ai oublié", e: "🤔" },
    confused: { ar: "خلطت بين خيارين", fr: "J'ai confondu deux options", e: "🔀" },
    read: { ar: "قرأت السؤال غلط", fr: "J'ai mal lu la question", e: "👀" }
  };
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function ls(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function sv(k, o) { try { w.localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function label(r) { var x = RL[r]; return x ? (FR() ? x.fr : x.ar) : ""; }
  function icon(r) { return RL[r] ? RL[r].e : "❓"; }

  function whyGet() { var o = ls(WK); if (!o || typeof o !== "object") o = { v: 1, ev: [] }; if (!Array.isArray(o.ev)) o.ev = []; o.v = 1; return o; }
  function why(qid, r, now) {
    if (!qid || !RL[r] || /[^a-z]/i.test(String(r))) return false;
    var o = whyGet();
    o.ev.push({ q: String(qid).slice(0, 20), r: r, ts: +now || Date.now() });
    if (o.ev.length > 600) o.ev = o.ev.slice(-600);
    sv(WK, o); return true;
  }
  function week(now) {
    now = +now || Date.now(); var cut = now - WEEK, o = whyGet(), by = { no: 0, forgot: 0, confused: 0, read: 0 }, n = 0, top = "", topN = 0;
    o.ev.forEach(function (e) { if (!e || !RL[e.r] || (+e.ts || 0) < cut) return; by[e.r]++; n++; });
    Object.keys(by).forEach(function (k) { if (by[k] > topN) { top = k; topN = by[k]; } });
    return { n: n, by: by, top: top || null, topN: topN, pct: n ? Math.round(100 * topN / n) : 0 };
  }
  function calGet() {
    var o = ls(CK);
    if (!o || typeof o !== "object") o = {};
    o.v = 1;
    o.sure = o.sure && typeof o.sure === "object" ? o.sure : { n: 0, b: 0 };
    o.unsure = o.unsure && typeof o.unsure === "object" ? o.unsure : { n: 0, b: 0 };
    o.err = o.err && typeof o.err === "object" ? o.err : {};
    o.ms = o.ms && typeof o.ms === "object" ? o.ms : { n: 0, sum: 0, max: 0 };
    o.sure.n = +o.sure.n || 0; o.sure.b = +o.sure.b || 0; o.unsure.n = +o.unsure.n || 0; o.unsure.b = +o.unsure.b || 0;
    o.ms.n = +o.ms.n || 0; o.ms.sum = +o.ms.sum || 0; o.ms.max = +o.ms.max || 0;
    return o;
  }
  function cal(kind, ok, qid, now) {
    if (kind !== "sure" && kind !== "unsure") return false;
    var o = calGet(); o[kind].n++;
    if (!ok) { o[kind].b++; if (kind === "sure" && qid) o.err[String(qid).slice(0, 20)] = +now || Date.now(); }
    else if (kind === "sure" && qid && o.err[qid]) delete o.err[qid];
    var ks = Object.keys(o.err); if (ks.length > 80) ks.sort(function (a, b) { return o.err[b] - o.err[a]; }).slice(0, 80).forEach(function (k) { delete o.err[k]; });
    sv(CK, o); return true;
  }
  function ms(v) {
    v = Math.round(+v); if (!isFinite(v) || v < 0) return false; if (v > 600000) v = 600000;
    var o = calGet(); o.ms.n++; o.ms.sum += v; if (v > o.ms.max) o.ms.max = v; sv(CK, o); return true;
  }
  function fix(qid) { if (!qid) return false; var o = calGet(); if (!o.err[qid]) return false; delete o.err[qid]; sv(CK, o); return true; }
  function confErrIds() { var o = calGet(), ks = Object.keys(o.err); ks.sort(function (a, b) { return (+o.err[b] || 0) - (+o.err[a] || 0); }); return ks; }
  function stats(now) {
    var o = calGet(), wk = week(now);
    return {
      sure: { n: o.sure.n, b: o.sure.b }, unsure: { n: o.unsure.n, b: o.unsure.b },
      errPct: o.sure.n ? Math.round(100 * o.sure.b / o.sure.n) : null,
      unsureErrPct: o.unsure.n ? Math.round(100 * o.unsure.b / o.unsure.n) : null,
      msN: o.ms.n, avgMs: o.ms.n ? Math.round(o.ms.sum / o.ms.n) : null, maxMs: o.ms.max,
      errIds: Object.keys(o.err), week: wk
    };
  }

  w.NursinRec = { WK: WK, CK: CK, RL: RL, label: label, icon: icon, why: why, week: week, cal: cal, ms: ms, fix: fix, confErrIds: confErrIds, stats: stats };
})(window);
