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

  // the ground kept off the road: where two legs of a hairpin run 13-20 m apart and up to 15 m one above the other, a 5 m triangle of the terrain
  // with a corner at the upper leg cuts over the lower one. Every metre of the road, across the asphalt and its shoulder, the terrain under it
  // read; where it comes over CLEAR below the road, the corners of that triangle lowered to the road's own plane there (its height and its
  // grade), 0.3 m down as the builder lays it. Only corners of such triangles move, only down; runs before the tiles are built (S.keepOut)
  const CLEAR = 0.12, UNDER = 0.3;
  function clearRoad() {
    const { VR, VRC, vrGround } = API, T = API.T, G = VR.G; let n = 0;
    for (let i = 0; i < T.N - 1; i++) for (const f of [0, 0.5]) {
      const L = (a) => a[i] + (a[i + 1] - a[i]) * f, cx = L(T.px), cz = L(T.pz), y = L(T.hy), nx = L(T.nx), nz = L(T.nz), e = (T.wAt ? T.wAt(i) : T.w) + 0.6;
      const tx = T.px[i + 1] - T.px[i], tz = T.pz[i + 1] - T.pz[i], gr = (T.hy[i + 1] - T.hy[i]) / (tx * tx + tz * tz || 1);
      for (let k = -10; k <= 10; k++) {
        const q = e * k / 10, x = cx + nx * q, z = cz + nz * q; if (vrGround(x, z) <= y - CLEAR) continue;
        const gx = (x - G.x0) / VRC, gz = (z - G.z0) / VRC, a = Math.floor(gx), b = Math.floor(gz), lo = gx - a + gz - b <= 1;   // (the triangle over the point, as vrGround's)
        for (const [c, d] of lo ? [[a, b], [a + 1, b], [a, b + 1]] : [[a + 1, b + 1], [a, b + 1], [a + 1, b]]) {
          if (c < 0 || d < 0 || c >= G.nx || d >= G.nz) continue;
          const v = d * G.nx + c, h = y - UNDER + gr * ((G.x0 + c * VRC - x) * tx + (G.z0 + d * VRC - z) * tz); if (G.h[v] > h) { G.h[v] = h; n++; }
        }
      }
    }
    return n;
  }

  // the verge of the upper leg ends 1.9 m past its barrier, which between two close legs is over the lower one's edge: every corner of the ground's
  // own meshes (map) over a leg's asphalt or shoulder (or just under it, the foot of the slope) moved sideways out to the shoulder's edge, its height kept (the look only; the road, the
  // barrier and the cars as they were). The road's samples in a 16 m hash
  function clearVerge(root, map) {
    const T = API.T, C = 16, H = new Map(), key = (a, b) => a * 65536 + b; let n = 0;
    for (let i = 0; i < T.N; i++) { const k = key(Math.floor(T.px[i] / C), Math.floor(T.pz[i] / C)); if (H.has(k)) H.get(k).push(i); else H.set(k, [i]); }
    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.stranska || !map || o.material.map !== map) return;
      const p = o.geometry.attributes.position; let ch = 0;
      for (let v = 0; v < p.count; v++) {
        const x = p.getX(v) + o.position.x, y = p.getY(v) + o.position.y, z = p.getZ(v) + o.position.z, a = Math.floor(x / C), b = Math.floor(z / C); let best = -1, bd = 36;
        for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) for (const i of H.get(key(a + da, b + db)) || []) {
          const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2, up = y - T.hy[i]; if (d < bd && up > -1.5 && up < 25) { bd = d; best = i; }
        }
        if (best < 0) continue;
        const q = (x - T.px[best]) * T.nx[best] + (z - T.pz[best]) * T.nz[best], e = (T.wAt ? T.wAt(best) : T.w) + 0.62; if (Math.abs(q) >= e - 0.1) continue;
        const m = (q < 0 ? -e : e) - q; p.setX(v, p.getX(v) + T.nx[best] * m); p.setZ(v, p.getZ(v) + T.nz[best] * m); ch++;
      }
      if (ch) { p.needsUpdate = true; n += ch; }
    });
    return n;
  }

  World.ext.elcastano = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 6730, snow: 'none',
    ground: { grass: [0.36, 0.5, 0.22], forest: [0.14, 0.27, 0.11], shrub: [0.26, 0.4, 0.16], built: [0.5, 0.46, 0.4], rock: [0.44, 0.42, 0.38], dry: [0.48, 0.42, 0.28] },
    road: { line: 'none', gravel: [0.5, 0.45, 0.38] },   // (the narrow road without lines; the grey-brown shoulder)
    trees: { kinds: ['broad'], forest: 0.8, open: 0.05, near: 1.6, h: [10, 22], young: 0.2 },   // (the cloud forest close by the road, the Odločitve card's A)
    poles: null, posts: true, signs: 'diamond', skiers: 0, nets: false, snowbanks: false, lifts: false,
    boards: { banner: 'HILL CLIMB' },
    keepOut: clearRoad,
    animals: [{ kind: 'parrot', n: 10 }],
    extra(ctx) {
      const T = API.T, def = T.def, g = new GB(), nb = bridges(g, T, def);
      if (nb) { const m = new THREE.Mesh(g.geometry(), ctx.out.matV); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); ctx.root.add(m); }
      ctx.out.marks = Object.assign(ctx.out.marks || {}, { bridges: nb });
      const FAR = API.irFar ? API.irFar() : null; if (FAR) { FAR.mesh.visible = false; ctx.root.add(FAR.mesh); ctx.out.dyn.irFar = FAR; }   // (hidden until the first World.update)
      clearVerge(ctx.root, API.vrGritTex());
      if (World.ext.goreRob) World.ext.goreRob(ctx, 'elcastano');   // (the roadside ground from the chase camera: js/world-chase-bt11.js)
    },
  });
})();
