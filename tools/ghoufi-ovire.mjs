// Ghoufi, Algeria: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/ghoufi.js; Track.rock and
// Race._offRoad in js/core.js; 31. 12. 2026: no invisible fence, a car too far off the road is put back on it, as on Killar and Isuna). Only what
// is drawn holds a car: the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br). OpenStreetMap's one barrier by this
// road, the retaining wall way 1130863923 (left, at ~1230 m of the race), is behind one of them. The houses, the caves and the viewpoint's terrace
// are farther from the road than a car gets before it is put back.
// Every rail is in, the farthest too (its line up to 17 m from the road's middle, where a car is already on its way back: Race._offRoad leaves it
// 0.3 s, and its nose must not go through what is drawn).
// The line opens outwards at a rail's ends (1 in 1 for 3 m), so that a car behind it slides along and does not jump.
//   node tools/ghoufi-ovire.mjs            writes the line rock: [...] in js/tracks/ghoufi.js
//   node tools/ghoufi-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/ghoufi.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'ghoufi')), S0 = T.startS;
const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), kind = [T.ogl, T.ogr];
for (const k of [0, 1]) for (let j = 0; j < n; j++) { const s = j * STEP, i = Math.min(T.N - 1, Math.round(s / T.ds)); if (kind[k] && kind[k][i] === 0) R[k][j] = bar(k, s); }
for (const k of [0, 1]) for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = R[k][j - d] + STEP; if (v < R[k][j] && v <= bar(k, j * STEP) + 3.5) R[k][j] = v; }
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = R[k][j];
  if (w < INF) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/ghoufi.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/ghoufi.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/ghoufi.js');
