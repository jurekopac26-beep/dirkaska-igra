// Šipka: an open road over the Shipka Pass in the central Balkan range (Bulgaria) with four ways to drive it on one card, as Kanaba (def.modes:
// the race, the time trial, the race and the duel in the traffic). The road: the real line at full scale and about 4.8 km, from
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
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 9 m wide, on the right, named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 4.5 && !def.leftHand && def.name === 'Šipka, Bolgarija' && def.en.name === 'Shipka, Bulgaria',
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

// 10. the spring by the road (js/world-sipka.js: its wall and trough, read from there): no car gets into the stone, a rally car and the truck pushed
//     at it across the road, at a slant both ways and sliding sideways along it; the barrier drawn in only there, the asphalt and its edge free
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '../js/world-sipka.js'), 'utf8');
  const pt = (n) => { const m = src.match(new RegExp('\\b' + n + ' = \\[([-\\d.]+), ([-\\d.]+)\\]')); return m ? [+m[1], +m[2]] : null; }, S = pt('SPRING'), R = pt('SPRING_ROAD');
  const L = Math.hypot(R[0] - S[0], R[1] - S[1]), fx = (R[0] - S[0]) / L, fz = (R[1] - S[1]) / L;   // (towards the road)
  const BOX = [[-0.9, 0.9, -0.25, 0.25], [-0.6, 0.6, 0.25, 0.85]];   // (the wall 1.8 x 0.5 m, the trough 1.2 x 0.6 m before it: along the road, towards it)
  const into = (c) => { let n = 0; const ch = Math.cos(c.h), sh = Math.sin(c.h), xs = c.corners.map(k => k[0]), zs = c.corners.map(k => k[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    for (const [a, b, f0, f1] of BOX) for (let i = 0; i <= 12; i++) for (let j = 0; j <= 6; j++) { const u = a + (b - a) * i / 12, f = f0 + (f1 - f0) * j / 6;
      const x = S[0] + fx * f - fz * u - c.x, z = S[1] + fz * f + fx * u - c.z, lx = x * ch + z * sh, lz = -x * sh + z * ch; if (lx > x0 && lx < x1 && lz > z0 && lz < z1) n++; }
    return n; };
  const q0 = T.query(S[0], S[1], -1, {}), i0 = q0.i, res = []; let far = 0;
  for (const m of [C.MODELS[4], C.MODELS.find(m => m.id === 'truck')]) for (const [turn, along, v] of [[Math.PI / 2, 0, 9], [0.6, -7, 14], [Math.PI - 0.6, 7, 14], [0, -1, 13], [0, 0, 13], [0, 1, 13]]) {
    const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1, playerModel: m })), P = r.player; r.start(); for (let k = 0; k < 600; k++) r.step(DT);   // (the lights out)
    const i = i0 + Math.round(along / T.ds), h = T.hd[i] + turn; P.place(T.px[i], T.pz[i], h); P.y = P.py = T.hy[i];
    const dir = turn ? [Math.cos(h), Math.sin(h)] : [T.nx[i], T.nz[i]]; P.vx = dir[0] * v; P.vz = dir[1] * v;   // (turn 0: sliding sideways)
    let worst = 0, d = 0; for (let k = 0; k < 240; k++) { r.step(DT); worst = Math.max(worst, into(P)); for (const c of P.corners) { const x = P.x + c[0] * Math.cos(P.h) - c[1] * Math.sin(P.h), z = P.z + c[0] * Math.sin(P.h) + c[1] * Math.cos(P.h); d = Math.max(d, T.query(x, z, i, {}).d); } }
    res.push([m.id, turn.toFixed(1), along, worst, d]); far = Math.max(far, worst);
  }
  check('spring: no car pushed at it gets into its stone, and every one gets as far as the verge before it', !far && res.every(r => r[4] > T.w + 0.8), res.map(r => `${r[0]} ${r[1]}/${r[2]}: ${r[3]} pts, ${r[4].toFixed(2)} m`).join('; '));
  const U = new C.Track(Object.assign({}, def, { walls: undefined })), same = (k) => T[k].length === U[k].length && T[k].every((v, i) => v === U[k][i]), dif = [...T.br.keys()].filter(i => T.br[i] !== U.br[i]);
  check('spring: only the barrier on the right moved, within 12 m of it and 0.9 m or more from the asphalt; the axis, the heights, the racing line and the left side the same',
    ['px', 'pz', 'hd', 'hy', 'rl', 'bl'].every(same) && dif.length > 0 && dif.every(i => Math.abs(i - i0) * T.ds < 12 && T.br[i] >= T.w + 0.9), `${dif.length} samples`);
}

// the hill at 4446 to 4488 m on the left (the user, 24. 12. 2026: »Tam, kjer je hrib, ni treba, da je ograja, saj avto zapelje v hrib«;
// docs/ograja-hrib.md): the bank up to the upper leg of the hairpin. No rail and no ditch drawn there (js/world-prelaz.js, def.hillAt; the
// picture: tests/browser/world.test.mjs) and no wall at the barrier line: def.hills (tools/sipka-hribi.mjs; Track.hill), as Chapman's Peak's
// and Sa Calobra's. Driven into it (three places, 10/20/30 m/s, 10/30/60°): past the line and up the bank, never past the soft limit, no
// wall's knock and no damage, never rolled over, never under the ground, never thrown into the air, never onto the upper leg of the road;
// on along it to the hill's end, back down to the road, still rolling, or held against the limit put back on the road (the button)
{
  const H = T.hill, A = (def.hillAt || [])[0] || [0, 0, -1], len = (si) => H ? H.on[si].reduce((a, b) => a + b, 0) * T.ds : 0, U = new C.Track(Object.assign({}, def, { hills: undefined, hillAt: undefined }));
  const inA = (i) => { const m = i * T.ds - T.startS; return m > A[0] - T.ds && m < A[1] + T.ds; };
  check('hill: one, on the left at 4446 to 4488 m, nowhere else; the axis, the heights, the racing line and both barrier lines the same as without it',
    !!H && A[0] === 4446 && A[1] === 4488 && A[2] === -1 && (def.hillAt || []).length === 1 && len(1) === 0 && len(0) > 36 && len(0) < 46 && [...H.on[0].keys()].every(i => !H.on[0][i] || inA(i)) && !U.hill
    && ['px', 'pz', 'hd', 'hy', 'rl', 'bl', 'br'].every(k => T[k].length === U[k].length && T[k].every((v, i) => v === U[k][i])), H ? `left ${len(0).toFixed(0)} m, right ${len(1).toFixed(0)} m` : 'no hills');
  const drive = (sR, deg, v, secs) => {
    const side = -1, si = 0, orig = Math.random; Math.random = seeded(7);
    const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player, i = T.idx(T.startS + sR), bar = T.bl[i], off = side * (bar - 2.5), h = T.hd[i] + side * deg * Math.PI / 180;
    P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, {}); P.sPrev = P.q.s; P.dist = sR; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; r.start();
    const q2 = {}, win = []; let past = -9, over = -9, lift = 0, under = 0, air = 0, resc = null, back = null, rev = null, tS = -1, wall = 0, dmg = 0, roll = 0, inHill = false, g10 = 0, end = null, leg = 0;
    for (let t = 0; t < secs + 6 && !resc && back == null && end == null && rev == null; t += DT) {
      P.inThr = tS < 0 ? 0.3 : 0; P.inBrk = tS < 0 ? 0 : 1; P.inSteer = 0; P.inHand = 0; r.step(DT);   // (tS: held against the limit, the driver backs out: the brake held is the reverse gear)
      win.push([P.vx, P.vz]); if (win.length > 13) win.shift(); if (win.length === 13 && tS < 0) g10 = Math.max(g10, Math.hypot(win[12][0] - win[0][0], win[12][1] - win[0][1]) / (12 * DT) / 9.81);
      if (Math.abs(P.q.s - T.startS - sR) > 80 || !isFinite(P.x + P.z + P.y)) leg = 1;   // (the upper leg of the hairpin is some 100 m on along the road)
      if (tS < 0 && (!H.on[si][P.q.i] || !H.on[si][Math.min(T.N - 1, P.q.i + 3)])) { end = t; break; }   // (along the road to the hill's end: the barrier as elsewhere)
      const q = P.q, ry = T.elevAt(q.s, {}).y, ch = Math.cos(P.h), sh = Math.sin(P.h); lift = Math.max(lift, P.y - ry); under = Math.min(under, P.y - ry);
      let deep = -9; for (const [cx, cz] of P.corners) { const qq = T.query(P.x + cx * ch - cz * sh, P.z + cx * sh + cz * ch, q.i, q2); if (Math.sign(qq.d) !== side) continue;
        const o = Math.abs(qq.d) - qq.bl, b = Math.min(T.N - 1, qq.a + 1); deep = Math.max(deep, o); if (o > 0) over = Math.max(over, o - (H.lim[si][qq.a] + (H.lim[si][b] - H.lim[si][qq.a]) * qq.t)); }
      past = Math.max(past, deep); if (deep > 0) inHill = true; if (P.air) air = Math.max(air, +P.airT || DT);
      wall = Math.max(wall, P.hitWall || 0); dmg = Math.max(dmg, +P.dmg || 0, (P.dz || []).reduce((a, x) => a + (+x || 0), 0), (P.dents || []).length, P.flat ? 1 : 0); if (P.rl) roll = 1;
      if (inHill && lift > 0.3 && P.y - ry < 0.05 && deep < 0) back = t;
      if (tS < 0 && (P.stuckT > 1.5 || t >= secs)) tS = t;
      if (tS >= 0 && deep < -0.5 && Math.abs(P.y - ry) < 0.05) rev = t - tS;
      if (tS >= 0 && t - tS > 5) { r.rescue(P); r.step(DT); resc = { d: P.q.d, dy: P.y - T.elevAt(P.q.s, {}).y }; } }
    Math.random = orig; return { past, over, lift, under, air, resc, back, rev, wall, dmg, roll, g10, end, leg, vEnd: Math.hypot(P.vx, P.vz) };
  };
  if (H) {
    const all = [], f = (x, k) => x.toFixed(k == null ? 1 : k);
    for (const sR of [4452, 4462, 4472]) for (const v of [10, 20, 30]) for (const deg of [10, 30, 60]) all.push(Object.assign(drive(sR, deg, v, 6), { where: sR + ' m', v, deg }));
    const worst = (k) => all.reduce((a, x) => x[k] > a[k] ? x : a), say = (x) => `${x.where}, ${x.v} m/s at ${x.deg}°`;
    console.log(all.map(x => `   ${say(x)}: past ${f(x.past, 2)} over ${f(x.over, 3)} lift ${f(x.lift, 2)} under ${f(x.under, 2)} g ${f(x.g10)} wall ${f(x.wall)} dmg ${f(x.dmg)} ${x.end != null ? 'end ' + f(x.end) : x.back != null ? 'back ' + f(x.back) : x.rev != null ? 'backed out in ' + f(x.rev) + ' s' : x.resc ? 'put back' : 'v ' + f(x.vEnd)}`).join('\n'));
    check('hill: driven into it (three places, 10/20/30 m/s, 10/30/60°) a car goes past the barrier line, never past the soft limit',
      all.every(x => x.past > 0.4 && x.over < 0.05), `the least past ${f(all.reduce((a, x) => Math.min(a, x.past), 9), 2)} m, the most ${f(worst('past').past, 2)} m, the most over the limit ${f(worst('over').over, 3)} m (${say(worst('over'))})`);
    check('hill: no wall there (no knock, no damage) and never rolled over', all.every(x => x.wall === 0 && x.dmg === 0 && !x.roll), `wall ${f(worst('wall').wall)} m/s (${say(worst('wall'))}), damage ${f(worst('dmg').dmg)}`);
    check('hill: never under the ground, never thrown off it (at most 2 m above the road, the hill\'s cap), never onto the upper leg of the road',
      all.every(x => x.under > -0.05 && x.lift <= 2.05 && !x.leg), `the lowest ${f(all.reduce((a, x) => Math.min(a, x.under), 0), 2)} m, the highest ${f(worst('lift').lift, 2)} m (${say(worst('lift'))})`);
    const cap = (x) => x.deg === 60 ? x.v + 2 : 20;   // (a steep bank, 2 m up within 3 to 5 m: head on it stops the car within its soft limit, about 1 g per m/s over 0.1 s; along it far less)
    check('hill: the stop no harder than a steep bank\'s (over 0.1 s at most 20 g at 10° and 30°, head on at 60° about 1 g per m/s)', all.every(x => x.g10 <= cap(x)), `the hardest ${f(worst('g10').g10)} g (${say(worst('g10'))}); at 10° and 30° ${f(all.filter(x => x.deg < 60).reduce((a, x) => Math.max(a, x.g10), 0))} g`);
    check('hill: never left stuck: on along it to the hill\'s end, back down on the road, or held against the bank it backs out onto the verge by itself (the brake held: reverse), no button needed',
      all.every(x => x.end != null || x.back != null || x.rev != null), `to its end ${all.filter(x => x.end != null).length}, back down ${all.filter(x => x.back != null).length}, backed out ${all.filter(x => x.rev != null).length} (the longest ${f(all.reduce((a, x) => Math.max(a, x.rev || 0), 0))} s), put back ${all.filter(x => x.resc).length} of ${all.length}`);
  }
}

// the stone wall across the verge at 4606 m on the right (OpenStreetMap way 228197120; the user, 24. 12. 2026: »Zgradi, z oviro«): drawn whole by
// js/world-sipka.js (WALLS, the picture: docs/slike/sipka-zid-9m/), its last 13.7 m inside the barrier's line, where a car gets to them, so solid in
// the core (def.solids, Track.solids, solidCollide): the boxes on the way's own points, none on the road or right by the asphalt; a car thrown at
// it (two cars, five places, twelve headings, three speeds) never gets into the stone or through it; the field of 39 passes it clear; the road, its
// line, its width, the heights and the barriers as without it
{
  const WAY = [[921.24, 2365.25], [922.11, 2362.29], [925.93, 2363.72], [935.06, 2347.42], [938.06, 2349.42]], B = T.solids || [], iW = T.idx(T.startS + 4606);
  const ends = B.map(S => [[S[0] - Math.cos(S[2]) * (S[3] - 0.45) / 2, S[1] - Math.sin(S[2]) * (S[3] - 0.45) / 2], [S[0] + Math.cos(S[2]) * (S[3] - 0.45) / 2, S[1] + Math.sin(S[2]) * (S[3] - 0.45) / 2]]);
  const off = Math.max(...ends.map((e, k) => Math.max(Math.hypot(e[0][0] - WAY[k][0], e[0][1] - WAY[k][1]), Math.hypot(e[1][0] - WAY[k + 1][0], e[1][1] - WAY[k + 1][1]))));
  let lo = 1e9, hi = 0; for (let k = 0; k + 1 < WAY.length; k++) for (let e = 0; e <= 20; e++) { const x = WAY[k][0] + (WAY[k + 1][0] - WAY[k][0]) * e / 20, z = WAY[k][1] + (WAY[k + 1][1] - WAY[k][1]) * e / 20, d = T.query(x, z, iW, {}).d; lo = Math.min(lo, d); hi = Math.max(hi, d); }
  check('wall: four boxes on the way\'s own points (within 0.05 m), 0.45 m thick; on the right from 1.1 m off the asphalt out past the barrier\'s line, nothing on the road',
    B.length === 4 && off < 0.05 && B.every(S => S[4] === 0.45) && lo - 0.225 >= T.w + 1.1 && hi > T.br[iW] + 5, `ends off ${off.toFixed(3)} m, ${lo.toFixed(2)} to ${hi.toFixed(2)} m from the middle, the barrier at ${T.br[iW].toFixed(2)} m`);
  const inside = (c) => { let k = 0; const ch = Math.cos(c.h), sh = Math.sin(c.h), hl = c.m.len / 2, hw = c.m.wid / 2;
    for (let a = -1; a <= 1; a += 0.25) for (let b = -1; b <= 1; b += 0.5) { const x = c.x + a * hl * ch - b * hw * sh, z = c.z + a * hl * sh + b * hw * ch;
      for (const S of B) { const dx = x - S[0], dz = z - S[1], cl = Math.cos(S[2]), sl = Math.sin(S[2]); if (Math.abs(dx * cl + dz * sl) < S[3] / 2 - 0.12 && Math.abs(-dx * sl + dz * cl) < S[4] / 2 - 0.12) k++; } } return k; };
  const S2 = B[2], uw = (c) => [(c.x - S2[0]) * Math.cos(S2[2]) + (c.z - S2[1]) * Math.sin(S2[2]), -(c.x - S2[0]) * Math.sin(S2[2]) + (c.z - S2[1]) * Math.cos(S2[2])];
  let thrown = 0, into = 0, through = 0, wild = 0, hits = 0;
  for (const m of [C.MODELS[4], C.MODELS.find(m => m.id === 'truck')]) for (const tg of [[935.06, 2347.42], [932.6, 2351.8], [930.9, 2354.9], [938.06, 2349.42], [936.56, 2348.42]]) for (let ang = -150; ang <= 180; ang += 30) for (const v of [10, 25, 45]) {
    const h = ang * Math.PI / 180, x = tg[0] - Math.cos(h) * 9, z = tg[1] - Math.sin(h) * 9, q = T.query(x, z, iW, {}); if (Math.abs(q.d) > (q.d > 0 ? q.br : q.bl) - 1.5) continue;   // (from the ground a car gets to)
    const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1, playerModel: m })), P = r.player; r.start(); for (let k = 0; k < 600; k++) r.step(DT);
    P.place(x, z, h); P.y = P.py = T.hy[q.i]; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; if (inside(P)) continue;
    thrown++; let w0 = uw(P)[1], hit = 0;
    for (let k = 0; k < 300; k++) { r.step(DT); if (inside(P)) into++; if (!isFinite(P.x + P.z + P.vx + P.vz + P.h + P.w) || Math.hypot(P.vx, P.vz) > v + 3) wild++; hit = Math.max(hit, P.hitWall || 0);
      const [u, w] = uw(P); if (Math.abs(u) < S2[3] / 2 - 1 && Math.abs(w) < 6) { if (Math.abs(w0) > 0.5 && Math.abs(w) > 0.5 && w * w0 < 0) through++; w0 = w; } else w0 = w; }
    if (hit > 1) hits++;
  }
  check('wall: a car thrown at it (the rally car and the truck; its end by the road, its corner, its middle, where it meets the barrier; every 30 degrees; 10, 25 and 45 m/s) is never in the stone, never through it, never thrown faster',
    thrown > 150 && hits > 60 && !into && !through && !wild, `${thrown} throws, ${hits} hit it, ${into} steps in the stone, ${through} through, ${wild} wild`);
  {
    const r = new C.Race(T, opts({ numAI: 39, playerGrid: 40, seed: 3 })), s0 = T.startS + 4580, s1 = T.startS + 4630; r.start(); let near = 1e9, past = 0, lat = -1e9;
    for (let k = 0; k < 120 * 320 && past < 39; k++) { r.step(DT); past = 0; for (const c of r.cars) { if (c.isPlayer) continue; if (c.q.s >= s1 || c.finished) past++; if (c.q.s > s0 && c.q.s < s1) { lat = Math.max(lat, c.q.d);
      for (const S of B) { const dx = c.x - S[0], dz = c.z - S[1], cl = Math.cos(S[2]), sl = Math.sin(S[2]); near = Math.min(near, Math.hypot(Math.max(0, Math.abs(dx * cl + dz * sl) - S[3] / 2), Math.max(0, Math.abs(-dx * sl + dz * cl) - S[4] / 2))); } } } }
    check('wall: the field of 39 drives past it, no car\'s middle within 2 m of the stone', past === 39 && near > 2, `${past} past, the nearest ${near.toFixed(2)} m, the farthest right ${lat.toFixed(2)} m from the middle`);
  }
  {   // (the semi-trailers, Race._tlStep: tlSolid. A rig backed at the wall's long side from the ground a car gets to: its tank, a road train's second one too, is held as the tractor is)
    const tin = (c) => { let k = 0; const ch = Math.cos(c.h), sh = Math.sin(c.h), hl = c.m.len / 2, hw = c.m.wid / 2;   // (as inside, the points along its length closer: a tank is 12 m)
      for (let a = -1; a <= 1; a += 0.125) for (let b = -1; b <= 1; b += 0.5) { const x = c.x + a * hl * ch - b * hw * sh, z = c.z + a * hl * sh + b * hw * ch;
        for (const S of B) { const dx = x - S[0], dz = z - S[1], cl = Math.cos(S[2]), sl = Math.sin(S[2]); if (Math.abs(dx * cl + dz * sl) < S[3] / 2 - 0.12 && Math.abs(-dx * sl + dz * cl) < S[4] / 2 - 0.12) k++; } } return k; };
    const free = (c) => { const q = T.query(c.x, c.z, iW, {}); return Math.abs(q.d) <= (q.d > 0 ? q.br : q.bl) - 1.5; };
    let backed = 0, tInto = 0, tThrough = 0, tWild = 0, tHits = 0;
    for (const m of C.MODELS.filter(m => m.trailer)) for (const tg of [[932.6, 2351.8], [930.9, 2354.9], [934, 2349.3], [929, 2358]]) for (const side of [1, -1]) for (const da of [-20, 0, 20]) for (const v of [3, 8, 15]) {
      const h = S2[2] + side * Math.PI / 2 + da * Math.PI / 180;   // (its nose away from the wall, square to it or 20 degrees off)
      const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1, playerModel: m })), P = r.player; r.start(); for (let k = 0; k < 600; k++) r.step(DT);
      const R = P.tl, R2 = R.next, E = R2 || R; let dist = 30; P.place(tg[0] + Math.cos(h) * dist, tg[1] + Math.sin(h) * dist, h);
      dist -= Math.hypot(E.x - Math.cos(E.h) * E.m.len / 2 - tg[0], E.z - Math.sin(E.h) * E.m.len / 2 - tg[1]) - 3; P.place(tg[0] + Math.cos(h) * dist, tg[1] + Math.sin(h) * dist, h);   // (its tail 3 m from the stone)
      if (!free(P) || !free(E) || inside(P) || tin(R) || (R2 && tin(R2))) continue;
      P.y = P.py = T.hy[T.query(P.x, P.z, iW, {}).i]; for (const o of R2 ? [P, R, R2] : [P, R]) { o.vx = -Math.cos(h) * v; o.vz = -Math.sin(h) * v; }
      backed++; let w0 = uw(E)[1], hit = 0, thr = 0;
      for (let k = 0; k < 300; k++) { r.step(DT); if (tin(R) || (R2 && tin(R2))) tInto++; hit = Math.max(hit, P.hitWall || 0);
        if (!isFinite(P.x + P.z + P.vx + P.vz + P.h + P.w + R.x + R.z + R.h + R.w) || Math.hypot(P.vx, P.vz) > v + 3) tWild++;
        const [u, w] = uw(E); if (Math.abs(u) < S2[3] / 2 - 1 && Math.abs(w) < 8 && Math.abs(w0) > 0.5 && Math.abs(w) > 0.5 && w * w0 < 0) thr = 1; if (Math.abs(w) > 0.5) w0 = w; }
      tThrough += thr; if (hit > 1) tHits++;
    }
    check('wall: a rig backed at it (the tanker and the road train; four places along it, from both sides, square and 20 degrees off; 3, 8 and 15 m/s): no tank ever in the stone or through it, never thrown faster',
      backed >= 30 && tHits >= 25 && !tInto && !tThrough && !tWild, `${backed} backed at it, ${tHits} hit it, ${tInto} steps in the stone, ${tThrough} through, ${tWild} wild`);
  }
  const U = new C.Track(Object.assign({}, def, { solids: undefined })), same = (k) => T[k].length === U[k].length && T[k].every((v, i) => v === U[k][i]);
  check('wall: the axis, the heights, the racing line and the barriers of both sides the same with and without it; no other track has def.solids',
    ['px', 'pz', 'hd', 'hy', 'rl', 'bl', 'br'].every(same) && T.w === U.w && U.solids === null && C.TRACKS.every(d => d.id === 'sipka' || !d.solids));
}

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Killar and Isuna); what is drawn still holds a car: the steel rails, the spring, the steep bank (def.rock, tools/sipka-ovire.mjs) and the wall (def.solids)
{
  const path = require('path'), { spawnSync } = require('child_process'), orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P, i };
  };
  const go = (m, side, n = 480) => {   // off the road at 18 m/s for up to 4 s (n steps): how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * 0.35, 18); let out = -1e9, wall = 0, past = -1e9;
    for (let k = 0; k < n && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const free = [[300, 1], [980, 1], [3750, 1], [500, -1], [1130, -1], [2500, 1], [2830, -1], [3700, -1], [4825, 1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''} ${x.put}`).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [500, 3000].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[1010, -1], [1690, -1], [2250, -1], [700, 1], [4660, -1], [4780, 1], [2720, -1], [2860, 1], [3000, 1], [3620, -1]].map(([m, sd]) => go(m, sd, 200));   // (before the car slides past the rail's end)
  check('what is drawn holds a car: the steel guard rails', held.every(x => x.wall > 0 && !x.put && x.past < 1), held.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.past.toFixed(1)} m`).join(', '));
  const rail = (k, i) => (k ? T.ogr : T.ogl)[i] === 0, rockAt = (k, i) => T.rock[k][i], bare = [];
  for (const k of [0, 1]) for (let i = 3; i < T.N - 3; i++) if (rail(k, i) && !(rockAt(k, i) > 0 && rockAt(k, i) < (k ? T.br : T.bl)[i] + 0.3)) bare.push(i);
  check('every drawn rail is solid, one over 10 m from the asphalt too', !bare.length, `${bare.length} bare`);
  const bank = [4125, 4135].map(m => go(m, 1, 200));
  check('the steep bank between the legs of the hairpin holds a car: not into the ground, not over to the other leg', bank.every(x => x.wall > 0 && !x.put && x.out < 9), bank.map(x => `${x.m} ${x.out.toFixed(1)} m`).join(', '));
  // the houses over 10 m from the asphalt: a fast car is past the 10 m before it is put back (0.3 s), and must not get into one (31. 12. 2026: up to 5.3 m deep)
  const hise = JSON.parse(require('fs').readFileSync(path.join(__dirname, '../tools/sipka/ovire.json'), 'utf8')).hise.map(([x, z, L, W, a]) => ({ x, z, c: Math.cos(a), s: Math.sin(a), hl: L / 2, hw: W / 2 }));
  const deep = (P) => { let d = 0; for (const [a, b] of P.corners) { const x = P.x + a * Math.cos(P.h) - b * Math.sin(P.h), z = P.z + a * Math.sin(P.h) + b * Math.cos(P.h);
    for (const B of hise) { const dx = x - B.x, dz = z - B.z; d = Math.max(d, Math.min(B.hl - Math.abs(dx * B.c + dz * B.s), B.hw - Math.abs(-dx * B.s + dz * B.c))); } } return d; };
  let into = 0, met = 0;
  const cast = [[2615, 1, 0.6, 30], [2625, 1, 1, 20], [3135, -1, 1, 20], [3345, -1, 0.35, 38], [3360, -1, 0.6, 30], [3450, -1, 0.6, 30], [3480, -1, 1, 20], [3124, -1, 1, 38], [3115, -1, 1, 52], [3431, 1, 1, 52]];
  for (const [m, sd, turn, v] of cast) { const { r, P } = race(T.startS + m, sd * (T.w - 1.5), sd * turn, v); let hit = 0;
    for (let k = 0; k < 360 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.7; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (!P.offN) into = Math.max(into, deep(P)); hit = Math.max(hit, P.hitWall || 0); P.hitWall = 0; } if (hit > 1) met++; }
  Math.random = orig;
  check('a house over 10 m from the asphalt holds a car too: at most a corner a metre into its wall', into < 1 && met >= 5, `${cast.length} throws, ${met} hit, ${into.toFixed(1)} m in`);
  // the inside of the last hairpin: over the ground between the legs a car came to the other leg's rail (right, 4776 to 4810 m) from behind and went through it, onto that leg (31. 12. 2026)
  const rails = []; for (const k of [0, 1]) for (let i = 0; i < T.N - 1; i++) if (rail(k, i) && rail(k, i + 1)) { const q = (m) => { const o = (k ? T.br[m] : -T.bl[m]); return [T.px[m] + T.nx[m] * o, T.pz[m] + T.nz[m] * o]; }; rails.push([...q(i), ...q(i + 1)]); }
  const over = (x0, z0, x1, z1) => rails.some(([ax, az, bx, bz]) => { const f = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return f(ax, az, bx, bz, x0, z0) * f(ax, az, bx, bz, x1, z1) < 0 && f(x0, z0, x1, z1, ax, az) * f(x0, z0, x1, z1, bx, bz) < 0; });
  let thru = 0, n0 = 0;
  for (const m of [4594, 4650, 4664, 4692, 4706, 4713, 4727, 4734]) for (const turn of [0.15, 0.4, 0.9]) for (const v of [12, 25, 42]) { const { r, P } = race(T.startS + m, 3, turn, v); n0++;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.7; P.inBrk = 0; P.inSteer = 0; const x = P.x, z = P.z; r.step(DT); if (!P.offN && over(x, z, P.x, P.z)) { thru++; break; } } }
  Math.random = orig;
  check('the last hairpin: no car goes through the other leg\'s drawn rail from behind', !thru, `${n0} throws, ${thru} through`);
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/sipka-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows the rails, the spring, the houses and the bank (tools/sipka-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
