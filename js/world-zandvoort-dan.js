/* =====================================================================================================================================
   WORLD — Zandvoort, Nizozemska: the race day (dan dirke) behind the fences, on js/world-zandvoort.js (World.ext.zandvoortDan; the
   builder's hook LK.extra wrapped once more, outermost: the circuit's own scenery and js/world-zandvoort-obcestje.js's paths and car parks
   are laid first, so this keeps clear of them; the crowds on the grass and the trees, laid after, keep clear of this).
   The circuit already has its grandstands, marshal posts, TV towers, recovery and the pits: here only what stands there in addition on a
   race day, at the places the sources give:
     - the dune edges along the outside fenced off for the race week (the nature area closed): runs of temporary site fence
       (galvanised mesh panels on their feet), 10 - 30 m past the barrier, where the ground is free;
     - a temporary bicycle parking at the OSM bicycle parking west of the main straight: rows of racks full of bicycles (the circuit
       asks its visitors to come by bicycle, train or shuttle bus);
     - the spectators' entrances at the OSM gates (site fence, lanes of steel crowd fences, stewards): the gates lie 100 - 600 m from the
       road, past the scenery's reach, so none is laid today (kept for when the scenery reaches them);
     - behind the grandstands: rows of portable toilets, food stalls under one-colour canopies, a plain white first-aid tent (no emblem);
     - stewards behind the stands and at the lanes. Very few spectators (a couple at each stall).
   Options (docs/vprasanja.md, »Zandvoort: dan dirke«; pictures in docs/slike/zandvoort-dan-dirke/): DAN 'a' (default: the above, the
   closest to the sources), 'b' (lighter: a shorter dune fence, the stewards and the toilets only), 'c' (fuller: twice the bicycles, the fan zone's
   big screen behind the banked last corner, LED info screens at the entrances, stalls behind every stand; the shuttle buses stop on
   the beach boulevard, too far to be seen). The address's ?zdan=a|b|c shows another for the pictures.
   No lettering, no emblems, no names. Everything is static scenery in the builder's chunks (no new material) at least 6 m past the
   barrier line: out of the cars' reach, nothing here collides. The people go into the builder's instanced crowd as staff. Own random stream.
   Sources: the bicycle parkings, the dune fences and the fan zone after public Dutch municipal and provincial documents (mobility plan,
   bicycle-parking rules) and a picture on Wikimedia Commons (»Zandvoort - 1 september 2025 (7).jpg«, CC BY-SA 4.0, seen only).
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-12-09 (the gates and the bicycle parkings); metres, origin =
   the finish line, x east, z south (tools/zandvoort/zandvoort.json's lat0/lon0).
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.zandvoort;
  if (!LK || typeof LK.extra !== 'function') return;

  const DAN = 'a';   // the option: 'a' (default, the sources), 'b' (lighter), 'c' (fuller); the user's choice in docs/vprasanja.md
  const opt = () => { try { const q = new URLSearchParams(location.search).get('zdan'); if (q === 'a' || q === 'b' || q === 'c') return q; } catch (_) { /* no address */ } return DAN; };

  // OSM (2026-12-09): the gates on the circuit's outline [x, z] and the bicycle parkings [x, z]
  const GATES = [[-205.4, 493.3], [-37.3, 591.3], [48.9, -353.7]];
  const BIKES = [[-167.2, 189.5]];

  const prev = LK.extra;
  LK.extra = function (o) { const st = prev(o) || {}; st.dan = World.ext.zandvoortDan.last = World.ext.zandvoortDan(o);
    // the shared edge files (js/world-chase-bt6.js, -bt34, -bt63) chained after this one read o.excluded when their own part runs: here they lay nothing, for
    // their flat angular patches on the raked sand and the lawns and their dark pointed cushions looked like paper and stones from the camera behind the
    // car (25. 12. 2026); the dunes' own marram, buckthorn, uncut grass and open sand stand instead (js/world-zandvoort.js zvDunes, colMod)
    o.excluded = () => true;
    return st; };   // (.last: what was laid, for the tests)

  World.ext.zandvoortDan = function (o) {
    const V = opt(), T = A.T, { scen, exclPush, excluded, CR, naCesti } = o, { box, cone, cyl, parkedCar, crowdPut, crAt, nrGround: gy, nrNear, nrSlope, rng } = A;
    const R = rng(4417), PI = Math.PI, L = T.len;
    const st = { opt: V, toilets: 0, stalls: 0, bikes: 0, fence: 0, lanes: 0, staff: 0, fans: 0, tents: 0, screens: 0 };
    const WHITE = [0.93, 0.93, 0.9], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], FOOT = [0.6, 0.6, 0.58], TYRE = [0.22, 0.22, 0.23];
    const HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08];
    const WC = [[0.24, 0.5, 0.7], [0.3, 0.58, 0.5], [0.56, 0.6, 0.64]];
    const TENTS = [[0.9, 0.9, 0.88], [0.96, 0.5, 0.1], [0.2, 0.42, 0.72], [0.92, 0.74, 0.2], [0.78, 0.2, 0.16]];   // canopies: one colour each
    const BIKE = [[0.24, 0.26, 0.3], [0.5, 0.2, 0.18], [0.2, 0.32, 0.5], [0.7, 0.7, 0.68], [0.3, 0.42, 0.34], [0.9, 0.9, 0.86], [0.56, 0.48, 0.36]];
    const FANS = [[1, 0.5, 0.08], [0.96, 0.6, 0.12], [0.95, 0.95, 0.95], [0.2, 0.45, 0.9]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const P11 = A.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    /* ---- the ground: free places ---- */
    const mine = [];   // own footprints [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const free = (x, z, r, slope) => { const n = nrNear(x, z); return n.i >= 0 && n.dd >= 6 + r && !excluded(x, z) && !(naCesti && naCesti(x, z, r)) && !taken(x, z, r) && nrSlope(x, z) <= (slope == null ? 0.22 : slope); };
    const claim = (x, z, r, crowd) => { mine.push([x, z, r]); exclPush(x, z, r); if (crowd !== false) CR.avoid(x, z, r); };
    // a local frame at (x, z) along the road there (u: the road's direction, v: away from it), turned by 'turn'
    const frame = (x, z, turn) => { const n = nrNear(x, z), i = n.i < 0 ? 0 : n.i, lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], sd = lat >= 0 ? 1 : -1;
      const a = Math.atan2(T.tz[i], T.tx[i]) + (turn || 0), c = Math.cos(a), s = Math.sin(a), ox = T.nx[i] * sd, oz = T.nz[i] * sd;
      return { x, z, a, c, s, ox, oz, at: (u, v) => [x + u * c + v * ox, z + u * s + v * oz] }; };
    // the point 'ex' past the barrier line on 'side' at s (s from the finish line)
    const pt = (s, side, ex) => { const q = crAt(((s % L) + L) % L), off = side * ((side > 0 ? q.br : q.bl) + ex); return [q.px + q.nx * off, q.pz + q.nz * off]; };
    // the nearest free place to (x, z) for radius r, in rings up to rMax
    const near = (x, z, r, rMax, slope) => { if (free(x, z, r, slope)) return [x, z]; for (let d = 3; d <= rMax; d += 3) for (let k = 0, n = Math.max(6, Math.round(d * 1.2)); k < n; k++) {
      const a = k / n * PI * 2 + d * 0.37, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (free(px, pz, r, slope)) return [px, pz]; } return null; };
    // a free place behind a stretch: from s0 to s1 on 'side', 'ex' from exA to exB past the barrier
    const behind = (s0, s1, side, exA, exB, r, slope) => { for (let ex = exA; ex <= exB; ex += 4) for (let s = s0; s <= s1; s += 4) { const [x, z] = pt(s, side, ex); if (own(x, z, s) && free(x, z, r, slope)) return [x, z]; } return null; };
    // is the road nearest to (x, z) the stretch at s itself (not another one close by: the Hugenholtz bend's outside runs into the paddock
    // behind the pits, where nothing of this belongs)
    const own = (x, z, s) => { const i = nrNear(x, z).i; if (i < 0) return false; const d = Math.abs(i * T.ds - (((s % L) + L) % L)); return Math.min(d, L - d) < 40; };

    // two faces of one flat quad (n: roughly its normal, [nx, nz])
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]], null, null); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]], null, null); };

    /* ---- the pieces ---- */
    const staff = (x, z, fx, fz, k) => { if (crowdPut(CR, x, gy(x, z), z, fx, fz, { col: k % 2 ? HIO : HIY, staff: true, pose: 0 }, 1)) st.staff++; };
    const fan = (x, z, fx, fz) => { if (crowdPut(CR, x, gy(x, z), z, fx, fz, { col: pick(FANS), staff: true, pose: R() < 0.5 ? 0 : 4 }, 1)) st.fans++; };
    // a site-fence panel: 3.5 m x 2 m of galvanised mesh, seen through (the builder's chain-link picture, one quad a panel, all of them in one mesh);
    // a post and a foot at each joint, one for the two panels that meet there
    const net = new A.GB(true); let joint = null, run = 0;
    const post = (x, z, y, r) => { const g = G(x, z); box(g, x, y - 0.02, z, 0.6, 0.14, 0.24, r + PI / 2, FOOT, null, true); box(g, x, y, z, 0.05, 2.05, 0.05, r, STEEL, null, true); };
    const panel = (x0, z0, x1, z1) => { const y0 = gy(x0, z0), y1 = gy(x1, z1), dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, r = Math.atan2(dz, dx);
      if (!joint || Math.hypot(joint[0] - x0, joint[1] - z0) > 0.05) { run = 0; post(x0, z0, y0, r); }
      const u0 = run / 1.4, u1 = (run += l) / 1.4;
      net.quadO([x0, y0 + 0.12, z0], [x1, y1 + 0.12, z1], [x1, y1 + 2.0, z1], [x0, y0 + 2.0, z0], [1, 1, 1], [(x0 + x1) / 2 - dz, y0 + 1, (z0 + z1) / 2 + dx], [[u0, 0], [u1, 0], [u1, 1.34], [u0, 1.34]]);
      post(x1, z1, y1, r); joint = [x1, z1]; };
    // a line of site fence along points, panel by panel (3.5 m)
    const siteFence = (pts) => { for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 3.5));
      for (let q = 0; q < n; q++) { const x0 = ax + (bx - ax) * q / n, z0 = az + (bz - az) * q / n, x1 = ax + (bx - ax) * (q + 1) / n, z1 = az + (bz - az) * (q + 1) / n;
        if (excluded((x0 + x1) / 2, (z0 + z1) / 2) || nrNear((x0 + x1) / 2, (z0 + z1) / 2).dd < 6) continue; panel(x0, z0, x1, z1); claim((x0 + x1) / 2, (z0 + z1) / 2, 1.2); st.fence++; } } };
    // a steel crowd fence: 2.5 m x 1.1 m of galvanised tube on two feet, along r
    const steel = P11('zapora', (x, z, r) => { const g = G(x, z), c = Math.cos(r), s = Math.sin(r), y = gy(x, z) - 0.03;   // P11
      box(g, x, y + 1.05, z, 2.5, 0.05, 0.05, r, STEEL, null, true); box(g, x, y + 0.18, z, 2.5, 0.05, 0.05, r, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, x + c * d, y, z + s * d, 0.05, 1.1, 0.05, r, STEEL, null, true); box(g, x + c * d * 0.8, y, z + s * d * 0.8, 0.06, 0.05, 0.6, r, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3, x0 = x + c * (d - 0.02), z0 = z + s * (d - 0.02), x1 = x + c * (d + 0.02), z1 = z + s * (d + 0.02);
        dq(g, [x0, y + 0.2, z0], [x1, y + 0.2, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [-s, c]); } });   // P11
    const toilet = P11('wc_kul', (x, z, r, col, dx, dz) => { const g = G(x, z), y = gy(x, z) - 0.03;   // portable toilet, its door towards (dx, dz)   // P11
      box(g, x, y, z, 1.15, 2.25, 1.15, r, col, null, true); box(g, x, y + 2.25, z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, x + dx * 0.58, y + 0.15, z + dz * 0.58, 0.72, 1.85, 0.04, r, lite(col, 1.25), null, true); });   // P11
    // a canopy w x d in one colour on four legs; a stall: a counter under it on the (dx, dz) side
    const canopy = P11('sotor', (x, z, r, col, w, d, counter, dx, dz) => { const g = G(x, z), c = Math.cos(r), s = Math.sin(r), y = gy(x, z) - 0.03, hw = w / 2 - 0.05, hd = d / 2 - 0.05;   // P11
      for (const [u, v] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]) box(g, x + u * c - v * s, y, z + u * s + v * c, 0.06, 2.2, 0.06, r, POLE, null, true);
      box(g, x, y + 2.15, z, w + 0.06, 0.3, d + 0.06, r, col, null, true); cone(g, x, y + 2.45, z, Math.hypot(w, d) / 2, 0.8, 4, col, lite(col, 1.1), r + PI / 4);
      if (counter) box(g, x + dx * (hd - 0.4), y, z + dz * (hd - 0.4), w - 0.4, 1.0, 0.6, r, WHITE, counter, true); });   // P11
    // a bicycle standing along v (two wheels, the frame, the bar)
    const bike = (g, x, z, r, col) => { const y = gy(x, z), c = Math.cos(r + PI / 2), s = Math.sin(r + PI / 2);
      for (const d of [-0.52, 0.52]) box(g, x + c * d, y, z + s * d, 0.66, 0.66, 0.04, r + PI / 2, TYRE, null, true);
      box(g, x, y + 0.5, z, 1.0, 0.07, 0.05, r + PI / 2, col, null, true); box(g, x + c * 0.48, y + 0.88, z + s * 0.48, 0.05, 0.05, 0.52, r + PI / 2, POLE, null, true); };
    // a block of racks: 'rows' rows of 'per' bicycles, 0.62 m apart, the rows 2.4 m apart; full to 'fill'
    const bikePark = (F, u0, v0, rows, per, fill) => { let n = 0;
      for (let rw = 0; rw < rows; rw++) { const v = v0 + rw * 2.4; let seg = 0;
        for (let k = 0; k < per; k++) { const [x, z] = F.at(u0 + k * 0.62, v); if (excluded(x, z) || taken(x, z, 0.4) || nrNear(x, z).dd < 7 || (naCesti && naCesti(x, z, 0.6)) || nrSlope(x, z) > 0.3) { seg = 0; continue; }
          const g = G(x, z); if (seg++ % 8 === 0) box(g, x + F.c * 2.2, gy(x, z), z + F.s * 2.2, 4.8, 0.32, 0.05, F.a, STEEL, null, true);   // the rack's rail
          if (R() < fill) { bike(g, x, z, F.a, pick(BIKE)); n++; } }
        const [ax, az] = F.at(u0, v), [bx, bz] = F.at(u0 + per * 0.62, v); for (let q = 0; q <= 4; q++) { const x = ax + (bx - ax) * q / 4, z = az + (bz - az) * q / 4; mine.push([x, z, 1.2]); exclPush(x, z, 1.4); CR.avoid(x, z, 1.2); } }
      st.bikes += n; return n; };
    // a screen with a plain face (no picture, no lettering) w x h, its bottom at 'lift', on legs, facing (fx, fz): the fan zone's big one
    // on two truss legs, the info screens of the walking routes on one concrete foot
    const screen = P11('trdno', (x, z, w, h, lift, fx, fz, big) => { const g = G(x, z), y = gy(x, z) - 0.03, r = Math.atan2(fz, fx) + PI / 2, c = Math.cos(r), s = Math.sin(r);   // P11
      if (big) for (const d of [-w / 2 + 0.4, w / 2 - 0.4]) box(g, x + c * d, y, z + s * d, 0.4, lift + 0.2, 0.4, r, STEEL, null, true);
      else box(g, x, y, z, 1.2, 0.5, 0.8, r, FOOT, null, true), box(g, x, y + 0.5, z, 0.16, lift - 0.5, 0.16, r, POLE, null, true);
      box(g, x - fx * 0.08, y + lift, z - fz * 0.08, w, h, 0.3, r, [0.3, 0.31, 0.33], null, false);
      dq(g, [x + fx * 0.09 + c * (w / 2 - 0.12), y + lift + 0.12, z + fz * 0.09 + s * (w / 2 - 0.12)], [x + fx * 0.09 - c * (w / 2 - 0.12), y + lift + 0.12, z + fz * 0.09 - s * (w / 2 - 0.12)],
        [x + fx * 0.09 - c * (w / 2 - 0.12), y + lift + h - 0.12, z + fz * 0.09 - s * (w / 2 - 0.12)], [x + fx * 0.09 + c * (w / 2 - 0.12), y + lift + h - 0.12, z + fz * 0.09 + s * (w / 2 - 0.12)],
        [0.36, 0.5, 0.62], [-fx, -fz]); st.screens++; });   // P11

    /* ---- the groups ---- */
    // an entrance at a gate (v: outwards, where the visitors come from): the site fence either side of it, four lanes of steel fences
    // outside it, stewards at the gate facing out, a toilet row inside
    const entrance = (gx, gz) => { const F = frame(gx, gz, 0), w = 9, rv = Math.atan2(F.oz, F.ox);
      siteFence([F.at(-w - 28, 0), F.at(-w, 0)]); siteFence([F.at(w, 0), F.at(w + 28, 0)]);
      for (let k = 0; k < 5; k++) for (let q = 0; q < 4; q++) { const [x, z] = F.at(-8 + k * 4, 2.2 + q * 2.6); if (!free(x, z, 0.4, 0.3)) continue; steel(x, z, rv); claim(x, z, 1.3); st.lanes++; }
      for (let k = 0; k < 4; k++) { const [x, z] = F.at(-6 + k * 4, 0.8); staff(x, z, F.ox, F.oz, k); }
      if (V === 'c') { const [x, z] = F.at(w + 2, 4); if (free(x, z, 0.8, 0.3)) { screen(x, z, 1.6, 1.0, 1.6, F.ox, F.oz, false); claim(x, z, 1); } }
      for (let u = w + 3, k = 0; u < w + 3 + 8 * 1.35 && k < 5; u += 1.35) { const [x, z] = F.at(u, -4); if (!free(x, z, 0.65, 0.3)) continue; toilet(x, z, F.a, WC[0], -F.ox, -F.oz); claim(x, z, 0.8); k++; st.toilets++; }
      return F; };
    // behind a grandstand: stalls in a row, toilets, the first-aid tent, stewards; a couple at each stall
    const rear = (s0, s1, side, nStalls, nWc, aid) => {
      const p = behind(s0, s1, side, 14, 56, 2.2); if (!p) return; const F = frame(p[0], p[1], 0);
      let u = 0;
      for (let k = 0, t = 0; t < nStalls && k < nStalls * 4; k++, u += 4.2) { const [x, z] = F.at(u, 0); if (!free(x, z, 2.2)) continue; claim(x, z, 2.3);
        const col = TENTS[(t + k) % TENTS.length]; canopy(x, z, F.a, col, 3, 3, col, -F.ox, -F.oz); st.stalls++; t++;
        if (V !== 'b') for (let q = 0; q < 2; q++) { const [fx, fz] = F.at(u - 0.6 + q * 1.2, -2.4 - R() * 0.8); fan(fx, fz, F.ox, F.oz); } }
      for (let k = 0, t = 0; t < nWc && k < nWc * 3; k++, u += 1.35) { const [x, z] = F.at(u + 2, 0.6); if (!free(x, z, 0.65, 0.3)) continue; toilet(x, z, F.a, WC[t % 2 ? 2 : 1], -F.ox, -F.oz); claim(x, z, 0.8); st.toilets++; t++; }
      if (aid) { const [x, z] = F.at(u + 6, 1), q = free(x, z, 3) ? [x, z] : near(x, z, 3, 24); if (q) { canopy(q[0], q[1], F.a, WHITE, 6, 4, null, 0, 0); claim(q[0], q[1], 3.4); st.tents++;
        staff(q[0] + F.ox * -2.6, q[1] + F.oz * -2.6, -F.ox, -F.oz, 1); } }
      for (let k = 0; k < 2; k++) { const [x, z] = F.at(-3 + k * 1.2, -3.2); staff(x, z, -F.ox, -F.oz, k); }
    };

    const nB = V === 'c' ? 2 : 1;
    if (V !== 'b') for (const [bx, bz] of BIKES) { const q = near(bx, bz, 4, 30, 0.3); if (!q) continue; const F = frame(q[0], q[1], 0); bikePark(F, -14, 0, 3 * nB, 46, 0.8); staff(q[0] - F.ox * 1.5, q[1] - F.oz * 1.5, F.ox, F.oz, 0); }
    for (const [gx, gz] of GATES) { const q = near(gx, gz, 3, 24, 0.3); if (!q) continue; const F = entrance(q[0], q[1]);
      if (V !== 'b') { const [bx, bz] = F.at(-34, 6); const p = near(bx, bz, 4, 24, 0.3); if (p) bikePark(frame(p[0], p[1], 0), -10, 0, 2 * nB, 32, 0.75); } }
    // the dunes: the paths and the dune edges along the outside fenced off with site fence for the race week (the nature area closed), a line
    // 'ex' past the barrier, panel by panel where the ground is free, in runs of at least 5 panels; not behind the stands
    const dunes = (s0, s1, side, ex) => { let run = [];
      const flush = () => { if (run.length >= 6) siteFence(run); run = []; };
      for (let s = s0; s <= s1; s += 3.5) { const [x, z] = pt(s, side, ex); if (own(x, z, s) && free(x, z, 1.2, 0.35)) run.push([x, z]); else flush(); } flush(); };
    // (ex: as near as the ground lets, 10 - 30 m past the barrier, the same for the whole stretch so the line runs along the road)
    const dunesNear = (s0, s1, side) => { let best = 0, bx = 10; for (let ex = 10; ex <= 30; ex += 4) { let n = 0; for (let s = s0; s <= s1; s += 7) { const [x, z] = pt(s, side, ex); if (own(x, z, s) && free(x, z, 1.2, 0.35)) n++; }
      if (n > best * 1.3) { best = n; bx = ex; } } dunes(s0, s1, side, bx); };
    if (V !== 'b') { dunesNear(500, 760, -1); dunesNear(1000, 1500, -1); dunesNear(1900, 2500, -1); dunesNear(2900, 3600, -1); }
    else dunesNear(1000, 1500, -1);
    // the grandstands (def.stands): the main stand opposite the pits, the dunes outside the hairpin, the banked last corner (behind the stand on the banked
    // left, def.stands' 790 - 860, lies the paddock: nothing there)
    rear(L - 45, L + 40, -1, V === 'b' ? 0 : 4, 6, true);
    rear(330, 420, -1, V === 'b' ? 0 : 2, 4, V !== 'b');
    rear(3710, 3790, -1, V === 'b' ? 0 : 3, 5, V === 'c');
    // (c) the fan zone behind the banked last corner: a big screen facing the track's side, a loose crowd in front of it
    if (V === 'c') { const p = behind(3700, 3820, -1, 34, 70, 5); if (p) { const F = frame(p[0], p[1], 0); screen(p[0], p[1], 8, 4.5, 2.6, -F.ox, -F.oz, true); claim(p[0], p[1], 5);
      for (let k = 0; k < 10; k++) { const [x, z] = F.at((R() - 0.5) * 12, -8 - R() * 8); if (free(x, z, 0.3)) fan(x, z, F.ox, F.oz); } } }
    if (!net.empty && o.tex && o.tex.fence) {
      const m = new THREE.Mesh(net.geometry(), new THREE.MeshLambertMaterial({ map: o.tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }));
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'siteFence'; o.root.add(m);
    }
    return st;
  };
})();
