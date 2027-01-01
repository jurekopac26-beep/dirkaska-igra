// Kotor: an open road with four ways to drive it on one card, as Bâlea and Izoard (def.modes: the race, the time trial, the duel in the traffic
// and the run from the police). The road: the real line of the old road from Kotor up towards Lovćen (the Kotor serpentine, Montenegro), at
// full scale and about 5 km: from 609 m up thirteen hairpins (def.curves, the game's numbering from the bottom) over the Bay of Kotor to the
// top of the hairpins (862 m), the legs short and stacked on the steep slope. Its data as tools/proga/proga.py wrote it and the shared world of
// the passes (js/world-prelaz.js, its look 'kotor': the retaining walls between the legs, masonry the whole height down to the lower leg, the stone
// parapets, the viewpoints) reads it: the terrain's rows, the land cover's run-length code (8 classes: the karst's shrubs the most of it, forest,
// grass, scree, no water), the satellite colours (one RGB 5-6-5 per terrain cell near the road), the two viewpoints by the hairpins (OSM),
// the far view's grid with the bay in it. The open road's traffic is its own mix (def.traffic): a summer road up from the bay, no lorries.
// A whole race up (12 AI + the player on autopilot): every car finishes and pulls up in its own slot past the line, before the end of the
// road; a whole duel in the traffic on autopilot: both reach the top and the traffic keeps moving. The medal times of the time trial: the
// stock rally car on the autopilot.
//   node tests/kotor.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'kotor'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

// 1. the track: an open road, four ways to drive it, its checkpoints and climb; at full scale, about 5 km (no more: the rule for the new tracks);
// its name as the rules want it
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 9 m wide, named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 4.5 && def.name === 'Kotor, Črna gora' && def.en.name === 'Kotor, Montenegro',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, climb ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: from 609 m up to the top of the hairpins (862 m), 4.9-5.0 km', def.alt[0] === 609 && def.alt[1] === 862 && T.raceLen > 4900 && T.raceLen <= 5000 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1 && Math.abs(def.realKm - T.raceLen / 1000) < 0.1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('kotor'));

// 2. the thirteen hairpins: in order up the road, each a real bend of the line the way its sign says (~150 degrees and more over its own
// length), each sign's altitude the road's own; the HUD knows them and the top above the bay at the finish
{
  const cv = def.curves || [], st = Math.round(10 / T.ds), turn = cv.map(([d, , dir]) => {   // (each bend over its own length: out from the apex while the road keeps turning its way, 2 degrees and more every 10 m)
    const i0 = T.idx(T.startS + d), sg = (i, j) => wrap(T.hd[j] - T.hd[i]) * dir; let a = i0, b = i0, s = 0;
    while (a - st > 0 && sg(a - st, a) > 0.035) a -= st; while (b + st < T.N - 1 && sg(b, b + st) > 0.035) b += st;
    for (let i = a; i < b; i++) s += wrap(T.hd[i + 1] - T.hd[i]); return s; });
  const alt = cv.map(([d]) => T.altAt(T.hy[T.idx(T.startS + d)]));
  const order = cv.every((c, k) => !k || c[0] > cv[k - 1][0] + 50), bends = turn.every((a, k) => Math.abs(a) > 2.53 && Math.sign(a) === cv[k][2]), own = cv.every((c, k) => Math.abs(c[1] - alt[k]) < 3);
  const alternate = cv.every((c, k) => !k || c[2] === -cv[k - 1][2]);
  check('hairpins: 13, in order up the road, left and right in turn, each a bend of ~150 degrees and more the way its sign says, each sign\'s altitude the road\'s',
    cv.length === 13 && order && alternate && bends && own, `turns ${turn.map(a => Math.round(a * 57.3)).join(' ')}, altitudes ${alt.map(a => Math.round(a)).join(' ')}`);
  check('hairpins: the HUD and the commentator know them (Serpentina 1 .. 13, the two viewpoints, the top above the bay at the finish)',
    T.names.filter(q => /^Serpentina \d+ · \d{3} m$/.test(q.n)).length === 13 && T.names.filter(q => q.say && q.say.some(l => /viewpoint/.test(l))).length === 2 &&
    T.names[T.names.length - 1].n === 'Nad Kotorskim zalivom · 862 m' && T.names[T.names.length - 1].say, T.names.map(q => q.n).join(' | '));
  // the climb: up all the way, the hairpins no steeper than the legs between them, nowhere steeper than ~12 %
  let gin = 0, nin = 0, gout = 0, nout = 0, gmax = 0, down = 0;
  const near = (s) => cv.some(([d]) => Math.abs(s - T.startS - d) < 12), far = (s) => cv.every(([d]) => Math.abs(s - T.startS - d) > 45);
  for (let i = T.startIdx; i < T.finishIdx; i++) { const s = i * T.ds, g = T.grade[i]; gmax = Math.max(gmax, g); if (T.hy[i + 1] < T.hy[i] - 0.05) down++; if (near(s)) { gin += g; nin++; } else if (far(s)) { gout += g; nout++; } }
  check('grades: the road climbing all the way, the hairpins no steeper than the legs, nowhere steeper than ~12 %', !down && gin / nin <= gout / nout && gmax < 0.125 && T.hFinish > T.hStart + 240,
    `through the hairpins ${(gin / nin * 100).toFixed(1)} %, on the legs ${(gout / nout * 100).toFixed(1)} %, steepest ${(gmax * 100).toFixed(1)} %, climb ${Math.round(T.hFinish - T.hStart)} m, ${down} samples down`);
}

// 3. the data for the shared world of the passes (tools/proga): the terrain rows, the land cover cell for cell (the karst's shrubs the most of
// it, forest, grass, scree; no water), one satellite colour per terrain cell near the road, the two viewpoints by the hairpins, no power line,
// the far view's grid with the bay in it
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (shrubs the most, forest, grass, scree, no water)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[2] > cells * 0.4 && cnt[2] === Math.max(...cnt) && cnt[1] > cells * 0.2 && cnt[0] > cells * 0.06 && cnt[7] > 200 && cnt[5] === 0,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, forest ${cnt[1]}, shrubs ${cnt[2]}, rock ${cnt[4]}, water ${cnt[5]}, scree ${cnt[7]})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  const near = (x, z) => { let b = 1e9, bi = 0; for (let i = 0; i < T.N; i++) { const d = Math.hypot(T.px[i] - x, T.pz[i] - z); if (d < b) { b = d; bi = i; } } return [b, bi * T.ds - T.startS]; };
  const views = (def.pulls || []).map(p => { const [d, s] = near(p[0], p[1]), k = def.curves.findIndex(c => Math.abs(c[0] - s) < 60); return { d, s, k }; });
  check('data: the two viewpoints (OpenStreetMap) beside the road at hairpins 2 and 6, where the world puts their walls and cars on the bends\' outside; no power line, no lakes, no cable car',
    views.length === 2 && views.every(v => v.d < 30) && views[0].k === 1 && views[1].k === 5 && !(def.power || []).length && !(def.lakes || []).length && !(def.cables || []).length,
    views.map(v => `${v.d.toFixed(1)} m from the road at ${v.s.toFixed(0)} m (hairpin ${v.k + 1})`).join(', '));
  const F = def.farDem, nf = F.nx * F.nz, wet = F.lake.reduce((s, v, k) => s + (k % 2 ? v : 0), 0);
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node, the bay as runs of wet nodes)', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250 && wet > 300 && F.lo < 0,
    `${F.nx}x${F.nz}, lowest ${F.lo} m, ${wet} wet nodes`);
}

// 4. the open road's traffic: cars, vans and a few cyclists both ways, no motorbikes, no lorries; vehicles on their own halves of the road both ways
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const trucks = tf.veh.filter(v => v.p === 5), bikes = tf.veh.filter(v => v.kind === 3), cars = tf.veh.filter(v => v.kind === 0), cyc = tf.veh.filter(v => v.kind === 4);
  check('traffic: cars, vans and a few cyclists both ways, no motorbikes, no lorries', tf.veh.length > 8 && !bikes.length && cars.length > tf.veh.length / 3 && !trucks.length && cyc.length >= 2 && tf.veh.some(v => v.dir > 0) && tf.veh.some(v => v.dir < 0),
    `${tf.veh.length} vehicles: ${cars.length} cars, ${tf.veh.filter(v => v.kind === 1).length} vans, ${bikes.length} motorbikes, ${trucks.length} lorries, ${cyc.length} cyclists`);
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

// 6. a whole race up the hairpins on autopilot: every car finishes, then pulls up in its own slot past the line (before the end of the road) and stays there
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
  check('race: all 13 cars reach the top of the hairpins', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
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
}

const W0 = require('./lib/svet.js').buildWorld(C, 'kotor');

// ---- no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on Killar
// and Isuna); what is drawn still holds a car: the stone parapets, the walls and banks between the legs, the houses (def.rock, tools/kotor-ovire.mjs) ----
{
  const orig = Math.random, i0 = T.idx(T.startS), i1 = T.idx(T.startS + T.raceLen);
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side) => {   // off the road at 18 m/s for up to 4 s: how far out, the hit (and how far out the line is there), put back or not and how it stands then; left standing off the road: can it back away
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * 0.35, 18); let out = -1e9, wall = 0, line = 0, past = -1e9, fell = false, free = true;
    const step = (thr, brk) => { P.inThr = thr; P.inBrk = brk; P.inSteer = 0; r.step(DT); };
    for (let k = 0; k < 480 && !P.offN; k++) {
      Math.random = seeded(100 + k); step(0.6, 0); if (P.fall) fell = true; if (P.offN) break;
      const o = Math.abs(P.q.d), A = T.rock[P.q.d > 0 ? 1 : 0], i = P.q.i, R = [-3, 0, 3].map(e => A[Math.max(0, Math.min(T.N - 1, i + e))]).find(v => v > 0) || 0;
      if (P.hitWall > wall) { wall = P.hitWall; line = R; } P.hitWall = 0; out = Math.max(out, o - T.w);
      const f = P.q.s / T.ds, j = Math.min(T.N - 2, Math.floor(f)); if (A[j] > 0 && A[j + 1] > 0) past = Math.max(past, o - (A[j] + (A[j + 1] - A[j]) * (f - j)));   // (the line right beside the car)
    }
    const q = T.query(P.x, P.z, P.q.i, {}), on = Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99;
    if (!P.offN && Math.abs(q.d) > T.w && P.speed < 1) { const x = P.x, z = P.z; free = false;   // (the brake let go once it stands, then pressed again: the reverse gear)
      for (let k = 0; k < 720 && !free; k++) { Math.random = seeded(900 + k); step(0, k < 60 || (k > 70 && k < 130) || k > 140 ? 1 : 0); free = !!P.offN || Math.hypot(P.x - x, P.z - z) > 2; } }
    Math.random = orig;
    return { m, side, out, past, wall, line, fell, free, put: P.offN || 0, on, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, off < 0 ? off - T.w : T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const name = (x) => `${x.m}${x.side > 0 ? 'R' : 'L'}`;
  const free = [[320, 1], [900, 1], [1880, -1], [2480, -1], [2660, -1], [2940, 1], [3360, -1], [4100, 1], [4500, -1], [4720, -1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', T.unf && free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${name(x)} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}${x.put === 1 ? '' : ' not put back'}`).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [2480, 4500].every(m => stand(m, -9) === 0 && stand(m, -11) >= 1));
  let par = 0, open = 0; const { barKind } = W0.out; for (let i = i0; i <= i1; i++) for (const k of [0, 1]) if (barKind(i, k ? 1 : -1) >= 0) { par++; if (!(T.rock[k][i] > 0 && T.rock[k][i] <= (k ? T.br : T.bl)[i] + 0.5)) open++; }
  check('every drawn stone parapet stands on the line that holds a car (def.rock)', par > 1000 && open === 0, `${par} samples, ${open} without`);
  const all = []; for (let m = 0; m < 4990; m += 40) for (const sd of [-1, 1]) all.push(go(m, sd));
  const held = all.filter(x => x.wall > 0 && !x.put), bad = all.filter(x => (x.wall && !x.line) || x.fell || !x.free || (x.put && !(x.put === 1 && x.on && x.along > -20)));
  check('the whole road, both sides: no wall where nothing is drawn, no fall, nobody gets stuck, whoever is put back stands on the road along it', !bad.length, `${all.filter(x => x.put).length} of ${all.length} put back, ${held.length} held${bad.map(x => ', ' + name(x)).join('')}`);
  check('what is drawn holds a car: none gets more than 1 m past the line', held.length > 100 && held.every(x => x.past < 1), `${held.length} held, the farthest ${Math.max(...held.map(x => x.past)).toFixed(2)} m`);
}

// ---- the drawn ground (P307, 24. 12. 2026; the world built here, tests/lib/svet.js): the very steep fill at ~4120 m and the gully's walls at ~4806 m ----
{
  const { T: W, out, ctx } = W0, A = ctx.World.api, VG = A.VR.G, n = A.VRT + 1, V = new Map(), tiles = out.ground.children.filter(m => m.isMesh);
  let walls = 0, light = 0, rough = 0;
  for (const m of tiles) { const a = m.geometry.attributes, p = a.position.array, c = a.color.array, N = a.normal.array, full = a.position.count === n * n || m.geometry.userData.kotorGully;
    if (full && Math.abs(p[3] - p[0] - A.VRC) < 0.01) for (let q = 0; q < n * n; q++) V.set(Math.round((p[q * 3] - VG.x0) / A.VRC) + ',' + Math.round((p[q * 3 + 2] - VG.z0) / A.VRC), [p[q * 3 + 1], c[q * 3], c[q * 3 + 1], c[q * 3 + 2], N[q * 3], N[q * 3 + 1], N[q * 3 + 2]]);
    if (m.geometry.userData.kotorGully) for (let q = n * n; q < a.position.count; q++) { const k = A.caGround(p[q * 3], p[q * 3 + 2]) - p[q * 3 + 1];   // (half-way down a wall, out from under the verge)
      if (k > 0.9 && k < 1.6 && a.normal.array[q * 3 + 1] < 0.93 && c[q * 3] > 0.35) { walls++; rough += a.steep.array[q]; light += (c[q * 3] + c[q * 3 + 1] + c[q * 3 + 2]) / 3; } } }
  const i = W.idx(W.startS + 4116), X = W.px[i] - W.nx[i] * 17, Z = W.pz[i] - W.nz[i] * 17; let jump = 0, turn = 0, cells = 0, mild = 0, mt = 0;
  const ang = (o, v) => Math.acos(Math.min(1, o[4] * v[4] + o[5] * v[5] + o[6] * v[6])) * 180 / Math.PI, side = []; for (let m = 4100; m <= 4140; m += 2) { const q = W.idx(W.startS + m); side.push([m, W.px[q], W.pz[q], W.nx[q], W.nz[q]]); }
  for (const [k, v] of V) { const [a, b] = k.split(',').map(Number), x = VG.x0 + a * A.VRC, z = VG.z0 + b * A.VRC; 
    // the milder cells of the same face (9-12 m), left of the road's 4100-4140 m: where the threshold BROW.d0/d1 shows
    const near = side.reduce((b, q) => { const d = Math.hypot(x - q[1], z - q[2]); return d < b[0] ? [d, q] : b; }, [1e9, null])[1], l = (near[1] - x) * near[3] + (near[2] - z) * near[4];
    if (near[0] > 4100 && near[0] < 4140 && l > 0 && l < 40) for (const o of [V.get((a + 1) + ',' + b), V.get(a + ',' + (b + 1))]) if (o && Math.abs(o[0] - v[0]) >= 9 && Math.abs(o[0] - v[0]) < 12) { mild++; mt += ang(o, v); }
    if (Math.hypot(x - X, z - Z) > 30) continue;
    for (const o of [V.get((a + 1) + ',' + b), V.get(a + ',' + (b + 1))]) if (o && Math.abs(o[0] - v[0]) > 12) { cells++; jump = Math.max(jump, Math.abs(o[1] - v[1]), Math.abs(o[2] - v[2]), Math.abs(o[3] - v[3])); turn += ang(o, v); } }
  check('the ground at ~4120 m, left: over a cell that falls more than 12 m the colour and the light run on (no hard edge), and no wall\'s contact shade lies at the foot of the terrain\'s own cells', cells > 5 && jump < 0.08 && turn / cells < 16 && tiles.every(m => m.userData.noAO), `${cells} cells, the largest step ${jump.toFixed(3)}, the light turns ${(turn / Math.max(1, cells)).toFixed(1)}° in the mean`);
  check('... its threshold (BROW.d0, d1): the cells that fall 9-12 m are taken in too, and only that place\'s vertices change, not the level ground at the walls\' feet along the road (B822)', mild > 2 && mt / mild < 8.5 && out.marks.kotorBrows > 60 && out.marks.kotorBrows < 120, `${mild} cells, the light turns ${(mt / Math.max(1, mild)).toFixed(1)}°, ${out.marks.kotorBrows} vertices`);
  check('the gullies: their walls in the pale limestone of the bed, no black holes in the shade', walls > 50 && light / walls > 0.5 && rough / walls < 0.4, `${walls} vertices, mean ${(light / Math.max(1, walls)).toFixed(2)}, the dark rock's share ${(rough / Math.max(1, walls)).toFixed(2)}`);
  // the woods and the ground's colours (25. 12. 2026, js/world-kotor.js): hornbeam and oak, no Aleppo pines (kind 0) nor holm oaks (3); no red-brown earth on the steep
  const L = A.PL_LOOK.kotor, far = W.idx(W.startS + 2500), at = m => { const q = W.idx(W.startS + m); return [W.px[q] + W.nx[q] * 8, W.pz[q] + W.nz[q] * 8]; };
  const tr = (m, sp) => L.tree(...at(m), null, sp, 10, 9, [1, 1, 1], 0.5, 0.5, 0.5, 9), p0 = tr(2500, 0), p3 = tr(2500, 3), b1 = tr(60, 1);
  check('the woods: a pine becomes a low broadleaf, the bushes stay, no crown over the vans past the start', far > 0 && p0 && p0[0] === 9 && p0[1] < 7 && p3 && p3[0] === 9 && p3[1] === 10 && b1 && b1[0] === 1 && tr(60, 0) === null && tr(60, 3) === null, JSON.stringify([p0, p3, b1]));
  check('the ground: the steep earth, the scrub\'s ground and the verge pale and greyish as on the satellite picture (red over blue under 0.12)', [L.bank, L.shrub, L.verge].every(c => c[0] - c[2] < 0.12 && c[0] > 0.35), JSON.stringify([L.bank, L.shrub, L.verge]));
  // the second round (25. 12. 2026): the limestone grey, not ochre; the view clear and the far land up to the corridor
  const kam = [...L.rockCols, L.rock, L.rockWarm, L.lichen, L.scree], tla = [L.grass, L.grassDry, L.grassLush];
  check('the stones, the rock and the open ground: grey limestone and grey-green grass as on the satellite picture (red never over green, over blue by 0.045 at most in the stone, 0.09 in the grass)',
    kam.every(c => c[0] <= c[1] && c[0] - c[2] <= 0.045) && tla.every(c => c[0] <= c[1] && c[0] - c[2] <= 0.09), JSON.stringify([L.rockWarm, L.grassDry]));
  const F = out.dyn.irFar, I = F.mesh.geometry.index.array, P = F.P0, rd = v => { let b = 1e9; for (let q = 0; q < W.N; q += 5) b = Math.min(b, Math.hypot(P[3 * v] - W.px[q], P[3 * v + 2] - W.pz[q])); return b; }, D0 = new Map();
  let lo = 1e9, in470 = 0, rim = 0; for (const v of I) if (!D0.has(v)) { const d = rd(v); D0.set(v, d); lo = Math.min(lo, d); if (d < 470) in470++; rim = Math.max(rim, F.rim[v]); }
  check('the far land: drawn from ~60 m off the road on (no blank wedge below the hairpins), never wholly lost in the haze, under everything nearer (its depth cleared); the view 1.4 x the stock haze\'s',
    lo > 25 && lo < 200 && in470 > 20 && rim <= 0.41 && typeof F.mesh.onAfterRender === 'function' && out.fogAt(0, 0) === 1.4, `nearest node ${lo.toFixed(0)} m, ${in470} nodes within 470 m, haze at the rim ${rim.toFixed(2)}`);
  // the third round (25. 12. 2026): the far land in the satellite picture's colours, no straw-yellow tufts by the road
  const fc = F.mesh.geometry.attributes.color.array, shade = new Set(); let land = 0, warm = 0; for (let k = 0; k < fc.length; k += 3) { const [r, g, b] = [fc[k], fc[k + 1], fc[k + 2]]; if (g > r && r > b && g < 0.6) { land++; shade.add(Math.round(g * 25)); } if (r > g && r < 0.5 && b > 0.9 * g) warm++; }
  check('the land beyond the corridor: many shades from the dark woods to the bare limestone (Sentinel-2), not one green', land > 1000 && shade.size >= 6 && warm < land * 0.05, `${land} vertices, ${shade.size} steps of green, ${warm} violet`);
  let slama = 0, robV = 0; out.root.traverse(m => { const c = m.isMesh && m.name === 'rob' && m.geometry.attributes.color; if (!c) return; for (let k = 0; k < c.array.length; k += c.itemSize) { robV++; const [r, g, b] = [c.array[k], c.array[k + 1], c.array[k + 2]]; if (r >= g && g > 0.8 * r && b < 0.8 * r) slama++; } });
  check('the dry grass and its tufts by the road: grey-green as on the satellite picture, none straw yellow', robV > 1000 && slama === 0, `${slama} of ${robV} vertices`);
  // the sixth round (26. 12. 2026): the shoreline cut along the coast, the parapets' tops, the crowns, the stones and tufts, the corridor's haze
  // (the houses' feet go into the ground: warm colours, not counted)
  const nD = def.farDem.nx * def.farDem.nz, mor = -A.VR.D.base, pod = new Set(), rob = new Set(); for (const v of I) if (v >= nD) { const y = P[3 * v + 1], sea = fc[3 * v + 2] > fc[3 * v + 1]; if (y < mor - 0.01) { if (fc[3 * v + 1] > fc[3 * v]) pod.add(v); } else if (Math.abs(y - mor) < 0.01 && !sea) rob.add(v); }
  check('the shoreline: the land beyond the corridor ends at 0 m along the coast (the cells cut there), none of it goes on under the sea (saw teeth before)', rob.size > 300 && pod.size === 0, `${rob.size} vertices on the line, ${pod.size} under the sea`);
  const tg = L.treeGeo()[0].attributes.color, m3 = [0, 0, 0]; let kr = 0; for (let k = 0; k < tg.count; k++) if (tg.getY(k) > tg.getX(k)) { kr++; m3[0] += tg.getX(k); m3[1] += tg.getY(k); m3[2] += tg.getZ(k); }
  const kc = m3.map(q => q / kr), sk = out.stats.kosi;
  check('the crowns: a pale grey-green nearer the satellite\'s woods (0.43 / 0.47 / 0.37), not near-black', kr > 100 && kc[1] > kc[0] && kc[0] > 0.27 && kc[1] > 0.32 && kc[1] < 0.5 && kc[2] > 0.19, kc.map(q => q.toFixed(2)).join(' / '));
  check('the parapets\' tops take less light (no white ribbons), still paler than the asphalt; the crags\' corners and the tufts\' dark feet softened', sk.vrh > 0.15 && sk.vrh < 0.35 && sk.skale[0] > 1000 && sk.skale[1] > 1000, `tops -${Math.round(sk.vrh * 100)} %, ${sk.skale.join(' stone corners, ')} feet`);
  let zav = 0, brez = 0; out.fogAt(0, 0); const vsi = new Set(); out.root.traverse(o => { for (const m of [].concat(o.material || [])) if (m.fog && !m.isShaderMaterial) vsi.add(m); });
  for (const m of vsi) if (/kotorKapa/.test(m.customProgramCacheKey())) zav++; else brez++;
  check('the haze over the corridor ends at the far land\'s (no white wedge below the hairpins): every hazed material of the world has it', zav > 5 && brez === 0, `${zav} materials, ${brez} without`);
  // the seventh round (27. 12. 2026): the stones of the high walls all one size, no spikes on the steep slopes, the shared near-black scrub
  let zidov = 0, razteg = 0; out.root.traverse(m => { const u = m.isMesh && m.geometry.attributes.uv; if (!u || !m.material.map || !(out.ownTex || []).includes(m.material.map)) return; const P = m.geometry.attributes.position.array, U = u.array, N = m.geometry.attributes.normal.array;
    for (let v = 0; v + 2 < u.count; v += 3) { if (Math.abs(N[v * 3 + 1]) > 0.6) continue;   // (a face of the wall; how much longer the picture is one way than the other, by the triangle's area)
      const e = [1, 2].map(k => [0, 1, 2].map(i => P[(v + k) * 3 + i] - P[v * 3 + i])), w = [1, 2].map(k => [0, 1].map(i => U[(v + k) * 2 + i] - U[v * 2 + i])), l = Math.hypot(...e[0]); if (l < 1e-6) continue;
      const bx = (e[1][0] * e[0][0] + e[1][1] * e[0][1] + e[1][2] * e[0][2]) / l, by = Math.sqrt(Math.max(1e-9, Math.hypot(...e[1]) ** 2 - bx * bx)), a = w[0].map(q => q / l), b = w[1].map((q, i) => (q - a[i] * bx) / by);
      const E = a[0] ** 2 + a[1] ** 2, G = b[0] ** 2 + b[1] ** 2, q = Math.sqrt((E - G) ** 2 + 4 * (a[0] * b[0] + a[1] * b[1]) ** 2), k = Math.sqrt((E + G + q) / Math.max(1e-12, E + G - q)); zidov += l * by / 2; if (k > 1.15) razteg += l * by / 2; } });
  check('the walls: the stone picture at one scale along the walls (stretched on two fifths of them before, up to 4 x)', sk.ploskve.merilo > 1000 && zidov > 30000 && razteg < zidov * 0.01, `${Math.round(zidov)} m2, ${Math.round(razteg)} m2 stretched over 1.15 x`);
  check('the crags and the karst\'s ribs on the steep slopes: none a spike', sk.osti.skal + sk.osti.reber > 100 && sk.osti.potem < 1.9, `${sk.osti.skal} crags, ${sk.osti.reber} ribs, highest ${sk.osti.prej.toFixed(1)} -> ${sk.osti.potem.toFixed(1)} m`);
  // the tufts, cushions and stones by the road are no ground for a wheel (js/vzmetenje.js); the see-through patches of bare soil lie on it and stay
  let sopi = 0, sopTla = 0, zaplat = 0; out.root.traverse(m => { if (!m.isMesh || m.name !== 'rob' || !m.userData.rob) return; if (m.material.transparent) { if (!m.userData.noVz) zaplat++; } else if (m.userData.noVz) sopi++; else sopTla++; });
  check('the roadside\'s tufts and stones are no ground: a wheel off the road does not climb them (noVz)', sopi > 10 && sopTla === 0 && zaplat > 0, `${sopi} meshes left out, ${sopTla} still ground, ${zaplat} of soil kept`);
  // the scrub of the slopes (the eighth round): no ground for a wheel, and no crown over the asphalt or the shoulder of any leg
  let grm = 0, jeTla = 0, blizu = 1e9; const M4 = new ctx.THREE.Matrix4(), hw = T.w; out.root.traverse(m => { if (m.name !== 'grmovje') return; if (!m.userData.noVz) jeTla++;
    for (let k = 0; k < m.count; k++) { m.getMatrixAt(k, M4); const e = M4.elements, x = e[12] + (m.position ? m.position.x : 0), z = e[14] + (m.position ? m.position.z : 0); grm++; let d = 1e9; for (let i = 0; i < T.px.length; i++) d = Math.min(d, Math.hypot(T.px[i] - x, T.pz[i] - z)); blizu = Math.min(blizu, d - hw - 0.55 * Math.hypot(e[0], e[2])); } });
  check('the scrub of the slopes: hundreds of bushes, none of them ground for a wheel (noVz), none with its crown over the road or its first half metre', grm > 500 && jeTla === 0 && blizu > 0.5, `${grm} bushes, ${jeTla} still ground, the nearest crown ${blizu.toFixed(1)} m off the asphalt`);
  // the verge by the retaining walls: no strip in the coping's stone colour
  check('the verge by a retaining wall is dry grass right up to the parapet (a bone-white strip before)', out.stats.trata > 500, `${out.stats.trata} corners`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
