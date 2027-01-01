// Chamarel, Mavricij: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/chamarel.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none in reality, a car too far off the road
// is put back on it, as on Killar and Isuna). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the crowd barriers in front of the spectators at CP4 (js/world-chamarel.js cpFence), where the road's normal meets them, every 2.5 m;
//   - the rock cuts, the retaining walls of the three hairpins and the houses of the village, measured in the running game: rays across the road every
//     0.5 m at 0.5, 0.8 and 1.1 m above it against the drawn meshes (js/world-chamarel.js, js/world-prelaz.js), the nearest within half a step;
//   - what is too small or too low for the rays, as rows of round posts (def.pillars [[x, z, radius], ...], Core's fixed round solids), where the world puts
//     it (built in Node, no browser): the parked cars, the plastic barriers across the side roads, the gantries' poles on their weights, the viewpoint's parapet,
//     the timing hut by the start, the stone plinth of the board past the finish.
// The line opens outwards at the ends (a rail 1 in 1 for 3 m, the rest 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/chamarel-ovire.mjs            writes the lines rock: [...] and pillars: [...] in js/tracks/chamarel.js (the browser: Playwright's Chromium)
//   node tools/chamarel-ovire.mjs --pillars  only the line pillars, without the browser (with --check: tests/chamarel.test.js; also that the crowd barriers at CP4
//                                            are held by the line rock and that the people there stand behind them)
//   node tools/chamarel-ovire.mjs --check    only compares it (exit 1 if it differs)
//   node tools/chamarel-ovire.mjs --rails    without the browser: every sample of a drawn rail is held on the barrier's line or before it (tests/chamarel.test.js)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/chamarel.js'), STEP = 2.5, FINE = 0.5, INF = 1e9;
const require = createRequire(import.meta.url), { loadCore } = require('../tests/lib/core.js'), CHECK = process.argv.includes('--check');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'chamarel')), S0 = T.startS, REACH = T.w + 18;   // (REACH: a car is put back 0.3 s after 10 m, by then up to 17 m beyond the asphalt)

const lin = (A, s) => { const f = s / T.ds, i = Math.max(0, Math.min(T.N - 2, Math.floor(f))); return A[i] + (A[i + 1] - A[i]) * (f - i); };
const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => lin(k ? T.br : T.bl, s);
const CP4 = [0, 1].map(() => new Float64Array(n).fill(INF));   // the crowd barriers at CP4, [left, right]: the distance from the road's middle every STEP

if (process.argv.includes('--rails')) {
  let miss = 0, all = 0;
  for (const [A, B, k] of [[T.ogl, T.bl, 0], [T.ogr, T.br, 1]]) for (let i = 0; i < T.N; i++) if (A[i] === 0) { all++; const w = T.rock ? T.rock[k][i] : 0; if (!(w > 0 && w < B[i] + 0.4)) miss++; }
  console.log(all && !miss ? 'OK' : `FAIL js/tracks/chamarel.js: ${miss} of ${all} rail samples not held by the rock line`); process.exit(all && !miss ? 0 : 1);
}

// writes one line of the track's file, or with --check only compares it
const put = (name, value) => {
  const line = `    ${name}: ${JSON.stringify(value)},`, re = new RegExp(`^    ${name}: \\[.*\\],$`, 'm'), src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
  if (CHECK) { const ok = !!old && old[0] === line; console.log(ok ? `OK ${name}` : `FAIL js/tracks/chamarel.js: the line ${name} differs`); if (!ok) process.exitCode = 1; return; }
  if (!old) { console.error(`js/tracks/chamarel.js: no line ${name}`); process.exit(2); }
  fs.writeFileSync(FILE, src.replace(re, () => line)); console.log(`written ${name}, js/tracks/chamarel.js`);
};

// the small things: what the world draws, as rows of circles along each one's middle
{
  const { buildWorld } = require('../tests/lib/svet.js'), things = [], warn = console.warn; console.warn = () => {};
  const row = (what, x, z, rot, L, r, step) => {   // L: the length between the two outermost circles
    const n = Math.max(1, Math.ceil(L / step)), P = []; for (let k = 0; k <= n; k++) { const u = L * (k / n - 0.5); P.push([x + Math.cos(rot) * u, z + Math.sin(rot) * u, r]); } things.push({ what, P }); };
  const W = buildWorld(C, 'chamarel', { density: 1, tier: 2, podatki: true, pred: (ctx) => {
    const A = ctx.World.api, car = A.parkedCar, box = A.box;
    A.parkedCar = function (g, x, y, z, rot, col, kind) {   // (its length and width by kind: parkedCar in js/world.js)
      { const k = kind != null ? kind : Math.floor(A.crH(x, z, 77) * 6) % 6, l = k === 1 ? 3.9 : k === 4 ? 4.6 : k === 5 ? 4.9 : 4.4, w = k >= 3 ? 1.9 : 1.8; row('parked car', x, z, rot, l - w, w / 2, 0.8); }
      return car.apply(this, arguments); };
    A.box = function (g, x, y, z, w, h, d, rot) { if (w === 1.9 && h === 0.55 && d === 0.48) row('plastic barrier', x, z, rot, w - d, d / 2, 0.5);
      if (w === 4 && d === 2.8) for (const v of [-0.7, 0.7]) row('timing hut (rows)', x - Math.sin(rot) * v, z + Math.cos(rot) * v, rot, 2.6, 0.7, 0.9);   // (js/world-prelaz.js, as the plinth: two rows, its corners filled)
      if (w === 1.5 && h === 0.65) row('board\'s plinth', x, z, rot + Math.PI / 2, d - w, w / 2, 0.9);
      return box.apply(this, arguments); }; } });
  console.warn = warn;
  for (const f of W.out.table.fr) for (const a of [f.aL, f.aR]) {   // the pole in its socket and the two concrete weights at its foot (cloth in js/world-table.js)
    const F = f.p.F, at = (o, l, r) => [F.x + F.nx * o + F.tx * l, F.z + F.nz * o + F.tz * l, r], b = a + Math.sign(a) * 0.04; things.push({ what: 'gantry pole', P: [at(a, 0, 0.15), at(b, -0.42, 0.24), at(b, 0.42, 0.24)] }); }
  // the parapet: the mesh of the houses' kind with a coping 11.6 x 0.66 m, the wall under it 11.4 x 0.5 m
  let walls = 0; const V = new W.THREE.Vector3();
  W.scene.traverse((o) => { const g = o.isMesh && o.geometry; if (!g || !g.attributes.hk || g.attributes.position.count > 100) return;
    const p = g.attributes.position, Q = []; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); Q.push([V.x, V.z]); }
    let far = null, end = null; for (const a of Q) for (const b of Q) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (!far || d > far[2]) far = [a, b, d]; if (Math.abs(d - 11.6) < 0.01) end = [a, b]; }
    if (!end || Math.abs(far[2] - Math.hypot(11.6, 0.66)) > 0.01) return;
    walls++; row('parapet', (far[0][0] + far[1][0]) / 2, (far[0][1] + far[1][1]) / 2, Math.atan2(end[1][1] - end[0][1], end[1][0] - end[0][0]), 10.9, 0.25, 0.4); });
  // the crowd barriers at CP4: each [ax, az, bx, bz]; a row's free end (shared with no other) goes on for a step, so that the line opens as the turned panels do
  const F = W.out.chamarel.cpFence || []; if (F.length < 20) { console.error('js/world-chamarel.js draws no crowd barriers at CP4: the tool has to follow'); process.exit(2); }
  for (const [ax, az, bx, bz] of F) { const g = F.some(f => f[0] === bx && f[1] === bz) ? 1 : 1 + STEP / Math.hypot(bx - ax, bz - az), ex = (bx - ax) * g, ez = (bz - az) * g;
    for (let j = 0; j < n; j++) for (const o of [-STEP / 4, 0, STEP / 4]) {   // (the nearest within a quarter of a step: where a row turns outwards the line cuts the corner by 0.4 m at most, not past the people behind it)
      const s = j * STEP + o, nx = lin(T.nx, s), nz = lin(T.nz, s), x = ax - lin(T.px, s), z = az - lin(T.pz, s), c = nx * ez - nz * ex, d = (x * ez - z * ex) / c, u = (x * nz - z * nx) / c;
      if (u >= 0 && u <= 1 && Math.abs(d) < REACH) { const k = d > 0 ? 1 : 0; CP4[k][j] = Math.min(CP4[k][j], Math.abs(d) - 0.05); } } }
  if (CHECK) {
    let loose = 0, front = 0, men = 0; const w = (k, s) => { const j = Math.floor(s / STEP), a = CP4[k][j], b = CP4[k][j + 1]; return Math.max(a, b) < INF ? a + (b - a) * (s / STEP - j) : 0; }, q = {};
    for (const k of [0, 1]) for (let i = 0; i < T.N; i++) { const a = w(k, i * T.ds); if (a && !(T.rock[k][i] > 0 && Math.abs(T.rock[k][i] - a) < 0.2)) loose++; }
    W.scene.traverse((o) => { if (!o.isInstancedMesh || o.name !== 'crowd') return; o.updateWorldMatrix(true, false); const e = o.instanceMatrix.array;
      for (let i = 0; i < o.count; i++) { V.set(e[i * 16 + 12], e[i * 16 + 13], e[i * 16 + 14]).applyMatrix4(o.matrixWorld); T.query(V.x, V.z, -1, q); const a = w(q.d > 0 ? 1 : 0, q.s); if (Math.abs(q.s - T.cpS[3]) < 24 && Math.abs(q.d) < 24) { men++; if (!(a && Math.abs(q.d) > a + 0.3)) front++; } } });
    const ok = !loose && men > 0 && !front; console.log(ok ? 'OK the crowd barriers at CP4' : `FAIL the crowd barriers at CP4: ${loose} samples not held by the line rock, ${front} of ${men} people not behind them`); if (!ok) process.exitCode = 1;
  }
  const count = {}, posts = [], q = {}; for (const t of things) {   // only what a car can reach: before the line of def.rock, not past where it is put back
    const free = t.P.some(([x, z, r]) => { T.query(x, z, -1, q); const d = Math.abs(q.d), w = T.rock ? T.rock[q.d > 0 ? 1 : 0][q.i] : 0; return d - r < REACH && !(w > 0 && d - r > w); });
    if (!free) continue;
    for (const [x, z, r] of t.P) for (let i = 0; i < T.N; i++) if (Math.hypot(x - T.px[i], z - T.pz[i]) < T.w + 1.5 + r) { console.error(`${t.what} at ${x.toFixed(1)}, ${z.toFixed(1)}: on the road`); process.exit(2); }
    count[t.what] = (count[t.what] || 0) + 1; for (const [x, z, r] of t.P) posts.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, r]); }
  console.log(Object.entries(count).map(([k, v]) => `${k} ${v}`).join(', ') + `: ${posts.length} posts`);
  if (walls !== 1 || count['timing hut (rows)'] !== 2 || !count['board\'s plinth'] || !count['parked car'] || !count['plastic barrier'] || !count['gantry pole']) { console.error('js/world-chamarel.js or js/world-prelaz.js draws them otherwise: the tool has to follow'); process.exit(2); }
  put('pillars', posts);
}
if (process.argv.includes('--pillars')) process.exit(process.exitCode || 0);

const { serve, launch, openGame } = await import('../tests/browser/lib.mjs');
const browser = await launch(), srv = await serve(ROOT);
let seen;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=chamarel&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  seen = await page.evaluate(([FINE, REACH]) => {   // [the cuts and walls, the houses], each [left, right]: the distance from the road's middle every FINE metres, 0 none
    const T = window.__game.race.track, V = new THREE.Vector3(), cells = new Map(), n = Math.floor((T.len - 0.5) / FINE) + 1;
    Render.world.seasonKey = 'mer';   // (the world gives a mesh only its triangles in the view: a new season's key brings the whole ones back, js/world-chamarel.js inView)
    Render.scene.updateMatrixWorld(true);
    Render.scene.traverse((o) => {
      const g = o.isMesh && !o.isInstancedMesh && o.geometry; if (!g || !g.attributes.position || !g.attributes.uv || !g.attributes.color || o.material.transparent || o.material.alphaTest) return;
      const kind = g.attributes.hk ? 1 : g.attributes.caL || Object.keys(g.attributes).every(k => ['position', 'normal', 'color', 'uv', 'aPr', 'aVz'].includes(k)) ? 0 : -1; if (kind < 0) return;
      const p = g.attributes.position, ix = g.index, m = ix ? ix.count : p.count, P = [];
      for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); P.push([V.x, V.y, V.z]); }
      for (let t = 0; t + 2 < m; t += 3) {
        const [a, b, c] = [0, 1, 2].map(q => P[ix ? ix.getX(t + q) : t + q]), u = b.map((v, q) => v - a[q]), w = c.map((v, q) => v - a[q]), N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...N);
        if (!(l > 1e-6) || Math.abs(N[1]) / l > 0.85) continue;   // (what lies flat stops nothing)
        const x0 = Math.min(a[0], b[0], c[0]), x1 = Math.max(a[0], b[0], c[0]), z0 = Math.min(a[2], b[2], c[2]), z1 = Math.max(a[2], b[2], c[2]); if (x1 - x0 > 60 || z1 - z0 > 60) continue;
        for (let i = Math.floor(x0 / 4); i <= Math.floor(x1 / 4); i++) for (let j = Math.floor(z0 / 4); j <= Math.floor(z1 / 4); j++) { const k = i + ',' + j; if (!cells.has(k)) cells.set(k, []); cells.get(k).push([a, u, w, kind]); }
      }
    });
    const ray = (x, y, z, dx, dz, kind) => {   // the nearest triangle of that kind along a level ray, metres (Möller and Trumbore)
      let best = 1e9; const done = new Set();
      for (let s = 0; s <= REACH; s += 1) { const k = Math.floor((x + dx * s) / 4) + ',' + Math.floor((z + dz * s) / 4); if (done.has(k)) continue; done.add(k);
        for (const [a, u, w, q] of cells.get(k) || []) { if (q !== kind) continue;
          const h0 = -dz * w[1], h1 = dz * w[0] - dx * w[2], h2 = dx * w[1], e = u[0] * h0 + u[1] * h1 + u[2] * h2; if (Math.abs(e) < 1e-9) continue;
          const s0 = x - a[0], s1 = y - a[1], s2 = z - a[2], b = (s0 * h0 + s1 * h1 + s2 * h2) / e; if (b < 0 || b > 1) continue;
          const q0 = s1 * u[2] - s2 * u[1], q1 = s2 * u[0] - s0 * u[2], q2 = s0 * u[1] - s1 * u[0], v = (dx * q0 + dz * q2) / e; if (v < 0 || b + v > 1) continue;
          const d = (w[0] * q0 + w[1] * q1 + w[2] * q2) / e; if (d > 0.01 && d < best) best = d; } }
      return best;
    };
    return [0, 1].map(kind => [-1, 1].map(sd => Array.from({ length: n }, (_, j) => {
      const f = j * FINE / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), nx = L(T.nx) * sd, nz = L(T.nz) * sd, o = T.w - 0.2;
      const D = [0.5, 0.8, 1.1].map(h => ray(L(T.px) + nx * o, L(T.hy) + h, L(T.pz) + nz * o, nx, nz, kind) + o).filter(d => d <= REACH + 1);
      return D.length > 1 ? Math.round(Math.min(...D) * 100) / 100 : 0;   // (a car's height of it, not a stone)
    })));
  }, [FINE, REACH]);
} finally { await browser.close(); await srv.close(); }

// the rails
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), kind = [T.ogl, T.ogr];
for (const k of [0, 1]) for (let j = 0; j < n; j++) { const s = j * STEP, i = Math.floor(s / T.ds); if ([i - 1, i, i + 1, i + 2].some(q => Math.abs(q * T.ds - s) < STEP && kind[k][q] === 0)) R[k][j] = bar(k, s); }   // (a step past both ends: the last post too)
const ease = (W, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!cap || v <= bar(cap - 1, j * STEP) + 3.5)) W[j] = v; } };
ease(R[0], 1, 1); ease(R[1], 1, 2);
// the cuts and the walls (at least 5 m long: not a single post or stone), the houses
const H = [0, 1].map(() => new Float64Array(n).fill(INF)), per = STEP / FINE, half = Math.ceil(per / 2);
seen.forEach((S, what) => S.forEach((D, k) => {
  if (!what) for (let a = 0; a < D.length;) { let b = a; while (b < D.length && D[b]) b++; if (b > a && b - a < 5 / FINE) D.fill(0, a, b); a = b + 1; }
  for (let j = 0; j < n; j++) for (let q = Math.max(0, j * per - half); q <= Math.min(D.length - 1, j * per + half); q++) if (D[q]) H[k][j] = Math.min(H[k][j], D[q]);
}));
ease(H[0], 0.5); ease(H[1], 0.5);
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j], CP4[k][j]);
  if (w <= REACH) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2) runs.splice(j, 1);
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
put('rock', runs);
