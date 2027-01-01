/* =========================================================================
   WORLD — Porto Moniz, Portugal: the street furniture along the ER101 (docs/proge/portomoniz.md, »Ob cesti«), on top of the road's own world
   (js/world-portomoniz.js; the builder's hooks LK.pre and LK.extra wrapped, its own work done first): the zebra crossings in the town, the
   sidewalks along the road (a kerb, then asphalt or concrete as the map has them), the waste baskets at the viewpoint above the town and by
   the square, the planted bed of the roundabout above, past the road's room, and the third viewpoint (a small terrace on the slope, a low
   whitewashed parapet with a basalt coping towards the sea, a bench). After SQUARE_B (the user's choice in the PR: (a) without, (b) with) also
   the square's paving beside the road, the cobbled place below it and the lit steps down the slope. Places and surfaces from OpenStreetMap
   (ODbL 1.0, read 22. 11., 21. 12. and 23. 12. 2026; the ids by each list). Since 21. 12. also the street lamps along the
   whole road, the power line's span over the hairpins, the two beds, the wall and the drinking-water tap in the town; all generic: no names, letters or signs. Graphics only, into the scenery's chunks (no
   draw call of its own); no def.zebras (the traffic's and the walkers' AI keep to the road as it was), the driving, physics and def.hills
   untouched
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api, LK = API.PL_LOOK.portomoniz;
  if (!LK || typeof LK.extra !== 'function' || typeof LK.pre !== 'function') return;
  const { GB, box, cyl, ico, ouRod, caGround, rng, rpHash, vrGritTex, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); LK.noCrag = null; });   // (noCrag: LK.pre sets it in each build; the last one holds that whole world)

  const SQUARE_B = false;   // (a) false: the basic set; (b) true: also the square's paving, the cobbled place and the steps (the user's choice, PR #962)

  // the zebra crossings on the road (highway=crossing, crossing:markings=zebra): n3129695189, n6138371704, n3474690366 (on the run-out past the
  // line); the fourth, n6138371703, 1.4 m from the finish line, under the line's own paint: left out
  const ZEBRA = [[641.8, -708.7], [699.3, -715.0], [1067.2, -782.0]];
  // the sidewalks (footway=sidewalk): the stretches of their ways along the road (within 9.5 m of its middle), [x, z, ...]; the ways' other
  // parts go off along the side streets the game does not have. Asphalt but the last but two (w1503604166: concrete)
  const SIDE = [
    /* w1503600210 */ [814.4, -711.5, 804.5, -712.4, 796.1, -714.6],
    /* w1503600210 */ [1027, -795.3, 1025.7, -791.8, 1020.7, -787.8, 1016.8, -785.1],
    /* w1503600217 */ [647.4, -701.1, 644.2, -703.1, 645.9, -705.4, 646.3, -706.2, 655.3, -721.7, 659.1, -725.6, 661.5, -727.5, 664.6, -728, 670.1, -727.3, 696.6, -710.4],
    /* w1503600218 */ [638.4, -710.4, 638, -710.8],
    /* w1503600219 */ [656, -738.8, 651.5, -734.4, 648.6, -731.4, 647, -729.2, 646.6, -728.7, 641.5, -718.5, 638, -710.8],
    /* w1503600219 */ [633.2, -702.8, 638, -710.8],
    /* w1503600221 */ [770.6, -712.8, 768.7, -710.5, 765.4, -709.1, 740.9, -706.6, 731.5, -705.9, 724.3, -706.9, 716.9, -709.1, 701.5, -718.6, 693, -723.8, 677.7, -733.5, 673.1, -737.1],
    /* w1503604166 */ [1007.1, -767.1, 1023.8, -778.6, 1025.8, -779.6, 1034.8, -785.5, 1041.4, -789.3, 1046.7, -790.3, 1052.1, -789.7, 1056.5, -787.6, 1060, -784.4, 1063.9, -778.6, 1073.9, -764],
    /* w1503620565 */ [433.8, -628.6, 464.8, -631.9, 466, -633.1, 465.7, -634.7],
    /* w1503624200 */ [396.3, -168.9, 405, -171.7],
    // by the viewpoint above the town (~1,623-1,734 m): the road's own tag, sidewalk:right=yes (w204554573); the points laid 5.5 m right of its axis
    /* w204554573 */ [555.3, -351, 550, -357.9, 544.9, -364.1, 539.8, -370.3, 534.7, -376.4, 529.6, -382.6, 524.6, -388.8, 519.5, -395, 513.7, -401.3, 507.7, -406.8, 500.8, -412.5, 492.9, -416.5, 485.3, -419.7, 476.9, -422.1]];
  const CONCRETE = 7;   // (SIDE's index of the concrete one)
  // the waste baskets (amenity=waste_basket) by the road: n7007919126, n7007919127, n7007919128, n7007910554 at the viewpoint above the town
  // (out past the road's room, as the viewpoint itself), n12520720171 by the square (colour=green, covered=yes); the others untagged: grey
  const BINS = [[538.8, -375.1, 0], [472.3, -428.0, 0], [514.8, -398.7, 0], [496.1, -426.0, 0], [647.3, -759.3, 1]];
  // the roundabout's planted bed above (landuse=flowerbed, w982125169): only its part past the road's room (the game's road runs through the rest)
  const BED = [428.8, -127.7, 428.7, -129.9, 429.3, -132, 430.5, -133.8, 432.2, -135.2, 434.2, -136.1, 436.3, -136.3, 438.5, -135.9, 440.4, -134.9, 442, -133.3, 443, -131.4, 443.4, -129.2, 443.1, -127.1, 442.2, -125.1, 440.8, -123.4, 438.9, -122.3, 436.8, -121.8, 434.6, -121.9, 432.5, -122.6, 430.8, -123.9, 429.5, -125.7];
  // the third viewpoint (tourism=viewpoint, n6318312292, direction=30: north-north-east, out over the sea)
  const VIEW3 = [221.8, -551.8, 30];
  // (b) the square beside the road (highway=pedestrian, area, surface=paving_stones, w164923497), the cobbled place below it
  // (surface=unhewn_cobblestone, w166552719), the steps down the slope (highway=steps, surface=paved, width=1, w1503619652)
  const SQUARE = [646.5, -727.1, 638.8, -745, 657.6, -751.6, 658.7, -748, 659.9, -743.7, 659.5, -740.5, 658.1, -738, 655.4, -735.7, 651.9, -733.1];
  const COBBLE = [600.8, -770.5, 599.3, -766.6, 614.4, -760.9, 611.5, -753.2, 608.1, -754.5, 606.8, -751.1, 602.3, -752.8, 603.6, -756.2, 595.6, -759.2, 594.1, -755.2, 579.8, -760.6, 578.1, -757.3, 593.2, -751.1, 609.6, -744.4, 613.3, -744, 616.9, -745.1, 619.7, -746.5, 622.6, -750.2, 626.4, -763.8, 603.7, -772.8];
  const STEPS = [282.7, -685.6, 281.4, -672.6, 280.1, -667, 279.8, -660.2, 282.6, -649.4, 284, -624.8];

  // the street lamps: the whole ER101 is lit (lit=yes) but the map has no single lamp, so their places are by rule: every 30 m, on the side whose
  // barrier is nearer the road, just past it. LAMPS: 0 none, 1 the built-up stretches only, 2 the whole road (the user's choice, 21. 12. 2026)
  const LAMPS = 2, LIT = [[640, 760], [3514, 4040]], LAMP_GAP = 30, LAMP_FAR = 11.5, LAMP_DROP = 2.5;   // (metres after the start; no lamp where both barriers are farther out)
  // the power line (power=minor_line, cables=3, w1583398646): one span between two poles (n14407432834; n14407432830, material=steel), high over
  // the hairpins; both poles moved past the road's barrier, up the slope (on the map they stand by the road's edge). [x, z, steel, height]: the
  // upper one taller and the wires taut, as they drop 84 m to the lower one: over the asphalt by the upper pole at least 6 m
  const POWER = [[360.7, -403.2, 0, 15], [220.0, -520.5, 1, 10.5]];
  // two planted beds by the finish (landuse=flowerbed, w1503606678, w1503606677), a wall (barrier=wall, w1229147479), the tap (n12520720172)
  const BEDS2 = [[1019.2, -814.6, 1023.2, -816.4, 1026.2, -819, 1024.8, -812.8, 1024.8, -810.4, 1018.8, -810.6],
    [1058.6, -825.9, 1066.4, -819.9, 1068.2, -816.4, 1065.7, -816, 1063.8, -817, 1061.7, -822.1]];
  const WALL = [991, -819.5, 991.7, -834.4, 998.8, -848.2, 999.3, -859.2], TAP = [649.3, -743.7];

  // the side streets, alleys, footways, sidewalks away from the road and paths within ~60 m of it (their ways' lines, clipped): [the surface (WAYC), the
  // width in metres, the line]. The surface is the map's tag; no width but the paths' (width=1) is mapped: taken by the kind of way. The road itself
  // and its shoulder stay as they are; inside the road's room a way lies flush on the verge
  const WAYS = [
    /* w93784418 */ [0, 3.5, [297.3, -569, 340.9, -557.8, 351.2, -552.4, 356.6, -551.8, 360.7, -554.5, 362.9, -557.6, 365.3, -563.2]],
    /* w204554528 */ [0, 3.5, [247.2, -587.6, 249.8, -586, 260, -578.4, 277.6, -569.1, 297.3, -569]],
    /* w204554527 */ [0, 2.8, [282.6, -618.3, 282.4, -607.3, 282.3, -597.3, 284, -590.8, 297.3, -569]],
    /* w385782892 */ [0, 2.8, [332.4, -624.1, 307.9, -626.7, 296.1, -624.5, 282.6, -618.3]],
    /* w106596134 */ [0, 2.8, [465, -653.7, 459.1, -650.2, 451.2, -648, 415.6, -631.7, 381.7, -629.4, 360.1, -622.5, 345.6, -621.2, 332.4, -624.1]],
    /* w106596270 */ [0, 2.6, [325.6, -660.8, 332.4, -624.1]],
    /* w93786366 */ [0, 3.5, [205.7, -554.5, 197.8, -561.5, 191, -565.6]],
    /* w93786367 */ [0, 5, [205.7, -554.5, 214.7, -549.5, 221, -541, 229.3, -518.3]],
    /* w87133566 */ [2, 2.8, [472, -627.6, 465, -653.7]],
    /* w375000823 */ [3, 2.8, [465, -653.7, 466.7, -664.2, 469.2, -670.8, 470.8, -673.8, 479.5, -681.8]],
    /* w29548656 */ [0, 5, [665, -732.4, 662.3, -749, 660.4, -756.7]],
    /* w167179753 */ [0, 5, [660.4, -756.7, 652.6, -785.5]],
    /* w29548658 */ [2, 2.8, [660.4, -756.7, 642, -750.3, 619.5, -740.8, 615, -740.4, 609.5, -741.2, 602.3, -743.7, 595.8, -746.4]],
    /* w29547813 */ [0, 5, [782.8, -706.2, 778.3, -715.9, 772.9, -723.7, 751.4, -749.9, 746.5, -761.2, 746.9, -763.9]],
    /* w385782891 */ [1, 3.2, [679.2, -658.9, 680.7, -655.5]],
    /* w29548659 */ [4, 1.6, [521.7, -699.1, 491.2, -684.6, 479.5, -681.8]],
    /* w1489432979 */ [1, 1.4, [721.5, -703.1, 721.8, -697.1, 722.1, -691, 723.5, -679.1, 724.8, -675.3, 728.1, -672.6, 737.4, -668.9, 737.6, -663.6]],
    /* w106596096 */ [1, 1.4, [737.6, -663.6, 737.1, -660.9, 732.4, -652.4, 718.3, -647.9, 693.6, -651.6, 679.2, -658.9]],
    /* w546622409 */ [1, 1.4, [807.7, -646.5, 792.9, -649.3, 778.6, -653.1, 768.6, -656.6, 758.1, -660.6, 752.3, -661.6, 737.6, -663.6]],
    /* w30324295 */ [1, 1.4, [801.6, -769.7, 795.6, -759.5, 782.1, -724.2, 775.9, -730, 774.3, -728.7]],
    /* w1307339177 */ [2, 1.6, [583.9, -208.3, 581.6, -199.9, 609.9, -199.7, 627.5, -194.1, 636.2, -193.4, 636, -173.3, 630.9, -164.8, 625.4, -156.7]],
    /* w1503619653 */ [3, 1, [284, -624.8, 282.6, -618.3]],
    /* w76845697 */ [5, 1.2, [575.2, -392.5, 571.6, -380.4, 560, -369.9, 549.1, -374.2, 542.5, -378.3]],
    /* w91323160 */ [6, 1.4, [128.7, -514.3, 126.3, -511.2, 104, -484.1, 96.6, -479.4, 83.4, -471.4, 65.8, -452.6, 60.7, -447.3]],
    /* w76845696 */ [0, 3.2, [551, -347.7, 547.5, -367.5, 542.5, -378.3, 516, -402.8, 490.9, -418.6, 478.1, -422.7, 467, -418.4]],
    /* w204275268 */ [0, 4.5, [666.6, -705.9, 650.7, -705.3, 645.9, -705.5, 639.8, -705.7]],
    /* w1503600210 */ [0, 1.6, [814.4, -711.5, 804.5, -712.4, 796.1, -714.6, 788.3, -717.2, 779.6, -723.4, 776.3, -726.1, 774.3, -728.7, 752.4, -757.5, 751.9, -763.5]],
    /* w1503600210 */ [0, 1.6, [860.4, -774.1, 876.5, -763.3, 885.1, -759.6, 892.5, -758.8, 901.1, -760.9, 910.4, -767.5, 945.9, -808.5]],
    /* w1503600210 */ [0, 1.6, [959.7, -817.5, 962.5, -817.6, 994.1, -811.1, 997.5, -810.4, 1016.5, -806.6, 1020.6, -805.6, 1025.4, -803.4, 1027.3, -799.3, 1027, -795.3, 1025.7, -791.8, 1020.7, -787.8, 1016.8, -785.1]],
    /* w1503600219 */ [0, 1.6, [657.8, -747.7, 658.2, -744.2, 657.4, -741.3, 656, -738.8, 651.5, -734.4, 648.6, -731.4, 647, -729.2, 646.6, -728.7, 641.5, -718.5, 638, -710.8, 634.9, -718.1, 627.2, -714.7, 633.2, -702.8, 638, -710.8]],
    /* w1503600220 */ [0, 1.6, [647, -729.2, 641, -744.2, 656.8, -750.2, 657.8, -747.7, 658.7, -748]],
    /* w1503600221 */ [0, 1.6, [743.1, -763.6, 743.5, -756.5, 746.4, -750.6, 754.3, -741.1, 769.3, -720.9, 769.8, -720.2, 771.2, -716, 770.6, -712.8, 768.7, -710.5, 765.4, -709.1, 740.9, -706.6, 731.5, -705.9, 724.3, -706.9, 716.9, -709.1, 701.5, -718.6, 693, -723.9, 677.7, -733.6, 673.1, -737.1, 669.4, -743.5, 666.6, -750.1]],
    /* w1503620565 */ [0, 1.6, [433.8, -628.6, 464.8, -631.9, 466, -633.1, 465.7, -634.7, 465.1, -638.5]],
  ];
  const WAYC = [[0.4, 0.4, 0.41], [0.63, 0.62, 0.59], [0.5, 0.49, 0.47], [0.58, 0.57, 0.54], [0.42, 0.4, 0.38], [0.5, 0.4, 0.3], [0.58, 0.55, 0.49]];   // asphalt, concrete, setts, paved, cobbles, dirt, gravel
  // the car parks: amenity=parking areas w992040288 (street_side, by the viewpoint above the town) and w204275271 (surface, in the town), and the one for
  // three cars by the third viewpoint (n6938128712, asphalt; only a point on the map: a plain rectangle along the road). Their bays are not mapped: no lines
  const PARKS = [[476.7, -430.5, 473.3, -419, 500.3, -409.7, 529.7, -378, 547.2, -356.1, 555.3, -358.9, 547.9, -378.7, 526.6, -403.7, 496.2, -432, 484, -432.3],
    [652.7, -711.9, 655.9, -717.3, 664.8, -717, 664.8, -713.4, 675, -707.6, 675, -698.5, 651.3, -698.7, 650.7, -705.3]], PARK3 = [321.2, -507, 7.5, 5];
  // two private pools (leisure=swimming_pool, w1486366584 round, w1486366587 a rectangle): [x, z, length, width, the angle, round]; the charging
  // station by the square (amenity=charging_station, n9458801229: two places)
  const POOLS = [[379.7, -346.4, 4.6, 4.6, 0, 1], [263.2, -686, 6.3, 4, -0.077, 0]], CHARGE = [654, -753.2];

  const white = [0.93, 0.92, 0.88], basalt = [0.3, 0.29, 0.28], wood = [0.5, 0.36, 0.22], kerbC = [0.78, 0.77, 0.74];
  const SW = 0.45, KERB = 0.15, WIDE = 1.6, TOP = 0.05;   // (the road's gravel strip past the asphalt; the kerb's top; the sidewalk's width, kerb included (the map has
  // none); its top over the road: low, as the cars' wheels may run onto it (graphics only))

  // the road's frame: the nearest sample, the offset across (+: right), the distance along
  const near = (x, z) => { const n = vrNear(x, z); if (n.i < 0) return null; const i = n.i, u = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i];
    return { i, lat: n.lat, sd: n.lat >= 0 ? 1 : -1, s: i * T.ds + u }; };
  const bar = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  const wAt = (i) => (T.wAt ? T.wAt(i) : T.w);
  // a point at the distance s along the road, o across it, y over the road's height
  const at = (s, o, y) => { const f0 = s / T.ds, i = Math.max(0, Math.min(T.N - 2, Math.floor(f0))), f = f0 - i, j = i + 1, L = (a) => a[i] + (a[j] - a[i]) * f;
    return [L(T.px) + L(T.nx) * o, L(T.hy) + y, L(T.pz) + L(T.nz) * o]; };
  const inPoly = (Q, x, z) => { let c = false; for (let a = 0, b = Q.length - 2; a < Q.length; b = a, a += 2) {
    const za = Q[a + 1], zb = Q[b + 1]; if ((za > z) !== (zb > z) && x < (Q[b] - Q[a]) * (z - za) / (zb - za) + Q[a]) c = !c; } return c; };
  // the sidewalks' samples: M[side][i] 1 asphalt, 2 concrete (LK.walks: also for the road's worn edge, which stops at a sidewalk's kerb)
  const walks = LK.walks = () => { const M = [new Uint8Array(T.N), new Uint8Array(T.N)];
    SIDE.forEach((Q, q) => { for (let k = 0; k + 3 < Q.length; k += 2) { const a = near(Q[k], Q[k + 1]), b = near(Q[k + 2], Q[k + 3]); if (!a || !b || a.sd !== b.sd) continue;
      const m = M[a.sd > 0 ? 1 : 0]; for (let i = Math.min(a.i, b.i); i <= Math.max(a.i, b.i); i++) m[i] = q === CONCRETE ? 2 : 1; } });
    for (const sd of [-1, 1]) { const m = M[sd > 0 ? 1 : 0]; for (let i = 0; i < T.N; i++) if (m[i] && Math.min(wAt(i) + WIDE, bar(i, sd) - 0.1) < wAt(i) + 0.6) m[i] = 0; }   // (no room for a sidewalk there)
    return M; };
  LK.inLot = (x, z) => PARKS.some((Q) => [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([u, v]) => inPoly(Q, x + u, z + v)));   // (on a car park or right at its edge: no tree there)
  // the cells (1 m) of a polygon: those within the road's room (from the shoulder's strip out to its barrier) only where room is true
  const cells = (Q, room, fn) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let k = 0; k < Q.length; k += 2) { x0 = Math.min(x0, Q[k]); x1 = Math.max(x1, Q[k]); z0 = Math.min(z0, Q[k + 1]); z1 = Math.max(z1, Q[k + 1]); }
    for (let x = Math.floor(x0) + 0.5; x < x1; x += 1) for (let z = Math.floor(z0) + 0.5; z < z1; z += 1) { if (!inPoly(Q, x, z)) continue;
      const n = near(x, z); if (n && Math.abs(n.lat) < wAt(n.i) + SW + 0.5) continue;   // (never on the road or its strip)
      const inRoom = !!n && Math.abs(n.lat) < bar(n.i, n.sd) + 0.45; if (inRoom && !room) continue; fn(x, z, n, inRoom); } };
  // the height of a surface at a point: past the road's room the ground; within it the verge, at the road's height
  const surfY = (x, z) => { const n = near(x, z); const g = caGround(x, z); if (n && Math.abs(n.lat) < bar(n.i, n.sd) + 0.45) return Math.max(g, T.hy[n.i] - 0.04); return g; };

  // the lamps' places: [x, z, the side, the sample]
  const lampSpots = () => { const L = []; if (!LAMPS) return L;
    for (const [a, b] of LAMPS === 2 ? [[20, T.len - T.startS - 20]] : LIT) for (let d = a; d <= b; d += LAMP_GAP) { const i = T.idx(T.startS + d), sd = bar(i, -1) <= bar(i, 1) ? -1 : 1, o = bar(i, sd) + 0.6;
      if (o > LAMP_FAR) continue; const x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o, n = near(x, z);
      if (n && Math.abs(n.lat) < bar(n.i, n.sd) + 0.3) continue;   // (in a hairpin: another leg's room)
      L.push([x, z, sd, i]); } return L; };
  // the poles' places: on the road's left, the slope above it
  const poleSpots = () => POWER.map(([x, z, steel, h]) => { const n = near(x, z); if (!n) return [x, z, steel, h]; const d = -(bar(n.i, -1) + 0.9) - n.lat; return [x + T.nx[n.i] * d, z + T.nz[n.i] * d, steel, h]; });

  // the ways' points every ~1.5 m: fn(the way's index, the point, the direction, the piece's start)
  // (last the offset across for one metre: at a corner the two pieces share it, along the angle's middle, so the edges meet without a notch)
  const alongWays = (fn) => WAYS.forEach(([, , Q], q) => { const dir = (k) => { const x = Q[k + 2] - Q[k], z = Q[k + 3] - Q[k + 1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
    const across = (k, e) => { const a = dir(k), h = e < 0 ? k - 2 : k + 2; if (!e || h < 0 || h + 3 >= Q.length) return [-a[1], a[0]]; const b = dir(h), c = 1 + a[0] * b[0] + a[1] * b[1]; return c < 0.6 ? [-a[1], a[0]] : [-(a[1] + b[1]) / c, (a[0] + b[0]) / c]; };
    for (let k = 0; k + 3 < Q.length; k += 2) { const dx = Q[k + 2] - Q[k], dz = Q[k + 3] - Q[k + 1], L = Math.hypot(dx, dz), m = Math.max(1, Math.round(L / 1.5));
    for (let j = 0; j <= m; j++) fn(q, Q[k] + dx * j / m, Q[k + 1] + dz * j / m, dx / L, dz / L, j === 0, k === 0 && j === 0, across(k, j === 0 ? -1 : j === m ? 1 : 0)); } });
  // the small car park's corners: along the road at its place
  const park3 = () => { const [x, z, L, W] = PARK3, n = near(x, z); if (!n) return null; const tx = T.tx[n.i], tz = T.tz[n.i], nx = T.nx[n.i], nz = T.nz[n.i], q = (u, v) => [x + tx * u + nx * v, z + tz * u + nz * v];
    return [...q(-L / 2, -W / 2), ...q(L / 2, -W / 2), ...q(L / 2, W / 2), ...q(-L / 2, W / 2)]; };

  /* ---- before the terrain: the shared builder's and the road's own trees, houses and verges kept off the furniture's places ---- */
  const basePre = LK.pre;
  LK.pre = function (o) {
    const r = basePre.call(this, o); if (!T) return r;
    const room = [], exclPush = (x, z, q) => { room.push([x, z, q]); return o.exclPush(x, z, q); };   // (the furniture's places, also for the houses moved back)
    for (const [x, z] of BINS) { const n = near(x, z); if (!n) continue; const p = out1(x, z, n, 0.7); exclPush(p[0], p[1], 0.9); }
    exclPush(VIEW3[0], VIEW3[1], 5);
    cells(BED, false, (x, z) => exclPush(x, z, 0.9));
    for (const [x, z] of lampSpots()) exclPush(x, z, 0.5);
    for (const [x, z] of poleSpots()) exclPush(x, z, 1.2);
    for (const Q of BEDS2) cells(Q, false, (x, z) => exclPush(x, z, 0.8));
    { const n = near(TAP[0], TAP[1]); if (n) { const p = out1(TAP[0], TAP[1], n, 0.7); exclPush(p[0], p[1], 0.9); } }
    const pts = [];   // (the ways and the car parks: also none of the shared builder's crags' blocks reaches onto them)
    alongWays((q, x, z) => { exclPush(x, z, WAYS[q][1] / 2 + 0.4); pts.push([x, z]); });
    { const p3 = park3(); for (const Q of p3 ? [...PARKS, p3] : PARKS) cells(Q, true, (x, z) => { exclPush(x, z, 0.8); pts.push([x, z]); }); }
    LK.noCrag = (x, z, q) => pts.some(p => Math.abs(p[0] - x) < q + 1 && Math.hypot(p[0] - x, p[1] - z) < q + 1);
    for (const [x, z, L] of POOLS) exclPush(x, z, L / 2 + 1.5);
    exclPush(CHARGE[0], CHARGE[1], 1);
    if (SQUARE_B) { for (const Q of [SQUARE, COBBLE]) cells(Q, true, (x, z) => exclPush(x, z, 0.8)); for (let k = 0; k < STEPS.length; k += 2) exclPush(STEPS[k], STEPS[k + 1], 1.5); }
    if (LK.housesBack) LK.housesBack(o.P, o.exclPush, room);   // (last: after all that must stay clear of them)
    return r;
  };
  // a point out past the road's barrier when it lies within the road's room (o: metres beyond it), as the road's own file places its landmarks
  function out1(x, z, n, o) { const lim = bar(n.i, n.sd) + o; if (Math.abs(n.lat) >= lim) return [x, z];
    const d = n.sd * lim - n.lat; return [x + T.nx[n.i] * d, z + T.nz[n.i] * d]; }

  /* ---- the furniture: laid after the road's own landmarks (out.portomoniz.roadside: what was built, the tests) ---- */
  const base = LK.extra;
  LK.extra = function (o) { const r = base.call(this, o); const mine = lay(o); if (o.out.portomoniz) o.out.portomoniz.roadside = mine; else o.out.portomonizRoadside = mine; return r; };

  function lay({ scen, vergeAt, root }) {
    const st = { zebras: 0, sidewalk: 0, bins: 0, bed: 0, views: 0, square: 0, cobbles: 0, steps: 0, lamps: 0, poles: 0, wires: 0, beds: 0, wall: 0, taps: 0, ways: 0, park: 0, pools: 0, charge: 0 }, R = rng(5310 + 977);
    const quad = (A, B, C, D, col) => scen.get((A[0] + C[0]) / 2, (A[2] + C[2]) / 2).quadUp(A, B, C, D, [col, col, col, col]);
    const wall = (A, B, C, D, col, ins) => scen.get((A[0] + C[0]) / 2, (A[2] + C[2]) / 2).quadO(A, B, C, D, col, ins);

    // the zebras: white bars along the road, 0.5 m wide, 0.5 m apart, 3 m long, the middle one on the centre line (as the game's other crossings)
    for (const [x, z] of ZEBRA) { const n = near(x, z); if (!n) continue; const w = wAt(n.i), s0 = n.s - 1.5, s1 = n.s + 1.5;
      for (let u = -Math.floor(w - 0.6); u <= w - 0.6; u += 1) quad(at(s0, u - 0.25, 0.045), at(s0, u + 0.25, 0.045), at(s1, u + 0.25, 0.045), at(s1, u - 0.25, 0.045), [0.95, 0.95, 0.92]);
      st.zebras++; }

    // the sidewalks: the samples each way's stretches cover, on their side; a kerb at the asphalt's edge (over the road's gravel strip: a town's
    // street has none), then the walk, its surface a little patchy
    const M = walks();
    const asph = [0.45, 0.45, 0.46], conc = [0.68, 0.67, 0.64];
    for (const sd of [-1, 1]) { const m = M[sd > 0 ? 1 : 0];
      for (let i = 0; i < T.N - 1; i++) { if (!m[i] || !m[i + 1]) continue; const w0 = wAt(i), w1 = wAt(i + 1);
        const e0 = Math.min(w0 + WIDE, bar(i, sd) - 0.1), e1 = Math.min(w1 + WIDE, bar(i + 1, sd) - 0.1); if (e0 < w0 + 0.6 || e1 < w1 + 0.6) continue;
        const s0 = i * T.ds, s1 = s0 + T.ds, P = (s, o, y) => at(s, sd * o, y), q = 0.95 + 0.08 * rpHash(i >> 1, 61 + sd), c0 = m[i] === 2 ? conc : asph;
        const col = [c0[0] * q, c0[1] * q, c0[2] * q], ins = at(s0, sd * (w0 + 0.5), -1);
        quad(P(s0, w0, TOP), P(s0, w0 + KERB, TOP), P(s1, w1 + KERB, TOP), P(s1, w1, TOP), kerbC);   // (the kerb's top)
        wall(P(s0, w0, -0.04), P(s1, w1, -0.04), P(s1, w1, TOP), P(s0, w0, TOP), kerbC, ins);   // (its face to the road)
        quad(P(s0, w0 + KERB, TOP), P(s0, e0, TOP), P(s1, e1, TOP), P(s1, w1 + KERB, TOP), col);   // (the walk)
        wall(P(s0, e0, -0.35), P(s1, e1, -0.35), P(s1, e1, TOP), P(s0, e0, TOP), col, ins);   // (its outer edge, down into the verge)
        st.sidewalk += T.ds; } }
    st.sidewalk = Math.round(st.sidewalk);

    // the waste baskets: a basket on a post (grey); the covered one a green bin under a lid
    for (const [x0, z0, kind] of BINS) { const n = near(x0, z0); if (!n) continue; const [x, z] = out1(x0, z0, n, 0.7), g = scen.get(x, z), y = surfY(x, z);
      if (kind) { cyl(g, x, y, z, 0.3, 0.85, 10, [0.22, 0.45, 0.26], [0.22, 0.45, 0.26]); cyl(g, x, y + 0.85, z, 0.32, 0.12, 10, [0.2, 0.41, 0.24], [0.2, 0.41, 0.24], 0.2); }
      else { cyl(g, x, y - 0.1, z, 0.04, 1.0, 5, [0.45, 0.46, 0.46], null); cyl(g, x, y + 0.4, z, 0.2, 0.48, 8, [0.55, 0.56, 0.56], [0.2, 0.2, 0.2], 0.22); }
      st.bins++; }

    // the roundabout's bed past the road's room: a low basalt kerb round dark soil, low green plants and their flowers (generic: the map does not say
    // which; blue and white as the road's own agapanthus)
    cells(BED, false, (x, z) => { const g = scen.get(x, z), y = caGround(x, z);
      box(g, x, y - 0.25, z, 1.0, 0.45, 1.0, 0, basalt, [0.3, 0.23, 0.17]);
      const r = R(); ico(g, x + (R() - 0.5) * 0.5, y + 0.3, z + (R() - 0.5) * 0.5, 0.35 + r * 0.15, 0.7, [0.24, 0.42, 0.2], R, 0.08);
      for (let k = 0; k < 2; k++) ico(g, x + (R() - 0.5) * 0.7, y + 0.62 + R() * 0.12, z + (R() - 0.5) * 0.7, 0.15, 0.8, R() > 0.6 ? [0.92, 0.92, 0.95] : [0.42, 0.45, 0.8], R, 0.05);
      st.bed++; });

    // the third viewpoint: a small paved terrace levelled on the slope, its parapet on the side of the view, a bench facing out
    { const [x, z, dir] = VIEW3, a = dir * Math.PI / 180, vx = Math.sin(a), vz = -Math.cos(a), hd = Math.atan2(vz, vx) + Math.PI / 2, g = scen.get(x, z);
      const tx = Math.cos(hd), tz = Math.sin(hd); let lo = 1e9, hi = -1e9;
      for (const [u, v] of [[-2.6, -1.8], [2.6, -1.8], [2.6, 1.8], [-2.6, 1.8], [0, 0]]) { const y = caGround(x + tx * u + vx * v, z + tz * u + vz * v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const yy = hi + 0.1;
      box(g, x, lo - 0.4, z, 5.2, yy - lo + 0.4, 3.6, hd, [0.86, 0.85, 0.8], [0.6, 0.58, 0.54]);   // (the terrace: whitewashed sides, the paving on top)
      box(g, x + vx * 1.7, yy, z + vz * 1.7, 5.2, 0.85, 0.3, hd, white, white);   // (the parapet)
      box(g, x + vx * 1.7, yy + 0.85, z + vz * 1.7, 5.4, 0.08, 0.42, hd, basalt);   // (its coping)
      box(g, x - vx * 0.4, yy, z - vz * 0.4, 1.7, 0.45, 0.45, hd, wood);   // (the bench, its back to the road)
      box(g, x - vx * 0.62, yy + 0.45, z - vz * 0.62, 1.7, 0.45, 0.07, hd, wood);
      st.views++; }

    // (from here on their own random numbers: what stood before stays as it was)
    const R2 = rng(5310 + 1221), galv = [0.6, 0.62, 0.63], pine = [0.42, 0.34, 0.26];
    // the street lamps: a galvanised mast, a short arm towards the road, a flat head. None where the ground at its place lies more than LAMP_DROP
    // under the road (below a retaining wall, in a hairpin's hollow): no mast grows up from down there (its place stays kept off, the scenery as it was)
    for (const [x, z, sd, i] of lampSpots()) { const g = scen.get(x, z), y = surfY(x, z); if (T.hy[i] - y > LAMP_DROP) continue; const y1 = Math.max(y, T.hy[i]) + 7.6, ix = -T.nx[i] * sd, iz = -T.nz[i] * sd, rot = Math.atan2(iz, ix);
      cyl(g, x, y - 0.3, z, 0.1, y1 - y + 0.3, 5, galv, null, 0.055);
      ouRod(g, [x, y1 - 0.1, z], [x + ix * 1.6, y1 + 0.25, z + iz * 1.6], 0.04, galv, 4);
      box(g, x + ix * 1.85, y1 + 0.2, z + iz * 1.85, 0.7, 0.12, 0.26, rot, galv, [0.5, 0.52, 0.53]);
      st.lamps++; }
    // the power line: the wooden and the steel pole, a cross-arm square to the wires, the three wires hanging between them
    { const P = poleSpots(), dx = P[1][0] - P[0][0], dz = P[1][1] - P[0][1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, rot = Math.atan2(uz, ux) + Math.PI / 2, H = [];
      for (const [x, z, steel, h] of P) { const g = scen.get(x, z), y = caGround(x, z), c = steel ? galv : pine;
        cyl(g, x, y - 0.6, z, 0.17, h + 0.6, 6, c, c, 0.11); box(g, x, y + h - 0.5, z, 1.9, 0.12, 0.12, rot, c);
        for (const o of [-0.85, 0, 0.85]) cyl(g, x - uz * o, y + h - (o ? 0.38 : 0), z + ux * o, 0.06, 0.22, 5, [0.62, 0.55, 0.48], null);
        H.push(y + h); st.poles++; }
      const SEG = 14, SAG = L * 0.012;
      for (const o of [-0.85, 0, 0.85]) { const p = (f) => [P[0][0] + dx * f - uz * o, H[0] + (H[1] - H[0]) * f - SAG * 4 * f * (1 - f) + (o ? -0.16 : 0.22), P[0][1] + dz * f + ux * o];
        for (let k = 0; k < SEG; k++) { const a = p(k / SEG), b = p((k + 1) / SEG); ouRod(scen.get((a[0] + b[0]) / 2, (a[2] + b[2]) / 2), a, b, 0.022, [0.2, 0.2, 0.21], 3); }
        st.wires++; } }
    // the two beds by the finish: as the roundabout's, sparser
    for (const Q of BEDS2) { cells(Q, false, (x, z) => { const g = scen.get(x, z), y = caGround(x, z); box(g, x, y - 0.3, z, 1.0, 0.46, 1.0, 0, basalt, [0.3, 0.23, 0.17], true);
        if (R2() < 0.6) ico(g, x + (R2() - 0.5) * 0.4, y + 0.3, z + (R2() - 0.5) * 0.4, 0.32 + R2() * 0.16, 0.7, [0.24, 0.42 + R2() * 0.06, 0.2], R2, 0.08); }); st.beds++; }
    // the wall: basalt stone, 1.1 m, in 2.5 m lengths down the ground
    for (let k = 0; k + 3 < WALL.length; k += 2) { const x0 = WALL[k], z0 = WALL[k + 1], dx = WALL[k + 2] - x0, dz = WALL[k + 3] - z0, L = Math.hypot(dx, dz), m = Math.ceil(L / 2.5), l = L / m, rot = Math.atan2(dz, dx);
      for (let j = 0; j < m; j++) { const f = (j + 0.5) / m, x = x0 + dx * f, z = z0 + dz * f, y = caGround(x, z), q = 0.95 + R2() * 0.25; box(scen.get(x, z), x, y - 0.8, z, l + 0.02, 1.9, 0.35, rot, [basalt[0] * q, basalt[1] * q, basalt[2] * q], [0.5, 0.49, 0.47], true); st.wall += l; } }
    st.wall = Math.round(st.wall);
    // the drinking-water tap: a small stone post with its basin
    { const n = near(TAP[0], TAP[1]); if (n) { const [x, z] = out1(TAP[0], TAP[1], n, 0.7), g = scen.get(x, z), y = surfY(x, z), rot = Math.atan2(T.nz[n.i], T.nx[n.i]), ix = -T.nx[n.i] * n.sd, iz = -T.nz[n.i] * n.sd;
      box(g, x, y - 0.2, z, 0.35, 1.25, 0.45, rot, white, basalt); box(g, x + ix * 0.38, y - 0.2, z + iz * 0.38, 0.42, 0.55, 0.45, rot, basalt, [0.45, 0.55, 0.58]);
      cyl(g, x + ix * 0.24, y + 0.78, z + iz * 0.24, 0.03, 0.1, 5, galv, galv); st.taps++; } }

    // the ways: strips on the ground, in 1.5 m pieces, each corner at its own height, a little over it
    const R3 = rng(5310 + 1451), LW = 0.1; let pv = null;
    // the height of what is drawn at a point: within the road's room the verge (its ditch at the barrier too), past it the ground
    const topY = (x, z) => { const n = near(x, z), g = caGround(x, z); if (!n || !vergeAt) return g; const d = Math.abs(n.lat); if (d >= bar(n.i, n.sd) + 1.85) return g;
      const f0 = Math.max(0, Math.min(T.N - 1.001, n.s / T.ds)), i = Math.floor(f0), f = f0 - i, h = (j) => T.hy[j] + Math.max(-0.6, vergeAt(j, n.sd, d)); return Math.max(g, h(i) * (1 - f) + h(i + 1) * f); };
    // a polygon cut to the side of a line where f is not negative; the highest drawn ground round a point (the verge's ditch is filled, nothing shows
    // through); how far a point lies past the road's strip or sidewalk
    const cut = (P, f) => { const o = []; for (let a = 0; a < P.length; a++) { const A = P[a], B = P[(a + 1) % P.length], u = f(A), v = f(B); if (u >= 0) o.push(A); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); o.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } } return o; };
    const hs = new Map(), lotY = (x, z) => { const key = x.toFixed(2) + ',' + z.toFixed(2); let h = hs.get(key); if (h == null) { h = -1e9; for (const [u, v] of [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [1.1, 1.1], [-1.1, 1.1], [1.1, -1.1], [-1.1, -1.1]]) h = Math.max(h, topY(x + u, z + v)); hs.set(key, h += 0.06); } return h; };
    const past = ([x, z]) => { const n = near(x, z); return n ? Math.abs(n.lat) - wAt(n.i) - (M[n.sd > 0 ? 1 : 0][n.i] ? WIDE : SW) - 0.02 : 1; };
    const wayY = (x, z) => { const n = near(x, z); return n && Math.abs(n.lat) < bar(n.i, n.sd) + 2.5 ? lotY(x, z) : topY(x, z) + LW; };   // (by the road the ditch is filled under the way, as under the car parks)
    // a way ends at a car park: its pieces on the asphalt are not drawn (both lay at nearly the same height and showed through each other), a piece
    // over the outline dips under it
    const onLot = (x, z) => PARKS.some((Q) => inPoly(Q, x, z)), wayTop = (x, z) => (onLot(x, z) ? lotY(x, z) - 0.12 : wayY(x, z));
    // each way in runs without a gap, cut at the road's edge; a run under 4 m left over by the wider road or a wall is not drawn
    { let run = [], len = 0, last = -1; const flush = () => { if (len >= 4) { for (const [V, col] of run) for (let a = 1; a + 1 < V.length; a += 2) quad(V[0], V[a], V[a + 1], V[Math.min(a + 2, V.length - 1)], col); st.ways += len; } run = []; len = 0; };
      alongWays((q, x, z, dx, dz, corner, first, no) => { const [kind, w] = WAYS[q], c = WAYC[kind], m = Math.max(1, Math.round(w / 1.6)), row = [];
        if (q !== last) { flush(); last = q; pv = null; }
        for (let a = 0; a <= m; a++) { const o = (a / m - 0.5) * w; row.push([x + no[0] * o, z + no[1] * o]); }
        if (!first && pv) { const k = 0.95 + R3() * 0.1, col = [c[0] * k, c[1] * k, c[2] * k], d = Math.hypot(x - pv.x, z - pv.z); let any = d < 0.05, lot = false;
          for (let a = 0; a < m && d + w > 0.05; a++) { let P = [pv[a], pv[a + 1], row[a + 1], row[a]].filter((v, i, L) => { const u = L[(i + 1) % L.length]; return Math.hypot(v[0] - u[0], v[1] - u[1]) > 0.02; });
            if (P.length < 3) continue; P = cut(P, past); if (P.length < 3) continue; if (P.every(([u, v]) => onLot(u, v))) { lot = true; continue; }
            const V = P.map(([u, v]) => [u, wayTop(u, v), v]), ys = V.map((p) => p[1]); if (Math.max(...ys) - Math.min(...ys) > 1.4) continue;   // (over a wall's edge: no strip)
            run.push([V, col]); any = true; }
          if (any) len += d; else if (!lot) flush(); }
        pv = row; pv.x = x; pv.z = z; });
      flush(); }
    st.ways = Math.round(st.ways);
    // the car parks: asphalt in 1 m cells cut at the lot's outline and at the road's strip or sidewalk, so both edges run clean; where
    // the outline stands over the ground (the slope falls away under it) a low stone face closes it down into the ground
    // (a mesh of their own, one draw call: on the scenery's plain material the ground's relief drew big soft blots; here the grit's fine grain, a tile 2.4 m, no relief)
    { const pg = new GB(true), pu = ([u, , v]) => [u / 2.4, v / 2.4], p3 = park3(); for (const Q of p3 ? [...PARKS, p3] : PARKS) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const q = [], rim = new Map(), key = (p) => p[0].toFixed(2) + ',' + p[2].toFixed(2);
        for (let k = 0; k < Q.length; k += 2) { q.push([Q[k], Q[k + 1]]); x0 = Math.min(x0, Q[k]); x1 = Math.max(x1, Q[k]); z0 = Math.min(z0, Q[k + 1]); z1 = Math.max(z1, Q[k + 1]); }
        for (let x = Math.floor(x0); x < x1; x++) for (let z = Math.floor(z0); z < z1; z++) {
          let c = cut(cut(cut(cut(q, (p) => p[0] - x), (p) => x + 1 - p[0]), (p) => p[1] - z), (p) => z + 1 - p[1]); if (c.length < 3) continue;
          c = cut(c, past); if (c.length < 3) continue;
          let ar = 0; for (let a = 0; a < c.length; a++) { const b = c[(a + 1) % c.length]; ar += c[a][0] * b[1] - b[0] * c[a][1]; } if (Math.abs(ar) < 0.02) continue; if (ar < 0) c.reverse();
          const V = c.map(([u, v]) => [u, lotY(u, v), v]), ys = V.map((p) => p[1]); if (Math.max(...ys) - Math.min(...ys) > 0.9) continue;
          const k = 0.41 + 0.008 * rpHash(Math.floor(x / 3), Math.floor(z / 3) + 7), col = [k, k, k + 0.01]; for (let a = 1; a + 1 < V.length; a += 2) { const L = [V[0], V[a], V[a + 1], V[Math.min(a + 2, V.length - 1)]]; pg.quadUp(...L, [col, col, col, col], L.map(pu)); } st.park++;
          V.forEach((A, a) => { const B = V[(a + 1) % V.length], ka = key(A), kb = key(B), e = ka < kb ? ka + '|' + kb : kb + '|' + ka; if (ka !== kb) rim.set(e, rim.has(e) ? null : [A, B, V]); }); }
        for (const e of rim.values()) { if (!e) continue; const [A, B, V] = e, ga = topY(A[0], A[2]), gb = topY(B[0], B[2]); if (Math.max(A[1] - ga, B[1] - gb) < 0.12) continue;   // (an edge of one cell only: the outline)
          let cx = 0, cz = 0; for (const p of V) { cx += p[0] / V.length; cz += p[2] / V.length; }
          // (its foot well under the ground: the terrain's coarser mesh lay up to 0.24 m under a foot 0.6 m down; a paler stone, in the shade it read as black; along the sidewalk its asphalt, there the pale stone was a ragged line)
          wall([A[0], Math.min(ga, caGround(A[0], A[2])) - 2.2, A[2]], [B[0], Math.min(gb, caGround(B[0], B[2])) - 2.2, B[2]], B, A, past([(A[0] + B[0]) / 2, (A[2] + B[2]) / 2]) < 0.1 ? asph : [0.72, 0.7, 0.66], [cx, A[1] - 1, cz]); } }
      if (!pg.empty) { const m = new THREE.Mesh(pg.geometry(), new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true })); m.name = 'pmPark'; m.material.userData.vzm = true;
        // (the grit is earth and moss: on the asphalt only its grain, grey, the blots halved)
        m.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'vec3 pmGw = vec3( 0.3, 0.59, 0.11 ); float pmGa = dot( texture2D( map, vUv ).rgb, pmGw ), pmGb = dot( texture2D( map, vUv, 5.0 ).rgb, pmGw ), pmGc = dot( texture2D( map, vUv, 12.0 ).rgb, pmGw );\ndiffuseColor.rgb *= pmGc * clamp( 1.0 + 0.8 * ( pmGa - pmGb ) / pmGb + 0.35 * ( pmGb - pmGc ) / pmGc, 0.55, 1.4 );'); };
        m.material.customProgramCacheKey = () => 'pmPark-0';
        m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); } }
    // the pools: a pale rim levelled on the ground, the water a little under it
    for (const [x, z, L, W, a, round] of POOLS) { const g = scen.get(x, z); let lo = 1e9, hi = -1e9; for (const [u, v] of [[-L, -W], [L, -W], [L, W], [-L, W], [0, 0]]) { const y = caGround(x + u / 2, z + v / 2); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const rim = [0.86, 0.85, 0.81], wat = [0.3, 0.66, 0.74];
      if (round) { cyl(g, x, lo - 0.4, z, L / 2 + 0.6, hi - lo + 0.55, 14, rim, rim); cyl(g, x, hi + 0.1, z, L / 2, 0.08, 14, wat, wat); }
      else { box(g, x, lo - 0.4, z, L + 1.4, hi - lo + 0.55, W + 1.4, a, rim, rim); box(g, x, hi + 0.1, z, L, 0.08, W, a, wat, wat); }
      st.pools++; }
    // the charging station: a plain post with its two sockets' panel (no maker's look)
    { const [x, z] = CHARGE, g = scen.get(x, z), y = surfY(x, z); box(g, x, y - 0.2, z, 0.7, 0.35, 0.5, 0.3, [0.6, 0.6, 0.58]); box(g, x, y + 0.15, z, 0.45, 1.5, 0.3, 0.3, [0.86, 0.87, 0.86], [0.4, 0.42, 0.42]); box(g, x, y + 0.95, z, 0.3, 0.4, 0.34, 0.3, [0.2, 0.24, 0.26]); st.charge++; }

    if (SQUARE_B) {
      // the square's paving (light grey stone setts) and the cobbled place (the dark basalt's rounded stones): 1 m cells on the ground, each
      // corner at its own height, a little over the ground (the terrain's coarser mesh would show through on its bulges); within the road's room
      // flush on the verge
      const LIFT = 0.14, pave = (Q, col, vr, room, key) => cells(Q, room, (x, z) => { const k = 1 + (R() - 0.5) * vr, c = [col[0] * k, col[1] * k, col[2] * k];
        const A = [x - 0.5, surfY(x - 0.5, z - 0.5) + LIFT, z - 0.5], B = [x + 0.5, surfY(x + 0.5, z - 0.5) + LIFT, z - 0.5], C = [x + 0.5, surfY(x + 0.5, z + 0.5) + LIFT, z + 0.5], D = [x - 0.5, surfY(x - 0.5, z + 0.5) + LIFT, z + 0.5];
        quad(A, B, C, D, c); st[key]++; });
      pave(SQUARE, [0.66, 0.63, 0.58], 0.05, true, 'square');
      pave(COBBLE, [0.42, 0.4, 0.38], 0.08, false, 'cobbles');
      // the steps: 1 m wide, a step every 0.9 m of the way, each a slab on the ground's slope
      for (let k = 0; k + 3 < STEPS.length; k += 2) { const x0 = STEPS[k], z0 = STEPS[k + 1], dx = STEPS[k + 2] - x0, dz = STEPS[k + 3] - z0, L = Math.hypot(dx, dz), rot = Math.atan2(dz, dx);
        for (let d = 0.45; d < L; d += 0.9) { const x = x0 + dx * d / L, z = z0 + dz * d / L, y = caGround(x, z); box(scen.get(x, z), x, y - 0.3, z, 0.9, 0.42, 1.0, rot, [0.56, 0.55, 0.52], [0.62, 0.61, 0.58]); st.steps++; } }
    }
    return st;
  }
})();
