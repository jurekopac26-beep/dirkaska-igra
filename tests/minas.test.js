// Minas: a rally stage on a red-gravel country road over the hills of Lavalleja in Uruguay (docs/proge/minas.md): from the south-east down
// into a valley and across the stream on a concrete ford, up among the fenced pastures past a eucalyptus wood onto the ridge under Cerro
// Bolas: 5.6 km against the clock in the real scale (OSM, Copernicus DEM), the ford and the eucalyptus wood in the middle of the stage.
// The time trial on autopilot reaches the line; the medal times: the stock rally car on the autopilot.
//   node tests/minas.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'minas'), T = new C.Track(def);
const lang = fs.readFileSync(path.join(__dirname, '..', 'js', 'lang.js'), 'utf8') + fs.readdirSync(path.join(__dirname, '..', 'js', 'lang')).map(f => fs.readFileSync(path.join(__dirname, '..', 'js', 'lang', f), 'utf8')).join('');  // the track tables of js/lang/ (Lang.tr reads them all)
const frac = (q) => (q.d - T.startS) / T.raceLen;

// 1. the track
check('track: »Minas, Urugvaj« (English »Minas, Uruguay«), its own world (theme minas), an open road against the clock, driving on the right',
  def.name === 'Minas, Urugvaj' && def.en && def.en.name === 'Minas, Uruguay' && def.theme === 'minas' && def.open && def.timeTrial && def.rally &&
  !def.leftHand && !def.test && !def.pending && T.cpS.length >= 3, `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints`);
check('track: 5.3-5.9 km of stage in the real scale, the heights of the hills (~180-330 m)', T.raceLen > 5300 && T.raceLen < 5900 && Math.min(...T.hy) > 170 && Math.max(...T.hy) < 335,
  `race ${T.raceLen.toFixed(0)} m, heights ${Math.min(...T.hy).toFixed(1)}..${Math.max(...T.hy).toFixed(1)} m`);
check('track: gravel (the road surface and the dust)', def.roadSurface === 'makadam' && !!def.dust, `surface ${def.roadSurface}`);
check('track: not in the big championship (a stage is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('minas'));
{
  const ws = (def.widths || []).map(w => w[1]);
  check('road: the country road widened to 8 m, a little wider at the ford', ws.length > 0 && ws.every(w => w >= 3.8 && w <= 4.6), ws.join(' '));
  const ns = def.names.map(q => q.n || q[1]), ds = T.names.map(q => q.d);
  const at = (name) => T.names.find(q => q.n === name);
  check('road: the places on the HUD in their order along the road, each with its English in js/lang, the ford and the eucalyptus wood between a quarter and three quarters of the stage',
    ns.length >= 4 && ds.every((d, k) => !k || d > ds[k - 1]) && ns.every(x => lang.includes(`'${x}':`)) &&
    [at('Prehod čez potok'), at('Evkaliptov gozdiček')].every(q => q && frac(q) >= 0.25 && frac(q) <= 0.75),
    T.names.map(q => `${q.n}@${Math.round(q.d)}`).join(', '));
}

// 2. the time trial on autopilot and the medals (the stock rally car on the autopilot x 1.01)
{
  const M = def.medals, asc = (a) => a && a[0] > 0 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true }), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 900 && !P.finished) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
  Math.random = orig;
  check('time trial: the player alone, reaches the line on autopilot without a rescue', r.timeTrial && r.cars.length === 1 && P.finished && !resc,
    `${P.finishTime ? P.finishTime.toFixed(1) : '-'} s, rescues ${resc}`);
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01',
    asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `gold ${M.cs[0]} s, autopilot ${P.finishTime ? (P.finishTime * 1.01).toFixed(1) : '-'} s`);
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
