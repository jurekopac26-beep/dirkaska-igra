// Tianmen, what stands behind the car: the valley's far hills in the haze (js/world-dolina-bt.js, LAND.tianmen.megla) and the end face of a
// level fill beside a slope running down past it (js/world-realizem1.js; the hole in the pit of the hairpin at ~1910 m, right). The whole world
// built in Node in the page's order. And the shoulder's colours (def.bankina). Killar, on the same file, keeps the common haze.
// @run with ^js/world-(dolina-bt|realizem1|tianmen)\.js$
//   node tests/tianmen-dolina.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// the least haze of the nodes 600 m and more from a camera over the road at m: [dry, rain] (the camera's reach 271 and 204 m, js/render.js)
const least = (w, m) => [271, 204].map(far => { const { T, out } = w, F = out.dyn.irFar, i = T.idx(T.startS + m), p = { x: T.px[i], y: T.hy[i] + 6, z: T.pz[i] };
  F.upd(F, { far, position: p }); const h = F.mesh.geometry.attributes.aHz.array; let v = 1;
  for (let k = 0; k < h.length; k++) if (Math.hypot(F.P0[k * 3] - p.x, F.P0[k * 3 + 1] - p.y, F.P0[k * 3 + 2] - p.z) > 600) v = Math.min(v, h[k]);
  return v; });

{
  const w = buildWorld(C, 'tianmen', null, true), { T, scene, THREE, out } = w;
  for (const m of [1710, 2510, 3810]) { const [dry, wet] = least(w, m);
    check(`${m} m: the far hills in the haze, still there in the dry, all but gone in rain`, dry > 0.7 && dry < 0.85 && wet > 0.94, `dry ${dry.toFixed(2)}, rain ${wet.toFixed(2)}`); }
  // the hole: from the slope's last sample (~1926 m) to the fill's first (~1928 m), between the two's heights: the fill's end face is there, facing us
  const meshes = []; scene.traverse(o => { if (o.isMesh && o.name !== 'dolina') meshes.push(o); });
  const R = new THREE.Raycaster(), at = (d, o, y) => { const i = T.idx(T.startS + 1926) + d; return new THREE.Vector3(T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o); };
  let hit = 0, all = 0; const miss = [];
  for (const o of [13, 15, 17, 19]) for (const y of [-6, -7]) { all++;
    const a = at(0, o, y), b = at(1, o, y); R.set(a, b.clone().sub(a).normalize()); R.near = 0; R.far = a.distanceTo(b);
    if (R.intersectObjects(meshes, false).length) hit++; else miss.push(`${o}/${y}`); }
  check('1910 m, right: the end of the level fill in the hairpin\'s pit is closed', hit === all, `${hit} of ${all} rays stopped${miss.length ? ', through at ' + miss.join(' ') : ''}`);
  // the shoulder (def.bankina): from above, grey on the paved strip and the forest floor's green past it, where the barrier stands far enough out
  let g = 0, f = 0, all2 = 0; const w0 = T.w, D = new THREE.Vector3(0, -1, 0), M = meshes.filter(o => !o.isInstancedMesh);
  const hue = (i, o) => { R.set(new THREE.Vector3(T.px[i] + T.nx[i] * o, T.hy[i] + 0.4, T.pz[i] + T.nz[i] * o), D); R.near = 0; R.far = 1.2;
    const h = R.intersectObjects(M, false).find(q => q.object.geometry.attributes.color && !q.object.userData.rob); if (!h) return null;
    const c = h.object.geometry.attributes.color; return [0, 1, 2].map(k => (c.array[h.face.a * c.itemSize + k] + c.array[h.face.b * c.itemSize + k] + c.array[h.face.c * c.itemSize + k]) / 3); };
  for (let m = 700; m < 2700 && all2 < 12; m += 60) for (const sd of [1, -1]) { const i = T.idx(T.startS + m); if ((sd > 0 ? T.br : T.bl)[i] < w0 + 6) continue;
    const a = hue(i, sd * (w0 + 1.6)), b = hue(i, sd * (w0 + 4.4)); if (!a || !b) continue; all2++;
    if (Math.max(...a) - Math.min(...a) < 0.2 * Math.max(...a)) g++; if (b[1] > b[0] && b[1] > 1.2 * b[2]) f++; }
  check('the shoulder: a grey paved strip by the asphalt, the forest floor past it, the patches off the strip', all2 >= 6 && g === all2 && f === all2 && out.robBankina > 0, `${all2} places, grey ${g}, green ${f}, ${out.robBankina} triangles of patches left out`);
  // (25. 12. 2026) the map's second footway (way 1315619189) where it runs closer than the barrier: slabs past the barrier, none over the edge of the
  // road; the outcrops off the streams' beds and off the road
  const q0 = (x, z) => { let q = 1e9; for (let i = 0; i < T.px.length; i++) { const dx = x - T.px[i], dz = z - T.pz[i]; if (Math.abs(dx) > 40 || Math.abs(dz) > 40) continue;
    const lat = dx * T.nx[i] + dz * T.nz[i]; q = Math.min(q, Math.hypot(lat, Math.max(0, Math.abs(dx * T.tx[i] + dz * T.tz[i]) - T.ds)) - (lat > 0 ? T.br[i] : T.bl[i])); } return q; };
  const pot = out.marks.pot, pec = out.marks.pec, off = pot.map(p => q0(p[0], p[1])), St = T.def.streams;
  check('the footway by the road: its slabs past the barrier', pot.length >= 10 && off.every(d => d > 0.85), `${pot.length} slabs, nearest ${Math.min(...off).toFixed(2)} m past it`);
  const trg = out.marks.trg; let kr = 0, cone = 0;
  out.root.traverse(m => { if (!m.isMesh || !m.userData.rob) return; const p = m.geometry.attributes.position.array, c = m.geometry.attributes.color; if (c.itemSize === 4) { kr++; return; }
    for (let k = 0; k + 53 < p.length; k += 9) { let same = false; for (const v of [0, 3, 6]) if ([1, 2, 3, 4, 5].every(q => [0, 3, 6].some(u => p[k + q * 9 + u] === p[k + v] && p[k + q * 9 + u + 1] === p[k + v + 1] && p[k + q * 9 + u + 2] === p[k + v + 2]))) same = true; if (same && Math.max(p[k + 1], p[k + 4], p[k + 7]) - Math.min(p[k + 1], p[k + 4], p[k + 7]) > 0.15) cone++; } });
  check('the paved area at the road\'s end (def.obcestje.trg): past the barrier', trg.length > 60 && trg.every(p => q0(p[0], p[1]) > 0.8), `${trg.length} pieces`);
  check('the roadside: soft-edged patches, no six-sided cones for shrubs (the flat stones under 15 cm stay)', kr > 0 && out.robGrm > 1000 && cone === 0, `${kr} meshes of patches, ${out.robGrm} clumps, ${cone} cones left`);
  const bed = (x, z) => Math.min(...St.flatMap(q => { const o = []; for (let k = 0; k + 3 < q.length; k += 2) { const ux = q[k + 2] - q[k], uz = q[k + 3] - q[k + 1], t = Math.max(0, Math.min(1, ((x - q[k]) * ux + (z - q[k + 1]) * uz) / (ux * ux + uz * uz))); o.push(Math.hypot(x - q[k] - ux * t, z - q[k + 1] - uz * t)); } return o; }));
  check('the limestone outcrops: none in a stream\'s bed, none on the road', pec.length > 60 && pec.every(p => bed(p[0], p[1]) > p[2] * 0.9 && q0(p[0], p[1]) > 0.8), `${pec.length} outcrops`);
}
{
  const [dry, wet] = least(buildWorld(C, 'killar', null, true), 1500);
  check('Killar: the common haze (its floor 0.3) unchanged', dry > 0.29 && dry < 0.6 && Math.abs(dry - wet) < 0.05, `dry ${dry.toFixed(2)}, rain ${wet.toFixed(2)}`);
}
console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(bad ? 1 : 0);
