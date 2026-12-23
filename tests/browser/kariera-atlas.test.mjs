// Kariera Atlas, the map in a real page (js/kariera-atlas-zemljevid.js over js/kariera-atlas-svet.js; PR #1572): opened as the menu opens it
// (MenuDolina.open with the game's view, G.kariera()), in a new career and with the stars of stage 2:
//   1. it opens (MenuAtlas, not the old valley), no error in the console, a picture drawn
//   2. the limits of the renderer's own count: at most 25 draw calls, at most 250 thousand vertices
//   3. the 18 capsules; new: the stage capsules locked ('Opens at N ★', the lock), one NEXT; 9 ★: CLUB open, the rest still locked
//   4. a capsule tapped: its list over the map and the close view (step 3: js/kariera-atlas-blizu.js loaded then, its few draw calls);
//      Back closes the list and the close view first, then the map; AIRFIELD and TRUCK DEPOT (#1573): the place's window on the right,
//      the close view behind it on the left; ✕ closes both, Back closes both, Back again the map
//   5. the picture as the plan (1280 × 720): each capsule its name and icon, all on the screen and none under the head; the head (CAREER
//      ROOKIE, ★ N/M to CLUB, its bar, the coins); NEXT's badge; the lots (AtlasElementi.lots); TRAIN »In development«, closed by ×; a drag
//      moves the camera; no new pictures while nothing moves
//   6. SCHOOL: the drive through the school from its window and back to it (Nazaj), the lessons from there too, their Nazaj back to the window
// (the data, the roads and the build without a browser: tests/kariera-atlas.test.js)
// Run: node tests/browser/kariera-atlas.test.mjs
import { serve, launch, openGame, simulate, checker } from './lib.mjs';

const T = checker('kariera-atlas');
const srv = await serve();
const browser = await launch();
const U = { motor: 0, gume: 0, zavore: 0, aero: 0 };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', car: 0 }, { width: 1280, height: 720 }, { menu: true });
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
  const ST = ['club', 'national', 'elite', 'atlascup'];

  // 1.–3. a new career
  await reload({ v: 2, on: true, money: 0, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: U }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } });
  const a = await open();
  T.check('a new career: the map opens (MenuAtlas, not the old valley)', a.ok !== false && a.atlas, JSON.stringify({ ok: a.ok, atlas: a.atlas, err: a.err }));
  T.check('a picture drawn (frames, draw calls, vertices)', a.R && a.R.frames >= 1 && a.R.calls >= 1 && a.R.verts > 1000, JSON.stringify(a.R));
  T.check('at most 25 draw calls (the renderer\'s own count)', a.R && a.R.calls <= 25, a.R && a.R.calls + ' calls');
  T.check('at most 250 thousand vertices', a.R && a.R.verts <= 250000, a.R && a.R.verts + ' vertices');
  T.check('18 capsules, each once, each shown', a.caps.length === 18 && new Set(a.caps.map(c => c.id)).size === 18 && a.R && a.R.caps === 18, a.caps.map(c => c.id).join());
  T.check('new: the four stage capsules locked, \'Opens at N ★\'', ST.every(id => capOf(a, id).lk && /^Opens at \d+ ★$/.test(capOf(a, id).sub)), ST.map(id => id + ':' + capOf(a, id).sub).join(' | '));
  T.check('new: CLUB opens at 9 ★', capOf(a, 'club').sub === 'Opens at 9 ★', capOf(a, 'club').sub);
  T.check('one capsule NEXT', a.caps.filter(c => c.nx).length === 1, a.caps.filter(c => c.nx).map(c => c.id).join());

  // 5. the picture as the plan
  const L = await look();
  T.check('each capsule its name and its icon (em svg)', L.caps.length === 18 && L.caps.every(c => c.name && c.svg), L.caps.filter(c => !c.name || !c.svg).map(c => c.id).join());
  T.check('every capsule on the screen (1280 × 720)', L.W === 1280 && L.H === 720 && L.caps.every(c => c.shown && c.x0 >= 0 && c.y0 >= 0 && c.x1 <= L.W && c.y1 <= L.H), L.caps.filter(c => !(c.x0 >= 0 && c.y0 >= 0 && c.x1 <= L.W && c.y1 <= L.H)).map(c => c.id + '@' + [c.x0, c.y0, c.x1, c.y1].map(Math.round)).join(' '));
  T.check('no capsule under the head (Back, the title, the stars, the coins)', L.head.every(Boolean) && L.caps.every(c => !L.head.some(h => over(c, h))), L.caps.filter(c => L.head.some(h => over(c, h))).map(c => c.id).join() || L.head.map(Boolean).join());
  T.check('the head: CAREER ROOKIE, ★ 0/9 to CLUB, the bar empty, the coins', L.title === 'CAREER ROOKIE' && /^★ 0\/9 to CLUB$/.test(L.z) && L.bar === '0%' && L.barW > 20 && /\d/.test(L.coins), JSON.stringify({ t: L.title, z: L.z, bar: L.bar, barW: L.barW, coins: L.coins }));
  T.check('NEXT: its badge (.atl-nx) on it alone', L.caps.filter(c => c.nx).length === 1 && L.caps.every(c => c.badge === c.nx), L.caps.filter(c => c.badge || c.nx).map(c => c.id).join());
  T.check('the lots (AtlasElementi.lots): 8 or more, half sizes between 0 and 40 m', Array.isArray(L.lots) && L.lots.length >= 8 && L.lots.every(l => l.hw > 0 && l.hw < 40 && l.hd > 0 && l.hd < 40 && Number.isFinite(l.dx) && Number.isFinite(l.dz)), L.lots && L.lots.length + ' ' + JSON.stringify(L.lots && L.lots.find(l => !(l.hw > 0 && l.hw < 40 && l.hd > 0 && l.hd < 40))));
  const tr = await page.evaluate(async () => {
    const el = MenuAtlas.root(); el.querySelector('.atl-cap[data-cap="train"]').click(); await new Promise(q => setTimeout(q, 300));
    const o = el.querySelector('.atl-over'), txt = o ? o.textContent : '';
    const x = o && o.querySelector('[data-x]'); if (x) x.click(); await new Promise(q => setTimeout(q, 300));
    return { over: !!o, dev: /In development/.test(txt), x: !!x, after: !!el.querySelector('.atl-over'), open: MenuAtlas.isOpen() };
  });
  T.check('TRAIN tapped: »In development« over the map; × closes it, the map stays', tr.over && tr.dev && tr.x && !tr.after && tr.open, JSON.stringify(tr));
  // (on a slow machine (CI, software drawing) the last frame can still be pending: first wait for it, up to 8 s, then 1 s of nothing)
  const still = await page.evaluate(async () => { const t0 = performance.now(); while (MenuAtlas._R().moving && performance.now() - t0 < 8000) await new Promise(q => setTimeout(q, 100));
    const f0 = MenuAtlas._R().frames; await new Promise(q => setTimeout(q, 1000)); const r = MenuAtlas._R(); return { f0, f1: r.frames, moving: r.moving }; });
  T.check('nothing moving: no new pictures (1 s)', still.f1 === still.f0 && !still.moving, JSON.stringify(still));
  const c0 = await page.evaluate(() => { const r = MenuAtlas._R(); return { cx: r.cx, cz: r.cz }; });
  await page.mouse.move(640, 560); await page.mouse.down(); await page.mouse.move(520, 480, { steps: 8 }); await page.mouse.up();
  const c1 = await page.evaluate(async () => { const t0 = performance.now(); while (MenuAtlas._R().moving && performance.now() - t0 < 10000) await new Promise(q => setTimeout(q, 100)); const r = MenuAtlas._R(); return { cx: r.cx, cz: r.cz, frames: r.frames, moving: r.moving }; });
  T.check('a drag moves the camera (cx, cz), then it stops', (Math.abs(c1.cx - c0.cx) > .5 || Math.abs(c1.cz - c0.cz) > .5) && !c1.moving, JSON.stringify({ c0, c1 }));

  // 4. a capsule tapped: its list and the close view (step 3, loaded at the tap), Back
  const tap = await page.evaluate(async () => {
    const el = MenuAtlas.root(), b = el.querySelector('.atl-cap[data-cap="club"]');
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
  T.check('CLUB tapped: its list over the map (still locked: \'Opens at 9 ★\')', tap.over && /Opens at 9 ★/.test(tap.txt), JSON.stringify(tap));
  T.check('CLUB tapped: the close view (its file loaded only then, its vertices, at most 4 draw calls)', !a.blizu && tap.near.lazy && tap.near.verts > 500 && tap.near.calls >= 1 && tap.near.calls <= 4 && tap.near.cls, JSON.stringify(Object.assign({ atOpen: a.blizu }, tap.near)));
  T.check('Back: the list and the close view closed, the map still open; Back again: the map closed', tap.after1.open && !tap.after1.over && !tap.after1.near && !tap.after1.cls && tap.after2 === false, JSON.stringify(tap));

  // 3. the stars of stage 2's threshold (three stage 1 events won: 3 ★ each)
  const ids = await page.evaluate(() => window.__game.kariera().atlas.stopnje[0].dogodki.filter(e => e.vrsta !== 'razred').slice(0, 3).map(e => e.id));
  await reload({ v: 2, on: true, money: 0, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: U }, pot: { stopnja: 1, pokali: Object.fromEntries(ids.map(id => [id, 1])), cilji: {}, prve: [], km: {} } });
  const b = await open();
  T.check('9 ★: CLUB open (its stars, no lock), NATIONAL, ELITE, ATLAS CUP still locked', b.atlas && !capOf(b, 'club').lk && /★ \d+\/\d+/.test(capOf(b, 'club').sub) && ST.slice(1).every(id => capOf(b, id).lk),
    ST.map(id => id + ':' + capOf(b, id).lk + ':' + capOf(b, id).sub).join(' | '));
  T.check('9 ★: the limits still kept', b.R && b.R.calls <= 25 && b.R.verts <= 250000, JSON.stringify(b.R));

  // 4. AIRFIELD and TRUCK DEPOT (#1573): the place's window on the right, its close view behind it on the left; ✕ closes both;
  //    Back closes both (the map still open), Back again the map
  const win = await page.evaluate(async () => {
    const el = MenuAtlas.root(), R = () => MenuAtlas._R() || {}, pause = (ms) => new Promise(q => setTimeout(q, ms));
    // (the close view loaded and its frames drawn: on a slow machine (CI) the map's last frame can still be the one counted)
    const wait = async () => { const t0 = performance.now(); while (!(R().near > 0 && !R().moving && R().calls <= 4) && performance.now() - t0 < 8000) await pause(100); await pause(300); };
    const st = () => { const w = el.querySelector('.km-ovoj .km-okno'), r = w && w.getBoundingClientRect();
      return { win: !!w, left: r ? Math.round(r.left) : null, near: R().near || 0, calls: R().calls, cls: el.classList.contains('near'), open: MenuAtlas.isOpen() }; };
    el.querySelector('.atl-cap[data-cap="truck"]').click(); await wait(); const truck = st();
    const x = el.querySelector('.km-ovoj [data-km-x]'); if (x) x.click(); await pause(300); const shut = st();
    el.querySelector('.atl-cap[data-cap="airfield"]').click(); await wait(); const air = st();
    MenuAtlas.back(); await pause(300); const back1 = st();
    MenuAtlas.back(); await pause(600);
    return { W: innerWidth, truck, shut, air, back1, back2: MenuAtlas.isOpen() };
  });
  const both = (s) => s.win && s.near > 500 && s.calls >= 1 && s.calls <= 4 && s.cls && s.left > win.W * .3;
  T.check('TRUCK DEPOT, AIRFIELD tapped: the place\'s window on the right, its close view behind it (at most 4 draw calls)', both(win.truck) && both(win.air), JSON.stringify(win));
  T.check('the window\'s ✕: the window and the close view closed, the map still open', !win.shut.win && !win.shut.near && !win.shut.cls && win.shut.open, JSON.stringify(win.shut));
  T.check('Back: the window and the close view closed, the map still open; Back again: the map closed', !win.back1.win && !win.back1.near && !win.back1.cls && win.back1.open && win.back2 === false, JSON.stringify({ back1: win.back1, back2: win.back2 }));
  await page.evaluate(() => MenuAtlas.close(true));

  // 6. SCHOOL (23. 12.): the drive through the school starts from its window (the map closed first) and its Nazaj comes back to the window;
  //    the lessons from the same window; begun on the Šola vožnje screen the drive still goes back to that screen
  await page.setViewportSize({ width: 844, height: 390 });
  const menuTap = (a) => page.waitForFunction((a) => { const b = document.getElementById('menu-host').shadowRoot.querySelector('[data-act="' + a + '"]'); if (b) b.click(); return !!b; }, a, { timeout: 30000 });
  const school = () => page.evaluate(() => { const el = window.MenuAtlas && MenuAtlas.root(), l = el && el.querySelector('.atl-list'), g = window.__game;
    return { open: !!(window.MenuAtlas && MenuAtlas.isOpen()), screen: g.screen, race: g.race ? g.race.track.def.id : null, izid: !!document.getElementById('sola-izid'), head: l ? l.querySelector('header').textContent : '', dev: !!l && /In development/.test(l.textContent), near: el ? MenuAtlas._R().near : 0,
      rows: l ? [...l.querySelectorAll('li')].map(r => { const b = r.querySelector('button'), x = b.getBoundingClientRect(); return { t: r.querySelector('b').textContent, b: b.textContent, gold: b.classList.contains('gold'), on: x.width > 0 && x.top >= 0 && x.left >= 0 && x.bottom <= innerHeight && x.right <= innerWidth, cut: r.querySelector('b').scrollWidth > r.querySelector('b').clientWidth }; }) : [] }; });
  const nearOn = () => page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen() && MenuAtlas._R().near > 0 && MenuAtlas.root().querySelector('.atl-list'), null, { timeout: 60000 });
  const driving = () => page.waitForFunction(() => !document.getElementById('sola-izid') && window.__game.race && window.__game.race.track.def.id === 'sola' && ['intro', 'lights', 'racing'].includes(window.__game.phase), null, { timeout: 120000 });
  const finish = async () => { await page.evaluate(() => { window.__end = true; }); await simulate(page, 1); await page.waitForSelector('#sola-izid', { timeout: 30000 }); await page.evaluate(() => { window.__end = false; }); };
  await page.evaluate(() => { window.__end = false; Sola.add({ id: 'test-end', over: () => window.__end === true }); });
  await menuTap('career'); await menuTap('kpot');
  await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen() && MenuAtlas._R().frames >= 1, null, { timeout: 60000 });
  await page.evaluate(() => MenuAtlas.root().querySelector('.atl-cap[data-cap="school"]').click());
  await nearOn();
  const s1 = await school();
  T.check('SCHOOL tapped (844 × 390): the drive through the school first with a gold START, then the lessons; no »In development«, no stars without data; the close view behind',
    s1.rows.length === 2 && s1.rows[0].t === 'Drive through the school' && s1.rows[0].b === 'START' && s1.rows[0].gold && s1.rows[1].b === 'OPEN' && s1.rows.every(r => r.on && !r.cut) && !s1.dev && !/★/.test(s1.head) && s1.near > 0, JSON.stringify(s1));
  await page.click('.atl-list [data-vhod="sola-go"]');
  const s2 = await school();
  await driving();
  T.check('START: the map closed, the drive through the school started', !s2.open && (await school()).race === 'sola', JSON.stringify(s2));
  await finish();
  await page.click('#sola-izid [data-act="sola-go"]'); await driving(); await finish();   // (Ponovi: the way back kept)
  await page.click('#sola-izid [data-act="to-school"]');
  await nearOn(); await page.waitForFunction(() => !Core.TRACKS.some(d => d.id === 'sola'), null, { timeout: 120000 });
  const s3 = await school();
  T.check('Ponovi, then Nazaj: SCHOOL\'s window on the map again, the hidden track out', s3.open && s3.screen === 'title' && !s3.race && !s3.izid && s3.rows.length === 2 && s3.near > 0, JSON.stringify(s3));
  await page.click('.atl-list [data-vhod="to-school"]');
  await page.waitForFunction(() => window.__game.screen === 'school', null, { timeout: 30000 });
  const s4 = await school();
  await page.click('#school-list [data-act="sola-go"]'); await driving(); await finish();
  await page.click('#sola-izid [data-act="to-school"]');
  await page.waitForFunction(() => window.__game.screen === 'school' && !window.__game.race, null, { timeout: 60000 });
  const s5 = await school();
  T.check('OPEN: the Šola vožnje screen, the map closed; the drive begun there goes back there', !s4.open && !s5.open && s5.screen === 'school' && !s5.izid, JSON.stringify({ s4, s5 }));
  // Nazaj on that screen: SCHOOL's window again (after the drive above and after a lesson too); opened any other way: the title, as before
  const nazaj = async () => { await page.click('#s-school .btns [data-act="to-title"]'); await nearOn(); return school(); };
  const inWin = (s) => s.open && s.screen === 'title' && !s.race && s.rows.length === 2 && s.near > 0;
  const s6 = await nazaj();
  await page.click('.atl-list [data-vhod="to-school"]');
  await page.waitForFunction(() => window.__game.screen === 'school', null, { timeout: 30000 });
  await page.click('#school-list [data-lesson="start"]');
  await page.waitForFunction(() => window.__game.race && window.__game.screen === 'none', null, { timeout: 120000 });
  await page.evaluate(() => window.__game.onAction('to-school'));
  await page.waitForFunction(() => window.__game.screen === 'school' && !window.__game.race, null, { timeout: 60000 });
  const s7 = await nazaj();
  T.check('Nazaj from the lessons opened with OPEN: SCHOOL\'s window on the map again, after a drive and after a lesson', inWin(s6) && inWin(s7), JSON.stringify({ s6, s7 }));
  await page.evaluate(() => { MenuAtlas.close(true); window.__game.onAction('to-title'); window.__game.onAction('to-school'); });
  await page.waitForFunction(() => window.__game.screen === 'school', null, { timeout: 30000 });
  await page.click('#s-school .btns [data-act="to-title"]');
  await page.waitForFunction(() => window.__game.screen === 'title', null, { timeout: 30000 });
  const s8 = await school();
  T.check('the lessons opened another way: Nazaj to the title, no map', !s8.open && s8.screen === 'title', JSON.stringify(s8));

  T.check('no error in the console', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
