const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SITE = path.join(__dirname, '..');
const FULL_DIR = process.env.NURSIN_FULL_DIR || path.join(SITE, '..', 'worker-points', 'backups');
const FULL_DATA = {
  'assets/quiz-data.js': 'quiz-data.full.js',
  'assets/why-data.js': 'why-data.full.js',
  'assets/blanks-data.js': 'blanks-data.full.js',
  'assets/cases-data.js': 'cases-data.full.js',
  'assets/link-data.js': 'link-data.full.js',
  'assets/reels-data.js': 'reels-data.full.js'
};
const read = f => {
  const fx = FULL_DATA[f] && path.join(FULL_DIR, FULL_DATA[f]);
  if (fx && fs.existsSync(fx)) return fs.readFileSync(fx, 'utf8');
  return fs.readFileSync(path.join(SITE, f), 'utf8');
};

function homeCtx(store = {}) {
  const ls = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  const ctx = {
    window: null,
    document: null,
    localStorage: ls,
    sessionStorage: ls,
    location: { pathname: '/index.html', search: '', hash: '', href: 'https://nursin.store/index.html', origin: 'https://nursin.store' },
    navigator: {},
    CustomEvent: function (t, d) { this.type = t; this.detail = d && d.detail; },
    setTimeout, clearTimeout, setInterval, clearInterval, Date, Math, JSON, Array, Object, String, Number, Boolean, RegExp, Intl, encodeURIComponent, decodeURIComponent, console
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('assets/lessons.js'), ctx);
  vm.runInContext(read('assets/ui.js'), ctx);
  vm.runInContext(read('assets/home.js'), ctx);
  return { ctx, store, H: ctx.HomePath };
}

test('home.js has no duplicate [data-hzt] handler and stays ES5-safe', () => {
  const src = read('assets/home.js');
  const code = src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
  const matches = code.match(/t\.closest\("\[data-hzt\]"\)/g) || [];
  assert.strictEqual(matches.length, 1);
  assert.ok(!/=>|`|\blet\b|\bconst\b|\?\.|\?\?/.test(code), 'home.js ES5-safe');
});

test('custom tasks: add, appear in path, toggle done, carry over, delete, and cloud merge', () => {
  const { H, store } = homeCtx();
  const p = H.plan();
  const t1 = H.ctAdd('تلخيص درس الـ ECG', 'cardio', 15);
  assert.ok(t1 && t1.id);
  assert.strictEqual(t1.sub, 'cardio');
  assert.strictEqual(t1.min, 15);

  let steps = H.allSteps(p);
  let cs = steps.find(s => s.k === 'custom' && s.id === t1.id);
  assert.ok(cs, 'custom task appears in allSteps');

  let html = H.pathHtml(p);
  assert.ok(html.includes('تلخيص درس الـ ECG'), 'custom task rendered in pathHtml');
  assert.ok(html.includes('data-hzcustdone="' + t1.id + '"'));
  assert.ok(html.includes('data-hzcustdel="' + t1.id + '"'));

  const doneVal = H.ctToggle(t1.id);
  assert.ok(doneVal > 0);
  assert.strictEqual(H.isDoneS(p, H.allSteps(p).find(s => s.k === 'custom' && s.id === t1.id)), true);

  // Undone task from an earlier day carries over with cf
  const arr = JSON.parse(store.nursin_custom_tasks_v1);
  arr.push({ id: 'cold1', t: 'مهمّة من مبارح', sub: '', min: 10, d: '2020-01-01', at: 100, doneAt: 0, del: 0 });
  store.nursin_custom_tasks_v1 = JSON.stringify(arr);
  const oldStep = H.allSteps(p).find(s => s.k === 'custom' && s.id === 'cold1');
  assert.ok(oldStep && oldStep.cf === '2020-01-01', 'undone older custom task gets cf');
  assert.ok(H.texts(oldStep).tag.includes('↩️'), 'carried custom task wears ↩️ tag');

  // Cloud merge prefers newer doneAt and deletion
  const merged = H.ctMerge(
    [{ id: 'm1', t: 'A', sub: '', min: 10, d: '2026-12-14', at: 10, doneAt: 0, del: 0 }],
    [{ id: 'm1', t: 'A', sub: '', min: 10, d: '2026-12-14', at: 10, doneAt: 500, del: 0 }, { id: 'm2', t: 'B', sub: 'neuro', min: 20, d: '2026-12-14', at: 20, doneAt: 0, del: 0 }]
  );
  assert.strictEqual(merged.length, 2);
  assert.strictEqual(merged.find(x => x.id === 'm1').doneAt, 500);

  assert.strictEqual(H.ctDel(t1.id), true);
  assert.strictEqual(H.allSteps(p).some(s => s.id === t1.id), false, 'deleted custom task removed');
});

test('snooze: hides step for today, shows restore bar, and restores all', () => {
  const { H } = homeCtx();
  const p = H.plan();
  const steps0 = H.allSteps(p);
  const target = steps0.find(s => s.k !== 'bus' && s.k !== 'osm');
  assert.ok(target, 'has snoozable step');
  const key = H.skey(target);

  H.snoozeAdd(key);
  assert.strictEqual(H.allSteps(p).some(s => H.skey(s) === key), false, 'snoozed step hidden');
  const htmlSnoozed = H.pathHtml(p);
  assert.ok(htmlSnoozed.includes('data-hzunsnooze'), 'restore bar rendered');

  H.snoozeClear();
  assert.strictEqual(H.allSteps(p).some(s => H.skey(s) === key), true, 'restored step visible again');
});

test('pro-games.js & link-game.js: Escape, swipe in triage, finish shortcuts, ES5-safe', () => {
  const pg = read('assets/pro-games.js');
  const lg = read('assets/link-game.js');
  assert.ok(!/=>|`|\blet\b|\bconst\b|\?\.|\?\?/.test(pg), 'pro-games.js ES5-safe');
  assert.ok(!/=>|`|\blet\b|\bconst\b|\?\.|\?\?/.test(lg), 'link-game.js ES5-safe');
  assert.strictEqual((pg.match(/e\.key === "Escape"/g) || []).length, 4, 'Escape in all 3 games + finishScreen');
  assert.ok(pg.includes('touchstart') && pg.includes('touchend'), 'swipe support in triage');
  assert.ok(lg.includes('e.key === "r"'), 'quick replay shortcut in link-game');

  const idxHtml = read('index.html');
  const gmsHtml = read('games.html');
  assert.ok(idxHtml.includes('assets/home.js?v=20261230f') && idxHtml.includes('assets/home.css?v=20261229a'));
  assert.ok(gmsHtml.includes('assets/link-game.js?v=20261221a') && gmsHtml.includes('assets/pro-games.js?v=20261221a'));
});

test('smooth app-feel CSS & smart DOM diffing', () => {
  const uiCss = read('assets/ui.css');
  const hmCss = read('assets/home.css');
  const hmJs = read('assets/home.js');
  assert.ok(uiCss.includes('touch-action:manipulation') && uiCss.includes('contain:layout style'));
  assert.ok(uiCss.includes('@view-transition'));
  assert.ok(hmCss.includes('touch-action:manipulation') && hmCss.includes('overscroll-behavior:contain'));
  assert.ok(hmJs.includes('function switchTab(') && hmJs.includes('function setHtml('));
});
