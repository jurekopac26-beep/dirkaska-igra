// Tianmen, Kitajska: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/tianmen.js; Track.rock and
// Race._offRoad in js/core.js; K1734, the user's decision of 31. 12. 2026: no invisible fence where the road has none, a car too far off the road is
// put back on it, as on Killar and Isuna). Only what is drawn holds a car:
//   - the steel rails, the hairpins' concrete blocks, the low walls under the loop's bridge and its parapets (js/data/ograje.js, kinds 0 and 1), on
//     the barrier's line (bl / br);
//   - the race day's steel crowd fences and red-and-white water barriers where nothing else stands (js/world-tianmen-dan.js, tianmenDan.last.at);
//   - the houses (def.bld), and the slope of a cut, by Killar's rule (tools/killar-skala.mjs): where the ground is 0.5 m above the road and rises at
//     least 0.35 m in the next metre, or is 1 m above the road (the car keeps the road's height off it: no deeper into the ground), from 1.5 m past
//     the barrier's line to 17 m past the road's edge (as far as a fast car gets before it is put back; so also the bank of a hairpin's upper leg).
//   - inside a hairpin at the latest the middle between its two legs, below the upper one (K1771).
// The line opens outwards at the ends (a rail 1 in 1 for 3 m, a slope or a house 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/tianmen-ovire.mjs            writes the line rock: [...] in js/tracks/tianmen.js (the browser: Playwright's Chromium)
//   node tools/tianmen-ovire.mjs --check    only says how far the file's line is from what is drawn now (exit 1 if more than 0.3 m)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/tianmen.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'tianmen')), S0 = T.startS, n = Math.floor((T.len - 0.5) / STEP) + 1;
const at = (A, s) => { const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); }, bar = (k, s) => at(k ? T.br : T.bl, s);

// the ground as the world has it (relative to the road, every 0.25 m across) and the race day's pieces
const browser = await launch(), srv = await serve(ROOT); let G;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day' }, { width: 640, height: 360 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=tianmen&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  G = await page.evaluate(([n, STEP]) => {
    const T = window.__game.race.track, gh = Render.world.groundH, W = [new Array(n).fill(0), new Array(n).fill(0)];
    for (let j = 0; j < n; j++) {
      const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), px = L(T.px), pz = L(T.pz), nx = L(T.nx), nz = L(T.nz), hy = L(T.hy);
      for (const k of [0, 1]) { const sd = k ? 1 : -1, h = (o) => gh(px + nx * sd * o, pz + nz * sd * o) - hy;
        for (let o = L(k ? T.br : T.bl) + 1.5; o <= T.w + 17.001; o += 0.25) { const a = h(o); if (a >= 1 || (a >= 0.5 && h(o + 1) - a >= 0.35)) { W[k][j] = o; break; } } }
    }
    const l = World.ext.tianmenDan.last.at; return { W, water: l.water, fence: l.fence };
  }, [n, STEP]);
} finally { await browser.close(); srv.close(); }

// what is drawn on or by the barrier's line
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), kind = [T.ogl, T.ogr], none = (k, s) => kind[k][Math.min(T.N - 1, Math.round(s / T.ds))] < 0;
for (const k of [0, 1]) for (let j = 0; j < n; j++) if (!none(k, j * STEP)) R[k][j] = bar(k, j * STEP);
const piece = (k, s, ex) => { for (let j = Math.max(0, Math.ceil((s - 1.6) / STEP)); j <= Math.min(n - 1, Math.floor((s + 1.6) / STEP)); j++) if (none(k, j * STEP)) R[k][j] = Math.min(R[k][j], bar(k, j * STEP) + ex); };
for (const v of G.water) if (v > -47 && v < -36) piece(1, S0 + v, 0.3); else piece(v > 0 ? 1 : 0, S0 + Math.abs(v), 0.3);   // (the pieces are kept as metres after the start line times the side; the row that shuts the road below the start is the only one before the line, on the right)
for (const v of G.fence) piece(v > 0 ? 1 : 0, S0 + Math.abs(v), Math.abs(v) < 100 ? 0.85 : 2.85);   // (0.9 m past the barrier's line at the start, 2.9 m at the finish, behind the flagpoles)
for (const W of R) for (let j = 1; j < n - 1; j++) if (W[j] >= INF && W[j - 1] < INF && W[j + 1] < INF) W[j] = (W[j - 1] + W[j + 1]) / 2;   // (a gap a car does not fit through)
const ease = (W, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!cap || v <= bar(cap - 1, j * STEP) + 3.5)) W[j] = v; } };
// where the drawn line jumps towards the road (341, 1899 m right) the line narrows 1 in 4 before it, at most 1 m from what is drawn: the thin rail is tried at
// the car's corners against its middle, and a car sliding along a jump would come behind it. On the inside of a bend a metre of the road is shorter out at the line
// (3197 m right: a third of it), so the 1 in 4 is measured there, along the line (arc)
const arc = (k, s, d) => { const i = Math.max(3, Math.min(T.N - 4, Math.round(s / T.ds))), h = T.hd[i + 3] - T.hd[i - 3]; return Math.max(0.15, Math.min(1, 1 - (k ? 1 : -1) * Math.atan2(Math.sin(h), Math.cos(h)) / (6 * T.ds) * d)); };
R.forEach((W, k) => { const V = Float64Array.from(W); for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) if (V[j] < INF && V[j - d] < INF) W[j] = Math.max(V[j] - 1, Math.min(W[j], W[j - d] + STEP * 0.25 * arc(k, j * STEP, V[j]))); });
ease(R[0], 1, 1); ease(R[1], 1, 2);
// the slopes and the houses (placed as js/world-tianmen.js places them)
const H = G.W.map(W => Float64Array.from(W, v => v || INF)), blds = [];
for (const [x, z, L0, W0, ang] of T.def.bld || []) {
  const L = Math.min(L0, 30), W = Math.min(W0, 16); if (L < 2.5 || W < 2.5) continue;
  const c = Math.cos(ang), s = Math.sin(ang); let ok = true;
  for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const q = T.query(x + c * u - s * v, z + s * u + c * v, -1); if (Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) < 2) ok = false; }
  if (ok) blds.push({ x, z, c, s, hl: L / 2 + 0.2, hw: W / 2 + 0.2 });
}
const inBld = (x, z) => blds.some(B => { const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
let nBld = 0;
for (let j = 0; j < n; j++) for (const k of [0, 1]) { const s = j * STEP, sd = k ? 1 : -1; for (let o = bar(k, s); o <= T.w + 11.001; o += 0.25) if (inBld(at(T.px, s) + at(T.nx, s) * sd * o, at(T.pz, s) + at(T.nz, s) * sd * o)) { if (o < H[k][j]) { H[k][j] = o; nBld++; } break; } }
// inside a hairpin the bank of the upper leg holds a car no further than the middle between the two legs (never within 0.3 m of the barrier's line): past it the
// nearest road is the upper leg, and the car would jump up to its height at once (43 of 3496 drives off the road) or wedge itself between the two lines (16)
for (const k of [0, 1]) for (let j = 0; j < n; j++) {
  const s = j * STEP, sd = k ? 1 : -1, x = at(T.px, s), z = at(T.pz, s), nx = at(T.nx, s) * sd, nz = at(T.nz, s) * sd, y = at(T.hy, s) + 0.5; let m = INF;
  for (let i = 0; i < T.N; i++) {
    const L = Math.abs(i * T.ds - s); if (L < 8 || L > 120 || T.hy[i] < y) continue;
    const dx = T.px[i] - x, dz = T.pz[i] - z, d = Math.hypot(dx, dz), lat = dx * nx + dz * nz; if (lat > 0 && L >= 1.2 * d) m = Math.min(m, d * d / (2 * lat));
  }
  if (m <= T.w + 10 && m < H[k][j]) H[k][j] = Math.max(m, bar(k, s) + 0.3);
}
ease(H[0], 0.5); ease(H[1], 0.5);
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const h = H[k][j] <= T.w + 17.5 ? H[k][j] : INF, w = Math.min(R[k][j], h);   // (further out than the 10 m too: a fast car gets 0.3 s past them)
  if (w <= T.w + 22) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2) runs.splice(j, 1);
// what is free: metres after the start line, per side
for (const k of [0, 1]) { const L = []; let a = -1; for (let j = 0; j <= n; j++) { const f = j < n && R[k][j] >= INF; if (f && a < 0) a = j; if (!f && a >= 0) { L.push([a, j - 1]); a = -1; } }
  const len = L.reduce((t, [x, y]) => t + (y - x) * STEP, 0); console.log(k ? 'right' : 'left', `no barrier drawn, free now: ${Math.round(len)} m:`, L.map(([x, y]) => `${Math.round(x * STEP - S0)}-${Math.round(y * STEP - S0)}`).join(', ')); }
console.log(`${runs.length} runs, ${nBld} points of houses, ${blds.length} houses`);
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (!old) { console.error('js/tracks/tianmen.js: no rock line'); process.exit(2); }
if (process.argv.includes('--check')) {
  const val = (Q, sd, m) => { for (const [k, a, v] of Q) if (k === sd) { const j = Math.round((m - a) / STEP); if (j >= 0 && j < v.length) return v[j] / 10; } return T.w + 22; }, was = JSON.parse(old[0].replace(/^    rock: /, '').replace(/,$/, ''));
  let worst = 0, w = ''; for (const sd of [-1, 1]) for (let j = 0; j < n; j++) { const m = j * STEP - S0, e = Math.abs(val(was, sd, m) - val(runs, sd, m)); if (e > worst) { worst = e; w = `${sd > 0 ? 'right' : 'left'} ${m.toFixed(1)} m`; } }
  console.log(`${worst <= 0.3 ? 'OK' : 'FAIL'} the file's rock line is within ${worst.toFixed(2)} m of what is drawn now ${w}`); process.exit(worst <= 0.3 ? 0 : 1);
}
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/tianmen.js');
