// The garage's work done in steps (24. 12. 2026), what it must not break: found by the review of »garaža šteka«.
//  1. A part's preview shut and another part's menu opened at once, before the real car is back: shut too, the car is the player's own
//     again, no part on it that was not bought.
//  2. Another car picked and the finger turning it at once: the wall's screens show its numbers, not the old car's till the turn stops.
//  3. A slow phone (the processor 4x slower, a picture of the stage 200 ms): another car stands on the table after at most two pictures,
//     not a small share of its building after each.
//   node tests/browser/garaza-tekoca-2.test.mjs
// @run 200 s
// @run with ^js\/(garage|garage3d|garage-videz|sfx)\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-tekoca-2');
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }); const errors = [];
  const open = async (car, own) => { const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(([car, own]) => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car, lang: 'sl', sound: true, guide: 1, flag: '', cars: Object.fromEntries(own.map(id => [id, { own: true }])) })), [car, own]);
    await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 }); await rest(page); return page; };
  const rest = (page) => page.waitForFunction(() => Garage3D.idle && !Garage3D.busy, null, { timeout: 120000 });
  const page = await open('kolibri', ['kolibri']);
  // a part's preview shut, another part's opened at once
  { const r = await page.evaluate(async () => { const g = __garage, G = Garage3D, on = () => JSON.stringify(Object.keys(G.cur.spec.deli || {}).filter(k => G.cur.spec.deli[k])), wait = (f) => new Promise(res => { const t0 = performance.now(), q = () => (f() || performance.now() - t0 > 60000 ? res() : requestAnimationFrame(q)); q(); });
      const own = on(), tap = (el) => { g.openMenu({ el, key: null, car: true }); const m = g.menu; g.tile(m.sel ? m.sel[0] : 0, ((m.sel ? m.sel[1] : 0) + 1) % 4); };
      tap('krilo'); await wait(() => on() !== own); const wing = on(); await wait(() => G.idle); g.closeMenu(); const mid = on();   // (the real car still being built)
      tap('ogledala'); g.closeMenu(); await wait(() => !G.previewing && G.idle); await wait(() => G.idle);
      return { own, wing, mid, end: on(), pv: G.previewing }; });
    T.check('a part\'s preview shut and another part\'s opened at once: shut too, the player\'s own car again, no part on it that was not bought', r.wing !== r.own && r.mid === r.wing && r.end === r.own && !r.pv, JSON.stringify(r)); }
  // another car, the finger turning it: its numbers on the screens
  { const r = await page.evaluate(async () => { const g = __garage, G = Garage3D, st = GarageVidez.mon.st, u = G._dbg.user, fr = () => new Promise(requestAnimationFrame), from = G.cur.M.id;
      const px = () => st.screens.map(pm => { const c = pm.material.map.image; return c.getContext ? c.getContext('2d').getImageData(0, 0, c.width, c.height).data.reduce((a, b) => (a * 31 + b) | 0, 7) : 0; }), m0 = px(), k0 = st.carKey;   // (carKey: set once both are painted)
      u.drag = true; g.pickCar('strelica'); let n = 0; while (G.cur.M.id === from && n++ < 3000) await fr(); const to = G.cur.M.id;
      let k = 0; for (; k < 240 && !(st.carId === to && st.carKey !== k0); k++) { u.yaw += 0.01; await fr(); }
      const o = { from, to, screens: st.carId, frames: k, turning: G.turning, painted: px().filter((m, i) => m !== m0[i]).length, n: st.screens.length }; u.drag = false; return o; });
    T.check('another car picked and turned at once: the screens show its numbers while the finger still turns it', r.to !== r.from && r.n > 0 && r.turning && r.screens === r.to && r.frames < 240 && r.painted === r.n, JSON.stringify(r)); await rest(page); }
  // another car on a slow phone
  { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); const L = [];
    for (const id of ['los4x4', 'sokol', 'kaze', 'vran', 'muscle']) { L.push(await page.evaluate(async (id) => { const R = Garage3D.renderer, o = R.render, G = Garage3D, from = G.cur; let n = 0;
        R.render = function (s, c) { if (s !== G.scene || c !== G.camera) return o.call(this, s, c); n++; const t0 = performance.now(); while (performance.now() - t0 < 200); };
        const t0 = performance.now(); __garage.pickCar(id); while (G.cur === from && performance.now() - t0 < 60000) await new Promise(requestAnimationFrame); const ms = Math.round(performance.now() - t0); delete R.render; if (R.render !== o) R.render = o;
        return { id, ms, n, ok: G.cur !== from }; }, id)); await rest(page); }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); const m = L.map(a => a.n).sort((a, b) => a - b)[2];
    T.check('another car on a slow phone: on the table after at most two pictures of the stage (the median of five cars)', L.every(a => a.ok) && m <= 2, JSON.stringify(L)); }
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
