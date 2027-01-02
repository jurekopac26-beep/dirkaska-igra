// The fourth quarter of gledalci-beg.test.mjs's tracks, as there (together they take over 30 min on GitHub's machine; tests/run.js SECS)
//   node tests/browser/gledalci-beg-4.test.mjs
process.env.DEL = '4/4';
await import('./gledalci-beg.test.mjs');
