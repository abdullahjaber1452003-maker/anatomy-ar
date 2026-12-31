/* ✍️ Phase 4 — written rubric cases (/20): student writes one answer, worker grades criterion-by-criterion.
   Plain ES5 (iOS 12), same-origin style, AI only through the worker (/rubric). Keeps the existing /20 flow intact. */
(function (w, d) {
  "use strict";
  var API = "https://summer-forest-fd40.abdullahjaber1452003.workers.dev/rubric";
  var DK = "nursin_rubric_draft_v1", HK = "nursin_rubric_hist_v1";
  var state = { list: null, cid: "", err: "", busy: false, res: null, resCid: "", left: -1, dayMax: 8, drafts: {}, built: false };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function E(tag, cls, txt) {
    var el = d.createElement(tag);
    if (cls) el.setAttribute("class", cls);
    if (txt != null) el.textContent = txt;
    return el;
  }
  function signedIn() {
    try { if (w.NursinFB && w.NursinFB.user) return true; if (w.Nursin && w.Nursin.me) return true; } catch (e) {}
    return false;
  }
  function fmtPts(n) {
    n = Math.round(+n * 2) / 2;
    return (n % 1 === 0 ? String(n) : String(n).replace(".", ","));
  }

  function css() {
    if (d.getElementById("rbcss")) return;
    var s = d.createElement("style"); s.id = "rbcss";
    s.textContent =
      "#ep-rubric{margin-top:18px}" +
      ".rbcard{background:var(--card,#fff);border:1px solid rgba(127,127,127,.2);border-radius:16px;padding:14px;margin-bottom:14px}" +
      ".rbhd{margin:0 0 4px;font-size:18px;font-weight:800}" +
      ".rbsub{margin:0 0 10px;font-size:12.5px;opacity:.75;line-height:1.6}" +
      ".rbchips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}" +
      ".rbchip{padding:6px 10px;border-radius:999px;border:1px solid rgba(127,127,127,.3);background:transparent;color:inherit;cursor:pointer;font-size:12.5px;line-height:1.4;font-family:inherit}" +
      ".rbchip.on{background:#7c3aed;color:#fff;border-color:#7c3aed}" +
      ".rbtop{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}" +
      ".rbtop h3{margin:0;font-size:16.5px;font-weight:800}" +
      ".rbtag{font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(124,58,237,.12);color:#6d28d9;font-weight:700}" +
      ".rbpt{padding:10px;border-radius:12px;background:rgba(124,58,237,.06);border:1px solid rgba(124,58,237,.25);margin:8px 0;font-size:14px;line-height:1.75}" +
      ".rbv{font-size:13px;margin:6px 0;padding:8px 10px;border-radius:10px;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.2);line-height:1.7}" +
      ".rbreq{margin:8px 0;padding-inline-start:18px;font-size:13.5px;line-height:1.75}" +
      ".rbreq li{margin:3px 0}" +
      ".rbrub{margin:10px 0;border:1px solid rgba(127,127,127,.22);border-radius:12px;overflow:hidden}" +
      ".rbrow{display:flex;gap:8px;justify-content:space-between;align-items:flex-start;padding:8px 10px;border-top:1px solid rgba(127,127,127,.14);font-size:13px;line-height:1.65}" +
      ".rbrow:first-child{border-top:0}" +
      ".rbrow b{display:block;font-size:13.5px}" +
      ".rbrow small{display:block;opacity:.78;font-size:12px;margin-top:2px}" +
      ".rbpts{flex-shrink:0;font-weight:800;font-size:12.5px;padding:2px 8px;border-radius:999px;background:rgba(15,118,110,.12);color:#0f766e}" +
      ".rbta{width:100%;min-height:150px;box-sizing:border-box;font:inherit;font-size:14.5px;line-height:1.8;padding:10px;border-radius:12px;border:1.5px solid rgba(127,127,127,.35);background:transparent;color:inherit}" +
      ".rbfoot{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px}" +
      ".rbcnt{font-size:12px;opacity:.72}" +
      ".rbsend{margin-top:10px;padding:10px 14px;border:0;border-radius:12px;background:#7c3aed;color:#fff;font-weight:800;font-size:14.5px;cursor:pointer;font-family:inherit}" +
      ".rbsend[disabled]{opacity:.55;cursor:default}" +
      ".rbmsg{margin-top:10px;font-size:13.5px;line-height:1.7}" +
      ".rberr{color:#dc2626;font-weight:700}" +
      ".rbauth{margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(245,158,11,.35);background:rgba(245,158,11,.08);font-size:13.5px;line-height:1.7}" +
      ".rbres{margin-top:12px;padding:12px;border-radius:14px;background:rgba(15,118,110,.07);border:1px solid rgba(15,118,110,.3)}" +
      ".rbtot{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:8px}" +
      ".rbtot b{font-size:28px;font-weight:900;color:#0f766e}" +
      ".rbtot span{font-size:13px;opacity:.75}" +
      ".rbbar{height:9px;border-radius:99px;background:rgba(127,127,127,.18);overflow:hidden;margin:4px 0}" +
      ".rbbar i{display:block;height:100%;background:linear-gradient(90deg,#0f766e,#16a34a)}" +
      ".rbcr{padding:9px 10px;border-radius:11px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.2);margin:7px 0;font-size:13.5px;line-height:1.65}" +
      ".rbcr-h{display:flex;justify-content:space-between;gap:8px;align-items:baseline;font-weight:800}" +
      ".rbcr-h span{font-size:12.5px;color:#0f766e;font-weight:800;white-space:nowrap}" +
      ".rbcr p{margin:3px 0;font-size:12.8px;opacity:.88}" +
      ".rbsec{margin:9px 0;padding:9px 10px;border-radius:11px;background:rgba(127,127,127,.07);border:1px solid rgba(127,127,127,.18);font-size:13px;line-height:1.7}" +
      ".rbsec h4{margin:0 0 4px;font-size:13px}" +
      ".rbsec ul{margin:0;padding-inline-start:18px}" +
      ".rbshow{margin-top:9px;font-size:13px}" +
      ".rbshow summary{cursor:pointer;font-weight:800;padding:6px 0}" +
      ".rbshow li{margin:5px 0;line-height:1.7;font-size:13px}" +
      ".rbhist{margin-top:10px;font-size:12px;opacity:.75;line-height:1.7}" +
      ".rbpro{text-align:center;padding:22px}" +
      "html.night .rbchip.on{background:#7c3aed}" +
      "html.night .rbpts{color:#5eead4}" +
      "html.night .rbcr-h span{color:#5eead4}" +
      "html.night .rbtot b{color:#5eead4}";
    (d.head || d.documentElement).appendChild(s);
  }

  function api(body) {
    var o = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
    var p = (typeof w.NursinAIFetch === "function") ? w.NursinAIFetch(API, o) : w.fetch(API, o);
    return p.then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = JSON.parse(t || "{}"); } catch (e) {}
        return { st: r.status, ok: r.ok, j: j || {} };
      });
    });
  }

  function saveDrafts() { lsSet(DK, state.drafts); }
  function histPush(cid, total) {
    var h = lsGet(HK) || [];
    h.unshift({ cid: cid, t: total, at: Date.now() });
    lsSet(HK, h.slice(0, 8));
    state.hist = h.slice(0, 8);
  }
  function histOf(cid) {
    var h = state.hist || lsGet(HK) || [], out = [];
    for (var i = 0; i < h.length; i++) if (h[i] && h[i].cid === cid) out.push(h[i]);
    return out.slice(0, 3);
  }

  function curCase() {
    var cs = state.list || [];
    for (var i = 0; i < cs.length; i++) if (cs[i].id === state.cid) return cs[i];
    return cs[0] || null;
  }

  function renderLocked(root) {
    root.innerHTML = "";
    var card = E("div", "rbcard rbpro");
    card.appendChild(E("h2", "rbhd", "🔒 الحالات الكتابية /20 بتصحيح بند بند — PRO"));
    var p = E("p", "rbsub", "خلصت فترة التجربة المجانية (٣ أيام). فعّل اشتراك Pro بـ $4 / شهر عبر Whish Money لتكمّل التصحيح الكتابي بند بند.");
    card.appendChild(p);
    var btn = E("button", "rbsend", "⭐ فعّل Pro ($4/شهر)");
    btn.type = "button";
    btn.onclick = function () { if (w.NursinPro && w.NursinPro.open) w.NursinPro.open("الحالات الكتابية /20"); };
    card.appendChild(btn);
    root.appendChild(card);
  }

  function shell(root) {
    if (state.built && d.getElementById("rbchips")) return;
    root.innerHTML = "";
    var card = E("div", "rbcard");
    card.appendChild(E("h2", "rbhd", "✍️ حالات كتابية /20 — تصحيح بند بند"));
    card.appendChild(E("p", "rbsub", "اكتب جوابك متل الامتحان الرسمي، والتصحيح بيمشي بند بند حسب معايير الحالة (التشخيص، الأولويات، التدبير، المراقبة، التعليم) مع النقاط الناقصة وصياغة أحسن."));
    var chips = E("div", "rbchips"); chips.id = "rbchips"; card.appendChild(chips);
    var msg = E("div", "rbmsg"); msg.id = "rbmsg"; card.appendChild(msg);
    var body = E("div"); body.id = "rbbody"; card.appendChild(body);
    root.appendChild(card);
    state.built = true;
  }

  function renderMsg() {
    var m = d.getElementById("rbmsg"); if (!m) return;
    m.innerHTML = "";
    if (state.err) { var e = E("div", "rberr", state.err); m.appendChild(e); }
  }

  function renderChips() {
    var box = d.getElementById("rbchips"); if (!box) return;
    box.innerHTML = "";
    var cs = state.list || [];
    for (var i = 0; i < cs.length; i++) {
      (function (c) {
        var b = E("button", "rbchip" + (c.id === state.cid ? " on" : ""), (c.emoji || "📝") + " " + c.title);
        b.type = "button";
        b.onclick = function () {
          if (state.busy) return;
          state.cid = c.id; state.res = null; state.resCid = ""; state.err = "";
          renderChips(); renderCase();
        };
        box.appendChild(b);
      })(cs[i]);
    }
  }

  function renderCase() {
    var wrap = d.getElementById("rbbody"); if (!wrap) return;
    wrap.innerHTML = "";
    var c = curCase();
    if (!c) {
      var ld = E("p", "rbsub", state.err ? "ما قدرنا نجيب الحالات — جرّب كلمة «إعادة المحاولة»." : "⏳ عم نحضّر الحالات…");
      wrap.appendChild(ld);
      if (state.err) {
        var rb = E("button", "rbsend", "🔁 إعادة المحاولة");
        rb.type = "button";
        rb.onclick = function () { state.err = ""; state.list = null; state.built = false; load(); };
        wrap.appendChild(rb);
      }
      return;
    }
    var top = E("div", "rbtop");
    top.appendChild(E("h3", "", (c.emoji || "📝") + " " + c.title));
    top.appendChild(E("span", "rbtag", c.topic || ""));
    wrap.appendChild(top);
    wrap.appendChild(E("div", "rbpt", c.pt));
    wrap.appendChild(E("div", "rbv", c.v));
    var ul = E("ul", "rbreq");
    (c.req || []).forEach(function (q) { ul.appendChild(E("li", "", q)); });
    wrap.appendChild(ul);
    var rub = E("div", "rbrub");
    (c.rubric || []).forEach(function (r) {
      var row = E("div", "rbrow");
      var left = E("div");
      left.appendChild(E("b", "", r.label));
      if (r.desc) left.appendChild(E("small", "", r.desc));
      row.appendChild(left);
      row.appendChild(E("span", "rbpts", fmtPts(r.pts) + " علامات"));
      rub.appendChild(row);
    });
    wrap.appendChild(rub);

    var ta = E("textarea", "rbta");
    ta.id = "rbta";
    ta.maxLength = 3000;
    ta.setAttribute("placeholder", "اكتب جوابك هون… (التشخيص، الأولويات، التدبير، المراقبة، التعليم)");
    ta.value = state.drafts[c.id] || "";
    wrap.appendChild(ta);
    var foot = E("div", "rbfoot");
    var cnt = E("span", "rbcnt", ta.value.length + " / 3000 حرف");
    var quota = E("span", "rbcnt", state.left >= 0 ? ("باقي اليوم: " + state.left + " تصحيحات") : ("الحد اليومي: " + (state.dayMax || 8) + " تصحيحات"));
    foot.appendChild(cnt); foot.appendChild(quota);
    wrap.appendChild(foot);
    ta.oninput = function () {
      state.drafts[c.id] = ta.value;
      saveDrafts();
      cnt.textContent = ta.value.length + " / 3000 حرف";
    };

    var send = E("button", "rbsend", state.busy ? "⏳ عم نصحّح بند بند…" : "✅ صحّح جوابي (/20)");
    send.id = "rbsend";
    send.type = "button";
    send.disabled = !!state.busy;
    send.onclick = function () { submit(c); };
    wrap.appendChild(send);

    if (!signedIn()) {
      var au = E("div", "rbauth");
      au.appendChild(E("p", "", "🔒 لازم تسجّل دخول بغوغل (ببلاش) لتصحيح جوابك وحفظ محاولاتك."));
      var ab = E("button", "gbtn glk-go", "تسجيل الدخول بغوغل");
      ab.type = "button";
      au.appendChild(ab);
      wrap.appendChild(au);
    }

    if (state.res && state.resCid === c.id) renderRes(wrap, state.res, c);
    var hs = histOf(c.id);
    if (hs.length) {
      var hd = E("div", "rbhist");
      hd.textContent = "📚 آخر محاولاتك على هالحالة: " + hs.map(function (x) {
        var dt = new Date(x.at);
        return fmtPts(x.t) + "/20 (" + (dt.getDate() + "/" + (dt.getMonth() + 1)) + ")";
      }).join(" · ");
      wrap.appendChild(hd);
    }
  }

  function renderRes(wrap, r, c) {
    var box = E("div", "rbres");
    var tot = E("div", "rbtot");
    tot.appendChild(E("b", "", fmtPts(r.total) + " / " + fmtPts(r.max || 20)));
    tot.appendChild(E("span", "", "التصحيح بند بند — الأستاذ عثمان"));
    box.appendChild(tot);
    var bar = E("div", "rbbar");
    var fill = E("i"); fill.style.width = Math.max(0, Math.min(100, Math.round(100 * (+r.total || 0) / (r.max || 20)))) + "%";
    bar.appendChild(fill); box.appendChild(bar);
    (r.scores || []).forEach(function (x) {
      var row = E("div", "rbcr");
      var hd = E("div", "rbcr-h");
      hd.appendChild(E("b", "", x.label || x.k));
      hd.appendChild(E("span", "", fmtPts(x.score) + " / " + fmtPts(x.max)));
      row.appendChild(hd);
      var b2 = E("div", "rbbar");
      var f2 = E("i"); f2.style.width = Math.max(0, Math.min(100, Math.round(100 * (+x.score || 0) / (x.max || 1)))) + "%";
      b2.appendChild(f2); row.appendChild(b2);
      if (x.gap) row.appendChild(E("p", "", "❌ الناقص: " + x.gap));
      if (x.fix) row.appendChild(E("p", "", "💡 كيف تكتبها أحسن: " + x.fix));
      box.appendChild(row);
    });
    if (r.missing && r.missing.length) {
      var ms = E("div", "rbsec");
      ms.appendChild(E("h4", "", "📌 أفكار مهمة ناقصة"));
      var mu = E("ul");
      r.missing.forEach(function (x) { mu.appendChild(E("li", "", x)); });
      ms.appendChild(mu);
      box.appendChild(ms);
    }
    if (r.rephrase) {
      var rp = E("div", "rbsec");
      rp.appendChild(E("h4", "", "✏️ إعادة صياغة مقترحة"));
      rp.appendChild(E("p", "", r.rephrase));
      box.appendChild(rp);
    }
    if (r.model && r.model.length) {
      var det = E("details", "rbshow");
      det.appendChild(E("summary", "", "🏆 الإجابة النموذجية (للاستفادة بعد التصحيح)"));
      var mu2 = E("ul");
      r.model.forEach(function (m) { mu2.appendChild(E("li", "", m.label ? (m.label + ": " + m.text) : m.text)); });
      det.appendChild(mu2);
      box.appendChild(det);
    }
    wrap.appendChild(box);
  }

  function submit(c) {
    if (state.busy) return;
    var ta = d.getElementById("rbta");
    var txt = ta ? String(ta.value || "").trim() : "";
    state.err = "";
    if (txt.length < 30) {
      state.err = "✍️ اكتب جوابك أوّلاً (على الأقل 30 حرف).";
      renderCase();
      return;
    }
    state.drafts[c.id] = ta.value; saveDrafts();
    state.busy = true; state.res = null; state.resCid = c.id;
    renderCase();
    api({ op: "grade", cid: c.id, text: txt }).then(function (r) {
      state.busy = false;
      var j = r.j || {};
      if (r.st === 200 && j.ok) {
        state.res = j; state.resCid = c.id;
        if (typeof j.left === "number") state.left = j.left;
        if (typeof j.dayMax === "number") state.dayMax = j.dayMax;
        histPush(c.id, j.total || 0);
        renderCase();
        return;
      }
      if (r.st === 401) state.err = "🔒 انتهت جلستك — سجّل دخول بغوغل من جديد وجرّب.";
      else if (r.st === 429) state.err = (j.error === "slow down") ? "⏳ عم تصحّح بسرعة كتير — استنّى شوي وجرّب من جديد." : "📅 خلص الحد اليومي للتصحيح (8 حالات باليوم) — رجع بكرا.";
      else if (r.st === 400) state.err = (j.error === "short answer") ? "✍️ الجواب قصير كتير — اكتب أكثر وجرّب." : "⚠️ ما زبط الطلب — جرّب من جديد.";
      else state.err = "⚠️ التصحيح ما رجع هلّق — جرّب مرّة تانية.";
      renderCase();
    }, function () {
      state.busy = false;
      state.err = "⚠️ مشكلة بالإنترنت — جرّب مرّة تانية.";
      renderCase();
    });
  }

  function load() {
    var root = d.getElementById("ep-rubric"); if (!root) return;
    css();
    if (w.NursinPro && w.NursinPro.canUse && !w.NursinPro.canUse()) { renderLocked(root); return; }
    shell(root);
    renderMsg();
    if (state.list && state.list.length) {
      if (!state.cid) state.cid = state.list[0].id;
      renderChips(); renderCase();
      return;
    }
    renderChips();
    renderCase();
    api({ op: "list" }).then(function (r) {
      if (r.st === 200 && r.j && r.j.ok && r.j.cases && r.j.cases.length) {
        state.list = r.j.cases;
        if (typeof r.j.dayMax === "number") state.dayMax = r.j.dayMax;
        if (!state.cid) state.cid = state.list[0].id;
        state.err = "";
        renderMsg(); renderChips(); renderCase();
      } else {
        state.err = "ما قدرنا نجيب الحالات هلّق.";
        renderCase();
      }
    }, function () {
      state.err = "ما قدرنا نجيب الحالات (إنترنت؟).";
      renderCase();
    });
  }

  function boot() {
    if (!d.getElementById("ep-rubric")) return;
    state.drafts = lsGet(DK) || {};
    state.hist = lsGet(HK) || [];
    ["nursin:pro", "nursin:auth", "nursin:me"].forEach(function (ev) {
      d.addEventListener(ev, function () {
        var root = d.getElementById("ep-rubric"); if (!root) return;
        if (w.NursinPro && w.NursinPro.canUse && !w.NursinPro.canUse()) { state.built = false; renderLocked(root); }
        else load();
      });
    });
    load();
    if (!w.NursinPro) setTimeout(load, 600);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(window, document);
