// Katu: the solid things beside the road (js/data/ovire.js) are those the world draws, on every step of graphics (tests/lib/ovire-svet.js)
//   node tests/ovire-svet-katu.test.js
// @run 200 s
// @run with ^js/data/ovire\.js$|^tools/trki/ovire\.js$|^tests/lib/ovire-svet\.js$|^js/world(-rastje|-vrste|-vrste-liki)?\.js$
// @run with ^js/(tracks/katu|world-katu[^/]*)\.js$
'use strict';
require('./lib/ovire-svet.js')('katu');
