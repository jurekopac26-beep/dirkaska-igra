// The second part of perf.test.mjs: every other track from the second, the same counts against the same limits and references (the big
// fields, the new map and the crowd are in the first; two parts for GitHub's time limit, the 45 min of Hitri krog; tests/run.js SECS)
//   node tests/browser/perf2.test.mjs
process.env.PERF_DEL = '2';
await import('./perf.test.mjs');
