/* The world of Šola vožnje (theme 'sola', the hidden track js/tracks/sola.js; js/sola.js). T1: flat ground and the asphalt of the three
   zones only — the parking lot's plate, the circuit's and the town's ribbons along the path (the same shapes as Sola.paved: the
   surface the car feels). No details yet: the parking lot (js/sola/svet-parkirisce.js), the circuit (svet-steza), the town (svet-mesto)
   and the land round them (svet-okolje) add theirs later, each in its own file: del.world / del.replaces / del.props / del.ground
   (js/sola.js, its header). */
(function () {
  if (typeof World === 'undefined' || !World.ext) return;
  World.ext.sola = function (scene, tex, opts, api) {
    const T = api.T, root = new THREE.Group(); root.name = 'sola'; scene.add(root);
    const zones = (T.def.zones && T.def.zones.length) ? T.def.zones : [{ id: 'all', from: 0, to: 1, hw: T.w || 6 }];
    const hwAt = (i) => { const f = i / Math.max(1, T.N - 1); for (const z of zones) if (f < z.to) return z.hw; return zones[zones.length - 1].hw; };
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < T.N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }

    // the ground: one big field round everything (grass, 400 m past the path's box)
    { const M = 400, a = x0 - M, b = x1 + M, c = z0 - M, d = z1 + M, g = new THREE.BufferGeometry(), r = 1 / 12;
      g.setAttribute('position', new THREE.Float32BufferAttribute([a, -0.02, c, a, -0.02, d, b, -0.02, d, b, -0.02, c], 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([a * r, c * r, a * r, d * r, b * r, d * r, b * r, c * r], 2));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      const mat = new THREE.MeshLambertMaterial({ color: 0x8fb46a });
      if (tex.grass) { mat.map = tex.grass; mat.color.setHex(0xffffff); }
      const m = new THREE.Mesh(g, mat); m.name = 'sola-ground'; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }

    // the asphalt: the parking lot's plate and the ribbons of the three zones (vertex colours: the parking lot a shade lighter, the town darker)
    const P = [], N = [], U = [], C = [], I = [];
    const tone = { parkirisce: 0.96, steza: 0.9, mesto: 0.84 };
    const quad = (ax, az, bx, bz, cx, cz, dx, dz, y, k) => { const n = P.length / 3;
      P.push(ax, y, az, bx, y, bz, cx, y, cz, dx, y, dz); for (let j = 0; j < 4; j++) { N.push(0, 1, 0); C.push(k, k, k); }
      U.push(ax / 8, az / 8, bx / 8, bz / 8, cx / 8, cz / 8, dx / 8, dz / 8); I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    const S = typeof Sola !== 'undefined' ? Sola : null, rep = S && S.replaced ? S.replaced() : new Set();   // (zones a part draws itself: del.replaces)
    { const Pl = (S && S.geom && !rep.has('parkirisce')) ? S.geom(T).plate : null;
      if (Pl) quad(Pl[0], Pl[2], Pl[0], Pl[3], Pl[1], Pl[3], Pl[1], Pl[2], 0.01, tone.parkirisce); }
    const zoneOf = (i) => { const f = i / Math.max(1, T.N - 1); for (const z of zones) if (f < z.to) return z.id; return zones[zones.length - 1].id; };
    for (let i = 0; i + 1 < T.N; i++) {
      if (rep.has(zoneOf(i))) continue;
      const h0 = hwAt(i), h1 = hwAt(i + 1), k = tone[zoneOf(i)] || 0.9;
      const lx0 = T.px[i] + T.nx[i] * h0, lz0 = T.pz[i] + T.nz[i] * h0, rx0 = T.px[i] - T.nx[i] * h0, rz0 = T.pz[i] - T.nz[i] * h0;
      const lx1 = T.px[i + 1] + T.nx[i + 1] * h1, lz1 = T.pz[i + 1] + T.nz[i + 1] * h1, rx1 = T.px[i + 1] - T.nx[i + 1] * h1, rz1 = T.pz[i + 1] - T.nz[i + 1] * h1;
      quad(lx0, lz0, lx1, lz1, rx1, rz1, rx0, rz0, 0.02, k);
    }
    if (I.length) { const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
      const mat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, side: THREE.DoubleSide });
      const m = new THREE.Mesh(g, mat); m.name = 'sola-asphalt'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 0.2; root.add(m); }

    // the parts' own world (del.world, del.props: js/sola.js) and their per-frame hooks after the camera (frame(cam): culling by cells)
    const W = S && S.world ? S.world(root, tex, api) : { props: [] };
    const gH = S && S.ground ? (x, z) => S.ground(x, z) : () => 0;
    return { root, dyn: { afterCam: (cam) => { if (S && S.frame) S.frame(cam); } }, groundH: gH, camFloor: gH, props: W.props, ownTex: [], farClip: false, ownMarks: false };
  };
})();
