// Nürburg, Nemčija: the 20.8 km circuit in the Eifel (docs/proge/nring.md). Its name, a closed circuit, the real length (realKm 20.832), the heights (about 290 m), the 32 named places, the player alone on the autopilot for the whole lap.
//   node tests/nring.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'nring'), T = new C.Track(def);
const range = (a) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } return [lo, hi]; };
let g = 0; for (let i = 0; i < T.N; i++) g = Math.max(g, Math.abs(T.grade[i]));

// 1. the track: its name (a place and its country), the English one, a closed circuit of 1 lap, the length (20.8 km within 3 %, realKm 20.832), not frozen
check('track: "Nürburg, Nemčija" (English "Nürburg, Germany"), a closed circuit of 1 lap, 20.8 km within 3 %, realKm 20.832, not a test track nor one waiting for a choice',
  def.name === 'Nürburg, Nemčija' && def.en.name === 'Nürburg, Germany' && !T.open && def.laps === 1 && Math.abs(T.len / 20832 - 1) < 0.03 && def.realKm === 20.832 && !def.test && !def.pending,
  `${T.len.toFixed(1)} m, ${def.laps} laps`);
// 2. the heights (the real road's own): the range from the lowest to the highest and the steepest grade
{
  const [lo, hi] = range(T.hy);
  check('heights: 250-330 m from the lowest to the highest, the steepest grade under 20 %', hi - lo > 250 && hi - lo < 330 && g < 0.2, `${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %`);
}
// 3. the scenery data
check('scenery: terrain, land cover, the 32 named places', !!def.dem && !!def.lc && (def.names || []).length === 32, '');

// 4. a whole run on the autopilot: the player alone for the whole lap
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 1500 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished);
  check('race: the player finishes the lap, the player never rescued', fin.length === r.cars.length && !resc, `${fin.length}/${r.cars.length} in ${t.toFixed(0)} s, rescues ${resc}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
