// The fifth part of memory.test.mjs's tracks (three in 26: the 12th to the 14th of each 26), as memory2.test.mjs: the same
// rounds, the restart, the car menu and the title race, the same measurements
//   node tests/browser/memory6.test.mjs
process.env.MEM_DEL = '5';
await import('./memory.test.mjs');
