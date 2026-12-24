// Šola vožnje T10 · tekmeci na stezi (js/sola/tekmeci-steza.js), no browser: a real Core.Race on the hidden track 'sola' with the
// school's options and the part's opts (3 rivals); the two tasks (šprint, dirka 500 m) started directly as vodenje (T6) will start
// them: the rivals stay parked before a task, start on the green, all three finish, brake, stop off the player's path and stay
// still; the player (on the AI autopilot) gets a placing and points; a task again works; light colours, plain names.
//   node tests/sola-tekmeci-steza.test.js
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
const naloge = [];   // a stand-in for vodenje (T6): the slots the two tasks take in its sequence
global.SolaVodenje = { naloga(d) { naloge.push(d); return true; } };
const D = require(path.join(ROOT, 'js', 'sola', 'tekmeci-steza.js'));
delete global.SolaVodenje;
check('vodenje (T6): the two tasks in its slots 6 and 7, the finish its ring, the end and the points ours',
  naloge.map(d => d.st + ':' + d.s1).join() === '6:620,7:1120' && naloge.every(d => d.ime && d.navodilo && d.zgresi === false && ['start', 'step', 'done', 'score'].every(f => typeof d[f] === 'function')) && naloge[0].done() === false && naloge[1].score().pts === 0,
  naloge.map(d => d.st + ' ' + d.id + ' ' + d.s1).join(', '));

S.init({ start() {}, act() {}, msg() {} });
S.go('jezero');
const T = new C.Track(DEF);
const o = Object.assign({ numAI: 0, playerGrid: 1, laps: 1, seed: +(process.env.SEME || 1), repro: true, difficulty: 1, damage: 0, rain: 0, fuel: false, tyres: false, flags: false, chars: false, radio: false }, S.opts());
check('opts: three rivals for the whole drive', o.numAI === 3 && o.numSet === true);
const race = new C.Race(T, o), P = race.player;
S.made(race);
race.start(); S.begin(race);
const ctx = S.ctx, st = ctx.state[D.id], R = D.cars();
check('made: three rivals, the HUD state in ctx.state', R.length === 3 && st === D.st && R.every(c => c !== P));
const lum = (c) => { const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255; return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
check('light colours only (no black or very dark), plain names', R.every(c => lum(c.color) > 90) && R.map(c => c.name).join() === 'TEKMEC 1,TEKMEC 2,TEKMEC 3', R.map(c => c.color.toString(16) + ' ' + c.name).join(', '));
const hw = (c) => T.wAt(T.idx(c.q.s));
check('parked off the circuit before the tasks', R.every(c => Math.abs(c.q.d) > hw(c) + 3), R.map(c => c.q.d.toFixed(1)).join(' '));

const pos = () => R.map(c => [c.x, c.z]);
const moved = (a) => Math.max(...R.map((c, k) => Math.hypot(c.x - a[k][0], c.z - a[k][1])));
const drive = () => { if (P.locked) { P.inThr = 0; P.inBrk = 1; P.inSteer = 0; } else { C.aiControl(P, race, DT); if (P.stuckT > 3.5) race.rescue(P); } };   // (the player on the autopilot, the game's input in the drive; stuck: its »Na progo«)
const tick = (sec, fn) => { for (let i = 0, m = Math.round(sec / DT); i < m; i++) { drive(); race.step(DT); S.step(DT, P); if (fn && fn() === true) return true; } return false; };

// idle: the player drives the path on the autopilot, the rivals stay where they are
const p0 = pos();
tick(4);
check('idle: the rivals do not move while the player drives', moved(p0) < 0.05 && P.speed > 3, 'moved ' + moved(p0).toFixed(3) + ' m, player ' + P.speed.toFixed(1) + ' m/s');

function runTask(id, label) {
  const task = D.tasks.find(t => t.id === id), res = () => st.res[id];
  task.start(ctx);
  const g0 = pos(), s0 = P.q.s;
  const seen = [];
  let od = 0;
  tick(4.9, () => { const k = st.phase + (st.count || ''); if (seen[seen.length - 1] !== k) seen.push(k); od = Math.max(od, ctx.state.dirka ? ctx.state.dirka.odstevanje : 0); });
  check(`${label}: ctx.state.dirka (T12) on the grid: 4 cars, the lights' countdown, the whole way to go`, ctx.state.dirka && ctx.state.dirka.vseh === 4 && od > 2.9 && od <= 3 && ctx.state.dirka.napredek === 0 && Math.abs(ctx.state.dirka.doCilja - st.len) < 0.5, ctx.state.dirka && JSON.stringify(ctx.state.dirka) + ' max ' + od.toFixed(2));
  check(`${label}: on the grid, nobody moves during the intro and the lights`, moved(g0) < 0.05 && Math.abs(P.q.s - s0) < 0.05 && P.locked, st.phase + ' ' + moved(g0).toFixed(3));
  tick(0.2, () => st.phase === 'race');
  check(`${label}: the intro, the lights count down 3, 2, 1, then green and the player free`, seen.join() === 'intro,lights3,lights2,lights1' && st.phase === 'race' && st.count === 0 && !P.locked, seen.join() + ' ' + st.phase);
  const g1 = pos();
  tick(0.08);
  const early = moved(g1);
  tick(1);
  check(`${label}: the rivals start on the signal (after their reaction)`, early < 0.05 && R.every((c, k) => Math.hypot(c.x - g1[k][0], c.z - g1[k][1]) > 0.5), 'early ' + early.toFixed(3) + ', after 1 s ' + R.map((c, k) => Math.hypot(c.x - g1[k][0], c.z - g1[k][1]).toFixed(1)).join(' '));
  let t = 0;
  let dk = null;
  const done = tick(90, () => (t += DT, dk = ctx.state.dirka || dk, task.done() && res() && res().order.length === 4));   // (dk: its last value; taken away 4 s after the player's finish)
  check(`${label}: the player and all three rivals finish`, done && task.done(), res() ? res().order.join(' · ') : 'no result');
  check(`${label}: ctx.state.dirka at the end: the place, nothing to go, the time`, dk && dk.mesto === res().place && dk.doCilja === 0 && dk.napredek === 1 && dk.odstevanje === 0 && Math.abs(dk.cas - res().t) < 1e-6, dk && JSON.stringify(dk));
  tick(12);
  const stop = pos();
  tick(4);
  const sc = task.score();
  check(`${label}: the rivals stopped and stay still off the player's path`, moved(stop) < 0.05 && R.every(c => c.speed < 0.2 && Math.abs(c.q.d) > hw(c) + 0.5), 'moved ' + moved(stop).toFixed(2) + ': ' + R.map(c => `s ${c.q.s.toFixed(0)} d ${c.q.d.toFixed(1)} v ${c.speed.toFixed(2)} ${c.locked ? 'L' : ''}`).join(', ') + ', player s ' + P.q.s.toFixed(0));
  check(`${label}: ctx.state.dirka taken away after the race (the street race writes its own)`, ctx.state.dirka == null);
  check(`${label}: a placing and points`, res() && res().place >= 1 && res().place <= 4 && sc && sc.pts === [100, 70, 40, 10][res().place - 1] && sc.max === 100 && typeof sc.txt === 'string', sc && res() && `${sc.txt} · ${sc.pts}/${sc.max} · ${res().t.toFixed(2)} s`);
  check(`${label}: the HUD state (place, distance to the finish, countdown)`, st.place === res().place && st.toGo === 0 && st.count === 0 && st.len > 250);
  return res() || { t: NaN, place: 0, gap: null };
}

const a = runTask('sprint', 'šprint');
const b = runTask('sprint', 'šprint again');
check('the task again: the same distance, a similar time', Math.abs(a.t - b.t) < 0.4 * Math.min(a.t, b.t), a.t.toFixed(2) + ' / ' + b.t.toFixed(2) + ' s');   // (the player on the autopilot can be pushed off in a touch: a margin)
const c = runTask('dirka500', 'dirka 500 m');
check('dirka 500 m: about 500 m', st.len > 480 && st.len < 520, st.len + ' m');
check('points: 100 / 70 / 40 / 10 for the 1st to the 4th place, 0 of 100 when not placed (both tasks)', D.tasks.every(t => {
  const old = st.res[t.id], g = [1, 2, 3, 4].map(p => D.points(p));
  delete st.res[t.id]; const none = t.score(); st.res[t.id] = old;
  return g.join() === '100,70,40,10' && none.pts === 0 && none.max === 100;
}), [1, 2, 3, 4].map(p => D.points(p)).join(' / '));
D.stop();
check('stop: the player free again', !P.locked);
console.log(`measured: šprint ${a.t.toFixed(2)} s (${a.place}.), again ${b.t.toFixed(2)} s (${b.place}.), dirka 500 m ${c.t.toFixed(2)} s (${c.place}.)`);

// Jezero and Toskana
for (const id of ['jezero', 'toskana']) {
  const d = C.TRACKS.find(x => x.id === id), t = d && new C.Track(d);
  check(`${id} is a track and builds`, !!t && t.len > 500 && !t.free, t ? Math.round(t.len) + ' m' : 'missing');
}
S.stop(); S.drop();
console.log(`\n${n - bad}/${n} OK`);
setTimeout(() => process.exit(bad ? 1 : 0), 0);
