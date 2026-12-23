// The run from the police with the game's own collisions (Realistična, cv 6: js/game.js sets it for every race; trki/c6-beg, KR_CK): all of
// tests/police.test.js once more in that version. The chase must end as it does with the old contacts (arrests, escapes, the wrecks); where
// Realistična's contact itself differs the check there has its own number (the push from behind: its bounce by the closing speed). How often the
// autopilot gets away and the side road: over many seeds, police-cv6-2.test.js and police-cv6-3.test.js.
//   node tests/police-cv6.test.js
'use strict';
process.env.POLICE_CV = '6';
require('./police.test.js');
