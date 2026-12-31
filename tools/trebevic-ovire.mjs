// Trebević: what still stops a car beside the road without an invisible barrier (def.unfenced and def.rock in js/tracks/trebevic.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026 at 2.50 for Isuna: no invisible fence, a car too far off the road is put back on
// it, as on Killar; K1725). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0) and the barrier at the bob track's upper start house (def.walls), on the barrier's line (bl / br);
//   - the bobsleigh track's concrete trough and the timber footbridge at 1722-1746 m, where js/world-trebevic-obcestje.js draws them (its own
//     functions runs() and brvLine(), read from that file);
//   - the ruins and the two start houses (the outlines in the same file, the pieces clear of the barrier's line by 1.2 m);
//   - the walls of the houses (def.bld, placed as js/world-prelaz.js places them: clear of the barrier's line by 1.2 m, moved up to 3 m if need be).
// The line opens outwards 1 in 1 at the ends, so that a car behind it slides along and does not jump (a rail, a trough and the footbridge for at most 3.5 m).
//   node tools/trebevic-ovire.mjs            writes the line rock: [...] in js/tracks/trebevic.js
//   node tools/trebevic-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/trebevic.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'trebevic')), S0 = T.startS, REACH = T.w + 10;
// the roadside's own data and functions
const OB = fs.readFileSync(path.join(ROOT, 'js/world-trebevic-obcestje.js'), 'utf8').replace(/\r/g, '');
const cut = (re, what) => { const m = re.exec(OB); if (!m) throw new Error('js/world-trebevic-obcestje.js: ' + what + ' is not where it was'); return m[0]; };
const list = (n) => cut(new RegExp('^  const ' + n + ' = \\[[\\s\\S]*?\\];', 'm'), n), fun = (n) => cut(new RegExp('^  function ' + n + '\\([\\s\\S]*?^  }', 'm'), n);
const O = new Function('T', [...['BOB', 'RAVNO', 'HOUSES', 'RUINS', 'JOINTS'].map(list), cut(/^  const BRV = .*;/m, 'BRV'), cut(/^  const STEP = .*;/m, 'STEP'), fun('near'), cut(/^  const beside = .*;/m, 'beside'), fun('runs'), fun('brvLine'),
  'return { bob: [...runs(BOB), ...runs(RAVNO)], brv: brvLine(), brvW: BRV_W, HOUSES, RUINS };'].join('\n'))(T);

const n = Math.floor((T.len - 0.5) / STEP) + 1, lin = (A, s) => { const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); }, bar = (k, s) => lin(k ? T.br : T.bl, s);
const kind = [T.ogl, T.ogr], lines = () => [0, 1].map(() => new Float64Array(n).fill(INF));
const ease = (A, cap) => A.forEach((W, k) => { const W0 = W.slice(); let from = 0;
  for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { if (W0[j - d] < INF) from = W0[j - d]; const v = W[j - d] + STEP; if (v < W[j] && v <= from + cap) W[j] = v; } });
// (a house's line: 1 in 1 outwards like ease(), but rounded by r metres at its corners. With a sharp one the house's corner digs into the car's side between the
// two corners that are checked, and the car's middle comes over the line: it is then taken for a car behind the wall and nothing holds it, K1813)
const round = (A, r) => A.forEach((W, k) => { const W0 = W.slice(); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (W0[i] < INF) { const v = W0[i] + Math.hypot(r, (j - i) * STEP) - r; if (v < W[j]) W[j] = v; } });
const steel = (k, i) => !!kind[k] && kind[k][i] === 0;
// the rails and the barrier at the start house
const R = lines();
for (const k of [0, 1]) for (let j = 0; j < n; j++) {
  const s = j * STEP, i = Math.min(T.N - 1, Math.round(s / T.ds)), m = s - S0;
  if (steel(k, i) || (T.def.walls || []).some(w => (w[2] > 0 ? 1 : 0) === k && m >= w[0] && m <= w[1])) R[k][j] = bar(k, s);
}
// (a rail that ends between two steps: the step past its end stands out by what the rail lacks to it, so the line is still the rail's at its last post)
for (const k of [0, 1]) for (let i = 0; i < T.N; i++) if (steel(k, i)) for (const d of [-1, 1]) if (!steel(k, i + d)) { const j = (d > 0 ? Math.ceil : Math.floor)(i * T.ds / STEP); if (j >= 0 && j < n) R[k][j] = Math.min(R[k][j], bar(k, j * STEP) + Math.abs(j * STEP - i * T.ds)); }
ease(R, 3.5);
// the rail of another leg of the road, reached from behind (the first hairpin: the upper leg, left, down the slope to the lower leg's rail): where this
// leg has no rail of its own, the distance to that one, up to ACROSS (a fast car is through it before Race._offRoad puts it back). The same inside a
// tight bend, whose two rails meet in a corner: from the one leg the other leg's rail stands nearer than its own (K1778). Only the pieces that are
// drawn: where a bend is tighter than its verge is wide the rail's line loops over itself and the loop is not drawn (zanka in js/world-prelaz.js)
const loop = (k, i, x, z) => { const sd = k ? 1 : -1, B = k ? T.br : T.bl; for (let m = Math.max(0, i - 40); m <= Math.min(T.N - 1, i + 40); m++) { const dx = x - T.px[m], dz = z - T.pz[m], q = (dx * T.nx[m] + dz * T.nz[m]) * sd;
  if (q > 0 && q < B[m] - 0.35 && Math.abs(dx * T.tx[m] + dz * T.tz[m]) < T.ds * 0.6 && T.hy[m] - T.hy[i] > -1.5) return true; } return false; };
const ACROSS = REACH + 7, FAR = REACH + 15, X = lines(), RS = [0, 1].flatMap(k => { const sd = k ? 1 : -1, P = (i) => [T.px[i] + T.nx[i] * sd * (k ? T.br : T.bl)[i], T.pz[i] + T.nz[i] * sd * (k ? T.br : T.bl)[i]], o = [];
  for (let i = 0; i < T.N - 1; i++) if (steel(k, i) && steel(k, i + 1)) { const A = P(i), B = P(i + 1), at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    for (let t = 0; t < 8; t++) if (!loop(k, i, ...at((t + 0.5) / 8))) o.push([i * T.ds, ...at(t / 8), ...at((t + 1) / 8)]); } return o; });
for (const k of [0, 1]) for (let j = 0; j < n; j++) { const s = j * STEP, x = lin(T.px, s), z = lin(T.pz, s), dx = lin(T.nx, s) * (k ? 1 : -1), dz = lin(T.nz, s) * (k ? 1 : -1), top = Math.min(ACROSS, R[k][j] - 0.25);
  for (const [, ax, az, bx, bz] of RS) { if (Math.abs(ax - x) > ACROSS + 3 || Math.abs(az - z) > ACROSS + 3) continue; const ex = bx - ax, ez = bz - az, D = dx * ez - dz * ex; if (!D) continue;
    const w = ((ax - x) * ez - (az - z) * ex) / D, f = ((ax - x) * dz - (az - z) * dx) / D; if (w > 0 && w < top && f >= 0 && f <= 1) X[k][j] = Math.min(X[k][j], w); } }
// the first place outwards from the barrier's line that lies in(x, z), for every step and side
const scan = (A, hit, far = REACH + 1, sub = 1) => { for (let u = 0; u < (n - 1) * sub + 1; u++) { const s = u * STEP / sub, j = Math.floor(u / sub); for (const k of [0, 1]) for (let o = bar(k, s), sd = k ? 1 : -1; o <= far; o += 0.25)
  if (hit(lin(T.px, s) + lin(T.nx, s) * sd * o, lin(T.pz, s) + lin(T.nz, s) * sd * o)) { A[k][j] = Math.min(A[k][j], o); if (u % sub) A[k][j + 1] = Math.min(A[k][j + 1], o); break; } } };   // (sub: so many places a step, each for the steps on both its sides, so a corner between two steps counts)
const seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
// the trough and the footbridge
const B = lines(), LOW = [...O.bob.map(P => ({ P, w: (p) => p.w })), { P: O.brv, w: () => O.brvW / 2 }].flatMap(({ P, w }) => P.slice(1).map((p, i) => [P[i].x, P[i].z, p.x, p.z, w(p)]));
scan(B, (x, z) => LOW.some(q => Math.abs(q[0] - x) < 6 && Math.abs(q[1] - z) < 6 && seg(x, z, q[0], q[1], q[2], q[3]) <= q[4]), ACROSS);
ease(B, 3.5);
// the distance to the barrier's line (vrNear().dd, js/world-vrsic.js)
const clear = (x, z) => { let m = 1e9; for (let i = 0; i < T.N; i++) { const dx = x - T.px[i], dz = z - T.pz[i]; if (Math.abs(dx) > 40 || Math.abs(dz) > 40) continue;
  const l = dx * T.nx[i] + dz * T.nz[i], e = Math.max(0, Math.abs(dx * T.tx[i] + dz * T.tz[i]) - T.ds); m = Math.min(m, Math.max(0, Math.hypot(l, e) - (l > 0 ? T.br[i] : T.bl[i]))); } return m; };
const inside = (L, x, z) => { let c = false; for (let a = 0, b = L.length - 2; a < L.length; b = a, a += 2) if ((L[a + 1] > z) !== (L[b + 1] > z) && x < (L[b] - L[a]) * (z - L[a + 1]) / (L[b + 1] - L[a + 1]) + L[a]) c = !c; return c; };
// the houses
const vdor = (a, b) => { let m = 1e9; const dx = b.x - a.x, dz = b.z - a.z;
  for (const q of [a.ang, a.ang + Math.PI / 2, b.ang, b.ang + Math.PI / 2]) { const ux = Math.cos(q), uz = Math.sin(q), h = (o) => (Math.abs(ux * Math.cos(o.ang) + uz * Math.sin(o.ang)) * o.L + Math.abs(uz * Math.cos(o.ang) - ux * Math.sin(o.ang)) * o.W) / 2; m = Math.min(m, h(a) + h(b) - Math.abs(dx * ux + dz * uz)); } return Math.max(0, m); };
const free = (b, U) => { const c = Math.cos(b.ang), s = Math.sin(b.ang); return U.every(([u, v]) => clear(b.x + c * u * b.L / 2 - s * v * b.W / 2, b.z + s * u * b.L / 2 + c * v * b.W / 2) >= 1.2); };
const P5 = [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]], P9 = [-1, 0, 1].flatMap(u => [-1, 0, 1].map(v => [u, v])), blds = [], tight = [];
for (const [x, z, L, W, ang] of T.def.bld) { if (L < 2 || W < 2) continue; (free({ x, z, L, W, ang }, P5) ? blds : tight).push({ x, z, L: Math.min(L, 34), W: Math.min(W, 20), ang }); }
const TRY = []; for (const f of [1, 0.9, 0.8, 0.75]) for (let m = 0; m <= 3; m += 0.5) TRY.push([m + (1 - f) * 10, f, m]); TRY.sort((a, b) => a[0] - b[0]);
for (const b of tight) {
  let d = 1e9, i = -1; for (let k = 0; k < T.N; k++) { const e = Math.hypot(b.x - T.px[k], b.z - T.pz[k]); if (e < d) { d = e; i = k; } }
  const sd = (b.x - T.px[i]) * T.nx[i] + (b.z - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1, nx = T.nx[i] * sd, nz = T.nz[i] * sd, poL = Math.abs(nx * Math.cos(b.ang) + nz * Math.sin(b.ang)) > 0.7071, near = blds.filter(o => Math.hypot(o.x - b.x, o.z - b.z) < 45);
  for (const [, f, m] of TRY) { const g = (poL ? b.L : b.W) * (1 - f), q = { ...b, x: b.x + nx * (m + g / 2), z: b.z + nz * (m + g / 2) }; if (poL) q.L = b.L * f; else q.W = b.W * f;
    if (Math.min(q.L, q.W) < 2 || !free(q, P9) || near.some(o => vdor(q, o) > vdor(b, o) + 0.3)) continue; blds.push(q); break; }
}
const HU = [...O.HOUSES, ...O.RUINS], BD = blds.filter(b => { for (let i = 0; i < T.N; i += 4) if (Math.hypot(b.x - T.px[i], b.z - T.pz[i]) < 50) return true; return false; }).filter(b => !HU.some(H => inside(H, b.x, b.z))), H = lines();
const wall = (x, z) => HU.some(L => { for (let k = 0; k + 3 < L.length; k += 2) if (seg(x, z, L[k], L[k + 1], L[k + 2], L[k + 3]) < 0.3) return clear(x, z) > 1.2; return false; });
scan(H, (x, z) => BD.some(b => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ang), s = Math.sin(b.ang); return Math.abs(dx * c + dz * s) <= b.L / 2 + 0.2 && Math.abs(dz * c - dx * s) <= b.W / 2 + 0.2; }) || wall(x, z), FAR, 5);   // (a fast car steered at a house a few metres past REACH is in its rooms before Race._offRoad puts it back: K1778; up to FAR, K1813, K1821)
if (process.argv.includes('--list')) for (const [name, A] of [['rail', R], ['trough / footbridge', B], ['house', H], ['another leg\'s rail', X]]) for (const k of [0, 1]) for (let j = 0, a = -1; j <= n; j++) { const on = j < n && A[k][j] <= REACH; if (on && a < 0) a = j; if (!on && a >= 0) { console.log(name, k ? 'right' : 'left', (a * STEP - S0).toFixed(0), 'to', ((j - 1) * STEP - S0).toFixed(0), 'nearest', Math.min(...A[k].slice(a, j)).toFixed(1)); a = -1; } }
round(H, 1.5);
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [], rails = new Set();
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], B[k][j], H[k][j], X[k][j]);
  if (w <= REACH + 1.5 || (B[k][j] === w && w <= ACROSS || H[k][j] === w && w <= FAR) || (X[k][j] === w || R[k][j] === w) && w < INF) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); if (R[k][j] === w || X[k][j] === w || H[k][j] === w || B[k][j] === w) rails.add(cur); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || (Math.min(...runs[j][2]) > REACH * 10 && !rails.has(runs[j]))) runs.splice(j, 1);   // (what is drawn a few metres farther than 10 m past the edge holds the car too: its nose would be through it before it is put back)
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/trebevic.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/trebevic.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/trebevic.js');
