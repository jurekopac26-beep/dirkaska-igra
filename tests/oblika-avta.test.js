// The shape of a car (29. 11., docs/zatikanje-start.md; Core only, no browser). Every car carries the same keys in the same order from its
// constructor to the end of the race: the Car constructor (js/core.js) declares every key a car ever gets (the conditional and the later ones
// first, as a number and then undefined), nothing adds a key to a car afterwards and nothing deletes one. So the cars of a field share one hidden class in the
// JavaScript engine and the physics and the rivals' driving stay in their fast, optimised form with many cars on the road. With the keys added
// here and there, in different orders and to some cars only (on main a new car came in 12 orders of keys), a car's step in a field of 22 or
// 101 cars cost about twice as much in the browser (13-31 µs by the field's mix of cars against 7-12 now, 1.3 to 2.6 times over the races
// measured; a lone car's step is too short to time the same way): one of the reasons a race answered more slowly than a time trial.
// And the first value of a key (check 8): a key that ever holds a number is first written as a number. The browser's engine keeps a field that
// has held nothing but null, undefined, a flag or an object as a field of objects; a number worked out in optimised code and stored into it
// later is checked on the way, a whole one (0 is one) fails, the code is thrown away and built again the same, over and over. Chromium did
// that to the whole step of a car's physics once all the cars had the one shape (stepCS at `this.csKs += …`: 89 times in a 30-s race, a
// car's step about 2.5 times as dear as now; not on main, where the cars' shapes differed; node has no such tier and never showed it). The
// browser's own look for such loops: tools/razveljavitve.mjs.
// And the kind of number (checks 9 and 10): a key whose first value is a whole number is a field of small integers to the engine, and the first
// number stored into it that is not one (a fraction, -0, NaN, an infinity, a whole number from 2^30 on) re-makes the car's hidden class from
// that key to the last: every car moves to the new class and the optimised code that knew the old one is thrown away and built again. Before
// 29. 11. the first race after the page loaded did that 77 times, key by key. So the Car constructor writes the keys that hold fractions with
// NaN first and with their real first value after it: check 1 sees that no NaN is left in a new car, check 9 names a key that is an integer
// field and gets another number (in the constructor under any option, or in any car at any step of the races below), and check 10 asks the
// engine itself: a car built before the races and never touched, whose class must still be the current one after each of them. Check 9 sees a
// value only at the end of a step and both only what these races get to: a key they name goes to the NaN lines of the Car constructor.
// A check failing here names the keys. A key added to a car somewhere (core.js, game.js, render.js, a fun mode, a mission): add it to the list
// at the top of the Car constructor. A `delete` of a car's key: set the key to undefined instead (and test it with === undefined, not `in`).
// The browser's side (the keys of the drawing, the sound and the screen): tests/browser/quick.test.mjs (Spa, 31 cars).
//   node tests/oblika-avta.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const track = (id) => new C.Track(C.TRACKS.find(d => d.id === id));
const NEW = Object.keys(new C.Car(C.MODELS[0], { id: 0 })), NEWS = NEW.join(), IN = new Set(NEW), NUM = new Set();   // NUM: the keys seen holding a number
// the engine's own word on a car's class (check 10): 0 while the class of the object is the current one, the object itself once its class had been
// re-made (the call also moves it to the new one, so every question stands on its own). PROBE is never written to after this line.
let mig = null;
try { require('v8').setFlagsFromString('--allow-natives-syntax'); mig = new Function('o', 'return %TryMigrateInstance(o)'); mig({}); } catch (e) { mig = null; }
const PROBE = new C.Car(C.MODELS[0], { id: 0 }), REMADE = [];
const asked = (after) => { if (mig && mig(PROBE) !== 0) REMADE.push(after); };
// what is wrong with a car's keys against a new car's ('' = nothing): the keys added, the keys gone, or only their order
const diff = (c) => {
  const k = Object.keys(c); if (k.join() === NEWS) return '';
  const has = new Set(k), add = k.filter(x => !IN.has(x)), gone = NEW.filter(x => !has.has(x));
  if (add.length || gone.length) return [add.length ? 'added: ' + add.join(' ') : '', gone.length ? 'gone: ' + gone.join(' ') : ''].filter(Boolean).join('; ');
  return 'another order, from ' + k.find((x, i) => x !== NEW[i]) + ' (a key deleted and set again?)';
};
// every car of a race: the field, the safety car, the police
const all = (r) => r.cars.concat(r.fl && r.fl.sc && r.fl.sc.car ? [r.fl.sc.car] : [], r.pol && r.pol.cars ? r.pol.cars : []);
// a race driven for `secs` (the player's car by the rivals' driving), its cars looked at on the grid, every second and at the end
function run(name, r, secs, at) {
  const P = r.player, orig = Math.random, bads = new Map(); let most = 0;
  const look = () => { const L = all(r); most = Math.max(most, L.length); for (const c of L) { const d = diff(c); if (d && !bads.has(d)) bads.set(d, c.name || 'car ' + c.id); for (const k of NEW) if (typeof c[k] === 'number') NUM.add(k); } };
  look(); r.start(); look(); ints(all(r), name, 0);
  const K = Math.round(secs / DT);
  for (let k = 1; k <= K; k++) {
    Math.random = seeded(4000 + k); if (P) C.aiControl(P, r, DT); if (at && at.drive) at.drive(r, k); r.step(DT);
    if (at && at.k === k) at.f(r); if (at && at.each) at.each(r, k);
    ints(all(r), name, k);
    if (k % 120 === 0) look();
  }
  Math.random = orig; look(); asked(name);
  const far = Math.max(...r.cars.map(c => c.dist));
  check(`${name}: every car with a new car's keys in their order, from the grid on (${most} cars, ${secs} s)`, !bads.size && far > 50,
    bads.size ? [...bads].slice(0, 4).map(([d, who]) => `${who}: ${d}`).join(' | ') : far > 50 ? '' : 'the race did not run: ' + r.state + ', ' + far.toFixed(0) + ' m');
}

const OPTS = [{ id: 1 }, { id: 2, isPlayer: true, upg: { motor: 2, gume: 2, zavore: 2, aero: 2 }, assist: 0 }, { id: 3, phys: 'nova' }, { id: 4, skill: 0.7, laneBias: 0.3, color: 0x2244aa },
  { id: 5, deli: { krilo: 16, platisca: 15, zavore: 16 }, setup: { wing: 2, gear: 0 }, name: 'Rival' }, { id: 6, phys: 'nova', slide: true, net: true, upg: { motor: 1, gume: 0, zavore: 1, aero: 0 }, deli: { krilo: 16 } }];
// 1. the constructor: one order whatever the model and the options (the upgrades, the other physics, a rival's own)
{
  const orders = new Set(), nan = new Set();
  for (const m of C.MODELS) for (const o of OPTS) { const c = new C.Car(m, o); orders.add(Object.keys(c).join()); for (const k of NEW) if (Number.isNaN(c[k])) nan.add(k); }
  check(`a new car: one order of keys for every model and option (${C.MODELS.length} models, ${OPTS.length} options, ${NEW.length} keys)`, orders.size === 1 && orders.has(NEWS), orders.size + ' orders');
  check('a new car: no key left at NaN, the constructor\'s first value of the keys that hold fractions', !nan.size, [...nan].slice(0, 12).join(' '));
  asked('the constructor (every model and option)');
}

// The constructor's writes, every one of them in its order, seen through a prototype that catches every new key of a throwaway car (the key
// becomes a getter and a setter there, so the later writes are seen too; another prototype is another class to the engine, so these cars do
// not touch the class of the real ones). For check 8 the first value of every key; for check 9 the keys the constructor leaves as fields of
// small integers (INT) and the ones it already stores another number into (MIX: in one car, or a whole number under one option and another
// number under another).
const small = (v) => Number.isInteger(v) && !Object.is(v, -0) && v >= -(2 ** 30) && v < 2 ** 30;   // (the browser's small integer: 31 bits)
const kinds = new Map(), INT = new Set(), MIX = new Map(), NOTINT = new Map(), FRAC = new Map(); let built = true;
{
  let W = null;
  const note = (k, v) => { let a = W.get(k); if (!a) W.set(k, a = []); a.push(v); };
  function Seen() {}
  Seen.prototype = new Proxy(C.Car.prototype, { set(t, k, v, recv) {
    if (k in t) return Reflect.set(t, k, v, recv);
    let val = v; note(k, v);
    return Reflect.defineProperty(recv, k, { get: () => val, set: (x) => { val = x; note(k, x); }, enumerable: true, configurable: true });
  } });
  for (const m of C.MODELS) for (const o of OPTS) {
    W = new Map(); const c = Reflect.construct(C.Car, [m, o], Seen), who = `${m.id}, option ${OPTS.indexOf(o) + 1}`;
    built = built && Object.keys(c).join() === NEWS;
    for (const k of NEW) if (typeof c[k] === 'number') NUM.add(k);
    for (const [k, vs] of W) {
      if (!kinds.has(k)) kinds.set(k, new Set()); kinds.get(k).add(typeof vs[0] === 'number' ? 'a number' : vs[0] == null ? String(vs[0]) : typeof vs[0]);
      let st = '';   // the field as this car alone leaves it: '' not written, 'int' small integers only, 'num' numbers, 'any' anything
      for (const v of vs) {
        if (typeof v !== 'number') st = 'any';
        else if (st !== 'any' && !small(v)) { if (st === 'int' && !MIX.has(k)) MIX.set(k, `${v} after a whole number in the constructor (${who})`); if (!NOTINT.has(k)) NOTINT.set(k, `${v} (${who})`); st = 'num'; }
        else if (st === '') st = 'int';
      }
      if (st === 'int') INT.add(k);
    }
  }
  for (const k of INT) if (NOTINT.has(k) && !MIX.has(k)) MIX.set(k, `a whole number only in one car (its model or option), ${NOTINT.get(k)} in another`);
}
// the integer keys of every car of a race, at every step: one that holds a number that is no small integer (named once, with the car and the time)
let LIVE = [], odd = () => '';
const live = (keys) => { LIVE = keys; odd = new Function('c', 'small', LIVE.map(k => `{ const v = c[${JSON.stringify(k)}]; if (typeof v === 'number' && !small(v)) return ${JSON.stringify(k)}; }`).join(' ') + ' return "";'); };
const ints = (L, name, k) => { for (const c of L) for (let key = odd(c, small); key; key = odd(c, small)) { FRAC.set(key, `${c[key]} (${c.name || 'car ' + c.id}; ${name.split(' (')[0]}, ${(k * DT).toFixed(2)} s)`); live(LIVE.filter(x => x !== key)); } };
live([...INT].filter(k => !MIX.has(k)));

const base = { playerModel: C.MODELS[0], playerUpg: { motor: 0, gume: 0, zavore: 0, aero: 0 }, assist: 2, difficulty: 1, damage: 2, phys: 'cs', laps: 3,
  compounds: true, flags: true, chars: true, slip: true, faults: true, radio: true, champ: true };
const race = (id, o) => new C.Race(track(id), Object.assign({}, base, o));

// 2. the crowd: 100 rivals from the flying start, the safety car out on the way
run('the crowd (Spa, 100 rivals, the flying start; the safety car out after 8 s)', race('spa', { numAI: 100, playerGrid: 999, flying: 3, seed: 1, tyres: true }), 14,
  { k: Math.round(8 / DT), f: (r) => r._scOut(r.order.find(c => !c.finished)) });
// 3. a race from the grid with everything on: tyres and fuel, the strategies, the rain
run('a race from the grid (the Red Bull Ring, 21 rivals: tyres, fuel, strategies, rain)', race('rbring', { numAI: 21, playerGrid: 11, seed: 2, tyres: true, fuel: true, strat: true, rain: 1 }), 25);
// 4. the other physics
run('the other physics (Spa, 5 rivals)', race('spa', { numAI: 5, playerGrid: 3, seed: 4, phys: 'nova', tyres: true }), 10);
// 5. the open road: the duel in traffic, the run from the police
run('the duel in traffic (Caracoles)', race('caracoles', { numAI: 1, playerGrid: 2, laps: 1, seed: 3, traffic: true }), 15);
run('the run from the police (Caracoles)', race('caracoles', { numAI: 0, playerGrid: 1, laps: 1, seed: 11, police: true }), 25);
// 6. alone, as in a time trial
run('a time trial (Pikes Peak)', race('pikes', { numAI: 0, playerGrid: 1, laps: 1, seed: 3, timeTrial: true }), 10);

// 6b. a truck with its semi-trailer into the barrier in Realistična (cv 6; trki/c5-prikolica): a touch of the rig leaves its mark on the tractor
// (tlK, Race._tlStep: the slide after a touch, Core krSl), a key the car has from its constructor like every other (before 23. 12. the race
// added it at the first touch: one key more than a new car's, another class). The player's rig is steered into the barrier for 5 s; the
// scene counts only if the mark was really set, and the engine is asked whether the rig still has the class of a new car.
{
  const RIG = C.MODELS.find(m => m.trailer && !m.trailer.next) || C.MODELS.find(m => m.trailer), nm = 'a truck with its semi-trailer into the barrier, Realistična (Spa, 3 rivals)';
  let same = null, mark = 0, hit = 0, cls = null;
  try { same = new Function('a', 'b', 'return %HaveSameMap(a, b)'); same({}, {}); } catch (e) { same = null; }
  C.setTest({ cv: 6 });
  try {
    const r = race('spa', { playerModel: RIG, numAI: 3, playerGrid: 1, seed: 5 }), P = r.player;
    run(nm, r, 16, { drive: (r, k) => { const t = k * DT; if (t >= 6 && t < 11) { P.inSteer = 1; P.inThr = 1; P.inBrk = 0; P.inHand = 0; P.digitalSteer = true; } else P.digitalSteer = false; },
      each: () => { if (P.tlK > 0) mark++; if (P.hitWall > 0 || (P.tl && P.tl.hitWall > 0)) hit++; } });
    cls = same ? same(P, new C.Car(C.MODELS[0], { id: 0 })) : null;
  } finally { C.setTest(null); }
  check(`${nm}: the rig touches the barrier, carries the mark of the touch (tlK) and still has the class of a new car (the engine's own word)`, !!RIG && hit > 0 && mark > 0 && cls === true,
    !RIG ? 'no model with a trailer' : `${RIG.id}: ${hit} steps with a knock, ${mark} with the mark` + (cls === true ? '' : cls === false ? '; another class than a new car\'s' : '; this node does not answer (%HaveSameMap): run the test with the node of the tests (22)'));
}

// 7. no `delete` of a car's key in the game's code (a deleted key drops the car's object to the engine's slow form; the checks above see it
// only where the race gets there: a roll, a replay). By the names the cars go under; a hit that is no car: name it otherwise.
{
  const ROOT = process.env.GAME_ROOT || path.join(__dirname, '..'), JS = path.join(ROOT, 'js'), hits = [];
  const files = ['core.js', 'game.js', 'render.js', 'sfx.js', 'net.js'].concat(...['zabava', 'missions'].map(d => fs.existsSync(path.join(JS, d)) ? fs.readdirSync(path.join(JS, d)).filter(f => f.endsWith('.js')).map(f => d + '/' + f) : []));
  for (const f of files) {
    if (!fs.existsSync(path.join(JS, f))) continue;
    fs.readFileSync(path.join(JS, f), 'utf8').split('\n').forEach((ln, i) => {
      for (const m of ln.matchAll(/\bdelete\s+(?:this|c|car|P|X|pl|player|rival|me|sc)\.([A-Za-z_$][\w$]*)(?![\w$.[(])/g)) if (IN.has(m[1])) hits.push(`${f}:${i + 1} ${m[0]}`);
    });
  }
  check(`no delete of a car's key in the game's code (${files.length} files)`, !hits.length, hits.slice(0, 5).join(' | '));
}

// 8. the first value of every key that holds a number anywhere above is a number (see the head of the file; the constructor's first writes
// from the pass above). A key failing here: add it to the last line of the list at the top of the Car constructor (the keys written as a
// number first and as undefined right after), or, if it holds fractions, to the NaN lines below that list.
{
  const wrong = [...NUM].filter(k => !kinds.has(k) || [...kinds.get(k)].some(x => x !== 'a number'));
  check(`every key that holds a number is first written as a number (${NUM.size} of ${NEW.length} keys hold one in the races above)`, built && !wrong.length,
    built ? wrong.slice(0, 12).map(k => `${k}: first ${kinds.has(k) ? [...kinds.get(k)].join('/') : 'not written by the constructor'}`).join(' | ') : 'the car looked at is not built as a car is');
}

// 9. a key the constructor leaves as a field of small integers never gets another number (see the head of the file): not in the constructor
// under any option and not in any car at any step of the races above. A key named here: add it to the NaN lines of the Car constructor.
{
  const wrong = [...MIX].concat([...FRAC]);
  check(`no key that is a field of small integers gets another number (${INT.size} such keys, looked at on every car at every step above)`, built && !wrong.length,
    built ? wrong.slice(0, 8).map(([k, d]) => `${k}: ${d}`).join(' | ') + (wrong.length ? ' — add ' + (wrong.length > 1 ? 'them' : 'it') + ' to the NaN lines of the Car constructor' : '') : 'the car looked at is not built as a car is');
}

// 10. the engine's own word: the class of a car built before everything above and never touched is still the current one after the constructor's
// run over every model and option and after each of the races (asked after each: a class re-made in one race does not hide the next one's).
// Failing with check 9 passing: a value check 9 does not see (written and overwritten within a step); the engine's record names the key:
// node --log-maps, its Deprecate events (docs/zatikanje-start.md, »29. 11.«). No answer from the engine is a failure, not a pass.
check('the class of a car built before the races is still the current one after each of them (the engine\'s own word)', !!mig && !REMADE.length,
  !mig ? 'this node does not answer (%TryMigrateInstance): run the test with the node of the tests (22)' : REMADE.length ? 're-made during: ' + REMADE.join(' | ') : '');

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
