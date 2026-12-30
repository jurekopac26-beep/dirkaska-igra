// Trki: avto, ki ga drugi avto pritisne ob ograjo (two cars and the barrier: the contact of the cars and the barrier's at once).
//   node tools/trki/pripet.js [--only pritisk-100,...] [--json] [--cv N] [--phys nova|cs] [--trace <case>] [--ph 0..3] [--every N]
//   GAME_ROOT=<other checkout> node tools/trki/pripet.js        the same scenes in another copy of the game (before/after)
// The road is a flat test oval 44 m wide with the barrier on asphalt (as in zid.js, 'siroka'); every step is Race.step itself.
// Each scene runs from four places within a step; the table gives the worst of them. Columns:
//   ograja   how far the worst corner is past the barrier's line, the most / at the end (cm; less than 0: clear of it)
//   avta     how far the cars are in each other beyond their crushed metal, the most / at the end (cm; Core.kVrz)
//   skatli   the same of their boxes (cm)
//   vrt      the pinned car's fastest turning (deg/s); obr: changes of the way it turns over 15 deg/s; tres: changes of the way it goes
//            across the road over 0.3 m/s (a car that rattles between the two)
//   skok     the largest shift of a car in one step beyond its own speed (cm)
//   v        the speeds 0.5 s and 2 s after the first touch (km/h); sk: damage (%); E: the most energy against the start (%, no engine)
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { loadCore } = require(path.join(ROOT, 'tests', 'lib', 'core.js'));
const SIM = require(path.join(ROOT, 'tests', 'lib', 'sim.js'));
const { boxOv, reversals } = require('./posnetek.js');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DT = 1 / 120, D = 180 / Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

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
  const T = new C.Track({ id: 'pripet', name: 'Ravnina, Preizkus', halfWidth: 22, points: ovalPts(1600, 260), startX: 50, edgeBar: 4, walls: [[100, 1400, 1, -1.5, 20]] });
  let i = 0, best = 1e9; for (let k = 0; k < T.px.length; k++) { const d = Math.abs(T.px[k] - 700) + 10 * Math.abs(T.pz[k]); if (d < best) { best = d; i = k; } }
  const ox = T.px[i], oz = T.pz[i], hd = T.hd[i], nx = T.nx[i], nz = T.nz[i], tx = Math.cos(hd), tz = Math.sin(hd), W = T.br[i];   // (W: the barrier's offset on the right)
  const sg = Math.sin(hd) * -nx + Math.cos(hd) * nz > 0 ? 1 : -1;   // (which way of turning points the nose at the barrier)
  // a race with the cars of L: [{ id, s, d, th, v }]; s along the road, d across it (the barrier at W), th the nose towards the barrier, v m/s
  const race = (L) => {
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: model(L[0].id), assist: 2, seed: 9, difficulty: 1, damage: 2, phys }); r.start();
    const cars = L.map((o, k) => {
      let c = r.player;
      if (k) { c = new C.Car(model(o.id), { id: k + 1, isPlayer: true, phys, assist: 2, name: 'B' }); c.grid = k + 1; c.num = k + 1; c.rubber = 1; c.dmgMode = 2; r.cars.push(c); r._placeOnGrid(c, k + 1); }
      c.noReverse = true; c.digitalSteer = false; c.locked = false; return c;
    });
    for (let k = 1; k <= 2 / DT; k++) r.step(DT);   // (the start over)
    cars.forEach((c, k) => { const o = L[k], h = hd + sg * o.th, x = ox + tx * o.s + nx * o.d, z = oz + tz * o.s + nz * o.d;
      c.place(x, z, h); c.locked = false; c.steer = 0; c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.vx = Math.cos(h) * o.v; c.vz = Math.sin(h) * o.v;
      for (let g = 1; g <= c.m.gears.length; g++) { c.gear = g; if (o.v / c.m.rw * c.m.gears[g - 1] * c.m.final * 9.5493 < c.m.redline * 0.9) break; }
      T.query(c.x, c.z, -1, c.q); c._vT = o.v; c._thrI = o.v > 1 ? 0.25 : 0; });
    return { r, cars };
  };
  const off = (c) => (c.x - ox) * nx + (c.z - oz) * nz, along = (c) => (c.x - ox) * tx + (c.z - oz) * tz, vn = (c) => c.vx * nx + c.vz * nz;
  const room = (c) => { const ch = Math.cos(c.h), sh = Math.sin(c.h); let m = 1e9; c.corners.forEach((p, k) => { m = Math.min(m, W - ((c.x + p[0] * ch - p[1] * sh - ox) * nx + (c.z + p[0] * sh + p[1] * ch - oz) * nz) + (C.kZk ? C.kZk(c, k, -nx, -nz) : 0)); }); return m; };   // (the crushed metal of a corner is not there any more)
  // a driver keeping his way along the road at the offset d (+ turns towards the barrier)
  const lane = (c, d) => sg * clamp(-(0.35 * (off(c) - d) + 2.0 * sg * wrap(c.h - hd) + 0.25 * vn(c) / Math.max(5, c.speed)), -1, 1);
  return { C, T, W, sg, race, room, off, along, vn, lane, model, hd };
}

const ID = 'sovadirka', K = 1 / 3.6;
const CASES = [
  // side by side along the barrier, the outer car steers into the inner one for a second and a half
  { n: 'pritisk-100', secs: 3, pin: 1, eng: 1, mk: (R, p, M) => { const dB = R.W - 0.15 - M.wid / 2, dA = dB - M.wid - 0.2 - p * 0.05; return { L: [{ id: ID, s: 0, d: dA, th: 0, v: 100 * K }, { id: ID, s: 0.3, d: dB, th: 0, v: 100 * K }], I: [(c, t) => ({ st: t < 1.5 ? R.sg * 0.25 : R.lane(c, dA), thr: 'hold' }), (c) => ({ st: R.lane(c, dB), thr: 'hold' })] }; } },
  { n: 'pritisk-60', secs: 3, pin: 1, eng: 1, mk: (R, p, M) => { const dB = R.W - 0.15 - M.wid / 2, dA = dB - M.wid - 0.2 - p * 0.05; return { L: [{ id: ID, s: 0, d: dA, th: 0, v: 60 * K }, { id: ID, s: 0.3, d: dB, th: 0, v: 60 * K }], I: [(c, t) => ({ st: t < 1.5 ? R.sg : R.lane(c, dA), thr: 'hold' }), (c) => ({ st: R.lane(c, dB), thr: 'hold' })] }; } },
  { n: 'trije-ob-steni', secs: 3, pin: 1, eng: 1, mk: (R, p, M) => { const dB = R.W - 0.15 - M.wid / 2, d1 = dB - M.wid - 0.2 - p * 0.05, d2 = d1 - M.wid - 0.2; return { L: [{ id: ID, s: -0.4, d: d2, th: 0, v: 100 * K }, { id: ID, s: 0.3, d: dB, th: 0, v: 100 * K }, { id: ID, s: 0, d: d1, th: 0, v: 100 * K }], I: [(c, t) => ({ st: t < 1.5 ? R.sg * 0.35 : R.lane(c, d2), thr: 'hold' }), (c) => ({ st: R.lane(c, dB), thr: 'hold' }), (c, t) => ({ st: t < 1.5 ? R.sg * 0.25 : R.lane(c, d1), thr: 'hold' })] }; } },
  // a car standing along the barrier, hit square in its side
  ...[70, 130].map(v => ({ n: 'bok-ob-steni-' + v, secs: 2.5, pin: 1, mk: (R, p, M) => { const dB = R.W - 0.3 - M.wid / 2; return { L: [{ id: ID, s: 0, d: dB - M.wid / 2 - M.len / 2 - 0.3 - p * v * K * DT, th: Math.PI / 2, v: v * K }, { id: ID, s: 0, d: dB, th: 0, v: 0 }], I: [() => ({}), () => ({})] }; } })),
  // a car with its nose at the barrier, hit from behind
  { n: 'nos-v-steno-60', secs: 2.5, pin: 1, mk: (R, p, M) => { const dB = R.W - 0.2 - M.len / 2; return { L: [{ id: ID, s: 0.2, d: dB - M.len - 0.3 - p * 60 * K * DT, th: Math.PI / 2, v: 60 * K }, { id: ID, s: 0, d: dB, th: Math.PI / 2, v: 0 }], I: [() => ({}), () => ({})] }; } },
  // one into the barrier at 50 km/h and 30 degrees, the other after it at 80
  { n: 'naleti-v-steni', secs: 3, pin: 1, mk: (R, p, M) => { const a = Math.PI / 6, r = M.len / 2 * Math.sin(a) + M.wid / 2 * Math.cos(a), dB = R.W - 0.3 - r - p * 50 * K * DT, g = M.len + 1.5; return { L: [{ id: ID, s: -g * Math.cos(a), d: dB - g * Math.sin(a), th: a, v: 80 * K }, { id: ID, s: 0, d: dB, th: a, v: 50 * K }], I: [() => ({}), () => ({})] }; } },
  // a slow car with its nose at the barrier, pushed from behind on the throttle
  { n: 'zadek-ob-steni', secs: 3, pin: 1, eng: 1, mk: (R, p, M) => { const a = Math.PI / 6, r = M.len / 2 * Math.sin(a) + M.wid / 2 * Math.cos(a), dB = R.W - 0.05 - r; return { L: [{ id: ID, s: -(M.len + 0.3 + p * 0.1) * Math.cos(a), d: dB - (M.len + 0.3 + p * 0.1) * Math.sin(a), th: a, v: 35 * K }, { id: ID, s: 0, d: dB, th: a, v: 15 * K }], I: [(c, t) => ({ thr: t < 2 ? 1 : 0 }), () => ({})] }; } },
  // a lorry leans on the car at the barrier
  { n: 'tovornjak-ob-steni', secs: 3, pin: 1, eng: 1, mk: (R, p, M) => { const N = R.model('titan'), dB = R.W - 0.15 - M.wid / 2, dA = dB - M.wid / 2 - N.wid / 2 - 0.2 - p * 0.05; return { L: [{ id: 'titan', s: 0, d: dA, th: 0, v: 80 * K }, { id: ID, s: 0.3, d: dB, th: 0, v: 80 * K }], I: [(c, t) => ({ st: t < 1.5 ? R.sg * 0.3 : R.lane(c, dA), thr: 'hold' }), (c) => ({ st: R.lane(c, dB), thr: 'hold' })] }; } },
];

function run(C, R, cs, ph, cv, trace, every) {
  const R0 = Math.random; Math.random = SIM.seeded(64); C.setTest(cv != null ? { cv } : null);
  try {
    const M = R.model(ID), S = cs.mk(R, ph, M), { r, cars } = R.race(S.L), n = cars.length, B = cars[cs.pin], mass = cars.map(c => c.m.mass + (c.fuelKg || 0));
    const sum = (c) => (c.dmg || 0) * 100;
    const ke = () => cars.reduce((a, c, k) => a + 0.5 * mass[k] * (c.vx * c.vx + c.vz * c.vz) + 0.5 * c.I * c.w * c.w, 0);
    const E0 = ke(), d0 = cars.map(sum); let t0 = null, eMax = 0, og = -1e9, ogE = 0, vr = 0, vrE = 0, ov = 0, ovE = 0, skok = 0, nan = false; const w = [], vs = [], v = {};
    for (let i = 1; i <= (cs.secs + 1) / DT; i++) {
      const t = (i - 1) * DT;
      cars.forEach((c, k) => { const I = S.I[k](c, t); c.inSteer = I.st || 0; c.inBrk = 0; c.inHand = 0;
        if (I.thr === 'hold') { const e = c._vT - c.speed; c._thrI = clamp(c._thrI + e * 0.8 * DT, 0, 1); c.inThr = clamp(c._thrI + 0.35 * e, 0, 1); } else c.inThr = I.thr || 0; c.hitCar = 0; });
      const p = cars.map(c => [c.x, c.z, c.vx, c.vz]); r.step(DT);
      if (!cars.every(c => Number.isFinite(c.x + c.z + c.h + c.vx + c.vz + c.w))) { nan = true; break; }
      cars.forEach((c, k) => { const s = Math.max(Math.hypot(p[k][2], p[k][3]), Math.hypot(c.vx, c.vz)) * DT; skok = Math.max(skok, Math.hypot(c.x - p[k][0], c.z - p[k][1]) - s); });
      eMax = Math.max(eMax, ke() / E0);
      let o1 = 0, v1 = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const o = boxOv(cars[a], cars[b]); if (!o) continue; o1 = Math.max(o1, o.pen); v1 = Math.max(v1, C.kVrz ? Math.min(o.pen, C.kVrz(cars[a], cars[b])) : o.pen); }
      const g = -Math.min(...cars.map(R.room)); if (t0 == null && (o1 > 0 || cars.some(c => c.hitCar > 0))) t0 = t; if (t0 == null) continue;
      const tt = t - t0; og = Math.max(og, g); ogE = g; ov = Math.max(ov, o1); ovE = o1; vr = Math.max(vr, v1); vrE = v1; w.push(B.w * D); vs.push(R.vn(B));
      for (const m of [0.5, 2]) if (v[m] == null && tt >= m - 1e-9) v[m] = cars.map(c => c.speed * 3.6);
      if (trace && i % every === 0) console.log(tt.toFixed(3).padStart(6), 'og ' + (g * 100).toFixed(1).padStart(6), 'avta ' + (v1 * 100).toFixed(1).padStart(5), '| ' + cars.map(c => 'd ' + (R.W - R.off(c)).toFixed(2) + ' h ' + (R.sg * wrap(c.h - R.hd) * D).toFixed(1).padStart(6) + ' w ' + (c.w * D).toFixed(0).padStart(4) + ' vn ' + R.vn(c).toFixed(2).padStart(6) + ' v ' + (c.speed * 3.6).toFixed(0).padStart(4)).join(' | '));
      if (tt >= cs.secs) break;
    }
    return { nan, hit: t0 != null, og: og * 100, ogE: ogE * 100, vr: vr * 100, vrE: vrE * 100, ov: ov * 100, ovE: ovE * 100, w: Math.max(0, ...w.map(Math.abs)), obr: reversals(w, 15), tres: reversals(vs, 0.3), skok: skok * 100, v05: v[0.5], v2: v[2], dmg: cars.map((c, k) => (sum(c) - d0[k])), E: eMax * 100 };
  } finally { Math.random = R0; C.setTest(null); }
}
function measure(C, R, cs, cv) {
  const L = [0, 0.25, 0.5, 0.75].map(p => run(C, R, cs, p, cv)), mx = (f) => Math.max(...L.map(f)), md = (f) => L.map(f).sort((a, b) => a - b)[2];
  return { n: cs.n, eng: !!cs.eng, nan: L.some(x => x.nan), hit: L.every(x => x.hit), og: mx(x => x.og), ogE: mx(x => x.ogE), vr: mx(x => x.vr), vrE: mx(x => x.vrE), ov: mx(x => x.ov), ovE: mx(x => x.ovE), w: mx(x => x.w), obr: mx(x => x.obr), tres: mx(x => x.tres), skok: mx(x => x.skok),
    v05: L[0].v05 ? L[0].v05.map((_, k) => md(x => x.v05 ? x.v05[k] : 0)) : [], v2: L[0].v2 ? L[0].v2.map((_, k) => md(x => x.v2 ? x.v2[k] : 0)) : [], dmg: L[0].dmg.map((_, k) => mx(x => x.dmg[k])), E: mx(x => x.E) };
}
module.exports = { rig, CASES, run, measure };

if (require.main === module) {
  const C = loadCore(), R = rig(C, opt('--phys', 'nova')), cv = +opt('--cv', 6), only = opt('--only'), tr = opt('--trace');
  if (tr) { run(C, R, CASES.find(c => c.n === tr), +opt('--ph', 0) / 4, cv, true, +opt('--every', 6)); process.exit(0); }
  const out = CASES.filter(c => !only || only.split(',').some(o => c.n.indexOf(o) >= 0)).map(c => measure(C, R, c, cv));
  if (args.includes('--json')) console.log(JSON.stringify(out));
  else { const f = (x, d = 0) => Number(x).toFixed(d), two = (a, b) => (f(a) + '/' + f(b)).padStart(8);
    console.log('prizor               ograja    avta     skatli   vrt obr tres skok  v 0,5 s        v 2 s          sk %          E %');
    for (const m of out) console.log(m.n.padEnd(19), two(m.og, m.ogE), two(m.vr, m.vrE), two(m.ov, m.ovE), f(m.w).padStart(5), f(m.obr).padStart(3), f(m.tres).padStart(4), f(m.skok, 1).padStart(5), ' ' + m.v05.map(x => f(x)).join('/').padEnd(14), m.v2.map(x => f(x)).join('/').padEnd(14), m.dmg.map(x => f(x, 1)).join('/').padEnd(13), m.eng ? '(motor)' : f(m.E, 1), m.nan ? 'NaN!' : '', m.hit ? '' : 'brez dotika'); }
}
