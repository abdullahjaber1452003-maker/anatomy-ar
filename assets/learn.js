/* 📖 «وضع التعلّم» — the lesson part paragraph by paragraph, a question after each one, then «🏁 كويز شامل» — 31f (Abdullah, Nov 8 2026
   7:31 + 7:34 PM: «بالمسار محطوط كمّل درس الجودة، بس ما بدي فوت عالدرس. بدي يطلع فقرة فقرة من الجزء وكل فقرة كويز عليها متل ما منحل كويز،
   وبالآخر كويز شامل، بدل ما اضطر فوت عالدرس وقاعد اقرأه»).
   learn.html?u=<the part's href, e.g. quality.html#q2-p3> — opened by «🧭 مسار اليوم» (assets/home.js inlineHref) in the path sheet.
   • The text is the lesson's OWN text, verbatim: the lesson page is loaded in a hidden same-origin frame (?embed=1: no ads, no tours, no
     popups), its ✂️ part is read once drawn (assets/lessons.js splitPage) and cut into paragraphs at its own blocks (headings and labels stay
     with the block they introduce; nothing is rewritten). Pure: blocks() / chunk() (tests).
   • One question per paragraph: the part's bank questions (assets/partq-data.js PARTQ.map, else the lesson's) matched to the paragraph whose
     words they share most (rare words / French terms weigh more) — today's wording (NURSIN_QV). A paragraph no bank question fits gets a
     grounded one built from ITS text only: a French term to fill in, an item of its list, or one of its own words (distractors only from the
     same part, the right answer never the longest, its position spread a/b/c). Pure: mapQs() / gen() / plan() (tests).
   • Wrong → the paragraph comes back with the words highlighted + the explanation (+ «ليش غلط؟» for a bank question); every question comes back
     in «🏁 كويز شامل» (another wording when the question has one). Answers feed NursinSRS / Weak / NURSIN_QV / «nursin:answer» like the quiz;
     a generated question that was missed sends the bank question nearest to its paragraph to 🔁. The end: NursinStudy.activity("quiz"),
     the part marked read (the path step ticks ✅ — «nursin:goal-done» goes up to home), and «كمّل من وين وقفت» moves to the next part.
   • Where he stopped: localStorage nursin_learn_v1 {href: {i, ph, ans, fin, ts}} (≤ 30 parts). No ads on learn.html. ES5 (iOS 12). */
(function (w, d) {
  "use strict";
  var K = "nursin_learn_v1", MIN = 200, MAX = 720, BIG = 900, L3 = "abcd", mPick = [];
  function isMulti(q) { return !!(q && (Array.isArray(q.a) || q.multi)); }
  function ansArr(q) { return Array.isArray(q.a) ? q.a.slice().sort(function (a, b) { return a - b; }) : [q.a]; }
  function isOkPick(q, k) {
    if (!isMulti(q)) return k === q.a;
    if (!Array.isArray(k)) return false;
    var a = ansArr(q);
    if (k.length !== a.length) return false;
    var ks = k.slice().sort(function (x, y) { return x - y; });
    for (var i = 0; i < a.length; i++) if (ks[i] !== a[i]) return false;
    return true;
  }
  function ansLet(q) { return ansArr(q).map(function (i) { return L3.charAt(i); }).join(" + "); }
  var ansCache = {}, ansFail = {};
  function applyAns(q, r) {
    if (!q || !r) return;
    if (r.a != null) { q.a = r.a; q._srv = 1; }
    if (typeof r.x === "string") q.x = r.x;
    if (r.why) q.why = r.why;
  }
  function hydrateQ(q, pick) {
    if (!q) return Promise.reject({});
    if (q.gen) return Promise.resolve({ right: isOkPick(q, pick), local: 1 });
    if (q.a != null) return Promise.resolve({ right: isOkPick(q, pick), a: q.a, x: q.x || "" });
    if (!q.id) return Promise.reject({ ar: "ما قدرنا نتحقّق من الجواب هلّق." });
    if (ansCache[q.id]) { applyAns(q, ansCache[q.id]); return Promise.resolve({ right: isOkPick(q, pick), a: q.a, x: q.x || "" }); }
    var N = w.Nursin;
    if (!N || typeof N.checkAnswer !== "function") return Promise.reject({ ar: "ما قدرنا نتحقّق من الجواب هلّق." });
    var pk = (pick == null || typeof pick !== "number") ? -1 : pick;
    return N.checkAnswer(q.id, pk).then(function (r) {
      r = r || {};
      if (r.a != null) ansCache[q.id] = { a: r.a, x: typeof r.x === "string" ? r.x : "", why: r.why || null };
      applyAns(q, r);
      return r;
    }, function (e) {
      return Promise.reject(e || { ar: "ما قدرنا نتحقّق من الجواب هلّق." });
    });
  }
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() && fr ? fr : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul ? Math.imul(h, 16777619) : (h * 16777619) | 0; } return h >>> 0; }

  /* ---------------- text ---------------- */
  var ENT = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " ", "&#160;": " " };
  function textOf(h) { return String(h || "").replace(/<(br|\/p|\/li|\/tr|\/h\d|\/div)[^>]*>/gi, " $& ").replace(/<[^>]+>/g, " ").replace(/&[#a-z0-9]+;/gi, function (m) { return ENT[m] || " "; }).replace(/\s+/g, " ").trim(); }
  function norm(s) {
    s = String(s || "").toLowerCase();
    try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return s.replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  }
  var STOP = {};
  ("في من على الى عن مع او و ثم ان انه انها هو هي هم هذا هذه ذلك تلك التي الذي الذين ما لا لم لن قد كل بعض اي غير بين عند حتى اذا كان كانت يكون تكون " +
   "بس شو هيدا هيدي هول يلي اللي فيه فيها منه منها عليه عليها لها له بها به هناك هنا ايضا كما مثل خلال حسب نحو ضمن دون الا وهو وهي " +
   "le la les de des du un une et ou en au aux par pour sur dans avec est sont qui que ce ces se sa son ses il elle ils on pas plus the of and to in is").split(" ").forEach(function (x) { STOP[x] = 1; });
  function toks(s) {
    var out = [], a = norm(textOf(s)).split(/[^a-z0-9\u0621-\u064A]+/);
    for (var i = 0; i < a.length; i++) {
      var t = a[i]; if (!t || STOP[t]) continue;
      if (/^[\u0621-\u064A]/.test(t)) { if (t.length > 4 && /^(ال|وال|بال|لل|كال|فال)/.test(t)) t = t.replace(/^(وال|بال|كال|فال|ال|لل)/, ""); if (t.length > 4 && /(ات|ين|ون)$/.test(t)) t = t.slice(0, -2); if (t.length > 4 && /ه$/.test(t)) t = t.slice(0, -1); }
      else if (t.length > 4 && /s$/.test(t)) t = t.slice(0, -1);
      if (t.length < 3 || STOP[t]) continue;
      out.push(t);
    }
    return out;
  }
  function isLat(t) { return /^[a-z]/.test(t); }

  /* ---------------- blocks: the top-level elements of a lesson body (string, so the tests run without a DOM) ---------------- */
  var VOID = { br: 1, img: 1, hr: 1, input: 1, source: 1, wbr: 1, meta: 1, link: 1, col: 1, area: 1, embed: 1, track: 1 };
  function blocks(html) {
    var out = [], s = String(html || ""), re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?(\/?)>|<!--[\s\S]*?-->/g, m, depth = 0, start = 0, tag = "", open = "", last = 0;
    function textBlock(a, b) { var t = s.slice(a, b); if (textOf(t)) out.push({ tag: "#text", open: "", html: t, text: textOf(t) }); }
    while ((m = re.exec(s))) {
      if (m[0].indexOf("<!--") === 0) continue;
      var close = m[1] === "/", nm = m[2].toLowerCase(), self = m[3] === "/" || VOID[nm];
      if (depth === 0) {
        if (close) continue;
        textBlock(last, m.index);
        if (self) { out.push({ tag: nm, open: m[0], html: m[0], text: "" }); last = re.lastIndex; continue; }
        depth = 1; start = m.index; tag = nm; open = m[0]; continue;
      }
      if (self) continue;
      if (!close) { depth++; continue; }
      depth--;
      if (depth === 0) { var h = s.slice(start, re.lastIndex); out.push({ tag: tag, open: open, html: h, text: textOf(h) }); last = re.lastIndex; }
    }
    if (depth === 0) textBlock(last, s.length); else { var h2 = s.slice(start); out.push({ tag: tag, open: open, html: h2, text: textOf(h2) }); }
    return out;
  }
  function inner(b) { var h = b.html, i = h.indexOf(">"), j = h.lastIndexOf("</"); return i > -1 && j > i ? h.slice(i + 1, j) : ""; }
  // not lesson text: the quiz links / buttons / widgets the page adds around a lesson
  var UI_TXT_RE = /اسأل عثمان|اشرحلي هالجزء|ليش هالجواب صح|شو ممكن يجي بالامتحان|كويز هالجزء|الورقة البيضا|علِّم عثمان|أدوات إضافية|ثبّت هالجزء|خلاصة ليلة الامتحان|👨‍🏫|🧑‍🏫/i;
  function junk(b) {
    if (/^(script|style|button|summary|noscript|iframe|svg|form|input|select|textarea|nav|template)$/.test(b.tag)) return true;
    if (/class="[^"]*\b(lqz|pqz|partq|adx|ad-slot|glk-card|glk-ad|glk-or|nlrow|rtrow|rtmore|oxq|wxb|askslot|nbtn|hlbar|ntbar|rvbar|lsum|lnav|lmore|tbtn|cvbar|ptool|lfoot|pask-qrow|pask-box|pask-chips|pask-form|pask-ans|pask-qbtn|pask-chip|quickcheat)\b/.test(b.open)) return true;
    if (/\bhidden\b|aria-hidden="true"|data-learnskip/.test(b.open)) return true;
    // Dec 15 2026 (Abdullah: «احذف أي سؤال عم يسألك عن شي مش من الدرس أساساً»): the source-note boxes
    // («📄 من ملف … إعداد الأستاذة …») and the sub-intro are not lesson content → never make a question from them.
    if (/(^|\s)subintro(\s|")/.test(b.open)) return true;
    if (/\bbox\b/.test(b.open) && /من ملف|إعداد (الأستاذة|المعلمة|الأستاذ)|Support de cours|بنفس كلمات الملف/.test(b.text || "")) return true;
    if (b.text && UI_TXT_RE.test(b.text) && b.text.length < 220) return true;
    if (!b.text && !/^(img|table|figure|svg)$/.test(b.tag) && !/<img\b/i.test(b.html)) return true;
    return false;
  }
  function isLead(b) {   // a heading / a label: it goes WITH the block after it
    if (/^h[1-6]$/.test(b.tag)) return true;
    if (/class="[^"]*\bqlab\b/.test(b.open)) return true;
    return b.tag !== "ul" && b.tag !== "ol" && b.tag !== "table" && b.text.length <= 70 && /[:：]\s*$/.test(b.text);
  }
  function flat(bl) {   // a big wrapper (a card, a section) is read as its own blocks
    var out = [];
    bl.forEach(function (b) {
      if (junk(b)) return;
      if (/^(div|section|article|details|blockquote|main|aside|figure)$/.test(b.tag) && b.text.length > BIG) {
        var kids = blocks(inner(b)); if (kids.filter(function (k) { return !junk(k); }).length >= 2) { flat(kids).forEach(function (k) { out.push(k); }); return; }
      }
      out.push(b);
    });
    return out;
  }
  /* paragraphs: consecutive blocks, ≈ MIN–MAX letters each; a heading / label opens a new paragraph when the current one is long enough */
  function chunk(bl) {
    var B = flat(bl), out = [], cur = null, lead = [];
    function close() { if (cur && cur.text) out.push(cur); cur = null; }
    function add(b) {
      if (!cur) cur = { html: "", text: "", head: "", bt: [] };
      cur.html += b.html; cur.text = (cur.text + " " + b.text).trim(); cur.bt.push(b.text);
      if (/^h[1-6]$/.test(b.tag) || /qlab/.test(b.open)) cur.head = cur.head || b.text;
    }
    B.forEach(function (b) {
      if (isLead(b)) {
        if (cur && cur.text.length >= MIN * 0.6 && !lead.length) close();
        lead.push(b); return;
      }
      if (cur && cur.text.length >= MIN && cur.text.length + b.text.length > MAX) close();
      if (cur && cur.text.length >= MIN && lead.length) close();
      lead.forEach(add); lead = []; add(b);
      if (cur.text.length >= MAX) close();
    });
    if (lead.length) { lead.forEach(add); lead = []; }
    close();
    // a tiny last paragraph joins the one before
    if (out.length > 1 && out[out.length - 1].text.length < MIN / 3) { var z = out.pop(), y = out[out.length - 1]; y.html += z.html; y.text += " " + z.text; y.bt = y.bt.concat(z.bt); }
    out.forEach(function (p, i) { p.i = i; });
    return out;
  }

  /* ---------------- questions ---------------- */
  function idf(paras) {
    var df = {}, n = paras.length;
    paras.forEach(function (p) { var seen = {}; (p.tk || (p.tk = toks(p.html))).forEach(function (t) { if (!seen[t]) { seen[t] = 1; df[t] = (df[t] || 0) + 1; } }); });
    return function (t) { return df[t] ? Math.log(1 + n / df[t]) * (isLat(t) ? 1.6 : 1) : 0; };
  }
  function qText(q) {
    var ans = "";
    if (q.a != null && !Array.isArray(q.a)) ans = (q.o0 || q.o || [])[q.a] || "";
    else if (q.a == null) ans = (q.o || []).join(" ");
    return [q.q0 || q.q, ans, q.x || ""].join(" ");
  }
  function fitsPara(q, p) {
    var set = {}, hits = 0, seen = {};
    (p.tk || (p.tk = toks(p.html))).forEach(function (t) { set[t] = 1; });
    toks(qText(q)).forEach(function (t) { if (!seen[t] && set[t]) { seen[t] = 1; hits++; } });
    if (hits < 2) return false;
    var ans = (q.o0 || q.o || [])[q.a] || "";
    var aToks = toks(ans);
    if (aToks.length && !aToks.some(function (t) { return !!set[t]; })) return false;
    return true;
  }
  function score(q, p, W) {
    if (!fitsPara(q, p)) return 0;
    var set = {}, s = 0, n = 0; (p.tk || (p.tk = toks(p.html))).forEach(function (t) { set[t] = 1; });
    var seen = {}; toks(qText(q)).forEach(function (t) { if (seen[t]) return; seen[t] = 1; n++; if (set[t]) s += W(t); });
    return n ? s / Math.sqrt(n) : 0;
  }
  // each paragraph → the bank question that fits it best (each question used once; below TH = none)
  function mapQs(paras, bank, TH) {
    TH = TH == null ? 1.85 : TH;
    var W = idf(paras), pairs = [], out = paras.map(function () { return null; }), used = {};
    (bank || []).forEach(function (q, qi) { if (!q || !q.o || Array.isArray(q.a)) return; paras.forEach(function (p, pi) { var sc = score(q, p, W); if (sc >= TH) pairs.push([sc, qi, pi]); }); });
    pairs.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; });
    pairs.forEach(function (x) { if (out[x[2]] || used[x[1]]) return; out[x[2]] = bank[x[1]]; used[x[1]] = 1; });
    return out;
  }
  function sentences(text) { if (text && text.bt) return [].concat.apply([], text.bt.map(sentences)); return String(text).split(/(?:[.!؟?؛;]\s+|\s[•·]\s|\n)/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length >= 35 && s.length <= 240 && !UI_TXT_RE.test(s) && !/[؟?]\s*$/.test(s); }); }
  var LATRE = /[A-Za-zÀ-ÖØ-öø-ÿŒœ][A-Za-zÀ-ÖØ-öø-ÿŒœ'’\-]{2,}(?:\s+(?:de|du|des|d'|la|le|à|et|en|l')?\s*[A-Za-zÀ-ÖØ-öø-ÿŒœ][A-Za-zÀ-ÖØ-öø-ÿŒœ'’\-]{2,}){0,2}/g;
  var LSTOP = /^(le|la|les|des|une|est|sont|pour|avec|dans|par|qui|que|the|and|ou|et)$/i;
  function latTerms(text) { var m = String(text).match(LATRE) || [], out = [], seen = {}; m.forEach(function (t) { t = t.replace(/[\-']+$/, "").trim(); if (t.length < 4 || LSTOP.test(t) || seen[t.toLowerCase()]) return; seen[t.toLowerCase()] = 1; out.push(t); }); return out; }
  var JUNK_LI = /^(وغيرها|غيرها|وغيره|الخ|إلخ|إلى آخره|مثلا|مثلاً|أمثلة|ملاحظة|تقارير|إدارة|تحليل|نعم|لا|etc\.?)[\s.،؛:؟!]*$/i;
  function items(html) {
    var m = String(html).match(/<li\b[^>]*>[\s\S]*?<\/li>/gi) || [];
    return m.map(textOf).filter(function (t) {
      if (!t || t.length < 14 || t.length > 95 || UI_TXT_RE.test(t)) return false;
      if (/[؟?]\s*$/.test(t) || JUNK_LI.test(t)) return false;
      var ws = t.split(/\s+/).filter(Boolean);
      return ws.length >= 2 || latTerms(t).length > 0;
    });
  }
  var GENERIC_HD = /^(?:[\u2600-\u27BF\uFE0F\u200D]|[\uD83C-\uDBFF][\uDC00-\uDFFF]|\s)*(?:contre[- ]?indications?|indications?|effets?\s*(?:ind[eé]sirables|secondaires)?|surveillance|m[eé]canisme(?:\s+d'action)?|posologie|traitement|diagnostic|sympt[oô]mes|signes|complications?|causes?|pr[eé]vention|d[eé]finition|soins(?:\s+infirmiers)?|r[oô]le\s+infirmier|موانع\s+الاستعمال|دواعي\s+الاستعمال|الاستعمالات|الأعراض\s+الجانبية|الآثار\s+الجانبية|المراقبة|مراقبة\s+الممرض(?:ة)?|آلية\s+العمل|الجرعة|العلاج|التشخيص|الأعراض|العلامات|المضاعفات|الأسباب|الوقاية|التعريف|العناية|ملاحظة|ملاحظات|انتبه|أمثلة|نصائح)(?:[\s:：\-\/–—]*(?:contre[- ]?indications?|indications?|effets?\s*(?:ind[eé]sirables|secondaires)?|surveillance|m[eé]canisme|posologie|traitement|diagnostic|sympt[oô]mes|complications?|causes?|pr[eé]vention|موانع\s+الاستعمال|دواعي\s+الاستعمال|الاستعمالات|الأعراض\s+الجانبية|الآثار\s+الجانبية|المراقبة|آلية\s+العمل|الجرعة|العلاج|التشخيص|الأعراض|المضاعفات|الأسباب|الوقاية))?[\s:：\-\/–—]*$/i;
  function isGenericHd(s) {
    var clean = String(s || "").replace(/[\u2600-\u27BF\uFE0F\u200D]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, " ").replace(/\s+/g, " ").trim();
    return !clean || GENERIC_HD.test(clean);
  }
  function headBefore(html, itemText, fallbackTitle) {
    var s = String(html || ""), idx = norm(s).indexOf(norm(itemText));
    var cutPos = s.indexOf(itemText.slice(0, 14));
    var before = cutPos > 0 ? s.slice(0, cutPos) : (idx > 0 ? s.slice(0, idx) : "");
    var ms = before.match(/<(?:h[1-5]|b|strong)[^>]*>([\s\S]*?)<\/(?:h[1-5]|b|strong)>/gi) || [];
    var firstHd = "", parentHd = "";
    for (var i = ms.length - 1; i >= 0; i--) {
      var hd = textOf(ms[i]).replace(/[:：\s]+$/, "").trim();
      if (hd.length < 3 || hd.length > 75 || /[؟?]$/.test(hd) || UI_TXT_RE.test(hd)) continue;
      if (!firstHd) {
        firstHd = hd;
        if (!isGenericHd(hd)) return hd;
      } else if (!isGenericHd(hd) && norm(hd) !== norm(firstHd)) {
        parentHd = hd;
        break;
      }
    }
    var fb = String(fallbackTitle || "").replace(/\s+/g, " ").trim();
    if (fb && fb.length > 65) fb = fb.slice(0, 63) + "…";
    if (firstHd && isGenericHd(firstHd)) {
      var p = parentHd || fb;
      return p ? (p + " — " + firstHd) : "";
    }
    return firstHd || fb || "";
  }
  var TRIV_AR = {};
  ("الاراء الانفتاح البناء التكنولوجي بالامتحان اشرحلي ببساطه هالجزء الجواب السؤال الامتحان ملاحظه امور الامور الناس العالم بشكل خلال بسبب نتيجه ايضا يمكن يجب تكون يكون مختلفه متعدده اساسيه رئيسيه مهمه كثيره كبيره صغيره جديده قديمه اخري الاخرين المختلفه التاليه السابقه المتعدده الاخري المعاصره المستقبليه الممكنه الحديثه العامه الخاصه الاجتماعيه الثقافيه الاقتصاديه السياسيه الشخصيه الطبيعيه اليوميه العالميه المحليه الوطنيه الاقليميه مجموعه العديد الكثير البعض الجميع الافراد الاشخاص الحياه المجتمع بشكلها عموما خصوصا غالبا احيانا دائما غالبيه معظمها بعضها جميعها وغيرها وذلك كذلك عندما بينما حيثما لذلك لهذا عليه عليها اليها منها فيها لها له بهم بها").split(" ").forEach(function (x) { TRIV_AR[x] = 1; });
  function arWords(text) {
    var m = String(text).match(/[\u0621-\u064A]{6,}/g) || [], out = [], seen = {};
    m.forEach(function (t) {
      if (seen[t] || /^و/.test(t)) return;
      var nt = norm(t), st0 = nt.replace(/^(ال|بال|لل|كال|فال)/, "");
      if (STOP[nt] || STOP[st0] || TRIV_AR[nt] || TRIV_AR[st0]) return;
      seen[t] = 1; out.push(t);
    });
    return out;
  }
  function has(text, t) { return norm(text).indexOf(norm(t)) > -1; }
  // the right answer never the longest, distractors of a near length, all different, none present in the paragraph
  function pickD(ans, pool, ptext, seed) {
    var c = [], seen = {}; seen[norm(ans)] = 1;
    pool.forEach(function (x) { var k = norm(x); if (seen[k] || has(ptext, x) || k.indexOf(norm(ans)) > -1 || norm(ans).indexOf(k) > -1) return; seen[k] = 1; c.push(x); });
    if (c.length < 2) return null;
    c.sort(function (a, b) { return Math.abs(a.length - ans.length) - Math.abs(b.length - ans.length) || (hash(a + seed) - hash(b + seed)); });
    var longer = c.filter(function (x) { return x.length > ans.length; });
    if (!longer.length) return null;
    var d1 = longer[0], n1 = norm(d1), d2 = c.filter(function (x) { var k = norm(x); return x !== d1 && k.indexOf(n1) < 0 && n1.indexOf(k) < 0; })[0];
    return d2 ? [d1, d2] : null;
  }
  function place(ans, ds, pos) { var o = ds.slice(0, 2); o.splice(pos, 0, ans); return { o: o, a: pos }; }
  function cut(s, t) { var i = norm(s).indexOf(norm(t)); if (i < 0) return null; return s.slice(0, i) + "____" + s.slice(i + t.length); }
  /* a question from THIS paragraph's text only. paras = the part's paragraphs (distractor pool), k = which form to try first (0, 1, 2…) */
  function gen(paras, pi, pos, k, key) {
    var p = paras[pi], text = p.text, others = paras.filter(function (x, j) { return j !== pi; }), seed = (key || "") + pi + ":" + (k | 0), tries = [];
    var S = sentences(p);
    var pCtx = (p.head && !isGenericHd(p.head)) ? p.head : (X && X.n ? X.n : "");
    // ① a French / medical term of the paragraph
    tries.push(function () {
      var pool = [], ts = latTerms(text); others.forEach(function (o) { latTerms(o.text).forEach(function (t) { pool.push(t); }); });
      for (var i = 0; i < ts.length; i++) {
        var t = ts[(i + (k | 0)) % ts.length], s = S.filter(function (x) { return has(x, t) && x.length > t.length + 22; })[0]; if (!s) continue;
        var ds = pickD(t, pool, text, seed); if (!ds) continue; var q = cut(s, t); if (!q) continue;
        var pl = place(t, ds, pos); return { q: T("كمّل المصطلح الصح من الفقرة: «", "Complète le terme exact : « ") + q + T("»", " »"), o: pl.o, a: pl.a, src: s, hit: [t], form: "term" };
      }
      return null;
    });
    // ② multi-select (check all that apply) from its list when >=2 valid items exist and clear subject context exists
    tries.push(function () {
      var mine = items(p.html), pool = []; if (mine.length < 2) return null;
      others.forEach(function (o) { items(o.html).forEach(function (t) { pool.push(t); }); });
      var cleanPool = pool.filter(function (x) { return mine.indexOf(x) < 0 && !has(text, x); });
      if (cleanPool.length >= 1) {
        var i1 = ((k | 0) + hash(seed)) % mine.length, i2 = (i1 + 1) % mine.length;
        var t1 = mine[i1], t2 = mine[i2];
        var hd = headBefore(p.html, t1, pCtx);
        if (!hd) return null;
        var d1 = cleanPool[hash(seed + "d1") % cleanPool.length];
        var d2 = cleanPool.length > 1 ? cleanPool[(hash(seed + "d1") + 1) % cleanPool.length] : null;
        var raw = [{ t: t1, ok: 1 }, { t: t2, ok: 1 }, { t: d1, ok: 0 }];
        if (d2 && norm(d2) !== norm(d1)) raw.push({ t: d2, ok: 0 });
        raw.sort(function (a, b) { return hash(a.t + seed) - hash(b.t + seed); });
        var o = raw.map(function (x) { return x.t; }), a = [];
        raw.forEach(function (x, idx) { if (x.ok) a.push(idx); });
        var qq = T("☑️ اختار كل الإجابات الصح — حسب «" + hd + "»، أي نقاط مذكورة؟", "☑️ Choisis toutes les bonnes réponses (« " + hd + " ») :");
        return { q: qq, o: o, a: a, multi: 1, src: t1 + " + " + t2, hit: [t1, t2], form: "item" };
      }
      return null;
    });
    // ③ core Arabic concept word (only from substantive sentences, never trivial fillers)
    tries.push(function () {
      var pool = [], mine = arWords(text).filter(function (t) { return !others.some(function (o) { return has(o.text, t); }); });
      others.forEach(function (o) { arWords(o.text).forEach(function (t) { if (!has(text, t)) pool.push(t); }); });
      for (var i = 0; i < mine.length; i++) {
        var t = mine[(i + (k | 0) + hash(seed)) % mine.length], s = S.filter(function (x) { return x.length >= 50 && x.indexOf(t) > -1; })[0]; if (!s) continue;
        var ds = pickD(t, pool, text, seed); if (!ds) continue;
        var pl = place(t, ds, pos);
        var qSent = s.replace(t, "____");
        if (pCtx && norm(qSent).indexOf(norm(pCtx).slice(0, 8)) < 0) qSent = "[" + pCtx + "] " + qSent;
        return { q: T("كمّل المفهوم الصح: «", "Complète le concept clé : « ") + qSent + T("»", " »"), o: pl.o, a: pl.a, src: s, hit: [t], form: "word" };
      }
      return null;
    });
    // Always prefer real medical/French terms (0) and real list items (1) before Arabic blanks (2)
    var order = (k | 0) % 2 === 0 ? [0, 1, 2] : [1, 0, 2];
    for (var j = 0; j < order.length; j++) { var g = tries[order[j]](); if (g) { g.id = "lg-" + (key || "x") + "-" + pi + "-" + (k | 0); g.gen = 1; g.x = T("بالفقرة: «", "Dans le paragraphe : « ") + g.src + T("»", " »"); return g; } }
    // ④ fallback for list-like paragraphs with no long sentence / French term / item list: true-or-false from the paragraph's own text
    var flat = String(text || "").replace(/\s+/g, " ").trim();
    if (!flat) return null;
    var s0 = (S[0] || flat).replace(/\s+/g, " ").trim().slice(0, 160);
    return { q: T("صح ولا غلط حسب الفقرة؟ «", "Vrai ou faux ? « ") + s0 + T("»", " »"), o: [T("✅ صح", "✅ Vrai"), T("❌ غلط", "❌ Faux")], a: 0, src: s0, hit: [], form: "tf", gen: 1, id: "lg-" + (key || "x") + "-" + pi + "-" + (k | 0), x: T("هيدي المعلومة مذكورة بالفقرة.", "C'est mentionné dans le paragraphe.") };
  }
  // positions a/b/c spread over the part: a different spot each paragraph, rotated by the part
  function posOf(key, i) { return (hash(key) + i) % 3; }
  /* the whole plan of a part: one question per paragraph (bank first, else generated) */
  function plan(paras, bank, key) {
    var m = mapQs(paras, bank);
    return paras.map(function (p, i) { return m[i] ? m[i] : gen(paras, i, posOf(key, i), 0, key); });
  }
  // «🏁 كويز شامل»: every paragraph's question again, in another wording where there is one, order mixed (seeded)
  function variant(q, paras, pi, key) {
    if (q.gen) {
      for (var t = 1; t <= 3; t++) {
        var g = gen(paras, pi, (posOf(key, pi) + t) % 3, t, key + ":" + t);
        if (g && g.form !== "tf" && norm(g.q) !== norm(q.q)) return g;
      }
      var r = reshuffle(q, key);
      if (r.q && r.q.indexOf("🔁") < 0) r.q = T("🔁 بصيغة تانية لتثبيت الفهم: ", "🔁 Autre formulation : ") + r.q;
      return r;
    }
    var Q = w.NURSIN_QV, ws = [{ q: q.q0 != null ? q.q0 : q.q, o: q.o0 || q.o }].concat((q.v || []).map(function (v) { return { q: v.q, o: v.o && v.o.length === (q.o0 || q.o).length ? v.o : (q.o0 || q.o) }; }));
    var cur = q.qvi | 0, j = ws.length > 1 ? (cur + 1) % ws.length : 0;
    if (FR() && Q) j = 0;
    var c = {}, k; for (k in q) if (Object.prototype.hasOwnProperty.call(q, k)) c[k] = q[k];
    c.q = ws[j].q; c.o = ws[j].o.slice(); c.vw = j !== cur ? 1 : 0;
    c = reshuffle(c, key);
    if (!c.vw && c.q && c.q.indexOf("🔁") < 0) c.q = T("🔁 تأكيد الإتقان (بترتيب جديد): ", "🔁 Vérification : ") + c.q;
    return c;
  }
  function reshuffle(q, key) { var c = {}, k; for (k in q) c[k] = q[k]; if (!q.o || q.o.length < 3 || q.a == null || q._srv) return c; if (Array.isArray(q.a)) { var idxs = q.o.map(function (_, i) { return i; }); idxs.sort(function (a, b) { return hash(q.o[a] + key + 'm') - hash(q.o[b] + key + 'm'); }); c.o = idxs.map(function (i) { return q.o[i]; }); c.a = []; idxs.forEach(function (orig, ni) { if (q.a.indexOf(orig) > -1) c.a.push(ni); }); c.a.sort(function (a, b) { return a - b; }); return c; } var pos = (q.a + 1 + (hash(key) % 2)) % q.o.length, ans = q.o[q.a], ds = q.o.filter(function (x, i) { return i !== q.a; }); var pl = place(ans, ds, pos); c.o = pl.o; c.a = pl.a; return c; }
  function finalSet(qs, paras, key) {
    var out = qs.map(function (q, i) { var v = variant(q, paras, i, key); v._p = i; return v; });
    out.sort(function (a, b) { return hash(key + a._p) - hash(key + b._p); });
    return out;
  }

  function mapQsMulti(paras,bank,TH){TH=TH==null?1.65:TH;var W=idf(paras),out=paras.map(function(){return[];});(bank||[]).forEach(function(q){if(!q||!q.o||Array.isArray(q.a))return;var bi=-1,bs=0;paras.forEach(function(p,pi){var sc=score(q,p,W);if(sc>bs){bs=sc;bi=pi;}});if(bi>=0&&bs>=TH&&out[bi].length<4)out[bi].push(q);});return out;}function planMulti(paras,bank,key){var m=mapQsMulti(paras,bank);var usedBank={};m.forEach(function(arr){arr.forEach(function(q){if(q&&q.id)usedBank[q.id]=1;});});var unusedBank=(bank||[]).filter(function(q){return q&&q.o&&!Array.isArray(q.a)&&!usedBank[q.id];});return paras.map(function(p,i){var list=m[i].slice(),seen={};list.forEach(function(q){seen[norm(q.q)]=1;if(q.o&&q.o[q.a])seen[norm(q.o[q.a])]=1;});var tg=list.length>=2?list.length:2;for(var k=0;list.length<tg&&k<8;k++){var g=gen(paras,i,(posOf(key,i)+list.length)%3,k,key);if(!g)break;if(list.length>=1&&g.form==="word")continue;var ak=norm(g.o[g.a]||""),qk=norm(g.q||"");if(seen[qk]||(ak&&seen[ak]))continue;seen[qk]=1;if(ak)seen[ak]=1;list.push(g);}if(!list.length&&unusedBank.length){list.push(unusedBank.shift());}if(!list.length){var S0=sentences(p);var s0=S0[0]||(p.text||"").slice(0,180);var ctx0=(p.head&&!isGenericHd(p.head))?p.head:(X&&X.n?X.n:"");if(ctx0&&norm(s0).indexOf(norm(ctx0).slice(0,8))<0)s0="["+ctx0+"] "+s0;list.push({id:"lg-"+(key||"x")+"-"+i+"-tf",gen:1,form:"tf",q:T("صح ولا غلط حسب الفقرة؟ «","Vrai ou faux ? « ")+s0+T("»"," »"),o:[T("✅ صح","✅ Vrai"),T("❌ غلط","❌ Faux")],a:0,src:s0,hit:[],x:T("هيدي المعلومة مذكورة بالفقرة.","C'est mentionné dans le paragraphe.")});}return list;});}function finalSetMulti(qSets,paras,key){var out=[],r,i,mx=Math.max(paras.length,12);for(r=0;out.length<mx&&r<4;r++){for(i=0;i<qSets.length&&out.length<mx;i++){if(qSets[i][r]){var v=variant(qSets[i][r],paras,i,key+":"+r);v._p=i;v._qi=r;out.push(v);}}}out.sort(function(a,b){return hash(key+a._p+":"+a._qi)-hash(key+b._p+":"+b._qi);});return out;} /* ---------------- where he stopped ---------------- */
  function st(u, all) { all = all || lsGet(K) || {}; var s = all[u]; return s && typeof s === "object" ? s : { i: 0, ph: "p", ans: {}, fin: {}, ts: 0 }; }
  function put(u, s, all) {
    all = all || lsGet(K) || {}; s.ts = Date.now(); all[u] = s;
    var ks = Object.keys(all); if (ks.length > 30) ks.sort(function (a, b) { return (all[a].ts || 0) - (all[b].ts || 0); }).slice(0, ks.length - 30).forEach(function (z) { delete all[z]; });
    lsSet(K, all); return all;
  }
  /* resume: the first paragraph not answered yet (or the final quiz / the end) */
  function resumeAt(s, n) {
    if (!s) return { i: 0, ph: "p" };
    if (s.ph === "done") return { i: n, ph: "done" };
    if (s.ph === "fin" || s.ph === "fq") return { i: n, ph: "fin", f: Object.keys(s.fin || {}).length };
    var i = Math.max(0, Math.min(n - 1, s.i | 0)); return { i: i, ph: (s.ans || {})[i] != null ? "a" : s.ph === "q" ? "q" : "p" };
  }

  var api = w.NursinLearn = { K: K, MIN: MIN, MAX: MAX, textOf: textOf, norm: norm, toks: toks, blocks: blocks, chunk: chunk, mapQs: mapQs, gen: gen, plan: plan, variant: variant, finalSet: finalSet, posOf: posOf, latTerms: latTerms, items: items, st: st, put: put, resumeAt: resumeAt, partOf: partOf, bankOf: bankOf, href: hrefFor };

  /* ---------------- the registry ---------------- */
  function NL() { return w.NursinLessons || null; }
  function partOf(u) {
    var N = NL(), P = N && N.parts ? N.parts : [], i, a = String(u || "").replace(/^\.?\//, ""), pg = a.split("#")[0].split("?")[0], an = a.split("#")[1] || "";
    for (i = 0; i < P.length; i++) if (P[i].href === pg + (an ? "#" + an : "")) return P[i];
    if (an) for (i = 0; i < P.length; i++) if (P[i].href === pg + "#" + an.replace(/-p\d+$/, "")) return P[i];   // an anchor the registry does not split → its lesson
    for (i = 0; i < P.length; i++) if (P[i].href.split("#")[0] === pg && !an) return P[i];
    return null;
  }
  function pkey(x) { var N = NL(); return N && N.key ? N.key(x) : x.s + ":" + (x.l || x.t) + (x.p ? "#" + x.p : ""); }
  function bankOf(x, Q, PQ) {
    Q = Q || w.QUIZ || []; PQ = PQ === undefined ? w.PARTQ : PQ; if (!x) return [];
    var by = {}; Q.forEach(function (q) { by[q.id] = q; });
    var ids = PQ && PQ.map ? (PQ.map[pkey(x)] || (!x.p ? PQ.map[x.s + ":" + (x.l || x.t)] : null)) : null;
    if (ids && ids.length) return ids.map(function (id) { return by[id]; }).filter(function (q) { return q && q.o && !Array.isArray(q.a); });
    return Q.filter(function (q) { return q && q.o && !Array.isArray(q.a) && q.t === x.t && (!x.l || q.l === x.l); });
  }
  function hrefFor(u) { return "learn.html?u=" + encodeURIComponent(u); }

  if (!d || !d.getElementById) return;
  var root = null, S = null, U = "", X = null, paras = [], qs = [], qSets = [], fin = [], ctxKey = "";

  /* ---------------- the lesson text: the page itself, in a hidden frame ---------------- */
  function loadPart(x, cb) {
    var pg = x.href.split("#")[0], an = x.href.split("#")[1] || "", f = d.createElement("iframe"), t0 = Date.now(), done = false;
    f.setAttribute("aria-hidden", "true"); f.setAttribute("tabindex", "-1"); f.title = "lesson";
    f.style.cssText = "position:absolute;width:1px;height:1px;left:-9999px;top:0;border:0;opacity:0;pointer-events:none";
    f.src = pg + "?embed=1&learn=1" + (an ? "#" + an : "");
    function fin2(html) { if (done) return; done = true; clearInterval(tm); cb(html); setTimeout(function () { try { f.parentNode.removeChild(f); } catch (e) {} }, 50); }
    var last = -1, same = 0, tm = setInterval(function () {
      var D2 = null; try { D2 = f.contentDocument; } catch (e) {}
      if (!D2) { if (Date.now() - t0 > 25000) fin2(""); return; }
      var el = an ? D2.getElementById(an) : (D2.querySelector("main") || D2.body), wait = Date.now() - t0;
      function cleanHtml(node) {
        if (!node) return "";
        var cl = node.cloneNode(true);
        var rm = cl.querySelectorAll(".pask-qrow,.pask-box,.rtrow,.rtmore,.lqz,.lsk,.nlrow,.nbtn,.adx,.ad-slot,.quickcheat,script,style,button");
        for (var r = 0; r < rm.length; r++) { if (rm[r].parentNode) rm[r].parentNode.removeChild(rm[r]); }
        return cl.innerHTML || "";
      }
      if (el && (!an || el.tagName !== "DETAILS" || el.getAttribute("data-split") || wait > 2500 || !splitWanted(x))) {
        var b = el.querySelector(".tbody") || el, h = cleanHtml(b);
        if (h.length && h.length === last) same++; else same = 0; last = h.length;
        if (h.length > 40 && same >= 2) fin2(h);
      }
      if (wait > 25000) fin2(el ? cleanHtml(el.querySelector(".tbody") || el) : "");
    }, 200);
    (d.body || d.documentElement).appendChild(f);
  }
  function splitWanted(x) { var N = NL(); return !!(N && N.SPLIT && N.SPLIT[x.s + ":" + (x.l || x.t)]); }

  /* ---------------- the screen ---------------- */
  function snd(ok) {
    try {
      var C = w.AudioContext || w.webkitAudioContext; if (!C) return; var c = snd.c || (snd.c = new C()); if (c.state === "suspended" && c.resume) c.resume();
      (ok ? [660, 990] : [300, 220]).forEach(function (fq, i) { var o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + i * 0.11; o.type = ok ? "sine" : "triangle"; o.frequency.value = fq; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22); o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.25); });
    } catch (e) {}
    try { if (!ok && navigator.vibrate) navigator.vibrate(60); } catch (e) {}
  }
  function title() { var N = NL(); try { return N && N.label ? N.label(X) : X.n; } catch (e) { return X.n; } }
  function subjName() { var N = NL(), sb = N && N.subjects ? N.subjects[X.s] : null; return sb ? T(sb.ar, sb.fr) : ""; }
  function head() {
    var n = paras.length, i = Math.min(S.i, n), fpc = S.ph === "fin" || S.ph === "done";
    var pct = fpc ? 100 : Math.round(((i + ((S.ans || {})[S.i] != null ? 1 : 0)) / Math.max(1, n)) * 100);
    return '<div class="lnhd"><div class="lnt"><small>📖 ' + T("وضع التعلّم", "Mode apprentissage (وضع التعلّم)") + " · " + esc(subjName()) + "</small><b>" + esc(title()) + "</b></div>" +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="lnfull" data-ln="slides">🎞️ ' + T("سلايدات & PDF", "Slides & PDF") + '</button><a class="lnfull" href="learn.html">📚 ' + T("قائمة الدروس", "Liste") + '</a><a class="lnfull" href="' + esc(X.href) + '" target="_top">📄 ' + T("الدرس كامل", "Leçon complète") + "</a></div></div>" +
      '<div class="lnpg"><span class="lnbar"><i style="width:' + pct + '%"></i></span><span class="lnpn">' +
      (fpc ? "🏁 " + T("كويز شامل", "Quiz final (كويز شامل)") : T("فقرة " + (i + 1) + " من " + n, "Paragraphe " + (i + 1) + " sur " + n + " (فقرة)")) + "</span></div>";
  }
  function zubdaHtml(p) {
    if (!p || !p.text) return "";
    var ss = sentences(p), ts = latTerms(p.text).slice(0, 4), pts = [];
    if (ss[0]) pts.push("📌 <b>" + T("الفكرة الأساسية: ", "Idée clé : ") + "</b>" + esc(ss[0].slice(0, 145) + (ss[0].length > 145 ? "…" : "")));
    var act = null;
    for (var i = 1; i < ss.length; i++) { if (/ممرض|مراقب|علام|فحص|أعراض|علاج|ممنوع|يجب|ينصح|surveillance|signes|soins|traitement/i.test(ss[i])) { act = ss[i]; break; } }
    if (!act && ss[1]) act = ss[1];
    if (act) pts.push("🩺 <b>" + T("تصرّف / علامة: ", "Pratique : ") + "</b>" + esc(act.slice(0, 145) + (act.length > 145 ? "…" : "")));
    if (ts.length) pts.push("🔑 <b>" + T("مصطلحات: ", "Termes : ") + "</b><span dir=\"ltr\">" + esc(ts.join(" · ")) + "</span>");
    if (!pts.length) return "";
    return "<div class=\"lnzubda\"><div class=\"lnzubda-hd\"><span>⚡ " + T("الزبدة في 30 ثانية", "L'essentiel en 30s") + "</span><small>" + esc(p.head || "") + "</small></div><ul>" + pts.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>";
  }
  function learnTrioHtml() {
    return "<div class=\"lntrio\"><b>👨‍🏫 " + T("اسأل الأساتذة عن هالفقرة:", "Demande aux profs :") + "</b><div class=\"lntrio-avs\">" +
      "<button type=\"button\" class=\"lntrio-btn\" data-lntch=\"evy\"><img src=\"assets/avatars/a02.webp\" alt=\"\">أ. إيفي</button>" +
      "<button type=\"button\" class=\"lntrio-btn\" data-lntch=\"osman\"><img src=\"assets/avatars/a04.webp\" alt=\"\">أ. عثمان</button>" +
      "<button type=\"button\" class=\"lntrio-btn\" data-lntch=\"issam\"><img src=\"assets/avatars/a01.webp\" alt=\"\">أ. عصام</button>" +
      "</div></div>";
  }
  function compareTableHtml(list) {
    if (!list || list.length < 2) return "";
    var rows = [];
    for (var i = 0; i < list.length && rows.length < 8; i++) {
      var p = list[i], hd = p.head || ("فقرة " + (i + 1)), ts = latTerms(p.text).slice(0, 3).join(" · ") || "—", s0 = (sentences(p)[0] || p.text || "").slice(0, 95);
      rows.push("<tr><td><b>" + esc(hd) + "</b></td><td dir=\"ltr\">" + esc(ts) + "</td><td>" + esc(s0 + (s0.length >= 95 ? "…" : "")) + "</td></tr>");
    }
    return "<div class=\"lncomp\"><h4>📊 " + T("مقارنة سريعة لا تخربط", "Tableau récapitulatif") + "</h4><table><thead><tr><th>" + T("المحور", "Axe") + "</th><th>" + T("مصطلحات", "Termes") + "</th><th>" + T("الزبدة", "Essentiel") + "</th></tr></thead><tbody>" + rows.join("") + "</tbody></table></div>";
  }
  function paraHtml(p, hit) {
    return '<article class="lnpara" dir="auto">' + (p.head && p.html.indexOf(p.head) < 0 ? "<h4>" + esc(p.head) + "</h4>" : "") + p.html + "</article>";
  }
  function optsHtml(q, picked) {
    var multi = isMulti(q), aa = ansArr(q), pa = Array.isArray(picked) ? picked : (picked != null ? [picked] : []);
    var headBadge = multi && picked == null ? '<p class="lnmsbadge">☑️ اختار كل الإجابات الصح (أكثر من خيار) ثم اكبس تأكيد</p>' : "";
    var btns = q.o.map(function (o, k) {
      var c = picked == null ? (multi && mPick.indexOf(k) > -1 ? " msel" : "") : (aa.indexOf(k) > -1 ? " ok" : pa.indexOf(k) > -1 ? " bad" : "");
      return '<button class="opt' + c + '" type="button" data-lk="' + k + '"' + (picked != null ? " disabled" : "") + '><span class="l" dir="ltr">' + L3.charAt(k) + "</span><span>" + o + "</span></button>";
    }).join("");
    var sub = multi && picked == null ? '<p style="margin:10px 0 0"><button type="button" class="btn pri" data-ln="msub"' + (mPick.length ? "" : " disabled") + '>✅ تأكيد الإجابة</button></p>' : "";
    return headBadge + btns + sub;
  }
  function fbHtml(q, k, inFinal) {
    if (q && !q.gen && q.a == null && !isMulti(q)) return '<div class="expl w">⚠️ ' + T("ما قدرنا نتحقّق من الجواب هلّق — جرّب كمان مرّة.", "Vérification impossible — réessaie.") + "</div>";
    var multi = isMulti(q), aa = ansArr(q), ka = Array.isArray(k) ? k : [k], ok = isOkPick(q, k);
    var partial = !ok && multi && ka.length > 0 && ka.every(function (x) { return aa.indexOf(x) > -1; });
    var h = (!ok && !inFinal ? '<p class="lnlock">🔒 ' + T("قفل الإتقان: لازم تعيد هالسؤال وتجاوبو صح لتفتح الفقرة الجاية.", "Verrou de maîtrise : il faudra réussir cette question pour continuer.") + '</p>' : '') + '<div class="expl' + (ok ? "" : " w") + '">' + (ok ? (multi ? "✅ <b>" + T("صح! إجابة كاملة.", "Juste ! Réponse complète.") + "</b> " : "✅ <b>" + T("صح!", "Juste ! (صح)") + "</b> ") : (partial ? "⚠️ <b>" + T("إجابتك ناقصة! الجواب الكامل الصح: ", "Réponse incomplète ! Complet : ") + ansLet(q) + "</b> — " : "❌ <b>" + T("الجواب الصح: ", "La bonne réponse : ") + ansLet(q) + "</b> — ")) + (q.x || "") + "</div>";
    if (!ok && !q.gen && w.NursinWX) { try { h += w.NursinWX.html(q, k, { skip: qs.map(function (z) { return z.id; }) }); } catch (e) {} }
    if (!ok && !inFinal) h += '<p class="small lnlater">🔁 ' + T("رح يرجعلك هالسؤال بالكويز الشامل، وانضاف عالمراجعة", "Il revient dans le quiz final et dans tes révisions") + "</p>";
    return h;
  }
  function record(q, ok, pi) {
    var bq = q.gen ? nearestBank(pi) : q;
    try { if (w.Weak && bq) { if (!q.gen || !ok) w.Weak.record(bq, ok); } } catch (e) {}
    try { if (w.NursinSRS && bq && (!q.gen || !ok)) w.NursinSRS.record(bq, ok); } catch (e) {}
    try { if (!q.gen) d.dispatchEvent(new CustomEvent("nursin:answer", { detail: { qid: q.id, ok: ok, set: "learn" } })); } catch (e) {}
  }
  var near = null;
  function nearestBank(pi) {
    if (!near) { var all = bankOf(X), W = idf(paras); near = paras.map(function (p) { var b = null, bs = 0; all.forEach(function (q) { var s = score(q, p, W); if (s > bs) { bs = s; b = q; } }); return bs > 0.3 ? b : null; }); }
    return near[pi] || null;
  }
  function mark(el, words) {   // the paragraph's own words that the question is about, highlighted (text nodes only, nothing rewritten)
    if (!el || !words || !words.length) return;
    var re; try { re = new RegExp("(" + words.filter(Boolean).map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "g"); } catch (e) { return; }
    var tw = d.createTreeWalker(el, 4, null, false), ns = [], n; while ((n = tw.nextNode())) ns.push(n);
    ns.forEach(function (t) {
      var s = t.nodeValue; re.lastIndex = 0; if (!re.test(s)) return; re.lastIndex = 0;
      var f = d.createDocumentFragment(), at = 0, m; while ((m = re.exec(s))) { if (m.index > at) f.appendChild(d.createTextNode(s.slice(at, m.index))); var mk = d.createElement("mark"); mk.className = "lnmk"; mk.textContent = m[0]; f.appendChild(mk); at = m.index + m[0].length; if (!m[0].length) re.lastIndex++; }
      if (at < s.length) f.appendChild(d.createTextNode(s.slice(at))); t.parentNode.replaceChild(f, t);
    });
  }
  function hitWords(q, p) {
    if (q.gen) return q.hit && q.hit.length ? q.hit : [];
    var qt = {}, W = idf(paras); toks(qText(q)).forEach(function (t) { qt[t] = 1; });
    var raw = String(p.text).split(/[\s،,.;:()«»"'\/]+/), out = [];
    raw.forEach(function (r) { if (r.length < 3) return; var t = toks(r)[0]; if (t && qt[t] && W(t) > 0.5 && out.indexOf(r) < 0) out.push(r); });
    return out.slice(0, 8);
  }
  function save() { put(U, S); progress(); try { d.dispatchEvent(new CustomEvent("nursin:learn-update")); } catch (e) {} }
  function progress() {   // «كمّل من وين وقفت» follows the learn mode too
    var R = w.NursinResume; if (!R || !R.make || !X) return;
    try {
      var n = paras.length, done = S.ph === "done" || !!S.fd, pct = done ? 1 : Math.min(0.94, (S.i | 0) / Math.max(1, n)), p = paras[Math.min(S.i | 0, n - 1)];
      var r = R.make(X, { h: p ? p.head || "" : "", hi: -1, off: 0, y: 0, pct: pct }); r.lm = 1;
      w.localStorage.setItem(R.KEY, JSON.stringify(r));
      if (done) { var xk = lsGet(R.XKEY); if (xk && xk === r.u) w.localStorage.removeItem(R.XKEY); }
    } catch (e) {}
  }
  function lnSpeak(txt,btn){try{if(!w.speechSynthesis||!w.SpeechSynthesisUtterance)return;if(lnSpeak.b===btn){w.speechSynthesis.cancel();btn.textContent="🔊 اسمع";lnSpeak.b=null;return;}w.speechSynthesis.cancel();var cl=String(txt||"").replace(/[\u2600-\u27BF\uFE0F\u200D]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g," ").replace(/\s+/g," ").trim(),re=/[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F0-9\-]*(?:[ ,/]+[A-Za-z\u00C0-\u024F0-9\-]+)*/g,m,at=0,ps=[];while((m=re.exec(cl))){var a=cl.slice(at,m.index).trim();if(a)ps.push({fr:0,t:a});ps.push({fr:1,t:m[0]});at=m.index+m[0].length;}var z=cl.slice(at).trim();if(z)ps.push({fr:0,t:z});if(!ps.length)return;lnSpeak.b=btn;btn.textContent="⏹️ وقّف";ps.forEach(function(x,i){var ut=new w.SpeechSynthesisUtterance(x.t);ut.lang=x.fr?"fr-FR":"ar-SA";ut.rate=x.fr?0.9:0.95;if(i===ps.length-1)ut.onend=ut.onerror=function(){if(lnSpeak.b===btn){btn.textContent="🔊 اسمع";lnSpeak.b=null;}};w.speechSynthesis.speak(ut);});}catch(e){}}function lnSimp(p,el){if(!el)return;el.hidden=false;el.innerHTML="<p class='small'>⏳ الأستاذ عثمان عم يبسّطلك هالفقرة…</p>";var sb=(w.speechSynthesis&&w.SpeechSynthesisUtterance)?"<button type='button' class='btn sm' data-ln='say'>🔊 اسمع</button>":"";function show(ht,raw){el.innerHTML="<p class='lnsmph'>👨‍🏫 عثمان بيبسّطلك هالفقرة بعمق</p>"+ht+(sb?"<p>"+sb+"</p>":"");el.setAttribute("data-say",raw||"");}function loc(why){var ts=latTerms(p.text).slice(0,6),ss=sentences(p).slice(0,2).join(" ");show("<p class='small'>"+esc(why)+"</p>"+(ts.length?"<p><b>🔑 مصطلحات: </b>"+esc(ts.join(" · "))+"</p>":"")+(ss?"<p>"+esc(ss)+"</p>":""),ts.join(", ")+" "+ss);}if((w.navigator&&w.navigator.onLine===false)||!w.fetch)return loc("📌 خلاصة سريعة للفقرة:");var pr="اشرح وبسّط هالفقرة لطالب تمريض LT بالعربي اللبناني بشكل غني وواضح (بلا نجوم وبلا مقدمة):\n1) الفكرة والسبب الفيزيولوجي (ليش هيك بيصير؟)\n2) كل مصطلح فرنسي مهم مع معناه الدقيق بالعربي\n3) التصرّف التمريضي الأساسي بالمستشفى أو فخ الامتحان\n4) 💡 سرّ للحفظ بجملة ذكية.\nاعتمد على النص التالي:\n"+String(p.text||"").slice(0,1800);w.NursinAIFetch("https://summer-forest-fd40.abdullahjaber1452003.workers.dev/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:[{role:"user",text:pr}],context:w.Osman&&w.Osman.persona?w.Osman.persona():""})}).then(function(r){if(!r.ok)throw 1;return r.json();}).then(function(j){var t=j&&j.text?String(j.text).replace(/\*\*?/g,"").trim():"";if(!t||t.length<15)throw 1;show(t.split(/\n+/).map(function(l){l=l.trim();return l?"<p>"+esc(l)+"</p>":"";}).join(""),t);}).catch(function(){loc("📌 خلاصة سريعة من الفقرة:");});} function lnCss(){if(d.getElementById("lndotcss"))return;var st0=d.createElement("style");st0.id="lndotcss";st0.textContent=".lnqdots{display:flex;gap:4px;margin:0 0 10px}.lnqdots i{flex:1;height:4px;border-radius:99px;background:rgba(0,0,0,.1);display:block}.lnqdots i.cur{background:#0f766e}.lnqdots i.ok{background:#16a34a}.lnqdots i.bad{background:#dc2626}.lnsimp{margin:10px 0;padding:12px;border-radius:14px;border:1px solid rgba(124,58,237,.35);background:rgba(124,58,237,.06);font-size:14px;line-height:1.65}.lnsmph{margin:0 0 6px;font-weight:700}.lnsimp p{margin:4px 0}.opt.msel{border-color:#0f766e!important;background:rgba(15,118,110,.14)!important;box-shadow:0 0 0 2px rgba(15,118,110,.22)}.lnmsbadge{display:inline-block;margin:0 0 8px;padding:4px 10px;border-radius:999px;background:rgba(15,118,110,.12);color:#0f766e;font-size:12.5px;font-weight:700}.lnlock{margin:0 0 8px;padding:7px 10px;border-radius:10px;background:rgba(220,38,38,.09);border:1px solid rgba(220,38,38,.3);font-size:13px;font-weight:700}.lnpt{margin:0 0 12px;padding:12px;border-radius:14px;border:1px solid rgba(15,118,110,.3);background:rgba(15,118,110,.05)}.lnpth{margin:0 0 8px;font-weight:800;font-size:13.5px;color:#0f766e}.lnptq{margin:0 0 10px}.lnptos{display:flex;flex-direction:column;gap:6px}.lnptok{margin:6px 0 0;font-size:12.5px;color:#0f766e;font-weight:700}.lnptdone{margin:0 0 8px;font-size:12.5px;color:#0f766e;font-weight:700}.lnptb{margin:0 0 10px;padding:10px 12px;border-radius:13px;border:1px solid rgba(124,58,237,.3);background:rgba(124,58,237,.06)}.lnptbh{margin:0 0 5px;font-weight:800;color:#6d28d9}.lnptr{margin:3px 0;font-size:13px;line-height:1.7}";(d.head||d.documentElement).appendChild(st0);}  function ptInit(){try{
    if(!X||!S)return; if(S.pt&&S.pt.v===1)return;
    if((S.i|0)===0&&S.ph==="p"){var b=bankOf(X).filter(function(q){return q&&q.id&&q.q&&q.o&&!Array.isArray(q.a)&&q.o.length>1;}),ids=[],n=b.length;
      if(n){var h0=hash(ctxKey||"pt")%n;for(var z=0;ids.length<2&&z<n;z++){var qq=b[(h0+z)%n];if(ids.indexOf(qq.id)<0)ids.push(qq.id);}}
      if(ids.length)S.pt={v:1,ids:ids,p:{},done:0,show:0};
    }
  }catch(e){}}
  function ptHtml(){
    var R=S&&S.pt; if(!R||R.v!==1||!R.ids||!R.ids.length)return "";
    if(R.done)return '<p class="lnptdone">✅ '+T("جاوبت السؤال التمهيدي — رح تشوف جوابك الأول بعد ما تقرا الفقرة.","Question d'échauffement répondue — la comparaison arrive après la lecture.")+'</p>';
    var by={};bankOf(X).forEach(function(q){by[q.id]=q;});
    var lq=R.ids.map(function(id){return by[id];}).filter(function(q){return q&&q.q&&q.o;});
    if(!lq.length)return "";
    return '<div class="lnpt"><p class="lnpth">🎯 '+T("سؤال تمهيدي قبل ما تقرا — جاوب من راسك (بلا علامة ولا نقاط)","Question d'échauffement avant de lire (sans points)")+'</p>'+
      lq.map(function(q,i2){
        var pk=R.p&&R.p[i2];
        return '<div class="lnptq" data-qid="'+esc(q.id)+'"><p class="qq">'+q.q+'</p><div class="lnptos">'+q.o.map(function(o,k){
          return '<button type="button" class="opt'+(pk===k?' msel':'')+'" data-lnp="'+i2+':'+k+'"'+(pk!=null?' disabled':'')+'><span class="l" dir="ltr">'+L3.charAt(k)+'</span><span>'+o+'</span></button>';
        }).join("")+'</div>'+(pk!=null?'<p class="lnptok">✅ '+T("سجّلنا جوابك الأول — رح تقارنو بعد القراءة.","Réponse notée — à comparer après la lecture.")+'</p>':'')+'</div>';
      }).join("")+'</div>';
  }
  function ptBanner(){
    var R=S&&S.pt; if(!R||R.v!==1||!R.show||!R.ids||!R.ids.length)return "";
    var by={};bankOf(X).forEach(function(q){by[q.id]=q;});
    var rows=[];
    R.ids.forEach(function(id,i2){
      var q=by[id],pk=R.p?R.p[i2]:null; if(!q||pk==null)return;
      var pickTxt=(q.o&&q.o[pk]!=null)?String(q.o[pk]):"?";
      if(q.a==null){rows.push('<p class="lnptr">'+T("جوابك الأول: ","Ta 1ère réponse : ")+'«'+esc(pickTxt)+'»</p>');return;}
      var ok=isOkPick(q,pk),ansTxt=ansArr(q).map(function(ix){return q.o&&q.o[ix]!=null?q.o[ix]:"";}).join(" + ");
      rows.push('<p class="lnptr">'+(ok?'✅ ':'❌ ')+T("جوابك الأول: ","Ta 1ère réponse : ")+'«'+esc(pickTxt)+'» — '+T("الصح: ","Bonne réponse : ")+'«'+esc(ansTxt)+'»</p>');
    });
    if(!rows.length)return "";
    return '<div class="lnptb"><p class="lnptbh">👀 '+T("شفت جوابك الأول؟","Tu te souviens de ta 1ère réponse ?")+'</p>'+rows.join("")+'</div>';
  }
function draw(){if(!root)return;lnCss();var needQs=[],needSeen={};function needQ(q,k){if(!q||q.gen||q.a!=null||!q.id||ansFail[q.id]||needSeen[q.id])return;if(ansCache[q.id]){applyAns(q,ansCache[q.id]);return;}if(k==null)return;needSeen[q.id]=1;needQs.push(q);}if(S.ph==="fin"){needQ(fin[S.fj|0],(S.fin||{})[S.fj|0]);fin.forEach(function(q,i){var kv=(S.fin||{})[i];if(kv!=null)needQ(q,kv);});}else if(S.ph==="done"){fin.forEach(function(q,i){needQ(q,(S.fin||{})[i]);});}else if(S.ph==="rq"||S.ph==="ra"){var rqw=S.rq||[],riw=Math.max(0,Math.min(rqw.length-1,S.ri|0)),qLw0=qSets[S.i]||[qs[S.i]];needQ(qLw0[rqw[riw]],(S.rans||{})[riw]);}else{var qLw=qSets[S.i]||[qs[S.i]];for(var wq=0;wq<qLw.length;wq++){var avw=(S.ans||{})[S.i+":"+wq];if(avw!=null)needQ(qLw[wq],avw);}}if(S.pt&&S.pt.show&&S.pt.v===1&&(S.i|0)===0&&S.ph!=="p"&&S.ph!=="fin"&&S.ph!=="done"){var pby={};bankOf(X).forEach(function(q){pby[q.id]=q;});S.pt.ids.forEach(function(id,i2){var pq=pby[id],pk=S.pt.p?S.pt.p[i2]:null;if(pq)needQ(pq,pk);});}if(needQs.length){root.innerHTML=head()+'<p class="lnload">⏳ '+T("عم نتحقّق من أجوبتك…","Vérification de tes réponses…")+'</p>';Promise.all(needQs.map(function(q){return hydrateQ(q,-1).then(null,function(){ansFail[q.id]=1;});})).then(function(){draw();});return;}var n=paras.length,h=head();if(S.ph==="fin")h+=finHtml();else if(S.ph==="done")h+=endHtml();else{var p=paras[S.i],qL=qSets[S.i]||[qs[S.i]];if(S.ph==="p"){h+=ptHtml()+zubdaHtml(p)+paraHtml(p)+learnTrioHtml()+"<div class='lnnav'><button type='button' class='btn pri' data-ln='toq'>"+(qL.length>1?"✅ قريتها · أسئلة الفقرة ("+qL.length+") ←":"✅ قريتها · سؤال ←")+"</button> <button type='button' class='btn' data-ln='simp'>🧑‍🏫 بسّطلي هالفقرة</button></div><div class='lnsimp' id='lnsimp' hidden></div>";}else if(S.ph==="rq"||S.ph==="ra"){var rq=S.rq||[],ri=Math.max(0,Math.min(rq.length-1,S.ri|0)),oi=rq[ri],q=variant(qL[oi],paras,S.i,ctxKey+":r"+(S.rc|0)+":"+oi),k=(S.rans||{})[ri];var nb=ri+1<rq.length?"<button type='button' class='btn pri' data-ln='rnext'>السؤال الجاي بالإعادة ←</button>":"<button type='button' class='btn pri' data-ln='next'>🔓 "+(S.i+1<n?"أتقنت الفقرة · الجاية ←":"🏁 الكويز الشامل ←")+"</button>";h+="<details class='lnpeek'"+(k!=null&&!isOkPick(q,k)?" open":"")+"><summary>👀 الفقرة</summary>"+paraHtml(p)+"</details><div class='qcard lnq' data-qid='"+esc(q.id)+"'><p class='lnlock'>🔒 قفل الإتقان: جاوب الغلط صح لتفتح الفقرة الجاية ("+(ri+1)+"/"+rq.length+")</p><p class='qq'>"+q.q+"</p>"+optsHtml(q,k)+"<div class='lnfb' aria-live='polite'>"+(k!=null?fbHtml(q,k):"")+"</div><div class='qnav'><span></span>"+(k!=null?nb:"")+"</div></div>";}else{var qi=Math.max(0,Math.min(qL.length-1,S.qi|0)),q=qL[qi],ak=S.i+":"+qi,k=(S.ans||{})[ak];var dots=qL.length>1?"<div class='lnqdots' aria-hidden='true'>"+qL.map(function(qq,t){var av=(S.ans||{})[S.i+":"+t],c=av!=null?(isOkPick(qq,av)?"ok":"bad"):(t===qi?"cur":"");return "<i class='"+c+"'></i>";}).join("")+"</div>":"";var qLab=qL.length>1?"سؤال "+(qi+1)+" من "+qL.length+" عالفقرة "+(S.i+1):"سؤال عالفقرة "+(S.i+1);var miss=[];qL.forEach(function(qq,t){var av=(S.ans||{})[S.i+":"+t];if(av!=null&&!isOkPick(qq,av))miss.push(t);});var nb=qi+1<qL.length?"<button type='button' class='btn pri' data-ln='qnext'>السؤال الجاي ("+(qi+2)+"/"+qL.length+") ←</button>":(miss.length?"<button type='button' class='btn pri' data-ln='retry'>🔒 أعد الغلط لتفتح الفقرة ("+miss.length+") ←</button>":"<button type='button' class='btn pri' data-ln='next'>✅ "+(S.i+1<n?"أتقنت الفقرة · الجاية ←":"🏁 الكويز الشامل ←")+"</button>");h+=(S.i===0?ptBanner():"");h+="<details class='lnpeek'"+(k!=null&&!isOkPick(q,k)?" open":"")+"><summary>👀 الفقرة</summary>"+paraHtml(p)+"</details><div class='qcard lnq' data-qid='"+esc(q.id)+"'><p class='qnum'>❓ "+qLab+"</p>"+dots+"<p class='qq'>"+q.q+"</p>"+optsHtml(q,k)+"<div class='lnfb' aria-live='polite'>"+(k!=null?fbHtml(q,k):"")+"</div><div class='qnav'><span></span>"+(k!=null?nb:"")+"</div></div>";}}root.innerHTML=h;if(S.ph==="a"||S.ph==="q"){var qL2=qSets[S.i]||[qs[S.i]],qi2=Math.max(0,Math.min(qL2.length-1,S.qi|0)),q2=qL2[qi2],k2=(S.ans||{})[S.i+":"+qi2];if(k2!=null&&!isOkPick(q2,k2)){var pe=root.querySelector(".lnpeek .lnpara");mark(pe,hitWords(q2,paras[S.i]));}}} function finHtml() {
    var at = Math.min(S.fj | 0, fin.length - 1), q = fin[at], k = (S.fin || {})[at];
    return '<div class="lnfint">🏁 ' + T("كويز شامل على كل الفقرات", "Quiz final sur tous les paragraphes") + " · " + (at + 1) + " / " + fin.length + "</div>" +
      '<div class="qcard lnq" data-qid="' + esc(q.id) + '"><p class="qq">' + q.q + "</p>" + optsHtml(q, k) + '<div class="lnfb" aria-live="polite">' + (k != null ? fbHtml(q, k, 1) : "") + "</div>" +
      '<div class="qnav"><span></span>' + (k != null ? '<button type="button" class="btn pri" data-ln="fnext">' + (at + 1 < fin.length ? T("التالي ←", "Suivant ←") : T("🏁 النتيجة", "🏁 Résultat")) + "</button>" : "") + "</div></div>";
  }
  function endHtml() {
    var sc = 0, wr = []; fin.forEach(function (q, i) { var k = (S.fin || {})[i]; if (isOkPick(q, k)) sc++; else wr.push(i); });
    var R = w.NursinResume, nx = R && R.nextOf ? R.nextOf(X.href) : null, pct = fin.length ? Math.round(sc / fin.length * 100) : 0;
    var h = '<div class="lnend"><p class="lnsc">' + (pct >= 80 ? "🎉" : pct >= 50 ? "👏" : "💪") + " <b>" + sc + " / " + fin.length + "</b></p><p>" +
      (pct >= 80 ? T("برافو! خلصت هالجزء بلا ما تقرأ الدرس كلّو", "Bravo ! Partie terminée") : pct >= 50 ? T("منيح! الغلطات انضافوا عالمراجعة 🔁", "Bien ! Tes erreurs vont dans tes révisions 🔁") : T("ولا يهمّك، الغلطات انضافوا عالمراجعة 🔁 وبترجعلك", "Pas grave : tes erreurs reviennent dans tes révisions 🔁")) + "</p>";
    h += compareTableHtml(paras);
    if (wr.length) h += '<ul class="lnwr">' + wr.map(function (i) { var q = fin[i], txt = ansArr(q).map(function (ix) { return q.o[ix]; }).join(" + "); return "<li>❌ " + q.q + "<br><small>✅ " + txt + "</small></li>"; }).join("") + "</ul>";
    h += '<p class="lnact">' + (nx ? '<a class="btn pri" href="' + esc(hrefFor(nx.u)) + '">➡️ ' + T("الجزء الجاي: ", "Partie suivante : ") + esc(nx.t) + "</a> " : "") +
      '<a class="btn" href="index.html">🧭 ' + T("رجوع للمسار", "Retour au parcours (رجوع للمسار)") + "</a> " +
      '<button type="button" class="btn" data-ln="again">🔁 ' + T("عيد هالجزء", "Refaire cette partie") + "</button></p></div>";
    return h;
  }
  function finish(keep) {   // keep = the last answer of the final quiz: everything counts now, the result screen comes on «🏁 النتيجة»
    if (!keep) S.ph = "done";
    var fsc = 0; fin.forEach(function (q, idx) { if (isOkPick(q, (S.fin || {})[idx])) fsc++; });
    var fpct = fin.length ? Math.round(fsc / fin.length * 100) : 100;
    if (S.pct == null || fpct >= S.pct) S.pct = fpct;
    if (fpct >= 80) S.m = 1;
    var wasFd = !!S.fd;
    S.fd = 1; S.finTs = Date.now(); save();
    try { var N = NL(); if (N && N.markRead) N.markRead(X, true); } catch (e) {}
    if (wasFd) { progress(); return; }
    try { if (w.NursinStudy && w.NursinStudy.activity) w.NursinStudy.activity("quiz"); } catch (e) {}
    progress();
    try { d.dispatchEvent(new CustomEvent("nursin:goal-done", { detail: { k: "learn", u: U } })); } catch (e) {}
    try { if (w.NursinPro && w.NursinPro.nudge) { w.NursinPro.markUsed("learn"); w.NursinPro.nudge("خلّصت هالجزء بوضع التعلّم + قفل الإتقان!"); } } catch (e) {}
  }
  function onClick(e){var t=e.target&&e.target.closest?e.target:null;if(!t)return;var pb0=t.closest("[data-lnp]");if(pb0){if(pb0.disabled)return;var pk0=String(pb0.getAttribute("data-lnp")).split(":"),pi0=+pk0[0],ki0=+pk0[1];if(!S||!S.pt||S.pt.v!==1||S.pt.done)return;S.pt.p=S.pt.p||{};if(S.pt.p[pi0]!=null)return;S.pt.p[pi0]=ki0;var allp=0;S.pt.ids.forEach(function(_,ix){if(S.pt.p[ix]!=null)allp++;});if(allp>=S.pt.ids.length)S.pt.done=1;save();draw();return;}var b=t.closest("[data-ln]"),o=t.closest(".opt[data-lk]");function curQ(){if(S.ph==="fin")return fin[S.fj|0];if(S.ph==="rq"||S.ph==="ra"){var rq0=S.rq||[],ri0=Math.max(0,Math.min(rq0.length-1,S.ri|0)),oi0=rq0[ri0],qL00=qSets[S.i]||[qs[S.i]];return variant(qL00[oi0],paras,S.i,ctxKey+":r"+(S.rc|0)+":"+oi0);}var qL01=qSets[S.i]||[qs[S.i]];return qL01[Math.max(0,Math.min(qL01.length-1,S.qi|0))];}function pickFail(btn){if(btn)btn.disabled=false;var fb=root.querySelector(".lnfb");if(fb)fb.innerHTML='<div class="expl w">⚠️ '+T("ما قدرنا نتحقّق من الجواب هلّق — جرّب كمان مرّة.","Vérification impossible — réessaie.")+'</div>';}if(o&&!o.disabled&&isMulti(curQ())){var mk=+o.getAttribute("data-lk"),mi=mPick.indexOf(mk);if(mi>-1)mPick.splice(mi,1);else mPick.push(mk);draw();return;}if((o&&!o.disabled)||(b&&b.getAttribute("data-ln")==="msub")){var k=(b&&b.getAttribute("data-ln")==="msub")?mPick.slice().sort(function(x,y){return x-y;}):+o.getAttribute("data-lk");if(Array.isArray(k)&&!k.length)return;mPick=[];if(S.ph==="fin"){var at=S.fj|0,fq=fin[at];if((S.fin||{})[at]!=null)return;var finGo=function(){if((S.fin||{})[at]!=null)return;S.fin=S.fin||{};S.fin[at]=k;var ok2=isOkPick(fq,k);snd(ok2);record(fq,ok2,fq._p);save();if(Object.keys(S.fin).length>=fin.length)finish(1);draw();};if(fq&&!fq.gen&&fq.a==null&&fq.id&&typeof k==="number"){if(o)o.disabled=true;hydrateQ(fq,k).then(finGo,function(){pickFail(o);});return;}finGo();return;}if(S.ph==="rq"||S.ph==="ra"){var rq=S.rq||[],ri=Math.max(0,Math.min(rq.length-1,S.ri|0)),oi=rq[ri],qL0=qSets[S.i]||[qs[S.i]],base=qL0[oi];var rqGo=function(){S.rans=S.rans||{};if(S.rans[ri]!=null)return;var qr=variant(base,paras,S.i,ctxKey+":r"+(S.rc|0)+":"+oi);S.rans[ri]=k;S.ph="ra";var okr=isOkPick(qr,k);snd(okr);if(!okr&&rq.length<10)S.rq.push(oi);save();draw();};if(base&&!base.gen&&base.a==null&&base.id&&typeof k==="number"){if(o)o.disabled=true;hydrateQ(base,k).then(rqGo,function(){pickFail(o);});return;}rqGo();return;}var qL=qSets[S.i]||[qs[S.i]],qi=Math.max(0,Math.min(qL.length-1,S.qi|0)),q=qL[qi],ak=S.i+":"+qi;S.ans=S.ans||{};if(S.ans[ak]!=null)return;var mainGo=function(){if(S.ans[ak]!=null)return;S.ans[ak]=k;S.ph="a";var ok=isOkPick(q,k);snd(ok);if(!ok){S.wr=S.wr||[];if(S.wr.indexOf(ak)<0)S.wr.push(ak);}if(ok&&!q.gen)record(q,ok,S.i);else if(!ok)record(q,ok,S.i);try{if(!q.gen&&w.NURSIN_QV&&w.NURSIN_QV.mark&&!w.NursinSRS)w.NURSIN_QV.mark(q.id,ok);}catch(x){}save();draw();};if(q&&!q.gen&&q.a==null&&q.id&&typeof k==="number"){if(o)o.disabled=true;hydrateQ(q,k).then(mainGo,function(){pickFail(o);});return;}mainGo();return;}if(!b)return;var a=b.getAttribute("data-ln");if(a!=="msub")mPick=[];var lnt=t.closest("[data-lntch]");if(lnt){var tid=lnt.getAttribute("data-lntch"),cp=paras[S.i],ss0=sentences(cp),tpObj={key:(X&&X.s)||"cardio",title:(cp&&cp.head)||title(),sub:subjName(),href:X?X.href:"",rawText:(cp&&cp.text)?String(cp.text).slice(0,1600):"",explain:{evy:[ss0[0]||"ركّز على الفكرة الأساسية بهالفقرة.",ss0[1]||"اسألني إذا بدك تشبيه سريع للحفظ."],osman:["نقطة الـ LT: احفظ المصطلحات الفرنسية المفتاحية.",ss0[0]||""],issam:["التصرّف التمريضي: حدّد العلامة الأولى والتدخّل الفوري.",ss0[1]||ss0[0]||""]},qs:qSets[S.i]||[]};if(w.NursinTrioChat&&w.NursinTrioChat.openModal){w.NursinTrioChat.openModal(tid,tpObj);}else{var tsc=d.createElement("script");tsc.src="assets/trio.js?v=20261230g";tsc.onload=function(){if(w.NursinTrioChat&&w.NursinTrioChat.openModal)w.NursinTrioChat.openModal(tid,tpObj);};(d.head||d.body||d.documentElement).appendChild(tsc);}return;}if(a==="slides"){if(w.NursinSlides){var wrap=d.createElement("div");paras.forEach(function(pp){wrap.innerHTML+=pp.html;});w.NursinSlides.open({title:title(),subTitle:subjName(),body:wrap,lid:ctxKey});}return;}if(a==="simp"){if(w.NursinPro&&!w.NursinPro.guard("بسّطلي هالفقرة"))return;lnSimp(paras[S.i],d.getElementById("lnsimp"));return;}if(a==="say"){var sp=d.getElementById("lnsimp");if(sp)lnSpeak(sp.getAttribute("data-say"),b);return;}if(a==="toq"){S.ph="q";S.qi=0;S.rq=null;S.ri=0;if(S.i===0&&S.pt&&S.pt.v===1&&(S.pt.done||Object.keys(S.pt.p||{}).length))S.pt.show=1;save();draw();top();return;}if(a==="qnext"){S.qi=(S.qi|0)+1;S.ph="q";save();draw();top();return;}if(a==="retry"){var qL3=qSets[S.i]||[qs[S.i]],ms=[];qL3.forEach(function(qq,ix){var av=(S.ans||{})[S.i+":"+ix];if(av!=null&&!isOkPick(qq,av))ms.push(ix);});S.rq=ms;S.ri=0;S.rc=(S.rc|0)+1;S.rans={};S.ph="rq";save();draw();top();return;}if(a==="rnext"){S.ri=(S.ri|0)+1;S.rc=(S.rc|0)+1;S.ph="rq";save();draw();top();return;}if(a==="next"){if(S.i+1<paras.length){S.i++;S.qi=0;S.rq=null;S.ri=0;S.ph="p";}else{S.ph="fin";S.fj=0;S.fin={};}save();draw();top();return;}if(a==="fnext"){if((S.fj|0)+1<fin.length){S.fj=(S.fj|0)+1;save();}else finish();draw();top();return;}if(a==="again"){S={i:0,qi:0,rq:null,ri:0,ph:"p",ans:{},fin:{},ts:0,fd:1};ptInit();save();draw();top();return;}} function top() { try { root.scrollIntoView({ block: "start" }); w.scrollTo(0, 0); } catch (e) {} }
  function locked() { var c = String(d.documentElement.className); if (c.indexOf("gl-out") < 0) return false; try { var m = JSON.parse(w.sessionStorage.getItem("nursin_adunlock_v1") || "{}") || {}; return !(+m[X.href.split("#")[0]] > Date.now()); } catch (e) { return true; } }
  function lockHtml() { return head() + '<div class="lnend"><p>🔒 ' + T("وضع التعلّم بس للي عندن حساب — سجّل دخول بغوغل (ببلاش) وبيفتحلك.", "Le mode apprentissage demande un compte (gratuit).") + '</p><p><a class="btn pri" href="' + esc(X.href) + '" target="_top">📄 ' + T("افتح الدرس", "Ouvrir la leçon") + "</a></p></div>"; }
  /* learn.html with no lesson: organized smart Learn Hub (Osman's plan, Mastery Mode, weak lessons, in-progress, all subjects) */
  var hubTab = (/[?&]mode=smart\b|#smart\b/.test(w.location.search + w.location.hash) ? "smart" : /[?&]mode=weekly\b|#weekly\b/.test(w.location.search + w.location.hash) ? "weekly" : /[?&]mode=daily\b|#daily\b/.test(w.location.search + w.location.hash) ? "daily" : "plan"), hubSubj = "all";
  function hubCss() {
    if (d.getElementById("lnhubcss")) return;
    var s = d.createElement("style"); s.id = "lnhubcss";
    s.textContent = ".lnhub-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 12px}.lnhub-tab{padding:8px 12px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:var(--card,#fff);color:inherit;font:inherit;font-size:13px;font-weight:700;cursor:pointer}.lnhub-tab.on{background:#0f766e;color:#fff;border-color:#0f766e}.lnhub-subtabs{display:flex;gap:5px;flex-wrap:wrap;margin:0 0 10px}.lnhub-sub{padding:5px 10px;border-radius:999px;border:1px solid rgba(127,127,127,.24);background:transparent;color:inherit;font:inherit;font-size:12px;font-weight:700;cursor:pointer}.lnhub-sub.on{background:rgba(15,118,110,.15);border-color:#0f766e;color:#0f766e}.lnhub-mbar{padding:12px 14px;border-radius:14px;background:rgba(15,118,110,.08);border:1px solid rgba(15,118,110,.25);margin-bottom:10px}.lnhub-mtrack{height:8px;border-radius:99px;background:rgba(127,127,127,.2);overflow:hidden;margin-top:6px}.lnhub-mtrack i{display:block;height:100%;background:linear-gradient(90deg,#0f766e,#16a34a);border-radius:99px}.lnhub-list{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}.lnhub-item{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:14px;border:1px solid rgba(127,127,127,.22);background:var(--card,#fff);text-decoration:none;color:inherit}.lnhub-item b{display:block;font-size:14.5px}.lnhub-item small{display:block;font-size:12px;opacity:.78;margin-top:2px}.lnhub-pill{font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;white-space:nowrap;background:rgba(15,118,110,.12);color:#0f766e}.lnhub-pill.bad{background:rgba(220,38,38,.12);color:#dc2626}.lnhub-pill.warn{background:rgba(245,158,11,.16);color:#b45309}.lnhub-pill.ok{background:rgba(22,163,74,.14);color:#16a34a}.lnhub-empty{padding:16px;border-radius:14px;border:1px dashed rgba(127,127,127,.35);text-align:center;font-size:13.5px;opacity:.82}";
    (d.head || d.documentElement).appendChild(s);
  }
  function hubData() {
    var N = NL(), P = (N && N.parts) || [], SB = (N && N.subjects) || {};
    var lnAll = lsGet(K) || {}, rm = (N && N.readMap) ? N.readMap() : (lsGet("nursin_read_v1") || {});
    var pqAll = lsGet("nursin_partq_v1") || {};
    var retLs = (lsGet("nursin_ret_v1") || {}).L || {};
    var lab = function (x) { try { return N.label(x); } catch (e) { return x.n; } };
    var sbTxt = function (s) { var o = SB[s] || {}; return (o.e || "📚") + " " + T(o.ar || s, o.fr || o.ar || s); };
    var byBase = {};
    P.forEach(function (x) {
      var b = x.s + ":" + (x.l || x.t);
      if (!byBase[b]) byBase[b] = [];
      byBase[b].push(x);
    });

    // Weak mistakes map (built first so masteryOf knows if a lesson has active mistakes)
    var weakByBase = {};
    var wkRaw = (w.Weak && w.Weak.items ? w.Weak.items() : (lsGet("nursin_weak_v1") || {}).items) || {};
    var Ret = w.NursinRet;
    (w.QUIZ || []).forEach(function (q) {
      var e = wkRaw[q.id]; if (!e) return;
      var bid = Ret && Ret.ofQ ? Ret.ofQ(q) : null; if (!bid) return;
      var rec = weakByBase[bid] || (weakByBase[bid] = { id: bid, miss: 0, cnt: 0, score: null });
      rec.miss += (e.miss | 0) || 1; rec.cnt++;
    });
    var wkExRaw = lsGet("nursin_weekly_wrong_v1");
    var wkExIds = (wkExRaw && Array.isArray(wkExRaw.ids)) ? wkExRaw.ids : [];
    var wkExMap = {};
    for (var wi0 = 0; wi0 < wkExIds.length; wi0++) wkExMap[wkExIds[wi0]] = 1;
    var wkExCount = wkExIds.length;
    if (wkExCount) {
      (w.QUIZ || []).forEach(function (q) {
        if (!wkExMap[q.id]) return;
        var bid = Ret && Ret.ofQ ? Ret.ofQ(q) : null; if (!bid) return;
        var rec = weakByBase[bid] || (weakByBase[bid] = { id: bid, miss: 0, cnt: 0, score: null });
        rec.miss += 2; rec.cnt++; rec.fromWeekly = true;
      });
    }
    Object.keys(retLs).forEach(function (bid) {
      var sc = retLs[bid] && retLs[bid].s;
      if (sc != null && sc < 70) {
        var rec = weakByBase[bid] || (weakByBase[bid] = { id: bid, miss: 0, cnt: 0, score: sc });
        rec.score = sc;
      }
    });

    // Unified Single Source of Truth across ALL tabs & ALL site study surfaces (Learn Mode, Part Quiz, Quizzes/Cards, Reading)
    var mCache = {};
    function masteryOf(x) {
      if (!x) return { level: "none", pct: 0, pill: "🔒 غير متقَن", cls: "", icon: "🔒", prio: 4 };
      if (mCache[x.href]) return mCache[x.href];
      var pk = pkey(x), bid = x.s + ":" + (x.l || x.t);
      var o = lnAll[x.href] || null;
      var pq = pqAll[pk] || pqAll[bid] || null;
      var ret = retLs[bid] || null;
      var retS = (ret && ret.s != null) ? Math.round(ret.s) : null;
      var readOk = !!(N && N.isRead ? N.isRead(x, rm) : rm[pk]);
      var lnAns = (o && o.ans) ? Object.keys(o.ans).length : 0;
      var lnProg = !!(o && !o.fd && (lnAns > 0 || (o.i | 0) > 0));
      var pqPct = pq && pq.pct != null ? Math.round(pq.pct) : (pq ? 100 : null);
      var lnPct = o && o.pct != null ? Math.round(o.pct) : (o && o.fd ? 100 : null);

      var bestPct = 0;
      if (lnPct != null && lnPct > bestPct) bestPct = lnPct;
      if (pqPct != null && pqPct > bestPct) bestPct = pqPct;
      if (retS != null && retS > bestPct) bestPct = retS;

      var res;
      if ((o && o.m === 1) || bestPct >= 80) {
        res = { level: "mastered", pct: Math.max(80, bestPct), pill: "🏆 متقَن (" + Math.max(80, bestPct) + "٪)", cls: "ok", icon: "🏆", prio: 9 };
      } else if (o && o.pct != null && o.pct < 80) {
        res = { level: "partial", pct: o.pct, pill: "⚠️ متقَن جزئياً (" + o.pct + "٪)", cls: "bad", icon: "🟡", prio: 0 };
      } else if (lnProg) {
        var ep = Math.max(25, bestPct || 35);
        res = { level: "partial", pct: ep, pill: "🟡 مبلّش فيه (فقرة " + ((o.i | 0) + 1) + ")", cls: "warn", icon: "🟡", prio: 1 };
      } else if (retS != null && retS > 0) {
        res = { level: "partial", pct: retS, pill: (retS < 60 ? "💪 " : "🟡 ") + "متقَن جزئياً (" + retS + "٪)", cls: retS < 60 ? "bad" : "warn", icon: "🟡", prio: retS < 60 ? 1 : 2 };
      } else if (readOk) {
        res = { level: "partial", pct: 40, pill: "🟡 قريته — كمّل إتقانه", cls: "warn", icon: "🟡", prio: 2 };
      } else if (weakByBase[bid]) {
        res = { level: "none", pct: 15, pill: "💪 فيه أخطاء — بحاجة لإتقان", cls: "bad", icon: "🔒", prio: 1 };
      } else {
        res = { level: "none", pct: 0, pill: "🔒 غير متقَن بعد", cls: "", icon: "🔒", prio: 3 };
      }
      mCache[x.href] = res;
      return res;
    }

    function firstUnmasteredOf(baseId) {
      var arr = byBase[baseId] || [];
      for (var i = 0; i < arr.length; i++) {
        if (masteryOf(arr[i]).level !== "mastered") return arr[i];
      }
      return arr[0] || null;
    }

    var planItems = [], seenPlan = {};
    function pushPlan(x, tag) {
      if (!x || seenPlan[x.href]) return;
      seenPlan[x.href] = 1;
      planItems.push({ x: x, tag: tag, m: masteryOf(x) });
    }
    var pathObj = lsGet("nursin_path_v1");
    if (pathObj && Array.isArray(pathObj.steps)) {
      pathObj.steps.concat(pathObj.more || []).forEach(function (st0) {
        if (!st0) return;
        var px = st0.href ? partOf(st0.href) : null;
        if (!px && st0.id) px = firstUnmasteredOf(st0.id);
        if (!px) return;
        var tag = st0.k === "cls" ? "🏫 درس اليوم بالمعهد" : st0.k === "weak" || st0.k === "cvw" ? "💪 من نقاط ضعفك" : st0.k === "today" ? "⭐ درس اليوم (مخطط عثمان)" : st0.k === "mid" ? "🎯 خطة الامتحان" : "🧭 مسار اليوم";
        pushPlan(px, tag);
      });
    }
    if (N && N.todayPlan) {
      try { (N.todayPlan() || []).forEach(function (tp) { pushPlan(tp, "📅 جدول الصف اليوم"); }); } catch (e) {}
    }

    var weakItems = [];
    Object.keys(weakByBase).sort(function (a, b) {
      return (weakByBase[b].miss - weakByBase[a].miss) || ((weakByBase[a].score == null ? 99 : weakByBase[a].score) - (weakByBase[b].score == null ? 99 : weakByBase[b].score));
    }).forEach(function (bid) {
      var x = firstUnmasteredOf(bid); if (!x) return;
      var w0 = weakByBase[bid];
      var why = w0.miss ? ("غلطت فيه " + w0.miss + (w0.miss === 1 ? " مرّة" : w0.miss === 2 ? " مرّتين" : " مرّات")) : ("حفظك " + Math.round(w0.score) + "٪");
      weakItems.push({ x: x, why: why });
    });

    var progItems = [];
    Object.keys(lnAll).sort(function (a, b) { return (lnAll[b].ts || 0) - (lnAll[a].ts || 0); }).forEach(function (u0) {
      var o = lnAll[u0], px = partOf(u0);
      if (!px || !o || o.ph === "done" || o.fd) return;
      var ansN = o.ans ? Object.keys(o.ans).length : 0;
      if (ansN > 0 || (o.i | 0) > 0) progItems.push({ x: px, step: (o.i | 0) + 1, ansN: ansN });
    });

    var unmastered = [], mastered = [], partialCount = 0;
    P.forEach(function (x) {
      var m = masteryOf(x);
      if (m.level === "mastered") {
        mastered.push({ x: x, pct: m.pct });
      } else {
        if (m.level === "partial") partialCount++;
        unmastered.push({ x: x, prio: m.prio, note: m.pill, cls: m.cls, level: m.level });
      }
    });
    unmastered.sort(function (a, b) { return a.prio - b.prio; });

    var by = {}, ord = [];
    P.forEach(function (x) { if (!by[x.s]) { by[x.s] = []; ord.push(x.s); } by[x.s].push(x); });
    return { N: N, SB: SB, rm: rm, lnAll: lnAll, lab: lab, sbTxt: sbTxt, plan: planItems, weak: weakItems, prog: progItems, mastered: mastered, unmastered: unmastered, partialCount: partialCount, masteryOf: masteryOf, by: by, ord: ord, tot: P.length, wkExCount: wkExCount };
  }
  function pickHtml() {
    hubCss();
    var D = hubData(), R = w.NursinResume, r = null;
    try { r = R && R.get ? R.get() : null; } catch (e) {}
    if (hubTab === "plan" && !D.plan.length) hubTab = "mastery";
    var h = '<div class="lnhd"><div class="lnt"><small>📖 ' + T("وضع التعلّم والإتقان · PRO", "Mode apprentissage") + "</small><b>" + T("اختار الدرس يلي بدك تدرسه وتتقنه فقرة فقرة", "Choisis la leçon à maîtriser") + "</b></div></div>";
    if (proFree()) { var fr1 = freeState(); h += '<div class="lnhub-item" style="margin-bottom:10px;border-color:rgba(245,158,11,.5);background:rgba(245,158,11,.09)"><span><b>🎁 ' + (fr1 ? "استعملت درس الإتقان المجاني اليوم — بكرة درس جديد" : "عندك درس إتقان مجاني واحد اليوم") + '</b><small>' + T(fr1 ? "اختار أي درس وبعدو Pro بـ $4/شهر" : "افتح أي درس وادرسو فقرة فقرة مع الأسئلة — مجاناً", fr1 ? "Passe Pro pour continuer" : "Une leçon gratuite par jour") + '</small></span></div>'; }
    if (r && r.u) {
      var go = r.done && r.nx ? r.nx.u : r.u, gx = partOf(go);
      if (gx) h += '<a class="lnhub-item" href="' + esc(hrefFor(gx.href)) + '" style="margin-bottom:10px;border-color:rgba(15,118,110,.45);background:rgba(15,118,110,.07)"><span><b>▶ ' + T("كمّل من وين وقفت: ", "Continuer : ") + esc(D.lab(gx)) + '</b><small>' + esc(D.sbTxt(gx.s)) + '</small></span><span class="lnhub-pill">كمّل ←</span></a>';
    }
    var tabs = [
      { id: "smart",   label: "🧠 المختبر الذكي" },
      { id: "daily",   label: "🎭 تحدّي اليوم" },
      { id: "weekly",  label: "📅 دورة الأسبوع" },
      { id: "plan",    label: "🎯 خطة عثمان (" + D.plan.length + ")" },
      { id: "mastery", label: "🏆 وضع الإتقان (" + D.mastered.length + "/" + D.tot + ")" },
      { id: "weak",    label: "💪 نقاط ضعفي (" + D.weak.length + ")" },
      { id: "prog",    label: "⏳ مبلّش فيها (" + D.prog.length + ")" },
      { id: "all",     label: "📚 كل المواد (" + D.ord.length + ")" }
    ];
    h += '<div class="lnhub-tabs" role="tablist">';
    tabs.forEach(function (tb) { h += '<button type="button" class="lnhub-tab' + (hubTab === tb.id ? ' on' : '') + '" data-hubtab="' + tb.id + '">' + esc(tb.label) + '</button>'; });
    h += '</div>';
    if (hubTab === "smart") {
      h += '<div id="lnsmart-box"><p class="small">⏳ عم نفتح المختبر الذكي…</p></div>';
    } else if (hubTab === "daily") {
      h += '<div id="lndaily-box"></div>';
    } else if (hubTab === "weekly") {
      h += '<div class="lnhub-subtabs" id="lnwk-modes"><button type="button" class="lnhub-sub on" data-wkmode="week">📅 دورة الأسبوع</button><button type="button" class="lnhub-sub" data-wkmode="wrong">🎯 أخطائي بالدورة</button></div>' +
        '<div class="wk-card" id="lnweekly-box"><p class="small">⏳ عم حضّرلك دورة الأسبوع…</p></div>';
    } else if (hubTab === "plan") {
      if (D.plan.length) {
        h += '<div class="lnhub-list">';
        D.plan.forEach(function (it) {
          var m = it.m;
          var label = m.level === "none" ? "ابدأ ←" : m.pill;
          h += '<a class="lnhub-item" href="' + esc(hrefFor(it.x.href)) + '"><span><b>' + esc(D.lab(it.x)) + '</b><small>' + esc(it.tag) + ' · ' + esc(D.sbTxt(it.x.s)) + '</small></span><span class="lnhub-pill ' + m.cls + '">' + esc(label) + '</span></a>';
        });
        h += '</div>';
      } else h += '<div class="lnhub-empty">ما في دروس محددة بخطة اليوم بعد — فوت على <b>🏆 وضع الإتقان</b> لتشوف الدروس يلي بعد ما أتقنتها.</div>';
    } else if (hubTab === "mastery") {
      var effScore = D.mastered.length + D.partialCount * 0.4;
      var mpct = D.tot ? Math.min(100, Math.round(effScore / D.tot * 100)) : 0;
      h += '<div class="lnhub-mbar"><div style="display:flex;justify-content:space-between;align-items:center;font-size:13.5px;gap:8px;flex-wrap:wrap"><b>🏆 إتقانك العام: ' + mpct + '٪</b><small style="font-weight:700">🏆 متقَن: ' + D.mastered.length + ' · 🟡 جزئي: ' + D.partialCount + ' · 🔒 باقي: ' + (D.unmastered.length - D.partialCount) + '</small></div><div class="lnhub-mtrack"><i style="width:' + Math.max(2, mpct) + '%"></i></div></div>';
      if (D.wkExCount) {
        h += '<a class="lnhub-item" href="quiz.html?t=weeklywrong" style="margin-bottom:10px;border-color:rgba(245,158,11,.45);background:rgba(245,158,11,.09)"><span><b>🎯 عندك ' + D.wkExCount + ' غلط من دورة الأسبوع</b><small>اختبر حالك فيهون دغري لتنقلهم لخانة الإتقان</small></span><span class="lnhub-pill warn">اختبرني فوراً ←</span></a>';
      }
      var subCounts = {};
      D.unmastered.forEach(function (it) { subCounts[it.x.s] = (subCounts[it.x.s] || 0) + 1; });
      h += '<div class="lnhub-subtabs">';
      h += '<button type="button" class="lnhub-sub' + (hubSubj === "all" ? ' on' : '') + '" data-hubsubj="all">الكل (' + D.unmastered.length + ')</button>';
      D.ord.forEach(function (sk) {
        if (!subCounts[sk]) return;
        var sb = D.SB[sk] || {};
        h += '<button type="button" class="lnhub-sub' + (hubSubj === sk ? ' on' : '') + '" data-hubsubj="' + esc(sk) + '">' + esc((sb.e || "📚") + " " + T(sb.ar || sk, sb.fr || sb.ar || sk)) + ' (' + subCounts[sk] + ')</button>';
      });
      h += '</div>';
      var shown = D.unmastered.filter(function (it) { return hubSubj === "all" || it.x.s === hubSubj; });
      if (shown.length) {
        h += '<div class="lnhub-list">';
        shown.slice(0, 40).forEach(function (it) {
          h += '<a class="lnhub-item" href="' + esc(hrefFor(it.x.href)) + '"><span><b>' + esc(D.lab(it.x)) + '</b><small>' + esc(D.sbTxt(it.x.s)) + '</small></span><span class="lnhub-pill ' + it.cls + '">' + esc(it.note) + '</span></a>';
        });
        if (shown.length > 40) h += '<p class="small" style="text-align:center">اختار مادة محددة من فوق لعرض كل الدروس (' + shown.length + ' درس بحاجة لإتقان)</p>';
        h += '</div>';
      } else {
        h += '<div class="lnhub-empty">🎉 بطل! أتقنت كل دروس هالمادة بنسبة ٨٠٪ وفوق!</div>';
      }
      if (D.mastered.length) {
        h += '<details class="lnpeek lnpick"><summary>🏆 الدروس يلي أتقنتها (' + D.mastered.length + ')</summary><ul>' +
          D.mastered.map(function (it) { return '<li><a href="' + esc(hrefFor(it.x.href)) + '">' + esc(D.lab(it.x)) + ' — 🏆 ' + it.pct + '٪</a></li>'; }).join("") + '</ul></details>';
      }
    } else if (hubTab === "weak") {
      if (D.wkExCount) {
        h += '<a class="lnhub-item" href="quiz.html?t=weeklywrong" style="margin-bottom:10px;border-color:rgba(245,158,11,.45);background:rgba(245,158,11,.09)"><span><b>🎯 أخطاء دورة الأسبوع (' + D.wkExCount + ')</b><small>كويز سريع من 5 أسئلة على أخطائك بالدورة الأسبوعية</small></span><span class="lnhub-pill warn">اختبرني فوراً ←</span></a>';
      }
      if (D.weak.length) {
        h += '<div class="lnhub-list">';
        D.weak.forEach(function (it) { h += '<a class="lnhub-item" href="' + esc(hrefFor(it.x.href)) + '"><span><b>' + esc(D.lab(it.x)) + '</b><small>' + esc(D.sbTxt(it.x.s)) + '</small></span><span class="lnhub-pill bad">' + esc(it.why) + '</span></a>'; });
        h += '</div>';
      } else h += '<div class="lnhub-empty">🎉 ما عندك دروس ضعيفة مسجّلة لهلق! كل ما تحل كويزات، الدروس يلي بتغلط فيها بتتصفّى هون تلقائياً لتقوّيها.</div>';
    } else if (hubTab === "prog") {
      if (D.prog.length) {
        h += '<div class="lnhub-list">';
        D.prog.forEach(function (it) { h += '<a class="lnhub-item" href="' + esc(hrefFor(it.x.href)) + '"><span><b>' + esc(D.lab(it.x)) + '</b><small>' + esc(D.sbTxt(it.x.s)) + ' · واصل عالفقرة ' + it.step + '</small></span><span class="lnhub-pill">كمّل ←</span></a>'; });
        h += '</div>';
      } else h += '<div class="lnhub-empty">ما في دروس نصّها مخلّص حالياً. أي درس بتبلّش فيه وما بتكمّله بيطلعلك هون دغري.</div>';
    } else {
      D.ord.forEach(function (k) {
        var sb = D.SB[k] || {};
        var mC = D.by[k].filter(function (x) { return D.masteryOf(x).level === "mastered"; }).length;
        var pC = D.by[k].filter(function (x) { return D.masteryOf(x).level === "partial"; }).length;
        h += '<details class="lnpeek lnpick"><summary>' + esc((sb.e || "📚") + " " + T(sb.ar || k, sb.fr || sb.ar || k)) + " · 🏆 " + mC + (pC ? " · 🟡 " + pC : "") + " / " + D.by[k].length + "</summary><ul>" +
          D.by[k].map(function (x) {
            var m = D.masteryOf(x);
            return '<li><a href="' + esc(hrefFor(x.href)) + '">' + esc(D.lab(x)) + " " + m.icon + (m.level === "partial" && m.pct ? " (" + m.pct + "٪)" : "") + "</a></li>";
          }).join("") + "</ul></details>";
      });
    }
    return h;
  }
  var hubSyncWired = false;
  function drawHub() {
    if (!root) return;
    if (!hubSyncWired) {
      hubSyncWired = true;
      d.addEventListener("nursin:sync", function () { if (!U && root) drawHub(); });
    }
    root.innerHTML = pickHtml();
    if (hubTab === "smart") {
      var sbEl = d.getElementById("lnsmart-box");
      function mountSmart() {
        if (sbEl && w.NursinSmartLab && w.NursinSmartLab.render) w.NursinSmartLab.render(sbEl);
      }
      if (w.NursinSmartLab) mountSmart();
      else {
        var ss = d.createElement("script");
        ss.src = "assets/smart-lab.js?v=20261222a";
        ss.onload = mountSmart;
        (d.head || d.body || d.documentElement).appendChild(ss);
      }
    }
    if (hubTab === "daily" && w.NursinDailyStrat) {
      w.NursinDailyStrat.render(d.getElementById("lndaily-box"));
    }
    if (hubTab === "weekly") {
      var wb = d.getElementById("lnweekly-box");
      var wkMode = "week";
      function mountWeeklyHub() {
        if (!wb || !w.NursinWeeklyExam) return;
        var st0 = w.NursinWeeklyExam.getStatus();
        var wrBtn = root.querySelector('[data-wkmode="wrong"]');
        if (wrBtn) wrBtn.textContent = "🎯 أخطائي بالدورة (" + st0.wrongCount + ")";
        w.NursinWeeklyExam.renderInline(wb, wkMode);
      }
      var wms = root.querySelectorAll("[data-wkmode]");
      for (var wi = 0; wi < wms.length; wi++) {
        wms[wi].addEventListener("click", function () {
          wkMode = this.getAttribute("data-wkmode") || "week";
          for (var wj = 0; wj < wms.length; wj++) wms[wj].classList.toggle("on", wms[wj] === this);
          mountWeeklyHub();
        });
      }
      if (wb) {
        if (w.NursinWeeklyExam) mountWeeklyHub();
        else {
          var ws = d.createElement("script");
          ws.src = "assets/weekly-exam.js?v=20261212e";
          ws.onload = mountWeeklyHub;
          (d.head || d.body || d.documentElement).appendChild(ws);
        }
      }
    }
    var btns = root.querySelectorAll("[data-hubtab]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        hubTab = this.getAttribute("data-hubtab") || "plan";
        drawHub();
      });
    }
    var sbtns = root.querySelectorAll("[data-hubsubj]");
    for (var j = 0; j < sbtns.length; j++) {
      sbtns[j].addEventListener("click", function () {
        hubSubj = this.getAttribute("data-hubsubj") || "all";
        drawHub();
      });
    }
  }
  var FRK = "nursin_learn_free_v1";
  function freeDay() { try { return w.Nursin && w.Nursin.dayKey ? w.Nursin.dayKey() : new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); } catch (e) { return new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10); } }
  function freeState() { var o = lsGet(FRK); return o && o.d === freeDay() && o.href ? o : null; }
  function proFree() { return !!(w.NursinPro && w.NursinPro.canUse && w.NursinPro.canUse() === false); }
  function freeLockHtml(x) {
    var used = freeState();
    return '<div class="prolockbox"><h3>🎁 درسك المجاني اليوم خلص</h3><p class="small">فتحت اليوم درس الإتقان المجاني' + (used && used.href ? ' (<b>' + esc(used.href) + '</b>)' : '') + '. رجع بكرا لدرس مجاني جديد، أو فعّل Pro بـ <b>$4 / شهر</b> وكمّل كل الدروس فقرة فقرة.</p><p style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px"><button type="button" class="btn pri" id="lnprogo">⭐ فعّل Pro ($4/شهر)</button><a class="btn" href="learn.html" target="_top">📖 رجوع للدروس</a>' + (x ? '<a class="btn" href="' + esc(x.href) + '" target="_top">📄 الدرس العادي (مجاني)</a>' : '') + '</p></div>';
  }
  function proLockHtml(x) {
    var rAdm = !!(w.NursinPro && w.NursinPro.isRealAdmin && w.NursinPro.isRealAdmin());
    return '<div class="prolockbox"><h3>🔒 وضع التعلّم (PRO)</h3><p class="small">خلصت فترة التجربة المجانية (٣ أيام). فعّل اشتراك Pro بـ <b>$4 / شهر</b> عبر Whish Money لتكمل دراسة الدروس فقرة فقرة مع 🔒 قفل الإتقان و🧑‍🏫 بسّطلي.</p><p style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px">' +
      (rAdm ? '<button type="button" class="btn pri" id="lnadmexit">👑 خروج من معاينة الطالب (فتح كأدمن)</button>' : '') +
      '<button type="button" class="btn' + (rAdm ? '' : ' pri') + '" id="lnprogo">⭐ فعّل Pro ($4/شهر)</button>' +
      (x ? '<a class="btn" href="' + esc(x.href) + '" target="_top">📄 افتح الدرس العادي (مجاني)</a>' : '<a class="btn" href="index.html" target="_top">🏠 رجوع للرئيسية</a>') +
      '</p></div>';
  }
  var proUnlocked = false;
  function boot(){try{
    root = d.getElementById("ln-app"); if (!root) return;
    var m = /[?&]u=([^&#]+)/.exec(w.location.search); U = m ? decodeURIComponent(m[1]) : "";
    X = U ? partOf(U) : null;
    if (proFree()) {
      var freeOk = false, fr0 = freeState();
      if (!U) freeOk = true;
      else if (!fr0) { lsSet(FRK, { d: freeDay(), href: U }); freeOk = true; }
      else if (fr0.href === U) freeOk = true;
      if (!freeOk) {
        root.innerHTML = freeLockHtml(X);
        var fpb = d.getElementById("lnprogo"); if (fpb) fpb.onclick = function () { w.NursinPro.open("وضع التعلّم"); };
        var fretry = function () { if (!proUnlocked && w.NursinPro && w.NursinPro.canUse()) { proUnlocked = true; boot(); } };
        ["nursin:pro", "nursin:auth", "nursin:me"].forEach(function (ev) { d.addEventListener(ev, fretry); });
        return;
      }
    }
    if (w.NursinPro && !w.NursinPro.canUse() && false) {
      root.innerHTML = proLockHtml(X);
      var pb = d.getElementById("lnprogo"); if (pb) pb.onclick = function () { w.NursinPro.open("وضع التعلّم"); };
      var ax = d.getElementById("lnadmexit"); if (ax) ax.onclick = function () { w.NursinPro.setPreview(""); };
      var retry = function () { if (!proUnlocked && w.NursinPro && w.NursinPro.canUse()) { proUnlocked = true; boot(); } };
      ["nursin:pro", "nursin:auth", "nursin:me"].forEach(function (ev) { d.addEventListener(ev, retry); });
      return;
    }
    proUnlocked = true;
    if (!U) { drawHub(); return; }
    if (!X) { root.innerHTML = '<p class="lnerr">' + T("ما لقيت هالدرس 🤔", "Leçon introuvable") + ' — <a href="index.html">🧭 ' + T("رجوع للمسار", "Retour") + "</a></p>"; return; }
    U = X.href; ctxKey = pkey(X);
    S = st(U);
    if (/[?&]rev=1(?:&|$)/.test(w.location.search) && (S.ph === "done" || S.fd)) {
      S = { i: 0, qi: 0, rq: null, ri: 0, ph: "p", ans: {}, fin: {}, ts: Date.now(), fd: S.fd, m: S.m, pct: S.pct, finTs: S.finTs || 0 };
    }
    paras = []; root.innerHTML = head().replace(/فقرة 1 من 0|Paragraphe 1 sur 0 \(فقرة\)/, "…") + '<p class="lnload">⏳ ' + T("عم حضّرلك الدرس فقرة فقرة…", "Je prépare la leçon paragraphe par paragraphe…") + "</p>";
    root.addEventListener("click", onClick);
    if (locked()) { root.innerHTML = lockHtml(); d.addEventListener("nursin:auth", function (e) { if (e.detail && e.detail.signedIn) w.location.reload(); }); return; }
    loadPart(X, function (html) {
      paras = chunk(blocks(String(html || "").replace(/\s?\bglk-(x|tz)\b/g, "")));   // the sign-in blur classes of the lesson page, not the text
      if (!paras.length) { root.innerHTML = head() + '<p class="lnerr">' + T("ما قدرت حمّل الدرس هلّق 😕", "Impossible de charger la leçon") + ' — <a href="' + esc(X.href) + '" target="_top">📄 ' + T("افتح الدرس كامل", "Leçon complète") + "</a></p>"; return; }
      qSets = planMulti(paras, bankOf(X), ctxKey); qs = qSets.map(function(a){return a[0];}); fin = finalSetMulti(qSets, paras, ctxKey);
      var r = resumeAt(S, paras.length); S.i = Math.min(r.i, paras.length - 1); if (r.ph === "done") { S.ph = "done"; S.i = paras.length - 1; } else if (r.ph === "fin") S.ph = "fin"; else{S.ph=r.ph;var ql0=qSets[S.i]||[];S.qi=Math.max(0,Math.min(ql0.length-1,S.qi|0));if((S.ans||{})[S.i+":"+S.qi]!=null)S.ph="a";}ptInit();
      if (S.ph === "fin" && (S.fj | 0) >= fin.length) S.fj = 0;
      if (S.ph === "fin" && (S.fin || {})[S.fj | 0] == null) { /* resume on the unanswered one */ }
      put(U, S); progress(); draw();
      try { d.documentElement.classList.add("lnready"); } catch (e) {}
    });
  }catch(err){if(root)root.innerHTML='<p class=lnerr>⚠️ '+err.message+'</p>';}}
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : null);
