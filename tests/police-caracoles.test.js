// The run from the police on Los Caracoles over many seeds (a road without a checkpoint or a building: the escape is over the finish at Portillo):
// how often the autopilot gets away at the easy level (tests/lib/police.js, roadRun; how such a run starts and ends: tests/police.test.js, 20).
// Why many seeds: a run is the same bit for bit, but any small change of a contact turns it into another one, so the seeds 11, 12 and 13 alone (the
// check of police.test.js until 24. 12. 2026) say nothing of whether the run got harder: they went from one escape to none by chance.
// Measured on the seeds 11-42 on 24. 12. 2026, away before and after the wall along the mountain (the bundle of the tracks' third phase, only the
// barriers differ): 9 of 32 and 8 of 32 with the old contacts (cv 1), 5 of 32 and 4 of 32 with the game's own (Realistična, cv 6): no
// difference beyond chance.
// The limits: with the old contacts 4 of 32 at least (at a share of 8.5 in 32 fewer come by chance in about 2 %, at half of it in 37 %, at 1 in 32
// in 98 %). With the game's own the share is too small for a limit of its own: there one escape, the seeds one after another until the first
// (none in 32 at 4.5 in 32: 0.8 %). A red check here after a change of the contacts: measure more seeds before the limits are touched.
// The seeds go to a few threads (half the processors, two at least), each with a game of its own; a seed's run does not depend on the others.
// @run 300 s
// @run with ^js/core\.js$|^js/tracks/caracoles\.js$|^tests/lib/police\.js$
//   node tests/police-caracoles.test.js
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
if (!isMainThread) {
  const { loadCore } = require('./lib/core.js');
  const { roadRun } = require('./lib/police.js');
  const C = loadCore(); if (workerData.cv !== 1) C.setTest({ cv: workerData.cv });   // (1 is the core's own without a setting, as in police.test.js)
  const T = new C.Track(C.TRACKS.find(d => d.id === 'caracoles'));
  parentPort.on('message', seed => (seed == null ? parentPort.close() : parentPort.postMessage(roadRun(C, T, seed))));
  parentPort.postMessage(null);   // (ready for the first seed)
  return;
}
// the seeds' runs in the order of the seeds: all of them, or (first) no new seed after the first escape; a thread that falls (or ends without its
// answer) makes the test red
const runAll = (cv, seeds, first) => {
  const next = seeds.slice(), given = [], got = new Map(), nW = Math.min(seeds.length, Math.max(2, require('os').cpus().length >> 1));
  return Promise.all(Array.from({ length: nW }, () => new Promise((ok, no) => {
    const w = new Worker(__filename, { workerData: { cv } });
    w.on('message', r => {
      if (r) { got.set(r.seed, r); if (first && r.escaped) next.length = 0; }
      if (next.length) given.push(next[0]);
      w.postMessage(next.length ? next.shift() : null);
    });
    w.on('error', no); w.on('exit', c => (c ? no(new Error(`a thread ended with ${c}`)) : ok()));
  }))).then(() => { const lost = given.filter(s => !got.has(s)); if (lost.length || !given.length) throw new Error(`no run of the seeds ${lost}`); return given.sort((a, b) => a - b).map(s => got.get(s)); });
};
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const list = (runs) => runs.map(r => `${r.seed}: ${r.escaped ? 'escaped' : r.busted ? 'busted' : '-'} ${(r.at / 1000).toFixed(1)} km`).join('; ');
const whole = (runs) => runs.every(r => !r.nan && (r.evs.join || 0) >= 1 && (r.escaped || r.busted));

(async () => {
  const N = 32, MIN = 4, seeds = Array.from({ length: N }, (_, i) => 11 + i);
  const old = await runAll(1, seeds, false), away = old.filter(r => r.escaped).length;
  check(`${N} runs on autopilot, the old contacts: over the finish now and then (${MIN} at least)`, away >= MIN, `${away} of ${N} (${list(old)})`);
  check(`${N} runs on autopilot, the old contacts: more patrol cars join in each, each ends with the escape or the arrest`, whole(old));
  const own = await runAll(6, seeds, true);
  check(`the game's own contacts (Realistična): over the finish at least once in ${N} runs (until the first)`, own.some(r => r.escaped) && whole(own), `${own.length} runs (${list(own)})`);

  console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
  process.exitCode = bad ? 1 : 0;
})().catch(e => { console.log(`FAIL: ${e && e.stack || e}`); process.exit(1); });
