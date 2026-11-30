// A long frame in a lone player's race (odločitev O-30-11; Core.hitchDt and its numbers: tests/zatik.test.js), in the game itself: Spa,
// the race under way, the left and gas keys held, the game's frames fed a made-up clock (60 frames a second, one frame 150 ms late):
//  - the frame after the hitch takes a usual frame's steps (2) on the input it reads, and the car goes as far and turns as much as in a
//    usual frame: it does not go on for 33-66 ms on the wheel held before the picture stood still. The frames after it: as ever
//  - with the quick entry's zatik=0 (Core.LOD.hk 0, as till 30. 11.) the same frame takes 4 to 8 steps and the car goes twice to four
//    times as far unseen
//   node tests/browser/zatik.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('a long frame in the race: the car does not go on unseen on the input held before it');
const srv = await serve();
const browser = await launch();
try {
  // the game's frames held back for the test to call them with its own clock
  const init = () => { const q = [], real = window.requestAnimationFrame.bind(window); window.__raf = { q, real, hold: false }; window.requestAnimationFrame = (f) => { if (window.__raf.hold) { q.push(f); return 0; } return real(f); }; };
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day' }, { width: 480, height: 270 }, { seed: 4242, init });
  await startTrack(page, 'spa');
  await page.evaluate(() => { const g = window.__game; for (let k = 0; k < 600 && g.phase !== 'racing'; k++) g.sim(0.1, true); g.sim(5, true); });
  const phase = await page.evaluate(() => window.__game.phase);
  await page.keyboard.down('ArrowUp'); await page.keyboard.down('ArrowLeft');
  const pass = (hk) => page.evaluate(async (hk) => {
    const g = window.__game, R = window.__raf, P = g.race.player, was = Core.LOD.hk; Core.LOD.hk = hk;
    R.hold = true; for (let k = 0; k < 3 && !R.q.length; k++) await new Promise(r => R.real(r));
    let now = performance.now() + 20; const h0 = g.fr.hitch, out = [];
    const tick = (ms) => { now += ms; const t = g.race.time, x = P.x, z = P.z, h = P.h; for (const f of R.q.splice(0)) f(now); let dh = P.h - h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      out.push({ ms, n: Math.round((g.race.time - t) * 120), d: Math.hypot(P.x - x, P.z - z), dh: Math.abs(dh), v: P.speed }); };
    for (let k = 0; k < 30; k++) tick(1000 / 60);
    tick(150); for (let k = 0; k < 5; k++) tick(1000 / 60);
    R.hold = false; for (const f of R.q.splice(0)) R.real(f); Core.LOD.hk = was;
    return { out, hitch: g.fr.hitch - h0, steer: P.inSteer, thr: P.inThr };
  }, hk);
  const A = await pass(2.5), B = await pass(0);
  await page.keyboard.up('ArrowUp'); await page.keyboard.up('ArrowLeft');
  const f1 = (v) => +v.toFixed(3), row = (r) => ({ n: r.out.slice(27, 36).map(o => o.n).join(' '), d: r.out.slice(29, 32).map(o => f1(o.d)).join(' '), dh: r.out.slice(29, 32).map(o => +(o.dh * 1000).toFixed(2)).join(' ') });
  const a = A.out, b = B.out, J = JSON.stringify;
  T.check('the race under way, the keys read: the wheel turned, on the gas', phase === 'racing' && Math.abs(A.steer) > 0.2 && A.thr > 0.5 && a[29].v > 10, J({ phase, steer: f1(A.steer), thr: A.thr, v: f1(a[29].v) }));
  T.check('usual frames: 2 steps each', a.slice(10, 30).every(o => o.n === 2) && b.slice(10, 30).every(o => o.n === 2), J([row(A).n, row(B).n]));
  T.check('the frame 150 ms late: a usual frame\'s 2 steps on the input it reads, counted as a hitch once', a[30].n === 2 && A.hitch === 1, J({ steps: a[30].n, hitch: A.hitch }));
  T.check('... the car goes as far and turns as much in it as in the frame before (m, mrad a frame: before, the late one, after)', a[30].d < a[29].d * 1.15 && a[30].dh < a[29].dh * 1.3 + 1e-4, J(row(A)));
  T.check('... and the frames after it are usual ones: nothing caught up later', a.slice(31).every(o => o.n === 2), row(A).n);
  T.check('with zatik=0 (as till 30. 11.) the same frame takes 4 to 8 steps: the car twice to four times as far unseen, no hitch counted', b[30].n >= 4 && b[30].n <= 8 && b[30].d > b[29].d * 1.8 && B.hitch === 0, J(Object.assign(row(B), { hitch: B.hitch })));
  T.check('no errors on the page', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
