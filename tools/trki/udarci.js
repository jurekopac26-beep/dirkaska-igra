#!/usr/bin/env node
'use strict';
// Koliko trkov zdrži avto (odločitev uporabnika 14. 12. 2026: v povprečju ~100, KOLIBRI ~150). Dirke kot v tools/trki/dirke.js
// (tests/lib/sim.js, stepRace: igralca vozi AI med 12 tekmeci, a kot neroden voznik: vsakih nekaj sekund za hip zavije s polnim plinom,
// kot igralec, ki zgreši ovinek ali zadene tekmeca; nad 60 % poškodb je avto popravljen), na vsaki progi po vrsti vsi izbrani avti; orodje posluša vsak udarec
// (Core.HITS.log) in izpiše povprečen surov udarec (HITS.avg je ta številka, v fiziki Nova HITS.avgN), povprečno škodo udarca po modelih in iz nje število
// udarcev do uničenja (1 / povprečna škoda udarca; »trk« = udarci istega avta manj kot 0,3 s narazen).
//   node tools/trki/udarci.js [proga,…|10] [sekund=120] [avto,…]
const path = require('path');
const { loadCore } = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'core.js'));
const SIM = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'sim.js'));
const C = loadCore();
const TEN = ['nring', 'spa', 'bathurst', 'chapman', 'montreal', 'sacalobra', 'izoard', 'killar', 'koli', 'zandvoort'];
const a2 = process.argv[2], ids0 = SIM.trackIds(C);
const ids = !a2 || a2 === '10' ? TEN.filter((t) => ids0.includes(t)).concat(ids0.filter((t) => !TEN.includes(t))).slice(0, 10) : a2 === 'vse' ? ids0 : a2.split(',');
const secs = +(process.argv[3] || 120), only = process.argv[4] ? process.argv[4].split(',') : null;
const by = new Map(), all = { n: 0, raw: 0, ev: 0, list: [] };
const PULSE = (process.env.SUNEK || '0.25,0.55,0').split(',').map(Number);   // (sunek volana: od, do sekund; 1 = s polnim plinom)
if (process.env.CV) C.setTest({ cv: +process.env.CV });   // (CV=6: Realistična, privzeta različica igre; brez: jedrova privzeta, Simulacija)
const FIZ = process.env.FIZ || SIM.PHYSICS;   // (FIZ=nova: fizika Nova; brez: klasična)
const SEME = +(process.env.SEME || 0);   // (drugo seme = druga vrsta dirk; IZPIS=json: na koncu še vrstica s seštevki po modelih, za umerjanje HITS.raw in HITS.rawN: tools/trki/umeri.js)
let now = 0;
C.HITS.log = (c, amt, k) => {
  if (amt <= 0) return;
  const id = c.m.id || c.m.name || "?", r = by.get(id) || { n: 0, raw: 0, dmg: 0, ev: 0, m: c.m }; by.set(id, r);
  const fresh = !(now - (c._ut == null ? -9 : c._ut) < 0.3); c._ut = now;
  r.n++; r.raw += amt; r.dmg += amt * k * (c.m.dmgK || 1); if (fresh) r.ev++;
  all.n++; all.raw += amt; all.list.push(amt); if (fresh) all.ev++;
};
// neroden voznik: AI, vsakih 3–8 s (svoja semenska vrsta, ne dirkina) za 0,25–0,55 s volan do konca v eno stran (SUNEK=od,do,plin)
function clumsy() {
  const rnd = SIM.seeded(4242 + SEME); let t1 = 6 + rnd() * 4, t2 = 0, st = 1;
  return (C2, race, k) => { const P = race.player, t = k * SIM.DT, stuck = P.stuckT > 3 || P.wrongT > 3;
    if (stuck) race.rescue(P);
    if (t >= t1 && !t2) { t2 = t + PULSE[0] + rnd() * (PULSE[1] - PULSE[0]); st = rnd() < 0.5 ? -1 : 1; }
    P.digitalSteer = false; C2.aiControl(P, race, SIM.DT);
    if (t2 && t < t2) { P.inSteer = st; P.digitalSteer = true; if (PULSE[2]) { P.inThr = 1; P.inBrk = 0; } }
    else if (t2) { t1 = t + 3 + rnd() * 5; t2 = 0; }
    return stuck; };
}
for (const tid of ids) {
  const cars = C.MODELS.filter((m) => !only || only.includes(m.id));
  {
    for (const pm of cars) {   // (vsak izbrani model enkrat za volanom; tekmeci so dirkini)
      Math.random = SIM.seeded(77 + SEME);
      const race = SIM.makeRace(C, tid, (C2, tt) => Object.assign(SIM.SETUPS.race.opts(C2, tt, FIZ), { playerModel: pm, laps: 99 }));
      const n = Math.round(secs / SIM.DT), drive = clumsy();
      for (let k = 1; k <= n; k++) { now = k * SIM.DT; for (const c of race.cars) { c.hitWall = 0; c.hitCar = 0; c.hitDebris = 0; if (c.dmg > 0.6) race.repairCar(c); } SIM.stepRace(C, race, k, drive); }
    }
  }
  console.error(tid, 'udarcev', all.n, 'trkov', all.ev, 'povp. surov', (all.raw / all.n * 100).toFixed(2) + ' %');
}
const rows = [...by.entries()].map(([id, r]) => ({ id, n: r.n, ev: r.ev, raw: r.raw / r.n, dmg: r.dmg / r.n, hits: r.n / r.dmg, crashes: r.ev / r.dmg, N: C.hitsOf(r.m) })).sort((a, b) => a.hits - b.hits);
console.log('proge: ' + ids.join(', ') + '; ' + secs + ' s na dirko');
console.log('avto'.padEnd(14) + 'udarcev'.padStart(8) + 'trkov'.padStart(7) + 'surov %'.padStart(9) + 'škoda %'.padStart(9) + 'udarcev do uničenja'.padStart(21) + 'trkov do uničenja'.padStart(19) + 'cilj'.padStart(6));
for (const r of rows) console.log(String(r.id || r.m.name || "?").padEnd(14) + String(r.n).padStart(8) + String(r.ev).padStart(7) + (r.raw * 100).toFixed(2).padStart(9) + (r.dmg * 100).toFixed(3).padStart(9) + r.hits.toFixed(0).padStart(21) + r.crashes.toFixed(0).padStart(19) + r.N.toFixed(0).padStart(6));
const tot = rows.reduce((s, r) => ({ n: s.n + r.n, ev: s.ev + r.ev, d: s.d + r.dmg * r.n }), { n: 0, ev: 0, d: 0 });
all.list.sort((a, b) => a - b);
const AVG = FIZ === 'nova' && +process.env.CV === 6 && C.HITS.avgN || C.HITS.avg;   // (tabela, po kateri igra v tej meritvi deli škodo)
console.log('skupaj: povprečen surov udarec ' + (all.raw / all.n * 100).toFixed(2) + ' %, srednji ' + (all.list[all.list.length >> 1] * 100).toFixed(2) + ' % (' + (AVG === C.HITS.avg ? 'HITS.avg ' : 'HITS.avgN ') + (AVG * 100).toFixed(1) + ' %), udarcev do uničenja ' + (tot.n / tot.d).toFixed(0) + ', trkov ' + (tot.ev / tot.d).toFixed(0)
  + '; povprečje po avtih ' + (rows.reduce((s, r) => s + r.hits, 0) / rows.length).toFixed(0));
if (process.env.IZPIS === 'json') console.log(JSON.stringify(Object.fromEntries([...by.entries()].map(([id, r]) => [id, { n: r.n, raw: r.raw, dmg: r.dmg, ev: r.ev }]))));
