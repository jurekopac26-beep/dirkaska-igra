// The race's damage in the garage, every vehicle, part 1 of 3 (tests/browser/garaza-skoda-vozila-telo.mjs: every check; tests/lib/fleet-deli.js: which vehicles are this part's)
//   node tests/browser/garaza-skoda-vozila.test.mjs   (SKODA_ONLY=titan,mravlja: only those, each of them here)
// @run fleet
// @run 600 s
// @run with ^js\/garaza-detajl\/|^js\/(garage|garage3d|game|render)\.js$|^garaza\.html$
import { vozila } from './garaza-skoda-vozila-telo.mjs';
await vozila(1);
