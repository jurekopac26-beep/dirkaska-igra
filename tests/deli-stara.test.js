// @run with ^js/deli/|^js/data/deli\.js$|^js/render\.js$|^js/core\.js$|^docs/deli/(formula|lm|truck)\.md$
/* The garage's parts on the three old bodies (K110; js/deli/stara.js, docs/deli/formula.md, lm.md, truck.md): FORMULA ORKAN, TAIFUN LM,
 * SAMUM 4x4 have no kit; their mounts are a patch of their models and Render.oldDeli lays the fitted parts over the old body, in the
 * garage and (B799; without those behind a shut hatch) in a race.
 *   1. each has its mounts (the outline lupina and the elements its record lists: the counts below), and stays without a kit
 *   2. every mounted element has a builder; DELI.key of each of its 16 options is not empty
 *   3. every visible element's 16 options build (geometry of their own, finite); a hidden one's (under the skin) draw no outer triangle
 *   4. the triangles of one element at the Normal detail <= 300 (docs/deli.md, point 6), but the listed, measured ones (VEC)
 *   5. the stock car as before: no parts, no overlay; the parts change no number of the car's (Core.applyDeli does not read mounts)
 *   6. what a body has not has no mount (the record's reasons), each body's own; the five that once were missing on all three have one (VSE, B845)
 *   7. (B845) the paint's finish and the glass's tint reach the parts laid over the body too (aDl); the lid of the racers' engine cover is not
 *      in the overlay (it lies in the cover's own mesh: tests/browser/garaza-ostanek-deli)
 *   8. every option at its place along the car and at its height (LEGA; the mounts here are plain numbers and no other test reads them against
 *      the car: tests/deli-mesto.test.js looks at the vehicles with a kit). The hidden ones' heights: tests/deli-ostanek.test.js (VIS)
 * node tests/deli-stara.test.js
 */
'use strict';
const { loadCore } = require('./lib/core.js');
const { loadRender } = require('./lib/deli-geo.js');
const t0 = Date.now(); let n = 0, bad = 0;
const check = (name, ok, info) => { n++; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? ' [' + info + ']' : ''}`); };
const C = loadCore(), X = loadRender(C), R = X.Render, D = X.DELI;

const STARA = { formula: 22, lm: 28, truck: 38 };   // (elements with a mount: docs/deli/<id>.md)
const HIDDEN = ['turbo', 'barva', 'luc_pod_avtom', 'dim_gum'];   // (the last three: the material's, the light's and the smoke's own, no geometry)
const KOLESA = ['zavore', 'platisca', 'gume', 'matice', 'celjusti'];   // (on the wheels, Render.oldLupinaWheels: tests/deli-ostanek.test.js)
// (over 300 at the Normal detail, measured 24. 12. 2026: the builder's own count, the same on the cars with a kit; the garage's one car only)
// (B775: four coilovers in sight, each coil and body a tube of its own)
const VEC = { 'truck nalepke': 344, 'truck vzmeti': 712, 'formula vzmeti': 712, 'lm vzmeti': 364, 'truck amortizerji': 504, 'formula amortizerji': 504 };
// (on every old body, B845)
const VSE = ['barva', 'zatemnitev', 'luc_pod_avtom', 'dim_gum', 'prtljaznik'];
const SVOJE = { formula: ['hauba', 'ogledala', 'maska', 'zarometi', 'zadnje_luci', 'streha', 'vrata', 'auspuh', 'vlecne_kljuke', 'zamasek'],
  lm: ['hauba', 'ogledala', 'zaluzije', 'maska', 'zarometi', 'zadnje_luci', 'streha', 'vrata'] };

// the parts' boxes, m from the car's middle and over the road, over the 16 options: [the rear end from, to, the front end from, to, the lowest
// point from, to, the highest from, to] (measured 24. 12. 2026 with the pictures seen; 4 cm either way). A place moved on purpose: seen on a
// picture first, then its row here
const LEGA = {
  truck: {
    hauba: [1.07, 2.16, 2.38, 2.5, 1.12, 1.15, 1.22, 1.33], maska: [2.65, 2.65, 2.65, 2.65, 0.85, 0.89, 0.97, 1.01], zmigavci: [-2.61, 1.19, 2.65, 2.65, 0.72, 0.74, 1.07, 1.08],
    relijske_luci: [0.08, 2.65, 0.17, 2.71, 0.66, 1.78, 0.76, 1.89], auspuh: [-1.15, -1.12, -0.8, 0.61, 0.54, 0.57, 0.7, 0.73], vlecne_kljuke: [-2.71, 2.64, -2.6, 2.76, 0.62, 0.71, 0.7, 0.85],
    lovilci_blata: [-2.32, -2.3, -2.3, 1.39, 0.19, 0.22, 0.64, 0.67], aero: [-2.63, 2.53, -2.4, 2.77, 0.55, 0.62, 0.66, 1.1], krilo: [-1.04, -0.88, -0.7, -0.5, 1.74, 1.76, 1.79, 2.15],
    zadnje_luci: [-2.63, -2.63, -2.63, -2.6, 0.9, 0.9, 1.16, 1.17], zarometi: [2.61, 2.61, 2.66, 2.66, 0.91, 0.93, 0.94, 0.95], zaluzije: [-0.96, -0.93, -0.84, -0.84, 1.31, 1.31, 1.59, 1.67],
    vrata: [-0.6, -0.49, -0.35, 0.86, 0.76, 1.19, 1.2, 1.21], soncni_pas: [0.36, 0.36, 0.49, 0.5, 1.66, 1.67, 1.78, 1.78], streha: [-0.5, -0.11, 0.11, 0.16, 1.75, 1.78, 1.79, 1.82],
    stresna_zajemalka: [-0.48, -0.1, 0.14, 0.19, 1.76, 1.77, 1.81, 1.9], antena: [-0.9, 0.05, -0.5, 0.12, 1.74, 1.77, 1.8, 1.91], ogledala: [0.74, 0.79, 0.93, 0.98, 1.21, 1.21, 1.44, 1.47],
    crte: [-1.48, 1.1, 1.45, 2.5, 1.05, 1.13, 1.2, 1.79], nalepke: [-2.38, 1.83, -2.07, 2, 0.89, 1.24, 1.11, 1.79], zamasek: [-1.08, -1.06, -0.94, -0.92, 1, 1.02, 1.14, 1.16],
    filter_zraka: [-1.36, -1.14, -0.82, -0.8, 1.24, 1.28, 1.39, 1.44], cip: [-1.27, -1.06, -0.82, -0.81, 1.19, 1.24, 1.29, 1.38], prtljaznik: [-2.25, -2.24, -1.24, -1.24, 1.24, 1.24, 1.61, 1.63] },
  lm: {
    aero: [-2.48, 2.44, -2.25, 2.68, 0.07, 0.12, 0.17, 0.83], krilo: [-2.75, -2.5, -2.22, -1.94, 0.64, 0.69, 0.69, 1.26], zmigavci: [-2.43, 1.72, 2.45, 2.45, 0.19, 0.2, 0.61, 0.62],
    auspuh: [-2.47, -2.44, -2.12, 0.6, 0.3, 0.33, 0.46, 0.49], vlecne_kljuke: [-2.55, 2.53, -2.44, 2.64, 0.07, 0.16, 0.15, 0.36], stresna_zajemalka: [-0.43, -0.06, 0.18, 0.22, 1.04, 1.05, 1.1, 1.19],
    antena: [-0.76, 0.1, -0.36, 0.17, 1.05, 1.06, 1.09, 1.21], soncni_pas: [0.24, 0.24, 0.39, 0.4, 1.04, 1.05, 1.07, 1.07], crte: [-0.45, 1.32, 0.22, 2.18, 0.26, 0.42, 0.4, 1.08],
    nalepke: [-0.52, 1.93, 0.01, 2.1, 0.26, 0.46, 0.4, 1.08], zamasek: [-0.6, -0.58, -0.46, -0.44, 0.35, 0.37, 0.47, 0.49], filter_zraka: [-1.02, -1.01, -0.42, -0.4, 0.89, 0.89, 1.08, 1.1],
    cip: [0.09, 0.19, 0.57, 0.57, 0.54, 0.59, 0.64, 0.73], prtljaznik: [-2.34, -2.32, -1.12, -1.12, 0.64, 0.64, 0.87, 0.87] },
  formula: {
    aero: [-2.47, 2.58, -2.24, 2.82, 0.03, 0.15, 0.13, 0.28], krilo: [-2.7, -2.43, -2.13, -1.6, 0.44, 0.53, 0.5, 1.11], antena: [0.38, 1.55, 1.02, 1.62, 0.57, 0.57, 0.6, 0.72],
    crte: [-0.2, 0.82, 0.4, 1.7, 0.25, 0.57, 0.34, 0.63], nalepke: [-0.22, 0.98, 0.23, 1.15, 0.3, 0.6, 0.34, 0.62], filter_zraka: [-0.95, -0.86, -0.61, -0.59, 0.88, 0.9, 0.97, 1.09],
    cip: [-0.17, -0.03, 0.31, 0.31, 0.45, 0.5, 0.55, 0.64], zatemnitev: [0.34, 0.34, 0.44, 0.44, 0.63, 0.63, 0.73, 0.73], prtljaznik: [-2, -1.97, -0.95, -0.95, 0.51, 0.52, 0.89, 0.89] } };
const LEGA_TOL = 0.04, meri = (L, el, k, a) => { const o = L[el] = L[el] || {}, b = o[k] = o[k] || [9, -9, 9, -9]; for (let i = 0; i < a.length; i += 3) { b[0] = Math.min(b[0], a[i]); b[1] = Math.max(b[1], a[i]); b[2] = Math.min(b[2], a[i + 1]); b[3] = Math.max(b[3], a[i + 1]); } };

const warns = [], warn = console.warn; console.warn = (m) => warns.push(String(m));
for (const id of Object.keys(STARA)) {
  const M = C.MODELS.find(m => m.id === id), mo = (M && M.def && M.def.mounts) || {}, els = Object.keys(mo).filter(k => D.has(k));
  check(`${id}: without a kit, ${STARA[id]} elements with a mount, the outline (lupina) no element`, !!M && !M.kit && !!mo.lupina && !D.has('lupina') && els.length === STARA[id], `${els.length}`);
  const nob = els.filter(e => !D.element(e)), nokey = [], fails = [], over = [], inner = [], lega = {}; let top = ['', 0];
  for (const el of els) for (let k = 1; k <= 16; k++) {
    if (!D.key(D.clean({ [el]: k }, M), M)) { nokey.push(el + k); continue; }
    const r = R.oldDeli(M, { [el]: k }, 0xc0392b, true, true), lid = el === 'prtljaznik' && mo[el].lid, hid = HIDDEN.includes(el) || KOLESA.includes(el) || (el === 'zatemnitev' && !mo[el].vetrobran);
    if (lid) { const q = R.oldDeli(M, { [el]: k, krilo: 6 }, 0xc0392b, true, true), w = R.oldDeli(M, { krilo: 6 }, 0xc0392b, true, true), t = q.tris[el]; if (!t || r || q.geo.attributes.position.count !== w.geo.attributes.position.count) fails.push(el + k); if (t > 300) over.push(el + k + ' ' + t); if (t > top[1]) top = [el + k, t];
      const g = R.deliMesh(M, el, k); if (g) meri(lega, el, k, g.children[0].geometry.attributes.position.array); continue; }
    if (hid) { if (r && r.geo) inner.push(el + k); if (r && r.geo) r.geo.dispose(); continue; }
    if (!r || !r.geo) { fails.push(el + k); continue; }
    const p = r.geo.attributes.position, t = p.count / 3 + r.tailTris; let fin = true; for (let i = 0; i < p.array.length; i++) if (!isFinite(p.array[i])) { fin = false; break; }
    if (!fin || !p.count) fails.push(el + k + ' nan');
    meri(lega, el, k, p.array); if (r.tail) meri(lega, el, k, r.tail.attributes.position.array);
    if (t > (VEC[id + ' ' + el] || 300)) over.push(el + k + ' ' + t); if (t > top[1]) top = [el + k, t];
    r.geo.dispose(); if (r.tail) r.tail.dispose();
  }
  check(`${id}: every mounted element in the game's list, every option with a key`, !nob.length && !nokey.length, nob.concat(nokey).join(' '));
  check(`${id}: every visible option builds over the old body, the hidden ones draw nothing outside`, !fails.length && !inner.length, fails.concat(inner).slice(0, 12).join(' '));
  check(`${id}: one element <= 300 triangles at the Normal detail (the listed ones their measured count)`, !over.length, over.join(' ') || `most ${top[0]} ${top[1]}`);
  const kje = ['rear end', 'front end', 'lowest', 'highest'], krivo = [], brez = Object.keys(lega).filter(e => !LEGA[id][e] && !['akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji'].includes(e));
  for (const el in LEGA[id]) { const q = LEGA[id][el]; for (let k = 1; k <= 16; k++) { const b = lega[el] && lega[el][k]; if (!b) { krivo.push(el + k + ' none'); continue; }
    const j = b.findIndex((v, i) => v < q[i * 2] - LEGA_TOL || v > q[i * 2 + 1] + LEGA_TOL); if (j >= 0) krivo.push(`${el}${k} ${kje[j]} ${b[j].toFixed(2)}`); } }
  check(`${id}: every option in its place, along the car and in height`, !krivo.length && !brez.length, krivo.concat(brez.map(e => e + ' not in LEGA')).slice(0, 8).join(', ') || `${Object.keys(LEGA[id]).length} elements`);
  check(`${id}: stock: no parts, no overlay`, R.oldDeli(M, {}, 0xc0392b) === null && D.key(D.clean({}, M), M) === '');
  const no = (SVOJE[id] || []).filter(e => mo[e]), ni = VSE.filter(e => !mo[e]);
  check(`${id}: the paint, the tint, the light, the smoke, the boot lid have a mount`, !ni.length, ni.join(' '));
  const fin = R.oldDeli(M, { barva: 6, krilo: 3 }, 0xc0392b, true, true), bare = R.oldDeli(M, { krilo: 3 }, 0xc0392b, true, true), dl = fin && fin.geo.attributes.aDl;
  check(`${id}: the finish on the overlay (aDl, some of it the paint's), none without one`, !!dl && dl.count === fin.geo.attributes.position.count && dl.array.some(v => v === 1) && !bare.geo.attributes.aDl);
  check(`${id}: no mount for what the body has not (docs/deli/${id}.md)`, !no.length, no.join(' '));
}
// the car's numbers: Core.applyDeli cleans the parts without the model (DELI.clean(…, null)): a mount changes no effect, the driving as before
const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'core.js'), 'utf8'), ai = src.indexOf('function applyDeli('), body = src.slice(ai, src.indexOf('\n  }', ai));
check('Core.applyDeli reads no mounts (the parts\' effects the same on every car)', ai > 0 && /DELI\.clean\([^()]*, null\)/.test(body) && !/mounts/.test(body));
check('no warning while building', !warns.length, warns.slice(0, 3).join(' | '));
console.warn = warn;
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(bad ? 1 : 0);
