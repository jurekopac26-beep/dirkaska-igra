// Ghoufi, Alžirija: a short road of docs/gorske-proge.md (track 17). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, 2.7-2.9 km, the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals)
// and this road's own below.
//   node tests/ghoufi.test.js
'use strict';
const { goreTrack } = require('./lib/gore.js');
const G = goreTrack('ghoufi', { km: [2.7, 2.9] });

// no invisible fence (31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on Killar and Isuna); the
// guard rails drawn still hold a car (def.rock, tools/ghoufi-ovire.mjs)
{
  const { seeded, DT } = require('./lib/sim.js'), path = require('path'), { spawnSync } = require('child_process');
  const { C, T, check } = G, orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, d0, turn) => {   // off the road at 18 m/s for up to 6 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (d0 == null ? T.w - 1.5 : d0), side * (turn == null ? 0.8 : turn), 18); let out = -1e9, wall = 0, past = -1e9, fell = 0, dy = 0;
    for (let k = 0; k < 720 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (P.fall) fell = 1;
      if (!P.offN) { const o = side * P.q.d, p = o - (side > 0 ? P.q.br : P.q.bl); out = Math.max(out, Math.abs(o) - T.w); past = Math.max(past, p); dy = Math.max(dy, Math.abs(P.y - T.hy[P.q.i])); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, fell, dy, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, Math.sign(off) * T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const nm = (x) => `${x.m}${x.side > 0 ? 'R' : 'L'}`;
  // (where no rail is drawn from 30 m before to 90 m after, every 100 m of the race on both sides)
  const railAt = (m, side) => { const o = side > 0 ? T.ogr : T.ogl; for (let x = m - 30; x <= m + 90; x += 2) if (o[T.idx(T.startS + x)] === 0) return true; return false; };
  const free = []; for (let m = 50; m <= T.finishS - T.startS; m += 100) for (const sd of [1, -1]) if (!railAt(m, sd)) free.push(go(m, sd));
  const bad = free.filter(x => x.wall || x.put !== 1 || !x.on || x.dmg || x.fell || x.out < 10 || x.along < -5 || x.dy > 1);
  check('no invisible fence: off the road where nothing is drawn, no wall, no fall; put back on the road, along it, undamaged', free.length > 25 && !bad.length, bad.length ? bad.map(x => `${nm(x)} ${JSON.stringify(x)}`).slice(0, 4).join(', ') : `${free.length} places`);
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [150, 1000, 2450].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1) && [150, 1400, 2450].every(m => stand(m, -9) === 0 && stand(m, -11) >= 1));
  const rails = [[1, T.ogr, T.br], [-1, T.ogl, T.bl]].flatMap(([sd, o, b]) => { const L = []; for (let i = 0; i < T.N; i++) if (o[i] === 0) { const l = L[L.length - 1]; if (l && l.b === i - 1) l.b = i; else L.push({ sd, a: i, b: i, w: b }); } return L; });
  const near = rails.map(l => { let k = -1; for (let i = l.a + 8; i < l.b - 12; i++) if (k < 0 || l.w[i] < l.w[k]) k = i; return go(Math.round(k * T.ds - T.startS) - 6, l.sd, l.w[k] - 3, 0.5); });
  check('what is drawn holds a car: every guard rail', rails.length === 12 && near.every(x => x.wall > 0 && x.past < 1), `${rails.length} rails; ` + near.map(x => `${nm(x)} ${x.past.toFixed(1)} m`).join(', '));
  // the solid things beside the road that the world draws (js/data/ovire.js, tools/trki/ovire.js: the parked vehicles, the concrete blocks, the boulders;
  // 31. 12. 2026): within a car's reach now there is no fence, so with the knocks Realistična (the game's own) a car must not go through them
  {
    C.setTest({ cv: 6 }); T.ovire('2'); const all = [...new Set([].concat(...(T.ovr ? T.ovr.values() : [])))], q = {}, at = (o) => { T.query(o.x, o.z, -1, q); return [q.s - T.startS, q.d]; };
    const into = (o, kmh, phys) => {   // straight at it from the road's side: how deep the car's outline goes over it, the blow
      Math.random = seeded(3); const [, d] = at(o), i = q.i, h = T.hd[i] + Math.sign(d) * 0.9, r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys, seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
      const D = P.m.len / 2 + o.r + 1; P.place(o.x - Math.cos(h) * D, o.z - Math.sin(h) * D, h); P.q = T.query(P.x, P.z, i, P.q); P.y = P.py = T.hy[P.q.i]; P.sPrev = P.q.s; P.vx = Math.cos(h) * kmh / 3.6; P.vz = Math.sin(h) * kmh / 3.6; let hit = 0, deep = 0;
      for (let k = 0; k < 90 && !P.offN; k++) { P.inThr = 0.5; P.inBrk = 0; P.inSteer = 0; r.step(DT); hit = Math.max(hit, P.hitWall || 0); P.hitWall = 0; if (P.offN) break;
        const c = Math.cos(P.h), s = Math.sin(P.h), X = Math.abs((o.x - P.x) * c + (o.z - P.z) * s) - P.m.len / 2, Z = Math.abs((o.z - P.z) * c - (o.x - P.x) * s) - P.m.wid / 2; deep = Math.max(deep, o.r - (X > 0 && Z > 0 ? Math.hypot(X, Z) : Math.max(X, Z))); }
      Math.random = orig; return { hit, deep }; };
    // [metres after the start line, metres from the road's middle, the least radius]: every vehicle, a block of every group, a boulder
    const want = [[-56, 13.9, 0.9], [72, 12.5, 0.9], [140, 12.5, 0.9], [150, 12.8, 0.9], [160, 13.7, 0.9], [495, 12.5, 0.9], [2802.7, -12.5, 0.9], [2842.8, 12.5, 0.9], [2852.7, 12.5, 0.9], [2862.7, 12.5, 0.9], [2926.8, 12.5, 0.9],
      [-60, 9.5, 0.3], [-60, -9.7, 0.3], [-57.8, 9.5, 0.3], [-57.8, -9.8, 0.3], [134.3, -9.4, 0.3], [136.5, -9.4, 0.3], [2902.7, 9.5, 0.3], [2902.7, -9.5, 0.3], [2904.9, 9.5, 0.3], [2904.9, -9.5, 0.3], [2438, -11.2, 0.3], [1249, 13, 0.3]];
    const got = want.map(([m, d, r0]) => all.find(o => { const [s, e] = at(o); return Math.abs(s - m) < 1.3 && Math.abs(e - d) < 0.4 && o.r >= r0; })), miss = want.filter((w, k) => !got[k]);
    check('the vehicles, the blocks and the boulders drawn within reach are solid (js/data/ovire.js)', !miss.length, miss.length ? 'missing: ' + miss.map(w => w.slice(0, 2).join('/')).join(', ') : `${all.length} circles`);
    const runs = got.filter(Boolean).flatMap((o, k) => [[60, 'cs'], [140, 'nova']].map(([v, f]) => ({ w: want[k], v, f, ...into(o, v, f) }))), thru = runs.filter(x => !(x.hit > 1) || x.deep > 0.8);
    check('a car into them is stopped, not let through (60 and 140 km/h)', runs.length > 40 && !thru.length, thru.length ? JSON.stringify(thru.slice(0, 3)) : `the deepest ${Math.max(...runs.map(x => x.deep)).toFixed(2)} m into the car (its crushed metal)`);
    C.setTest(null);
  }
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/ghoufi-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows the guard rails (tools/ghoufi-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}
G.done();
