// The second part of memory.test.mjs's tracks (three in 26: the third to the fifth of each 26): the same rounds over them, the
// restart, the car menu and the title race, the same measurements (nine parts for GitHub's time limit, the 30 min of Hitri krog: memory,
// memory2, memory4, memory5, memory6 ... memory10; tests/run.js SECS)
//   node tests/browser/memory2.test.mjs
process.env.MEM_DEL = '2';
await import('./memory.test.mjs');
