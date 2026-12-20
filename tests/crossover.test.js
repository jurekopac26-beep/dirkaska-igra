// A crossing on two levels (Sa Calobra's »tie knot«: the road on a bridge over itself after the loop round), Core
// only: the track finds the crossing (and no other track has one), narrows the barriers to the bridge's parapets and the underpass's
// walls, the two roads' corridors do not cut into each other there; cars and loose parts on the bridge and under it do not touch; a
// car keeps to its own level when it drives across, hits the parapet, is rescued or loses a panel there; a whole race never snaps a
// car from one level to the other.
//   node tests/crossover.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
Math.random = seeded(31);

// 1. the crossings: Tianmen's loop (tests/tianmen.test.js) and Sa Calobra's »tie knot« (Nus de sa Corbata, N2: js/tracks/sacalobra.js), both
// open roads, no other track (Suzuka's figure of eight, the test's track until 20. 12. 2026, removed with the frozen tracks); here Sa Calobra's:
// the bridge just after the start, the road round the loop and under it ~7.5 m below
const others = C.TRACKS.filter(d => d.id !== 'tianmen' && d.id !== 'sacalobra').map(d => [d.id, new C.Track(d).cross.length]).filter(([, k]) => k);
check('no other track has a crossing (but Tianmen\'s loop and Sa Calobra\'s knot)', !others.length, others.map(([id, k]) => id + ': ' + k).join(', '));
const T = new C.Track(C.TRACKS.find(d => d.id === 'sacalobra')), X = T.cross[0], ds = T.ds, sLo = X ? X.lo * ds : 0, sUp = X ? X.up * ds : 0;
const dLo = sLo - T.startS, dUp = sUp - T.startS;
check('Sa Calobra: one crossing, the bridge ~55 m after the start, the road under it ~200 m after the start (round the loop)', T.cross.length === 1 && dUp > 20 && dUp < 100 && dLo > 150 && dLo < 250,
  X ? `bridge ${dUp.toFixed(0)} m, lower road ${dLo.toFixed(0)} m after the start line` : 'none');
check('the bridge 7-9 m over the lower road, the roads crossing at a steep angle', X && X.dy > 7 && X.dy < 9 && X.sin > 0.8,
  X ? `height gap ${X.dy.toFixed(2)} m, sin ${X.sin.toFixed(3)}` : '');
{ const iu = Math.round(X.up), il = Math.round(X.lo);
  check('parapets on the bridge 3 m from the road, the underpass walls 3.4 m', Math.abs(T.bl[iu] - T.w - 3) < 0.05 && Math.abs(T.br[iu] - T.w - 3) < 0.05 && Math.abs(T.bl[il] - T.w - 3.4) < 0.05 && Math.abs(T.br[il] - T.w - 3.4) < 0.05,
    `bridge ${(T.bl[iu] - T.w).toFixed(2)} / ${(T.br[iu] - T.w).toFixed(2)} m, underpass ${(T.bl[il] - T.w).toFixed(2)} / ${(T.br[il] - T.w).toFixed(2)} m`);
  // (the old rule would have pinched both roads' barriers to the minimum wherever the other road passes within 80 m)
  let wide = 0; for (let d = 60; d <= 90; d += 2) { const a = T.idx(sLo + d), b = T.idx(sLo - d); if (Math.min(Math.max(T.bl[a], T.br[a]), Math.max(T.bl[b], T.br[b])) > T.w + 3.4 + 0.5) wide++; }
  // (a mountain road: the rock face stays where it is, the open side widens again)
  check('away from the bridge the lower road has its normal run-off again', wide >= 12, `${wide} of 16 samples 60-90 m either side wider than the walls on the open side`); }

// 2. two cars at the very same spot, one on the bridge, one under it, both driving on: they never touch
const place = (r, c, s, v) => { const i = T.idx(s); c.place(T.px[i], T.pz[i], T.hd[i]); c.y = c.py = T.hy[i]; c.q = T.query(c.x, c.z, i, {}); c.sPrev = c.q.s; c.dist = s - T.startS; c.vx = Math.cos(c.h) * v; c.vz = Math.sin(c.h) * v; };
let r = new C.Race(T, { numAI: 1, playerGrid: 1, laps: 2, phys: 'cs', playerModel: C.MODELS[4], seed: 5, difficulty: 1 });
let P = r.player, A = r.cars.find(c => c !== P);
place(r, P, sUp, 30); place(r, A, sLo, 30); r.start();
let touch = 0, minGap = 1e9, sep = 1e9, yP = [1e9, -1e9], yA = [1e9, -1e9];
for (let k = 0; k < 2 / DT; k++) {
  C.aiControl(P, r, DT); r.step(DT);
  if (P.hitCar || A.hitCar) touch++; const g = Math.hypot(P.x - A.x, P.z - A.z); minGap = Math.min(minGap, g); if (g < 15) sep = Math.min(sep, P.y - A.y);
  yP = [Math.min(yP[0], P.y), Math.max(yP[1], P.y)]; yA = [Math.min(yA[0], A.y), Math.max(yA[1], A.y)];
}
check('a car on the bridge and one under it do not touch (though they pass through the same spot)', touch === 0 && sep > 6,
  `${touch} contacts, closest ${minGap.toFixed(2)} m apart (${sep.toFixed(1)} m above), steep road: bridge ${yP[0].toFixed(1)}-${yP[1].toFixed(1)} m, below ${yA[0].toFixed(1)}-${yA[1].toFixed(1)} m`);

// 3. full throttle and full lock into the parapet on the bridge: the car bounces off it and stays on the bridge
// (the road drops ~11 %: 30 m on, the bridge road is 2.5 m lower, still 5 m over the road below)
r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 2, phys: 'cs', playerModel: C.MODELS[0], seed: 5 });
P = r.player; place(r, P, sUp - 40, 32); r.start();
let hit = 0, yMin = 1e9, dMax = 0;
for (let k = 0; k < 3 / DT; k++) { P.inThr = 1; P.inBrk = 0; P.inSteer = k * DT > 0.4 ? 1 : 0; P.digitalSteer = true; r.step(DT); hit = Math.max(hit, P.hitWall); if (Math.abs(P.q.s - sUp) < 30) { yMin = Math.min(yMin, P.y); dMax = Math.max(dMax, Math.abs(P.q.d)); } }
check('into the parapet on the bridge: the car hits it and stays up on the bridge', hit > 3 && yMin > T.hy[Math.round(X.lo)] + 4 && dMax < T.w + 3.2,
  `impact ${hit.toFixed(1)} m/s, lowest ${yMin.toFixed(2)} m over the bridge (the road below ${T.hy[Math.round(X.lo)].toFixed(2)} m), ${dMax.toFixed(2)} m off the centre line`);

// 4. rescued right at the crossing: back on its own level
r = new C.Race(T, { numAI: 1, playerGrid: 1, laps: 2, phys: 'cs', playerModel: C.MODELS[1], seed: 5 });
P = r.player; A = r.cars.find(c => c !== P); place(r, P, sUp, 0); place(r, A, sLo, 0); r.start();
r.rescue(P); r.rescue(A); r.step(DT);
check('rescued at the crossing: the car on the bridge stays on it, the one below stays below', Math.abs(P.q.s - sUp) < 12 && Math.abs(A.q.s - sLo) < 12 && P.y > A.y + 6,
  `bridge car at ${P.q.s.toFixed(0)} m (y ${P.y.toFixed(1)}), lower car at ${A.q.s.toFixed(0)} m (y ${A.y.toFixed(1)})`);

// 5. a panel lost on the bridge lands on the bridge
r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 2, phys: 'cs', playerModel: C.MODELS[0], seed: 5, damage: 2 });
P = r.player; place(r, P, sUp, 20); r.start();
r.spawnDebris(P, 'bumperR'); const deb = r.debris[r.debris.length - 1];
for (let k = 0; k < 2 / DT; k++) { P.inThr = 0; P.inBrk = 1; r.step(DT); }
check('a panel lost on the bridge lands on the bridge (not on the road below)', deb && Math.abs(deb.y - T.elevAt(deb.q.s).y) < 0.5 && deb.y > T.hy[Math.round(X.lo)] + 6,
  deb ? `the bumper at ${deb.y.toFixed(2)} m, the bridge ${T.elevAt(sUp).y.toFixed(2)} m, the road below ${T.hy[Math.round(X.lo)].toFixed(2)} m` : 'no debris');

// 6. a whole race (13 cars): nobody's road height ever jumps from one level to the other
for (const phys of ['cs']) {
  Math.random = seeded(7);
  r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, phys, seed: 11, difficulty: 1 });
  r.start();
  const prev = new Map(); let jumps = 0, maxJ = 0, under = 0, over = 0, t = 0;
  while (t < 420 && r.cars.some(c => !c.finished)) {
    C.aiControl(r.player, r, DT); r.step(DT); t += DT;
    for (const c of r.cars) { const p = prev.get(c); if (p !== undefined && Math.abs(c.roadY - p) > 0.8) { jumps++; maxJ = Math.max(maxJ, Math.abs(c.roadY - p)); } prev.set(c, c.roadY);
      if (Math.abs(c.q.s - sLo) < 2) under++; if (Math.abs(c.q.s - sUp) < 2) over++; }
  }
  check(`a whole race (${phys}): every car drives under and over the bridge, nobody jumps levels, everybody finishes`, jumps === 0 && under > 0 && over > 0 && r.cars.every(c => c.finished),
    `${jumps} jumps (largest ${maxJ.toFixed(2)} m), ${under} / ${over} steps under / on the bridge, ${r.cars.filter(c => c.finished).length}/${r.cars.length} finished in ${t.toFixed(0)} s`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
