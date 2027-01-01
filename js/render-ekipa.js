/* =========================================================================
   RENDER — the pit crews on SREDNJA and VISOKA: only the men who can be seen (P6, 1. 1. 2027; docs/igra.md).
   With 22 cars the pit lane holds 70 to 80 men. Each kind of part of theirs (trunk, head, helmet, arms, legs) is one InstancedMesh for all
   of them, drawn whole into the picture and into the shadow map as soon as one corner of the pits showed: 270 thousand vertices at the start
   on Pembrey, where not a single man is in the picture. Here every man's parts are kept apart (src) and each frame, once the camera stands,
   the men inside the view, or whose shadow can fall into it, are put to the front of their sets, with their colours and skins; the rest
   are not drawn. The very same men, figures and shadows: the picture does not change. NIZKA has its own sets (js/render.js, crewGeosLo).
   Render.ext.ekipa: { build(M, pack, skin) (js/render.js setupCrew), frame(crew, camera, sun) (js/render.js frame), hold (true: all the men, as it was), n }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || typeof THREE === 'undefined') return;
  const R = 1.8, TALL = 2.3, LONG = 60;   // (a man with his arms out, from his middle; how high a shadow is thrown from; the longest shadow worth a thought, m)
  const _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _a = new THREE.Vector3();
  const E = {
    hold: false, n: 0,
    /* M: the sets by name, pack: the names (trunk, head, helmet: one instance a man; the other four: two), skin: the heads' colours */
    build(M, pack, skin) {
      const S = {}, src = pack.map((k) => { const a = M[k].instanceMatrix.array.slice(); S[k] = { setMatrixAt: (i, m) => { m.toArray(a, i * 16); } }; return a; });
      return { S, src, pack, col: pack.map((k) => M[k].instanceColor.array.slice()), skin: skin.array.slice(), men: [], was: [-1] };
    },
    frame(c, cam, sun) {
      const lo = c && c.lo; if (!lo || !lo.src || !c.grp.visible) return;
      const M = c.M, men = lo.men; men.length = 0;
      cam.updateMatrixWorld(); _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      const dx = sun.target.position.x - sun.position.x, dy = sun.position.y - sun.target.position.y, dz = sun.target.position.z - sun.position.z;
      const h = Math.hypot(dx, dz) || 1, l = Math.min(LONG, TALL * h / Math.max(0.01, dy)), sx = dx / h * l, sz = dz / h * l;
      for (let k = 0; k < c.men.length; k++) if (E.hold || sees(c.men[k], sx, sz)) men.push(k);
      E.n = men.length;
      // the colours go over only when other men are drawn than a frame ago
      let same = lo.was.length === men.length; for (let i = 0; same && i < men.length; i++) same = lo.was[i] === men[i];
      if (!same) lo.was = men.slice();
      lo.pack.forEach((key, q) => {
        const im = M[key], w = q > 2 ? 2 : 1, a = im.instanceMatrix.array, s = lo.src[q], ca = im.instanceColor.array, cs = lo.col[q]; let n = 0;
        for (let i = 0; i < men.length; i++) { const k = men[i]; if (q === 2 && !c.men[k].helmet) continue;
          for (let t = 0, o = n * 16 * w, u = k * 16 * w; t < 16 * w; t++) a[o + t] = s[u + t];
          if (!same) for (let t = 0, o = n * 3 * w, u = k * 3 * w; t < 3 * w; t++) ca[o + t] = cs[u + t];
          n++; }
        im.count = n * w; im.visible = n > 0; im.instanceMatrix.updateRange.count = im.count * 16; im.instanceMatrix.needsUpdate = true;
        if (!same) im.instanceColor.needsUpdate = true;
      });
      if (!same) { const sk = M.head.geometry.attributes.crewSkin, a = sk.array;
        for (let i = 0; i < men.length; i++) for (let t = 0; t < 3; t++) a[i * 3 + t] = lo.skin[men[i] * 3 + t];
        sk.needsUpdate = true; }
    },
  };
  // the man, or any part of the strip his shadow lies in, on the inner side of every plane of the view
  function sees(m, sx, sz) {
    for (const p of _f.planes) { const d = p.distanceToPoint(_a.set(m.x, m.y + 1, m.z)), e = d + p.normal.x * sx - p.normal.y * 1.2 + p.normal.z * sz; if (d < -R && e < -R) return false; }
    return true;
  }
  Render.ext.ekipa = E;
})();
