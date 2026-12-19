// The second part of crash.test.mjs: the roof field (11), the kits, the crumple zone (12) and the load (7), as there (the two parts
// split for GitHub's time limit: over 33 min in one; tests/run.js SECS)
//   node tests/browser/crash2.test.mjs
process.env.CRASH_DEL = '2';
await import('./crash.test.mjs');
