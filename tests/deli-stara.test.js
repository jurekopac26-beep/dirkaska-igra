// @run with ^js/deli/|^js/data/deli\.js$|^js/render\.js$|^js/core\.js$|^docs/deli/(formula|lm|truck)\.md$
/* The garage's parts on the seven bodies without a kit (K110, 28. 12. 2026; js/deli/stara.js, docs/deli/formula.md, lm.md, truck.md): FORMULA ORKAN,
 * TAIFUN LM, SAMUM 4x4, KAZE RS, BURJA R7, VIHAR V8, STRELA EV: their mounts are a patch of their models and Render.oldDeli lays the
 * fitted parts over the old body, in the garage, the menu and the race alike (what the whole car shows: deli-vidni.test.js).
 *   1. each has its mounts (the outline lupina and the elements its record lists: the counts below), and stays without a kit
 *   2. every mounted element has a builder; DELI.key of each of its 16 options is not empty
 *   3. every visible element's 16 options build (geometry of their own, finite); a hidden one's (under the skin) draw no outer triangle
 *   4. the triangles of one element at the Normal detail <= 300 (docs/deli.md, point 6), but the listed, measured ones (VEC)
 *   5. the stock car as before: no parts, no overlay; the parts change no number of the car's (Core.applyDeli does not read mounts)
 *   6. what a body has not has no mount (the record's reasons): the wheels' parts, the paint's, each body's own
 * node tests/deli-stara.test.js
 */
'use strict';
const { loadCore } = require('./lib/core.js');
const { loadRender } = require('./lib/deli-geo.js');
const t0 = Date.now(); let n = 0, bad = 0;
const check = (name, ok, info) => { n++; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? ' [' + info + ']' : ''}`); };
const C = loadCore(), X = loadRender(C), R = X.Render, D = X.DELI;

const STARA = { formula: 22, lm: 28, truck: 38, kaze: 40, rally: 40, muscle: 40, ev: 39 };   // (elements with a mount: docs/deli/<id>.md)
const HIDDEN = ['filter_zraka', 'cip', 'turbo', 'akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum'];
// (over 300 at the Normal detail, measured 24. 12. 2026: the builder's own count, the same on the cars with a kit; the garage's one car only)
const VEC = { 'truck nalepke': 344, 'rally nalepke': 428, 'muscle nalepke': 424, 'ev nalepke': 348 };
// (the wheels' own and the looks: no geometry over the body: the wheels' geometry, the paint, the glow; deli-vidni.test.js sees them)
const LOOK = ['platisca', 'gume', 'zavore', 'matice', 'barva', 'zatemnitev', 'luc_pod_avtom'];
// (never on an old body, and each body's own)
const SVOJE = {   // (dim_gum, the tyre smoke's colour: on the four section lofts, whose menu has always had it)
  formula: ['dim_gum', 'auspuh', 'zarometi', 'zmigavci', 'relijske_luci', 'zadnje_luci', 'maska', 'zamasek', 'hauba', 'vrata', 'ogledala', 'prtljaznik', 'streha', 'vlecne_kljuke', 'lovilci_blata', 'stresna_zajemalka', 'soncni_pas', 'zaluzije'],
  lm: ['dim_gum', 'zarometi', 'relijske_luci', 'zadnje_luci', 'maska', 'hauba', 'vrata', 'ogledala', 'prtljaznik', 'streha', 'lovilci_blata', 'zaluzije'], truck: ['dim_gum', 'prtljaznik'], kaze: [], rally: [], muscle: [], ev: ['auspuh'] };

const warns = [], warn = console.warn; console.warn = (m) => warns.push(String(m));
for (const id of Object.keys(STARA)) {
  const M = C.MODELS.find(m => m.id === id), mo = (M && M.def && M.def.mounts) || {}, els = Object.keys(mo).filter(k => D.has(k));
  check(`${id}: without a kit, ${STARA[id]} elements with a mount, the outline (lupina) no element`, !!M && !M.kit && !!mo.lupina && !D.has('lupina') && els.length === STARA[id], `${els.length}`);
  const nob = els.filter(e => !D.element(e)), nokey = [], fails = [], over = [], inner = []; let top = ['', 0];
  for (const el of els) for (let k = (((D.element(el) || {}).kategorije || [{}])[0].moznosti || [{}])[0].serijsko ? 2 : 1; k <= 16; k++) {   // (a spoiler's first choice is the stock one: nothing drawn)
    if (!D.key(D.clean({ [el]: k }, M), M)) { nokey.push(el + k); continue; }
    const r = R.oldDeli(M, { [el]: k }, 0xc0392b, true, true), hid = HIDDEN.includes(el);
    if (hid) { if (r && r.geo) inner.push(el + k); if (r && r.geo) r.geo.dispose(); continue; }
    if (LOOK.includes(el)) { if (r && r.geo) { if (r.geo.attributes.position.count) fails.push(el + k + ' over the body'); r.geo.dispose(); } continue; }
    if (mo[el].own) { if (r && r.geo && r.geo.attributes.position.count) fails.push(el + k + ' twice'); continue; }   // (the old body draws it itself: the BURJA's bonnet, render.js oldHood)
    if (!r || !r.geo) { fails.push(el + k); continue; }
    const p = r.geo.attributes.position, t = p.count / 3 + r.tailTris; let fin = true; for (let i = 0; i < p.array.length; i++) if (!isFinite(p.array[i])) { fin = false; break; }
    if (!fin || !p.count) fails.push(el + k + ' nan');
    if (t > (VEC[id + ' ' + el] || 300)) over.push(el + k + ' ' + t); if (t > top[1]) top = [el + k, t];
    r.geo.dispose(); if (r.tail) r.tail.dispose();
  }
  check(`${id}: every mounted element in the game's list, every option with a key`, !nob.length && !nokey.length, nob.concat(nokey).join(' '));
  check(`${id}: every visible option builds over the old body, the hidden ones and the wheels' and looks' draw nothing there`, !fails.length && !inner.length, fails.concat(inner).slice(0, 12).join(' '));
  check(`${id}: one element <= 300 triangles at the Normal detail (the listed ones their measured count)`, !over.length, over.join(' ') || `most ${top[0]} ${top[1]}`);
  check(`${id}: stock: no parts, no overlay`, R.oldDeli(M, {}, 0xc0392b) === null && D.key(D.clean({}, M), M) === '');
  const no = SVOJE[id].filter(e => mo[e]);
  check(`${id}: no mount for what the body has not (docs/deli/${id}.md)`, !no.length, no.join(' '));
}
// the car's numbers: Core.applyDeli cleans the parts without the model (DELI.clean(…, null)): a mount changes no effect, the driving as before
const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'core.js'), 'utf8'), ai = src.indexOf('function applyDeli('), body = src.slice(ai, src.indexOf('\n  }', ai));
check('Core.applyDeli reads no mounts (the parts\' effects the same on every car)', ai > 0 && /DELI\.clean\([^()]*, null\)/.test(body) && !/mounts/.test(body));
check('no warning while building', !warns.length, warns.slice(0, 3).join(' | '));
console.warn = warn;
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(bad ? 1 : 0);
