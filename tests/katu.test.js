// Katu-Jaryk: the descent of the Katu-Yaryk pass (Altai), a gravel time trial DOWNHILL (def.descent): from the edge of the Ulagan plateau down
// seven hairpins and the steep traverse to the Chulyshman valley. The track (open, gravel, the altitudes falling 1242 -> 683 m, the hairpins on the
// centre line and their legs apart), the AI's braking with the slope (only on a descent: the climbs and the rally stage keep their speed
// profiles), a whole run on the autopilot (dry and in the rain), the co-driver's notes and the medal times.
//   node tests/katu.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'katu'), T = new C.Track(def);

// 1. the track: an open gravel road, a time trial down the hill; ~4.7 km from the start line to the flying finish, ~559 m lower
check('track: an open gravel road, a time trial downhill (def.descent), 4 checkpoints in order, not in the big championship',
  def.open && def.timeTrial && def.descent && def.roadSurface === 'makadam' && T.cpS.length === 4 && T.raceLen > 4500 && T.raceLen < 4800 && T.cpS.every((s, k) => k === 0 || s > T.cpS[k - 1]) && !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('katu'),
  `${Math.round(T.raceLen)} m, checkpoints ${T.cpS.map(s => Math.round(s - T.startS)).join(', ')} m`);
{
  const drop = T.hStart - T.hFinish, a0 = T.altAt(T.hStart), a1 = T.altAt(T.hFinish);
  let up = 0, gmax = 0; for (let i = T.startIdx + 1; i <= T.finishIdx; i++) { up = Math.max(up, T.hy[i] - Math.min(...T.hy.subarray(T.startIdx, i))); gmax = Math.max(gmax, -T.grade[i]); }
  check('track: the finish ~559 m below the start (1242 -> 683 m on the HUD), falling all the way, the steepest grade 20-23 %, ~12 % on average',
    drop > 550 && drop < 568 && Math.round(a0) === 1242 && Math.round(a1) === 683 && up < 0.3 && gmax > 0.2 && gmax < 0.23 && drop / T.raceLen > 0.11 && drop / T.raceLen < 0.13,
    `${drop.toFixed(1)} m down, ${Math.round(a0)} -> ${Math.round(a1)} m, never up more than ${up.toFixed(2)} m, steepest ${(gmax * 100).toFixed(1)} %, average ${(drop / T.raceLen * 100).toFixed(1)} %`);
}
{ // the seven hairpins: each turns 130-200 deg within 60 m round its place, no tighter than 10 m on the centre line; the legs of the ladder apart
  const turn = (d) => { let a = 0; for (let s = d - 30; s <= d + 30; s += T.ds) a += T.k[T.idx(T.startS + s)] * T.ds; return a * 180 / Math.PI; };
  const hp = def.hairpins.map(([d, alt, dir]) => ({ d, dir, deg: turn(d), alt, real: Math.round(T.altAt(T.hy[T.idx(T.startS + d)])) }));
  let kmax = 0; for (let i = 0; i < T.N; i++) kmax = Math.max(kmax, Math.abs(T.k[i]));
  check('track: seven hairpins at def.hairpins, each turning 130-200 deg its way, the altitude on its sign the road\'s, no bend under a 10 m radius',
    hp.length === 7 && hp.every(h => Math.abs(h.deg) > 130 && Math.abs(h.deg) < 200 && Math.sign(h.deg) === h.dir && Math.abs(h.alt - h.real) <= 2) && 1 / kmax >= 10,
    hp.map(h => `${h.d} m ${Math.round(h.deg)}° ${h.alt}/${h.real} m`).join(', ') + `; tightest radius ${(1 / kmax).toFixed(1)} m`);
  let near = 1e9, at = null; for (let i = 0; i < T.N; i += 2) for (let j = i + 30; j < T.N; j += 2) { const d = Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j]); if (d < near) { near = d; at = [i, j]; } }
  let barMin = 1e9; for (let i = 0; i < T.N; i++) barMin = Math.min(barMin, T.bl[i] - T.w, T.br[i] - T.w);
  check('track: the legs of the hairpin ladder at least 20 m apart (60 m or more along the road), a barrier on every side past the road\'s edge',
    near >= 20 && barMin >= 3, `nearest legs ${near.toFixed(1)} m apart (at ${at.map(i => Math.round(i * T.ds - T.startS)).join(' / ')} m), barriers at least ${barMin.toFixed(2)} m past the edge`);
}

// 2. the AI's braking on the descent: the slope's pull in its speed profile (the same as the closed circuits' def.gradeForce), only on a descent
{
  const flat = new C.Track(Object.assign({}, def, { descent: false })), a = T.speedProfile(C.CSK.aiLatA, C.CSK.aiBrakeA, 85, C.CSK.aiWmax), b = flat.speedProfile(C.CSK.aiLatA, C.CSK.aiBrakeA, 85, C.CSK.aiWmax);
  let lower = 0, higher = 0, most = 0; for (let i = 0; i < T.N; i++) { if (a[i] < b[i] - 0.01) lower++; if (a[i] > b[i] + 1e-6) higher++; most = Math.max(most, b[i] - a[i]); }
  check('AI: on the descent it brakes earlier for the bends (the slope pulls), never later; the other descents are Ngorongoro\'s crater road, Sa Calobra\'s road down to the sea and Porto Moniz\'s road down to the town by the sea',
    lower > 200 && !higher && most > 1 && C.TRACKS.filter(d => d.descent).map(d => d.id).sort().join() === 'katu,ngorongoro,portomoniz,sacalobra', `${lower} samples slower, ${higher} faster, up to ${(most * 3.6).toFixed(1)} km/h; descents: ${C.TRACKS.filter(d => d.descent).map(d => d.id).join()}`);
}

// 3. a whole run on the autopilot (the stock rally car, as the medal times were set): to the flying finish without a rescue or a wall; in the rain
// slower, in winter (the snow on the gravel) slower still; the splits in order
const run = (rain, winter) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain, winter: !!winter, tt: true });
    r.start(); const P = r.player; let t = 0, k = 0, walls = 0, resc = 0, vmax = 0;
    while (t < 400 && !P.finished) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.hitWall > 3) walls++; P.hitWall = 0; vmax = Math.max(vmax, P.speed); if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    return { r, P, walls, resc, vmax, alone: r.cars.length === 1 && r.timeTrial };
  } finally { Math.random = orig; }
};
{
  const d = run(0), w = run(1), g = def.medals.cs[0] / 1.01, gw = def.medals.wet.cs[0] / 1.01;
  check('run: the player alone, to the flying finish on the autopilot, no rescue, no wall; within 1.5 % of the gold medal\'s base',
    d.alone && d.P.finished && !d.resc && !d.walls && Math.abs(d.P.finishTime / g - 1) < 0.015 && d.P.splits.length === 4 && d.P.splits.every((s, k) => k === 0 || s > d.P.splits[k - 1]),
    `${d.P.finishTime && d.P.finishTime.toFixed(2)} s (gold ${def.medals.cs[0]} s), splits ${d.P.splits.map(s => s.toFixed(1)).join(' / ')}, ${d.resc} rescues, ${d.walls} walls, top ${(d.vmax * 3.6).toFixed(0)} km/h`);
  check('run in the rain: to the finish, no rescue, 14-26 % slower than in the dry (wet gravel: a third less grip, docs/dez-sneg.md), within 1.5 % of the wet gold\'s base',
    w.P.finished && !w.resc && w.P.finishTime / d.P.finishTime > 1.14 && w.P.finishTime / d.P.finishTime < 1.26 && Math.abs(w.P.finishTime / gw - 1) < 0.015,
    `${w.P.finishTime && w.P.finishTime.toFixed(2)} s (${((w.P.finishTime / d.P.finishTime - 1) * 100).toFixed(1)} % slower, gold ${def.medals.wet.cs[0]} s), ${w.resc} rescues`);
  const z = run(0, 1), gz = def.medals.winter.cs[0] / 1.01;
  check('run in winter (snow on the gravel, docs/dez-sneg.md): to the finish, no rescue, slower than in the rain, within 1.5 % of the winter gold\'s base',
    z.P.finished && !z.resc && z.P.finishTime > w.P.finishTime && Math.abs(z.P.finishTime / gz - 1) < 0.015,
    `${z.P.finishTime && z.P.finishTime.toFixed(2)} s (gold ${def.medals.winter.cs[0]} s), ${z.resc} rescues`);
}

// 4. the co-driver (a gravel descent reads its notes as a rally stage does): every hairpin called, in order, the last call to the finish
{
  const N = T.paceNotes(), txt = N.map(c => c.text), hairs = txt.reduce((a, t) => a + (t.match(/hairpin (left|right)/g) || []).length, 0);
  check('co-driver: calls in order within the run, the seven hairpins called, the last call to the finish',
    N.length > 10 && N.every((c, k) => c.s >= T.startS && c.s < T.finishS && (k === 0 || c.s > N[k - 1].s)) && hairs === 7 && /to finish$/.test(txt[txt.length - 1]),
    `${N.length} calls, ${hairs} hairpins: ${txt.filter(t => /hairpin/.test(t)).join(' | ')}`);
}

// 5. the medal times and the places
{
  const M = def.medals, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  check('medals: gold < silver < bronze, dry and wet; the rain slower', asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0], `dry ${M.cs}, wet ${M.wet.cs}`);
  const Z = M.winter; check('winter medals: gold < silver < bronze, in winter and in the snow (on the snowy gravel the rain adds nothing); slower than the summer\'s', !!Z && asc(Z.cs) && asc(Z.wet.cs) && Z.cs[0] > M.cs[0] && Z.wet.cs[0] >= Z.cs[0] && Z.wet.cs[0] > M.wet.cs[0], Z ? `winter ${Z.cs}, snow ${Z.wet.cs}` : 'no winter medals');
  const L = T.names;
  check('places: the pass, the two cliffs (OSM), the seven hairpins, the traverse and the valley, in order along the run, the commentator\'s lines at every place',
    L.length === 12 && /^Prelaz Katu-Jaryk/.test(L[0].n) && L.filter(p => /^Serpentina \d/.test(p.n)).length === 7 && L.filter(p => /^Pečine /.test(p.n)).length === 2 && /^Dolina Čulišmana/.test(L[11].n) && L.every((p, k) => k === 0 || p.d > L[k - 1].d) && L.every(p => Array.isArray(p.say) && p.say.length > 0),
    L.map(p => `${p.n} @${Math.round(p.d)}`).join(' | '));
}

// 6. no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Killar and Isuna); what is drawn still holds a car: the concrete parapet, the banks inside the hairpins, the cuts (def.rock, tools/katu-ovire.mjs)
{
  const orig = Math.random, W = T.w;
  const race = (m, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(T.startS + m), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, turn, v) => {   // off the road for up to 8 s: how far out, the hit, put back or not and how it stands then
    const { r, P } = race(m, side * (W - 1.5), side * turn, v); let out = -1e9, wall = 0, past = -1e9, jump = 0, sp = P.q.s, fall = false;
    for (let k = 0; k < 960 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; jump = Math.max(jump, Math.abs(P.q.s - sp)); sp = P.q.s; fall = fall || !!P.fall;
      if (!P.offN) { out = Math.max(out, side * P.q.d - W); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    const x0 = P.x, z0 = P.z; let back = 0; if (!P.offN && P.speed <= 2) for (let k = 0; k < 480; k++) { P.inThr = 0; P.inBrk = k < 120 || k > 140 ? 1 : 0; r.step(DT); back = Math.max(back, Math.hypot(P.x - x0, P.z - z0)); }   // (nose against a wall: it can reverse out; the brake let go once, as uphill the first press only holds the car: revNo)
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, jump, fall, put: P.offN || 0, on: Math.abs(q.d) < W && Math.cos(P.h - T.hd[q.i]) > 0.99, ok: Number.isFinite(P.x + P.z) && (P.speed > 2 || back > 2), along: sp - T.startS - m, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(m, W + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const say = (L, f) => L.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${f(x)}`).join(', ');
  const free = [[300, 1], [300, -1], [200, 1], [600, 1], [1815, 1], [2925, -1], [2900, 1], [3550, -1], [3800, -1], [4250, 1]].map(([m, sd]) => go(m, sd, 0.5, 18));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), say(free, x => x.out.toFixed(1) + ' m' + (x.wall ? ' WALL' : '')));
  const slope = [[700, 1], [950, 1], [1700, 1], [1300, -1], [4100, -1]].map(([m, sd]) => go(m, sd, 0.9, 30));   // (K1777: fast ones drove up to 6 m deep into it before they were put back)
  check('a hillside drawn 1 m and more above the road holds a car, however fast it comes; then put back on the road or able to reverse out', slope.every(x => x.wall > 0 && x.out > 10 && x.ok && !x.fall && (!x.put || x.on)), say(slope, x => x.out.toFixed(1) + ' m' + (x.wall ? '' : ' NO WALL') + (x.put ? ' put back' : '')));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [300, 700].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[900, -1], [1250, 1], [1550, -1], [2150, -1], [2550, 1], [2720, -1], [3750, 1], [4000, 1]].map(([m, sd]) => go(m, sd, 0.5, 18));
  check('what is drawn holds a car: the concrete parapet on both sides', held.every(x => x.wall > 0 && x.past < 1), say(held, x => x.past.toFixed(1) + ' m'));
  const all = []; for (let m = 15; m < T.raceLen; m += 45) for (const sd of [-1, 1]) all.push(go(m, sd, 0.8, 12));
  const wrong = all.filter(x => x.fall || !x.ok || x.jump > 30 || (x.put && !x.on));
  check('off the road anywhere along it, on both sides: no fall, never onto another leg, never stuck (put back, driving on, or able to reverse out)', all.length > 200 && !wrong.length, `${all.length} runs, ${all.filter(x => x.put).length} put back; ${say(wrong, x => `jump ${x.jump.toFixed(0)} along ${x.along.toFixed(0)}${x.ok ? '' : ' STUCK'}`)}`);
  // def.rock against the material data of the barriers (js/data/ograje.js, from world.barKind): every sample of the parapet is held on its line
  let par = 0, off = 0; for (const [k, O, B] of [[0, T.ogl, T.bl], [1, T.ogr, T.br]]) for (let i = 1; i < T.N - 2; i++) if (O[i - 1] === 1 && O[i] === 1 && O[i + 1] === 1 && O[i + 2] === 1) { par++; if (!(Math.abs(T.rock[k][i] - B[i]) < 0.8)) off++; }
  check('def.rock follows the parapet drawn (js/data/ograje.js; after a change of the world: tools/katu-ovire.mjs)', par > 1500 && off === 0, `${par} samples, ${off} off`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
