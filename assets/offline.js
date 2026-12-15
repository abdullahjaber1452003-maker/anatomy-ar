/* 📥 الدراسة بلا إنترنت (offline study pack) - للمشتركين بخطة الدفع فقط (Abdullah, Dec 15 2026: «الدراسة بلا إنترنت تكون من مشتركين خطة الدفع»).
   When a Pro subscriber taps «نزّل»: this file fetches every page of the site + the JS/CSS/fonts/data each page needs into its OWN
   cache «nursin-offline-v1» - kept apart from the Service Worker's caches (sw.js never trims or deletes it) - and sw.js falls back
   to it when the network fails, so the lessons open with no internet. Gated by NursinPro: mode «pro» (paid plan / activated code)
   or the owner (admin); a trial does NOT unlock it. No ads, no server: everything stays on the phone.
   The card lives on me.html (#meoffline). Pages are cached by URL; assets by their exact ?v= URL found in the HTML/CSS. */
(function (w, d) {
  "use strict";
  var META = "nursin_offline_v1", CACHE = "nursin-offline-v1";
  var MAX_FILE = 2 * 1024 * 1024;        // one file bigger than this is skipped (models, audio…)
  var MAX_TOTAL = 60 * 1024 * 1024;      // safety cap for the whole pack
  var PAGES = ["/", "3d.html", "404.html", "about.html", "admin.html", "cardio.html", "chat.html", "classes.html", "community.html",
    "credits.html", "discuss.html", "endo.html", "exam-prep.html", "exams.html", "friends.html", "games.html", "geri.html", "hemato.html",
    "henderson.html", "hifzi.html", "highlights.html", "homework.html", "index.html", "law.html", "learn.html", "live.html", "lt-exams.html",
    "me.html", "medsurg.html", "mgmt.html", "midterm.html", "mindmap.html", "neuro.html", "notes.html", "pharma.html", "photo-lesson.html",
    "podcast.html", "preventive.html", "privacy.html", "quality.html", "quiz.html", "rea.html", "reels.html", "study-buddy.html", "suggest.html",
    "tutor.html", "ward.html"];
  var running = false, stop = false, lastPaint = 0;

  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) w.localStorage.removeItem(k); else w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function mb(n) { return Math.round((n || 0) / 1048576 * 10) / 10; }
  function mode() { var P = w.NursinPro; try { return P && P.status ? P.status().mode : ""; } catch (e) { return ""; } }
  function paid() { var m = mode(); return m === "pro" || m === "admin"; }   // a paid plan only - not the 3-day trial

  function abs(u, base) { try { return new URL(u, base || location.href).href.split("#")[0]; } catch (e) { return ""; } }
  function same(u) { try { return new URL(u).origin === location.origin; } catch (e) { return false; } }
  function skip(u) {
    var p = u.split("?")[0];
    if (/\/sw\.js$/i.test(p)) return true;
    return /\.(?:m4a|mp3|wav|ogg|mp4|webm|glb|gltf|bin|pdf|zip|xml|txt)$/i.test(p);
  }

  /* ---------- the card (me.html #meoffline) ---------- */
  function render(pr) {
    var box = d.getElementById("meoffline"); if (!box) return;
    var m = lsGet(META), ok = paid(), h;
    h = '<h2>📥 ' + T("الدراسة بلا إنترنت", "Étudier hors ligne") + ' <span class="protag">PRO</span></h2>';
    h += '<p class="small">' + T("ينزّل دروس الموقع وصفحاته على هالفون، فيفتحوا بلا إنترنت.",
      "Télécharge les leçons du site sur ce téléphone pour les ouvrir sans internet.") + '</p>';
    if (!ok) {
      h += '<p class="small">🔒 ' + T("هيدي الميزة لمشتركي خطة الدفع.", "Cette fonction est réservée aux abonnés Pro.") + '</p>';
      h += '<p><button type="button" class="btn pri" id="ofpro">' + T("شوف خطة Pro", "Voir le plan Pro") + '</button></p>';
    } else if (running) {
      var pc = pr && pr.total ? Math.min(100, Math.round(100 * pr.done / pr.total)) : 4;
      h += '<div style="height:9px;border-radius:99px;background:rgba(127,127,127,.18);overflow:hidden;margin:8px 0"><i style="display:block;height:100%;width:' + pc + '%;background:linear-gradient(90deg,#0f766e,#16a34a);transition:width .2s"></i></div>';
      h += '<p class="small">' + (pr ? pr.done + T(" من ", " sur ") + (pr.total || "?") + " · " + mb(pr.bytes) + " MB" : "…") + '</p>';
      h += '<p><button type="button" class="btn" id="ofcancel">' + T("إلغاء", "Annuler") + '</button></p>';
    } else {
      h += '<p class="small">' + (m && m.at ? '✅ ' + T("منزّل", "Téléchargé") + ' ' + new Date(m.at).toLocaleDateString() + ' · ' + (m.n | 0) + T(" ملف", " fichiers") + ' · ' + m.mb + ' MB' : T("ما نزّلتها بعد.", "Pas encore téléchargé.")) + '</p>';
      h += '<p><button type="button" class="btn pri" id="ofgo">' + (m && m.at ? T("🔄 حدّث التنزيل", "🔄 Mettre à jour") : T("📥 نزّل للدراسة بلا إنترنت", "📥 Télécharger")) + '</button>';
      if (m && m.at) h += ' <button type="button" class="btn" id="ofdel">' + T("احذف التنزيل", "Supprimer") + '</button>';
      h += '</p><p class="small">' + T("خلي الصفحة مفتوحة لحين ما يخلص التنزيل.", "Garde la page ouverte pendant le téléchargement.") + '</p>';
    }
    box.innerHTML = h;
    var b;
    if ((b = d.getElementById("ofpro"))) b.onclick = function () { w.NursinPro.open(T("الدراسة بلا إنترنت", "Étudier hors ligne")); };
    if ((b = d.getElementById("ofgo"))) b.onclick = function () { start(); };
    if ((b = d.getElementById("ofdel"))) b.onclick = function () { del(); };
    if ((b = d.getElementById("ofcancel"))) b.onclick = function () { stop = true; };
  }
  function paint(pr, force) {
    var now = Date.now(); if (!force && now - lastPaint < 300) return; lastPaint = now; render(pr);
  }

  /* ---------- the download ---------- */
  function refs(txt, base) {
    var out = [], m, re = /(?:src|href)\s*=\s*"([^"]+)"/g, re2 = /url\(\s*["']?([^"')]+)["']?\s*\)/g;
    while ((m = re.exec(txt))) out.push(m[1]);
    while ((m = re2.exec(txt))) out.push(m[1]);
    return out.map(function (x) { return abs(x, base); }).filter(function (u) {
      return u && same(u) && !/\.html?$/i.test(u.split("?")[0]);
    });
  }

  function start() {
    if (!paid()) { try { w.NursinPro.open(T("الدراسة بلا إنترنت", "Étudier hors ligne")); } catch (e) {} return; }
    if (running) return;
    if (!w.caches) { alert(T("المتصفح ما بيدعم هالميزة.", "Ce navigateur ne la supporte pas.")); return; }
    if (w.navigator && navigator.onLine === false) { alert(T("ما في إنترنت هلق - اتصل وجرّب من جديد.", "Pas de connexion - reconnecte-toi puis réessaie.")); return; }
    running = true; stop = false;
    var prog = { done: 0, total: 0, bytes: 0, fail: 0 };
    paint(prog, true);
    var cache, queue = [], seen = {};
    caches.delete(CACHE).then(function () { return caches.open(CACHE); }).then(function (c) {
      cache = c;
      PAGES.forEach(function (p) { var u = abs(p); if (u && same(u) && !seen[u]) { seen[u] = 1; queue.push({ u: u, text: true }); } });
      prog.total = queue.length;
      return step();
    }).then(function () {
      running = false;
      if (stop) {                     // cancelled: keep nothing half-done (a partial pack would open some lessons only)
        return caches.delete(CACHE).then(function () { stop = false; lsSet(META, null); paint(null, true); });
      }
      lsSet(META, { at: Date.now(), n: prog.done, mb: mb(prog.bytes), fail: prog.fail });
      paint(null, true);
      if (prog.fail) setTimeout(function () { alert(T("خلص التنزيل بس فشل " + prog.fail + " ملف (شبكة متقطّعة؟). جرّب «حدّث التنزيل» من جديد.", "Téléchargement fini, " + prog.fail + " fichiers ont échoué (réseau instable ?). Réessaie avec « Mettre à jour ».")); }, 60);
    }).catch(function (e) { running = false; paint(null, true); console.warn("nursin offline", e); });

    function step() {
      if (stop || !queue.length) return Promise.resolve();
      var it = queue.shift();
      return grab(cache, it.u, prog, it.text).then(function (txt) {
        if (txt) refs(txt, it.u).forEach(function (r) {
          if (seen[r] || skip(r)) return;
          seen[r] = 1; queue.push({ u: r, text: /\.css$/i.test(r.split("?")[0]) }); prog.total++;
        });
        return step();
      });
    }
    function grab(c, u, pr, wantText) {
      return fetch(u, { cache: "no-store", credentials: "same-origin" }).then(function (res) {
        if (!res.ok) throw new Error("http " + res.status);
        var len = +(res.headers.get("content-length") || 0);
        if ((len && len > MAX_FILE) || pr.bytes + len > MAX_TOTAL) return null;
        var txtP = wantText ? res.clone().text() : Promise.resolve(null);
        return txtP.then(function (txt) {
          return res.clone().blob().then(function (bl) {
            if (bl.size > MAX_FILE || pr.bytes + bl.size > MAX_TOTAL) return null;
            pr.bytes += bl.size;
            return c.put(u, res).then(function () { pr.done++; paint(pr); return txt; });
          });
        });
      }).catch(function () { pr.fail++; paint(pr); return null; });
    }
  }

  function del() {
    if (running || !w.caches) return;
    caches.delete(CACHE).then(function () { lsSet(META, null); paint(null, true); });
  }

  function boot() {
    if (!d.getElementById("meoffline")) return;
    render();
    d.addEventListener("nursin:pro", function () { render(); });
  }
  w.NursinOffline = { start: start, del: del, CACHE: CACHE, META: META, PAGES: PAGES };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(window, document);
