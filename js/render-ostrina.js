/* =========================================================================
   RENDER — how sharp the ground's picture is read at a slant on NIZKA (docs/hitrost-nizka.md, 28. 12. 2026).
   The world's textures are read with anisotropic filtering, 4 to 8 reads for each read the shader asks for, and the ground materials ask for
   four to ten a pixel: on the slowest tracks a quarter of the whole picture's time. Seen from the camera behind the car the difference on
   the ground cannot be made out. On NIZKA: the ground and the solid things once, the asphalt twice. Left as they are: whatever is cut out or
   see-through (the fences' mesh far away would vanish), so also a texture that such a material shares, and a picture that repeats neither
   way: a drawn sign (the words on the run-offs, the boards), not a pattern; read once its words cannot be made out from afar.
   Only the reading is set on the GPU's texture; texture.anisotropy stays as it was made, so a better quality gets it back whole.
   On the tracks of js/render-svetloba.js's light (svet.on), on NIZKA alone.
   Render.ext.ostrina: { frame(renderer, scene, def, tier), debug, stat } (js/render.js frame)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || typeof THREE === 'undefined') return;
  const EVERY = 90;   // (frames between two looks round in any case; at once when a texture came to the GPU or was sent there again, which sets its reads
                      // back: a look only every so often changed the ground's look a second or two into the race)
  const debug = { on: null };   // (0, 1: the harness and the tests; null as the quality and the track say)
  const stat = { ground: 0, road: 0, set: 0 };
  let cur = false, wait = 0, had = -1, done = new Map();   // done: a texture -> [its GPU texture, the version there, the reads set on it]
  const on = (def, tier) => debug.on != null ? !!debug.on : tier === 0 && !!(def && Render.ext.svet && Render.ext.svet.on(def));
  const reads = (m) => m.transparent || m.alphaTest > 0 ? 0 : m.userData.asLook ? 2 : 1;   // (0: as made)
  const sign = (t) => t.wrapS !== THREE.RepeatWrapping && t.wrapT !== THREE.RepeatWrapping;
  function put(R, t, n) {
    const p = R.properties.get(t), w = p.__webglTexture; if (!w) return false;
    const ext = R.extensions.get('EXT_texture_filter_anisotropic'); if (!ext) return false;
    const gl = R.getContext(); R.state.bindTexture(gl.TEXTURE_2D, w);
    gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(n, R.capabilities.getMaxAnisotropy())); return true;
  }
  function look(R, scene) {
    const want = new Map();
    scene.traverse((o) => { if (!o.material) return; const L = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of L) { const t = m.map; if (!t || !(t.anisotropy > 1) || t.isCubeTexture) continue; const n = !sign(t) && reads(m) || t.anisotropy; want.set(t, Math.max(n, want.get(t) || 0)); } });
    stat.ground = stat.road = 0; let any = false;
    for (const [t, n] of want) {
      if (n >= t.anisotropy && !done.has(t)) continue;
      if (n === 1) stat.ground++; else if (n === 2) stat.road++;
      const p = R.properties.get(t), w = p.__webglTexture, d = done.get(t); if (d && d[0] === w && d[1] === p.__version && d[2] === n) continue;
      if (put(R, t, n)) { done.set(t, [w, p.__version, n]); stat.set++; any = true; }
    }
    for (const t of done.keys()) if (!want.has(t) || !R.properties.get(t).__webglTexture) done.delete(t);   // (gone with its track)
    if (any) R.state.unbindTexture();
  }
  function back(R) { let any = false; for (const [t, d] of done) if (R.properties.get(t).__webglTexture === d[0]) any = put(R, t, t.anisotropy) || any; done = new Map(); if (any) R.state.unbindTexture(); }
  const anew = (R) => { const n = R.info.memory.textures; if (n !== had) { had = n; return true; } for (const [t, d] of done) { const p = R.properties.get(t); if (p.__webglTexture !== d[0] || p.__version !== d[1]) return true; } return false; };
  function frame(R, scene, def, tier) {
    const w = on(def, tier);
    if (w !== cur) { cur = w; wait = 0; if (!w) back(R); }
    if (w && (anew(R) || wait-- <= 0)) { wait = EVERY; look(R, scene); }
  }
  Render.ext.ostrina = { frame, debug, stat };
})();
