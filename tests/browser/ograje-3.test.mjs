// Tretja tretjina prog iz ograje.test.mjs (ista primerjava): samo kadar tests/run.js test razdeli (OGRAJE_TRI=1), sicer vse primerja ograje.test.mjs
//   OGRAJE_TRI=1 OGRAJE_PROGE=<id,id> node tests/browser/ograje-3.test.mjs
process.env.OGRAJE_DEL = '3';
await import('./ograje.test.mjs');
