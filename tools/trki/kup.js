// Trki: kup avtov na ozkem mestu (a pile-up at a narrow place): how long and how deep the cars stay in each other.
//   node tools/trki/kup.js [--only ozko-8,...] [--json] [--cv N] [--phys nova|cs]
//   GAME_ROOT=<other checkout> node tools/trki/kup.js        the same scenes in another copy of the game (before/after)
// A flat road 8 m wide between two barriers; every step is Race.step itself, so the barriers push back as in a race. Each scene
// runs with several seeds (gaps, angles, speeds). What is measured is the thickness of the part two cars have in common, of what
// is LEFT of their bodies: crushed metal is not there any more (Core.kZm; an older copy of the game crushes nothing in the
// contact, so there it is the whole boxes). Columns, the sum or the worst over the seeds:
//   nad10, nad20   seconds in which at least one pair was over 10 and 20 cm in each other
//   najvec, konec  the thickest it got and what is left at the end (cm)
//   skatli         the same for the whole boxes, crushed metal counted, the most / at the end (cm)
//   trese          steps in which a car's speed jumped by more than 1 m/s after the first 1.5 s (a pile that rattles)
//   zid            how far the worst corner got past the barrier's line (cm; crushed metal not counted)
//   korak          the time of one step of the race (microseconds, the median of the seeds)
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { loadCore } = require(path.join(ROOT, 'tests', 'lib', 'core.js'));
const SIM = require(path.join(ROOT, 'tests', 'lib', 'sim.js'));
const { boxOv } = require('./posnetek.js');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DT = 1 / 120, K = 1 / 3.6, KOT = 0.3, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// ---- how thick the common part of what is left of two cars is (m), on a grid of 10 cm
function globina(C, c, x, z) {   // how deep a point is in what is left of the car (rounded corners); under 0: outside
  const ch = Math.cos(c.h), sh = Math.sin(c.h), dx = x - c.x, dz = z - c.z, u = dx * ch + dz * sh, v = dz * ch - dx * sh, l = c.m.len / 2, w = c.m.wid / 2;
  if (Math.abs(u) > l || Math.abs(v) > w) return -1;
  const k = C.kZm || (() => 0), p = Math.min(l - u - k(c, 0, x, z), l + u - k(c, 4, x, z)), q = Math.min(w + v - k(c, 2, x, z), w - v - k(c, 6, x, z));
  return p <= 0 || q <= 0 ? Math.min(p, q) : p < KOT && q < KOT ? KOT - Math.hypot(KOT - p, KOT - q) : Math.min(p, q);
}
function skupno(C, a, b) {
  const ch = Math.cos(a.h), sh = Math.sin(a.h), l = a.m.len / 2, w = a.m.wid / 2, s = 0.1; let m = 0;
  for (let u = -l + s / 2; u < l; u += s) for (let v = -w + s / 2; v < w; v += s) {
    const x = a.x + u * ch - v * sh, z = a.z + u * sh + v * ch, q = globina(C, b, x, z);
    if (q > m) m = Math.max(m, Math.min(q, globina(C, a, x, z)));
  }
  return 2 * m;
}

// ---- the road and the cars
function ovalPts(L, R) {
  const p = [], r = Math.PI / 180;
  for (let x = 0; x < L; x += 100) p.push([x, 0]);
  for (let a = -90; a < 90; a += 15) p.push([L + R * Math.cos(a * r), R + R * Math.sin(a * r)]);
  for (let x = L; x > 0; x -= 100) p.push([x, 2 * R]);
  for (let a = 90; a < 270; a += 15) p.push([R * Math.cos(a * r), R + R * Math.sin(a * r)]);
  return p;
}
function rig(C, phys) {
  const model = (id) => C.MODELS.find(m => m.id === id);
  const T = new C.Track({ id: 'kup', name: 'Ozka cesta, Preizkus', halfWidth: 3.4, points: ovalPts(1600, 260), startX: 50, edgeBar: 0.6 });
  let i = 0, best = 1e9; for (let k = 0; k < T.px.length; k++) { const d = Math.abs(T.px[k] - 700) + 10 * Math.abs(T.pz[k]); if (d < best) { best = d; i = k; } }
  const ox = T.px[i], oz = T.pz[i], hd = T.hd[i], nx = T.nx[i], nz = T.nz[i], tx = Math.cos(hd), tz = Math.sin(hd), sg = Math.sin(hd) * -nx + Math.cos(hd) * nz > 0 ? 1 : -1;
  // the cars of L: [{ id, s, d, th, v }]: s along the road, d across it, th the nose turned from the road, v m/s
  const race = (L) => {
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: model(L[0].id), assist: 2, seed: 9, difficulty: 1, damage: 2, phys }); r.start();
    const cars = L.map((o, k) => {
      let c = r.player;
      if (k) { c = new C.Car(model(o.id), { id: k + 1, isPlayer: true, phys, assist: 2, name: 'B' }); c.grid = k + 1; c.num = k + 1; c.rubber = 1; c.dmgMode = 2; r.cars.push(c); r._placeOnGrid(c, k + 1); }
      c.noReverse = true; c.digitalSteer = false; c.locked = false; return c;
    });
    for (let k = 1; k <= 2 / DT; k++) r.step(DT);   // (the start over)
    cars.forEach((c, k) => { const o = L[k], h = hd + sg * o.th;
      c.place(ox + tx * o.s + nx * o.d, oz + tz * o.s + nz * o.d, h); c.locked = false; c.steer = c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.vx = Math.cos(h) * o.v; c.vz = Math.sin(h) * o.v;
      for (let g = 1; g <= c.m.gears.length; g++) { c.gear = g; if (o.v / c.m.rw * c.m.gears[g - 1] * c.m.final * 9.5493 < c.m.redline * 0.9) break; }
      T.query(c.x, c.z, -1, c.q); });
    return { r, cars };
  };
  const off = (c) => (c.x - ox) * nx + (c.z - oz) * nz, vn = (c) => c.vx * nx + c.vz * nz;
  // how far the worst corner is past either barrier (m)
  const cez = (c) => { const ch = Math.cos(c.h), sh = Math.sin(c.h); let m = -1e9; c.corners.forEach((p, k) => { const d = (c.x + p[0] * ch - p[1] * sh - ox) * nx + (c.z + p[0] * sh + p[1] * ch - oz) * nz, z = (s) => (C.kZk ? C.kZk(c, k, -s * nx, -s * nz) : 0);
    m = Math.max(m, d - T.br[i] - z(1), -d - T.bl[i] - z(-1)); }); return m; };
  const lane = (c, d) => sg * clamp(-(0.35 * (off(c) - d) + 2.0 * sg * wrap(c.h - hd) + 0.25 * vn(c) / Math.max(5, c.speed)), -1, 1);
  return { C, T, race, cez, lane, model, bl: T.bl[i], br: T.br[i] };
}

// ---- scenes: L the cars, I(k, c, t) what the driver of the car k does
const ID = 'sovadirka';
// a car stands across the road, o.n - 1 cars run into it in two files; the drivers keep the throttle for the first o.plin seconds
const ozko = (o) => (R, q) => {
  const M = R.model(ID), L = [{ id: ID, s: 0, d: (q() - 0.5) * 0.6, th: Math.PI / 2 - (q() - 0.5) * 0.4, v: 0 }]; let s = -M.wid / 2;
  for (let k = 1; k < o.n; k++) { if (k % 2) s -= M.len + 0.6 + q() * 1.6; L.push({ id: ID, s: s - (k % 2 ? 0 : 0.4 + q() * 1.2), d: (k % 2 ? -1 : 1) * (1.35 + q() * 0.35), th: (q() - 0.5) * 0.06, v: (o.v + 4 * k + q() * 8) * K }); }
  return { L, I: (k, c, t) => k ? { st: R.lane(c, L[k].d), thr: t < o.plin ? 1 : 0.25 } : {} };
};
// a queue nose to tail, each faster than the one before it, the front half brakes
const kolona = (o) => (R, q) => {
  const M = R.model(ID), L = []; let s = 0; for (let k = 0; k < o.n; k++) { L.push({ id: ID, s, d: (k % 2) * 0.2 + (q() - 0.5) * 0.1, th: 0, v: (o.v + 7 * k) * K }); s -= M.len + 0.6 + q() * 0.4; }
  return { L, I: (k, c) => ({ st: R.lane(c, L[k].d), thr: k < o.n / 2 && o.brk ? 0 : 0.5, brk: k < o.n / 2 ? o.brk || 0 : 0 }) };
};
// a crowd at a start: two files of cars of different makes, the ones behind faster, not quite straight
const gneca = (o) => (R, q) => {
  const ids = ['sovadirka', 'kolibri', 'medved', 'rally', 'muscle', 'mravlja'], L = []; let s = 0;
  for (let k = 0; k < o.n; k++) { const M = R.model(ids[k % ids.length]); if (k % 2 === 0) s -= 5 + q() * 1.2; L.push({ id: M.id, s: s + (q() - 0.5) * 0.5, d: (k % 2 ? 1 : -1) * (1.45 + q() * 0.25), th: (q() - 0.5) * 0.3, v: (40 + 7 * (k >> 1) + q() * 14) * K }); }
  return { L, I: (k, c, t) => ({ st: R.lane(c, L[k].d), thr: t < 2 ? 1 : 0, brk: t > 2 && k < o.n / 2 ? 0.4 : 0 }) };
};
const CASES = [
  { n: 'ozko-5', secs: 4, mk: ozko({ n: 5, v: 45, plin: 1.2 }) },
  { n: 'ozko-8', secs: 4, mk: ozko({ n: 8, v: 45, plin: 1.2 }) },
  { n: 'ozko-8-plin', secs: 4, mk: ozko({ n: 8, v: 30, plin: 9 }) },
  { n: 'kolona-8', secs: 4, mk: kolona({ n: 8, v: 60 }) },
  { n: 'kolona-8-zavira', secs: 4, mk: kolona({ n: 8, v: 90, brk: 0.2 }) },
  { n: 'gneca-12', secs: 4, mk: gneca({ n: 12 }) },
  { n: 'gneca-22', secs: 4, mk: gneca({ n: 22 }) },   // (the largest field a race can have)
];

function run(C, R, cs, seed, cv) {
  const R0 = Math.random; Math.random = SIM.seeded(64); C.setTest(cv != null ? { cv } : null);
  try {
    const S = cs.mk(R, SIM.seeded(1000 + 17 * seed)), { r, cars } = R.race(S.L), n = cars.length, o = { nan: false, nad10: 0, nad20: 0, najvec: 0, konec: 0, skatli: 0, skatliK: 0, trese: 0, zid: -1e9, kdaj: 0, par: '', E: 0 };
    const mass = cars.map(c => c.m.mass + (c.fuelKg || 0)), N = Math.round(cs.secs / DT), V = 6, us = [];
    for (let i = 1; i <= N; i++) {
      const t = (i - 1) * DT, v = cars.map(c => [c.vx, c.vz]);
      cars.forEach((c, k) => { const I = S.I(k, c, t); c.inSteer = I.st || 0; c.inThr = I.thr || 0; c.inBrk = I.brk || 0; c.inHand = 0; c.hitCar = c.hitWall = 0; });
      const t0 = process.hrtime.bigint(); r.step(DT); us.push(Number(process.hrtime.bigint() - t0) / 1000);
      if (!cars.every(c => Number.isFinite(c.x + c.z + c.h + c.vx + c.vz + c.w))) { o.nan = true; break; }
      if (t > 1.5) o.trese += cars.filter((c, k) => Math.hypot(c.vx - v[k][0], c.vz - v[k][1]) > 1).length;
      o.zid = Math.max(o.zid, ...cars.map(R.cez));
      if (i % V && i !== N) continue;
      let m = 0, w = 0;
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const x = boxOv(cars[a], cars[b]); if (!x) continue; w = Math.max(w, x.pen); if (x.pen <= 0.02) continue; const g = skupno(C, cars[a], cars[b]); if (g > m) { m = g; if (g > o.najvec) { o.najvec = g; o.kdaj = t; o.par = a + '-' + b; } } }
      if (m > 0.1) o.nad10 += V * DT; if (m > 0.2) o.nad20 += V * DT; o.konec = m; o.skatli = Math.max(o.skatli, w); o.skatliK = w;
    }
    us.sort((a, b) => a - b); o.us = us[us.length >> 1]; o.dmg = cars.reduce((a, c) => a + (c.dmg || 0), 0) / n; o.sum = cars.reduce((a, c, k) => a + mass[k] * (c.x + c.z), 0);
    return o;
  } finally { Math.random = R0; C.setTest(null); }
}
// one row of the table: the seeds of a scene together
function vrsta(C, R, cs, cv, seeds) {
  const A = []; for (let s = 1; s <= seeds; s++) A.push(run(C, R, cs, s, cv));
  const max = (f) => Math.max(...A.map(f)), sum = (f) => A.reduce((a, x) => a + f(x), 0), w = A.reduce((a, x) => (x.najvec > a.najvec ? x : a), A[0]);
  return { n: cs.n, nan: A.some(x => x.nan), nad10: sum(x => x.nad10), nad20: sum(x => x.nad20), najvec: 100 * max(x => x.najvec), konec: 100 * max(x => x.konec), skatli: 100 * max(x => x.skatli), skatliK: 100 * max(x => x.skatliK), trese: sum(x => x.trese),
    zid: 100 * max(x => x.zid), us: A.map(x => x.us).sort((a, b) => a - b)[seeds >> 1], dmg: 100 * sum(x => x.dmg) / seeds, naj: `seme ${A.indexOf(w) + 1}, ${w.par} ob ${w.kdaj.toFixed(2)} s` };
}

if (require.main === module) {
  const C = loadCore(), R = rig(C, opt('--phys', process.env.FIZ || 'nova')), cv = +opt('--cv', 6), only = opt('--only', '').split(',').filter(Boolean), seeds = +opt('--semen', 4), out = [];
  if (!args.includes('--json')) console.log(`${path.basename(ROOT)}, ${seeds} semen, ovira ${R.bl.toFixed(1)} in ${R.br.toFixed(1)} m od sredine\n${'prizor'.padEnd(16)} nad10  nad20  najvec konec  skatli     trese  zid    korak  poskodba`);
  for (const cs of CASES) { if (only.length && !only.includes(cs.n)) continue; const m = vrsta(C, R, cs, cv, seeds); out.push(m);
    if (!args.includes('--json')) console.log(`${m.n.padEnd(16)} ${m.nad10.toFixed(2).padStart(5)}  ${m.nad20.toFixed(2).padStart(5)}  ${m.najvec.toFixed(1).padStart(5)} ${m.konec.toFixed(1).padStart(5)}  ${m.skatli.toFixed(0).padStart(4)}/${m.skatliK.toFixed(0).padEnd(4)} ${String(m.trese).padStart(6)}  ${m.zid.toFixed(1).padStart(5)}  ${m.us.toFixed(0).padStart(5)}  ${m.dmg.toFixed(1).padStart(5)}  ${m.nan ? 'NaN ' : ''}${m.naj}`); }
  if (args.includes('--json')) console.log(JSON.stringify(out));
}
module.exports = { rig, run, vrsta, skupno, globina, CASES, DT };
