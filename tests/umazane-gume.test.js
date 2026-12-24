// Umazane gume (the user's, 23. 12. 2026, »oprijem B, malce«): a car that comes back onto the road from grass or sand holds a little less
// for at most 150 m, and the grip comes back evenly (js/core.js, dirtGrip). On the flat plane of tests/lib/handling.js, in the Nova physics:
// 100-0 km/h right after the grass in ~25.2 m instead of 23.9 m, a corner a few metres wider at most; without grass or sand not one bit of
// the run differs from a car that cannot take any earth on. The cs physics has none of it: the same stop and corner, bit for bit.
//   node tests/umazane-gume.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const C = loadCore(), DT = 1 / 120;
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
const dist = (c, x, z) => Math.hypot(c.x - x, c.z - z);

{ const phys = 'nova';
  const H = require('./lib/handling.js')(C, phys), CAR = 'kaze';
  const dirty = (k) => (c) => { c.dg.k = k; };
  // full brakes from 100 km/h; full lock from 100 km/h until it has turned by 90 degrees, held at that speed: how far it got along its old way
  const stop = (id, k) => { H.wear(dirty(k)); const c = H.mkCar(id, { v: 100 }); for (let i = 0; i < 1200 && c._v > 0.05; i++) H.step(c, { brk: 1 }); H.wear(); return dist(c, 0, 0); };
  const bend = (id, k) => { H.wear(dirty(k)); const c = H.mkCar(id, { v: 100 }); for (let i = 0; i < 1800 && Math.abs(Math.atan2(c.vz, c.vx)) < Math.PI / 2; i++) H.step(c, { st: 1, thr: 'hold' }); H.wear(); return c.x; };
  const a = stop(CAR, 0), b = stop(CAR, 1);
  check(`${phys}: zaustavitev s 100 km/h po travi ~25,2 m namesto 23,9 m`, Math.abs(a - 23.9) < 0.25 && Math.abs(b - 25.2) < 0.25, `${f(a)} -> ${f(b)} m`);
  for (const id of ['rally', 'jastreb']) { const p = stop(id, 1) / stop(id, 0); check(`${phys}: ${id}, zavorna pot daljša za 4-7 %`, p > 1.04 && p < 1.07, f(p, 3)); }
  const w = bend(CAR, 1) - bend(CAR, 0);
  check(`${phys}: ovinek pri 100 km/h malo širši (1,5-4 m)`, w > 1.5 && w < 4, `+${f(w)} m`);

  // the earth: taken on over 10 m of grass (2) or sand (3), then off evenly, gone by 150 m
  for (const sf of [2, 3]) {
    const c = H.mkCar(CAR, { v: 80 }); H.surf(sf); let x0 = c.x; while (c.x - x0 < 12) H.step(c, { thr: 'hold' });
    const on = c.dg.k; H.surf(0); x0 = c.x; let half = null, mono = true, last = on;
    while (c.x - x0 < 152) { H.step(c, { thr: 'hold' }); if (c.dg.k > last) mono = false; last = c.dg.k; if (half == null && c.x - x0 >= 75) half = c.dg.k; }
    check(`${phys}: podlaga ${sf}: umazane po 12 m, na pol po 75 m, čiste po 150 m`, on === 1 && Math.abs(half - 0.5) < 0.02 && mono && c.dg.k === 0, `${f(on)}, ${f(half)}, ${f(c.dg.k)}`);
  }
  { const c = H.mkCar(CAR, { v: 80 }); for (const sf of [0, 1, 4, 5, 6, 7, 8]) { H.surf(sf); for (let i = 0; i < 60; i++) H.step(c, { thr: 'hold', st: 0.2 }); }
    check(`${phys}: asfalt, robnik, tlak, makadam, luža in kocke gum ne umažejo`, c.dg.k === 0); }
  { const c = H.mkCar(CAR, { v: 60 }); c.inPit = true; H.surf(2); for (let i = 0; i < 120; i++) H.step(c, { thr: 'hold' }); check(`${phys}: v boksih se gume ne umažejo`, c.dg.k === 0); H.surf(0); }
  { const c = H.mkCar(CAR, { v: 60 }); c.dg.k = 1; c.place(0, 0, 0); check(`${phys}: nova postavitev avta jih očisti`, c.dg.k === 0); }

  // no grass or sand: bit for bit as a car whose earth is held at nothing (its number can be read, never written)
  { const run = (lock) => { const c = H.mkCar(CAR, { v: 90 }), out = []; if (lock) Object.defineProperty(c, 'dg', { value: Object.freeze({ k: 0 }) });
      for (let i = 0; i < 1800; i++) { H.surf([0, 1, 5, 0, 7, 6][Math.floor(i / 300)]); H.step(c, { st: Math.sin(i / 70), thr: i % 400 < 250 ? 1 : 0, brk: i % 400 > 330 ? 0.8 : 0 }); out.push(c.x, c.z, c.h, c.vx, c.vz, c.w); }
      H.surf(0); return new Float64Array(out); };
    const p = run(false), q = run(true); check(`${phys}: brez trave in peska vožnja bitno enaka`, Buffer.from(p.buffer).equals(Buffer.from(q.buffer)), `${p.length} števil`); }
}
// cs (Klasična): grass and sand leave nothing on its tyres, and it does not even read them
{ const H = require('./lib/handling.js')(C, 'cs');
  const run = (k, o) => { const c = H.mkCar('kaze', { v: 100 }), out = []; c.dg.k = k; for (let i = 0; i < 600 && c._v !== 0 && !(i && c._v < 0.05); i++) { H.step(c, o); out.push(c.x, c.z, c.h, c.vx, c.vz, c.w); } return { c, out: Buffer.from(new Float64Array(out).buffer) }; };
  const s = run(0, { brk: 1 });
  check('cs: zaustavitev s 100 km/h ostane 23,9 m', Math.abs(dist(s.c, 0, 0) - 23.9) < 0.25, `${f(dist(s.c, 0, 0))} m`);
  check('cs: zaviranje in ovinek z umazanimi gumami bitno enaka', s.out.equals(run(1, { brk: 1 }).out) && run(0, { st: 1, thr: 'hold' }).out.equals(run(1, { st: 1, thr: 'hold' }).out));
  for (const sf of [2, 3]) { const c = H.mkCar('kaze', { v: 80 }); H.surf(sf); for (let i = 0; i < 120; i++) H.step(c, { thr: 'hold' }); H.surf(0); H.step(c, { thr: 'hold' }); check(`cs: podlaga ${sf} gum ne umaže`, c.dg.k === 0); }
}
console.log(bad ? `FAIL: ${bad} of ${n}` : `OK: all ${n} checks passed`);
process.exit(bad ? 1 : 0);
