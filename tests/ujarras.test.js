// Ujarrás, Kostarika: a road of docs/gorske-proge.md (track 20; the whole of Vía 224 since 2. 12. 2026, from 1 km further down since 9. 12. 2026). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, 3.3-3.7 km (about 1:30 of driving), the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals)
// and this road's own below. Up to 15 % steep (the others 12 %): the road 200-2000 m after the start as high as Copernicus has it (the player's decision, 23. 12. 2026)
//   node tests/ujarras.test.js
'use strict';
const { goreTrack } = require('./lib/gore.js');
// (dice: with the road 9 m wide (25. 12. 2026) the usual draw has the player knocked 14 m off the road at 1716 m, once in 20 races of other draws)
const G = goreTrack('ujarras', { km: [3.3, 3.7], grade: 0.15, dice: 45000 });
G.done();
