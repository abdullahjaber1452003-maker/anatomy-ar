/* 🌦️ Four Seasons & Atmospheric Ambient Engine (Abdullah, Dec 27 2026).
   Automatically adapts the website's atmospheric particle weather and mood depending on the current season:
   - Winter (Dec–Feb): Gentle falling snowflakes (❄️) & frosted ice tint.
   - Spring (Mar–May): Falling pink & white blossom petals (🌸, 🍃) & fresh breeze.
   - Summer (Jun–Aug): Golden sunbeams & floating light sparkles (☀️, ✨).
   - Autumn (Sep–Oct): Falling golden & amber autumn leaves (🍁, 🍂).
   Pure HTML5 Canvas + rAF, pointer-events none, respects reduced motion / save data. */
(function (w, d) {
  "use strict";
  try {
    var m = new Date().getMonth(); /* 0=Jan, 1=Feb, 2=Mar, 3=Apr, 4=May, 5=Jun, 6=Jul, 7=Aug, 8=Sep, 9=Oct, 10=Nov, 11=Dec */
    var season = "winter";
    if (m === 11 || m === 0 || m === 1) season = "winter";
    else if (m >= 2 && m <= 4) season = "spring";
    else if (m >= 5 && m <= 7) season = "summer";
    else season = "autumn";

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

    var W = 0, H = 0, particles = [];
    function spawn(anywhere) {
      var big = Math.random() < 0.16;
      var cfg = {
        winter: { glyphs: ["❄", "·"], col: "#b5e0ff", glyphCol: "#8ec9f7", minR: 1.2, maxR: 3.2, speed: 0.5, drift: 0.4 },
        spring: { glyphs: ["🌸", "🍃", "·"], col: "#fbcfe8", glyphCol: "#f472b6", minR: 1.5, maxR: 3.5, speed: 0.4, drift: 0.6 },
        summer: { glyphs: ["✨", "☀️", "·"], col: "#fef08a", glyphCol: "#facc15", minR: 1.0, maxR: 2.8, speed: 0.3, drift: 0.2 },
        autumn: { glyphs: ["🍁", "🍂", "·"], col: "#fed7aa", glyphCol: "#fb923c", minR: 1.6, maxR: 3.6, speed: 0.45, drift: 0.7 }
      }[season];

      var g = big ? cfg.glyphs[Math.floor(Math.random() * (cfg.glyphs.length - 1))] : null;
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : -16,
        r: big ? 0 : cfg.minR + Math.random() * (cfg.maxR - cfg.minR),
        glyph: g,
        glyphSize: big ? 13 + Math.random() * 8 : 0,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.03,
        s: cfg.speed * (0.5 + Math.random() * 1.1),
        drift: (Math.random() - 0.5) * cfg.drift,
        a: 0.55 + Math.random() * 0.4,
        ph: Math.random() * 6.28,
        col: cfg.col,
        glyphCol: cfg.glyphCol
      };
    }

    function size() {
      var dpr = Math.min(2, w.devicePixelRatio || 1);
      W = cv.clientWidth || w.innerWidth; H = cv.clientHeight || w.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(30, Math.min(80, Math.round(W * H / 14000)));
      particles = [];
      for (var i = 0; i < n; i++) particles.push(spawn(true));
    }

    function paint(advance, dt) {
      cx.clearRect(0, 0, W, H);
      var stopCol = "rgba(186, 230, 253, 0.35)";
      if (season === "spring") stopCol = "rgba(252, 231, 243, 0.35)";
      else if (season === "summer") stopCol = "rgba(254, 240, 138, 0.28)";
      else if (season === "autumn") stopCol = "rgba(254, 215, 170, 0.32)";

      var gr = cx.createLinearGradient(0, 0, 0, Math.min(200, H * 0.3));
      gr.addColorStop(0, stopCol);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      cx.fillStyle = gr; cx.fillRect(0, 0, W, Math.min(200, H * 0.3));

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (advance) {
          p.y += p.s * dt; p.ph += 0.02 * dt;
          p.x += (p.drift + Math.sin(p.ph) * 0.4) * dt; p.rot += p.vr * dt;
          if (p.y > H + 12 || p.x < -15 || p.x > W + 15) { particles[i] = spawn(false); continue; }
        }
        cx.globalAlpha = p.a;
        if (p.glyph) {
          cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
          cx.font = p.glyphSize + "px serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
          cx.fillStyle = p.glyphCol; cx.fillText(p.glyph, 0, 0); cx.restore();
        } else {
          cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.2832);
          cx.fillStyle = p.col; cx.fill();
        }
      }
    }

    var last = 0;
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
