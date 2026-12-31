// Bâlea, Romunija: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/balea.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none, a car too far off the road is put back
// on it, as on Killar and Isuna). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the railings of the bridges, on both sides (def.bridges, js/world-balea.js decks()), on the same line;
//   - the walls of the buildings by the lake (js/world-balea.js, the material balea-bld): HISE, measured by --meri;
//   - the hill beside the road where the ground is 0.5 m above the road and rises steeply, or 1 m above it: BREG, measured by --meri.
// Not the bushes, the boulders, the signs, the marshals' things and the people. The line opens outwards at the ends (a rail 1 in 1 for 3 m, the rest
// 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/balea-ovire.mjs            writes the line rock: [...] in js/tracks/balea.js
//   node tools/balea-ovire.mjs --check    only compares it (exit 1 if it differs)
//   node tools/balea-ovire.mjs --meri     measures the hill and the buildings in the drawn world (Playwright's Chromium, ~1 min) and writes BREG and HISE here
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(SELF), '..'), FILE = path.join(ROOT, 'js/tracks/balea.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'balea')), S0 = T.startS;
// measured in the drawn world (--meri): [side (-1 left, 1 right), step of the first (every 2.5 m of the road), [distance from the road's middle, dm; 0: none]]
const BREG = [[-1,396,[149,150]],[-1,401,[134,148,138,146,146,149,164,164,164]],[-1,675,[154,142,138]],[-1,680,[148]],[-1,682,[153]],[-1,685,[159]],[-1,687,[160]],[-1,690,[164,148]],[-1,696,[135,121,124,130,135,126,125,165]],[-1,855,[152,148,149,141,145,120,124,154]],[-1,877,[159,164]],[-1,884,[154,161]],[-1,890,[145,153,158,165]],[-1,898,[148,155,162]],[-1,906,[162]],[-1,910,[155]],[-1,914,[155]],[-1,920,[164]],[-1,922,[156]],[-1,928,[141,122,112,147,147,129,137,136,135,161]],[-1,1681,[160]],[-1,1683,[165]],[-1,1687,[147]],[-1,1690,[158]],[-1,1707,[141,104,106,101,89,101,109,109,119,96,101,111,121,129,142]],[-1,2049,[164,164]],[-1,2055,[164,164,161,161]],[-1,2063,[164]],[-1,2065,[164,164]],[-1,2071,[164]],[-1,2073,[164,164,161,161]],[-1,2082,[164,164,164,164,164,164,164]],[1,102,[162]],[1,115,[163]],[1,119,[156]],[1,124,[118,110,106,100,111,118,120,112,111,121,129,134,136,144,149,156,161,164,164]],[1,360,[161]],[1,375,[118,128,134,118,127,157,157,148,142,147,161]],[1,533,[157,151,158,157,162,161,163]],[1,795,[164,111,121,121,119,125,124,121,119,116,114,114,111,111,111,131,129,131,131,129,126,141,144,149,156]],[1,997,[160,160,157,151,154]],[1,1003,[161,159,156,156,151]],[1,1009,[164,161,161]],[1,1014,[164,159,156]],[1,1018,[164,156]],[1,1022,[161]],[1,1025,[161]],[1,1198,[131,126,129,124,124,131,131,134,136,134,139,141,144,146,149,149,149,149,149,149,144,144,146,149,146,141,136,142,140,138,140,140,143,144,145,147,151]],[1,1282,[147,133,145,153,154,142,156]],[1,1290,[142,152]],[1,1804,[161,161,159,161,164,164]],[1,1956,[151,156,161]],[1,1975,[139,121,106,104,101,106,109,111,131,134,139,144,154,161]]];
const HISE = [[-1,2218,[162,161]],[-1,2224,[115,144]],[1,1869,[148,152]],[1,2263,[110,110,106,106,107,107]],[1,2272,[109,109,108,107,106,105,104,104]],[1,2281,[106,105,104,104]],[1,2288,[105,105,105]]];
if (process.argv.includes('--meri')) { await meri(); process.exit(0); }
const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
// the rails and the bridges' railings
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), kind = [T.ogl, T.ogr];
for (const k of [0, 1]) for (let j = 0; j < n; j++) {
  const s = j * STEP, i0 = Math.max(0, Math.floor((s - STEP) / T.ds) + 1), i1 = Math.min(T.N - 1, Math.ceil((s + STEP) / T.ds) - 1), m = s - S0; let on = false;
  for (let i = i0; i <= i1; i++) if (kind[k][i] === 0) on = true;   // (every sample with a rail lies between two points of the line)
  if (on || T.def.bridges.some(([a, b]) => m >= a - 2 * STEP && m <= b + 2 * STEP)) R[k][j] = bar(k, s);
}
const ease = (W, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!cap || v <= bar(cap - 1, j * STEP) + 3.5)) W[j] = v; } };
ease(R[0], 1, 1); ease(R[1], 1, 2);
// the hill and the buildings
const H = [0, 1].map(() => new Float64Array(n).fill(INF));
for (const [sd, a, v] of [...BREG, ...HISE]) v.forEach((o, q) => { const k = sd > 0 ? 1 : 0; if (o) H[k][a + q] = Math.min(H[k][a + q], o / 10); });
ease(H[0], 0.5); ease(H[1], 0.5);
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w = Math.min(R[k][j], H[k][j]);
  if (w <= T.w + 12) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); if (R[k][j] < INF) cur.rail = 1; } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || !runs[j].rail && Math.min(...runs[j][2]) > (T.w + 10) * 10) runs.splice(j, 1);   // (the hill or a building, none of it nearer than 10 m past the edge: the car is put back anyway)
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/balea.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/balea.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/balea.js');

async function meri() {
  const { serve, launch, openGame } = await import('../tests/browser/lib.mjs'), browser = await launch(), srv = await serve(ROOT);
  try {
    const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day' }, { width: 640, height: 360 }, { seed: 11 });
    await page.goto(srv.base + '/index.html?proga=balea&nacin=kronometer&t=0.5');
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
    const res = await page.evaluate((STEP) => {
      const T = window.__game.race.track, W = Render.world, G = W.groundH, bank = [[], []], at = (A, f, i) => A[i] + (A[i + 1] - A[i]) * (f - i);
      for (let s = 0; s <= T.len - 0.5; s += STEP) {
        const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => at(A, f, i);
        for (const k of [0, 1]) { const sd = k ? 1 : -1, gh = (o) => G(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o) - L(T.hy); let w = 0;
          for (let o = L(k ? T.br : T.bl); o <= T.w + 11.001; o += 0.25) { const h = gh(o); if ((h >= 0.5 && gh(o + 1) - h >= 0.35) || h >= 1) { w = Math.round(o * 10); break; } }
          bank[k].push(w); }
      }
      // the buildings: every edge of their faces, 0.3 to 1.8 m over the ground
      const hise = [0, 1].map(() => new Array(bank[0].length).fill(0)), P = [0, 1, 2].map(() => new THREE.Vector3());
      W.root.updateMatrixWorld(true);
      W.root.traverse(o => { if (!o.isMesh || !o.geometry || Array.isArray(o.material) || !/balea-bld/.test(String(o.material.customProgramCacheKey && o.material.customProgramCacheKey()))) return;
        const p = o.geometry.attributes.position, ix = o.geometry.index, c = ix ? ix.count : p.count;
        for (let t = 0; t < c; t += 3) { for (let q = 0; q < 3; q++) P[q].fromBufferAttribute(p, ix ? ix.getX(t + q) : t + q).applyMatrix4(o.matrixWorld);
          for (let q = 0; q < 3; q++) { const A = P[q], B = P[(q + 1) % 3], m = Math.max(1, Math.ceil(A.distanceTo(B) / 0.4));
            for (let u = 0; u <= m; u++) { const x = A.x + (B.x - A.x) * u / m, y = A.y + (B.y - A.y) * u / m, z = A.z + (B.z - A.z) * u / m, Q = T.query(x, z, -1); if (Q.k >= 0) continue;
              const d = Math.abs(Q.d), k = Q.d > 0 ? 1 : 0; if (d > T.w + 11 || d < (k ? Q.br : Q.bl) - 0.5) continue; const h = y - G(x, z); if (h < 0.3 || h > 1.8) continue;
              const j = Math.round(Q.s / STEP), w = Math.round(d * 10); if (j >= 0 && j < hise[k].length && (!hise[k][j] || w < hise[k][j])) hise[k][j] = w; } } } });
      return { bank, hise };
    }, STEP);
    const runsOf = (A) => { const r = []; for (const k of [0, 1]) { let cur = null; A[k].forEach((w, j) => { if (w) { if (!cur) r.push(cur = [k ? 1 : -1, j, []]); cur[2].push(w); } else cur = null; }); } return r; };
    const b = runsOf(res.bank), h = runsOf(res.hise);
    fs.writeFileSync(SELF, fs.readFileSync(SELF, 'utf8').replace(/^const BREG = \[.*\];$/m, () => 'const BREG = ' + JSON.stringify(b) + ';').replace(/^const HISE = \[.*\];$/m, () => 'const HISE = ' + JSON.stringify(h) + ';'));
    const tell = (n, R) => console.log(n + ': ' + R.map(([sd, a, v]) => `${sd > 0 ? 'R' : 'L'} ${(a * STEP - S0).toFixed(0)}-${((a + v.length - 1) * STEP - S0).toFixed(0)} (${Math.min(...v) / 10})`).join(', '));
    tell('BREG', b); tell('HISE', h);
  } finally { await browser.close(); srv.close(); }
}
