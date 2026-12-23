#!/usr/bin/env node
'use strict';
// Naleti v gneči: koliko tekmecev se zaleti v počasen avto pred sabo (odločitev uporabnika 14. 12. 2026: tekmeci zavirajo za počasnim avtom).
// Dirke kot v igri (12 tekmecev, gorivo, gume, vse avte vozi AI, tudi igralčevega), za vsako seme ena; orodje po vsakem koraku pogleda
// avte, ki so se dotaknili (c.hitCar = zapiralna hitrost dotika), in šteje nalet: zadnji avto z nosom v zadek sprednjega (vzdolž proge
// vsaj tretjino dolžine narazen, prečno manj kot širina). Trd nalet: zapiralna hitrost 8 m/s ali več. Šteje tudi udarce in škodo
// (Core.HITS.log), odstope, čas zmagovalca in prehitevanja (zamenjave vrstnega reda med avtoma, ki oba vozita nad 20 m/s, zunaj boksov).
//   node tools/trki/naleti.js [proga=bathurst] [krogov=5] [semena=1-8]
//   IZPIS=json: vrstica s seštevki; RAZLAGA=1: vsak trd nalet posebej; GORIVO=0: brez goriva (brez počasnih avtov); AIF='{…}': druge vrednosti Core.AIF
const path = require('path');
const { loadCore } = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'core.js'));
const SIM = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'sim.js'));
const C = loadCore();
if (process.env.AIF) Object.assign(C.AIF, JSON.parse(process.env.AIF));   // (poskus z drugimi vrednostmi: AIF='{"look":3}')
const tid = process.argv[2] || 'bathurst', laps = +(process.argv[3] || 5), sa = (process.argv[4] || '1-8').split('-').map(Number), HARD = 8;
const seeds = []; for (let s = sa[0]; s <= (sa[1] || sa[0]); s++) seeds.push(s);
let K = null;   // (seštevki dirke)
C.HITS.log = (c, amt, k) => { if (amt > 0 && K) { K.udarcev++; K.skoda += amt * k * (c.m.dmgK || 1); } };
const tot = [];
for (const seed of seeds) {
  Math.random = SIM.seeded(77 + seed);
  const race = SIM.makeRace(C, tid, (C2, tt) => Object.assign(SIM.SETUPS.race.opts(C2, tt, SIM.PHYSICS), { laps, seed, fuel: process.env.GORIVO !== '0', tyres: true, compounds: true }));
  const T = race.track, L = T.len, cars = race.cars, seen = new Map(), order = new Map(), pv = new Map();
  K = { seme: seed, udarcev: 0, skoda: 0, naletov: 0, trdih: 0, vsota: 0, najvec: 0, spredaj: 0, prehitevanj: 0, mimoPocasnih: 0 };
  const gapS = (a, b) => { let g = b.q.s - a.q.s; if (!T.open) { g = ((g % L) + L) % L; if (g > L / 2) g -= L; } return g; };   // (b pred a: pozitivno)
  let k = 0; const nMax = Math.round(laps * 400 / SIM.DT);
  for (k = 1; k <= nMax; k++) {
    for (const c of cars) { c.hitWall = 0; c.hitCar = 0; c.hitDebris = 0; pv.set(c, c.vl); }
    Math.random = SIM.seeded(1000 + k + seed * 7919);
    if (race.player) { const P = race.player; if (P.stuckT > 3 || P.wrongT > 3) race.rescue(P); C.aiControl(P, race, SIM.DT); }
    race.step(SIM.DT);
    const t = k * SIM.DT, hit = cars.filter((c) => c.hitCar > 0);
    for (let i = 0; i < hit.length; i++) for (let j = i + 1; j < hit.length; j++) {
      let a = hit[i], b = hit[j]; if (Math.hypot(a.x - b.x, a.z - b.z) > (a.m.len + b.m.len) * 0.5 + 1.5) continue;
      let g = gapS(a, b); if (g < 0) { const x = a; a = b; b = x; g = -g; }   // (a zadaj, b spredaj)
      if (g < (a.m.len + b.m.len) / 6 || Math.abs(a.q.d - b.q.d) > (a.m.wid + b.m.wid) / 2) continue;
      const key = a.id + '>' + b.id, last = seen.get(key); seen.set(key, t); if (last != null && t - last < 1) continue;
      const imp = Math.min(a.hitCar, b.hitCar);
      if (process.env.RAZLAGA && imp >= HARD) console.error('  t ' + t.toFixed(1) + ' s ' + Math.round(a.q.s) + ' imp ' + imp.toFixed(1) + ' zadaj ' + a.m.id + ' v ' + pv.get(a).toFixed(1) + (a.isPlayer ? ' P' : '') + (a.pitWant ? ' pitWant' : '') + (a.inPit ? ' inPit' : '')
        + ' | spredaj ' + b.m.id + ' v ' + pv.get(b).toFixed(1) + ' gorivo ' + (b.fuel == null ? '-' : b.fuel.toFixed(2)) + ' dmg ' + (b.dmg || 0).toFixed(2) + (b.pitWant ? ' pitWant' : '') + (b.inPit ? ' inPit' : '') + (b.pitG ? ' pitG' : '') + (b.wreck ? ' wreck' : '') + (b.flt ? ' okvara' : '') + (b.ty && b.ty.bw >= 0 ? ' guma' : '')
        + ' prečno ' + (a.q.d - b.q.d).toFixed(1) + ' prehiteva ' + (a.passing ? 1 : 0) + ' videl ' + (a.aiThreat === b ? 'da' : a.aiThreat ? 'drugega' : 'ne'));   // (RAZLAGA=1: vsak trd nalet posebej)
      K.naletov++; K.vsota += imp; K.najvec = Math.max(K.najvec, imp); if (imp >= HARD) { K.trdih++; K.spredaj += Math.max(0, pv.get(b)); }
    }
    if (k % 12 === 0) {   // (prehitevanja: zamenjave vrstnega reda po prevoženi poti)
      const run = cars.filter((c) => !c.finished && !c.inPit && !c.pitG && !(c.wreck && c.wreck.dnf));
      for (let i = 0; i < run.length; i++) for (let j = i + 1; j < run.length; j++) { const a = run[i], b = run[j], key = a.id + ':' + b.id, s = Math.sign(a.dist - b.dist), o = order.get(key);
        if (o && s && s !== o && Math.abs(a.dist - b.dist) < 30) { if (Math.min(a.vl, b.vl) > 20) K.prehitevanj++; else K.mimoPocasnih++; }
        if (s) order.set(key, s); }
    }
    if (cars.every((c) => c.finished || (c.wreck && c.wreck.dnf))) break;
  }
  const fin = cars.filter((c) => c.finished), ft = fin.map((c) => c.finishTime).filter((x) => x > 0).sort((a, b) => a - b);
  K.odstopov = cars.filter((c) => c.wreck && c.wreck.dnf).length; K.cilj = fin.length; K.zmagovalec = ft[0] || 0; K.srednji = ft[ft.length >> 1] || 0; K.sekund = k * SIM.DT;
  K.poskodbe = cars.reduce((s, c) => s + (c.dmg || 0), 0) / cars.length;
  tot.push(K);
  console.error('seme ' + seed + ': naletov ' + K.naletov + ' (trdih ' + K.trdih + ', največ ' + K.najvec.toFixed(1) + ' m/s), udarcev ' + K.udarcev + ', škoda ' + K.skoda.toFixed(2) + ', odstopov ' + K.odstopov + ', v cilju ' + K.cilj + ', zmagovalec ' + K.zmagovalec.toFixed(1) + ' s, prehitevanj ' + K.prehitevanj + ' (+' + K.mimoPocasnih + ' mimo počasnih)');
}
K = null;
const n = tot.length, sum = (f) => tot.reduce((s, r) => s + f(r), 0), avg = (f) => sum(f) / n;
console.log(tid + ', ' + laps + ' krogov, semena ' + seeds[0] + '–' + seeds[n - 1] + ' (' + n + ' dirk, 12 tekmecev)');
console.log('na dirko: naletov ' + avg((r) => r.naletov).toFixed(1) + ', trdih (≥ ' + HARD + ' m/s) ' + avg((r) => r.trdih).toFixed(1) + ', povprečna zapiralna ' + (sum((r) => r.vsota) / Math.max(1, sum((r) => r.naletov))).toFixed(1) + ' m/s, največja ' + Math.max(...tot.map((r) => r.najvec)).toFixed(1)
  + ' m/s, sprednji pri trdem naletu ' + (sum((r) => r.spredaj) / Math.max(1, sum((r) => r.trdih))).toFixed(1) + ' m/s');
console.log('na dirko: udarcev ' + avg((r) => r.udarcev).toFixed(0) + ', škoda ' + avg((r) => r.skoda).toFixed(2) + ' (povprečne poškodbe avta na koncu ' + (avg((r) => r.poskodbe) * 100).toFixed(1) + ' %), odstopov ' + avg((r) => r.odstopov).toFixed(2) + ', v cilju ' + avg((r) => r.cilj).toFixed(1) + ' od 13');
console.log('na dirko: prehitevanj ' + avg((r) => r.prehitevanj).toFixed(1) + ' (+' + avg((r) => r.mimoPocasnih).toFixed(1) + ' mimo počasnih), čas zmagovalca ' + avg((r) => r.zmagovalec).toFixed(1) + ' s, srednjega ' + avg((r) => r.srednji).toFixed(1) + ' s');
if (process.env.IZPIS === 'json') console.log(JSON.stringify(tot));
