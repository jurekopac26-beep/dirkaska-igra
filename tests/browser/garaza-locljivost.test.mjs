// The garage's resolution while the car is turned (24. 12. 2026, js/garage3d.js ADR) and, since 30. 12. 2026, in a show, at another car
// and in the camera's moves: lowered only on a device measured slow there, never under ×0,75, and the full one back in the very frame the
// turn or the move ends. Nothing here measures time: the test steps the frames itself (the page's loop held) and tells the scene how far
// apart they came.
//  1. Frames 16 ms apart in a turn (a device that keeps up): the resolution never changes.
//  2. Frames 40 ms apart in a turn: lowered a step at a time, never under ×0,75; the canvas really smaller.
//  3. The turn over: the full resolution in that same frame, the canvas as large as before.
//  4. The next turn starts a step above the last one's; fast now, the turn after it a step higher again (the way back up).
//  5. At the floor and no faster than at the full one: lowering does not help here, left at the full one for good.
//  6. The canvas made anew (the turn over, another screen size) right after another car is tapped: that frame is drawn, never an empty
//     picture while the car is being built (frame() leaves out the unchanged ones then).
//  7. The camera's move, 16 ms apart: the resolution never changes. On a slow device (a gap as long as the picture is large): lowered within
//     the move, only down, never under ×0,75, the full one back in the frame it ends; the next move starts there. A turn's own level
//     (want) stays what the turn needed.
//  8. A part bought, the same slow device: one level through the whole show, the full one at its end.
//  9. Another car, the same slow device: the fade from the old car's picture kept, though the canvas is made anew with it. While that car is
//     still being built and nothing moves: the full resolution, never an empty picture.
// 10. Left at the full one for good (5): in the moves as well.
//   node tests/browser/garaza-locljivost.test.mjs
// @run 480 s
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
  // (the camera to the place for a screen without the panels' room (away) and back: a click no longer moves it (30. 12.), another screen's room does; on a device that needs `base` seconds for a picture at the full resolution, fewer
  // for a smaller one; 0: one that keeps up. ks: the levels in the move; k, w: at the frame it ended. What the moves so far needed is
  // forgotten first: the page ran by itself at the cars tapped above, on whatever this computer is)
  const still = () => page.evaluate(async () => { __garage.hold = true; let n = 0; for (; n < 400 && !(Garage3D.calm && !Garage3D.busy); n++) { Garage3D.frame(0.016); for (let i = 0; i < 20; i++) await null; } Garage3D.frame(0.016); return n; });
  await still(); await page.evaluate(() => { Garage3D._dbg.adr.mk = 1; });
  const move = (away, base, sec = 0.8) => page.evaluate(([away, base, sec]) => { __garage.hold = true; const G = Garage3D, A = G._dbg.adr, gl = document.getElementById('g-gl'), ks = [], want = A.want; let n = 0, wm = 1e9;
    const R = G._dbg.rest; window.__goal = window.__goal || Object.assign({}, R.goal); G.look(away ? {} : { rect: __goal.rect, rects: __goal.rects, tla: __goal.tla }, sec);
    for (; n < 400; n++) { G.frame(Math.max(1 / 60, base * A.k * A.k)); if (!G.moving) break; if (ks[ks.length - 1] !== A.k) ks.push(A.k); wm = Math.min(wm, gl.width); }
    return { n, ks, wm, k: A.k, w: gl.width, turn: A.want === want }; }, [away, base, sec]);
  const down = (ks) => ks.every((k, i) => !i || k < ks[i - 1]), last = (a) => a[a.length - 1];
  const m0 = await move(true, 0), m1 = await move(false, 0);
  T.check('the camera moves, a device that keeps up: the resolution untouched', [m0, m1].every(m => m.n > 30 && m.n < 70 && String(m.ks) === '1' && m.k === 1 && m.w === w0), JSON.stringify([m0, m1]));
  const m2 = await move(true, 0.035);
  T.check('a slow one: lowered within the move, the canvas smaller, never under ×0,75', m2.ks[0] === 1 && m2.ks.length > 1 && down(m2.ks) && last(m2.ks) >= 0.75 - 1e-9 && m2.wm < w0 * 0.9, JSON.stringify(m2));
  T.check('the move over: the full resolution in that very frame', m2.n < 70 && m2.k === 1 && m2.w === w0, JSON.stringify(m2));
  const m3 = await move(false, 0.035);
  T.check('the next move from where the last one ended, at most a step above, and the turn keeps its own', m3.ks[0] < 1 && m3.ks[0] <= last(m2.ks) + 0.0501 && down(m3.ks) && m3.k === 1 && m3.w === w0 && m2.turn && m3.turn, JSON.stringify(m3));
  // (the move that used to go to the part chosen: a click no longer moves the camera, so the test makes it, short as that one was, and sets the camera back at once)
  await move(true, 0.035, 0.5); await page.evaluate(() => { Garage3D.look({ rect: __goal.rect, rects: __goal.rects, tla: __goal.tla }, 0); });
  // (a part bought: the show's beginning as it is, the rest run quickly)
  const show = await page.evaluate(async (base) => { const g = __garage, G = Garage3D, A = G._dbg.adr, K = GarageKlik, gl = document.getElementById('g-gl'), ks = [], rest = async () => { for (let i = 0; i < 20; i++) await null; }; g.hold = true; for (const k in g.S.cars) g.S.cars[k].own = k === g.S.car; g.S.rent = null; g.S.money = 5e6; g.render();
    const step = () => { G.frame(Math.max(1 / 60, base * A.k * A.k)); if (G.busy && ks[ks.length - 1] !== A.k) ks.push(A.k); };
    K.open('platisca'); K.M.izberi(K.P.options('platisca')[2].k); for (let i = 0; i < 300 && !G.calm; i++) step(); await rest(); ks.length = 0;
    K.M.kupi(); await rest(); const on = G.busy; let n = 0; for (; n < 60 && G.busy; n++) { step(); await rest(); } const half = G.busy; G.skip();
    for (; n < 900 && G.busy; n++) { step(); await rest(); } for (let i = 0; i < 300 && !G.calm; i++, n++) { step(); await rest(); } G.frame(0.016);
    K.back(); K.back(); for (let i = 0; i < 300 && !G.calm; i++) { G.frame(0.016); await rest(); } return { on, half, over: !G.busy, n, ks, k: A.k, w: gl.width }; }, 0.035);
  T.check('a part bought on a slow one: one lower level through the whole show, the full one after it', show.on && show.half && show.over && show.ks.length === 1 && show.ks[0] < 1 && show.ks[0] >= 0.75 - 1e-9 && show.k === 1 && show.w === w0, JSON.stringify(show));
  // (not held: the car built in steps, as on the page; nothing drawn while it waits, so a canvas made anew now would be an empty picture)
  const e3 = await page.evaluate(async () => { const G = Garage3D, A = G._dbg.adr, nx = document.getElementById('g-next'); __garage.hold = false; nx.click(); nx.click(); for (let i = 0; i < 20; i++) await null;
    G.frame(0.001); G.frame(0.04); return { mk: A.mk, busy: G.swapping, k: A.k, blank: A.blank, w: document.getElementById('g-gl').width, ago: Math.round(G.tapAgo) }; });
  T.check('another car tapped, nothing moves yet: the full resolution, the canvas not emptied', e3.mk < 1 && e3.busy && (e3.ago >= 250 || e3.k === 1 && !e3.blank && e3.w === w0), JSON.stringify(e3));
  await calm(); await still();
  const swap = await page.evaluate(async (base) => { const G = Garage3D, A = G._dbg.adr, F = G._dbg.fade || { k: 0 }, gl = document.getElementById('g-gl'), ks = [], w1 = gl.width; let n = 0, fade = 0, dim = 0; __garage.hold = true;
    document.getElementById('g-next').click();
    for (; n < 600; n++) { for (let i = 0; i < 20; i++) await null; const f = F.k; G.frame(Math.max(1 / 60, base * A.k * A.k)); if (f > 0 || F.k > 0) { fade++; if (A.k < 1) dim++; if (ks[ks.length - 1] !== A.k) ks.push(A.k); } if (n > 30 && G.calm && !G.swapping) break; }
    return { n, fade, dim, ks, k: A.k, w: gl.width, w1 }; }, 0.035);
  T.check('another car on a slow one: its fade kept, the canvas smaller in it, the full one after it', swap.fade > 3 && swap.dim > 3 && swap.k === 1 && swap.w === w0, JSON.stringify(swap));
  // (the neighbour half built beforehand when it is tapped and the clock stands: finished at once, as everything then is (js/garage3d.js, aheadGo); the swap used to wait for steps that never came)
  await calm();
  const half = await page.evaluate(async () => { const G = Garage3D, o = G.ahead; let want = null; __garage.hold = false; G.ahead = (w) => { want = w; o(w); }; document.getElementById('g-next').click();
    for (let t = performance.now(), n = 0; performance.now() - t < 120000 && (n < 3 || G.swapping || G.busy); n++) { G.frame(0.016); await new Promise(r => setTimeout(r, 0)); }
    G.ahead = o; await new Promise(r => setTimeout(r, 400)); o([]); G.frame(0.016); o(want); G.frame(0.016); const L = G.aheadState, on = L.job && !L.ready.length; __garage.hold = true;
    document.getElementById('g-next').click(); let n = 0; for (; n < 600; n++) { for (let i = 0; i < 20; i++) await null; G.frame(0.016); if (n > 30 && G.calm && !G.swapping) break; }
    return { want: want && want.length, on, n, hit: G.aheadState.hit - L.hit, swapping: G.swapping }; });
  T.check('a car half built beforehand, tapped with the clock held: it comes at once', half.on && half.n < 600 && half.hit === 1 && !half.swapping, JSON.stringify(half));
  await still();
  const vain = await run(160, 0.04, true);
  T.check('at the floor and no faster: left at the full one for good', vain.ks.includes(0.75) && vain.off && vain.k === 1 && vain.w === w0, JSON.stringify(vain));
  const after = await run(30, 0.04, true);
  T.check('and stays there', after.ks.length === 1 && after.k === 1 && after.w === w0, JSON.stringify(after));
  await run(1, 0.016, false); const m4 = await move(true, 0.035);
  T.check('in the camera\'s moves too', String(m4.ks) === '1' && m4.k === 1 && m4.w === w0, JSON.stringify(m4));
  T.check('no page errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
