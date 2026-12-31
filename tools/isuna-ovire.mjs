// Isuna, Butan: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/isuna.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026 at 2.50: no invisible fence, a car too far off the road is put back on it, as on
// Killar). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the railing of the road bridge past the finish (js/world-isuna-faza3.js bridge: M0 to M1, 0.4 m outside the barrier's line);
//   - the walls of the houses (def.bld, placed as js/world-gore.js places them: clear of the barrier's line by 1.5 m and of the side roads).
// The line opens outwards at the ends (a rail and the railing 1 in 1 for 3 m, a house 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/isuna-ovire.mjs            writes the line rock: [...] in js/tracks/isuna.js
//   node tools/isuna-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/isuna.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'isuna')), S0 = T.startS;
const num = (re) => { const m = re.exec(fs.readFileSync(path.join(ROOT, 'js/world-isuna-faza3.js'), 'utf8')); if (!m) throw new Error('js/world-isuna-faza3.js: the bridge is not where it was'); return [+m[1], +m[2]]; };
const [M0, M1] = num(/const M0 = (\d+), M1 = (\d+);\s*\/\/ the bridge/);
const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
// the rails and the railing
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), kind = [T.ogl, T.ogr];
for (const k of [0, 1]) for (let j = 0; j < n; j++) {
  const s = j * STEP, i = Math.min(T.N - 1, Math.round(s / T.ds)), m = s - S0;
  if (m >= M0 - 4 && m <= M1 + 4) R[k][j] = bar(k, s) + 0.4; else if (kind[k] && kind[k][i] === 0) R[k][j] = bar(k, s);
}
const ease = (W, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!cap || v <= bar(cap - 1, j * STEP) + 3.5)) W[j] = v; } };
ease(R[0], 1, 1); ease(R[1], 1, 2);
// the houses
const H = [0, 1].map(() => new Float64Array(n).fill(INF)), blds = [];
for (const [x, z, L, W, ang] of T.def.bld) {
  if (L < 2.5 || W < 2.5) continue;
  const c = Math.cos(ang), s = Math.sin(ang); let ok = true;
  for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const q = T.query(x + c * u - s * v, z + s * u + c * v, -1); if (Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) < 1.5 || q.k >= 0) ok = false; }
  if (ok) blds.push({ x, z, c, s, hl: L / 2 + 0.2, hw: W / 2 + 0.2 });
}
const inBld = (x, z) => blds.some(B => { const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
for (let j = 0; j < n; j++) {
  const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i);
  for (const sd of [-1, 1]) for (let o = bar(sd > 0 ? 1 : 0, j * STEP); o <= T.w + 11.001; o += 0.25) if (inBld(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o)) { H[sd > 0 ? 1 : 0][j] = o; break; }
}
ease(H[0], 0.5); ease(H[1], 0.5);
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j]);
  if (w <= T.w + 11.5) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || Math.min(...runs[j][2]) > (T.w + 10) * 10) runs.splice(j, 1);   // (none nearer than 10 m past the edge: the car is put back anyway)
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/isuna.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/isuna.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/isuna.js');
