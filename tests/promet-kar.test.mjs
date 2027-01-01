// Promet KAR (docs/promet-kar.md): the traffic-only vehicles of Central America's and the Caribbean's tracks (js/promet/*.js, traffic
// 'kar') on Portobelo: drawn near or far, none of the old traffic cars, all of them the region's; one hit, a full view of its Car, a
// wreck; no errors. Run alone: node tests/promet-kar.test.mjs (not in tests/run.js: the shared lists are not changed by a region's branch).
// PROMET_KAR_ID=<id>: only that vehicle on the road (a new one checked alone). PROMET_SLIKE=dir saves the chase view before and after the hit.
import { serve, launch, openGame, startTrack, simulate, checker } from './browser/lib.mjs';

const only = process.env.PROMET_KAR_ID || '';
const T = checker('promet KAR' + (only ? ' ' + only : ''));
const srv = await serve();
const browser = await launch();
const shots = process.env.PROMET_SLIKE || '';
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
  await startTrack(page, 'portobelo', 'traffic');
  if (only) {   // (the region's scripts load with its first track: then only that one kept, the track started again)
    const n = await page.evaluate((id) => { const P = Core.PROMET; for (let i = P.length - 1; i >= 0; i--) if (P[i].id !== id) P.splice(i, 1); return P.length; }, only);
    T.check('the vehicle ' + only + ' registered (traffic only)', n === 1, 'n ' + n);
    await startTrack(page, 'portobelo', 'traffic');
  }
  await simulate(page, 2);
  // on until one of them is near the player's car (the oncoming traffic)
  for (let k = 0; k < 40 && !(await page.evaluate(() => { const g = window.__game, P = g.race.player; return g.race.tf.veh.some(v => v.pm && !v.off && Math.hypot(v.x - P.x, v.z - P.z) < 60); })); k++) await simulate(page, 1);
  const st = () => page.evaluate((id) => { const g = window.__game, tf = g.race.tf, pm = new Set(tf.pm), I = Render.roadInfo().pm;
    return Object.assign({ veh: tf.veh.length, pmOnly: tf.veh.filter(v => v.kind === 0).every(v => pm.has(v.pm)),
      kar: tf.pm.length > 0 && tf.pm.every(p => p.traffic === 'kar' && (!id || p.id === id)) }, I); }, only);
  const a = await st();
  T.check('the traffic on Portobelo is the traffic-only vehicles, drawn (near or far), none of the old cars', a.pmOnly && a.kar && a.near + a.far > 0 && a.old === 0, JSON.stringify(a));
  if (shots) await page.screenshot({ path: shots + '/promet-' + (only || 'kar') + '-cel.png' });
  // the nearest one hit hard, until a wheel is off
  const hit = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player;
    const v = tf.veh.filter(v => v.pm && !v.off).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    for (let k = 0; k < 60 && !v.wreck; k++) { tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8); tf._pmSync(v); }
    return { car: !!v.car, wreck: v.wreck, d: Math.round(Math.hypot(v.x - P.x, v.z - P.z)) }; });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b = await st();
  T.check('a hit vehicle is a full view of its Car, a wreck with a wheel off', hit.car && hit.wreck === 1 && b.views >= 1, JSON.stringify([hit, b]));
  if (shots) await page.screenshot({ path: shots + '/promet-' + (only || 'kar') + '-poskodovan.png' });
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
