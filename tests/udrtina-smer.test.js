// The shape of a dent by how the car was struck (packet P, P7): the core tells the drawing the blow's direction, the struck face's normal, the
// closing speed, the width of what struck and the car's own share of it (js/core.js hitOf, Core.dentHit); the drawing presses the metal in along
// the blow, as a flat face does, deeper with the speed, in folds (js/render.js xWork, xParams, xPress, xFold, xPush, xDent, taken out of the file
// and run on a box of points). Checked: what the core tells in a rear-end crash, a T-bone and a head-on one; the depth by speed against real
// crashes (docs/trki-realizem.md, »Kako je v resnici«); never shallower than the damage's own depth, never past the limits; the flat floor and
// the direction of the press; a blow of which nothing is known: the old round dent; no random number, nothing written into the race's car.
//   node tests/udrtina-smer.test.js
// @run with ^js\/(render|core)\.js$
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js'), { seeded } = require('./lib/sim.js'), handling = require('./lib/handling.js');
const C = loadCore(), H = handling(C, 'cs'), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'render.js'), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('js/render.js: not found: ' + a); return src.slice(i, j); };
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${n}${x ? ' · ' + x : ''}`); };
const f2 = (v) => v.toFixed(2), near = (a, b, d) => Math.abs(a - b) <= d;

// --- the core: how each dent was made -------------------------------------------------------------------------------------------------
// A (the player's) at kmh along x into B, which stands or drives at kmhB, turned by hB, its middle dz to the side
function trk(kmh, kmhB, hB, dz) {
  const R0 = Math.random; Math.random = seeded(64); C.setTest({ cv: 6 });
  try {
    const car = (id, x, z, h, v, p) => { const c = H.mkCar(id, { v: 0 }); c.isPlayer = p; c.place(x, z, h); c.vx = v / 3.6 * Math.cos(h); c.vz = v / 3.6 * Math.sin(h); return c; };
    const A = car('rally', 0, 0, 0, kmh, true), L = A.m.len, B = car('rally', L * (Math.abs(Math.sin(hB)) > 0.7 ? 0.75 : 1) + 0.5, dz || 0, hB, kmhB, false);
    for (let k = 0; k < 240 && !(A.dents.length && B.dents.length); k++) { A.step(1 / 120, H.plane); B.step(1 / 120, H.plane); C.carCollide(A, B); }
    return { A, B, a: C.dentHit(A.dents[0]), b: C.dentHit(B.dents[0]) };
  } finally { Math.random = R0; }
}
const say = (h) => h ? `blow ${f2(h.ux)} ${f2(h.uz)}, face ${f2(h.nx)} ${f2(h.nz)}, ${f2(h.v * 3.6)} km/h, width ${f2(h.w)} m, share ${f2(h.q)}` : 'nothing';
{
  const z = trk(100, 50, 0), t = trk(60, 0, Math.PI / 2), c = trk(50, 50, Math.PI);
  ok('rear-end: the struck car is pushed forward, at its tail', !!z.b && z.b.ux > 0.95 && z.b.nx > 0.95, say(z.b));
  ok('rear-end: the striking car is pushed back, at its nose', !!z.a && z.a.ux < -0.95 && z.a.nx < -0.95, say(z.a));
  ok('rear-end: the closing speed, not the car\'s own (50 of 100 km/h), half of it each', !!z.a && !!z.b && near(z.a.v * 3.6, 50, 3) && near(z.b.v * 3.6, 50, 3) && near(z.a.q, 0.5, 0.05) && near(z.b.q, 0.5, 0.05));
  ok('rear-end: struck by a nose as wide as the car', !!z.b && near(z.b.w, z.A.m.wid, 0.01));
  ok('T-bone: the struck car is pushed sideways, in its flank', !!t.b && Math.abs(t.b.uz) > 0.9 && Math.abs(t.b.nz) > 0.95 && t.b.uz * t.b.nz > 0, say(t.b));
  ok('T-bone: the flank struck by a nose, the nose by a wide flank', !!t.a && !!t.b && near(t.b.w, t.A.m.wid, 0.01) && t.a.w === 0 && t.a.ux < -0.9, say(t.a));
  ok('head-on: both speeds together', !!c.a && !!c.b && near(c.a.v * 3.6, 100, 4) && c.a.ux < -0.95 && c.b.ux < -0.95, say(c.a));
  ok('a blow noted beside the dent, not on it (the recorded state as it was)', !Object.keys(z.B.dents[0]).some((k) => /ux|hit|nx/.test(k)), Object.keys(z.B.dents[0]).join(' '));
  ok('a dent of which nothing is known gives nothing', C.dentHit({}) === null && C.dentHit(null) === null);
}

// --- the drawing: the depth, the shape ------------------------------------------------------------------------------------------------
const D = new Function('Core', `const clamp = Core.clamp, sstep = Core.sstep, XT_DENT = 0.02, XT_RMIN = 0, XT_RKN = 1, XT_RMK = 0; let _xHi = null, _xSp = 0, _xT = null;
const xInit = (v) => v.xc, xRoofAdd = () => {}, xtPick = () => ({ row: {} }), xCrush = () => {}, xAfter = () => {}, xBig = 0, _xo0 = [0, 0, 0, 0, 0], _xo1 = [0, 0, 0, 0, 0];
${cut('  const X_KF = [', '  const _xo0 = [')}
${cut('  function xApply(v, xc, old, K, ', '  // what follows the metal')}
${cut('  let _xFr = null;', '\n  // a blow (the core')}
${cut('  function xDent(v, d) {', '\n  const X_SOFT = ')}
${cut('  const X_SOFT = ', '\n')}
return { xWork, xFold, xPress, xPush, X_SOFT, X_REAR, X_PTS, xTogether, xFlush, xLater, pts: (n) => { xPts = n; xLwN = 0; }, dent: (v, d, hi) => { _xHi = hi; xDent(v, d); return v.xc.cl[v.xc.cl.length - 1]; } };`)(C);
// a box car, 4.4 × 1.8 × 1.3 m from 0.2 m up: points on its outside, every 0.1 m
const X0 = -2.2, X1 = 2.2, HW = 0.9, Y0 = 0.2, HH = 1.3, PTS = (() => { const P = []; for (let y = Y0; y <= Y0 + HH + 1e-9; y += 0.1) { for (let z = -HW; z <= HW + 1e-9; z += 0.1) P.push(X0, y, z, X1, y, z); for (let x = X0; x <= X1 + 1e-9; x += 0.1) P.push(x, y, -HW, x, y, HW); } return new Float32Array(P); })();
function box(dmg) {
  const n = PTS.length / 3, rnd = seeded(5), r1 = new Float32Array(n), r2 = new Float32Array(n); for (let i = 0; i < n; i++) { r1[i] = rnd(); r2[i] = rnd(); }
  const car = Object.freeze({ m: Object.freeze({ len: 4.4, wid: 1.8 }), dmg: dmg || 0.2 });
  return { car, body: { geometry: { attributes: { position: { array: new Float32Array(PTS) } } } }, xc: { am: new Float32Array(n), cr: new Float32Array(n), cl: [], B: { x0: X0, x1: X1, y0: Y0, H: HH, hw: HW, hx: 2.2, capF: 1.2, capR: 0.9, capS: 0.378 }, rest: PTS, on: n, r1, r2, flat: null, rf: null, tab: false } };
}
const put = (hi, amt, lx, lz, dmg) => { const v = box(dmg); return { v, K: D.dent(v, { lx, lz, amt }, hi) }; };
const out = [0, 0, 0, 0, 0], at = (q, x, y, z) => { const m = D.xPush(q.K, q.v.xc, x, y, z, -1, out); return m ? out.slice() : [0, 0, 0, 0, 0]; };
const HIT = { wall: (v) => ({ ux: -1, uz: 0, nx: -1, nz: 0, v, w: 0, q: 1 }), tail: (v) => ({ ux: 1, uz: 0, nx: 1, nz: 0, v, w: 1.8, q: 0.5 }), flank: (v) => ({ ux: 0, uz: -1, nx: 0, nz: -1, v, w: 1.8, q: 0.5 }) };
const R0 = Math.random; Math.random = () => { throw new Error('the drawing drew a random number'); };
try {
  const face = (kmh, dmg) => put(HIT.wall(kmh / 3.6), 0.03, 2.2, 0, dmg), tail = (kmh) => put(HIT.tail(kmh / 3.6), 0.03, -2.2, 0), side = (kmh, u) => put(Object.assign(HIT.flank(kmh / 3.6), u), 0.03, 0, 0.9);
  const w = Math.sqrt(D.xWork(HIT.wall(56 / 3.6))); ok('a rigid wall at 56 km/h: some 0.5 m by the speed (real 0.5-0.8 m)', w > 0.42 && w < 0.8, `${f2(w)} m`);
  ok('the nose goes in no further than the user\'s limit till the car is 70 % gone, then deeper', near(face(56).K.d, D.X_SOFT, 1e-9) && face(56, 0.75).K.d > 0.4, `${f2(face(56).K.d)} and ${f2(face(56, 0.75).K.d)} m`);
  const z5 = tail(50).K.d, z10 = tail(100).K.d; ok('struck from behind at 50 km/h closing: 0.2-0.35 m', z5 > 0.2 && z5 < 0.35, `${f2(z5)} m`);
  ok('from behind at 100 km/h: deeper, inside its own limit', z10 > z5 + 0.1 && z10 <= D.X_SOFT + D.X_REAR + 1e-9, `${f2(z10)} m`);
  const b6 = side(60).K.d; ok('a T-bone at 60 km/h: 0.25-0.4 m into the doors', b6 > 0.25 && b6 < 0.4, `${f2(b6)} m`);
  let up = true, last = 0; for (let k = 5; k <= 200; k += 5) { const d = side(k).K.d; if (d < last - 1e-9 || d > 0.378) up = false; last = d; } ok('the harder the deeper, never past what a flank has', up, `${f2(last)} m at 200 km/h`);
  ok('a graze at 5 km/h: the damage\'s own depth, no more', near(side(5).K.d, 0.378 * Math.tanh(2.1 * 0.03 / 0.378), 1e-6), `${f2(side(5).K.d)} m`);
  ok('a hard dent at a low speed is never made shallower', put(HIT.flank(2), 0.1, 0, 0.9).K.d >= 0.378 * Math.tanh(0.21 / 0.378) - 1e-9);
  const pole = side(40, { w: 0.3, q: 1 }), wide = side(40, { w: 0, q: 1 }); ok('a pole goes in deeper than a wall, and narrower', pole.K.d > wide.K.d * 1.1 && pole.K.fa < 0.2 && wide.K.fa > 0.5, `${f2(pole.K.d)} and ${f2(wide.K.d)} m, half width ${f2(pole.K.fa)} and ${f2(wide.K.fa)} m`);
  const two = (() => { const v = box(0.2); D.dent(v, { lx: 0, lz: 0.9, amt: 0.03 }, HIT.flank(8)); const d = v.xc.cl[0].d; D.dent(v, { lx: 0, lz: 0.9, amt: 0.03 }, HIT.flank(8)); return [d, v.xc.cl[0].d, v.xc.cl.length]; })();
  ok('two equal blows on one place: one dent, deeper, but not twice as deep', two[2] === 1 && two[1] > two[0] * 1.15 && two[1] < two[0] * 1.7, `${f2(two[0])}, then ${f2(two[1])} m`);

  // the flat floor: the metal under the striking nose goes in level, where a round dent (nothing known) falls away from its middle at once
  const y = Y0 + HH * 0.42, q = side(60), r = put(null, 0.12, 0, 0.9), kv = (P) => [0, 0.2, 0.5].map((x) => -at(P, x, y, HW)[2]), a = kv(q), b = kv(r);
  ok('a nose presses the doors in level (0.5 m to the side as deep as in the middle)', a[2] > a[0] * 0.9 && a[0] > 0.2, a.map(f2).join(' ') + ' m');
  ok('a blow of which nothing is known: the old round dent, falling away from its middle', !r.K.P && b[0] > 0.1 && b[2] < b[0] * 0.75, b.map(f2).join(' ') + ' m');
  const s = Math.SQRT1_2, slant = side(60, { ux: -s, uz: -s }), m = at(slant, 0, y, HW), str = at(q, 0, y, HW);
  ok('a slanting blow pushes the metal along it, a straight one straight in', m[0] < -0.3 * -m[2] && m[2] < 0 && Math.abs(str[0]) < 0.02, `slanting ${f2(m[0])} ${f2(m[2])}, straight ${f2(str[0])} ${f2(str[2])} m`);
  ok('the far side stays as it was', at(q, 0, y, -HW).every((e) => e === 0) && at(tail(50), X1, y, 0).every((e) => e === 0));

  // the folds: sheet pressed 0.3 m in buckles by centimetres, with edges; a graze does not
  const fold = (P) => { let lo = 0, hi = 0; for (let i = 0; i < PTS.length / 3; i++) { const j = i * 3, ex = PTS[j] - P.K.px, ez = PTS[j + 2] - P.K.pz; const a = P.K.d * D.xPress(P.K, ex, PTS[j + 1], ez); if (!(a > 0.015)) continue; const f = D.xFold(P.K, ex, PTS[j + 1], ez, 0.5, a); lo = Math.min(lo, f); hi = Math.max(hi, f); } return hi - lo; };
  const g1 = fold(side(60)), g2 = fold(side(5)), g3 = fold(tail(50)); ok('the pressed metal lies in folds of centimetres, a graze\'s are far smaller', g1 > 0.06 && g1 < 0.15 && g3 > 0.06 && g3 < 0.15 && g2 > 0.01 && g2 < 0.045, `flank ${f2(g1)}, tail ${f2(g3)}, graze ${f2(g2)} m`);
  // a frame's knocks on one car pushed in together (xTogether, xFlush): the metal lies as knock by knock; two ends, a flank, one place twice
  const HITS = [[HIT.wall(12), 0.05, 2.2, 0.2], [HIT.wall(20), 0.04, 2.2, -0.3], [HIT.tail(14), 0.05, -2.2, 0], [HIT.flank(10), 0.03, 0.2, 0.9], [HIT.wall(16), 0.05, 2.2, 0.1]];
  const metal = (dmg, one) => { const v = box(dmg); if (!one) D.xTogether(); for (const [hi, amt, lx, lz] of HITS) D.dent(v, { lx, lz, amt }, hi); if (!one) D.xFlush(v); return v; };
  for (const dmg of [0.2, 0.8]) {
    const a = metal(dmg, true), b = metal(dmg, false), A = a.body.geometry.attributes.position.array, B = b.body.geometry.attributes.position.array; let far = 0, mv = 0; for (let i = 0; i < A.length; i++) { far = Math.max(far, Math.abs(A[i] - B[i])); mv = Math.max(mv, Math.abs(B[i] - PTS[i])); }
    ok(`a frame's knocks together: the same metal as one by one (damage ${dmg})`, far < 1e-5 && mv > 0.1 && a.xc.cl.length === b.xc.cl.length, `apart at most ${far.toExponential(1)} m, pushed ${f2(mv)} m, ${b.xc.cl.length} dents of ${HITS.length} knocks`);
  }
  // a pile-up: past the frame's points the rivals' knocks wait three frames, then one goes, then two, then three; the player's never wait, nor anyone's while there is room
  { const riv = () => ({ v: { xOn: true }, c: { dents: [{}] } }), Q = [1, 2, 3, 4, 5, 6].map(riv), me = { v: { xOn: true }, c: { dents: [{}], isPlayer: true } }, went = []; D.pts(0); const free = !D.xLater(Q[0].v, Q[0].c);
    for (let f = 1; f <= 6; f++) { D.pts(D.X_PTS); if (D.xLater(me.v, me.c)) went.push('player waits'); for (const q of Q) if (q.c.dents.length && !D.xLater(q.v, q.c)) { q.c.dents = []; went.push(f); } }
    ok('a pile-up: the rivals\' knocks wait three frames, then go one, two, three a frame; the player\'s never wait', free && went.join(' ') === '4 5 5 6 6 6', 'frames ' + went.join(' ')); }
  ok('the same blow twice: the same dent to the last bit', JSON.stringify(at(side(60), 0.3, y, HW)) === JSON.stringify(at(side(60), 0.3, y, HW)));
} finally { Math.random = R0; }
if (bad) { console.log(`FAIL ${bad}`); process.exit(1); }
console.log('udrtina-smer: the dent follows the blow');
