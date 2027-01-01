// Udrtina avtobusa in tovornjaka (odločitev uporabnika na strani Odločitve, 606: globlja; 24. 12.: šipa se razbije, da je ni več, drobci na cesto): a bus or a truck of the traffic struck by a car at about 50 km/h shows a
// dent in its face deep enough for the chase camera (the bumper and the low half of its front; its tail and sides by the damage alone; the
// windscreen and the front side window on the side struck fall out in Realistična (v.ud[2]), crack in the others: tests/browser/promet.test.mjs), though by its weight it takes next to no damage. Only to the eye (v.ud, Traffic._dentSeen): the
// knock, both cars' speeds, the damage and the pieces the same to the bit as without it.
//   node tests/promet-udrtina.test.js
// @run 15 s
// @run with ^js/(core|render)\.js$
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const TRACK = ['caracoles', 'cusco', 'rastro', 'riohondo'].find(id => C.TRACKS.some(d => d.id === id)), KMH = 1 / 3.6, f2 = (x) => (+x || 0).toFixed(2);
const race = () => { Math.random = seeded(3); const r = new C.Race(new C.Track(C.TRACKS.find(d => d.id === TRACK)), { numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2, traffic: true }); r.start(); return r; };

// how deep, by the closing speed
{
  const A = [20, 30, 40, 50, 60, 100, 200].map(k => C.PM.seen(k * KMH));
  check('nothing to 30 km/h, 0.45 m at 50, more with speed, never over 0.9 m', A[0] === 0 && A[1] < 1e-9 && A[2] > 0 && Math.abs(A[3] - 0.45) < 1e-9 && A.every((x, i) => !i || x >= A[i - 1]) && A[4] > A[3] && A[6] === 0.9, A.map(f2).join(' '));
}

// one knock by the game's own touch; off: without the dent to the eye. The car dx to the vehicle's right of its middle
function knock(p, where, u, real, off, side) {
  C.setTest(real ? { cv: 6 } : null);
  const r = race(), tf = r.tf, P = r.player, v = tf.veh.find(o => o.p === p && !o.pm && o.st === 0 && !o.off && !o.hid);
  if (!v) { C.setTest(null); return null; }
  if (off) tf._dentSeen = () => {};
  for (const o of tf.veh) if (o !== v) o.nc = 1e9;
  for (const c of r.cars) if (c !== P) { c.place(v.x - 600, v.z - 600, 0); c.vx = c.vz = 0; }
  v.v = 0; tf._pose(v, 0);
  const ch = Math.cos(v.h), sh = Math.sin(v.h), k = where === 'front' ? 1 : -1, d = (v.len + P.m.len) / 2 - 0.12, s = side || 0, h = where === 'front' ? v.h + Math.PI : v.h;
  P.place(v.x + ch * d * k - sh * s, v.z + sh * d * k + ch * s, h); P.vx = Math.cos(h) * u; P.vz = Math.sin(h) * u; P.w = 0;
  tf._hitVeh(P, v); const ud = v.ud ? v.ud.slice() : [0, 0];
  for (let i = 0; i < 240; i++) { Math.random = seeded(100 + i); r.step(1 / 120); }
  C.setTest(null);
  const st = JSON.stringify([[P.x, P.z, P.h, P.vx, P.vz, P.w, P.dmg, P.dz, P.cd, P.lost], tf.veh.map(o => [o.x, o.y, o.z, o.h, o.v, o.vx, o.vz, o.w, o.st, o.hb, o.wreck, o.dmg, o.dz, o.car ? [o.car.cd, o.car.lost] : 0]), r.debris.length]);
  return { ud, st, v, tf };
}
let kinds = 0;
for (const [p, name] of [[2, 'a bus'], [5, 'a semi'], [6, 'a box truck']]) for (const real of [0, 1]) {
  const tag = `${name}, ${real ? 'Realistična' : 'the old touch'}`, F = knock(p, 'front', 50 * KMH, real); if (!F) continue; kinds++;
  const R = knock(p, 'rear', 50 * KMH, real), R8 = knock(p, 'rear', 80 * KMH, real), L = knock(p, 'front', 25 * KMH, real), H = knock(p, 'front', 60 * KMH, real), A = knock(p, 'front', 50 * KMH, real, 0, 0.8), B = knock(p, 'front', 50 * KMH, real, 0, -0.8);
  check(`${tag}: at 50 km/h a dent in its face, at 25 the cracks' own at most (0.1 m), at 60 more`, F.ud[0] > 0.25 && F.ud[0] < 0.6 && L.ud[0] <= 0.1 && H.ud[0] > F.ud[0], `${f2(F.ud[0])}, ${f2(L.ud[0])}, ${f2(H.ud[0])} m`);
  check(`${tag}: struck from behind, at 50 and at 80 km/h: none`, !R.v.ud && !R8.v.ud && R.ud.every(x => x === 0) && R8.ud.every(x => x === 0));
  check(`${tag}: on the side that was struck`, A.ud[1] > 0.2 && B.ud[1] < -0.2, `right ${f2(A.ud[1])}, left ${f2(B.ud[1])}`);
  const same = [['front', 50], ['rear', 50], ['front', 90]].filter(([w, k]) => knock(p, w, k * KMH, real, 0, 0.4).st !== knock(p, w, k * KMH, real, 1, 0.4).st);
  check(`${tag}: the knock, the speeds, the damage and 2 s after it the same as without it`, same.length === 0, same.join(' '));
  check(`${tag}: the glass ${real ? 'falls out' : 'only cracks'}`, F.ud[2] === real && A.ud[2] === real && B.ud[2] === real, F.ud.join(' '));
  F.tf._whole(F.v); check(`${tag}: back on the road whole`, F.v.ud.every(x => x === 0));
}
{ // struck on its side, at its middle and near its front: none
  const r = race(), tf = r.tf, L = tf.veh.filter(o => (o.p === 2 || o.p > 4) && !o.pm);
  for (const v of L) for (const [a, b] of [[0, 1], [0.7, 1], [0.7, -1], [-0.6, 1]]) { const lx = a * v.len / 2, lz = b * v.wid / 2, ch = Math.cos(v.h), sh = Math.sin(v.h); tf._dent(v, 60 * KMH, v.x + lx * ch - lz * sh, v.z + lx * sh + lz * ch, 1300); }
  check('a bus or a truck struck on its side: none', L.length > 0 && L.every(v => !v.ud), `${L.length}`); }
check('a bus or a truck on the track', kinds > 0, TRACK);
{ const r = race(), tf = r.tf, v = tf.veh.find(o => o.kind === 0 || o.kind === 1); tf._dent(v, 60 * KMH, v.x + Math.cos(v.h) * 2, v.z + Math.sin(v.h) * 2, 1300); check('a car or a van: by its damage alone, as before', v.dmg > 0 && !v.ud, `dmg ${f2(v.dmg)}`); }

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
