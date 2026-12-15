// The third part of memory.test.mjs's tracks (two in seven: the fourth and the fifth of each seven), as memory2.test.mjs: the same
// rounds, the restart, the car menu and the title race, the same measurements (memory3.test.mjs is the phone's test, not a part of these)
//   node tests/browser/memory4.test.mjs
process.env.MEM_DEL = '3';
await import('./memory.test.mjs');
