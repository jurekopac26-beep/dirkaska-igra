// Part 3 of 4 of vrste.test.js: every fourth track, from the third on (see there; tests/lib/vrste-deli.js).
//   node tests/vrste-3.test.js
// @run 200 s
// @run with ^js/data/vrste\.js$
// @run with ^js/world-vrste(-liki)?\.js$
// @run with ^js/world-rastje\.js$
'use strict';
process.env.VRSTE_DEL = '3';
require('./vrste.test.js');
