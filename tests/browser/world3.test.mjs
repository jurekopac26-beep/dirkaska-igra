// Part 3 of world.test.mjs's tracks (every fourth one from the third, tests/lib/world-deli.js): each world's fingerprint against the
// reference, as there (in parts for GitHub's time limit: ~35 s a track on a slow machine; tests/run.js SECS)
//   node tests/browser/world3.test.mjs
process.env.WORLD_DEL = '3';
await import('./world.test.mjs');
