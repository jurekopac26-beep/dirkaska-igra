// Cusco, Peru: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/cusco.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026 for Isuna and the roads like it: no invisible fence where there is none, a
// car too far off the road is put back on it, as on Killar). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br), those more than 10 m from the road's edge too: a fast
//     car would be through them before it is put back;
//   - the walls of the houses (def.bld, placed as js/world-gore.js places them: clear of the barrier's line by 1.5 m and of the side roads);
//   - the retaining walls by the junction (WALLS, js/world-cusco-realizem.js) and the walls of the fortress's ruins (RUINS, js/world-cusco-obcestje.js),
//     from 0.5 m past the barrier's line on, as they are drawn;
//   - the steel crowd fences of the race day at the start and the finish (js/world-cusco-dan.js fences: eight of 2.26 m, 0.6 m past the barrier's line).
// The line opens outwards at the ends (a rail 1 in 1, to 3.5 m past the barrier's line, a house 1 in 2), so that a car slides along it.
//   node tools/cusco-ovire.mjs            writes the line rock: [...] in js/tracks/cusco.js
//   node tools/cusco-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/cusco.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'cusco')), S0 = T.startS;
const n = Math.floor((T.len - 0.5) / STEP) + 1, at = (A, j) => { const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
const bar = (k, j) => at(k ? T.br : T.bl, j);
const ease = (W, g, k) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (k == null || v <= bar(k, j) + 3.5)) W[j] = v; } };
// the race day's crowd fences: [the first's middle (m), how many, metres past the barrier's line], on both sides, from the calls that draw them
const crowd = [...fs.readFileSync(path.join(ROOT, 'js/world-cusco-dan.js'), 'utf8').matchAll(/ fences\(s([01]) - (\d+), (\d+), 1, ([\d.]+)\)/g)].map(m => [(m[1] === '0' ? S0 : T.finishS) - m[2], +m[3], +m[4]]);
if (crowd.length !== 2) throw new Error('js/world-cusco-dan.js: the crowd fences at the start and the finish not found');
// the rails and the crowd fences
const R = [T.ogl, T.ogr].map((kind, k) => { const W = new Float64Array(n).fill(INF);
  for (let j = 0; j < n; j++) if (kind && kind[Math.min(T.N - 1, Math.round(j * STEP / T.ds))] === 0) W[j] = bar(k, j);
  for (const [a, m, o] of crowd) for (let j = 0; j < n; j++) if (j * STEP >= a - 1.13 && j * STEP <= a + (m - 1) * 2.26 + 1.13) W[j] = Math.min(W[j], bar(k, j) + o);
  ease(W, 1, k); return W; });
// the houses
const blds = [];
for (const [x, z, L, W, ang] of T.def.bld) {
  if (L < 2.5 || W < 2.5) continue;
  const c = Math.cos(ang), s = Math.sin(ang); let ok = true;
  for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const q = T.query(x + c * u - s * v, z + s * u + c * v, -1); if (Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) < 1.5 || q.k >= 0) ok = false; }
  if (ok) blds.push({ x, z, c, s, hl: L / 2 + 0.2, hw: W / 2 + 0.2 });
}
const inBld = (x, z) => blds.some(B => { const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
const H = [-1, 1].map((sd, k) => { const W = new Float64Array(n).fill(INF);
  for (let j = 0; j < n; j++) for (let o = bar(k, j); o <= T.w + 11.001; o += 0.25) if (inBld(at(T.px, j) + at(T.nx, j) * sd * o, at(T.pz, j) + at(T.nz, j) * sd * o)) { W[j] = o; break; }
  ease(W, 0.5); return W; });
// the stone walls: 0.5 m to either side of their lines
const lines = (f, name) => { const m = new RegExp(`const ${name} = (\\[[\\s\\S]*?\\] ?\\]);`).exec(fs.readFileSync(path.join(ROOT, 'js', f), 'utf8')); if (!m) throw new Error(`js/${f}: no ${name}`); return JSON.parse(m[1].replace(/\/\/.*$/gm, '')); };
const segs = [...lines('world-cusco-realizem.js', 'WALLS'), ...lines('world-cusco-obcestje.js', 'RUINS')].flatMap(L => { const o = []; for (let q = 0; q + 3 < L.length; q += 2) o.push(L.slice(q, q + 4)); return o; });
const onWall = (x, z) => segs.some(([a, b, c, d]) => { const l2 = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l2)); return Math.hypot(x - a - t * (c - a), z - b - t * (d - b)) <= 0.5; });
const Z = [-1, 1].map((sd, k) => { const W = new Float64Array(n).fill(INF);
  for (let j = 0; j < n; j++) for (let o = bar(k, j) + 0.5; o <= T.w + 11.001; o += 0.25) if (onWall(at(T.px, j) + at(T.nx, j) * sd * o, at(T.pz, j) + at(T.nz, j) * sd * o)) { W[j] = o; break; }
  if (process.argv.includes('--deli')) console.log(k ? 'right' : 'left ', 'stone walls:', [...W].map((w, j) => w < INF ? `${Math.round(j * STEP - S0)}:${w.toFixed(1)}` : '').filter(Boolean).join(' '), '| houses:', [...H[k]].map((w, j) => w < T.w + 11 ? `${Math.round(j * STEP - S0)}:${w.toFixed(1)}` : '').filter(Boolean).join(' '));
  ease(W, 0.5); return W; });
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j], Z[k][j]);
  if (w <= T.w + 15) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2) runs.splice(j, 1);
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/cusco.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/cusco.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/cusco.js');
