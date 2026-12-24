// @run with ^js/deli/|^js/data/deli\.js$|^js/render\.js$|^js/core\.js$|^docs/deli/kaze\.md$
/* The garage's parts on KAZE RS (js/core.js OLD_MOUNTS.kaze, js/render.js oldMountFit, oldWheelFit; docs/deli/kaze.md): an old loft body
 * without a kit; until 24. 12. 2026 it had no places, so a bought part was kept and nothing of it was drawn.
 *   1. a place for every element but the numbers (stevilke: not in the game), and still without a kit
 *   2. every visible element's 16 options build, finite, <= 300 triangles at the Normal detail but the listed ones, none under the road
 *   3. the part in the mechanic's hand (Render.deliMesh) for each of them, the wheels' too: never the grey box
 *   4. the wheels' options: the four wheels, turned out like the kits' (each option another key)
 *   5. stock: no layer; the parts change no number of the car's (Core.applyDeli does not read mounts)
 * node tests/deli-kaze.test.js
 */
'use strict';
const { loadCore } = require('./lib/core.js');
const { loadRender } = require('./lib/deli-geo.js');
const t0 = Date.now(); let n = 0, bad = 0;
const check = (name, ok, info) => { n++; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? ' [' + info + ']' : ''}`); };
const C = loadCore(), X = loadRender(C), R = X.Render, D = X.DELI;
const M = C.MODELS.find(m => m.id === 'kaze'), mo = (M.def && M.def.mounts) || {}, els = Object.keys(mo).filter(k => D.has(k));
const KOLESA = ['platisca', 'gume', 'zavore', 'matice', 'celjusti'];
const SKRITI = ['filter_zraka', 'cip', 'turbo', 'akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji'];   // (under the skin: in the hand and in the engine bay)
const BARVE = ['barva', 'zatemnitev', 'luc_pod_avtom', 'dim_gum'];   // (the paint, the glass, the glow, the smoke: no body of their own, on no car)
// (over 300 at the Normal detail, measured 24. 12. 2026: the builders' own counts, the same on BURJA R7)
const VEC = { zarometi: 604, aero: 376, maska: 308, relijske_luci: 412, auspuh: 456 };

const warns = [], warn = console.warn; console.warn = (m) => warns.push(String(m));
const brez = D.DATA.elementi.map(e => e.id).filter(e => !mo[e]);
check('KAZE RS: without a kit, 38 elements with a place', !M.kit && els.length === 38 && !brez.filter(e => e !== 'stevilke' && e !== 'servis').length, `${els.length}, none for ${brez.join(' ')}`);
const nob = els.filter(e => !D.element(e)), nokey = [], fails = [], over = [], low = [], hand = []; let top = ['', 0];
const meshes = (g, f) => g.traverse(o => { if (o.isMesh) f(o); });
for (const el of els) for (let k = 1; k <= 16; k++) {
  if (!D.key(D.clean({ [el]: k }, M), M)) { nokey.push(el + k); continue; }
  if (BARVE.includes(el)) continue;
  const g = R.deliMesh(M, el, k, 0xc0392b, true); let p = 0; if (g) meshes(g, o => { p += o.geometry.attributes.position.count; });
  if (!p) hand.push(el + k);
  if (KOLESA.includes(el)) { if (g) { const w = []; meshes(g, o => { if (!w.includes(o)) w.push(o); }); if (g.children.length !== 4) fails.push(el + k + ' ' + g.children.length + ' wheels'); } continue; }
  if (SKRITI.includes(el)) continue;
  const r = R.oldMountDeli(M, { [el]: k }, 0xc0392b); if (!r) { fails.push(el + k); continue; }
  const G = [r.geo, r.tail].filter(Boolean); let t = 0, y = 9, fin = true;
  for (const q of G) { const a = q.attributes.position.array; t += a.length / 9; for (let i = 0; i < a.length; i++) { if (!isFinite(a[i])) fin = false; if (i % 3 === 1 && a[i] < y) y = a[i]; } q.dispose(); }
  if (!t || !fin) fails.push(el + k + ' nan'); if (y < 0.03) low.push(el + k + ' ' + y.toFixed(3));
  if (t > (VEC[el] || 300)) over.push(el + k + ' ' + t); if (t > top[1]) top = [el + k, t];
}
check('every element in the game\'s list, every option with a key', !nob.length && !nokey.length, nob.concat(nokey).join(' '));
check('every visible option builds, the wheels\' options four wheels', !fails.length, fails.slice(0, 12).join(' '));
check('one element <= 300 triangles at the Normal detail (the listed ones their measured count)', !over.length, over.join(' ') || `most ${top[0]} ${top[1]}`);
check('no part nearer the road than 3 cm', !low.length, low.join(' '));
check('each part has its own mesh in the mechanic\'s hand', !hand.length, hand.join(' '));
check('stock: no layer, no key', R.oldMountDeli(M, {}, 0xc0392b) === null && D.key(D.clean({}, M), M) === '');
const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'core.js'), 'utf8'), ai = src.indexOf('function applyDeli('), body = src.slice(ai, src.indexOf('\n  }', ai));
check('Core.applyDeli reads no mounts (the parts\' effects the same on every car)', ai > 0 && /DELI\.clean\([^()]*, null\)/.test(body) && !/mounts/.test(body));
check('no warning while building', !warns.length, warns.slice(0, 3).join(' | '));
console.warn = warn;
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(bad ? 1 : 0);
