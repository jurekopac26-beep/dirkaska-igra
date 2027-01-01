// Dnevnik udrtin za garažo (točka 16 A, #1766; pregled #1932): the dents a race leaves on the career's car (Core.wreckOf at the finish,
// Core.careerWear at the next start, the garage's Render.garageWreck). A car stands ~100 knocks (Core.HITS), each ~1 % of damage, so the
// log gathers them: the knocks near a kept dent deepen it, at most 16 dents are kept, and their strengths add up to the damage done.
//  - 60 knocks (the review's case: 0.66 of damage, the first 16 alone 0.15): at most 16 dents, their sum the damage
//  - 60 knocks at 60 places all round the car: the same; the dents stay on the car's outline
//  - past a wreck: never more than the damage itself
//  - an older save (16 dents to 0.01, some of them 0) reads as it did: the same old dents on the car; what is saved again adds up to it
//  - a save and its reading back: the same sum, the dents drawn at most 0.6 deep
//  - the log is no part of the race: a race read (wreckOf) at every step goes exactly as one never read
//   node tests/dnevnik-udrtin.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
const H = require('./lib/handling.js')(C);
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const sum = (w) => w && w.d ? w.d.reduce((a, e) => a + e[2], 0) : 0, f3 = (x) => (+x || 0).toFixed(3);
const mk = () => H.mkCar('tornado', { v: 0 });
const N = 16, TOL = 0.0005 * N + 1e-9;   // (each dent saved to 0.001)

// 60 knocks of 1.1 %: on the nose, along the left side, on the right rear corner (a race's: a few places, many times)
{
  const c = mk(), hl = c.m.len / 2, hw = c.m.wid / 2, k = 1 / (c.m.dmgK || 1);
  const at = [[hl, 0], [hl, 0.3 * hw], [hl, -0.4 * hw], [0.2 * hl, -hw], [-0.3 * hl, -hw], [-hl, 0.8 * hw]];
  for (let i = 0; i < 60; i++) { const p = at[i % at.length]; C.applyDamage(c, 0.011 * k, p[0] + ((i * 7) % 5 - 2) * 0.03, p[1] + ((i * 3) % 4 - 1.5) * 0.02); }
  const w = C.wreckOf(c);
  check('60 knocks: the damage 0.66, at most 16 dents kept, their sum the damage', Math.abs(c.dmg - 0.66) < 1e-9 && w && w.d.length >= 3 && w.d.length <= N && Math.abs(sum(w) - c.dmg) <= TOL,
    `damage ${f3(c.dmg)}, ${w ? w.d.length : 0} dents, sum ${f3(sum(w))}`);
  check('60 knocks: saved as [lx, lz, amt], the place to 0.01, the strength to 0.001', w.d.every(e => e.length === 3 && e.every(Number.isFinite) && Math.abs(e[0] * 100 - Math.round(e[0] * 100)) < 1e-6 && Math.abs(e[2] * 1000 - Math.round(e[2] * 1000)) < 1e-6 && e[2] > 0),
    JSON.stringify(w.d.slice(0, 3)));
  check('60 knocks: the nose\'s, the left side\'s and the rear corner\'s dents each where the knocks were', [[hl, 0], [0, -hw], [-hl, 0.8 * hw]].every(p => w.d.some(e => Math.hypot((e[0] - p[0]) / hl, (e[1] - p[1]) / hw) < 0.45 && e[2] > 0.05)),
    w.d.map(e => `${e[0]},${e[1]}:${e[2]}`).join(' '));
}

// 60 knocks at 60 places round the car's outline
{
  const c = mk(), hl = c.m.len / 2, hw = c.m.wid / 2, k = 1 / (c.m.dmgK || 1), R = seeded(7);
  for (let i = 0; i < 60; i++) { const a = R() * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), m = Math.max(Math.abs(x), Math.abs(z)); C.applyDamage(c, (0.004 + R() * 0.012) * k, x / m * hl, z / m * hw); }
  const w = C.wreckOf(c);
  check('60 knocks at 60 places: at most 16 dents, their sum the damage', w && w.d.length <= N && w.d.length >= 8 && Math.abs(sum(w) - c.dmg) <= TOL, `damage ${f3(c.dmg)}, ${w.d.length} dents, sum ${f3(sum(w))}`);
  check('60 knocks at 60 places: every dent within the car', w.d.every(e => Math.abs(e[0]) <= hl + 0.005 && Math.abs(e[1]) <= hw + 0.005), '');
}

// past a wreck
{
  const c = mk(), hl = c.m.len / 2, k = 1 / (c.m.dmgK || 1);
  for (let i = 0; i < 130; i++) C.applyDamage(c, 0.011 * k, i % 2 ? hl : -hl, 0);
  const w = C.wreckOf(c);
  check('a wreck (130 knocks): the dents\' sum the damage, 1, not more', c.dmg === 1 && Math.abs(sum(w) - 1) <= TOL, `damage ${f3(c.dmg)}, sum ${f3(sum(w))}`);
}

// an older save: 16 dents to 0.01 (a small knock's saved as 0 or 0.01)
{
  const c = mk(), hl = c.m.len / 2, hw = c.m.wid / 2;
  const old = { d: Array.from({ length: 16 }, (_, i) => [+(hl * (1 - i / 8)).toFixed(2), i % 2 ? hw : -hw, [0.01, 0, 0.02, 0.01][i % 4]]), lo: [1, 0, 0, 0], wo: [0, 0, 0, 0], lost: [], rf: 0 };
  C.careerWear(c, { clean: 1, body: 0.85, engine: 1 }, old);
  const w = C.wreckOf(c), s0 = old.d.reduce((a, e) => a + e[2], 0);
  check('an older save: its 16 dents on the car as before (old, where and as deep as saved), the lamp out', c.dents.length === 16 && c.dents.every((d, i) => d.old && d.lx === old.d[i][0] && d.lz === old.d[i][1] && d.amt === old.d[i][2]) && c.lightOut[0] === 1,
    `${c.dents.length} dents`);
  check('an older save: saved again, the dents add up to what it had', w && w.d.length <= N && Math.abs(sum(w) - s0) <= TOL && w.lo[0] === 1, `${f3(s0)} saved, ${f3(sum(w))} again`);
  const j = mk(); C.careerWear(j, { clean: 1, body: 0.85, engine: 1 }, { d: [['x', null, 'y'], [1, 0, 5], [0, 0, -1], 7, [NaN, 1, 0.1]] });
  const wj = C.wreckOf(j);
  check('a broken save: no NaN, a dent drawn at most 0.6 deep', j.dents.every(d => [d.lx, d.lz, d.amt].every(Number.isFinite) && d.amt >= 0 && d.amt <= 0.6) && (!wj || wj.d.every(e => e.every(Number.isFinite))), JSON.stringify(wj && wj.d));
}

// saved, read back at the next race's start, saved again
{
  const a = mk(), hl = a.m.len / 2, hw = a.m.wid / 2, k = 1 / (a.m.dmgK || 1), R = seeded(3);
  for (let i = 0; i < 80; i++) C.applyDamage(a, 0.008 * k, i < 70 ? hl : (R() - 0.5) * a.m.len, i < 70 ? (R() - 0.5) * 0.2 : hw);
  const w1 = C.wreckOf(a), b = mk(); C.careerWear(b, { clean: 1, body: 1 - a.dmg, engine: 1 }, JSON.parse(JSON.stringify(w1)));
  const w2 = C.wreckOf(b), deep = Math.max(...w1.d.map(e => e[2]));
  check('saved and read back: the same sum; a deep dent (70 knocks on the nose) kept whole, drawn at most 0.6', Math.abs(sum(w2) - sum(w1)) <= TOL && Math.abs(sum(w1) - a.dmg) <= TOL && deep > 0.5 && b.dents.every(d => d.old && d.amt <= 0.6),
    `damage ${f3(a.dmg)}, sum ${f3(sum(w1))} then ${f3(sum(w2))}, the deepest ${f3(deep)}`);
}

// the log and the race: a field's first 25 s (the start's knocks), read at every step or never
{
  const def = C.TRACKS.find(d => d.id === 'bathurst') || C.TRACKS.find(d => !d.test);
  const run = (read) => {
    Math.random = seeded(5);
    const r = new C.Race(new C.Track(def), { numAI: 12, playerGrid: 7, laps: 1, playerModel: C.MODELS.find(m => m.id === 'tornado'), assist: 2, seed: 21, difficulty: 2, damage: 2 });
    r.start(); r.player.auto = true; let dents = 0;
    for (let i = 0; i < 25 * 120; i++) { r.step(1 / 120); if (read) for (const c of r.cars) { const w = C.wreckOf(c); if (w) dents = Math.max(dents, w.d.length); } }
    return { key: JSON.stringify(r.cars.map(c => [c.x, c.z, c.h, c.vx, c.vz, c.dmg, c.dz])), dmg: r.cars.reduce((a, c) => a + c.dmg, 0), dents, logged: r.cars.every(c => { const w = C.wreckOf(c); return !w || Math.abs(sum(w) - c.dmg) <= TOL + 1e-6 || sum(w) <= c.dmg; }) };
  };
  const A = run(false), B = run(true);
  check('the race is the same read or not (13 cars, 25 s): places, speeds, damage to the last bit', A.key === B.key, `damage of the field ${f3(A.dmg)}, most dents on a car ${B.dents}`);
  check('the race: no car\'s dents add up to more than its damage', A.logged && B.logged, '');
}

console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks`);
process.exit(bad ? 1 : 0);
