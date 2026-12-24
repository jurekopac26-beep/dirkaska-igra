/* =====================================================================================================================================
   WORLD — Realizem, skupina 4 (docs/realizem-predlogi/skupina-4.md, the user's choices of 4. 12. 2026): what OpenStreetMap has beside two
   of the roads, up to 60 m out, on the worlds' own builders (World.ext.chapman, .livorno wrapped: what is here is added to their root).
   Chapman's Peak (predlog 3): the traffic mirror n11262423187 (highway=traffic_mirror) and the surveillance cameras n11263963347,
     n11262157104, n11262423158 (man_made=surveillance, surveillance:type=camera) and n4698737675 (surveillance=outdoor): a round mirror on
     a grey post, a white camera on a grey pole with an arm over the road side (generic: OSM has no make, height or shape; assumed: the
     mirror's post 2.4 m, its glass 0.8 m across; the camera's pole 4.5 m); OSM has 1 mirror and 4 cameras within 60 m of the road, not
     the proposal's 4 and 8 (those counted a wider band).
   Livorno (predlog 3): the wayside shrines (historic=wayside_shrine) n2441342058, n2905767150, n2177857089, n2177857073, n2305039297,
     n2305039302, n2305039313, n2375916773, n11207748924: a plastered pillar with a niche facing the road and a small tiled roof, no image
     and no inscription (generic: OSM has no picture or size; assumed: 0.8 m wide, 2.1 m to the eaves). Not drawn: n13816167462
     (support=wall_mounted: on a house's wall, 53 m out).
   Each thing at its OSM spot; one closer to the road than its edge and 1.2 m is moved out to that (the map's few metres of error), facing
   the road. Its own mesh (one per world, vertex colours), no textures; the seeded race's random stream untouched (World.api.ownRnd).
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-12-04; metres, origin = the start line, x east, z south
   (fitted to the game's road on the OSM roads: Livorno by tools/livorno/livorno.json's lat0/lon0, Chapman's Peak shifted, 1-2 m median).
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext) return;
  const A = World.api;

  // Chapman's Peak: [x, z, 0 mirror / 1 camera]
  const CHAPMAN = [[-466.5, 3207.2, 0], [424.0, 1006.3, 1], [-484.0, 3234.7, 1], [-406.9, 3215.7, 1], [-69.6, -114.6, 1]];
  // Livorno: the shrines [x, z]
  const LIVORNO = [[1116.7, 248.7], [578.1, 1855.5], [674.4, -44.8], [1768.6, 1177.3], [1867.1, 1259.6], [1567.8, 858.3], [1476.5, 684.4], [1917.6, 1397.0], [1910.4, 1388.3]];

  const STEEL = [0.6, 0.61, 0.63], WHITE = [0.86, 0.87, 0.86],
    GLASS = [0.66, 0.74, 0.82], RIM = [0.82, 0.34, 0.16], PLASTER = [0.86, 0.79, 0.66], NICHE = [0.34, 0.28, 0.23], TILE = [0.64, 0.35, 0.24];

  // a closed square tube from a to b (4 sides), thickness t: the camera's arm
  function tube(g, a, b, t, col) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1;
    let ux = -dz, uz = dx; const lh = Math.hypot(ux, uz) || 1; ux = ux / lh * t / 2; uz = uz / lh * t / 2;   // (sideways, level)
    const h = t / 2, inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const c = [[ux, -h, uz], [ux, h, uz], [-ux, h, -uz], [-ux, -h, -uz]];
    for (let k = 0; k < 4; k++) {
      const p = c[k], q = c[(k + 1) & 3];
      g.quadO([a[0] + p[0], a[1] + p[1], a[2] + p[2]], [b[0] + p[0], b[1] + p[1], b[2] + p[2]], [b[0] + q[0], b[1] + q[1], b[2] + q[2]], [a[0] + q[0], a[1] + q[1], a[2] + q[2]], col, inn);
    }
    return L;
  }
  // a disc of radius r facing the heading rot (its normal along (cos, sin) in x, z), centre c, thickness 0.06: the mirror
  function disc(g, c, r, rot, face, back) {
    const fx = Math.cos(rot), fz = Math.sin(rot), sx = -fz, sz = fx, n = 10, F = [], B = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r;
      F.push([c[0] + sx * u + fx * 0.03, c[1] + v, c[2] + sz * u + fz * 0.03]); B.push([c[0] + sx * u - fx * 0.03, c[1] + v, c[2] + sz * u - fz * 0.03]);
    }
    const cf = [c[0] + fx * 0.03, c[1], c[2] + fz * 0.03], cb = [c[0] - fx * 0.03, c[1], c[2] - fz * 0.03];
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n;
      g.triO(cf, F[k], F[j], face, cb); g.triO(cb, B[j], B[k], back, cf);
      g.quadO(F[k], B[k], B[j], F[j], back, c);
    }
  }

  // where a thing stands: its OSM spot, moved out to the road's edge and 1.2 m if it is closer; its heading toward the road
  function spot(T, x, z) {
    const n = A.nearest(x, z); if (!n || n.i < 0) return null;
    const i = n.i, hw = T.wAt ? T.wAt(i) : (T.w || 7) / 2, min = hw + 1.2;
    let lat = n.lat; if (Math.abs(lat) < min) { lat = lat < 0 ? -min : min; x = T.px[i] + T.nx[i] * lat; z = T.pz[i] + T.nz[i] * lat; }
    return { x, z, rot: Math.atan2(T.pz[i] - z, T.px[i] - x) };
  }

  const BUILD = {
    chapman(out, T, g) {
      const gH = out.groundH, st = { mirrors: 0, cameras: 0 };
      for (const [x0, z0, cam] of CHAPMAN) {
        const p = spot(T, x0, z0); if (!p) continue;
        const { x, z, rot } = p, y = gH(x, z), fx = Math.cos(rot), fz = Math.sin(rot);
        if (!cam) {
          A.cyl(g, x, y - 0.2, z, 0.04, 2.6, 6, STEEL, STEEL);
          disc(g, [x + fx * 0.06, y + 2.4, z + fz * 0.06], 0.4, rot, GLASS, RIM);
          st.mirrors++;
        } else {
          A.cyl(g, x, y - 0.2, z, 0.07, 4.7, 6, STEEL, STEEL);
          tube(g, [x, y + 4.3, z], [x + fx * 0.7, y + 4.3, z + fz * 0.7], 0.06, STEEL);
          A.box(g, x + fx * 0.85, y + 4.0, z + fz * 0.85, 0.42, 0.2, 0.2, rot, WHITE, WHITE);
          st.cameras++;
        }
      }
      return st;
    },
    livorno(out, T, g) {
      const gH = out.groundH, st = { shrines: 0 };
      for (const [x0, z0] of LIVORNO) {
        const p = spot(T, x0, z0); if (!p) continue;
        const { x, z, rot } = p, y = gH(x, z), fx = Math.cos(rot), fz = Math.sin(rot);
        A.box(g, x, y - 0.3, z, 0.6, 2.4, 0.8, rot, PLASTER, PLASTER, true);
        A.box(g, x + fx * 0.3, y + 0.95, z + fz * 0.3, 0.03, 0.62, 0.46, rot, NICHE, NICHE, true);   // (the niche: dark, on the face to the road)
        A.box(g, x, y + 2.1, z, 0.72, 0.08, 0.94, rot, PLASTER, PLASTER);
        A.gable(g, x, y + 2.18, z, 0.8, 1.0, 0.32, rot, TILE, PLASTER);
        st.shrines++;
      }
      return st;
    }
  };

  for (const id of ['chapman', 'livorno']) {   // (named, so that tools/svet-odvisnosti.mjs sees these worlds are wrapped here and loads them first)
    const base = World.ext[id]; if (typeof base !== 'function') continue;
    World.ext[id] = function (scene, tex, opts, api) {
      return A.extThen(base.call(this, scene, tex, opts, api), (out) => {   // (a world built over several frames (Livorno, a generator): what follows waits for it)
      const T = (api && api.T) || A.T;
      if (!out || !out.root || typeof out.groundH !== 'function' || !T) return out;
      try {
        A.ownRnd(() => {
          const g = new A.GB(false), st = BUILD[id](out, T, g);
          if (!g.P.length) return;
          const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true }));
          m.name = 'realizem-s4'; m.castShadow = true; m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); out.root.add(m);
          (out.stats = out.stats || {}).realizemS4 = st;
        });
      } catch (e) { console.error('realizem-s4 (' + id + '):', e); }
      return out;
      });
    };
  }
})();
