// The browser smoke test in parts (tests/browser/smoke.test.mjs; smoke2.test.mjs … smoke6.test.mjs: one part each, SMOKE_DEL), so that none is
// longer than ~20 min on a slow GitHub machine (60 s a track; the half of the tracks in one part was stopped at 38 min, 26. 12. 2026, B879):
// every real track in exactly one part.
//   DELI               how many parts
//   DODATEK            what a part has besides its tracks, in tracks' time: the settings, file:// and the slow device (1), the title demo, the
//                      rain and the runs to the finish (2)
//   mojDel(list, del)  the tracks of the list (the menu's order) that part del (1 … DELI) drives: each track in turn to the part with the least so
//                      far (ties: the lower part), so a new one falls in by itself
'use strict';
const DELI = 6, DODATEK = { 1: 6, 2: 13 };
function mojDel(list, del) {
  const breme = Array.from({ length: DELI }, (e, i) => DODATEK[i + 1] || 0);
  return list.filter(() => { const j = breme.indexOf(Math.min(...breme)); breme[j]++; return j === del - 1; });
}
module.exports = { DELI, DODATEK, mojDel };
