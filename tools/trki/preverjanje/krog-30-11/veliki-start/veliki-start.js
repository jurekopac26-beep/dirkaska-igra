// Veliki štart (Spa, 100 tekmecev, igralec zadnji, 40 s) kot v tests/vleka-privzeta.test.js, za več semen.
// DREVO=<koren drevesa> VLEKA=1|0 SEMENA=1-48 [KN=1] node veliki-start.js
const path = require('path');
const root = process.env.DREVO, pull = process.env.VLEKA !== '0';
const [s0, s1] = (process.env.SEMENA || '1-48').split('-').map(Number);
const { loadCore } = require(path.join(root, 'tests/lib/core.js'));
const { DT, seeded } = require(path.join(root, 'tests/lib/sim.js'));
const C = loadCore();
if (process.env.KN && C.LOD) C.LOD.kn = +process.env.KN;
const orig = Math.random;
const dnf = (c) => !!(c.wreck && c.wreck.dnf);
const finite = (c) => Number.isFinite(c.x + c.z + c.vx + c.vz + c.h + (c.steer || 0) + (c.dist || 0));
const pulled = (c) => c.dmgMode === 2 && !!c.cd && c.cd[0] !== c.cd[1];
function big(seed, tx, secs) {
  C.setTest(tx);
  const d = C.TRACKS.find(x => x.id === 'spa'), T = new C.Track(d);
  const r = new C.Race(T, { numAI: 100, playerGrid: 999, playerModel: C.MODELS[0], playerUpg: { motor: 0, gume: 0, zavore: 0, aero: 0 }, assist: 2, seed, difficulty: 1, damage: 2, phys: 'cs',
    laps: 3, fuel: false, rain: 0, tyres: !!d.pit, compounds: true, flags: true, chars: true, slip: true, faults: true, radio: true, champ: true, flying: 0 });
  const P = r.player, st = new Float64Array(r.cars.length);
  let worst = 0, resc = 0, nan = 0, sc = 0;
  const o = r.rescue; r.rescue = function (c) { if (c !== P) resc++; return o.call(this, c); };
  r.start();
  for (let k = 1; k <= Math.round(secs / DT); k++) {
    Math.random = seeded(1000 + k); C.aiControl(P, r, DT); r.step(DT);
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
    if (k * DT >= 4) r.cars.forEach((c, i) => { if (c === P) return; st[i] = Math.hypot(c.vx, c.vz) < 3 ? st[i] + DT : 0; if (st[i] > worst) worst = st[i]; });
    if (!sc && r.fl && r.fl.sc) sc = k * DT;
    if (k % 30 === 0 && !r.cars.every(finite)) nan++;
  }
  Math.random = orig; C.setTest(null);
  const riv = r.cars.filter(c => c !== P), dist = riv.map(c => c.dist).sort((a, b) => a - b);
  return { worst, resc, nan, sc, dnf: riv.filter(dnf).length, pulled: riv.filter(pulled).length, pDist: P.dist, minDist: dist[0], medDist: dist[dist.length >> 1], sum: dist.reduce((a, b) => a + b, 0) };
}
let bad = 0, n = 0, bw = 0, br = 0, scN = 0, sum = 0; const badSeeds = [];
for (let seed = s0; seed <= s1; seed++) {
  const a = big(seed, pull ? null : { pull: 0 }, 40); n++;
  const ok = a.worst < 3 && a.resc === 0 && a.pDist > 0 && a.minDist > 0 && a.nan === 0 && a.dnf === 0;
  if (!ok) { bad++; badSeeds.push(seed); } if (a.worst >= 3) bw++; if (a.resc > 0) br++; if (a.sc) scN++; sum += a.sum;
  console.log(`seme ${seed}: ${ok ? 'OK  ' : 'PADE'} najdlje pri miru ${a.worst.toFixed(1)} s, rešenih ${a.resc}, odstopov ${a.dnf}, NaN ${a.nan}, zvitih ${a.pulled}, varnostni avto ${a.sc ? a.sc.toFixed(0) + ' s' : 'ne'}, zadnji ${a.minDist.toFixed(0)} m, srednji ${a.medDist.toFixed(0)} m, pot polja ${(a.sum / 1000).toFixed(1)} km`);
}
console.log(`SKUPAJ ${process.env.OZN}: pade ${bad} od ${n} (stoji 3 s ali več: ${bw}, reševanje: ${br}), varnostni avto v ${scN}, srednja pot polja ${(sum / n / 1000).toFixed(1)} km; semena, ki padejo: ${badSeeds.join(' ')}`);
