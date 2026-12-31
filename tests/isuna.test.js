// Isuna, Butan: a short road of docs/gorske-proge.md (track 17). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, 3-4.2 km (the landmark's road: the chain bridge before the race's middle; extended 9. 12. 2026 through the village to the road bridge), a road up the valley without a sharp bend, the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals)
// (it has no checks of its own).
//   node tests/isuna.test.js
'use strict';
const { goreTrack } = require('./lib/gore.js');
const G = goreTrack('isuna', { km: [3, 4.2], valley: true });

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Killar); what is drawn still holds a car: the guard rails, the bridge's railing, the houses (def.rock, tools/isuna-ovire.mjs)
{
  const { seeded, DT } = require('./lib/sim.js'), path = require('path'), { spawnSync } = require('child_process');
  const { C, T, check } = G, orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P, i };
  };
  const go = (m, side) => {   // off the road at 18 m/s for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * 0.35, 18); let out = -1e9, wall = 0, past = -1e9;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const free = [[300, 1], [300, -1], [800, 1], [1200, -1], [2400, 1], [2700, 1], [3500, 1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [600, 2500].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[1530, 1], [1625, 1], [1840, 1], [4110, 1], [4120, -1]].map(([m, sd]) => go(m, sd));
  check('what is drawn holds a car: the guard rails on the right, both railings of the bridge', held.every(x => x.wall > 0 && x.past < 1), held.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.past.toFixed(1)} m`).join(', '));
  // the side roads: no invisible limit beside them (over it a car goes on, then it is put back), the rail or gate across the end holds
  const side = (St, t0, a, v) => { const k = T.stubs.indexOf(St), { r, P } = race(St.s0, 0, 0, 0), p = T.stubPt(k, t0, {}), h = Math.atan2(p.tz, p.tx) + a;
    P.place(p.x, p.z, h); P.q = T.query(p.x, p.z, T.stubHint(k, t0), P.q); P.y = P.py = T.yAt(P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; let wall = 0, far = 0;
    for (let n = 0; n < 480 && !P.offN; n++) { Math.random = seeded(100 + n); P.inThr = 0.5; P.inBrk = 0; P.hitWall = 0; const q = P.q;
      if (a) P.inSteer = 0; else if (q.k === k) { const c = T.stubPt(k, Math.min(St.Lend, q.st + 7), {}), e = Math.atan2(c.z - P.z, c.x - P.x) - P.h; P.inSteer = Math.max(-1, Math.min(1, 3 * Math.atan2(Math.sin(e), Math.cos(e)))); }
      r.step(DT); if (!P.offN) { wall = Math.max(wall, P.hitWall || 0); if (P.q.k === k) far = Math.max(far, P.q.st); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {}); return { wall, far, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99 }; };
  const ends = T.stubs.filter(St => St.end !== 2).flatMap(St => [6, 15, 25].map(v => side(St, St.L - 22, 0, v)));
  check('the rail or gate across a side road\'s end holds a car at any speed', ends.length === 9 && ends.every(x => x.wall > 0 && !x.put && x.far < 90), ends.map(x => x.far.toFixed(0)).join(' '));
  const open = T.stubs.filter(St => St.end === 2).flatMap(St => [6, 15, 25].map(v => side(St, St.L - 22, 0, v)));
  check('no invisible wall where a side road just stops (nothing drawn across it): a car goes on and is put back on the road', open.length === 3 && open.every(x => !x.wall && x.put === 1 && x.on), open.map(x => `${x.wall ? 'WALL' : 'free'} ${x.put}`).join(', '));
  const over = T.stubs.filter(St => St.tF < St.L).flatMap(St => [0.9, -0.9].map(a => side(St, St.tF + 8, a, 12)));
  check('no invisible fence beside a side road: over its edge a car goes on and is put back on the road', over.length === 4 && over.every(x => !x.wall && x.put === 1 && x.on), over.map(x => `${x.wall ? 'WALL' : 'free'} ${x.put}`).join(', '));
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/isuna-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows the rails, the bridge and the houses (tools/isuna-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}
G.done();
