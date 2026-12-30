// nursin friends + levels — Firebase (Google sign-in + Firestore). Loaded as a module by assets/account.js.
// 🔑 29i (Abdullah, Nov 5 2026 4:43 PM — his old iPhone 6 Plus / iOS 12 cannot sign in with Google): «🔑 رمز دخول» (assets/codein.js) signs in
//    with a Firebase custom token from worker v14 → API.signInWithToken. assets/fb-old.js is THIS file with the Firebase SDK 10.14.1 URLs
//    (12.x uses ?. which old Safari cannot parse); assets/account.js loads it on such browsers. A test keeps the two files identical.
// Live rooms (assets/live.js), weekly exams (assets/exams.js) and classes (assets/classes.js) are loaded from here only where they are needed.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut, signInWithCustomToken } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, collection, getDocs, query, where, orderBy, limit, onSnapshot, runTransaction, serverTimestamp, increment, writeBatch } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyARPvtXJ_STkWrP8dpZcE9BqwMxEOW1WQs",
  authDomain: "nursin-5aaa0.firebaseapp.com",
  projectId: "nursin-5aaa0",
  storageBucket: "nursin-5aaa0.firebasestorage.app",
  messagingSenderId: "101298859753",
  appId: "1:101298859753:web:71dcfb92154110f38d8a78"
};

const N = window.Nursin;
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
auth.languageCode = "ar";
const db = getFirestore(app);
const esc = N.esc;
let user = null, profile = null, ready = false;
let authReadyRes = null;
const authReadyP = new Promise(r => { authReadyRes = r; });
const root = document.getElementById("friends-app");

/* ---------- sign in / out ---------- */
async function signIn() {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  try {
    await signInWithPopup(auth, p);
  } catch (e) {
    const c = e && e.code;
    if (c === "auth/popup-blocked" || c === "auth/operation-not-supported-in-this-environment" || c === "auth/web-storage-unsupported") {
      await signInWithRedirect(auth, p);           // phones that block popups
      return;
    }
    if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return;
    throw e;
  }
}
getRedirectResult(auth).catch(e => { console.warn("nursin: redirect sign-in", e && e.code); showErr(e); });

/* ---------- ⭐ points via the worker (/points): points/level/month/week/powerups are worker-only fields (rules v25) ---------- */
const PTS_URL = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/points";
async function ptsPost(body) {
  if (!user) throw { ar: "سجّل دخول أول", auth: true };
  let t = "";
  try { t = await user.getIdToken(); } catch (e) { throw { ar: "ما قدرنا نتأكّد من حسابك. حدّث الصفحة وجرّب.", net: true }; }
  let r;
  try { r = await fetch(PTS_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, t }) }); }
  catch (e) { throw { ar: "ما قدرنا نزيد النقاط هلّق (الإنترنت؟).", net: true }; }
  let j = null;
  try { j = await r.json(); } catch (e) {}
  if (r.status === 429) throw { ar: "جرّبت كتير — استنى شوي وجرّب مرّة تانية.", slow: true };
  if (r.status === 401 || r.status === 403) throw { ar: "سجّل دخول من جديد تا تنحسب نقاطك.", auth: true };
  if (!r.ok || !j) throw { ar: "ما قدرنا نزيد النقاط هلّق. جرّب بعد شوي.", net: true, code: "unavailable" };
  if (j.ok === false) throw { ar: j.ar || "ما زبط هلّق، جرّب بعد شوي.", code: j.error, dup: j.error === "dup" };
  return j;
}
function applyPoints(r) {
  if (!profile || !r || r.points == null) return;
  profile.points = r.points | 0;
  if (r.level != null) profile.level = r.level;
  if (r.monthKey != null) { profile.monthKey = r.monthKey; profile.monthPoints = r.monthPoints | 0; }
  if (r.weekKey != null) { profile.weekKey = r.weekKey; profile.weekPoints = r.weekPoints | 0; }
  if (r.powerups != null) { profile.powerups = r.powerups | 0; profile.puDay = r.puDay || ""; }
  N.setMe(profile);
}

/* ---------- profile ---------- */
async function claimCode(uid) {
  for (let i = 0; i < 8; i++) {
    const c = N.newCode();
    try { await setDoc(doc(db, "friendCodes", c), { uid }); }   // create-only: a taken code is refused
    catch (e) { if (!e || e.code !== "permission-denied") throw e; continue; }
    try { await setDoc(doc(db, "userCodes", uid), { code: c }); return c; }
    catch (e) {
      if (!e || e.code !== "permission-denied") throw e;
      const s = await getDoc(doc(db, "userCodes", uid)).catch(() => null);
      if (s && s.exists() && typeof s.data().code === "string") return s.data().code;
    }
  }
  throw new Error("no free friend code");
}
async function myCode(uid, legacy) {
  try {
    const s = await getDoc(doc(db, "userCodes", uid));
    if (s.exists() && typeof s.data().code === "string") return s.data().code;
  } catch (e) { if (!(e && e.code === "permission-denied")) throw e; }
  const lg = N.normCode(legacy || "");
  if (lg.length === 6) {
    try {
      const c = await getDoc(doc(db, "friendCodes", lg));
      if (c.exists() && c.data().uid === uid) {
        try { await setDoc(doc(db, "userCodes", uid), { code: lg }); } catch (e) {}
        return lg;
      }
    } catch (e) {}
  }
  return await claimCode(uid);
}
/* 🆕 Abdullah, Oct 27 6:31 PM: a push to the admin's phone when a NEW student signs up — worker v6 /admin/newuser verifies the
   ID token itself (name from the token, one push per account ever). LOGIN_PING = "all" (+ NOTIFY_LOGINS=all on the worker) = every sign-in. */
const LOGIN_PING = "new", ADMIN_PING_URL = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/admin/newuser";
function pingAdmin(u, first, catchup) {
  fetch(ADMIN_PING_URL).then(r => r.json()).then(j => j && j.newuser ? u.getIdToken() : null)          // only a worker v6+ answers newuser:true
    .then(t => t && fetch(ADMIN_PING_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t, first: !!first, ...(catchup ? { catchup: true } : {}) }) })).catch(() => {});
}
/* 🔔 Oct 27 9:28 PM fix: an account created since the 🆕 push shipped (createdAt) whose push never went out (no adminNotified — e.g.
   the page answered before worker v6 was live, or the network dropped) is announced once on its next visit. Once per session. */
const CATCHUP_KEY = "nursin_newuser_catchup_v1";
export function needsCatchup(d) { return !!(d && d.createdAt && !d.adminNotified); }
function catchupPing(u, d) {
  if (!needsCatchup(d)) return;
  try { if (sessionStorage.getItem(CATCHUP_KEY) === u.uid) return; sessionStorage.setItem(CATCHUP_KEY, u.uid); } catch (e) {}
  pingAdmin(u, true, true);
}
async function ensureProfile(u) {
  const ref = doc(db, "users", u.uid);
  const snap = await getDoc(ref);
  const d = snap.exists() ? snap.data() : {};
  const code = await myCode(u.uid, d.friendCode);
  const localPts = (N.me && N.me.uid === u.uid && (N.me.points | 0) > 0) ? (N.me.points | 0) : 0;
  const points = N.addPoints(snap.exists() && d.points != null ? d.points : localPts, 0);
  // 🧑‍⚕️ Oct 31 2026: a cartoon avatar chosen on the home page (users/{uid}.av = "a01"…"a12") is the photo friends / ranking / classes see
  const av = /^a(0[1-9]|1[0-2])$/.test(d.av || "") ? d.av : "";
  // ✏️ Oct 31 2026: the name he chose (users/{uid}.nick, assets/name.js) is THE name everywhere; "" / none = his Google name
  const NM = window.NursinName, pk = NM ? NM.pick(d, u.uid) : { nick: typeof d.nick === "string" && d.nick.length <= 20 ? d.nick : "", write: false };
  const level = N.level(points);
  const prof = { name: pk.nick ? pk.nick : N.cleanName(u.displayName), photo: av ? "https://nursin.store/assets/avatars/" + av + ".webp" : String(u.photoURL || "").slice(0, 500) };
  if (!snap.exists() || pk.write || d.name !== prof.name || d.photo !== prof.photo)
    await setDoc(ref, { ...prof, ...(pk.write ? { nick: pk.nick } : {}), updatedAt: serverTimestamp(), ...(snap.exists() ? {} : { createdAt: serverTimestamp() }) }, { merge: true });
  if (pk.write && NM) { const l = NM.local(); if (l && l.n === pk.nick) try { localStorage.setItem(NM.KEY, JSON.stringify({ ...l, uid: u.uid, p: 0 })); } catch (e) {} }
  if (!snap.exists() || LOGIN_PING === "all") pingAdmin(u, !snap.exists());
  else catchupPing(u, d);
  profile = { uid: u.uid, ...prof, friendCode: code, points, level, nick: pk.nick || "", av: typeof d.av === "string" ? d.av : "", powerups: d.powerups | 0, puDay: d.puDay || "", monthKey: d.monthKey || "", monthPoints: d.monthPoints | 0, weekKey: d.weekKey || "", weekPoints: d.weekPoints | 0, ...actFields(d) };
  N.setMe(profile);
}

/* ---------- ✏️ «غيّر اسمك» (assets/name.js): his chosen name → users/{uid}.nick + .name, and the copies he owns ---------- */
// n = a name assets/name.js already checked, or "" = back to the Google name. Rules: users/{uid} (owner, name < 40) — no change needed.
async function setNick(n) {
  if (!user || !profile) return { ok: false, why: "out" };
  n = typeof n === "string" ? n.slice(0, 20) : "";
  const name = n || N.cleanName(user.displayName);
  profile.name = name; profile.nick = n; N.setMe(profile);
  try { await setDoc(doc(db, "users", user.uid), { nick: n, name, updatedAt: serverTimestamp() }, MERGE); }
  catch (e) { console.warn("nursin: name", e && e.code); return { ok: false, why: (e && e.code) || "net" }; }
  // 🟢 presence (friends' «مين أونلاين») and 🏫 his member card in each class carry a copy of the name: refreshed now
  setDoc(doc(db, "presence", user.uid), { t: serverTimestamp(), n: name.slice(0, 39), ph: String(profile.photo || "").slice(0, 500) }).catch(() => {});
  try {
    const mc = await getDocs(query(collection(db, "users", user.uid, "myClasses"), limit(12)));
    await Promise.all(mc.docs.map(c => updateDoc(doc(db, "classes", c.id, "members", user.uid), { name }).catch(() => {})));
  } catch (e) {}
  return { ok: true, name };
}

/* ---------- 🔥 streak + 🏅 badges: merged into users/{uid} (fields the v4 rules already accept) ---------- */
const ACT_KEYS = ["streak", "sDay", "bestStreak", "actDay", "actN", "qTotal", "ecgN", "ecgOk", "badges"];
function actFields(d) { const o = {}; ACT_KEYS.forEach(k => { if (d && d[k] != null) o[k] = d[k]; }); return o; }
// n more answers today (ecg = [right, total] on ECG questions; extra = event badges like "live1") → {before, w, html}
// force = the day counts even under 5 answers (finished quiz, game round, pomodoro round)
async function logActivity(n, ecg, extra, force) {
  if (!user || !profile) return null;
  const ref = doc(db, "users", user.uid), dk = N.dayKey();
  try {
    const r = await runTransaction(db, async tx => {
      const s = await tx.get(ref); const d = s.exists() ? s.data() : {};
      const w = N.actWrite({ ...d, points: d.points | 0 }, n, ecg, extra, dk, !!force);
      tx.set(ref, { ...w, updatedAt: serverTimestamp() }, MERGE);
      return { before: actFields(d), w };
    });
    Object.assign(profile, r.w); N.setMe(profile);
    r.html = N.actLine(r.before, r.w, dk);
    return r;
  } catch (e) { console.warn("nursin: streak", e && e.code); return null; }
}

/* ---------- quiz points: +3 per right answer, −5 per wrong, never below 0 (server-side in the worker, rules v25) ---------- */
const MERGE = { merge: true };
const denied = e => e && e.code === "permission-denied";
async function award(q) {
  const body = { op: "award", score: q.score | 0, wrong: q.wrong | 0, total: q.total | 0 };
  if (q.exam) body.exam = q.exam;
  if (q.sid) body.sid = q.sid;
  if (Array.isArray(q.ans)) body.ans = q.ans;
  const r = await ptsPost(body);
  applyPoints(r);
  return { before: r.before | 0, points: r.points | 0, month: r.monthPoints | 0, weekKey: r.weekKey || "", week: r.weekPoints | 0, level: r.level };
}
async function bonus(kind, amount) {
  const r = await ptsPost({ op: "bonus", kind, amount: amount | 0 });
  applyPoints(r);
  return { before: r.before | 0, points: r.points | 0, applied: r.applied | 0, weekKey: r.weekKey || "", week: r.weekPoints | 0, level: r.level };
}
/* ---------- 📣 referral (?ref=CODE): both sides +10 once per new student (server-side, refs/{uid} create-only) ---------- */
async function claimRef() {
  const code = N.refCode ? N.refCode() : "";
  if (!code) return null;
  if (profile && N.normCode(profile.friendCode) === code) { N.clearRef && N.clearRef(); return null; }
  try {
    const r = await ptsPost({ op: "ref", code });
    N.clearRef && N.clearRef();
    applyPoints(r);
    if (N.track) N.track("referral_reward", { surface: "signin", applied: r.refApplied | 0 });
    return r;
  } catch (e) {
    const c = e && e.code;
    if (c === "used" || c === "self" || c === "badcode") { N.clearRef && N.clearRef(); return null; }
    console.warn("nursin: ref", c);
    return null;
  }
}

/* ---------- ✂️ 50/50 power-up: 1 free a day, extra ones cost 70 points (worker keeps powerups 0–50 on users/{uid}) ---------- */
async function use5050(qid) {
  if (!user || !profile) return { ok: false, msg: "سجّل دخول أول" };
  try {
    const body = { op: "5050", mode: "use" };
    if (qid) body.qid = String(qid);
    const r = await ptsPost(body);
    applyPoints(r);
    return { ok: true, left: N.puAvail(profile), cut: Array.isArray(r.cut) ? r.cut : null };
  } catch (e) { if (!e || !e.ar) console.warn("nursin: 50/50", e && e.code); return { ok: false, msg: e && e.ar }; }
}
async function buy5050() {
  const r = await ptsPost({ op: "5050", mode: "buy" });
  applyPoints(r);
  return { ok: true, points: r.points, pu: r.powerups };
}
N.use5050 = use5050;
N.requestQuizSession = async function(total) {
  await authReadyP;
  total = total | 0;
  const qids = Array.isArray(arguments[1]) ? arguments[1] : null;
  if (!user || total < 1 || total > 30) return { none: true };
  if (qids && qids.length !== total) return { none: true };
  try {
    const r = await ptsPost(qids ? { op: "session", total, qids } : { op: "session", total });
    return r && r.sid ? { sid: r.sid, qs: Array.isArray(r.qs) ? r.qs : null } : { err: { ar: "ما قدرنا نبدأ الكويز هلّق. جرّب كمان مرّة." } };
  } catch (e) {
    return { err: { ar: (e && e.ar) || "ما قدرنا نبدأ الكويز هلّق. جرّب كمان مرّة." } };
  }
};
N.requestQuizCheck = async function(qid, pick) {
  await authReadyP;
  const txt = typeof pick === "string";
  const pk = Array.isArray(pick) ? pick.map(Number) : (Number.isInteger(pick) ? pick : -1);
  try {
    const r = await ptsPost(txt ? { op: "check", qid: String(qid || ""), text: pick } : { op: "check", qid: String(qid || ""), pick: pk });
    const out = { right: !!r.right, a: r.a, x: r.x == null ? "" : r.x, why: Array.isArray(r.why) ? r.why : null };
    if (typeof r.verdict === "string") out.verdict = r.verdict;
    if (typeof r.rule === "string") out.rule = r.rule;
    return out;
  } catch (e) {
    throw { ar: (e && e.ar) || "ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.", net: true };
  }
};

/* ---------- challenges «تحدّي» ---------- */
// challenges/{id} = {from, to, fromName, toName, seed, qids[10], fromScore, toScore, fromBonus, toBonus, createdAt}
// scores and the +10 winner bonus are written by the worker (/points challenge), write-once, with the points
const roleOf = c => (c.from === user.uid ? "from" : "to");
const other = r => (r === "from" ? "to" : "from");
async function settleChallenge(id, ans) {
  const body = { op: "challenge", id };
  if (Array.isArray(ans)) body.ans = ans;
  const r = await ptsPost(body);
  applyPoints(r);
  return r;
}
async function livePay(rid) {
  const r = await ptsPost({ op: "live", rid });
  applyPoints(r);
  return r;
}
function chalShare(id, fromName) {
  return "https://wa.me/?text=" + encodeURIComponent("⚔️ تحدّيتك على nursin! ١٠ أسئلة تمريض، شوف إذا بتغلبني 😏\nhttps://nursin.store/quiz.html?challenge=" + id);
}
function resultLine(r, names) {
  const oname = "<bdi>" + esc(N.cleanName(names)) + "</bdi>";
  if (r.w == null) return "⏳ ناطرين <b>" + oname + "</b> يلعب" + (r.mine != null ? " (إنت جبت " + r.mine + "/10)" : "");
  const score = '<span class="chsc" dir="ltr">' + r.mine + " – " + r.theirs + "</span>";
  if (r.w === "tie") return "🤝 تعادل " + score + " مع <b>" + oname + "</b>";
  if (r.w === r.me) return "🏆 <b>ربحت</b> " + score + " على <b>" + oname + "</b>" + (r.bonus ? " · <b><bdi dir=\"ltr\">+" + r.bonus + "</bdi> نقطة بونص</b> 🎉" : "");
  return "😅 خسرت " + score + " قدّام <b>" + oname + "</b>. المرّة الجاية!";
}
async function openChallengeOnQuiz(id) {
  const Q = window.NursinQuiz; if (!Q) return;
  try {
    const s = await getDoc(doc(db, "challenges", id));
    if (!s.exists()) return Q.message("⚠️ ما لقينا هالتحدّي. يمكن الرابط ناقص.");
    const c = s.data(), me = roleOf(c), op = other(me);
    if (c[me + "Score"] != null) {
      const r = await settleChallenge(id, null);
      profileFromPoints(r.points);
      return Q.message('<p class="qq">⚔️ لعبت هالتحدّي من قبل.</p><p>' + resultLine(r, c[op + "Name"]) + '</p><p><a class="btn pri" href="friends.html">⚔️ تحدّياتي</a></p>');
    }
    Q.startChallenge({ id, qids: c.qids, label: "⚔️ تحدّي " + (me === "from" ? "لـ " + N.cleanName(c.toName) : "من " + N.cleanName(c.fromName)) });
  } catch (e) {
    console.warn("nursin: challenge", e && e.code);
    Q.message(e && e.code === "permission-denied" ? "⚠️ هالتحدّي مش إلك. اطلب من صاحبك يتحدّاك من صفحة أصحابي." : "⚠️ ما قدرنا نحمّل التحدّي هلّق. جرّب كمان شوي.");
  }
}
function profileFromPoints(p) { if (profile && p != null) { profile.points = p; profile.level = N.level(p); N.setMe(profile); } }

N.flush = async function () {
  if (!ready) return;
  while (N.queue.length) {
    const q = N.queue.shift(), el = document.getElementById("qpts");
    if (!user) { const o = q.el || el; if (o) o.innerHTML = '🏆 <a href="friends.html">سجّل دخول بغوغل</a> تا تنحسبلك النقاط.'; continue; }
    let html = "";
    if (q.bonus != null) {                                          // ⏱️ / 🎮 bonus points (assets/study.js, assets/games.js)
      const out = q.el || el;
      try {
        const r = await bonus(q.kind || "game", q.bonus | 0);
        const g = N.progress(r.points), up = N.level(r.points) > N.level(r.before);
        html = '<span class="qnet">⭐ <b>+' + (r.points - r.before) + "</b> نقطة" + (q.why ? " (" + esc(q.why) + ")" : "") + "</span><br>صار معك <b>" + r.points + "</b> نقطة · هالأسبوع <b>" + (r.week | 0) + "</b>" + (up ? " · 🆙 <b>طلعت عالليفل " + g.level + "!</b>" : "");
      } catch (e) { console.warn("nursin: bonus", e && e.code); html = e && e.ar ? "⚠️ " + e.ar : "⚠️ ما قدرنا نزيد النقاط هلّق (الإنترنت؟)."; }
      const act = await logActivity(q.n | 0, null, q.badges || [], true);
      if (act) html += act.html;
      if (out) out.innerHTML = html;
      try { document.dispatchEvent(new CustomEvent("nursin:points", { detail: { html } })); } catch (x) {}
      continue;
    }
    if (q.sessErr) {
      html = "⚠️ " + esc(q.sessErr.ar || "ما قدرنا نزيد النقاط هلّق (الإنترنت؟).");
    } else if (q.challenge) {
      try {
        const r = await settleChallenge(q.challenge, q.ans);
        const oname = r.c ? r.c[other(r.me) + "Name"] : "";
        const net = r.points - r.before, up = N.level(r.points) > N.level(r.before), g = N.progress(r.points);
        if (r.saved) {
          html = '<span class="qnet">✅ ' + (r.right | 0) + " صح <b>+" + (r.right | 0) * N.RIGHT + "</b>" +
            ((r.wrong | 0) ? ' · ❌ ' + (r.wrong | 0) + ' غلط <b dir="ltr">−' + (r.wrong | 0) * N.WRONG + "</b>" : "") +
            ((r.skip | 0) ? ' · ⏰ ' + (r.skip | 0) + " بلا جواب" : "") +
            ' = <b class="' + (net < 0 ? "neg" : "pos") + '" dir="ltr">' + (net > 0 ? "+" : net < 0 ? "−" : "") + Math.abs(net) + "</b> نقطة</span>" +
            (r.points === 0 && net === 0 && r.wrong ? ' <small>(النقاط ما بتنزل تحت الصفر)</small>' : "") +
            "<br>صار معك <b>" + r.points + "</b> نقطة · " + (up ? "🆙 <b>طلعت عالليفل " + g.level + "!</b>" : "ليفل " + g.level + " · باقي " + g.left + " لليفل " + (g.level + 1));
        }
        html += '<span class="qch">' + (r.saved || r.w ? resultLine(r, oname) : "⚔️ هالتحدّي كنت لعبتو من قبل، نتيجتك الأولى هيي المحسوبة.") +
          (r.w == null && r.me === "from" ? '<br><a class="btn wa" target="_blank" rel="noopener" href="' + chalShare(r.c.id) + '">🟢 قلّو عالواتساب</a>' : "") + "</span>";
      } catch (e) { console.warn("nursin: challenge score", e && e.code); html = e && e.ar ? "⚠️ " + esc(e.ar) : "⚠️ ما قدرنا نسجّل نتيجة التحدّي. جرّب تفتح صفحة أصحابي."; }
    } else {
      try {
        const r = await award(q);
        const g = N.progress(r.points), up = N.level(r.points) > N.level(r.before), net = r.points - r.before;
        html = '<span class="qnet">✅ ' + q.score + " صح <b>+" + q.score * N.RIGHT + "</b> · ❌ " + q.wrong + ' غلط <b dir="ltr">−' + q.wrong * N.WRONG + "</b> = <b class=\"" + (net < 0 ? "neg" : "pos") + '" dir="ltr">' + (net > 0 ? "+" : net < 0 ? "−" : "") + Math.abs(net) + "</b> نقطة</span>" +
          (r.points === 0 && net === 0 && q.wrong ? ' <small>(النقاط ما بتنزل تحت الصفر)</small>' : "") + "<br>صار معك <b>" + r.points + "</b> نقطة · " + (up ? "🆙 <b>طلعت عالليفل " + g.level + "!</b>" : "ليفل " + g.level + " · باقي " + g.left + " لليفل " + (g.level + 1));
        if (q.exam) html += '<span class="qch">📅 انحفظت نتيجة الامتحان: <b dir="ltr">' + q.score + "/" + q.total + "</b> · هالشهر صار معك <b>" + (r.month | 0) + '</b> نقطة. <a href="exams.html#top">الأوائل ←</a></span>';
      } catch (e) {
        if (!e || !e.ar) console.warn("nursin: points", e && e.code);
        if (q.exam && e && e.net) { try { localStorage.setItem("nursin_exam_retry", JSON.stringify({ ...q, day: N.dayKey() })); } catch (x) {} }
        html = e && e.ar ? "⚠️ " + e.ar : "⚠️ ما قدرنا نزيد النقاط هلّق (الإنترنت؟). جرّب كويز تاني بعد شوي.";
      }
    }
    const act = await logActivity((q.score | 0) + (q.wrong | 0), q.ecg, ["fq1"], true);   // a finished quiz counts the day (Oct 26)
    if (act) html += act.html;
    if (el) el.innerHTML = html + ' <a href="friends.html">ترتيب أصحابي ←</a>';
  }
};

/* ---------- friends ---------- */
// 🏫 classmates are friends automatically (Abdullah, Oct 27 3:54 PM): everyone in my class(es) joins my friends list, the ranking and
// «🏆 تحدي الأسبوع» — computed here (users/{me}/myClasses → classes/{cid}/members, both readable to a member under rules v10), no writes.
async function classmates() {                        // uid → [class names]
  const out = {};
  try {
    const mc = await getDocs(collection(db, "users", user.uid, "myClasses"));
    await Promise.all(mc.docs.slice(0, 10).map(async c => {
      try { (await getDocs(collection(db, "classes", c.id, "members"))).docs.forEach(m => { if (m.id !== user.uid) (out[m.id] = out[m.id] || []).push(String(c.data().name || "")); }); }
      catch (e) { if (!(e && e.code === "permission-denied")) console.warn("nursin: classmates", e && e.code); }
    }));
  } catch (e) {}
  return out;
}
// 🟢 online dot next to a name (assets/presence.js lights it up for classmates + friends seen in the last 2 min)
function pdot(uid) { return uid ? ' <i class="pdot" data-puid="' + esc(uid) + '" hidden></i>' : ""; }
async function scopeIds() {                          // 🟢 who may appear online for me: friends + classmates (ids only, no profile reads)
  const [fs, cm] = await Promise.all([getDocs(query(collection(db, "users", user.uid, "friends"), limit(200))), classmates()]);
  return [...new Set([...fs.docs.map(f => f.id), ...Object.keys(cm)])].slice(0, 400);
}
async function loadBoard() {
  const [fs, cm] = await Promise.all([getDocs(query(collection(db, "users", user.uid, "friends"), limit(200))), classmates()]);
  const fr = new Set(fs.docs.map(f => f.id)), ids = [...fr, ...Object.keys(cm).filter(u => !fr.has(u))].slice(0, 300);
  const docs = await Promise.all(ids.map(id => getDoc(doc(db, "users", id)).catch(() => null)));
  const list = docs.filter(d => d && d.exists()).map(d => ({ uid: d.id, ...d.data(), fr: fr.has(d.id), mate: cm[d.id] || null }));
  list.push({ ...profile, me: true });
  list.sort((a, b) => (b.points | 0) - (a.points | 0) || (a.me ? -1 : b.me ? 1 : 0));
  return list;
}
/* 🔒 v25: friendship is mutual — «زيد صاحب» sends a request (users/{fid}/friendReqs/{me}); the other side accepts
   (both users/{a}/friends/{b} + users/{b}/friends/{a} written together), so nobody can add someone without consent. */
async function targetInfo(fid) {
  try {
    const f = await getDoc(doc(db, "users", fid));
    return f.exists() ? { name: N.cleanName(f.data().name), photo: String(f.data().photo || "").slice(0, 500) } : { name: "طالب", photo: "" };
  } catch (e) { return { name: "طالب", photo: "" }; }
}
async function requestFriend(fid) {
  if (!user || !profile) throw { ar: "سجّل دخول أول." };
  if (!fid || fid === user.uid) throw { ar: "هيدا كودك إنت 😅" };
  const t = await targetInfo(fid);
  const own = await getDoc(doc(db, "users", user.uid, "friends", fid)).catch(() => null);
  if (own && own.exists()) return { uid: fid, name: t.name, photo: t.photo, status: "already" };
  const inc = await getDoc(doc(db, "users", user.uid, "friendReqs", fid)).catch(() => null);
  if (inc && inc.exists()) { await acceptFriend(fid, t); return { uid: fid, name: t.name, photo: t.photo, status: "accepted" }; }
  try {
    await setDoc(doc(db, "users", fid, "friendReqs", user.uid), { from: user.uid, at: serverTimestamp() });
  } catch (e) {
    if (e && e.code === "permission-denied") {
      const chk = await getDoc(doc(db, "users", user.uid, "friends", fid)).catch(() => null);
      if (chk && chk.exists()) return { uid: fid, name: t.name, photo: t.photo, status: "already" };
      const inc2 = await getDoc(doc(db, "users", user.uid, "friendReqs", fid)).catch(() => null);
      if (inc2 && inc2.exists()) { await acceptFriend(fid, t); return { uid: fid, name: t.name, photo: t.photo, status: "accepted" }; }
      throw { ar: "ما قدرنا نبعت طلب الصداقة هلّق. تأكّد من الكود وجرّب بعد شوي." };
    }
    throw e;
  }
  return { uid: fid, name: t.name, photo: t.photo, status: "requested" };
}
async function acceptFriend(fromUid, info) {
  if (!user || !profile) throw { ar: "سجّل دخول أول." };
  if (!fromUid || fromUid === user.uid) throw { ar: "ما زبط." };
  const me = user.uid, t = info || await targetInfo(fromUid);
  const batch = writeBatch(db);
  batch.set(doc(db, "users", me, "friends", fromUid), { since: serverTimestamp() });
  batch.set(doc(db, "users", fromUid, "friends", me), { since: serverTimestamp() });
  batch.delete(doc(db, "users", me, "friendReqs", fromUid));
  await batch.commit();
  return { uid: fromUid, name: t.name, photo: t.photo, status: "accepted" };
}
async function declineFriend(fromUid) {
  if (!user || !fromUid) return;
  await deleteDoc(doc(db, "users", user.uid, "friendReqs", fromUid));
}
async function cancelFriendReq(toUid) {
  if (!user || !toUid) return;
  await deleteDoc(doc(db, "users", toUid, "friendReqs", user.uid));
}
async function loadRequests() {
  if (!user) return [];
  try {
    const s = await getDocs(query(collection(db, "users", user.uid, "friendReqs"), limit(30)));
    const docs = s.docs.slice(0, 30);
    const infos = await Promise.all(docs.map(d => targetInfo(d.id)));
    return docs.map((d, i) => ({ uid: d.id, at: d.data().at || null, ...infos[i] }));
  } catch (e) { console.warn("nursin: friend requests", e && e.code); return []; }
}
async function addFriend(raw) {
  const code = N.normCode(raw);
  if (code.length !== 6) throw { ar: "الكود لازم يكون ٦ أحرف وأرقام." };
  if (code === profile.friendCode) throw { ar: "هيدا كودك إنت 😅 حط كود صاحبك." };
  const c = await getDoc(doc(db, "friendCodes", code));
  if (!c.exists() || !c.data().uid) throw { ar: "ما لقينا حدا بهالكود. تأكّد منو وجرّب مرّة تانية." };
  const fid = c.data().uid;
  if (fid === user.uid) throw { ar: "هيدا كودك إنت 😅" };
  return await requestFriend(fid);
}
async function removeFriend(fid) {
  if (!user || !fid) return;
  const batch = writeBatch(db);
  batch.delete(doc(db, "users", user.uid, "friends", fid));
  batch.delete(doc(db, "users", fid, "friends", user.uid));
  await batch.commit();
}

/* ---------- friends.html UI ---------- */
const G = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
const params = new URLSearchParams(location.search);
let pendingAdd = N.normCode(params.get("add") || "");

function errText(e) {
  const c = (e && e.code) || "";
  let m = "⚠️ صار في مشكلة بتسجيل الدخول. جرّب مرّة تانية.";
  if (c === "auth/unauthorized-domain") m = "⚠️ تسجيل الدخول مش مفعّل لهالموقع بعد.";
  else if (c === "auth/network-request-failed") m = "⚠️ في مشكلة بالإنترنت. تأكّد من الاتصال وجرّب كمان مرّة.";
  else if (c === "auth/web-storage-unsupported" || c === "auth/operation-not-supported-in-this-environment") m = "⚠️ هالمتصفّح ما بيقبل تسجيل الدخول. افتح nursin.store بـ Chrome أو Safari.";
  return m;
}
function showErr(e) {
  const root = rootOverride || document.getElementById("friends-app") || document.getElementById("live-app") || document.getElementById("exams-app") || document.getElementById("classes-app");
  if (!root || !e) return;
  const m = errText(e);
  let el = document.getElementById("ferr");
  if (!el) { el = document.createElement("p"); el.id = "ferr"; el.className = "ferr"; root.prepend(el); }
  el.textContent = m;
}

function signInCard(el, intro) {
  el.innerHTML = '<div class="qcard fcard fout">' + intro + '<button class="gbtn" type="button">' + G + "<span>تسجيل الدخول بغوغل</span></button>" +
    '<p class="small">بتسجّل بغوغل بيفتحلك كل الدروس والكويزات، ومنحفظ اسمك وصورتك ونقاطك (<a href="privacy.html">الخصوصية</a>).</p></div>';
  const b = el.querySelector(".gbtn");
  b.addEventListener("click", async () => {
    b.disabled = true;
    try { await signIn(); } catch (e) { console.warn("nursin: sign-in", e && e.code); showErrIn(el, e); }
    finally { b.disabled = false; }
  });
}
function showErrIn(el, e) {
  try { rootOverride = el; showErr(e); } finally { rootOverride = null; }
}
let rootOverride = null;
function renderOut() {
  root.innerHTML =
    '<div class="qcard fcard fout">' +
    '<p class="fbig">🏆 جمّع نقاط من الكويز، اطلع بالليفل، وتسابق مع رفقاتك.</p>' +
    '<ul class="fsteps"><li>✅ كل جواب صح = <b>+٣ نقاط</b></li><li>❌ كل جواب غلط = <b>−٥</b> (النقاط ما بتنزل تحت الصفر)</li><li>🆙 النقاط بتطلّعك بالليفل: ليفل 2 بـ 15 نقطة، ليفل 3 بـ 60، ليفل 4 بـ 135…</li><li>🤝 زيد أصحابك بالكود وتحدّوا بعض ⚔️ أو لايف 🔴</li><li>📅 امتحان كل يوم والأوائل كل شهر 🏆</li></ul>' +
    (pendingAdd ? '<p class="finv">👋 صاحبك بعتلك كودو <b dir="ltr">' + esc(pendingAdd) + '</b>. سجّل دخول وبينضاف لأصحابك.</p>' : "") +
    '<button class="gbtn" id="gsign" type="button">' + G + "<span>تسجيل الدخول بغوغل</span></button>" +
    '<p class="small">بتسجّل بغوغل بيفتحلك كل الدروس والكويزات، ومنحفظ اسمك وصورتك ونقاطك تا يشوفوك أصحابك (<a href="privacy.html">الخصوصية</a>).</p>' +
    "</div>";
  const b = document.getElementById("gsign");
  b.addEventListener("click", async () => {
    b.disabled = true;
    try { await signIn(); } catch (e) { console.warn("nursin: sign-in", e && e.code); showErr(e); }
    finally { b.disabled = false; }
  });
}

function rowHtml(p, i) {
  let h = rowHtml0(p, i);
  if (p.mate) h = h.replace("</bdi>", '</bdi> <small class="fmate" title="' + esc(p.mate.join("، ")) + '">🏫</small>');
  if (p.mate && !p.fr) h = h.replace(/<button class="rm"[^>]*>[^<]*<\/button>/, "");   // a classmate stays while you share the class
  return h;
}
function rowHtml0(p, i) {
  const medal = ["🥇", "🥈", "🥉"][i] || String(i + 1);
  return '<li class="lbr' + (p.me ? " me" : "") + '"><span class="rk">' + medal + "</span>" + N.avatar(p.photo, p.name, "av") +
    '<span class="nm"><b><bdi>' + esc(N.cleanName(p.name)) + "</bdi>" + (p.me ? " <small>(إنت)</small>" : pdot(p.uid)) + '</b><small><span class="lvc">Lv ' + N.level(p.points) + "</span> " + N.streakPill(p) + " " + (p.points | 0) + " نقطة" + N.badgeRow(p) + "</small></span>" +
    (p.me ? "" : '<a class="btn chat" href="chat.html?with=' + encodeURIComponent(p.uid) + '" aria-label="حكي مع ' + esc(N.cleanName(p.name)) + '">💬 حكي</a><a class="btn live" href="live.html?with=' + encodeURIComponent(p.uid) + '" aria-label="تحدّي لايف مع ' + esc(N.cleanName(p.name)) + '">🔴 لايف</a><button class="btn chal" type="button" data-uid="' + esc(p.uid) + '">⚔️ تحدّى</button><button class="rm" type="button" data-uid="' + esc(p.uid) + '" aria-label="شيل ' + esc(N.cleanName(p.name)) + ' من أصحابي">✕</button>') + "</li>";
}

function streakHtml() {
  const s = N.streakNow(profile), best = Math.max(profile.bestStreak | 0, s), left = N.dayLeft(profile);
  return '<p class="fstk"><span class="stkbig">🔥 <b>' + s + "</b> " + (s === 1 ? "يوم" : "أيام") + "</span> <small>ورا بعض · أطول سلسلة: <b>" + best + "</b></small><br><small>" +
    (left ? "جاوب <b>" + left + "</b> " + (left === 1 ? "سؤال" : "أسئلة") + " كمان اليوم تا ينحسب النهار" + (s ? " وتكبر النار" : " وتبلّش سلسلة") + " 🔥" : "✅ اليوم انحسب! ارجع بكرا تا ما ترجع النار لصفر.") + "</small></p>";
}
function drawBadges() {
  const el = document.getElementById("badges"); if (!el) return;
  const b = profile.badges || {}, n = N.BADGES.filter(x => b[x.id]).length;
  el.innerHTML = '<h2>🏅 أوسمتي <small>(' + n + " من " + N.BADGES.length + ')</small></h2><ul class="bgrid">' + N.BADGES.map(x => {
    const on = !!b[x.id];
    return '<li class="bdgc' + (on ? " on" : "") + '"><span class="be" aria-hidden="true">' + (on ? x.e : "🔒") + "</span><b>" + esc(x.n) + "</b><small>" + (on ? "✅ " + esc(b[x.id]) : esc(x.how)) + "</small></li>";
  }).join("") + "</ul>";
}
function drawMe() {
  const el = document.getElementById("fmecard"); if (!el) return;
  const g = N.progress(profile.points);
  el.innerHTML = N.avatar(profile.photo, profile.name, "av avl") +
    '<div class="fmei"><b><bdi>' + esc(profile.name) + '</bdi></b><span class="lvc big">Lv ' + g.level + "</span>" +
    '<div class="prog"><i style="width:' + g.pct + '%"></i></div>' +
    '<p class="small">' + g.points + " نقطة · باقي <b>" + g.left + "</b> نقطة لليفل " + (g.level + 1) + "</p>" +
    streakHtml() +
    '<p class="small pu">✂️ حذف جواب غلط: معك <b>' + N.puAvail(profile) + '</b> <small>(واحد ببلاش كل يوم)</small> <button class="btn sm" id="pubuy" type="button"' + ((profile.points | 0) < N.PU_PRICE ? " disabled" : "") + ">اشتري واحد بـ " + N.PU_PRICE + ' نقطة</button><span id="pumsg" aria-live="polite"></span></p></div>';
  drawBadges();
  const b = document.getElementById("pubuy");
  if (b) b.addEventListener("click", async () => {
    b.disabled = true; const m = document.getElementById("pumsg");
    try { await buy5050(); drawMe(); } catch (e) { if (!e || !e.ar) console.warn("nursin: buy 50/50", e && e.code); if (m) m.textContent = " ⚠️ " + (e && e.ar || "ما زبط هلّق."); b.disabled = false; }
  });
}
async function renderIn() {
  const share = "زيدني صاحب على nursin 🏆 وخلّينا نتسابق بالكويز! كودي: " + profile.friendCode + "\nhttps://nursin.store/friends.html?add=" + profile.friendCode + "&ref=" + profile.friendCode;
  root.innerHTML =
    '<div class="qcard fme" id="fmecard"></div>' +
    '<div class="qcard" id="badges"></div>' +
    '<div class="qcard"><h2>🔑 كود الصداقة تبعك</h2><p class="fcode" dir="ltr">' + esc(profile.friendCode) + "</p>" +
    '<p class="fbtns"><button class="btn" id="fcopy" type="button">📋 نسخ الكود</button> <a class="btn wa" id="fwa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(share) + '">🟢 ابعتو عالواتساب</a></p></div>' +
    '<div class="qcard"><h2>➕ زيد صاحب</h2><form id="fadd" class="fadd" autocomplete="off"><input id="fcodein" dir="ltr" maxlength="7" inputmode="text" autocapitalize="characters" spellcheck="false" placeholder="مثلاً K7Q2MX" aria-label="كود صاحبك"><button class="btn pri" type="submit">زيد</button></form><p id="faddmsg" class="small" aria-live="polite"></p></div>' +
    '<div class="qcard" id="freqc" hidden><h2>📨 طلبات الصداقة</h2><ul class="chl" id="freq"></ul></div>' +
    '<p class="fbtns"><a class="btn pri" href="chat.html">💬 تعالوا نتناقش (غرفة الجميع)</a> <a class="btn" href="chat.html?new">➕ مجموعة جديدة</a></p>' +
    '<div id="fpush"></div>' +
    '<div class="qcard"><h2>🏅 ترتيب أصحابي</h2><ol id="fboard" class="lb"><li class="small">⏳ …</li></ol></div>' +
    '<div class="qcard" id="fmatesc" hidden><h2>🏫 زملاء الصف</h2><p class="small">زملاء صفّك بيطلعوا معك بالترتيب وبـ«🏆 تحدي الأسبوع» تلقائياً. للحكي الخاص والتحدّي ابعتلن طلب صداقة.</p><ol id="fmates" class="lb"></ol></div>' +
    '<div class="qcard" id="livein"><h2>🔴 تحدّي لايف</h2><ul class="chl" id="liveinl"><li class="small">⏳ …</li></ul><p class="small">كبس «🔴 لايف» حد صاحبك، أو <a href="live.html">اعمل غرفة وابعت الرابط</a>. الكويز بيبلّش بس تكونوا التنين أونلاين وجاهزين.</p></div>' +
    '<div class="qcard" id="chin"><h2>⚔️ تحدّيات إلك</h2><ul class="chl" id="chinl"><li class="small">⏳ …</li></ul></div>' +
    '<div class="qcard" id="chout"><h2>🎯 تحدّياتي</h2><ul class="chl" id="choutl"><li class="small">⏳ …</li></ul><p class="small">كبس «⚔️ تحدّى» حد أي صاحب بالترتيب: بتلعبو نفس الـ ١٠ أسئلة كل واحد بوقتو، ويلي بيجيب أكتر بياخد <b>+10 نقاط</b>.</p></div>' +
    '<p class="fout2"><a class="quizlink" href="quiz.html">📝 اعمل كويز وجمّع نقاط</a> <button class="btn" id="fout" type="button">تسجيل الخروج</button>' + (user && user.email === "abdullahjaber1452003@gmail.com" && user.emailVerified ? ' <a class="btn" href="admin.html">⚙️ لوحة الأدمن</a>' : "") + '</p>';
  if (window.NursinPWA) window.NursinPWA.pushCard(document.getElementById("fpush"), API);   // 🔔 chat notifications opt-in
  document.getElementById("fcopy").addEventListener("click", async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(profile.friendCode); } catch (x) {
      const t = document.createElement("textarea"); t.value = profile.friendCode; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (y) {} t.remove();
    }
    b.textContent = "✅ انتسخ"; setTimeout(() => { b.textContent = "📋 نسخ الكود"; }, 1800);
  });
  document.getElementById("fout").addEventListener("click", () => signOut(auth));
  const inp = document.getElementById("fcodein"), msg = document.getElementById("faddmsg");
  inp.addEventListener("input", () => { const v = N.normCode(inp.value); if (v !== inp.value) inp.value = v; });
  const doAdd = async code => {
    msg.textContent = "⏳ …";
    try {
      const r = await addFriend(code); inp.value = "";
      const nm = r && r.name ? N.cleanName(r.name) + " " : "";
      msg.textContent = r.status === "requested" ? "📨 انبعت طلب صداقة لـ" + nm + "— بس يقبلو بيصير من أصحابك."
        : r.status === "accepted" ? "✅ " + nm + "صار من أصحابك (كان بعتلك طلب صداقة)." : "✅ " + nm + "من أصحابك أصلاً.";
      await drawBoard();
      if (r.status === "accepted") await drawRequests();
    } catch (e) { if (!e.ar) console.warn("nursin: add friend", e && e.code); msg.textContent = "⚠️ " + (e.ar || "ما زبط هلّق، جرّب بعد شوي."); }
  };
  document.getElementById("fadd").addEventListener("submit", e => { e.preventDefault(); doAdd(inp.value); });
  document.getElementById("fboard").addEventListener("click", async e => {
    const ch = e.target.closest(".chal");
    if (ch) {
      const f = lastBoard.find(p => p.uid === ch.dataset.uid); if (!f) return;
      ch.disabled = true; ch.textContent = "⏳ …";
      try { const id = await createChallenge(f); location.href = "quiz.html?challenge=" + encodeURIComponent(id); }
      catch (x) { console.warn("nursin: create challenge", x && x.code); ch.disabled = false; ch.textContent = "⚔️ تحدّى"; alert("ما زبط التحدّي هلّق، جرّب بعد شوي."); }
      return;
    }
    const b = e.target.closest(".rm"); if (!b) return;
    if (!confirm("أكيد بدّك تشيلو من أصحابك؟")) return;
    try { await removeFriend(b.dataset.uid); await drawBoard(); } catch (x) { console.warn("nursin: remove friend", x && x.code); }
  });
  const fe = document.getElementById("freq");
  if (fe) fe.addEventListener("click", async e => {
    const a = e.target.closest(".facc"), d = e.target.closest(".fdec"), b = a || d;
    if (!b || b.disabled) return;
    b.disabled = true;
    try {
      if (a) { await acceptFriend(b.dataset.uid); await drawBoard(); } else await declineFriend(b.dataset.uid);
      await drawRequests();
    } catch (x) { console.warn("nursin: friend request", x && x.code); b.disabled = false; }
  });
  drawMe();
  mod("live").then(m => m && m.friendsInvites(document.getElementById("liveinl"), API));
  const [, gotBonus] = await Promise.all([drawBoard(), drawChallenges(), drawRequests()]);
  if (gotBonus) { drawMe(); await drawBoard(); }
  if (pendingAdd) {
    const c = pendingAdd; pendingAdd = "";
    history.replaceState(null, "", location.pathname);
    if (c !== profile.friendCode) { inp.value = c; await doAdd(c); }
  }
}
let lastBoard = [];
async function createChallenge(f) {
  const ids = (window.QUIZ || []).map(q => q.id);
  if (ids.length < 10) throw new Error("quiz bank not loaded");
  const seed = Math.floor(Math.random() * 2147483647);
  const ref = await addDoc(collection(db, "challenges"), {
    from: user.uid, to: f.uid, fromName: profile.name, toName: N.cleanName(f.name), seed, qids: N.pickQids(seed, ids, 10),
    fromScore: null, toScore: null, fromBonus: false, toBonus: false, createdAt: serverTimestamp()
  });
  return ref.id;
}
async function drawChallenges() {
  const inl = document.getElementById("chinl"), outl = document.getElementById("choutl"); if (!inl) return false;
  let gotBonus = false;
  try {
    const [a, b] = await Promise.all([
      getDocs(query(collection(db, "challenges"), where("to", "==", user.uid), limit(30))),
      getDocs(query(collection(db, "challenges"), where("from", "==", user.uid), limit(30)))
    ]);
    const ts = c => typeof c.createdAt === "number" ? c.createdAt : (c.createdAt && (c.createdAt.seconds ? c.createdAt.seconds * 1000 : c.createdAt.__ts || 0)) || 0;
    const rows = async (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((x, y) => ts(y) - ts(x)).slice(0, 12);
      const out = [];
      for (const c of list) {
        const me = roleOf(c), op = other(me);
        let r = { me, mine: c[me + "Score"], theirs: c[op + "Score"], w: N.winner(c.fromScore, c.toScore), bonus: 0 };
        if (r.w === me && !c[me + "Bonus"]) { try { const s = await settleChallenge(c.id, null); profileFromPoints(s.points); r = s; if (s.bonus) gotBonus = true; } catch (e) { console.warn("nursin: bonus", e && e.code); } }
        let line;
        if (r.mine == null) line = (me === "to" ? "⚔️ <b><bdi>" + esc(N.cleanName(c.fromName)) + "</bdi></b> تحدّاك" + (r.theirs != null ? " وجاب " + r.theirs + "/10" : "") : "⚔️ تحدّيت <b><bdi>" + esc(N.cleanName(c.toName)) + "</bdi></b> بس لسّا ما لعبت") +
          ' <a class="btn pri" href="quiz.html?challenge=' + encodeURIComponent(c.id) + '">' + (me === "to" ? "▶️ العب هلّق" : "▶️ كمّل") + "</a>";
        else line = resultLine(r, c[op + "Name"]) + (r.w == null && me === "from" ? ' <a class="btn wa" target="_blank" rel="noopener" href="' + chalShare(c.id) + '">🟢 ذكّرو</a>' : "");
        out.push('<li class="chr' + (r.w ? (r.w === me ? " won" : r.w === "tie" ? "" : " lost") : "") + '">' + line + "</li>");
      }
      return out.join("");
    };
    inl.innerHTML = (await rows(a)) || '<li class="small fempty">ما في تحدّيات لهلّق. بس حدا من أصحابك يتحدّاك بتطلع هون.</li>';
    outl.innerHTML = (await rows(b)) || '<li class="small fempty">لسّا ما تحدّيت حدا.</li>';
  } catch (e) {
    console.warn("nursin: challenges", e && e.code);
    const m = '<li class="small">⚠️ ما قدرنا نجيب التحدّيات هلّق. جرّب بعد شوي.</li>';
    inl.innerHTML = m; outl.innerHTML = m;
  }
  return gotBonus;
}
async function drawRequests() {
  const box = document.getElementById("freqc"), ul = document.getElementById("freq"); if (!box || !ul) return false;
  const list = await loadRequests();
  box.hidden = !list.length;
  ul.innerHTML = list.map(r => '<li class="chr"><b><bdi>' + esc(N.cleanName(r.name)) + '</bdi></b> <button class="btn pri sm facc" type="button" data-uid="' + esc(r.uid) + '">✅ قبول</button> <button class="btn sm fdec" type="button" data-uid="' + esc(r.uid) + '">✕ رفض</button></li>').join("");
  return list.length > 0;
}
async function drawBoard() {
  const ol = document.getElementById("fboard"); if (!ol) return;
  try {
    const list = await loadBoard();
    lastBoard = list;
    ol.innerHTML = list.map(rowHtml).join("") + (list.length < 2 ? '<li class="small fempty">لسّا ما زدت حدا. ابعت كودك لرفقاتك 👆 أو زيد كودن.</li>' : "");
    const mates = list.filter(p => p.mate && !p.me), ms = document.getElementById("fmatesc");
    if (ms) { ms.hidden = !mates.length; document.getElementById("fmates").innerHTML = mates.map(rowHtml).join(""); }
  } catch (e) { console.warn("nursin: board", e && e.code); ol.innerHTML = '<li class="small">⚠️ ما قدرنا نجيب الترتيب هلّق. جرّب بعد شوي.</li>'; }
}

/* ---------- shared with assets/live.js and assets/exams.js ---------- */
const ver = new URL(import.meta.url).search;
const mods = {};
function mod(name) {
  return mods[name] || (mods[name] = import("./" + name + ".js" + ver).catch(e => { console.warn("nursin: load " + name, e && e.message); return null; }));
}
const page = location.pathname.split("/").pop() || "index.html";
const API = {
  db, auth, N, esc, MERGE,
  fs: { doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, collection, getDocs, query, where, orderBy, limit, onSnapshot, runTransaction, serverTimestamp, increment, writeBatch },
  get user() { return user; }, get profile() { return profile; },
  signIn, errText, signInCard, signInWithToken: tok => signInWithCustomToken(auth, tok),   // 🔑 29i رمز دخول (assets/codein.js)
  setNick, profileFromPoints, logActivity, loadFriends: async () => (await loadBoard()).filter(p => !p.me), board: () => loadBoard(), mod,
  addFriend: raw => addFriend(raw),         // 🏫 classmates «➕ أضف صديق» (classes.js)
  requestFriend, acceptFriend, declineFriend, cancelFriendReq, loadRequests, removeFriend, bonus, claimRef, livePay,
  pdot, scopeIds                            // 🟢 online dots (classes.js, chat.js) + presence scope (presence.js)
};
window.NursinFB = API;

/* ---------- wiring ---------- */
onAuthStateChanged(auth, async u => {
  user = u;
  authReadyRes && authReadyRes();
  try { document.dispatchEvent(new CustomEvent("nursin:auth", { detail: { signedIn: !!u } })); } catch (x) {}   // the welcome card (assets/nav.js) listens
  if (!u) {
    profile = null; N.setMe(null); ready = true;
    if (root) renderOut();
    if (params.get("challenge") && window.NursinQuiz) window.NursinQuiz.message('<p class="qq">⚔️ صاحبك تحدّاك!</p><p><b><a href="friends.html">سجّل دخول بغوغل بصفحة أصحابي</a></b>، والتحدّي بيستنّاك هونيك تحت «تحدّيات إلك».</p>');
    if (page === "live.html") { const m = await mod("live"); if (m) m.page(API); }
    if (page === "exams.html") { const m = await mod("exams"); if (m) m.page(API); }
    if (page === "classes.html") { const m = await mod("classes"); if (m) m.page(API); }
    if (page === "admin.html") { const m = await mod("admin"); if (m) m.page(API); }
    if (page === "chat.html") { const m = await mod("chat"); if (m) m.page(API); }
    N.flush();
    return;
  }
  try {
    await ensureProfile(u);
    await claimRef();
    if (N.track) N.track("login", { method: "google" });
  } catch (e) {
    console.warn("nursin: profile", e && e.code);
    const ln = window.NursinName && window.NursinName.local();   // ✏️ offline: the name he chose on this device for this account
    profile = { uid: u.uid, name: ln && ln.uid === u.uid && window.NursinName.validate(ln.n).ok ? ln.n : N.cleanName(u.displayName), photo: u.photoURL || "", points: (N.me && N.me.points) | 0, friendCode: "", _offline: true };
    const box = root || document.getElementById("chat-app") || document.getElementById("live-app") || document.getElementById("exams-app") || document.getElementById("classes-app");
    if (box) { box.innerHTML = '<div class="qcard"><p>⚠️ ما قدرنا نجيب حسابك هلّق. تأكّد من الإنترنت وجرّب بعد شوي.</p><button class="btn" id="fout" type="button">تسجيل الخروج</button></div>'; document.getElementById("fout").addEventListener("click", () => signOut(auth)); }
    ready = true; return;
  }
  ready = true;
  if (root) await renderIn();
  if (page === "admin.html") { const m = await mod("admin"); if (m) m.page(API); }
  if (page === "chat.html") { const m = await mod("chat"); if (m) m.page(API); }
  const chId = params.get("challenge");
  if (chId && window.NursinQuiz) await openChallengeOnQuiz(chId);
  try {                                                            // an exam whose result could not be saved (network) is sent again, same day only
    const rq = JSON.parse(localStorage.getItem("nursin_exam_retry") || "null");
    localStorage.removeItem("nursin_exam_retry");
    if (rq && rq.exam && rq.day === N.dayKey()) N.queue.push({ score: rq.score | 0, wrong: rq.wrong | 0, total: rq.total | 0, exam: rq.exam, challenge: null, qids: Array.isArray(rq.qids) ? rq.qids : null, ans: Array.isArray(rq.ans) ? rq.ans : null });
  } catch (x) {}
  const exId = params.get("exam");
  if (exId && window.NursinQuiz) { const m = await mod("exams"); if (m) await m.openOnQuiz(API, exId); }
  if (page === "exams.html") { const m = await mod("exams"); if (m) m.page(API); }
  if (page === "classes.html") { const m = await mod("classes"); if (m) m.page(API); }
  mod("presence").then(m => m && m.start(API));                  // 🟢 heartbeat while visible + dots/chip where names show
  mod("studytime").then(m => m && m.start(API));                 // ⏱️ active study time on lesson/quiz pages + the home board
  mod("qstats").then(m => { if (!m) return; m.start(API); const cq = params.get("cq"); if (cq && window.NursinQuiz) m.openCq(API, cq); });   // ⚠️ counters + 🔁 srs copy + 📝 class quiz (rules v15)
  if (document.getElementById("duel")) mod("duel").then(m => m && m.start(API));   // ⚔️ «تحدي اليوم» on the home page
  const lm = await mod("live");
  if (lm) { if (page === "live.html") lm.page(API); lm.toast(API); }
  if (page !== "chat.html") startChatUnread();
  N.flush();
});

/* ---------- 💬 Unread counter for global discussion room (badge 1, 2, 3… on bottom nav «نتناقش») ---------- */
let unreadAt = 0, unreadWired = false;
async function checkChatUnread() {
  if (!user || page === "chat.html") return;
  if (Date.now() - unreadAt < 40000) return;
  unreadAt = Date.now();
  try {
    let seenMap = {};
    try { seenMap = JSON.parse(localStorage.getItem("nursin_chat_seen_v1") || "{}"); } catch (e) {}
    const seenAt = +seenMap["public-all"] || (Date.now() - 24 * 36e5);
    const snap = await getDocs(query(collection(db, "chats", "public-all", "messages"), orderBy("createdAt", "desc"), limit(15)));
    let cnt = 0;
    snap.docs.forEach(d => {
      const m = d.data() || {};
      const t = m.createdAt && m.createdAt.toMillis ? m.createdAt.toMillis() : 0;
      if (t <= seenAt) return;
      const isOsm = typeof m.text === "string" && m.text.indexOf("🧑‍🏫 [الأستاذ عثمان]") === 0;
      if (isOsm || m.uid !== user.uid) cnt++;
    });
    if (window.NursinUI && window.NursinUI.setChatBadge) window.NursinUI.setChatBadge(cnt);
  } catch (e) {}
}
function startChatUnread() {
  checkChatUnread();
  if (unreadWired) return;
  unreadWired = true;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkChatUnread(); });
}
