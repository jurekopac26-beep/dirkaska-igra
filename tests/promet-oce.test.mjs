// Promet Oceanija (docs/promet-oce.md): the region's traffic-only vehicles (js/promet/*.js, traffic 'oce') on an Oceanian track (Koror):
// drawn, none of the old traffic cars, one hit until a wreck with a wheel off; each one's kit within its budget (status ok, not the
// fallback box); no errors. Pictures: PROMET_SLIKE=dir saves the chase view before and after the hit and each vehicle's close-ups
// (34f, 34r, side; the showroom's renderer, the model put among the cars on this page only).
import fs from 'node:fs';
import { serve, launch, openGame, startTrack, simulate, checker } from './browser/lib.mjs';

const T = checker('promet OCE');
const srv = await serve();
const browser = await launch();
const shots = process.env.PROMET_SLIKE || '';
const png = (f, d) => fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
  await startTrack(page, 'koror', 'traffic');   // (the region's vehicles: in index.html's <template>, loaded before a race on its track)
  const all = await page.evaluate(() => Core.PROMET.filter(M => M.traffic === 'oce').map(M => M.id)), one = process.env.PROMET_OCE_ID || '', ids = all.filter(i => !one || i === one);   // (PROMET_OCE_ID: only that one's kit)
  await page.evaluate(() => window.__game.onAction('to-title'));
  T.check('the region has its vehicles', ids.length > 0, all.join(' '));
  // the kits: each one's model put among the cars (on this page only), its kit built: ok, within its budget
  await page.evaluate(async () => { const g = window.__game; g.onAction('to-car'); await new Promise(r => setTimeout(r, 400)); });
  for (const id of ids) {
    const k = await page.evaluate((id) => { if (!Core.MODELS.find(m => m.id === id)) Core.MODELS.push(Core.PROMET.find(M => M.id === id));
      const I = Render.kitInfo(id); return I && { status: I.status, tris: I.tris, budget: I.budget }; }, id);
    T.check(id + ': its kit built, within its budget', k && k.status === 'ok' && k.tris.outer <= k.budget.outer && k.tris.inner <= k.budget.inner, JSON.stringify(k));
    if (shots) for (const v of ['34f', '34r', 'side']) { const d = await page.evaluate((o) => { const c = Render.carShot(o); return c ? c.toDataURL('image/png') : null; }, { id, color: 0xf4f4f0, view: v, w: 960, h: 540 });
      if (d) png(shots + '/' + id + '-' + v + '.png', d); }
  }
  await page.evaluate(() => { const g = window.__game; for (let i = Core.MODELS.length - 1; i >= 0; i--) if (Core.MODELS[i].traffic) Core.MODELS.splice(i, 1); g.onAction('to-title'); });
  await startTrack(page, 'koror', 'traffic');
  await simulate(page, 2);
  for (let k = 0; k < 40 && !(await page.evaluate(() => { const g = window.__game, P = g.race.player; return g.race.tf.veh.some(v => v.pm && !v.off && Math.hypot(v.x - P.x, v.z - P.z) < 60); })); k++) await simulate(page, 1);
  const st = () => page.evaluate(() => { const g = window.__game, tf = g.race.tf, pm = new Set(tf.pm), I = Render.roadInfo().pm;
    return Object.assign({ veh: tf.veh.length, pmOnly: tf.veh.filter(v => v.kind === 0).every(v => pm.has(v.pm)), ids: [...new Set(tf.veh.filter(v => v.pm).map(v => v.pm.id))] }, I); });
  const a = await st();
  T.check('the traffic on Koror is the region\'s vehicles, drawn, none of the old cars', a.pmOnly && a.near + a.far > 0 && a.old === 0 && a.ids.every(i => all.includes(i)), JSON.stringify(a));
  if (shots) await page.screenshot({ path: shots + '/promet-oce-cel.png' });
  const hit = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player;
    const v = tf.veh.filter(v => v.pm && !v.off).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    for (let k = 0; k < 60 && !v.wreck; k++) { tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8); tf._pmSync(v); }
    return { id: v.pm.id, car: !!v.car, wreck: v.wreck, d: Math.round(Math.hypot(v.x - P.x, v.z - P.z)) }; });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b = await st();
  T.check('a hit vehicle is a full view of its Car, a wreck with a wheel off', hit.car && hit.wreck === 1 && b.views >= 1, JSON.stringify([hit, b]));
  if (shots) await page.screenshot({ path: shots + '/promet-oce-poskodovan.png' });
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
