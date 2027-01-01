// Koror and Tianmen draw only what is in the view (World.ext.vPogledu, js/world-chamarel.js inView; js/world-koror-obala.js, js/world-tianmen.js): with the tracks' own worlds,
// built in Node, along the road: every plant and every piece of the ground that touches the view is sent, and little more; what is kept off the camera (Koror's
// forest, layer 29) is left alone; the swapped geometry says which one it stands for (g.whole, js/render.js stillOk); a new season's key puts the whole tables back.
// @run with ^js/world-(chamarel|koror-obala|tianmen)\.js$
//   node tests/v-pogledu.test.js   (PROGE=<id,id>: only those)
'use strict';
const { loadCore } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');

const C = loadCore(), only = (process.env.PROGE || '').split(',').filter(Boolean); let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

for (const id of ['koror', 'tianmen']) {
  if (only.length && !only.includes(id)) continue;
  const { T, scene, out, THREE } = buildWorld(C, id), st = out.vPogledu, sun = new THREE.DirectionalLight(), cam = new THREE.PerspectiveCamera(60, 844 / 390, 0.1, 6000);
  scene.add(sun, sun.target); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60 });
  const hidden = []; out.root.traverse(m => { if (m.isInstancedMesh && !(m.layers.mask & 1)) hidden.push([m, m.instanceMatrix, m.count]); });
  const F = new THREE.Frustum(), P = new THREE.Matrix4(), S = new THREE.Sphere(), X = [0, 0, 0].map(() => new THREE.Vector3()), kje = {}, M = new THREE.Matrix4(); let lost = 0, looked = 0, order = 0, sent = 0, all = 0, ground = 0, view = 0;
  const PLACES = 14;
  for (let k = 0; k < PLACES; k++) {
    const i = Math.floor((k + 0.5) * (T.N - 40) / PLACES), j = i + 8; cam.position.set(T.px[i], T.hy[i] + 3, T.pz[i]); cam.lookAt(T.px[j], T.hy[j] + 1.5, T.pz[j]); cam.updateMatrixWorld(true);
    sun.target.position.set(T.px[i], T.hy[i], T.pz[i]); sun.position.set(T.px[i] + 60, T.hy[i] + 120, T.pz[i] + 40); sun.updateMatrixWorld(true); sun.target.updateMatrixWorld(true); out.dyn.afterCam(cam, null);
    F.setFromProjectionMatrix(P.multiplyMatrices(cam.projectionMatrix, M.copy(cam.matrixWorld).invert()));
    for (const c of st.inViewG) {
      const p = c.g0.attributes.position, I = c.g0.index && c.g0.index.array, W = 48, D = c.m.geometry; let z = 0; for (let q = 0; q < c.N; q++) if (c.now[q]) z += Math.min(W, c.n - q * W); if (D.drawRange.count !== z) order++; sent += z; all += c.n;
      for (let q = 0, at = 0; q < c.N; q++) {   // (seen: the run's first triangle, its corners against each plane: a box round a long slanted one would reach further than the triangle)
        const w = Math.min(W, c.n - q * W); for (let s = 0; s < 3; s++) X[s].fromBufferAttribute(p, I ? I[q * W + s] : q * W + s).applyMatrix4(c.m.matrixWorld);
        const seen = F.planes.every(e => X.some(x => e.distanceToPoint(x) > 0)); looked++; if (seen) view += w;
        if (c.now[q]) { ground += w; if (D.index.array[at] !== (I ? I[q * W] : q * W)) order++; at += w; } else if (seen) { lost++; kje[c.m.name || 'tla'] = (kje[c.m.name || 'tla'] || 0) + 1; } }
    }
    for (const c of st.inView) { const g = flat(c.m.geometry); sent += g * c.m.count; all += g * c.n; if (c.sh) continue; const have = new Set(c.now.subarray(0, c.m.count)); if (have.size !== c.m.count) order++;
      for (let q = 0; q < c.n; q++) { if (have.has(q)) continue; looked++; S.center.setFromMatrixPosition(M.fromArray(c.M0.array, q * 16)).applyMatrix4(c.m.matrixWorld); S.radius = 0.01;   // (where it stands; its geometry's own sphere is the whole chunk's)
        if (F.intersectsSphere(S)) { lost++; const e = 'primerki ' + st.inView.indexOf(c); kje[e] = (kje[e] || 0) + 1; } } }
  }
  check(`${id}: only what is in the view, nothing in it missing, the old order`, !lost && !order && looked > 1e5, `${lost} lost of ${looked} looked at, ${order} out of order${lost ? ' ' + JSON.stringify(kje) : ''}`);
  // (Koror's road curls on one small island: 44 % of its ground lies within the 103° of the view, at Tianmen 16 %)
  check(`${id}: less than half of the whole sent, of the ground little beyond the view (and the shadows)`, st.inView.length > 100 && st.inViewG.length > 100 && sent / all < 0.5 && ground / view < 1.7, `${(100 * sent / all).toFixed(1)} %, the ground ${(ground / view).toFixed(2)} × what is in the view, ${st.inView.length} meshes of plants and things, ${st.inViewG.length} pieces of the ground`);
  check(`${id}: a chosen geometry says which one it stands for (Render's cut of what is out of the view needs it)`, st.inViewG.every(c => c.m.geometry === c.g && c.g.whole === c.g0));
  check(`${id}: what is kept off the camera left alone`, hidden.every(([m, a, k]) => m.instanceMatrix === a && m.count === k) && (id !== 'koror' || hidden.length > 0), `${hidden.length} meshes`);
  out.seasonKey = 'autumn'; const whole = st.inView.every(c => c.m.instanceMatrix === c.M0 && c.m.count === c.n) && st.inViewG.every(c => c.m.geometry === c.g0); cam.position.x += 5; cam.updateMatrixWorld(true); out.dyn.afterCam(cam, null);
  check(`${id}: a new season paints the whole tables, the next picture is chosen again`, whole && out.seasonKey === 'autumn' && st.inViewG.every(c => c.m.geometry === c.g) && st.inView.every(c => c.m.instanceMatrix === c.M));
}
function flat(g) { return (g.index || g.attributes.position).count; }
console.log(bad ? `${bad} of ${n} checks failed` : `all ${n} checks passed`); process.exit(bad ? 1 : 0);
