/* =========================================================================
   WORLD — Izoard, France: the furniture along the D902 under the col (docs/proge/izoard.md, »Oprema ob cesti«), on top of the shared world of
   the passes (js/world-prelaz.js, PL_LOOK.izoard; its hooks pre and extra wrapped). Places from OpenStreetMap (ODbL 1.0, read 22. 11. 2026);
   all generic: no names, letters or signs on the plates and the board. At the col: the rack the bicycles hang on
   by the saddle, the walkers' guideposts and the board, the wooden benches and the picnic tables in the larch wood, the small mast on the slope.
   Graphics only, into the scenery's chunks (no new draw calls); the driving, physics and def.hills untouched. The game's road and its barriers
   are wider than the real road: what OpenStreetMap puts inside them is moved out past the barrier (docs/proge/izoard.md, Približki).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.izoard) return;
  const API = World.api, LK = API.PL_LOOK.izoard;
  const { box, cyl, caGround, ouRod, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // (a/b: the user's choice, PR #984) false = (a) the rack empty, as OpenStreetMap has it; true = (b) three bicycles hung on it by the saddle
  const BIKES_B = false;

  // [kind, x, z] in the game's metres (x east, z south, from the start line); OpenStreetMap's nodes
  const ITEMS = [
    ['table', -23.1, 148.6],    // n5135009083 leisure=picnic_table, material=wood
    ['table', -26.3, 143.8],    // n5135009084 leisure=picnic_table, material=wood
    ['post', 670.3, 1200.9],    // n4567183933 information=guidepost
    ['mast', 727.2, 1654.7],    // n9953436362 man_made=mast, height=9
    ['bench', 915.1, 1794.2],   // n13898763907 amenity=bench, backrest=no, material=wood
    ['rack', 1004.3, 1902.7],   // n13898761510 amenity=bicycle_parking (the saddle-holder kind)
    ['post', 1052.6, 1903.3],   // n12143630607 information=guidepost
    ['post', 996.4, 1926.7],    // n11212859690 information=guidepost
    ['board', 994.7, 1926.7],   // n12326896488 information=board
    ['bench', 990.3, 1958.7],   // n13898731598 amenity=bench, backrest=no, material=wood
    ['moto', 1002.6, 1905.8],   // n13898768932 amenity=motorcycle_parking (read 21. 12. 2026), 4 m on along the road: clear of the rack moved out past the barrier
  ];
  const WC = [992.7, 1919.1];   // w1311941691 building=yes, amenity=toilets: the house itself stands in def.bld, its doors and its plate here
  const CLEAR = { moto: 2.3, table: 1.8, post: 0.9, mast: 1.5, bench: 1.2, rack: 1.0, board: 1.2 };   // past the barrier (m)
  const ROOM = { moto: 3.4, table: 2.6, post: 1.2, mast: 2.0, bench: 1.6, rack: 3.2, board: 1.6 };    // the trees and the houses kept off (m)

  const WOOD = [0.56, 0.43, 0.29], WOOD_T = [0.63, 0.5, 0.34], WOOD_D = [0.42, 0.32, 0.22], PLATE = [0.74, 0.63, 0.45], PANEL = [0.8, 0.77, 0.68];
  const STEEL = [0.62, 0.64, 0.67], LINE = [0.9, 0.9, 0.88], MAST = [0.7, 0.71, 0.72], ANT = [0.86, 0.86, 0.84], TYRE = [0.17, 0.17, 0.18], SADDLE = [0.22, 0.22, 0.23];
  const FRAMES = [[0.82, 0.2, 0.16], [0.9, 0.9, 0.88], [0.22, 0.46, 0.8]];

  const near = (x, z) => { const n = vrNear(x, z); if (n.i < 0) return null; return { i: n.i, lat: n.lat, sd: n.lat >= 0 ? 1 : -1 }; };
  const bar = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  const hitB = (blds, x, z, r) => (blds || []).some((b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z;
    return Math.abs(dx * c + dz * s) < b.L / 2 + r && Math.abs(-dx * s + dz * c) < b.W / 2 + r; });

  let placed = null, wc = null;
  function place(blds) {
    const out = [];
    for (const [k, x0, z0] of ITEMS) {
      const n = near(x0, z0); if (!n) continue;
      const i = Math.min(T.N - 1, n.i + (k === 'moto' ? Math.round(4 / T.ds) : 0)), lim = bar(i, n.sd) + CLEAR[k]; let x = x0 + T.px[i] - T.px[n.i], z = z0 + T.pz[i] - T.pz[n.i];
      if (Math.abs(n.lat) < lim) { const d = n.sd * lim - n.lat; x += T.nx[i] * d; z += T.nz[i] * d; }
      const a = Math.atan2(T.tz[i], T.tx[i]), foot = k === 'rack' ? [-2.6, 0, 2.6] : k === 'moto' ? [-1.6, 0, 1.6] : [0];
      const hit = (px, pz) => foot.some((u) => hitB(blds, px + Math.cos(a) * u, pz + Math.sin(a) * u, 0.5));
      if (hit(x, z)) {   // (clear of a house: along the road first, up to 12 m, else farther out)
        let ok = false;
        for (let t = 1; t <= 12 && !ok; t++) for (const sg of [1, -1]) { const xx = x + T.tx[i] * sg * t, zz = z + T.tz[i] * sg * t; if (!hit(xx, zz)) { x = xx; z = zz; ok = true; break; } }
        for (let t = 0; t < 16 && !ok && hit(x, z); t++) { x += T.nx[i] * n.sd * 0.5; z += T.nz[i] * n.sd * 0.5; }
      }
      out.push({ k, x, z, a, sd: n.sd });
    }
    return out;
  }

  const basePre = LK.pre, base = LK.extra;
  LK.pre = function (o) {
    const r = basePre ? basePre.call(this, o) : undefined;
    if (!T) T = API.T; if (!T) return r;
    placed = place(o.blds); wc = (o.blds || []).find((b) => Math.hypot(b.x - WC[0], b.z - WC[1]) < 3) || null;
    for (const p of placed) o.exclPush(p.x, p.z, ROOM[p.k]);
    return r;
  };
  LK.extra = function (o) {
    const r = base ? base.call(this, o) : undefined;
    if (!T) T = API.T; if (!T) return r;
    const st = lay(o, placed || place(null));
    if (wc) st.wc = toilet(o.scen, wc);
    if (o.out) { if (o.out.izoard) o.out.izoard.roadside = st; else o.out.izoardRoadside = st; }
    return r;
  };

  function lay({ scen }, list) {
    const st = { table: 0, post: 0, mast: 0, bench: 0, rack: 0, board: 0, moto: 0, bikes: 0 };
    for (const p of list) {
      const { k, x, z, a, sd } = p, c = Math.cos(a), s = Math.sin(a), g = scen.get(x, z), y = caGround(x, z) - 0.04;
      const at = (u, v) => [x + c * u - s * v, z + s * u + c * v];   // (u along the road, v across it: +v the side of OpenStreetMap's +lat)
      st[k]++;
      if (k === 'table') {   // a plank top, a bench on each side, the two trestles
        box(g, x, y + 0.72, z, 1.9, 0.06, 0.78, a, WOOD, WOOD_T);
        for (const v of [-0.62, 0.62]) { const [bx, bz] = at(0, v); box(g, bx, y + 0.42, bz, 1.9, 0.05, 0.26, a, WOOD, WOOD_T); }
        for (const u of [-0.72, 0.72]) { const [lx, lz] = at(u, 0); box(g, lx, y, lz, 0.07, 0.72, 1.4, a, WOOD_D); }
      } else if (k === 'bench') {   // a plank seat on two legs, no backrest
        box(g, x, y + 0.42, z, 1.7, 0.07, 0.38, a, WOOD, WOOD_T);
        for (const u of [-0.64, 0.64]) { const [lx, lz] = at(u, 0); box(g, lx, y, lz, 0.08, 0.42, 0.34, a, WOOD_D); }
      } else if (k === 'post') {   // a wooden post, two or three blank plates pointing the ways
        box(g, x, y, z, 0.12, 2.3, 0.12, a, WOOD_D, WOOD_D);
        const np = 2 + (Math.round(x + z) & 1);
        for (let j = 0; j < np; j++) { const h = a + 0.4 + j * 2.1, ch = Math.cos(h), sh = Math.sin(h);
          box(g, x + ch * 0.37, y + 2.1 - j * 0.24, z + sh * 0.37, 0.62, 0.16, 0.035, h, PLATE, PLATE); }
      } else if (k === 'board') {   // two posts, a blank panel facing the road, a narrow roof of boards
        for (const u of [-0.75, 0.75]) { const [lx, lz] = at(u, 0); box(g, lx, y, lz, 0.1, 2.05, 0.1, a, WOOD_D, WOOD_D); }
        box(g, x, y + 0.9, z, 1.4, 0.95, 0.05, a, PANEL, WOOD_D);
        box(g, x, y + 2.03, z, 1.75, 0.06, 0.5, a, WOOD_D, WOOD);
      } else if (k === 'mast') {   // a steel pole of 9 m, three panel antennas near the top
        cyl(g, x, y, z, 0.22, 9, 8, MAST, MAST, 0.13);
        for (let j = 0; j < 3; j++) { const h = a + j * 2.094, ch = Math.cos(h), sh = Math.sin(h);
          box(g, x + ch * 0.34, y + 6.9, z + sh * 0.34, 0.3, 1.3, 0.1, h + Math.PI / 2, ANT, ANT); }
      } else if (k === 'moto') {   // three bays marked with white lines, across the road's line; two motorbikes on their side stands
        for (const u of [-1.65, -0.55, 0.55, 1.65]) { const e = [[u - 0.05, -1.1], [u + 0.05, -1.1], [u + 0.05, 1.1], [u - 0.05, 1.1]].map(([a1, b1]) => { const [lx, lz] = at(a1, b1); return [lx, caGround(lx, lz) + 0.05, lz]; });
          g.quadUp(e[0], e[1], e[2], e[3], [LINE, LINE, LINE, LINE]); }
        motorbike(g, at, -1.1, sd, FRAMES[0]); motorbike(g, at, 1.1, sd, FRAMES[2]);
      } else if (k === 'rack') {   // a steel bar ~1.1 m high on three posts, along the road
        const yb = y + 1.1;
        for (const u of [-2.4, 0, 2.4]) { const [px, pz] = at(u, 0); box(g, px, caGround(px, pz) - 0.04, pz, 0.06, yb - caGround(px, pz) + 0.04, 0.06, a, STEEL, STEEL); }
        const [ax, az] = at(-2.55, 0), [bx, bz] = at(2.55, 0); ouRod(g, [ax, yb, az], [bx, yb, bz], 0.03, STEEL, 4);
        if (BIKES_B) [-1.6, -0.25, 1.25].forEach((u, j) => { bike(g, at, u, sd, y, FRAMES[j]); st.bikes++; });
      }
    }
    return st;
  }

  // the toilets at the col: the house of def.bld (js/world-prelaz.js draws it: stone below, timber above), on its long side to the road two plank
  // doors in stone frames where a hut has windows, between them a blue plate with two figures (no letters)
  function toilet(scen, b) {
    const n = vrNear(b.x, b.z); if (n.i < 0) return null;
    const c = Math.cos(b.ang), s = Math.sin(b.ang), f = (T.px[n.i] - b.x) * -s + (T.pz[n.i] - b.z) * c >= 0 ? 1 : -1, g = scen.get(b.x, b.z);
    let hi = -1e9; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) hi = Math.max(hi, caGround(b.x + c * u * b.L / 2 - s * v * b.W / 2, b.z + s * u * b.L / 2 + c * v * b.W / 2));
    const put = (u, d, y, su, sy, sv, col, top) => { const v = f * (b.W / 2 + d); box(g, b.x + c * u - s * v, y, b.z + s * u + c * v, su, sy, sv, b.ang, col, top); };
    const BLUE = [0.14, 0.32, 0.62], WHITE = [0.94, 0.94, 0.92], FRAME = [0.7, 0.67, 0.61], DOOR = [0.36, 0.44, 0.33];
    for (const q of [-1, 1]) { const u = q * b.L * 0.28; put(u, 0.05, hi - 0.6, 1.5, 0.62, 0.7, FRAME); put(u, 0.05, hi, 1.36, 2.75, 0.2, FRAME); put(u, 0.1, hi + 0.02, 1.04, 2.2, 0.16, DOOR); }
    put(0, 0.06, hi + 1.55, 1.24, 1.24, 0.14, BLUE);
    for (const [u, w] of [[-0.28, 0.2], [0.28, 0.34]]) { put(u, 0.14, hi + 2.38, 0.17, 0.17, 0.04, WHITE); put(u, 0.14, hi + 1.95, w, 0.4, 0.04, WHITE); put(u, 0.14, hi + 1.65, 0.16, 0.3, 0.04, WHITE); }
    return [b.x, b.z];
  }

  // a parked motorbike (u along the road, its nose away from it), leaning on its side stand: generic, no marks
  function motorbike(g, at, u, sd, col) {
    const [gx, gz] = at(u, 0), y = caGround(gx, gz), P = (a, h, w) => { const [px, pz] = at(u + (w || 0) + h * 0.14, sd * a); return [px, y + h, pz]; };
    for (const a of [-0.72, 0.7]) for (let j = 0; j < 8; j++) { const t0 = j / 8 * 2 * Math.PI, t1 = (j + 1) / 8 * 2 * Math.PI, q0 = P(a + 0.27 * Math.cos(t0), 0.33 + 0.27 * Math.sin(t0)), q1 = P(a + 0.27 * Math.cos(t1), 0.33 + 0.27 * Math.sin(t1));
      ouRod(g, q0, q1, 0.06, TYRE, 3); }
    const R = (a0, h0, a1, h1, r, c1, n) => ouRod(g, P(a0, h0), P(a1, h1), r, c1, n || 4);
    R(-0.72, 0.33, -0.2, 0.5, 0.05, STEEL); R(0.7, 0.33, 0.42, 0.95, 0.045, STEEL); R(-0.25, 0.42, 0.28, 0.42, 0.19, STEEL, 6);   // (the swing arm, the fork, the engine)
    R(-0.12, 0.8, 0.4, 0.86, 0.17, col, 6); R(-0.78, 0.84, -0.12, 0.78, 0.11, SADDLE, 5); R(0.4, 0.86, 0.56, 0.72, 0.13, col, 5);   // (the tank, the seat, the headlight's cowl)
    ouRod(g, P(0.36, 1.02, -0.36), P(0.36, 1.02, 0.36), 0.025, SADDLE, 3); ouRod(g, P(-0.05, 0.35), P(-0.05, 0.02, 0.24), 0.02, STEEL, 3);
  }

  // a bicycle hung by the saddle on the bar (u along the bar), nose down ~15°: its front wheel on the ground, away from the road
  const PH = 0.26, CP = Math.cos(PH), SP = Math.sin(PH);
  function bike(g, at, u, sd, y, frame) {
    const P = (a, h) => { const a1 = a * CP + h * SP + 0.515, h1 = -a * SP + h * CP, [px, pz] = at(u, sd * a1); return [px, y + h1, pz]; };
    const W = (a, h) => { for (let j = 0; j < 10; j++) { const t0 = j / 10 * 2 * Math.PI, t1 = (j + 1) / 10 * 2 * Math.PI;   // (the tyre: a ring of ten rods)
      ouRod(g, P(a + 0.33 * Math.cos(t0), h + 0.33 * Math.sin(t0)), P(a + 0.33 * Math.cos(t1), h + 0.33 * Math.sin(t1)), 0.022, TYRE, 3); } };
    const R = (a0, h0, a1, h1, r, col) => ouRod(g, P(a0, h0), P(a1, h1), r, col, 3);
    W(-1.0, 0.34); W(0, 0.34);
    R(-1.0, 0.34, -0.6, 0.28, 0.018, frame); R(-0.6, 0.28, -0.75, 0.85, 0.022, frame); R(-1.0, 0.34, -0.75, 0.85, 0.015, frame);
    R(-0.6, 0.28, -0.14, 0.7, 0.025, frame); R(-0.75, 0.85, -0.12, 0.82, 0.022, frame); R(-0.12, 0.82, 0, 0.34, 0.018, frame);
    R(-0.75, 0.85, -0.78, 0.94, 0.014, SADDLE); R(-0.86, 0.95, -0.66, 0.95, 0.035, SADDLE); R(-0.12, 0.82, -0.08, 0.92, 0.016, frame);
    const hb = P(-0.08, 0.92), [ex, ez] = at(1, 0), [ox, oz] = at(0, 0), ux = (ex - ox) * 0.21, uz = (ez - oz) * 0.21;
    ouRod(g, [hb[0] - ux, hb[1], hb[2] - uz], [hb[0] + ux, hb[1], hb[2] + uz], 0.016, SADDLE, 3);
  }
})();
