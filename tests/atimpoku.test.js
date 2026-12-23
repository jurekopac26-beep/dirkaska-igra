// Atimpoku: an open road by the Volta in Ghana (def.open, the four ways to drive it on one card as Luanda: the race, the time trial,
// the duel in the traffic and the run from the police), down from the Akosombo side through Atimpoku, round the roundabout and over the
// Adomi bridge high above the Volta, then up the east bank: ~4 km in the real scale (OSM, Copernicus DEM), the bridge in the race's second
// half (docs/proge/atimpoku.md). A whole race on autopilot (12 AI + the player): every car reaches the line; a whole duel in the traffic:
// both reach the line, no one on foot knocked down. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/atimpoku.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'atimpoku'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const langDir = path.join(__dirname, '..', 'js', 'lang');   // (js/lang.js and the tracks' own js/lang/<id>.js, tests/lang-proge.test.js)
const lang = fs.readFileSync(path.join(__dirname, '..', 'js', 'lang.js'), 'utf8') + fs.readdirSync(langDir).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(langDir, f), 'utf8')).join('');

// 1. the track
check('track: »Atimpoku, Gana« (English »Atimpoku, Ghana«), its own world (theme atimpoku), an open road with four ways to drive it, 4 checkpoints',
  def.name === 'Atimpoku, Gana' && def.en && def.en.name === 'Atimpoku, Ghana' && def.theme === 'atimpoku' && def.open && !def.leftHand &&
  (def.modes || []).join(',') === 'race,tt,traffic,police' && T.cpS.length === 4 && !def.test && !def.pending,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, modes ${(def.modes || []).join(',')}`);
check('track: 3.8-4.3 km of race in the real scale, above the Volta (the heights from ~20 to ~40 m, the river at 14.6 m)', T.raceLen > 3800 && T.raceLen < 4300 && Math.max(...T.hy) < 50 && Math.min(...T.hy) > 16,
  `race ${T.raceLen.toFixed(0)} m, heights ${Math.min(...T.hy).toFixed(1)}..${Math.max(...T.hy).toFixed(1)} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('atimpoku'));
{
  const ws = (def.widths || []).map(w => w[1]);
  check('road: the main road 9.6-12 m wide', ws.length > 0 && ws.every(w => w >= 4.8 && w <= 6.0), ws.join(' '));
  const ns = def.names.map(q => q.n || q[1]), ds = T.names.map(q => q.d);
  check('road: the places on the HUD in their order along the road, each with its English in js/lang.js or js/lang/<id>.js, the bridge in the race\'s second half',
    ns.length >= 4 && ds.every((d, k) => !k || d > ds[k - 1]) && ns.every(x => lang.includes(`'${x}':`)) &&
    T.names.some(q => q.n === 'Most Adomi' && (q.d - T.startS) / T.raceLen > 0.25 && (q.d - T.startS) / T.raceLen < 0.75),
    T.names.map(q => `${q.n}@${Math.round(q.d)}`).join(', '));
  const ctx = {}; require('vm').runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'data', 'atimpoku.js'), 'utf8'), ctx); const br = ctx.AT_DATA;
  const [b0, b1] = br.bridges[0], h0 = T.hy[T.idx(b0)], hm = Math.min(...T.hy.slice(T.idx(b0), T.idx(b1)));
  check('road: the Adomi bridge (~350 m) in the race\'s second half, its deck well above the river (AT_DATA.water.level)',
    b1 - b0 > 300 && b1 - b0 < 420 && (b0 - T.startS) / T.raceLen > 0.5 && (b1 - T.startS) / T.raceLen < 0.75 && hm > br.water.level + 6,
    `bridge s ${b0.toFixed(0)}..${b1.toFixed(0)}, deck ${h0.toFixed(1)} m (lowest ${hm.toFixed(1)}), river ${br.water.level} m`);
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
  while (t < 600 && r.cars.some(c => !c.finished)) {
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
  while (t < 600 && r.cars.some(c => !c.finished)) {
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
  while (t < 600 && !P.finished) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01',
    asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `gold ${M.cs[0]} s, autopilot ${P.finishTime ? (P.finishTime * 1.01).toFixed(1) : '-'} s`);
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
