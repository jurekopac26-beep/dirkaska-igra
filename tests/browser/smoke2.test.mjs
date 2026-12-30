// Part 2 of the smoke test: a few of its tracks (tests/lib/smoke-deli.js: which are this part's), the title demo, the rain and the runs to the
// finish (5-6e)
//   node tests/browser/smoke2.test.mjs
process.env.SMOKE_DEL = '2';
await import('./smoke.test.mjs');
