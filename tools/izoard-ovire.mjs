// Izoard, Francija: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/izoard.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026 at 2.50 for Isuna, K1726 for Izoard: no invisible fence, a car too far off the
// road is put back on it, as on Killar). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the race day's things (js/world-izoard-dan.js, read from there by the numbers below): the steel crowd fences at the start and the finish,
//     the water-filled barriers past the finish, the three service vehicles above the start;
//   - the walls of the houses (def.bld, those js/world-prelaz.js leaves in their place: clear of the barrier's line by 1.2 m);
//   - the ground where it rises steeply, as on Killar (tools/killar-skala.mjs): 0.5 m above the road and rising 0.35 m in the next metre, or 1 m
//     above the road, at least 1.5 m past the barrier's line; read from the ground the game draws (Render.world.groundH);
//   - the edge of the drop to the ravine before the start line (EDGE: up to 8 m down, no rail is drawn there): the line stays as it was, so that no car
//     falls or hangs in the air.
// The line opens outwards at the ends (a rail, a fence 1 in 1 for 3 m, a house and the ground 1 in 2), so that a car behind it slides along.
//   node tools/izoard-ovire.mjs            writes the line rock: [...] in js/tracks/izoard.js (the browser: Playwright's Chromium)
//   node tools/izoard-ovire.mjs --check    only compares it (exit 1 if a value differs by more than 0.3 m)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/izoard.js'), STEP = 2.5, INF = 1e9;
const REACH = +(/^    unfenced: \[([\d.]+),/m.exec(fs.readFileSync(FILE, 'utf8')) || [0, 13])[1];
const EDGE = [[-1, -96, -22]];   // [side, from, to] in metres after the start line
const browser = await launch(), srv = await serve(ROOT);
let D;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=izoard&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 200000 });
  D = await page.evaluate(({ STEP, REACH }) => {
    const T = window.__game.race.track, W = Render.world, G = W.groundH, rows = [], S0 = T.startS, blds = [];
    for (const [x, z, L, B, ang] of T.def.bld) {
      if (L < 2 || B < 2) continue; const c = Math.cos(ang), s = Math.sin(ang); let ok = true;
      for (const [u, v] of [[0, 0], [-L / 2, -B / 2], [L / 2, -B / 2], [L / 2, B / 2], [-L / 2, B / 2]]) { const q = T.query(x + c * u - s * v, z + s * u + c * v, -1); if (Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) < 1.2) ok = false; }
      if (ok) blds.push({ x, z, c, s, hl: L / 2 + 0.2, hw: B / 2 + 0.2 });
    }
    const inBld = (x, z) => blds.some(b => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c + dz * b.s) <= b.hl && Math.abs(-dx * b.s + dz * b.c) <= b.hw; });
    for (let j = 0; j * STEP <= T.len - 0.5; j++) {
      const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), u = f - i, L = (A) => A[i] + (A[i + 1] - A[i]) * u, px = L(T.px), pz = L(T.pz), nx = L(T.nx), nz = L(T.nz), hy = L(T.hy);
      for (const k of [0, 1]) {
        const sd = k ? 1 : -1, b = L(k ? T.br : T.bl), h = (o) => G(px + nx * sd * o, pz + nz * sd * o) - hy; let g = 0, w = 0;
        for (let o = b; o <= T.w + REACH + 1; o += 0.25) {
          if (!w && inBld(px + nx * sd * o, pz + nz * sd * o)) w = o;
          if (!g && o >= b + 1.5) { const y = h(o); if ((y >= 0.5 && h(o + 1) - y >= 0.35) || y >= 1) g = o; }
        }
        rows.push({ b, rail: W.barKind(Math.min(T.N - 1, Math.round(f)), sd) === 0, g, w });
      }
    }
    return { rows, S0, SF: T.finishS, w: T.w, kids: blds.length };
  }, { STEP, REACH });
} finally { await browser.close(); if (srv.close) srv.close(); }

const { S0, SF, w: HW } = D, n = D.rows.length / 2, at = (k, j) => D.rows[2 * j + k], mk = () => [0, 1].map(() => new Float64Array(n).fill(INF));
const R = mk(), H = mk(), DAN = [[S0 + 6, S0 + 33.5, 1.6], [SF - 36, SF - 8.5, 1.6], [SF + 30, SF + 45, 0.4]];
// the vehicles' side: the one whose plot is nearer the road's height; js/world-izoard-dan.js puts them 6 m past the line, 2 m wide and 20 m along
const src0 = fs.readFileSync(path.join(ROOT, 'js/world-izoard-dan.js'), 'utf8');
for (const t of ['[S0 + 6, SF - 36]', 'fr(s + k * 2.5, sd, 1.6)', 'fr(SF + 30 + k * 2.1, sd, 0.8)', 'const sP = S0 + 55', 'fr(sP, sd, 6)']) if (!src0.includes(t)) throw new Error('js/world-izoard-dan.js: "' + t + '" is not there any more: set the numbers here anew');
const VEH = 1;
for (const k of [0, 1]) for (let j = 0; j < n; j++) {
  const s = j * STEP, a = at(k, j); if (a.rail) R[k][j] = a.b;
  for (const [p, q, e] of DAN) if (s >= p - 1.25 && s <= q + 1.25) R[k][j] = Math.min(R[k][j], a.b + e);
  for (const [sd, p, q] of EDGE) if ((sd > 0 ? 1 : 0) === k && s - S0 >= p && s - S0 <= q) R[k][j] = a.b;
  if (k === VEH && Math.abs(s - S0 - 55) <= 10) H[k][j] = a.b + 4.9;
  if (a.w) H[k][j] = Math.min(H[k][j], a.w); if (a.g) H[k][j] = Math.min(H[k][j], a.g);
}
const ease = (W, g, k, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!cap || v <= at(k, j).b + 3.5)) W[j] = v; } };
for (const k of [0, 1]) { ease(R[k], 1, k, 1); ease(H[k], 0.5, k); }
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j]);
  if (w <= HW + REACH + 1.5) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || Math.min(...runs[j][2]) > (HW + REACH) * 10) runs.splice(j, 1);   // (farther out the car is put back anyway)
const tot = runs.reduce((a, r) => a + (r[2].length - 1) * STEP, 0); console.log(runs.length, 'runs,', tot, 'm of both sides;', D.kids, 'houses');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: (\[.*\]),$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (!old) { console.error('js/tracks/izoard.js: no rock line'); process.exit(2); }
if (process.argv.includes('--check')) {
  const o = JSON.parse(old[1]); let worst = o.length === runs.length ? 0 : INF;
  if (!worst) runs.forEach((r, i) => { if (o[i][0] !== r[0] || o[i][1] !== r[1] || o[i][2].length !== r[2].length) worst = INF; else r[2].forEach((v, j) => { worst = Math.max(worst, Math.abs(v - o[i][2][j]) / 10); }); });
  console.log(worst <= 0.3 ? 'OK' : 'FAIL js/tracks/izoard.js: the rock line differs by ' + worst + ' m'); process.exit(worst <= 0.3 ? 0 : 1);
}
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/izoard.js'); process.exit(0);
