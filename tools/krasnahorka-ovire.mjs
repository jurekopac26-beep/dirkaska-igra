// Krásna Hôrka, Slovaška: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/krasnahorka.js;
// Track.rock and Race._offRoad in js/core.js; the user's decision of 31. 12. 2026 for Isuna, carried over: no invisible fence where the real road
// has none, a car too far off the road is put back on it, as on Killar). Only what is drawn holds a car (js/world-krasnahorka.js and
// js/world-krasnahorka-dan.js; the coordinates are read from there):
//   - the steel guard rail after the first hairpins (RAIL: OSM barrier=guard_rail, way 1214398625, 97 m, the only one along the road), none across
//     a side road's mouth;
//   - the two concrete parapets of the bridge over the brook (BRIDGE);
//   - the walls of old tyres at the hairpins and along the run-out past the finish (the race day, variant B);
//   - the building at 3150 m (STAVBA) and the wayside chapel under the castle (CHAPEL), 0.2 m out.
// The line opens outwards at the ends (a rail, a parapet and the tyres 1 in 1 for 3 m, a house 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/krasnahorka-ovire.mjs            writes the line rock: [...] in js/tracks/krasnahorka.js
//   node tools/krasnahorka-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/krasnahorka.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'krasnahorka')), S0 = T.startS;
const world = fs.readFileSync(path.join(ROOT, 'js/world-krasnahorka.js'), 'utf8');
const data = (name) => { const m = new RegExp('const ' + name + ' = (\\[[-\\d., [\\]]*\\])[;,]').exec(world); if (!m) throw new Error('js/world-krasnahorka.js: ' + name + ' is not where it was'); return JSON.parse(m[1]); };
const RAIL = data('RAIL'), BRIDGE = data('BRIDGE'), STAVBA = data('STAVBA'), CHAPEL = data('CHAPEL');
const n = Math.floor((T.len - 0.5) / STEP) + 1, at = (A, s) => { const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); }, bar = (k, s) => at(k ? T.br : T.bl, s);
const R = [0, 1].map(() => new Float64Array(n).fill(INF));
const run = (side, s0, s1, off) => { const k = side > 0 ? 1 : 0; for (let j = Math.ceil(s0 / STEP); j * STEP <= s1 && j < n; j++) { const i = Math.round(j * STEP / T.ds); if (j < 0 || (T.gap && T.gap[k] && T.gap[k][i])) continue; R[k][j] = Math.min(R[k][j], bar(k, j * STEP) + off); } };
// the rail and the parapets: the road's samples across from their points (as rail() in js/world-krasnahorka.js)
const across = (pts) => { const q = pts.map(([x, z]) => T.query(x, z, -1, {})); return [Math.min(...q.map(p => p.i)), Math.max(...q.map(p => p.i)), Math.sign(q[0].d)]; };
{ const [a, b, side] = across(RAIL); run(side, a * T.ds, b * T.ds, 0.1); }
{ const [a, b] = across(BRIDGE), m = Math.ceil(1 / T.ds); for (const side of [-1, 1]) run(side, (a - m) * T.ds, (b + m + 1) * T.ds, 0); }
// the tyres: 0.55 m past the barrier's line, 0.33 m thick each way. The stretches where the game draws them within reach (metres after the start line, all on
// the right), measured in the browser on 31. 12. 2026: js/world-krasnahorka-dan.js leaves out those that would stand in its excluded places, so they cannot
// be worked out here; the other tyres stand over 11 m from the road's edge. If that file's tyres are moved, measure them again
const TYRES = [[295, 326], [1763, 1780], [3418, 3452]];
for (const [a, b] of TYRES) run(1, S0 + a - 1.2, S0 + b + 1.2, 0.2);
const ease = (W, g, k) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (k == null || v <= bar(k, j * STEP) + 3.5)) W[j] = v; } };
ease(R[0], 1, 0); ease(R[1], 1, 1);
// the houses
const H = [0, 1].map(() => new Float64Array(n).fill(INF)), blds = [STAVBA, [CHAPEL[0], CHAPEL[1], 3.6, 3.2, -0.022]].map(([x, z, L, W, a]) => ({ x, z, c: Math.cos(a), s: Math.sin(a), hl: L / 2 + 0.2, hw: W / 2 + 0.2 }));
const inBld = (x, z) => blds.some(B => { const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
for (let j = 0; j < n; j++) for (const k of [0, 1]) { const s = j * STEP, sd = k ? 1 : -1;
  for (let o = bar(k, s); o <= T.w + 11.001; o += 0.25) if (inBld(at(T.px, s) + at(T.nx, s) * sd * o, at(T.pz, s) + at(T.nz, s) * sd * o)) { H[k][j] = o; break; } }
ease(H[0], 0.5); ease(H[1], 0.5);
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j]);
  if (w <= T.w + 11.5) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || Math.min(...runs[j][2]) > (T.w + 10) * 10) runs.splice(j, 1);   // (none nearer than 10 m past the edge: the car is put back anyway)
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/krasnahorka.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/krasnahorka.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/krasnahorka.js');
