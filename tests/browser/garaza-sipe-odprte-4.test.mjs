// Part 4 of garaza-sipe-odprte.test.mjs (every fourth vehicle of the garage from the fourth): the same checks, split for the time limit
//   node tests/browser/garaza-sipe-odprte-4.test.mjs
// @run 540 s
// @run with ^js\/(garage|garage3d|render)\.js$|^js\/garaza-detajl\/|^garaza\.html$|^tests\/browser\/garaza-sipe-odprte\.test\.mjs$
process.env.SIPE_DEL = '4';
await import('./garaza-sipe-odprte.test.mjs');
