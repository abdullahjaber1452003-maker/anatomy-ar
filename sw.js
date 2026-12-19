// 20261219a
// nursin service worker: 🔔 notifications (chat messages + 📢 news from admin.html) + ⚡ a light cache
// for the site's own static files. One rule: the page HTML always comes from the network, so a new
// deploy shows up on the next load; only CSS/JS/fonts/images/audio are served stale-while-revalidate.
// Bump VER below when the caching logic itself changes (assets carry their own ?v= so files update by URL).
// OFFLINE: the «الدراسة بلا إنترنت» pack a Pro subscriber downloads (assets/offline.js) - never trimmed,
// never deleted on updates; only used when the network fails.
const VER = "20261219a";
const STATIC = "nursin-static-" + VER;
const PAGES = "nursin-pages-" + VER;
const OFFLINE = "nursin-offline-v1";
const MAX_CACHE_BYTES = 6 * 1024 * 1024; // don't fill the phone with PDFs/audio

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("nursin-") && k !== STATIC && k !== PAGES && k !== OFFLINE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

const STATIC_RE = /\.(?:css|js|mjs|woff2?|ttf|otf|png|jpe?g|webp|avif|gif|svg|ico|mp3|m4a|ogg|wav)(?:\?|$)/i;

function put(cache, req, res) {
  try {
    const len = +(res.headers.get("content-length") || 0);
    if (len && len > MAX_CACHE_BYTES) return;
    cache.put(req, res).catch(() => {});
    trim(cache);
  } catch (x) {}
}

/* keep the cache bounded: ?v= changes make every deploy add new URLs, so drop the oldest
   entries once we go over the cap (keys() is in insertion order). */
async function trim(cache) {
  try {
    const keys = await cache.keys();
    if (keys.length <= 260) return;
    const drop = keys.length - 220;
    for (let i = 0; i < drop; i++) await cache.delete(keys[i]);
  } catch (x) {}
}

/* the Pro subscriber's downloaded pack (assets/offline.js): a last resort when the network fails */
async function offlineMatch(req) {
  try { const c = await caches.open(OFFLINE); return await c.match(req, { ignoreSearch: true }); } catch (x) { return null; }
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;

  let url;
  try { url = new URL(req.url); } catch (x) { return; }
  if (url.origin !== self.location.origin) return;      // Firebase, analytics, ads…
  if (url.pathname === "/sw.js") return;                // never cache the worker itself
  if (req.cache === "no-store" || req.headers.get("range")) return; // audio/video seeking

  const isHtml = req.mode === "navigate" || ((req.headers.get("accept") || "").indexOf("text/html") >= 0);

  if (isHtml) {
    // network-first: always the freshest page; the copy is only a fallback when offline
    e.respondWith((async () => {
      const cache = await caches.open(PAGES);
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) put(cache, req, fresh.clone());
        return fresh;
      } catch (x) {
        const hit = await cache.match(req, { ignoreSearch: true });
        return hit || (await offlineMatch(req)) || Response.error();
      }
    })());
    return;
  }

  // JSON (daily podcast, data files) is tiny and changes: network-first, cache only as fallback
  if (/\.json(?:\?|$)/i.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(STATIC);
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) put(cache, req, fresh.clone());
        return fresh;
      } catch (x) {
        return (await cache.match(req)) || (await offlineMatch(req)) || Response.error();
      }
    })());
    return;
  }

  if (!STATIC_RE.test(url.pathname)) return;

  // everything else (css/js/fonts/images/audio): instant from cache, refreshed in the background
  e.respondWith((async () => {
    const cache = await caches.open(STATIC);
    const hit = await cache.match(req);
    const net = fetch(req).then(res => {
      if (res && res.ok) put(cache, req, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || (await offlineMatch(req)) || Response.error();
  })());
});

self.addEventListener("push", e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (x) { m = { body: e.data ? e.data.text() : "" }; }
  const c = String(m.c || ""), u = m.url ? String(m.url) : "";       // u: a news broadcast's page on this site
  e.waitUntil(self.registration.showNotification(String(m.title || (u ? "📢 Nursin" : "💬 رسالة جديدة")).slice(0, 80), {
    body: String(m.body || "").slice(0, 200), icon: "/assets/icon-192.png", badge: "/assets/badge-96.png",
    tag: u ? String(m.tag || "news").slice(0, 60) : "chat-" + c, renotify: true, dir: "rtl", lang: "ar", data: u ? { u } : { c }
  }));
});

let brkT = 0, brkDone = null;
self.addEventListener("message", e => {
  const m = e.data;
  if (!m || typeof m !== "object") return;
  /* 📞 the nurse's voice for assets/call.js: fetch the Arabic TTS here (a service-worker request has no
     Referer, which the voice service requires), then hand the audio bytes back to the page that asked. */
  if (m.type === "nursin-tts" && m.id != null && m.text) {
    const src = e.source;
    e.waitUntil(fetch("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=" + encodeURIComponent(String(m.text).slice(0, 190)))
      .then(r => { if (!r.ok) throw new Error("http " + r.status); return r.arrayBuffer(); })
      .then(buf => { try { if (src && src.postMessage) src.postMessage({ type: "nursin-tts", id: m.id, buf }, [buf]); } catch (x) {} })
      .catch(() => { try { if (src && src.postMessage) src.postMessage({ type: "nursin-tts", id: m.id, fail: 1 }); } catch (x) {} }));
    return;
  }
  if (m.type === "nursin-break-cancel") {
    clearTimeout(brkT); brkT = 0;
    if (brkDone) { brkDone(); brkDone = null; }
    e.waitUntil(self.registration.getNotifications({ tag: "nursin-break" }).then(ns => ns.forEach(n => n.close())).catch(() => {}));
    return;
  }
  if (m.type === "nursin-break" && m.end) {
    clearTimeout(brkT);
    if (brkDone) { brkDone(); brkDone = null; }
    const ms = Math.max(1000, Math.min(10 * 60e3, (+m.end || 0) - Date.now()));
    e.waitUntil(new Promise(res => {
      brkDone = res;
      brkT = setTimeout(() => {
        brkT = 0; brkDone = null;
        self.registration.showNotification(String(m.title || "👨‍🏫 عثمان: تعا لهون وليه! 👀"), {
          body: String(m.body || "كمّل الخطوة الجاية بمسار اليوم على nursin"),
          icon: "/assets/icon-192.png", badge: "/assets/badge-96.png",
          tag: "nursin-break", renotify: true, dir: "rtl", lang: "ar", data: { u: "/#path" }
        }).catch(() => {}).finally(res);
      }, ms);
    }));
  }
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const dt = e.notification.data || {}, c = dt.c;
  let url = new URL(c ? "/chat.html?c=" + encodeURIComponent(c) : "/chat.html", self.location.origin).href;
  if (dt.u) { const n = new URL(dt.u, self.location.origin); url = n.origin === self.location.origin ? n.href : self.location.origin + "/"; }
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const same = all.find(w => w.url === url);
    if (same) return same.focus();
    const any = all.find(w => new URL(w.url).origin === self.location.origin);
    if (any && "navigate" in any) { try { await any.navigate(url); return any.focus(); } catch (x) {} }
    return self.clients.openWindow(url);
  })());
});
