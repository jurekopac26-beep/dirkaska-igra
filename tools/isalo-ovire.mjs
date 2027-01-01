// Isalo, Madagaskar: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/isalo.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where the road has none; a car too far off it is put back).
// Only the white walls with the catch fence at the start and the finish hold a car (js/world-isalo.js startArea): the real road has no rail, wall,
// cutting or bridge here, and the nearest drawn rock stands farther out than a car gets. A wall's end opens outwards 1 in 1 for 3 m, so that a car
// behind it slides along and does not jump.
//   node tools/isalo-ovire.mjs            writes the line rock: [...] in js/tracks/isalo.js (also after tools/isalo/build.py track)
//   node tools/isalo-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/isalo.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'isalo')), S0 = T.startS, dFin = T.finishS - S0;
// where the world draws the walls: up to A metres after the start line, from B before the finish line to E past it
const src0 = fs.readFileSync(path.join(ROOT, 'js/world-isalo.js'), 'utf8'), m = /const finA = dFin \+ (\d+), startArea = \(i\) => \{ const d = dS\(i \* ds\); return d < (\d+) \|\| \(d > dFin - (\d+) && d < finA\); \};/.exec(src0);
if (!m) throw new Error('js/world-isalo.js: the walls are not where they were');
const [E, A, B] = [+m[1], +m[2], +m[3]];
const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const L = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return L[i] + (L[i + 1] - L[i]) * (f - i); };
const runs = [];
for (const k of [0, 1]) {
  const W = new Float64Array(n).fill(INF);
  for (let j = 0; j < n; j++) { const d = j * STEP - S0; if (d < A || (d > dFin - B && d < dFin + E)) W[j] = bar(k, j * STEP); }
  for (const [a, b, q] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += q) { const v = W[j - q] + STEP; if (v < W[j] && v <= bar(k, j * STEP) + 3.5) W[j] = v; }
  let cur = null;
  for (let j = 0; j < n; j++) if (W[j] < INF) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(W[j] * 10)); } else cur = null;
}
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/isalo.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/isalo.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/isalo.js');
