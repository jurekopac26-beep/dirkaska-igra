// @run with ^js/deli/|^js/data/deli\.js$|^js/deli\.js$|^js/render\.js$|^js/core\.js$
/* The part in the garage's hand on the old loft bodies with places (OLD_MOUNTS, js/core.js: BURJA R7, VIHAR V8, STRELA EV):
 * Render.deliMesh gives the real option there, the one the car then wears, no stand-in box.
 *   1. every place x 16 options: a mesh exactly where the fitted option draws something, finite, by the car
 *   2. it is the car's own: the same triangles as the layer Render.oldMountDeli lays over the body (own: without the housing round it)
 *   3. BURJA R7's bonnet, drawn in the body (Render.oldHood): each option on the bonnet, not one alike with the stock one
 *   4. none: the stock part (0), the wheels' parts, the looks (paint, tint, underglow), a place the car has not
 *   5. new geometry at each call (the show disposes it), and the call changes nothing of the car's
 * node tests/deli-stara-kos.test.js
 */
'use strict';
const { loadCore } = require('./lib/core.js');
const { loadRender } = require('./lib/deli-geo.js');
const t0 = Date.now(); let n = 0, bad = 0;
const check = (name, ok, info) => { n++; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? ' [' + info + ']' : ''}`); };
const C = loadCore(), X = loadRender(C), R = X.Render, D = X.DELI, RED = 0xc0392b;
const CARS = { rally: 'BURJA R7', muscle: 'VIHAR V8', ev: 'STRELA EV' };
const EL = D.DATA.elementi.map(e => e.id || e);
const NONE = ['platisca', 'zavore', 'matice', 'gume', 'barva', 'zatemnitev', 'luc_pod_avtom'];   // (the wheels' and the looks: no shape of their own)
const pos = (g) => g.attributes.position.array, same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const free = (m) => m && m.traverse(o => o.geometry && o.geometry.dispose());

for (const id of Object.keys(CARS)) {
  const M = C.MODELS.find(m => m.id === id), els = EL.filter(e => !NONE.includes(e)), miss = [], extra = [], diff = [], odd = [], shared = []; let some = 0; const seen = new Set();
  for (const el of els) for (let k = 1; k <= 16; k++) {
    if (el === 'hauba' && R.oldHood(M, { hauba: k })) continue;
    const cl = D.clean({ [el]: k }, M), on = cl && cl[el] ? R.oldMountDeli(M, cl, RED) : null, m = R.deliMesh(M, el, k, RED), at = el + k;
    if (!on !== !m) { (m ? extra : miss).push(at); continue; } if (!m) continue; some++; seen.add(el);
    if (!same(pos(m.children[0].geometry), pos(on.geo)) || (m.children.length > 1) !== !!on.tail) diff.push(at);
    let ok = true; for (const c of m.children) { const p = pos(c.geometry); if (!p.length) ok = false;
      for (let i = 0; i < p.length; i += 3) if (!(Math.abs(p[i]) < M.len / 2 + 0.9 && p[i + 1] > -0.05 && p[i + 1] < 3.2 && Math.abs(p[i + 2]) < M.wid / 2 + 0.6)) ok = false; }
    if (!ok) odd.push(at);
    if (k === 2) { const o = R.deliMesh(M, el, k, RED, true), q = R.oldMountDeli(M, cl, RED, null, true); if (!o || !q || !same(pos(o.children[0].geometry), pos(q.geo)) || pos(q.geo).length > pos(on.geo).length) diff.push(at + ' own');
      const m2 = R.deliMesh(M, el, k, RED); if (m2.children.some((c, i) => c.geometry === m.children[i].geometry)) shared.push(at); free(o); free(m2); if (q) q.geo.dispose(); }
    free(m); on.geo.dispose(); if (on.tail) on.tail.dispose();
  }
  check(`${CARS[id]}: every fitted option that shows has its own mesh`, !miss.length && some > 16 * 20, `${some} options of ${seen.size} places${miss.length ? ', none: ' + miss.slice(0, 6).join(' ') : ''}`);
  check(`${CARS[id]}: no mesh where the car draws nothing`, !extra.length, extra.slice(0, 6).join(' '));
  check(`${CARS[id]}: in the hand the triangles the car then wears`, !diff.length, diff.slice(0, 6).join(' '));
  check(`${CARS[id]}: finite, by the car`, !odd.length, odd.slice(0, 6).join(' '));
  check(`${CARS[id]}: new geometry at each call`, !shared.length, shared.slice(0, 6).join(' '));
  const got = NONE.filter(e => [1, 2, 16].some(k => R.deliMesh(M, e, k, RED))).concat(els.filter(e => R.deliMesh(M, e, 0, RED)).map(e => e + 0));
  check(`${CARS[id]}: none for the stock part, the wheels' parts and the looks`, !got.length, got.join(' '));
}
{ const M = C.MODELS.find(m => m.id === 'rally'), H = new Set(), no = []; let lo = 9, hi = 0;
  for (let k = 1; k <= 16; k++) { const m = R.deliMesh(M, 'hauba', k, RED); if (!m) { no.push(k); continue; } const g = m.children[0].geometry, p = pos(g); H.add(p.length + ':' + p.reduce((s, v, i) => s + v * (i % 7 + 1), 0).toFixed(3) + ':' + g.attributes.color.array.reduce((s, v, i) => s + v * (i % 5 + 1), 0).toFixed(3));
    for (let i = 0; i < p.length; i += 3) { if (p[i] < 0.2 || p[i] > M.len / 2) no.push(k + ' x'); lo = Math.min(lo, p[i + 1]); hi = Math.max(hi, p[i + 1]); } free(m); }
  check('BURJA R7: 16 bonnets, each its own, on the bonnet', !no.length && H.size === 16 && lo > 0.4 && hi < 1.6, `${H.size}, ${lo.toFixed(2)} to ${hi.toFixed(2)} m${no.length ? ', ' + [...new Set(no)].slice(0, 5).join(' ') : ''}`);
  const v = C.MODELS.find(m => m.id === 'muscle'); check('VIHAR V8: no bonnet option, none in the hand', !D.clean({ hauba: 2 }, v).hauba === !R.deliMesh(v, 'hauba', 2, RED)); }
console.log(`\n${bad ? 'FAIL: ' + bad + ' of ' + n : 'all ' + n} checks${bad ? '' : ' OK'} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exitCode = bad ? 1 : 0;
