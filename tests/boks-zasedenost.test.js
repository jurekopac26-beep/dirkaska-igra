// A crew's box shared by two or more AI cars (Core only, no browser; docs/boks-zasedenost.md): a field over 13 has more AI cars than the
// 12 crews, so AI car 13 shares the box of the first. Whatever brought them in (fuel, the strategy, tyres, damage), two of them never stand
// in one box: the second waits a car's length behind until the first has pulled out, then drives up to the box and is served. Measured on
// tracks the game races on: no two standing cars of the same box with their bodies in each other, every car that waited is served, right at its box,
// none is rescued in the lane; and a field of 13 (a box each) never waits.
//   node tests/boks-zasedenost.test.js
// @run 60 s
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// a race of numAI rivals (the player on the autopilot at the back) from the start to tEnd seconds, on until everyone who waited is served
// (30 s more at most). shared: the pairs seen in the lane at once with the same box; over: those standing in each other, how long
function race(tid, numAI, opts, tEnd) {
  const T = new C.Track(C.TRACKS.find(d => d.id === tid)), orig = Math.random; Math.random = seeded(7);
  try {
    const r = new C.Race(T, Object.assign({ numAI, numSet: true, playerGrid: numAI + 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 5, difficulty: 1, damage: 2,
      tyres: true, compounds: true, faults: true, flags: true, chars: true, slip: true, radio: true, launch: true }, opts));
    let resc = 0; const R0 = r.rescue.bind(r); r.rescue = (c) => { if (c.inPit) resc++; return R0(c); };
    const at = (c) => T.boxX(c.q.s, r._boxD(c)), over = new Map(), shared = new Set(), waits = new Map(), off = [], was = new Map();
    r.start(); const P = r.player; let t = 0, k = 0;
    while (t < tEnd || (t < tEnd + 30 && waits.size)) {
      Math.random = seeded(5000 + (++k)); if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
      C.aiControl(P, r, DT); r.step(DT); t += DT;
      const inn = r.cars.filter(c => !c.isPlayer && c.inPit && c.pitState && r._boxD(c) != null);
      for (const c of inn) {   // (served: where it stands as its crew starts)
        if (c.pitState === 'repair' && was.get(c) !== 'repair' && waits.has(c)) { waits.delete(c); if (Math.abs(at(c)) > 1.2) off.push(`${c.grid} ${at(c).toFixed(1)} m`); }
        was.set(c, c.pitState);
      }
      for (let i = 0; i < inn.length; i++) for (let j = 0; j < i; j++) {
        const a = inn[i], b = inn[j]; if (r._boxD(a) !== r._boxD(b)) continue;
        const key = Math.min(a.grid, b.grid) + '+' + Math.max(a.grid, b.grid), xa = at(a), xb = at(b);
        if (Math.abs(xa) > 12 || Math.abs(xb) > 12) continue;
        shared.add(key); if (t < tEnd) for (const [c, o] of [[a, b], [b, a]]) if (c.pitState === 'stop' && c.speed < 0.5 && (o.pitState === 'repair' || o.pitDone)) waits.set(c, 1);
        if (a.speed < 1 && b.speed < 1 && Math.hypot(a.x - b.x, a.z - b.z) < (a.m.len + b.m.len) / 2 - 0.4) over.set(key, (over.get(key) || 0) + DT);
      }
    }
    return { t, shared: shared.size, over: [...over].filter(e => e[1] > 0.1).map(e => `${e[0]} ${e[1].toFixed(1)} s`), left: [...waits.keys()].map(c => c.grid), off, resc, stops: r.pst.log.length };
  } finally { Math.random = orig; }
}

for (const [tid, numAI, opts, tEnd, what] of [
  ['rbring', 21, { laps: 6, fuel: true }, 245, 'fuel'],
  ['montreal', 21, { laps: 4, strat: true }, 245, 'the strategy'],
  ['silkeborg', 40, { laps: 6, strat: true }, 125, 'the strategy, four to a box'],
]) {
  const r = race(tid, numAI, opts, tEnd), id = `${tid}, ${numAI} rivals (${what})`;
  check(`${id}: cars of one box do meet in the lane (the case is there)`, r.shared >= 2, `${r.shared} pairs, ${r.stops} stops`);
  check(`${id}: no two stand in one box`, !r.over.length, r.over.join(', '));
  check(`${id}: every car that waited is served, right at its box`, !r.left.length && !r.off.length, [r.left.join(','), r.off.join(', ')].filter(Boolean).join(' | '));
  check(`${id}: none rescued in the lane`, !r.resc, r.resc ? String(r.resc) : '');
}
{   // a field of 13: 12 rivals, a box each, as ever
  const T = new C.Track(C.TRACKS.find(d => d.id === 'rbring')), r = new C.Race(T, { numAI: 12, playerGrid: 13, playerModel: C.MODELS[4], seed: 5, laps: 3, tyres: true });
  const ai = r.cars.filter(c => !c.isPlayer), bx = ai.map(c => r._boxD(c));
  check('a field of 13: a box each, nobody waits', new Set(bx).size === 12 && ai.every((c, i) => r._boxWait(c, bx[i]) === 0));
}
console.log(bad ? `\n${bad} of ${n} FAILED` : `\nALL ${n} OK`);
process.exit(bad ? 1 : 0);
