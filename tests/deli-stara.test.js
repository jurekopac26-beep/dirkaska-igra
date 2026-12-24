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

const warns = [], warn = console.warn; console.warn = (m) => warns.push(String(m));
for (const id of Object.keys(STARA)) {
  const M = C.MODELS.find(m => m.id === id), mo = (M && M.def && M.def.mounts) || {}, els = Object.keys(mo).filter(k => D.has(k));
  check(`${id}: without a kit, ${STARA[id]} elements with a mount, the outline (lupina) no element`, !!M && !M.kit && !!mo.lupina && !D.has('lupina') && els.length === STARA[id], `${els.length}`);
  const nob = els.filter(e => !D.element(e)), nokey = [], fails = [], over = [], inner = []; let top = ['', 0];
  for (const el of els) for (let k = 1; k <= 16; k++) {
    if (!D.key(D.clean({ [el]: k }, M), M)) { nokey.push(el + k); continue; }
    const r = R.oldDeli(M, { [el]: k }, 0xc0392b, true, true), lid = el === 'prtljaznik' && mo[el].lid, hid = HIDDEN.includes(el) || KOLESA.includes(el) || (el === 'zatemnitev' && !mo[el].vetrobran);
    if (lid) { const q = R.oldDeli(M, { [el]: k, krilo: 6 }, 0xc0392b, true, true), w = R.oldDeli(M, { krilo: 6 }, 0xc0392b, true, true), t = q.tris[el]; if (!t || r || q.geo.attributes.position.count !== w.geo.attributes.position.count) fails.push(el + k); if (t > 300) over.push(el + k + ' ' + t); if (t > top[1]) top = [el + k, t]; continue; }
    if (hid) { if (r && r.geo) inner.push(el + k); if (r && r.geo) r.geo.dispose(); continue; }
    if (!r || !r.geo) { fails.push(el + k); continue; }
    const p = r.geo.attributes.position, t = p.count / 3 + r.tailTris; let fin = true; for (let i = 0; i < p.array.length; i++) if (!isFinite(p.array[i])) { fin = false; break; }
    if (!fin || !p.count) fails.push(el + k + ' nan');
    if (t > (VEC[id + ' ' + el] || 300)) over.push(el + k + ' ' + t); if (t > top[1]) top = [el + k, t];
    r.geo.dispose(); if (r.tail) r.tail.dispose();
  }
  check(`${id}: every mounted element in the game's list, every option with a key`, !nob.length && !nokey.length, nob.concat(nokey).join(' '));
  check(`${id}: every visible option builds over the old body, the hidden ones draw nothing outside`, !fails.length && !inner.length, fails.concat(inner).slice(0, 12).join(' '));
  check(`${id}: one element <= 300 triangles at the Normal detail (the listed ones their measured count)`, !over.length, over.join(' ') || `most ${top[0]} ${top[1]}`);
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
