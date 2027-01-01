// Ghoufi: the solid things beside the road (js/data/ovire.js) are those the world draws, on every step of graphics (tests/lib/ovire-svet.js)
//   node tests/ovire-svet-ghoufi.test.js
// @run 250 s
// @run with ^js/data/ovire\.js$|^tools/trki/ovire\.js$|^tests/lib/ovire-svet\.js$|^js/world(-rastje|-vrste|-vrste-liki)?\.js$
// @run with ^js/(tracks/ghoufi|world-ghoufi[^/]*)\.js$
'use strict';
require('./lib/ovire-svet.js')('ghoufi');
