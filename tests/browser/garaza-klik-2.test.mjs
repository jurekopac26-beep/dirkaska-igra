// A tap on the car in the garage without shelves, part 2 of 3: small and hidden parts, the pictures, the room, the guide and the messages (sections 4-6 of tests/browser/garaza-klik-telo.mjs)
//   node tests/browser/garaza-klik-2.test.mjs
// @run 180 s
// @run with ^js\/(garage|garage3d|garage-klik|garage-shop)\.js$|^tests\/browser\/garaza-klik-telo\.mjs$
import { klik } from './garaza-klik-telo.mjs';
await klik(2);
