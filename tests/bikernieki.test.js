// Biķernieki, Latvija: the circuit in the Biķernieki forest park on the east side of Riga (3.65 km, clockwise; docs/proge/bikernieki.md).
// The layout at its real length, clockwise; its corners by plain descriptions in their order round the lap, each turning its way; the
// heights (the lake's hollow lowest, the dunes past the climb from the lake about 20 m higher, the drop off them the steepest); the pits
// on the left of the main straight past the start line; the run-offs (wider than 3 m past the asphalt along most of the lap); the scenery
// data (terrain, land cover, the grandstands, the lake Linezers on the left past the lakeside left, the ponds, the reedbeds, the
// buildings); a whole AI race in the dry and in the rain.
//   node tests/bikernieki.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'bikernieki'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z), lat: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] }; };

// 1. the track: its name (a place and its country), a closed circuit of 4 laps, 3.65 km within 3 % (realKm 3.65), clockwise, not a test
// track nor one waiting for a choice; at least 200 degrees of turning a kilometre (the game's smoothed line: about 242)
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: negative = clockwise)
  let turn = 0; for (let i = 0; i < T.N; i++) turn += Math.abs(T.k[i]) * T.ds;
  const perKm = turn * 180 / Math.PI / (T.len / 1000);
  check('track: "Biķernieki, Latvija" (English "Biķernieki, Latvia"), a closed circuit, 4 laps, 3.65 km within 3 % (realKm 3.65), clockwise, not a test track, at least 200 °/km of turning',
    def.name === 'Biķernieki, Latvija' && def.en.name === 'Biķernieki, Latvia' && !T.open && def.laps === 4 && Math.abs(T.len / 3650 - 1) < 0.03 && def.realKm === 3.65 && area < 0 && !def.test && !def.pending && perKm > 200,
    `${T.len.toFixed(1)} m (${((T.len / 3650 - 1) * 100).toFixed(1)} %), area ${Math.round(area / 2)} m², ${Math.round(perKm)} °/km`);
}
// 2. the corners by plain descriptions (no names of people, firms or the circuit), in their order round the lap from the start line, each
// turning its way (+1 left, -1 right) by at least the given angle within 50 m of its place; the tightest radius on the centre line (the
// hairpin), the nearest legs of the lap apart
{
  const want = { 'Desni pregib': [-1, 20], 'Lasnica': [-1, 110], 'Levi za lasnico': [1, 15], 'Desni v gozdu': [-1, 15], 'Spust k jezeru': [-1, 12], 'Levi ob jezeru': [1, 40],
    'Zahodni ovinek': [-1, 65], 'Severni ovinek': [-1, 45], 'Desni na klancu': [-1, 30], 'Levi na vrhu': [1, 40], 'Desni pred ravnino': [-1, 45], 'Levi na ravnino': [1, 45] };
  const order = ['Desni pregib', 'Lasnica', 'Levi za lasnico', 'Vzpon skozi gozd', 'Desni v gozdu', 'Spust k jezeru', 'Levi ob jezeru', 'Jezero Linezers', 'Klanec od jezera', 'Peščene sipine', 'Zahodni ovinek',
    'Gozdna ravnina', 'Severni ovinek', 'Desni na klancu', 'Levi na vrhu', 'Spust', 'Desni pred ravnino', 'Levi na ravnino', 'Ciljna ravnina'];
  const turn = (s) => { let a = 0; for (let d = -50; d <= 50; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };   // (Track.k > 0: a right-hander; here + left)
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turn(q.i * T.ds) }; });
  check('corners: the 19 named places in their order round the lap (the right kink ... the lake, the dunes ... the finish straight), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const cs = at.filter(c => want[c.nm]);
  check('corners: each turns its way: right at the kink, the hairpin, in the woods, down to the lake, the west and the north corner, on the climb and before the straight; left after the hairpin, by the lake, over the top and onto the straight',
    cs.length === 12 && cs.every(c => Math.sign(c.deg) === want[c.nm][0] && Math.abs(c.deg) >= want[c.nm][1]), cs.map(c => `${c.nm} ${c.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(c.deg))}°`).join(', '));
  let kmax = 0; for (let i = 0; i < T.N; i++) kmax = Math.max(kmax, Math.abs(T.k[i]));
  let legs = 1e9; for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const a = Math.abs(i - j) * T.ds; if (Math.min(a, T.len - a) < 80) continue; legs = Math.min(legs, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  check('track: no bend under a 20 m radius (the hairpin); the legs of the lap at least 40 m apart', 1 / kmax >= 20 && legs >= 40, `tightest radius ${(1 / kmax).toFixed(1)} m, nearest legs ${legs.toFixed(1)} m`);
  check('track: the 12 corners\' apexes (def.turns: the boards and the marshals by them) each on the road, in their order round the lap',
    def.turns.length === 12 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)));
}
// 3. the heights: 17-25 m from the lowest (the lake's hollow, 1.15-1.45 km after the start line) to the highest (past the climb from the lake,
// 1.6-1.85 km); the steepest grade (the drop off the dunes, 2.85-3.1 km) 8-11.5 %
{
  let lo = 1e9, hi = -1e9, iLo = 0, iHi = 0, g = 0, iG = 0; for (let i = 0; i < T.N; i++) { if (T.hy[i] < lo) { lo = T.hy[i]; iLo = i; } if (T.hy[i] > hi) { hi = T.hy[i]; iHi = i; } if (Math.abs(T.grade[i]) > g) { g = Math.abs(T.grade[i]); iG = i; } }
  const dLo = dS(iLo * T.ds), dHi = dS(iHi * T.ds), dG = dS(iG * T.ds);
  check('heights: 17-25 m from the lowest (the lake, 1.15-1.45 km after the start line) to the highest (past the climb from the lake, 1.6-1.85 km), the steepest grade 8-11.5 % on the drop (2.85-3.1 km)',
    hi - lo > 17 && hi - lo < 25 && dLo > 1150 && dLo < 1450 && dHi > 1600 && dHi < 1850 && g > 0.08 && g < 0.115 && dG > 2850 && dG < 3100,
    `${(hi - lo).toFixed(1)} m, lowest at ${Math.round(dLo)} m, highest at ${Math.round(dHi)} m, steepest ${(g * 100).toFixed(1)} % at ${Math.round(dG)} m`);
}
// 4. the pits: the lane on the left of the main straight from before the start line to after it, the straight no tighter than a 300 m
// radius along the boxes, the 13 crews' boxes in the lane, the pit wall on the left along it; the start line on the finish straight's sign
// side; the run-offs: the barriers more than 3 m past the asphalt along more than 85 % of the lap (both sides; the pit wall is the nearest, 2.5 m)
{
  const P = def.pit, p0 = T.pitAt(T.startS); let kmax = 0; for (let d = P[1] + 60; d <= P[2] - 30; d += T.ds) kmax = Math.max(kmax, Math.abs(T.k[T.idx(T.startS + d)]));
  const fs = def.names.find(c => c[0] === 'Ciljna ravnina'), dfs = near(fs[1], fs[2]).d, nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the left of the main straight past the start line, the straight no tighter than a 300 m radius along the boxes, 13 boxes in the lane (the player\'s among them), the pit wall on the left along it',
    !!p0 && p0.t > 0.99 && P[0] < 0 && P[1] < -100 && P[2] > 100 && 1 / kmax > 300 && dfs > T.len - 200 && nBox === 13 && def.pitRow[0] > P[1] + 60 && def.pitRow[1] < P[2] - 30
      && P[3] > def.pitRow[0] && P[3] < def.pitRow[1] + 10 && def.walls.some(w => w[0] <= P[1] && w[1] >= P[2] && w[2] === -1),
    `lane ${P[1]} .. ${P[2]} m, ${-P[0]} m to the left, tightest radius along the boxes ${(1 / kmax).toFixed(0)} m, ${nBox} boxes, the straight's sign ${Math.round(dfs - T.len)} m`);
  let all = 0, wide = 0, min = 1e9; for (let i = 0; i < T.N; i++) for (const b of [T.bl[i], T.br[i]]) { const e = b - T.w; all++; if (e > 3) wide++; min = Math.min(min, e); }
  check('run-offs: the barriers more than 3 m past the asphalt along more than 85 % of the lap, nowhere nearer than the pit wall (2.5 m)', wide / all > 0.85 && min >= 2.4, `${(wide / all * 100).toFixed(0)} % past 3 m, nearest ${min.toFixed(1)} m`);
}
// 5. the scenery data (tools/bikernieki/build.py): terrain and land cover round the track, the five grandstands (named after the places
// round it), the buildings, the lakes (OSM): Linezers on the left past the lakeside left (nearest 1.4-1.6 km after the start line), never
// under the road, at least 5 m past the barriers; the ponds in the forest, the reedbeds
{
  const sk = def.sk, L = sk.lakes.find(l => l[0] === 'Linezers');
  const inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 300 || T.px[i] > x1 - 300 || T.pz[i] < g.z0 + 300 || T.pz[i] > z1 - 300) return false; return true; };
  check('scenery: terrain and land cover 300 m and more round the whole track; 5 grandstands (MEŽCIEMS, BIĶERNIEKI, RĪGA, LATVIJA, VIDZEME); 8 or more buildings',
    inGrid(def.dem) && inGrid(def.lc) && def.stands.map(s => s[7]).filter(Boolean).join() === 'MEŽCIEMS,BIĶERNIEKI,RĪGA,LATVIJA,VIDZEME' && sk.bld.length / 6 >= 8, `${sk.bld.length / 6} buildings`);
  let best = 1e9, bd = 0, side = 0, under = false;
  if (L) for (let k = 1; k + 1 < L.length; k += 2) { const q = near(L[k], L[k + 1]), e = Math.abs(q.lat) - (q.lat > 0 ? T.br[q.i] : T.bl[q.i]); if (Math.abs(q.lat) < T.w) under = true; if (e < best) { best = e; bd = q.d; side = Math.sign(q.lat); } }
  check('the lake Linezers: on the left by the lakeside left (nearest 1.4-1.6 km after the start line), at least 5 m past the barriers, never under the road; 4 more ponds and lakes, 2 reedbeds',
    !!L && side < 0 && bd > 1400 && bd < 1600 && best >= 5 && !under && sk.lakes.length >= 5 && (sk.reeds || []).length >= 2,
    `nearest ${best.toFixed(1)} m past the barrier at ${Math.round(bd)} m, ${sk.lakes.length} lakes, ${(sk.reeds || []).length} reedbeds`);
}
// 5b. the forest park's paths (tools/bikernieki/poti.py, OSM): at least 5 km of paths, tracks and footways within 62 m of the circuit, every
// way of a known class and at least 4 m long, every point within 70 m of the centre line; the benches, bins, logs and the horizontal bar;
// the builder loaded after the roadside one (it wraps its hook)
{
  const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-bikernieki-poti.js'), 'utf8');
  const D = new Function(src.slice(src.indexOf('// ---- DATA'), src.indexOf('// ---- END DATA')) + 'return { WAYS, STEPS, BENCH, BINS, LOGS, BARS, POLES, BLOCKS };')();
  let len = 0, far = 0;
  for (const W of D.WAYS) for (let q = 1; q + 3 < W.length; q += 2) { len += Math.hypot(W[q + 2] - W[q], W[q + 3] - W[q + 1]); }
  for (const W of D.WAYS) for (let q = 1; q + 1 < W.length; q += 2) if (near(W[q], W[q + 1]).off > 70) far++;
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), iR = html.indexOf('js/world-bikernieki-obcestje.js'), iP = html.indexOf('js/world-bikernieki-poti.js'), iD = html.indexOf('js/world-bikernieki-dan.js');
  check('paths: over 5 km of OSM paths, tracks and footways within ~62 m, each of a known class, none past 70 m; 10 benches, bins, 4 logs, the bar; 7 flights of steps, the fallen pole, the block; loaded after the roadside builder',
    D.WAYS.length >= 60 && len > 5000 && D.WAYS.every(W => W[0] >= 0 && W[0] <= 5 && W.length >= 5 && W.length % 2 === 1) && !far &&
    D.BENCH.length === 20 && D.BINS.length >= 8 && D.LOGS.length === 8 && D.BARS.length === 2 && D.STEPS.length === 7 && D.STEPS.every(W => W.length >= 7 && W.length % 2 === 1 && W[0] >= 0 && W[1] <= 1 && W[2] <= 1 && near(W[3], W[4]).off < 75) &&
    D.POLES.length === 2 && D.BLOCKS.length === 2 && iR > 0 && iP > iR && iD > iP,
    `${D.WAYS.length} ways, ${Math.round(len)} m, ${far} points past 70 m; ${D.BENCH.length / 2} benches, ${D.BINS.length / 2} bins, ${D.LOGS.length / 2} logs, ${D.BARS.length / 2} bar`);
}
// 5c. no double drawing: the ways this builder draws (its DRAWN classes, less ELSEWHERE) do not lie on js/world-realizem15-bikernieki.js's ways
{
  const fs = require('fs'), path = require('path'), rd = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
  const P = rd('world-bikernieki-poti.js'), R = rd('world-realizem15-bikernieki.js');
  const D = new Function(P.slice(P.indexOf('// ---- DATA'), P.indexOf('// ---- END DATA')) + P.slice(P.indexOf('  const DRAWN'), P.indexOf('  const LEG')) + 'return { WAYS, DRAWN, ELSEWHERE };')();
  const RW = new Function(R.slice(R.indexOf('  const WAYS = ['), R.indexOf('];', R.indexOf('  const WAYS = [')) + 2) + 'return WAYS;')().map(w => w[4]);
  const dR = (x, z) => { let b = 1e9; for (const p of RW) for (let q = 0; q + 3 < p.length; q += 2) { const ax = p[q], az = p[q + 1], dx = p[q + 2] - ax, dz = p[q + 3] - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)); b = Math.min(b, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return b; };
  let drawn = 0, dup = 0;
  for (const W of D.WAYS) {
    if (!D.DRAWN[W[0]] || D.ELSEWHERE.includes(W[1] + ',' + W[2])) continue;
    drawn++; let on = 0, all = 0;
    for (let q = 1; q + 3 < W.length; q += 2) {   // every metre along
      const n = Math.max(1, Math.ceil(Math.hypot(W[q + 2] - W[q], W[q + 3] - W[q + 1])));
      for (let t = 0; t <= n; t++) { all++; if (dR(W[q] + (W[q + 2] - W[q]) * t / n, W[q + 1] + (W[q + 3] - W[q + 1]) * t / n) < 2) on++; }
    }
    if (on / all > 0.9) dup++;
  }
  check('paths: none drawn twice (faint paths and steps here, the rest by Realizem 15)', drawn > 0 && !dup, `${drawn} drawn, ${dup} on Realizem 15's ways`);
}
// 5d. the fences, walls, tree rows and small things by the circuit (tools/bikernieki/ograje.py, OSM): each of a known class, none past 65 m, no
// fence on the asphalt of the complex's other raceways, no change to the forest's random draws, loaded after the paths' builder (it wraps its hook)
{
  const fs = require('fs'), path = require('path'), rd = (...f) => fs.readFileSync(path.join(__dirname, '..', ...f), 'utf8');
  const src = rd('js', 'world-bikernieki-ograje.js'), R = rd('js', 'world-realizem15-bikernieki.js'), html = rd('index.html');
  const D = new Function(src.slice(src.indexOf('// ---- DATA'), src.indexOf('// ---- END DATA')) + 'return { FENCES, GATES, WALLS, ROWS, TREES, LAMPS, HYDR, CABS, ROOFS, BOX };')();
  const RW = new Function(R.slice(R.indexOf('  const WAYS = ['), R.indexOf('];', R.indexOf('  const WAYS = [')) + 2) + 'return WAYS;')().filter(w => w[1] <= 1);
  const onRoad = (x, z) => RW.some(w => { const p = w[4], h = w[1] ? 2.5 : 5; for (let q = 0; q + 3 < p.length; q += 2) { const dx = p[q + 2] - p[q], dz = p[q + 3] - p[q + 1], t = Math.max(0, Math.min(1, ((x - p[q]) * dx + (z - p[q + 1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(p[q] + dx * t - x, p[q + 1] + dz * t - z) < h) return true; } return false; });
  const sum = (L) => { let m = 0; for (const W of L) for (let q = 1; q + 3 < W.length; q += 2) m += Math.hypot(W[q + 2] - W[q], W[q + 3] - W[q + 1]); return m; };
  const ok = (L, top) => L.every(W => W[0] >= 0 && W[0] <= top && W.length >= 5 && W.length % 2 === 1);
  let far = 0, road = 0;
  for (const L of [D.FENCES, D.WALLS, D.ROWS]) for (const W of L) for (let q = 1; q + 1 < W.length; q += 2) if (near(W[q], W[q + 1]).off > 65) far++;
  for (const W of D.FENCES) for (let q = 1; q + 3 < W.length; q += 2) { const n = Math.max(1, Math.ceil(Math.hypot(W[q + 2] - W[q], W[q + 3] - W[q + 1]))); for (let t = 0; t <= n; t++) if (onRoad(W[q] + (W[q + 2] - W[q]) * t / n, W[q + 1] + (W[q + 3] - W[q + 1]) * t / n)) road++; }
  const code = src.replace(/\/\/.*$/gm, ''), iP = html.indexOf('js/world-bikernieki-poti.js'), iO = html.indexOf('js/world-bikernieki-ograje.js'), iD = html.indexOf('js/world-bikernieki-dan.js');
  check('fences: over 7 km of OSM fences within ~62 m, open on the other raceways; 5 gates, 8 walls, 11 tree rows, the small things; draws of the forest untouched; loaded after the paths',
    sum(D.FENCES) > 7000 && ok(D.FENCES, 2) && D.GATES.length === 5 && D.GATES.every(G => G.length === 5 && Math.hypot(G[3] - G[1], G[4] - G[2]) < 4.6) && D.WALLS.length === 8 && ok(D.WALLS, 3) && D.ROWS.length === 11 && ok(D.ROWS, 1) && !far && !road &&
    D.TREES.length === 10 && D.LAMPS.length === 4 && D.HYDR.length === 4 && D.CABS.length === 4 && D.ROOFS.length === 2 && D.BOX.length === 1 &&
    !/exclPush|\.avoid/.test(code) && iP > 0 && iO > iP && iD > iO,
    `${D.FENCES.length} fences ${Math.round(sum(D.FENCES))} m, ${D.WALLS.length} walls ${Math.round(sum(D.WALLS))} m, ${D.ROWS.length} rows; ${far} points past 65 m, ${road} on a raceway`);
}
// 5d2. the softer look (js/world-bikernieki-videz7.js): loaded last of the track's files, so that it wraps the finished world
{
  const html = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8'), iD = html.indexOf('js/world-bikernieki-dan.js'), i7 = html.indexOf('js/world-bikernieki-videz7.js');
  check('the softer look: loaded after the race day', iD > 0 && i7 > iD, `${iD} < ${i7}`);
}
// 5e. the buildings in their outlines, the 330 kV line, the swamp, the cuttings and the woods' height (tools/bikernieki/stavbe.py, OSM and the canopy
// raster): none of it on the circuit, loaded between the fences and the race day (which sets nothing into the buildings)
{
  const fs = require('fs'), path = require('path'), rd = (...f) => fs.readFileSync(path.join(__dirname, '..', ...f), 'utf8');
  const src = rd('js', 'world-bikernieki-stavbe.js'), html = rd('index.html');
  const D = new Function(src.slice(src.indexOf('// ---- DATA'), src.indexOf('// ---- END DATA')) + 'return { BLD, BOXES, OPEN, PLAY, SWAMP, CUTS, POWER, TREEH };')();
  let low = 1e9; for (const B of D.BLD) for (let k = 4; k + 1 < B.length; k += 2) { const a = [B[k], B[k + 1]], e = k + 3 < B.length ? [B[k + 2], B[k + 3]] : [B[4], B[5]]; for (let t = 0; t <= 8; t++) low = Math.min(low, near(a[0] + (e[0] - a[0]) * t / 8, a[1] + (e[1] - a[1]) * t / 8).off); }
  let tow = 1e9; for (let k = 0; k < D.POWER.length; k += 4) tow = Math.min(tow, near(D.POWER[k], D.POWER[k + 1]).off);
  const iO = html.indexOf('js/world-bikernieki-ograje.js'), iS = html.indexOf('js/world-bikernieki-stavbe.js'), iD = html.indexOf('js/world-bikernieki-dan.js');
  check('buildings: 11 in their OSM outlines, one an open roof (no box), none nearer than 11.5 m to the middle of the road (past the barrier); the 330 kV line (10 towers) past 50 m; the swamp, 3 cuttings, the grid of the woods\' height; loaded between the fences and the race day',
    D.BLD.length === 11 && D.BLD.every(B => B.length >= 12 && B.length % 2 === 0 && B[1] >= B[2] && B[2] > 2) && D.BOXES.every(k => k < def.sk.bld.length / 6) && D.OPEN.join() === '0' && !D.BOXES.includes(0) && low > 11.5 && D.POWER.length === 40 && tow > 50 &&
    D.SWAMP.length > 6 && D.PLAY.length > 6 && D.CUTS.length === 3 && D.TREEH.rows.length > 40 && iS > iO && iD > iS,
    `${D.BLD.length} buildings, the nearest ${low.toFixed(1)} m, ${D.POWER.length / 4} towers, the nearest ${tow.toFixed(0)} m`);
}
// 5f. the open roof in the right run-off (OSM building=roof, 2,860-2,868 m; the user's choice 23. 12. 2026: drawn where it is, its posts solid):
// def.pillars are the corners of ROOFS[1] 5 % towards its middle, all on the ground the cars drive on (past the asphalt, well inside the barrier);
// a car coasting at 15 m/s straight at a post is stopped by it (without def.pillars it rolls through); nothing else of the track is a round solid
{
  const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-bikernieki-ograje.js'), 'utf8');
  const P = new Function(src.slice(src.indexOf('// ---- DATA'), src.indexOf('// ---- END DATA')) + 'return ROOFS;')()[1], cx = (P[0] + P[4]) / 2, cz = (P[1] + P[5]) / 2;
  const posts = def.pillars || [], same = posts.length === 4 && posts.every((p, k) => Math.hypot(p[0] - (P[2 * k] + (cx - P[2 * k]) * 0.05), p[1] - (P[2 * k + 1] + (cz - P[2 * k + 1]) * 0.05)) < 0.02 && p[2] > 0.04 && p[2] <= 0.15);
  const at = posts.map(p => { const q = near(p[0], p[1]); return { d: q.d, lat: q.lat, in: T.br[q.i] - q.lat }; });
  const drive = (trk) => {
    const orig = Math.random; Math.random = seeded(3);
    try {
      const r = new C.Race(trk, { numAI: 0, playerGrid: 0, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 });
      r.start(); const c = r.player, p = posts[0], i = trk.nearestIdx(p[0], p[1]), tx = trk.tx[i], tz = trk.tz[i];
      c.x = p[0] - tx * 12; c.z = p[1] - tz * 12; c.h = Math.atan2(tz, tx); c.vx = tx * 15; c.vz = tz * 15; c.w = 0;
      let hit = 0, past = false;
      for (let t = 0; t < 2.5; t += DT) { r.step(DT); hit = Math.max(hit, c.hitWall || 0); if ((c.x - p[0]) * tx + (c.z - p[1]) * tz > 4) past = true; }
      return { hit, past };
    } finally { Math.random = orig; }
  };
  const bare = Object.assign({}, def); delete bare.pillars;
  const A0 = same ? drive(new C.Track(bare)) : { hit: -1 }, A1 = same ? drive(T) : { hit: -1 };
  check('open roof in the right run-off: its four posts (def.pillars) at the corners of the OSM outline, 2,855-2,872 m, 7-15 m right of the middle, at least 9 m inside the barrier; a car at 15 m/s is stopped by one (without them it rolls through)',
    same && at.every(q => q.d > 2855 && q.d < 2872 && q.lat > T.w + 1.5 && q.lat < 15 && q.in > 9) && T._pillars.length === 4 && T._round.length === 4 && A0.past && A0.hit === 0 && !A1.past && A1.hit > 8,
    `${at.map(q => `${q.d.toFixed(0)} m/${q.lat.toFixed(1)} m`).join(', ')}; without: hit ${A0.hit.toFixed(1)}, through ${A0.past}; with: hit ${A1.hit.toFixed(1)} m/s, through ${A1.past}`);
}
// 5g. the sand traps (the user's choice 24. 12. 2026: by their outlines in OpenStreetMap, and the cars grip less on them): def.sand, seven traps
// (tools/bikernieki/pesek.py); gravel (3) inside them from the kerb's line to the barrier, the same figures the world draws (js/world-rbring.js,
// T.sand); the other wide verges mown grass (2, def.runoffGrass) with Core's flags as they were (what the builders place by them stays)
{
  const S = def.sand || [], inP = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > z) !== (P[j + 1] > z) && x < (P[j] - P[i]) * (z - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) c = !c; return c; };
  const at = (m, sd, o) => { const i = T.idx(T.startS + m); return T.surface(T.query(T.px[i] + T.nx[i] * sd * o, T.pz[i] + T.nz[i] * sd * o, i, {})); };
  // every point between the kerb's line and the barrier that lies 0.5 m inside an outline is sand, 0.5 m outside all of them is not
  let n = 0, dif = 0;
  for (const [a, b, side] of S) { const i0 = T.idx(T.startS + a - 10), m = Math.round((b - a + 20) / T.ds);
    for (let k = 0; k <= m; k++) { const i = (i0 + k) % T.N, bar = (side > 0 ? T.br : T.bl)[i];
      for (let o = T.w + T.curbW + 0.55; o <= bar - 0.55; o += 0.5) { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
        const c = [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].map(([u, v]) => S.some(r => r[2] === side && inP(r[3], x + u, z + v))), all = c.every(Boolean); if (!all && c.some(Boolean)) continue;
        n++; if ((T.surface(T.query(x, z, i, {})) === 3) !== all) dif++; } } }
  const mid = [[430, -1], [600, -1], [1400, 1], [1980, -1], [2460, -1], [2960, 1], [3480, 1]].map(([m, sd]) => { const i = T.idx(T.startS + m), G = T.sand[sd > 0 ? 1 : 0]; return G[2 * i + 1] > G[2 * i] ? at(m, sd, (G[2 * i] + G[2 * i + 1]) / 2) : -1; });
  const rob = [[430, -1], [1400, 1], [2460, -1]].map(([m, sd]) => at(m, sd, T.w + T.curbW - 0.2)), trava = [[1000, -1, 14], [1230, -1, 12], [2750, -1, 12], [3260, -1, 12], [660, 1, 12], [2870, 1, 12]].map(([m, sd, o]) => at(m, sd, o));
  const flags = [0, 0]; for (let i = 0; i < T.N; i++) { flags[0] += T.gravL[i] ? 1 : 0; flags[1] += T.gravR[i] ? 1 : 0; }
  check('sand: seven traps by their OSM outlines (def.sand), gravel (3) in each, within 0.5 m of the outlines (under 0.5 % of the points differ, at the pointed ends); not beside the kerb; the other wide verges mown grass (2); Core\'s flags as before',
    S.length === 7 && mid.every(k => k === 3) && rob.every(k => k !== 3) && trava.every(k => k === 2) && n > 5000 && dif < n * 0.005 && def.runoffGrass === true && flags[0] === 643 && flags[1] === 275 && !def.recId,
    `${S.length} traps; ${mid.join('')}; kerb ${rob.join('')}; grass ${trava.join('')}; ${dif} of ${n} points differ; flags ${flags.join(' / ')}`);
  // out of the sand: standing almost still in the middle of each trap, turned away from the road; back to the road under its own power
  const orig = Math.random;
  try {
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 9, playerModel: C.MODELS[4], assist: 0, phys: 'cs', seed: 11, difficulty: 1, damage: 0 }), P = r.player; r.start();
    let k = 0; const step = (st, thr, brk) => { Math.random = seeded(5000 + (++k)); P.digitalSteer = false; P.inSteer = st; P.inThr = thr; P.inBrk = brk; P.inHand = 0; r.step(DT); };
    while (r.state !== 'race' && k < 2000) step(0, 0, 1);
    const put = (x, z, h, v, i) => { P.place(x, z, h); P.q = T.query(x, z, i, {}); P.y = P.py = P.roadY = T.yAt(P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; P.w = 0; P.stuckT = P.wrongT = 0; };
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V = () => P.vx * Math.cos(P.h) + P.vz * Math.sin(P.h), rs = [];
    for (const [m, sd] of [[430, -1], [600, -1], [1400, 1], [1980, -1], [2460, -1], [2960, 1], [3480, 1]]) { const i = T.idx(T.startS + m), G = T.sand[sd > 0 ? 1 : 0], o = (G[2 * i] + G[2 * i + 1]) / 2, x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o;
      put(x, z, T.hd[i] + sd * 0.5, 2, i); const kod = T.surface(P.q); let t = 0;
      while (t < 25 && Math.abs(P.q.d) > T.w - 1) { const la = T.idx(P.q.s + 25), h = Math.atan2(T.pz[la] - P.z, T.px[la] - P.x); step(Math.max(-1, Math.min(1, wrap(h - P.h) * 2.5)), V() < 12 ? 0.8 : 0, 0); t += DT; }
      rs.push({ m, kod, t }); }
    check('sand: from the middle of each trap a car drives itself back to the road (under 25 s)', rs.every(x => x.kod === 3 && x.t < 25), rs.map(x => `${x.m} m: ${x.kod}, ${x.t.toFixed(1)} s`).join('; '));
  } finally { Math.random = orig; }
}
// 5z. the woods' floor (js/world-bikernieki.js bkFloor): its low plants only on the woods' land cover, past the barriers, clear of what is
// built, laid after the buildings, without shadows; the lakes without the water picture (its bright swirls), the shore band with its own clock
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'world-bikernieki.js'), 'utf8').replace(/\/\/.*$/gm, '');
  const f = src.slice(src.indexOf('function bkFloor('), src.indexOf('const LOT_NEAR'));
  check('the woods\' floor: plants in the woods only, past the barriers, clear of the built, no shadow, after the buildings; the lakes and their shore plain dark water',
    /near\.dd < 1\.8/.test(f) && /nrLC\(px, pz\) !== 1/.test(f) && /ex\(px, pz\)/.test(f) && !/castShadow/.test(f) && src.indexOf('bkFloor(o, st)') > src.indexOf('st.buildings++') && (src.match(/color: BK_LAKE, plain: true/g) || []).length === 2 && /asWater\(wm\.material\)/.test(src) && /asWater\(sm\.material\)/.test(src) && !/addShore/.test(src));
}
// 6. a whole race: 12 AI and the player on the autopilot, 2 laps, everyone to the finish without a rescue; in the rain 10-25 % slower (a third less grip in the wet: docs/dez-sneg.md)
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0, st = 0, pesek = 0;
    while (t < 600 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } for (const c of r.cars) if (!c.finished) { st++; if (T.surface(c.q) === 3) pesek++; } }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc, st, pesek };
  } finally { Math.random = orig; }
};
{
  const d = race(0), w = race(1);
  check('race: 13 cars, 2 laps, all to the finish, no rescue; the winner in 2.5-5 min', d.fin === 13 && d.cars === 13 && !d.resc && d.win > 150 && d.win < 300, `${d.fin}/${d.cars}, winner ${d.win && d.win.toFixed(2)} s, ${d.resc} rescues`);
  check('race, dry and in the rain: no car drives onto the sand (at most a slide: under 0.5 % of the steps)', d.pesek < d.st * 0.005 && w.pesek < w.st * 0.005, `${d.pesek} of ${d.st} steps dry, ${w.pesek} of ${w.st} in the rain`);
  check('race in the rain: all to the finish, no rescue, the winner 10-25 % slower', w.fin === 13 && !w.resc && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${w.fin}/${w.cars}, winner ${w.win && w.win.toFixed(2)} s (${((w.win / d.win - 1) * 100).toFixed(1)} % slower)`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
