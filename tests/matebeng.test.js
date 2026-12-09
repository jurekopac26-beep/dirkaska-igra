// Matebeng: the stony gravel road over the Matebeng Pass in the Maloti Mountains of eastern Lesotho (def.open, four ways to drive it on one
// card: the race, the time trial, the duel in the traffic and the run from the police), from the hamlet Khoiting Likotase over the ford of the Matebeng, up the western hairpins to the saddle
// Lekhalo la Matebeng and down the eastern hairpins along the drop: 8.3 km in the real scale (OSM, Copernicus DEM; docs/proge/matebeng.md).
// Gravel, driven on the left, no fall over the edge (Killar's alone): the walls keep every car on the road. A whole race on autopilot
// (12 AI + the player): every car reaches the line; a whole duel in the traffic. The medal times: the stock rally car on the autopilot.
//   node tests/matebeng.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'matebeng'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const lang = fs.readFileSync(path.join(__dirname, '..', 'js', 'lang.js'), 'utf8');

// 1. the track
check('track: »Matebeng, Lesoto« (English »Matebeng, Lesotho«), its own world (theme matebeng), an open road on the left with four ways to drive it, 4 checkpoints',
  def.name === 'Matebeng, Lesoto' && def.en && def.en.name === 'Matebeng, Lesotho' && def.theme === 'matebeng' && def.open && def.leftHand &&
  (def.modes || []).join(',') === 'race,tt,traffic,police' && T.cpS.length === 4 && !def.test && !def.pending,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, modes ${(def.modes || []).join(',')}`);
check('track: 8.1-8.5 km of race in the real scale, high in the Maloti (the heights ~2380-2980 m), gravel with gravity on the slopes',
  T.raceLen > 8100 && T.raceLen < 8500 && Math.max(...T.hy) < 2980 && Math.min(...T.hy) > 2380 && def.roadSurface === 'makadam' && def.gradeForce,
  `race ${T.raceLen.toFixed(0)} m, heights ${Math.min(...T.hy).toFixed(1)}..${Math.max(...T.hy).toFixed(1)} m`);
check('track: no fall over the edge (def.unfenced and def.drops belong to Killar alone), not in the big championship',
  !def.unfenced && !def.drops && !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('matebeng'));
{
  const ws = (def.widths || []).map(w => w[1]);
  check('road: the single track widened to 9 m, to 10-11 m in the tight hairpins', ws.length > 0 && ws.every(w => w >= 4.5 && w <= 5.5) && ws.filter(w => w > 4.5).length >= 20, ws.length + ' keys');
  const ns = def.names.map(q => q.n || q[1]), ds = T.names.map(q => q.d);
  check('road: the places on the HUD in their order along the road, each with its English in js/lang.js, the saddle between a quarter and three quarters of the race',
    ns.length >= 4 && ds.every((d, k) => !k || d > ds[k - 1]) && ns.every(x => lang.includes(`'${x}':`)) &&
    T.names.some(q => q.n === 'Lekhalo la Matebeng' && (q.d - T.startS) / T.raceLen > 0.25 && (q.d - T.startS) / T.raceLen < 0.75),
    T.names.map(q => `${q.n}@${Math.round(q.d)}`).join(', '));
  let up = 0, dn = 0; for (let i = 0; i < T.grade.length; i++) { up = Math.max(up, T.grade[i]); dn = Math.min(dn, T.grade[i]); }
  check('road: up and down the hairpins, no grade over ~15.5 % (the real road climbs 14-15 % above the hamlet, docs/proge/matebeng.md)', up > 0.08 && dn < -0.08 && up < 0.155 && dn > -0.155, `up ${(up * 100).toFixed(1)} %, down ${(-dn * 100).toFixed(1)} %`);
}

// 2. the ways to drive it
{
  const orig = Math.random; Math.random = seeded(3);
  const tt = new C.Race(T, opts({ tt: true })), race = new C.Race(T, opts({})), pol = new C.Race(T, opts({ numAI: 0, playerGrid: 1, police: true, damage: 2 }));
  tt.start(); race.start(); pol.start();
  check('mode: the time trial (the player alone on the line), the race (13 cars on the grid), the run from the police (the police and the traffic on the road)',
    tt.timeTrial && tt.cars.length === 1 && Math.abs(tt.player.dist) < 0.5 && !race.timeTrial && race.cars.length === 13 && !!pol.pol && !!pol.tf);
  Math.random = orig;
}

// 3. a whole race on autopilot: every car reaches the line
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({})), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 900 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
  }
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishPos - b.finishPos);
  check('race: all 13 cars reach the line', fin.length === 13,
    `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
}

// 4. a whole duel in the traffic on autopilot
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), P = r.player; r.start();
  let t = 0, k = 0;
  while (t < 900 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(7000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
  }
  Math.random = orig;
  const hits = r.cars.reduce((a, c) => a + (c.hitPeople || 0), 0);
  check('duel: both reach the line through the traffic, no one on foot knocked down', r.cars.every(c => c.finished) && !hits,
    `${r.cars.filter(c => c.finished).length}/2 in ${t.toFixed(0)} s, people hit ${hits}, ${r.tf.veh.length} vehicles`);
}

// 5. the medals: the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => a && a[0] > 0 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player; r.start();
  let t = 0, k = 0;
  while (t < 900 && !P.finished) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower, no winter set (as the other gravel tracks); gold = the stock rally car on the autopilot x 1.01',
    !M.winter && asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `gold ${M.cs[0]} s, autopilot ${P.finishTime ? (P.finishTime * 1.01).toFixed(1) : '-'} s`);
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
