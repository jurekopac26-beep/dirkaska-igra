// Koli, Finska: a short road of docs/gorske-proge.md (track 17). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals),
// here 3.1-3.4 km (the whole Ylä-Kolintie from the junction with road 504, lengthened 9. 12. 2026; was 2 km), and this road's own below.
//   node tests/koli.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { goreTrack } = require('./lib/gore.js');
const G = goreTrack('koli', [3100, 3400]);
const { def, T, check } = G;
// Sever v snegu: the world is in the snow in every season (World.gore, snow 'all'), the road has no lines under the packed snow
{
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-koli.js'), 'utf8');
  check('winter: the world of Koli is snowy in every season', /snow:\s*'all'/.test(src));
  check('winter: no lines on the ploughed road', /line:\s*'none'/.test(src));
  check('winter: the medals have their winter times', !!(def.medals && def.medals.winter && def.medals.winter.cs));
}
G.done();
