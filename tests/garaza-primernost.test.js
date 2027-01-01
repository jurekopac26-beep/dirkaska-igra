// P2d (1. 1. 2027): podatki za veliki zaslon v garaži (js/garage3d.js): kateri pogon ima vozilo in za kaj je primerno (cesta, makadam, drift).
//   1. vsako vozilo ima znan pogon, napis v obeh jezikih in vsaj eno primernost, v stalnem vrstnem redu
//   2. merilo po podatkih vozila: terenske gume nikoli cesta, reli vedno makadam, sprednji pogon nikoli drift, nizka ocena drifta nikoli drift
//   3. po eno vozilo iz vsake skupine: natanko pričakovani napisi
//   node tests/garaza-primernost.test.js
// @run with ^js\/garage3d\.js$
const fs = require('fs'), path = require('path');
const C = require('./lib/core.js').loadCore();
const js = fs.readFileSync(path.join(__dirname, '../js/garage3d.js'), 'utf8');
const a = js.indexOf('const DRIVE_TX ='), b = js.indexOf('\n  }\n', js.indexOf('function goodFor(', a));
if (a < 0 || b < 0) { console.log('FAIL v js/garage3d.js ni DRIVE_TX ali goodFor'); process.exit(1); }
const nalozi = (Lang) => new Function('Lang', js.slice(a, b + 4) + ';return { DRIVE_TX, GOOD_TX, inLang, driveOf, goodFor };')(Lang);
const Z = nalozi({ cur: 'sl' }), EN = nalozi({ cur: 'en' });
let bad = 0; const check = (n, ok, d) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || !d ? '' : ' | ' + d)); };
const V = C.MODELS, red = Object.keys(Z.GOOD_TX), slabi = (f) => V.filter(M => !f(M, Z.goodFor(M))).map(M => M.id).join(', '), vsi = (n, f) => { const s = slabi(f); check(n, !s, s); };

check(`vozil je ${V.length}`, V.length >= 76);
vsi('znan pogon', (M) => ['FF', 'FR', 'MR', 'RR', 'AWD'].includes(M.drive));
vsi('napis pogona po gnani osi', (M) => Z.DRIVE_TX[Z.driveOf(M)][0] === (M.drive === 'FF' ? 'SPREDNJI POGON' : M.drive === 'AWD' ? 'POGON NA VSA ŠTIRI' : 'ZADNJI POGON'));
vsi('vsaj ena primernost, brez ponovitve, v stalnem vrstnem redu', (M, g) => g.length > 0 && g.join() === red.filter(k => g.includes(k)).join());
const napisi = [...Object.values(Z.DRIVE_TX), ...Object.values(Z.GOOD_TX)];
check('vsak napis slovensko in angleško, po izbranem jeziku', napisi.every(p => p.length === 2 && p[0] && p[1] && Z.inLang(p) === p[0] && EN.inLang(p) === p[1]), JSON.stringify(napisi));

vsi('terenske gume: makadam, nikoli cesta', (M, g) => !(M.loose >= 1.15) || g.includes('makadam') && !g.includes('cesta'));
vsi('navadne gume: cesta', (M, g) => M.loose >= 1.15 || g.includes('cesta'));
vsi('reli: makadam', (M, g) => M.cat !== 'reli' || g.includes('makadam'));
vsi('sprednji pogon ali ocena drifta pod 8: brez drifta', (M, g) => M.drive !== 'FF' && M.stats.drift >= 8 || !g.includes('drift'));
vsi('zadnji pogon z oceno drifta vsaj 8: drift', (M, g) => !/^(FR|MR|RR)$/.test(M.drive) || M.stats.drift < 8 || g.includes('drift'));

const PRICAKOVANO = { levs: 'F cesta', kuna: 'F cesta', lisica: 'R cesta', formula: 'R cesta', muscle: 'R cesta,drift', strelica: 'R cesta,drift', pescenjak: 'R makadam,drift', gozdar: 'R makadam,drift',
  ev: 'A cesta', vidra: 'A cesta,drift', zlatica: 'A cesta,makadam', rally: 'A cesta,makadam,drift', medved: 'A makadam', vran: 'A makadam,drift' };
for (const id in PRICAKOVANO) { const M = V.find(m => m.id === id), je = M ? Z.driveOf(M) + ' ' + Z.goodFor(M).join() : 'ni vozila'; check(`${id}: ${PRICAKOVANO[id]}`, je === PRICAKOVANO[id], je); }
console.log(bad ? `\n${bad} napak` : '\nVse v redu'); process.exit(bad ? 1 : 0);
