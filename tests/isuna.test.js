// Isuna, Butan: a short road of docs/gorske-proge.md (track 17). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, 3-4.2 km (the landmark's road: the chain bridge before the race's middle; extended 9. 12. 2026 through the village to the road bridge), a road up the valley without a sharp bend, the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals)
// (it has no checks of its own).
//   node tests/isuna.test.js
'use strict';
const { goreTrack } = require('./lib/gore.js');
const G = goreTrack('isuna', { km: [3, 4.2], valley: true });
G.done();
