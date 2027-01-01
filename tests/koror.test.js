// Koror: an open road with four ways to drive it on one card, as Savusavu (def.modes: the race, the time trial, the duel in the traffic and
// the run from the police). The road: the real line of the main road from the southern tip of Babeldaob over the bridge, along the causeways by the lagoon and
// up the wooded hill into Koror (Palau), at full scale and about 3.8 km: from ~5 m above the bridge down to the causeways (~3 m) and up the
// hill and below Tuker into the town (~62 m); right-hand traffic. The bridge is drawn as a walled causeway (def.bridges: the sea floor right past its barriers).
// Its data as tools/proga/proga.py wrote it and the shared world of the passes (js/world-prelaz.js) reads it: the terrain's rows, the land
// cover's run-length code, the satellite colours (one RGB 5-6-5 per terrain cell near the road), the far view's grid with the lagoon. A whole
// race into the town (12 AI + the player on autopilot): every car finishes and pulls up in its own slot past the line; a whole duel in the
// traffic on autopilot: both reach the town and the traffic keeps moving. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/koror.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'koror'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, about 3.8 km; right-hand traffic; its name as the rules want it
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 10 m wide, right-hand traffic, named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 5 && !def.leftHand && def.name === 'Koror, Palau' && def.en.name === 'Koror, Palau',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: from ~5 m above the bridge over the lagoon and up to the town (~62 m), 3.7-3.9 km', Math.abs(def.alt[0] - 5) < 5 && Math.abs(def.alt[1] - 62) < 5 && T.raceLen > 3700 && T.raceLen <= 3900 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1 && Math.abs(def.realKm - T.raceLen / 1000) < 0.1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('koror'));

// 2. the lagoon: the bridge and the causeways low over the sea (def.sea, def.bridges), then the climb up the hill; no hairpins; the HUD knows
// the bridge, the causeways, the hill and the town at the finish
{
  let low = 1e9, gmax = 0;
  for (let i = T.startIdx; i < T.finishIdx; i++) { gmax = Math.max(gmax, Math.abs(T.grade[i])); const d = i * T.ds - T.startS; if (d > 900 && d < 1750) low = Math.min(low, T.altAt(T.hy[i])); }
  const br = def.bridges || [];
  check('lagoon: the sea\'s level set (def.sea), one bridge of 300-500 m early on, the causeways within 4 m of the sea; no hairpins; nowhere steeper than ~14 %',
    !!def.sea && def.sea.y === 0 && br.length === 1 && br[0][1] - br[0][0] > 300 && br[0][1] - br[0][0] < 500 && br[0][0] < 400 && low < 4 && low > 0.5 && !(def.curves || []).length && gmax < 0.14 && T.hFinish - T.hStart > 45,
    `bridge ${br.map(b => b.join('-')).join(',')} m, causeways lowest ${low.toFixed(1)} m, steepest ${(gmax * 100).toFixed(1)} %`);
  const NL = T.names[T.names.length - 1];
  check('names: the HUD and the commentator know the bridge, the causeways, the islet, the mangroves, the hill, the town and Tuker at the finish, in order',
    T.names.length === 10 && T.names[0].n === 'Most čez kanal' && T.names.some(q => q.n === 'Nasipi ob laguni' && q.say) && T.names.some(q => q.n === 'Otoček z gozdom' && q.say) &&
    T.names.some(q => q.n === 'Mangrove v plitvini' && q.say) && T.names.every((q, i) => !i || q.d > T.names[i - 1].d) && T.names.some(q => q.n === 'Koror' && q.say) && NL.n === 'Tuker' && NL.d > T.raceLen - 150,
    T.names.map(q => q.n).join(' | '));
}

// 3. the data for the shared world of the passes (tools/proga): the terrain rows, the land cover cell for cell (the lagoon, forest and bush),
// one satellite colour per terrain cell near the road, the far view's grid with the lagoon (wet nodes)
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (the lagoon\'s water a good part, forest and bush most of the land)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[5] > cells / 4 && cnt[1] + cnt[2] > (cells - cnt[5]) / 2,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: ${cnt.join(' ')})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  const F = def.farDem, nf = F.nx * F.nz, wet = F.lake.reduce((s, v, k) => s + (k % 2 ? v : 0), 0);
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node, the lagoon as wet runs, a good part of it)', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250 && wet > nf / 5,
    `${F.nx}x${F.nz}, lowest ${F.lo} m, ${wet} wet nodes`);
}

// 4. the open road's traffic: cars most, buses and lorries, few motorbikes; vehicles both ways
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const trucks = tf.veh.filter(v => v.p === 5), bikes = tf.veh.filter(v => v.kind === 3), cars = tf.veh.filter(v => v.kind === 0);
  check('traffic: cars most, both ways', tf.veh.length > 8 && cars.length >= trucks.length && cars.length >= bikes.length && tf.veh.some(v => v.dir > 0) && tf.veh.some(v => v.dir < 0),
    `${tf.veh.length} vehicles: ${cars.length} cars, ${tf.veh.filter(v => v.kind === 1).length} vans, ${bikes.length} motorbikes, ${trucks.length} trucks, ${tf.veh.filter(v => v.kind === 4).length} cyclists`);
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

// 6. a whole race into the town on autopilot: every car finishes, then pulls up in its own slot past the line and stays there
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
  // in winter (the cold tarmac, docs/dez-sneg.md): its own set, slower than the summer's, the snow slower still; gold = the same car's winter run x 1.01
  const Z = M.winter; Math.random = seeded(3);
  const rz = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1, winter: true })), Pz = rz.player; rz.start();
  t = 0; k = 0; while (!Pz.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(Pz, rz, DT); rz.step(DT); t += DT; if (Pz.stuckT > 3 || Pz.wrongT > 3) rz.rescue(Pz); }
  Math.random = orig;
  check('winter medals: gold < silver < bronze, in winter and in the snow; slower than the summer\'s, the snow slowest; gold = the stock rally car\'s winter run x 1.01',
    !!Z && asc(Z.cs) && asc(Z.wet.cs) && Z.cs[0] > M.cs[0] && Z.wet.cs[0] >= Z.cs[0] && Z.wet.cs[0] > M.wet.cs[0] && Pz.finished && Math.abs(Pz.finishTime * 1.01 - Z.cs[0]) < 1.5,
    Z ? `winter ${Z.cs.join('/')} s, snow ${Z.wet.cs.join('/')} s, autopilot ${Pz.finishTime ? Pz.finishTime.toFixed(1) : '-'} s` : 'no winter medals');
}

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on Killar
// and Isuna); what is drawn still holds a car: the guard rails of the bridge, the causeways and the town, the houses (def.rock, tools/koror-ovire.mjs)
{
  const path = require('path'), { spawnSync } = require('child_process'), orig = Math.random;
  const race = (m, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(T.startS + m), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, a = 0.35, v = 18) => {   // off the road for up to 4 s: how far out, how far past the barrier's line (thru: only where a rail is drawn), the hit (hit: how far past the edge the car was at the first one), put back or not, a fall, how it stands then
    const { r, P } = race(m, side * (T.w - 1.5), side * a, v); let out = -1e9, wall = 0, hit = -1e9, past = -1e9, thru = -1e9, fall = false;
    for (let k = 0; k < 480 && !P.offN && !fall; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); fall = !!P.fall; if (P.hitWall > 0 && !wall) hit = side * P.q.d - T.w; wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); if ([-2, 0, 2].every(e => (side > 0 ? T.ogr : T.ogl)[P.q.i + e] === 0)) thru = Math.max(thru, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {}), sd = q.d > 0 ? 1 : -1, rl = (sd > 0 ? T.ogr : T.ogl)[q.i] === 0;
    return { m, side, out, hit, behind: rl && sd * q.d - (sd > 0 ? q.br : q.bl) > 1, past, thru, wall, fall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - T.startS - m, dmg: P.dmg };
  };
  const at = x => `${x.m}${x.side > 0 ? 'R' : 'L'}`;
  // (130 m, not 150: from there a car runs into the house at 186 m, which holds it now)
  const free = [[100, 1], [130, -1], [710, -1], [1270, -1], [1280, 1], [1570, -1], [1740, -1], [2320, 1], [2350, -1], [3740, 1], [3170, -1], [3330, 1], [3530, -1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${at(x)} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`).join(', '));
  const stand = (m, off) => { const { r, P } = race(m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [1290, 3400].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[300, -1], [300, 1], [450, -1], [450, 1], [620, -1], [620, 1], [900, -1], [950, 1], [1150, -1], [1430, -1], [1430, 1], [2085, 1], [2670, 1]].map(([m, sd]) => go(m, sd));
  check('what is drawn holds a car: the guard rails of the bridge, the causeways and the town', held.every(x => x.wall > 0 && !x.fall && x.past < 1), held.map(x => `${at(x)} ${x.past.toFixed(1)} m`).join(', '));
  // the rails drawn more than 10 m past the edge hold a car too: a fast one would else be a few metres behind them before it is put back
  const far = [[2140, -1], [2235, -1], [2590, -1], [2900, -1], [1650, 1], [2210, 1], [2450, 1], [2740, 1], [2975, 1]].flatMap(([m, sd]) => [[0.35, 18], [0.6, 18], [1.2, 14]].map(([a, v]) => go(m, sd, a, v)));
  check('the guard rails drawn more than 10 m past the edge hold a car as well', far.every(x => !x.fall && x.thru < 1), far.filter(x => x.thru >= 1).map(x => `${at(x)} ${x.thru.toFixed(1)} m`).join(', ') || `${far.length} ways off the road`);
  // where the rails begin and end by the lagoon: at any angle and speed no car gets over the water or over the edge of the bridge
  const water = [200, 215, 230, 660, 675, 770, 785, 1035, 1048, 1054, 1180, 1220, 1360, 1375, 1500, 1515].flatMap(m => [-1, 1].flatMap(sd => [[0.15, 25], [0.5, 15], [0.9, 8]].map(([a, v]) => go(m, sd, a, v))));
  check('no fall and no car behind a rail over the lagoon, by the ends of the rails too', T.def.unfenced && water.every(x => !x.fall && !x.behind), water.filter(x => x.fall || x.behind).map(at).join(' ') || `${water.length} ways off the road`);
  // the same driven the wrong way, and forward by the gap at the islet (1056 m): with the line opening 1 in 1 a car came in behind the rail's end and went on over the water
  const back = [697, 713, 729, 800, 820, 1214, 1250, 1270, 1540].flatMap(m => [-1, 1].flatMap(sd => [[0.2, 30], [0.35, 22], [0.5, 18], [0.65, 16]].map(([a, v]) => go(m, sd, Math.PI - a, v)))).concat([780, 1040, 1046, 1050].flatMap(m => [[0.35, 22], [0.5, 18], [0.8, 16]].map(([a, v]) => go(m, -1, a, v))));
  check('no car behind a rail over the lagoon driven the wrong way or by the gap at the islet either', back.every(x => !x.fall && !x.behind), back.filter(x => x.fall || x.behind).map(at).join(' ') || `${back.length} ways off the road`);
  // the same at 40-72 m/s: with the line 1 m deep (def.unfenced) a car got through it in one step and fell off the bridge
  const fast = [724, 730, 739, 746, 778, 794, 1588, 1606].flatMap(m => [-1, 1].flatMap(sd => [[0.12, 60], [0.12, 72], [0.2, 40], [0.27, 50], [0.35, 60], [0.45, 40]].map(([a, v]) => go(m, sd, Math.PI - a, v))));
  check('no fall off the bridge driven the wrong way at 40-72 m/s either', fast.every(x => !x.fall && !x.behind), fast.filter(x => x.fall || x.behind).map(at).join(' ') || `${fast.length} ways off the road`);
  // a car that slid along the line until its middle was past it is behind it: on the bridge it is put back on the road at once, it does not fall (a car falls over the edge on Killar only)
  const over = [300, 460, 640, 670].flatMap(m => [-1, 1].map(sd => { const i = T.idx(T.startS + m), { r, P } = race(m, sd * ((sd > 0 ? T.br : T.bl)[i] + 2.7), Math.PI, 28); let fall = false; for (let k = 0; k < 60 && !P.offN && !fall; k++) { Math.random = seeded(300 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); fall = !!P.fall; } Math.random = orig; return { m, side: sd, fall, put: P.offN || 0, on: Math.abs(P.q.d) < T.w }; }));
  check('a car behind the rail of the bridge is put back on the road, it does not fall', over.every(x => !x.fall && x.put === 1 && x.on), over.map(x => `${at(x)} ${x.fall ? 'FALL' : x.put}`).join(' '));
  // the houses 10-16 m past the edge: a car went up to 4.5 m into them before it was put back
  const homes = [[1740, 1, 0.6, 20], [3440, 1, 0.6, 20], [3468, 1, 1.55, 10], [3576, 1, 0.35, 25], [3596, 1, 1.2, 14], [3600, 1, 1.55, 10], [3652, -1, 0.2, 40], [3684, -1, 0.35, 25]].map(q => go(...q));
  check('the houses up to 16 m past the edge stop a car too', homes.every(x => x.wall), homes.filter(x => !x.wall).map(at).join(' ') || `${homes.length} ways into a house`);
  // the house at 1250-1270 m on the left, past the end of the causeway's rail (the user's decision of 31. 12. 2026): nothing invisible on the grass before it, its wall (12.8-13.4 m
  // past the edge) stops the car. A car driven the wrong way over that grass behind the rail's end, over the lagoon, is put back at once (def.railDrops)
  const grass = [1236.5, 1239, 1241.5, 1244, 1246.5, 1248.5].filter(m => T.rock[0][T.idx(T.startS + m)]), house = [[1236, 0.6, 15], [1240, 0.6, 25], [1244, 1, 12], [1244, 0.6, 18], [1252, 1.5, 10], [1256, 1, 20]].map(([m, a, v]) => go(m, -1, a, v));
  check('no invisible fence before the house at 1250-1270 m on the left: the car runs into its wall', !grass.length && house.every(x => x.wall && x.hit > 10 && x.out < 13 && !x.fall && x.put === 1), grass.length ? `a line at ${grass.join(', ')} m` : house.map(x => `${at(x)} ${x.wall ? x.hit.toFixed(1) + ' m' : 'NO HIT'}`).join(', '));
  const end = [1244, 1252, 1260, 1268, 1276].flatMap(m => [[0.2, 30], [0.5, 16], [0.35, 45], [0.5, 55], [0.35, 72]].map(([a, v]) => go(m, -1, Math.PI - a, v)));
  check("no car stays behind the end of that rail, over the lagoon, driven the wrong way over the same grass", end.every(x => !x.fall && !x.behind && x.thru < 0), end.filter(x => x.fall || x.behind || x.thru >= 0).map(x => `${at(x)} ${x.fall ? 'FALL' : x.thru.toFixed(1) + ' m'}`).join(' ') || `${end.length} ways, ${end.filter(x => x.put).length} put back`);
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/koror-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows the rails and the houses (tools/koror-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
