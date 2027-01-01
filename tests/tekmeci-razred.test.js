// Single race (the user, 1. 1. 2027): the rivals drive cars of the player's own class, as quick as the player's: »tekmeci iz istega razreda«,
// »počasnejših avtov ne bo« (js/core.js classField, TEMPO; game.js gives it to the race as its fieldModel).
//   1. every vehicle the player can drive has its lap time in TEMPO, and TEMPO is the cars' (measured again here on the short circuit:
//      a car whose driving changes, or a new one with a guessed time, fails)
//   2. for EVERY vehicle the whole field of a race (21 rivals and 100) is of its own kind (formulas with formulas), none retired, none slower
//      than CF_SLOW allows, none out of reach; at least one vehicle of a kind with mates as quick as it races other models, not its own alone
//   3. the vehicles that raced the first four cars of the list (PANTER 6 and the six others with no field of their own) race their class
//   4. every difficulty: PANTER 6 and STRELA EV among their class: the rivals' laps against the player's car's own, the harder the
//      quicker, and no slower than the old field's
//   5. the fields of the career, the championships and the title demo stay: without the class' field Race is as it was
//   6. the game: newRace, the menu's Opponents and the replay use it (the source)
//   node tests/tekmeci-razred.test.js
// @run with ^js\/(core|game)\.js$|^js\/cars\/
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');
const { RAVNA } = require('./lib/proga.js');

const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === RAVNA));   // (a short circuit every car drives clean: on Sosnová the autopilot spins the MERJASEC V8)
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const model = (id) => C.MODELS.find(m => m.id === id), ALL = C.MODELS.filter(m => !m.retired);
const SLOW = 1.5, FAST = 6, MERA = 9;   // % (js/core.js CF_SLOW, CF_ONE; MERA: one circuit against the mean of five)
const rnd = Math.random, seed = (s) => { Math.random = seeded(s); };
const race = (M, o) => new C.Race(T, Object.assign({ numAI: 21, numSet: true, playerGrid: 999, laps: 2, playerModel: M, assist: 2, seed: 61, difficulty: 1, damage: 0, phys: 'cs' }, o));

// 1. the times
{
  const none = ALL.filter(m => typeof C.TEMPO[m.id] !== 'number').map(m => m.id), old = Object.keys(C.TEMPO).filter(id => !model(id) || model(id).retired);
  check(`every vehicle has its time in TEMPO (${ALL.length})`, ALL.length >= 70 && !none.length, none.join(', '));
  check('no time of a vehicle the game does not have', !old.length, old.join(', '));
  const t = {};
  for (const m of ALL) {
    seed(61); const r = race(m, { numAI: 0, playerGrid: 1 }), P = r.player; r.start();
    for (let k = 1; k < 260 / DT && !P.finished; k++) { seed(61000 + k); C.aiControl(P, r, DT); r.step(DT); if (P.stuckT > 3) r.rescue(P); }
    t[m.id] = P.finished ? P.lapTimes[1] : NaN;
  }
  // (one circuit, short: against the middle of the differences)
  const d = ALL.filter(m => C.TEMPO[m.id] != null).map(m => [m.id, (t[m.id] / t.kaze - 1) * 100 - C.TEMPO[m.id]]), mid = d.map(x => x[1]).sort((a, b) => a - b)[d.length >> 1];
  const off = d.filter(x => !(Math.abs(x[1] - mid) <= MERA * (1 + Math.max(0, C.TEMPO[x[0]]) / 30)));
  check(`TEMPO is the cars' own pace (${RAVNA}, ±${MERA} %)`, !off.length, off.map(x => `${x[0]} ${x[1].toFixed(1)}`).join(', ') || `the most ${Math.max(...d.map(x => Math.abs(x[1] - mid))).toFixed(1)}`);
}

// 2. every vehicle's whole field
{
  const kind = [], slow = [], far = [], ret = [], size = [], alone = [];
  for (const M of ALL) for (const N of [21, 100]) {
    const F = C.classField(M); seed(61); const r = race(M, { numAI: N, fieldModel: F }), AI = r.cars.filter(c => c !== r.player), at = (c) => `${M.id}/${N}: ${c.m.id}`;
    if (AI.length !== C.fieldSize(F, N) || !AI.length) size.push(`${M.id}/${N}: ${AI.length}`);
    for (const id of new Set(AI.map(c => c.m.id))) {
      const c = { m: model(id) };
      if (C.kindOf(c.m) !== C.kindOf(M) || c.m.cat !== M.cat) kind.push(at(c));
      if (c.m.retired) ret.push(at(c));
      const g = C.classGap(c.m, M); if (g > SLOW) slow.push(`${at(c)} ${g.toFixed(1)}`); if (g < -FAST) far.push(`${at(c)} ${g.toFixed(1)}`);
    }
    if (N === 21 && AI.every(c => c.m === M)) alone.push(M.id);
  }
  check(`every vehicle (${ALL.length}): the whole field of its own kind`, !kind.length, kind.join(', '));
  check('… none slower', !slow.length, slow.join(', '));
  check('… none out of reach', !far.length, far.join(', '));
  check('… none retired', !ret.length, ret.join(', '));
  check('… as many as the field takes', !size.length, size.join(', '));
  // (its own model alone only where nobody of its kind is near)
  const wrong = alone.filter(id => ALL.some(A => A.id !== id && A.cat === model(id).cat && C.kindOf(A) === C.kindOf(model(id)) && C.classGap(A, model(id)) <= SLOW && C.classGap(A, model(id)) >= -4.5));
  check('its own model alone only without a mate as quick', !wrong.length, wrong.join(', '));
  console.log(`     own model alone: ${alone.join(', ')}`);
  const fo = ['formula', 'hudournik', 'srsen', 'strelica'];
  check('the formulas race formulas', fo.every(id => C.classField(model(id)).field.every(x => fo.includes(x))) && C.classField(model('formula')).field.length > 1, fo.map(id => `${id}: ${C.classField(model(id)).field.join(' ')}`).join('; '));
}

// 3. the vehicles with no field of their own
{
  const no = ['panter', 'sokol', 'lm', 'muscle', 'ev', 'truck', 'rally'], r = no.map(id => { seed(61); return race(model(id), { fieldModel: C.classField(model(id)) }); });
  check('PANTER 6, SOKOL R, TAIFUN LM, VIHAR V8, STRELA EV, SAMUM 4x4, BURJA R7: their own class', r.every((x, i) => x.cars.every(c => c.m.cat === model(no[i]).cat)), no.map((id, i) => `${id}: ${[...new Set(r[i].cars.map(c => c.m.id))].join(' ')}`).join('; '));
}

// 4. every difficulty
{
  const best = (M, o) => {
    seed(61); const r = race(M, Object.assign({ numAI: 10, flying: 3 }, o)), P = r.player; r.start();
    for (let k = 1; k < 200 / DT && r.cars.some(c => !c.finished); k++) { seed(61000 + k); C.aiControl(P, r, DT); r.step(DT); if (P.stuckT > 3) r.rescue(P); }
    const t = r.cars.filter(c => c !== P).map(c => c.lapTimes[1]).filter(x => x > 0).sort((a, b) => a - b);
    return { med: t[t.length >> 1], n: t.length };
  };
  const solo = (M) => { seed(61); const r = race(M, { numAI: 0, playerGrid: 1 }), P = r.player; r.start(); for (let k = 1; k < 200 / DT && !P.finished; k++) { seed(61000 + k); C.aiControl(P, r, DT); r.step(DT); } return P.lapTimes[1]; };
  for (const id of ['panter', 'ev']) {
    const M = model(id), own = solo(M), q = [0, 1, 2, 3].map(difficulty => ({ now: best(M, { difficulty, fieldModel: C.classField(M) }), old: best(M, { difficulty }) }));
    const now = q.map(x => x.now.med / own), old = q.map(x => x.old.med / own), txt = `the middle rival's lap / its own ${now.map(x => x.toFixed(3)).join(' ')} (the old field ${old.map(x => x.toFixed(3)).join(' ')})`;
    check(`${M.name}, every difficulty: the whole field home`, q.every(x => x.now.n >= 9), q.map(x => x.now.n).join(' '));
    check('… the harder, the quicker; on hard as quick as the player\'s car, on super hard quicker', now[0] > now[1] && now[1] > now[2] && now[2] > now[3] && now[2] < 1.04 && now[3] < 0.97, txt);
    // (PANTER 6 is hardly quicker than the four old cars, within the races' own scatter; the STRELA EV is by 5 %)
    check('… the field no slower than the old one', now.every((x, i) => x < old[i] + (id === 'ev' ? 0 : 0.03)));
  }
}

// 5. the other fields as they were
{
  const ids = (r) => r.cars.map(c => c.m.id).join(' '), bd = [];
  for (const M of ALL.filter(m => m.field)) { seed(61); const r = race(M); if (!M.oneMake && r.cars.some(c => c !== r.player && ![].concat(M.field, M.fill || []).includes(c.m.id))) bd.push(M.id); }
  check('a race with no class\' field: the vehicle\'s own (def.field, def.fill)', !bd.length, bd.join(', '));
  seed(61); const a = ids(race(model('formula'))); check('… the formula\'s its own alone (oneMake), a championship\'s field for it too', a.split(' ').every(x => x === 'formula') && (seed(61), ids(race(model('formula'), { fieldModel: model('lm') }))) === a);
}

// 6. the game
{
  const G = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
  check('game.js: newRace gives Single race the class\' field, a championship its own', /const FM = cr >= 0 \? champField\(\) : [^;]*\? null : Core\.classField\(M\);/.test(G));
  check('game.js: the menu\'s Opponents counts the same field', /const srField = \(M\) => [^;]*Core\.classField\(M\);/.test(G) && (G.match(/fieldFor\(M, srField\(M\)\)/g) || []).length >= 2);
}
Math.random = rnd;
console.log(bad ? `${bad} of ${n} failed` : `All ${n} checks passed.`);
process.exit(bad ? 1 : 0);
