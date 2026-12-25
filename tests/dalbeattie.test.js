// Dalbeattie: a rally stage on the gravel forest roads of Dalbeattie Forest in Galloway, south Scotland (docs/proge/dalbeattie.md): a time
// trial (def.timeTrial, no rivals) of 3.78 km in the real scale (OSM, Copernicus DEM), among the Sitka spruce, through a hairpin, past
// Plantain Loch and the wooden totem by the burn, up into the old granite quarry and round the lower one to the finish. Its own world
// (js/world-dalbeattie.js) from its own data (js/data/dalbeattie.js, tools/dalbeattie/build.py). The stock rally car on the autopilot
// reaches the line without a rescue, dry and in the rain; the medal times are its time x 1.01 / 1.06 / 1.14.
//   node tests/dalbeattie.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore(), ROOT = path.join(__dirname, '..');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'dalbeattie'), T = new C.Track(def);
const lang = fs.readFileSync(path.join(ROOT, 'js', 'lang.js'), 'utf8') + fs.readdirSync(path.join(ROOT, 'js', 'lang')).map(f => fs.readFileSync(path.join(ROOT, 'js', 'lang', f), 'utf8')).join('');  // the track tables of js/lang/ (Lang.tr reads them all)

// 1. the track
check('track: »Dalbeattie, Škotska« (English »Dalbeattie, Scotland«), its own world (theme dalbeattie), a rally time trial on gravel, 4 checkpoints',
  def.name === 'Dalbeattie, Škotska' && def.en && def.en.name === 'Dalbeattie, Scotland' && def.theme === 'dalbeattie' && def.timeTrial && def.rally &&
  def.roadSurface === 'makadam' && T.cpS.length === 4 && !def.test && !def.pending, `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints`);
check('track: 3.5-4.0 km of race in the real scale, the low hills above the town (the heights ~20-55 m)',
  T.raceLen > 3500 && T.raceLen < 4000 && Math.min(...T.hy) > 15 && Math.max(...T.hy) < 60 && def.realKm > 3.5 && def.realKm < 4.0,
  `race ${T.raceLen.toFixed(0)} m, heights ${Math.min(...T.hy).toFixed(1)}..${Math.max(...T.hy).toFixed(1)} m`);
check('track: not in the big championship (a forest stage is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('dalbeattie'));
{
  const ws = (def.widths || []).map(w => w[1]);
  check('road: a forest road, 9.0-9.2 m wide (race width, at least 9 m everywhere; the real ones ~3.5-5 m)', ws.length > 0 && def.halfWidth >= 4.5 && ws.every(w => w >= 4.5 && w <= 4.6), ws.join(' '));
  const ns = def.names.map(q => q.n), ds = T.names.map(q => q.d), mid = (nm) => { const q = T.names.find(x => x.n === nm); return q && q.d / T.raceLen; };
  check('road: the places on the HUD in their order, each with its English in js/lang (Plantain Loch as it is), the loch, the totem and the quarry between a quarter and three quarters of the race',
    ns.length >= 6 && ds.every((d, k) => !k || d > ds[k - 1]) && ns.every(x => x === 'Plantain Loch' || lang.includes(`'${x}':`)) &&
    ['Plantain Loch', 'Lesen totem'].every(x => mid(x) > 0.25 && mid(x) < 0.75) && mid('Granitni kamnolom') > 0.25 && mid('Granitni kamnolom') < 0.9,
    T.names.map(q => `${q.n}@${Math.round(q.d)}`).join(', '));
  check('names: only places and plain descriptions (no event, organiser or artwork)',
    !/rally|rali|stane|heart|pole|2003/i.test(ns.join(' ') + ' ' + def.desc + ' ' + def.en.desc), ns.join(', '));
}

// 2. the world's data and builder
{
  const src = fs.readFileSync(path.join(ROOT, 'js', 'data', 'dalbeattie.js'), 'utf8'), w = fs.readFileSync(path.join(ROOT, 'js', 'world-dalbeattie.js'), 'utf8');
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  check('world: its own builder (World.ext.dalbeattie) and data (DB_DATA: heights, land cover, canopy, lochs, burns, quarries, paths, totem, bridges), both in index.html',
    /World\.ext\.dalbeattie\s*=/.test(w) && ['dem', 'lc', 'canopy', 'lakes', 'streams', 'quarries', 'paths', 'totem', 'bridges'].every(k => new RegExp('"' + k + '"\\s*:').test(src)) &&
    idx.includes('js/data/dalbeattie.js') && idx.includes('js/world-dalbeattie.js') && idx.includes('js/tracks/dalbeattie.js'));
  // the timber bridge: the car is stopped at its railings (def.narrow: 1.5 m past the road's edge, World draws them on that line), wider away from it
  const [s0, s1] = JSON.parse(/"bridges":(\[\[.*?\]\])/.exec(src)[1])[0], past = [], ds = T.len / T.N;
  for (let s = s0 - 3; s <= s1 + 3; s += ds) { const i = T.idx(s); past.push(T.bl[i] - T.wAt(i), T.br[i] - T.wAt(i)); }
  const lo = Math.min(...past), hi = Math.max(...past), off = T.idx(s0 - 40);
  check('bridge: the barriers close in to the railings (1.3-1.7 m past the road on both sides), the railings lie along the road (not across it)',
    lo > 1.3 && hi < 1.7 && Math.max(T.bl[off], T.br[off]) - T.wAt(off) > 2.5 && /barAt\(i, side\) \+ 0\.1/.test(w) && !/2\.05, [\d.]+, [\d.]+, T\.hd\[i\] \+ Math\.PI/.test(w),
    `${lo.toFixed(2)}-${hi.toFixed(2)} m`);
}

// 3. the stock rally car on the autopilot, dry and in the rain: no rescue; the medals its time x 1.01
{
  const run = (rain) => { const orig = Math.random; Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true, rain }), P = r.player; r.start();
    let t = 0, k = 0, resc = 0;
    while (t < 600 && !P.finished) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    Math.random = orig; return { t: P.finished ? P.finishTime : null, resc, tt: r.timeTrial, cars: r.cars.length }; };
  const d = run(0), w = run(1), M = def.medals, asc = (a) => a && a[0] > 0 && a[0] < a[1] && a[1] < a[2];
  check('time trial: the player alone; the autopilot reaches the line dry and in the rain without a rescue', d.tt && d.cars === 1 && d.t && w.t && !d.resc && !w.resc,
    `dry ${d.t ? d.t.toFixed(1) : '-'} s, wet ${w.t ? w.t.toFixed(1) : '-'} s, rescues ${d.resc}/${w.resc}`);
  check('medals: gold < silver < bronze, dry, wet and in winter, the rain slower; gold = the autopilot x 1.01 (dry and wet)',
    asc(M.cs) && asc(M.wet.cs) && asc(M.winter.cs) && asc(M.winter.wet.cs) && M.wet.cs[0] > M.cs[0] && d.t && w.t &&
    Math.abs(d.t * 1.01 - M.cs[0]) < 1.5 && Math.abs(w.t * 1.01 - M.wet.cs[0]) < 1.5, `gold ${M.cs[0]} / ${M.wet.cs[0]} s`);
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
