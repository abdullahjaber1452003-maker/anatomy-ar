/* 🏠 nursin home «G» (Abdullah, Oct 31 2026 12:29–12:45 AM: «خلينا نحافظ على فكرة المسار… في مين عم يقرر عنك شو لازم يخلص وإنك قربت
   تنهي» + «حبيتو ابدأ فيه مع اضافة انه الواحد فيو عند الصورة الشخصية يا بيحط صورة من عنده او شي من عندك» + Liquid Glass + gestures).
   index.html only. Draws, top to bottom, inside <section id="hz">:
     ① header: avatar (tap = picker) · greeting by Beirut time + first name · 🔥 streak · 🔔 (only when the announcements bell exists)
     ② 🔍 search pill → the site's own search (NursinSearch, assets/hifz.js) · subject chips → the real subject pages
     ③ «🧭 مسار اليوم» — 3–5 steps the site decides for today from data this device already has: due reviews (assets/srs.js), the lesson
        last opened (assets/nav.js), a quiz on it, the most faded lesson (assets/hifz.js), a patient case (assets/retain.js CASE_IDS),
        the weekly mixed exam when it is ready (Retain.wstatus). Built ONCE per Beirut day and kept in localStorage nursin_path_v1, so it
        never reshuffles; each step ticks ✅ by itself from the same data (review count down, lesson read, quiz answers / cards on that
        lesson, weekly exam done), the rest tick when the student opened the step and came back. Ring + «خلصت X من Y • قرّبت تخلص 🔥».
     ④ «موادي» — every مادة as a card with its average retention.
   The floating glass pill nav (الرئيسية · المواد · raised «عثمان» · حفظي · «الكل»), the sheets and the avatar picker are the site-wide shell
   since Oct 31 2026 6:45 AM («هيدا الشي يتم على الكل»): assets/ui.js + assets/ui.css, the same on every page. This file draws the home only.
   No ad markup anywhere in this file; the page's banner sits under «موادي» and the old cards (assets/style.css + index.html). */
(function (w, d) {
  var PK = "nursin_path_v1", AK = "nursin_avatar_v1", DAY = 864e5, V = 3;   // v3 (Nov 3 2026): «🔁 التكرار المتباعد» pinned in every day's path
  // the shared shell (assets/ui.js, every page): the floating nav, the sheets («الكل», «المواد»), the avatar picker, the lesson readers
  function U() { return w.NursinUI || {}; }
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function N() { return w.Nursin || {}; }
  function today() {
    var n = N(); if (n.dayKey) try { return n.dayKey(); } catch (e) {}
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    catch (e) { return new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10); }
  }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul ? Math.imul(h, 16777619) : (h * 16777619) | 0; } return h >>> 0; }
  function lname(n) { if (FR() && w.Lang && w.Lang.look) { try { var y = w.Lang.look(n); if (y) return y; } catch (e) {} } return n; }
  function reduced() { try { return w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }

  // the subject chips + «موادي» cards (pages of the subject list) — ONE order for every place that lists the مواد
  // (the home «موادي», the ☰ «الكل»/«المزيد» groups and the desktop side nav): Med-Surg · القلب · الأعصاب · Henderson ·
  // الأدوية · الإنعاش · الوقائية · الدم · الغدد · الشيخوخة · صحة المجتمع · القانون · الإدارة · الجودة · 3D
  var SUBJ = [
    { k: "medsurg", p: "medsurg.html", e: "🏥", ar: "Med-Surg", fr: "Med-Surg", s: ["cardio", "neuro", "henderson", "medsurg"], g: "linear-gradient(160deg,#2dd4bf,#0f766e)" },
    { k: "cardio", p: "cardio.html", e: "🫀", ar: "القلب", fr: "Cardio", s: ["cardio"], g: "linear-gradient(160deg,#fb7185,#9f1239)" },
    { k: "neuro", p: "neuro.html", e: "🧠", ar: "الأعصاب", fr: "Neuro", s: ["neuro"], g: "linear-gradient(160deg,#818cf8,#3730a3)" },
    { k: "henderson", p: "henderson.html", e: "🧩", ar: "Henderson", fr: "Henderson", s: ["henderson"], g: "linear-gradient(160deg,#e879f9,#86198f)" },
    { k: "pharma", p: "pharma.html", e: "💊", ar: "الأدوية", fr: "Pharmaco", s: ["pharma"], g: "linear-gradient(160deg,#fcd34d,#b45309)" },
    { k: "rea", p: "rea.html", e: "🚑", ar: "الإنعاش", fr: "Réa", s: ["rea"], g: "linear-gradient(160deg,#f87171,#991b1b)" },
    { k: "prev", p: "preventive.html", e: "🛡️", ar: "الصحة الوقائية", fr: "Santé préventive", s: ["prev"], g: "linear-gradient(160deg,#14b8a6,#115e59)" },
    { k: "hemato", p: "hemato.html", e: "🩸", ar: "أمراض الدم", fr: "Hématologie", s: ["hemato"], g: "linear-gradient(160deg,#ef4444,#991b1b)" },
    { k: "endo", p: "endo.html", e: "🩺", ar: "الغدد الصمّ والسكري", fr: "Endocrinologie", s: ["endo"], g: "linear-gradient(160deg,#c084fc,#6b21a8)" },
    { k: "geri", p: "geri.html", e: "👴", ar: "الشيخوخة", fr: "Gériatrie", s: ["geri"], g: "linear-gradient(160deg,#a3e635,#3f6212)" },
    { k: "comm", p: "community.html", e: "🏘️", ar: "صحة المجتمع", fr: "Santé comm.", s: ["comm"], g: "linear-gradient(160deg,#38bdf8,#075985)" },
    { k: "law", p: "law.html", e: "⚖️", ar: "القانون", fr: "Législation", s: ["law"], g: "linear-gradient(160deg,#c4b5fd,#5b21b6)" },
    { k: "mgmt", p: "mgmt.html", e: "🏢", ar: "الإدارة", fr: "Management", s: ["mgmt"], g: "linear-gradient(160deg,#fdba74,#c2410c)" },
    { k: "quality", p: "quality.html", e: "✅", ar: "الجودة والاعتماد", fr: "Qualité", s: ["quality"], g: "linear-gradient(160deg,#6ee7b7,#047857)" },
    { k: "3d", p: "3d.html", e: "🧊", ar: "المجسّمات 3D", fr: "Anatomie 3D", s: [], g: "linear-gradient(160deg,#94a3b8,#334155)" }
  ];

  /* ---------------- «مسار اليوم» = the whole day (Abdullah, Oct 31 2026 7:48–7:49 PM, voice: «بدي كمان ان الاستاذ عثمان يكون من ضمن
     مسار اليوم… ادرس درس من اللي عندي ضعف فيهن… الأهميات لازم تكون من مسار اليوم… من لما بفيق الصبح او من لما برجع من المعهد…
     حتى لو بدي اقترح عليه العب شي لعبة… هذا المستخدم يلو يومين ملعب شي او ما فتح هيدا الشي يفوت على يصير» + «اللي كان موجود
     بالصفحة الرئيسية حطوا دغري مع مسار اليوم»). The Osman card, «📌 الأهمّيات» (reviews, today's exams / class exam / question of the
     day / class quiz, the weekly exam, درس اليوم), the tournament and the weak points are no longer blocks of their own: they are
     steps of ONE path, 5–7 light steps, chosen once per Beirut day (deterministic: same data + same day → same steps):
       🧑‍🏫 osm   Osman asks 2 quick questions on the lesson of the moment, answered right here (✅ = both answered)
       🏫 cls   class day (Thu/Fri/Sat, institute 7:30–2:30) after 2:30 PM: «راجع درس اليوم» = the newest lesson(s) of that day's
                subjects — added to the morning's path when the student comes back (✅ = a part of it read)
       ⭐ imp / duel / rev / today / wex   the old «الأهمّيات»: today's exams + class exam + سؤال اليوم + class quiz, the tournament
                round, due reviews (✅ = count down), درس اليوم from the timetable (✅ = that part read), the weekly mixed exam
       💪 weak  ONE lesson from the student's own mistakes (nursin_weak_v1 grouped by lesson): «غلطت فيه X مرات» (✅ = part read or a
                quiz / cards on it after the path was made); no mistakes yet → the most faded lesson (fade, 🃏 cards)
       🎮 use   what wasn't used for 2+ days (games, cards, cases, quiz, highlights, notes — nursin_use_v1, assets/ui.js):
                «صرلك يومين ما لعبت 🎮» (✅ = really used again: a game round finished, a card answered…)
       quiz / case / game / cards / qall   only to reach 5 steps
     Kept in localStorage nursin_path_v1 {v, d, at, steps, done:{key:ts}, vis:{key:ts}, ans:{qid:pick}, cls}; signed in, a copy rides
     on the student's own profile users/{uid}.dayPath (the published rules already let the owner merge a field there), so the phone
     and the laptop share one path for the day. HomePath.build is pure (tests). */
  var CLASSDAY = { law: 4, mgmt: 4, rea: 4, cardio: 5, neuro: 5, henderson: 5, medsurg: 5, pharma: 6, quality: 6, geri: 6, comm: 6, prev: 6, hemato: 5, endo: 6 };   // = assets/lessons.js
  var BACK = 14 * 60 + 30, MAXS = 7, MINS = 5;                     // back from the institute 2:30 PM (Beirut) · 5–7 steps
  // 29f (Abdullah, Nov 4 2026 12:15 PM «انت دمجن مع بعضن»): ONE list — the day's tasks first (📖 درس اليوم, 🏫 the class lesson, 🔁 the
  // pinned reviews, 📌 homework, ⭐ exams, 🎯, ⚔️, 🏁), then the rest of the path (🧑‍🏫 Osman, 💪, 🎮…); more than 7 → «+N كمان» (p.more)
  var ORDER = { bus: -1, today: 0, cont: 0, "new": 0, cls: 0.5, q5: 0.55, rev: 1, due: 1.2, hw: 1.5, custom: 1.6, imp: 2, mid: 2.5, duel: 3, wex: 3.5, osm: 4, weak: 5, fade: 5, cvw: 5.2, cvn: 5.4, use: 6, quiz: 7, "case": 8, pomo: 9, wq: 5.1, game: 11, cards: 12, qall: 13, again: 14, hl: 15, xtra: 16 };
  var CTK = "nursin_custom_tasks_v1", SNK = "nursin_snooze_v1";
  function cutStr(s, n) { return Array.from(String(s == null ? "" : s)).slice(0, n).join(""); }
  function ctLoad() {
    var arr = lsGet(CTK);
    if (!Array.isArray(arr)) return [];
    var now = Date.now(), cutTs = now - 14 * DAY;
    return arr.filter(function (x) {
      if (!x || typeof x !== "object" || !x.id) return false;
      if (x.del && (+x.del || 0) < cutTs) return false;
      return true;
    }).slice(0, 30);
  }
  function ctSave(arr, skipPush) {
    lsSet(CTK, (arr || []).slice(0, 30));
    if (!skipPush) pushCustom(arr);
  }
  function ctMerge(loc, rem) {
    var map = {}, order = [], add = function (x) {
      if (!x || typeof x !== "object" || !x.id || !/^[\w-]{1,36}$/.test(String(x.id))) return;
      var id = String(x.id), cur = map[id];
      var n = { id: id, t: cutStr(String(x.t || "").trim(), 90), sub: cutStr(String(x.sub || "").trim(), 20), min: Math.max(2, Math.min(90, (+x.min | 0) || 10)), d: /^\d{4}-\d\d-\d\d$/.test(String(x.d || "")) ? String(x.d) : today(), at: +x.at || 0, doneAt: +x.doneAt || 0, del: +x.del || 0 };
      if (!n.t && !n.del) return;
      if (!cur) { map[id] = n; order.push(id); return; }
      if (n.del > cur.del) cur.del = n.del;
      if (n.at > cur.at && !cur.del) { cur.t = n.t || cur.t; cur.sub = n.sub; cur.min = n.min; cur.d = n.d; cur.at = n.at; }
      if (n.doneAt > cur.doneAt) cur.doneAt = n.doneAt;
    };
    (Array.isArray(loc) ? loc : []).forEach(add);
    (Array.isArray(rem) ? rem : []).forEach(add);
    return order.map(function (id) { return map[id]; }).slice(0, 30);
  }
  function ctAdd(title, subj, mins) {
    var t = cutStr(String(title || "").trim(), 90);
    if (!t) return null;
    var dk = today(), now = Date.now();
    var item = { id: "c" + now.toString(36) + Math.floor(Math.random() * 36).toString(36), t: t, sub: cutStr(String(subj || "").trim(), 20), min: Math.max(2, Math.min(90, (+mins | 0) || 10)), d: dk, at: now, doneAt: 0, del: 0 };
    var arr = ctLoad(); arr.unshift(item);
    ctSave(arr);
    return item;
  }
  function ctToggle(id) {
    var arr = ctLoad(), ch = false, doneVal = 0;
    arr.forEach(function (x) {
      if (x.id === id && !x.del) {
        x.doneAt = x.doneAt ? 0 : Date.now();
        x.at = Date.now();
        doneVal = x.doneAt;
        ch = true;
      }
    });
    if (ch) ctSave(arr);
    return doneVal;
  }
  function ctDel(id) {
    var arr = ctLoad(), ch = false;
    arr.forEach(function (x) {
      if (x.id === id && !x.del) { x.del = Date.now(); x.at = x.del; ch = true; }
    });
    if (ch) ctSave(arr);
    return ch;
  }
  function ctActiveSteps() {
    var dk = today();
    return ctLoad().filter(function (x) {
      if (x.del || !x.t) return false;
      if (!x.doneAt) return true;
      return dayOf(x.doneAt) === dk || x.d === dk;
    }).map(function (x) {
      return { k: "custom", e: "📝", id: x.id, n: x.t, subj: x.sub || "", min: x.min || 10, d: x.d, cf: x.d && x.d < dk && !x.doneAt ? x.d : "", at: x.at || 0, doneAt: x.doneAt || 0, pr: 1.6 };
    });
  }
  function snoozeMap() {
    var o = lsGet(SNK), dk = today();
    return (o && o.d === dk && o.keys && typeof o.keys === "object") ? o : { d: dk, keys: {} };
  }
  function snoozeAdd(key) {
    if (!key) return;
    var o = snoozeMap();
    o.keys[key] = Date.now();
    lsSet(SNK, o);
    var p = lsGet(PK); if (p && p.d === today()) push(p);
  }
  function snoozeClear() {
    lsSet(SNK, { d: today(), keys: {} });
    var p = lsGet(PK); if (p && p.d === today()) push(p);
  }
  // ↩️ 29y: a step carried over from an earlier day (s.cf = the day it was planned) comes first — only the 🚌 morning ride stays above it
  function rank(s) { return s.cf && s.k !== "bus" ? -0.5 : ORDER[s.k] == null ? 99 : ORDER[s.k]; }
  function byOrder(a, b) { return rank(a) - rank(b); }
  var FEATS = ["games", "cards", "cases", "quiz", "highlights", "notes"], NEVER = ["games", "cards", "cases", "quiz"];
  function skey(s) { return s.k + ":" + (s.id || s.ik || s.f || ""); }
  function dayOf(ts) { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ts)); } catch (e) { return new Date(ts + 2 * 36e5).toISOString().slice(0, 10); } }
  function dayDiff(a, b) { return Math.round((Date.parse(a + "T12:00:00Z") - Date.parse(b + "T12:00:00Z")) / DAY); }
  function dowOf(day) { return new Date(Date.parse(day + "T12:00:00Z")).getUTCDay(); }
  // class day afternoon? (Thu 4 · Fri 5 · Sat 6, after 2:30 PM Beirut)
  function afterClass(day, hm) { var w0 = dowOf(day); return w0 >= 4 && w0 <= 6 && (hm | 0) >= BACK; }
  // 🚌 29n (Abdullah, Nov 6 2026 7:37 AM): class-day morning (Thu/Fri/Sat, 4:00 AM → 2:30 PM) = «مراجعة سريعة قبل الدوام» is the FIRST step (assets/commute.js)
  function busOn(day, hm) { var w0 = dowOf(day); return w0 >= 4 && w0 <= 6 && (hm | 0) >= 4 * 60 && (hm | 0) < BACK; }
  // the newest lesson(s) of the subjects taught on that weekday: the latest «added» date among them, at most 2 (list order)
  function classNewest(L, wd) {
    var xs = L.filter(function (l) { return CLASSDAY[l.s] === wd; }); if (!xs.length) return [];
    var top = xs.reduce(function (m, l) { return (l.added || "") > m ? l.added || "" : m; }, "");
    var ys = top ? xs.filter(function (l) { return (l.added || "") === top; }) : xs.slice(-1);
    return ys.slice(0, 2);
  }
  // 💪 the lesson with the most mistakes (weak = [{id, miss, cnt}]); not the lessons already on the path when there is another
  function weakPick(weak, not) {
    var xs = (weak || []).filter(function (x) { return x && x.id && (x.miss | 0) > 0; }).sort(function (a, b) { return (b.miss | 0) - (a.miss | 0) || (b.cnt | 0) - (a.cnt | 0) || (a.id < b.id ? -1 : 1); });
    var ys = xs.filter(function (x) { return (not || []).indexOf(x.id) < 0; });
    return ys[0] || xs[0] || null;
  }
  // 🎮 what wasn't used for 2+ days (use = {f: ms}); never used at all counts only once the tracker is 2+ days old
  function usePick(use, since, day, h, have) {
    use = use || {}; have = have || {}; var real = [], never = [];
    FEATS.forEach(function (f) {
      if (have[f] === false) return;
      var t = +use[f] || 0;
      if (t) { var n = dayDiff(day, dayOf(t)); if (n >= 2) real.push({ f: f, days: n }); }
      else if (NEVER.indexOf(f) > -1 && since && dayDiff(day, dayOf(since)) >= 2) never.push({ f: f, days: 0, never: 1 });
    });
    real.sort(function (a, b) { return b.days - a.days || FEATS.indexOf(a.f) - FEATS.indexOf(b.f); });
    if (real.length) return real[0];
    return never.length ? never[h % never.length] : null;
  }
  // 🔗 an «اربط» question for Osman: one that touches his lesson, else one whose two lessons he has both met (read or scored)
  function linkPick(links, oid, L, h) {
    var met = {}; (L || []).forEach(function (l) { if (l.read || l.score != null) met[l.id] = 1; });
    var a = (links || []).filter(function (q) { return q && q.id && q.ls && oid && q.ls.indexOf(oid) > -1; });
    if (!a.length) a = (links || []).filter(function (q) { return q && q.id && q.ls && q.ls.every(function (id) { return met[id]; }); });
    return a.length ? a[(h >> 5) % a.length].id : "";
  }
  function pick2(qs, h) {                                // 2 questions of a lesson, the same all day
    qs = (qs || []).slice(); if (qs.length <= 2) return qs;
    var i = h % qs.length, j = (i + 1 + (h >> 7) % (qs.length - 1)) % qs.length; if (j === i) j = (i + 1) % qs.length;
    return [qs[i], qs[j]];
  }
  /* x = { day, hm (Beirut minutes since midnight), due, last:{id,href,name,part}|null, lessons:[{id,s,t,l,n,href,score,read,q,added}],
           today:{id,pk,href,n,more}|null (درس اليوم from the timetable), recent:[lesson ids studied lately], qids:{lessonId:[qid]}, weak:[{id,miss,cnt}], use:{f:ms}, since,
           imp:[{ik,e,n,s,href}], tn:{op}|null, wex:{ready,done}, cases:[ids] } */

  /* ↩️ 29y (Abdullah, Nov 6 2026 10:57 PM «بدي ب مسار اليوم يلي ما بخلص ينضاف على اليوم لبعده لو بدن يصيرو اكتر»): a step of the
     last path he had that was not ticked carries over to the new day — marked «↩️ من مبارح» / «↩️ من قبل N أيام», placed first,
     gone once done. Not carried: what re-plans itself or belongs to its own day (🚌, 🔁, 📅, 🎯 midterm plan — 29q re-plans it —,
     ⭐ exams, ⚔️, 📌 homework, the weekly exam). A step today already has is not doubled (same step / same lesson to read / one
     Osman a day…): today's step takes the ↩️ mark instead. Several missed days: the oldest day stays on the mark, one copy each.
     At most 3 carried steps on top, the rest behind «+N كمان» with the day's lighter steps — the top stays compact. Pure (tests). */
  var CARRYK = { today: 1, cont: 1, "new": 1, cls: 1, weak: 1, fade: 1, quiz: 1, "case": 1, again: 1, osm: 1, game: 1, cards: 1, qall: 1, hl: 1, use: 1 };
  var ONEK = { osm: 1, game: 1, cards: 1, qall: 1, hl: 1, "case": 1 }, READK = { today: 1, cont: 1, "new": 1, cls: 1, again: 1, weak: 1, fade: 1 }, CVIS = 3;
  function carryOf(prev, doneFn) {
    var out = [], seen = {}; if (!prev || !prev.steps) return out;
    prev.steps.concat((prev.more || []).filter(function (s) { return s && s.cf; })).forEach(function (s) {
      if (!s || !CARRYK[s.k]) return; var k = skey(s); if (seen[k]) return;
      if ((prev.done || {})[k]) return; try { if (doneFn && doneFn(s)) return; } catch (e) {}
      seen[k] = 1; var c = {}, z; for (z in s) if (Object.prototype.hasOwnProperty.call(s, z)) c[z] = s[z];
      c.cf = s.cf && s.cf < prev.d ? s.cf : prev.d; c.at = s.at || prev.at; out.push(c);
    });
    return out;
  }
  function sameStep(c, t) { return skey(c) === skey(t) || (ONEK[c.k] && c.k === t.k) || (!!c.id && c.id === t.id && READK[c.k] && READK[t.k]); }
  function carryMerge(cr, steps, more) {
    steps = (steps || []).slice(); more = (more || []).slice(); var top = [];
    (cr || []).forEach(function (c) {
      var i, hit = -1, inMore = false;
      for (i = 0; i < steps.length; i++) if (sameStep(c, steps[i])) { hit = i; break; }
      if (hit < 0) for (i = 0; i < more.length; i++) if (sameStep(c, more[i])) { hit = i; inMore = true; break; }
      if (hit < 0) { top.push(c); return; }
      var t0 = inMore ? more[hit] : steps[hit];
      if (ONEK[c.k] && (c.k === "osm" || skey(c) !== skey(t0))) return;    // one Osman / one game… a day: today's own (new questions) stands
      var t = inMore ? more.splice(hit, 1)[0] : steps.splice(hit, 1)[0];
      if (!t.cf || t.cf > c.cf) t.cf = c.cf; top.push(t);                    // merged: today's step wears the ↩️ mark
    });
    var fixed = steps.filter(function (t) { return /^(bus|osm|rev|cls|imp|duel|mid|hw|today)$/.test(t.k) || t.k === "due" || t.k === "q5"; }).length;
    var nv = Math.max(1, Math.min(CVIS, MAXS - fixed)), vis = top.slice(0, nv), rest = top.slice(nv);   // ≤ 3 on top, fewer when the day's fixed steps fill it
    steps = vis.concat(steps); more = rest.concat(more);
    while (steps.length > MAXS) {                       // the lightest of the day's own steps goes behind «+N كمان» — nothing lost
      var drop = -1; steps.forEach(function (t, i) { if (t.cf || t.k === "due" || /^(bus|osm|rev|cls|imp|duel|mid|hw|today)$/.test(t.k) || t.k === "q5") return; if (drop < 0 || (t.pr | 0) >= (steps[drop].pr | 0)) drop = i; });
      if (drop < 0) break; more.push(steps.splice(drop, 1)[0]);
    }
    steps.sort(byOrder); more.sort(byOrder);
    return { steps: steps, more: more };
  }
  function carryTag(cf, day) { var n = dayDiff(day, cf); return n <= 1 ? T("↩️ من مبارح", "↩️ D'hier (من مبارح)") : T("↩️ من قبل " + (n === 2 ? "يومين" : n <= 10 ? n + " أيام" : n + " يوم"), "↩️ Il y a " + n + " jours (من قبل " + n + ")"); }
  // a carried step that is done leaves the path; the next carried one behind «+N كمان» comes up (≤ 3 on top)
  function carryClean(p) {
    var D = p.done || {}, ch = false, keep = function (s) { if (s && s.cf && D[skey(s)]) { ch = true; return false; } return true; };
    p.steps = (p.steps || []).filter(keep); p.more = (p.more || []).filter(keep);
    while (p.steps.filter(function (s) { return s.cf; }).length < CVIS && p.steps.length < MAXS) { var i = -1; p.more.forEach(function (s, j) { if (i < 0 && s.cf) i = j; }); if (i < 0) break; p.steps.push(p.more.splice(i, 1)[0]); ch = true; }
    if (ch) p.steps.sort(byOrder);
    return ch;
  }
  function build(x) { return buildAll(x).steps; }
  // the whole day: { steps: the 5–7 shown, more: what did not fit (behind «+N كمان», nothing lost) } — pure (tests)
  function buildAll(x) {
    var L = x.lessons || [], byId = {}, h = hash(x.day || ""), cand = [], qids = x.qids || {};
    L.forEach(function (l) { byId[l.id] = l; });
    function add(s, pr) { s.pr = pr; cand.push(s); }
    // 🏫 back from the institute: today's newest class lesson(s)
    if (x.bus && busOn(x.day, x.hm)) add({ k: "bus", e: "🚌", id: x.day, href: "#bus" }, 0);   // 🚌 29n: before the institute (pr 0 = always among the 7)
    var cls = afterClass(x.day, x.hm) ? classNewest(L, dowOf(x.day)) : [];
    if (cls.length) add({ k: "cls", e: "🏫", id: cls[0].id, n: cls[0].n, href: cls[0].href, id2: cls[1] ? cls[1].id : "", n2: cls[1] ? cls[1].n : "" }, 1);
    // ⭐ today's exams / class exam / سؤال اليوم / class quiz + the tournament round
    // 30e (Abdullah, Nov 7 2026 12:31 PM «هيدول الأهداف إذا عم ينحطو مع مسار اليوم مافي داعي ينحطو هون»): the old «✅ درس اليوم» goals sheet is
    // gone — EVERY one of its goals is a path step now: all of today's exams / class exams / سؤال اليوم (the first 2 among the 7, the rest
    // behind «+N كمان»), 🎯 كويز نقاط ضعفك (= the 💪 step when there is one), ⏱️ ٢٥ دقيقة دراسة, 🎮 لعبة وحدة, 📚 إضافي (behind «+N كمان»)
    var ni = 0; (x.imp || []).forEach(function (g) { if (g && g.ik) add({ k: "imp", e: g.e || "📅", ik: g.ik, n: g.n || "", s: g.s || "", href: g.href || "index.html" }, ni++ < 2 ? 2 : 6); });
    // 📌 the teacher's homework (admin → homework/, assets/homework.js) until its due date · 🎯 ONE «تحضير امتحان الفصل» step until Nov 15 (assets/midterm.js)
    (x.hw || []).slice(0, 2).forEach(function (w0) { if (w0 && w0.id) add({ k: "hw", e: "📌", id: w0.id, n: w0.title || "", subj: w0.subj || "", due: w0.due || "", note: w0.note || "", href: "#hw" }, 1); });
    if (x.mid && x.mid.k === "mid") add({ k: "mid", e: "🎯", id: x.mid.id, s: x.mid.s, s2: x.mid.s2 || "", light: x.mid.light | 0, left: x.mid.left | 0, n: x.mid.n | 0, dn: x.mid.dn | 0, tk: x.mid.tk || "", href: x.mid.href }, 1.9);   // 1.9: kept before a 2nd ⭐ when 🔁 takes its pinned place
    if (x.tn) add({ k: "duel", e: "⚔️", op: x.tn.op || "", href: "index.html#duel" }, 2);
    // ⚡ «5 دقايق» — the quick review of the lessons due today (assets/quick5.js); its sheet opens right on the home
    add({ k: "q5", e: "⚡", n: x.q5 | 0, href: "#nq5" }, 0.45);   // always on the path, even with 0 due («ما في شي اليوم»)
    // 🔁 التكرار المتباعد — ALWAYS on the path (Abdullah, Nov 3 2026 7:02 PM), right after Osman; the day's list is ≤ 20 (assets/srs.js)
    add({ k: "rev", e: "🔁", base: x.due | 0, href: "quiz.html?t=review" }, 0.5);
    // 📖 the lesson of the day: the timetable's «درس اليوم», else where he stopped, else the first unread
    var cur = null;
    if (x.today && x.today.id && (!cls.length || (x.today.id !== cls[0].id && x.today.id !== (cls[1] && cls[1].id)))) {
      cur = byId[x.today.id] || null;
      add({ k: "today", e: "📖", id: x.today.id, pk: x.today.pk || "", href: x.today.href, n: x.today.n || (cur ? cur.n : ""), more: x.today.more | 0 }, 0.8);   // 29f: درس اليوم always in the 7 (first step)
    } else if (x.last && x.last.href && !cls.length) {
      cur = x.last.id && byId[x.last.id] ? byId[x.last.id] : null;
      add({ k: "cont", e: "📖", id: cur ? cur.id : "", href: x.last.href, n: cur ? cur.n : x.last.name || "", part: x.last.part || "" }, 0.8);
    } else if (!cls.length) {
      var un = L.filter(function (l) { return !l.read && l.score == null; });
      cur = un.filter(function (l) { return (l.q | 0) >= 3; })[0] || un[0] || null;
      if (cur) add({ k: "new", e: "📖", id: cur.id, href: cur.href, n: cur.n }, 0.8);
    }
    if (!cur && cls.length) cur = byId[cls[0].id] || null;
    // 🧑‍🏫 Osman: 2 questions on the lesson of the moment (class lesson → the one he's on → the last one studied → any with questions)
    var oc = [cls[0] && cls[0].id, cls[1] && cls[1].id, x.last && x.last.id].concat(x.recent || [], [cur && cur.id]).filter(Boolean);
    L.filter(function (l) { return l.score != null; }).sort(function (a, b) { return a.score - b.score; }).forEach(function (l) { oc.push(l.id); });
    var oid = ""; for (var i = 0; i < oc.length && !oid; i++) if ((qids[oc[i]] || []).length >= 2) oid = oc[i];
    if (!oid) { var any = L.filter(function (l) { return (qids[l.id] || []).length >= 2; }); if (any.length) oid = any[h % any.length].id; }
    var ol = byId[oid] || cur, oq = oid ? pick2(qids[oid], h) : [];
    // 🔗 every other day Osman's 2nd question is an «اربط» one (an old lesson tied to this one / to one he studied) — still 2 questions
    var lk = (h >> 3) % 2 === 0 ? linkPick(x.links, oid, L, h) : "";
    if (lk && oq.length) oq = [oq[0], lk];
    add({ k: "osm", e: "🧑‍🏫", id: ol ? ol.id : "", n: ol ? ol.n : "", qs: oq, lk: lk || undefined }, 0);
    // 💪 one lesson from his own mistakes, else the most faded one
    var onPath = [cur && cur.id, cls[0] && cls[0].id, oid].filter(Boolean);
    var wk = weakPick(x.weak, onPath), wl = wk ? byId[wk.id] : null;
    if (wl) add({ k: "weak", e: "💪", id: wl.id, n: wl.n, href: wl.href, miss: wk.miss | 0, cnt: wk.cnt | 0 }, 5);
    else {
      var fd = L.filter(function (l) { return l.score != null && l.score < 70 && onPath.indexOf(l.id) < 0; }).sort(function (a, b) { return a.score - b.score || (a.id < b.id ? -1 : 1); })[0];
      if (fd) add({ k: "fade", e: fd.score < 40 ? "🔴" : "🟡", id: fd.id, n: fd.n, score: fd.score, href: fcHref(fd) }, 6);
    }
    // 🎮 not used for 2+ days
    var cs = {}; (x.cases || []).forEach(function (c) { cs[c] = 1; });
    var caseL = L.filter(function (l) { return cs[l.id] && (l.score != null || l.read || (cur && l.id === cur.id)); });
    var u = usePick(x.use, x.since, x.day, h, { cases: caseL.length > 0 });
    if (u) {
      var uh = u.f === "games" ? "games.html" : u.f === "cards" ? ((wl || cur) ? fcHref(wl || cur) : "hifzi.html") : u.f === "cases" ? caseL[h % caseL.length].href.split("#")[0] + "?case=" + encodeURIComponent(caseL[h % caseL.length].id) : u.f === "quiz" ? "quiz.html?n=10" : u.f + ".html";
      add({ k: "use", e: { games: "🎮", cards: "🃏", cases: "🩺", quiz: "⚡", highlights: "🖍️", notes: "📒" }[u.f], f: u.f, days: u.days, never: u.never ? 1 : 0, href: uh }, 5);
    }
    if (x.wex && x.wex.ready && !x.wex.done) add({ k: "wex", e: "🏁", bonus: 1, href: "quiz.html?t=mixed" }, 7);
    if (cur && (cur.q | 0) >= 3 && cur.id !== oid) add({ k: "quiz", e: "⚡", id: cur.id, n: cur.n, href: "quiz.html?t=" + encodeURIComponent(cur.t) + (cur.l ? "&l=" + encodeURIComponent(cur.l) : "") + "&n=10" }, 8);
    var cc = caseL.filter(function (l) { return (!wl || l.id !== wl.id) && onPath.indexOf(l.id) < 0; }); if (!cc.length) cc = caseL.filter(function (l) { return !wl || l.id !== wl.id; });
    if (cc.length && !(u && u.f === "cases")) { var c = cc[h % cc.length]; add({ k: "case", e: "🩺", id: c.id, n: c.n, href: c.href.split("#")[0] + "?case=" + encodeURIComponent(c.id) }, 9); }
    // 🎯 كويز نقاط ضعفك — the 💪 step IS it when there is one (its ✅ also comes from a weak-points quiz), else its own step
    if ((x.wq | 0) > 0 && !wl) add({ k: "wq", e: "🎯", id: x.day, n: x.wq | 0, href: "quiz.html?t=weak" }, 5.5);
    // ⏱️ ٢٥ دقيقة دراسة (reading / quizzes / one pomodoro round) and 🎮 one game — every day, ticked by themselves
    add({ k: "pomo", e: "⏱️", id: x.day, href: "index.html#study" }, 9.2);
    if (!(u && u.f === "games")) add({ k: "game", e: "🎮", href: "games.html" }, 9.6);
    // keep the 7 that matter most, then fill up to 5 with light ones
    cand.sort(function (a, b) { return a.pr - b.pr; });
    var steps = cand.slice(0, MAXS), more = cand.slice(MAXS).sort(byOrder), has = {}; steps.forEach(function (s) { has[s.k + (s.f || "")] = 1; });
    var fill = [{ k: "game", e: "🎮", href: "games.html", pr: 10, x: "usegames" }, { k: "cards", e: "🃏", href: cur ? fcHref(cur) : "hifzi.html", pr: 11, x: "usecards" }, { k: "qall", e: "⚡", href: "quiz.html?n=10", pr: 12, x: "quiz" }];
    var ag = L.filter(function (l) { return (l.read || l.score != null) && !steps.some(function (s) { return s.id === l.id; }); });   // 📖 a quick look back at an old lesson
    if (ag.length) fill.push({ k: "again", e: "📖", id: ag[h % ag.length].id, n: ag[h % ag.length].n, href: ag[h % ag.length].href, pr: 13, x: "again" });
    else fill.push({ k: "hl", e: "🖍️", href: "highlights.html", pr: 13, x: "usehighlights" });
    more.forEach(function (s) { has[s.k + (s.f || "")] = 1; });
    fill.forEach(function (f) { if (steps.length < MINS && !has[f.x] && !has[f.k]) { delete f.x; steps.push(f); } else delete f.x; });
    if (x.xtra && x.xtra.href) more.push({ k: "xtra", e: "📚", id: x.day, n: x.xtra.n || "", s: x.xtra.s || "", href: x.xtra.href, pr: 16 });   // 📚 إضافي — optional, never on top
    steps.sort(byOrder);
    return { steps: steps, more: more };
  }
  function fcHref(l) { return U().fcHref ? U().fcHref(l) : String(l.href).split("#")[0] + "?fc=" + encodeURIComponent(l.id); }
  function lessonsNow() { return U().lessonsNow ? U().lessonsNow() : []; }
  function lastNow(L) { return U().lastNow ? U().lastNow(L) : null; }
  function hmB() { try { var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Beirut", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date()), o = {}; p.forEach(function (x) { o[x.type] = +x.value; }); return (o.hour % 24) * 60 + (o.minute | 0); } catch (e) { var d0 = new Date(); return d0.getHours() * 60 + d0.getMinutes(); } }
  var cqItems = [];                                      // 📝 class quiz rows (assets/qstats.js «nursin:tile»)
  function impNow() {                                    // ⭐ today's exams / class exam / سؤال اليوم / class quiz (signed in; assets/goals.js)
    var G = w.NursinGoals, gl = []; try { gl = G && G.list ? G.list() || [] : []; } catch (e) {}
    return gl.filter(function (g) { return /^(ex:|cls:|dq$)/.test(String(g.k)); }).concat(cqItems).map(function (g) { return { ik: String(g.k || g.id || g.n), e: g.e || "📝", n: g.n || "", s: g.s || "", href: g.href || "", done: !!g.done }; });
  }
  function midNow() { var M = w.NursinMid; try { return M && M.step ? M.step(today()) : null; } catch (e) { return null; } }
  function hwNow() { var H = w.NursinHW; try { return H && H.open ? H.open(today()) : []; } catch (e) { return []; } }
  function tnNow() { var tn = lsGet("nursin_tn_v1"); return tn && tn.d === today() ? tn : null; }
  function weakNow() {                                   // mistakes per lesson (assets/weak.js items × the quiz bank)
    var it = (w.Weak && w.Weak.items ? w.Weak.items() : (lsGet("nursin_weak_v1") || {}).items) || {}, R = w.NursinRet, by = {};
    (w.QUIZ || []).concat(w.LINKQ || []).forEach(function (q) { var e = it[q.id]; if (!e) return; (q.ls || [R && R.ofQ ? R.ofQ(q) : null]).forEach(function (id) { if (!id) return; var b = by[id] || (by[id] = { id: id, miss: 0, cnt: 0 }); b.miss += e.miss | 0 || 1; b.cnt++; }); });
    return Object.keys(by).map(function (k) { return by[k]; });
  }
  function qidsNow() { var R = w.NursinRet, m = {}; (w.QUIZ || []).forEach(function (q) { var id = R && R.ofQ ? R.ofQ(q) : null; if (id && q.id) (m[id] || (m[id] = [])).push(q.id); }); return m; }
  function todayNow() {                                  // the timetable's lesson of the day (assets/lessons.js todayPlan), first part not read
    var LS = w.NursinLessons; if (!LS || !LS.todayPlan) return null; var ps = [];
    try { ps = LS.todayPlan() || []; } catch (e) { return null; }
    var m = LS.readMap ? LS.readMap() : {}, un = ps.filter(function (x) { return !LS.isRead(x, m); }); if (!un.length) return null;
    var x = un[0]; return { id: LS.base(x), pk: LS.key(x), href: x.href, n: LS.label ? LS.label(x) : x.n, more: un.length - 1 };
  }
  function q5Now() {                                    // ⚡ «5 دقايق»: lessons due today or earlier (localStorage nursin_quick5_v1)
    var x = lsGet("nursin_quick5_v1"), dk = today(), n = 0;
    if (x && x.items && typeof x.items === "object") Object.keys(x.items).forEach(function (k) {
      var it = x.items[k], dd = it && it.due ? String(it.due) : "";
      if (/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dd) && dd <= dk) n++;
    });
    return n;
  }
  function q5Done(day) { var x = lsGet("nursin_quick5_v1"), dk = day || today(); return !!(x && ((x.sk && x.sk.last === dk) || x.o === dk)); }   // finished today or opened it today (assets/quick5.js sets o)
  function q5DueNow() { return q5Now() > 0; }
  function recentNow() {                                 // lessons studied lately (read, quiz, cards), newest first
    var x = lsGet("nursin_ret_v1"), L = x && x.L ? x.L : {};
    return Object.keys(L).filter(function (k) { return L[k] && L[k].t; }).sort(function (a, b) { return L[b].t - L[a].t; }).slice(0, 5);
  }
  function ctxNow() {
    var L = lessonsNow(), S = w.NursinSRS, RT = w.Retain, wx = { ready: false, done: false }, us = U().usage ? U().usage() : (lsGet("nursin_use_v1") || { f: {} }), tn = tnNow();
    try { var st = RT && RT.wstatus ? RT.wstatus() : null; if (st) wx = { ready: !!st.ready, done: !!st.done }; } catch (e) {}
    return { bus: !!w.NursinBus, day: today(), hm: hmB(), due: S && S.count ? S.count() : 0, q5: q5Now(), last: lastNow(L), lessons: L, today: todayNow(), qids: qidsNow(), weak: weakNow(), use: us.f || {}, since: us.s || 0,
      recent: recentNow(), imp: impNow().filter(function (g) { return !g.done; }), tn: tn && tn.k === "todo" ? { op: tn.op || "" } : null, wex: wx, cases: (RT && RT.CASE_IDS) || [], links: (w.LINKQ || []).map(function (q) { return { id: q.id, ls: q.ls }; }), mid: midNow(), hw: hwNow(), wq: wqNow(), xtra: xtraNow() };
  }
  // 30e: the former goals-sheet data, read where the sheet read it (assets/weak.js store, assets/lessons.js extraRow, study.js / studytime.js)
  function wqNow() { try { if (w.Weak && w.Weak.count) return w.Weak.count() | 0; var x = lsGet("nursin_weak_v1"); return x && x.items ? Object.keys(x.items).length : 0; } catch (e) { return 0; } }
  function wqRanAfter(at) { var t = 0; try { t = w.Weak && w.Weak.ranAt ? w.Weak.ranAt() : ((lsGet("nursin_weak_v1") || {}).ran || 0); } catch (e) {} return !!t && t > at; }
  function xtraNow() {
    var L2 = w.NursinLessons; if (!L2 || !L2.extraRow) return null;
    try { var G = w.NursinGoals, gl = G && G.list ? G.list() || [] : []; return L2.extraRow(gl.filter(function (g) { return /^les:/.test(String(g.k)); }).map(function (g) { return String(g.k).slice(4); })); } catch (e) { return null; }
  }
  function studyMins(day) {
    var o = lsGet("nursin_study_v1"), a = lsGet("nursin_stact_v1"), p0 = o && o.td === day ? o.tp | 0 : 0, m = a && a.d === day ? Math.floor(Math.max(a.s | 0, a.r | 0) / 60) : 0;
    return { p: p0, m: m };
  }
  function plan() {
    var p = lsGet(PK), dk = today();
    if (p && p.d === dk && p.v === V && p.steps && p.steps.length) return upgrade(p);
    var prev = p && p.d && p.d < dk && p.steps ? p : null;
    var all = buildAll(ctxNow()), steps = all.steps, now = Date.now();
    p = { v: V, d: dk, at: now, steps: steps, more: all.more, done: {}, vis: {}, ans: {}, cls: afterClass(dk, hmB()) ? 1 : 0 };
    if (prev) { try { var cm = carryMerge(carryOf(prev, function (s) { return isDoneS(prev, s); }), p.steps, p.more); p.steps = cm.steps; p.more = cm.more; } catch (e) {} }   // ↩️ 29y
    lsSet(PK, p); push(p);
    return w.NursinCov ? upgrade(p) : p;               // 📚 30d: the coverage steps join the day's first plan too
  }
  // what changed since the morning: back from the institute → «راجع درس اليوم» joins; a new exam / class quiz / tournament round joins
  function upgrade(p) {
    var ch = false, x = null, now = Date.now();
    function ins(s) {
      s.at = now; p.steps.push(s); p.steps.sort(byOrder); ch = true;
      p.more = (p.more || []).filter(function (t) { return skey(t) !== skey(s); });
      while (p.steps.length > MAXS) {           // the lightest step not done yet goes behind «+N كمان» (never Osman / class / ⭐ / today's lesson) — nothing lost
        var drop = -1; p.steps.forEach(function (t, i) { if (t.cf || t.k === "due" || /^(bus|osm|rev|cls|imp|duel|mid|hw|today)$/.test(t.k) || t.k === "q5" || (p.done || {})[skey(t)]) return; if (drop < 0 || (t.pr | 0) >= (p.steps[drop].pr | 0)) drop = i; });
        if (drop < 0 && p.steps.filter(function (t) { return t.cf; }).length > 1) p.steps.forEach(function (t, i) { if (t.cf && !(p.done || {})[skey(t)]) drop = i; });   // ↩️ the last carried one waits behind «+N كمان»
        if (drop < 0) break; p.more.push(p.steps.splice(drop, 1)[0]); p.more.sort(byOrder);
      }
    }
    // 29f: a plan made before the merge (Osman first) takes the new order — the done ticks are keyed by step, so nothing is lost
    var o0 = p.steps.map(skey).join("|"); p.steps.sort(byOrder); if (p.steps.map(skey).join("|") !== o0) ch = true;
    if (!p.cls && afterClass(p.d, hmB())) {
      p.cls = 1; ch = true; x = ctxNow();
      var c = build(x).filter(function (s) { return s.k === "cls"; })[0];
      if (c && !p.steps.some(function (s) { return s.k === "cls"; })) ins(c);
    }
    var keys = {}; p.steps.forEach(function (s) { keys[skey(s)] = 1; });
    (p.more || []).forEach(function (s) { keys[skey(s)] = 1; });
    impNow().forEach(function (g) {
      var s = { k: "imp", e: g.e, ik: g.ik, n: g.n, s: g.s, href: g.href, pr: 2 }; if (g.done || keys[skey(s)]) return; keys[skey(s)] = 1;
      if (p.steps.filter(function (t) { return t.k === "imp"; }).length < 2) ins(s);
      else { s.pr = 6; s.at = now; p.more = (p.more || []).concat([s]).sort(byOrder); ch = true; }   // 30e: every goal stays on the path — the 3rd+ behind «+N كمان»
    });
    // 30e: a path made today before the goals moved here gets ⏱️ / 🎮 / 🎯 (behind «+N كمان» when the 7 are full)
    var all0 = p.steps.concat(p.more || []), hasK = function (k) { return all0.some(function (t) { return t.k === k || (k === "game" && t.k === "use" && t.f === "games"); }); };
    var toMore = function (s) { s.at = now; if (p.steps.length < MAXS) ins(s); else { p.more = (p.more || []).concat([s]).sort(byOrder); ch = true; } };
    if (!hasK("pomo")) toMore({ k: "pomo", e: "⏱️", id: p.d, href: "index.html#study", pr: 9.2 });
    if (!hasK("game")) toMore({ k: "game", e: "🎮", href: "games.html", pr: 9.6 });
    if (!hasK("wq") && !hasK("weak") && wqNow() > 0) toMore({ k: "wq", e: "🎯", id: p.d, n: wqNow(), href: "quiz.html?t=weak", pr: 5.5 });
    if (!hasK("q5")) toMore({ k: "q5", e: "⚡", n: q5Now(), href: "#nq5", pr: 0.45 });
    if (!hasK("xtra")) { var xr = xtraNow(); if (xr && xr.href) { p.more = (p.more || []).concat([{ k: "xtra", e: "📚", id: p.d, n: xr.n || "", s: xr.s || "", href: xr.href, pr: 16, at: now }]); ch = true; } }
    var tn = tnNow(); if (tn && tn.k === "todo" && !keys["duel:"]) ins({ k: "duel", e: "⚔️", op: tn.op || "", href: "index.html#duel", pr: 2 });
    hwNow().forEach(function (w0) { var s = { k: "hw", e: "📌", id: w0.id, n: w0.title || "", subj: w0.subj || "", due: w0.due || "", note: w0.note || "", href: "#hw", pr: 1 }; if (!keys[skey(s)] && p.steps.filter(function (t) { return t.k === "hw"; }).length < 2) { ins(s); keys[skey(s)] = 1; } });
    var mi = midNow(); if (mi && !p.steps.some(function (t) { return t.k === "mid"; })) { mi.pr = 2; ins(mi); }
    if (w.NursinBus) {                                   // 🚌 29n: joins on a class-day morning (path made before 4 AM), leaves at 2:30 PM / on other days
      var bOn = busOn(p.d, hmB()), hasB = p.steps.some(function (t) { return t.k === "bus"; });
      if (bOn && !hasB) ins({ k: "bus", e: "🚌", id: p.d, href: "#bus", pr: 0 });
      else if (!bOn && hasB) { p.steps = p.steps.filter(function (t) { return t.k !== "bus"; }); ch = true; }
      p.more = (p.more || []).filter(function (t) { return t.k !== "bus"; });
    }
    if (!p.steps.some(function (t) { return t.k === "rev"; })) ins({ k: "rev", e: "🔁", base: 0, href: "quiz.html?t=review", pr: 0.5 });   // 🔁 pinned, even on a path made before
    // 📅 29y: the lessons due for review today = ONE step «📅 راجع N دروس قبل ما تنساهم» → the list (hifzi.html#due, assets/revsched.js)
    var RV = w.NursinRev, nd = 0; try { var bi0 = RV && RV.batchInfo ? RV.batchInfo() : null; nd = bi0 ? bi0.n : RV && RV.dueCount ? Math.min(6, RV.dueCount()) : 0; } catch (e) {}   // 30l: today's batch (≤ 6)
    if (nd > 0 && !p.steps.concat(p.more || []).some(function (t) { return t.k === "due"; })) ins({ k: "due", e: "📅", id: p.d, n: nd, href: "hifzi.html#due", pr: 1 });
    // 📚 30d «وين واصل» (Abdullah, Nov 7 2026: «لازم الطالب يحرق ع كل الدروس»): at most 2 steps a day — «📖 درس ما فتحته» / «💪 قوّي: …»
    // (assets/cover.js steps(): never a lesson already on the path), added once per day (p.cv), the 7-step rule above still holds
    var CV = w.NursinCov; if (!p.cv && CV && CV.steps) { var cvs = []; try { cvs = CV.steps(p); } catch (e) {} if (cvs.length) { p.cv = 1; ch = true; cvs.slice(0, 2).forEach(function (s) { ins(s); }); } }
    if (carryClean(p)) ch = true;
    if (ch) { lsSet(PK, p); push(p); }
    return p;
  }
  function retRec(id) { var x = lsGet("nursin_ret_v1"); return x && x.L ? x.L[id] || null : null; }
  function readAfter(id, at) {                           // a part of lesson `id` read after `at` (assets/lessons.js nursin_read_v1)
    if (!id) return false; var m = lsGet("nursin_read_v1") || {}, k;
    for (k in m) if ((k === id || k.indexOf(id + "#") === 0) && +m[k] > at) return true;
    return false;
  }
  function useAt(f) { var o = lsGet("nursin_use_v1"); return o && o.f ? +o.f[f] || 0 : 0; }
  // is step i done now? (once done it stays done for the day)
  function isDone(p, i) { return isDoneS(p, p.steps[i]); }
  /* 30l (Abdullah Nov 7 7:59 PM: the 📅 review step and «سؤال اليوم» got crossed out without doing them): these steps tick ONLY by their own
     rule (📅 today's batch reviewed · 🔁 today's list answered · ⭐ that goal marked done) — a stray tick (an old «✅ خلصت» / any quiz
     finishing inside the sheet) is taken off on load. ruleNow: true / false, or null when the data isn't loaded yet (then nothing changes). */
  var RULE = { due: 1, rev: 1, imp: 1 };
  function ruleNow(s) {
    try {
      if (s.k === "due") { var RV = w.NursinRev, bi = RV && RV.batchInfo ? RV.batchInfo() : null; return bi ? !bi.left.length : null; }
      if (s.k === "rev") { var S = w.NursinSRS; return S && S.count ? S.count() === 0 : null; }
      if (s.k === "imp") { var G = w.NursinGoals, gl = G && G.list ? G.list() : null; if (!gl || !gl.length) return null; var g = impNow().filter(function (y) { return y.ik === s.ik; })[0]; return g ? !!g.done : null; }
    } catch (e) {}
    return null;
  }
  // which finishing event from the inline sheet really completes step s (30l: 📅/🔁/🧑‍🏫/🚌/📌/⚔️ never by event; ⭐ only its own goal)
  function evHits(s, t, det) {
    det = det || {};
    if (/^(due|rev|osm|bus|hw|duel)$/.test(s.k)) return false;
    if (s.k === "imp") { var ik = String(s.ik || ""); return (t === "nursin:goal-done" && !!det.k && det.k === ik) || (t === "nursin:quiz-done" && !!det.exam && ik === "ex:" + det.exam); }
    return t === "nursin:quiz-done" || t === "nursin:goal-done";
  }
  function isDoneS(p, s) {
    var key = skey(s), at = s.at || p.at, vis = (p.vis || {})[key] || 0, r;
    if ((p.done || {})[key]) { if (!RULE[s.k] || (p.ev || {})[key]) return true; var rk = ruleNow(s); if (rk !== false) return true; }   // 30l: a review / سؤال اليوم tick needs its real rule
    switch (s.k) {
      case "osm": var A = p.ans || {}; return s.qs && s.qs.length ? s.qs.every(function (q) { return A[q] != null; }) : vis > 0 && back(vis);
      case "bus": var B = w.NursinBus; return !!(B && B.isDone && B.isDone(p.d));   // 🚌 every question of the morning review answered
      case "rev": var S = w.NursinSRS; return !!(S && S.count) && S.count() === 0;
      case "due": var RV = w.NursinRev; try { return !!(RV && RV.batchDone) && RV.batchDone(); } catch (e) { return false; }   // 30l: today's batch (≤ 6) all reviewed — never a closed sheet   // 📅 every due lesson reviewed   // 🔁 today's list (≤ 20 + new ones) all answered
      case "today": if (s.pk) { var m = lsGet("nursin_read_v1") || {}; if (m[s.pk] || (s.pk.indexOf("#") > 0 && m[s.pk.split("#")[0]])) return true; } r = retRec(s.id); return !!(r && (r.rd || 0) > at);
      case "cls": r = retRec(s.id); return readAfter(s.id, at) || !!(r && (r.rd || 0) > at) || (!!s.id2 && readAfter(s.id2, at));
      case "cont": case "new": r = s.id ? retRec(s.id) : null; if ((r && (r.rd || 0) > at) || readAfter(s.id, at)) return true; return !s.id && vis > 0 && back(vis);
      case "quiz": r = retRec(s.id); return !!(r && r.t > at && r.t !== r.rd);
      case "weak": r = retRec(s.id); return readAfter(s.id, at) || !!(r && r.t > at && r.t !== r.rd) || wqRanAfter(at);   // 30e: = «🎯 كويز نقاط ضعفك»
      case "wq": return wqRanAfter(at) || wqNow() === 0;
      case "pomo": var sm = studyMins(p.d); return sm.m >= 25 || sm.p >= 1;          // 30e: ⏱️ 25 min read / quizzed today, or one pomodoro round
      case "cvn": r = retRec(s.id); return readAfter(s.id, at) || !!(r && (r.rd || 0) > at);   // 📚 the never-opened lesson read
      case "cvw": r = retRec(s.id); return !!(r && r.t > at && r.t !== r.rd);                    // 💪 a quiz / cards on the weak lesson
      case "fade": r = retRec(s.id); return !!(r && r.t > at && r.t !== r.rd) || (vis > 0 && back(vis) && !!(r && r.t > vis));
      case "wex": try { var st = w.Retain && w.Retain.wstatus ? w.Retain.wstatus() : null; return !!(st && st.done); } catch (e) { return false; }
      case "imp": var g = impNow().filter(function (y) { return y.ik === s.ik; })[0]; return !!(g && g.done);
      case "duel": var tn = tnNow(); return !!(tn && tn.k && tn.k !== "todo");
      case "mid": var M = w.NursinMid; return !!(M && M.stepDone && M.stepDone(s.id, 0));
      case "hw": var HW = w.NursinHW; return !!(HW && HW.isDone(s.id));
      case "custom": return !!s.doneAt || ctLoad().some(function (x) { return x.id === s.id && !x.del && !!x.doneAt; });
      case "use": if (s.f === "games") { var o = lsGet("nursin_study_v1"); if (o && o.td === p.d && (o.tg | 0) > 0) return true; } return useAt(s.f) > at;
      case "game": var o2 = lsGet("nursin_study_v1"); return !!(o2 && o2.td === p.d && (o2.tg | 0) > 0) || useAt("games") > at;
      case "cards": return useAt("cards") > at || (vis > 0 && back(vis));
      case "case": return useAt("cases") > at || (vis > 0 && back(vis));
      case "q5": return q5Done(p.d) || !q5DueNow();
      case "qall": return useAt("quiz") > at || (vis > 0 && back(vis));
      case "again": r = retRec(s.id); return readAfter(s.id, at) || !!(r && r.t > at);
      case "hl": return useAt("highlights") > at || (vis > 0 && back(vis));
      default: return vis > 0 && back(vis);
    }
  }
  function back(vis) { return Date.now() - vis > 20e3; }     // opened the step and came back (≥ 20 s later)
  function refreshDone(p) {
    var ch = false; p.done = p.done || {};
    p.steps.concat(p.more || []).forEach(function (s) {
      var k = skey(s);
      if (p.done[k] && RULE[s.k] && !(p.ev || {})[k] && ruleNow(s) === false) { delete p.done[k]; ch = true; return; }   // 30l: un-tick a false ✅
      if (!p.done[k] && isDoneS(p, s)) { p.done[k] = Date.now(); ch = true; }
    });
    if (carryClean(p)) ch = true;                       // ↩️ 29y: a carried step that is done disappears
    if (ch) { lsSet(PK, p); push(p); } return p;
  }
  /* ☁️ one path for all his devices: users/{uid}.dayPath {d, at, steps, done, ans} (no new rule: the owner may merge a field on his
     own profile — the same way lessonsRead / goalsList ride there). Same day: the plan made first wins, done ticks and answers merge. */
  var pushT = 0, pushCT = 0;
  function fbA() { var A = w.NursinFB; return A && A.user && A.fs && A.db ? A : null; }
  function pushCustom(arr) {
    if (!fbA()) return; clearTimeout(pushCT);
    pushCT = setTimeout(function () {
      var A = fbA(); if (!A) return;
      try { A.fs.setDoc(A.fs.doc(A.db, "users", A.user.uid), { customTasks: (arr || ctLoad()).slice(0, 30) }, { merge: true }).catch(function () {}); } catch (e) {}
    }, 1800);
  }
  function push(p) {
    if (!fbA() || !p) return; clearTimeout(pushT);
    var sn = snoozeMap();
    pushT = setTimeout(function () { var A = fbA(); if (!A) return; try { A.fs.setDoc(A.fs.doc(A.db, "users", A.user.uid), { dayPath: { d: p.d, at: p.at, v: p.v, steps: p.steps, more: (p.more || []).slice(0, 12), done: p.done || {}, ans: p.ans || {}, res: p.res || {}, cls: p.cls | 0, cv: p.cv | 0, snooze: sn } }, { merge: true }).catch(function () {}); } catch (e) {} }, 2500);
  }
  function merge(p, r) {                                 // pure (tests): local plan p + the account's copy r → the day's plan
    if (!r || typeof r !== "object" || r.d !== (p && p.d) || r.v !== V || !Array.isArray(r.steps) || !r.steps.length) return { p: p, ch: false };
    var ch = false, out = p;
    if (!p || (+r.at || 0) < (+p.at || 0)) { out = { v: V, d: r.d, at: +r.at || Date.now(), steps: r.steps.slice(0, MAXS), more: Array.isArray(r.more) ? r.more.slice(0, 12) : (p && p.more) || [], done: {}, vis: (p && p.vis) || {}, ans: {}, res: {}, cls: r.cls | 0, cv: r.cv | 0 }; ch = true; var k; if (p) { for (k in p.done || {}) out.done[k] = p.done[k]; for (k in p.ans || {}) out.ans[k] = p.ans[k]; for (k in p.res || {}) if (p.res[k]) out.res[k] = p.res[k]; } }
    var keys = {}; out.steps.concat(out.more || []).forEach(function (s) { keys[skey(s)] = 1; });
    var d2 = r.done || {}, a2 = r.ans || {}, r3 = r.res || {}, j;
    out.done = out.done || {}; out.ans = out.ans || {}; out.res = out.res || {};
    for (j in d2) if (keys[j] && !out.done[j]) { out.done[j] = +d2[j] || Date.now(); ch = true; }
    for (j in a2) if (out.ans[j] == null && /^(?:q\d{3}|k\d{2,3})$/.test(j)) { out.ans[j] = a2[j] | 0; ch = true; }
    for (j in r3) if (out.res[j] == null && r3[j] && typeof r3[j] === "object" && typeof r3[j].ok === "boolean") { out.res[j] = { ok: r3[j].ok, a: typeof r3[j].a === "number" ? r3[j].a : null, x: typeof r3[j].x === "string" ? r3[j].x : "" }; ch = true; }
    if (r.cls && !out.cls) { out.cls = 1; ch = true; }
    return { p: out, ch: ch };
  }
  function pull() {
    var A = fbA(); if (!A) return;
    A.fs.getDoc(A.fs.doc(A.db, "users", A.user.uid)).then(function (snap) {
      var data = snap.exists() ? (snap.data() || {}) : {};
      var r = data.dayPath || null, p = lsGet(PK); if (p && (p.d !== today() || p.v !== V)) p = null;
      var m = merge(p, r);
      if (r && r.snooze && r.snooze.d === today() && r.snooze.keys) {
        var sn = snoozeMap(), sk, snCh = false;
        for (sk in r.snooze.keys) if (!sn.keys[sk]) { sn.keys[sk] = +r.snooze.keys[sk] || Date.now(); snCh = true; }
        if (snCh) { lsSet(SNK, sn); m.ch = true; }
      }
      if (Array.isArray(data.customTasks)) {
        var loc = ctLoad(), mg = ctMerge(loc, data.customTasks);
        if (JSON.stringify(loc) !== JSON.stringify(mg)) { ctSave(mg, true); m.ch = true; }
      }
      if (m.ch) { lsSet(PK, m.p); draw(); }
      if (!r || r.d !== today() || (m.p && JSON.stringify(m.p.done) !== JSON.stringify(r.done || {}))) push(m.p || plan());
    }, function () {});
  }
  function curName(s, id, n) {             // the lesson's name in the language shown now (the list is patched in 🇫🇷 by assets/lang.js)
    var L = (w.NLESSONS && w.NLESSONS.list) || []; id = id || s.id;
    for (var i = 0; id && i < L.length; i++) if (L[i].s + ":" + (L[i].l || L[i].t) === id) return L[i].n;
    return lname(n || s.n || "");
  }
  function daysTxt(n) { return FR() ? n + " jours" : n === 2 ? "يومين" : n <= 10 ? n + " أيام" : n + " يوم"; }
  var USE = {
    games: ["🎮 صرلك % ما لعبت", "🎮 Ça fait % que tu n'as pas joué", "🎮 جرّب لعبة وحدة", "🎮 Essaie un jeu", "وصّل، صح ولا غلط، الذاكرة… دور واحد بيكفّي", "Relier, vrai ou faux, mémoire… une partie suffit"],
    cards: ["🃏 صرلك % ما فتحت البطاقات", "🃏 Ça fait % que tu n'as pas ouvert les cartes", "🃏 جرّب البطاقات السريعة", "🃏 Essaie les cartes rapides", "١٠ بطاقات بس، عرفتها ولا لأ", "Juste 10 cartes, sue ou pas"],
    cases: ["🩺 صرلك % ما حلّيت حالة مريض", "🩺 Ça fait % que tu n'as pas fait de cas clinique", "🩺 جرّب حالة مريض", "🩺 Essaie un cas clinique", "حالة واقعية و٣–٤ أسئلة متل الامتحان", "Un cas réel et 3–4 questions comme à l'examen"],
    quiz: ["⚡ صرلك % ما عملت كويز", "⚡ Ça fait % que tu n'as pas fait de quiz", "⚡ جرّب كويز ١٠ أسئلة", "⚡ Essaie un quiz de 10 questions", "١٠ أسئلة من كل المواد", "10 questions de toutes les matières"],
    highlights: ["🖍️ صرلك % ما راجعت تعليماتك", "🖍️ Ça fait % que tu n'as pas revu tes surlignages", "", "", "🔁 راجع تعليماتي، دقيقتين", "🔁 Revois tes surlignages, 2 minutes"],
    notes: ["📒 صرلك % ما فتحت ملاحظاتك", "📒 Ça fait % que tu n'as pas ouvert tes notes", "", "", "مرّ عليهن دقيقة، بيثبّتوا الدرس", "Une minute dessus, ça fixe la leçon"]
  };
  function texts(s) {                                 // ↩️ 29y: a carried step wears «↩️ من مبارح» before its own label
    var x = texts0(s); if (x && s.cf) x.tag = carryTag(s.cf, today()) + " · " + x.tag; return x;
  }
  // ↔️ 30g: a French name in brackets inside an Arabic title is isolated (same fix as the 30a lesson headers), so
  // «المحاليل الوريدية (Les solutés de perfusion)» never wraps as «Les solutés de) … (perfusion»
  function bidiT(s) { return String(s).replace(/\(([^()<>\u0600-\u06FF]*[A-Za-z\u00C0-\u024F][^()<>\u0600-\u06FF]*)\)/g, '<bdi dir="ltr" class="bdl">($1)</bdi>'); }
  function xtraT(s) {
    var xp = String(s.s || "").split(" · "), xl = xp.length > 2 ? xp[1] : "";
    return { t: xl ? T("إذا عندك وقت: ", "Si tu as le temps : ") + bidiT(esc(xl)) : T("إذا عندك وقت", "Si tu as le temps"), sub: esc(xl ? [xp[0]].concat(xp.slice(2)).join(" · ") : (s.s || "")) };
  }
  function subjOf(k) {
    if (!k) return null;
    for (var i = 0; i < SUBJ.length; i++) if (SUBJ[i].k === k) return SUBJ[i];
    return null;
  }
  function texts0(s) {
    var nm = bidiT(esc(curName(s)));
    switch (s.k) {
      case "osm": return { tag: T("الأستاذ عثمان", "Professeur Osman"), t: s.qs && s.qs.length ? T("🧑‍🏫 سؤالين سريعين عن «", "🧑‍🏫 Deux questions rapides sur « ") + nm + T("»", " »") : T("🧑‍🏫 اسأل الأستاذ عثمان", "🧑‍🏫 Demande au Professeur Osman"), sub: T("بتجاوب هون بلا ما تفتح شي", "Tu réponds ici, sans rien ouvrir"), min: 2 };
      case "due": var RV = w.NursinRev, bi = null, dn0 = s.n | 0, dl = []; try { bi = RV && RV.batchInfo ? RV.batchInfo() : null; if (bi) { dn0 = bi.n || dn0; dl = bi.left; } } catch (e) {}   // 30l: today's batch (≤ 6)
        var nl = RV && RV.nLes ? RV.nLes(dn0) : dn0 + " دروس", an0 = RV && RV.an ? RV.an : String;
        return { tag: T("📅 قبل ما تنسى", "📅 Avant d'oublier (قبل ما تنسى)"), t: T("📅 راجع " + nl, "📅 Révise " + nl + " (راجع)"),
          sub: (bi ? esc(T("راجعت " + an0(bi.done.length) + " من " + an0(bi.n), "Révisé " + bi.done.length + " sur " + bi.n)) + (bi.rest.length ? esc(T(" · الباقي بكرا", " · le reste demain")) : "") + (dl.length ? " · " : "") : "") +
            dl.slice(0, 2).map(function (l) { return esc(lname(l.n)); }).join(" · ") + (dl.length > 2 ? " +" + (dl.length - 2) : ""), min: Math.min(20, Math.max(3, dn0 * 3)) };
      case "bus": var BS = w.NursinBus, sbn = BS ? BS.subjects(s.id || today()).map(function (k) { var S0 = (w.NLESSONS && w.NLESSONS.subjects || {})[k]; return S0 ? T(S0.ar, S0.fr) : k; }).join(" · ") : "";
        var bp = BS && BS.prog ? BS.prog(s.id || today()) : null;   // 🚌 29o: fills the ~30 min ride; «12/30» once started
        return { tag: T("🚌 بالطريق عالدوام", "🚌 En route vers les cours"), t: T("🚌 مراجعة الطريق", "🚌 Révision du trajet"), sub: T("مواد اليوم: ", "Cours du jour : ") + esc(sbn) + (bp && bp.n ? " · " + bp.n + "/" + (bp.of || 30) : ""), min: 30 };
      case "cls": return { tag: T("🏫 رجعت من المعهد", "🏫 De retour de l'institut"), t: T("راجع درس اليوم: ", "Révise la leçon du jour : ") + nm, sub: s.id2 ? T("وكمان «", "Et aussi « ") + esc(curName(s, s.id2, s.n2)) + T("»", " »") : T("مرّ عليه وهوّي بعدو سخن", "Pendant que c'est encore frais"), min: 8 };
      case "imp": return { tag: T("⭐ مهم اليوم", "⭐ Important aujourd'hui"), t: bidiT(esc(s.n)), sub: bidiT(esc(s.s || "")), min: 10 };
      case "wq": return { tag: T("🎯 نقاط ضعفك", "🎯 Tes points faibles"), t: T("🎯 كويز نقاط ضعفك", "🎯 Quiz de tes points faibles"), sub: T((s.n | 0) + ((s.n | 0) === 1 ? " سؤال غلطت فيه" : " أسئلة غلطت فيها"), (s.n | 0) + " question(s) ratée(s) (أسئلة غلطت فيها)"), min: 5 };
      case "pomo": var sm2 = studyMins(today()); return { tag: T("⏱️ وقت الدرس", "⏱️ Temps d'étude"), t: T("⏱️ ٢٥ دقيقة دراسة", "⏱️ 25 min d'étude (٢٥ دقيقة دراسة)"), sub: sm2.m ? T("درست " + sm2.m + " د من ٢٥ (قراءة الدروس والكويز)", sm2.m + " min sur 25") : T("اقرا درس أو جولة بومودورو، بينحسب الوقت لحالو", "Lis une leçon ou fais un pomodoro, le temps se compte tout seul"), min: 25 };
      case "xtra": return { tag: T("📚 إضافي", "📚 En plus"), t: xtraT(s).t, sub: xtraT(s).sub, min: 5 };   // 30i: the title says WHAT the extra is (the tag already says «📚 إضافي»)
      case "mid": var M = w.NursinMid, sn = function (k) { return k === "weak" ? T("نقاط ضعفك", "tes points faibles") : esc(M && M.subjName ? M.subjName(k) : k); };   // 🎯 29q: today's item of «خطة الامتحانات» (📅 j: per-subject dates)
        var mk = s.tk === "weak" || s.s === "weak" ? T("١٠ أسئلة من نقاط ضعفك", "10 questions sur tes points faibles") : s.tk === "les" ? T("راجع أضعف درس: ", "Relis la leçon la plus faible : ") + sn(s.s) : s.tk === "quiz" ? T("١٠ أسئلة ", "10 questions ") + sn(s.s) : T("امتحان كامل ", "Examen complet ") + sn(s.s);
        return { tag: T("🎯 خطة الامتحانات · ⏳ باقي " + (s.left | 0) + " يوم" + (s.xl ? " لـ" + s.xl : ""), "🎯 Plan des examens · J-" + (s.left | 0) + (s.xf ? " · " + s.xf : "")), t: (s.light ? T("تحضير امتحان الفصل (خفيف): ", "Préparation de l'examen (léger) : ") : T("تحضير امتحان الفصل: ", "Préparation de l'examen : ")) + mk,
          sub: (s.n > 1 ? T("خطة اليوم ", "Plan du jour ") + (s.dn | 0) + "/" + s.n + (s.s2 ? T(" · وبعدها ", " · ensuite ") + sn(s.s2) : "") : s.light ? T("من أضعف دروسك", "Sur tes leçons faibles") : T("أسئلة من كل الدروس، مع وقت", "Des questions de toutes les leçons, chronométré")), min: s.tk === "mock" ? (M && M.sizeOf ? M.sizeOf(s.s) : 20) : 10 };
      case "hw": var SB = ((w.NLESSONS || {}).subjects || {})[s.subj] || null;
        var HR = w.NursinHW && w.NursinHW.raw ? w.NursinHW.raw(s.id) : null, hn = (HR && HR.notefr && T("", "fr")) ? HR.notefr : s.note;   // built-in homework: its own French note
        return { tag: T("📌 تذكير بالوظيفة", "📌 Rappel de devoir"), t: T("وظيفة: ", "Devoir : ") + "<bdi data-nofr>" + esc(s.n).replace(/\([^()]{1,40}\)/g, function (m) { return '<span style="white-space:nowrap">' + m + "</span>"; }) + "</bdi>",   // Nov 1 2026: the teacher's title as written (isolated, never word-translated), the due date on its own line
          sub: ["📅 " + T("التسليم ", "À rendre le ") + dueTxt(s.due), SB ? esc(T(SB.ar, SB.fr || SB.ar)) : esc(s.subj || ""), hn ? "<span data-nofr>" + esc(hn) + "</span>" : ""].filter(Boolean).join(" · "), min: 2 };
      case "custom": var CS = subjOf(s.subj);
        return { tag: T("📝 مهمّتي الخاصة", "📝 Ma tâche"), t: bidiT(esc(s.n || "")),
          sub: CS ? CS.e + " " + esc(T(CS.ar, CS.fr)) : T("مهمّة أضفتها لمسار اليوم", "Tâche ajoutée à ton parcours"), min: s.min || 10 };
      case "duel": return { tag: T("⭐ البطولة", "⭐ Le tournoi"), t: T("⚔️ دورك اليوم بالبطولة", "⚔️ C'est ton tour au tournoi") + (s.op ? T(" ضد ", " contre ") + "<bdi>" + esc(s.op) + "</bdi>" : ""), sub: T("٥ أسئلة بـ٨ دقايق، الرابح بيطلع عالدور الجاي", "5 questions en 8 minutes, le gagnant passe au tour suivant"), min: 4 };
      case "rev": var SR = w.NursinSRS, st = SR && SR.status ? SR.status() : { n: 0, nNew: 0, nOld: 0, planned: 0, total: 0 };
        return { tag: T("🔁 التكرار المتباعد", "🔁 Révision espacée"), n: st.n,
          t: st.n ? T(st.n + " سؤال اليوم", st.n + " question" + (st.n > 1 ? "s" : "") + " aujourd'hui") : st.planned || st.total ? T("✅ خلّصت مراجعة اليوم", "✅ Révision du jour terminée") : T("🌱 كل سؤال بتحلّو بيفوت هون", "🌱 Chaque question à laquelle tu réponds arrive ici"),
          sub: st.n ? (st.nNew && st.nOld ? T(st.nOld + " مراجعة + " + st.nNew + " جداد من دروسك", st.nOld + " à revoir + " + st.nNew + " nouvelles de tes leçons") : st.nNew ? T(st.nNew + " أسئلة جداد من الدروس يلّي قريتها", st.nNew + " nouvelles questions des leçons lues") : T("مستحقّين اليوم، الأقدم أوّل", "Prévues aujourd'hui, les plus anciennes d'abord"))
            : st.planned || st.total ? T("برافو 👏 الباقي بيرجعلك بوقتو", "Bravo 👏 le reste revient au bon moment") : T("حلّ كويز أو اقرا درس، وبكرا بتلاقي أسئلتك هون", "Fais un quiz ou lis une leçon : demain tes questions seront ici"),
          min: Math.max(2, Math.round(st.n * 0.6)) };
      case "today": return { tag: T("⭐ درس اليوم", "⭐ Leçon du jour"), t: "📖 " + nm, sub: s.more ? T("+" + s.more + " من دروس هالأسبوع", "+" + s.more + " des leçons de la semaine") : T("قراية قصيرة من جدول صفّك", "Une courte lecture du programme de ta classe"), min: 6 };
      case "cont": return { tag: T("درس", "Leçon"), t: T("كمّل: ", "Continue : ") + nm, sub: s.part ? esc(s.part) : T("من وين وقفت", "Là où tu t'es arrêté(e)"), min: 6 };
      case "new": return { tag: T("درس جديد", "Nouvelle leçon"), t: nm, sub: T("خمس دقايق قراءة بيكفّوا لنبلّش", "Cinq minutes de lecture pour commencer"), min: 5 };
      case "quiz": return { tag: T("كويز", "Quiz"), t: T("⚡ 10 أسئلة: ", "⚡ 10 questions : ") + nm, sub: T("بعد الدرس دغري، تا يثبت", "Juste après la leçon, pour fixer"), min: 5 };
      case "weak": return { tag: T("💪 من نقاط ضعفك", "💪 Tes points faibles"), t: T("ادرس «", "Étudie « ") + nm + T("»", " »"), sub: T("غلطت فيه " + s.miss + (s.miss === 1 ? " مرّة" : s.miss === 2 ? " مرّتين" : " مرّات") + " · اقراه وبعدين جرّب الكويز", "Tu t'es trompé(e) " + s.miss + " fois · lis-la puis refais le quiz"), min: 8 };
      case "cvn": return { tag: T("📚 وين واصل", "📚 Où j'en suis"), t: T("📖 درس ما فتحته: «", "📖 Leçon pas encore ouverte : « ") + nm + T("»", " »"), sub: T("عثمان: لازم نمرق على كل الدروس · ", "Osman : on passe sur toutes les leçons · ") + (s.c | 0) + T(" من ", " sur ") + (s.of | 0), min: 5 };
      case "cvw": return { tag: T("📚 وين واصل", "📚 Où j'en suis"), t: T("💪 قوّي: «", "💪 Renforce : « ") + nm + T("»", " »"), sub: T("علامتك فيه ", "Ton score : ") + (s.pct | 0) + T("٪ · اقرا الجزء وحلّ «كويز هالجزء»", " % · relis et fais le quiz de la partie"), min: 6 };
      case "fade": return { tag: T("عم يروح منّك", "S'efface"), t: T("رجّع «", "Récupère « ") + nm + T("»", " »"), sub: T("🃏 بطاقات سريعة · حفظك ", "🃏 Cartes rapides · mémoire ") + (s.score | 0) + "%", min: 4 };
      case "case": return { tag: T("حالة مريض", "Cas clinique"), t: "🩺 " + nm, sub: T("حالة واقعية و٣–٤ أسئلة متل الامتحان", "Un cas réel et 3–4 questions comme à l'examen"), min: 6 };
      case "use": var u = USE[s.f] || USE.games, nv = s.never && u[2];
        return { tag: T("اقتراح إلك", "Suggestion pour toi"), t: nv ? T(u[2], u[3]) : T(u[0], u[1]).replace("%", daysTxt(s.days | 0)), sub: T(u[4], u[5]), min: 3 };
      case "wex": return { tag: T("⭐ بونص هالأسبوع", "⭐ Bonus de la semaine"), t: T("📝 الامتحان الأسبوعي المختلط", "📝 L'examen hebdo mixte"), sub: T("جاهز ✨ ~٢٠ سؤال من كل المواد", "Prêt ✨ ~20 questions de toutes les matières"), min: 20 };
      case "game": return { tag: T("لعبة", "Jeu"), t: T("🎮 العب لعبة وحدة", "🎮 Joue une partie"), sub: T("وصّل، صح ولا غلط، الذاكرة", "Relier, vrai ou faux, mémoire"), min: 3 };
      case "again": return { tag: T("رجعة سريعة", "Petit retour"), t: T("📖 مرّ ٥ دقايق على «", "📖 5 minutes sur « ") + nm + T("»", " »"), sub: T("درس قديم، تا ما يروح منّك", "Une ancienne leçon, pour ne pas l'oublier"), min: 5 };
      case "hl": return { tag: T("تعليماتي", "Mes surlignages"), t: T("🖍️ راجع تعليماتك", "🖍️ Revois tes surlignages"), sub: "", min: 3 };
      case "q5": var q5n = s.n | 0;
        return { tag: T("⚡ 5 دقايق", "⚡ 5 min"),
          t: q5n ? T("⚡ عندك " + q5n + (q5n === 1 ? " درس بدّه مراجعة" : " دروس بدها مراجعة"), "⚡ " + q5n + (q5n === 1 ? " leçon à revoir" : " leçons à revoir")) : T("⚡ 5 دقايق — ما في دروس بدها مراجعة اليوم", "⚡ 5 min — rien à revoir aujourd'hui"),
          sub: q5n ? T("شرح قصير وأسئلة من نفس الدرس — بلا ما تفتح الدرس", "Explication courte + questions de la leçon, sans l'ouvrir") : T("بدك تراجع درس لحالك؟ اضغط هون", "Envie de réviser une leçon ? Clique ici"), min: 5 };
      case "qall": return { tag: T("كويز", "Quiz"), t: T("⚡ كويز 10 أسئلة", "⚡ Quiz de 10 questions"), sub: T("من كل المواد", "Toutes les matières"), min: 5 };
      default: return { tag: T("بطاقات", "Cartes"), t: T("🃏 بطاقات سريعة", "🃏 Cartes rapides"), sub: "", min: 3 };
    }
  }
  function dueTxt(day) {                               // «الخميس 5/11»
    if (!/^\d{4}-\d\d-\d\d$/.test(day || "")) return esc(day || ""); var dt = new Date(day + "T12:00:00Z");
    return T(["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"][dt.getUTCDay()], ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."][dt.getUTCDay()]) + " " + dt.getUTCDate() + "/" + (dt.getUTCMonth() + 1);
  }
  function ring(done, tot, size) {
    size = size || 50; var r = size / 2 - 3, c = 2 * Math.PI * r, f = tot ? done / tot : 0;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '" aria-hidden="true"><defs><linearGradient id="hzrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#99f6e4"/><stop offset="1" stop-color="#14b8a6"/></linearGradient></defs>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--hztrack)" stroke-width="5"/>' +
      '<circle class="hzrgf" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="url(#hzrg)" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(1) + " " + c.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/></svg>';
  }
  var CHEV = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M9 2 4 7l5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // ⏰ the line under the title: the moment of the day
  function phase(day, hm) {
    var wd = dowOf(day), cd = wd >= 4 && wd <= 6;
    if (cd && hm >= BACK) return T("🏠 رجعت من المعهد؟ منراجع يلي أخدتو اليوم", "🏠 De retour de l'institut ? On révise ce que tu as eu aujourd'hui");
    if (cd && hm >= 5 * 60) return T("🏫 يوم دوام (٧:٣٠–٢:٣٠): خطوات خفاف، والباقي بس ترجع", "🏫 Jour de cours (7h30–14h30) : étapes légères, le reste à ton retour");
    if (hm >= 5 * 60 && hm < 12 * 60) return T("☀️ صباح الخير! هيدا يومك خطوة خطوة", "☀️ Bonjour ! Voici ta journée, étape par étape");
    if (hm >= 12 * 60 && hm < 18 * 60) return T("🌤️ يومك خطوة خطوة، كمّل من وين وصلت", "🌤️ Ta journée étape par étape, continue où tu en es");
    return T("🌙 خطوات خفاف قبل ما تنام", "🌙 Quelques étapes légères avant de dormir");
  }
  /* 🧑‍🏫 Osman inside the path: greeting + mood (once a day, the same nursin_mood_v1 assets/coach.js reads), then 2 questions of the
     quiz bank, answered here: ✅/❌ + the explanation, like a real quiz answer (weak points, reviews and the lesson's memory move). */
  var MK = "nursin_mood_v1", fbQ = "", openK = "", osmSr = null;
  function moodNow() { var m = lsGet(MK); return m && m.d === today() ? m.m : ""; }
  function qById0(id) { var Q = (w.QUIZ || []).concat(w.LINKQ || []); for (var i = 0; i < Q.length; i++) if (Q[i].id === id) return Q[i]; return null; }
  // 🔀 29y: Osman's path questions come back in another shape when seen before — the same variant all day (answers kept per question)
  function qById(id) { var q = qById0(id), X = w.NursinVar; return q && X ? X.vary(q, { keep: "path:" + today() }) : q; }
  function osmPrompt(s) { var n = curName(s); return T("اشرحلي بالمختصر أهم نقاط درس «" + n + "»، وبعدين اسألني سؤال واحد عليه", "Explique-moi en bref les points clés de la leçon « " + n + " », puis pose-moi une question dessus"); }
  /* 🙋 «اسأل عثمان» (Nov 1 2026, assets/ask.js) under Osman's path question: free practice, so a hint before answering, the why after */
  function askS(q, k) { var X = w.NursinAsk; return X && q ? X.slot(X.fromQ(q, { answered: k != null, pick: k != null ? k : undefined, surface: "path" })) : ""; }
  function osmHtml(p, s, st) {
    var A = p.ans || {}, qs = (s.qs || []).map(qById).filter(Boolean), m = moodNow(), C = w.NursinCoach, cp = null, nm = first();
    qs.forEach(function (q) { var rr = p.res && p.res[q.id]; if (rr && q.a == null) { if (rr.a != null) q.a = rr.a; if (q.x == null && rr.x) q.x = rr.x; } });
    try { cp = C && C.pick && C.data ? C.pick(C.data()) : null; } catch (e) {}
    var h = '<div class="bx hzosm" data-step="' + esc(skey(s)) + '"><span class="k"><span>' + (st === "now" ? "▶ " + T("هلّق", "Maintenant") + " • " : "") + T("🧑‍🏫 الأستاذ عثمان", "🧑‍🏫 Professeur Osman") + '</span><span class="mini">' + (st === "done" ? T("✅ خلصت", "✅ Fait") : "~2" + T(" د", " min")) + "</span></span>";
    if (!m) h += '<p class="hzoq">' + T("👋 أهلا" + (nm ? " <bdi>" + esc(nm) + "</bdi>" : "") + "! كيفك اليوم؟", "👋 Salut" + (nm ? " <bdi>" + esc(nm) + "</bdi>" : "") + " ! Comment ça va aujourd'hui ?") + '</p><div class="hzmood">' +
      [["good", "😊 منيح", "😊 Bien"], ["ok", "😐 عادي", "😐 Normal"], ["tired", "😴 تعبان", "😴 Fatigué"]].map(function (x) { return '<button type="button" data-hzmood="' + x[0] + '">' + T(x[1], x[2]) + "</button>"; }).join("") + "</div>";
    if (cp && (cp.rest || cp.brk)) {                    // 🌿 تعبان / 50 min without a break → rest first (same rule as before)
      h += '<p class="hzoq">' + esc(cp.txt) + "</p>" + (cp.rest ? '<div class="hzoa"><button type="button" class="go" data-hzrest>' + T("☕ بلّش بريك ١٠ دقايق", "☕ Pause de 10 min") + '</button><button type="button" class="hzlk" data-hzskip>' + T("⏭️ مش هلّق", "⏭️ Pas maintenant") + "</button></div>" : "");
      return h + "</div>";
    }
    if (!qs.length) return h + '<p class="hzoq">' + T("عندك سؤال عن أي درس؟ اسألني وبشرحلك 😉", "Une question sur une leçon ? Demande-moi, je t'explique 😉") + '</p><div class="hzoa"><a class="go" href="tutor.html">' + T("💬 اسأل عثمان", "💬 Demander à Osman") + " " + CHEV + "</a></div></div>";
    var nA = qs.filter(function (q) { return A[q.id] != null; }).length, nOk = qs.filter(function (q) { return A[q.id] === q.a; }).length;
    var ack = m === "good" ? T("حلو! 😊 ", "Super ! 😊 ") : m === "ok" ? T("ماشي، منمشيها خفيفة 🙂 ", "D'accord, on y va doucement 🙂 ") : m === "tired" ? "🌿 " : "";
    var fq = fbQ ? qById(fbQ) : null;
    if (fq && p.res && p.res[fq.id] && fq.a == null) { var rf = p.res[fq.id]; if (rf.a != null) fq.a = rf.a; if (fq.x == null && rf.x) fq.x = rf.x; }
    if (fq && A[fq.id] != null) {                       // the answer just given: ✅/❌ + why
      var ok = A[fq.id] === fq.a;
      h += '<div class="hzqf ' + (ok ? "ok" : "bad") + '"><b>' + (ok ? T("✅ صح! برافو", "✅ Correct ! Bravo") : T("❌ الجواب: ", "❌ La réponse : ") + esc(fq.o[fq.a])) + "</b>" + (fq.x ? "<p>" + (fq.ls ? T("🔗 الرابط: ", "🔗 Le lien : ") : "") + esc(fq.x) + "</p>" : "") + "</div>";
      if (!ok && w.NursinWX) h += w.NursinWX.html(fq, A[fq.id], {});   // ❌ «ليش غلط؟» + 📖 + 🔁 (assets/wrongx.js)
      var SRo = w.NursinSRS;
      if (SRo && osmSr && osmSr.id === fq.id && SRo.tagHtml) {
        if (osmSr.p) h += '<p class="small wtag srcfok">' + esc(osmSr.p === "sure" ? T("✅ تمام، ما رح يرجع قبل ", "✅ Parfait, elle ne revient pas avant ") + SRo.daysTxt(osmSr.r.days) : T("🤔 ولا يهمّك، بيرجعلك ", "🤔 Pas grave, elle revient ") + SRo.inTxt(osmSr.r.days)) + "</p>";
        else { h += SRo.tagHtml(osmSr.r); if (osmSr.ok) h += '<div class="cfrow srcf"><span>' + T("🎯 كيف كان جوابك؟", "🎯 Ta réponse, c'était…") + '</span><button class="btn sm cfs" type="button" data-hzcf="sure">' + T("✅ كنت متأكد", "✅ J'étais sûr(e)") + '</button><button class="btn sm cfg" type="button" data-hzcf="guess">' + T("🤔 حزرت", "🤔 J'ai deviné") + "</button></div>"; }
      }
      h += askS(fq, A[fq.id]);   // 🙋 «اسأل عثمان» (assets/ask.js) under the answered question
      if (nA >= qs.length) h += '<p class="hzoq">' + (nOk === qs.length ? T("🔥 " + nOk + "/" + qs.length + "! الأستاذ عثمان فخور فيك", "🔥 " + nOk + "/" + qs.length + " ! Le Professeur Osman est fier de toi") : T("💪 " + nOk + "/" + qs.length + ". الغلطات رح ترجعلك بالمراجعة 🔁", "💪 " + nOk + "/" + qs.length + ". Tes erreurs reviendront en révision 🔁")) + "</p>";
      h += '<div class="hzoa">' + (nA < qs.length ? '<button type="button" class="go" data-hznext>' + T("السؤال التاني", "Question suivante") + " " + CHEV + "</button>" : '<button type="button" class="go" data-hznext>' + T("خلصنا", "Terminé") + " ✓</button>").replace("data-hznext>" + T("خلصنا", "Terminé"), "data-hznext data-end>" + T("خلصنا", "Terminé")) + "</div>";
    } else if (nA < qs.length) {                        // the next question
      var q = qs[nA];
      h += '<p class="hzoq">' + (nA ? (q.ls ? T("🔗 سؤال «اربط»: درس قديم مع درس جديد", "🔗 Question « Relier » : une ancienne leçon avec une nouvelle") : T("👨‍🏫 السؤال التاني:", "👨‍🏫 Deuxième question :")) : ack + T("خلّيني اسألك سؤالين سريعين عن «", "Laisse-moi te poser deux questions rapides sur « ") + esc(curName(s)) + T("»", " »")) + '</p><div class="hzqq"><small>' + (nA + 1) + "/" + qs.length + "</small>" + (q.ls && w.NursinX ? w.NursinX.linkLine(q) : "") + "<p>" + esc(q.q) + '</p><div class="hzqo">' +
        q.o.map(function (o, k) { return '<button type="button" data-hzq="' + esc(q.id) + '" data-k="' + k + '"><span>' + (FR() ? "abc" : "أبج").charAt(k) + "</span>" + esc(o) + "</button>"; }).join("") + "</div>" + askS(q) + "</div>";
    } else {                                            // both answered
      h += '<p class="hzoq">' + (nOk === qs.length ? T("🔥 " + nOk + "/" + qs.length + "! الأستاذ عثمان فخور فيك", "🔥 " + nOk + "/" + qs.length + " ! Le Professeur Osman est fier de toi") : T("💪 " + nOk + "/" + qs.length + ". الغلطات رح ترجعلك بالمراجعة 🔁", "💪 " + nOk + "/" + qs.length + ". Tes erreurs reviendront en révision 🔁")) + "</p>";
    }
    h += '<div class="hzoa hzoa2"><a class="hzlk" href="tutor.html?q=' + encodeURIComponent(osmPrompt(s)) + '">' + T("💬 اسأل عثمان عن هالدرس", "💬 Demande à Osman sur cette leçon") + "</a></div>";
    return h + "</div>";
  }
  // 29f (Abdullah, Nov 4 2026 12:15 PM «انت دمجن مع بعضن»): the 29d block «📋 المهام اليومية» is gone — the day's tasks (📖 درس اليوم first,
  // 🔁 the pinned reviews, 📌 homework, ⭐ exams…) and the rest of the path (🧑‍🏫 Osman, 💪, 🎮…) are ONE list «🧭 مسار اليوم», 5–7 steps,
  // right under the hospital card. What did not fit in 7 waits behind «+N كمان» (p.more) — nothing from either list is lost.
  // 30f (Abdullah, Nov 7 2026 12:46 PM «هيدي +6 كمان ما بدي ياها، خليهم دغري يكونو موجودين»): no «+N كمان» any more — every step
  // of the day (p.steps + p.more) is shown at once, in the path's own order (↩️ carried first, then ORDER; ties keep their place).
  function midFocus() {
    try {
      var M = w.NursinMid; if (!M || !M.focus) return null;
      var off = lsGet("nursin_exfocus_off_v1"); if (off && off.d === today()) return null;
      return M.focus(today());
    } catch (e) { return null; }
  }
  function midFocusRaw() {
    try { var M = w.NursinMid; return M && M.focus ? M.focus(today()) : null; } catch (e) { return null; }
  }
  function focusCaseStep(fx) {
    var sub = fx && fx.subs && fx.subs[0] ? fx.subs[0] : "cardio";
    var ids = (w.Retain && w.Retain.CASE_IDS) || [], cid = "";
    for (var i = 0; i < ids.length; i++) if (String(ids[i]).indexOf(sub + ":") === 0) { cid = ids[i]; break; }
    if (!cid && sub === "cardio") cid = "cardio:infarctus";
    if (!cid) return null;
    var pg = sub === "cardio" ? "cardio.html" : sub === "neuro" ? "neuro.html" : "index.html";
    return { k: "case", e: "🩺", id: cid, n: T("دراسة حالة: " + (sub === "cardio" ? "القلب" : sub), "Cas clinique : " + sub), href: pg + "?case=" + encodeURIComponent(cid) };
  }
  function cramRead(l, rm) {
    var LS = w.NursinLessons; rm = rm || (LS && LS.readMap ? LS.readMap() : {});
    if (rm[l.id]) return true;
    if (LS && LS.parts) {
      var ps = LS.parts.filter(function (x) { return LS.base(x) === l.id; });
      if (ps.length) return ps.every(function (x) { return LS.isRead(x, rm); });
    }
    return false;
  }
  function allSteps(p) {
    var snz = snoozeMap().keys || {};
    var a = (p.steps || []).concat(p.more || []).concat(ctActiveSteps()).filter(function (s) {
      if (!s || !s.k) return false;
      if (snz[skey(s)]) return false;
      if (s.k === "game" || s.k === "pomo" || s.k === "hl" || s.k === "xtra" || s.k === "duel") return false;
      if (s.k === "use" && (s.f === "games" || s.f === "highlights" || s.f === "notes")) return false;
      return true;
    }), i;
    var fx = midFocus();
    if (fx && fx.subs && fx.subs.length && fx.subs[0] !== "*") {
      if (fx.caseStudy && !a.some(function (s) { return s.k === "case" && s.id && fx.subs.indexOf(String(s.id).split(":")[0]) > -1; })) {
        var cs = focusCaseStep(fx); if (cs) a.unshift(cs);
      }
      a = a.filter(function (s) {
        if (s.k === "game" || s.k === "xtra" || s.k === "hl" || s.k === "pomo" || s.k === "again") return false;
        if (s.k === "use" && s.f !== "cases" && s.f !== "quiz" && s.f !== "cards") return false;
        if (/^(cvn|cvw|weak|fade|quiz|case|today|cont|new|cls)$/.test(s.k) && s.id) {
          var sp = String(s.id).split(":");
          if (fx.subs.indexOf(sp[0]) < 0) return false;
          if (fx.lessons && fx.lessons[sp[0]] && fx.lessons[sp[0]].indexOf(sp[1]) < 0) return false;
        }
        return true;
      });
    }
    function fxRank(s) {
      if (!fx) return rank(s);
      if (s.k === "mid") return -0.3;
      if (s.k === "case" && fx.caseStudy) return -0.25;
      if (s.id && fx.subs.indexOf(String(s.id).split(":")[0]) > -1) return -0.2;
      return rank(s);
    }
    var ix = a.map(function (s, j) { return { s: s, j: j }; });
    ix.sort(function (x, y) { return fxRank(x.s) - fxRank(y.s) || x.j - y.j; });
    for (i = 0; i < ix.length; i++) a[i] = ix[i].s;
    return a;
  }
  /* ⬇️ 30h (Abdullah, Nov 7 2026 1:15 PM «بمسار اليوم يلّي بيتم إنجازه ينحط بالأسفل»): done steps (✅ خلصت) go to the BOTTOM of the
     path; pending ones stay on top in their own order (↩️ carried first…), done ones keep their order among themselves. */
  function doneLast(a, D) {
    D = D || {}; var top = [], bot = [];
    (a || []).forEach(function (s) { (D[skey(s)] ? bot : top).push(s); });
    return top.concat(bot);
  }
  var seenDone = null, justK = {}, addOpen = false;                // ⬇️ keys drawn as done last time → a just-ticked step slides in once (no loop)
  function addFormHtml() {
    if (!addOpen) return "";
    var subOpts = '<option value="">' + esc(T("عام (بدون مادة)", "Général (sans matière)")) + "</option>" +
      SUBJ.map(function (s) { return '<option value="' + esc(s.k) + '">' + s.e + " " + esc(T(s.ar, s.fr)) + "</option>"; }).join("");
    return '<div class="bx hzcust-form" id="hzcust-form">' +
      '<div class="hzcust-fh"><b>➕ ' + esc(T("أضف مهمّة لمسار اليوم", "Ajouter une tâche")) + '</b><button type="button" class="hzcust-x" data-hzaddclose aria-label="' + esc(T("إغلاق", "Fermer")) + '">✕</button></div>' +
      '<input type="text" id="hzcust-inp" class="hzcust-inp" maxlength="90" placeholder="' + esc(T("مثلاً: تلخيص درس الـ ECG أو حل دورة 2022...", "Ex : Résumer la leçon ECG...")) + '">' +
      '<div class="hzcust-row">' +
        '<select id="hzcust-sub" class="hzcust-sel" aria-label="' + esc(T("المادة", "Matière")) + '">' + subOpts + '</select>' +
        '<select id="hzcust-min" class="hzcust-sel hzcust-min" aria-label="' + esc(T("المدة", "Durée")) + '">' +
          '<option value="5">' + esc(T("5 د", "5 min")) + '</option>' +
          '<option value="10" selected>' + esc(T("10 د", "10 min")) + '</option>' +
          '<option value="20">' + esc(T("20 د", "20 min")) + '</option>' +
          '<option value="30">' + esc(T("30 د", "30 min")) + '</option>' +
        '</select>' +
      '</div>' +
      '<div class="hzcust-acts">' +
        '<button type="button" class="btn sm pri" data-hzcustsave>✅ ' + esc(T("أضف للمسار", "Ajouter")) + '</button>' +
        '<button type="button" class="btn sm" data-hzaddclose>' + esc(T("إلغاء", "Annuler")) + '</button>' +
      '</div>' +
    '</div>';
  }
  function pathHtml(p) {
    var D = p.done || {}, st = doneLast(allSteps(p), D), tot = st.length, dn = 0, cur = -1, i, k0;
    var was = seenDone; seenDone = {}; for (k0 in D) seenDone[k0] = 1; justK = {};
    if (was) for (k0 in D) if (!was[k0]) justK[k0] = 1;
    for (i = 0; i < tot; i++) { if (D[skey(st[i])]) dn++; else if (cur < 0) cur = i; }
    var all = dn === tot, near = !all && dn > 0 && tot - dn <= 2, mn = 0;
    try { var sa = lsGet("nursin_stact_v1"); mn = sa && sa.d === today() ? Math.floor(Math.max(sa.s | 0, sa.r | 0) / 60) : 0; } catch (e) {}
    var line = all ? T("🎉 خلصت مسار اليوم! برافو عليك، بكرا منكمّل 💪", "🎉 Parcours du jour terminé ! Bravo, on continue demain 💪")
      : T("خلصت " + dn + " من " + tot, dn + " sur " + tot + " terminé(s)") + (near ? T(" • قرّبت تخلص 🔥", " • Presque fini 🔥") : dn === 0 ? T(" • يلا نبلّش 💪", " • On commence 💪") : T(" • كمّل هيك 👏", " • Continue comme ça 👏"));
    var fx = midFocus(), fxRaw = fx || midFocusRaw(), fxH = "";
    if (fx) {
      var dlTxt = fx.left === 0 ? T("اليوم!", "Aujourd'hui !") : fx.left === 1 ? T("بكرا!", "Demain !") : T("باقي " + fx.left + " أيام", "J-" + fx.left);
      var fcs = fx.caseStudy ? focusCaseStep(fx) : null;
      var cramLs = (fx.cram && w.NursinMid && w.NursinMid.lessonsOf) ? w.NursinMid.lessonsOf("cram") : [];
      var rm = w.NursinLessons && w.NursinLessons.readMap ? w.NursinLessons.readMap() : {};
      var cramDn = cramLs.filter(function (l) { return cramRead(l, rm); }).length;
      var cramListH = cramLs.length ? '<div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(245,158,11,.28);width:100%">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;flex-wrap:wrap"><small style="font-weight:700">' + T("📚 مرّ على كل الدروس فقرة فقرة للحفظ السريع:", "📚 Passe chaque leçon paragraphe par paragraphe :") + '</small><small style="font-weight:700">' + cramDn + '/' + cramLs.length + ' ✅</small></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' + cramLs.map(function (l) {
          var ok = cramRead(l, rm);
          return '<button type="button" class="btn sm" data-hzcramles="' + esc(l.href) + '" data-hzcramttl="' + esc(l.n) + '" style="text-align:start;max-width:100%;white-space:normal;line-height:1.3;padding:6px 10px;' + (ok ? 'opacity:.72;background:rgba(16,185,129,.16);border-color:rgba(16,185,129,.4)' : '') + '">' + (ok ? "✅ " : "📖 ") + esc(l.n) + "</button>";
        }).join("") + "</div></div>" : "";
      fxH = '<div class="bx" style="margin:6px 0 8px;padding:10px 13px;border-radius:14px;background:rgba(245,158,11,.13);border:1px solid rgba(245,158,11,.38);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
        '<div><b>🎯 ' + T("وضع التركيز: امتحان ", "Mode examen : ") + esc(fx.ar) + " (" + dlTxt + ')</b><small style="display:block;opacity:.85">' + T("المسار مركّز على الامتحان ومخفّف الخطوات التانية", "Parcours centré sur l'examen") + '</small></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
        (fx.cram ? '<button type="button" class="btn sm pri" data-hzcramqz>⚡ ' + T("كويز شامل للامتحان", "Quiz complet de l'examen") + "</button>" : "") +
        (fcs ? '<a class="btn sm pri" href="' + esc(fcs.href) + '">' + T("🩺 دراسة حالة قلب", "🩺 Cas clinique") + '</a>' : "") +
        '<button type="button" class="btn sm" data-hzexfocus="off">' + T("إظهار الكل", "Tout voir") + "</button></div>" + cramListH + "</div>";
    } else if (fxRaw) {
      fxH = '<div style="margin:4px 0 6px;text-align:start"><button type="button" class="btn sm" data-hzexfocus="on">🎯 ' + T("تفعيل وضع التركيز للامتحان", "Activer le mode examen") + "</button></div>";
    }
    var brkH = brkHtml(dn, all, cur);
    var addBtn = '<button type="button" class="btn" data-hzaddopen title="' + esc(T("أضف مهمّة خاصة", "Ajouter une tâche")) + '" style="padding:10px 11px;border-radius:13px;white-space:nowrap;font-weight:700">➕ ' + T("مهمّة", "Tâche") + "</button>";
    var qbtn = !all && cur >= 0
      ? '<div class="hzv2-act"><button type="button" class="btn pri" data-hzquick style="flex:1;min-width:130px;padding:10px 12px;font-weight:700;border-radius:13px">' + T("▶ ابدأ خطوة اليوم", "▶ Commencer") + '</button><button type="button" class="btn" data-hz5min style="padding:10px 11px;border-radius:13px;white-space:nowrap;font-weight:700">⚡ ' + T("٥ د", "5 min") + '</button>' + addBtn + '<button type="button" class="btn" data-hzqbrk="5" title="' + T("بريك ٥ دقايق", "Pause 5 min") + '" style="padding:10px 11px;border-radius:13px;white-space:nowrap">☕</button></div>'
      : '<div class="hzv2-act">' + addBtn + "</div>";
    var snzCnt = Object.keys(snoozeMap().keys || {}).length;
    var snzBar = snzCnt ? '<div class="hzsnz-bar"><span>⏭️ ' + esc(T("أجّلت " + snzCnt + (snzCnt === 1 ? " خطوة" : " خطوات") + " لبكرا", snzCnt + " étape(s) reportée(s) à demain")) + '</span><button type="button" class="btn sm" data-hzunsnooze>🔄 ' + esc(T("استرجاع الكل", "Tout restaurer")) + "</button></div>" : "";
    var h = '<div class="hzph hzv2-ph' + (all ? " all" : "") + '"><div class="hzrg">' + ring(dn, tot, 44) + '<div class="c"><b>' + dn + "/" + tot + "</b></div></div>" +
      '<div class="tx"><h2 id="hzpathh">' + T("🧭 مسار اليوم", "🧭 Parcours du jour") + '</h2><small>' + line + (mn ? ' · ⏱️ ' + mn + T(" د", " min") : "") + "</small></div></div>" +
      fxH + qbtn + addFormHtml() + brkH;
    h += stepsHtml(p, st, tot, dn, cur, D).replace('<ol class="hztl">', '<ol class="hztl' + (tot > 7 ? " hzlong" : "") + '">') + "</ol>" + snzBar;
    return h;
  }
  function stepsHtml(p, arr, tot, dn, cur, D) {
    var h = '<ol class="hztl">', i;
    for (i = 0; i < tot; i++) {
      var s = arr[i], x = texts(s), k = skey(s), st = D[k] ? "done" : i === cur ? "now" : "todo";
      if (s.bonus && st !== "done") st += " bonus";
      var canSnz = !D[k] && !/^(bus|osm)$/.test(s.k);
      var snzBtn = canSnz ? '<button type="button" class="hzsnz-btn" data-hzsnooze="' + esc(k) + '" title="' + esc(T("أجّل لبكرا", "Reporter à demain")) + '" aria-label="' + esc(T("أجّل لبكرا", "Reporter à demain")) + '">⏭️</button>' : "";
      h += '<li class="hzst ' + st + (s.k === "osm" ? " hzosmst" : "") + (D[k] && justK[k] ? " hzjust" : "") + '"><span class="nd" aria-hidden="true"><i>' + (D[k] ? "✓" : s.e) + "</i></span>";
      if (s.k === "osm" && ((st.indexOf("now") === 0) || openK === k || (fbQ && s.qs && s.qs.indexOf(fbQ) > -1))) { h += osmHtml(p, s, st.indexOf("now") === 0 ? "now" : D[k] ? "done" : "todo") + "</li>"; continue; }
      if (s.k === "custom") {
        var cs = subjOf(s.subj);
        h += '<div class="bx hzhwbx hzcustbx"><span class="k"><span>' + (st.indexOf("now") === 0 ? "▶ " + T("هلّق", "Maintenant") + " • " : "") + x.tag + '</span><span class="mini">' + (D[k] ? T("✅ خلصت", "✅ Fait") : "~" + x.min + T(" د", " min")) + "</span></span>" +
          (st.indexOf("now") === 0 ? "<h3>" + x.t + "</h3>" : "<b>" + x.t + "</b>") + "<small>" + x.sub + "</small>" +
          '<span class="hzhwbt">' +
            '<button type="button" class="btn sm hzhwok' + (D[k] ? " on" : "") + '" data-hzcustdone="' + esc(s.id) + '" aria-pressed="' + (D[k] ? "true" : "false") + '">' + (D[k] ? T("✅ خلصتها (تراجع)", "✅ Terminée") : T("خلصتها ✅", "Terminé ✅")) + "</button>" +
            (cs && cs.p ? '<a class="btn sm hzhwgo" href="' + esc(cs.p) + '">' + cs.e + " " + esc(T("افتح المادة", "Ouvrir")) + "</a>" : "") +
            '<button type="button" class="btn sm hzcust-del" data-hzcustdel="' + esc(s.id) + '" title="' + esc(T("حذف المهمّة", "Supprimer")) + '" aria-label="' + esc(T("حذف المهمّة", "Supprimer")) + '">🗑️</button>' +
          "</span></div>" + snzBtn + "</li>";
        continue;
      }
      if (s.k === "hw") {                               // 📌 homework: not a link — the text + his own «سلّمتها ✅»
        h += '<div class="bx hzhwbx" id="hw"><span class="k"><span>' + (st.indexOf("now") === 0 ? "▶ " + T("هلّق", "Maintenant") + " • " : "") + x.tag + '</span><span class="mini">' + (D[k] ? T("✅ سلّمتها", "✅ Rendu") : "") + "</span></span><b data-nofr>" + x.t + "</b>" + (x.sub ? "<small data-nofr>" + x.sub + "</small>" : "") +
          '<span class="hzhwbt"><a class="btn sm hzhwgo" href="homework.html?id=' + encodeURIComponent(s.id) + '" data-step="' + esc(k) + '">' + T("📄 الأسئلة", "📄 Questions") + "</a>" +   // Nov 1 2026: opens the homework page (questions + the teacher's photo)
          '<a class="btn sm hzhwosm" href="tutor.html?hw=' + encodeURIComponent(s.id) + '" data-step="' + esc(k) + '">' + T("🧑‍🏫 اشرحلي مع عثمان", "🧑‍🏫 Explique-moi avec Osman") + "</a>" +   // Nov 1 2026 (28m): Osman explains it, he tries, Osman corrects
          '<button type="button" class="btn sm hzhwok' + (D[k] ? " on" : "") + '" data-hzhw="' + esc(s.id) + '" aria-pressed="' + (D[k] ? "true" : "false") + '">' + (D[k] ? T("✅ سلّمتها", "✅ Rendu") : T("سلّمتها ✅", "Je l'ai rendu ✅")) + "</button></span></div>" + snzBtn + "</li>";
        continue;
      }
      if (s.k === "rev") {                              // 🔁 pinned: N today + what is coming + «شو هيدا؟» (not one big link: two buttons inside)
        var SRx = w.NursinSRS, nl = SRx && SRx.nextLine ? SRx.nextLine() : "";
        h += '<div class="bx hzhwbx hzrevbx' + (x.n ? " hot" : "") + '"><span class="k"><span>' + (st.indexOf("now") === 0 ? "▶ " + T("هلّق", "Maintenant") + " • " : "") + x.tag + '</span><span class="mini">' + (D[k] ? T("✅ خلصت", "✅ Fait") : "~" + x.min + T(" د", " min")) + "</span></span>" +
          (st.indexOf("now") === 0 ? "<h3>" + x.t + "</h3>" : "<b>" + x.t + "</b>") + "<small>" + x.sub + "</small>" + (nl ? '<small class="hzrevnx">' + esc(nl) + "</small>" : "") +
          '<span class="hzhwbt">' + (x.n ? '<a class="btn sm pri hzrevgo" href="' + esc(s.href) + '" data-step="' + esc(k) + '">' + T("▶ راجع هلّق", "▶ Réviser") + "</a>" : "") +
          '<button type="button" class="btn sm" data-srswhat>' + T("شو هيدا؟", "C'est quoi ?") + "</button></span></div>" + snzBtn + "</li>";
        continue;
      }
      var duel = s.k === "duel";
      h += (duel ? '<button type="button" class="bx" data-hzduel data-step="' + esc(k) + '">' : '<a class="bx" href="' + esc(s.href) + '" data-step="' + esc(k) + '">') + '<span class="k"><span>' + (st.indexOf("now") === 0 ? "▶ " + T("هلّق", "Maintenant") + " • " : "") + x.tag + '</span><span class="mini">' +
        (D[k] ? T("✅ خلصت", "✅ Fait") : "~" + x.min + T(" د", " min")) + "</span></span>" +
        (st.indexOf("now") === 0 ? "<h3>" + x.t + "</h3>" + (x.sub ? "<p>" + x.sub + "</p>" : "") + '<span class="nowft"><small>' + T("الخطوة ", "Étape ") + (i + 1) + T(" من ", " sur ") + tot + '</small><span class="go">' + (dn ? T("كمّل", "Continuer") : T("ابدأ", "Commencer")) + " " + CHEV + "</span></span>"
          : "<b>" + x.t + "</b>" + (x.sub && s.k !== "osm" && (s.k === "bus" || s.k === "weak" || s.k === "use" || s.k === "cls" || s.k === "imp" || s.k === "mid") ? "<small>" + x.sub + "</small>" : "")) + (duel ? "</button>" : "</a>") + snzBtn + "</li>";
    }
    return h;
  }

  /* ---------------- the page ---------------- */
  function hourB() { try { return +new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Beirut", hour: "numeric", hour12: false }).format(new Date()) % 24; } catch (e) { return new Date().getHours(); } }
  function greet(hr) { return hr >= 5 && hr < 12 ? T("صباح الخير ☀️", "Bonjour ☀️") : hr >= 12 && hr < 17 ? T("نهارك سعيد 🌤️", "Bon après-midi 🌤️") : T("مسا الخير 🌙", "Bonsoir 🌙"); }
  function first() {
    if (w.NursinName) return w.NursinName.greetName();          // ✏️ a name he chose shows whole; a Google name by its first word (assets/name.js)
    var A = w.NursinFB, me = N().me, n = (A && A.profile && A.profile.name) || (me && me.name) || ""; return String(n).trim().split(/\s+/)[0].slice(0, 18); }
  function streak() {
    var n = N(), me = n.me, s = 0, St = w.NursinStudy;
    try { if (me && n.streakNow) s = n.streakNow(me) | 0; else if (me && me.sDay) { var dk = today(), y = new Date(dk + "T12:00:00Z"); y.setUTCDate(y.getUTCDate() - 1); s = (me.sDay === dk || me.sDay === y.toISOString().slice(0, 10)) ? me.streak | 0 : 0; } } catch (e) {}
    try { var o = lsGet("nursin_study_v1"); if (St && St.streakNow && o) s = Math.max(s, St.streakNow(o) | 0); } catch (e) {}
    return s;
  }
  var root = null;
  function shieldCount() {
    var st = streak(), sh = lsGet("nursin_shield_v1") || { n: 0, lastAt: 0 };
    if (st >= 5 && Math.floor(st / 5) > (sh.lastAt | 0)) {
      sh.n = Math.min(2, (sh.n | 0) + 1); sh.lastAt = Math.floor(st / 5); lsSet("nursin_shield_v1", sh);
    }
    return sh.n | 0;
  }
  var homeTab = "path";
  function homeCss() {
    if (d.getElementById("hzv2css")) return;
    var s = d.createElement("style"); s.id = "hzv2css";
    s.textContent = ".hztop{display:contents}.hzv2-hd{display:flex;align-items:center;gap:8px;margin:2px 0 8px;position:sticky;top:6px;z-index:45;background:var(--hzglass2);-webkit-backdrop-filter:blur(16px) saturate(160%);backdrop-filter:blur(16px) saturate(160%);border:1px solid var(--hzedge);border-radius:22px;padding:6px 8px;box-shadow:0 6px 18px rgba(0,0,0,.08)}.hzv2-hd .t{flex:1;min-width:0}.hzv2-hd .t b{display:block;font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hzv2-hd .t small{display:block;font-size:11.5px;opacity:.72}.hzav-wrap{position:relative;display:inline-flex;flex-direction:column;align-items:center;flex-shrink:0}.hzav.is-pro{box-shadow:0 0 0 2.5px #f59e0b,0 0 12px rgba(245,158,11,.45) !important;border-radius:50%}.hzav-pro-pill{position:relative;margin-top:-9px;z-index:3;padding:1px 7px;border-radius:999px;border:1.5px solid var(--card,#fff);background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;font:inherit;font-size:9.5px;font-weight:900;letter-spacing:.2px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.22);line-height:1.45;white-space:nowrap}.hzav-pro-pill.adm{background:linear-gradient(135deg,#0f766e,#f59e0b)}.hzv2-p{display:inline-flex;align-items:center;gap:4px;padding:5px 9px;border-radius:999px;font-size:12px;font-weight:700;text-decoration:none;color:inherit;background:rgba(15,118,110,.1);border:1px solid rgba(15,118,110,.22);white-space:nowrap;touch-action:manipulation}.hzv2-ic{width:34px;height:34px;border-radius:50%;border:1px solid rgba(127,127,127,.24);background:var(--card,#fff);color:inherit;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;position:relative;flex-shrink:0;font-size:15px;touch-action:manipulation;transition:transform .12s cubic-bezier(.2,.8,.2,1)}.hzv2-ic:active,.hzv2-p:active,.hzv2-pc:active,.hzv2-qbtn:active,.hzmore-row:active,.hzv2-tab:active,.hzv2-bub:active{transform:scale(.97)}.hzv2-live{background:var(--card,#fff);border:1px solid rgba(16,185,129,.28);border-radius:18px;padding:9px 11px;margin:0 0 8px}.hzv2-lh{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:7px;gap:6px}.hzv2-ldot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 7px #10b981;margin-inline-end:5px}.hzv2-row{display:flex;gap:10px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}.hzv2-row::-webkit-scrollbar{display:none}.hzv2-bub{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:60px;max-width:68px;text-decoration:none;color:inherit;flex-shrink:0;touch-action:manipulation;transition:transform .12s cubic-bezier(.2,.8,.2,1)}.hzv2-ring{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;border:2.5px solid #10b981;background:rgba(16,185,129,.12);overflow:hidden;position:relative}.hzv2-ring.add{border-style:dashed;border-color:#0f766e;background:rgba(15,118,110,.1);color:#0f766e}.hzv2-ring img{width:100%;height:100%;object-fit:cover}.hzv2-bub b{font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:66px;display:block}.hzv2-bub small{font-size:10px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:66px;display:block}.hzv2-pro2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}.hzv2-pc{display:flex;align-items:center;gap:8px;padding:10px 11px;border-radius:16px;background:var(--card,#fff);border:1px solid rgba(15,118,110,.25);text-decoration:none;color:inherit;min-width:0;box-sizing:border-box;touch-action:manipulation;transition:transform .12s cubic-bezier(.2,.8,.2,1),border-color .15s}.hzv2-pc.hosp{border-color:rgba(220,38,38,.32);background:linear-gradient(135deg,rgba(220,38,38,.07),var(--card,#fff))}.hzv2-pc .pe{font-size:20px;flex-shrink:0}.hzv2-pc>span:last-child{min-width:0;flex:1}.hzv2-pc b{display:block;font-size:13px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hzv2-pc small{display:block;font-size:11px;opacity:.75;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hzv2-tabs{display:flex;gap:5px;padding:4px;border-radius:999px;background:rgba(127,127,127,.12);margin:0 0 10px}.hzv2-tab{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;padding:8px 8px;border-radius:999px;border:0;background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;touch-action:manipulation;transition:transform .12s cubic-bezier(.2,.8,.2,1),background-color .16s,color .16s}.hzv2-tab.on{background:#0f766e;color:#fff;box-shadow:0 2px 8px rgba(15,118,110,.3)}.hzv2-ph{margin:0 0 6px !important;padding:0 !important}.hzv2-act{display:flex;gap:6px;margin:6px 0 8px}.hzv2-sechd{font-size:12.5px;font-weight:800;opacity:.75;margin:12px 4px 6px}.hzv2-qgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px}.hzv2-qbtn{display:flex;align-items:center;gap:8px;padding:11px 12px;border-radius:16px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.22);text-decoration:none;color:inherit;font-weight:700;font-size:13px;min-width:0;box-sizing:border-box;touch-action:manipulation;transition:transform .12s cubic-bezier(.2,.8,.2,1)}.hzv2-qbtn span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hzmore-stack{display:flex;flex-direction:column;gap:8px;margin-top:6px}.hzmore-row{display:flex;align-items:center;gap:11px;width:100%;box-sizing:border-box;padding:12px 13px;border-radius:16px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.22);text-decoration:none;color:inherit;text-align:start;cursor:pointer;font:inherit;touch-action:manipulation;transition:transform .12s cubic-bezier(.2,.8,.2,1)}.hzmore-row .mi{font-size:22px;line-height:1;flex-shrink:0}.hzmore-row .mt{flex:1;min-width:0}.hzmore-row b{display:block;font-size:14px;line-height:1.3}.hzmore-row small{display:block;font-size:12px;opacity:.76;margin-top:2px}.hzmore-row .ma{opacity:.45;font-size:13px;flex-shrink:0}.hzpin:not([hidden]),.hzsubw:not([hidden]),.hzextra:not([hidden]){animation:hztfin .16s ease-out}@keyframes hztfin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.hzpin:not([hidden]),.hzsubw:not([hidden]),.hzextra:not([hidden]){animation:none}}.hzbrk-toast{position:fixed;top:14px;left:12px;right:12px;z-index:120;max-width:440px;margin:0 auto;padding:13px 15px;border-radius:18px;background:linear-gradient(135deg,#0f766e,#115e59);color:#fff;box-shadow:0 12px 32px rgba(0,0,0,.35);border:2px solid #f59e0b;display:flex;align-items:center;justify-content:space-between;gap:10px;animation:hzbpop .28s ease}@keyframes hzbpop{from{transform:translateY(-22px);opacity:0}to{transform:translateY(0);opacity:1}}.hzfoot{display:block !important;padding-inline-start:0 !important;margin:0 !important}.hzv2-pc.ward{border-color:rgba(15,118,110,.42);background:linear-gradient(135deg,rgba(15,118,110,.14),var(--card,#fff));margin:0 0 10px}.hzv2-pc.ward .wa{font-size:13px;opacity:.55;flex-shrink:0}html[data-theme=night] .hzv2-live,html[data-theme=night] .hzv2-pc,html[data-theme=night] .hzv2-qbtn,html[data-theme=night] .hzmore-row{background:rgba(15,23,42,.72)}html[data-theme=night] .hzv2-pc.ward{background:linear-gradient(135deg,rgba(15,118,110,.26),rgba(15,23,42,.82))}.hzst.now>.bx{background:linear-gradient(135deg,rgba(15,118,110,.14),rgba(20,184,166,.08));border-color:rgba(15,118,110,.45)}@media(max-width:430px){.hzv2-hd{gap:4px;padding:5px 6px;border-radius:20px}.hzv2-hd .hzav{flex:0 0 42px;width:42px;height:42px}.hzav-pro-pill{font-size:9px;padding:1px 5px}.hzv2-hd .t b{font-size:14px}.hzv2-p{padding:4px 6px;gap:2px;font-size:11.5px}.hzv2-ic{width:30px;height:30px;font-size:14px}.hzv2-tabs{gap:4px;padding:3px}.hzv2-tab{padding:7px 5px;font-size:12px}}@media(max-width:380px){.hzv2-hd{gap:3px;padding:5px}.hzv2-hd .hzav{flex:0 0 38px;width:38px;height:38px}.hzv2-hd .t b{font-size:13.5px}.hzv2-p{padding:4px;font-size:10.5px}.hzv2-ic{width:27px;height:27px;font-size:13px}.hzv2-tabs{gap:3px;padding:3px}.hzv2-tab{padding:7px 4px;font-size:11px}.hzv2-act{gap:4px}.hzv2-act .btn{padding:10px 8px!important;font-size:12.5px}.hzv2-act [data-hzquick]{flex:1 1 0!important;min-width:0!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}" +
      ".hmrx{border-radius:18px;padding:12px 13px;color:#fff;background:linear-gradient(150deg,#b45309,#92400e 55%,#7c2d12);box-shadow:0 16px 30px -22px rgba(180,83,9,.9);margin:12px 0}" +
      ".hmrx .hrxh{display:flex;align-items:center;gap:8px;font-weight:800;font-size:14px}" +
      ".hmrx .hrxtag{margin-inline-start:auto;font-size:9.5px;font-weight:800;background:rgba(255,255,255,.18);padding:2px 8px;border-radius:999px;white-space:nowrap}" +
      ".hmrx .hrxx{border:0;background:rgba(255,255,255,.16);color:#fff;width:26px;height:26px;border-radius:50%;font-family:inherit;font-size:13px;cursor:pointer;flex:none;line-height:1}" +
      ".hmrx .hrxt{margin:8px 0 0;font-size:12.5px;line-height:1.8;font-weight:600;white-space:pre-line;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer}" +
      ".hmrx.open .hrxt{-webkit-line-clamp:unset;display:block}" +
      ".hmrx .hrxf{display:flex;align-items:center;gap:8px;margin-top:9px}" +
      ".hmrx .hrxb{border:0;border-radius:999px;background:#fff;color:#92400e;font-family:inherit;font-weight:800;font-size:12px;padding:7px 13px;cursor:pointer}" +
      ".hmrx .hrxf small{font-size:10.5px;font-weight:700;opacity:.92}" +
      ".hmrx.said{background:linear-gradient(150deg,#0f766e,#115e59 60%,#0b3b3a);box-shadow:0 16px 30px -22px rgba(15,118,110,.9)}" +
      ".hmrx.said .hrxb{background:#99f6e4;color:#115e59}";
    (d.head || d.documentElement).appendChild(s);
  }
  function readinessPct() { var NL=w.NLESSONS||{},SB=NL.subjects||{},LS=w.NursinLessons,P=(LS&&LS.parts&&LS.parts.length)?LS.parts:(NL.parts||NL.list||[]),rm=LS&&LS.readMap?LS.readMap():(lsGet('nursin_read_v1')||{}),pq=lsGet('nursin_partq_v1')||{},ln=lsGet('nursin_learn_v1')||{},ex=lsGet('nursin_explan_v1')||{},M=w.NursinMid,earr=(M&&M.EXAMS&&M.EXAMS.length)?M.EXAMS:((lsGet('nursin_exams_cfg_v1')||{}).list||[]),td=new Date(Date.now()+2*36e5).toISOString().slice(0,10),admS=[],admD={},admL={},sigs=[]; earr.filter(function(e){return e&&e.d&&e.d>=td&&Array.isArray(e.subs)&&e.subs.length;}).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0;}).forEach(function(e){var any=false;e.subs.forEach(function(sk){if(sk==='*'||!SB[sk])return;if(admS.indexOf(sk)<0){admS.push(sk);admD[sk]=e.d;if(e.lessons&&Array.isArray(e.lessons[sk])&&e.lessons[sk].length)admL[sk]=e.lessons[sk].slice();any=true;}});if(any)sigs.push(e.d+':'+e.subs.join(',')+':'+JSON.stringify(e.lessons||{}));}); var admSig=sigs.join('|'),useAuto=!!(admS.length&&ex.manualSig!==admSig),subjs=useAuto?admS:(Array.isArray(ex.subjs)&&ex.subjs.length?ex.subjs:null),dates=useAuto?admD:(ex.dates||{}),lessons=useAuto?admL:(ex.lessons||{}),cStart=ex.cycleStart||{},revAll=ex.rev||{},nowTs=Date.now(),tot=0,dn=0; if(!subjs||!subjs.length)return 0; subjs.forEach(function(sk){ var dt=dates[sk]&&dates[sk]>=td?dates[sk]:(admD[sk]||''),ck=sk+'@'+dt,cs=+cStart[ck]||nowTs,rv=revAll[ck]||{},al=Array.isArray(lessons[sk])&&lessons[sk].length?lessons[sk]:(admL[sk]||null),m=P.filter(function(x){return x.s===sk&&(!al||al.indexOf(x.l||x.t)>-1);}); if(!m.length&&al)m=P.filter(function(x){return x.s===sk;}); m.forEach(function(x){ var pk=LS&&LS.key?LS.key(x):(x.s+':'+(x.l||x.t)+(x.p?'#'+x.p:'')),b=x.s+':'+(x.l||x.t),rmTs=Math.max(+rm[pk]||0,x.p?(+rm[b]||0):0),pqTs=Math.max(+(pq[pk]&&pq[pk].t)||0,+(pq[b]&&pq[b].t)||0),o=ln[x.href]||null,lnFin=(o&&o.finTs)?+o.finTs:0; if(rv[pk]||rmTs>=cs||pqTs>=cs||lnFin>=cs)dn+=1; else if(o&&(+o.ts||0)>=cs&&((o.i|0)>0||(o.ans&&Object.keys(o.ans).length>0)))dn+=0.5; }); tot+=m.length; }); return tot?Math.min(100,Math.round(100*dn/tot)):0; }
  function readinessHtml() { return ""; }
  function headHtml() {
    var nm = first(), bell = d.querySelector(".topbar .annbell"), dot = !!(bell && bell.classList.contains("on"));
    var shN = shieldCount(), rpct = readinessPct();
    var pst = w.NursinPro && w.NursinPro.status ? w.NursinPro.status() : null;
    var isAdm = pst && pst.mode === "admin", isPr = pst && (pst.mode === "admin" || pst.mode === "pro");
    var proPill = isPr ? '<button type="button" class="hzav-pro-pill' + (isAdm ? ' adm' : '') + '" data-proopen title="' + (isAdm ? 'لوحة الأدمن · Pro' : 'اشتراك Pro مفعّل') + '">' + (isAdm ? '👑 PRO' : '⭐ PRO') + '</button>' : '';
    return '<div class="hzv2-hd"><span class="hzav-wrap"><button class="hzav' + (isPr ? ' is-pro' : '') + '" type="button" data-hz="avatar" aria-label="' + T("غيّر صورتك", "Changer d'avatar") + '">' + (U().avHtml ? U().avHtml("hzavi") : '<span class="hzavi hzavx" aria-hidden="true">🙂</span>') + '<span class="hzavp" aria-hidden="true">✎</span></button>' + proPill + '</span>' +
      '<div class="t"><small>' + greet(hourB()) + '</small><b>' + (nm ? '<bdi>' + esc(nm) + '</bdi> 👋' : T("يا بطل 👋", "champion 👋")) + '</b></div>' +
      '<a class="hzv2-p" href="exam-prep.html" title="' + T("جاهزيتك للامتحان", "Préparation") + '">📊 <span dir="ltr">' + rpct + '%</span></a>' +
      '<a class="hzv2-p" href="me.html" title="' + T("سلسلة الدراسة", "Série") + '">🔥' + streak() + (shN ? '🛡️' : '') + '</a>' +
      '<a class="hzv2-ic" href="tutor.html" aria-label="' + T("الأستاذ عثمان", "Professeur Osman") + '" title="' + T("الأستاذ عثمان", "Professeur Osman") + '" style="text-decoration:none">👨‍🏫</a>' +
      '<button class="hzv2-ic" type="button" data-hz="search" aria-label="' + T("بحث", "Rechercher") + '">🔍</button>' +
      (bell ? '<button class="hzv2-ic" type="button" data-hz="bell" aria-label="' + T("الإعلانات", "Annonces") + '">🔔' + (dot ? '<span class="dot" style="position:absolute;top:4px;right:4px;width:7px;height:7px;border-radius:50%;background:#ef4444"></span>' : "") + '</button>' : "") + '</div>';
  }
  function liveStoriesHtml() {
    var lp = w.NursinLivePeers || { group: [], rooms: [], online: [] };
    var grp = lp.group || [], rms = lp.rooms || [], onl = lp.online || [];
    var liveN = grp.length + rms.length;
    var prSt = w.NursinPro && w.NursinPro.status ? w.NursinPro.status() : { ok: true, mode: "trial", daysLeft: 3 };
    var prLk = !prSt.ok;
    var h = '<div class="hzv2-live"><div class="hzv2-lh"><span><i class="hzv2-ldot"></i>' + T("معهد الزهراء لايف الآن", "Institut Al-Zahraa Live") + (liveN ? ' (' + liveN + ')' : '') + '</span><a href="study-buddy.html" data-hzprogo="شريك الدراسة لايف" style="color:#0f766e;text-decoration:none;font-size:11.5px">' + (liveN ? T("فوت عالقاعة ←", "Rejoindre ←") : T("بلّش دراسة ←", "Démarrer ←")) + '</a></div><div class="hzv2-row">';
    h += '<a class="hzv2-bub" href="study-buddy.html" data-hzprogo="شريك الدراسة لايف"><span class="hzv2-ring add">＋</span><b>' + T("ادرس لايف", "Étudier live") + '</b><small>' + T("جماعي/ثنائي", "Groupe/Duo") + '</small></a>';
    var seen = {};
    grp.slice(0, 8).forEach(function (g) {
      seen[g.uid] = 1;
      var fn = String(g.name || "طالب").split(/\s+/)[0].slice(0, 10);
      var av = g.photo ? '<img src="' + esc(g.photo) + '" alt="" referrerpolicy="no-referrer">' : esc(fn.charAt(0));
      h += '<a class="hzv2-bub" href="study-buddy.html" data-hzprogo="شريك الدراسة لايف"><span class="hzv2-ring">' + av + '</span><b>' + esc(fn) + '</b><small>' + esc(g.subj || "قاعة") + '</small></a>';
    });
    rms.slice(0, 4).forEach(function (r) {
      var fn = String(r.hostName || "طالب").split(/\s+/)[0].slice(0, 10);
      h += '<a class="hzv2-bub" href="study-buddy.html?room=' + encodeURIComponent(r.id) + '" data-hzprogo="شريك الدراسة لايف"><span class="hzv2-ring">🤝</span><b>' + esc(fn) + '</b><small>' + esc(r.topic || "ثنائي") + '</small></a>';
    });
    onl.slice(0, 6).forEach(function (o) {
      if (seen[o.uid]) return;
      var fn = String(o.name || "طالب").split(/\s+/)[0].slice(0, 10);
      var av = o.photo ? '<img src="' + esc(o.photo) + '" alt="" referrerpolicy="no-referrer">' : esc(fn.charAt(0));
      h += '<a class="hzv2-bub" href="study-buddy.html" data-hzprogo="شريك الدراسة لايف"><span class="hzv2-ring" style="border-color:rgba(16,185,129,.55)">' + av + '</span><b>' + esc(fn) + '</b><small>أونلاين</small></a>';
    });
    if (!grp.length && !rms.length && !onl.length) {
      h += '<a class="hzv2-bub" href="study-buddy.html" data-hzprogo="شريك الدراسة لايف"><span class="hzv2-ring">🏫</span><b>قاعة الزهراء</b><small>فوت وأشعر الكل</small></a>';
    }
    h += '</div></div>';
    h += '<div class="hzv2-pro2">' +
      '<a class="hzv2-pc' + (prLk ? ' lk' : '') + '" href="learn.html" data-hzprogo="وضع التعلّم"><span class="pe" aria-hidden="true">📖</span><span><b>' + T("التعلّم والإتقان", "Apprentissage") + '</b><small>' + T("فقرة فقرة + إتقان", "Paragraphe par parag.") + '</small></span></a>' +
      '<a class="hzv2-pc' + (prLk ? ' lk' : '') + '" href="exam-prep.html" data-hzprogo="خطة الامتحان والمصحّح الكتابي"><span class="pe" aria-hidden="true">📅</span><span><b>' + T("خطة الامتحان /20", "Plan examen /20") + '</b><small>' + T("جاهزيتك + تصحيح", "Plan + correcteur") + '</small></span></a>' +
      '</div>' +
      '<div class="hzv2-pro2" style="margin-bottom:8px">' +
      '<a class="hzv2-pc' + (prLk ? ' lk' : '') + '" href="lt-exams.html" data-hzprogo="دورات شهادة LT الرسمية (تمريض)"><span class="pe" aria-hidden="true">📜</span><span><b>' + T("دورات شهادة LT", "Annales LT") + '</b><small>' + T("أرشيف 2009–2024 + حلول", "2009-2024 + corrigés") + '</small></span></a>' +
      '<a class="hzv2-pc hosp" href="games.html#live"><span class="pe" aria-hidden="true">🏥</span><span><b>' + T("المستشفى لايف", "Hôpital Live") + '</b><small>' + T("حالة اليوم السريرية", "Cas clinique du jour") + '</small></span></a>' +
      '</div>' +
      '<a class="hzv2-pc ward" href="ward.html"><span class="pe" aria-hidden="true">🩺</span><span><b>' + T("محطة التمريض الذكية · جناح المستشفى", "Unité de soins · Salle de garde") + '</b><small>' + T("الأساتذة الـ3، حالات ER، الصيدلية وذاكرة الـ LT", "Les 3 profs, urgences ER, pharmacie & mémoire LT") + '</small></span><span class="wa" aria-hidden="true">' + T("◀", "▶") + '</span></a>';
    return h;
  }
  function chipsHtml() {
    return '<div class="hzv2-tabs" role="tablist">' +
      '<button type="button" role="tab" aria-selected="' + (homeTab === "path") + '" class="hzv2-tab' + (homeTab === "path" ? " on" : "") + '" data-hzt="path">🧭 ' + T("مسار اليوم", "Parcours") + '</button>' +
      '<button type="button" role="tab" aria-selected="' + (homeTab === "more") + '" class="hzv2-tab' + (homeTab === "more" ? " on" : "") + '" data-hzt="more">✨ ' + T("المزيد", "Plus") + '</button>' +
      '</div>';
  }
  function liveHtml() {
    var pb = (w.NursinPro && w.NursinPro.barHtml) ? w.NursinPro.barHtml() : "";
    return safeH(liveStoriesHtml, "") + pb;
  }
  var SUGK = "nursin_sug_open_v1";
  function sugHtml() {
    var fresh = !lsGet(SUGK);
    return '<a class="hzsug" href="suggest.html" data-hzsug><span class="hzsugi" aria-hidden="true">🛠️</span><span class="hzsugt"><b>' +
      T("اقتراحاتك — شو بدك نضيف أو نعدّل؟", "Tes idées — on ajoute ou on change quoi ?") + (fresh ? ' <em class="hzsugn">' + T("جديد", "Nouveau") + "</em>" : "") + "</b><small>" +
      T("➕ إضافة · ✏️ تعديل · 🐞 مشكلة — منقرا كل اقتراح ومنردّ عليك", "➕ Ajout · ✏️ Modif · 🐞 Bug — on lit tout et on te répond") + '</small></span><span class="hzsuga" aria-hidden="true">' + T("◀", "▶") + "</span></a>";
  }
  var parts = null;
  function rsmHtml() { var X = w.NursinResume; try { return X && X.html ? X.html() : ""; } catch (e) { return ""; } }
  function remHtml() { var R = w.NursinRem; try { return R && R.homeHtml ? R.homeHtml() : ""; } catch (e) { return ""; } }
  function isNewbie() {
    try {
      var X = w.NursinResume; if (X && X.get && X.get()) return false;
      var rm = lsGet("nursin_read_v1"); if (rm && typeof rm === "object" && Object.keys(rm).length) return false;
      var r = lsGet("nursin_ret_v1"), rl = r && (r.L || r.list);
      if (rl && (Array.isArray(rl) ? rl.length : Object.keys(rl).length)) return false;
      var NN = w.NursinNav; if (NN && NN.lastLesson && NN.lastLesson()) return false;
      var ln = lsGet("nursin_learn_v1"); if (ln && typeof ln === "object" && Object.keys(ln).length) return false;
      return true;
    } catch (e) { return true; }
  }
  function starterHtml() {
    var L = lessonsNow(), cands = [];
    for (var i = 0; i < L.length; i++) if (L[i] && L[i].href && String(L[i].href).indexOf("#") > 0) cands.push(L[i]);
    var pick = null;
    for (var j = 0; j < cands.length; j++) { if (!pick && (cands[j].q | 0) >= 3) pick = cands[j]; }
    if (!pick && cands.length) pick = cands[0];
    var href = pick ? "learn.html?u=" + encodeURIComponent(pick.href) : "learn.html";
    var ms = SUBJ.slice(0, 3).map(function (s) {
      return '<a href="' + s.p + '"><span class="e" aria-hidden="true">' + s.e + '</span><b>' + esc(T(s.ar, s.fr)) + '</b></a>';
    }).join("");
    return '<div class="hzstart" id="hzstart"><h3>🎓 ' + T("أول مرة هون؟", "Première fois ici ?") + '</h3>' +
      '<p>' + T("جرّب درس تجريبي قصير، أو افتح وحدة من المواد.", "Essaie une leçon d'essai courte, ou ouvre une matière.") + '</p>' +
      '<a class="hzstartbtn" href="' + esc(href) + '">▶ ' + T("ابدأ درس تجريبي", "Commencer une leçon d'essai") + '</a>' +
      '<div class="hzstartm">' + ms + '</div></div>';
  }
  function safeH(fn, fb) { try { return fn(); } catch (e) { try { console.warn("nursin: home", e); } catch (x) {} return fb || ""; } }
  function safePlan() {
    try { return refreshDone(plan()); } catch (e) {
      try { localStorage.removeItem(PK); } catch (x) {}
      try { return refreshDone(plan()); } catch (e2) {
        return { v: V, d: today(), at: Date.now(), steps: [], more: [], done: {}, vis: {}, ans: {} };
      }
    }
  }
  var lastTopH = "", lastPinH = "", lastLiveH = "", lastFoldH = "", lastSugH = "";
  function setHtml(el, h, prev) {
    if (!el || h === prev) return prev;
    el.innerHTML = h;
    return h;
  }
  function renderTabPanel(tab) {
    if (tab === "path") {
      var p = safePlan();
      var pathFallback = '<div class="bx" style="padding:14px;border-radius:14px;text-align:center"><p class="small">⚠️ صار تحديث ببيانات مسار اليوم.</p><button type="button" class="btn pri sm" data-hzresetpath>🔄 تحديث مسار اليوم</button></div>';
      var startH = isNewbie() ? safeH(starterHtml, "") : safeH(rsmHtml, "");
      lastPinH = setHtml(parts.pin, startH + safeH(function () { return pathHtml(p); }, pathFallback) + safeH(remHtml, ""), lastPinH);
      lastLiveH = setHtml(parts.live, safeH(liveHtml, ""), lastLiveH);
    }
    if (tab === "more") {
      lastFoldH = setHtml(parts.fol, safeH(function () { var UU = U(); return UU.foldsHtml ? UU.foldsHtml("hzm-", ["materials"]) : ""; }, ""), lastFoldH);
      lastSugH = setHtml(parts.sug, safeH(sugHtml, ""), lastSugH);
    }
  }
  function switchTab(next) {
    homeTab = next === "more" ? next : "path";
    if (!parts) { draw(); return; }
    var btns = parts.top ? parts.top.querySelectorAll("[data-hzt]") : [];
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute("data-hzt") === homeTab;
      btns[i].classList.toggle("on", on);
      btns[i].setAttribute("aria-selected", on ? "true" : "false");
    }
    parts.pin.hidden = homeTab !== "path";
    parts.live.hidden = homeTab !== "path";
    parts.livew.hidden = homeTab !== "path";
    parts.extra.hidden = homeTab !== "more";
    renderTabPanel(homeTab);
  }
  /* 🚑 روشتة الإنقاذ: the smart lab saves its plan in nursin_rx_v1; it is pinned above everything
     on the home until the student commits, dismisses it, or 3 days pass. */
  function rxUI() {
    // 🚑 the rescue card stays pinned at the very TOP of the home (above «مسار اليوم»), independent of where
    // #callcard sits now that it moved below #hz. anchor = the home root; NULL root = not the home page → nothing to do.
    var anchor = root || d.getElementById("hz");
    if (!anchor || !anchor.parentNode) return;
    var rx = null;
    try { rx = JSON.parse(w.localStorage.getItem("nursin_rx_v1") || "null"); } catch (e) {}
    var old = d.getElementById("hmrx");
    if (!rx || !rx.text || Date.now() - (+rx.at || 0) > 72 * 3600e3) { if (old) old.parentNode.removeChild(old); return; }
    var card = old;
    if (!card) {
      card = d.createElement("section");
      card.id = "hmrx"; card.className = "hmrx";
      card.innerHTML = '<div class="hrxh">🚑 روشتة إنقاذ اليوم<span class="hrxtag">من المختبر الذكي</span><button type="button" class="hrxx" aria-label="شيلها">✕</button></div>' +
        '<p class="hrxt"></p>' +
        '<div class="hrxf"><button type="button" class="hrxb"></button><small></small></div>';
      anchor.parentNode.insertBefore(card, anchor);
      card.querySelector(".hrxx").addEventListener("click", function () {
        try { w.localStorage.removeItem("nursin_rx_v1"); } catch (e) {}
        if (card.parentNode) card.parentNode.removeChild(card);
      });
      card.querySelector(".hrxt").addEventListener("click", function () { card.classList.toggle("open"); });
      card.querySelector(".hrxb").addEventListener("click", function () {
        var o = null; try { o = JSON.parse(w.localStorage.getItem("nursin_rx_v1") || "null"); } catch (e) {}
        if (!o) return;
        o.said = !o.said;
        try { w.localStorage.setItem("nursin_rx_v1", JSON.stringify(o)); } catch (e) {}
        rxUI();
      });
    }
    var open = card.classList.contains("open");
    card.className = "hmrx" + (rx.said ? " said" : "") + (open ? " open" : "");
    card.querySelector(".hrxt").textContent = String(rx.text).slice(0, 3000);
    card.querySelector(".hrxb").textContent = rx.said ? "✅ ملتزم فيها" : "التزمت فيها ✓";
    card.querySelector(".hrxf small").textContent = rx.said ? "برافو! خلّيها بالبال اليوم." : "اضغط لتثبيت التزامك";
  }
  function draw() {
    if (!root) return;
    homeCss();
    rxUI();
    if (!parts) {
      root.innerHTML = '<div class="hztop"></div>' +
        '<section class="hzpath" id="path" aria-labelledby="hzpathh"><div class="hzpin"></div>' +
        '<div class="hzextra" style="margin-top:6px"><div class="hzfoldsw"></div><div class="hzsugw" style="margin-top:10px"></div></div>' +
        '<div class="hzduelbox" id="hzduelbox" hidden></div></section>' +
        '<div class="hzlivew"></div><div class="hzxplw"></div>';
      parts = { top: root.querySelector(".hztop"), pin: root.querySelector(".hzpin"), extra: root.querySelector(".hzextra"), fol: root.querySelector(".hzfoldsw"), duel: root.querySelector(".hzduelbox"), sug: root.querySelector(".hzsugw"), live: root.querySelector(".hzxplw"), livew: root.querySelector(".hzlivew") };
      var du = d.getElementById("duel"); if (du) parts.duel.appendChild(du);
    }
    lastTopH = setHtml(parts.top, safeH(headHtml, "") + safeH(chipsHtml, ""), lastTopH);
    parts.pin.hidden = homeTab !== "path";
    parts.live.hidden = homeTab !== "path";
    parts.livew.hidden = homeTab !== "path";
    parts.extra.hidden = homeTab !== "more";
    renderTabPanel(homeTab);
  }
  function openDuel(scroll) {
    if (!parts) return; parts.duel.hidden = false;
    var du = d.getElementById("duel"), el = du || parts.duel;
    if (scroll !== false) setTimeout(function () { el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }); el.classList.add("pulse"); setTimeout(function () { el.classList.remove("pulse"); }, 1200); }, 30);
  }
  function save(p) { lsSet(PK, p); push(p); }
  function answerOsm(p, q, k) {
    p.pendO = p.pendO || {}; if (p.pendO[q.id]) return;
    p.pendO[q.id] = 1; save(p);
    var N = w.Nursin;
    function fail() { var p2 = lsGet(PK) || p; if (p2.pendO) delete p2.pendO[q.id]; save(p2); draw(); }
    if (!N || typeof N.checkAnswer !== "function") { fail(); return; }
    N.checkAnswer(q.id, k).then(function (r) {
      var p2 = lsGet(PK); if (!p2 || p2.d !== p.d) p2 = p;
      if (p2.pendO) delete p2.pendO[q.id];
      if (!r) { save(p2); draw(); return; }
      p2.res = p2.res || {}; p2.res[q.id] = { ok: !!(r.right), a: r.a, x: typeof r.x === "string" ? r.x : "" };
      if (r.a != null) { q.a = r.a; if (typeof r.x === "string") q.x = r.x; }
      p2.ans = p2.ans || {}; if (p2.ans[q.id] == null) p2.ans[q.id] = k;
      fbQ = q.id;
      var ok = !!r.right;
      try { if (w.Weak) w.Weak.record(q, ok); } catch (x) {}
      var srr = null; try { if (w.NursinSRS) srr = w.NursinSRS.answer ? w.NursinSRS.answer(q, ok) : w.NursinSRS.record(q, ok); } catch (x) {}
      try { var R = w.NursinRet, id = R && R.ofQ ? R.ofQ(q) : null; if (id && R.apply) R.apply(id, ok ? "ok" : "bad"); if (q.ls && R.apply) q.ls.forEach(function (y) { R.apply(y, ok ? "ok" : "bad"); }); } catch (x) {}
      osmSr = srr && typeof srr === "object" ? { id: q.id, r: srr, ok: ok, p: "" } : null;
      save(p2); draw();
    }, fail);
  }
  function stepClick(e) {
    var t = e.target.closest ? e.target : e.target.parentElement;
    var b;
    if ((b = t.closest("[data-hzresetpath]"))) { try { localStorage.removeItem(PK); } catch (x) {} draw(); return; }
    if ((b = t.closest("[data-hzt]"))) {
      switchTab(b.getAttribute("data-hzt") || "path");
      return;
    }
    if ((b = t.closest(".hzgh"))) { var TGU = U(); if (TGU.toggleGroup) TGU.toggleGroup(b); return; }
    var ai = t.closest("a.it");
    if (ai && (ai.getAttribute("href") || "") === "index.html#duel") { e.preventDefault(); openDuel(); return; }
    var p = lsGet(PK); if (!p || p.d !== today() || p.v !== V) return;
    if ((b = t.closest("[data-hzaddopen]"))) { addOpen = !addOpen; draw(); var inp0 = d.getElementById("hzcust-inp"); if (inp0) try { inp0.focus(); } catch (x) {} return; }
    if ((b = t.closest("[data-hzaddclose]"))) { addOpen = false; draw(); return; }
    if ((b = t.closest("[data-hzcustsave]"))) {
      var inp = d.getElementById("hzcust-inp"), sb = d.getElementById("hzcust-sub"), mn = d.getElementById("hzcust-min");
      if (inp && ctAdd(inp.value, sb ? sb.value : "", mn ? mn.value : 10)) { addOpen = false; draw(); }
      else if (inp) try { inp.focus(); } catch (x) {}
      return;
    }
    if ((b = t.closest("[data-hzcustdone]"))) {
      var cid = b.getAttribute("data-hzcustdone"), dval = ctToggle(cid);
      p.done = p.done || {};
      if (dval) p.done["custom:" + cid] = dval; else delete p.done["custom:" + cid];
      save(p); draw(); return;
    }
    if ((b = t.closest("[data-hzcustdel]"))) {
      var did = b.getAttribute("data-hzcustdel");
      if (ctDel(did)) { if (p.done) delete p.done["custom:" + did]; save(p); draw(); }
      return;
    }
    if ((b = t.closest("[data-hzsnooze]"))) {
      snoozeAdd(b.getAttribute("data-hzsnooze")); draw(); return;
    }
    if ((b = t.closest("[data-hzunsnooze]"))) {
      snoozeClear(); draw(); return;
    }
    if ((b = t.closest("[data-hzprogo]"))) {
      var fName = b.getAttribute("data-hzprogo");
      var tKey = fName && fName.indexOf("التعلّم") > -1 ? "learn" : "exam";
      if (w.NursinPro && !w.NursinPro.guard(fName, tKey)) { e.preventDefault(); return; }
      return;
    }
    if ((b = t.closest("[data-hz5min]"))) {
      var wkC = wqNow();
      if (wkC > 0) { openSheet("quiz.html?t=weak&n=5", "wq:" + today(), T("⚡ تحدّي ٥ دقايق (نقاط ضعفك)", "⚡ Défi 5 min")); return; }
      var pl5 = w.NursinPlanner && w.NursinPlanner.buildWeek ? w.NursinPlanner.buildWeek() : null;
      var fIt = pl5 && pl5.days[0] && pl5.days[0].items[0];
      if (fIt && (!w.NursinPro || w.NursinPro.canUse())) { openSheet("learn.html?u=" + encodeURIComponent(fIt.href), "fast:" + fIt.key, "⚡ " + esc(fIt.n)); return; }
      openSheet("quiz.html?n=5", "qall:" + today(), T("⚡ تحدّي ٥ دقايق", "⚡ Défi 5 min"));
      return;
    }
    if ((b = t.closest("[data-hzexfocus]"))) { lsSet("nursin_exfocus_off_v1", b.getAttribute("data-hzexfocus") === "off" ? { d: today() } : null); draw(); return; }
    if ((b = t.closest("[data-hzcramqz]"))) { openSheet("quiz.html?t=mid&s=cram", "mid:" + today(), T("⚡ كويز شامل للامتحان", "⚡ Quiz complet de l'examen")); return; }
    if ((b = t.closest("[data-hzcramles]"))) { var hr = b.getAttribute("data-hzcramles") || "", tt = b.getAttribute("data-hzcramttl") || ""; openSheet("learn.html?u=" + encodeURIComponent(hr), "cram:" + hr, "📖 " + esc(tt)); return; }
    if ((b = t.closest("[data-hzqbrk]"))) { brkAct(b.getAttribute("data-hzqbrk")); return; }
    if ((b = t.closest("[data-hzquick]"))) {
      var nowEl = root && root.querySelector(".hzst.now a[data-step], .hzst.now button[data-step], .hzst.now .go");
      if (nowEl) { nowEl.click(); return; }
      var firstOsm = root && root.querySelector('.hzst.now .hzqo button[data-hzq]');
      if (firstOsm) { firstOsm.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" }); return; }
    }
    if ((b = t.closest("[data-hzmood]"))) { lsSet(MK, { d: today(), m: b.getAttribute("data-hzmood"), t: Date.now() }); draw(); return; }
    if ((b = t.closest("[data-hzrest]")) || t.closest("[data-hzskip]")) {
      var sk = !b; lsSet("nursin_brk_v1", sk ? { at: Date.now(), s: 1 } : { at: Date.now() });
      if (!sk && w.NursinStudy && w.NursinStudy.pomoBreak) w.NursinStudy.pomoBreak(10);
      try { d.dispatchEvent(new CustomEvent("nursin:rest")); } catch (x) {} draw(); return;
    }
    if ((b = t.closest("[data-hzq]"))) {                 // 🧑‍🏫 an answer to Osman's question
      var q = qById(b.getAttribute("data-hzq")), k = +b.getAttribute("data-k"); if (!q) return;
      p.ans = p.ans || {}; if (p.ans[q.id] != null) return;
      if (q.a == null) { answerOsm(p, q, k); return; }
      p.ans[q.id] = k; fbQ = q.id; save(p);
      var ok = k === q.a;
      try { if (w.Weak) w.Weak.record(q, ok); } catch (x) {}
      var srr = null; try { if (w.NursinSRS) srr = w.NursinSRS.answer ? w.NursinSRS.answer(q, ok) : w.NursinSRS.record(q, ok); } catch (x) {}
      try { var R = w.NursinRet, id = R && R.ofQ ? R.ofQ(q) : null; if (id && R.apply) R.apply(id, ok ? "ok" : "bad"); if (q.ls && R.apply) q.ls.forEach(function (y) { R.apply(y, ok ? "ok" : "bad"); }); } catch (x) {}   // 🔗 both lessons
      osmSr = srr && typeof srr === "object" ? { id: q.id, r: srr, ok: ok, p: "" } : null;   // 🔁 drawn by osmHtml: the SRS line + «✅ كنت متأكد / 🤔 حزرت»
      draw(); return;
    }
    if ((b = t.closest("[data-hzcf]"))) {                // 🎯 confidence after a right answer to Osman
      var SRc = w.NursinSRS, kind = b.getAttribute("data-hzcf"), qq = osmSr ? qById(osmSr.id) : null; if (!SRc || !qq || osmSr.p) return;
      osmSr.r = SRc.regrade(qq, kind) || osmSr.r; osmSr.p = kind; if (kind === "guess") try { if (w.Weak) w.Weak.record(qq, false); } catch (x) {}
      draw(); return;
    }
    if ((b = t.closest("[data-hzhw]"))) {                // 📌 «سلّمتها ✅» (tap again to undo)
      var hid = b.getAttribute("data-hzhw"), HW = w.NursinHW; if (!HW) return; var on = !HW.isDone(hid); HW.tick(hid, on);
      if (!on && p.done) delete p.done["hw:" + hid]; save(p); draw(); return;
    }
    if ((b = t.closest("[data-hznext]"))) { fbQ = ""; if (b.hasAttribute("data-end")) openK = ""; draw(); return; }
    if ((b = t.closest("[data-hzduel]"))) { var dk = b.getAttribute("data-step"); if (dk) { p.vis = p.vis || {}; p.vis[dk] = Date.now(); lsSet(PK, p); } else if (parts && !parts.duel.hidden) { parts.duel.hidden = true; return; } openDuel(); return; }
    if ((b = t.closest('a[data-step^="bus:"]')) && w.NursinBus) { e.preventDefault(); p.vis = p.vis || {}; p.vis[b.getAttribute("data-step")] = Date.now(); lsSet(PK, p); w.NursinBus.open(p.d); return; }   // 🚌 29n: the flash review opens right here
    var a = t.closest("a[data-step]"); if (!a) return;
    var key = a.getAttribute("data-step");
    if (/^osm:/.test(key)) { e.preventDefault(); openK = openK === key ? "" : key; draw(); return; }
    p.vis = p.vis || {}; p.vis[key] = Date.now(); lsSet(PK, p);
    // Dec 15 2026 (Abdullah: «أي شي بالصفحة بفقس عليه وبتنفتحلي صفحته») : a path step now always
    // opens its real page instead of a sheet over the home page. The sheet engine stays below
    // (still used by the cram / quick-challenge buttons and search results).
  }

  /* ---------------- 30g «بدي الكويز والامتحانات وسؤال اليوم… مباشر من المسار» (Abdullah Nov 7 1:10 PM, + 🔁/📅 spaced review 1:11 PM) ----------------
     A quiz / exam / class exam / سؤال اليوم / 🔁 review / 📅 «لازم تراجع اليوم» step opens in a full-height sheet OVER home (desktop: a 720px modal):
     the very same page engine runs inside it (quiz.js, classes.html exams + سؤال اليوم, hifzi.html#due with revsched), in embed mode
     (?embed=1 + frame name «nzsheet», assets/theme.js: no header / nav / footer / ads), so scoring, ليش غلط، qvary, revsched, coverage,
     readiness and the class / friends exam records are exactly the same. URL stays index.html; ✕, «رجوع للمسار» and the back button close it
     at the same scroll; the step ticks ✅ when the embedded page says it finished (nursin:quiz-done / nursin:goal-done) or when its own rule holds. */
  var INL = /^(quiz\.html|exams\.html|classes\.html|hifzi\.html(\?[^#]*)?#due)/;
  function inlineHref(key, href) {
    if (/^(weak|wq):/.test(key)) href = "quiz.html?t=weak";          // 💪/🎯 = «كويز نقاط ضعفك» (30e)
    if (d && d.documentElement && String(d.documentElement.className).indexOf("gl-out") > -1) return "";   // signed out: the page itself shows its sign-in lock (never an ad-unlock inside the sheet)
    var lh = learnHref(key, href); if (lh) return lh;                // 📖 31f: a lesson to read = «وضع التعلّم» (paragraph → question → … → 🏁 كويز شامل)
    return INL.test(href) ? href : "";
  }
  /* 📖 31f (Abdullah, Nov 8 2026 7:34 PM «بالمسار محطوط كمّل درس الجودة، بس ما بدي فوت عالدرس… فقرة فقرة… وكل فقرة كويز عليها… وبالآخر كويز
     شامل»): every step that sends him to READ a lesson (📖 درس اليوم / كمّل / درس جديد, 🏫 the class lesson, 📚 the never-opened / weak one,
     📖 again) opens learn.html?u=<the part> in the same sheet (assets/learn.js); «📄 افتح الدرس كامل» stays inside it. Pure (tests). */
  var LRN = /^(today|cont|new|cls|cvn|cvw|again):/;
  function learnHref(key, href) {
    if (!LRN.test(String(key || ""))) return "";
    var m = /^(?:\.\/|\/)?([a-z0-9_-]+\.html)(#[^?#]*)?$/i.exec(String(href || "")); if (!m) return "";
    var R = w.NLESSONS, P = R && R.parts ? R.parts : [], ok = false;
    for (var i = 0; i < P.length; i++) if (String(P[i].href).split("#")[0] === m[1]) { ok = true; break; }
    return ok ? "learn.html?u=" + encodeURIComponent(m[1] + (m[2] || "")) : "";
  }
  function embUrl(h) { var i = h.indexOf("#"), hs = i > -1 ? h.slice(i) : "", b = i > -1 ? h.slice(0, i) : h; return b + (b.indexOf("?") > -1 ? "&" : "?") + "embed=1" + hs; }
  var sh = null, shKey = "", shY = 0, shPush = false, shT = 0, shFin = false;
  function shStep(p) { var all = (p.steps || []).concat(p.more || []); for (var i = 0; i < all.length; i++) if (skey(all[i]) === shKey) return all[i]; return null; }
  function openSheet(href, key, ttl) {
    if (sh) closeSheet();
    shKey = key; shFin = false; shY = w.pageYOffset || d.documentElement.scrollTop || 0;
    sh = d.createElement("div"); sh.className = "nzsh"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
    sh.innerHTML = '<div class="nzshc"><div class="nzshh"><button type="button" class="nzshx" aria-label="' + T("سكّر ورجاع عالمسار", "Fermer, retour au parcours") + '">✕</button><b>' + (ttl || "🧭") + "</b></div>" +
      '<div class="nzshb"><iframe name="nzsheet" title="' + T("مسار اليوم", "Parcours du jour") + '" src="' + esc(embUrl(href)) + '"></iframe></div>' +
      '<div class="nzshf" hidden><button type="button" class="btn pri nzshback">' + T("✅ خلصت · رجوع للمسار", "✅ Fini · Retour au parcours (رجوع للمسار)") + "</button></div></div>";
    d.body.appendChild(sh); d.documentElement.classList.add("nzshon");
    sh.addEventListener("click", function (e) { var t = e.target; if (t === sh || (t.closest && t.closest(".nzshx,.nzshback"))) shBack(); });
    try { history.pushState({ nzs: 1 }, "", location.href); shPush = true; } catch (x) { shPush = false; }
    shT = setInterval(function () { shCheck(); }, 1500); setTimeout(function () { shCheck(); }, 60);
  }
  function shBack() { if (shPush && history.state && history.state.nzs) { try { history.back(); return; } catch (x) {} } closeSheet(); }
  function closeSheet() {
    if (!sh) return; clearInterval(shT); shCheck();
    if (sh.parentNode) sh.parentNode.removeChild(sh); sh = null; shPush = false; shKey = "";
    d.documentElement.classList.remove("nzshon"); draw(); try { w.scrollTo(0, shY); } catch (x) {}
  }
  function shDone() { shFin = true; if (sh) { var f = sh.querySelector(".nzshf"); if (f) f.hidden = false; } }
  // 📅 30l: the review sheet always shows «راجعت X من N» + «رجوع للمسار»; «✅ خلصت» only once today's batch is really reviewed
  function shFoot(p, s, ok) {
    if (!sh || s.k !== "due") return false; var f = sh.querySelector(".nzshf"), RV = w.NursinRev, bi = null; if (!f) return true;
    try { bi = RV && RV.batchInfo ? RV.batchInfo() : null; } catch (e) {}
    var an0 = RV && RV.an ? RV.an : String, pg = bi && bi.n ? T("راجعت " + an0(bi.done.length) + " من " + an0(bi.n), "Révisé " + bi.done.length + " sur " + bi.n + " (راجعت)") : "";
    var b = f.querySelector(".nzshback"), g = f.querySelector(".nzshpg");
    if (!g) { g = d.createElement("span"); g.className = "nzshpg"; f.insertBefore(g, f.firstChild); }
    g.textContent = pg; if (b) b.textContent = ok ? T("✅ خلصت · رجوع للمسار", "✅ Fini · Retour au parcours (رجوع للمسار)") : T("رجوع للمسار", "Retour au parcours (رجوع للمسار)");
    f.hidden = false; return true;
  }
  function shCheck(mark, t, det) {
    if (!sh || !shKey) return; var p = lsGet(PK); if (!p || p.d !== today()) return; var s = shStep(p); if (!s) return;
    if (mark && !evHits(s, t, det)) mark = false;                                  // 30l: only the event that really finishes THIS step
    if (mark) { p.done = p.done || {}; p.ev = p.ev || {}; if (!p.done[shKey]) { p.done[shKey] = Date.now(); p.ev[shKey] = 1; save(p); } }
    var ok = mark || isDoneS(p, s);
    if (shFoot(p, s, ok)) { if (ok) shFin = true; return; }
    if (ok) shDone();
  }
  if (w.addEventListener) {
    w.addEventListener("popstate", function () { if (sh) { shPush = false; closeSheet(); } });
    w.addEventListener("message", function (e) {
      if (!sh || e.origin !== location.origin) return; var m = e.data; if (!m || typeof m !== "object") return;
      if (m.nz === "close") { shBack(); return; }
      if (m.nz === "ev") shCheck(m.t === "nursin:quiz-done" || m.t === "nursin:goal-done", m.t, m.d);
    });
    w.addEventListener("keydown", function (e) { if (sh && (e.key === "Escape" || e.key === "Esc")) shBack(); });
  }
  /* ---------------- ☕ Smart Break Timer between study steps (5–6 min TikTok/rest + notification) ---------------- */
  var QBK = "nursin_qbrk_v1";
  function brkGet() { var o = lsGet(QBK), dk = today(); return o && o.d === dk ? o : { d: dk, seenDn: 0, offer: false, end: 0, mins: 5, notified: false }; }
  function brkSet(o) { o.d = today(); lsSet(QBK, o); }
  function brkFmt(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); s %= 60; return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s; }
  function brkBeep() {
    try { if (navigator.vibrate) navigator.vibrate([250, 120, 250, 120, 250]); } catch (e) {}
    try {
      var C = w.AudioContext || w.webkitAudioContext; if (!C) return; var c = new C();
      [587, 880, 1046].forEach(function (f, i) { var o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + i * 0.22; o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28); o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.3); });
      setTimeout(function () { try { c.close(); } catch (e) {} }, 1200);
    } catch (e) {}
  }
  function showBrkToast(mins) {
    var old = d.getElementById("hzbrktoast"); if (old) old.remove();
    var t = d.createElement("div"); t.id = "hzbrktoast"; t.className = "hzbrk-toast"; t.setAttribute("role", "alert");
    t.innerHTML = '<div><b style="display:block;font-size:15px">' + esc(T("👨‍🏫 عثمان: تعا لهون وليه! 👀", "⏰ Pause terminée ! Reviens 💪")) + '</b><small style="opacity:.92">' + esc(T("خلص البريك يلا عالدرس!", "Tes " + (mins || 5) + " min sont finies — c'est reparti !")) + '</small></div>' +
      '<button type="button" class="btn sm" style="background:#f59e0b;color:#111;border:0;font-weight:800;flex-shrink:0">▶ ' + esc(T("يلا عالدرس", "Go")) + '</button>';
    d.body.appendChild(t);
    var btn = t.querySelector("button");
    if (btn) btn.onclick = function () { if (t.parentNode) t.parentNode.removeChild(t); if (homeTab !== "path") switchTab("path"); brkAct("go"); };
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 18000);
  }
  function brkNotify(mins) {
    var ttl = T("👨‍🏫 عثمان: تعا لهون وليه! 👀", "⏰ Pause terminée ! Reviens étudier 💪");
    var body = T("خلص البريك يلا عالدرس!", "Tes " + (mins || 5) + " min de pause sont finies — continue ton parcours sur nursin");
    showBrkToast(mins);
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) { if (reg && reg.showNotification) reg.showNotification(ttl, { body: body, icon: "/assets/icon-192.png", badge: "/assets/icon-192.png", tag: "nursin-break", renotify: true, dir: "rtl", lang: "ar", data: { u: "/#path" } }); }).catch(function () {});
      }
      if (w.Notification && Notification.permission === "granted") new Notification(ttl, { body: body, icon: "/assets/icon-192.png", tag: "nursin-break", dir: "rtl", lang: "ar" });
    } catch (e) {}
  }
  function brkHtml(dn, all, cur) {
    if (all || cur < 0) return "";
    var st = brkGet(), ch = false;
    if (dn > (st.seenDn | 0)) { st.seenDn = dn; if (!st.end) st.offer = true; ch = true; }
    if (ch) brkSet(st);
    var now = Date.now();
    if (st.end && now < st.end) {
      var nPerm = w.Notification ? Notification.permission : "unsupported";
      var permHint = nPerm === "default"
        ? '<button type="button" class="btn sm" data-hzqbrk="perm" style="margin-top:6px">🔔 ' + T("فعّل الإشعار ليوصلك برا الموقع", "Activer la notif") + '</button>'
        : (nPerm === "unsupported" || nPerm === "denied" ? '<small style="display:block;margin-top:4px;opacity:.78">📱 ' + T("للآيفون: أضف الموقع للشاشة الرئيسية (PWA) ليوصلك الإشعار برا الموقع", "iOS : ajoute à l'écran d'accueil pour les notifs") + '</small>' : '');
      return '<div class="bx" id="hzqbrkc" style="margin:6px 0 8px;padding:12px 14px;border-radius:16px;background:rgba(20,184,166,.12);border:1px solid rgba(20,184,166,.35)">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
        '<div><b>☕ ' + T("وقت البريك (تيك توك / راحة)", "Temps de pause") + ' — <span id="hzqbrk-tm" dir="ltr">' + brkFmt(st.end - now) + '</span></b>' +
        '<small style="display:block;opacity:.85">' + T("اطلع خد راحتك، وبس يخلص الوقت بيقولك عثمان «تعا لهون وليه! 👀» 🔔", "Détends-toi, une notif te rappellera quand reprendre 🔔") + '</small>' + permHint + '</div>' +
        '<button type="button" class="btn sm" data-hzqbrk="stop">▶ ' + T("كمّل دراسة هلق", "Reprendre maintenant") + '</button></div></div>';
    }
    if (st.end && now >= st.end) {
      if (!st.notified) { st.notified = true; brkSet(st); brkBeep(); brkNotify(st.mins); }
      return '<div class="bx" id="hzqbrkc" style="margin:6px 0 8px;padding:12px 14px;border-radius:16px;background:rgba(245,158,11,.16);border:1px solid rgba(245,158,11,.45)">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
        '<div><b>⏰ ' + T("👨‍🏫 عثمان: تعا لهون وليه! 👀 خلص البريك يلا عالدرس!", "Pause terminée ! C'est reparti 💪") + '</b>' +
        '<small style="display:block;opacity:.85">' + T("جاهز للخطوة الجاية بمسار اليوم", "Prêt(e) pour la prochaine étape") + '</small></div>' +
        '<button type="button" class="btn sm pri" data-hzqbrk="go">▶ ' + T("ابدأ الخطوة الجاية", "Étape suivante") + '</button></div></div>';
    }
    if (st.offer) {
      return '<div class="bx" id="hzqbrkc" style="margin:6px 0 8px;padding:12px 14px;border-radius:16px;background:rgba(56,189,248,.11);border:1px solid rgba(56,189,248,.32)">' +
        '<b>☕ ' + T("برافو! خلّصت خطوة — خود بريك قبل اللي بعدها؟", "Bravo ! Étape terminée — petite pause ?") + '</b>' +
        '<small style="display:block;margin:3px 0 8px;opacity:.85">' + T("افتح تيك توك، اشرب مي أو ارتاح ٥–٦ دقايق، وبيرنّلك إشعار ترجع تدرس 🔔", "Regarde TikTok ou repose-toi 5–6 min, une notif te rappellera 🔔") + '</small>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
        '<button type="button" class="btn sm pri" data-hzqbrk="5">▶️ ' + T("بريك ٥ دقايق", "Pause 5 min") + '</button>' +
        '<button type="button" class="btn sm" data-hzqbrk="6">▶️ ' + T("٦ دقايق", "6 min") + '</button>' +
        '<button type="button" class="btn sm" data-hzqbrk="skip">⏭️ ' + T("كمّل دغري", "Continuer") + '</button></div></div>';
    }
    return "";
  }
  var WORKER = (w.NursinAsk && w.NursinAsk.API) ? w.NursinAsk.API.replace(/\/+$/, "") : "";
  function brkPush(payload) {
    try {
      var A = fbA(); if (!WORKER || !A || !A.user || !A.user.getIdToken) return;
      A.user.getIdToken().then(function (t) {
        var data = { t: t }, k;
        for (k in payload) if (Object.prototype.hasOwnProperty.call(payload, k)) data[k] = payload[k];
        return fetch(WORKER + "/break", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      }).catch(function () {});
    } catch (e) {}
  }
  function brkSW(msg) {
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) {
          var sw = (reg && reg.active) || navigator.serviceWorker.controller;
          if (sw && sw.postMessage) sw.postMessage(msg);
          if (msg.type === "nursin-break" && w.TimestampTrigger && reg && reg.showNotification) {
            reg.showNotification(msg.title, { body: msg.body, icon: "/assets/icon-192.png", tag: "nursin-break", renotify: true, dir: "rtl", lang: "ar", data: { u: "/#path" }, showTrigger: new w.TimestampTrigger(msg.end) }).catch(function () {});
          }
        }).catch(function () {});
      }
    } catch (e) {}
  }
  function brkAct(act) {
    var st = brkGet();
    if (act === "perm") {
      try { if (w.Notification && Notification.requestPermission) Notification.requestPermission().then(function () { draw(); }).catch(function () {}); } catch (e) {}
      return;
    }
    if (act === "skip" || act === "stop") { st.offer = false; st.end = 0; st.notified = false; brkSet(st); brkSW({ type: "nursin-break-cancel" }); brkPush({ cancel: true }); draw(); return; }
    if (act === "go") {
      st.offer = false; st.end = 0; st.notified = false; brkSet(st); brkSW({ type: "nursin-break-cancel" }); brkPush({ cancel: true }); draw();
      var q = root && root.querySelector("[data-hzquick]"); if (q) q.click();
      return;
    }
    var mins = (+act || 5), ttl = T("👨‍🏫 عثمان: تعا لهون وليه! 👀", "⏰ Pause terminée ! Reviens étudier 💪"), body = T("خلص البريك يلا عالدرس!", "Tes " + mins + " min de pause sont finies — continue ton parcours sur nursin");
    try { if (w.Notification && Notification.permission === "default") Notification.requestPermission().then(function () { draw(); }).catch(function () {}); } catch (e) {}
    st.offer = false; st.mins = mins; st.end = Date.now() + mins * 60e3; st.notified = false; brkSet(st);
    brkSW({ type: "nursin-break", end: st.end, mins: mins, title: ttl, body: body });
    brkPush({ end: st.end, mins: mins, title: ttl, body: body, url: "/#path" });
    draw();
  }
  function brkTick() {
    var st = brkGet(); if (!st.end) return;
    var left = st.end - Date.now(), tm = d.getElementById("hzqbrk-tm");
    if (left > 0) { if (tm) tm.textContent = brkFmt(left); return; }
    if (!st.notified) { st.notified = true; brkSet(st); brkBeep(); brkNotify(st.mins); draw(); }
  }
  function init() {
    root = d.getElementById("hz"); if (!root) return;
    d.body.classList.add("hzon");
    draw();
    setInterval(brkTick, 1000);
    root.addEventListener("click", stepClick);          // the [data-hz] buttons (avatar, 🔔, search, chips, «الكل») are handled by assets/ui.js
    root.addEventListener("keydown", function (e) {
      if (e.target && e.target.id === "hzcust-inp" && e.key === "Enter") {
        e.preventDefault();
        var sb = root.querySelector("[data-hzcustsave]");
        if (sb) sb.click();
      }
    });
    var t = 0, redraw = function () { clearTimeout(t); t = setTimeout(draw, 60); };
    ["nursin:ret", "nursin:srs", "nursin:me", "nursin:wexam", "nursin:theme", "nursin:avatar", "nursin:name", "nursin:goals", "nursin:tourney", "nursin:lesson-read", "nursin:weekles", "nursin:use", "nursin:study", "nursin:rest", "nursin:mid", "nursin:hw", "nursin:rem", "nursin:podcast", "nursin:pro", "nursin:planner", "nursin:live-peers", "nursin:explan"].forEach(function (ev) { d.addEventListener(ev, redraw); });
    d.addEventListener("nursin:auth", function (e) { redraw(); if (e.detail && e.detail.signedIn) setTimeout(pull, 1200); });
    d.addEventListener("nursin:tile", function (e) { var x = e.detail || {}; if (x.k === "cq") { cqItems = (x.items || []).map(function (y) { return { k: "cq:" + (y.href || y.n), e: y.e || "📝", n: y.n, s: y.s, href: y.href, done: !!y.done }; }); redraw(); } });
    d.addEventListener("visibilitychange", function () { if (!d.hidden) redraw(); });
    w.addEventListener("pageshow", redraw); w.addEventListener("focus", redraw);
    w.addEventListener("storage", function (e) { if (e.key === PK || e.key === AK || e.key === CTK || e.key === SNK || e.key === "nursin_ret_v1" || e.key === "nursin_srs_v1" || e.key === "nursin_srs_v2" || e.key === "nursin_read_v1" || e.key === "nursin_use_v1" || e.key === "nursin_rx_v1") redraw(); });
    setTimeout(redraw, 1500); setTimeout(redraw, 4000);       // the bell, the streak and the profile arrive a bit later
    setInterval(function () { if (!d.hidden) redraw(); }, 5 * 60e3);   // ⏰ 2:30 PM on a class day: «راجع درس اليوم» joins by itself
    if (location.hash === "#avatar") setTimeout(function () { if (U().picker) U().picker(null); try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }, 700);
    if (location.hash === "#duel") setTimeout(function () { openDuel(); }, 500);
    // 🚌 29n: «#bus» (the 📌 card's 🏫 line, a shared link) opens the morning review; it ticks the path when done
    var busH = function () { if (location.hash === "#bus" && w.NursinBus) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} w.NursinBus.open(); } };
    d.addEventListener("nursin:bus", redraw); w.addEventListener("hashchange", busH); if (location.hash === "#bus") setTimeout(busH, 600);
    d.addEventListener("nursin:quick5-update", redraw); d.addEventListener("nursin:sync", redraw);   // ⚡ 5 دقايق ticks its path step when the review is done
    // 30e: «🧭 مسار اليوم» from the menu / any page (index.html#path) — the path is drawn by JS, so scroll once it's there
    var pathH = function () { if (location.hash !== "#path") return; var el = d.getElementById("path"); if (el) { try { el.scrollIntoView({ block: "start" }); } catch (e) { el.scrollIntoView(); } } };
    w.addEventListener("hashchange", pathH); if (location.hash === "#path") { setTimeout(pathH, 400); setTimeout(pathH, 1200); }
  }
  var UI = U();
  w.HomePath = { inlineHref: inlineHref, learnHref: learnHref, embUrl: embUrl, bidiT: bidiT, openSheet: openSheet, closeSheet: closeSheet, carryOf: carryOf, carryMerge: carryMerge, carryTag: carryTag, carryClean: carryClean, rank: rank, busOn: busOn, todayNow: todayNow, lessonsNow: lessonsNow, remHtml: remHtml, starterHtml: starterHtml, isNewbie: isNewbie, pathHtml: pathHtml, buildAll: buildAll, ORDER: ORDER, allSteps: allSteps, doneLast: doneLast, isDoneS: isDoneS, ruleNow: ruleNow, evHits: evHits, shCheck: shCheck, RULE: RULE, sugHtml: sugHtml, SUGK: SUGK, build: build, plan: plan, isDone: isDone, refreshDone: refreshDone, merge: merge, skey: skey, usePick: usePick, weakPick: weakPick, classNewest: classNewest, afterClass: afterClass, openDuel: openDuel, ctAdd: ctAdd, ctToggle: ctToggle, ctDel: ctDel, ctLoad: ctLoad, ctMerge: ctMerge, snoozeAdd: snoozeAdd, snoozeClear: snoozeClear, snoozeMap: snoozeMap, V: V, MAXS: MAXS, MINS: MINS, ALL: UI.ALL, SUBJ: SUBJ, KEY: PK, AKEY: AK, setAvatar: UI.setAvatar, avUrl: UI.avUrl, AVN: UI.AVN, shrink: UI.shrink, texts: texts, greet: greet, open: UI.open, picker: UI.picker, close: UI.close };
  if (!d || !d.getElementById) return;
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", function () { setTimeout(init, 0); }); else setTimeout(init, 0);
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : null);
