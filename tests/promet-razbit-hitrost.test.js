// Hitrost razbitega vozila v prometu (pregled #1932): a vehicle of the traffic knocked off its lane is a free body (st 1: v.vx, v.vz) and
// then stands (st 2). Its v.v (the speed along its lane, what the others read: the people stepping onto the road, a lane change on the
// loop, the tests) has to say what it does: 0 when it stands, its real speed while it slides. The old touch added every later touch of a
// car to the v.v of a vehicle standing there (st 2), which it never moves by: a wreck standing with 62 m/s (Caracoles).
//   node tests/promet-razbit-hitrost.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const opts = (o) => Object.assign({ numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2, traffic: true }, o);
const race = (id, o) => { Math.random = seeded(3); const r = new C.Race(new C.Track(C.TRACKS.find(d => d.id === id)), opts(o)); r.start(); return r; };
const TRACK = ['caracoles', 'cusco', 'rastro', 'riohondo'].find(id => C.TRACKS.some(d => d.id === id));
const KMH = 1 / 3.6, DT = 1 / 120, f2 = (x) => (+x || 0).toFixed(2), sp = (v) => Math.hypot(v.vx || 0, v.vz || 0);

// the player's car put against the vehicle (front: head-on, rear: from behind, into its tail) at u m/s, one touch of the game's own
function touch(tf, P, v, where, u) {
  const ch = Math.cos(v.h), sh = Math.sin(v.h), d = (v.len + P.m.len) / 2 - 0.12, k = where === 'front' ? 1 : -1, h = where === 'front' ? v.h + Math.PI : v.h;
  P.place(v.x + ch * d * k, v.z + sh * d * k, h); P.vx = Math.cos(h) * u; P.vz = Math.sin(h) * u; P.w = 0;
  return tf._hitVeh(P, v);
}
// the traffic alone a step on, the race cars out of its way (far up the road: the vehicle only slides and stops)
function steps(tf, P, v, t, each) {
  for (let i = 0, m = Math.round(t / DT); i < m; i++) { P.place(v.x + 400, v.z + 400, 0); P.vx = P.vz = 0; tf.step(DT); if (each && each(i) === false) return i; }
  return -1;
}

for (const real of [0, 1]) {
  const tag = real ? 'Realistična' : 'the old touch';
  for (const [name, pick] of [['a car', (v) => v.kind === 0], ['a bicycle', (v) => v.kind === 4], ['a van', (v) => v.kind === 1]]) {
    C.setTest(real ? { cv: 6 } : null);
    const r = race(TRACK), tf = r.tf, P = r.player, v = tf.veh.find(o => pick(o) && o.st === 0 && !o.off && !o.hid);
    if (!v) { C.setTest(null); check(`${tag}, ${name}: one on ${TRACK}`, name !== 'a car', 'none'); continue; }
    for (const o of tf.veh) if (o !== v) o.nc = 1e9;   // (the others out of the touch)
    for (const c of r.cars) if (c !== P) { c.place(v.x - 600, v.z - 600, 0); c.vx = c.vz = 0; }
    v.v = 60 * KMH; tf._pose(v, 0);
    touch(tf, P, v, 'front', 150 * KMH);   // (head-on at 150 + 60 km/h (at 60 + 60 two cars as heavy as each other just stop): knocked off its lane; a car a wreck)
    check(`${tag}, ${name}: knocked off its lane`, v.st === 1, `st ${v.st}, wreck ${v.wreck | 0}, ${f2(sp(v))} m/s`);
    // sliding: v.v its real speed
    let worst = 0, seen = 0, vmax = 0;
    const end = steps(tf, P, v, 12, () => { if (v.st !== 1) return false; seen++; vmax = Math.max(vmax, sp(v)); worst = Math.max(worst, Math.abs(v.v - sp(v))); });
    check(`${tag}, ${name}: sliding, v.v its real speed`, seen > 0 && vmax > 1 && worst < 1e-9, `${seen} steps, up to ${f2(vmax)} m/s, v.v off by ${worst.toExponential(1)} at most`);
    check(`${tag}, ${name}: it comes to a stop, v.v 0`, end >= 0 && v.st === 2 && v.v === 0 && sp(v) === 0, `st ${v.st}, v.v ${f2(v.v)}, ${f2(sp(v))} m/s`);
    if (v.st !== 2) { C.setTest(null); continue; }
    // standing (too soon to drive on: under 6 s): touched again and again from behind, slowly (5 km/h: shoved, not thrown); between the
    // touches the traffic goes on. Whatever it does (stands, or slides a little and stops again), v.v says that
    let top = 0, off = 0, moved = 0, t2 = 0;
    for (let k = 0; k < 40; k++) {
      touch(tf, P, v, 'rear', 5 * KMH);
      steps(tf, P, v, 0.1, () => { const real = v.st === 0 ? v.v : sp(v); top = Math.max(top, v.v); moved = Math.max(moved, real); off = Math.max(off, Math.abs(v.v - real)); if (v.st === 2) t2++; });
      if (v.st === 0) break;   // (whole enough, it drives on)
    }
    check(`${tag}, ${name}: touched 40 times where it stands, v.v what it does`, off < 1e-9 && top < 5 * KMH * 2, `v.v up to ${f2(top)} m/s, its real speed up to ${f2(moved)} m/s, off by ${off.toExponential(1)} at most, ${t2} steps standing`);
    // and hard (50 km/h from behind): the same
    top = 0; off = 0; moved = 0;
    if (v.st !== 0) for (let k = 0; k < 10; k++) {
      touch(tf, P, v, 'rear', 50 * KMH);
      steps(tf, P, v, 0.25, () => { if (v.st === 0) return false; top = Math.max(top, v.v); moved = Math.max(moved, sp(v)); off = Math.max(off, Math.abs(v.v - sp(v))); });
      if (v.st === 0) break;
    }
    check(`${tag}, ${name}: hit 10 times at 50 km/h where it stands, v.v what it does`, off < 1e-9 && top <= moved + 1e-9, `v.v up to ${f2(top)} m/s, its real speed up to ${f2(moved)} m/s, off by ${off.toExponential(1)} at most`);
    // left alone it stops for good: 0
    steps(tf, P, v, 5, () => v.st !== 2);
    if (v.st !== 0) check(`${tag}, ${name}: left alone, standing with v.v 0`, v.st === 2 && v.v === 0, `st ${v.st}, v.v ${f2(v.v)}`);
    C.setTest(null);
  }
}

// a whole drive: the player on the wrong side of the open road, into what comes; no vehicle off its lane ever says another speed than its own
{
  const r = race(TRACK), tf = r.tf, P = r.player;
  let worst = 0, who = '', off = 0;
  const seen = new Set();
  for (let k = 1; k <= 120 * 150; k++) {
    Math.random = seeded(1000 + k);
    C.aiControl(P, r, DT);
    if (k > 600) { P.inThr = 1; P.inBrk = 0; if (P.q) P.inSteer = Math.max(-1, Math.min(1, (P.q.d + 2.2) * -0.3)); }   // (from 5 s on: full throttle, 2.2 m over the middle)
    if (P.stuckT > 3) r.rescue(P);
    r.step(DT);
    for (const v of tf.veh) { if (v.off || v.st === 0) continue; seen.add(v.id); const real = sp(v), d = Math.abs(v.v - real); if (d > 1e-9) off++; if (d > worst) { worst = d; who = `kind ${v.kind}, st ${v.st}, v.v ${f2(v.v)}, real ${f2(real)} m/s at ${(k * DT).toFixed(1)} s`; } }
  }
  check(`a drive into the traffic of ${TRACK}: every vehicle off its lane with its real speed`, seen.size > 0 && off === 0, `${seen.size} vehicles knocked, ${off} vehicle-steps with another speed${who ? ', the worst: ' + who : ''}`);
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
