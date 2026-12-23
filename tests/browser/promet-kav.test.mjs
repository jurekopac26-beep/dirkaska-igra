// Promet KAV (docs/promet-kav.md): the traffic-only vehicles of the Baltic, Russia, the Caucasus and Central Asia (js/promet/*.js, Core.PROMET) drawn: near
// as their kit body's shell (instanced, colour-coded paint), far as boxes of their size; none of the old traffic cars on such a track; one
// hit, a full view of its Car (dents, parts off, a wheel off) in place of its instance; within the draw calls' and vertices' limits; no errors.
// Pictures: PROMET_SLIKE=dir saves the chase view before and after the hit (docs/vprasanja.md).
// One vehicle: PROMET_KAV_ID=<id> leaves only that one of the region's vehicles in the pool (after Core.prometAdd), the hit one included.
import { serve, launch, openGame, startTrack, simulate, checker } from './lib.mjs';

const T = checker('promet KAV');
const srv = await serve();
const browser = await launch();
const shots = process.env.PROMET_SLIKE || '';
const only = process.env.PROMET_KAV_ID || '';
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
  if (only) await page.evaluate((id) => { const add = Core.prometAdd;
    Core.prometAdd = (...a) => { const r = add(...a), P = Core.PROMET; for (let i = P.length - 1; i >= 0; i--) if (P[i].traffic === 'kav' && P[i].id !== id) P.splice(i, 1); return r; }; }, only);
  await startTrack(page, 'gudauri', 'traffic');
  await simulate(page, 2);
  // on until one of them is near the player's car (the oncoming traffic)
  for (let k = 0; k < 40 && !(await page.evaluate(() => { const g = window.__game, P = g.race.player; return g.race.tf.veh.some(v => v.pm && !v.off && Math.hypot(v.x - P.x, v.z - P.z) < 60); })); k++) await simulate(page, 1);
  const st = () => page.evaluate(() => { const g = window.__game, tf = g.race.tf, pm = new Set(tf.pm), I = Render.roadInfo().pm;
    return Object.assign({ veh: tf.veh.length, pmOnly: tf.veh.filter(v => v.kind === 0).every(v => pm.has(v.pm) && v.pm.traffic === 'kav') }, I); });
  const a = await st();
  T.check('the traffic on Gudauri is the region traffic-only vehicles, drawn (near or far), none of the old cars', a.pmOnly && a.near + a.far > 0 && a.old === 0, JSON.stringify(a));
  if (only) { const ids = await page.evaluate(() => [...new Set(window.__game.race.tf.veh.filter(v => v.pm).map(v => v.pm.id))]);
    T.check('only ' + only + ' in the traffic', ids.length === 1 && ids[0] === only, ids.join(',')); }
  if (shots) await page.screenshot({ path: shots + '/promet-kav-cel.png' });
  // the nearest one hit hard, until a wheel is off
  const hit = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player;
    const v = tf.veh.filter(v => v.pm && !v.off).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    for (let k = 0; k < 60 && !v.wreck; k++) { tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8); tf._pmSync(v); }
    return { car: !!v.car, wreck: v.wreck, d: Math.round(Math.hypot(v.x - P.x, v.z - P.z)) }; });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b = await st();
  T.check('a hit vehicle is a full view of its Car, a wreck with a wheel off', hit.car && hit.wreck === 1 && b.views >= 1, JSON.stringify([hit, b]));
  if (shots) await page.screenshot({ path: shots + '/promet-kav-poskodovan.png' });
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
