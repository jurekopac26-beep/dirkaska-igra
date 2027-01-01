// Promet BV (docs/promet-bv.md): the traffic-only vehicles of the Middle East's and North Africa's tracks (js/promet/*.js, traffic 'bv') on
// El Djem: only they in its traffic, drawn near and far; one hit hard, a full view of its Car, a wreck with a wheel off; no errors.
// Pictures: PROMET_SLIKE=dir saves the chase view before and after the hit, and each vehicle's Car alone (promet-bv-<id>.png).
import { serve, launch, openGame, startTrack, simulate, checker } from './browser/lib.mjs';

const T = checker('promet BV');
const srv = await serve();
const browser = await launch();
const shots = process.env.PROMET_SLIKE || '';
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
  await startTrack(page, 'eljem', 'traffic');   // (the region's vehicles: in index.html's <template>, loaded before a race on its track)
  const ids = await page.evaluate(() => Core.PROMET.filter(d => d.traffic === 'bv').map(d => d.id));
  T.check('the region has its vehicles', ids.length >= 12, ids.join(','));
  await simulate(page, 2);
  for (let k = 0; k < 40 && !(await page.evaluate(() => { const g = window.__game, P = g.race.player; return g.race.tf.veh.some(v => v.pm && !v.off && Math.hypot(v.x - P.x, v.z - P.z) < 60); })); k++) await simulate(page, 1);
  const st = () => page.evaluate(() => { const g = window.__game, tf = g.race.tf, pm = new Set(tf.pm), I = Render.roadInfo().pm;
    return Object.assign({ veh: tf.veh.length, pm: [...pm].map(d => d.id || d), pmOnly: tf.veh.filter(v => v.kind === 0).every(v => pm.has(v.pm)) }, I); });
  const a = await st();
  T.check('the traffic on El Djem is the region\'s vehicles, drawn, none of the old cars', a.pmOnly && a.near + a.far > 0 && a.old === 0, JSON.stringify(a));
  if (shots) await page.screenshot({ path: shots + '/promet-bv-cel.png' });
  const hit = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player;
    const v = tf.veh.filter(v => v.pm && !v.off).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    for (let k = 0; k < 60 && !v.wreck; k++) { tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8); tf._pmSync(v); }
    return { car: !!v.car, wreck: v.wreck, d: Math.round(Math.hypot(v.x - P.x, v.z - P.z)) }; });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b = await st();
  T.check('a hit vehicle is a full view of its Car, a wreck with a wheel off', hit.car && hit.wreck === 1 && b.views >= 1, JSON.stringify([hit, b]));
  if (shots) await page.screenshot({ path: shots + '/promet-bv-poskodovan.png' });
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
