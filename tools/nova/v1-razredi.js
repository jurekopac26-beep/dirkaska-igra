// The fleet's side grip by tyre class (the class is chosen as nv1Class does; report 7.5):
//   node tools/nova/v1-razredi.js <prej.json> [potem.json]     (exports of v1-meritve.js with --del flota)
// per class: the number of cars and least / mean / most of bocni100, bocni60 and zavora100; IDS=1 lists the cars by id.
const path = require('path'), { loadCore } = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'core.js')), C = loadCore();
const kljuc = (M) => { const sl = M.loose > 0 && M.loose < 0.9; return M.cat === 'tovornjaki' ? 'truck' : M.cat === 'teren' || (M.cat === 'posebni' && M.loose > 1.1) ? 'offroad' : sl && (M.aero || 0) >= 1e-4 ? 'formula' : sl && M.cat === 'dirkalni' ? 'gt' : sl ? 'semi' : M.cat === 'sportni' || M.cat === 'super' || M.cat === 'reli' ? 'sport' : M.cat === 'klasika' ? 'classic' : 'road'; };
const MM = {}; for (const m of C.MODELS) MM[m.id] = m;
const st = (a) => { const s = a.slice().sort((x, y) => x - y); return [s[0], s.reduce((p, q) => p + q, 0) / s.length, s[s.length - 1]].map((v) => v.toFixed(3)).join(' / '); };
const fs = process.argv.slice(2).map((f) => require(path.resolve(f)).flota);
const R = {}; fs[0].forEach((r, i) => { const k = kljuc(MM[r.id]); (R[k] = R[k] || []).push([r].concat(fs.slice(1).map((f) => f.find((x) => x.id === r.id)))); });
for (const k of ['road', 'sport', 'semi', 'gt', 'formula', 'classic', 'offroad', 'truck']) { const a = R[k] || []; console.log(k.padEnd(8), 'n=' + a.length);
  fs.forEach((_, j) => console.log('   ', j ? 'potem' : 'prej ', 'bocni100', st(a.map((x) => x[j].bocni100)), '| bocni60', st(a.map((x) => x[j].bocni60)), '| zav100', st(a.map((x) => x[j].zavora100)), '| posp100', st(a.map((x) => x[j].pospesek100 || 0))));
  if (process.env.IDS) console.log('    ', a.map((x) => x[0].id + ':' + x[0].bocni100).join(' ')); }
