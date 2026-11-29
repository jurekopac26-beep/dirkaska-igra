// Arifjan, Kuvajt: the permanent circuit in the coastal desert by Arifjan (5.61 km, 20 corners, anticlockwise; docs/proge/arifjan.md).
// The layout at its real length, anticlockwise; its corners and straights by plain descriptions (no names of people, firms or the circuit)
// in their order round the lap, each turning its way; the heights (a gentle desert plain); the pits on the right of the pit straight past
// the start line; the scenery data (the drag strip beside the long straight, the dry basin, the grass, the race control, the grandstand
// building, the buildings, the karting tracks, the fence); a whole AI race to the finish in the dry and in the rain.
//   node tests/arifjan.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'arifjan'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z) }; };

// 1. the track: its name (a place and its country), a closed circuit of 3 laps, 5.61 km within 3 % (realKm 5.61), anticlockwise, not a
// test track; at least 250 degrees of turning a kilometre (the game's smoothed line: about 277; long straights between the corners)
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: positive = anticlockwise)
  let turn = 0; for (let i = 0; i < T.N; i++) turn += Math.abs(T.k[i]) * T.ds;
  const perKm = turn * 180 / Math.PI / (T.len / 1000);
  check('track: "Arifjan, Kuvajt" (English "Arifjan, Kuwait"), a closed circuit, 3 laps, 5.61 km within 3 % (realKm 5.61), anticlockwise, not a test track, at least 250 °/km of turning',
    def.name === 'Arifjan, Kuvajt' && def.en.name === 'Arifjan, Kuwait' && !T.open && def.laps === 3 && Math.abs(T.len / 5610 - 1) < 0.03 && def.realKm === 5.61 && area > 0 && !def.test && !def.pending && perKm > 250,
    `${T.len.toFixed(1)} m (${((T.len / 5610 - 1) * 100).toFixed(1)} %), area ${Math.round(area / 2)} m², ${Math.round(perKm)} °/km`);
}
// 2. the corners by plain descriptions, in their order round the lap from the start line, each turning its way (+1 left, -1 right) by at
// least the given angle within 50 m of its place; the 20 corners' apexes; the tightest radius, the nearest legs of the lap apart
{
  const want = { 'Levi za boksi': [1, 25], 'Severni levi': [1, 80], 'Dolgi levi': [1, 30], 'Lasnica': [-1, 90], 'Dvojni desni': [-1, 20], 'Ostri desni': [-1, 50],
    'Zahodni levi': [1, 40], 'Zadnji ovinek': [1, 80] };
  const order = ['Levi za boksi', 'Dolga ravnina', 'Ob vlečni stezi', 'Severni levi', 'S-zavoj', 'Dolgi levi', 'Lasnica', 'Esi v notranjosti', 'Dvojni desni', 'Ostri desni', 'Zahodni levi', 'Zahodna ravnina', 'Zadnji ovinek'];
  const turn = (s) => { let a = 0; for (let d = -50; d <= 50; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };   // (Track.k > 0: a right-hander; here + left)
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turn(q.i * T.ds) }; });
  check('corners: the 13 named places in their order round the lap (the left after the pits ... the last corner), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const cs = at.filter(c => want[c.nm]);
  check('corners: each turns its way: left after the pits, at the north left, the long left, the west left and the last corner; right at the hairpin, the double right and the sharp right',
    cs.length === 8 && cs.every(c => Math.sign(c.deg) === want[c.nm][0] && Math.abs(c.deg) >= want[c.nm][1]), cs.map(c => `${c.nm} ${c.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(c.deg))}°`).join(', '));
  let kmax = 0; for (let i = 0; i < T.N; i++) kmax = Math.max(kmax, Math.abs(T.k[i]));
  let legs = 1e9; for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const a = Math.abs(i - j) * T.ds; if (Math.min(a, T.len - a) < 80) continue; legs = Math.min(legs, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  check('track: no bend under a 20 m radius; the legs of the lap at least 50 m apart', 1 / kmax >= 20 && legs >= 50, `tightest radius ${(1 / kmax).toFixed(1)} m, nearest legs ${legs.toFixed(1)} m`);
  check('track: the 20 corners\' apexes (def.turns: the boards and the marshals by them) each on the road, in their order round the lap',
    def.turns.length === 20 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)));
}
// 3. the heights: a gentle desert plain, 8-18 m from the highest (the west side, before the last corner) to the lowest (the north, by the
// north left); the steepest grade under 4 %
{
  let lo = 1e9, hi = -1e9, iLo = 0, iHi = 0, g = 0; for (let i = 0; i < T.N; i++) { if (T.hy[i] < lo) { lo = T.hy[i]; iLo = i; } if (T.hy[i] > hi) { hi = T.hy[i]; iHi = i; } g = Math.max(g, Math.abs(T.grade[i])); }
  const dLo = dS(iLo * T.ds), dHi = dS(iHi * T.ds);
  check('heights: 8-18 m from the highest (4.5-5.6 km, the west straight to the last corner) to the lowest (1.3-2.0 km, by the north left), the steepest grade under 4 %',
    hi - lo > 8 && hi - lo < 18 && dHi > 4500 && dLo > 1300 && dLo < 2000 && g < 0.04, `${(hi - lo).toFixed(1)} m, highest at ${Math.round(dHi)} m, lowest at ${Math.round(dLo)} m, steepest ${(g * 100).toFixed(1)} %`);
}
// 4. the pits: the lane on the right of the pit straight from before the start line to after it, the straight no tighter than a 250 m
// radius along the boxes, the 13 crews' boxes in the lane, the pit wall along it
{
  const P = def.pit, p0 = T.pitAt(T.startS); let kmax = 0; for (let d = P[1] + 60; d <= P[2] - 30; d += T.ds) kmax = Math.max(kmax, Math.abs(T.k[T.idx(T.startS + d)]));
  const nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the right of the pit straight past the start line, the straight no tighter than a 250 m radius along the boxes, 13 boxes in the lane (the player\'s among them), the pit wall along it',
    !!p0 && p0.t > 0.99 && P[0] > 0 && P[1] < -100 && P[2] > 100 && 1 / kmax > 250 && nBox === 13 && def.pitRow[0] > P[1] + 60 && def.pitRow[1] < P[2] - 30
      && P[3] > def.pitRow[0] && P[3] < def.pitRow[1] + 10 && def.walls.some(w => w[0] <= P[1] && w[1] >= P[2] && w[2] === 1),
    `lane ${P[1]} .. ${P[2]} m, ${P[0]} m to the right, tightest radius along the boxes ${(1 / kmax).toFixed(0)} m, ${nBox} boxes`);
}
// 5. the scenery data (tools/arifjan/build.py): terrain and land cover round the track; the drag strip (a straight 400 m and more, beside the
// long straight, by 'Ob vlečni stezi', its nearest point 60 m or more off the road); the dry basin and the grass outlines (OSM); the race
// control and the grandstand building behind the pits (off the road, on the pits' side); the buildings, the karting tracks, the fence
{
  const sk = def.sk, [ax, az, bx, bz] = sk.drag, dl = Math.hypot(bx - ax, bz - az);
  const by = def.names.find(c => c[0] === 'Ob vlečni stezi'), dBy = near(by[1], by[2]).d;
  let dragOff = 1e9, dragD = 0; for (let k = 0; k <= 20; k++) { const q = near(ax + (bx - ax) * k / 20, az + (bz - az) * k / 20); if (q.off < dragOff) dragOff = q.off; if (k === 10) dragD = q.d; }
  const rc = near(sk.rc[0], sk.rc[1]), gs = near(sk.gs[0], sk.gs[1]);
  const inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 300 || T.px[i] > x1 - 300 || T.pz[i] < g.z0 + 300 || T.pz[i] > z1 - 300) return false; return true; };
  check('scenery: terrain and land cover 300 m and more round the whole track; the drag strip (400 m and more, its middle within 400 m of the place by it, 60 m and more off the road); the basin and the grass; the race control and the grandstand building by the pits, 30-150 m off the road; buildings, karting tracks and the fence',
    inGrid(def.dem) && inGrid(def.lc) && dl > 400 && Math.abs(dragD - dBy) < 400 && dragOff > 60 && sk.basin.length >= 8 && sk.grass.length >= 6
      && rc.off > 30 && rc.off < 150 && gs.off > 30 && gs.off < 150 && (rc.d < 450 || rc.d > T.len - 200) && (gs.d < 450 || gs.d > T.len - 200)
      && sk.bld.length / 6 >= 4 && sk.kart.length >= 2 && sk.fence.length >= 1,
    `drag strip ${Math.round(dl)} m, ${Math.round(dragOff)} m off at ${Math.round(dragD)} m; race control ${Math.round(rc.off)} m off at ${Math.round(rc.d)} m, grandstand ${Math.round(gs.off)} m off at ${Math.round(gs.d)} m; ${sk.bld.length / 6} buildings`);
}
// 6. a whole race: 12 AI and the player on the autopilot, 1 lap, everyone to the finish without a rescue; in the rain 10-25 % slower (a third less grip in the wet: docs/dez-sneg.md)
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0;
    while (t < 420 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc };
  } finally { Math.random = orig; }
};
{
  const d = race(0), w = race(1);
  check('race: 13 cars, 1 lap, all to the finish, no rescue; the winner in 1.5-3.5 min', d.fin === 13 && d.cars === 13 && !d.resc && d.win > 90 && d.win < 210, `${d.fin}/${d.cars}, winner ${d.win && d.win.toFixed(2)} s, ${d.resc} rescues`);
  check('race in the rain: all to the finish, no rescue, the winner 10-25 % slower', w.fin === 13 && !w.resc && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${w.fin}/${w.cars}, winner ${w.win && w.win.toFixed(2)} s (${((w.win / d.win - 1) * 100).toFixed(1)} % slower)`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
