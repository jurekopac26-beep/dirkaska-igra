// Llogara, Albania: what still stops a car beside the road without an invisible barrier (def.unfenced and def.rock in js/tracks/llogara.js;
// Track.rock and Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none in reality, a car too far
// off the road is put back on it, as on Killar and Isuna). Only what is drawn holds a car, read from the world as the browser builds it:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the houses as placed (js/world-llogara.js, lifeKeep.blds) and the landmarks by the road (a bunker, a fountain ...: MARK);
//   - the ground where it rises steeply (the bank or the masonry wall under the upper leg of a hairpin): the first point past the barrier's line
//     0.5 m or more above the road that rises 0.35 m or more in the next metre, or 1 m above the road (the rule of tools/killar-skala.mjs).
// The line opens outwards at the ends (a rail 1 in 1 for 3 m, the rest 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/llogara-ovire.mjs            writes the line rock: [...] in js/tracks/llogara.js
//   node tools/llogara-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/llogara.js'), STEP = 2.5, INF = 1e9;
const REACH = +/^    unfenced: \[([\d.]+),/m.exec(fs.readFileSync(FILE, 'utf8'))[1];   // (def.unfenced: how far off the road's edge a car is put back)
// half the size of each landmark (m), as js/world-llogara.js builds it
const MARK = { bunker: 1.7, fountain: 1.2, memorial: 1.7, trough: 1.3, monument: 2.1, shrine: 0.3, guide: 0.3, board: 0.9, view: 2.2 };
// the landmarks' places and how far past the barrier's line each stands, as js/world-llogara.js has them (LOOK.pre: [what, x, z, metres])
const WL = fs.readFileSync(path.join(ROOT, 'js/world-llogara.js'), 'utf8'), MARKS = [];
for (const m of WL.matchAll(/(?:for \(const \[x0, z0\] of ([A-Z]+)\) )?\{ const \[x, z, hd, sd\] = besideRoad\((?:x0, z0|([A-Z]+)\[0\], \2\[1\]), ([\d.]+)\); marks\.push\(\['(\w+)'/g)) {
  const c = new RegExp('\\b' + (m[1] || m[2]) + ' = (\\[[-\\d., \\[\\]]+\\])[;,]').exec(WL), v = JSON.parse(c[1]);
  for (const [x, z] of m[1] ? v : [v]) MARKS.push([m[4], x, z, +m[3]]);
}
if (new Set(MARKS.map(m => m[0])).size !== Object.keys(MARK).length) throw new Error('js/world-llogara.js: the landmarks are not where they were');
const srv = await serve(ROOT), browser = await launch();
let D;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=llogara&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  D = await page.evaluate(({ STEP, MARK, MARKS, REACH }) => {
    const T = window.__game.race.track, W = Render.world, G = W.groundH, rows = [];
    const B = W.llogara.lifeKeep.blds.map(([x, z, L, w, a]) => ({ x, z, c: Math.cos(a), s: Math.sin(a), hl: L / 2 + 0.2, hw: w / 2 + 0.2 }));
    const M = MARKS.map(([what, x, z, o]) => {   // (moved out past the barrier's line, as besideRoad does)
      const q = T.query(x, z, -1, {}), sd = q.d >= 0 ? 1 : -1, to = (sd > 0 ? T.br : T.bl)[q.i] + o;
      if (Math.abs(q.d) < to) { x += T.nx[q.i] * (sd * to - q.d); z += T.nz[q.i] * (sd * to - q.d); } return { x, z, r: MARK[what] }; });
    const solid = (x, z) => B.some(b => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c + dz * b.s) <= b.hl && Math.abs(-dx * b.s + dz * b.c) <= b.hw; }) || M.some(m => Math.hypot(x - m.x, z - m.z) <= m.r);
    for (let s = 0; s <= T.len - 0.5; s += STEP) {
      const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)), at = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), px = at(T.px), pz = at(T.pz), nx = at(T.nx), nz = at(T.nz), hy = at(T.hy);
      const row = { b: [at(T.bl), at(T.br)], w: [0, 0], rail: [0, 0] }, near = Math.min(T.N - 1, Math.round(f));
      for (const k of [0, 1]) {
        const sd = k ? 1 : -1, h = (o) => G(px + nx * sd * o, pz + nz * sd * o) - hy, O = k ? T.ogr : T.ogl; if (O && O[near] === 0) row.rail[k] = 1;
        for (let o = row.b[k]; o <= T.w + REACH + 1.001; o += 0.25) { const y = h(o); if (solid(px + nx * sd * o, pz + nz * sd * o) || y >= 1 || (y >= 0.5 && h(o + 1) - y >= 0.35)) { row.w[k] = o; break; } }
      }
      rows.push(row);
    }
    return { rows, S0: T.startS, w: T.w, marks: M.length };
  }, { STEP, MARK, MARKS, REACH });
} finally { await browser.close(); srv.close(); }

const { rows, S0, w: HALF } = D, n = rows.length;
const ease = (W, g, k) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (k === undefined || v <= rows[j].b[k] + 3.5)) W[j] = v; } };
const R = [0, 1].map(k => rows.map(r => r.rail[k] ? r.b[k] : INF)), H = [0, 1].map(k => rows.map(r => r.w[k] || INF));
for (const k of [0, 1]) { ease(R[k], 1, k); ease(H[k], 0.5); }
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const all = [], runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j]);
  if (w <= HALF + REACH + 1.5 || R[k][j] < INF) { if (!cur) all.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
const railed = (r) => { const j0 = Math.round((r[1] + S0) / STEP); return r[2].some((_, q) => R[r[0] > 0 ? 1 : 0][j0 + q] < INF); };
for (const r of all) if (r[2].length > 1 && (railed(r) || Math.min(...r[2]) <= (HALF + REACH) * 10)) runs.push(r);   // (a rail always; a house or a bank none of which is nearer than REACH past the edge: the car is put back anyway)
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
console.log(`${runs.length} runs, ${D.marks} landmarks read`);
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/llogara.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/llogara.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/llogara.js');
