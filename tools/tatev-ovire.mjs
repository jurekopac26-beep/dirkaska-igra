// Tatev, Armenia: what still stops a car beside the road without a barrier, and where the ground beside it falls away (def.unfenced, def.rock and
// def.rob in js/tracks/tatev.js; Track.rock, Track.rob and Race._offRoad in js/core.js): no invisible fence, a car too far off the road is put back
// on it. Measured on the world as it is drawn (the game in the browser, rays against its fixed meshes, every sample of the road, both sides).
//   rock: the low stone walls (js/data/ograje.js, kind 1) on the barrier's line; the posts across the side roads (world.stebricki); what stands
//         or rises 0.9 m above the road within 10 m of its edge (a cut, a wall of the road above, a house, an arch's pillar), never nearer than
//         the barrier's line. The ends open outwards (a wall, the posts, a pillar 1 in 1 for 3 m, the ground 1 in 2): a car slides along them.
//   rob:  the first place past the barrier's line where the ground drawn is 1.5 m or more under the road, within 10 m of its edge
//   node tools/tatev-ovire.mjs            writes the lines rock: [...] and rob: [...] in js/tracks/tatev.js (~30 s)
//   node tools/tatev-ovire.mjs --check    only compares them (exit 1 if they differ)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/tatev.js'), STEP = 2.5, INF = 1e9;
const browser = await launch(), srv = await serve(ROOT); let G;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=tatev&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  G = await page.evaluate(() => {
    const T = window.__game.race.track, W = Render.world, CELL = 8, key = (a, b) => (a + 4000) * 10000 + b + 4000, near = new Set(), bins = new Map(), tri = [], v = new THREE.Vector3();
    W.root.updateMatrixWorld(true);
    for (let i = 0; i < T.N; i++) for (let o = -24; o <= 24; o += 6) near.add(key(Math.floor((T.px[i] + T.nx[i] * o) / CELL), Math.floor((T.pz[i] + T.nz[i] * o) / CELL)));
    W.root.traverse(m => {   // the fixed, solid triangles near the road, by cells of 8 m
      if (!m.isMesh || m.isInstancedMesh || !m.geometry.attributes.position) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; if (mt.alphaTest > 0 || mt.transparent) return;
      const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count;
      for (let t = 0; t < n; t += 3) { const p = []; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(P, I ? I.getX(t + k) : t + k).applyMatrix4(m.matrixWorld); p.push(v.clone()); }
        const c = (f, q) => Math.floor(f(p[0][q], p[1][q], p[2][q]) / CELL), x0 = c(Math.min, 'x'), x1 = c(Math.max, 'x'), z0 = c(Math.min, 'z'), z1 = c(Math.max, 'z'); if (x1 - x0 > 60 || z1 - z0 > 60) continue;
        let id = -1; for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const q = key(a, b); if (!near.has(q)) continue; if (id < 0) { id = tri.length; tri.push(p); } const L = bins.get(q); if (L) L.push(id); else bins.set(q, [id]); } } });
    const ray = new THREE.Ray(), H = new THREE.Vector3(), cast = (x, y, z, dx, dy, dz, max) => { const S = new Set(), n = Math.ceil(max / 3); let best = Infinity;
      for (let k = 0; k <= n; k++) for (const t of bins.get(key(Math.floor((x + dx * max * k / n) / CELL), Math.floor((z + dz * max * k / n) / CELL))) || []) S.add(t);
      ray.origin.set(x, y, z); ray.direction.set(dx, dy, dz); for (const t of S) if (ray.intersectTriangle(tri[t][0], tri[t][1], tri[t][2], false, H)) best = Math.min(best, H.distanceTo(ray.origin)); return best <= max ? best : -1; };
    const S = [-1, 1].map(sd => { const bar = [], hit = [], edge = [];
      for (let i = 0; i < T.N; i++) { const b = sd > 0 ? T.br[i] : T.bl[i], x = T.px[i], z = T.pz[i], nx = T.nx[i] * sd, nz = T.nz[i] * sd, y = T.hy[i], o0 = T.w + 0.3, d = cast(x + nx * o0, y + 0.9, z + nz * o0, nx, 0, nz, 10.7);
        let e = 0; for (let o = b; o <= T.w + 10; o += 0.25) { const g = cast(x + nx * o, y + 1.3, z + nz * o, 0, -1, 0, 60); if (g < 0 || g > 2.8) { e = o; break; } }
        bar.push(b); hit.push(d < 0 ? 0 : o0 + d); edge.push(e); }
      return { bar, hit, edge, kind: Array.from((sd > 0 ? T.ogr : T.ogl) || []) }; });
    const st = [], B = W.stebricki || []; for (let k = 0; k + 2 < B.length; k += 4) { const q = T.query(B[k], B[k + 2], -1); st.push([q.s, q.d]); }
    return { S, st, N: T.N, ds: T.ds, S0: T.startS, w: T.w, len: T.len };
  });
} finally { await browser.close(); srv.close(); }

const { S, st, N, ds, S0, w } = G, n = Math.floor((G.len - 0.5) / STEP) + 1, at = (A, j) => { const f = j * STEP / ds, i = Math.min(N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
const near = (j, f) => { const a = Math.max(0, Math.floor((j - 0.5) * STEP / ds)), b = Math.min(N - 1, Math.ceil((j + 0.5) * STEP / ds)); let m = INF; for (let i = a; i <= b; i++) m = Math.min(m, f(i)); return m; };
const ease = (W, g, bar, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = Math.max(at(bar, j), W[j - d] + STEP * g); if (v < W[j] && (!cap || v <= at(bar, j) + 3.5)) W[j] = v; } };
const rock = [], rob = [];
const runs = (out, sd, W, max) => { let cur = null; for (let j = 0; j < n; j++) if (W[j] <= max) { if (!cur) out.push(cur = [sd, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(W[j] * 10)); } else cur = null; };
S.forEach(({ bar, hit, edge, kind }, k) => {
  const sd = k ? 1 : -1, F = new Float64Array(n).fill(INF), H = new Float64Array(n).fill(INF), E = new Float64Array(n).fill(INF);
  if (kind.length !== N) throw new Error('js/data/ograje.js: no line for tatev, or a stale one');
  // the ground's runs of samples (longer than 6 m) and the narrow things (an arch's pillar) apart
  const wide = new Uint8Array(N); for (let i = 0; i < N;) { if (!hit[i]) { i++; continue; } let e = i; while (e < N && hit[e]) e++; if ((e - i) * ds > 6) wide.fill(1, i, e); i = e; }
  for (let j = 0; j < n; j++) {
    if (near(j, i => kind[i] === 1 ? 0 : 1) === 0) F[j] = at(bar, j);
    F[j] = Math.min(F[j], near(j, i => hit[i] && !wide[i] && kind[i] !== 1 ? Math.max(hit[i], bar[i]) : INF));
    const out = -near(j, i => -bar[i]);   // (never nearer than the barrier's line was, where it moves out quickly either)
    H[j] = Math.max(out, near(j, i => hit[i] && wide[i] ? hit[i] : INF));
    E[j] = Math.max(out, near(j, i => edge[i] || INF));
  }
  for (const [s, d] of st) if (d * sd > 0) for (let j = Math.max(0, Math.floor(s / STEP)); j <= Math.min(n - 1, Math.ceil(s / STEP)); j++) F[j] = Math.min(F[j], Math.max(d * sd, at(bar, j)));
  ease(F, 1, bar, 1); ease(H, 0.5, bar);
  runs(rock, sd, F.map((v, j) => Math.min(v, H[j])), w + 11.5); runs(rob, sd, E, w + 10);
});
for (let j = rock.length - 1; j >= 0; j--) if (rock[j][2].length < 2 || Math.min(...rock[j][2]) > (w + 10) * 10) rock.splice(j, 1);   // (none nearer than 10 m past the edge: the car is put back anyway)
for (const [t, L] of [['rock', rock], ['rob', rob]]) for (const r of L) console.log(t, r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const src = fs.readFileSync(FILE, 'utf8'); let neu = src;
for (const [t, L] of [['rock', rock], ['rob', rob]]) { const re = new RegExp(`^    ${t}: \\[.*\\],$`, 'm'); if (!re.test(neu)) { console.error(`js/tracks/tatev.js: no ${t} line`); process.exit(2); } neu = neu.replace(re, () => `    ${t}: ${JSON.stringify(L)},`); }
if (process.argv.includes('--check')) { console.log(neu === src ? 'OK' : 'FAIL js/tracks/tatev.js: the rock or the rob line differs'); process.exit(neu === src ? 0 : 1); }
fs.writeFileSync(FILE, neu); console.log('written js/tracks/tatev.js');
