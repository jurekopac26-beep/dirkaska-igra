// Kanaba, Uganda: what still stops a car beside the road without an invisible fence (def.unfenced and def.rock in js/tracks/kanaba.js; Track.rock
// and Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none in reality, a car too far off the
// road is put back on it, as in Isuna: tools/isuna-ovire.mjs). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br), all of them, however far from the road, and
//     from the other leg under the hairpin the upper leg's rail too;
//   - the faces of the cuts (js/world-kanaba-obcestje.js cutPlan: bare earth 0.8-2.2 m high), where a face reaches 0.7 m over the road;
//   - the walls of the houses, the kiosks of the village and the railing at the far edge of the viewpoint.
// The faces, the houses, the kiosks and the viewpoint exist only in the drawn world: --zmeri reads them from the game into
// tools/kanaba-ovire.json; the other two ways need no browser.
// The line opens outwards at the ends (a rail 1 in 1 for 3 m, the others 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/kanaba-ovire.mjs            writes the line rock: [...] in js/tracks/kanaba.js
//   node tools/kanaba-ovire.mjs --check    only compares it (exit 1 if it differs)
//   node tools/kanaba-ovire.mjs --zmeri    first reads the drawn world again (after a change of the terrain, the cuts, the houses or the kiosks)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/kanaba.js'), DATA = path.join(ROOT, 'tools/kanaba-ovire.json'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'kanaba')), S0 = T.startS;
const n = Math.floor((T.len - 0.5) / STEP) + 1;

if (process.argv.includes('--zmeri')) {
  const { serve, launch, openGame, startTrack } = await import('../tests/browser/lib.mjs');
  const srv = await serve(), b = await launch();
  try {
    const { page } = await openGame(b, srv.base + '/index.html', { quality: 'high', camera: 'chase' });
    const r = await (async () => {
      await page.evaluate(() => {   // (the houses before the pass takes its own out of the shared list, the kiosks (3.6 m of room) and the viewpoint (6 m) as they are placed)
        const L = World.api.PL_LOOK.kanaba, was = L.pre; window.__ov = null;
        L.pre = function (o) { const V = window.__ov = { hise: (o.blds || []).map(q => [q.x, q.z, q.L, q.W, +q.ang.toFixed(3)]), kioski: [], razgled: [] }, ex = o.exclPush;
          return was.call(this, Object.assign({}, o, { exclPush: (x, z, r) => { if (r === 3.6) V.kioski.push([x, z]); if (r === 6) V.razgled.push([x, z]); return ex(x, z, r); } })); };
      });
      await startTrack(page, 'kanaba');
      return page.evaluate(([n, STEP]) => {
        const T = window.__game.race.track, M = [], rc = new THREE.Raycaster(), V = window.__ov; Render.world.root.updateMatrixWorld(true);
        Render.world.root.traverse(m => { if (m.isMesh && m.name === 'kanabaVkop') { m.geometry.computeBoundingSphere(); M.push([m, m.geometry.boundingSphere.clone().applyMatrix4(m.matrixWorld)]); } });
        V.vkopi = [-1, 1].map(sd => Array.from({ length: n }, (_, j) => {   // (the face at 0.7 m over the road, dm from its middle; 0: none within 11 m of the edge)
          const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), nx = L(T.nx) * sd, nz = L(T.nz) * sd;
          const O = new THREE.Vector3(L(T.px) + nx * T.w, L(T.hy) + 0.7, L(T.pz) + nz * T.w); rc.set(O, new THREE.Vector3(nx, 0, nz).normalize()); rc.far = 11;
          const H = rc.intersectObjects(M.filter(([, s]) => O.distanceTo(s.center) < s.radius + 12).map(x => x[0]), false);
          return H.length ? Math.round((H[0].distance + T.w) * 10) : 0; }));
        const f1 = (a) => a.map(q => q.map(v => +v.toFixed(3)));
        return { hise: f1(V.hise), kioski: f1(V.kioski), razgled: f1(V.razgled), vkopi: V.vkopi };
      }, [n, STEP]);
    })();
    if (!r.vkopi.some(a => a.some(v => v)) || r.kioski.length !== 4 || r.razgled.length !== 1) throw new Error('the drawn world is not where it was: ' + JSON.stringify([r.kioski, r.razgled]));
    fs.writeFileSync(DATA, '{\n' + Object.entries(r).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n'); console.log('written tools/kanaba-ovire.json');
  } finally { await b.close(); if (srv.close) srv.close(); }
}
const D = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const at = (A, s) => { const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); }, bar = (k, s) => at(k ? T.br : T.bl, s);
// the rails
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), kind = [T.ogl, T.ogr];
for (const k of [0, 1]) for (let j = 0; j < n; j++) { const s = j * STEP, i = Math.min(T.N - 1, Math.round(s / T.ds)); if (kind[k] && kind[k][i] === 0) R[k][j] = bar(k, s); }
const ease = (W, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!cap || v <= bar(cap - 1, j * STEP) + 3.5)) W[j] = v; } };
ease(R[0], 1, 1); ease(R[1], 1, 2);
// a rail of another leg of the road, met straight out from this one: under the hairpin a car off the lower leg would come up behind the upper leg's
// rail from below, as its nearest road is still the lower one (K1782; only as far out as a car gets in def.unfenced's 0.3 s)
{ const FAR = T.w + 21.5, P = [0, 1].map(k => { const sd = k ? 1 : -1, B = k ? T.br : T.bl; return (i) => [T.px[i] + sd * T.nx[i] * B[i], T.pz[i] + sd * T.nz[i] * B[i]]; }), seg = [];
  for (const k of [0, 1]) for (let i = 0; i < T.N - 1; i++) if (kind[k] && kind[k][i] === 0 && kind[k][i + 1] === 0) seg.push([...P[k](i), ...P[k](i + 1), i * T.ds]);
  for (const k of [0, 1]) { const X = new Float64Array(n).fill(INF);
    for (let j = 0; j < n; j++) { const s = j * STEP, sd = k ? 1 : -1, px = at(T.px, s), pz = at(T.pz, s), nx = at(T.nx, s) * sd, nz = at(T.nz, s) * sd;
      for (const [ax, az, bx, bz, s1] of seg) { if (Math.abs(s1 - s) < 40) continue; const ex = bx - ax, ez = bz - az, D = nx * ez - nz * ex; if (Math.abs(D) < 1e-9) continue;
        const wx = ax - px, wz = az - pz, o = (wx * ez - wz * ex) / D, u = (wx * nz - wz * nx) / D; if (o > T.w && o < FAR && u >= 0 && u <= 1) X[j] = Math.min(X[j], o); } }
    for (let j = 0; j < n; j++) R[k][j] = Math.min(R[k][j], X[j]); } }
// the cuts, the houses, the kiosks and the viewpoint's railing: the nearest of them on the line across the road
const H = [0, 1].map(() => new Float64Array(n).fill(INF)), box = [];
for (const [x, z, L, W, ang] of D.hise) box.push([x, z, Math.cos(ang), Math.sin(ang), L / 2 + 0.2, W / 2 + 0.2]);
const byRoad = (x, z, u, a, b) => { const q = T.query(x, z, -1), sd = q.d > 0 ? 1 : -1, c = (a + b) / 2; box.push([x + sd * q.nx * c, z + sd * q.nz * c, -q.nz, q.nx, u, (b - a) / 2]); };   // (half as wide along the road as u, from a to b outwards)
for (const [x, z] of D.kioski) byRoad(x, z, 1.75, -1.1, 2.1);   // (the counter to the back wall: kioskBuild)
for (const [x, z] of D.razgled) byRoad(x, z, 3.9, 1.95, 2.15);   // (viewBuild)
for (let j = 0; j < n; j++) { const s = j * STEP;
  for (const k of [0, 1]) { const sd = k ? 1 : -1, px = at(T.px, s), pz = at(T.pz, s), nx = at(T.nx, s) * sd, nz = at(T.nz, s) * sd, v = D.vkopi[k];
    for (const q of [j - 1, j, j + 1]) if (v[q]) H[k][j] = Math.min(H[k][j], v[q] / 10 + 0.2);   // (0.2: into the foot of the earth, not before it)
    for (let o = T.w; o <= T.w + 11.001; o += 0.1) { const x = px + nx * o, z = pz + nz * o; if (box.some(([bx, bz, c, e, hl, hw]) => { const dx = x - bx, dz = z - bz; return Math.abs(dx * c + dz * e) <= hl && Math.abs(-dx * e + dz * c) <= hw; })) { H[k][j] = Math.min(H[k][j], o); break; } } } }
ease(H[0], 0.5); ease(H[1], 0.5);
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [], REACH = T.w + 10;
for (const k of [0, 1]) { let cur = null;
  const S = Float64Array.from(R[k]); { let a = -1; for (let j = 0; j <= n; j++) if (j < n && H[k][j] <= REACH + 1) { if (a < 0) a = j; } else if (a >= 0) { if (Math.min(...H[k].slice(a, j)) <= REACH) for (let q = a; q < j; q++) S[q] = Math.min(S[q], H[k][q]); a = -1; } }   // (none of these nearer than 10 m past the edge: the car is put back anyway)
  for (let j = 0; j < n; j++) if (S[j] < INF) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(S[j] * 10)); } else cur = null; }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2) runs.splice(j, 1);
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/kanaba.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/kanaba.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/kanaba.js');
