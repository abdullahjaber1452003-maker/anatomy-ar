/* nursin ⚡ small performance helpers (loaded deferred on every page).
   1. images: decode off the main thread, and lazy-load anything under the fold
      (the site renders many images from JS, so this re-runs for a few seconds).
   2. prefetch: when someone hovers/touches a link to another page, quietly
      preload that page so the tap feels instant. Off for save-data users.
   Nothing here changes layout or content. */
(function (w, d) {
  var save = !!(navigator.connection && navigator.connection.saveData);
  var idle = w.requestIdleCallback || function (f) { return setTimeout(f, 250); };

  function tune() {
    var imgs = d.images || [], vh = w.innerHeight || 700, i, im, top;
    for (i = 0; i < imgs.length; i++) {
      im = imgs[i];
      if (!im.getAttribute("decoding")) im.setAttribute("decoding", "async");
      if (im.getAttribute("loading")) continue;
      try { top = im.getBoundingClientRect().top; } catch (x) { continue; }
      if (top > vh * 1.25) im.setAttribute("loading", "lazy");
    }
  }

  function start() { idle(tune); [1200, 3200, 7000].forEach(function (t) { setTimeout(function () { idle(tune); }, t); }); }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start);
  else start();

  if (save || !("requestIdleCallback" in w)) return;

  var seen = {};
  function prefetch(href) {
    try {
      var u = new URL(href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      if (!/\.html$/.test(u.pathname)) return;
      var k = u.pathname + u.search;
      if (seen[k]) return;
      seen[k] = 1;
      var l = d.createElement("link");
      l.rel = "prefetch"; l.href = k; l.as = "document";
      d.head.appendChild(l);
    } catch (x) {}
  }
  function intent(e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (a) prefetch(a.getAttribute("href"));
  }
  d.addEventListener("pointerover", intent, { passive: true });
  d.addEventListener("touchstart", intent, { passive: true });
})(window, document);
