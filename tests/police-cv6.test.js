// The run from the police with the game's own collisions (Realistična, cv 6: js/game.js sets it for every race; trki/c6-beg, KR_CK): all of
// tests/police.test.js once more in that version. The chase must end as it does with the old contacts (arrests, escapes, the side road, the
// wrecks); where Realistična's contact itself differs the check there has its own number (the push from behind: its bounce by the closing speed;
// the autopilot's whole runs: one of three gets away, not two).
//   node tests/police-cv6.test.js
'use strict';
process.env.POLICE_CV = '6';
require('./police.test.js');
