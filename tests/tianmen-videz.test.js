// Tianmen, the looks by the road made in the track's own files (js/world-tianmen.js, js/world-tianmen-dan.js): the shoulder's colours
// (def.bankina), the footway and the paved area of the map (def.obcestje), the clumps of leaves and the soft-edged patches in place of the
// smooth cones and flat polygons, the limestone outcrops, the low tree crowns (def.stopaPod). Built in Node (tests/lib/svet.js).
// @run with ^js/world-tianmen(-dan)?\.js$
//   node tests/tianmen-videz.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const { T, scene, THREE, out, ctx } = buildWorld(C, 'tianmen');
const meshes = []; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh) meshes.push(o); });
const R = new THREE.Raycaster();
// the shoulder: from above, grey on the paved strip and the forest floor's green past it, where the barrier stands far enough out
{
  let g = 0, f = 0, all = 0; const w = T.w, D = new THREE.Vector3(0, -1, 0);
  const hue = (i, o) => { R.set(new THREE.Vector3(T.px[i] + T.nx[i] * o, T.hy[i] + 0.4, T.pz[i] + T.nz[i] * o), D); R.near = 0; R.far = 1.2;
    const h = R.intersectObjects(meshes, false).find(q => q.object.geometry.attributes.color && !q.object.userData.rob); if (!h) return null;
    const c = h.object.geometry.attributes.color; return [0, 1, 2].map(k => (c.array[h.face.a * c.itemSize + k] + c.array[h.face.b * c.itemSize + k] + c.array[h.face.c * c.itemSize + k]) / 3); };
  for (let m = 700; m < 2700 && all < 12; m += 60) for (const sd of [1, -1]) { const i = T.idx(T.startS + m); if ((sd > 0 ? T.br : T.bl)[i] < w + 6) continue;
    const a = hue(i, sd * (w + 1.6)), b = hue(i, sd * (w + 4.4)); if (!a || !b) continue; all++;
    if (Math.max(...a) - Math.min(...a) < 0.2 * Math.max(...a)) g++; if (b[1] > b[0] && b[1] > 1.2 * b[2]) f++; }
  check('the shoulder: a grey paved strip by the asphalt, the forest floor past it, the patches off the strip', all >= 6 && g === all && f === all && out.robBankina > 0, `${all} places, grey ${g}, green ${f}, ${out.robBankina} triangles of patches left out`);
}
// how far a point lies past the nearest leg's barrier line
const past = (x, z) => { let q = 1e9; for (let i = 0; i < T.px.length; i++) { const dx = x - T.px[i], dz = z - T.pz[i]; if (Math.abs(dx) > 40 || Math.abs(dz) > 40) continue;
  const lat = dx * T.nx[i] + dz * T.nz[i]; q = Math.min(q, Math.hypot(lat, Math.max(0, Math.abs(dx * T.tx[i] + dz * T.tz[i]) - T.ds)) - (lat > 0 ? T.br[i] : T.bl[i])); } return q; };
{
  const pot = out.marks.pot, off = pot.map(p => past(p[0], p[1])), trg = out.marks.trg;
  check('the footway by the road (OpenStreetMap way 1315619189): its slabs past the barrier', pot.length >= 10 && off.every(d => d > 0.85), `${pot.length} slabs, nearest ${Math.min(...off).toFixed(2)} m past it`);
  check('the paved area at the road\'s end (def.obcestje.trg): past the barrier', trg.length > 60 && trg.every(p => past(p[0], p[1]) > 0.8), `${trg.length} pieces`);
}
{
  let kr = 0, cone = 0, tla = 0;
  out.root.traverse(m => { if (!m.isMesh || !m.userData.rob) return; const p = m.geometry.attributes.position.array, c = m.geometry.attributes.color; if (c.itemSize === 4) { kr++; return; }
    if (!m.userData.noVz && !m.material.transparent) for (let k = 0; k < p.length; k += 9) if (Math.max(p[k + 1], p[k + 4], p[k + 7]) - Math.min(p[k + 1], p[k + 4], p[k + 7]) > 0.15) tla++;
    const V = [0, 3, 6]; for (let k = 0; k + 53 < p.length; k += 9) {   // (six triangles in a row round one tip)
      const same = V.some(v => [1, 2, 3, 4, 5].every(q => V.some(u => [0, 1, 2].every(e => p[k + q * 9 + u + e] === p[k + v + e]))));
      if (same && Math.max(p[k + 1], p[k + 4], p[k + 7]) - Math.min(p[k + 1], p[k + 4], p[k + 7]) > 0.15) cone++; } });
  check('the roadside: soft-edged patches, no six-sided cones for shrubs (the flat stones under 15 cm stay)', kr > 0 && out.robGrm > 1000 && cone === 0, `${kr} meshes of patches, ${out.robGrm} clumps, ${cone} cones left`);
  check('the roadside\'s leaves and stones are no ground: a wheel off the road does not climb them (noVz, js/vzmetenje.js)', tla < 100, `${tla} steep triangles a wheel would climb (the footway's slabs)`);
}
{
  const pec = out.marks.pec, bed = (x, z) => { let d = 1e9; for (const q of T.def.streams) for (let k = 0; k + 3 < q.length; k += 2) { const ux = q[k + 2] - q[k], uz = q[k + 3] - q[k + 1], t = Math.max(0, Math.min(1, ((x - q[k]) * ux + (z - q[k + 1]) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - q[k] - ux * t, z - q[k + 1] - uz * t)); } return d; };
  check('the limestone outcrops: none in a stream\'s bed, none on the road', pec.length > 60 && pec.every(p => bed(p[0], p[1]) > p[2] * 0.9 && past(p[0], p[1]) > 0.8), `${pec.length} outcrops`);
}
let texP = null;
// the steep faces (tmLica): js/world-realizem1.js's slope meshes in the limestone and forest of the own picture, none left with its map of round crowns; the far
// mountains, the valley and the terrain's tiles with their own pattern; no green brighter than the forest's
// (tests/lib/svet.js loads the track's own file last; in index.html these two come after it and wrap it: loaded again here, and the world built once more)
{
  const fs = require('fs'), path = require('path'), vm = require('vm');
  for (const f of ['js/world-realizem1.js', 'js/world-dolina-bt.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
  const tex = texP = new Proxy({}, { get: (t, k) => typeof k === 'symbol' ? undefined : k in t ? t[k] : (t[k] = Object.assign(new THREE.Texture(), { name: String(k), image: { width: 4, height: 4 } })) });
  const out = ctx.World.build(new THREE.Scene(), T, tex, { density: 1, tier: 2 });
  const L = out.marks.lica || {}, face = [], old = [], brook = []; let rock = 0, green = 0, loud = 0, all = 0;
  out.root.traverse(o => { if (!o.isMesh) return; if (o.name === 'brook') brook.push(o); if (o.userData.lica) face.push(o); else if (o.material.isMeshLambertMaterial && o.material.vertexColors && o.material.map && o.material.map.isCanvasTexture && o.material.map.image && o.material.map.image.width === 512 && o.geometry.attributes.uv) old.push(o); });
  for (const o of face) { const a = o.geometry.attributes.kamen, c = o.geometry.attributes.color; if (!a || a.count !== c.count) { loud = 1e9; continue; }
    for (let i = 0; i < a.count; i++) { all++; const w = a.getX(i); if (w > 0.6) rock++; if (w < 0.4) green++; if (c.getY(i) > 0.45 && c.getY(i) > 1.5 * c.getX(i)) loud++; } }
  check('the steep faces by the road: limestone and forest, no map of round crowns, no loud green', L.faces > 0 && face.length === L.faces && old.length === 0 && rock > 0.05 * all && green > 0.05 * all && loud === 0, `${face.length} meshes, ${all} vertices: rock ${rock}, green ${green}, loud ${loud}; ${old.length} with the old map`);
  check('the far mountains, the valley and the terrain\'s tiles: their own pattern, one picture for all', L.far > 0 && L.valley === 1 && L.ground > 0 && out.ownTex.filter(t => t === out.licaTex).length === 1, `far ${L.far}, valley ${L.valley}, terrain ${L.ground}`);
  // (26. 12. 2026) the verge's forest floor, the outcrops' limestone, the gentler ground and the far crowns: each material's shader really gets its part
  // (a replace that finds nothing says nothing), the picture as a uniform; the outcrops' mark on their vertices only and every normal of length 1
  const sh = (m) => { const q = { uniforms: {}, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader }; m.onBeforeCompile(q, {}); return q; };
  const vb = sh(out.bankinaMat), vp = sh(out.matV), pic = (q) => q.uniforms.uLica && q.uniforms.uLica.value === out.licaTex; let verge = 0, kam = 0, ost = 0, dolge = 0;
  out.root.traverse(o => { if (!o.isMesh) return; if (o.material === out.bankinaMat) verge++; const N = o.geometry.attributes.normal; if (o.material !== out.matV || !N) return; const k = o.geometry.attributes.kamen;
    for (let i = 0; i < N.count; i++) { if (Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) > 1.01) dolge++; if (k && k.getX(i) === 1) kam++; else ost++; } });
  check('the verge: the forest floor drawn on it, in its own material', verge > 0 && L.bankina === 1 && pic(vb) && /vec3 tmTla0\(/.test(vb.fragmentShader) && /gF \)/.test(vb.fragmentShader) && /vLn = /.test(vb.vertexShader) && /, vSled \)/.test(vb.fragmentShader) && /vSled = sled/.test(vb.vertexShader), `${verge} meshes`);
  check('the limestone outcrops: marked vertices, the rest of the scenery as it was', kam > 1000 && kam === L.pec && ost > 0 && dolge === 0 && pic(vp) && /vKam > 0\.5/.test(vp.fragmentShader) && /vKam = kamen/.test(vp.vertexShader), `${kam} vertices of rock, ${ost} others, ${dolge} normals too long`);
  // (27. 12. 2026) winter: Render's seasonWorld whitens the vertices only, so each of these shaders lays the snow itself, by the world's season of the moment
  const mats = new Set([out.bankinaMat, out.matV]); out.root.traverse(o => { if (!o.isMesh || !o.material.customProgramCacheKey) return; if (/tm-(lica|strme|dalj)/.test(o.material.customProgramCacheKey())) mats.add(o.material); });
  const was = out.seasonKey, zima = [...mats].map(m => { const q = sh(m), v = (k) => { const n = m.version; out.seasonKey = k; return [m.defines && m.defines.TM_ZIMA, m.version > n].join(); };
    v('summer'); return v('winter') === '1.0,true' && v('autumn') === '0.0,true' && v('summer') === '0.0,false' && /TM_ZIMA/.test(q.fragmentShader); }); out.seasonKey = was;
  check('winter: snow on the ground, the rock and the far mountains, in winter only', mats.size >= 5 && zima.every(Boolean), `${zima.filter(Boolean).length} of ${mats.size} materials`);
  const vd = [...mats].map(sh).filter(q => /vHz \* mix/.test(q.fragmentShader) || /uHz/.test(q.fragmentShader));
  check('the valley: the forest shows through the haze, in clear weather only', vd.length === 1 && /vHz \* mix\( 1\.0/.test(vd[0].fragmentShader) && ((p, v) => { const far = (f) => { v.parent = { fog: { far: f } }; return vd[0].uniforms.uJas.value; }, ok = far(231) === 1 && far(164) === 0; v.parent = p; return ok; })(out.root.parent, out.root), `${vd.length} material`);
  const uv = brook.length === 1 && brook[0].geometry.attributes.uv; let wide = 0; if (uv) for (let i = 0; i < uv.count; i++) if (Math.abs(Math.abs(uv.getX(i)) - 0.8) > 1e-3) wide++;
  check('the streams: their picture runs along the bed', !!uv && wide === 0, uv ? `${uv.count} vertices` : 'no brook mesh');
}
// (28. 12. 2026) every quality: how often a pixel reads the picture (once on low, twice at most above; from 5 to 11 readings alone were half of the frame's
// time), without the filter along the slant, the grit picture left out where it does not show; the full plants not over their budget, their shadows from
// the coarser copies (Render's shadow pass drew every spray again)
const branja = (out, two) => {   // (two: the kinds read twice)
  const lm = new Map(), sh = (m) => { const q = { uniforms: {}, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader }; m.onBeforeCompile(q, {}); return q; };
  out.root.traverse(o => { const m = o.material, k = o.isMesh && m.customProgramCacheKey && /tm-(lica|strme|dalj|gozdtla|pec)([12]?)/.exec(m.customProgramCacheKey()); if (k) lm.set(m, k); });
  const kinds = new Set([...lm.values()].map(k => k[1])), slabi = [...lm].filter(([m, k]) => { const q = sh(m), f = q.fragmentShader, bare = k[1] === 'strme' || k[1] === 'gozdtla', want = two.includes(k[1]) ? 2 : 1;
    return !(k[2] === String(want) && (f.match(/texture2D\( uLica/g) || []).length === want && q.uniforms.uLica.value === out.licaTex && /TM_ZIMA > 0\.5|TM_ZIMA \)/.test(f) && m.defines && m.defines.TM_ZIMA && (!bare || (m.map && /^#undef USE_MAP/.test(f)))); }).map(([, k]) => k[0]);
  return { ok: kinds.size === 5 && slabi.length === 0 && out.licaTex.anisotropy === 1, d: `${lm.size} materials of ${kinds.size} kinds${slabi.length ? ', wrong: ' + slabi : ''}` };
};
texP.wear = new THREE.CanvasTexture({ width: 512, height: 512 });   // (as the game's: a canvas of the same size as the slopes' picture, which tmLica knows its faces by)
for (const tier of [1, 2]) {
  const out = ctx.World.build(new THREE.Scene(), T, texP, { density: 1, tier }), b = branja(out, ['lica']); let cast = 0, own = 0, most = 0, sen = 0, smost = 0;
  out.root.traverse(o => { if (!o.isInstancedMesh || !o.geometry.attributes.position) return; const v = o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; if (o.userData.tmSenca) { sen++; smost = Math.max(smost, v); } if (o.userData.tmFar) { most = Math.max(most, v); if (o.castShadow) own++; else cast++; } });
  check(`${tier === 1 ? 'medium' : 'high'} quality: the ground, the rock and the mountains from one reading, the wall two`, b.ok, b.d);
  let wear = 0, wrong = 0; out.root.traverse(o => { if (o.name !== 'roadwear') return; wear++; if (o.userData.lica || o.geometry.attributes.kamen || o.geometry.attributes.color.itemSize !== 4 || !o.material.transparent) wrong++; });
  check(`${tier === 1 ? 'medium' : 'high'} quality: the road's wear (cracks, patches) in its own material, not the wall's`, wear > 0 && wrong === 0, `${wear} meshes, ${wrong} wrong`);
  check(`${tier === 1 ? 'medium' : 'high'} quality: the plants' own budget, no shadow from the full shape`, cast > 0 && own === 0 && most < 400 && sen > 0 && smost < 200, `${cast} chunks, ${own} cast the full shape, at most ${most} vertices a plant, ${smost} its shadow`);
}
// low quality: the plants' full and simple shapes both freed when the world is let go (Render's buildWorld frees only the shape a mesh wears then)
{
  const P0 = THREE.BufferGeometry.prototype, d0 = P0.dispose, gone = new Set(), pairs = [];
  const out = ctx.World.build(new THREE.Scene(), T, texP, { density: 1, tier: 0 }), im = []; out.root.traverse(o => { if (o.isInstancedMesh) im.push([o, o.geometry]); });
  // (28. 12. 2026) its lighter shaders: the picture read once for each pixel (the full ones read it 5 to 11 times, that alone doubled the frame's time), the
  // snow in winter as there; the verge and the ground keep their grit picture on the material (tmWalls knows the old wall faces by it), without reading it
  const b = branja(out, []);
  check('low quality: the ground, the rock and the mountains from one reading of their picture', b.ok, b.d);
  const cam = { position: new THREE.Vector3() }, seen = new Map(im.map(([o, g]) => [o, new Set([g])]));
  if (out.dyn.afterCam) for (let i = 0; i < T.px.length; i += 40) { cam.position.set(T.px[i], T.hy[i] + 5, T.pz[i]); try { out.dyn.afterCam(cam, { x: T.px[i], z: T.pz[i], y: T.hy[i] }); } catch (e) {} for (const [o] of im) seen.get(o).add(o.geometry); }
  for (const [, q] of seen) if (q.size > 1) pairs.push(...q);
  P0.dispose = function () { gone.add(this); d0.call(this); };
  for (const [o] of im) { o.geometry.dispose(); o.dispose(); }
  P0.dispose = d0;
  check('low quality: both shapes of each plant freed with the world', pairs.length > 0 && pairs.every(g => gone.has(g)), `${pairs.length} shapes, ${pairs.filter(g => !gone.has(g)).length} left`);
}
console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(bad ? 1 : 0);
