// Koror, Palau: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/koror.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where the real road has none, a car too far off the road is
// put back on it, as on Killar and Isuna). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br): the bridge, the causeways, the short ones in the town;
//   - the walls of the houses, as the game's world places them (js/world-prelaz.js, js/world-koror.js, js/world-realizem15-koror.js: the world is
//     built here, ~15 s).
// The line opens outwards at the ends (a rail 1 in 1 for 3 m, a house 1 in 2, from 10 to 16 m past the edge 1 in 1), so that a car behind it slides along and does not jump. Where the
// ground behind a rail falls to the lagoon (the bridge and the causeways, WATER) it opens slower, 1 in 3.3, and on past the 10 m line: no car gets behind the rail there,
// over the water, or over the edge of the bridge (a fall over an edge is Killar's alone). The left end of the second causeway's rail, by level grass before a house, is the
// exception (LEVEL): the line runs straight on for one step and ends with the rail, and a car that comes behind it is put back at once (def.railDrops).
//   node tools/koror-ovire.mjs            writes the line rock: [...] in js/tracks/koror.js
//   node tools/koror-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/koror.js'), STEP = 2.5, INF = 1e9, FAR = 16;   // (FAR: how far past the edge a fast car gets before it is put back, 10 m and 0.3 s)
const WATER = [[225, 695], [790, 1245], [1375, 1530]];   // (metres after the start: the bridge and the two causeways, js/tracks/koror.js bridges and docs/proge/koror.md; the ground 4-13 m under the road there)
const FLARE = 0.3, SHORE = 45;   // (by the lagoon, up to 45 m past it: the line opens 1 in 3.3; at 1 in 1 a car at 13-35 m/s came in behind the rail's end, over the water, most often driven the wrong way)
// Where the rail's end stands by level ground with a house beyond it there is no such line (the user's decision of 31. 12. 2026 for the left side at 1245 m: no invisible
// fence, the car runs into the house, the house's wall holds it): the line runs on with the rail, straight, for one step and no further, and a car that gets behind the
// rail, over the lagoon, is put back at once (def.railDrops in js/tracks/koror.js). [side, from, to], metres after the start
const LEVEL = [[-1, 1232, 1290]];   // (the drawn ground there, 1236-1290 m: 0.3-0.5 m under the road up to 13-18 m from its middle; the house's front 17.8-18.4 m from it, 1250-1270 m)
const req = createRequire(import.meta.url), { loadCore } = req('../tests/lib/core.js'), { buildWorld } = req('../tests/lib/svet.js');
const C = loadCore(); let list = null;
const W = buildWorld(C, 'koror', { podatki: true, pred(ctx) {   // (the houses' list: what js/world-prelaz.js hands to World.stavbe.setup)
  let st; Object.defineProperty(ctx.World, 'stavbe', { configurable: true, get: () => st, set(v) { st = v; const f = v.setup; v.setup = function (o) { list = o.list; return f.apply(this, arguments); }; } }); } });
const T = W.T, S0 = T.startS, halls = W.ctx.World.api.PL_LOOK.koror.stavbe5;
if (!list || !list.length || !halls || !halls.length) throw new Error('the world has no houses');
const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
// the rails
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), kind = [T.ogl, T.ogr], water = (j) => { const m = j * STEP - S0; return WATER.some(w => m >= w[0] && m <= w[1]); };
for (const k of [0, 1]) for (let j = 0; j < n; j++) { const s = j * STEP; if (kind[k] && kind[k][Math.min(T.N - 1, Math.round(s / T.ds))] === 0) R[k][j] = bar(k, s); }
const shore = (j) => { const m = j * STEP - S0; return WATER.some(w => m >= w[0] - SHORE && m <= w[1] + SHORE); }, level = (j, sd) => { const m = j * STEP - S0; return LEVEL.some(l => l[0] === sd && m > l[1] && m < l[2]); };
const ease = (W, g, cap) => { const sd = cap > 1 ? 1 : -1; for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) {
  if (cap && level(j, sd)) { if (!level(j - d, sd)) W[j] = Math.min(W[j], W[j - d]); continue; }   // (straight on for one step, then nothing)
  const wet = cap && shore(j), v = W[j - d] + STEP * (wet ? FLARE : !cap && W[j - d] >= T.w + 10 ? 1 : g); if (v < W[j] && (!cap || wet || v <= bar(cap - 1, j * STEP) + 3.5)) W[j] = v; } };
ease(R[0], 1, 1); ease(R[1], 1, 2);
// the houses (those by the park under the bridge lie below the road: not in its way)
const H = [0, 1].map(() => new Float64Array(n).fill(INF)), blds = [];
const put = (x, z, L, Wd, ang, top) => { const q = T.query(x, z, -1); if (top !== undefined && top < T.hy[q.i] + 0.5) return; blds.push({ x, z, c: Math.cos(ang), s: Math.sin(ang), hl: L / 2 + 0.2, hw: Wd / 2 + 0.2 }); };
for (const b of list) put(b[0], b[1], b[2], b[3], b[4]);
for (const b of halls) put(b.x, b.z, b.L, b.W, b.ang, b.y1);
const inBld = (x, z) => blds.some(B => { const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
for (let j = 0; j < n; j++) {
  const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i);
  for (const sd of [-1, 1]) for (let o = T.w + 1; o <= T.w + FAR + 0.001; o += 0.25) if (inBld(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o)) { H[sd > 0 ? 1 : 0][j] = o; break; }
}
ease(H[0], 0.5); ease(H[1], 0.5);
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j]);
  if (w <= T.w + FAR) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2) runs.splice(j, 1);   // (the houses 10 m past the edge and further too, to FAR: a car went up to 4.5 m into them in the 0.3 s before it was put back)
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/koror.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/koror.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/koror.js');
