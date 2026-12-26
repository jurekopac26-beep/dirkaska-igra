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

const { T, scene, THREE, out } = buildWorld(C, 'tianmen');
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
  let kr = 0, cone = 0;
  out.root.traverse(m => { if (!m.isMesh || !m.userData.rob) return; const p = m.geometry.attributes.position.array, c = m.geometry.attributes.color; if (c.itemSize === 4) { kr++; return; }
    const V = [0, 3, 6]; for (let k = 0; k + 53 < p.length; k += 9) {   // (six triangles in a row round one tip)
      const same = V.some(v => [1, 2, 3, 4, 5].every(q => V.some(u => [0, 1, 2].every(e => p[k + q * 9 + u + e] === p[k + v + e]))));
      if (same && Math.max(p[k + 1], p[k + 4], p[k + 7]) - Math.min(p[k + 1], p[k + 4], p[k + 7]) > 0.15) cone++; } });
  check('the roadside: soft-edged patches, no six-sided cones for shrubs (the flat stones under 15 cm stay)', kr > 0 && out.robGrm > 1000 && cone === 0, `${kr} meshes of patches, ${out.robGrm} clumps, ${cone} cones left`);
}
{
  const pec = out.marks.pec, bed = (x, z) => { let d = 1e9; for (const q of T.def.streams) for (let k = 0; k + 3 < q.length; k += 2) { const ux = q[k + 2] - q[k], uz = q[k + 3] - q[k + 1], t = Math.max(0, Math.min(1, ((x - q[k]) * ux + (z - q[k + 1]) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - q[k] - ux * t, z - q[k + 1] - uz * t)); } return d; };
  check('the limestone outcrops: none in a stream\'s bed, none on the road', pec.length > 60 && pec.every(p => bed(p[0], p[1]) > p[2] * 0.9 && past(p[0], p[1]) > 0.8), `${pec.length} outcrops`);
}
console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(bad ? 1 : 0);
