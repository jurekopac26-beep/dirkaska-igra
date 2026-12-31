// Ujarrás, Kostarika: a road of docs/gorske-proge.md (track 20; the whole of Vía 224 since 2. 12. 2026, from 1 km further down since 9. 12. 2026). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, 3.3-3.7 km (about 1:30 of driving), the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals)
// and this road's own below. Up to 15 % steep (the others 12 %): the road 200-2000 m after the start as high as Copernicus has it (the player's decision, 23. 12. 2026)
//   node tests/ujarras.test.js
'use strict';
const { goreTrack } = require('./lib/gore.js');
// (dice: with the road 9 m wide (25. 12. 2026) the usual draw has the player knocked 14 m off the road at 1716 m, once in 20 races of other draws)
const G = goreTrack('ujarras', { km: [3.3, 3.7], grade: 0.15, dice: 45000 });
// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Killar and Isuna); what is drawn still holds a car: the guard rails, the crowd fences, the lookout, the houses, the bank (def.rock, tools/ujarras-ovire.mjs)
{
  const { seeded, DT } = require('./lib/sim.js'), path = require('path'), { spawnSync } = require('child_process');
  const { C, T, check } = G, orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P, i };
  };
  const go = (m, side, turn = 0.35) => {   // off the road at 18 m/s for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * turn, 18); let out = -1e9, wall = 0, past = -1e9;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const free = [[750, 1], [700, -1], [1200, -1], [2000, 1], [2400, 1], [2400, -1], [3050, 1], [3050, -1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [750, 2400].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[-20, -1], [30, -1], [270, -1], [300, 1], [400, 1], [1848, -1], [3440, -1]].map(([m, sd]) => go(m, sd, 0.9));
  check('what is drawn holds a car: the crowd fences at the start and the finish, the guard rail, the bank on the right, the lookout', held.every(x => x.wall > 0 && !x.put), held.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.past.toFixed(1)} m${x.wall ? '' : ' NO WALL'}${x.put ? ' put back' : ''}`).join(', '));
  // the cemetery's wall, 16-17 m from the road's middle, past the 14.5 m where a car is put back after 0.3 s: a fast one drove up to 4 m through it first (K1877)
  const cem = [2835, 2845, 2855].map(m => go(m, -1, m === 2835 ? 0.35 : 0.9));
  check('the cemetery\'s wall holds a fast car before it is put back', cem.every(x => x.wall > 0 && x.out + T.w < 16.5), cem.map(x => `${x.m}L ${(x.out + T.w).toFixed(1)} m${x.wall ? '' : ' NO WALL'}`).join(', '));
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/ujarras-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows the rails, the fences, the lookout, the houses and the bank (tools/ujarras-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}
G.done();
