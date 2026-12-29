/* =========================================================================
   WORLD — Medeu, Kazahstan: the roadside (docs/proge/medeu.md, »Obcestje«), on top of the pass's own world (js/world-prelaz.js and
   js/world-medeu.js, PL_LOOK.medeu; its hooks LK.pre and LK.extra wrapped, the base hook's own work done first): the side streets, the
   service roads and drives, the footways, the paths and tracks, the steps and the boardwalks and footbridges of the gorge, from the road out
   to ~60 m (asphalt, paving, gravel, dirt, wood or metal as the map has them; over the verge's ditch a little fill on a culvert); the
   sidewalks beside the road (drawn along the game's own asphalt edge, where the map's lines fall within the road's room); the benches, the
   litter bins, the guideposts and the information boards (blank), the lift gates across two drives and a bicycle stand. Places, kinds,
   widths and surfaces from OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0, read through Overture Maps' OpenStreetMap source, release
   2026-10-21.0; README.md »Zasluge«; the ways' ids in their rows); all generic: no names, letters or signs. Graphics only, into the
   scenery's chunks (no draw call of its own), nothing knockable; no def.zebras, no def.sideRoads (the traffic's and the walkers' AI keep to
   the road as it was); the driving, physics and def.hills untouched. The trees, plants and rocks are kept off the new surfaces only past
   the corner signs', the pennants' and the finish's line (bar + 1.6 m: what stands within it, its colliders too, stays as it was)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api, LK = API.PL_LOOK.medeu;
  if (!LK) return;
  const { box, cyl, caGround, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); SATC = null; PATHS = []; SPOT = null; BLD = []; BLDS = []; PF = null; PADS = []; HIS = []; });   // (free the last build's grids at the next build, whichever world it is: O-1-31, 5)

  // the ways from the road: [OSM way, kind (0 street, 1 service road or drive, 2 footway, 3 path or track, 4 steps, 5 boardwalk or footbridge),
  // surface (0 asphalt, 1 paving or concrete, 3 gravel, 4 dirt, 5 wood, 6 metal), width (dm), x, z, ...], out to ~60 m from the road (the rest
  // left out; a way that crosses the road's room split there, so one id may stand in more than one row; s: about where along the road). Kind
  // (highway=*; bridge=yes or boardwalk on a footway or path: a boardwalk or footbridge), surface and width as the map has them; where it has
  // no width or surface, by the kind
  const WAYS = [
    [192592873, 0, 0, 50, 43.6, 20.5, 53.8, 16.6, 110.6, -1.3],   // s 47
    [1241972814, 0, 0, 60, 79.7, 53.4, 90.1, 64.9, 102, 80.9, 132.2, 127.6],   // s 94
    [1241972814, 0, 0, 60, 247.5, 924.9, 267.2, 914.5, 325.1, 896.5],   // s 2045
    [1241972808, 0, 0, 50, 410.3, 1958.1, 439.8, 1984.2, 463.5, 1997.5, 494.5, 2010.9, 540.5, 2024.8],   // s 4095
    [536650842, 1, 0, 35, -196, -80.6, -181, -109.2, -181.5, -115.1, -182.5, -117.7],   // s -160
    [1317807535, 1, 0, 35, -137.1, -80, -134.4, -75.2, -135.8, -70.8, -148.4, -62.6, -146.8, -56.9, -130.3, -52.8, -117.1, -60.9],   // s -160
    [1466381109, 1, 0, 35, -186.6, -65.1, -178.4, -47.8, -180, -38.9],   // s -160
    [771898161, 1, 0, 35, -117.1, -60.9, -109.2, -46.3, -95.1, -22.8, -82.5, -7.6, -48.9, 2.8, -26.9, 14.4, -8.5, 19.5],   // s -133
    [1504085549, 1, 0, 35, -0.1, -0, 2.8, -7.6],   // s -1
    [1207908169, 1, 0, 50, 55.2, 51.3, 61.9, 67.8, 63.4, 77.1, 61.5, 86.8, 46, 101.1, 28.8, 101.9, 22, 110.2, 17.5, 117.1, 11.5, 123.7, 8.6, 125.3, 6, 124.9, -0.6, 121.7, -38.2, 98.7, -41, 94.3, -40.3, 91.5],   // s 77
    [171513660, 1, 0, 35, 72.8, 45.8, 65.9, 49.2, 61.4, 51.1, 55.2, 51.3, 48.9, 49.1, 28.6, 35.3, 3.9, 22.3, -8.5, 19.5, -35.1, 18.3, -91.5, 21.5],   // s 86
    [771898163, 1, 0, 35, 90.1, 64.9, 94, 79.8, 102.3, 105.4, 109.2, 121.1, 112.1, 123.7, 115.9, 124.2, 119.2, 123.1, 121.6, 121.2, 122.7, 118.3, 122.3, 112.6],   // s 109
    [171504569, 1, 0, 35, 71.1, 114.4, 84.2, 114.8, 90.5, 115.9, 93.7, 117.5, 98.3, 121.6, 101.7, 129.3, 101.8, 135.1, 99.3, 141.8, 93.8, 147.3],   // s 157
    [1207938438, 1, 0, 50, 46, 101.1, 20.2, 132.1],   // s 161
    [1207938439, 1, 0, 50, 28.8, 101.9, 8, 99.1],   // s 172
    [1414575687, 1, 0, 35, 68.6, 133, 69.6, 138.2, 72.6, 142.9, 77.6, 146.3, 85.2, 148, 93.8, 147.3],   // s 174
    [1207938437, 1, 0, 50, 17.5, 117.1, 2, 107.3],   // s 191
    [171504572, 1, 0, 35, 21.9, 167.6, 29.5, 169.6, 38.9, 169.5, 46.3, 168.6, 77.9, 158.7, 89, 151.3, 93.8, 147.3],   // s 231
    [472284859, 1, 0, 35, 256, 844.9, 261.5, 844.7],   // s 1978
    [255190130, 1, 0, 35, 265.7, 938.2, 282.5, 939.1, 322.3, 944.9, 341.3, 946.1, 350.2, 949.9, 360.3, 951.4, 374.2, 951.5, 387.1, 950.5, 405.2, 953.3, 421.1, 951.2, 435.8, 948.5, 467.1, 950.1, 523.9, 949.9, 546.6, 944.2],   // s 2068
    [171513662, 1, 0, 35, 241.5, 1047.4, 233.1, 1051.6, 223.4, 1054.7, 210.5, 1061.5, 200.6, 1066.1, 194.4, 1070.5, 187.8, 1080.9, 183.8, 1091.1, 181.9, 1099.1, 181.9, 1131, 180.9, 1144.6, 176.7, 1160.8, 166.1, 1184, 161.2, 1190.8, 144.8, 1203.5, 116.4, 1220.5, 105.4, 1231.1, 68.4, 1273.6, 65, 1283.4, 66.6, 1300.6, 69.2, 1306.7],   // s 2867
    [472284862, 1, 0, 35, 22.5, 1366.9, 40.6, 1371.8, 55.9, 1376.7, 59.8, 1388.3, 58.5, 1411.1],   // s 3340
    [171513662, 1, 0, 35, 138, 1465.5, 133.5, 1461.6, 124.1, 1433.8, 101, 1367.9, 98.3, 1362.6],   // s 3462
    [171513662, 1, 0, 35, 83.9, 1592.2, 121.8, 1556.6, 140.8, 1535.3],   // s 3582
    [1479615306, 2, 1, 20, -94.3, -69.8, -91.9, -72.2],   // s -120
    [1504085548, 2, 1, 20, -18.7, -18.1, -14.9, -21.8, -2.6, -19],   // s -26
    [1414575678, 2, 1, 20, 53.8, 16.6, 19.7, 0.6, -48.1, -32.3, -72.5, -51.5, -167.1, -130.9],   // s 53
    [1412121464, 2, 1, 20, 107.3, 77.8, 135.4, 116.1, 129.6, 123.7, 126.1, 130.1],   // s 122
    [1453886205, 2, 3, 15, 126.1, 130.1, 129.1, 134.5],   // s 148
    [1554685622, 2, 1, 20, 126.1, 130.1, 118.7, 146.6],   // s 148
    [1414575682, 2, 1, 20, 64.3, 108.1, 70.3, 115.4, 74.1, 119.1, 78.3, 124.3],   // s 156
    [1414575681, 2, 1, 20, 75.9, 133.5, 75.4, 130.8, 75.8, 128, 77.1, 125.5, 79.1, 123.5, 81.6, 122.3, 84.5, 121.9, 87.4, 122.5, 89.9, 124.1, 91.8, 126.3, 92.8, 129.1, 92.8, 132, 91.8, 134.8, 89.9, 137.1, 87.4, 138.7, 84.7, 139.3, 81.9, 139, 79.4, 137.9, 77.3, 136],   // s 170
    [1414575683, 2, 1, 20, 81.9, 139, 80.4, 147],   // s 171
    [1453886207, 2, 1, 20, 66.1, 181.6, 55.6, 198.5],   // s 209
    [1453886208, 2, 1, 20, 66.1, 181.6, 83.6, 193.9],   // s 209
    [1453886212, 2, 1, 20, 55, 218.1, 61.8, 212.9, 65.7, 210.6, 68.2, 209.7],   // s 225
    [1453886211, 2, 3, 15, 37.9, 219.5, 35.8, 224.8, 35.4, 226.6],   // s 235
    [1453886219, 2, 1, 20, 30, 210.1, 33, 178.8, 76.3, 168.6, 86.8, 165.2, 94.3, 160.9, 100.1, 155.8, 102.8, 152.7, 106.2, 147.2, 109.7, 142.1, 111.8, 140.5, 114.7, 139.7, 126.1, 140],   // s 235
    [1411408531, 2, 3, 15, 11.3, 163.9, 18.7, 159.3, 25.1, 148.1, 64.3, 108.1],   // s 241
    [1411408531, 2, 3, 15, -12.3, 159.6, 1.1, 163.9],   // s 268
    [472279663, 2, 3, 15, 367.9, 928.8, 373.5, 928.4],   // s 2166
    [472279664, 2, 3, 15, 373, 912.9, 376.6, 913],   // s 2167
    [635099010, 2, 3, 15, 374.1, 950.4, 373.7, 936.8],   // s 2177
    [472338452, 2, 3, 15, 375.4, 992.6, 368.8, 992.9],   // s 2187
    [1520687650, 2, 3, 15, 640.2, 1035, 444.2, 1038.9],   // s 2464
    [1423239279, 2, 3, 15, 444.4, 1045.9, 444.2, 1038.9],   // s 2663
    [472279662, 2, 3, 15, 377.5, 1046.1, 376.7, 1037.6],   // s 2730
    [1421544112, 2, 3, 15, 564.7, 2004.6, 562.6, 2005.6, 561.5, 2008.4],   // s 4209
    [1534651167, 2, 3, 15, 672.4, 2007.4, 675.6, 2029.6],   // s 4481
    [1077562955, 2, 3, 15, 687.6, 2036.6, 681, 2037.5],   // s 4515
    [1092016924, 3, 4, 12, -81.5, 135.9, -80, 117.6, -74.9, 105.2, -67.3, 99.5, -62.1, 93, -58.1, 89.8],   // s 341
    [1324053207, 3, 4, 12, -137.5, 131.7, -141.7, 125.1, -161.2, 113.1, -190.7, 107.7, -204.8, 96.5, -226.8, 89.9, -229, 84.3, -229, 82.8],   // s 396
    [1076461595, 3, 4, 12, -557.4, 223.7, -565.9, 208.2, -578.5, 207.3, -607.3, 206.3, -614.2, 202.3],   // s 836
    [1076461594, 3, 4, 12, 247.5, 924.9, 236.9, 933, 235.2, 939.2, 237, 951.2, 229.5, 963.8, 210, 971.9],   // s 2045
    [1379293470, 3, 4, 12, 636.1, 1022.3, 629, 1002.8, 620.3, 995.3, 615.6, 989.8, 604.5, 979.8, 598.1, 975.7, 593.6, 971.7, 581.9, 966.5, 569.2, 960.1, 560.9, 953.9, 550.5, 945],   // s 2450
    [1421538736, 3, 3, 30, 640.2, 1035, 653.9, 1042.7, 671.2, 1043.4, 700.2, 1040.7],   // s 2464
    [171513665, 3, 3, 30, 659.2, 1096, 656.1, 1094.8, 647.5, 1094, 607.9, 1096.6, 537.7, 1100.4, 499.4, 1101.6, 445.7, 1101.2, 426.8, 1100.2, 401.3, 1103, 341.2, 1102.6, 270.3, 1104.8, 245.4, 1107.2, 242.6, 1108.3],   // s 2474
    [1076461594, 3, 4, 12, 153.4, 1050.5, 134.4, 1039.1, 134.4, 1036.9, 136.4, 1034.6, 142, 1034.6, 148.2, 1032.6, 152.3, 1028, 164.5, 1012.9, 175.3, 996.2, 185.2, 984.4, 186, 984],   // s 2957
    [1330889197, 3, 4, 12, 75.6, 1632.2, 62.6, 1637.2, 54.7, 1646.4, 48.8, 1654.1],   // s 3605
    [1058264012, 3, 4, 12, 107.9, 1622.8, 92.1, 1634.7, 80.2, 1641.5, 76.9, 1638.6, 75.1, 1629.9, 77.7, 1622.3, 87.4, 1608.5],   // s 3624
    [1169386785, 3, 4, 12, 613.1, 1885.9, 517.7, 1842.6],   // s 4353
    [1421538743, 3, 4, 12, 686.5, 1951.8, 684.9, 1944.3, 659, 1923.4, 648.9, 1908.2, 636.7, 1902.1, 626, 1892.3, 613.1, 1885.9, 608.3, 1873.2, 601.9, 1865.9, 590.6, 1860, 584.6, 1859.1, 579.4, 1853, 570.4, 1850.8, 562.2, 1844.6, 557.5, 1845.2, 547.4, 1840.8, 542.9, 1836.4],   // s 4445
    [1563821162, 3, 4, 12, 754.9, 2098.9, 745.2, 2110.8],   // s 4611
    [1467750070, 3, 4, 12, 745.2, 2110.8, 744, 2115.1],   // s 4618
    [1000408888, 3, 4, 12, 744, 2115.1, 740.6, 2127.1, 741.4, 2133.2],   // s 4621
    [1467750071, 3, 4, 12, 744, 2115.1, 738.7, 2113.9],   // s 4621
    [1268715689, 3, 4, 12, 780, 2128.5, 777.6, 2132.5, 778.2, 2139, 798.9, 2160, 801.3, 2164.2, 811.8, 2173.7, 813.7, 2178.8, 813.3, 2185.3, 807.5, 2196.8, 804.2, 2200.6, 805, 2204.3],   // s 4648
    [1318130743, 3, 4, 12, 780, 2128.5, 756.6, 2113.2, 745.2, 2110.8],   // s 4648
    [1000408955, 3, 4, 12, 816.2, 2140.5, 794.5, 2123.6, 754.9, 2098.9],   // s 4675
    [1467750069, 3, 4, 12, 816.2, 2140.5, 797.5, 2137.5, 780, 2128.5],   // s 4675
    [1534651169, 3, 4, 12, 827.6, 2148.8, 826.2, 2152.7, 831, 2157.9, 830.2, 2162.9, 827.4, 2166.4, 825.8, 2176.4, 813.3, 2185.3],   // s 4689
    [1379300574, 3, 3, 30, 1089.4, 2345.8, 1096.4, 2336.3, 1114.1, 2331.8, 1136.1, 2330.2, 1149.3, 2330.7],   // s 5021
    [1504085547, 4, 1, 20, -2.4, -10.2, 2.2, -16.7],   // s -7
    [1504085546, 4, 1, 20, 2.8, -7.6, 6.5, -14.7],   // s -1
    [1317807549, 4, 1, 20, 64.3, 108.1, 57.9, 101.2],   // s 156
    [1453886206, 4, 1, 20, 66.1, 181.6, 83.7, 178.4, 92.7, 174.9, 101.4, 169.1, 108.7, 162, 114.2, 154.9, 118.7, 146.6],   // s 209
    [1453886209, 4, 1, 20, 55.6, 198.5, 50.3, 202, 45.8, 205.6, 42.5, 209.9, 40, 214.2, 37.9, 219.5],   // s 220
    [227760082, 5, 5, 15, 170.7, 1174.4, 196.1, 1180.4],   // s 3059
    [1409254478, 5, 5, 15, 494.5, 2010.9, 498.6, 2005.2, 507.5, 2005.9, 514.7, 2003.1, 526.4, 1995.9, 526.3, 1992.3, 538.9, 1982.1, 540.6, 1977.1, 540.7, 1973.3, 538.7, 1968, 538.8, 1963.6, 540.3, 1956.6, 540.5, 1953.1, 540, 1949.1, 538.2, 1944.8, 535.2, 1928.4, 538.1, 1926.3, 542.9, 1923.7, 546.7, 1921.2, 550.3, 1915.7, 553.3, 1913.8, 563.4, 1922.3, 570.7, 1924, 584.3, 1932.5, 586.7, 1938.7, 597, 1946.1, 599.8, 1952.2, 610.8, 1956.7, 623, 1959.3, 628.2, 1962.9, 647, 1970.6, 653.6, 1971.6, 661.8, 1976.8, 666.6, 1982.5],   // s 4179
    [1534651168, 5, 5, 15, 538.9, 1982.1, 555.4, 1992.2, 562.6, 2005.6],   // s 4209
    [1421544110, 5, 6, 15, 675.3, 1953.1, 671.3, 1952.3, 668, 1952.8, 663.8, 1957.4, 664, 1960.9, 667, 1970.8, 667.6, 1979.2, 666.6, 1982.5],   // s 4436
    [1534651166, 5, 5, 15, 666.6, 1982.5, 669.6, 2005.6, 672.4, 2007.4],   // s 4450
    [1421544111, 5, 6, 15, 725.8, 2008.6, 719.7, 1997, 709.9, 1982, 703.2, 1975.1, 693.9, 1967.7, 688.2, 1960.3, 675.3, 1953.1],   // s 4515
    [1563821161, 5, 6, 10, 753.3, 2097.9, 701, 2064.2],   // s 4610
    [1000406946, 5, 5, 20, 738.7, 2113.9, 731.5, 2112.2],   // s 4618
  ];
  // the sidewalks (footway=sidewalk, their lines within the road's room on the game's wider road): [OSM way, x, z of one end's place on the
  // road and of the other's, x, z of a point of the map's line (its side)]; drawn as a strip of paving 1.5 m wide just past the asphalt
  // the parking areas by the road (amenity=parking: [OSM way, outline x, z, ...]; the map gives no surface: old asphalt is an assumption)
  const AREAS = [
    [1317807550, 64, 108, 48, 90, 52, 78, 51, 69, 39, 56, 15, 37, 0, 30, 3, 20, 30, 34, 48, 49, 54, 49, 63, 59, 69, 80, 64, 98],   // s 16-160
    [1326226216, 139, 1061, 132, 1061, 130, 1043, 148, 1043],   // s 2960
    [1239565123, 749, 2039, 727, 2030, 729, 2024, 726, 2021, 724, 2019, 724, 2011, 726, 2010, 734, 2019],   // s 4520
  ];
  // the benches (amenity=bench: [x, z, backrest: 0 where the map has backrest=no]; their direction not on the map: facing the road, a group of
  // four or more facing its middle), the litter bins (amenity=waste_basket), the guideposts (information=guidepost) and the boards
  // (information=board), all blank, the lift gates (barrier=lift_gate, each on the drive nearest it) and the bicycle stand
  // (amenity=bicycle_parking)
  const WALKS = [[1411408531, 11.1, 170.5, 2.4, 170.5, 6.8, 164.9], [1411408531, -14.8, 165.6, -498, 190, -258.6, 140.4], [1504085550, -0.2, -0.1, 38.8, 18.1, 20.4, 6.5]];
  const BENCH = [[74.8, 128.9, 1], [82.8, 120.4, 1], [93.6, 132.2, 1], [83.3, 140.2, 1], [75.1, 133.9, 1], [89.5, 138.8, 1], [92.4, 124.6, 1], [87.4, 120.7, 1], [242.7, 922.1, 1], [241.9, 924.6, 1], [244, 925.2, 1], [368.8, 992.9, 1], [538.2, 1039.3, 1], [531, 1039.5, 1], [524.4, 1039.4, 1], [450.1, 1034.1, 1], [444.3, 1034.2, 1], [439.1, 1034.5, 1], [381.4, 1019.5, 1], [78.6, 1644.8, 0], [374.1, 1882.9, 1], [375.6, 1882.9, 1], [376.2, 1884.4, 1], [375.5, 1885.8, 1], [488.6, 2006.9, 1], [518, 1956.9, 0], [517.2, 1956.1, 0], [518.1, 1954.4, 0], [517.2, 1955.1, 0]];
  const BIN = [[-551.6, 208.2], [242.4, 923.4], [486.4, 2005.6], [517.5, 1956.6], [517.6, 1954.6]];
  const GUIDE = [[66.2, 19.4], [83.3, 12.5], [635.7, 1026.6], [690.4, 1948]];
  const BOARD = [[77, 12.8], [87.3, 10], [483.7, 2004.2], [497.8, 2010.9]];
  const LIFT = [[-135.8, -70.8], [65.9, 49.2]];
  const BIKE = [[16.1, -11.9]];

  const SURF = [[0.4, 0.395, 0.385], [0.6, 0.595, 0.58], [0.55, 0.53, 0.5], [0.57, 0.535, 0.46], [0.53, 0.47, 0.385], [0.5, 0.36, 0.22], [0.55, 0.57, 0.58]];
  const SKIRT = [0.45, 0.41, 0.35], GRIT = 0.85, WOOD = [0.5, 0.36, 0.22], WOOD_D = [0.4, 0.29, 0.18], CONC = [0.64, 0.63, 0.6], CONC_T = [0.71, 0.7, 0.67], STEEL = [0.6, 0.61, 0.6];
  const PALE = [0.86, 0.82, 0.64], RED = [0.78, 0.16, 0.13], WHITE = [0.93, 0.92, 0.9], METAL = [0.55, 0.57, 0.58], BINC = [0.55, 0.58, 0.55], POST = [0.62, 0.6, 0.56];
  const SIGN_LINE = 1.6;   // (no exclusion of trees reaches within bar + this: the corner signs at bar + 0.9 and 1.2, the pennants at 1.3, the finish's at 1.4)

  // the road's frame: the nearest sample, the offset across (+: right), the distance along
  const near = (x, z) => { const n = vrNear(x, z); if (n.i < 0) return null; const i = n.i, u = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i];
    return { i, lat: n.lat, sd: n.lat >= 0 ? 1 : -1, s: i * T.ds + u }; };
  const bar = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  const wAt = (i) => (T.wAt ? T.wAt(i) : T.w);
  // a point at the distance s along the road, o across it, y over the road's height
  const at = (s, o, y) => { const f0 = s / T.ds, i = Math.max(0, Math.min(T.N - 2, Math.floor(f0))), f = f0 - i, j = i + 1, L = (a) => a[i] + (a[j] - a[i]) * f;
    return [L(T.px) + L(T.nx) * o, L(T.hy) + y, L(T.pz) + L(T.nz) * o]; };
  // the distance from a point to a way's middle line, far at the most: the line in pieces of 12 segments, each with its box, and a piece farther
  // off than the nearest one so far is passed over (the ways are sampled every 0.3-1.2 m, and this is asked some hundred thousand times a build)
  const PC = 12, pieces = (pa) => { const P = pa.P, n = P.length, F = new Float64Array(2 * n), B = []; for (let j = 0; j < n; j++) { F[2 * j] = P[j][0]; F[2 * j + 1] = P[j][1]; }
    for (let a = 0; a + 1 < n; a += PC) { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let j = a; j <= Math.min(n - 1, a + PC); j++) { const x = F[2 * j], z = F[2 * j + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } B.push(x0, z0, x1, z1); }
    pa.F = F; pa.B = Float64Array.from(B); };
  const dWay = (pa, x, z, far = 1e9) => { if (!pa.F) pieces(pa); const F = pa.F, B = pa.B, e = F.length - 2; let m = far * far;
    for (let b = 0, a = 0; b < B.length; b += 4, a += 2 * PC) { const u = x < B[b] ? B[b] - x : x > B[b + 2] ? x - B[b + 2] : 0, v = z < B[b + 1] ? B[b + 1] - z : z > B[b + 3] ? z - B[b + 3] : 0; if (u * u + v * v >= m) continue;
      for (let j = a, k = Math.min(e, a + 2 * PC); j < k; j += 2) { const px = x - F[j], pz = z - F[j + 1], dx = F[j + 2] - F[j], dz = F[j + 3] - F[j + 1]; let t = (px * dx + pz * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t;
        const gx = px - dx * t, gz = pz - dz * t, d = gx * gx + gz * gz; if (d < m) m = d; } }
    return m < far * far ? Math.sqrt(m) : far; };
  const clearOfWays = (x, z, m) => { for (const pa of PATHS) { const e = pa.W / 2 + m; if (e > 0 && dWay(pa, x, z, e) < e) return false; } return true; };

  let PATHS = [], SPOT = null, BLD = [], BLDS = [], MOVED = [], PF = null, PADS = [];
  // on one of the builder's level plots (the stadium's, the pull-offs': P.pads)
  const inPadPt = (x, z) => { for (const p of PADS) if (Math.hypot(x - p.x, z - p.z) < p.r - 0.5) return true; return false; };
  // within one of the map's buildings (T.def.bld: [x, z, L, W, ang, ...]; the pavilions js/world-medeu.js draws are among them), grown by h metres
  const inMapBld = (x, z, h) => { for (const q of (T.def && T.def.bld) || []) if (inBld({ x: q[0], z: q[1], ang: q[4], L: q[2] + 2 * h, W: q[3] + 2 * h }, x, z)) return true; return false; };

  /* ---- the ways' middle lines: the junction's end first (a way with neither end at the road as the map has it); rounded (two passes of corner
     cutting, the ends kept), but the steps; run in under the road until their whole end lies under its top (the streets, drives, footways and
     paths that meet it); sampled at 0.3 m across the road's room, 0.6 m to 25 m out, 1.2 m past it. And the sidewalks: along the road every
     metre, 1.15 m past the asphalt's edge, on the map's side ---- */
  function paths() {
    const out = [];
    for (const wy of WAYS) {
      const [id, kind, surf, wd] = wy, W = wd / 10; let Q = [];
      for (let j = 4; j + 1 < wy.length; j += 2) Q.push([wy[j], wy[j + 1]]);
      const onRoad = (p) => { const n = near(p[0], p[1]); return !!n && Math.abs(n.lat) < 6; };
      const a0 = onRoad(Q[0]), a1 = onRoad(Q[Q.length - 1]), free = !a0 && !a1;
      if (!free && !a0) Q.reverse();
      const both = a0 && a1;
      if (kind !== 4) for (let p = 0; p < 2; p++) { const R = [Q[0]];
        for (let j = 0; j + 1 < Q.length; j++) { const a = Q[j], b = Q[j + 1]; R.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
        R.push(Q[Q.length - 1]); Q = R; }
      const ext = (first) => { const a = first ? Q[0] : Q[Q.length - 1], b = first ? Q[1] : Q[Q.length - 2], n = near(a[0], a[1]); if (!n) return;
        let dx = a[0] - b[0], dz = a[1] - b[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
        const cs = Math.abs(dx * T.nx[n.i] + dz * T.nz[n.i]), sn = Math.sqrt(Math.max(0, 1 - cs * cs));
        const e = Math.min(8, Math.max(0, (Math.abs(n.lat) + W / 2 * sn - (wAt(n.i) - 0.6)) / Math.max(0.35, cs)));
        if (e > 0.05) { const p = [a[0] + dx * e, a[1] + dz * e]; if (first) Q.unshift(p); else Q.push(p); } };
      if (kind < 4 && !free) { ext(true); if (both) ext(false); }
      const P = [Q[0].slice()]; let j = 0, x = Q[0][0], z = Q[0][1];
      for (;;) { const n = near(x, z), a = n ? Math.abs(n.lat) : 1e9; let st = n && a < bar(n.i, n.sd) + 2.4 ? 0.3 : a < 25 ? 0.6 : 1.2;
        while (j < Q.length - 1) { const bx = Q[j + 1][0], bz = Q[j + 1][1], L = Math.hypot(bx - x, bz - z);
          if (L >= st) { x += (bx - x) * st / L; z += (bz - z) * st / L; st = 0; break; } st -= L; x = bx; z = bz; j++; }
        if (j >= Q.length - 1) { const e = Q[Q.length - 1], l = P[P.length - 1]; if (Math.hypot(e[0] - l[0], e[1] - l[1]) < 0.15) P[P.length - 1] = e.slice(); else P.push(e.slice()); break; }
        P.push([x, z]); }
      out.push({ id, kind, surf, W, P, Q, both });
    }
    for (const [id, xA, zA, xB, zB, xM, zM] of WALKS) { const nA = near(xA, zA), nB = near(xB, zB), nM = near(xM, zM); if (!nA || !nB || !nM) continue;
      const s0 = Math.max(0, Math.min(nA.s, nB.s)), s1 = Math.min((T.N - 1) * T.ds, Math.max(nA.s, nB.s)), sd = nM.sd, P = [];
      for (let s = s0; s <= s1 + 1e-6; s += 1) { const i = Math.max(0, Math.min(T.N - 1, Math.round(s / T.ds))), q = at(s, sd * (wAt(i) + 1.15), 0); P.push([q[0], q[2]]); }
      if (P.length >= 2) out.push({ id, kind: 2, surf: 1, W: 1.5, P, Q: P, both: false, walk: true }); }
    return out;
  }

  // a house's footprint grown by h metres all round holds the point
  const inHouse = (x, z, h) => { for (const b of BLDS) if (inBld({ x: b.x, z: b.z, ang: b.ang, L: b.L + 2 * h, W: b.W + 2 * h }, x, z)) return true; return false; };

  // the furniture's places: each as near its mapped place as can be, out past the road's room (1.9 m past its barrier: past the verge's ditch),
  // clear of the ways and of the houses, none on the builder's level plots nor within the map's buildings (the pavilions' own room); at most MOVE
  // metres from it, else left out (st.left); a group of four benches or more (within 9 m of each other) facing its middle. The gates slid along
  // their drives out of the road's room (bar + 1.6 m), at most 12 m, else left out
  const MOVE = 8;
  function spots() {
    const S = { bench: [], bin: [], guide: [], board: [], gate: [], bike: [], left: [] }, off = (x, z) => inPadPt(x, z) || inMapBld(x, z, 0.3);
    const clear = clearOfWays;
    const ok = (x, z, m, h) => { const n = near(x, z); return !(n && Math.abs(n.lat) < bar(n.i, n.sd) + 1.9) && !inPadPt(x, z) && !inHouse(x, z, h) && clear(x, z, m); };
    // the nearest good place: on rings 0.5 m apart, each searched from the side away from the road
    const place = (kind, x0, z0, m, h) => { if (ok(x0, z0, m, h)) return { x: x0, z: z0, n: near(x0, z0), moved: 0 };
      const n0 = near(x0, z0), t0 = n0 ? Math.atan2(T.nz[n0.i] * n0.sd, T.nx[n0.i] * n0.sd) : 0;
      for (let r = 0.5; r <= MOVE + 1e-6; r += 0.5) { const nA = Math.max(8, Math.ceil(2 * Math.PI * r / 0.6));
        for (let a = 0; a < nA; a++) { const t = t0 + (a % 2 ? 1 : -1) * Math.ceil(a / 2) * 2 * Math.PI / nA, x = x0 + Math.cos(t) * r, z = z0 + Math.sin(t) * r;
          if (ok(x, z, m, h)) return { x, z, n: near(x, z), moved: r }; } }
      S.left.push(kind); return null; };
    const up = BENCH.map((_, k) => k), root = (k) => (up[k] === k ? k : (up[k] = root(up[k])));
    for (let a = 0; a < BENCH.length; a++) for (let b = a + 1; b < BENCH.length; b++) if (Math.hypot(BENCH[a][0] - BENCH[b][0], BENCH[a][1] - BENCH[b][1]) < 9) up[root(a)] = root(b);
    const G = new Map(); BENCH.forEach((_, k) => { const r = root(k); if (!G.has(r)) G.set(r, []); G.get(r).push(k); });
    for (const ks of G.values()) { const M = ks.filter((k) => !off(BENCH[k][0], BENCH[k][1]));
      const mid = M.length >= 4 ? [M.reduce((a, k) => a + BENCH[k][0], 0) / M.length, M.reduce((a, k) => a + BENCH[k][1], 0) / M.length] : null;
      for (const k of M) { const p = place('bench', BENCH[k][0], BENCH[k][1], 0.2, 0.3); if (p) S.bench.push(Object.assign(p, { back: !!BENCH[k][2], mid })); } }
    const put = (kind, pts) => { for (const [x, z] of pts) { if (off(x, z)) continue; const p = place(kind, x, z, 0.3, 0.3); if (p) S[kind].push(p); } };
    put('bin', BIN); put('guide', GUIDE); put('board', BOARD); put('bike', BIKE);
    for (const [x, z] of LIFT) { let pa = null, db = 8; for (const q of PATHS) { if (q.walk || q.kind > 1) continue; const d = dWay(q, x, z, db); if (d < db) { db = d; pa = q; } }
      if (!pa) { S.left.push('gate'); continue; }
      let jb = 0, dj = 1e9; pa.P.forEach((q, j) => { const d = Math.hypot(q[0] - x, q[1] - z); if (d < dj) { dj = d; jb = j; } });
      const outOf = (j) => { const n = near(pa.P[j][0], pa.P[j][1]); return !n || Math.abs(n.lat) - pa.W / 2 - 0.3 >= bar(n.i, n.sd) + SIGN_LINE; };
      let jg = -1; for (let e = 0; e < pa.P.length && jg < 0; e++) for (const j of [jb + e, jb - e]) if (j >= 0 && j < pa.P.length && jg < 0 && Math.hypot(pa.P[j][0] - x, pa.P[j][1] - z) <= 12 && outOf(j)) jg = j;
      if (jg < 0) { S.left.push('gate'); continue; }
      const a = pa.P[Math.max(0, jg - 2)], b = pa.P[Math.min(pa.P.length - 1, jg + 2)], Lb = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, gx = pa.P[jg][0], gz = pa.P[jg][1];
      S.gate.push({ x: gx, z: gz, tx: (b[0] - a[0]) / Lb, tz: (b[1] - a[1]) / Lb, W: pa.W, moved: Math.hypot(gx - x, gz - z) }); }
    return S;
  }
  // keeps the trees, plants and rocks off a circle, made smaller until it stays past the signs' line of every part of the road it is near
  function keep(exclPush, x, z, r) {
    for (let rr = r; rr >= 0.45; rr *= 0.8) { let ok = true;
      for (let k = 0; k < 9 && ok; k++) { const a = k * Math.PI / 4, px = k < 8 ? x + Math.cos(a) * rr : x, pz = k < 8 ? z + Math.sin(a) * rr : z, n = near(px, pz);
        if (n && Math.abs(n.lat) - (k < 8 ? 0 : rr) < bar(n.i, n.sd) + SIGN_LINE) ok = false; }
      if (ok) { exclPush(x, z, rr); return rr; } }
    return 0;
  }
  const inBld = (b, x, z) => { const c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0), dx = x - b.x, dz = z - b.z, u = dx * c + dz * s, v = -dx * s + dz * c;
    return Math.abs(u) < (b.L || 0) / 2 && Math.abs(v) < (b.W || 0) / 2; };

  // the signed distance of a point to an outline [x, z, ...] (inside it above 0)
  const dPoly = (Q, x, z) => { let m = 1e9, ins = false; const n = Q.length;
    for (let a = 0, b = n - 2; a < n; b = a, a += 2) { const ax = Q[a], az = Q[a + 1], dx = Q[b] - ax, dz = Q[b + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); if ((az > z) !== (Q[b + 1] > z) && x < dx * (z - az) / dz + ax) ins = !ins; }
    return ins ? m : -m; };
  const LOTS = AREAS.map((q) => q.slice(1));

  /* ---- before the terrain: the shared builder's trees, plants and rocks kept off the ways and the furniture's places ---- */
  const basePre = LK.pre;
  // a small house the builder moved back from the road onto a mapped way (L.hotels; on the map it stands beside the way): slid on along the road, up
  // to 12 m, to the nearest place clear of the ways, of the road's room and of the other houses (a house with a way through it on the map stays)
  function offWay(b, exclPush) {
    const foot = (B, m) => { const o = [], c = Math.cos(B.ang || 0), s = Math.sin(B.ang || 0), n = Math.ceil(B.L), k = Math.ceil(B.W);
      for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const u = (B.L + 2 * m) * (i / n - 0.5), v = (B.W + 2 * m) * (j / k - 0.5); o.push([B.x + c * u - s * v, B.z + s * u + c * v]); } return o; };
    const onAny = (B, m) => foot(B, m).some(([x, z]) => PATHS.some((pa) => dWay(pa, x, z, pa.W / 2) < pa.W / 2));
    const cut = (B) => foot(B, 0.5).some(([x, z]) => { const e = near(x, z); return !!e && Math.abs(e.lat) < bar(e.i, e.sd) + 1.2; });
    if (b.L > 12 || !onAny(b, 0)) return;
    let q = null; for (const p of T.def.bld || []) if (p[4] === b.ang && p[6] === b.kind) { const d = Math.hypot(p[0] - b.x, p[1] - b.z); if (d < 11 && (!q || d < q.d)) q = { d, x: p[0], z: p[1], L: b.L, W: b.W, ang: b.ang }; }
    const e = near(b.x, b.z); if (!q || q.d < 1 || !e || onAny(q, 0)) return;
    for (let m = 0.5; m <= 12; m += 0.5) for (const sg of [-1, 1]) { const p = at(e.s + sg * m, e.lat, 0), B = Object.assign({}, b, { x: p[0], z: p[2] });
      if (onAny(B, 0.6) || cut(B) || BLDS.some((o) => o !== b && foot(B, 0.5).some(([x, z]) => inBld(o, x, z)))) continue;
      b.x = B.x; b.z = B.z; exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 1); MOVED.push([Math.round(e.s - T.startS), sg * m]); return; }
  }
  LK.pre = function (o) {
    const r = basePre ? basePre.call(this, o) : undefined; if (!T) return r;
    const { exclPush, blds } = o;
    BLDS = (blds || []).slice(); PADS = (o.P && o.P.pads) || []; PATHS = paths(); MOVED = []; for (const b of BLDS) offWay(b, exclPush); takeHouses(blds, exclPush); SPOT = spots(); BLD = [];
    for (const pa of PATHS) { const Q = pa.P; let acc = 99;
      for (let j = 1; j < Q.length; j++) { acc += Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]); if (acc < 2.5) continue; acc = 0;
        const [x, z] = Q[j], rr = keep(exclPush, x, z, pa.W / 2 + 0.8);
        if (rr < pa.W / 2 + 0.5) { const a = Q[j - 1], L = Math.hypot(x - a[0], z - a[1]) || 1, cx = -(z - a[1]) / L, cz = (x - a[0]) / L;
          for (const sg of [-1, 1]) keep(exclPush, x + cx * sg * pa.W / 2, z + cz * sg * pa.W / 2, 1.1); } }
      if (pa.P.some((p) => BLDS.some((b) => inBld(b, p[0], p[1])))) BLD.push(pa.id); }
    for (const Q of LOTS) { const X = Q.filter((_, k) => k % 2 === 0), Z = Q.filter((_, k) => k % 2 === 1);
      for (let x = Math.min(...X); x <= Math.max(...X); x += 2.6) for (let z = Math.min(...Z); z <= Math.max(...Z); z += 2.6) if (dPoly(Q, x, z) > 0.3) keep(exclPush, x, z, 2); }
    const R = { bench: 1.3, bin: 0.6, guide: 1, board: 1.2, gate: 3.5, bike: 2 };
    for (const k in R) for (const q of SPOT[k]) keep(exclPush, q.x, q.z, R[k]);
    return r;
  };

  /* ---- the furniture: laid after the road's own landmarks (out.medeuRoadside: what was built, the tests) ---- */
  const baseX = LK.extra;
  LK.extra = function (o) { const r = baseX ? baseX.call(this, o) : undefined; if (!T || !PATHS.length) return r; PF = o.out.propFloor || null; HIS.forEach(level); o.out.medeuRoadside = lay(o); o.out.medeuHis = hise(o); return r; };

  // the verge's own top at a point within the road's room (between the two samples about it, as its mesh is drawn: the ditch and its rim follow the
  // barrier's line from sample to sample, so from the barrier's foot on each sample is asked at the same distance past its own barrier)
  // (PF is a table at every half metre: it cut off the top of the ditch's far rim, 1.15 m past the barrier, and that came up through the streets by up
  // to 0.2 m; the rim is taken from the builder's own profile: js/world-prelaz.js, vProf)
  function floorAt(d, i) { const y = PF({ d, i, s: -1 }, true), sd = d >= 0 ? 1 : -1, o = Math.abs(d) - bar(i, sd); if (!(o > 0.45 && o < 1.9)) return y;
    const g = (q) => { const c = sd * (bar(i, sd) + q); return caGround(T.px[i] + T.nx[i] * c, T.pz[i] + T.nz[i] * c) - T.hy[i]; }, g0 = g(0.45); if (g0 < -2.6) return y;   // (a retaining wall there, no ditch)
    const e = g(1.9) + 0.03, b = bar(i, sd), pr = API.sledProf(T, i, sd, [[0, 0], [b - 0.7, -0.12], [b + 0.45, Math.min(-0.42, g0 - 0.25)], [b + 1.15, Math.max(-0.3, g(1.15) + 0.05)], [b + 1.9, e]]), f = pr[2][1], rim = pr[3][1];   // (js/world-sled.js: no ditch where no barrier stands)
    return Math.max(y, o < 1.15 ? f + (rim - f) * (o - 0.45) / 0.7 : rim + (e - rim) * (o - 1.15) / 0.75); }
  function verge(lat, s) { if (!PF) return 0; const f0 = s / T.ds, i = Math.max(0, Math.min(T.N - 2, Math.floor(f0))), f = f0 - i;
    const sd = lat >= 0 ? 1 : -1, b0 = bar(i, sd), b1 = bar(i + 1, sd), b = b0 + (b1 - b0) * f, k = Math.max(0, Math.min(1, (Math.abs(lat) - (b - 2)) / 1.3)) * sd;
    return floorAt(lat + (b0 - b) * k, i) * (1 - f) + floorAt(lat + (b1 - b) * k, i + 1) * f; }
  // the distance along the road of a point beside it, between the two samples' own cross lines (inside a bend they run together: the plain
  // projection put the ditch's rim up to a metre off its place, and the rim came up through a street laid over it)
  function along(i, x, z) {
    const u = (k) => (x - T.px[k]) * T.tx[k] + (z - T.pz[k]) * T.tz[k], u0 = u(i), j = u0 >= 0 ? i + 1 : i - 1; if (j < 0 || j >= T.N) return i * T.ds + u0;
    const u1 = u(j), d = u0 - u1; return u0 * u1 > 0 || Math.abs(d) < 1e-4 ? i * T.ds + u0 : (i + (j - i) * u0 / d) * T.ds; }
  // a new surface's height at a point (y: lifted against the flicker) over the ground one sees there (b: the verge's top within the road's room,
  // the terrain's past it, caGround's own mesh within 300 m of the road); over the verge's ditch the fill on a culvert, all of it also where the
  // ditch is deep (a way folded down into it stood in torn pieces); on the asphalt under the road's top (hid)
  function hAt(x, z, lift) {
    const g = caGround(x, z), v = vrNear(x, z); if (v.i < 0) return { y: g + lift, b: g, hid: false };
    const i = v.i, lat = v.lat, a = Math.abs(lat), sd = lat >= 0 ? 1 : -1, w = wAt(i), oE = bar(i, sd) + 1.9;
    if (a > oE) return { y: g + lift, b: g, hid: false };
    const s = along(i, x, z), ry = at(s, 0, 0)[1];
    if (a <= w - 0.3) return { y: ry - 0.06, b: ry, hid: true };
    if (a <= w) return { y: ry + 0.02, b: ry, hid: false, on: true };
    const top = Math.max(ry + verge(lat, s), g), E = at(s, sd * oE, 0), gE = Math.max(caGround(E[0], E[2]), ry + verge(sd * oE, s));
    const d = ry + (gE - ry) * (a - w) / (oE - w) - top, f = Math.max(0, d);
    return { y: top + f + lift, b: top, hid: false };
  }

  // a surface laid over the ground in rows of corners [x, y, z, …] (hid: a corner's place under the road's top): between its corners the ground's
  // folds (the terrain's 5 m triangles, the verge's own profile) came up through it, so each cell is held against the ground inside it and its
  // corners lifted by what it lacks, until the ground is CLEAR under it everywhere. LK.medeuDrape: for world-medeu-resnica.js's escape lanes too
  const CLEAR = 0.04;
  function drape(rows, hid) {
    let n = 0;
    for (let j = 0; j + 1 < rows.length; j++) for (let m = 0; m + 1 < rows[j].length; m++) {
      const C = [rows[j][m], rows[j][m + 1], rows[j + 1][m + 1], rows[j + 1][m]]; if (C.every((c) => c[hid])) continue;
      const ku = Math.max(1, Math.ceil(Math.hypot(C[1][0] - C[0][0], C[1][2] - C[0][2]) / 0.35)), kv = Math.max(1, Math.ceil(Math.hypot(C[3][0] - C[0][0], C[3][2] - C[0][2]) / 0.35)), Z = [];
      for (let a = 0; a <= ku; a++) for (let b = 0; b <= kv; b++) { const u = a / ku, v = b / kv;   // (the cell's two triangles, 0-1-2 and 0-2-3)
        const W = u >= v ? [1 - u, u - v, v, 0] : [1 - v, 0, u, v - u]; let x = 0, z = 0; for (let k = 0; k < 4; k++) { x += W[k] * C[k][0]; z += W[k] * C[k][2]; }
        const h = hAt(x, z, 0); if (!h.hid && !h.on) Z.push([W, h.b + CLEAR]); }
      for (let p = 0; p < 3; p++) for (const [W, y] of Z) { let q = 0, s = 0; for (let k = 0; k < 4; k++) { q += W[k] * C[k][1]; if (!C[k][hid]) s += W[k] * W[k]; }
        if (y - q > 1e-3 && s > 0.05) { for (let k = 0; k < 4; k++) if (!C[k][hid]) C[k][1] += (y - q) * W[k] / s; n++; } }
    }
    return n;
  }
  // the roads' surfaces beside the road (all of them together, so that where two meet they meet at one height): over the ditch and the gully past it
  // on a fill, no steeper than GRADE between any two of their corners (one lifted alone hung down into the ditch), within the road's room
  // never over the road's own height (the cars drive at it there; inside a tight bend the verge's strips lie over each other: the highest of them),
  // past the barrier not over the line that rises at GRADE from it; past the road's room it runs out into the ground
  const GRADE = 0.12;
  function roomTop(x, z, e) {
    let y = at(e.s, 0, 0)[1]; const m = Math.ceil(25 / T.ds);
    for (let i = Math.max(0, e.i - m); i <= Math.min(T.N - 1, e.i + m); i++) { const dx = x - T.px[i], dz = z - T.pz[i]; if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds) continue;
      const l = (dx * T.nx[i] + dz * T.nz[i]) * e.sd; if (l > 0 && l < bar(i, e.sd) + 0.5) y = Math.max(y, T.hy[i]); }
    return y;
  }
  function grade(all, hid) {
    const V = []; let n = 0;
    for (const R of all) for (const r of R) for (const c of r) { if (c[hid]) continue; const e = near(c[0], c[2]); if (!e) continue;
      const a = Math.abs(e.lat), w = wAt(e.i), b = bar(e.i, e.sd); if (a <= w || a > b + 14) continue;
      V.push([c, c[1], roomTop(c[0], c[2], e) + 0.05 + GRADE * Math.max(0, a - b), Math.min(1, (b + 12 - a) / 9)]); }
    const CE = 15, cells = new Map(); for (const p of V) { const k = Math.floor(p[0][0] / CE) * 65536 + Math.floor(p[0][2] / CE); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); }
    const about = (c, f) => { const a = Math.floor(c[0] / CE), b = Math.floor(c[2] / CE); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of cells.get((a + i) * 65536 + b + j) || []) f(q); };   // (every corner within 15 m)
    const cap = V.map((p) => { let y = p[2]; about(p[0], (q) => { const dx = q[0][0] - p[0][0], dz = q[0][2] - p[0][2]; if (dx * dx + dz * dz < 50) y = Math.max(y, q[2] - 0.2 * Math.sqrt(dx * dx + dz * dz)); }); return y; });
    V.forEach((p, k) => { p[2] = cap[k]; });   // (no step in it either, where the nearest point of the road jumps across a bend)
    for (const p of V) { const c = p[0]; if (p[2] <= p[1] || p[3] <= 0) continue; let y = p[1];
      about(c, (q) => { const dx = q[0][0] - c[0], dz = q[0][2] - c[2]; if (dx * dx + dz * dz < 200) y = Math.max(y, q[1] - GRADE * Math.sqrt(dx * dx + dz * dz)); });
      y = p[1] + (Math.min(y, p[2]) - p[1]) * p[3]; if (y > p[1] + 1e-3) { c[1] = y; n++; } }
    return n;
  }
  /* two streets that meet share the ground of their junction: each was laid at its own height, and their cells came up through each other in patches,
     with a bank of earth standing up at the notch. So in the overlap both take the higher one's height (the lift, not the height, runs out at GRADE: on a slope the ways below stay on their ground), then the
     lower in rank (the narrower, else the later) goes UNDER the other's surface there and its cells wholly under it are not drawn.
     Corners as in drape(); [5]: under another street */
  const UNDER = 0.03;
  // the height of the drawn surface of rows at a point, or null past it
  function surfaces(all) {
    const S = all.map((rows) => { if (!rows) return null; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const r of rows) for (const v of [r[0], r[r.length - 1]]) { a = Math.min(a, v[0]); b = Math.min(b, v[2]); c = Math.max(c, v[0]); d = Math.max(d, v[2]); } return [a, b, c, d]; });
    const tri = (A, B, C, x, z) => { const d = (B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]); if (Math.abs(d) < 1e-9) return null;
      const u = ((x - A[0]) * (C[2] - A[2]) - (z - A[2]) * (C[0] - A[0])) / d, v = ((B[0] - A[0]) * (z - A[2]) - (B[2] - A[2]) * (x - A[0])) / d; return u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6 ? null : A[1] + u * (B[1] - A[1]) + v * (C[1] - A[1]); };
    return (k, x, z) => { const q = S[k]; if (!q || x < q[0] || z < q[1] || x > q[2] || z > q[3]) return null; const rows = all[k];
      for (let j = 0; j + 1 < rows.length; j++) { const A = rows[j], B = rows[j + 1], M = A.length - 1, R = Math.hypot(A[M][0] - A[0][0], A[M][2] - A[0][2]) + 1.5; if (Math.abs(A[0][0] - x) > R || Math.abs(A[0][2] - z) > R) continue;
        for (let m = 0; m < M; m++) { const y = tri(A[m], A[m + 1], B[m + 1], x, z), v = y == null ? tri(A[m], B[m + 1], B[m], x, z) : y; if (v != null) return v; } }
      return null; };
  }
  function weld(all, top, hid) {
    const ks = []; all.forEach((r, k) => { if (r) ks.push(k); }); const rank = (a, b) => PATHS[a].W > PATHS[b].W || (PATHS[a].W === PATHS[b].W && a < b), pairs = []; let n = 0;
    for (const a of ks) for (const b of ks) if (a !== b && all[a].some((r) => r.some((c) => top(b, c[0], c[2]) != null))) pairs.push([a, b]);
    const both = pairs.concat(pairs.map(([a, b]) => [b, a])); const y0 = new Map(); for (const k of ks) for (const r of all[k]) for (const c of r) y0.set(c, c[1]);
    for (let t = 0; t < 4; t++) for (const [a, b] of both) { const up = []; for (const r of all[a]) for (const c of r) { if (c[hid]) continue; const y = top(b, c[0], c[2]); if (y != null && y > c[1] + 1e-3) { up.push([c[0], y - y0.get(c), c[2]]); c[1] = y; n++; } }
      if (up.length) for (const r of all[a]) for (const c of r) if (!c[hid]) for (const q of up) { const l = q[1] - GRADE * Math.hypot(q[0] - c[0], q[2] - c[2]); if (l > 0) c[1] = Math.max(c[1], y0.get(c) + l); } }
    for (const [a, b] of both) if (rank(b, a)) for (const r of all[a]) for (const c of r) { if (c[hid] || c[5]) continue; const y = top(b, c[0], c[2]); if (y != null) { c[1] = y - UNDER; c[5] = 1; } }
    return n;
  }
  // a mapped way (not the pavement along the road) runs within m metres of the point: no post or rail there (world-medeu-resnica.js)
  const onWay = (x, z, m) => PATHS.some((pa) => { const Q = pa.P, r = pa.W / 2 + m; if (pa.walk || pa.kind > 3 || dWay(pa, x, z, r + 0.1) >= r + 0.1) return false;
    for (let j = 0; j < Q.length; j++) if (Math.abs(Q[j][0] - x) < r + 0.7 && Math.abs(Q[j][1] - z) < r + 0.7 && Math.hypot(Q[j][0] - x, Q[j][1] - z) < r + 0.1) return true; return false; });
  LK.medeuOffWays = clearOfWays;   // (no mapped way, of any kind, within m metres of the point: the wood's plants, js/world-medeu.js)
  LK.medeuDrape = drape; LK.medeuOnWay = onWay; LK.medeuRowN = (rows) => rowN(rows);

  // where the road has its rails (world-prelaz.js's own rule, as there: the corners from sev 2 on, the drops beside the road; not at the start's
  // and the finish's 30 m nor by the pull-offs; short gaps closed, short pieces dropped): a junction there has no gap in them, so its way starts
  // past the road's room
  function railNeed(pulls) {
    const N = T.N, need = [new Uint8Array(N), new Uint8Array(N)];
    for (const c of T.corners || []) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) need[sd][k] = 1; }
    for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const b = side > 0 ? T.br[i] : T.bl[i];
      for (const d of [4, 8, 13, 19, 26]) { const o = side * (b + d);
        if (API.caGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
    for (const [a, b] of LK.mostovi || []) for (let i = T.idx(T.startS + a); i <= T.idx(T.startS + b); i++) need[0][i] = need[1][i] = 1;   // (the bridge)
    const iS0 = T.idx(T.startS + 30), iS1 = T.idx(T.finishS - 30), byPull = (i) => { for (const p of pulls) if (Math.hypot(T.px[i] - p.x, T.pz[i] - p.z) < p.r + 6) return true; return false; };
    for (const side of [-1, 1]) { const nd = need[side > 0 ? 1 : 0];
      for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || byPull(i)) nd[i] = 0;
      for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
      for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; } }
    return need;
  }

  // a thin square beam from A to B (r: its half-width), its four sides facing away from its axis
  function beam(g, A, B, r, col) {
    const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz) || 1, ex = dx / L, ey = dy / L, ez = dz / L;
    let ux = -ez, uy = 0, uz = ex; if (Math.hypot(ux, uz) < 0.1) { ux = 0; uy = ez; uz = -ey; }
    const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l;
    const vx = ey * uz - ez * uy, vy = ez * ux - ex * uz, vz = ex * uy - ey * ux, M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
    const C = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [(ux * a + vx * b) * r, (uy * a + vy * b) * r, (uz * a + vz * b) * r]);
    for (let k = 0; k < 4; k++) { const p = C[k], q = C[(k + 1) % 4];
      g.quadO([A[0] + p[0], A[1] + p[1], A[2] + p[2]], [B[0] + p[0], B[1] + p[1], B[2] + p[2]], [B[0] + q[0], B[1] + q[1], B[2] + q[2]], [A[0] + q[0], A[1] + q[1], A[2] + q[2]], col, M); }
  }

  // the ground's own colour at (x, z), as world-prelaz.js's plCol has it on open ground (its grass, the satellite's colour, the shrub, the built-up ground and the scree), darkened by the
  // mean of the ground's grit map, which a bank does not have
  let SATC = null;
  function groundCol(x, z) {
    const D = T.def.dem, Cd = T.def.col, P = API.VR, ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    if (Cd && (!SATC || SATC.of !== Cd)) { const b = atob(Cd.b64), at = []; let q = 0; for (const [s, n] of D.rows) { at.push([s, n, q]); q += 2 * n; } SATC = { of: Cd, b, at }; }
    const dry = ss(0.55, 0.82, P.c1(x, z)) * 0.7, lush = ss(0.6, 0.85, P.c2(x, z)) * (1 - dry), o = [0, 1, 2].map((c) => { const g = LK.grass[c] + (LK.grassDry[c] - LK.grass[c]) * dry; return g + (LK.grassLush[c] - g) * lush; });
    if (Cd) { const gx = (x - D.x0) / D.cell, gz = (z - D.z0) / D.cell, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, S = [0, 0, 0]; let w = 0;
      for (const [a, b, f] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const R = SATC.at[j + b]; if (!R || i + a < R[0] || i + a >= R[0] + R[1]) continue;
        const q = R[2] + 2 * (i + a - R[0]), e = SATC.b.charCodeAt(q) * 256 + SATC.b.charCodeAt(q + 1); S[0] += (e >> 11) / 31 * f; S[1] += ((e >> 5) & 63) / 63 * f; S[2] += (e & 31) / 31 * f; w += f; }
      if (w > 0.3) { const m = (S[0] + S[1] + S[2]) / 3 / w; for (let c = 0; c < 3; c++) o[c] += (m + (S[c] / w - m) * LK.satV - o[c]) * LK.sat; } }
    const f = (k) => API.vrLCf(x, z, k), mix = (C, k) => { for (let c = 0; c < 3; c++) o[c] += (C[c] - o[c]) * k; };
    mix(LK.shrub, (f(1) + f(2)) * 0.75); mix([0.55, 0.52, 0.46], f(3) * 0.5); mix(LK.scree, f(7) * 0.85);
    return o.map((c) => c * GRIT);
  }

  // a normal for each row of a way: the way's slope over a few rows, not each cell's own tilt (a mown-smooth asphalt, no light and dark patches)
  function rowN(rows) {
    const M = rows[0].length - 1, c = rows.map((r) => r[M >> 1]);
    return c.map((p, j) => { let a = j, b = j; while (a > 0 && Math.hypot(c[a][0] - p[0], c[a][2] - p[2]) < 6) a--; while (b < c.length - 1 && Math.hypot(c[b][0] - p[0], c[b][2] - p[2]) < 6) b++;
      const dx = c[b][0] - c[a][0], dz = c[b][2] - c[a][2], h = Math.hypot(dx, dz) || 1, g = (c[b][1] - c[a][1]) / h, l = Math.hypot(1, g); return [-g * dx / h / l, 1 / l, -g * dz / h / l]; });
  }

  // the bank of earth along one edge (m) of a way: at each row the foot lies out from the edge by 1.3 times its height (2.5 m at most, never onto
  // the road), both the way out and the depth running evenly from row to row, the feet in the same order as the edge (no fold on the inside
  // of a bend); it is closed at its ends, and it is left out only where all of it lies on another road
  function skirts(scen, rows, m, mo, on, off, st, over) {
    const N = rows.length, sink = (p) => { const y = over(p[0], p[2]); return y == null || p[1] <= y - UNDER ? p : [p[0], y - UNDER, p[2], ...p.slice(3)]; };   // (under another road's surface where it lies on it)
    const E = rows.map((r) => sink(r[m])), n = E.map((e, j) => { const o = rows[j][mo], L = Math.hypot(e[0] - o[0], e[2] - o[2]) || 1; return [(e[0] - o[0]) / L, (e[2] - o[2]) / L]; });
    const H = E.map((e) => (e[4] ? 0 : Math.max(0, e[1] - e[3]))), ds = E.map((e, j) => (j ? Math.hypot(e[0] - E[j - 1][0], e[2] - E[j - 1][2]) : 0));
    const at = (j, q) => [E[j][0] + n[j][0] * q, E[j][2] + n[j][1] * q];
    const q = H.map((h, j) => { let v = Math.min(2.5, h * 1.3); for (let t = 0; t < 12 && v > 0.05; t++, v *= 0.75) { const [x, z] = at(j, v), r = near(x, z); if (!r || Math.abs(r.lat) >= wAt(r.i) + 0.3) return v; } return 0; });
    const even = () => { for (let j = 1; j < N; j++) q[j] = Math.min(q[j], q[j - 1] + 0.6 * ds[j]); for (let j = N - 1; j > 0; j--) q[j - 1] = Math.min(q[j - 1], q[j] + 0.6 * ds[j]); };
    even();
    for (let t = 0, any = true; t < 30 && any; t++) { any = false;
      for (let j = 1; j < N; j++) { const [x0, z0] = at(j - 1, q[j - 1]), [x1, z1] = at(j, q[j]), ex = E[j][0] - E[j - 1][0], ez = E[j][2] - E[j - 1][2];
        if ((x1 - x0) * ex + (z1 - z0) * ez < 0.25 * ds[j] * ds[j] && q[j] + q[j - 1] > 0.02) { q[j] *= 0.75; q[j - 1] *= 0.75; any = true; } } }
    even();
    const dep = E.map((e, j) => { const [x, z] = at(j, q[j]); return Math.max(0.2, H[j] + 0.1, e[1] - hAt(x, z, 0).b + 0.1); });
    for (let j = 1; j < N; j++) { const [x0, z0] = at(j - 1, q[j - 1]), [x1, z1] = at(j, q[j]), b = hAt((x0 + x1) / 2, (z0 + z1) / 2, 0).b, d = (E[j][1] + E[j - 1][1]) / 2 - b + 0.05; if (d > dep[j] && d > dep[j - 1]) dep[j] = dep[j - 1] = d; }
    for (let j = 1; j < N; j++) dep[j] = Math.max(dep[j], dep[j - 1] - 0.6 * ds[j]); for (let j = N - 1; j > 0; j--) dep[j - 1] = Math.max(dep[j - 1], dep[j] - 0.6 * ds[j]);
    const F = E.map((e, j) => { const [x, z] = at(j, q[j]); return sink([x, e[1] - dep[j], z]); });
    // the bank bent at 0.4 of its way out (up: how far over the straight line), so that what stands up under it (the rim of the ditch on the culvert)
    // stays covered
    const MB = 0.4, up = E.map((e, j) => { if (e[4] || H[j] <= 0.085 || q[j] < 0.2) return 0; let y = -MB * dep[j];
      for (let u = 0.05; u < 0.93; u += 0.05) { const [x, z] = at(j, q[j] * u), g = hAt(x, z, 0).b - e[1] + Math.min(0.17, 0.2 * H[j]); y = Math.max(y, u <= MB ? g * MB / u : (g + dep[j] * (u - MB) / (1 - MB)) * (1 - MB) / (1 - u)); }
      return Math.min(y, -0.02) + MB * dep[j]; });
    for (let j = 1; j < N; j++) up[j] = Math.max(up[j], up[j - 1] - 0.3 * ds[j]); for (let j = N - 1; j > 0; j--) up[j - 1] = Math.max(up[j - 1], up[j] - 0.3 * ds[j]);
    for (let j = 0; j < N; j++) if (on(E[j]) || on(F[j])) up[j] = 0;   // (over another road: no higher than it has to be)
    const G = E.map((e, j) => { const [x, z] = at(j, q[j] * MB); return sink([x, e[1] - Math.max(0.02, MB * dep[j] - up[j]), z]); });
    // (lit mostly as the ground about it, a little by its own slope: a bank as bright as the grass it stands in)
    const Nm = E.map((e, j) => { const k = 0.35 * Math.min(1, H[j]), l = Math.hypot(k, 1); return [n[j][0] * k / l, 1 / l, n[j][1] * k / l]; }), cE = [], cF = [];
    const cols = (j) => { if (!cE[j]) { cF[j] = groundCol(F[j][0], F[j][2]); cE[j] = cF[j].map((c, i) => c * 0.5 + SKIRT[i] * 0.5); } };
    const show = (j) => { const a = E[j], d = E[j + 1]; if (a[4] || d[4] || Math.max(H[j], H[j + 1]) <= 0.085) return false; if (off((a[0] + d[0]) / 2, (a[2] + d[2]) / 2)) return false; return !(on(a) && on(d) && on(F[j]) && on(F[j + 1])); };
    const cap = (j, s) => { if (H[j] <= 0.085) return; cols(j); const e = E[j], i = rows[Math.max(0, Math.min(N - 1, j + s))][m], u = [e[0], F[j][1], e[2]], c = [i[0], e[1], i[2]]; scen.get(e[0], e[2]).triON(e, F[j], u, Nm[j], Nm[j], Nm[j], c, cE[j], cF[j], cF[j]); if (up[j] > 0.01) scen.get(e[0], e[2]).triON(e, G[j], F[j], Nm[j], Nm[j], Nm[j], c, cE[j], cF[j], cF[j]); st.caps++; };
    let open = false;
    for (let j = 0; j + 1 < N; j++) { const y = show(j);
      if (y) { cols(j); cols(j + 1); const a = E[j], d = E[j + 1], c = rows[j][mo]; if (!open) cap(j, 1);
        const g = scen.get((a[0] + d[0]) / 2, (a[2] + d[2]) / 2), ins = [c[0], Math.min(F[j][1], F[j + 1][1]) - 3, c[2]]; st.skirts++;
        if (Math.max(up[j], up[j + 1]) < 0.01) g.quadON(F[j], F[j + 1], d, a, Nm[j], Nm[j + 1], Nm[j + 1], Nm[j], ins, cF[j], cF[j + 1], cE[j + 1], cE[j]);
        else { const m0 = cF[j].map((v, i) => v * MB + cE[j][i] * (1 - MB)), m1 = cF[j + 1].map((v, i) => v * MB + cE[j + 1][i] * (1 - MB));
          g.quadON(F[j], F[j + 1], G[j + 1], G[j], Nm[j], Nm[j + 1], Nm[j + 1], Nm[j], ins, cF[j], cF[j + 1], m1, m0); g.quadON(G[j], G[j + 1], d, a, Nm[j], Nm[j + 1], Nm[j + 1], Nm[j], ins, m0, m1, cE[j + 1], cE[j]); } }
      else if (open) cap(j, -1);
      open = y; }
    if (open) cap(N - 1, -1);
  }

  /* ---- the ways' own surface (25. 12.): old asphalt, slabs, gravel and trodden earth instead of plain ribbons ---- */
  // One own material for all of them. Each corner carries (aWy) how far across from the way's middle it lies, how far along the way, the way's half width and the kind of
  // surface with, after the point, how far the edge stands over the ground (from 0 on it to 0.49 where a bank begins: there the edge is kept whole). One picture for 8 m of
  // ground: r = old asphalt (grain, cracks, sealed cracks, patches), g = grit and small stones in trodden earth, b = soft blotches, a = slabs of half a metre with their
  // joints; all with the mean 0.5. A track (wider than 2.8 m) has two ruts and grass between them; the slabs and their kerbs are an assumption (no source has them)
  class WB extends API.AB {
    constructor() { super(); this.W = []; }
    w(p, n, c, a) { this.W.push(a[0], a[1], a[2], a[3]); return this.v(p[0], p[1], p[2], n[0], n[1], n[2], c); }
    geometry() { const g = super.geometry(); g.setAttribute('aWy', new THREE.Float32BufferAttribute(this.W, 4)); return g; }
  }
  function wayTex() {
    const S = 512, R = API.rng(8857), D = new Uint8Array(S * S * 4), grey = (v, a) => 'rgba(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ',' + a + ')';
    const cv = () => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.fillStyle = grey(128, 1); x.fillRect(0, 0, S, S); return x; };
    const all = (f) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) f(i * S, j * S); };
    const noise = (n) => { const L = new Float32Array(n * n).map(() => R()); return (u, v) => { const x = u * n / S, y = v * n / S, i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f *= f * (3 - 2 * f); g *= g * (3 - 2 * g);
      const q = (a, b) => L[(b % n) * n + a % n]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; }; };
    const crack = (c, w, v, a, step, n, turn, an) => { let x = R() * S, y = R() * S; const V = [[x, y]]; for (let k = 0; k < n; k++) { const q = an + (R() - 0.5) * turn; x += Math.cos(q) * step; y += Math.sin(q) * step; V.push([x, y]); }
      c.strokeStyle = grey(v, a); c.lineWidth = w; c.lineJoin = 'round'; all((i, j) => { c.beginPath(); V.forEach((q, k) => (k ? c.lineTo(q[0] + i, q[1] + j) : c.moveTo(q[0] + i, q[1] + j))); c.stroke(); }); };
    // old asphalt: patches, then cracks (some of them sealed with tar)
    const a = cv(); for (let k = 0; k < 3; k++) { const w = 60 + R() * 110, h = 45 + R() * 90, x = R() * S, y = R() * S, v = R() < 0.6 ? 104 + R() * 12 : 142 + R() * 8; all((i, j) => { a.fillStyle = grey(v, 0.85); a.fillRect(x + i, y + j, w, h); a.strokeStyle = grey(102, 0.5); a.lineWidth = 3; a.strokeRect(x + i, y + j, w, h); }); }
    for (let k = 0; k < 2; k++) crack(a, 5, 96, 0.7, 26, 8, 1.5, R() * 6.28); for (let k = 0; k < 4; k++) crack(a, 2.6, 78, 0.75, 13, 14, 2.4, R() * 6.28); for (let k = 0; k < 8; k++) crack(a, 2, 88, 0.6, 9, 7, 3, R() * 6.28);
    // grit and stones in trodden earth
    const g = cv(); for (let k = 0; k < 9000; k++) { const r = 0.8 + 1.6 * R() * R(), x = R() * S, y = R() * S; g.fillStyle = grey(70, 0.4); g.fillRect(x - r * 0.6, y - r * 0.6, r * 2.3, r * 2.3); g.fillStyle = grey(92 + R() * 90, 0.9); g.fillRect(x - r, y - r, r * 2, r * 1.8); }
    for (let k = 0; k < 620; k++) { const q = R(), r = 2.4 + 6 * q ** 4, x = R() * S, y = R() * S, v = 128 + R() * 74, e = 0.6 + 0.4 * R(), t = R() * 3.14; all((i, j) => { if (x + i < -20 || y + j < -20 || x + i > S + 20 || y + j > S + 20) return; g.fillStyle = grey(52, 0.55); g.beginPath(); g.ellipse(x + i + r * 0.35, y + j + r * 0.35, r * 1.1, r * e * 1.1, t, 0, 6.29); g.fill(); g.fillStyle = grey(v, 1); g.beginPath(); g.ellipse(x + i, y + j, r, r * e, t, 0, 6.29); g.fill(); }); }
    // slabs: each a little different, some of them darker with damp or broken across
    const s = cv(), n = 16, u = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 136 + (R() - 0.5) * 40 - (R() < 0.1 ? 26 : 0); s.fillStyle = grey(v, 1); s.fillRect(i * u, j * u, u, u); if (R() < 0.09) { s.strokeStyle = grey(74, 0.8); s.lineWidth = 2.5; s.beginPath(); s.moveTo(i * u + R() * u, j * u); s.lineTo(i * u + R() * u, j * u + u); s.stroke(); } }
    s.fillStyle = grey(70, 0.85); for (let i = 0; i < n; i++) { s.fillRect(i * u - 1.5, 0, 3, S); s.fillRect(0, i * u - 1.5, S, 3); } s.fillRect(S - 1.5, 0, 1.5, S); s.fillRect(0, S - 1.5, S, 1.5);
    const da = a.getImageData(0, 0, S, S).data, dg = g.getImageData(0, 0, S, S).data, ds = s.getImageData(0, 0, S, S).data, n1 = noise(5), n2 = noise(11), n3 = noise(27), n4 = noise(128), m = [0, 0, 0, 0], u8 = (v) => Math.max(0, Math.min(255, Math.round(v)));
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = (j * S + i) * 4, b = n1(i, j) * 0.4 + n2(i, j) * 0.36 + n3(i, j) * 0.24, w = n4(i, j) - 0.5, q = [da[k] + w * 34 + (R() - 0.5) * 26 + (b - 0.5) * 16, dg[k] + (b - 0.5) * 50, 128 + (b - 0.5) * 420, ds[k] + w * 22 + (R() - 0.5) * 12];
      for (let c = 0; c < 4; c++) { D[k + c] = u8(q[c]); m[c] += D[k + c]; } }
    for (let c = 0; c < 4; c++) { m[c] = 127.5 - m[c] / (S * S); for (let k = c; k < D.length; k += 4) D[k] = u8(D[k] + m[c]); }
    const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  const WAY_GLSL = ['#include <color_fragment>', 'float wS = 1.0 - smoothstep( 0.62, 0.8, min( vColor.r, min( vColor.g, vColor.b ) ) );', '{',
    'float wK = floor( vWy.w + 0.25 ), wU = clamp( ( vWy.w - wK ) * 2.1, 0.0, 1.0 ), wE = vWy.z - abs( vWy.x );',   // the kind, how far the edge stands over the ground, metres to the edge
    'vec4 wA = texture2D( mdWay, vWy.xy * 0.125, -0.5 ), wB = texture2D( mdWay, vec2( vWy.x * 0.83 + vWy.y * 0.56, vWy.y * 0.83 - vWy.x * 0.56 ) * 0.047 + 0.37 );',
    'float wN = ( wA.b - 0.5 ) * 0.9 + ( wB.b - 0.5 ) * 0.9;',   // the blotches (wS: 0 under snow)
    'vec3 wC = diffuseColor.rgb, wG = vec3( 0.57, 0.53, 0.44 ) * ( 1.0 + ( wA.g - 0.5 ) * 1.5 );',
    'if ( wK < 0.5 ) {', 'if ( wE < ( 0.1 + wN * 0.55 ) * ( 1.0 - wU ) ) discard;',
    'wC *= 1.0 + ( wA.r - 0.5 ) * 1.5 + ( wB.b - 0.5 ) * 0.14; wC = mix( wC, wG * 0.86, 0.5 * ( 1.0 - smoothstep( 0.02, 0.75, wE + wN * 0.8 ) ) );',
    '} else if ( wK < 1.5 ) {', 'float wJ = abs( fract( vWy.y ) - 0.5 ), wR = step( wE, 0.15 );',
    'wC *= mix( 1.0 + ( wA.a - 0.5 ) * 1.35 + ( wB.b - 0.5 ) * 0.35, ( 1.14 - 0.4 * step( 0.475, wJ ) ) * ( 1.0 + ( wA.r - 0.5 ) * 0.5 ), wR ); wC *= 1.0 - 0.36 * step( 0.15, wE ) * step( wE, 0.2 );',
    'wC = mix( wC, wG, 0.55 * smoothstep( 0.12, 0.4, wN - wE * 0.25 ) * ( 1.0 - wR ) );',
    '} else {', 'float wM = abs( vWy.x ), wT = step( 1.4, vWy.z );',
    'if ( wE < ( 0.16 + wN * 0.75 ) * ( 1.0 - wU ) * mix( 0.8, 1.0, wT ) ) discard; if ( wT * ( 1.0 - wU ) > 0.5 && wM < 0.3 + wN * 0.7 ) discard;',
    'wC *= 1.0 + ( wA.g - 0.5 ) * 1.55 + ( wB.b - 0.5 ) * 0.35; wC *= 1.0 + 0.13 * mix( 1.0 - smoothstep( 0.15, 0.75, wM / vWy.z ), 1.0 - smoothstep( 0.1, 0.38, abs( wM - 0.85 ) ), wT );', '}',
    'diffuseColor.rgb = mix( diffuseColor.rgb * vec3( 0.74, 0.745, 0.76 ) * ( 1.0 + ( wA.g - 0.5 ) * 0.35 + ( wB.b - 0.5 ) * 0.3 ), wC, wS );', '}'].join('\n');
  function wayMat(out) {
    const t = wayTex(), m = new THREE.MeshLambertMaterial({ vertexColors: true }); (out.ownTex = out.ownTex || []).push(t);
    m.onBeforeCompile = (sh) => { sh.uniforms.mdWay = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aWy; varying vec4 vWy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWy = aWy;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D mdWay; varying vec4 vWy;').replace('#include <color_fragment>', WAY_GLSL); if (LK.medeuWarm) LK.medeuWarm(sh, 'wS'); };
    m.customProgramCacheKey = () => 'medeuPoti4'; return m;
  }

  function lay({ scen, root, out, P, pulls, padF }) {
    const st = { ways: 0, walks: 0, ribbon: 0, cells: 0, lifted: 0, graded: 0, skirts: 0, caps: 0, cut: [], pads: 0, bld: BLD.slice(), moved: MOVED.slice(), bldCells: 0, steps: 0, decks: 0, deck: 0, posts: 0,
      benches: 0, bins: 0, guides: 0, boards: 0, gates: 0, bikes: 0, verts: 0, at: {}, left: [] };
    for (const k of ['bench', 'bin', 'guide', 'board', 'gate', 'bike']) st.at[k] = SPOT[k].map((q) => +q.moved.toFixed(2)); st.left = SPOT.left.slice();
    let v0 = 0; for (const g of scen.map.values()) v0 += g.P.length / 3;
    const pads = (P && P.pads) || [], need = railNeed(pads);
    st.rails = +((need[0].reduce((a, b) => a + b, 0) + need[1].reduce((a, b) => a + b, 0)) / (2 * T.N)).toFixed(3);   // (to hold against the builder's own: its out.stats.rails)
    // (a pull-off is a level plot of bare ground, without a surface of its own: the mapped way runs on across it)
    const own = pads.filter((p) => p === padF || !(pulls || []).includes(p));
    const inPad = (x, z) => { for (const p of own) if (Math.hypot(x - p.x, z - p.z) < p.r - 0.5) return true; return false; };
    // a house the builder moved back from the road onto a way (L.hotels): the way's cells within its walls (and 0.3 m about them) left out
    const inB = (x, z) => inHouse(x, z, 0.3);
    const quad = (A, B, C, D, col) => scen.get((A[0] + C[0]) / 2, (A[2] + C[2]) / 2).quadUp(A, B, C, D, [col, col, col, col]);
    const wall = (A, B, C, D, col, ins) => scen.get((A[0] + C[0]) / 2, (A[2] + C[2]) / 2).quadO(A, B, C, D, col, ins);
    const inRoom = (x, z) => { const n = near(x, z); return !!n && Math.abs(n.lat) < bar(n.i, n.sd) + 1.95; };
    // a junction on a stretch with rails: the rows within the road's room left out
    const railed = (rows, fromEnd) => { let lo = 1e9, hi = -1, sd = 0; const R = fromEnd ? rows.slice().reverse() : rows;
      for (const row of R) { let any = false; for (const v of row) { const n = near(v[0], v[2]); if (n && Math.abs(n.lat) < bar(n.i, n.sd) + 1.95) { any = true; lo = Math.min(lo, n.i); hi = Math.max(hi, n.i); sd = n.sd; } } if (!any) break; }
      if (hi < 0) return false; const nd = need[sd > 0 ? 1 : 0]; for (let i = Math.max(0, lo - 1); i <= Math.min(T.N - 1, hi + 1); i++) if (nd[i]) return true; return false; };

    // the ways: a ribbon of cells across (4 on a way 3 m wide or more, 2 on a narrower one), each corner on the ground one sees, a little over it;
    // where an edge stands over the ground (the culvert's fill, the ground's folds) a bank of earth down to it (skirts())
    const RW = PATHS.map((pa, k) => {
      if (pa.kind >= 4) return null;
      const M = pa.W >= 3 ? 4 : 2, lift = 0.06 + 0.006 * (k % 4), Q = pa.P;
      let rows = Q.map((p, j) => { const a = Q[Math.max(0, j - 1)], b = Q[Math.min(Q.length - 1, j + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, cx = -(b[1] - a[1]) / L, cz = (b[0] - a[0]) / L, R = [];
        for (let m = 0; m <= M; m++) { const o = -pa.W / 2 + pa.W * m / M, x = p[0] + cx * o, z = p[1] + cz * o, h = hAt(x, z, lift); R.push([x, h.y, z, h.b, h.hid]); } return R; });
      for (const fromEnd of pa.walk ? [] : pa.both ? [false, true] : [false]) if (railed(rows, fromEnd)) { st.cut.push(pa.id);
        if (fromEnd) { while (rows.length && rows[rows.length - 1].some((v) => inRoom(v[0], v[2]))) rows.pop(); }
        else { let j = 0; while (j < rows.length && rows[j].some((v) => inRoom(v[0], v[2]))) j++; rows = rows.slice(j); } }
      if (rows.length < 2) return null; st.lifted += drape(rows, 4);
      return rows; });
    st.graded = grade(RW.filter((rows, k) => rows && PATHS[k].kind <= 1), 4);
    const RD = RW.map((rows, k) => (rows && PATHS[k].kind <= 1 ? rows : null)), top = surfaces(RD); st.welded = weld(RD, top, 4);
    const overAt = (k, x, z) => { let y = null; if (PATHS[k].kind <= 1) for (let i = 0; i < RD.length; i++) { const v = RD[i] && i !== k ? top(i, x, z) : null; if (v != null && (y == null || v < y)) y = v; } return y; };   // (another road's surface there: no bank on it)
    const WC = new Map(), wayAt = (x, z) => { const q = Math.floor(x / 160) + ',' + Math.floor(z / 160); let b = WC.get(q); if (!b) WC.set(q, b = new WB()); return b; };
    // (the ways' banks go into the same mesh: the grain of trodden earth, plain colours look like plastic beside the ground)
    const bank = { get: (x, z) => { const W = wayAt(x, z), q = (p, n, c) => W.w(p, n, c, [p[0] + 4000, p[2] + 4000, p[0] + 4050, 4]);
      const triON = (a, b, c, na, nb, nc, ins, ca, cb, cc) => W.t(q(a, na, ca), q(b, nb, cb), q(c, nc, cc), ins);
      return { triON, quadON: (a, b, c, d, na, nb, nc, nd, ins, ca, cb, cc, cd) => { const i = q(a, na, ca), j = q(b, nb, cb), k = q(c, nc, cc), l = q(d, nd, cd); W.t(i, j, k, ins); W.t(i, k, l, ins); } }; } };
    PATHS.forEach((pa, k) => { const rows = RW[k]; if (!rows) return;
      const M = pa.W >= 3 ? 4 : 2, col = SURF[pa.surf] || SURF[0], NR = rowN(rows), over = (x, z) => overAt(k, x, z), on = (v) => over(v[0], v[2]) != null;
      if (pa.walk) st.walks++; else st.ways++;
      const AL = [k * 3.7], earth = pa.surf === 3 || pa.surf === 4; for (let j = 1; j < rows.length; j++) AL[j] = AL[j - 1] + Math.hypot(rows[j][M >> 1][0] - rows[j - 1][M >> 1][0], rows[j][M >> 1][2] - rows[j - 1][M >> 1][2]);
      // (27. 12.: an earthen way runs out in a ragged tongue where its drawn part ends, not in a straight edge: FD the part of its width left at each row)
      const FD = AL.map(() => 1); if (earth) { const gone = rows.map((r) => r.every((v) => v[4] || v[5]) || inPad(r[M >> 1][0], r[M >> 1][2]) || inB(r[M >> 1][0], r[M >> 1][2]));
        for (let j = 0, i; j < rows.length; j = i + 1) { for (i = j; i < rows.length && !gone[i]; i++); if (i > j && AL[i - 1] - AL[j] < 9) for (let l = j; l < i; l++) { gone[l] = true; for (const v of rows[l]) v[4] = true; } }   // (a scrap of it between two hidden stretches: not drawn)
        for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows.length; i++) if (gone[i] || i === 0 || i === rows.length - 1) FD[j] = Math.min(FD[j], 0.1 + Math.abs(AL[j] - AL[i]) / 3.5); }
      // (a corner of the surface; an earthen way's edges halfway to the ground's own colour)
      const put = (b, j) => rows[j].map((v, m) => { let c = col; if (earth && (m === 0 || m === M)) { const q = API.plGCol(v[0], v[2]); c = col.map((e, i) => e * 0.55 + q[i] * 0.45); } return b.w(v, NR[j], c, [pa.W * (m / M - 0.5), AL[j], pa.W / 2 * FD[j], pa.surf + (FD[j] < 1 ? 0 : Math.max(0, Math.min(0.49, (v[1] - v[3] - 0.07) * 2)))]); });
      let wb = null, wj = -1, wi = null;
      for (let j = 0; j + 1 < rows.length; j++) { const A = rows[j], B = rows[j + 1];
        st.ribbon += Math.hypot(B[M >> 1][0] - A[M >> 1][0], B[M >> 1][2] - A[M >> 1][2]);
        for (let m = 0; m < M; m++) { const a = A[m], b = A[m + 1], c = B[m + 1], d = B[m]; if ((a[4] || a[5]) && (b[4] || b[5]) && (c[4] || c[5]) && (d[4] || d[5])) continue;
          if (inPad((a[0] + c[0]) / 2, (a[2] + c[2]) / 2)) { st.pads++; continue; }
          if (inB((a[0] + c[0]) / 2, (a[2] + c[2]) / 2)) { st.bldCells++; continue; }
          const B0 = wayAt((A[0][0] + B[M][0]) / 2, (A[0][2] + B[M][2]) / 2); if (wb !== B0 || wj !== j) { wi = [wb === B0 && wj === j - 1 && wi ? wi[1] : put(B0, j), put(B0, j + 1)]; wb = B0; wj = j; }
          const dn = [a[0], a[1] - 9, a[2]], [p, q] = wi; B0.t(p[m], p[m + 1], q[m + 1], dn); B0.t(p[m], q[m + 1], q[m], dn); st.cells++; } }
      for (const m of [0, M]) skirts(bank, rows, m, M - m, on, (x, z) => inPad(x, z) || inB(x, z), st, over);
    });
    st.ribbon = Math.round(st.ribbon);

    // the steps: a concrete step every 0.9 m of the way, each a slab on the ground's slope (over the ditch on the culvert's fill); none on the
    // road and its strip, none within the road's room where its rails run
    for (const pa of PATHS) { if (pa.kind !== 4) continue; const Q = pa.Q;
      const n0 = near(Q[0][0], Q[0][1]), cut = !!n0 && need[n0.sd > 0 ? 1 : 0][n0.i] === 1; if (cut) st.cut.push(pa.id);
      for (let j = 0; j + 1 < Q.length; j++) { const x0 = Q[j][0], z0 = Q[j][1], dx = Q[j + 1][0] - x0, dz = Q[j + 1][1] - z0, L = Math.hypot(dx, dz), rot = Math.atan2(dz, dx);
        for (let d = 0.45; d < L; d += 0.9) { const x = x0 + dx * d / L, z = z0 + dz * d / L, n = near(x, z);
          if (n && Math.abs(n.lat) < wAt(n.i) + 0.3) continue; if (cut && inRoom(x, z)) continue;
          const y = hAt(x, z, 0).y; box(scen.get(x, z), x, y - 0.3, z, 0.9, 0.42, pa.W, rot, CONC, CONC_T); st.steps++; } } }

    // the boardwalks and footbridges: a deck of planks (of metal where the map has it) over the ground (a short one, under 70 m, straight from end
    // to end over its gully; a long one over the highest ground within 3 m along it), its edges' boards down to 0.12 m under it, a post every
    // 2.5 m or so on each side (a stout one where it stands over 3 m) and a handrail along them; none of it within the road's room (bar + 1.6 m)
    for (const pa of PATHS) { if (pa.kind !== 5) continue; const Q = pa.P, col = pa.surf === 6 ? METAL : [0.45, 0.39, 0.305], colP = pa.surf === 6 ? STEEL : [0.36, 0.31, 0.245], hw = pa.W / 2;
      const S = [0]; for (let j = 1; j < Q.length; j++) S.push(S[j - 1] + Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1])); const len = S[S.length - 1]; if (len < 1) continue;
      // a point at the distance d along the way: x, z and the way's left hand
      const ptAt = (d) => { let j = 0; while (j < Q.length - 2 && S[j + 1] < d) j++; const L = S[j + 1] - S[j] || 1, f = Math.max(0, Math.min(1, (d - S[j]) / L));
        const dx = Q[j + 1][0] - Q[j][0], dz = Q[j + 1][1] - Q[j][1], l = Math.hypot(dx, dz) || 1; return [Q[j][0] + dx * f, Q[j][1] + dz * f, -dz / l, dx / l]; };
      const gMax = (d) => { const p = ptAt(d); let m = -1e9; for (const sg of [-1, 0, 1]) m = Math.max(m, caGround(p[0] + p[2] * sg * hw, p[1] + p[3] * sg * hw)); return m; };
      const g0 = gMax(0), g1 = gMax(len);
      const deckY = (d) => { if (len < 70) return Math.max(g0 + (g1 - g0) * d / len, gMax(d)) + 0.35; let m = -1e9; for (let e = -3; e <= 3; e += 1.5) m = Math.max(m, gMax(Math.max(0, Math.min(len, d + e)))); return m + 0.35; };
      const nP = Math.max(1, Math.ceil(len / 2.5)), D = [], out = (d) => { const p = ptAt(d), n = near(p[0], p[1]); return !n || Math.abs(n.lat) - hw >= bar(n.i, n.sd) + SIGN_LINE; };
      for (let k = 0; k <= nP; k++) { const d = len * k / nP, p = ptAt(d), y = deckY(d); D.push({ d, p, y, ok: out(d) }); }
      let drawn = 0;
      for (let k = 0; k < nP; k++) { const A = D[k], B = D[k + 1]; if (!A.ok || !B.ok || !out((A.d + B.d) / 2)) continue;
        const a = A.p, b = B.p, g = scen.get((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), E = (q, y, sg, h) => [q[0] + q[2] * sg * hw, y + h, q[1] + q[3] * sg * hw];
        const ins = [(a[0] + b[0]) / 2, (A.y + B.y) / 2 - 0.06, (a[1] + b[1]) / 2];
        // (27. 12.: planks laid across, about half a metre to a strip, weathered grey, each its own shade)
        const nb = pa.surf === 6 ? 1 : 5, L4 = [E(a, A.y, -1, 0), E(a, A.y, 1, 0), E(b, B.y, 1, 0), E(b, B.y, -1, 0)], mx = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
        for (let i = 0; i < nb; i++) { const t = i / nb, u = (i + 1) / nb, h = API.rpHash(k * 5 + i, 811), v = nb === 1 ? 1 : 0.94 + 0.11 * h - (h < 0.08 ? 0.08 : 0); quad(mx(L4[0], L4[3], t), mx(L4[1], L4[2], t), mx(L4[1], L4[2], u), mx(L4[0], L4[3], u), [col[0] * v, col[1] * v, col[2] * v * (0.96 + 0.08 * API.rpHash(i, k))]); }
        for (const sg of [-1, 1]) wall(E(a, A.y, sg, -0.12), E(b, B.y, sg, -0.12), E(b, B.y, sg, 0), E(a, A.y, sg, 0), col, ins);
        st.deck += B.d - A.d; drawn++;
        for (const [q, y, last] of [[a, A.y, false], [b, B.y, true]]) { if (last && k + 1 < nP && D[k + 2] && D[k + 2].ok) continue;
          for (const sg of [-1, 1]) { const x = q[0] + q[2] * sg * (hw - 0.05), z = q[1] + q[3] * sg * (hw - 0.05), gy = caGround(x, z), pw = y - gy > 3 ? 0.26 : 0.1;
            box(g, x, gy - 0.2, z, pw, y + 1.0 - gy + 0.2, pw, Math.atan2(b[1] - a[1], b[0] - a[0]), colP); st.posts++; } }
        for (const sg of [-1, 1]) beam(g, E(a, A.y, sg * (1 - 0.05 / hw), 0.95), E(b, B.y, sg * (1 - 0.05 / hw), 0.95), 0.03, colP); }
      if (drawn) st.decks++; }
    st.deck = Math.round(st.deck);

    // the benches: a wooden seat on the ground and, where the map has one, its back; facing the road, a group's facing its middle; shorter where
    // the neighbours stand close (0.9 of the nearest one's distance, 0.9 to 1.6 m)
    for (const b of SPOT.bench) { const n = b.n; if (!n) continue; const g = scen.get(b.x, b.z);
      let fx = -T.nx[n.i] * n.sd, fz = -T.nz[n.i] * n.sd;
      if (b.mid) { const dx = b.mid[0] - b.x, dz = b.mid[1] - b.z, l = Math.hypot(dx, dz); if (l > 0.3) { fx = dx / l; fz = dz / l; } }
      let nn = 1e9; for (const q of SPOT.bench) if (q !== b) nn = Math.min(nn, Math.hypot(q.x - b.x, q.z - b.z));
      const Lb = Math.max(0.9, Math.min(1.6, 0.9 * nn)), hl = Lb / 2, hd = Math.atan2(fx, -fz), ux = Math.cos(hd), uz = Math.sin(hd);
      let lo = 1e9, hi = -1e9; for (const [u, v] of [[-hl, -0.25], [hl, -0.25], [hl, 0.25], [-hl, 0.25]]) { const y = caGround(b.x + ux * u + fx * v, b.z + uz * u + fz * v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      box(g, b.x, lo - 0.05, b.z, Lb, hi - lo + 0.5, 0.42, hd, WOOD);
      if (b.back) box(g, b.x - fx * 0.18, hi + 0.45, b.z - fz * 0.18, Lb, 0.42, 0.07, hd, WOOD);
      st.benches++; }

    // the litter bins: a round bin on the ground
    for (const p of SPOT.bin) { const y = caGround(p.x, p.z); cyl(scen.get(p.x, p.z), p.x, y - 0.05, p.z, 0.25, 0.9, 8, BINC, BINC); st.bins++; }

    // the guideposts: a post with two blank boards, one along the road, one along the way nearest it
    for (const p of SPOT.guide) { const g = scen.get(p.x, p.z), y = hAt(p.x, p.z, 0).b, n = p.n; let hs = n ? Math.atan2(T.tz[n.i], T.tx[n.i]) : 0, hw = hs + Math.PI / 2;
      let bw = null, bd = 1e9; for (const pa of PATHS) { const d = dWay(pa, p.x, p.z, bd); if (d < bd) { bd = d; bw = pa; } }
      if (bw && bd < 30) { const a = bw.P[0], b = bw.P[Math.min(bw.P.length - 1, 40)]; hw = Math.atan2(b[1] - a[1], b[0] - a[0]); }
      box(g, p.x, y - 0.2, p.z, 0.11, 2.8, 0.11, hs, POST);
      box(g, p.x + Math.cos(hs) * 0.38, y + 2.2, p.z + Math.sin(hs) * 0.38, 0.85, 0.2, 0.03, hs, PALE);
      box(g, p.x + Math.cos(hw) * 0.38, y + 1.9, p.z + Math.sin(hw) * 0.38, 0.85, 0.2, 0.03, hw, PALE);
      st.guides++; }

    // the information boards: a blank panel on two posts, along the road
    for (const p of SPOT.board) { const n = p.n, g = scen.get(p.x, p.z), y = hAt(p.x, p.z, 0).b, hd = n ? Math.atan2(T.tz[n.i], T.tx[n.i]) : 0, ux = Math.cos(hd), uz = Math.sin(hd);
      for (const sg of [-1, 1]) box(g, p.x + ux * sg * 0.55, y - 0.2, p.z + uz * sg * 0.55, 0.08, 1.9, 0.08, hd, WOOD_D);
      box(g, p.x, y + 0.95, p.z, 1.3, 0.8, 0.04, hd, PALE);
      st.boards++; }

    // the lift gates: the post with the counterweight on one side, the rest post on the other, the arm across, red and white, lowered
    for (const G of SPOT.gate) { const cx = -G.tz, cz = G.tx, h = G.W / 2 + 0.3, rot = Math.atan2(cz, cx), g = scen.get(G.x, G.z);
      const ax = G.x + cx * h, az = G.z + cz * h, bx = G.x - cx * h, bz = G.z - cz * h, ya = caGround(ax, az), yb = caGround(bx, bz), yArm = Math.max(ya, yb) + 0.98;
      box(g, ax, ya - 0.2, az, 0.25, yArm - ya + 0.35, 0.25, rot, [0.7, 0.7, 0.68]);
      box(g, ax + cx * 0.45, yArm - 0.12, az + cz * 0.45, 0.6, 0.24, 0.2, rot, [0.66, 0.66, 0.64]);
      box(g, bx, yb - 0.2, bz, 0.12, yArm - yb + 0.18, 0.12, rot, [0.7, 0.7, 0.68]);
      const L = 2 * h, nSeg = 8; for (let k = 0; k < nSeg; k++) { const u = h - L * (k + 0.5) / nSeg; box(g, G.x + cx * u, yArm - 0.05, G.z + cz * u, L / nSeg, 0.1, 0.08, rot, k % 2 ? WHITE : RED); }
      st.gates++; }

    // the bicycle stand: four steel hoops in a row along the road, 0.9 m apart
    for (const p of SPOT.bike) { const n = p.n, g = scen.get(p.x, p.z), hd = n ? Math.atan2(T.tz[n.i], T.tx[n.i]) : 0, ux = Math.cos(hd), uz = Math.sin(hd), cx = -uz, cz = ux;
      for (let k = 0; k < 4; k++) { const u = (k - 1.5) * 0.9, hx = p.x + ux * u, hz = p.z + uz * u, y = caGround(hx, hz);
        for (const sg of [-1, 1]) box(g, hx + cx * sg * 0.4, y - 0.2, hz + cz * sg * 0.4, 0.05, 1.0, 0.05, hd, STEEL);
        box(g, hx, y + 0.75, hz, 0.05, 0.05, 0.85, hd, STEEL); }
      st.bikes++; }

    // the mapped areas (the pedestrian square by the start, the parking places): a grid along the outline's longest side on the ground, cut at the
    // outline, at the road's room and at the ways across it
    const PL = LOTS.map((Q) => [Q, 0]); if (LK.medeuSquare) PL.push([LK.medeuSquare, 1]); st.areas = 0;
    const area = (Q, kd) => { let L = 0, A = 0; for (let a = 0, b = Q.length - 2; a < Q.length; b = a, a += 2) { const d = Math.hypot(Q[a] - Q[b], Q[a + 1] - Q[b + 1]); if (d > L) { L = d; A = Math.atan2(Q[a + 1] - Q[b + 1], Q[a] - Q[b]); } }
      const c = Math.cos(A), s = Math.sin(A), U = [], Y = []; let mx = 0, mz = 0; for (let a = 0; a < Q.length; a += 2) { U.push(Q[a] * c + Q[a + 1] * s); Y.push(Q[a + 1] * c - Q[a] * s); mx += Q[a] * 2 / Q.length; mz += Q[a + 1] * 2 / Q.length; }
      const u0 = Math.min(...U) - 0.4, v0 = Math.min(...Y) - 0.4, lu = Math.max(...U) + 0.4 - u0, lv = Math.max(...Y) + 0.4 - v0, nu = Math.ceil(lu / 1.7), nv = Math.ceil(lv / 1.7), W = wayAt(mx, mz), rows = [];
      for (let j = 0; j <= nv; j++) { const R = []; for (let i = 0; i <= nu; i++) { const u = u0 + lu * i / nu, v = v0 + lv * j / nv, x = u * c - v * s, z = u * s + v * c; let d = dPoly(Q, x, z);
        if (d > -2.6) { const e = near(x, z); if (e) d = Math.min(d, Math.abs(e.lat) - bar(e.i, e.sd) - 1.95); for (const pa of PATHS) { const f = d + pa.W / 2; if (f > 0) d = Math.min(d, dWay(pa, x, z, f) - pa.W / 2); } for (const p of own) d = Math.min(d, Math.hypot(x - p.x, z - p.z) - p.r + 0.5); }
        const h = hAt(x, z, 0.05); if (d <= -2.6) h.hid = true; R.push([x, h.y, z, h.b, h.hid, false, d, u - u0, v - v0]); } rows.push(R); }
      st.lifted += drape(rows, 4); const ix = rows.map((R) => R.map(() => -1));
      const V = (j, i) => { if (ix[j][i] < 0) { const r = rows[j][i], gx = (caGround(r[0] + 0.8, r[2]) - caGround(r[0] - 0.8, r[2])) / 1.6, gz = (caGround(r[0], r[2] + 0.8) - caGround(r[0], r[2] - 0.8)) / 1.6, l = Math.hypot(1, gx, gz), X = r[7] + 96; ix[j][i] = W.w(r, [-gx / l, 1 / l, -gz / l], SURF[kd === 1 ? 2 : kd], [X, r[8] + 96, X + r[6], kd]); } return ix[j][i]; };
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const C = [rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]], x = (C[0][0] + C[2][0]) / 2, z = (C[0][2] + C[2][2]) / 2;
        if (C.some((r) => r[4]) || C.every((r) => r[6] <= 0) || inB(x, z)) continue;
        const dn = [x, C[0][1] - 9, z], a = V(j, i), b = V(j, i + 1), d = V(j + 1, i + 1), g = V(j + 1, i); W.t(a, b, d, dn); W.t(a, d, g, dn); st.areas++; } };
    for (const q of PL) area(q[0], q[1]);

    // about each house along the road: paving a stride wide (trodden earth about the sheds) on the ground, the flat roofs' and the bath's own surface
    const yard = (b) => { const p = b.pl; if (!p) return; const e = p.shed ? 1.3 : p.big ? 2.4 : 1.6, kd = p.wood && !b.bath ? 4 : 1, W = wayAt(b.x, b.z);
      const tick = (l) => { const a = [-l - e - 0.5, -l - e * 0.55, -l], n = Math.max(1, Math.ceil((2 * l - 1.2) / 1.6)); for (let i = 0; i <= n; i++) a.push(-l + 0.6 + (2 * l - 1.2) * i / n); a.push(l, l + e * 0.55, l + e + 0.5); return a; }, A = tick(p.l), Z = tick(p.w);
      const rows = Z.map((v) => A.map((u) => { const q = p.pt(u, v, 0), h = hAt(q[0], q[2], 0.05); return [q[0], h.y, q[2], h.b, h.hid, false, e - Math.hypot(Math.max(0, Math.abs(u) - p.l), Math.max(0, Math.abs(v) - p.w)), u, v]; }));
      st.lifted += drape(rows, 4); const ix = rows.map((R) => R.map(() => -1));
      const V = (j, i) => { if (ix[j][i] < 0) { const r = rows[j][i], gx = (caGround(r[0] + 0.8, r[2]) - caGround(r[0] - 0.8, r[2])) / 1.6, gz = (caGround(r[0], r[2] + 0.8) - caGround(r[0], r[2] - 0.8)) / 1.6, l = Math.hypot(1, gx, gz), X = r[7] + 96; ix[j][i] = W.w(r, [-gx / l, 1 / l, -gz / l], SURF[kd], [X, r[8] + 96, X + r[6], kd]); } return ix[j][i]; };
      for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i + 1 < A.length; i++) { const C = [rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]], x = (C[0][0] + C[2][0]) / 2, z = (C[0][2] + C[2][2]) / 2;
        if (C.every((r) => r[6] <= 0) || C.every((r) => Math.abs(r[7]) < p.l - 0.3 && Math.abs(r[8]) < p.w - 0.3)) continue;
        if (C.some((r) => r[4]) || inPad(x, z) || inRoom(x, z) || !clearOfWays(x, z, 0.05) || PL.some((q) => dPoly(q[0], x, z) > 0) || BLDS.some((h) => h !== b && inBld(h, x, z))) continue;
        const dn = [x, C[0][1] - 9, z], a = V(j, i), c = V(j, i + 1), d = V(j + 1, i + 1), g = V(j + 1, i); W.t(a, c, d, dn); W.t(a, d, g, dn); }
      const slab = (u0, u1, v0, v1, y, k, col) => { const q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => W.w(p.pt(u, v, y), [0, 1, 0], col, [u + 96, v + 96, u + 105, k])), dn = [b.x, y - 9, b.z]; W.t(q[0], q[1], q[2], dn); W.t(q[0], q[2], q[3], dn); };
      if (p.flat) slab(0.25 - p.l, p.l - 0.25, 0.25 - p.w, p.w - 0.25, p.yT + 0.07, 0, [0.37, 0.36, 0.345]); for (const q of p.cells || []) slab(q[0], q[1], q[2], q[3], q[4] + 0.02, 1, SURF[1]); };
    for (const b of HIS) yard(b);
    if (WC.size) { const wm = wayMat(out); for (const b of WC.values()) { if (!b.I.length) continue; const q = new THREE.Mesh(b.geometry(), wm); q.receiveShadow = true; q.matrixAutoUpdate = false; root.add(q); st.verts += b.P.length / 3; } }
    st.inHouse = ['bench', 'bin', 'guide', 'board', 'gate', 'bike'].flatMap((k) => SPOT[k].filter((q) => inB(q.x, q.z)).map(() => k));
    for (const g of scen.map.values()) st.verts += g.P.length / 3; st.verts -= v0;
    return st;
  }

  /* ---- the houses along the road (25. 12. 2026) ----
     Within HR m of the road the map's houses are drawn here and not by the builder: rendered or boarded walls with framed windows, a door with steps
     on the road's side, a plinth, roofs of ribbed sheet or tile with eaves, flat roofs with a parapet on the deep ones, paving or trodden earth about them.
     From the map (OpenStreetMap): place, outline, the storeys where given, the open-air hot-spring bath. The look of walls and roofs is an assumption
     (docs/proge/medeu.md). */
  const HR = 95, BATH = [730, 2038.7], HV = (r, f) => (r * 128 + 3 + f * 122) / 1024;   // HV: the atlas' v in row r, f 0 at its top .. 1 at its foot (3 m)
  let HIS = [];
  LK.medeuHouses = () => HIS;

  // before the ground is laid: the houses near the road out of the builder's list, with the map's own outline as far as the road, the ways and the neighbours leave room
  function takeHouses(blds, exclPush) {
    HIS = []; if (!blds) return;
    for (let i = blds.length - 1; i >= 0; i--) if (API.vrDist(blds[i].x, blds[i].z) < HR) HIS.unshift(blds.splice(i, 1)[0]);
    for (const b of HIS) {
      let q = null, dq = 40;
      for (const r of (T.def && T.def.bld) || []) if (r[4] === b.ang && r[6] === b.kind && Math.abs(Math.min(r[2], 34) - b.L) < 0.01) { const d = Math.hypot(b.x - r[0], b.z - r[1]); if (d < dq) { dq = d; q = r; } }
      const L0 = b.L, W0 = b.W, L1 = q ? q[2] : L0, W1 = q ? q[3] : W0, c = Math.cos(b.ang), s = Math.sin(b.ang);
      b.fl = q && q[5] > 0 ? Math.max(1, Math.round(q[5] / 3)) : 0; b.bath = !!q && Math.hypot(q[0] - BATH[0], q[1] - BATH[1]) < 0.5;
      const ok = (L, W) => { const n = Math.ceil(L / 2), m = Math.ceil(W / 2);
        for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { if (i > 0 && j > 0 && i < n && j < m) continue;
          const u = L * (i / n - 0.5), v = W * (j / m - 0.5), x = b.x + c * u - s * v, z = b.z + s * u + c * v, e = near(x, z);
          if ((e && Math.abs(e.lat) < bar(e.i, e.sd) + 3) || !clearOfWays(x, z, 0.4) || BLDS.some((h) => h !== b && inBld(h, x, z))) return false; }
        return true; };
      if (L1 > L0 || W1 > W0) {
        let f = 1; while (f > 0 && !ok(L0 + (L1 - L0) * f, W0 + (W1 - W0) * f)) f -= 0.125;
        f = Math.max(0, f); b.L = L0 + (L1 - L0) * f; b.W = W0 + (W1 - W0) * f;
        const R0 = Math.hypot(L0, W0) / 2, n = Math.ceil(b.L / 5), m = Math.ceil(b.W / 5);
        for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = b.L * (i / n - 0.5), v = b.W * (j / m - 0.5); if (Math.hypot(u, v) > R0) keep(exclPush, b.x + c * u - s * v, b.z + s * u + c * v, 4.5); }
      }
    }
  }

  // on the finished ground: the floor's level, the storeys, what kind of house it is
  function level(b) {
    const c = Math.cos(b.ang), s = Math.sin(b.ang), l = b.L / 2, w = b.W / 2, pt = (u, v, y) => [b.x + c * u - s * v, y, b.z + s * u + c * v], gr = (u, v) => caGround(b.x + c * u - s * v, b.z + s * u + c * v);
    let lo = gr(0, 0), hi = lo; const n = Math.max(1, Math.ceil(b.L / 6)), m = Math.max(1, Math.ceil(b.W / 6));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) if (!i || !j || i === n || j === m) { const g = gr(b.L * (i / n - 0.5), b.W * (j / m - 0.5)); lo = Math.min(lo, g); hi = Math.max(hi, g); }
    const q = API.rpHash(Math.round(b.x), Math.round(b.z)), q2 = API.rpHash(Math.round(b.z) + 7, Math.round(b.x) + 3), area = b.L * b.W, shed = !b.bath && (b.kind === 1 || area < 24);
    const y0 = shed || b.bath ? hi + 0.12 : Math.max(lo, hi - 0.75) + 0.25, nF = shed ? 1 : b.fl || (area < 70 ? 1 : 2), fh = shed ? 2.5 : 3;
    b.pl = { c, s, l, w, pt, gr, lo, hi, q, q2, area, shed, y0, nF, fh, yT: y0 + fh * nF, flat: !shed && !b.bath && b.W > 14, big: area > 330, wood: shed || (area < 120 && q < 0.35) };
    if (b.bath) { const C = b.pl.cells = []; for (let k = 0; k < 6; k++) { const u0 = -l + 2 * l * (k >> 1) / 3, v0 = k & 1 ? 0 : -w; let y = -1e9;   // (its terraces: each on the highest ground under it)
      for (let i = 0; i < 16; i++) y = Math.max(y, gr(u0 + 2 * l / 9 * (i % 4), v0 + w / 3 * (i >> 2))); C.push([u0, u0 + 2 * l / 3, v0, v0 + w, y + 0.14]); } }
  }

  class HB extends API.AB {
    constructor() { super(); this.U = []; }
    // a flat polygon seen from the side of n: corners V, one colour or one per corner, the atlas' u (12 m) and v
    q(V, n, c, u) {
      const k = this.P.length / 3, [A, B, C] = V, e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], one = typeof c[0] === 'number';
      const d = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2];
      V.forEach((p, i) => { this.v(p[0], p[1], p[2], n[0], n[1], n[2], one ? c : c[i]); this.U.push(u[i][0], u[i][1]); });
      for (let i = 1; i + 1 < V.length; i++) if (d > 0) this.I.push(k, k + i, k + i + 1); else this.I.push(k, k + i + 1, k + i);
    }
    geometry() { const g = super.geometry(); g.setAttribute('aHi', new THREE.Float32BufferAttribute(this.U, 2)); return g; }
  }

  // the atlas: 128 px = 3 m, four bays a row; alpha = how far the vertex colour tints it (walls and roofs wholly, frames in part, glass not at all).
  // Rows: 0 plaster, 1 plaster with windows, 2 the same with a door in bay 1, 3 wide windows, 4 boards with windows, 5 boards, 6 ribbed sheet, 7 tiles
  function hisTex() {
    const W = API.LOD.tier === 0 ? 256 : 512, H = W * 2, R = API.rng(4417), mk = (f) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.scale(W / 512, W / 512); g.fillStyle = f; g.fillRect(0, 0, 512, 1024); return g; };
    const C = mk('#f0f0f0'), A = mk('#fff'), G = (v) => { const k = Math.max(0, Math.min(255, Math.round(v))); return 'rgb(' + k + ',' + k + ',' + k + ')'; }, ink = (v, a) => 'rgba(' + v + ',' + a.toFixed(3) + ')';
    const re = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, bo = (f, a, x, y, w, h) => { re(C, f, x, y, w, h); re(A, G(a), x, y, w, h); };
    const plaster = (r) => { const y = r * 128; C.save(); C.beginPath(); C.rect(0, y, 512, 128); C.clip();
      for (let i = 0; i < 50; i++) { const x = R() * 512, z = y + R() * 128, q = 12 + R() * 34, v = R() < 0.55 ? '60,52,40' : '255,255,255', a = 0.05 + R() * 0.07;
        for (const d of [-512, 0, 512]) { const g = C.createRadialGradient(x + d, z, 0, x + d, z, q); g.addColorStop(0, ink(v, a)); g.addColorStop(1, ink(v, 0)); re(C, g, x + d - q, z - q, 2 * q, 2 * q); } }
      for (let i = 0; i < 800; i++) re(C, ink(R() < 0.55 ? '50,44,36' : '255,255,255', 0.04 + R() * 0.07), R() * 512, y + R() * 128, 1.5 + R() * 3, 1.5 + R() * 2);
      for (let i = 0; i < 22; i++) { const h = 24 + R() * 80, g = C.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, ink('70,60,46', 0.07 + R() * 0.1)); g.addColorStop(1, ink('70,60,46', 0)); re(C, g, R() * 512, y, 2 + R() * 7, h); }
      C.restore(); };
    const boards = (r) => { const y = r * 128, w = 512 / 48; for (let i = 0; i < 48; i++) { re(C, G(196 + R() * 56), i * w, y, w + 0.5, 128); re(C, ink('24,15,8', 0.6), i * w, y, 1.7, 128); for (let j = 0; j < 4; j++) re(C, ink('40,24,10', 0.05 + R() * 0.12), i * w + 2 + R() * 6, y + R() * 100, 1 + R(), 14 + R() * 40); } };
    const win = (x, y, w, h, n, frame) => { const g = (w - 4 * (n + 1)) / n;
      re(C, ink('36,30,24', 0.4), x - 3, y - 4, w + 6, 5); bo(frame, 120, x, y, w, h);
      for (let i = 0; i < n; i++) { const a = x + 4 + i * (g + 4), b = y + 4, d = h - 8, k = C.createLinearGradient(a, b, a + g * 0.4, b + d); k.addColorStop(0, '#93a6b4'); k.addColorStop(0.4, '#515f6b'); k.addColorStop(1, '#2b343c');
        re(C, k, a, b, g, d); re(A, G(0), a, b, g, d); if (R() < 0.65) re(C, ink('208,198,180', 0.6), i % 2 ? a + g * 0.62 : a, b, g * 0.38, d); re(C, ink('10,14,18', 0.55), a, b, g, 5); }
      bo('#dad6cc', 150, x - 5, y + h, w + 10, 5); re(C, ink('46,40,32', 0.42), x - 4, y + h + 5, w + 8, 3);
      for (const k of [x - 3, x + w - 1]) { const s = C.createLinearGradient(0, y + h + 8, 0, y + h + 34); s.addColorStop(0, ink('70,60,46', 0.26)); s.addColorStop(1, ink('70,60,46', 0)); re(C, s, k, y + h + 8, 4, 26); } };
    for (const r of [0, 1, 2, 3]) plaster(r);
    for (const r of [4, 5]) boards(r);
    for (let i = 0; i < 4; i++) { const x = i * 128; win(x + 36, 128 + 28, 56, 60, 2, '#ecebe6'); if (i !== 1) win(x + 36, 256 + 28, 56, 60, 2, '#ecebe6'); win(x + 13, 384 + 26, 102, 66, 3, '#e4e4e0'); win(x + 40, 512 + 34, 48, 52, 2, '#e6dcc4'); }
    re(C, ink('36,30,24', 0.4), 164, 256 + 29, 56, 5); bo('#e2ded4', 130, 166, 256 + 32, 52, 96); bo('#6d4b35', 95, 171, 256 + 37, 42, 91); bo('#4a5762', 95, 178, 256 + 44, 28, 28); re(C, ink('30,18,10', 0.5), 178, 256 + 80, 28, 36); re(C, '#d8d2c4', 206, 256 + 82, 4, 6);   // the door: frame, leaf, pane, panel, handle
    for (let i = 0; i < 24; i++) { const x = i * 512 / 24, y = 768; re(C, G(222 + R() * 26), x, y, 22, 128); re(C, G(255), x + 1, y, 3.4, 128); re(C, ink('0,0,0', 0.42), x + 4.4, y, 3.6, 128); }
    for (let i = 0; i < 60; i++) re(C, ink(R() < 0.6 ? '60,42,26' : '255,255,255', 0.04 + R() * 0.09), R() * 512, 768 + R() * 40, 3 + R() * 9, 40 + R() * 80);
    re(C, ink('0,0,0', 0.3), 0, 768 + 124, 512, 3);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 48; i++) { const w = 512 / 48, x = (i + (j % 2) * 0.5) * w, y = 896 + j * 16; re(C, G(196 + R() * 58), x, y, w + 0.4, 16); re(C, ink('0,0,0', 0.2), x, y, 1.4, 16); re(C, ink('0,0,0', 0.4), x, y + 12.6, w + 0.4, 3.4); }
    const a = C.getImageData(0, 0, W, H).data, m = A.getImageData(0, 0, W, H).data, D = new Uint8Array(W * H * 4); for (let i = 0; i < D.length; i += 4) { D[i] = a[i]; D[i + 1] = a[i + 1]; D[i + 2] = a[i + 2]; D[i + 3] = m[i]; }
    const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  function hisMat(out) {
    const t = hisTex(), N = { value: 0 }, m = new THREE.MeshLambertMaterial({ vertexColors: true }), nk = out.nightK;
    (out.ownTex = out.ownTex || []).push(t); out.nightK = (k) => { N.value = k; if (nk) nk(k); };   // (the evening's windows: js/render.js, litWindows)
    m.onBeforeCompile = (sh) => { sh.uniforms.mdHis = { value: t }; sh.uniforms.mdHin = N;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aHi; varying vec2 vHi;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHi = aHi;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D mdHis; uniform float mdHin; varying vec2 vHi;')
        .replace('#include <color_fragment>', 'vec4 hT = texture2D( mdHis, vHi );\ndiffuseColor.rgb *= hT.rgb * mix( vec3( 1.0 ), vColor, hT.a );')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat hH = fract( sin( floor( vHi.x * 4.0 ) * 12.9898 + floor( vHi.y * 8.0 ) * 78.233 ) * 43758.5453 );\ntotalEmissiveRadiance += mdHin * step( 0.45, hH ) * ( 1.0 - smoothstep( 0.05, 0.3, hT.a ) ) * vec3( 1.0, 0.7, 0.36 ) * ( 0.35 + 0.9 * hT.r );');
      if (LK.medeuWarm) LK.medeuWarm(sh); };
    m.customProgramCacheKey = () => 'medeuHise'; return m;
  }

  function hise({ root, out, CR }) {
    const st = { n: 0, doors: 0, flat: 0, gable: 0, sheds: 0, bath: 0, verts: 0 }, BS = new Map(); if (!HIS.length) return st;
    const tn = (c, k) => [c[0] * k, c[1] * k, c[2] * k], mx = (a, b, k) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k), pick = (a, q) => a[Math.min(a.length - 1, Math.floor(q * a.length))];
    const WALL = [[0.86, 0.83, 0.77], [0.83, 0.78, 0.67], [0.79, 0.79, 0.77], [0.85, 0.77, 0.63], [0.77, 0.69, 0.61]], TIMB = [[0.56, 0.42, 0.29], [0.47, 0.35, 0.25], [0.6, 0.49, 0.36]], FOOT = [0.5, 0.48, 0.45], STONE = [[0.62, 0.57, 0.52], [0.55, 0.54, 0.52], [0.66, 0.58, 0.52], [0.5, 0.49, 0.47], [0.58, 0.54, 0.5]], COPE = [0.7, 0.69, 0.66], EAVE = [0.42, 0.33, 0.25];
    const ROOF = (LK.roofs || [[0.3, 0.33, 0.36]]).map((c) => mx(c, [0.36, 0.36, 0.36], c[2] > c[0] + 0.2 ? 0.6 : 0.35));
    HIS.forEach((b, id) => {
      const p = b.pl; if (!p) return; st.n++;
      const { c, s, l, w, pt, gr, y0, yT, nF, fh } = p, U0 = 1 + (id * 7) % 40, key = Math.floor(b.x / 220) + ':' + Math.floor(b.z / 220); if (!BS.has(key)) BS.set(key, new HB());
      const B = BS.get(key), dir = (u, v, y) => [c * u - s * v, y || 0, s * u + c * v], wall = p.wood ? pick(TIMB, p.q2) : pick(WALL, p.q2), roof = pick(ROOF, (p.q * 7.3) % 1), plain = p.wood ? 5 : 0, wins = p.wood ? 4 : p.big ? 3 : 1;
      const SD = [[-l, -w, l, -w, 0, -1], [l, w, -l, w, 0, 1], [-l, w, -l, -w, -1, 0], [l, -w, l, w, 1, 0]], on = (S, t) => [S[0] + (S[2] - S[0]) * t, S[1] + (S[3] - S[1]) * t], len = (S) => Math.hypot(S[2] - S[0], S[3] - S[1]);
      const bx = (u0, u1, v0, v1, ya, yb, col, top, R) => { const r = R || 0, h = Math.min(1, (yb - ya) / 3);   // a closed box in the house's axes
        for (const [ua, va, ub, vb, nu, nv] of [[u0, v0, u1, v0, 0, -1], [u1, v1, u0, v1, 0, 1], [u0, v1, u0, v0, -1, 0], [u1, v0, u1, v1, 1, 0]]) { const n = Math.hypot(ub - ua, vb - va) / 12;
          B.q([pt(ua, va, ya), pt(ub, vb, ya), pt(ub, vb, yb), pt(ua, va, yb)], dir(nu, nv), col, [[U0, HV(r, 1)], [U0 + n, HV(r, 1)], [U0 + n, HV(r, 1 - h)], [U0, HV(r, 1 - h)]]); }
        const uv = [[U0, HV(0, 0)], [U0 + 0.1, HV(0, 0)], [U0 + 0.1, HV(0, 0.5)], [U0, HV(0, 0.5)]], Q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
        B.q(Q.map((a) => pt(a[0], a[1], yb)), [0, 1, 0], top || col, uv); B.q(Q.map((a) => pt(a[0], a[1], ya)), [0, -1, 0], tn(col, 0.7), uv); };
      const by = (S, t, h, d0, d1, ya, yb, col, top, R) => { const a = on(S, t), f = S[5] ? [a[1] + S[5] * d0, a[1] + S[5] * d1] : [a[0] + S[4] * d0, a[0] + S[4] * d1], m = Math.min(f[0], f[1]), M = Math.max(f[0], f[1]);   // a box on a side: its middle at t, half its length h, from d0 to d1 m before the wall
        if (S[5]) bx(a[0] - h, a[0] + h, m, M, ya, yb, col, top, R); else bx(m, M, a[1] - h, a[1] + h, ya, yb, col, top, R); };
      const SUV = [[U0, HV(0, 0.3)], [U0 + 0.1, HV(0, 0.3)], [U0 + 0.1, HV(0, 0.2)], [U0, HV(0, 0.2)]];
      const stones = (ua, va, ub, vb, nu, nv, ya, yb, off) => {   // granite blocks in courses on a wall's face
        const LN = Math.hypot(ub - ua, vb - va), H = yb - ya, nR = Math.max(1, Math.round(H / (LN > 22 ? 0.62 : 0.48))), L0 = LN > 22 ? 1.5 : 0.95, o = dir(nu, nv); if (LN < 0.6 || H < 0.35) return;
        const at = (t, y) => pt(ua + (ub - ua) * t + nu * off, va + (vb - va) * t + nv * off, y), g = 0.025 / LN;
        for (let j = 0; j < nR; j++) { const a = ya + H * j / nR + 0.025, d = ya + H * (j + 1) / nR - 0.025;
          for (let t = 0, i = 0; t < 1 && i < 90; i++) { let t1 = t + L0 * (0.65 + 0.9 * API.rpHash(i * 7 + j * 13 + id, j * 5 + Math.round(ua * 3 + va) + 90)) / LN; if (t1 > 1 - 0.35 / LN) t1 = 1;
            const m = (t + t1) / 2; if (d > gr(ua + (ub - ua) * m + nu * 0.3, va + (vb - va) * m + nv * 0.3) - 0.2) { const c = tn(STONE[(i * 3 + j * 5 + id) % STONE.length], 0.84 + 0.3 * API.rpHash(i + 3, j * 11 + id)); B.q([at(t + g, a), at(t1 - g, a), at(t1 - g, d), at(t + g, d)], o, [tn(c, 0.86), tn(c, 0.86), c, c], SUV); }
            t = t1; } } };
      const e = near(b.x, b.z), tr = e ? [T.px[e.i] - b.x, T.pz[e.i] - b.z] : [0, 0], tl = Math.hypot(tr[0], tr[1]) || 1;
      CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang);
      if (b.bath) { bath(); st.bath++; return; }
      // the door: on the side that looks at the road best, where the ground is near the floor's level
      const bay = (S) => { const N = Math.max(1, Math.round(len(S) / 3)); return { N, m: Math.floor((N - 1) / 2) }; }, mid = (S) => { const { N, m } = bay(S); return (m + 0.5) / N; };
      let dS = null, dB = -9;
      for (const S of SD) { if (len(S) < 2.4) continue; const a = on(S, mid(S)), g = gr(a[0] + S[4] * 1.2, a[1] + S[5] * 1.2); if (Math.abs(g - y0) > 0.95) continue; const n = dir(S[4], S[5]), k = (n[0] * tr[0] + n[2] * tr[1]) / tl + (S[5] ? 0.3 : 0); if (k > dB) { dB = k; dS = S; } }
      for (const S of SD) {
        const LN = len(S), { N, m } = bay(S), n = dir(S[4], S[5]), gs = [0, 0.25, 0.5, 0.75, 1].map((t) => { const a = on(S, t); return gr(a[0] + S[4] * 0.2, a[1] + S[5] * 0.2); }), gx = Math.max(...gs), gm = Math.min(...gs, p.lo);
        const dn = p.shed ? 0 : Math.max(0, Math.min(2, Math.floor((y0 - gx - 0.3) / 3)));   // (storeys below the floor where the ground falls away)
        for (let f = -dn; f < nF; f++) {
          const ya = y0 + f * fh, R = LN < 2.2 || p.shed || gx > ya + 0.85 ? plain : wins, lowest = f === -dn, last = f === nF - 1, hs = [[0, lowest ? 0.78 : 1], ...(lowest ? [[0.18, 1]] : []), ...(last ? [[0.83, 1]] : []), [1, last ? 0.72 : 1]];
          const quad = (t0, t1, r, u0) => { if (t1 - t0 < 0.001) return; const a = on(S, t0), d = on(S, t1), u1 = u0 + (t1 - t0) * N / 4;
            for (let h = 0; h + 1 < hs.length; h++) { const [f0, k0] = hs[h], [f1, k1] = hs[h + 1], v0 = HV(r, 1 - fh / 3 * f0), v1 = HV(r, 1 - fh / 3 * f1), c0 = tn(wall, k0), c1 = tn(wall, k1);
              B.q([pt(a[0], a[1], ya + fh * f0), pt(d[0], d[1], ya + fh * f0), pt(d[0], d[1], ya + fh * f1), pt(a[0], a[1], ya + fh * f1)], n, [c0, c0, c1, c1], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); } };
          if (S === dS && !f) { quad(0, m / N, R, U0); quad(m / N, (m + 1) / N, p.wood ? 5 : 2, U0 + 0.25); quad((m + 1) / N, 1, R, U0 + (m + 1) / 4); }
          else quad(0, 1, R, U0 + (f + 2) * 4);
        }
        const yb = y0 - dn * fh, high = !p.shed && yb - gm > 1.1; by(S, 0.5, LN / 2 + 0.07, -0.05, 0.07, gm - 0.5, yb + 0.02, high ? tn(FOOT, 0.7) : FOOT);
        if (high) { stones(...S, gm - 0.1, yb, 0.1);   // (on a slope: granite blocks, and a storey with windows in the bays where the ground lies a storey lower)
          for (let i = 0; i < N; i++) { const a = on(S, (i + 0.5) / N), A = on(S, i / N), D = on(S, (i + 1) / N), u0 = U0 + 9 + i / 4, o = 0.14; if (LN < 2.2 || yb - gr(a[0] + S[4] * 0.4, a[1] + S[5] * 0.4) < 3.2) continue;
            B.q([pt(A[0] + S[4] * o, A[1] + S[5] * o, yb - 3), pt(D[0] + S[4] * o, D[1] + S[5] * o, yb - 3), pt(D[0] + S[4] * o, D[1] + S[5] * o, yb), pt(A[0] + S[4] * o, A[1] + S[5] * o, yb)], n, tn(wall, 0.9), [[u0, HV(wins, 1)], [u0 + 0.25, HV(wins, 1)], [u0 + 0.25, HV(wins, 0)], [u0, HV(wins, 0)]]); } }
      }
      if (dS) { st.doors++;
        const t = mid(dS), a = on(dS, t), g = gr(a[0] + dS[4] * 1.2, a[1] + dS[5] * 1.2), up = y0 - g, LN = len(dS);
        if (p.wood) by(dS, t, 0.52, 0, 0.08, y0, y0 + 2.1, [0.4, 0.27, 0.18]);
        if (p.big) { by(dS, t, 3, -0.05, 2.6, y0 + 2.72, y0 + 2.98, COPE); for (const k of [-2.6, 2.6]) by(dS, t + k / LN, 0.13, 2.2, 2.46, g - 0.4, y0 + 2.72, STEEL); by(dS, t, 3.2, 0, 2.7, g - 0.5, y0 - 0.02, CONC, CONC_T); }
        else if (!p.shed) by(dS, t, 1.1, -0.05, 1.15, y0 + 2.42, y0 + 2.55, tn(roof, 0.8), roof);
        if (up > 0.1) { const nS = Math.min(6, Math.ceil(up / 0.17)), d0 = p.big ? 2.7 : 0.9, h = p.big ? 3.2 : p.shed ? 0.7 : 1; if (!p.big) by(dS, t, h, 0, d0, g - 0.4, y0 - 0.02, CONC, CONC_T); for (let i = 1; i < nS; i++) by(dS, t, h, d0 + 0.32 * (i - 1), d0 + 0.32 * i, g - 0.4, y0 - 0.02 - up * i / nS, CONC, CONC_T); }
      }
      if (p.flat) { st.flat++; const y1 = yT + 0.55, o = 0.12, i = 0.22;
        bx(-l - o, l + o, -w - o, -w + i, yT - 0.12, y1, wall, COPE); bx(-l - o, l + o, w - i, w + o, yT - 0.12, y1, wall, COPE); bx(-l - o, -l + i, -w + i, w - i, yT - 0.12, y1, wall, COPE); bx(l - i, l + o, -w + i, w - i, yT - 0.12, y1, wall, COPE);
        const su = l * 0.35 * (p.q < 0.5 ? 1 : -1), sv = w * 0.2 * (p.q2 < 0.5 ? 1 : -1); bx(su - 1.9, su + 1.9, sv - 1.4, sv + 1.4, yT, yT + 2.4, wall, [0.4, 0.39, 0.375]); bx(su - 2.05, su + 2.05, sv - 1.55, sv + 1.55, yT + 2.4, yT + 2.55, COPE);
        const nU = Math.max(1, Math.min(6, Math.round(p.area / 260))), rg = API.rng(977 + id * 31);
        for (let k = 0; k < nU; k++) { const u = (rg() - 0.5) * (2 * l - 5), v = (rg() - 0.5) * (2 * w - 4); if (Math.abs(u - su) < 3.4 && Math.abs(v - sv) < 2.9) continue; const a = 0.6 + rg() * 0.5, d = 0.45 + rg() * 0.35, h = 0.8 + rg() * 0.6; bx(u - a, u + a, v - d, v + d, yT + 0.2, yT + 0.2 + h, [0.62, 0.63, 0.62], [0.7, 0.71, 0.7]); bx(u - a + 0.1, u + a - 0.1, v - 0.1, v + 0.1, yT, yT + 0.2, [0.35, 0.35, 0.35]); }
      } else { if (p.shed) st.sheds++; else st.gable++;
        const ov = p.shed ? 0.4 : 0.6, og = p.shed ? 0.3 : 0.45, rise = p.shed ? w * 0.56 : Math.min(b.W, 12) * 0.32, k = rise / w, yR = yT + rise + 0.12, yE = yT - k * ov + 0.12, q1 = Math.hypot(1, k), W1 = w + ov, L1 = l + og, sl = W1 * q1, n = Math.max(1, Math.ceil(sl / 3)), R = p.wood || p.q2 < 0.6 ? 6 : 7;
        for (const g of [-1, 1]) {
          for (let i = 0; i < n; i++) { const a = i / n, d = (i + 1) / n, c0 = tn(roof, 1.05 - 0.13 * a), c1 = tn(roof, 1.05 - 0.13 * d), h = sl / n / 3, ya = yR + (yE - yR) * a, yb = yR + (yE - yR) * d;
            B.q([pt(-L1, g * W1 * a, ya), pt(L1, g * W1 * a, ya), pt(L1, g * W1 * d, yb), pt(-L1, g * W1 * d, yb)], dir(0, g * k / q1, 1 / q1), [c0, c0, c1, c1], [[U0, HV(R, 0)], [U0 + L1 / 6, HV(R, 0)], [U0 + L1 / 6, HV(R, h)], [U0, HV(R, h)]]); }
          B.q([pt(-L1, g * W1, yE - 0.18), pt(L1, g * W1, yE - 0.18), pt(L1, g * W1, yE), pt(-L1, g * W1, yE)], dir(0, g), EAVE, [[U0, HV(0, 0.1)], [U0 + 1, HV(0, 0.1)], [U0 + 1, HV(0, 0)], [U0, HV(0, 0)]]);
          for (const h of [-1, 1]) B.q([pt(h * L1, 0, yR), pt(h * L1, 0, yR - 0.24), pt(h * L1, g * W1, yE - 0.22), pt(h * L1, g * W1, yE)], dir(h, 0), EAVE, [[U0, HV(0, 0)], [U0, HV(0, 0.1)], [U0 + 0.4, HV(0, 0.1)], [U0 + 0.4, HV(0, 0)]]);
          B.q([pt(g * l, -w, yT), pt(g * l, w, yT), pt(g * l, 0, yT + rise)], dir(g, 0), [tn(wall, 0.98), tn(wall, 0.98), tn(wall, 0.8)], [[U0, HV(plain, 1)], [U0 + w / 6, HV(plain, 1)], [U0 + w / 12, HV(plain, Math.max(0, 1 - rise / 3))]]);
        }
        B.q([pt(-L1, -W1, yE - 0.12), pt(L1, -W1, yE - 0.12), pt(L1, W1, yE - 0.12), pt(-L1, W1, yE - 0.12)], [0, -1, 0], tn(EAVE, 0.9), [[U0, HV(5, 0)], [U0 + 1, HV(5, 0)], [U0 + 1, HV(5, 1)], [U0, HV(5, 1)]]);   // (the ceiling under the eaves: it also casts the roof's shadow)
        bx(-L1 - 0.02, L1 + 0.02, -0.17, 0.17, yR - 0.09, yR + 0.05, tn(roof, 0.8));
        if (!p.shed && p.q < 0.8) { const u = l * 0.4 * (p.q2 < 0.5 ? 1 : -1), v = w * 0.35 * (p.q < 0.4 ? 1 : -1); bx(u - 0.38, u + 0.38, v - 0.38, v + 0.38, yR - k * Math.abs(v) - 0.7, yR + 0.65, [0.56, 0.4, 0.32], [0.3, 0.28, 0.27]); bx(u - 0.46, u + 0.46, v - 0.46, v + 0.46, yR + 0.52, yR + 0.64, COPE, [0.32, 0.3, 0.29]); }
      }

      // the open-air hot-spring bath: stone terraces up the slope, a stone-edged pool on each of the three lower ones, a timber cabin on the top one, steps beside them (their layout is an assumption)
      function bath() {
        const C = p.cells, EDGE = [0.64, 0.61, 0.56], WAT = [0.5, 0.64, 0.61], n = 20, uv = [[U0, HV(0, 0.1)], [U0 + 0.05, HV(0, 0.1)], [U0 + 0.05, HV(0, 0.25)], [U0, HV(0, 0.25)]];
        C.forEach((q, k) => { const [u0, u1, v0, v1, y] = q; bx(u0, u1, v0, v1, p.lo - 0.5, y, tn(FOOT, 0.65), CONC_T);
          for (const [ua, va, ub, vb, nu, nv, o] of [[u0, v0, u1, v0, 0, -1, k & 1 ? k - 1 : -1], [u1, v1, u0, v1, 0, 1, k & 1 ? -1 : k + 1], [u0, v1, u0, v0, -1, 0, k - 2], [u1, v0, u1, v1, 1, 0, k + 2 < 6 ? k + 2 : -1]]) {
            const g = o >= 0 ? C[o][4] : gr((ua + ub) / 2 + nu * 0.4, (va + vb) / 2 + nv * 0.4); if (g > y - 0.1) continue; stones(ua, va, ub, vb, nu, nv, o >= 0 ? g : p.lo - 0.2, y, 0.03);
            const e0 = nu ? [Math.min(ua - nu * 0.3, ua + nu * 0.08), Math.max(ua - nu * 0.3, ua + nu * 0.08), v0, v1] : [u0, u1, Math.min(va - nv * 0.3, va + nv * 0.08), Math.max(va - nv * 0.3, va + nv * 0.08)]; bx(e0[0], e0[1], e0[2], e0[3], y - 0.06, y + 0.12, EDGE);
            if (y - g < 0.9) continue; const LN = Math.hypot(ub - ua, vb - va), m = Math.round(LN / 1.6), S = [ua, va, ub, vb, nu, nv]; for (let i = 0; i <= m; i++) by(S, i / m, 0.06, -0.2, -0.08, y, y + 1, TIMB[1]); for (const h of [0.5, 0.94]) by(S, 0.5, LN / 2, -0.18, -0.1, y + h, y + h + 0.09, TIMB[2]); } });
        for (const k of [0, 1, 2]) { const q = C[k], u = (q[0] + q[1]) / 2 + 0.15, v = (q[2] + q[3]) / 2 + (k === 1 ? 0.1 : 0.05), a = l / 3 - 0.95, d = w / 2 - 0.9, y = q[4], yE = y + 0.36, yW = y + 0.2;
          const P = (i, r, h) => { const t = i / n * Math.PI * 2; return pt(u + Math.cos(t) * (a + r), v + Math.sin(t) * (d + r), h); };
          for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * Math.PI * 2, o = dir(Math.cos(t), Math.sin(t)), j = i + 1, col = tn(EDGE, 0.86 + 0.24 * API.rpHash(i, k * 9 + 50)), wa = tn(WAT, 0.94 + 0.1 * API.rpHash(i, 91 + k));
            B.q([P(i, 0.4, y - 0.05), P(j, 0.4, y - 0.05), P(j, 0.4, yE), P(i, 0.4, yE)], o, tn(col, 0.85), uv); B.q([P(i, 0.4, yE), P(j, 0.4, yE), P(j, 0, yE), P(i, 0, yE)], [0, 1, 0], col, uv);
            B.q([P(i, 0, yE), P(j, 0, yE), P(j, 0, y), P(i, 0, y)], [-o[0], 0, -o[2]], tn(col, 0.6), uv); B.q([P(i, 0, yW), P(j, 0, yW), pt(u, v, yW)], [0, 1, 0], [tn(wa, 0.86), tn(wa, 0.86), tn(wa, 1.12)], uv.slice(0, 3)); } }
        { const q = C[5], u0 = q[1] - 3.7, u1 = q[1] - 0.5, v0 = q[3] - 3.9, v1 = q[3] - 0.5, y = q[4]; bx(u0, u1, v0, v1, y, y + 2.4, TIMB[0], TIMB[1], 5); bx(u0 - 0.4, u1 + 0.3, v0 - 0.4, v1 + 0.3, y + 2.4, y + 2.58, tn(ROOF[2] || roof, 0.9), ROOF[2] || roof); bx(u0 - 0.06, u0 + 0.04, (v0 + v1) / 2 - 0.45, (v0 + v1) / 2 + 0.45, y, y + 2, [0.38, 0.26, 0.18]); }
        for (const k of [3, 4]) { const q = C[k], u = (q[0] + q[1]) / 2, v = (q[2] + q[3]) / 2, y = q[4]; bx(u - 0.9, u + 0.9, v - 0.4, v + 0.4, y + 0.68, y + 0.76, TIMB[2]); bx(u - 0.7, u + 0.7, v - 0.08, v + 0.08, y, y + 0.68, TIMB[1]); for (const g of [-0.95, 0.95]) bx(u - 0.9, u + 0.9, v + g - 0.17, v + g + 0.17, y + 0.1, y + 0.46, TIMB[2]); }
        for (let i = 0, m = 24; i < m; i++) { const u0 = -l + 2 * l * i / m, u1 = u0 + 2 * l / m, g = Math.max(gr(u0, -w - 0.2), gr(u1, -w - 0.2), gr(u0, -w - 1.6), gr(u1, -w - 1.6)); bx(u0, u1, -w - 1.6, -w - 0.1, g - 0.7, g + 0.1, tn(EDGE, 0.86), tn(EDGE, i % 2 ? 1 : 0.92)); }
      }
    });
    const mat = hisMat(out); for (const B of BS.values()) { if (!B.I.length) continue; const q = new THREE.Mesh(B.geometry(), mat); q.castShadow = q.receiveShadow = true; q.matrixAutoUpdate = false; root.add(q); st.verts += B.P.length / 3; }
    return st;
  }
})();
