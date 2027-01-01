// Kariera Atlas, the map in a real page (js/kariera-atlas-zemljevid.js over js/kariera-atlas-svet.js; PR #1572): opened as the menu opens it
// (MenuDolina.open with the game's view, G.kariera()), in a new career and with the stars of stage 2:
//   1. it opens (MenuAtlas, not the old valley), no error in the console, a picture drawn
//   2. the limits of the renderer's own count: at most 25 draw calls, at most 250 thousand vertices
//   3. the 18 capsules; new: the stage capsules locked ('Opens at N ★', the lock), one NEXT; 9 ★: CLUB open, the rest still locked
//   4. a capsule tapped: its list over the map and the close view (step 3: js/kariera-atlas-blizu.js loaded then, its few draw calls);
//      Back closes the list and the close view first, then the map; TRUCK DEPOT (#1573; AIRFIELD off 17. 12.): the place's window on the right,
//      the close view behind it on the left; ✕ closes both, Back closes both, Back again the map
//   5. the picture as the plan (1280 × 720): each capsule its name and icon, all on the screen and none under the head; the head (CAREER
//      ROOKIE, ★ N/M to CLUB, its bar, the coins); NEXT's badge; the lots (AtlasElementi.lots); SCHOOL »In development«, closed by ×; a drag
//      moves the camera; no new pictures while nothing moves
// (the data, the roads and the build without a browser: tests/kariera-atlas.test.js)
// Run: node tests/browser/kariera-atlas.test.mjs
// (its time: 89 s in a session's container on 25. 12. 2026, where quick.test.mjs took 75 s, 54 s on GitHub)
// @run 64 s
import { serve, launch, openGame, checker, PROGA } from './lib.mjs';

const T = checker('kariera-atlas');
const srv = await serve();
const browser = await launch();
const U = { motor: 0, gume: 0, zavore: 0, aero: 0 };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: PROGA, car: 0 }, { width: 1280, height: 720 }, { menu: true });
  const reload = async (save) => { await page.evaluate((j) => localStorage.setItem('tdgp-career', JSON.stringify(j)), save); await page.reload(); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot, null, { timeout: 120000 }); };
  // the map opened as the menu opens it, its picture drawn: the capsules as they stand, the renderer's count
  const open = () => page.evaluate(async () => {
    const v = window.__game.kariera(), h = document.getElementById('menu-host'), root = (h && h.shadowRoot && h.shadowRoot.getElementById('mn'));   // (the menu's own frame in its shadow root, its styles: css/menu.css)
    if (!v || !v.atlas || !window.MenuDolina) return { err: 'no view or no valley: ' + !!v + ' ' + !!(v && v.atlas) + ' ' + !!window.MenuDolina };
    const ok = MenuDolina.open({ root, view: v, izid: null, start: () => false, close: () => {} });
    const t0 = performance.now();
    while (performance.now() - t0 < 8000) { const r = window.MenuAtlas && MenuAtlas._R(); if (r && r.frames >= 3 && !r.moving) break; await new Promise(q => setTimeout(q, 100)); }
    const el = window.MenuAtlas && MenuAtlas.root(), caps = el ? [...el.querySelectorAll('.atl-cap')] : [];
    return { ok, atlas: !!(window.MenuAtlas && MenuAtlas.isOpen()), R: window.MenuAtlas && MenuAtlas._R(), blizu: !!window.AtlasBlizu,
      caps: caps.map(b => ({ id: b.dataset.cap, lk: b.classList.contains('lk'), nx: b.classList.contains('nx'), sub: (b.querySelector('small') || {}).textContent || '' })) };
  });
  // the map opened from the menu's CAREER (the sheets of its places are the menu's: js/menu.js atlasActs)
  const izMenija = () => page.evaluate(async () => {
    const r = document.getElementById('menu-host').shadowRoot, wait = async (f) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < 20000) await new Promise(q => setTimeout(q, 100)); };
    if (MenuAtlas.isOpen()) MenuAtlas.back(); await wait(() => !MenuAtlas.isOpen());
    const b = [...r.querySelectorAll('[data-act="career"]')].find(e => e.offsetWidth); if (b) b.click(); await wait(() => MenuAtlas.isOpen() && (MenuAtlas._R() || {}).verts > 0);
    return MenuAtlas.isOpen();
  });
  // the head, the capsules' boxes and contents (5.)
  const look = () => page.evaluate(() => {
    const el = MenuAtlas.root(), box = (e) => { const r = e.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }; };
    const q = (s) => el.querySelector(s), tx = (s) => ((q(s) || {}).textContent || '').replace(/\s+/g, ' ').trim();
    return {
      W: innerWidth, H: innerHeight,
      head: ['.atl-back', '.atl-title', '.atl-z', '.atl-coins'].map(s => q(s) && box(q(s))),
      title: [tx('.atl-title b'), tx('.atl-title small')].join(' ').trim(), z: tx('.atl-z'), coins: tx('.atl-coins'), bar: (q('.atl-bar b') || { style: {} }).style.width, barW: q('.atl-bar') ? q('.atl-bar').getBoundingClientRect().width : 0,
      caps: [...el.querySelectorAll('.atl-cap')].map(b => ({ id: b.dataset.cap, name: ((b.querySelector('b') || {}).textContent || '').trim(), svg: !!b.querySelector('em svg'), nx: b.classList.contains('nx'), badge: !!b.querySelector('.atl-nx'), shown: getComputedStyle(b).display !== 'none' && getComputedStyle(b).visibility !== 'hidden', ...box(b) })),
      lots: window.AtlasElementi && typeof AtlasElementi.lots === 'function' ? AtlasElementi.lots() : null,
    };
  });
  const over = (a, b) => a && b && a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  const capOf = (r, id) => r.caps.find(c => c.id === id) || {};

  // 1.–3. a new career
  await reload({ v: 2, on: true, money: 0, earned: 0, races: 0, wins: 0, cars: ['levs'], upg: { levs: U }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } });
  const a = await open();
  T.check('a new career: the map opens (MenuAtlas, not the old valley)', a.ok !== false && a.atlas, JSON.stringify({ ok: a.ok, atlas: a.atlas, err: a.err }));
  T.check('a picture drawn (frames, draw calls, vertices)', a.R && a.R.frames >= 1 && a.R.calls >= 1 && a.R.verts > 1000, JSON.stringify(a.R));
  T.check('at most 25 draw calls (the renderer\'s own count)', a.R && a.R.calls <= 25, a.R && a.R.calls + ' calls');
  T.check('at most 250 thousand vertices', a.R && a.R.verts <= 250000, a.R && a.R.verts + ' vertices');
  T.check('9 capsules (30. 12.: POLICE off), each once, each shown', a.caps.length === 9 && new Set(a.caps.map(c => c.id)).size === 9 && a.R && a.R.caps === 9, a.caps.map(c => c.id).join());
  T.check('the 8 places off the map (17. 12.)', ['airfield', 'trophies', 'train', 'guestcars', 'club', 'national', 'elite', 'atlascup'].every(id => !capOf(a, id).id), a.caps.map(c => c.id).join());
  T.check('one capsule NEXT', a.caps.filter(c => c.nx).length === 1, a.caps.filter(c => c.nx).map(c => c.id).join());

  // 5. the picture as the plan
  const L = await look();
  T.check('each capsule its name and its icon (em svg)', L.caps.length === 9 && L.caps.every(c => c.name && c.svg), L.caps.filter(c => !c.name || !c.svg).map(c => c.id).join());
  T.check('every capsule on the screen (1280 × 720)', L.W === 1280 && L.H === 720 && L.caps.every(c => c.shown && c.x0 >= 0 && c.y0 >= 0 && c.x1 <= L.W && c.y1 <= L.H), L.caps.filter(c => !(c.x0 >= 0 && c.y0 >= 0 && c.x1 <= L.W && c.y1 <= L.H)).map(c => c.id + '@' + [c.x0, c.y0, c.x1, c.y1].map(Math.round)).join(' '));
  T.check('no capsule under the head (Back, the title, the stars, the coins)', L.head.every(Boolean) && L.caps.every(c => !L.head.some(h => over(c, h))), L.caps.filter(c => L.head.some(h => over(c, h))).map(c => c.id).join() || L.head.map(Boolean).join());
  T.check('the head: CAREER ROOKIE, ★ 0 of them all (17. 12.: CLUB off the map, no »to CLUB«), the bar empty, the coins', L.title === 'CAREER ROOKIE' && /^★ 0\/\d+$/.test(L.z) && !/CLUB/.test(L.z) && L.bar === '0%' && L.barW > 20 && /\d/.test(L.coins), JSON.stringify({ t: L.title, z: L.z, bar: L.bar, barW: L.barW, coins: L.coins }));
  T.check('NEXT: its badge (.atl-nx) on it alone', L.caps.filter(c => c.nx).length === 1 && L.caps.every(c => c.badge === c.nx), L.caps.filter(c => c.badge || c.nx).map(c => c.id).join());
  T.check('the lots (AtlasElementi.lots): 6 or more (30. 12.: 9 capsules), half sizes between 0 and 40 m', Array.isArray(L.lots) && L.lots.length >= 6 && L.lots.every(l => l.hw > 0 && l.hw < 40 && l.hd > 0 && l.hd < 40 && Number.isFinite(l.dx) && Number.isFinite(l.dz)), L.lots && L.lots.length + ' ' + JSON.stringify(L.lots && L.lots.find(l => !(l.hw > 0 && l.hw < 40 && l.hd > 0 && l.hd < 40))));
  T.check('CAREER in the menu: the map', await izMenija());
  const tr = await page.evaluate(async () => {
    const el = MenuAtlas.root(); el.querySelector('.atl-cap[data-cap="school"]').click(); await new Promise(q => setTimeout(q, 300));
    const r = document.getElementById('menu-host').shadowRoot, s = r.querySelector('.sheet.krog.kraj'), txt = s ? s.textContent : '', open = MenuAtlas.isOpen(), over = !!el.querySelector('.atl-over');
    const x = s && s.querySelector('[data-act="kkatlas"]'); if (x) x.click(); const t0 = performance.now(); while (!MenuAtlas.isOpen() && performance.now() - t0 < 20000) await new Promise(q => setTimeout(q, 100));
    return { sheet: !!s, en: /SCHOOL/.test(txt), dev: /In development/.test(txt), over, open, x: !!x, back: MenuAtlas.isOpen() };
  });
  T.check('SCHOOL tapped: the same sheet as CIRCUIT (30. 12.), no window over the map; ‹ back to the map', tr.sheet && tr.en && !tr.dev && !tr.over && !tr.open && tr.x && tr.back, JSON.stringify(tr));
  await page.waitForFunction(() => (MenuAtlas._R() || {}).verts > 0, null, { timeout: 60000 });
  // (on a slow machine (CI, software drawing) the last frame can still be pending: first wait for it, up to 8 s, then 1 s of nothing)
  const still = await page.evaluate(async () => { const t0 = performance.now(); while (MenuAtlas._R().moving && performance.now() - t0 < 8000) await new Promise(q => setTimeout(q, 100));
    const f0 = MenuAtlas._R().frames; await new Promise(q => setTimeout(q, 1000)); const r = MenuAtlas._R(); return { f0, f1: r.frames, moving: r.moving }; });
  T.check('nothing moving: no new pictures (1 s)', still.f1 === still.f0 && !still.moving, JSON.stringify(still));
  const c0 = await page.evaluate(() => { const r = MenuAtlas._R(); return { cx: r.cx, cz: r.cz }; });
  await page.mouse.move(640, 560); await page.mouse.down(); await page.mouse.move(520, 480, { steps: 8 }); await page.mouse.up();
  const c1 = await page.evaluate(async () => { const t0 = performance.now(); while (MenuAtlas._R().moving && performance.now() - t0 < 40000) await new Promise(q => setTimeout(q, 100)); const r = MenuAtlas._R(); return { cx: r.cx, cz: r.cz, frames: r.frames, moving: r.moving }; });
  T.check('a drag moves the camera (cx, cz), then it stops', (Math.abs(c1.cx - c0.cx) > .5 || Math.abs(c1.cz - c0.cz) > .5) && !c1.moving, JSON.stringify({ c0, c1 }));

  // 4. a capsule tapped: its list and the close view (step 3, loaded at the tap), Back
  const tap = await page.evaluate(async () => {
    MenuAtlas.on('dealer', null);   // (the map alone, without the menu's sheet: tools/atlas-posnetek.mjs --mesto)
    const el = MenuAtlas.root(), b = el.querySelector('.atl-cap[data-cap="dealer"]');
    b.click(); const t0 = performance.now();
    // (the close view loaded and its frames drawn: on a slow machine (CI) the map's last frame can still be the one counted)
    while (!(MenuAtlas._R().near > 0 && !MenuAtlas._R().moving && MenuAtlas._R().calls <= 4) && performance.now() - t0 < 8000) await new Promise(q => setTimeout(q, 100));
    await new Promise(q => setTimeout(q, 400));
    const over = !!el.querySelector('.atl-over'), txt = (el.querySelector('.atl-over') || {}).textContent || '', r = MenuAtlas._R();
    const near = { verts: r.near, calls: r.calls, cls: el.classList.contains('near'), lazy: !!window.AtlasBlizu };
    MenuAtlas.back(); await new Promise(q => setTimeout(q, 300));
    const after1 = { open: MenuAtlas.isOpen(), over: !!el.querySelector('.atl-over'), near: MenuAtlas._R().near, cls: el.classList.contains('near') };
    MenuAtlas.back(); await new Promise(q => setTimeout(q, 600));
    return { over, txt: txt.slice(0, 80), near, after1, after2: MenuAtlas.isOpen() };
  });
  T.check('DEALER, the map alone: its name over the map', tap.over && /DEALER/.test(tap.txt), JSON.stringify(tap));
  T.check('DEALER tapped: the close view (its file loaded only then, its vertices, at most 4 draw calls)', !a.blizu && tap.near.lazy && tap.near.verts > 500 && tap.near.calls >= 1 && tap.near.calls <= 4 && tap.near.cls, JSON.stringify(Object.assign({ atOpen: a.blizu }, tap.near)));
  T.check('Back: the list and the close view closed, the map still open; Back again: the map closed', tap.after1.open && !tap.after1.over && !tap.after1.near && !tap.after1.cls && tap.after2 === false, JSON.stringify(tap));

  // 3. the stars of stage 2's threshold (three stage 1 events won: 3 ★ each)
  const ids = await page.evaluate(() => window.__game.kariera().atlas.stopnje[0].dogodki.filter(e => e.vrsta !== 'razred').slice(0, 3).map(e => e.id));
  await reload({ v: 2, on: true, money: 0, earned: 0, races: 0, wins: 0, cars: ['levs'], upg: { levs: U }, pot: { stopnja: 1, pokali: Object.fromEntries(ids.map(id => [id, 1])), cilji: {}, prve: [], km: {} } });
  const b = await open();
  const sto = await page.evaluate(() => window.__game.kariera().atlas.stopnje.map(s => !!s.odprta));
  T.check('9 ★: stage 2 open, 3–5 still locked (the stars\' logic as before)', b.atlas && sto[1] && !sto[2] && !sto[3] && !sto[4], sto.join());
  T.check('9 ★: the limits still kept', b.R && b.R.calls <= 25 && b.R.verts <= 250000, JSON.stringify(b.R));

  // 4. every place of the map opens the same sheet as CIRCUIT (30. 12.): its hero picture, its cards or »In development«, ‹ back to the map
  await izMenija();
  const L4 = await page.evaluate(async () => {
    const out = [], r = document.getElementById('menu-host').shadowRoot, wait = async (f) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < 30000) await new Promise(q => setTimeout(q, 100)); };
    const ids = [...MenuAtlas.root().querySelectorAll('.atl-cap')].map(c => c.dataset.cap).filter(id => !['garage'].includes(id));
    for (const id of ids) {
      for (const o of r.querySelectorAll('.sheet.krog')) o.dataset.prej = '1';   // (the one before stays under the open map)
      MenuAtlas.root().querySelector('.atl-cap[data-cap="' + id + '"]').click(); await wait(() => r.querySelector('.sheet.krog.v25:not([data-prej])'));
      const s = r.querySelector('.sheet.krog.v25:not([data-prej])'), im = s && s.querySelector('.kv-hero .kv-3d'); if (im) await im.decode().catch(() => 0);
      out.push({ id, sheet: !!s, map: MenuAtlas.isOpen(), hero: im ? im.naturalWidth : 0, cards: s ? s.querySelectorAll('.kv-list .kv-card').length : 0, dev: !!(s && s.querySelector('.kv-dev')) });
      const b = s && s.querySelector('[data-act="kkatlas"]'); if (b) b.click(); await wait(() => MenuAtlas.isOpen() && MenuAtlas.root() && MenuAtlas.root().querySelector('.atl-cap'));
    }
    return out;
  });
  T.check('every place its sheet with its picture (8 without the garage), the map closed under it', L4.length === 8 && L4.every(x => x.sheet && !x.map && x.hero === 780), JSON.stringify(L4));
  T.check('RALLY, STREET, SCHOOL, TRUCK DEPOT with cards; RACE WEEKEND and DEALER in development', L4.every(x => (['raceweek', 'dealer'].includes(x.id) ? x.dev && !x.cards : x.cards > 0 && !x.dev)), L4.map(x => x.id + ':' + x.cards).join(' '));
  await page.evaluate(() => MenuAtlas.close(true));

  T.check('no error in the console', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
