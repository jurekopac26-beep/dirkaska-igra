// Katu-Jaryk, Rusija: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/katu.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none in reality, a car too far off the road is
// put back on it, as on Killar and Isuna). Reads the world the game draws (js/world-katu.js) every 2.5 m along the road on both sides:
//   - the concrete parapet (Render.world.barKind 1) and the bank of earth between its two ends on the inside of a hairpin (the same rule as in
//     js/world-katu.js, tip: where the parapet's outer line runs together): the barrier's line (bl / br), opening outwards 1 in 1 at its ends;
//   - a steep cut, where the ground is 0.5 m above the road and rises at least 0.35 m in the next metre, or any ground 1 m above it, from 1.5 m past the
//     barrier's line on (the rule of tools/killar-skala.mjs); the walls of the houses (def.bld); both eased along the road 1 in 2.
// The cuts and houses within 19 m of the road's edge and only runs that come within 18.5 m of it: a car is put back past 10 m, but only after 0.3 s, and
// a fast one gets some 18.5 m out in that time (K1742: into a wall drawn 11 to 16 m out; K1777: up to 6 m under a hillside); every parapet.
// The rock the game draws stands up to 2 m nearer than groundH says (its corners are pushed out, and a face spans a whole triangle): where a drawn
// triangle lies 1 m or more above the road, from 0.5 m past the barrier's line on, the line is there (K1777); so it is at what stands on the ground there
// and is 2 m wide or more (a boulder, a hut, a parked van), only as wide as it is; not at a pole, a sign or a board.
//   node tools/katu-ovire.mjs            writes the line rock: [...] in js/tracks/katu.js (the browser: Playwright's Chromium)
//   node tools/katu-ovire.mjs --check    only says how far the file's line is from what is drawn now (exit 1 if more than 0.3 m)
//   node tools/katu-ovire.mjs --teren    also prints how far below the road the ground lies where nothing holds a car
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/katu.js'), STEP = 2.5, INF = 1e9, REACH = 19;
const browser = await launch(), srv = await serve(ROOT);
let rows, S0, W0;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=katu&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  ({ rows, S0, W0 } = await page.evaluate(([STEP, REACH]) => {
    const T = window.__game.race.track, W = Render.world, G = W.groundH, N = T.N, out = [], blds = [];
    for (const [x, z, L0, W1, ang, kind] of T.def.bld || []) {   // (as the world places them: a yurt round, clear of the road by 2 m)
      const yurt = kind === 1 ? Math.max(4.4, Math.min(6, (L0 + W1) / 2)) : 0, L = yurt || L0, B = yurt || W1, c = Math.cos(ang), s = Math.sin(ang);
      if ([[0, 0], [-L / 2, -B / 2], [L / 2, -B / 2], [L / 2, B / 2], [-L / 2, B / 2]].every(([u, v]) => { const q = T.query(x + c * u - s * v, z + s * u + c * v, -1); return !(q.i >= 0) || Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) >= 2; })) blds.push({ x, z, c, s, hl: L / 2 + 0.2, hw: B / 2 + 0.2 });
    }
    const inBld = (x, z) => blds.some(B => { const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
    // the parapet, and the bank between its ends: the samples where its outer line runs together, next to a parapet
    const hold = [-1, 1].map((sd) => {
      const b = sd > 0 ? T.br : T.bl, H = new Uint8Array(N), X = (i) => T.px[i] + T.nx[i] * sd * (b[i] + 0.47), Z = (i) => T.pz[i] + T.nz[i] * sd * (b[i] + 0.47);
      for (let i = 0; i < N; i++) if (W.barKind(i, sd) === 1) H[i] = 1;
      const run = (i) => i < N - 1 && (X(i + 1) - X(i)) * T.tx[i] + (Z(i + 1) - Z(i)) * T.tz[i] < 0.3 * T.ds;
      for (let i = 0; i < N;) { if (H[i] || !run(i)) { i++; continue; } let j = i; while (j < N && !H[j] && run(j)) j++; if ((i > 0 && H[i - 1]) || (j < N && H[j])) H.fill(1, i, j); i = j; }
      return H;
    });
    // the drawn ground: its triangles (not the far valley, which the game hides near the road, nor the road itself, nor what is planted on it) over the points
    // beside the road, every 0.25 m from the barrier's line out: up[row * 2 + side] = [the nearest one with a triangle
    // 1 to 30 m above the road, a thing (1) or a rock face (0: a joined piece longer than 12 m)]; each row looks at 3 places, 1.25 m apart
    const PT = new Map(), up = [];
    for (let r = 0; r * STEP <= T.len - 0.5; r++) for (const e of [-1.25, 0, 1.25]) { const f = Math.max(0, r * STEP + e) / T.ds, i = Math.min(N - 2, Math.floor(f)), u = f - i, L = (A) => A[i] + (A[i + 1] - A[i]) * u;
      for (const sd of [-1, 1]) for (let o = L(sd > 0 ? T.br : T.bl) + 0.5; o <= T.w + REACH + 0.001; o += 0.25) { const x = L(T.px) + L(T.nx) * sd * o, z = L(T.pz) + L(T.nz) * sd * o, k = Math.floor(x) * 1e5 + Math.floor(z); if (!PT.has(k)) PT.set(k, []); PT.get(k).push([x, z, L(T.hy), r * 2 + (sd > 0 ? 1 : 0), o]); } }
    W.root.updateMatrixWorld(true);
    W.root.traverse((m) => {
      const p = m.isMesh && m.visible && !m.isInstancedMesh && !m.material.transparent && !/dolina|roadStrip/.test(m.name) && m.geometry.attributes.position; if (!p) return;
      const ix = m.geometry.index, n = ix ? ix.count : p.count, E = m.matrixWorld.elements, V = [[], [], []], hit = [];
      for (let t = 0; t + 2 < n; t += 3) {
        for (let j = 0; j < 3; j++) { const q = ix ? ix.getX(t + j) : t + j, x = p.getX(q), y = p.getY(q), z = p.getZ(q); for (let e = 0; e < 3; e++) V[j][e] = E[e] * x + E[4 + e] * y + E[8 + e] * z + E[12 + e]; }
        const [A, B, C] = V, D = (B[2] - C[2]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[2] - C[2]), x0 = Math.floor(Math.min(A[0], B[0], C[0])), x1 = Math.floor(Math.max(A[0], B[0], C[0])), z0 = Math.floor(Math.min(A[2], B[2], C[2])), z1 = Math.floor(Math.max(A[2], B[2], C[2]));
        if (Math.abs(D) < 1e-5 || (x1 - x0) * (z1 - z0) > 4e4) continue;
        for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) for (const P of PT.get(a * 1e5 + b) || []) {
          const u = ((B[2] - C[2]) * (P[0] - C[0]) + (C[0] - B[0]) * (P[1] - C[2])) / D, v = ((C[2] - A[2]) * (P[0] - C[0]) + (A[0] - C[0]) * (P[1] - C[2])) / D; if (u < 0 || v < 0 || u + v > 1) continue;
          const h = u * A[1] + v * B[1] + (1 - u - v) * C[1] - P[2]; if (h >= 1 && h < 30) hit.push([P, t]);
        }
      }
      if (!hit.length) return;
      // the pieces of the mesh: corners at the same place are one; a piece's box
      const id = new Map(), up1 = [], find = (a) => { while (up1[a] !== a) a = up1[a] = up1[up1[a]]; return a; }, cor = [], box = new Map();
      for (let t = 0; t < n; t++) { const q = ix ? ix.getX(t) : t, k = [p.getX(q), p.getY(q), p.getZ(q)].map(v => Math.round(v * 100)).join(); let a = id.get(k); if (a === undefined) { id.set(k, a = up1.length); up1.push(a); } cor.push(a); if (t % 3) up1[find(a)] = find(cor[t - 1]); }
      for (let t = 0; t < n; t++) { const q = ix ? ix.getX(t) : t, k = find(cor[t]), X = [0, 1, 2].map(e => E[e] * p.getX(q) + E[4 + e] * p.getY(q) + E[8 + e] * p.getZ(q) + E[12 + e]); let B = box.get(k); if (!B) box.set(k, B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let e = 0; e < 3; e++) { B[e] = Math.min(B[e], X[e]); B[3 + e] = Math.max(B[3 + e], X[e]); } }
      for (const [P, t] of hit) { const B = box.get(find(cor[t])), a = B[3] - B[0], c = B[5] - B[2], big = Math.max(a, c) > 12; if (!big && (Math.min(a, c) < 1.95 || B[1] > P[2] + 1)) continue; const U = up[P[3]] ||= [1e9, 1e9]; U[big ? 0 : 1] = Math.min(U[big ? 0 : 1], P[4]); }
    });
    for (let s = 0; s <= T.len - 0.5; s += STEP) {
      const f = s / T.ds, i = Math.min(N - 2, Math.floor(f)), u = f - i, L = (A) => A[i] + (A[i + 1] - A[i]) * u;
      const px = L(T.px), pz = L(T.pz), nx = L(T.nx), nz = L(T.nz), hy = L(T.hy), row = { s, b: [L(T.bl), L(T.br)], p: [0, 0], w: [0, 0], t: [0, 0], h: [[], []] };
      for (const sd of [-1, 1]) {
        const k = sd > 0 ? 1 : 0, gh = (o) => G(px + nx * sd * o, pz + nz * sd * o) - hy;
        row.p[k] = hold[k][i] && hold[k][i + 1] ? 1 : 0;
        for (let o = row.b[k] + 1.5; o <= T.w + REACH + 0.001; o += 0.25) { const h = gh(o); if (inBld(px + nx * sd * o, pz + nz * sd * o) || (o <= T.w + 11.001 && h >= 0.5 && gh(o + 1) - h >= 0.35) || h >= 1) { row.w[k] = o; break; } }
        const U = up[out.length * 2 + k]; if (U) { if (U[0] < (row.w[k] || 1e9)) row.w[k] = U[0]; if (U[1] < 1e9) row.t[k] = U[1]; }
        for (let o = T.w; o <= T.w + 10.001; o += 0.5) row.h[k].push(+gh(o).toFixed(2));
      }
      out.push(row);
    }
    return { rows: out, S0: T.startS, W0: T.w };
  }, [STEP, REACH]));
} finally { await browser.close(); srv.close(); }

const n = rows.length, ease = (A, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = A[j - d] + STEP * g; if (v < A[j] && (!cap || v <= cap(j))) A[j] = v; } };
const lines = [0, 1].map(k => {
  const P = rows.map(r => r.p[k] ? r.b[k] : INF), H = rows.map(r => r.w[k] || INF), O = rows.map(r => r.t[k] || INF);
  ease(P, 1, j => rows[j].b[k] + 3.5); ease(H, 0.5); ease(O, 4);
  return P.map((p, j) => Math.min(p, H[j], O[j]));
});
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const [k, A] of lines.entries()) { let cur = null; for (let j = 0; j < n; j++) if (A[j] <= W0 + REACH + 0.5 || [j - 1, j, j + 1].some(m => rows[m] && rows[m].p[k] && A[j] < INF)) { if (!cur) runs.push(cur = [k ? 1 : -1, +(rows[j].s - S0).toFixed(1), []]); cur[2].push(Math.round(A[j] * 10)); } else cur = null; }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || (Math.min(...runs[j][2]) > (W0 + REACH - 0.5) * 10 && !rows.some(r => r.p[runs[j][0] > 0 ? 1 : 0] && r.s - S0 >= runs[j][1] && r.s - S0 <= runs[j][1] + (runs[j][2].length - 1) * STEP))) runs.splice(j, 1);
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
if (process.argv.includes('--teren')) for (const k of [0, 1]) {   // where nothing holds a car within 10 m of the edge: the lowest ground there, below the road
  const F = rows.filter((r, j) => lines[k][j] > W0 + 10 && r.s >= S0), low = F.map(r => [Math.min(...r.h[k]), r.s - S0]).sort((a, b) => a[0] - b[0]), c = (d) => low.filter(x => x[0] < -d).length * STEP;
  const up = F.map(r => Math.max(...r.h[k])); console.log(k ? 'right:' : 'left: ', F.length * STEP, 'm free; ground more than 1 / 2 / 3 / 4 m below the road within 10 m of its edge:', c(1), c(2), c(3), c(4), 'm; lowest', low.slice(0, 4).map(x => `${x[0]} at ${x[1].toFixed(0)}`).join(', '), '; highest', Math.max(...up));
}
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: (\[.*\]),$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (!old) { console.error('js/tracks/katu.js: no rock line'); process.exit(2); }
if (process.argv.includes('--check')) {
  const at = (R, sd, d) => { for (const [a, m, v] of R) { const j = Math.round((d - m) / STEP); if (a === sd && j >= 0 && j < v.length) return v[j] / 10; } return W0 + REACH + 0.5; };
  let worst = 0, wd = null; for (const sd of [-1, 1]) for (const r of rows) { const d = r.s - S0, e = Math.abs(at(JSON.parse(old[1]), sd, d) - at(runs, sd, d)); if (e > worst) { worst = e; wd = [sd, d]; } }
  console.log(`${worst <= 0.3 ? 'OK' : 'FAIL'} the file's rock line is within ${worst.toFixed(2)} m of what is drawn now${wd ? ` (worst: side ${wd[0]}, ${wd[1].toFixed(1)} m after the start line)` : ''}`); process.exit(worst <= 0.3 ? 0 : 1);
}
if (old[0] !== line) fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/katu.js', runs.reduce((a, r) => a + r[2].length * STEP, 0), 'm of lines');
