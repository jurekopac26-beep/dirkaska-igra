// Šipka: an open road over the Shipka Pass in the central Balkan range (Bulgaria) with four ways to drive it on one card, as Kanaba (def.modes:
// the race, the time trial, the duel in the traffic and the run from the police). The road: the real line at full scale and about 4.8 km, from
// ~1063 m on the north side of the road over the pass (I-5) through the beech forest and a short dip to the saddle (~1191 m), and on the old
// narrow road up the ridge to just below the summit of Šipka (~1307 m); four hairpins (one in the forest, three on the ridge). They drive on the right. No car
// falls over the edge (falling is Killar's alone). Its data as tools/proga/proga.py wrote it and the shared world of the passes
// (js/world-prelaz.js, Šipka's own trees and the stone tower: js/world-sipka.js) reads it: the terrain's rows, the land cover's run-length
// code, the satellite colours, the far view's grid; no lake, no cable car. The open road's traffic: its own mix (def.traffic), cars most. A
// whole race (12 AI + the player on autopilot): every car finishes and pulls up in its own slot past the line; a whole duel in the traffic
// on autopilot. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/sipka.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'sipka'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, about 4.8 km; driven on the right; its name as the rules want it
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic, police), 4 checkpoints, the road 8 m wide, on the right, named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic,police' && T.cpS.length === 4 && T.w === 4.0 && !def.leftHand && def.name === 'Šipka, Bolgarija' && def.en.name === 'Shipka, Bulgaria',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: from ~1063 m over the pass up to ~1307 m below the summit, 4.7-4.9 km', Math.abs(def.alt[0] - 1063) < 3 && Math.abs(def.alt[1] - 1307) < 3 && T.raceLen > 4700 && T.raceLen <= 4900 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('sipka'));
check('track: no drop to fall into (falling over the edge is Killar\'s alone)', !def.dropAt && !T.def.dropAt);

// 2. the named places: each sign's altitude the road's own; the four hairpins real turns of 140 degrees and more (within 60 m); the HUD knows the
// hairpins, the forest and the pass, in order up the road; the old road climbs on from the pass to the line
{
  const alt = (d) => T.altAt(T.hy[T.idx(T.startS + d)]);
  const signs = T.names.map(q => { const m = q.n.match(/ · (\d+) m$/); return { n: q.n, d: q.d, h: m ? +m[1] : NaN, road: alt(q.d) }; });
  check('places: every sign\'s altitude the road\'s (within 3 m)', signs.every(s => Math.abs(s.h - s.road) < 3 && T.names.every(q => q.say)),
    signs.map(s => `${s.h}/${s.road.toFixed(0)}`).join(' '));
  const turns = T.names.filter(q => /^Serpentina|^Pod vrhom/.test(q.n)).map(q => { let t = 0; const a = T.idx(T.startS + q.d - 60), b = T.idx(T.startS + q.d + 60); for (let i = a; i < b; i++) t += wrap(T.hd[i + 1] - T.hd[i]); return t; });
  check('places: the four hairpins real turns of 140 degrees and more (within 60 m), the ridge\'s turning back and forth', turns.length === 4 && turns.every(t => Math.abs(t) > 2.44) && turns[1] * turns[2] < 0 && turns[2] * turns[3] < 0,
    turns.map(t => Math.round(t * 57.3)).join(' / ') + ' degrees');
  const ns = T.names.map(q => q.n.split(' · ')[0]);
  check('places: the HUD and the commentator know the hairpins, the beech forest, the spring, the houses, the pass, the old road, the ridge and the summit, in order', ns.join('|') === 'Serpentina 1|Bukov gozd|Izvir|Hiše ob cesti|Šipčenski prelaz|Stara cesta|Greben|Serpentina 2|Serpentina 3|Pod vrhom Šipka' && T.names.every((q, k) => !k || q.d > T.names[k - 1].d),
    T.names.map(q => q.n).join(' | '));
  const pass = T.names.find(q => q.n.startsWith('Šipčenski prelaz'));
  check('places: from the pass the old road climbs ~100 m more to the line', !!pass && alt(T.raceLen) - alt(pass.d) > 80, pass ? `${alt(pass.d).toFixed(0)} -> ${alt(T.raceLen).toFixed(0)} m` : '-');
  const fly = def.fly || [], fd = fly.map(f => f[0]).filter(d => d >= 0);
  check('flyover: from the start over the hairpins, the spring and the pass to the finish, in order, every caption on the race\'s road',
    fly.length >= 4 && fly[0][1] === 'START' && fly[fly.length - 1][0] === -1 && fd.every((d, k) => (!k || d > fd[k - 1]) && d <= T.raceLen) && fly.some(f => f[1] === 'Izvir'),
    fly.map(f => f[0] + ' ' + f[1]).join(' | '));
  // the road dips to the saddle as the terrain does (Copernicus DEM: ~1197 m by the houses, ~1190 m on the saddle), no flat step held at the highest point
  let top = -1e9, low = 1e9; for (let d = 2600; d < 3400; d += 5) top = Math.max(top, alt(d)); for (let d = 3400; d < 3600; d += 5) low = Math.min(low, alt(d));
  check('heights: a short dip to the saddle (~1190 m), then the climb to the line', top - low > 4 && top - low < 9 && Math.abs(low - 1190) < 3, `${top.toFixed(1)} -> ${low.toFixed(1)} m`);
  let gmax = 0; for (let i = T.startIdx; i < T.finishIdx; i++) gmax = Math.max(gmax, Math.abs(T.grade[i]));
  check('grades: over 200 m up from the start to the line, nowhere steeper than ~12.5 %', gmax < 0.125 && T.hFinish > T.hStart + 200, `steepest ${(gmax * 100).toFixed(1)} %, ${Math.round(T.hFinish - T.hStart)} m start to finish`);
}

// 3. the data for the shared world of the passes (tools/proga): the terrain rows, the land cover cell for cell (the beech forest most of it, the
// meadows, a few buildings), one satellite colour per terrain cell near the road, the far view's grid; no lake and no cable car on this road
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (the forest most, the meadows, some built)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[1] > cells / 2 && cnt[0] > 300 && cnt[3] > 50,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, forest ${cnt[1]}, shrubs ${cnt[2]}, built ${cnt[3]}, scree ${cnt[7]})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  check('data: no lake and no cable car on this road', !(def.lakes || []).length && !(def.cables || []).length && !(def.pylons || []).length);
  const F = def.farDem, nf = F.nx * F.nz;
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node, the lakes as runs)', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250,
    `${F.nx}x${F.nz}, lowest ${F.lo} m`);
}

// 4. the open road's traffic: the road over the pass, cars most, vans, coaches, motorbikes; vehicles both ways
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const trucks = tf.veh.filter(v => v.p === 5), bikes = tf.veh.filter(v => v.kind === 3), cars = tf.veh.filter(v => v.kind === 0), vans = tf.veh.filter(v => v.kind === 1);
  check('traffic: cars most, both ways', tf.veh.length > 8 && cars.length > tf.veh.length / 2 && tf.veh.some(v => v.dir > 0) && tf.veh.some(v => v.dir < 0),
    `${tf.veh.length} vehicles: ${cars.length} cars, ${vans.length} vans, ${bikes.length} motorbikes, ${trucks.length} trucks, ${tf.veh.filter(v => v.kind === 4).length} cyclists`);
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

// 6. a whole race over the gap on autopilot: every car finishes, then pulls up in its own slot past the line and stays there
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
  check('race: all 13 cars reach the finish', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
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
  check('duel: both reach the finish through the traffic, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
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

// 9. the run from the police (the fourth way of def.modes): the chase from the start; whole runs on autopilot at the easy level end in an
//    escape over the line below the summit or in an arrest, never in a stuck car
{
  const runs = [11, 12, 13].map(seed => {
    const orig = Math.random; Math.random = seeded(3);
    const r = new C.Race(T, opts({ seed, difficulty: 0, numAI: 0, playerGrid: 1, police: true, damage: 2 })), P = r.player, pol = r.pol;
    r.start(); let t = 0, k = 0;
    while (t < 600 && !P.finished && !(pol && pol.busted)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
    Math.random = orig;
    return { seed, pol: !!pol, escaped: !!(pol && pol.escaped && P.finished), busted: !!(pol && pol.busted), t, at: P.q.s - T.startS };
  });
  check('police: the chase from the start, every run on autopilot ends in an escape over the line or an arrest', runs.every(r => r.pol && (r.escaped || r.busted)),
    runs.map(r => `seed ${r.seed}: ${r.escaped ? 'escaped' : r.busted ? 'busted' : '-'} in ${r.t.toFixed(0)} s at ${r.at.toFixed(0)} m`).join('; '));
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
