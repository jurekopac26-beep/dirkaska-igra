#!/usr/bin/env node
// Fizika Test V1: the fastest clean lap of the game's autopilot alone on Bathurst with the new model (the lap of tests/nova.test.js:
// the same car, seeds and race), over a grid of the profile's corner limit (kL: opts.aiLatA) and brake limit (kB: opts.aiBrakeA).
// usage: node tools/nova/v1-krog-iskanje.js --json f.json (the report reads docs/nova-v1/surovo/krog-bathurst-iskanje.json.gz: gzip -n)
// Clean: no wall in either lap, no time off the road in the 2nd lap, both laps driven. cs: the classic physics' lap, as it is.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const L = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'core.js')), C = L.loadCore(), DT = 1 / 120;
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const i = process.argv.indexOf('--json'), OUT = i < 0 ? '' : process.argv[i + 1]; if (!OUT) { process.stderr.write('potreben je --json\n'); process.exit(2); }
const KL = [1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.5, 1.6], KB = [1, 1.2, 1.4, 1.6];
function lap(phys, kL, kB) {
  if (C.setTest) C.setTest(null); Math.random = seeded(5);
  const T = new C.Track(C.TRACKS.find(d => d.id === 'bathurst')), o = { numAI: 0, playerGrid: 1, laps: 2, playerModel: C.MODELS[4], assist: 2, seed: 3, difficulty: 1, damage: 2, phys };
  if (kL !== 1) o.aiLatA = C.CSK.aiLatA * kL; if (kB !== 1) o.aiBrakeA = C.CSK.aiBrakeA * kB;
  const race = new C.Race(T, o); race.start();
  const P = race.player; let zid = 0, on = false, off = 0, k;
  for (k = 1; k <= 400 / DT && P.lapTimes.length < 2; k++) {
    Math.random = seeded(1000 + k); C.aiControl(P, race, DT); race.step(DT);
    const h = (P.hitWall || 0) > 0; if (h && !on) zid++; on = h; P.hitWall = 0;
    if (P.lapTimes.length === 1 && P.q && Math.abs(P.q.d) > (T.hw ? T.hw[P.q.i] : 99)) off += DT;
  }
  const k2 = P.lapTimes[1] == null ? null : +P.lapTimes[1].toFixed(3);
  return { fizika: phys, kL, kB, model: P.m.id, lastenProfil: !!P.vprof, krog1: P.lapTimes[0] == null ? null : +P.lapTimes[0].toFixed(3), krog2: k2, zid, izvenS: +off.toFixed(3), cist: k2 != null && zid === 0 && off === 0 };
}
const cs = lap('cs', 1, 1), rows = []; for (const b of KB) for (const a of KL) rows.push(lap('nova', a, b));
const ok = rows.filter(x => x.cist).sort((a, b) => a.krog2 - b.krog2), best = ok[0] || null, igra = rows.find(x => x.kL === 1 && x.kB === 1);
let commit = '?'; try { commit = cp.execSync('git rev-parse --short HEAD', { cwd: L.ROOT }).toString().trim(); } catch (e) { /* no git */ }
const out = { glava: { commit, datum: new Date().toISOString(), mreza: { kL: KL, kB: KB }, cist: 'brez zidu v obeh krogih, brez casa zunaj ceste v 2. krogu' }, cs,
  povzetek: { igra: igra && { krog2: igra.krog2, cist: igra.cist, razmerje: +(igra.krog2 / cs.krog2).toFixed(4) }, cistih: ok.length, poskusov: rows.length,
    najhitrejsiCist: best && { kL: best.kL, kB: best.kB, krog2: best.krog2, razmerje: +(best.krog2 / cs.krog2).toFixed(4) } }, vrstice: rows };
fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); process.stdout.write(JSON.stringify(out.povzetek) + '\n' + JSON.stringify(cs) + '\n');
