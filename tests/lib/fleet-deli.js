// The browser fleet test in parts (tests/browser/fleet-telo.mjs; fleet.test.mjs, fleet-2.test.mjs …: one part each, so GitHub's shares can run
// them on different machines): every vehicle in exactly one part, by its place in the game's list in turn (a new one falls in by itself).
//   DELI               how many parts
//   mojDel(list, del)  the vehicles of the list (every vehicle that is not retired, in Core.MODELS' order) that part del (1 … DELI) checks
'use strict';
const DELI = 3;
const mojDel = (list, del) => list.filter((m, i) => i % DELI === del - 1);
module.exports = { DELI, mojDel };
