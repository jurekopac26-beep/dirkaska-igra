// Proga brez ograje (def.unfenced, Track.unf v js/core.js): hrib ob cesti kot trdna tla (def.rock, Track.rock), izmerjen iz narisanih tal.
// Svet proge postavi v Node (tests/lib/svet.js, brez brskalnika) in na 2,5 m ceste na obeh straneh poišče črto, kjer se avto zaleti v hrib:
//   - strm vkop: tla so 0,5 m nad cesto in se v naslednjem metru dvignejo vsaj za 0,35 m;
//   - vsak breg: tla so 1 m nad cesto (avto zunaj ceste ostane na njeni višini, globlje v tla ne gre);
// od 1,5 m za črto nekdanje ograje (bl / br) do 5 m čez mejo vrnitve na cesto (unfenced[0]); vzdolž ceste zglajena na največ 1 : 2, da avto ob
// začetku brega drsi. Isto pravilo kot tools/killar-skala.mjs (Killar ima še hiše in padec čez rob, zato svoje orodje).
//   node tools/brez-ograje.js tapini            zapiše vrstico rock: [...] v js/tracks/tapini.js (za vrstico unfenced)
//   node tools/brez-ograje.js tapini --check    samo primerja zapis z narisanimi tlemi (izhod 1, če se razlikujeta za več kot 0,3 m)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), STEP = 2.5, CEZ = 5;
const { loadCore } = require(path.join(ROOT, 'tests/lib/core.js')), { buildWorld } = require(path.join(ROOT, 'tests/lib/svet.js'));

function meri(C, id) {   // -> [[stran (-1 levo, 1 desno), metri za štartom, [odmik od sredine ceste v dm na 2,5 m]]]
  const say = console.log, warn = console.warn; console.log = console.warn = () => {}; let W;
  try { W = buildWorld(C, id); } finally { console.log = say; console.warn = warn; }
  const T = W.T, G = W.out.groundH, INF = 1e9, runs = []; if (!T.unf) throw new Error(id + ': proga nima def.unfenced');
  const lim = T.w + T.unf[0] + CEZ, n = Math.floor((T.len - 0.5) / STEP) + 1;
  for (const sd of [-1, 1]) {
    const L = new Array(n).fill(INF);
    for (let j = 0; j < n; j++) {
      const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), u = f - i, at = (A) => A[i] + (A[i + 1] - A[i]) * u;
      const px = at(T.px), pz = at(T.pz), nx = at(T.nx), nz = at(T.nz), y = at(T.hy), gh = (o) => G(px + nx * sd * o, pz + nz * sd * o) - y;
      for (let o = at(sd > 0 ? T.br : T.bl) + 1.5; o <= lim; o += 0.25) { const h = gh(o); if (h >= 1 || (h >= 0.5 && gh(o + 1) - h >= 0.35)) { L[j] = o; break; } }
    }
    for (let j = 1; j < n; j++) L[j] = Math.min(L[j], L[j - 1] + STEP / 2);
    for (let j = n - 2; j >= 0; j--) L[j] = Math.min(L[j], L[j + 1] + STEP / 2);
    let r = null; for (let j = 0; j < n; j++) { if (L[j] > lim + 0.5) { r = null; continue; } if (!r) runs.push(r = [sd, +(j * STEP - T.startS).toFixed(1), []]); r[2].push(Math.round(L[j] * 10)); }
  }
  return runs;
}
const metrov = (R, sd) => R.filter(r => r[0] === sd).reduce((a, r) => a + r[2].length * STEP, 0);
const razlika = (A, B) => {   // največja razlika črt (m); črta samo na eni strani primerjave: kolikor je pred najbolj oddaljeno
  const M = (R) => { const m = new Map(); for (const [sd, a, v] of R) v.forEach((d, j) => m.set(sd + ':' + Math.round((a + j * STEP) * 10), d / 10)); return m; }, a = M(A), b = M(B), far = Math.max(0, ...a.values(), ...b.values()); let w = 0;
  for (const k of new Set([...a.keys(), ...b.keys()])) w = Math.max(w, Math.abs((a.has(k) ? a.get(k) : far) - (b.has(k) ? b.get(k) : far))); return w; };

if (require.main === module) {
  const id = process.argv.slice(2).find(a => !a.startsWith('--')), C = loadCore(), def = C.TRACKS.find(t => t.id === id);
  if (!def || def.test || def.pending) { console.log((id || '?') + ': ni proge ali je zamrznjena'); process.exit(2); }
  const R = meri(C, id); console.log(`${id}: hrib ob cesti ${metrov(R, -1)} m levo, ${metrov(R, 1)} m desno`);
  if (process.argv.includes('--check')) { const w = razlika(def.rock || [], R); console.log(`${w <= 0.3 ? 'OK' : 'FAIL'} zapis se od narisanih tal razlikuje za največ ${w.toFixed(2)} m`); process.exit(w <= 0.3 ? 0 : 1); }
  const F = path.join(ROOT, 'js/tracks', id + '.js'), src = fs.readFileSync(F, 'utf8'), line = '    rock: ' + JSON.stringify(R) + ',', re = /^    rock: \[.*\],$/m, un = /^    unfenced: .*$/m;
  if (!re.test(src) && !un.test(src)) { console.log('v datoteki ni vrstice unfenced'); process.exit(2); }
  fs.writeFileSync(F, re.test(src) ? src.replace(re, () => line) : src.replace(un, (m) => m + '\n' + line)); console.log('zapisano: ' + path.relative(ROOT, F));
}
module.exports = { meri, razlika };
