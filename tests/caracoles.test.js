// Los Caracoles: an open road with four ways to drive it on one card, as Vršič (def.modes: the race, the time trial, the duel in the traffic
// and the run from the police). The road: the real line up the 29 numbered curves (def.curves, numbered from the bottom as on the real road:
// the first twenty on the ladder from ~2275 m to ~2550 m, the last at the Llano La Calavera at ~2800 m), the climb on the legs between the
// hairpins (the hairpins themselves flatter), the barriers closing in to the walls of the two avalanche galleries (def.galleries). The
// open road's traffic is its own mix (def.traffic): trucks and coaches outnumber the cars; Vršič's traffic has no trucks. A whole race up to
// Portillo (12 AI + the player on autopilot): every car finishes and pulls up in its own slot past the line; a whole duel in the traffic
// on autopilot: both reach Portillo and the traffic keeps moving. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/caracoles.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'caracoles'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

// 1. the track: an open road, four ways to drive it, its checkpoints and climb; not a round of the big championship
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic, police), 4 checkpoints, the road 13 m wide',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic,police' && T.cpS.length === 4 && T.w === 6.5,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, climb ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: from the Juncalillo river (~2200 m) up to Portillo (~2870 m), ~10.8 km', Math.abs(def.alt[0] - 2200) < 20 && Math.abs(def.alt[1] - 2868) < 20 && T.raceLen > 10500 && T.raceLen < 11000 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('caracoles'));

// 2. the 29 curves: in order up the road, each a real bend of the line (over 120 m round it: the 19 hairpins of the ladder 150 degrees and more,
// the bends at its top and at the north-east corner of the long traverse less), the first twenty
// between ~2275 m and ~2550 m, the last (29, the Llano La Calavera) at ~2800 m; their altitudes as the road's own
{
  const cv = def.curves || [], turn = cv.map(([d]) => { const a = T.idx(T.startS + d - 60), b = T.idx(T.startS + d + 60); let s = 0; for (let i = a; i < b; i++) s += wrap(T.hd[i + 1] - T.hd[i]); return s; });
  const alt = cv.map(([d]) => T.altAt(T.hy[T.idx(T.startS + d)]));
  const order = cv.every((c, k) => !k || c[0] > cv[k - 1][0] + 50), bends = turn.every((a, k) => Math.abs(a) > 0.75 && Math.sign(a) === cv[k][2]);
  const hair = turn.slice(0, 19).filter(a => Math.abs(a) > 2.6).length, own = cv.every((c, k) => Math.abs(c[1] - alt[k]) < 3);
  check('curves: 29, in order up the road, each a bend the way its sign says (19 hairpins on the ladder)', cv.length === 29 && order && bends && hair === 19,
    `${cv.length} curves, turns ${turn.map(a => Math.round(a * 57.3)).join(' ')}`);
  check('curves: the first twenty from ~2275 m to ~2560 m, the 29th at ~2800 m, each sign\'s altitude the road\'s', Math.abs(alt[0] - 2276) < 15 && Math.abs(alt[19] - 2560) < 15 && Math.abs(alt[28] - 2795) < 15 && own,
    `curve 1 ${Math.round(alt[0])} m, curve 20 ${Math.round(alt[19])} m, curve 29 ${Math.round(alt[28])} m`);
  check('curves: the HUD and the commentator know them (Curva 1 .. Curva 29, the viewpoint at 17, Portillo at the finish)', T.names.filter(q => /^Curva \d+/.test(q.n)).length === 29 && T.names.some(q => q.n === 'Curva 17 · Mirador' && q.say) && /^Portillo/.test(T.names[T.names.length - 1].n),
    T.names.length + ' places');
  // the climb is on the legs: the grade through the hairpins' apexes (+-12 m) lower than on the legs between them; nowhere steeper than ~13 %
  let gin = 0, nin = 0, gout = 0, nout = 0, gmax = 0;
  const near = (s) => cv.slice(0, 19).some(([d]) => Math.abs(s - T.startS - d) < 12), far = (s) => cv.slice(0, 19).every(([d]) => Math.abs(s - T.startS - d) > 45);
  for (let i = T.idx(T.startS + cv[0][0] - 60); i < T.idx(T.startS + cv[18][0] + 60); i++) { const s = i * T.ds, g = T.grade[i]; gmax = Math.max(gmax, g); if (near(s)) { gin += g; nin++; } else if (far(s)) { gout += g; nout++; } }
  check('grades: the hairpins of the ladder flatter than its legs, nowhere steeper than ~13 %', gin / nin < 0.75 * gout / nout && gmax < 0.135,
    `through the hairpins ${(gin / nin * 100).toFixed(1)} %, on the legs ${(gout / nout * 100).toFixed(1)} %, steepest ${(gmax * 100).toFixed(1)} %`);
}

// 3. the galleries: the barriers close in to the gallery's wall and pillars (1.6 m past the road's edges), wider again before and after
{
  const G = def.galleries || [], ins = [], outs = [];
  for (const [a, b] of G) { for (let s = a + 5; s < b - 5; s += 10) { const i = T.idx(T.startS + s); ins.push(Math.max(T.bl[i], T.br[i])); }
    for (const s of [a - 60, b + 60]) { const i = T.idx(T.startS + s); outs.push(Math.min(T.bl[i], T.br[i])); } }
  check('galleries: two over the road, the barriers at their walls inside (w + 1.6 m), farther out before and after', G.length === 2 && ins.every(v => Math.abs(v - (T.w + 1.6)) < 0.01) && outs.every(v => v > T.w + 3),
    `${G.length} galleries, ${G.map(([a, b]) => Math.round(b - a) + ' m').join(' + ')}; inside ${Math.max(...ins).toFixed(2)} m, outside ${Math.min(...outs).toFixed(2)} m`);
}

// 4. the open road's traffic: trucks and coaches outnumber the cars, on their own halves of the road; Vršič's traffic has none
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  const V = new C.Track(C.TRACKS.find(x => x.id === 'vrsic')), dv = new C.Race(V, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 }));
  Math.random = orig;
  const trucks = tf.veh.filter(v => v.p === 5), cars = tf.veh.filter(v => v.kind === 0), big = tf.veh.filter(v => v.kind === 2);
  const sides = trucks.every(v => v.d * v.dir > 1.5 && Math.abs(v.d) < T.w - 0.8 && v.len > 16 && v.mass > 20000);
  check('traffic: the trucks (16.5 m, on their own half of the road both ways) and the coaches outnumber the cars; Vršič has no trucks',
    trucks.length >= 15 && big.length > cars.length * 0.8 && trucks.some(v => v.dir > 0) && trucks.some(v => v.dir < 0) && sides && !dv.tf.veh.some(v => v.p === 5),
    `${tf.veh.length} vehicles: ${trucks.length} trucks, ${big.length - trucks.length} coaches, ${cars.length} cars, ${tf.veh.filter(v => v.kind === 1).length} vans, ${tf.veh.filter(v => v.kind === 4).length} cyclists`);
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

// 6. a whole race up to Portillo on autopilot: every car finishes, then pulls up in its own slot past the line and stays there
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({})), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 900 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
  }
  for (let s = 0; s < 120 * 30; s++) { Math.random = seeded(90000 + s); C.aiControl(P, r, DT); r.step(DT); }   // (30 s more: the last ones pull up)
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishPos - b.finishPos);
  check('race: all 13 cars reach Portillo', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot (70 m on, 9 m apart, both sides in turn)', slots.every((p, k) => p.parked && p.v < 0.3 && Math.abs(p.s - (70 + 9 * k)) < 4 && Math.sign(p.d) === (k % 2 ? -1 : 1)),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach Portillo, nobody on foot knocked down, the traffic keeps moving
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), P = r.player; r.start();
  let t = 0, k = 0, standMax = 0; const stand = new Map();
  while (t < 900 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(7000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
    if (k % 60 === 0) for (const v of r.tf.veh) { const w = v.v < 0.3 && v.st === 0 ? (stand.get(v) || 0) + 0.5 : 0; stand.set(v, w); standMax = Math.max(standMax, w); }
  }
  Math.random = orig;
  const ev = r.tf, hits = r.cars.reduce((a, c) => a + (c.hitPeople || 0), 0);
  check('duel: both reach Portillo through the trucks, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
    `${r.cars.filter(c => c.finished).length}/2 in ${t.toFixed(0)} s, people hit ${hits}, longest stand ${standMax.toFixed(1)} s, ${ev.veh.length} vehicles`);
}

// 8. the medal times of the time trial (dry and wet): gold < silver < bronze, the rain slower; gold is the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player; r.start();
  let t = 0, k = 0; while (!P.finished && t < 900) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01', asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s, autopilot ${P.finishTime ? P.finishTime.toFixed(1) : '-'} s`);
  const Z = M.winter; check('winter medals: gold < silver < bronze, in winter and in the snow; slower than the summer\'s, the snow slowest', !!Z && asc(Z.cs) && asc(Z.wet.cs) && Z.cs[0] > M.cs[0] && Z.wet.cs[0] >= Z.cs[0] && Z.wet.cs[0] > M.wet.cs[0], Z ? `winter ${Z.cs.join('/')} s, snow ${Z.wet.cs.join('/')} s` : 'no winter medals');
}

// 9. the rail before a hill (the user's decision of 24. 12. 2026, docs/ograja-hrib.md: »Da«, with the rail the unseen wall goes too; the second
// one, »B«: the unseen wall goes on the banks without a rail too, 6 more stretches and the 16's longer ends, 22 and 1468 m in all; »B«: a car
// held with the throttle against the soft limit slides back down to the road, def.hillBack, not stuck there until put back): on the
// stretches where a slope rises right behind the barrier line (def.hills, tools/caracoles-hribi.mjs)
// the car drives up into the slope (Track.hill: the ground under its wheels, the soft limit where the slope is 2 m high), no knock against a
// wall; just before such a stretch the rail and its wall as they were. (The world's side: tests/browser/world.test.mjs.)
{
  const H = T.hill, on = (sR, si) => !!(H && H.on[si][T.idx(T.startS + sR)]), len = (si) => H ? H.on[si].reduce((a, b) => a + b, 0) * T.ds : 0;
  const runs = (si) => { const a = []; if (H) for (let i = 0; i < T.N;) { if (!H.on[si][i]) { i++; continue; } let j = i; while (j < T.N && H.on[si][j]) j++; a.push([Math.round(i * T.ds - T.startS), Math.round((j - i) * T.ds)]); i = j; } return a; };
  const POPIS = [[[1940, 1990], [2252, 2296], [2570, 2634], [2866, 2942], [3264, 3328], [3722, 3800], [4208, 4284], [8012, 8078], [8248, 8284], [8328, 8382], [9020, 9070]], [[1780, 1842], [2116, 2174], [2418, 2502], [2710, 2784], [3052, 3134], [3486, 3552], [5106, 5178], [8120, 8192], [8454, 8496], [8562, 8676], [9164, 9248]]];   // (tools/caracoles-hribi.mjs --stats: the 22 stretches, m after the start, left and right; the first decision's 16 (docs/ograja-hrib.md) within them)
  const hit = (si) => POPIS[si].every(([a, b]) => on((a + b) / 2, si) && on(a + 4, si) && on(b - 4, si)) && runs(si).every(([s0, l]) => POPIS[si].some(([a, b]) => s0 >= a - 4 && s0 + l <= b + 6));
  check('hills: the 22 stretches of the list, 11 left and 11 right, and no other; none on the bridge, in the galleries, before the start or past the finish',
    !!H && runs(0).length === 11 && runs(1).length === 11 && hit(0) && hit(1) && !on(318, 0) && !on(318, 1) && !on(7000, 0) && !on(7000, 1) && len(0) + len(1) > 1400 && len(0) + len(1) < 1540,
    H ? `left ${runs(0).length} (${len(0).toFixed(0)} m), right ${runs(1).length} (${len(1).toFixed(0)} m)` : 'no hills');
  check('hills: the soft limit past the barrier line 0.5 to 5 m at each stretch\'s deepest, down to the line at its ends', !!H && [0, 1].every(si => runs(si).every(([s0, l]) => { const i0 = T.idx(T.startS + s0), n = Math.round(l / T.ds); let m = 0; for (let k = 0; k < n; k++) m = Math.max(m, H.lim[si][i0 + k]);
    return m > 0.5 && m <= 5 && H.lim[si][i0] < 0.2 && H.lim[si][i0 + n - 1] < 0.2; })), H ? [0, 1].map(si => runs(si).map(([s0, l]) => { const i0 = T.idx(T.startS + s0), n = Math.round(l / T.ds); let m = 0; for (let k = 0; k < n; k++) m = Math.max(m, H.lim[si][i0 + k]); return m.toFixed(1); }).join(' ')).join(' | ') + ' m' : '');
  const drive = (sR, side, deg, v, secs, thr) => {
    const orig = Math.random; Math.random = seeded(7);
    const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player, i = T.idx(T.startS + sR), bar = side > 0 ? T.br[i] : T.bl[i], off = side * (bar - 2.5), h = T.hd[i] + side * deg * Math.PI / 180;
    P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, {}); P.sPrev = P.q.s; P.dist = sR; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; r.start();
    const si = side > 0 ? 1 : 0, q2 = {}, win = []; let past = -9, over = -9, lift = 0, resc = null, stuck = 0, slid = 0, down = null, gS = 0, back = null, wall = 0, dmg = 0, roll = 0, inHill = false, g10 = 0, end = null;
    for (let t = 0; t < secs && !resc && back == null && end == null; t += DT) {
      P.inThr = thr || 0.3; P.inBrk = 0; P.inSteer = 0; P.inHand = 0; r.step(DT);
      win.push([P.vx, P.vz]); if (win.length > 13) win.shift(); if (win.length === 13) g10 = Math.max(g10, Math.hypot(win[12][0] - win[0][0], win[12][1] - win[0][1]) / (12 * DT) / 9.81);
      if (!H.on[si][P.q.i] || !H.on[si][Math.min(T.N - 1, P.q.i + 3)]) { end = t; break; }   // (along the road to the hill's end: a wall stands there, drawn)
      const q = P.q, ry = T.elevAt(q.s, {}).y, ch = Math.cos(P.h), sh = Math.sin(P.h); lift = Math.max(lift, P.y - ry);
      let deep = -9; for (const [cx, cz] of P.corners) { const qq = T.query(P.x + cx * ch - cz * sh, P.z + cx * sh + cz * ch, q.i, q2); if (Math.sign(qq.d) !== side) continue;
        const o = Math.abs(qq.d) - (side > 0 ? qq.br : qq.bl), b = Math.min(T.N - 1, qq.a + 1); deep = Math.max(deep, o); if (o > 0) over = Math.max(over, o - (H.lim[si][qq.a] + (H.lim[si][b] - H.lim[si][qq.a]) * qq.t)); }
      past = Math.max(past, deep); if (deep > 0) inHill = true;
      wall = Math.max(wall, P.hitWall || 0); dmg = Math.max(dmg, +P.dmg || 0, (P.dz || []).reduce((a, x) => a + (+x || 0), 0), (P.dents || []).length, P.flat ? 1 : 0); if (P.rl) roll = 1;
      stuck = Math.max(stuck, P.stuckT); if (P.hl && P.hl.bs > 0) { if (!slid) win.length = 0; slid = 1; if (win.length === 13) gS = Math.max(gS, Math.hypot(win[12][0] - win[0][0], win[12][1] - win[0][1]) / (12 * DT) / 9.81); }   // (slid: let go by the soft limit, hillBack; gS: the hardest 0.1 s of the slide)
      if (slid && down == null && deep <= 0.05) down = t;   // (down: every corner back within the barrier line)
      if (inHill && lift > 0.3 && P.y - ry < 0.05) back = t;
      if (P.stuckT > 2.5) { r.rescue(P); r.step(DT); resc = { d: P.q.d, dy: P.y - T.elevAt(P.q.s, {}).y }; } }
    Math.random = orig; return { past, over, lift, resc, back, wall, dmg, roll, g10, end, stuck, slid, down, gS, vEnd: Math.hypot(P.vx, P.vz) };
  };
  if (H) {
    const all = [], f = (x, k) => x.toFixed(k == null ? 1 : k);
    for (const [sR, side, where] of [[2598, -1, '2598 m left'], [3510, 1, '3510 m right'], [8150, 1, '8150 m right'], [1811, 1, '1811 m right (no rail stood there)'], [8045, -1, '8045 m left (no rail)'], [8619, 1, '8619 m right (no rail)']]) for (const v of [10, 20, 30]) for (const deg of [10, 30, 60]) all.push(Object.assign(drive(sR, side, deg, v, 6), { where, v, deg }));
    const worst = (k) => all.reduce((a, x) => x[k] > a[k] ? x : a), say = (x) => `${x.where}, ${x.v} m/s at ${x.deg}°`;
    check('hills: driven into the slope (six places, three of them where no rail stood, 10/20/30 m/s, 10/30/60°) a car goes past the barrier line and up, never past the soft limit',
      all.every(x => x.past > 0.5 && x.over < 0.05 && x.lift > 0.1), `the least past ${f(all.reduce((a, x) => Math.min(a, x.past), 9), 2)} m, the least lifted ${f(all.reduce((a, x) => Math.min(a, x.lift), 9), 2)} m (${say(all.reduce((a, x) => x.lift < a.lift ? x : a))}), the most over the limit ${f(worst('over').over, 3)} m (${say(worst('over'))})`);
    check('hills: no wall there (no knock, no damage) and never rolled over', all.every(x => x.wall === 0 && x.dmg === 0 && !x.roll), `wall ${f(worst('wall').wall)} m/s (${say(worst('wall'))}), damage ${f(worst('dmg').dmg)}`);
    check('hills: never a stop at once (at 30 m/s and 60° at most 25 g over 0.1 s: a steep cut, no car drives up it; else at most 12 g)', all.every(x => x.g10 <= (x.v === 30 && x.deg === 60 ? 25 : 12)),
      `the hardest ${f(worst('g10').g10)} g (${say(worst('g10'))})` + all.filter(x => x.g10 > (x.v === 30 && x.deg === 60 ? 25 : 12)).map(x => `; over: ${f(x.g10)} g (${say(x)})`).join(''));
    check('hills: the car comes back down onto the road, drives on along the slope to its end or still rolls at 6 s; never stuck against the limit and put back',
      all.every(x => !x.resc && x.stuck < 2.5 && (x.back != null || x.end != null || x.vEnd > 1)),
      `back ${all.filter(x => x.back != null).length}, to its end ${all.filter(x => x.end != null).length}, rolling ${all.filter(x => x.back == null && x.end == null && !x.resc && x.vEnd > 1).length}, put back ${all.filter(x => x.resc).length} of ${all.length}; stuck at most ${f(worst('stuck').stuck)} s (${say(worst('stuck'))})`);
    // (the slide back, def.hillBack: at every stretch's middle, 20 m/s at 60° into the slope, the throttle held at 0.3 and full: where the soft limit
    // holds the car it lets go after a moment and the car slides back down, every corner within the barrier line again, with no jolt)
    const held = []; for (const si of [0, 1]) for (const [s0, l] of runs(si)) for (const thr of [0.3, 1]) held.push(Object.assign(drive(s0 + l / 2, si ? 1 : -1, 60, 20, 6, thr), { where: `${Math.round(s0 + l / 2)} m ${si ? 'right' : 'left'}, throttle ${thr}`, v: 20, deg: 60 }));
    const wH = (k) => held.reduce((a, x) => x[k] > a[k] ? x : a), sl = held.filter(x => x.slid);
    check('hills: held with the throttle against the soft limit (all 22 stretches, throttle 0.3 and full) the car slides back down to the road: never stuck and put back, never past the limit, no knock',
      held.every(x => !x.resc && x.stuck < 2.5 && x.over < 0.05 && x.wall === 0 && x.dmg === 0 && !x.roll) && sl.length >= 10 && sl.every(x => x.down != null || x.back != null || x.end != null),
      `slid back ${sl.length} of ${held.length}, down onto the road ${sl.filter(x => x.down != null || x.back != null).length}; stuck at most ${f(wH('stuck').stuck)} s (${say(wH('stuck'))})`);
    check('hills: the slide back is no jolt (at most 1 g over 0.1 s)', sl.every(x => x.gS <= 1), sl.length ? `the hardest ${f(sl.reduce((a, x) => Math.max(a, x.gS), 0), 2)} g` : 'none slid');
    // (the rail that stays: 30 m before the stretch at 2570 m left no hill, the wall at the barrier line as before)
    const wall = (sR, side, deg, v) => { const orig = Math.random; Math.random = seeded(7);
      const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player, i = T.idx(T.startS + sR), bar = side > 0 ? T.br[i] : T.bl[i], off = side * (bar - 2.5), h = T.hd[i] + side * deg * Math.PI / 180;
      P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, {}); P.sPrev = P.q.s; P.dist = sR; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; r.start();
      let hitW = 0, past = -9; for (let t = 0; t < 2; t += DT) { P.inThr = 0.3; P.inBrk = 0; P.inSteer = 0; P.inHand = 0; r.step(DT); hitW = Math.max(hitW, P.hitWall || 0); past = Math.max(past, Math.abs(P.q.d) - bar); }
      Math.random = orig; return { hitW, past }; };
    const w0 = wall(2540, -1, 30, 20);
    check('hills: off a hill the barrier as it was (2540 m left, 20 m/s at 30°: a knock against the rail, the car never past it)', !on(2540, 0) && w0.hitW > 1 && w0.past < 0.3, `knock ${f(w0.hitW)} m/s, the car's centre ${f(w0.past, 2)} m past the line`);
  }
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
