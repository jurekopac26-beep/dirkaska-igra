/* Gravel on a road of asphalt and gravel (def.surf: Kildare, Harju, Krásna Hôrka), looks only; the driving and the crashes are as they were:
   1. World.makadam.sivi: the soft seam where the asphalt ends and the gravel begins (js/world.js's gravelSeams, as on Medvode: the gravel's
      tongues along the wheel tracks, a film of sand ~5 m back onto the asphalt), one draw call a track. A builder calls it with its road's own
      shading; no seam on a frozen track, on a banked road (the overlay lies flat) or where the track has no gravel.
   2. Render.ext.makadam: what the tyres carry off the gravel. A wheel on gravel or bare earth picks up dust (full after PICK m); back on the
      asphalt, the kerbs or the paving it lays it down as a pale trail, fainter with every metre (gone after `doseg` m), and the trail itself
      fades away over `cas` seconds (80 m, 3 min: the user's choice C, 22. 12. 2026). In the rain it is mud: darker. None on snow or ice, none on
      a frozen track (js/render.js's call). One mesh (js/render.js's Skids, a fading set), made when the first trail is laid. */
(function () {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------------- 1. the seams ---------------- */
  if (typeof World !== 'undefined' && World.api && World.api.gravelSeams) {
    const tones = new WeakMap();
    // the gravel picture's mean colour (0..1, cached): the trail's colour on this track is the gravel's own
    const meanCol = (t) => {
      if (t && tones.has(t)) return tones.get(t);
      let c = [0.5, 0.45, 0.38];
      try { const im = t && t.image && t.image.getContext ? t.image : null;
        if (im) { const D = im.getContext('2d').getImageData(0, 0, im.width, im.height).data; let r = 0, g = 0, b = 0, n = 0;
          for (let k = 0; k < D.length; k += 16) { r += D[k]; g += D[k + 1]; b += D[k + 2]; n++; } c = [r / n / 255, g / n / 255, b / n / 255]; } } catch (e) { /* (no canvas: the default) */ }
      if (t) tones.set(t, c); return c;
    };
    World.makadam = {
      // o: gravelSeams' own (js/world.js). null: no seam built
      sivi(root, T, o) {
        const d = T && T.def;
        if (!d || d.test || d.pending || !T.sf || T.bank) return null;
        const m = World.api.gravelSeams(root, T, o);
        if (m) { const c = meanCol(o.grav); m.userData.ton = [0, 1, 2].map(k => clamp(c[k] * o.gt[k] * 1.12, 0.2, 0.9)); }   // (dust: a little paler than the packed road)
        return m;
      },
    };
  }

  /* ---------------- 2. the trail ---------------- */
  if (typeof Render === 'undefined' || !Render.ext || !Render.ext.sled) return;
  // the pieces: SEG m under the player's wheels; a rival's lie coarser on the hard road, SEG_R m, and only its rear wheels (k 0, 1) lay them, for
  // the front ones too, which run on the same line. MAX of them: the fullest field (Kildare, 26 cars) lays ~15300 in 3 minutes; past it the oldest go first
  const PICK = 5, SEG = 0.8, SEG_R = 2.5, JUMP = 8, MAX = 18000;
  const DRY = [0.6, 0.51, 0.39], MUD = [0.27, 0.215, 0.15];
  const PALE = [0.8, 0.73, 0.62], O = { doseg: 80, cas: 180, moc: 0.7 };   // (the trail's reach in m, its life in s, its alpha where laid by a full tyre)
  let S = null, gen = 1, stale = true, ton = DRY;
  const state = (v) => { let s = v.mk; if (!s || s.gen !== gen) s = v.mk = { gen, d: new Float32Array(6), x: new Float32Array(6), z: new Float32Array(6), on: new Uint8Array(6) }; return s; };
  const setup = () => {
    if (!S) { S = Render.ext.sled(MAX, O.cas); S.mesh.renderOrder = 2.05; }   // (the dust lies over the rubber)
    if (stale) { stale = false; const w = Render.world; S.onWorld(w); const m = w && w.root && w.root.getObjectByName('roadSeams'); const t = (m && m.userData.ton) || DRY; ton = [0, 1, 2].map(k => t[k] + (PALE[k] - t[k]) * 0.4); }   // (loose dust: paler than the packed road)
  };
  Render.ext.makadam = {
    // a wheel k of the car's view v, on the ground at (px, pz), y over the track's height: surf as Core's (c.ws). wet: rain; cold: snow or ice; me: the player's car
    kolo(v, k, surf, px, pz, y, wet, cold, me) {
      if (O.moc <= 0 || k > 5) return;
      const s = state(v);
      if (!s.on[k]) { s.on[k] = 1; s.x[k] = px; s.z[k] = pz; return; }
      const d = Math.hypot(px - s.x[k], pz - s.z[k]), loose = surf === 3 || surf === 5 || surf === 6, hard = surf <= 1 || surf === 4 || surf >= 7;
      if (d < (hard && !me ? SEG_R : SEG)) return;
      const x0 = s.x[k], z0 = s.z[k]; s.x[k] = px; s.z[k] = pz;
      if (d > JUMP) return;   // (a jump, a reset: no trail across it)
      const d0 = s.d[k];
      if (loose) { s.d[k] = cold ? 0 : Math.min(1, d0 + d / PICK); return; }
      if (d0 <= 0) return;
      const d1 = Math.max(0, d0 - d / (hard ? O.doseg : 12)); s.d[k] = d1;   // (the grass wipes the tyres sooner)
      if (!hard || cold) return;
      if (!me && k > 1) return;
      setup();
      const c = wet ? MUD : ton, A = O.moc * (wet ? 0.85 : 1), al = (q) => { const a = A * Math.pow(q, 1.3); return me ? a : 1 - (1 - a) * (1 - a); }, a0 = al(d0), a1 = al(d1);   // (a rival's: as two trails, one over the other)
      if (a0 < 0.02) return;
      S.add(x0, z0, px, pz, 0.16, c[0], c[1], c[2], a0, a1, y, y);   // (a tyre wide)
    },
    // every frame: the trails a little fainter, then up to the GPU
    flush(now) { if (S) { S.tick(now); S.flush(); } },
    // a new world, a new race: no trails, clean tyres
    clear() { gen++; stale = true; if (S) S.clear(); },
    // (for the tests and the pictures) { doseg, cas, moc }
    nastavi(o) { Object.assign(O, o || {}); if (S) S.fade = O.cas; return Object.assign({}, O); },
    get stanje() { return { n: S ? S.n : 0, max: MAX, ton: ton.slice(), o: Object.assign({}, O) }; },
  };
})();
