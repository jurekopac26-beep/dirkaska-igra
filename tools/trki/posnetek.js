// Trki avto : avto, primeri iz uporabnikovega posnetka (29. 12. 2026, »Trki M5« v docs/trki-realizem.md): two cars (or a small crowd) on the
// flat test plane (tests/lib/handling.js), stepped as Race._step steps them (each car: its inputs, the steer's rate, Car.step; then
// Core.carCollide for every pair in the race's order). Nothing of the knock is written anew here: what is measured is only read off the cars.
//   node tools/trki/posnetek.js                       the recording's ten touches and the other goals (head-on, T-bone, a push, masses, a crowd)
//   node tools/trki/posnetek.js --only zadek          only the cases whose name holds the text
//   node tools/trki/posnetek.js --phys cs             the classic physics (the default is the new one, as the user drove)
//   node tools/trki/posnetek.js --cv 1                another version of the knocks (the default 6, Realistična)
//   node tools/trki/posnetek.js --json                every number as JSON
//   node tools/trki/posnetek.js --trace zadek-50 [--tspan 0.5]   one case step by step
//   node tools/trki/posnetek.js --pari 1500 [--seme 7] [--lahki]   random pairs instead of the cases (--lahki: nearly side by side, light touches)
//   GAME_ROOT=<another copy of the game> node tools/trki/posnetek.js   the same cases on another version of the game
// Every case is run with its first touch at eight places inside a step (1/120 s); a row gives the middle one of the eight and, where a goal
// is a limit, the worst. Speeds in km/h, turning in deg/s. »pribl.« is the closing speed along the boxes' normal: before the touch, 0.1 s and
// 0.3 s after it (minus: apart), as the table read off the recording has it; »odboj« is the fastest they part along the first touch's normal in
// 0.15 s, by the closing speed; »+E« the most energy one step of the contact gives back (a rebound's), and the most there is above the start.
'use strict';
const path = require('path');
const { loadCore } = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'core.js'));
const { seeded } = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'sim.js'));
const handling = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'handling.js'));
const DT = 1 / 120, D = 180 / Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// ---- the cars ----
function rig(C, phys) {
  const H = handling(C, phys), thr = new Map();
  const thrFor = (id, v) => { const k = id + v.toFixed(2); if (!thr.has(k)) { const c = H.mkCar(id, { v: v * 3.6 }); for (let i = 0; i < 360; i++) H.step(c, { thr: 'hold' }); thr.set(k, c._thrI); } return thr.get(k); };
  const car = (id, x, z, h, v, player, dir) => {
    const c = H.mkCar(id, { v: 0 }); c.isPlayer = !!player; c.noReverse = true; c.place(x, z, h);
    const a = dir == null ? h : dir; c.vx = v * Math.cos(a); c.vz = v * Math.sin(a);
    for (let g = 1; g <= c.m.gears.length; g++) { c.gear = g; if (v / c.m.rw * c.m.gears[g - 1] * c.m.final * 9.5493 < c.m.redline * 0.9) break; }
    c._vT = v; c._thrI = v > 1 ? thrFor(id, v) : 0; return c;
  };
  return { H, car, C };
}
function drive(H, c, I) {
  c.inSteer = I.st || 0; c.inBrk = I.brk || 0; c.inHand = 0;
  if (I.thr === 'hold') { const e = c._vT - c.speed; c._thrI = clamp(c._thrI + e * 0.8 * DT, 0, 1); c.inThr = clamp(c._thrI + 0.35 * e, 0, 1); } else c.inThr = I.thr || 0;
  c.steer += clamp(c.inSteer - c.steer, -(c.isPlayer ? 16 : 10) * DT, (c.isPlayer ? 16 : 10) * DT);
  c.step(DT, H.plane);
}
const lane = (c, z0) => clamp(-(0.35 * (c.z - z0) + 2.0 * wrap(c.h) + 0.25 * c.vz / Math.max(5, c.speed)), -1, 1);   // (a driver keeping his lane)

// ---- the cases: (R, ph) => { cars, I: [(t since the touch or null) => inputs], ... }; ph 0-1: the first touch that share of a step's travel later ----
const ID = 'sovadirka';
// A at vA behind and beside B at vB: A's nose turned al (deg) towards B's side; the front left corner of A meets B's flank lx (share of its length
// from the middle, minus: behind). st: the player's steer into B after the touch, for tS s
function flank(R, ph, o) {
  const V = o.vA / 3.6, vB = o.vB / 3.6, al = o.al / D, B = R.car(o.idB || ID, 0, 0, 0, vB, false), M = R.H.mkCar(o.id || ID, { v: 0 }).m;
  const cl = Math.max(0.2, V * Math.sin(al)), gap = 0.25 + ph * cl * DT, tc = gap / cl;
  const cx = o.lx * B.m.len - (V * Math.cos(al) - vB) * tc, cz = -B.m.wid / 2 - gap;
  const A = R.car(o.id || ID, cx - (M.len / 2 * Math.cos(al) - M.wid / 2 * Math.sin(al)), cz - (M.len / 2 * Math.sin(al) + M.wid / 2 * Math.cos(al)), al, V, true);
  const st = o.st || 0, tS = o.tS || 0;
  return { cars: [A, B], I: [(t) => ({ st: t == null ? 0 : t < tS ? st : clamp(-2 * wrap(A.h) - 0.25 * A.vz / Math.max(5, A.speed), -0.5, 0.5), thr: 'hold' }), () => ({ st: lane(B, 0), thr: 'hold' })] };
}
// A at vA into the tail of B at vB (both along +x, B's nose turned hB deg), off: A's middle to the side of B's (share of the width); pedals: A off the throttle after the touch or holding (gas)
function tail(R, ph, o) {
  const V = o.vA / 3.6, vB = o.vB / 3.6, hB = (o.hB || 0) / D, B = R.car(o.idB || ID, 0, 0, hB, vB, false), M = R.H.mkCar(o.id || ID, { v: 0 }).m;
  const back = Math.abs(Math.cos(hB)) * B.m.len / 2 + Math.abs(Math.sin(hB)) * B.m.wid / 2, rel = Math.max(0.5, V - vB * Math.cos(hB)), gap = 0.3 + ph * rel * DT;
  const A = R.car(o.id || ID, -(back + M.len / 2 + gap), o.off * M.wid - vB * Math.sin(hB) * 0, 0, V, true); B.z -= vB * Math.sin(hB) * (gap / rel);
  const z0 = A.z;
  return { cars: [A, B], I: [(t) => ({ st: o.gas ? lane(A, z0) : 0, thr: t == null || o.gas === 'hold' ? 'hold' : o.gas ? 1 : 0 }), (t) => ({ st: o.free ? 0 : hB ? 0 : lane(B, 0), thr: o.vB > 1 && !o.free ? 'hold' : 0 })] };
}
function head(R, ph, o) {
  const V = o.vA / 3.6, vB = o.vB / 3.6, B = R.car(o.idB || ID, 0, 0, Math.PI, vB, false), M = R.H.mkCar(o.id || ID, { v: 0 }).m, gap = 0.3 + ph * (V + vB) * DT;
  const A = R.car(o.id || ID, -(B.m.len / 2 + M.len / 2 + gap), o.off * M.wid, 0, V, true);
  return { cars: [A, B], I: [(t) => ({ thr: t == null ? 'hold' : 0 }), (t) => ({ thr: t == null ? 'hold' : 0 })] };
}
function tbone(R, ph, o) {
  const V = o.vA / 3.6, vB = o.vB / 3.6, M = R.H.mkCar(o.id || ID, { v: 0 }).m, gap = 0.3 + ph * V * DT, B = R.car(o.idB || ID, 0, -vB * gap / V, Math.PI / 2, vB, false);
  const A = R.car(o.id || ID, -(B.m.wid / 2 + M.len / 2 + gap), o.s * B.m.len, 0, V, true);
  return { cars: [A, B], I: [(t) => ({ thr: t == null ? 'hold' : 0 }), (t) => ({ thr: t == null && vB > 0 ? 'hold' : 0 })] };
}
// a queue of o.n cars with 0.8 m between them, each 7 km/h faster than the one before it; o.brk: the front half brakes
function queue(R, ph, o) {
  const L = R.H.mkCar(ID, { v: 0 }).m.len, cars = [], I = [];
  for (let k = 0; k < o.n; k++) {
    const z = (k % 2) * 0.2, brk = k < o.n / 2 ? o.brk || 0 : 0, c = R.car(ID, -k * (L + 0.8) - (k ? ph * 0.2 : 0), z, 0, (o.v + 7 * k) / 3.6, k === o.n - 1);
    cars.push(c); I.push(() => ({ st: lane(c, z), thr: brk ? 0 : 'hold', brk }));
  }
  return { cars, I };
}
// a crowd: rows of cars close together, the ones behind faster, each keeping its lane but the player, who leans to one side
function crowd(R, ph, o) {
  const L = R.H.mkCar(ID, { v: 0 }).m.len, W = R.H.mkCar(ID, { v: 0 }).m.wid, cars = [], I = [];
  const at = [[0, 0, 60], [0, W + 0.35, 62], [-(L + 0.8), 0.3, 84], [-(L + 1.6), W + 0.7, 88], [-(2 * L + 2.4), 0.9, 108]].slice(0, o.n);
  at.forEach(([x, z, v], k) => { const c = R.car(ID, x - ph * 0.2, z, 0, v / 3.6, k === at.length - 1); cars.push(c); I.push(k === at.length - 1 ? (t) => ({ st: t != null && t < 1 ? 0.15 : lane(c, z), thr: 'hold' }) : () => ({ st: lane(c, z), thr: 'hold' })); });
  return { cars, I };
}
const CASES = [
  // the recording's touches (t: its seconds; the closing speed there; the speeds not written down there are a guess at that road's pace)
  { n: 'bok-zadaj-20', rec: 't 10,4', grp: 'lahek', mk: (R, p) => flank(R, p, { vA: 92, vB: 75, al: 12.5, lx: -0.42, st: 0.15, tS: 0.3 }) },
  { n: 'bok-19', rec: 't 50,3', grp: 'lahek', mk: (R, p) => flank(R, p, { vA: 90, vB: 85, al: 12.2, lx: -0.2, st: 0.2, tS: 1.2 }) },
  { n: 'zadek-50', rec: 't 58,4', grp: 'zadek', mk: (R, p) => tail(R, p, { vA: 89, vB: 45, off: 0.35 }) },
  { n: 'bok-27-130', rec: 't 72,0', grp: 'srednji', mk: (R, p) => flank(R, p, { vA: 130, vB: 95, al: 12, lx: -0.3, st: 0.1, tS: 0.5 }) },
  { n: 'bok-31', rec: 't 139,2', grp: 'srednji', mk: (R, p) => flank(R, p, { vA: 100, vB: 88, al: 18, lx: 0.2, st: 0.1, tS: 0.5 }) },
  { n: 'bok-27', rec: 't 160,9', grp: 'srednji', mk: (R, p) => flank(R, p, { vA: 95, vB: 90, al: 16.5, lx: -0.35, st: 0.1, tS: 0.5 }) },
  { n: 'zadek-bok-41', rec: 't 182,4', grp: 'zadek', mk: (R, p) => tail(R, p, { vA: 69, vB: 43, hB: 42, off: 0.1 }) },
  { n: 'dotik-11', rec: 't 185,4', grp: 'lahek', mk: (R, p) => flank(R, p, { vA: 80, vB: 78, al: 7.9, lx: 0.1, st: 0.1, tS: 0.4 }) },
  { n: 'drgnjenje-12', rec: 't 187,8', grp: 'lahek', mk: (R, p) => flank(R, p, { vA: 95, vB: 90, al: 7.3, lx: -0.1, st: 0.25, tS: 3.5 }) },
  { n: 'dotik-21', rec: 't 193,3', grp: 'lahek', mk: (R, p) => flank(R, p, { vA: 90, vB: 80, al: 13.5, lx: 0.3, st: 0.1, tS: 0.4 }) },
  // the other goals
  { n: 'zadek-poln-45', grp: 'zadek', mk: (R, p) => tail(R, p, { vA: 90, vB: 45, off: 0 }) },
  { n: 'porivanje', grp: 'porivanje', mk: (R, p) => tail(R, p, { vA: 65, vB: 60, off: 0.1, gas: 1, free: 1 }) },
  { n: 'celni-60', grp: 'mocan', mk: (R, p) => head(R, p, { vA: 60, vB: 60, off: 0 }) },
  { n: 'celni-60-zamik', grp: 'mocan', mk: (R, p) => head(R, p, { vA: 60, vB: 60, off: 0.5 }) },
  { n: 't-trk-70', grp: 'mocan', mk: (R, p) => tbone(R, p, { vA: 70, vB: 0, s: 0 }) },
  { n: 't-trk-70-vozi', grp: 'mocan', mk: (R, p) => tbone(R, p, { vA: 70, vB: 50, s: -0.25 }) },
  { n: 'cisterna-60', grp: 'mase', mk: (R, p) => tail(R, p, { vA: 60, vB: 20, off: 0.1, idB: 'cisterna' }) },
  { n: 'dirkalnik-v-tovornjak', grp: 'mase', mk: (R, p) => flank(R, p, { vA: 110, vB: 90, al: 10, lx: -0.2, id: 'formula', idB: 'titan', st: 0.1, tS: 0.5 }) },
  { n: 'gneca-3', grp: 'gneca', secs: 4, mk: (R, p) => crowd(R, p, { n: 3 }) },
  { n: 'gneca-5', grp: 'gneca', secs: 4, mk: (R, p) => crowd(R, p, { n: 5 }) },
  { n: 'kolona-8', grp: 'gneca', secs: 4, mk: (R, p) => queue(R, p, { n: 8, v: 60 }) },
  { n: 'kolona-8-zavira', grp: 'gneca', secs: 4, mk: (R, p) => queue(R, p, { n: 8, v: 90, brk: 0.2 }) },
];

// ---- the measuring ----
// two boxes (length x width as the core has them): null apart, else the least overlap over the four face normals and that normal (from b to a)
function boxOv(a, b, m = 0) {
  const dx = b.x - a.x, dz = b.z - a.z; let ov = Infinity, nx = 0, nz = 0;
  for (let q = 0; q < 4; q++) {
    const h = (q < 2 ? a.h : b.h) + (q & 1 ? Math.PI / 2 : 0), Lx = Math.cos(h), Lz = Math.sin(h);
    const ra = a.m.len / 2 * Math.abs(Math.cos(a.h - h)) + a.m.wid / 2 * Math.abs(Math.sin(a.h - h)), rb = b.m.len / 2 * Math.abs(Math.cos(b.h - h)) + b.m.wid / 2 * Math.abs(Math.sin(b.h - h));
    const d = dx * Lx + dz * Lz, o = ra + rb + m - Math.abs(d);
    if (o <= 0) return null;
    if (o < ov) { ov = o; const s = d > 0 ? -1 : 1; nx = Lx * s; nz = Lz * s; }
  }
  return { pen: ov - m, nx, nz };
}
// the reversals of a turning: how many times it goes from more than lim one way to more than lim the other (deg/s)
function reversals(L, lim) { let s = 0, n = 0; for (const w of L) { const k = w > lim ? 1 : w < -lim ? -1 : 0; if (k && s && k !== s) n++; if (k) s = k; } return n; }
const mm = (L) => L.length ? [Math.min(...L), Math.max(...L)] : [0, 0];

function run(C, R, cs, ph, cv, secs, trace) {
  const R0 = Math.random; Math.random = seeded(64); C.setTest(cv != null ? { cv } : null);
  try {
    const S = cs.mk(R, ph), cars = S.cars, n = cars.length, mass = cars.map(c => c.m.mass + (c.fuelKg || 0));
    const ke = () => cars.reduce((a, c, k) => a + 0.5 * mass[k] * (c.vx * c.vx + c.vz * c.vz) + 0.5 * c.I * c.w * c.w, 0);
    let t0 = null, first = null, E0 = 0, gain = 0, gainTot = 0, over = 0, mom = 0, sep = 0, n0 = null, last = -1, pushT = [], dvs = [], stepDv = 0, ovMax = 0, ovEnd = 0, vrMax = 0, vrEnd = 0, nan = false, pop = 0;
    const rec = cars.map(() => ({ blows: 0, hr: [], w: [], hr20: [], v0: null, v1: null, h: 0, hP: 0, h20: 0 })), clos = {}, rows = [];
    let touches = 0, vn0 = 0;
    for (let i = 1; i <= (3 + secs) / DT; i++) {
      const t = i * DT, th = t0 == null ? null : t - t0;
      const h0 = cars.map(c => c.h), v00 = cars.map(c => [c.vx, c.vz, c.w]);
      cars.forEach((c, k) => { c.hitCar = 0; drive(R.H, c, S.I[k](th)); });
      const p = cars.map(c => [c.x, c.z, c.vx, c.vz, c.w]), e0 = ke(); let hit = false;
      const nr = first ? null : boxOv(cars[0], cars[1], 0.5), pre = nr ? -((cars[0].vx - cars[1].vx) * nr.nx + (cars[0].vz - cars[1].vz) * nr.nz) : 0;
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) C.carCollide(cars[a], cars[b]);
      cars.forEach((c, k) => { if (c.hitCar > 3.5) rec[k].blows++; });
      const dv = cars.map((c, k) => Math.hypot(c.vx - p[k][2], c.vz - p[k][3])), dw = cars.map((c, k) => Math.abs(c.w - p[k][4]));
      hit = dv.some(x => x > 1e-9) || dw.some(x => x > 1e-9);
      pop = Math.max(pop, ...cars.map((c, k) => Math.hypot(c.x - p[k][0], c.z - p[k][1]) - 0));
      const e1 = ke(); if (e1 > e0 + 1e-6) { gain = Math.max(gain, e1 - e0); } if (hit) { gainTot += e1 - e0; over = Math.max(over, gainTot);
        mom = Math.max(mom, Math.hypot(cars.reduce((a, c, k) => a + mass[k] * (c.vx - p[k][2]), 0), cars.reduce((a, c, k) => a + mass[k] * (c.vz - p[k][3]), 0))); }
      if (!cars.every(c => Number.isFinite(c.x + c.z + c.h + c.vx + c.vz + c.w))) nan = true;
      if (hit && t0 == null) { t0 = t; E0 = e0; first = true; vn0 = pre; n0 = nr;
        rec.forEach((r, k) => { r.v0 = [v00[k][0], v00[k][1]]; r.vp = [p[k][2], p[k][3]]; r.hP = cars[k].h; r.h20 = cars[k].h; r.hh = cars[k].h; }); }
      if (t0 == null) continue;
      const tt = t - t0;
      // the deepest overlap of any pair, and the pair's closing speed along its normal
      let ov = null; vrEnd = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const o = boxOv(cars[a], cars[b]); if (!o) continue; if (!ov || o.pen > ov.pen) ov = o; vrEnd = Math.max(vrEnd, C.kVrz ? Math.min(o.pen, C.kVrz(cars[a], cars[b])) : o.pen); } vrMax = Math.max(vrMax, vrEnd);   // (vr: beyond the metal crushed there)
      const near = boxOv(cars[0], cars[1], 1.0), vn = near ? -((cars[0].vx - cars[1].vx) * near.nx + (cars[0].vz - cars[1].vz) * near.nz) : null;
      if (ov) { ovMax = Math.max(ovMax, ov.pen); } ovEnd = ov ? ov.pen : 0;
      if (hit) { const big = Math.max(...dv); if (tt - last > 1.5 * DT || last < 0) { if (big > 0.03) touches++; } last = tt; pushT.push(tt); stepDv = Math.max(stepDv, big); dvs.push([tt, big]); }
      if (n0 && tt <= 0.15) sep = Math.max(sep, (cars[0].vx - cars[1].vx) * n0.nx + (cars[0].vz - cars[1].vz) * n0.nz);
      for (const m of [0.1, 0.3]) if (clos[m] == null && tt >= m - 1e-9) clos[m] = vn;
      rec.forEach((r, k) => { const c = cars[k], hr = wrap(c.h - r.hP) / DT * D; r.hP = c.h; if (tt > 0) r.hr.push([tt, hr]); r.w.push([tt, c.w * D]); r.hh += wrap(c.h - r.hh); if (Math.round(tt / DT) % 6 === 0 && tt > 0) { r.hr20.push([tt, wrap(c.h - r.h20) / (6 * DT) * D]); r.h20 = c.h; }
        if (r.v1 == null && tt >= 0.1 - 1e-9) r.v1 = [c.vx, c.vz]; });
      if (trace && tt <= trace) rows.push([tt, ov ? ov.pen * 100 : 0, vn == null ? NaN : vn * 3.6, ...cars.slice(0, 2).flatMap((c, k) => [dv[k] * 3.6, (c.w - p[k][4]) * D, c.w * D, rec[k].hr.length ? rec[k].hr[rec[k].hr.length - 1][1] : 0, Math.hypot(c.vx, c.vz) * 3.6, (c.xgl || 0)])]);
      if (tt >= secs) break;
    }
    if (t0 == null) return { hit: false };
    // the first touch: from the first push to the last one before 0.1 s without any
    let tl = 0; for (const x of pushT) { if (x - tl > 0.1) break; tl = x; }
    const inT = (L, a = 0.1) => L.filter(([t]) => t <= tl + a).map(x => x[1]), w06 = (L) => L.filter(([t]) => t <= 0.6).map(x => x[1]), tot1 = dvs.filter(([t]) => t <= 0.1 + 1e-9).reduce((a, x) => a + x[1], 0);
    const out = { hit: true, nan, vn0: vn0 * 3.6, vn1: clos[0.1] == null ? NaN : clos[0.1] * 3.6, vn3: clos[0.3] == null ? NaN : clos[0.3] * 3.6, e: vn0 > 0.1 ? sep / vn0 : 0, over, mom, blows: cars.map((c, k) => rec[k].blows), touch: tl + DT, touches, pushN: pushT.filter(x => x <= tl).length, all: pushT.length * DT,
      stepShare: tot1 > 0 ? stepDv / tot1 * 100 : 0, stepDv: stepDv * 3.6, gain, lost: (1 - (E0 + gainTot) / E0) * 100, ovMax: ovMax * 100, ovEnd: ovEnd * 100, vrMax: vrMax * 100, vrEnd: vrEnd * 100, pop: pop * 100,
      car: rec.map((r, k) => ({ dv: r.v1 ? Math.hypot(r.v1[0] - r.vp[0], r.v1[1] - r.vp[1]) * 3.6 : NaN, hr20: mm(w06(r.hr20)), rev20: reversals(inT(r.hr20), 10), rev: reversals(inT(r.hr), 10), hr: mm(w06(r.hr)), w: mm(w06(r.w)), revW: reversals(inT(r.w), 10), rev06: reversals(w06(r.hr), 10), after: Math.max(...r.hr.filter(([t]) => t > tl + 0.02 && t <= 0.6).map(x => Math.abs(x[1])), 0), wEnd: Math.max(...r.w.filter(([t]) => t > tl + 0.02 && t <= 0.6).map(x => Math.abs(x[1])), 0), L20: inT(r.hr20) })) };
    if (trace) out.rows = rows;
    return out;
  } finally { Math.random = R0; C.setTest(null); }
}
const med = (L) => { const s = L.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
// a case at n places inside the step: the middle of the eight, the worst where a goal is a limit
function measure(C, R, cs, cv, n = 8) {
  const L = []; for (let k = 0; k < n; k++) L.push(run(C, R, cs, k / n, cv, cs.secs || (cs.n === 'drgnjenje-12' ? 4 : 2)));
  const H = L.filter(x => x.hit); if (!H.length) return { n: cs.n, hit: 0 };
  const g = (f) => med(H.map(f)), w = (f) => Math.max(...H.map(f)), nc = H[0].car.length;
  return { n: cs.n, rec: cs.rec || '', grp: cs.grp, hit: H.length, nan: H.some(x => x.nan), vn: [g(x => x.vn0), g(x => x.vn1), g(x => x.vn3)], e: g(x => x.e), eMax: w(x => x.e), touch: g(x => x.touch), touches: g(x => x.touches), touchesMax: w(x => x.touches), stepShare: g(x => x.stepShare), stepDv: g(x => x.stepDv),
    gain: w(x => x.gain), over: w(x => x.over), mom: w(x => x.mom), blows: Array.from({ length: nc }, (_, k) => w(x => x.blows[k])), lost: g(x => x.lost), ovMax: w(x => x.ovMax), ovEnd: g(x => x.ovEnd), vrMax: w(x => x.vrMax), vrEnd: w(x => x.vrEnd), pop: w(x => x.pop),
    car: Array.from({ length: nc }, (_, k) => ({ dv: g(x => x.car[k].dv), hr20: [Math.min(...H.map(x => x.car[k].hr20[0])), Math.max(...H.map(x => x.car[k].hr20[1]))], hr: [Math.min(...H.map(x => x.car[k].hr[0])), Math.max(...H.map(x => x.car[k].hr[1]))], w: [Math.min(...H.map(x => x.car[k].w[0])), Math.max(...H.map(x => x.car[k].w[1]))],
      rev20: w(x => x.car[k].rev20), rev: w(x => x.car[k].rev), revW: w(x => x.car[k].revW), rev06: w(x => x.car[k].rev06), after: g(x => x.car[k].after), wEnd: g(x => x.car[k].wEnd) })) };
}
// random pairs: any two models without a trailer (every other pair two of the recording's car) at any speed and angle, set so that their boxes meet
// 0.2 s on, each held a little to a side, on the throttle or off it; light: speeds within 8 km/h and at most 14 degrees between them. The same
// seed gives the same pairs. What comes back are run()'s results of those that did touch (o: who they were, rel: how fast they went past or into
// each other, km/h)
function pairs(C, R, cv, n, seed, light) {
  const rnd = seeded(seed), u = (a, b) => a + (b - a) * rnd(), ids = C.MODELS.filter(m => !m.trailer && !m.tl).map(m => m.id), any = () => ids[Math.floor(rnd() * ids.length)], out = [], T = 0.2;
  for (let k = 0; k < n; k++) {
    const same = rnd() < 0.5, ia = same ? ID : any(), ib = same ? ID : any(), vA = u(20, 180) / 3.6;
    const vB = light ? vA + u(-8, 8) / 3.6 : rnd() < 0.15 ? 0 : u(0, 180) / 3.6, hB = light ? u(-14, 14) / D : (rnd() < 0.5 ? u(-30, 30) : u(-180, 180)) / D;
    const dir = u(-Math.PI, Math.PI), stA = u(-0.3, 0.3), stB = u(-0.3, 0.3), gA = rnd() < 0.5 ? 'hold' : 0, gB = rnd() < 0.5 ? 'hold' : 0; let clear = false;
    const r = run(C, R, { n: 'par', mk: () => {
      const A = R.car(ia, 0, 0, 0, vA, true), B = R.car(ib, 0, 0, hB, vB, false), vx = B.vx, vz = B.vz;
      let lo = 0, hi = 14; for (let q = 0; q < 40; q++) { const m = (lo + hi) / 2; B.x = m * Math.cos(dir); B.z = m * Math.sin(dir); if (boxOv(A, B)) lo = m; else hi = m; }
      B.place((hi + 0.02) * Math.cos(dir) - vx * T, (hi + 0.02) * Math.sin(dir) - vz * T, hB); B.vx = vx; B.vz = vz; A.place(-vA * T, 0, 0); A.vx = vA; A.vz = 0;
      clear = !boxOv(A, B); return { cars: [A, B], I: [() => ({ st: stA, thr: gA }), () => ({ st: stB, thr: gB })] };
    } }, 0, cv, 1.6);
    if (r.hit && clear) out.push(Object.assign(r, { rel: Math.hypot(vA - vB * Math.cos(hB), vB * Math.sin(hB)) * 3.6, o: `${ia} ${(vA * 3.6).toFixed(0)}, ${ib} ${(vB * 3.6).toFixed(0)} km/h, ${(hB * D).toFixed(0)}°` }));
  }
  return out;
}
module.exports = { CASES, rig, run, measure, pairs, boxOv, reversals, DT };

if (require.main === module) {
  const argv = process.argv.slice(2), arg = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
  const C = loadCore(), phys = arg('--phys') || 'nova', cv = arg('--cv') != null ? +arg('--cv') : 6, R = rig(C, phys), only = arg('--only'), tr = arg('--trace');
  const f = (x, d = 0) => !Number.isFinite(x) ? '-' : (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);
  if (tr) {
    const cs = CASES.find(x => x.n === tr); const r = run(C, R, cs, +(arg('--ph') || 0.3), cv, 2, +(arg('--tspan') || 0.4));
    console.log('t(ms) prekr.cm pribl | A: dv dw w smer/s v xgl | B: dv dw w smer/s v xgl');
    for (const q of r.rows) console.log([f(q[0] * 1000), f(q[1]), f(q[2], 1), '|', f(q[3], 1), f(q[4]), f(q[5]), f(q[6]), f(q[7]), f(q[8], 2), '|', f(q[9], 1), f(q[10]), f(q[11]), f(q[12]), f(q[13]), f(q[14], 2)].join('\t'));
    process.exit(0);
  }
  if (arg('--pari')) {
    const L = pairs(C, R, cv, +arg('--pari'), +(arg('--seme') || 7), argv.includes('--lahki')), one = (g) => (x) => Math.max(...x.car.map(g)), od10 = (g) => (x) => x.vn0 > 10 ? g(x) : NaN;   // (below 10 km/h the drivers' own steering is as big as the knock; the bounce along the normal says something only of cars that go more into than past each other)
    const F = { 'približevanje, km/h': (x) => x.vn0, 'odboj (bolj naravnost kot mimo)': od10((x) => x.vn0 > 0.5 * x.rel ? x.e : NaN), 'ločenih sunkov': (x) => x.touches, 'največji korak (nad 10 km/h), %': od10((x) => Math.min(100, x.stepShare)), 'vidno vrtenje, °/s': one(c => Math.max(-c.hr20[0], c.hr20[1])), 'vrtilna hitrost po stiku, °/s': one(c => c.wEnd),
      'prekrivanje največ, cm': (x) => x.ovMax, 'prekrivanje po 1,6 s, cm': (x) => x.ovEnd, 'od tega čez zmečkano pločevino največ, cm': (x) => x.vrMax, 'in po 1,6 s, cm': (x) => x.vrEnd, 'premik v enem koraku, cm': (x) => x.pop, 'energija nad začetno, J': (x) => x.over, 'gibalna količina, kg m/s': (x) => x.mom };
    console.log(`${phys}, različica ${cv}: ${L.length} dotikov, napačne številke v ${L.filter(x => x.nan).length}`);
    for (const [n, g] of Object.entries(F)) { const S = L.filter(x => Number.isFinite(g(x))).sort((a, b) => g(a) - g(b)), q = (p) => f(g(S[Math.min(S.length - 1, Math.floor(p * S.length))]), 2).padStart(8), z = S[S.length - 1]; console.log(`${n.padEnd(33)}| sredina ${q(0.5)} | 90 % ${q(0.9)} | 99 % ${q(0.99)} | največ ${q(1)} (${z.o}; približevanje ${f(z.vn0)})`); }
    process.exit(0);
  }
  const out = CASES.filter(c => !only || c.n.includes(only)).map(c => measure(C, R, c, cv));
  if (argv.includes('--json')) { console.log(JSON.stringify(out)); process.exit(0); }
  console.log(`${phys}, različica ${cv}; pribl. prej → 0,1 s → 0,3 s (km/h) | odboj | stik ms, sunkov (največ), delež največjega koraka | Δv igralec/drugi | smer °/s ob 20 Hz igralec; drugi (obrati v stiku: vzorec 20 Hz, vsak korak, samo w) | po stiku °/s | prekr. cm največ/na koncu | +E J v koraku (nad začetno)`);
  for (const r of out) { if (!r.hit) { console.log(r.n, 'BREZ DOTIKA'); continue; }
    const [a, b] = r.car, c = (x) => `${f(x.hr20[0])}..${f(x.hr20[1])} (${x.rev20},${x.rev},${x.revW})`;
    const all = r.car.length > 2 ? ` | vsi: obrati ${r.car.map(x => x.rev).join(',')}; smer do ${f(Math.max(...r.car.map(x => Math.max(-x.hr20[0], x.hr20[1]))))}` : '';
    console.log(`${r.n.padEnd(22)}| ${f(r.vn[0])} → ${f(r.vn[1])} → ${f(r.vn[2])} | ${f(r.e, 2)} (${f(r.eMax, 2)}) | ${f(r.touch * 1000)} ms, ${r.touches} (${r.touchesMax}), ${f(r.stepShare)} % | ${f(a.dv)}/${f(b.dv)} | ${c(a)}; ${c(b)} | ${f(a.after)}/${f(b.after)} (w ${f(a.wEnd)}/${f(b.wEnd)}) | ${f(r.ovMax)}/${f(r.ovEnd)} | ${f(r.gain)} (${f(r.over, 1)})${r.nan ? ' NaN!' : ''}${all}`); }
}
