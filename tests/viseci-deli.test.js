// The parts that hang loose on a battered car (js/render.js HANG, kitLoosen, kitHang): the functions themselves, taken out of render.js, on a
// small body of plates driven by a made-up drive (braking, bends, kerbs, landings). They swing within their stops with no jerk, the same on
// every run and close at 30 and 120 frames a second, stand again exactly where they were loosened once the car stops, and then nothing is
// sent to the card; a bumper hangs by the end on the less battered side with the other end on the road, never under it, nor when the wheel
// under that end is gone and the body sags onto it (kitSag, poseFit; these with the game's own three.js); an undamaged car
// has no hanging part and its frame ends at once. A part that hangs is bent the more the harder its zone was hit, before it goes (BOW, kitBend),
// one that goes at once is bent as it goes (kitBendOff). Nothing here draws a random number or writes into the race's car.
//   node tests/viseci-deli.test.js
// @run with ^js\/render\.js$
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js'), { seeded } = require('./lib/sim.js');
const Core = loadCore(), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'render.js'), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('js/render.js: not found: ' + a); return src.slice(i, j); };
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${n}${x ? ' · ' + x : ''}`); };
const code = cut('  const HANG = {', '  // part `name` off: its live ranges copied'), spare = cut('  function kitSpare(', '\n  }\n') + '\n  }\n';
const sag = cut('  function kitSag(v) {', '  // a loose piece\'s turn that lays it');
class V3 { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }
class Quat { setFromAxisAngle() { return this; } }
const mk = new Function('Core', 'THREE', 'XC', 'views', 'cam', 'clock', `let time = 0; const clamp = Core.clamp, xQuiet = false, kitTailHost = () => ({}), kitPanes = () => {}, kitSpareAx = () => null, spareTh = () => 0;
${cut('  const KIT_LOOSE = {', '\n  const KIT_WHEEL')}\n${code}\n${spare}\n${sag}
return { HANG, BOW, kitLoosen, kitHang, kitSpare, kitBend, kitBendOff, kitSag, poseFit, hangNear, tick: (dt) => { time += dt; } };`);

// a body of plates: name -> [x0, x1, y0, y1, z0, z1], each a grid of points on its box's outer faces, its inner range a copy 2 cm in
const PLOCE = { hood: [0.7, 2.1, 0.8, 0.9, -0.7, 0.7], trunk: [-2.1, -1.3, 0.85, 0.95, -0.65, 0.65], bumperF: [1.95, 2.3, 0.22, 0.6, -0.85, 0.85], bumperR: [-2.3, -1.95, 0.25, 0.6, -0.85, 0.85],
  doorL: [-0.5, 0.6, 0.3, 0.85, -0.88, -0.8], doorR: [-0.5, 0.6, 0.3, 0.85, 0.8, 0.88], mirrorL: [0.45, 0.62, 0.9, 1.05, -1.05, -0.88], fenderL: [0.65, 1.9, 0.35, 0.8, -0.88, -0.8], wing: [-2.2, -1.9, 1.15, 1.2, -0.7, 0.7] };
function body(hinges) {
  const P = [], N = [], ranges = { body: { o: [0, 0], i: [0, 0] } }, put = (B, s) => { const a = P.length / 3; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) for (const k of [0, 1]) {
    const f = [i / 6, j / 6, k], D = [B[1] - B[0], B[3] - B[2], B[5] - B[4]], ax = D[0] <= D[1] && D[0] <= D[2] ? [2, 0, 1] : D[1] <= D[2] ? [0, 2, 1] : [0, 1, 2], q = [f[ax[0]], f[ax[1]], f[ax[2]]];
    P.push(B[0] + s + (B[1] - B[0] - 2 * s) * q[0], B[2] + s + (B[3] - B[2] - 2 * s) * q[1], B[4] + s + (B[5] - B[4] - 2 * s) * q[2]); N.push(0, 1, 0); } return [a, P.length / 3]; };
  for (const n in PLOCE) ranges[n] = { o: put(PLOCE[n], 0), i: [0, 0] }; for (const n in PLOCE) ranges[n].i = put(PLOCE[n], 0.02);
  for (const n in hinges || {}) ranges[n].hinge = hinges[n];
  const at = (a) => ({ array: new Float32Array(a), needsUpdate: false, updateRange: { offset: 0, count: -1 } });
  return { attributes: { position: at(P), normal: at(N) }, userData: { ranges, outerN: ranges.wing.o[1], N: P.length / 3 } };
}
const MODEL = { id: 'plosce', len: 4.6, wid: 1.8, kit: 1, a: 1.35, b: 1.3, rw: 0.33 }, OP = Core.partsOf; Core.partsOf = (m) => m === MODEL ? {} : OP(m);
function car(hinges, cd) {
  const g = body(hinges), c = { id: 3, m: MODEL, isPlayer: true, x: 0, z: 0, h: 0, vx: 0, vz: 0, speed: 0, cd: cd || [0.2, 0.6, 0.2, 0.6], ws: [0, 0, 0, 0], onCurb: false, air: false };
  const v = { car: c, grp: { position: new V3() }, bodyG: { rotation: new V3(), position: new V3() }, body: { geometry: g, matrix: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] } }, tail: { geometry: { userData: {}, attributes: {} } },
    kit: { ajar: {}, dead: {}, ver: 1, E: { body: {} }, spares: null }, lights: [], crack: null, glassTris: null, xOn: true };
  return { v, c, g };
}
// the drive: secs of it at fps, from rnd's own choices every 0.4 s: braking, power, bends, kerbs, a jump; then the car stands for `rest` s
function drive(R, o, fps, secs, rest, each) {
  const rnd = seeded(77), dt = 1 / fps; let ax = 0, w = 0, y = 0, vy = 0, next = 0, t = 0; const { v, c } = o;
  for (; t < secs + rest; t += dt) {
    if (t < secs) { if (t >= next) { next += 0.4; const q = rnd(), s = rnd(), j = rnd(); ax = q < 0.3 ? -11 : q < 0.7 ? 6 : 0; w = (s - 0.5) * 1.4; c.onCurb = s > 0.8; c.ws[1] = s > 0.8 ? 1 : 0; if (j > 0.9 && !c.air) { c.air = true; vy = 2.2; } }
      c.speed = Math.min(55, Math.max(3, c.speed + ax * dt)); c.h += w * Math.min(1, 14 / c.speed) * dt; } else c.speed = Math.max(0, c.speed - 14 * dt);
    if (c.air) { y += vy * dt; vy -= 9.8 * dt; if (y <= 0) { y = 0; c.air = false; } } if (t >= secs) { c.onCurb = false; c.ws[1] = 0; }
    c.vx = Math.cos(c.h) * c.speed; c.vz = Math.sin(c.h) * c.speed; v.grp.position.y = y; v.bodyG.rotation.x = t < secs ? 0.03 * Math.sin(3 * t) : 0; v.bodyG.rotation.z = t < secs ? 0.015 * Math.sin(2.1 * t) : 0;
    R.tick(dt); R.kitSpare(v, c); if (each) each(t, dt);
  }
}
const low = (o, n) => { const a = o.g.attributes.position.array, r = o.v.body.geometry.userData.ranges[n], roll = o.v.bodyG.rotation.x, pitch = o.v.bodyG.rotation.z; let g = 1e9; for (let i = r.o[0]; i < r.o[1]; i++) g = Math.min(g, a[i * 3 + 1] + pitch * a[i * 3] - roll * a[i * 3 + 2]); return g; };
const deg = (x) => (x * 180 / Math.PI).toFixed(1);

// 1. every kind of part: within its stops, no jerk, back at rest exactly, nothing sent then
{
  const R = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: { on: 1 } }, [], {}), o = car(), names = Object.keys(PLOCE), at = o.g.attributes;
  for (const n of names) R.kitLoosen(o.v, o.c, n); const L = o.v.kit.hang, rest = at.position.array.slice(), restN = at.normal.array.slice();
  ok('every loose part has its own swing', L && L.length === names.length && names.every(n => L.some(H => H.n === n)), L && L.map(H => H.n).join(' '));
  const S = {}; for (const H of L) S[H.n] = { lo: 0, hi: 0, step: 0, a: 0, over: 0, last: 0 };
  let sent = 0, rests = 0, fin = true; drive(R, o, 60, 40, 8, (t) => {
    for (const H of L) { const q = S[H.n]; q.lo = Math.min(q.lo, H.s); q.hi = Math.max(q.hi, H.s); q.step = Math.max(q.step, Math.abs(H.s - q.a)); q.a = H.s; q.over = Math.max(q.over, H.s - H.h0 - 1e-6, -H.lo - H.s - 1e-6); if (!Number.isFinite(H.s)) fin = false; }
    if (t > 47) { rests++; if (at.position.needsUpdate || at.normal.needsUpdate) sent++; } at.position.needsUpdate = at.normal.needsUpdate = false; at.position.updateRange.count = at.normal.updateRange.count = -1; });
  ok('40 s of braking, bends, kerbs and jumps: every part finite and within its stops', fin && names.every(n => S[n].over <= 0), names.map(n => `${n} ${deg(S[n].lo)}..${deg(S[n].hi)}`).join(', '));
  ok('each of them moves (at least 0.4 degrees) and none jerks (no more than 5 degrees a frame at 60)', names.every(n => S[n].hi - S[n].lo > 0.4 * Math.PI / 180 && S[n].step < 5 * Math.PI / 180), names.map(n => `${n} ${deg(S[n].step)}`).join(', '));
  let d = 0, dn = 0; for (let i = 0; i < rest.length; i++) { d = Math.max(d, Math.abs(rest[i] - at.position.array[i])); dn = Math.max(dn, Math.abs(restN[i] - at.normal.array[i])); }
  ok('the car stands: every part exactly where it was loosened, and nothing is sent to the card any more', L.every(H => H.s === 0 && H.a === 0 && H.w === 0) && d < 2e-4 && dn < 2e-4 && rests > 50 && sent === 0, `${(d * 1000).toFixed(3)} mm, normals ${dn.toExponential(1)}, sent ${sent} of ${rests}`);
}
// 2. the same drive twice: the same to the last bit; at 30 and 120 frames a second close
{
  const run = (fps) => { const R = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: { on: 1 } }, [], {}), o = car(); for (const n of ['hood', 'doorL', 'bumperR', 'mirrorL']) R.kitLoosen(o.v, o.c, n); const q = [], m = {}; drive(R, o, fps, 20, 0, () => { for (const H of o.v.kit.hang) { q.push(H.s); (m[H.n] || (m[H.n] = [0, 0]))[H.s < 0 ? 0 : 1] = Math.max(m[H.n][H.s < 0 ? 0 : 1], Math.abs(H.s)); } }); return { q, m }; };
  const a = run(60), b = run(60), x = run(30), y = run(120);
  ok('the same drive twice: the same swing', a.q.length === b.q.length && a.q.every((z, i) => z === b.q[i]), `${a.q.length} angles`);
  ok('at 30 and at 120 frames a second it opens about as far (within 4 degrees)', Object.keys(a.m).every(n => Math.abs(x.m[n][1] - y.m[n][1]) < 4 * Math.PI / 180), Object.keys(a.m).map(n => `${n} ${deg(x.m[n][1])} / ${deg(y.m[n][1])}`).join(', '));
}
// 3. a bumper: by its end on the less battered side, the other end on the road, never under it; a hinge of the model across the car says nothing in the new look
for (const [cd, side, h] of [[[0.2, 0.6, 0.2, 0.6], 1, null], [[0.6, 0.2, 0.6, 0.2], -1, null], [[0.2, 0.6, 0.2, 0.6], 1, { bumperF: [[2.1, 0.25, -0.6], [2.1, 0.25, 0.6]] }]]) {
  const R = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: { on: 1 } }, [], {}), o = car(h, cd); R.kitLoosen(o.v, o.c, 'bumperF'); const a = o.g.attributes.position.array, r = o.g.userData.ranges.bumperF; let L = 1e9, Rr = 1e9; for (let i = r.o[0]; i < r.o[1]; i++) { const z = a[i * 3 + 2]; if (z < -0.6) L = Math.min(L, a[i * 3 + 1]); if (z > 0.6) Rr = Math.min(Rr, a[i * 3 + 1]); }
  let min = 1e9, touch = 0, n = 0; drive(R, o, 60, 20, 0, () => { const g = low(o, 'bumperF'); min = Math.min(min, g); n++; if (g < 0.06) touch++; });
  ok(`a bumper battered on the ${side > 0 ? 'right' : 'left'}${h ? ', its model\'s own hinge across the car' : ''}: that end hangs on the road, the other stays up; on the move never under the road`, (side > 0 ? Rr : L) < 0.03 && (side > 0 ? L : Rr) > 0.15 && min > -0.004, `ends ${L.toFixed(3)} / ${Rr.toFixed(3)} m, lowest on the move ${min.toFixed(3)} m, near the road ${(100 * touch / n).toFixed(0)} % of the time`);
}
{ // (the old look: as it was, the model's hinge)
  const R = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: null }, [], {}), o = car({ bumperF: [[2.1, 0.25, -0.6], [2.1, 0.25, 0.6]] }); R.kitLoosen(o.v, o.c, 'bumperF'); const a = o.g.attributes.position.array, r = o.g.userData.ranges.bumperF; let L = 1e9, Rr = 1e9; for (let i = r.o[0]; i < r.o[1]; i++) { const z = a[i * 3 + 2]; if (z < -0.6) L = Math.min(L, a[i * 3 + 1]); if (z > 0.6) Rr = Math.min(Rr, a[i * 3 + 1]); }
  ok('without the new look a bumper still tips about its model\'s own hinge', Math.abs(L - Rr) < 1e-3, `ends ${L.toFixed(3)} / ${Rr.toFixed(3)} m`);
}
// 3b. the wheel under the end that hangs is gone: the body comes down onto that corner (kitSag), and leans and dives (poseFit), only as far as a
// bumper shut to its stop (H.lo) still clears the road: standing, braking, in bends and under power nothing of the car goes under it
{
  const T3 = require(path.join(__dirname, '..', 'js', 'vendor', 'three.r128.min.js')), p = new T3.Vector3(), Q = new T3.Quaternion(), KOT = ['front left', 'front right', 'rear left', 'rear right'];
  const run = (k, hangs) => {
    const R = mk(Core, T3, { body: { on: 1 } }, [], {}), cd = [0.2, 0.2, 0.2, 0.2]; cd[k] = 0.6; const o = car(null, cd), { v, c, g } = o, at = g.attributes, fz = k < 2 ? 1 : -1, sz = k & 1 ? 1 : -1;
    for (const n in at) at[n] = new T3.BufferAttribute(at[n].array, 3);   // (the real ones: they count their changes, by which poseFit knows a part has moved)
    Object.assign(v.kit, { E: { body: { hw: 0.8 }, W: {} }, deadV: null }); v.wheelOff = [0, 1, 2, 3].map(i => +(i === k)); v.bodyG = { rotation: new T3.Euler(), position: new T3.Vector3() }; v.body.updateMatrix = () => {};
    if (hangs) R.kitLoosen(v, c, k < 2 ? 'bumperF' : 'bumperR'); const low = [1e9, 1e9]; c.speed = 0; let sag = 0;
    for (let i = 0; i < 300; i++) {
      const go = i >= 100, t = (i - 100) / 60, pitch = go ? -fz * 0.045 * Math.abs(Math.cos(2 * t)) : 0, roll = go ? sz * 0.05 * Math.sin(3 * t) : 0, was = c.speed; if (i === 100) c.speed = 40; else if (go) c.speed = Math.max(3, was - fz * 9 / 60);   // (towards that corner: diving onto it, leaning onto it)
      const f = R.poseFit(v, roll, pitch, 0); v.bodyG.rotation.set(roll * f, 0, pitch * f); v.bodyG.position.set(0, Math.abs(roll * f) * 0.4, 0); c.vx = c.speed; c.vz = 0;
      if (v.kit.sagV !== v.kit.ver) R.kitSag(v); R.tick(1 / 60); R.kitSpare(v, c); Q.setFromEuler(v.bodyG.rotation); const a = g.attributes.position.array;
      for (let j = 0; j < g.userData.outerN; j++) { p.set(a[j * 3], a[j * 3 + 1], a[j * 3 + 2]).applyQuaternion(Q); p.y += v.bodyG.position.y; if (v.sagQ) p.applyQuaternion(v.sagQ).add(v.sagP); low[+go] = Math.min(low[+go], p.y); }
      if (i === 99) sag = v.sagQ ? -p.set(fz * MODEL.a, 0, sz * 0.8).applyQuaternion(v.sagQ).add(v.sagP).y : 0; }
    return { low, sag };
  };
  const H = KOT.map((_, k) => run(k, true)), W = KOT.map((_, k) => run(k, false)), txt = (L) => L.map((q, k) => `${KOT[k]} ${q.low.map(x => x.toFixed(3)).join(' / ')} m`).join(', ');
  ok('a wheel off under the hanging end of a bumper: nothing of the car goes under the road, standing or on the move', H.every(q => q.low[0] > 0.004 && q.low[1] > 0.002), txt(H));
  ok('its body sags onto that corner all the same (3 cm or more), no further than with the bumper in place', H.every((q, k) => q.sag > 0.03 && q.sag <= W[k].sag + 1e-6), H.map((q, k) => `${KOT[k]} ${(q.sag * 100).toFixed(1)} / ${(W[k].sag * 100).toFixed(1)} cm`).join(', '));
  ok('(with the bumper in place: as before)', W.every(q => q.low[0] > 0.004 && q.low[1] > 0.002), txt(W));
}
// 4. an undamaged car: no hanging part, its frame ends before it touches the body; a rival far away keeps its pose
{
  const R = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: { on: 1 } }, [], {}), o = car(), at = o.g.attributes, was = at.position.array.slice(); let sent = 0;
  drive(R, o, 60, 5, 0, () => { if (at.position.needsUpdate || at.normal.needsUpdate) sent++; }); ok('an undamaged car driven for 5 s: no hanging part, nothing moved, nothing sent', !o.v.kit.hang && !sent && was.every((x, i) => x === at.position.array[i]));
  const views = [], F = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: { on: 1 } }, views, { vcx: 0, vcz: 0 }), cars = Array.from({ length: 9 }, (_, i) => { const o = car(); o.c.isPlayer = false; o.c.id = i; o.v.grp.position.x = 10 + i * 12; F.kitLoosen(o.v, o.c, 'hood'); views.push(o.v); return o; });
  F.tick(1 / 60); const near = cars.map(o => F.hangNear(o.v)); ok('of nine rivals the five nearest within 90 m move', near.filter(Boolean).length === 5 && near.slice(0, 5).every(Boolean), near.map(Number).join(''));
}
// 5. bent before it goes: straight up to 65 % of what knocks it off, from there bent on in steps; its hanging end no lower than it was
const shape = (o, n) => { const H = o.v.kit.hang && o.v.kit.hang.find(q => q.n === n), a = o.g.attributes.position.array, r = o.g.userData.ranges[n]; return { H, pts: a.slice(r.o[0] * 3, r.o[1] * 3), all: a.slice() }; };
const gap = (a, b) => { let d = 0; for (let i = 0; i < a.length; i += 3) d = Math.max(d, Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2])); return d; };
// how far the part's middle stands off the straight line between its ends (along the way it opens), m: the outer points by thirds of its length from the hinge
const bow = (pts, H) => { const l = Math.hypot(...H.r), e = H.r.map(x => x / l), n = [H.u[1] * e[2] - H.u[2] * e[1], H.u[2] * e[0] - H.u[0] * e[2], H.u[0] * e[1] - H.u[1] * e[0]], T = []; let L = 0;
  for (let i = 0; i < pts.length; i += 3) { const x = pts[i] - H.A[0], y = pts[i + 1] - H.A[1], z = pts[i + 2] - H.A[2], t = x * e[0] + y * e[1] + z * e[2]; T.push([t, x * n[0] + y * n[1] + z * n[2]]); L = Math.max(L, t); }
  const m = (a, b) => { const q = T.filter(p => p[0] / L >= a && p[0] / L <= b); return q.reduce((s, p) => s + p[1], 0) / q.length; }; return m(0.4, 0.6) - (m(-1, 0.1) + m(0.9, 1.1)) / 2; };
{
  const P = { z: 0, th: 1 }, bent = (n, steps, o) => { const R = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: { on: 1 } }, [], {}); o = o || car(); R.kitLoosen(o.v, o.c, n); const was = shape(o, n), lowWas = low(o, n); o.g.attributes.position.needsUpdate = false;
    for (const z of steps) { o.c.dz = [z]; R.kitBend(o.v, o.c, n, P); } return { R, o, was, lowWas, now: shape(o, n), lowNow: low(o, n), sent: o.g.attributes.position.needsUpdate }; };
  const names = Object.keys(mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: null }, [], {}).BOW).filter(n => PLOCE[n]), res = names.map(n => ({ n, s: bent(n, [0.2, 0.6, 0.65]), b: bent(n, [1.2]), k: bent(n, [0.7, 0.75, 0.8, 0.85, 0.9, 0.95]) }));
  ok('straight and nothing sent up to 65 % of what knocks a part off', res.every(q => gap(q.s.was.all, q.s.now.all) === 0 && !q.s.sent), names.join(' '));
  const B = res.map(q => [bow(q.b.was.pts, q.b.was.H), bow(q.b.now.pts, q.b.was.H)]);
  ok('bent along its length by the time it goes (its middle 2.5 cm or more off the line between its ends)', B.every(b => Math.abs(b[1] - b[0]) > 0.025 && Math.abs(b[1]) < 0.4), res.map((q, i) => `${q.n} ${(B[i][0] * 100).toFixed(1)} -> ${(B[i][1] * 100).toFixed(1)} cm`).join(', '));
  ok('the end that hangs comes no nearer the road (a bumper, a wing)', res.filter(q => /bumper|wing/.test(q.n)).every(q => q.b.lowNow > q.b.lowWas - 0.004), res.filter(q => /bumper|wing/.test(q.n)).map(q => `${q.n} ${q.b.lowWas.toFixed(3)} -> ${q.b.lowNow.toFixed(3)} m`).join(', '));
  ok('bent in steps or at once: the same within 1.5 cm', res.every(q => gap(q.b.now.pts, q.k.now.pts) < 0.015), res.map(q => `${q.n} ${(gap(q.b.now.pts, q.k.now.pts) * 1000).toFixed(1)} mm`).join(', '));
  // (bent in the middle of a swing: the bend is the part's own, back at rest it is the one it would have had standing still)
  const sw = ['hood', 'bumperR'].map(n => { const R = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: { on: 1 } }, [], {}), o = car(); R.kitLoosen(o.v, o.c, n); let k = 0, at = 0; drive(R, o, 60, 6, 6, () => { const H = o.v.kit.hang[0]; if (++k === 150) { at = H.s; o.c.dz = [1.2]; R.kitBend(o.v, o.c, n, P); } }); return [n, gap(shape(o, n).pts, res.find(q => q.n === n).b.now.pts), at]; });
  ok('bent in the middle of a swing: at rest the same bend', sw.every(q => q[1] < 0.02), sw.map(q => `${q[0]} ${(q[1] * 1000).toFixed(1)} mm (at ${deg(q[2])} degrees)`).join(', '));
  const T = ['hood', 'bumperR', 'bumperF', 'trunk'].map(n => { const o = car(); o.v.xt = {}; const q = bent(n, [1.2], o); return gap(q.was.all, q.now.all); });
  ok('the table\'s cars: the bonnet and the rear bumper stay with their own rule, the front bumper and the boot lid bend', T[0] === 0 && T[1] === 0 && T[2] > 0.03 && T[3] > 0.03, T.map(x => (x * 100).toFixed(1)).join(' / ') + ' cm');
  const off = names.map(n => { const R = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: { on: 1 } }, [], {}), o = car(), was = shape(o, n), l = low(o, n); R.kitBendOff(o.v, o.c, n); const now = shape(o, n), r = o.g.userData.ranges[n]; let other = 0; for (let i = 0; i < was.all.length / 3; i++) if (!(i >= r.o[0] && i < r.o[1]) && !(i >= r.i[0] && i < r.i[1])) for (let k = 0; k < 3; k++) other = Math.max(other, Math.abs(was.all[i * 3 + k] - now.all[i * 3 + k])); return { n, d: gap(was.pts, now.pts), other, l, l1: low(o, n), fin: now.all.every(Number.isFinite) }; });
  ok('knocked off before it ever hung: bent too, only that part, never under the road', off.every(q => q.fin && q.d > 0.03 && q.d < 0.45 && q.other === 0 && q.l1 > 0.1), off.map(q => `${q.n} ${(q.d * 100).toFixed(1)} cm`).join(', '));
  ok('only in the new look (kitParts, kitDetach)', /if \(K\.hang && K\.ajar\[name\] && XC\.body && BOW\[name\]\) kitBend\(/.test(src) && /if \(XC\.body && BOW\[name\]\) kitBendOff\(/.test(src));
}
// 6. the text of these functions: no Math.random, nothing written into the race's car
{
  const T = (code + spare).split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n'), w = T.match(/\bc\.\w+(\.\w+|\[[^\]]*\])*\s*(=(?!=)|\+=|-=|\*=|\/=|\|=|\+\+|--)/g);
  ok('no Math.random in them, nothing written into the car', !/Math\.random/.test(T) && !w, (w || []).join(' '));
}
if (bad) { console.log(`\n${bad} failed`); process.exit(1); }
console.log('\nall ok');
