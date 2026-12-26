// Special mission 10 · Pobegla čreda (js/missions/m10.js, the kit js/missions/kit.js), no browser: its race (Tatev, alone, the pickup on the
// off-roader's physics with its own limiter, no damage), the start behind the herd on the road between the meadows and the woods, the cows (in the path's frame: on
// it and beside it), the pen on the path's right with its gate; the cows walk on ahead of the pickup following them, left alone they
// spread toward the trees and are lost past the wall, the pickup fast near them scatters them; through the gate into the pen (the fence
// elsewhere keeps them out); all in: done; more than K.LOSE lost: failed; the gauges; driven on the road: slowly behind the herd, done;
// fast into it or standing: failed; further behind (20 m): done in time, 2 stars; the record saved on the mission's earlier track stays.
//   node tests/m10.test.js
'use strict';
const path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');

global.Core = loadCore();
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
global.Missions = require(path.join(ROOT, 'js', 'missions.js'));
global.MisKit = require(path.join(ROOT, 'js', 'missions', 'kit.js'));
require(path.join(ROOT, 'js', 'missions', 'm10.js'));
const { careful } = require('./lib/drive.js');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const D = Missions.byId('10'), K = D.K;
const TD = Core.TRACKS.find(t => t.id === 'tatev'), T = new Core.Track(TD), S0 = D.from(T);
check('10: on Tatev, a real track (not a test one)', D.track === 'tatev' && !!TD && !TD.test && !TD.pending);
const o = D.opts(D);
check('its race: alone, the pickup (a copy of the model, slow), no damage', o.tt && o.laps === 1 && o.damage === 0 && o.playerModel.id === 'medved' && o.playerModel.vLim === K.VMAX);
check('the herd and the pen on the straight climb between two hairpins (no tight bend from the start to the pen), the pen before the finish', (() => { for (let s = 0; s <= K.PEN + K.PL; s += 5) if (Math.abs(T.k[T.idx(S0 + s)]) > 0.04) return false; return true; })() && S0 > T.startS && K.PEN + K.PL < K.END);

const mk = () => ({ player: { x: 0, z: 0, h: 0, vx: 0, vz: 0, w: 0, dist: 0, q: { s: 0 }, hitWall: 0, hitCar: 0, finished: false }, track: T });
const put = (r, s, d, v) => { const i = T.idx(s), P = r.P; P.q.s = s; P.x = T.px[i] + T.nx[i] * (d || 0); P.z = T.pz[i] + T.nz[i] * (d || 0); P.h = Math.atan2(T.tz[i], T.tx[i]); P.vx = T.tx[i] * (v || 0); P.vz = T.tz[i] * (v || 0); };
let F = mk(), r = new Missions.Run(D, F); D.begin.call(D, r);
check('the start: V OGRADI 0 / 9, V GOZDU 0 / 3, DO OGRADE ' + K.PEN + ' m', r.vals.pen.text === '0 / 9' && r.vals.lost.text === '0 / 3' && r.vals.gate.text === K.PEN + ' m', JSON.stringify(r.vals));
check('nine cows between K.C0 and K.C1, on the path and beside it (within its walls)', r.cows.length === 9 && r.cows.every(c => c.s >= S0 + K.C0 && c.s <= S0 + K.C1 + 10 && Math.abs(c.d) <= r.wall(c.s, c.d) + 1.5));
// a cow alone ahead of the pickup following it at 9 m: it walks on, toward the path's middle
const one = (r, k) => { r.cows.forEach((c, j) => { if (j !== k) { c.st = 'pen'; } }); return r.cows[k]; };
F = mk(); r = new Missions.Run(D, F); D.begin.call(D, r); let c = one(r, 0); c.s = S0 + 82; c.d = 3; r.pin = 0;
for (let t = 0; t < 5; t += 1 / 30) { put(r, c.s - 9, 0, 1.5); r.step(1 / 30); }
check('followed at 9 m: the cow walks on ahead, on the path', c.s > S0 + 87 && Math.abs(c.d) < r.wall(c.s, c.d) && c.st === 'free', `${(c.s - S0).toFixed(1)} ${c.d.toFixed(2)}`);
const s1 = c.s; for (let t = 0; t < 4; t += 1 / 30) { put(r, c.s - 60, 0, 0); r.step(1 / 30); }
check('left alone: it stops going on and wanders off sideways', Math.abs(c.s - s1) < 3 && Math.abs(c.d) > 1.0, `${(c.s - s1).toFixed(1)} ${c.d.toFixed(2)}`);
// (75 s: the walls stand 0.7 m further out since the road is 9 m wide, 25. 12. 2026; at K.DRIFT m/s that takes a little over a minute)
for (let t = 0; t < 75 && c.st === 'free'; t += 1 / 30) { put(r, c.s - 60, 0, 0); r.step(1 / 30); }
check('left alone long: past the wall into the forest, lost (V GOZDU 1 / 3)', c.st === 'lost' && r.vals.lost.text === '1 / 3', `${c.st} ${c.d.toFixed(1)}`);
F = mk(); r = new Missions.Run(D, F); D.begin.call(D, r); c = one(r, 0); c.s = S0 + 82; c.d = 0.5;
put(r, c.s - 12, 0, 10); r.step(1 / 30);
check('the pickup at 36 km/h 12 m behind it: the cow bolts sideways, the hint says too fast', c.scT > 0 && /Prehitro/.test(r.hint), `${c.scT} ${r.hint}`);
// the pen: through the gate in; along the fence beside it: kept out
F = mk(); r = new Missions.Run(D, F); D.begin.call(D, r); c = one(r, 0); c.s = r.gs - 3; c.d = 0; r.pin = 0;
for (let t = 0; t < 8 && c.st === 'free'; t += 1 / 30) { put(r, c.s - 30, 0, 0); r.step(1 / 30); }
check('at the gate: the cow goes into the pen; all in: done', c.st === 'pen' && r.pin === 1 && r.end === 'win', `${c.st} ${r.end}`);
F = mk(); r = new Missions.Run(D, F); D.begin.call(D, r); c = one(r, 0); c.s = r.gs + K.GATE + 2; c.d = r.w0 - 1; c.scT = 3; c.sc = 1;
for (let t = 0; t < 0.8; t += 1 / 30) { put(r, c.s - 30, 0, 0); r.step(1 / 30); }
check('bolting at the fence beside the gate: kept out of the pen', c.st !== 'pen' && c.d <= r.w0 - 0.5, `${c.st} ${c.d.toFixed(2)}`);
F = mk(); r = new Missions.Run(D, F); D.begin.call(D, r); r.cows.slice(0, 3).forEach(c => { c.d = 30; }); put(r, S0, 0, 0); r.step(1 / 30);
check('three lost: failed', r.end === 'fail' && /gozd/.test(r.why), r.why);

// on the road: slowly behind the herd (8 m behind the last cow, at most 13 km/h), waiting at the pen: done; fast into it, or standing: failed
const race = (seed) => { const R = new Core.Race(T, Object.assign({ phys: 'cs', seed }, { numAI: 0, laps: 1, tt: true, traffic: false }, o)); D.made(R); R.start(); return R; };
const lane = (P, run) => { const f = run.cows.filter(c => c.st === 'free'); if (!f.length) return; const md = f.reduce((a, c) => a + c.d, 0) / f.length; P.laneBias = Math.max(-2, Math.min(2, md * 0.7)) - T.rl[T.idx(P.q.s)]; };
const herdAt = (gap) => (P, run) => { const f = run.cows.filter(c => c.st === 'free'); if (!f.length) return; const me = D.me(run), sr = Math.min(...f.map(c => c.s)), v = Math.hypot(P.vx, P.vz);
  if (sr > run.gs - K.LURE + 4) { P.inThr = 0; P.inBrk = v > 0.3 ? 1 : 0; return; } const vt = Math.max(0, Math.min(3.5, (sr - gap - me.s) * 0.4)); P.inThr = v < vt - 0.2 ? 1 : 0; P.inBrk = v > vt + 0.6 ? 1 : 0; };
const herd = herdAt(8);
let R = race(3); r = new Missions.Run(D, R); D.begin.call(D, r);
check('the start: K.END m before the finish, behind the herd', Math.abs(R.player.q.s - S0) < 5 && R.player.q.s < Math.min(...r.cows.map(c => c.s)) - 20, R.player.q.s.toFixed(0));
careful(R, r, { vmax: 20 / 3.6, lat: 2.6, maxT: 300, pre: lane, ctrl: herd });
check('slowly behind the herd, waiting at the pen: all nine in, done, 3 stars', r.end === 'win' && r.pin === 9 && r.stars === 3, `${r.end} ${r.why} t ${r.t.toFixed(0)} in ${r.pin} lost ${r.lost}`);
R = race(3); r = new Missions.Run(D, R); D.begin.call(D, r);
careful(R, r, { vmax: 20 / 3.6, lat: 2.6, maxT: 300, pre: lane, ctrl: herdAt(20) });
check('20 m behind the herd: all nine in too, a minute or more before the limit, 2 stars', r.end === 'win' && r.pin === 9 && r.stars === 2 && r.t < D.limit - 60, `${r.end} t ${r.t.toFixed(0)}`);
R = race(4); r = new Missions.Run(D, R); D.begin.call(D, r);
careful(R, r, { vmax: 30 / 3.6, lat: 2.6, maxT: 300 });
check('at 30 km/h into the herd: scattered, three lost, failed', r.end === 'fail' && /gozd/.test(r.why), `${r.end} ${r.why} t ${r.t.toFixed(0)}`);
R = race(5); r = new Missions.Run(D, R); D.begin.call(D, r);
careful(R, r, { vmax: 0, lat: 0, maxT: 300 });
check('standing at the start: the cows wander off into the forest, failed', r.end === 'fail' && /gozd/.test(r.why) && r.t > 15, `${r.end} t ${r.t.toFixed(0)}`);

// the saved progress is by the mission's id, not its track: a record from before the move stays valid (rra-misije, read afresh by a new module)
{ const file = path.join(ROOT, 'js', 'missions.js'), was = global.localStorage, key = 'rra-misije', old = { '10': { stars: 3, best: 171.5, runs: 4 } };
  global.localStorage = { getItem: (k) => (k === key ? JSON.stringify(old) : null), setItem() { } };
  delete require.cache[require.resolve(file)]; const M = require(file), rec = M.recOf('10');
  check('the record saved before the move to Tatev stays: 3 stars, the best time, the runs', rec.stars === 3 && rec.best === 171.5 && rec.runs === 4 && M.starsOf(D, rec.best) === 3, JSON.stringify(rec));
  global.localStorage = was; }

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
