// The gravel roads' relief across (js/makadam-relief.js): every car on the autopilot over a track, dry and in the rain, with the relief and
// without it (the track's def.cross taken away), so the relief's own share shows: the time, the rescues (stuck or the wrong way for 3 s),
// the furthest the car got off the road (m beyond the road's edge) and the seconds it spent there, the falls over an edge.
//
//   node tools/makadam-relief.mjs katu pikesg            the table of each track (80 cars x dry, rain x with, without)
//   node tools/makadam-relief.mjs katu --avti rally,lm   those cars only
//   node tools/makadam-relief.mjs katu --medalje         the rally car's times and the medal limits after them (x 1.01, 1.06, 1.14)
//
// Exit code 1 if a car with the relief does not finish where it did without, is rescued or falls more often, or slides off the road anew
// (more than 2 m beyond the edge where it stayed within 1 m without the relief, or 2 m further than without).
import { createRequire } from 'node:module';
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
const require = createRequire(import.meta.url), { loadCore } = require('../tests/lib/core.js'), { DT, seeded } = require('../tests/lib/sim.js');
const orig = Math.random;

function run(C, id, model, rain, relief) {
  const def = Object.assign({}, C.TRACKS.find(t => t.id === id)); if (!relief) delete def.cross;
  const T = new C.Track(def); Math.random = seeded(3);
  const r = new C.Race(T, { tt: true, numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[model], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain: rain ? 1 : 0 }), P = r.player; r.start();
  let t = 0, k = 0, resc = 0, off = 0, offT = 0, offS = 0, air = 0;
  while (!P.finished && t < 900) {
    Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
    const e = Math.abs(P.q.d) - T.w; if (e > 0) { offT += DT; if (e > off) { off = e; offS = P.q.s - T.startS; } }
    if (P.air) air += DT;
  }
  Math.random = orig;
  return { fin: !!P.finished, t: P.finished ? P.finishTime : t, resc, off, offT, offS, air, falls: P.falls || 0, dmg: P.damage || 0 };
}

if (process.send) {   // a worker: the jobs it is sent, one answer each
  const C = loadCore();
  process.on('message', (j) => { if (!j) process.exit(0); process.send(Object.assign({ j }, run(C, j.id, j.m, j.rain, j.relief))); });
} else {
  const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
  const ids = args.filter((a, i) => !a.startsWith('--') && !(i && args[i - 1].startsWith('--') && args[i - 1] !== '--medalje'));
  const C = loadCore(), only = opt('--avti') ? opt('--avti').split(',') : null, medals = args.includes('--medalje');
  let bad = 0;
  for (const id of ids) {
    const models = C.MODELS.map((m, i) => i).filter(i => medals ? C.MODELS[i].id === 'rally' : !only || only.includes(C.MODELS[i].id)), jobs = [];
    for (const m of models) for (const rain of [0, 1]) for (const relief of [1, 0]) jobs.push({ id, m, rain, relief });
    const res = new Map(), key = (j) => j.m + '/' + j.rain + '/' + j.relief;
    await new Promise((done) => {
      let next = 0, live = 0; const nw = Math.min(jobs.length, Math.max(1, os.cpus().length));
      for (let w = 0; w < nw; w++) { const ch = fork(fileURLToPath(import.meta.url), [], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] }); live++;
        const give = () => { if (next < jobs.length) ch.send(jobs[next++]); else { ch.send(0); if (!--live) done(); } };
        ch.on('message', (a) => { res.set(key(a.j), a); give(); }); give(); }
    });
    console.log(`\n${id}: car | weather | time with (without) | rescues | off the road m, s, at m | falls`);
    for (const m of models) for (const rain of [0, 1]) {
      const a = res.get(m + '/' + rain + '/1'), b = res.get(m + '/' + rain + '/0');
      const worse = (!a.fin && b.fin) || a.resc > b.resc || a.falls > b.falls || (a.off > 2 && (b.off < 1 || a.off > b.off + 2));   // (a new slide: off the road where the car stayed on it, or 2 m further)
      if (worse) bad++;
      if (worse || only || medals) console.log(`${worse ? '! ' : '  '}${C.MODELS[m].id.padEnd(13)} ${rain ? 'rain' : 'dry '} ${a.fin ? a.t.toFixed(1) : 'DNF'} (${b.fin ? b.t.toFixed(1) : 'DNF'})  resc ${a.resc} (${b.resc})  off ${a.off.toFixed(1)} m ${a.offT.toFixed(1)} s at ${a.offS.toFixed(0)} (${b.off.toFixed(1)} m ${b.offT.toFixed(1)} s at ${b.offS.toFixed(0)})  falls ${a.falls} (${b.falls})`);
    }
    const A = [...res.values()].filter(a => a.j.relief), B = [...res.values()].filter(a => !a.j.relief), avg = (L, f) => L.reduce((s, a) => s + f(a), 0) / L.length;
    console.log(`${id}: ${A.length} runs with the relief: finished ${A.filter(a => a.fin).length}, rescues ${A.reduce((s, a) => s + a.resc, 0)} (without ${B.reduce((s, a) => s + a.resc, 0)}), mean time ${avg(A, a => a.t).toFixed(1)} s (${avg(B, a => a.t).toFixed(1)}), furthest off ${Math.max(...A.map(a => a.off)).toFixed(1)} m (${Math.max(...B.map(a => a.off)).toFixed(1)}), runs more than 2 m off ${A.filter(a => a.off > 2).length} (${B.filter(a => a.off > 2).length}), seconds off ${A.reduce((s, a) => s + a.offT, 0).toFixed(0)} (${B.reduce((s, a) => s + a.offT, 0).toFixed(0)}), falls ${A.reduce((s, a) => s + a.falls, 0)} (${B.reduce((s, a) => s + a.falls, 0)})`);
    if (medals) for (const rain of [0, 1]) { const a = res.get(models[0] + '/' + rain + '/1'); console.log(`${id} ${rain ? 'wet' : 'dry'}: rally ${a.t.toFixed(2)} s -> [${[1.01, 1.06, 1.14].map(k => Math.round(a.t * k)).join(',')}]`); }
  }
  process.exit(bad ? 1 : 0);
}
