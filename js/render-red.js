/* =========================================================================
   RENDER — the order the opaque things of the race are drawn in on NIZKA (docs/hitrost-nizka.md, 28. 12. 2026).
   three.js draws them by shader program, so the ground, the costliest pixels of the picture, often came first and was then covered by the
   woods, the houses and the cars in front of it: paid for twice. Here the ground is drawn last (after the road, which hides the ground
   under it, and that after everything that stands on them), each group from near to far: a phone's GPU skips the pixels that are already covered.
   The picture is the same: what is seen is decided by the depth, not by the order. renderOrder and the groups count before it, as in three.js,
   and the transparent things keep their own order. On the tracks of js/render-svetloba.js's light (svet.on: the live ones and Monaco), on
   NIZKA alone, and only while the race's scene is drawn: the garage and the menu as before.
   Render.ext.red: { frame(renderer, def, tier), off(renderer), rank(object, material), debug } (js/render.js frame)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || typeof THREE === 'undefined') return;
  const WIDE = 40, UP = 0.6, SEE = 64;   // (the ground: at least so many metres across, its normals pointing up so much on the average of so many of its corners)
  const debug = { on: null };   // (0, 1: the harness and the tests; null as the quality and the track say)
  const flat = new WeakMap();   // a shape -> is it ground
  function ground(g) {
    let f = flat.get(g); if (f != null) return f;
    const p = g.attributes.position, n = g.attributes.normal; f = false;
    if (p && n && p.count > 2) {
      const s = Math.max(1, Math.floor(p.count / SEE)); let k = 0, up = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let i = 0; i < p.count; i += s) { const x = p.getX(i), z = p.getZ(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); up += n.getY(i); k++; }
      f = Math.max(x1 - x0, z1 - z0) >= WIDE && up / k >= UP;
    }
    flat.set(g, f); return f;
  }
  // 0 what stands on the ground, 1 the road, 2 the ground
  function rank(o, m) { return o.isInstancedMesh || o.isSkinnedMesh || !o.isMesh ? 0 : m.userData.asLook ? 1 : m.userData.grassLook || ground(o.geometry) ? 2 : 0; }
  function order(a, b) {
    if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder;
    if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
    const q = rank(a.object, a.material) - rank(b.object, b.material); if (q) return q;
    return a.z !== b.z ? a.z - b.z : a.id - b.id;
  }
  const on = (def, tier) => debug.on != null ? !!debug.on : tier === 0 && !!(def && Render.ext.svet && Render.ext.svet.on(def));
  let set = false;
  function frame(R, def, tier) { set = on(def, tier); if (set) R.setOpaqueSort(order); }
  function off(R) { if (set) { R.setOpaqueSort(null); set = false; } }
  Render.ext.red = { frame, off, rank, order, debug };
})();
