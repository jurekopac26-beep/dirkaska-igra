// Kotor, Črna gora: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/kotor.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none in reality, a car too far off the road
// is put back on it, as on Killar and Isuna). Only what is drawn holds a car, read from the world itself, built in Node (tests/lib/svet.js):
//   - the low stone parapets (world.barKind, js/data/ograje.js), on the barrier's line (bl / br);
//   - the walls and the banks between the legs of the hairpins and the houses: level rays across the road every 0.5 m at 0.6, 0.9 and 1.2 m above it
//     against the drawn meshes (a car's height: at least two of the three, at least 5 m long), never nearer than the barrier's line was;
//   - the ground where it rises steeply (the rule of tools/killar-skala.mjs: over 0.5 m above the road and 0.35 m more in the next metre, or over 1 m).
// Past the finish the left side keeps the barrier's line: the lower leg lies up to 22 m straight below it (only Killar has falls).
// The line opens outwards at the ends (a parapet 1 in 1 for 3.5 m, the rest 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/kotor-ovire.mjs            writes the line rock: [...] in js/tracks/kotor.js
//   node tools/kotor-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/kotor.js'), STEP = 2.5, FINE = 0.5, INF = 1e9, AFTER = -20;
const req = createRequire(import.meta.url), C = req('../tests/lib/core.js').loadCore(), { T, scene, out } = req('../tests/lib/svet.js').buildWorld(C, 'kotor'), S0 = T.startS, REACH = T.w + 11;
const n = Math.floor((T.len - 0.5) / STEP) + 1, lin = (A, s) => { const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); }, bar = (k, s) => lin(k ? T.br : T.bl, s);
// the drawn meshes' triangles beside the road, in cells of 4 m (the textured opaque ones: the walls, the banks, the houses; no animals, people, plants, nor the race day's things)
const cell = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4), near = new Set(), cells = new Map();
for (let i = 0; i < T.N; i++) for (let o = -20; o <= 20; o += 2) near.add(cell(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o));
scene.updateMatrixWorld(true);
scene.traverse((o) => {
  const g = o.isMesh && !o.isInstancedMesh && !o.name && o.geometry, m = g && [].concat(o.material)[0]; if (!g || !g.attributes.position || !m.map || m.transparent || m.alphaTest) return;
  const P = g.attributes.position, M = o.matrixWorld.elements, ix = g.index, N = ix ? ix.count : P.count;
  const at = (v) => { const x = P.getX(v), y = P.getY(v), z = P.getZ(v); return [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]]; };
  for (let t = 0; t + 2 < N; t += 3) {
    const [a, b, c] = [0, 1, 2].map(q => at(ix ? ix.getX(t + q) : t + q)), x0 = Math.min(a[0], b[0], c[0]), x1 = Math.max(a[0], b[0], c[0]), z0 = Math.min(a[2], b[2], c[2]), z1 = Math.max(a[2], b[2], c[2]);
    if (!(x1 - x0 < 60 && z1 - z0 < 60)) continue;
    const tri = [a, b.map((v, q) => v - a[q]), c.map((v, q) => v - a[q])];
    for (let i = Math.floor(x0 / 4); i <= Math.floor(x1 / 4); i++) for (let j = Math.floor(z0 / 4); j <= Math.floor(z1 / 4); j++) { const k = i + ',' + j; if (near.has(k)) { if (!cells.has(k)) cells.set(k, []); cells.get(k).push(tri); } }
  }
});
const ray = (x, y, z, dx, dz) => {   // the nearest drawn triangle along a level ray, metres (Möller and Trumbore)
  let best = INF; const done = new Set();
  for (let s = 0; s <= 12; s += 1) { const k = cell(x + dx * s, z + dz * s); if (done.has(k)) continue; done.add(k);
    for (const [a, u, w] of cells.get(k) || []) {
      const h0 = -dz * w[1], h1 = dz * w[0] - dx * w[2], h2 = dx * w[1], e = u[0] * h0 + u[1] * h1 + u[2] * h2; if (Math.abs(e) < 1e-9) continue;
      const s0 = x - a[0], s1 = y - a[1], s2 = z - a[2], b = (s0 * h0 + s1 * h1 + s2 * h2) / e; if (b < 0 || b > 1) continue;
      const q0 = s1 * u[2] - s2 * u[1], q1 = s2 * u[0] - s0 * u[2], q2 = s0 * u[1] - s1 * u[0], v = (dx * q0 + dz * q2) / e; if (v < 0 || b + v > 1) continue;
      const d = (w[0] * q0 + w[1] * q1 + w[2] * q2) / e; if (d > 0.01 && d < best) best = d; } }
  return best;
};
const table = () => [0, 1].map(() => new Float64Array(n).fill(INF)), R = table(), H = table(), per = STEP / FINE, half = Math.ceil(per / 2);
for (const k of [0, 1]) {
  const sd = k ? 1 : -1, D = new Float64Array(Math.floor((T.len - 0.5) / FINE) + 1).fill(INF);
  for (let j = 0; j < D.length; j++) { const s = j * FINE, nx = lin(T.nx, s) * sd, nz = lin(T.nz, s) * sd, o = T.w - 0.2, x = lin(T.px, s) + nx * o, y = lin(T.hy, s), z = lin(T.pz, s) + nz * o;
    const d = [0.6, 0.9, 1.2].map(h => ray(x, y + h, z, nx, nz) + o).filter(v => v <= REACH); if (d.length > 1) D[j] = Math.max(Math.min(...d), bar(k, s)); }
  for (let a = 0; a < D.length;) { let b = a; while (b < D.length && D[b] < INF) b++; if (b > a && b - a < 5 / FINE) D.fill(INF, a, b); a = b + 1; }
  for (let j = 0; j < n; j++) { const s = j * STEP, i = Math.round(s / T.ds), px = lin(T.px, s), pz = lin(T.pz, s), nx = lin(T.nx, s) * sd, nz = lin(T.nz, s) * sd, hy = lin(T.hy, s), gh = (o) => out.groundH(px + nx * o, pz + nz * o) - hy;
    if ([i - 1, i, i + 1].some(q => q >= 0 && q < T.N && Math.abs(q * T.ds - s) < STEP && out.barKind(q, sd) >= 0) || (!k && s - S0 > T.raceLen + AFTER)) R[k][j] = bar(k, s);
    for (let q = Math.max(0, j * per - half); q <= Math.min(D.length - 1, j * per + half); q++) H[k][j] = Math.min(H[k][j], D[q]);
    for (let o = bar(k, s) + 0.25; o <= REACH + 0.001 && o < H[k][j]; o += 0.25) { const h = gh(o); if (h >= 1 || (h >= 0.5 && gh(o + 1) - h >= 0.35)) { H[k][j] = o; break; } } }
}
const ease = (W, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!cap || v <= bar(cap - 1, j * STEP) + 3.5)) W[j] = v; } };
for (const k of [0, 1]) { ease(R[k], 1, k + 1); ease(H[k], 0.5); }
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j]);
  if (w <= REACH + 3) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2) runs.splice(j, 1);
for (const k of [0, 1]) { const f = (W) => { let m = 0; for (let j = 0; j < n; j++) { const d = j * STEP - S0; if (d >= 0 && d <= T.raceLen && W(j)) m += STEP; } return m; }, rail = (j) => R[k][j] < bar(k, j * STEP) + 0.01;
  console.log(k ? 'right' : 'left ', `parapet ${f(rail)} m, a wall, bank or house within 10 m of the asphalt ${f(j => !rail(j) && H[k][j] <= T.w + 10)} m, free ${f(j => !rail(j) && !(H[k][j] <= T.w + 10))} m of ${Math.round(T.raceLen)} m`); }
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/kotor.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/kotor.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log(`written js/tracks/kotor.js: ${runs.length} runs, ${line.length} characters`);
