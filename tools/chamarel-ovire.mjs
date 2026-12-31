// Chamarel, Mavricij: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/chamarel.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none in reality, a car too far off the road
// is put back on it, as on Killar and Isuna). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the rock cuts, the retaining walls of the three hairpins and the houses of the village, measured in the running game: rays across the road every
//     0.5 m at 0.5, 0.8 and 1.1 m above it against the drawn meshes (js/world-chamarel.js, js/world-prelaz.js), the nearest within half a step.
// The line opens outwards at the ends (a rail 1 in 1 for 3 m, the rest 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/chamarel-ovire.mjs            writes the line rock: [...] in js/tracks/chamarel.js (the browser: Playwright's Chromium)
//   node tools/chamarel-ovire.mjs --check    only compares it (exit 1 if it differs)
//   node tools/chamarel-ovire.mjs --rails    without the browser: every sample of a drawn rail is held on the barrier's line or before it (tests/chamarel.test.js)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/chamarel.js'), STEP = 2.5, FINE = 0.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'chamarel')), S0 = T.startS, REACH = T.w + 18;   // (REACH: a car is put back 0.3 s after 10 m, by then up to 17 m beyond the asphalt)

if (process.argv.includes('--rails')) {
  let miss = 0, all = 0;
  for (const [A, B, k] of [[T.ogl, T.bl, 0], [T.ogr, T.br, 1]]) for (let i = 0; i < T.N; i++) if (A[i] === 0) { all++; const w = T.rock ? T.rock[k][i] : 0; if (!(w > 0 && w < B[i] + 0.4)) miss++; }
  console.log(all && !miss ? 'OK' : `FAIL js/tracks/chamarel.js: ${miss} of ${all} rail samples not held by the rock line`); process.exit(all && !miss ? 0 : 1);
}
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

const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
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
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j]);
  if (w <= REACH) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2) runs.splice(j, 1);
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/chamarel.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/chamarel.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/chamarel.js');
