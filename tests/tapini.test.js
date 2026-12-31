// Tapini, Papua Nova Gvineja: the 1 km dirt road above the valley (0.98 km since the lengthening of 9. 12. 2026) (docs/proge/tapini.md). Its name, an open road of one run, the length, the heights (the road falls ~100 m), the data of the import, a whole run on the autopilot.
//   node tests/tapini.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'tapini'), T = new C.Track(def);
const range = (a) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } return [lo, hi]; };
let g = 0; for (let i = 0; i < T.N; i++) g = Math.max(g, Math.abs(T.grade[i]));

// 1. the track: its name (a place and its country), the English one, an open road of one run, the length (1-1.25 km with the run-out, realKm 0.98), not frozen
check('track: "Tapini, Papua Nova Gvineja" (English "Tapini, Papua New Guinea"), an open road of one run, 1-1.25 km with the run-out, realKm 0.98, not a test track nor one waiting for a choice',
  def.name === 'Tapini, Papua Nova Gvineja' && def.en.name === 'Tapini, Papua New Guinea' && T.open && def.laps === 1 && T.len > 1000 && T.len < 1250 && def.realKm === 0.98 && !def.test && !def.pending,
  `${T.len.toFixed(1)} m, ${def.laps} laps`);
// 2. the heights (the real road's own): the range from the lowest to the highest and the steepest grade
{
  const [lo, hi] = range(T.hy);
  check('heights: the road falls 80-130 m, the steepest grade under 25 %', hi - lo > 80 && hi - lo < 130 && g < 0.25, `${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %`);
}
// 3. the scenery data
check('scenery: terrain and land cover round the road', !!def.dem && !!def.lc, '');

// no fall off the edge: the drawn ground at the right edge is level with the road (tests/browser/world.test.mjs compares any def.drops with it)
check('track: no fall off the edge anywhere (no def.drops, no drop point: the ground past the edge is level with the road)', !def.drops && T.dropAt === null, `drops ${JSON.stringify(def.drops)}, dropAt ${T.dropAt}`);

// 4. a whole run on the autopilot: the player alone to the finish
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true }), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 300 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished);
  check('race: the player reaches the finish, the player never rescued', fin.length === r.cars.length && !resc, `${fin.length}/${r.cars.length} in ${t.toFixed(0)} s, rescues ${resc}`);
}

// 5. no barrier, not even an unseen one (def.unfenced): off the road the tanker meets the hill or a trunk, else it is put back on the road; nobody falls
{
  check('no barrier: Track.unf, no edge to fall over, the hill along the left (tools/brez-ograje.js), trunks on every level of detail',
    !!T.unf && !T.fallAt[0].includes(1) && !T.fallAt[1].includes(1) && T.rock[0].filter(v => v > 0).length * T.ds > 700 && ['0', '1', '2', '0r', '1r', '2r'].every(k => { T.ovire(k); return !!T.ovr; }), '');
  T.ovire('2');
  const off = (phys, m, side, kmh) => {   // out of the road at 26° with the throttle on for 8 s
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(M => M.id === 'cisterna'), assist: 2, phys, seed: 11, difficulty: 1, tt: true }), P = r.player; r.start();
    for (let k = 0; k < 5 / DT; k++) r.step(DT);
    const i = T.idx(T.startS + m), h = T.hd[i] + side * 0.45, v = kmh / 3.6; P.place(T.px[i], T.pz[i], h); P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    let far = 0, hit = 0, fall = false, back = 99; const q = {};
    for (let k = 0; k < 8 / DT; k++) { P.inThr = 0.6; P.inSteer = P.inBrk = 0; const n0 = P.offN || 0; r.step(DT); T.query(P.x, P.z, -1, q); far = Math.max(far, Math.abs(q.d)); hit = Math.max(hit, P.hitWall || 0); fall = fall || !!P.fall; if ((P.offN || 0) > n0) { if (back === 99) back = Math.abs(q.d); } }
    return { far, hit, fall, n: P.offN || 0, back };
  };
  {   // a trunk straight ahead on the right, where no hill stands: with Realistična (the game's default) the car stops at it, with the old knocks it is only drawn
    const seen = new Set(); let o = null; for (const L of T.ovr.values()) for (const x of L) seen.add(x);
    for (const x of seen) { const q = T.query(x.x, x.z, -1, {}), s = q.s - T.startS; if (q.d > 8 && q.d < 10 && s > 200 && s < 900 && (!o || x.r > o.r)) o = { x: x.x, z: x.z, r: x.r, s }; }
    const at = (cv) => {
      C.setTest({ cv });
      const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(M => M.id === 'cisterna'), assist: 0, phys: 'cs', seed: 11, difficulty: 1, tt: true }), P = r.player; r.start();
      for (let k = 0; k < 5 / DT; k++) r.step(DT);
      const i = T.idx(T.startS + o.s - 6), h = Math.atan2(o.z - T.pz[i], o.x - T.px[i]); P.place(T.px[i], T.pz[i], h); P.vx = Math.cos(h) * 12; P.vz = Math.sin(h) * 12;
      let hit = 0; for (let k = 0; k < 1.2 / DT && !P.offN; k++) { P.inThr = P.inSteer = P.inBrk = 0; r.step(DT); hit = Math.max(hit, P.hitWall || 0); }
      return hit;
    };
    const real = at(6), old = at(1); C.setTest({});
    check('no barrier: a trunk stops the car with the knocks Realistična, none with the old ones', !!o && real > 5 && !old, `trunk r ${o && o.r} m, blow ${real.toFixed(1)} and ${old.toFixed(1)} m/s`);
  }
  for (const phys of ['cs', 'nova']) {
    const L = off(phys, 80, -1, 60), R = off(phys, 700, 1, 60);
    check(`no barrier (${phys}): on the left the hill stops the tanker past the old line; put back, it is on the road`, L.hit > 3 && L.far > 7 && L.far < T.w + 5 && (!L.n || L.back < T.w) && !L.fall, `${L.far.toFixed(1)} m from the middle, blow ${L.hit.toFixed(1)} m/s`);
    check(`no barrier (${phys}): on the right nothing holds it, more than 4 m past the edge it is put back on the road at once, no fall`, R.n >= 1 && !R.hit && R.far > T.w + 4 && R.far < T.w + 5 && R.back < T.w && !R.fall, `${R.far.toFixed(1)} m from the middle, put back ${R.n}x to ${R.back.toFixed(1)} m`);
  }
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
