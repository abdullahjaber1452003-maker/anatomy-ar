/* 🎨 «كوميكس» — NotebookLM-style illustrated storyboard reader (Abdullah, Dec 27 2026).
   Replaces the old raw panel strip with a polished editorial reader:
   - hero cover with title + subtitle + meta chips
   - hand-drawn inline SVG scene illustrations per panel (clean flat art, teal identity, no external images)
   - numbered storyboard flow: illustration header + caption pill + elegant dialogue cards with SVG avatars
   - scene step navigation, take-away insight card, dark theme tokens, Arabic + French
   - «all» → library grid of stories; tapping a card opens the reader inline with #c=<key> hash routing.
   Draws into every [data-comic] slot (assets/comics-data.js). Pure HTML/CSS/SVG — works offline. */
(function (w, d) {
  "use strict";
  var uid = 0;

  function FR() { return !!(w.Lang && w.Lang.fr); }
  function T(ar, fr) { return FR() ? fr : ar; }
  function L(o) { return String((o && (FR() ? o.fr || o.ar : o.ar)) || ""); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }

  var WHO = {
    nurse: { ar: "ليلى · الممرضة", fr: "Laila · infirmière" },
    student: { ar: "إنت", fr: "Toi" },
    patient: { ar: "المريض", fr: "Le patient" }
  };

  function avaSvg(who) {
    if (who === "patient") return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#dbeafe"/><circle cx="20" cy="15" r="7" fill="#2563eb"/><path d="M7 37c0-8 6-13 13-13s13 5 13 13z" fill="#2563eb"/></svg>';
    if (who === "student") return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#fef3c7"/><circle cx="20" cy="15" r="7" fill="#d97706"/><path d="M7 37c0-8 6-13 13-13s13 5 13 13z" fill="#d97706"/></svg>';
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#ccfbf1"/><circle cx="20" cy="15" r="7" fill="#0f766e"/><path d="M7 37c0-8 6-13 13-13s13 5 13 13z" fill="#0f766e"/><rect x="14.5" y="6" width="11" height="6" rx="2" fill="#fff"/><rect x="19" y="7" width="2" height="4" fill="#0f766e"/><rect x="17" y="8" width="6" height="2" fill="#0f766e"/></svg>';
  }

  /* ---------- hand-drawn flat SVG scenes (600×240, slice) ---------- */
  var SHADOW = '<ellipse cx="300" cy="215" rx="188" ry="13" fill="#0f172a" opacity=".08"/>';
  function art(e) {
    var u = "cx" + (++uid), c1 = "#dff5f1", c2 = "#a9e0d8", b = "";
    if (e === "🏥") {
      c1 = "#d7f2ee"; c2 = "#a9e0d9";
      b = '<circle cx="512" cy="54" r="46" fill="#fff" opacity=".32"/><circle cx="94" cy="186" r="58" fill="#fff" opacity=".2"/>' + SHADOW +
        '<rect x="196" y="76" width="208" height="132" rx="18" fill="#fff" opacity=".95"/>' +
        '<rect x="280" y="42" width="40" height="40" rx="12" fill="#0f766e"/>' +
        '<rect x="292" y="50" width="16" height="24" rx="3" fill="#fff"/><rect x="288" y="54" width="24" height="16" rx="3" fill="#fff"/>' +
        '<rect x="218" y="100" width="32" height="24" rx="6" fill="#b7e4de"/><rect x="350" y="100" width="32" height="24" rx="6" fill="#b7e4de"/>' +
        '<rect x="218" y="140" width="32" height="24" rx="6" fill="#b7e4de"/><rect x="350" y="140" width="32" height="24" rx="6" fill="#b7e4de"/>' +
        '<rect x="278" y="152" width="44" height="56" rx="9" fill="#0f766e"/>' +
        '<circle cx="140" cy="188" r="20" fill="#34d399"/><rect x="135" y="188" width="10" height="22" rx="3" fill="#0b6b63"/>' +
        '<circle cx="466" cy="190" r="16" fill="#5eead4"/><rect x="462" y="190" width="8" height="18" rx="3" fill="#0b6b63"/>';
    } else if (e === "🩸") {
      c1 = "#ffe6e9"; c2 = "#f9b6c0";
      b = '<circle cx="120" cy="70" r="34" fill="#fff" opacity=".35"/><circle cx="486" cy="170" r="46" fill="#fff" opacity=".22"/>' + SHADOW +
        '<path d="M300 44C262 100 220 140 220 170a80 80 0 0 0 160 0c0-30-42-70-80-126Z" fill="#e11d48"/>' +
        '<path d="M272 128c-8 18-20 32-28 46" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity=".35"/>' +
        '<circle cx="180" cy="96" r="12" fill="#fb7185" opacity=".7"/><circle cx="430" cy="90" r="9" fill="#fb7185" opacity=".6"/><circle cx="446" cy="164" r="7" fill="#fb7185" opacity=".5"/>';
    } else if (e === "🧮" || e === "🔢") {
      c1 = "#e2f1ff"; c2 = "#b7d8f8";
      b = '<circle cx="130" cy="72" r="40" fill="#fff" opacity=".35"/><circle cx="480" cy="64" r="26" fill="#fff" opacity=".3"/>' + SHADOW +
        '<rect x="206" y="52" width="188" height="148" rx="24" fill="#fff" opacity=".96"/>' +
        '<rect x="228" y="74" width="144" height="42" rx="10" fill="#0f766e"/>' +
        '<text x="300" y="104" text-anchor="middle" font-family="Cairo,system-ui,sans-serif" font-size="26" font-weight="800" fill="#fff">15</text>' +
        '<circle cx="252" cy="142" r="10" fill="#b9dcf7"/><circle cx="300" cy="142" r="10" fill="#b9dcf7"/><circle cx="348" cy="142" r="10" fill="#b9dcf7"/>' +
        '<circle cx="252" cy="170" r="10" fill="#dbeafe"/><circle cx="300" cy="170" r="10" fill="#dbeafe"/><circle cx="348" cy="170" r="10" fill="#dbeafe"/>';
    } else if (e === "⏱️") {
      c1 = "#fff1d6"; c2 = "#ffdda1";
      b = '<circle cx="128" cy="70" r="36" fill="#fff" opacity=".35"/><circle cx="476" cy="64" r="28" fill="#fff" opacity=".28"/>' + SHADOW +
        '<rect x="284" y="40" width="32" height="24" rx="7" fill="#0f766e"/>' +
        '<rect x="372" y="68" width="26" height="18" rx="7" fill="#0f766e" transform="rotate(38 385 77)"/>' +
        '<circle cx="300" cy="140" r="78" fill="#fff"/>' +
        '<circle cx="300" cy="140" r="66" fill="none" stroke="#f3e6c8" stroke-width="3"/>' +
        '<circle cx="300" cy="140" r="78" fill="none" stroke="#0f766e" stroke-width="9"/>' +
        '<path d="M300 74v12M366 140h-12M300 206v-12M234 140h12" stroke="#0f766e" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M300 140V96" stroke="#0f766e" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M300 140h40" stroke="#f59e0b" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="300" cy="140" r="9" fill="#0f766e"/>';
    } else if (e === "🚨") {
      c1 = "#ffe1dc"; c2 = "#ffb0a5";
      b = '<circle cx="128" cy="82" r="46" fill="#fff" opacity=".32"/><circle cx="474" cy="62" r="30" fill="#fff" opacity=".28"/>' + SHADOW +
        '<path d="M300 22v24M230 40l12 22M370 40l-12 22M178 86l20 10M422 86l-20 10" stroke="#f97316" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M238 168a62 62 0 0 1 124 0Z" fill="#e11d48"/>' +
        '<path d="M262 128a40 40 0 0 1 28-22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".35"/>' +
        '<rect x="222" y="164" width="156" height="38" rx="16" fill="#0f766e"/>' +
        '<circle cx="258" cy="183" r="9" fill="#fde68a"/><circle cx="300" cy="183" r="9" fill="#fde68a"/><circle cx="342" cy="183" r="9" fill="#fde68a"/>';
    } else if (e === "🚑") {
      c1 = "#ffe7e2"; c2 = "#ffc0b5";
      b = '<circle cx="116" cy="66" r="36" fill="#fff" opacity=".32"/><circle cx="492" cy="52" r="28" fill="#fff" opacity=".26"/>' + SHADOW +
        '<rect x="160" y="78" width="36" height="18" rx="7" fill="#3b82f6"/><rect x="200" y="78" width="36" height="18" rx="7" fill="#e11d48"/>' +
        '<rect x="146" y="100" width="238" height="86" rx="18" fill="#fff"/>' +
        '<path d="M384 126h54l40 40v20h-94Z" fill="#fff"/>' +
        '<path d="M400 134h30l24 24h-54Z" fill="#bae6fd"/>' +
        '<rect x="278" y="130" width="16" height="44" rx="4" fill="#e11d48"/><rect x="264" y="144" width="44" height="16" rx="4" fill="#e11d48"/>' +
        '<rect x="166" y="136" width="72" height="18" rx="6" fill="#fee2e2"/>' +
        '<circle cx="220" cy="188" r="22" fill="#0f172a"/><circle cx="220" cy="188" r="9" fill="#94a3b8"/>' +
        '<circle cx="432" cy="188" r="22" fill="#0f172a"/><circle cx="432" cy="188" r="9" fill="#94a3b8"/>';
    } else if (e === "📈") {
      c1 = "#def7ec"; c2 = "#a8ecd3";
      b = '<circle cx="120" cy="66" r="38" fill="#fff" opacity=".32"/><circle cx="486" cy="176" r="40" fill="#fff" opacity=".2"/>' + SHADOW +
        '<rect x="112" y="56" width="376" height="146" rx="24" fill="#fff" opacity=".96"/>' +
        '<path d="M140 92H460M140 126H460M140 160H460" stroke="#cdeee6" stroke-width="2" stroke-dasharray="6 8"/>' +
        '<path d="M132 126h82l18-30 20 72 20-88 20 70 20-24h104" fill="none" stroke="#0f766e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="468" cy="126" r="10" fill="#14b8a6"/>';
    } else if (e === "💊") {
      c1 = "#ece8ff"; c2 = "#cec2fb";
      b = '<circle cx="126" cy="70" r="36" fill="#fff" opacity=".34"/><circle cx="486" cy="176" r="42" fill="#fff" opacity=".22"/>' + SHADOW +
        '<g transform="rotate(-26 300 136)">' +
        '<rect x="206" y="106" width="188" height="62" rx="31" fill="#fff"/>' +
        '<path d="M300 106h63a31 31 0 0 1 0 62h-63Z" fill="#0f766e"/>' +
        '<rect x="222" y="118" width="54" height="10" rx="5" fill="#e2e8f0" opacity=".9"/></g>' +
        '<circle cx="438" cy="84" r="20" fill="#fbbf24"/><rect x="424" y="81" width="28" height="6" rx="3" fill="#fff" opacity=".7"/>' +
        '<circle cx="162" cy="182" r="12" fill="#c4b5fd"/><circle cx="450" cy="176" r="9" fill="#a78bfa" opacity=".7"/>';
    } else if (e === "🧠") {
      c1 = "#f0e7ff"; c2 = "#d5c0fb";
      b = '<circle cx="122" cy="74" r="38" fill="#fff" opacity=".34"/><circle cx="482" cy="70" r="32" fill="#fff" opacity=".26"/>' + SHADOW +
        '<circle cx="300" cy="84" r="36" fill="#c084fc"/><circle cx="246" cy="106" r="34" fill="#c084fc"/><circle cx="354" cy="106" r="34" fill="#c084fc"/>' +
        '<circle cx="262" cy="152" r="36" fill="#c084fc"/><circle cx="338" cy="152" r="36" fill="#c084fc"/><circle cx="300" cy="136" r="46" fill="#c084fc"/>' +
        '<path d="M270 110c14-10 30-8 38 4M276 142c14 8 30 8 44-2M310 88c2 10 0 18-4 26" fill="none" stroke="#7e22ce" stroke-width="7" stroke-linecap="round" opacity=".55"/>' +
        '<rect x="288" y="176" width="24" height="26" rx="8" fill="#a855f7"/>';
    } else if (e === "🫀") {
      c1 = "#ffe5ee"; c2 = "#ffb6c9";
      b = '<circle cx="124" cy="72" r="38" fill="#fff" opacity=".34"/><circle cx="484" cy="176" r="42" fill="#fff" opacity=".22"/>' + SHADOW +
        '<path d="M300 200C250 166 204 136 204 100c0-28 22-46 48-46 20 0 37 11 48 28 11-17 28-28 48-28 26 0 48 18 48 46 0 36-46 66-96 100Z" fill="#f43f5e"/>' +
        '<path d="M236 118h26l10-18 12 36 12-44 12 36 10-10h46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<ellipse cx="246" cy="86" rx="14" ry="8" fill="#fff" opacity=".3" transform="rotate(-30 246 86)"/>';
    } else if (e === "⚡") {
      c1 = "#fff7cf"; c2 = "#ffe27c";
      b = '<circle cx="126" cy="74" r="38" fill="#fff" opacity=".34"/><circle cx="480" cy="170" r="40" fill="#fff" opacity=".22"/>' + SHADOW +
        '<path d="M336 32 216 142h76l-30 68 128-110h-78Z" fill="#f59e0b"/>' +
        '<path d="M322 54 250 128h48l-16 44Z" fill="#fbbf24"/>' +
        '<circle cx="182" cy="90" r="7" fill="#fff" opacity=".7"/><circle cx="438" cy="70" r="6" fill="#fff" opacity=".7"/><circle cx="446" cy="150" r="4" fill="#fff" opacity=".5"/>';
    } else if (e === "💉") {
      c1 = "#e3f2ff"; c2 = "#b4d7fb";
      b = '<circle cx="120" cy="70" r="36" fill="#fff" opacity=".32"/><circle cx="486" cy="176" r="42" fill="#fff" opacity=".22"/>' + SHADOW +
        '<g transform="rotate(-32 300 136)">' +
        '<rect x="238" y="114" width="176" height="44" rx="12" fill="#fff"/>' +
        '<rect x="248" y="119" width="86" height="34" rx="8" fill="#38bdf8" opacity=".85"/>' +
        '<path d="M352 114v44M378 114v44" stroke="#93c5fd" stroke-width="5" opacity=".7"/>' +
        '<rect x="192" y="124" width="48" height="24" rx="8" fill="#0f766e"/>' +
        '<rect x="414" y="104" width="18" height="64" rx="8" fill="#0f766e"/>' +
        '<rect x="432" y="131" width="44" height="10" rx="5" fill="#64748b"/></g>' +
        '<circle cx="486" cy="82" r="8" fill="#38bdf8"/><circle cx="520" cy="104" r="5" fill="#38bdf8" opacity=".7"/>';
    } else if (e === "🧪") {
      c1 = "#def7e9"; c2 = "#a9e9c8";
      b = '<circle cx="126" cy="72" r="38" fill="#fff" opacity=".34"/><circle cx="482" cy="172" r="40" fill="#fff" opacity=".22"/>' + SHADOW +
        '<rect x="286" y="58" width="28" height="42" rx="6" fill="#fff" opacity=".95"/>' +
        '<path d="M286 94 226 178a20 20 0 0 0 17 30h114a20 20 0 0 0 17-30L314 94Z" fill="#fff" opacity=".95"/>' +
        '<path d="M246 166h108l14 24a10 10 0 0 1-9 14H241a10 10 0 0 1-9-14Z" fill="#34d399"/>' +
        '<circle cx="282" cy="184" r="7" fill="#fff" opacity=".55"/><circle cx="320" cy="176" r="5" fill="#fff" opacity=".55"/>' +
        '<circle cx="300" cy="44" r="6" fill="#6ee7b7"/><circle cx="320" cy="30" r="4" fill="#6ee7b7" opacity=".8"/>';
    } else if (e === "🩺") {
      c1 = "#dff5f1"; c2 = "#a9e0d8";
      b = '<circle cx="126" cy="72" r="38" fill="#fff" opacity=".34"/><circle cx="482" cy="172" r="40" fill="#fff" opacity=".22"/>' + SHADOW +
        '<path d="M250 66v58a50 50 0 0 0 100 0V66" fill="none" stroke="#0f766e" stroke-width="12" stroke-linecap="round"/>' +
        '<circle cx="250" cy="62" r="10" fill="#0f766e"/><circle cx="350" cy="62" r="10" fill="#0f766e"/>' +
        '<path d="M300 174v16" stroke="#0f766e" stroke-width="12" stroke-linecap="round"/>' +
        '<circle cx="300" cy="206" r="18" fill="#fff" stroke="#0f766e" stroke-width="8"/>';
    } else {
      c1 = "#dff5f1"; c2 = "#a9e0d8";
      b = '<circle cx="126" cy="72" r="38" fill="#fff" opacity=".34"/><circle cx="482" cy="172" r="40" fill="#fff" opacity=".22"/>' + SHADOW +
        '<rect x="170" y="64" width="260" height="116" rx="40" fill="#fff" opacity=".95"/>' +
        '<path d="M300 180l-30 26v-26Z" fill="#fff" opacity=".95"/>' +
        '<circle cx="245" cy="122" r="11" fill="#0f766e"/><circle cx="300" cy="122" r="11" fill="#0f766e"/><circle cx="355" cy="122" r="11" fill="#0f766e"/>';
    }
    return '<svg class="cmx2-svg" viewBox="0 0 600 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="600" height="240" fill="url(#' + u + ')"/>' + b + '</svg>';
  }

  /* ---------- styles ---------- */
  function css() {
    if (d.getElementById("cmx2css")) return;
    var s = d.createElement("style"); s.id = "cmx2css";
    s.textContent =
      ".cmx2{--cm-paper:#fff;--cm-ink:#0f292e;--cm-mut:#5a7a80;--cm-line:rgba(15,118,110,.14);--cm-soft:#e3f5f2;--cm-accent:#0f766e;--cm-shadow:0 18px 44px -28px rgba(15,23,42,.45);margin:16px 0;font-family:inherit;color:var(--cm-ink)}" +
      "html[data-theme=night] .cmx2{--cm-paper:#102a2e;--cm-ink:#e7fbf7;--cm-mut:#8db3b7;--cm-line:rgba(153,246,228,.14);--cm-soft:#14353a;--cm-accent:#5eead4;--cm-shadow:0 18px 44px -28px rgba(0,0,0,.8)}" +
      ".cmx2 *{box-sizing:border-box}" +
      ".cmx2-hero{position:relative;overflow:hidden;border-radius:26px;padding:22px 22px 20px;background:linear-gradient(135deg,#0f766e,#115e59 55%,#0b3b3a);color:#fff;box-shadow:var(--cm-shadow);margin-bottom:14px}" +
      ".cmx2-orb{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(153,246,228,.42),rgba(153,246,228,0) 70%);pointer-events:none}" +
      ".cmx2-orb.o1{width:240px;height:240px;top:-90px;inset-inline-end:-70px}" +
      ".cmx2-orb.o2{width:170px;height:170px;bottom:-90px;inset-inline-start:-50px;opacity:.6}" +
      ".cmx2-eyebrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;position:relative;z-index:1}" +
      ".cmx2-badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.24);padding:4px 11px;border-radius:999px;color:#fff}" +
      ".cmx2-meta{font-size:11px;font-weight:700;color:rgba(240,253,250,.78)}" +
      ".cmx2-title{margin:10px 0 6px;font-size:clamp(20px,5vw,28px);line-height:1.4;font-weight:800;color:#fff;position:relative;z-index:1}" +
      ".cmx2-sub{margin:0;font-size:13px;line-height:1.75;color:rgba(240,253,250,.82);font-weight:600;position:relative;z-index:1}" +
      ".cmx2-steps{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 10px;margin-bottom:4px;scrollbar-width:none}" +
      ".cmx2-steps::-webkit-scrollbar{display:none}" +
      ".cmx2-step{flex:none;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--cm-line);background:var(--cm-paper);color:var(--cm-ink);border-radius:999px;padding:5px 11px 5px 6px;font-family:inherit;font-size:11.5px;font-weight:700;cursor:pointer;transition:background .2s,color .2s}" +
      ".cmx2-step b{width:20px;height:20px;border-radius:50%;background:var(--cm-soft);color:var(--cm-accent);display:grid;place-items:center;font-size:10.5px;font-weight:800}" +
      ".cmx2-step.on{background:var(--cm-accent);border-color:var(--cm-accent);color:#fff}" +
      ".cmx2-step.on b{background:rgba(255,255,255,.24);color:#fff}" +
      ".cmx2-flow{list-style:none;margin:0;padding:0;display:grid;gap:14px}" +
      ".cmx2-panel{background:var(--cm-paper);border:1px solid var(--cm-line);border-radius:24px;overflow:hidden;box-shadow:var(--cm-shadow);scroll-margin-top:84px}" +
      ".cmx2-art{position:relative;height:clamp(150px,42vw,230px);overflow:hidden;background:linear-gradient(135deg,#dff5f1,#a9e0d8)}" +
      ".cmx2-svg{position:absolute;inset:0;width:100%;height:100%;display:block}" +
      ".cmx2-num{position:absolute;top:12px;inset-inline-start:12px;width:30px;height:30px;border-radius:50%;background:rgba(15,118,110,.92);color:#fff;font-size:12.5px;font-weight:800;display:grid;place-items:center;box-shadow:0 6px 16px -6px rgba(0,0,0,.45)}" +
      ".cmx2-cap{position:absolute;bottom:12px;inset-inline-start:12px;max-width:calc(100% - 24px);background:rgba(255,255,255,.9);color:#0f292e;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font-size:11.5px;font-weight:800;padding:5px 12px;border-radius:999px;box-shadow:0 8px 20px -10px rgba(15,23,42,.45)}" +
      ".cmx2-dialog{display:grid;gap:10px;padding:14px 14px 16px}" +
      ".cmx2-line{display:flex;gap:10px;align-items:flex-start}" +
      ".cmx2-av{flex:none;width:34px;height:34px;border-radius:50%;overflow:hidden;border:2px solid var(--cm-soft);background:var(--cm-soft)}" +
      ".cmx2-av svg{width:100%;height:100%;display:block}" +
      ".cmx2-msg{flex:1;min-width:0}" +
      ".cmx2-who{display:block;font-size:10.5px;font-weight:800;color:var(--cm-accent);margin-bottom:3px}" +
      ".cmx2-bub{background:var(--cm-soft);border-start-start-radius:5px;border-start-end-radius:16px;border-end-end-radius:16px;border-end-start-radius:16px;padding:10px 13px;font-size:13.5px;line-height:1.85;font-weight:600;color:var(--cm-ink)}" +
      ".cmx2-line.who-patient .cmx2-bub{background:rgba(245,158,11,.13)}" +
      ".cmx2-line.who-student .cmx2-bub{background:rgba(56,189,248,.13)}" +
      "html[data-theme=night] .cmx2-line.who-patient .cmx2-bub{background:rgba(245,158,11,.16)}" +
      "html[data-theme=night] .cmx2-line.who-student .cmx2-bub{background:rgba(56,189,248,.16)}" +
      ".cmx2-line.who-patient .cmx2-who{color:#b45309}" +
      ".cmx2-line.who-student .cmx2-who{color:#0369a1}" +
      "html[data-theme=night] .cmx2-line.who-patient .cmx2-who{color:#fbbf24}" +
      "html[data-theme=night] .cmx2-line.who-student .cmx2-who{color:#7dd3fc}" +
      ".cmx2-key{display:flex;gap:12px;align-items:flex-start;margin-top:14px;padding:15px 16px;border-radius:22px;background:linear-gradient(135deg,rgba(15,118,110,.1),rgba(20,184,166,.05));border:1px solid var(--cm-line)}" +
      ".cmx2-keyi{flex:none;width:38px;height:38px;border-radius:12px;background:#0f766e;color:#fff;display:grid;place-items:center;font-size:18px}" +
      ".cmx2-key b{display:block;font-size:13px;margin-bottom:2px;color:var(--cm-accent)}" +
      ".cmx2-key p{margin:0;font-size:13px;line-height:1.85;font-weight:600;color:var(--cm-ink)}" +
      ".cmx2-libgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}" +
      ".cmx2-card{display:flex;flex-direction:column;padding:0;text-decoration:none;background:var(--cm-paper);border:1px solid var(--cm-line);border-radius:22px;overflow:hidden;box-shadow:var(--cm-shadow);cursor:pointer;transition:transform .2s,box-shadow .2s;color:var(--cm-ink);text-align:start;font-family:inherit;width:100%}" +
      ".cmx2-card:hover{transform:translateY(-3px)}" +
      ".cmx2-card:active{transform:scale(.985)}" +
      ".cmx2-cardart{position:relative;display:block;height:140px;overflow:hidden}" +
      ".cmx2-cardbody{padding:13px 15px 15px;display:flex;flex-direction:column;gap:5px;flex:1}" +
      ".cmx2-cardbody b{font-size:15px;line-height:1.5;font-weight:800}" +
      ".cmx2-cardbody small{font-size:11.5px;color:var(--cm-mut);font-weight:600;line-height:1.65}" +
      ".cmx2-cardmeta{margin-top:auto;padding-top:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:800;color:var(--cm-accent)}" +
      ".cmx2-back{display:inline-flex;align-items:center;gap:6px;margin:0 0 12px;border:1px solid var(--cm-line);background:var(--cm-paper);color:var(--cm-accent);border-radius:999px;padding:7px 14px;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer}" +
      ".cmx2-empty{margin:0;padding:18px;border:1px dashed var(--cm-line);border-radius:18px;text-align:center;font-size:13px;font-weight:700;color:var(--cm-mut)}" +
      "@media (min-width:760px){.cmx2-art{height:240px}.cmx2-dialog{padding:16px 18px 18px}.cmx2-bub{font-size:14px}}";
    (d.head || d.documentElement).appendChild(s);
  }

  /* ---------- markup builders ---------- */
  function heroHtml(kicker, meta, title, sub) {
    return '<header class="cmx2-hero"><span class="cmx2-orb o1" aria-hidden="true"></span><span class="cmx2-orb o2" aria-hidden="true"></span>' +
      '<div class="cmx2-eyebrow"><span class="cmx2-badge">' + kicker + '</span><span class="cmx2-meta">' + meta + '</span></div>' +
      '<h2 class="cmx2-title">' + esc(title) + '</h2>' +
      '<p class="cmx2-sub">' + esc(sub) + '</p></header>';
  }

  function readerHtml(key, strip, showBack) {
    var n = strip.panels.length, h = "";
    if (showBack) h += '<button type="button" class="cmx2-back">' + T("→ كل القصص", "→ Toutes les histoires") + '</button>';
    h += heroHtml(T("🎨 قصة مصوّرة من دروسك", "🎨 BD de tes cours"), n + ' ' + T("لوحات", "cases"), L(strip.t), L(strip.sub));
    h += '<div class="cmx2-steps" role="tablist" aria-label="' + esc(T("لوحات القصة", "Cases de l'histoire")) + '">';
    strip.panels.forEach(function (p, i) {
      h += '<button type="button" class="cmx2-step' + (i === 0 ? " on" : "") + '" role="tab" aria-selected="' + (i === 0 ? "true" : "false") + '" title="' + esc(L(p.cap)) + '"><b>' + (i + 1) + '</b><span>' + T("المشهد", "Scène") + ' ' + (i + 1) + '</span></button>';
    });
    h += '</div><ol class="cmx2-flow">';
    strip.panels.forEach(function (p, i) {
      h += '<li class="cmx2-panel"><div class="cmx2-art">' + art(p.scene) +
        '<span class="cmx2-num" aria-hidden="true">' + (i + 1) + '</span>' +
        (p.cap ? '<span class="cmx2-cap">' + esc(L(p.cap)) + '</span>' : '') +
        '</div><div class="cmx2-dialog">';
      (p.items || []).forEach(function (it) {
        var who = WHO[it.who] ? it.who : "nurse";
        h += '<div class="cmx2-line who-' + who + '"><span class="cmx2-av">' + avaSvg(who) + '</span>' +
          '<div class="cmx2-msg"><span class="cmx2-who">' + esc(L(WHO[who])) + '</span>' +
          '<div class="cmx2-bub">' + esc(L(it.say)) + '</div></div></div>';
      });
      h += '</div></li>';
    });
    h += '</ol>';
    if (strip.foot) h += '<footer class="cmx2-key"><span class="cmx2-keyi" aria-hidden="true">💡</span><div><b>' + T("خلاصة الدرس", "À retenir") + '</b><p>' + esc(L(strip.foot)) + '</p></div></footer>';
    return h;
  }

  function cardHtml(k, strip) {
    var first = strip.panels && strip.panels[0] ? strip.panels[0].scene : "💬";
    return '<button type="button" class="cmx2-card" data-cmx="' + esc(k) + '">' +
      '<span class="cmx2-cardart">' + art(first) + '</span>' +
      '<span class="cmx2-cardbody"><b>' + esc(L(strip.t)) + '</b><small>' + esc(L(strip.sub)) + '</small>' +
      '<span class="cmx2-cardmeta"><span>' + strip.panels.length + ' ' + T("لوحات", "cases") + '</span><span>' + T("اقرأ القصة ←", "Lire l'histoire →") + '</span></span></span></button>';
  }

  /* ---------- behaviours ---------- */
  function bindReader(slot) {
    var steps = slot.querySelectorAll(".cmx2-step"), panels = slot.querySelectorAll(".cmx2-panel");
    [].forEach.call(steps, function (b, i) {
      b.addEventListener("click", function () {
        [].forEach.call(steps, function (x) { x.classList.remove("on"); x.setAttribute("aria-selected", "false"); });
        b.classList.add("on"); b.setAttribute("aria-selected", "true");
        var p = panels[i]; if (!p) return;
        try { p.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { p.scrollIntoView(); }
      });
    });
  }

  function libHeroHtml(keys) {
    return heroHtml(T("🎨 مكتبة الكوميكس", "🎨 Bibliothèque BD"), keys.length + ' ' + T("قصص", "histoires"),
      T("قصص مصوّرة من دروسك", "Des BD illustrées de tes cours"),
      T("كل قصة بتلخّص فكرة أساسية من الدرس بلوحات مصوّرة — اقرأ، تذكّر، وطبّق بالمستشفى.", "Chaque histoire résume une idée clé d'un cours en cases illustrées — lis, retiens et applique à l'hôpital."));
  }

  function render(slot, key) {
    css();
    slot.className = "cmx2"; slot.setAttribute("dir", "rtl");
    if (key === "all") {
      var keys = Object.keys(w.COMICS || {});
      if (!keys.length) { slot.innerHTML = '<p class="cmx2-empty">' + T("ما في قصص بعد.", "Aucune histoire pour l'instant.") + '</p>'; return; }
      var h = libHeroHtml(keys) + '<div class="cmx2-libgrid">';
      keys.forEach(function (k) { h += cardHtml(k, w.COMICS[k]); });
      h += '</div>';
      slot.innerHTML = h;
      [].forEach.call(slot.querySelectorAll("[data-cmx]"), function (b) {
        b.addEventListener("click", function () { openReader(slot, b.getAttribute("data-cmx"), true); });
      });
      return;
    }
    var strip = w.COMICS && w.COMICS[key];
    if (!strip) { slot.innerHTML = ""; return; }
    slot.innerHTML = readerHtml(key, strip, false);
    bindReader(slot);
  }

  function openReader(slot, key, push) {
    var strip = w.COMICS && w.COMICS[key]; if (!strip) return;
    css();
    slot.className = "cmx2"; slot.setAttribute("dir", "rtl");
    slot.innerHTML = readerHtml(key, strip, true);
    bindReader(slot);
    var back = slot.querySelector(".cmx2-back");
    if (back) back.addEventListener("click", function () {
      if (push) { try { w.history.replaceState(null, "", w.location.pathname + w.location.search); } catch (e) {} }
      render(slot, "all");
    });
    if (push) { try { w.history.pushState(null, "", "#c=" + encodeURIComponent(key)); } catch (e) {} }
  }

  function boot() {
    [].forEach.call(d.querySelectorAll("[data-comic]"), function (slot) {
      try {
        var key = slot.getAttribute("data-comic");
        if (key === "all") {
          render(slot, "all");
          var m = /(?:^|[#&])c=([^&]+)/.exec((w.location && w.location.hash) || "");
          if (m) { try { var k = decodeURIComponent(m[1]); if (w.COMICS && w.COMICS[k]) openReader(slot, k, false); } catch (e) {} }
        } else render(slot, key);
      } catch (e) {}
    });
  }

  w.NursinComics = { render: render, open: openReader, boot: boot, _art: art };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(window, document);
