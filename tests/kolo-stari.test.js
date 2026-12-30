// The wheel rule on the 11 older cars (the base models, no part table of their own: kaze, vortex, pico, strega, rally, p206, formula,
// lm, muscle, ev, truck) and the burning tyre under »Samo videz« (the user, 24. 12. 2026):
//  1. the player's older car loses a wheel by the same rule and the same marks as every other car (a tyre on fire at 80 %, or at a hit
//     of 2 % from 70 %; the next real knock takes its wheel, a big one two; the car stops, retires, the game is over): before, such a
//     car had no Car.wreck and so no rule. The wheel flies off as a piece (Race.debris), a repair puts it back. Not on the AI's cars,
//     not without the option, and a car that never reaches the marks drives bit for bit as before
//  2. damage »Samo videz« (1): a burning tyre does not change the grip (ktGrip's side share stays 1); damage on (2): KT.burn as before
//   node tests/kolo-stari.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { PROGA } = require('./lib/proga.js');   // the plain test circuit, chosen in one place
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const OLD = ['kaze', 'vortex', 'pico', 'strega', 'rally', 'p206', 'formula', 'lm', 'muscle', 'ev', 'truck'];
const ALL = C.MODELS.map(m => m.id), T = new C.Track(C.TRACKS.find(d => d.id === PROGA));
const model = (id) => C.MODELS.find(m => m.id === id);
const race = (id, o) => new C.Race(T, Object.assign({ numAI: 3, playerGrid: 1, laps: 3, playerModel: model(id), assist: 2, seed: 3, difficulty: 1, damage: 2, tyreRule: ALL, wheelRule: ALL }, o));
const withRnd = (seed, fn) => { const orig = Math.random; Math.random = seeded(1 + Math.floor(seed * 2654435761) % 2147483646); try { return fn(); } finally { Math.random = orig; } };
const setUp = (id, o) => { const r = race(id, o); r.start(); const P = r.player; P.vx = Math.cos(P.h) * 30; P.vz = Math.sin(P.h) * 30; return { r, P, W: P.wreck, K: P.kt }; };
function until(r, fn, s) {
  for (let t = 0; t < s; t += DT) { if (fn()) return t; const P = r.player; if (!r.isOut(P)) { P.inThr = 1; P.inBrk = 0; P.inSteer = 0; } r.step(DT); }
  return fn() ? s : Infinity;
}

// 0. the list: exactly these models have no part table (so this test covers each of them)
{
  const got = C.MODELS.filter(m => !m.parts).map(m => m.id);
  check('the 11 older cars: the models without a part table of their own', got.join() === OLD.join(), got.join(', '));
}

// 1. each of the 11: the rule, the same marks, the wheel off as a piece, the game over
for (const id of OLD) withRnd(7, () => {
  const { r, P, W, K } = setUp(id), L = P.m.len * 0.5, Wd = P.m.wid * 0.5, out = [];
  const ok0 = !!(W && W.rule && W.rule.kt) && r.cars.every(c => c.isPlayer || !(c.wreck && c.wreck.rule));
  // under 70 % a hard hit takes nothing; small knocks up to 80 %: the tyre catches fire exactly there, no wheel yet
  P.dmg = 0.5; C.applyDamage(P, 0.03, L, Wd); const early = K.hot >= 0 || W.nL;
  P.dmg = 0.6; let before = 0; while (P.dmg < 0.8) { C.applyDamage(P, 0.004, L, Wd); if (P.dmg < 0.8 && (K.hot >= 0 || W.nL)) before++; }
  const hot = K.hot, n0 = W.nL;
  C.applyDamage(P, 0.003, L, Wd); const kept = !W.nL;   // (a touch: the wheel stays)
  const d0 = r.debris.length; C.applyDamage(P, 0.009, -L, -Wd); r.step(DT);
  const name = C.WHEELS ? C.WHEELS[hot] : ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'][hot];
  const piece = r.debris.slice(d0).find(d => d.part === name && d.car === P.id);
  const off = W.nL === 1 && W.wl === 1 << hot && !!P.lost[name] && W.rule.burn === 2;
  const tOver = until(r, () => W.rule.over, 6);
  const ok = ok0 && !early && !before && hot >= 0 && !n0 && kept && off && !!piece && piece.r === P.m.rw && piece.wh !== 0 && tOver < 3 && W.dnf && P.speed < 0.6 && W.nL === 1;
  check(`${id}: the rule on the player's car only; no fire under 80 % by small knocks, the tyre burns at 80 %, a real knock takes that wheel (a piece on the road), the car stops, the game is over`, ok,
    `rule ${ok0}, early ${early}, before ${before}, hot ${hot}, off ${off}, piece ${!!piece}, over ${tOver.toFixed(2)} s`);
});

// 2. the same marks as a car with a part table (SOKOL): the same knocks, the same answer at each step
{
  const steps = (id) => withRnd(5, () => {
    const { P, W, K } = setUp(id), L = P.m.len * 0.5, out = [];
    P.dmg = 0.69; C.applyDamage(P, 0.021, L, 0); out.push([K.hot >= 0, W.nL]);     // under 70 %: nothing
    P.dmg = 0.7; C.applyDamage(P, 0.01, L, 0); out.push([K.hot >= 0, W.nL]);       // 70 %, an average knock: nothing
    P.dmg = 0.7; C.applyDamage(P, 0.021, L, 0); out.push([K.hot >= 0, W.nL]);      // 70 %, a hit of 2 %: on fire
    C.applyDamage(P, 0.005, L, 0); out.push([K.hot >= 0, W.nL]);                   // under a real knock: the wheel stays
    C.applyDamage(P, 0.03, L, 0); out.push([K.hot >= 0, W.nL]);                    // a big knock: two off
    return JSON.stringify(out);
  });
  const ref = steps('sokol'), dif = OLD.filter(id => steps(id) !== ref);
  check('the same marks as the SOKOL (70 % with a hit of 2 %, a real knock, a big knock: two wheels)', !dif.length && ref === '[[false,0],[false,0],[true,0],[true,0],[false,2]]', `${ref}${dif.length ? '; differ: ' + dif.join(', ') : ''}`);
}

// 3. the old wheel rule (a race without the tyre rule): the wheel off at 80 % at once, a hard hit two or more
withRnd(9, () => {
  const a = setUp('kaze', { tyreRule: undefined }), L = a.P.m.len * 0.5;
  a.P.dmg = 0.795; C.applyDamage(a.P, 0.012, L, 0); const one = a.W.nL;
  const b = setUp('truck', { tyreRule: undefined }); b.P.dmg = 0.85; C.applyDamage(b.P, 0.1, b.P.m.len * 0.5, 0);
  check('without the tyre rule: one wheel at 80 %, a hard hit over 80 % two or more', one === 1 && a.W.rule.burn === 2 && b.W.nL >= 2, `${one}, ${b.W.nL}`);
});

// 4. where the rule does not hold, an older car is as before: no wreck state at all
{
  const a = race('kaze', { wheelRule: undefined }), b = race('kaze', { wheelRule: ['sokol'] }), c = race('kaze', { damage: 0 }), d = race('kaze', { damage: 1, tyreRule: undefined }), e = race('kaze', { damage: 1 });
  const ai = race('sokol').cars.filter(x => !x.isPlayer && !x.m.parts);
  check('no rule (and no wreck state) without the option, for a car not listed, with damage off, »Samo videz« without the tyre rule; »Samo videz« with it: the rule (the picture only)',
    !a.player.wreck && !b.player.wreck && !c.player.wreck && !d.player.wreck && !!(e.player.wreck && e.player.wreck.rule) && ai.every(x => !x.wreck), `AI older cars ${ai.length}`);
}

// 5. a repair puts the wheel back (Race.repairCar), the save's list keeps no wheel (wreckOf)
withRnd(3, () => {
  const { r, P, W, K } = setUp('rally'), L = P.m.len * 0.5;
  P.dmg = 0.8; C.applyDamage(P, 0.004, L, 0); C.applyDamage(P, 0.01, L, 0); const off = W.nL, wl = W.wl;
  const w = C.wreckOf ? C.wreckOf(P) : null, kept = w && Array.isArray(w.lost) ? w.lost.filter(x => /^wheel/.test(x)).length : 0;
  r.repairCar(P);
  check('a repair: the wheel back on, nothing lost; the save keeps the wheel bits (state.wl), not a lost part', off === 1 && wl > 0 && !W.nL && !W.wl && !Object.keys(P.lost).some(x => /^wheel/.test(x)) && !kept, `off ${off}, after ${W.nL}`);
});

// 6. »Samo videz«: a burning tyre leaves the grip alone; damage on: KT.burn as before; the wheels' own shares the same in both
{
  const g = (damage) => { const s = setUp('sokol', { damage }); s.K.d[1] = 1; s.K.hot = 1; return Array.from(C.ktGrip(s.P)); };
  const g1 = g(1), g2 = g(2), o = setUp('kaze', { damage: 1 }); o.K.hot = 2; const go = C.ktGrip(o.P)[4];
  check('»Samo videz«: the burning tyre does not change the grip (side share 1); damage on: 0.62 as before; the four wheels\' shares the same', g1[4] === 1 && go === 1 && g2[4] === 0.62 && g1.slice(0, 4).join() === g2.slice(0, 4).join(), `videz ${g1[4]}, on ${g2[4]}`);
  // driven: the same car, the same inputs through a bend, a tyre burning or not: under »Samo videz« the same path to the bit
  const drive = (damage, hot) => withRnd(4, () => { const s = setUp('sokol', { damage, numAI: 0 }); if (hot) s.K.hot = 1; for (let t = 0; t < 1.2; t += DT) { const P = s.P; P.inThr = 0.7; P.inBrk = 0; P.inSteer = t < 0.6 ? 0.6 : -0.6; s.r.step(DT); } return [s.P.x, s.P.z, s.P.h, s.P.speed, s.K.hot].join(); });
  check('»Samo videz«, driven left and right (1.2 s, no contact): a burning tyre, the same path to the bit; damage on: another path (less side grip)', drive(1, true).replace(/,1$/, '') === drive(1, false).replace(/,-1$/, '') && drive(2, true).replace(/,1$/, '') !== drive(2, false).replace(/,-1$/, ''));
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
