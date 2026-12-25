// A rival stopped in a jam is put back about 10 m down the road, not on the spot where it stopped (Core only, no browser; the decision
// »zastoj-tianmen-2312«). A car stands across the road before a field of 12: within 100 s every rival gets past it (before, some stayed behind
// it, rescued again and again onto the same spot). Every such rescue: 10-20 m back, or on its spot when there is no room; clear of every other
// car; its race distance shorter by as much (never a metre won); its lap the same, never over the start/finish line. The player's own rescue: on the spot, as before.
// @run 40 s
//   node tests/zastoj.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const wrap = (T, d) => T.open ? d : ((d % T.len) + T.len * 1.5) % T.len - T.len / 2;
const mk = (tid, sd, o) => { Math.random = seeded(sd); const r = new C.Race(new C.Track(C.TRACKS.find(x => x.id === tid)), { numAI: 12, playerGrid: 7, laps: 2, playerModel: C.MODELS[4], assist: 2, difficulty: 1, damage: 2, phys: 'cs', seed: sd - 68, ...o }); r.start(); return r; };
const orig = Math.random; C.setTest({ cv: 6 });

for (const [tid, sd] of [['tianmen', 72], ['tianmen', 74], ['kotor', 72], ['cusco', 73]]) {
  const r = mk(tid, sd), T = r.track, P = r.player, riv = r.cars.filter(c => c !== P), res = r.rescue.bind(r), wrong = [];
  let at = null, pd = 0, jams = 0, moved = 0;
  r.rescue = (c, ...a) => {
    const jam = c !== P && c.stuckT > 3.5 && !c.inPit && !(c.wrongT > 3) && !(c.wreck && c.wreck.wl), s = c.q.s, d = c.dist, lap = Math.floor(d / T.len);
    res(c, ...a);
    if (!jam) return;
    jams++;
    const back = -wrap(T, c.q.s - s), near = Math.min(...r.cars.filter(o => o !== c).map(o => Math.hypot(o.x - c.x, o.z - c.z)));
    if (back > 5) { moved++; if (back < 7 || back > 23 || near < 3 || Math.abs(d - c.dist - back) > 0.01 || Math.floor(c.dist / T.len) !== lap) wrong.push(`back ${back.toFixed(1)} m, distance ${(c.dist - d).toFixed(1)} m, nearest car ${near.toFixed(1)} m`); }
    else if (Math.abs(back) > 3 || c.dist - d > 3) wrong.push(`moved ${(-back).toFixed(1)} m, distance ${(c.dist - d).toFixed(1)} m`);
  };
  for (let k = 1; k <= 100 / DT; k++) {
    Math.random = seeded(1000 + k);
    if (!at && r.time > 10) {
      const lead = riv.reduce((a, c) => c.dist > a.dist ? c : a), s = lead.q.s + 400, i = T.idx(s), d = T.rl[i]; pd = lead.dist + 400;
      at = { x: T.px[i] + T.nx[i] * d, z: T.pz[i] + T.nz[i] * d, h: T.hd[i] + Math.PI / 2 }; P.place(at.x, at.z, at.h); T.query(at.x, at.z, -1, P.q);
    }
    if (!at) { C.aiControl(P, r, DT); r.step(DT); continue; }
    if (!(P.dmg > 0.3)) { P.x = at.x; P.z = at.z; P.h = at.h; P.vx = P.vz = P.w = 0; }   // (held until it is knocked hard)
    P.inThr = 0; P.inBrk = 1; P.inSteer = 0; P.dist = pd; r.step(DT); P.dist = pd;
  }
  const left = riv.filter(c => !(c.dist > pd + 10));
  check(`${tid}, seed ${sd}: a car across the road, every rival past it in 100 s`, !left.length, `${riv.length - left.length} of ${riv.length}${left.length ? ', left ' + left.map(c => (pd - c.dist).toFixed(0) + ' m before it').join(', ') : ''}`);
  check(`${tid}, seed ${sd}: a rival out of a jam goes 10-20 m back onto a free place and loses those metres`, moved > 0 && !wrong.length, `${jams} rescues, ${moved} of them back${wrong.length ? '; ' + wrong.slice(0, 3).join('; ') : ''}`);
}

// just past the line and just past the start of an open road: not back over it; the player: on the spot
for (const tid of ['spa', 'tianmen']) {
  const r = mk(tid, 72, { numAI: 1, playerGrid: 2 }), T = r.track, c = r.cars.find(x => !x.isPlayer), P = r.player;
  const put = (X, s, d) => { const i = T.idx(s); X.place(T.px[i], T.pz[i], T.hd[i]); X.q = T.query(X.x, X.z, i, X.q); X.sPrev = X.q.s; X.dist = d; };
  put(P, T.startS + 300, 300); put(c, T.startS + 6, 6); const s0 = c.q.s; r.rescue(c, true);
  check(`${tid}: 6 m past the line: put back on the spot, not over it`, Math.abs(wrap(T, c.q.s - s0)) < 3 && c.dist > 0, `${wrap(T, c.q.s - s0).toFixed(1)} m`);
  put(c, T.startS + 100, 100); const p0 = P.q.s; r.rescue(P);
  check(`${tid}: the player's rescue stays on the spot`, Math.abs(wrap(T, P.q.s - p0)) < 3, `${wrap(T, P.q.s - p0).toFixed(1)} m`);
}
Math.random = orig; C.setTest(null);
console.log(bad ? `${bad} FAILED` : 'all OK');
process.exit(bad ? 1 : 0);
