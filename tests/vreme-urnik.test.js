// The changing day on the roads over 10 km (js/vreme-urnik.js, »Changing« on Hakone, Nordschleife, Livorno, Caracoles and Pikes Peak):
// the roads are there; the day starts in the early sunny morning, the evening comes, the last 10 % is night; the default schedule is sun
// all day; a schedule's piece comes and goes over a short ramp, the same at the same distance on every run; a storm's build-up comes first.
//   node tests/vreme-urnik.test.js
'use strict';
const path = require('path');
const V = require(path.join(__dirname, '..', 'js', 'vreme-urnik.js'));
const { loadCore } = require('./lib/core.js');
const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

for (const id of V.IDS) check(`proga ${id} obstaja in ni zamrznjena`, !!C.TRACKS.find(d => d.id === id && !d.test && !d.pending));
check('samo pet prog (Pikes Peak v dveh različicah)', V.IDS.length === 6 && V.has('pikesg') && !V.has('jezero') && !V.has('vrsic'));

// the day
const d0 = V.day(0), d5 = V.day(0.5), d89 = V.day(0.899), d9 = V.day(0.9), d1 = V.day(1);
check('začetek: zgodnje sončno jutro', d0.dawn && d0.todK === 0 && !d0.night && d0.hour === 6);
check('sredina: dan', !d5.dawn && d5.todK === 0);
check('večer pred zadnjimi 10 %', d89.todK > 0.6 && d89.todK < 0.75 && !d89.night);
check('zadnjih 10 %: noč', d9.night && d9.todK >= 0.75 && d1.todK === 1);
let mono = true; for (let f = 0, p = -1; f <= 1; f += 0.01) { const k = V.day(f).todK; if (k < p) mono = false; p = k; }
check('sonce se premika samo naprej (todK ne pada)', mono);

// the default: sun all the way
const U0 = V.urnik({ id: 'pikes' });
check('privzeto: ves dan sonce', U0.length === 0 && V.sunShare(U0) === 1 && [0, 0.3, 0.95].every(f => V.at(U0, f).k === '' && V.at(U0, f).rain === 0));

// a schedule (as a road's def.vremeUrnik in step 4): bad pieces dropped, in order
const U = V.urnik({ vremeUrnik: [{ od: 0.5, do: 0.6, k: 'dez3' }, { od: 0.2, do: 0.3, k: 'dez1' }, { od: 0.4, do: 0.3, k: 'dez2' }, { od: 0.7, do: 0.75, k: 'megla' }, { od: 0.62, do: 0.66, k: 'nevihta' }] });
check('urnik: napačni kosi izpuščeni, po vrsti', U.length === 3 && U[0].k === 'dez1' && U[2].k === 'nevihta');
check('delež sonca', Math.abs(V.sunShare(U) - 0.76) < 1e-9, V.sunShare(U).toFixed(3));
const a = V.at(U, 0.25), b = V.at(U, 0.55), e = V.at(U, 0.19), g = V.at(U, 0.45);
check('rahel dež z mavrico', a.k === 'dez1' && a.rain === 0.3 && a.bow === 1 && a.storm === 0);
check('naliv s strelami', b.k === 'dez3' && b.rain === 1 && b.storm === 1);
check('dež pride postopoma', e.rain > 0 && e.rain < 0.3, e.rain.toFixed(3));
check('med kosi sonce', g.k === '' && g.rain === 0);
const p = V.at(U, 0.61), s = V.at(U, 0.64);
check('pred nevihto priprava', p.prep > 0 && p.prep <= 1, p.prep.toFixed(2));
check('nevihta brez dežja', s.k === 'nevihta' && s.rain === 0 && s.storm === 1);
check('vsakič enako', JSON.stringify(V.at(U, 0.553)) === JSON.stringify(V.at(V.urnik({ vremeUrnik: U }), 0.553)));

// Pikes Peak (pikes, pikesg): the afternoon storm with hail, the summit's evening snow, ~75 % sun
const PK = V.urnik(C.TRACKS.find(d => d.id === 'pikes')), PG = V.urnik(C.TRACKS.find(d => d.id === 'pikesg'));
check('Pikes Peak: popoldanska nevihta s točo, sneg zvečer, ~75 % sonca', V.at(PK, 0.46).k === 'toca' && V.at(PK, 0.88).snow > 0 && Math.abs(V.sunShare(PK) - 0.75) < 0.02 && JSON.stringify(PK) === JSON.stringify(PG), V.sunShare(PK).toFixed(2));

// the effects (js/render-vreme.js): snow and hail leave less grip (the only change of the driving), everything else exactly 1
check('oprijem: brez snega in toče natanko 1', V.grip(null) === 1 && V.grip(V.at(PK, 0.2)) === 1 && V.grip(V.at(PK, 0.5)) === 1 && V.grip(V.at(PK, 0.41)) === 1);
check('oprijem: sneg v treh debelinah vse manj', V.grip({ snow: 1 }) === 0.7 && V.grip({ snow: 2 }) < 0.6 && V.grip({ snow: 3 }) < 0.5 && V.grip({ snow: 3 }) > 0.4);
check('oprijem: na toči manj', Math.abs(V.grip(V.at(PK, 0.46)) - 0.8) < 1e-9 && V.grip(V.at(PK, 0.885)) === 0.7);
{ // Core: the race's weather takes the share (wst.vg) into every car's grip and the AI's profile; without it as ever
  const T = new C.Track(C.TRACKS.find(d => d.id === 'pikes')), mk = () => new C.Race(T, { numAI: 3, playerGrid: 4, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 5, difficulty: 1, weather: { at: 0, dur: 1, to: 0 } });
  const r0 = mk(), r1 = mk(); r1.wst.vg = V.grip({ snow: 1 });
  for (let i = 0; i < 600; i++) { r0.step(1 / 120); r1.step(1 / 120); }
  check('Core: sneg zmanjša oprijem vsakega avta in profil AI', r0.wst.on && r0.cars.every(c => c.wet === 1) && r1.cars.every(c => Math.abs(c.wet - 0.7) < 1e-9) && Math.abs(r1.wst.profW - 0.7) < 1e-9 && r0.wst.profW === 1, `${r1.cars[0].wet} ${r1.wst.profW}`);
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
