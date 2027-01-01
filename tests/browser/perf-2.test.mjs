// The second half of perf.test.mjs's tracks (every other one from the second), the same samples against the same limits: split for GitHub's
// time limit when tests/run.js runs both (PERF_DVA=1); otherwise perf.test.mjs measures every track and this one has nothing to do
//   PERF_DVA=1 node tests/browser/perf-2.test.mjs
process.env.PERF_DEL = '2';
await import('./perf.test.mjs');
