// Savusavu, Fiji: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/savusavu.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where the real road has none, a car too far off the road is
// put back on it, as on Killar and Isuna). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the walls of the houses, where the world draws them (js/world-prelaz.js moves those too near the road, js/world-savusavu.js stands some on
//     their mapped outline), read from the built world in the browser (Playwright's Chromium).
// Houses count out to REACH: a fast car is up to 22 m out before it is put back, and would drive through a house there.
// The line opens outwards at a rail's ends (1 in 1 for 3 m) and before and after a house's front (2 in 1), so that a car slides along it and does not
// jump; at a house only as far out as its back wall, so that no wall stands on the open grass past it. The ground needs no
// line of its own: within 10 m of the asphalt it is nowhere more than 1 m above the road or 2.5 m below it (checked here on every run).
//   node tools/savusavu-ovire.mjs            writes the line rock: [...] in js/tracks/savusavu.js
//   node tools/savusavu-ovire.mjs --check    only compares it (exit 1 if a line differs by more than 0.3 m)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/savusavu.js'), STEP = 2.5, FINE = 0.5, INF = 1e9;
const REACH = 24;   // (metres past the asphalt a car can still get before it is put back: 10 m, then 0.3 s at up to 45 m/s; measured up to 22 m)
const browser = await launch(), srv = await serve(ROOT); let D;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11, context: { serviceWorkers: 'block' } });
  // (the houses of the built world, handed out of js/world-savusavu.js: on their outline, on their rectangle, and the stalls the shared pass keeps)
  const MARK = '  function inPoly(r, x, z) {';
  await page.route(/\/js\/world-savusavu\.js/, async (route) => { const src = fs.readFileSync(path.join(ROOT, 'js/world-savusavu.js'), 'utf8'); if (!src.includes(MARK)) throw new Error('js/world-savusavu.js: inPoly is not where it was');
    await route.fulfill({ contentType: 'text/javascript', body: src.replace(MARK, () => '  { const p1 = L.pre; L.pre = function (k) { p1.call(this, k); window.__hise = { shaped, plain, stalls: k.blds.slice() }; }; }\n' + MARK) }); });
  await page.goto(srv.base + '/index.html?proga=savusavu&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  D = await page.evaluate(([STEP, REACH, FINE]) => {
    const T = window.__game.race.track, G = Render.world.groundH, H = window.__hise, polys = [];
    const rect = (b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), l = b.L / 2, w = b.W / 2; return [[-l, -w], [l, -w], [l, w], [-l, w]].map(([u, v]) => [b.x + c * u - s * v, b.z + s * u + c * v]); };
    for (const { r } of H.shaped) { const p = []; for (let q = 0; q < r.length; q += 2) p.push([r[q], r[q + 1]]); polys.push(p); }
    for (const { b } of H.plain) polys.push(rect(b)); for (const b of H.stalls) polys.push(rect(b));
    const near = polys.filter(p => p.some(([x, z]) => { const q = T.query(x, z, -1); return Math.abs(q.d) < T.w + 50; }));
    // (in a house or up to 0.2 m from its wall)
    const box = near.map(p => [Math.min(...p.map(q => q[0])) - 1, Math.max(...p.map(q => q[0])) + 1, Math.min(...p.map(q => q[1])) - 1, Math.max(...p.map(q => q[1])) + 1]);
    const inside = (x, z) => near.some((p, i) => { const q = box[i]; if (x < q[0] || x > q[1] || z < q[2] || z > q[3]) return false; let c = false, m = 1e9;
      for (let a = 0, b = p.length - 1; a < p.length; b = a++) { const [xa, za] = p[a], [xb, zb] = p[b], dx = xb - xa, dz = zb - za, t = Math.max(0, Math.min(1, ((x - xa) * dx + (z - za) * dz) / (dx * dx + dz * dz || 1)));
        if ((za > z) !== (zb > z) && x < dx * (z - za) / dz + xa) c = !c; m = Math.min(m, Math.hypot(x - xa - dx * t, z - za - dz * t)); }
      return c || m <= 0.2; });
    const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = [[], []], rail = [[], []], house = [[], []], nf = Math.round((n - 1) * STEP / FINE) + 1; let lo = 0, hi = -9;
    for (let j = 0; j < n; j++) {
      const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), i0 = Math.min(T.N - 1, Math.round(f));
      for (const k of [0, 1]) {
        const sd = k ? 1 : -1, og = k ? T.ogr : T.ogl; bar[k].push(L(k ? T.br : T.bl)); rail[k].push(!!og && og[i0] === 0);
        for (let o = T.w; o <= T.w + 10; o += 0.25) { const x = L(T.px) + L(T.nx) * sd * o, z = L(T.pz) + L(T.nz) * sd * o; const y = G(x, z) - L(T.hy); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      }
    }
    for (let j = 0; j < nf; j++) {   // the first house out from the road, every FINE metres along it: [its front, its back] from the road's middle, or null
      const f = j * FINE / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i);
      for (const k of [0, 1]) { const sd = k ? 1 : -1; let h = 0, e = 0;
        for (let o = T.w; o <= T.w + REACH + 0.001; o += 0.25) { const q = inside(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o); if (q) { h = h || o; e = o; } else if (h) break; }
        house[k].push(h ? [h, e] : null); }
    }
    return { n, w: T.w, S0: T.startS, bar, rail, house, lo, hi, count: [H.shaped.length, H.plain.length, H.stalls.length], near: near.length };
  }, [STEP, REACH, FINE]);
} finally { await browser.close(); srv.close(); }

const { n, w, S0, bar } = D;
console.log(`${D.count.reduce((a, b) => a + b, 0)} houses in the world, ${D.near} within 50 m of the asphalt; the ground within 10 m of it ${D.lo.toFixed(1)} to ${D.hi.toFixed(1)} m from the road's height`);
let bad = D.lo < -2.5 || D.hi > 1; if (bad) console.log('FAIL the ground beside the road: too high or too low for a road without a barrier');
const ease = (W, B) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP; if (v < W[j] && v <= B[j] + 3.5) W[j] = v; } };
const walls = (F) => { const W = Array(n).fill(INF), reach = Math.ceil(REACH / 2 / STEP);   // the line of a side's houses: the front, 2 in 1 past FINE metres before and after it, out to the back
  F.forEach((q, i) => { if (!q) return; const m = i * FINE; for (let j = Math.max(0, Math.floor(m / STEP) - reach); j <= Math.min(n - 1, Math.ceil(m / STEP) + reach); j++) { const v = q[0] + 2 * Math.max(0, Math.abs(j * STEP - m) - FINE); if (v <= q[1] && v < W[j]) W[j] = v; } });
  return W; };
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) {
  const R = bar[k].map((b, j) => D.rail[k][j] ? b : INF), H = walls(D.house[k]); ease(R, bar[k]);
  let cur = null; for (let j = 0; j < n; j++) { const v = Math.min(R[j], H[j]); if (v <= w + REACH + 0.5) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(v * 10)); } else cur = null; }
}
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2) runs.splice(j, 1);
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: (\[.*\]),$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (!old) { console.error('js/tracks/savusavu.js: no rock line'); process.exit(2); }
if (process.argv.includes('--check')) {
  const A = JSON.parse(old[1]), same = A.length === runs.length && A.every((a, i) => a[0] === runs[i][0] && a[1] === runs[i][1] && a[2].length === runs[i][2].length && a[2].every((v, j) => Math.abs(v - runs[i][2][j]) <= 3));
  console.log(same ? 'OK the rock line' : 'FAIL js/tracks/savusavu.js: the rock line differs'); process.exit(same && !bad ? 0 : 1);
}
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/savusavu.js'); process.exit(bad ? 1 : 0);
