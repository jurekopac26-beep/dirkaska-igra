// Canaries, Sveta Lucija: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/canaries.js; Track.rock and
// Race._offRoad in js/core.js; K1730, 31. 12. 2026: no invisible fence, a car too far off the road is put back on it, as on Killar and Isuna).
// Read from the world the game draws; only what is drawn holds a car:
//   - no guard rail any more (P14, 1. 1. 2027: OpenStreetMap knows none along this road, js/world-canaries.js); were one drawn again
//     (Render.world.barKind 0), it would hold a car on the barrier's line (bl / br);
//   - the walls of the houses up to 18 m past the asphalt's edge (Render.world.canariesHise: as js/world-canaries.js places them, the ones moved
//     back from the road too), 0.2 m out;
//   - the timing hut left of the start (js/world-prelaz.js: 4 x 2.8 m, 3.2 m past the barrier's line 5 m before the start line);
//   - the stone wall between the two legs of the hairpin (LEG_WALL below, 4176 to 4208 m left of the lower leg; its top is the barrier's line of the
//     leg above; K1753);
//   - the concrete parapets of the culverts (Render.world.canaries.trdo; 2257 to 2272 m left and 4120 to 4128 m left; K1781);
//   - the big boulders beside the road (BOULDERS below, as drawn at the height of a car, 0.5 to 1.3 m above the road; K1753, K1781);
//   - the slope beside the road, by Killar's rule (tools/killar-skala.mjs), past the barrier's line: where the ground is 0.5 m above the road and
//     rises at least 0.35 m in the next metre, or is 1 m above it (off the road a car keeps the road's height: no deeper into the ground).
// The line opens outwards at the ends (a rail 1 in 1 for 3 m, a culvert's parapet and a boulder 1 in 1, a house and a slope 1 in 2), so that a car slides along and does not jump.
//   node tools/canaries-ovire.mjs            writes the line rock: [...] in js/tracks/canaries.js (the browser: Playwright's Chromium)
//   node tools/canaries-ovire.mjs --check    only compares it (exit 1 if it is over 0.3 m off the world drawn now)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/canaries.js'), STEP = 2.5, FAR = 18, INF = 1e9;   // (FAR: a fast car gets so far past the asphalt's edge in the 0.3 s before it is put back)

// in the page: every 2.5 m along the road, per side [left, right], the barrier's line and the rail, the house and the slope on it or past it (null: none)
export function probe(STEP) {
  const T = window.__game.race.track, W = Render.world, G = W.groundH, rows = [];
  const blds = W.canariesHise.concat(W.canaries.trdo.map(b => [...b, 1])).map(([x, z, L, Wd, a, wall]) => ({ wall: !!wall, x, z, c: Math.cos(a), s: Math.sin(a), hl: L / 2 + 0.2, hw: Wd / 2 + 0.2 }));
  { const i = T.idx(T.startS - 5), o = -(T.bl[i] + 3.2), a = T.hd[i]; blds.push({ wall: false, x: T.px[i] + T.nx[i] * o, z: T.pz[i] + T.nz[i] * o, c: Math.cos(a), s: Math.sin(a), hl: 2.2, hw: 1.6 }); }   // (the timing hut)
  const LEG_WALL = [4175, 4208], legs = []; for (let i = 0; i < T.N; i++) { const o = -T.bl[i]; legs.push([T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i * T.ds]); }
  const legWall = (x, z, s) => s - T.startS >= LEG_WALL[0] && s - T.startS <= LEG_WALL[1] && legs.some(([a, b, q]) => q - s > 15 && (a - x) ** 2 + (b - z) ** 2 < 0.36);   // (the barrier's line of the leg above: samples T.ds apart, at most 0.6 m from one)
  const BOULDERS = [[2098.5, 2106, 1, 15.7], [2357, 2371, 1, 11.2], [3283, 3288, 1, 13.8], [3328.5, 3333.5, 1, 15.6], [4680.5, 4685.5, 1, 13.4], [4716, 4721, 1, 11.2], [4835, 4843.5, 1, 11.5]];   // [from, to (m after the start line), side, its face from the road's middle]
  const inBld = (x, z, w) => blds.some(B => { if (B.wall !== w) return false; const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
  for (let s = 0; s <= T.len - 0.5; s += STEP) {
    const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), near = Math.min(T.N - 1, Math.round(f));
    const px = L(T.px), pz = L(T.pz), nx = L(T.nx), nz = L(T.nz), hy = L(T.hy), row = { bar: [L(T.bl), L(T.br)], rail: [false, false], house: [null, null], wall: [null, null], hill: [null, null] };
    // (a house's corner may stand between two of the lines across the road, 2.5 m apart: four more lines, up to half way to the next ones)
    const across = [-1.25, -0.625, 0, 0.625, 1.25].map(e => { const g = Math.min(T.N - 1.001, Math.max(0, (s + e) / T.ds)), j = Math.floor(g), M = (A) => A[j] + (A[j + 1] - A[j]) * (g - j); return [M(T.px), M(T.pz), M(T.nx), M(T.nz)]; });
    for (const sd of [-1, 1]) { const k = sd > 0 ? 1 : 0, gh = (o) => G(px + nx * sd * o, pz + nz * sd * o) - hy;
      row.rail[k] = W.barKind(near, sd) === 0;
      for (const [a, b, bs, face] of BOULDERS) if (sd === bs && s - T.startS >= a && s - T.startS <= b) row.wall[k] = face;
      for (let o = row.bar[k]; o <= T.w + 18.001; o += 0.25) {
        const inB = (w) => across.some(([ax, az, mx, mz]) => inBld(ax + mx * sd * o, az + mz * sd * o, w));
        if (row.wall[k] == null && inB(true)) row.wall[k] = o;
        if (row.house[k] == null && (inB(false) || (sd < 0 && legWall(px + nx * sd * o, pz + nz * sd * o, s)))) row.house[k] = o;
        if (row.hill[k] == null && o <= T.w + 11.001) { const h = gh(o); if (h >= 1 || (h >= 0.5 && gh(o + 1) - h >= 0.35)) row.hill[k] = o; } } }
    rows.push(row);
  }
  return { rows, S0: T.startS, w: T.w };
}

// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
export function runsOf({ rows, S0, w }) {
  const n = rows.length, runs = [], bar = (k, j) => rows[j].bar[k];
  const line = (k, f, g, cap) => { const A = rows.map((r, j) => { const v = f(r, k, j); return v == null ? INF : v; });
    for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = A[j - d] + STEP * g; if (v < A[j] && (!cap || v <= bar(k, j) + 3.5)) A[j] = v; }
    return A; };
  for (const k of [0, 1]) {
    const R = line(k, (r) => r.rail[k] ? r.bar[k] : null, 1, true), H = line(k, (r) => r.house[k], 0.5), D = line(k, (r) => r.wall[k], 1), B = line(k, (r) => r.hill[k], 0.5); let cur = null;
    for (let j = 0; j < n; j++) { const v = Math.min(R[j], H[j], D[j], B[j]);
      if (v <= w + FAR) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(v * 10)); } else cur = null; } }
  return runs.filter(r => r[2].length >= 2);
}
export const fileRuns = () => { const m = /^    rock: (\[.*\]),$/m.exec(fs.readFileSync(FILE, 'utf8')); return m ? JSON.parse(m[1]) : null; };
// how far apart two sets of runs are, in metres (a point only in one of them: up to where the lines end, w + FAR)
export function apart(a, b, w) {
  const put = (R) => { const M = new Map(); for (const [sd, m, A] of R) A.forEach((v, j) => M.set(sd + ':' + Math.round((m + j * STEP) * 2) / 2, v / 10)); return M; }, A = put(a), B = put(b); let worst = 0;
  for (const key of new Set([...A.keys(), ...B.keys()])) worst = Math.max(worst, Math.abs((A.get(key) ?? w + FAR) - (B.get(key) ?? w + FAR)));
  return worst;
}

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const srv = await serve(ROOT), browser = await launch(); let raw;
  try {
    const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11 });
    await page.goto(srv.base + '/index.html?proga=canaries&nacin=kronometer&t=0.5');
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
    raw = await page.evaluate(probe, STEP);
  } finally { await browser.close(); srv.close && srv.close(); }
  const runs = runsOf(raw), sum = (f) => [0, 1].map(k => raw.rows.filter(r => f(r, k)).length * STEP).join(' / '), near = (v) => v != null;
  console.log(`left / right, m of ${(raw.rows.length * STEP).toFixed(0)}: rails ${sum((r, k) => r.rail[k])}, houses ${sum((r, k) => near(r.house[k]))}, slope ${sum((r, k) => near(r.hill[k]))}, any ${sum((r, k) => r.rail[k] || near(r.house[k]) || near(r.hill[k]))}; ${runs.length} runs`);
  const old = fileRuns();
  if (!old) { console.error('js/tracks/canaries.js: no rock line'); process.exitCode = 2; }
  else if (process.argv.includes('--check')) { const d = apart(runs, old, raw.w), ok = d <= 0.3; console.log(`${ok ? 'OK' : 'FAIL js/tracks/canaries.js: the rock line differs'} (${d.toFixed(2)} m)`); process.exitCode = ok ? 0 : 1; }
  else { fs.writeFileSync(FILE, fs.readFileSync(FILE, 'utf8').replace(/^    rock: \[.*\],$/m, () => '    rock: ' + JSON.stringify(runs) + ',')); console.log('written js/tracks/canaries.js'); }
}
