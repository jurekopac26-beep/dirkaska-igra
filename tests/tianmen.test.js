// Tianmen: the upper half of the road of 99 bends up Tianmen Mountain, an open road with four ways to drive it on one card, as Vršič and
// Los Caracoles (def.modes: the race, the time trial, the race and the duel in the traffic). The road: the real line up the
// numbered bends 54 to 99 (def.curves, numbered from the foot of the road as its name has them), each a bend the way its sign says, the
// climb on the legs between the hairpins (the hairpins flatter), the loop at bend 90 where the road crosses itself on a bridge (Track.cross:
// an open road may have one too), the race no longer than 5 km (since 15. 11. 2026 from the straight past
// bend 61, the bends before it behind the start). The open road's traffic is its own mix (def.traffic): the scenic area's
// buses and vans outnumber the cars, no trucks. A whole race up to the cave (12 AI + the player on autopilot): every car finishes and pulls
// up in its own slot past the line, none snaps from one level of the loop to the other; a whole duel in the traffic on autopilot: both reach
// the cave and the traffic keeps moving. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/tianmen.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'tianmen'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const turn = (s, h) => { const a = T.idx(s - h), b = T.idx(s + h); let t = 0; for (let i = a; i < b; i++) t += wrap(T.hd[i + 1] - T.hd[i]); return t; };

// 1. the track: an open road, four ways to drive it, its checkpoints and climb, at most 5 km; not a round of the big championship
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 9 m wide',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 4.5,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, climb ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: from the straight past bend 61 (~791 m) up to the square below Tianmen Cave (~1218 m), 4.1-4.4 km', Math.abs(def.alt[0] - 791) < 20 && Math.abs(def.alt[1] - 1218) < 20 && T.raceLen > 4100 && T.raceLen <= 4400 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('tianmen'));

// 2. the bends: 54 to 99 in order up the road (99 just past the finish), each a bend the way its sign says (12 degrees or more within 20 m
// of the sign's spot), the hairpins among them; their altitudes as the road's own; the HUD and the commentator know them
{
  const cv = def.curves || [], tn = cv.map(([d]) => turn(T.startS + d, 20)), wide = cv.map(([d]) => turn(T.startS + d, 60));
  const alt = cv.map(([d]) => T.altAt(T.hy[T.idx(T.startS + d)]));
  const order = cv.every((c, k) => !k || (c[0] > cv[k - 1][0] + 20 && c[3] === cv[k - 1][3] + 1)), bends = tn.every((a, k) => Math.sign(a) === cv[k][2] && Math.abs(a) > 0.2);
  const hair = wide.filter(a => Math.abs(a) > 2.6).length, own = cv.every((c, k) => Math.abs(c[1] - alt[k]) < 3);
  check('bends: 54 to 99, in order up the road, each a bend the way its sign says; 12 or more hairpins among them', cv.length === 46 && cv[0][3] === 54 && cv[45][3] === 99 && order && bends && hair >= 12,
    `${cv.length} bends, ${hair} hairpins, turns ${tn.map(a => Math.round(a * 57.3)).join(' ')}`);
  check('bends: 54 to 98 before the finish, 99 just past it; each sign\'s altitude the road\'s', cv[44][0] < T.raceLen && cv[45][0] > T.raceLen && own,
    `bend 54 ${Math.round(alt[0])} m, bend 98 ${Math.round(alt[44])} m, bend 99 ${Math.round(alt[45])} m`);
  check('bends: the HUD and the commentator know them (Ovinek 62 .. Ovinek 98 past the start, the loop, the cave at the finish)', T.names.filter(q => /^Ovinek \d+ · /.test(q.n)).length === 37 && /^Ovinek 62 /.test(T.names[0].n) && T.names.some(q => q.n === 'Zanka' && q.say) && /^Tianmenska jama/.test(T.names[T.names.length - 1].n),
    T.names.length + ' places');
  // the climb is on the legs: the grade through the hairpins' apexes (+-10 m) lower than on the legs between them; nowhere steeper than ~12.5 %
  const hp = cv.filter((c, k) => Math.abs(wide[k]) > 2.6).map(c => c[0]);
  let gin = 0, nin = 0, gout = 0, nout = 0, gmax = 0;
  for (let i = T.idx(T.startS); i < T.idx(T.finishS); i++) { const d = i * T.ds - T.startS, g = T.grade[i]; gmax = Math.max(gmax, g); if (hp.some(h => Math.abs(d - h) < 10)) { gin += g; nin++; } else if (hp.every(h => Math.abs(d - h) > 45)) { gout += g; nout++; } }
  check('grades: the hairpins flatter than the legs, nowhere steeper than ~12.5 %', gin / nin < 0.9 * gout / nout && gmax < 0.125,
    `through the hairpins ${(gin / nin * 100).toFixed(1)} %, on the legs ${(gout / nout * 100).toFixed(1)} %, steepest ${(gmax * 100).toFixed(1)} %`);
}

// 3. the loop at bend 90: the road crosses itself, the bridge 8 m or more over the road below, the barriers at the parapets and the walls
{
  const X = T.cross[0], dLo = X ? X.lo * T.ds - T.startS : 0, dUp = X ? X.up * T.ds - T.startS : 0, b90 = (def.curves || []).find(c => c[3] === 90);
  check('loop: one crossing on two levels, the lower road at bend 90, the bridge ~100 m on, 8 m or more over it', T.cross.length === 1 && b90 && Math.abs(dLo - b90[0]) < 60 && dUp - dLo > 80 && dUp - dLo < 130 && X.dy > 8,
    X ? `lower road ${dLo.toFixed(0)} m, bridge ${dUp.toFixed(0)} m after the start line, gap ${X.dy.toFixed(1)} m` : 'none');
  const iu = X ? Math.round(X.up) : 0, il = X ? Math.round(X.lo) : 0;
  check('loop: parapets on the bridge 3 m from the road, the walls under it 3.4 m', X && Math.abs(T.bl[iu] - T.w - 3) < 0.05 && Math.abs(T.br[iu] - T.w - 3) < 0.05 && Math.abs(T.bl[il] - T.w - 3.4) < 0.05 && Math.abs(T.br[il] - T.w - 3.4) < 0.05,
    X ? `bridge ${(T.bl[iu] - T.w).toFixed(2)} / ${(T.br[iu] - T.w).toFixed(2)} m, under it ${(T.bl[il] - T.w).toFixed(2)} / ${(T.br[il] - T.w).toFixed(2)} m` : '');
  // the legs of the ladder: the barriers of one leg never reach the next (the line pushed apart where the real legs lie closer)
  let worst = 1e9;
  for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const d = Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j]); if (d > 40) continue;
    if (X && Math.abs(i - X.lo) * T.ds < 110 && Math.abs(j - X.up) * T.ds < 110) continue;
    const ui = (T.px[j] - T.px[i]) * T.nx[i] + (T.pz[j] - T.pz[i]) * T.nz[i], bi = ui > 0 ? T.br[i] : T.bl[i], uj = (T.px[i] - T.px[j]) * T.nx[j] + (T.pz[i] - T.pz[j]) * T.nz[j], bj = uj > 0 ? T.br[j] : T.bl[j];
    worst = Math.min(worst, d - bi - bj); }
  check('legs: the barriers of two legs never overlap', worst > 0, `closest gap between two legs' barriers ${worst.toFixed(2)} m`);
}

// 4. the open road's traffic: the buses and vans of the scenic area outnumber the cars, no trucks, both ways
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const buses = tf.veh.filter(v => v.kind === 2 && v.p !== 5), vans = tf.veh.filter(v => v.kind === 1), cars = tf.veh.filter(v => v.kind === 0), trucks = tf.veh.filter(v => v.p === 5);
  check('traffic: buses and vans outnumber the cars (the buses most of all), both ways, no trucks',
    buses.length > cars.length * 2 && buses.length > vans.length && vans.length > cars.length && !trucks.length && buses.some(v => v.dir > 0) && buses.some(v => v.dir < 0),
    `${tf.veh.length} vehicles: ${buses.length} buses, ${vans.length} vans, ${cars.length} cars, ${tf.veh.filter(v => v.kind === 3).length} motorbikes, ${tf.veh.filter(v => v.kind === 4).length} cyclists`);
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

// 6. a whole race up to the cave on autopilot: every car finishes, then pulls up in its own slot past the line and stays there; through the
// loop every car keeps to its own level (its height always the road's under it)
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({})), P = r.player; r.start();
  let t = 0, k = 0, resc = 0, snap = 0;
  while (t < 900 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
    if (k % 30 === 0) for (const c of r.cars) if (c.q.i >= 0 && !c.air && Math.abs((c.y || 0) - T.hy[c.q.i]) > 4) snap++;
  }
  for (let s = 0; s < 120 * 30; s++) { Math.random = seeded(90000 + s); C.aiControl(P, r, DT); r.step(DT); }   // (30 s more: the last ones pull up)
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishPos - b.finishPos);
  check('race: all 13 cars reach the cave, none off its own level through the loop', fin.length === 13 && !snap, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}, off level ${snap}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot (70 m on, 9 m apart, both sides in turn)', slots.every((p, k) => p.parked && p.v < 0.3 && Math.abs(p.s - (70 + 9 * k)) < 4 && Math.sign(p.d) === (k % 2 ? -1 : 1)),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach the cave, nobody on foot knocked down, the traffic keeps moving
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
  check('duel: both reach the cave through the buses, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
    `${r.cars.filter(c => c.finished).length}/2 in ${t.toFixed(0)} s, people hit ${hits}, longest stand ${standMax.toFixed(1)} s, ${ev.veh.length} vehicles`);
}

// 8. the medal times of the time trial (dry and wet): gold < silver < bronze, the rain slower; gold is the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  const run = (rain) => { const orig = Math.random; Math.random = seeded(3);
    const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1, rain })), P = r.player; r.start();
    let t = 0, k = 0; while (!P.finished && t < 900) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
    Math.random = orig; return P.finished ? P.finishTime : null; };
  const dry = run(0), wet = run(1);
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01 (dry and wet)', asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && dry && wet && Math.abs(dry * 1.01 - M.cs[0]) < 1.5 && Math.abs(wet * 1.01 - M.wet.cs[0]) < 1.5,
    `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s, autopilot ${dry ? dry.toFixed(1) : '-'} / ${wet ? wet.toFixed(1) : '-'} s`);
  const Z = M.winter; check('winter medals: gold < silver < bronze, in winter and in the snow; slower than the summer\'s, the snow slowest', !!Z && asc(Z.cs) && asc(Z.wet.cs) && Z.cs[0] > M.cs[0] && Z.wet.cs[0] >= Z.cs[0] && Z.wet.cs[0] > M.wet.cs[0], Z ? `winter ${Z.cs.join('/')} s, snow ${Z.wet.cs.join('/')} s` : 'no winter medals');
}

// the engine's echo off the limestone walls (def.echo, js/sfx.js): only under rock in the public DEM (def.far), steeper than 0.6 within 48-240 m of the
// road in at least 2 of 16 directions at every 50 m of each stretch; none on the open slope below 1000 m nor on the loop
{
  const F = def.far, b = Buffer.from(F.b64, 'base64'), fh = (x, z) => { const i = Math.round((x - F.x0) / F.cell), j = Math.round((z - F.z0) / F.cell); return i < 0 || j < 0 || i >= F.nx || j >= F.nz ? null : b[j * F.nx + i] * F.step + F.lo; };
  const walls = (d) => { const i = T.idx(T.startS + d), x = T.px[i], z = T.pz[i], y = T.hy[i]; let w = 0;
    for (let a = 0; a < 16; a++) { let up = -1e9; for (let r = 48; r <= 240; r += 48) { const h = fh(x + Math.cos(a / 16 * 2 * Math.PI) * r, z + Math.sin(a / 16 * 2 * Math.PI) * r); if (h != null) up = Math.max(up, (h - y) / r); } if (up > 0.6) w++; }
    return w; };
  const E = def.echo || [], bare = [];
  for (const [d0, d1] of E) for (let d = Math.ceil(d0 / 50) * 50; d <= Math.min(d1, T.raceLen); d += 50) if (walls(d) < 2) bare.push(d);
  const off = E.some(z => z[0] < 1000 || (z[1] > 2700 && z[0] < 3500)) || E.some(z => !(z[2] > 0 && z[2] <= 0.25));
  check('echo: def.echo only under the rock walls of the DEM, none on the open slope below 1000 m nor on the loop', E.length >= 3 && !bare.length && !off, `${E.length} stretches${bare.length ? ', no walls at ' + bare.join(', ') + ' m' : ''}`);
}

// the course flyover before the time trial (def.fly, Render.pkFly): from the start to the finish in order, each place at its numbered bend (def.curves)
// or the loop's bridge (def.loopBridge), only places named on the HUD (def.names); and the commentator's lines at 15 of those places (def.names[].say)
{
  const F = def.fly || [], mid = F.slice(1, -1), HUD = def.names.map(q => q.n.split(' · ')[0]);
  const at = (p) => p[1] === 'Zanka' ? p[0] >= def.loopBridge[0] && p[0] <= def.loopBridge[1] : def.curves.some(c => 'Ovinek ' + c[3] === p[1] && Math.abs(c[0] - p[0]) < 5);
  check('flyover: def.fly from START to CILJ in order, each place a numbered bend or the loop as on the HUD', F.length >= 5 && F[0][0] === 0 && F[0][1] === 'START' && F[F.length - 1][0] === -1 && F[F.length - 1][1] === 'CILJ'
    && mid.every((p, k) => p[0] > 0 && p[0] < T.raceLen && (!k || p[0] > mid[k - 1][0]) && HUD.includes(p[1]) && at(p)), F.map(p => p[1]).join(', '));
  const said = def.names.filter(q => q.say && q.say.length && q.say.every(l => typeof l === 'string' && l.length > 10));
  check('commentator: at least 15 named places with lines of their own (as Pikes Peak)', said.length >= 15, `${said.length} of ${def.names.length}`);
}

// the mountain above the finish as OpenStreetMap and the public heights have it (22. 12. 2026): the cave's floor 82 m over the square (1,300 and 1,218 m)
// and at the steps' top; the cliff walkway below the cave, clear of the road; the bigger cabins on the short cable car only
{
  const st = def.steps, cv = def.cave, L = def.stena || [], O = def.cabOs || [], near = (x, z) => { let d = 1e9; for (let i = 0; i < T.px.length; i++) d = Math.min(d, Math.hypot(T.px[i] - x, T.pz[i] - z)); return d; };
  check('cave: its floor at the steps\' top, 82 m over the square', Math.abs(st.y[1] - st.y[0] - 82) < 1 && Math.abs(cv.y - st.y[1]) < 1, `${(st.y[1] - st.y[0]).toFixed(1)} m`);
  let len = 0, dmin = 1e9; for (let i = 0; i < L.length; i += 2) { dmin = Math.min(dmin, near(L[i], L[i + 1])); if (i) len += Math.hypot(L[i] - L[i - 2], L[i + 1] - L[i - 1]); }
  check('cliff walkway: as long as on the map (~290 m), nowhere near the road', Math.abs(len - 289) < 8 && dmin > 60, `${len.toFixed(0)} m, ${dmin.toFixed(0)} m from the road`);
  check('cable cars: people in a cabin for each of them', O.length === (def.cables || []).length && O.every(o => o >= 0 && o <= 40), O.join(', '));
  const B = def.streams || [], by = B.map(b => { let d = 1e9; for (let i = 2; i < b.length; i += 2) for (let k = 0; k <= 10; k++) d = Math.min(d, near(b[i - 2] + (b[i] - b[i - 2]) * k / 10, b[i - 1] + (b[i + 1] - b[i - 1]) * k / 10)); return d; });
  check('streams: the three of the map', B.length === 3 && B.every(b => b.length >= 6 && b.length % 2 === 0 && b.every(Number.isFinite)), by.map(d => d.toFixed(0) + ' m').join(', ') + ' from the road');
  // how far beyond the barrier (0: between the barriers, as vrNear().dd in js/world-vrsic.js) and at what metre; the water is drawn from 1.6 m on
  const past = (x, z) => { let q = 1e9, m = 0; for (let i = 0; i < T.px.length; i++) { const dx = x - T.px[i], dz = z - T.pz[i]; if (Math.abs(dx) > 64 || Math.abs(dz) > 64) continue;
    const lat = dx * T.nx[i] + dz * T.nz[i], d = Math.max(0, Math.hypot(lat, Math.max(0, Math.abs(dx * T.tx[i] + dz * T.tz[i]) - T.ds)) - (lat > 0 ? T.br[i] : T.bl[i])); if (d < q) { q = d; m = i * T.ds - T.startS; } } return [q, m]; };
  const C = (def.obcestje || {}).culv || [], ends = C.flatMap(c => [[c[0], c[1]], [c[2], c[3]]]), at = [], open = [];
  for (const b of B) { let was = null; for (let i = 2; i < b.length; i += 2) { const n = Math.ceil(Math.hypot(b[i] - b[i - 2], b[i + 1] - b[i - 1]) / 0.25); for (let k = 0; k < n; k++) {
    const x = b[i - 2] + (b[i] - b[i - 2]) * k / n, z = b[i - 1] + (b[i + 1] - b[i - 1]) * k / n, [q, m] = past(x, z), under = q < 1.6;
    if (was !== null && under !== was) { at.push(m); if (!ends.some(e => Math.hypot(e[0] - x, e[1] - z) < 3)) open.push(m.toFixed(0) + ' m'); } was = under; } } }
  check('streams: under the road only through a culvert, one of its ends where the water goes in and where it comes out', at.length >= 4 && !open.length,
    `${at.length} mouths at ${at.map(m => m.toFixed(0)).join(', ')} m${open.length ? ', no culvert at ' + open.join(', ') : ''}`);
  check('culverts: the ends made for the third stream past the barriers', C.length === 4 && ends.slice(4).every(e => past(e[0], e[1])[0] >= 1), ends.slice(4).map(e => past(e[0], e[1])[0].toFixed(1) + ' m').join(', '));
}

// no invisible fence (K1734, the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on Killar and
// Isuna), over a drop too (it never falls); what is drawn still holds a car: the rails, the concrete, the bridge's parapets (def.rock, tools/tianmen-ovire.mjs)
{
  // [metres after the start line, side]: free (two of them over the deep drops left of the start and the finish), and drawn
  const FREE = [[-25, -1], [1125, 1], [4235, -1], [4260, -1], [4260, 1]];
  const HELD = [[0, -1], [4185, -1], [60, -1], [450, 1], [1500, 1], [2100, -1], [3325, -1], [3325, 1], [4185, 1]];
  const orig = Math.random;
  const race = (m, d, a, v, car) => {   // the player alone, its middle d metres right of the road's middle, turned by a from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS.find(x => x.id === car) || C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(T.startS + m), h = T.hd[i] + a; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, a, v) => {   // off the road for up to 4 s: how far out, the hit, put back or not and how it stands then
    const { r, P } = race(m, side * (T.w - 1.5), side * a, v); let out = -1e9, wall = 0, past = -1e9, fell = false;
    for (let k = 0; k < 480 && !P.offN && !(wall && k > 60); k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; fell = fell || !!P.fall; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, fell, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - T.startS - m, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const say = (x) => `${x.m}${x.side > 0 ? 'R' : 'L'} ${(x.wall ? x.past : x.out).toFixed(1)} m${x.fell ? ' FELL' : ''}${x.put ? ' back' : ''}`;
  const free = FREE.map(([m, sd]) => go(m, sd, 0.8, 18));
  check('no invisible fence: off the road where nothing is drawn, no wall and no fall; put back on the road, along it, undamaged', free.every(x => !x.wall && !x.fell && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5 && x.along < 60), free.map(say).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', stand(4300, 9) === 0 && stand(4300, 11) >= 1);
  // (in the middle of the track the undrawn stretches are mostly those where the ground rises: there the slope holds the car, further out than the invisible fence did)
  const bank = [[1200, -1], [1250, -1], [2950, -1], [1735, 1]].map(([m, sd]) => go(m, sd, 0.5, 14));
  check('no barrier drawn, the ground rising by the road: the slope holds the car, past where the invisible fence stood', bank.every(x => x.wall > 0 && !x.put && !x.fell && x.past > 0.3 && x.out < 10), bank.map(say).join(', '));
  const held = HELD.map(([m, sd]) => go(m, sd, 0.5, 18));
  check('what is drawn holds a car: the rails, the black and white blocks by the start and the finish (K1877), the hairpins\' concrete, both parapets of the bridge, the walls under it, the finish\'s crowd fence', held.every(x => x.wall > 0 && !x.put && x.past < (x.m > 4170 ? 3.2 : 0.3)), held.map(say).join(', '));
  // inside a hairpin the line of the upper leg's bank ends at the middle between the legs (K1771): the car does not jump up to the upper leg's height, nor is it wedged
  // between the line's two sides (it can drive away: back, forwards or back with the wheel turned). [metres, side, angle, speed, car]
  const legs = [[320, -1, 0.25, 30, 'muscle'], [550, -1, 0.25, 30, 'kaze'], [600, -1, 0.6, 22, 'formula'], [740, 1, 0.6, 22, 'formula'], [1300, -1, 0.6, 22, 'formula'], [3030, -1, 0.45, 38, 'kaze'], [3680, 1, 0.45, 38, 'kaze']].map(([m, sd, a, v, car]) => {
    const { r, P } = race(m, sd * (T.w - 1.5), sd * a, v, car), step = (thr, brk, st, seed) => { Math.random = seeded(seed); P.inThr = thr; P.inBrk = brk; P.inSteer = st; r.step(DT); };
    let j = 0, y = P.y, away = 0; for (let k = 0; k < 600 && !P.offN; k++) { step(k < 240 ? 0.6 : 0, 0, 0, 100 + k); j = Math.max(j, Math.abs(P.y - y)); y = P.y; }
    for (const [t, br, st] of [[0, 1, 0], [1, 0, 0], [0, 1, 1]]) { const x = P.x, z = P.z; for (let k = 0; k < 360 && !P.offN; k++) step(t, br, st, 900 + k); away = Math.max(away, P.offN ? 99 : Math.hypot(P.x - x, P.z - z)); }
    Math.random = orig; return { m, sd, j, away }; });
  check('inside the hairpins: no jump up to the upper leg, the car can drive away from the bank', legs.every(x => x.j < 1.2 && x.away > 2), legs.map(x => `${x.m}${x.sd > 0 ? 'R' : 'L'} ${x.j.toFixed(2)} m, away ${x.away.toFixed(1)} m`).join('; '));
  // the line of what holds a car (def.rock) is on the barrier's line wherever a barrier is drawn (js/data/ograje.js), at most 10 m from the road's edge
  let miss = 0, nk = 0; for (const [K, A, B] of [[T.ogl, T.rock[0], T.bl], [T.ogr, T.rock[1], T.br]]) for (let i = 2; i < T.N - 2; i++) if (K[i - 1] >= 0 && K[i] >= 0 && K[i + 1] >= 0 && B[i] < T.w + 10) { nk++; if (!(A[i] > 0 && A[i] < B[i] + 0.3)) miss++; }
  check('every drawn barrier is in def.rock (tools/tianmen-ovire.mjs)', nk > 2000 && !miss, `${nk} samples, ${miss} missing`);
}
console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
