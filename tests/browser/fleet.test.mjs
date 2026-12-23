// The fleet in the browser, part 1 of 3 (tests/browser/fleet-telo.mjs: every check; tests/lib/fleet-deli.js: which vehicles are this part's)
//   node tests/browser/fleet.test.mjs   (FLEET_ONLY=titan,mravlja: only those, each of them here)
import { fleet } from './fleet-telo.mjs';
await fleet(1);
