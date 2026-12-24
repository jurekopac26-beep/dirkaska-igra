// The garage's data of a retired car on its heir (Core.heirGarage, B385, B432; the pages themselves in tests/browser/garaza-dirka.test.mjs):
//  - the heir's entry blank (only what a race makes, js/game.js careerAfter): the old car's fitted parts and number on it, its own paint
//    and wear kept (they may be the player's own); the parts bought of both
//  - an heir with anything of its own (a part fitted or bought, a number, stripes): its entry stays, only the parts bought are added
//  - a broken save's keys 'constructor' and '__proto__' among the parts: no error, no prototype touched
//  - the second time nothing changes
//   node tests/garaza-dedici.test.js
// @run 5 s
// @run with ^js/(core|garage|game)\.js$
'use strict';
const { loadCore } = require('./lib/core');
const Core = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const J = JSON.stringify, same = (a, b) => J(a) === J(b);
// (from the text of the save, as the game reads it; run twice, each time through the storage's text)
const run = (cars, gc) => { try { const a = J(Core.heirGarage(JSON.parse(`{"cars":${J(cars)},"garage":{"cars":${gc}}}`))), b = J(Core.heirGarage(JSON.parse(a))); return { c: JSON.parse(a).garage.cars, again: a === b, s: a }; } catch (e) { return { c: {}, err: String(e) }; } };
const OLD = { deli: { vzmeti: 16 }, color: 7, stripe: false, num: 42, cond: { clean: 0.5, body: 0.6, engine: 0.7 }, have: { vzmeti: [15, 16], krilo: [2] } };
const RACED = { deli: {}, color: 5, stripe: true, cond: { clean: 0.9, body: 0.95, engine: 0.98 }, have: {} };

for (const M of Core.MODELS.filter(m => m.retired)) {
  const id = M.id, h = Core.heirOf(M).id;
  const r = run([h], J({ [id]: OLD, [h]: RACED })), k = r.c[h];
  check(`${id}: its heir (${h}) only raced: the old car's fitted parts, number and bought parts on it, no old entry left; again the same`, !!k && same(k.deli, OLD.deli) && k.num === 42 && same(k.have, OLD.have) && !(id in r.c) && r.again, r.err || J(k));
  check(`${id}: its heir (${h}) only raced: its own paint, stripes and wear kept`, !!k && k.color === 5 && k.stripe === true && same(k.cond, RACED.cond), r.err || J(k));
}
for (const [what, own] of [['a part fitted', { deli: { krilo: 3 }, have: { krilo: [3] } }], ['a part bought, not fitted', { have: { krilo: [3] } }], ['a number', { num: 9 }], ['no stripes', { stripe: false }], ['stripes of its own colour', { sc: 2 }]]) {
  const E = Object.assign({}, RACED, own), r = run(['ris'], J({ vortex: OLD, ris: E })), k = r.c.ris || {}, rest = (o) => J(Object.assign({}, o, { have: 0 }));
  check(`an heir with ${what}: all of its own stays, the parts bought of both`, rest(k) === rest(E) && k.have.vzmeti.length === 2 && k.have.krilo.includes(2) && (!E.have.krilo || k.have.krilo.includes(3)) && r.again, r.err || J(k));
}
{ // two old cars of the same heir: the parts fitted of the one the player owns
  const r = run(['p206'], J({ pico: Object.assign({}, OLD, { deli: { krilo: 2 }, num: 7 }), p206: OLD, levs: RACED })), k = r.c.levs || {};
  check('two old cars of one heir: the parts and the number of the owned one', same(k.deli, OLD.deli) && k.num === 42 && r.again, r.err || J(k));
}
for (const key of ['constructor', '__proto__', 'toString']) {
  const r = run(['ris'], `{"vortex":{"deli":{"vzmeti":16,"${key}":2},"color":7,"have":{"vzmeti":[15],"${key}":[1]}}}`), k = r.c.ris;
  check(`a broken save with the key ${key} among the parts: read without an error, the rest kept; again the same`, !!k && k.color === 7 && k.deli.vzmeti === 16 && same(k.have.vzmeti, [15, 16]) && r.again, r.err || r.s);
}
check('no prototype touched', ({}).vzmeti === undefined && Object.keys(Object.prototype).length === 0 && !('includes' in {}));

console.log(`\n${n - bad} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
