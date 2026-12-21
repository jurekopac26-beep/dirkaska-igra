// Promet JAZ (docs/promet-jaz.md): the traffic-only vehicles of South and South-East Asia's tracks (traffic: 'jaz') on Isuna (Bhutan): the
// traffic there is theirs, drawn; one hit hard, a full view of its Car, a wreck with a wheel off; no errors.
// PROMET_JAZ_ID=mungo: only that vehicle on the road (the others taken out of Core.PROMET in the page, nothing changed in the code).
// Pictures: PROMET_SLIKE=dir saves the chase view (whole, damaged) and a close view beside the vehicle (whole, damaged).
import { serve, launch, openGame, startTrack, simulate, checker } from './browser/lib.mjs';

const T = checker('promet JAZ');
const srv = await serve();
const browser = await launch();
const shots = process.env.PROMET_SLIKE || '', only = process.env.PROMET_JAZ_ID || '', track = process.env.PROMET_JAZ_PROGA || 'isuna';
const frames = (page, n = 2) => page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', carDet: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
  // (the region's scripts load before the race (game.js prometLoad, a <template> in index.html): the others are taken out after each registration)
  await page.evaluate((only) => { const keep = () => { const P = Core.PROMET; for (let i = P.length - 1; i >= 0; i--) if (P[i].traffic !== 'jaz' || (only && P[i].id !== only)) P.splice(i, 1); };
    const add = Core.prometAdd; Core.prometAdd = (...a) => { const r = add(...a); keep(); return r; }; keep(); }, only);
  await startTrack(page, track, 'traffic');
  const ids = await page.evaluate(() => Core.PROMET.map(M => M.id));
  T.check('the region\'s vehicles registered' + (only ? ' (' + only + ')' : ''), ids.length > 0 && (!only || ids[0] === only), ids.join(' '));
  await simulate(page, 2);
  for (let k = 0; k < 40 && !(await page.evaluate(() => { const g = window.__game, P = g.race.player; return g.race.tf.veh.some(v => v.pm && !v.off && Math.hypot(v.x - P.x, v.z - P.z) < 60); })); k++) await simulate(page, 1);
  const st = () => page.evaluate(() => { const g = window.__game, tf = g.race.tf, pm = new Set(tf.pm), I = Render.roadInfo().pm;
    return Object.assign({ veh: tf.veh.length, pmOnly: tf.veh.filter(v => v.kind === 0).every(v => pm.has(v.pm)), ids: [...new Set(tf.pm.map(M => M.id))].join(' ') }, I); });
  const a = await st();
  T.check('the traffic on ' + track + ' is the region\'s vehicles, drawn, none of the old cars', a.pmOnly && a.near + a.far > 0 && a.old === 0, JSON.stringify(a));
  if (shots) { await frames(page); await page.screenshot({ path: shots + '/jaz-cel.png' }); }
  // the nearest one, stopped beside the player's car (the game paused), seen from close by: whole, then hit until a wheel is off
  const place = (k = 0.75) => page.evaluate((k) => { const g = window.__game, tf = g.race.tf, P = g.race.player; g.pause();
    const v = window.__pmV || (window.__pmV = tf.veh.filter(v => v.pm && !v.off).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]);
    const c = Math.cos(P.h), s = Math.sin(P.h);
    v.x = P.x + c * 9 - s * 3; v.z = P.z + s * 9 + c * 3; v.y = P.y; v.h = P.h + 2.4; v.vx = v.vz = 0; v.v = 0; tf._pmSync(v);
    // (a still shot of the camera for the picture only, the pause screen and the HUD hidden: the game's own camera untouched)
    const a = v.h + k, d = 6.2;
    Render.setShot({ px: v.x + Math.cos(a) * d, py: v.y + 1.7, pz: v.z + Math.sin(a) * d, tx: v.x, ty: v.y + 0.7, tz: v.z, fov: 40, near: 0.3, sky: true, noCut: true });
    for (const e of document.querySelectorAll('.screen')) e.classList.remove('show'); document.getElementById('hud').classList.add('shot');
    return { id: v.pm.id, car: !!v.car }; }, k);
  const v0 = await place();
  if (shots) { await frames(page, 3); await page.screenshot({ path: shots + '/jaz-cel-blizu.png' });
    for (const [k, n] of [[Math.PI + 0.75, 'zadaj'], [0.05, 'spredaj']]) { await place(k); await frames(page, 3); await page.screenshot({ path: shots + '/jaz-cel-' + n + '.png' }); } await place(); }
  const hit = await page.evaluate(() => { const tf = window.__game.race.tf, v = window.__pmV;
    for (let k = 0; k < 60 && !v.wreck; k++) { tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8); tf._pmSync(v); }
    return { car: !!v.car, wreck: v.wreck }; });
  await place(); await frames(page, 3);
  const b = await st();
  T.check('a hit ' + v0.id + ' is a full view of its Car, a wreck with a wheel off', hit.car && hit.wreck === 1 && b.views >= 1, JSON.stringify([hit, b]));
  if (shots) { await page.screenshot({ path: shots + '/jaz-poskodovan-blizu.png' }); await page.evaluate(() => { Render.setShot(null); document.getElementById('hud').classList.remove('shot'); }); await simulate(page, 1); await page.screenshot({ path: shots + '/jaz-poskodovan.png' }); }
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
