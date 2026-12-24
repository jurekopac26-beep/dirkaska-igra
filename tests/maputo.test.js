// Maputo, Mozambik: the permanent circuit by the bay in Maputo, in the KaMaxaquene quarter (3.69 km, clockwise; docs/proge/maputo.md).
// The layout at its real length, clockwise; its 12 corners by plain descriptions in their order round the lap, each turning its way (the
// hairpin complex the tightest); the heights (a flat sandy coastal plain: under 2 m from the lowest to the highest, the main straight level);
// the pits on the right of the main straight, the main grandstand on the left; the run-offs; the scenery data (terrain, land cover, the bay
// ~150 m from the track and further, the plain on the horizon, the buildings by the paddock, the quarter's houses and streets, the coast
// road, the kart track, the service roads, the sports courts; no names of the circuit, its club or anyone); a whole AI race in the dry and in the rain.
//   node tests/maputo.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'maputo'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z), lat: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] }; };
const lines = (S, hd) => { const o = []; for (let k = 0; k < S.length;) { const h = hd ? S[k] : 0, m = S[k + hd], p = []; for (let q = 0; q < m; q++) p.push([S[k + 1 + hd + q * 2], S[k + 2 + hd + q * 2]]); k += 1 + hd + m * 2; o.push({ h, p }); } return o; };

// 1. the track: its name (a place and its country), a closed circuit of 3 laps, 3.69 km within 3 % (realKm 3.69), clockwise, not a test
// track nor one waiting for a choice; at least 200 degrees of turning a kilometre
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: negative = clockwise)
  let turn = 0; for (let i = 0; i < T.N; i++) turn += Math.abs(T.k[i]) * T.ds;
  const perKm = turn * 180 / Math.PI / (T.len / 1000);
  check('track: "Maputo, Mozambik" (English "Maputo, Mozambique"), a closed circuit, 3 laps, 3.69 km within 3 % (realKm 3.69), clockwise, not a test track, at least 200 °/km of turning',
    def.name === 'Maputo, Mozambik' && def.en.name === 'Maputo, Mozambique' && !T.open && def.laps === 3 && Math.abs(T.len / 3690 - 1) < 0.03 && def.realKm === 3.69 && area < 0 && !def.test && !def.pending && perKm > 200,
    `${T.len.toFixed(1)} m (${((T.len / 3690 - 1) * 100).toFixed(1)} %), area ${Math.round(area / 2)} m², ${Math.round(perKm)} °/km`);
}
// 2. the corners by plain descriptions (no names of people, firms or the circuit), in their order round the lap from the start line, each
// turning its way (+1 left, -1 right) by at least the given angle within 50 m of its place; the tightest bend in the hairpin complex (Turns
// 10 and 11), no bend under a 20 m radius, the nearest legs of the lap apart; the 12 apexes (the number boards) in their order
{
  const want = { 'Levi pregib na ravnini': [1, 5], 'Desni na koncu ravnine': [-1, 40], 'Dvojni desni': [-1, 55], 'Levi proti jugu': [1, 28], 'Desni ob hišah': [-1, 38],
    'Levi na zahodni strani': [1, 38], 'Desno-levi es': [-1, 45], 'Lasnica': [-1, 100], 'Levi za lasnico': [1, 50], 'Desni na ciljno ravnino': [-1, 60] };
  const order = ['Levi pregib na ravnini', 'Desni na koncu ravnine', 'Dvojni desni', 'Levi proti jugu', 'Ravnina proti jugozahodu', 'Desni ob hišah', 'Levi na zahodni strani',
    'Desno-levi es', 'Ravnina proti lasnici', 'Lasnica', 'Levi za lasnico', 'Desni na ciljno ravnino', 'Ciljna ravnina'];
  const turn = (s) => { let a = 0; for (let d = -50; d <= 50; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turn(q.i * T.ds) }; });
  check('corners: the 13 named places in their order round the lap (the kink on the straight ... the main straight), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const cs = at.filter(c => want[c.nm]);
  check('corners: each turns its way: 6 rights (the end of the straight, the double right, by the houses, the esses\' first part, the hairpin, onto the main straight) and 4 lefts (the kink, to the south, the west side, after the hairpin)',
    cs.length === 10 && cs.every(c => Math.sign(c.deg) === want[c.nm][0] && Math.abs(c.deg) >= want[c.nm][1]), cs.map(c => `${c.nm} ${c.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(c.deg))}°`).join(', '));
  let kmax = 0, ik = 0; for (let i = 0; i < T.N; i++) if (Math.abs(T.k[i]) > kmax) { kmax = Math.abs(T.k[i]); ik = i; }
  const t10 = near(...def.turns[9]).d, t11 = near(...def.turns[10]).d, dk = dS(ik * T.ds);
  let legs = 1e9; for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const a = Math.abs(i - j) * T.ds; if (Math.min(a, T.len - a) < 80) continue; legs = Math.min(legs, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  check('track: the tightest bend in the hairpin complex (Turns 10 and 11), no bend under a 20 m radius; the legs of the lap at least 40 m apart', 1 / kmax >= 20 && dk > t10 - 40 && dk < t11 + 40 && legs >= 40,
    `tightest radius ${(1 / kmax).toFixed(1)} m at ${Math.round(dk)} m (Turns 10-11 at ${Math.round(t10)}-${Math.round(t11)} m), nearest legs ${legs.toFixed(1)} m`);
  check('track: the 12 corners\' apexes (def.turns: the boards and the marshals by them) each on the road, in their order round the lap',
    def.turns.length === 12 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)));
}
// 3. the heights: a flat sandy coastal plain a few metres above the bay, under 2 m from the lowest to the highest, nowhere steeper than 3 %;
// the main straight level (the pits and the grandstand beside it: under 0.5 % from 230 m before the start line to 120 m after it)
{
  let lo = 1e9, hi = -1e9, g = 0; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, T.hy[i]); hi = Math.max(hi, T.hy[i]); g = Math.max(g, Math.abs(T.grade[i])); }
  let gm = 0; for (let d = -230; d <= 120; d += T.ds) gm = Math.max(gm, Math.abs(T.grade[T.idx(T.startS + d)]));
  check('heights: under 2 m from the lowest to the highest, nowhere steeper than 3 %, the main straight under 0.5 %', hi - lo > 0.5 && hi - lo < 2 && g <= 0.03 && gm < 0.005,
    `${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %, the main straight ${(gm * 100).toFixed(2)} %`);
}
// 4. the pits: the lane on the right of the main straight from before the start line to after it, the boxes in the lane, the pit wall on
// the right along it; the start line on the main straight's sign side; the main grandstand (MAPUTO, roofed) on the left; the run-offs: the
// barriers more than 3 m past the asphalt along more than 90 % of the lap (both sides; the pit wall the nearest, 2.5 m)
{
  const P = def.pit, p0 = T.pitAt(T.startS);
  const fs = def.names.find(c => c[0] === 'Ciljna ravnina'), dfs = near(fs[1], fs[2]).d, nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the right of the main straight past the start line, 10 or more boxes in the lane (the player\'s among them), the pit wall on the right along it',
    !!p0 && p0.t > 0.99 && P[0] > 0 && P[1] < -100 && P[2] > 100 && dfs > T.len - 400 && nBox >= 10 && def.pitRow[0] > P[1] + 60 && def.pitRow[1] < P[2] - 30
      && P[3] > def.pitRow[0] - 10 && P[3] < def.pitRow[1] + 10 && def.walls.some(w => w[0] <= P[1] && w[1] >= P[2] && w[2] === 1),
    `lane ${P[1]} .. ${P[2]} m, ${P[0]} m to the right, ${nBox} boxes, the straight's sign ${Math.round(dfs - T.len)} m`);
  check('grandstand: one, MAPUTO, roofed, on the left of the main straight by the start line', def.stands.length === 1 && def.stands[0][7] === 'MAPUTO' && def.stands[0][2] === -1 && !!def.stands[0][4] && def.stands[0][0] < 0 && def.stands[0][1] > -100,
    JSON.stringify(def.stands.map(s => [s[0], s[1], s[2], s[7]])));
  let all = 0, wide = 0, min = 1e9; for (let i = 0; i < T.N; i++) for (const b of [T.bl[i], T.br[i]]) { const e = b - T.w; all++; if (e > 3) wide++; min = Math.min(min, e); }
  check('run-offs: the barriers more than 3 m past the asphalt along more than 90 % of the lap, nowhere nearer than the pit wall (2.5 m)', wide / all > 0.9 && min >= 2.4, `${(wide / all * 100).toFixed(0)} % past 3 m, nearest ${min.toFixed(1)} m`);
}
// 5. the scenery data (tools/maputo/build.py, okolica.py): terrain and land cover round the track, the bay (its level the finish line's
// height below it, the terrain's sea cells under it, none nearer than 120 m to the track: the user's choice, ~150 m), the plain on the horizon,
// the buildings by the paddock, 2000 or more houses of the quarter, its streets (sandy and paved), the coast road and the street to the north,
// the kart track, the service roads, the sports courts (OSM); only place names
{
  const sk = def.sk, inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 300 || T.px[i] > x1 - 300 || T.pz[i] < g.z0 + 300 || T.pz[i] > z1 - 300) return false; return true; };
  const nHs = Buffer.from(sk.hs, 'base64').length / 10;
  check('scenery: terrain and land cover 300 m and more round the whole track; 5 or more buildings by the paddock, 2000 or more houses in the quarter, the plain on the horizon (def.far, 10 rings to 11.5 km)',
    inGrid(def.dem) && inGrid(def.lc) && sk.bld.length / 6 >= 5 && nHs >= 2000 && def.far && def.far.r.length === 10 && def.far.r[9] === 11500, `${sk.bld.length / 6} buildings, ${nHs} houses`);
  const D = def.dem, bin = Buffer.from(D.b64, 'base64'); let nSea = 0, md = 1e9;
  for (let j = 0; j < D.nz; j++) for (let i = 0; i < D.nx; i++) if (D.lo + bin[j * D.nx + i] * D.step < sk.sea.y - 0.5) { nSea++; md = Math.min(md, near(D.x0 + (i + 0.5) * D.cell, D.z0 + (j + 0.5) * D.cell).off); }
  let mp = 1e9; for (let k = 0; k + 1 < sk.sea.p.length; k += 2) mp = Math.min(mp, near(sk.sea.p[k], sk.sea.p[k + 1]).off);
  check('scenery: the bay at the finish line\'s height below it (2-4 m), the terrain\'s sea cells under it (1000 or more), its nearest water and shore 120-250 m from the track',
    sk.sea.y < -2 && sk.sea.y > -4 && nSea >= 1000 && md >= 120 && md < 250 && mp >= 120, `bay ${sk.sea.y} m, ${nSea} cells, nearest water ${md.toFixed(0)} m, nearest shore point ${mp.toFixed(0)} m`);
  const ways = (L, onRoad) => { let np = 0, inb = 0, short = 0; for (const w of L) { if (w.p.length < 2) short++; for (const [x, z] of w.p) { const q = near(x, z); np++; if (onRoad(q)) inb++; } } return { nr: L.length, np, inb, short }; };
  const inside = (q) => q.off < (q.lat > 0 ? T.br[q.i] : T.bl[q.i]);
  const st = ways(lines(sk.st, 1), inside), sv = ways(lines(sk.svc, 0), inside), mr = ways(lines(sk.mar, 1), inside), kt = ways(lines(sk.kart, 0), (q) => q.off < T.w - 0.5), pd = lines(sk.pad, 0);
  const paved = lines(sk.st, 1).filter(w => w.h).length;
  check('scenery: 100 or more streets of the quarter (a few paved), 10 or more service roads, the coast road and 20 or more other ways of mar, 5 or more ways of the kart track and the infield, each of 2 points or more; none of the streets, service roads and mar inside the barriers, at most 10 kart way points on the asphalt (their junctions with the circuit: the world draws them only past the barriers)',
    st.nr >= 100 && paved >= 1 && sv.nr >= 10 && mr.nr >= 20 && kt.nr >= 5 && !st.short && !sv.short && !mr.short && !kt.short && !st.inb && !sv.inb && !mr.inb && kt.inb <= 10,
    `${st.nr} streets (${paved} paved), ${sv.nr} service roads, ${mr.nr} of mar, ${kt.nr} kart ways; inside: ${st.inb + sv.inb + mr.inb}, on the asphalt ${kt.inb}`);
  check('scenery: 2 or more sports courts (OSM outlines, closed: 4 or more points), none within 20 m of the track', pd.length >= 2 && pd.every(c => c.p.length >= 4 && c.p.every(([x, z]) => near(x, z).off > 20)), `${pd.length} courts`);
  const words = JSON.stringify([def.name, def.desc, def.en, def.names, def.stands.map(s => s[7])]);
  check('names: only places and plain descriptions (no name of the circuit, its club, its races or sponsors)', !/aut[oó]dromo|touring|clube|\batcm\b|formula|grand prix|\bgp\b|padel|pista menor/i.test(words));
}
// 6. a whole race: 12 AI and the player on the autopilot, 2 laps, everyone to the finish without a rescue; in the rain 10-25 % slower (a third less grip in the wet: docs/dez-sneg.md)
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0;
    while (t < 900 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc };
  } finally { Math.random = orig; }
};
{
  const d = race(0), w = race(1);
  check('race: 13 cars, 2 laps, all to the finish, no rescue; the winner in 2-4 min', d.fin === 13 && d.cars === 13 && !d.resc && d.win > 120 && d.win < 240, `${d.fin}/${d.cars}, winner ${d.win && d.win.toFixed(2)} s, ${d.resc} rescues`);
  check('race in the rain: all to the finish, no rescue, the winner 10-25 % slower', w.fin === 13 && !w.resc && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${w.fin}/${w.cars}, winner ${w.win && w.win.toFixed(2)} s (${((w.win / d.win - 1) * 100).toFixed(1)} %)`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
