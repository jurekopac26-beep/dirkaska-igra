// The run from the police on Vršič with the game's own collisions (Realistična, cv 6) over many seeds: how often and how far the autopilot
// gets away, and the side road past Šumica (tests/lib/police.js; the rest of tests/police.test.js in this version: police-cv6.test.js).
// The user's decision of 23. 12. 2026 (#1627): the new knocks in the run from the police too, the test with its own expectations there.
// Why many seeds: one run is the same bit for bit, but any small change of a contact turns it into another one (caught at 3.9 km or away at
// 12.3 km), so one seed's end says nothing of whether the run got harder; the share and the mean distance do.
// The limits come from 80 runs of each kind (seeds 11-50, 23. 12. 2026; #2157 alone and the bundle of the collisions, no difference beyond
// chance): away in 26 %, caught or away after 8.8 km on average (SD 3.4 km), the side road whole in 59 %, whole in nine of ten of those that
// got to it. A change that leaves the run as hard as it is fails them by chance rarely: no escape in 16 runs 0.8 %, a mean under 6.6 km
// 0.5 %, the side road whole in under 4 of 12 1.9 %. A red check here after a change of the contacts: measure more seeds before the limits
// are touched.
//   node tests/police-cv6-2.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { autoRun, sideRun } = require('./lib/police.js');
const C = loadCore(); C.setTest({ cv: 6 });
const T = new C.Track(C.TRACKS.find(d => d.id === 'vrsic'));
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const seeds = (k) => Array.from({ length: k }, (_, i) => 11 + i);

// 1. whole runs on autopilot at the easy level (as section 4 of police.test.js)
{
  const N = 16, KM = 6.6, runs = seeds(N).map(s => autoRun(C, T, s)), away = runs.filter(r => r.escaped).length, km = runs.reduce((a, r) => a + r.at, 0) / N / 1000;
  const list = runs.map(r => `${r.seed}: ${r.escaped ? 'escaped' : r.busted ? 'busted' : '-'} ${(r.at / 1000).toFixed(1)} km`).join('; ');
  check(`${N} runs on autopilot: into the building at the top now and then (one at least)`, away >= 1, `${away} of ${N} (${list})`);
  check(`${N} runs on autopilot: on average more than ${KM} km up the pass before the police have them (or away)`, km > KM, `${km.toFixed(2)} km`);
  check(`${N} runs on autopilot: mostly through the gaps of the strips (no flat tyre in two of three at least)`, runs.filter(r => !r.flat).length * 3 >= N * 2 && !runs.some(r => r.nan), `${runs.filter(r => r.flat).length} with a flat tyre`);
}

// 2. down a side road (as section 19 of police.test.js, at the medium level; the autopilot is caught before the road in a third of the runs)
{
  const N = 12, runs = seeds(N).map(s => sideRun(C, T, s)), ok = runs.filter(r => r.ok).length, inn = runs.filter(r => r.entered).length;
  check(`a side road, ${N} runs: the player down it, the police after them: they hear of it (stubIn), come in after them (one that went past the junction backs up to it), one stops in its mouth at its side; at its dead end they pin the player: busted (the whole of it in 4 runs at least, and in two of three of those that get to the road)`,
    ok >= 4 && ok * 3 >= inn * 2, `whole in ${ok}, to the road in ${inn}; ` + runs.filter(r => !r.ok).map(r => `seed ${r.seed}: ${r.txt}`).join(' | '));
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
