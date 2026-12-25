// Encarnación, Paraguay: a red-earth gravel stage against the clock in San Antonio Ypecurú, north of Encarnación in Itapúa (def.timeTrial,
// docs/proge/encarnacion.md): up the ridge between two stream valleys, a square right at the top, down past the pasture gate to the hairpin
// left and north past the farm to Cuatro Potrero, 5.9 km in the real scale (OSM, Copernicus DEM GLO-30). Its own world (js/world-encarnacion.js),
// the places on the HUD in their order, the pasture gate in the middle of the stage, a whole run on autopilot and the medal times.
//   node tests/encarnacion.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'encarnacion'), T = new C.Track(def);
const lang = fs.readFileSync(path.join(__dirname, '..', 'js', 'lang.js'), 'utf8') + fs.readdirSync(path.join(__dirname, '..', 'js', 'lang')).map(f => fs.readFileSync(path.join(__dirname, '..', 'js', 'lang', f), 'utf8')).join('');  // the track tables of js/lang/ (Lang.tr reads them all)
const world = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-encarnacion.js'), 'utf8');

// 1. the track
check('track: »Encarnación, Paragvaj« (English »Encarnación, Paraguay«), its own world (theme encarnacion), a time trial on gravel, 4 checkpoints',
  def.name === 'Encarnación, Paragvaj' && def.en && def.en.name === 'Encarnación, Paraguay' && def.theme === 'encarnacion' && def.timeTrial &&
  def.roadSurface === 'makadam' && !def.leftHand && T.cpS.length === 4 && !def.test && !def.pending,
  `stage ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.roadSurface}`);
check('track: 5.6-6.1 km of stage in the real scale, the heights of the ridge ~90-160 m', T.raceLen > 5600 && T.raceLen < 6100 && Math.min(...T.hy) > 85 && Math.max(...T.hy) < 165,
  `stage ${T.raceLen.toFixed(0)} m, heights ${Math.min(...T.hy).toFixed(1)}..${Math.max(...T.hy).toFixed(1)} m`);
check('track: in no championship (a single stage)', C.CHAMPS.every(s => !s.tracks.includes('encarnacion')));
check('world: its own builder (World.ext.encarnacion), not another track\'s', /World\.ext\.encarnacion\s*=/.test(world) && !/World\.ext\.(isalo|sani|moki)\b/.test(world));
{
  const ws = (def.widths || []).map(w => w[1]);
  check('road: the gravel road 9.0-9.2 m wide (at least 9 m everywhere, the road north of the hairpin a little wider)', ws.length > 0 && def.halfWidth >= 4.5 && ws.every(w => w >= 4.5 && w <= 4.6), ws.join(' '));
  const ns = def.names.map(q => q.n), ds = T.names.map(q => q.d), own = ['Ypecurú', 'Cuatro Potrero'];
  const mid = (n) => T.names.some(q => q.n === n && q.d / T.raceLen > 0.25 && q.d / T.raceLen < 0.75);
  check('road: the places on the HUD in their order along the road, each with its English in js/lang (the place names as they are), the pasture gate between a quarter and three quarters of the stage, the farm after it',
    ns.length >= 6 && ds.every((d, k) => !k || d > ds[k - 1]) && ns.every(x => own.includes(x) || lang.includes(`'${x}':`)) && mid('Pašniška vrata') && ns.indexOf('Kmetija') > ns.indexOf('Pašniška vrata'),
    T.names.map(q => `${q.n}@${Math.round(q.d)}`).join(', '));
  const sharp = T.corners.filter(c => c.minR < 16 && c.angle > 1.2).map(c => Math.round(c.s0));
  check('road: the square right at the top of the ridge and the hairpin left (both under 16 m radius), many bends, no long straights',
    sharp.some(s => Math.abs(s - 3050) < 60) && sharp.some(s => Math.abs(s - 4340) < 60) && T.corners.length >= 14,
    `sharp at ${sharp.join(', ')}, ${T.corners.length} bends`);
}

// 2. a whole run against the clock on autopilot, and the medals: the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => a && a[0] > 0 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true }), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 600 && !P.finished) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
  Math.random = orig;
  check('run: the player alone on the line, reaches Cuatro Potrero on autopilot without a rescue', r.timeTrial && r.cars.length === 1 && P.finished && !resc,
    `${P.finishTime ? P.finishTime.toFixed(1) : '-'} s, rescues ${resc}`);
  check('medals: gold < silver < bronze, dry, wet and in winter, the rain slower; gold = the stock rally car on the autopilot x 1.01',
    asc(M.cs) && asc(M.wet.cs) && asc(M.winter.cs) && asc(M.winter.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `gold ${M.cs[0]} s, autopilot ${P.finishTime ? (P.finishTime * 1.01).toFixed(1) : '-'} s`);
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
