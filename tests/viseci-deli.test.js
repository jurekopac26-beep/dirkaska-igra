// The parts that hang loose on a battered car (js/render.js HANG, kitLoosen, kitHang): the functions themselves, taken out of render.js, on a
// small body of plates driven by a made-up drive (braking, bends, kerbs, landings). They swing within their stops with no jerk, the same on
// every run and close at 30 and 120 frames a second, stand again exactly where they were loosened once the car stops, and then nothing is
// sent to the card; a bumper hangs by the end on the less battered side with the other end on the road, never under it; an undamaged car
// has no hanging part and its frame ends at once. Nothing here draws a random number or writes into the race's car.
//   node tests/viseci-deli.test.js
// @run with ^js\/render\.js$
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js'), { seeded } = require('./lib/sim.js');
const Core = loadCore(), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'render.js'), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('js/render.js: not found: ' + a); return src.slice(i, j); };
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${n}${x ? ' · ' + x : ''}`); };
const code = cut('  const HANG = {', '  // part `name` off: its live ranges copied'), spare = cut('  function kitSpare(', '\n  }\n') + '\n  }\n';
class V3 { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }
class Quat { setFromAxisAngle() { return this; } }
const mk = new Function('Core', 'THREE', 'XC', 'views', 'cam', 'clock', `let time = 0; const clamp = Core.clamp, xQuiet = false, kitTailHost = () => ({}), kitPanes = () => {}, kitSpareAx = () => null, spareTh = () => 0;
${cut('  const KIT_LOOSE = {', '\n  const KIT_WHEEL')}\n${code}\n${spare}
return { HANG, kitLoosen, kitHang, kitSpare, hangNear, tick: (dt) => { time += dt; } };`);

// a body of plates: name -> [x0, x1, y0, y1, z0, z1], each a grid of points on its box's outer faces, its inner range a copy 2 cm in
const PLOCE = { hood: [0.7, 2.1, 0.8, 0.9, -0.7, 0.7], trunk: [-2.1, -1.3, 0.85, 0.95, -0.65, 0.65], bumperF: [1.95, 2.3, 0.22, 0.6, -0.85, 0.85], bumperR: [-2.3, -1.95, 0.25, 0.6, -0.85, 0.85],
  doorL: [-0.5, 0.6, 0.3, 0.85, -0.88, -0.8], doorR: [-0.5, 0.6, 0.3, 0.85, 0.8, 0.88], mirrorL: [0.45, 0.62, 0.9, 1.05, -1.05, -0.88], fenderL: [0.65, 1.9, 0.35, 0.8, -0.88, -0.8], wing: [-2.2, -1.9, 1.15, 1.2, -0.7, 0.7] };
function body(hinges) {
  const P = [], N = [], ranges = { body: { o: [0, 0], i: [0, 0] } }, put = (B, s) => { const a = P.length / 3; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) for (const k of [0, 1]) {
    const f = [i / 6, j / 6, k], ax = B[1] - B[0] < 0.12 ? [2, 0, 1] : B[3] - B[2] < 0.12 ? [0, 2, 1] : [0, 1, 2], q = [f[ax[0]], f[ax[1]], f[ax[2]]];
    P.push(B[0] + s + (B[1] - B[0] - 2 * s) * q[0], B[2] + s + (B[3] - B[2] - 2 * s) * q[1], B[4] + s + (B[5] - B[4] - 2 * s) * q[2]); N.push(0, 1, 0); } return [a, P.length / 3]; };
  for (const n in PLOCE) ranges[n] = { o: put(PLOCE[n], 0), i: [0, 0] }; for (const n in PLOCE) ranges[n].i = put(PLOCE[n], 0.02);
  for (const n in hinges || {}) ranges[n].hinge = hinges[n];
  const at = (a) => ({ array: new Float32Array(a), needsUpdate: false, updateRange: { offset: 0, count: -1 } });
  return { attributes: { position: at(P), normal: at(N) }, userData: { ranges, outerN: ranges.wing.o[1], N: P.length / 3 } };
}
const MODEL = { id: 'plosce', len: 4.6, wid: 1.8, kit: 1 }, OP = Core.partsOf; Core.partsOf = (m) => m === MODEL ? {} : OP(m);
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
// 4. an undamaged car: no hanging part, its frame ends before it touches the body; a rival far away keeps its pose
{
  const R = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: { on: 1 } }, [], {}), o = car(), at = o.g.attributes, was = at.position.array.slice(); let sent = 0;
  drive(R, o, 60, 5, 0, () => { if (at.position.needsUpdate || at.normal.needsUpdate) sent++; }); ok('an undamaged car driven for 5 s: no hanging part, nothing moved, nothing sent', !o.v.kit.hang && !sent && was.every((x, i) => x === at.position.array[i]));
  const views = [], F = mk(Core, { Quaternion: Quat, Vector3: V3 }, { body: { on: 1 } }, views, { vcx: 0, vcz: 0 }), cars = Array.from({ length: 9 }, (_, i) => { const o = car(); o.c.isPlayer = false; o.c.id = i; o.v.grp.position.x = 10 + i * 12; F.kitLoosen(o.v, o.c, 'hood'); views.push(o.v); return o; });
  F.tick(1 / 60); const near = cars.map(o => F.hangNear(o.v)); ok('of nine rivals the five nearest within 90 m move', near.filter(Boolean).length === 5 && near.slice(0, 5).every(Boolean), near.map(Number).join(''));
}
// 5. the text of these functions: no Math.random, nothing written into the race's car
{
  const T = (code + spare).split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n'), w = T.match(/\bc\.\w+(\.\w+|\[[^\]]*\])*\s*(=(?!=)|\+=|-=|\*=|\/=|\|=|\+\+|--)/g);
  ok('no Math.random in them, nothing written into the car', !/Math\.random/.test(T) && !w, (w || []).join(' '));
}
if (bad) { console.log(`\n${bad} failed`); process.exit(1); }
console.log('\nall ok');
