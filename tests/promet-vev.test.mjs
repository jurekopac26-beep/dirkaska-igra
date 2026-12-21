// Promet VEV (docs/promet-vev.md): the traffic-only vehicles of Central and Eastern Europe's tracks (js/promet/*.js, traffic: 'vev') on
// Krásna Hôrka (Slovakia): loaded only for a track of the region (index.html <template>), only theirs on the road, drawn (near or far), none of the old traffic cars; one hit, a full view of its Car (a
// wreck with a wheel off) in place of its instance; no errors. Run by hand: node tests/promet-vev.test.mjs.
// Pictures: PROMET_SLIKE=dir saves the chase view before and after the hit, and each VEV vehicle's showroom views (34f, 34r, side).
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, openGame, startTrack, simulate, checker } from './browser/lib.mjs';

const T = checker('promet VEV');
const srv = await serve();
const browser = await launch();
const shots = process.env.PROMET_SLIKE || '';
const png = (f, u) => fs.writeFileSync(path.join(shots, f), Buffer.from(u.split(',')[1], 'base64'));
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
  const pre = await page.evaluate(() => Core.PROMET.filter(m => m.traffic === 'vev').length);
  await startTrack(page, 'krasnahorka', 'traffic');
  const vev = await page.evaluate(() => Core.PROMET.filter(m => m.traffic === 'vev').map(m => m.id));
  T.check('the region\'s vehicles load only for its track (none before, all after)', pre === 0 && vev.length > 0, pre + ' -> ' + vev.join(' '));
  await simulate(page, 2);
  for (let k = 0; k < 40 && !(await page.evaluate(() => { const g = window.__game, P = g.race.player; return g.race.tf.veh.some(v => v.pm && !v.off && Math.hypot(v.x - P.x, v.z - P.z) < 60); })); k++) await simulate(page, 1);
  const st = () => page.evaluate(() => { const g = window.__game, tf = g.race.tf, pm = new Set(tf.pm), I = Render.roadInfo().pm;
    return Object.assign({ veh: tf.veh.length, pmOnly: tf.veh.filter(v => v.kind === 0).every(v => pm.has(v.pm)), ids: [...new Set(tf.pm.map(M => M.id))] }, I); });
  const a = await st();
  T.check('the traffic on Krásna Hôrka is the VEV vehicles, drawn (near or far), none of the old cars', a.pmOnly && a.near + a.far > 0 && a.old === 0 && a.ids.every(id => vev.includes(id)), JSON.stringify(a));
  if (shots) await page.screenshot({ path: shots + '/promet-vev-cel.png' });
  const hit = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player;
    const v = tf.veh.filter(v => v.pm && !v.off).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    for (let k = 0; k < 60 && !v.wreck; k++) { tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8); tf._pmSync(v); }
    return { id: v.pm.id, car: !!v.car, wreck: v.wreck, d: Math.round(Math.hypot(v.x - P.x, v.z - P.z)) }; });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b = await st();
  T.check('a hit vehicle is a full view of its Car, a wreck with a wheel off', hit.car && hit.wreck === 1 && b.views >= 1, JSON.stringify([hit, b]));
  if (shots) await page.screenshot({ path: shots + '/promet-vev-poskodovan.png' });
  if (shots) {   // (the showroom's views of each: the model put among the cars in this page only, for Render.carShot)
    await page.evaluate(async () => { const g = window.__game; g.onAction('to-title'); await new Promise(r => setTimeout(r, 300)); });
    for (const id of vev) for (const view of ['34f', '34r', 'side']) {
      const u = await page.evaluate(async ({ id, view }) => { const M = Core.PROMET.find(m => m.id === id); if (!Core.MODELS.includes(M)) Core.MODELS.push(M);
        const c = Render.carShot({ id, color: M.colors[0], view, w: 960, h: 540 }); return c ? c.toDataURL('image/png') : null; }, { id, view });
      if (u) png('promet-vev-' + id + '-' + view + '.png', u);
    }
  }
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
