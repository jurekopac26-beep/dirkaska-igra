/* =========================================================================
   WORLD — Mogyoród, Madžarska (theme 'mogyorod'): the circuit in the hills at Mogyoród north-east of Budapest, its own parts on the
   shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.mogyorod) goes on API.rbLook;
   World.ext.mogyorod builds it with World.ext.rbring. Plan: docs/dirkalisca-celine.md, the track: docs/proge/mogyorod.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.fl): the broadleaved woods of the Gödöllő hills (oak and locust as the
   builder's broadleaved trees, a few conifers in the plantations: js/world.js's nrTreeGeo), lone trees on the dry meadows and round the
   buildings; the Pannonian summer in the ground's colours (the grass burnt straw-yellow in patches, the fields golden with stubble or
   green with maize and sunflowers, the vineyards); the buildings round the circuit and its fences (def.sk.bld, def.sk.fence:
   OpenStreetMap); the Hungarian flag among the fans' flags. Only place names on its boards (no names of the circuit, its people, races
   or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, box, lerp, nrGround, nrLCf, rng, sstep } = API;
  // the text boards: place names (the village, the county, the country, the towns round the circuit, the river), the grandstands' names
  // (def.stands: the towns round it) and the start line's
  const MG_BAN = [['MOGYORÓD', '#c8102e', '#fff', '#fff'], ['PEST', '#2f5d3a', '#fff', '#c8102e'], ['START · CÉL', '#16181c', '#fff', '#c8102e'], ['MAGYARORSZÁG', '#2f5d3a', '#fff', '#fff'],
    ['GÖDÖLLŐ', '#1d3f6e', '#fff', '#c8102e'], ['FÓT', '#1d3f6e', '#fff', '#2f5d3a'], ['DUNA', '#1d3f6e', '#fff', '#fff'], ['KEREPES', '#3a3f46', '#fff', '#c8102e']];
  const MG_AT = { num: 0, brake: 0, ban: 3, rbr: 3, spielberg: 4 };   // atlas cells: the braking boards (no turn numbers), the banners
  const MG_SHIRTS = [[0.8, 0.12, 0.17], [0.95, 0.95, 0.93], [0.2, 0.42, 0.26], [0.12, 0.18, 0.36], [0.4, 0.42, 0.46], [0.14, 0.14, 0.16], [1, 0.5, 0.1], [0.98, 0.8, 0.14],
    [0.3, 0.55, 0.85], [0.92, 0.92, 0.9], [0.86, 0.32, 0.12], [0.56, 0.44, 0.32]];   // the fans' shirts in the summer heat: red, white and green, navy, grey and black, orange, yellow and light blue
  const HU = [[0.8, 0.16, 0.22], [0.95, 0.95, 0.94], [0.28, 0.44, 0.31]];   // the Hungarian flag: red, white, green

  // the trees (LK.woods, on the builder's land cover: 0 open, 1 the woods, 2 the fields and vineyards, 3 built-up): unit trees of js/world.js
  // (0 a conifer, 1 a broadleaved tree; 2, 3 the plainer ones far from the road); the woods broadleaved, a conifer here and there in the
  // plantations (the noise), lone trees on the meadows and the field edges, the gardens' trees round the buildings
  const MG_WOODS = {
    n: 2, geo: (k) => API.nrTreeGeo(k), cr: [0.3, 0.34], p: [0.014, 0.85, 0.004, 0.03],
    pick(cl, R, far, x, z) {
      const P = API.NR, r = R(), r2 = R(); let sp, h;
      if (cl === 1) { const blk = P.n1(x * 0.6 + 260, z * 0.6 - 410); sp = blk < 0.22 && r < 0.6 ? 0 : 1; h = sp === 0 ? 14 + r2 * 6 : 11 + r2 * 9; }
      else if (cl === 3) { sp = r < 0.15 ? 0 : 1; h = 7 + r2 * 6; }
      else { sp = 1; h = 7 + r2 * 7; }
      if (far) h *= 1.08;
      return [sp, h, h * (sp === 0 ? 0.42 + r2 * 0.1 : 0.62 + r2 * 0.2)];
    },
  };

  // LK.extra: the buildings by the circuit (OSM outlines as boxes: white or cream render, brick, grey cladding on the big halls; flat or
  // low roofs), its fences (chain link on posts; not where they would stand in the circuit's barriers or run-offs); before the crowds and
  // the trees, which keep clear of them
  function mgExtra({ root, tex, scen, exclPush, CR, out }) {
    const T = API.T, sk = T.def.sk || {}, R = rng(4381), st = { buildings: 0, fence: 0 };
    const b6 = sk.bld || [], WALL = [[0.93, 0.91, 0.86], [0.9, 0.84, 0.7], [0.66, 0.4, 0.3], [0.74, 0.75, 0.76]], ROOF = [[0.26, 0.27, 0.29], [0.42, 0.42, 0.44], [0.58, 0.3, 0.2]];
    for (let k = 0; k < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      const wc = h > 6 ? WALL[3] : WALL[Math.floor(R() * 3)], rc = ROOF[h > 6 ? 0 : Math.floor(R() * 3)];
      box(scen.get(x, z), x, y - 0.4, z, L, h + 0.4, W, rot, wc, rc, true);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    const fg = new GB(true), keep = (x, z) => { const i = T.nearestIdx(x, z), o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return Math.abs(o) > (o > 0 ? T.br[i] : T.bl[i]) + 2.5 && !T.pitAt(i * T.ds); };
    for (const f of sk.fence || []) {   // a fence: chain link 2 m high (the debris fences' picture), a post every 3 m
      let acc = 0, run = [];
      const put = () => {   // (a piece the barriers leave under 30 m of stands alone in the grass: left out)
        if (run.reduce((a, r) => a + r[4], 0) >= 30) for (const [x0, z0, x1, z1, d, u] of run) {
          const y0 = nrGround(x0, z0), y1 = nrGround(x1, z1), u0 = u / 2.5, u1 = (u + d) / 2.5, ins = [(x0 + x1) / 2 - (z1 - z0), y0 + 1, (z0 + z1) / 2 + (x1 - x0)];
          fg.quadO([x0, y0 + 0.05, z0], [x1, y1 + 0.05, z1], [x1, y1 + 2.05, z1], [x0, y0 + 2.05, z0], [1, 1, 1], ins, [[u0, 0], [u1, 0], [u1, 0.8], [u0, 0.8]]);
          box(scen.get(x0, z0), x0, y0 - 0.2, z0, 0.08, 2.35, 0.08, Math.atan2(z1 - z0, x1 - x0), [0.58, 0.6, 0.62]); st.fence += d;
        }
        run = [];
      };
      for (let k = 2; k < f.length; k += 2) {
        const ax = f[k - 2], az = f[k - 1], bx = f[k], bz = f[k + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 3));
        for (let q = 0; q < n; q++, acc += L / n) {
          const x0 = ax + (bx - ax) * q / n, z0 = az + (bz - az) * q / n, x1 = ax + (bx - ax) * (q + 1) / n, z1 = az + (bz - az) * (q + 1) / n;
          if (keep(x0, z0) && keep(x1, z1)) run.push([x0, z0, x1, z1, L / n, acc]); else put();
        }
      }
      put();
    }
    if (T.def.pit) out.lifeAvoid = (x, z, r) => {   // the animals of js/world-zivali.js keep off the pit lane, its ways in and out and the apron (flat on the ground: its cells do not show them)
      const i = T.nearestIdx(x, z), s = i * T.ds, f = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; if (f < 0) return false;
      const p = T.pitAt(s); return p ? f < Math.max(p.o + 3.5, T.br[i] + 14) + r + 4 : T.pitLead(s) >= 0 && f < T.w + 8 + r + 4; };
    mgBridges({ root, scen, exclPush, CR });
    if (!fg.empty) { const m = new THREE.Mesh(fg.geometry(), new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide })); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'fences'; root.add(m); }
    st.fence = Math.round(st.fence);
    return st;
  }

  // the two bridges over the circuit (OSM bridge=yes, layer=1): the footbridge from the end of the grandstand to the pit building at 243 m
  // (ways 493519980 and its steps 493519982) and the service road's bridge at 942 m (way 54843543), its road coming up to it on banks along
  // the OSM ways 54843542 and 230935179. OSM has no heights: 5.5 m clear over the tarmac is an estimate
  function mgBridges({ root, scen, exclPush, CR }) {
    const T = API.T, g = new GB(), CON = [0.72, 0.72, 0.7], DK = [0.5, 0.5, 0.5], ST = [0.62, 0.65, 0.68], GR = [0.25, 0.34, 0.12], up = (a, b, c, d, col) => g.quadUp(a, b, c, d, [col, col, col, col]);
    const at = (i, o, a) => [T.px[i] + T.nx[i] * o + T.tx[i] * (a || 0), T.pz[i] + T.nz[i] * o + T.tz[i] * (a || 0)];
    {   // the footbridge: a deck 2.4 m wide with steel railings on two pairs of posts, the steps down behind the barrier on the left
      const i = T.idx(T.startS + 243.6), y = T.hy[i] + 5.6, rot = Math.atan2(T.nz[i], T.nx[i]), o0 = -15.4, o1 = 28, [mx, mz] = at(i, (o0 + o1) / 2);
      box(scen.get(mx, mz), mx, y, mz, o1 - o0, 0.4, 2.4, rot, CON, DK, true);
      for (const a of [-1.15, 1.15]) { const [x, z] = at(i, (o0 + o1) / 2, a), c = scen.get(x, z);
        for (const h of [0.75, 1.4]) box(c, x, y + h, z, o1 - o0, 0.07, 0.07, rot, ST, null, true);
        for (let o = o0; o <= 25; o += 2.5) { const [px, pz] = at(i, o, a); box(c, px, y + 0.4, pz, 0.06, 1.07, 0.06, rot, ST); }
        for (const o of [-14.6, 24.6]) { const [px, pz] = at(i, o, a * 0.8), yg = nrGround(px, pz); box(c, px, yg - 0.4, pz, 0.35, y - yg + 0.4, 0.35, rot, CON, null, true); } }
      const [ex, ez] = at(i, -23.4), yb = nrGround(ex, ez), n = 18, h = y + 0.4 - yb;
      for (let k = 0; k < n; k++) { const [x, z] = at(i, o0 - (k + 0.5) * 8 / n), yt = y + 0.4 - (k + 1) * h / (n + 1); box(scen.get(x, z), x, yt - 0.3, z, 8 / n + 0.03, 0.3, 1.8, rot, CON, DK, true); }
      for (const a of [-0.9, 0.9]) { const A = at(i, o0, a), B = at(i, o0 - 8, a), q = [A, B].map(([x, z], k) => [x, (k ? yb : y + 0.4) + 0.95, z]); beamTo(scen.get(A[0], A[1]), q[0], q[1], 0.05, ST); }
      for (let o = -24; o <= -13; o += 3) { const [x, z] = at(i, o); exclPush(x, z, 3.5); CR.avoid(x, z, 2.5); }
    }
    {   // the service bridge: a deck 5 m wide on concrete abutments behind the barriers, solid parapets; the road's banks at both ends
      const i = T.idx(T.startS + 942), yD = T.hy[i] + 6.4, hw = 2.5, L = [at(i, -15), at(i, 15)], [mx, mz] = at(i, 0), rot = Math.atan2(T.nz[i], T.nx[i]);
      box(scen.get(mx, mz), mx, yD - 0.9, mz, 30.4, 0.9, hw * 2, rot, CON, DK, true);
      for (const a of [-hw + 0.12, hw - 0.12]) { const [x, z] = at(i, 0, a); box(scen.get(x, z), x, yD, z, 30.4, 0.95, 0.24, rot, CON, [0.8, 0.8, 0.78], true); }
      for (const o of [-15, 15]) { const [x, z] = at(i, o), yg = nrGround(x, z); box(scen.get(x, z), x, yg - 0.6, z, 0.9, yD - yg - 0.3, hw * 2 + 1.2, rot, CON, null, true); }
      const roads = [[L[0], [-148.7, -305.8], [-149.6, -324], [-154.9, -339.1], [-164, -346], [-195.5, -364.1], [-233.3, -387]], [L[1], [-172.6, -276.6], [-181.7, -267.2], [-193.4, -258.9], [-204.5, -254.7], [-217.2, -251.1], [-224.3, -245.9], [-237.4, -225.2]]];
      for (const R of roads) {
        const P = [R[0]]; for (let k = 1; k < R.length; k++) { const [ax, az] = R[k - 1], [bx, bz] = R[k], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 3); for (let q = 1; q <= n; q++) P.push([ax + (bx - ax) * q / n, az + (bz - az) * q / n]); }
        let pr = null, y = yD, end = 0;
        for (let k = 0; k < P.length && !end; k++) {
          const [x, z] = P[k], a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, yg = nrGround(x, z);
          if (k > 2) y -= Math.min(0.12, 0.02 * (k - 2)) * Math.hypot(x - P[k - 1][0], z - P[k - 1][1]);   // (down at up to 12 %)
          if (y < yg + 0.1) { y = yg + 0.06; end = 1; }
          const side = (s) => { const q = hw * s, E = [x + nx * q, y, z + nz * q], G1 = nrGround(E[0], E[2]), w = Math.max(0.3, (y - G1) * 1.4 + 0.5), F = [E[0] + nx * s * w, 0, E[2] + nz * s * w]; F[1] = Math.min(y - 0.05, nrGround(F[0], F[2]) - 0.15); return [E, F]; };
          const row = [...side(-1).reverse(), ...side(1)];
          if (pr) for (let q = 0; q < 3; q++) up(pr[q], pr[q + 1], row[q + 1], row[q], q === 1 ? DK : GR);
          pr = row; exclPush(x, z, hw + 3 + Math.max(0, y - yg)); CR.avoid(x, z, hw + 1.5 + Math.max(0, y - yg));
        }
      }
    }
    if (!g.empty) { const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = m.castShadow = true; m.matrixAutoUpdate = false; m.name = 'bridges'; root.add(m); }
  }
  function beamTo(g, a, b, r, col) {   // a square rail from a to b, seen from the sides and above
    const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, px = -dz / l * r, pz = dx / l * r, q = (p, s, y) => [p[0] + px * s, p[1] + y, p[2] + pz * s];
    g.quadUp(q(a, -1, r), q(a, 1, r), q(b, 1, r), q(b, -1, r), [col, col, col, col]);
    for (const s of [-1, 1]) g.quadO(q(a, s, -r), q(b, s, -r), q(b, s, r), q(a, s, r), col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    mogyorod: { ban: MG_BAN, at: MG_AT, nums: 0, shirts: MG_SHIRTS, smoke: false, camps: 0, seC: [1.16, 1.04, 0.82], gravel: true, noVid: true,
      pitBox: [-38, 273, 1], vg: [0.98, 0.98, 0.8], edge: [1.12, 1.0, 0.86], mow: 0.6,   // (the long pit building on the right of the straight; the verge drier in the summer heat; fainter mowing stripes)
      woods: MG_WOODS, extra: mgExtra, lane: true, pitKlin: 24, fl: { hu: HU }, ck: 2, potRobnik: true, brezZarez: true, podCono: true, brezGum: [[2600, 2690, 1]],   // (lane: the pit lane's asphalt past the pit building too, 690 m of it; ck: chunks twice as big: fewer draws where much of the circuit's bowl is in view)
      flags: { stand: [{ hu: 0.7, tm: 0.3 }, { hu: 0.55, tm: 0.25, or: 0.2 }], ga: { hu: 0.6, tm: 0.25, or: 0.15 }, camp: { hu: 0.7, tm: 0.3 }, pole: 'hu', podium: 'hu' },
      vid: [], poles: [-200, 200, -1], runoff: ['MOGYORÓD', 'PEST', 'MAGYARORSZÁG'], straight: [-220, 300, -1],
      farm: { wall: [0.94, 0.92, 0.86], roof: [0.62, 0.3, 0.2], end: [0.92, 0.9, 0.84], barn: [0.72, 0.62, 0.46], barnRoof: [0.5, 0.28, 0.2], barnEnd: [0.7, 0.6, 0.44] },   // a white farmhouse under red tiles, a barn of pale brick
      tvSkip: [1, 4, 6, 8, 10], recov: [0, 5, 11], photo: [0, 3, 9, 12], jets: [[0.8, 0.16, 0.22], [0.97, 0.97, 0.97], [0.28, 0.44, 0.31]],   // (TV towers at the hairpins, the spring corner, the long right, the chicane, Pest, the sharp right and the last corner)
      colMod: (P) => (x, z, c) => {   // the Pannonian summer: the grass dry and warm, burnt straw-yellow in patches; the fields golden with stubble, green with maize, dark with sunflowers
        const n = P.n5(x * 0.55 + 520, z * 0.55), m = P.n3(x * 1.6 + 140, z * 1.6), k = 0.93 + (n - 0.5) * 0.18 + (m - 0.5) * 0.1;
        c[0] *= k * 1.04; c[1] *= k * 0.98; c[2] *= k * 0.86;
        { const fm = nrLCf(x, z, 0), dry = sstep(0.42, 0.7, P.n3(x * 0.8 + 90, z * 0.8 - 40)) * 0.65 * fm;   // (the meadows: patches burnt straw-yellow)
          c[0] = lerp(c[0], c[0] * 1.28 + 0.05, dry); c[1] = lerp(c[1], c[1] * 1.08 + 0.02, dry); c[2] = lerp(c[2], c[2] * 0.98, dry); }
        const f = nrLCf(x, z, 2);
        if (f > 0) { const crop = P.n1(x * 0.35 + 1200, z * 0.35), col = crop < 0.36 ? [0.66, 0.84, 0.46] : crop < 0.62 ? [1.56, 1.16, 0.56] : [0.8, 0.82, 0.42];   // (maize, stubble, sunflowers and vines)
          c[0] = lerp(c[0], col[0], f * 0.85); c[1] = lerp(c[1], col[1], f * 0.85); c[2] = lerp(c[2], col[2], f * 0.85); }
      } },
  });
  World.keep('NR', 'mogyorod');   // (its grids kept between its builds; World.build frees the others')
  World.ext.mogyorod = (scene, tex, opts) => World.ext.rbring(scene, tex, opts);   // (the shared builder: js/world-rbring.js)
})();
