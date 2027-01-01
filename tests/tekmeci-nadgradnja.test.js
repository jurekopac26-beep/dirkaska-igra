// Single race (the user, 1. 1. 2027): an upgraded car gets rivals as much quicker, at every difficulty: they drive with the player's own upgrade
// levels and the effects of its parts (js/core.js fieldKit), while a stock car's race stays exactly as it was.
//   1. fieldKit: null for a stock car (no level, no part that gains), the levels and the gaining parts otherwise
//   2. a stock car: the race with the levels at 0 is the very same as with none given, step by step, at every difficulty
//   3. a fully upgraded PANTER 6 and STRELA EV, every difficulty: the rivals' laps shorter by about as much as the player's own, the
//      difficulties' order kept; with half the levels in between
//   4. the parts: their effects on the rivals, not their look; tyres wrong for the road stay the player's alone
//   5. the other fields (a career's, a championship's, plain): the rivals stock, whatever the player's car has
//   6. the game gives the same to qualifying's laps (the source)
//   node tests/tekmeci-nadgradnja.test.js
// @run with ^js\/(core|game|deli)\.js$|^js\/data\/deli\.js$|^js\/cars\/
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');
const { RAVNA } = require('./lib/proga.js');
for (const [f, n] of [['js/data/deli.js', 'DELI_DATA'], ['js/deli.js', 'DELI']]) (0, eval)(fs.readFileSync(path.join(ROOT, f), 'utf8') + `\n;globalThis.${n} = ${n};`);   // (the garage's parts, as the game has them)

const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === RAVNA));
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const model = (id) => C.MODELS.find(m => m.id === id), lv = (k) => ({ motor: k, gume: k, zavore: k, aero: k }), rnd = Math.random;
const race = (M, o) => { Math.random = seeded(61); return new C.Race(T, Object.assign({ numAI: 9, playerGrid: 999, laps: 2, playerModel: M, fieldModel: C.classField(M), assist: 2, seed: 61, difficulty: 1, damage: 0, phys: 'cs' }, o)); };
const rivals = (r) => r.cars.filter(c => c !== r.player);
const step = (r, k) => { Math.random = seeded(61000 + k); C.aiControl(r.player, r, DT); r.step(DT); if (r.player.stuckT > 3) r.rescue(r.player); };
const PM = model('panter');

// 1. fieldKit
{
  const K = C.fieldKit;
  check('fieldKit: a stock car, none', [[undefined, undefined], [lv(0), undefined], [lv(0), {}], [null, null]].every(a => K(...a) === null));
  check('… a part that gains nothing (a roof rack) is none', K(lv(0), { streha: 15 }) === null);
  check('… the levels; of a level\'s own parts only the tyres count beside them', K(lv(2)).upg.motor === 2 && !K(lv(2)).deli && K(lv(0), { turbo: 16 }) === null && !!K(lv(0), { gume: 16 }) && !!K(undefined, { turbo: 16 }));
  check('… the parts that gain, without those that do not', JSON.stringify(K(lv(0), { amortizerji: 15, streha: 15 }).deli) === '{"amortizerji":15}');
}

// 2. a stock car
{
  const off = [];
  for (let difficulty = 0; difficulty < 4; difficulty++) {
    const a = race(PM, { difficulty }), b = race(PM, { difficulty, playerUpg: lv(0), playerDeli: { streha: 15 } });
    if (rivals(b).some(c => c.upg || c.upgGrip)) off.push(`d${difficulty}: upg`);
    a.player.m = b.player.m;   // (the rack's own weight is the player's alone: the same car in both)
    a.player.I = b.player.I; a.start(); b.start();
    for (let k = 1; k < 25 / DT; k++) { step(a, k); step(b, k); }
    const d = rivals(a).findIndex((c, i) => { const e = rivals(b)[i]; return c.m !== e.m || c.dist !== e.dist || c.speed !== e.speed; });
    if (d >= 0) off.push(`d${difficulty}: rival ${d}`);
  }
  check('a stock car, every difficulty: the rivals\' race the very same (25 s, step by step)', !off.length, off.join(', '));
}

// 3. a fully upgraded car
const solo = (M, u) => { const r = race(M, { numAI: 0, playerGrid: 1, fieldModel: undefined, playerUpg: u }), P = r.player; r.start(); for (let k = 1; k < 200 / DT && !P.finished; k++) step(r, k); return P.lapTimes[1]; };
const med = (M, o) => {
  const r = race(M, Object.assign({ flying: 3 }, o)); r.start();
  for (let k = 1; k < 260 / DT && rivals(r).some(c => !c.finished); k++) step(r, k);
  const t = rivals(r).filter(c => c.finished).map(c => c.lapTimes[1]).sort((a, b) => a - b); return { med: t[t.length >> 1], n: t.length };
};
for (const id of ['panter', 'ev']) {
  const M = model(id), own = solo(M, lv(3)) / solo(M, lv(0)), q = [0, 1, 2, 3].map(difficulty => [0, 3].map(k => med(M, { difficulty, playerUpg: lv(k) })));
  const gain = q.map(([a, b]) => b.med / a.med), txt = `the player's lap ×${own.toFixed(3)}, the middle rival's ${gain.map(x => '×' + x.toFixed(3)).join(' ')}`;
  check(`${M.name}, upgraded to the end: its own lap shorter by 5-9 %`, own < 0.95 && own > 0.91, txt);
  check('… every difficulty: the whole field home, the rivals quicker by as much (±2,5 %)', q.every(x => x.every(y => y.n >= 7)) && gain.every(x => Math.abs(x - own) <= 0.025), txt);
  check('… the harder, the quicker, as with a stock car', [0, 1].every(j => q.every((x, i) => !i || x[j].med < q[i - 1][j].med)), q.map(x => x.map(y => y.med.toFixed(1)).join('/')).join(' '));
  if (id === 'panter') { const h = med(M, { difficulty: 1, playerUpg: lv(1) }).med; check('… a level of each: between the stock and the full', h < q[1][0].med && h > q[1][1].med, h.toFixed(1)); }
}

// 4. the parts
{
  const s = race(PM), a = race(PM, { playerDeli: { amortizerji: 15, zavore: 16, turbo: 16, gume: 13 } }), b = race(PM, { playerUpg: lv(0), playerDeli: { gume: 15 } });
  const S = rivals(s), A = rivals(a), B = rivals(b), lk = (c) => JSON.stringify([c.deli || null, c.dLower || 0, c.dTint || 0, c.color]);
  check('the parts: the rivals\' grip, brakes and power as the player\'s', A.every((c, i) => c.arc.amax > S[i].arc.amax * 1.05 && c.brakeG > S[i].brakeG * 1.25 && c.m.kw > S[i].m.kw * 1.2));
  check('… their look their own', A.every((c, i) => lk(c) === lk(S[i])) && B.every((c, i) => lk(c) === lk(S[i])));
  check('… slicks: quicker on the dry; in the rain the rivals lose nothing by them', b.player.dTy.dry > 1 && b.player.dTy.wet < 1 && B.every(c => c.dTy.dry === b.player.dTy.dry && c.dTy.wet === 1));
}

// 5. the other fields
{
  const o = { playerUpg: lv(3), playerDeli: { amortizerji: 15 } };
  check('a race with no class\' field (career, championship, title): the rivals stock', [undefined, model('tiger')].every(fieldModel => rivals(race(PM, Object.assign({ fieldModel }, o))).every(c => !c.upg && !c.upgGrip)));
}

// 6. the game
{
  const G = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8');
  check('game.js: qualifying\'s laps in a Single race with the same equipment as the race', /aiOrder: \[G\.k\][^\n]*playerUpg: Q\.fm && Q\.fm\.razred \? upgOf\(Q\.pm\.id\) : undefined, playerDeli: Q\.fm && Q\.fm\.razred \? ucinkiOf\(Q\.pm\.id\) : undefined/.test(G));
}
Math.random = rnd;
console.log(bad ? `${bad} of ${n} failed` : `All ${n} checks passed.`);
process.exit(bad ? 1 : 0);
