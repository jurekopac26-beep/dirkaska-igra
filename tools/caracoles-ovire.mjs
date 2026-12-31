// Los Caracoles, Čile: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/caracoles.js; Track.rock
// and Race._offRoad in js/core.js; no invisible fence where the real road has none, a car too far off the road is put back on it, as on Killar
// and Isuna). Only what is drawn holds a car:
//   - the steel guard rails, the bridge's parapets, the two galleries' walls and pillars (js/data/ograje.js, kinds 0 and 1), on the barrier's
//     line (bl / br);
//   - the walls from OpenStreetMap beside the road (js/data/zivice.js, drawn by js/world-zivice.js), a thin line like a rail;
//   - the piers of the railway's bridge over the road (Render.world.caRailBridge);
//   - the walls of the houses (def.bld, placed as js/world-caracoles.js places them: clear of the barrier's line by 1.5 m);
//   - the mountain itself, past the barrier's line where nothing is drawn on it: where the ground is 0.5 m above the road and rises at least
//     0.35 m in the next metre, or 1 m above the road (as tools/killar-skala.mjs: the car keeps the road's height off it, so no deeper into it).
//     Read from the grid the world draws its ground from (World.api.VR.G), so the tool opens the game in Playwright's Chromium.
// The line opens outwards at the ends (a rail 1 in 1 for 3.5 m, a house, a pier and the mountain 1 in 2), so that a car slides along it.
//   node tools/caracoles-ovire.mjs            writes the line rock: [...] in js/tracks/caracoles.js
//   node tools/caracoles-ovire.mjs --check    only compares it (exit 1 if it is more than 0.3 m off)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/caracoles.js'), STEP = 2.5, INF = 1e9;
const srv = await serve(ROOT), browser = await launch();
let D;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=caracoles&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  D = await page.evaluate((STEP) => {
    const T = window.__game.race.track, W = Render.world, Gd = World.api.VR.G, C = World.api.VRC, INF = 1e9;
    const H = (i, j) => { const v = Gd.h[j * Gd.nx + i]; if (v !== v) throw new Error('the ground is not worked out at ' + i + ', ' + j); return v; };
    const G = (x, z) => { const u = (x - Gd.x0) / C, v = (z - Gd.z0) / C, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, h1 = H(i + 1, j), h2 = H(i, j + 1); if (a + b <= 1) { const h = H(i, j); return h + a * (h1 - h) + b * (h2 - h); } const h = H(i + 1, j + 1); return h + (1 - a) * (h2 - h) + (1 - b) * (h1 - h); };
    const blds = [];
    for (const [x, z, L0, W0, ang, , , name] of T.def.bld) { const L = name ? L0 : Math.min(L0, 48), B = name ? W0 : Math.min(W0, 26); if (L < 2.5 || B < 2.5) continue;
      const c = Math.cos(ang), s = Math.sin(ang), clear = (L, B) => [[0, 0], [-L / 2, -B / 2], [L / 2, -B / 2], [L / 2, B / 2], [-L / 2, B / 2]].every(([u, v]) => { const q = World.api.vrNear(x + c * u - s * v, z + s * u + c * v); return !(q.i >= 0 && q.dd < 1.5); });
      if (clear(L, B)) { const f = clear(L0, W0); blds.push({ x, z, c, s, hl: (f ? L0 : L) / 2 + 0.2, hw: (f ? W0 : B) / 2 + 0.2 }); } }
    const inBld = (x, z) => blds.some(B => { const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
    const piers = W.caRailBridge ? W.caRailBridge.piers : [];
    const zid = []; for (const [, , P] of (window.ZIVICE || {})[T.def.id] || []) for (let i = 0; i + 3 < P.length; i += 2) zid.push([P[i], P[i + 1], P[i + 2] - P[i], P[i + 3] - P[i + 1]]);
    const n = Math.floor((T.len - 0.5) / STEP) + 1, R = [[], []], Z = [[], []], S = [[], []], B = [[], []];
    for (let j = 0; j < n; j++) {
      const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), px = L(T.px), pz = L(T.pz), nx = L(T.nx), nz = L(T.nz), hy = L(T.hy);
      for (const sd of [-1, 1]) {
        const k = sd > 0 ? 1 : 0, b = L(k ? T.br : T.bl), drawn = W.barKind(Math.min(T.N - 1, Math.round(f)), sd) >= 0, gh = (o) => G(px + nx * sd * o, pz + nz * sd * o) - hy;
        let z = INF;   // (the nearest wall's face on this line across the road, 0.2 m: half its thickness)
        for (const [ax, az, ex, ez] of zid) { const ux = nx * sd, uz = nz * sd, det = ux * -ez + ex * uz; if (Math.abs(det) < 1e-9) continue; const rx = ax - px, rz = az - pz, o = (rx * -ez + ex * rz) / det, u = (ux * rz - uz * rx) / det; if (u >= 0 && u <= 1 && o > T.w && o <= T.w + 11) z = Math.min(z, o - 0.2); }
        B[k].push(b); R[k].push(drawn ? b : INF); Z[k].push(z); let s = INF;
        for (let o = b; o <= T.w + 11.001; o += 0.25) { const x = px + nx * sd * o, z = pz + nz * sd * o;
          if (inBld(x, z) || piers.some(p => Math.hypot(x - p.x, z - p.z) < 1)) { s = o; break; }
          if (!drawn) { const h = gh(o); if (h >= 1 || (h >= 0.5 && gh(o + 1) - h >= 0.35)) { s = o; break; } } }
        S[k].push(s);
      }
    }
    return { n, R, Z, S, B, w: T.w, S0: T.startS };
  }, STEP);
} finally { await browser.close(); srv.close(); }
const { n, R, Z, S, B, w, S0 } = D;
const ease = (W, g, bar) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!bar || v <= bar[j] + 3.5)) W[j] = v; } };
// (a wall opens for 3.5 m past its own ends: the line it opens from is its nearest point's)
const bars = Z.map(A => A.map((v, j) => { if (v < INF) return v; for (let d = 1; d <= 2; d++) for (const e of [j - d, j + d]) if (A[e] < INF) return A[e]; return -INF; }));
for (const k of [0, 1]) { ease(R[k], 1, B[k]); ease(S[k], 0.5); ease(Z[k], 1, bars[k]); }
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
const far = Math.max(w + 11.5, ...B.flat().filter((b, j) => R.flat()[j] < INF));   // (a rail stands up to 11.5 m from the asphalt on the outside of the bends)
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const v = Math.min(R[k][j], Z[k][j], S[k][j]);
  if (v <= far + 0.01) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(v * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) { const [sd, a, v] = runs[j], k = sd > 0 ? 1 : 0, j0 = Math.round((a + S0) / STEP), rail = v.some((d, i) => Math.min(R[k][j0 + i], Z[k][j0 + i]) < INF);
  if (v.length < 2 || !rail && Math.min(...v) > (w + 10) * 10) runs.splice(j, 1); }   // (a house or the mountain further than 10 m past the edge: the car is put back anyway)
const m = (A, lim) => A.reduce((a, L) => a + L.filter(v => v <= lim).length * STEP, 0);
console.log(`${runs.length} runs: rails, parapets and galleries ${m(R, far)} m, walls ${m(Z, far)} m, the mountain, houses and piers within 10 m of the asphalt ${m(S, w + 10)} m`);
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: (\[.*\]),$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (!old) { console.error('js/tracks/caracoles.js: no rock line'); process.exit(2); }
if (process.argv.includes('--check')) {
  const lay = (X) => { const A = [new Float64Array(n).fill(far), new Float64Array(n).fill(far)]; for (const [sd, a, v] of X) v.forEach((d, j) => { const i = Math.round((a + S0) / STEP) + j; if (i < n) A[sd > 0 ? 1 : 0][i] = d / 10; }); return A; };
  const P = lay(JSON.parse(old[1])), Q = lay(runs); let worst = 0, at = ''; for (const k of [0, 1]) for (let j = 0; j < n; j++) { const e = Math.abs(P[k][j] - Q[k][j]); if (e > worst) { worst = e; at = `${k ? 'right' : 'left'} ${(j * STEP - S0).toFixed(0)} m`; } }
  console.log(`${worst <= 0.3 ? 'OK' : 'FAIL'} the rock line is within ${worst.toFixed(2)} m of what is drawn now ${at}`); process.exit(worst <= 0.3 ? 0 : 1);
}
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/caracoles.js');
