// The garage's resolution while the car is turned (24. 12. 2026, js/garage3d.js ADR): lowered only on a device measured slow at the
// turn, in small steps, never under ×0,75, and the full one back in the very frame the turn ends. Nothing here measures time: the
// test steps the frames itself (the page's loop held) and tells the scene how far apart they came.
//  1. Frames 16 ms apart in a turn (a device that keeps up): the resolution never changes.
//  2. Frames 40 ms apart in a turn: lowered a step at a time, never under ×0,75; the canvas really smaller.
//  3. The turn over: the full resolution in that same frame, the canvas as large as before.
//  4. The next turn starts a step above the last one's; fast now, the turn after it a step higher again (the way back up).
//  5. At the floor and no faster than at the full one: lowering does not help here, left at the full one for good.
//  6. The canvas made anew (the turn over, another screen size) right after another car is tapped: that frame is drawn, never an empty
//     picture while the car is being built (frame() leaves out the unchanged ones then).
//   node tests/browser/garaza-locljivost.test.mjs
// @run 280 s
// @run with ^js\/garage3d\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-locljivost');
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // (the guide seen already: it comes 400 ms after the first frame, unless the test holds the clock by then; on a busy machine it came first
  // and covered the canvas. The save whole, as the game writes it: without mode the garage takes it as none and shows the guide again)
  await page.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', guide: 1 })));
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.waitForFunction(() => !Garage3D.busy, null, { timeout: 120000 });
  // (the loading cover lies over the canvas till 400 ms after the first frame, later than `ready`: on a busy machine the real press below
  // landed on it, not on the car)
  await page.waitForFunction(() => document.getElementById('g-load').classList.contains('done'), null, { timeout: 120000 });
  // n frames `gap` seconds apart, the finger down or not: every resolution seen on the way, and the canvas at the end
  const run = (n, gap, drag, mv = drag) => page.evaluate(([n, gap, drag, mv]) => { __garage.hold = true; const u = Garage3D._dbg.user, A = Garage3D._dbg.adr, ks = []; u.drag = drag; u.mv = mv; u.vy = 0;
    for (let i = 0; i < n; i++) { Garage3D.frame(gap); if (ks[ks.length - 1] !== A.k) ks.push(A.k); }
    u.drag = false; return { ks, k: A.k, off: A.off, w: document.getElementById('g-gl').width }; }, [n, gap, drag, mv]);
  const w0 = await page.evaluate(() => { __garage.hold = true; Garage3D.frame(0.016); return document.getElementById('g-gl').width; });
  const fast = await run(60, 0.016, true);
  T.check('a device that keeps up: the resolution untouched in the turn', fast.ks.length === 1 && fast.k === 1 && fast.w === w0, JSON.stringify(fast));
  await run(1, 0.016, false);
  const slow = await run(60, 0.04, true);
  T.check('a slow one: lowered a step at a time, the canvas smaller', slow.k < 1 && slow.w < w0 && slow.ks.every((k, i) => !i || (k < slow.ks[i - 1] && slow.ks[i - 1] - k < 0.051)), JSON.stringify(slow));
  T.check('never under ×0,75', Math.min(...slow.ks) >= 0.75 - 1e-9, JSON.stringify(slow.ks));
  const rest = await run(1, 0.04, false);
  T.check('the turn over: the full resolution in that very frame', rest.k === 1 && rest.w === w0, JSON.stringify(rest));
  const tap = await run(30, 0.04, true, false);
  T.check('a finger down that turns nothing (a tap), on a slow one: the resolution untouched', tap.ks.length === 1 && tap.k === 1 && tap.w === w0, JSON.stringify(tap));
  await run(1, 0.016, false);
  const box = await page.evaluate(() => { const r = document.getElementById('g-gl').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }), mx = box.x + box.width / 2, my = box.y + box.height / 2, mv = () => page.evaluate(() => { const u = Garage3D._dbg.user; return [!!u.drag, !!u.mv]; });
  await page.mouse.move(mx, my); await page.mouse.down(); const d0 = await mv();
  await page.mouse.move(mx + 3, my); const d1 = await mv(); await page.mouse.move(mx + 40, my, { steps: 4 }); const d2 = await mv(); await page.mouse.up();
  T.check('a real press: a turn only once the finger moved (3 px none, 40 px yes)', String([d0, d1, d2]) === 'true,false,true,false,true,true', JSON.stringify([d0, d1, d2]));
  await run(1, 0.016, false);
  const next = await run(16, 0.016, true), k1 = next.k; await run(1, 0.016, false);
  const then = await run(16, 0.016, true); await run(1, 0.016, false);
  T.check('the next turn from a step above the last, and up again while it keeps up', Math.abs(k1 - (slow.k + 0.05)) < 1e-6 && Math.abs(then.k - Math.min(1, k1 + 0.05)) < 1e-6, JSON.stringify({ last: slow.k, k1, k2: then.k }));
  // (the canvas read in the very task of the frame; another car tapped just before: still being built, the unchanged frames left out.
  // Two taps: the car after the next, as the next one is built beforehand and there at once)
  const full = (how) => page.evaluate(async (how) => { const u = Garage3D._dbg.user, gl = document.getElementById('g-gl'), k = Garage3D._dbg.adr.k;
    __garage.hold = false; const nx = document.getElementById('g-next'); nx.click(); nx.click(); for (let i = 0; i < 20; i++) await null; u.drag = u.mv = how === 'turn'; Garage3D.frame(0.001);   // (the tap taken up; not held: the car built in steps, as on the page)
    u.drag = false; u.mv = false; u.vy = 0; if (how === 'size') Garage3D.resize(gl.clientWidth, gl.clientHeight, Garage3D._dbg.adr.pr);
    Garage3D.frame(0.001); const ago = Math.round(Garage3D.tapAgo);
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.drawImage(gl, 0, 0, 32, 32); const d = g.getImageData(0, 0, 32, 32).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 12) n++;
    return { how, k, k1: Garage3D._dbg.adr.k, busy: !!Garage3D.busy, ago, lit: n / 1024 }; }, how);
  const calm = async () => { await page.evaluate(() => { __garage.hold = false; }); await page.waitForFunction(() => !Garage3D.busy && !Garage3D.swapping, null, { timeout: 120000 }); await run(1, 0.016, false); };
  await run(60, 0.04, true); const e1 = await full('turn'); await calm(); const e2 = await full('size'); await calm();
  T.check('another car tapped, then the turn over: that frame drawn, not an empty canvas', e1.k < 1 && e1.k1 === 1 && e1.busy && e1.lit > 0.5, JSON.stringify(e1));
  T.check('another car tapped, then another screen size: drawn as well', e2.busy && e2.lit > 0.5, JSON.stringify(e2));
  const vain = await run(160, 0.04, true);
  T.check('at the floor and no faster: left at the full one for good', vain.ks.includes(0.75) && vain.off && vain.k === 1 && vain.w === w0, JSON.stringify(vain));
  const after = await run(30, 0.04, true);
  T.check('and stays there', after.ks.length === 1 && after.k === 1 && after.w === w0, JSON.stringify(after));
  T.check('no page errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
