// Šola vožnje T11 · ulična dirka in promet (js/sola/ulicna.js), no browser: a real Core.Race on the hidden track 'sola' with the
// school's options, the real vodenje (T6) with the task as its whole sequence, the town's bodies (T7, svet-mesto). The player (a
// scripted driver on this part's controller) drives the street drive (STOP, left at J0, the right-hand lane, the grid) and the street
// race; the rivals drive every junction to the finish without touching a body and without Race.rescue; the traffic stays in its
// lane and touches nothing; both tasks start and end with their points; the player drives the same with and without rivals and traffic.
//   node tests/sola-ulicna.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT } = require('./lib/sim.js');
const ROOT = path.resolve(__dirname, '..');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C;
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js'));
const V = require(path.join(ROOT, 'js', 'sola', 'vodenje.js'));
const M = require(path.join(ROOT, 'js', 'sola', 'svet-mesto.js'));
const D = require(path.join(ROOT, 'js', 'sola', 'ulicna.js'));
const BODIES = M._layout.bodies;

check('the task: one def for vodenje (slot 8, the town, the finish its end), the score both parts',
  D.naloga.st === 8 && D.naloga.zone === 'mesto' && Array.isArray(D.naloga.krogi) && D.naloga.krogi.length === 3 && ['start', 'step', 'done', 'score'].every(f => typeof D.naloga[f] === 'function') && D.naloga.score().max === 200);
check('del.tasks: the same task in T10\'s form (start/step/done/score, the town)',
  Array.isArray(D.tasks) && D.tasks.length === 1 && D.tasks[0].zone === 'mesto' && ['start', 'step', 'done', 'score'].every(f => typeof D.tasks[0][f] === 'function') && D.tasks[0].score().max === 200);
V.zaporedje([D.naloga]);
S.init({ start() {}, act() {}, msg() {} });
const T = new C.Track(DEF);

// the distance from (x, z) to a body's edge (negative: inside)
function bd(b, x, z) {
  if (b.r != null) return Math.hypot(x - b.x, z - b.z) - b.r;
  const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0), dx = x - b.x, dz = z - b.z, u = dx * c + dz * s, v = -dx * s + dz * c;
  const pu = Math.abs(u) - b.hx, pv = Math.abs(v) - b.hz;
  return Math.hypot(Math.max(0, pu), Math.max(0, pv)) + Math.min(0, Math.max(pu, pv));
}
const corners = (x, z, h, l, w) => { const c = Math.cos(h), s = Math.sin(h), o = []; for (const u of [-1, -0.5, 0, 0.5, 1]) for (const v of [-1, 1]) o.push([x + c * u * l / 2 - s * v * w / 2, z + s * u * l / 2 + c * v * w / 2]); return o; };
const clearance = (x, z, h, l, w) => { let m = Infinity; for (const [px, pz] of corners(x, z, h, l, w)) for (const b of BODIES) { if (Math.abs(b.x - px) > 30 || Math.abs(b.z - pz) > 30) continue; m = Math.min(m, bd(b, px, pz)); } return m; };
const boxHit = (a, b) => {   // two oriented boxes { x, z, h, l, w } overlapping (separating axes)
  const ax = [[Math.cos(a.h), Math.sin(a.h)], [-Math.sin(a.h), Math.cos(a.h)], [Math.cos(b.h), Math.sin(b.h)], [-Math.sin(b.h), Math.cos(b.h)]];
  const ext = (q, u) => Math.abs(Math.cos(q.h) * u[0] + Math.sin(q.h) * u[1]) * q.l / 2 + Math.abs(-Math.sin(q.h) * u[0] + Math.cos(q.h) * u[1]) * q.w / 2;
  for (const u of ax) { const d = Math.abs((b.x - a.x) * u[0] + (b.z - a.z) * u[1]); if (d > ext(a, u) + ext(b, u)) return false; }
  return true;
};

// one run: on = rivals and traffic; returns what the checks need
const HOLD = 9;   // the player held at the start: the rivals ahead are through the STOP before the player gets there
function run(on, opts) {
  D.nastavi({ tekmeci: on, promet: on });
  S.go('jezero');
  const o = Object.assign({ numAI: 0, playerGrid: 1, laps: 1, seed: +(process.env.SEME || 1), repro: true, difficulty: 1, damage: 0, rain: 0, fuel: false, tyres: false, flags: false, chars: false, radio: false }, S.opts());
  const race = new C.Race(T, o), P = race.player;
  S.made(race); race.start(); S.begin(race);
  const ctx = S.ctx, st = ctx.state.ulicna, R = D.cars();
  let rescues = 0; const rs = race.rescue.bind(race); race.rescue = (c, ...a) => { if (c !== P) rescues++; return rs(c, ...a); };
  // the player at the circuit's end, held while vodenje's task begins
  const put = (c, s, d) => { const i = T.idx(s); c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i]); c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s; c.vx = c.vz = 0; c.dist = c.q.s - T.startS; };
  put(P, 1100, 1.65);
  const sStop = D.sStop();
  let stopT = 0, stopped = false;
  const lane = (s) => 1.65 + (4.3 - 1.65) * Math.min(1, Math.max(0, (s - 1250) / 30));
  const drive = (t) => {
    if (P.locked || t < HOLD) { P.inThr = 0; P.inBrk = P.speed > 0.6 ? 1 : 0.1; P.inSteer = 0; P.inHand = P.speed > 0.6 ? 0 : 1; return; }
    if (st.faza === 'dirka' || st.faza === 'konec') { D.vozi(P, DT, { lane: 3.3, vmax: st.faza === 'konec' ? 6 : 17 * 0.85 }); return; }
    if (!stopped) { if (P.q.s > sStop - 5 && P.speed < 0.5) { stopT += DT; if (stopT > 1) stopped = true; } }
    D.vozi(P, DT, { lane, vmax: 10, sam: true, stopAt: stopped ? null : sStop - 2.3 });
  };
  const out = { race, P, ctx, st, R, track: [], phases: [], fazaAt: {}, minRival: Infinity, rivalAt: '', laneOff: 0, tHits: 0, tBody: Infinity, maxRS: [], dirkaSeen: false, dirkaBad: '', odst: 0 };
  let t = 0;
  for (let i = 0, m = Math.round((opts.sec || 150) / DT); i < m; i++) {
    drive(t); race.step(DT); S.step(DT, P); t += DT;
    if (out.phases[out.phases.length - 1] !== st.faza) { out.phases.push(st.faza); out.fazaAt[st.faza] = t; }
    if (i % 5 === 0) out.track.push([+P.x.toFixed(4), +P.z.toFixed(4), +P.q.s.toFixed(3)]);
    const dk = ctx.state.dirka;
    if (dk) {
      out.dirkaSeen = true; out.odst = Math.max(out.odst, dk.odstevanje);
      if (!(dk.mesto >= 1 && dk.mesto <= dk.vseh && dk.vseh === 1 + R.length && dk.doCilja >= 0 && dk.napredek >= 0 && dk.napredek <= 1 && dk.cas >= 0)) out.dirkaBad = JSON.stringify(dk);
    }
    if (on && i % 2 === 0) {
      R.forEach((c, k) => {
        if (c.q.s < 1120) return;
        const cl = clearance(c.x, c.z, c.h, (c.m && c.m.len) || 4.3, (c.m && c.m.wid) || 1.8);
        if (cl < out.minRival) { out.minRival = cl; out.rivalAt = 'rival ' + (k + 1) + ' s ' + c.q.s.toFixed(1) + ' d ' + c.q.d.toFixed(2) + ' ' + D.mode(k); }
        out.maxRS[k] = Math.max(out.maxRS[k] || 0, c.q.s);
      });
      for (const p of D.promet()) {
        const q = T.query(p.x, p.z, T.idx(p.s), {});
        out.laneOff = Math.max(out.laneOff, Math.abs(q.d + 1.65));
        out.tBody = Math.min(out.tBody, clearance(p.x, p.z, p.h, p.len, p.wid));
        const a = { x: p.x, z: p.z, h: p.h, l: p.len, w: p.wid };
        for (const c of R) if (boxHit(a, { x: c.x, z: c.z, h: c.h, l: (c.m && c.m.len) || 4.3, w: (c.m && c.m.wid) || 1.8 })) out.tHits++;
      }
    }
    out.t = t;
    if (opts.until && opts.until(out)) break;
  }
  out.rescues = rescues; out.t = t;
  out.voden = (ctx.state.vodenje && ctx.state.vodenje.opravljene) || [];
  out.naloge = st.naloge.slice();
  out.kontakti = Object.assign({}, st.kontakti);
  out.order = R.map((c, k) => D.mode(k));
  return out;
}

// with rivals and traffic
const A = run(true, { sec: 170, until: (o) => o.st.faza === 'konec' && o.t > o.fazaAt.konec + 5 && o.R.every((c, k) => D.mode(k) === 'done' && c.speed < 0.3) });
const R = A.R;
const lum = (c) => { const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255; return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
check('opts: three rivals', R.length === 3 && R.every(c => c !== A.P));
check('rivals: light colours, plain names', R.every(c => lum(c.color) > 90) && R.every(c => /^(TEKMEC|RIVAL) \d$/.test(c.name)), R.map(c => c.color.toString(16) + ' ' + c.name).join(', '));
check('phases: drive, the grid, the intro, the lights, the race, the end', ['voznja', 'zbor', 'intro', 'luci', 'dirka', 'konec'].every((f, i) => A.phases.indexOf(f) >= 0 && (i === 0 || A.phases.indexOf(f) > A.phases.indexOf(['voznja', 'zbor', 'intro', 'luci', 'dirka', 'konec'][i - 1]))),
  A.phases.join(' → ') + ' · ' + Object.entries(A.fazaAt).map(([k, v]) => k + ' ' + v.toFixed(1)).join(', '));
check('rivals: all three through the junctions (J1 R, J2 L, J3 L, J4 L) to the finish, stopped past it', A.order.every(m => m === 'done') && A.maxRS.every(s => s > 1800),
  A.order.join(' ') + ' · s ' + A.maxRS.map(s => s.toFixed(0)).join(' '));
check('rivals: no Race.rescue', A.rescues === 0, A.rescues + ' rescues');
check('rivals: never touch a parked car or a building (SolaTelesa\'s bodies)', A.minRival > 0.3, 'min clearance ' + A.minRival.toFixed(2) + ' m at ' + A.rivalAt);
check('traffic: stays in its lane (−1.65 m)', A.laneOff < 0.35, 'max off ' + A.laneOff.toFixed(2) + ' m');
check('traffic: touches no rival and no body', A.tHits === 0 && A.tBody > 0.3, A.tHits + ' overlaps, min clearance ' + A.tBody.toFixed(2) + ' m');
const n1 = A.naloge.find(x => x.id === 'ulicna-voznja'), n2 = A.naloge.find(x => x.id === 'ulicna-dirka');
check('task 7 (street drive): ended with its points (of 100)', n1 && n1.max === 100 && n1.pts >= 60 && n1.pts <= 100, n1 ? n1.pts + '/100 ' + n1.txt : 'none');
check('task 8 (street race): ended with its points (of 100), a place', n2 && n2.max === 100 && n2.pts >= 20 && n2.pts <= 100 && /mest|Zmag/.test(n2.txt), n2 ? n2.pts + '/100 ' + n2.txt : 'none');
const vd = A.voden.find(x => x.id === 'ulicna');
check('vodenje: the task done, its points both parts\' sum (max 200)', vd && vd.max === 200 && vd.pts === (n1 ? n1.pts : 0) + (n2 ? n2.pts : 0), vd ? vd.pts + '/' + vd.max + ' ' + vd.txt : 'none');
check('the HUD state ctx.state.dirka: in range, the countdown, cleared after', A.dirkaSeen && !A.dirkaBad && A.odst > 2 && A.ctx.state.dirka == null, A.dirkaBad || 'countdown max ' + A.odst.toFixed(2));
check('contacts counted (none on a clean drive)', A.kontakti.voznja === 0 && A.kontakti.dirka === 0, JSON.stringify(A.kontakti));
S.stop(); S.drop();
check('stop: the race state cleared', A.ctx.state.dirka == null && D.promet().length === 0);

// without rivals and traffic: the player the same up to the grid
const B = run(false, { sec: 60, until: (o) => o.st.faza !== 'voznja' && o.st.faza !== 'idle' });
let k = 0, diff = 0;
while (k < A.track.length && k < B.track.length && B.track[k][2] < 1280) { diff = Math.max(diff, Math.abs(A.track[k][0] - B.track[k][0]), Math.abs(A.track[k][1] - B.track[k][1])); k++; }
check('determinism: the player drives the same without rivals and traffic (to s 1280)', k > 200 && diff === 0, k + ' samples, max diff ' + diff);
check('without rivals: none, no traffic, the drive still scored', B.R.length === 0 && D.promet().length === 0 && B.naloge.length === 1 && B.naloge[0].pts > 0, B.naloge.map(x => x.pts).join());
S.stop(); S.drop();
D.nastavi({ tekmeci: true, promet: true });

// »Na progo« nose to nose with a standing traffic car (the driving line is in the oncoming lane there): one tap and the automatic drive goes on
{
  const H = run(true, { sec: 120, until: (o) => o.st.faza === 'dirka' && o.t > o.fazaAt.dirka + 1 }), race = H.race, P = H.P;
  const step = (n) => { for (let i = 0; i < n; i++) { C.aiControl(P, race, DT); race.step(DT); S.step(DT, P); } };
  const nose = (s) => { const i = T.idx(s), d = T.rl[i] * 0.5; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i]); P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0; P.dist = P.q.s - T.startS; };
  // the nearest traffic car ahead where the line is in its lane
  let t = null;
  for (let i = 0; i < 60 / DT && !t; i++) { P.inThr = 0; P.inBrk = 0.1; P.inSteer = 0; P.inHand = 1; race.step(DT); S.step(DT, P); t = D.promet().find((c) => c.s > 1480 && c.s < 1700 && T.rl[T.idx(c.s - 5)] * 0.5 < -1.4) || null; }
  check('a traffic car where the driving line is in its lane', !!t, t && 's ' + t.s.toFixed(1));
  if (t) {
    nose(t.s - 5); const s0 = P.q.s; step(Math.round(4 / DT)); const s1 = P.q.s;
    check('nose to nose with it, the automatic drive stands', s1 - s0 < 3, 'moved ' + (s1 - s0).toFixed(1) + ' m');
    race.rescue(P); step(1);
    const d = P.q.d, p = { x: P.x, z: P.z, h: P.h, l: P.m.len, w: P.m.wid };
    check('one tap: in the right-hand lane, on nobody', d > 0.2 && !D.promet().some((c) => boxHit(p, { x: c.x, z: c.z, h: c.h, l: c.len, w: c.wid })) && !H.R.some((c) => boxHit(p, { x: c.x, z: c.z, h: c.h, l: 4.3, w: 1.8 })), 'd ' + d.toFixed(2));
    step(Math.round(4 / DT));
    check('… and it drives on (20 m in 4 s)', P.q.s - s1 > 20, 'moved ' + (P.q.s - s1).toFixed(1) + ' m');
  }
  S.stop(); S.drop();
}

// Jezero and Toskana
for (const id of ['jezero', 'toskana']) {
  const d = C.TRACKS.find(x => x.id === id), t = d && new C.Track(d);
  check(`${id} is a track and builds`, !!t && t.len > 500 && !t.free, t ? Math.round(t.len) + ' m' : 'missing');
}
console.log(`\n${n - bad}/${n} OK`);
setTimeout(() => process.exit(bad ? 1 : 0), 0);
