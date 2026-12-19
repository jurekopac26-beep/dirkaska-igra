/* =========================================================================
   WORLD — Luanda, Angola on the phone budget (camera behind the car): the stutter the full lap showed on a phone (Pixel 7 landscape,
   CPU ×4: p99 33 ms, the worst on the hill by Chicala, ~1.9 km, 168 draw calls / 557k vertices, and at the Marginal's end and the finish).
   The ground's own low tufts of grass and red soil (js/world-realizem-bt4.js, World.ext.luandaRob: meshes named 'rob') were drawn twice,
   once more in the shadow pass (~11 draws, ~63k vertices on the hill), and on every tier to the far end of the view. So here, after the
   build (js/world-luanda.js, unchanged):
   - the 'rob' meshes cast no shadow (as the other tracks' tufts, js/world-chase-bt10.js and the later groups: half-metre grass does not
     need one from behind the car); they still receive the shadows of the trees and the cars;
   - on the lowest tier (NIZKA, the phone budget) a 'rob' chunk farther than ROB_R m from the camera is not drawn (its tufts are under a
     pixel there on a phone's screen); on the higher tiers they stay as they are.
   The road, the terrain, the race day's people and objects (js/world-luanda-dan.js), the barriers and the driving stay as they are.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.ext || !World.ext.luanda || typeof THREE === 'undefined') return;
  const base = World.ext.luanda, ROB_R = 130;
  const _c = new THREE.Vector3();

  const f = function (scene, tex, opts) {
    const out = base.apply(this, arguments);
    if (!out || !out.root) return out;
    const rob = [];
    out.root.traverse(m => { if (m.isMesh && m.name === 'rob') { m.castShadow = false; rob.push(m); } });
    out.lt = { rob: rob.length, cut: 0 };
    if (!rob.length || !opts || opts.tier !== 0) return out;
    // the chunks' centres and radii (world space; the chunk meshes do not move)
    out.root.updateMatrixWorld(true);
    const C = rob.map(m => { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere; const p = s.center.clone().applyMatrix4(m.matrixWorld); return { m, x: p.x, z: p.z, r: s.radius, off: false }; });
    // once per frame: the renderer walks the scene's matrices before it draws (scene.autoUpdate), the root among them; no allocation here
    const root = out.root, upd = root.updateMatrixWorld;
    root.updateMatrixWorld = function (force) {
      const cam = typeof Render !== 'undefined' && Render.camera;
      if (cam) {
        cam.getWorldPosition(_c); let cut = 0;
        for (let i = 0; i < C.length; i++) {
          const o = C[i], dx = o.x - _c.x, dz = o.z - _c.z, R = ROB_R + o.r, far = dx * dx + dz * dz > R * R;
          if (far) { if (o.m.visible) { o.m.visible = false; o.off = true; } cut++; }
          else if (o.off) { o.m.visible = true; o.off = false; }
        }
        out.lt.cut = cut;
      }
      return upd.call(this, force);
    };
    return out;
  };
  World.ext.luanda = Object.assign(f, base);
})();
