// The rest of the first half of memory.test.mjs's tracks (three of every five of them): the same rounds over them, the restart, the car menu
// and the title race, the same measurements (split off for GitHub's quick round: the first half in one took ~56 min, its job has 45;
// tests/run.js SECS)
//   node tests/browser/memory4.test.mjs
process.env.MEM_DEL = '4';
await import('./memory.test.mjs');
