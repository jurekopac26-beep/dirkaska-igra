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
// (not the boards over the road, js/world-table.js: their picture is the track's own too, their colours are not a wall's)
const own = []; scene.traverse(q => { if (q.isMesh && !q.geometry.attributes.aTb && (out.ownTex || []).includes(q.material.map) && q.geometry.attributes.color && q.geometry.attributes.normal) own.push(q); });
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

// round 5: the limestone's grain: each stone material patched once, its shader's places found, one shared picture that fades with the distance; the orange bank toward the stone
const zr = new Set(), LB = ctx.THREE.ShaderLib.lambert; scene.traverse(m => { for (const q of [].concat(m.material || [])) if (q.userData && q.userData.zrno) zr.add(q); });
const pics = new Set(), whole = [...zr].every(q => { const sh = { uniforms: {}, vertexShader: LB.vertexShader, fragmentShader: LB.fragmentShader }; q.onBeforeCompile(sh, {}); if (sh.uniforms.zrT) pics.add(sh.uniforms.zrT.value);
  const vs = sh.vertexShader, fs = sh.fragmentShader; return vs.split('zrU = (').length === 2 && vs.split('varying vec2 zrU;').length === 2 && fs.split('varying vec2 zrU;').length === 2 && fs.split('texture2D( zrT').length === 3 && !/if \([^)]*\)\s*\{[^}]*texture2D\( zrT/.test(fs) && q.customProgramCacheKey().split('zrno|').length === 2; });
// (GLSL leaves smoothstep undefined where its first edge is not the smaller one)
const edges = [...code.matchAll(/smoothstep\( ([\d.]+), ([\d.]+),/g)];
check('the limestone\'s grain: every stone material once, its shader whole', zr.size >= 2 && zr.size === st.grain && whole && edges.length >= 4 && edges.every(e => +e[1] < +e[2]), `${zr.size} materials, ${edges.length} smoothsteps`);
const pic = [...pics][0], D = pic && pic.image.data, avg = (o) => { let v = 0; for (let k = o; k < D.length; k += 4) v += D[k] * 1.25 / 255; return v / (D.length / 4); };
check('one picture for all of them, small, with mipmaps, neither lighter nor darker than the stone by much', pics.size === 1 && pic.image.width <= 256 && pic.generateMipmaps && avg(0) > 0.75 && avg(0) < 1.05 && avg(1) > 0.75 && avg(1) < 1.05, pic && `${avg(0).toFixed(2)}, ${avg(1).toFixed(2)}`);
const bank = ground([0.56, 0.49, 0.39]);   // (the dry grass, yellower, is held by round 4's check above)
check('the orange bank comes nearer to the stone', bank[0] - bank[2] < 0.1, txt(bank));

// round 7: the steep ground in its beds (each ground material patched once, its shader whole, no texture read inside a condition), the pyramids of the roadside made into blades and leaves
const pl = new Set(), plT = new Set(); scene.traverse(m => { for (const q of [].concat(m.material || [])) if (q.userData && q.userData.plasti) pl.add(q); });
const plOk = [...pl].every(q => { const sh = { uniforms: {}, vertexShader: LB.vertexShader, fragmentShader: LB.fragmentShader }; q.onBeforeCompile(sh, {}); const vs = sh.vertexShader, fs = sh.fragmentShader;
  return sh.uniforms.plT && (plT.add(sh.uniforms.plT.value), true) && vs.split('plP = vec4(').length === 2 && fs.split('varying vec4 plP;').length === 2 && fs.split('texture2D( plT').length === 2 && !/if \([^)]*\)\s*\{[^}]*texture2D\( plT/.test(fs) && q.customProgramCacheKey().split('plasti|').length === 2; });
check('the steep ground\'s beds: every ground material once, its shader whole, one picture for all, read once a pixel, as light as the ground', pl.size >= 2 && pl.size === st.beds && plOk && plT.size === 1 && [...plT][0].mean > 0.85 && [...plT][0].mean < 1.15, `${pl.size} materials, ${[...plT].map(q => q.mean.toFixed(2))}`);
const CB = ctx.World.api.chaseBt;
check('no straw pyramid is left: the clumps and the tussocks are blades, and the hooks of the shared tufts are given back', st.clumps > 100 && st.grass > 0 && (!CB || (!CB.mehka && !CB.snop && !CB.bush)), `${st.clumps} clumps, ${st.grass} tussock meshes`);

// round 8 (open photographs): the walls are irregular rubble, the bushes and crowns leaves, the ground on the slopes broken karst with loose stones
const wallMats = new Set(own.map(m => m.material)), wallPic = new Set([...wallMats].map(q => q.map)), W8 = [...wallPic][0], img = W8 && W8.image;
const spread = (d, o) => { let a = 0, b = 0, k = 0; for (let i = o; i < d.length; i += 4) { a += d[i]; b += d[i] * d[i]; k++; } return Math.sqrt(Math.max(0, b / k - (a / k) ** 2)) / 255; };
check('round 8: every wall and parapet of the road wears the rubble picture, one for all', st.masonry > 0 && wallMats.size >= st.masonry && [...wallMats].filter(q => q.map && q.map.isDataTexture).length === st.masonry && img && img.width <= 512 && W8.generateMipmaps && spread(img.data, 0) > 0.04, `${st.masonry} of ${wallMats.size} materials, ${img && img.width} × ${img && img.height}`);
const src = [...zr].map(q => { const sh = { uniforms: {}, vertexShader: LB.vertexShader, fragmentShader: LB.fragmentShader }; q.onBeforeCompile(sh, {}); return [q.customProgramCacheKey(), sh]; }), cut = ([, s]) => /zrK\.z \* zrK\.w > [^;]*discard/.test(s.fragmentShader), leafy = src.filter(cut), bare = src.filter(q => !cut(q));
check('round 8: the crowns\' picture is chosen in the pixel (round shapes would smear it), their cut outline has its own program', leafy.length > 0 && bare.length > 0 && leafy.every(([k, s]) => k.includes('zrno|k|') && s.vertexShader.includes('varying vec3 zrV;') && s.fragmentShader.includes('varying vec3 zrV;')) && bare.every(([k, s]) => !k.includes('zrno|k|') && !s.fragmentShader.includes('zrV')) && spread(D, 2) > 0.08, `${leafy.length} with leaves, ${bare.length} stone`);
const kb = [...plT][0], ki = kb.image; let hit8 = 0; for (let i = 3; i < ki.data.length; i += 4) if (ki.data[i] > 128) hit8++;
check('round 8: the karst\'s picture is small, broken, with loose stones only here and there', ki.width * ki.height <= 512 * 256 && kb.generateMipmaps && spread(ki.data, 0) > 0.05 && hit8 > 0 && hit8 < ki.width * ki.height * 0.4, `${ki.width} × ${ki.height}, ${(100 * hit8 / ki.width / ki.height).toFixed(0)} % stones`);

// round 9: the far views never in front of the near world, the poles' shelves over a drop on legs down to the ground, the START panels level
const FR = out.dyn.irFar, FM = FR && FR.mesh.material, shF = FM && { uniforms: {}, vertexShader: 'attribute float aHz; varying float vHz;\nvoid main() { vHz = aHz;\n#include <project_vertex>\n}', fragmentShader: '#include <common>\n#include <opaque_fragment>' };
if (FM) FM.onBeforeCompile(shF, {});
check('round 9: the far view keeps its depth behind the near world', !!FM && FR.mesh.userData.zadaj && shF.vertexShader.split('gl_Position.z = mix( gl_Position.w').length === 2 && FM.customProgramCacheKey().endsWith('-sacalobra') && shF.uniforms.scZ && shF.uniforms.scZ.value === 0.004 && code.includes("m.name === 'dolina'"), FM && FM.customProgramCacheKey());
if (FR) { const ro = (far) => { const c = new ctx.THREE.PerspectiveCamera(50, 2, 0.5, far); c.updateMatrixWorld(); FR.upd(FR, c); return [shF.uniforms.scZ.value, FR.mesh.renderOrder]; }, dry = ro(271), wet = ro(203.8);
  check('round 9: in the rain (the fog full before the far view) the old depth and order, else the hidden ground is drawn for nothing', dry[0] === 0.004 && dry[1] > 0 && wet[0] === 1 && wet[1] < 0 && ro(271)[1] === dry[1] && (FR.upd(FR, null), true), JSON.stringify([dry, wet])); }
const lg = (st.legs || []).filter(q => q.free);
check('round 9: the three frames over a drop have legs, their feet on the ground', lg.length === 3 && lg.every(q => q.ground.every(y => Number.isFinite(y) && y < -2 && y > -20)), JSON.stringify(st.legs));
const F0 = out.table && out.table.fr.find(f => f.k === 0), hs = F0 && [-1, 1].map(s => [[-3.1, -0.8], [0.8, 3.1]].map(l => l.map(z => F0.p.gr(out.table.O, s * (F0.p.bar(s, z) + 0.34), z))));
check('round 9: each START panel stands on one height', st.level === 1 && !!hs && hs.every(s => s.every(([a, b]) => Math.abs(a - b) < 0.12)), JSON.stringify(hs));

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
