// Tianmen, what stands behind the car: the valley's far hills in the haze (js/world-dolina-bt.js, LAND.tianmen.megla) and the end face of a
// level fill beside a slope running down past it (js/world-realizem1.js; the hole in the pit of the hairpin at ~1910 m, right). The whole world
// built in Node in the page's order. Killar, on the same file, keeps the common haze.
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
  const w = buildWorld(C, 'tianmen', null, true), { T, scene, THREE } = w;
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
}
{
  const [dry, wet] = least(buildWorld(C, 'killar', null, true), 1500);
  check('Killar: the common haze (its floor 0.3) unchanged', dry > 0.29 && dry < 0.6 && Math.abs(dry - wet) < 0.05, `dry ${dry.toFixed(2)}, rain ${wet.toFixed(2)}`);
}
console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(bad ? 1 : 0);
