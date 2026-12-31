// Pikes Peak (pikes, pikesg): what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/pikes.js and
// pikesg.js; Track.rock and Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none in reality, a car
// too far off the road is put back on it, as on Killar). Only what is drawn holds a car, read from the world as the game builds it:
//   - the steel guard rails (barKind 0 of js/world-pikes.js), on the barrier's line (bl / br);
//   - the foam block walls (barKind.foam), just in front of that line (the asphalt road only);
//   - the catch fences in front of the spectators (pkMod.nets), 1.7 m past it (the asphalt road only).
// None on a hill (Track.hill has its own soft limit). The line opens outwards at the ends (1 in 1 for 3 m), so that a car behind it slides along and
// does not jump. The two roads have different rails, so each file has a rock line of its own.
//   node tools/pikes-ovire.mjs            writes the line rock: [...] in both files
//   node tools/pikes-ovire.mjs --check    only compares it (exit 1 if it differs)
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { serve, launch, openGame, REPO } from '../tests/browser/lib.mjs';

const STEP = 2.5, INF = 1e9, NET = 1.7, IDS = ['pikes', 'pikesg'], RE = /^    rock: \[.*\],$/m, fileOf = (id) => path.join(REPO, 'js/tracks', id + '.js');
export const fileLine = (id) => { const m = RE.exec(fs.readFileSync(fileOf(id), 'utf8')); return m ? m[0] : null; };

// in the page: per side and sample the barrier's line and what is drawn on it (1 a rail or foam), the hills, the catch fences' panels
export function probe() {
  const T = window.__game.race.track, W = Render.world, bk = W.barKind, M = W.pkMod;
  return { n: T.N, ds: T.ds, len: T.len, startS: T.startS, w: T.w, bar: [Array.from(T.bl), Array.from(T.br)], hill: T.hill ? T.hill.on.map(a => Array.from(a)) : null,
    on: [-1, 1].map((sd, k) => Array.from(T.bl, (_, i) => (bk(i, sd) === 0 || (bk.foam && bk.foam[k][i]) ? 1 : 0))), nets: (M && M.nets) || [] };
}

// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
export function rock(P) {
  const n = Math.floor((P.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = P.bar[k], f = s / P.ds, i = Math.min(P.n - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); }, runs = [];
  for (const k of [0, 1]) {
    const R = new Float64Array(n).fill(INF), at = (A, s) => A[k][Math.min(P.n - 1, Math.round(s / P.ds))];
    for (let j = 0; j < n; j++) { const s = j * STEP; if (P.hill && at(P.hill, s)) continue;
      if (at(P.on, s)) R[j] = bar(k, s); else if (P.nets.some(([sd, a, b]) => (sd > 0 ? 1 : 0) === k && s >= a - STEP / 2 && s <= b + STEP / 2)) R[j] = bar(k, s) + NET; }
    for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = R[j - d] + STEP; if (v < R[j] && v <= bar(k, j * STEP) + 3.5) R[j] = v; }
    let cur = null; for (let j = 0; j < n; j++) if (R[j] < INF) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - P.startS).toFixed(1), []]); cur[2].push(Math.round(R[j] * 10)); } else cur = null;
  }
  return runs.filter(r => r[2].length > 1);
}
export const line = (runs) => '    rock: ' + JSON.stringify(runs) + ',';

export async function read(browser, base) {
  return Promise.all(IDS.map(async (id) => { const { page } = await openGame(browser, base + '/index.html', { quality: 'high', camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11 });
    await page.goto(base + `/index.html?proga=${id}&t=0.5`);
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done && typeof Render !== 'undefined' && Render.world && Render.world.barKind, null, { timeout: 300000 });
    const r = await page.evaluate(probe); await page.close(); return r; }));
}

if (path.resolve(process.argv[1] || '') === url.fileURLToPath(import.meta.url)) {
  const srv = await serve(REPO), browser = await launch(), check = process.argv.includes('--check'); let rs, code = 0;
  try { rs = await read(browser, srv.base); } finally { await browser.close(); srv.close && srv.close(); }
  rs.forEach((P, k) => { const id = IDS[k], runs = rock(P), ln = line(runs), old = fileLine(id), m = (sd) => runs.filter(r => r[0] === sd).reduce((a, r) => a + (r[2].length - 1) * STEP, 0);
    console.log(`${id}: ${runs.length} runs, left ${m(-1)} m, right ${m(1)} m, ${P.nets.length} panels of catch fence`);
    if (check) { if (old !== ln) { console.log(`FAIL js/tracks/${id}.js: the rock line differs (node tools/pikes-ovire.mjs writes it)`); code = 1; } else console.log('OK ' + id); return; }
    if (!old) { console.log(`FAIL js/tracks/${id}.js: no rock line`); code = 2; return; }
    const f = fileOf(id); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(RE, () => ln)); console.log('written ' + id); });
  process.exit(code);
}
