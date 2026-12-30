/* =========================================================================
   WORLD — Silkeborg, Danska (theme 'silkeborg'): the circuit on the heath at Skellerup east of Silkeborg (Jutland), its own parts on the
   shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.silkeborg) goes on API.rbLook;
   World.ext.silkeborg builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A1), the track: docs/proge/silkeborg.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.fl): the trees of the Danish plantations (Norway spruce, Scots pine, silver
   birch: js/world-harju.js's hjTreeGeo), blocks of one kind as they were planted, low pines and birches on the heath; the heather in bloom
   and the sand round the circuit in the ground's colours (def.sk.sand: OSM natural=sand); the three burial mounds of the Bronze Age by
   the circuit (def.sk.mounds), the buildings round it and its fences (def.sk.bld, def.sk.fence: OpenStreetMap); the circuit's asphalt off
   the lap (def.sk.pads: the short cuts of its other layouts, LK.pads), the dirt tracks and paths round it (def.sk.poti) and the open gate
   on the side road (def.sk.vrata; OpenStreetMap: tools/silkeborg/okolica.py); the car parks behind the pits with a race day's cars
   (def.sk.park), the lattice mast (def.sk.jambor), the row of trees (def.sk.drevored), the grass beyond the mown ground (def.sk.trava)
   longer and drier; the Danish flag among the fans' flags. Only
   place names on its boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, TAU, box, clamp, lerp, nrGround, nrLCf, rng, sstep } = API;
  // the text boards: place names (the town, the villages round the circuit, the river, the region, the country), the grandstands' names
  // (def.stands: the villages they look towards) and the start line's
  const SK_BAN = [['SILKEBORG', '#b8102c', '#fff', '#fff'], ['JYLLAND', '#1d3f6e', '#fff', '#f2c21a'], ['START · MÅL', '#16181c', '#fff', '#c8102e'], ['DANMARK', '#c8102e', '#fff', '#fff'],
    ['SKELLERUP', '#1d3f6e', '#fff', '#c8102e'], ['HÅRUP', '#1d3f6e', '#fff', '#c8102e'], ['GUDENÅ', '#245a3a', '#fff', '#fff'], ['RESENBRO', '#1d3f6e', '#fff', '#f2c21a']];
  const SK_AT = { num: 0, brake: 0, ban: 3, rbr: 3, spielberg: 4 };   // atlas cells: the braking boards (no turn numbers), the banners
  const SK_SHIRTS = [[0.78, 0.1, 0.16], [0.95, 0.95, 0.93], [0.12, 0.18, 0.36], [0.4, 0.42, 0.46], [0.8, 0.12, 0.18], [0.14, 0.14, 0.16], [0.95, 0.78, 0.12], [0.2, 0.48, 0.3],
    [0.3, 0.55, 0.85], [0.92, 0.92, 0.9], [0.56, 0.44, 0.32], [0.86, 0.32, 0.12]];   // the fans' shirts at the end of the summer: red and white, navy, grey and black, a few bright ones
  const DRY = 0.8;   // how much drier the unmown grass is than the mown (0 the same; an estimate)
  let SAND = () => 0;   // (the sand's mask of the build under way: colMod makes it, the verges use it)
  let STRIP = null;   // (the drawn sand strips of the build under way, [left, right] per sample: sandTraps makes them)
  const onStrip = (x, z) => { const T = API.T; if (!STRIP || !T) return false; const i = T.nearestIdx(x, z), o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], q = STRIP[o > 0 ? 1 : 0][i], d = Math.abs(o); return !!q && d > q[0] - 0.4 && d < q[1] + 0.4; };
  API.skSand = (x, z) => onStrip(x, z) ? 1 : SAND(x, z);   // (the sand for the roadside tufts of js/world-chase-bt47.js and bt69: nothing grows on it; the mask's 4 m cells alone left tufts on the narrow strips)
  const SK_SANDC = [2.1, 1.46, 2.3];   // (the sand's colour over the grass picture: pale, not green, so the grass shader leaves it)
  const SOIL = [1.85, 1.3, 1.6];   // (dry, thin grass with the sandy soil showing: the run-offs past OSM's sand; an estimate)
  const NJIVE = [[1.75, 1.36, 1.5], [0.95, 1.05, 0.85], [1.6, 1.28, 1.35]];   // (OSM's fields, landuse=farmland, at the end of the summer: stubble after the harvest, a green crop, stubble; OSM has no crops: estimates)
  const SK_PADK = [0.9, 0.74];   // (the asphalt off the lap: the circuit's own a little paler than the lap, the service roads worn grey)
  // is (x, z) on one of the lines ([[kind, half width, [x, z, ...]], ...]), m metres wider: the lines' own boxes first
  function onLines(L) {
    const Q = (L || []).map(([, hw, p]) => { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); } return { hw, p, x0, z0, x1, z1 }; });
    return (x, z, m) => Q.some(({ hw, p, x0, z0, x1, z1 }) => {
      const r = hw + m; if (x < x0 - r || x > x1 + r || z < z0 - r || z > z1 + r) return false;
      for (let k = 2; k < p.length; k += 2) { const ax = p[k - 2], az = p[k - 1], dx = p[k] - ax, dz = p[k + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < r) return true; }
      return false;
    });
  }
  // a line of points [x, z, half width] with its corners rounded (each cut twice, by up to 6 m): a ribbon's inner edge stays smooth round OSM's nodes
  const rounded = (p) => {
    for (let t = 0; t < 2; t++) { const q = [p[0]], n = p.length;
      for (let k = 1; k + 1 < n; k++) for (const j of [k - 1, k + 1]) { const a = p[k], b = p[j], u = Math.min(0.25, 6 / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1)); q.push(a.map((v, i) => v + (b[i] - v) * u)); }
      q.push(p[n - 1]); p = q; }
    return p;
  };
  // the asphalt off the lap ([[kind, half width, [x, z, ...]], ...]) as LK.pads' ribbons: the pieces of a kind that meet end to end run on as one,
  // so there is no notch at the join; where a narrower one meets a wider one it widens to it over 15 m
  function ribbons(L) {
    const S = 15, same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5, end = (p) => p[p.length - 1];
    let Q = L.map(([kind, hw, p]) => { const o = []; for (let k = 0; k < p.length; k += 2) o.push([p[k], p[k + 1], hw]); return { kind, hw, p: o }; });
    const widen = (p, w) => { const [a, b] = p, d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(1, S / d); return [[a[0], a[1], w], ...(t < 1 ? [[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2]]] : []), ...p.slice(1)]; };
    Q = Q.map(({ kind, hw, p }, i) => {
      for (let e = 0; e < 2; e++) { const w = Math.max(hw, ...Q.filter((q, j) => j !== i && q.kind === kind && (same(q.p[0], p[0]) || same(end(q.p), p[0]))).map(q => q.hw)); if (w > hw) p = widen(p, w); p = p.slice().reverse(); }
      return { kind, p };
    });
    for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) {
      const a = Q[i], b = Q[j]; if (a.kind !== b.kind) continue;
      if (same(a.p[0], b.p[0]) || same(a.p[0], end(b.p))) a.p.reverse();
      if (!same(end(a.p), b.p[0])) { if (!same(end(a.p), end(b.p))) continue; b.p.reverse(); }
      a.p = a.p.concat(b.p.slice(1)); Q.splice(j, 1); j = i;
    }
    return Q.map(({ kind, p }) => {
      if (p.length > 3 && same(p[0], end(p))) {   // (a ring: its seam in the middle of its longest straight, not in a corner)
        const n = p.length - 1; let m = 0, D = 0; for (let k = 0; k < n; k++) { const d = Math.hypot(p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1]); if (d > D) { D = d; m = k; } }
        const c = p[m].map((v, i) => (v + p[m + 1][i]) / 2); p = [c, ...p.slice(m + 1, n), ...p.slice(0, m + 1), c];
      }
      p = rounded(p);
      { const T = API.T, q = [p[0]];   // (by the lap a point every 0.7 m: the builder drops a row that is all over the road, and with one every 3 m the asphalt ended up to 3 m short of the edge, cut square)
        for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.7);
          let on = false; for (let j = 1; j <= n; j++) { const c = a.map((v, i) => lerp(v, b[i], j / n)), i = T.nearestIdx(c[0], c[1]), d = Math.abs((c[0] - T.px[i]) * T.nx[i] + (c[1] - T.pz[i]) * T.nz[i]), was = on; on = d < T.w + 5 && d > T.w - c[2] - 3;
            if (on || was || j === n) q.push(c); } }
        p = q; }
      return { p: p.flatMap(q => [q[0], q[1]]), w: p.map(q => q[2]), hw: Math.max(...p.map(q => q[2])), k: SK_PADK[kind] };
    });
  }
  const nordic = (f, c, u0, u1, v0, v1) => ({ grid: [[0, u0, u1, 1], [0, v0, v1, 1], [[f, c, f], [c, c, c], [f, c, f]]] });   // (a Nordic cross: World.flagMesh's grid, the cross c from u0 to u1 along the flag (0 at the pole) and from v0 to v1 down it, the field f)
  const DK = nordic([0.78, 0.06, 0.16], [0.95, 0.95, 0.94], 12 / 37, 16 / 37, 12 / 28, 16 / 28);   // the Danish flag: a white Nordic cross on red

  const IGLICE = [1.12, 0.68, 1.05], MAH = [0.8, 0.78, 0.7];   // (multiples of the grass picture's colour: the needle litter and the moss under the plantations; estimates)
  // the sand round the circuit (def.sk.sand: OSM outlines) as a soft mask, 4 m cells: 0 outside .. 1 inside, a cell's blur at the edges;
  // the heath by the lap (def.sk.resa: OSM's natural=heath) the same way: its own edge, finer than the land cover's 16 m cells
  const skSand = (def) => skMask((def.sk && def.sk.sand) || []), skHeath = (def) => skMask((def.sk && def.sk.resa) || []);
  function skMask(polys) {
    if (!polys.length) return () => 0;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const p of polys) for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); }
    const C = 4; x0 -= 2 * C; z0 -= 2 * C; const nx = Math.ceil((x1 - x0) / C) + 3, nz = Math.ceil((z1 - z0) / C) + 3, M = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) {   // (scanlines: each outline even-odd across the row through the cells' centres)
      const z = z0 + (j + 0.5) * C;
      for (const p of polys) {
        const xs = []; for (let k = 0, n = p.length; k < n; k += 2) { const ax = p[k], az = p[k + 1], bx = p[(k + 2) % n], bz = p[(k + 3) % n]; if ((az > z) !== (bz > z)) xs.push(ax + (z - az) * (bx - ax) / (bz - az)); }
        xs.sort((a, b) => a - b);
        for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil((xs[q] - x0) / C - 0.5)); i < nx && x0 + (i + 0.5) * C < xs[q + 1]; i++) M[j * nx + i] = 1;
      }
    }
    const B = new Float32Array(nx * nz);   // (a 3 x 3 blur: soft edges between the sand and the grass)
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { let s = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) s += M[(j + b) * nx + i + a]; B[j * nx + i] = s / 9; }
    return (x, z) => { const fx = (x - x0) / C - 0.5, fz = (z - z0) / C - 0.5, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return 0;
      const u = fx - i, v = fz - j, k = j * nx + i; return (B[k] * (1 - u) + B[k + 1] * u) * (1 - v) + (B[k + nx] * (1 - u) + B[k + nx + 1] * u) * v; };
  }

  // the trees (LK.woods, on the builder's land cover: 0 open, 1 the plantations, 2 the heath, 3 built-up): unit trees of js/world-harju.js
  // (0 Norway spruce, 1 Scots pine, 2 silver birch; 3-5 the plainer ones far from the road); the plantations in blocks of one kind (the
  // noise), a birch here and there; on the heath low pines and birches seeded in it, lone ones on the open land and round the buildings
  // a bush of the scrub (unit height and width 1): three clumps of willow and young birch leaves, one clump far from the road (36 / 12 vertices)
  function skBushGeo(far) {
    const b = new API.AB(), R = rng(far ? 5273 : 5261);
    for (const [x, y, z, r, sy, c] of far ? [[0, 0.46, 0, 0.47, 1.08, [0.2, 0.3, 0.13]]] : [[0.02, 0.52, 0, 0.38, 1.2, [0.2, 0.3, 0.13]], [0.24, 0.36, 0.13, 0.26, 1.25, [0.25, 0.34, 0.14]], [-0.22, 0.38, -0.15, 0.28, 1.2, [0.17, 0.27, 0.12]]])
      API.aPuff(b, x, y, z, r, sy, c, R, 0.3, 0.55, 1.12, -0.5);
    return b.geometry();
  }
  const SK_WOODS = {
    n: 4, geo: (k) => (k % 4 === 3 ? skBushGeo(k >= 4) : API.hjTreeGeo(k % 4, k >= 4)), cr: [0.26, 0.33, 0.3, 0.5], p: [0.014, 0.9, 0.1, 0.03],
    at() {   // the scrub by the lap (def.sk.grm: OSM's natural=scrub outlines): bushes 1.3-3 m high in them, close together, thinner far from the road; not inside the barriers
      const sk = API.T.def.sk || {}, R = rng(7723), out = [];
      for (const f of sk.grm || []) {
        let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let k = 0; k < f.length; k += 2) { x0 = Math.min(x0, f[k]); x1 = Math.max(x1, f[k]); z0 = Math.min(z0, f[k + 1]); z1 = Math.max(z1, f[k + 1]); }
        const inside = (x, z) => { let c = false; for (let k = 0, n = f.length; k < n; k += 2) { const ax = f[k], az = f[k + 1], bx = f[(k + 2) % n], bz = f[(k + 3) % n]; if ((az > z) !== (bz > z) && x < ax + (z - az) * (bx - ax) / (bz - az)) c = !c; } return c; };
        for (let zz = z0; zz < z1; zz += 3.3) for (let xx = x0; xx < x1; xx += 3.3) {
          const x = xx + (R() - 0.5) * 3, z = zz + (R() - 0.5) * 3, r = R(), r2 = R(), r3 = R();
          if (!inside(x, z)) continue;
          const nn = API.nrNear(x, z), rd = nn.i < 0 ? 999 : nn.d; if (rd > 105 || (nn.i >= 0 && nn.dd < 2.5) || r > lerp(0.82, 0.3, sstep(45, 105, rd))) continue;
          const h = 1.3 + r2 * 1.7; out.push([x, z, 3, h, h * (1.4 + r3 * 0.7)]);
        }
      }
      for (const f of sk.drevored || []) for (let k = 2; k < f.length; k += 2) {   // the row of trees by the car parks (natural=tree_row; no species in OSM: birches, every 8 m, estimates)
        const dx = f[k] - f[k - 2], dz = f[k + 1] - f[k - 1], n = Math.max(1, Math.round(Math.hypot(dx, dz) / 8));
        for (let q = 0; q < n; q++) { const h = 8 + R() * 3; out.push([f[k - 2] + dx * (q + 0.5) / n, f[k - 1] + dz * (q + 0.5) / n, 2, h, h * 0.62]); }
      }
      // the edge of the plantations (the land cover's, as OSM's landuse=forest): young pines and birches seeded in it, 2-5 m high, in loose
      // groups before the tall trunks (their places inside the edge, sizes and kinds are estimates)
      const E = rng(4421), P = API.NR, heath = skHeath(API.T.def), tar = onLines(sk.pads), G = 3.6, seen = new Set(), T = API.T;
      for (let i = 0; i < T.N; i += 2) for (const s of [-1, 1]) for (let o = 4; o < 60; o += 3) {
        const d = s * ((s > 0 ? T.br : T.bl)[i] + o), u = Math.round((T.px[i] + T.nx[i] * d) / G), v = Math.round((T.pz[i] + T.nz[i] * d) / G), key = u + ',' + v; if (seen.has(key)) continue; seen.add(key);
        const x = u * G + (E() - 0.5) * 3, z = v * G + (E() - 0.5) * 3, r = E(), r2 = E(), r3 = E(), f = nrLCf(x, z, 1);
        if (f < 0.3 || f > 0.72 || r > 0.75 * sstep(0.36, 0.54, P.n3(x * 1.7 + 60, z * 1.7 + 25))) continue;
        const nn = API.nrNear(x, z); if (nn.i < 0 || nn.dd < 3.5 || SAND(x, z) > 0.2 || heath(x, z) > 0.4 || tar(x, z, 1)) continue;
        const h = 2 + r2 * 3; out.push([x, z, r3 < 0.55 ? 1 : 2, h, h * (0.6 + r3 * 0.2)]);
      }
      return out;
    },
    pick(cl, R, far, x, z) {
      const P = API.NR, r = R(), r2 = R(); let sp, h;
      if (cl === 1) { const blk = P.n1(x * 0.7 + 410, z * 0.7 - 230); sp = r < 0.1 ? 2 : blk < 0.44 ? 0 : 1; h = sp === 0 ? 15 + r2 * 7 : sp === 1 ? 13 + r2 * 6 : 11 + r2 * 4; }
      else if (cl === 2) { sp = r < 0.62 ? 1 : 2; h = 3.5 + r2 * 4.5; }
      else { sp = r < 0.45 ? 1 : 2; h = 7 + r2 * 6; }
      if (far) h *= 1.08;
      return [sp, h, h * (sp === 0 ? 0.46 + r2 * 0.12 : sp === 1 ? 0.6 + r2 * 0.22 : 0.58 + r2 * 0.2)];
    },
  };

  // a building on its OSM outline (L along rot, W across, h m to the ridge; OSM has neither roofs nor doors: estimates, docs/proge/silkeborg.md):
  // a gable roof along its length with eaves and a fascia, a dark plinth, a door and windows with pale frames; over 6 m high a hall of
  // upright sheets (every second one a shade darker) with roller doors and a strip of windows under the eaves. All in the scenery's chunks: no draws of its own
  function house(g, x, y, z, L, W, rot, h, wc, rc) {
    const c = Math.cos(rot), s = Math.sin(rot), hall = h > 6, P = (a, u, b) => [x + a * c - b * s, y + u, z + a * s + b * c], A = L / 2, B = W / 2, I = P(0, 1, 0), mul = (v, k) => v.map(q => q * k);
    const ev = h - Math.min(hall ? 0.9 : h * 0.3, W * 0.22), ov = hall ? 0.25 : 0.4, sl = (h - ev) / B, yo = ev - ov * sl, DARK = [0.13, 0.15, 0.17], TRIM = mul(rc, 0.7);
    const T = API.T, i = T.nearestIdx(x, z), front = (T.px[i] - x) * -s + (T.pz[i] - z) * c > 0 ? 1 : -1;   // (the doors on the long side that faces the circuit)
    const wall = (k, a0, a1, u0, u1, col, out) => {   // a piece of a wall: k 0 / 1 the long sides (b = -B / B), 2 / 3 the gable ends (a = -A / A), out m before it
      const q = k < 2 ? (a, u) => P(a, u, (k ? 1 : -1) * (B + out)) : (b, u) => P((k > 2 ? 1 : -1) * (A + out), u, b); g.quadO(q(a0, u0), q(a1, u0), q(a1, u1), q(a0, u1), col, I); };
    const PL = hall ? 0.5 : 0.25;
    for (let k = 0; k < 4; k++) {
      const H = k < 2 ? A : B; wall(k, -H, H, -0.4, PL, [0.36, 0.36, 0.35], 0.03);
      if (hall) { const n = Math.round(2 * H / 2.4); for (let j = 0; j < n; j++) wall(k, lerp(-H, H, j / n), lerp(-H, H, (j + 1) / n), PL, ev, mul(wc, j % 2 ? 0.9 : 1), 0); } else wall(k, -H, H, PL, ev, wc, 0);
    }
    for (const e of [-1, 1]) g.triO(P(e * A, ev, -B), P(e * A, ev, B), P(e * A, h, 0), wc, I);   // the gables
    for (const e of [-1, 1]) {   // the roof's two slopes over the eaves, their fascia, their edges on the gables
      const r0 = P(-A - ov, h, 0), r1 = P(A + ov, h, 0), e0 = P(-A - ov, yo, e * (B + ov)), e1 = P(A + ov, yo, e * (B + ov)), dn = (p, d) => [p[0], p[1] - d, p[2]];
      g.quadO(r0, r1, e1, e0, mul(rc, e > 0 ? 1 : 0.94), I); g.quadO(e0, e1, dn(e1, 0.22), dn(e0, 0.22), TRIM, I);
      g.quadO(r0, e0, dn(e0, 0.22), dn(r0, 0.22), TRIM, I); g.quadO(r1, e1, dn(e1, 0.22), dn(r1, 0.22), TRIM, I);
    }
    const f = front > 0 ? 1 : 0, open = (k, m, w, u0, u1, col, fr) => { wall(k, m - w / 2 - 0.1, m + w / 2 + 0.1, u0 - (u0 > 0.3 ? 0.1 : 0), u1 + 0.1, fr, 0.06); wall(k, m - w / 2, m + w / 2, u0, u1, col, 0.12); };
    if (hall) {
      const n = Math.max(2, Math.floor(L / 10)); for (let j = 0; j < n; j++) open(f, lerp(-A, A, (j + 0.5) / n), 4, 0.05, 4.2, [0.5, 0.52, 0.53], DARK);   // the roller doors
      for (const k of [0, 1]) wall(k, -A + 1, A - 1, ev - 1.3, ev - 0.5, [0.2, 0.25, 0.29], 0.05);
      open(3, 0, 1.1, 0.05, 2.2, DARK, [0.6, 0.6, 0.6]); return;
    }
    const FR = [0.78, 0.78, 0.76], GL = [0.17, 0.21, 0.25], top = Math.min(2.15, ev - 0.22), n = Math.max(1, Math.floor(L / 3.2)), dj = Math.floor(n / 2);
    if (L * W < 30) open(f, 0, Math.min(2.2, L * 0.4), 0.05, top, mul(rc, 0.9), FR);   // a shed: one wide door
    else for (let j = 0; j < n; j++) { const m = lerp(-A, A, (j + 0.5) / n); if (j === dj) open(f, m, 1, 0.05, top, DARK, FR); else open(f, m, 1.3, 1, top, GL, FR); open(1 - f, m, 1.3, 1, top, GL, FR); }
    if (L * W >= 30) for (const k of [2, 3]) open(k, 0, 1.2, 1, top, GL, FR);
  }

  // a lattice mast (OSM man_made=mast, tower:construction=lattice): three legs drawing together to the top, braced on every side, galvanised
  function mast(g, x, y, z, H) {
    const C = [0.62, 0.64, 0.66], N = 12, leg = (u, k) => { const r = lerp(1.7, 0.45, u), a = k / 3 * TAU + 0.4; return [x + Math.cos(a) * r, y - 0.3 + u * H, z + Math.sin(a) * r]; };
    const bar = (a, b, w) => {   // a bar: two strips crossed along it, so it has a width from every side
      const d = [b[0] - a[0], b[2] - a[2]], l = Math.hypot(d[0], d[1]), px = l > 0.3 ? -d[1] / l : 1, pz = l > 0.3 ? d[0] / l : 0;
      for (const v of l > 0.3 * Math.abs(b[1] - a[1]) ? [[px * w, 0, pz * w], [0, w, 0]] : [[w, 0, 0], [0, 0, w]]) {
        const q = (p, e) => [p[0] + v[0] * e, p[1] + v[1] * e, p[2] + v[2] * e], n = v[1] ? [px, 0, pz] : l > 0.3 ? [0, 1, 0] : [v[2], 0, v[0]];
        for (const e of [-9, 9]) g.quadO(q(a, -1), q(a, 1), q(b, 1), q(b, -1), C, [(a[0] + b[0]) / 2 + n[0] * e, (a[1] + b[1]) / 2 + n[1] * e, (a[2] + b[2]) / 2 + n[2] * e]); } };
    for (let k = 0; k < 3; k++) for (let j = 0; j < N; j++) { const u0 = j / N, u1 = (j + 1) / N; bar(leg(u0, k), leg(u1, k), 0.09); bar(leg(j % 2 ? u1 : u0, k), leg(j % 2 ? u0 : u1, (k + 1) % 3), 0.045); }
    box(g, x, y - 0.3, z, 4, 0.6, 4, 0.4, [0.66, 0.65, 0.62]);   // its concrete foot
    for (const [h, a] of [[0.95, 0], [0.95, 2.1], [0.95, 4.2], [0.8, 1]]) box(g, x + Math.cos(a) * 0.8, y + H * h - 1, z + Math.sin(a) * 0.8, 0.3, 2, 0.3, a, [0.86, 0.87, 0.87]);   // the aerials: pale panels, no marks
  }

  // the car parks and the paddock behind the pits (def.sk.park, OSM's amenity=parking outlines): gravel like the road to them (way 102146049,
  // surface=gravel; the car parks themselves have none in OSM), in the mesh of the dirt tracks (no draw of its own), following the ground: the
  // outline's triangles halved along their longest side down to 7 m. Not on the lap, the side road or the shared builder's pit asphalt and garages
  function carParks(ctx, pg, st) {
    const { scen, exclPush, naCesti } = ctx, T = API.T, R = rng(6047), polys = T.def.sk && T.def.sk.park || [], lk = API.rbLook.silkeborg.pitBox; st.park = 0; st.cars = 0;
    const pos = (x, z) => { const i = T.nearestIdx(x, z), o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; let q = ((i * T.ds - T.startS) % T.len + T.len) % T.len; if (q > T.len / 2) q -= T.len; return { q, o, i, d: Math.abs(o) - (o > 0 ? T.br[i] : T.bl[i]) }; };
    const apron = (p, m) => p.o > 0 && p.q > lk[0] - 20 + m && p.q < lk[1] + 60 - m && p.o < 40 - m;   // (the pit asphalt and the garages: LK.pitBox, js/world-rbring.js)
    for (const f of polys) {
      const V = [], id = new Map(), row = [], P = []; for (let k = 0; k < f.length; k += 2) P.push(new THREE.Vector2(f[k], f[k + 1]));
      const vert = (x, z) => { const k = x.toFixed(2) + ',' + z.toFixed(2); if (!id.has(k)) { id.set(k, V.length); V.push([x, z, pos(x, z)]); } return id.get(k); };
      const put = (a, b, c) => {
        const A = V[a], B = V[b], D = V[c], l = [[A, B], [B, D], [D, A]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1])), m = l.indexOf(Math.max(...l));
        if (l[m] > 7) { const t = [a, b, c], p = t[m], q = t[(m + 1) % 3], o = t[(m + 2) % 3], h = vert((V[p][0] + V[q][0]) / 2, (V[p][1] + V[q][1]) / 2); put(p, h, o); put(h, q, o); return; }
        const W = [A, B, D]; if (W.some(w => w[2].d < 1.2 || (naCesti && naCesti(w[0], w[1], 0))) || W.every(w => apron(w[2], 0))) return;
        for (const w of [a, b, c]) if (row[w] == null) { const [x, z] = V[w], k = 0.92 + 0.14 * API.NR.n3(x * 1.1, z * 1.1 + 30) - 0.1 * API.NR.n1(x * 2, z * 2 + 9); row[w] = pg.row([[x, nrGround(x, z) + 0.12, z]], [[0.88 * k, 1.0 * k, 1.04 * k]], [[x / 3, z / 3]]); }
        const up = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) < 0; pg.I.push(row[a], row[up ? b : c], row[up ? c : b]);
        st.park += Math.abs((B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0])) / 2;
      };
      for (const t of THREE.ShapeUtils.triangulateShape(P, [])) put(...t.map(k => vert(P[k].x, P[k].y)));
      // the race day's cars in rows along the car park's longest side, 2.7 m apart, 11 m from row to row, about half of the places taken
      let e = 0, el = 0; for (let k = 0; k < P.length; k++) { const l = P[k].distanceTo(P[(k + 1) % P.length]); if (l > el) { el = l; e = k; } }
      const a = P[e], b = P[(e + 1) % P.length], ux = (b.x - a.x) / el, uz = (b.y - a.y) / el, inside = (x, z) => { let c = false; for (let k = 0, j = P.length - 1; k < P.length; j = k++) if ((P[k].y > z) !== (P[j].y > z) && x < (P[j].x - P[k].x) * (z - P[k].y) / (P[j].y - P[k].y) + P[k].x) c = !c; return c; };
      const PAINT = [[0.9, 0.9, 0.88], [0.72, 0.74, 0.76], [0.6, 0.66, 0.74], [0.3, 0.46, 0.72], [0.74, 0.2, 0.17], [0.82, 0.78, 0.68], [0.36, 0.56, 0.5]];   // (light or coloured: none dark)
      for (let v = -154; v <= 154; v += 11) for (let u = 1.6; u < el; u += 2.7) {
        const x = a.x + ux * u - uz * v, z = a.y + uz * u + ux * v, r1 = R(), r2 = R(), r3 = R(), p = pos(x, z); if (r1 > 0.5 || p.d < 14 || apron(p, -4) || (naCesti && naCesti(x, z, 3))) continue;
        if (ctx.excluded && ctx.excluded(x, z)) continue;
        if (![[-2.6, 0], [2.6, 0], [0, 1.2], [0, -1.2]].every(([s, w]) => inside(x - uz * s + ux * w, z + ux * s + uz * w))) continue;
        API.parkedCar(scen.get(x, z), x, nrGround(x, z) + 0.12, z, Math.atan2(ux, -uz) + (r3 < 0.5 ? Math.PI : 0), PAINT[Math.floor(r2 * PAINT.length)], Math.floor(r3 * 12) % 6); exclPush(x, z, 1.5); st.cars++;
      }
      for (const [x, z] of V) exclPush(x, z, 4);   // (no trees on it)
    }
    st.park = Math.round(st.park);
  }

  // the heather on the heath by the lap (def.sk.resa: OSM's natural=heath) and on the burial mounds: low cushions 0.2-0.4 m high standing
  // close together in patches, purple in bloom or brown where the plants are old (the same noise as the ground's colour, colMod below), thinner
  // far from the road; not inside the barriers, on the asphalt, the paths or the roads. In the scenery's chunks: no draws of its own. The
  // places are OSM's; the plants' size, colour and spacing are estimates (docs/proge/silkeborg.md)
  const RESA = { old: [0.46, 0.33, 0.32], bloom: [0.54, 0.33, 0.5], green: [0.35, 0.39, 0.22] }, resaCvet = (P, x, z) => sstep(0.38, 0.66, P.n1(x * 0.9 + 40, z * 0.9 - 60));
  function heather(ctx, bad, st) {
    const T = API.T, P = API.NR, sk = T.def.sk || {}, heath = skHeath(T.def), R = rng(9137), mounds = sk.mounds || [], winter = (ctx.out || {}).season === 'rb-winter'; st.resa = 0;   // (in the winter no flowers: brown shoots through the snow)
    const clump = (x, y, z, w, h, c) => {   // five sides, a skirt and a flat crown: 5 quads and 5 triangles
      const g = ctx.scen.get(x, z), a0 = R() * TAU, I = [x, y - 1, z], dk = c.map(v => v * 0.66), top = [x + (R() - 0.5) * w * 0.3, y + h, z + (R() - 0.5) * w * 0.3];
      const ring = (k, u) => [...Array(5)].map((_, q) => { const a = a0 + q / 5 * TAU; return [x + Math.cos(a) * w * k, y + u, z + Math.sin(a) * w * k]; }), A = ring(1, -0.06), B = ring(0.74, h * 0.72);
      for (let q = 0; q < 5; q++) { const q1 = (q + 1) % 5; g.quadO(A[q], A[q1], B[q1], B[q], c, I, null, [dk, dk, c, c]); g.triO(B[q], B[q1], top, c, I); }
      st.resa++;
    };
    const plant = (x, z, y, near) => { const bl = winter ? 0 : resaCvet(P, x, z), r = R(), h = R(), k = 0.88 + R() * 0.24, c = winter ? [0.4, 0.33, 0.27] : r < 0.16 ? RESA.green : RESA.old.map((v, i) => lerp(v, RESA.bloom[i], clamp(bl * 0.9 + (r - 0.5) * 0.35, 0, 1)));
      clump(x, y, z, (0.5 + h * 0.4) * (near ? 1 : 1.3), 0.18 + h * 0.2, c.map(v => v * k)); };
    for (const f of sk.resa || []) {
      let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let k = 0; k < f.length; k += 2) { x0 = Math.min(x0, f[k]); x1 = Math.max(x1, f[k]); z0 = Math.min(z0, f[k + 1]); z1 = Math.max(z1, f[k + 1]); }
      for (let zz = z0; zz < z1; zz += 1.5) for (let xx = x0; xx < x1; xx += 1.5) {
        const x = xx + (R() - 0.5) * 1.4, z = zz + (R() - 0.5) * 1.4, r = R(), e = heath(x, z); if (e < 0.35) continue;
        const nn = API.nrNear(x, z), rd = nn.i < 0 ? 999 : nn.d; if (rd > 90 || (nn.i >= 0 && nn.dd < 1.2)) continue;
        if (r > e * lerp(0.8, 0.22, sstep(30, 90, rd)) * (0.35 + 0.65 * sstep(0.34, 0.52, P.n3(x * 2.1 + 17, z * 2.1 - 9)))) continue;
        if (nrLCf(x, z, 1) > 0.6 || bad(x, z) || mounds.some(m => Math.hypot(x - m[0], z - m[1]) < m[2])) continue;
        plant(x, z, nrGround(x, z), rd < 55);
      }
    }
    for (const [mx, mz, mr, mh] of mounds) for (let q = 0, n = Math.round(mr * mr * 0.9); q < n; q++) {   // (on the domes: their top and sides, the foot stays turf)
      const a = R() * TAU, t = Math.sqrt(R()) * 0.88, x = mx + Math.cos(a) * mr * t, z = mz + Math.sin(a) * mr * t;
      plant(x, z, nrGround(mx, mz) - 0.29 + (mh + 0.25) * Math.sqrt(1 - t * t), true);
    }
  }

  /* the sand traps on OpenStreetMap's outlines (def.sk.sand, natural=sand): the shared builder fills every run-off with sand from the asphalt to the
     barrier; here its sheet gives way to the map's own strips, 6-15 m wide with grass before and behind them, also where the run-off is narrow.
     The drawing only: the grip stays the run-off's flags' (Core), so the ground of a run-off past the sand is thin grass on sandy soil, not a
     lawn (verge, below; an estimate). Raked along the track, a churned lip at the edges: estimates too */
  const inPoly = (p, x, z) => { let c = false; for (let k = 0, n = p.length; k < n; k += 2) { const ax = p[k], az = p[k + 1], bx = p[(k + 2) % n], bz = p[(k + 3) % n]; if ((az > z) !== (bz > z) && x < ax + (z - az) * (bx - ax) / (bz - az)) c = !c; } return c; };
  function sandStrips(T, side) {   // per sample [inner, outer] offset of the sand inside the barrier, null without: its widest unbroken run across, eased along the track
    const N = T.N, polys = (T.def.sk && T.def.sk.sand) || [], bar = side > 0 ? T.br : T.bl, kb = T.curbS ? T.curbS[side > 0 ? 1 : 0] : T.curb0 || T.curb, D = 0.5, raw = [];
    for (let i = 0; i < N; i++) {
      const o0 = T.w + (kb && kb[i] ? T.curbW : 0) + 0.15, o1 = bar[i] - 0.6; let best = null, a = -1;
      if (!T.pitAt(i * T.ds) || side !== Math.sign(T.def.pit[0])) for (let o = o0; o <= o1 + D; o += D) {
        const x = T.px[i] + side * T.nx[i] * o, z = T.pz[i] + side * T.nz[i] * o, on = o <= o1 && polys.some(p => inPoly(p, x, z));
        if (on && a < 0) a = o;
        if (!on && a >= 0) { const b = Math.min(o1, o - D / 2); if (!best || b - a > best[1] - best[0]) best = [a, b]; a = -1; }
      }
      raw.push(best && best[1] - best[0] > 0.8 ? best : null);
    }
    for (let i = 0; i < N; i++) {   // (the outline's slips: a gap of up to three samples inside a strip closes, a sliver under 14 m long or 2 m wide is left out)
      if (!raw[i] || raw[(i + 1) % N]) continue;
      let n = 1; while (n < 5 && !raw[(i + n) % N]) n++;
      const a = raw[i], b = raw[(i + n) % N]; if (n < 5 && b && Math.min(a[1], b[1]) > Math.max(a[0], b[0])) for (let k = 1; k < n; k++) { const j = (i + k) % N, o0 = T.w + (kb && kb[j] ? T.curbW : 0) + 0.15, q = [Math.max(o0, a[0] + (b[0] - a[0]) * k / n), Math.min(bar[j] - 0.6, a[1] + (b[1] - a[1]) * k / n)]; if (q[1] - q[0] > 0.8) raw[j] = q; }
    }
    for (let i = 0; i < N; i++) if (raw[i] && !raw[(i - 1 + N) % N]) { let n = 1; while (n < N && raw[(i + n) % N]) n++; let W = 0; for (let k = 0; k < n; k++) { const q = raw[(i + k) % N]; W = Math.max(W, q[1] - q[0]); } if (n * T.ds < 14 || W < 2) for (let k = 0; k < n; k++) raw[(i + k) % N] = null; }
    const end = raw.map((q, i) => { let k = 0; while (q && k < 9 && raw[(i - k + N) % N] && raw[(i + k) % N]) k++; return k * T.ds; });   // (metres to the strip's end: its ends are round, not cut across)
    return raw.map((q, i) => {
      if (!q) return null;
      let a = 0, b = 0, n = 0; for (let k = -5; k <= 5; k++) { const r = raw[(i + k + N) % N], w = 6 - Math.abs(k); if (r) { a += r[0] * w; b += r[1] * w; n += w; } }
      let o0 = T.w + 0.15; for (let k = -8; k <= 8; k++) if (kb && kb[(i + k + N) % N]) o0 = Math.max(o0, T.w + 0.15 + T.curbW * (1 - Math.abs(k) / 8)); a = Math.max(a / n, o0);   // (it swings out round a kerb over 16 m)
        b = Math.max(a + 0.1, Math.min(b / n, bar[i] - 0.6));
      const m = (a + b) / 2, h = (b - a) / 2, R = 12, t = 1 - Math.min(1, end[i] / R), f = Math.max(0.12, Math.sqrt(1 - t * t)); return [m - h * f, m + h * f];
    });
  }
  function sandTraps(ctx, st) {
    const { root, tex, vergeAt } = ctx, T = API.T, N = T.N, P = API.NR, old = root.children.filter(m => m.isMesh && m.material.map === tex.sand);
    if (!old.length) return;   // (the winter: the run-offs under snow as the builder has them)
    const mat = old[0].material, S = 384, ch = new Map(), LIP = [0.6, 0.66, 0.4]; st.pesek = 0;
    for (const m of old) { root.remove(m); m.geometry.dispose(); }
    STRIP = [sandStrips(T, -1), sandStrips(T, 1)];
    const ck = ctx.out && (ctx.out.cestaKrogi = (ctx.out.cestaKrogi || []).slice()), mix = (f, i, j, t) => lerp(f[i], f[j], t);
    for (const side of [-1, 1]) {
      const E = STRIP[side > 0 ? 1 : 0], flag = side > 0 ? T.gravR : T.gravL;
      if (ck) for (let i = 0; i < N; i++) if (E[i]) for (let n = Math.max(1, Math.ceil((E[i][1] - E[i][0]) / 2)), k = 0; k < n; k++) { const o = side * lerp(E[i][0], E[i][1], (k + 0.5) / n); ck.push([T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, 2.8]); }   // (the shared verge()'s clumps and flowers keep off the sand)
      for (let i0 = 0; i0 < N; i0++) {   // (a row every sample, about 2 m)
        const i1 = i0 + 1, j0 = i1 % N, A = E[i0], B = E[j0]; if (!A && !B) continue;
        const key = Math.floor(T.px[i0] / S) + ',' + Math.floor(T.pz[i0] / S); let g = ch.get(key); if (!g) ch.set(key, g = { b: new API.RB(true), last: {} });
        const row = (q, at) => {   // (at: the place in samples, between two of them in the round ends)
          if (g.last[side] && g.last[side][0] === at) return g.last[side][1];
          const i = at - i0 > 0.5 ? j0 : i0, u0 = at - i0, W = q[1] - q[0], lip = Math.min(0.7, W * 0.2), O = [q[0], q[0] + lip, q[1] - lip, q[1]], near = sstep(T.w + T.curbW + 0.9, T.w + T.curbW + 0.3, q[0]);
          const p = [], c = [], u = [];
          O.forEach((o, k) => { const x = mix(T.px, i0, j0, u0) + side * mix(T.nx, i0, j0, u0) * o, z = mix(T.pz, i0, j0, u0) + side * mix(T.nz, i0, j0, u0) * o, y = Math.max(vergeAt(i, side, o) + 0.03, flag[i] ? 0.028 : -9);
            const v = (0.9 + 0.2 * P.n3(x * 1.4 + 20, z * 1.4)) * (0.96 + 0.1 * P.n5(x * 0.7, z * 0.7 + 60)), f = k === 0 ? 1 - near : k === 3 ? 1 : 0, C = [0.9, 0.87, 0.78];   // (paler than the builder's: washed inland dune sand)
            p.push([x, mix(T.hy, i0, j0, u0) + y, z]); c.push(C.map((w, a) => lerp(w, LIP[a], f * 0.75) * v)); u.push([at * T.ds / 34, o / 3.2]); });   // (the picture drawn out along the track: the rake's lines)
          if (side < 0) { p.reverse(); c.reverse(); u.reverse(); }
          const r = g.b.row(p, c, u); g.last[side] = [at, r]; return r;
        };
        let a; if (A && B) { a = row(A, i0); g.b.link(a, row(B, i1), 0, 3); st.pesek += (A[1] - A[0]) * T.ds; continue; }
        // the last step of a strip: its half ellipse goes on to its tip, so the end is round and not cut across or pointed (sandStrips has it to its last sample)
        const r = A || B, m = (r[0] + r[1]) / 2, h = (r[1] - r[0]) / 2, D = [1, 0.7, 0.42, 0.2, 0.06, 0], fe = (d) => { const t = 1 - d * T.ds / 12; return Math.sqrt(1 - t * t); };
        for (const d of A ? D : D.slice().reverse()) { const f = Math.max(0.02, h * fe(d) / fe(1)), n = row([m - f, m + f], A ? i0 + 1 - d : i0 + d); if (a != null) g.b.link(a, n, 0, 3); a = n; }
      }
    }
    for (const g of ch.values()) { const m = new THREE.Mesh(g.b.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'pesek'; root.add(m); }
    st.pesek = Math.round(st.pesek);
  }

  // K1593: the crews' watchers at the pit wall sit on something: by each team's box a table and two chairs on the strip behind the wall, facing the track (where js/render.js seats them:
  // 1.5 m past the wall's line, 0.62 m to either side). In the scenery's chunks, no draws of their own; only the picture: T.pitStands stays null, the pit lane as it was.
  function boksMize(scen, boxes) {
    for (const b of boxes || []) {
      const g = scen.get(b.ox, b.oz), kos = (a, w, y, sx, sy, sz, col, top) => API.box(g, b.ox + b.tx * a + b.nx * (b.wall + w), b.y + y, b.oz + b.tz * a + b.nz * (b.wall + w), sx, sy, sz, b.hd, col, top, true), leg = [0.24, 0.25, 0.27], seat = [0.2, 0.22, 0.26];
      kos(0, 0.72, 0.96, 2.3, 0.05, 0.9, [0.42, 0.43, 0.46], [0.62, 0.63, 0.65]);   // the table, as high as the hands of the seated
      for (const a of [-1.08, 1.08]) for (const w of [0.34, 1.1]) kos(a, w, 0, 0.06, 0.96, 0.06, leg);
      for (const s of [-0.62, 0.62]) {   // the chairs: a seat, a low back towards the lane, four legs
        kos(s, 1.5, 0.45, 0.44, 0.05, 0.42, seat, [0.3, 0.32, 0.37]); kos(s, 1.72, 0.45, 0.44, 0.45, 0.04, seat, [0.3, 0.32, 0.37]);
        for (const a of [-0.19, 0.19]) for (const w of [1.32, 1.69]) kos(s + a, w, 0, 0.04, 0.45, 0.04, leg);
      }
    }
  }
  // LK.extra: the burial mounds (domes of turf and heather), the buildings by the circuit (OSM outlines, house), its fences (chain link
  // on posts; not where they would stand in the circuit's barriers or run-offs or run through a grandstand, open where a side road, the asphalt or a path goes through), the dirt
  // tracks and paths (one mesh) and the open gate; before
  // the crowds and the trees, which keep clear of them
  function skExtra(ctx) {
    boksMize(ctx.scen, ctx.out.pitBoxes);
    const { root, tex, scen, exclPush, CR, naCesti } = ctx;
    const T = API.T, sk = T.def.sk || {}, R = rng(5611), st = { mounds: 0, buildings: 0, fence: 0, poti: 0, vrata: 0 };
    for (const [x, z, r, h] of sk.mounds || []) {   // a mound: a low dome, 16 sides, turf and heather in rings, sunk a little into the ground
      const g = scen.get(x, z), y = nrGround(x, z) - 0.25, S = 16, RG = 5, col = (q) => [lerp(0.33, 0.4, q), lerp(0.4, 0.33, q), lerp(0.2, 0.3, q)];   // (grass round its foot, heather on its top)
      const ring = (q) => { const rr = r * Math.cos(q * Math.PI / 2), yy = y + (h + 0.25) * Math.sin(q * Math.PI / 2); return [...Array(S)].map((_, k) => { const a = k / S * TAU; return [x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr]; }); };
      for (let b = 0; b < RG; b++) { const A = ring(b / RG), Bq = ring((b + 1) / RG), c0 = col(b / RG), c1 = col((b + 1) / RG);
        for (let k = 0; k < S; k++) { const k1 = (k + 1) % S; g.quadO(A[k], A[k1], Bq[k1], Bq[k], c0, [x, y - 4 * r, z], null, [c0, c0, c1, c1]); } }
      exclPush(x, z, r + 2); CR.avoid(x, z, r + 1); st.mounds++;
    }
    for (const q of T.def.stands || []) if (q[9]) for (let d = q[0]; d <= q[1]; d += 5) {   // (nobody stands at the barrier in front of the small grandstands, as before them)
      const i = T.idx((T.startS || 0) + d), o = q[2] * ((q[2] > 0 ? T.br : T.bl)[i] + 2); CR.avoid(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, 4); }
    const CLAD = [0.4, 0.42, 0.44];   // (the 43 x 18 m hall on the right at 2080-2123 m: darker grey cladding, so it stands out less; the user's choice, 23. 12. 2026; an estimate, there is no source for its colour)
    const b6 = (sk.bld || []).concat(sk.hise || []), WALL = [[0.8, 0.78, 0.74], [0.76, 0.72, 0.64], [0.56, 0.33, 0.27], [0.7, 0.71, 0.72]], ROOF = [[0.24, 0.25, 0.27], [0.34, 0.35, 0.37], [0.44, 0.24, 0.19]];   // (quiet tones: nothing brighter than the road's own white lines)
    for (let k = 0; k < b6.length; k += 6) {   // a building: walls of white render, yellow or red brick or grey cladding, a low pitched roof (house)
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      const wc = h > 6 ? (L > 40 ? CLAD : WALL[3]) : WALL[Math.floor(R() * 3)], rc = ROOF[h > 6 ? 0 : Math.floor(R() * 3)];
      house(scen.get(x, z), x, y, z, L, W, rot, h, wc, rc);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    const pg = new API.RB(true), DIRT = [[0.92, 1.0, 0.9], [0.74, 0.84, 0.72], [0.62, 0.8, 0.5]], ROADS = [[0.88, 1.0, 1.04], [0.4, 0.45, 0.52]];   // the dirt tracks and paths: ribbons on the ground, a row every 2 m, sandy; the grass track two worn ruts; ending at the barriers;
    // the path over the grass one trodden line; the roads past the car parks (def.sk.ceste) gravel or worn asphalt, their edges straight
    const path = (p, hw, c, o, road) => {
      let prev = -1, v = 0; const pts = [];
      for (let k = 2; k < p.length; k += 2) { const dx = p[k] - p[k - 2], dz = p[k + 1] - p[k - 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 2)); for (let q = k > 2 ? 1 : 0; q <= n; q++) pts.push([p[k - 2] + dx * q / n, p[k - 1] + dz * q / n]); }
      pts.forEach(([x, z], j) => {
        const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, i = T.nearestIdx(x, z), d = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i];
        if (j) v += Math.hypot(x - pts[j - 1][0], z - pts[j - 1][1]) / 3;
        if (Math.abs(d) < (d > 0 ? T.br[i] : T.bl[i]) + hw + 0.8 || (naCesti && naCesti(x, z, 0)) || tar(x, z, 0)) { prev = -1; return; }
        const w = hw * (road ? 1 : 0.9 + 0.2 * API.NR.n1(x * 9 + 70, z * 9)), k = 0.94 + 0.12 * API.NR.n3(x * 5, z * 5 + 30), E = [o - w, o, o + w].map(q => [x + nx * q, z + nz * q]);   // (its edges a little uneven)
        const r = pg.row(E.map(([ex, ez]) => [ex, nrGround(ex, ez) + 0.05, ez]), [0.92, 1.04, 0.92].map(q => c.map(u => u * k * q)), [-w, 0, w].map(q => [q / 3, v]));
        if (prev >= 0) { pg.link(prev, r, 0, 2); st.poti += Math.hypot(x - pts[j - 1][0], z - pts[j - 1][1]); } prev = r;
        exclPush(x, z, road ? hw + 1 : 1.6);   // (no trees on it)
      });
    };
    const tar = onLines(sk.pads), dirt = onLines(sk.poti), cesta = onLines(sk.ceste);
    for (const [kind, hw, p] of sk.poti || []) for (const o of kind === 1 ? [-0.75, 0.75] : [0]) path(p, hw, DIRT[kind], o);
    { const m = st.poti; for (const [kind, hw, p] of sk.ceste || []) path(p, hw, ROADS[kind], 0, true); st.ceste = Math.round(st.poti - m); st.poti = m; }
    carParks(ctx, pg, st); sandTraps(ctx, st);
    if (!pg.empty) { const m = new THREE.Mesh(pg.geometry(), new THREE.MeshLambertMaterial({ map: tex.makadam, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'poti'; root.add(m); }
    st.poti = Math.round(st.poti);
    for (const [x, z, deg, hw] of sk.vrata || []) {   // the gate on the side road: a galvanised tube leaf swung open along the road's edge, on its post; the shutting post on the other side
      const a = deg * Math.PI / 180, tx = Math.cos(a), tz = Math.sin(a), e = hw + 0.7, C = [0.6, 0.62, 0.64], L = 2 * hw + 0.8, hx = x - tz * e, hz = z + tx * e, y = nrGround(hx, hz), ye = nrGround(hx + tx * L, hz + tz * L), g = scen.get(x, z);
      box(g, hx, y - 0.3, hz, 0.14, 1.6, 0.14, a, C); box(g, x + tz * e, nrGround(x + tz * e, z - tx * e) - 0.3, z - tx * e, 0.14, 1.6, 0.14, a, C);
      const yy = Math.max(y, ye);
      for (const h of [0.2, 0.62, 1.1]) box(g, hx + tx * (L / 2 + 0.1), yy + h, hz + tz * (L / 2 + 0.1), L, 0.05, 0.05, a, C);
      for (const q of [0.12, L / 2, L]) box(g, hx + tx * (q + 0.08), yy + 0.2, hz + tz * (q + 0.08), 0.05, 0.95, 0.05, a, C);
      exclPush(x, z, 3); st.vrata++;
    }
    const open = (x, z) => (naCesti && naCesti(x, z, 0.3)) || tar(x, z, 0.3) || dirt(x, z, 0.3) || cesta(x, z, 0.3);   // (a fence opens where a side road, the circuit's asphalt or a path goes through)
    const inStand = (i, o) => {   // (in a grandstand's plan, def.stands: from its front, 2.6 m behind the barrier, to 2.5 m behind its last row, 3 m past its ends; or from its own line)
      const m = ((i * T.ds - T.startS) % T.len + T.len) % T.len, bar = o > 0 ? T.br[i] : T.bl[i], d = Math.abs(o) - bar;
      for (const [sa, sb, side, rows, , , , , front, line] of T.def.stands || []) if (line) {   // (a stand on its own line: along it and out of it)
        const [x0, z0, x1, z1] = line, L = Math.hypot(x1 - x0, z1 - z0), tx = (x1 - x0) / L, tz = (z1 - z0) / L, x = T.px[i] + T.nx[i] * o - x0, z = T.pz[i] + T.nz[i] * o - z0, u = x * tx + z * tz, v = side * (z * tx - x * tz);
        if (u > -3 && u < L + 3 && v > -1.6 && v < rows * 0.95 + 2.5) return true;
      } else if (side * o > 0 && m > sa - 3 && m < sb + 3 && d > Math.max(2.6, (front || 0) - bar) - 1.6 && d < Math.max(2.6, (front || 0) - bar) + rows * 0.95 + 2.5) return true;
      return false;
    };
    const LEAST = 10;   // (m: what the openings leave of a fence, shorter than this, is left out: a lone panel in the grass looked like a mistake)
    const fg = new GB(true), keep = (x, z) => { const i = T.nearestIdx(x, z), o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return Math.abs(o) > (o > 0 ? T.br[i] : T.bl[i]) + 2.5 && !T.pitAt(i * T.ds) && !inStand(i, o); };
    for (const f of (sk.fence || []).concat(sk.fence2 || [])) {   // a fence: chain link 2 m high (the debris fences' picture), a post every 3 m; def.sk.fence2: the same one farther off, round the paddock and the car parks
      let acc = 0; const G = [];
      for (let k = 2; k < f.length; k += 2) {
        const ax = f[k - 2], az = f[k - 1], bx = f[k], bz = f[k + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 3));
        for (let q = 0; q < n; q++) {
          const x0 = ax + (bx - ax) * q / n, z0 = az + (bz - az) * q / n, x1 = ax + (bx - ax) * (q + 1) / n, z1 = az + (bz - az) * (q + 1) / n, d = L / n;
          if (!keep(x0, z0) || !keep(x1, z1) || open(x0, z0) || open(x1, z1) || open((x0 + x1) / 2, (z0 + z1) / 2)) { acc += d; G.push(null); continue; }
          G.push([x0, z0, x1, z1, d, acc, Math.atan2(bz - az, bx - ax)]); acc += d;
        }
      }
      for (let a = 0; a < G.length; a++) {
        if (!G[a]) continue; let b = a, l = 0; while (b < G.length && G[b]) l += G[b++][4];
        if (l < LEAST && b - a < G.length) { a = b; continue; }
        for (; a < b; a++) {
          const [x0, z0, x1, z1, d, acc, rot] = G[a], y0 = nrGround(x0, z0), y1 = nrGround(x1, z1), u0 = acc / 2.5, u1 = (acc + d) / 2.5, ins = [(x0 + x1) / 2 - (z1 - z0), y0 + 1, (z0 + z1) / 2 + (x1 - x0)];
          fg.quadO([x0, y0 + 0.05, z0], [x1, y1 + 0.05, z1], [x1, y1 + 2.05, z1], [x0, y0 + 2.05, z0], [1, 1, 1], ins, [[u0, 0], [u1, 0], [u1, 0.8], [u0, 0.8]]);
          box(scen.get(x0, z0), x0, y0 - 0.2, z0, 0.08, 2.35, 0.08, rot, [0.58, 0.6, 0.62]);
          st.fence += d;
        }
      }
    }
    if (!fg.empty) { const m = new THREE.Mesh(fg.geometry(), new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide })); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'fences'; root.add(m); }
    st.fence = Math.round(st.fence);
    for (const f of sk.zid || []) {   // the metal wall's part farther off (OSM barrier=wall, material=metal), going on from js/world-realizem13.js's 75 m: 2 m high (an estimate, no height in OSM), its colour and thickness
      const M = [0.6, 0.62, 0.65], t = 0.125, H = 2; st.zid = 0;
      for (let k = 2; k < f.length; k += 2) {
        const ax = f[k - 2], az = f[k - 1], L = Math.hypot(f[k] - ax, f[k + 1] - az), ux = (f[k] - ax) / L, uz = (f[k + 1] - az) / L, n = Math.ceil(L / 8);
        for (let q = 0; q < n; q++) {
          const at = (d) => { const x = ax + ux * d, z = az + uz * d, y = nrGround(x, z); return (s, u) => [x - uz * t * s, y + u, z + ux * t * s]; };
          const a = at(L * q / n - (q ? 0 : t)), b = at(L * (q + 1) / n + (q + 1 < n ? 0 : t)), m = a(0, 1), e = b(0, 1), C = m.map((v, i) => (v + e[i]) / 2), g = scen.get(C[0], C[2]);
          for (const s of [-1, 1]) g.quadO(a(s, -0.3), b(s, -0.3), b(s, H), a(s, H), M, C);
          g.quadO(a(-1, H), b(-1, H), b(1, H), a(1, H), M, C);
          if (k + 2 === f.length && q + 1 === n) g.quadO(b(-1, -0.3), b(1, -0.3), b(1, H), b(-1, H), M, C);
          exclPush(C[0], C[2], 5); st.zid += L / n;
        }
      }
      st.zid = Math.round(st.zid);
    }
    for (const [x, z] of sk.jambor || []) { mast(scen.get(x, z), x, nrGround(x, z), z, 40); exclPush(x, z, 4); st.mast = 1; }   // (no height in OSM: 40 m is an estimate)
    heather(ctx, (x, z) => open(x, z) || SAND(x, z) > 0.3, st);
    if (World.ext.silkeborgDan) st.dan = World.ext.silkeborgDan(ctx);   // the race day round the circuit (js/world-silkeborg-dan.js)
    ctx.scen = blades(scen);   // (for the shared files' tufts after this: below)
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    silkeborg: { tablaZad: true, ban: SK_BAN, at: SK_AT, nums: 0, shirts: SK_SHIRTS, smoke: false, camps: 0, seC: [1.12, 1.02, 0.86], gravel: true, noVid: true, lane: true, softEdge: true, padJoin: true, tableEnkrat: true, roEnd: 14,
      padBar: [[495, 530, -1], [1890, 1925, -1], [2015, 2105, -1]],   // (low movable barriers on the asphalt of the other layouts where it crosses the barrier line on the left (the user's choice, 23. 12. 2026): only the picture, the crash edge as before; js/world-rbring.js)
      // (roEnd: the sand traps' ends run out to the track's edge over 14 m instead of being cut square across, as OSM's rounded outlines; the drawing only, the grip as before)
      // (lane: the pit lane's asphalt past the apron too, to where it joins the circuit; softEdge: the worn edge by the asphalt as soft bands, js/world-chase-bt69.js)
      pitGap: [40], noTower: true, pitTower: 0,   // (two pit buildings 10 m apart, as in OSM (the gap about 37-43 m past the line), in step with the boxes every 10 m: no garage at 40-50 m; no race control tower on the map: the name on the first one's roof edge)
      pitBox: [-40, 90, 1], vg: [0.95, 0.98, 0.8], edge: [1.12, 1.0, 0.88], mow: 0.5,   // (the pit buildings on the right of the straight; the verge drier at the end of the summer, worn sandy by the asphalt; fainter mowing stripes)
      zima: {}, woods: SK_WOODS, extra: skExtra,
      pads: (def) => ribbons((def.sk && def.sk.pads) || []),   // the asphalt off the lap (padJoin: on to the road's edge where another layout joins the lap, js/world-rbring.js)
      fl: { dk: DK }, ck: 2,   // (ck: chunks twice as big: from most places much of the short circuit is in view)
      flags: { stand: [{ dk: 0.7, tm: 0.3 }, { dk: 0.55, tm: 0.25, rb: 0.2 }], ga: { dk: 0.6, tm: 0.25, rb: 0.15 }, camp: { dk: 0.7, tm: 0.3 }, pole: 'dk', podium: 'dk' },
      vid: [], poles: [-150, 150, -1], runoff: ['SILKEBORG', 'JYLLAND', 'DANMARK'], straight: [-150, 120, -1],
      farm: { wall: [0.93, 0.84, 0.58], roof: [0.6, 0.24, 0.16], end: [0.91, 0.82, 0.56], barn: [0.56, 0.2, 0.15], barnRoof: [0.22, 0.22, 0.24], barnEnd: [0.54, 0.19, 0.14] },   // a yellow farmhouse under red tiles, a red barn under a dark roof
      tvSkip: [1, 5, 7, 12], recov: [0, 3, 10], photo: [0, 3, 8, 13], jets: [[0.97, 0.97, 0.97], [0.97, 0.97, 0.97], [0.97, 0.97, 0.97]],
      colMod: (P) => {   // late summer on the sandy heath: the grass drier and paler, the heather in bloom in purple patches, brown where it is old, the sand
        const sk = API.T.def.sk || {}, sand = SAND = skSand(API.T.def), heath = skHeath(API.T.def), T = API.T, lap = []; for (let i = 0; i < T.N; i += 4) lap.push(T.px[i], T.pz[i]);
        const mownA = skMask(sk.trava || []), inLap = skMask([lap]), field = (sk.njive || []).map(p => skMask([p])), mown = (x, z) => Math.max(mownA(x, z), inLap(x, z));   // (the infield is mown all over: OSM leaves gaps between its lawns there)
        return (x, z, c) => {
          const n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.93 + (n - 0.5) * 0.18 + (m - 0.5) * 0.1;
          c[0] *= k * 1.02; c[1] *= k * 0.97; c[2] *= k * 0.9;
          let burnt = 0; { const fm = nrLCf(x, z, 0), dry = burnt = sstep(0.5, 0.74, P.n3(x * 0.8 + 90, z * 0.8 - 40)) * 0.55 * fm;   // (the open land: patches burnt straw-yellow by the summer)
            c[0] = lerp(c[0], c[0] * 1.22 + 0.04, dry); c[1] = lerp(c[1], c[1] * 1.06 + 0.02, dry); c[2] = lerp(c[2], c[2] * 1.02, dry); }
          const nn = API.nrNear(x, z), rough = (1 - mown(x, z)) * nrLCf(x, z, 0) * (nn.i < 0 ? 1 : sstep(0.5, 6, nn.dd)) * DRY * (1 - burnt);   // (past the barriers, outside the lap and OSM's landuse=grass: grass nobody mows, longer, straw and brown at the end of the summer)
          if (rough > 0) { const v = 0.9 + 0.3 * P.n3(x * 2.3 + 11, z * 2.3 - 70); c[0] = lerp(c[0], c[0] * 1.2 * v + 0.02, rough); c[1] = lerp(c[1], c[1] * 1.0 * v + 0.02, rough); c[2] = lerp(c[2], c[2] * 1.3 * v + 0.04, rough); }
          let q = -1, fv = 0; for (let k = 0; k < field.length; k++) { const v = field[k](x, z); if (v > fv) { fv = v; q = k; } }
          if (fv > 0 && (fv *= nrLCf(x, z, 0)) > 0) { const s = NJIVE[q % 3], v = 0.94 + 0.12 * n; for (let a = 0; a < 3; a++) c[a] = lerp(c[a], s[a] * v, fv); }   // (the fields)
          const wf = nrLCf(x, z, 1);   // (the floor of the plantations: needle litter, brown and shaded, moss and wavy grass in patches; no lawn under the trees)
          if (wf > 0) { const mo = sstep(0.5, 0.72, P.n3(x * 1.3 - 210, z * 1.3 + 150)), v = 0.9 + 0.2 * m, t = sstep(0.15, 0.7, wf) * 0.85;
            for (let a = 0; a < 3; a++) c[a] = lerp(c[a], lerp(IGLICE[a], MAH[a], mo) * v, t); }
          const hf = Math.max(nrLCf(x, z, 2), heath(x, z) * (1 - nrLCf(x, z, 1)));   // (the land cover's heath and scrub; the heath of OSM to its own edge, not under the plantations)
          if (hf > 0) { const bl = sstep(0.38, 0.66, P.n1(x * 0.9 + 40, z * 0.9 - 60)), dk = 0.92 + 0.16 * m;   // the heather: purple in bloom, brown where it is old
            c[0] = lerp(c[0], lerp(1.34, 1.52, bl) * dk, hf * 0.8); c[1] = lerp(c[1], lerp(0.84, 0.74, bl) * dk, hf * 0.8); c[2] = lerp(c[2], lerp(1.26, 1.96, bl) * dk, hf * 0.8); }
          const sa = sand(x, z);
          if (sa > 0) { const v = 0.95 + 0.1 * n; c[0] = lerp(c[0], SK_SANDC[0] * v, sa); c[1] = lerp(c[1], SK_SANDC[1] * v, sa); c[2] = lerp(c[2], SK_SANDC[2] * v, sa); }   // the sand
        };
      },
      verge: (cols, pr, nb, i, side) => {   // the verges inside the barriers sandy where OSM has sand there (the run-offs without a sand trap of the game's)
        const T = API.T, flag = side > 0 ? T.gravR : T.gravL, P = API.NR, n = 7; let f = 0; for (let q = -n; q <= n; q++) f += flag[(i + q + T.N) % T.N] ? 1 / (2 * n + 1) : 0;   // (f: a run-off, eased over 28 m)
        for (let k = 0; k < pr.length; k++) { const o = side * pr[k][0], x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, sa = SAND(x, z) * 0.7;
          if (f > 0 && Math.abs(o) < (side > 0 ? T.br : T.bl)[i] + 0.9) { const c = cols[k], t = f * (0.45 + 0.5 * sstep(0.3, 0.65, P.n3(x * 1.7 - 40, z * 1.7 + 8))); const b = 0.88 + 0.26 * P.n3(x * 0.55 + 130, z * 0.55 - 20), gr = sstep(0.52, 0.72, P.n3(x * 0.9 - 170, z * 0.9 + 60)) * 0.45; cols[k] = c.map((v, a) => lerp(v, SOIL[a] * b, t * (1 - gr))); }   // (a run-off past the sand: thin grass on sandy soil, patchy)
          if (!(sa > 0)) continue;
          const c = cols[k]; cols[k] = [lerp(c[0], SK_SANDC[0], sa), lerp(c[1], SK_SANDC[1], sa), lerp(c[2], SK_SANDC[2], sa)]; }
      } },
  });
  World.keep('NR', 'silkeborg');   // (its grids kept between its builds; World.build frees the others')
  /* the roadside tufts of the shared files (js/world-chase-bt47.js, bt69, js/world-realizem-bt.js) are five-sided cones: from the car small yellow
     pyramids. Here every face of such a cone is a blade that leans out from the root, each of its own length, dark at its foot: as many
     triangles as before, the same places and random draws. Only while this track's extra is built */
  const hsh = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  const blade = (g, x, y, z, w, h, a, lo, hi, p, q, wide) => { const c = Math.cos(a), s = Math.sin(a), b = w * wide * (0.8 + 0.5 * p), l = w * (0.6 + 0.8 * q), u = [c * 0.45, 0.87, s * 0.45], f = 0.92 + 0.26 * p, y1 = y + h * (1.2 - 0.6 * q * p);
    g.triON([x - s * b, y - 0.05, z + c * b], [x + s * b, y - 0.05, z - c * b], [x + c * l, y1, z + s * l], u, u, u, [x, y - 3, z], lo, lo, [hi[0] * f, hi[1] * f, hi[2] * f]); };
  const spray = (n, wide, dk) => (g, x, y, z, w, h, col, R) => { const rot = R() * TAU, lo = col.map(v => v * dk);
    for (let i = 0; i < n; i++) { const p = hsh(x + i, z), q = hsh(z - i, x); blade(g, x, y, z, w, h, rot + (i + (p - 0.5) * 0.7) / n * TAU, lo, col, p, q, wide); } };
  const skSnop = spray(5, 0.2, 0.6), skBush = spray(6, 0.42, 0.62);
  const blades = (scen) => { const M = new Map(); return Object.assign(Object.create(scen), { get(x, z) {   // (js/world-realizem-bt.js makes its cones itself: a low cone's face, apex second over its own axis, becomes a blade; everything else as it is)
    const g = scen.get(x, z); if (!M.has(g)) M.set(g, Object.assign(Object.create(g), { triON(...v) { const [a, t, c, , , , I, lo, hi] = v, h = t[1] - a[1];
      if (!(a[1] === c[1] && h > 0 && h < 0.8 && I[0] === t[0] && I[2] === t[2])) return g.triON(...v);
      const w = Math.hypot(a[0] - t[0], a[2] - t[2]), p = hsh(a[0], c[2]), q = hsh(c[0], a[2]); blade(g, t[0], a[1] + 0.05, t[2], w, h, Math.atan2((a[2] + c[2]) / 2 - t[2], (a[0] + c[0]) / 2 - t[0]) + (p - 0.5) * 0.8, lo, hi, p, q, 0.2); } }));
    return M.get(g); } }); };
  const withBlades = (L) => { const all = L.extra; if (all.sk) return; L.extra = function (ctx) { const BT = API.chaseBt || {}, s0 = BT.snop, b0 = BT.bush; BT.snop = skSnop; BT.bush = skBush; try { return all.call(this, ctx); } finally { BT.snop = s0; BT.bush = b0; } }; L.extra.sk = true; };
  World.ext.silkeborg = (scene, tex, opts) => { withBlades(API.rbLook.silkeborg); return World.ext.rbring(scene, tex, opts); };   // (the shared builder: js/world-rbring.js)
})();
