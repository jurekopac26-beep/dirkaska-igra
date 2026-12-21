// The changing day on the roads over 10 km (js/vreme-urnik.js, »Changing« on Hakone, Nordschleife, Livorno, Caracoles, Pikes Peak and Tatev):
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
check('samo šest prog (Pikes Peak v dveh različicah)', V.IDS.length === 7 && V.has('tatev') && V.has('pikesg') && !V.has('jezero') && !V.has('vrsic'));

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

// Tatev: the afternoon storm on the climb out of the gorge (a downpour, short hail, the rain's tail with a rainbow), no snow, ~76 % sun, night at the end
const TV = V.urnik(C.TRACKS.find(d => d.id === 'tatev'));
check('Tatev: nevihta na vzponu, toča, mavrica, brez snega, ~76 % sonca, noč na koncu', V.at(TV, 0.47).k === 'nevihta' && V.at(TV, 0.56).k === 'toca' && V.at(TV, 0.65).bow === 1 && TV.every(p => !/^sneg/.test(p.k)) && Math.abs(V.sunShare(TV) - 0.76) < 0.02 && V.at(TV, 0.95).k === '' && V.day(0.95).night, V.sunShare(TV).toFixed(2));

// the grip under snow and hail (docs/dez-sneg.md: packed snow 22–38 % of dry; the snowy tarmac of the game 0.46)
check('oprijem: sonce in dež 1', V.grip(V.at(U, 0.5)) === 1 && V.grip(V.at(U, 0.3)) === 1);
check('oprijem: sneg globlji = manj', V.grip({ snow: 1, s: 1 }) === 0.7 && V.grip({ snow: 2, s: 1 }) === 0.46 && V.grip({ snow: 3, s: 1 }) >= 0.22 && V.grip({ snow: 3, s: 1 }) <= 0.38);
check('oprijem: toča 0,7, pride postopoma', V.grip({ hail: 1, s: 1 }) === 0.7 && V.grip({ hail: 1, s: 0.5 }) === 0.85);
check('oprijem: Pikes Peak zvečer na snegu', V.grip(V.at(PK, 0.88)) < 1, V.grip(V.at(PK, 0.88)));
// a snow piece comes and goes over its ramp: the grip is a number all the way (never NaN: at()'s snow is a fraction there, its depth whole),
// falling from 1 to the depth's grip and back, for every depth
{
  let ok = true, worst = '';
  for (let d = 1; d <= 3; d++) {
    const S = V.urnik({ vremeUrnik: [{ od: 0.4, do: 0.5, k: 'sneg' + d }] }); let p = 1;
    for (let f = 0.37; f <= 0.53; f += 0.0005) {
      const w = V.at(S, f), g = V.grip(w), in1 = f < 0.4, out = f > 0.5;
      if (!Number.isFinite(g) || g > 1 || g < V.SNOW_G[d] - 1e-9 || (in1 && g > p + 1e-9) || (out && g < p - 1e-9) || (w.s > 0 && w.depth !== d) || V.depthOf(w) !== (w.s > 0 ? d : 0)) { ok = false; worst = `sneg${d} f ${f.toFixed(4)} g ${g}`; }
      p = g;
    }
    if (V.grip(V.at(S, 0.45)) !== V.SNOW_G[d]) { ok = false; worst = `sneg${d} v polni moči`; }
  }
  for (let f = 0.8; f <= 0.95; f += 0.0005) if (!Number.isFinite(V.grip(V.at(PK, f)))) { ok = false; worst = `Pikes f ${f.toFixed(4)}`; }
  check('oprijem: sneg pride in gre postopoma (število na vsej rampi, nikoli NaN)', ok, worst);
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
