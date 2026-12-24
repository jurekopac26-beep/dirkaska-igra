// The run from the police on Vršič with the game's own collisions (Realistična, cv 6) over many seeds: the side road past Šumica
// (tests/lib/police.js; why many seeds and where the limits come from: police-cv6-2.test.js, the runs on autopilot).
// The limits come from 80 runs (seeds 11-50, 23. 12. 2026): the whole of it in 59 %, in nine of ten of those that got to the road; under 4
// whole ones of 12 by chance 1.9 %. The grip lost in a knock three times as long (CRASH glT0, glT1, glTmax) turns it red: 5 whole of 11.
//   node tests/police-cv6-3.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { sideRun } = require('./lib/police.js');
const C = loadCore(); C.setTest({ cv: 6 });
const T = new C.Track(C.TRACKS.find(d => d.id === 'vrsic'));
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const seeds = (k) => Array.from({ length: k }, (_, i) => 11 + i);

// down a side road (as section 19 of police.test.js, at the medium level; the autopilot is caught before the road in a third of the runs)
{
  const N = 12, runs = seeds(N).map(s => sideRun(C, T, s)), ok = runs.filter(r => r.ok).length, inn = runs.filter(r => r.entered).length;
  check(`a side road, ${N} runs: the player down it, the police after them: they hear of it (stubIn), come in after them (one that went past the junction backs up to it), one stops in its mouth at its side; at its dead end they pin the player: busted (the whole of it in 4 runs at least, and in two of three of those that get to the road)`,
    ok >= 4 && ok * 3 >= inn * 2, `whole in ${ok}, to the road in ${inn}; ` + runs.filter(r => !r.ok).map(r => `seed ${r.seed}: ${r.txt}`).join(' | '));
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
