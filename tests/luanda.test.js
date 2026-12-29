// Luanda: an open road in the city by the bay (def.open, the four ways to drive it on one card as Chapman's Peak: the race, the time
// trial, the duel in the traffic and the run from the police), from the bay's beach round the foot of the hill with the old fort on it
// and back along the bay: 3-4 km in the real scale (OSM, Copernicus DEM), the fort by the road at the race's middle (docs/proge/luanda.md).
// A whole race on autopilot (12 AI + the player): every car reaches the line; a whole duel in the traffic: both reach the line, no one on
// foot knocked down. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/luanda.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'luanda'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const lang = require('./lib/lang-vir.js')();

// 1. the track
check('track: »Luanda, Angola« (English »Luanda, Angola«), its own world (theme luanda), an open road with four ways to drive it, 4 checkpoints',
  def.name === 'Luanda, Angola' && def.en && def.en.name === 'Luanda, Angola' && def.theme === 'luanda' && def.open && !def.leftHand &&
  (def.modes || []).join(',') === 'race,tt,traffic,police' && T.cpS.length === 4 && !def.test && !def.pending,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, modes ${(def.modes || []).join(',')}`);
check('track: 4.1-4.6 km of race in the real scale, by the sea (the heights from ~0 to ~10 m)', T.raceLen > 4100 && T.raceLen < 4600 && Math.max(...T.hy) < 15 && Math.min(...T.hy) > -3,
  `race ${T.raceLen.toFixed(0)} m, heights ${Math.min(...T.hy).toFixed(1)}..${Math.max(...T.hy).toFixed(1)} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('luanda'));
{
  const ws = (def.widths || []).map(w => w[1]);
  check('road: the city streets 9.6-12 m wide', ws.length > 0 && ws.every(w => w >= 4.8 && w <= 6.0), ws.join(' '));
  const ns = def.names.map(q => q.n || q[1]), ds = T.names.map(q => q.d);
  check('road: the places on the HUD in their order along the road, each with its English in js/lang.js, the fort at the race\'s middle',
    ns.length >= 4 && ds.every((d, k) => !k || d > ds[k - 1]) && ns.every(x => lang.includes(`'${x}':`)) &&
    T.names.some(q => q.n === 'Trdnjava' && (q.d - T.startS) / T.raceLen > 0.25 && (q.d - T.startS) / T.raceLen < 0.75),
    T.names.map(q => `${q.n}@${Math.round(q.d)}`).join(', '));
}

// 1b. the world's data and builder (js/data/luanda.js, js/world-luanda.js): the two old cannons of OSM (historic=cannon) on the slope
//     under the fort, by the road but off it; the seafront (the Marginal) without a wall (Matej's decision O-5-3, 5. 12.): no wall line
//     of the data by the coastline along it, the land down to the sea in a short bank at OSM's coastline
{
  const root = path.join(__dirname, '..'), w = fs.readFileSync(path.join(root, 'js', 'world-luanda.js'), 'utf8');
  const D = new Function(fs.readFileSync(path.join(root, 'js', 'data', 'luanda.js'), 'utf8') + '; return LU_DATA;')();
  const segD = (fl, x, z) => { let b = 1e9; for (let k = 0; k + 3 < fl.length; k += 2) { const ax = fl[k], az = fl[k + 1], vx = fl[k + 2] - ax, vz = fl[k + 3] - az,
    t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1))); b = Math.min(b, Math.hypot(ax + vx * t - x, az + vz * t - z)); } return b; };
  const fort = (D.marks.find(m => m[1] === 'castle') || [])[4] || [];
  const can = (D.cannons || []).map(([x, z]) => { let b = 1e9, bi = 0; for (let i = 0; i < T.N; i++) { const d = Math.hypot(T.px[i] - x, T.pz[i] - z); if (d < b) { b = d; bi = i; } }
    return { road: b, edge: b - Math.max(T.bl[bi], T.br[bi]), fort: segD(fort, x, z) }; });
  check('world: the two cannons of OSM (historic=cannon) within 60 m of the road and off it, by the fort (<60 m of its OSM outline), built in World.ext.luanda',
    can.length === 2 && can.every(c => c.edge > 5 && c.road < 60 && c.fort < 60) && /LD\.cannons/.test(w) && /cannons: nCan/.test(w) && /World\.ext\.luanda\s*=/.test(w),
    can.map(c => `road ${c.road.toFixed(0)} m (edge ${c.edge.toFixed(0)}), fort ${c.fort.toFixed(0)} m`).join('; '));
  // (the Marginal: the road from the place »Ob zalivu« on; the real wall of OSM by the bay of Samba behind the start, podaljšava 9. 12., stays)
  const marS = (T.names.find(q => q.n === 'Ob zalivu') || { d: 0 }).d - 100;
  const onMarginal = (fl) => { for (let i = 0; i < fl.length; i += 2) { let b = 1e9, bi = 0; for (let k = 0; k < T.N; k++) { const d = Math.hypot(T.px[k] - fl[i], T.pz[k] - fl[i + 1]); if (d < b) { b = d; bi = k; } }
    if (bi * T.ds >= marS) return true; } return false; };
  const wallCoast = Math.min(1e9, ...D.walls.filter(([, fl]) => onMarginal(fl)).map(([, fl]) => { let m = 1e9; for (let i = 0; i < fl.length; i += 2) for (const c of D.coast) m = Math.min(m, segD(c, fl[i], fl[i + 1])); return m; }));
  check('world: the Marginal without a wall (O-5-3): no wall line of the data by the Marginal within 30 m of the coastline, the bank down to the sea at OSM\'s coastline',
    D.coast.length > 0 && wallCoast > 30 && /O-5-3/.test(w) && /const QY = [\d.]+, QB = \d+/.test(w) && !/seawall|sea wall/i.test(w),
    `${D.coast.length} coastlines, the nearest wall by the Marginal ${wallCoast > 1e8 ? 'none' : wallCoast.toFixed(0) + ' m from the coast'}`);
}

// 2. the ways to drive it
{
  const orig = Math.random; Math.random = seeded(3);
  const tt = new C.Race(T, opts({ tt: true })), race = new C.Race(T, opts({})), pol = new C.Race(T, opts({ numAI: 0, playerGrid: 1, police: true, damage: 2 }));
  tt.start(); race.start(); pol.start();
  check('mode: the time trial (the player alone on the line), the race (13 cars on the grid), the run from the police (the police and the traffic on the road)',
    tt.timeTrial && tt.cars.length === 1 && Math.abs(tt.player.dist) < 0.5 && !race.timeTrial && race.cars.length === 13 && !!pol.pol && !!pol.tf);
  Math.random = orig;
}

// 3. a whole race on autopilot: every car reaches the line
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({})), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 600 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
  }
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishPos - b.finishPos);
  check('race: all 13 cars reach the line', fin.length === 13,
    `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
}

// 4. a whole duel in the traffic on autopilot
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), P = r.player; r.start();
  // the course is one-way in OpenStreetMap (oneway=yes on every way of its line): def.oneWay, nobody drives against the race
  const way = r.tf.veh.filter(v => v.dir < 0).length;
  check('traffic: a one-way road (def.oneWay), every vehicle goes the race\'s way', def.oneWay === true && r.tf.ow && r.tf.veh.length > 8 && !way,
    `${r.tf.veh.length} vehicles, ${way} against the race`);
  let t = 0, k = 0;
  while (t < 600 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(7000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
  }
  Math.random = orig;
  const hits = r.cars.reduce((a, c) => a + (c.hitPeople || 0), 0);
  check('duel: both reach the line through the traffic, no one on foot knocked down', r.cars.every(c => c.finished) && !hits,
    `${r.cars.filter(c => c.finished).length}/2 in ${t.toFixed(0)} s, people hit ${hits}, ${r.tf.veh.length} vehicles`);
}

// 5. the medals: the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => a && a[0] > 0 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player; r.start();
  let t = 0, k = 0;
  while (t < 600 && !P.finished) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01',
    asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `gold ${M.cs[0]} s, autopilot ${P.finishTime ? (P.finishTime * 1.01).toFixed(1) : '-'} s`);
}

// 6. the carriageways from OSM: the lanes, the opposite one to the left, the crossings in metres after the start, none on the wrong side
{
  const root = path.join(__dirname, '..'), W = new Function(fs.readFileSync(path.join(root, 'js', 'data', 'luanda.js'), 'utf8') + '; return LU_DATA;')(), up = (a) => a.every((v, i) => !i || v[0] > a[i - 1][0]), txt = fs.readFileSync(path.join(root, 'js', 'world-luanda.js'), 'utf8');
  check('lanes: LD.pas rises along the lap, 1 to 5 lanes (0 = not known)', W.pas.length > 3 && W.pas[0][0] === 0 && up(W.pas) && W.pas.every(([s, n]) => s < T.len && n >= 0 && n <= 5), `${W.pas.length} stretches`);
  check('opposite carriageway: LD.nas to the left of the lap, 1 to 5 lanes, the runs apart', W.nas.length > 0 && W.nas.every((r, i) => up(r) && r.every(([, o, n]) => o < -4 && n >= 1 && n <= 5) && (!i || r[0][0] > W.nas[i - 1].slice(-1)[0][0])), `${W.nas.length} runs`);
  check('opposite carriageway: past the lap it goes on along OSM (LD.nasK), from the end of a run, no step over 40 m', W.nasK.length === 3 && W.nasK.every(([k, e, f]) => {
    const [s, o] = W.nas[k][e ? W.nas[k].length - 1 : 0], i = T.idx(s), P = [[T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]]; for (let q = 0; q < f.length; q += 3) P.push([f[q], f[q + 1]]);
    return f.length % 3 === 0 && P.every((p, q) => !q || Math.hypot(p[0] - P[q - 1][0], p[1] - P[q - 1][1]) < 40);
  }), `${W.nasK.length} ends`);
  // (the bridge the ramp comes down from: OSM's way, from the start of the run it meets; its heights are estimates, MOST in js/world-luanda.js)
  check('bridge: LD.most goes on from a run\'s end along OSM\'s bridge, the ways under it in order; the builder draws it on estimated heights', W.most.length === 1 && W.most.every(([k, e, u0, f, pod, way]) => {
    const [s, o] = W.nas[k][e ? W.nas[k].length - 1 : 0], i = T.idx(s), P = [[T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]]; for (let q = 0; q < f.length; q += 3) P.push([f[q], f[q + 1]]);
    let len = u0; for (let q = 1; q < P.length; q++) len += Math.hypot(P[q][0] - P[q - 1][0], P[q][1] - P[q - 1][1]);
    return f.length % 3 === 0 && u0 >= 0 && /^\d+$/.test(way) && pod.length > 0 && up(pod) && pod.every(([m]) => m > 0 && m < len) && pod.some(([, h]) => h === 'primary') && len > 100 && len < 260;
  }) && /const MOST = \{ svetla: [\d.]+, deb: [\d.]+, naklon: 0\.0\d+, ograja: [\d.]+ \}/.test(txt) && /mostSteber/.test(txt), `${W.most.length} bridge, ${W.most[0][4].length} ways under it`);
  check('crossings: metres after the start, on the lap', W.onRoad.length > 0 && up(W.onRoad) && W.onRoad.every(([d]) => d > 0 && d < T.raceLen), `${W.onRoad.length}`);
  check('the world draws them, and no centre line on the one-way road', /LD\.pas/.test(txt) && /LD\.nas/.test(txt) && /LD\.sem/.test(txt) && !/CL\[i\]/.test(txt));
  // (the two exports of OSM in one frame: the first osm-dec.json had the latitudes on the equatorial radius, everything up to ~13 m too far north)
  const J = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'luanda', 'luanda.json'), 'utf8')), DEC = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'luanda', 'osm-dec.json'), 'utf8'));
  check('osm-dec.json in the frame of luanda.json: its crossings and lights within 5 m of luanda.json\'s own, the blocks and lights on the lap',
    DEC.naCesti.length === J.onRoad.length && DEC.naCesti.every(([s, k], i) => k === J.onRoad[i][1] && Math.abs(s - J.onRoad[i][0]) <= 5) &&
    W.loc.length > 0 && W.loc.every(([a, b]) => a >= 0 && b > a && b < T.len) && W.sem.every((s) => s > 0 && s < T.len) && W.park.length === DEC.parkirisca.length,
    `${DEC.naCesti.map(([s], i) => s - J.onRoad[i][0]).join(' ')} m; ${W.park.length} car parks`);
  // (the lawns, parks and woods: docs/proge/luanda.md, »Drugi krog«; the 61 houses left out on lawns and in the park are counted in the browser: World.stats.brez)
  check('lawns, parks and woods from OSM (LD.zel): as many as in osm-dec.json, closed outlines of the kinds 1-3; the world leaves its added houses off lawns and parks',
    W.zel.length === DEC.zelenje.length && W.zel.length > 30 && W.zel.every(([k, xy], i) => k === DEC.zelenje[i][0] && k >= 1 && k <= 3 && xy.length >= 8 && xy.length % 2 === 0 && xy[0] === xy[xy.length - 2] && xy[1] === xy[xy.length - 1]) &&
    /LD\.zel/.test(txt) && /brez: nBrez/.test(txt), `${W.zel.length} outlines`);
  // (the square, the two long office buildings and the footbridge between them: docs/proge/luanda.md, »Stavbi, brv in tlakovan trg«)
  const brv = W.brv[0], dolP = W.dol.map(([i, xy]) => { const B = W.bld[i], pts = []; if (xy) for (let k = 0; k + 1 < xy.length; k += 2) pts.push([xy[k], xy[k + 1]]);
    else { const ca = Math.cos(B[4]), sa = Math.sin(B[4]); for (const [u, v] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) pts.push([B[0] + ca * u * B[2] / 2 - sa * v * B[3] / 2, B[1] + sa * u * B[2] / 2 + ca * v * B[3] / 2]); } return pts; });
  const toP = (pts, x, z) => { let m = 1e9; for (let k = 0; k < pts.length; k++) { const a = pts[k], c = pts[(k + 1) % pts.length], dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
  check('the square, the footbridge and the two long buildings it joins, from OSM (LD.trg, LD.brv, LD.dol): the bridge\'s ends on the buildings\' outlines; the heights and the paving marked as estimates; the added houses and the roadside patches decided on the circles from before the bridge',
    W.trg.length === DEC.trgi.length && W.trg.length === 1 && W.trg[0].length >= 8 && W.brv.length === DEC.brvi.length && W.brv.length === 1 && W.dol.length === 2 &&
    W.dol.every(([i]) => Math.max(W.bld[i][2], W.bld[i][3]) > 70) && toP(dolP[0], brv[0], brv[1]) < 1.5 && toP(dolP[1], brv[brv.length - 2], brv[brv.length - 1]) < 1.5 &&
    /LD\.trg/.test(txt) && /LD\.brv/.test(txt) && /LD\.dol/.test(txt) && /BRV_Y = [\d.]+, BRV_W = [\d.]+;\s+\/\/ \(.*estimates/.test(txt) && /dolgeHise: nDolF/.test(txt) && /excludedS\(x, z, 1\)/.test(txt) && /excluded: \(x, z\) => excludedR/.test(txt),
    `bridge ${Math.hypot(brv[brv.length - 2] - brv[0], brv[brv.length - 1] - brv[1]).toFixed(1)} m, its ends ${toP(dolP[0], brv[0], brv[1]).toFixed(1)} and ${toP(dolP[1], brv[brv.length - 2], brv[brv.length - 1]).toFixed(1)} m from the outlines`);
  // (the houses' walls: the rows of luFacadeTex are quarters of the texture's height and kos already gives them as such; divided once more, one row of windows was stretched over the whole house)
  check('the houses\' walls: one row of windows per floor (the height in the texture is not divided a second time)', /uv = \(u, v\) => \[u0 \/ 4 \+ u \* n \/ 4, v\];/.test(txt) && /kos\(y0, y0 \+ fh, 0\.025, 0\.248, col\)/.test(txt));
  // (the worn paths keep off the car parks and off the pieces of pavement of js/world-realizem7.js: the builder's list of them lies on that file's pavement lines, [width, side, x, z, ...])
  const rl = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-realizem7.js'), 'utf8').split('\n').find(l => /^\s*"luanda": \{/.test(l)), P7 = JSON.parse(rl.trim().replace(/^"luanda": /, '').replace(/,$/, '')).p;
  const plo = JSON.parse((txt.match(/const PLOSCE = (\[\[.*?\]\]);/) || [0, '[]'])[1]), toL = (fl, x, z) => { let m = 1e9; for (let k = 0; k + 3 < fl.length; k += 2) { const dx = fl[k + 2] - fl[k], dz = fl[k + 3] - fl[k + 1], t = Math.max(0, Math.min(1, ((x - fl[k]) * dx + (z - fl[k + 1]) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - fl[k] - t * dx, z - fl[k + 1] - t * dz)); } return m; };
  const off = plo.map(([x, z]) => Math.min(...P7.map(([, , ...fl]) => toL(fl, x, z))));
  check('the worn paths (steza): not over the pieces of pavement (PLOSCE, each on a pavement line of js/world-realizem7.js) nor onto a car park, faded at every break',
    plo.length === 9 && off.every(d => d < 1.5) && /const prosto = .*parkW\(x, z\).*PLOSCE\.some/.test(txt) && /kon = Math\.min\(1, dl\[k\] \/ 3\)/.test(txt), `${plo.length} pieces, up to ${Math.max(...off).toFixed(1)} m from their lines`);
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
