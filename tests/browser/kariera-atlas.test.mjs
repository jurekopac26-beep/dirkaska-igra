// Kariera Atlas, the map in a real page (js/kariera-atlas-zemljevid.js over js/kariera-atlas-svet.js; PR #1572): opened as the menu opens it
// (MenuDolina.open with the game's view, G.kariera()), in a new career and with the stars of stage 2:
//   1. it opens (MenuAtlas, not the old valley), no error in the console, a picture drawn
//   2. the limits of the renderer's own count: at most 25 draw calls, at most 60 thousand vertices
//   3. the 18 capsules; new: the stage capsules locked ('Opens at N ★', the lock), one NEXT; 9 ★: CLUB open, the rest still locked
//   4. a capsule tapped: its list over the map; Back closes the list first, then the map
// (the data, the roads and the build without a browser: tests/kariera-atlas.test.js)
// Run: node tests/browser/kariera-atlas.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('kariera-atlas');
const srv = await serve();
const browser = await launch();
const U = { motor: 0, gume: 0, zavore: 0, aero: 0 };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', car: 0 }, { width: 844, height: 390 });
  const reload = async (save) => { await page.evaluate((j) => localStorage.setItem('tdgp-career', JSON.stringify(j)), save); await page.reload(); await page.waitForFunction(() => window.__game, null, { timeout: 120000 }); };
  // the map opened as the menu opens it, its picture drawn: the capsules as they stand, the renderer's count
  const open = () => page.evaluate(async () => {
    const v = window.__game.kariera(), root = document.getElementById('app') || document.body;
    if (!v || !v.atlas || !window.MenuDolina) return { err: 'no view or no valley: ' + !!v + ' ' + !!(v && v.atlas) + ' ' + !!window.MenuDolina };
    const ok = MenuDolina.open({ root, view: v, izid: null, start: () => false, close: () => {} });
    const t0 = performance.now();
    while (performance.now() - t0 < 8000) { const r = window.MenuAtlas && MenuAtlas._R(); if (r && r.frames >= 3 && !r.moving) break; await new Promise(q => setTimeout(q, 100)); }
    const el = window.MenuAtlas && MenuAtlas.root(), caps = el ? [...el.querySelectorAll('.atl-cap')] : [];
    return { ok, atlas: !!(window.MenuAtlas && MenuAtlas.isOpen()), R: window.MenuAtlas && MenuAtlas._R(),
      caps: caps.map(b => ({ id: b.dataset.cap, lk: b.classList.contains('lk'), nx: b.classList.contains('nx'), sub: (b.querySelector('small') || {}).textContent || '' })) };
  });
  const capOf = (r, id) => r.caps.find(c => c.id === id) || {};
  const ST = ['club', 'national', 'elite', 'atlascup'];

  // 1.–3. a new career
  await reload({ v: 2, on: true, money: 0, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: U }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } });
  const a = await open();
  T.check('a new career: the map opens (MenuAtlas, not the old valley)', a.ok !== false && a.atlas, JSON.stringify({ ok: a.ok, atlas: a.atlas, err: a.err }));
  T.check('a picture drawn (frames, draw calls, vertices)', a.R && a.R.frames >= 1 && a.R.calls >= 1 && a.R.verts > 1000, JSON.stringify(a.R));
  T.check('at most 25 draw calls (the renderer\'s own count)', a.R && a.R.calls <= 25, a.R && a.R.calls + ' calls');
  T.check('at most 60 thousand vertices', a.R && a.R.verts <= 60000, a.R && a.R.verts + ' vertices');
  T.check('18 capsules, each once, each shown', a.caps.length === 18 && new Set(a.caps.map(c => c.id)).size === 18 && a.R && a.R.caps === 18, a.caps.map(c => c.id).join());
  T.check('new: the four stage capsules locked, \'Opens at N ★\'', ST.every(id => capOf(a, id).lk && /^Opens at \d+ ★$/.test(capOf(a, id).sub)), ST.map(id => id + ':' + capOf(a, id).sub).join(' | '));
  T.check('new: CLUB opens at 9 ★', capOf(a, 'club').sub === 'Opens at 9 ★', capOf(a, 'club').sub);
  T.check('one capsule NEXT', a.caps.filter(c => c.nx).length === 1, a.caps.filter(c => c.nx).map(c => c.id).join());

  // 4. a capsule tapped, Back
  const tap = await page.evaluate(async () => {
    const el = MenuAtlas.root(), b = el.querySelector('.atl-cap[data-cap="club"]');
    b.click(); await new Promise(q => setTimeout(q, 300));
    const over = !!el.querySelector('.atl-over'), txt = (el.querySelector('.atl-over') || {}).textContent || '';
    MenuAtlas.back(); await new Promise(q => setTimeout(q, 300));
    const after1 = { open: MenuAtlas.isOpen(), over: !!el.querySelector('.atl-over') };
    MenuAtlas.back(); await new Promise(q => setTimeout(q, 600));
    return { over, txt: txt.slice(0, 80), after1, after2: MenuAtlas.isOpen() };
  });
  T.check('CLUB tapped: its list over the map (still locked: \'Opens at 9 ★\')', tap.over && /Opens at 9 ★/.test(tap.txt), JSON.stringify(tap));
  T.check('Back: the list closed, the map still open; Back again: the map closed', tap.after1.open && !tap.after1.over && tap.after2 === false, JSON.stringify(tap));

  // 3. the stars of stage 2's threshold (three stage 1 events won: 3 ★ each)
  const ids = await page.evaluate(() => window.__game.kariera().atlas.stopnje[0].dogodki.filter(e => e.vrsta !== 'razred').slice(0, 3).map(e => e.id));
  await reload({ v: 2, on: true, money: 0, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: U }, pot: { stopnja: 1, pokali: Object.fromEntries(ids.map(id => [id, 1])), cilji: {}, prve: [], km: {} } });
  const b = await open();
  T.check('9 ★: CLUB open (its stars, no lock), NATIONAL, ELITE, ATLAS CUP still locked', b.atlas && !capOf(b, 'club').lk && /★ \d+\/\d+/.test(capOf(b, 'club').sub) && ST.slice(1).every(id => capOf(b, id).lk),
    ST.map(id => id + ':' + capOf(b, id).lk + ':' + capOf(b, id).sub).join(' | '));
  T.check('9 ★: the limits still kept', b.R && b.R.calls <= 25 && b.R.verts <= 60000, JSON.stringify(b.R));
  await page.evaluate(() => MenuAtlas.close(true));

  T.check('no error in the console', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
