// Llogara: an open road with four ways to drive it on one card, as Bâlea and Medeu (def.modes: the race, the time trial, the duel in the
// traffic and the run from the police). The road: the real line of the old SH8 over the Llogara Pass (Albania), at full scale and about 7.5 km,
// not the new tunnel: from the forest of the north side (~574 m) past the memorial of 1943, up six hairpins (def.curves, the game's numbering from the
// bottom) to the saddle of Qafa e Llogarasë (~1,028 m), across the top past the viewpoint and the monument (~1,031 m) and down the open south
// face above the Ionian Sea past the seventh hairpin to the paragliders' launch (~905 m). Its data as tools/proga/proga.py wrote it and the shared
// world of the passes (js/world-prelaz.js, with Llogara's own landmarks in js/world-llogara.js) reads it: the terrain's rows, the land cover's
// run-length code (8 classes: forest and maquis most of it), the satellite colours (one RGB 5-6-5 per terrain cell near the road), the far view's
// grid with the sea in it, the map's buildings (OpenStreetMap's only). The open road's traffic is its own mix (def.traffic): the holidaymakers'
// cars, many minibuses and coaches, motorbikes. A whole race (12 AI + the player on autopilot): every car finishes and pulls up in its own slot
// past the line; a whole duel in the traffic on autopilot: both reach the launch and the traffic keeps moving. The medal times of the time trial:
// the stock rally car on the autopilot.
//   node tests/llogara.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'llogara'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const altD = (d) => T.altAt(T.hy[T.idx(T.startS + d)]);

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, about 7.5 km; its name as the rules want it
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 9.5 m wide, named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 4.75 && def.name === 'Llogara, Albanija' && def.en.name === 'Llogara, Albania',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt.join(' -> ')} m, modes ${(def.modes || []).join(',')}`);
check('track: from the forest (~574 m) over the pass to the launch (~905 m), 7.4-7.6 km', Math.abs(def.alt[0] - 574) < 5 && Math.abs(def.alt[1] - 905) < 5 && T.raceLen > 7400 && T.raceLen <= 7600 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 0.5,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('llogara'));

// 2. the seven hairpins: in order along the road, each a real bend of the line the way its sign says (150 degrees and more over 120 m round it),
// each sign's altitude the road's own; the HUD's heights the road's own metres (def.alt: the finish to a tenth, so the climb between start and
// finish is not scaled: altAt); the pass, the top across it, the descent to the line
{
  const cv = def.curves || [], turn = cv.map(([d]) => { const a = T.idx(T.startS + d - 60), b = T.idx(T.startS + d + 60); let s = 0; for (let i = a; i < b; i++) s += wrap(T.hd[i + 1] - T.hd[i]); return s; });
  const alt = cv.map(([d]) => altD(d));
  const order = cv.every((c, k) => !k || c[0] > cv[k - 1][0] + 50), bends = turn.every((a, k) => Math.abs(a) > 2.55 && Math.sign(a) === cv[k][2]), own = cv.every((c, k) => Math.abs(c[1] - alt[k]) < 1.5);
  check('hairpins: 7 (six up the north side, one on the south face), in order, each a bend of 150 degrees and more the way its sign says, each sign\'s altitude the road\'s', cv.length === 7 && order && bends && own && cv.filter(c => c[0] < 4500).length === 6,
    `turns ${turn.map(a => Math.round(a * 57.3)).join(' ')}, altitudes ${alt.map(a => Math.round(a)).join(' ')}`);
  const nm = T.names.map(q => q.n), num = (q) => Number(q.n.replace(/^.* · /, '').replace(/ m$/, '').replace('.', ''));
  const signs = T.names.every(q => !/ · \d/.test(q.n) || Math.abs(num(q) - altD(q.d)) < 1.5);
  check('names: the HUD and the commentator know them (Serpentina 1-7, the bunkers, the pass, the viewpoint, the monument, the shrine, the launch at the finish), each height the road\'s, no person\'s or firm\'s name',
    T.names.filter(q => /^Serpentina \d+ · \d{3} m$/.test(q.n)).length === 7 && nm.some(q => /^Qafa e Llogarasë · 1\.02\d m$/.test(q)) && /^Vzletišče · 90\d m$/.test(nm[nm.length - 1]) && signs && T.names.filter(q => q.say).length >= 6,
    nm.join(' | '));
  // the grades: up to ~13 % on the north side, ~11 % down the south face; the pass ~1,028 m (its sign 1,027 m), the top ~1,032 m by the monument
  let gmax = 0, gmin = 0, top = -1e9, topD = 0; for (let i = T.startIdx; i < T.finishIdx; i++) { gmax = Math.max(gmax, T.grade[i]); gmin = Math.min(gmin, T.grade[i]); const a = T.altAt(T.hy[i]); if (a > top) { top = a; topD = i * T.ds - T.startS; } }
  check('grades: up to ~13 % up and ~11 % down; the pass ~1,028 m, the top ~1,032 m between the pass and the monument, ~127 m down to the line', gmax < 0.14 && gmin > -0.12 && Math.abs(altD(5255) - 1028) < 3 && Math.abs(top - 1032) < 3 && topD > 5255 && topD < 6035,
    `steepest ${(gmax * 100).toFixed(1)} % up, ${(gmin * 100).toFixed(1)} % down, the pass ${altD(5255).toFixed(1)} m, the top ${top.toFixed(1)} m at ${Math.round(topD)} m`);
}

// 3. the data for the shared world of the passes (tools/proga): the terrain rows, the land cover cell for cell (the forest, the maquis, the grass
// and the screes of the south face), one satellite colour per terrain cell near the road, the far view's grid with the sea, the map's buildings
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (forest and maquis most of it, grass and screes, no water or snow)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[1] + cnt[2] > cells * 0.6 && cnt[0] + cnt[7] > cells * 0.15 && !cnt[5] && !cnt[6],
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, forest ${cnt[1]}, shrubs ${cnt[2]}, built-up ${cnt[3]}, rock ${cnt[4]}, scree ${cnt[7]})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  const F = def.farDem, nf = F.nx * F.nz; let wet = 0; for (let k = 0, v = 0; k < F.lake.length; k++) { if (v) wet += F.lake[k]; v ^= 1; }
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node) with the Ionian Sea in it (its wet nodes, down to sea level)', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250 && F.lo === 0 && wet > 1000,
    `${F.nx}x${F.nz}, lowest ${F.lo} m, ${wet} nodes of sea`);
  check('data: the map\'s buildings (OpenStreetMap\'s own: tools/proga keeps no others) and its car parks by the road', (def.bld || []).length > 15 && (def.pulls || []).length >= 3,
    `${(def.bld || []).length} buildings, ${(def.pulls || []).length} car parks`);
}

// 3b. the coast below the pass (tools/llogara/obala.py, COAST in js/world-llogara.js; the world's llCoast builds it at the first update, so
// js/world-llogara.js is read here as text): its region inside the far view's grid, within ~6.5 km of the road's top; a 50 m grid (5 to a far
// cell); heights 3 bytes and colours 2 bytes a node, as many as the mask's cells have nodes; both the sea (at sea level) and the land above it
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'world-llogara.js'), 'utf8'), m = src.match(/const COAST = (\{.*?\});/);
  const CO = m ? JSON.parse(m[1]) : null, F = def.farDem;
  let ok = false, info = 'no COAST';
  if (CO) {
    let bits = ''; for (const ch of CO.mask) bits += parseInt(ch, 16).toString(2).padStart(4, '0');
    bits = bits.slice(bits.indexOf('1') + 1);
    const S = CO.sub, gi = CO.ni * S + 1, gj = CO.nj * S + 1, M = (j, i) => i >= 0 && j >= 0 && i < CO.ni && j < CO.nj && bits[j * CO.ni + i] === '1';
    let nv = 0, cells = 0, far = 0;
    let top = -1e9, tx = 0, tz = 0; for (let i = T.startIdx; i < T.finishIdx; i++) { const a = T.altAt(T.hy[i]); if (a > top) { top = a; tx = T.px[i]; tz = T.pz[i]; } }
    for (let j = 0; j < CO.nj; j++) for (let i = 0; i < CO.ni; i++) if (M(j, i)) { cells++; far = Math.max(far, Math.hypot(F.x0 + (CO.i0 + i + 0.5) * F.cell - tx, F.z0 + (CO.j0 + j + 0.5) * F.cell - tz)); }
    for (let y = 0; y < gj; y++) for (let x = 0; x < gi; x++) { const cj = Math.floor(y / S), ci = Math.floor(x / S), ej = y % S === 0, ei = x % S === 0;
      if (M(cj, ci) || (ej && M(cj - 1, ci)) || (ei && M(cj, ci - 1)) || (ej && ei && M(cj - 1, ci - 1))) nv++; }
    const hb = Buffer.from(CO.h, 'base64'), cb = Buffer.from(CO.c, 'base64');
    let sea = 0, hi = -1e9; for (let v = 0; v < nv && 3 * v + 1 < hb.length; v++) { const h = (hb[3 * v] * 256 + hb[3 * v + 1]) / 2 - 10; hi = Math.max(hi, h); if (h < 1) sea++; }
    ok = bits.length === CO.ni * CO.nj && CO.i0 + CO.ni <= F.nx && CO.j0 + CO.nj <= F.nz && S * 50 === F.cell && cells > 100 && far < 7000 &&
      hb.length === 3 * nv && cb.length === 2 * nv && sea > nv * 0.2 && nv - sea > nv * 0.2 && hi > 200 && hi < top;
    info = `${cells} far cells, ${nv} nodes (${sea} sea), up to ${Math.round(hi)} m, farthest ${(far / 1000).toFixed(1)} km from the top, h ${hb.length} B, c ${cb.length} B`;
  }
  check('coast: the shore below the pass on its own 50 m grid inside the far view, within ~6.5 km of the top, one height and one colour a node, sea and land', ok, info);
}

// 4. the open road's traffic: cars, minibuses and coaches both ways, a few motorbikes; vehicles on their own halves of the road
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const cars = tf.veh.filter(v => v.kind === 0), vans = tf.veh.filter(v => v.kind === 1), buses = tf.veh.filter(v => v.kind === 2);
  check('traffic: cars, many minibuses and coaches both ways', tf.veh.length > 8 && cars.length > 0 && vans.length + buses.length >= cars.length * 0.3 && buses.length >= 1 && tf.veh.some(v => v.dir > 0) && tf.veh.some(v => v.dir < 0),
    `${tf.veh.length} vehicles: ${cars.length} cars, ${vans.length} vans, ${buses.length} buses, ${tf.veh.filter(v => v.kind === 3).length} motorbikes, ${tf.veh.filter(v => v.kind === 4).length} cyclists`);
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

// 6. a whole race over the pass on autopilot: every car finishes, then pulls up in its own slot past the line and stays there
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
  check('race: all 13 cars reach the launch', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot, before the end of the road', slots.every(p => p.parked && p.v < 0.3 && p.s > 20 && p.s < T.len - T.finishS - 5),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach the launch, nobody on foot knocked down, the traffic keeps moving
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
  check('duel: both reach the launch through the traffic, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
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

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Killar and Isuna); what is drawn still holds a car: the guard rails, the houses, the steep banks (def.rock, tools/llogara-ovire.mjs, whose
// --check needs a browser: here every rail of js/data/ograje.js is looked up in def.rock)
{
  const orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, damage: 2 })), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side) => {   // off the road at 18 m/s for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * 0.35, 18); let out = -1e9, wall = 0, past = -1e9;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const reach = T.unf ? T.unf[0] : 0, name = (x) => `${x.m}${x.side > 0 ? 'R' : 'L'}`;
  const free = [[700, 1], [700, -1], [2550, -1], [2900, 1], [2900, -1], [5300, 1], [5300, -1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= reach && x.along > -5), free.map(x => `${name(x)} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`).join(', '));
  check('off the road for good only past the reach (11.5 m from its edge): standing 1 m nearer a car stays, 1 m further it is put back', reach === 11.5 && [700, 2900, 5300].every(m => stand(m, reach - 1) === 0 && stand(m, reach + 1) >= 1));
  const held = [[1550, 1], [4110, 1], [6100, 1], [4000, -1], [6600, -1]].map(([m, sd]) => go(m, sd));
  check('what is drawn holds a car: the guard rails on both sides', held.every(x => x.wall > 0 && x.past < 1 && !x.put), held.map(x => `${name(x)} ${x.past.toFixed(1)} m`).join(', '));
  let rails = 0, bare = 0;
  for (const k of [0, 1]) { const O = k ? T.ogr : T.ogl, B = k ? T.br : T.bl; for (let i = 3; i < T.N - 3; i++) if (O[i - 2] === 0 && O[i] === 0 && O[i + 2] === 0) { rails++; const a = T.rock ? T.rock[k][i] : 0; if (!(a > 0) || a > B[i] + 0.3) bare++; } }
  check('every guard rail drawn (js/data/ograje.js) is solid (def.rock)', rails > 2000 && !bare, `${Math.round(rails * T.ds)} m, ${bare} samples without`);
}

// 9. inside a hairpin, where the lines of its two legs meet in a wedge: a car that ends up there never stays there for good (K1830: the nearest leg
// flips under it, and one leg's line pulled a corner in while the other's pushed it out). Starts found by driving at the lines at random
{
  const GO = [['rally', 2109.462, 4267.203, 5.1038, 29.09, 0.016, 3590], ['rally', 2106.771, 4266.453, 5.2353, 37.99, -0.722, 3589], ['rally', 2103.556, 4266.25, 5.392, 43.32, 0.019, 3588],
    ['rally', 2106.624, 4266.553, 5.2069, 9.62, -0.005, 3589], ['muscle', 387.411, 1287.543, 2.1851, 45.49, 0.467, 1008], ['rally', 351.163, 954.709, -0.6406, 47.25, 0.906, 743]];
  const free = GO.map(([id, x, z, h, v, st, i]) => {   // 2.5 s flat out at the line, then the autopilot; where it stands, 12 s of backing out and driving off
    Math.random = seeded(1830);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === id), assist: 2, seed: 9, difficulty: 1, damage: 0, phys: 'cs' }), c = r.player;
    r.start(); r.state = 'racing'; r.time = 10;
    c.place(x, z, h); c.y = c.py = c.roadY = T.hy[i]; c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v; c.q = T.query(x, z, i, c.q); c.sPrev = c.q.s;
    let tb = -1, x0 = 0, z0 = 0, d = 0;
    for (let t = 0; t < 22 / DT; t++) {
      const s = t * DT; c.digitalSteer = false; c.inHand = 0;
      if (s < 2.5) { c.inSteer = st; c.inThr = 1; c.inBrk = 0; }
      else if (tb < 0) { C.aiControl(c, r, DT); if (c.stuckT > 3.5) { tb = t; x0 = c.x; z0 = c.z; } }
      else { const f = Math.floor((t - tb) * DT / 2); if (f >= 6) break; c.inSteer = [1, -1, 0, 0, -1, 1][f]; c.inThr = f % 2; c.inBrk = 1 - f % 2; }
      r.step(DT);
      if (c.offN > 0 || c.rescued > 0) { d = 99; break; }   // (put back on the road)
      if (tb >= 0) d = Math.max(d, Math.hypot(c.x - x0, c.z - z0));
    }
    return tb < 0 ? 99 : d;
  });
  check('inside a hairpin a car is never held for good between the lines of the two legs', free.every(d => d > 2.5), free.map(d => d === 99 ? 'free' : d.toFixed(1) + ' m').join(', '));
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
