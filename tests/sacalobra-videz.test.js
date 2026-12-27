// Sa Calobra: the look of the road's edge (js/world-sacalobra-videz.js, docs/proge/sacalobra.md, »Videz, krog 1«). The world is built here, no browser
// (tests/lib/svet.js): the soft ribbon lies on the verge, faces up and fades out at both rims, nothing of it on the bridge's deck that fades,
// the parapet's free ends come down, no loose patch is left as a hard polygon, and what was added stays within its budget.
//   node tests/sacalobra-videz.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');
const { buildWorld } = require('./lib/svet.js');
const read = (f) => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const html = read('index.html'), at = (f) => html.indexOf(`<script src="js/${f}"`);
const later = [...html.matchAll(/<script src="(js\/world-[^"?]+)/g)].map(m => m[1]), me = later.indexOf('js/world-sacalobra-videz.js');
check('index.html: the module once, after the shared builder and the track\'s own world', me > 0 && later.lastIndexOf('js/world-sacalobra-videz.js') === me && at('world-sacalobra-videz.js') > at('world-prelaz.js') && at('world-prelaz.js') > 0 && at('world-sacalobra-videz.js') > at('world-sacalobra.js'));
const code = read('js/world-sacalobra-videz.js').replace(/\/\*[\s\S]*?\*\//g, '');
check('the module: graphics only (no Core, no collision bodies)', !/\bCore\.|\bCR\.|addBody/.test(code));

Math.random = seeded(1);
const C = loadCore(), { T, out, scene, ctx } = buildWorld(C, 'sacalobra'), st = out.sacalobraVidez, rob = [];
scene.traverse(m => { if (m.isMesh && m.name === 'robVidez') rob.push(m); });
check('built: the ribbon, the patches, the stones, the tufts and the stepped ends', !!st && st.rows > 2000 && st.soft > 1000 && st.stones > 200 && st.tufts > 200 && st.ends > 10, JSON.stringify(st));
check('one mesh for each stretch, all of one see-through material that writes no depth', !!st && rob.length === st.meshes && rob.length <= 30 && new Set(rob.map(m => m.material)).size === 1 && rob[0].material.transparent && !rob[0].material.depthWrite, `${rob.length}`);

let tri = 0, down = 0, flat = 0, nan = 0, onLine = 0, deck = 0, verts = 0, far = 0;
const fadeR = (T.cross || []).map(c => Math.round(c.up)), near = Math.round(24 / T.ds);
for (const m of rob) {
  const g = m.geometry, P = g.attributes.position.array, K = g.attributes.color, I = g.index.array; verts += K.count;
  for (const v of P) if (!Number.isFinite(v)) nan++;
  for (let k = 0; k < I.length; k += 3) {
    const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3], y = (P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]);
    tri++; if (y < -1e-4) down++; else if (y < 1e-6) flat++;
  }
  // the ribbon's vertices with something to see: off the lane, off the fading deck
  for (let v = 0; v < K.count; v++) {
    if (K.array[v * 4 + 3] < 0.05) continue;
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; let i = -1, bd = 1e9;
    for (let q = 0; q < T.N; q++) { if (Math.abs(T.hy[q] - y) > 3) continue; const d = (T.px[q] - x) ** 2 + (T.pz[q] - z) ** 2; if (d < bd) { bd = d; i = q; } }
    if (i < 0) { far++; continue; }
    const o = Math.abs((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]);
    if (o < T.w - 0.3 && y - T.hy[i] > -0.05 && y - T.hy[i] < 0.2) onLine++;
    if (o < 12 && fadeR.some(u => Math.abs(u - i) < near) && K.array[v * 4 + 3] > 0.05 && o < T.w + 0.3) deck++;
  }
}
check('the ribbon: every number finite, every triangle faces up', tri > 10000 && nan === 0 && down === 0, `${tri} triangles, ${down} face down, ${flat} without area, ${nan} NaN`);
check('nothing of it to be seen on the lanes', onLine === 0, `${onLine} of ${verts} vertices (${far} away from the road)`);
check('nothing of it on the bridge\'s deck that fades', deck === 0, `${deck}`);
let rim = 0; for (const m of rob) { const K = m.geometry.attributes.color; for (let v = 0; v < K.count; v++) if (K.array[v * 4 + 3] === 0) rim++; }
check('the rims end in nothing (soft, not cut)', rim > verts * 0.4, `${(100 * rim / verts).toFixed(0)} % of the vertices`);
check('the budget: the ribbon to 50 thousand vertices, the tufts and stones to 30 thousand', verts <= 50000 && st.tufts * 15 + st.stones * 36 <= 30000, `${verts}, ${st.tufts * 15 + st.stones * 36}`);

// phase 3: the cliffs by the road broken up (ledges, cracks), no centre line round the knot's loop
const cl = out.sacalobra; check('phase 3: the high cliffs have ledges and cracks, the loop has no centre line', !!cl && cl.big >= 15 && cl.cracks > 50 && JSON.stringify(ctx.World.api.PL_LOOK.sacalobra.noCentre) === '[[61,215]]', JSON.stringify(cl && [cl.cliffs, cl.big, cl.cracks]));

// round 3: the retaining walls' faces, by the sun of the track's own look: the shaded ones lifted (they were as dark a colour as the sunny ones), all in range
const look = C.TRACK_DEFS ? C.TRACK_DEFS.find(d => d.id === 'sacalobra').look : null, off = look ? look.sunOff : [-92, 80, 26], sl = Math.hypot(...off), sum = { shade: [0, 0], sun: [0, 0] }; let odd = 0;
const own = []; scene.traverse(q => { if (q.isMesh && (out.ownTex || []).includes(q.material.map) && q.geometry.attributes.color && q.geometry.attributes.normal) own.push(q); });
for (const m of own) {
  const K = m.geometry.attributes.color, Nr = m.geometry.attributes.normal.array, P = m.geometry.attributes.position.array;
  // (the walls below the road only: the parapet on them, in the same mesh, is not lifted)
  const below = (x, y, z) => { let b = 1e9, i = 0; for (let q = 0; q < T.N; q++) { const d = (T.px[q] - x) ** 2 + (T.pz[q] - z) ** 2 + (T.hy[q] - y) ** 2 * 0.05; if (d < b) { b = d; i = q; } } return y - T.hy[i] < -0.41; };
  for (let v = 0; v < K.count; v++) { const q = v * K.itemSize, l = (K.array[q] + K.array[q + 1] + K.array[q + 2]) / 3; if (!(l > 0.1 && l < 3.2)) odd++; if (Math.abs(Nr[v * 3 + 1]) > 0.5 || !below(P[v * 3], P[v * 3 + 1], P[v * 3 + 2])) continue;
    const d = (Nr[v * 3] * off[0] + Nr[v * 3 + 1] * off[1] + Nr[v * 3 + 2] * off[2]) / sl, k = d < -0.1 ? 'shade' : d > 0.4 ? 'sun' : null; if (k) { sum[k][0] += l; sum[k][1]++; } }
}
const mean = (k) => sum[k][0] / sum[k][1];
check('the walls in the shade are lifted by the light of the pale stone, the sunny ones are not', st.walls > 5000 && sum.shade[1] > 3000 && mean('shade') > 1.4 * mean('sun') && mean('sun') < 1.25 && odd === 0, `${st.walls} vertices, shade ${mean('shade').toFixed(2)}, sun ${mean('sun').toFixed(2)}, ${odd} out of range`);

// round 4: grey limestone and dry ground: the rock is recoloured (no peach), a lawn's green comes out as dry grass, a colour that is dry already stays; all in range
const LK = ctx.World.api.PL_LOOK.sacalobra, ground = (c) => { const out = [0, 0, 0]; let k = 0; for (let i = 0; i < T.N; i += 9) { const q = c.slice(); LK.gcol(T.px[i] + 14 * T.nx[i], T.pz[i] + 14 * T.nz[i], 300, q, 2.5); for (let j = 0; j < 3; j++) out[j] += q[j]; k++; } return out.map(v => v / k); };
const lawn = ground([0.29, 0.34, 0.2]), dry = ground([0.5, 0.46, 0.34]), txt = (c) => c.map(v => v.toFixed(2)).join(' ');
check('the limestone is grey (its colours nearly without hue) and the rocks standing there have it', LK.rockCols.every(c => Math.max(...c) - Math.min(...c) < 0.08) && st.rock > 50000, `${st.rock} vertices`);
check('green ground becomes dry grass, dry ground stays as it is', lawn[0] > lawn[1] && lawn[1] > lawn[2] && lawn[0] < 0.55 && dry.every((v, j) => Math.abs(v - [0.5, 0.46, 0.34][j]) < 0.04), `${txt(lawn)}; ${txt(dry)}`);

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
