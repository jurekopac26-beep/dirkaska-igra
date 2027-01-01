// Chapman's Peak: what still stops a car beside the road without an invisible fence (def.unfenced and def.rock in js/tracks/chapman.js;
// Track.rock and Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where the real road has none, a car too
// far off the road is put back on it, as on Killar and Isuna). The line holds:
//   - what is drawn: the low sandstone walls (along the whole edge towards the sea but at the lay-bys, the side roads and the hills: the user's
//     decision of 31. 12. 2026) and the steel rail (Render.world.barKind of js/world-chapman.js), on the barrier's line (bl / br);
//   - the parapets of the bridge (def.bridges; without them a car would go over the edge there, Track.fallAt), 0.4 m outside that line;
//   - the ground itself where it is a cut: 1 m above the road, or 0.5 m and rising steeply (as tools/killar-skala.mjs; not on the hills of
//     def.hills, which the car climbs to their own soft limit);
//   - the edge of a drop: where within the reach of a car (def.unfenced, its first number) the ground falls more than DROP below the road and no
//     wall is drawn, the barrier's line stays, so that no car falls or hangs over it (nowhere since the low wall stands there: 0 m).
// The reach is 13.5 m from the road's edge, as far as the low wall ever stands (20 m from the middle): a car leaning on it is not put back.
// The walls at the lay-bys' outer edges stand over 20 m from the road's middle, past the reach: the car is put back before them.
//   node tools/chapman-ovire.mjs            writes the line rock: [...] in js/tracks/chapman.js (the browser: Playwright's Chromium)
//   node tools/chapman-ovire.mjs --check    only compares it with the world drawn now (exit 1 if more than 0.3 m apart)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/chapman.js'), STEP = 2.5, DROP = 1.2, INF = 1e9;
const srv = await serve(ROOT), browser = await launch();
let R;
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=chapman&nacin=kronometer&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done && Render.world && Render.world.hillProbe, null, { timeout: 300000 });
  R = await page.evaluate(({ STEP, DROP }) => {
    const T = window.__game.race.track, W = Render.world, g = W.hillProbe.g, out = [], BR = T.def.bridges[0];
    for (let s = 0; s <= T.len - 0.5; s += STEP) {
      const f = s / T.ds, i = Math.min(T.N - 1, Math.round(f)), m = s - T.startS, row = { drawn: [0, 0], cut: [0, 0], drop: [0, 0], bar: [0, 0] };
      for (const k of [0, 1]) {
        const sd = k ? 1 : -1, A = k ? T.br : T.bl, a = Math.min(T.N - 2, Math.floor(f)), b = A[a] + (A[a + 1] - A[a]) * (f - a); row.bar[k] = b;
        if (m >= BR[0] - 6 && m <= BR[1] + 4) { row.drawn[k] = b + 0.4; continue; }
        if (W.barKind(i, sd) >= 0) { row.drawn[k] = b; continue; }
        if (T.hill.on[k][i]) continue;
        const x = T.px[i] + T.nx[i] * sd * b, z = T.pz[i] + T.nz[i] * sd * b, q = T.query(x, z, -1); if (q.k >= 0) continue;   // (the mouth of a side road)
        for (let o = b; o <= T.w + T.unf[0] + 0.001; o += 0.25) {
          const h = g(i, sd, o);
          if (h < -DROP) { row.drop[k] = b; break; }
          if (o >= b + 0.5 && (h >= 1 || (h >= 0.5 && g(i, sd, o + 1) - h >= 0.35))) { row.cut[k] = o; break; }
        }
      }
      out.push(row);
    }
    return { rows: out, S0: T.startS, w: T.w, far: T.w + T.unf[0] + 1.5 };
  }, { STEP, DROP });
} finally { await browser.close(); srv.close(); }

// what is drawn ends as on the road, the line opening outwards 1 in 1 for 3.5 m (a car behind it slides along and does not jump); the ground 1 in 2
const n = R.rows.length, runs = [], len = { drawn: [0, 0], cut: [0, 0], drop: [0, 0] };
for (const k of [0, 1]) {
  const line = (key) => R.rows.map(r => r[key][k] || INF), bar = (j) => R.rows[j].bar[k];
  for (let j = 0, a = 0; j <= n; j++) if (j === n || !R.rows[j].cut[k]) { if (j - a < 3) for (let l = a; l < j; l++) R.rows[l].cut[k] = 0; a = j + 1; }   // (a lump of one or two samples, by the mouths: no cut)
  const D = R.rows.map(r => r.drawn[k] || r.drop[k] || INF), G = line('cut');
  for (const key in len) len[key][k] = R.rows.filter(r => r[key][k]).length * STEP;
  for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) {
    const v = D[j - d] + STEP, u = G[j - d] + STEP / 2;
    if (v < D[j] && v <= bar(j) + 3.5) D[j] = v;
    if (u < G[j]) G[j] = u;
  }
  let cur = null;
  for (let j = 0; j < n; j++) { const v = Math.min(D[j], G[j]); if (D[j] < INF || v <= R.far) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - R.S0).toFixed(1), []]); cur[2].push(Math.round(v * 10)); } else cur = null; }
}
for (const [key, what] of [['drawn', 'drawn'], ['cut', 'cut in the slope'], ['drop', 'edge of a drop']]) console.log(`${what}: left ${len[key][0]} m, right ${len[key][1]} m`);
if (process.argv.includes('-v')) for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const re = /^    rock: (\[.*\]),$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (!old) { console.error('js/tracks/chapman.js: no rock line'); process.exit(2); }
if (process.argv.includes('--check')) {
  const at = (L) => { const M = new Map(); for (const [sd, a, v] of L) v.forEach((x, j) => M.set(sd * 1e6 + Math.round((a + R.S0) / STEP + j), x)); return M; }, A = at(JSON.parse(old[1])), B = at(runs);
  let far = 0; for (const key of new Set([...A.keys(), ...B.keys()])) { const a = A.get(key), b = B.get(key); if (a == null || b == null || Math.abs(a - b) > 3) far++; }
  console.log(far ? `FAIL js/tracks/chapman.js: the rock line differs at ${far} places` : 'OK'); process.exit(far ? 1 : 0);
}
fs.writeFileSync(FILE, src.replace(re, () => '    rock: ' + JSON.stringify(runs) + ',')); console.log('written js/tracks/chapman.js');
