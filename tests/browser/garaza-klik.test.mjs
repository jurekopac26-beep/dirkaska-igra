// A tap on the car in the garage without shelves, part 1 of 3: every part of ten cars by a finger, the menu, no tap lost (sections 1-3 of tests/browser/garaza-klik-telo.mjs)
//   node tests/browser/garaza-klik.test.mjs
// @run 150 s
// @run with ^js\/(garage|garage3d|garage-klik|garage-shop)\.js$|^tests\/browser\/garaza-klik-telo\.mjs$
import { klik } from './garaza-klik-telo.mjs';
await klik(1);
