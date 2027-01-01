/* =========================================================================
   WORLD — Cusco, Peru (theme 'cusco'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's style; its own
   things in S.extra: the zigzag terrace walls of Sacsayhuamán above the town, as OpenStreetMap draws them (historic=archaeological_site, the
   walls' ways 689230841 the outer, lower tier, 431479258 the second tier and its turn down the western flank, 431479257 the western end), within
   ~275 m of the road. Each wall is a retaining wall of polygonal, tightly fitted stones (no mortar: the joints show only as the stones' pillowed
   faces turn from the light), leaning back a little, its top a stone coping and a grassy terrace behind. Only from the outside, as the map and
   the elevation model give them: no statue, inscriptions, plaques or names. Since 7. 12. the landmark is a model made in Blender
   (assets/landmarks/cusco.glb, tools/znamenitost/cusco.py): the walls and the ruins' foundations on the hill (FOUND), with the round one of
   three rings; the walls drawn here stand in until it has loaded.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore || !World.api) return;
  const API = World.api;
  const { clamp, lerp, rng, vrGround, sstep } = API;

  // the walls (track frame x, z pairs from OpenStreetMap) with their height above the ground at their foot (m) and the stones' size (m)
  const WALLS = [
    { h: 6.2, big: 1.35, seed: 841, p: [127.4, -255.9, 114, -252.8, 113.6, -259.1, 99.3, -255.7, 96.2, -262.4, 85.3, -255.6, 76.9, -261.5, 75.8, -255, 67.7, -257.6, 68.4, -253.3,
      68.9, -249.5, 49.8, -248.4, 46.9, -257, 29.6, -247.7, 27.3, -255.7, 10.7, -250.8, 9.2, -256.7, -10.1, -252.9, -9.9, -259.6, -28.4, -256.2, -28, -263.7, -45.3, -262.3,
      -44.6, -270.2, -64.3, -269.9, -64.2, -274.1, -64, -277.9, -78.3, -277.3, -78.6, -286.5, -96.7, -284.9, -97.6, -290.3, -111.9, -287.3, -114.5, -293.5, -128.5, -284.9,
      -131.7, -291.5, -142.5, -280.1, -148.4, -285.2, -157.1, -271.5] },
    { h: 5.0, big: 1.1, seed: 258, p: [159.9, -238.5, 143.7, -230.1, 141.2, -239.1, 128.4, -235.6, 127.5, -241.5, 112.5, -238.3, 111.5, -243.8, 98.6, -239.4, 97.1, -245, 88.7, -239.5,
      80.9, -243.4, 79, -239.3, 78, -237.2, 61.1, -232, 59.5, -237.2, 44.8, -233.1, 44.3, -239.1, 24.3, -234.3, 24, -241.5, 5.4, -237.6, 3.1, -242.1, -4.6, -240.3, -18.1, -238.9,
      -17.6, -245.6, -36.9, -246, -36, -251.3, -56.4, -252, -55.7, -257.9, -73.6, -260.2, -74.5, -266.2, -87.1, -267, -87.9, -270.7, -105, -266.3, -108.6, -272.4, -115.4, -269,
      -115.4, -274.7, -126.6, -265.9, -128.4, -271.9, -138.5, -263.2, -145.2, -274.3, -147.4, -262.8, -149.9, -249.2, -153.5, -252.8, -163.4, -222.9, -169.1, -224.9, -169.1, -202.2] },
    { h: 4.2, big: 0.95, seed: 257, p: [-167.8, -268.7, -173.6, -265.5, -175.7, -259.1, -163.4, -254.9, -169.7, -233.2, -178.5, -233.7, -180, -210.5, -186.3, -211, -189.5, -194.7] },
  ];
  // the foundations: the low walls of the ruined buildings on the hill within ~100 m of the road (historic=ruins, ways of fitted stone, their
  // OSM way ids), and the round foundation of the three concentric walls on the hilltop (w480267375, the last, a closed ring: its radius from
  // the outline); in the Blender model only (tools/znamenitost/cusco.py), here for keepOut and the model's maker
  const FOUND = [
    [480271261, [-89.3,-537.7,-83.3,-538,-81.9,-498.8,-85,-498.7,-84,-471.5,-60.5,-472.3,-62.8,-535.5,-62.8,-537.3,-64.3,-576.4]],
    [480271262, [-102.1,-544.5,-93.1,-544.7,-91.5,-470.7,-87,-470.8]],
    [480271341, [-160.1,-194.8,-151.6,-233.1,-153.3,-235.6,-150.7,-246.8]],
    [480268484, [-137.9,-254.7,-138,-231.7,-133,-230.7,-143.8,-177.4,-131.9,-174.3,-125.8,-166.2,-114.7,-163.3,-106.1,-156.1,-106.1,-154.2,-73.4,-145.2,-72.3,-146.3,-47.6,-139.8,-47.9,-138.1,-38,-135.6]],
    [480271273, [48.8,-365.8,49.1,-356.2,45.5,-355.3,45.5,-350.7,28.1,-351.1,24.3,-346.4,18.6,-345.8,16.2,-347.8,14,-352.6,5.4,-352.7,4.4,-351.6,-0.4,-352.3,-1.3,-347.7,-35.2,-348.1,-38.4,-352.7,-42.8,-352.1,-49.3,-352.1,-76.3,-372.2,-96.3,-398.1,-107.5,-425]],
    [480271342, [-39.8,-132,-107.9,-152.1]],
    [480268483, [-126.7,-245.1,-128.3,-237.7,-119,-235.1,-118.4,-238.2,-107,-235.3,-109.6,-219.6,-113.6,-219.7,-123.5,-170.1,-111.6,-166.9]],
    [480271263, [-106.3,-517.2,-100,-517.2,-99.9,-467.4,-95,-467.4]],
    [480271260, [-62.8,-537.3,-35.4,-538.3,-36.5,-566.6]],
    [480271272, [-100.1,-426,-98.1,-418.3,-93.6,-417.3,-64,-371.7,-52.4,-362.5,-46.5,-359.9]],
    [480268479, [-110.4,-163.3,-103.5,-161.6,-102.2,-156.6,-67,-148,-65.6,-148.8,-45,-143.3,-43.7,-140.8,-39.2,-139.8,-37.9,-141.3,-33.5,-137.7]],
    [480268481, [24,-145.4,20.8,-146.9,23.1,-169.1,18.5,-170.7,18.9,-174.3,10,-175.6,9.2,-173,-34.8,-184.2,-32.2,-196.6,-38,-198.8,-40.8,-200,-44.1,-201.2,-47.8,-202.6,-50.8,-203.7,-49.9,-207.4,-47,-220.9,-48.8,-221.3,-57.4,-223.3,-67.8,-225.7,-87.4,-230.2,-91,-214.6,-102.5,-165.9,-99.1,-165.3,-100.1,-160.2,-91,-158,-87.8,-161.4,-82.6,-163,-77.5,-159,-76,-154.7,-68.8,-152.5,-63.1,-154.8,-56.6,-155.2,-49.8,-154,-46.1,-151.9,-41.4,-146.3]],
    [480271259, [-33.4,-582.4,-29.5,-537,-36.7,-525.9,-33.3,-474]],
    [480271301, [-10.3,-234.6,-14.6,-235.5,-21.2,-229.3,-26.7,-229.9,-53.9,-248,-61.6,-249.3,-66.6,-253.8,-78.8,-255.7,-86.9,-262.7,-111.6,-266.6,-139.4,-261.8,-145.1,-267.7]],
    [480271271, [-90.8,-423.1,-69,-386.5,-56.8,-372.6,-47.9,-368.1,-39.3,-363.8,-33.3,-364.7]],
    [480271339, [17,-97.1,15.7,-92.4,93.8,-54.7,112.5,-45.3,145.9,-21]],
    [480271343, [9.2,-110.4,-27.3,-123.8,-35.8,-131]],
    [480271317, [-83.5,-196.5,-87.5,-182.7,-88.1,-175.1,-88.5,-170.1,-94.8,-170.5,-94.5,-175.3,-88.1,-175.1]],
    [480271270, [-84.3,-423.9,-70.6,-396.6,-54.8,-379.1,-47.6,-373.3,-40.7,-369.7]],
    [480271313, [-94.4,-186.6,-97.2,-172.8]],
    [480271338, [19.6,-100.6,21.2,-96.6,62.6,-75.9,78.4,-67.8,80.8,-71.2]],
    [480271269, [-78.6,-421.1,-65.7,-398.7,-58.2,-389.1,-47,-380.3]],
    [480271336, [-77.7,-172.9,-77.6,-167.8,-73.5,-163.5,-60.5,-160.7,-59.5,-162.3,-51.8,-161.5,-51.3,-165.6,-41.1,-163.8,-40.6,-160.1,-37.1,-158.7]],
    [480271340, [13.8,-123,16.1,-119.5,28.4,-112.7,26.4,-102.4,69.2,-80.6,71.4,-86.4]],
    [480271332, [-74,-168.5,-57.2,-164.5,-56,-169.4]],
    [480271337, [-77.7,-172.9,-81.5,-174.2,-80.5,-180.4,-82.7,-181.1,-87.5,-182.7,-93.7,-184.8,-94.4,-186.6,-91.5,-198.1,-89.9,-197.9,-87.5,-197.6,-83.5,-196.5,-77.9,-194.9,-72.6,-193.4,-77.7,-172.9]],
    [480267375, [-46.8,-195.6,-48.4,-198.4,-50.6,-200.7,-52.4,-201.9,-54.3,-202.7,-57.6,-203.3,-61,-203,-63.4,-202.2,-65.5,-200.9,-66.4,-200.2,-67.1,-199.5,-68.7,-197.4,-69.8,-195.2,-70.3,-192.9,-70.4,-189.8,-69.7,-186.8,-67.5,-183.2,-64.3,-180.6,-60.4,-179.1,-56.2,-179.1,-53.4,-179.9,-51,-181.3,-50.1,-181.9,-49.4,-182.7,-46.8,-186.5,-45.9,-191.1,-46.8,-195.6]],
  ];
  const CX = -15, CZ = -302;   // (the model's middle: the walls' and the foundations' box; World.znamenitost.add puts the model there)
  const BATTER = 0.13, COPE = 1.6, TERR = 3.2;   // (the face leans back 13 cm a metre; the coping's and the terrace's widths behind the face)

  // the walls' footprints for the trees and the skiers' exclusion (S.keepOut: before the trees are placed), and the open grass between
  // them and the road (the esplanade in front of the walls has no trees: the walls seen from the road)
  function keepOut(push) {
    const T = API.T;
    for (const W of WALLS) for (let k = 0; k + 3 < W.p.length; k += 2) {
      const ax = W.p[k], az = W.p[k + 1], bx = W.p[k + 2], bz = W.p[k + 3], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 4));
      for (let j = 0; j <= n; j++) {
        const x = lerp(ax, bx, j / n), z = lerp(az, bz, j / n); push(x, z, 6.5);
        let b = 1e9, bi = -1; for (let i = 0; i < T.px.length; i += 2) { const d = Math.hypot(T.px[i] - x, T.pz[i] - z); if (d < b) { b = d; bi = i; } }
        if (b > 95) continue;
        const m = Math.ceil(b / 6); for (let q = 1; q < m; q++) push(lerp(x, T.px[bi], q / m), lerp(z, T.pz[bi], q / m), 8);
      }
    }
    for (const [, L] of FOUND) for (let k = 0; k + 3 < L.length; k += 2) {   // (no trees in the foundations)
      const n = Math.max(1, Math.ceil(Math.hypot(L[k + 2] - L[k], L[k + 3] - L[k + 1]) / 3));
      for (let j = 0; j <= n; j++) push(lerp(L[k], L[k + 2], j / n), lerp(L[k + 1], L[k + 3], j / n), 3);
    }
  }

  // a stone: the polygon (its corners on the wall's face) as a fan from its centre, pushed out of the face (the pillowed Inca stone)
  function stone(g, poly, ctr, out, col, R) {
    const d = 0.1 + R() * 0.16, c = [ctr[0] + out[0] * d, ctr[1] + d * 0.15, ctr[2] + out[2] * d], inside = [ctr[0] - out[0] * 3, ctr[1], ctr[2] - out[2] * 3];
    const edge = [col[0] * 0.8, col[1] * 0.8, col[2] * 0.79];   // (the stone's rim a little darker: the tight joints read as fine lines)
    for (let i = 0; i < poly.length; i++) g.triO(c, poly[i], poly[(i + 1) % poly.length], col, inside, edge, edge);
  }

  // the same stone near the road (HIGH): a flat face pushed out of the wall, a rounded rim down into the joint, every stone tipped a little its own way
  function blok(g, poly, ctr, out, col, R) {
    const n = poly.length, d = 0.07 + 0.14 * R(), inside = [ctr[0] - out[0] * 3, ctr[1], ctr[2] - out[2] * 3], tx = -out[2], tz = out[0], ta = (R() - 0.5) * 0.3, tb = 0.34 + (R() - 0.5) * 0.24;
    const N = (a, b) => { const v = [out[0] + tx * (a + ta), tb + b, out[2] + tz * (a + ta)], m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; }, sh = (k) => [col[0] * k, col[1] * k, col[2] * k * 0.99];
    const I = poly.map(q => { const e = [q[0] - ctr[0], q[1] - ctr[1], q[2] - ctr[2]], l = Math.hypot(e[0], e[1], e[2]) || 1, k = 1 - Math.min(0.4, 0.15 / l), a = (e[0] * tx + e[2] * tz) / l, b = e[1] / l;
      return [[ctr[0] + e[0] * k + out[0] * d, ctr[1] + e[1] * k, ctr[2] + e[2] * k + out[2] * d], N(0.22 * a, 0.2 * b), N(1.1 * a, 0.95 * b)]; });
    const c = [ctr[0] + out[0] * (d + 0.04), ctr[1], ctr[2] + out[2] * (d + 0.04)], c1 = sh(1), c2 = sh(0.96), c3 = sh(0.42), nc = N(0, 0);
    for (let i = 0; i < n; i++) { const a = I[i], b = I[(i + 1) % n]; g.triON(c, a[0], b[0], nc, a[1], b[1], inside, c1, c2, c2); g.quadON(a[0], b[0], poly[(i + 1) % n], poly[i], a[1], b[1], b[2], a[2], inside, c2, c2, c3, c3); }
  }

  // a wall's end: the quad (front foot, front top, back top, back foot) laid in courses of stones, the joints slanted a little
  function endCap(g, f0, f1, b1, b0, out, big, ston, R) {
    const H = f1[1] - f0[1], P = (u, v) => { const lo = [lerp(f0[0], b0[0], u), lerp(f0[1], b0[1], u), lerp(f0[2], b0[2], u)], hi = [lerp(f1[0], b1[0], u), lerp(f1[1], b1[1], u), lerp(f1[2], b1[2], u)];
      return [lerp(lo[0], hi[0], v), lerp(lo[1], hi[1], v), lerp(lo[2], hi[2], v)]; };
    const dep = Math.hypot(b1[0] - f1[0], b1[2] - f1[2]) || 1;
    let v0 = 1;
    while (v0 > 0.001) {
      let v1 = v0 - big * (0.6 + R() * 0.5) / Math.max(1, H); if (v1 < big * 0.4 / Math.max(1, H)) v1 = 0;
      let u0 = 0, cuts = [];
      while (u0 < 1) { let u1 = u0 + big * (0.9 + R() * 1.4) / dep; if (1 - u1 < big * 0.5 / dep) u1 = 1; cuts.push([u0, u1, (R() - 0.5) * 0.25 * big / dep]); u0 = u1; }
      for (const [a, b, sl] of cuts) {
        const ta = a === 0 ? 0 : a + sl, tb = b === 1 ? 1 : b + sl, poly = [P(a, v1), P(b, v1), P(tb, v0), P(ta, v0)];
        stone(g, poly, P((a + b + ta + tb) / 4, (v0 + v1) / 2), out, ston(), R);
      }
      v0 = v1;
    }
  }

  // a wall's line: its segments (n: the face's normal, outward) and its corners with their mitred normals (mx, mz), the face's foot and its top
  function profil(W) {
    const P = [];
    for (let k = 0; k + 1 < W.p.length; k += 2) P.push([W.p[k], W.p[k + 1]]);
    const n = P.length, seg = [];
    for (let i = 0; i + 1 < n; i++) { const dx = P[i + 1][0] - P[i][0], dz = P[i + 1][1] - P[i][1], L = Math.hypot(dx, dz) || 1; seg.push({ L, tx: dx / L, tz: dz / L, nx: dz / L, nz: -dx / L }); }
    // the face's side: the lower ground (the terrace's earth is behind the wall, uphill)
    let lo = 0; for (let i = 0; i < seg.length; i++) { const s = seg[i], mx = (P[i][0] + P[i + 1][0]) / 2, mz = (P[i][1] + P[i + 1][1]) / 2;
      lo += vrGround(mx - s.nx * 7, mz - s.nz * 7) - vrGround(mx + s.nx * 7, mz + s.nz * 7); }
    const sgn = lo >= 0 ? 1 : -1; for (const s of seg) { s.nx *= sgn; s.nz *= sgn; }
    // the corners' mitred normals (outward), the ground in front and behind, the top
    const V = P.map((p, i) => {
      const a = seg[Math.max(0, i - 1)], b = seg[Math.min(seg.length - 1, i)];
      let mx = a.nx + b.nx, mz = a.nz + b.nz; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
      const m = clamp(1 / Math.max(0.35, mx * b.nx + mz * b.nz), 1, 2.2);
      const gF = Math.min(vrGround(p[0] + mx * 1.2, p[1] + mz * 1.2), vrGround(p[0], p[1])), gB = vrGround(p[0] - mx * 5, p[1] - mz * 5);
      return { x: p[0], z: p[1], mx: mx * m, mz: mz * m, foot: gF - 0.7, top: Math.max(gF + W.h, gB + 0.9) };
    });
    for (let i = 1; i < n; i++) V[i].top = Math.max(V[i].top, V[i - 1].top - 1.6 * seg[i - 1].L / 8);   // (the top steps down no steeper than the ground's own fall)
    for (let i = n - 2; i >= 0; i--) V[i].top = Math.max(V[i].top, V[i + 1].top - 1.6 * seg[i].L / 8);
    for (const v of V) v.top0 = v.top;   // (the model's)
    for (const v of [V[0], V[n - 1]]) v.top = Math.min(v.top, v.foot + 0.7 + 1.3 * W.h);   // (an end over a falling bank goes down with it: the third wall's, by the road)
    return { n, seg, V };
  }

  /* the walls' stone, for the track's own wall and for the loaded model: dark streaks of rain water down the face, lichen and wear by place
     (without it every stone is one plain tone) */
  function zidMat(tex) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.userData.noVz = true;
    m.onBeforeCompile = (sh) => { sh.uniforms.uCuN = { value: tex };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vZp;\nvarying vec3 vZn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZp = position; vZn = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCuN;\nvarying vec3 vZp;\nvarying vec3 vZn;').replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec2 zQ = abs( vZn.y ) > 0.75 ? vZp.xz : abs( vZn.x ) > abs( vZn.z ) ? vZp.zy : vZp.xy;
    vec3 zA = texture2D( uCuN, zQ * 0.093 ).rgb - 0.5, zB = texture2D( uCuN, zQ.yx * 0.41 + 0.31 ).rgb - 0.5, zC = texture2D( uCuN, zQ * vec2( 0.21, 0.031 ) + 0.6 ).rgb - 0.5;
    float zT = smoothstep( 0.02, 0.26, zC.r + 0.4 * zB.r ) * step( abs( vZn.y ), 0.75 ), zL = smoothstep( 0.1, 0.2, zB.g + 0.5 * zA.g ), zR = smoothstep( 0.12, 0.24, zB.b + 0.6 * zA.b );
    diffuseColor.rgb *= ( 0.9 + 0.5 * zA.r + 0.55 * zB.r ) * mix( vec3( 1.0 ), vec3( 0.66, 0.67, 0.69 ), zT ) * mix( vec3( 1.0 ), vec3( 1.14, 1.15, 1.08 ), zL ) * mix( vec3( 1.0 ), vec3( 1.0, 0.93, 0.8 ), 0.6 * zR );
  }`); };
    m.customProgramCacheKey = () => 'cuZid'; return m;
  }
  // the loaded model: the weathered stone, and without its third wall (there its stones look uphill and its plain back to the road: wall() draws it the right way round)
  function model(lod, mat) {
    const L = WALLS[2].p, dalec = (x, z) => { let m = 1e9; for (let k = 0; k + 3 < L.length; k += 2) { const dx = L[k + 2] - L[k], dz = L[k + 3] - L[k + 1], t = clamp(((x - L[k]) * dx + (z - L[k + 1]) * dz) / (dx * dx + dz * dz), 0, 1); m = Math.min(m, Math.hypot(x - L[k] - dx * t, z - L[k + 1] - dz * t)); } return m; };
    lod.traverse(o => { if (!o.isMesh) return; o.material = mat; const g = o.geometry, q = g.attributes.position, ix = g.index; if (!ix) return;
      const B = new Uint8Array(q.count); for (let i = 0; i < q.count; i++) B[i] = dalec(q.getX(i) + CX, q.getZ(i) + CZ) < 8 ? 1 : 0;
      g.setIndex(new THREE.BufferAttribute(ix.array.filter((_, i) => { const k = i - i % 3; return !(B[ix.array[k]] && B[ix.array[k + 1]] && B[ix.array[k + 2]]); }), 1)); });
  }

  /* the earth the walls hold: level behind the coping, then running out to the natural ground, and heaped against both ends of each wall (the height
     model knows no walls: their tops stand 4–6 m above it). Its height over the ground at (x, z): zid(x, z) behind the wall, konec[k](x, z) round an
     end, vse(x, z) the highest of all; its slopes are assumed */
  const ZASIP = 10, B0 = COPE + TERR + 0.25, polz = (u) => u <= 0 ? 1 : u >= 1 ? 0 : u < 0.2 ? 1 - 3.125 * u * u : u > 0.8 ? 3.125 * (1 - u) * (1 - u) : 1.125 - 1.25 * u;
  function nasutje({ n, seg, V }) {
    const N1 = API.valueNoise2(8417, 3.1), N2 = API.valueNoise2(8429, 7.3), vrh = (x, z, G, top, u) => Math.max(0, (top + 0.04 + 0.16 * N1(x, z) - G) * polz(u * (0.87 + 0.26 * N2(x, z))));
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const v of V) { x0 = Math.min(x0, v.x - 17); x1 = Math.max(x1, v.x + 17); z0 = Math.min(z0, v.z - 17); z1 = Math.max(z1, v.z + 17); }
    const zid = (x, z) => {
      let m = 1e9, d = -1, top = 0;   // (the nearest part of the wall: a segment or a corner; d: how far behind the face)
      for (let i = 0; i + 1 < n; i++) {
        const A = V[i], B = V[i + 1], s = seg[i], a = (x - A.x) * s.tx + (z - A.z) * s.tz, o = (x - A.x) * s.nx + (z - A.z) * s.nz;
        if (a >= (i ? 0 : -1) && a <= s.L + (i + 2 < n ? 0 : 1)) { if (Math.abs(o) < m) { m = Math.abs(o); d = -o; top = lerp(A.top, B.top, clamp(a / s.L, 0, 1)); } }
        else if (a > s.L && i + 2 < n) { const q = seg[i + 1], X = x - B.x, Z = z - B.z, h = Math.hypot(X, Z); if (X * q.tx + Z * q.tz < 0 && h < m) { m = h; d = Math.max(-o, -X * q.nx - Z * q.nz); top = B.top; } }
      }
      return d > 0 && d < B0 + ZASIP * 1.15 ? vrh(x, z, vrGround(x, z), top, (d - B0) / ZASIP) : 0; };
    const konec = [[V[0], seg[0], -1], [V[n - 1], seg[n - 2], 1]].map(([v, s, k]) => { const D = clamp(1.5 * (v.top - v.foot), 7, 11), f = (x, z) => {
      const a = ((x - v.x) * s.tx + (z - v.z) * s.tz) * k, o = (x - v.x) * s.nx + (z - v.z) * s.nz, q = Math.hypot(a, Math.max(0, o, -B0 - o)); return q < 13 ? vrh(x, z, vrGround(x, z), v.top, q / f.dolg((-B0 - o) / (q || 1))) : 0; };
      f.dolg = (t) => lerp(D, ZASIP, sstep(0, 1, t)); f.v = v; f.s = s; f.k = k; return f; });
    return { zid, konec, vse: (x, z) => x < x0 || x > x1 || z < z0 || z > z1 ? 0 : Math.max(zid(x, z), konec[0](x, z), konec[1](x, z)) };
  }
  function zasip(ctx, NAS) {   // drawn with the ground's own material (grass, bare earth where it is steep), where the road sees it
    const T = API.T, NIZ = NIZKA, M = { position: [], normal: [], color: [], uv: [], steep: [] }, I = [], VR = NIZ ? [0.35, 0.75, 1.15] : [0.1, 0.22, 0.35, 0.5, 0.66, 0.82, 1, 1.15];
    const blizu = (x, z) => { for (let i = 0; i < T.px.length; i += 4) if (Math.hypot(T.px[i] - x, T.pz[i] - z) < 130) return true; return false; };
    // a sheet over f: columns of points from the wall outwards, the first of each just under the wall's top (y)
    const list = (f, S) => { const v0 = M.steep.length, m = VR.length + 2, h = (x, z) => vrGround(x, z) + f(x, z), r = [];
      S.forEach((C, i) => { for (let j = 0; j < m; j++) { const [x, z] = C.p[j], q = r[i * m + j] = f(x, z), c = ctx.gColAt(x, z), e = 0.4, a = h(x - e, z) - h(x + e, z), b = h(x, z - e) - h(x, z + e), l = Math.hypot(a, 2 * e, b), N = j < 2 ? [0, 1, 0] : [a / l, 2 * e / l, b / l];
        M.position.push(x, j ? vrGround(x, z) + q - 0.12 * (1 - sstep(0, 0.2, q)) : C.y - 0.05, z); M.normal.push(...N); M.color.push(c[0], c[1], c[2]); M.uv.push(x / 10, -z / 10); M.steep.push(sstep(0.78, 0.5, N[1]));
        if (i && j && C.z && Math.max(r[i * m + j], r[i * m + j - 1], r[i * m - m + j], r[i * m - m + j - 1]) > 0.01) { const k = v0 + i * m + j, X = (q) => M.position[q * 3], Z = (q) => M.position[q * 3 + 2];
          for (const [a, b, c] of [[k - m - 1, k - 1, k - m], [k - 1, k, k - m]]) { const w = (Z(b) - Z(a)) * (X(c) - X(a)) - (X(b) - X(a)) * (Z(c) - Z(a)); if (w > 1e-4) I.push(a, b, c); else if (w < -1e-4) I.push(a, c, b); } } } }); };
    WALLS.forEach((W, w) => { const { n, seg, V } = profil(W), { zid, konec } = NAS[w], S = [];
      for (let i = 0; i + 1 < n; i++) { const A = V[i], B = V[i + 1], c = Math.ceil(seg[i].L / (NIZ ? 4 : 2));
        for (let k = i ? 1 : 0; k <= c; k++) { const t = k / c, x = lerp(A.x, B.x, t), z = lerp(A.z, B.z, t), mx = lerp(A.mx, B.mx, t), mz = lerp(A.mz, B.mz, t), p = []; let zadnja = null;
          for (const b of [COPE - 0.3, COPE + 0.1, ...VR.map(q => B0 + ZASIP * q)]) { const P = [x - mx * b, z - mz * b]; if (zadnja && p.length > 2 && b < B0 + ZASIP * 0.7 && zid(...P) < 0.02) p.push(zadnja), zadnja = [...zadnja]; else if (zadnja && zadnja.stop) p.push(zadnja); else p.push(zadnja = P); }
          S.push({ p, y: lerp(A.top, B.top, t), z: S.length > 0 && blizu(x, z) }); } }
      list(zid, S);
      for (const f of konec) { const { v, s, k } = f, K = []; if (!blizu(v.x, v.z)) continue;
        const kol = (b, a) => { const X = s.tx * k * Math.cos(a) + s.nx * Math.sin(a), Z = s.tz * k * Math.cos(a) + s.nz * Math.sin(a), D = f.dolg(b === B0 ? -Math.sin(a) : 0); K.push({ p: [0, 0.1, ...VR.map(q => D * q)].map(q => [v.x - s.nx * b + X * q, v.z - s.nz * b + Z * q]), y: v.top, z: K.length > 0 }); };
        const c1 = NIZ ? 5 : 10, c2 = NIZ ? 2 : 4; for (let i = 0; i <= c1; i++) kol(0, Math.PI * (1 - i / c1)); for (let i = 1; i < c2; i++) kol(B0 * i / c2, 0); for (let i = 0; i <= c2; i++) kol(B0, -Math.PI / 2 * i / c2);
        list(f, K); } });
    if (!I.length) return;
    const g = new THREE.BufferGeometry(); for (const k of Object.keys(M)) g.setAttribute(k, new THREE.Float32BufferAttribute(M[k], M[k].length / M.steep.length)); g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, ctx.out.ground.children[0].material); m.name = 'cuNasip'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); ctx.root.add(m);
  }

  function wall(g, W, own) {
    const kamen = own && !NIZKA ? blok : stone;
    const R = rng(W.seed * 31 + 7), { n, seg, V } = profil(W);
    const ston = () => { const t = 0.56 + R() * 0.16, w = (R() - 0.5) * 0.05, q = R() < 0.12 ? -0.08 : 0; return [t + 0.03 + w + q, t + 0.01 + q, t - 0.04 - w * 0.5 + q]; };
    const cope = [0.6, 0.58, 0.53], grass = [0.46, 0.5, 0.3], earth = [0.4, 0.38, 0.3];
    for (let i = 0; i + 1 < n; i++) {
      const A = V[i], B = V[i + 1], s = seg[i], L = s.L, out = [s.nx, 0, s.nz];
      // a point of the face: u along the segment (0..L), d down from the top (the face leans back: lower is further out)
      const at = (u, d) => { const t = clamp(u / L, 0, 1), mx = lerp(A.mx, B.mx, t), mz = lerp(A.mz, B.mz, t), o = d * BATTER;
        return [lerp(A.x, B.x, t) + mx * o, lerp(A.top, B.top, t) - d, lerp(A.z, B.z, t) + mz * o]; };
      // the courses: their boundaries are broken lines (knots every ~0.7-1.6 m, each up or down a little), shared by the stones above and below
      const D = Math.max(A.top - A.foot, B.top - B.foot) + 0.2, rows = [0];
      for (let d = 0; d < D;) { d += W.big * (0.6 + R() * 0.55) * (d > D * 0.5 ? 1.25 : 1); if (D - d < W.big * 0.45) d = D; rows.push(d); }
      const knots = rows.map((d, r) => { const K = []; for (let u = 0; u <= L;) { K.push([u, r === 0 || r === rows.length - 1 ? 0 : (R() - 0.5) * W.big * 0.36]); u += W.big * (0.7 + R() * 0.9); }
        K[K.length - 1][0] = L; if (K.length < 2) K.push([L, 0]); return K; });
      const bd = (r, u) => { const K = knots[r]; let j = 0; while (j + 1 < K.length && K[j + 1][0] < u) j++; const a = K[j], b = K[Math.min(j + 1, K.length - 1)];
        return rows[r] + (b[0] > a[0] ? lerp(a[1], b[1], clamp((u - a[0]) / (b[0] - a[0]), 0, 1)) : a[1]); };
      for (let r = 0; r + 1 < rows.length; r++) {
        // the stones of a course: widths 0.9-2.6 x the course's height, the joints between them slanted (shared by the two neighbours)
        const hgt = rows[r + 1] - rows[r]; let u0t = 0, u0b = 0;
        while (u0t < L - 0.05 || u0b < L - 0.05) {
          const w = hgt * (0.9 + R() * 1.7), sl = (R() - 0.5) * hgt * 0.5;
          let u1t = Math.min(L, u0t + w + sl), u1b = Math.min(L, u0b + w - sl);
          if (L - u1t < hgt * 0.5) u1t = L; if (L - u1b < hgt * 0.5) u1b = L;
          const poly = [];
          poly.push(at(u0b, bd(r + 1, u0b)));
          for (const [ku] of knots[r + 1]) if (ku > u0b + 0.05 && ku < u1b - 0.05) poly.push(at(ku, bd(r + 1, ku)));   // (the bottom edge, along the knots)
          poly.push(at(u1b, bd(r + 1, u1b)), at(u1t, bd(r, u1t)));
          const top = []; for (const [ku] of knots[r]) if (ku > u0t + 0.05 && ku < u1t - 0.05) top.push(at(ku, bd(r, ku)));
          for (let j = top.length - 1; j >= 0; j--) poly.push(top[j]);
          poly.push(at(u0t, bd(r, u0t)));
          const um = (u0t + u1t + u0b + u1b) / 4, ctr = at(um, (rows[r] + rows[r + 1]) / 2);
          // (a course wholly under the ground at both ends of the stone: not drawn)
          const t = clamp(um / L, 0, 1); if (lerp(A.top, B.top, t) - rows[r] < lerp(A.foot, B.foot, t) - 0.3) { u0t = u1t; u0b = u1b; continue; }
          kamen(g, poly, ctr, out, ston(), R);
          u0t = u1t; u0b = u1b;
        }
      }
      // the coping (a band of flat stones), the terrace behind it, its back down into the ground
      const tA = [A.x, A.top, A.z], tB = [B.x, B.top, B.z], back = (p, Q, w) => [p[0] - Q.mx * w, p[1], p[2] - Q.mz * w];
      if (own) {   // (the top course: single stones, none as high as the next)
        for (let u = 0; u < L - 0.01;) { let v = Math.min(L, u + W.big * (0.8 + 1.1 * R())); if (L - v < W.big * 0.5) v = L;
          const h = 0.04 + 0.26 * R() * R(), w = COPE * (0.72 + 0.34 * R()), c = ston(), q = (s, k, y) => { const p = at(s, 0), f = clamp(s / L, 0, 1); return [p[0] - lerp(A.mx, B.mx, f) * k, p[1] + y, p[2] - lerp(A.mz, B.mz, f) * k]; }, e = Math.min(0.05, (v - u) * 0.1), m = q((u + v) / 2, w / 2, -1), sh = (k) => [c[0] * k, c[1] * k, c[2] * k];
          const F0 = q(u + e, -0.06, -0.02), F1 = q(v - e, -0.06, -0.02), T0 = q(u + e, 0, h), T1 = q(v - e, 0, h), K0 = q(u + e, w, h - 0.05), K1 = q(v - e, w, h - 0.05), G0 = q(u + e, w, -0.3), G1 = q(v - e, w, -0.3), up = [0, 1, 0], fr = [out[0] * 0.94, 0.34, out[2] * 0.94];
          g.quadON(F0, F1, T1, T0, fr, fr, fr, fr, m, sh(0.5), sh(0.5), sh(1), sh(1)); g.quadON(T0, T1, K1, K0, up, up, up, up, m, sh(1), sh(1.03), sh(0.9), sh(0.9));
          g.quadO(F0, T0, K0, G0, sh(0.62), m); g.quadO(F1, T1, K1, G1, sh(0.62), m); u = v; }
        if (i === 0 || i === n - 2) { const V0 = i ? B : A, s0 = i ? 1 : -1, f1 = i ? tB : tA, b1 = back(f1, V0, COPE); endCap(g, [f1[0], V0.foot, f1[2]], f1, b1, [b1[0], V0.foot, b1[2]], [s.tx * s0, 0, s.tz * s0], W.big, ston, R); }
        continue;
      }
      const cA = back(tA, A, COPE), cB = back(tB, B, COPE), eA = back(tA, A, COPE + TERR), eB = back(tB, B, COPE + TERR);
      g.quadUp(tA, tB, cB, cA, [cope, cope, cope, cope]);
      g.quadUp(cA, cB, eB, eA, [grass, grass, grass, grass]);
      const gA = Math.min(A.top, vrGround(eA[0], eA[2]) - 0.5), gB = Math.min(B.top, vrGround(eB[0], eB[2]) - 0.5);
      if (gA < A.top - 0.05 || gB < B.top - 0.05) g.quadO(eA, eB, [eB[0], gB, eB[2]], [eA[0], gA, eA[2]], earth, [(A.x + B.x) / 2, (A.top + B.top) / 2, (A.z + B.z) / 2]);
      // the face's ends at the wall's two ends (the terrace's edge, of stones too: the end seen from the road as the car comes up to it)
      if (i === 0 || i === n - 2) { const E = i === 0 ? A : B, tE = i === 0 ? tA : tB, eE = i === 0 ? eA : eB, sg = i === 0 ? -1 : 1;
        endCap(g, [E.x + E.mx * (E.top - E.foot) * BATTER, E.foot, E.z + E.mz * (E.top - E.foot) * BATTER], tE, eE, [eE[0], E.foot, eE[2]], [s.tx * sg, 0, s.tz * sg], W.big, ston, R); }
    }
  }

  function cFarCol(A, sl, q) {   // the land beyond the corridor (irFar): the town's terracotta roofs filling the basin's floor (below ~3450 m), eucalyptus and
    // grass on the slopes round it, brown-ochre puna grass on the high ridges, grey rock on the steepest faces
    const town = sstep(3470, 3400, A) * sstep(0.35, 0.15, sl), puna = sstep(3750, 3950, A), rk = sstep(0.6, 1.1, sl) * 0.7, gum = sstep(3450, 3550, A) * sstep(3850, 3700, A) * sstep(0.5, 0.2, sl) * 0.45;
    let c = [0.42 + q * 0.06, 0.4 + q * 0.05, 0.26];
    c = [lerp(c[0], 0.23, gum), lerp(c[1], 0.3, gum), lerp(c[2], 0.18, gum)];
    c = [lerp(c[0], 0.55, puna * 0.6), lerp(c[1], 0.48, puna * 0.6), lerp(c[2], 0.3, puna * 0.6)];
    c = [lerp(c[0], 0.5, rk), lerp(c[1], 0.47, rk), lerp(c[2], 0.43, rk)];
    return [lerp(c[0], 0.6 + q * 0.08, town), lerp(c[1], 0.38 + q * 0.05, town), lerp(c[2], 0.27, town)];
  }

  /* the roadside's bare and dry patches (js/world-chase-bt6.js's soil, called by every edge file goreRob runs) with soft edges: the same
     places, sizes and random numbers, but see-through towards the rim and on the ground's grit, not flat polygons with sharp edges */
  /* the houses: adobe walls under a gable of baked clay tiles at 24 degrees (22-28 on the old houses of Cusco), wooden doors and windows; the ground plans from OSM.
     One mesh per tile for everything: what is not a roof takes one white spot of the tiles' picture. The number of storeys is not mapped: small houses one, the others two. */
  let OPEKA = null;
  function opekaTex() {   // 4 x 4 m of barrel tiles, 20 rows of them side by side
    if (OPEKA) return OPEKA;
    const c = document.createElement('canvas'), R = rng(5150); c.width = c.height = 256; const x = c.getContext('2d'), w = 12.8, h = 25.6; x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, 256, 256);
    for (let a = 0; a < 20; a++) for (let b = 0; b < 10; b++) {
      const v = 176 + R() * 62 - (R() < 0.12 ? 46 : 0), g = x.createLinearGradient(a * w, 0, (a + 1) * w, 0), s = (k) => { const q = Math.round(v * k); return `rgb(${Math.min(255, q + 6)},${q},${Math.max(0, q - 5)})`; };
      g.addColorStop(0, s(0.5)); g.addColorStop(0.24, s(0.92)); g.addColorStop(0.5, s(1.07)); g.addColorStop(0.78, s(0.88)); g.addColorStop(1, s(0.46)); x.fillStyle = g; x.fillRect(a * w, b * h, w, h); x.fillStyle = 'rgba(30,24,20,0.42)'; x.fillRect(a * w, b * h, w, 2.6); }
    x.fillStyle = '#fff'; x.fillRect(0, 250, 6, 6);   // (the white spot: u, v = 0.01)
    OPEKA = new THREE.CanvasTexture(c); OPEKA.wrapS = OPEKA.wrapT = THREE.RepeatWrapping; OPEKA.anisotropy = 4; return OPEKA;
  }
  // how far from the road's middle, also where API.vrNear no longer knows it (it reaches some 80 m)
  const daljava = (x, z) => { const T = API.T; let d = 1e9; for (let i = 0; i < T.N; i += 4) d = Math.min(d, (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2); return Math.sqrt(d); };
  function hise(ctx) {
    const T = API.T, R = rng(7431), ch = new API.Chunks(128, true), B0 = [0.01, 0.01], BB = [B0, B0, B0, B0], sten = [[0.93, 0.76, 0.58], [0.86, 0.69, 0.51], [1, 0.86, 0.67], [0.97, 0.79, 0.58], [1, 0.9, 0.74]], stresa = [[0.74, 0.42, 0.29], [0.67, 0.37, 0.26], [0.78, 0.48, 0.34], [0.62, 0.37, 0.28]], les = [0.33, 0.21, 0.13], sipa = [0.15, 0.16, 0.17], PODZID = [0.6, 0.57, 0.5];
    const sen = (c, k) => [c[0] * k, c[1] * k, c[2] * k]; let n = 0;
    // two outlines that are no houses in OSM but ruins: the round tower's foundation (w480267375: historic=castle, ruins=yes) and w480271298 (historic=yes)
    const rusev = (b) => [[-58.3, -191.1], [1.7, -234.3]].some((q) => Math.hypot(b.x - q[0], b.z - q[1]) < 1);
    for (const b of ctx.blds) { if (!b.own || rusev(b)) continue; n++;
      const obrni = b.W > b.L, L = obrni ? b.W : b.L, W = obrni ? b.L : b.W, A = b.ang + (obrni ? Math.PI / 2 : 0), c = Math.cos(A), s = Math.sin(A), g = ch.get(b.x, b.z);
      const P = (u, v, y) => [b.x + c * u - s * v, y, b.z + s * u + c * v], D = (u, v, y) => [c * u - s * v, y, s * u + c * v]; let lo = 1e9, hi = -1e9;
      for (const [u, v] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2], [0, 0]]) { const q = P(u, v, 0), y = vrGround(q[0], q[2]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const nad = b.hgt ? clamp(Math.round(b.hgt / 2.7), 1, 3) : L * W < 70 ? 1 : 2, y0 = hi + 0.1, y1 = y0 + nad * 2.6, wall = API.vary(sten[Math.floor(R() * sten.length)], R, 0.08), roof = API.vary(stresa[Math.floor(R() * stresa.length)], R, 0.08), noga = sen(wall, 0.74), pod = [b.x, y0, b.z];
      for (const [a, e, m] of [[[-L / 2, -W / 2], [L / 2, -W / 2], [0, -1]], [[L / 2, -W / 2], [L / 2, W / 2], [1, 0]], [[L / 2, W / 2], [-L / 2, W / 2], [0, 1]], [[-L / 2, W / 2], [-L / 2, -W / 2], [-1, 0]]]) {
        const N = D(m[0], m[1], 0); g.quadON(P(a[0], a[1], lo - 0.4), P(e[0], e[1], lo - 0.4), P(e[0], e[1], y1), P(a[0], a[1], y1), N, N, N, N, pod, noga, noga, wall, wall, BB); }
      // the roof: one gable, a broad ground plan under two or three side by side; closed below, so that it throws its own shadow
      const k = Math.max(1, Math.round(W / 9.5)), w = W / k, tg = 0.445, o = 0.45, f = 1 / Math.hypot(1, tg), uo = R(), vo = R();
      for (let q = 0; q < k; q++) { const vm = -W / 2 + w * (q + 0.5), p = w / 2 + (k > 1 ? 0 : o), yr = y1 + 0.06 + (w / 2) * tg, ye = yr - p * tg, l = L / 2 + 0.35;
        for (const z of [-1, 1]) { const N = D(0, z * tg * f, f), sl = p / f / 4, U = [[uo - l / 4, vo], [uo + l / 4, vo], [uo + l / 4, vo + sl], [uo - l / 4, vo + sl]], G = D(0, z * 0.7, 0.7);
          g.quadON(P(-l, vm + z * p, ye), P(l, vm + z * p, ye), P(l, vm, yr), P(-l, vm, yr), N, N, N, N, [b.x, y0 - 9, b.z], sen(roof, 0.86), sen(roof, 0.9), roof, roof, U);
          g.quadON(P(-l, vm + z * 0.2, yr - 0.03), P(l, vm + z * 0.2, yr - 0.03), P(l, vm, yr + 0.09), P(-l, vm, yr + 0.09), G, G, G, G, [b.x, y0 - 9, b.z], sen(roof, 0.95), sen(roof, 0.95), sen(roof, 1.05), sen(roof, 1.05), BB);
          const Z = D(z, 0, 0), t = z * l; g.triON(P(t, vm - p, ye), P(t, vm + p, ye), P(t, vm, yr), Z, Z, Z, P(0, vm, y1), wall, wall, wall, B0, B0, B0); }
        const S = [0, -1, 0]; g.quadON(P(-l, vm - p, ye), P(l, vm - p, ye), P(l, vm + p, ye), P(-l, vm + p, ye), S, S, S, S, [b.x, y1 + 9, b.z], les, les, les, les, BB); }
      // doors and windows, where the car comes near enough to see them
      const nr = API.vrNear(b.x, b.z); const blizu = nr.i >= 0 && nr.dd < 75; if (!blizu && daljava(b.x, b.z) > 140) continue;
      if (blizu) HISE.push([b.x, b.z, L, W, A]);
      for (const z of [-1, 1]) { const N = D(0, z, 0), m = Math.max(1, Math.floor(L / 3.4)), vr = Math.floor((blizu ? R() : API.rpHash(Math.round(b.x), Math.round(b.z) + z)) * m);
        for (let e = 0; e < m; e++) for (let v = 0; v < nad; v++) { const u = (e + 0.5) * L / m - L / 2, dv = v === 0 && e === vr, a = dv ? 0.52 : 0.55, d = y0 + v * 2.6 + (dv ? 0 : 0.95), t = dv ? 2.05 : 1.05;
          const kos = (a, d, t, q, C) => { const y = z * (W / 2 + q); g.quadON(P(u - a, y, d), P(u + a, y, d), P(u + a, y, d + t), P(u - a, y, d + t), N, N, N, N, pod, C, C, C, C, BB); }; kos(a, d, t, 0.03, les); if (!dv) kos(a - 0.12, d + 0.12, t - 0.24, 0.05, sipa);
          if (!dv && blizu) okno(P, D, u, z, W / 2, a - 0.12, d + 0.12, t - 0.24, y0); } }
      // the gable ends: a window or two to a storey (not everywhere: by the place), and round the whole house a plinth of stone and the eaves' shade under the roof
      for (const z of [-1, 1]) { const N = D(z, 0, 0), m = Math.max(1, Math.floor(W / 4.6)), kos = (v, a, d, t, q, C, E = C) => { const u = z * (L / 2 + q); g.quadON(P(u, v - a, d), P(u, v + a, d), P(u, v + a, d + t), P(u, v - a, d + t), N, N, N, N, pod, C, C, E, E, BB); };
        for (let e = 0; e < m; e++) for (let v = 0; v < nad; v++) { if (API.rpHash(Math.round(b.x * 3) + e * 7 + z, Math.round(b.z * 3) + v * 5) > 0.72) continue; const u = (e + 0.5) * W / m - W / 2, d = y0 + v * 2.6 + 0.95; kos(u, 0.5, d, 1.05, 0.03, les); kos(u, 0.38, d + 0.12, 0.81, 0.05, sipa); kos(u, 0.62, d - 0.12, 0.12, 0.08, sen(wall, 1.08)); }
        kos(0, W / 2, lo - 0.4, y0 + 0.35 - lo + 0.4, 0.04, sen(PODZID, 0.8), PODZID); kos(0, W / 2, y1 - 0.5, 0.5, 0.02, wall, sen(wall, 0.62)); }
      for (const z of [-1, 1]) { const N = D(0, z, 0), kos = (d, t, q, C, E) => { const y = z * (W / 2 + q); g.quadON(P(-L / 2, y, d), P(L / 2, y, d), P(L / 2, y, d + t), P(-L / 2, y, d + t), N, N, N, N, pod, C, C, E, E, BB); }; kos(lo - 0.4, y0 + 0.35 - lo + 0.4, 0.02, sen(PODZID, 0.8), PODZID); kos(y1 - 0.45, 0.45, 0.02, wall, sen(wall, 0.62)); }
    }
    ch.addTo(ctx.root, new THREE.MeshLambertMaterial({ map: opekaTex(), vertexColors: true }), true, true); World.ext.cuscoHise = n;
  }
  /* ---- light and shade (the third round of the looks, 27. 12. 2026): what stands on the ground tied to it
     by a soft dark foot, and the cut edges broken. All of it in the soft patches' own meshes ---- */
  const HISE = []; let OKNA = null, NIZKA = false;   // (the houses by the road [x, z, length, width, angle]; their lit windows: of the build that is running)
  function okno(P, D, u, z, w, a, d, t, y0) {   // two windows in five are lit, by their place, each with its own warmth; a faint pool on the ground before those of the ground floor
    const q = P(u, 0, 0), h = API.rpHash(Math.round(q[0] * 9) + z, Math.round(q[2] * 9 + d * 5)); if (h > 0.4) return;
    const y = z * (w + 0.07), k = 0.6 + h, C = [k, k * (0.62 + 0.3 * h), k * (0.26 + 0.4 * h)], N = D(0, z, 0), B = [0, 0];
    OKNA.quadON(P(u - a, y, d), P(u + a, y, d), P(u + a, y, d + t), P(u - a, y, d + t), N, N, N, N, P(u, 0, d), C, C, C, C, [B, B, B, B]);
    if (Math.abs(d - y0) > 1.5) return;
    const O = [0, 0, 0], S = C.map(v => v * 0.2), at = (e, o) => { const p = P(u + e, z * (w + o), 0); p[1] = vrGround(p[0], p[2]) + 0.09; return p; };
    OKNA.triUp(at(0, 0.5), at(-1.5, 0.4), at(-2, 3), [S, O, O], [B, B, B]); OKNA.triUp(at(0, 0.5), at(-2, 3), at(2, 3), [S, O, O], [B, B, B]); OKNA.triUp(at(0, 0.5), at(2, 3), at(1.5, 0.4), [S, O, O], [B, B, B]);
  }
  function luci(ctx) {
    if (!OKNA.P.length) return;
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0 }), m = new THREE.Mesh(OKNA.geometry(), mat);
    m.visible = false; m.renderOrder = 2; m.matrixAutoUpdate = false; m.name = 'okna'; ctx.root.add(m);
    const prej = ctx.out.nightK; ctx.out.nightK = (k) => { if (prej) prej(k); mat.opacity = Math.min(1, k * 1.6); m.visible = k > 0.02; };   // (Render's litWindows: 0 by day, dusk 0.4, night 1)
  }
  function stiki(ctx, kos, GRMI) {
    const tla = (x, z) => { const n = API.vrNear(x, z), h = vrGround(x, z); return n.i >= 0 && n.d < (n.lat > 0 ? T.br[n.i] : T.bl[n.i]) ? Math.max(h, ctx.vergeY(n.i, n.lat > 0 ? 1 : -1, n.d)) : h; };   // (on the verge its own height)
    const T = API.T, H = API.rpHash, CO = World.cuscoObcestje, SEN = [0.1, 0.1, 0.07], st = { deblo: 0, grm: 0, skala: 0, hisa: 0, meja: 0, rob: 0 }; ctx.out.stiki = st;
    const uv = (p) => [p[0] / 3, p[2] / 3], blizu = (x, z, m) => { const n = API.vrNear(x, z); return n.i >= 0 && n.dd < m ? n : null; };
    // a soft round patch on the ground, uneven where it is earth or litter (nem)
    const lisa = (x, z, rx, rz, a, col, moc, n, dy, nem, v = tla) => {
      const g = kos(x, z), c = Math.cos(a), s = Math.sin(a), O = [x, v(x, z) + dy, z], K = [col[0], col[1], col[2], moc], E = [col[0], col[1], col[2], 0], V = [];
      for (let k = 0; k < n; k++) { const t = k * 6.2832 / n, q = nem ? 1 + nem * (H(Math.round(x * 7) + k * 13, Math.round(z * 7)) - 0.5) : 1, u = Math.cos(t) * rx * q, w = Math.sin(t) * rz * q, px = x + c * u - s * w, pz = z + s * u + c * w; V.push([px, v(px, pz) + dy, pz]); }
      for (let k = 0; k < n; k++) { const b = V[(k + 1) % n]; g.triUp(O, V[k], b, [K, E, E], [uv(O), uv(V[k]), uv(b)]); } };
    // a dark strip along a foot: from the line (p, q) out by w along (nx, nz)
    const pas = (p, q, nx, nz, w, moc) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], V = [[p[0], p[1]], [q[0], q[1]], [q[0] + nx * w, q[1] + nz * w], [p[0] + nx * w, p[1] + nz * w]].map(e => [e[0], tla(e[0], e[1]) + 0.07, e[1]]), K = [...SEN, moc], E = [...SEN, 0], g = kos(m[0], m[1]);
      g.triUp(V[0], V[1], V[2], [K, K, E], [uv(V[0]), uv(V[1]), uv(V[2])]); g.triUp(V[0], V[2], V[3], [K, E, E], [uv(V[0]), uv(V[2]), uv(V[3])]); };
    // the eucalyptus: shed bark and leaves in a ring round the trunk, and the dark at its foot
    for (let k = 0; k < RASTE.length; k += 2) { const x = RASTE[k], z = RASTE[k + 1]; if (!blizu(x, z, 30)) continue; const a = H(Math.round(x * 3) + 5, Math.round(z * 3)), l = 0.9 + 0.25 * a;
      lisa(x, z, 1.9 + a, 1.7 + a * 0.7, a * 6, [0.5 * l, 0.39 * l, 0.26 * l], 0.62, 7, 0.05, 0.7); lisa(x, z, 0.95, 0.95, 0, SEN, 0.62, 5, 0.07, 0); st.deblo++; }
    for (const [x, z, r] of GRMI) { if (!blizu(x, z, NIZKA ? 12 : 22)) continue; lisa(x, z, r * 1.7, r * 1.7, 0, SEN, 0.6, 5, 0.06, 0); st.grm++; }
    for (const [x, z, r] of (CO && CO.skale) || []) if (blizu(x, z, 40)) { lisa(x, z, r * 1.75, r * 1.75, 0, SEN, 0.6, 7, 0.06, 0); st.skala++; }
    for (const [x, z, L, W, A] of HISE) { const c = Math.cos(A), s = Math.sin(A), P = (u, v) => [x + c * u - s * v, z + s * u + c * v];
      for (const [u, v, l, du, dv] of [[0, -W / 2, L, 0, -1], [0, W / 2, L, 0, 1], [-L / 2, 0, W, -1, 0], [L / 2, 0, W, 1, 0]]) { const m = Math.max(1, Math.round(l / 5)), nx = c * du - s * dv, nz = s * du + c * dv;
        for (let k = 0; k < m; k++) { const e = (q) => (q / m - 0.5) * l, a = dv ? P(e(k), v) : P(u, e(k)), b = dv ? P(e(k + 1), v) : P(u, e(k + 1)); pas(a, b, nx, nz, 1.3, 0.55); } } st.hisa++; }
    if (CO && CO.meje) CO.meje((a, b, nx, nz, hw) => { if (!blizu(a[0], a[1], 60)) return; for (const sd of [1, -1]) pas(a, b, nx * sd, nz * sd, hw + 1.1, 0.75); st.meja++; });
    // edges that nobody cut: earth and grass creep over the outer rim of the shoulder and over the rims of the side roads and the paths
    const zemlja = (x, z) => { const g = ctx.gColAt(x, z), q = H(Math.round(x * 5), Math.round(z * 5) + 3), k = 0.95 + 0.25 * q, t = 0.35 + 0.5 * H(Math.floor(x / 6), Math.floor(z / 6)); return [0.5, 0.44, 0.33].map((v, j) => lerp(g[j] * k, v * k, t)); };
    for (let s = 0; s < (T.N - 1) * T.ds; s += NIZKA ? 7 : 4) for (const sd of [1, -1]) { const i = Math.floor(s / T.ds), h = H(i * 3 + 1, sd * 7), w = (T.wAt ? T.wAt(i) : T.w) + 0.85 + 0.45 * h; if (h > 0.8) continue;
      const x = T.px[i] + T.nx[i] * sd * w, z = T.pz[i] + T.nz[i] * sd * w; if (API.vrStubAt && API.vrStubAt(x, z, 2.5)) continue;
      lisa(x, z, 1.4 + 1.5 * H(i, 11), 0.5 + 0.3 * h, Math.atan2(T.tz[i], T.tx[i]), zemlja(x, z), 1, 5, 0.085, 0.6); st.rob++; }
    if (CO && CO.robovi) CO.robovi((x, z, tx, tz, hw, asf) => { if (!blizu(x, z, NIZKA ? 20 : 45)) return;
      for (const sd of [1, -1]) { const h = H(Math.round(x * 4) + sd, Math.round(z * 4)); if (h > 0.75) continue; const o = sd * (hw + 0.2 + 0.2 * h), px = x - tz * o, pz = z + tx * o, n = API.vrNear(px, pz); if (n.i >= 0 && n.d < T.w + 2.4) continue;
        lisa(px, pz, asf ? 1.5 + 1.2 * h : 0.9 + 0.6 * h, asf ? 0.6 + 0.6 * h : 0.4, Math.atan2(tz, tx), zemlja(px, pz), 1, 5, 0.05, 0.7, CO.vrh); st.rob++; } });
    // the edges of the drivable side roads: one band of earth, then grass, over the brown strip and down to the ground, its inner edge uneven
    const Q = {}, vz = (x, z, S, dy) => { const q = T.queryLook(x, z, S.i0, Q); return T.yAt(q) + dy; };
    for (const { S, R } of uvozi()) { let pr = null;
      R.forEach(([x, z, ox, oz, b], k) => { const h = H(k * 7 + S.k, 31), h2 = H(k * 5 + 3, S.k + 17), m = k === 0 || k === R.length - 1 ? 0 : 1, V = [], K = [], g0 = ctx.gColAt(x + ox * b, z + oz * b), ze = zemlja(x, z);
        [[-0.08 - 0.5 * h * h, 0, 0], [0.1 + 0.3 * h2, m, 0.15 + 0.3 * h], [b, m, 0.75], [b + 0.7 + 0.6 * h2, 0, 1]].forEach(([o, a, t], j) => { const px = x + ox * o, pz = z + oz * o, tl = tla(px, pz) + 0.05;
          V.push([px, j === 3 ? tl : j === 2 ? Math.max(tl, vz(px, pz, S, 0.075)) : vz(px, pz, S, 0.085), pz]); K.push([...ze.map((v, i) => lerp(v, g0[i], t)), a]); });
        if (pr) { const g = kos(x, z); for (let j = 0; j < 3; j++) { const P = [pr.V[j], V[j], V[j + 1], pr.V[j + 1]]; g.quadUp(...P, [pr.K[j], K[j], K[j + 1], pr.K[j + 1]], P.map(uv)); } st.uvoz = (st.uvoz || 0) + 1; }
        pr = { V, K }; }); }
  }
  /* the side roads that cars can drive into: js/world-vrsic.js ends their asphalt with an even brown strip 0.6 m wide and cuts the grass off as with a ruler. uvozi: the line of every such edge from
     VIDNO m out to the road, [x, z, out x, out z, how far out the earth lies thick]; rob sets tufts along it, stiki lays earth and grass over it. At 1490 m the road leaves at so sharp an angle
     that the shared arc misses the main road and a corner of asphalt sticks out of the meadow (ROGELJ: there the edge runs on in one bend and the earth covers the corner) */
  const VIDNO = 42, ROGELJ = [[130.9, -879.7, 1.3], [132.2, -879.6, 2], [133.4, -879.6, 2.9], [134.5, -879.75, 2.6], [135.6, -880.05, 1.7], [136.6, -880.5, 0.7], [137.4, -881.1, 0.4]];
  function uvozi() {
    const T = API.T, F = {}, OUT = [], ds = NIZKA ? 3 : 1.4;
    for (const S of T.stubs || []) for (const c of [0, 1]) {
      const sg = c ? 1 : -1, r = S.cr, a0 = S.tv[c] + S.lt[c], n = Math.max(3, Math.ceil((Math.PI - S.th[c]) / 0.2)), L = [], at = (t, e) => { const p = T.stubPt(S.k, t, F), u = sg * (S.hw + e); return [p.x - p.tz * u, p.z + p.tx * u, 0.8]; };
      const oster = Math.abs(S.th[c] - 0.82) < 0.05 && S.hw > 2.5 && c === 1;
      for (let t = Math.min(NIZKA ? 26 : VIDNO, S.L - 2); t > a0 + 0.5; t -= ds) L.push(at(t, 0));
      for (let m = 0; m <= n; m += NIZKA ? 2 : 1) { const ph = -Math.PI / 2 - (Math.PI - S.th[c]) * m / n, P = at(a0 + r * Math.cos(ph), r + r * Math.sin(ph)), q = API.vrNear(P[0], P[1]); if (oster && P[0] > 130) break; if (q.i >= 0 && q.d < T.w + 0.1) break; L.push(P); }
      if (oster) for (const p of ROGELJ) L.push(p);
      if (L.length > 3) OUT.push({ S, R: L.map((p, k) => { const a = L[Math.max(0, k - 1)], b = L[Math.min(L.length - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [p[0], p[1], sg * dz / l, -sg * dx / l, p[2]]; }) });
    }
    return OUT;
  }
  let KRPE = null;   // (their material; the ground's picture goes over it too: tla)
  function mehkeKrpe(ctx) {
    const B = API.chaseBt, grit = typeof API.vrGritTex === 'function' ? API.vrGritTex() : null, map = new Map(), TILE = 256;
    if (!B || !ctx.root) return () => {};
    const kos = (x, z) => { const key = Math.floor(x / TILE) + ',' + Math.floor(z / TILE); let g = map.get(key); if (!g) map.set(key, g = new API.GB(true, true)); return g; };
    B.mehka = (ctr, P, col) => {
      const g = kos(ctr[0], ctr[2]), moc = 0.72 * (1 - clamp((API.vrSlope(ctr[0], ctr[2]) - 0.4) / 0.35, 0, 1)); if (moc < 0.05) return;   // (on a steep bank a flat patch is seen as a bright smear down the slope: none there)
      const m = (col[0] + col[1] + col[2]) / 3, c = [0, 1, 2].map((k) => lerp(col[k], m * [1.04, 1.0, 0.82][k], 0.3) * 0.92), C = [c[0], c[1], c[2], moc], E = [c[0], c[1], c[2], 0], uv = (p) => [p[0] / 3, p[2] / 3];
      const O = P.map((p) => { const x = ctr[0] + (p[0] - ctr[0]) * 1.25, z = ctr[2] + (p[2] - ctr[2]) * 1.25; return [x, vrGround(x, z) + p[1] - vrGround(p[0], p[2]), z]; });
      for (let q = 0; q < O.length; q++) { const a = O[q], b = O[(q + 1) % O.length]; g.triUp(ctr, a, b, [C, E, E], [uv(ctr), uv(a), uv(b)]); }
    };
    const konec = () => {
      B.mehka = null;
      const mat = KRPE = new THREE.MeshLambertMaterial({ map: grit, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), grp = new THREE.Group();
      for (const g of map.values()) { const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.renderOrder = 1; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'rob'; m.userData.rob = m.userData.lj = true; grp.add(m); }
      if (grp.children.length) ctx.root.add(grp); World.ext.cuscoKrpe = grp.children.length;
    };
    konec.kos = kos; return konec;
  }

  /* ---- the eucalyptus of the woods by the road (OSM: genus=Eucalyptus on way 1185062982; the shape of E. globulus by the forestry sheets): one
     straight pale trunk, clear for about half its height, rough and dark at the base, a narrow uneven crown of drooping clumps. Planted at the
     builder's own places (style trees.omit gives them), with its own material and place hashes, so the world's random numbers stay the same ---- */
  // one picture for everything that grows and for the rock (1024 x 512 px, one material, so no draw call more). On the left, 512 px wide, rows of
  // 128 px: four tufts of short grass, three sprays of the eucalyptus' narrow hanging leaves, four tussocks of ichu, four sprays of a shrub's
  // small leaves; then the eucalyptus' bark (64 px, the whole trunk high) and limestone (448 px = 3.5 m), 2 m of its top over 2 m of its side
  let LIST = null; const KAMEN = [0.572, 0.99], LUB = [0.506, 0.556];   // (the rock's and the bark's columns of it)
  function listTex() {
    if (LIST) return LIST;
    let R = rng(5121); const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), siv = (v, q) => 'rgb(' + (v | 0) + ',' + (v | 0) + ',' + (v * q | 0) + ')';
    x.fillStyle = 'rgba(200,200,182,0.02)'; x.fillRect(0, 0, 512, 512); x.lineCap = 'round';   // (a trace of colour, so that no dark edge comes in)
    const trikot = (m, y0, y1, dol) => { x.save(); x.beginPath(); x.moveTo(m - 62, dol ? y0 : y1); x.lineTo(m + 62, dol ? y0 : y1); x.lineTo(m, dol ? y1 : y0); x.closePath(); x.clip(); };   // (dol: the point below)
    // a blade from its foot to a fine tip, darker below; (cx, cy): where it bends
    const bilka = (x0, y0, cx, cy, x1, y1, w, v, q) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, siv(v * 0.62, q)); g.addColorStop(0.55, siv(v * 0.92, q)); g.addColorStop(1, siv(Math.min(255, v * 1.06), q)); x.fillStyle = g;
      x.beginPath(); x.moveTo(x0 - w, y0); x.quadraticCurveTo(cx - w * 0.9, cy, x1 - 0.5, y1); x.lineTo(x1 + 0.5, y1); x.quadraticCurveTo(cx + w * 0.9, cy, x0 + w, y0); x.closePath(); x.fill(); };
    for (let t = 0; t < 4; t++) { const m = t * 128 + 64, dol = t < 2; trikot(m, 1, 126, dol);
      for (let k = 0; k < 66; k++) {
        const u = (R() - 0.5) * 2, q = 0.4 + R() * 0.6, h = 122 * (dol ? q * (1 - 0.25 * u * u) : (1 - 0.86 * Math.abs(u)) * (0.6 + 0.4 * q)), x0 = m + u * (dol ? 7 : 56), x1 = dol ? m + u * 56 * h / 122 + (R() - 0.5) * 8 : m + u * 56 * 0.7 + (R() - 0.5) * 14;
        bilka(x0, 128, x0 + (x1 - x0) * 0.25, 125 - h * 0.6, x1, 125 - h, 1.9 + R() * 1.7, 128 + 122 * (0.7 * k / 66 + 0.3 * R()), 0.92); }
      x.restore(); }
    // the ichu: a dense foot, from it fine stiff blades that bend over at the end, each as long as it likes; on a few a thin pale plume
    for (let t = 0; t < 4; t++) { const m = t * 128 + 64, dol = t < 2, R = rng(931 + t); trikot(m, 257, 382, dol);
      for (let k = 0; k < 120; k++) { const u = (R() + R() - 1) * (dol ? 1.15 : 1), q = k < 40 ? 0.3 + 0.35 * R() : 0.5 + 0.5 * R(), h = 120 * q * (dol ? 1 - 0.3 * u * u : 1 - 0.8 * Math.abs(u)), x0 = m + u * (dol ? 9 : 38), x1 = dol ? m + clamp(u, -1, 1) * 55 * h / 122 : m + u * 42 + (R() - 0.5) * 8, y1 = 382 - h * (1 - 0.12 * Math.abs(u)), v = 104 + 132 * (0.62 * k / 120 + 0.38 * R());
        bilka(x0, 384, x0 + (x1 - x0) * 0.3, 382 - h * 0.78, x1, y1, 0.9 + R() * 0.8, v, 0.86 + 0.1 * R());
        if (k > 60 && k % 6 === 0 && h > 62) { const d = (x1 - m) * 0.02; x.lineCap = 'round'; for (let e = 0; e < 7; e++) { x.strokeStyle = siv(v + 18 * R(), 0.9); x.lineWidth = 0.9; x.beginPath(); x.moveTo(x1 - d * e, y1 + e * 2.6); x.lineTo(x1 - d * e + (e % 2 ? 1.9 : -1.9), y1 + e * 2.6 - 3.4); x.stroke(); } } }
      x.restore(); }
    for (let t = 0; t < 4; t++) { const m = t * 128 + 64, L = [], R = rng(912 + t); trikot(m, 129, 254, true);   // thin twigs bent down by their weight; from both their sides narrow sickle leaves hang, the lower ones in the others' shade
      for (let k = 0; k < 10; k++) { const u = (k + R()) / 5 - 1, x0 = m + u * 52, y0 = 131 + 20 * u * u + R() * 12, x1 = m + u * 20 + (R() - 0.5) * 12, y1 = y0 + (122 - 78 * Math.abs(u)) * (0.72 + 0.28 * R()) - 14, n = 9 + 15 * (1 - Math.abs(u)) | 0;
        x.strokeStyle = 'rgb(132,112,90)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0, (y0 + y1) / 2, x1, y1); x.stroke();
        for (let e = 0; e < n; e++) { const q = (e + R()) / n, p = 1 - q, d = (e % 2 ? 1 : -1) * (0.1 + 0.6 * R() * R()) - u * 0.12; L.push([R(), x0 * p * p + 2 * x0 * p * q + x1 * q * q, y0 * p * p + (y0 + y1) * p * q + y1 * q * q, d, 11 + 9 * R(), 1 + 0.75 * R(), R()]); } }
      L.sort((a, b) => a[0] - b[0]);
      for (const [g, x0, y0, d, l, w, f] of L) { const v = 84 + 150 * g * (0.55 + 0.45 * f), q = 0.84 + 0.2 * f, x1 = x0 + d * l, y1 = y0 + l, bx = x0 + d * l * 0.75, by = y0 + l * 0.4;
        x.fillStyle = siv(v, q); x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(bx - w * 1.9, by, x1, y1); x.quadraticCurveTo(bx + w * 1.9, by, x0, y0); x.fill();
        if (g > 0.55) { x.strokeStyle = siv(Math.min(255, v * 1.3), q); x.lineWidth = 0.6; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(bx + w * 0.5, by, x1, y1); x.stroke(); } }
      x.restore(); }
    // a shrub's tuft: clusters of small leaves round a middle, ragged at the rim and nowhere cut by the card's sides; pale in the middle of each cluster, light between
    for (let t = 0; t < 4; t++) { const m = t * 128 + 64, L = [], R = rng(947 + t), f0 = R() * 6.283; trikot(m, 386, 510, true);
      for (let k = 0; k < 34; k++) { const a = k * 2.4 + R(), d = Math.sqrt((k + 0.5) / 34) * (0.8 + 0.2 * R()) * (1 + 0.14 * Math.sin(3 * a + f0)), bx = m + Math.cos(a) * 28 * d, by = 427 + Math.sin(a) * 32 * d, r = 4.5 + 3.5 * R(), g = R() * (1.1 - 0.35 * d);
        for (let f = 0; f < 22; f++) { const b = R() * 6.283, q = Math.sqrt(R()); L.push([g + 0.25 * R(), bx + Math.cos(b) * q * r, by + Math.sin(b) * q * r, R() * 3.14, 1.5 + 1.4 * R(), 78 + 162 * clamp(0.5 * g + 0.25 * (1 - q) + 0.3 * R(), 0, 1)]); } }
      L.sort((a, b) => a[0] - b[0]); for (const [, x0, y0, a, l, v] of L) { x.fillStyle = siv(v, 0.9); x.beginPath(); x.ellipse(x0, y0, l, l * 0.55, a, 0, 7); x.fill(); }
      x.restore(); }
    R = rng(5121 + Math.imul(13263, 0x6D2B79F5));   // (where the bark's own numbers have always begun: it stays as it was approved)
    // the bark: smooth and pale where the old one has come off in long strips, brown and grey where it still hangs; thick and furrowed at the foot
    x.save(); x.beginPath(); x.rect(512, 0, 64, 512); x.clip(); x.fillStyle = 'rgb(222,214,198)'; x.fillRect(512, 0, 64, 512);
    for (let k = 0; k < 46; k++) { const x0 = 510 + R() * 66, y0 = R() * 520 - 60, l = 60 + R() * 150, w = 3 + R() * 8, b = [[172, 150, 124], [150, 142, 130], [238, 232, 220], [194, 178, 154]][k % 4];
      x.globalAlpha = 0.55 + R() * 0.4; x.fillStyle = 'rgb(' + b.join(',') + ')'; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0 + w, y0 + l * 0.3, x0 + w * 0.6, y0 + l); x.quadraticCurveTo(x0 - w * 0.6, y0 + l * 0.6, x0, y0); x.fill();
      x.globalAlpha = 0.6; x.strokeStyle = 'rgb(104,84,64)'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0 + w, y0 + l * 0.3, x0 + w * 0.6, y0 + l); x.stroke(); }
    for (let k = 0; k < 90; k++) { const x0 = 512 + R() * 64, y0 = 512 - R() * R() * 150; x.globalAlpha = 0.5; x.strokeStyle = R() < 0.6 ? 'rgb(92,82,70)' : 'rgb(190,174,150)'; x.lineWidth = 1 + R() * 1.8; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + (R() - 0.5) * 5, y0 + 14 + R() * 26); x.stroke(); }
    x.restore(); x.globalAlpha = 1;
    // the limestone, two pictures of 3.5 x 2 m, both a height field lit from above: in the upper half the rock from the top (lumps, runnels eaten out by
    // the rain, hollows with earth), in the lower one a broken side (beds of uneven thickness, each cut by its own joints). Over them pits and lichen
    R = rng(5133); const patch = (u, v) => { const H = API.rpHash, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b); return lerp(lerp(H(i, j), H(i + 1, j), p), lerp(H(i, j + 1), H(i + 1, j + 1), p), q); };
    const k2 = document.createElement('canvas'); k2.width = 224; k2.height = 256; const y2 = k2.getContext('2d'), D = y2.createImageData(224, 256), M = new Float32Array(224 * 257), LEGE = [-6, 20, 33, 62, 76, 103, 140];
    for (let j = 0; j < 257; j++) for (let i = 0; i < 224; i++) { const p = patch(i / 34 + 7, j / 26 + 3), f = patch(i / 9 + 50, j / 8), d = patch(i / 3.1 + 90, j / 2.6 + 11); let h = 2.6 * p + 1.3 * f + 0.6 * d;
      if (j < 128) { const e = Math.abs(2 * patch(i / 6.5 + 20 + 1.5 * p, j / 24 + 40) - 1); h += 1.5 * Math.min(1, e * 2.6); }
      else { const y = j - 128 + 8 * p + 3 * f - 5; let k = 0; while (k < 5 && y > LEGE[k + 1]) k++; const e = Math.min(y - LEGE[k], LEGE[k + 1] - y), w = 26 + 22 * API.rpHash(k, 31), b = i + 30 * API.rpHash(k, 32) + 7 * patch(i / 20, j / 9 + 70), s = b / w - Math.floor(b / w);
        h += 2.1 * Math.min(1, Math.max(0, e) * 0.34) + 1.2 * Math.min(1, Math.min(s, 1 - s) * w * 0.4) + 1.1 * API.rpHash(k * 7 + Math.floor(b / w), 33); }
      M[j * 224 + i] = h; }
    for (let j = 0; j < 256; j++) for (let i = 0; i < 224; i++) { const o = j * 224 + i, h = M[o], g = j < 128 ? h - 4.2 : h - 5.2, s = patch(i / 21 + 5, j / 17 + 60), q = clamp((204 + (j === 127 ? 0 : M[o + 224] - h) * 62 + g * 26) * (1 - 0.3 * clamp(s * 3 - 1.6, 0, 1)), 52, 255), b = patch(i / 27 + 31, j / 22 + 9); D.data.set([q, q * (0.95 + 0.035 * b), q * (0.84 + 0.1 * b), 255], o * 4); }
    y2.putImageData(D, 0, 0); x.drawImage(k2, 576, 0, 448, 512); x.save(); x.beginPath(); x.rect(576, 0, 448, 512); x.clip();
    for (let k = 0; k < 9; k++) { let a = 576 + R() * 448, b = R() * 250; const st = k % 3 > 0; for (let e = 0; e < 8; e++) { const a1 = a + (st ? (R() - 0.5) * 18 : 12 + R() * 16), b1 = Math.min(254, b + (st ? 10 + R() * 14 : (R() - 0.5) * 12)), w = 1.2 + 2 * R();   // (from the top: open joints, two ways)
      x.strokeStyle = 'rgba(50,46,40,0.8)'; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(a1, b1); x.stroke(); x.strokeStyle = 'rgba(255,250,238,0.35)'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(a + w, b + w * 0.6); x.lineTo(a1 + w, b1 + w * 0.6); x.stroke(); a = a1; b = b1; } }
    for (let k = 0; k < 420; k++) { const a = 576 + R() * 448, b = R() * 512, r = 0.7 + R() * R() * 3.2; x.fillStyle = 'rgba(56,52,46,0.5)'; x.beginPath(); x.ellipse(a, b, r * 1.3, r, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,253,245,0.25)'; x.beginPath(); x.ellipse(a, b + r, r * 1.2, r * 0.4, 0, 0, 7); x.fill(); }
    for (let k = 0; k < 52; k++) { const a = 576 + R() * 448, b = R() * 512, r = 4 + R() * 12, C = [[222, 221, 206], [186, 168, 116], [84, 83, 74], [150, 154, 122]][k % 4]; for (let e = 0; e < 16; e++) { x.fillStyle = 'rgba(' + C.join(',') + ',0.3)'; x.beginPath(); x.arc(a + (R() - 0.5) * r * 1.7, b + (R() - 0.5) * r * 1.5, r * (0.14 + R() * 0.24), 0, 7); x.fill(); } }
    x.restore(); LIST = new THREE.CanvasTexture(c); LIST.mipmaps = kopije(c); LIST.anisotropy = 4; return LIST;
  }
  // the picture's smaller copies, made here: in each square of leaves as much is left as in the full one (plain averages thin fine leaves out: far trees go bald)
  function kopije(c) {
    const P = c.getContext('2d').getImageData(0, 0, 1024, 512).data, M = [c], K = []; let A = new Float32Array(P.length), w = 1024, h = 512;
    for (let o = 0; o < P.length; o += 4) { const a = P[o + 3]; A[o] = P[o] * a; A[o + 1] = P[o + 1] * a; A[o + 2] = P[o + 2] * a; A[o + 3] = a; }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { let n = 0; for (let v = 0; v < 128; v++) for (let u = 0; u < 128; u++) if (A[((j * 128 + v) * 1024 + i * 128 + u) * 4 + 3] > 97) n++; K.push(n / 16384); }
    while (w > 1 || h > 1) { const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), B = new Float32Array(W * H * 4), D = new Uint8ClampedArray(W * H * 4), F = new Float32Array(16).fill(1), e = W >> 3;
      for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) for (let q = 0; q < 4; q++) { const a = Math.min(2 * v + 1, h - 1) * w, b = Math.min(2 * u + 1, w - 1); B[(v * W + u) * 4 + q] = (A[(2 * v * w + 2 * u) * 4 + q] + A[(2 * v * w + b) * 4 + q] + A[(a + 2 * u) * 4 + q] + A[(a + b) * 4 + q]) / 4; }
      if (e > 1) for (let k = 0; k < 16; k++) { const L = []; for (let v = 0; v < e; v++) for (let u = 0; u < e; u++) L.push(B[(((k >> 2) * e + v) * W + (k & 3) * e + u) * 4 + 3]); L.sort((a, b) => b - a); F[k] = clamp(97 / Math.max(1, L[Math.min(L.length - 1, Math.round(K[k] * L.length))]), 1, 6); }
      for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { const o = (v * W + u) * 4, a = B[o + 3] || 1, f = e > 1 && u < W / 2 ? F[Math.min(3, v / e | 0) * 4 + Math.min(3, u / e | 0)] : 1; D[o] = B[o] / a; D[o + 1] = B[o + 1] / a; D[o + 2] = B[o + 2] / a; D[o + 3] = B[o + 3] * f; }
      M.push(new ImageData(D, W, H)); A = B; w = W; h = H; }
    return M;
  }
  // both sides of a card lit alike (three r128 lights the back of a two-sided Lambert face with the turned normal: black blades and leaves)
  const obeStrani = (m, key) => { const f = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (f) f.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace(/\( gl_FrontFacing \)/g, '( true )'); }; m.customProgramCacheKey = () => key; return m; };
  function kepa(g, cx, cy, cz, r, sy, col, R, n, grm, os) {   // a soft clump: n cards of leaves round a ball, lit and shaded as the ball (grm: a shrub's small leaves, else the eucalyptus'; os: [middle height, half width, half height] of the crown it is a part of: lit as that, dark inside)
    for (let k = 0; k < n; k++) {
      const y = 0.92 - 1.5 * (k + 0.5) / n, a = k * 2.4 + R() * 0.9, s = Math.sqrt(1 - y * y), dx = Math.cos(a) * s, dz = Math.sin(a) * s, t = a + Math.PI / 2 + (R() - 0.5) * 1.2, ux = Math.cos(t), uz = Math.sin(t);
      const px = cx + dx * r * 0.6, py = cy + y * r * sy * 0.7, pz = cz + dz * r * 0.6, e = r * (0.8 + R() * 0.3), f = e * sy * 0.95, l = 0.5 * (y + 0.25);
      const V = [[-1, 1], [1, 1], [0, -1]].map(([u, v]) => [px + ux * e * u - dx * e * l * v, py + f * v * (1 - 0.3 * Math.abs(l)), pz + uz * e * u - dz * e * l * v]);
      const N = V.map(p => { const q = [(p[0] - cx) / r, (p[1] - cy) / (r * sy) + 0.35, (p[2] - cz) / r]; if (os) { q[0] = q[0] * 0.35 + p[0] / os[1]; q[1] = (q[1] * 0.35 + 0.45 * (p[1] - os[0]) / os[2] + 0.3) * 2.4; q[2] = q[2] * 0.35 + p[2] / os[1]; } const m = Math.hypot(q[0], q[1], q[2]) || 1; return q.map(w => w / m); });   // (2.4: a crown is drawn that much taller than wide)
      const C = V.map(p => { const q = clamp((p[1] - cy) / (r * sy) * 0.4 + 0.55, 0, 1), w = os ? 0.5 + 0.4 * q + 0.48 * Math.min(1, Math.hypot(p[0], p[2]) / os[1]) + 0.22 * clamp((p[1] - os[0]) / os[2], -1, 1) : 0.72 + 0.68 * q; const e = os ? 0.04 : 0.1; return [col[0] * w * (1 + e * q), col[1] * w, col[2] * w * (1 - e * q)]; });
      const u0 = (k % 4) * 0.125 + 0.003, u1 = u0 + 0.119, v1 = grm ? 0.245 : 0.745, v0 = grm ? 0.006 : 0.506;
      g.triON(V[0], V[1], V[2], N[0], N[1], N[2], [cx, cy, cz], C[0], C[1], C[2], [u0, v1], [u1, v1], [(u0 + u1) / 2, v0]); }
  }
  // a low shrub on its foot (x, y, z), r half its width, sy its height to that: an uneven dome of round tufts, every card turned its own way; lit as the dome, darker at the foot and inside
  function grm(g, x, y, z, r, sy, col, R, n) {
    const h = r * sy, en = (q) => { const m = Math.hypot(q[0], q[1], q[2]) || 1; return [q[0] / m, q[1] / m, q[2] / m]; }, K = [0, 1, 2].map(() => 0.78 + 0.4 * R()), f0 = R() * 3, e0 = Math.sqrt(12 / n);
    for (let k = 0; k < n; k++) {
      const v = 1 - 0.96 * (k + 0.5) / n, a = k * 2.4 + R() * 0.8, s = Math.sqrt(1 - v * v), c = Math.cos(a) * s, d = Math.sin(a) * s, b = K[Math.floor(f0 + k * 1.146) % 3], q = r * (0.6 + 0.2 * R()) * b, M = [x + c * q, y + h * (0.12 + 0.66 * v * b), z + d * q];
      const N = en([c + (R() - 0.5) * 1.1, v + 0.2 + (R() - 0.5) * 0.7, d + (R() - 0.5) * 1.1]), p = en([-N[2], 0, N[0] + 1e-4]), w = [N[1] * p[2], N[2] * p[0] - N[0] * p[2], -N[1] * p[0]], t = R() * 6.2832, i = Math.cos(t), j = Math.sin(t), e = r * (0.6 + 0.24 * R()) * e0, sv = 0.88 + 0.24 * R();
      const V = [[-1, 0.667], [1, 0.667], [0, -1.333]].map(([o, l]) => [0, 1, 2].map(m => M[m] + e * (o * (p[m] * i + w[m] * j) + l * (w[m] * i - p[m] * j))));
      const C = V.map(P => { const f = clamp((P[1] - y) / h, 0, 1.1), o = (NIZKA ? 0.72 + 0.72 * f : 0.6 + 0.66 * f) * sv; return [col[0] * o * (1 + 0.08 * f), col[1] * o, col[2] * o * (1 - 0.08 * f)]; }), O = V.map(P => en([(P[0] - x) / r, (P[1] - y) / h + 0.3, (P[2] - z) / r]));
      const u0 = (k % 4) * 0.125 + 0.003, u1 = u0 + 0.119; g.triON(V[0], V[1], V[2], O[0], O[1], O[2], [x, y, z], C[0], C[1], C[2], [u0, 0.245], [u1, 0.245], [(u0 + u1) / 2, 0.006]); }
  }
  // a tussock of ichu on its foot (x, y, z), h its height: blades in a ring, bent outwards; the ground's own colour there, half way to straw, dark at the foot
  function ichu(ctx, g, x, y, z, h, R, n) {
    const t = ctx.gColAt(x, z), a0 = R() * 6.2832, k = 1.25 + 0.3 * R(), s = 0.55 + 0.45 * R(), c = [0.86, 0.77, 0.55].map((q, i) => lerp(t[i] * k, q, s)), f = [c[0] * 0.46, c[1] * 0.5, c[2] * 0.44];
    for (let e = 0; e < n; e++) { const a = a0 + (e + 0.6 * (R() - 0.5)) * 6.2832 / n, l = h * (0.85 + 0.4 * R()), o = 0.35 + 0.5 * R(), w = l * (0.55 + 0.2 * R()), X = Math.cos(a), Z = Math.sin(a), u = (R() < 0.5 ? 0 : 0.125) + 0.003, P = [x + X * Math.sin(o) * l, y + Math.cos(o) * l, z + Z * Math.sin(o) * l], N = [X * 0.45, 0.89, Z * 0.45];
      g.triON([P[0] - Z * w, P[1], P[2] + X * w], [P[0] + Z * w, P[1], P[2] - X * w], [x, y, z], N, N, N, [x + X * 3, y - 2, z + Z * 3], c, c, f, [u, 0.495], [u + 0.119, 0.495], [u + 0.0595, 0.2575]); }
  }
  let EVK = null, SENCA = 0, EVN = null; const MESTA = [], RASTE = [];   // (the tree's shape, for which tier; the places of the build that is running, and those still planted after the world's thinning)
  function evkalipt() {   // unit height; x and z are scaled by the crown's width
    if (EVK && EVN === NIZKA) return EVK;
    const g = new API.GB(), L = new API.GB(true), M = new API.GB(true), R = rng(8821), siva = [0.68, 0.68, 0.64], list = [0.355, 0.39, 0.305], sivo = [0.365, 0.405, 0.335];
    // the trunk thins out from a wide foot; brown and furrowed below, smooth and pale above
    const deblo = (a, b, p, q, n, c, d) => { const P = (o, r, t) => [o[0] + Math.cos(t) * r, o[1], o[2] + Math.sin(t) * r], N = (t) => [Math.cos(t), 0, Math.sin(t)], m = a.map((u, i) => (u + b[i]) / 2);
      for (let k = 0; k < n; k++) { const t = k / n * 6.2832, u = (k + 1) / n * 6.2832; g.quadON(P(a, p, t), P(a, p, u), P(b, q, u), P(b, q, t), N(t), N(u), N(u), N(t), m, c, c, d, d); } };
    deblo([0, -0.03, 0], [0.008, 0.045, 0.004], 0.06, 0.034, 5, [0.46, 0.4, 0.33], [0.58, 0.52, 0.44]); deblo([0.008, 0.045, 0.004], [0.03, 0.46, -0.02], 0.034, 0.021, 5, [0.58, 0.52, 0.44], [0.76, 0.73, 0.67]); deblo([0.03, 0.46, -0.02], [0, 0.9, 0.01], 0.021, 0.006, 3, [0.76, 0.73, 0.67], siva);
    const veja = (a, b, q) => {   // a branch: three sides to a tip, with the bark's picture; not in the shadow
      const t = Math.atan2(b[2] - a[2], b[0] - a[0]), K = [0, 1, 2].map(k => { const u = Math.cos(k * 2.094), v = Math.sin(k * 2.094), n = [-Math.sin(t) * u, v, Math.cos(t) * u]; return [[a[0] + n[0] * q, a[1] + n[1] * q, a[2] + n[2] * q], n]; });
      for (let k = 0; k < 3; k++) { const p = K[k], e = K[(k + 1) % 3]; M.triON(p[0], e[0], b, p[1], e[1], [p[1][0] + e[1][0], p[1][1] + e[1][1], p[1][2] + e[1][2]], a, siva, siva, siva, [LUB[0], 0.5], [LUB[1], 0.5], [(LUB[0] + LUB[1]) / 2, 0.8]); } };
    // the clumps of one uneven column, the lowest on branches of their own: angle, height where the branch leaves the trunk (0: none), the clump's height, distance from the trunk, radius, half height, colour
    for (const [a, y0, y1, o, r, v, c] of [[0.9, 0, 0.93, 0.03, 0.11, 0.075, 1], [4, 0, 0.85, 0.1, 0.16, 0.085, 0], [1.7, 0.64, 0.77, 0.15, 0.19, 0.09, 0], [5.3, 0.57, 0.71, 0.18, 0.2, 0.095, 1], [3.2, 0.5, 0.64, 0.21, 0.2, 0.095, 0], [0.5, 0.45, 0.58, 0.25, 0.2, 0.09, 0], [2.3, 0.39, 0.51, 0.25, 0.19, 0.09, 1], [4.6, 0.35, 0.47, 0.3, 0.17, 0.08, 0], [1.2, 0.29, 0.39, 0.21, 0.14, 0.075, 1], [3.5, 0.25, 0.31, 0.17, 0.1, 0.06, 0]]) {
      const x = Math.cos(a) * o, z = Math.sin(a) * o, b = API.vary(c ? sivo : list, R, 0.1), os = [0.62, 0.42, 0.36]; if (y0) veja([0.02, y0, -0.01], [x * 0.95, y1, z * 0.95], 0.013); kepa(L, x, y1, z, r, v / r, b, R, 3, false, os); kepa(M, x, y1, z, r * 1.06, v / r, b, R, NIZKA ? 4 : 7, false, os); }
    const A = g.geometry().attributes, B = L.geometry().attributes, D = M.geometry().attributes, P = A.position, N = A.normal, U = new Float32Array(P.count * 2);   // (the bark round the trunk, mirrored half way, so that no seam shows)
    for (let k = 0; k < P.count; k++) { U[2 * k] = LUB[0] + (LUB[1] - LUB[0]) * Math.abs(Math.atan2(N.getZ(k), N.getX(k))) / Math.PI; U[2 * k + 1] = 0.01 + 0.98 * clamp(P.getY(k), 0, 1); }
    EVK = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color', 'uv']) { const a = n === 'uv' ? U : A[n].array, b = B[n].array, d = D[n].array, q = new a.constructor(a.length + b.length + d.length); q.set(a); q.set(b, a.length); q.set(d, a.length + b.length); EVK.setAttribute(n, new THREE.BufferAttribute(q, B[n].itemSize, B[n].normalized)); }
    EVK.userData.treeH = 1; EVN = NIZKA; SENCA = P.count + B.position.count; return EVK;   // (treeH: a tree for IChunks whatever its mean colour)
  }
  // the material of the crowns, and their shadow: three's own shadow pass does not know the leaves' cut-out and would draw whole cards
  evkalipt.grm = grm; evkalipt.ichu = ichu; evkalipt.kamen = KAMEN; evkalipt.nizka = () => NIZKA; evkalipt.listjeS = () => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: listTex(), alphaTest: 0.35, side: THREE.DoubleSide }); evkalipt.listje = () => obeStrani(new THREE.MeshLambertMaterial({ map: listTex(), vertexColors: true, alphaTest: 0.35, side: THREE.DoubleSide }), 'cuTrava');
  // every tree its own, from its place: with the height the crown turns round the trunk, swells and draws in, and the whole tree leans a little
  const RAZNO = '#include <common>\n#ifdef USE_INSTANCING\nvec3 cuR() { vec2 q = fract( instanceMatrix[3].xz * vec2( 0.1731, 0.2417 ) ); return fract( vec3( q.x + q.y, q.x - q.y, q.x * 3.1 + q.y * 1.7 ) * vec3( 17.31, 23.17, 11.93 ) ); }\n' +
    'vec2 cuV( vec2 p, float y ) { vec3 r = cuR(); float a = ( r.x - 0.5 ) * 4.0 * y; return mat2( cos( a ), sin( a ), - sin( a ), cos( a ) ) * p; }\n' +
    'vec3 cuP( vec3 p ) { vec3 r = cuR(); float d = smoothstep( 0.05, 0.12, length( p.xz ) ); vec2 q = cuV( p.xz, p.y ) * ( 1.0 + d * 0.34 * sin( p.y * 13.0 + r.y * 6.28 ) );\n' +
    '  return vec3( q + ( r.zy - 0.5 ) * 0.34 * p.y * p.y, p.y + d * 0.045 * sin( p.y * 17.0 + r.z * 6.28 ) ).xzy; }\n#endif';
  const razno = (m, key) => { const f = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (f) f.call(m, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', RAZNO).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n#ifdef USE_INSTANCING\nobjectNormal.xz = cuV( objectNormal.xz, position.y );\n#endif')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed = cuP( transformed );\n#endif'); }; m.customProgramCacheKey = () => key; return m; };
  evkalipt.mat = (cut) => razno(obeStrani(API.ouCutMat(new THREE.MeshLambertMaterial({ map: listTex(), vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide }), cut)), 'cuList');
  evkalipt.sence = (root, mat) => { const d = razno(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: listTex(), alphaTest: 0.4 }), 'cuSenca'); root.traverse(m => { if (m.material !== mat) return; const g = m.geometry; m.customDepthMaterial = d;
    g.setDrawRange(0, SENCA); m.onBeforeRender = () => g.setDrawRange(0, Infinity); m.onAfterRender = () => g.setDrawRange(0, SENCA); }); };   // (the shadow from the trunk and a third of the leaves: half the vertices of the woods)
  evkalipt.ton = (a, b, c) => { const q = b * b, v = 0.84 + 0.32 * (a - Math.floor(a)); return [v * lerp(1.06, 0.88, q), v * lerp(1.03, 0.99, q), v * lerp(0.9, 1.14, q) * (0.95 + 0.1 * c)]; };   // (from a greyish olive to the blue-grey of the young ones)
  World.ext.cuscoEvkalipt = evkalipt;   // (the tree rows: world-cusco-realizem.js)
  function nasadi(ctx, NAS) {   // 12–20 m (assumed: no source gives the height at Cusco), the crown a good third of it
    const { out, root } = ctx, H = API.rpHash, mat = API.ownRnd(() => evkalipt.mat(out.dyn.ouCut)), tk = API.ownRnd(() => new API.IChunks(evkalipt(), mat, 96));
    for (let k = 0; k < MESTA.length; k += 2) { const x = MESTA[k], z = MESTA[k + 1], a = H(Math.round(x * 3), Math.round(z * 3)), b = H(Math.round(z * 5) + 17, Math.round(x * 5) - 9), c = H(Math.round(x * 7) - 31, Math.round(z * 2) + 5), h = 12 + 8 * a;
      tk.add(x, vrGround(x, z) - 0.2 + Math.max(...NAS.map(q => q.vse(x, z))), z, c * 70, h * (0.36 + 0.1 * b), h, evkalipt.ton(a * 7.3, b, c)); }
    RASTE.length = 0; for (const L of tk.map.values()) for (let k = 0; k < L.length; k += 9) RASTE.push(L[k], L[k + 2]);
    API.ownRnd(() => { tk.addTo(root, true); evkalipt.sence(root, mat); });
  }

  /* ---- what the plateau is made of: single outcrops and blocks of grey limestone (INGEMMET on the Yuncaypata limestones of Saqsaywaman: "a manera
     de bloques o afloramientos aislados"), scrub and low queuña trees among them (the park's master plan: "roquedal con matorral", "bosques bajos
     de queuña y chachacomo") and tussocks of ichu. Their places are assumed; all of it past the barrier line, nothing solid ---- */
  const kope = (T) => { const H = API.rpHash, L = [];   // [metres, side, metres past the barrier line, size 0–1]
    for (let s = 40, k = 0; s < (T.N - 1) * T.ds - 20; s += 24 + 22 * H(k, 71), k++) L.push([s, H(k, 72) < 0.5 ? 1 : -1, 5.5 + 11 * H(k, 73), H(k, 74)]);
    return L; };
  // one outcrop of bedded limestone: two beds, the upper one set back, its outline cut by the joints, the foot on the ground at every corner and
  // stained by it (zem: the ground's colour there; nag: how the beds are tilted). Sides take the lower half of the rock's picture, the beds level, tops the
  // upper one; the faces are rounded a little by the light. g: the leaves' and rock's mesh (no shadow); gs: its plain core, which casts it. Returns the foot
  // (ena: one bed only, for the single boulders on the low tier). On a steep bank the beds lean with it (sl; p[3]: by how much), or the block would stand
  // below it like a pillar
  function klada(g, gs, x, z, L, W, h, a, k0, nag, zem, ena) {
    const H = API.rpHash, n = NIZKA ? 6 : 8, c = Math.cos(a), s = Math.sin(a), t0 = 0.61 + 0.12 * H(k0, 6), R0 = [], noter = [x, vrGround(x, z) - 3, z], oglat = (w) => Math.sign(w) * Math.abs(w) ** 0.7;
    for (let k = 0; k < n; k++) { const t = (k + 0.5 + 0.7 * (H(k0 + k, 7) - 0.5)) * 6.2832 / n, q = 0.74 + 0.42 * H(k0 + k, 8); R0.push([oglat(Math.cos(t)) * L * q, oglat(Math.sin(t)) * W * q]); }
    const y0 = vrGround(x, z), mu = (H(k0, 11) - 0.5) * 0.4 * L, mv = (H(k0, 12) - 0.5) * 0.4 * W, b1 = 0.34 + 0.3 * H(k0, 15), gx = (vrGround(x + 1, z) - vrGround(x - 1, z)) / 2, gz = (vrGround(x, z + 1) - vrGround(x, z - 1)) / 2, gg = Math.hypot(gx, gz) || 1e-6, sl = 0.9 * sstep(0.4, 1.1, gg), sk = Math.hypot(1, sl * gg), hh = h * (1 + 0.6 * (sk - 1));   // (the upper bed lies off centre: a ledge on one side, a sheer face on the other)
    const obroc = (r, q, y, m) => R0.map(([u0, v0], k) => { const w = q * (1 + 0.24 * (H(k0 + k, 40 + r) - 0.5)), u = u0 * w + mu * m, v = v0 * w + mv * m, dx = c * u - s * v, dz = s * u + c * v, w1 = (dx * gx + dz * gz) / gg * (1 - 1 / sk) / gg, X = x + dx - gx * w1, Z = z + dz - gz * w1, t = vrGround(X, Z), d = sl * (t - y0); return [X, r ? y0 + hh * (y + 0.18 * (H(k0 + k, 60 + m) - 0.5)) + u * nag * (1 - sl) + d : t - 0.12, Z, d]; });
    const V = ena ? [obroc(0, 1.05, 0, 0), obroc(3, 0.76, 1, 0)] : [obroc(0, 1.05, 0, 0), obroc(1, 0.97, b1, 0), obroc(2, 0.8, b1 + 0.06, 1), obroc(3, 0.7, 1, 1)], vr = V.length - 1, ton = ena ? [0.8, 1.04] : [0.8, 1, 0.84, 1.04], pz = ena ? [0.68, 0] : [0.68, 0.1, 0.05, 0], O = [0, 1, 2, 3].map(j => V[vr].reduce((m, p) => m + p[j], 0) / n);
    const [K0, K1] = KAMEN, um = (K0 + K1) / 2, uk = (K1 - K0) / 3.5, vb = 0.1 + 0.08 * H(k0, 13), ku = Math.min(uk, (K1 - K0) / (2.2 * L)), kv = Math.min(0.25, 0.24 / (1.1 * W)), S = [x, y0 - 0.2 * h, z], G = [0, 1, 0];
    const nor = (p, m) => { const d = [(p[0] - S[0]) / L, (p[1] - p[3] - S[1]) / h * 0.7, (p[2] - S[2]) / L], l = Math.hypot(...d) || 1; return d.map((v, j) => v / l * (1 - m) + (j === 1 ? m : 0)); };   // (the round shape's own direction; m: how level the face is; a sheer face is turned up a little: limestone in the shade is lit by the sky, not black)
    const bar = (r, k) => { const q = t0 * ton[r] * (0.88 + 0.24 * H(k0 + k * 3 + r, 9)); return [q, q * 0.985, q * 0.94].map((w, j) => lerp(w, zem[j] * 0.95, pz[r])); };
    const plan = (p) => [clamp(um + ((p[0] - x) * c + (p[2] - z) * s) * ku, K0, K1), clamp(0.75 + ((p[2] - z) * c - (p[0] - x) * s) * kv, 0.51, 0.99)];
    const ploskev = (A, Q, C, D, r, k, e, m) => { const w = [Q[0] - A[0], Q[1] - A[1], Q[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], f = [w[1] * v[2] - w[2] * v[1], w[2] * v[0] - w[0] * v[2], w[0] * v[1] - w[1] * v[0]], l = (Math.hypot(...f) || 1) * ((f[0] * (A[0] - S[0]) + f[1] * (A[1] - S[1]) + f[2] * (A[2] - S[2])) < 0 ? -1 : 1);
      const N = [A, Q, C, D].map(p => { const o = nor(p, m), q = [0, 1, 2].map(j => o[j] * 0.45 + f[j] / l * 0.55 + (j === 1 && !m ? 0.34 : 0)), i = Math.hypot(...q) || 1; return q.map(t => t / i); });
      const us = Math.min(K1 - K0, Math.hypot(w[0], w[2]) * uk), u0 = K0 + H(k0 + k * 5 + r, 14) * (K1 - K0 - us), vy = (p) => clamp(vb + (p[1] - p[3] - y0) / 4, 0.01, 0.49);
      g.quadON(A, Q, C, D, N[0], N[1], N[2], N[3], noter, bar(r, k), bar(r, e), bar(r + 1, e), bar(r + 1, k), m ? [A, Q, C, D].map(plan) : [[u0, vy(A)], [u0 + us, vy(Q)], [u0 + us, vy(C)], [u0, vy(D)]]); };
    for (let r = 0; r < vr; r++) for (let k = 0; k < n; k++) { const e = (k + 1) % n; ploskev(V[r][k], V[r][e], V[r + 1][e], V[r + 1][k], r, k, e, r === 1 ? 0.8 : 0); }
    for (let k = 0; k < n; k++) { const e = (k + 1) % n, A = V[vr][k], Q = V[vr][e]; g.triON(O, A, Q, G, nor(A, 0.6), nor(Q, 0.6), noter, bar(vr, 9), bar(vr, k), bar(vr, e), plan(O), plan(A), plan(Q)); }
    const dno = Math.min(...V[0].map(p => p[1])), T5 = (NIZKA ? [0, 1, 2, 4, 5] : [0, 2, 3, 5, 6]).map(k => [vr - 1, vr].map(r => { const p = V[r][k]; return [lerp(O[0], p[0], 0.78), r < vr ? dno : p[1] - 0.2 * h, lerp(O[2], p[2], 0.78)]; })), sr = [0.27, 0.265, 0.245];
    for (let k = 0; k < 5; k++) { const e = (k + 1) % 5; gs.quadO(T5[k][0], T5[e][0], T5[e][1], T5[k][1], sr, noter); if (k > 0 && k < 4) gs.triO(T5[0][1], T5[k][1], T5[k + 1][1], sr, noter); }
    return V[0];
  }
  // the ruins' foundations near the road: the model's are one plain face (the phone's budget, js/world-cusco.js FOUND), from the car bands of concrete.
  // Over them single fitted stones, 0.7-1.5 m long, two beds to a side and one stone across the top, each a little higher or lower, further out or in;
  // the height is the model's (tools/znamenitost/cusco.py: 0.8 m + (the way's number mod 7) x 0.1 m, 0.9 m thick). Seen only: nothing solid
  function temelji(ch, st) {
    const H = API.rpHash, [K0, K1] = KAMEN, uk = (K1 - K0) / 3.5, hw = 0.45; st.temelji = 0;
    for (const [id, L] of FOUND) { if (id === 480267375) continue; const vis = 0.8 + (id % 7) * 0.1;   // (the round one has its stones in the model)
      for (let q = 0; q + 3 < L.length; q += 2) { const ax = L[q], az = L[q + 1], l = Math.hypot(L[q + 2] - ax, L[q + 3] - az); if (l < 0.4) continue; const ux = (L[q + 2] - ax) / l, uz = (L[q + 3] - az) / l, ya = vrGround(ax, az) + vis, yb = vrGround(L[q + 2], L[q + 3]) + vis;
        for (let t = -0.42, k = 0; t < l + 0.1; k++) { const a = (id % 1000) * 7 + q * 41 + k; let d = 0.7 + 0.8 * H(a, 3); if (l + 0.42 - t - d < 0.6) d = l + 0.42 - t; const t0 = t, t1 = t + d, tm = t + d / 2, cx = ax + ux * tm, cz = az + uz * tm, n = API.vrNear(cx, cz); t = t1; if (n.i >= 0 ? n.dd < 1.2 : daljava(cx, cz) > 140) continue;
          const g = ch.get(cx, cz), y = (e) => lerp(ya, yb, clamp(e / l, 0, 1)) + 0.05 + 0.05 * H(a, 4), P = (e, v, h) => [ax + ux * e - uz * v, h, az + uz * e + ux * v], N0 = [cx, Math.min(ya, yb) - 1, cz], z0 = t0 + 0.005, z1 = t1 - 0.005 - 0.02 * H(a, 5), w = hw + 0.05 + 0.07 * H(a, 6), s = 0.6 + 0.14 * H(a, 7), us = Math.min(K1 - K0, d * uk), u0 = K0 + H(a, 8) * (K1 - K0 - us), v0 = 0.51 + 0.23 * H(a, 9), vs = (t) => Math.min(0.99, 0.51 + 0.04 * H(a, 9) + t / 4), c = (r) => [s * r, s * r * 0.985, s * r * 0.93], yy = [y(z0), y(z1)];
          for (const sd of [1, -1]) { const S = P(0, sd, 0), N = [(S[0] - ax) * 0.93, 0.36, (S[2] - az) * 0.93], f = [vrGround(...P(z0, sd * w, 0).filter((_, j) => j !== 1)) - 0.25, vrGround(...P(z1, sd * w, 0).filter((_, j) => j !== 1)) - 0.25], B = NIZKA ? [0, 1] : [0, 0.5 + 0.14 * H(a, 10), 1];
            for (let r = 0; r + 1 < B.length; r++) { const o = w - r * 0.04 * H(a, 11 + sd), h0 = (j) => lerp(f[j], yy[j], B[r]) + (r ? 0.025 : 0), h1 = (j) => lerp(f[j], yy[j], B[r + 1]), sh = r * 0.08 * (H(a, 15) - 0.5), v = [vs(h0(0) - f[0]), vs(h1(0) - f[0])];
              g.quadON(P(z0 + sh, sd * o, h0(0)), P(z1 + sh, sd * o, h0(1)), P(z1 + sh, sd * (o - 0.03), h1(1)), P(z0 + sh, sd * (o - 0.03), h1(0)), N, N, N, N, N0, c(r ? 0.92 : 0.7), c(r ? 0.92 : 0.7), c(1), c(1), [[u0, v[0]], [u0 + us, v[0]], [u0 + us, v[1]], [u0, v[1]]]); } }
          const U = [0, 1, 0]; g.quadON(P(z0, -w, yy[0]), P(z1, -w, yy[1]), P(z1, w, yy[1]), P(z0, w, yy[0]), U, U, U, U, N0, c(1.02), c(0.96), c(1.04), c(0.98), [[u0, v0], [u0 + us, v0], [u0 + us, v0 + 0.24], [u0, v0 + 0.24]]);
          for (const [e, m] of [[z0, -1], [z1, 1]]) if (e < 0 || e > l) { const N = [ux * m, 0.3, uz * m], j = m > 0 ? 1 : 0; g.quadON(P(e, -w, yy[j] - vis - 0.4), P(e, w, yy[j] - vis - 0.4), P(e, w, yy[j]), P(e, -w, yy[j]), N, N, N, N, N0, c(0.7), c(0.7), c(1), c(1), [[u0, vs(0)], [u0 + 0.12, vs(0)], [u0 + 0.12, vs(vis + 0.4)], [u0, vs(vis + 0.4)]]); }
          st.temelji++; } } }
  }
  function roquedal(ctx, { ch, karta, rozeta, jedro, barva, usta, GRMI, B, st }) {
    const T = API.T, CO = World.cuscoObcestje, RE = World.cuscoRealizem, R = rng(5507), kart = NIZKA ? 3 : 5; st.kope = st.matoral = st.quenua = st.ichu = 0;
    const prosto = (x, z, m) => { const n = API.vrNear(x, z), lc = API.vrLC(x, z); return !(n.i >= 0 && n.dd < m) && lc !== 3 && lc !== 5 && !ctx.excluded(x, z) && !usta([x, z]) && !(RE && RE.naTerasi && RE.naTerasi(x, z, m)) && !(API.vrStubAt && API.vrStubAt(x, z, m)); };
    const drevo = (x, z, m) => { for (let k = 0; k < RASTE.length; k += 2) if ((RASTE[k] - x) ** 2 + (RASTE[k + 1] - z) ** 2 < m * m) return true; return false; };
    for (const [s, sd, o, v] of kope(T)) {
      const i = Math.floor(s / T.ds), bar = sd > 0 ? T.br[i] : T.bl[i], X = T.px[i] + T.nx[i] * sd * (bar + o), Z = T.pz[i] + T.nz[i] * sd * (bar + o); if (!prosto(X, Z, 4)) continue;
      const gx = vrGround(X + 2, Z) - vrGround(X - 2, Z), gz = vrGround(X, Z + 2) - vrGround(X, Z - 2), a = Math.hypot(gx, gz) > 0.3 ? Math.atan2(gx, -gz) : R() * 3.14, c = Math.cos(a), d = Math.sin(a), at = (u, w) => [X + c * u - d * w, Z + d * u + c * w];   // (the beds come out along the slope)
      // a ledge along the strike, broken by its joints, and a few loose stones beside it; grass stands close round the foot
      const nag = 0.34 * (R() - 0.5), n = 3 + Math.round(v * 4), m = Math.ceil(n * 0.65), V = []; let u = 0;
      for (let k = 0; k < m; k++) { const q = R(), L = (0.75 + 0.75 * v) * (0.42 + 0.85 * q); V.push([u + L, (R() - 0.5) * 1.5, L, 0.55 + 0.35 * q + 0.25 * R(), (R() - 0.5) * 0.7]); u += 2 * L * (0.84 + (R() < 0.3 ? 0.7 : 0.12) * R()); }
      for (const p of V) p[0] -= u / 2;
      for (let k = m; k < n; k++) V.push([(R() - 0.5) * (u + 3), (k % 2 ? 1 : -1) * (1.4 + 2.2 * R()), 0.3 + 0.35 * R(), 0.3 + 0.25 * R(), R() * 3]);
      for (const [p, w, L, q, zas] of V) { const [x, z] = at(p, w), W = L * (0.5 + 0.42 * R()); if (!prosto(x, z, 1.6 + L) || drevo(x, z, L + 0.4)) continue;
        const zem = ctx.gColAt(x, z).slice(0, 3); B.soil(ctx.scen, vrGround, x, z, L * 1.25, zem.map((e, j) => e * [0.84, 0.8, 0.76][j]), R, 0.05);
        const F = klada(ch.get(x, z), ctx.scen.get(x, z), x, z, L, W, (0.5 + 0.7 * v) * q, a + zas, Math.round(x * 5) + Math.round(z * 3), nag, zem); if (CO) CO.skale.push([x, z, L * 0.62]); st.kope++;
        if (!NIZKA) for (let k = 0; k < F.length; k++) { const e = F[(k + 1) % F.length], t = R(), f = 1.04 + 0.1 * R(), gx = x + (lerp(F[k][0], e[0], t) - x) * f, gz = z + (lerp(F[k][2], e[2], t) - z) * f, hh = 0.2 + 0.26 * R(); if (R() < 0.16) rozeta(gx, gz, 0.35 + 0.3 * R(), R, kart); else karta(gx, vrGround(gx, gz), gz, i, hh * 2, hh, barva(gx, gz, 0.6)); } }
      for (let k = 0, n = NIZKA ? 4 : 7; k < n; k++) { const [x, z] = at((R() - 0.5) * 15, (R() - 0.5) * 10), r = 0.5 + R() * R() * 0.65, q = 0.85 + R() * 0.3, y = vrGround(x, z), visok = k === 0 && v > 0.45; if (!prosto(x, z, 2 + r) || drevo(x, z, 1.5)) continue;
        const g = ch.get(x, z), gg = ctx.scen.get(x, z);
        if (visok) {   // a queuña: crooked red-brown stems from one foot, on them flat dense clumps of small dark leaves, lit as one crown
          const h = 2.3 + R(), t0 = R() * 6.2832, lub = [0.34, 0.25, 0.19], m = NIZKA ? 3 : 7, ro = NIZKA ? 1.02 : 0.72, E = [x + 0.28 * Math.cos(t0), y + 0.42 * h, z + 0.28 * Math.sin(t0)], os = [y + 0.78 * h, 1.5, 0.45 * h];
          const prem = { triON: (A, Q, C, na, nb, nc, o, ...p) => g.triON(...[A, Q, C].map(e => [e[0] + x, e[1], e[2] + z]), na, nb, nc, [o[0] + x, o[1], o[2] + z], ...p) };   // (kepa lights a crown round the axis 0, 0)
          for (let e = 0; e < m; e++) { const b = t0 + 2.4 * e, d = e ? 0.5 + 0.65 * Math.sqrt(e / m) : 0.15, P = [x + Math.cos(b) * d, y + h * (1 - 0.44 * e / m + 0.1 * (R() - 0.5)), z + Math.sin(b) * d], rr = ro * (0.85 + 0.3 * R());
            if (NIZKA || e < 5) API.ouRod(gg, NIZKA || e > 3 ? [x, y - 0.2, z] : E, P, NIZKA ? 0.1 : 0.055, lub, 4); if (NIZKA || e < 3) jedro(P[0], P[1] - 0.05, P[2], rr * 0.62, rr * 0.34, [0.17, 0.19, 0.125]);
            kepa(prem, P[0] - x, P[1], P[2] - z, rr, 0.55, [0.29 * q, 0.33 * q, 0.225 * q], R, NIZKA ? 6 : 7, true, os); }
          if (!NIZKA) API.ouRod(gg, [x, y - 0.2, z], E, 0.1, lub, 5); GRMI.push([x, z, 0.9]); st.quenua++; continue; }
        const suh = R() < 0.22, sv = R(), b = (e) => (suh ? [0.5, 0.475, 0.395] : [lerp(0.415, 0.55, sv), lerp(0.455, 0.575, sv), lerp(0.335, 0.465, sv)]).map(w => w * q * e);   // (dry twigs; from dark green to the grey-green of the park's Baccharis)
        jedro(x, y + r * 0.38, z, r * 0.6, r * 0.34, b(NIZKA ? 0.62 : 0.5)); if (NIZKA) grm(g, x, y, z, r, 0.95, b(1), R, 5);
        else { const t = R() * 6.2832; grm(g, x, y, z, r, 0.95, b(1), R, 14); for (const e of R() < 0.5 ? [1] : [1, -1]) { const f = 0.5 + 0.22 * R(), X1 = x + Math.cos(t) * e * r * 0.95, Z1 = z + Math.sin(t) * e * r * 0.95; grm(g, X1, vrGround(X1, Z1), Z1, r * f, 0.95, b(0.9 + 0.2 * R()), R, 7); } }
        GRMI.push([x, z, r]); st.matoral++; }
    }
    // the ichu: stiff golden tussocks in loose stands, a little away from the road
    for (let s = 12; s < (T.N - 1) * T.ds; s += 10 + R() * 8) for (const sd of [1, -1]) { if (R() < 0.2) continue; const i = Math.floor(s / T.ds), o = (sd > 0 ? T.br[i] : T.bl[i]) + 2.5 + R() * 15, X = T.px[i] + T.nx[i] * sd * o, Z = T.pz[i] + T.nz[i] * sd * o;
      const ra = 2.5 + R() * 5.5, ta = R() * 6.2832, raz = 0.4 + R() * 0.5, c1 = Math.cos(ta), s1 = Math.sin(ta);   // (each stand an uneven oval)
      for (let k = 0, n = 12 + R() * 12; k < n; k++) { const q = Math.sqrt(R()) * ra, t = R() * 6.2832, e1 = Math.cos(t) * q, e2 = Math.sin(t) * q * raz, x = X + c1 * e1 - s1 * e2, z = Z + s1 * e1 + c1 * e2; if (!prosto(x, z, 1.2) || API.vrLC(x, z) === 1 || API.vrSlope(x, z) > 1) continue;
        const h = 0.5 + R() * R() * 0.5; rozeta(x, z, h, R, kart); GRMI.push([x, z, h * 0.62]); st.ichu++; } }
  }

  /* ---- the roadside, drawn by the track itself and not by the shared straw cones and agaves: grass as leaning cards with drawn blades, bare
     trodden earth on the verge, leaf and bark litter under the eucalyptus, low cushion shrubs (the park's Baccharis). Its own random
     numbers; nothing here is solid ---- */
  function rob(ctx, kos) {
    const GRMI = [], T = API.T, B = API.chaseBt, R = rng(11402), ch = new API.Chunks(128, true), U = [0, 1, 0], st = { trava: 0, grm: 0, zemlja: 0, listje: 0 }; ctx.out.rob = st;
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    // the ground's height, on the verge too
    const tla = (x, z) => { const n = API.vrNear(x, z), h = vrGround(x, z); return n.i >= 0 && n.dd < 0 ? Math.max(h, ctx.vergeY(n.i, n.lat > 0 ? 1 : -1, Math.abs(n.lat))) : h; };
    // one tuft: a card across the way the camera looks, leaned away from it; lit as the ground it stands on
    const karta = (x, y, z, i, w, h, col, ichu) => {
      const a = (R() - 0.5) * 1.2, c = Math.cos(a), s = Math.sin(a), dx = T.tx[i] * c - T.tz[i] * s, dz = T.tx[i] * s + T.tz[i] * c, n = 0.3 + R() * 0.25, e = w / 2, u = Math.floor(R() * 4) / 8 + 0.003, q = h * Math.cos(n), l = h * Math.sin(n);
      const A = [x + dz * e, y - 0.03, z - dx * e], E = [x - dz * e, y - 0.03, z + dx * e], f = [col[0] * 0.66, col[1] * 0.68, col[2] * 0.62];
      const vz = (p) => [p[0] + dx * l, y + q, p[2] + dz * l], V = u < 0.25 ? [vz(E), vz(A), [x, y - 0.03, z]] : [A, E, vz([x, y, z])], k = u < 0.25 ? [col, col, f] : [f, f, col], v = (u < 0.25 ? 0.995 : 0.7575) - (ichu ? 0.5 : 0), t = (u < 0.25 ? 0.7575 : 0.995) - (ichu ? 0.5 : 0);
      ch.get(x, z).triON(V[0], V[1], V[2], U, U, U, [x + dx * 4, y - 3, z + dz * 4], k[0], k[1], k[2], [u, v], [u + 0.119, v], [u + 0.0595, t]); st.trava++; };
    // one tussock of ichu: fans of stiff blades from one foot, each leaning out its own way, straw above and green at the foot
    const rozeta = (x, z, h, R, n) => ichu(ctx, ch.get(x, z), x, vrGround(x, z) - 0.04, z, h, R, n);
    const jedro = (x, y, z, r, h, col) => { const g = ctx.scen.get(x, z), P = [0, 1, 2, 3, 4].map(k => [x + Math.cos(k * 1.2566) * r, y, z + Math.sin(k * 1.2566) * r]), N = [x, y, z]; for (let k = 0; k < 5; k++) { const e = P[(k + 1) % 5]; g.triO([x, y + h, z], P[k], e, col, N); g.triO([x, y - h, z], P[k], e, col, N); } };   // (the dense inside of a shrub; it casts the shrub's shadow)
    const svoj = (n) => { const r = rng(Math.floor(R() * 4294967296)); for (let k = 1; k < n; k++) R(); return r; };   // (a plant's own random numbers; the roadside's go on by n, so that the rest stays where it was)
    const barva = (x, z, suho) => { const g = ctx.gColAt(x, z), q = API.rpHash(Math.floor(x / 7), Math.floor(z / 7)), k = 1.2 + R() * 0.36; return mix([g[0] * k, g[1] * k, g[2] * k], [0.68, 0.62, 0.4], suho * (0.35 + 0.65 * q) * R()); };
    // the meadow closes over the edge of the verge: a soft ribbon over the builder's ditch, from the verge straight to the ground behind
    // (cut only on this track's own ways, walls and hedges: ctx.excluded also holds the gates and the crowds, where the ditch runs on)
    const poti = [], CO = World.cuscoObcestje, RE = World.cuscoRealizem;
    for (const f of [keepOut, CO && CO.keepOut, RE && RE.keepOut]) if (f) f((x, z, q) => { const n = API.vrNear(x, z); if (n.i >= 0 && n.dd < q + 3) poti.push([x, z, q * q]); });
    const usta = (p) => poti.some(e => (p[0] - e[0]) ** 2 + (p[1] - e[1]) ** 2 < e[2]) || (API.vrStubAt && API.vrStubAt(p[0], p[1], 0.8));
    const prerez = (s, sd) => {   // null: a mouth, a wall or the other arm of a hairpin is in the way
      if (s > (T.N - 1) * T.ds) return null;
      const i = Math.min(T.N - 1, Math.floor(s / T.ds)), bar = sd > 0 ? T.br[i] : T.bl[i], pt = (o) => [T.px[i] + T.nx[i] * sd * o, T.pz[i] + T.nz[i] * sd * o], a = pt(bar - 1.5), m = pt(bar - 0.7), c = pt(bar + 2.6), n = API.vrNear(c[0], c[1]);
      return usta(a) || usta(m) || usta(c) || (n.i >= 0 && n.dd < 1.4) ? null : { i, bar, a, m, e2: pt(bar + 1.2), c };
    };
    if (kos) for (const sd of [1, -1]) for (let s = 0, Z = null, P = prerez(0, sd), D; s <= (T.N - 1) * T.ds; s += 4, P = D) {
      D = prerez(s + 4, sd); if (!P) { Z = null; continue; }
      const { i, bar, a, m, e2, c } = P, moc = Z && D ? 1 : 0;   // (each run of it fades out at its two ends)
      const ya = ctx.vergeY(i, sd, bar - 1.5) + 0.02, ym = ctx.vergeY(i, sd, bar - 0.7) + 0.03, yc = vrGround(c[0], c[1]) + 0.04, q = 0.9 + 0.14 * API.rpHash(i >> 2, sd), k = mix(ctx.gColAt(c[0], c[1]).map(v => v * q), [0.55, 0.52, 0.36], 0.25), V = [[a[0], ya, a[1]], [m[0], ym, m[1]], [e2[0], Math.max(lerp(ym, yc, 0.58) - 0.05, vrGround(e2[0], e2[1]) + 0.03), e2[1]], [c[0], yc, c[1]]], C = [0, moc, moc, 0].map(e => [k[0], k[1], k[2], e]), uv = V.map(p => [p[0] / 3, p[2] / 3]);
      if (Z) { const g = kos(a[0], a[1]); for (let e = 0; e < 3; e++) { g.triUp(Z[0][e], Z[0][e + 1], V[e + 1], [Z[1][e], Z[1][e + 1], C[e + 1]], [Z[2][e], Z[2][e + 1], uv[e + 1]]); g.triUp(Z[0][e], V[e + 1], V[e], [Z[1][e], C[e + 1], C[e]], [Z[2][e], uv[e + 1], uv[e]]); } }
      Z = [V, C, uv];
    }
    for (let s = 0; s < (T.N - 1) * T.ds; s += 1) for (const sd of [1, -1]) {
      const i = Math.floor(s / T.ds), bar = sd > 0 ? T.br[i] : T.bl[i], w = T.wAt ? T.wAt(i) : T.w;
      const at = (o) => { const j = (R() - 0.5) * 1.4; return [T.px[i] + T.nx[i] * sd * o + T.tx[i] * j, T.pz[i] + T.nz[i] * sd * o + T.tz[i] * j]; };
      // the verge, flat to drive on: patches of bare earth, thickest beside the shoulder, and short grass
      const pas = bar - w - 1.4;
      if (pas > 0.8) {
        if (R() < 0.42) { const o = w + 1.5 + R() * R() * pas, [x, z] = at(o); if (!(API.vrStubAt && API.vrStubAt(x, z, 1.6))) { const k = 0.9 + R() * 0.2; B.soil(ctx.scen, tla, x, z, 0.7 + R() * 1.1, [0.5 * k, 0.44 * k, 0.34 * k], R, 0.04); st.zemlja++; } }
        for (let k = 0; k < 3; k++) { const q = Math.sqrt(R()), o = w + 1.5 + q * pas, [x, z] = at(o); if (R() * 10 > pas + 1.5 || (API.vrStubAt && API.vrStubAt(x, z, 0.6))) continue;
          const h = 0.12 + R() * 0.1 + 0.1 * q; karta(x, tla(x, z), z, i, h * (2.6 + R() * 1.4), h, barva(x, z, 0.4)); } }
      // broad patches of darker, drier and stony ground and single tussocks: what shows from the car at ten pixels a metre
      if (R() < 0.15) { const [x, z] = at(bar + 2.5 + R() * 22), n = API.vrNear(x, z), lc = API.vrLC(x, z); if (!(n.i >= 0 && n.dd < 1.5) && lc !== 3 && lc !== 5 && !ctx.excluded(x, z)) B.soil(ctx.scen, vrGround, x, z, 1.4 + R() * 2.6, [[0.36, 0.42, 0.22], [0.55, 0.56, 0.34], [0.66, 0.62, 0.41], [0.5, 0.45, 0.34]][Math.floor(R() * 4)], R, 0.05); }
      if (R() < 0.12) { const [x, z] = at(bar + 2 + R() * 18), n = API.vrNear(x, z); if (!(n.i >= 0 && n.dd < 0.8) && !ctx.excluded(x, z) && API.vrLC(x, z) !== 1 && API.vrSlope(x, z) < 0.9) { const h = 0.45 + R() * 0.3; rozeta(x, z, h, svoj(26), NIZKA ? 3 : 5); } }
      // the banks: runnels washed into the earth, down the steepest way
      if (kos && R() < 0.3) { let [x, z] = at(bar + 2.6 + R() * 15); if (API.vrSlope(x, z) > 0.5 && !ctx.excluded(x, z)) {
        const g = kos(x, z), sir = 0.35 + R() * 0.5, tn = mix(ctx.gColAt(x, z), R() < 0.6 ? [0.4, 0.33, 0.23] : [0.56, 0.5, 0.38], 0.6), moc = 0.4 + R() * 0.3; let Z = null;
        for (let k = 0; k < 5; k++) { const hx = vrGround(x + 0.6, z) - vrGround(x - 0.6, z), hz = vrGround(x, z + 0.6) - vrGround(x, z - 0.6), l = Math.hypot(hx, hz) || 1, dx = -hx / l, dz = -hz / l, n = API.vrNear(x, z); if ((n.i >= 0 && n.dd < 1.2) || (k && l < 0.35)) break;
          const V = [-1, 0, 1].map(q => { const w = sir * (0.35 + 0.28 * k) * (0.7 + 0.6 * API.rpHash(Math.round(x * 5) + q, Math.round(z * 5))) * q, a = x - dz * w, b = z + dx * w; return [a, vrGround(a, b) + 0.05, b]; }), e = [0, moc * 0.7, moc, moc * 0.6, 0][k], C = [0, e, 0].map(q => [tn[0], tn[1], tn[2], q]), uv = V.map(p => [p[0] / 3, p[2] / 3]);
          if (Z) for (let q = 0; q < 2; q++) { g.triUp(Z[0][q], Z[0][q + 1], V[q + 1], [Z[1][q], Z[1][q + 1], C[q + 1]], [Z[2][q], Z[2][q + 1], uv[q + 1]]); g.triUp(Z[0][q], V[q + 1], V[q], [Z[1][q], C[q + 1], C[q]], [Z[2][q], uv[q + 1], uv[q]]); }
          Z = [V, C, uv]; x += dx * 1.7 + (R() - 0.5) * 0.5; z += dz * 1.7 + (R() - 0.5) * 0.5; } } }
      // the ditch along the barrier line and its far edge: the tallest grass stands there, where nobody mows or treads
      for (let k = 0; k < 3; k++) { const o = bar + 0.25 + R() * 1.9, [x, z] = at(o), n = API.vrNear(x, z); if ((n.i >= 0 && n.dd < 0.2) || ctx.excluded(x, z) || (API.vrStubAt && API.vrStubAt(x, z, 0.6))) continue;
        const h = 0.32 + R() * 0.24; karta(x, Math.max(vrGround(x, z), ctx.vergeY(i, sd, o)), z, i, h * (1.6 + R() * 0.9), h, barva(x, z, 0.75)); }
      // past it: tufts, thinner up to 34 m away, among them low shrubs; under the trees litter
      for (let k = 0; k < 6; k++) { const o = bar + (k < 2 ? 1.6 + R() * 3 : k < 5 ? 2 + R() * 12 : 12 + R() * 22), [x, z] = at(o), n = API.vrNear(x, z); if (n.i >= 0 && n.dd < 0.35) continue;
        const lc = API.vrLC(x, z); if (lc === 3 || lc === 5 || ctx.excluded(x, z) || API.vrSlope(x, z) > 1.1) continue;
        const y = vrGround(x, z); if (lc === 1) { if (R() < 0.3) { const q = 0.9 + R() * 0.2; B.soil(ctx.scen, vrGround, x, z, 0.8 + R() * 1.2, [0.43 * q, 0.38 * q, 0.29 * q], R, 0.05); st.listje++; continue; } if (R() < 0.55) continue; }
        if (R() < (k < 2 ? 0.03 : 0.07)) { const r = 0.32 + R() * 0.3, q = 0.85 + R() * 0.3; if (!NIZKA) jedro(x, y + r * 0.38, z, r * 0.6, r * 0.34, [0.26, 0.28, 0.205]); grm(ch.get(x, z), x, y, z, r, 0.95, [0.525 * q, 0.56 * q, 0.43 * q], svoj(18), NIZKA ? 5 : 14); GRMI.push([x, z, r]); st.grm++; continue; }
        const h = 0.3 + R() * 0.26 + (k === 5 ? 0.16 : 0); karta(x, y, z, i, h * (1.6 + R() * 0.9), h, barva(x, z, 0.6)); }
    }
    roquedal(ctx, { ch, karta, rozeta, jedro, barva, usta, GRMI, B, st }); temelji(ch, st);
    // the builder's single boulders in the same limestone, in the same places (js/world-cusco-obcestje.js rockOff), the grass close round them
    st.balvani = 0;
    for (const [x, z, sz] of (CO && CO.balvani) || []) { const H = (m) => API.rpHash(Math.round(x * 7) + m, Math.round(z * 7)), zem = ctx.gColAt(x, z).slice(0, 3), i = Math.max(0, API.vrNear(x, z).i);
      const F = klada(ch.get(x, z), ctx.scen.get(x, z), x, z, sz * (0.85 + 0.25 * H(1)), sz * (0.62 + 0.28 * H(2)), sz * (0.5 + 0.3 * H(3)), H(4) * 6.2832, Math.round(x * 5) + Math.round(z * 3), 0.3 * (H(5) - 0.5), zem, NIZKA); CO.skale.push([x, z, sz * 0.65]); st.balvani++;
      if (!NIZKA) for (let k = 0; k < F.length; k++) { const e = F[(k + 1) % F.length], t = R(), hh = (0.16 + 0.2 * R()) * Math.min(1, 0.5 + sz * 0.5), f = 1.03 + 0.1 * R(), gx = x + (lerp(F[k][0], e[0], t) - x) * f, gz = z + (lerp(F[k][2], e[2], t) - z) * f; karta(gx, vrGround(gx, gz), gz, i, hh * 2, hh, barva(gx, gz, 0.6)); } }
    // short grass along the paths and along the edges of the side roads, where neither feet nor wheels tread it
    const obpot = (x, z, v) => { const n = API.vrNear(x, z); if (n.i < 0 || n.dd > (NIZKA ? 14 : 45) || n.d < T.w + 1.3 || (NIZKA && R() > 0.4)) return; const h = 0.13 + 0.2 * R() * R(); karta(x, v(x, z), z, n.i, h * (1.1 + 0.7 * R()), h, barva(x, z, 0.55)); st.obpot = (st.obpot || 0) + 1; };
    if (CO && CO.robovi) CO.robovi((x, z, tx, tz, hw) => { for (let j = NIZKA ? 1 : 4; j--;) for (const sd of [1, -1]) { const o = sd * (hw + 0.06 + 0.5 * R() * R()), a = (R() - 0.5) * 3; obpot(x + tx * a - tz * o, z + tz * a + tx * o, CO.vrh); } });
    for (const { R: U } of uvozi()) for (const [x, z, ox, oz, b] of U) for (let j = NIZKA ? 1 : 4; j--;) { const o = b - 0.35 + 1.1 * R(), a = (R() - 0.5) * 1.5; obpot(x + ox * o - oz * a, z + oz * o + ox * a, vrGround); }
    if (kos) stiki(ctx, kos, GRMI);
    const mat = evkalipt.listje(), grp = new THREE.Group();
    ch.addTo(grp, mat, false, true); for (const m of grp.children) { m.name = 'rob'; m.userData.rob = m.userData.lj = true; } ctx.root.add(grp);
  }

  /* ---- the ground from close up (P18; no vertices, no draw calls): the shared grit is 8 cm to a point and the same every 10 m, so from the chase
     camera the meadow was one flat colour with a dark speckle. Over the terrain's and the verge's own shaders comes a picture painted here after the
     photographs named in docs/zasluge/cusco.md: grazed turf with straw in it, tussocks of ichu with a dark foot, spots of tan earth, chips of
     limestone. It is kept as a ratio to its own mean, so on average the ground stays the colour the satellite gives it (js/world-realizem9.js);
     1 cm to a point, 10 m to a repeat, in two copies that change places in patches, so that no repeat is seen ---- */
  // n × m random values over the whole picture, soft between them and without a seam at its edges
  const polje = (S, n, m, R) => { const G = Float32Array.from({ length: n * m }, () => R()), os = (k) => Array.from({ length: S }, (_, i) => { const u = i / S * k, a = u | 0, f = u - a; return [a, (a + 1) % k, f * f * (3 - 2 * f)]; }), X = os(n), Y = os(m);
    return (i, j) => { const [a, b, f] = X[i], [p, q, g] = Y[j], P = p * n, Q = q * n, u = G[P + a] + (G[P + b] - G[P + a]) * f, v = G[Q + a] + (G[Q + b] - G[Q + a]) * f; return u + (v - u) * g; }; };
  function travaTex() {
    const S = NIZKA ? 512 : 1024, P = S / 10, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const x = cv.getContext('2d'), R = rng(8117), b = (c, q, a) => 'rgba(' + c.map((v) => clamp(v * q * 255, 0, 255) | 0).join(',') + ',' + a + ')';
    const vsi = (X, Y, r, f) => { for (const i of [-S, 0, S]) for (const j of [-S, 0, S]) if (X + i > -r && X + i < S + r && Y + j > -r && Y + j < S + r) f(X + i, Y + j); };   // (what reaches over an edge comes in again at the other one)
    const TEMNA = [0.31, 0.325, 0.215], TRAVA = [0.4, 0.42, 0.32], SVETLA = [0.48, 0.49, 0.365], SLAMA = [0.63, 0.585, 0.42], ZEMLJA = [0.46, 0.41, 0.275];
    // the sward: how high it stands (tufts of 60, 23 and 9 cm, blades combed one way or the other), its colour by the height (dark between the tufts, straw at the tips), earth where it is thin; lit from the left and below on the canvas, as the sun stands
    const D = x.createImageData(S, S), d = D.data, H = new Float32Array(S * S), F = [[16, 16, 0.2], [43, 43, 0.33], [110, 110, 0.34]].map(([n, m, q]) => [polje(S, n, m, R), q]), V1 = polje(S, 150, 400, R), V2 = polje(S, 400, 150, R), Vs = polje(S, 11, 11, R), Sl = polje(S, 7, 7, R), Z1 = polje(S, 9, 9, R), Z2 = polje(S, 31, 31, R), Zr = polje(S, 260, 260, R);
    for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k++) { const s = sstep(0.4, 0.6, Vs(i, j)); let h = 0.3 * lerp(V1(i, j), V2(i, j), s) - 0.1; for (const [f, q] of F) h += q * f(i, j); H[k] = h; }
    for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k++) { const h = H[k], lu = clamp(1 + 1.5 * (H[((j || S) - 1) * S + (i + 1) % S] - H[(j + 1) % S * S + (i || S) - 1]), 0.72, 1.24);
      const t1 = sstep(0.24, 0.46, h), t2 = sstep(0.44, 0.62, h), t3 = sstep(0.52, 0.78, h) * (0.25 + 0.75 * sstep(0.35, 0.7, Sl(i, j))), e = 0.85 * sstep(0.56, 0.66, 0.62 * Z1(i, j) + 0.38 * Z2(i, j) + 0.5 * (0.5 - h)), z = 0.84 + 0.32 * Zr(i, j);
      for (let c = 0; c < 3; c++) { let v = lerp(TEMNA[c], TRAVA[c], t1); v = lerp(v, SVETLA[c], t2); v = lerp(v, SLAMA[c], t3); d[k * 4 + c] = clamp(lerp(v * lu, ZEMLJA[c] * z * (0.5 + 0.5 * lu), e) * 255, 0, 255); } d[k * 4 + 3] = 255; }
    x.putImageData(D, 0, 0); x.lineCap = 'round';
    for (let k = 0; k < 110; k++) { const r = P * (0.01 + 0.045 * R() * R() * R()), n = 5 + (R() * 3 | 0), t = R() * 6.28, q = 0.86 + 0.28 * R(), O = Array.from({ length: n }, (_, e) => { const a = t + (e + 0.5 * R()) / n * 6.28, m = r * (0.75 + 0.4 * R()); return [Math.cos(a) * m, Math.sin(a) * m * 0.75]; });   // (chips of limestone, 2 to 10 cm, the shade beside them)
      vsi(R() * S, R() * S, r * 2, (X, Y) => { const lik = (dx, dy, s, c) => { x.fillStyle = c; x.beginPath(); O.forEach((p, e) => x[e ? 'lineTo' : 'moveTo'](X + dx + p[0] * s, Y + dy + p[1] * s)); x.closePath(); x.fill(); };
        lik(r * 0.35, -r * 0.3, 1.1, b(TEMNA, 0.7, 0.7)); lik(0, 0, 1, b([0.5, 0.49, 0.45], q, 1)); lik(-r * 0.12, r * 0.1, 0.72, b([0.63, 0.62, 0.57], q, 1)); }); }
    // a tussock of ichu from above: its shade (to the right and up on the canvas), dark blades first, the lit straw over them; they stand in groups
    const sop = (X0, Y0, h) => { const l0 = R() * 6.28, L = Array.from({ length: NIZKA ? 44 : 84 }, (_, k, n = NIZKA ? 44 : 84) => { const a = R() * 6.28, l = h * (0.45 + 0.6 * R()) * (1 + 0.3 * Math.cos(a - l0)), s = (R() - 0.5) * 0.9; return [Math.cos(a) * l, Math.sin(a) * l, s, k < n * 0.4 ? [0.33, 0.33, 0.21] : k < n * 0.75 ? [0.53, 0.5, 0.33] : SLAMA, 0.84 + 0.3 * R()]; });
      vsi(X0, Y0, h * 1.9, (X, Y) => { x.fillStyle = b(TEMNA, 0.66, 0.5); x.beginPath(); x.ellipse(X + h * 0.36, Y - h * 0.32, h * 0.95, h * 0.6, -0.75, 0, 7); x.fill();
        for (const [u, v, s, c, q] of L) { x.strokeStyle = b(c, q * (1 - 0.16 * (u - v) / h), 0.85); x.lineWidth = P * 0.012; x.beginPath(); x.moveTo(X + u * 0.1, Y + v * 0.1); x.quadraticCurveTo(X + u * 0.6 - v * s, Y + v * 0.6 + u * s, X + u, Y + v); x.stroke(); } }); };
    for (let k = 0; k < 13; k++) { const X0 = R() * S, Y0 = R() * S, n = 2 + R() * 5 | 0; for (let e = 0; e < n; e++) { const a = R() * 6.28, q = P * (0.2 + 0.8 * R()); sop(X0 + Math.cos(a) * q, Y0 + Math.sin(a) * q, P * (0.09 + 0.13 * R())); } }
    const E = x.getImageData(0, 0, S, S), o = E.data, m = [0, 0, 0]; for (let i = 0; i < o.length; i += 4) { m[0] += o[i]; m[1] += o[i + 1]; m[2] += o[i + 2]; }
    for (let i = 0; i < o.length; i += 4) { const v = m.map((q, c) => o[i + c] * 127.5 * S * S / q), l = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]; for (let c = 0; c < 3; c++) o[i + c] = clamp(lerp(l, v[c], 0.6), 0, 255); } x.putImageData(E, 0, 0);   // (0.5: the ground's own colour; its hue belongs to the ground, the picture only leans from it)
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = NIZKA ? 1 : 8; return t;
  }
  function lisaTex() {   // three soft noises that repeat without a seam, each with the mean 0.5 and the spread 0.16: r straw, g moist, b trodden earth
    const S = 128, d = new Uint8Array(S * S * 4).fill(255), R = rng(8118), V = new Float32Array(S * S);
    for (let c = 0; c < 3; c++) { const L = [6, 13, 29].map((n) => polje(S, n, n, R)); let m = 0, q = 0;
      for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k++) { const v = V[k] = L[0](i, j) + L[1](i, j) / 2 + L[2](i, j) / 4; m += v; q += v * v; }
      m /= S * S; q = Math.sqrt(q / S / S - m * m); for (let i = 0; i < S * S; i++) d[i * 4 + c] = clamp(127.5 + 40 * (V[i] - m) / q, 0, 255); }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  const TLA = (ter, niz, krpa) => `#include <color_fragment>
  {
    float cuK = ( 1.0 - smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) ) )${ter ? ' * ( 1.0 - step( 1.5, vSteep ) )' : ''};
    vec3 cuN = texture2D( uCuN, vCuP.xz * ${niz ? '0.029' : '0.0131'} ).rgb - 0.5, cuM = ${niz ? 'cuN.gbr' : 'texture2D( uCuN, vCuP.zx * 0.083 + 0.37 ).rgb - 0.5'};   // (the patches, 3 to 12 m; the ragged edge of them, 0.4 to 2 m)
    ${ter || krpa || !niz ? 'vec3 cuT = texture2D( uCuT, vCuP.xz * 0.1 ).rgb * 2.0;' : 'vec3 cuW = abs( normalize( vCuN ) ), cuT = texture2D( uCuT, ( cuW.y > 0.8 ? vCuP.xz : cuW.x > cuW.z ? vCuP.zy : vCuP.xy ) * 0.1 ).rgb * 2.0;'}
    ${niz ? '' : 'cuT = mix( cuT, texture2D( uCuT, mat2( 0.94, 0.342, -0.342, 0.94 ) * vCuP.xz * 0.083 + 0.5 ).rgb * 2.0, smoothstep( -0.03, 0.03, cuN.b + 0.5 * cuM.r ) );'}
    ${krpa ? 'const float cuB = 0.0;' : (ter ? 'float cuD = smoothstep( 0.04, 0.55, vSteep ), cuB = cuD;' : 'float cuD = smoothstep( 0.12, 0.4, 1.0 - abs( normalize( vCuN ).y ) ), cuB = 0.22 * cuD;') + (niz ? (ter ? ' cuT = mix( cuT, vec3( 1.0 ), 0.7 * cuD );' : '') : `   // (a steep bank: the picture from the side, or it would be drawn out into fur; a step in the verge stays under grass)
    cuT = mix( cuT, mix( texture2D( uCuT, vCuP.xy * 0.1 ), texture2D( uCuT, vCuP.zy * 0.1 ), smoothstep( 0.35, 0.65, abs( vCuN.x ) / ( abs( vCuN.x ) + abs( vCuN.z ) + 1e-4 ) ) ).rgb * 2.0, cuD );`)}
    cuT = mix( vec3( 1.0 ), cuT, 0.9 ); float cuL = dot( cuT, vec3( 0.3, 0.59, 0.11 ) ) - 1.0, cuG = smoothstep( 0.0, 0.05, vColor.g - 0.5 * ( vColor.r + vColor.b ) ) * ( 1.0 - uCuZ );   // (cuL: the lit tips and the dark feet, so that an edge runs along the tufts; cuG: how green the place is)
    float cuS = smoothstep( -0.02, 0.2, cuN.r + 0.5 * cuM.r + 0.12 * cuL ), cuV = smoothstep( 0.02, 0.24, cuN.g + 0.5 * cuM.g - 0.12 * cuL ), cuE = smoothstep( 0.17, 0.27, 0.5 * cuN.b + 0.8 * cuM.b - 0.3 * cuL );
    vec3 cuC = diffuseColor.rgb * cuT * mix( vec3( 1.05, 1.0, 0.84 ), vec3( 1.0 ), smoothstep( -0.4, 0.1, cuL ) ) * mix( vec3( 1.0 ), vec3( 1.035, 1.025, 0.98 ), cuS * ( 0.5 + 0.5 * cuG ) ) * mix( vec3( 1.0 ), vec3( 0.95, 0.975, 0.91 ), cuV * ( 0.3 + 0.7 * cuG ) );   // (the dark feet a little warmer, or the final grading turns them blue)
    cuC = mix( cuC * mix( vec3( 1.0 ), vec3( 1.16, 1.08, 0.9 ), cuB ), mix( vec3( 0.47, 0.445, 0.365 ), vec3( 0.58, 0.48, 0.375 ), cuB ) * ( 0.5 + 0.5 * cuT ), mix( cuE * ( 0.12 + 0.23 * cuG ), 0.9 * smoothstep( -0.16, 0.06, 0.6 * cuN.b + 0.7 * cuM.b - 0.25 * cuL ), cuB ) );   // (on a bank mostly bare red-brown earth, tongues of turf in it)
    diffuseColor.rgb = mix( diffuseColor.rgb, cuC, cuK );
  }`;
  function tla(out) {
    const U = { uCuT: { value: travaTex() }, uCuN: { value: out.cuLisa || lisaTex() }, uCuZ: { get value() { return out.seasonKey === 'winter' ? 1 : 0; } } }, niz = NIZKA, grit = API.vrGritTex(), done = new Set(); if (out.ownTex) out.ownTex.push(U.uCuT.value, U.uCuN.value);
    const na = (m, ter, krpa) => { if (!m || done.has(m)) return; done.add(m); const prej = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => { prej.call(m, sh, r); Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCuP;\nvarying vec3 vCuN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCuP = position; vCuN = normal;');
        if (!ter && !krpa) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize( mix( objectNormal, vec3( 0.0, 1.0, 0.0 ), 0.5 * smoothstep( 0.12, 0.4, 1.0 - objectNormal.y ) ) );');   // (a step in the verge, where those of two legs of a hairpin meet: lit more like the grass beside it)
        let f = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCuT;\nuniform sampler2D uCuN;\nuniform float uCuZ;\nvarying vec3 vCuP;\nvarying vec3 vCuN;').replace('#include <color_fragment>', TLA(ter, niz, krpa));
        f = f.replace(/float pkG = pkT\.r \* mix\([^;]*?\/ ([\d.]+), 0\.55 \);/, 'float pkG = mix( $1, pkT.r, 0.4 );').replace(/slG = slR \* mix\([^;]*?\/ ([\d.]+), 0\.55 \);/, 'slG = mix( $1, slR, 0.4 );').replace(/\.g \) \* 1\.6 \*/, '.g ) * 0.6 *');   // (the grit: without its large copy, and quieter)
        if (krpa) f = f.replace('#include <map_fragment>', 'diffuseColor.rgb *= ' + API.pkMean().toFixed(3) + ';');   // (the grit's mean: on the soft patches only the picture of the ground, so that they lie in it without an edge)
        sh.fragmentShader = niz && ter ? f.replace(/^\s*pkE = \( pkT\.g .*$/m, '') : f; };
      m.customProgramCacheKey = () => (ter ? 'cuTla' : krpa ? 'cuKrpa' : 'cuRob') + (niz ? 'n' : ''); m.needsUpdate = true; };
    const ter = out.ground && out.ground.children[0] && out.ground.children[0].material; if (ter && /^pkGround2/.test(ter.customProgramCacheKey())) na(ter, true);
    na(KRPE, false, true); KRPE = null;
    out.root.traverse((o) => { const m = o.isMesh && o.material; if (m && m.isMeshLambertMaterial && m.vertexColors && !m.transparent && m.map && m.map === grit && /^sled1/.test(m.customProgramCacheKey())) na(m, false); });
  }

  World.ext.cusco = (scene, tex, opts) => { MESTA.length = HISE.length = 0; NIZKA = opts.tier === 0; OKNA = new API.GB(true); const out = World.gore.build(scene, tex, opts, {
    seed: 2121, snow: 'none', ownHouse: () => true,   // (the houses: hise)
    ground: { rock: [0.6, 0.55, 0.42], woodSteep: 0.7 }, rocks: { cols: [[0.56, 0.55, 0.51], [0.5, 0.5, 0.47], [0.62, 0.6, 0.55], [0.47, 0.46, 0.43]] },
    road: { line: 'yellow', edgeC: 'white', mouthFine: true, shoulder: [0.86, 1.02, 1.26] },   // (mouthFine: the side roads' mouths in small triangles, js/world-vrsic.js stubGeo)
    trees: { kinds: ['gum'], forest: 0.14, omit: (x, z) => { MESTA.push(x, z); return true; } },   // (only the places; the trees themselves: nasadi)
    poles: false,   // (the builder's snow poles are for the ski roads)
    skiers: 0, nets: false, snowbanks: false, rocksIn: true,
    animals: [],
    keepOut,
    extra: (ctx) => {
      const NAS = WALLS.map(W => nasutje(profil(W)));
      nasadi(ctx, NAS);
      // the landmark: the Blender model (assets/landmarks/cusco.glb, tools/znamenitost/cusco.py: the walls and the foundations, odločitev
      // 7. 12.); the walls drawn here until it has loaded (the fallback; also where fetch is missing)
      ctx.out.cuLisa = lisaTex(); const zid = zidMat(ctx.out.cuLisa), plast = (L, own) => { const g = new API.GB(); for (const W of L) wall(g, W, own); const m = new THREE.Mesh(g.geometry(), zid); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; ctx.root.add(m); return m; };
      plast(WALLS.slice(2), true).name = 'cuZid'; const fm = ctx.out.landmarkFallback = plast(WALLS.slice(0, 2));
      const nal = World.znamenitost && World.znamenitost.add('cusco', ctx.root, { x: CX, z: CZ, fallback: fm, out: ctx.out, far: 700 });   // (the model ~360 x 560 m, the road 180–440 m from its middle: the near level all the way round, as Hiva)
      if (nal && nal.then) nal.then(ok => { if (ok && ctx.out.landmark) model(ctx.out.landmark, zid); });
      zasip(ctx, NAS); hise(ctx); luci(ctx); const krpe = mehkeKrpe(ctx); try { API.ownRnd(() => rob(ctx, krpe.kos)); } finally { krpe(); }
      if (World.ext.cuscoDan) World.ext.cuscoDan(ctx);   // the race day beside the road (js/world-cusco-dan.js)
    },
  });
    /* the view beyond the corridor (def.farDem: the basin of Cusco below, the ridges round it; irFar, World.update moves it with the camera) */
    if (out.stats) out.stats.trees = MESTA.length / 2;
    if (out.ground && out.root) tla(out);
    const FAR = API.irFar ? API.irFar(cFarCol) : null; if (FAR) { FAR.mesh.visible = false; out.root.add(FAR.mesh); out.dyn.irFar = FAR; }
    return out; };
})();
