'use strict';
// spoj main (c913f90) v trki/realizem, 28. 11.: pregled časov in smeri prizora trka za eno progo in postavitev.
// Vožnja je ista kot crashDrive v tests/lib/sim.js (seme 7; od izbranega časa 2,5 s polnega plina z zasukanim volanom, sicer vozi
// umetni voznik; na progi s postajališčem po trku zapelje v bokse), čas in smer zasuka pa prideta iz ukazne vrstice in ne iz tabel
// CRASH_AT in CRASH_STEER. Zadnji stolpec: OK = prizor »res trči« po merilu tests/golden.test.js (škoda vsaj 0,2, vsaj en odpadli
// del in, kjer je postajališče, vsaj eno popravilo). Drevesa ne spreminja.
// Zagon (v tej mapi): node casi-trka.js <proga> <postavitev> <smer: 1 desno, -1 levo> <od s> <do s> [korak s, privzeto 0,5]
//   node casi-trka.js envalira formula 1 4 40  > formula-desno.log
//   node casi-trka.js envalira formula -1 4 40 > formula-levo.log
const path = require('path');
const R = path.resolve(__dirname, '..', '..', '..', '..', '..');
const { loadCore } = require(path.join(R, 'tests', 'lib', 'core.js'));
const { DT, SETUPS, seeded, makeRace, stepRace } = require(path.join(R, 'tests', 'lib', 'sim.js'));
const [tid, sn, stS, aS, bS, dS] = process.argv.slice(2);
const st = +stS, a = +aS, b = +bS, d = +dS || 0.5;
if (!tid || !SETUPS[sn] || !(st === 1 || st === -1) || !(b >= a)) { console.error('node casi-trka.js <proga> <postavitev> <1 | -1> <od s> <do s> [korak s]'); process.exit(2); }
const C = loadCore();
function run(t0) {
  const orig = Math.random;
  try {
    Math.random = seeded(7);
    const S0 = SETUPS[sn], race = makeRace(C, tid, (C2, tt, t) => S0.opts(C2, tt, 'cs', t));
    const seconds = S0.seconds ? S0.seconds(race.track) : 60, P = race.player || race.cars[0], n = Math.round(seconds / DT);
    let dmg = 0, rescues = 0;
    const drive = (C, race, k) => {
      const P = race.player, t = k * DT, stuck = P.stuckT > 3 || P.wrongT > 3;
      if (stuck) race.rescue(P);
      if (t >= t0 && t < t0 + 2.5) { P.inSteer = st; P.inThr = 1; P.inBrk = 0; P.inHand = 0; P.digitalSteer = true; }
      else { if (t >= t0 + 2.5 && race.track.def.pit) P.pitWant = !P.repairN || P.inPit; P.digitalSteer = false; C.aiControl(P, race, DT); }
      return stuck;
    };
    for (let k = 1; k <= n; k++) { if (stepRace(C, race, k, drive)) rescues++; dmg = Math.max(dmg, P.dmg || 0); }
    return { dmg: +dmg.toFixed(2), loose: race.debrisId || 0, rescues, repairs: P.repairN || 0, pit: !!race.track.def.pit, m: P.m.id };
  } finally { Math.random = orig; }
}
for (let t0 = a; t0 <= b + 1e-9; t0 += d) {
  const r = run(+t0.toFixed(2));
  const ok = r.dmg >= 0.2 && r.loose >= 1 && (!r.pit || r.repairs >= 1);
  console.log(`${tid}/${sn} (${r.m}) smer ${st > 0 ? '+1' : '-1'} t0 ${t0.toFixed(2).padStart(5)} skoda ${r.dmg.toFixed(2)} odpadli ${r.loose} resitve ${r.rescues} popravila ${r.repairs} ${ok ? 'OK' : '-'}`);
}
