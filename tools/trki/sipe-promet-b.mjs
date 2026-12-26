// Slike šip avtobusa in tovornjakov v prometu (#2098 K225b; skupne lupine, js/render.js). Kamera za avtom, vozilo pripelje naproti (povečano v kotu); trki prek Traffic._dent kot v igri: celo vozilo, po 1., 2. in ko so razbite vse šipe.
//   node tools/trki/sipe-promet-b.mjs [--proga caracoles] [--out mapa] [--prej druga kopija igre] [--ids tf2,tf5,tf6]
// V mapi: <id>.webp; z --prej levo prej, desno zdaj (isti trki). Izpis: razbite šipe in poškodbe po vsakem posnetku.
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, openGame, startTrack, ROOT as GAME } from '../../tests/browser/lib.mjs';

const args = process.argv.slice(2), flag = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const OUT = path.resolve(flag('--out', 'docs/slike/sipe-promet-b')), proga = flag('--proga', 'caracoles'), prej = flag('--prej', ''), ids = flag('--ids', 'tf2,tf5,tf6').split(',');
const NAME = { tf2: 'AVTOBUS', tf5: 'VLAČILEC', tf6: 'DOSTAVNI TOVORNJAK' }, SET = { quality: 'high', detail: 'high', shadows: 1, camera: 'chase', damage: 2, weather: 'dry' };

async function shoot(root) {   // the pictures of one copy of the game: {id: [{url, label}]}
  const srv = await serve(root), browser = await launch();
  try {
    const res = {};
    for (const id of ids) {   // (each in a fresh game: no glass of the one before on the road)
    const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, { width: 960, height: 540 }, { seed: 7 }); await startTrack(page, proga, 'traffic');
    res[id] = await page.evaluate((id) => {
      const g = window.__game, R = g.race, tf = R.tf, P = R.player, T = R.track, p = +id.slice(2), G = Core.PM.GEN[p], N = { 2: 16, 5: 3, 6: 3 }[p]; g.pause(); const e = document.querySelector('.screen.show'); if (e) e.style.display = 'none';
      for (const v of tf.pmCars.slice()) tf._whole(v); if (R.debris) R.debris.length = 0;
      const s0 = P.q.i * T.ds, v = tf.veh.find(o => !o.off && o.p === p && !o.pm) || tf.veh.find(o => !o.off && o.p === 2 && !o.pm); if (!v) return [];
      Object.assign(v, { p, len: G.len, wid: G.wid, mass: G.mass, dir: -1, st: 0, v: 0, col: 0.3 });
      for (const o of tf.veh) if (o !== v && !o.off) { o.s = (s0 + T.len / 2 + o.id * 9) % T.len; tf._pose(o, 0); }   // (the others away)
      v.s = (s0 + 9 + v.len / 2 + T.len) % T.len; tf._pose(v, 0); v.h += 0.3;   // (turned a little, its side seen too)
      const out = [], take = (label) => { for (let i = 0; i < 24; i++) Render.frame(1 / 12, 1, P, 'chase', {}); const c = Render.snapshot(P, 'chase', 1920), ch = Math.cos(v.h), sh = Math.sin(v.h), q = new THREE.Vector3(v.x + ch * v.len * 0.4, (v.y || 0) + 1.6, v.z + sh * v.len * 0.4).project(Render.camera), w = c.width * 0.2, h = w * 9 / 16, k = 2.6;
        const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0);
        x.drawImage(c, (q.x * 0.5 + 0.5) * c.width - w / 2, (0.5 - q.y * 0.5) * c.height - h / 2, w, h, 12, c.height - h * k - 12, w * k, h * k); x.strokeStyle = '#ffd640'; x.lineWidth = 4; x.strokeRect(12, c.height - h * k - 12, w * k, h * k);
        let b = 0; for (let m = v.pn ? v.pn[0] : 0; m; m >>= 1) b += m & 1;
        out.push({ url: o.toDataURL('image/webp', 0.92), label: `${label}${v.pn || !v.dmg ? ` · razbite ${b}/${N}` : ''} · poškodbe ${Math.round((v.dmg || 0) * 100)} %` }); };
      let u = 0; while (Core.PM.amt(u, G.mass, 1300) < 0.033) u += 0.1;   // (a car's closing speed that makes a big knock)
      const hit = (a, b) => { const lx = a * v.len / 2, lz = b * v.wid / 2, c = Math.cos(v.h), s = Math.sin(v.h); tf._dent(v, u, v.x + lx * c - lz * s, v.z + lx * s + lz * c, 1300); };
      take('celo vozilo'); hit(1, 0); take('po 1. trku'); hit(0.95, -0.95); take('po 2. trku');
      const W = [[0.9, 1], [0.6, -1], [0.4, -1], [0, -1], [-0.4, -1], [-0.8, -1], [0.1, -1], [0.6, 1], [0.4, 1], [0, 1], [-0.4, 1], [-0.8, 1], [0.1, 1], [-1, 0]]; for (let i = 2; i < N; i++) hit(...W[i - 2]);
      take(`po ${N}. trku`); return out;
    }, id);
    if (errors.length) console.log('napake strani:', errors.slice(0, 5).join(' | ')); await page.close(); }
    return res;
  } finally { await browser.close(); srv.close(); }
}

const L = await Promise.all((prej ? [path.resolve(prej), GAME] : [GAME]).map(shoot)); fs.mkdirSync(OUT, { recursive: true });
const browser = await launch(), page = await browser.newPage();
for (const id of ids) {
  const url = await page.evaluate(async ({ C, name }) => { const tw = 960, th = 540, n = C[0].length, c = document.createElement('canvas'); c.width = tw * C.length; c.height = n * (th + 28); const x = c.getContext('2d'); x.fillStyle = '#0d1117'; x.fillRect(0, 0, c.width, c.height);
    for (let j = 0; j < C.length; j++) for (let r = 0; r < n; r++) { const im = new Image(); await new Promise(z => { im.onload = z; im.src = C[j][r].url; }); x.drawImage(im, j * tw, r * (th + 28) + 28, tw, th); x.fillStyle = '#e6edf3'; x.font = '16px sans-serif'; x.fillText(`${name} · ${C.length > 1 ? (j ? 'ZDAJ' : 'PREJ') + ' · ' : ''}${C[j][r].label}`, j * tw + 8, r * (th + 28) + 20); }
    return c.toDataURL('image/webp', 0.86); }, { C: L.map(r => r[id]), name: NAME[id] });
  fs.writeFileSync(path.join(OUT, id + '.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log(id, L[L.length - 1][id].map(q => q.label).join(' | '));
}
await browser.close();
