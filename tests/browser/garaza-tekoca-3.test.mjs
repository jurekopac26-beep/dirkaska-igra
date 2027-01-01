// The garage's cars leafed through with « / » and the camera turned at the same time, as on the player's phone (24. 12. 2026: »garaža se vedno
// zatika, ko spremenim avto in vrtim kamero«). The processor 4x slower, the drawing itself left out (here a program draws, not a card).
//  1. No new big pictures for the graphics card while the finger turns (screens and boards painted anew, the reflection): they wait for the turn's end.
//  2. The page never stands still for long: no blocks longer than a frame's own work (over 1,6x this machine's own speed at that
//     change, ~130 ms).
//  3. Each tap changes the car, the car really turns, and after the last one everything is painted and at rest.
//   node tests/browser/garaza-tekoca-3.test.mjs
// @run 120 s
// @run with ^js\/(garage|garage3d|garage-klik|sfx)\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-tekoca-3');
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }); const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'sokol', lang: 'sl', sound: true, guide: 1, flag: '' }));
    const p = WebGL2RenderingContext.prototype, S = window.__s = { kb: 0, long: [] };
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) p[k] = function () {};
    p.readPixels = function (x, y, w, h, f, t, d) { if (d && d.fill) d.fill(200); }; p.getBufferSubData = function (t, o, d) { d.fill(200); };
    for (const k of ['texImage2D', 'texSubImage2D']) { const o = p[k]; p[k] = function (...a) { const s = a[a.length - 1]; if (s && s.width) S.kb += s.width * s.height * 4 / 1024; return o.apply(this, a); }; }
    new PerformanceObserver(l => { for (const e of l.getEntries()) S.long.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] });
    // (what stood still, written out when the check fails: the slow calls to the graphics card, and the long frames with their scripts)
    const G = S.gl = {}; S.loaf = [];
    for (const k of Object.getOwnPropertyNames(p)) { const o = Object.getOwnPropertyDescriptor(p, k).value; if (typeof o !== 'function') continue;
      p[k] = function (...a) { const t = performance.now(), r = o.apply(this, a), e = performance.now() - t; if (e > 40) (G[k] = G[k] || []).push(Math.round(e)); return r; }; }
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.duration > 200) S.loaf.push([Math.round(e.duration), Math.round(e.blockingDuration), ...e.scripts.filter(c => c.duration > 40).map(c => [Math.round(c.duration), c.invoker, c.sourceFunctionName, c.sourceURL.split('/').pop() + ':' + c.sourceCharPosition].join(' '))]); }).observe({ entryTypes: ['long-animation-frame'] }); });
  await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const rest = () => page.waitForFunction(() => Garage3D.idle && !Garage3D.busy, null, { timeout: 600000 }).then(() => true, () => false);
  await rest(); await page.waitForTimeout(3000); await page.evaluate(() => { const e = document.getElementById('g-guide'); for (let i = 0; i < 8 && e.classList.contains('on'); i++) e.querySelector('[data-guide]').click(); __garage.pickCar('sokol'); }); await page.waitForTimeout(1500); await rest();
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  // (this machine's speed: the same sum on it takes ~80 ms where these were measured. Only the blocks over 1,6x that are counted (a frame's own
  // work is 50-100 ms here, on a busy machine a little more): ratio 0, before the work was done in steps 42-70. Measured before and after every
  // change, the change's own speed their mean: other programs come and go on the machine. Outside the change's own time, t0 to t1: not counted)
  const speedNow = () => page.evaluate(() => { const L = []; for (let j = 0; j < 3; j++) { const t0 = performance.now(); let a = 1; for (let i = 0; i < 1.5e7; i++) a = Math.imul(a ^ i, 16777619); L.push(performance.now() - t0 + (a === 0.5)); } return L.sort((x, y) => x - y)[1]; });
  await page.waitForTimeout(300); await page.evaluate(() => { __s.loaf.length = 0; for (const k in __s.gl) delete __s.gl[k]; }); 
  const leaf = async (n) => { const R = []; let was = await speedNow();
    for (let r = 0; r < n; r++) {
      const b = await page.locator(r % 4 === 3 ? '#g-prev' : '#g-next').boundingBox(), a = await page.evaluate(() => { __s.kb = 0; return { t: performance.now(), id: Garage3D.cur.M.id }; });
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout([0, 60, 200, 0, 120][r % 5]);
      await page.mouse.move(200, 420); await page.mouse.down(); const aim = () => page.evaluate(() => Garage3D._dbg.rest.goal.yaw + Garage3D._dbg.user.yaw), y0 = await aim(); let yaw = y0; for (let i = 0; i < 45; i++) {   // (where the camera at rest is going, the finger's turn in it: the way there after another car alone turns it too)
        await page.mouse.move(200 + Math.sin(i / 6) * 130, 420); await page.waitForTimeout(16); if (i === 9) yaw = await aim(); }
      const m = await page.evaluate(() => ({ kb: Math.round(__s.kb), id: Garage3D.cur.M.id })); await page.mouse.up(); await page.waitForTimeout(250);
      const e = await page.evaluate(() => ({ t: performance.now(), id: Garage3D.cur.M.id })), now = await speedNow(), speed = (was + now) / 2; was = now; await page.waitForTimeout(50);
      e.long = await page.evaluate(([t0, t1]) => __s.long.filter(([s, d]) => s + d > t0 && s < t1).map(x => Math.round(x[1])), [a.t, e.t]); const big = e.long.filter(x => x > 1.6 * speed); R.push({ from: a.id, to: e.id, turned: Math.abs(yaw - y0) > 0.05, kb: m.kb, max: Math.max(0, ...e.long), sum: e.long.reduce((x, y) => x + y, 0), big: big.reduce((x, y) => x + y, 0), speed });
    }
    return R; };
  const R = await leaf(8);
  // (too slow: leafed through once more under the profiler, the longest steps written out with what they were doing)
  const slow = async () => { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 2000 }); await cdp.send('Profiler.start'); await leaf(8);
    const { profile: P } = await cdp.send('Profiler.stop'), N = new Map(P.nodes.map(n => [n.id, n])), up = new Map(); for (const n of P.nodes) for (const c of n.children || []) up.set(c, n.id);
    const path = (id) => { const L = []; for (let i = id; i && L.length < 60; i = up.get(i)) { const c = N.get(i).callFrame; L.push(c.functionName + ':' + (c.lineNumber + 1)); } return L; };
    const spans = []; let q = null; P.samples.forEach((id, i) => { const L = path(id), d = P.timeDeltas[i + 1] || 0, idle = /^\((idle|program|root)\)/.test(L[0]);
      if (L.some(x => x.startsWith('workStep:')) || (q && /^\((garbage|program)/.test(L[0]))) { if (!q) spans.push(q = { ms: 0, by: {} }); q.ms += d / 1000; const k = L.slice(0, 7).join(' < '); q.by[k] = (q.by[k] || 0) + d / 1000; } else q = null; if (idle && !/program/.test(L[0])) q = null; });
    return spans.sort((x, y) => y.ms - x.ms).slice(0, 4).map(s => Math.round(s.ms) + ' ms: ' + Object.entries(s.by).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, v]) => Math.round(v) + ' ' + k).join(' | ')).join(' || '); };
  const ratio = R.reduce((a, r) => a + r.big / r.speed, 0), bad = ratio >= 15 || process.env.PROFIL ? await slow() : '';
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); const L = JSON.stringify(R.map(r => [r.to, r.kb, r.max, r.sum, r.big, Math.round(r.speed)])), sum = R.reduce((a, r) => a + r.big, 0), why = JSON.stringify(await page.evaluate(() => [__s.gl, __s.loaf])).slice(0, 4000);
  T.check('« / » and a turn at once: each tap changes the car, the finger turns it', R.every(r => r.to !== r.from && r.turned), JSON.stringify(R.map(r => [r.from, r.to, r.turned])));
  T.check('no big pictures sent to the graphics card while the finger turns a new car (under 12 MB a change)', R.every(r => r.kb < 12 * 1024), L);
  T.check('the page does not stand still: its long blocks together, by this machine\'s speed', ratio < 15, 'sum ' + sum + ' ms, speed ' + Math.round(sum && sum / ratio) + ' ms, ratio ' + ratio.toFixed(1) + ' ' + L + (bad && ' ' + why + ' ' + bad));
  const done = await rest(), st = await page.evaluate(() => { const t = () => document.querySelector('#g-klik .gk-st').innerText.replace(/\s+/g, ' ').trim(), strip = t(); GarageKlik.draw(); return { car: Garage3D.cur.M.id, strip, own: t() }; });
  T.check('at rest after it: everything painted, the strip of numbers is the last car\'s', done && !!st.strip && st.strip === st.own, JSON.stringify(st));
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
