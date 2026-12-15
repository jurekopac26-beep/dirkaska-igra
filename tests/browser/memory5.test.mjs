// The fourth part of memory.test.mjs's tracks (two in seven: the sixth and the seventh of each seven), as memory2.test.mjs: the same
// rounds, the restart, the car menu and the title race, the same measurements (memory3.test.mjs is the phone's test, not a part of these)
//   node tests/browser/memory5.test.mjs
process.env.MEM_DEL = '4';
await import('./memory.test.mjs');
