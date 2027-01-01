// Parkirani avti ob progi so avti iz dirke na vseh nezamrznjenih progah (P12), part 3 of 4 (every fourth track by its id): the world of each
// writes the parked cars' places down, the race makes a car of the game of each, none a race car can reach stands on the asphalt, none
// overlaps another, none computes at the start, no paint is dark. The body: tests/lib/parkirani-vse.js.
//   node tests/parkirani-vse-3.test.js
// @run 330 s
// @run with ^js/trki/parkirani\.js$|^js/world\.js$|^tests/lib/parkirani-vse\.js$
'use strict';
require('./lib/parkirani-vse.js')(3);
