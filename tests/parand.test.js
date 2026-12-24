// Parand, Iran: the circuit on the dry plateau south-west of Tehran (4.45 km, clockwise; docs/proge/parand.md). The layout at its real
// length, clockwise, twisting (more than 350 degrees of turning a kilometre); its corners by plain descriptions in their order round the
// lap, each turning its way (11 right, 6 left), the tight right of Turn 15 the tightest; the heights (the west end the highest, the dip
// before the east hairpin the lowest, 12-17 m apart); the pits on the left of the main straight; the run-offs; the scenery data (terrain
// and land cover, the service roads, the car parks, the motorway to the south and the railway to the north, OSM; the horizon to the
// Alborz; no names of the circuit, its stands or sponsors); a whole AI race in the dry and in the rain.
//   node tests/parand.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'parand'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z) }; };
const hAt = (d) => T.hy[T.idx(T.startS + d)];

// 1. the track: its name (a place and its country), a closed circuit of 2 laps, 4.45 km within 3 % (realKm 4.45), clockwise, not a test
// track nor one waiting for a choice; more than 350 degrees of turning a kilometre (the game's line: about 412)
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: negative = clockwise)
  let turn = 0; for (let i = 0; i < T.N; i++) turn += Math.abs(T.k[i]) * T.ds;
  const perKm = turn * 180 / Math.PI / (T.len / 1000);
  check('track: "Parand, Iran" (the same in English), a closed circuit, 2 laps, 4.45 km within 3 % (realKm 4.45), clockwise, not a test track, more than 350 °/km of turning',
    def.name === 'Parand, Iran' && def.en.name === 'Parand, Iran' && !T.open && def.laps === 2 && Math.abs(T.len / 4450 - 1) < 0.03 && def.realKm === 4.45
      && area < 0 && !def.test && !def.pending && perKm > 350,
    `${T.len.toFixed(1)} m (${((T.len / 4450 - 1) * 100).toFixed(1)} %), area ${Math.round(area / 2)} m², ${Math.round(perKm)} °/km`);
}
// 2. the corners by plain descriptions, in their order round the lap from the start line, each on the road with the commentator's lines; the
// 17 apexes (def.turns) each on the road, in their order, each turning its way (+1 left, -1 right) by at least the given angle within 70 m;
// the tight right of Turn 15 the tightest bend (10-15 m on the centre line); the nearest legs of the lap apart
{
  const order = ['Levi na koncu ravnine', 'Desna lasnica', 'Levi pregib', 'Desni na jugozahodu', 'Desni proti severu', 'Desni na zadnjo ravnino', 'Zadnja ravnina', 'Leva lasnica',
    'Ostri desni', 'Desni ob dnu', 'Levo desno', 'Desna lasnica na vzhodu', 'Ostri desni pred koncem', 'Desni in levi na ravnino', 'Ciljna ravnina'];
  const want = [[1, 140], [-1, 110], [-1, 90], [1, 35], [-1, 60], [-1, 45], [-1, 55], [1, 135], [1, 125], [-1, 160], [-1, 35], [1, 70], [-1, 50], [-1, 95], [-1, 150], [-1, 95], [1, 170]];
  const turn = (s) => { let a = 0; for (let d = -70; d <= 70; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off }; });
  check('corners: the 15 named places in their order round the lap (the left at the end of the straight ... the main straight), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const ap = def.turns.map(([x, z]) => near(x, z)), deg = ap.map(q => turn(q.i * T.ds));
  check('corners: the 17 apexes (def.turns) on the road in their order round the lap, each turning its way: 11 right, 6 left (Turns 1, 4, 8, 9, 12 and 17)',
    def.turns.length === 17 && ap.every((q, k) => q.off < 6 && (k === 0 || q.d > ap[k - 1].d)) && deg.every((a, k) => Math.sign(a) === want[k][0] && Math.abs(a) >= want[k][1]),
    deg.map((a, k) => `${k + 1} ${a > 0 ? 'L' : 'R'} ${Math.abs(Math.round(a))}° ${Math.round(ap[k].d)} m`).join(', '));
  let kmax = 0, i15 = ap[14].i, k15 = 0; for (let i = 0; i < T.N; i++) kmax = Math.max(kmax, Math.abs(T.k[i]));
  for (let d = -40; d <= 40; d += T.ds) k15 = Math.max(k15, Math.abs(T.k[T.idx(i15 * T.ds + d)]));
  let legs = 1e9; for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const a = Math.abs(i - j) * T.ds; if (Math.min(a, T.len - a) < 80) continue; legs = Math.min(legs, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  check('track: the tight right of Turn 15 the tightest bend (10-15 m radius on the centre line); the legs of the lap at least 30 m apart',
    1 / kmax >= 10 && 1 / kmax <= 15 && Math.abs(1 / k15 - 1 / kmax) < 0.01 && legs >= 30, `tightest radius ${(1 / kmax).toFixed(1)} m, Turn 15 ${(1 / k15).toFixed(1)} m, nearest legs ${legs.toFixed(1)} m`);
}
// 3. the heights: 12-17 m from the lowest (the dip of Turns 12-13, 3.3-3.7 km after the start line) to the highest (the west end, 1.5-1.8 km);
// the steepest grade 2-4.5 %; the start line 5-10 m above the lowest
{
  let lo = 1e9, hi = -1e9, iHi = 0, iLo = 0, g = 0; for (let i = 0; i < T.N; i++) { if (T.hy[i] < lo) { lo = T.hy[i]; iLo = i; } if (T.hy[i] > hi) { hi = T.hy[i]; iHi = i; } g = Math.max(g, Math.abs(T.grade[i])); }
  const dHi = dS(iHi * T.ds), dLo = dS(iLo * T.ds);
  check('heights: 12-17 m from the lowest (the dip, 3.3-3.7 km after the start line) to the highest (the west end, 1.5-1.8 km), the steepest grade 2-4.5 %, the start line 5-10 m above the lowest',
    hi - lo > 12 && hi - lo < 17 && dHi > 1500 && dHi < 1800 && dLo > 3300 && dLo < 3700 && g > 0.02 && g < 0.045 && hAt(0) - lo > 5 && hAt(0) - lo < 10,
    `${(hi - lo).toFixed(1)} m, highest at ${Math.round(dHi)} m, lowest at ${Math.round(dLo)} m, steepest ${(g * 100).toFixed(1)} %, the start line ${(hAt(0) - lo).toFixed(1)} m above the lowest`);
}
// 4. the pits: the lane on the left of the main straight from before the start line to after it, the boxes in the lane, the pit wall on the
// left along it; the run-offs: the barriers more than 3 m past the asphalt along more than 85 % of the lap, nowhere nearer than the pit wall
{
  const P = def.pit, p0 = T.pitAt(T.startS), nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the left of the main straight past the start line, 13 boxes in the lane, the pit wall on the left along it',
    !!p0 && p0.t > 0.99 && P[0] < 0 && P[1] < -100 && P[2] > 100 && nBox === 13 && def.pitRow[0] > P[1] + 60 && def.pitRow[1] < P[2] - 30
      && def.walls.some(w => w[0] <= P[1] && w[1] >= P[2] && w[2] === -1),
    `lane ${P[1]} .. ${P[2]} m, ${-P[0]} m to the left, ${nBox} boxes`);
  let all = 0, wide = 0, min = 1e9; for (let i = 0; i < T.N; i++) for (const b of [T.bl[i], T.br[i]]) { const e = b - T.w; all++; if (e > 3) wide++; min = Math.min(min, e); }
  check('run-offs: the barriers more than 3 m past the asphalt along more than 85 % of the lap, nowhere nearer than the pit wall (2.5 m)',
    wide / all > 0.85 && min >= 2.4, `${(wide / all * 100).toFixed(1)} % past 3 m, nearest ${min.toFixed(1)} m`);
}
// 5. the scenery data (tools/parand/build.py, obcestje.py, obzorje.py): terrain and land cover 300 m and more round the track; the service
// roads, the car parks, the motorway to the south (130 m and more from the road) and the railway to the north (170 m and more), OSM; the
// horizon from the start line's height above the sea; only place names (the boards in the world's file too)
{
  const sk = def.sk, inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 300 || T.px[i] > x1 - 300 || T.pz[i] < g.z0 + 300 || T.pz[i] > z1 - 300) return false; return true; };
  const dmin = (lines, skip) => { let m = 1e9; for (const l of lines) for (let k = skip; k + 1 < l.length; k += 2) { const q = near(l[k], l[k + 1]); m = Math.min(m, q.off); } return m; };
  let nr = 0; for (let k = 0; k < sk.svc.length; k += 1 + sk.svc[k] * 2) nr++;
  const mw = dmin(sk.mw, 1), rail = dmin(sk.rail, 0);
  check('scenery: terrain and land cover 300 m and more round the track; 3 or more service roads, 2 car parks, the motorway 130 m and more from the road, the railway 170 m and more; the horizon (base 1100.2 m)',
    inGrid(def.dem) && inGrid(def.lc) && nr >= 3 && sk.park.length === 2 && mw >= 130 && rail >= 170 && def.far && def.far.base === 1100.2,
    `${nr} service roads, ${sk.park.length} car parks, motorway ${mw.toFixed(0)} m, railway ${rail.toFixed(0)} m`);
  const wsrc = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-parand.js'), 'utf8'), ban = (wsrc.match(/const PA_BAN = \[[\s\S]*?\];/) || [''])[0];
  const words = JSON.stringify([def.name, def.desc, def.en, def.names, ban]);
  check('names: only places and plain descriptions (no name of the circuit, its races or sponsors), the boards of the world\'s file too',
    ban.includes('PARAND') && !/international|grand prix|\bgp\b|formula|sponsor|\bf1\b/i.test(words));
}
// 6. a whole race: 12 AI and the player on the autopilot, 2 laps, everyone to the finish without a rescue; in the rain 10-25 % slower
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
  check('race: 13 cars, 2 laps, all to the finish, no rescue; the winner in 3-6 min', d.fin === 13 && d.cars === 13 && !d.resc && d.win > 180 && d.win < 360, `${d.fin}/${d.cars}, winner ${d.win && d.win.toFixed(2)} s, ${d.resc} rescues`);
  check('race in the rain: all to the finish, no rescue, the winner 10-25 % slower', w.fin === 13 && !w.resc && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${w.fin}/${w.cars}, winner ${w.win && w.win.toFixed(2)} s (${((w.win / d.win - 1) * 100).toFixed(1)} % slower)`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
