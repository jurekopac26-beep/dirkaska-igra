// The garage's work done in steps (24. 12. 2026), what it must not break: found by the review of »garaža šteka«.
//  1. A part's preview shut and another part's menu opened at once, before the real car is back: shut too, the car is the player's own
//     again, no part on it that was not bought.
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
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
