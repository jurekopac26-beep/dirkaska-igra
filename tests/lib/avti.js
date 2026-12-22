// AVTI=gad,bizon: only these cars (GitHub's quick round of a pull request that changes only the cars' own files, tests/run.js --related;
// docs/krog-testov.md »Samo en avto«): the tests that go over every car (deli, fleet, browser/garage) only over them; every car at night.
//   avti()            the cars of AVTI ([]: every car); an id with no js/cars/<id>.js is an error (a filter that left nothing would pass)
//   samoAvti(list)    a list of ids or models ({ id }) only with them; the whole list without AVTI
//   avtiIz(files, md) the cars of the changed files when they are only cars' own files and documents, otherwise [] (every car)
'use strict';
const fs = require('fs');
const path = require('path');

const CARS = path.join(__dirname, '..', '..', 'js', 'cars');
// (files more vehicles are made from: the traffic and its additions (<id>-x.js), the tanker and the mirror tanker, read with it)
const SKUPNI = ['promet', 'cisterna', 'zrcalni'];
const obstaja = (id) => /^[a-z0-9]+$/.test(id) && fs.existsSync(path.join(CARS, id + '.js'));

function avti() {
  const ids = (process.env.AVTI || '').split(',').map(s => s.trim()).filter(Boolean), tuji = ids.filter(id => !obstaja(id));
  if (tuji.length) throw new Error('AVTI: no js/cars/<id>.js: ' + tuji.join(', '));
  return ids;
}
function samoAvti(list) {
  const ids = avti();
  return ids.length ? list.filter(x => ids.includes(x && x.id !== undefined ? x.id : x)) : list;
}
function avtiIz(files, kodaMd = []) {
  const ids = [];
  for (const f of files) {
    if ((/\.md$/.test(f) || f.startsWith('docs/')) && !kodaMd.includes(f)) continue;
    const m = /^js\/cars\/([a-z0-9]+)\.js$/.exec(f);
    if (!m || SKUPNI.includes(m[1]) || !obstaja(m[1])) return [];
    ids.push(m[1]);
  }
  return ids;
}
// (cars with a file of their own that the garage's own sections use by name: tests/browser/garage.test.mjs, sections 3-9)
const V_GARAZI = ['kozorog', 'titan', 'merjasec'];
module.exports = { avti, samoAvti, avtiIz, V_GARAZI };
