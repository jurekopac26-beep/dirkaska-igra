// Ella, Šrilanka: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/ella.js; Track.rock and
// Race._offRoad in js/core.js; as Isuna, tools/isuna-ovire.mjs: no invisible fence, a car too far off the road is put back on it). Only what the
// world draws holds a car, read from the world itself, built in Node (tests/lib/svet.js):
//   - the low parapets, the bridges' too (js/world-ella.js), where their blocks stand (none across a lane's mouth), on the barrier's line (bl / br);
//   - the two bridges from end to end;
//   - the ground where it rises steeply (the cut banks, the hillside; the rule of tools/killar-skala.mjs: over 0.5 m above the road and 0.35 m more
//     in the next metre, or over 1 m above it) and the walls of the houses.
// Where the ground falls away without a parapet nothing holds a car (nor does it fall: it is put back). The line opens outwards at the ends (a parapet
// 1 in 1 for 3 m, the ground and a house 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/ella-ovire.mjs            writes the line rock: [...] in js/tracks/ella.js
//   node tools/ella-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/ella.js'), STEP = 2.5, INF = 1e9;
const req = createRequire(import.meta.url), C = req('../tests/lib/core.js').loadCore(), { T, scene, out } = req('../tests/lib/svet.js').buildWorld(C, 'ella'), S0 = T.startS;
const n = Math.floor((T.len - 0.5) / STEP) + 1, lin = (A, s) => { const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); }, bar = (k, s) => lin(k ? T.br : T.bl, s);
// the parapets: a block stands from sample i to i + 1 where the world drew its face's top edge at both (0.15 m past the barrier's line, 0.2-0.75 m over the road)
const key = (x, z) => Math.round(x * 100) + ',' + Math.round(z * 100), at = new Map(), top = [0, 1].map(() => new Uint8Array(T.N));
for (const k of [0, 1]) for (let i = 0; i < T.N; i++) { const o = (k ? 1 : -1) * ((k ? T.br : T.bl)[i] + 0.15), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
  for (const dx of [-0.01, 0, 0.01]) for (const dz of [-0.01, 0, 0.01]) { const q = key(x + dx, z + dz); if (!at.has(q)) at.set(q, []); at.get(q).push([k, i]); } }
scene.updateMatrixWorld(true);
scene.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.position || o.isInstancedMesh) return; const P = o.geometry.attributes.position.array, M = o.matrixWorld.elements;
  for (let v = 0; v < P.length; v += 3) { const x = P[v] + M[12], z = P[v + 2] + M[14], L = at.get(key(x, z)); if (L) for (const [k, i] of L) { const h = P[v + 1] + M[13] - T.hy[i]; if ([0.2, 0.55, 0.75].some(t => Math.abs(h - t) < 0.01)) top[k][i] = 1; } } });
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), H = [0, 1].map(() => new Float64Array(n).fill(INF));
for (const k of [0, 1]) for (let j = 0; j < n; j++) { const i = Math.min(T.N - 2, Math.floor(j * STEP / T.ds)); if (top[k][i] && top[k][i + 1] && out.barKind(i, k ? 1 : -1) === 1) R[k][j] = bar(k, j * STEP); }
// the bridges, both sides, from end to end (their parapets; a few metres at their ends have no block drawn)
const onBridge = (s) => (T.def.bridges || []).some(([a, b]) => s - S0 > a - STEP - T.ds && s - S0 < b + STEP + T.ds);
for (const k of [0, 1]) for (let j = 0; j < n; j++) if (onBridge(j * STEP)) R[k][j] = bar(k, j * STEP);
const ease = (W, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!cap || v <= bar(cap - 1, j * STEP) + 3.5)) W[j] = v; } };
// the houses (def.bld as js/world-ella.js places them: 3.5 x 3 m at least, clear of the barrier's line by 2.2 m)
const blds = [];
for (const [x, z, L, W0, ang] of T.def.bld) {
  const W = Math.min(W0, 16); if (L < 3.5 || W < 3) continue;
  for (const [o, Lp] of L > 32 ? [[-L / 4, L / 2 - 1.5], [L / 4, L / 2 - 1.5]] : [[0, L]]) { const c = Math.cos(ang), s = Math.sin(ang), cx = x + c * o, cz = z + s * o; let ok = true;
    for (const [u, v] of [[0, 0], [-Lp / 2, -W / 2], [Lp / 2, -W / 2], [Lp / 2, W / 2], [-Lp / 2, W / 2]]) { const q = T.query(cx + c * u - s * v, cz + s * u + c * v, -1); if (Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) < 2.2) ok = false; }
    if (ok) blds.push({ x: cx, z: cz, c, s, hl: Lp / 2 + 0.2, hw: W / 2 + 0.2 }); }
}
const inBld = (x, z) => blds.some(B => { const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
for (let j = 0; j < n; j++) { const s = j * STEP, px = lin(T.px, s), pz = lin(T.pz, s), nx = lin(T.nx, s), nz = lin(T.nz, s), hy = lin(T.hy, s);
  for (const k of [0, 1]) { const sd = k ? 1 : -1, gh = (o) => out.groundH(px + nx * sd * o, pz + nz * sd * o) - hy;
    for (let o = bar(k, s) + 0.5; o <= T.w + 11.001; o += 0.25) { const h = gh(o); if (h >= 1 || (h >= 0.5 && gh(o + 1) - h >= 0.35) || inBld(px + nx * sd * o, pz + nz * sd * o)) { H[k][j] = o; break; } } } }
for (const k of [0, 1]) { ease(R[k], 1, k + 1); ease(H[k], 0.5); }
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j]);
  if (w <= T.w + 11.5) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || Math.min(...runs[j][2]) > (T.w + 10) * 10) runs.splice(j, 1);   // (none nearer than 10 m past the edge: the car is put back anyway)
for (const k of [0, 1]) { const f = (W) => { let m = 0; for (let j = 0; j < n; j++) { const d = j * STEP - S0; if (d >= 0 && d <= T.raceLen && W(j)) m += STEP; } return m; };
  console.log(k ? 'right' : 'left ', `parapet ${f(j => R[k][j] < bar(k, j * STEP) + 0.01)} m, bank or house nearer than 10 m past the edge ${f(j => R[k][j] > 1e8 && H[k][j] <= T.w + 10)} m, free ${f(j => R[k][j] > 1e8 && H[k][j] > T.w + 10)} m of ${Math.round(T.raceLen)} m`); }
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/ella.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/ella.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log(`written js/tracks/ella.js: ${runs.length} runs, ${line.length} characters`);
