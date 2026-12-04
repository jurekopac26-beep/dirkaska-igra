// The crowd's slow frames (docs/zatikanje-start.md, »Smeti na sličico in stalni test gneče«): Jezero with 16 cars from the start on a phone
// (844x390, touch, quality 'normal', NIZKA, shadows, the adaptive resolution on, the processor 4x slower), the game's own loop (game.js
// frame) with the autopilot driving, measured as tools/gneca-slicica.mjs does: the clock is virtual, the next frame comes max(1/60 s, the
// JavaScript time of the last one) after it, so a frame is slow when its JavaScript takes more than 16.7 ms.
// A machine's speed is taken out with the same drive alone on the track (0 rivals, 4 s): k = its median frame over NOMINAL (10 ms, the
// lone car on the phone the measurements of docs/zatikanje-start.md stand for). The crowd's clock and its frames are then counted in that
// machine's time (JavaScript time / k), both when the reference is written and when it is checked, so the game steps the race the same
// way on a fast and on a slow machine and the shares compare. Checked against the limits of the entry gneca16 in tests/golden/perf.json:
//   slow   the share of frames over 16.7 ms (%): the reference's x 1.5 + 10 points
//   long   the frames over 50 ms in the 10 s (three screen frames lost: a stutter one sees): the reference's + 3
// The longest frame itself is only printed: one frame of a garbage collection or of a function compiled again, 60 to 120 ms, comes or
// not in the 10 s (docs/zatikanje-start.md). Over a limit the measurement is repeated, up to twice, and the best one counts (a loaded
// machine, as perf.test.mjs does for spa101).
//   node tests/browser/gneca.test.mjs            check
//   node tests/browser/gneca.test.mjs --update   write the new reference (the other entries of perf.json kept)
import fs from 'node:fs';
import path from 'node:path';
import { REPO, serve, launch, openGame, startTrack, checker } from './lib.mjs';

const FILE = path.join(REPO, 'tests', 'golden', 'perf.json'), KEY = 'gneca16';
const RIVALS = 15, SEK = 10, SEK1 = 4, CPU = 4, MS = 1000 / 60, LONG = 50, NOMINAL = 10;
const LIMITS = (e) => ({ slow: +(e.slow * 1.5 + 10).toFixed(1), long: e.long + 3 });
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;

// one drive: the frames' JavaScript times (ms) for sek seconds of the virtual clock from 0.5 s of the race; k: this machine's time over the nominal one's
async function drive(rivals, sek, k) {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, rivals, track: 'jezero', sound: 1 },
    { width: 844, height: 390 }, { seed: 12345, touch: true, adaptive: true });
  try {
    await startTrack(page, 'jezero');
    await page.evaluate(async () => { if (Render.world && Render.world.landmarkLoad) await Render.world.landmarkLoad; window.__game.autoDrive = true; });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    await page.evaluate(([sek, k, ms]) => {
      const Z = window.__z = { on: false, done: false, js: [], now: 0, t0: 0, n: 0, state: '' };
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (f) => raf((t) => {   // (the game's loop only, game.js frame; the frames wait for the real rAF, the game gets the virtual time)
        const g = window.__game, R = g.race;
        if (f.name !== 'frame' || Z.done) return f(t);
        if (!Z.on) { if (!(g.phase === 'racing' && R && R.state === 'racing' && R.time >= 0.5)) return f(t); Z.on = true; Z.now = Z.t0 = t; }
        const a = performance.now(); f(Z.now); const js = performance.now() - a; Z.js.push(js);
        Z.now += Math.max(ms, js / k);
        if (Z.now - Z.t0 >= sek * 1000) { Z.done = true; Z.n = R.cars.length; Z.state = R.state; }
      });
    }, [sek, k, MS]);
    await page.waitForFunction(() => window.__z.done, null, { timeout: 900000, polling: 200 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    return Object.assign(await page.evaluate(() => ({ js: window.__z.js, n: window.__z.n, state: window.__z.state })), { errors });
  } finally { await ctx.close(); }
}
// the lone car for the machine's speed, then the crowd in the nominal machine's time
async function measure() {
  const A = await drive(0, SEK1, 1), ms1 = q(A.js, 0.5), k = ms1 > 0 ? ms1 / NOMINAL : 1;
  const B = await drive(RIVALS, SEK, k), f = B.js.map(x => x / k);
  return { n: B.n, state: B.state, n1: A.n, state1: A.state, frames: f.length, k: r2(k), ms1: r2(ms1), ms: r1(q(f, 0.5)), p95: r1(q(f, 0.95)), max: r1(Math.max(...f)),
    slow: r1(100 * f.filter(x => x > MS).length / Math.max(1, f.length)), long: f.filter(x => x > LONG).length, errors: A.errors.concat(B.errors) };
}

const update = process.argv.includes('--update');
const golden = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
const T = checker('the crowd of 16 cars on a phone: slow frames (Jezero, 844x390, NIZKA, the processor 4x slower)');
const srv = await serve();
const browser = await launch();
try {
  const gd = golden[KEY], L = gd && gd.limits, over = (r) => !L || r.slow > L.slow || r.long > L.long;
  let r = await measure();
  for (let i = 0; i < 2 && !update && L && over(r); i++) { const s = await measure(); if (!over(s) || s.slow < r.slow) r = s; }
  const line = `${r.frames} frames in ${SEK} s: median ${r.ms} ms, p95 ${r.p95}, longest ${r.max}; over 16.7 ms ${r.slow} %, over ${LONG} ms ${r.long}; alone ${r.ms1} ms (this machine ${r.k}x the nominal ${NOMINAL} ms)`;
  if (update) {
    const e = { cars: r.n, ms: r.ms, p95: r.p95, max: r.max, slow: r.slow, long: r.long, ms1: r.ms1 };
    fs.writeFileSync(FILE, JSON.stringify(Object.assign({}, golden, { [KEY]: Object.assign(e, { limits: LIMITS(e) }) }), null, 1) + '\n');
    console.log(`${KEY.padEnd(10)} ${line}\nwritten ${FILE}`);
  } else if (!L) T.check(`${KEY}: the slow frames within the limit`, false, 'no reference');
  else {
    const why = [];
    if (r.slow > L.slow) why.push(`frames over 16.7 ms ${r.slow} % > ${L.slow} %`);
    if (r.long > L.long) why.push(`frames over ${LONG} ms ${r.long} > ${L.long}`);
    T.check(`${KEY} (Jezero, 16 cars from the start): the slow frames within the limit`, !why.length, line + (why.length ? ' — ' + why.join(', ') : ''));
  }
  T.check(`${KEY}: 16 cars racing; then the car alone`, r.n === RIVALS + 1 && r.state === 'racing' && r.n1 === 1 && r.state1 === 'racing' && r.frames > 100, `${r.n} cars, ${r.state}; alone ${r.n1}, ${r.state1}`);
  T.check(`${KEY}: no page errors`, !r.errors.length, r.errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
if (!update) T.done();
