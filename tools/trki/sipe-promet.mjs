// Slike šip prometnih vozil (#2098 K214): kombi (tf1, skupna lupina) in prometna vozila s svojo karoserijo (js/promet/*.js), po eno za vsako
// predlogo šip, ki jo ima promet na progi. Kamera za avtom (vozilo povečano v kotu): celo vozilo, po 1. in 2. večjem trku ter ko so razbite vse šipe.
//   node tools/trki/sipe-promet.mjs [--proga caracoles] [--out mapa] [--ids id,id]
// V mapi (privzeto docs/slike/sipe-promet): <id>.webp (list 2 × 2) in izpis: razbite šipe po vsakem trku in poškodbe.
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { serve, launch, openGame, startTrack, ROOT as GAME } from '../../tests/browser/lib.mjs';

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2), flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const OUT = path.resolve(REPO, flag('--out') || 'docs/slike/sipe-promet'), proga = flag('--proga') || 'caracoles', want = (flag('--ids') || '').split(',').filter(Boolean);
const srv = await serve(GAME), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase', damage: 2, weather: 'dry' }, { width: 960, height: 540 }, { seed: 7 });
  await startTrack(page, proga, 'traffic');
  const list = await page.evaluate((want) => { const g = window.__game, tf = g.race.tf, seen = {}, L = ['tf1'];
    for (const M of tf.pm) { const k = Core.panesOf(M).map(q => q.id).join(' '); if (want.length ? want.includes(M.id) : !seen[k]) { seen[k] = 1; L.push(M.id); } } return L; }, want);
  fs.mkdirSync(OUT, { recursive: true });
  for (const id of list) {
    const res = await page.evaluate(async (id) => {
      const g = window.__game, R = g.race, tf = R.tf, P = R.player, T = R.track, W = 1920; g.pause(); const e = document.querySelector('.screen.show'); if (e) e.style.display = 'none';
      for (const v of tf.pmCars.slice()) tf._whole(v); if (R.debris) R.debris.length = 0;
      const s0 = P.q.i * T.ds, gen = id === 'tf1', M = gen ? null : tf.pm.find(m => m.id === id);
      for (const o of tf.veh) if (!o.off && Math.abs(((o.s - s0 + T.len * 1.5) % T.len) - T.len / 2) < 60) { o.s = (s0 + T.len / 2 + o.id * 9) % T.len; tf._pose(o, 0); }   // (the others away)
      const v = tf.veh.find(o => !o.off && !o.dmg && o.dir > 0 && (gen ? !o.pm && (o.p || 0) === 1 && o.kind === 1 : o.kind === 0 && o.pm));
      if (!v) return { err: 'ni vozila' };
      if (M) { v.pm = M; v.len = M.len; v.wid = M.wid; v.mass = M.mass; v.pc = M.colors[0]; }
      v.s = (s0 + 5.5 + v.len / 2 + T.len) % T.len; v.v = 0; tf._pose(v, 0);
      const frames = (n) => { for (let i = 0; i < n; i++) Render.frame(1 / 60, 1, P, 'chase', {}); };
      const inset = () => { frames(6); const c = Render.snapshot(P, 'chase', W), p = new THREE.Vector3(v.x, (v.y || 0) + 1.0, v.z).project(Render.camera), cx = (p.x * 0.5 + 0.5) * c.width, cy = (0.5 - p.y * 0.5) * c.height, w = c.width * 0.13, h = w * 9 / 16, k = 4;
        const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0);
        x.drawImage(c, cx - w / 2, cy - h / 2, w, h, c.width - w * k - 12, 12, w * k, h * k); x.strokeStyle = '#ffd640'; x.lineWidth = 4; x.strokeRect(c.width - w * k - 12, 12, w * k, h * k); return o.toDataURL('image/png'); };
      const PL = Core.panesOf(gen ? Core.PM.GEN[1] : M), outN = () => v.car && v.car.pane ? v.car.pane.out.reduce((a, b) => a + b, 0) : 0, ids = () => v.car && v.car.pane ? PL.filter((q, i) => v.car.pane.out[i]).map(q => q.id).join(' ') : '';
      // (a bigger knock: just over Core.PANE.big mean knocks of the vehicle, at its tail's left, the corner the camera sees; its Car made by a touch first)
      const hit = () => { const ch = Math.cos(v.h), sh = Math.sin(v.h), lx = -v.len / 2, lz = -v.wid * 0.3;
        for (let sp = 6; !v.car && sp < 60; sp += 2) tf._dent(v, sp / 3.6, v.x + ch * lx - sh * lz, v.z + sh * lx + ch * lz, 1300);
        const c = v.car; if (!c) return; Core.applyDamage(c, (Core.PANE.big + 0.2) / Core.hitsOf(c.m) / (c.m.dmgK || 1), lx, lz); v.dmg = c.dmg; for (let k = 0; k < 4; k++) v.dz[k] = c.dz[k]; tf._pmSync(v); };
      const out = [], log = [], take = (label) => { const u = inset(); out.push({ label: label + ' · razbite ' + outN() + '/' + PL.length + (ids() ? ' (' + ids() + ')' : '') + ' · poškodbe ' + Math.round((v.dmg || 0) * 100) + ' %', u }); log.push(outN() + '/' + PL.length + ' ' + Math.round((v.dmg || 0) * 100) + '% [' + ids() + ']'); };
      take('celo vozilo'); hit(); take('po 1. trku'); hit(); take('po 2. trku');
      let n = 2; while (outN() < PL.length && n < 30) { hit(); n++; } take('po ' + n + '. trku: vse šipe');
      const sh = Render.roadInfo().sh.van, wreck = v.wreck || 0;
      const tw = 960, th = 540, c = document.createElement('canvas'); c.width = tw * 2; c.height = 2 * (th + 28); const x = c.getContext('2d'); x.fillStyle = '#0d1117'; x.fillRect(0, 0, c.width, c.height);
      for (let r = 0; r < 4; r++) { const im = new Image(); await new Promise(z => { im.onload = z; im.src = out[r].u; }); const X = (r % 2) * tw, Y = Math.floor(r / 2) * (th + 28); x.drawImage(im, X, Y + 28, tw, th); x.fillStyle = '#e6edf3'; x.font = '16px sans-serif'; x.fillText((gen ? 'KOMBI tf1' : id) + ' · ' + out[r].label, X + 8, Y + 20); }
      tf._whole(v);
      return { url: c.toDataURL('image/webp', 0.86), log, panes: gen ? sh.panes : null, wreck, n };
    }, id);
    if (res.err) { console.log(id, res.err); continue; }
    fs.writeFileSync(path.join(OUT, id + '.webp'), Buffer.from(res.url.split(',')[1], 'base64'));
    console.log(id, '| trkov do vseh šip:', res.n, '| razbitina:', res.wreck, res.panes ? '| lupina, maska šip: ' + JSON.stringify(res.panes) : '', '\n  ' + res.log.join('\n  '));
  }
  if (errors.length) console.log('napake strani:', errors.slice(0, 5).join(' | '));
} finally { await browser.close(); srv.close(); }
