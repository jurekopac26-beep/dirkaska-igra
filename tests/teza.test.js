// Nastavitve → Teža vozil (opts.teza, Core's TEZA; O-7-22). No browser.
//   1. Običajna (teza 0, the default) is the game as it was: a race with teza 0 and one without the option at all run the same, bit for
//      bit (every car's every number, both driving physics), and a car made with teza 0 is its model itself (no clone, no number changed).
//   2. The three heavier steps on the flat test plane (tests/lib/handling.js), a road car, the truck and the tanker, both physics: each
//      step heavier than the one before (the mass, the turning mass, the trailer's), slower from 0 to 100 km/h, a longer way from 100 km/h
//      to a stop, less side grip; never absurd (the heaviest within 2x the time and 1.4x the braking distance).
//   3. A race with the heaviest step (the rivals plan their corners and braking with the same grip and brakes: Race._prof): 60 s on a
//      circuit, every number finite, everyone gets on, few rescues.
//   node tests/teza.test.js
'use strict';
const crypto = require('crypto');
const { loadCore } = require('./lib/core.js');
const S = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const model = (id) => C.MODELS.find(m => m.id === id);
const plain = (c) => { const o = {}; for (const k of Object.keys(c)) { const v = c[k]; if (typeof v === 'number' || typeof v === 'boolean') o[k] = v; } if (c.tl) o.tl = [c.tl.x, c.tl.z, c.tl.h, c.tl.vx, c.tl.vz, c.tl.w]; return o; };

function run(d, o, sec) {
  const T = new C.Track(d), orig = Math.random; Math.random = S.seeded(7);
  try {
    const r = new C.Race(T, o); r.start();
    const d0 = r.cars.map(c => c.dist || 0), h = crypto.createHash('sha1');
    let nan = 0, rescues = 0; const last = new Map();
    for (let k = 1; k <= sec / S.DT; k++) {
      S.stepRace(C, r, k);
      if (k % 30 === 0) h.update(JSON.stringify(r.cars.map(plain)));
      for (const c of r.cars) { if (![c.x, c.z, c.h, c.vx, c.vz, c.w].every(Number.isFinite)) nan++; const q = c.rescues || 0; if (c === r.player && q > (last.get(c) || 0)) rescues++; last.set(c, q); }
    }
    return { digest: h.digest('hex'), nan, rescues, gone: r.cars.map((c, i) => (c.dist || 0) - d0[i]), race: r };
  } finally { Math.random = orig; }
}

const BA = C.TRACKS.find(d => d.id === 'bathurst');
for (const phys of ['cs', 'nova']) {
  const o = (x) => Object.assign({ numAI: 7, playerGrid: 8, playerModel: model('kaze') || C.MODELS[0], laps: 99, assist: 2, phys, seed: 5, difficulty: 1, damage: 2 }, x);
  const a = run(BA, o({}), 40), b = run(BA, o({ teza: 0 })), c = run(BA, o({ teza: 2 }), 40);
  const b2 = run(BA, o({ teza: 0 }), 40);
  check(`${phys}: Običajna (teza 0) runs a race bit for bit as one without the option (8 cars, 40 s)`, a.digest === b2.digest, a.digest.slice(0, 12));
  check(`${phys}: a heavier step does change the race (the option reaches the cars)`, a.digest !== c.digest && !c.nan, c.digest.slice(0, 12));
  void b;
}
{ const M = model('cisterna'), c0 = new C.Car(M, { teza: 0 }), c1 = new C.Car(M, {}), c3 = new C.Car(M, { teza: 3 }), k = C.TEZA[3].m;
  check('teza 0 (and none): the car drives its model itself; teza 3: a clone 1.5x its mass, turning mass and trailer, the shared model untouched',
    c0.m === M && c1.m === M && c0.I === c1.I && c0.brakeG === c1.brakeG && c0.arc === c1.arc && c3.m !== M && c3.m.mass === M.mass * k && Math.abs(c3.I / (M.mass * k * (M.kI * C.TEZA[3].kI) ** 2) - 1) < 1e-9 && c3.tracG < c0.tracG
    && c3.tl.m.mass === M.trailer.mass * k && M.trailer.mass === 30000 && c3.brakeG < c0.brakeG && c3.arc.amax < c0.arc.amax, `${M.mass} -> ${c3.m.mass} kg, trailer ${M.trailer.mass} -> ${c3.tl.m.mass} kg`); }

for (const phys of ['cs', 'nova']) {
  const H = require('./lib/handling.js')(C, phys);
  for (const id of ['kaze', 'titan', 'cisterna'].filter(model)) {
    const R = [0, 1, 2, 3].map(teza => {
      let c = H.mkCar(id, { v: 0, teza }), t = 0; while (c._v * 3.6 < 100 && t < 60) { H.step(c, { thr: 1 }); t += H.DT; }
      c = H.mkCar(id, { v: 100, teza }); const x0 = c.x; let tb = 0; while (c._v > 0.3 && tb < 20) { H.step(c, { thr: 0, brk: 1 }); tb += H.DT; }
      const d = c.x - x0; c = H.mkCar(id, { v: 100, teza }); let ay = 0;
      for (let i = 0; i < 6 / H.DT; i++) { H.step(c, { st: 1, thr: 'hold' }); if (i >= 5 / H.DT) ay = Math.max(ay, Math.abs(c.w) * c._v / H.G); }
      return { t, d, ay, m: c.m.mass };
    });
    const up = (k) => R.every((r, i) => !i || r[k] > R[i - 1][k]), dn = (k) => R.every((r, i) => !i || r[k] < R[i - 1][k] + 1e-9);
    check(`${phys} ${id}: each step heavier, slower to 100 km/h, a longer stop from 100 km/h, no more side grip; the heaviest within 2x / 1.4x of Običajna`,
      up('m') && up('t') && up('d') && dn('ay') && R[3].ay < R[0].ay && R[3].t < 2 * R[0].t && R[3].d < 1.4 * R[0].d,
      R.map(r => `${r.t.toFixed(2)} s / ${r.d.toFixed(1)} m / ${r.ay.toFixed(2)} g`).join(' | '));
  }
}
for (const phys of ['cs', 'nova']) for (const d of [BA, C.TRACKS.find(t => t.id === 'vrsic')].filter(Boolean)) {
  const r = run(d, d.open ? { flying: 15, numAI: 5, playerGrid: 99, playerModel: model('kaze') || C.MODELS[0], laps: 99, assist: 2, phys, seed: 3, difficulty: 1, damage: 2, teza: 3 } : { numAI: 9, playerGrid: 10, playerModel: model('kaze') || C.MODELS[0], laps: 99, assist: 2, phys, seed: 3, difficulty: 1, damage: 2, teza: 3 }, 60);
  const slow = Math.min(...r.gone);
  check(`${phys} ${d.id}: Najtežja (teza 3), a field of cars, 60 s: every number finite, the slowest at least 0.8 km on, at most 1 rescue of the player`, !r.nan && slow > 800 && r.rescues <= 1, `slowest ${slow.toFixed(0)} m, ${r.rescues} rescues`);
}
console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: ${n} checks`);
process.exit(bad ? 1 : 0);
