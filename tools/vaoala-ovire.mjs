// Vaoala, Samoa: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/vaoala.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none in reality, a car too far off the road
// is put back on it, as on Killar and Isuna). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the walls of the houses where the world draws them (the shared world moves some of def.bld back from the road, js/world-prelaz.js, so they are
//     read from the running game; the outlines and the wings as in js/world-vaoala.js, GROUNDS and WINGS);
//     up to FAR from the road's edge: past 10 m a fast car goes on for 0.3 s before it is put back, up to 19 m out, and went through the houses there;
//   - the shade houses and the two fruit stalls by the road (SHADE and SHOPS there).
// The line opens outwards at the ends (a rail 1 in 1 for 3 m, a house 1 in 2: at 1 in 1 a fast car got through its corner), so that a car behind it slides along and does not jump.
//   node tools/vaoala-ovire.mjs            writes the line rock: [...] in js/tracks/vaoala.js (the browser: Playwright's Chromium)
//   node tools/vaoala-ovire.mjs --check    only compares it (exit 1 if it differs)
//   node tools/vaoala-ovire.mjs --rails    without the browser: every sample of a drawn rail is held on the barrier's line or before it (tests/vaoala.test.js)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/vaoala.js'), WFILE = path.join(ROOT, 'js/world-vaoala.js'), STEP = 2.5, INF = 1e9, FAR = 20;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'vaoala')), S0 = T.startS, src0 = fs.readFileSync(WFILE, 'utf8');
const list = (name) => { const m = new RegExp('const ' + name + ' = (\\[[\\s\\S]*?\\]);\\n').exec(src0); if (!m) throw new Error('js/world-vaoala.js: no ' + name); return JSON.parse(m[1].replace(/,(\s*\])/g, '$1')); };
const GROUNDS = list('GROUNDS'), WING = new Map(list('WINGS').map(w => [w[0] + ',' + w[1], w])), SHADE = list('SHADE'), SHOPS = list('SHOPS');

if (process.argv.includes('--rails')) {
  let miss = 0, all = 0;
  for (const [A, B, k] of [[T.ogl, T.bl, 0], [T.ogr, T.br, 1]]) for (let i = 0; i < T.N; i++) if (A[i] === 0) { all++; const w = T.rock[k][i]; if (!(w > 0 && w < B[i] + 0.4)) miss++; }
  console.log(all && !miss ? 'OK' : `FAIL js/tracks/vaoala.js: ${miss} of ${all} rail samples not held by the rock line`); process.exit(all && !miss ? 0 : 1);
}
// the houses as the world has them when it hands them to js/world-vaoala.js (L.pre; no service worker, which would serve the file past the route)
const { serve, launch, openGame } = await import('../tests/browser/lib.mjs');
const browser = await launch(), srv = await serve(ROOT);
let houses;
try {
  const { page } = await openGame({ newPage: (o) => browser.newPage({ ...o, serviceWorkers: 'block' }), newContext: (o) => browser.newContext({ ...o, serviceWorkers: 'block' }) }, srv.base + '/index.html', { quality: 'low', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  await page.route(/js\/world-vaoala\.js/, r => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: src0 + ';(() => { const L = World.api.PL_LOOK.vaoala, p = L.pre; L.pre = function (o) { window.__hise = o.blds.map(b => [b.x, b.z, b.L, b.W, b.ang]); return p.call(this, o); }; })();' }));
  await page.goto(srv.base + '/index.html?proga=vaoala&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  houses = await page.evaluate(() => window.__hise);
} finally { await browser.close(); await srv.close(); }
if (!houses || !houses.length) throw new Error('no houses read from the game');

const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
// the rails
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), kind = [T.ogl, T.ogr];
for (const k of [0, 1]) for (let j = 0; j < n; j++) { const s = j * STEP, i = Math.floor(s / T.ds); if ([i - 1, i, i + 1, i + 2].some(q => Math.abs(q * T.ds - s) < STEP && kind[k][q] === 0)) R[k][j] = bar(k, s); }   // (a step past both ends: the last post too)
const ease = (W, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!cap || v <= bar(cap - 1, j * STEP) + 3.5)) W[j] = v; } };
ease(R[0], 1, 1); ease(R[1], 1, 2);
// the houses, the shade houses, the stalls
const boxes = [], box = (x, z, L, W, ang) => boxes.push({ x, z, c: Math.cos(ang), s: Math.sin(ang), hl: L / 2 + 0.2, hw: W / 2 + 0.2 });
for (const [x, z, L, W, ang] of houses) {
  if (GROUNDS.some(p => Math.hypot(x - p[0], z - p[1]) < 5)) continue;
  const w = WING.get(x + ',' + z), c = Math.cos(ang), s = Math.sin(ang);
  if (w) for (let i = 2; i < w.length; i += 4) box(x + c * w[i] - s * w[i + 1], z + s * w[i] + c * w[i + 1], w[i + 2], w[i + 3], ang); else box(x, z, L, W, ang);
}
for (const p of SHADE) box((p[0] + p[4]) / 2, (p[1] + p[5]) / 2, Math.hypot(p[2] - p[0], p[3] - p[1]), Math.hypot(p[6] - p[0], p[7] - p[1]), Math.atan2(p[3] - p[1], p[2] - p[0]));
for (const [bx, bz] of SHOPS) {   // (as js/world-vaoala.js puts them: 1.4 m past the barrier's line, 6 m along the road from a checkpoint's board)
  const q = T.query(bx, bz, -1), sd = q.d > 0 ? 1 : -1, cp = T.cpS.find(c => Math.abs(c - q.i * T.ds) < 6), i = cp === undefined ? q.i : Math.round((cp + (q.i * T.ds < cp ? -6 : 6)) / T.ds), o = sd * ((sd > 0 ? T.br : T.bl)[i] + 1.4);
  box(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, 2.8, 1.5, T.hd[i]);
}
const inBox = (x, z) => boxes.some(B => { const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
const H = [0, 1].map(() => new Float64Array(n).fill(INF)), F = [0, 1].map(() => new Float64Array(n).fill(INF));   // (F: the ones past 11 m)
for (let j = 0; j < n; j++) for (const sd of [-1, 1]) {   // (the nearest within half a step along the road, so that a short one is not missed between two)
  for (const e of [-1, 0, 1]) {
    const f = Math.max(0, j * STEP + e * STEP / 2) / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), k = sd > 0 ? 1 : 0;
    for (let o = T.w + 2; o <= T.w + FAR + 0.001; o += 0.25) if (inBox(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o)) { const A = o <= T.w + 11.001 ? H : F; A[k][j] = Math.min(A[k][j], o); break; }
  }
}
ease(H[0], 0.5); ease(H[1], 0.5);
// (a far wall opens outwards for 5 m along the road only, so that no line stands where there is no house)
for (const k of [0, 1]) { const A = Float64Array.from(F[k]); for (let j = 0; j < n; j++) for (const e of [-2, -1, 1, 2]) if (A[j + e] < INF) F[k][j] = Math.min(F[k][j], A[j + e] + Math.abs(e) * STEP * 0.5); }
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const near = Math.min(R[k][j], H[k][j]), w = Math.min(near <= T.w + 11.5 ? near : INF, F[k][j]);
  if (w < INF) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2) runs.splice(j, 1);
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/vaoala.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/vaoala.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/vaoala.js');
