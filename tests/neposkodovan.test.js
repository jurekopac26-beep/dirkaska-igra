// @run with ^js/core\.js$
// Trki M3 (okvare po trku: P3 vleka krmila, P2.3 motor, K odpadlo kolo starejših modelov): a car that has touched
// nothing drives as on main before M3 (M1 with #1932), to the bit. The fizika vožnje is not M3's to change: only what follows a knock is.
//
// 1. The fingerprints (tests/odtisi/neposkodovan-m1.json): runs with no touch at all (alone on the road and in a field up to just
//    before its first touch; damage Vklop with the wheel rule on, Samo videz, Izklop; Simulacija and Realistična; dry and wet), every
//    car's motion at every step hashed. They were computed from the core of main before M3 (92e4932ed), NOT from M3's:
//      git archive 92e4932ed index.html js | tar -x -C <mapa>
//      node tests/neposkodovan.test.js --odtisi <mapa>          (writes the file; each run cut a second before that core's first touch)
//    A run that differs here is M3's fault, to be mended in its part of the knocks, never by writing the fingerprints anew from M3.
//    (pikes/miska alone: from main f7c88f8a, which changed the track, b9b80c11; the other scenes are the same bits from both cores;
//    the scenes of the Nova physics: from main 31da0863, which made it the default and turned it as the classic one, #2277;
//    kagerod/truck/nova: from main 5465e2ab, which mended the standing start uphill in Nova, #2389; both cores the same bits;
//    the four Nova scenes on the hilly spa, rbring and kagerod: from 8abb2437 (fizika/nova-pesek-2712 before M3 came into it), whose Nova
//    is lighter over a crest and heavier in a dip, the user's choice 668 C; the core with M3 gives the same bits, and with NVK.gz 0 both
//    the fingerprints from before; NVK.sand, whatever its strength, does not touch them;
//    kagerod/truck/nova now: from d006571f (fizika/oprijem-30m-2912), whose Nova has the tyres clean 30 m after the grass, not 150
//    (DIRT.off), the user's choice 810 A; the core of 8abb2437, from before M3, gives the same bits with that one number changed, and
//    d006571f with 150 the fingerprint from before; the other scenes are the same bits from both)
//      node tests/neposkodovan.test.js --primerjaj <mapa>       (both cores side by side: the first step, car and number that differ)
// 2. The hooks M3 put into the step (Core.dmgSteer, engStep, engK): an undamaged car passes them untouched (0, 1, nothing
//    laid on the car), in every damage mode.
//   node tests/neposkodovan.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const FILE = path.join(__dirname, 'odtisi', 'neposkodovan-m1.json');
const SEC = Math.round(1 / DT);
// Realistična (the game's default, Core KV_IDS 6) or Simulacija (Core's own default); the rest of Razbijanje off, as the game has it
const REAL = { cv: 6 }, SIM = null;
// [name, track, vehicle, Race opts over the base, Core.setTest, most seconds]
const SCENES = [
  ['spa/rally/vklop', 'spa', 'rally', { damage: 2 }, REAL, 30],
  ['spa/kaze/vklop-sim', 'spa', 'kaze', { damage: 2 }, SIM, 30],
  ['rbring/formula/vklop', 'rbring', 'formula', { damage: 2 }, REAL, 30],
  ['pikes/miska/vklop', 'pikes', 'miska', { damage: 2 }, REAL, 30],
  ['sosnova/sokol/vklop', 'sosnova', 'sokol', { damage: 2 }, REAL, 30],
  ['kagerod/truck/vklop', 'kagerod', 'truck', { damage: 2 }, REAL, 30],
  ['zandvoort/skorpijon/vklop-dez', 'zandvoort', 'skorpijon', { damage: 2, rain: 0.8 }, REAL, 30],
  ['spa/ev/videz', 'spa', 'ev', { damage: 1 }, REAL, 30],
  ['spa/muscle/izklop', 'spa', 'muscle', { damage: 0 }, REAL, 30],
  ['spa/polje6/vklop', 'spa', 'rally', { damage: 2, numAI: 5, playerGrid: 6 }, REAL, 20],
  ['lusail/polje12/vklop', 'lusail', 'lm', { damage: 2, numAI: 11, playerGrid: 12 }, REAL, 20],
  ['rbring/polje8/vklop', 'rbring', 'lm', { damage: 2, numAI: 7, playerGrid: 8 }, REAL, 20],
  ['sepang/polje12/vklop-sim', 'sepang', 'kolibri', { damage: 2, numAI: 11, playerGrid: 12 }, SIM, 20],
  ['montreal/polje10/vklop-dez', 'montreal', 'strega', { damage: 2, numAI: 9, playerGrid: 10, rain: 0.5 }, REAL, 20],
  ['spa/polje12/vklop-dez', 'spa', 'vortex', { damage: 2, numAI: 11, playerGrid: 12, rain: 0.6 }, REAL, 20],
  // the Nova physics (the game's default since 25. 12. 2026)
  ['spa/rally/nova', 'spa', 'rally', { damage: 2, phys: 'nova' }, REAL, 30],
  ['rbring/formula/nova', 'rbring', 'formula', { damage: 2, phys: 'nova' }, REAL, 30],
  ['kagerod/truck/nova', 'kagerod', 'truck', { damage: 2, phys: 'nova' }, REAL, 30],
  ['spa/polje6/nova', 'spa', 'rally', { damage: 2, numAI: 5, playerGrid: 6, phys: 'nova' }, REAL, 20],
  ['montreal/polje10/nova-dez', 'montreal', 'strega', { damage: 2, numAI: 9, playerGrid: 10, rain: 0.5, phys: 'nova' }, REAL, 20],
];
// a car's motion: the numbers hashed at every step (their bits, so the last digit counts)
const NUM = ['x', 'y', 'z', 'h', 'vx', 'vz', 'w', 'steer', 'speed', 'dist', 'rpm', 'gear', 'lap', 'inThr', 'inBrk'];
// a touch of any kind: a wall, a car, a prop or a loose part (hit*, fx*: kept at their largest, nothing empties them here), a dent,
// grip lost to a knock, a fall off the road, a rollover
const touched = (c) => c.hitWall > 0 || c.hitCar > 0 || c.hitDebris > 0 || c.fxWall > 0 || c.fxCar > 0 || c.dmg > 0 || c.xgl > 0 || (c.dents && c.dents.length > 0) || !!c.fall || !!c.rl;

function open(C, sc) {
  const [, tid, mid, o, test] = sc;
  C.setCrash(null); C.setTest(test);
  Math.random = seeded(7);
  const T = new C.Track(C.TRACKS.find(d => d.id === tid)), M = C.MODELS.find(m => m.id === mid);
  const race = new C.Race(T, Object.assign({ numAI: 0, playerGrid: 1, laps: 3, playerModel: M, assist: 2, seed: 9, difficulty: 1, phys: 'cs', wheelRule: C.MODELS.map(m => m.id) }, o));
  race.start();
  return race;
}
function step(C, race, k) { Math.random = seeded(1000 + k); C.aiControl(race.player, race, DT); race.step(DT); }
const buf = new Float64Array(NUM.length), bytes = Buffer.from(buf.buffer);
function feed(h, race) { for (const c of race.cars) { for (let i = 0; i < NUM.length; i++) { const v = c[NUM[i]]; buf[i] = typeof v === 'number' ? v : NaN; } h.update(bytes); } }
// the run on the core C: the digest after every whole second up to the first touch (or to the scene's most seconds)
function run(C, sc, steps) {
  const orig = Math.random;
  try {
    const race = open(C, sc), h = crypto.createHash('sha256'), n = steps || sc[5] * SEC, secs = [];
    let touch = 0;
    for (let k = 1; k <= n; k++) {
      step(C, race, k);
      if (race.cars.some(touched)) { touch = k; break; }
      feed(h, race);
      if (k % SEC === 0) secs.push(h.copy().digest('hex').slice(0, 32));
    }
    return { secs, touch, race };
  } finally { Math.random = orig; }
}

const arg = (name) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : null; };

if (arg('--odtisi')) {
  // the fingerprints from another core (main before M3): each run cut a whole second before that core's first touch
  const C = loadCore(path.resolve(arg('--odtisi'))), out = { vir: 'main 92e4932ed: node tests/neposkodovan.test.js --odtisi <mapa z jedrom 92e4932ed>', prizori: {} };
  let bad = 0;
  for (const sc of SCENES) {
    const r = run(C, sc), s = r.touch ? Math.floor((r.touch - 1) / SEC) - 1 : r.secs.length;
    if (s < 5) { bad++; console.log(`FAIL ${sc[0]}: the first touch after ${(r.touch * DT).toFixed(2)} s, too soon for a fingerprint`); continue; }
    out.prizori[sc[0]] = { koraki: s * SEC, odtis: r.secs[s - 1] };
    console.log(`${sc[0]}: ${s} s${r.touch ? ` (first touch at ${(r.touch * DT).toFixed(2)} s)` : ''} ${r.secs[s - 1]}`);
  }
  if (bad) process.exit(1);
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(out, null, 1) + '\n');
  console.log('written: ' + path.relative(process.cwd(), FILE));
  process.exit(0);
}

if (arg('--primerjaj')) {
  // both cores side by side: where they part
  const A = loadCore(path.resolve(arg('--primerjaj'))), B = loadCore(), orig = Math.random;
  for (const sc of SCENES) {
    const ra = open(A, sc), rb = open(B, sc);
    let at = '';
    for (let k = 1; k <= sc[5] * SEC && !at; k++) {
      step(A, ra, k); step(B, rb, k);
      for (let i = 0; i < ra.cars.length && !at; i++) for (const f of NUM) if (!Object.is(ra.cars[i][f], rb.cars[i][f])) { at = `step ${k} (${(k * DT).toFixed(2)} s), car ${i}, ${f}: ${ra.cars[i][f]} / ${rb.cars[i][f]}`; break; }
      if (ra.cars.some(touched) || rb.cars.some(touched)) { if (!at) at = `the same up to the first touch, step ${k}`; break; }
    }
    console.log(`${sc[0]}: ${at || 'the same to the end'}`);
  }
  Math.random = orig;
  process.exit(0);
}

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// ---- 1. the fingerprints of main before M3 ----
{
  const FP = JSON.parse(fs.readFileSync(FILE, 'utf8')).prizori;
  check('every scene has its fingerprint (tests/odtisi/neposkodovan-m1.json)', SCENES.every(sc => FP[sc[0]]) && Object.keys(FP).length === SCENES.length, Object.keys(FP).length + ' / ' + SCENES.length);
  for (const sc of SCENES) {
    const fp = FP[sc[0]]; if (!fp) continue;
    const r = run(C, sc, fp.koraki), got = r.secs[fp.koraki / SEC - 1];
    check(`${sc[0]}: ${fp.koraki / SEC} s with no touch, as main before M3 to the bit`, !r.touch && got === fp.odtis,
      r.touch ? `a touch at ${(r.touch * DT).toFixed(2)} s (none on main before M3)` : got === fp.odtis ? '' : `${got} / ${fp.odtis} (node tests/neposkodovan.test.js --primerjaj <mapa z jedrom 92e4932ed>)`);
    // what M3 lays on a car only after a knock is not there (the wheel rule's wreck is, on the player's car: damage Vklop)
    const P = r.race.player, extra = r.race.cars.filter(c => c.xd || c.eng).length;
    check(`${sc[0]}: nothing of M3 on the cars (xd, eng)`, extra === 0 && (sc[3].damage !== 2 || !!(P.wreck && P.wreck.rule && !P.wreck.rule.over)), extra + ' cars');
  }
}

// ---- 2. the hooks: an undamaged car passes them untouched ----
{
  const orig = Math.random;
  for (const mode of [2, 1, 0]) {
    const race = open(C, ['', 'spa', 'rally', { damage: mode, numAI: 3, playerGrid: 4 }, REAL, 0]);
    for (let k = 1; k <= 5 * SEC; k++) step(C, race, k);
    const cars = race.cars, v = cars.map(c => c.speed);
    const pull = cars.map(c => C.dmgSteer(c, c.speed, DT));
    for (const c of cars) C.engStep(c, DT);
    check(`damage ${mode}: dmgSteer 0, engStep and engK leave the car alone, no much slower car seen ahead (AIF)`,
      pull.every(p => p === 0) && cars.every(c => !c.xd && !c.eng && C.engK(c) === 1) && cars.every(c => !c.aiSlow) && cars.every((c, i) => c.speed === v[i]) && !cars.some(touched),
      `pull ${pull.join(',')}; seen ${cars.map(c => c.aiSlow ? 1 : 0).join(',')}`);
  }
  Math.random = orig;
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
