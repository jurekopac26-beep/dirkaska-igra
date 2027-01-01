#!/usr/bin/env node
'use strict';
// Zanos proti robu ceste: koliko tekmecev odnese več kot 2 m od asfalta in koliko časa stane, da popustijo plin (AIE, aiRunOff v js/core.js).
// Cele dirke kot v tests/spa.test.js (Spa 21 tekmecev in 2 kroga, drugje 12 tekmecev in približno 8 km; igralca vozi avtopilot), za vsako seme ena.
//   node tools/trki/zanos.js [proga=spa] [semena=0-9] [dež=0|1] [fizika=cs|nova]
//   AIE='{"vd":1e9}' brez pravila (vožnja kot prej), AIE='{"brk":0.4}' druge vrednosti; IZPIS=json vrstica za vsako dirko
const path = require('path');
const { loadCore } = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'core.js'));
const { DT, seeded } = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'sim.js'));
const C = loadCore();
if (process.env.AIE) Object.assign(C.AIE, JSON.parse(process.env.AIE));
const tid = process.argv[2] || 'spa', [s0, s1 = s0] = (process.argv[3] || '0-9').split('-').map(Number), rain = +(process.argv[4] || 0), phys = process.argv[5] || 'cs';
const T = new C.Track(C.TRACKS.find((d) => d.id === tid)), nAI = tid === 'spa' ? 21 : 12, laps = T.open ? 1 : tid === 'spa' ? 2 : Math.max(1, Math.min(3, Math.round(8000 / T.len)));
const tot = [];
for (let S = s0; S <= s1; S++) {
  Math.random = seeded(3 + S);
  const race = new C.Race(T, { numAI: nAI, playerGrid: nAI + 1, laps, playerModel: C.MODELS[4], assist: 2, phys, seed: 11 + S, difficulty: 1, rain, tt: false });
  const R = { proga: tid, dez: rain, fizika: phys, seme: S, vCilju: 0, odstopov: 0, cas: 0, resevanj: 0, zunaj: 0, najdlje: 0, stoji: 0 }, rescue = race.rescue, out = new Set(), still = new Map(), q = {};
  race.rescue = function (c, ...a) { if (!c.isPlayer) R.resevanj++; return rescue.call(this, c, ...a); };
  race.start(); const P = race.player, gone = (c) => c.finished || (c.wreck && c.wreck.dnf);
  for (let k = 1; k * DT < 900 && !race.cars.every(gone); k++) {
    Math.random = seeded(5000 + 100000 * S + k); C.aiControl(P, race, DT); race.step(DT);
    if (P.stuckT > 3 || P.wrongT > 3) race.rescue(P);
    if (k % 6 === 0) for (const c of race.cars) {
      if (c.isPlayer || c.inPit || gone(c)) continue;
      T.query(c.x, c.z, c.q.i, q); const e = Math.abs(q.d) - T.wAt(q.i); R.najdlje = Math.max(R.najdlje, e); if (e > 2) out.add(c);
      const s = c.speed < 1 && k * DT > 15 ? (still.get(c) || 0) + 6 * DT : 0; still.set(c, s); R.stoji = Math.max(R.stoji, s, c.stuckT || 0);
    }
  }
  const ai = race.cars.filter((c) => !c.isPlayer), fin = ai.filter((c) => c.finished);
  R.vCilju = fin.length; R.odstopov = ai.filter((c) => c.wreck && c.wreck.dnf).length; R.cas = fin.reduce((a, c) => a + c.finishTime, 0) / (fin.length || 1); R.zunaj = out.size; tot.push(R);
  if (process.env.IZPIS === 'json') console.log(JSON.stringify(R));
}
const sum = (f) => tot.reduce((a, r) => a + f(r), 0), max = (f) => Math.max(...tot.map(f));
console.log(`${tid}, ${rain ? 'dež' : 'suho'}, ${phys === 'nova' ? 'Nova' : 'Klasična'}, ${tot.length} dirk (${nAI} tekmecev, krogov ${laps}): dirk z avtom več kot 2 m od asfalta ${sum((r) => (r.zunaj ? 1 : 0))} (avtov ${sum((r) => r.zunaj)}, najdlje ${max((r) => r.najdlje).toFixed(2)} m), `
  + `dirk z avtom, ki stoji 3 s ali več, ${sum((r) => (r.stoji >= 3 ? 1 : 0))}, reševanj ${sum((r) => r.resevanj)}, odstopov ${sum((r) => r.odstopov)}, povprečni čas tekmecev ${(sum((r) => r.cas) / tot.length).toFixed(3)} s`);
