// Kanaba: an open road over the Kanaba gap in the Kigezi highlands (Uganda) with four ways to drive it on one card, as Limalimo (def.modes: the
// race, the time trial, the race and the duel in the traffic). The road: the real line of the Kisoro road over the gap at full
// scale and about 5 km: from ~2313 m along the ridge, through a dip, up to the gap (~2343 m, the highest point) and down the bends of the western
// slope to ~2174 m; one hairpin (a left, ~175 degrees). They drive on the left (def.leftHand). The slopes beside the road have no drop to
// fall into (falling is Killar's alone) and no invisible fence (the user's decision of 31. 12. 2026): only what is drawn holds a car. Its data as tools/proga/proga.py wrote it and the shared world
// of the passes (js/world-prelaz.js) reads it: the terrain's rows, the land cover's run-length code, the satellite colours, the far view's grid;
// no lake, no cable car. The open road's traffic is its own mix (def.traffic): minibuses most, no motorbikes, lorries, fewer private cars. A whole
// race (12 AI + the player on autopilot): every car finishes and pulls up in its own slot past the line; a whole duel in the traffic on
// autopilot. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/kanaba.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'kanaba'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, about 5 km; driven on the left; its name as the rules want it
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 9 m wide, on the left, named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 4.5 && def.leftHand && def.name === 'Kanaba, Uganda' && def.en.name === 'Kanaba, Uganda',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: from ~2313 m over the gap down to ~2174 m, 4.9-5.1 km', Math.abs(def.alt[0] - 2313) < 10 && Math.abs(def.alt[1] - 2174) < 10 && T.raceLen > 4900 && T.raceLen <= 5100 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('kanaba'));
check('track: no drop to fall into (falling over the edge is Killar\'s alone)', !def.dropAt && !T.def.dropAt && !T.fallAt[0].some(v => v) && !T.fallAt[1].some(v => v));

// 2. the named places: the gap the highest point of the road, its sign's altitude the road's own; the hairpin a real left of ~175 degrees;
// the HUD knows the forest, the dip, the gap, the viewpoint, the village and the hairpin, in order down the road
{
  const alt = (d) => T.altAt(T.hy[T.idx(T.startS + d)]);
  let top = -1e9, topD = 0; for (let d = 0; d < T.raceLen; d += 5) { const h = alt(d); if (h > top) { top = h; topD = d; } }
  const gap = T.names.find(q => /^Prelaz Kanaba · \d\.\d{3} m$/.test(q.n)), gapH = gap ? +gap.n.match(/(\d)\.(\d{3}) m$/).slice(1).join('') : 0;
  check('places: the gap is the top of the road (within 60 m), its sign\'s altitude the road\'s', !!gap && Math.abs(gap.d - topD) < 60 && Math.abs(gapH - top) < 3 && gap.say,
    `top ${top.toFixed(0)} m at ${topD} m, sign ${gap ? gap.n + ' at ' + gap.d : '-'}`);
  const hp = T.names.find(q => q.n === 'Serpentina 1'); let turn = 0;
  if (hp) { const a = T.idx(T.startS + hp.d - 40), b = T.idx(T.startS + hp.d + 40); for (let i = a; i < b; i++) turn += wrap(T.hd[i + 1] - T.hd[i]); }
  check('places: the hairpin is a left of 150 degrees and more', !!hp && turn < -2.6, `turn ${Math.round(turn * 57.3)} degrees`);
  const ns = T.names.map(q => q.n.split(' · ')[0]);
  check('places: the HUD and the commentator know the forest, the dip, the gap, the viewpoint, the village and the hairpin, in order', ns.join('|') === 'Gozd Echuya|Kotanja|Prelaz Kanaba|Razgledišče na Virunge|Vas Kanaba|Serpentina 1' && T.names.every((q, k) => !k || q.d > T.names[k - 1].d),
    T.names.map(q => q.n).join(' | '));
  // over the gap and down, nowhere steeper than ~12.5 %
  let gmax = 0; for (let i = T.startIdx; i < T.finishIdx; i++) gmax = Math.max(gmax, Math.abs(T.grade[i]));
  check('grades: up to the gap and ~150 m down to the finish, nowhere steeper than ~12.5 %', gmax < 0.125 && T.hFinish < T.hStart - 100,
    `steepest ${(gmax * 100).toFixed(1)} %, ${Math.round(T.hFinish - T.hStart)} m start to finish`);
}

// 3. the data for the shared world of the passes (tools/proga): the terrain rows, the land cover cell for cell (fields and woods most of it, shrubs, the
// villages), one satellite colour per terrain cell near the road, the far view's grid; no lake and no cable car on this road
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (fields and woods most, shrubs, the villages)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[0] + cnt[1] > cells / 2 && cnt[2] > 1000 && cnt[3] > 100,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, forest ${cnt[1]}, shrubs ${cnt[2]}, built ${cnt[3]}, scree ${cnt[7]})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  check('data: no lake and no cable car on this road', !(def.lakes || []).length && !(def.cables || []).length && !(def.pylons || []).length);
  const F = def.farDem, nf = F.nx * F.nz, wet = F.lake.reduce((s, v, k) => s + (k % 2 ? v : 0), 0);
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node, the lakes as runs)', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250,
    `${F.nx}x${F.nz}, lowest ${F.lo} m, ${wet} wet nodes`);
}

// 4. the open road's traffic: the road to the border, minibuses most, no motorbikes, lorries, fewer private cars; vehicles both ways
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const trucks = tf.veh.filter(v => v.p === 5), bikes = tf.veh.filter(v => v.kind === 3), cars = tf.veh.filter(v => v.kind === 0), vans = tf.veh.filter(v => v.kind === 1);
  check('traffic: minibuses most, both ways, fewer private cars, no motorbikes', tf.veh.length > 8 && !bikes.length && vans.length > cars.length && tf.veh.some(v => v.dir > 0) && tf.veh.some(v => v.dir < 0),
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

// 9. no double drawing: the ways of js/world-realizem15-kanaba.js lie neither on js/world-kanaba-obcestje.js's nor on def.sideRoads
{
  const fs = require('fs'), path = require('path'), rd = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
  const arr = (s, name) => { const a = s.indexOf(`  const ${name} = [`); return new Function(s.slice(a, s.search(new RegExp('\\n  const (WIDTH|COL) '))) + `\n; return ${name};`)(); };
  const pairs = (a, k, st) => { const p = []; for (let i = k; i + 1 < a.length; i += st) p.push([a[i], a[i + 1]]); return p; };
  const mine = arr(rd('world-realizem15-kanaba.js'), 'ROADS').map(r => r[2]);
  const other = arr(rd('world-kanaba-obcestje.js'), 'WAYS').map(w => pairs(w, 2, 2)).concat(def.sideRoads.map(r => pairs(r.find(Array.isArray), 0, 3)));
  const off = (x, z) => { let b = 1e9; for (const p of other) for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], dx = p[i + 1][0] - ax, dz = p[i + 1][1] - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)); b = Math.min(b, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return b; };
  let dup = 0;
  for (const p of mine) { let on = 0, all = 0;
    for (let i = 0; i + 1 < p.length; i++) { const n = Math.max(1, Math.ceil(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1])));   // every metre along
      for (let t = 0; t <= n; t++) { all++; if (off(p[i][0] + (p[i + 1][0] - p[i][0]) * t / n, p[i][1] + (p[i + 1][1] - p[i][1]) * t / n) < 2) on++; } }
    if (on / all > 0.5) dup++; }
  check('ways: none drawn twice (Realizem 15, the roadside, the side roads)', mine.length > 0 && other.length === 9 && !dup, `${mine.length} by Realizem 15, ${other.length} elsewhere, ${dup} twice`);
}

// 10. the fields drawn by the ground's shader (js/world-kanaba-obcestje.js, FLD): WorldCover's cropland as run lengths, in order, inside the grid, within 450 m of the road
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'world-kanaba-obcestje.js'), 'utf8');
  const F = new Function('return ' + src.match(/const FLD = (\{.*\});/)[1])(); let cells = 0, wrong = 0, far = 0, pj = -1;
  for (const [j, ...r] of F.rows) { if (j <= pj || r.length % 2) wrong++; pj = j; let e = -1;
    for (let q = 0; q < r.length; q += 2) { if (r[q] <= e || r[q + 1] < 1 || r[q] + r[q + 1] > F.nx) wrong++; e = r[q] + r[q + 1] - 1;
      for (let i = r[q]; i <= e; i++) { cells++; const x = F.x0 + (i + 0.5) * F.cell, z = F.z0 + (j + 0.5) * F.cell; let d = 1e9; for (let k = 0; k < T.N; k += 4) d = Math.min(d, Math.hypot(T.px[k] - x, T.pz[k] - z)); far = Math.max(far, d); } } }
  check('fields on the slopes: run lengths in order, inside the grid, within 460 m of the road', cells === 729 && !wrong && far < 460, `${cells} cells, ${wrong} wrong, farthest ${far.toFixed(0)} m`);
}

// 11. the houses by the road drawn once: taken out of the shared builder's list before it builds (LK.pre), not after (LK.hise comes last)
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'world-kanaba-obcestje.js'), 'utf8'), pre = src.slice(src.indexOf('BL = B.slice()')).split('return r; };')[0], hise = src.slice(src.indexOf('LK.hise = '), src.indexOf('BL = B.slice()'));
  check('houses by the road: out of the shared list before the shared builder draws them', /for \(const b of OWN\) B\.splice\(B\.indexOf\(b\), 1\)/.test(pre) && /own = OWN/.test(hise) && !/splice/.test(hise));
}

// 12. no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as in
// Isuna); what is drawn still holds a car: the guard rails, the faces of the cuts, the houses, the kiosks (def.rock, tools/kanaba-ovire.mjs)
{
  const path = require('path'), { spawnSync } = require('child_process'), orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, v, a) => {   // off the road at v m/s for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * a, v); let out = 0, wall = 0, past = -1e9, ghost = 0;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); const hit = P.hitWall || 0, A = T.rock[P.q.d > 0 ? 1 : 0]; wall = Math.max(wall, hit); P.hitWall = 0; if (hit && !P.offN && ![-2, -1, 0, 1, 2].some(j => A[P.q.i + j] > 0 && Math.abs(Math.abs(P.q.d) - A[P.q.i + j]) < 3.2)) ghost++;   // (ghost: stopped where nothing is drawn, on either side: past a bend the car crosses the road)
      if (!P.offN) { out = Math.max(out, Math.abs(P.q.d) - T.w); const w = T.rock[side > 0 ? 1 : 0][P.q.i]; if (w > 0) past = Math.max(past, side * P.q.d - w); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, ghost, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const nm = (x) => `${x.m}${x.side > 0 ? 'R' : 'L'}`;
  // every place where nothing is drawn for 60 m on, away from the side roads' mouths, each 50 m on both sides
  const clear = (m, sd) => { for (let d = -5; d <= 60; d += 2) if (T.rock[sd > 0 ? 1 : 0][T.idx(T.startS + m + d)] > 0) return false; return !T.stubs.some(S => S.side === sd && Math.abs(S.s0 - T.startS - m) < 90); };
  const places = []; for (let m = 0; m < T.raceLen - 60; m += 50) for (const sd of [-1, 1]) if (clear(m, sd)) places.push([m, sd]);
  const free = places.map(([m, sd]) => go(m, sd, 18, 0.35)), badF = free.filter(x => x.ghost || x.out > 17 || (x.put && !(x.on && (x.wall || !x.dmg) && x.out >= 10 && x.along > -5)) || !(x.put || x.wall));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged; a wall only where one is drawn', places.length > 20 && free.filter(x => x.put).length > places.length * 0.7 && !badF.length, `${places.length} places, ${free.filter(x => x.put).length} put back${badF.map(x => `, ${nm(x)} ${x.out.toFixed(1)} m${x.ghost ? ' a wall where nothing is drawn' : ''} put ${x.put}, along ${x.along.toFixed(0)}, dmg ${x.dmg}`).join('')}`);
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const st = places.filter(p => p[1] > 0).slice(0, 3).map(p => p[0]);
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', st.length === 3 && st.every(m => stand(m, 9) === 0 && stand(m, 11) >= 1), st.join(', ') + ' m');
  // what is drawn holds: rails near the road and far from it, cuts, the house and the kiosks, at 18 and 35 m/s, at a slant and more squarely
  const at = [[2700, -1], [3300, -1], [3900, -1], [1030, 1], [1250, 1], [1850, 1], [4450, 1], [4800, 1], [1100, -1], [1150, -1], [2280, -1], [250, 1], [320, 1], [2680, 1], [3130, 1], [2470, 1]];
  const held = at.flatMap(([m, sd]) => [[18, 0.35], [35, 0.35], [18, 0.8]].map(([v, a]) => go(m, sd, v, a))), through = held.filter(x => x.wall && x.past > 0.95);
  check('what is drawn holds a car: the guard rails, the faces of the cuts, the houses', !through.length && at.every((_, k) => held.slice(k * 3, k * 3 + 3).some(x => x.wall > 0)), at.map((_, k) => held.slice(k * 3, k * 3 + 3)).map(a => `${nm(a[0])} ${a.map(x => x.wall ? x.past.toFixed(1) : '-').join('/')}`).join(', '));
  // the left rail into the hairpin at 4330 m ends before its line folds back inside the bend: no hook there that catches a car (K1764)
  const iE = T.idx(T.startS + 4300); let fold = 0, end = iE; for (; T.ogl[end + 1] === 0; end++) { const L = (i) => [T.px[i] - T.nx[i] * T.bl[i], T.pz[i] - T.nz[i] * T.bl[i]], a = L(end), b = L(end + 1); if ((b[0] - a[0]) * T.tx[end] + (b[1] - a[1]) * T.tz[end] <= 0) fold++; }
  const hook = [4285, 4290, 4295, 4300, 4305, 4310].flatMap(m => [[8, 0.1], [14, 0.1], [14, 0.35], [20, 0.35], [28, 0.35], [20, 0.7]].map(([v, a]) => go(m, -1, v, a))), caught = hook.filter(x => x.past > 0.95);
  check('the rail into the hairpin at 4330 m ends without a hook: its line never turns back, no car behind it, the cars held up to its end', !fold && !caught.length && T.ogl[iE] === 0 && end * T.ds - T.startS > 4315 && hook.filter(x => x.wall).length >= 30, `to ${(end * T.ds - T.startS).toFixed(0)} m, ${fold} samples turned back, ${hook.filter(x => x.wall).length} of ${hook.length} held${caught.map(x => `, ${nm(x)} ${x.past.toFixed(1)} m behind`).join('')}`);
  // the same on the right inside the bend at 2380 m: the rail ends there before its line folds back (K1782)
  const iR = T.idx(T.startS + 2360); let eR = iR, fR = 0; for (; T.ogr[eR + 1] === 0; eR++) { const R = (i) => [T.px[i] + T.nx[i] * T.br[i], T.pz[i] + T.nz[i] * T.br[i]], a = R(eR), b = R(eR + 1); if ((b[0] - a[0]) * T.tx[eR] + (b[1] - a[1]) * T.tz[eR] <= 0) fR++; }
  check('the right rail into the bend at 2380 m ends without a hook', T.ogr[iR] === 0 && !fR && eR * T.ds - T.startS > 2370, `to ${(eR * T.ds - T.startS).toFixed(0)} m, ${fR} samples turned back`);
  // off the lower leg at speed, up between the legs: held under the upper leg's rail, never behind it (K1782)
  const under = [4440, 4455, 4470, 4540, 4560].flatMap(m => [[26, 1.2], [34, 0.8], [34, 1.2]].map(([v, a]) => go(m, -1, v, a))), over = under.filter(x => x.past > 0.95 || !(x.wall || x.put));
  check('off the lower leg under the hairpin: never up behind the rail of the upper leg', !over.length && under.every(x => T.rock[0][T.idx(T.startS + x.m)] > 0) && under.some(x => x.wall), `${under.filter(x => x.wall).length} of ${under.length} held by it, ${under.filter(x => x.put).length} put back${over.map(x => `, ${nm(x)} ${x.past.toFixed(1)} m past`).join('')}`);
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/kanaba-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows what is drawn (tools/kanaba-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
