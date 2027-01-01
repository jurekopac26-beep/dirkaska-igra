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
// (index 7: the road's own colour, what OpenStreetMap gives as its surface: asphalt only at 1492 m; index 5 »konec«: 2 where the map's way goes on beyond the drawn
// piece, so it runs out into the ground, 0 where it ends, the car park at 1492 m and the yard at 2612 m)
const grey = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b) < 0.05, track = ROADS.find(r => r[0] === 525);
check('surface: each side road its own colour, asphalt (grey) only at 1492 m, the others brown to sandy, a grassy middle on the track at 525 m',
  ROADS.every(r => Array.isArray(r[7]) && grey(r[7]) === (r[0] === 1492) && (r[0] === 1492 || r[7][0] > r[7][2])) && !!track && track[7].length === 6 && track[7][4] > track[7][3] && new Set(ROADS.map(r => r[7].join())).size === 5, ROADS.map(r => r[0] + ': ' + r[7].join('/')).join(', '));
check('ends: the roads the map leads on (525, 2846, 3062 m) run out into the ground, the others end', ROADS.every(r => r[5] === (r[0] === 1492 || r[0] === 2612 ? 0 : 2)), ROADS.map(r => r[0] + ':' + r[5]).join(' '));
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), a = html.indexOf('js/world-trebevic.js"'), b = html.indexOf('js/world-trebevic-obcestje.js"');
check('page: the roadside loads after the track\'s own world, whose hooks it wraps', a > 0 && b > a);
console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(bad ? 1 : 0);
