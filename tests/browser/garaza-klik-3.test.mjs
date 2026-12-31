// A tap on the car in the garage without shelves, part 3 of 3: vehicles for rent, small screens, languages, the shows, the glass, the keyboard, the names (sections 7-13 of tests/browser/garaza-klik-telo.mjs)
//   node tests/browser/garaza-klik-3.test.mjs
// @run 190 s
// @run with ^js\/(garage|garage3d|garage-klik|garage-shop)\.js$|^tests\/browser\/garaza-klik-telo\.mjs$
import { klik } from './garaza-klik-telo.mjs';
await klik(3);
