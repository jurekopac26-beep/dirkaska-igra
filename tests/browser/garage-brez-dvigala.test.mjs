// The garage without a lift (the user, 25. 12. 2026: »V garazi prosim izbrisi dvigalo in moznost da lahko avto pogledas od spodaj«): nothing
// in the picture is the lift's, no way under the car, its bottom's file gone; the parts that were tapped from below (the exhaust, the brakes,
// the calipers, the springs, the dampers, the anti-roll bars) are in the menu »Odpri meni« of every vehicle that has them (since 29. 12. there
// are no shelves either: js/garage-klik.js), with real clicks on six different bodies; its ×, the page's own way back and Escape shut it, the
// garage stays and the camera comes home; an old entry of the browser's history (»under«) does no harm; new tyres go on short, the car on the
// floor all the while; over the game the phone's Back shuts the garage at once. The animations run on a clock the test steps itself. Zero page
// errors allowed.
//   node tests/browser/garage-brez-dvigala.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, checker } from './lib.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const T = checker('garage-brez-dvigala');
const srv = await serve();
const browser = await launch();
const POD = ['auspuh', 'zavore', 'celjusti', 'vzmeti', 'amortizerji', 'stabilizatorji'];
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => errors.push('request failed: ' + r.url()));
  const ready = (on) => on.evaluate(() => { const el = document.getElementById('g-guide'); for (let i = 0; i < 8 && el.classList.contains('on'); i++) el.querySelector('[data-guide]').click(); __garage.hold = true; });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await ready(page);
  // (the animations to their end: the clock stepped half a second at a time while a show plays or waits or the camera is on its way; one pixel read back: all of it
  // drawn, so that a click after it does not wait for the software renderer)
  const run = (on = page) => on.evaluate(async () => { let t = 0; do { __garage.advance(0.5); t += 0.5; await new Promise(r => setTimeout(r, 0)); } while ((Garage3D.busy || Garage3D.moving) && t < 200);
    const gl = Garage3D.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; });
  const pick = async (id) => { await page.evaluate((id) => { GarageKlik.back(); if (__garage.S.car !== id) __garage.pickCar(id); }, id); await run();
    await page.waitForFunction((id) => Garage3D.info && Garage3D.info.car === id && !Garage3D.swapping, id, { timeout: 60000 }); await run(); };
  // (where the camera is and how high the car stands: its frame over the table)
  const st = () => page.evaluate(() => { const c = Garage3D.camera, v = Garage3D.cur.v.bodyG.getWorldPosition(new THREE.Vector3()); return { cam: c.position.toArray(), y: v.y, menu: GarageKlik.M.st.el, tiles: document.querySelectorAll('#g-klik .gk-moz button').length }; });
  const near = (a, b, d = 1e-3) => Math.hypot(...a.map((v, i) => v - b[i])) < d;
  // (the picture at rest before a point of it is measured: the canvas at one place for three frames)
  const still = () => page.evaluate(async () => { const cv = Garage3D.renderer.domElement, end = performance.now() + 30000; let was = null, n = 0;
    while (n < 3) { if (performance.now() > end) throw new Error('the picture never came to rest'); await new Promise(r => requestAnimationFrame(r));
      const q = cv.getBoundingClientRect(), now = [q.x, q.y, q.width, q.height].join(); n = now === was ? n + 1 : 0; was = now; } });
  // (its rim opens the rims, its tyre the tyres, P2f)
  // (a point of the free picture whose tap is a wheel's: the middle one of them; the kart's wheel is ~14 px wide at the camera's one
  // distance, K1388: looked for closer where the wide grid passes it by)
  const wheelAt = () => still().then(() => page.evaluate(() => { const G = Garage3D, cv = G.renderer.domElement, q = cv.getBoundingClientRect(), l = [];
    for (const d of [12, 4]) if (!l.length) for (let y = 10; y < q.height; y += d) for (let x = 10; x < q.width; x += d) { if (document.elementFromPoint(q.x + x, q.y + y) !== cv) continue; const h = G.pick(x, y); if (h && h.key === 'car:wheel') l.push({ x: q.x + x, y: q.y + y }); }
    return l.length ? l[l.length >> 1] : null; }));

  // 1. no lift, no way under the car
  {
    const o = await page.evaluate(() => { const G = Garage3D, q = G.renderer.domElement.getBoundingClientRect(), kinds = {}; for (let y = 6; y < q.height; y += 16) for (let x = 6; x < q.width; x += 16) { const h = G.pick(x, y); if (h && h.kind) kinds[h.kind] = 1; }
      return { kinds: Object.keys(kinds), api: ['below', 'under', 'underMarks', 'ownBottom'].filter(k => k in G), dbg: ['lift', 'LIFT', 'raise', 'ownBottom', 'und'].filter(k => k in G._dbg), info: 'lift' in G.info, dno: typeof GarageDno !== 'undefined', btn: document.querySelectorAll('[data-act="under"], #g-pod').length }; });
    const file = fs.existsSync(path.join(ROOT, 'js', 'garaza-dno.js')), html = fs.readFileSync(path.join(ROOT, 'garaza.html'), 'utf8').includes('garaza-dno');
    T.check('no lift to tap anywhere in the picture, no view of the car from below (no function, no button, no file of its bottom)', o.kinds.length > 0 && !o.kinds.includes('lift') && !o.api.length && !o.dbg.length && !o.info && !o.dno && !o.btn && !file && !html, JSON.stringify({ o, file, html }));
  }

  // 2. every vehicle: each part that was tapped from below is in the groups of its menu »Odpri meni«, and so are its tyres
  {
    const o = await page.evaluate((POD) => { const out = { cars: 0, ways: 0, bad: [], none: [] };
      for (const M of Core.MODELS) { const id = M.id, all = new Set(GarageKlik.M.moji(id).flatMap(g => g[2])); out.cars++; if (!all.has('gume')) out.none.push(id);
        for (const e of POD) if (__garage.shows(e, id)) { if (all.has(e)) out.ways++; else out.bad.push(id + ':' + e); } }
      return out; }, POD);
    T.check(`every vehicle (${o.cars}): the exhaust, the brakes, the calipers, the springs, the dampers and the anti-roll bars it has, each in its menu (${o.ways} ways)`, o.cars > 50 && o.ways > o.cars && !o.bad.length && !o.none.length, JSON.stringify({ bad: o.bad.slice(0, 20), none: o.none.slice(0, 20) }));
  }

  // 3. six bodies with real clicks: a wheel opens the wheels, »Odpri meni« the groups, and there every part of it; the car stays on the floor, the
  // camera is home again when the menu is shut
  const press = async (s) => { const b = page.locator('#g-klik ' + s); if (await b.count() !== 1) return false; await b.click(); return true; };
  for (const id of ['kolibri', 'muscle', 'truck', 'mravlja', 'hudournik', 'formula']) {
    await pick(id); const s0 = await st(), out = [];
    const has = await page.evaluate((POD) => POD.filter(e => __garage.shows(e)), POD), at = await wheelAt();
    if (at) await page.mouse.click(at.x, at.y); const first = await st(); let ok = !!at && await press('[data-a="meni"]');
    for (const e of has) {
      const i = await page.evaluate((e) => GarageKlik.M.moji().findIndex(g => g[2].includes(e)), e);
      const by = ok && i >= 0 && await press(`[data-a="sk:${i}"]`) && await press(`[data-a="del:${e}"]`); await run(); const now = await st();
      out.push([e, by && now.menu === e && now.tiles > 1 && Math.abs(now.y - s0.y) < 0.01, now.menu, now.tiles]);
    }
    ok = await press('[data-a="meni"]'); await run(); const s1 = await st();   // (the same button, now »Zapri meni«)
    T.check(`${id}: a wheel clicked opens the wheels; »Odpri meni« has the ${has.length} parts from below; the car on the floor, the camera home again`, ok && /^(platisca|gume)$/.test(first.menu) && first.tiles > 1 && has.length > 0 && out.every(q => q[1] === true) && !s1.menu && near(s0.cam, s1.cam, 0.02) && Math.abs(s0.y - s1.y) < 0.01, JSON.stringify({ first: first.menu, out, s0: s0.cam, s1: s1.cam }));
  }

  // 4. the ways out of a menu; an old entry of the history
  {
    await pick('kaze'); const s0 = await st(), out = {};
    const leave = async (k, f) => { const at = await wheelAt(); await page.mouse.click(at.x, at.y); const a = await st(); await f(); await page.waitForFunction(() => !GarageKlik.M.st.el, null, { timeout: 30000 }); await run(); const b = await st(); out[k] = /^(platisca|gume)$/.test(a.menu) && !b.menu && near(s0.cam, b.cam, 0.02); };
    await leave('close', () => page.click('#g-klik [data-a="zapri"]')); await leave('back', () => page.click('.g-btn-back')); await leave('escape', () => page.keyboard.press('Escape'));
    out.here = await page.evaluate(() => /garaza\.html/.test(location.href) && Garage3D.ready);
    // (a visit of before 25. 12.: the view from below left its entry in the history; the phone's Back over it, Forward again)
    await page.evaluate(() => { history.replaceState({ under: true }, ''); history.pushState({ under: true }, ''); history.back(); }); await page.waitForTimeout(200); await run(); const s1 = await st();
    out.old = near(s0.cam, s1.cam, 0.02) && Math.abs(s0.y - s1.y) < 0.01 && await page.evaluate(() => /garaza\.html/.test(location.href) && Garage3D.ready && !Garage3D.busy);
    T.check('the menu\'s ×, the page\'s own way back and Escape shut the wheels\' menu, the garage still there, the camera home again; an old history entry of the view from below does no harm', Object.values(out).every(Boolean), JSON.stringify(out));
  }

  // 5. new tyres on the player's own car: no longer than it was with the lift (16.7 s, measured the same way; the lift raised it 0.55 m), the car never off the floor
  {
    await pick('kolibri');
    const o = await page.evaluate(async () => { const G = Garage3D, y = () => G.cur.v.bodyG.getWorldPosition(new THREE.Vector3()).y, y0 = y(); __garage.S.money = 1e7; __garage.S.cars.kolibri.own = true; const was = JSON.stringify(__garage.S.cars.kolibri.parts.gume || null);
      __garage.openMenu({ el: 'gume', key: null, car: true }); __garage.menu.sel = [1, 1]; __garage.buyMenu(); let t = 0, top = 0, busy = 0;
      do { __garage.advance(0.1); t += 0.1; top = Math.max(top, Math.abs(y() - y0)); if (G.busy) busy = t; await new Promise(r => setTimeout(r, 0)); } while ((G.busy || t < 1) && t < 60);
      return { was, now: JSON.stringify(__garage.S.cars.kolibri.parts.gume || null), busy: +busy.toFixed(1), top: +top.toFixed(3) }; });
    T.check(`new tyres: all done in ${o.busy} s (at most 17), the car on the floor all the while (${o.top} m)`, o.now !== o.was && o.busy > 0 && o.busy <= 17 && o.top < 0.08, JSON.stringify(o));
  }
  T.check('no page errors (the garage)', !errors.length, errors.slice(0, 5).join(' | '));

  // 6. from the game (index.html): the garage over its car screen on the TITAN; the phone's Back is the game's car screen at once
  {
    await page.goto(srv.base + '/index.html');
    await page.waitForFunction(() => window.__game && __game.screen === 'title', null, { timeout: 180000 });
    await page.evaluate(() => __game.onAction('to-car')); await page.waitForTimeout(400);
    await page.click('#car-cats [data-cat="tovornjaki"]'); await page.waitForTimeout(200);
    await page.click('#car-strip [data-car="' + await page.evaluate(() => Core.MODELS.findIndex(m => m.id === 'titan')) + '"]'); await page.waitForTimeout(300);
    await page.evaluate(() => { __game.onAction('car-garage'); });
    const fr = await (await page.waitForSelector('#garaza', { state: 'attached', timeout: 60000 })).contentFrame();
    await fr.waitForFunction(() => window.__garage && Garage3D.ready && window.__garageEmbed && __garageEmbed.shown && __garage.S.car === 'titan', null, { timeout: 180000 });
    await ready(fr); await run(fr); const on = await page.evaluate(() => !document.getElementById('garaza').classList.contains('off'));
    await page.evaluate(() => { history.back(); });
    const shut = await page.waitForFunction(() => document.getElementById('garaza').classList.contains('off') && __game.screen === 'car', null, { timeout: 60000 }).then(() => true, () => false);
    T.check('the phone\'s Back in the garage over the game: at once the game\'s car screen', on && shut, JSON.stringify({ on, shut }));
    await page.waitForTimeout(300);
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
