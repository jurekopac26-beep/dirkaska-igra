// The cars' colours in a new profile (js/garage.js COLOR0, color0): every car keeps its own.
//  - the 56 cars from before 23. 12. 2026 have exactly the colours they had then, the eight added that day and the five trucks theirs; only graphite,
//    silver and grey are the lighter ones offered since (user 23. 12. 2026, barve-avtov-1622 = B: 16, 17, 18 for 4, 8, 9)
//  - every car of the garage (garaza.html) is written in the table, so a new car, the cheapest or the dearest, changes nobody's
//  - every colour of the garage is one of the game's (js/game.js PLAYER_COLORS, the same order), none black or very dark
//   node tests/garaza-barve.test.js
// @run 5 s
// @run with ^js/(garage|game|core)\.js$
// @run with ^js/cars/
// @run with ^garaza\.html$
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');
const LUMA_MIN = 80;   // (Rec.601, 0-255, as promet-barve.test.js)
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${!ok && detail ? ' — ' + detail : ''}`); };

// (indices into COLORS; a colour here changes only by the user's decision, a new car is added to NEW)
const OLD = {
  mravlja: 0, kolibri: 1, lisica: 2, raketa: 3, hrosc: 4, kuna: 5, miska: 6, jezek: 7, levs: 8, levk: 9, osa: 10, kaze: 0, sokol: 12, muscle: 6,
  vran: 14, tur: 15, ris: 0, vidra: 1, merjasec: 2, panter: 3, jastreb: 4, kozorog: 5, predsednik: 6, ev: 5, sakal: 8, gad: 9, medved: 10,
  modras: 11, jelen: 12, gozdar: 13, goljat: 14, kondor: 15, truck: 4, strelica: 1, rally: 1, tornado: 3, blisk: 4, superkombi: 5, perun: 6,
  zlatica: 7, pescenjak: 8, bizon: 9, titan: 10, orel: 11, tiger: 12, skobec: 13, lm: 2, mrmot: 15, formula: 0, lev: 1, kamen: 2, cisterna: 3,
  gams: 4, zrcalni: 5, zmaj: 6, skorpijon: 7,
};
const NEW = { mrozdirka: 10, sovadirka: 0, los4x4: 6, mamut: 3, nosorogmt: 10, slonmt: 10, hudournik: 8, srsen: 14 };
const TRUCKS = { avtovoz: 9, vetrnica: 10, hrast: 11, lastovka: 15, gasilec: 0 };   // (as in docs/slike/tovornjaki/)

const LIGHTER = { 4: 16, 8: 17, 9: 18 }, now = (k) => LIGHTER[k] != null ? LIGHTER[k] : k;

const src = fs.readFileSync(path.join(ROOT, 'js', 'garage.js'), 'utf8');
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not found: ' + a); return s.slice(i, j); };
// the garage's own lines: its colours, the order of its cars and each car's colour, for the models and prices given
const code = cut(src, 'const COLORS = [[', 'const model = (id)') + cut(src, 'const COLOR0 = {', 'const FREE =') + '\nreturn { COLORS, ORDER, COLOR0, color0 };';
const garage = (Core, MODELS, PRICE) => new Function('Core', 'MODELS', 'PRICE', code)(Core, MODELS, PRICE);

const Core = loadCore(path.join(ROOT, 'garaza.html')), PRICE = Core.CAREER.car, G = garage(Core, Core.MODELS, PRICE);
const wrong = (g, T) => Object.keys(T).filter(id => !g.ORDER.includes(id) || g.color0(id) !== now(T[id])).map(id => `${id}: ${g.color0(id)}, not ${now(T[id])}`);
check(`the ${Object.keys(OLD).length} older cars have their colours`, Object.keys(OLD).length === 56 && !wrong(G, OLD).length, wrong(G, OLD).join('; '));
check('the eight cars of 23. 12. 2026 have theirs', !wrong(G, NEW).length, wrong(G, NEW).join('; '));
check('the five trucks have theirs', !wrong(G, TRUCKS).length, wrong(G, TRUCKS).join('; '));
const none = G.ORDER.filter(id => !Object.prototype.hasOwnProperty.call(G.COLOR0, id));
check(`every car of the garage (${G.ORDER.length}) is written in COLOR0`, !none.length, none.join(', '));

for (const [what, price] of [['cheapest', 1], ['dearest', 1e9]]) {
  const g = garage(Core, Core.MODELS.concat({ id: 'novavto', cat: Core.CATS[0].id }), Object.assign({}, PRICE, { novavto: price }));
  const moved = G.ORDER.filter(id => g.color0(id) !== G.color0(id)), at = g.ORDER.indexOf('novavto');
  check(`a new car, the ${what}: nobody's colour changes`, at === (price === 1 ? 0 : g.ORDER.length - 1) && !moved.length, `place ${at}; ${moved.join(', ')}`);
}

const hex = (c) => '0x' + c.toString(16).padStart(6, '0'), luma = (c) => 0.299 * (c >> 16 & 255) + 0.587 * (c >> 8 & 255) + 0.114 * (c & 255);
const cols = G.COLORS.map(c => c[0]);
const game = (cut(fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8'), 'const PLAYER_COLORS = [', '];').replace(/\/\/.*/g, '').match(/0x[0-9a-f]{6}/gi) || []).map(Number);
check('the garage\'s colours are the game\'s, in the same order', cols.join() === game.join(), `${cols.map(hex)} / ${game.map(hex)}`);
const dark = G.ORDER.filter(id => { const c = cols[G.color0(id)]; return c == null || luma(c) < LUMA_MIN; });
check(`no car's colour is black or very dark (luma >= ${LUMA_MIN})`, !dark.length, dark.join(', '));
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
