// The garage's picture after the screen is turned right after another car is tapped (24. 12. 2026, K268, #2313). Turning the screen makes
// the canvas anew, so empty. While the car's pictures and screens were still being built, the page's loop (js/garage.js) took the scene as
// calm and left frames out: the canvas stayed empty. The very next frame must draw it.
// Nothing here measures time: the test holds the page's loop, steps it itself with 16 ms between frames, turns the screen for real (the
// browser's own resize) and reads the canvas after the one frame that follows. A piece of work of the test's own keeps "work waiting" true.
//  1. Another car tapped and in place, work still waiting, the screen turned lying down, then upright again: drawn in the next frame.
//  2. The same with nothing waiting (at rest, about 30 frames a second).
//  3. Not turned: at calm the loop still leaves a frame out (the battery), so 1. and 2. really stand where the fault was.
//   node tests/browser/garaza-obrat-zaslona.test.mjs
// @run 120 s
// @run with ^js\/(garage|garage3d)\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-obrat-zaslona');
const srv = await serve();
const browser = await launch();
const UP = { width: 412, height: 915 }, LYING = { width: 915, height: 412 };
try {
  const ctx = await browser.newContext({ viewport: UP }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', guide: 1 }));
    // (the page's loop alone is held: kept here instead of being asked for; the work in steps and the screens go on by themselves)
    const raf = window.requestAnimationFrame.bind(window), H = window.__loop = { held: false, f: null, t: 0, drawn: 0 };
    window.requestAnimationFrame = (f) => { if (H.held && f.name === 'loop') { H.f = f; return 0; } return raf(f === H.f || f.name !== 'loop' ? f : (t) => { H.t = t; f(t); }); };
  });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready && !Garage3D.busy, null, { timeout: 180000 });
  await page.waitForFunction(() => document.getElementById('g-load').classList.contains('done'), null, { timeout: 120000 });
  await page.evaluate(() => {
    const H = __loop, fr = Garage3D.frame, gl = document.getElementById('g-gl');
    Garage3D.frame = function (...a) { H.drawn++; return fr.apply(this, a); };
    H.step = () => { const f = H.f, n = H.drawn; H.f = null; f(H.t += 16); return H.drawn > n; };   // (one frame of the page's loop; was the scene drawn?)
    H.lit = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.drawImage(gl, 0, 0, 32, 32);
      const d = g.getImageData(0, 0, 32, 32).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 12) n++; return n / 1024; };
    H.seen = null; window.addEventListener('resize', () => { if (!H.arm) return; H.arm = false;   // (after the page's own resize, in the same task)
      const empty = H.lit(), work = !!H.job && !H.job.done, busy = !!Garage3D.busy, drawn = H.step(); H.seen = { empty, work, busy, drawn, lit: H.lit(), w: gl.width, h: gl.height }; });
    H.held = true;
  });
  await page.waitForFunction(() => __loop.f, null, { timeout: 60000 });
  // the car in place, all still, the last frame just drawn: the next one is due to be left out
  const settle = async () => { await page.waitForFunction(() => { if (Garage3D.busy || Garage3D.swapping || !Garage3D.calm) { __loop.step(); return false; } return true; }, null, { timeout: 120000, polling: 50 });
    return page.evaluate(() => { for (let i = 0; i < 60; i++) if (__loop.step() && Garage3D.calm) return true; return false; }); };
  // (at rest: all the work in steps done: 30-40 more drawn frames and the big screen's picture of the car from below, read back from the graphics. Drawn by the
  // processor (GitHub has no graphics card) the same finite work took over 2 min. So, as in garaza-tekoca-3, nothing is really drawn while the
  // test only waits for the rest: nothing is checked meanwhile, the frames and the jobs run as always; then all is drawn again, settle() too)
  const rest = async () => {
    await page.evaluate(() => { const g = Garage3D.renderer.getContext(), own = ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'readPixels', 'getBufferSubData'];
      for (const k of own.slice(0, 4)) g[k] = () => {}; g.readPixels = (x, y, w, h, f, t, d) => { if (d && d.fill) d.fill(200); }; g.getBufferSubData = (t, o, d) => { d.fill(200); };
      __loop.real = () => { for (const k of own) delete g[k]; }; });
    try { await page.waitForFunction(() => { if (Garage3D.idle) return true; __loop.step(); return false; }, null, { timeout: 120000, polling: 50 }); }
    catch (e) { throw new Error('not at rest: ' + JSON.stringify(await page.evaluate(() => ({ idle: Garage3D.idle, calm: Garage3D.calm, busy: Garage3D.busy, drawn: __loop.drawn }))) + ' ' + e.message); }
    finally { await page.evaluate(() => __loop.real()); } };
  const turn = async (to) => { await page.evaluate(() => { __loop.seen = null; __loop.arm = true; }); await page.setViewportSize(to); await page.waitForFunction(() => __loop.seen, null, { timeout: 60000 }); return page.evaluate(() => __loop.seen); };
  const work = (on) => page.evaluate((on) => { const H = __loop; if (H.job) { H.job.stop(); H.job = null; } if (on) H.job = Garage3D.work((function* () { for (;;) yield 1; })(), 3); }, on);

  for (const waiting of [true, false]) {
    const why = waiting ? 'work waiting' : 'at rest';
    const was = await page.evaluate(() => Garage3D.cur.M.id);
    await work(waiting); await page.evaluate(() => document.getElementById('g-next').click());
    const still = await settle(), now = await page.evaluate(() => Garage3D.cur.M.id);
    T.check(`${why}: another car in place, the scene still`, still && now !== was, JSON.stringify({ still, was, now }));
    if (!waiting) { await rest(); await settle(); }
    const left = await page.evaluate(() => !__loop.step());
    T.check(`${why}: not turned, the next frame left out`, left); await settle();
    for (const [name, to] of [['lying down', LYING], ['upright', UP]]) {
      const e = await turn(to);
      T.check(`${why}, turned ${name}: the canvas emptied, drawn in the very next frame`, e.empty === 0 && !e.busy && e.work === waiting && e.drawn && e.lit > 0.5 && (e.w > e.h) === (to === LYING), JSON.stringify(e));
      await settle();
    }
  }
  await work(false);
  T.check('no page errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
