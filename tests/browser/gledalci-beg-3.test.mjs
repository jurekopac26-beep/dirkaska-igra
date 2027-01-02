// The third quarter of gledalci-beg.test.mjs's tracks, as there (together they take over 30 min on GitHub's machine; tests/run.js SECS)
//   node tests/browser/gledalci-beg-3.test.mjs
process.env.DEL = '3/4';
await import('./gledalci-beg.test.mjs');
