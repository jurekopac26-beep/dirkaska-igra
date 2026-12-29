// Sakhir, Bahrajn: the circuit in the desert of the south of the island of Bahrain (5.41 km, clockwise; docs/proge/sakhir.md).
// The layout at its real length, clockwise; its corners by plain descriptions in their order round the lap, each turning its way, the
// hairpin of Turn 1 the tightest, the tight left of Turn 10 evened out (OSM's few nodes made it tighter than the hairpin:
// tools/sakhir/build.py, smooth_bend); the heights (the desert's low hills: Turn 4 and the top of the climb to Turn 13 the highest, the
// main straight and the valley of Turn 8 the lowest, about 15 m apart); the pits on the right of the main straight; the wide run-offs; the
// scenery data (terrain, land cover, the eight grandstands named after the places of the island, the pit building, the tower, the
// buildings, the service roads, the floodlight masts, the street lamps, the walls, the palms, the ponds; no names of the circuit, its stands or sponsors); a whole AI
// race in the dry and in the rain.
//   node tests/sakhir.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'sakhir'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z), lat: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] }; };
const kAt = (d) => -T.k[T.idx(T.startS + d)];   // (Track.k > 0: a right-hander; here + left)
const hAt = (d) => T.hy[T.idx(T.startS + d)];
const past = (x, z) => { const q = near(x, z); return Math.abs(q.lat) - (q.lat > 0 ? T.br[q.i] : T.bl[q.i]); };   // metres past the barrier on its side
const corners = (x, z, L, W, deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2]); };
const boxPast = (x, z, L, W, deg) => Math.min(...corners(x, z, L, W, deg).map(([cx, cz]) => past(cx, cz)));

// 1. the track: its name (a place and its country), a closed circuit of 2 laps, 5.41 km within 3 % (realKm 5.412), clockwise, not a test
// track nor one waiting for a choice; at least 230 degrees of turning a kilometre (the game's smoothed line: about 264)
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: negative = clockwise)
  let turn = 0; for (let i = 0; i < T.N; i++) turn += Math.abs(T.k[i]) * T.ds;
  const perKm = turn * 180 / Math.PI / (T.len / 1000);
  check('track: "Sakhir, Bahrajn" (English "Sakhir, Bahrain"), a closed circuit, 2 laps, 5.41 km within 3 % (realKm 5.412), clockwise, not a test track, at least 230 °/km of turning',
    def.name === 'Sakhir, Bahrajn' && def.en.name === 'Sakhir, Bahrain' && !T.open && def.laps === 2 && Math.abs(T.len / 5412 - 1) < 0.03 && def.realKm === 5.412 && area < 0 && !def.test && !def.pending && perKm > 230,
    `${T.len.toFixed(1)} m (${((T.len / 5412 - 1) * 100).toFixed(1)} %), area ${Math.round(area / 2)} m², ${Math.round(perKm)} °/km`);
}
// 2. the corners by plain descriptions (no names of people, firms or the circuit), in their order round the lap from the start line, each
// turning its way (+1 left, -1 right) by at least the given angle within 50 m of its place; the hairpin of Turn 1 the tightest (12-14 m on
// the centre line), the tight left of Turn 10 no tighter than 14 m (evened out: smooth_bend), the nearest legs of the lap apart; the 15
// corners' apexes (def.turns) each on the road, in their order
{
  const want = { 'Desna lasnica': [-1, 110], 'Levi za lasnico': [1, 50], 'Hitri desni pregib': [-1, 20], 'Desni na vrhu': [-1, 90], 'Hitri levi': [1, 15], 'Desni v esih': [-1, 60],
    'Levi v dolino': [1, 45], 'Lasnica v dolini': [-1, 120], 'Dolgi levi': [1, 40], 'Ostri levi': [1, 105], 'Dolgi levi pod klancem': [1, 75], 'Hitri desni': [-1, 25],
    'Desni na vrhu klanca': [-1, 75], 'Desni na koncu ravnine': [-1, 75], 'Zadnji desni': [-1, 20] };
  const order = ['Desna lasnica', 'Levi za lasnico', 'Hitri desni pregib', 'Desni na vrhu', 'Hitri levi', 'Desni v esih', 'Levi v dolino', 'Lasnica v dolini', 'Dolgi levi', 'Ostri levi',
    'Dolgi levi pod klancem', 'Hitri desni', 'Desni na vrhu klanca', 'Desni na koncu ravnine', 'Zadnji desni', 'Ciljna ravnina'];
  const turn = (s) => { let a = 0; for (let d = -50; d <= 50; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turn(q.i * T.ds) }; });
  check('corners: the 16 named places in their order round the lap (the right hairpin ... the main straight), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const cs = at.filter(c => want[c.nm]);
  check('corners: each turns its way: right into the hairpins, at the tops, in the esses, the kinks and the last two; left after the hairpin, the fast one, down into the valley, the long and the tight one and under the climb',
    cs.length === 15 && cs.every(c => Math.sign(c.deg) === want[c.nm][0] && Math.abs(c.deg) >= want[c.nm][1]), cs.map(c => `${c.nm} ${c.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(c.deg))}°`).join(', '));
  const tight = (a, b) => { let k = 0; for (let d = a; d <= b; d += T.ds) k = Math.max(k, Math.abs(kAt(d))); return 1 / k; };
  let kmax = 0; for (let i = 0; i < T.N; i++) kmax = Math.max(kmax, Math.abs(T.k[i]));
  const r1 = tight(450, 650), r10 = tight(2450, 2650);
  let legs = 1e9; for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const a = Math.abs(i - j) * T.ds; if (Math.min(a, T.len - a) < 80) continue; legs = Math.min(legs, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  check('track: the hairpin of Turn 1 the tightest bend (12-14 m radius on the centre line), the tight left of Turn 10 no tighter than 14 m; the legs of the lap at least 40 m apart',
    1 / kmax >= 12 && r1 < 14 && Math.abs(r1 - 1 / kmax) < 0.01 && r10 >= 14 && legs >= 40, `tightest radius ${(1 / kmax).toFixed(1)} m, Turn 1 ${r1.toFixed(1)} m, Turn 10 ${r10.toFixed(1)} m, nearest legs ${legs.toFixed(1)} m`);
  check('track: the 15 corners\' apexes (def.turns: the boards and the marshals by them) each on the road, in their order round the lap',
    def.turns.length === 15 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)));
}
// 3. the heights: 13-18 m from the lowest (the main straight) to the highest (Turn 4 on the hill, 1.25-1.45 km after the start line); the
// top of the climb to Turn 13 (3.7-4.0 km) within 1.5 m of it, the valley of Turn 8 (1.95-2.3 km) within 2 m of the lowest; the steepest
// grade 4-5.5 % down the esses (1.8-2.0 km), the climb to Turn 13 3.5-5 % (3.4-3.7 km); the main straight level (under 1 % from before
// the brakes of Turn 15 to after the start line)
{
  let lo = 1e9, hi = -1e9, iHi = 0, g = 0, iG = 0; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, T.hy[i]); if (T.hy[i] > hi) { hi = T.hy[i]; iHi = i; } if (Math.abs(T.grade[i]) > g) { g = Math.abs(T.grade[i]); iG = i; } }
  const dHi = dS(iHi * T.ds), dG = dS(iG * T.ds);
  let h13 = -1e9, h8 = 1e9, up = 0, dUp = 0; for (let d = 3700; d <= 4000; d += T.ds) h13 = Math.max(h13, hAt(d)); for (let d = 1950; d <= 2300; d += T.ds) h8 = Math.min(h8, hAt(d));
  for (let d = 0; d < T.len; d += T.ds) { const gr = T.grade[T.idx(T.startS + d)]; if (gr > up) { up = gr; dUp = d; } }
  let gm = 0; for (let d = -380; d <= 120; d += T.ds) gm = Math.max(gm, Math.abs(T.grade[T.idx(T.startS + d)]));
  check('heights: 13-18 m from the lowest (the main straight) to the highest (Turn 4, 1.25-1.45 km after the start line), the top of the climb to Turn 13 within 1.5 m of it, the valley of Turn 8 within 2 m of the lowest',
    hi - lo > 13 && hi - lo < 18 && dHi > 1250 && dHi < 1450 && hi - h13 < 1.5 && h8 - lo < 2 && hAt(0) - lo < 1,
    `${(hi - lo).toFixed(1)} m, highest at ${Math.round(dHi)} m, Turn 13 ${(hi - h13).toFixed(1)} m lower, Turn 8 ${(h8 - lo).toFixed(1)} m above the lowest, the start line ${(hAt(0) - lo).toFixed(1)} m`);
  check('heights: the steepest grade 4-5.5 % down the esses (1.8-2.0 km), the climb to Turn 13 3.5-5 % (3.4-3.7 km), the main straight under 1 %',
    g > 0.04 && g < 0.055 && T.grade[iG] < 0 && dG > 1800 && dG < 2000 && up > 0.035 && up < 0.05 && dUp > 3400 && dUp < 3700 && gm < 0.01,
    `steepest ${(g * 100).toFixed(1)} % at ${Math.round(dG)} m, steepest climb ${(up * 100).toFixed(1)} % at ${Math.round(dUp)} m, the main straight ${(gm * 100).toFixed(2)} %`);
}
// 4. the pits: the lane on the right of the main straight from before the start line to after it, the straight no tighter than a 300 m
// radius along the boxes, the 13 crews' boxes in the lane, the pit wall on the right along it; the start line on the main straight's sign
// side; the run-offs: the barriers more than 3 m past the asphalt along more than 90 % of the lap (both sides; the pit wall is the nearest, 2.5 m)
{
  const P = def.pit, p0 = T.pitAt(T.startS); let kmax = 0; for (let d = P[1] + 60; d <= P[2] - 30; d += T.ds) kmax = Math.max(kmax, Math.abs(T.k[T.idx(T.startS + d)]));
  const fs = def.names.find(c => c[0] === 'Ciljna ravnina'), dfs = near(fs[1], fs[2]).d, nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the right of the main straight past the start line, the straight no tighter than a 300 m radius along the boxes, 13 boxes in the lane (the player\'s among them), the pit wall on the right along it',
    !!p0 && p0.t > 0.99 && P[0] > 0 && P[1] < -100 && P[2] > 100 && 1 / kmax > 300 && dfs > T.len - 400 && nBox === 13 && def.pitRow[0] > P[1] + 60 && def.pitRow[1] < P[2] - 30
      && P[3] > def.pitRow[0] && P[3] < def.pitRow[1] + 10 && def.walls.some(w => w[0] <= P[1] && w[1] >= P[2] && w[2] === 1),
    `lane ${P[1]} .. ${P[2]} m, ${P[0]} m to the right, tightest radius along the boxes ${(1 / kmax).toFixed(0)} m, ${nBox} boxes, the straight's sign ${Math.round(dfs - T.len)} m`);
  let all = 0, wide = 0, min = 1e9; for (let i = 0; i < T.N; i++) for (const b of [T.bl[i], T.br[i]]) { const e = b - T.w; all++; if (e > 3) wide++; min = Math.min(min, e); }
  check('run-offs: the barriers more than 3 m past the asphalt along more than 90 % of the lap, nowhere nearer than the pit wall (2.5 m)', wide / all > 0.9 && min >= 2.4, `${(wide / all * 100).toFixed(1)} % past 3 m, nearest ${min.toFixed(1)} m`);
}
// 5. the scenery data (tools/sakhir/build.py): terrain and land cover round the track; the eight grandstands (OSM outlines, named after
// the places of the island), all under their tent roofs, behind the barriers, the main one on the left of the main straight across from the
// pits; the pit building behind the boxes and the tower in the paddock on the right; the buildings, the service roads, the circuit's other
// layouts with the drag strip, the floodlight masts, the palms and the ponds (OSM); only place names
{
  const sk = def.sk, inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 300 || T.px[i] > x1 - 300 || T.pz[i] < g.z0 + 300 || T.pz[i] > z1 - 300) return false; return true; };
  const S = sk.stands, sp = S.map(s => boxPast(s[0], s[1], s[2], s[3], s[4])), main = near(S[0][0], S[0][1]);
  check('scenery: terrain and land cover 300 m and more round the whole track; 8 grandstands (SAKHIR, AWALI, ZALLAQ, RIFFA, MANAMA, ISA TOWN, HAMAD TOWN, MUHARRAQ), all roofed, behind the barriers, SAKHIR on the left of the main straight with the deepest roof',
    inGrid(def.dem) && inGrid(def.lc) && S.map(s => s[8]).join() === 'SAKHIR,AWALI,ZALLAQ,RIFFA,MANAMA,ISA TOWN,HAMAD TOWN,MUHARRAQ' && S.every(s => s[7] > 0) && sp.every(p => p > -0.1)
      && main.lat < 0 && main.d < 100 && S[0][7] === Math.max(...S.map(s => s[7])),
    S.map((s, k) => `${s[8]} ${sp[k].toFixed(1)} m`).join(', '));
  const pb = sk.pitb, tw = sk.tower, pbq = near(pb[0], pb[1]), twq = near(tw[0], tw[1]);
  let bOut = 0; for (let k = 0; k < sk.bld.length; k += 6) if (boxPast(sk.bld[k], sk.bld[k + 1], sk.bld[k + 2], sk.bld[k + 3], sk.bld[k + 4]) >= 1) bOut++;
  check('scenery: the pit building behind the boxes on the right of the main straight, the tower in the paddock behind it, 30 or more buildings outside the barriers',
    pbq.lat > 0 && boxPast(pb[0], pb[1], pb[2], pb[3], pb[4]) > 10 && twq.lat > 0 && past(tw[0], tw[1]) - tw[2] > 10 && bOut >= 30,
    `pit building ${boxPast(pb[0], pb[1], pb[2], pb[3], pb[4]).toFixed(1)} m past the barrier, tower ${(past(tw[0], tw[1]) - tw[2]).toFixed(1)} m, ${bOut} of ${sk.bld.length / 6} buildings outside`);
  let nr = 0, np = 0, inb = 0, short = 0; for (let k = 0; k < sk.svc.length;) { const m = sk.svc[k]; nr++; if (m < 2) short++;
    for (let q = 0; q < m; q++) { if (past(sk.svc[k + 1 + q * 2], sk.svc[k + 2 + q * 2]) < 0) inb++; np++; } k += 1 + m * 2; }
  let na = 0, drag = 0; for (let k = 0; k < sk.alt.length;) { const m = sk.alt[k]; na++; if (m < 0) drag++; k += 1 + Math.abs(m) * 2; }
  check('scenery: 10 or more service roads (OSM), each of 2 points or more, at most 15 % of their points inside the barriers (where the game\'s run-offs are wider: the world leaves those bits out); the other layouts with the drag strip',
    nr >= 10 && !short && inb / np <= 0.15 && na >= 5 && drag >= 1, `${nr} roads, ${np} points, ${inb} inside the barriers; ${na} ways of the other layouts, ${drag} of the drag strip`);
  check('scenery: 100 or more floodlight masts, 200 or more palms, 3 ponds (OSM)', sk.mast.length / 2 >= 100 && sk.trees.length / 2 >= 200 && sk.lakes.length === 3,
    `${sk.mast.length / 2} masts, ${sk.trees.length / 2} palms, ${sk.lakes.length} ponds`);
  {   // the gravel bed on the outside of Turn 4 (OSM natural=shingle; sakhir-prod B): part of its outline inside the left barrier at 1380-1440 m, drawn (js/world-sakhir.js skProd) and,
    // since the user's choice of 24. 12. 2026 (»Vozi se kot po produ«), driven as gravel (def.sand; 3): on the drawn bed only (its edges as skProd finds them, within 0.5 m), the rest
    // of the run-off as asphalt as before (4), the road, the kerbs and every other place of the lap as without the field
    const P = sk.prod || [], p = P[0] || [], pts = []; for (let k = 0; k + 1 < p.length; k += 2) pts.push(near(p[k], p[k + 1]));
    const inside = pts.filter(q => q.lat < 0 && q.d > 1370 && q.d < 1445 && -q.lat < T.bl[q.i]).length;
    const sfAt = (TT, i, o, t) => { const j = (i + 1) % T.N, f = t || 0; return TT.surface(TT.query(T.px[i] + (T.px[j] - T.px[i]) * f - T.nx[i] * o, T.pz[i] + (T.pz[j] - T.pz[i]) * f - T.nz[i] * o, i, {})); };   // (o metres left of the centre line)
    const i = T.idx(T.startS + 1415), S = def.sand || [], e = S[0] || [];
    check('scenery: one gravel bed (OSM), some of its outline inside the left barrier at Turn 4; one zone driven as gravel on the same outline (def.sand, sandOwn), 0.7 m short of the barrier; gravel in its middle, the run-off beside it and the kerb as before',
      P.length === 1 && pts.length >= 10 && inside >= 5 && S.length === 1 && e[2] === -1 && e[4] === 0.7 && def.sandOwn === true && JSON.stringify(e[3]) === JSON.stringify(p) && sfAt(T, i, T.bl[i] - 6) === 3 && sfAt(T, i, T.bl[i] - 0.4) === 4 && sfAt(T, i, T.w + T.curbW + 3) === 4 && sfAt(T, i, T.w + 0.5) === 1 && sfAt(T, i, 0) === 0,
      `${P.length} bed, ${pts.length} points, ${inside} inside the barrier; surfaces ${[T.bl[i] - 6, T.bl[i] - 0.4, T.w + T.curbW + 3, T.w + 0.5, 0].map(o => sfAt(T, i, o)).join('/')}`);
    // the drawn bed, as skProd lays it: per sample from the first to the last point of the outline between 2.6 m past the kerb and 0.7 m before the barrier (0.5 m steps, the edges halved in)
    const inP = (x, z) => { let c = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) if ((p[a + 1] > z) !== (p[b + 1] > z) && x < (p[b] - p[a]) * (z - p[a + 1]) / (p[b + 1] - p[a + 1]) + p[a]) c = !c; return c; };
    const row = new Array(T.N).fill(null);
    for (let k = 0; k < T.N; k++) { if (!T.gravL[k]) continue; const inn = T.w + T.curbW + 2.6, outr = T.bl[k] - 0.7, ins = (o) => inP(T.px[k] - T.nx[k] * o, T.pz[k] - T.nz[k] * o); let o0 = -1, o1 = -1;
      for (let o = inn; o <= outr + 1e-6; o += 0.5) if (ins(o)) { if (o0 < 0) o0 = o; o1 = o; }
      if (o0 < 0) continue;
      if (o0 > inn) { let lo = o0 - 0.5, hi = o0; for (let q = 0; q < 5; q++) { const m = (lo + hi) / 2; if (ins(m)) hi = m; else lo = m; } o0 = hi; }
      if (o1 < outr - 0.5) { let lo = o1, hi = o1 + 0.5; for (let q = 0; q < 5; q++) { const m = (lo + hi) / 2; if (ins(m)) lo = m; else hi = m; } o1 = lo; } else o1 = outr;
      if (o1 - o0 > 0.3) row[k] = [o0, o1]; }
    const G = T.sand ? T.sand[0] : [], on = []; let edge = 0, extra = 0;
    for (let k = 0; k < T.N; k++) { if (row[k]) { on.push(k); edge = Math.max(edge, Math.abs(G[2 * k] - row[k][0]), Math.abs(G[2 * k + 1] - row[k][1])); } else if (G[2 * k + 1] > G[2 * k]) extra++; if (T.sand && T.sand[1][2 * k + 1] > T.sand[1][2 * k]) extra++; }
    // every surface of the lap against the track without the field: changed (asphalt of the run-off, 4, to gravel, 3) inside the drawn sheet only, a point where the two differ at most 0.5 m from its edge
    const d0 = Object.assign({}, def); delete d0.sand; delete d0.sandOwn; const T0 = new C.Track(d0); let ch = 0, drugo = 0, miss = 0, worst = 0;
    const sheet = (k, t) => { const a = row[k], c = row[(k + 1) % T.N]; if (!a && !c) return null; const m = (r) => [(r[0] + r[1]) / 2, (r[0] + r[1]) / 2], A = a || m(c), B = c || m(a); return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; };
    for (let k = 0; k < T.N; k++) { const fine = on.length && k >= on[0] - 3 && k <= on[on.length - 1] + 3;
      for (let t = 0.1; t < 1; t += fine ? 0.2 : 0.45) for (const sd of [-1, 1]) for (let o = 0, bar = sd > 0 ? T.br[k] : T.bl[k]; o < bar - 0.02; o += fine ? 0.1 : 1) {
        const j = (k + 1) % T.N, x = T.px[k] + (T.px[j] - T.px[k]) * t + T.nx[k] * sd * o, z = T.pz[k] + (T.pz[j] - T.pz[k]) * t + T.nz[k] * sd * o, q = T.query(x, z, k, {}), a = T.surface(q), b = T0.surface(T0.query(x, z, k, {}));
        const ad = Math.abs(q.d), D = q.d < 0 ? sheet(q.a, q.t) : null, inD = !!D && ad > D[0] && ad < D[1];   // (the sheet: straight from sample to sample, as it is drawn)
        if (a !== b) { ch++; if (a !== 3 || b !== 4) drugo++; } if ((a !== b) !== inD) { miss++; worst = Math.max(worst, D ? Math.min(Math.abs(ad - D[0]), Math.abs(ad - D[1])) : 99); } } }
    check('the gravel bed: driven on the drawn sheet only (its edges within 0.5 m of the drawn ones at each of its samples, no other zone); round the whole lap nothing else changed against the track without the field (asphalt, kerbs, the other run-offs)',
      on.length >= 20 && edge < 0.5 && !extra && ch > 500 && !drugo && worst < 0.5 && T0.len === T.len && T0.w === T.w && [...T0.bl].join() === [...T.bl].join() && [...T0.br].join() === [...T.br].join(),
      `${on.length} samples (${on.length ? Math.round(dS(on[0] * T.ds)) + '-' + Math.round(dS(on[on.length - 1] * T.ds)) : '-'} m), edges within ${edge.toFixed(2)} m, ${ch} points changed (${drugo} other than 4 to 3), ${miss} at an edge, at most ${worst.toFixed(2)} m from it`);
  }
  let lOut = 0; for (let k = 0; k < sk.lamp.length; k += 2) if (past(sk.lamp[k], sk.lamp[k + 1]) >= 1.5) lOut++;
  check('scenery: 250 or more street lamps (OSM) by the service roads, nine in ten of them past the barriers', sk.lamp.length / 2 >= 250 && lOut >= 0.9 * sk.lamp.length / 2, `${sk.lamp.length / 2} lamps, ${lOut} past the barriers`);
  // the concrete along the track (wallS of the look in js/world-sakhir.js, read from the source: the world needs a browser)
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'world-sakhir.js'), 'utf8'), runs = (k) => JSON.parse(new RegExp(k + ': (\\[\\[.*\\]\\]),').exec(src)[1]);
  check('Bahrain has no snow and no autumn leaves: the world painted for every season itself, rain in winter (noSnow, ownSeason)', /out\.noSnow = true; out\.ownSeason = true;/.test(src));
  const W = runs('wallS'), N = runs('netS'), sum = W.reduce((a, w) => a + w[1] - w[0], 0);
  const apart = (r) => r.every((w, i) => r.every((v, j) => i === j || v[2] !== w[2] || v[1] <= w[0] || v[0] >= w[1]));
  check('scenery: the concrete walls along the track (OSM) 3.5-4 km, each run on the lap, none over another on its side', sum > 3500 && sum < 4000 && [...W, ...N].every(w => w[0] >= 0 && w[1] > w[0] && w[1] < T.len && Math.abs(w[2]) === 1) && apart([...W, ...N]),
    `${W.length} runs, ${sum} m; the fence alone ${N.reduce((a, w) => a + w[1] - w[0], 0)} m`);
  // the two helipads (js/world-sakhir-dan.js, from its source): beyond the reach of the world's grid (nrNear: 64 m, its i then -1), so the road
  // beside them, for their heading and the marshal's place, comes from the full scan (T.nearestIdx)
  const dan = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'world-sakhir-dan.js'), 'utf8'), pads = JSON.parse((/of (\[\[121\.9.*?\]\])\)/.exec(dan) || [])[1] || '[]').map(([x, z]) => near(x, z));
  check('scenery: the two helipads right of the straight before Turn 11 (3.1-3.25 km), 55-75 m from the road, turned by the road beside them (T.nearestIdx, not nrNear(x, z).i)',
    pads.length === 2 && pads.every(q => q.d > 3100 && q.d < 3250 && q.lat > 0 && q.off > 55 && q.off < 75) && !/nrNear\([^()]*\)\.i\b/.test(dan), pads.map(q => `${Math.round(q.d)} m, ${q.off.toFixed(1)} m off`).join('; '));
  const words = JSON.stringify([def.name, def.desc, def.en, def.names, S.map(s => s[8])]);
  check('names: only places and plain descriptions (no name of the circuit, its stands, races or sponsors)', !/formula|grand prix|\bgp\b|batelco|gulf air|international|university|victory|first turn|tower/i.test(words));
}
// 6. a whole race: 12 AI and the player on the autopilot, 2 laps, everyone to the finish without a rescue; in the rain 10-25 % slower (a third less grip in the wet: docs/dez-sneg.md)
const onBed = (q) => { const G = T.sand[0], a = 2 * q.a, b = 2 * ((q.a + 1) % T.N), o = Math.abs(q.d); return G[a + 1] > 0 && G[b + 1] > 0 && o > G[a] + (G[b] - G[a]) * q.t && o < G[a + 1] + (G[b + 1] - G[a + 1]) * q.t; };   // (on the gravel bed of Turn 4: Core, Track.surface)
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0, bed = 0;
    while (t < 900 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } for (const c of r.cars) if (!c.finished && c.q.d < 0 && onBed(c.q)) bed++; }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc, bed };
  } finally { Math.random = orig; }
};
{
  const d = race(0), w = race(1);
  check('race: 13 cars, 2 laps, all to the finish, no rescue; the winner in 3.5-5.5 min', d.fin === 13 && d.cars === 13 && !d.resc && d.win > 210 && d.win < 330, `${d.fin}/${d.cars}, winner ${d.win && d.win.toFixed(2)} s, ${d.resc} rescues`);
  check('the same two races: no car on the gravel bed of Turn 4 (it lies 8 m and more past the kerb: the racing line and the lap times are as without it)', d.bed === 0 && w.bed === 0, `${d.bed} steps on it in the dry, ${w.bed} in the rain`);
  check('race in the rain: all to the finish, no rescue, the winner 10-25 % slower', w.fin === 13 && !w.resc && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${w.fin}/${w.cars}, winner ${w.win && w.win.toFixed(2)} s (${((w.win / d.win - 1) * 100).toFixed(1)} % slower)`);
}

// the gravel bed of Turn 4 under a car (def.sand; the user's choice of 24. 12. 2026): one car on its own. From a standstill in the middle of the bed, turned away from
// the road, it drives itself back to the road at each of five places along it; rolling across it without throttle it loses more speed than over the same ground of the track
// without the field (the game's gravel, no figure of its own); running wide off the road at 40 m/s under the brakes it stays inside the barrier
{
  const orig = Math.random;
  try {
    const d0 = Object.assign({}, def); delete d0.sand; delete d0.sandOwn; const T0 = new C.Track(d0);
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), G = T.sand[0], on = []; for (let i = 0; i < T.N; i++) if (G[2 * i + 1] - G[2 * i] > 1) on.push(i);
    const solo = (TT) => { Math.random = seeded(3); const r = new C.Race(TT, { numAI: 0, playerGrid: 1, laps: 9, playerModel: C.MODELS[4], assist: 0, phys: 'cs', seed: 11, difficulty: 1, damage: 0 }), P = r.player; r.start(); let k = 0;
      const step = (st, thr, brk) => { Math.random = seeded(5000 + (++k)); P.digitalSteer = false; P.inSteer = st; P.inThr = thr; P.inBrk = brk; P.inHand = 0; r.step(DT); };
      while (r.state !== 'race' && k < 2000) step(0, 0, 1);
      const put = (x, z, h, v, i) => { P.place(x, z, h); P.q = TT.query(x, z, i, {}); P.y = P.py = P.roadY = TT.yAt(P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; P.w = 0; P.stuckT = P.wrongT = 0; };
      return { P, step, put, V: () => Math.hypot(P.vx, P.vz) }; };
    const A = solo(T), rs = [];
    for (const f of [0.1, 0.3, 0.5, 0.7, 0.9]) { const i = on[Math.round(f * (on.length - 1))], mid = (G[2 * i] + G[2 * i + 1]) / 2, x = T.px[i] - T.nx[i] * mid, z = T.pz[i] - T.nz[i] * mid, P = A.P;
      A.put(x, z, T.hd[i] - 0.5, 2, i); const kod = T.surface(P.q); let t = 0, far = -99;
      while (t < 25 && Math.abs(P.q.d) > T.w - 1) { const la = T.idx(P.q.s + 25), h = Math.atan2(T.pz[la] - P.z, T.px[la] - P.x); A.step(Math.max(-1, Math.min(1, wrap(h - P.h) * 2.5)), A.V() < 12 ? 0.8 : 0, 0); far = Math.max(far, Math.abs(P.q.d) - T.bl[P.q.a]); t += DT; }
      rs.push({ m: Math.round(dS(i * T.ds)), kod, t, far }); }
    check('the gravel bed: gravel (3) under a car standing in its middle at five places along it; from there it drives itself back to the road within 25 s, never past the barrier',
      on.length >= 15 && rs.every(x => x.kod === 3 && x.t < 25 && x.far < 0), rs.map(x => `${x.m} m: ${x.kod}, ${x.t.toFixed(1)} s`).join('; '));
    // rolling along the bed's middle line without throttle for 1.5 s from 25 m/s: on the bed and on the same ground of the track without it
    const roll = (TT) => { const S = solo(TT), P = S.P, i = on[2], j = on[on.length - 3], o = (k) => (G[2 * k] + G[2 * k + 1]) / 2, x = T.px[i] - T.nx[i] * o(i), z = T.pz[i] - T.nz[i] * o(i), h = Math.atan2(T.pz[j] - T.nz[j] * o(j) - z, T.px[j] - T.nx[j] * o(j) - x);
      S.put(x, z, h, 25, i); let t = 0, g = 0, n = 0; while (t < 1.5) { S.step(0, 0, 0); t += DT; n++; if (TT.surface(P.q) === 3) g++; } return { v: S.V(), g: g / n }; };
    const a = roll(T), b = roll(T0);
    check('the gravel bed: a car rolling along it without throttle from 25 m/s loses more speed in 1.5 s than on the same line of the track without the field (there asphalt, as before)', a.g > 0.5 && b.g === 0 && a.v < b.v - 1 && b.v > 20,
      `${a.v.toFixed(1)} m/s after the bed (${Math.round(a.g * 100)} % of the way on gravel), ${b.v.toFixed(1)} m/s without it`);
    // running wide: from the road's left edge level with the bed's start, 40 m/s, aimed at the bed's middle, full brakes
    { const S = solo(T), P = S.P, i = on[0], j = on[Math.round(on.length / 2)], o = (G[2 * j] + G[2 * j + 1]) / 2, x = T.px[i] - T.nx[i] * (T.w - 1), z = T.pz[i] - T.nz[i] * (T.w - 1), h = Math.atan2(T.pz[j] - T.nz[j] * o - z, T.px[j] - T.nx[j] * o - x);
      S.put(x, z, h, 40, i); let t = 0, far = -99, g = 0; while (t < 12 && S.V() > 0.5) { S.step(0, 0, 1); t += DT; far = Math.max(far, Math.abs(P.q.d) - T.bl[P.q.a]); if (T.surface(P.q) === 3) g++; }
      let back = 0; while (back < 30 && Math.abs(P.q.d) > T.w - 1) { const la = T.idx(P.q.s + 25), hh = Math.atan2(T.pz[la] - P.z, T.px[la] - P.x); S.step(Math.max(-1, Math.min(1, wrap(hh - P.h) * 2.5)), S.V() < 12 ? 0.8 : 0, 0); back += DT; }
      check('the gravel bed: a car running wide off the road at 40 m/s under the brakes crosses onto the gravel, stays inside the barrier and drives back to the road', g > 0 && far < 0.5 && back < 30, `${(g * DT).toFixed(1)} s on the gravel, at most ${far.toFixed(1)} m past the barrier's line, back on the road in ${back.toFixed(1)} s`); }
  } finally { Math.random = orig; }
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
