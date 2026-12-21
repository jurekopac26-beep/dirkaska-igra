// Trebević: the roads of the map that meet this one (def.stranske, OpenStreetMap through tools/cesta/izvoz.py) are for the look only: the
// track's model the same without them, each road from its mouth at most ~70 m into the land, on the asphalt's edge at one end. The roadside's
// own file (js/world-trebevic-obcestje.js) loaded after the track's world; what it builds: tests/browser/trebevic-obcestje.test.mjs.
//   node tests/trebevic-obcestje.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'trebevic'), T = new C.Track(def), T0 = new C.Track(Object.assign({}, def, { stranske: undefined }));
const same = ['px', 'pz', 'hy', 'nx', 'nz', 'bl', 'br'].every(k => T0[k].length === T[k].length && T0[k].every((v, i) => v === T[k][i]));
const ROADS = def.stranske || [];
const len = ROADS.map(r => { let l = 0; for (let k = 2; k + 1 < r[6].length; k += 2) l += Math.hypot(r[6][k] - r[6][k - 2], r[6][k + 1] - r[6][k - 1]); return l; });
check('road: five side roads from OpenStreetMap, only for the look: the model the same without them', ROADS.length === 5 && same, `${ROADS.length} roads`);
check('road: each at most ~70 m into the land', len.every(l => l > 5 && l < 70), len.map(l => l.toFixed(0)).join(', ') + ' m');
const mouth = ROADS.map(r => { let b = 1e9; for (let i = 0; i < T.N; i++) b = Math.min(b, Math.hypot(T.px[i] - r[6][0], T.pz[i] - r[6][1])); return b; });
check('road: each begins at the road', mouth.every(d => d < 5), mouth.map(d => d.toFixed(1)).join(', ') + ' m from the centre line');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), a = html.indexOf('js/world-trebevic.js"'), b = html.indexOf('js/world-trebevic-obcestje.js"');
check('page: the roadside loads after the track\'s own world, whose hooks it wraps', a > 0 && b > a);
console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(bad ? 1 : 0);
