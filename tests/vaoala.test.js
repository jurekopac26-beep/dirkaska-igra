// Vaoala: an open road with four ways to drive it on one card, as Savusavu (def.modes: the race, the time trial, the duel in the traffic and
// the run from the police). The road: the real line of the cross-island road south of Apia on Upolu (Samoa), at full scale and about 1.9 km:
// from the village of Letava (~306 m) up through Vaoala and the rain forest to Tiapapata (~480 m), uphill all the way, no hairpins, left-hand
// traffic. Its data as tools/proga/proga.py wrote it and the shared world of the passes (js/world-prelaz.js) reads it: the terrain's rows, the
// land cover's run-length code (8 classes, forest and bush most of it), the satellite colours (one RGB 5-6-5 per terrain cell near the road),
// the far view's grid with the sea off the north coast. The open road's traffic is its own mix (def.traffic): cars, pick-ups, buses. A whole
// race up the hill (12 AI + the player on autopilot): every car finishes and pulls up in its own slot past the line; a whole duel in the
// traffic on autopilot: both reach the top and the traffic keeps moving. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/vaoala.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'vaoala'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, about 1.9 km; left-hand traffic; its name as the rules want it
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 9 m wide, left-hand traffic, named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 4.5 && def.leftHand === true && def.name === 'Vaoala, Samoa' && def.en.name === 'Vaoala, Samoa',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: from ~306 m in Letava up to Tiapapata (~480 m), 1.8-2.0 km', Math.abs(def.alt[0] - 306) < 5 && Math.abs(def.alt[1] - 480) < 5 && T.raceLen > 1800 && T.raceLen <= 2000 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1 && Math.abs(def.realKm - T.raceLen / 1000) < 0.1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('vaoala'));

// 2. the climb: up all the way (no dip worth the name), the top at the finish where its sign says, at the sign's altitude; no hairpins; the
// HUD knows Letava, Vaoala, the forest and Tiapapata at the finish
{
  let gmax = 0;
  for (let i = T.startIdx; i < T.finishIdx; i++) gmax = Math.max(gmax, Math.abs(T.grade[i]));
  let lo = 1e9, drop = 0;
  for (let i = T.finishIdx; i >= T.startIdx; i--) { lo = Math.min(lo, T.hy[i]); drop = Math.max(drop, T.hy[i] - lo); }
  const top = T.names.find(q => /^Tiapapata · \d{3} m$/.test(q.n));
  check('climb: up all the way (nowhere more than 2 m back down), ~170 m in all; the finish\'s sign at its altitude; no hairpins; nowhere steeper than ~12.5 %',
    !!top && Math.abs(+top.n.match(/(\d+) m$/)[1] - T.altAt(T.hFinish)) < 2 && drop < 2 && !(def.curves || []).length && gmax < 0.125 && T.hFinish - T.hStart > 150,
    `${T.altAt(T.hStart).toFixed(1)} -> ${T.altAt(T.hFinish).toFixed(1)} m, back down at most ${drop.toFixed(1)} m, steepest ${(gmax * 100).toFixed(1)} %`);
  check('names: the HUD and the commentator know Letava, the fruit stalls, Vaoala, its court, the forest, Lamosa and Tiapapata at the finish, each with its lines',
    T.names.length === 7 && T.names[0].n === 'Letava' && T.names[2].n === 'Vaoala' && T.names.some(q => q.n === 'Gozd nad Vaoalo') && T.names.every(q => q.say && q.say.length >= 2) && T.names[6] === top && top.d > T.raceLen - 30,
    T.names.map(q => q.n).join(' | '));
}

// 3. the data for the shared world of the passes (tools/proga): the terrain rows, the land cover cell for cell (forest and bush most of it),
// one satellite colour per terrain cell near the road, the far view's grid with the sea off the north coast (wet nodes)
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (forest and bush most)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[1] + cnt[2] > cells / 2,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: ${cnt.join(' ')})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  const F = def.farDem, nf = F.nx * F.nz, wet = F.lake.reduce((s, v, k) => s + (k % 2 ? v : 0), 0);
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node, the sea as wet runs, a part of it)', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250 && wet > nf / 10,
    `${F.nx}x${F.nz}, lowest ${F.lo} m, ${wet} wet nodes`);
}

// 4. the open road's traffic: cars most, pick-ups and buses, few lorries and motorbikes; vehicles both ways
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

// 6. a whole race up the hill on autopilot: every car finishes, then pulls up in its own slot past the line and stays there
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
  check('race: all 13 cars reach the top', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot, before the end of the road', slots.every(p => p.parked && p.v < 0.3 && p.s > 20 && p.s < T.len - T.finishS - 5),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach the top, nobody on foot knocked down, the traffic keeps moving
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
  check('duel: both reach the top through the traffic, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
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

// the houses with more than four corners (WINGS of js/world-vaoala.js, OpenStreetMap's outlines): each belongs to a house of def.bld, its wings stay
// in that house's rectangle (the outline's own box) and clear of the road
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'world-vaoala.js'), 'utf8'), W = JSON.parse(src.match(/const WINGS = (\[[\s\S]*?\n  \]);/)[1].replace(/,(\s*\])/g, '$1'));
  const by = new Map(def.bld.map(b => [b[0] + ',' + b[1], b])), out = [], near = []; let min = 1e9;
  for (const w of W) {
    const b = by.get(w[0] + ',' + w[1]); if (!b || (w.length - 2) % 4 || w.length < 6) { out.push(w.slice(0, 2)); continue; }
    const us = [], vs = [], c = Math.cos(b[4]), s = Math.sin(b[4]);
    for (let i = 2; i < w.length; i += 4) for (const a of [-0.5, 0.5]) for (const e of [-0.5, 0.5]) { const u = w[i] + a * w[i + 2], v = w[i + 1] + e * w[i + 3], x = w[0] + c * u - s * v, z = w[1] + s * u + c * v; us.push(u); vs.push(v);
      let d = 1e9; for (let k = 0; k < T.px.length; k += 2) d = Math.min(d, Math.hypot(T.px[k] - x, T.pz[k] - z)); min = Math.min(min, d); if (d < T.w + 3) near.push(w.slice(0, 2)); }
    if (Math.max(...us) - Math.min(...us) > b[2] + 1.5 || Math.max(...vs) - Math.min(...vs) > b[3] + 1.5) out.push(w.slice(0, 2));
  }
  check('houses: the outlines of several wings each belong to a house of def.bld, fit in its rectangle and stay 3 m clear of the road', W.length === 52 && !out.length && !near.length, `${W.length} houses, nearest corner ${min.toFixed(1)} m from the centre line${out.length ? ', outside: ' + JSON.stringify(out) : ''}`);
}

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Killar and Isuna); what is drawn still holds a car: the guard rails, the houses, the shade house by the road (def.rock, tools/vaoala-ovire.mjs)
{
  const path = require('path'), { spawnSync } = require('child_process'), orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, damage: 2 })), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, turn = 0.35, v = 18) => {   // off the road for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * turn, v); let out = -1e9, wall = 0;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) out = Math.max(out, side * P.q.d - T.w); }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const said = (x) => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' wall' : ''}`;
  const free = [[100, -1], [400, -1], [800, -1], [980, 1], [1250, -1], [1330, 1], [1550, 1], [1550, -1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(said).join(', '));
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [240, 1550].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[230, -1], [895, -1], [1680, -1], [575, 1], [755, 1], [1110, 1], [1775, 1], [345, 1], [1072, -1]].map(([m, sd]) => go(m, sd, 0.8, 14));
  check('what is drawn holds a car: the guard rails on both sides, the shade house, a house', held.every(x => x.wall > 0 && x.out < 10.5), held.map(said).join(', '));
  const far = [[235, 1], [1658, -1], [852, -1]].map(([m, sd]) => go(m - 8, sd, 0.9, 26));   // (past 10 m from the road's edge: the car goes on for 0.3 s before it is put back)
  check('a house 11 to 16 m from the road holds a fast car too, before it is put back', far.every(x => x.wall > 0 && x.out < 16), far.map(said).join(', '));
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/vaoala-ovire.mjs'), '--rails'], { encoding: 'utf8' });
  check('def.rock follows the guard rails (tools/vaoala-ovire.mjs --rails; the houses, read from the running game: --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
