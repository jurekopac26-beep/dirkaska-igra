/* =========================================================================
   WORLD — El Castaño, Venezuela (theme 'elcastano'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's
   style; its own things in S.extra. The narrow road up the coastal range from El Castaño (tools/elcastano/build.py): the wet cloud forest close
   on both sides (tall broadleaf trees, the world builder's), the Río Madre Vieja and its streams in their beds (def.riverBeds), parrots in the
   trees, guardrails in the sharp bends, no snow. The road's three short bridges (def.bridges, OpenStreetMap's bridge=yes; js/core.js keeps the
   guardrails off them): a concrete deck with a low concrete parapet on each side, drawn here. The land beyond the corridor: the ridges of the
   range round the road (def.farDem, irFar of js/world-iroha.js). Only geographic names; no signs of firms.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore || !World.api) return;
  const API = World.api;
  const { GB, box } = API;
  const CONC = [0.66, 0.65, 0.61], CONC2 = [0.52, 0.51, 0.48];

  // the bridges: along each span (a metre more at each end) the deck's edge under the road and a parapet on both sides, in 2 m pieces
  function bridges(g, T, def) {
    let n = 0;
    for (const [a, b] of def.bridges || []) {
      for (let d = a - 1; d < b + 1; d += 2) {
        const i = T.idx(T.startS + d + 1), x = T.px[i], z = T.pz[i], y = T.hy[i], ang = Math.atan2(T.tz[i], T.tx[i]);
        for (const sd of [-1, 1]) {
          const o = T.w + 0.35, px = x + T.nx[i] * o * sd, pz = z + T.nz[i] * o * sd;
          box(g, px, y - 0.05, pz, 2.05, 0.85, 0.3, ang, CONC, CONC2, true);   // (the parapet, 0.8 m above the deck)
          box(g, x + T.nx[i] * (T.w + 0.1) * sd, y - 0.9, z + T.nz[i] * (T.w + 0.1) * sd, 2.05, 0.85, 0.5, ang, CONC2, CONC2, true);   // (the deck's edge)
        }
        n++;
      }
    }
    return n;
  }

  // the water in the beds of the river and the streams (def.riverBeds, OpenStreetMap; vrPrep's P.rivers: the water level along each, the bed
  // dug under it): a ribbon of the bed's width at that level, left out where it runs under the road (a bridge or a culvert); js/sfx-okolje.js
  // hears it (waterMat: its shape, < 9 m wide, a brook)
  function waters(g, T) {
    const R = (API.VR && API.VR.rivers) || [], gH = API.vrGround || (() => -1e9), nearRoad = (x, z) => { const i = T.nearestIdx(x, z); return Math.hypot(x - T.px[i], z - T.pz[i]) < T.w + 2; };
    let n = 0;
    for (const r of R) {
      const P = r.pts, h = r.h, hw = r.w / 2;
      for (let k = 0; k + 1 < P.length; k++) {
        const [x1, z1] = P[k], [x2, z2] = P[k + 1], tx = x2 - x1, tz = z2 - z1, l = Math.hypot(tx, tz) || 1, ox = -tz / l * hw, oz = tx / l * hw;
        if (nearRoad(x1, z1) || nearRoad(x2, z2) || nearRoad((x1 + x2) / 2, (z1 + z2) / 2)) continue;
        const at = (x, z, y) => [x, Math.max(y, gH(x, z) + 0.12), z];   // (on the terrain mesh where its 20 m cells smooth the dug bed away)
        const a = at(x1 + ox, z1 + oz, h[k]), b = at(x2 + ox, z2 + oz, h[k + 1]), c = at(x2 - ox, z2 - oz, h[k + 1]), d = at(x1 - ox, z1 - oz, h[k]), W = [1, 1, 1];
        g.quadUp(a, b, c, d, [W, W, W, W], [[a[0] / 8, a[2] / 8], [b[0] / 8, b[2] / 8], [c[0] / 8, c[2] / 8], [d[0] / 8, d[2] / 8]]);
        n++;
      }
    }
    return n;
  }

  // the culverts: where the river (at ~3649 m, by the hairpin at 3682) and a stream (~3677 m) pass under the road without a bridge in
  // OpenStreetMap, a concrete headwall on each side below the road's edge with the dark mouth of the pipe in it
  const CULV = [3649, 3677];
  function culverts(g, T) {
    let n = 0;
    for (const d of CULV) {
      const i = T.idx(T.startS + d), x = T.px[i], z = T.pz[i], y = T.hy[i], ang = Math.atan2(T.tz[i], T.tx[i]);
      for (const sd of [-1, 1]) {
        const o = T.w + 1.6, px = x + T.nx[i] * o * sd, pz = z + T.nz[i] * o * sd, gy = Math.min(y - 0.6, API.vrGround ? API.vrGround(px, pz) : y - 1);
        box(g, px, gy - 0.4, pz, 2.6, 1.6, 0.35, ang, CONC, CONC2, true);   // (the headwall)
        box(g, x + T.nx[i] * (o + 0.2) * sd, gy - 0.15, z + T.nz[i] * (o + 0.2) * sd, 0.9, 0.8, 0.05, ang, [0.12, 0.12, 0.11], [0.1, 0.1, 0.09], true);   // (the pipe's mouth)
        n++;
      }
    }
    return n;
  }

  World.ext.elcastano = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 6730, snow: 'none',
    ground: { grass: [0.36, 0.5, 0.22], forest: [0.14, 0.27, 0.11], shrub: [0.26, 0.4, 0.16], built: [0.5, 0.46, 0.4], rock: [0.44, 0.42, 0.38], dry: [0.48, 0.42, 0.28] },
    road: { line: 'none', gravel: [0.5, 0.45, 0.38] },   // (the narrow road without lines; the grey-brown shoulder)
    trees: { kinds: ['broad'], forest: 0.8, open: 0.05, near: 1.6, h: [10, 22], young: 0.2 },   // (the cloud forest close by the road, the Odločitve card's A)
    poles: null, posts: true, signs: 'diamond', skiers: 0, nets: false, snowbanks: false, lifts: false,
    boards: { banner: 'HILL CLIMB' },
    animals: [{ kind: 'parrot', n: 10 }],
    extra(ctx) {
      const T = API.T, def = T.def, g = new GB(), nb = bridges(g, T, def), nc = culverts(g, T);
      if (nb || nc) { const m = new THREE.Mesh(g.geometry(), ctx.out.matV); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); ctx.root.add(m); }
      const gw = new GB(true), nw = waters(gw, T);
      if (nw && API.waterMat) {
        const wm = new THREE.Mesh(gw.geometry(), API.waterMat(tex, { color: 0x6c7a62, len: 0.5, amp: 0.4, refl: 0.35, shal: 0.6, lap: 0, surf: 0 }));   // (a clear, shaded mountain stream)
        wm.receiveShadow = true; wm.matrixAutoUpdate = false; wm.updateMatrix(); ctx.root.add(wm); if (!ctx.out.dyn.water) ctx.out.dyn.water = tex.water;
      }
      ctx.out.marks = Object.assign(ctx.out.marks || {}, { bridges: nb, culverts: nc, water: nw });
      const FAR = API.irFar ? API.irFar() : null; if (FAR) { FAR.mesh.visible = false; ctx.root.add(FAR.mesh); ctx.out.dyn.irFar = FAR; }   // (hidden until the first World.update)
      if (World.ext.goreRob) World.ext.goreRob(ctx, 'elcastano');   // (the roadside ground from the chase camera: js/world-chase-bt11.js)
    },
  });
})();
