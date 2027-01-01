// Part 2 of world.test.mjs's tracks (every fourth one from the second, tests/lib/world-deli.js): each world's fingerprint against the
// reference, as there (in parts for GitHub's time limit: ~35 s a track on a slow machine; tests/run.js SECS)
//   node tests/browser/world2.test.mjs
process.env.WORLD_DEL = '2';
await import('./world.test.mjs');
