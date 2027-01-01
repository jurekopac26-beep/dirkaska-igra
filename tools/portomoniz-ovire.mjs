// Porto Moniz: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/portomoniz.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none, a car too far off the road is put back
// on it, as on Isuna and Killar). Only what the game draws holds a car, read from the drawn world every 2.5 m along both sides (Playwright's Chromium):
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - walls: the houses, the stone walls under the road's upper legs and of the terraces, the viewpoints' parapets: an upright face that a car's
//     side (0.3, 0.6 and 0.95 m over the road) meets at two heights at least, large (0.8 m2) or a house's, over 5 m of the road or more; a house's also
//     2.5 m on past its corners (between two rows of the line a corner would stand out of it, into the car);
//   - ground too steep to drive on: 0.5 m over the road and rising 0.35 m in the next metre, or 1 m over it (as tools/killar-skala.mjs).
// Ground only within 11 m of the road's edge, past that the car is put back anyway; walls within 17 m: a car is put back 0.3 s after it is 10 m off
// and in that time drives 4 to 6 m on, without this into the houses 11 to 16 m off; the rails all along, so that no car goes through one. The line opens outwards at the ends (a rail 1 in 1 for 3 m, a wall
// or the ground 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/portomoniz-ovire.mjs            writes the line rock: [...] in js/tracks/portomoniz.js
//   node tools/portomoniz-ovire.mjs --check    only compares it (exit 1 if it is over 0.3 m from what is drawn now)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/portomoniz.js'), STEP = 2.5, INF = 1e9;
const browser = await launch(), srv = await serve(ROOT);
let D;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=portomoniz&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  D = await page.evaluate((STEP) => {
    const T = window.__game.race.track, W = Render.world, G = W.groundH, CELL = 4, tris = [], grid = new Map(), REACH = T.w + 17;
    // the drawn world's upright faces (not the plants and the small things drawn many times over, nor anything see-through), by cells
    W.root.updateMatrixWorld(true);
    W.root.traverse(o => {
      const m = Array.isArray(o.material) ? o.material[0] : o.material, p = o.isMesh && o.geometry.attributes.position;
      if (!p || o.isInstancedMesh || m.transparent) return;
      const e = o.matrixWorld.elements, ix = o.geometry.index, n = ix ? ix.count : p.count;
      const at = (k) => { const a = ix ? ix.getX(k) : k, x = p.getX(a), y = p.getY(a), z = p.getZ(a); return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
      for (let t = 0; t + 2 < n; t += 3) {
        const A = at(t), B = at(t + 1), C = at(t + 2), u = B.map((v, k) => v - A[k]), v = C.map((w, k) => w - A[k]);
        const ny = u[2] * v[0] - u[0] * v[2], l = Math.hypot(u[1] * v[2] - u[2] * v[1], ny, u[0] * v[1] - u[1] * v[0]);
        if (!(l > 0.02) || Math.abs(ny) / l > 0.6) continue;
        const x0 = Math.min(A[0], B[0], C[0]), x1 = Math.max(A[0], B[0], C[0]), z0 = Math.min(A[2], B[2], C[2]), z1 = Math.max(A[2], B[2], C[2]);
        if (x1 - x0 > 60 || z1 - z0 > 60) continue;
        const id = tris.push({ A, u, v, a: l / 2 }) - 1;
        for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const q = i * 1e5 + j; (grid.get(q) || grid.set(q, []).get(q)).push(id); }
      }
    });
    const ray = (ox, oy, oz, dx, dz, L) => {   // the nearest face along a level line: [how far, its area]
      let best = L, a = -1; const seen = new Set();
      for (let s = 0; s <= L + CELL; s += CELL / 4) for (const id of grid.get(Math.floor((ox + dx * s) / CELL) * 1e5 + Math.floor((oz + dz * s) / CELL)) || []) {
        if (seen.has(id)) continue; seen.add(id);
        const { A, u: E, v: F } = tris[id], px = -dz * F[1], py = dz * F[0] - dx * F[2], pz = dx * F[1], det = E[0] * px + E[1] * py + E[2] * pz; if (Math.abs(det) < 1e-9) continue;
        const tx = ox - A[0], ty = oy - A[1], tz = oz - A[2], u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
        const qx = ty * E[2] - tz * E[1], qy = tz * E[0] - tx * E[2], qz = tx * E[1] - ty * E[0], v = (dx * qx + dz * qz) / det; if (v < 0 || u + v > 1) continue;
        const d = (F[0] * qx + F[1] * qy + F[2] * qz) / det; if (d > 0 && d < best) { best = d; a = tris[id].a; }
      }
      return a < 0 ? null : [best, a];
    };
    const inBld = (x, z) => T.def.bld.some(([bx, bz, L, w, ang]) => { const c = Math.cos(ang), s = Math.sin(ang), dx = x - bx, dz = z - bz; return Math.abs(dx * c + dz * s) <= L / 2 + 0.3 && Math.abs(-dx * s + dz * c) <= w / 2 + 0.3; });
    const rows = [];
    for (let s = 0; s <= T.len - 0.5; s += STEP) {
      const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), px = L(T.px), pz = L(T.pz), hy = L(T.hy), row = { bar: [L(T.bl), L(T.br)], rail: [0, 0], wall: [0, 0], house: [0, 0], ground: [0, 0] };
      for (const k of [0, 1]) {
        const sd = k ? 1 : -1, nx = L(T.nx) * sd, nz = L(T.nz) * sd, o0 = T.w + 0.2, gh = (o) => G(px + nx * o, pz + nz * o) - hy;
        row.rail[k] = [i - 1, i, i + 1, i + 2].some(q => q >= 0 && q < T.N && W.barKind(q, sd) === 0) ? row.bar[k] : 0;   // (to a sample past its ends: the line between two rows never falls short of it)
        const hits = [0.3, 0.6, 0.95].map(h => ray(px + nx * o0, hy + h, pz + nz * o0, nx, nz, REACH - o0)).filter(q => q && (q[1] >= 0.8 || inBld(px + nx * (o0 + q[0] + 0.15), pz + nz * (o0 + q[0] + 0.15))));
        if (hits.length > 1) row.wall[k] = o0 + Math.min(...hits.map(q => q[0]));
        for (let ds = -STEP; ds <= STEP; ds += 0.5) {   // a house: the nearest of its wall up to a row before and after, so that the line between two rows never runs behind a corner of it (a face of 3 m2 or more: not every building of def.bld is drawn, and a low stone wall can stand on its place)
          const f = Math.max(0, Math.min(T.len - 0.5, s + ds)) / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), px = L(T.px), pz = L(T.pz), hy = L(T.hy), nx = L(T.nx) * sd, nz = L(T.nz) * sd;
          const hs = [0.3, 0.6, 0.95].map(h => ray(px + nx * o0, hy + h, pz + nz * o0, nx, nz, REACH - o0)).filter(q => q && q[1] >= 3 && inBld(px + nx * (o0 + q[0] + 0.15), pz + nz * (o0 + q[0] + 0.15)));
          if (hs.length > 1) row.house[k] = Math.min(row.house[k] || 1e9, o0 + Math.min(...hs.map(q => q[0])));
        }
        for (let o = row.bar[k] + 1.5; o <= T.w + 11; o += 0.25) { const h = gh(o); if ((h >= 0.5 && gh(o + 1) - h >= 0.35) || h >= 1) { row.ground[k] = o; break; } }
      }
      rows.push(row);
    }
    return { rows, S0: T.startS, w: T.w };
  }, STEP);
} finally { await browser.close(); srv.close(); }

const { rows, S0, w: W0 } = D, n = rows.length, runs = [];
const line = (key, k) => { const A = rows.map(r => r[key][k] || INF); if (key === 'wall') for (let j = 0; j < n; j++) if (A[j] < INF && !(Math.abs(A[j] - (A[j - 1] || INF)) < 2.5) && !(Math.abs(A[j] - (A[j + 1] || INF)) < 2.5)) A[j] = -1; return A.map(v => v < 0 ? INF : v); };   // (one alone: a post, a board)
const ease = (A, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = A[j - d] + STEP * g; if (v < A[j] && (!cap || v <= cap(j))) A[j] = v; } return A; };
for (const k of [0, 1]) {
  const R = ease(line('rail', k), 1, j => rows[j].bar[k] + 3.5), H = ease(line('wall', k), 0.5), B = ease(line('house', k), 0.5), E = ease(line('ground', k), 0.5); let cur = null;
  for (let j = 0; j < n; j++) { const v = Math.min(R[j], H[j], B[j], E[j]); if (v <= W0 + 17.5) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(v * 10)); if (rows[j].rail[k]) cur.rail = true; } else cur = null; }
}
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || !runs[j].rail && Math.min(...runs[j][2]) > (W0 + 17) * 10) runs.splice(j, 1);   // (only the opened ends of one further out)
const src = fs.readFileSync(FILE, 'utf8'), re = /^    rock: (\[.*\]),$/m, old = re.exec(src);
if (process.argv.includes('--check')) {
  const at = (R) => { const M = new Map(); for (const [sd, a, v] of R) v.forEach((d, j) => M.set(sd + ' ' + (a + j * STEP).toFixed(1), d / 10)); return M; }, A = at(old ? JSON.parse(old[1]) : []), B = at(runs);
  let worst = 0, where = ''; for (const key of new Set([...A.keys(), ...B.keys()])) { const e = Math.abs((A.get(key) || W0 + 18) - (B.get(key) || W0 + 18)); if (e > worst) { worst = e; where = key; } }
  console.log(`${worst <= 0.3 ? 'OK' : 'FAIL'} js/tracks/portomoniz.js: the rock line is within ${worst.toFixed(2)} m of what is drawn${where ? ` (side and metres: ${where})` : ''}`); process.exit(worst <= 0.3 ? 0 : 1);
}
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
if (!old) { console.error('js/tracks/portomoniz.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => '    rock: ' + JSON.stringify(runs) + ',')); console.log('written js/tracks/portomoniz.js');
