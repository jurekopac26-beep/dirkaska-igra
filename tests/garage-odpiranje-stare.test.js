// Garaža: vrata, pokrov motorja in šipe vrat pri starih karoserijah brez kita (js/garage-odpiranje-stare.js, 24. 12. 2026;
// docs/garaza-detajl.md, »Stare karoserije brez kita«). Brez brskalnika:
//  1. popis: pet vozil z vrati iz izreza (kaze, rally, muscle, ev, truck); pokrov iz izreza imajo kaze, rally in muscle, ev in truck
//     svojega (loftBonnet, zato tu nimata okvirja pokrova: sicer bi imela dva); prototip (lm: boka kupole, pokrov motorja kot
//     prej), enosed (formula: brez vrat, samo obloga motorja)
//  2. notranjost samo za garažo (tla, sedeža, armatura, volan): kvadri znotraj karoserije, barve nikoli črne; motorni prostor v okviru pokrova
//  3. kam sodi klik (at): točka na boku v območju vrat so vrata tiste strani, točka v okviru pokrova je pokrov
//  4. samo garaža: datoteka je v garaza.html med js/garage-odpiranje.js in js/garage3d.js; index.html, js/game.js in js/render.js je ne omenjajo;
//     kavlji v js/garage3d.js so na mestu
// Odpiranje na pravih karoserijah (bitno enako zaprto stanje, klici risanja, klik) preveri tests/browser/garage-odpiranje-stare.test.mjs.
//   node tests/garage-odpiranje-stare.test.js
// @run with ^js/garage-odpiranje-stare\.js$|^js/garage3d\.js$|^garaza\.html$
'use strict';
const fs = require('fs'), path = require('path');
const S = require('../js/garage-odpiranje-stare.js');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${!ok && detail ? ' — ' + detail : ''}`); };
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const Z_VRATI = ['kaze', 'rally', 'muscle', 'ev', 'truck'];

// 1. popis
check('popis: sedem starih karoserij', Object.keys(S.SPEC).sort().join() === ['ev', 'formula', 'kaze', 'lm', 'muscle', 'rally', 'truck'].join(), Object.keys(S.SPEC).join());
for (const id of Z_VRATI) { const P = S.popis(id); const loft = id === 'ev' || id === 'truck' || id === 'kaze';
  check(`${id}: vrata iz izreza, pokrov ${loft ? 'samo svoj (loftBonnet)' : 'iz izreza'}`, P.vrata === true && P.pokrov === true && P.kako === (loft ? 'loft' : 'izrez') && !!S.SPEC[id].hood === !loft, JSON.stringify(P)); }
check('lm: vrata sta boka kupole, pokrov motorja zadaj', S.popis('lm').vrata === true && S.popis('lm').pokrov === true && !S.SPEC.lm.hood, JSON.stringify(S.popis('lm')));
check('formula: brez vrat, samo obloga motorja', S.popis('formula').vrata === false && S.popis('formula').pokrov === true && S.cabin('formula') == null, JSON.stringify(S.popis('formula')));
check('peterice z drugo notranjostjo tu ni', !['nosorogmt', 'slonmt', 'los4x4', 'mrozdirka', 'mamut'].some(id => S.SPEC[id]));

// 2. notranjost
const temna = (h) => Math.max(h >> 16 & 255, h >> 8 & 255, h & 255) < 0x30;
for (const id of Z_VRATI.concat('lm')) {
  const D = S.SPEC[id].door, K = S.cabin(id);
  check(`${id}: okvir vrat je smiseln`, D.r[0] < D.r[1] && D.r[2] < D.r[3] && D.zm > 0 && D.zin >= D.zm - 0.5, JSON.stringify(D));
  const v = K.every(q => q.length === 7 && q[0] < q[1] && q[2] < q[3] && q[4] < q[5]);
  const zn = K.every(q => Math.max(Math.abs(q[4]), Math.abs(q[5])) <= D.zin + 1e-6 && q[2] >= 0.1 && q[3] <= (D.cb || D.r[3]) + (D.hr || 0.36) + 0.1);
  check(`${id}: notranjost: ${K.length} kvadrov znotraj karoserije, nič črnega`, K.length >= 12 && v && zn && !K.some(q => temna(q[6])), JSON.stringify(K.filter(q => temna(q[6]) || Math.max(Math.abs(q[4]), Math.abs(q[5])) > D.zin + 1e-6).slice(0, 2)));
  const G = S.boxes(K); check(`${id}: mreža notranjosti: 12 trikotnikov na kvader`, G.pos.length === K.length * 108 && G.nor.length === G.pos.length && G.col.length === G.pos.length, [G.pos.length, K.length].join(' '));
}
{ const R = { box: [1.0, 2.0, 0.3, 0.9, 0.7] }, B = S.bay(R), E = S.bay(Object.assign({ el: true }, R));
  check('motorni prostor v okviru pokrova, pod njegovim robom', B.length >= 6 && B.every(q => q[0] >= 1.0 && q[1] <= 2.0 && q[3] <= 0.9 && Math.abs(q[4]) <= 0.7 && Math.abs(q[5]) <= 0.7), JSON.stringify(B[0]));
  check('električni: pod pokrovom korito brez motorja', E.length > 0 && E.length < B.length, [E.length, B.length].join(' ')); }

// 3. klik
{ const D = S.SPEC.kaze.door, x = (D.r[0] + D.r[1]) / 2, y = (D.r[2] + D.r[3]) / 2, U = { __vd: { doorL: { stara: true }, doorR: { stara: true }, hood: { stara: true, box: [1.2, 2.0, 0.4, 0.8, 0.7] } } };
  check('klik na levi bok v območju vrat: leva vrata (levo je −z)', S.at('kaze', U, x, y, -D.zm) === 'doorL' && S.at('kaze', U, x, y, D.zm) === 'doorR');
  check('klik v okvir pokrova: pokrov; drugam: nič', S.at('kaze', U, 1.6, 0.7, 0) === 'hood' && S.at('kaze', U, -1.8, 0.5, 0) == null && S.at('formula', {}, 0, 0.5, 0.5) == null); }

// 4. samo garaža
{ const h = read('garaza.html'), a = h.indexOf('js/garage-odpiranje.js'), b = h.indexOf('js/garage-odpiranje-stare.js'), c = h.indexOf('js/garage3d.js');
  check('garaza.html: js/garage-odpiranje-stare.js med js/garage-odpiranje.js in js/garage3d.js', a > 0 && a < b && b < c);
  for (const f of ['index.html', 'js/game.js', 'js/render.js']) check(`${f}: datoteke ne omenja`, !/garage-odpiranje-stare|GarStare/.test(read(f)));
  const g = read('js/garage3d.js');
  for (const [ime, re] of [['winOf zgradi izrez', /GarStare\.build\(cv\.M\.id, U, p, \{/], ['hinged: stara vrata in pokrov', /return st \? stareLid\(cv, L, st, name\) : L;/], ['klik: partGuess', /GarStare\.at\(cv\.M\.id, U, q\.x, q\.y, q\.z\)/],
    ['notranjost in motor samo ob odprtju', /GarStare\.cabin\(/], ['obloga formule', /LID_OLD\.formula\.is = /], ['v dirki izgubljen pokrov se ne odpre', /name === 'hood' && cv\.v\.parts && cv\.v\.parts\.hood && !cv\.v\.parts\.hood\.visible\) return null;/],
    ['plošča iz dirke gre s pokrovom', /if \(hood\) pan\(th\);/], ['brez GarStare garaža dela naprej', /typeof GarStare !== 'undefined'/]])
    check(`js/garage3d.js: ${ime}`, re.test(g)); }

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
