// 💬 chats (v7 rules): 1:1 between friends + groups (≤ 15). Text only, ≤ 500 chars. Live (onSnapshot) only while a chat is open, last 50 messages.
// 🔔 after a send, NursinPWA.ping asks the worker's /push to notify the other members (rules v8 pushSubs). Loaded by fb.js on chat.html. Until rules v7 are published every read is permission-denied → a calm «عم يتجهّز» note, no errors.
const OWNER = "abdullahjaber1452003@gmail.com", MAXM = 15, SEEN = "nursin_chat_seen_v1";

const OSMAN_PFX = "🧑‍🏫 [الأستاذ عثمان]";
const ISSAM_PFX = "🩺 [الأستاذ عصام]";
const EVY_PFX = "👩‍🏫 [مس إيفي]";
const TOPIC_PFX = "📌 موضوع اليوم:";
const DAILY_HOUR = 0;
const GLOBAL_CID = "public-all";
const OSMAN_API = (window.NursinAsk && window.NursinAsk.API)
  ? window.NursinAsk.API.replace(/\/+$/, "") + "/"
  : ("ht" + "tps://summer-forest-fd40.abdullahjaber1452003.workers.dev/");

function chatOsmanCss() {
  if (document.getElementById("coscss")) return;
  const s = document.createElement("style");
  s.id = "coscss";
  s.textContent =
    ".cmsgs .cb .ct{overflow-wrap:anywhere;word-break:break-word}" +
    ".cb.osman{align-self:stretch;max-width:94%;background:linear-gradient(135deg,rgba(15,118,110,.12),rgba(245,158,11,.1));border:1.5px solid rgba(15,118,110,.42);border-radius:14px;padding:10px 12px}" +
    ".cb.osman small{color:#0f766e;font-weight:800;font-size:12.5px;display:block;margin-bottom:4px}" +
    ".cb.osman .ct{white-space:pre-wrap;line-height:1.65}" +
    ".cb.osman.evy{background:linear-gradient(135deg,rgba(37,99,235,.1),rgba(14,165,233,.08));border-color:rgba(37,99,235,.35)}" +
".cb.osman.issam{background:linear-gradient(135deg,rgba(217,119,6,.11),rgba(245,158,11,.08));border-color:rgba(217,119,6,.38)}" +
".cb.osman.evy small{color:#1d4ed8}.cb.osman.issam small{color:#b45309}" +
".ctrio{display:flex;align-items:center;gap:6px;overflow-x:auto;padding:7px 10px;margin:6px 0;border-radius:16px;background:rgba(255,255,255,.86);border:1px solid rgba(13,148,136,.2);scrollbar-width:none}" +
".ctrio::-webkit-scrollbar{display:none}" +
".ctrio-b{flex:none;display:inline-flex;align-items:center;gap:5px;padding:5px 10px 5px 6px;border-radius:999px;border:1px solid rgba(13,148,136,.22);background:#fff;color:#0f292e;font:800 11.5px/1.2 'Cairo',sans-serif;cursor:pointer}" +
".ctrio-b img{width:22px;height:22px;border-radius:50%;object-fit:cover}" +
".ctrio-b.all{background:linear-gradient(135deg,#0d9488,#14b8a6);color:#fff;border-color:transparent;padding:6px 12px}" +
"html[data-theme='night'] .ctrio{background:rgba(15,23,42,.82);border-color:rgba(94,234,212,.22)}" +
"html[data-theme='night'] .ctrio-b:not(.all){background:rgba(30,41,59,.88);color:#ecfeff}" +
".cb.osman.typing{align-self:flex-start;max-width:210px;padding:8px 13px}" +
    ".cosdots{display:inline-flex;align-items:center;gap:5px;height:18px;vertical-align:middle}" +
    ".cosdots i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#0f766e;opacity:.35;animation:cosb 1.1s infinite ease-in-out}" +
    ".cosdots i:nth-child(2){animation-delay:.18s}.cosdots i:nth-child(3){animation-delay:.36s}" +
    "@keyframes cosb{0%,80%,100%{transform:translateY(0);opacity:.3}40%{transform:translateY(-4px);opacity:1}}" +
    ".cpin{margin:8px 0;padding:10px 13px;border-radius:14px;background:linear-gradient(135deg,rgba(15,118,110,.13),rgba(245,158,11,.11));border:1.5px solid rgba(15,118,110,.38);font-size:13.5px;line-height:1.6}" +
    ".cpin-h{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px}" +
    ".cpin-h b{color:#0f766e;font-size:13.5px}.cpin-h small{opacity:.8;font-size:11.5px}" +
    ".cpin-q{margin:0;white-space:pre-wrap;font-size:13.5px}" +
    ".cpin-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}" +
    ".cpin-act .btn{font-size:12.5px;padding:5px 10px}" +
    ".cloglist{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}" +
    ".clogbtn{width:100%;text-align:right;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-radius:11px;border:1px solid rgba(15,118,110,.25);background:var(--card,#fff);color:inherit;cursor:pointer;font:inherit}" +
    ".clogbtn.on{border-color:#0f766e;background:rgba(15,118,110,.1);font-weight:700}" +
    ".clogbtn span{display:block;font-size:13.5px}.clogbtn small{display:block;opacity:.72;font-size:11.5px;white-space:nowrap}" +
    ".carchbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 12px;margin:6px 0;border-radius:11px;background:rgba(245,158,11,.13);border:1px solid rgba(245,158,11,.4);font-size:13px}";
  (document.head || document.body).appendChild(s);
}
function teacherMeta(m) {
  if (!m || typeof m.text !== "string") return null;
  if (m.text.indexOf(EVY_PFX) === 0) return { pfx: EVY_PFX, label: "👩‍🏫 مس إيفي", cls: "evy" };
  if (m.text.indexOf(ISSAM_PFX) === 0) return { pfx: ISSAM_PFX, label: "🩺 الأستاذ عصام", cls: "issam" };
  if (m.text.indexOf(OSMAN_PFX) === 0) return { pfx: OSMAN_PFX, label: "🧑‍🏫 الأستاذ عثمان", cls: "" };
  return null;
}
function isOsmanMsg(m) { return !!teacherMeta(m); }
function stripOsman(text) {
  return String(text || "").replace(OSMAN_PFX, "").replace(ISSAM_PFX, "").replace(EVY_PFX, "").replace(/^\s+/, "");
}

let API, el, unsub = null, dailyTimer = 0, friendsP = null, rseq = 0, seenFn = null, visBound = false;
const $ = id => document.getElementById(id);
const ms = t => (t && t.toMillis ? t.toMillis() : 0);
const seen = () => { try { return JSON.parse(localStorage.getItem(SEEN) || "{}"); } catch (e) { return {}; } };
const markSeen = (cid, t) => {
  if (document.visibilityState === "hidden") return;
  const s = seen();
  s[cid] = Math.max(s[cid] || 0, t || Date.now());
  try { localStorage.setItem(SEEN, JSON.stringify(s)); } catch (e) {}
  if (cid === GLOBAL_CID && window.NursinUI && window.NursinUI.setChatBadge) window.NursinUI.setChatBadge(0);
};
const isAdmin = () => { const u = API.user; return !!(u && u.email === OWNER && u.emailVerified); };
const myName = () => API.N.cleanName(API.profile && API.profile.name);
const friends = () => friendsP || (friendsP = API.loadFriends().catch(() => []));
function stop() { rseq++; seenFn = null; if (unsub) { unsub(); unsub = null; } if (dailyTimer) { clearInterval(dailyTimer); dailyTimer = 0; } }
function soon(e) {
  if (e && e.code !== "permission-denied") console.warn("nursin: chat", e && e.code);
  el.innerHTML = '<div class="qcard"><p class="fbig">💬 المحادثات عم تتجهّز…</p><p>رجاع بعد شوي 🙏</p><p><a class="btn" href="friends.html">🏆 أصحابي</a></p></div>';
}
// ✏️ Oct 31 2026 («غيّر اسمك»): a chat doc keeps the names it was opened with (only a group's creator may rewrite them), so names are
// shown from each person's profile (users/{uid}.name = his chosen name) when it can be read, else the stored copy.
const FRESH = {};
const nameOf = (uid, stored) => FRESH[uid] || stored || "";
async function freshNames(uids) {
  if (API.user) FRESH[API.user.uid] = myName();
  try { (await friends()).forEach(f => { if (f && f.uid && f.name) FRESH[f.uid] = API.N.cleanName(f.name); }); } catch (e) {}
  const { doc, getDoc } = API.fs, need = [...new Set(uids || [])].filter(u => u && !FRESH[u]).slice(0, 40);
  await Promise.all(need.map(u => getDoc(doc(API.db, "users", u)).then(s => { const n = s.exists() && s.data().name; if (n) FRESH[u] = API.N.cleanName(n); }).catch(() => {})));
}
function title(c) {
  if (c.type === "global") return "💬 " + (c.name || "تعالوا نتناقش — غرفة الجميع");
  if (c.type === "group") return "👥 " + c.name;
  if (c.type === "class") return "🏫 " + c.name;
  const o = c.members.find(m => m !== API.user.uid);
  return nameOf(o, c.names && c.names[o]) || "صاحب";
}
const go = q => { history.pushState(null, "", "chat.html" + q); route(); };

export function page(api) {
  API = api; el = $("chat-app"); if (!el) return;
  window.addEventListener("popstate", route);
  window.addEventListener("pagehide", stop);
  if (!visBound) {
    visBound = true;
    document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "hidden" && seenFn) seenFn(); });
  }
  route();
}
async function route() {
  stop();
  if (!API.user) { el.innerHTML = '<div id="csign"></div>'; API.signInCard($("csign"), "<p>💬 سجّل دخول بغوغل لتفوت دغري على غرفة النقاش مع الكل والأستاذ عثمان 🧑‍🏫.</p>"); return; }
  const p = new URLSearchParams(location.search);
  if (p.get("with")) return openDM(p.get("with"));
  if (p.get("c")) return openRoom(p.get("c"));
  if (p.get("class")) return openClassChat(p.get("class"));
  if (p.get("new") != null) return newGroup();
  if (p.get("list") != null) return drawList();
  return openGlobal();
}

async function openGlobal() {
  const my = rseq, { doc, getDoc, setDoc, collection, getDocs, limit, query, serverTimestamp } = API.fs, me = API.user.uid;
  el.innerHTML = "<p>⏳ عم نفوّتك على غرفة النقاش…</p>";
  try {
    const ref = doc(API.db, "chats", GLOBAL_CID);
    const s = await getDoc(ref);
    if (my !== rseq) return;
    if (!s.exists()) {
      await setDoc(ref, { type: "global", name: "تعالوا نتناقش — غرفة الجميع", updatedAt: serverTimestamp() });
      if (my !== rseq) return;
    }
    return openRoom(GLOBAL_CID, { type: "global", name: "تعالوا نتناقش — غرفة الجميع", members: [] });
  } catch (e) {
    if (my !== rseq) return;
    if (e && e.code !== "permission-denied") console.warn("nursin: global chat", e && e.code);
  }
  // Fallback until global rule is published: auto-open the student's class room directly
  try {
    const mc = await getDocs(query(collection(API.db, "users", me, "myClasses"), limit(1)));
    if (my !== rseq) return;
    if (mc.docs.length) return openClassChat(mc.docs[0].id);
  } catch (e) {}
  if (my !== rseq) return;
  return drawList();
}

/* ---------- list ---------- */
async function drawList() {
  const my = rseq, { collection, query, where, limit, getDocs } = API.fs, me = API.user.uid;
  el.innerHTML = "<p>⏳ …</p>";
  let docs;
  try { docs = (await getDocs(query(collection(API.db, "chats"), where("members", "array-contains", me), limit(50)))).docs; }
  catch (e) { if (my !== rseq) return; return soon(e); }
  if (my !== rseq) return;
  const s = seen(), list = docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => ms(b.updatedAt) - ms(a.updatedAt));
  chatOsmanCss();
  el.innerHTML = '<p class="small" style="margin:0 0 10px">💬 غرفة نقاش وحدة لكل الموجودين بالموقع — والأستاذ عثمان معكم لايف 🧑‍🏫.</p>' +
    '<p class="fbtns"><button class="btn pri" id="cglob" type="button">💬 غرفة النقاش العامة</button> <a class="btn" href="tutor.html">👨‍🏫 احكي مع عثمان لحالك</a> <a class="btn" href="friends.html">🏆 أصحابي</a></p>' +
    (list.length ? '<ul class="clist">' + list.map(c => {
      const l = c.last, unread = l && l.by !== me && ms(l.at) > (s[c.id] || 0);
      const peer = c.type === "dm" ? (c.members || []).find(u => u !== me) : "";   // 🟢 online dot on a DM row
      return '<li><a class="crow" href="chat.html?c=' + encodeURIComponent(c.id) + '"><b><bdi data-ct="' + API.esc(c.id) + '">' + API.esc(title(c)) + "</bdi>" + (peer && API.pdot ? API.pdot(peer) : "") + "</b>" + (unread ? '<i class="cdot" aria-label="جديد"></i>' : "") +
        '<small>' + (l ? (String(l.text || "").indexOf(OSMAN_PFX) === 0 ? "🧑‍🏫 الأستاذ عثمان: " + API.esc(stripOsman(l.text).slice(0, 65)) : (c.type === "group" ? '<bdi data-cl="' + API.esc(c.id) + '">' + API.esc(nameOf(l.by, l.name)) + "</bdi>: " : "") + API.esc(l.text.slice(0, 70))) : "…") + "</small></a></li>";
    }).join("") + "</ul>" : '<p class="small">لسّا ما في محادثات خاصة. فوت على غرفة النقاش العامة فوق، أو كبوس «💬 حكي» حدّ أي صاحب بصفحة أصحابي.</p>') +
    '<div id="cpush"></div>';
  $("cglob").addEventListener("click", () => go(""));
  if (window.NursinPWA) window.NursinPWA.pushCard($("cpush"), API);   // 🔔 notifications opt-in (assets/pwa.js)
  // ✏️ then the current names (a friend who renamed himself shows his new name)
  freshNames(list.flatMap(c => c.type === "dm" ? (c.members || []).filter(u => u !== me) : c.type === "group" && c.last ? [c.last.by] : [])).then(() => {
    if (my !== rseq) return;
    list.forEach(c => {
      el.querySelectorAll("[data-ct]").forEach(b => { if (b.getAttribute("data-ct") === c.id) b.textContent = title(c); });
      if (c.type === "group" && c.last) el.querySelectorAll("[data-cl]").forEach(b => { if (b.getAttribute("data-cl") === c.id) b.textContent = nameOf(c.last.by, c.last.name); });
    });
  });
}

/* ---------- DM ---------- */
async function openDM(fid) {
  const my = rseq, { doc, getDoc, setDoc, serverTimestamp } = API.fs, me = API.user.uid;
  const members = [me, fid].sort(), cid = members.join("_");
  el.innerHTML = "<p>⏳ …</p>";
  try {
    const s = await getDoc(doc(API.db, "chats", cid));
    if (my !== rseq) return;
    if (!s.exists()) {
      const f = (await friends()).find(x => x.uid === fid) || (await getDoc(doc(API.db, "users", fid)).then(d => d.exists() ? d.data() : null).catch(() => null));
      if (my !== rseq) return;
      await setDoc(doc(API.db, "chats", cid), { type: "dm", members, names: { [me]: myName(), [fid]: API.N.cleanName(f && f.name) }, updatedAt: serverTimestamp() });
      if (my !== rseq) return;
    }
  } catch (e) {                                // rules v25: a DM needs both friend links (mutual friendship)
    if (my !== rseq) return;
    if (e && e.code === "permission-denied" && await rulesUp()) {
      if (my !== rseq) return;
      let sent = "";
      try { const r = API.requestFriend ? await API.requestFriend(fid) : null; if (my !== rseq) return; if (r && r.status === "requested") sent = " 📨 بعتنالك طلب صداقة — بس يقبلو بيقدر يتفتح الحكي."; } catch (x) {}
      if (my !== rseq) return;
      el.innerHTML = '<div class="qcard"><p>💬 فيك تحكي بس مع أصحابك.' + sent + ' زيدو بالكود بصفحة <a href="friends.html">أصحابي</a>.</p></div>';
      return;
    }
    return soon(e);
  }
  if (my !== rseq) return;
  history.replaceState(null, "", "chat.html?c=" + encodeURIComponent(cid));
  openRoom(cid);
}

const DAILY_K = "nursin_osman_daily_v2_";
function beirutDay(ts) {
  const t = ts ? new Date(ts) : new Date();
  try {
    const o = {};
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(t).forEach(x => { o[x.type] = x.value; });
    if (o.year && o.month && o.day) return o.year + "-" + o.month + "-" + o.day;
  } catch (e) {}
  return new Date(+t + 2 * 36e5).toISOString().slice(0, 10);
}
function beirutHour(ts) {
  const t = ts ? new Date(ts) : new Date();
  try {
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Beirut", hour: "2-digit", hour12: false }).formatToParts(t);
    const h = p.find(x => x.type === "hour");
    if (h) return parseInt(h.value, 10) % 24;
  } catch (e) {}
  return (new Date(+t + 2 * 36e5)).getUTCHours();
}
function arDayLabel(day) {
  if (!/^\d{4}-\d\d-\d\d$/.test(day || "")) return day || "";
  const dt = new Date(day + "T12:00:00Z");
  const A = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  return (A[dt.getUTCDay()] || "") + " " + dt.getUTCDate() + "/" + (dt.getUTCMonth() + 1);
}
function dayDiff(a, b) {
  return Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
}
function parseTopicMsg(m) {
  if (!isOsmanMsg(m)) return null;
  const body = stripOsman(m.text);
  const lines = body.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  if (!lines.length) return null;
  const idx = lines.findIndex(l => l.indexOf(TOPIC_PFX) === 0 || /^📌\s*موضوع\s+اليوم\s*[:：]/.test(l));
  if (idx < 0) return null;
  const titleTxt = lines[idx].replace(/^📌\s*موضوع\s+اليوم\s*[:：]?\s*/, "").trim();
  const qTxt = lines.filter((_, i) => i !== idx).join("\n").trim();
  return { id: m.id, title: titleTxt || "نقاش اليوم", question: qTxt || body, day: m.createdAt ? beirutDay(ms(m.createdAt)) : beirutDay() };
}
let studyCtxCache = null, studyCtxAt = 0;
async function loadStudyContext() {
  if (studyCtxCache && Date.now() - studyCtxAt < 3e5) return studyCtxCache;
  const td = beirutDay();
  const wd = new Date(td + "T12:00:00Z").getUTCDay();
  const wdAr = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"][wd] || "";
  const isClsDay = wd === 4 || wd === 5 || wd === 6;
  const NL = window.NLESSONS || {}, list = NL.list || [], subsMap = NL.subjects || {};
  const subTitle = s => (subsMap[s] && subsMap[s].ar) ? subsMap[s].ar : s;
  const lesTitle = (s, k) => {
    const hit = list.find(l => l.s === s && (l.l === k || l.t === k || (l.s + ":" + (l.l || l.t)) === k));
    return hit ? hit.n : k;
  };
  let exams = [];
  try {
    const s = await API.fs.getDoc(API.fs.doc(API.db, "config", "exams"));
    if (s.exists() && s.data().examsJson) exams = JSON.parse(s.data().examsJson) || [];
  } catch (e) {}
  if (!exams.length) {
    try { const ce = JSON.parse(localStorage.getItem("nursin_exams_cfg_v1") || "null"); if (ce && Array.isArray(ce.list)) exams = ce.list; } catch (e) {}
  }
  const upcoming = (Array.isArray(exams) ? exams : [])
    .filter(e => e && /^\d{4}-\d\d-\d\d$/.test(e.d) && e.d >= td)
    .sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  const lines = ["التاريخ اليوم (بيروت): " + wdAr + " " + td + (isClsDay ? " (يوم دوام بالمعهد)" : " (يوم عطلة/دراسة)")];
  let hasUrgentExam = false;
  if (upcoming.length) {
    const exLines = upcoming.slice(0, 2).map(E => {
      const left = dayDiff(td, E.d);
      if (left <= 10) hasUrgentExam = true;
      const when = left === 0 ? "اليوم!" : left === 1 ? "بكرا!" : "باقي " + left + " يوم (" + E.d + ")";
      const subNames = (E.subs || []).map(s => s === "*" ? "باقي المواد" : subTitle(s)).join(" + ");
      let det = (E.ar || subNames) + " — " + when;
      if (E.caseStudy) det += " (في دراسة حالة عملية)";
      if (E.lessons && typeof E.lessons === "object") {
        const lParts = [];
        Object.keys(E.lessons).forEach(s => {
          if (Array.isArray(E.lessons[s]) && E.lessons[s].length) {
            lParts.push(subTitle(s) + ": " + E.lessons[s].map(k => lesTitle(s, k)).join("، "));
          }
        });
        if (lParts.length) det += " | الدروس الداخلة بالظبط: " + lParts.join("؛ ");
      }
      return det;
    });
    lines.push("الامتحانات الجاية (الأولوية الأولى):\n- " + exLines.join("\n- "));
  }
  let wk = {};
  try {
    const ws = await API.fs.getDoc(API.fs.doc(API.db, "config", "weekLessons"));
    if (ws.exists() && ws.data().subj) wk = ws.data().subj;
  } catch (e) {}
  if (!Object.keys(wk).length && window.NursinLessons && window.NursinLessons.weekLes) {
    try { wk = window.NursinLessons.weekLes() || {}; } catch (e) {}
  }
  const wkTitles = [];
  Object.keys(wk || {}).forEach(s => {
    (wk[s] || []).forEach(k => { wkTitles.push(subTitle(s) + ": " + lesTitle(s, k)); });
  });
  if (wkTitles.length) lines.push("دروس هالأسبوع المثبّتة: " + wkTitles.slice(0, 6).join("، "));
  const recentLessons = list.filter(l => l.added && dayDiff(l.added, td) >= 0 && dayDiff(l.added, td) <= 10);
  if (recentLessons.length) {
    lines.push("دروس جديدة انضافت عالموقع مؤخراً: " + recentLessons.slice(0, 6).map(l => subTitle(l.s) + " (" + l.n + ")").join("، "));
  }
  const wn = Array.isArray(window.NURSIN_WHATSNEW) ? window.NURSIN_WHATSNEW[0] : null;
  if (wn && wn.date && dayDiff(wn.date, td) >= 0 && dayDiff(wn.date, td) <= 10 && wn.text) {
    lines.push("آخر تحديث عالموقع (" + wn.date + "): " + wn.text);
  }
  studyCtxCache = { text: lines.join("\n"), hasUrgentExam, hasNewLessons: recentLessons.length > 0 || wkTitles.length > 0, nextExam: upcoming[0] || null, today: td };
  studyCtxAt = Date.now();
  return studyCtxCache;
}
function matchTopicAction(tp) {
  if (!tp) return null;
  const hay = (tp.title + " " + tp.question).toLowerCase();
  const NL = window.NLESSONS || {}, list = NL.list || [], subs = NL.subjects || {};
  const keys = [
    ["pharma", /أدوية|ادوية|دوا|تخثر|تجلط|جلطات|هيبارين|héparine|heparine|avk|sintrom|warfarine|protamine|pharma|ضغط|مدرّ|lasix|digoxine/],
    ["cardio", /قلب|ذبحة|احتشاء|تخطيط|cardio|ecg|infarctus|angor|tamponnade|choc cardiog/],
    ["neuro", /أعصاب|اعصاب|دماغ|غلاسكو|neuro|avc|htic|glasgow|craniotomie/],
    ["rea", /إنعاش|انعاش|طوارئ|فرز|تهوية|صدمة|صدمات|غازات|réa|rea|abg|triage|acr|swan|cardioversion|défibrillation/],
    ["hemato", /دم|فقر الدم|أنيميا|حديد|خزعة|hémato|hemato|cbc|anémie|schilling/],
    ["prev", /وقائية|وقائي|لقاح|مناعة|تدخين|prévent|prev|guthrie|fagerstr/],
    ["law", /قانون|نقابة|شهادات|وزارة الصحة|législation|law/],
    ["mgmt", /إدارة|ادارة|مازلو|قيادة|تفويض|تواصل|management|maslow/],
    ["quality", /جودة|اعتماد|مخاطر|ملف طبي|qualité|quality/],
    ["geri", /شيخوخة|مسن|قرحة|سقوط|gériatrie|geri/],
    ["endo", /غدد|درقي|درقية|كظري|كظرية|سكري|كورتيزون|هرمون|endocrino|thyroïde|surrénale|diabète|cortisone/],
    ["comm", /مجتمع|رعاية أولية|أوبئة|تثقيف|communaut|comm/],
    ["medsurg", /تسريب|قسطرة|خلايا جذعية|نهاية الحياة|perfusion|coronaro|angioplastie|med-surg/],
    ["henderson", /هندرسون|حاجات|henderson/]
  ];
  let subj = "";
  for (const [k, re] of keys) { if (re.test(hay)) { subj = k; break; } }
  if (!subj && studyCtxCache && studyCtxCache.nextExam && Array.isArray(studyCtxCache.nextExam.subs)) {
    const firstSub = studyCtxCache.nextExam.subs.find(s => s !== "*" && subs[s]);
    if (firstSub) subj = firstSub;
  }
  if (!subj || !subs[subj]) return null;
  let bestLesson = null, bestScore = 0;
  list.filter(l => l.s === subj).forEach(l => {
    const words = String(l.n || "").toLowerCase().split(/[\s،,()\/:\-]+/).filter(w => w.length >= 3);
    let sc = 0;
    words.forEach(w => { if (hay.indexOf(w) > -1) sc++; });
    if (sc > bestScore) { bestScore = sc; bestLesson = l; }
  });
  const lesHref = bestLesson ? bestLesson.href : subs[subj].page;
  const lesLabel = bestLesson ? "📖 افتح الدرس" : "📖 دروس " + subs[subj].ar;
  const quizHref = "quiz.html?t=mid&s=" + encodeURIComponent(subj) + "&n=10";
  return { lesHref, lesLabel, quizHref };
}

/* ---------- a chat ---------- */
async function openRoom(cid, preset) {
  const my = rseq, { doc, getDoc, collection, query, orderBy, limit, onSnapshot } = API.fs, me = API.user.uid;
  const isGlobal = cid === GLOBAL_CID;
  let c = preset || null;
  if (!isGlobal) {
    try { const s = await getDoc(doc(API.db, "chats", cid)); if (my !== rseq) return; if (!s.exists() || !(s.data().members || []).includes(me)) throw { code: "gone" }; c = s.data(); }
    catch (e) { if (my !== rseq) return; if (e && e.code === "permission-denied" && !(await rulesUp())) { if (my !== rseq) return; return soon(e); } if (my !== rseq) return; el.innerHTML = '<div class="qcard"><p>💬 هالمحادثة مش موجودة أو ما عدت فيها.</p><p><a class="btn" href="chat.html">← غرفة النقاش</a></p></div>'; return; }
  }
  const group = isGlobal || c.type === "group" || c.type === "class", owner = c.type === "group" && c.owner === me;
  chatOsmanCss();
  el.innerHTML = '<div class="chead">' +
    (isGlobal ? '<a class="btn sm" href="chat.html?list=1" id="cback" title="محادثاتي الخاصة">💬 خاص</a>' : '<a class="btn sm" href="chat.html?list=1" id="cback">→</a>') +
    '<b><bdi id="ctitle">' + API.esc(title(c)) + "</bdi>" + (c.type === "dm" && API.pdot ? API.pdot((c.members || []).find(u => u !== me)) : "") + "</b>" +
    (group ? '<button class="btn sm" id="clog" type="button">📚 السجل</button>' : "") +
    (isGlobal ? '<a class="btn sm" href="tutor.html">👨‍🏫 لحالك</a>' : (group ? '<button class="btn sm" id="cmem" type="button">👥 ' + (c.members || []).length + "</button>" : "")) + "</div>" +
    (group ? '<div class="ctrio" id="ctrio" aria-label="فريق الأساتذة الثلاثة">' +
      '<button type="button" class="ctrio-b" data-cteach="evy"><img src="assets/avatars/a02.webp" alt="">بسّطي يا إيفي</button>' +
      '<button type="button" class="ctrio-b" data-cteach="issam"><img src="assets/avatars/a01.webp" alt="">تطبيق يا عصام</button>' +
      '<button type="button" class="ctrio-b" data-cteach="osman"><img src="assets/avatars/a04.webp" alt="">قاعدة الـ LT يا عثمان</button>' +
      '<button type="button" class="ctrio-b all" data-cteach="trio">🤝 ثلاثتهم سوا</button></div>' : "") +
    '<div id="cpanel" hidden></div>' +
    (group ? '<div id="cpin" class="cpin" hidden></div>' : "") +
    '<div id="carchbar" class="carchbar" hidden></div>' +
    '<ol class="cmsgs" id="cmsgs" aria-live="polite"><li class="small">⏳ …</li></ol>' +
    '<form class="cform" id="cform"><textarea id="ctext" maxlength="500" rows="1" placeholder="اسأل سؤال أو شارك فكرتك بالنقاش…" aria-label="رسالة"></textarea><button class="btn pri" type="submit">ابعت</button></form><p class="small" id="cmsg" aria-live="polite"></p>';
  $("cback").addEventListener("click", e => { e.preventDefault(); go("?list=1"); });
  if ($("ctrio")) $("ctrio").addEventListener("click", ev => { const bt = ev.target.closest && ev.target.closest("[data-cteach]"); if (bt) askOsman(t.value.trim(), bt.getAttribute("data-cteach")); });
  const box = $("cmsgs"), pinEl = $("cpin"), archEl = $("carchbar"), form = $("cform"), t = $("ctext");
  let msgs = [], osmanTyping = false, osmanBusy = false, dailyChecked = false, selectedDay = null, logOpen = false, nearBottom = true, firstPaint = true;
  box.addEventListener("scroll", () => { nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80; }, { passive: true });
  const msgDay = m => m && m.createdAt ? beirutDay(ms(m.createdAt)) : beirutDay();
  function buildDayLog() {
    const map = {};
    msgs.forEach(m => {
      const d = msgDay(m);
      if (!map[d]) map[d] = { day: d, msgs: [], topic: null };
      map[d].msgs.push(m);
      const tp = parseTopicMsg(m);
      if (tp) map[d].topic = tp;
    });
    return Object.values(map).sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0)).map(e => {
      if (!e.topic) {
        const first = e.msgs.find(x => !isOsmanMsg(x)) || e.msgs[0];
        const prev = first ? stripOsman(first.text).replace(/\s+/g, " ").slice(0, 48) : "نقاش عام";
        e.label = prev || "نقاش عام";
      } else {
        e.label = e.topic.title;
      }
      return e;
    });
  }
  function activeTopicFor(day) {
    const days = buildDayLog();
    if (day) {
      const hit = days.find(d => d.day === day);
      return hit && hit.topic ? { ...hit.topic, isOld: false } : null;
    }
    const td = beirutDay();
    const todayHit = days.find(d => d.day === td && d.topic);
    if (todayHit) return { ...todayHit.topic, isOld: false };
    const latest = days.find(d => d.topic);
    return latest ? { ...latest.topic, isOld: true } : null;
  }
  function drawLogPanel() {
    const p = $("cpanel"); if (!p) return;
    if (!logOpen) { p.hidden = true; return; }
    const days = buildDayLog(), td = beirutDay();
    p.hidden = false;
    p.innerHTML = '<div class="qcard"><b>📚 سجل النقاشات (يوم بيوم)</b>' +
      (days.length ? '<ul class="cloglist">' + days.map(e => {
        const isSel = selectedDay === e.day || (!selectedDay && e.day === td);
        return '<li><button type="button" class="clogbtn' + (isSel ? " on" : "") + '" data-day="' + API.esc(e.day) + '">' +
          '<span>📌 ' + API.esc(e.label) + '</span>' +
          '<small>' + API.esc(arDayLabel(e.day)) + ' · ' + e.msgs.length + ' رسالة</small></button></li>';
      }).join("") + '</ul>' : '<p class="small">لسّا ما في نقاشات مسجّلة.</p>') + '</div>';
    p.querySelectorAll(".clogbtn").forEach(btn => btn.addEventListener("click", () => {
      const d = btn.getAttribute("data-day");
      selectedDay = (d === td) ? null : d;
      logOpen = false;
      p.hidden = true;
      paint();
    }));
  }
  if (group && $("clog")) $("clog").addEventListener("click", () => {
    logOpen = !logOpen;
    drawLogPanel();
  });
  if (!isGlobal && group && $("cmem")) $("cmem").addEventListener("click", () => {
    logOpen = false;
    const p = $("cpanel"); p.hidden = !p.hidden; if (!p.hidden) drawMembers(cid, c, owner);
  });
  const paint = () => {
    const adm = isAdmin(), td = beirutDay();
    const viewingArchive = !!(group && selectedDay && selectedDay !== td);
    if (group && pinEl) {
      const tp = activeTopicFor(viewingArchive ? selectedDay : null);
      if (tp) {
        pinEl.hidden = false;
        const dayTag = viewingArchive ? arDayLabel(selectedDay) : (tp.isOld ? arDayLabel(tp.day) + " · 🕒 سؤال اليوم 3:00 العصر" : "اليوم · " + arDayLabel(td));
        const act = matchTopicAction(tp);
        const actHtml = act ? '<div class="cpin-act"><a class="btn sm" href="' + API.esc(act.lesHref) + '">' + API.esc(act.lesLabel) + '</a><a class="btn sm pri" href="' + API.esc(act.quizHref) + '">📝 10 أسئلة مراجعة</a></div>' : "";
        pinEl.innerHTML = '<div class="cpin-h"><b>📌 ' + API.esc(tp.title) + '</b><small>' + API.esc(dayTag) + '</small></div>' +
          '<p class="cpin-q">' + API.esc(tp.question) + '</p>' + actHtml;
      } else {
        pinEl.hidden = true;
      }
    }
    if (archEl) {
      if (viewingArchive) {
        archEl.hidden = false;
        archEl.innerHTML = '<span>📅 عم تتصفّح سجل <b>' + API.esc(arDayLabel(selectedDay)) + '</b></span><button type="button" class="btn sm pri" id="cbacklive">↩️ رجوع لنقاش اليوم</button>';
        const bl = $("cbacklive");
        if (bl) bl.addEventListener("click", () => { selectedDay = null; paint(); });
      } else {
        archEl.hidden = true;
      }
    }
    if (form) form.hidden = viewingArchive;
    const listToShow = viewingArchive ? msgs.filter(m => msgDay(m) === selectedDay) : (group ? msgs.filter(m => msgDay(m) === td || !msgs.some(x => msgDay(x) === td)) : msgs);
    const shown = listToShow.length ? listToShow : (viewingArchive ? [] : msgs.slice(-40));
    let h = shown.length ? shown.map(m => {
      const tm = teacherMeta(m), osm = !!tm, mine = !osm && m.uid === me;
      const bodyTxt = osm ? stripOsman(m.text) : m.text;
      const head = osm ? "<small>" + tm.label + "</small>" : (group && !mine ? "<small><bdi>" + API.esc(nameOf(m.uid, m.name)) + "</bdi></small>" : "");
      return '<li class="cb' + (osm ? " osman" + (tm.cls ? " " + tm.cls : "") : mine ? " me" : "") + '">' + head +
        '<span class="ct">' + API.esc(bodyTxt) + "</span>" + ((m.uid === me || adm) ? '<button class="cdel" type="button" data-id="' + API.esc(m.id) + '" aria-label="امحي">🗑</button>' : "") + "</li>";
    }).join("") : '<li class="small">ابدا النقاش 👋 اسأل أي سؤال أو اطرح فكرة من دروسك، ورفقاتك والأستاذ عثمان بيردّوا عليك هون.</li>';
    if (osmanTyping && !viewingArchive) h += '<li class="cb osman typing" aria-label="الأستاذ عثمان يكتب"><small>🧑‍🏫 الأستاذ عثمان</small><span class="cosdots" aria-hidden="true"><i></i><i></i><i></i></span></li>';
    const keepTop = box.scrollTop, wasNear = firstPaint || nearBottom;
    box.innerHTML = h;
    if (wasNear) { box.scrollTop = box.scrollHeight; nearBottom = true; }
    else box.scrollTop = keepTop;
    firstPaint = false;
    if (logOpen) drawLogPanel();
  };
  function hasTopicOn(day) {
    return msgs.some(m => { const tp = parseTopicMsg(m); return !!(tp && tp.day === day); });
  }
  function hasAnyTopic() {
    return msgs.some(m => !!parseTopicMsg(m));
  }
  async function maybeDailyCheckin() {
    if (!group || osmanBusy) return;
    const td = beirutDay(), hr = beirutHour();
    if (hasTopicOn(td)) { try { localStorage.setItem(DAILY_K + cid, td); } catch (e) {} return; }
    if (hr < DAILY_HOUR && hasAnyTopic()) return;
    try { if (localStorage.getItem(DAILY_K + cid) === td) return; } catch (e) {}
    if (dailyChecked) return;
    dailyChecked = true;
    await new Promise(res => setTimeout(res, 1200 + Math.floor(Math.random() * 1800)));
    if (osmanBusy || hasTopicOn(td)) { try { localStorage.setItem(DAILY_K + cid, td); } catch (e) {} return; }
    osmanBusy = true;
    osmanTyping = true;
    paint();
    try {
      const ctx = await loadStudyContext();
      if (hasTopicOn(td)) return;
      const prompt = "إنت الأستاذ عثمان (مدرّس تمريض ذكي ومهتم وقريب من الطلاب بلبنان). الساعة صارت بعد الضهر وعم تطرح سؤال اليوم العام بغرفة النقاش الجماعية للطلاب ليتناقشوا فيه سوا.\n" +
        "الوضع الدراسي اليوم:\n" + ctx.text + "\n\n" +
        "القواعد المطلوبة بالظبط:\n" +
        "1) السطر الأول لازم يبلّش بالظبط هيك: " + TOPIC_PFX + " <عنوان قصير وواضح من 3 لـ 6 كلمات يحدّد موضوع النقاش والمادة/الامتحان>\n" +
        "2) السطر التاني: طرح سؤال واحد عام وشيّق ومفتوح للطلاب (جملتين لتلاتة فقط) يفتح نقاش بينهم.\n" +
        "3) الأولوية المطلقة: إذا في امتحان قريب (أو دراسة حالة/عملي)، ركّز سؤالك على دروس هالامتحان المحدّدة بالظبط. إذا ما في امتحان قريب، ركّز على الدروس الجديدة عالموقع أو دروس هالأسبوع أو اطّمن على دراستهم ووظائفهم.\n" +
        "4) الأسلوب: لبناني دافئ ومشجّع مع المصطلحات الفرنسية، بلا بهدلة ولا محاضرات، بلا نجوم (**)، والمجموع كلّه أقصى حد 380 حرف.";
      const r = await NursinAIFetch(OSMAN_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", text: prompt }], context: window.Osman && window.Osman.persona ? window.Osman.persona() : "" })
      });
      if (!r.ok) throw new Error("http " + r.status);
      const j = await r.json();
      let reply = j && j.text ? String(j.text).replace(/\*\*?/g, "").trim() : "";
      if (!reply || hasTopicOn(td)) return;
      if (!/^📌\s*موضوع\s+اليوم\s*[:：]/.test(reply)) reply = TOPIC_PFX + " نقاش ومراجعة اليوم\n" + reply;
      const maxBody = 492 - OSMAN_PFX.length - 1;
      if (reply.length > maxBody) reply = reply.slice(0, maxBody - 1).trim() + "…";
      try { localStorage.setItem(DAILY_K + cid, td); } catch (e) {}
      osmanTyping = false;
      await postMsg(OSMAN_PFX + "\n" + reply);
      const parsed = parseTopicMsg({ text: OSMAN_PFX + "\n" + reply });
      if (isGlobal && isAdmin() && parsed) {
        API.user.getIdToken().then(tok => fetch(OSMAN_API.replace(/\/+$/, "") + "/broadcast", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ t: tok, b: "osman-" + td, title: "🧑‍🏫 سؤال اليوم من الأستاذ عثمان", body: (parsed.title + " — " + parsed.question).slice(0, 170), url: "/chat.html", tag: "osman-daily-" + td })
        })).catch(() => {});
      }
    } catch (err) {
      console.warn("nursin: osman daily", err);
      dailyChecked = false;
    } finally {
      osmanBusy = false;
      osmanTyping = false;
      paint();
    }
  }
  unsub = onSnapshot(query(collection(API.db, "chats", cid, "messages"), orderBy("createdAt", "desc"), limit(250)), snap => {
    if (my !== rseq) return;
    msgs = snap.docs.map(d => ({ id: d.id, ...d.data() })).reverse();
    paint();
    const lastTs = msgs.reduce((a, m) => Math.max(a, ms(m.createdAt)), 0);
    seenFn = () => markSeen(cid, lastTs || Date.now());
    seenFn();
    if (group) maybeDailyCheckin();
  }, e => { if (my !== rseq) return; stop(); soon(e); });
  if (group) { loadStudyContext().then(() => paint()).catch(() => {}); dailyTimer = setInterval(() => { if (beirutHour() >= DAILY_HOUR && !hasTopicOn(beirutDay())) maybeDailyCheckin(); }, 60000); }
  if ((c.members || []).length) freshNames(c.members).then(() => { if (my !== rseq) return; const tEl = $("ctitle"); if (tEl) tEl.textContent = title(c); if (group) paint(); });
  box.addEventListener("click", async e => {
    const b = e.target.closest(".cdel"); if (!b || !confirm("تمحي هالرسالة؟")) return;
    const last = box.lastElementChild && box.lastElementChild.querySelector(".cdel") === b;
    try {
      await API.fs.deleteDoc(doc(API.db, "chats", cid, "messages", b.dataset.id));
      if (last) await API.fs.updateDoc(doc(API.db, "chats", cid), { last: null }).catch(() => {});
    } catch (x) { console.warn("nursin: chat delete", x && x.code); }
  });
  t.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && matchMedia("(pointer:fine)").matches) { e.preventDefault(); form.requestSubmit(); } });
  async function postMsg(rawText) {
    const { writeBatch, serverTimestamp } = API.fs, name = myName(), b = writeBatch(API.db);
    const text = String(rawText || "").trim().slice(0, 500);
    if (!text) return;
    b.set(doc(collection(API.db, "chats", cid, "messages")), { text, uid: me, name, createdAt: serverTimestamp() });
    b.update(doc(API.db, "chats", cid), { last: { text: text.slice(0, 100), by: me, name, at: serverTimestamp() }, updatedAt: serverTimestamp() });
    await b.commit();
    if (window.NursinPWA && !isGlobal) window.NursinPWA.ping(API, cid);
  }
  function shouldOsmanReply(text) {
    const s = String(text || "").trim();
    if (!s) return false;
    if (/@\s*(عثمان|عصام|ايفي|إيفي)|يا\s*(عثمان|عصام|إيفي|ايفي)|@osman/i.test(s)) return true;
    if (!group) return false;
    if (/^(سلام|السلام عليكم|مرحبا|هلا|أهلا|اهلا|أهلين|اهلين|صباح الخير|مساء الخير|كيفكم|كيفكن|تمام|أوكي|اوكي|اوك|ok|okay|يسلمو|شكرا|شكراً|مرسي|ميرسي|ههه+|هههه+|👍+|😂+|❤️+|🙏+|اي|إي|نعم|لا|لأ|طيب|ماشي|يلا)[.!؟?\s]*$/i.test(s)) return false;
    return s.length >= 6;
  }
  async function askOsman(extraLine, role) {
    if (osmanBusy) return;
    osmanBusy = true;
    osmanTyping = true;
    paint();
    try {
      const pin = activeTopicFor(null);
      const recent = msgs.slice(-10).map(m => (isOsmanMsg(m) ? stripOsman(m.text) : nameOf(m.uid, m.name) + ": " + m.text));
      if (extraLine && (!recent.length || recent[recent.length - 1].indexOf(extraLine) < 0)) recent.push(myName() + ": " + extraLine);
      const histTxt = recent.join("\n");
      const rMode = role || "trio";
      const roleHdr = rMode === "evy"
        ? "إنتي مس إيفي، أستاذة تمريض بتبسّط المعلومة فوراً بتشبيه واضح."
        : rMode === "issam"
        ? "إنت الأستاذ عصام، ممرض طوارئ بتشرح التصرف السريري والخطوة العملية."
        : rMode === "trio"
        ? "إنتو فريق الأساتذة التلاتة (مس إيفي + الأستاذ عثمان + الأستاذ عصام) قاعدين مع الطالب بنفس الجلسة."
        : "إنت الأستاذ عثمان، خبير التمريض والـ LT.";
      const prompt = roleHdr + "\n" +
        (pin ? "موضوع النقاش الحالي: " + pin.title + " — " + pin.question + "\n" : "") + "\n" +
        "قواعد التدريس الصارمة:\n" +
        "1) ممنوع تماماً تقول للطالب «روح ادرس درس كذا» أو تعطيه محاضرة أو تقول له «في شي معلّق»! اشرح الفكرة مباشرة هون بأبسط طريقة.\n" +
        "2) إذا الطالب جاوب صح: باركله بكلمة قصيرة، زيد معلومة عملية وحدة على نفس النسق، واسأله سؤال ثاني تكميلي على نفس الموضوع.\n" +
        "3) إذا الطالب غلط أو قال «ما بعرف / ما فهمت»: أعطه الجواب الصح فوراً مع تبسيط سريع وتشبيه واضح، ثم اسأله سؤال أسهل للتأكيد.\n" +
        "4) خلّي الرد قصير وممتع (3 أسطر قصار بالكتير، تحت 260 حرف، بلا نجوم ** وبلا حشو) وبالعربي اللبناني مع المصطلحات الفرنسية.\n\n" +
        "آخر رسائل النقاش:\n" + histTxt;
      const r = await NursinAIFetch(OSMAN_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", text: prompt }], context: "" })
      });
      if (!r.ok) throw new Error("http " + r.status);
      const j = await r.json();
      let reply = j && j.text ? String(j.text).replace(/\*\*?/g, "").trim() : "";
      if (!reply) throw new Error("empty");
      const pfx = rMode === "evy" ? EVY_PFX : rMode === "issam" ? ISSAM_PFX : OSMAN_PFX;
      const maxBody = 492 - pfx.length - 1;
      if (reply.length > maxBody) reply = reply.slice(0, maxBody - 1).trim() + "…";
      osmanTyping = false;
      await postMsg(pfx + "\n" + reply);
    } catch (err) {
      console.warn("nursin: osman group", err);
      osmanTyping = false;
      paint();
    } finally {
      osmanBusy = false;
      osmanTyping = false;
    }
  }
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const text = t.value.trim().slice(0, 500); if (!text) return;
    t.value = ""; $("cmsg").textContent = ""; nearBottom = true;
    try {
      await postMsg(text);
      if (shouldOsmanReply(text)) setTimeout(() => { const r = /إيفي|ايفي/.test(text) ? "evy" : /عصام/.test(text) ? "issam" : /عثمان/.test(text) ? "osman" : "trio"; askOsman(text, r); }, 650);
    } catch (x) { t.value = text; $("cmsg").textContent = "⚠️ ما انبعتت، استنّى ثانية وجرّب كمان مرّة."; console.warn("nursin: chat send", x && x.code); }
  });
}
async function rulesUp() {                     // a permission error on a chat id: rules missing (→ «عم يتجهّز») or simply not a member
  try { await API.fs.getDocs(API.fs.query(API.fs.collection(API.db, "chats"), API.fs.where("members", "array-contains", API.user.uid), API.fs.limit(1))); return true; }
  catch (e) { return false; }
}

/* ---------- groups ---------- */
function pickHtml(list, taken) {
  const l = list.filter(f => !taken.includes(f.uid));
  return l.length ? '<ul class="cpick">' + l.map(f => '<li><label><input type="checkbox" value="' + API.esc(f.uid) + '"> <bdi>' + API.esc(API.N.cleanName(f.name)) + "</bdi></label></li>").join("") + "</ul>"
    : '<p class="small">ما في أصحاب تزيدن. زيد أصحاب بالكود بصفحة <a href="friends.html">أصحابي</a>.</p>';
}
async function newGroup() {
  const my = rseq;
  el.innerHTML = '<div class="qcard"><h2>➕ مجموعة جديدة</h2><p><input id="gname" class="finp" maxlength="40" placeholder="اسم المجموعة (مثلاً: دراسة القلب)"></p>' +
    '<p class="small">زيد أصحابك (لغاية ' + (MAXM - 1) + "):</p><div id=\"gpick\">⏳ …</div>" +
    '<p class="fbtns"><button class="btn pri" id="gmake" type="button">اعمل المجموعة</button> <a class="btn" href="chat.html">رجوع</a></p><p class="small" id="gmsg" aria-live="polite"></p></div>';
  const list = await friends(); if (my !== rseq) return; $("gpick").innerHTML = pickHtml(list, []);
  $("gmake").addEventListener("click", async () => {
    const name = $("gname").value.replace(/\s+/g, " ").trim().slice(0, 40), ids = [...el.querySelectorAll(".cpick input:checked")].map(i => i.value);
    const msg = s => { $("gmsg").textContent = s; };
    if (!name) return msg("اكتب اسم للمجموعة.");
    if (ids.length > MAXM - 1) return msg("الحد " + MAXM + " أشخاص مع إلك.");
    const me = API.user.uid, names = { [me]: myName() };
    ids.forEach(id => { const f = list.find(x => x.uid === id); names[id] = API.N.cleanName(f && f.name); });
    const { doc, collection, setDoc, serverTimestamp } = API.fs, ref = doc(collection(API.db, "chats"));
    try { await setDoc(ref, { type: "group", name, owner: me, members: [me, ...ids], names, updatedAt: serverTimestamp() }); go("?c=" + ref.id); }
    catch (e) { if (e && e.code === "permission-denied") return soon(e); msg("⚠️ ما زبط هلّق، جرّب بعد شوي."); }
  });
}
async function drawMembers(cid, c, owner) {
  const p = $("cpanel"), me = API.user.uid, { doc, updateDoc } = API.fs;
  const save = async (members, names) => {
    try { await updateDoc(doc(API.db, "chats", cid), { members, names }); c.members = members; c.names = names; $("cmem").textContent = "👥 " + members.length; drawMembers(cid, c, owner); }
    catch (e) { console.warn("nursin: chat members", e && e.code); alert("ما زبط هلّق، جرّب بعد شوي."); }
  };
  p.innerHTML = '<div class="qcard"><ul class="cmemb">' + c.members.map(u => "<li><bdi>" + API.esc(nameOf(u, c.names && c.names[u]) || "طالب") + "</bdi>" + (u === c.owner ? " <small>(عامل المجموعة)</small>" : "") +
    (owner && u !== me ? ' <button class="rm" type="button" data-uid="' + API.esc(u) + '" aria-label="شيل">✕</button>' : "") + "</li>").join("") + "</ul>" +
    (owner ? (c.members.length < MAXM ? '<p class="small">زيد أصحاب:</p><div id="gpick">⏳ …</div><button class="btn sm" id="gadd" type="button">➕ زيد</button>' : '<p class="small">وصلتو للحد (' + MAXM + ").</p>")
      : c.type === "class" ? '<p class="small">🏫 كل طلاب الصف بيفوتو هون لحالهن، وبيطلعو لمّا يطلعو من الصف.</p>' : '<button class="btn sm" id="gleave" type="button">🚪 اطلع من المجموعة</button>') + "</div>";
  p.querySelectorAll(".rm").forEach(b => b.addEventListener("click", () => {
    if (!confirm("تشيلو من المجموعة؟")) return;
    const names = { ...c.names }; delete names[b.dataset.uid];
    save(c.members.filter(u => u !== b.dataset.uid), names);
  }));
  if ($("gleave")) $("gleave").addEventListener("click", async () => {
    if (!confirm("أكيد بدّك تطلع من المجموعة؟")) return;
    const names = { ...c.names }; delete names[me];
    try { stop(); await updateDoc(doc(API.db, "chats", cid), { members: c.members.filter(u => u !== me), names }); go(""); } catch (e) { console.warn("nursin: chat leave", e && e.code); }
  });
  if ($("gpick")) {
    const list = await friends(); $("gpick").innerHTML = pickHtml(list, c.members);
    $("gadd").addEventListener("click", () => {
      const ids = [...p.querySelectorAll(".cpick input:checked")].map(i => i.value); if (!ids.length) return;
      if (c.members.length + ids.length > MAXM) return alert("الحد " + MAXM + " أشخاص.");
      const names = { ...c.names }; ids.forEach(id => { const f = list.find(x => x.uid === id); names[id] = API.N.cleanName(f && f.name); });
      save([...c.members, ...ids], names);
    });
  }
}

/* ---------- 🏫 «💬 مجموعة الصف» (Abdullah, Oct 27 1:56 PM): one group chat per class, every class member in it ----------
   chats/cls-<classId> {type:"class", cls, name, members, names, updatedAt}. Rules v11: any member of classes/<classId> may create it
   with himself in it, add or remove HIMSELF; the class owner / site admin may remove anyone; messages = same rules as every chat
   (text only, ≤ 500, admin silent delete). Joining happens by itself when a member opens his class (classes.js → classJoin) or this
   chat; leaving the class takes him out (classLeave). Until rules v11 are published every write is refused → a calm note. */
export const classChatId = classId => "cls-" + classId;
export async function classJoin(api, classId, className) {
  const { doc, runTransaction, serverTimestamp } = api.fs, me = api.user.uid, ref = doc(api.db, "chats", classChatId(classId)), name = api.N.cleanName(api.profile && api.profile.name);
  await runTransaction(api.db, async tx => {
    const s = await tx.get(ref);
    if (!s.exists()) { tx.set(ref, { type: "class", cls: classId, name: String(className || "").slice(0, 40) || "الصف", members: [me], names: { [me]: name }, updatedAt: serverTimestamp() }); return; }
    const c = s.data(); if ((c.members || []).includes(me)) return;
    tx.update(ref, { members: [...c.members, me], names: { ...(c.names || {}), [me]: name } });
  });
  return classChatId(classId);
}
export async function classLeave(api, classId, uid) {
  const { doc, runTransaction } = api.fs, ref = doc(api.db, "chats", classChatId(classId));
  await runTransaction(api.db, async tx => {
    const s = await tx.get(ref); if (!s.exists()) return;
    const c = s.data(); if (!(c.members || []).includes(uid)) return;
    const names = { ...(c.names || {}) }; delete names[uid];
    tx.update(ref, { members: c.members.filter(u => u !== uid), names });
  });
}
async function openClassChat(classId) {
  const my = rseq, { doc, getDoc } = API.fs, me = API.user.uid;
  el.innerHTML = "<p>⏳ …</p>";
  let cls;
  try {
    const s = await getDoc(doc(API.db, "classes", classId)); if (my !== rseq) return; if (!s.exists()) throw { code: "gone" }; cls = s.data();
    const m = await getDoc(doc(API.db, "classes", classId, "members", me)); if (my !== rseq) return; if (!m.exists()) throw { code: "gone" };
  } catch (e) { if (my !== rseq) return; el.innerHTML = '<div class="qcard"><p>🏫 لازم تكون بالصف تا تفوت على مجموعتو.</p><p><a class="btn" href="classes.html">🏫 صفوفي</a></p></div>'; return; }
  try { await classJoin(API, classId, cls.name); if (my !== rseq) return; }
  catch (e) {
    if (my !== rseq) return;
    if (e && e.code !== "permission-denied") console.warn("nursin: class chat", e && e.code);
    el.innerHTML = '<div class="qcard"><p class="fbig">💬 مجموعة الصف عم تتجهّز…</p><p>ناطرين تحديث صغير بإعدادات الموقع. رجاع بعد شوي 🙏</p><p><a class="btn" href="classes.html?c=' + encodeURIComponent(classId) + '">← الصف</a></p></div>';
    return;
  }
  history.replaceState(null, "", "chat.html?c=" + encodeURIComponent(classChatId(classId)));
  openRoom(classChatId(classId));
}
