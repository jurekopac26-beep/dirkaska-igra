// Ngorongoro, Tanzanija: what still stops a car beside the road without an invisible barrier (def.unfenced and def.rock in js/tracks/ngorongoro.js;
// Track.rock and Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence, a car too far off the road is put back
// on it, as on Killar and Isuna). Reads the world the game draws (js/world-ngorongoro.js) every 2.5 m along the road, on both sides:
//   - the low dry-stone walls (Render.world.barKind 1), on the barrier's line (bl / br; the wall's face stands 0.15 m past it);
//   - the rangers' huts and the toilets (def.bld, placed as the world places them: clearOf), the timing hut by the start (onSide(sStart - 6, -1, 3.2)), up to 18 m past
//     the road's edge (a fast car is that far out in the 0.3 s before it is put back);
//   - a steep bank, as tools/killar-skala.mjs: the ground 0.5 m above the road and rising at least 0.35 m in the next metre, or 1 m above it, at
//     least 1.5 m past the barrier's line (the car keeps the road's height there: no deeper into the ground).
// The line opens outwards at the ends (a wall 1 in 1 for 3 m, the rest 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/ngorongoro-ovire.mjs            writes the line rock: [...] in js/tracks/ngorongoro.js (the browser: Playwright's Chromium)
//   node tools/ngorongoro-ovire.mjs --check    only compares it (exit 1 if it is more than 0.3 m off)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/ngorongoro.js'), STEP = 2.5, INF = 1e9;
const browser = await launch(), srv = await serve(ROOT);
let D;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=ngorongoro&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  D = await page.evaluate((STEP) => {
    const T = window.__game.race.track, W = Render.world, G = W.groundH, near = World.api.vrNear, B = [], rows = [];
    const add = (x, z, L, Wd, c, s) => B.push({ x, z, c, s, hl: L / 2 + 0.2, hw: Wd / 2 + 0.2 });
    for (const [x0, z0, L0, W0, ang] of T.def.bld) {
      const L = Math.max(4, L0), Wd = Math.max(3.4, W0), r = Math.hypot(L, Wd) / 2, n = near(x0, z0); let x = x0, z = z0;
      if (n.i >= 0) { const i = n.i, sg = Math.sign(n.lat) || 1, need = (sg > 0 ? T.br[i] : T.bl[i]) + r + 1; if (n.d < need) { x += T.nx[i] * sg * (need - n.d); z += T.nz[i] * sg * (need - n.d); } }
      add(x, z, L, Wd, Math.cos(ang), Math.sin(ang));
    }
    { const i = T.idx(T.startS - 6), o = -(T.bl[i] + 3.2); add(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, 4, 2.8, T.tx[i], T.tz[i]); }
    const inB = (x, z) => B.some(b => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c + dz * b.s) <= b.hl && Math.abs(-dx * b.s + dz * b.c) <= b.hw; });
    for (let s = 0; s <= T.len - 0.5; s += STEP) {
      const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)), u = f - i, L = (A) => A[i] + (A[i + 1] - A[i]) * u, px = L(T.px), pz = L(T.pz), nx = L(T.nx), nz = L(T.nz), hy = L(T.hy);
      rows.push([-1, 1].map(sd => {
        const bar = L(sd > 0 ? T.br : T.bl), gh = (o) => G(px + nx * sd * o, pz + nz * sd * o) - hy; let o1 = null;
        for (let o = bar; o <= T.w + 11.001; o += 0.25) { const h = o >= bar + 1.5 ? gh(o) : 0; if (inB(px + nx * sd * o, pz + nz * sd * o) || h >= 1 || (h >= 0.5 && gh(o + 1) - h >= 0.35)) { o1 = o; break; } }
        let hut = null; if (o1 == null) for (let o = T.w + 11; o <= T.w + 18.001; o += 0.25) if (inB(px + nx * sd * o, pz + nz * sd * o)) { hut = o1 = o; break; }   // (a hut a fast car reaches in the 0.3 s before it is put back)
        return { bar, wall: W.barKind(Math.min(T.N - 1, Math.round(f)), sd) === 1, o: o1, hut };
      }));
    }
    return { rows, S0: T.startS, w: T.w };
  }, STEP);
} finally { await browser.close(); await srv.close(); }

const { rows, S0, w } = D, n = rows.length, runs = [];
const ease = (A, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = A[j - d] + STEP * g; if (v < A[j] && (!cap || v <= cap(j))) A[j] = v; } };
for (const k of [0, 1]) {
  const R = rows.map(r => r[k].wall ? r[k].bar : INF), H = rows.map(r => r[k].o == null ? INF : r[k].o), U = rows.map(r => r[k].hut == null ? INF : r[k].hut); let cur = null;
  ease(R, 1, (j) => rows[j][k].bar + 3.5); ease(H, 0.5); ease(U, 0.5);
  // the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
  for (let j = 0; j < n; j++) { const v = Math.min(R[j], H[j]); if (v <= w + 11.5 || (U[j] === v && v <= w + 18)) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(v * 10)); } else cur = null; }
}
for (let j = runs.length - 1; j >= 0; j--) { const [k, m0, V] = runs[j]; if (V.length < 2 || (Math.min(...V) > (w + 10) * 10 && !V.some((v, q) => rows[Math.round((m0 + S0) / STEP) + q][k > 0 ? 1 : 0].hut != null))) runs.splice(j, 1); }   // (none nearer than 10 m past the edge and no hut: the car is put back anyway)
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const re = /^    rock: (\[.*\]),$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (!old) { console.error('js/tracks/ngorongoro.js: no rock line'); process.exit(2); }
if (process.argv.includes('--check')) {
  const was = JSON.parse(old[1]), ok = was.length === runs.length && was.every((r, j) => r[0] === runs[j][0] && Math.abs(r[1] - runs[j][1]) < 0.3 && r[2].length === runs[j][2].length && r[2].every((v, m) => Math.abs(v - runs[j][2][m]) <= 3));
  console.log(ok ? 'OK' : 'FAIL js/tracks/ngorongoro.js: the rock line differs'); process.exit(ok ? 0 : 1);
}
fs.writeFileSync(FILE, src.replace(re, () => '    rock: ' + JSON.stringify(runs) + ',')); console.log('written js/tracks/ngorongoro.js');
