// Katu-Jaryk: the colour of the gravel road (js/world-katu.js ktRoadLook, docs/proge/katu.md »Barva ceste«): the shared grey tone of js/render-cesta.js
// is swapped for the track's own warm one by the text of the shader's line, so that line must still be there, once, and come out warm.
//   node tests/katu-cesta.test.js
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const katu = read('js/world-katu.js'), cesta = read('js/render-cesta.js');
const M = /\.replace\('(diffuseColor\.rgb \*= uCqT\.rgb \*)', '([^']*)'\)/.exec(katu);
check('js/world-katu.js swaps the shared tone', !!M);
if (M) {
  check('js/render-cesta.js still has that line, once', cesta.split(M[1]).length === 2);
  const c = /uSe > 1\.5 \? uCqT\.rgb : vec3\( ([\d.]+), ([\d.]+), ([\d.]+) \)/.exec(M[2]);
  check('the winter keeps the shared tone', !!c);
  if (c) check('the tone is warm: red over green over blue', +c[1] >= +c[2] && +c[2] >= +c[3], c.slice(1).join(' '));
}
console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
