// Part 2 of 4 of vrste.test.js: every fourth track, from the second on (see there; tests/lib/vrste-deli.js).
//   node tests/vrste-2.test.js
// @run 200 s
// @run with ^js/data/vrste\.js$
// @run with ^js/world-vrste(-liki)?\.js$
// @run with ^js/world-rastje\.js$
'use strict';
process.env.VRSTE_DEL = '2';
require('./vrste.test.js');
