// Nov način vožnje (Nastavitve, S.novNacin, off by default; docs/fizika-primerjava.md): the player's car in the classic physics (stepCS) with
// its own numbers (Core NNK, NN; Car.nn). Core only, no browser.
// Off: the switch changes nothing. A race made with novNacin: false, or without the option, is the same race step for step (the whole state,
// every car), no car carries the flag, and the classic table (CSK) is not the new mode's (NNK: a copy, only the listed numbers differ). That
// the classic physics is what it was before the switch: the golden references (tests/golden.test.js), not touched by it.
// On: only the player's car, only in the classic physics; the rivals drive as before. On the flat plane (tests/lib/handling.js) the car slides
// further and longer in a hairpin on tarmac and on makadam, keeps the pace through it, brakes harder, steps out when the throttle is lifted
// in a corner, and does not spin; a time-trial lap by the autopilot ends, undamaged, within a few per cent of the classic lap.
// The settings' side: the row in index.html, the default in js/game.js, the English in js/lang.js.
//   node tests/nov-nacin.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const S = require('./lib/sim.js');

const C = loadCore();
const H = require('./lib/handling.js')(C);
const { DT, mkCar, step } = H, D = 180 / Math.PI;
const root = path.join(__dirname, '..');

const CSK0 = JSON.stringify(C.CSK);   // (the classic table as it was before anything drove: compared at the end)
const checks = [];
const band = (name, v, lo, hi, unit = '') => checks.push({ name, v, ok: Number.isFinite(v) && v >= lo && v <= hi, want: `${lo}..${hi}${unit}` });
const yes = (name, ok) => band(name, +!!ok, 1, 1);
const f = (v, d = 2) => Number.isFinite(v) ? v.toFixed(d) : String(v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const rally = () => C.MODELS.find(m => m.id === 'rally');

// ---- off: nothing changes
{
  const opts = (extra) => () => Object.assign({ numAI: 12, playerGrid: 12, laps: 2, playerModel: rally(), assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs' }, extra);
  const orig = Math.random;
  try {
    const run = (extra, n) => { Math.random = S.seeded(7); const r = S.makeRace(C, 'spa', opts(extra)); const out = []; for (let k = 1; k <= n; k++) { S.stepRace(C, r, k); if (k % 240 === 0) out.push(S.raceState(r)); } return { r, out }; };
    const N = 30 / DT, a = run({}, N), b = run({ novNacin: false }, N), c = run({ novNacin: true }, N);
    yes('off: a race with novNacin false is the race without the option, state for state', a.out.length === 15 && a.out.every((s, i) => s === b.out[i]));
    yes('off: no car carries the flag', a.r.cars.concat(b.r.cars).every(x => !x.nn));
    yes('on: the player\'s car carries the flag', c.r.player.nn === true);
    yes('on: no rival carries it', c.r.cars.every(x => x === c.r.player || !x.nn));
    yes('on: the race is another one (the player drives differently)', c.out.some((s, i) => s !== a.out[i]));
    yes('on: every car has the same keys in the same order as with it off', c.r.cars.every((x, i) => Object.keys(x).join() === Object.keys(a.r.cars[i]).join()));
    Math.random = S.seeded(7);
    const nv = S.makeRace(C, 'spa', opts({ phys: 'nova', novNacin: true }));
    yes('on with the new physics (Car.stepNova): not set, the classic physics only', !nv.player.nn && nv.player.phys === 'nova');
  } finally { Math.random = orig; }
  const K = C.NNK, K0 = C.CSK, N = C.NN;
  yes('the new mode has its own tables (Core.NNK, Core.NN)', !!K && !!N && K !== K0 && typeof K.ceil === 'number' && typeof N.bxK === 'number');
  yes('NNK is a copy of the classic table: the same keys in the same order', Object.keys(K).join() === Object.keys(K0).join());
  const diff = Object.keys(K).filter(k => K[k] !== K0[k]).sort().join(' ');
  yes('NNK: only the listed numbers differ (the rivals\', the walls\' and the knocks\' rows as the classic ones): ' + diff,
    diff === 'brk ceil liftA rAcc rAccB rMax rateB rateN scrub tIn tOutK tRev tv0 tvHi tvLo tvLoose');
}

// ---- on: the flat plane (the rally car, assist 2)
const mode = (nn) => H.wear(nn ? (c) => { c.nn = true; } : null);
function hairpin(nn, sf, kmh, id = 'rally') {   // 0.9 s of brake with full lock, then the throttle: until the path has turned 180 deg
  H.surf(sf); mode(nn);
  const c = mkCar(id, { v: kmh, digital: true });
  for (let i = 0; i < 60; i++) step(c, { thr: 1 });
  let maxB = 0, minV = 1e9, t = 0, t180 = NaN, turned = 0, pa = Math.atan2(c.vz, c.vx), t30 = 0;
  for (let i = 0; i < 12 / DT; i++) {
    t += DT;
    step(c, t < 0.9 ? { brk: 1, st: 1 } : t < 1.2 ? { st: 1 } : { thr: 1, st: 1 });
    const a = Math.atan2(c.vz, c.vx); turned += wrap(a - pa); pa = a;
    const b = Math.abs(c.beta || 0); if (b > maxB) maxB = b; if (b > 0.52) t30 += DT; minV = Math.min(minV, c._v);
    if (Math.abs(turned) > Math.PI) { t180 = t; break; }
  }
  return { maxB: maxB * D, over30: t30, minV: minV * 3.6, t180, vOut: c._v * 3.6 };
}
function steady(nn, sf, kmh) {   // full lock, the speed held: the attitude and the path's rate
  H.surf(sf); mode(nn);
  const c = mkCar('rally', { v: kmh, digital: true }); let b = 0, n = 0, om = 0;
  for (let i = 0; i < 6 / DT; i++) { step(c, { thr: 'hold', st: 1 }); if (i > 4 / DT) { b += Math.abs(c.beta || 0); om += Math.abs(c._om); n++; } }
  return { beta: b / n * D, om: om / n * D };
}
function lift(nn, kmh) {   // a corner on the throttle, then the lift: the attitude's peak over what it was
  H.surf(0); mode(nn);
  const c = mkCar('rally', { v: kmh, digital: true }); let bm = 0;
  for (let i = 0; i < 3 / DT; i++) step(c, { thr: 1, st: 0.7 });
  const b0 = Math.abs(c.beta);
  for (let i = 0; i < 1.5 / DT; i++) { step(c, { thr: 0, st: 0.7 }); bm = Math.max(bm, Math.abs(c.beta)); }
  return (bm - b0) * D;
}
function brake(nn, sf) { H.surf(sf); mode(nn); const c = mkCar('rally', { v: 120 }); let t = 0; while (c._v > 60 / 3.6 && t < 10) { step(c, { brk: 1 }); t += DT; } return (60 / 3.6) / t / 9.81; }

for (const [sf, name] of [[0, 'tarmac'], [5, 'makadam']]) {
  const a = hairpin(0, sf, 100), b = hairpin(1, sf, 100);
  band(`${name} hairpin: the classic car's greatest attitude`, a.maxB, 28, 40, ' deg');
  band(`${name} hairpin: the new mode's`, b.maxB, 42, 62, ' deg');
  band(`${name} hairpin: the slide over 30 deg lasts longer`, b.over30 - a.over30, 0.1, 3, ' s');
  band(`${name} hairpin: the 180 deg as quick as the classic car's`, b.t180 / a.t180, 0.85, 1.03);
  band(`${name} hairpin: the speed out of it`, b.vOut / a.vOut, 0.92, 1.15);
  const s0 = steady(0, sf, 110), s1 = steady(1, sf, 110);
  band(`${name} steady 110 km/h: more attitude`, s1.beta - s0.beta, 2, 12, ' deg');
  band(`${name} steady 110 km/h: the same path`, s1.om / s0.om, 0.97, 1.03);
  band(`${name}: the brakes stronger`, brake(1, sf) / brake(0, sf), 1.05, 1.25);
}
band('tarmac brakes, the new mode', brake(1, 0), 1.75, 2.1, ' g');
band('lift in a corner, 90 km/h: the classic rally car does not step out', lift(0, 90), -1, 1.5, ' deg');
band('lift in a corner, 90 km/h: the new mode\'s tail steps out', lift(1, 90), 3, 12, ' deg');
for (const id of ['kaze', 'pico', 'formula', 'truck']) {
  const a = hairpin(0, 0, 100, id), b = hairpin(1, 0, 100, id);
  band(`${id} hairpin: more attitude, no spin`, b.maxB - a.maxB, 4, 25, ' deg');
  band(`${id} hairpin: the 180 deg as quick`, b.t180 / a.t180, 0.85, 1.05);
}
H.surf(0); H.wear(null);

// ---- on: a lap of a track by the autopilot (a time trial on Koli, a rally stage: with the default season, then with the season Zima, less grip)
{
  const orig = Math.random;
  try {
    const lap = (nn, winter) => {
      const r = S.makeRace(C, 'koli', () => ({ numAI: 0, playerGrid: 1, laps: 1, playerModel: rally(), assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs', novNacin: !!nn, winter: !!winter }));
      const P = r.player; let k = 0, mb = 0;
      for (; k < 300 / DT && !P.finished && !r.over; k++) { S.stepRace(C, r, k); mb = Math.max(mb, Math.abs(P.beta || 0)); }
      return { t: k * DT, fin: !!(P.finished || r.over), mb: mb * D, dmg: P.dmg || 0, nn: !!P.nn, gk: r.cold ? r.cold.gk : 1 };
    };
    const a = lap(0), b = lap(1);
    yes('Koli: both laps end', a.fin && b.fin && !a.nn && b.nn);
    band('Koli: the new mode\'s lap against the classic one', b.t / a.t, 0.96, 1.04);
    band('Koli: more attitude on the way', b.mb - a.mb, 3, 25, ' deg');
    band('Koli: no damage', b.dmg, 0, 0.02);
    const wa = lap(0, 1), wb = lap(1, 1);   // the autopilot is not tuned to the new mode: on the winter road its lap is a little slower, the slide far bigger
    yes('Koli, Zima: both laps end, on less grip', wa.fin && wb.fin && !wa.nn && wb.nn && wa.gk < 1 && wb.gk === wa.gk);
    band('Koli, Zima: the classic lap slower than with the default season', wa.t / a.t, 1.05, 1.3);
    band('Koli, Zima: the new mode\'s lap against the classic one', wb.t / wa.t, 0.97, 1.05);
    band('Koli, Zima: more attitude on the way', wb.mb - wa.mb, 5, 32, ' deg');
    band('Koli, Zima: no damage', wb.dmg, 0, 0.02);
  } finally { Math.random = orig; }
}

// ---- the settings
{
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), game = fs.readFileSync(path.join(root, 'js/game.js'), 'utf8'), lang = fs.readFileSync(path.join(root, 'js/lang.js'), 'utf8');
  const row = /<div class="row" title="([^"]+)"><span class="rlbl">Nov način vožnje<\/span><div class="seg" data-set="novNacin"><button data-v="0">Izklop<\/button><button data-v="1">Vklop<\/button><\/div><\/div>/.exec(html);
  yes('index.html: the row Nov način vožnje (Izklop, Vklop)', !!row);
  yes('js/game.js: off by default, anything else than 1 is off', /const DEF = \{[^\n]*\bnovNacin: 0,/.test(game) && game.includes('if (S.novNacin !== 1) S.novNacin = 0;'));
  yes('js/game.js: its own key of the records (@nn), not in an online race', game.includes("? 'nn' :") && game.includes('novNacin: S.novNacin === 1 && !on'));
  yes('js/lang.js: the row and its hint in English', lang.includes("'Nov način vožnje':") && !!row && lang.includes("'" + row[1] + "':"));
}

yes('the classic table (Core.CSK) is as it was before the new mode drove', JSON.stringify(C.CSK) === CSK0);

let bad = 0;
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(72)} ${f(c.v).padStart(8)}  (want ${c.want})`); }
console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks of Nov način vožnje`);
process.exit(bad ? 1 : 0);
