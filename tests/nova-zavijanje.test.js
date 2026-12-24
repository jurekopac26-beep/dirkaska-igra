// The new physics ('nova', Car.stepNova) turns as the classic one ('cs', Car.stepCS) does: the same input, the same turn (the user's:
// »naj nova fizika zavija kot klasicna«). The classic physics is the reference and is not touched (golden.test.js); the bounds here are
// what was agreed: the middle of the field within 5 %, a single car and case within the wider bound named in its line.
// On the flat test plane (tests/lib/handling.js), the drift assist high (the game's own), the throttle holding the speed, six cars (the
// small PICO, the sports KAZE, the formula, the off-road truck, the lorry TITAN and the lorry with the trailer, CISTERNA) at 40, 80, 120
// and 160 km/h (as far as each goes) in the dry, in the rain (the grip a rainy race gives its cars) and on the makadam:
// - a small and a half turn of the wheel (analogue 0.3 and 0.6, the stick or the tilt): the steady path rate, each case, within 10 % of
//   cs's in the dry and the rain, 20 % on the makadam
// - full lock on the buttons, held 2.5 s: the steady path rate, the radius and the side acceleration, the field's median within 5 %
//   of cs's, each case's rate within 25 % (the makadam 30 %); the angle turned in the first 0.5 s and 1 s (the turn-in), the median
//   within 7 %, each case 0.85-1.45 and 0.9-1.25 x; the time to 90 % of the rate, the median within 10 %
// - full lock on the stick (analogue): the angle turned in the first second, the median within 10 % of cs's
// - the wheel let go: the time until the path turns at under a tenth of the rate, the median within 10 % of cs's, each case 0.3-1.4 x
//   (the car is straight again as soon as in cs, and not at once: before, the new physics stopped turning in a quarter of cs's time)
// - the nose (the body's heading, c.h: what the camera behind the car follows), full lock on the buttons: its rate 0.3 s into the
//   corner and the angle it has turned in 0.5 s and 1 s: the median within 5 % of cs's, 9 in 10 cases within 10 %, each 0.85-1.2 x
//   (on main the nose was at 0.77, 0.71 and 0.87 x); let go, the nose is straight again in 0.75-1.1 x cs's time (main: 1.9 x)
// - nothing NaN, the slide under 45 deg
// - the handbrake (six cars, 50, 80 and 120 km/h, full lock and the handbrake 1 s, then let go): the nose's angle after 0.5 s and the
//   largest slide, the median within 5 % of cs's; where the nose ends, the median within 10 %; let go, the nose does not swing back
//   (before: the nose 0.72-0.87 x, the slide 0.6 x, 13-19 deg back)
// - the grass, full lock from 80 km/h: the path rate and the speed left after 4 s, the median within 15 % and 10 % of cs's (before:
//   0.65 x and 1.5 x: the car kept its speed in the slide and ran wide). The formula is the furthest (0.73 x, 1.31 x)
// - the heavy cars on loose ground (the lorry and the lorry with a trailer, the grass, the sand and the makadam, 40 and 60 km/h, full lock
//   on the buttons, the drift assist high and low): the path rate's mean from 2 to 5 s, each case 0.7-1.25 x cs's, the median within 20 %
//   (before: down to 0.04 x, they all but stopped turning). The same for the six cars at 40-120 km/h, the median within 12 %, and nothing
//   jerks: the side acceleration changes by at most 0.15 g from one step to the next (before: up to 0.58 g on the grass with the low
//   assist, 0.38 g on the makadam with the trailer)
// - the low assist in the dry, full lock at 40-160 km/h: the path rate, each case 0.7-1.25 x cs's, the median within 10 %
// - the wheel let go on the throttle with the low assist (the six cars, the MUSCLE, the SRSEN and the TIGER at 40-120 km/h, full lock 0.5 s
//   and 2.5 s, the throttle at 70 and 100 %, the dry and the rain): 2 s later the car goes straight, the path and the nose under 8 deg/s
//   (before: up to 49 deg/s, it kept its slide and went round in a circle with no steer); with the wheel held over, the throttle still
//   brings the tail out further than with the high assist
// The whole fleet (every model in MODELS, 80), in the dry at 80 km/h (or 0.7 of its top speed): full lock 2.5 s, let go 2 s, then the
// brakes with full lock: nothing NaN, no spin (the slide under 50 deg), the steady path rate within 25 % of cs's and the first second's
// angle 0.85-1.3 x, the path rate steady in the held corner (no twitching: its ripple under 6 % of the rate), straight again after it
//   node tests/nova-zavijanje.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
const H = { cs: require('./lib/handling.js')(C, 'cs'), nova: require('./lib/handling.js')(C, 'nova') };
const { DT } = H.nova, D = 180 / Math.PI, G = 9.81;
const checks = [], NOSE_IN = 0.9, NOSE_LO = 0.85, NOSE_HI = 1.2, NB_LO = 0.75, NB_HI = 1.1;
const ok = (name, cond, detail) => checks.push({ name, ok: !!cond, detail });
const f = (v, d = 2) => Number.isFinite(v) ? v.toFixed(d) : String(v);
const N = (t) => Math.round(t / DT);
const mean = (a, i0, i1) => { let s = 0, n = 0; for (let i = Math.max(0, i0); i < Math.min(a.length, i1); i++) { s += a[i]; n++; } return n ? s / n : NaN; };
const med = (a) => { const b = a.filter(Number.isFinite).sort((x, y) => x - y); return b.length ? (b[(b.length - 1) >> 1] + b[b.length >> 1]) / 2 : NaN; };

// the rain: the grip a rainy race gives its cars
let WET;
{ const orig = Math.random; Math.random = seeded(21);
  const T = new C.Track(C.TRACKS.find(d => d.id === 'spa'));
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, phys: 'cs', seed: 11, damage: 0 }); r.start(); r._wet(1);
  WET = { wet: r.player.wet, wx: Object.assign({}, r.player.wx) }; Math.random = orig; }
const COND = { 'the dry': { sf: 0 }, 'the rain': { sf: 0, wet: true }, 'the makadam': { sf: 5 } };
const setup = (h, cn) => { h.surf(COND[cn].sf); h.wear(COND[cn].wet ? (c) => { c.wet = WET.wet; c.wx = Object.assign({}, WET.wx); } : null); };

function run(h, id, kmh, seq, digital) {   // seq: [{ t, st, thr, brk }]; the path rate, the speed, the slide and the angle turned, each step
  const c = h.mkCar(id, { v: kmh, digital, assist: 2 }), R = { om: [], v: [], sl: [], ang: [], hd: [], bad: false }; let ang = 0;
  for (const S of seq) for (let i = 0; i < N(S.t); i++) {
    h.step(c, S); ang += c._om * DT;
    if (!Number.isFinite(c.x + c.z + c.vx + c.vz + c.w + c.h + (c.beta || 0))) R.bad = true;
    R.om.push(c._om); R.v.push(c._v); R.sl.push(Math.abs(c.beta || 0) * D); R.ang.push(ang); R.hd.push(c.h);
  }
  return R;
}
const HOLD = { t: 0.3, st: 0, thr: 'hold' }, I0 = N(0.3), I1 = N(2.8);
function lock(h, id, kmh) {   // full lock on the buttons 2.5 s, then let go 2 s
  const R = run(h, id, kmh, [HOLD, { t: 2.5, st: 1, thr: 'hold' }, { t: 2, st: 0, thr: 'hold' }], true), n = R.om.length;
  const om = mean(R.om, I1 - 60, I1), v = mean(R.v, I1 - 60, I1), sg = Math.sign(om) || 1, o = { bad: R.bad, om: Math.abs(om), v, R: v / Math.abs(om), ay: Math.abs(om) * v / G };
  o.a05 = Math.abs(R.ang[I0 + N(0.5)] - R.ang[I0]); o.a10 = Math.abs(R.ang[I0 + N(1)] - R.ang[I0]);
  o.t90 = NaN; for (let i = I0; i < I1; i++) if (R.om[i] * sg >= 0.9 * o.om) { o.t90 = (i - I0) * DT; break; }
  o.tBack = NaN; for (let i = I1; i < n; i++) if (Math.abs(R.om[i]) <= 0.1 * o.om) { o.tBack = (i - I1) * DT; break; }
  o.sl = Math.max(...R.sl);
  // the nose (the body's heading, what the camera follows): its rate 0.3 s in, the angle it has turned in 0.5 s and 1 s, straight again
  { const j = I0 + N(0.3), wS = Math.abs(R.hd[I1 - 1] - R.hd[I1 - 31]) / (30 * DT); o.n3 = Math.abs(R.hd[j] - R.hd[j - 6]) / (6 * DT);
    o.n05 = Math.abs(R.hd[I0 + N(0.5)] - R.hd[I0]); o.n10 = Math.abs(R.hd[I0 + N(1)] - R.hd[I0]);
    o.nBack = NaN; for (let i = I1; i < n - 6; i++) if (Math.abs(R.hd[i + 6] - R.hd[i]) / (6 * DT) <= 0.1 * wS) { o.nBack = (i - I1) * DT; break; } }
  { let s = 0, k = 0; for (let i = I1 - 120; i < I1; i++) { s += (R.om[i] - om) ** 2; k++; } o.rip = Math.sqrt(s / k) / Math.abs(om); }   // the ripple of the path rate in the last second of the corner
  o.end = Math.abs(mean(R.om, n - 30, n)) / o.om;
  return o;
}
function part(h, id, kmh, st) {   // the wheel part of the way (analogue), 4 s: the steady path rate
  const R = run(h, id, kmh, [{ t: 4, st, thr: 'hold' }], false), n = R.om.length; return { bad: R.bad, om: Math.abs(mean(R.om, n - 60, n)) };
}
function stick(h, id, kmh) {   // full lock on the stick: the angle turned in the first second
  const R = run(h, id, kmh, [HOLD, { t: 1.2, st: 1, thr: 'hold' }], false); return { bad: R.bad, a10: Math.abs(R.ang[I0 + N(1)] - R.ang[I0]) };
}

// ---- six cars x the speeds x the dry, the rain, the makadam ----
const CARS = ['pico', 'kaze', 'formula', 'truck', 'titan', 'cisterna'], SPEEDS = [40, 80, 120, 160];
const topOf = (id) => { const c = H.cs.topOf(id, 40); return Math.hypot(c.vx, c.vz) * 3.6; };   // (40 s flat out)
const top = {}; for (const id of CARS) top[id] = topOf(id);
for (const cn of Object.keys(COND)) {
  const Q = { om: [], R: [], ay: [], a05: [], a10: [], t90: [], tBack: [], aA: [], n3: [], n05: [], n10: [], nBack: [] }, worst = { s: [1, ''], om: [1, ''], a05: [1, ''], a10: [1, ''], tBack: [1, ''], n3: [1, ''], n05: [1, ''], n10: [1, ''], nBack: [1, ''] };
  const w = (k, x, tag) => { if (Math.abs(Math.log(x)) > Math.abs(Math.log(worst[k][0])) || !Number.isFinite(x)) worst[k] = [x, tag]; };
  let bad = 0, sl = 0, n = 0;
  for (const id of CARS) for (const kmh of SPEEDS) {
    if (kmh > 0.92 * top[id]) continue;
    n++; const tag = `${id} ${kmh}`, r = {};
    for (const p of ['cs', 'nova']) { const h = H[p]; setup(h, cn);
      try { r[p] = { L: lock(h, id, kmh), s3: part(h, id, kmh, 0.3), s6: part(h, id, kmh, 0.6), A: stick(h, id, kmh) }; } finally { h.surf(0); h.wear(); } }
    const a = r.nova, b = r.cs;
    if (a.L.bad || a.s3.bad || a.s6.bad || a.A.bad) bad++;
    sl = Math.max(sl, a.L.sl);
    w('s', a.s3.om / b.s3.om, tag + ' 0.3'); w('s', a.s6.om / b.s6.om, tag + ' 0.6');
    for (const k of ['om', 'R', 'ay', 'a05', 'a10', 't90', 'tBack', 'n3', 'n05', 'n10', 'nBack']) { if ((k === 'tBack' || k === 'nBack') && !(b.L[k] > 0.05)) continue;   // (cs straight at once: nothing to compare)
      const x = a.L[k] / b.L[k]; Q[k].push(x); if (worst[k]) w(k, x, tag); }
    Q.aA.push(a.A.a10 / b.A.a10);
  }
  const m = {}; for (const k in Q) m[k] = med(Q[k]);
  const lim = cn === 'the makadam' ? { s: 0.20, om: 0.30 } : { s: 0.10, om: 0.25 };
  const W = (k) => `${f(worst[k][0])} x (${worst[k][1]})`;
  ok(`${cn}: nothing NaN, the slide under 45 deg (${n} cases)`, n >= 15 && !bad && sl < 45, `${bad} NaN, the slide up to ${f(sl, 1)} deg`);
  ok(`${cn}: a small and a half turn of the wheel, the steady path rate within ${lim.s * 100} % of cs's in every case`, Math.abs(worst.s[0] - 1) <= lim.s, 'the furthest ' + W('s'));
  ok(`${cn}: full lock, the steady path rate, radius and side acceleration: the median within 5 % of cs's`,
    Math.abs(m.om - 1) <= 0.05 && Math.abs(m.R - 1) <= 0.05 && Math.abs(m.ay - 1) <= 0.05, `rate ${f(m.om)} x, radius ${f(m.R)} x, side acceleration ${f(m.ay)} x`);
  ok(`${cn}: full lock, the steady path rate within ${lim.om * 100} % of cs's in every case`, Math.abs(worst.om[0] - 1) <= lim.om, 'the furthest ' + W('om'));
  ok(`${cn}: the turn-in, the angle turned in 0.5 s and 1 s: the median within 7 % of cs's, every case 0.85-1.45 and 0.9-1.25 x`,
    Math.abs(m.a05 - 1) <= 0.07 && Math.abs(m.a10 - 1) <= 0.07 && Q.a05.every(x => x >= 0.85 && x <= 1.45) && Q.a10.every(x => x >= 0.9 && x <= 1.25),
    `0.5 s: ${f(m.a05)} x (the furthest ${W('a05')}), 1 s: ${f(m.a10)} x (the furthest ${W('a10')})`);
  ok(`${cn}: the time to 90 % of the path rate: the median within 10 % of cs's`, Math.abs(m.t90 - 1) <= 0.10, f(m.t90) + ' x');
  ok(`${cn}: full lock on the stick, the angle turned in 1 s: the median within 10 % of cs's`, Math.abs(m.aA - 1) <= 0.10, f(m.aA) + ' x');
  ok(`${cn}: the wheel let go, the time until the car is straight: the median within 10 % of cs's, every case 0.3-1.4 x`,
    Math.abs(m.tBack - 1) <= 0.10 && Q.tBack.every(x => x >= 0.3 && x <= 1.4), `${f(m.tBack)} x, the furthest ${W('tBack')}`);
  const in10 = (k) => Q[k].filter(x => Math.abs(x - 1) <= 0.10).length / Q[k].length;
  ok(`${cn}: the nose (the body's heading): its rate 0.3 s into the corner and the angle it has turned in 0.5 s and 1 s: the median within 5 % of cs's, 9 in 10 cases within 10 %, every case 0.85-1.2 x`,
    ['n3', 'n05', 'n10'].every(k => Math.abs(m[k] - 1) <= 0.05 && in10(k) >= NOSE_IN && Q[k].every(x => x >= NOSE_LO && x <= NOSE_HI)),
    ['n3', 'n05', 'n10'].map(k => `${k}: ${f(m[k])} x, ${f(100 * in10(k), 0)} % within 10 %, the furthest ${W(k)}`).join('; '));
  ok(`${cn}: the wheel let go, the nose straight again: the median 0.75-1.1 x cs's time (never slower to straighten than 1.1 x: main was 1.9 x)`, m.nBack >= NB_LO && m.nBack <= NB_HI, `${f(m.nBack)} x, the furthest ${W('nBack')}`);
}

// ---- the whole fleet in the dry ----
{
  let bad = 0, spin = [0, ''], rip = [0, ''], end = [0, ''], n = 0; const om = [], a10 = [], wOm = [1, ''], wA = [1, ''];
  for (const M of C.MODELS) {
    const kmh = Math.min(80, 0.7 * topOf(M.id)); n++;
    const a = lock(H.nova, M.id, kmh), b = lock(H.cs, M.id, kmh);
    const B = run(H.nova, M.id, kmh, [HOLD, { t: 1.5, st: 1, thr: 0, brk: 1 }], true), slB = Math.max(...B.sl);
    if (a.bad || B.bad) bad++;
    const s = Math.max(a.sl, slB); if (s > spin[0]) spin = [s, M.id];
    if (a.rip > rip[0]) rip = [a.rip, M.id];
    if (a.end > end[0]) end = [a.end, M.id];
    const x = a.om / b.om, y = a.a10 / b.a10; om.push(x); a10.push(y);
    if (Math.abs(x - 1) > Math.abs(wOm[0] - 1)) { wOm[0] = x; wOm[1] = M.id; }
    if (Math.abs(y - 1) > Math.abs(wA[0] - 1)) { wA[0] = y; wA[1] = M.id; }
  }
  ok(`the fleet (${n} models): nothing NaN, no spin (the slide under 50 deg, in the corner and on the brakes)`, n >= 80 && !bad && spin[0] < 50, `${bad} NaN, the slide up to ${f(spin[0], 1)} deg (${spin[1]})`);
  ok('the fleet: full lock, the steady path rate: the median within 5 % of cs\'s, every model within 25 %', Math.abs(med(om) - 1) <= 0.05 && Math.abs(wOm[0] - 1) <= 0.25, `${f(med(om))} x, the furthest ${f(wOm[0])} x (${wOm[1]})`);
  ok('the fleet: the angle turned in the first second: the median within 7 % of cs\'s, every model 0.85-1.3 x', Math.abs(med(a10) - 1) <= 0.07 && a10.every(x => x >= 0.85 && x <= 1.3), `${f(med(a10))} x, the furthest ${f(wA[0])} x (${wA[1]})`);
  ok('the fleet: no twitching in the held corner (the ripple of the path rate under 6 % of it)', rip[0] < 0.06, `up to ${f(rip[0] * 100, 1)} % (${rip[1]})`);
  ok('the fleet: straight again 2 s after the wheel is let go (the path rate under 10 % of the corner\'s)', end[0] < 0.10, `up to ${f(end[0] * 100, 1)} % (${end[1]})`);
}

// ---- the handbrake and the grass: full lock with the handbrake 1 s from 50, 80 and 120 km/h in the dry, then let go; full lock 4 s on the grass ----
{
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), HC = ['pico', 'rally', 'kaze', 'muscle', 'formula', 'truck'];
  function hand(h, id, kmh) {   // 0.3 s straight, 1 s full lock and the handbrake, 2 s let go: the nose's angle after 0.5 s, the largest slide, how far the nose swings back, where it ends
    h.surf(0); h.wear(null); const c = h.mkCar(id, { v: kmh, digital: true, assist: 2 }); let h0 = c.h, a5 = 0, sl = 0, pk = 0, end = 0;
    const step = (st, hb, thr) => { c.inSteer = st; c.inBrk = 0; c.inHand = hb; c.inThr = thr; const r = Math.abs(st) < Math.abs(c.steer) ? 10 : 6; c.steer += Math.max(-r * DT, Math.min(r * DT, st - c.steer)); c.step(DT, h.plane); };
    for (let i = 0; i * DT < 3.3; i++) { const t = i * DT;
      if (t < 0.3) { step(0, 0, 0.3); h0 = c.h; continue; }
      if (t < 1.3) { step(1, 1, 0); if (Math.abs(t - 0.8) < DT / 2) a5 = wrap(c.h - h0); sl = Math.max(sl, Math.abs(c.beta || 0)); pk = end = wrap(c.h - h0); }
      else { step(0, 0, 0.3); end = wrap(c.h - h0); if (Math.abs(end) > Math.abs(pk)) pk = end; } }
    return { a5: Math.abs(a5) * D, sl: sl * D, back: (Math.abs(pk) - Math.abs(end)) * D, end: Math.abs(end) * D, bad: !Number.isFinite(c.x + c.z + c.h) };
  }
  function grass(h, id, kmh) {   // full lock on the grass 4 s, the throttle holding the speed as far as it can: the path rate and the speed at the end
    h.surf(2); h.wear(null); const c = h.mkCar(id, { v: kmh, digital: true, assist: 2 }), om = [];
    for (let i = 0; i * DT < 4; i++) { h.step(c, { st: 1, thr: 'hold' }); om.push(c._om); }
    h.surf(0); return { om: Math.abs(mean(om, om.length - N(1.5), om.length)), v: c._v, bad: !Number.isFinite(c.x + c.z + c.h) };
  }
  const a5 = [], sl = [], en = [], bk = [], gO = [], gV = []; let nan = 0, wB = [0, ''], wO = [1, ''], wV = [1, ''];
  for (const id of HC) {
    for (const kmh of [50, 80, 120]) { const a = hand(H.nova, id, kmh), b = hand(H.cs, id, kmh); if (a.bad) nan++;
      a5.push(a.a5 / b.a5); sl.push(a.sl / b.sl); en.push(a.end / b.end); bk.push(a.back - b.back); if (a.back - b.back > wB[0]) wB = [a.back - b.back, `${id} ${kmh}`]; }
    const a = grass(H.nova, id, 80), b = grass(H.cs, id, 80); if (a.bad) nan++;
    const x = a.om / b.om, y = a.v / b.v; gO.push(x); gV.push(y);
    if (Math.abs(x - 1) > Math.abs(wO[0] - 1)) wO = [x, id]; if (Math.abs(y - 1) > Math.abs(wV[0] - 1)) wV = [y, id];
  }
  const rng = (a) => `${f(Math.min(...a))}-${f(Math.max(...a))} x`;
  ok('the handbrake: nothing NaN; the nose\'s angle after 0.5 s: the median within 5 % of cs\'s, each case 0.9-1.15 x', !nan && Math.abs(med(a5) - 1) <= 0.05 && a5.every(x => x >= 0.9 && x <= 1.15), `${f(med(a5))} x, ${rng(a5)}`);
  ok('the handbrake: the largest slide: the median within 5 % of cs\'s, each case 0.9-1.25 x', Math.abs(med(sl) - 1) <= 0.05 && sl.every(x => x >= 0.9 && x <= 1.25), `${f(med(sl))} x, ${rng(sl)}`);
  ok('the handbrake: where the nose ends 2 s after it is let go: the median within 10 % of cs\'s, each case 0.85-1.15 x', Math.abs(med(en) - 1) <= 0.1 && en.every(x => x >= 0.85 && x <= 1.15), `${f(med(en))} x, ${rng(en)}`);
  ok('the handbrake let go: the nose does not swing back (the median at most 5 deg more than cs\'s, each case at most 15 deg more)', med(bk) <= 5 && wB[0] <= 15, `the median ${f(med(bk), 1)} deg, the most ${f(wB[0], 1)} deg (${wB[1]})`);
  ok('the grass, full lock from 80 km/h: the path rate after 4 s: the median within 15 % of cs\'s, each car 0.65-1.15 x', Math.abs(med(gO) - 1) <= 0.15 && gO.every(x => x >= 0.65 && x <= 1.15), `${f(med(gO))} x, the furthest ${f(wO[0])} x (${wO[1]})`);
  ok('the grass, full lock from 80 km/h: the speed left after 4 s: the median within 10 % of cs\'s, each car 0.8-1.4 x', Math.abs(med(gV) - 1) <= 0.1 && gV.every(x => x >= 0.8 && x <= 1.4), `${f(med(gV))} x, the furthest ${f(wV[0])} x (${wV[1]})`);
}

// ---- loose ground and the low assist: full lock on the buttons, the path rate's mean from 2 to 5 s into the corner ----
{
  function held(h, id, sf, kmh, assist) {
    h.surf(sf); h.wear(null); const c = h.mkCar(id, { v: kmh, digital: true, assist }), om = []; let pa = null, jmp = 0;
    for (let i = 0; i < N(5.3); i++) { h.step(c, { st: i * DT < 0.3 ? 0 : 1, thr: 'hold' }); om.push(c._om);
      const ay = c._om * c._v / G; if (pa !== null && i * DT > 1) jmp = Math.max(jmp, Math.abs(ay - pa)); pa = ay; }
    h.surf(0); return { om: Math.abs(mean(om, N(2.3), N(5.3))), jmp, bad: !Number.isFinite(c.x + c.z + c.h + c.w) };
  }
  const LV = { high: 2, low: 0 };
  function set(name, ids, sf, speeds, assist, lo, hi, mTol, jMax) {
    const q = []; let nan = 0, wo = [1, ''], jm = [0, ''];
    for (const id of ids) for (const kmh of speeds) { if (kmh > 0.92 * top[id]) continue;
      const a = held(H.nova, id, sf, kmh, assist), b = held(H.cs, id, sf, kmh, assist), x = a.om / b.om; if (a.bad) nan++; q.push(x);
      if (!(Math.abs(Math.log(x)) <= Math.abs(Math.log(wo[0])))) wo = [x, `${id} ${kmh}`]; if (a.jmp > jm[0]) jm = [a.jmp, `${id} ${kmh}`]; }
    ok(`${name}: the path rate's mean from 2 to 5 s: the median within ${f(mTol * 100, 0)} % of cs's, each case ${lo}-${hi} x${jMax ? `, no jerk over ${jMax} g a step` : ''}`,
      !nan && Math.abs(med(q) - 1) <= mTol && q.every(x => x >= lo && x <= hi) && (!jMax || jm[0] <= jMax),
      `${q.length} cases, ${f(med(q))} x, the furthest ${f(wo[0])} x (${wo[1]})${jMax ? `, up to ${f(jm[0])} g a step (${jm[1]})` : ''}`);
  }
  for (const lv of ['high', 'low']) {
    for (const [g, sf] of [['the grass', 2], ['the sand', 3], ['the makadam', 5]]) {
      set(`${g}, the heavy cars (the lorry, the lorry with a trailer) at 40 and 60 km/h, the ${lv} assist`, ['titan', 'cisterna'], sf, [40, 60], LV[lv], 0.7, 1.25, 0.2, 0.15);
      set(`${g}, the six cars at 40-120 km/h, the ${lv} assist`, CARS, sf, [40, 60, 80, 120], LV[lv], 0.7, 1.25, 0.12, 0.15);
    }
  }
  set('the dry, the six cars at 40-160 km/h, the low assist', CARS, 0, [40, 60, 80, 120, 160], 0, 0.7, 1.25, 0.1);
}

// ---- the low assist, the wheel let go on the throttle: straight again; the wheel held: the throttle brings the tail out ----
{
  const IDS = [...CARS, 'muscle', 'srsen', 'tiger'];
  function letGo(id, cn, kmh, hold, thr, assist) {
    setup(H.nova, cn); const c = H.nova.mkCar(id, { v: kmh, digital: true, assist }); let sl = 0, ph = c.h, nose = 0;
    const i1 = N(0.3) + N(hold), n = i1 + N(2);
    for (let i = 0; i < n; i++) { H.nova.step(c, i < N(0.3) ? { st: 0, thr: 'hold' } : { st: i < i1 ? 1 : 0, thr });
      nose = Math.abs(Math.atan2(Math.sin(c.h - ph), Math.cos(c.h - ph))) / DT; ph = c.h; if (i < i1) sl = Math.max(sl, Math.abs(c.beta || 0) * D); }
    return { w: Math.max(Math.abs(c._om), nose) * D, sl };
  }
  for (const cn of ['the dry', 'the rain']) {
    let wo = [0, ''], n = 0, nan = 0, round = 0; const sL = [], sH = [];
    for (const id of IDS) for (const kmh of [40, 60, 80, 120]) { if (kmh > 0.92 * (top[id] || 999)) continue;
      for (const hold of [0.5, 2.5]) for (const thr of [0.7, 1]) { const a = letGo(id, cn, kmh, hold, thr, 0); n++;
        if (!Number.isFinite(a.w)) nan++; if (a.w >= 8) round++; if (a.w > wo[0]) wo = [a.w, `${id} ${kmh} km/h, ${hold} s, ${f(thr * 100, 0)} %`];
        if (hold === 2.5 && thr === 1) { sL.push(a.sl); sH.push(letGo(id, cn, kmh, hold, thr, 2).sl); } } }
    ok(`${cn}, the low assist, the wheel let go on the throttle: 2 s later every car goes straight (under 8 deg/s)`, !nan && !round, `${round} of ${n} go round, the most ${f(wo[0], 1)} deg/s (${wo[1]})`);
    ok(`${cn}, the wheel held over on full throttle: the low assist lets the tail out further than the high one (the median)`, med(sL) > med(sH) + 1, `${f(med(sL), 1)} and ${f(med(sH), 1)} deg`);
  }
  setup(H.nova, 'the dry');
}

let bad = 0;
console.log('== nova fizika zavija kot klasična');
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name}${c.detail ? ' — ' + c.detail : ''}`); }
console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks`);
process.exitCode = bad ? 1 : 0;
