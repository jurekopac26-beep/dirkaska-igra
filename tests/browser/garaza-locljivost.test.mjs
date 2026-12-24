// The garage's resolution while the car is turned (24. 12. 2026, js/garage3d.js ADR): lowered only on a device measured slow at the
// turn, in small steps, never under ×0,75, and the full one back in the very frame the turn ends. Nothing here measures time: the
// test steps the frames itself (the page's loop held) and tells the scene how far apart they came.
//  1. Frames 16 ms apart in a turn (a device that keeps up): the resolution never changes.
//  2. Frames 40 ms apart in a turn: lowered a step at a time, never under ×0,75; the canvas really smaller.
//  3. The turn over: the full resolution in that same frame, the canvas as large as before.
//  4. The next turn starts a step above the last one's; fast now, the turn after it a step higher again (the way back up).
//  5. At the floor and no faster than at the full one: lowering does not help here, left at the full one for good.
//   node tests/browser/garaza-locljivost.test.mjs
// @run 120 s
// @run with ^js\/garage3d\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-locljivost');
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { const el = document.getElementById('g-guide'); for (let i = 0; i < 8 && el && el.classList.contains('on'); i++) el.querySelector('[data-guide]').click(); });
  await page.waitForFunction(() => !Garage3D.busy, null, { timeout: 120000 });
  // n frames `gap` seconds apart, the finger down or not: every resolution seen on the way, and the canvas at the end
  const run = (n, gap, drag) => page.evaluate(([n, gap, drag]) => { __garage.hold = true; const u = Garage3D._dbg.user, A = Garage3D._dbg.adr, ks = []; u.drag = drag; u.vy = 0;
    for (let i = 0; i < n; i++) { Garage3D.frame(gap); if (ks[ks.length - 1] !== A.k) ks.push(A.k); }
    u.drag = false; return { ks, k: A.k, off: A.off, w: document.getElementById('g-gl').width }; }, [n, gap, drag]);
  const w0 = await page.evaluate(() => { __garage.hold = true; Garage3D.frame(0.016); return document.getElementById('g-gl').width; });
  const fast = await run(60, 0.016, true);
  T.check('a device that keeps up: the resolution untouched in the turn', fast.ks.length === 1 && fast.k === 1 && fast.w === w0, JSON.stringify(fast));
  await run(1, 0.016, false);
  const slow = await run(60, 0.04, true);
  T.check('a slow one: lowered a step at a time, the canvas smaller', slow.k < 1 && slow.w < w0 && slow.ks.every((k, i) => !i || (k < slow.ks[i - 1] && slow.ks[i - 1] - k < 0.051)), JSON.stringify(slow));
  T.check('never under ×0,75', Math.min(...slow.ks) >= 0.75 - 1e-9, JSON.stringify(slow.ks));
  const rest = await run(1, 0.04, false);
  T.check('the turn over: the full resolution in that very frame', rest.k === 1 && rest.w === w0, JSON.stringify(rest));
  const next = await run(16, 0.016, true), k1 = next.k; await run(1, 0.016, false);
  const then = await run(16, 0.016, true); await run(1, 0.016, false);
  T.check('the next turn from a step above the last, and up again while it keeps up', Math.abs(k1 - (slow.k + 0.05)) < 1e-6 && Math.abs(then.k - Math.min(1, k1 + 0.05)) < 1e-6, JSON.stringify({ last: slow.k, k1, k2: then.k }));
  const vain = await run(160, 0.04, true);
  T.check('at the floor and no faster: left at the full one for good', vain.ks.includes(0.75) && vain.off && vain.k === 1 && vain.w === w0, JSON.stringify(vain));
  const after = await run(30, 0.04, true);
  T.check('and stays there', after.ks.length === 1 && after.k === 1 && after.w === w0, JSON.stringify(after));
  T.check('no page errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
