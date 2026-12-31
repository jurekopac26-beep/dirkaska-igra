// Savusavu: an open road with four ways to drive it on one card, as Hải Vân (def.modes: the race, the time trial, the duel in the traffic and
// the run from the police). The road: the real line of the coast road east of Savusavu on Vanua Levu (Fiji), at full scale and about 2.5 km:
// from the plateau by the airfield (~5 m) north over a low wooded ridge (~82 m) and down through the town to the shore of the bay (~1 m; 3.3 km since 5. 12. 2026); no hairpins, left-hand
// traffic. Its data as tools/proga/proga.py wrote it and the shared world of the passes (js/world-prelaz.js) reads it: the terrain's rows, the
// land cover's run-length code (8 classes, forest and bush most of it), the satellite colours (one RGB 5-6-5 per terrain cell near the road),
// the far view's grid with the sea of the bay. The open road's traffic is its own mix (def.traffic): cars, minibuses, buses and lorries. A whole
// race into the town (12 AI + the player on autopilot): every car finishes and pulls up in its own slot past the line; a whole duel in the
// traffic on autopilot: both reach the town and the traffic keeps moving. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/savusavu.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'savusavu'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, about 3.3 km; left-hand traffic; its name as the rules want it
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 10 m wide, left-hand traffic, named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 5 && def.leftHand === true && def.name === 'Savusavu, Fidži' && def.en.name === 'Savusavu, Fiji',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: from ~5 m by the airfield over the ridge (~82 m) through the town to the shore of the bay (~1 m), 3.2-3.4 km', Math.abs(def.alt[0] - 5) < 5 && Math.abs(def.alt[1] - 1) < 3 && T.raceLen > 3200 && T.raceLen <= 3400 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1 && Math.abs(def.realKm - T.raceLen / 1000) < 0.1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('savusavu'));

// 2. the ridge: up and down (the top of the road where its sign says, at the sign's altitude), no hairpins; the HUD knows the plateau, the
// ridge, the bay, the town and the shore of the bay at the finish
{
  let top = -1e9, ts = 0, gmax = 0;
  for (let i = T.startIdx; i < T.finishIdx; i++) { gmax = Math.max(gmax, Math.abs(T.grade[i])); if (T.hy[i] > top) { top = T.hy[i]; ts = i * T.ds - T.startS; } }
  const sl = T.names.find(q => /^Sleme · \d{2} m$/.test(q.n));
  check('ridge: the road\'s top within 40 m of the ridge\'s sign, at its altitude; no hairpins; nowhere steeper than ~12.5 % up or down',
    !!sl && Math.abs(sl.d - ts) < 40 && Math.abs(+sl.n.match(/(\d+) m$/)[1] - T.altAt(top)) < 2 && !(def.curves || []).length && gmax < 0.125 && T.hFinish - T.hStart < 15 && top - T.hStart > 60,
    `top ${T.altAt(top).toFixed(1)} m at ${Math.round(ts)} m, steepest ${(gmax * 100).toFixed(1)} %`);
  check('names: the HUD and the commentator know the plateau and its settlement, the ridge, the bay, the forest bends, the town and its corner, the ponds, the stream and the shore of the bay at the finish',
    T.names.length === 15 && T.names[0].n === 'Planota pri letališču' && T.names.some(q => q.n === 'Nad zalivom Savusavu' && q.say) && T.names.some(q => q.n === 'Mangrove pri otoku Nawi' && q.say) && T.names[9].n === 'Savusavu' && T.names[14].n === 'Obala zaliva' && T.names[14].d > T.raceLen - 100 && T.names.every((q, k) => !k || q.d > T.names[k - 1].d),
    T.names.map(q => q.n).join(' | '));
  // the weather and the sound by the place: rain on about half the days (~2,350 mm a year, rain in every month); the sounds of the road
  // (js/sfx-okolje.js) at Savusavu's latitude and above the sea, the town's span round OSM's place node (no bells: no church in the OSM cache)
  const fs = require('fs'), ok = fs.readFileSync(require('path').join(__dirname, '..', 'js', 'sfx-okolje.js'), 'utf8');
  check('weather and sound: rainP 0.5; the sounds at -16.8 deg, above the sea; the town 2,300-2,650 m round the place node, under the bells\' 0.75',
    def.rainP === 0.5 && /savusavu: \[-16\.8, 0\]/.test(ok) && /savusavu: \[\[2300, 2650, 0\.7\]\]/.test(ok), `rainP ${def.rainP}`);
}

// 3. the data for the shared world of the passes (tools/proga): the terrain rows, the land cover cell for cell (forest and bush most of it),
// one satellite colour per terrain cell near the road, the far view's grid with the sea of the bay (wet nodes)
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (forest and bush most)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[1] + cnt[2] > cells / 2,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: ${cnt.join(' ')})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  const F = def.farDem, nf = F.nx * F.nz, wet = F.lake.reduce((s, v, k) => s + (k % 2 ? v : 0), 0);
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node, the sea as wet runs, a good part of it)', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250 && wet > nf / 5,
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

// 9. the side roads from OpenStreetMap (def.stranske, World.cesta.stranske, docs/realizem/paket-e.md) only for the look: the track's model the
// same without them; each at most ~65 m into the land; where OpenStreetMap says surface=unpaved the light gravel (class 0), paved else.
// The first two (50 and 133 m left) join within the start's 150 m, where the exporter allows no junction: the user's exception for this track
// alone, 24. 12. 2026 (docs/proge/savusavu.md, tools/cesta/izvoz.py)
{
  const S = def.stranske || [], T0 = new C.Track(Object.assign({}, def, { stranske: undefined })), same = ['px', 'pz', 'hy', 'bl', 'br'].every(k => T0[k].length === T[k].length && T0[k].every((v, i) => v === T[k][i]));
  const len = S.map(r => { let l = 0; for (let k = 2; k + 1 < r[6].length; k += 2) l += Math.hypot(r[6][k] - r[6][k - 2], r[6][k + 1] - r[6][k - 1]); return l; });
  // (no strip through a house of def.bld: the strip's centre line sampled, the distance to the footprint more than half its width)
  let gap = 1e9;
  for (const r of S) for (let k = 0, p = r[6]; k + 3 < p.length; k += 2) for (let i = 0, m = Math.ceil(Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]) * 2); i <= m; i++) {
    const x = p[k] + (p[k + 2] - p[k]) * i / m, z = p[k + 1] + (p[k + 3] - p[k + 1]) * i / m;
    for (const [bx, bz, L, W, a] of def.bld) { const c = Math.cos(a), s = Math.sin(a), u = (x - bx) * c + (z - bz) * s, v = (z - bz) * c - (x - bx) * s;
      gap = Math.min(gap, Math.hypot(Math.max(0, Math.abs(u) - L / 2), Math.max(0, Math.abs(v) - W / 2)) - r[3] / 2); } }
  check('road: the fifteen side roads from OpenStreetMap only for the look: the model the same without them, 5-70 m long, nine of them unpaved, two within 150 m of the start, none through a house',
    S.length === 15 && same && len.every(l => l > 5 && l < 70) && S.filter(r => r[2] === 0).length === 9 && S.filter(r => r[0] < 150).length === 2 && gap > 0, `${S.length} roads, ${len.map(l => l.toFixed(0)).join(', ')} m, a house at ${gap.toFixed(1)} m`);
}

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on Killar and
// Isuna); what is drawn still holds a car: the guard rails and the houses (def.rock, tools/savusavu-ovire.mjs; the houses against the drawn world:
// tests/browser/savusavu-ovire.test.mjs)
{
  const orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, damage: 2 })), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const rockAt = (q, side) => T.rock ? T.rock[side > 0 ? 1 : 0][q.i] : 0;
  const go = ([m, side], turn = 0.35, v = 18) => {   // off the road at v m/s for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * turn, v); let out = -1e9, wall = 0, past = -1e9;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0;
      if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); const a = rockAt(P.q, side); if (a) past = Math.max(past, side * P.q.d - a); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const free = [[300, 1], [450, -1], [660, 1], [1100, -1], [1500, 1], [1950, -1], [1880, 1], [2900, 1], [3000, -1]].map(x => go(x));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [300, 1600].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[1180, 1], [1240, 1], [660, -1], [2650, 1]].map(x => go(x));
  check('what is drawn holds a car: the guard rail on the right, the houses on the left and right', held.every(x => x.wall > 0 && x.past < 1), held.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.past.toFixed(1)} m${x.wall ? '' : ' NO WALL'}`).join(', '));
  // a fast car is up to 22 m from the asphalt before it is put back (10 m, then 0.3 s): the houses farther out hold it too
  const fast = [[388, 1], [836, -1], [860, -1], [2356, 1], [3340, 1]].map(([m, side]) => go([m, side], 0.6, 45));
  check('a car off the road at 45 m/s is held by the houses 12 to 22 m out as well, not driven through them', fast.every(x => x.wall > 0 && x.past < 1.5), fast.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.past.toFixed(1)} m${x.wall ? '' : ' NO WALL'}`).join(', '));
  // and nothing on the open grass before and after a house: the line opens 2 in 1 there and ends at the house's back wall (K1743)
  const grass = [[619, -1, 0.35, 18], [224, -1, 0.35, 18], [635, -1, 0.6, 45], [2511, -1, 0.6, 45], [306, -1, 1, 30]].map(([m, side, turn, v]) => go([m, side], turn, v));
  check('no invisible wall on the open grass beside a house', grass.every(x => !x.wall && x.put === 1 && x.on), grass.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`).join(', '));
  // (a third number would make def.rock a thin rail, a car's middle past it pushed on outwards: right for Isuna's rails, here into the house)
  check('def.unfenced has no third number: a house pushes a car back out to the road, never on into it', T.unf.length === 2, JSON.stringify(T.unf));
  let gone = 0, rails = 0; for (const [k, og, b] of [[0, T.ogl, T.bl], [1, T.ogr, T.br]]) for (let i = 1; i < T.N - 1; i++) if (og && og[i - 1] === 0 && og[i] === 0 && og[i + 1] === 0) { rails++; const a = T.rock[k][i]; if (!(a > 0 && a < b[i] + 0.3)) gone++; }
  check('def.rock: every drawn guard rail is a wall', rails > 100 && gone === 0, `${rails} samples, ${gone} without`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
