// The run from the police on Vršič with the game's own collisions (Realistična, cv 6) over many seeds: how often and how far the autopilot
// gets away (tests/lib/police.js; the side road: police-cv6-3.test.js; the rest of tests/police.test.js in this version: police-cv6.test.js).
// The user's decision of 23. 12. 2026 (#1627): the new knocks in the run from the police too, the test with its own expectations there.
// Why many seeds: one run is the same bit for bit, but any small change of a contact turns it into another one (caught at 3.9 km or away at
// 12.3 km), so one seed's end says nothing of whether the run got harder; the share and the mean distance do.
// The limits come from 80 runs (seeds 11-50, 23. 12. 2026; #2157 alone and the bundle of the collisions, no difference beyond chance): away
// in 26 %, caught or away after 8.8 km on average (SD 3.4 km). A change that leaves the run as hard as it is fails them by chance rarely:
// no escape in 16 runs 0.8 %, a mean under 6.6 km 0.5 %. A red check here after a change of the contacts: measure more seeds before the
// limits are touched.
// What they catch (16 runs of each, made worse on purpose, 23. 12. 2026): the easy level driven as the hardest (POL_DIFF) is red on both: no
// escape, 4.5 km. They are blunt: the contacts alone made worse (the grip lost ten times as long, four times the friction, three times the
// patrol car's mass ...) took at most 1.5 km off the mean and stayed green; the grip lost longer shows in police-cv6-3.test.js.
// The seeds go to a few threads (half the processors, two at least), each with a game of its own: 11 min one after another. A seed's run does not
// depend on the others, so the numbers are the same.
//   node tests/police-cv6-2.test.js
'use strict';
const { Worker, isMainThread, parentPort } = require('worker_threads');
if (!isMainThread) {
  const { loadCore } = require('./lib/core.js');
  const { autoRun } = require('./lib/police.js');
  const C = loadCore(); C.setTest({ cv: 6 });
  const T = new C.Track(C.TRACKS.find(d => d.id === 'vrsic'));
  parentPort.on('message', seed => (seed == null ? parentPort.close() : parentPort.postMessage(autoRun(C, T, seed))));
  parentPort.postMessage(null);   // (ready for the first seed)
  return;
}
// every seed's run, in the order of the seeds; a thread that falls (or ends without its answer) makes the test red
const runAll = (seeds) => {
  const next = seeds.slice(), got = new Map(), nW = Math.min(seeds.length, Math.max(2, require('os').cpus().length >> 1));
  return Promise.all(Array.from({ length: nW }, () => new Promise((ok, no) => {
    const w = new Worker(__filename);
    w.on('message', r => { if (r) got.set(r.seed, r); w.postMessage(next.length ? next.shift() : null); });
    w.on('error', no); w.on('exit', c => (c ? no(new Error(`a thread ended with ${c}`)) : ok()));
  }))).then(() => { const lost = seeds.filter(s => !got.has(s)); if (lost.length) throw new Error(`no run of the seeds ${lost}`); return seeds.map(s => got.get(s)); });
};
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const seeds = (k) => Array.from({ length: k }, (_, i) => 11 + i);

// whole runs on autopilot at the easy level (as section 4 of police.test.js)
(async () => {
  const N = 16, KM = 6.6, runs = await runAll(seeds(N)), away = runs.filter(r => r.escaped).length, km = runs.reduce((a, r) => a + r.at, 0) / N / 1000;
  const list = runs.map(r => `${r.seed}: ${r.escaped ? 'escaped' : r.busted ? 'busted' : '-'} ${(r.at / 1000).toFixed(1)} km`).join('; ');
  check(`${N} runs on autopilot: into the building at the top now and then (one at least)`, away >= 1, `${away} of ${N} (${list})`);
  check(`${N} runs on autopilot: on average more than ${KM} km up the pass before the police have them (or away)`, km > KM, `${km.toFixed(2)} km`);
  check(`${N} runs on autopilot: mostly through the gaps of the strips (no flat tyre in two of three at least)`, runs.filter(r => !r.flat).length * 3 >= N * 2 && !runs.some(r => r.nan), `${runs.filter(r => r.flat).length} with a flat tyre`);

  console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
  process.exitCode = bad ? 1 : 0;
})().catch(e => { console.log(`FAIL: ${e && e.stack || e}`); process.exit(1); });
