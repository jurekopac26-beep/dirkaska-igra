// @run 500 s
// @run with ^js/garage-shop\.js$|^js/garage\.js$|^js/garage-anim-deli\.js$|^js/garage-klik\.js$|^js/garage3d\.js$|^js/deli/streha\.js$|^js/data/deli\.js$|^garaza\.html$
// Ris, and the cars whose roof carries neither: a part of garage-streha-trgovina.test.mjs, as there
//   node tests/browser/garage-streha-trgovina-3.test.mjs
process.env.DEL = '3';
await import('./garage-streha-trgovina.test.mjs');
