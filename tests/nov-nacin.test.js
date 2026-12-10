// Nov način vožnje (Nastavitve, S.novNacin 0..3, off by default; docs/fizika-primerjava.md): the player's car in the classic physics (stepCS)
// with its own numbers, in three strengths (1 milder, 2 medium, 3 strong; Core NNK[1..3], NN[1..3]; Car.nn the strength). Core only, no browser.
// Off: the switch changes nothing. A race made with novNacin: false or 0, or without the option, is the same race step for step (the whole
// state, every car), no car carries a strength, anything else than 1, 2, 3 is off, and the classic table (CSK) is not the new mode's (NNK[s]:
// a copy, only the listed numbers differ; every number of a strength: the classic one + k * (the strong one - the classic one), k = 0.5, 0.75,
// 1). That the classic physics is what it was before the switch: the golden references (tests/golden.test.js), not touched by it.
// On: only the player's car, only in the classic physics; the rivals drive as before. On the flat plane (tests/lib/handling.js) the car slides
// further and longer in a hairpin on tarmac and on makadam, keeps the pace through it, brakes harder, steps out when the throttle is lifted
// in a corner, and does not spin: every strength within its own band, each further than the one before. A time-trial lap by the autopilot
// ends, undamaged, within a few per cent of the classic lap; the strong one on the winter road is the exception (the autopilot is not tuned
// to the new mode: there it runs wide and knocks the car), kept as a record with a wider band.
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
const LV = [1, 2, 3];   // (the strengths)

// ---- off: nothing changes
{
  const opts = (extra) => () => Object.assign({ numAI: 12, playerGrid: 12, laps: 2, playerModel: rally(), assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs' }, extra);
  const orig = Math.random;
  try {
    const run = (extra, n) => { Math.random = S.seeded(7); const r = S.makeRace(C, 'spa', opts(extra)); const out = []; for (let k = 1; k <= n; k++) { S.stepRace(C, r, k); if (k % 240 === 0) out.push(S.raceState(r)); } return { r, out }; };
    const N = 30 / DT, a = run({}, N), b = run({ novNacin: false }, N), z = run({ novNacin: 0 }, N), on = LV.map(lv => run({ novNacin: lv }, N));
    yes('off: a race with novNacin false or 0 is the race without the option, state for state', a.out.length === 15 && a.out.every((s, i) => s === b.out[i] && s === z.out[i]));
    yes('off: no car carries a strength', a.r.cars.concat(b.r.cars, z.r.cars).every(x => x.nn === undefined));
    const odd = [true, 4, '2', 1.5, -1, NaN].map(v => { Math.random = S.seeded(7); return S.makeRace(C, 'spa', opts({ novNacin: v })).player.nn; });
    yes('off: anything else than 1, 2, 3 (true, 4, "2", 1.5, -1, NaN) is no strength', odd.every(x => x === undefined));
    LV.forEach((lv, i) => {
      const c = on[i];
      yes(`strength ${lv}: the player's car carries it`, c.r.player.nn === lv);
      yes(`strength ${lv}: no rival carries one`, c.r.cars.every(x => x === c.r.player || x.nn === undefined));
      yes(`strength ${lv}: the race is another one (the player drives differently)`, c.out.some((s, j) => s !== a.out[j]));
      yes(`strength ${lv}: every car has the same keys in the same order as with it off`, c.r.cars.every((x, j) => Object.keys(x).join() === Object.keys(a.r.cars[j]).join()));
    });
    const at = on.map(c => c.r.player.x.toFixed(3) + ' ' + c.r.player.z.toFixed(3));
    yes('the three strengths are three drives: the player\'s car ends somewhere else in each', new Set(at.concat(a.r.player.x.toFixed(3) + ' ' + a.r.player.z.toFixed(3))).size === 4);
    Math.random = S.seeded(7);
    const nv = S.makeRace(C, 'spa', opts({ phys: 'nova', novNacin: 2 }));
    yes('on with the new physics (Car.stepNova): not set, the classic physics only', nv.player.nn === undefined && nv.player.phys === 'nova');
  } finally { Math.random = orig; }
  const K0 = C.CSK, LIST = 'brk ceil liftA rAcc rAccB rMax rateB rateN scrub tIn tOutK tRev tv0 tvHi tvLo tvLoose';
  yes('the new mode has its own tables by the strength (Core.NNK[1..3], Core.NN[1..3]; none for 0)', Array.isArray(C.NNK) && Array.isArray(C.NN) && C.NNK.length === 4 && C.NN.length === 4 && C.NNK[0] === null && C.NN[0] === null);
  for (const lv of LV) {
    const K = C.NNK[lv], N = C.NN[lv];
    yes(`NNK[${lv}] is a copy of the classic table: the same keys in the same order`, !!K && K !== K0 && typeof K.ceil === 'number' && Object.keys(K).join() === Object.keys(K0).join() && !!N && typeof N.bxK === 'number');
    const diff = Object.keys(K).filter(k => K[k] !== K0[k]).sort().join(' ');
    yes(`NNK[${lv}]: only the listed numbers differ (the rivals', the walls' and the knocks' rows as the classic ones): ` + (diff === LIST ? 'as listed' : diff), diff === LIST);
  }
  // every number of a strength: the classic one + k * (the strong one - the classic one); the three options of the decision, k = 0.5, 0.75, 1
  const base = { bxK: 1, thrK: 1, hardK: 1, stOnK: 1, drvA: 1, liftAll: 0, coast: C.CSP.rally.coast, hardMax: C.NN[3].hardMax };   // (the factors' classic values; coast and liftAll: the rally car's row, with which the options were measured)
  yes('NN[1..3]: the same factors in each', LV.every(lv => Object.keys(C.NN[lv]).sort().join() === Object.keys(base).sort().join()));
  for (const [lv, k] of [[1, 0.5], [2, 0.75]]) {
    const offK = LIST.split(' ').filter(q => !(Math.abs(C.NNK[lv][q] - (K0[q] + k * (C.NNK[3][q] - K0[q]))) < 1e-9));
    const offN = Object.keys(base).filter(q => !(Math.abs(C.NN[lv][q] - (base[q] + k * (C.NN[3][q] - base[q]))) < 1e-9));
    yes(`strength ${lv}: every number ${k} of the way from the classic one to the strong one` + (offK.length + offN.length ? ' (not: ' + offK.concat(offN).join(' ') + ')' : ''), !offK.length && !offN.length);
  }
}

// ---- on: the flat plane (the rally car, assist 2)
const mode = (nn) => H.wear(nn ? (c) => { c.nn = nn; } : null);   // (nn: the strength, 0 the classic car: the key stays undefined, as on every car without the new mode)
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

// the bands by the strength: [1 milder, 2 medium, 3 strong]
const BAND = {
  hair: [[37, 52], [42, 62], [45, 62]],                // the hairpin's greatest attitude, deg
  d30: [[0.05, 3], [0.1, 3], [0.1, 3]],                // the slide over 30 deg lasts longer, s
  steady: [[1, 8], [2, 12], [3, 14]],                  // steady 110 km/h: more attitude, deg
  brkR: [[1.03, 1.15], [1.05, 1.25], [1.08, 1.25]],    // the brakes against the classic ones
  brkG: [[1.7, 1.95], [1.75, 2.1], [1.8, 2.1]],        // the brakes on tarmac, g
  lift: [[1, 6], [3, 12], [4, 14]],                    // a lift in a corner: the tail's step, deg
  other: [[2.5, 16], [4, 25], [6, 28]],                // the other cars' hairpin: more attitude, deg
  koliB: [[2, 15], [3, 25], [5, 25]],                  // a lap of Koli: more attitude on the way, deg
  zimaT: [[0.97, 1.03], [0.97, 1.05], [0.97, 1.12]],   // a lap of Koli with the season Zima against the classic one
  zimaB: [[2, 15], [5, 32], [5, 35]],                  // more attitude on the way, deg
  zimaD: [[0, 0.02], [0, 0.02], [0, 0.4]],             // the damage (3: the autopilot runs wide three times and knocks the car)
};
for (const [sf, name] of [[0, 'tarmac'], [5, 'makadam']]) {
  const a = hairpin(0, sf, 100), s0 = steady(0, sf, 110), b0 = brake(0, sf), seen = [];
  band(`${name} hairpin: the classic car's greatest attitude`, a.maxB, 28, 40, ' deg');
  LV.forEach((lv, i) => {
    const b = hairpin(lv, sf, 100), s1 = steady(lv, sf, 110), b1 = brake(lv, sf), w = `${name}, strength ${lv}`;
    band(`${w}: the hairpin's greatest attitude`, b.maxB, BAND.hair[i][0], BAND.hair[i][1], ' deg');
    band(`${w}: the slide over 30 deg lasts longer`, b.over30 - a.over30, BAND.d30[i][0], BAND.d30[i][1], ' s');
    band(`${w}: the 180 deg as quick as the classic car's`, b.t180 / a.t180, 0.85, 1.03);
    band(`${w}: the speed out of the hairpin`, b.vOut / a.vOut, 0.92, 1.15);
    band(`${w}: steady 110 km/h, more attitude`, s1.beta - s0.beta, BAND.steady[i][0], BAND.steady[i][1], ' deg');
    band(`${w}: steady 110 km/h, the same path`, s1.om / s0.om, 0.97, 1.03);
    band(`${w}: the brakes stronger`, b1 / b0, BAND.brkR[i][0], BAND.brkR[i][1]);
    seen.push([b.maxB, s1.beta, b1]);
  });
  yes(`${name}: each strength slides further and brakes harder than the one before`, [0, 1, 2].every(q => seen[0][q] < seen[1][q] && seen[1][q] < seen[2][q]));
}
band('lift in a corner, 90 km/h: the classic rally car does not step out', lift(0, 90), -1, 1.5, ' deg');
const lifts = LV.map(lv => lift(lv, 90));
LV.forEach((lv, i) => {
  band(`tarmac brakes, strength ${lv}`, brake(lv, 0), BAND.brkG[i][0], BAND.brkG[i][1], ' g');
  band(`lift in a corner, 90 km/h, strength ${lv}: the tail steps out`, lifts[i], BAND.lift[i][0], BAND.lift[i][1], ' deg');
});
yes('lift in a corner: each strength steps out further than the one before', lifts[0] < lifts[1] && lifts[1] < lifts[2]);
for (const id of ['kaze', 'pico', 'formula', 'truck']) {
  const a = hairpin(0, 0, 100, id);
  LV.forEach((lv, i) => {
    const b = hairpin(lv, 0, 100, id);
    band(`${id} hairpin, strength ${lv}: more attitude, no spin`, b.maxB - a.maxB, BAND.other[i][0], BAND.other[i][1], ' deg');
    band(`${id} hairpin, strength ${lv}: the 180 deg as quick`, b.t180 / a.t180, 0.85, 1.05);
  });
}
H.surf(0); H.wear(null);

// ---- on: a lap of a track by the autopilot (a time trial on Koli, a rally stage: with the default season, then with the season Zima, less grip)
{
  const orig = Math.random;
  try {
    const lap = (nn, winter) => {
      const r = S.makeRace(C, 'koli', () => ({ numAI: 0, playerGrid: 1, laps: 1, playerModel: rally(), assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs', novNacin: nn, winter: !!winter }));
      const P = r.player; let k = 0, mb = 0;
      for (; k < 300 / DT && !P.finished && !r.over; k++) { S.stepRace(C, r, k); mb = Math.max(mb, Math.abs(P.beta || 0)); }
      return { t: k * DT, fin: !!(P.finished || r.over), mb: mb * D, dmg: P.dmg || 0, nn: P.nn, gk: r.cold ? r.cold.gk : 1 };
    };
    const a = lap(0), wa = lap(0, 1);
    yes('Koli: the classic laps end, with the season Zima on less grip', a.fin && wa.fin && a.nn === undefined && wa.nn === undefined && a.gk === 1 && wa.gk < 1);
    band('Koli, Zima: the classic lap slower than with the default season', wa.t / a.t, 1.05, 1.3);
    LV.forEach((lv, i) => {   // the autopilot is not tuned to the new mode: on the winter road its lap is slower from the strength 2 on, the slide far bigger
      const b = lap(lv), wb = lap(lv, 1);
      yes(`Koli, strength ${lv}: the lap ends`, b.fin && b.nn === lv);
      band(`Koli, strength ${lv}: the lap against the classic one`, b.t / a.t, 0.96, 1.04);
      band(`Koli, strength ${lv}: more attitude on the way`, b.mb - a.mb, BAND.koliB[i][0], BAND.koliB[i][1], ' deg');
      band(`Koli, strength ${lv}: no damage`, b.dmg, 0, 0.02);
      yes(`Koli, Zima, strength ${lv}: the lap ends, on the same grip`, wb.fin && wb.nn === lv && wb.gk === wa.gk);
      band(`Koli, Zima, strength ${lv}: the lap against the classic one`, wb.t / wa.t, BAND.zimaT[i][0], BAND.zimaT[i][1]);
      band(`Koli, Zima, strength ${lv}: more attitude on the way`, wb.mb - wa.mb, BAND.zimaB[i][0], BAND.zimaB[i][1], ' deg');
      band(`Koli, Zima, strength ${lv}: ` + (BAND.zimaD[i][1] > 0.02 ? 'the damage (the autopilot runs wide: a record)' : 'no damage'), wb.dmg, BAND.zimaD[i][0], BAND.zimaD[i][1]);
    });
  } finally { Math.random = orig; }
}

// ---- the settings
{
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), game = fs.readFileSync(path.join(root, 'js/game.js'), 'utf8'), lang = fs.readFileSync(path.join(root, 'js/lang.js'), 'utf8');
  const row = /<div class="row" title="([^"]+)"><span class="rlbl">Nov način vožnje<\/span><div class="seg" data-set="novNacin"><button data-v="0">Izklop<\/button><button data-v="1">1 Blažji<\/button><button data-v="2">2 Srednji<\/button><button data-v="3">3 Izrazit<\/button><\/div><\/div>/.exec(html);
  yes('index.html: the row Nov način vožnje (Izklop, 1 Blažji, 2 Srednji, 3 Izrazit)', !!row);
  yes('js/game.js: off by default, anything else than 1, 2, 3 is off', /const DEF = \{[^\n]*\bnovNacin: 0,/.test(game) && game.includes('if (S.novNacin !== 1 && S.novNacin !== 2 && S.novNacin !== 3) S.novNacin = 0;'));
  yes('js/game.js: each strength its own key of the records (@nn1, @nn2, @nn3), not in an online race', game.includes("return nn ? 'nn' + nn :") && game.includes('novNacin: on ? 0 : S.novNacin };'));
  yes('js/lang.js: the row, its buttons and its hint in English', lang.includes("'Nov način vožnje':") && ['1 Blažji', '2 Srednji', '3 Izrazit'].every(t => lang.includes("'" + t + "':")) && !!row && lang.includes("'" + row[1] + "':"));
}

yes('the classic table (Core.CSK) is as it was before the new mode drove', JSON.stringify(C.CSK) === CSK0);

let bad = 0;
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(72)} ${f(c.v).padStart(8)}  (want ${c.want})`); }
console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks of Nov način vožnje`);
process.exit(bad ? 1 : 0);
