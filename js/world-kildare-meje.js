/* =========================================================================
   WORLD — Kildare, Irska: the hedgerows of the plain round the circuit's grounds (meje): the field boundaries' lines of hawthorn and
   blackthorn that the 1 m canopy height map shows (High Resolution Canopy Height Maps, Meta and World Resources Institute, 2024) up to
   250 m from the lap, as a lumpy body of hedge along each with its true course, its height (the run's median canopy, 1.4-3.5 m) and its
   width (1.6-3.0 m). OSM maps no hedge near the lap; its roads keep the hedges off them (tools/kildare/meje.py).
   The hedgerows' taller trees (ash, sycamore) stand in them as before: the land cover plants them (js/world-kildare.js, LK.woods).
   The data line is written by tools/kildare/meje.py: [height in dm, width in dm, x0, z0, x1, z1, ...].
   Hooked by wrapping the look's extra (API.rbLook.kildare.extra), as js/world-kildare-obcestje.js: loaded after it and before the shared
   builder (js/world-rbring.js). One draw. The crowds keep off the hedges.
   Data: Meta / WRI canopy, CC BY 4.0; © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«); x east and z south of the middle of
   the start line, in metres.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, lk = API.rbLook && API.rbLook.kildare;
  if (!lk || !lk.extra) return;
  const { GB, nrGround, nrDist, crH } = API, K = World.ext.kildareList;   // (K: the leaf cards and their atlas, js/world-kildare.js)

  // the hedges (tools/kildare/meje.py writes the next line)
  const HEDGES = [[35,30,-551.5,16.5,-547.5,24.5,-547.5,26.5,-544.5,30.5,-544.5,45.5,-545.5,47.5,-544.5,48.5,-544.5,53.5,-541.5,57.5,-541.5,61.5,-540.5,62.5,-539.5,81.5],[35,30,-490.5,162.5,-485.5,163.5,-478.5,172.5],[20,30,-476.5,110.5,-474.5,108.5,-467.5,108.5,-466.5,107.5,-461.5,110.5],[14,30,-449.5,-126.5,-463.5,-111.5],[35,30,-448.5,205.5,-446.5,207.5,-444.5,217.5,-447.5,224.5,-448.5,240.5,-449.5,241.5],[30,30,-421.5,226.5,-420.5,228.5,-416.5,228.5,-405.5,235.5],[35,30,-391.5,241.5,-389.5,243.5,-384.5,243.5,-379.5,245.5,-367.5,245.5,-366.5,244.5,-356.5,244.5,-355.5,243.5,-352.5,243.5],[35,30,-349.5,242.5,-340.5,242.5,-339.5,243.5,-328.5,244.5,-324.5,246.5,-308.5,246.5,-307.5,247.5,-284.5,246.5,-278.5,244.5,-273.5,244.5],[20,30,-291.5,-303.5,-297.5,-299.5,-299.5,-290.5,-304.5,-287.5],[20,30,-241.5,236.5,-244.5,236.5,-258.5,243.5],[35,30,-161.5,312.5,-158.5,316.5,-156.5,316.5,-149.5,321.5,-144.5,328.5],[20,30,-149.5,240.5,-158.5,247.5,-161.5,251.5,-163.5,251.5,-170.5,257.5,-176.5,257.5,-180.5,259.5,-183.5,259.5,-184.5,256.5],[30,30,-142.5,-505.5,-139.5,-505.5,-135.5,-503.5,-131.5,-503.5,-125.5,-501.5,-123.5,-499.5],[20,30,-106.5,-461.5,-103.5,-455.5,-103.5,-443.5,-100.5,-437.5,-97.5,-434.5,-96.5,-429.5,-93.5,-425.5,-88.5,-408.5],[35,30,-97.5,196.5,-100.5,201.5,-100.5,203.5,-103.5,206.5,-106.5,207.5],[35,30,-83.5,-401.5,-82.5,-393.5,-77.5,-384.5,-77.5,-382.5,-75.5,-379.5,-75.5,-376.5,-73.5,-373.5],[20,30,-63.5,169.5,-67.5,174.5,-73.5,177.5,-77.5,181.5,-80.5,186.5,-84.5,186.5,-90.5,192.5],[35,30,-40.5,-498.5,-55.5,-495.5],[14,30,-38.5,-296.5,-38.5,-298.5,-43.5,-306.5,-43.5,-310.5,-46.5,-319.5],[20,30,-33.5,-293.5,-33.5,-286.5,-29.5,-280.5,-29.5,-276.5],[14,30,-21.5,-259.5,-13.5,-244.5],[35,30,-4.5,193.5,0.5,203.5,5.5,208.5,12.5,219.5,31.5,239.5,33.5,239.5,37.5,242.5,44.5,243.5,52.5,251.5,62.5,257.5,67.5,258.5,72.5,264.5,76.5,265.5,81.5,268.5,87.5,269.5,92.5,275.5],[30,30,-0.5,-218.5,-1.5,-217.5,-1.5,-214.5,1.5,-211.5,2.5,-207.5,6.5,-202.5],[14,30,6.5,-312.5,9.5,-315.5,12.5,-316.5,20.5,-316.5],[14,30,18.5,-264.5,14.5,-264.5,10.5,-262.5,5.5,-262.5,0.5,-258.5],[35,30,67.5,-53.5,67.5,-50.5,73.5,-37.5,73.5,-34.5,75.5,-32.5,75.5,-29.5,77.5,-26.5,78.5,-20.5,81.5,-18.5,83.5,-15.5],[14,30,70.5,58.5,74.5,70.5,77.5,73.5,82.5,75.5],[35,30,76.5,-281.5,71.5,-279.5,64.5,-278.5,51.5,-271.5,45.5,-270.5,36.5,-265.5,35.5,-266.5,24.5,-266.5,23.5,-267.5,20.5,-267.5,19.5,-266.5],[35,30,84.5,-420.5,81.5,-419.5,78.5,-416.5,68.5,-410.5,62.5,-403.5,59.5,-403.5,52.5,-399.5,50.5,-395.5],[35,30,95.5,-297.5,92.5,-292.5,85.5,-285.5,79.5,-285.5,78.5,-283.5],[35,30,147.5,86.5,151.5,93.5,151.5,95.5,154.5,98.5,155.5,105.5],[35,30,153.5,134.5,154.5,136.5,155.5,149.5,156.5,151.5,159.5,153.5],[35,30,160.5,154.5,161.5,160.5,163.5,162.5,167.5,173.5,169.5,175.5],[35,30,173.5,182.5,175.5,197.5,178.5,201.5,182.5,203.5],[35,30,175.5,151.5,181.5,158.5,182.5,166.5],[20,30,184.5,210.5,184.5,214.5,186.5,220.5,190.5,226.5,191.5,232.5,196.5,241.5,195.5,247.5],[30,30,199.5,208.5,201.5,209.5,203.5,213.5,204.5,220.5,207.5,223.5,207.5,227.5]];

  const HG = [0.36, 0.47, 0.22], HD = [0.29, 0.39, 0.19], STEP = 4;   // hawthorn's green, its shade low down; a section every 4 m
  const S = [[-0.5, 0], [-0.52, 0.5], [-0.34, 0.9], [0, 1], [0.34, 0.9], [0.52, 0.5], [0.5, 0]];   // the body across (x width, y height)

  // Hawthorn's leaves on the hedges round the lap: cards cut out along the leaves, as the trees' are, on the side that the lap sees, over the top and a
  // little down behind it; the body stands in them as the dark inside. The thin places and the lighter bushes (elder, in 42 % of the county's hedges by its
  // 2022 survey) stand where a hash puts them: assumed.
  const CARDS = [[0.56, 0.16, 1], [0.6, 0.48, 1], [0.45, 0.84, 1], [0.15, 0.99, 1], [-0.17, 1, 1], [-0.46, 0.84, 0.95]], NEAR = 130;   // across (x width, + towards the lap), up (x height), size
  const inset = (x, z) => Math.max(0, Math.min(1, (NEAR - nrDist(x, z)) / 25));
  function leaves(ch, R, gap, [x0, z0, y0, h0, w0], [x1, z1, y1, h1, w1], nx, nz) {
    const T = API.T, i0 = API.nrNear((x0 + x1) / 2, (z0 + z1) / 2).i, f = (T.px[i0] - x0) * nx + (T.pz[i0] - z0) * nz > 0 ? 1 : -1, n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / gap));
    const at = (x, z, m, k) => crH(Math.round(x / m), Math.round(z / m), k);
    for (let i = 0; i < n; i++) for (const [a, b, sz] of CARDS) {
      const t = (i + 0.15 + R() * 0.7) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t, w = (w0 + (w1 - w0) * t) * 0.86;
      const h = (h0 + (h1 - h0) * t) * (at(x, z, 5, 91) < 0.1 ? 0.66 : 1) * (0.9 + at(x, z, 2.2, 92) * 0.24), s = Math.min(1, h * 0.3) * sz * (0.85 + R() * 0.3);
      const m = 0.84 + at(x, z, 2.6, 93) * 0.34, c = at(x, z, 6, 94) < 0.2 ? [0.42, 0.57, 0.22] : [0.33, 0.52, 0.19];
      K.kdCard(ch.get(x, z), [x + nx * f * a * w, y + Math.max(s * 0.7, b * h - s * 0.25), z + nz * f * a * w],
        K.kdUnit([nx * f * a * 1.7 + (R() - 0.5) * 0.9, (b - 0.3) * 1.2 + (R() - 0.5) * 0.5, nz * f * a * 1.7 + (R() - 0.5) * 0.9]), s, 2, R,
        p => { const l = m * (0.74 + 0.5 * Math.max(0, Math.min(1, (p[1] - y) / h))); return [c[0] * l, c[1] * l, c[2] * l]; },
        p => K.kdLow(K.kdUnit([p[0] - x, (p[1] - y - h * 0.3) * 0.9, p[2] - z])));
    }
  }

  const prev = lk.extra;
  lk.extra = o => {
    const st = prev(o) || {};
    const g = new GB(true), near = API.LOD.tier > 0 ? new API.Chunks(160, true) : null, R = API.rng(4177), L = (p) => K.KD_LU(3, Math.max(0, Math.min(1, p[0] + 0.5)), p[1]);   // (none on the phone's tier)
    let n = 0, metres = 0;
    const col = (x, z, m, e) => { const v = (0.86 + crH(x, z, 61) * 0.28) * (1 - 0.2 * (e || 0)), b = m === 0 || m === S.length - 2 ? HD : HG; return [b[0] * v, b[1] * v, b[2] * v * (0.9 + crH(x, z, 62) * 0.2)]; };
    for (const h of HEDGES) {
      const H = h[0] / 10, W = h[1] / 10, P = [];
      for (let k = 2; k + 1 < h.length; k += 2) P.push([h[k], h[k + 1]]);
      for (let k = 0; k + 1 < P.length; k++) {
        const a = P[k], b = P[k + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.3) continue;
        const tx = (b[0] - a[0]) / len, tz = (b[1] - a[1]) / len, nx = -tz, nz = tx, m = Math.max(1, Math.round(len / STEP));
        for (let q = 0; q < m; q++) {
          const x0 = a[0] + tx * len * q / m, z0 = a[1] + tz * len * q / m, x1 = a[0] + tx * len * (q + 1) / m, z1 = a[1] + tz * len * (q + 1) / m;
          const y0 = nrGround(x0, z0) - 0.1, y1 = nrGround(x1, z1) - 0.1;
          let h0 = H * (0.82 + crH(x0, z0, 63) * 0.3), h1 = H * (0.82 + crH(x1, z1, 63) * 0.3);
          let w0 = W * (0.88 + crH(x0, z0, 64) * 0.24), w1 = W * (0.88 + crH(x1, z1, 64) * 0.24);
          const e0 = near ? inset(x0, z0) : 0, e1 = near ? inset(x1, z1) : 0;
          if (e0 || e1) leaves(near, R, API.LOD.tier > 1 ? 0.65 : 1, [x0, z0, y0, h0, w0], [x1, z1, y1, h1, w1], nx, nz);
          h0 *= 1 - 0.24 * e0; h1 *= 1 - 0.24 * e1; w0 *= 1 - 0.38 * e0; w1 *= 1 - 0.38 * e1;
          const Q = (x, z, y, hh, ww, p) => [x + nx * ww * p[0], y + hh * p[1], z + nz * ww * p[0]];
          const mid = [(x0 + x1) / 2, (y0 + y1) / 2 + H * 0.3, (z0 + z1) / 2];
          for (let s = 0; s + 1 < S.length; s++) {
            const c0 = col(x0, z0, s, e0), c1 = col(x1, z1, s, e1), u = q & 1, v0 = S[s][1], v1 = S[s + 1][1];
            g.quadO(Q(x0, z0, y0, h0, w0, S[s]), Q(x1, z1, y1, h1, w1, S[s]), Q(x1, z1, y1, h1, w1, S[s + 1]), Q(x0, z0, y0, h0, w0, S[s + 1]), c0, mid, [K.KD_LU(3, u, v0), K.KD_LU(3, 1 - u, v0), K.KD_LU(3, 1 - u, v1), K.KD_LU(3, u, v1)], [c0, c1, c1, c0]);
          }
          if (q === 0 && k === 0 || q === m - 1 && k === P.length - 2) {   // the hedge's ends, closed
            const e = q === 0 && k === 0, x = e ? x0 : x1, z = e ? z0 : z1, y = e ? y0 : y1, hh = e ? h0 : h1, ww = e ? w0 : w1, c = col(x, z, 1, e ? e0 : e1), ctr = [x + tx * (e ? 1 : -1), y + hh * 0.4, z + tz * (e ? 1 : -1)];
            for (let s = 1; s + 2 < S.length; s++) g.triO(Q(x, z, y, hh, ww, S[0]), Q(x, z, y, hh, ww, S[s]), Q(x, z, y, hh, ww, S[s + 1]), c, ctr, c, c, L(S[0]), L(S[s]), L(S[s + 1]));
            g.triO(Q(x, z, y, hh, ww, S[0]), Q(x, z, y, hh, ww, S[S.length - 2]), Q(x, z, y, hh, ww, S[S.length - 1]), c, ctr, c, c, L(S[0]), L(S[S.length - 2]), L(S[S.length - 1]));
          }
          if (nrDist(x0, z0) < 60) o.CR.avoid(x0, z0, W / 2 + 1);   // no spectators in the hedge
          metres += len / m;
        }
      }
      n++;
    }
    st.meje = n; st.mejeM = Math.round(metres);
    if (!g.empty) {
      const mt = new THREE.MeshLambertMaterial({ map: o.out.kdAtlas, vertexColors: true }), kos = new API.Chunks(200, true), grp = new THREE.Group(); grp.name = 'kdMeje';   // (by place: only the hedge near the camera is drawn and throws its shadow)
      for (let k = 0; k < g.P.length; k += 9) {
        const q = kos.get((g.P[k] + g.P[k + 3] + g.P[k + 6]) / 3, (g.P[k + 2] + g.P[k + 5] + g.P[k + 8]) / 3), u = k / 3 * 2;
        for (let e = 0; e < 9; e++) { q.P.push(g.P[k + e]); q.N.push(g.N[k + e]); q.C.push(g.C[k + e]); } for (let e = 0; e < 6; e++) q.U.push(g.U[u + e]);
      }
      kos.addTo(grp, mt, true, true); o.root.add(grp);
    }
    if (near) API.ownRnd(() => { const grp = new THREE.Group(); grp.name = 'kdMejeListi'; o.root.add(grp); near.addTo(grp, K.kdLeafMat(o.out.kdAtlas, { value: 0 }), false, true); });
    // the patches along the gravel, half of them (js/world-kildare.js, kdLise): here, the circuit's outermost own wrap, on the builder's own object
    if (World.ext.kildareLise) st.lise = World.ext.kildareLise(o);
    return st;
  };
})();
