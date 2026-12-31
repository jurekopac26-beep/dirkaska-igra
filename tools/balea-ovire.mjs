// Bâlea, Romunija: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/balea.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none, a car too far off the road is put back
// on it, as on Killar and Isuna). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the railings of the bridges, on both sides (def.bridges, js/world-balea.js decks()), on the same line;
//   - the walls of the buildings by the lake (js/world-balea.js, the material balea-bld): HISE, measured by --meri;
//   - the hill beside the road where the drawn ground is 0.5 m above the road and steep, or 1 m above it: BREG, measured by --meri.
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
const BREG = [[-1,206,[152,142,143]],[-1,217,[157]],[-1,396,[146,149,146,137,136,132,146,135,155,158,145,164,163,158]],[-1,664,[165,161,156,147,143,138,132,127,121,118,113,108,105,101,101,102,103,102,103,104,105,107,109,110,109,110,110,113,116,119,121,124,123,114,118,127,132,121,119,132,139,139,140,148,160]],[-1,854,[151,152,146,148,151,149,118,110,100,98,98,99,100,99,101,97,97,96,98,100,97,96,96,97,94,96,94,96,95,99,98,101,102,107,109,113,114,116,120,120,119,119,119,120,120,119,120,118,117,117,117,116,115,114,114,117,117,117,117,117,117,118,117,116,116,117,117,116,116,119,122,123,123,124,116,117,109,116,123,125,120,112,129,132,140,146]],[-1,1131,[158]],[-1,1155,[155]],[-1,1256,[159,151,157]],[-1,1420,[158]],[-1,1447,[144]],[-1,1586,[152]],[-1,1654,[164,162,159,152,149,144,141,139,132,127,123,120,119,115,113,113,116,122,127,131,137,139,140,142,141,139,140,136,136,132,130,130,130,130,131,130,128,127,126,124,123,123,122,122,120,118,116,113,110,108,108,106,106,108,96,90,89,89,98,108,119,101,95,99,111,127,128,128,125,125,125,128,135]],[-1,2049,[163,163]],[-1,2053,[164,156,162,162,154,155,157]],[-1,2064,[164,162,162]],[-1,2073,[164,163,161,160]],[-1,2084,[161,163,163,162,163]],[-1,2204,[99]],[-1,2207,[163]],[-1,2242,[161,155]],[1,66,[127,143,162]],[1,102,[161]],[1,104,[164]],[1,106,[161,155,153,152,148,145,144,144,142,140,135,135,130,126,124,118,119,120,117,109,94,95,109,117,128,103,111,120,128,132,136,143,160,164]],[1,360,[161]],[1,363,[164,158,154,150,147,146,145,145,142,140,139,141,113,126,132,117,126,140,134,126,140,145,160,161,163,165]],[1,504,[165,160,156,148,142,134,130,125,120,117,112,110,108,105,103,102,102,101,102,103,105,107,110,113,114,119,122,130,137,149,150,157]],[1,537,[160,159,162]],[1,541,[160]],[1,746,[163,162,162,164,162,163,164]],[1,756,[165]],[1,758,[163,162,160,159,157,152,148,143,142,137,137,133,130,131,129,128,128,127,127,127,128,130,132,130,134,132,133,133,133,134,132,132,132,131,129,127,126,125,106,105,110,129,124,122,120,118,116,113,112,109,111,110,135,139,130,131,128,125,140,144,148,156]],[1,993,[165]],[1,997,[144,158,155,151,165,161,157]],[1,1005,[151,155,151]],[1,1010,[161,160,154]],[1,1015,[158,155]],[1,1018,[137,156]],[1,1022,[160,152]],[1,1157,[163,161,157,151,147,139,135,128,125,120,115,112,109,106,106,104,101,100,101,101,101,101,101,102,98,100,99,100,99,102,100,100,99,100,101,101,99,101,101,99,99,101,101,100,101,101,102,102,110,118,134,138,141,134,146,147,149,149,148,148,147,144,142,145,147,145,141,136,151,138,136,139,139,141,143,144,147,150,144,146,151,157,161]],[1,1270,[160,155,150,146,142,141,137,134,137,144,146,150,141,133,140,151,141,139,156,158,139,151,164]],[1,1294,[164]],[1,1652,[122,121]],[1,1664,[144]],[1,1802,[158]],[1,1804,[160,160,159,160,162,163]],[1,1897,[161,156,154,149,150,145,144,143,144,144,145,144,142,143,142,141,142,140,140,137,136,131,128,126,120,117,112,108,106,104,103,101,98,98,97,97,97,97,102,101,100,99,101,100,100,101,98,98,96,97,97,98,99,96,97,95,96,97,97,95,96,98,97,96,96,97,96,94,95,97,98,98,100,104,103,103,101,101,107,110,106,102,100,104,106,111,130,132,137,144,152,161]],[1,2142,[143]]];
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
      // the hill on the drawn ground itself (W.groundH is flat beside the road where the drawn slope already rises from a lower leg to an upper one)
      const tla = [], hit = [], ray = new THREE.Raycaster(), dir = new THREE.Vector3(), from = new THREE.Vector3(), n3 = new THREE.Vector3(); W.root.updateMatrixWorld(true);
      W.root.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && /baleaTla/.test(String(o.material.customProgramCacheKey && o.material.customProgramCacheKey()))) tla.push(o); });
      for (let s = 0; s <= T.len - 0.5; s += STEP) {
        const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => at(A, f, i);
        for (const k of [0, 1]) { const sd = k ? 1 : -1, y = L(T.hy); let w = 0; dir.set(L(T.nx) * sd, 0, L(T.nz) * sd).normalize();
          for (const up of [0.5, 1]) { ray.set(from.set(L(T.px), y + up, L(T.pz)), dir); ray.far = T.w + 11; hit.length = 0;
            for (const o of tla) o.raycast(ray, hit);
            for (const h of hit) { if (up < 1 && Math.abs(n3.copy(h.face.normal).transformDirection(h.object.matrixWorld).y) > 0.943) continue; const o = Math.max(h.distance, L(k ? T.br : T.bl)); if (!w || o * 10 < w) w = Math.round(o * 10); } }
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
