// Porto Moniz: an open road with four ways to drive it on one card, as Bâlea and Llogara (def.modes: the race, the time trial, the duel in the
// traffic and the run from the police). The road: the real line of the regional road ER101 on the north-west tip of Madeira (Portugal), at full
// scale and about 4 km: from the village of Santa (~465 m) down the steep north slope by eight hairpins (def.curves, the game's numbering from
// the top) between the terraces, past the viewpoint above the town and the wayside shrine, the second viewpoint over the coast, to the town by
// the sea and the line by the roundabout (~29 m). Its data as tools/proga/proga.py wrote it and the shared world of the passes (js/world-prelaz.js,
// with Porto Moniz's own sea, houses, terraces and plants in js/world-portomoniz.js) reads it: the terrain's rows, the land cover's run-length
// code (8 classes: grass, forest and scrub most of it), the satellite colours (one RGB 5-6-5 per terrain cell near the road), the far view's grid
// with the Atlantic in it, the map's buildings (OpenStreetMap's only). The open road's traffic is its own mix (def.traffic): cars, vans and
// buses both ways, cyclists. A whole race (12 AI + the player on autopilot): every car finishes and pulls up in its own slot past the line; a
// whole duel in the traffic on autopilot: both reach the town and the traffic keeps moving. The medal times of the time trial: the stock rally
// car on the autopilot.
//   node tests/portomoniz.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'portomoniz'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const altD = (d) => T.altAt(T.hy[T.idx(T.startS + d)]);

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, about 4 km; its name as the rules want it; the gulls by the sea
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 9.5 m wide, named "Kraj, Država", the gulls (def.sea)',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 4.75 && def.name === 'Porto Moniz, Portugalska' && def.en.name === 'Porto Moniz, Portugal' && !!def.sea,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt.join(' -> ')} m, modes ${(def.modes || []).join(',')}`);
check('track: from Santa (~465 m) down to the town by the sea (~29 m), 3.9-4.1 km', Math.abs(def.alt[0] - 465) < 5 && Math.abs(def.alt[1] - 29) < 3 && T.raceLen > 3900 && T.raceLen <= 4100 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 0.5,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('portomoniz'));

// 2. the eight hairpins: in order along the road, each a real bend of the line the way its sign says (150 degrees and more over 120 m round it),
// each sign's altitude the road's own; the HUD's heights the road's own metres (def.alt: the finish to a tenth, so the drop between start and
// finish is not scaled: altAt); the grades of the north slope
{
  const cv = def.curves || [], turn = cv.map(([d]) => { const a = T.idx(T.startS + d - 60), b = T.idx(T.startS + d + 60); let s = 0; for (let i = a; i < b; i++) s += wrap(T.hd[i + 1] - T.hd[i]); return s; });
  const alt = cv.map(([d]) => altD(d));
  const order = cv.every((c, k) => !k || c[0] > cv[k - 1][0] + 50), bends = turn.every((a, k) => Math.abs(a) > 2.55 && Math.sign(a) === cv[k][2]), own = cv.every((c, k) => Math.abs(c[1] - alt[k]) < 1.5);
  check('hairpins: 8, in order, each a bend of 150 degrees and more the way its sign says, each sign\'s altitude the road\'s, all between ~400 m and ~120 m', cv.length === 8 && order && bends && own && alt.every(a => a < 400 && a > 120),
    `turns ${turn.map(a => Math.round(a * 57.3)).join(' ')}, altitudes ${alt.map(a => Math.round(a)).join(' ')}`);
  const nm = T.names.map(q => q.n), num = (q) => Number(q.n.replace(/^.* · /, '').replace(/ m$/, '').replace('.', ''));
  const signs = T.names.every(q => !/ · \d/.test(q.n) || Math.abs(num(q) - altD(q.d)) < 1.5);
  check('names: the HUD and the commentator know them (Serpentina 1-8, the two viewpoints, the shrine, the two woods and the stream of OSM, the town at the finish: 15), each height the road\'s, no person\'s or firm\'s name',
    T.names.filter(q => /^Serpentina \d · \d{3} m$/.test(q.n)).length === 8 && T.names.filter(q => /^Razgledišče · \d{3} m$/.test(q.n)).length === 2 && nm.some(q => /^Kapelica · \d{3} m$/.test(q)) && nm.length === 15 && nm.filter(q => /^Gozd · \d{3} m$/.test(q)).length === 2 && nm.some(q => /^Ribeira do Porto Moniz · \d\d m$/.test(q)) && /^Porto Moniz · \d\d m$/.test(nm[nm.length - 1]) &&
      T.names[T.names.length - 1].d <= T.raceLen && signs && T.names.filter(q => q.say).length >= 8,
    nm.join(' | '));
  // the grades: down to ~14 % on the steepest legs, hardly a metre up all the way; ~436 m down from Santa to the line
  let gmax = -1, gmin = 1; for (let i = T.startIdx; i < T.finishIdx; i++) { gmax = Math.max(gmax, T.grade[i]); gmin = Math.min(gmin, T.grade[i]); }
  check('grades: down to ~14 % on the steepest legs, hardly up anywhere; ~436 m down from Santa to the line', gmin > -0.15 && gmin < -0.11 && gmax < 0.04 && Math.abs(altD(0) - altD(T.raceLen) - 436) < 5,
    `steepest ${(gmin * 100).toFixed(1)} % down, ${(gmax * 100).toFixed(1)} % up, ${altD(0).toFixed(1)} -> ${altD(T.raceLen).toFixed(1)} m`);
}

// 3. the data for the shared world of the passes (tools/proga): the terrain rows, the land cover cell for cell (the pasture and the fields, the
// woods, the scrub, the villages), one satellite colour per terrain cell near the road, the far view's grid with the Atlantic, the map's buildings
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (grass, forest and scrub most of it, the villages, a little rock and scree)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[0] + cnt[1] + cnt[2] > cells * 0.8 && cnt[3] > cells * 0.03 && cnt[4] + cnt[7] < cells * 0.1,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, forest ${cnt[1]}, shrubs ${cnt[2]}, built-up ${cnt[3]}, rock ${cnt[4]}, water ${cnt[5]}, scree ${cnt[7]})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  const F = def.farDem, nf = F.nx * F.nz; let wet = 0; for (let k = 0, v = 0; k < F.lake.length; k++) { if (v) wet += F.lake[k]; v ^= 1; }
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node) with the Atlantic in it (its wet nodes: more than half the grid, at sea level)', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250 && F.lo === 0 && wet > nf * 0.5,
    `${F.nx}x${F.nz}, lowest ${F.lo} m, ${wet} nodes of sea`);
  check('data: the map\'s buildings (OpenStreetMap\'s own: tools/proga keeps no others: Santa, the farms, the town) and its car parks by the road', (def.bld || []).length > 300 && (def.pulls || []).length >= 3,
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

// 6. a whole race down to the sea on autopilot: every car finishes, then pulls up in its own slot past the line and stays there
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
  check('race: all 13 cars reach the town', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot, before the end of the road', slots.every(p => p.parked && p.v < 0.3 && p.s > 20 && p.s < T.len - T.finishS - 5),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach the town, nobody on foot knocked down, the traffic keeps moving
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
  check('duel: both reach the town through the traffic, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
    `${r.cars.filter(c => c.finished).length}/2 in ${t.toFixed(0)} s, people hit ${hits}, longest stand ${standMax.toFixed(1)} s, ${r.tf.veh.length} vehicles`);
}

// 8. the medal times of the time trial (dry and wet): gold < silver < bronze, the rain slower; gold is the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player; r.start();
  let t = 0, k = 0; while (!P.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01', asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s, autopilot ${P.finishTime ? P.finishTime.toFixed(1) : '-'} s`);
}

// 8b. the winter's medal times (def.medals.winter, in the snow .winter.wet): slower than the summer's, the snow the slowest; gold is the same car's own run x 1.01
{
  const M = def.medals, Z = M.winter, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  const run = (rain) => {
    const orig = Math.random; Math.random = seeded(3);
    const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1, rain, winter: true })), P = r.player; r.start();
    let t = 0, k = 0; while (!P.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
    Math.random = orig; return P.finished ? P.finishTime : NaN;
  };
  const w = run(0), s = run(1);
  check('winter medals: gold < silver < bronze, in winter and in the snow; slower than the summer\'s, the snow slowest; gold = the stock rally car\'s own run x 1.01',
    !!Z && asc(Z.cs) && asc(Z.wet.cs) && Z.cs[0] > M.cs[0] && Z.wet.cs[0] > Z.cs[0] && Z.wet.cs[0] > M.wet.cs[0] && Math.abs(w * 1.01 - Z.cs[0]) < 1.5 && Math.abs(s * 1.01 - Z.wet.cs[0]) < 1.5,
    Z ? `winter ${Z.cs.join('/')} s, snow ${Z.wet.cs.join('/')} s, autopilot ${w.toFixed(1)} / ${s.toFixed(1)} s` : 'no winter medals');
}

// 9. a descent (def.descent, as Sa Calobra): the time trial's own descent lines, none of a climb's (the start says SPUST, not VZPON)
{
  const cm = def.comm || {}, own = ['introDescTT', 'goDescTT', 'descRecord', 'descEven', 'descEnd'];
  check('descent: def.descent, the commentator\'s own descent lines, no climb lines', def.descent === true && own.every(k => Array.isArray(cm[k]) && cm[k].length >= 2) &&
    !['introPassTT', 'goPassTT', 'summitRecord', 'summitEven', 'summit'].some(k => k in cm), Object.keys(cm).join(' '));
}

// 10. no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Isuna and Killar); what is drawn still holds a car: the guard rails, the houses, the walls and the steep ground (def.rock, tools/portomoniz-ovire.mjs)
{
  const orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P, i };
  };
  const go = (m, side) => {   // off the road at 18 m/s for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * 0.35, 18); let out = -1e9, wall = 0, past = -1e9;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const free = [[330, 1], [570, 1], [1020, -1], [1290, 1], [1650, -1], [2670, 1], [3330, -1], [3420, -1], [3720, 1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [330, 2790].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[240, 1], [1480, 1], [1900, 1], [2520, 1], [3120, 1], [660, -1], [1230, -1], [2370, -1], [2910, -1]].map(([m, sd]) => go(m, sd));
  check('the guard rails drawn hold a car', held.every(x => x.wall > 0 && x.past < 1), held.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.past.toFixed(1)} m${x.wall ? '' : ' NO HIT'}`).join(', '));
  let nR = 0, badR = 0; for (let i = 0; i < T.N; i++) for (const k of [0, 1]) if ((k ? T.ogr : T.ogl)[i] === 0 && i * T.ds < T.startS + T.raceLen) { nR++; if (!(T.rock[k][i] > 0 && T.rock[k][i] < (k ? T.br : T.bl)[i] + 0.6)) badR++; }
  check('def.rock runs along every guard rail drawn (js/data/ograje.js; tools/portomoniz-ovire.mjs)', nR > 1500 && !badR, `${nR} samples, ${badR} without it`);
  const hit = [3894, 3900, 3906, 3912].map(m => {   // the house by the road at 3942 m right (its corner between two rows of def.rock): the car's middle never in it
    const { r, P } = race(T.startS + m, T.w - 1.5, 0.35, 18), [bx, bz, L, w, a] = T.def.bld.reduce((A, B) => { const i = T.idx(T.startS + 3942), x = T.px[i] + T.nx[i] * 17, z = T.pz[i] + T.nz[i] * 17; return Math.hypot(B[0] - x, B[1] - z) < Math.hypot(A[0] - x, A[1] - z) ? B : A; }), c = Math.cos(a), s = Math.sin(a); let deep = -1e9;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); const x = P.x - bx, z = P.z - bz; deep = Math.max(deep, Math.min(L / 2 - Math.abs(x * c + z * s), w / 2 - Math.abs(-x * s + z * c))); }
    Math.random = orig; return deep;
  });
  check('the corner of the house at 3942 m right holds a car: its middle stays out of the house', hit.every(d => d < 0), hit.map(d => `${(-d).toFixed(1)} m`).join(', '));
  const mouths = T.stubs.flatMap(St => [-4, 0, 4].map(o => go(St.s0 - T.startS + o, St.side)));
  check('no invisible fence across the side roads\' mouths (def.sideLook: only for the look): a car goes in and is put back on the road (a wall only past 10 m: the drawn one 12 m off at 3552 m)', mouths.length === 6 && mouths.every(x => (x.wall ? x.out > 10 : !x.dmg) && x.put === 1 && x.on), mouths.map(x => `${x.m.toFixed(0)}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`).join(', '));
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
