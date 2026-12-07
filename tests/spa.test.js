// Spa, Belgija: the circuit in the Ardennes (7.0 km, 2 laps; docs/proge/spa.md). Its name, a closed circuit, the real length (realKm 7.004), the heights (about 100 m), the pits, the 14 named places, a whole AI race.
//   node tests/spa.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'spa'), T = new C.Track(def);
const range = (a) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } return [lo, hi]; };
let g = 0; for (let i = 0; i < T.N; i++) g = Math.max(g, Math.abs(T.grade[i]));

// 1. the track: its name (a place and its country), the English one, a closed circuit of 2 laps, the length (7.0 km within 3 %, realKm 7.004), not frozen
check('track: "Spa, Belgija" (English "Spa, Belgium"), a closed circuit of 2 laps, 7.0 km within 3 %, realKm 7.004, not a test track nor one waiting for a choice',
  def.name === 'Spa, Belgija' && def.en.name === 'Spa, Belgium' && !T.open && def.laps === 2 && Math.abs(T.len / 7004 - 1) < 0.03 && def.realKm === 7.004 && !def.test && !def.pending,
  `${T.len.toFixed(1)} m, ${def.laps} laps`);
// 2. the heights (the real road's own): the range from the lowest to the highest and the steepest grade
{
  const [lo, hi] = range(T.hy);
  check('heights: 80-125 m from the lowest to the highest, the steepest grade under 18 %', hi - lo > 80 && hi - lo < 125 && g < 0.18, `${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %`);
}
// 3. the scenery data
check('scenery: terrain, land cover, the pits, the 14 named places, 19 apexes', !!def.dem && !!def.lc && !!def.pit && (def.names || []).length === 14 && def.turns.length === 19, '');

// 4. a whole run on the autopilot: 9 cars on the autopilot, one lap
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 8, playerGrid: 8, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 600 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished);
  check('race: all 9 cars finish, the player never rescued', fin.length === r.cars.length && !resc, `${fin.length}/${r.cars.length} in ${t.toFixed(0)} s, rescues ${resc}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
