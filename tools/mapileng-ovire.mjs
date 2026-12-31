// Mã Pí Lèng, Vietnam: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/mapileng.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none, a car too far off the road is put back
// on it, as on Killar and Isuna). Read from the world as the game draws it (js/world-mapileng.js; Render.world.groundH), every 2.5 m on both sides:
//   - the low parapets (need[], the mouths cut out of them), on the barrier's line (bl / br);
//   - the coping of the retaining walls over the leg below (bk[], a drop of 4 to 16 m at the barrier's line): nobody falls here, only on Killar;
//   - the slope that goes up beside the road, as tools/killar-skala.mjs has it: 0.5 m above the road and rising 0.35 m in the next metre, or 1 m above it.
//   - the walls of the houses among the landmarks (def.marks: the museum, the café), however far from the road a car gets before it is put back
//     (HREACH: the 10 m, then 0.3 s at speed), the footprint 0.2 m out.
// The line opens outwards at the ends: a house 1 in 1 along its end wall (a car from the side goes round its front, not through it); a parapet 1 in 1 for 3 m (a car behind it slides along and does not jump); as far as the 10 m rule where
// the ground behind its end lies more than 2.4 m below the road (else a car could go round the end and stand in the air); a slope 1 in 2.
//   node tools/mapileng-ovire.mjs            writes the line rock: [...] in js/tracks/mapileng.js (the browser: Playwright's Chromium)
//   node tools/mapileng-ovire.mjs --check    only says how far the file's line is from the world drawn now (exit 1 if more than 0.3 m)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/mapileng.js'), STEP = 2.5, INF = 1e9, REACH = 10, HREACH = 28;
const WORLD = fs.readFileSync(path.join(ROOT, 'js/world-mapileng.js'), 'utf8'), AT = 'nRail += nd.reduce((a, b) => a + b, 0);';
const AH = 'box(gm, x, yb, z, Lb, y + H - yb, Wb, hd, col, col);';
if (WORLD.split(AT).length !== 2 || WORLD.split(AH).length !== 2) throw new Error('js/world-mapileng.js: the parapets or the houses are not where they were');
const browser = await launch(), srv = await serve(ROOT);
let d;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  // the parapets as they are drawn: handed out by the world's own code as it draws them (only in this browser)
  await page.context().route('**/js/world-mapileng.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: WORLD.replace(AH, AH + ' (window.__hs = window.__hs || []).push([x, z, Lb / 2 + 0.2, Wb / 2 + 0.2, Math.cos(hd), Math.sin(hd)]);').replace(AT, AT + ' (window.__par = window.__par || [])[si] = Array.from(nd); window.__bk = bk.map(a => a.map(v => v ? 1 : 0));') }));
  await page.goto(srv.base + '/index.html?proga=mapileng&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  d = await page.evaluate(([STEP, HREACH]) => {
    const T = window.__game.race.track, G = Render.world.groundH, rows = [];
    const inH = (x, z) => (window.__hs || []).some(([hx, hz, a, b, c, s]) => Math.abs((x - hx) * c + (z - hz) * s) <= a && Math.abs((z - hz) * c - (x - hx) * s) <= b);
    for (let s = 0; s <= T.len - 0.5; s += STEP) {
      const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)), u = f - i, L = (A) => A[i] + (A[i + 1] - A[i]) * u, j = u < 0.5 ? i : i + 1;
      const row = { b: [L(T.bl), L(T.br)], held: [], par: [], up: [0, 0], low: [0, 0], house: [0, 0] };
      for (const k of [0, 1]) {
        const sd = k ? 1 : -1, gh = (o) => G(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o) - L(T.hy);
        row.par[k] = window.__par[k][j]; row.held[k] = row.par[k] || window.__bk[k][j];
        for (let o = row.b[k] + 1.5; o <= T.w + 11.001; o += 0.25) { const h = gh(o); if ((h >= 0.5 && gh(o + 1) - h >= 0.35) || h >= 1) { row.up[k] = o; break; } }
        for (let o = row.b[k]; o <= T.w + HREACH; o += 0.1) if (inH(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o)) { row.house[k] = o; break; }
        for (let o = row.b[k] + 0.5; o <= T.w + 10; o += 0.5) row.low[k] = Math.min(row.low[k], gh(o));
      }
      rows.push(row);
    }
    return { rows, S0: T.startS, w: T.w };
  }, [STEP, HREACH]);
} finally { await browser.close(); srv.close(); }

const { rows, S0, w } = d, n = rows.length, runs = [], sum = [0, 0, 0, 0];
for (const k of [0, 1]) {
  const held = rows.map(r => !!r.held[k]), W = held.map((h, j) => h ? rows[j].b[k] : INF), U = rows.map(r => r.up[k] || INF);
  for (let j = 0; j < n; j++) { if (rows[j].par[k]) sum[0] += STEP; else if (held[j]) sum[1] += STEP; else if (rows[j].up[k]) sum[2] += STEP; else sum[3] += STEP; }
  // the ends of the held runs
  const V = W.slice();
  for (const dir of [1, -1]) for (let j = 0; j < n; j++) {
    if (!held[j] || !(j + dir >= 0 && j + dir < n) || held[j + dir]) continue;
    let low = 0; for (let q = 0; q < 6 && held[j - dir * q]; q++) low = Math.min(low, rows[j - dir * q].low[k]);   // (the ground behind its last 12.5 m)
    const out = low < -2.4 ? w + REACH + 0.5 - W[j] : 3;
    for (let q = 1; (q - 1) * STEP < out && j + dir * q >= 0 && j + dir * q < n; q++) V[j + dir * q] = Math.min(V[j + dir * q], W[j] + Math.min(q * STEP, out));
  }
  for (const [a, b, s] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += s) U[j] = Math.min(U[j], U[j - s] + STEP / 2);
  // the houses, 2.5 m past their corners, then opening 1 in 1 for 7.5 m (deeper than a house)
  const H = rows.map(r => r.house[k] || INF), Ho = H.slice();
  for (let j = 0; j < n; j++) if (H[j] < INF) for (let q = -4; q <= 4; q++) if (rows[j + q]) Ho[j + q] = Math.min(Ho[j + q], H[j] + Math.max(0, Math.abs(q) - 1) * STEP);
  // the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
  let cur = null;
  for (let j = 0; j < n; j++) { const o = Math.min(V[j], U[j]) <= w + REACH + 1.5 ? Math.min(V[j], U[j], Ho[j]) : Ho[j]; if (o < INF) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(o * 10)); } else cur = null; }
}
const house = ([sd, a, v]) => v.some((o, j) => { const r = rows[Math.round((a + S0) / STEP) + j]; return r && r.house[sd > 0 ? 1 : 0] > 0; });
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || (Math.min(...runs[j][2]) > (w + REACH) * 10 && !house(runs[j]))) runs.splice(j, 1);   // (none nearer than 10 m past the edge: the car is put back anyway)
console.log(`both sides: parapets ${sum[0]} m, retaining walls' copings ${sum[1]} m, a slope up ${sum[2]} m, free ${sum[3]} m`);
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) {
  if (!old) { console.log('FAIL js/tracks/mapileng.js has no rock line'); process.exit(1); }
  const was = JSON.parse(old[0].replace(/^    rock: /, '').replace(/,$/, '')), at = (R, side, m) => { for (const [sd, a, v] of R) if (sd === side) { const j = Math.round((m - a) / STEP); if (j >= 0 && j < v.length) return v[j] / 10; } return w + REACH + 1.5; };
  let worst = 0, wd = null;
  for (const side of [-1, 1]) for (let j = 0; j < n; j++) { const m = j * STEP - S0, e = Math.abs(at(was, side, m) - at(runs, side, m)); if (e > worst) { worst = e; wd = [side, m]; } }
  console.log(`${worst <= 0.3 ? 'OK' : 'FAIL'} the file's rock line is within ${worst.toFixed(2)} m of the world drawn now${wd ? ` (worst: side ${wd[0]}, ${wd[1].toFixed(1)} m after the start line)` : ''}`);
  process.exit(worst <= 0.3 ? 0 : 1);
}
if (!old) { console.error('js/tracks/mapileng.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/mapileng.js');
