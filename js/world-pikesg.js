/* =========================================================================
   WORLD — Pikes Peak on its historic gravel road ('pikesg', js/tracks/pikesg.js): its own roadside plants, from the place itself
   (docs/proge/pikesg.md, »Kraj«). Until 2011 the graders kept the Highway's pink granite gravel (grus of the Pikes Peak granite) loose,
   and every car left a cloud of it on the plants beside the road; the summer storms washed the gravel off the road down the slopes.
   So, along the road on its own builder's ground (js/world-pikes.js: goreRob(ctx, 'pikes', { gH, slope, lc, near })), for def.id 'pikesg'
   (the paved 'pikes' gets only the last, the ponderosa pines):
     - below the treeline (land cover 1 forest, 2 the treeline band): low common juniper mounds, kinnikinnick mats and shrubby cinquefoil,
       powdered with the road's pinkish grey dust, heavier by the road, fading out by ~18 m;
     - above it (0, the alpine tundra): moss campion cushions and sedge tufts among the bare grus, dusted near the road;
     - below the road where the slope falls away: fans of the washed-off gravel (the erosion that had the road paved), every ~70 m;
     - the lowest belt, by the start (2862 m): a few ponderosa pines (rumeni bor) on the dry slopes that face south or west, 6–42 m past the barrier line of
       the road, up to ~2950 m (the montane forest's top: USDA Forest Service; js/world-pikes.js keeps its shared forest of Douglas fir,
       Engelmann spruce, limber pine, aspen and bristlecone, the same for both roads). Tall straight trunks of orange-brown plated bark,
       bare below, and an open crown of yellow-green needle clumps on top.
   Nothing on the snow (5), the bare steep granite (4), built ground or where another leg's road is nearer. All of it in one soft scene
   (256 m chunks, no shadow: one draw call per chunk in view). Pikes Peak on asphalt ('pikes') keeps its road, surface and look, and gets
   from here only the ponderosa pines of the lowest belt (Matej's decision, 6. 12.), so the golden world changes for 'pikes' too; the driving stays.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext || !World.ext.goreRob) return;
  const API = World.api, BT = API.chaseBt, { vary, rng, TAU } = API;
  const cone = API.cone;
  if (!cone || !BT || !BT.soil || !BT.softScen || !BT.tuft || !BT.cushion || !BT.mix3 || !rng || !vary) return;
  const { soil, tuft, cushion, softScen, mix3 } = BT;
  const tau = TAU || Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // the colours: the plants' own and the road's dust (the gravel's pinkish grey, as the road's material: js/world-pikes.js, gMat)
  const C = {
    dust: [0.66, 0.58, 0.53],
    juniper: [[0.17, 0.25, 0.16], [0.22, 0.3, 0.19]],          // common juniper: dark blue-green mounds
    kinni: [[0.24, 0.3, 0.15], [0.32, 0.33, 0.17]],            // kinnikinnick (bearberry): a glossy green mat, reddish in places
    cinque: [[0.36, 0.4, 0.22], [0.44, 0.45, 0.25]],           // shrubby cinquefoil: grey-green, small yellow flowers in July
    campion: [[0.3, 0.38, 0.2], [0.36, 0.42, 0.24]],           // moss campion: a tight bright cushion (pink flowers in early summer)
    sedge: [[0.45, 0.43, 0.28], [0.52, 0.48, 0.32]],           // the tundra's sedges and grasses, dry tips
    grus: [[0.6, 0.5, 0.45], [0.66, 0.56, 0.5]],               // the washed-off gravel
  };
  const bark = [[0.27, 0.19, 0.15], [0.43, 0.29, 0.21]], ponC = [[0.19, 0.28, 0.12], [0.24, 0.31, 0.14], [0.21, 0.27, 0.13]];   // ponderosa: dark foot, orange plates; yellow-green needles
  const dusted = (R, pair, d) => { const c = vary(mix3(pair[0], pair[1], R()), R, 0.02); return mix3(c, C.dust, clamp(d, 0, 0.5)); };

  const build = (ctx, o) => {
    const T = API.T;
    if (!ctx.out || !ctx.root || !ctx.out.matV || !o || !o.gH || !o.near || !T || !T.br || !T.def || (T.def.id !== 'pikesg' && T.def.id !== 'pikes')) return;
    const gH = o.gH, near = o.near, lc = o.lc || (() => 1), bad = ctx.excluded || (() => false);
    const R = rng(64701), soft = softScen(ctx.root, ctx.out.matV), N = T.px.length, st = { brin: 0, medvednica: 0, petoprstnik: 0, blazinice: 0, sasi: 0, vrsaji: 0, ponderosa: 0 };
    const slope = (x, z) => { const a = gH(x + 1, z) - gH(x - 1, z), b = gH(x, z + 1) - gH(x, z - 1); return Math.hypot(a, b) / 2; };
    const mine = (x, z, i, sd, bar) => { const q = near(x, z); return q.i >= 0 && Math.abs(q.i - i) * T.ds < 14 + Math.abs(q.lat) && Math.abs(q.lat) > bar + 0.3 && q.lat * sd > 0 && !bad(x, z); };
    const pos = (i, sd, off, a) => [T.px[i] + T.nx[i] * sd * off + T.tx[i] * a, T.pz[i] + T.nz[i] * sd * off + T.tz[i] * a];
    const step = Math.max(1, Math.round(5 / T.ds));
    const L = World.ext.pikesListje && World.ext.pikesListje.zivo() ? World.ext.pikesListje : null;   // (clumps of needles and leaves: cards of the leaf atlas, js/world-pikes.js)
    // with the atlas the shared builder draws every bush and tuft as three cards: from the chase camera, right above them, one large flat star. So each plant is a few small clumps close together, the middle ones taller;
    // they go in with the roadside's own tufts, so without a draw call of their own (each plant still takes exactly one number from R, as the shared builder does; the rest comes from the place)
    const leaf = !!(L && BT.snop && BT.bush), no = () => 0, niz = API.LOD && API.LOD.tier === 0;
    const grm = (draw, x, z, r, w, h, col, n, seed) => {
      R(); if (niz) { n = Math.ceil(n / 2); w *= 1.25; } const H = L.H(x, z, seed), a0 = H() * tau;
      for (let q = 0; q < n; q++) { const u = Math.sqrt((q + 0.25) / n), a = a0 + q * 2.4, X = x + Math.cos(a) * r * u, Z = z + Math.sin(a) * r * u, e = (1.12 - 0.4 * u) * (0.85 + 0.3 * H()), b = 0.9 + 0.2 * H(); draw(null, X, gH(X, Z), Z, w * (0.85 + 0.3 * H()), h * e, [col[0] * b, col[1] * b, col[2] * b], no); }
    };
    // the dusty plants and the gravel fans are the gravel road's; the paved 'pikes' takes only the ponderosa pines below (Matej, Odločitve 6. 12.)
    if (T.def.id === 'pikesg') for (let i = 0; i < N; i += step) for (const sd of [-1, 1]) {
      const bar = sd > 0 ? T.br[i] : T.bl[i];
      // the plants: four places a side every ~5 m, from the barrier line out to ~18 m, most of them near the road (where the verge is open)
      for (let k = 0; k < 4; k++) {
        const r0 = R(), r1 = R(), r2 = R(), r3 = R(); if (r0 > 0.75) continue;
        const off = bar + 0.4 + r1 * r1 * 18, [x, z] = pos(i, sd, off, (r2 - 0.5) * 5);
        if (!mine(x, z, i, sd, bar)) continue;
        const y = gH(x, z); if (!(y > T.hy[i] - 4) || slope(x, z) > 1.1) continue;
        const c = lc(x, z); if (c === 3 || c === 4 || c === 5) continue;
        const d = 0.45 * Math.exp(-(off - bar) / 7);   // the dust on the leaves: heavy by the road, gone by ~20 m
        const g = soft.get(x, z);
        if (c === 1 || c === 2) {
          if (r3 < 0.45) { const s = 0.7 + R() * 0.9, h = s * (c === 2 ? 0.35 : 0.5), col = dusted(R, C.juniper, d); if (leaf) grm(BT.bush, x, z, s * 0.52, 0.2 + s * 0.12, 0.26 + h * 0.3, col, 7, 6471); else cushion(g, x, y, z, s, h, col, R); st.brin++; }
          else if (r3 < 0.75) { soil(soft, gH, x, z, 0.8 + R() * 0.7, dusted(R, C.kinni, d * 0.8), R, 0.04); st.medvednica++; }
          else { const s = 0.45 + R() * 0.35, col = dusted(R, C.cinque, d); if (leaf) grm(BT.bush, x, z, s * 0.34, s * 0.36, s * 0.62, col, 4, 6473); else tuft(g, x, y, z, s, s * 1.3, col, R, 6); st.petoprstnik++; }
        } else {
          if (r3 < 0.5) { const s = 0.25 + R() * 0.25, col = dusted(R, C.campion, d * 0.7); if (leaf) grm(BT.bush, x, z, s * 0.42, s * 0.3, s * 0.36, col, 3, 6475); else cushion(g, x, y, z, s, s * 0.32, col, R); st.blazinice++; }
          else { const s = 0.2 + R() * 0.15, col = dusted(R, C.sedge, d * 0.6); st.sasi++;
            if (!leaf) tuft(g, x, y, z, s, s * 1.8, col, R, 5);
            else grm(BT.snop, x, z, 0.4, s * 0.55, s * 0.85, col, 3, 6477); }
        }
      }
      // a fan of washed-off gravel below the road, where the ground at ~6 m out lies well under it (every ~70 m a side, at random)
      if (R() < 0.07) {
        const [x0, z0] = pos(i, sd, bar + 1.5, 0), [x1, z1] = pos(i, sd, bar + 7, 0);
        if (!mine(x0, z0, i, sd, bar) || gH(x1, z1) > T.hy[i] - 2 || lc(x1, z1) === 5) continue;
        const L = 7 + R() * 9;
        for (let q = 0; q < 6; q++) {
          const t = q / 5, w = 0.8 + t * 3.2, off = bar + 1.2 + t * L, [x, z] = pos(i, sd, off, (R() - 0.5) * w);
          if (!mine(x, z, i, sd, bar)) break;
          soil(soft, gH, x, z, 0.7 + t * 1.6, mix3(vary(mix3(C.grus[0], C.grus[1], R()), R, 0.015), C.dust, 0.25), R, 0.05);
        }
        st.vrsaji++;
      }
    }
    // the ponderosa pines of the lowest belt (see the top): three tries every ~8 m a side from ~180 m on (the start's paddock and parked vans before it), up to ~27 m of the game's climb above the start (~90 m in reality)
    const y0 = T.hy[0], sst = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const blob = (g, x, y, z, r, up, dn, col) => {   // a needle clump: a ring of 5 with a top and a bottom point, lit on top, dark below
      if (L) { L.krosnja(x, y, z, r * 1.25, r * 0.95, r * 0.62, [col[0] * 1.6, col[1] * 1.5, col[2] * 1.4], r > 1.7 ? 14 : 10, L.H(x, z, 7717)); g = L.slep; }
      const a0 = R() * tau, ps = [], top = [x, y + r * up, z], bot = [x, y - r * dn, z], inn = [x, y, z], ct = [col[0] * 1.25, col[1] * 1.25, col[2] * 1.2], cb = [col[0] * 0.6, col[1] * 0.62, col[2] * 0.6];
      for (let k = 0; k < 5; k++) { const a = a0 + k / 5 * tau, rr = r * (0.8 + R() * 0.35); ps.push([x + Math.cos(a) * rr, y + (R() - 0.5) * r * 0.3, z + Math.sin(a) * rr]); }
      for (let k = 0; k < 5; k++) { const p = ps[k], q = ps[(k + 1) % 5]; g.triO(p, top, q, col, inn, ct, col); g.triO(p, q, bot, col, inn, col, cb); }
    };
    const pstep = Math.max(1, Math.round(8 / T.ds));
    for (let i = Math.round(180 / T.ds); i < N && T.hy[i] < y0 + 34; i += pstep) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
      const bar = sd > 0 ? T.br[i] : T.bl[i], r1 = R(), r2 = R(), r3 = R();
      const off = bar + 6 + r1 * 36, [x, z] = pos(i, sd, off, (r2 - 0.5) * 10);
      if (!mine(x, z, i, sd, bar) || lc(x, z) !== 1 || slope(x, z) > 0.9) continue;
      const y = gH(x, z), dx = gH(x + 2, z) - gH(x - 2, z), dz = gH(x, z + 2) - gH(x, z - 2), dry = -dz + 0.7 * dx;   // (x east, z south: falling to the south or the west)
      const p = sst(y0 + 27, y0 + 12, y) * (dry > 0.4 ? 0.8 : dry > -0.2 ? 0.35 : 0); if (r3 > p) continue;
      const g = soft.get(x, z), h = 11 + R() * 6, rb = 0.24 + h * 0.012, a0 = R() * tau;
      cone(g, x, y - 0.3, z, rb, h, 5, vary(bark[0], R, 0.08), vary(bark[1], R, 0.08), a0);
      const col = vary(ponC[Math.floor(R() * 3)], R, 0.1);
      blob(g, x + (R() - 0.5) * 0.6, y + h * 0.84, z + (R() - 0.5) * 0.6, h * 0.17, 1.0, 0.8, col);   // the rounded top
      const nc = 3 + (R() < 0.5 ? 1 : 0);
      for (let k = 0; k < nc; k++) { const a = a0 + (k + R() * 0.6) / nc * tau, o = h * (0.14 + R() * 0.08);   // open clumps on the upper branches
        blob(g, x + Math.cos(a) * o, y + h * (0.6 + R() * 0.18), z + Math.sin(a) * o, h * (0.1 + R() * 0.03), 0.9, 0.8, vary(col, R, 0.08)); }
      st.ponderosa++;
    }
    soft.done();
    ctx.out.pikesgRastje = st;
  };

  const base = World.ext.goreRob;
  const f = function (ctx, id, o) {
    const r = base.call(this, ctx, id, o);
    if (id === 'pikes') try { build(ctx, o); } catch (e) { console.error('world-pikesg:', e); }
    return r;
  };
  Object.assign(f, base);
  World.ext.goreRob = f;
})();

/* =========================================================================
   WORLD — Pikes Peak on its historic gravel road ('pikesg'): the race day beside the road (World.ext.pikesgDan, called by the end of pkHistoric
   in js/world-pikes.js). The gravel years (before 2011, docs/proge/pikesg.md, »Dan dirke«): the spectators stood only in the designated areas
   (the Halfway Picnic Grounds, the Ski Area hairpin, Glen Cove, Devil's Playground, Boulder Park), camped there the night before, and those
   areas had their own portable toilets, a canopy or two and a marshal with cones at the entrance; wooden sawhorse barricades closed the
   areas' ends. pkHistoric already has the hay bales, drums, fences, cars and huts, pkRaceOps the marshal posts and the rescue vehicles,
   pkFans5 the camps: this adds only what was missing, in the same vocabulary as the paved road's race day (js/world-pikes-dan.js, #1702),
   period plain: no steel fences, no feather flags, no blue padded barrier, no scaffold. The user chooses (docs/vprasanja.md, `pikesg-dan-dirke`):
   a, the start and the finish only; b, a + the designated areas; c (default), b + the sawhorses that close the walkways at the ends of the start
   crowd and of every area; ?pikesgDan=a|b|c|0 for the screenshots. Static scenery in the builder's chunks (no new material, no new draw call),
   at or beyond the barrier line, nothing collides; the marshals are crowd staff. Own random stream.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext) return;
  const API = World.api, { box, clamp, cone, cyl, crAt, crowdPut, rng } = API;
  if (!box || !crAt || !crowdPut || !rng || !API.sync) return;
  let T; API.sync.push(() => { ({ T } = API); });

  const opt = () => { let v = null; try { v = new URLSearchParams(location.search).get('pikesgDan'); } catch (_) { v = null; } return v === 'a' || v === 'b' || v === '0' ? v : 'c'; };

  World.ext.pikesgDan = function (K, fn) {
    const o = opt(), st = K.out.pkgDan = { opt: o, wc: 0, canopy: 0, bar: 0, cone: 0, marshal: 0 };   // (counts, for the tests and the screenshot tools)
    if (o === '0' || !T) return;
    const R = rng(9779), { scen, sStart, sFin, CR } = K, gy = fn.pkGround, near = fn.pkNear, PI = Math.PI, sMax = (K.N - 3) * T.ds;
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.44, 0.08], POLE = [0.5, 0.5, 0.52], WOOD = [0.62, 0.5, 0.36], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08];
    const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72], [0.78, 0.2, 0.16], [0.86, 0.72, 0.3]];   // canopies: one colour each, no lettering
    const WC = [[0.24, 0.5, 0.7], [0.3, 0.58, 0.5], [0.56, 0.6, 0.64]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => K.noShadow(x, z), GS = (x, z) => scen.get(x, z);   // small things cast no shadow; vehicles and canopies do

    // a point 'ex' beyond the barrier line on 'side' at s (as in js/world-pikes-dan.js)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), w = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * w, z = q.pz + q.nz * w;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // a landmark, a hut, a parked car stands here
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const free = (p, r, dd, mr) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= mr;
    const claim = (p, r) => { mine.push([p.x, p.z, r]); const e = { x: p.x, z: p.z, r: r + 1.6 }; K.excl.push(e); K.crSoft.add(e); return p; };   // (1.6: a boulder's own radius; soft: trees and boulders keep clear, the crowds stay as they are)
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) return claim(p, r); } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += rough(p.x, p.z, 2.5) + (hard(p.x, p.z) ? 3 : 0); b += rough(q.x, q.z, 2.5) + (hard(q.x, q.z) ? 3 : 0); } return a <= b ? 1 : -1; };

    /* ---- the pieces ---- */
    const marshal = (p, k) => { if (near(p.x, p.z).dd < 0.5) return; if (crowdPut(CR, p.x, gy(p.x, p.z), p.z, -p.ox, -p.oz, { col: k % 2 ? HIO : HIY, staff: true, pose: 0 }, 1)) st.marshal++; };
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); st.cone++; };
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex); if (near(p.x, p.z).dd >= 0.3 && !hard(p.x, p.z)) trafficCone(p); } };
    const toilet = (p, col) => {   // portable toilet, door towards the road
      const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(col, 1.25), null, true); st.wc++;
    };
    const toilets = (sa, sb, n, side, exs) => { const c = pick(WC), p = spot(sa, sb, side, exs, 0.7 * n + 0.4, 2, 0.7); if (!p) return;   // a row of n, side by side along the road
      for (let k = 0; k < n; k++) { const w = pt(p.s + (k - (n - 1) / 2) * 1.32, side, p.ex); if (near(w.x, w.z).dd >= 1.5 && !hard(w.x, w.z)) toilet(w, c); } };
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = GS(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4); st.canopy++;
    };
    const sawhorse = (p, rot) => {   // a wooden sawhorse barricade, 2 m: two A legs, two boards striped orange and white
      const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, 1) - 0.03;
      for (const d of [-0.85, 0.85]) { box(g, p.x + c * d, y, p.z + s * d, 0.07, 1.02 + p.y - y, 0.5, rot, WOOD, null, true); }
      for (const h of [0.5, 0.86]) for (let k = 0; k < 4; k++) { const d = -0.75 + k * 0.5; box(g, p.x + c * d, p.y + h, p.z + s * d, 0.5, 0.2, 0.04, rot, k % 2 ? WHITE : ORANGE, null, true); }
      st.bar++;
    };

    /* ---- the start and the finish (a): toilets, cones, marshals, a canopy, sawhorses (the paddock behind the start line, its huts, tents and
       trailers are the builder's: js/world-pikes.js, START; nothing goes on that pad) ---- */
    {
      const s0 = sStart, sd = calmer(s0 + 64, s0 + 110, 6);
      toilets(s0 + 64, s0 + 110, 3, sd, [5, 6.5, 8]);
      const p = spot(s0 + 66, s0 + 112, -sd, [5.5, 7.5, 9.5], 2.3, 3, 0.8); if (p) canopy(p, TENTS[0]);
      conesRow(s0 + 3, 4, 1, 0.35, 3.4); conesRow(s0 + 3, 4, -1, 0.35, 3.4);
      for (let k = 0; k < 2; k++) marshal(pt(s0 - 4 + k * 5, sd, 1.9), k);
      if (o === 'c') for (const side of [-1, 1]) { const q = spot(s0 + 60, s0 + 66, side, [1.6, 2.4], 1.1, 1.2, 0.8); if (q) sawhorse(q, Math.atan2(q.oz, q.ox)); }   // the start crowd's end
    }
    {
      const s1 = sFin, sd = calmer(s1 + 6, Math.min(sMax, s1 + 40), 6);
      toilets(Math.min(sMax, s1 + 34), Math.min(sMax, s1 + 70), 2, sd, [4.5, 6, 7.5]);   // (past the summit sign at 24 m, not in front of it)
      const p = spot(s1 - 40, s1 - 12, -sd, [5.5, 7.5, 9.5], 2.3, 3, 1.1); if (p) canopy(p, TENTS[3]);
      conesRow(s1 + 8, 3, 1, 0.35, 2.4); conesRow(s1 + 8, 3, -1, 0.35, 2.4);
      for (let k = 0; k < 3; k++) marshal(pt(Math.min(sMax, s1 + 14 + k * 1.6), -sd, 1.8), k);
    }

    /* ---- the designated spectator areas (b): toilets, a canopy, a marshal and cones at the entrance; (c) sawhorses at the far end ---- */
    if (o === 'a') return;
    for (const [d, n, b0 = -50, b1 = 170] of [[1000, 3], [1959, 2], [2620, 3], [3990, 3], [5310, 2, -58, 162]]) {   // b0, b1: the sawhorses (5310: in the gaps between the snow banks and the boulders)
      const s0 = sStart + d; if (s0 > sFin - 60) continue;
      const sd = calmer(s0 - 30, s0 + 60, 6);
      toilets(s0 - 40, s0 + 40, n, sd, [5, 6.5, 8, 10]);
      const p = spot(s0 - 20, s0 + 60, sd, [6.5, 8.5, 10.5], 2.3, 3.5, 1); if (p) canopy(p, TENTS[(d / 10 | 0) % TENTS.length]);
      conesRow(s0 - 44, 3, sd, 0.4, 2.4); marshal(pt(s0 - 38, sd, 1.9), 0);
      if (o === 'c') for (const s of [s0 + b0, s0 + b1]) { const q = spot(s - 6, s + 6, sd, [1.6, 2.4, 3.2], 1.1, 1.2, 0.8); if (q) sawhorse(q, Math.atan2(q.oz, q.ox)); }   // across the walkway beside the road
    }
  };
})();

/* =========================================================================
   The edge of the gravel (pikesg only; P18, docs/proge/pikesg.md). The old road had no edge line: the graders pulled a light windrow to the side, traffic and
   storms threw the loose gravel over it, and the granite beside the road weathers into the same pinkish grus the road was made of. So the windrow is as light
   as the road and runs out raggedly over the verge, and the ground next to it is bare grus, from a hand's width to several metres (wider below the road), and
   only then the forest floor or the tundra. Only what is already built changes (colours, normals, bare-ground weights, the windrow's outer foot); the one thing
   added, the slabs fallen from the steep cuts, goes into the scenery's own chunks. No draw call more, none of the builder's random numbers; the roadway's shape and everything a car touches stay as they are.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext || !World.ext.pikesgDan) return;
  const API = World.api, { clamp, lerp, sstep, valueNoise2 } = API;
  if (!clamp || !lerp || !sstep || !valueNoise2 || !API.sync) return;
  let T, LOD, edge = null; API.sync.push(() => { ({ T, LOD } = API); });

  const LOW = [0.57, 0.455, 0.375], HIGH = [0.56, 0.475, 0.405];   // dry granite grus: more orange in the forest, paler above the treeline (below the ground shader's snow threshold)
  const key = (x, z) => Math.round(Math.fround(x) * 4096) * 67108864 + Math.round(Math.fround(z) * 4096);
  const nA = valueNoise2(6113, 1), nB = valueNoise2(6127, 1), nC = valueNoise2(6131, 1);
  const up = (y) => sstep(150, 290, y);   // 0 in the forest, 1 above the treeline
  const grus = (x, y, z) => { const h = up(y), t = 0.9 + 0.2 * nB(x / 9, z / 9); return LOW.map((v, m) => lerp(v, HIGH[m], h) * t); };
  // how bare the ground is d metres beyond the windrow: the gravel thrown off the road (r: how far it reaches there) ...
  const bare = (d, r) => 1 - sstep(r - 0.8, r + 2.2, d);
  // how many loose stones lie there (the ground shader's own granite stones): close together at the windrow, scattered where the gravel ends
  const stones = (x, z, d, r) => lerp(0.78, 0.3, sstep(0, r + 1.5, d)) * (0.86 + 0.28 * nB(x / 6, z / 6));
  // the snow drifts beside the road stay whole, their thin rims too (darker than the snow, but never as warm as the gravel): 1 = snow
  const snow = (r, g, b) => { const m = Math.min(r, g, b); return Math.max(sstep(0.58, 0.64, m), sstep(0.46, 0.58, m) * sstep(0.8, 0.88, b / r)); };
  const DAMP = [0.8, 0.84, 0.85];   // the gravel a melting drift keeps wet
  // ... and the cut banks above the road and the side-cast fill below it, patchy, fading out 5 to 17 m from the roadway (sl: the slope); where the road climbs the mountain's side leg above leg, the steep ground between
  // them is all cut and fill (up to BANK m away). The steepest keeps its rock in places
  const BANK = 32, bank = (x, y, z, d, sl) => { const far = lerp(17, BANK, sstep(0.35, 0.7, sl) * sstep(60, 150, y));
    return sstep(0.24, 0.5, sl) * (1 - sstep(far * 0.3, far, d)) * (0.72 + 0.28 * sstep(0.3, 0.62, nC(x / 7, z / 7))) * (1 - 0.92 * sstep(0.95, 1.3, sl) * sstep(0.46, 0.56, nC(x / 11 + 40, z / 11))); };
  // ... but a slope left alone for some years grows over: bunch grass, sedge and low herbs in patches 5 to 30 m across, closed on the gentler ground, thinner towards the summit, none on the steepest cuts nor within a few metres of the windrow,
  // where the grader and the thrown gravel keep the soil bare (gv: 0 bare, 1 grown over). TURF: their colour in summer, TURF2 the drier tussocks between
  const GREEN = 95, TURF = [0.275, 0.375, 0.145], TURF2 = [0.385, 0.415, 0.2], nV = valueNoise2(6143, 1);
  const green = (x, y, z, d, sl) => d < 2 || d > GREEN ? 0 : sstep(lerp(0.2, 0.3, up(y)), lerp(0.46, 0.54, up(y)), 0.62 * nV(x / 15, z / 15) + 0.38 * nB(x / 6.3 + 20, z / 6.3)) * sstep(2, 6.5, d) * (1 - sstep(GREEN * 0.6, GREEN, d)) * (1 - sstep(0.85, 1.2, sl)) * lerp(1, 0.3, sstep(230, 350, y));

  const rob = (K, fn) => {
    const P = K.P, vp = P && P.vp, N = K.N, tm = K.tex.makadam; edge = null; if (!K.mk || !vp || !K.flatAt || !tm.pkM) return;
    const gm = API.pkGMean, mk = tm.pkM, gH = fn.pkGround, at = new Map(), tiles = new Set(), foot = [[], []], reach = [new Float32Array(N), new Float32Array(N)], top = [new Float32Array(N), new Float32Array(N)];
    const W = (si, i, k) => { const q = vp[si][i][k], o = (si ? 1 : -1) * q[0]; return [T.px[i] + T.nx[i] * o, T.hy[i] + q[1], T.pz[i] + T.nz[i] * o]; };
    for (let si = 0; si < 2; si++) for (let i = 0; i < N; i++) {
      const s = i * T.ds, q = vp[si][i], e = W(si, i, 3), sd = si ? 1 : -1, x5 = e[0] + T.nx[i] * sd * 4, z5 = e[2] + T.nz[i] * sd * 4, h5 = gH(x5, z5);
      const low = sstep(0.4, 3, T.hy[i] - h5), a = nA(s / 26, si * 31 + 3), b = nB(s / 9, si * 17 + 5), c = nC(s / 3.3, si * 23 + 7), sl = Math.abs(h5 - e[1]) / 4;
      const di = sstep(0.4, 2.2, h5 - T.hy[i]) * (0.4 + 0.6 * nB(s / 23, si * 37 + 9));   // below a cut bank: the ditch the graders kept open, fine damp silt in it (only its look: no deeper than the verge is)
      const r0 = reach[si][i] = Math.max(0.6, 1.2 + 5 * a * (0.45 + 0.9 * b) + 2 * low * b + 2.4 * (c - 0.5));
      const i0 = Math.max(0, i - 2), i1 = Math.min(N - 1, i + 2);
      for (let k = 0; k < 4; k++) {
        const p = W(si, i, k), u = W(si, i0, k), v = W(si, i1, k), l = W(si, i, Math.max(0, k - 1)), r = k < 3 ? W(si, i, k + 1) : [x5, h5, z5], d = q[k][0] - q[0][0];
        const A = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], B = [r[0] - l[0], r[1] - l[1], r[2] - l[2]];
        let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const L = Math.hypot(n[0], n[1], n[2]) || 1, f = n[1] < 0 ? -1 / L : 1 / L; n = n.map(h => h * f);
        if (di && !k) { const t = 0.28 * di, M = Math.hypot(n[0] + T.nx[i] * sd * t, n[1], n[2] + T.nz[i] * sd * t); n = [(n[0] + T.nx[i] * sd * t) / M, n[1] / M, (n[2] + T.nz[i] * sd * t) / M]; }
        const g = k ? Math.max(bare(d, r0), k > 1 ? bank(p[0], p[1], p[2], d, sl) : 0) : 1;
        const wet = k === 1 ? 1 - 0.15 * di : 1; at.set(key(p[0], p[2]), { n, g, g0: g, c: grus(p[0], p[1], p[2]).map(v => v * wet), st: stones(p[0], p[2], d, r0), si, i, k });
        tiles.add(K.flatAt(p[0], p[2])[0]);
      }
    }
    for (const q of tiles) for (let o = 0; o < q.P.length; o += 3) {
      const e = at.get(key(q.P[o], q.P[o + 2])); if (!e) continue;
      const g = e.g = e.g0 * (1 - snow(q.C[o] * gm, q.C[o + 1] * gm, q.C[o + 2] * gm));
      if (g > 0) { for (let m = 0; m < 3; m++) q.C[o + m] = lerp(q.C[o + m], e.c[m] / gm, g); P.gola.set(Math.fround(q.P[o]) + ',' + Math.fround(q.P[o + 2]), g); }
      (foot[e.si][e.i] || (foot[e.si][e.i] = []))[e.k] = [q.C[o] * gm, q.C[o + 1] * gm, q.C[o + 2] * gm];
      for (let m = 0; m < 3; m++) q.N[o + m] = e.n[m];
    }
    // the windrow: a soft low ridge, its crest a little lighter than the road (dry, loose, never driven on), its foot spilt over the verge, here a hand's width, there a metre and a half
    const strips = K.root.children.filter(m => { const a = m.geometry && m.geometry.attributes; return a && a.color && a.uv && a.normal && !a.paint && m.material && m.material.userData.wear; });
    if (strips.length) shade(strips[0].material, '', (full, low) => ROAD(full, low) + `  diffuseColor.rgb *= 1.0 - ${low ? '0.19 * pgWet * smoothstep( 6.2, 6.8' : '0.175 * pgWet * smoothstep( 6.7, 7.4'}, abs( vRd.x ) );`, false, SHADOW);
    const each = (fn2) => { for (const m of strips) { const g = m.geometry.attributes; for (let v = 0; v < g.uv.count; v++) { const o = g.uv.getX(v) * 8 - 7; if (o) fn2(g, v, o > 0 ? 1 : 0, clamp(Math.round(g.uv.getY(v) * 8 / T.ds), 0, N - 1), Math.abs(o) < 7.2 ? 0 : Math.abs(o) < 7.7 ? 1 : 2); } } };
    each((g, v, si, i, r) => { if (r === 1) top[si][i] = g.position.getY(v) - T.hy[i]; });
    // Across the side roads' mouths the builder lays the windrow flat, and a gravel side road's surface starts there in one straight line, a finger's breadth above the road. The wheels drag the road's gravel out over that line:
    // the strip lies on the side road too (lane: the height of its surface at a point, null beside it)
    const cell = (x, z) => Math.floor(x / 6) * 65536 + Math.floor(z / 6), lanes = new Map(), by = new Set(), X = (si, i, o) => T.px[i] + T.nx[i] * (si ? o : -o), Z = (si, i, o) => T.pz[i] + T.nz[i] * (si ? o : -o);
    for (let si = 0; si < 2; si++) for (let i = 0; i < N; i++) if (top[si][i] > 0 && top[si][i] < 0.03) for (const o of [7.1, 9, 11]) { const x = X(si, i, o), z = Z(si, i, o); lanes.set(cell(x, z), []); by.add(K.flatAt(x, z)[0]); }
    for (const q of by) for (let o = 0; o < q.P.length; o += 9) { if (at.has(key(q.P[o], q.P[o + 2]))) continue;
      for (const c of new Set([0, 3, 6].map(v => cell(q.P[o + v], q.P[o + v + 2])))) { const l = lanes.get(c); if (l) l.push(q.P.slice(o, o + 9)); } }
    const lane = (x, z) => { let h = null; for (const t of lanes.get(cell(x, z)) || []) {
      const a = t[3] - t[0], b = t[5] - t[2], c = t[6] - t[0], d = t[8] - t[2], e = x - t[0], f = z - t[2], D = a * d - b * c; if (Math.abs(D) < 1e-6) continue;
      const u = (e * d - f * c) / D, w = (a * f - b * e) / D; if (u > -1e-3 && w > -1e-3 && u + w < 1.001) h = Math.max(h === null ? -1e9 : h, t[1] + u * (t[4] - t[1]) + w * (t[7] - t[1])); } return h; };
    const onLane = (si, i, o) => { const y = top[si][i] < 0.03 ? lane(X(si, i, o), Z(si, i, o)) : null; return y === null ? null : y - T.hy[i]; };
    each((g, v, si, i, r) => {
      if (!r) { g.color.setZ(v, g.color.getZ(v) * lerp(0.97, 0.94, up(T.hy[i]))); const y = onLane(si, i, T.w + 0.04); if (y !== null) g.position.setY(v, T.hy[i] + y + 0.015); return; }
      const sd = si ? 1 : -1, s = i * T.ds, n9 = nC(i * 0.9, sd * 9) - 0.5, u = up(T.hy[i]), out = 0.3 * nA(s / 5.3, si * 19 + 6), hl = onLane(si, i, T.w + 0.4 + out), h = top[si][i] >= 0.03 ? top[si][i] : hl === null ? 0.04 : hl + 0.035;
      if (r === 1) { const t = sd * 0.12 * n9, L = Math.hypot(1, t), k = 0.84 + 0.3 * nB(s / 6.1, si * 29 + 8), o = T.w + 0.4 + out; g.normal.setXYZ(v, T.nx[i] * t / L, 1 / L, T.nz[i] * t / L); g.color.setXYZ(v, g.color.getX(v) * k, g.color.getY(v) * k * 0.99, g.color.getZ(v) * k * 0.94);
        g.position.setXYZ(v, X(si, i, o), T.hy[i] + h, Z(si, i, o)); g.uv.setX(v, (sd * o + 7) / 8); return; }
      const q = vp[si][i], e = Math.max(out - 0.1, lerp(1.8, 2.5, u) * sstep(0.2, 0.85, nC(s / 4.1, si * 41 + 1)) * (0.3 + 0.9 * nB(s / 15, si * 13 + 2)) + lerp(0.25, 0.6, u) * (nA(s / 2.3, si * 7 + 4) - 0.4));
      const o = q[0][0] + e, k = o < q[1][0] ? 0 : 1, t = clamp((o - q[k][0]) / (q[k + 1][0] - q[k][0]), 0, 1), yl = onLane(si, i, o), y = (yl === null ? lerp(q[k][1], q[k + 1][1], t) : yl) - 0.03;
      g.position.setXYZ(v, X(si, i, o), T.hy[i] + y, Z(si, i, o)); g.uv.setX(v, (sd * o + 7) / 8);
      const tn = sd * ((h - y) / (0.5 + e) * 0.2 + 0.12 * n9), L = Math.hypot(1, tn); g.normal.setXYZ(v, T.nx[i] * tn / L, 1 / L, T.nz[i] * tn / L);
      const f = foot[si][i]; if (!f || !f[k] || !f[k + 1]) return;
      g.color.setXYZ(v, ...[0, 1, 2].map(m => lerp(f[k][m], f[k + 1][m], t) / mk[m] * [0.96, lerp(0.885, 0.86, u), lerp(0.81, 0.73, u)][m]));
    });
    // the road itself: above the treeline its violet cast (the cool light up there on the packed ruts) goes back to the hue of the pink grus beside it. Only the blue: the red channel carries the relief's shading
    for (const m of K.root.children) { const a = m.geometry && m.geometry.attributes; if (!a || !a.paint || !a.color || !m.material || !m.material.userData.wear) continue;
      for (let v = 0; v < a.color.count; v++) { const u = up(a.position.getY(v)) * (1 - a.paint.getX(v)); if (u > 0) a.color.setZ(v, a.color.getZ(v) * (1 - 0.05 * u)); } }
    edge = { at, reach };
    fallen(K, fn, (si, i) => top[si][i] < 0.03);
  };

  // What the steep cuts let go of lies at their foot: sharp slabs of the same granite, a foot to two across, thick against the bank and thinner towards the windrow, in spells along the road (a slope gives way here
  // and there) and not at the side roads' mouths. (Anything smaller is in the ground's own picture already.) They lie along the slope, go into the scenery's chunks that are there anyway (no draw call more) and stand no
  // higher than 0.25 m: a car may drive up these banks
  const fallen = (K, fn, mouth) => {
    const R = API.rng(73037), gH = fn.pkGround, N = T.px.length, few = LOD.tier === 0; let n = 0;
    for (let i = 2; i < N - 2; i++) for (const sd of [-1, 1]) {
      const b = sd > 0 ? T.br[i] : T.bl[i], at = (o, l) => [T.px[i] + T.nx[i] * sd * o - T.nz[i] * l, T.pz[i] + T.nz[i] * sd * o + T.nx[i] * l], h = (o) => { const p = at(o, 0); return gH(p[0], p[1]); };
      let ft = 0, sl = 0; for (let o = b + 0.5; o < b + 8 && !ft; o += 1) { sl = (h(o + 2) - h(o)) / 2; if (sl > 0.42) ft = o; }
      if (!ft || mouth(sd > 0 ? 1 : 0, i)) continue;
      const w = sstep(0.42, 0.75, sl) * sstep(0.8, 2.6, h(ft + 4) - h(ft)) * (0.2 + 1.6 * sstep(0.45, 0.72, nA(i * T.ds / 9, 31 + sd)));
      for (let k = (few ? 1.8 : 3.4) * w; k > R(); k--) {
        const r = 0.13 + 0.17 * Math.pow(R(), 2), u = R(), [x, z] = at(Math.max(b + 0.9, ft + 1.6 - 3.4 * u * u - 4 * r * R()), (R() - 0.5) * 2 * T.ds), q = fn.pkNear(x, z);
        const g = K.scen.map.get(Math.floor(x / K.scen.size) + ',' + Math.floor(z / K.scen.size)); if (q.d < 8.3 || !g || g.empty || K.excluded(x, z)) continue;
        const y = gH(x, z), gx = gH(x + 0.5, z) - gH(x - 0.5, z), gz = gH(x, z + 0.5) - gH(x, z - 0.5), hg = Math.min(0.25, r * (0.55 + 0.5 * R())), e = 0.6 + 0.4 * R(), a0 = R() * 6.283, ca = Math.cos(a0), sa = Math.sin(a0);
        const c0 = grus(x, y, z), l = (c0[0] + c0[1] + c0[2]) / 3, m = R() < 0.3 ? 0.45 : 0.12 * R(), f = 0.96 + 0.34 * R(), c = [1.05, 1, 0.92].map((v, s) => lerp(c0[s], l, m) * f * v), cB = c.map(v => v * 0.72), cT = c.map(v => v * 1.08), nk = few ? 4 : 5, B = [], M = [];
        const pt = (a, p, v) => { const px = Math.cos(a) * p, pz = Math.sin(a) * p * e, dx = px * ca - pz * sa, dz = px * sa + pz * ca; return [x + dx, y + gx * dx + gz * dz + v, z + dz]; };
        for (let s = 0; s < nk; s++) { const a = (s + 0.6 * R()) / nk * 6.283; B.push(pt(a, r * (0.95 + 0.25 * R()), -0.06)); M.push(pt(a + 0.25 * (R() - 0.3), r * (0.62 + 0.3 * R()), hg * (0.7 + 0.3 * R()))); }
        const tp = pt(R() * 6.283, r * 0.3 * R(), hg), inn = [x, y - 0.1, z];
        for (let s = 0; s < nk; s++) { const s2 = (s + 1) % nk; g.quadO(B[s], B[s2], M[s2], M[s], null, inn, null, [cB, cB, c, c]); g.triO(M[s], M[s2], tp, cT, inn, cT, cT); }
        n++;
      }
    }
    K.out.pikesgKamni = n;
  };

  // the gravel the summer storms washed off the road (the erosion that had it paved): every 45 to 130 m a tongue of it from the road's low edge down the steepest way, broader and thinner as it goes, up to 45 m long
  const CELL = 12, cell = (x, z) => (Math.floor(x / CELL) + 2000) * 4096 + Math.floor(z / CELL) + 2000;
  const washed = (o) => {
    const R = API.rng(73021), cells = new Map(), from = [], gH = o.gH;
    const put = (p) => { const r = p[2], ks = new Set([cell(p[0] - r, p[1] - r), cell(p[0] + r, p[1] - r), cell(p[0] - r, p[1] + r), cell(p[0] + r, p[1] + r)]); for (const k of ks) { const l = cells.get(k); if (l) l.push(p); else cells.set(k, [p]); } };
    for (let s = T.startS + 40 + 40 * R(); s < T.len - 40; s += 45 + 85 * R()) {
      const i = T.idx(s), L = 14 + 31 * R(), g0 = 0.65 + 0.35 * R(); let sd = 0, off = 0, drop = 1.2;
      for (const q of [-1, 1]) { const b = q > 0 ? T.br[i] : T.bl[i], h = T.hy[i] - gH(T.px[i] + T.nx[i] * q * (b + 14), T.pz[i] + T.nz[i] * q * (b + 14)); if (h > drop) { drop = h; sd = q; off = b; } }
      if (!sd) continue;
      let dx = T.nx[i] * sd, dz = T.nz[i] * sd, x = T.px[i] + dx * (off - 1), z = T.pz[i] + dz * (off - 1);
      for (let l = 0; l < L; l += 1.5) {
        const q = o.near(x, z), d = q.d, j = q.i; if (Math.abs(j - i) * T.ds > 60 && d < 11.5) break;   // (down to the next leg's ditch)
        const gx = gH(x + 1.5, z) - gH(x - 1.5, z), gz = gH(x, z + 1.5) - gH(x, z - 1.5), m = Math.hypot(gx, gz) || 1e-6, sl = m / 3; if (l > 9 && sl < 0.04) break;
        put([x, z, lerp(3.4, 5.4, l / L), g0 * (1 - sstep(0.5, 1.05, l / L)) * (1 - sstep(0.95, 1.4, sl))]);   // (not on the bare steep rock)
        dx = 0.55 * dx - 0.45 * gx / m; dz = 0.55 * dz - 0.45 * gz / m; const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n; x += dx * 1.5; z += dz * 1.5;
      }
      from.push(Math.round(s));
    }
    return { from, at: (x, z) => { const l = cells.get(cell(x, z)); let b = 0; if (l) for (const p of l) { const d = Math.hypot(x - p[0], z - p[1]); if (d < p[2]) b = Math.max(b, p[3] * (1 - sstep(p[2] * 0.3, p[2], d))); } return b; } };
  };

  // the ground's own grid beyond the verge (5 m) and the side roads' mouths laid on it: the same bare grus, and loose granite stones in it
  // Two things the built materials miss at the edge, added to their shaders (pgWet: how wet it is, 0 in the dry; vGr: how bare the ground is, and how much of it is bare rock).
  // The rain: the game darkens the road through its material's colour (js/render.js, applyRoad), the ground beside it stayed bone dry, so the pale edge shone along a dark road. The ground takes the same call, but only
  // hands it on to its shader (ground: true): loose gravel takes the water in as the road does, turf and rock under half as much; the windrow, outside the wheels' film of water, darkens a little more than the road's colour.
  // The colour: the ground's shader strews tundra and grass over everything in its own soft blotches, so the gravel turned green next to the windrow: where the ground is bare it keeps its own hue
  // The road: graded and packed before the race, even, with fine streaks along it. The layers it is built from are made for rough farm tracks and made a ploughed field of it, so their strong shapes are calmed here, in their own lines (tests/pikesg.test.js
  // checks that those lines are still there). FLAT: js/makadam-relief.js paints its slopes light and dark into the road's colours; the road's own picture presses that together, the shared gravel's packed tone took it as it is and the road lay in bands.
  // CALM (js/world-cesta.js, VISOKA and SREDNJA): the small lumps nearly flat; the washboard only where the road bends, in straighter ribs; the water of the wheel tracks and the low line in short puddles here and there, with a muddy edge, not in one
  // ribbon. FINE (NIZKA, where the road is one picture): the pebbles half as big. uCgK: fewer potholes and fainter wheel tracks than the layer's own setting. uVzK: the shade of the uneven ground (js/vzmetenje.js) fainter, on the road more than beside it.
  const FLAT = 'pow( clamp( vColor.r / 0.88, 0.4, 1.7 ), - 0.8 * ( 1.0 - smoothstep( 7.0, 7.5, abs( vRd.x ) ) ) )';
  const CALM = [['+ uCgK.w * ( 0.25 + 0.6 * cgN.r )', '+ 0.15 * uCgK.w * ( 0.25 + 0.6 * cgN.r )'], ['cgK = uCgK.w * cgOn', 'cgK = uCgK.w * cgOn * smoothstep( 0.5, 1.8, abs( cgR ) )'], ['+ 0.45 * ceNz.r ), cgK', '+ 0.15 * ceNz.r ), cgK'],
    ['* uCgA, cgE3 )', '* uCgA, cgE3 ) * ' + FLAT],
    ['ceVoda = cgOn * max( cgI, cgV );', `ceVoda = cgOn * max( cgI, cgV );
  { vec4 pgK = texture2D( uCeN, vec2( vCgO.x * 16.0 / 4.1 + 0.43, vCgS / 17.0 ) );
    ceVoda = max( max( ceVoda * smoothstep( 0.34, 0.5, pgK.r ), cgOn * cgI ), 1.35 * sqrt( ceKol ) * smoothstep( 0.44, 0.62, pgK.r + 0.55 * ( texture2D( uCeN, vec2( vCgO.x * 16.0, vCgS ) / 3.1 + 0.27 ).r - 0.5 ) ) * min( 1.0, 0.35 + 2.0 * vCgE.w ) );
    float pgT = smoothstep( 0.08, 0.5, ceVoda + 0.25 * ( ceNz.r - 0.5 ) - 0.35 * cgS ); ceVoda = ( mix( - 0.2, 0.6, pgT ) - 0.34 * ( ceNz.r - 0.5 ) ) / 0.75; }`]];
  const FINE = [['texture2D( map, vUv )', 'texture2D( map, vUv * 2.0 )']];
  const shade = (mt, vert, frag, ground, light) => {
    if (!mt || mt.userData.pgWet || !mt.onBeforeCompile) return; const W = mt.userData.pgWet = { value: 0 }, f = mt.onBeforeCompile, k = mt.customProgramCacheKey, ms = mt.color.multiplyScalar;
    if (ground) mt.userData.wet = true; mt.color.multiplyScalar = function (v) { W.value = (1 - v) / 0.36; return ground ? this : ms.call(this, v); };
    mt.onBeforeCompile = function (sh, r) { f.call(this, sh, r); sh.uniforms.pgWet = W; const key = mt.customProgramCacheKey(), full = /cestaProdT?\|/.test(key), low = /cestaProdN/.test(key), U = mt.userData.ceProd || mt.userData.ceProdN;
      if (!ground) { if (U) U.uCgK.value.set(...(full ? [0.3, 1.3, 0.2, 0.7] : [0.3, 1.3, 0.35, 0.3])); if (low) for (const [a, b] of FINE) sh.fragmentShader = sh.fragmentShader.replace(a, b);
        sh.uniforms.pgSF = { value: new THREE.Vector2(T.startS, T.finishS) }; sh.uniforms.pgCp = { value: new THREE.Vector4(...[0, 1, 2, 3].map(q => T.cpS[q] || -99)) };; }   // (the lines, drawn in LINES below)
      if (vert) sh.vertexShader = sh.vertexShader.replace('void main() {', vert);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', 'uniform float pgWet;\n' + (ground ? '' : 'uniform vec2 pgSF; uniform vec4 pgCp;\n') + (vert ? 'varying vec2 vGr;\n' : '') + `#include <common>\n#define uVzK ( uVzK * ${ground ? 0.55 : 0.3} )`).replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\n' + (typeof frag === 'function' ? frag(full, low) : frag));
      if (ground) { const lo = sh.fragmentShader.includes('pkSj = getShadowMask();'), hi = '* mix( vec3( 1.0 ), vec3( 0.95, 1.0, 1.1 ), pgHi ) * clamp( 1.0 + pkE';   // (lo, NIZKA: the shared shader reads the shadow once, into pkSj, and only where the sun reaches at all; its shade is darker and needs more)
        sh.fragmentShader = sh.fragmentShader.replace('getShadowMask() * clamp( 1.0 + pkE', '( pgMs = getShadowMask() ) ' + hi).replace('pkSj = getShadowMask();', 'pgMs = pkSj = getShadowMask();').replace('pkSj * clamp( 1.0 + pkE', 'pkSj ' + hi).replace('*= 1.0 + pkK * vec3( 1.12, 1.0, 0.84 )', `*= 1.0 + mix( pkK, 0.35 * ${DAY('pkLc')}, pgSh * ( 1.0 - pgMs ) ) * mix( mix( vec3( 1.12, 1.0, 0.84 ), ${lo ? 'vec3( 1.88, 1.48, 1.13 )' : 'vec3( 1.37, 1.05, 0.58 )'}, pgSh * ( 1.0 - pgMs ) ), mix( vec3( 0.97, 0.61, 0.33 ), vec3( 0.84, 0.7, 0.53 ), max( pgHi, smoothstep( 362.0, 385.0, vPkY ) ) ), pgFl * pgMs * smoothstep( 60.0, 250.0, vPkY ) ) + pgHi * ( 1.0 - pgMs ) * ${DAY('pkLc')} * vec3( 0.34, 0.13, -0.04 )`); }
      if (light) sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + light(full, low)); };
    mt.customProgramCacheKey = function () { return k.call(this) + '|pgW'; };
  };
  // The ground's shader gives whatever is turned from the sun light thrown back by the slopes around (pkFill, up to three times the sky's), the road's has nothing like it: a tree's shadow fell dark and blue on the road, up to twice as light
  // on the shoulder. In the shade of something (pgMs) the bare soil (pgFl), the road and its windrow now get the same small share of it, and only while the sun shines: the shadow crosses all three as one. In the sun the light thrown back keeps its strength low down; higher up, on open granite, it is as warm as the granite it comes from and weaker: a shoulder turned from the sun no longer comes out paler and bluer than the road.
  // The cuts high up (pgHi: bare, steep and above 140 to 300 m) stand in front of grey-brown hillsides and would look orange in that light and violet in the shade: theirs is paler in the sun and a little warmer in the shade.
  // On the road that shade is a little warmer than the slate blue of the open sky alone, and the pale stones stand out of it half as much (pgTo: the packed tone): they glowed in the dark.
  const DAY = (c) => `clamp( max( ${c}.r, max( ${c}.g, ${c}.b ) ) - 0.45, 0.0, 1.0 )`;
  // The road's own surface along its length, drawn over the shared gravel (js/world-cesta.js: wheel tracks, lumps, washboard, loose stones), whose variables and pictures it uses.
  // One granite: the shared loose stones are half grey and looked violet on the pinkish grit, now everything keeps its light and shade in the road's own hue. The cars sweep their line clean and pack it: even
  // and a little paler (pgB), loose grit lies beside it; in the bends the wheels throw it outwards, finer and paler stuff along the outer edge. On NIZKA the same line over the one picture, whose pale stripes and pebbles are
  // calmer, in the hue the road and its shoulder have on VISOKA (warm down in the forest, greyer above the trees; in the rain the shared wet tone only needs to be a little lighter). And no gravel road has one tone for six kilometres: patches some 15 to 60 m long are a little paler and dustier or darker and harder.
  const TONE = `diffuseColor.rgb *= 1.0 + ( 1.0 - vPaint ) * ( 1.0 - smoothstep( 6.4, 7.0, abs( vRd.x ) ) ) * ( 0.05 * sin( vRd.y * 0.13 + 1.9 * sin( vRd.y * 0.043 ) + 0.33 * vRd.x ) + 0.04 * sin( vRd.y * 0.061 - 0.5 * vRd.x + 1.4 * sin( vRd.y * 0.017 + 2.0 ) ) ) * vec3( 1.0, 1.04, 1.1 );\n`;
  // Wet, the gravel keeps the granite's hue on VISOKA and SREDNJA (the rain's grey light made it nearly blue between its two shoulders), and the outer side of the windrow is as light as the shoulder it lies on.
  const RAIN = 'diffuseColor.rgb *= 1.0 + pgWet * ( 1.0 - vPaint ) * mix( vec3( - 0.03, - 0.08, - 0.145 ), vec3( 0.13, 0.075, 0.005 ), smoothstep( 6.7, 7.6, abs( vRd.x ) ) );\n';
  // The chequered start and finish and the white line at a checkpoint: no crisp strip on loose gravel, but paint sprayed on it. The squares' edges are ragged, dust lies on them, bare stones have rolled over them, the paint
  // is thin in patches and nearly gone where the wheels run, which drag some of it a metre or two up the road. Drawn in the road's own surface (its lumps, shadows and wet), 18 squares across and two deep, as the builder's strips were.
  const LINES = (full) => `
  { vec2 pgA = vRd.y - pgSF; vec4 pgV = vRd.y - pgCp; pgV.xy = mix( pgV.xy, pgV.zw, step( abs( pgV.zw ), abs( pgV.xy ) ) );
    float pgY = abs( pgA.y ) < abs( pgA.x ) ? pgA.y : pgA.x, pgC = abs( pgV.y ) < abs( pgV.x ) ? pgV.y : pgV.x, pgS = step( abs( pgY ), abs( pgC ) ), pgO = vRd.x; if ( pgS < 0.5 ) pgY = pgC;   // (pgY: metres past the nearest line, pgS: 1 a chequered one)
    if ( abs( pgY ) < 4.0 ) {
      float pgH = mix( 0.25, 0.8, pgS );
${full ? `      vec4 pgN = texture2D( uCeN, vec2( pgO, vRd.y ) / 2.3 ), pgP = texture2D( uCeN, vec2( pgO / 1.3, vRd.y / 9.0 ) + 0.4 ); float pgK = ceKol, pgG = smoothstep( 0.42, 0.56, texture2D( uCgM, vec2( vCgS / 12.8, ( pgO + 0.185 * vCgS ) / 6.4 ) ).r ),
        pgR = dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) / max( pgTo, 0.05 );` : `      vec4 pgN = 0.5 + 0.25 * sin( vec4( 2.1, 1.3, 3.7, 2.9 ) * pgO + vec4( 1.0, 2.3, 1.9, 3.1 ) * pgY + 2.0 * sin( vec4( 4.3, 3.1, 1.7, 5.9 ) * pgY + vec4( 1.1, 2.3, 4.1, 0.7 ) * pgO ) ), pgP = pgN.wzyx;
      float pgK = exp( - pow( ( abs( pkW ) - 1.65 ) * 1.5, 2.0 ) ), pgG = smoothstep( 0.62, 0.8, pkL ), pgR = pkL / 0.514;`}
      vec2 pgQ = vec2( pgO * 1.2857, pgY * 1.25 ) + 0.3 * ( pgN.rg - 0.5 ) + 0.12 * ( pgP.ba - 0.5 ); pgQ = sin( 3.14159 * pgQ );
      float pgW2 = mix( 1.0, smoothstep( - 0.22, 0.22, pgQ.x * pgQ.y ), pgS ), pgE = pgH - abs( pgY + 0.24 * ( pgN.b - 0.5 ) ),
        pgM = smoothstep( - 0.05, 0.07, pgE ) * smoothstep( 7.0, 6.7, abs( pgO ) + 0.7 * ( pgN.g - 0.5 ) ) * ( 0.6 + 0.4 * smoothstep( 0.36, 0.56, pgN.a + 0.4 * ( pgP.r - 0.5 ) ) ) * ( 1.0 - 0.5 * pgK );
      pgM = max( pgM, 0.4 * pgK * smoothstep( pgH - 0.1, pgH + 0.1, pgY ) * smoothstep( pgH + 2.4, pgH, pgY ) * smoothstep( 0.42, 0.62, pgP.g ) ) * ( 1.0 - 0.7 * pgG );
      diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.17, 0.15, 0.135 ), vec3( 0.95, 0.92, 0.875 ), pgW2 ) * pow( clamp( pgR, 0.6, 1.3 ), 0.45 ) * mix( 1.0, 0.7, pgWet ), pgM * mix( 0.8, 0.94, pgW2 ) ); } }
`;
  const ROAD = (full, low) => (full ? `
  float pgTo;
  { float pgO = vRd.x, pgR = vCgO.y * 16.0, pgL = vCgO.x * 16.0, pgF = ( 1.0 - vPaint ) * ( 1.0 - smoothstep( 6.6, 7.0, abs( pgO ) ) );   // (pgR: how far the bend moves the driven line, its sign the inner side)
    vec3 pgE = vec3( 0.3, 0.59, 0.11 ), pgC = diffuse * vColor.rgb * vec3( 1.075, 1.012, 0.955 ); pgC /= max( dot( pgC, pgE ), 0.03 );
    vec4 pgN = texture2D( uCeN, vec2( pgL / 7.3 + 0.31, vCgS / 47.0 ) ), pgG = texture2D( uCgM, vec2( vCgS / 12.8, ( pgO + 0.185 * vCgS ) / 6.4 ) * 1.31 + 0.37 );
    diffuseColor.rgb = mix( diffuseColor.rgb, pgC * dot( diffuseColor.rgb, pgE ), 0.7 * ( 1.0 - vPaint ) );
    vec4 pgS = texture2D( uCeN, vec2( pgL / 1.9 + 0.17, vCgS / 89.0 ) ); float pgD = abs( pgL + 0.9 * ( pgN.r - 0.5 ) ), pgB = pgF * ( 1.0 - smoothstep( 1.1, 2.5, pgD + 0.8 * ( pgS.r - 0.5 ) ) );
    pgTo = uCgK.y * dot( diffuse * vColor.rgb * uCgA, pgE ) * ${FLAT};
    diffuseColor.rgb = mix( diffuseColor.rgb, pgC * pgTo * ( mix( 1.2, 0.98, pgWet ) + 0.12 * ( ceNz.g - 0.5 ) ), 0.6 * pgB ); diffuseColor.rgb *= 1.0 + 0.22 * pgF * ( pgS.g - 0.5 );   // (pgB: the line the cars have swept clean and packed)
    float pgU = pgF * smoothstep( 0.35, 1.3, abs( pgR ) ) * smoothstep( 4.3, 6.0, - pgO * sign( pgR ) + 2.2 * ( pgN.g - 0.5 ) + 0.8 * ( ceNz.r - 0.5 ) ), pgQ = ( 1.0 - vPaint ) * smoothstep( 6.9, 7.3, abs( pgO ) );   // (pgQ: the graders' windrow along the edge, the same loose stuff)
    diffuseColor.rgb = mix( diffuseColor.rgb, pgC * pgTo * mix( 1.12 - 0.1 * pgQ + 0.3 * ( ceNz.g - 0.5 ), 0.72 + 0.75 * pgG.a, smoothstep( 0.0, 0.16, pgG.r - 0.3 + 0.08 * pgQ ) ), max( max( 0.85 * pgU, 0.75 * pgQ ), 0.5 * pgF * smoothstep( 1.9, 3.4, pgD ) ) );
    diffuseColor.rgb *= 1.0 + mix( mix( 0.24, - 0.04, smoothstep( 2600.0, 3700.0, vRd.y ) ), - 0.12, pgWet ) * pgQ * smoothstep( 7.0, 7.8, abs( pgO ) + 0.5 * ( pgN.g - 0.5 ) + 0.3 * ( ceNz.r - 0.5 ) );   // (its foot as pale as the sunlit verge it runs out on: darker, its end drew a line)
    float pgV = 0.75 * ceVoda + 0.34 * ( ceNz.r - 0.5 ), pgA = 0.375 - 0.14 * pgWet, pgZ = 0.03 + 0.0022 * length( vViewPosition ), pgM = smoothstep( pgA - 0.09 - pgZ, pgA - 0.02, pgV ) * ( 1.0 - smoothstep( pgA, pgA + pgZ, pgV ) );   // (the shared water layer's own depth, its shore and the dark line it draws round it)
    ceBla = pgC * vec3( 1.07, 1.0, 0.86 ) * pgTo * mix( 1.62, 1.34, smoothstep( pgA, 0.55, pgV ) );   // (the water in the potholes and ruts: milky with the granite's own grit, a little lighter than the wet road, the lightest where it is shallow; neutral and darker it looked like tar)
    diffuseColor.rgb = mix( diffuseColor.rgb, pgC * pgTo, 0.7 * pgWet * smoothstep( - 0.1, pgA, pgV ) ) / ( 1.0 - 0.38 * pgWet * pgM ); }   // (a muddy margin; the dark line, on pale gravel a crisp black outline, all but gone)
  ` : '  diffuseColor.rgb *= 1.0 - 0.1 * ( 1.0 - vPaint ) * smoothstep( 7.4, 7.9, abs( vRd.x ) );\n' + (low ? `
  { float pgP = 1.0 - vPaint, pgB = pgP * ( 1.0 - smoothstep( 6.6, 7.0, abs( vRd.x ) ) ) * step( 0.001, vCgN.z ) * ( 1.0 - smoothstep( 1.1, 2.6, abs( vCgN.y ) + 0.25 * sin( vCgN.x * 0.21 ) ) );
    diffuseColor.rgb *= mix( 1.0, 0.514 / max( pkL, 0.2 ), pgP * ( 0.15 + 0.35 * pgB ) ) * mix( 1.0, ( 1.0 + 0.12 * pkR ) / ( 1.0 + 0.35 * pkR ), pgP ) * ( 1.0 + 0.12 * pgB * ( 1.0 - 1.4 * pgWet ) );
    float pgA = smoothstep( 600.0, 4200.0, vRd.y );   // (metres along the road: 0 down in the forest, 1 on the open slopes above the trees)
    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( mix( vec3( 1.38, 1.263, 1.128 ), vec3( 1.28, 1.263, 1.254 ), pgA ) * mix( vec3( 1.0 ), mix( vec3( 0.965, 0.98, 0.94 ), vec3( 0.895, 0.905, 0.935 ), pgA ), smoothstep( 6.2, 7.2, abs( vRd.x ) ) ), vec3( 1.085 ), pgWet ), pgP ); }   // (0.514: the picture's mean brightness)
` : '')) + TONE + (low ? '' : RAIN) + LINES(full);
  const SHADOW = (full, low) => `#if NUM_DIR_LIGHTS > 0
  { vec3 pgC = directionalLights[ 0 ].color; float pgH = ( 1.0 - smoothstep( 0.05, 0.5, reflectedLight.directDiffuse.r / max( diffuseColor.r, 0.02 ) ) ) * ( 1.0 - vPaint ) * ${DAY('pgC')};
${full ? '    reflectedLight.indirectDiffuse *= mix( 1.0, sqrt( clamp( pgTo / max( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ), 0.02 ), 0.6, 1.7 ) ), pgH );\n' : ''}    reflectedLight.indirectDiffuse *= 1.0 + pgH * mix( ${low ? 'vec3( 0.22, 0.09, - 0.07 ), mix( vec3( - 0.05, - 0.13, - 0.17 ), vec3( 0.17, 0.06, - 0.05 ), smoothstep( 2600.0, 3700.0, vRd.y ) )' : 'vec3( 0.37, 0.25, 0.07 ), mix( vec3( 0.145, 0.07, - 0.07 ), vec3( 0.37, 0.27, 0.08 ), smoothstep( 2600.0, 3700.0, vRd.y ) )'}, smoothstep( 6.9, 7.6, abs( vRd.x ) ) ); }
  #endif`;
  // The gravel itself: crushed granite, sharp fingernail to fist sized pieces packed in grit, the same stuff as the road's (the built ground stones are cobbles and slabs, right for the slopes further out, wrong for a shoulder graded every week).
  // Two scales of the same stones, turned against each other: the fine ones everywhere, the coarse ones in patches; near the camera they stand out of the grit (light from the sun's side). On NIZKA one scale, no relief.
  // Rain runs down the bare slopes in rills: side by side straight down the slope, a hand to half a metre wide, two or three in every two metres with finer ones between them, each of its own width and depth, fading out and in again. They are drawn
  // in metres across the slope (pgX), in two sets of eight directions; each turns where the other is seen, so no seam shows. A rill is a shallow trough of the same gravel: near the camera its sides take the sun, its bed is a little darker. On NIZKA only the tone.
  const RILLS = (low) => `
      vec3 pgW = ( vec4( normalize( vPkN ), 0.0 ) * viewMatrix ).xyz; pgR = smoothstep( 0.4, 0.9, pgG ) * smoothstep( 0.35, 0.6, length( pgW.xz ) / max( pgW.y, 0.05 ) )${low ? ' * pgF' : ' * ( 1.0 - smoothstep( 60.0, 120.0, length( vPkV ) ) )'};
      if ( pgR > 0.0 ) {
        float pgQ = atan( pgW.z, pgW.x ) * 2.5464791; vec2 pgK2 = vec2( 2.0 * floor( pgQ * 0.5 + 0.5 ), 2.0 * floor( pgQ * 0.5 ) + 1.0 );
        float pgH = smoothstep( 0.3, 0.7, abs( pgQ - pgK2.x ) ), pgWi = 0.95, pgWa = ( texture2D( pkRub, vec2( vUv.x + vUv.y, vPkY * 0.1 ) * 0.27 ).b - 0.5 ) * 2.4; pgK2 *= 0.39269908;
        vec2 pgSi = sin( pgK2 ), pgCo = cos( pgK2 ), pgX = ( - vUv.y * pgCo - vUv.x * pgSi ) * 10.0 + pgWa, pgDe = vec2( 0.0 ), pgDs = vec2( 0.0 );
        for ( int i = 0; i < ${low ? 1 : 2}; i ++ ) {
          vec2 q = pgX / pgWi, r = fract( sin( floor( q ) * 12.9898 + pgWi ) * 43758.5453 ), e = fract( r * 61.7 ), d = ( fract( q ) - 0.5 - 0.2 * sin( vPkY * ( 0.5 + e ) + r * 40.0 ) ) / mix( vec2( 0.1 ), vec2( 0.27 ), e ), b = max( 1.0 - d * d, 0.0 ),
            s = smoothstep( 0.3, 0.75, 0.5 + 0.5 * sin( vPkY * ( 0.35 + 0.5 * r ) + e * 40.0 ) ) * min( pgWi * 1.4, 1.0 );
          pgDe += b * b * s; pgDs += d * b * s; pgWi = 0.37;
        }
        float pgJ = mix( pgDe.x, pgDe.y, pgH ); pgT *= 1.0 + pgR * ( 0.03 - 0.11 * pgJ ); pgH2 = pgR * 0.35 * pgJ * ( 1.0 - 0.6 * pgWet );${low ? '' : `
        #if NUM_DIR_LIGHTS > 0
        if ( pgZ > 0.0 ) { vec2 pgO2 = pgDs * ( pkL.z * pgCo - pkL.x * pgSi ); pkE -= 1.4 * mix( pgO2.x, pgO2.y, pgH ) / max( pkL.y, 0.35 ) * pgR * pgZ; }
        #endif`}
      }`;
  const GROUND = (low) => ['attribute vec2 aGr;\nvarying vec2 vGr;\nvoid main() {\n  vGr = aGr;', `  float pgFl = 0.0, pgSh = 0.0, pgMs = 1.0, pgHi = 0.0;
  { const vec3 pgK = vec3( 0.299, 0.587, 0.114 );
    float pgB = smoothstep( 0.1, 0.75, vGr.x ) * ( 1.0 - pkW ), pgL = dot( vColor, pgK ), pgT = dot( diffuseColor.rgb, pgK ), pgS = 0.0, pgR = 0.0, pgH2 = 0.0; pgFl = pgB; pgSh = max( pgB, 0.8 * smoothstep( 230.0, 300.0, vPkY ) * ( 1.0 - pkW ) ); pgHi = pgB * ( 1.0 - smoothstep( 0.84, 0.95, dot( normalize( vPkN ), viewMatrix[ 1 ].xyz ) ) ) * smoothstep( 140.0, 300.0, vPkY );
    diffuseColor.rgb = mix( diffuseColor.rgb, vColor / max( pgL, 0.05 ) * pgT, smoothstep( 0.05, 0.5, vGr.y ) * ( 1.0 - pkW ) );
    #ifdef USE_MAP
    float pgG = pgB * ( 1.0 - pkSc );
    if ( pgG > 0.0 ) {
      vec2 pgU = vUv * 2.2 + vec2( 0.31, 0.17 ); vec4 pgA = texture2D( pkRub, pgU );${low ? `
      float pgF = 1.0 - smoothstep( 25.0, 70.0, length( vPkV ) ); pgS = smoothstep( 0.24, 0.36, pgA.g ) * 0.6 * pgF;
      pgT = mix( pgT, pgL * 0.88 * mix( 1.0, pgA.r / 0.7, pgF ), pgG );` : `
      const mat2 pgM = mat2( 2.3, 1.3, -1.3, 2.3 ); vec2 pgV = pgM * vUv; vec4 pgC = texture2D( pkRub, pgV );
      float pgN = texture2D( pkRub, vUv * 0.37 + 0.6 ).b, pgF = pgC.r / 0.7 - 1.0, pgZ = pgG * ( 1.0 - smoothstep( 45.0, 80.0, length( vPkV ) ) ); pgS = smoothstep( 0.24, 0.36, pgA.g ) * smoothstep( 0.36, 0.56, pgN );
      pgT = mix( pgT, pgL * 0.88 * ( 0.88 + 0.24 * pgN ) * mix( 1.0 + pgF * 0.9, pgA.r / 0.7 * ( 0.9 - 0.24 * smoothstep( 0.4, 0.62, pgA.g ) ) * ( 1.0 + 0.6 * pgF ), pgS ), pgG );
      #if NUM_DIR_LIGHTS > 0
      if ( pgZ > 0.0 ) {
        vec2 pgO = pkO / max( pkOl, 1e-3 ) * 0.006; vec4 pgE = texture2D( pkRub, pgU + pgO * 1.9 );
        float pgD = ( pgA.b - pgE.b ) * 6.0 + ( pgA.g - pgE.g ) * 1.5 * pgS + ( pgC.g - texture2D( pkRub, pgV + pgM * pgO ).g ) * ( 1.0 - pgS );
        pkE = mix( pkE, pgD * min( pkOl / max( pkL.y, 0.2 ), 1.6 ), pgZ );
      }
      #endif`}${RILLS(low)}
    }
    #endif
    diffuseColor.rgb = mix( diffuseColor.rgb, mix( vColor / max( pgL, 0.05 ), vec3( 1.08, 0.99, 0.93 ), 0.26 + 0.34 * pgS ) * mix( vec3( 1.0 ), mix( vec3( 0.95, 0.86, 0.79 ), vec3( 0.95, 0.915, 0.885 ), pgHi ), pgH2 ) * pgT, pgB );${low ? `
    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( mix( vec3( 1.07, 0.98, 0.82 ), vec3( 1.05, 1.01, 0.98 ), smoothstep( 120.0, 330.0, vPkY ) ), vec3( 1.12, 1.12, 1.1 ), pgWet ), pgB );` : ''}
    diffuseColor.rgb *= 1.0 - pgWet * ( 1.0 - pkW ) * mix( 0.16, 0.32, smoothstep( 0.25, 0.7, vCover.x ) ); }`];
  const banks = (ctx, o) => {
    const ground = GROUND(LOD.tier === 0);
    const P = API.PK, G = P && P.G, E = edge; if (!E || !G || !T || !T.def || T.def.id !== 'pikesg') return; edge = null;
    const wa = washed(o); ctx.out.pikesgSprano = wa.from;
    const gm = API.pkGMean, laid = [], node = (v, o0) => { const q = (v - o0) / 5, r = Math.round(q); return Math.abs(q - r) < 2e-4 ? r : -1; }, net = new Map(), outer = [];
    // where snow lies on the grid, read before anything is repainted: the gravel right beside it is damp from the melt, darker and greyer (and the snow's edge stays where it was)
    const drift = new Map(), tiles = []; ctx.root.traverse(m => { const a = m.geometry && m.geometry.attributes; if (a && a.cover && a.steep) tiles.push(m); });
    for (const { geometry: { attributes: { position: p, color: c, steep: st } } } of tiles) for (let v = 0; v < p.count; v++) {
      if (p.getY(v) < 322 || st.getX(v) > 1.5) continue; const i = node(p.getX(v), G.x0), j = node(p.getZ(v), G.z0); if (i < 0 || j < 0) continue;
      const w = snow(c.getX(v) * gm, c.getY(v) * gm, c.getZ(v) * gm); if (w) drift.set(j * 1e5 + i, w);
    }
    const melt = (x, z) => { const i = Math.floor((x - G.x0) / 5 - 0.5), j = Math.floor((z - G.z0) / 5 - 0.5); let w = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) w = Math.max(w, drift.get((j + b) * 1e5 + i + a) || 0); return w; };
    tiles.forEach(m => {
      const g = m.geometry, cv = g.attributes.cover; shade(m.material, ...ground, true);
      const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, st = g.attributes.steep, gr = new Float32Array(p.count * 2), m20 = Math.round((2 + Math.sqrt(24 + 20 * (g.index.count - p.count))) / 10), nb = m20 ? (m20 + 1) * (m20 + 1) : 0; let any = false, high = false;
      for (let v = 0; v < p.count; v++) {
        if (st.getX(v) > 1.5) continue; const x = p.getX(v), z = p.getZ(v), y = p.getY(v), e = E.at.get(key(x, z)), gi = e ? -1 : node(x, G.x0), gj = e ? -1 : node(z, G.z0), on = gi >= 0 && gj >= 0;
        if (e) { cv.setX(v, Math.max(cv.getX(v), e.st * e.g)); gr[v * 2] = e.g; if (e.g > 0) any = true; if (e.k === 3) outer.push([g.attributes, v]); } else if (on) net.set(gj * 1e5 + gi, [g.attributes, v]); else if (y > 322) high = true;
        const w = wa.at(x, z); let b = 0, st2 = 0, rk = 0, gv = 0;
        if (!e) { const near = o.near(x, z), i = near.i, d = near.d - P.vw, ny = n.getY(v), sl = Math.sqrt(1 - ny * ny) / ny; if (on) gv = green(x, y, z, d, sl); if (d > -6 && d < BANK) { const si = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] > 0 ? 1 : 0;
          b = Math.max(bare(d, E.reach[si][i]), !on || ny > 0.985 ? 0 : bank(x, y, z, d, sl) * (1 - 0.92 * gv)); rk = (1 - 0.8 * gv) * (on ? 0.8 * sstep(0.5, 0.95, sl) * (1 - sstep(BANK * 0.6, BANK, d)) : 0); st2 = stones(x, z, d, E.reach[si][i]); } }
        if (w > b) { b = w; st2 = 0.5 + 0.25 * nB(x / 6, z / 6); } if (b < 0.02 && rk < 0.02 && gv < 0.02) continue; const dry = 1 - snow(c.getX(v) * gm, c.getY(v) * gm, c.getZ(v) * gm); b *= dry; rk *= dry; gv *= dry * (1 - b);
        if (gv > 0.02) { const t = nC(x / 8 + 9, z / 8), k = (0.8 + 0.26 * nA(x / 10, z / 10)) / gm; [0, 1, 2].forEach(m => { const h = lerp(TURF[m], TURF2[m], t) * k, a = c.array; a[v * 3 + m] = lerp(a[v * 3 + m], h, 0.85 * gv); }); cv.setX(v, cv.getX(v) * (1 - 0.7 * gv)); }
        // the rock left standing in a steep cut is bare weathered granite, not turf
        if (rk > 0.02) { const l = (0.299 * c.getX(v) + 0.587 * c.getY(v) + 0.114 * c.getZ(v)) * 0.94; c.setXYZ(v, lerp(c.getX(v), l * 1.137, rk), lerp(c.getY(v), l * 0.965, rk), lerp(c.getZ(v), l * 0.826, rk)); cv.setY(v, cv.getY(v) * (1 - rk)); gr[v * 2 + 1] = rk; any = true; }
        if (b < 0.02) continue;
        const q = grus(x, y, z), me = y > 322 && drift.size ? melt(x, z) : 0; if (me) DAMP.forEach((d, k) => { q[k] *= lerp(1, d, me); }); c.setXYZ(v, lerp(c.getX(v), q[0] / gm, b), lerp(c.getY(v), q[1] / gm, b), lerp(c.getZ(v), q[2] / gm, b));
        cv.setXY(v, lerp(cv.getX(v), st2, b), cv.getY(v) * (1 - b)); gr[v * 2] = Math.max(gr[v * 2], b); any = true;
      }
      c.needsUpdate = cv.needsUpdate = true; if (any) g.setAttribute('aGr', new THREE.BufferAttribute(gr, 2)); if (any && high) laid.push([g.attributes, nb]);
    });
    const under = (x, z) => {
      const u = (x - G.x0) / 5, w = (z - G.z0) / 5, i = Math.floor(u), j = Math.floor(w), f = u - i, h = w - j, B = net.get(j * 1e5 + i + 1), C = net.get((j + 1) * 1e5 + i), A = net.get(f + h < 1 ? j * 1e5 + i : (j + 1) * 1e5 + i + 1);
      if (!A || !B || !C) return null; const wb = f + h < 1 ? f : 1 - h, wc = f + h < 1 ? h : 1 - f;
      return (n, k) => { const at = (q) => q[0][n] ? q[0][n].array[q[1] * q[0][n].itemSize + k] : 0; return at(A) * (1 - wb - wc) + at(B) * wb + at(C) * wc; };
    };
    // the verge's outer row (a point every 2 m) ends on that grid (every 5 m): it takes over the grid's own colour, cover and light at its place, or a straight line shows all along it
    for (const [a, v] of outer) {
      const mix = under(a.position.getX(v), a.position.getZ(v)); if (!mix) continue;
      const q = [0, 1, 2].map(k => mix('color', k)); if (Math.min(...q) * gm > 0.5 || Math.min(a.color.getX(v), a.color.getY(v), a.color.getZ(v)) * gm > 0.62) continue;   // (snow stays as it is)
      const n = [0, 1, 2].map(k => mix('normal', k)), L = Math.hypot(...n) || 1;
      a.color.setXYZ(v, ...q); a.cover.setXY(v, mix('cover', 0), mix('cover', 1)); a.normal.setXYZ(v, n[0] / L, n[1] / L, n[2] / L); a.normal.needsUpdate = true; if (a.aGr) a.aGr.setXY(v, mix('aGr', 0), mix('aGr', 1));
    }
    // the old snow lying beside the road: its rim kept the colour the hillside had before, a pale line round every drift on the gravel. A drift is everything joined to something white; what of it is not white takes
    // over the ground's colour, stones and light at its place, and the white melts out into that
    const pk = (a, v) => key(a.position.getX(v), a.position.getZ(v)), up = new Map(), root = (k) => { while (up.get(k) !== k) { const n = up.get(up.get(k)); up.set(k, n); k = n; } return k; };
    for (const [a, v0] of laid) for (let v = v0; v < a.position.count; v += 3) { if (a.steep.getX(v) > 1.5 || a.position.getY(v) < 322) continue; const q = [0, 1, 2].map(d => pk(a, v + d)); q.forEach(k => { if (!up.has(k)) up.set(k, k); }); up.set(root(q[1]), root(q[0])); up.set(root(q[2]), root(q[0])); }
    const white = new Set(), th = (a, v) => { const r = a.color.getX(v) * gm, g = a.color.getY(v) * gm, b = a.color.getZ(v) * gm; return sstep(0.5, 0.78, Math.min(r, g, b)) * sstep(0.8, 0.9, b / r); };
    const all = (f) => { for (const [a, v0] of laid) for (let v = v0; v < a.position.count; v++) { if (a.steep.getX(v) > 1.5 || a.position.getY(v) < 322) continue; const k = pk(a, v); if (up.has(k)) f(a, v, root(k)); } };
    all((a, v, k) => { if (th(a, v) > 0.9) white.add(k); }); let nd = 0;
    all((a, v, k) => {
      if (!white.has(k)) return; const w = th(a, v); if (w > 0.98) return; const x = a.position.getX(v), z = a.position.getZ(v); if (E.at.has(key(x, z))) return; const mix = under(x, z); if (!mix) return;
      const c = [a.color.getX(v), a.color.getY(v), a.color.getZ(v)].map((h, s) => lerp(mix('color', s), h, w)), n = [a.normal.getX(v), a.normal.getY(v), a.normal.getZ(v)].map((h, s) => lerp(mix('normal', s), h, w)), L = Math.hypot(...n) || 1;
      a.color.setXYZ(v, ...c); a.normal.setXYZ(v, n[0] / L, n[1] / L, n[2] / L); a.normal.needsUpdate = true; a.cover.setXY(v, lerp(mix('cover', 0), a.cover.getX(v), w), lerp(mix('cover', 1), a.cover.getY(v), w)); if (a.aGr) a.aGr.setXY(v, mix('aGr', 0) * (1 - w), mix('aGr', 1) * (1 - w)); nd++;
    });
    ctx.out.pikesgZameti = [white.size, nd];
  };

  // the builder's flat lines off the road (LINES draws them in its surface): the chequered strips, six corners across the start and the finish, and the white ones at the checkpoints, the last corners of a piece of
  // road. Off the meshes, not folded away in the shader: a shader that moves its points takes the whole road out of the game's own test of what is in the view (js/render.js, stillList)
  const strips = (ctx) => { for (const m of ctx.root.children.slice()) { const g = m.isMesh && m.geometry, p = g && m.material && m.material.map && g.attributes.position, a = g && !g.index && g.attributes.paint; if (!p) continue;
    if (p.count === 6 && [T.startIdx, T.finishIdx].some(i => [0, 1, 2, 3, 4, 5].every(k => Math.hypot(p.getX(k) - T.px[i], p.getZ(k) - T.pz[i]) < 7.2 && Math.abs(p.getY(k) - T.hy[i]) < 0.5))) { ctx.root.remove(m); continue; }
    if (a) { let n = a.count; while (n && a.getX(n - 1) > 0.5) n--; if (n && n < a.count) for (const k of Object.keys(g.attributes)) { const q = g.attributes[k]; g.setAttribute(k, new THREE.BufferAttribute(q.array.slice(0, n * q.itemSize), q.itemSize, q.normalized)); } } } };
  const gr = World.ext.goreRob, wr = function (ctx, rid, o) {
    const r = gr.call(this, ctx, rid, o);
    try { if (rid === 'pikes' && ctx && o && o.near && T && T.def && T.def.id === 'pikesg') { if (ctx.out && T.def.dust) ctx.out.dust = T.def.dust.col; strips(ctx); banks(ctx, o); } } catch (e) { console.error('world-pikesg (banks):', e); }
    return r;
  };
  if (gr) { Object.assign(wr, gr); World.ext.goreRob = wr; }
  // (the shared gravel layer is laid over the road's material only at the end of the build, outside shade: its text is not there before, so CALM has a step of its own after it)
  const end = World.cesta && World.cesta.finish;
  if (end) World.cesta.finish = function (o, tex, T) {
    const r = end.apply(this, arguments), M = new Set(); if (!T || !T.def || T.def.id !== 'pikesg' || !o || !o.root) return r;
    o.root.traverse(q => { const m = q.material; if (m && m.userData && m.userData.pgWet && m.userData.ceProd) M.add(m); });
    for (const m of M) { const f = m.onBeforeCompile, k = m.customProgramCacheKey() + '|pgC'; m.customProgramCacheKey = () => k; m.onBeforeCompile = (sh, g) => { f.call(m, sh, g); for (const [a, b] of CALM) sh.fragmentShader = sh.fragmentShader.replace(a, b); }; }
    return r;
  };
  const base = World.ext.pikesgDan;
  World.ext.pikesgDan = function (K, fn) { try { rob(K, fn); } catch (e) { console.error('world-pikesg (edge):', e); } return base.call(this, K, fn); };
})();
