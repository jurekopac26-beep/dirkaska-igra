// A long frame in a lone player's race (odločitev O-30-11, Core.hitchDt, docs/zatikanje-start.md; the game itself, its frame fed a made-up
// clock: tests/browser/zatik.test.mjs). The frame after a hitch used to catch up 4 to 8 steps with the one input it read: the car went on
// 33-66 ms on the input held before the picture stood still. Now it takes a usual frame's steps:
//  - a frame of 0.1-0.2 s among frames of 1/60 s is stepped as 1/60 s; a frame or two lost (33, 45 ms) as ever; the first 9 frames as ever
//  - the steps the frame's one input drives the car for (the game's own loop: 4 a frame, to 8 where they are cheap): 2 after a hitch, 8 before
//  - not online, not outside the racing, not with Core.LOD.hk 0 (the quick entry's zatik=0)
//  - a phone that slows down for good is not held back: 3 frames at most taken as hitches, then stepped as ever, and its slow frames the usual ones
//  - frames long and short in turn: at most 3 of any 9 taken as hitches
//  - at 30 frames a second (the battery saver) the usual frame is 1/30 s
//   node tests/zatik.test.js
'use strict';
const { loadCore } = require('./lib/core');
const Core = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const F = 1 / 60, STEP = 1 / 120, near = (a, b) => Math.abs(a - b) < 1e-9, J = JSON.stringify;
const run = (dts, on = true) => { const H = Core.hitchNew(); return dts.map(d => Core.hitchDt(H, d, on)); };
const rep = (d, k) => new Array(k).fill(d);
// the game's own loop of a lone player's frame (js/game.js, frame: 4 steps, to 8 while cheap, the rest let go), the steps free: the steps
// each frame takes on its one input
const steps = (dts, hk) => { const was = Core.LOD.hk; Core.LOD.hk = hk; const H = Core.hitchNew(); let acc = 0; const out = dts.map(raw => { const dt = Math.min(raw, 0.1), hz = Core.hitchDt(H, raw, true); acc += hz > 0 ? Math.min(hz, dt) : dt; let k = 0; while (acc >= STEP - 1e-12 && k < Core.LOD.fm) { acc -= STEP; k++; } if (k >= Core.LOD.fm) acc = 0; return k; }); Core.LOD.hk = was; return out; };
{
  const r = run([...rep(F, 20), 0.15, F, F, 0.2, F]);
  check('a frame of 150 ms, then one of 200 ms, among frames of 1/60 s: each stepped as 1/60 s, the others as ever', r.slice(0, 20).every(v => v === 0) && near(r[20], F) && r[21] === 0 && r[22] === 0 && near(r[23], F) && r[24] === 0, J(r.slice(18)));
  const l = run([...rep(F, 20), 2 * F, 0.045, 0.05]);
  check('a frame or two lost (33, 45, 50 ms): caught up as ever', l.every(v => v === 0), J(l.slice(18)));
  const e = run([...rep(F, 8), 0.15, F, 0.15]);
  check('the first 9 frames: no usual frame known yet, stepped as ever; the next long one a hitch', e[8] === 0 && near(e[10], F), J(e));
}
{
  const dts = [...rep(F, 20), 0.15, F, F], now = steps(dts, Core.LOD.hk), was = steps(dts, 0);
  check('the steps the frame after the hitch takes on its one input: a usual frame\'s 2 (16.7 ms of the race), not 8 (66.7 ms) as before', now[19] === 2 && now[20] === 2 && now[21] === 2 && was[20] === 8 && was[19] === 2, J({ now: now.slice(18), was: was.slice(18) }));
}
{
  const off = run([...rep(F, 20), 0.15], false), was = Core.LOD.hk; Core.LOD.hk = 0; const z = run([...rep(F, 20), 0.15]); Core.LOD.hk = was;
  check('online, before the lights or paused (on false) and with LOD.hk 0 (zatik=0): no frame told apart', off[20] === 0 && z[20] === 0, J([off[20], z[20]]));
  const H = Core.hitchNew(); for (let k = 0; k < 12; k++) Core.hitchDt(H, F, false);
  check('the frames before the racing are counted: the first long frame of the race is a hitch', near(Core.hitchDt(H, 0.15, true), F));
}
{
  const r = run([...rep(F, 20), ...rep(0.06, 12), 0.1, 0.2]), slow = r.slice(20, 32);
  check('a phone slowing from 60 to 17 frames a second for good: 3 frames taken as hitches, then stepped as ever', J(slow.map(v => v > 0 ? 1 : 0)) === J([1, 1, 1, ...rep(0, 9)]), J(slow.map(v => +v.toFixed(4))));
  check('... its slow frames then the usual ones: 100 ms after them no hitch, 200 ms one, stepped as 60 ms', r[32] === 0 && near(r[33], 0.06), J(r.slice(32)));
}
{
  const dts = []; for (let k = 0; k < 60; k++) dts.push(k % 2 ? 0.08 : F);
  const r = run(dts).map(v => v > 0 ? 1 : 0); let most = 0; for (let k = 9; k + 9 <= r.length; k++) most = Math.max(most, r.slice(k, k + 9).reduce((a, b) => a + b, 0));
  check('frames of 80 ms and 1/60 s in turn: at most 3 of any 9 taken as hitches, the race not held back for good', most <= 3 && r.some(v => v), 'most ' + most);
}
{
  const r = run([...rep(2 * F, 20), 0.08, 0.1, 2 * F]);
  check('at 30 frames a second (the battery saver): 80 ms as ever, 100 ms a hitch stepped as 1/30 s', r[20] === 0 && near(r[21], 2 * F) && r[22] === 0, J(r.slice(20)));
}
console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
