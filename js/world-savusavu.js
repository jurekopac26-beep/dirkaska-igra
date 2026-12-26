// WORLD — Savusavu, Fiji: the track's own world (docs/proge/savusavu.md, »Dodelava«), on top of the shared pass (js/world-prelaz.js,
// PL_LOOK.savusavu). Hooked by wrapping PL_LOOK.savusavu.pre and .extra. Changes the shared pass for Savusavu only; graphics only: the terrain,
// the road, its invisible barriers and the driving are untouched.
// What it adds, by the land cover along the road (def.lc: ESA WorldCover 2021) and OpenStreetMap's houses and water:
//   - the open ground and the gardens (lc 0 and 3, or a house within 30 m): coconut palms, leaning, with their nuts (the plateau by the
//     airfield and the town's slope down to the bay), banana and breadfruit beside the houses, a few hibiscus bushes;
//   - the forest on the slope (lc 1) and the bush (lc 2): at its edge tree ferns, wild banana and the African tulip tree (Spathodea
//     campanulata, gone wild over Vanua Levu: its broad crown with the orange flowers on top);
//   - the reeds round the two ponds OpenStreetMap maps by the road (def.lakes);
//   - the two mangrove areas across the bay (OpenStreetMap 1184782367 on Nawi island and 1184782368, natural=wetland, wetland=mangrove), 400-550 m
//     from the main road (OSM; ~220 m from the nearest side street), drawn over their whole mapped area: a low, dense, dark crown
//     standing in the sea on its roots, seen from the town's slope and the finish;
//   - the mangroves along the shore left of the road, 2800-3290 m, from ESA WorldCover 2021 (SHORE; the user's word of 23. 12. 2026);
//   - the houses OpenStreetMap maps in an L, a U or longer than 34 m: on their outline instead of the rectangle round them (OUTLINE).
// Where each plant stands is not the real place of a plant (OSM maps no single tree here): they are spread by the land cover, the slope and
// a hash, as the shared world's trees are; the palms' and the tulip trees' share is an assumption, said in the pull request.
// Drawn only into the scenery chunks the shared world already fills (no new chunks, no new draw calls; the mangroves into the chunk nearest
// to them): only vertices.
// Data: © OpenStreetMap contributors, ODbL 1.0; ESA WorldCover 2021, CC BY 4.0; Copernicus DEM GLO-30 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.savusavu) return;
  const API = World.api, L = API.PL_LOOK.savusavu;
  const { box, caGround, caSlope, cyl, ico, lerp, rng, rpHash, vary, vrLC, vrNear, vrWater } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // the far sea: Savusavu bay and the Koro Sea seen from the ridge, open blue water instead of the default grey-blue
  L.far = Object.assign({}, L.far, { wet: [0.06, 0.28, 0.42] });

  // the two mangrove areas OpenStreetMap maps across the bay (natural=wetland, wetland=mangrove), in the game's metres, as closed rings:
  // Nawi island's (way 1184782367) and the smaller one west of it (way 1184782368), 400-550 m from the main road
  const MANGROVES = [
    [-461, -2836, -450, -2823, -429, -2797, -319, -2692, -342, -2623, -333, -2536, -364, -2492, -371, -2478, -377, -2464, -384, -2433, -357, -2418,
      -342, -2407, -326, -2402, -290, -2409, -262, -2443, -234, -2469, -199, -2469, -170, -2493, -157, -2527, -154, -2575, -159, -2621, -168, -2650,
      -194, -2679, -221, -2714, -263, -2739, -286, -2751, -315, -2750, -352, -2759, -399, -2801, -441, -2838, -461, -2836],
    [-622, -2432, -608, -2440, -573, -2436, -548, -2429, -540, -2417, -550, -2401, -579, -2392, -623, -2407, -622, -2432]];

  // the mangroves along the shore left of the road, 2800-3290 m, which OpenStreetMap does not map: the cells of ESA WorldCover 2021 v200 (class
  // 95, CC BY 4.0; tools/savusavu/lc.png, 10 m) at most 125 m from the road, as runs of cells: z, the first and the last cell's x (the
  // middles, in the game's metres)
  const SHORE = [
    -2435, 285, 435, -2425, 275, 305, -2425, 385, 435, -2415, 255, 295, -2415, 395, 435, -2405, 245, 295, -2405, 395, 425, -2395, 235, 255, -2395, 295,
    295, -2395, 415, 415, -2385, 235, 245, -2355, 175, 195, -2345, 25, 65, -2345, 125, 195, -2335, 25, 195, -2325, 55, 195, -2315, 105, 185, -2305,
    145, 175];
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const PALM = [0.27, 0.5, 0.14], PALM2 = [0.5, 0.58, 0.2], PALMDRY = [0.56, 0.46, 0.24], PTRUNK = [0.45, 0.39, 0.31], NUT = [0.36, 0.4, 0.12];
  const FERN = [0.22, 0.44, 0.12], FERN2 = [0.34, 0.54, 0.17], TRUNK = [0.25, 0.18, 0.12];
  const BAN = [0.33, 0.57, 0.16], BAN2 = [0.5, 0.6, 0.22], BANDRY = [0.55, 0.47, 0.26], STEM = [0.44, 0.5, 0.26];
  const BREAD = [0.12, 0.3, 0.1], TULIP = [0.13, 0.3, 0.1], FLOWER = [[0.93, 0.36, 0.08], [0.86, 0.22, 0.06], [0.96, 0.5, 0.12]];
  const HIBISCUS = [0.17, 0.36, 0.12], HFLOWER = [0.84, 0.12, 0.14], REED = [0.42, 0.52, 0.2], REED2 = [0.6, 0.6, 0.3];
  const MANG = [0.1, 0.24, 0.08], MANG2 = [0.15, 0.32, 0.1], ROOT = [0.3, 0.25, 0.18];

  // one leaf triangle, wound so it faces up (the chase camera looks down on it)
  function leafTri(g, a, b, c, ca, cc) {
    const ux = b[0] - a[0], uz = b[2] - a[2], vx = c[0] - a[0], vz = c[2] - a[2];
    if (uz * vx - ux * vz >= 0) g.tri(a, b, c, ca, ca, cc); else g.tri(a, c, b, ca, cc, ca);
  }
  // a frond or a leaf: from the base out to the tip at angle a, arching up by rise at its middle and drooping by fall at the tip
  function frond(g, x, y, z, a, len, wid, rise, fall, cb, ct) {
    const c = Math.cos(a), s = Math.sin(a), px = -s, pz = c;
    const m = [x + c * len * 0.5, y + rise, z + s * len * 0.5], t = [x + c * len, y - fall, z + s * len];
    const l = [m[0] + px * wid, m[1], m[2] + pz * wid], r = [m[0] - px * wid, m[1], m[2] - pz * wid], b = [x, y, z];
    leafTri(g, b, l, m, cb, cb); leafTri(g, b, m, r, cb, cb); leafTri(g, l, t, m, cb, ct); leafTri(g, m, t, r, cb, ct);
  }
  // a coconut palm: a grey trunk in four segments, leaning away (angle a) and curving back up, a crown of ten long drooping fronds (the
  // lowest one or two dry), the bunch of nuts under it
  // (the plant itself: js/world-vrste.js; the old shape then goes into a mesh nobody keeps, so that the draws from r_ stay in their order)
  const vrsta = (v, x, y, z, r, h, c) => !!(World.vrste && World.vrste.posadi && World.vrste.posadi(v, x, y, z, r, h, c));
  function palm(g, x, y, z, h, a, lean, q, r_) {
    if (vrsta('palma', x, y - 0.1, z, 4.2 + q, h + 1.1, [0.23, 0.43, 0.13])) g = new API.GB();
    const ca = Math.cos(a), sa = Math.sin(a), ring = [];
    for (let k = 0; k <= 4; k++) {   // (the trunk's axis: out along a, most of the lean low down, the top coming back up; tapering)
      const f = k / 4, off = lean * (1 - (1 - f) * (1 - f));
      ring.push([x + ca * off, y - 0.3 + (h + 0.3) * f, z + sa * off, 0.22 - 0.08 * f]);
    }
    for (let k = 0; k < 4; k++) {
      const A = ring[k], B = ring[k + 1], inn = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], col = sh(PTRUNK, 0.92 + 0.05 * k);
      for (let i = 0; i < 5; i++) {
        const a0 = i / 5 * 6.283, a1 = (i + 1) / 5 * 6.283, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        g.quadO([A[0] + c0 * A[3], A[1], A[2] + s0 * A[3]], [B[0] + c0 * B[3], B[1], B[2] + s0 * B[3]], [B[0] + c1 * B[3], B[1], B[2] + s1 * B[3]], [A[0] + c1 * A[3], A[1], A[2] + s1 * A[3]], col, inn);
      }
    }
    const px = ring[4][0], pz = ring[4][2], top = ring[4][1];
    for (let k = 0; k < 10; k++) {
      const dry = k >= 8 && q > 0.35, an = (k + q) / 10 * 6.283 + 0.3 * rpHash(k, q * 113), len = 4 + 1.2 * rpHash(k, q * 59);
      frond(g, px, top, pz, an, len, 0.5, 0.5, dry ? 2.6 : 1.5 + 0.5 * rpHash(k, q * 71), dry ? PALMDRY : PALM, dry ? PALMDRY : PALM2);
    }
    ico(g, px + 0.3, top - 0.4, pz, 0.34, 0.9, NUT, r_, 0.1);
  }
  function treeFern(g, x, y, z, h, r, q) {   // a tree fern: a thin dark trunk, a crown of seven fronds
    if (vrsta('praprot', x, y - 0.1, z, r, h + 0.5, FERN)) return;
    cyl(g, x, y - 0.2, z, 0.11, h + 0.2, 4, TRUNK, null, 0.09);
    for (let k = 0; k < 7; k++) frond(g, x, y + h, z, (k + q) / 7 * 6.283, r * (0.85 + 0.3 * rpHash(k, q * 97)), 0.38, 0.25, r * 0.45, FERN, FERN2);
  }
  function banana(g, x, y, z, h, q, wild) {   // a banana plant: the green pseudostem, six long paddle leaves, one of them dry and torn
    if (vrsta('banana', x, y - 0.1, z, 1.8 + 0.3 * rpHash(5, q * 31), h + 0.7, [0.23, 0.39, 0.14])) return;
    cyl(g, x, y - 0.2, z, 0.13, h + 0.2, 4, STEM, null, 0.1);
    for (let k = 0; k < 6; k++) frond(g, x, y + h, z, (k + q) / 6 * 6.283 + q, 1.7 + 0.5 * rpHash(k, q * 31), 0.34, 0.45, 0.7,
      k === 5 && wild ? BANDRY : BAN, k === 5 && wild ? BANDRY : BAN2);
  }
  function breadfruit(g, x, y, z, q, r_) {   // a breadfruit tree: a short trunk, a broad dark crown
    cyl(g, x, y - 0.2, z, 0.22, 3.6, 4, TRUNK, null, 0.17);
    ico(g, x, y + 5.2, z, 3.1 + q, 0.72, BREAD, r_, 0.25);
  }
  // an African tulip tree: a tall trunk, a broad crown, the orange flowers in three clusters on its top
  function tulip(g, x, y, z, q, r_) {
    const h = 7 + 3 * q;
    cyl(g, x, y - 0.2, z, 0.3, h * 0.6, 5, TRUNK, null, 0.22);
    ico(g, x, y + h * 0.72, z, 3.4 + q, 0.62, sh(TULIP, 0.95 + 0.15 * q), r_, 0.25);
    const bl = World.vrste && !World.vrste.IZKLOP ? g : null; if (bl) g = new API.GB();
    for (let k = 0; bl && k < 14; k++) {   // (on the leafy crown: many small clusters over its top and its sides)
      const an = k * 2.4 + q * 6, f = 0.25 + 0.68 * rpHash(k, q * 37), R = 3.2 + q; let e = k * 7919 + 13;
      ico(bl, x + Math.cos(an) * f * R, y + h * 0.72 + 0.55 * R * Math.sqrt(1 - f * f), z + Math.sin(an) * f * R, 0.2 + 0.2 * rpHash(k, q * 53), 0.7, FLOWER[k % 3], () => (e = (e * 16807) % 2147483647) / 2147483647, 0.5);
    }
    for (let k = 0; k < 3; k++) {
      const an = k * 2.1 + q * 6, rr = 1.2 + 0.8 * rpHash(k, q * 41);
      ico(g, x + Math.cos(an) * rr, y + h * 0.72 + 1.4 + 0.4 * rpHash(k, q * 43), z + Math.sin(an) * rr, 1.1 + 0.3 * rpHash(k, q * 47), 0.5, FLOWER[k % 3], r_, 0.2);
    }
  }
  function hibiscus(g, x, y, z, q, r_) {   // a hibiscus bush with a few red flowers
    ico(g, x, y + 0.7, z, 1 + 0.3 * q, 0.85, HIBISCUS, r_, 0.3);
    for (let k = 0; k < 2; k++) { const an = k * 3.1 + q * 5; ico(g, x + Math.cos(an) * 0.75, y + 1.2, z + Math.sin(an) * 0.75, 0.16, 1, HFLOWER, r_, 0.1); }
  }
  function reeds(g, x, y, z, q) {   // a clump of reeds: seven thin blades, leaning a little
    for (let k = 0; k < 7; k++) {
      const an = k * 0.9 + q * 6, d = 0.35 * rpHash(k, q * 17), bx = x + Math.cos(an) * d, bz = z + Math.sin(an) * d, h = 1.3 + 0.7 * rpHash(k, q * 19);
      const lx = Math.cos(an) * 0.25, lz = Math.sin(an) * 0.25, wx = -Math.sin(an) * 0.05, wz = Math.cos(an) * 0.05, c = mix(REED, REED2, rpHash(k, q * 23));
      const a = [bx - wx, y - 0.1, bz - wz], b = [bx + wx, y - 0.1, bz + wz], t = [bx + lx, y + h, bz + lz];
      g.tri(a, b, t, REED, REED, c); g.tri(b, a, t, REED, REED, c);
    }
  }
  // a mangrove clump: its arching roots in the water, a low dense crown over them
  function mangrove(g, x, y, z, r, q, r_) {
    for (let k = 0; k < 3; k++) { const an = k * 2.1 + q * 5; cyl(g, x + Math.cos(an) * r * 0.45, y - 0.4, z + Math.sin(an) * r * 0.45, 0.12, 1.5, 4, ROOT, null, 0.08); }
    ico(g, x, y + 1.3 + r * 0.35, z, r, 0.5, mix(MANG, MANG2, q), r_, 0.3);
  }

  // the houses OpenStreetMap maps in an L, a U or another shape that is no rectangle (their area under 80 % of the rectangle round them), or longer
  // than the 34 m (or wider than the 20 m) the shared pass draws a house at most: the shops along the town's main street, the market, the
  // school's wings; 101 of the about 850 houses within 430 m of the road. [def.bld index, the outline: x, z, counter-clockwise, in
  // the game's metres, simplified to 0.3 m] (OpenStreetMap, from Overture Maps' buildings, release 2026-11-18.0). The shared pass would draw each
  // as the rectangle round it (cut to 34 x 20 m); here its walls stand on the outline, in the shared pass's look (a stone plinth, a timber
  // storey, a big house's two; windows), under a low roof of corrugated iron on the outline with a 0.4 m overhang: OpenStreetMap maps no
  // height, roof shape or colour on any of them, so the height is the shared pass's (3.2 m, a big house 6.2 m), the roof low and its colour
  // one of L.roofs.
  const OUTLINE = [
    [18, [-295.2, 187.2, -289.1, 183.5, -283.9, 191.9, -280.5, 189.8, -272.7, 202.4, -280.2, 207, -287.1, 195.9, -289.1, 197.1]],
    [37, [-339.8, 226.4, -343.1, 222.8, -339.4, 219.5, -337.1, 222, -335.5, 220.6, -329.6, 227.1, -328.2, 225.8, -324.9, 229.4, -328.8, 233, -327.4, 234.6, -331.5, 238.3, -341.1, 227.7]],
    [86, [-180.1, 409.4, -177.3, 409.3, -177, 415.2, -173.3, 415, -173.2, 417.5, -187.2, 418.4, -187.9, 405.6, -180.4, 405.1]],
    [133, [-595, -2122.9, -598.6, -2141.2, -588.5, -2134.1]],
    [155, [-722, -2035.7, -722.9, -2041.7, -714.6, -2048.7, -707.7, -2049.7, -704, -2027.9, -714, -2026.5, -716.6, -2036.2]],
    [156, [-537.9, -1988.6, -541.5, -1990.3, -539, -1995.5, -530.6, -1991.6, -538, -1976.1, -542.8, -1978.3]],
    [159, [-465.1, -2039.5, -457.9, -2035.3, -467.8, -2027.8, -481.7, -2029.9, -479.9, -2041.2]],
    [164, [-394.3, -2019.5, -392.7, -2020.2, -392.8, -2026.5, -379.3, -2026.8, -378.9, -2013.3, -383.3, -2013.2, -385, -2012.4, -383.6, -2009.4, -390.9, -2006, -393.2, -2010.7, -398.5, -2008.2, -403.1, -2017.7, -400.6, -2018.9, -402.1, -2022.1, -396.8, -2024.6]],
    [172, [-295.6, -2010.7, -296.1, -2016.2, -281.3, -2017.7, -279.6, -2001.4, -284.5, -2000.9, -282.8, -1984.2, -300.8, -1982.4, -303.6, -2009.9]],
    [184, [-342.6, -2064, -340.9, -2064, -340.7, -2051.9, -362.8, -2051.6, -363, -2068.1, -355.9, -2073.6, -342.9, -2074]],
    [193, [-272.1, -2088.2, -255.2, -2058.4, -265.5, -2052.6, -284.8, -2086.4, -275.7, -2091.5, -273.3, -2087.5]],
    [194, [-278.8, -2049.4, -299.6, -2081.2, -290.5, -2087.1, -269.7, -2055.3]],
    [195, [-265.4, -2090.3, -260, -2081.3, -254.7, -2084.4, -249.9, -2076.2, -251.2, -2075.4, -245.6, -2065.8, -252.4, -2061.8, -255.9, -2067.7, -253.5, -2069.1, -256.7, -2074.6, -262.2, -2071.3, -272.1, -2088.2, -273.3, -2087.5, -275.7, -2091.5, -275, -2091.9, -276, -2093.6, -269.2, -2097.5, -261.8, -2092.4]],
    [199, [-202.5, -2103.5, -208.2, -2111.7, -211.5, -2109.5, -209, -2105.8, -213.1, -2103, -219.8, -2112.7, -217, -2114.6, -223.3, -2123.8, -217.1, -2128, -201, -2104.5]],
    [201, [-343, -2113.7, -346.5, -2117.2, -346.7, -2121.8, -324.1, -2122.9, -323, -2100.4, -330.5, -2100, -331.2, -2114.3]],
    [202, [-348.7, -2117.4, -344.1, -2112.7, -340.1, -2111.8, -343.9, -2094.5, -349.5, -2095.7, -346.7, -2108.4, -359, -2111.1, -356.6, -2122, -351.1, -2122.8]],
    [218, [-564.8, -2088.6, -575.9, -2094.7, -573.9, -2097.8, -580.8, -2101.8, -567.9, -2124.3, -550.2, -2115.2]],
    [220, [-403.1, -2109.3, -437, -2116, -434.2, -2130, -400.3, -2123.3]],
    [221, [-434.6, -2140.9, -424.9, -2139.1, -421.9, -2154.9, -412.5, -2153.1, -413.7, -2146.9, -396.7, -2143.7, -400.3, -2123.3, -436.6, -2130.3]],
    [222, [-385.8, -2149.5, -389.1, -2149.5, -389.2, -2136.4, -395.8, -2136.5, -395.7, -2150.3, -393.8, -2150.2, -393.7, -2159.7, -385.7, -2159.7]],
    [230, [-392.9, -2200.7, -392.3, -2175.3, -420.7, -2174.6, -421.4, -2200]],
    [236, [-273.2, -2123.3, -294.4, -2110.8, -308.1, -2133.7, -286.8, -2146.2]],
    [245, [-146.3, -2156.1, -137.7, -2157.3, -134.7, -2134.3, -131.5, -2134.7, -130.1, -2123.6, -126.7, -2124, -124.5, -2107.3, -126.2, -2106.6, -149.9, -2104, -156.1, -2152.6, -146, -2153.9]],
    [258, [-71.8, -2216.7, -74.7, -2222.5, -82.2, -2218.8, -79.3, -2213, -89.7, -2207.8, -99.5, -2227.2, -39.4, -2257, -29.7, -2237.7]],
    [262, [-39.7, -2092.2, -85.2, -2105.7, -81.9, -2123.3, -35.3, -2117.8]],
    [271, [-148.7, -2079.5, -148, -2071.8, -162.4, -2070.3, -163.3, -2078.9, -158.6, -2079.3, -158.8, -2081.7, -162, -2081.3, -162.2, -2083.4, -159.8, -2083.6, -160.3, -2088.3, -151.9, -2089.1, -150.6, -2079.3]],
    [283, [-85.2, -1989.8, -78.7, -1987.2, -81.7, -1979.8, -95.5, -1985.4, -89.2, -2000.8, -81.9, -1997.9]],
    [328, [740, -2417.1, 738.8, -2416.8, 736.4, -2417.3, 734.7, -2419.2, 734.6, -2421.7, 735.1, -2422.8, 737, -2424.4, 739.7, -2424.4, 741.7, -2422.7, 742.3, -2420.1, 741.8, -2418.8]],
    [347, [935.5, -2449.7, 929.4, -2462.6, 927.9, -2461.8, 922.5, -2473.3, 924, -2474, 922.2, -2478, 926.1, -2479.8, 924.7, -2482.7, 930.4, -2485.4, 931.8, -2482.4, 934.3, -2483.6, 936.6, -2478.8, 940.3, -2480.5, 945.8, -2468.8, 942.1, -2467.1, 947.6, -2455.4]],
    [351, [1026, -2505.7, 1037.7, -2507.6, 1038.8, -2500.7, 1035.7, -2500.2, 1036.6, -2494.2, 1030, -2493.2, 1029.1, -2499.1, 1027.1, -2498.8]],
    [357, [832.3, -2506, 825.7, -2501.1, 827.1, -2499.2, 823.6, -2496.6, 820.6, -2500.7, 822, -2501.7, 817.3, -2508.1, 826, -2514.5]],
    [361, [841.5, -2459.8, 835.1, -2470.2, 843.7, -2475.4, 846.4, -2471, 842.8, -2468.8, 846.5, -2462.8]],
    [363, [752.5, -2475.2, 757.2, -2482.1, 760.5, -2479.9, 761.8, -2481.9, 765.9, -2479.1, 761.8, -2473, 765, -2470.8, 761.5, -2465.7, 753.6, -2471, 755.1, -2473.4]],
    [374, [594.7, -2469, 597.8, -2473.3, 594.8, -2475.5, 598.8, -2480.9, 609.1, -2473.3, 605.6, -2468.5, 602.7, -2470.6, 599.2, -2465.8]],
    [392, [747.5, -2580.7, 752.8, -2583.3, 753.9, -2581.1, 757.4, -2582.9, 764, -2570, 756.5, -2566.2, 753.4, -2572.3, 748.6, -2569.9, 745.5, -2575.9, 749.1, -2577.6]],
    [397, [821.9, -2567.2, 826.1, -2554.3, 821.7, -2552.8, 820.1, -2557.7, 814.2, -2555.8, 811.6, -2563.8]],
    [403, [779.6, -2531.7, 772, -2543.3, 776.7, -2546.4, 779.8, -2541.6, 784.3, -2544.6, 788.9, -2537.7]],
    [409, [983.3, -2519.7, 979.9, -2526.3, 985.2, -2529, 982.9, -2533.5, 992.7, -2538.4, 995.4, -2533.1, 990.9, -2530.8, 993.9, -2525.1]],
    [411, [967.9, -2555.7, 974.7, -2558.5, 973.8, -2560.8, 976.8, -2562.1, 979.4, -2556, 984.1, -2558, 986.6, -2551.9, 982.1, -2550, 983.3, -2547.1, 973.3, -2542.9]],
    [412, [997.9, -2567.4, 998.5, -2571, 1002.4, -2570.3, 1000.3, -2558.3, 994.3, -2559.4, 995, -2563, 992.4, -2563.4, 993.3, -2568.2]],
    [423, [929.2, -2610, 929.8, -2608.6, 934.9, -2610.7, 937, -2605.5, 931.7, -2603.3, 933, -2600.1, 926.5, -2597.5, 922.4, -2607.3]],
    [447, [817.6, -2663.2, 837.2, -2615.7, 834.1, -2614.5, 814.5, -2662]],
    [448, [793.6, -2625.6, 781.6, -2660.9, 793.4, -2664.8, 805.4, -2629.6]],
    [449, [755.2, -2631.1, 751.9, -2636.1, 755.5, -2638.5, 753.1, -2641.9, 756.7, -2644.3, 757.9, -2642.6, 761.3, -2645, 765.9, -2638.3]],
    [466, [817.6, -2663.2, 798.7, -2656, 794.9, -2665.7, 828.1, -2678.4, 831.8, -2668.6]],
    [506, [-271.8, -1473.4, -270.2, -1467.3, -286, -1463.4, -285.3, -1460.4, -302.4, -1456.2, -304.2, -1463.1, -289.1, -1466.8, -290.4, -1471.6, -273, -1476, -273.9, -1479.7, -267.9, -1481.2, -266.2, -1474.8]],
    [527, [-281.8, -1677.5, -288.1, -1660, -310.4, -1667.8, -305, -1690.7, -291.7, -1686]],
    [528, [-326.8, -1664.6, -323.5, -1665.2, -323.1, -1663.1, -320.7, -1663.5, -320.5, -1661.9, -315.1, -1662.8, -314.1, -1660.9, -311.6, -1661.3, -311.3, -1659.3, -306, -1660.2, -303.6, -1646.1, -318.8, -1643.6, -319.2, -1646, -323.7, -1645.2, -324, -1647.2, -330.6, -1646.1, -331.1, -1648.6, -336, -1647.8, -339.1, -1666, -327.3, -1668]],
    [539, [-494.2, -1824.7, -492.6, -1826.4, -488.8, -1822.8, -490.8, -1820.7, -484.4, -1814.7, -488.8, -1810, -486.7, -1808, -490.5, -1804, -505.2, -1817.7, -496.6, -1826.8]],
    [541, [-571.3, -1805.8, -571.4, -1806.7, -576, -1806.2, -577, -1817.2, -571.9, -1817.7, -571.6, -1814.8, -553, -1816.5, -552.1, -1807.6]],
    [544, [-463.1, -1839.7, -472.8, -1837, -475.2, -1837.4, -476.8, -1833.7, -480.4, -1833.7, -483.4, -1835.4, -481.3, -1839.2, -484.2, -1840.8, -486.2, -1845.2, -487.1, -1852, -479.7, -1852.9, -467.5, -1849.1, -463.2, -1842.9]],
    [565, [-163.7, -1875.3, -156.8, -1878.5, -151.6, -1867.1, -146.6, -1869.4, -143.8, -1863.3, -152.1, -1859.5, -154.5, -1864.7, -157.7, -1863.3, -156.1, -1859.7, -165, -1855.6, -168, -1862.1, -174.3, -1859.2, -183, -1877.9, -168.1, -1884.8]],
    [566, [-151.5, -1903.7, -143.9, -1899.3, -145.5, -1896.5, -143.1, -1895.1, -147.2, -1888, -151.9, -1890.7, -153.6, -1887.8, -159.1, -1890.9, -156.2, -1895.9, -161.3, -1898.8, -155.5, -1908.9, -150.2, -1905.9]],
    [576, [-174.6, -1975.4, -169.2, -1973.1, -171.4, -1967.9, -192.4, -1976.9, -190, -1982.5, -185.9, -1980.8, -184, -1985.1, -172.5, -1980.2]],
    [582, [-287.6, -1949.4, -322.1, -1953.8, -320.7, -1964.9, -286.2, -1960.6]],
    [591, [-219.9, -1923.6, -222.1, -1928.3, -228.3, -1925.4, -229.1, -1927.2, -232.3, -1925.7, -236.6, -1934.9, -220.5, -1942.4, -213.1, -1926.7]],
    [592, [-214.4, -1875.8, -210.6, -1874.4, -211.8, -1870.8, -215.6, -1872.2, -216.4, -1870.2, -221.2, -1871.8, -222.1, -1869.3, -225, -1870.4, -222.7, -1876.8, -225.5, -1877.8, -224, -1882, -213.5, -1878.3]],
    [601, [-424.9, -1890.9, -424.1, -1893.9, -426.9, -1894.7, -425.8, -1898.8, -434.9, -1901.4, -432, -1911.6, -411.5, -1905.9, -416.4, -1888.5]],
    [602, [-417.3, -1878.9, -411.2, -1877.9, -412.4, -1870.2, -418.1, -1871.1, -418.4, -1869.1, -424.4, -1870, -422.2, -1884.6, -416.6, -1883.7]],
    [604, [-526.3, -1852.4, -530.5, -1858.4, -534.5, -1859.4, -535.2, -1862, -534.5, -1864.1, -531.8, -1865.9, -532.4, -1866.8, -520.6, -1874.9, -509, -1858.1, -527.5, -1845.4, -530.5, -1849.6]],
    [608, [-489.4, -1908.6, -490, -1906.1, -499.5, -1908.3, -498.7, -1911.9, -507.4, -1913.9, -506.5, -1918, -510.2, -1918.8, -509.3, -1922.6, -498.7, -1920.2, -494.2, -1922.9, -482.4, -1920.1, -485.4, -1907.7]],
    [622, [-501.6, -1961.7, -506.1, -1963.6, -503.9, -1968.8, -496.5, -1965.7, -500.3, -1956.7, -503.2, -1957.9]],
    [665, [-703, -1827.7, -699.4, -1828.3, -698.2, -1821.4, -702.2, -1820.7, -701.6, -1817.2, -708.7, -1816, -709.3, -1819.6, -711, -1819.3, -712.2, -1826.5, -710.9, -1826.8, -711.6, -1830.6, -703.8, -1831.9]],
    [671, [-683.1, -1741.3, -674.8, -1735.7, -676.7, -1732.9, -678.7, -1734.3, -681.1, -1730.6, -684, -1732.6, -682.2, -1735.1, -685.7, -1737.5]],
    [710, [-711.5, -1690.3, -728.1, -1678, -726.3, -1675.7, -731.4, -1672, -736.7, -1679.1, -715.1, -1695.1]],
    [721, [-644.1, -1653.2, -641.2, -1655, -637.2, -1648.6, -643, -1645.1, -645.4, -1649, -642.6, -1650.7]],
    [729, [-741.9, -1620.6, -744.5, -1619.8, -741, -1614.1, -743.9, -1612.4, -747.6, -1618.6, -750.8, -1621.2, -744.2, -1624.3]],
    [736, [-647.5, -1494, -654.9, -1491.9, -658, -1498.7, -650.1, -1499.2]],
    [751, [-270.2, -960.9, -276, -954.7, -279.1, -953.8, -286.5, -960.6, -284, -963.3, -281.5, -961, -276.3, -966.5]],
    [754, [86.5, -929.2, 84.5, -919.1, 47.1, -927.5, 49.1, -937.6]],
    [758, [42.3, -1001, 50.3, -999.9, 47.7, -981.4, 43, -982, 42.1, -976, 21.1, -978.9, 23.5, -995.5, 41.2, -993.1]],
    [762, [-138.6, -1002.6, -148.2, -1003.6, -148.6, -999.9, -152.5, -1000.3, -151.6, -1008.9, -138.1, -1007.6]],
    [779, [-234.3, -1107.9, -238.4, -1103.9, -242.5, -1111.2, -236, -1114.8]],
    [804, [-208.2, -1382.9, -242.7, -1379.9, -246.4, -1388.5, -244.4, -1388.7, -245.1, -1396.9, -248.4, -1396.6, -249.2, -1405.9, -210.6, -1409.3]],
    [830, [146.5, -638.9, 152.8, -639.4, 156.4, -646.7, 165.5, -642.1, 154.2, -632.7, 151.6, -635, 147.8, -630.9, 139.4, -638.6, 142.8, -642.2]],
    [846, [-8.2, -618.3, -5.8, -620.2, -2.8, -616.4, -9, -611.3, -11.2, -614, -13.9, -611.8, -19.1, -618.1, -12.4, -623.5]],
    [858, [57.3, -389.9, 68.6, -384.1, 64.8, -377, 47.7, -385.9, 55, -399.8, 60.9, -396.8]],
    [886, [-197.8, -759.7, -200.5, -764.4, -187.7, -771.7, -184, -765.4, -179.7, -767.8, -176.9, -763, -192.4, -754.2, -196.1, -760.7]],
    [892, [-198.2, -716.1, -195.9, -718.1, -188.8, -709.7, -197, -702.8, -202.1, -708.9, -196.2, -713.8]],
    [893, [-202.3, -697.5, -203.3, -693.2, -200.6, -689.2, -202.8, -683.8, -210.4, -689.6, -207.6, -698.7]],
    [896, [-290.7, -655, -293.9, -656.8, -290.2, -663.4, -285.7, -660.9, -287.3, -658.1, -283.8, -656.1, -286.1, -652.1, -284.7, -651.4, -287.6, -646.1, -293.8, -649.5]],
    [898, [-224.1, -667.2, -229.8, -668.6, -229, -671.8, -232, -672.6, -231, -676.8, -228.6, -676.2, -226.6, -684.1, -216.7, -681.6, -219.8, -669.2, -219.2, -661.6, -221.2, -663.5, -224.8, -664.4]],
    [947, [-271.7, -790.3, -269, -788.2, -271.5, -785, -276, -788.4, -278, -785.8, -286.4, -792.3, -285, -794.1, -286.7, -795.4, -284.1, -798.7, -282.4, -797.4, -281.7, -798.4, -280.1, -797.1, -278.3, -799.6, -269.6, -792.9]],
    [973, [-214.6, 29.3, -212.9, 26.8, -210.2, 28.5, -207.5, 24.4, -202.2, 27.8, -206.6, 34.5]],
    [975, [-266.6, 45.4, -262.2, 45.2, -261.9, 51.8, -270.8, 52.3, -271, 47.9, -273.6, 48, -274, 41.3, -266.9, 41]],
    [993, [20.8, 83, 24.3, 81.7, 25.7, 85, 14.5, 89.3, 10.8, 79.4, 18.2, 76.7]],
    [1005, [140.1, 83.5, 143.2, 90.9, 135.3, 94.2, 132, 86.4, 128.3, 88, 124.5, 79.2, 140.1, 72.6, 144, 81.8]],
    [1008, [164.7, 73.7, 158, 81.1, 148.2, 72.2, 152.3, 67.7, 147.4, 63.3, 149.9, 60.5]],
    [1036, [-19.3, -56.2, -28.2, -55.4, -29, -63.5, -16.5, -64.6, -16.9, -69.8, 7.4, -71.9, 8.4, -60.4, 2.3, -59.9, 2.5, -57.6, -7, -56.8, -5.9, -44, -18.1, -42.9]],
    [1037, [-228.1, -127.1, -216.9, -123.4, -216.8, -117.2, -220, -117.2, -217.5, -100.6, -227.4, -101.6, -229.4, -122.5, -228, -122.5]],
    [1050, [-265.1, -34.5, -260.9, -34.5, -260.8, -29.4, -257.2, -29.4, -257.1, -23.7, -266, -23.5, -266, -25.6, -268.7, -25.6, -268.8, -36.6, -265.1, -36.6]],
    [1055, [-449.7, -68.9, -446.7, -67.2, -450.1, -61.3, -452.2, -62.5, -454.2, -59, -458.5, -57.2, -462.4, -59.5, -463.1, -63.3, -464.9, -65.7, -459.6, -74.8, -456.1, -72.8, -454.6, -75.5, -448.1, -71.7]],
    [1062, [-218.9, -190.4, -216.6, -177.1, -228, -175.1, -227.5, -172.3, -232.6, -171.5, -235.4, -187.2, -230.4, -188, -231.7, -195.5, -217.5, -198, -216.2, -190.9]],
    [1064, [-264.4, -185.2, -266, -184.7, -266.2, -192.9, -263.3, -193.4, -255.7, -198.2, -253.8, -185, -263.8, -183.1]],
    [1065, [-185.7, -197.2, -183.2, -185.2, -193.4, -183.1, -194.6, -188.7, -208.2, -186, -210.6, -198.2, -198.2, -200.7, -199.4, -206.8, -191, -208.5, -188.6, -196.6]],
    [1066, [-209.3, -205.1, -208.5, -199.4, -210.6, -198.2, -210.1, -189, -213.9, -188.5, -216, -204.2]],
    [1067, [-200.2, -217.5, -200.3, -221.8, -196.6, -221.9, -196.5, -219.5, -178.9, -220.1, -178.6, -213.4, -202, -212.7, -202.1, -217.4]],
    [1071, [-211.4, -317, -210.4, -319.9, -207.2, -320.2, -205, -318, -206.1, -314.8, -209.2, -314.2]],
    [1082, [-105.5, -305.4, -132.1, -306.1, -131.4, -329, -104.8, -328.2]],
    [1090, [-37.5, -342.3, -37, -343.9, -33.2, -342.8, -34.2, -339.2, -36.2, -339.8, -38.3, -332.4, -47.9, -335.1, -45.2, -344.5]],
    [1110, [81, -150.5, 86.1, -149.4, 86.5, -151.4, 89.9, -150.7, 89.4, -148.4, 91.4, -148, 89.9, -140.3, 82.8, -141.8, 83.4, -144.9, 80, -145.5]]
  ];
  const OUT = new Map(OUTLINE.map(([i, r]) => [i, r])), STONE = [[0.58, 0.56, 0.52], [0.52, 0.5, 0.47], [0.62, 0.6, 0.56]], WOOD = [[0.46, 0.32, 0.2], [0.4, 0.28, 0.18], [0.54, 0.4, 0.26]];
  let shaped = [];   // (this build's: the houses drawn on their outline, {b, r})
  const pre0 = L.pre;
  L.pre = function (k) {
    if (pre0) pre0.call(this, k);   // (the side streets first: a way still ends at the house)
    const { P, exclPush, blds } = k, def = T.def; shaped = [];
    const at = new Map(); (def.bld || []).forEach((b, i) => { if (OUT.has(i)) at.set(b[0] + ',' + b[1], i); });
    for (let j = blds.length - 1; j >= 0; j--) {
      const b = blds[j], i = at.get(b.x + ',' + b.z); if (i === undefined || b.kind === 1) continue;
      const r = OUT.get(i), n = r.length / 2; let ok = true;
      for (let q = 0; q < n && ok; q++) { const x = r[2 * q], z = r[2 * q + 1], e = vrNear(x, z);
        if ((e.i >= 0 && e.dd < 1.2) || (P.sea !== null && caGround(x, z) < P.sea + 0.4)) ok = false; }   // (a corner the game's wider road or the sea would take: the rectangle stays)
      if (!ok) continue;
      blds.splice(j, 1); shaped.push({ b, r });
      // its room: the plants, the rocks and the crowd keep off the whole outline, also past the 34 m the shared pass's circle covers
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let q = 0; q < n; q++) { x0 = Math.min(x0, r[2 * q]); x1 = Math.max(x1, r[2 * q]); z0 = Math.min(z0, r[2 * q + 1]); z1 = Math.max(z1, r[2 * q + 1]); }
      for (let x = x0; x <= x1 + 0.01; x += 4) for (let z = z0; z <= z1 + 0.01; z += 4) if (inPoly(r, x, z)) exclPush(x, z, 4.5);
      for (let q = 0; q < n; q++) { const ax = r[2 * q], az = r[2 * q + 1], bx = r[(2 * q + 2) % (2 * n)], bz = r[(2 * q + 3) % (2 * n)], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4));
        for (let t = 0; t < m; t++) exclPush(lerp(ax, bx, t / m), lerp(az, bz, t / m), 2.5); }
    }
  };
  function inPoly(r, x, z) { let c = false; for (let a = 0, n = r.length / 2, b = n - 1; a < n; b = a++) { const xa = r[2 * a], za = r[2 * a + 1], xb = r[2 * b], zb = r[2 * b + 1];
    if ((za > z) !== (zb > z) && x < (xb - xa) * (z - za) / (zb - za) + xa) c = !c; } return c; }
  // a house on its outline: the walls (the plinth's stone to 45 % of the storey, the timber over it), a window every 4 m along each wall 3 m or
  // longer, the low roof (flat on the outline pushed out 0.4 m, its edge 0.25 m deep)
  function shapedHouse(g, b, r, RB, nb) {
    const n = r.length / 2, X = (q) => r[2 * (q % n)], Z = (q) => r[2 * (q % n) + 1];
    let lo = 1e9, hi = -1e9, cx = 0, cz = 0;
    for (let q = 0; q < n; q++) { const y = caGround(X(q), Z(q)); lo = Math.min(lo, y); hi = Math.max(hi, y); cx += X(q) / n; cz += Z(q) / n; }
    { const y = caGround(b.x, b.z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const H1 = b.kind === 2 ? 6.2 : 3.2, yA = lo - 0.4, yB = hi + H1 * 0.45, yC = hi + H1;
    const st = vary(STONE[nb % 3], RB, 0.08), wd = vary(WOOD[nb % 3], RB, 0.1), rf = vary(L.roofs[Math.floor(RB() * L.roofs.length)], RB, 0.08), WIN = [0.14, 0.17, 0.2];
    for (let q = 0; q < n; q++) {
      const ax = X(q), az = Z(q), bx = X(q + 1), bz = Z(q + 1), len = Math.hypot(bx - ax, bz - az); if (len < 0.05) continue;
      const ox = (bz - az) / len, oz = -(bx - ax) / len, ins = [(ax + bx) / 2 - ox, yB, (az + bz) / 2 - oz];   // (out of the wall; a point just inside it)
      g.quadO([ax, yA, az], [bx, yA, bz], [bx, yB, bz], [ax, yB, az], st, ins);
      g.quadO([ax, yB - 0.02, az], [bx, yB - 0.02, bz], [bx, yC, bz], [ax, yC, az], wd, ins);
      if (len >= 3) { const m = Math.max(1, Math.floor(len / 4)), an = Math.atan2(bz - az, bx - ax);
        for (let w = 0; w < m; w++) { const t = (w + 0.5) / m; box(g, lerp(ax, bx, t) + ox * 0.03, hi + H1 * 0.55, lerp(az, bz, t) + oz * 0.03, 1.0, 0.9, 0.06, an, WIN); } }
    }
    const R = [];   // the roof's outline: each corner pushed out 0.4 m along the corner's bisector (at most 0.8 m at a sharp one)
    for (let q = 0; q < n; q++) {
      const px = X(q + n - 1), pz = Z(q + n - 1), x = X(q), z = Z(q), nx = X(q + 1), nz = Z(q + 1);
      const l1 = Math.hypot(x - px, z - pz) || 1, l2 = Math.hypot(nx - x, nz - z) || 1, n1x = (z - pz) / l1, n1z = -(x - px) / l1, n2x = (nz - z) / l2, n2z = -(nx - x) / l2;
      let mx = n1x + n2x, mz = n1z + n2z; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
      const d = Math.min(0.8, 0.4 / Math.max(0.2, mx * n1x + mz * n1z)); R.push(x + mx * d, z + mz * d);
    }
    const tris = THREE.ShapeUtils.triangulateShape(Array.from({ length: n }, (_, q) => new THREE.Vector2(R[2 * q], R[2 * q + 1])), []), below = [cx, yC - 6, cz];
    for (const [a, c, e] of tris) g.triO([R[2 * a], yC + 0.25, R[2 * a + 1]], [R[2 * c], yC + 0.25, R[2 * c + 1]], [R[2 * e], yC + 0.25, R[2 * e + 1]], rf, below);
    const fa = rf.map(v => v * 0.8);
    for (let q = 0; q < n; q++) { const ax = R[2 * q], az = R[2 * q + 1], bx = R[(2 * q + 2) % (2 * n)], bz = R[(2 * q + 3) % (2 * n)], ox = bz - az, oz = -(bx - ax);
      g.quadO([ax, yC, az], [bx, yC, bz], [bx, yC + 0.25, bz], [ax, yC + 0.25, az], fa, [(ax + bx) / 2 - ox * 0.1, yC, (az + bz) / 2 - oz * 0.1]); }
  }

  const ex0 = L.extra;
  L.extra = function (k) {
    if (ex0) ex0.call(this, k);
    const { scen, excluded, onSide, P } = k, def = T.def;
    { const RB = rng(L.seed + 29); shaped.forEach(({ b, r }, j) => shapedHouse(scen.get(b.x, b.z), b, r, RB, j)); if (k.out) k.out.shaped = shaped.length; }   // (the houses on their outline: in the chunk the shared pass draws a house in)
    // only the scenery chunks the shared world already fills: a new chunk would be a new draw call (and one more in the shadow pass)
    const chunk = (x, z) => { const g = scen.map.get(Math.floor(x / scen.size) + ',' + Math.floor(z / scen.size)); return g && !g.empty ? g : null; };
    let seed = 6791; const r_ = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // the houses (OpenStreetMap, def.bld) in a 40 m grid, to tell a garden from the bush
    const hg = new Map(); for (const b of def.bld || []) { const key = Math.floor(b[0] / 40) + ',' + Math.floor(b[1] / 40); (hg.get(key) || hg.set(key, []).get(key)).push(b); }
    const nearHouse = (x, z, d) => { for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const b of hg.get((Math.floor(x / 40) + a) + ',' + (Math.floor(z / 40) + c)) || [])
      if (Math.hypot(b[0] - x, b[1] - z) < d + Math.max(b[2], b[3]) * 0.5) return true; return false; };
    const s0 = T.startS, sF = T.finishS, st = { palm: 0, fern: 0, banana: 0, bread: 0, tulip: 0, hibiscus: 0, reeds: 0, mangrove: 0 };
    const clearOf = (x, z, r) => { const n = vrNear(x, z); return n.i >= 0 && Math.abs(n.lat) > (T.bl[n.i] + T.br[n.i]) * 0.5 + r; };
    const dry = (x, z, r) => !(P.sea !== null && caGround(x, z) < P.sea + 0.5) && vrWater(x, z).e <= -r;
    for (let s = s0 - 40; s < sF + 150; s += 3.1) {
      if (Math.abs(s - s0) < 22 || Math.abs(s - sF) < 30) continue;   // (the start's and the finish's gantries, the marshals, the crowd)
      for (const side of [-1, 1]) {
        const q = rpHash(Math.round(s * 10), side + 31);
        const o = 1.4 + q * q * 18, [x, z] = onSide(s, side, o);
        if (excluded(x, z) || !clearOf(x, z, 1.8) || caSlope(x, z) > 1.1 || !dry(x, z, 1.5)) continue;
        const g = chunk(x, z); if (!g) continue;
        const y = caGround(x, z), c = vrLC(x, z), vil = c === 3 || nearHouse(x, z, 30), q2 = rpHash(Math.round(s * 7), side + 43);
        if (!vil && (c === 1 || c === 2)) {   // the forest's edge and the bush
          if (q2 < 0.3) { treeFern(g, x, y, z, 2.2 + 2.6 * q, 2.2 + q, q2 * 9); st.fern++; }
          else if (q2 < 0.48) { banana(g, x, y, z, 2.3 + q, q2 * 5, 1); st.banana++; }
          else if (q2 < 0.58 && o > 5) { tulip(g, x, y, z, q, r_); st.tulip++; }
        } else if (vil) {   // the gardens by the houses
          if (q2 < 0.22 && o > 3) { palm(g, x, y, z, 8 + 6 * q, q2 * 29, 1.2 + 2 * q, q, r_); st.palm++; }
          else if (q2 < 0.48) { banana(g, x, y, z, 2.1 + q * 0.8, q2 * 5, 0); st.banana++; }
          else if (q2 < 0.58 && o > 6) { breadfruit(g, x, y, z, q, r_); st.bread++; }
          else if (q2 < 0.7) { hibiscus(g, x, y, z, q, r_); st.hibiscus++; }
        } else if (q2 < 0.36) {   // the open ground: coconut palms in ones and twos, a little bush
          if (q2 < 0.2 && o > 3) { palm(g, x, y, z, 9 + 7 * q, q2 * 31, 1 + 2.4 * q, q, r_); st.palm++; }
          else if (q2 < 0.27) { banana(g, x, y, z, 2 + q, q2 * 5, 1); st.banana++; }
          else { hibiscus(g, x, y, z, q, r_); st.hibiscus++; }
        }
      }
    }
    // the reeds round the ponds: along each pond's shore, 1.6 m apart, from its edge to 1 m into the water
    for (const lk of def.lakes || []) {
      for (let j = 1; j + 3 < lk.length; j += 2) {
        const ax = lk[j], az = lk[j + 1], bx = lk[j + 2], bz = lk[j + 3], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.6));
        for (let m = 0; m < n; m++) {
          const t = m / n, h = rpHash(Math.round(ax * 7 + m * 13), Math.round(az * 3));
          if (h < 0.3) continue;
          const x = lerp(ax, bx, t) + (h - 0.6) * 1.4, z = lerp(az, bz, t) + (rpHash(m, Math.round(ax)) - 0.5) * 1.4, g = chunk(x, z);
          if (!g || excluded(x, z) || !clearOf(x, z, 2)) continue;
          reeds(g, x, caGround(x, z), z, h); st.reeds++;
        }
      }
    }
    // the mangroves: clumps 7 m apart along each ring OSM maps, a second row 9 m inside it, and the inside filled on a 16 m grid; into the
    // nearest chunk the world fills (they stand ~220 m from the road: no chunk of their own)
    if (P.sea !== null) {
      const filled = [...scen.map.entries()].filter(([, g]) => !g.empty).map(([key, g]) => { const [a, b] = key.split(',').map(Number); return [(a + 0.5) * scen.size, (b + 0.5) * scen.size, g]; });
      const nearest = (x, z) => { let best = null, bd = 1e18; for (const f of filled) { const d = (f[0] - x) ** 2 + (f[1] - z) ** 2; if (d < bd) { bd = d; best = f[2]; } } return best; };
      const clump = (x, z, h) => { const g = nearest(x, z); if (g) { mangrove(g, x, Math.max(caGround(x, z), P.sea), z, 3.2 + 1.6 * h, h, r_); st.mangrove++; } };
      MANGROVES.forEach((R, w) => {
        let area = 0; for (let j = 0; j + 3 < R.length; j += 2) area += R[j] * R[j + 3] - R[j + 2] * R[j + 1];
        const sg = area < 0 ? 1 : -1;   // (which side of the ring is inside)
        for (let j = 0; j + 3 < R.length; j += 2) {
          const ax = R[j], az = R[j + 1], bx = R[j + 2], bz = R[j + 3], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 7));
          const ix = sg * (bz - az) / len, iz = -sg * (bx - ax) / len;
          for (let m = 0; m < n; m++) for (const row of [0, 9]) {
            const t = m / n, h = rpHash(w * 997 + j * 31 + m, row + 5);
            clump(lerp(ax, bx, t) + ix * row + (h - 0.5) * 3, lerp(az, bz, t) + iz * row, h);
          }
        }
        const inside = (x, z) => { let c = false; for (let j = 0; j + 3 < R.length; j += 2) { const ax = R[j], az = R[j + 1], bx = R[j + 2], bz = R[j + 3];
          if ((az > z) !== (bz > z) && x < ax + (z - az) * (bx - ax) / (bz - az)) c = !c; } return c; };
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let j = 0; j < R.length; j += 2) { x0 = Math.min(x0, R[j]); x1 = Math.max(x1, R[j]); z0 = Math.min(z0, R[j + 1]); z1 = Math.max(z1, R[j + 1]); }
        for (let x = x0 + 8; x < x1; x += 16) for (let z = z0 + 8; z < z1; z += 16) {
          const h = rpHash(Math.round(x) + w * 7, Math.round(z));
          const px = x + (h - 0.5) * 6, pz = z + (rpHash(Math.round(z), Math.round(x)) - 0.5) * 6;
          if (inside(px, pz)) clump(px, pz, h);
        }
      });
      // and the shore's by the road: a clump a cell, off its middle by up to 3 m
      for (let j = 0; j < SHORE.length; j += 3) for (let cx = SHORE[j + 1]; cx <= SHORE[j + 2]; cx += 10) {
        const h = rpHash(cx, SHORE[j]), x = cx + (h - 0.5) * 6, z = SHORE[j] + (rpHash(SHORE[j], cx) - 0.5) * 6;
        if (excluded(x, z) || !clearOf(x, z, 7) || nearHouse(x, z, 5)) continue;
        clump(x, z, h);
      }
    }
    if (k.out) k.out.savusavu = st;
  };
})();
