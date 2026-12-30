/* 🏥 محرك محطة التمريض الذكية — assets/ward-engine.js
   Strict ES5 100% (iOS 12+ safe: var & function only, no let/const/arrow/template/find/includes).
   Retina Canvas + Shift Command + Pending Approvals (!) + Bed EHR/SBAR + Activity Log + Celebration + AI Worker. */
(function (w, d) {
  "use strict";
  if (w.NursinWardEngine) return;

  var WORKER_URL = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/";
  var WD = null;
  var canvas = null, ctx = null;
  var cw = 800, ch = 520, dpr = 1;
  var animId = 0, lastTs = 0, tick = 0;
  var actors = [];
  var confetti = [];
  var activeActorId = "";
  var reportFilter = "all";
  var L4 = "abcd";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function findReportFor(staffId) {
    var sh = WD.getShiftByDay();
    var i;
    for (i = 0; i < sh.reports.length; i++) {
      if (sh.reports[i].staffId === staffId) return sh.reports[i];
    }
    return null;
  }

  function hasPendingApproval(staffId) {
    var apps = WD.getPendingApprovals(), i;
    for (i = 0; i < apps.length; i++) {
      if (apps[i].staffId === staffId) return true;
    }
    return false;
  }

  function initConfetti() {
    confetti = [];
    var cols = ["#10b981", "#2dd4bf", "#f59e0b", "#38bdf8", "#fb7185"];
    for (var i = 0; i < 28; i++) {
      confetti.push({
        x: Math.random(),
        y: Math.random(),
        vy: 0.08 + Math.random() * 0.14,
        vx: (Math.random() - 0.5) * 0.04,
        r: 2.5 + Math.random() * 2.5,
        c: cols[i % cols.length]
      });
    }
  }

  function initActors() {
    actors = [];
    var i, s, wp, rep, lines;
    for (i = 0; i < WD.STAFF.length; i++) {
      s = WD.STAFF[i];
      wp = s.waypoints[0];
      rep = findReportFor(s.id);
      lines = rep ? [rep.status + ": " + rep.saw, rep.did] : s.lines;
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
        lines: lines,
        bubble: lines[0],
        bubbleUntil: Date.now() + 5500 + i * 1800
      });
    }
    for (i = 0; i < WD.INTERNS.length; i++) {
      s = WD.INTERNS[i];
      wp = s.waypoints[0];
      rep = findReportFor(s.id);
      lines = rep ? [rep.status + ": " + rep.saw, rep.did] : s.lines;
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
        lines: lines,
        bubble: lines[0],
        bubbleUntil: Date.now() + 4500 + i * 1300
      });
    }
    initConfetti();
  }

  function resizeCanvas() {
    if (!canvas) return;
    var box = canvas.parentElement;
    var rect = box ? box.getBoundingClientRect() : canvas.getBoundingClientRect();
    cw = Math.max(320, Math.round(rect.width || 800));
    ch = w.innerWidth <= 520 ? 360 : (w.innerWidth <= 980 ? 430 : 520);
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

      ctx.fillStyle = "#ecfeff";
      ctx.font = "800 " + (cw < 520 ? "11px" : "13px") + " Cairo, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(z.name, zx + zw - 12, zy + 20);
      ctx.fillStyle = "rgba(153,213,207,0.8)";
      ctx.font = "600 " + (cw < 520 ? "9.5px" : "11px") + " Cairo, sans-serif";
      ctx.fillText(z.sub, zx + zw - 12, zy + 36);
    }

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
    bh = Math.max(44, ch * 0.105);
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

      rr(ctx, bx + 6, by + 10, bw * 0.24, bh - 20, 4);
      ctx.fillStyle = "#cbd5e1";
      ctx.fill();
      rr(ctx, bx + bw * 0.30, by + 10, bw * 0.62, bh - 20, 5);
      ctx.fillStyle = b.vitals.crit ? "rgba(244,63,94,0.35)" : "rgba(13,148,136,0.45)";
      ctx.fill();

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

  function drawSprite(a, isCeleb) {
    var x = a.x * cw;
    var y = a.y * ch;
    var isTeacher = a.kind === "teacher";
    var legSwing = a.moving ? Math.sin(a.walkPhase) * 4.5 : 0;
    var jump = isCeleb ? Math.abs(Math.sin(tick * 0.14 + x)) * -5.5 : 0;
    var bob = (a.moving ? Math.abs(Math.sin(a.walkPhase)) * -2.2 : Math.sin(tick * 0.08 + x) * 1.2) + jump;
    var y0 = y + bob;

    ctx.beginPath();
    ctx.ellipse(x, y + 18, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.fill();

    ctx.strokeStyle = isTeacher ? "#1e293b" : "#0369a1";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 4, y0 + 8);
    ctx.lineTo(x - 4 - legSwing, y + 17);
    ctx.moveTo(x + 4, y0 + 8);
    ctx.lineTo(x + 4 + legSwing, y + 17);
    ctx.stroke();

    rr(ctx, x - 9, y0 - 6, 18, 16, 5);
    ctx.fillStyle = isTeacher ? "#f8fafc" : a.data.scrub;
    ctx.fill();
    ctx.strokeStyle = isTeacher ? a.data.accent : "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (isTeacher) {
      ctx.beginPath();
      ctx.arc(x, y0 - 4, 5.5, 0.15, Math.PI - 0.15);
      ctx.strokeStyle = a.data.accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(x, y0 - 13, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fde68a";
    ctx.fill();
    ctx.strokeStyle = isTeacher ? a.data.accent : "#0284c7";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = isTeacher ? "#ecfeff" : "#bae6fd";
    ctx.font = (isTeacher ? "800 " : "700 ") + (cw < 520 ? "10px" : "11px") + " Cairo, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(a.data.name, x, y + 30);

    /* Pulsing "!" badge if this teacher has a pending approval */
    var needsApproval = isTeacher && hasPendingApproval(a.id);
    if (needsApproval) {
      var pulseR = 9 + Math.sin(tick * 0.16) * 1.5;
      ctx.beginPath();
      ctx.arc(x + 14, y0 - 20, pulseR, 0, Math.PI * 2);
      ctx.fillStyle = "#f59e0b";
      ctx.fill();
      ctx.strokeStyle = "#041316";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#041316";
      ctx.font = "900 12px Cairo, sans-serif";
      ctx.fillText("!", x + 14, y0 - 16);
    } else if (a.bubble && Date.now() < a.bubbleUntil) {
      drawBubble(x, y0 - 26, a.bubble, isTeacher ? a.data.accent : "#0ea5e9");
    }
  }

  function drawBubble(x, y, text, borderCol) {
    ctx.save();
    ctx.font = "700 " + (cw < 520 ? "9.5px" : "10.5px") + " Cairo, sans-serif";
    var msg = String(text).slice(0, 40) + (String(text).length > 40 ? "…" : "");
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

  function drawCelebration(dt) {
    var i, p;
    for (i = 0; i < confetti.length; i++) {
      p = confetti[i];
      p.y += p.vy * dt;
      p.x += p.vx * dt;
      if (p.y > 1) { p.y = 0; p.x = Math.random(); }
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x * cw, p.y * ch, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    rr(ctx, cw * 0.5 - 115, 10, 230, 28, 14);
    ctx.fillStyle = "rgba(16,185,129,0.92)";
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "900 12px Cairo, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🎉 وضع الاحتفال · خطة اليوم مكتملة!", cw * 0.5, 28);
  }

  function updateActors(dt, isCeleb) {
    var now = Date.now(), i, a, target, dx, dy, dist, speed;
    for (i = 0; i < actors.length; i++) {
      a = actors[i];
      if (activeActorId === a.id) { a.moving = false; continue; }
      if (isCeleb) {
        var cx = 0.42 + (i % 4) * 0.055;
        var cy = 0.68 + Math.floor(i / 4) * 0.08;
        dx = cx - a.x;
        dy = cy - a.y;
        dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0.015) {
          speed = 0.075 * dt;
          a.x += (dx / dist) * Math.min(dist, speed);
          a.y += (dy / dist) * Math.min(dist, speed);
          a.walkPhase += dt * 10;
          a.moving = true;
        } else {
          a.moving = false;
        }
        continue;
      }
      if (hasPendingApproval(a.id) || now < a.pauseUntil) {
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
        var lines = a.lines || a.data.lines;
        a.bubble = lines[Math.floor(Math.random() * lines.length)];
        a.bubbleUntil = now + 4800;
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
    var isCeleb = WD && WD.getPlanProgress().completed;
    if (ctx) {
      ctx.save();
      ctx.scale(dpr, dpr);
      updateActors(dt, isCeleb);
      drawGridAndPaths();
      drawZones();
      drawBeds();
      for (var i = 0; i < actors.length; i++) drawSprite(actors[i], isCeleb);
      if (isCeleb) drawCelebration(dt);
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
    var activeTab = "case";
    function drawBed() {
      var tabsHtml =
        '<div class="ward-bed-tabs">' +
          '<button type="button" class="ward-rtab' + (activeTab === "case" ? " on" : "") + '" data-btab="case">🩺 الحالة والتصرّف</button>' +
          '<button type="button" class="ward-rtab' + (activeTab === "ehr" ? " on" : "") + '" data-btab="ehr">🧪 التحاليل والأمر</button>' +
          '<button type="button" class="ward-rtab' + (activeTab === "sbar" ? " on" : "") + '" data-btab="sbar">📋 تسليم SBAR</button>' +
        '</div>';

      var vitalsHtml =
        '<div class="ward-vitals-bar">' +
          '<div class="ward-vital' + (v.crit ? " crit" : "") + '"><small>BP</small><b>' + esc(v.BP) + '</b></div>' +
          '<div class="ward-vital' + (v.crit ? " crit" : "") + '"><small>HR</small><b>' + esc(v.HR) + '</b></div>' +
          '<div class="ward-vital' + (v.crit ? " crit" : "") + '"><small>SpO₂</small><b>' + esc(v.SpO2) + '</b></div>' +
          '<div class="ward-vital"><small>RR</small><b>' + esc(v.RR) + '</b></div>' +
        '</div>' +
        '<p style="margin:0 0 10px;font-weight:900;color:#2dd4bf">' + esc(bed.patient) + ' — ' + esc(bed.dx) + '</p>';

      var tabBody = "";
      if (activeTab === "case") {
        tabBody =
          '<p style="margin:0 0 12px;font-size:14px;font-weight:700;line-height:1.6">' + esc(bed.caseQ) + '</p>' +
          '<div id="wbed-opts">' +
            bed.options.map(function (o, i) {
              return '<button type="button" class="ward-opt" data-wbo="' + i + '"><span style="font-weight:900">' + L4.charAt(i) + '.</span><span>' + esc(o) + '</span></button>';
            }).join("") +
          '</div>' +
          '<div id="wbed-fb"></div>';
      } else if (activeTab === "ehr") {
        tabBody =
          '<div class="ward-lab-grid">' +
            (bed.labs || []).map(function (lb) {
              return '<div class="ward-lab ' + esc(lb.flag) + '"><small>' + esc(lb.k) + '</small><b>' + esc(lb.v) + '</b></div>';
            }).join("") +
          '</div>' +
          '<div class="ward-order-trap">' +
            '<b>📝 أمر طبي وصل للتنفيذ:</b>' +
            '<p>' + esc(bed.orderTrap.order) + '</p>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="ward-btn sm" data-trap="safe">✅ أمر آمن — نفّذ</button>' +
              '<button type="button" class="ward-btn sm danger" data-trap="stop">⛔ أوقف الأمر — فيه خطر!</button>' +
            '</div>' +
            '<div id="wtrap-fb"></div>' +
          '</div>';
      } else {
        var sb = bed.sbar || {};
        tabBody =
          '<div class="ward-sbar-box">' +
            '<div><b>S · الحالة (Situation):</b><p>' + esc(sb.S) + '</p></div>' +
            '<div><b>B · الخلفية (Background):</b><p>' + esc(sb.B) + '</p></div>' +
            '<div><b>A · التقييم (Assessment):</b><p>' + esc(sb.A) + '</p></div>' +
            '<div><b>R · التوصية (Recommendation):</b><p>' + esc(sb.R) + '</p></div>' +
          '</div>' +
          '<div class="ward-exp" style="margin-top:10px"><b>📋 ربط بحاجات Henderson:</b><br>' + esc(bed.henderson) + '</div>' +
          '<button type="button" class="ward-btn pri" id="wsbar-ok" style="margin-top:10px">✅ تأكيد تسليم المناوبة (SBAR)</button>' +
          '<div id="wsbar-fb"></div>';
      }

      openDrawer(bed.label, "الملف السريري المتكامل (EHR + SBAR)", "assets/avatars/a01.webp", tabsHtml + vitalsHtml + tabBody);

      var bodyEl = d.getElementById("ward-dr-body");
      bodyEl.onclick = function (e) {
        var tb = e.target.closest && e.target.closest("[data-btab]");
        if (tb) {
          activeTab = tb.getAttribute("data-btab");
          drawBed();
          return;
        }
        var b = e.target.closest && e.target.closest("[data-wbo]");
        if (b && !b.disabled) {
          var pick = +b.getAttribute("data-wbo");
          var btns = bodyEl.querySelectorAll("[data-wbo]");
          var finishBed = function () {
            for (var i = 0; i < btns.length; i++) {
              btns[i].disabled = true;
              if (i === bed.ans) btns[i].classList.add("ok");
              else if (i === pick) btns[i].classList.add("bad");
            }
            var good = pick === bed.ans;
            WD.recordAnswer(good, bed.zone);
            d.getElementById("wbed-fb").innerHTML =
              '<div class="ward-exp">' + (good ? "✅ <b>تصرّف سريري سليم!</b> " : "❌ <b>انتبه:</b> ") + esc(bed.explain || "") + '</div>';
            refreshAllUI();
          };
          if (bed.ans != null) { finishBed(); return; }
          var NB = w.Nursin;
          if (!NB || typeof NB.checkAnswer !== "function" || !bed.qid) return;
          for (var i0 = 0; i0 < btns.length; i0++) btns[i0].disabled = true;
          NB.checkAnswer(bed.qid, pick).then(function (r) {
            if (r) {
              if (r.a != null) bed.ans = r.a;
              if (r.x != null) bed.explain = typeof r.x === "string" ? r.x : ((r.x && (r.x.ar || r.x.fr)) || "");
            }
            if (bed.ans == null) { for (var i1 = 0; i1 < btns.length; i1++) btns[i1].disabled = false; return; }
            finishBed();
          }, function () { for (var i2 = 0; i2 < btns.length; i2++) btns[i2].disabled = false; });
          return;
        }
        var tr = e.target.closest && e.target.closest("[data-trap]");
        if (tr) {
          var act = tr.getAttribute("data-trap");
          var finishTrap = function (okTrap) {
            WD.recordAnswer(okTrap, "سلامة الدواء");
            d.getElementById("wtrap-fb").innerHTML =
              '<div class="ward-exp">' + (okTrap ? "✅ <b>أحسنت! كشفت الفخ!</b> " : "❌ <b>انتبه:</b> ") + esc((bed.orderTrap && bed.orderTrap.explain) || "") + '</div>';
            refreshAllUI();
          };
          if (bed.orderTrap && bed.orderTrap.isSafe != null) {
            finishTrap((act === "safe" && bed.orderTrap.isSafe) || (act === "stop" && !bed.orderTrap.isSafe));
            return;
          }
          var NT = w.Nursin;
          if (!NT || typeof NT.checkAnswer !== "function" || !bed.orderTrap || !bed.orderTrap.qid) return;
          var pickT = act === "safe" ? 0 : 1;
          NT.checkAnswer(bed.orderTrap.qid, pickT).then(function (r) {
            if (r) {
              if (r.a != null) bed.orderTrap.isSafe = r.a === 0;
              if (r.x != null) bed.orderTrap.explain = typeof r.x === "string" ? r.x : ((r.x && (r.x.ar || r.x.fr)) || "");
            }
            if (!r) return;
            finishTrap(!!r.right);
          }, function () {});
          return;
        }
        var sbtn = e.target.closest && e.target.closest("#wsbar-ok");
        if (sbtn) {
          sbtn.disabled = true;
          WD.addLog("أنت", "أكّدت تسليم SBAR لـ " + bed.patient, "ok");
          d.getElementById("wsbar-fb").innerHTML = '<div class="ward-exp">✅ تم توثيق تسليم SBAR في سجل الجناح!</div>';
          refreshAllUI();
        }
      };
    }
    drawBed();
  }

  function openDrillModal(title, pool, opts) {
    opts = opts || {};
    if (!pool || !pool.length) {
      openDrawer(title, "لا توجد أسئلة", "", "<p>لا توجد أسئلة متاحة حالياً.</p>");
      return;
    }
    var idx = 0, sc = 0;
    function drawQ() {
      if (idx >= pool.length) {
        var pct = Math.round((sc / pool.length) * 100);
        if (!opts.isDailyPlan) {
          var mem = WD.loadMemory();
          mem.tenMinDone = (mem.tenMinDone | 0) + 1;
          WD.saveMemory(mem);
        }
        refreshAllUI();
        var prog = WD.getPlanProgress();
        var msg = opts.isDailyPlan
          ? (prog.completed
              ? "🎉 ممتاز! أنهيت خطة اليوم بالكامل وتم تفعيل وضع الاحتفال وتصفير الأخطاء المصحّحة."
              : "أنجزت " + prog.doneCount + " من " + prog.total + " في خطة اليوم — يمكنك المتابعة في أي وقت.")
          : "تم تحديث مؤشرات الجاهزية والذاكرة في محطة التمريض.";
        openDrawer(title, "النتيجة", "assets/avatars/a04.webp",
          '<div style="text-align:center;padding:18px 0">' +
            '<p style="font-size:28px;margin:0 0 8px">' + (pct >= 75 ? "🏆" : "💪") + ' <b>' + sc + ' / ' + pool.length + ' (' + pct + '٪)</b></p>' +
            '<p style="color:#99d5cf;font-size:13.5px;line-height:1.6">' + esc(msg) + '</p>' +
            '<button type="button" class="ward-btn pri" id="wdr-close" style="margin-top:12px">إغلاق</button>' +
          '</div>');
        var cb = d.getElementById("wdr-close");
        if (cb) cb.onclick = closeDrawer;
        return;
      }
      var q = pool[idx];
      var aa = Array.isArray(q.a) ? q.a[0] : q.a;
      var qNum = (opts.doneOffset || 0) + idx + 1;
      var qTot = opts.totalPlan || pool.length;
      var html =
        '<p style="font-size:12px;color:#2dd4bf;font-weight:800;margin:0 0 6px">' + esc(q.examTitle || "مراجعة") + ' · سؤال ' + qNum + ' من ' + qTot + '</p>' +
        '<p style="font-size:14.5px;font-weight:800;line-height:1.55;margin:0 0 12px">' + esc(q.q) + '</p>' +
        '<div id="wdr-opts">' +
          (q.o || []).map(function (o, oi) {
            return '<button type="button" class="ward-opt" data-wdro="' + oi + '"><span style="font-weight:900">' + L4.charAt(oi) + '.</span><span>' + esc(o) + '</span></button>';
          }).join("") +
        '</div>' +
        '<div id="wdr-fb"></div>';
      openDrawer(title, opts.isDailyPlan ? "خطة الـ 10 دقائق اليومية" : "تدريب مركّز", "assets/avatars/a04.webp", html);
      var box = d.getElementById("wdr-opts");
      box.onclick = function (e) {
        var b = e.target.closest && e.target.closest("[data-wdro]");
        if (!b || b.disabled) return;
        var pk = +b.getAttribute("data-wdro");
        var btns = box.querySelectorAll("[data-wdro]");
        for (var i = 0; i < btns.length; i++) btns[i].disabled = true;
        function finishWard(ans, ok, errMsg) {
          if (ans == null) {
            for (var i = 0; i < btns.length; i++) btns[i].disabled = false;
            var fbe = d.getElementById("wdr-fb");
            if (fbe) fbe.innerHTML = '<div class="ward-exp">⚠️ ' + esc(errMsg || "ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.") + "</div>";
            return;
          }
          for (var i = 0; i < btns.length; i++) {
            if (i === ans) btns[i].classList.add("ok");
            else if (i === pk) btns[i].classList.add("bad");
          }
          ok = pk === ans;
          if (ok) {
            sc++;
            if (opts.isDailyPlan && q.qid) WD.markPlanQuestionDone(q.qid);
            if (opts.reportStaffId) WD.markReportDone(opts.reportStaffId);
          }
          WD.recordAnswer(ok, q.examTitle, q);
          refreshAllUI();
          d.getElementById("wdr-fb").innerHTML =
            '<div class="ward-exp">' + (ok ? "✅ <b>صح! تم تثبيت الإتقان وتحديث الأخطاء.</b> " : "❌ <b>توضيح:</b> ") + esc(q.x || "") + '</div>' +
            '<button type="button" class="ward-btn pri" id="wdr-nx" style="margin-top:10px">' + (idx + 1 < pool.length ? "السؤال التالي ←" : "عرض النتيجة 🏁") + '</button>';
          d.getElementById("wdr-nx").onclick = function () { idx++; drawQ(); };
        }
        if (q.a != null) { finishWard(aa, pk === aa, ""); return; }
        var NW = w.Nursin;
        if (!NW || typeof NW.checkAnswer !== "function") { finishWard(null, false, "ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة."); return; }
        NW.checkAnswer(q.qid || q.id, pk).then(function (r) {
          if (!r || typeof r !== "object") throw 1;
          if (r.a != null) q.a = r.a;
          if (typeof r.x === "string") q.x = r.x;
          if (r.why != null) q.why = r.why;
          if (q.a == null) throw 1;
          finishWard(Array.isArray(q.a) ? q.a[0] : q.a, !!r.right, "");
        }).catch(function () { finishWard(null, false, "ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة."); });
      };
    }
    drawQ();
  }

  function openReportDrawer(staffId) {
    var st = WD.findStaff(staffId);
    var rep = findReportFor(staffId);
    if (!st) return;
    var pendingApps = WD.getPendingApprovals().filter(function (a) { return a.staffId === staffId; });
    var appHtml = pendingApps.map(function (ap) {
      return '<div class="ward-order-trap" data-drapp="' + esc(ap.id) + '">' +
        '<b>⚠️ بانتظار موافقتك:</b>' +
        '<p>' + esc(ap.title) + '</p>' +
        '<small style="display:block;margin-bottom:8px;color:#99d5cf">' + esc(ap.detail) + '</small>' +
        '<div style="display:flex;gap:8px">' +
          '<button type="button" class="ward-btn sm pri" data-appact="approve">✅ اعتماد</button>' +
          '<button type="button" class="ward-btn sm danger" data-appact="reject">⛔ إيقاف فوراً</button>' +
        '</div>' +
      '</div>';
    }).join("");

    var bodyHtml = appHtml;
    if (rep) {
      bodyHtml +=
        '<div class="ward-rep-dr">' +
          '<span class="ward-inb-tag">' + esc(rep.status) + '</span>' +
          '<div class="ward-rep-blk"><b>🛠️ شو عمل اليوم:</b><p>' + esc(rep.did) + '</p></div>' +
          '<div class="ward-rep-blk"><b>👁️ شو لاحظ:</b><p>' + esc(rep.saw) + '</p></div>' +
          '<div class="ward-rep-blk zibda"><b>💡 الزبدة السريرية:</b><p>' + esc(rep.zibda) + '</p></div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">' +
          (rep.q ? '<button type="button" class="ward-btn pri" id="wrep-q-btn">❓ جاوب سؤال التقرير</button>' : '') +
          (st.kind === "teacher" ? '<button type="button" class="ward-btn" id="wrep-chat-btn">💬 افتح محادثة مباشرة مع ' + esc(st.name) + '</button>' : '') +
        '</div>';
    } else {
      bodyHtml += '<p style="line-height:1.7">' + esc(st.lines[0]) + '</p>';
    }
    openDrawer(st.name, st.role, st.av || "", bodyHtml);

    var drBody = d.getElementById("ward-dr-body");
    drBody.onclick = function (e) {
      var ab = e.target.closest && e.target.closest("[data-appact]");
      if (ab) {
        var box = ab.closest("[data-drapp]");
        var apId = box.getAttribute("data-drapp");
        var showApp = function (res) {
          box.innerHTML = '<div class="ward-exp">' + (res && res.ok ? "✅ <b>قرار سليم!</b> " : "❌ <b>انتبه:</b> ") + esc((res && res.explain) || "") + '</div>';
          refreshAllUI();
        };
        var res = WD.resolveApproval(apId, ab.getAttribute("data-appact"));
        if (res && typeof res.then === "function") { ab.disabled = true; res.then(showApp, function () { ab.disabled = false; }); return; }
        showApp(res);
        return;
      }
      if (e.target.closest && e.target.closest("#wrep-q-btn") && rep && rep.q) {
        openDrillModal("❓ سؤال " + st.name, [rep.q], { reportStaffId: staffId });
        return;
      }
      if (e.target.closest && e.target.closest("#wrep-chat-btn")) {
        closeDrawer();
        if (w.NursinTrioChat && w.NursinTrioChat.openModal) {
          var tp = (w.NursinTrioChat.TOPICS && w.NursinTrioChat.TOPICS[staffId === "evy" ? 1 : staffId === "issam" ? 2 : 0]) || null;
          w.NursinTrioChat.openModal(staffId, tp);
        }
      }
    };
  }

  function openActor(actor) {
    activeActorId = actor.id;
    openReportDrawer(actor.id);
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

  function startDailyPlan() {
    var prog = WD.getPlanProgress();
    if (!prog.completed) {
      openDrillModal("⚡ خطة الـ 10 دقائق اليومية", prog.remaining, {
        isDailyPlan: true,
        totalPlan: prog.total,
        doneOffset: prog.doneCount
      });
    } else {
      openDrillModal("🔄 تدريب إضافي حر", WD.getQuickMistakePool(6), { isDailyPlan: false });
    }
  }

  function renderReports() {
    var host = d.getElementById("ward-reports-host");
    var shiftEl = d.getElementById("ward-shift-banner");
    var sh = WD.getShiftByDay();
    var mem = WD.loadMemory();
    var prog = WD.getPlanProgress();

    if (shiftEl) {
      var cmdPills = WD.SHIFTS.map(function (s) {
        return '<button type="button" class="ward-rtab' + (s.id === sh.id ? " on" : "") + '" data-setshift="' + esc(s.id) + '">' + esc(s.shortLabel) + '</button>';
      }).join("");
      shiftEl.innerHTML =
        '<div class="ward-shift-top">' +
          '<div class="ward-shift-info">' +
            '<span class="ward-badge">' + esc(sh.badge) + '</span>' +
            '<div><b>مناوبة اليوم: ' + esc(sh.title) + '</b><p>' + esc(sh.brief) + '</p></div>' +
          '</div>' +
          '<a class="ward-btn sm" href="' + esc(sh.lessonHref) + '">📖 افتح الدرس</a>' +
        '</div>' +
        '<div class="ward-cmd-row"><span>🎯 كلّف الطاقم بموضوع:</span><div class="ward-rep-tabs">' + cmdPills + '</div></div>';
      shiftEl.onclick = function (e) {
        var b = e.target.closest && e.target.closest("[data-setshift]");
        if (!b) return;
        WD.assignShift(b.getAttribute("data-setshift"));
        initActors();
        refreshAllUI();
      };
    }

    if (!host) return;
    var reps = sh.reports.filter(function (r) {
      var st = WD.findStaff(r.staffId);
      if (!st) return false;
      if (reportFilter === "teachers") return st.kind === "teacher";
      if (reportFilter === "interns") return st.kind === "intern";
      return true;
    });

    var h = '<div class="ward-rep-grid">' + reps.map(function (r) {
      var st = WD.findStaff(r.staffId);
      var done = !!(mem.reportDone && mem.reportDone[r.staffId]);
      var isCoord = r.staffId === "osman";
      return '<article class="ward-rep-card' + (done ? " done" : "") + '">' +
        '<div class="ward-rep-top">' +
          '<div class="ward-rep-who">' +
            (st.av ? '<img src="' + esc(st.av) + '" alt="">' : '<span class="ward-rep-ico">🧑‍⚕️</span>') +
            '<div><b>' + esc(st.name) + '</b><small>' + esc(st.role) + '</small></div>' +
          '</div>' +
          '<span class="ward-inb-tag">' + esc(r.status) + '</span>' +
        '</div>' +
        '<div class="ward-rep-line"><b>🛠️ عمل اليوم:</b> ' + esc(r.did) + '</div>' +
        '<div class="ward-rep-line"><b>👁️ الملاحظة:</b> ' + esc(r.saw) + '</div>' +
        '<div class="ward-rep-zibda"><b>💡 الزبدة:</b> ' + esc(r.zibda) + '</div>' +
        (isCoord
          ? '<div class="ward-rep-plan">' +
              '<span>📅 خطة اليوم المدمجة: <b>' + prog.doneCount + ' / ' + prog.total + '</b></span>' +
              '<button type="button" class="ward-btn sm pri" data-repplan>' + (prog.completed ? "✅ مكتملة" : (prog.doneCount ? "▶ كمّل الخطة" : "⚡ ابدأ الخطة")) + '</button>' +
            '</div>'
          : '') +
        '<div class="ward-rep-acts">' +
          '<button type="button" class="ward-btn sm ' + (done ? "" : "pri") + '" data-repq="' + esc(r.staffId) + '">' + (done ? "✅ تمّت الإجابة" : "❓ جاوب سؤال التقرير") + '</button>' +
          (st.kind === "teacher" ? '<button type="button" class="ward-btn sm" data-repchat="' + esc(r.staffId) + '">💬 اسأل ' + esc(st.name) + '</button>' : '') +
        '</div>' +
      '</article>';
    }).join("") + '</div>';

    host.innerHTML = h;
    host.onclick = function (e) {
      var qb = e.target.closest && e.target.closest("[data-repq]");
      if (qb) {
        var sid = qb.getAttribute("data-repq");
        var r = findReportFor(sid);
        var st = WD.findStaff(sid);
        if (r && r.q) openDrillModal("❓ سؤال " + (st ? st.name : "التقرير"), [r.q], { reportStaffId: sid });
        return;
      }
      var pb = e.target.closest && e.target.closest("[data-repplan]");
      if (pb) { startDailyPlan(); return; }
      var cb = e.target.closest && e.target.closest("[data-repchat]");
      if (cb) {
        var tid = cb.getAttribute("data-repchat");
        if (w.NursinTrioChat && w.NursinTrioChat.openModal) {
          var tp = (w.NursinTrioChat.TOPICS && w.NursinTrioChat.TOPICS[tid === "evy" ? 1 : tid === "issam" ? 2 : 0]) || null;
          w.NursinTrioChat.openModal(tid, tp);
        }
      }
    };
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

    var appHost = d.getElementById("ward-approvals-host");
    if (appHost) {
      var apps = WD.getPendingApprovals();
      if (!apps.length) {
        appHost.innerHTML = '<p style="margin:0;font-size:12.5px;color:#6ee7b7">✅ كل قرارات وأوامر المناوبة معتمدة ومؤمّنة.</p>';
      } else {
        appHost.innerHTML = '<div class="ward-inbox-list">' + apps.map(function (ap) {
          var st = WD.findStaff(ap.staffId);
          return '<div class="ward-inb-item" data-appid="' + esc(ap.id) + '">' +
            '<span class="ward-inb-tag">⚠️ ' + esc(st ? st.name : "الطاقم") + ' ناطر قرارك</span>' +
            '<p class="ward-inb-q">' + esc(ap.title) + '</p>' +
            '<small style="display:block;margin-bottom:7px;color:#99d5cf;font-size:11.5px">' + esc(ap.detail) + '</small>' +
            '<div class="ward-inb-acts">' +
              '<button type="button" class="ward-btn sm pri" data-appgo="approve">✅ اعتماد</button>' +
              '<button type="button" class="ward-btn sm danger" data-appgo="reject">⛔ إيقاف فوراً</button>' +
            '</div>' +
          '</div>';
        }).join("") + '</div>';
        appHost.onclick = function (e) {
          var btn = e.target.closest && e.target.closest("[data-appgo]");
          if (!btn) return;
          var card = btn.closest("[data-appid]");
          var apId = card ? card.getAttribute("data-appid") : "";
          var showApp2 = function (res) {
            openDrawer("قرار رئيس الجناح", res && res.ok ? "تقييم القرار" : "مراجعة السلامة", "assets/avatars/a02.webp",
              '<div class="ward-exp">' + (res && res.ok ? "✅ <b>قرار سليم 100٪!</b> " : "❌ <b>انتبه!</b> ") + esc((res && res.explain) || "") + '</div>' +
              '<button type="button" class="ward-btn pri" id="wapp-ok" style="margin-top:12px">متابعة</button>');
            var okBtn = d.getElementById("wapp-ok");
            if (okBtn) okBtn.onclick = closeDrawer;
            refreshAllUI();
          };
          var res = WD.resolveApproval(apId, btn.getAttribute("data-appgo"));
          if (res && typeof res.then === "function") { btn.disabled = true; res.then(showApp2, function () { btn.disabled = false; }); return; }
          showApp2(res);
        };
      }
    }

    var weakHost = d.getElementById("ward-brief-host");
    if (weakHost) {
      var weaks = WD.getWeakSummary();
      var prog = WD.getPlanProgress();
      var pctPlan = prog.total ? Math.round((prog.doneCount / prog.total) * 100) : 0;
      var btnLabel = prog.completed
        ? "🎉 خطة اليوم مكتملة (" + prog.doneCount + "/" + prog.total + ") · تدريب إضافي"
        : (prog.doneCount > 0
            ? "▶ كمّل خطة اليوم (" + prog.doneCount + "/" + prog.total + " منجز)"
            : "⚡ ابدأ خطة الـ 10 دقائق (" + prog.total + " أسئلة)");
      weakHost.innerHTML =
        '<ul class="ward-weak-list">' +
          weaks.map(function (w0) {
            return '<li class="' + (w0.cleared ? "ok" : "") + '"><b>' + esc(w0.name) + '</b><span>' + (w0.count ? w0.count + " أخطاء" : "✅ صافي") + '</span></li>';
          }).join("") +
        '</ul>' +
        '<div class="ward-plan-bar"><div class="ward-plan-fill" style="width:' + pctPlan + '%"></div></div>' +
        '<div style="display:flex;gap:8px;align-items:stretch">' +
          '<button type="button" class="ward-btn pri" id="ward-10min-btn" style="flex:1">' + esc(btnLabel) + '</button>' +
          '<button type="button" class="ward-btn sm" id="ward-tts-btn" title="اسمع ملخص مناوبة اليوم">🔊 اسمع</button>' +
        '</div>';
      var b10 = d.getElementById("ward-10min-btn");
      if (b10) b10.onclick = startDailyPlan;
      var ttsBtn = d.getElementById("ward-tts-btn");
      if (ttsBtn) {
        ttsBtn.onclick = function () {
          if (!w.speechSynthesis || typeof w.SpeechSynthesisUtterance !== "function") {
            ttsBtn.textContent = "🔇 غير مدعوم";
            return;
          }
          if (w.speechSynthesis.speaking) {
            w.speechSynthesis.cancel();
            ttsBtn.textContent = "🔊 اسمع";
            return;
          }
          var shNow = WD.getShiftByDay();
          var txt = "مناوبة اليوم: " + shNow.title + ". " + shNow.brief + " ";
          if (prog.completed) {
            txt += "أحسنت، خطة اليوم مكتملة.";
          } else {
            txt += "بقي عندك " + prog.remaining.length + " أسئلة في خطة العشر دقائق.";
          }
          var utt = new w.SpeechSynthesisUtterance(txt);
          utt.lang = "ar-LB";
          utt.rate = 0.96;
          utt.onend = function () { ttsBtn.textContent = "🔊 اسمع"; };
          utt.onerror = function () { ttsBtn.textContent = "🔊 اسمع"; };
          ttsBtn.textContent = "⏹ إيقاف";
          w.speechSynthesis.cancel();
          w.speechSynthesis.speak(utt);
        };
      }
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
          if (act === "start") {
            var found = null;
            for (var i = 0; i < items.length; i++) if (items[i].id === id) { found = items[i]; break; }
            if (found) openDrillModal("📌 مراجعة بطاقة الصبح", [found]);
            return;
          }
          WD.setInboxDecision(id, act);
          refreshAllUI();
        };
      }
    }

    var logHost = d.getElementById("ward-log-host");
    if (logHost) {
      var logs = WD.getLogs().slice(0, 6);
      logHost.innerHTML = '<ul class="ward-log-list">' + logs.map(function (lg) {
        return '<li class="' + esc(lg.kind) + '"><small>' + esc(lg.t) + '</small><span><b>' + esc(lg.who) + ':</b> ' + esc(lg.text) + '</span></li>';
      }).join("") + '</ul>';
    }
  }

  function refreshAllUI() {
    renderSidebar();
    renderReports();
  }

  function askCoordinatorAI(question) {
    var ansBox = d.getElementById("ward-ai-ans");
    if (!ansBox) return;
    var sh = WD.getShiftByDay();
    ansBox.hidden = false;
    ansBox.textContent = "⏳ أ. عثمان عم يكتب الجواب…";
    WD.addLog("أنت", "سألت المنسّق: " + question.slice(0, 28), "info");
    renderSidebar();

    if ((w.navigator && w.navigator.onLine === false) || !w.fetch) {
      ansBox.textContent = "أنت غير متصل حالياً؛ راجع بطاقة الزبدة بمناوبة «" + sh.title + "».";
      return;
    }
    var sys = "أنت الأستاذ عثمان، المنسّق في محطة التمريض الذكية (nursin.store) لطلاب الـ LT في لبنان. المناوبة الحالية: " + sh.title + ". أجب باختصار ودقة طبية بالعربية اللبنانية مع المصطلحات الفرنسية.";
    w.NursinAIFetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", text: question }], context: sys })
    }).then(function (r) {
      if (!r.ok) throw 1;
      return r.json();
    }).then(function (j) {
      var txt = String((j && j.text) || "").trim() || ("تأكّد من مراجعة النقاط الأساسية لمناوبة " + sh.title + ".");
      ansBox.innerHTML =
        '<div style="white-space:pre-line">' + esc(txt) + '</div>' +
        '<div style="margin-top:8px"><button type="button" class="ward-btn sm" id="ward-ai-save">📝 احفظ بملاحظاتي</button></div>';
      var sv = d.getElementById("ward-ai-save");
      if (sv) {
        sv.onclick = function () {
          var meta = {
            refType: "q",
            refId: "ward_ai_" + Date.now(),
            refText: "س: " + question + "\nج: " + txt.slice(0, 600),
            subject: "other",
            lesson: "محطة التمريض · " + sh.title
          };
          if (w.NursinNotes && w.NursinNotes.open) { w.NursinNotes.open(meta); return; }
          var sc = d.createElement("script");
          sc.src = "assets/notes.js?v=20261213f";
          sc.onload = function () { if (w.NursinNotes && w.NursinNotes.open) w.NursinNotes.open(meta); };
          (d.head || d.body || d.documentElement).appendChild(sc);
        };
      }
    }).catch(function () {
      ansBox.textContent = "تعذّر الاتصال بالمساعد حالياً — جرّب فتح محادثة الأستاذ مباشرة أو أعد المحاولة.";
    });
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

    var repTabs = d.getElementById("ward-rep-tabs");
    if (repTabs) {
      repTabs.onclick = function (e) {
        var b = e.target.closest && e.target.closest("[data-rfilt]");
        if (!b) return;
        reportFilter = b.getAttribute("data-rfilt");
        var allB = repTabs.querySelectorAll("[data-rfilt]");
        for (var i = 0; i < allB.length; i++) allB[i].classList.toggle("on", allB[i] === b);
        renderReports();
      };
    }

    var aiForm = d.getElementById("ward-ai-form");
    if (aiForm) {
      aiForm.onsubmit = function (e) {
        e.preventDefault();
        var inp = d.getElementById("ward-ai-inp");
        if (!inp || !inp.value.trim()) return;
        var q = inp.value.trim();
        inp.value = "";
        askCoordinatorAI(q);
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
    refreshAllUI();
    d.addEventListener("nursin:weekly-update", refreshAllUI);
    d.addEventListener("nursin:sync", refreshAllUI);
    animId = w.requestAnimationFrame(frame);
  }

  w.NursinWardEngine = { boot: boot, openBedCase: openBedCase };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window, document);
