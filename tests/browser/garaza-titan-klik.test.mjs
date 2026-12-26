// The garage, a quick second tap on a tipping cab (the user's decision of 25. 12., d14-kabina; B858; js/garage.js onTap, tipAt): the first tap
// tips the cab and sends the camera to the engine; a second one at the same place met the shelf behind it and opened its menu.
// Real presses, with the mouse and with a finger, the garage's clock stepped by the test (hold, advance):
// 1. At the same place (and a few px off) nothing happens at any moment of the lift, and the shelf's part was there to be met.
// 2. Elsewhere during the lift a tap works at once. 3. At the same place after the lift a tap works at once.
// 4. A car with a bonnet: a quick second tap works as before (its menu: js/garage.js hoodView; the cab's own in 3. too).
//   node tests/browser/garaza-titan-klik.test.mjs      (SLIKE=<folder>: a picture after the quick second tap)
// @run 600 s
// @run with ^js\/(garage|garage3d)\.js$|^js\/cars\/(titan|cisterna)\.js$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('TITAN: a quick second tap on the tipping cab does nothing');
const noise = (t) => /GL Driver|readback|willReadFrequently/.test(t);
const srv = await serve();
const browser = await launch();
try {
  for (const touch of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: touch, isMobile: touch }), page = await ctx.newPage(), W = touch ? 'finger' : 'mouse', errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !noise(m.text())) errors.push(m.text().slice(0, 200)); });
    await page.addInitScript(() => { if (localStorage.getItem('apex-garage')) return;
      localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 5000000, cars: ['titan', 'cisterna', 'kolibri'], upg: {}, earned: 0, races: 0, wins: 0, garage: { car: 'titan', cars: {} } }));
      localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'titan', lang: 'sl', sound: false, demo: false, guide: 1, flag: '' })); });
    await page.goto(srv.base + '/garaza.html');
    await page.waitForFunction(() => window.__garage && Garage3D.ready && __garage.G.cur, null, { timeout: 240000 });
    await page.waitForTimeout(1500);
    // (a press too long is no tap (300 ms, garage3d.js bindInput): counted, so a slow machine is not taken for a tap that did nothing)
    await page.evaluate(() => { __garage.hold = true; window.__taps = 0; const f = __garage.onTap; __garage.G.onTap = (x, y) => { window.__taps++; f(x, y); }; });
    const box = await page.evaluate(() => { const r = __garage.G.renderer.domElement.getBoundingClientRect(); return [r.left, r.top]; });
    const press = async (x, y) => { const n = await page.evaluate(() => __taps);
      for (let i = 0; i < 8; i++) { if (touch) await page.touchscreen.tap(box[0] + x, box[1] + y); else await page.mouse.click(box[0] + x, box[1] + y);
        if (await page.evaluate(() => __taps) > n) return true; } return false; };
    const adv = (s) => page.evaluate((s) => __garage.advance(s), s);
    const st = () => page.evaluate(() => { const G = __garage.G, m = __garage.menu; return { open: !!G.isOpen('hood'), up: +G.cabUp.toFixed(3), menu: m ? m.el : null, under: !!G.under }; });
    const home = () => page.evaluate(() => { const G = __garage.G; __garage.closeMenu(); G.openPart('hood', false); G.bayCam(false); __garage.advance(4); });
    const pickCar = async (id) => { await page.evaluate((id) => { __garage.hold = false; __garage.pickCar(id); }, id);
      await page.waitForFunction((id) => __garage.G.cur && __garage.G.cur.M.id === id && !__garage.G.busy, id, { timeout: 120000 }); await page.evaluate(() => { __garage.hold = true; }); await home(); };
    // (every place of the picture that is the cab at rest; then, the cab tipping, the ones with something with a menu behind at that moment)
    // (inside the cab, not on its outline: the camera at rest still sways a little, a place on the edge is the shelf behind it a moment later)
    await page.evaluate(() => { window.__cab = (x, y) => [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]].every(d => { const h = __garage.G.pick(x + d[0], y + d[1]); return h && h.key === 'car:hood' && h.part === 'hood' && h.lamp == null; }); });
    const search = (when) => page.evaluate((when) => { const G = __garage.G, c = G.renderer.domElement.getBoundingClientRect(), at = [], out = [];
      for (let y = 0.15; y < 0.8; y += 0.015) for (let x = 0.05; x < 0.95; x += 0.03) { if (__cab(c.width * x, c.height * y)) at.push([c.width * x, c.height * y]); }
      if (when == null) return at.map(p => [p, '']);
      G.openPart('hood'); G.bayCam(true); __garage.advance(when); const up = G.cabUp;
      for (const p of at) { const h = G.pick(p[0], p[1]); if (h && /^rgl:/.test(h.key || '')) out.push([p, h.key]); }
      G.openPart('hood', false); G.bayCam(false); __garage.advance(4); return up < 1 ? out : []; }, when);
    await home();
    for (const when of [0.2, 0.3, 0.9]) { // 1. (0.2 to 0.4 s: the camera passes the shelf; later the cab itself is there: a second tap shut it again)
      const f = await search(when); if (when < 0.5) T.check(W + ': ' + when + ' s into the lift a shelf\'s part is where the cab was', f.length > 0, f.length + ' places');
      const p = f.length ? f[f.length >> 1][0] : (await search(null))[0][0];
      const a = await press(p[0], p[1]), s0 = await st(); await adv(when); const s1 = await st();
      const b = await press(p[0], p[1]), s2 = await st(), c = await press(p[0] + 6, p[1] - 5), s3 = await st();
      T.check(W + ': the first tap tips the cab', a && s0.open && !s0.menu && s1.up > 0 && s1.up < 1, JSON.stringify([s0, s1]));
      T.check(W + ': ' + when + ' s later the same place does nothing', b && c && s2.open && !s2.menu && s3.open && !s3.menu && !s3.under && s3.up === s1.up, JSON.stringify([f.length, s2, s3]));
      if (process.env.SLIKE && when === 0.3) { await adv(2); await page.waitForTimeout(500); await page.screenshot({ path: process.env.SLIKE + '/' + W + '.png' }); }
      await adv(2); const e = await st(); T.check(W + ': the cab goes on up', e.open && e.up === 1 && !e.menu, JSON.stringify(e));
      await home();
    }
    { // 2.
      const p = (await search(null))[0][0]; await press(p[0], p[1]); await adv(0.3);
      const q = await page.evaluate((p) => { const G = __garage.G, c = G.renderer.domElement.getBoundingClientRect(); for (let y = 0.15; y < 0.8; y += 0.015) for (let x = 0.05; x < 0.95; x += 0.03) { const X = c.width * x, Y = c.height * y, h = Math.hypot(X - p[0], Y - p[1]) > 60 && G.pick(X, Y); if (h && /^rgl:/.test(h.key || '')) return [X, Y, h.key]; } return null; }, p);
      const ok = !!q && await press(q[0], q[1]), s = await st();
      T.check(W + ': a tap on a shelf\'s part elsewhere during the lift opens its menu at once', ok && !!s.menu, JSON.stringify([q, s])); await home();
    }
    { // 3.
      const L = await page.evaluate(() => { const G = __garage.G, c = G.renderer.domElement.getBoundingClientRect(), at = [];
        for (let y = 0.15; y < 0.8; y += 0.015) for (let x = 0.05; x < 0.95; x += 0.03) { if (__cab(c.width * x, c.height * y)) at.push([c.width * x, c.height * y]); }
        G.openPart('hood'); G.bayCam(true); __garage.advance(1.5); const o = {}; for (const p of at) { const h = G.pick(p[0], p[1]); if (!h) continue; if (/^rgl:/.test(h.key || '')) o.shelf = o.shelf || p; if (__cab(p[0], p[1])) o.cab = o.cab || p; }
        G.openPart('hood', false); G.bayCam(false); __garage.advance(4); return o; });
      T.check(W + ': with the cab up there is something to tap at the same place', !!(L.shelf || L.cab), JSON.stringify(L));
      // (the cab up, tapped: the bonnet's menu where the truck has a bonnet to buy (its mount), else it comes down)
      const bonnet = await page.evaluate(() => { const m = DELI.mounts(__garage.G.cur.M); return !!(m && m.hauba); });
      for (const k of Object.keys(L)) { const p = L[k]; await press(p[0], p[1]); for (let i = 0; i < 60 && (await st()).up < 1; i++) await adv(0.05);
        const s0 = await st(); const ok = await press(p[0], p[1]), s = await st();
        T.check(W + ': right after the lift the same place works (' + k + ')', ok && s0.up === 1 && !s0.menu && (k === 'cab' ? (bonnet ? s.menu === 'hauba' : !s.open && !s.menu) : !!s.menu), JSON.stringify([s0, s])); await home(); }
    }
    { // 4.
      await pickCar('kolibri');
      const p = await page.evaluate(() => { const G = __garage.G, c = G.renderer.domElement.getBoundingClientRect(); const at = []; for (let y = 0.15; y < 0.8; y += 0.01) for (let x = 0.05; x < 0.95; x += 0.02) { const h = G.pick(c.width * x, c.height * y); if (h && h.key === 'car:hood' && h.part === 'hood' && h.lamp == null) at.push([c.width * x, c.height * y]); } return at[at.length >> 1] || null; });
      const a = !!p && await press(p[0], p[1]), s0 = await st(), flag = await page.evaluate(() => __garage.G.cabTilts), b = !!p && await press(p[0], p[1]), s = await st();
      T.check(W + ': another car\'s bonnet: the quick second tap opens its menu, as before', a && b && !flag && s0.open && !s0.menu && s.menu === 'hauba', JSON.stringify([p, s0, s]));
    }
    T.check(W + ': no errors on the page', errors.length === 0, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); srv.close && srv.close(); }
T.done();
process.exit(process.exitCode || 0);
