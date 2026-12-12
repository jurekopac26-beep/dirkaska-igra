/* WORLD — Furka: the Muttbach (dodelava proge, O-28-36; the user's »Ok, z Muttbachom«, 29. 11. 2026). The stream the track starts by: down
   from the Muttgletscher, under the pass road at its bridge just above the start line, then west along the slope down to Gletsch. Its course
   from OpenStreetMap (way 263617383 waterway=stream name=Muttbach, ODbL 1.0, read through its API 29. 11. 2026), every ~8 m, in the game's
   metres (x east, z south, from the start line as tools/proga/proge.json; OpenStreetMap's way runs downstream). Drawn where the near
   terrain is (up to ~320 m from the road) as a ribbon of water on the ground with a strip of gravel each side, into the scenery's chunks (vertex
   colours: no texture, no new draw call); left out under the game's road and barriers (the road's bridge, 234074692, is the road itself).
   Assumptions (no source): the width (~2.2 m: OpenStreetMap's stream is one a person can jump across, no width tag), the milky grey-green of
   glacial water, the riffles, the width varying along it. The driving, the physics and def.hills untouched. Its points are also given to the sound (js/sfx-furka.js). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.furka) return;
  const API = World.api, LK = API.PL_LOOK.furka, { caGround, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const P = [713,351,705.3,347.9,697.7,345.2,686.2,340,671.8,332.6,661.9,328.6,653.4,325.5,644.4,316.7,634.9,309.7,623.7,301.6,611.9,293.3,
    601.5,286.6,591.1,276.7,578.6,267.6,568.3,262.3,557.3,251.5,543.8,239.6,532.4,232.6,523.2,222.4,511.2,212.1,501.8,203.4,490.6,193.4,
    478.4,181.9,466.5,170.2,453.6,158.4,439,144.5,425.3,129.6,411.4,116.2,398.9,104.4,387.6,94.9,344.8,74.6,338.7,54.8,281.7,39,227.8,8,
    196.2,-2.2,148.9,-1,128.5,4.9,101.6,-5.1,58,-15.5,29,-16.9,1.1,-27.2,-19.6,-29.1,-40.4,-37.1,-55.8,-36.8,-66.2,-49.9,-76.4,-56.6,
    -83.2,-58.7,-97.3,-56.4,-114.2,-58.7,-121.4,-55.4,-136.3,-43.5,-142.1,-42.7,-162.4,-48.8,-172.4,-46.6,-179.2,-49.8,-186.6,-48.3,-205,-53.4,
    -220.9,-56,-246.7,-57.3,-254.5,-62.6,-267,-64,-281.1,-63.4,-292.2,-63.9,-310.6,-70,-323.1,-70.3,-336.3,-66.5,-358.8,-72.8,-363.5,-72.5,
    -370.4,-69.9,-381.3,-74.3,-391,-70.3,-405.8,-73.1,-418.1,-71.7,-431.3,-75.9,-447.4,-74.6,-461.3,-79.1,-478.9,-77.4,-496.6,-82.3,-511.5,-81.5,
    -527.7,-84.2,-543.1,-82.8,-559.6,-85.7,-581.1,-86.4,-600.4,-89.6,-617,-87.2,-637.3,-90.4,-656.5,-89.6,-676.8,-92.4,-696.9,-90.2,-716.5,-92.3,
    -737.8,-89.4,-759.5,-91.3,-781.5,-87.4,-801.7,-87.3,-823.2,-83.1,-844.3,-82.6,-866.1,-76.8,-887.3,-74.4,-907,-68.6,-929.1,-65.1,-950.8,-58.3,
    -972.6,-54.5,-994.6,-47.8,-1016.6,-43.5,-1038.4,-36.3,-1061.3,-31.2,-1083.4,-24.3,-1105.7,-19.3,-1128.2,-12.4,-1151,-7.2,-1173.4,-0.6,
    -1196.2,4.8,-1218.4,11.8,-1241.6,17,-1264.4,23.9,-1287.6,29.2,-1299.6,44.3];
  API.furkaMuttbach = P;
  const W = 1.1, BANK = 0.9, FAR = 320, CLR = 1.5;   // (half the water's width, the gravel strip, how far from the road, kept off the barrier: m)
  const WATER = [0.47, 0.58, 0.6], RIFFLE = [0.62, 0.7, 0.71], GRAVEL = [0.56, 0.55, 0.51], WET = [0.45, 0.45, 0.42];
  const n = P.length / 2;
  function keep() {   // (each point: drawn or not: near terrain (FAR from the road's centre line), clear of the barriers (vrNear's dd: beyond them; it sees 64 m))
    const k = new Uint8Array(n), m = T.px.length;
    for (let j = 0; j < n; j++) {
      const x = P[2 * j], z = P[2 * j + 1]; let d2 = Infinity;
      for (let i = 0; i < m; i += 2) { const dx = x - T.px[i], dz = z - T.pz[i], q = dx * dx + dz * dz; if (q < d2) d2 = q; }
      if (d2 > FAR * FAR) continue;
      const v = vrNear(x, z); k[j] = v.i < 0 || v.dd > CLR + W + BANK ? 1 : 0;
    }
    return k;
  }
  let K = null;
  const basePre = LK.pre, base = LK.extra;
  LK.pre = function (o) { const r = basePre ? basePre.call(this, o) : undefined; if (!T) T = API.T; if (!T) return r;
    K = keep(); for (let j = 0; j < n; j++) if (K[j]) o.exclPush(P[2 * j], P[2 * j + 1], W + BANK + 1.2); return r; };
  LK.extra = function (o) { const r = base ? base.call(this, o) : undefined; if (!T) T = API.T; if (!T) return r;
    const st = lay(o, K || keep());
    if (o.out) o.out.furkaMuttbach = st; return r; };

  function lay({ scen }, k) {
    const st = { seg: 0, len: 0 }, nx = new Float32Array(n), nz = new Float32Array(n);
    for (let j = 0; j < n; j++) {   // (the normal at each point: across the mean of the two neighbouring legs)
      const a = Math.max(0, j - 1), b = Math.min(n - 1, j + 1), dx = P[2 * b] - P[2 * a], dz = P[2 * b + 1] - P[2 * a + 1], L = Math.hypot(dx, dz) || 1;
      nx[j] = -dz / L; nz[j] = dx / L;
    }
    const hs = (j, k) => (((j * 2654435761) ^ (k * 40503)) >>> 0) / 4294967296;   // (a steady pseudo-random number per point)
    const w = new Float32Array(n), b = new Float32Array(n), c = [];
    for (let j = 0; j < n; j++) { w[j] = W * (0.75 + 0.5 * hs(j, 1)); b[j] = BANK * (0.6 + 0.8 * hs(j, 2)); c.push(hs(j, 3) < 0.3 ? RIFFLE : WATER); }   // (narrower and wider, gravel more or less; riffles where it runs over stones)
    const pt = (j, s, lift) => { const x = P[2 * j] + nx[j] * s, z = P[2 * j + 1] + nz[j] * s; return [x, caGround(x, z) + lift, z]; };
    for (let j = 0; j + 1 < n; j++) {
      if (!k[j] || !k[j + 1]) continue;
      const q = j + 1, g = scen.get((P[2 * j] + P[2 * q]) / 2, (P[2 * j + 1] + P[2 * q + 1]) / 2);
      const strip = (s0j, s1j, s0q, s1q, lift, cj, cq, cjo, cqo) => {   // (a quad from point j to q, across from s0 to s1; colours at each corner)
        const A = pt(j, s0j, lift), B = pt(j, s1j, lift), C = pt(q, s1q, lift), D = pt(q, s0q, lift);
        const inn = [(A[0] + C[0]) / 2, Math.min(A[1], B[1], C[1], D[1]) - 1, (A[2] + C[2]) / 2];
        g.triO(A, B, C, cj, inn, cjo, cqo); g.triO(A, C, D, cj, inn, cqo, cq);
      };
      strip(-w[j] - b[j], -w[j], -w[q] - b[q], -w[q], 0.05, GRAVEL, GRAVEL, WET, WET);
      strip(w[j], w[j] + b[j], w[q], w[q] + b[q], 0.05, WET, WET, GRAVEL, GRAVEL);
      strip(-w[j], w[j], -w[q], w[q], 0.09, c[j], c[q], c[j], c[q]);
      st.seg++; st.len += Math.hypot(P[2 * q] - P[2 * j], P[2 * q + 1] - P[2 * j + 1]);
    }
    st.len = Math.round(st.len);
    return st;
  }
})();
