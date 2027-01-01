// The semi-trailers' dents (Core.tlDents; P7, 1. 1. 2027): where a tank was struck and how hard, for its look alone.
//  - a knock on its side, its tail, its second tank: a dent there, on the box's outline; the tractor's damage and the trailer's own numbers untouched
//  - knocks at one place gather into one deeper dent; 200 knocks all round: never more than the cap, none deeper than the cap
//  - the damage off: none; a lightest touch: none; Popravi in the pits: none left, Nujno: shallow ones
//  - the dents are no part of the race: a race struck and one struck with its dents taken off after each knock go exactly the same
//   node tests/cisterna-poskodbe.test.js
// @run 20 s
// @run with ^js\/core\.js$|^js\/cars\/(cisterna|zrcalni)\.js$
'use strict';
const { loadCore } = require('./lib/core.js');
const S = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const H = require('./lib/handling.js')(C);
const nums = (T) => JSON.stringify(Object.keys(T).filter(k => typeof T[k] === 'number').sort().map(k => [k, T[k]]));
const rob = (T, d) => Math.abs(Math.abs(d.lx) - T.m.len / 2) < 1e-6 || Math.abs(Math.abs(d.lz) - T.m.wid / 2) < 1e-6;
for (const id of ['cisterna', 'zrcalni']) {
  const c = H.mkCar(id, { v: 0 }), TT = []; for (let T = c.tl; T; T = T.next) TT.push(T);
  check(`${id}: its trailers`, TT.length === (id === 'zrcalni' ? 2 : 1), String(TT.length));
  for (const [i, T] of TT.entries()) {
    const l = T.m.len / 2, w = T.m.wid / 2, p = nums(T), d0 = c.dmg, N = () => C.tlDents(T) || [];
    C.applyDamage(T, 0.2, 1, w); C.applyDamage(T, 0.2, -l, 0);
    check(`${id} ${i}: a knock on the side and one on the tail: two dents on its outline`, N().length === 2 && N().every(d => rob(T, d)) && N()[0].lz === w && N()[1].lx === -l, JSON.stringify(N()));
    const a0 = N()[0].amt; C.applyDamage(T, 0.2, 1.2, w); check(`${id} ${i}: again at the same place: one dent, deeper`, N().length === 2 && N().find(d => d.lz === w).amt > a0, JSON.stringify(N()));
    for (let k = 0; k < 200; k++) { const a = k * 2.399; C.applyDamage(T, 0.05 + (k % 7) * 0.06, Math.cos(a) * l, Math.sin(a) * w); }
    check(`${id} ${i}: 200 knocks all round: at most 16 dents, on the outline, none past the cap`, N().length > 4 && N().length <= 16 && N().every(d => rob(T, d) && d.amt <= 0.36 + 1e-9), `${N().length}, ${Math.max(...N().map(d => d.amt)).toFixed(3)}`);
    check(`${id} ${i}: the trailer's own numbers and the tractor's damage untouched`, nums(T) === p && c.dmg === d0);
    C.tlDentSet(T, []); C.applyDamage(T, 0.003, 0, w); check(`${id} ${i}: the lightest touch: none`, !C.tlDents(T));
    const m = c.dmgMode; c.dmgMode = 0; C.applyDamage(T, 0.3, 0, w); c.dmgMode = m; check(`${id} ${i}: the damage off: none`, !C.tlDents(T));
  }
}
// a race of six, the player's tanks knocked on the way: kept and taken off after each step the same race bit by bit; then the pits
for (const id of ['cisterna', 'zrcalni']) {
  const race = (off) => {
    const d = C.TRACKS.find(t => t.id === 'trebevic'), T0 = new C.Track(d), o = { numAI: 5, playerGrid: 99, playerModel: C.MODELS.find(m => m.id === id), laps: 99, assist: 2, phys: 'cs', seed: 3, difficulty: 1, damage: 1 };
    if (d.open) o.flying = 15;
    const orig = Math.random; Math.random = S.seeded(7);
    try { const r = new C.Race(T0, o), TT = []; r.start(); for (let T = r.player.tl; T; T = T.next) TT.push(T); let h = '';
      for (let k = 1; k <= 12 / S.DT; k++) { S.stepRace(C, r, k); if (k % 120 === 0) for (const [i, T] of TT.entries()) C.applyDamage(T, 0.15, i - k / 400, T.m.wid / 2); if (off) for (const T of TT) C.tlDentSet(T, []); if (k % 60 === 0) h += S.raceState(r) + TT.map(nums).join(); }
      return { r, TT, h }; } finally { Math.random = orig; } };
  const a = race(false), b = race(true), N = (q) => q.TT.map(T => C.tlDents(T) || []);
  check(`${id}: a race with the dents and one without: the same bit by bit`, a.h === b.h && N(a).every(l => l.length) && N(b).every(l => !l.length), N(a).map(l => l.length).join());
  a.r._mend(a.r.player, true); check(`${id}: Nujno: shallow dents left, no lamp out under them`, N(a).every(l => l.length && l.every(d => d.amt <= 0.045)), JSON.stringify(N(a).map(l => l.map(d => +d.amt.toFixed(3)))));
  a.r.repairCar(a.r.player); check(`${id}: Popravi: none left`, N(a).every(l => !l.length));
}
console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`); process.exit(bad ? 1 : 0);
