/* =========================================================================
   WORLD — Moldo-Ashuu, Kyrgyzstan (docs/proge/moldoashuu.md): the upper serpentines of the gravel road over the Moldo-Ashuu pass towards
   Song-Köl, built by the shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its own (PL_LOOK.moldoashuu)
   and its own landmarks (L.pre, L.extra). The road: one narrow gravel carriageway (L.makadam: the gravel picture, no painted lines) cut into
   the slope, the steel guardrail on the valley's side (the shared builder's; the car cannot fall: no def.drops). The land: the high summer
   pasture of the Tian Shan in early autumn, golden-olive grass, the grey shale and the rust of the scree, the dark spruce in patches on the
   north-facing slopes (OpenStreetMap's woods, ESA WorldCover), snow only on the far peaks. The landmarks: the two viewpoints halfway up
   (OpenStreetMap), each a gravel lay-by on the valley's side, the far one with the stone cairn on its knoll; a cairn at the pass. Places
   from OpenStreetMap (ODbL 1.0); all generic: no names, letters or signs
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { GB, TAU, box, caGround, clamp, rng, vary } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  /* ---- the look: the Moldo-Ashuu pass in early September (Sentinel-2, 4. 9. 2025): the pasture's grass dried golden-olive, greener in the
     hollows; the grey and the brown-grey of the shale, the rust of the scree; spruce in patches low on the north faces; a light, cool sky ---- */
  // (bkEnd, bkJoin: the retaining wall's end runs out into the slope, no dark hole behind it; railKeep: the steel rail stays where the collisions have it)
  const LOOK = API.PL_LOOK.moldoashuu = {
    seed: 7406, bkEnd: 14, bkJoin: 12, railKeep: [[1, 282, 283]], board: 'MOLDO-ASHUU', sub: 'KG', banner: ['SERPENTINES · PASS', '2759 M → 3234 M · 8.0 KM'],
    grass: [0.5, 0.49, 0.31], grassDry: [0.6, 0.55, 0.36], grassLush: [0.4, 0.45, 0.26], shrub: [0.3, 0.33, 0.21],
    rock: [0.5, 0.49, 0.47], rockWarm: [0.58, 0.49, 0.41], lichen: [0.5, 0.5, 0.41], scree: [0.55, 0.5, 0.44],
    sat: 0.78, satV: 1.04, snowLine: 3850, snowC: [1.0, 1.02, 1.06], bank: [0.5, 0.45, 0.36],
    rockCols: [[0.5, 0.5, 0.49], [0.44, 0.44, 0.45], [0.56, 0.53, 0.49], [0.6, 0.48, 0.4], [0.48, 0.42, 0.37], [0.62, 0.6, 0.56]],   // (the shale grey and dark grey, the brown-grey sandstone, the rust of the weathered faces)
    makadam: [0.8, 0.82, 0.86],   // (the gravel's tint on the brown picture: the pale grey-brown of the crushed shale; the wheel tracks a shade lighter, js/world-prelaz.js)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 40, edgeL: [0.95, 0.95, 0.92],   // (none drawn: a gravel road has no lines)
    chev: ['#f2f2ee', '#d8262a'], warn: 'tri', rail: 'steel', shoulder: [0.56, 0.52, 0.45],
    fans: [[0.95, 0.95, 0.94], [0.86, 0.3, 0.24], [0.3, 0.46, 0.78], [0.92, 0.82, 0.4], [0.62, 0.66, 0.7], [0.78, 0.6, 0.46], [0.5, 0.62, 0.4], [0.84, 0.84, 0.8]],
    cars: [[0.94, 0.94, 0.93], [0.78, 0.79, 0.8], [0.88, 0.86, 0.8], [0.62, 0.66, 0.7], [0.72, 0.66, 0.55], [0.82, 0.3, 0.26]],   // (no black or very dark cars)
    roofs: [[0.6, 0.62, 0.64], [0.72, 0.7, 0.66], [0.56, 0.5, 0.44]],
    sheep: 1, portal: 0, crowd: 0.5,   // (half the spectators of the other passes: a remote gravel pass)
    // (the far view: the olive steppe of the valleys, a little spruce low on the slopes, the juniper's scrub, grey rock from ~3,300 m, snow on the peaks from ~3,850 m)
    far: { lo: [0.5, 0.49, 0.32], hi: [0.52, 0.5, 0.48], dw: [0.32, 0.36, 0.24], snow: 3850, tree: [2700, 2450], fc: [0.22, 0.29, 0.18], dwb: [2550, 2750, 3250, 3050], rk: [3250, 3700] },
  };

  const marks = [];   // (the build under way: [what, x, z, the road's heading, the side, the road's index])
  const VIEWS = [[4283, 1, 0], [4878, 1, 38]];   // (the viewpoints: metres from the start line, the side (+1 the right: the valley's), the cairn's distance out (0: none); OpenStreetMap)
  const PASS_S = 7950;   // (metres from the start line: the pass, the cairn beside the finish)

  // a place beside the road at s metres from the start line, o metres beyond the barrier on the side sd (+1 the right): [x, z, heading, sd, i]
  function atS(s, sd, o) {
    const i = T.idx(T.startS + s), bar = sd > 0 ? T.br[i] : T.bl[i], d = sd * (bar + o);
    return [T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i], sd, i];
  }

  /* ---- before the terrain: the viewpoints' gravel lay-bys on the valley's side (level plots, the shared builder's pads), the cairns' places
     kept free of the boulders and the shrubs ---- */
  LOOK.pre = function ({ P, exclPush }) {
    marks.length = 0;
    for (const [s, sd, far] of VIEWS) {
      const [x, z, hd, , i] = atS(s, sd, 4.5);
      P.pads.push({ x, z, r: 6.5, b: 8, h: T.hy[i] - 0.25 }); exclPush(x, z, 9); marks.push(['view', x, z, hd, sd, i]);
      if (far) { const [cx, cz, chd, , ci] = atS(s, sd, far); exclPush(cx, cz, 4); marks.push(['cairn', cx, cz, chd, sd, ci]); }
    }
    const s = Math.min(PASS_S, T.finishS - T.startS + 12), [x, z, hd, , i] = atS(s, -1, 7); exclPush(x, z, 4); marks.push(['cairn', x, z, hd, -1, i]);
  };

  // a cairn of the pass and the knolls: a cone of flat grey and brown stones, ~1.6 m, each stone a small tilted slab
  function cairn(g, x, y, z, R) {
    const n = 26, H = 1.5 + R() * 0.4;
    for (let k = 0; k < n; k++) {
      const f = k / n, r = (1 - f) * 0.95 + 0.08, a = R() * TAU, h = f * H;
      const c = vary([[0.52, 0.51, 0.49], [0.6, 0.57, 0.52], [0.5, 0.44, 0.38], [0.66, 0.64, 0.6]][Math.floor(R() * 4)], R, 0.05);
      box(g, x + Math.cos(a) * r * R(), y + h - 0.1, z + Math.sin(a) * r * R(), 0.34 + R() * 0.3, 0.16 + R() * 0.1, 0.28 + R() * 0.24, R() * TAU, c, vary(c, R, 0.04));
    }
    box(g, x, y + H - 0.12, z, 0.3, 0.42, 0.24, R() * TAU, [0.68, 0.66, 0.62]);   // (the top stone set on end)
  }

  /* ---- the landmarks, after the rest of the road is built ---- */
  LOOK.extra = function ({ scen, out }) {
    const G = (x, z) => caGround(x, z), st = { views: 0, cairns: 0, stones: 0 }, R = rng(LOOK.seed + 31);
    const stone = [[0.54, 0.52, 0.48], [0.6, 0.56, 0.5], [0.48, 0.44, 0.4]];
    for (const [what, x, z, hd, sd, i] of marks) {
      const g = scen.get(x, z), c = Math.cos(hd), s = Math.sin(hd), nx = -s * sd, nz = c * sd;   // (nx, nz: the way from the road out to it)
      if (what === 'view') {   // the viewpoint: a gravel lay-by, a row of boulders and a low dry-stone edge on its outer side (no wall, no roof: the open pasture)
        const yy = T.hy[i] - 0.25;
        for (let k = -4; k <= 4; k++) {
          const u = k * 1.45 + (R() - 0.5) * 0.4, px = x + c * u + nx * (4.6 + R() * 0.5), pz = z + s * u + nz * (4.6 + R() * 0.5), gy = Math.min(yy, G(px, pz));
          const col = vary(stone[Math.floor(R() * stone.length)], R, 0.05);
          box(g, px, gy - 0.4, pz, 0.8 + R() * 0.5, yy - gy + 0.75 + R() * 0.25, 0.6 + R() * 0.4, hd + (R() - 0.5) * 0.6, col, vary(col, R, 0.04)); st.stones++;
        }
        st.views++;
      } else if (what === 'cairn') { cairn(g, x, G(x, z), z, R); st.cairns++; }
      out.marks[what] = (out.marks[what] || 0) + 1;
    }
    out.moldoashuu = st;   // (what was built: the tests)
  };

  World.ext.moldoashuu = (scene, tex, opts) => { API.TEX = tex; return API.buildPrelaz(scene, tex, opts, LOOK); };
})();
