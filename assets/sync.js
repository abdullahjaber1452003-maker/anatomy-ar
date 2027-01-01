/* ☁️ Cloud Sync between Phone & Mac — assets/sync.js
   Automatically syncs Learn Mode progress, Part Quizzes, Weekly LT Exam, Weekly Wrongs,
   Weekly Exam History, Ward Memory, Smart Lab Imported Lessons, LT Solutions,
   Podcast Positions, Games Best Scores, Desktop Studio Notes, and «5 دقايق» review state (nursin_quick5_v1) via users/{uid}.studySync.
   Strict ES5 compatible (iOS 12+). */
(function (w, d) {
  "use strict";
  if (w.NursinSync) return;

  var KEYS = {
    learn: "nursin_learn_v1",
    partq: "nursin_partq_v1",
    weekly: "nursin_weekly_exam_v1",
    wrong: "nursin_weekly_wrong_v1",
    cleared: "nursin_weekly_cleared_v1",
    wkhist: "nursin_weekly_history_v1",
    ward: "nursin_ward_memory_v1",
    imp: "nursin_imported_v1",
    ltsol: "nursin_lt_sol_v2",
    podpos: "nursin_pod_pos_v1",
    games: "nursin_games_v1",
    q5: "nursin_quick5_v1"
  };

  var pulling = false, pushT = 0, lastPull = 0;

  function lsGet(k, def) {
    try { var v = JSON.parse(w.localStorage.getItem(k) || "null"); return v != null ? v : def; } catch (e) { return def; }
  }
  function lsSet(k, v) {
    try { w.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function fbA() {
    var A = w.NursinFB;
    return A && A.user && A.fs && A.db ? A : null;
  }

  function collectNotes() {
    var out = {};
    try {
      for (var i = 0; i < w.localStorage.length; i++) {
        var k = w.localStorage.key(i);
        if (k && k.indexOf("nursin_dknote_v1:") === 0) {
          var v = w.localStorage.getItem(k);
          if (v) out[k.slice(17)] = String(v).slice(0, 2000);
        }
      }
    } catch (e) {}
    return out;
  }

  function trimLearn(obj) {
    var keys = Object.keys(obj || {});
    if (keys.length <= 60) return obj || {};
    keys.sort(function (a, b) {
      var ta = (obj[a] && (obj[a].finTs || obj[a].ts)) || 0;
      var tb = (obj[b] && (obj[b].finTs || obj[b].ts)) || 0;
      return tb - ta;
    });
    var out = {};
    for (var i = 0; i < 60; i++) out[keys[i]] = obj[keys[i]];
    return out;
  }

  function buildPayload() {
    var hist = lsGet(KEYS.wkhist, []);
    return {
      v: 2,
      at: Date.now(),
      learn: trimLearn(lsGet(KEYS.learn, {})),
      partq: lsGet(KEYS.partq, {}),
      weekly: lsGet(KEYS.weekly, {}),
      wrong: lsGet(KEYS.wrong, {}),
      cleared: lsGet(KEYS.cleared, {}),
      wkhist: (Array.isArray(hist) ? hist : []).slice(0, 40),
      ward: lsGet(KEYS.ward, null),
      imp: (lsGet(KEYS.imp, []) || []).slice(0, 20),
      ltsol: lsGet(KEYS.ltsol, {}),
      podpos: lsGet(KEYS.podpos, {}),
      games: lsGet(KEYS.games, {}),
      q5: lsGet(KEYS.q5, null),
      notes: collectNotes()
    };
  }

  function mergeObjects(loc, rem, tsFn) {
    var out = {}, changed = false, k;
    loc = loc || {}; rem = rem || {};
    for (k in loc) if (Object.prototype.hasOwnProperty.call(loc, k)) out[k] = loc[k];
    for (k in rem) {
      if (!Object.prototype.hasOwnProperty.call(rem, k)) continue;
      if (!out[k] || tsFn(rem[k]) > tsFn(out[k])) {
        out[k] = rem[k];
        changed = true;
      }
    }
    return { val: out, ch: changed };
  }

  function mergeWeekly(loc, rem) {
    var out = {}, changed = false, k;
    loc = loc || {}; rem = rem || {};
    for (k in loc) if (Object.prototype.hasOwnProperty.call(loc, k)) out[k] = loc[k];
    for (k in rem) {
      if (!Object.prototype.hasOwnProperty.call(rem, k)) continue;
      var r = rem[k], l = out[k];
      if (!l) { out[k] = r; changed = true; continue; }
      var ra = r.ans ? Object.keys(r.ans).length : 0;
      var la = l.ans ? Object.keys(l.ans).length : 0;
      if ((r.done && !l.done) || ra > la) {
        out[k] = r;
        changed = true;
      }
    }
    return { val: out, ch: changed };
  }

  function mergeImp(loc, rem) {
    loc = Array.isArray(loc) ? loc : [];
    rem = Array.isArray(rem) ? rem : [];
    var map = {}, changed = false, i, id;
    for (i = 0; i < loc.length; i++) if (loc[i] && loc[i].id) map[loc[i].id] = loc[i];
    for (i = 0; i < rem.length; i++) {
      id = rem[i] && rem[i].id;
      if (id && !map[id]) { map[id] = rem[i]; changed = true; }
    }
    var arr = Object.keys(map).map(function (k) { return map[k]; });
    arr.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return { val: arr.slice(0, 20), ch: changed };
  }

  function mergeHistory(loc, rem) {
    loc = Array.isArray(loc) ? loc : [];
    rem = Array.isArray(rem) ? rem : [];
    var map = {}, changed = false, i, id;
    for (i = 0; i < loc.length; i++) if (loc[i] && loc[i].id) map[loc[i].id] = loc[i];
    for (i = 0; i < rem.length; i++) {
      id = rem[i] && rem[i].id;
      if (id && !map[id]) { map[id] = rem[i]; changed = true; }
    }
    var arr = Object.keys(map).map(function (k) { return map[k]; });
    arr.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return { val: arr.slice(0, 40), ch: changed };
  }

  function mergeWard(loc, rem) {
    if (!rem || typeof rem !== "object") return { val: loc, ch: false };
    if (!loc || typeof loc !== "object") return { val: rem, ch: true };
    var out = {
      v: 1,
      updatedAt: Math.max(loc.updatedAt || 0, rem.updatedAt || 0),
      streak: Math.max(loc.streak | 0, rem.streak | 0),
      lastDay: (rem.lastDay || "") > (loc.lastDay || "") ? rem.lastDay : (loc.lastDay || ""),
      drills: Math.max(loc.drills | 0, rem.drills | 0),
      casesSolved: Math.max(loc.casesSolved | 0, rem.casesSolved | 0),
      correctCount: Math.max(loc.correctCount | 0, rem.correctCount | 0),
      totalCount: Math.max(loc.totalCount | 0, rem.totalCount | 0),
      inbox: mergeObjects(loc.inbox || {}, rem.inbox || {}, function (x) { return (x && x.ts) || 0; }).val
    };
    var ch = (rem.updatedAt || 0) > (loc.updatedAt || 0);
    return { val: out, ch: ch };
  }

  function q5Ts(it) { var d = it && it.d ? String(it.d) : "", q = it && it.qd ? String(it.qd) : ""; return q > d ? q : d; }

  function mergeQuick5(loc, rem) {
    if (!rem || typeof rem !== "object") return { val: loc, ch: false };
    if (!loc || typeof loc !== "object") return { val: rem, ch: true };
    var out = { day: typeof loc.day === "string" ? loc.day : "", ids: Array.isArray(loc.ids) ? loc.ids : [], x: loc.x | 0, items: {} };
    var changed = false, k, it;
    if (loc.sk && typeof loc.sk === "object") out.sk = loc.sk;
    var lo = typeof loc.o === "string" ? loc.o : "", ro = typeof rem.o === "string" ? rem.o : "";   // ⚡ 5 دقايق: last day opened
    if (lo) out.o = lo;
    if (ro && (!out.o || ro > out.o)) { out.o = ro; changed = true; }
    if (rem.sk && typeof rem.sk === "object" && rem.sk.last && (!out.sk || rem.sk.last > out.sk.last || (rem.sk.last === out.sk.last && (rem.sk.n | 0) > (out.sk.n | 0)))) { out.sk = rem.sk; changed = true; }
    if (loc.items && typeof loc.items === "object") {
      for (k in loc.items) if (Object.prototype.hasOwnProperty.call(loc.items, k)) out.items[k] = loc.items[k];
    }
    var rItems = rem.items && typeof rem.items === "object" ? rem.items : {};
    for (k in rItems) {
      if (!Object.prototype.hasOwnProperty.call(rItems, k)) continue;
      it = rItems[k];
      if (!out.items[k] || q5Ts(it) > q5Ts(out.items[k])) { out.items[k] = it; changed = true; }
    }
    var rday = typeof rem.day === "string" ? rem.day : "";
    if (rday > out.day || (rday === out.day && (rem.x | 0) > out.x && Array.isArray(rem.ids) && rem.ids.length)) {
      out.day = rday;
      out.ids = Array.isArray(rem.ids) ? rem.ids : [];
      out.x = rem.x | 0;
      changed = true;
    }
    return { val: out, ch: changed };
  }

  function applyRemote(rem) {
    if (!rem || typeof rem !== "object") return false;
    var anyCh = false;

    var mLearn = mergeObjects(lsGet(KEYS.learn, {}), rem.learn, function (x) {
      return Math.max((x && x.finTs) || 0, (x && x.ts) || 0, (x && x.fd) ? 1 : 0);
    });
    if (mLearn.ch) { lsSet(KEYS.learn, trimLearn(mLearn.val)); anyCh = true; }

    var mPartq = mergeObjects(lsGet(KEYS.partq, {}), rem.partq, function (x) { return (x && x.t) || 0; });
    if (mPartq.ch) { lsSet(KEYS.partq, mPartq.val); anyCh = true; }

    var mWeekly = mergeWeekly(lsGet(KEYS.weekly, {}), rem.weekly);
    if (mWeekly.ch) { lsSet(KEYS.weekly, mWeekly.val); anyCh = true; }

    var mCleared = mergeObjects(lsGet(KEYS.cleared, {}), rem.cleared, function (x) { return +x || 0; });
    if (mCleared.ch) { lsSet(KEYS.cleared, mCleared.val); anyCh = true; }

    var mWrong = mergeObjects(lsGet(KEYS.wrong, {}), rem.wrong, function (x) { return (x && x.ts) || 0; });
    var cl = mCleared.val || {}, wk = mWrong.val || {}, wkCh = mWrong.ch;
    for (var qid in wk) {
      if (cl[qid] && (!wk[qid] || (cl[qid] > (wk[qid].ts || 0)))) {
        delete wk[qid];
        wkCh = true;
      }
    }
    if (wkCh) { lsSet(KEYS.wrong, wk); anyCh = true; }

    var mHist = mergeHistory(lsGet(KEYS.wkhist, []), rem.wkhist);
    if (mHist.ch) { lsSet(KEYS.wkhist, mHist.val); anyCh = true; }

    var mWard = mergeWard(lsGet(KEYS.ward, null), rem.ward);
    if (mWard.ch && mWard.val) { lsSet(KEYS.ward, mWard.val); anyCh = true; }

    var mImp = mergeImp(lsGet(KEYS.imp, []), rem.imp);
    if (mImp.ch) { lsSet(KEYS.imp, mImp.val); anyCh = true; }

    if (rem.ltsol && typeof rem.ltsol === "object") {
      var locSol = lsGet(KEYS.ltsol, {}) || {}, solCh = false;
      for (var sf in rem.ltsol) {
        if (Object.prototype.hasOwnProperty.call(rem.ltsol, sf) && !locSol[sf] && rem.ltsol[sf]) {
          locSol[sf] = rem.ltsol[sf];
          solCh = true;
        }
      }
      if (solCh) { lsSet(KEYS.ltsol, locSol); anyCh = true; }
    }

    if (rem.podpos && typeof rem.podpos === "object") {
      var locPod = lsGet(KEYS.podpos, {}) || {}, podCh = false;
      for (var pk in rem.podpos) {
        if (Object.prototype.hasOwnProperty.call(rem.podpos, pk)) {
          var rv = rem.podpos[pk] | 0, lv = locPod[pk] | 0;
          if (rv > lv) { locPod[pk] = rv; podCh = true; }
        }
      }
      if (podCh) { lsSet(KEYS.podpos, locPod); anyCh = true; }
    }

    if (rem.games && typeof rem.games === "object") {
      var locGm = lsGet(KEYS.games, {}) || {}, gmCh = false;
      for (var gk in rem.games) {
        if (Object.prototype.hasOwnProperty.call(rem.games, gk)) {
          var gv = rem.games[gk] | 0, lg = locGm[gk] | 0;
          if (gv > lg) { locGm[gk] = gv; gmCh = true; }
        }
      }
      if (gmCh) { lsSet(KEYS.games, locGm); anyCh = true; }
    }

    var mQ5 = mergeQuick5(lsGet(KEYS.q5, null), rem.q5);
    if (mQ5.ch && mQ5.val) { lsSet(KEYS.q5, mQ5.val); anyCh = true; }

    if (rem.notes && typeof rem.notes === "object") {
      for (var pg in rem.notes) {
        if (!Object.prototype.hasOwnProperty.call(rem.notes, pg)) continue;
        var nk = "nursin_dknote_v1:" + pg;
        var cur = "";
        try { cur = w.localStorage.getItem(nk) || ""; } catch (e) {}
        if (!cur && rem.notes[pg]) {
          try { w.localStorage.setItem(nk, String(rem.notes[pg])); anyCh = true; } catch (e) {}
        }
      }
    }

    if (anyCh) {
      try { d.dispatchEvent(new CustomEvent("nursin:weekly-update")); } catch (e) {}
      try { d.dispatchEvent(new CustomEvent("nursin:ward-update")); } catch (e) {}
      try { d.dispatchEvent(new CustomEvent("nursin:explan")); } catch (e) {}
      try { d.dispatchEvent(new CustomEvent("nursin:sync")); } catch (e) {}
    }
    return anyCh;
  }

  function pushNow() {
    var A = fbA(); if (!A || pulling) return;
    try {
      A.fs.setDoc(A.fs.doc(A.db, "users", A.user.uid), { studySync: buildPayload() }, { merge: true }).catch(function () {});
    } catch (e) {}
  }

  function schedulePush() {
    clearTimeout(pushT);
    pushT = setTimeout(pushNow, 1500);
  }

  function pullNow(force) {
    var A = fbA(); if (!A) return;
    if (!force && Date.now() - lastPull < 15000) return;
    lastPull = Date.now();
    pulling = true;
    A.fs.getDoc(A.fs.doc(A.db, "users", A.user.uid)).then(function (snap) {
      pulling = false;
      var rem = snap.exists() ? snap.data().studySync : null;
      applyRemote(rem);
      var loc = buildPayload();
      if (!rem || (loc.at && (!rem.at || Object.keys(loc.learn).length > Object.keys(rem.learn || {}).length || Object.keys(loc.weekly).length > Object.keys(rem.weekly || {}).length || loc.wkhist.length > ((rem.wkhist && rem.wkhist.length) || 0) || loc.imp.length > ((rem.imp && rem.imp.length) || 0) || (loc.q5 && !rem.q5)))) {
        schedulePush();
      }
    }, function () { pulling = false; });
  }

  d.addEventListener("nursin:auth", function (e) {
    if (e.detail && e.detail.signedIn) setTimeout(function () { pullNow(true); }, 900);
  });
  ["nursin:weekly-update", "nursin:ward-update", "nursin:learn-update", "nursin:import-update", "nursin:explan", "nursin:podcast", "nursin:quick5-update"].forEach(function (ev) {
    d.addEventListener(ev, schedulePush);
  });
  d.addEventListener("visibilitychange", function () {
    if (d.hidden) pushNow(); else setTimeout(function () { pullNow(false); }, 600);
  });
  w.addEventListener("focus", function () { setTimeout(function () { pullNow(false); }, 600); });
  w.addEventListener("storage", function (e) {
    if (!e || !e.key) return;
    if (e.key === KEYS.learn || e.key === KEYS.weekly || e.key === KEYS.wrong || e.key === KEYS.wkhist || e.key === KEYS.ward || e.key === KEYS.imp || e.key === KEYS.partq || e.key === KEYS.ltsol || e.key === KEYS.podpos || e.key === KEYS.games || e.key === KEYS.q5 || e.key.indexOf("nursin_dknote_v1:") === 0) {
      schedulePush();
    }
  });

  setTimeout(function () { if (fbA()) pullNow(true); }, 1800);

  w.NursinSync = { pull: pullNow, push: pushNow };
})(window, document);
