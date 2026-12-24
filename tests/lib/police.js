// The whole runs from the police, one seed at a time: autoRun the autopilot on Vršič from the start to the building at the top or its arrest,
// sideRun the player there down the side road past Šumica with the police after them (tests/police.test.js with the old contacts,
// tests/police-cv6-2.test.js and -3 with Realistična over many seeds); roadRun the autopilot on a road without a checkpoint or a building (Los
// Caracoles: tests/police.test.js, tests/police-caracoles.test.js over many seeds). The same seed always gives the same run.
'use strict';
const { DT, seeded } = require('./sim.js');
const orig = Math.random;
// (promet: false: see tests/police.test.js)
const policeOpts = (C, o) => Object.assign({ numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2, police: true, promet: false }, o);
const finite = (r) => r.pol.cars.every(c => Number.isFinite(c.x + c.z + c.vx + c.vz)) && Number.isFinite(r.player.x + r.player.z);
const since = (r, n0, k) => r.pol.log.filter(e => e.n > n0 && e.k === k);

function autoRun(C, T, seed) {
  Math.random = seeded(3);
  const r = new C.Race(T, policeOpts(C, { seed, difficulty: 0 })), P = r.player, pol = r.pol; r.start();
  let t = 0, k = 0, ev = 0, resc = 0, nan = false; const evs = {};
  while (t < 900 && !P.finished) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
    if (pol.ev !== ev) { for (const e of pol.log) if (e.n > ev) evs[e.k] = (evs[e.k] || 0) + 1; ev = pol.ev; }
    if (k % 60 === 0 && !finite(r)) nan = true;
  }
  Math.random = orig;
  return { seed, evs, nan, heat: pol.heatMax, rams: pol.rams, wrecked: pol.wrecked, escaped: pol.escaped && !pol.busted && P.finished && evs.hideout === 1 && evs.fled === 1, busted: pol.busted, flat: P.flat || 0, t, at: P.q.s - T.startS, resc };
}

// a road without a checkpoint or a building: st how it stands on the grid, off2 when the patrol car behind the player drives off
function roadRun(C, T, seed) {
  Math.random = seeded(3);
  const r = new C.Race(T, policeOpts(C, { seed, difficulty: 0 })), P = r.player, pol = r.pol, pc = pol.cars[0];
  const st = { stage: pol.stage, chk: pol.chk, goal: pol.goal, n: pol.cars.length, chase: pc && pc.pol.mode === 'chase', back: pc ? P.q.s - pc.q.s : 0, locked: pc && pc.locked };
  r.start();
  let t = 0, k = 0, ev = 0, nan = false, off2 = null; const evs = {};
  while (t < 900 && !P.finished) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
    if (off2 == null && pc && !pc.locked) off2 = t;
    if (pol.ev !== ev) { for (const e of pol.log) if (e.n > ev) evs[e.k] = (evs[e.k] || 0) + 1; ev = pol.ev; }
    if (k % 60 === 0 && !finite(r)) nan = true;
  }
  Math.random = orig;
  return { seed, st, off2, evs, nan, t, escaped: pol.escaped && !pol.busted && P.finished && evs.escaped === 1 && !evs.hideout, busted: pol.busted && pol.arrestK === 'chase', at: P.q.s - T.startS };
}

// { ok: the whole of it happened, entered: the player got to the road (not caught before it), txt }
function sideRun(C, T, seed) {
  Math.random = seeded(3);
  const r = new C.Race(T, policeOpts(C, { seed })), P = r.player, pol = r.pol; r.start(); pol._flee('skip'); Math.random = orig;
  const K = T.stubs.findIndex(S => S.s0 - T.startS > 3400 && S.L > 120), S = T.stubs[K];
  pol.D = Object.assign({}, pol.D, { side: 0 }); pol.plan = pol.plan.filter(e => Math.abs(e.s - S.s0) > 900);   // (nobody out of the side roads ahead, no strip at its junction)
  let k = 0, tEnd = -1, back = false, inMax = 0, blk = null; const n0 = pol.ev;
  for (; P.q.s < S.s0 - 30 && !P.finished; ) { Math.random = seeded(9000 + (++k)); C.aiControl(P, r, DT); r.step(DT); }
  { const c = pol.cars.find(c => c.pol.mode === 'chase'), i = T.idx(S.sb + 60);   // (one of them already well past the junction as the player turns in: it backs up to it)
    if (c) { c.place(T.px[i] - T.nx[i] * S.side * 2, T.pz[i] - T.nz[i] * S.side * 2, T.hd[i]); c.y = c.py = c.roadY = T.hy[i]; c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s; c.vx = c.vz = 0; c.locked = false; } }
  for (let t = 0; t < 90 && !P.finished; t += DT) {
    Math.random = seeded(9000 + (++k));
    if (C.stubDrive(P, r, K, 1) && tEnd < 0) tEnd = r.time;
    r.step(DT);
    for (const c of pol.cars) { const st = c.pol.stub; if (st && st.k === K && st.back) back = true; if (st && st.k === K && st.block) blk = c; }
    inMax = Math.max(inMax, pol.cars.filter(c => c.q.k === K && c.pol.mode === 'chase' && !(c.pol.stub && c.pol.stub.block)).length);
  }
  Math.random = orig;
  const ins = since(r, n0, 'stubIn'), mouth = !!(blk && blk.q.k === K && blk.q.st > S.tb && blk.q.st < Math.max(S.tb, S.tv[0], S.tv[1]) + 12 && blk.speed < 0.5 && Math.abs(blk.q.u) > 1.5);
  return { seed, entered: ins.length > 0,
    ok: ins.length === 1 && ins[0].stub === S.name && since(r, n0, 'stubEnd').length === 1 && inMax >= 2 && back && mouth && pol.busted && tEnd > 0 && r.time - tEnd < 40,
    txt: `${S.name || 'a forest road'} at ${(S.s0 - T.startS).toFixed(0)} m (${S.L.toFixed(0)} m to its rail): ${ins.length} stubIn, ${inMax} after them in it, backed up to it: ${back}; in its mouth: ${blk ? `${(blk.q.st - S.tb).toFixed(1)} m in, ${blk.q.u.toFixed(1)} m to the side, ${blk.speed.toFixed(1)} m/s` : '-'}; at the end at ${tEnd.toFixed(1)} s, busted ${pol.busted} at ${r.time.toFixed(1)} s` };
}
module.exports = { policeOpts, finite, since, autoRun, sideRun, roadRun };
