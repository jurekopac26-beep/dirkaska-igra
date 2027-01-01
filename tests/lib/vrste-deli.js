// The plants' species in parts (tests/vrste.test.js; vrste-2.test.js … vrste-4.test.js: one part each, VRSTE_DEL), so that none is long next to
// the other tests (29. 12. 2026): every real track in exactly one part.
//   DELI               how many parts
//   mojDel(list, del)  the tracks of the list (the menu's order) that part del (1 … DELI) builds: every DELI-th one, so a new one falls in by itself
'use strict';
const DELI = 4;
const mojDel = (list, del) => list.filter((id, i) => i % DELI === del - 1);
module.exports = { DELI, mojDel };
