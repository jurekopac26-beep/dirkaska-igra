// The world fingerprint in parts (tests/browser/world.test.mjs; world2.test.mjs … world4.test.mjs: one part each, WORLD_DEL), so that none is
// longer than ~20 min on a slow GitHub machine (~35 s a track; the half of the tracks in one part was stopped there at 38 min three times,
// #2407, 28. 12. 2026): every real track in exactly one part.
//   DELI               how many parts
//   mojDel(list, del)  the tracks of the list (the menu's order) that part del (1 … DELI) builds: every DELI-th one, so a new one falls in by itself
'use strict';
const DELI = 4;
const mojDel = (list, del) => list.filter((id, i) => i % DELI === del - 1);
module.exports = { DELI, mojDel };
