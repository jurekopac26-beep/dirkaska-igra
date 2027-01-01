// Medeu, Kazakhstan: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/medeu.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence, a car too far off the road is put back on it, as on Isuna
// and Killar). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the railing of the bridge over the Kishi Almaty (js/world-medeu.js mostovi, 0.4 m outside the barrier's line);
//   - the mapped guard rails and the walls beside the road behind the dam (js/world-medeu-resnica.js RAILS and BYROAD), 1.9 m past the barrier's
//     line: only the lengths drawn (WALLED: where another road or something else stands in the way the world leaves them out);
//     Beside the old road the rail stands between the two roads (RAIL_NEAR there): the line is its face, and the old road's mouth before it is open;
//   - the concrete parapet along the dam's downstream edge (js/world-medeu.js DAM_N), its road side: only the lengths drawn (PARAPET);
//   - the walls of the houses (def.bld, clear of the barrier's line by 1.5 m, as the world places them).
// The open pavilions (a roof on posts), parked cars, benches and trees hold nothing, as before. The line opens outwards at the ends (a rail or a wall
// 1 in 1 for 3.5 m, a house or the parapet 0.7 in 1), so that a car behind it slides along and does not jump.
//   node tools/medeu-ovire.mjs            writes the line rock: [...] in js/tracks/medeu.js
//   node tools/medeu-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/medeu.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'medeu')), S0 = T.startS, REACH = T.w + 10, FAR = REACH + 8;   // (a car is put back 0.3 s after its middle is past REACH: at 20 m/s sideways that is 6 m farther, and its nose 2 m more; what is drawn that far must hold it, K1770)
const world = fs.readFileSync(path.join(ROOT, 'js/world-medeu.js'), 'utf8');
const read = (re, what) => { const m = re.exec(world); if (!m) throw new Error(`js/world-medeu.js: ${what} is not where it was`); return JSON.parse(m[1]); };
const BRIDGES = read(/mostovi: (\[\[[\d, ]+\]\]),/, 'the bridge'), DAM = read(/const DAM_N = (\[[^\]]+\]);/, "the dam's edge");
const NEAR = JSON.parse(/const RAIL_NEAR = (\[\[.*\]\]);/.exec(fs.readFileSync(path.join(ROOT, 'js/world-medeu-resnica.js'), 'utf8'))[1]);
// [side, from, to] in metres after the start line, as measured in the world built (tests/lib/svet.js, 31. 12. 2026)
const WALLED = [[-1, 2074, 2086], [-1, 2136, 2176], [-1, 2188, 2232], [-1, 2392, 2416], [-1, 2948, 2976], [-1, 3074, 3084], [-1, 3104, 3332], [1, 3058, 3306]];
const PARAPET = [[2520, 2658], [2676, 2742], [2768, 2832]];
// the hotel by the start, which stands within the barrier's line on the map: where the world draws it, [x, z, length, width, angle]
const MOVED = [[-8.8, -40.4, 37.6, 23.3, 2.81]];
const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
const frame = (s) => { const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i); return [L(T.px), L(T.pz), L(T.nx), L(T.nz)]; };
const lines = () => [0, 1].map(() => new Float64Array(n).fill(INF));
const ease = (W, g, k, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (k == null || v <= bar(k, j * STEP) + cap)) W[j] = v; } };
// the rails, the railing and the walls beside the road
const R = lines(), B = lines(), kind = [T.ogl, T.ogr];
for (const k of [0, 1]) {
  for (let j = 0; j < n; j++) {
    const s = j * STEP, i = Math.min(T.N - 1, Math.round(s / T.ds)), m = s - S0;
    if (kind[k] && kind[k][i] === 0) R[k][j] = bar(k, s);
    else if (BRIDGES.some(([a, b]) => m >= a && m <= b)) R[k][j] = bar(k, s) + 0.4;
    else if (WALLED.some(([sd, a, b]) => (sd > 0 ? 1 : 0) === k && m >= a && m <= b)) B[k][j] = bar(k, s) + 1.9;
  }
  ease(R[k], 1, k, 3.5); ease(B[k], 1, k, 5.4);
  if (!k) { const [[a, o0], [b, o1]] = NEAR; let j0 = 0;   // (no easing backwards: the line would close the old road's mouth, where nothing stands)
    for (let j = 0; j < n; j++) { const m = j * STEP - S0; if (m >= a - 0.1 && m <= b + 0.5) { j0 = j0 || j; B[0][j] = Math.min(B[0][j], o0 + (o1 - o0) * Math.min(1, Math.max(0, (m - a) / (b - a))) - 0.1); } }
    B[0][j0 - 1] = INF; }
  for (let j = 0; j < n; j++) R[k][j] = Math.min(R[k][j], B[k][j]);
}
// the houses and the parapet
const H = lines(), blds = [];
for (const [x, z, L, W, ang] of T.def.bld.concat(MOVED)) {
  if (L < 2.5 || W < 2.5) continue;
  const c = Math.cos(ang), s = Math.sin(ang); let ok = true;
  for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const q = T.query(x + c * u - s * v, z + s * u + c * v, -1); if (q.i >= 0 && Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) < 1.5) ok = false; }
  if (ok) blds.push({ x, z, c, s, hl: L / 2 + 0.2, hw: W / 2 + 0.2, roof: roofs().some(o => Math.abs(o[0] - x) < 1.5 && Math.abs(o[1] - z) < 1.5) });
}
function roofs() { return [...world.matchAll(/\[(-?[\d.]+), (-?[\d.]+), 'roof'/g)].map(m => [+m[1], +m[2]]); }   // (OWN: the open pavilions)
const inBld = (x, z) => blds.some(B => { if (B.roof) return false; const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
for (let j = 0; j < n; j++) {
  const s = j * STEP, [px, pz, nx, nz] = frame(s), m = s - S0;
  for (const sd of [-1, 1]) for (let o = bar(sd > 0 ? 1 : 0, s); o <= FAR; o += 0.25) if (inBld(px + nx * sd * o, pz + nz * sd * o)) { H[sd > 0 ? 1 : 0][j] = o; break; }
  if (PARAPET.some(([a, b]) => m >= a && m <= b)) for (let e = 0; e + 3 < DAM.length; e += 2) {   // (where the road's normal to the right meets the edge; 0.25 m: half the parapet)
    const ax = DAM[e] - px, az = DAM[e + 1] - pz, dx = DAM[e + 2] - DAM[e], dz = DAM[e + 3] - DAM[e + 1], D = nx * dz - nz * dx; if (Math.abs(D) < 1e-6) continue;
    const o = (ax * dz - az * dx) / D, t = (ax * nz - az * nx) / D;
    if (t >= 0 && t <= 1 && o > bar(1, s) && o - 0.25 < H[1][j]) H[1][j] = o - 0.25;
  }
}
ease(H[0], 0.7); ease(H[1], 0.7);   // (0.5 stopped a car up to 16 m before a house, where nothing stands; at 1 a fast one got into the houses' ends: K1789)
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j]);
  if (w <= FAR) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2) runs.splice(j, 1);
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/medeu.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/medeu.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/medeu.js');
