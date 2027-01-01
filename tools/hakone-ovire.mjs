// Hakone, Japan: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/hakone.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026 at 2.50: no invisible fence where there is none in reality, a car too far off
// the road is put back on it, as on Killar). Only what is drawn holds a car:
//   - the rails, parapets and walls on the barrier's line (js/data/ograje.js, any kind) and both sides of the bridges;
//   - past that line whatever solid stands SPOD to ZGOR m above the road and at least 2.5 m along it: the foot of a steep bank, the houses, the
//     concrete walls, the platforms (measured on the drawn world, tests/lib/svet.js); not the plants, the shadows, the glass and the water.
// The line opens outwards at the ends (a rail 1 in 1 up to 3.5 m, the rest 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/hakone-ovire.mjs            writes the line rock: [...] in js/tracks/hakone.js
//   node tools/hakone-ovire.mjs --check    only compares it (exit 1 if it differs); KDO=1 before either: also which mesh holds the car where
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/hakone.js'), STEP = 2.5, INF = 1e9;
const REACH = 10, SPOD = 0.65, RAVNI = [SPOD, 1, 1.4], CELL = 16;   // m: def.unfenced's reach; the heights over the road at which the world is cut
const req = createRequire(import.meta.url), { loadCore } = req('../tests/lib/core.js'), { buildWorld } = req('../tests/lib/svet.js');
const C = loadCore(), say = console.log, warn = console.warn;
console.log = console.warn = () => {}; let W; try { W = buildWorld(C, 'hakone', { density: 1, tier: 2 }); } finally { console.log = say; console.warn = warn; }
const { T, scene, THREE } = W, N = T.N, n = Math.floor((T.len - 0.5) / STEP) + 2, FAR = T.w + REACH + 1.5;   // (a closed lap: the last point lies past the line)
const at = (A, s) => { const f = s / T.ds, i = Math.floor(f), a = A[i % N], b = A[(i + 1) % N]; return a + (b - a) * (f - i); }, bar = (k, s) => at(k ? T.br : T.bl, s);
// the rails, the parapets and the walls on the barrier's line
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), kind = [T.ogl, T.ogr], br = new Uint8Array(N);
for (const [a, b] of T.def.bridges) for (let s = a; s <= b; s += T.ds / 2) br[T.idx(T.startS + s)] = 1;
for (const k of [0, 1]) for (let j = 0; j < n; j++) { const i = Math.round(j * STEP / T.ds) % N; if (kind[k][i] >= 0 || br[i]) R[k][j] = bar(k, j * STEP); }
const ease = (V, g, k, cap) => { for (let r = 0; r < 2; r++) for (const d of [1, -1]) for (let q = 1; q <= n; q++) { const j = ((d * q) % n + n) % n, v = V[(j - d + n) % n] + STEP * g; if (v < V[j] && (!cap || v <= bar(k, j * STEP) + cap)) V[j] = v; } };
ease(R[0], 1, 0, 3.5); ease(R[1], 1, 1, 3.5);
// the drawn world past the line: every solid triangle cut at the heights RAVNI over the road
const grid = new Map(); for (let i = 0; i < N; i++) { const k = Math.floor(T.px[i] / CELL) * 100003 + Math.floor(T.pz[i] / CELL); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(i); }
const near = (x, z, r) => { let bi = -1, bd = r * r; const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), m = Math.ceil(r / CELL); for (let u = -m; u <= m; u++) for (let v = -m; v <= m; v++) { const a = grid.get((cx + u) * 100003 + cz + v); if (a) for (const i of a) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } } } return bi; };
const H = [0, 1].map(() => new Float64Array(n).fill(INF)), who = process.env.KDO ? [0, 1].map(() => new Array(n)) : null;
let mesh = null;
const mark = (x, z) => { const i = near(x, z, FAR); if (i < 0) return; const dx = x - T.px[i], dz = z - T.pz[i], d = dx * T.nx[i] + dz * T.nz[i], k = d > 0 ? 1 : 0, e = Math.abs(d), s = i * T.ds;
  if (e > FAR || e < bar(k, i * T.ds) - 0.3) return; const j = Math.round(s / STEP) % n; if (e < H[k][j]) { H[k][j] = e; if (who) who[k][j] = mesh; } };
const cut = (A, B, D, depth) => {
  const cx = (A.x + B.x + D.x) / 3, cz = (A.z + B.z + D.z) / 3, L = Math.max(A.distanceTo(B), B.distanceTo(D), D.distanceTo(A)), i = near(cx, cz, FAR + L); if (i < 0) return;
  if (L > 8 && depth < 7) { const p = A.clone().lerp(B, 0.5), q = B.clone().lerp(D, 0.5), r = D.clone().lerp(A, 0.5); cut(A, p, r, depth + 1); cut(p, B, q, depth + 1); cut(r, q, D, depth + 1); cut(p, q, r, depth + 1); return; }
  for (const o of RAVNI) { const y = T.hy[i] + o, P = []; for (const [a, b] of [[A, B], [B, D], [D, A]]) if ((a.y - y) * (b.y - y) < 0) P.push(a.clone().lerp(b, (y - a.y) / (b.y - a.y)));
    if (P.length === 2) { const l = Math.max(1, Math.ceil(P[0].distanceTo(P[1]) / 0.7)); for (let u = 0; u <= l; u++) mark(P[0].x + (P[1].x - P[0].x) * u / l, P[0].z + (P[1].z - P[0].z) * u / l); } } };
const soft = (m) => /^(rob|ao)/.test(m.name) || [].concat(m.material).every(q => !q || q.transparent || q.alphaTest > 0 || q.visible === false || q.depthWrite === false);
const seen = (m) => { for (let o = m; o; o = o.parent) if (o.visible === false) return false; return true; };
let id = 0;
scene.updateMatrixWorld(true);
scene.traverse(m => { if (!m.isMesh) return; id++; if (m.isInstancedMesh || !seen(m) || soft(m) || !m.geometry.attributes.position) return;
  const p = m.geometry.attributes.position, ix = m.geometry.index, c = ix ? ix.count : p.count, v = [0, 1, 2].map(() => new THREE.Vector3());
  mesh = id + ':' + m.name + '/' + (m.parent && m.parent.name) + '/' + c / 3 + '/' + ((m.material.color && m.material.color.getHexString && m.material.color.getHexString()) || '') + (m.material.vertexColors ? 'v' : '');
  for (let t = 0; t + 2 < c; t += 3) { for (let q = 0; q < 3; q++) v[q].fromBufferAttribute(p, ix ? ix.getX(t + q) : t + q).applyMatrix4(m.matrixWorld); if (near(v[0].x, v[0].z, 60) >= 0) cut(v[0], v[1], v[2], 0); } });
for (const k of [0, 1]) { const V = H[k].slice(); for (let j = 0; j < n; j++) if (V[(j + n - 1) % n] === INF && V[(j + 1) % n] === INF) H[k][j] = INF; }   // (a post, a lamp, a sign: nothing to slide along)
if (who) {   // KDO=1: which drawn mesh holds where
  const M = {}; for (const k of [0, 1]) for (let j = 0; j < n; j++) if (H[k][j] < Math.min(FAR, R[k][j])) { const e = M[who[k][j]] = M[who[k][j]] || { m: 0, d: 99, p: [] }; e.m += STEP; if (H[k][j] < e.d) e.d = +H[k][j].toFixed(1); if (e.p.length < 6) e.p.push((k ? 'R' : 'L') + Math.round(j * STEP)); }
  for (const [a, e] of Object.entries(M).sort((x, y) => y[1].m - x[1].m)) say(e.m, e.d, a, e.p.join(' ')); }
ease(H[0], 0.5, 0); ease(H[1], 0.5, 1);
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
const hill = (k, j) => !!T.hill && !!T.hill.on[k][Math.round(j * STEP / T.ds) % N];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = hill(k, j) ? INF : Math.min(R[k][j], Math.max(H[k][j], bar(k, j * STEP)));   // (on a hill, def.hillAt, its own soft limit holds the car, not a line)
  if (w <= FAR) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - T.startS).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || Math.min(...runs[j][2]) > (T.w + REACH) * 10) runs.splice(j, 1);   // (none nearer than the reach: the car is put back anyway)
for (const k of [0, 1]) { let r = 0, h = 0, p = 0; for (let j = 0; j < n; j++) { const f = j * STEP - T.startS, q = runs.some(u => (u[0] > 0) === !!k && f >= u[1] && f <= u[1] + (u[2].length - 1) * STEP); if (!q) p++; else if (R[k][j] <= bar(k, j * STEP) + 0.01) r++; else h++; }
  say(k ? 'right' : 'left ', 'rails and bridges', Math.round(r * STEP), 'm, banks, walls and houses', Math.round(h * STEP), 'm, open', Math.round(p * STEP), 'm'); }
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; say(ok ? 'OK' : 'FAIL js/tracks/hakone.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/hakone.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); say('written js/tracks/hakone.js', runs.length, 'runs', line.length, 'characters');
