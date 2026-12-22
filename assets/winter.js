/* ❄️ Winter snow on the home page (Dec-Feb only).
   A light canvas layer: icy flakes drifting down with a soft frosted tint at the top of the page.
   Pointer-events none, one rAF loop only; with «reduce motion» (or data saver) it draws one still
   snowy frame instead of animating, so the winter touch is always visible but never moves. */
(function (w, d) {
  "use strict";
  try {
    var m = new Date().getMonth(); /* 11 = December, 0 = January, 1 = February */
    if (m !== 11 && m !== 0 && m !== 1) return;
    var still = !!(w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var conn = w.navigator && w.navigator.connection;
    if (conn && conn.saveData) still = true;
    if (!d.body) return;
    var cv = d.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
    d.body.appendChild(cv);
    var cx = cv.getContext("2d");
    if (!cx) { cv.remove(); return; }
    var W = 0, H = 0, flakes = [];
    function spawn(anywhere) {
      var big = Math.random() < 0.14;
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : -12,
        r: big ? 0 : 1.4 + Math.random() * 2.2,
        g: big ? 12 + Math.random() * 7 : 0,          /* a real ❄ glyph, some of them */
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.025,
        s: 0.4 + Math.random() * 1.05,
        drift: (Math.random() - 0.5) * 0.4,
        a: 0.62 + Math.random() * 0.33,
        ph: Math.random() * 6.28
      };
    }
    function size() {
      var dpr = Math.min(2, w.devicePixelRatio || 1);
      W = cv.clientWidth || w.innerWidth; H = cv.clientHeight || w.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(36, Math.min(90, Math.round(W * H / 13000)));
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push(spawn(true));
    }
    var last = 0;
    function paint(advance, dt) {
      cx.clearRect(0, 0, W, H);
      /* soft frosty sky at the very top, so the flakes read on the light page too */
      var gr = cx.createLinearGradient(0, 0, 0, Math.min(220, H * 0.35));
      gr.addColorStop(0, "rgba(186, 230, 253, 0.38)");
      gr.addColorStop(1, "rgba(186, 230, 253, 0)");
      cx.fillStyle = gr; cx.fillRect(0, 0, W, Math.min(220, H * 0.35));
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if (advance) {
          f.y += f.s * dt; f.ph += 0.02 * dt;
          f.x += (f.drift + Math.sin(f.ph) * 0.3) * dt; f.rot += f.vr * dt;
          if (f.y > H + 10 || f.x < -10 || f.x > W + 10) { flakes[i] = spawn(false); continue; }
        }
        cx.globalAlpha = f.a;
        if (f.g) {
          cx.save(); cx.translate(f.x, f.y); cx.rotate(f.rot);
          cx.font = f.g + "px serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
          cx.fillStyle = "#8ec9f7"; cx.fillText("❄", 0, 0); cx.restore();
        } else {
          cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.2832);
          cx.fillStyle = "#b5e0ff"; cx.fill();
        }
      }
    }
    function tick(t) {
      if (!last) last = t;
      var dt = Math.min(64, t - last) / 16.67; last = t;
      paint(true, dt);
      w.requestAnimationFrame(tick);
    }
    function reset() { size(); paint(!still, 1); }
    reset();
    w.addEventListener("resize", reset);
    if (!still) w.requestAnimationFrame(tick);
  } catch (e) {}
})(window, document);
