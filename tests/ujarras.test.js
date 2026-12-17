// Ujarrás, Kostarika: a road of docs/gorske-proge.md (track 20; the whole of Vía 224 since 2. 12. 2026, from 1 km further down since 9. 12. 2026). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, 3.3-3.7 km (about 1:30 of driving), the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals)
// and this road's own below.
//   node tests/ujarras.test.js
'use strict';
const { goreTrack } = require('./lib/gore.js');
const G = goreTrack('ujarras', { km: [3.3, 3.7] });
G.done();
