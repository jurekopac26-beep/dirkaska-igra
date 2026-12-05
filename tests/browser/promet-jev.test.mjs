// Promet JEV (docs/promet-jev.md): the traffic-only vehicles of Southern Europe's tracks (Italy, Spain, Portugal, Slovenia) on Sa Calobra:
// only theirs (none of the old traffic cars), drawn near or far, each under 1400 triangles near; one hit, a full view of its Car, a wreck with a wheel off; no errors.
// Pictures: PROMET_SLIKE=dir saves the chase view before and after the hit (promet-jev-cel.png, promet-jev-poskodovan.png).
import { serve, launch, openGame, startTrack, simulate, checker } from './lib.mjs';

const T = checker('promet JEV');
const TRACK = process.env.PROMET_PROGA || 'sacalobra';
const srv = await serve();
const browser = await launch();
const shots = process.env.PROMET_SLIKE || '';
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
  await startTrack(page, TRACK, 'traffic');
  await simulate(page, 2);
  const set = await page.evaluate(() => window.__game.race.tf.pm.map(p => p.id));
  const jev = await page.evaluate(() => Core.PROMET.filter(d => d.traffic === 'jev').map(d => d.id));
  T.check('the track\'s traffic set is the region\'s vehicles', jev.length > 0 && set.length > 0 && set.every(id => jev.includes(id)), JSON.stringify([set, jev]));
  for (let k = 0; k < 40 && !(await page.evaluate(() => { const g = window.__game, P = g.race.player; return g.race.tf.veh.some(v => v.pm && !v.off && Math.hypot(v.x - P.x, v.z - P.z) < 30); })); k++) await simulate(page, 1);
  const st = () => page.evaluate(() => { const g = window.__game, tf = g.race.tf, pm = new Set(tf.pm), I = Render.roadInfo().pm;
    return Object.assign({ veh: tf.veh.length, pmOnly: tf.veh.filter(v => v.kind === 0).every(v => pm.has(v.pm)) }, I); });
  const a = await st();
  T.check('the traffic is the traffic-only vehicles, drawn (near or far), none of the old cars', a.pmOnly && a.near + a.far > 0 && a.old === 0, JSON.stringify(a));
  T.check('each vehicle near under 1400 triangles (body and wheels, rdPmGeo)', a.tris > 0 && a.tris < 1400, String(a.tris));
  if (shots) await page.screenshot({ path: shots + '/promet-jev-cel.png' });
  const hit = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player;
    const v = tf.veh.filter(v => v.pm && !v.off).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    for (let k = 0; k < 60 && !v.wreck; k++) { tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8); tf._pmSync(v); }
    return { pm: v.pm.id, car: !!v.car, wreck: v.wreck, d: Math.round(Math.hypot(v.x - P.x, v.z - P.z)) }; });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b = await st();
  T.check('a hit vehicle is a full view of its Car, a wreck with a wheel off', hit.car && hit.wreck === 1 && b.views >= 1, JSON.stringify([hit, b]));
  if (shots) await page.screenshot({ path: shots + '/promet-jev-poskodovan.png' });
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
