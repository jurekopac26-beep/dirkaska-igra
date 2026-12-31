// Santo Antão: what still stops a car beside the road without an invisible fence (def.unfenced and def.rock in js/tracks/santoantao.js; Track.rock
// and Race._offRoad in js/core.js; the user's decision of 31. 12. 2026 for Isuna, then track by track; as tools/isuna-ovire.mjs). Only what is drawn on
// the barrier's line holds a car: the low basalt walls (js/data/ograje.js: every sample with no run of kind -1, from the world's own answer; after a
// change of the walls first node tools/trki/barkind.mjs santoantao --zapisi). The line opens outwards 1 in 1 for 3 m at a wall's ends, so that a car
// behind it slides along and does not jump. The houses and the viewpoint's terrace stand farther from the road than a car gets before it is put back:
// the tool checks that, too.
//   node tools/santoantao-ovire.mjs            writes the line rock: [...] in js/tracks/santoantao.js
//   node tools/santoantao-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/santoantao.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'santoantao')), S0 = T.startS, kind = [T.ogl, T.ogr];
if (!kind[0]) { console.error('js/data/ograje.js: no entry of santoantao for this many samples'); process.exit(2); }
const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
const runs = [];
for (const k of [0, 1]) {
  const R = new Float64Array(n).fill(INF);
  for (let j = 0; j < n; j++) if (kind[k][Math.min(T.N - 1, Math.round(j * STEP / T.ds))] >= 0) R[j] = bar(k, j * STEP);
  for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = R[j - d] + STEP; if (v < R[j] && v <= bar(k, j * STEP) + 3.5) R[j] = v; }
  // [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
  let cur = null;
  for (let j = 0; j < n; j++) if (R[j] < INF) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(R[j] * 10)); } else cur = null;
}
const near = (x, z, r) => { let m = INF; for (let i = 0; i < T.N; i++) m = Math.min(m, Math.hypot(x - T.px[i], z - T.pz[i])); return m - r - T.w; };
for (const [x, z, L, W] of T.def.bld) if (near(x, z, Math.hypot(Math.max(4, L), Math.max(3.5, W)) / 2) < T.unf[0]) { console.error('a house within reach of a car at', x, z); process.exit(2); }
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/santoantao.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/santoantao.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/santoantao.js');
