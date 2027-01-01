// Pikes Peak (pikes, pikesg): what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/pikes.js and
// pikesg.js; Track.rock and Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none in reality, a car
// too far off the road is put back on it, as on Killar). Only what is drawn holds a car, read from the world as the game builds it:
//   - the steel guard rails (barKind 0 of js/world-pikes.js), on the barrier's line (bl / br);
//   - the foam block walls (barKind.foam), just in front of that line (the asphalt road only);
//   - the catch fences in front of the spectators (pkMod.nets), 1.7 m past it (the asphalt road only).
// None on a hill (Track.hill has its own soft limit). The line opens outwards at the ends (1 in 1 for 3 m), so that a car behind it slides along and
// does not jump. The two roads have different rails, so each file has a rock line of its own.
// And the vehicles, the toilets, the huts and the houses (def.pillars, solid round posts for every car from every side, Race.wallCollide): the boxes the
// world is drawn from are written down while the game builds it (box, parkedCar of js/world.js; the tanker and the graders are stamped by
// js/world-pikes.js), those as big as a vehicle or a hut that stand on the ground within REACH of the road become chains of posts: a row down the
// middle and one in every corner, a wide one all round its edge. The closed tents (drawn as boxes with a roof) count as huts; open canopies, tables, signs,
// screens, fences and straw bales are none of them.
//   node tools/pikes-ovire.mjs            writes the lines rock: [...] and pillars: [...] in both files
//   node tools/pikes-ovire.mjs --check    only compares them (exit 1 if one differs)
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { serve, launch, openGame, REPO } from '../tests/browser/lib.mjs';

const STEP = 2.5, INF = 1e9, NET = 1.7, IDS = ['pikes', 'pikesg'], RE = /^    rock: \[.*\],$/m, RP = /^    pillars: \[.*\],$/m, REACH = 17.5, fileOf = (id) => path.join(REPO, 'js/tracks', id + '.js');
export const fileLine = (id) => { const m = RE.exec(fs.readFileSync(fileOf(id), 'utf8')); return m ? m[0] : null; };
export const postLine = (id) => { const m = RP.exec(fs.readFileSync(fileOf(id), 'utf8')); return m ? m[0] : null; };

// in the page: per side and sample the barrier's line and what is drawn on it (1 a rail or foam), the hills, the catch fences' panels
export function probe() {
  const T = window.__game.race.track, W = Render.world, bk = W.barKind, M = W.pkMod;
  return { n: T.N, ds: T.ds, len: T.len, startS: T.startS, w: T.w, bar: [Array.from(T.bl), Array.from(T.br)], hill: T.hill ? T.hill.on.map(a => Array.from(a)) : null,
    on: [-1, 1].map((sd, k) => Array.from(T.bl, (_, i) => (bk(i, sd) === 0 || (bk.foam && bk.foam[k][i]) ? 1 : 0))), nets: (M && M.nets) || [] };
}

// the served js/world.js and js/world-pikes.js with a note taken of every box drawn: [the geometry it goes into, x, y (its bottom), z, length, height, width, rotation]
const NOTE = { 'world.js': [['function box(g, cx, cy, cz, sx, sy, sz, rot, col, colTop, noBottom) {', '(window.__bx || (window.__bx = [])).push([g, cx, cy, cz, sx, sy, sz, rot]);'],
    ['function parkedCar(g, x, y, z, rot, col, kind, lite, stay) {', '{ const k = kind != null ? kind : Math.floor(crH(x, z, 77) * 6) % 6; (window.__bx || (window.__bx = [])).push([g, x, y, z, k === 1 ? 3.9 : k === 4 ? 4.6 : k === 5 ? 4.9 : 4.4, 1.4, k >= 3 ? 1.9 : 1.8, rot]); }']],
  'world-pikes.js': [['const stamp = (src, dst, x, y, z, rot) => {', '{ const c = Math.cos(rot), s = Math.sin(rot); for (const b of window.__bx.filter(b => b[0] === src)) window.__bx.push([dst, x + c * b[1] - s * b[3], y + b[2], z + s * b[1] + c * b[3], b[4], b[5], b[6], b[7] + rot, x * 1e4 + z]); }'],
    ['const tank = (g, x0, x1, y, r, col, colE) => {', 'window.__bx.push([g, (x0 + x1) / 2, y - r, 0, x1 - x0, 2 * r, 2 * r, 0]);']] };
export const noted = (file) => { let t = fs.readFileSync(path.join(REPO, 'js', file), 'utf8'); for (const [a, b] of NOTE[file]) { if (t.split(a).length !== 2) throw new Error(`js/${file}: "${a}" is not there once`); t = t.replace(a, () => a + ' ' + b); } return t; };

// in the page: the vehicles and the houses as footprints [x, z, length, width, rotation, metres after the start, metres from the road's middle (- left), height above
// the ground]: a box at least 1 m wide low above the ground with the ones of the same direction that touch it (of a stamped machine: all), together at least 1.1 m high
export function solids(reach) {
  const T = window.__game.race.track, B = (window.__bx || []).filter(b => b[4] > 0.25 && b[6] > 0.25), out = [], used = new Set(), gy = (x, z) => Render.world.groundH(x, z);
  const near = (x, z) => { let k = 0, d = 1e9; for (let i = 0; i < T.N; i++) { const e = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (e < d) { d = e; k = i; } } return [Math.sqrt(d), k]; };
  const low = B.map((b, k) => { if (near(b[1], b[3])[0] > T.w + reach + 12) return null; const h = gy(b[1], b[3]), y0 = b[2] - h, y1 = y0 + b[5]; return { k, b, y0, y1 }; }).filter(Boolean);
  const core = low.filter(({ b, y0, y1 }) => { const w = Math.min(b[4], b[6]); return y0 < 1.3 && y1 > 0.5 && w >= 1; }).sort((p, q) => q.b[4] * q.b[6] - p.b[4] * p.b[6] || p.k - q.k);
  for (const o of core) { if (used.has(o.k)) continue; used.add(o.k);
    const r = o.b[7], c = Math.cos(r), s = Math.sin(r); let u0 = -o.b[4] / 2, u1 = -u0, v0 = -o.b[6] / 2, v1 = -v0, y0 = o.y0, y1 = o.y1, more = true;
    while (more) { more = false; for (const p of low) { if (used.has(p.k) || p.b[0] !== o.b[0] && Math.hypot(p.b[1] - o.b[1], p.b[3] - o.b[3]) > 12) continue; const t = Math.abs(Math.sin(2 * (p.b[7] - r))); if (t > 0.02 || p.y0 > 1.6 || p.y1 < 0.5) continue; const one = o.b[8] && o.b[8] === p.b[8]; if (!one && Math.min(p.b[4], p.b[6]) < 0.9) continue;
      const dx = p.b[1] - o.b[1], dz = p.b[3] - o.b[3], u = c * dx + s * dz, v = -s * dx + c * dz, q = Math.abs(Math.cos(p.b[7] - r)) > 0.7, a = (q ? p.b[4] : p.b[6]) / 2, b = (q ? p.b[6] : p.b[4]) / 2;
      if (!one && (u - a > u1 + 0.3 || u + a < u0 - 0.3 || v - b > v1 - 0.1 || v + b < v0 + 0.1)) continue; used.add(p.k); more = true; u0 = Math.min(u0, u - a); u1 = Math.max(u1, u + a); v0 = Math.min(v0, v - b); v1 = Math.max(v1, v + b); y0 = Math.min(y0, p.y0); y1 = Math.max(y1, p.y1); } }
    if (y1 < 1.1 || y1 - y0 < 1.05) continue;
    const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, x = o.b[1] + c * cu - s * cv, z = o.b[3] + s * cu + c * cv, L = u1 - u0, W = v1 - v0; let d = 1e9, i = 0;
    for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) for (const b of [-0.5, 0, 0.5]) { const [e, k] = near(x + c * a * L - s * b * W, z + s * a * L + c * b * W); if (e < d) { d = e; i = k; } }
    if (d < T.w + reach) out.push([x, z, L, W, r, i * T.ds - T.startS, d * Math.sign((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]), y1]); }
  return out.sort((a, b) => a[5] - b[5]);
}

// a footprint as posts [x, z, radius] (0.1 m): up to 2.8 m wide a row down its middle and one in every corner, a wider one all round its edge,
// at most 1.6 m apart (a car's nose sinks 0.2 m between two; fewer posts, less work in every step)
export function posts([x, z, L, W, rot]) {
  if (W > L) { [L, W] = [W, L]; rot += Math.PI / 2; } const c = Math.cos(rot), s = Math.sin(rot), P = [], put = (u, v, r) => P.push([x + c * u - s * v, z + s * u + c * v, r].map(q => +q.toFixed(1)));
  const row = (a, b, step, f) => { const n = Math.ceil((b - a) / step - 1e-6); for (let k = 0; k <= n; k++) f(n ? a + (b - a) * k / n : (a + b) / 2); };
  const r = W > 2.8 ? 0.6 : W / 2, l = L / 2 - r, w = W / 2 - r;
  if (W > 2.8) { row(-l, l, 1.6, u => { put(u, w, r); put(u, -w, r); }); row(-w + 1.4, w - 1.4, 1.6, v => { put(l, v, r); put(-l, v, r); }); } else row(-l, l, 1.6, u => put(u, 0, r));
  if (W > 1.4 && W <= 2.8) for (const a of [-1, 1]) for (const b of [-1, 1]) put(a * (L / 2 - 0.3), b * (W / 2 - 0.3), 0.3);
  return P;
}
export const pillars = (S) => '    pillars: ' + JSON.stringify(S.flatMap(posts)) + ',';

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

export async function read(browser, base, set) {
  return Promise.all(IDS.map(async (id) => { const { page } = await openGame(browser, base + '/index.html', { quality: 'high', camera: 'chase', weather: 'dry', tod: 'day', season: 'summer', ...set }, { width: 480, height: 270 }, { seed: 11 });
    for (const f of Object.keys(NOTE)) await page.context().route(u => u.pathname.endsWith('/js/' + f), r => r.fulfill({ body: noted(f), contentType: 'text/javascript' }));
    await page.goto(base + `/index.html?proga=${id}&t=0.5`);
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done && typeof Render !== 'undefined' && Render.world && Render.world.barKind, null, { timeout: 300000 });
    const r = await page.evaluate(probe); r.solids = await page.evaluate(solids, REACH); await page.close(); return r; }));
}

if (path.resolve(process.argv[1] || '') === url.fileURLToPath(import.meta.url)) {
  const srv = await serve(REPO), browser = await launch(), check = process.argv.includes('--check'); let rs, code = 0;
  try { rs = await read(browser, srv.base); } finally { await browser.close(); srv.close && srv.close(); }
  rs.forEach((P, k) => { const id = IDS[k], runs = rock(P), m = (sd) => runs.filter(r => r[0] === sd).reduce((a, r) => a + (r[2].length - 1) * STEP, 0);
    console.log(`${id}: ${runs.length} runs, left ${m(-1)} m, right ${m(1)} m, ${P.nets.length} panels of catch fence; ${P.solids.length} vehicles and houses, ${P.solids.flatMap(posts).length} posts`);
    if (process.argv.includes('--list')) for (const q of P.solids) console.log(`  ${q[5].toFixed(0)} m ${q[6] < 0 ? 'L' : 'R'} ${Math.abs(q[6]).toFixed(1)}: ${q[2].toFixed(1)} x ${q[3].toFixed(1)} m, ${q[7].toFixed(1)} m high`);
    for (const [name, re, ln, old] of [['rock', RE, line(runs), fileLine(id)], ['pillars', RP, pillars(P.solids), postLine(id)]]) {
      if (check) { if (old !== ln) { console.log(`FAIL js/tracks/${id}.js: the ${name} line differs (node tools/pikes-ovire.mjs writes it)`); code = 1; } else console.log(`OK ${id} ${name}`); continue; }
      if (!old) { console.log(`FAIL js/tracks/${id}.js: no ${name} line`); code = 2; continue; }
      const f = fileOf(id); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(re, () => ln)); console.log(`written ${id} ${name}`); } });
  process.exit(code);
}
