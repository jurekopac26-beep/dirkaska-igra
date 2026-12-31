// Šipka, Bolgarija: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/sipka.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none in reality, a car too far off the road is
// put back on it, as on Killar and Isuna). OpenStreetMap has no guard rail along this road; only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the stone of the spring by the road (def.walls: the line drawn in before it);
//   - the walls of the houses, where the world places them (js/world-prelaz.js: some moved back from the road), to 27 m from the asphalt: a fast car is
//     well past the 10 m before it is put back (0.3 s), and must not be seen inside a house;
//   - the steel guard rail of the hairpin's other leg, met from behind over the ground between the legs, as far out: not through it, onto that leg;
//   - a steep bank, Killar's rule (tools/killar-skala.mjs): where the drawn ground is 0.5 m above the road and rises at least 0.35 m in the next metre,
//     or is 1 m above it (the car keeps the road's height off it: no deeper into the ground, and not over the bank to the next leg of a hairpin); not on the
//     hill of def.hillAt, which the cars drive up (Track.hill).
// The wall at 4.61 km is def.solids. The line opens outwards at the ends (a rail 1 in 1 for 3 m, a house and a bank 1 in 2), so that a car slides along.
// The houses and the bank come from the drawn world, kept in tools/sipka/ovire.json, so that the check needs no browser.
//   node tools/sipka-ovire.mjs --izmeri   measures them anew (the browser: Playwright's Chromium), writes tools/sipka/ovire.json, then as below
//   node tools/sipka-ovire.mjs            writes the line rock: [...] in js/tracks/sipka.js
//   node tools/sipka-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/sipka.js'), DATA = path.join(ROOT, 'tools/sipka/ovire.json'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'sipka')), S0 = T.startS;
const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };

if (process.argv.includes('--izmeri')) {
  const { serve, launch, openGame } = await import('../tests/browser/lib.mjs'), srv = await serve(ROOT), browser = await launch();
  try {
    const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11, context: { serviceWorkers: 'block' } });   // (else the script comes from the service worker's cache, past the route)
    await page.route(/\/js\/world-prelaz\.js/, (r) => { const t = fs.readFileSync(path.join(ROOT, 'js/world-prelaz.js'), 'utf8'), u = t.replace('if (L.pre) L.pre(', 'window.__blds = blds; if (L.pre) L.pre('); if (u === t) throw new Error('js/world-prelaz.js: the houses are not where they were'); return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: u }); });
    await page.goto(srv.base + '/index.html?proga=sipka&t=0.5');
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done && typeof Render !== 'undefined' && Render.world && Render.world.hillProbe && window.__blds, null, { timeout: 80000 });
    const m = await page.evaluate(([n, STEP]) => {
      const T = window.__game.race.track, P = Render.world.hillProbe, bank = [];
      for (const sd of [-1, 1]) for (let j = 0; j < n; j++) { const i = Math.min(T.N - 1, Math.round(j * STEP / T.ds)), b = (sd > 0 ? T.br : T.bl)[i], g = (o) => P.g(i, sd, o);
        if (T.def.hillAt.some(h => h[2] === sd && i * T.ds - T.startS > h[0] - 12 && i * T.ds - T.startS < h[1] + 12)) continue;
        for (let o = b + 1.5; o <= T.w + 11.001; o += 0.25) { const h = g(o); if ((h >= 0.5 && g(o + 1) - h >= 0.35) || h >= 1) { bank.push([sd, j, +o.toFixed(2)]); break; } } }
      const near = (b) => T.query(b.x, b.z, -1), r = (v) => +v.toFixed(3);
      return { hise: window.__blds.filter(b => Math.abs(near(b).d) < 45).map(b => [r(b.x), r(b.z), r(b.L), r(b.W), r(b.ang)]), breg: bank };
    }, [n, STEP]);
    fs.writeFileSync(DATA, JSON.stringify(m) + '\n'); console.log(`measured: ${m.hise.length} houses, ${m.breg.length} places with a bank`);
  } finally { await browser.close(); srv.close && srv.close(); }
}
const { hise, breg } = JSON.parse(fs.readFileSync(DATA, 'utf8'));
// the rails and the spring
const FAR = 27, line2 = () => [0, 1].map(() => new Float64Array(n).fill(INF)), R = line2(), H = line2(), B = line2(), kind = [T.ogl, T.ogr];
for (const k of [0, 1]) for (let j = 0; j < n; j++) {
  const s = j * STEP, m = s - S0; let rail = false;
  for (let i = Math.max(0, Math.ceil((s - STEP) / T.ds)); i < T.N && i * T.ds < s + STEP; i++) if (kind[k] && kind[k][i] === 0) rail = true;   // (both points round a sample with a rail: the rail is solid to its very end)
  if (rail || (T.def.walls || []).some(w => w[2] === (k ? 1 : -1) && m >= w[0] && m <= w[1])) R[k][j] = bar(k, s);
}
const ease = (W, g, k) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (k === undefined || v <= bar(k, j * STEP) + 3.5)) W[j] = v; } };
const legs = [];   // the drawn rails' pieces in the plan: [x, z, x, z, sample]
for (const k of [0, 1]) for (let i = 0; i < T.N - 1; i++) if (kind[k] && kind[k][i] === 0 && kind[k][i + 1] === 0) { const A = k ? T.br : T.bl, p = (m) => [T.px[m] + T.nx[m] * (k ? 1 : -1) * A[m], T.pz[m] + T.nz[m] * (k ? 1 : -1) * A[m]]; legs.push([...p(i), ...p(i + 1), i]); }
// the houses and the bank
const blds = hise.map(([x, z, L, W, a]) => ({ x, z, c: Math.cos(a), s: Math.sin(a), hl: L / 2 + 0.2, hw: W / 2 + 0.2 }));
const inBld = (x, z) => blds.some(B => { const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
for (const k of [0, 1]) for (let j = 0; j < n; j++) {
  const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), sd = k ? 1 : -1;
  for (let o = bar(k, j * STEP); o <= T.w + FAR; o += 0.25) if (inBld(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o)) { H[k][j] = o; break; }
}
// the other leg's rails: where the way straight out from the road first meets one (a rail of the same stretch, up to 20 m along, is in R already)
for (const k of [0, 1]) for (let j = 0; j < n; j++) {
  const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i), sd = k ? 1 : -1, x = L(T.px), z = L(T.pz), ux = L(T.nx) * sd, uz = L(T.nz) * sd;
  for (const [ax, az, bx, bz, m] of legs) { if (Math.abs(m - i) * T.ds < 20) continue;
    const ex = bx - ax, ez = bz - az, D = ux * ez - uz * ex; if (Math.abs(D) < 1e-6) continue;
    const o = ((ax - x) * ez - (az - z) * ex) / D, t = ((ax - x) * uz - (az - z) * ux) / D; if (t >= 0 && t <= 1 && o > T.w && o <= T.w + FAR) H[k][j] = Math.min(H[k][j], o); }
}
for (const [sd, j, o] of breg) { const W = B[sd > 0 ? 1 : 0]; W[j] = Math.min(W[j], o); }
for (const k of [0, 1]) { ease(R[k], 1, k); ease(H[k], 0.5); ease(B[k], 0.5); }
// from the end of a rail to the wall of a house further out: no steeper than a thin line can hold (a car past the rail's end would come in behind it, where only the rail counts); only past the 10 m, where the car is put back anyway
for (const k of [0, 1]) for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = Math.min(R[k][j - d], H[k][j - d]) + STEP * 0.5; if (v >= T.w + 10 && v < H[k][j] && H[k][j] <= T.w + FAR + 0.5) H[k][j] = v; }
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const h = H[k][j] <= T.w + FAR + 0.5 ? H[k][j] : INF, w = Math.min(R[k][j], h, B[k][j]), solid = R[k][j] < INF || h < INF;
  if (solid || w <= T.w + 11.5) { if (!cur) { runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur.solid = false; } cur[2].push(Math.round(w * 10)); if (solid) cur.solid = true; } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || (!runs[j].solid && Math.min(...runs[j][2]) > (T.w + 10) * 10)) runs.splice(j, 1);   // (a bank wholly over 10 m past the edge: the car is put back before it; a drawn rail or a house stays)
if (!process.argv.includes('--check')) for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK sipka-ovire' : 'FAIL js/tracks/sipka.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/sipka.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/sipka.js');
