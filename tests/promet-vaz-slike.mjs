// Slike prometnega vozila VAZ (docs/promet-vaz.md), ni test: OUT=<mapa> node tests/promet-vaz-slike.mjs <id> [seoul]
// Razstavni pogledi (34f, 34r, side, front, rear), nato na progi regije z načinom promet (seoul, tianmen; hakone ga nima) cel in udarjen.
import fs from 'node:fs';
import { serve, launch, openGame, startTrack, simulate } from './browser/lib.mjs';
const [id, track = 'seoul', out = process.env.OUT] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const png = (f, d) => fs.writeFileSync(out + '/' + f, Buffer.from(d.split(',')[1], 'base64'));
const srv = await serve(), browser = await launch();
try {
  let { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase', damage: 2, weather: 'dry' }, { width: 800, height: 450 });
  await page.evaluate(async () => { window.__game.onAction('to-car'); await new Promise(r => setTimeout(r, 400)); });
  // (the regions' vehicles load only before a race there: game.js prometLoad. Here the scripts under the marker `promet vaz` in
  // <template id="promet-regije"> are added by hand, then registered and given their bodies)
  await page.evaluate(async () => {
    const tp = document.getElementById('promet-regije'), src = []; let on = false;
    for (const n of tp.content.childNodes) {
      if (n.nodeType === 8) { const m = /^\s*promet ([a-z]+):/.exec(n.data); if (m) on = m[1] === 'vaz'; }
      else if (on && n.nodeType === 1 && n.tagName === 'SCRIPT' && n.getAttribute('src')) src.push(n.getAttribute('src'));
    }
    for (const s of src) await new Promise(ok => { const sc = document.createElement('script'); sc.src = s; sc.onload = sc.onerror = () => ok(); document.head.appendChild(sc); });
    Core.prometAdd(); if (Render.prometBodies) Render.prometBodies();
  });
  for (const [v, col] of [['34f', 0xeef0f0], ['34r', 0x8c9cae], ['side', 0xc4c8cc], ['front', 0xe6e0d4], ['rear', 0xe6e0d4]]) {
    const d = await page.evaluate(({ id, v, col }) => { const M = Core.PROMET.find(m => m.id === id); Core.MODELS.push(M);
      try { const c = Render.carShot({ id, color: col, view: v, w: 800, h: 450 }); return c ? c.toDataURL('image/png') : null; } finally { Core.MODELS.pop(); } }, { id, v, col });
    if (d) png(id + '-' + v + '.png', d);
  }
  await page.close(); ({ page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase', damage: 2, weather: 'dry' }, { width: 800, height: 450 }));
  await startTrack(page, track, 'traffic');
  await simulate(page, 2);
  for (let k = 0; k < 150 && !(await page.evaluate((id) => { const g = window.__game, P = g.race.player; return g.race.tf.veh.some(v => v.pm && v.pm.id === id && !v.off && Math.hypot(v.x - P.x, v.z - P.z) < 30); }, id)); k++) await simulate(page, 1);
  await page.screenshot({ path: out + '/' + id + '-cesta.png' });
  const hit = await page.evaluate((id) => { const g = window.__game, tf = g.race.tf, P = g.race.player;
    const v = tf.veh.filter(v => v.pm && v.pm.id === id && !v.off).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (!v) return null;
    for (let k = 0; k < 6; k++) { tf._dent(v, 30, v.x + Math.cos(v.h) * 1.4 - Math.sin(v.h) * 0.7, v.z + Math.sin(v.h) * 1.4 + Math.cos(v.h) * 0.7); tf._pmSync(v); }
    window.__hitV = v; return { d: Math.round(Math.hypot(v.x - P.x, v.z - P.z)), car: !!v.car, wreck: v.wreck }; }, id);
  console.log('hit', JSON.stringify(hit));
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.screenshot({ path: out + '/' + id + '-cesta-trk.png' });
  console.log('errors', errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
