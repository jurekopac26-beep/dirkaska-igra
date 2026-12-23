// The last sixth of gfx.test.mjs's tracks (every sixth one from the sixth): the car glint, the water and its shore, the worn tarmac on
// each, as there (six parts, each some 10 min at most in GitHub's fast round; tests/run.js SECS)
//   node tests/browser/gfx6.test.mjs
process.env.GFX_DEL = '6';
await import('./gfx.test.mjs');
