// Bathurst, Australia: the circuit on the public roads round the hill above the town (6.2 km, anticlockwise, 172 m of height
// difference, up to 16 % on the climb), the walls close to the road on the climb and over the top of the hill, the asphalt run-offs, and
// the pit lane on the LEFT of the main straight (def.pit[0] < 0: Core.Track.pitAt gives sd -1 and measures its offsets towards that side). The player
// crashes, is sent in for repairs on the autopilot and stops in the box on the left; an AI car in for tyres keeps to the lane on the left;
// a whole race with pits and fuel: every car finishes.
//   node tests/bathurst.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded, SETUPS, makeRace, stepRace, runScenario } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'bathurst'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d > T.len / 2 ? d - T.len : d; };

// 1. the track
let lo = 1e9, hi = -1e9, gmax = 0; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, T.hy[i]); hi = Math.max(hi, T.hy[i]); gmax = Math.max(gmax, Math.abs(T.grade[i])); }
check('track: a circuit named after the place, ~6.2 km, 165-180 m of height difference, the climb up to ~16 %', def.name === 'Bathurst, Avstralija' && !def.open && T.len > 6150 && T.len < 6250 && hi - lo > 165 && hi - lo < 180 && gmax > 0.13 && gmax < 0.17,
  `${def.name}, ${Math.round(T.len)} m, ${(hi - lo).toFixed(1)} m, grade ${(gmax * 100).toFixed(1)} %`);
let left = 0; for (let i = 0; i < T.N; i++) left += T.k[i];
check('track: anticlockwise (it turns left in all: Turn 1 a left at the end of the main straight)', left < 0 && T.k[T.idx(T.startS + 264)] < 0, `sum of curvature ${left.toFixed(2)}`);
const iTop = T.idx(T.startS + 2800);
check('track: the walls 1.5 m past the road over the top of the hill', Math.abs(T.bl[iTop] - T.w - 1.5) < 0.2 && Math.abs(T.br[iTop] - T.w - 1.5) < 0.2, `left ${(T.bl[iTop] - T.w).toFixed(2)} m, right ${(T.br[iTop] - T.w).toFixed(2)} m`);

// a wrecked car (golden's crash in the newer road car, slow to steer) still gets into the lane beside the wall well back at the way in, and is repaired
{ const r = runScenario(C, 'bathurst', 'car', 'cs'); check('pits: a wrecked car finds the way in beside the wall well back and is repaired', r.cover.repairs >= 1, `damage ${r.cover.dmg}, repairs ${r.cover.repairs}`); }

// the left walls that stand well back (def.walls by their own lines): as far as OpenStreetMap has them, no run-off's asphalt inside, never past the inside curve's centre
{ const bl = (m) => T.bl[T.idx(T.startS + m)], cilj = [[450, 16.6], [580, 19.8], [3930, 14.4], [5180, 31.5], [5260, 40], [5800, 32.2], [5880, 29.4]]; let ob = 0, ro = 0;
  for (let i = 0; i < T.N; i++) { if (T.k[i] < 0 && T.bl[i] > -0.95 / T.k[i]) ob++; const m = dS(i * T.ds); if (T.gravL[i] && def.walls.some(w => Array.isArray(w[3]) && w[2] < 0 && dS(T.startS + w[0]) < m - 2 && dS(T.startS + w[1]) > m + 2)) ro++; }
  check('track: the left walls of the lower part as far back as in OpenStreetMap (at most 40 m)', cilj.every(([m, o]) => Math.abs(bl(m) - o) < 1) && !ob && !ro, cilj.map(([m]) => `${m}: ${bl(m).toFixed(1)}`).join(', ') + `; folded ${ob}, run-off ${ro}`); }

// 2. the pit lane on the left of the main straight
const p0 = T.pitAt(T.startS + 0), pIn = T.pitAt(T.startS - 214), pOut = T.pitAt(T.startS + 229);
check('pit lane: on the left (sd -1), behind the left wall along the straight, open to the road where it leaves and joins',
  p0 && p0.sd === -1 && !p0.gap && Math.abs(p0.o - 15) < 0.01 && Math.abs(p0.br - T.bl[T.idx(T.startS)]) < 0.01 && pIn && pIn.gap && pOut && pOut.gap && !T.pitAt(T.startS + 300) && !T.pitAt(T.startS - 300),
  `centre ${p0 && p0.o.toFixed(1)} m, wall ${p0 && p0.wall.toFixed(1)} m`);

// 3. the player crashes and is sent in for repairs on the autopilot (golden's crash set-up): in the lane on the left, stopped in the
// player's box, repaired, out again
{
  const S = SETUPS.crash, r = makeRace(C, 'bathurst', S.opts), P = r.player, N = Math.round(S.seconds(T) / DT);
  let inPit = false, sideOk = true, stopD = null, repaired = false;
  for (let k = 0; k < N; k++) {
    stepRace(C, r, k, S.drive);
    if (P.inPit) { inPit = true; if (P.q.d > -8) sideOk = false; }
    if (P.pitState === 'repair' && stopD == null) stopD = dS(P.q.s);
    if (P.pitState === 'done') repaired = true;
  }
  check('pit stop: the player drives into the lane on the left (always left of the road), stops at its box (~-60 m) and is repaired', inPit && sideOk && stopD != null && Math.abs(stopD - def.pit[3]) < 4 && repaired,
    `in the lane ${inPit}, always left ${sideOk}, stopped at ${stopD == null ? '-' : stopD.toFixed(1)} m, repaired ${repaired}`);
}

// 4. a whole race with fuel (each AI car in once, the lane on the left), every car at the finish
{
  const orig = Math.random;
  try {
    Math.random = seeded(7);
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 3, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, fuel: true, length: 'long' });
    r.start();
    const P = r.player, stops = new Map(), izlet = new Set(); let t = 0, k = 0, right = 0, prehod = 0, pesek = 0, st = 0;
    while (t < T.len * 3 / 10 + 240 && r.cars.some(c => !c.finished)) {
      Math.random = seeded(9000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT;
      for (const c of r.cars) if (!c.finished) { st++; if (c.q.k >= 0 && Math.abs(c.q.d) > T.w + 1) { prehod++; izlet.add(c); } const G = T.sand[c.q.d > 0 ? 1 : 0], o = Math.abs(c.q.d); if (o > G[2 * c.q.a] && o < G[2 * c.q.a + 1]) pesek++; }
      for (const c of r.cars) { if (c.pitState === 'repair' && !stops.get(c)) stops.set(c, true); if (c.inPit && c.q.d > -8) right++; if (c.isPlayer && (c.stuckT > 3 || c.wrongT > 3)) r.rescue(c); }
    }
    const fin = r.cars.filter(c => c.finished).length;
    check('race with fuel: every car finishes; the cars that stop for fuel stop in the lane on the left', fin === r.cars.length && right === 0,
      `${fin}/${r.cars.length} finished, ${stops.size} stopped, ${right} steps in the lane right of the road`);
    check('the same race: no car drives into a passage in the walls; on the sand at most a slide (under 1 % of the steps)', prehod === 0 && pesek < st * 0.01, `${prehod} steps in the passages (${izlet.size} cars), ${pesek} of ${st} on the sand`);
  } finally { Math.random = orig; }
}

// 5. the sand traps inside the barriers (def.sand) and the passages in the walls of the climb (def.prehodi): one car on its own
{
  const orig = Math.random;
  try {
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 9, playerModel: C.MODELS[4], assist: 0, phys: 'cs', seed: 11, difficulty: 1, damage: 0 }), P = r.player; r.start();
    let k = 0; const step = (st, thr, brk) => { Math.random = seeded(5000 + (++k)); P.digitalSteer = false; P.inSteer = st; P.inThr = thr; P.inBrk = brk; P.inHand = 0; r.step(DT); };
    while (r.state !== 'race' && k < 2000) step(0, 0, 1);
    const put = (x, z, h, v, i) => { P.place(x, z, h); P.q = T.query(x, z, i, {}); P.y = P.py = P.roadY = T.yAt(P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; P.w = 0; P.stuckT = P.wrongT = 0; };
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V = () => P.vx * Math.cos(P.h) + P.vz * Math.sin(P.h), q = {};
    // where the car's corners are past the walls (m): 0 inside the barriers or in a passage; and its height off the ground there
    let ven = 0, skok = 0; const watch = () => { for (const [a, b] of P.corners) { const x = P.x + Math.cos(P.h) * a - Math.sin(P.h) * b, z = P.z + Math.sin(P.h) * a + Math.cos(P.h) * b;
      T.query(x, z, P.q.i, q); const bar = q.d > 0 ? q.br : q.bl, o = q.deep ? 9 : Math.abs(q.d) - bar; ven = Math.max(ven, Math.min(Math.max(0, o), q.k >= 0 ? Math.max(0, T.stubPen(q, 0, [])) : 9)); }
      skok = Math.max(skok, Math.abs(P.y - T.yAt(P.q))); };
    // sand: across each zone's middle, straight in from the road's edge at 25 m/s, braking; then back to the road under its own power
    const Z = [[290, 1], [5400, 1], [5510, -1], [5985, 1], [5920, -1], [5984, -1], [5250, -1], [5800, -1]], rs = [];
    for (const [m, sd] of Z) { const i = T.idx(T.startS + m), G = T.sand[sd > 0 ? 1 : 0], mid = (G[2 * i] + G[2 * i + 1]) / 2, a = T.query(T.px[i] + T.nx[i] * sd * mid, T.pz[i] + T.nz[i] * sd * mid, i, {});
      const kod = T.surface(a), rob = T.surface(T.query(T.px[i] + T.nx[i] * sd * (T.w + T.curbW + 0.15), T.pz[i] + T.nz[i] * sd * (T.w + T.curbW + 0.15), i, {}));
      put(a.d * T.nx[i] + T.px[i], a.d * T.nz[i] + T.pz[i], T.hd[i] + sd * 0.5, 2, i); let t = 0; ven = skok = 0;   // (standing almost still in the middle of the sand, turned away from the road)
      while (t < 25 && Math.abs(P.q.d) > T.w - 1) { const j = P.q.i, la = T.idx(P.q.s + 25), h = Math.atan2(T.pz[la] - P.z, T.px[la] - P.x); step(Math.max(-1, Math.min(1, wrap(h - P.h) * 2.5)), V() < 12 ? 0.8 : 0, 0); watch(); t += DT; }
      rs.push({ m, kod, rob, t, ven, ok: kod === 3 && rob !== 3 && t < 25 }); }
    check('sand: gravel (3) in Turn 1, the chicane (before it, both sides), before and in the last corner and the pit entry, not beside the kerb; from the middle of it a car drives itself back to the road', rs.every(x => x.ok && x.ven < 0.3), rs.map(x => `${x.m} m: ${x.kod}/${x.rob}, ${x.t.toFixed(1)} s`).join('; '));
    // the way into the pits (its wall far back, by its own line): off the road to the left at 30, 60 and 90 degrees, at 10 and 25 m/s: never as far as the garages (27.5 m, from 5999 m on) nor past the wall, and back by itself
    let gn = 0, gm = 0, gv = 0, gk = '', gu = [];
    for (let m = 5900; m <= 6030; m += 5) for (const an of [30, 60, 90]) for (const v of [10, 25]) { const i = T.idx(T.startS + m); put(T.px[i] - T.nx[i] * 3, T.pz[i] - T.nz[i] * 3, T.hd[i] - an * Math.PI / 180, v, i); ven = skok = 0; gn++;
      for (let n = 0; n < 240; n++) { step(0, 0.7, 0); for (const [a, b] of P.corners) { const x = P.x + Math.cos(P.h) * a - Math.sin(P.h) * b, z = P.z + Math.sin(P.h) * a + Math.cos(P.h) * b; T.query(x, z, P.q.i, q); const pt0 = T.pitAt(q.s), mm = q.s - T.startS;
          if (q.d < 0 && mm >= 5999 && mm < 6060 && -q.d > gm) { gm = -q.d; gk = `${Math.round(mm)} m`; } if (!(q.d < 0 && pt0)) gv = Math.max(gv, Math.abs(q.d) - (q.d > 0 ? q.br : q.bl)); } }   // (along the lane the opening into it: the garages' front counts)
      for (let n = 0; n < 240 && V() > 0.2; n++) step(0, 0, 1); let t = 0, naz = 0, sl = 0;
      while (t < 40 && Math.abs(P.q.d) > T.w - 0.5 && !P.inPit) { const la = T.idx(P.q.s + 22), h = wrap(Math.atan2(T.pz[la] - P.z, T.px[la] - P.x) - P.h);   // (towards the road; when it does not move, 2 s in reverse)
        sl = naz <= 0 && Math.abs(V()) < 0.8 ? sl + DT : 0; if (sl > 1) { naz = 2; sl = 0; } naz -= DT; const b = naz > 0; step(Math.max(-1, Math.min(1, (b ? -1 : 1) * h * 2.5)), !b && V() < 9 ? 0.7 : 0, b && V() > -5 ? 0.7 : 0); t += DT; }
      if (t >= 40) gu.push(`${m}/${an}/${v}`); }
    check('the way into the pits: off the road to the left no car gets to the garages nor past the wall, from everywhere it gets back to the road or into the lane', gm < 27.5 && gv < 0.3 && !gu.length, `${gn} hits, at most ${gm.toFixed(1)} m left (${gk}), past the wall ${gv.toFixed(2)} m, stuck ${gu.length} ${gu.slice(0, 8).join(' ')}`);
    // passages: in from the road, to the gate, and in reverse back out to the road
    const rp = [], S0 = T.stubs, pt = {};
    for (const S of S0) { T.stubPt(S.k, S.te - 2, pt); put(pt.x, pt.z, Math.atan2(pt.tz, pt.tx), 5, S.i0); ven = skok = 0; let t = 0, far = 0, on = 0, n = 0;
      while (t < 25 && far < S.L - 3.6) { T.stubPt(S.k, Math.min((P.q.k === S.k ? P.q.st : S.te) + 5, S.Lend), pt); step(Math.max(-1, Math.min(1, wrap(Math.atan2(pt.z - P.z, pt.x - P.x) - P.h) * 2.5)), V() < 5 ? 0.6 : 0, 0); watch(); t += DT; if (P.q.k === S.k) far = Math.max(far, P.q.st); n++; if ([0, 5].includes(T.surface(P.q))) on++; }
      const tin = t; while (t < 60 && !(Math.abs(P.q.d) < T.w - 0.5 && !P.q.deep)) { T.stubPt(S.k, Math.max((P.q.k === S.k ? P.q.st : S.te) - 6, 0), pt); step(Math.max(-1, Math.min(1, -wrap(Math.atan2(P.z - pt.z, P.x - pt.x) - P.h) * 2.5)), V() < -4 ? 0.3 : 0, V() > -4 ? 0.7 : 0); watch(); t += DT; }
      rp.push({ m: Math.round(S.s0), far, L: S.L, tin, t, ven, skok, on: on / n, ok: tin < 25 && t < 60 }); }
    check('passages: sixteen; into every one of them to its closed gate and in reverse back to the road, never past a wall or a fence, on the ground all the way', rp.length === 16 && rp.every(x => x.ok && x.ven < 0.3 && x.skok < 0.3), rp.filter(x => !(x.ok && x.ven < 0.3 && x.skok < 0.3)).map(x => JSON.stringify(x)).join(' ') || `slowest ${Math.max(...rp.map(x => x.t)).toFixed(1)} s, past ${Math.max(...rp.map(x => x.ven)).toFixed(2)} m, off the ground ${Math.max(...rp.map(x => x.skok)).toFixed(2)} m`);
    // the walls' ends and the gates: at every opening aimed 0, 2 and 4 m either side of its middle, at 45, 90 and 135 degrees, at 8 and 25 m/s, on the throttle for 2 s, then away: in reverse, to and fro on the lock
    let nk = 0, naj = 0, kje = '', sk = 0, ujet = [];
    for (const S of S0) for (const o of [-4, -2, 0, 2, 4]) for (const an of [45, 90, 135]) for (const v of [8, 25]) { const i = T.idx(S.sb + o - 5 / Math.tan(an * Math.PI / 180)), d = S.side * 1, h = T.hd[i] + S.side * an * Math.PI / 180;
      put(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h, v, i); ven = skok = 0; for (let n = 0; n < 240; n++) { step(0, 0.7, 0); watch(); } nk++; if (ven > naj) { naj = ven; kje = `${Math.round(S.s0)} m, ${o} m, ${an} deg, ${v} m/s`; } sk = Math.max(sk, skok);
      for (let n = 0; n < 480 && V() > 0.2; n++) { step(0, 0, 1); watch(); } const x0 = P.x, z0 = P.z; let w = 0;
      for (const [st, vz] of [[0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]]) { if (w >= 1) break; for (let n = 0; n < 24; n++) step(0, 0, 0); for (let n = 0; n < 180 && w < 1; n++) { step(st, vz ? 0 : 0.6, vz ? 1 : 0); watch(); w = Math.hypot(P.x - x0, P.z - z0); } }   // (the pedal let go first: after a bounce backwards the brake held does not engage reverse, Car.revNo)
      if (w < 1) ujet.push(`${Math.round(S.s0)}/${o}/${an}/${v}`); }
    check('the ends of the walls, the fences and the gates stop a car: none past them, from each it gets away by itself', naj < 0.5 && sk < 0.5 && !ujet.length, `${nk} hits, at most ${naj.toFixed(2)} m past (${kje}), off the ground ${sk.toFixed(2)} m, stuck ${ujet.length} ${ujet.slice(0, 6).join(' ')}`);
  } finally { Math.random = orig; }
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
