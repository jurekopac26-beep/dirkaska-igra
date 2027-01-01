#!/usr/bin/env node
// Killar, Indija: the road's heights from 1850 to 3650 m after the start line fitted to the terrain model (the user's decision of 23. 12. 2026:
// »cesta 1850–3650 m nižje«; js/tracks/killar.js, KILLAR_H). There the profile stood up to ~21 m above the model (Copernicus DEM GLO-30,
// def.dem in the track's file) that the slopes round the road are drawn from. The model's height under the middle of the road, cleaned
// (a running median over ~90 m: the 30 m model's steps on the cliff), smoothed over ~60 m, then the nearest profile (least squares) no steeper
// than --nagib percent, smoothed again (12 times over 50 m, --gladko: no kinks where the grade turns), held to the file's heights outside
// the stretch (blended over the first and the last 150 m inside it).
//   node tools/killar-visina.mjs            prints today's and the fitted profile against the model (writes nothing); from the heights before
//                                           the decision: --pisi once, on the KILLAR_H of the commit before it
//   node tools/killar-visina.mjs --pisi     writes the line KILLAR_H; then node tools/killar-cesta.mjs, node tools/killar-skala.mjs,
//                                           node tools/menu-lens.js and the medals (as tools/killar-cesta.mjs says)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/killar.js');
const { coreSource } = require('../tests/lib/core.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? +process.argv[i + 1] : d; };
const A = 1850, B = 3650, BL = 150, G = arg('--nagib', 8.4) / 100, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const m = { exports: {} }, C = new Function('module', 'exports', 'require', coreSource() + '\n;return Core;')(m, m.exports, require);
const def = C.TRACKS.find((d) => d.id === 'killar'), T = new C.Track(def), src = fs.readFileSync(FILE, 'utf8');
const RE = /const KILLAR_H = \[([^\]]*)\];/, H0 = src.match(RE)[1].split(',').map((x) => +x / 10), M = H0.length - 1, L = (T.N - 1) * T.ds, st = L / M;
// the terrain model (def.dem; decoded as js/world-vrsic.js vrPrep)
const D = def.dem, TR = D.tr, tb = Buffer.from(TR.b64, 'base64'), rb = Buffer.from(D.res, 'base64'), dem = new Float32Array(D.nx * D.nz); let q = 0;
const tr = (i, j) => TR.lo + tb.readUInt16BE(2 * (j * TR.nx + i)) * TR.step;
for (let j = 0; j < D.nz; j++) { const [a, n] = D.rows[j], fj = j / TR.f, tj = Math.min(TR.nz - 2, Math.floor(fj)), v = fj - tj;
  for (let i = 0; i < D.nx; i++) { const fi = i / TR.f, ti = Math.min(TR.nx - 2, Math.floor(fi)), u = fi - ti;
    let h = (tr(ti, tj) * (1 - u) + tr(ti + 1, tj) * u) * (1 - v) + (tr(ti, tj + 1) * (1 - u) + tr(ti + 1, tj + 1) * u) * v;
    if (i >= a && i < a + n) h += rb[q++] - 128;
    dem[j * D.nx + i] = h - D.base; } }
const ground = (x, z) => { const fx = (x - D.x0) / D.cell, fz = (z - D.z0) / D.cell, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * D.nx + i;
  return (dem[k] * (1 - u) + dem[k + 1] * u) * (1 - v) + (dem[k + D.nx] * (1 - u) + dem[k + D.nx + 1] * u) * v; };
const raw = H0.map((_, k) => { const i = clamp(Math.round(k * st / T.ds), 0, T.N - 1); return ground(T.px[i], T.pz[i]); });
const win = (a, r, f) => a.map((_, k) => f(a.slice(Math.max(0, k - r), k + r + 1))), mean = (w) => w.reduce((s, x) => s + x, 0) / w.length;
const g = win(win(win(raw, 4, (w) => w.sort((x, y) => x - y)[w.length >> 1]), 2, mean), 2, mean);
const at = (k) => k * st - T.startS, w = H0.map((_, k) => clamp(Math.min(at(k) - A, B - at(k)) / BL, 0, 1)), s = w.map((x) => x * x * (3 - 2 * x));
const goal = H0.map((h, k) => h + (g[k] - h) * s[k]);
// the nearest profile with |grade| <= G: Dykstra's projections on each pair of neighbours (outside the stretch today's heights stay)
const h = goal.slice(), fix = w.map((x) => x <= 0), y = new Float64Array(M), lim = G * st;
for (let n = 0; n < 20000; n++) for (let k = 0; k < M; k++) {
  const fa = fix[k], fb = fix[k + 1]; if (fa && fb) continue;
  const ca = fa ? 0 : fb ? 1 : 0.5, cb = 1 - ca, a = h[k] - ca * y[k], b = h[k + 1] + cb * y[k], d = b - a, e = d - clamp(d, -lim, lim);
  h[k] = a + ca * e; h[k + 1] = b - cb * e; y[k] = e;
}
let hs = h; for (let n = arg('--gladko', 12); n > 0; n--) hs = win(hs, 2, mean);   // (no kinks: grades that turn gently)
const H = hs.map((v, k) => (s[k] > 0 ? Math.round(v * 10) / 10 : H0[k]));
let mx = 0, sg = 0; for (let k = 0; k < M; k++) { const d = Math.abs(H[k + 1] - H[k]) / st * 100; if (d > mx) { mx = d; sg = at(k); } }
const pad = (x, n = 7) => x.toFixed(1).padStart(n);
console.log(' m      today  model   new   new-model');
for (let k = 0; k <= M; k += 5) if (at(k) > A - 150 && at(k) < B + 150) console.log(pad(at(k), 6), pad(H0[k]), pad(g[k]), pad(H[k]), pad(H[k] - g[k]), (H[k + 1] - H[k]).toFixed(1));
let c = 0, r0 = 0, r1 = 0; H.forEach((v, k) => { if (s[k] >= 1) { c++; r0 += Math.abs(H0[k] - g[k]); r1 += Math.abs(v - g[k]); } });
console.log(`mean |road - model| on ${A + BL}-${B - BL} m: ${(r0 / c).toFixed(1)} -> ${(r1 / c).toFixed(1)} m; the steepest ${mx.toFixed(1)} % at ${sg.toFixed(0)} m`);
if (process.argv.includes('--pisi')) { fs.writeFileSync(FILE, src.replace(RE, () => `const KILLAR_H = [${H.map((v) => Math.round(v * 10)).join(',')}];`)); console.log('KILLAR_H written'); }
if (process.argv.includes('--strani')) for (let k = 0; k <= M; k += 3) if (at(k) > A - 50 && at(k) < B + 50) {   // (the model 10-40 m to the left and to the right, over the new road)
  const i = clamp(Math.round(k * st / T.ds), 0, T.N - 1), f = (o) => pad(ground(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - H[k], 6);
  console.log(pad(at(k), 6), 'L 40 25 15 10', f(-40), f(-25), f(-15), f(-10), ' R 10 15 25 40', f(10), f(15), f(25), f(40), ' today', pad(H0[k] - H[k], 5)); }
