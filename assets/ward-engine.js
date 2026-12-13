/* 🏥 محرك محطة التمريض الذكية — assets/ward-engine.js
   Strict ES5 100% (iOS 12+ safe: var & function only).
   Retina HTML5 Canvas + requestAnimationFrame + Interactive Clinical Drawer + Study Control Sidebar. */
(function (w, d) {
  "use strict";
  if (w.NursinWardEngine) return;

  var WD = null;
  var canvas = null, ctx = null;
  var cw = 800, ch = 560, dpr = 1;
  var animId = 0, lastTs = 0, tick = 0;
  var actors = [];
  var activeActorId = "";
  var L4 = "abcd";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function initActors() {
    actors = [];
    var i, s, wp;
    for (i = 0; i < WD.STAFF.length; i++) {
      s = WD.STAFF[i];
      wp = s.waypoints[0];
      actors.push({
        id: s.id,
        kind: "teacher",
        data: s,
        x: wp.x,
        y: wp.y,
        wpIdx: 0,
        pauseUntil: 0,
        dir: 1,
        walkPhase: i * 1.4,
        moving: true,
        bubble: s.lines[0],
        bubbleUntil: Date.now() + 5500 + i * 1800
      });
    }
    var wrongs = WD.getWeeklyWrongs();
    for (i = 0; i < WD.INTERNS.length; i++) {
      s = WD.INTERNS[i];
      wp = s.waypoints[0];
      var dynLine = s.lines[0];
      if (i === 0 && wrongs.length && wrongs[0].examTitle) {
        dynLine = "انتبه! عندك خطأ في: " + String(wrongs[0].examTitle).slice(0, 26);
      }
      actors.push({
        id: s.id,
        kind: "intern",
        data: s,
        x: wp.x,
        y: wp.y,
        wpIdx: 0,
        pauseUntil: Date.now() + i * 700,
        dir: -1,
        walkPhase: i * 0.9,
        moving: true,
        bubble: dynLine,
        bubbleUntil: Date.now() + 4500 + i * 1300
      });
    }
  }

  function resizeCanvas() {
    if (!canvas) return;
    var box = canvas.parentElement;
    var rect = box ? box.getBoundingClientRect() : canvas.getBoundingClientRect();
    cw = Math.max(320, Math.round(rect.width || 800));
    ch = w.innerWidth <= 520 ? 380 : (w.innerWidth <= 980 ? 440 : 560);
    dpr = Math.min(2, w.devicePixelRatio || 1);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.height = ch + "px";
    ctx = canvas.getContext("2d");
  }

  function rr(c, x, y, width, height, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + width - r, y);
    c.quadraticCurveTo(x + width, y, x + width, y + r);
    c.lineTo(x + width, y + height - r);
    c.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    c.lineTo(x + r, y + height);
    c.quadraticCurveTo(x, y + height, x, y + height - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function drawGridAndPaths() {
    ctx.fillStyle = "#031013";
    ctx.fillRect(0, 0, cw, ch);

    ctx.strokeStyle = "rgba(45,212,191,0.06)";
    ctx.lineWidth = 1;
    var step = 32, gx, gy;
    for (gx = 0; gx < cw; gx += step) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, ch); ctx.stroke();
    }
    for (gy = 0; gy < ch; gy += step) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(cw, gy); ctx.stroke();
    }

    // Glowing corridors connecting the 5 zones
    ctx.save();
    ctx.strokeStyle = "rgba(45,212,191,0.22)";
    ctx.lineWidth = Math.max(10, cw * 0.018);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cw * 0.25, ch * 0.46);
    ctx.lineTo(cw * 0.75, ch * 0.46);
    ctx.moveTo(cw * 0.50, ch * 0.25);
    ctx.lineTo(cw * 0.50, ch * 0.72);
    ctx.moveTo(cw * 0.18, ch * 0.46);
    ctx.lineTo(cw * 0.18, ch * 0.58);
    ctx.moveTo(cw * 0.82, ch * 0.46);
    ctx.lineTo(cw * 0.82, ch * 0.58);
    ctx.stroke();

    // Animated pulse dots along corridors
    var p = (tick * 0.015) % 1;
    ctx.fillStyle = "rgba(94,234,212,0.75)";
    ctx.beginPath();
    ctx.arc(cw * (0.25 + 0.5 * p), ch * 0.46, 3.5, 0, Math.PI * 2);
    ctx.arc(cw * 0.50, ch * (0.25 + 0.47 * p), 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawZones() {
    var i, z, zx, zy, zw, zh;
    for (i = 0; i < WD.ZONES.length; i++) {
      z = WD.ZONES[i];
      zx = z.x * cw;
      zy = z.y * ch;
      zw = z.w * cw;
      zh = z.h * ch;

      rr(ctx, zx, zy, zw, zh, 14);
      ctx.fillStyle = z.bg;
      ctx.fill();
      ctx.strokeStyle = z.col;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Zone header label
      ctx.fillStyle = "#ecfeff";
      ctx.font = "800 " + (cw < 520 ? "11px" : "13px") + " Cairo, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(z.name, zx + zw - 12, zy + 20);
      ctx.fillStyle = "rgba(153,213,207,0.8)";
      ctx.font = "600 " + (cw < 520 ? "9.5px" : "11px") + " Cairo, sans-serif";
      ctx.fillText(z.sub, zx + zw - 12, zy + 36);
    }

    // Props inside Pharmacy, Desk, LT Hall
    ctx.fillStyle = "rgba(16,185,129,0.22)";
    rr(ctx, cw * 0.07, ch * 0.72, cw * 0.14, ch * 0.08, 6);
    ctx.fill();
    ctx.fillStyle = "rgba(45,212,191,0.20)";
    rr(ctx, cw * 0.42, ch * 0.72, cw * 0.16, ch * 0.09, 8);
    ctx.fill();
    ctx.fillStyle = "rgba(56,189,248,0.20)";
    rr(ctx, cw * 0.73, ch * 0.72, cw * 0.18, ch * 0.09, 8);
    ctx.fill();
  }

  function drawBeds() {
    var i, b, bx, by, bw, bh, pulse;
    bw = Math.max(76, cw * 0.13);
    bh = Math.max(46, ch * 0.105);
    pulse = Math.sin(tick * 0.12) > 0;

    for (i = 0; i < WD.BEDS.length; i++) {
      b = WD.BEDS[i];
      bx = b.x * cw - bw / 2;
      by = b.y * ch - bh / 2;

      rr(ctx, bx, by, bw, bh, 10);
      ctx.fillStyle = "rgba(15,23,42,0.85)";
      ctx.fill();
      ctx.strokeStyle = b.vitals.crit ? (pulse ? "#f43f5e" : "rgba(244,63,94,0.4)") : "#10b981";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Patient pillow & blanket
      rr(ctx, bx + 6, by + 10, bw * 0.24, bh - 20, 4);
      ctx.fillStyle = "#cbd5e1";
      ctx.fill();
      rr(ctx, bx + bw * 0.30, by + 10, bw * 0.62, bh - 20, 5);
      ctx.fillStyle = b.vitals.crit ? "rgba(244,63,94,0.35)" : "rgba(13,148,136,0.45)";
      ctx.fill();

      // Blinking ECG monitor dot + HR text
      ctx.beginPath();
      ctx.arc(bx + bw - 10, by + 10, 4, 0, Math.PI * 2);
      ctx.fillStyle = b.vitals.crit ? (pulse ? "#fb7185" : "#881337") : "#34d399";
      ctx.fill();

      ctx.fillStyle = "#ecfeff";
      ctx.font = "700 " + (cw < 520 ? "9.5px" : "10.5px") + " Cairo, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🛏️ " + b.vitals.HR + " bpm · " + b.vitals.SpO2, bx + bw / 2, by + bh + 13);
    }
  }

  function drawSprite(a) {
    var x = a.x * cw;
    var y = a.y * ch;
    var isTeacher = a.kind === "teacher";
    var legSwing = a.moving ? Math.sin(a.walkPhase) * 4.5 : 0;
    var bob = a.moving ? Math.abs(Math.sin(a.walkPhase)) * -2.2 : Math.sin(tick * 0.08 + x) * 1.2;
    var y0 = y + bob;

    // Soft drop shadow
    ctx.beginPath();
    ctx.ellipse(x, y + 18, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.fill();

    // Legs
    ctx.strokeStyle = isTeacher ? "#1e293b" : "#0369a1";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 4, y0 + 8);
    ctx.lineTo(x - 4 - legSwing, y + 17);
    ctx.moveTo(x + 4, y0 + 8);
    ctx.lineTo(x + 4 + legSwing, y + 17);
    ctx.stroke();

    // Torso (White Coat for Teachers, Blue Scrubs for Interns)
    rr(ctx, x - 9, y0 - 6, 18, 16, 5);
    ctx.fillStyle = isTeacher ? "#f8fafc" : a.data.scrub;
    ctx.fill();
    ctx.strokeStyle = isTeacher ? a.data.accent : "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Stethoscope for teachers
    if (isTeacher) {
      ctx.beginPath();
      ctx.arc(x, y0 - 4, 5.5, 0.15, Math.PI - 0.15);
      ctx.strokeStyle = a.data.accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Head
    ctx.beginPath();
    ctx.arc(x, y0 - 13, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fde68a";
    ctx.fill();
    ctx.strokeStyle = isTeacher ? a.data.accent : "#0284c7";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Name tag
    ctx.fillStyle = isTeacher ? "#ecfeff" : "#bae6fd";
    ctx.font = (isTeacher ? "800 " : "700 ") + (cw < 520 ? "10px" : "11px") + " Cairo, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(a.data.name, x, y + 30);

    // Speech Bubble
    if (a.bubble && Date.now() < a.bubbleUntil) {
      drawBubble(x, y0 - 26, a.bubble, isTeacher ? a.data.accent : "#0ea5e9");
    }
  }

  function drawBubble(x, y, text, borderCol) {
    ctx.save();
    ctx.font = "700 " + (cw < 520 ? "10px" : "11px") + " Cairo, sans-serif";
    var msg = String(text).slice(0, 42) + (String(text).length > 42 ? "…" : "");
    var padX = 9;
    var tw = Math.min(220, ctx.measureText(msg).width + padX * 2);
    var bx = Math.max(8, Math.min(cw - tw - 8, x - tw / 2));
    var by = Math.max(8, y - 28);
    rr(ctx, bx, by, tw, 24, 9);
    ctx.fillStyle = "rgba(4,19,22,0.94)";
    ctx.fill();
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "#ecfeff";
    ctx.textAlign = "center";
    ctx.fillText(msg, bx + tw / 2, by + 15.5);
    ctx.restore();
  }

  function updateActors(dt) {
    var now = Date.now(), i, a, target, dx, dy, dist, speed;
    for (i = 0; i < actors.length; i++) {
      a = actors[i];
      if (activeActorId === a.id) {
        a.moving = false;
        continue;
      }
      if (now < a.pauseUntil) {
        a.moving = false;
        continue;
      }
      target = a.data.waypoints[a.wpIdx];
      dx = target.x - a.x;
      dy = target.y - a.y;
      dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 0.012) {
        a.wpIdx = (a.wpIdx + 1) % a.data.waypoints.length;
        a.pauseUntil = now + 2200 + Math.random() * 2200;
        a.moving = false;
        var lines = a.data.lines;
        a.bubble = lines[Math.floor(Math.random() * lines.length)];
        a.bubbleUntil = now + 4600;
      } else {
        speed = (a.kind === "teacher" ? 0.045 : 0.055) * dt;
        a.x += (dx / dist) * Math.min(dist, speed);
        a.y += (dy / dist) * Math.min(dist, speed);
        a.dir = dx >= 0 ? 1 : -1;
        a.walkPhase += dt * 9;
        a.moving = true;
      }
    }
  }

  function frame(ts) {
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    tick++;
    if (ctx) {
      ctx.save();
      ctx.scale(dpr, dpr);
      updateActors(dt);
      drawGridAndPaths();
      drawZones();
      drawBeds();
      for (var i = 0; i < actors.length; i++) drawSprite(actors[i]);
      ctx.restore();
    }
    animId = w.requestAnimationFrame(frame);
  }

  /* ---- Interactive Drawer ---- */
  function openDrawer(title, sub, av, htmlBody) {
    var bd = d.getElementById("ward-drawer-bd");
    if (!bd) return;
    d.getElementById("ward-dr-title").textContent = title;
    d.getElementById("ward-dr-sub").textContent = sub || "";
    var avEl = d.getElementById("ward-dr-av");
    if (av) { avEl.src = av; avEl.hidden = false; } else { avEl.hidden = true; }
    d.getElementById("ward-dr-body").innerHTML = htmlBody;
    bd.hidden = false;
  }
  function closeDrawer() {
    activeActorId = "";
    var bd = d.getElementById("ward-drawer-bd");
    if (bd) bd.hidden = true;
  }

  function openBedCase(bed) {
    var v = bed.vitals;
    var html =
      '<div class="ward-vitals-bar">' +
        '<div class="ward-vital' + (v.crit ? " crit" : "") + '"><small>BP</small><b>' + esc(v.BP) + '</b></div>' +
        '<div class="ward-vital' + (v.crit ? " crit" : "") + '"><small>HR</small><b>' + esc(v.HR) + '</b></div>' +
        '<div class="ward-vital' + (v.crit ? " crit" : "") + '"><small>SpO₂</small><b>' + esc(v.SpO2) + '</b></div>' +
        '<div class="ward-vital"><small>RR</small><b>' + esc(v.RR) + '</b></div>' +
      '</div>' +
      '<p style="margin:0 0 6px;font-weight:900;color:#2dd4bf">' + esc(bed.patient) + ' — ' + esc(bed.dx) + '</p>' +
      '<p style="margin:0 0 12px;font-size:14px;font-weight:700;line-height:1.6">' + esc(bed.caseQ) + '</p>' +
      '<div id="wbed-opts">' +
        bed.options.map(function (o, i) {
          return '<button type="button" class="ward-opt" data-wbo="' + i + '"><span style="font-weight:900">' + L4.charAt(i) + '.</span><span>' + esc(o) + '</span></button>';
        }).join("") +
      '</div>' +
      '<div id="wbed-fb"></div>';
    openDrawer(bed.label, "حالة سريرية تفاعلية", "assets/avatars/a01.webp", html);
    var box = d.getElementById("wbed-opts");
    box.onclick = function (e) {
      var b = e.target.closest && e.target.closest("[data-wbo]");
      if (!b || b.disabled) return;
      var pick = +b.getAttribute("data-wbo");
      var btns = box.querySelectorAll("[data-wbo]");
      for (var i = 0; i < btns.length; i++) {
        btns[i].disabled = true;
        if (i === bed.ans) btns[i].classList.add("ok");
        else if (i === pick) btns[i].classList.add("bad");
      }
      var good = pick === bed.ans;
      WD.recordAnswer(good, bed.zone);
      d.getElementById("wbed-fb").innerHTML =
        '<div class="ward-exp">' + (good ? "✅ <b>تصرّف سريري سليم!</b> " : "❌ <b>انتبه:</b> ") + esc(bed.explain) + '</div>';
      renderSidebar();
    };
  }

  function openDrillModal(title, pool) {
    if (!pool || !pool.length) {
      openDrawer(title, "لا توجد أسئلة", "", "<p>لا توجد أسئلة متاحة حالياً.</p>");
      return;
    }
    var idx = 0, sc = 0;
    function drawQ() {
      if (idx >= pool.length) {
        var pct = Math.round((sc / pool.length) * 100);
        var mem = WD.loadMemory();
        mem.tenMinDone = (mem.tenMinDone | 0) + 1;
        WD.saveMemory(mem);
        renderSidebar();
        openDrawer(title, "النتيجة النهائية", "assets/avatars/a04.webp",
          '<div style="text-align:center;padding:18px 0">' +
            '<p style="font-size:30px;margin:0 0 8px">' + (pct >= 75 ? "🏆" : "💪") + ' <b>' + sc + ' / ' + pool.length + ' (' + pct + '٪)</b></p>' +
            '<p style="color:#99d5cf;font-size:13.5px">تم تحديث مؤشرات الجاهزية والذاكرة في محطة التمريض.</p>' +
            '<button type="button" class="ward-btn pri" id="wdr-close" style="margin-top:12px">إغلاق</button>' +
          '</div>');
        var cb = d.getElementById("wdr-close");
        if (cb) cb.onclick = closeDrawer;
        return;
      }
      var q = pool[idx];
      var aa = Array.isArray(q.a) ? q.a[0] : q.a;
      var html =
        '<p style="font-size:12px;color:#2dd4bf;font-weight:800;margin:0 0 6px">' + esc(q.examTitle || "مراجعة") + ' · سؤال ' + (idx + 1) + ' من ' + pool.length + '</p>' +
        '<p style="font-size:14.5px;font-weight:800;line-height:1.55;margin:0 0 12px">' + esc(q.q) + '</p>' +
        '<div id="wdr-opts">' +
          (q.o || []).map(function (o, oi) {
            return '<button type="button" class="ward-opt" data-wdro="' + oi + '"><span style="font-weight:900">' + L4.charAt(oi) + '.</span><span>' + esc(o) + '</span></button>';
          }).join("") +
        '</div>' +
        '<div id="wdr-fb"></div>';
      openDrawer(title, "تدريب مركّز", "assets/avatars/a04.webp", html);
      var box = d.getElementById("wdr-opts");
      box.onclick = function (e) {
        var b = e.target.closest && e.target.closest("[data-wdro]");
        if (!b || b.disabled) return;
        var pk = +b.getAttribute("data-wdro");
        var btns = box.querySelectorAll("[data-wdro]");
        for (var i = 0; i < btns.length; i++) {
          btns[i].disabled = true;
          if (i === aa) btns[i].classList.add("ok");
          else if (i === pk) btns[i].classList.add("bad");
        }
        var ok = pk === aa;
        if (ok) sc++;
        WD.recordAnswer(ok, q.examTitle);
        renderSidebar();
        d.getElementById("wdr-fb").innerHTML =
          '<div class="ward-exp">' + (ok ? "✅ <b>صح!</b> " : "❌ <b>توضيح:</b> ") + esc(q.x || "") + '</div>' +
          '<button type="button" class="ward-btn pri" id="wdr-nx" style="margin-top:10px">' + (idx + 1 < pool.length ? "السؤال التالي ←" : "عرض النتيجة 🏁") + '</button>';
        d.getElementById("wdr-nx").onclick = function () { idx++; drawQ(); };
      };
    }
    drawQ();
  }

  function openActor(actor) {
    activeActorId = actor.id;
    if (actor.kind === "teacher") {
      if (w.NursinTrioChat && w.NursinTrioChat.openModal) {
        var tp = (w.NursinTrioChat.TOPICS && w.NursinTrioChat.TOPICS[actor.id === "evy" ? 1 : actor.id === "issam" ? 2 : 0]) || null;
        w.NursinTrioChat.openModal(actor.id, tp);
        activeActorId = "";
        return;
      }
      openDrawer(actor.data.name, actor.data.role, actor.data.av,
        '<p style="line-height:1.7">' + esc(actor.bubble) + '</p>');
    } else {
      openDrawer(actor.data.name, actor.data.role, "",
        '<div class="ward-exp">💬 <b>ملاحظة الزميل:</b><br>' + esc(actor.bubble) + '</div>' +
        '<p style="margin-top:12px;font-size:13px;color:#99d5cf">تتحرّك شخصيات المتدربين في الجناح لتذكيرك بأهم فخاخ الدورات الرسمية.</p>');
    }
  }

  function handleCanvasClick(ev) {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var px = (ev.clientX - rect.left) / rect.width;
    var py = (ev.clientY - rect.top) / rect.height;
    var i, d2, best = null, bestD = 0.08;

    for (i = 0; i < actors.length; i++) {
      d2 = Math.hypot(actors[i].x - px, actors[i].y - py);
      if (d2 < bestD) { bestD = d2; best = { type: "actor", item: actors[i] }; }
    }
    for (i = 0; i < WD.BEDS.length; i++) {
      d2 = Math.hypot(WD.BEDS[i].x - px, WD.BEDS[i].y - py);
      if (d2 < 0.095) { best = { type: "bed", item: WD.BEDS[i] }; break; }
    }
    if (!best) return;
    if (best.type === "bed") openBedCase(best.item);
    else openActor(best.item);
  }

  function renderSidebar() {
    var kpis = WD.computeKPIs();
    var r = 34, c = 2 * Math.PI * r, off = c - (kpis.readiness / 100) * c;
    var kpiHost = d.getElementById("ward-kpi-host");
    if (kpiHost) {
      kpiHost.innerHTML =
        '<div class="ward-kpi-row">' +
          '<div class="ward-gauge">' +
            '<svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="' + r + '" fill="none" stroke="rgba(45,212,191,0.16)" stroke-width="7"/>' +
            '<circle cx="42" cy="42" r="' + r + '" fill="none" stroke="#10b981" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>' +
            '<div class="ward-gauge-val"><span>' + kpis.readiness + '%</span><small>جاهزية LT</small></div>' +
          '</div>' +
          '<div class="ward-kpi-stats">' +
            '<div class="ward-stat"><b>' + kpis.corrected + '</b><small>مهام مصحّحة</small></div>' +
            '<div class="ward-stat"><b>' + kpis.accuracy + '%</b><small>نسبة الدقة</small></div>' +
            '<div class="ward-stat"><b>🔥 ' + kpis.streak + '</b><small>أيام الجناح</small></div>' +
            '<div class="ward-stat"><b>' + kpis.wrongCount + '</b><small>أخطاء مسجّلة</small></div>' +
          '</div>' +
        '</div>';
    }

    var weakHost = d.getElementById("ward-brief-host");
    if (weakHost) {
      var weaks = WD.getWeakSummary();
      weakHost.innerHTML =
        '<ul class="ward-weak-list">' +
          weaks.map(function (w0) {
            return '<li><b>' + esc(w0.name) + '</b><span>' + (w0.count ? w0.count + " أخطاء" : "أولوية LT") + '</span></li>';
          }).join("") +
        '</ul>' +
        '<button type="button" class="ward-btn pri" id="ward-10min-btn">⚡ ابدأ خطة الـ 10 دقائق</button>';
      var b10 = d.getElementById("ward-10min-btn");
      if (b10) b10.onclick = function () {
        openDrillModal("⚡ خطة الـ 10 دقائق (من أخطائك)", WD.getQuickMistakePool(6));
      };
    }

    var inbHost = d.getElementById("ward-inbox-host");
    if (inbHost) {
      var items = WD.getInboxItems();
      if (!items.length) {
        inbHost.innerHTML = '<p style="margin:0;font-size:13px;color:#6ee7b7">✅ ممتاز! أنجزت كل بطاقات صندوق الصبح.</p>';
      } else {
        inbHost.innerHTML = '<div class="ward-inbox-list">' + items.map(function (it) {
          return '<div class="ward-inb-item" data-inbid="' + esc(it.id) + '">' +
            '<span class="ward-inb-tag">' + esc(it.tag) + '</span>' +
            '<p class="ward-inb-q">' + esc(it.q.slice(0, 120)) + (it.q.length > 120 ? "…" : "") + '</p>' +
            '<div class="ward-inb-acts">' +
              '<button type="button" class="ward-btn sm pri" data-inbact="start">ابدأ المراجعة</button>' +
              '<button type="button" class="ward-btn sm" data-inbact="done">فهمتها</button>' +
              '<button type="button" class="ward-btn sm" data-inbact="later">أجّلها لبعدين</button>' +
            '</div>' +
          '</div>';
        }).join("") + '</div>';
        inbHost.onclick = function (e) {
          var btn = e.target.closest && e.target.closest("[data-inbact]");
          if (!btn) return;
          var card = btn.closest("[data-inbid]");
          var id = card ? card.getAttribute("data-inbid") : "";
          var act = btn.getAttribute("data-inbact");
          WD.setInboxDecision(id, act);
          if (act === "start") {
            var found = null;
            for (var i = 0; i < items.length; i++) if (items[i].id === id) { found = items[i]; break; }
            if (found) openDrillModal("📌 مراجعة بطاقة الصبح", [found]);
          }
          renderSidebar();
        };
      }
    }
  }

  function wireQuickButtons() {
    var qWrap = d.getElementById("ward-quick-entities");
    if (qWrap) {
      var h = "";
      WD.STAFF.forEach(function (s) {
        h += '<button type="button" class="ward-qent" data-qstaff="' + s.id + '">👨‍⚕️ ' + esc(s.name) + '</button>';
      });
      WD.BEDS.forEach(function (b) {
        h += '<button type="button" class="ward-qent bed" data-qbed="' + b.id + '">🛏️ ' + esc(b.label) + '</button>';
      });
      qWrap.innerHTML = h;
      qWrap.onclick = function (e) {
        var sb = e.target.closest && e.target.closest("[data-qstaff]");
        if (sb) {
          var id = sb.getAttribute("data-qstaff");
          for (var i = 0; i < actors.length; i++) if (actors[i].id === id) { openActor(actors[i]); break; }
          return;
        }
        var bb = e.target.closest && e.target.closest("[data-qbed]");
        if (bb) {
          var bid = bb.getAttribute("data-qbed");
          for (var j = 0; j < WD.BEDS.length; j++) if (WD.BEDS[j].id === bid) { openBedCase(WD.BEDS[j]); break; }
        }
      };
    }

    var cErr = d.getElementById("ward-coord-wrong");
    if (cErr) cErr.onclick = function () {
      openDrillModal("🎯 اختبرني من أخطائي", WD.getQuickMistakePool(5));
    };
    var cEr = d.getElementById("ward-coord-er");
    if (cEr) cEr.onclick = function () {
      var b = WD.BEDS[Math.floor(Math.random() * WD.BEDS.length)];
      openBedCase(b);
    };
    var cPh = d.getElementById("ward-coord-pharma");
    if (cPh) cPh.onclick = function () {
      openDrillModal("💊 أهم أدوية الامتحان", WD.PHARMA_ALERTS);
    };

    var xBtn = d.getElementById("ward-dr-x");
    if (xBtn) xBtn.onclick = closeDrawer;
    var drBd = d.getElementById("ward-drawer-bd");
    if (drBd) drBd.onclick = function (e) { if (e.target === drBd) closeDrawer(); };
  }

  function boot() {
    WD = w.NursinWardData;
    canvas = d.getElementById("ward-canvas");
    if (!WD || !canvas) return;
    initActors();
    resizeCanvas();
    w.addEventListener("resize", resizeCanvas);
    canvas.addEventListener("click", handleCanvasClick);
    wireQuickButtons();
    renderSidebar();
    d.addEventListener("nursin:weekly-update", renderSidebar);
    d.addEventListener("nursin:sync", renderSidebar);
    animId = w.requestAnimationFrame(frame);
  }

  w.NursinWardEngine = { boot: boot, openBedCase: openBedCase };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window, document);
