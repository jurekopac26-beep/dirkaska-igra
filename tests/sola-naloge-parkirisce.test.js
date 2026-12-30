// Šola vožnje · naloge na parkirišču (T9), no browser: js/sola/naloge-parkirisce.js in slots 1–5 of the guidance (js/sola/vodenje.js)
// on the hidden track 'sola'. The rings at the mock-up's places (maketa-sola/steza.js LOC1–LOC5); every text has its English; a real
// drive (Core.Race, the school's car, the real physics) driven like a keyboard (P.inSteer −1/0/1 with digitalSteer, the throttle and the
// brake on or off; no teleport) through the 5 tasks: each ring reached, each task scores, the sequence runs on to task 6 (the circuit's,
// not this theme's); the scoring (a missed ring, the posts from ctx.state.stebricki, the time) with a stand-in car; Jezero and Toskana.
//   node tests/sola-naloge-parkirisce.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { PROGA } = require('./lib/proga.js');   // the plain test circuit, chosen in one place
const ROOT = path.resolve(__dirname, '..');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C;
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js'));
const V = require(path.join(ROOT, 'js', 'sola', 'vodenje.js'));
const NP = require(path.join(ROOT, 'js', 'sola', 'naloge-parkirisce.js'));
const T0 = new C.Track(DEF);
S.init({ start: () => {}, act: () => {}, msg: () => {} });

// 1. the part, its tasks and texts
check('registered once as the part naloge-parkirisce', S.parts.filter(p => p.id === 'naloge-parkirisce').length === 1 && S.parts.find(p => p.id === 'naloge-parkirisce') === NP);
const TK = NP.tasks;
// the mock-up's places (maketa-sola/steza.js: LOC1–LOC5, in the game's coordinates as js/tracks/sola.js)
const MOCK = [[-5.5, 33], [14, 17.1], [99.28, 35.79], [84.5, -24.5], [84, -64]];
check('5 tasks, slots 1–5, in order', TK.length === 5 && TK.every((t, i) => t.st === i + 1));
check('the rings at the mock-up\'s places (within 5 cm)', TK.every((t, i) => Math.hypot(t.x - MOCK[i][0], t.z - MOCK[i][1]) < 0.05), TK.map((t, i) => Math.hypot(t.x - MOCK[i][0], t.z - MOCK[i][1]).toFixed(3)).join());
function nearS(x, z) { let b = 1e9, bi = 0; for (let i = 0; i < T0.N; i++) { const d = Math.hypot(T0.px[i] - x, T0.pz[i] - z); if (d < b) { b = d; bi = i; } } return { s: bi * T0.ds, d: b }; }
const ns = TK.map(t => nearS(t.x, t.z));
check('each ring on the path (≤ 1.5 m off its points), in order along it, all on the parking lot', ns.every((o, i) => o.d < 1.5 && (i === 0 || o.s > ns[i - 1].s) && S.zone(o.s - 2, T0).id === 'parkirisce'), ns.map(o => Math.round(o.s) + '/' + o.d.toFixed(2)).join(' '));
check('the task\'s end s1 by its ring (±3 m)', TK.every((t, i) => Math.abs(t.s1 - ns[i].s) < 3), TK.map(t => t.s1).join());
check('the mock-up\'s times (s): 10.3, 5.1, 16.1, 14.9, 4.2', TK.map(t => t.ref).join() === '10.3,5.1,16.1,14.9,4.2');
const strings = ['Krog: {0} s · stebrički: {1}', 'Krog zgrešen'];
for (const t of TK) { strings.push(t.ime); for (const e of t.navodila) strings.push(e.txt); }
check('every Slovenian text has its English (del.en → Lang)', strings.every(s => Lang.EN[s]), strings.filter(s => !Lang.EN[s]).join(' | '));
check('the instructions along each task\'s own stretch (from 0, then before its ring)', TK.every((t, i) => t.navodila[0].s === 0 && t.navodila.slice(1).every(e => e.s > (i ? TK[i - 1].s1 : 0) && e.s < t.s1)));

// 2. a real drive: Core.Race on the hidden track as the game makes it (js/game.js: schoolOpts + the school's own), the keys only
const DT = 1 / 120;
function realDrive(o) {
  o = Object.assign({ vmax: 25 / 3.6, maxT: 200, until: (st) => st.naloga >= 6 && st.id !== 'p5', hook: null }, o);
  S.stop(); S.go(PROGA);
  const T = new C.Track(DEF);
  const race = new C.Race(T, Object.assign({ numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === 'kaze'), playerSetup: { wing: 1, gear: 1 }, playerColor: '#e8452c' },
    { fuel: false, tyres: false, flags: false, chars: false, radio: false }, S.opts()));
  S.made(race); race.start(); S.begin(race);
  const P = race.player, log = { tasks: [], ids: [], jumps: 0, vmax: 0, t: 0, keys: new Set() };
  let px = P.x, pz = P.z;
  for (let t = 0; t < o.maxT; t += DT) {
    // the keyboard: steer left, right or straight towards a point 7 m on along the path; the throttle and the brake on or off
    const s = P.q ? P.q.s : 0, look = s + 7, f = Math.min(T.N - 1, look / T.ds), i = Math.min(T.N - 2, Math.floor(f)), u = f - i;
    const tx = T.px[i] + (T.px[i + 1] - T.px[i]) * u, tz = T.pz[i] + (T.pz[i + 1] - T.pz[i]) * u;
    const hd = Math.atan2(P.vz, P.vx), sp = Math.hypot(P.vx, P.vz), want = Math.atan2(tz - P.z, tx - P.x);
    const head = sp > 0.5 ? hd : (P.h != null ? P.h : want);
    let e = want - head; e = Math.atan2(Math.sin(e), Math.cos(e));
    let k = 0; for (let d = 0; d < 20; d += 2) k = Math.max(k, Math.abs(T.k[T.idx(s + d)]) || 0);
    const vt = Math.min(o.vmax, Math.max(4, Math.sqrt(2.2 / Math.max(k, 1e-3))));
    P.digitalSteer = true; P.inSteer = e > 0.04 ? 1 : e < -0.04 ? -1 : 0;
    P.inThr = sp < vt ? 1 : 0; P.inBrk = sp > vt + 1 ? 1 : 0; P.inHand = 0;
    log.keys.add(P.inSteer);
    if (o.hook) o.hook(t, P);
    race.step(DT); S.step(DT, P);
    if (Math.hypot(P.x - px, P.z - pz) > 1) log.jumps++;   // (no teleport: at most a few cm a step)
    px = P.x; pz = P.z; log.vmax = Math.max(log.vmax, sp);
    const st = S.ctx.state.vodenje;
    if (log.ids[log.ids.length - 1] !== st.id) log.ids.push(st.id);
    log.t = t;
    if (o.until(st)) break;
  }
  log.st = S.ctx.state.vodenje; log.np = S.ctx.state['naloge-parkirisce']; log.P = P;
  return log;
}
const L = realDrive({});
const opr = L.st.opravljene;
check('a real drive: the keys only (steer −1/0/1, digital), never a jump of the car', L.jumps === 0 && [...L.keys].every(k => k === -1 || k === 0 || k === 1), L.jumps + ' jumps, keys ' + [...L.keys].join('/'));
check('the drive: the 5 parking tasks in order, then task 6 (the circuit\'s)', L.ids.slice(0, 6).join() === 'p1,p2,p3,p4,p5,m6' && L.st.naloga === 6, L.ids.join());
check('each ring reached (none missed)', L.np.naloge.length === 5 && L.np.naloge.every(x => x.krog === true), JSON.stringify(L.np.naloge.map(x => [x.st, x.krog, x.cas && +x.cas.toFixed(1)])));
check('each task scores (> 50 of 100), the 5 together over 250 of 500', opr.slice(0, 5).every(d => d.pts > 50 && d.max === 100) && opr.slice(0, 5).reduce((a, d) => a + d.pts, 0) > 250,
  opr.slice(0, 5).map(d => d.id + ':' + d.pts).join(' ') + ' · ' + opr.slice(0, 5).reduce((a, d) => a + d.pts, 0) + '/500');
check('the results\' line of each task (its time and posts)', opr.slice(0, 5).every(d => /^Krog: \d+[,.]\d s · stebrički: 0$/.test(d.txt)), opr.slice(0, 5).map(d => d.txt).join(' | '));
check('the parking lot driven at its pace (≤ 30 km/h), to the gate within 2 min', L.vmax < 30 / 3.6 + 0.5 && L.t < 120, (L.vmax * 3.6).toFixed(0) + ' km/h, ' + L.t.toFixed(1) + ' s');
console.log('     times (s): ' + L.np.naloge.map(x => x.cas.toFixed(1) + '/' + x.ref).join('  ') + '  (the drive/the mock-up)');

// on time everywhere: 7 m/s, 10 m/s for task 5 (39 m in its 4.2 s)
const FAST = (s) => (s > 286 ? 10 : 7);
// 3. the scoring with a stand-in car on the centreline (as in tests/sola-vodenje.test.js): the time, a missed ring, the posts
function standIn(o) {
  o = Object.assign({ v: FAST, dt: 1 / 30, d: () => 0, max: 200, posts: null }, o);
  S.stop(); S.go(PROGA);
  const T = T0, P = { x: 0, z: 0, speed: o.v, q: { s: 0 }, finished: false };
  const place = (s) => { const f = Math.max(0, Math.min(T.N - 1, s / T.ds)), i = Math.min(T.N - 2, Math.floor(f)), u = f - i, dd = o.d(s);
    P.x = T.px[i] + (T.px[i + 1] - T.px[i]) * u + dd * T.nx[i]; P.z = T.pz[i] + (T.pz[i + 1] - T.pz[i]) * u + dd * T.nz[i]; P.q.s = s; };
  place(0); S.made({ track: T, player: P }); S.begin({ track: T, player: P });
  let s = 0;
  for (let t = 0; t < o.max; t += o.dt) {
    s += (typeof o.v === 'function' ? o.v(s) : o.v) * o.dt; place(s);
    if (o.posts) o.posts(s, S.ctx);
    S.step(o.dt, P);
    if (S.ctx.state.vodenje.naloga >= 6) break;
  }
  const st = S.ctx.state.vodenje; delete S.ctx.state.stebricki;
  return { st, np: S.ctx.state['naloge-parkirisce'], opr: st.opravljene };
}
let R = standIn({});
check('scoring: on time and no post knocked → 100 each, 500', R.opr.slice(0, 5).every(d => d.pts === 100) && R.opr.length === 5, R.opr.map(d => d.id + ':' + d.pts).join());
// slow (2.5 m/s): task 3 (108 m: 43 s, over twice its 16.1 s) gets no time points; task 1 (52 m: 21 s, 2× 10.3 → 0)
R = standIn({ v: 2.5, max: 400 });
const p3 = R.np.naloge[2];
check('scoring: slower than twice the mock-up\'s time → no time points (50 + 0 + 20)', R.opr[2].pts === 70 && p3.cas > 2 * p3.ref, R.opr.map(d => d.pts).join() + ' · task 3 ' + p3.cas.toFixed(1) + ' s');
const tm = (c, ref) => Math.round(30 * (c <= ref ? 1 : Math.max(0, 2 - c / ref)));
R = standIn({ v: (s) => (s > 83 && s < 191 ? 5 : FAST(s)) });
const q3 = R.np.naloge[2];
check('scoring: between the mock-up\'s time and twice it → the time points fall evenly', R.opr[2].pts === 70 + tm(q3.cas, q3.ref) && R.opr[2].pts > 70 && R.opr[2].pts < 100, R.opr[2].pts + ' (' + q3.cas.toFixed(1) + ' s of ' + q3.ref + ')');
// task 2's ring driven past 6 m to the side → missed, 0; the drive goes on to task 3
R = standIn({ d: (s) => (s > 60 && s < 100 ? 6 : 0) });
check('scoring: a missed ring → the task gives 0, the next one starts', R.opr[1].id === 'p2' && R.opr[1].pts === 0 && R.np.naloge[1].krog === false && R.opr[1].txt === 'Krog zgrešen' && R.opr[2].pts === 100, R.opr.map(d => d.id + ':' + d.pts + ':' + d.txt).join(' | '));
// the posts (T8's ctx.state.stebricki): 2 knocked in task 3, 1 before the drive's first ring (task 1)
R = standIn({ posts: (s, ctx) => { ctx.state.stebricki = { zbiti: (s > 20 ? 1 : 0) + (s > 120 ? 1 : 0) + (s > 150 ? 1 : 0), vseh: 18 }; } });
check('scoring: the posts knocked in a task (from ctx.state.stebricki.zbiti) cost 5 each', R.opr[0].pts === 95 && R.opr[2].pts === 90 && R.opr[1].pts === 100 && R.np.naloge[2].zbiti === 2, R.opr.map(d => d.pts).join() + ' · ' + R.opr[2].txt);
R = standIn({ posts: (s, ctx) => { ctx.state.stebricki = { zbiti: s > 200 ? [1, 2, 3, 4, 5] : [], vseh: 18 }; } });
check('scoring: a list of knocked posts counts by its length; at most 20 off', R.opr[3].pts === 80, R.opr.map(d => d.pts).join());
check('scoring: without ctx.state.stebricki → no post knocked', standIn({}).opr.every(d => d.pts === 100));
S.stop();

// 4. Jezero and Toskana
for (const id of ['jezero', 'toskana']) {
  const d = C.TRACKS.find(x => x.id === id), t = d && new C.Track(d);
  check(`${id} is a track and builds`, !!t && t.len > 500 && !t.free, t ? Math.round(t.len) + ' m' : 'missing');
}

console.log(bad ? `FAIL: ${bad} of ${n}` : `OK: all ${n} checks passed`);
setTimeout(() => process.exit(bad ? 1 : 0), 0);
