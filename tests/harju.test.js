// Harju, Finska: the 2.7 km road in the Finnish forest (docs/proge/harju.md). Its name, an open road, the length, the heights (about 40 m), the 16 named places, a whole run on the autopilot. (Harju gets test: true when Koli is on main; the test stays as it is.)
//   node tests/harju.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'harju'), T = new C.Track(def);
const range = (a) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } return [lo, hi]; };
let g = 0; for (let i = 0; i < T.N; i++) g = Math.max(g, Math.abs(T.grade[i]));

// 1. the track: its name (a place and its country), the English one, an open road of one run, the length (2.4-3.0 km), not frozen
check('track: "Harju, Finska" (English "Harju, Finland"), an open road of one run, 2.4-3.0 km, not a test track nor one waiting for a choice',
  def.name === 'Harju, Finska' && def.en.name === 'Harju, Finland' && T.open && def.laps === 1 && T.len > 2400 && T.len < 3000 && !def.test && !def.pending,
  `${T.len.toFixed(1)} m, ${def.laps} laps`);
// 2. the heights (the real road's own): the range from the lowest to the highest and the steepest grade
{
  const [lo, hi] = range(T.hy);
  check('heights: 20-60 m from the lowest to the highest, the steepest grade under 30 %', hi - lo > 20 && hi - lo < 60 && g < 0.3, `${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %`);
}
// 3. the scenery data
check('scenery: the 16 named places', (def.names || []).length === 16, '');

// 4. a whole run on the autopilot: the player alone to the finish
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true }), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 400 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished);
  check('race: the player reaches the finish, the player never rescued', fin.length === r.cars.length && !resc, `${fin.length}/${r.cars.length} in ${t.toFixed(0)} s, rescues ${resc}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
