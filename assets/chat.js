// 💬 chats (v7 rules): 1:1 between friends + groups (≤ 15). Text only, ≤ 500 chars. Live (onSnapshot) only while a chat is open, last 50 messages.
// 🔔 after a send, NursinPWA.ping asks the worker's /push to notify the other members (rules v8 pushSubs). Loaded by fb.js on chat.html. Until rules v7 are published every read is permission-denied → a calm «عم يتجهّز» note, no errors.
const OWNER = "abdullahjaber1452003@gmail.com", MAXM = 15, SEEN = "nursin_chat_seen_v1";

const OSMAN_PFX = "🧑‍🏫 [الأستاذ عثمان]";
const GLOBAL_CID = "public-all";
const OSMAN_API = (window.NursinAsk && window.NursinAsk.API)
  ? window.NursinAsk.API.replace(/\/+$/, "") + "/"
  : ("ht" + "tps://summer-forest-fd40.abdullahjaber1452003.workers.dev/");

function chatOsmanCss() {
  if (document.getElementById("coscss")) return;
  const s = document.createElement("style");
  s.id = "coscss";
  s.textContent =
    ".cb.osman{align-self:stretch;max-width:94%;background:linear-gradient(135deg,rgba(15,118,110,.12),rgba(245,158,11,.1));border:1.5px solid rgba(15,118,110,.42);border-radius:14px;padding:10px 12px}" +
    ".cb.osman small{color:#0f766e;font-weight:800;font-size:12.5px;display:block;margin-bottom:4px}" +
    ".cb.osman .ct{white-space:pre-wrap;line-height:1.65}" +
    ".cosbar{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px}" +
    ".cosbtn{padding:6px 10px;border-radius:999px;border:1px solid rgba(15,118,110,.38);background:rgba(15,118,110,.09);color:inherit;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}" +
    ".cosbtn:disabled{opacity:.55;cursor:wait}" +
    ".coshint{font-size:12px;opacity:.76;margin:0 0 6px}";
  (document.head || document.body).appendChild(s);
}
function isOsmanMsg(m) {
  return !!(m && typeof m.text === "string" && m.text.indexOf(OSMAN_PFX) === 0);
}
function stripOsman(text) {
  return String(text || "").replace(OSMAN_PFX, "").replace(/^\s+/, "");
}

let API, el, unsub = null, friendsP = null;
const $ = id => document.getElementById(id);
const ms = t => (t && t.toMillis ? t.toMillis() : 0);
const seen = () => { try { return JSON.parse(localStorage.getItem(SEEN) || "{}"); } catch (e) { return {}; } };
const markSeen = (cid, t) => { const s = seen(); s[cid] = Math.max(s[cid] || 0, t || Date.now()); try { localStorage.setItem(SEEN, JSON.stringify(s)); } catch (e) {} };
const isAdmin = () => { const u = API.user; return !!(u && u.email === OWNER && u.emailVerified); };
const myName = () => API.N.cleanName(API.profile && API.profile.name);
const friends = () => friendsP || (friendsP = API.loadFriends().catch(() => []));
function stop() { if (unsub) { unsub(); unsub = null; } }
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
  route();
}
async function route() {
  stop();
  if (!API.user) { el.innerHTML = '<div id="csign"></div>'; API.signInCard($("csign"), "<p>💬 سجّل دخول بغوغل لتفوت دغري على غرفة النقاش مع الكل والأستاذ عثمان 🧑‍🏫.</p>"); return; }
  const p = new URLSearchParams(location.search);
  if (p.get("with")) return openDM(p.get("with"));
  if (p.get("c")) return openRoom(p.get("c"));
  if (p.get("class")) return openClassChat(p.get("class"));
  if (p.get("list") != null) return drawList();
  return openGlobal();
}

async function openGlobal() {
  const { doc, getDoc, setDoc, collection, getDocs, limit, query, serverTimestamp } = API.fs, me = API.user.uid;
  el.innerHTML = "<p>⏳ عم نفوّتك على غرفة النقاش…</p>";
  try {
    const ref = doc(API.db, "chats", GLOBAL_CID);
    const s = await getDoc(ref);
    if (!s.exists()) {
      await setDoc(ref, { type: "global", name: "تعالوا نتناقش — غرفة الجميع", updatedAt: serverTimestamp() });
    }
    return openRoom(GLOBAL_CID, { type: "global", name: "تعالوا نتناقش — غرفة الجميع", members: [] });
  } catch (e) {
    if (e && e.code !== "permission-denied") console.warn("nursin: global chat", e && e.code);
  }
  // Fallback until global rule is published: auto-open the student's class room directly
  try {
    const mc = await getDocs(query(collection(API.db, "users", me, "myClasses"), limit(1)));
    if (mc.docs.length) return openClassChat(mc.docs[0].id);
  } catch (e) {}
  return drawList();
}

/* ---------- list ---------- */
async function drawList() {
  const { collection, query, where, limit, getDocs } = API.fs, me = API.user.uid;
  el.innerHTML = "<p>⏳ …</p>";
  let docs;
  try { docs = (await getDocs(query(collection(API.db, "chats"), where("members", "array-contains", me), limit(50)))).docs; }
  catch (e) { return soon(e); }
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
    list.forEach(c => {
      el.querySelectorAll("[data-ct]").forEach(b => { if (b.getAttribute("data-ct") === c.id) b.textContent = title(c); });
      if (c.type === "group" && c.last) el.querySelectorAll("[data-cl]").forEach(b => { if (b.getAttribute("data-cl") === c.id) b.textContent = nameOf(c.last.by, c.last.name); });
    });
  });
}

/* ---------- DM ---------- */
async function openDM(fid) {
  const { doc, getDoc, setDoc, serverTimestamp } = API.fs, me = API.user.uid;
  const members = [me, fid].sort(), cid = members.join("_");
  el.innerHTML = "<p>⏳ …</p>";
  try {
    const s = await getDoc(doc(API.db, "chats", cid));
    if (!s.exists()) {
      const f = (await friends()).find(x => x.uid === fid) || (await getDoc(doc(API.db, "users", fid)).then(d => d.data()).catch(() => null));
      if (f && f.mate && !f.fr) await setDoc(doc(API.db, "users", me, "friends", fid), { since: serverTimestamp() });   // 🏫 classmate: the DM rule wants a friend link → made here, once
      await setDoc(doc(API.db, "chats", cid), { type: "dm", members, names: { [me]: myName(), [fid]: API.N.cleanName(f && f.name) }, updatedAt: serverTimestamp() });
    }
  } catch (e) {                                // rules up but refused = not friends (either one adding the other's code is enough)
    if (e && e.code === "permission-denied" && await rulesUp()) { el.innerHTML = '<div class="qcard"><p>💬 فيك تحكي بس مع أصحابك. زيدو بالكود بصفحة <a href="friends.html">أصحابي</a>.</p></div>'; return; }
    return soon(e);
  }
  history.replaceState(null, "", "chat.html?c=" + encodeURIComponent(cid));
  openRoom(cid);
}

/* ---------- a chat ---------- */
async function openRoom(cid, preset) {
  const { doc, getDoc, collection, query, orderBy, limit, onSnapshot } = API.fs, me = API.user.uid;
  const isGlobal = cid === GLOBAL_CID;
  let c = preset || null;
  if (!isGlobal) {
    try { const s = await getDoc(doc(API.db, "chats", cid)); if (!s.exists() || !(s.data().members || []).includes(me)) throw { code: "gone" }; c = s.data(); }
    catch (e) { if (e && e.code === "permission-denied" && !(await rulesUp())) return soon(e); el.innerHTML = '<div class="qcard"><p>💬 هالمحادثة مش موجودة أو ما عدت فيها.</p><p><a class="btn" href="chat.html">← غرفة النقاش</a></p></div>'; return; }
  }
  const group = isGlobal || c.type === "group" || c.type === "class", owner = c.type === "group" && c.owner === me;
  chatOsmanCss();
  el.innerHTML = '<div class="chead">' +
    (isGlobal ? '<a class="btn sm" href="chat.html?list=1" id="cback" title="محادثاتي الخاصة">💬 خاص</a>' : '<a class="btn sm" href="chat.html?list=1" id="cback">→</a>') +
    '<b><bdi id="ctitle">' + API.esc(title(c)) + "</bdi>" + (c.type === "dm" && API.pdot ? API.pdot((c.members || []).find(u => u !== me)) : "") + "</b>" +
    (isGlobal ? '<a class="btn sm" href="tutor.html">👨‍🏫 لحالك</a>' : (group ? '<button class="btn sm" id="cmem" type="button">👥 ' + (c.members || []).length + "</button>" : "")) + "</div>" +
    '<div id="cpanel" hidden></div><ol class="cmsgs" id="cmsgs" aria-live="polite"><li class="small">⏳ …</li></ol>' +
    '<div class="cosbar" id="cosbar"><button type="button" class="cosbtn" data-cos="reply">🧑‍🏫 رأي عثمان</button><button type="button" class="cosbtn" data-cos="ask">🎯 عثمان اسألنا</button><button type="button" class="cosbtn" data-cos="eval">✅ قيّم أجوبتنا</button></div>' +
    '<p class="coshint">💡 اكتب <b>@عثمان</b> بأي رسالة ليردّ عليكم مباشرة بقلب النقاش.</p>' +
    '<form class="cform" id="cform"><textarea id="ctext" maxlength="500" rows="1" placeholder="شارك بالنقاش أو اكتب @عثمان…" aria-label="رسالة"></textarea><button class="btn pri" type="submit">ابعت</button></form><p class="small" id="cmsg" aria-live="polite"></p>';
  $("cback").addEventListener("click", e => { e.preventDefault(); go("?list=1"); });
  if (!isGlobal && group && $("cmem")) $("cmem").addEventListener("click", () => { const p = $("cpanel"); p.hidden = !p.hidden; if (!p.hidden) drawMembers(cid, c, owner); });
  const box = $("cmsgs");
  let msgs = [];
  const paint = () => {
    const adm = isAdmin();
    box.innerHTML = msgs.length ? msgs.map(m => {
      const osm = isOsmanMsg(m), mine = !osm && m.uid === me;
      const bodyTxt = osm ? stripOsman(m.text) : m.text;
      const head = osm ? "<small>🧑‍🏫 الأستاذ عثمان</small>" : (group && !mine ? "<small><bdi>" + API.esc(nameOf(m.uid, m.name)) + "</bdi></small>" : "");
      return '<li class="cb' + (osm ? " osman" : mine ? " me" : "") + '">' + head +
        '<span class="ct">' + API.esc(bodyTxt) + "</span>" + ((m.uid === me || adm) ? '<button class="cdel" type="button" data-id="' + API.esc(m.id) + '" aria-label="امحي">🗑</button>' : "") + "</li>";
    }).join("") : '<li class="small">ابدا النقاش 👋 اطرح فكرة أو سؤال، أو اكبس «🎯 عثمان اسألنا» ليدخل الأستاذ عثمان معكم!</li>';
    box.scrollTop = box.scrollHeight;
  };
  unsub = onSnapshot(query(collection(API.db, "chats", cid, "messages"), orderBy("createdAt", "desc"), limit(50)), snap => {
    msgs = snap.docs.map(d => ({ id: d.id, ...d.data() })).reverse();
    paint();
    markSeen(cid, Math.max(Date.now(), ...msgs.map(m => ms(m.createdAt))));
  }, e => { stop(); soon(e); });
  if ((c.members || []).length) freshNames(c.members).then(() => { const t = $("ctitle"); if (t) t.textContent = title(c); if (group) paint(); });   // ✏️ current names
  box.addEventListener("click", async e => {
    const b = e.target.closest(".cdel"); if (!b || !confirm("تمحي هالرسالة؟")) return;
    const last = box.lastElementChild && box.lastElementChild.querySelector(".cdel") === b;
    try {
      await API.fs.deleteDoc(doc(API.db, "chats", cid, "messages", b.dataset.id));
      if (last) await API.fs.updateDoc(doc(API.db, "chats", cid), { last: null }).catch(() => {});
    } catch (x) { console.warn("nursin: chat delete", x && x.code); }
  });
  const t = $("ctext"), form = $("cform");
  t.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && matchMedia("(pointer:fine)").matches) { e.preventDefault(); form.requestSubmit(); } });
  let osmanBusy = false;
  async function postMsg(rawText) {
    const { writeBatch, serverTimestamp } = API.fs, name = myName(), b = writeBatch(API.db);
    const text = String(rawText || "").trim().slice(0, 500);
    if (!text) return;
    b.set(doc(collection(API.db, "chats", cid, "messages")), { text, uid: me, name, createdAt: serverTimestamp() });
    b.update(doc(API.db, "chats", cid), { last: { text: text.slice(0, 100), by: me, name, at: serverTimestamp() }, updatedAt: serverTimestamp() });
    await b.commit();
    if (!isGlobal && window.NursinPWA) window.NursinPWA.ping(API, cid);
  }
  async function askOsman(mode, extraLine) {
    if (osmanBusy) return;
    osmanBusy = true;
    const bar = $("cosbar"), msgEl = $("cmsg");
    if (bar) bar.querySelectorAll("button").forEach(b => { b.disabled = true; });
    if (msgEl) msgEl.textContent = "⏳ الأستاذ عثمان عم يقرأ النقاش ويكتب ردّه…";
    try {
      const recent = msgs.slice(-10).map(m => (isOsmanMsg(m) ? "الأستاذ عثمان: " + stripOsman(m.text) : nameOf(m.uid, m.name) + ": " + m.text));
      if (extraLine) recent.push(myName() + ": " + extraLine);
      const histTxt = recent.length ? recent.join("\n") : "(بداية النقاش — بعد ما انكتب شي)";
      const roomLabel = c.name || "مجموعة دراسة تمريض";
      const task = mode === "ask"
        ? "اطرح سؤال تمريض واحد ممتع وعملي (أو حالة سريرية قصيرة سطرين) مناسب لموضوع النقاش أو لمواد التمريض (قلب، أعصاب، أدوية، إنعاش، دم، وقائية) ليتناقشوا عليه الطلاب سوا ويجاوبوا." 
        : mode === "eval"
          ? "اقرأ أجوبة الطلاب فوق بأسمائهم، قلّهم مين أصاب ومين ناقصه نقطة، صحّح أي غلط بلطف، واختم بتلميح أو سؤال متابعة قصير."
          : "تدخّل بنقاش الطلاب بأسمائهم: علّق على كلامهم، ثبّت المعلومة الصح، صحّح أي غلط، وجاوب على سؤالهم بوضوح.";
      const prompt = "إنت الأستاذ عثمان (مدرّس تمريض LT بلبنان) موجود لايف بقلب مجموعة نقاش طلاب اسمها «" + roomLabel + "».\n" +
        task + "\n" +
        "مهم جداً: ردّك لازم يكون بالعربي اللبناني الدافئ مع المصطلحات الفرنسية، بلا نجوم (**)، ومختصر جداً (أقصى حد 420 حرف) ليطلع مرتّب بالشات.\n\n" +
        "آخر رسائل المجموعة:\n" + histTxt;
      const r = await fetch(OSMAN_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", text: prompt }], context: window.Osman && window.Osman.persona ? window.Osman.persona() : "" })
      });
      if (!r.ok) throw new Error("http " + r.status);
      const j = await r.json();
      let reply = j && j.text ? String(j.text).replace(/\*\*?/g, "").trim() : "";
      if (!reply) throw new Error("empty");
      const maxBody = 492 - OSMAN_PFX.length - 1;
      if (reply.length > maxBody) reply = reply.slice(0, maxBody - 1).trim() + "…";
      await postMsg(OSMAN_PFX + "\n" + reply);
      if (msgEl) msgEl.textContent = "";
    } catch (err) {
      console.warn("nursin: osman group", err);
      if (msgEl) msgEl.textContent = "⚠️ ما قدرنا نجيب ردّ عثمان هلق، جرّب بعد ثانية.";
    } finally {
      osmanBusy = false;
      if (bar) bar.querySelectorAll("button").forEach(b => { b.disabled = false; });
    }
  }
  const cosBar = $("cosbar");
  if (cosBar) cosBar.addEventListener("click", e => {
    const b = e.target.closest("[data-cos]"); if (!b) return;
    askOsman(b.getAttribute("data-cos"));
  });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const text = t.value.trim().slice(0, 500); if (!text) return;
    t.value = ""; $("cmsg").textContent = "";
    try {
      await postMsg(text);
      if (/@\s*عثمان|يا\s*عثمان|@osman/i.test(text)) askOsman("reply", text);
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
  el.innerHTML = '<div class="qcard"><h2>➕ مجموعة جديدة</h2><p><input id="gname" class="finp" maxlength="40" placeholder="اسم المجموعة (مثلاً: دراسة القلب)"></p>' +
    '<p class="small">زيد أصحابك (لغاية ' + (MAXM - 1) + "):</p><div id=\"gpick\">⏳ …</div>" +
    '<p class="fbtns"><button class="btn pri" id="gmake" type="button">اعمل المجموعة</button> <a class="btn" href="chat.html">رجوع</a></p><p class="small" id="gmsg" aria-live="polite"></p></div>';
  const list = await friends(); $("gpick").innerHTML = pickHtml(list, []);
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
  const { doc, getDoc } = API.fs, me = API.user.uid;
  el.innerHTML = "<p>⏳ …</p>";
  let cls;
  try {
    const s = await getDoc(doc(API.db, "classes", classId)); if (!s.exists()) throw { code: "gone" }; cls = s.data();
    const m = await getDoc(doc(API.db, "classes", classId, "members", me)); if (!m.exists()) throw { code: "gone" };
  } catch (e) { el.innerHTML = '<div class="qcard"><p>🏫 لازم تكون بالصف تا تفوت على مجموعتو.</p><p><a class="btn" href="classes.html">🏫 صفوفي</a></p></div>'; return; }
  try { await classJoin(API, classId, cls.name); }
  catch (e) {
    if (e && e.code !== "permission-denied") console.warn("nursin: class chat", e && e.code);
    el.innerHTML = '<div class="qcard"><p class="fbig">💬 مجموعة الصف عم تتجهّز…</p><p>ناطرين تحديث صغير بإعدادات الموقع. رجاع بعد شوي 🙏</p><p><a class="btn" href="classes.html?c=' + encodeURIComponent(classId) + '">← الصف</a></p></div>';
    return;
  }
  history.replaceState(null, "", "chat.html?c=" + encodeURIComponent(classChatId(classId)));
  openRoom(classChatId(classId));
}
