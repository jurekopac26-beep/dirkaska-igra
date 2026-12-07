// Štajerska, Avstrija: the circuit in the Styrian hills (4.3 km, 2 laps; docs/proge/rbring.md). Its name, a closed circuit, the real length (realKm 4.318), the heights (about 60 m), the pits and stands, a whole AI race.
//   node tests/rbring.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'rbring'), T = new C.Track(def);
const range = (a) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } return [lo, hi]; };
let g = 0; for (let i = 0; i < T.N; i++) g = Math.max(g, Math.abs(T.grade[i]));

// 1. the track: its name (a place and its country), the English one, a closed circuit of 2 laps, the length (4.32 km within 3 %, realKm 4.318), not frozen
check('track: "Štajerska, Avstrija" (English "Styria, Austria"), a closed circuit of 2 laps, 4.32 km within 3 %, realKm 4.318, not a test track nor one waiting for a choice',
  def.name === 'Štajerska, Avstrija' && def.en.name === 'Styria, Austria' && !T.open && def.laps === 2 && Math.abs(T.len / 4318 - 1) < 0.03 && def.realKm === 4.318 && !def.test && !def.pending,
  `${T.len.toFixed(1)} m, ${def.laps} laps`);
// 2. the heights (the real road's own): the range from the lowest to the highest and the steepest grade
{
  const [lo, hi] = range(T.hy);
  check('heights: 40-90 m from the lowest to the highest, the steepest grade under 16 %', hi - lo > 40 && hi - lo < 90 && g < 0.16, `${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %`);
}
// 3. the scenery data
check('scenery: terrain, land cover, the pits, 7 stands, 10 apexes (def.turns)', !!def.dem && !!def.lc && !!def.pit && (def.stands || []).length === 7 && def.turns.length === 10, '');

// 4. a whole run on the autopilot: 9 cars on the autopilot, one lap
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 8, playerGrid: 8, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 420 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished);
  check('race: all 9 cars finish, the player never rescued', fin.length === r.cars.length && !resc, `${fin.length}/${r.cars.length} in ${t.toFixed(0)} s, rescues ${resc}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
