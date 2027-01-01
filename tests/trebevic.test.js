// Trebević, Bosna in Hercegovina: an open road with four ways to drive it on one card, as Džebel Hafit (def.modes: the race, the time trial,
// the race and the duel in the traffic). The road: the real line of the road from Sarajevo's south-east edge up the north face of
// Trebević, at full scale and about 4.3 km: from the clearings of Dolovi (~813 m) through the beech forest and its six hairpins, past the
// old bobsleigh track (its concrete trough beside the road, its bridge over the side road), up to the viewpoint high over the city and on past Draguljac, to the
// line (~1114 m). Its data as tools/proga-podatki.py wrote it and the shared world of the passes (js/world-prelaz.js, with Trebević's
// viewpoint, bob track and its bridge, side road, ruin and quarry in js/world-trebevic.js) reads it: the terrain's rows, the land cover's run-length code
// (8 classes: the forest most of it), the satellite colours, the far view's grid (no sea, no lake), the map's buildings (OpenStreetMap's only).
// No fall anywhere (only Killar has one). Right-hand traffic. A whole race (12 AI + the player on autopilot): every car finishes and pulls up
// in its own slot past the line; a whole duel in the traffic on autopilot: both reach the line and the traffic keeps moving. The medal times
// of the time trial: the stock rally car on the autopilot.
//   node tests/trebevic.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'trebevic'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const altD = (d) => T.altAt(T.hy[T.idx(T.startS + d)]);

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, about 4.3 km; its name as the rules want it; no sea;
// right-hand traffic; no fall off the edge (the rule: only Killar), the drop side held by the rails
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, two narrow lanes, named "Kraj, Država", no sea, right-hand traffic',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 4.5 && def.name === 'Trebević, Bosna in Hercegovina' && def.en.name === 'Trebević, Bosnia and Herzegovina' && !def.sea && !def.leftHand,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt.join(' -> ')} m, modes ${(def.modes || []).join(',')}`);
check('track: from Dolovi (~813 m) up the hairpins, past the bob track and the viewpoint, past Draguljac to the line (~1114 m), 4.2-4.4 km', Math.abs(def.alt[0] - 813) < 3 && Math.abs(def.alt[1] - 1114.3) < 3 && T.raceLen > 4200 && T.raceLen <= 4400 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 0.5,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: no fall off the edge anywhere (no def.drops, no drop point: only Killar has one)', !def.drops && T.dropAt === null, `drops ${JSON.stringify(def.drops)}, dropAt ${T.dropAt}`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('trebevic'));

// 2. the names on the HUD (Dolovi, the beech forest, the hairpins, the old bob track, the viewpoint, Draguljac, the cliffs), each sign's height the
// road's own metres (def.alt: the finish to a tenth, so the climb between start and finish is not scaled: altAt); the grades
{
  const nm = T.names.map(q => q.n), num = (q) => Number(q.n.replace(/^.* · /, '').replace(/ m$/, '').replace('.', ''));
  const signs = T.names.every(q => !/ · \d/.test(q.n) || Math.abs(num(q) - altD(q.d)) < 1.5), want = ['Dolovi', 'Bukov gozd', 'Lasnice', 'Stara bob steza', 'Vidikovac', 'Draguljac', 'Pitine stijene'];
  check('names: the HUD and the commentator know them (Dolovi, the beech forest, the hairpins, the old bob track, the viewpoint, Draguljac, the cliffs), in order, each height the road\'s, no person\'s or firm\'s name',
    nm.length === 7 && want.every((w, k) => nm[k] === w || nm[k].startsWith(w + ' · ')) && nm.filter(q => / · \d/.test(q)).length === 3 && T.names.every((q, k) => !k || q.d > T.names[k - 1].d) && T.names[T.names.length - 1].d <= T.raceLen && signs && T.names.every(q => q.say && q.say.length >= 2),
    nm.join(' | '));
  // the grades: up to ~14 % in the hairpins and down ~14 % off the ridge past Draguljac; ~301 m up from the start to the line
  let gmax = -1, gmin = 1; for (let i = T.startIdx; i < T.finishIdx; i++) { gmax = Math.max(gmax, T.grade[i]); gmin = Math.min(gmin, T.grade[i]); }
  check('grades: up to ~14 % in the hairpins, down to ~14 % off the ridge past Draguljac; ~301 m up from the start to the line', gmax > 0.11 && gmax < 0.16 && gmin < -0.08 && gmin > -0.16 && Math.abs(altD(T.raceLen) - altD(0) - 301.3) < 5,
    `steepest ${(gmax * 100).toFixed(1)} % up, ${(gmin * 100).toFixed(1)} % down, ${altD(0).toFixed(1)} -> ${altD(T.raceLen).toFixed(1)} m`);
}

// 2b. the course flyover before a time trial (def.fly: START, the places in order, CILJ) and the time trial's hairpin counter (def.turnNos:
// the six hairpins 1..6 in road order, each on a corner of the road, below Vidikovac, def.turns 6)
{
  const F = def.fly || [], mid = F.slice(1, -1);
  check('flyover: START, the hairpins, the bob track, Vidikovac, Draguljac, Pitine stijene, CILJ, in road order, on the road',
    F.length === 7 && F[0][0] === 0 && F[0][1] === 'START' && F[F.length - 1][0] === -1 && F[F.length - 1][1] === 'CILJ' && mid.every((q, k) => q[0] > 0 && q[0] < T.raceLen && (!k || q[0] > mid[k - 1][0])),
    F.map(q => q[1]).join(' | '));
  const L = typeof def.turnNos === 'function' ? def.turnNos(T) : [];
  const onCorner = L.every(q => T.corners.some(c => Math.abs(q.s - c.s0) < 50));
  check('hairpins: the counter numbers the six hairpins 1..6 in road order, each within 50 m of a corner of the road, all below Vidikovac',
    def.turns === 6 && L.length === 6 && L.every((q, k) => q.n === k + 1 && (!k || q.s > L[k - 1].s) && q.s > T.startS && q.s < T.startS + 2566) && onCorner,
    L.map(q => `${q.n}@${Math.round(q.s - T.startS)}`).join(' '));
}

// 3. the data for the shared world of the passes (tools/proga-podatki.py): the terrain rows, the land cover cell for cell (the forest most of
// it, the shrubs, the grass and the houses of Sarajevo's edge), one satellite colour per terrain cell near the road, the far view's grid
// (inland: no sea, no lake), the map's buildings
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (the forest most of it, the shrubs and the grass, the houses of the city\'s edge, almost no water)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[1] > cells * 0.7 && cnt[0] + cnt[2] > cells * 0.08 && cnt[3] > cells * 0.03 && cnt[5] < cells * 0.001,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, forest ${cnt[1]}, shrubs ${cnt[2]}, built-up ${cnt[3]}, rock ${cnt[4]}, water ${cnt[5]}, scree ${cnt[7]})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  const F = def.farDem, nf = F.nx * F.nz; let wet = 0; for (let k = 0, v = 0; k < F.lake.length; k++) { if (v) wet += F.lake[k]; v ^= 1; }
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node), inland: the Sarajevo valley below, no water in it', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250 && F.lo > 300 && F.lo < 600 && wet === 0,
    `${F.nx}x${F.nz}, lowest ${F.lo} m, ${wet} wet nodes`);
  check('data: the map\'s buildings (OpenStreetMap\'s own: tools/proga-podatki.py keeps no others: the houses of the city\'s edge below the road) and the car parks', (def.bld || []).length >= 1000 && (def.pulls || []).length >= 1,
    `${(def.bld || []).length} buildings, ${(def.pulls || []).length} car parks`);
}

// 4. the open road's traffic: cars, vans and buses both ways, cyclists; vehicles on their own (right) halves of the road
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const cars = tf.veh.filter(v => v.kind === 0), vans = tf.veh.filter(v => v.kind === 1), buses = tf.veh.filter(v => v.kind === 2), bikes = tf.veh.filter(v => v.kind === 4);
  check('traffic: cars, vans and buses both ways, cyclists, everyone on the right half', tf.veh.length > 8 && cars.length > 0 && vans.length + buses.length >= 3 && buses.length >= 1 && bikes.length >= 1 && tf.veh.some(v => v.dir > 0) && tf.veh.some(v => v.dir < 0) && tf.sd === 1,
    `${tf.veh.length} vehicles: ${cars.length} cars, ${vans.length} vans, ${buses.length} buses, ${tf.veh.filter(v => v.kind === 3).length} motorbikes, ${bikes.length} cyclists`);
}

// 5. the ways to drive it (and an online race: always the race)
{
  const orig = Math.random; Math.random = seeded(3);
  const tt = new C.Race(T, opts({ tt: true })), race = new C.Race(T, opts({})), net = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, remote: { model: C.MODELS[0], color: 0, num: 2, name: 'B', grid: 2 } }));
  tt.start(); race.start();
  const backs = race.cars.map(c => -c.dist).sort((a, b) => a - b);
  check('mode: opts.tt is the time trial (the player alone on the line); without it the race, 13 cars on the grid behind the line; online always the race',
    tt.timeTrial && tt.cars.length === 1 && Math.abs(tt.player.dist) < 0.5 && !race.timeTrial && race.cars.length === 13 && backs[12] < T.startS - 5 && !net.timeTrial && net.cars.length === 2,
    'grid ' + backs.map(b => b.toFixed(0)).join(' '));
  Math.random = orig;
}

// 6. a whole race up Trebević on autopilot: every car finishes, then pulls up in its own slot past the line and stays there
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({})), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 600 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
  }
  for (let s = 0; s < 120 * 30; s++) { Math.random = seeded(90000 + s); C.aiControl(P, r, DT); r.step(DT); }   // (30 s more: the last ones pull up)
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishPos - b.finishPos);
  check('race: all 13 cars reach the line', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot, before the end of the road', slots.every(p => p.parked && p.v < 0.3 && p.s > 20 && p.s < T.len - T.finishS - 5),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach the line, nobody on foot knocked down, the traffic keeps moving
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), P = r.player; r.start();
  let t = 0, k = 0, standMax = 0; const stand = new Map();
  while (t < 600 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(7000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
    if (k % 60 === 0) for (const v of r.tf.veh) { const w = v.v < 0.3 && v.st === 0 ? (stand.get(v) || 0) + 0.5 : 0; stand.set(v, w); standMax = Math.max(standMax, w); }
  }
  Math.random = orig;
  const hits = r.cars.reduce((a, c) => a + (c.hitPeople || 0), 0);
  check('duel: both reach the line through the traffic, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
    `${r.cars.filter(c => c.finished).length}/2 in ${t.toFixed(0)} s, people hit ${hits}, longest stand ${standMax.toFixed(1)} s, ${r.tf.veh.length} vehicles`);
}

// 8. the medal times of the time trial (dry and wet, winter dry and wet): gold < silver < bronze, the rain slower; gold is the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player; r.start();
  let t = 0, k = 0; while (!P.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01', asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && asc(M.winter.cs) && asc(M.winter.wet.cs) && M.winter.cs[0] > M.cs[0] && M.winter.wet.cs[0] > M.winter.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s, autopilot ${P.finishTime ? P.finishTime.toFixed(1) : '-'} s`);
}

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on Killar
// and Isuna); what is drawn still holds a car: the guard rails, the bob track's trough, the houses (def.rock, tools/trebevic-ovire.mjs)
{
  const path = require('path'), { spawnSync } = require('child_process'), orig = Math.random;
  const race = (s, d, turn, v, o) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, damage: 2, ...o })), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, turn = 0.8) => {   // off the road at 18 m/s for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * turn, 18); let out = -1e9, wall = 0, past = -1e9;
    for (let k = 0; k < 480 && !P.offN; k++) {
      Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0;
      if (!P.offN) { const q = P.q, R = T.rock[side > 0 ? 1 : 0][q.i]; out = Math.max(out, side * q.d - T.w); if (R > 0) past = Math.max(past, side * q.d - R); }
    }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg, fall: !!P.fall };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const say = (a, f) => a.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x[f].toFixed(1)} m${x.wall ? ' wall' : ''}`).join(', ');
  const free = [[60, 1], [200, -1], [1550, 1], [1880, -1], [2400, -1], [2700, 1], [2850, 1], [3480, 1], [4050, -1], [4100, 1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall and no fall; put back on the road, along it, undamaged', free.every(x => !x.wall && !x.fall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), say(free, 'out'));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [2700, 3500].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[60, -1], [285, -1], [550, -1], [990, -1], [1070, -1], [1230, -1], [1600, -1], [3130, -1], [3660, -1], [730, 1], [1360, 1], [1770, 1], [1985, 1]].map(([m, sd]) => go(m, sd, 0.5));
  check("what is drawn holds a car: the guard rails, the bob track's trough", held.every(x => x.wall > 0 && x.past < 1), say(held, 'past'));
  // (the car's middle never through a rail's last piece: past it, or held by it, or put back; K1778: the line stopped up to 2.5 m short of the rail's end)
  const ends = [[95, -1, 1.3], [430, 1, 1.3], [460, -1, 1.3], [665, -1, 1.3], [860, 1, 0.8], [1455, 1, 1.3], [1885, 1, 1.3], [3275, 1, 1.3]].map(([m, sd, turn]) => {
    const O = sd > 0 ? T.ogr : T.ogl, B = sd > 0 ? T.br : T.bl, at = (i) => [T.px[i] + T.nx[i] * sd * B[i], T.pz[i] + T.nz[i] * sd * B[i]], side = (A, D, x, z) => (D[0] - A[0]) * (z - A[1]) - (D[1] - A[1]) * (x - A[0]);
    const { r, P } = race(T.startS + m, sd * (T.w - 1.5), sd * turn, 12); let through = 0;
    for (let k = 0; k < 360 && !P.offN; k++) { const x = P.x, z = P.z; Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.offN) break;
      for (let i = T.idx(T.startS + m - 10); i < T.idx(T.startS + m + 40); i++) if (O[i] === 0 && O[i + 1] === 0) { const A = at(i), D = at(i + 1); if (side(A, D, x, z) * side(A, D, P.x, P.z) < 0 && side([x, z], [P.x, P.z], ...A) * side([x, z], [P.x, P.z], ...D) < 0) through++; } }
    Math.random = orig; return { m, side: sd, through }; });
  check('no car through the end of a guard rail', ends.every(x => !x.through), say(ends, 'through'));
  // (a house a few metres past those 10 m: a car steered at its front does not get into its rooms before it is put back, K1778)
  const homes = [[4400, 1], [350, -1], [212, -1], [220, -1], [170, 1], [980, 1]].map(([m, sd]) => { const s = T.startS + m; let far = 0, W = 0;
    for (const v of [16, 24]) { const { r, P } = race(s, sd * (T.w - 1.5), sd * 0.45, v); for (let k = 0; k < 360 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.offN) break;
      const a = T.rock[sd > 0 ? 1 : 0][P.q.i]; if (a > 0 && a < 21) { W++; far = Math.max(far, P.q.d * sd - a); } } }
    Math.random = orig; return { m, side: sd, far: +far.toFixed(2), W }; });
  check('a house past the 10 m holds a car as well', homes.every(x => x.W && x.far < 0.5), say(homes, 'far'));
  // (a car that slides along a house: the house's corner came into its side, between the two corners that are checked, and it drove 3-5 m into the rooms;
  // the fourth one a house past the line's old reach; K1813; the last four the wrong way down the road: where the line closes in on a fast car a corner was
  // past the thin line in one step, and a house behind the start, K1821. The houses as they are drawn: [x, z, length, width, angle])
  const rooms = [[-71, -1, 40, 0.8, [-43.16, -16.27, 10.32, 11.3, -1.24]], [-83, -1, 24, 0.65, [-43.16, -16.27, 10.32, 11.3, -1.24]], [409, -1, 24, 1.3, [-86.1, 338.3, 11.6, 8.1, 2.45]], [349, -1, 40, 1.3, [-55.2, 295.9, 9.2, 7.9, -0.7]],
    [51.4, 1, 13, 2.54, [-43.16, -16.27, 10.32, 11.3, -1.24]], [53.7, 1, 20, 2.54, [-43.16, -16.27, 10.32, 11.3, -1.24]], [49.1, 1, 28, 2.54, [-43.16, -16.27, 10.32, 11.3, -1.24]], [-146.3, -1, 40, 1.8416, [-128.1, -79.8, 10.1, 9.8, -1.54]]].map(([m, sd, v, turn, [x, z, L, W, g]]) => {
    const { r, P } = race(T.startS + m, sd * (T.w - 1.5), sd * turn, v), cg = Math.cos(g), sg = Math.sin(g); let deep = 0;
    for (let k = 0; k < 420 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.offN) break;
      const c = Math.cos(P.h), s = Math.sin(P.h); for (const p of [[0, 0], ...P.corners]) { const dx = P.x + p[0] * c - p[1] * s - x, dz = P.z + p[0] * s + p[1] * c - z; deep = Math.max(deep, Math.min(L / 2 - Math.abs(dx * cg + dz * sg), W / 2 - Math.abs(dz * cg - dx * sg))); } }
    Math.random = orig; return { m, side: sd, deep: +deep.toFixed(2) }; });
  check('no car slides or flies into a house', rooms.every(x => x.deep < 0.5), say(rooms, 'deep'));
  // (a car with a trailer jammed in the hairpin at 575-620 m, K1865: the trailer cut the corner behind the rail and was held there, and neither reverse nor
  // throttle, whichever way the wheel, got the car out: after 10 s on a pedal it is put back on the road, Race._tlStuck, and drives on. Aligned with the road,
  // followed for t seconds, then full throttle with a fixed wheel for 3 s, then the driver's tries, 3 s each)
  const jam = [[564, 1, 25, 1, 1], [564, 1, 25, 2, 1], [636, -1, 25, 1.5, -0.6], [636, -1, 32, 2, -0.6]].map(([m, dir, v, t, st]) => {
    const { r, P } = race(T.startS + m, 0, dir > 0 ? 0 : Math.PI, v, { playerModel: C.MODELS.find(x => x.id === 'zrcalni'), damage: 0 }), put = r.rescue; let at = -1, s0 = 0, on = false;
    r.rescue = function (c) { put.call(this, c); if (at < 0) { at = k; const q = T.query(P.x, P.z, P.q.i, {}); on = Math.abs(q.d) < T.w; s0 = q.s; } }; let k = 0;
    for (; k < 40 * 120 && (at < 0 || k < at + 5 * 120); k++) {
      if (at >= 0 || k < t * 120) { const f = at < 0 ? dir : 1, i = T.idx(P.q.s + f * 9), e = wrap(Math.atan2(T.pz[i] - P.z, T.px[i] - P.x) - P.h); P.inThr = 0.4; P.inBrk = 0; P.inSteer = Math.max(-1, Math.min(1, 2 * e)); }
      else if (k < (t + 3) * 120) { P.inThr = 1; P.inSteer = st; }
      else { const u = Math.floor((k - (t + 3) * 120) / 360) % 6; P.inThr = u & 1; P.inBrk = 1 - P.inThr; P.inSteer = [0, 0, 1, -1, -1, 1][u]; }
      Math.random = seeded(100 + k); r.step(DT); }
    Math.random = orig; return { m, dir, at: at / 120, on, along: P.q.s - s0, dmg: P.dmg }; });
  check('a car with a trailer jammed in the hairpin at 587-608 m is put back on the road, undamaged, and drives on', jam.every(x => x.at > 10 && x.on && x.along > 15 && !x.dmg), jam.map(x => `${x.m} ${x.at < 0 ? 'JAMMED' : `after ${x.at.toFixed(0)} s, then ${x.along.toFixed(0)} m`}`).join(', '));
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/trebevic-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows the rails, the trough and the houses (tools/trebevic-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
