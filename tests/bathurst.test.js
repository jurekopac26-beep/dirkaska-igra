// Bathurst, Australia: the circuit on the public roads round the hill above the town (6.2 km, anticlockwise, 172 m of height
// difference, up to 16 % on the climb), the walls close to the road on the climb and over the top of the hill, the asphalt run-offs, and
// the pit lane on the LEFT of the main straight (def.pit[0] < 0: Core.Track.pitAt gives sd -1 and measures its offsets towards that side). The player
// crashes, is sent in for repairs on the autopilot and stops in the box on the left; an AI car in for tyres keeps to the lane on the left;
// a whole race with pits and fuel: every car finishes.
//   node tests/bathurst.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded, SETUPS, makeRace, stepRace } = require('./lib/sim.js');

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
const iTop = T.idx(T.startS + 2650), bar = (m, sd) => (sd > 0 ? T.br : T.bl)[T.idx(T.startS + m)];
check('track: 14 m between the walls over the top of the hill (1700-3820 m, as before: the user\'s decision of 23. 12. 2026), wider before it, eased in', Math.abs(T.bl[iTop] + T.br[iTop] - 14) < 0.1 && Math.abs(bar(1640, 1) + bar(1640, -1) - 19) < 0.1 && [-1, 1].every(sd => { for (let m = 1640; m < 1760; m += 2) if (Math.abs(bar(m + 2, sd) - bar(m, sd)) > 0.4) return false; return true; }),
  `${(T.bl[iTop] + T.br[iTop]).toFixed(2)} m, before it ${(bar(1640, 1) + bar(1640, -1)).toFixed(2)} m`);
// the walls against their lines in OpenStreetMap (© OpenStreetMap contributors, ODbL): [m after the start, side, m from the centre line]
{
  const OSM = [[5140, -1, 19.8], [5180, -1, 31.3], [5220, -1, 42.9], [5260, -1, 54.9], [5350, 1, 9.8], [5370, 1, 12.5], [5720, -1, 26.7], [5750, -1, 30.3], [5810, -1, 31.8], [5840, -1, 29.6], [5870, -1, 29.3], [5900, -1, 35.1], [5880, 1, 9.6], [5920, 1, 10], [5980, 1, 21.9]];
  const d = OSM.map(([m, sd, o]) => [m, Math.abs(bar(m, sd) - o)]).sort((a, b) => b[1] - a[1])[0];
  check('track: the walls of the lower part within 1 m of OpenStreetMap', d[1] < 1, `largest difference ${d[1].toFixed(2)} m (${d[0]} m)`);
  let trava = 0, n0 = 0; for (let m = 340; m <= 820; m += 10) { const i = T.idx(T.startS + m); if (T.bl[i] < 12) continue; n0++; if (T.surface(T.query(T.px[i] - T.nx[i] * 10, T.pz[i] - T.nz[i] * 10, i, {})) === 2) trava++; }
  check('track: grass (2), no run-off, before the far walls of the climb on the left', n0 > 30 && trava === n0, `${trava} of ${n0} places`);
  // (OpenStreetMap has sand there; the user's decision of 23. 12. 2026 keeps the grass: docs/proge/bathurst.md)
  const vrh = [[2900, 1], [2950, 1], [3000, 1]].map(([m, sd]) => { const i = T.idx(T.startS + m); return T.surface(T.query(T.px[i] + T.nx[i] * sd * 9, T.pz[i] + T.nz[i] * sd * 9, i, {})); });
  check('track: grass (2), no sand, on the top of the hill', vrh.every(k => k === 2), vrh.join(' '));
  // the same decision: sand along the straight before the last corner, by its outline in OpenStreetMap; with it the road's records are kept apart
  const cilj = [[5730, 20], [5800, 20], [5870, 22], [5800, 9]].map(([m, o]) => { const i = T.idx(T.startS + m); return T.surface(T.query(T.px[i] - T.nx[i] * o, T.pz[i] - T.nz[i] * o, i, {})); });
  check('track: sand (3) along the straight before the last corner on the left, not beside the kerb; its own records (recId)', cilj.slice(0, 3).every(k => k === 3) && cilj[3] !== 3 && def.recId === 'bathurst2', `${cilj.join(' ')}, ${def.recId}`);
}

// 2. the pit lane on the left of the main straight
const p0 = T.pitAt(T.startS + 0), pIn = T.pitAt(T.startS - 214), pOut = T.pitAt(T.startS + 229);
check('pit lane: on the left (sd -1), behind the left wall along the straight, open to the road where it leaves and joins',
  p0 && p0.sd === -1 && !p0.gap && Math.abs(p0.o - 15) < 0.01 && Math.abs(p0.br - T.bl[T.idx(T.startS)]) < 0.01 && pIn && pIn.gap && pOut && pOut.gap && !T.pitAt(T.startS + 300) && !T.pitAt(T.startS - 300),
  `centre ${p0 && p0.o.toFixed(1)} m, wall ${p0 && p0.wall.toFixed(1)} m`);
// the way in keeps to the lane's own line (def.pitWall), not to the wall that stands up to 32 m out behind the sand beside it: straight out from the road's edge
{
  let ok = true, o = 0; for (let d = -215; d <= -150; d += 1) { const p = T.pitAt(T.startS + d); if (p.wall > 9.8 || p.o < o - 1e-6 || p.o > 15.001) ok = false; o = p.o; }
  check('pit lane: the way in widens evenly from the road to the lane, the pit wall within 9.8 m of the centre line', ok);
}

// 3. the player crashes and is sent in for repairs on the autopilot (golden's crash set-up): in the lane on the left, stopped in the
// player's box, repaired, out again
{
  const S = SETUPS.crash, r = makeRace(C, 'bathurst', S.opts), P = r.player, N = Math.round(S.seconds(T) / DT);
  let inPit = false, sideOk = true, stopD = null, repaired = false, vD = null, gD = null;
  for (let k = 0; k < N; k++) {
    stepRace(C, r, k, S.drive);
    if (P.pitG && gD == null && dS(P.q.s) < 0) gD = dS(P.q.s);
    if (P.inPit && vD == null && dS(P.q.s) < 0) vD = dS(P.q.s);
    if (P.inPit) { inPit = true; if (P.q.d > -8) sideOk = false; }
    if (P.pitState === 'repair' && stopD == null) stopD = dS(P.q.s);
    if (P.pitState === 'done') repaired = true;
  }
  check('pit stop: the player drives into the lane on the left (always left of the road), stops at its box (~-60 m) and is repaired', inPit && sideOk && stopD != null && Math.abs(stopD - def.pit[3]) < 4 && repaired,
    `in the lane ${inPit}, always left ${sideOk}, stopped at ${stopD == null ? '-' : stopD.toFixed(1)} m, repaired ${repaired}`);
  check('pit stop: a ghost from the way in (-215 m), in the pits from ~-205 m', gD != null && Math.abs(gD + 215) < 1.5 && vD != null && Math.abs(vD + 205) < 3, `ghost ${gD == null ? '-' : gD.toFixed(1)} m, in the pits ${vD == null ? '-' : vD.toFixed(1)} m`);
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
      T.query(x, z, P.q.i, q); const s = q.d > 0 ? 1 : -1, bar = (s > 0 ? T.br : T.bl)[q.a], o = q.deep ? 9 : Math.abs(q.d) - bar; ven = Math.max(ven, Math.min(Math.max(0, o), q.k >= 0 ? Math.max(0, T.stubPen(q, 0, [])) : 9)); }
      skok = Math.max(skok, Math.abs(P.y - T.yAt(P.q))); };
    // sand: across each zone's middle, straight in from the road's edge at 25 m/s, braking; then back to the road under its own power
    const Z = [[290, 1], [5250, -1], [5400, 1], [5510, -1], [5800, -1], [5922, -1], [5985, -1], [5985, 1]], rs = [];
    for (const [m, sd] of Z) { const i = T.idx(T.startS + m), G = T.sand[sd > 0 ? 1 : 0], mid = (G[2 * i] + G[2 * i + 1]) / 2, a = T.query(T.px[i] + T.nx[i] * sd * mid, T.pz[i] + T.nz[i] * sd * mid, i, {});
      const kod = T.surface(a), rob = T.surface(T.query(T.px[i] + T.nx[i] * sd * (T.w + T.curbW + 0.15), T.pz[i] + T.nz[i] * sd * (T.w + T.curbW + 0.15), i, {}));
      put(a.d * T.nx[i] + T.px[i], a.d * T.nz[i] + T.pz[i], T.hd[i] + sd * 0.5, 2, i); let t = 0; ven = skok = 0;   // (standing almost still in the middle of the sand, turned away from the road)
      while (t < 25 && Math.abs(P.q.d) > T.w - 1) { const j = P.q.i, la = T.idx(P.q.s + 25), h = Math.atan2(T.pz[la] - P.z, T.px[la] - P.x); step(Math.max(-1, Math.min(1, wrap(h - P.h) * 2.5)), V() < 12 ? 0.8 : 0, 0); watch(); t += DT; }
      rs.push({ m, kod, rob, t, ven, ok: kod === 3 && rob !== 3 && t < 25 }); }
    check('sand: gravel (3) in Turn 1, on the way into the chicane, in it (both sides), before the last corner, at the pit entry and in the last corner, not beside the kerb; from the middle of it a car drives itself back to the road', rs.every(x => x.ok && x.ven < 0.3), rs.map(x => `${x.m} m: ${x.kod}/${x.rob}, ${x.t.toFixed(1)} s`).join('; '));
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

// the ground's colour from the satellite images (js/world-bathurst.js, docs/proge/bathurst.md): the map whole, and dry and green where the images have them
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '../js/world-bathurst.js'), 'utf8'), a = src.indexOf('  const TLA ='), b = src.indexOf('\n\n', a), clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const [TLA, btTla] = new Function('clamp', src.slice(a, b) + '\nreturn [TLA, btTla];')(clamp);
  const ton = (m, sd) => { let q = 0; for (const d of [20, 30, 40]) { const i = T.idx(T.startS + m), t = btTla(T.px[i] + sd * T.nx[i] * d, T.pz[i] + sd * T.nz[i] * d); q += t[0] / t[1] / 3; } return q; };
  const suho = [[300, 1], [1950, 1], [3000, 1]].map(([m, s]) => ton(m, s)), zeleno = [[1100, -1], [900, 1], [4300, 1], [4500, 1]].map(([m, s]) => ton(m, s));
  let ok = true; for (let x = -2000; x < 1600; x += 37) for (let z = -1200; z < 3200; z += 41) if (!btTla(x, z).every(v => v > 0.6 && v < 1.8)) ok = false;
  check('the ground: the satellite map is whole (84 x 105), its factors within bounds also outside it, the fields by the main straight, the summit and the campground drier than the paddocks of the climb and the descent', TLA.length === 84 * 105 && ok && Math.min(...suho) > Math.max(...zeleno) + 0.03,
    `dry ${suho.map(v => v.toFixed(2)).join(' ')}, green ${zeleno.map(v => v.toFixed(2)).join(' ')}`);
}

// the houses' picture (js/world-bathurst-steza.js) finds the builder's faces by their colours and places: a colour or a building with levels changed there and not here would stay plain
{
  const rd = (f) => require('fs').readFileSync(require('path').join(__dirname, '../js/' + f), 'utf8'), A = rd('world-realizem14.js'), B = rd('world-bathurst-steza.js'), lit = (s, i) => { const a = s.indexOf('[', i); let k = a, n = 0; do { if (s[k] === '[') n++; if (s[k] === ']') n--; k++; } while (n); return new Function('return ' + s.slice(a, k))(); };
  const vz = (s, ime) => { const m = new RegExp('\\b' + ime + ' = \\[').exec(s); return m ? lit(s, m.index) : null; }, plosk = (l) => l.flatMap(c => (Array.isArray(c[0]) ? c : [c])).map(c => c.join());
  const iz = plosk(['HW', 'HR', 'WALL', 'GLASS', 'ROOF', 'PLAIN'].map(k => vz(A, k))), zn = new Set(plosk(['LES', 'ZID', 'LOPA', 'BELA', 'STEKLO', 'RAVNA', 'STREHE'].map(k => vz(B, k)))), manjka = iz.filter(c => !zn.has(c));
  const stavbe = lit(A, A.indexOf('block:', A.indexOf('const BT14 ='))).filter(b => b[0]), NAD = vz(B, 'NADSTROPJA'), brez = stavbe.filter(([f, h, P]) => { for (const [x, z, r, nf, nh] of NAD) if (nf === f && nh === h && P.every((v, i) => i % 2 || Math.hypot(v - x, P[i + 1] - z) < r)) return false; return true; });
  check('the houses: every wall and roof colour of the builder has its picture, and so has every building with levels, whole and with the same levels and height', iz.length >= 14 && !manjka.length && stavbe.length === NAD.length && !brez.length, `${iz.length} colours, ${stavbe.length} buildings with levels; missing: ${manjka.join(' ') || 'none'}, ${brez.length}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
