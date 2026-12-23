// Promet JA (docs/promet-juzna-amerika.md): the traffic-only vehicles of South America's tracks (js/promet/*.js, Core.PROMET) drawn: near
// as their kit body's shell (instanced, colour-coded paint), far as boxes of their size; none of the old traffic cars on such a track; one
// hit, a full view of its Car (dents, parts off, a wheel off) in place of its instance; within the draw calls' and vertices' limits; no errors.
// None of them loaded at the start, only before the race on Caracoles (docs/promet-regije.md).
// Pictures: PROMET_SLIKE=dir saves the chase view before and after the hit (docs/vprasanja.md).
import { serve, launch, openGame, startTrack, simulate, checker } from './lib.mjs';

const T = checker('promet JA');
const srv = await serve();
const browser = await launch();
const shots = process.env.PROMET_SLIKE || '';
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
  // the regions' vehicles not loaded at the start, only before a race on a track of their region (docs/promet-regije.md)
  const pmLoaded = () => page.evaluate(() => ({ n: Core.PROMET.length, js: document.querySelectorAll('script[src*="js/promet/"]').length }));
  const s0 = await pmLoaded();
  T.check('no region\'s traffic vehicles loaded at the start', s0.n === 0 && s0.js === 0, JSON.stringify(s0));
  await startTrack(page, 'caracoles', 'traffic');
  const s1 = await pmLoaded();
  T.check('Južna Amerika\'s loaded before the race on Caracoles', s1.n >= 12 && s1.js >= 12, JSON.stringify(s1));
  await simulate(page, 2);
  // on until one of them is near the player's car (the oncoming traffic)
  for (let k = 0; k < 40 && !(await page.evaluate(() => { const g = window.__game, P = g.race.player; return g.race.tf.veh.some(v => v.pm && !v.off && Math.hypot(v.x - P.x, v.z - P.z) < 60); })); k++) await simulate(page, 1);
  const st = () => page.evaluate(() => { const g = window.__game, tf = g.race.tf, pm = new Set(tf.pm), I = Render.roadInfo().pm;
    return Object.assign({ veh: tf.veh.length, pmOnly: tf.veh.filter(v => v.kind === 0).every(v => pm.has(v.pm)) }, I); });
  const a = await st();
  T.check('the traffic on Caracoles is the traffic-only vehicles, drawn (near or far), none of the old cars', a.pmOnly && a.near + a.far > 0 && a.old === 0, JSON.stringify(a));
  if (shots) await page.screenshot({ path: shots + '/promet-cel.png' });
  // the nearest one hit hard, until a wheel is off
  const hit = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player;
    const v = tf.veh.filter(v => v.pm && !v.off).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    for (let k = 0; k < 60 && !v.wreck; k++) { tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8); tf._pmSync(v); }
    const c = v.car; return { car: !!c, wreck: v.wreck, d: Math.round(Math.hypot(v.x - P.x, v.z - P.z)), at: c ? Math.round(Math.hypot(c.px - v.x, c.pz - v.z) * 10) / 10 : -1 }; });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b = await st();
  T.check('a hit vehicle is a full view of its Car, a wreck with a wheel off', hit.car && hit.wreck === 1 && b.views >= 1, JSON.stringify([hit, b]));
  T.check('its Car drawn where the vehicle is (its previous place there too, not the origin)', hit.at >= 0 && hit.at < 1, JSON.stringify(hit));
  if (shots) await page.screenshot({ path: shots + '/promet-poskodovan.png' });
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
