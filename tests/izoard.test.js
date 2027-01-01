// Izoard: an open road with four ways to drive it on one card, as Bâlea (def.modes: the race, the time trial, the duel in the traffic and the
// run from the police). The road: the real line of the north side of the road over the Col d'Izoard (D902, the Hautes-Alpes, France), at full
// scale and about 5 km: from ~1969 m up eighteen hairpins (def.curves, the game's numbering from the bottom) through the larch and pine forest
// and over the pasture to the col (2360 m), the hairpins flatter than the legs between them. Its data as tools/proga/proga.py wrote it and the
// shared world of the passes (js/world-prelaz.js) reads it: the terrain's rows, the land cover's run-length code (8 classes: forest most of it,
// pasture, shrubs, scree), the satellite colours (one RGB 5-6-5 per terrain cell near the road), the power line along the road and its poles,
// the col's obelisk, the far view's grid. The open road's traffic is its own mix (def.traffic): a summer road over a famous col, cyclists all
// the way up. A whole race up to the col (12 AI + the player on autopilot): every car finishes and pulls up in its own slot past the line, before
// the end of the road; a whole duel in the traffic on autopilot: both reach the col and the traffic keeps moving. The medal times of the time
// trial: the stock rally car on the autopilot.
//   node tests/izoard.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'izoard'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

// 1. the track: an open road, four ways to drive it, its checkpoints and climb; at full scale, about 5 km (no more: the rule for the new tracks);
// its name as the rules want it
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 10 m wide, named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 5 && def.name === 'Izoard, Francija' && def.en.name === 'Izoard, France',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, climb ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: from ~1969 m up to the col (2360 m), 4.8-5.0 km', Math.abs(def.alt[0] - 1969) < 3 && def.alt[1] === 2360 && T.raceLen > 4800 && T.raceLen <= 5000 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1 && Math.abs(def.realKm - T.raceLen / 1000) < 0.1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('izoard'));

// 2. the eighteen hairpins: in order up the road, each a real bend of the line the way its sign says (~150 degrees and more over its own length),
// each sign's altitude the road's own; the HUD knows them, the two ravines and the col at the finish
{
  const cv = def.curves || [], st = Math.round(10 / T.ds), turn = cv.map(([d, , dir]) => {   // (each bend over its own length: out from the apex while the road keeps turning its way, 2 degrees and more every 10 m)
    const i0 = T.idx(T.startS + d), sg = (i, j) => wrap(T.hd[j] - T.hd[i]) * dir; let a = i0, b = i0, s = 0;
    while (a - st > 0 && sg(a - st, a) > 0.035) a -= st; while (b + st < T.N - 1 && sg(b, b + st) > 0.035) b += st;
    for (let i = a; i < b; i++) s += wrap(T.hd[i + 1] - T.hd[i]); return s; });
  const alt = cv.map(([d]) => T.altAt(T.hy[T.idx(T.startS + d)]));
  const order = cv.every((c, k) => !k || c[0] > cv[k - 1][0] + 50), bends = turn.every((a, k) => Math.abs(a) > 2.53 && Math.sign(a) === cv[k][2]), own = cv.every((c, k) => Math.abs(c[1] - alt[k]) < 3);
  check('hairpins: 18, in order up the road, each a bend of ~150 degrees and more the way its sign says, each sign\'s altitude the road\'s', cv.length === 18 && order && bends && own,
    `turns ${turn.map(a => Math.round(a * 57.3)).join(' ')}, altitudes ${alt.map(a => Math.round(a)).join(' ')}`);
  check('hairpins: the HUD and the commentator know them (Serpentina 1 .. 18, the two ravines, the col at the finish)',
    T.names.filter(q => /^Serpentina \d+ · \d\.\d{3} m$/.test(q.n)).length === 18 && T.names.some(q => q.n === "Ravin d'Izoard" && q.say) && T.names.some(q => q.n === "Ravin du Col d'Izoard" && q.say) && T.names[T.names.length - 1].n === "Col d'Izoard · 2.360 m",
    T.names.map(q => q.n).join(' | '));
  // the climb is on the legs: the grade through the hairpins' apexes (+-12 m) lower than on the legs between them; nowhere steeper than ~12 %
  let gin = 0, nin = 0, gout = 0, nout = 0, gmax = 0;
  const near = (s) => cv.some(([d]) => Math.abs(s - T.startS - d) < 12), far = (s) => cv.every(([d]) => Math.abs(s - T.startS - d) > 45);
  for (let i = T.startIdx; i < T.finishIdx; i++) { const s = i * T.ds, g = T.grade[i]; gmax = Math.max(gmax, g); if (near(s)) { gin += g; nin++; } else if (far(s)) { gout += g; nout++; } }
  check('grades: the hairpins flatter than the legs, the road climbing all the way, nowhere steeper than ~12 %', gin / nin < 0.8 * gout / nout && gmax < 0.125 && T.hFinish > T.hStart + 370,
    `through the hairpins ${(gin / nin * 100).toFixed(1)} %, on the legs ${(gout / nout * 100).toFixed(1)} %, steepest ${(gmax * 100).toFixed(1)} %, climb ${Math.round(T.hFinish - T.hStart)} m`);
}

// no invisible fence (the user's decision of 31. 12. 2026, K1726, as on Isuna): def.unfenced, a car too far off the road is put back on it
// (Race._offRoad); what is drawn still holds a car: the guard rails, the crowd fences, the houses, the steep ground (def.rock, tools/izoard-ovire.mjs)
{
  const orig = Math.random, R0 = T.rock;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, damage: 2 })), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side) => {   // off the road at 14 m/s, steeply, for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * 1.2, 14); let out = -1e9, wall = 0, past = -1e9;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, side, off) => { const { r, P } = race(T.startS + m, side * (T.w + off), 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  // where nothing is drawn: the middles of the open stretches 60 m long and longer (not inside a hairpin: there a car comes out on its other leg)
  const places = []; for (const side of [-1, 1]) { const A = R0[side > 0 ? 1 : 0]; let a = -1; for (let i = T.startIdx + 20; i <= T.finishIdx - 30; i++) { const o = !A[i] && i < T.finishIdx - 30; if (o && a < 0) a = i; if (!o && a >= 0) { const c = (a + i) >> 1; if ((i - a) * T.ds >= 60 && Math.abs(wrap(T.hd[c + 15] - T.hd[c - 15])) < 0.8) places.push([Math.round(c * T.ds - T.startS - 15), side]); a = -1; } } }
  const free = places.map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.length >= 10 && free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 13 && x.along > -5), free.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}${x.put !== 1 || !x.on || x.dmg ? ' ??' : ''}`).join(', '));
  check('off the road for good only past 13 m from its edge: standing 12 m from it a car stays, 14 m from it it is put back', places.slice(0, 4).every(([m, sd]) => stand(m, sd, 12) === 0 && stand(m, sd, 14) >= 1));
  // the rails: every drawn one is in def.rock on the barrier's line, and each reached before the car is put back
  let miss = 0, rails = 0, far = 0; [T.ogl, T.ogr].forEach((K, k) => { const B = k ? T.br : T.bl; for (let i = 2; i < T.N - 2; i++) if (K[i - 1] === 0 && K[i] === 0 && K[i + 1] === 0) { rails++; far = Math.max(far, B[i] - T.w); if (!(R0[k][i] > 0 && R0[k][i] <= B[i] + 0.3)) miss++; } });
  check('every drawn guard rail holds (def.rock on its line), all of them nearer than the 13 m', rails > 2000 && !miss && far < def.unfenced[0], `${rails} samples, ${miss} missing, the farthest ${far.toFixed(1)} m from the road's edge`);
  const held = []; [T.ogl, T.ogr].forEach((K, k) => { let a = -1; for (let i = T.startIdx + 20; i < T.finishIdx - 30; i++) { if (K[i] === 0 && a < 0) a = i; if (K[i] !== 0 && a >= 0) { if ((i - a) * T.ds >= 80) held.push(go(Math.round((a + i) / 2 * T.ds - T.startS - 15), k ? 1 : -1)); a = -1; } } });
  check('what is drawn holds a car: the guard rails', held.length >= 8 && held.every(x => x.wall > 0 && x.past < 1 && !x.put), held.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.past.toFixed(1)} m${x.wall && !x.put ? '' : ' ??'}`).join(', '));
  const crowd = [[10, 1], [10, -1]].map(([m, sd]) => go(m, sd));
  check('the steel crowd fences at the start hold a car, on both sides', crowd.every(x => x.wall > 0 && !x.put), crowd.map(x => x.past.toFixed(1)).join(', '));
  check('the edge of the drop before the start line holds a car (no fall, no car in the air)', [-80, -50].every(m => { const x = go(m, -1); return x.wall > 0 && !x.put && x.past < 1; }));
}

// 3. the data for the shared world of the passes (tools/proga): the terrain rows, the land cover cell for cell (forest the most of it, pasture,
// shrubs, scree; no lake), one satellite colour per terrain cell near the road, the power line and its poles along the road, the col's obelisk,
// the far view's grid
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (forest the most, pasture, shrubs, scree, no water)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[1] > cells * 0.35 && cnt[1] === Math.max(...cnt) && cnt[0] > cells * 0.15 && cnt[2] > 500 && cnt[7] > cells * 0.15 && cnt[5] === 0,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, forest ${cnt[1]}, shrubs ${cnt[2]}, rock ${cnt[4]}, water ${cnt[5]}, scree ${cnt[7]})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  const line = (def.power || [])[0], poles = (def.poles || []).length / 3, near = (x, z) => { let b = 1e9; for (let i = 0; i < T.N; i += 2) b = Math.min(b, Math.hypot(T.px[i] - x, T.pz[i] - z)); return b; };
  const pts = []; if (line) for (let k = 0; k < line.p.length; k += 2) pts.push(near(line.p[k], line.p[k + 1]));
  check('data: the power line up the road (OpenStreetMap: its line, a pole at each point; 18 and more of them within 120 m of the road, from the start up to the refuge), no lakes, no cable car',
    def.power.length === 1 && pts.length >= 20 && poles >= 20 && pts.filter(d => d < 120).length >= 18 && pts[0] < 60 && !(def.lakes || []).length && !(def.cables || []).length,
    `${pts.length} points, ${poles} poles, ${pts.filter(d => d < 120).length} within 120 m of the road, the top end ${pts[0] ? pts[0].toFixed(0) : '-'} m from it`);
  const ob = def.obelisk, dOb = ob ? near(ob[0], ob[1]) : 1e9, fOb = ob ? Math.hypot(ob[0] - def.finish[0], ob[1] - def.finish[1]) : 1e9;
  check('data: the col\'s obelisk beside the road at the finish (off the road, within 40 m of the line)', ob && dOb > 12 && fOb < 40, ob ? `${dOb.toFixed(1)} m from the road, ${fOb.toFixed(1)} m from the finish` : 'none');
  const F = def.farDem, nf = F.nx * F.nz, wet = F.lake.reduce((s, v, k) => s + (k % 2 ? v : 0), 0);
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node, the lakes as runs)', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250,
    `${F.nx}x${F.nz}, lowest ${F.lo} m, ${wet} wet nodes`);
}

// 4. the open road's traffic: cars and motorbikes, cyclists all the way up, hardly any trucks; vehicles on their own halves of the road both ways
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const trucks = tf.veh.filter(v => v.p === 5), bikes = tf.veh.filter(v => v.kind === 3), cars = tf.veh.filter(v => v.kind === 0);
  check('traffic: cars, campers, motorbikes and many cyclists both ways, hardly any trucks', tf.veh.length > 8 && bikes.length >= 2 && cars.length > trucks.length * 3 && tf.veh.filter(v => v.kind === 4).length >= 6 && tf.veh.some(v => v.dir > 0) && tf.veh.some(v => v.dir < 0),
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

// 6. a whole race up to the col on autopilot: every car finishes, then pulls up in its own slot past the line (before the end of the road) and stays there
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
  check('race: all 13 cars reach the col', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot, before the end of the road', slots.every(p => p.parked && p.v < 0.3 && p.s > 20 && p.s < T.len - T.finishS - 5),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach the col, nobody on foot knocked down, the traffic keeps moving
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
  check('duel: both reach the col through the traffic, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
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

// 8b. the walls between the legs: at most 4 m, a bank below (the user's choice of 23. 12. 2026), told by the look (js/world-prelaz.js, text only)
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js/world-prelaz.js'), 'utf8'), a = src.indexOf('\n    izoard: {'), look = src.slice(a, src.indexOf('\n    },', a));
  check('walls: between the legs at most 4 m, with no tolerance (bkCap 4, bkTol 0), a bank below', a > 0 && /bkCap: 4, bkTol: 0,/.test(look), `${look.length} characters of the look`);
}

// 9. the dodelava (#1248): the flyover before the lights (def.fly: six stops up the road in order, each hairpin's caption at its own hairpin, the
// ravine's at its sign), the tree line over the larches (def.flyTL: ~2250 m, where the marmots' whistles start too: js/sfx-izoard.js), the chamois
// on the open slopes (def.zivali), the scree by the road under the col and the needles of the Casse Déserte (js/world-izoard.js: its data read as text,
// the meshes themselves the browser's: tests/golden/proge/izoard.json)
{
  const fs = require('fs'), path = require('path'), rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const fly = def.fly || [], at = (s) => (s < 0 ? T.finishS - T.startS : s), hp = (c) => { const m = /^Serpentina (\d+)$/.exec(c); return m ? def.curves[+m[1] - 1] : null; };
  const ravin = T.names.find(q => q.n === "Ravin du Col d'Izoard");
  check('flyover: six stops from the start to the finish in order, each hairpin\'s caption at its hairpin, the ravine\'s at its sign',
    fly.length === 6 && fly[0][0] === 0 && fly[0][1] === 'START' && fly[5][0] === -1 && fly[5][1] === 'CILJ' && fly.every((f, k) => !k || at(f[0]) > at(fly[k - 1][0]) + 100)
      && fly.every(([s, c]) => !/^Serpentina/.test(c) || (hp(c) && Math.abs(hp(c)[0] - s) < 30)) && fly.some(([s, c]) => c === ravin.n && Math.abs(ravin.d - s) < 30),
    fly.map(([s, c]) => `${c}@${Math.round(at(s))}`).join(' '));
  const sfx = rd('js/sfx-izoard.js'), rise = +(/const RISE = (\d+)/.exec(sfx) || [])[1], tl = T.altAt(T.hy[T.idx(T.startS)] + def.flyTL);
  check('flyover: the tree line ~2250 m over the sea (the larches\' top), the marmots whistling from about there up', Math.abs(tl - 2250) < 15 && Math.abs(rise - def.flyTL) < 10,
    `tree line ${Math.round(tl)} m (flyTL ${def.flyTL} m over the start), whistles from ${rise} m over the start`);
  check('animals: chamois on the open slopes, a hiking signpost by the road (the GR 5)', def.zivali && def.zivali.a.join() === 'chamois' && def.zivali.t.join() === 'signPost', JSON.stringify(def.zivali));
  const w = rd('js/world-izoard.js'), arr = (n) => JSON.parse((new RegExp('^  const ' + n + ' = (\\[.*\\]);', 'm').exec(w) || [, '[]'])[1]);
  const SC = arr('SCREE'), NE = arr('NEEDLES'), q = SC.map(([x, z]) => T.query(x, z, 0, {}));
  check('scree: 8 m cells by the road under the col (from ~3.6 km to the top, their middles within 75 m of the road), how bare 1-3; needles of cargneule 5-20 m tall',
    SC.length > 300 && SC.every(c => c[2] >= 1 && c[2] <= 3) && q.every(o => Math.abs(o.d) < 75 && o.s - T.startS > 3500) && NE.length >= 40 && NE.every(n => n.length === 4 && n[2] >= 5 && n[2] <= 20)
      && /js\/world-izoard\.js/.test(rd('index.html')) && /js\/sfx-izoard\.js/.test(rd('index.html')),
    `${SC.length} cells from ${Math.round(Math.min(...q.map(o => o.s - T.startS)))} m, farthest ${Math.max(...q.map(o => Math.abs(o.d))).toFixed(0)} m; ${NE.length} needles`);
  // the markings as OpenStreetMap has them (docs/proge/izoard.md, »Talne črte in poti na prelazu«); the furniture drawn by one file only
  const pl = rd('js/world-prelaz.js'), look = pl.slice(pl.indexOf('\n    izoard: {'), pl.indexOf('\n    izoard: {') + 4000), cyc = [...(/cycle: \[(\[.*?\])\],/.exec(look) || ['', ''])[1].matchAll(/\[(-?\d+), (\d+), (-?1),/g)].map(m => m.slice(1, 4).join(' ')).join(', '), nc = /noCentre: (\d+)/.exec(look);
  const r12 = rd('js/world-realizem12.js'), iz = r12.slice(r12.indexOf('\n    izoard: {'), r12.indexOf('\n  };', r12.indexOf('\n    izoard: {')));
  check('markings: the shared builder\'s centre line only at the col, the cycle lane\'s line as OpenStreetMap has it (right, left between the two bridges, right on the second one); the roadside furniture not drawn twice',
    nc && +nc[1] === 4879 && cyc === '-160 2365 1, 2365 3527 -1, 3527 3545 1' && +nc[1] < T.finishS - T.startS && /walls: \[/.test(iz) && !/\bpts:/.test(iz), `centre line from ${nc && nc[1]} m, cycle lane ${cyc}`);
  // the centre line on the whole asphalt (the user's choice, 30. 12. 2026; docs/proge/izoard.md, »Sredinska črta po vsej progi«): js/world-izoard.js's own block run on the
  // shared data: on the axis, without a gap or an overlap from before the start to past the finish, 3 m dashes and 10 m gaps, solid through every hairpin
  const src = rd('js/world-izoard.js'), i0 = src.indexOf('  LK.noCentre = [['), i1 = src.indexOf('LK.cycle = LK.cycle.concat(C); }', i0), CL = { solidNear: +/solidNear: (\d+)/.exec(look)[1], dash: JSON.parse(/dash: (\[[^\]]*\])/.exec(look)[1]), cycle: [] };
  if (i0 > 0 && i1 > 0) new Function('Core', 'LK', src.slice(i0, i1 + 32))(C, CL);
  const cl = CL.cycle, clAt = (d) => cl.find(c => d >= c[0] && d < c[1]);
  check('markings: the centre line on the whole road, on the axis, once, 0.20 m wide: 3 m dashes and 10 m gaps, solid at the start, the finish and through every hairpin',
    cl.length > 10 && CL.noCentre[0][0] < -T.startS && CL.noCentre[0][1] > T.len && cl.every(c => c[2] * (T.w - 0.45 - c[3]) === 0 && c[4] === 0.2 && (c[6] === 0 || (c[5] === 3 && c[6] === 10)))
      && cl[0][0] <= -T.startS && cl[cl.length - 1][1] >= T.len - T.startS && cl.every((c, k) => c[1] > c[0] && (!k || c[0] === cl[k - 1][1]))
      && [0, T.finishS - T.startS].every(d => clAt(d)[6] === 0) && def.curves.every(([d]) => [-CL.solidNear, 0, CL.solidNear - 1].every(o => clAt(d + o)[6] === 0)),
    `${cl.length} pieces, ${cl.filter(c => c[6]).length} dashed`);
  // the roadside (docs/proge/izoard.md, »Rob ceste«): only drawn, after all the extras, and the shared edge files' hooks put back for the next world
  const rob = rd('js/world-izoard-obcestje.js');
  check('roadside: gravel, grass and channel lie on the drawn verge (its own see-through meshes, no depth written), the shared hooks set only while the extras run, no even strip',
    /depthWrite: false, polygonOffset: true/.test(rob) && /finally \{ back\(\); if \(B && dec\) \{ B\.mehka = old\[0\]; B\.snop = old\[1\]; \}/.test(rob) && /LK\.shoulderAt = \(\) => 0;/.test(rob) && !/T\.(hy|px|pz|w)(\[[^\]]*\])? [-+*]?= /.test(rob));
  check('roadside, round 3: the banks run out into the ground, the verge lit as the ground it lies on, wet gravel in the rain',
    /LK\.bkEnd = 1;/.test(rob) && /LK\.vergeN = 1;/.test(rob) && /mat\.userData\.wet = true;/.test(rob));
  // the place itself (docs/proge/izoard.md, »Kamnita pokrajina«): the ground's colour run as the world runs it, on the data of js/world-izoard.js
  const LK = { cycle: [], solidNear: 40, dash: [3, 10], far: { hi: [0.6, 0.58, 0.54] } }, ctx = { Core: C, World: { ext: { izoard: () => 0 }, api: new Proxy({ PL_LOOK: { izoard: LK }, VR: { n2: () => 0.5, n3: () => 0.5, c3: () => 0.5 } }, { get: (o, k) => (k in o ? o[k] : () => 0) }) }, THREE: {}, document: {}, Math, Float32Array };
  let gErr = ''; try { require('vm').runInNewContext(w, ctx); } catch (e) { gErr = String(e).slice(0, 120); }
  const tint = (x, z, A) => { const C = [0.37, 0.49, 0.22]; LK.gcol(x, z, A, C, 20); return C; }, gr = (c) => (c[1] - Math.max(c[0], c[2])) / c[1];
  if (!gErr && LK.gcol) {
    const low = tint(0, 0, 2000), high = tint(0, 0, 2330), full = SC.filter((c) => c[2] === 3).map(([x, z]) => tint(x, z, 2330));
    check('stony ground: the forest\'s green left as it is below 2160 m, the dry grass above the tree line, the scree without any green',
      low.join() === '0.37,0.49,0.22' && gr(high) < 0.06 && full.length > 20 && full.every((c) => gr(c) < 0.03), `low ${low.map((v) => v.toFixed(2))}, high ${high.map((v) => v.toFixed(2))}, ${full.length} bare cells, greenest ${Math.max(...full.map(gr)).toFixed(3)}`);
  } else check('stony ground: js/world-izoard.js runs and sets the ground\'s colour', false, gErr || 'no LK.gcol');
  check('stony ground: see-through sheets of scree, without depth, darker in the rain',
    /name = 'melisce'/.test(w) && /depthWrite: false/.test(w) && /userData\.wet = /.test(w) && !/T\.(hy|px|pz|w)(\[[^\]]*\])? [-+*]?= /.test(w));
  // round 5 (docs/proge/izoard.md, »Materiali od blizu«): bedded limestone in place of the shared smooth ribs and blocks, the shared drawing put back afterwards
  check('materials close up: the rock\'s picture drawn in code, wet in the rain, one mesh of bedded blocks and ledges, own dwarf pine, juniper and stone pine; the ribs taken over only while the extras run',
    /function rockTex/.test(w) && /createElement\('canvas'\)/.test(w) && /name = 'skale'/.test(w) && /LK\.noCrag = /.test(w) && /LK\.treeGeo = /.test(w) && /const back = ribs\(o\)/.test(rob) && /LK\.izSkale = null/.test(rob) && !/TextureLoader/.test(w));
  // round 7 (docs/proge/izoard.md, »Tla od blizu«): the picture goes over this build's own two ground materials only; the phones' tier swaps look-ups instead of adding them
  check('ground close up: its own turf and gravel picture on the verge and the terrain (own shader keys, freed with the world, the shared shader otherwise kept), cheaper on the phones\' tier, no geometry',
    /customProgramCacheKey\(\) === 'pkGround2'\) \{ ground\(tm, U, 'pkGround2-izoard', true, LO\)/.test(w) && /ground\(g, U, 'izVerge', false, LO\)/.test(w) && /if \(prev\) prev\.call\(m, sh, r\);/.test(w)
      && /out\.ownTex\.push\(U\.uIzT\.value, U\.uIzQ\.value\)/.test(w) && /lo \? key \+ '-lo' : key/.test(w));
  check('ground close up: under the snow in winter (the season the world is painted in now), summer and rain as they were',
    /uIzZ: \{ get value\(\) \{ return out\.seasonKey === 'winter' \? 1 : 0; \} \}/.test(w) && /izC = mix\( izC, diffuseColor\.rgb \* \([^;]*\), uIzZ \);/.test(w));
  check('roadside, round 4: a channel shorter than 16 m is not drawn', /l < 16 \? 0 : /.test(rob) && /A: D\.map\(\(\) => run\[q\]\)/.test(rob));
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
