// Tapini: the solid things beside the road (js/data/ovire.js) are those the world draws, on every step of graphics (tests/lib/ovire-svet.js)
//   node tests/ovire-svet-tapini.test.js
// @run 100 s
// @run with ^js/data/ovire\.js$|^tools/trki/ovire\.js$|^tests/lib/ovire-svet\.js$|^js/world(-rastje|-vrste|-vrste-liki)?\.js$
// @run with ^js/(tracks/tapini|world-tapini[^/]*)\.js$
'use strict';
require('./lib/ovire-svet.js')('tapini');
