// The fleet in the browser, part 3 of 3 (tests/browser/fleet-telo.mjs: every check; tests/lib/fleet-deli.js: which vehicles are this part's)
//   node tests/browser/fleet-3.test.mjs   (FLEET_ONLY=titan,mravlja: only those of this part's)
import { fleet } from './fleet-telo.mjs';
await fleet(3);
