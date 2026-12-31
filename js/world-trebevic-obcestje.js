/* =========================================================================
   WORLD — Trebević, Bosnia and Herzegovina: what stands beside the road (docs/proge/trebevic.md, »Ob cesti«), on top of the pass's own world
   (js/world-trebevic.js; its hooks LOOK.pre and LOOK.extra wrapped, the base hook's own work first): the rest of the old concrete bobsleigh
   track within ~60 m of the road (the base draws only its finish, its double bend and its start), its two ruined start houses, the car
   park by the viewpoint, the shelters, the benches, the waste basket, the guideposts, the information board, the bus stop's pole and the scree by the road. The third phase (the user's choices): a second car park, a footbridge, the rail on the left at 1454-1754 m.
   The third round of the looks: the paths and the steps of the map, the footbridge over the bobsleigh track, the second scree. The roads that meet
   this one are the shared builder's (def.stranske, World.cesta.stranske). Places, widths and surfaces from OpenStreetMap (© OpenStreetMap
   contributors, ODbL 1.0, read through the OpenStreetMap API 21. and 23. 12. 2026; docs/zasluge/trebevic.md; the ids by each list); heights and looks
   are not on the map: plain and generic, no names, letters or signs. Graphics only, into the scenery's chunks (no draw call of its own),
   nothing knockable; the driving, the barriers and the terrain untouched. The trees are kept off the new things only past the corner
   signs' line (bar + 1.6 m)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api, LK = API.PL_LOOK.trebevic;
  if (!LK) return;
  const { box, caGround, ico, vary, rng, parkedCar } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // the bobsleigh track's lines (leisure=track, sport=bobsleigh, abandoned, width=3), x, z in the track's metres; the pieces the base draws
  // (w750719261, w33884014, w33884012) left out. w750719260; w750719264; w33884015 with w750719259; w750424498; w750724748 with
  // w750719263; w33884013; w750679227; w750679231
  const BOB = [
    [-324.9, 850.7, -180.1, 858.2],
    [-243.1, 878.7, -244.8, 877.4, -248.9, 875.4, -253.2, 874.3, -255.7, 874, -259.5, 874, -262.7, 874.5, -266, 875.4, -269.3, 876.2, -273.3, 878.7, -276.4, 881.5, -280.3, 885.2, -283.4, 889.8, -285.5, 894.9, -286.8, 903.4],
    [-232.1, 900.2, -231.8, 897.5, -232.3, 894.7, -233.1, 892.3, -234.3, 889.9, -235.4, 888.1, -237, 885.5, -239.4, 882.4, -241.6, 880, -243.1, 878.7],
    [-232.8, 981.5, -225.3, 980.2, -217.7, 980.6, -212.9, 981.6, -208.2, 983.4, -203.1, 986.4, -199.1, 989.9, -195.3, 994, -191.8, 998.5, -189.3, 1004.3, -177.1, 1048.2, -175.2, 1063, -175.6, 1077.2, -194, 1130.2],
    [-202.4, 1144.5, -198.7, 1130.4, -194.6, 1118.9, -181.9, 1084.9, -179.3, 1077.7, -178.5, 1070.8, -179.7, 1065.9, -183.3, 1061.2, -187.1, 1057.6, -191.4, 1054.3, -197.6, 1051.7, -204.2, 1050.2, -212.3, 1049.5, -217.9, 1049.4, -221.6, 1049.4, -227.2, 1050.6],
    [98.8, 1084, 76.7, 1087.1, 72.6, 1086.6, 69, 1085.2, 65.8, 1083.5, 52.6, 1074.6, 41.1, 1068.4, 34.6, 1066.2, 28.2, 1064.9, 20.7, 1065.6, 14.7, 1067.5, -7, 1081, -42.3, 1100.7, -57, 1108.9, -64, 1113.9, -74.1, 1122.5, -76.8, 1124.2, -79.1, 1125.1, -81.9, 1125.8, -90.7, 1127.9, -105.2, 1131, -115.3, 1133.7, -126.6, 1137.6, -141.6, 1144.8, -146.5, 1148.3, -162.1, 1160.4, -171, 1166.6, -174.8, 1168.7, -179.5, 1171],
    [-42.3, 1100.7, -48.2, 1110.7, -53.4, 1118.8, -58.2, 1126.3, -59.4, 1130.5, -60.9, 1138.5, -60.9, 1149.8],
    [-17.5, 1070.9, -64, 1113.9],
    [172.5, 1064.5, 98.8, 1084],
  ];
  // where the base's narrower pieces (2.3 m) begin: the trough narrows to them over its last metres
  const JOINTS = [[-324.9, 850.7], [98.8, 1084], [-202.4, 1144.5], [-179.5, 1171]];
  // the base's straight pieces (w750719261, w33884012): its boxes stood in steps on a slope and reached inside the road's barrier line, so they are
  // drawn here, by the same trough and the same rule (clear of the barrier)
  const RAVNO = [[-457, 843.1, -446.2, 843.7, -325.2, 849.9], [199.1, 1068.2, 134.3, 1078.3, 118, 1080.9, 98.8, 1083]];
  // the ruined start houses (building=ruins): w750679229, w750679230
  const HOUSES = [
    [-35.8, 1078.4, -31.2, 1074.6, -29.5, 1076.2, -34, 1080.3, -35.8, 1078.4],
    [173.2, 1058.4, 175.5, 1065.3, 186.3, 1062.7, 183.9, 1055.6, 173.2, 1058.4],
  ];
  // the other ruins by the road (building=ruins): the start house w750887236, the cooling plant w750679232, the long one w394926133, the
  // houses w191220710, w191218500, w191218268. The shared builder drew them whole and with roofs: out of its list (LK.pre)
  const RUINS = [
    [-251.9, 980.6, -250.9, 976.5, -248.2, 977.2, -249.3, 981.4, -251.9, 980.6],
    [-470.3, 823.9, -470.4, 834.4, -457.7, 834.7, -453.3, 829.3, -453.4, 824.3, -470.3, 823.9],
    [-519.9, 792.9, -498.6, 796.4, -497.3, 791.4, -452.6, 798.9, -454.6, 812, -521, 800.3, -519.9, 792.9],
    [-468.5, 625.2, -458.6, 619.8, -453.6, 628.8, -463.5, 634.2, -468.5, 625.2],
    [-481.8, 576, -472.6, 579.5, -477.1, 591.3, -486.3, 587.9, -481.8, 576],
    [-465.6, 557.2, -457.1, 560.4, -461.1, 570.8, -469.6, 567.6, -465.6, 557.2],
  ];
  // the car park (amenity=parking, parking=surface): [outline, the parked cars at most]; w33883735, to ~45 m from the road (the strip
  // w759882888 at 1660-1710 m lies on the road's own verge, 2-9 m from its centre line: the verge as it is stands for it)
  const LOTS = [
    [[457, 1008.2, 463.4, 1020.5, 465.4, 1042.6, 444.9, 1044, 427.5, 1027.5, 436, 1017], 3],
  ];
  // the car park at the end of the side road at 1492 m (w419650395, amenity=parking, parking=surface, no surface on the map; read 23. 12. 2026):
  // its mapped outline, gravel as the side road to it, no lines and no cars (the user's choice, the third phase). Kept apart from LOTS and
  // its room (o.exclPush) taken after all the others', so the first car park's cars stay where they were
  const LOT2 = [-466.5, 817.7, -477.3, 827.1, -480.2, 829.3, -483.6, 834.1, -491.3, 835.8, -498.4, 838.6, -507.3, 834, -520.1, 827.5, -523.1, 825.3, -527.4, 822.2, -543.3, 803.9];
  // the footbridge by the road at 1722-1746 m (w1237636898, highway=footway, bridge=yes, layer=1; no width, height or material on the map): its two
  // ends. On the map it lies 7-8 m from the road's centre line, inside the line the cars are held at (11.6-13.4 m there), so it is drawn
  // behind that line (BRV_OFF from it to the deck's middle), ~5 m further from the road than mapped. ESTIMATES, not from any source: the
  // width BRV_W, the deck BRV_H above the ground, the timber, the railing BRV_RAIL high, the supports
  const BRV = [-180.1, 858.2, -154.6, 862.7], BRV_OFF = 2.2, BRV_W = 1.6, BRV_H = 0.8, BRV_RAIL = 1.05, BRV_N = 12;
  // the steel rail on the line the cars are held at, on the left at 1454-1754 m (samples 806-956), where the shared builder draws none (no
  // bend's outside, no drop): the user's choice (the third phase), so that the line shows. Graphics only: T.bl is not touched
  const FENCE = [806, 956, -1];
  // the small things: n-type nodes [what, x, z, side (0: the nearest)]
  const ITEMS = [
    ['post', -419.5, 746.2], ['post', -246, 850.6], ['post', -184.9, 1160.7],
    ['bench', -418.3, 752.6], ['bench', -197.4, 1183.9], ['bench', 261.5, 1018.9, -1], ['basket', 263.4, 1018.4, -1], ['klop', 297.6, 1041.2],
    ['bench', 433.2, 1006.9], ['klop', 914.8, 981.1], ['shelter', 468.3, 1036.2], ['shelter', 488.5, 1019.8], ['stop', 474.5, 996.1, -1], ['board', 1295.1, 1063.6],
  ];
  // two guideposts and three benches more (read 23. 12. 2026): n7098591533, n7098520377; n13245686951, n13245686950, n13245686949. Added after the
  // others and without room of their own (o.exclPush), so the trees, the animals and the first ones stay where they were
  const ITEMS2 = [
    ['post', -502, 657.5], ['post', -466.1, 738.1], ['bench', -498.4, 661.5], ['bench', -444.4, 720.8], ['bench', -488.3, 744.9],
  ];
  // the scree by the road at 2543-2619 m (natural=scree), w750888612
  const SCREE = [[200.9, 1063.1, 199, 1069.1, 187.4, 1065.7, 224.7, 1036, 254.1, 1025.8, 208.3, 1065.8]];
  // the second scree (natural=scree), w750679228, between two legs of the road ~62 m from it: only coloured ground and stones, no mesh of its own
  const SCREE2 = [-257.7, 988.3, -244.4, 947.5, -241.6, 973.5, -243.9, 981.4, -257.7, 988.3];
  // the paths and the steps of the map near the road (highway=path, footway, steps; read 25. 12. 2026): [way, what it is laid with, half its width,
  // its line]. Z trodden earth (no surface on the map, or surface=dirt, unpaved), M gravel (gravel), A old asphalt (asphalt), B concrete (concrete),
  // S steps (highway=steps). The widths are ESTIMATES but for w1424470514 (width=1.25); the looks plain, no signs. Left out: what the map leads along the bobsleigh
  // track's own floor or over the drawn footbridge (w1105903015, w1105903016)
  const POTI = [
    ['w1088012662', 'Z', 0.5, [-110.6, 179.2, -88.7, 177.7, -74.5, 172.9, -57, 160, -45.2, 146.3, -32.8, 127.8, -25, 113.2, -18.7, 102, -6.3, 93.3]],
    ['w1088012664', 'Z', 0.45, [-110.6, 179.2, -99.3, 183.7, -90.2, 190.4, -83.7, 193.6, -74.5, 195.3, -63.6, 195.3, -57.1, 196.2, -49.1, 199.2, -35.9, 206, -29.8, 205.8]],
    ['w1088012659', 'Z', 0.45, [-183, 335.4, -174.8, 330.6, -165.1, 324.6, -155.5, 319.4, -148.1, 313.8, -143.1, 308, -139.6, 299.6, -140.8, 289.5, -143.2, 278.3, -143.8, 272.7]],
    ['w460911302', 'Z', 0.45, [-502.4, 596.3, -488.7, 596.5, -480.1, 595.1, -470.3, 585.3, -436.3, 546.8]],
    ['w460911300', 'Z', 0.45, [-453.7, 789.8, -452.9, 807.1, -451.9, 822.6, -451.6, 833.2, -448.5, 836.3, -443.7, 837.8, -438, 837.8, -435.4, 838]],
    ['w759882891', 'Z', 0.45, [-276.6, 765, -272.4, 775, -270.7, 782.7, -270.6, 791.5, -272, 799.3, -270.9, 805.3, -267.1, 815, -264, 824, -258.2, 834.3, -248.9, 847.6]],
    ['w1443462196', 'Z', 0.45, [-232.6, 914.2, -176.1, 933.2]],
    ['w1443462185', 'Z', 0.45, [-211.9, 1052, -211.8, 1047.7, -219, 1047.3, -224.3, 1047.1, -233.1, 1048.9, -238.7, 1051, -258.9, 1052.2]],
    ['w1443462187', 'A', 0.7, [-199.9, 1053.5, -206.8, 1052.4, -211.9, 1052]],
    ['w1443462184', 'A', 0.7, [-193.3, 1172.1, -200, 1166.8, -204.7, 1157.4, -205.5, 1145.1, -199.6, 1127.6, -192.8, 1106.8, -182.2, 1079.9, -180.5, 1070.2, -183.1, 1065.3, -187.3, 1060, -196.1, 1055.1]],
    ['w956161870', 'A', 0.8, [-68.9, 1140.4, -84.9, 1140.4, -103.4, 1142.6, -120.2, 1145.1, -136.6, 1152.9, -149.5, 1164.9, -160.7, 1173.5, -177.7, 1185.9]],
    ['w956161868', 'A', 0.8, [400.2, 1053.5, 389.3, 1052.2, 372.5, 1046.4, 350.8, 1041, 325.8, 1037.7, 319.5, 1038.4, 311.4, 1040.2, 295.7, 1045.7, 276.4, 1056.5, 250.1, 1067.7, 227.7, 1075, 207.4, 1084.5, 182, 1092.6, 151.6, 1091.6, 145.8, 1091.3, 122.1, 1094.4, 101, 1098.7, 62.6, 1092.2, 43.6, 1079.3, 24.2, 1074.1, 7.8, 1081, -9, 1090.9, -24.1, 1102.1, -40.5, 1119.3, -55.5, 1135.2]],
    ['w759882889', 'M', 0.8, [-177.7, 1185.9, -179.3, 1196, -175.8, 1207.1, -166.9, 1220.6, -158.4, 1230.1]],
    ['w1558924830', 'A', 0.8, [181, 1084.1, 164.5, 1087.2, 155.6, 1089.6, 151.6, 1091.6]],
    ['w1558924831', 'B', 0.8, [162.9, 1080.4, 179.5, 1077.5, 198.7, 1074.1]],
    ['w305847667', 'Z', 0.45, [695.8, 1050, 713.4, 1054.9, 722.9, 1055, 732.5, 1047, 734.1, 1045.7, 739.6, 1038.6]],
    ['w1424470514', 'A', 0.625, [1239.2, 1092.3, 1217.1, 1099.7, 1204.3, 1105.1, 1193.2, 1109.6, 1175.3, 1110.2, 1158.8, 1109, 1147.4, 1113.9, 1136.3, 1114.7, 1115, 1124.1, 1100.8, 1126.9, 1091.4, 1126.6, 1080.9, 1126.4, 1052.1, 1132.9]],
    ['w1059805591', 'Z', 0.6, [1303.3, 1060.3, 1292, 1075.9, 1255.6, 1088.8, 1239.2, 1092.3]],
    ['w751161934', 'A', 1.1, [1502.9, 1670.3, 1471.9, 1652.7, 1460.2, 1642.8, 1448.8, 1623.1, 1444, 1608, 1440.6, 1586.1, 1440.6, 1559.8, 1450.9, 1532.7, 1455.7, 1523.7, 1455.3, 1512.5, 1450.1, 1489.7, 1449.2, 1458.7, 1448.4, 1428.2, 1446.6, 1404.9, 1440.6, 1391.2, 1429.4, 1375.7, 1424.6, 1369.7, 1412.7, 1361]],
    ['w482303003', 'Z', 0.45, [-436.3, 851.2, -437, 852.5, -440, 861.9, -445.3, 870, -447.6, 888.2, -450.5, 903, -437.7, 912.9, -423.2, 925.6, -407.5, 934.7, -385.7, 938.7, -371.9, 940.2, -361.7, 943.1, -344.6, 949.7, -327.2, 956.6, -314.9, 959.9, -301.1, 958.6, -293.1, 949.1, -290.8, 935.3, -290.1, 904.4, -289.2, 893.7]],
    ['w1443462194', 'Z', 0.45, [-255.1, 875.7, -254.8, 871.9, -264.5, 872.3, -273.2, 874.3, -281.3, 878.6, -286.6, 886.1, -289.2, 893.7]],
    ['w1105903573', 'Z', 0.45, [-436.3, 851.2, -443.4, 847.7, -444.2, 844.5]],
    ['w759882890', 'S', 0.7, [-186.4, 1149, -187.9, 1159.8, -188.4, 1170.3, -186.9, 1177.3, -183.5, 1182.2, -177.7, 1185.9]],
    ['w1443462186', 'S', 0.7, [-199.9, 1053.5, -196.1, 1055.1]],
    ['w956161869', 'S', 0.8, [-55.5, 1135.2, -68.9, 1140.4]],
    ['w1558924832', 'S', 0.8, [162.9, 1080.4, 164.5, 1087.2]],
    ['w1558924833', 'S', 0.8, [179.5, 1077.5, 181, 1084.1]],
    ['w1558924835', 'S', 0.8, [198.7, 1074.1, 201.7, 1068.4]],
    ['w1380339839', 'S', 0.6, [1339, 1645.3, 1348.6, 1638.5, 1353.1, 1628.3, 1353.1, 1618.2, 1353.4, 1607.7, 1357, 1607.3, 1364.3, 1617.1, 1370.4, 1618.4, 1378.1, 1612.8, 1384, 1609.1, 1394.5, 1605.2]],
  ];
  // the paths and the street the first reading left out (read 26. 12. 2026), as POTI and with draws of chance of their own; the street (highway=residential,
  // no surface on the map) as old asphalt, its width an ESTIMATE
  const POTI2 = [
    ['w1038805943', 'A', 1.5, [51.7, 35.1, 62.9, 57.4, 64.7, 72.6, 65, 93.9, 65, 107.7, 66, 120.4, 68.6, 129.5, 77.5, 138.5]],
    ['w1088012661', 'M', 1.1, [0.1, 149.7, 1.8, 134.2, 0, 118.1, -6.3, 93.3]],
    ['w394429969', 'M', 0.5, [-531.6, 540.4, -520.9, 538.2, -518.4, 540.9, -514.7, 547.8, -511.7, 589.9, -512.1, 604.5, -510.3, 617.4, -506.5, 644.4, -498.1, 656.4]],
    ['w419641998', 'Z', 0.45, [-510.3, 617.4, -502.3, 596.3, -496.5, 580.7, -486.4, 556.1]],
    ['w460911301', 'Z', 0.45, [-464.8, 744.4, -470.9, 733.2, -475.5, 718.7, -489.1, 702.9, -501.3, 687.6, -504.9, 677.8, -504.4, 667, -498.1, 656.4]],
    ['w1443462195', 'Z', 0.45, [-254.8, 871.9, -247.7, 873.4, -238, 878.6, -232, 886.4, -228.5, 893.8, -229.6, 904.8, -232.6, 914.2, -241.6, 941.7]],
    ['w1558887760', 'A', 0.7, [453.2, 1033.7, 441.6, 1047.7, 433.5, 1052.6, 424.9, 1056.6]],
    ['w611057065', 'Z', 0.45, [734.7, 1061.6, 744.6, 1058.7, 749.8, 1050.9, 747.6, 1046.2, 739.6, 1038.6]],
  ];
  // the footbridge over the straight of the bobsleigh track at 1478 m (w482303004, bridge=yes, surface=paved, width=3) with its two flights of steps
  // (w1443462198, w1443462197, width=3): the four ends in a row. ESTIMATES: the deck MOST_H above the ground, the steps' number, the railing
  const MOST = [-435.4, 838, -435.6, 840, -436.1, 849, -436.3, 851.2], MOST_H = 1.75, MOST_W = 1.5, MOST_N = 9;
  const STONE = [0.5, 0.49, 0.45];
  const CONC = [0.6, 0.6, 0.57], CONC_T = [0.68, 0.68, 0.64], MOSS = [0.4, 0.44, 0.3], LEAF = [0.33, 0.31, 0.23], WOOD = [0.5, 0.36, 0.22], WOOD_T = [0.58, 0.43, 0.28];
  const STEEL = [0.6, 0.61, 0.6], PANEL = [0.9, 0.9, 0.86], ROOF = [0.42, 0.32, 0.24], GRAVEL = [0.53, 0.51, 0.45];
  const STEP = 2.5, WIDE = 1.5, NARROW = 1.16, SIGN_LINE = 1.6, FAR = 60;

  // the nearest place on the road: its index, the side, the distance from the centre line, the barrier's line there
  function near(x, z) {
    let b = 1e18, i = 0; for (let k = 0; k < T.N; k++) { const dx = T.px[k] - x, dz = T.pz[k] - z, d = dx * dx + dz * dz; if (d < b) { b = d; i = k; } }
    const sd = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1;
    return { i, sd, d: Math.sqrt(b), bar: sd > 0 ? T.br[i] : T.bl[i] };
  }
  const beside = (i, sd, o) => [T.px[i] + T.nx[i] * sd * o, T.pz[i] + T.nz[i] * sd * o];
  // a small thing's place: OpenStreetMap's, or 0.9 m behind the barrier where that lies inside it (side: the side of the road it is on): [x, z, the road's nearest place, the side]
  function place(x0, z0, side) {
    const q = near(x0, z0), sd = side || q.sd, bar = sd > 0 ? T.br[q.i] : T.bl[q.i], off = Math.max(q.d * (sd === q.sd ? 1 : 0), bar + 0.9), [x, z] = off > q.d + 0.01 || sd !== q.sd ? beside(q.i, sd, off) : [x0, z0];
    return [x, z, q, sd];
  }

  // the bobsleigh track's stretches clear of the road: runs of points about STEP apart, each { x, z, tx, tz, k (the curvature), w (half the width) }
  function runs(LL) {
    const out = [];
    for (const L of LL) {
      const P = [];
      for (let k = 0; k + 3 < L.length; k += 2) { const dx = L[k + 2] - L[k], dz = L[k + 3] - L[k + 1], n = Math.max(1, Math.round(Math.hypot(dx, dz) / STEP));
        for (let q = 0; q < n; q++) P.push({ x: L[k] + dx * q / n, z: L[k + 1] + dz * q / n }); }
      P.push({ x: L[L.length - 2], z: L[L.length - 1] });
      const M = P.length - 1;
      P.forEach((p, k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(M, k + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l;
        const c = P[Math.max(0, k - 3)], d = P[Math.min(M, k + 3)], u = Math.hypot(p.x - c.x, p.z - c.z), v = Math.hypot(d.x - p.x, d.z - p.z);
        p.k = u > 1 && v > 1 ? Math.asin(Math.max(-1, Math.min(1, ((p.x - c.x) * (d.z - p.z) - (p.z - c.z) * (d.x - p.x)) / (u * v)))) / ((u + v) / 2) : 0;
        const j = Math.min(...JOINTS.map(([x, z], q) => q < 2 ? 1e9 : Math.hypot(p.x - x, p.z - z))); p.w = NARROW + (WIDE - NARROW) * Math.min(1, j / 6); });
      let run = [];
      for (const p of P) { const n = near(p.x, p.z); if (n.d > n.bar + 0.9 + p.w && n.d < FAR) run.push(p); else { if (run.length > 2) out.push(run); run = []; } }
      if (run.length > 2) out.push(run);
    }
    return out;
  }

  // the footbridge's middle line, BRV_N pieces: its mapped ends moved out behind the barrier's line, the whole moved further out where a place between them would lie nearer
  function brvLine() {
    const E = [0, 2].map((k) => { const q = near(BRV[k], BRV[k + 1]), [x, z] = beside(q.i, q.sd, Math.max(q.d, q.bar + BRV_OFF)); return { x, z, q }; });
    const at = (t, e) => [E[0].x + (E[1].x - E[0].x) * t + e[0], E[0].z + (E[1].z - E[0].z) * t + e[1]]; let e = [0, 0];
    for (let r = 0; r < 4; r++) { let lack = 0, m = null; for (let k = 0; k <= BRV_N; k++) { const [x, z] = at(k / BRV_N, e), q = near(x, z); if (q.bar + BRV_OFF - q.d > lack) { lack = q.bar + BRV_OFF - q.d; m = q; } }
      if (!m) break; e = [e[0] + T.nx[m.i] * m.sd * (lack + 0.05), e[1] + T.nz[m.i] * m.sd * (lack + 0.05)]; }
    const P = []; for (let k = 0; k <= BRV_N; k++) { const [x, z] = at(k / BRV_N, e); P.push({ x, z }); }
    return P;
  }
  let RUNS = [], RAVNI = [], BRVP = null, MATV = null, POTG = null;   // (MATV: the scenery's material; POTG: the paths' own meshes until fold() below)
  const pre0 = LK.pre, extra0 = LK.extra;
  LK.pre = function (o) {
    if (pre0) pre0(o);
    LK.obMesta = null; LK.zlebRavno = LK.obcestje !== false;
    if (LK.obcestje === false) return;   // (the tests' switch: the world without this file)
    RUNS = runs(BOB); RAVNI = runs(RAVNO);
    if (LK.gozd !== false) for (let k = o.blds.length - 1; k >= 0; k--) if ([...HOUSES, ...RUINS].some(H => inside(H, o.blds[k].x, o.blds[k].z))) o.blds.splice(k, 1);
    // where the small things will stand, [x, z, r]: the race day's bales, tape and marshals keep off them (js/world-trebevic-dan.js)
    LK.obMesta = [...ITEMS, ...ITEMS2].map(([what, x0, z0, side]) => { const [x, z] = place(x0, z0, side); return [x, z, what === 'shelter' ? 2.6 : what === 'bench' || what === 'stop' ? 1.1 : 0.6]; });
    const keep = (x, z, r) => { const n = near(x, z); if (n.d - r > n.bar + SIGN_LINE) o.exclPush(x, z, r); };
    for (const run of RUNS) run.forEach((p, k) => { if (k % 2 === 0 && !JOINTS.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < 8)) keep(p.x, p.z, 2.6); });
    if (LK.gozd !== false) for (const H of RUINS) { const [x0, z0, x1, z1] = bounds(H); for (let x = x0 + 2; x < x1; x += 4) for (let z = z0 + 2; z < z1; z += 4) if (inside(H, x, z)) keep(x, z, 3); }
    for (const H of HOUSES) for (let k = 0; k + 3 < H.length; k += 2) keep((H[k] + H[k + 2]) / 2, (H[k + 1] + H[k + 3]) / 2, 3.5);
    for (const [L] of LOTS) { const [x0, z0, x1, z1] = bounds(L); for (let x = x0 + 2; x < x1; x += 4) for (let z = z0 + 2; z < z1; z += 4) if (inside(L, x, z)) keep(x, z, 3); }
    for (const [what, x, z] of ITEMS) keep(x, z, what === 'shelter' ? 4 : 1.6);
    BRVP = LK.brv === false ? null : brvLine();
    if (BRVP) for (const p of BRVP) { LK.obMesta.push([p.x, p.z, BRV_W / 2 + 0.4]); keep(p.x, p.z, 0.55); const q = near(p.x, p.z), [x, z] = beside(q.i, q.sd, q.d + 1); keep(x, z, 1.4); }
    if (LK.lot2 !== false) { const [x0, z0, x1, z1] = bounds(LOT2); for (let x = x0 + 1.5; x < x1; x += 3) for (let z = z0 + 1.5; z < z1; z += 3) if (inside(LOT2, x, z)) keep(x, z, 2.4); }   // (no tree or bush on the gravel)
  };

  const bounds = (L) => { const X = L.filter((v, k) => k % 2 === 0), Z = L.filter((v, k) => k % 2 === 1); return [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]; };
  function inside(L, x, z) { let c = false; for (let a = 0, b = L.length - 2; a < L.length; b = a, a += 2) if ((L[a + 1] > z) !== (L[b + 1] > z) && x < (L[b] - L[a]) * (z - L[a + 1]) / (L[b + 1] - L[a + 1]) + L[a]) c = !c; return c; }
  // an outline cut to one half plane: axis 0 x or 1 z, the side q (+1 keeps what lies above v)
  function cut(P, ax, v, q) { const O = []; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], da = (a[ax] - v) * q, db = (b[ax] - v) * q;
    if (da >= 0) O.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return O; }

  // the same by any field f(x, z): what lies above 0 is kept
  function cutF(P, f) { const O = []; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], da = f(a[0], a[1]), db = f(b[0], b[1]);
    if (da >= 0) O.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return O; }

  // the trough: its floor, the two walls rounded into it (the outer one of a bend higher), their outer faces down into the ground
  // a nearly flat quad (its two triangles within ~6 degrees) with one normal: four points once welded, not six; any other as quadO makes it
  function flat(g, a, b, c, d, col, inside) {
    const nor = (p, q, r) => { const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...n) || 1; return n.map(v => v / l); };
    const m = nor(a, b, c), k = nor(a, c, d); if (m[0] * k[0] + m[1] * k[1] + m[2] * k[2] < 0.995) { g.quadO(a, b, c, d, col, inside); return; }
    let n = m.map((v, i) => v + k[i]); const e = (n[0] * (a[0] + c[0] - 2 * inside[0]) + n[1] * (a[1] + c[1] - 2 * inside[1]) + n[2] * (a[2] + c[2] - 2 * inside[2]) < 0 ? -1 : 1) / Math.hypot(...n); n = n.map(v => v * e);
    g.triON(a, b, c, n, n, n, inside, col); g.triON(a, c, d, n, n, n, inside, col);
  }
  function trough(scen, run, R) {
    const S = run.map((p) => { const nx = -p.tz, nz = p.tx, G = (o) => caGround(p.x + nx * o, p.z + nz * o); return { nx, nz, f: Math.max(G(0), G(p.w * 0.6), G(-p.w * 0.6)) + 0.08, gl: G(-p.w), gr: G(p.w) }; });
    const fl = S.map((s, k) => { let a = 0, n = 0; for (let q = Math.max(0, k - 2); q <= Math.min(S.length - 1, k + 2); q++) { a += S[q].f; n++; } return Math.max(s.f, a / n); });   // (level along, never under the ground)
    const kk = run.map((p, k) => { let a = 0, n = 0; for (let q = Math.max(0, k - 2); q <= Math.min(run.length - 1, k + 2); q++) { a += run[q].k; n++; } return a / n; });
    const rows = run.map((p, k) => { const s = S[k], y = fl[k], w = p.w, up = Math.min(1.5, Math.abs(kk[k]) * 28), hl = 0.95 + (kk[k] > 0 ? up : 0), hr = 0.95 + (kk[k] < 0 ? up : 0);
      const at = (o, h) => [p.x + s.nx * o, h, p.z + s.nz * o];   // (a bend to the right, k > 0: its outer wall is the left one)
      return [at(-w, Math.min(s.gl, y) - 0.4), at(-w, y + hl), at(-w + 0.22, y + hl), at(-w + 0.36, y + 0.32), at(-w + 0.66, y), at(w - 0.66, y), at(w - 0.36, y + 0.32), at(w - 0.22, y + hr), at(w, y + hr), at(w, Math.min(s.gr, y) - 0.4)]; });
    // the ends in the open: the walls come down over the last ~7 m, each at its own pace, the floor sinks into the soil. A clean cut only where something
    // goes on from there (another stretch, the double bend, a start house)
    const Z = rng(LK.seed + 140 + rows.length + Math.round(Math.abs(run[0].x))), N = rows.length, soil = run.map(() => 0), open = [0, N - 1].map((k) => !goesOn(run, run[k]));
    [0, N - 1].forEach((k0, e) => { if (!open[e]) return; const E = Math.min(3, Math.floor((N - 1) / 2));
      for (let d = 0; d < E; d++) { const k = e ? k0 - d : d, A = rows[k], y = fl[k], base = d / E, fa = [0, 5].map(() => Math.min(1, base * 0.9 + 0.1 + Z() * 0.3)), sink = 0.34 * (1 - base); soil[k] = 1 - base;
        for (let q = 1; q < 9; q++) { const f = fa[q < 5 ? 0 : 1]; A[q][1] = y - sink + (A[q][1] - y) * f; } } });
    // the faces: each row of points has tones of its own (the foot damp and mossy, the top washed out, the moss in long patches that come and go) and one normal
    // for the two pieces that meet there, so the wall runs on without a seam and its points are shared
    const wave = (f0) => { const a = Z() * 6.3, b = Z() * 6.3; return (k) => 0.5 + 0.3 * Math.sin(k * f0 + a) + 0.2 * Math.sin(k * f0 * 2.7 + b); }, mossL = wave(0.31), mossR = wave(0.27), stain = wave(0.9), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const nrm = [[-1, 0], [0, 1], [1, 0.2], [1, 1], [0, 1], [-1, 1], [-1, 0.2], [0, 1], [1, 0]];   // (each face's outward way: across, up)
    const tone = rows.map((A, k) => { const G = API.plGCol(run[k].x, run[k].z), t = 0.9 + 0.12 * stain(k) + (Z() - 0.5) * 0.06, ml = Math.max(0, mossL(k) - 0.35), mr = Math.max(0, mossR(k) - 0.35);
      const c = (v, f, m) => mix(mix(v, MOSS, Math.min(0.85, m)).map(q => q * t * f), G, soil[k] * 0.6);
      return [[c(CONC, 0.5, 0.45 + ml), c(CONC, 0.92, ml * 0.9)], [c(CONC_T, 0.98, ml), c(CONC_T, 0.94, ml * 0.8)], [c(CONC_T, 0.94, ml * 0.7), c(CONC, 0.8, 0.1)], [c(CONC, 0.8, 0.1), c(LEAF, 1.1, 0.1)], [c(LEAF, 1, 0), c(LEAF, 1.06, 0.15)],
        [c(LEAF, 1.1, 0.1), c(CONC, 0.8, 0.1)], [c(CONC, 0.8, 0.1), c(CONC_T, 0.94, mr * 0.7)], [c(CONC_T, 0.94, mr * 0.8), c(CONC_T, 0.98, mr)], [c(CONC, 0.92, mr * 0.9), c(CONC, 0.5, 0.45 + mr)]]; });
    const face = rows.map((A, k) => { const a = rows[Math.max(0, k - 1)], b = rows[Math.min(N - 1, k + 1)], s = S[k];
      return nrm.map(([o, u], j) => { const e = A[j + 1].map((v, i) => v - A[j][i]), t = b[j].map((v, i) => v - a[j][i] + b[j + 1][i] - a[j + 1][i]), n = [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]], l = (n[0] * s.nx * o + n[1] * u + n[2] * s.nz * o < 0 ? -1 : 1) * (Math.hypot(...n) || 1); return n.map(v => v / l); }); });
    // (the last metres of a stretch go into the chunk it comes from: an end just over a chunk's border would be a mesh, a draw call, of its own)
    const far = (e) => (p) => Math.hypot(p.x - e.x, p.z - e.z) >= 12, ends = [[run[0], run.find(far(run[0]))], [run[N - 1], run.slice().reverse().find(far(run[N - 1]))]];
    const kos = (x, z) => { for (const [e, q] of ends) if (q && Math.hypot(x - e.x, z - e.z) < 10) return scen.get(q.x, q.z); return scen.get(x, z); };
    for (let k = 0; k + 1 < N; k++) {
      const A = rows[k], B = rows[k + 1], p = run[k], s = S[k], g = kos(p.x, p.z); R();
      for (let j = 0; j < 9; j++) { vary(CONC, R, 0.05);   // (the draws of chance of the plain blocks it was kept: what is placed after it stays)
        const a = A[j], b = A[j + 1], c = B[j + 1], d = B[j], [o, u] = nrm[j], m = [(a[0] + c[0]) / 2 - s.nx * o, (a[1] + c[1]) / 2 - u, (a[2] + c[2]) / 2 - s.nz * o], F = face[k][j], H = face[k + 1][j], K = tone[k][j], M = tone[k + 1][j];
        g.triON(a, b, c, F, F, H, m, K[0], K[1], M[1]); g.triON(a, c, d, F, H, H, m, K[0], M[1], M[0]); }
    }
    if (LK.gozd !== false) { const Q = rng(LK.seed + 74 + rows.length); for (let k = 0; k + 1 < rows.length; k++) { const A = rows[k], B = rows[k + 1], p = run[k], g = kos(p.x, p.z), eye = [p.x, A[4][1] + 1, p.z];
      API.trebevicGrafit(g, A[3], A[2], B[2], B[3], Q, eye); API.trebevicGrafit(g, A[6], A[7], B[7], B[6], Q, eye); } }
    for (const [k, q, e] of [[0, -1, 0], [N - 1, 1, 1]]) {   // (the cut ends)
      const A = rows[k], p = run[k], g = kos(p.x, p.z), y = Math.min(A[0][1], A[9][1]), C = tone[k];
      for (let j = 1; j < 8; j++) { const a = A[j], b = A[j + 1], col = mix(C[j][0], C[j][1], 0.5).map(v => v * 0.8); g.quadO(a, b, [b[0], y, b[2]], [a[0], y, a[2]], col, [(a[0] + b[0]) / 2 - p.tx * q, ((a[1] + b[1]) / 2 + y) / 2, (a[2] + b[2]) / 2 - p.tz * q]); }
      if (open[e]) for (let w = 0; w < 3; w++) { const u = (Z() - 0.5) * 2.6 * p.w, v = q * (Z() * 3.2 - 1.6), r = 0.16 + Z() * 0.26, x = p.x + S[k].nx * u + p.tx * v, z = p.z + S[k].nz * u + p.tz * v, n = near(x, z); if (n.d < n.bar + 0.8) continue;
        ico(kos(x, z), x, caGround(x, z) + r * 0.15, z, r, 0.6, vary(w % 2 ? CONC.map(c => c * 0.8) : mix(CONC, MOSS, 0.6).map(c => c * 0.75), Z, 0.1), Z, 0.4); }   // (what broke off)
    }
  }
  // does the old track (or a start house) go on within ~5 m of this end of a stretch?
  const goesOn = (run, p) => [...RUNS, ...RAVNI].some(r => r !== run && r.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 5)) || JOINTS.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 6)
    || HOUSES.some(H => H.some((x, k) => k % 2 === 0 && Math.hypot(x - p.x, H[k + 1] - p.z) < 5));

  // a ruin without its roof: masonry broken off in steps, piers between the gaps where its windows and doors were, half a metre thick, the plaster off it in places on
  // both sides (ESTIMATES: the map has the outlines and building=ruins alone), rubble and young growth inside.
  // The game's verge is wider than the real one: what of an outline reaches over the barrier's line has fallen
  function ruin(scen, H, st, WALL = [0.6, 0.55, 0.46]) {
    const R = rng(LK.seed + 75 + Math.round(H[0])), X = bounds(H), c = [(X[0] + X[2]) / 2, (X[1] + X[3]) / 2];
    const TH = 0.5, BARE = [0.42, 0.29, 0.21], MID = 0.85, foot = (v) => v.map((t, i) => t * 0.42 + MOSS[i] * 0.12);
    // (a wall's face is three rows of points, each with a tone of its own: damp and dark at the foot, washed out or bare in the middle, dark and mossy along the
    // broken top. One exact normal a face, so its points are shared once welded; only the top row is each piece's own: the steps)
    for (let k = 0; k + 3 < H.length; k += 2) {
      const dx = H[k + 2] - H[k], dz = H[k + 3] - H[k + 1], l = Math.hypot(dx, dz); let nx = -dz / l, nz = dx / l; if ((c[0] - H[k]) * nx + (c[1] - H[k + 1]) * nz < 0) { nx = -nx; nz = -nz; }   // (n: inwards)
      // the pieces along the wall: a pier, a gap (a window down to its sill, a door, a piece come down), a pier ...
      const W = []; for (let u = 0, gap = false; u < l; gap = !gap) W.push([u += gap ? 1 + R() * 0.7 : 1.7 + R() * 1.6, gap]);
      if (W.length > 1 && (l < 3 || W[W.length - 1][1])) W.pop(); const f = l / W[W.length - 1][0], n = W.length;
      const at = (u) => { const x = H[k] + dx * u, z = H[k + 1] + dz * u; return { x, z, g: caGround(x, z), c: [foot(vary(WALL, R, 0.12)), vary(R() < 0.3 ? BARE : WALL, R, 0.14)], ok: API.clearance(x, z) > 1.2 }; };
      const Q = [at(0), ...W.map(w => at(Math.min(1, w[0] * f / l)))]; let h = 1.9 + R() * 1.3; for (const q of Q) if (q.ok) st.places.push([q.x, q.z, 0.5]);
      const Y = W.map(([, gap], q) => { if (gap) { const y = R() < 0.2 ? 0.3 : MID + 0.05 + R() * 0.2; return [y, y]; } h = Math.max(1.3, Math.min(3.4, h + (R() - 0.5) * 1.8)); if (!q || q === n - 1) h = Math.max(h, 2.3); return R() < 0.5 ? [h, h - R() * 0.5] : [h - R() * 0.5, h]; });
      for (let q = 0; q < n; q++) { const a = Q[q], b = Q[q + 1]; if (!a.ok || !b.ok) continue; const g = scen.get(a.x, a.z), P = (p, y, o) => [p.x + nx * o, p.g + y, p.z + nz * o], m = [(a.x + b.x) / 2 + nx * TH / 2, a.g + 0.6, (a.z + b.z) / 2 + nz * TH / 2];
        const [ya, yb] = Y[q], low = ya < MID, top = vary(R() < 0.4 ? MOSS : R() < 0.3 ? BARE : WALL, R, 0.12).map(v => v * 0.78);
        for (const [o, V] of [[0, [-nx, 0, -nz]], [TH, [nx, 0, nz]]]) { const A = [P(a, -0.5, o), P(a, MID, o), P(a, ya, o)], B = [P(b, -0.5, o), P(b, MID, o), P(b, yb, o)], K = [...a.c, top], L = [...b.c, top];
          for (const [e, w] of low ? [[0, 2]] : [[0, 1], [1, 2]]) { g.triON(A[e], B[e], B[w], V, V, V, m, K[e], L[e], L[w]); g.triON(A[e], B[w], A[w], V, V, V, m, K[e], L[w], K[w]); } }
        flat(g, P(a, ya, 0), P(b, yb, 0), P(b, yb, TH), P(a, ya, TH), top.map(v => v * 1.15), m);
        // (the step up from the lower neighbour, the whole side where there is none)
        for (const [p, y, w, z0] of [[a, ya, Q[q - 1], q ? Y[q - 1][1] : 0], [b, yb, Q[q + 2], q < n - 1 ? Y[q + 1][0] : 0]]) { const y0 = !w ? 9 : w.ok ? z0 : -0.5; if (y - y0 > 0.05) g.quadO(P(p, y0, 0), P(p, y0, TH), P(p, y, TH), P(p, y, 0), top.map(v => v * 0.85), m); } }
    }
    for (let t = 0, n = 0; t < 60 && n < 7; t++) { const x = X[0] + R() * (X[2] - X[0]), z = X[1] + R() * (X[3] - X[1]), r = 0.2 + R() * 0.4; if (!inside(H, x, z) || API.clearance(x, z) < 1.8) continue; n++;
      const leaf = n % 3 === 0; ico(scen.get(x, z), x, caGround(x, z) + r * (leaf ? 0.8 : 0.1), z, leaf ? r * 2 : r, leaf ? 1 : 0.6, vary(leaf ? [0.24, 0.36, 0.13] : n % 3 === 1 ? BARE : WALL.map(v => v * 0.7), R, 0.14), R, 0.4); }
    st.ruins++;
  }

  // stony ground laid inside an outline, up to the barrier's line (the second scree; the car parks: scree() below)
  function lot(scen, L, col) {
    const [x0, z0, x1, z1] = bounds(L), P = []; let n = 0; for (let k = 0; k < L.length; k += 2) P.push([L[k], L[k + 1]]);
    const V = ([x, z]) => { const q = near(x, z), o = q.bar + 0.35; if (q.d < o) [x, z] = beside(q.i, q.sd, o); const h = caGround(x, z); let up = 0;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) up = Math.max(up, caGround(x + a, z + b) - (h + caGround(x + a * 2, z + b * 2)) / 2);   // (a crease of the ground between two corners: over it, so no strip of grass shows through)
      return [x, h + 0.06 + up, z]; };
    const soft = (x, z) => { const t = Math.max(0, Math.min(1, (edge(L, x, z) + 0.5 * wob(x, z)) / 2.6)); return t * t * (3 - 2 * t); };   // (the gravel thins out into the grass at its edge)
    const tone = ([x, , z]) => { const f = 0.93 + 0.08 * Math.sin(x * 0.31 + z * 0.17) + 0.06 * Math.sin(z * 0.43 - x * 0.23) + 0.09 * Math.sin(x * 2.3 + Math.sin(z * 1.7) * 2) * Math.sin(z * 2.9 - x * 0.7); const a = soft(x, z), g = API.plGCol(x, z).slice(); return col.map((v, k) => g[k] * 0.8 + (v * f - g[k] * 0.8) * a); };   // (worn patches, no squares)
    for (let x = x0; x < x1; x += 2) for (let z = z0; z < z1; z += 2) {
      const c = cut(cut(cut(cut(P, 0, x, 1), 0, x + 2, -1), 1, z, 1), 1, z + 2, -1); if (c.length < 3) continue;
      const q = c.map(V), K = q.map(tone), g = scen.get(x, z); for (let k = 1; k + 1 < q.length; k++) g.triUp(q[0], q[k], q[k + 1], [K[0], K[k], K[k + 1]]); n++;
    }
    return n;
  }

  // the footbridge: a timber deck on pairs of posts, straight between its ends and BRV_H above the ground between them (a short ramp at
  // each end), a railing of two rails on posts on both sides
  function brv(scen, P, st) {
    const M = P.length - 1, dx = P[M].x - P[0].x, dz = P[M].z - P[0].z, l = Math.hypot(dx, dz), tx = dx / l, tz = dz / l, nx = -tz, nz = tx, hd = Math.atan2(dz, dx), w = BRV_W / 2;
    const g0 = caGround(P[0].x, P[0].z), g1 = caGround(P[M].x, P[M].z), ramp = (k) => Math.min(1, k / 2, (M - k) / 2);
    const Y = P.map((p, k) => Math.max(g0 + (g1 - g0) * k / M + BRV_H * ramp(k), caGround(p.x, p.z) + 0.1 + (BRV_H - 0.1) * ramp(k)));
    const at = (k, o, h) => [P[k].x + nx * o, Y[k] + h, P[k].z + nz * o];
    for (let k = 0; k < M; k++) {
      const g = scen.get(P[k].x, P[k].z), j = k + 1, mid = at(k, 0, -0.06), up = at(k, 0, 5), dn = at(k, 0, -5);
      g.quadO(at(k, -w, 0), at(k, w, 0), at(j, w, 0), at(j, -w, 0), k % 2 ? WOOD_T : WOOD_T.map(v => v * 0.93), dn);   // (the deck's top, its underside, its two edges)
      g.quadO(at(k, -w, -0.14), at(k, w, -0.14), at(j, w, -0.14), at(j, -w, -0.14), WOOD.map(v => v * 0.7), up);
      for (const q of [-1, 1]) { g.quadO(at(k, q * w, -0.14), at(j, q * w, -0.14), at(j, q * w, 0), at(k, q * w, 0), WOOD, mid);
        for (const [h0, h1] of [[BRV_RAIL - 0.1, BRV_RAIL], [BRV_RAIL * 0.5 - 0.05, BRV_RAIL * 0.5 + 0.05]]) for (const e of [-3, 3]) {   // (the two rails, seen from both sides)
          const a = at(k, q * (w - 0.05), h0), b = at(j, q * (w - 0.05), h0), c = at(j, q * (w - 0.05), h1), d = at(k, q * (w - 0.05), h1); g.quadO(a, b, c, d, e * q > 0 ? WOOD : WOOD_T, at(k, q * (w - 0.05) + e, (h0 + h1) / 2)); } }
    }
    for (let k = 0; k <= M; k++) { const g = scen.get(P[k].x, P[k].z);
      for (const q of [-1, 1]) { const [x, y, z] = at(k, q * (w - 0.05), 0); box(g, x, y - 0.14, z, 0.09, BRV_RAIL + 0.14, 0.09, hd, WOOD, WOOD_T, true);   // (the railing's posts)
        if (k % 3 === 0 && k > 0 && k < M) { const [px, , pz] = at(k, q * (w - 0.2), 0), gy = caGround(px, pz) - 0.4; box(g, px, gy, pz, 0.16, Y[k] - 0.14 - gy, 0.16, hd, WOOD.map(v => v * 0.8), null, true); } }   // (the supports)
      st.places.push([P[k].x, P[k].z, w + 0.1]); }
    for (const k of [0, M]) { const g = scen.get(P[k].x, P[k].z), q = k ? 1 : -1, a = at(k, -w, 0), b = at(k, w, 0), y = Math.min(caGround(a[0], a[2]), caGround(b[0], b[2])) - 0.3;   // (the two ends, down into the ground)
      g.quadO(a, b, [b[0], y, b[2]], [a[0], y, a[2]], CONC, [P[k].x - tx * q * 3, Y[k], P[k].z - tz * q * 3]); }
    st.brvM = Math.round(l * 10) / 10; st.brvUp = Math.round(Math.max(...P.map((p, k) => Y[k] - caGround(p.x, p.z))) * 100) / 100;
  }

  // the steel rail on the barrier's line where the shared builder left it open: its W-beam (the same faces, colours and posts as js/world-prelaz.js),
  // at the height of the drawn verge there; joined to the shared rail at both ends. out.barKind answers 0 (the steel rail) along it
  function fence(o, st) {
    const { scen, out, vergeAt } = o, [i0, i1, side] = FENCE, bar = side > 0 ? T.br : T.bl, bk = out.barKind, steel = [0.8, 0.82, 0.84], steelB = [0.56, 0.58, 0.6], postC = [0.5, 0.52, 0.54];
    if (!bk) return;
    const open = {}; for (let i = i0 - 1; i <= i1 + 1; i++) open[i] = bk(i, side) < 0;
    const Y = {}; for (let i = i0 - 1; i <= i1 + 1; i++) { const d = bar[i] + 0.12, G = caGround(T.px[i] + T.nx[i] * side * d, T.pz[i] + T.nz[i] * side * d), v = vergeAt ? vergeAt(i, side, d) : -9; Y[i] = !open[i] ? T.hy[i] : v > -8.9 ? T.hy[i] + v : G; }   // (vergeAt: from the road's height; -9 past the verge)
    const Q = (i, y, e) => { const d = side * (bar[i] + 0.12 + (e || 0)); return [T.px[i] + T.nx[i] * d, Y[i] + y, T.pz[i] + T.nz[i] * d]; };
    const done = {}; let n = 0, dy = 0;
    for (let i = i0 - 1; i <= i1; i++) {
      if (!open[i] && !open[i + 1]) continue; const g = scen.get(T.px[i], T.pz[i]);
      const a = Q(i, 0.45), b = Q(i + 1, 0.45), c = Q(i + 1, 0.8), d = Q(i, 0.8);
      g.quadO(a, b, c, d, steel, Q(i, 0.6, 3)); g.quadO(a, b, c, d, steelB, Q(i, 0.6, -3));
      if (i % 2 === 0 && open[i]) { const p = Q(i, -0.35, 0.14); box(g, p[0], p[1], p[2], 0.12, 1.13, 0.12, T.hd[i], postC, null, true); }
      done[i] = done[i + 1] = 1; n++; dy = Math.max(dy, Math.abs(Y[i] - T.hy[i]));
    }
    out.barKind = (i, sd) => ((sd > 0 ? 1 : -1) === side && done[i] && bk(i, sd) < 0 ? 0 : bk(i, sd));
    st.fence = n; st.fenceDy = Math.round(dy * 100) / 100;
  }

  // the scree: bare stone inside its outline, its edge uneven and fading into the ground's own colour over the last ~2 m (a mapped outline is not a sharp line)
  const wob = (x, z) => 0.9 * Math.sin(x * 0.55 + 1.3 * Math.sin(z * 0.37)) + 0.7 * Math.sin(z * 0.83 - x * 0.41) + 0.45 * Math.sin(x * 1.9 + z * 1.3);
  const edge = (L, x, z) => { let m = 1e9; for (let k = 0; k < L.length; k += 2) { const b = (k + 2) % L.length, dx = L[b] - L[k], dz = L[b + 1] - L[k + 1], t = Math.max(0, Math.min(1, ((x - L[k]) * dx + (z - L[k + 1]) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(L[k] + dx * t - x, L[k + 1] + dz * t - z)); } return inside(L, x, z) ? m : -m; };   // (m inside the outline)
  // (the car parks' gravel in the same mesh, in cells of 1.2 m: trodden and washed-out patches, damp hollows, grass coming in from the edge)
  function scree(o, L, parks = []) {   // (one mesh in the ground's own material: its grain and its light run on across the edge)
    const pos = [], nor = [], C = [], uv = [], st = [], idx = [], up = (x, z) => { const a = caGround(x - 2, z) - caGround(x + 2, z), b = caGround(x, z - 2) - caGround(x, z + 2), l = Math.hypot(a, 4, b); return [a / l, 4 / l, b / l]; };
    const N = [];
    for (const [L0, park] of [[L, false], ...parks.map(p => [p, true])]) {
      const [x0, z0, x1, z1] = bounds(L0), S = park ? 1.2 : 1.5, M = new Map(); let n = 0;
      const F = park ? (x, z) => { const q = near(x, z); return Math.min(edge(L0, x, z) + 0.4 * wob(x, z), q.d - q.bar - 0.35); } : (x, z) => { const q = near(x, z); return Math.min(edge(L0, x, z) + 0.6 + wob(x, z), q.d - q.bar - 1.6, roadGap(x, z) - 3.6); };
      const col = (x, z) => { const t = Math.max(0, Math.min(1, F(x, z) / 2.4)), a = t * t * (3 - 2 * t), g = API.plGCol(x, z);
        if (!park) { const f = 0.95 + 0.06 * Math.sin(x * 0.31 + z * 0.17) + 0.09 * Math.sin(x * 1.7 + Math.sin(z * 1.3) * 2) * Math.sin(z * 2.1 - x * 0.6); return STONE.map((v, k) => g[k] + (v * f - g[k]) * a); }
        const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453, r = h - Math.floor(h), w = wob(x * 0.6, z * 0.6), f = 0.86 + 0.2 * r + 0.07 * Math.sin(x * 0.31 + z * 0.17), wet = Math.max(0, Math.min(1, w - 0.7)) * 0.32, weed = Math.max(0, Math.min(1, -w - 0.9)) * 0.55;
        return GRAVEL.map((v, k) => { const e = v * f * (1 - wet); return g[k] + (e + (g[k] - e) * weed - g[k]) * a; }); };
      const lift = (x, z) => { const h = caGround(x, z); let m = 0; if (park) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) for (const q of [-1, 1]) m = Math.max(m, caGround(x + a * q, z + b * q) - (h + caGround(x + a * q * 2, z + b * q * 2)) / 2); return h + 0.05 + m; };   // (over a crease of the ground between two corners)
      const put = (x, z) => { const k = x.toFixed(3) + ',' + z.toFixed(3); let i = M.get(k); if (i === undefined) { M.set(k, i = pos.length / 3); const m = up(x, z); pos.push(x, lift(x, z), z); nor.push(...m); C.push(...col(x, z)); uv.push(x / 10, -z / 10); st.push(Math.max(0, Math.min(1, (0.78 - m[1]) / 0.28))); } return i; };
      for (let x = x0 - 3; x < x1 + 3; x += S) for (let z = z0 - 3; z < z1 + 3; z += S) {
        const c = cutF([[x, z], [x + S, z], [x + S, z + S], [x, z + S]], F); if (c.length < 3) continue;
        const I = c.map(([a, b]) => put(a, b)); for (let k = 1; k + 1 < c.length; k++) idx.push(I[0], I[k + 1], I[k]); n++;   // (the cell runs +x, then +z: this way round it faces up)
      }
      N.push(n);
    }
    if (idx.length) { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', C, 3], ['uv', uv, 2], ['steep', st, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(idx); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, o.tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; o.root.add(m); }
    return N;
  }

  // (on or close by a side road of the map: no car parked there)
  const roadGap = (x, z) => { let m = 1e9; for (const r of T.def.stranske || []) { const L = r[6]; for (let k = 0; k + 3 < L.length; k += 2) { const dx = L[k + 2] - L[k], dz = L[k + 3] - L[k + 1], t = Math.max(0, Math.min(1, ((x - L[k]) * dx + (z - L[k + 1]) * dz) / (dx * dx + dz * dz || 1)));
    m = Math.min(m, Math.hypot(L[k] + dx * t - x, L[k + 1] + dz * t - z)); } } return m; };
  const toLine = (L, x, z) => { let m = 1e9; for (let k = 0; k + 3 < L.length; k += 2) { const dx = L[k + 2] - L[k], dz = L[k + 3] - L[k + 1], t = Math.max(0, Math.min(1, ((x - L[k]) * dx + (z - L[k + 1]) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(L[k] + dx * t - x, L[k + 1] + dz * t - z)); } return m; };
  const onRoad = (x, z, r0 = 4.5) => roadGap(x, z) < r0;

  // a path: a strip on the ground that thins out into the grass at both edges, up to the barrier's line, not over the side roads, the car parks, the ruins or the
  // bobsleigh track; steps: the same strip with a riser every ~0.9 m where it climbs
  const LAID = { Z: [0.43, 0.36, 0.26], M: [0.56, 0.54, 0.48], A: [0.33, 0.32, 0.295], B: [0.58, 0.58, 0.55], S: [0.5, 0.48, 0.43] };
  function path(scen, [id, what, w, L], R, st) {
    const PT = []; let len = 0; for (let k = 0; k + 3 < L.length; k += 2) len += Math.hypot(L[k + 2] - L[k], L[k + 3] - L[k + 1]);
    const step = what === 'S' ? Math.min(0.9, len / 6) : 2.4;
    for (let k = 0; k + 3 < L.length; k += 2) { const dx = L[k + 2] - L[k], dz = L[k + 3] - L[k + 1], l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / step)); for (let q = 0; q < n; q++) PT.push([L[k] + dx * q / n, L[k + 1] + dz * q / n]); }
    PT.push(L.slice(-2));
    const M = PT.length - 1, P = PT.map((p, k) => k && k < M ? [0, 1].map(j => (PT[k - 1][j] + 2 * p[j] + PT[k + 1][j]) / 4) : p);   // (its corners rounded)
    const soft = what === 'Z' || what === 'M' ? 0.55 : what === 'A' ? 0.35 : 0.18, O = [-w - soft, -w * 0.6, w * 0.6, w + soft], c0 = LAID[what], SEG = [], RUN = [], ROWS = []; let prev = null, any = 0;
    P.forEach(([x, z], k) => {
      const a = P[Math.max(0, k - 1)], b = P[Math.min(M, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, t = 0.9 + R() * 0.2, j = (R() - 0.5) * 0.3 * (soft > 0.3 ? 1 : 0.3), q = near(x, z);
      if (q.d < q.bar + w + soft + 0.3 || q.d > FAR || roadGap(x, z) < 2.6 + w || BLOCK.some(H => inside(H, x, z)) || onBob(x, z, w + 0.5)) { prev = null; return; }
      const row = O.map((o, e) => { const X = x + nx * (o + j), Z = z + nz * (o + j); return [X, caGround(X, Z) + (e % 3 ? 0.07 : 0.015), Z]; }), C = row.map((v, e) => { const g = API.plGCol(v[0], v[2]); return e % 3 ? c0.map((h, i) => h * t * (what === 'Z' ? 0.8 : 0.9) + g[i] * (what === 'Z' ? 0.2 : 0.1)) : what === 'Z' || what === 'M' ? g.slice() : c0.map((h, i) => (h * 0.55 + g[i]) * 0.5); });
      if (prev) {
        const g = scen.get(x, z), A = prev.row, K = prev.C;
        for (let e = 0; e < 3; e++) for (const t of [[[A, K, e], [A, K, e + 1], [row, C, e + 1]], [[A, K, e], [row, C, e + 1], [row, C, e]]]) SEG.push([g, t]);
        if (what === 'S') box(g, x, caGround(x, z) - 0.2, z, 0.16, 0.34, w * 2, Math.atan2(-nx, nz), vary(CONC, R, 0.08), CONC_T, true);
        st.potM += Math.hypot(x - prev.x, z - prev.z); any = 1;
      }
      st.places.push([x, z, w + soft]); if (prev) RUN[RUN.length - 1].push(k); else RUN.push([k]); prev = { row, C, x, z }; ROWS[k] = prev;
    });
    // a path that ends in the open (at the barrier's line, at a ruin, where the map's line stops) runs out into the grass over its last ~5 m: narrower and
    // in the ground's colour, no square end. Not where another path or a side road goes on, nor steps
    if (what !== 'S') for (const run of RUN) { const m = run.length; if (m < 4) continue;
      for (const e of [0, m - 1]) { const at = ROWS[run[e]]; if (roadGap(at.x, at.z) < 6 + w || (run[e] === 0 || run[e] === M) && [...POTI, ...POTI2].some(p => p[0] !== id && toLine(p[3], at.x, at.z) < 1.5)) continue;
        [[0, 0.35, 1], [1, 0.75, 0.6], ...(m > 6 ? [[2, 0.95, 0.25]] : [])].forEach(([d, f, g]) => { const r = ROWS[run[e ? e - d : d]]; r.row.forEach((v, q) => { const X = r.x + (v[0] - r.x) * f, Z = r.z + (v[2] - r.z) * f, G = API.plGCol(X, Z); v[0] = X; v[2] = Z; v[1] = caGround(X, Z) + (q % 3 && !d ? 0.03 : q % 3 ? 0.07 : 0.015); r.C[q] = r.C[q].map((h, i) => h + (G[i] - h) * g); }); }); st.konci = (st.konci || 0) + 1; } }
    // (one normal a point, of all the triangles that meet there: the points of a strip are shared, four a piece instead of eighteen once welded)
    const NN = new Map();
    for (const [, t] of SEG) { const [a, b, c] = t.map(([w3, , e]) => w3[e]), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], m = uz * vx - ux * vz < 0 ? -1 : 1;
      if (m < 0) t.reverse();
      for (const [w3, , e] of t) { const p = w3[e]; let n = NN.get(p); if (!n) NN.set(p, n = [0, 0, 0]); n[0] += m * (uy * vz - uz * vy); n[1] += m * (uz * vx - ux * vz); n[2] += m * (ux * vy - uy * vx); } }
    for (const n of NN.values()) { const l = Math.hypot(...n) || 1; for (let j = 0; j < 3; j++) n[j] /= l; }
    for (const [g, t] of SEG) g.triN(...t.map(([w3, , e]) => w3[e]), ...t.map(([w3, , e]) => NN.get(w3[e])), ...t.map(([, K, e]) => K[e]));
    st.potN += any; if (!any) st.brez.push(id);
  }
  const BLOCK = [LOT2, LOTS[0][0], ...HOUSES, ...RUINS];
  const onBob = (x, z, r) => [...RUNS, ...RAVNI].some(run => run.some(p => Math.hypot(p.x - x, p.z - z) < p.w + r));

  // the footbridge over the bobsleigh track: a concrete deck on a wall at each end, steps down to the ground on both sides, a steel railing
  function most(scen, R, st) {
    const [ax, az, bx, bz, cx, cz, dx, dz] = MOST, l = Math.hypot(cx - bx, cz - bz), tx = (cx - bx) / l, tz = (cz - bz) / l, nx = -tz, nz = tx, hd = Math.atan2(tz, tx), g = scen.get(bx, bz), y = Math.max(caGround(bx, bz), caGround(cx, cz), caGround((bx + cx) / 2, (bz + cz) / 2)) + MOST_H;
    const q4 = [[ax, az], [bx, bz], [cx, cz], [dx, dz]]; if (q4.some(([x, z]) => { const q = near(x, z); return q.d < q.bar + 2.2; })) return;
    box(g, (bx + cx) / 2, y - 0.28, (bz + cz) / 2, l, 0.28, MOST_W * 2, hd, CONC, CONC_T);
    for (const [ex, ez, fx, fz, s] of [[bx, bz, ax, az, -1], [cx, cz, dx, dz, 1]]) {
      const run = Math.hypot(fx - ex, fz - ez), yb = caGround(fx, fz), gy = caGround(ex, ez); box(g, ex - tx * s * 0.2, gy - 0.5, ez - tz * s * 0.2, 0.4, y - 0.28 - gy + 0.5, MOST_W * 2, hd, vary(CONC, R, 0.05), null, true);
      const n = MOST_N, d = Math.max(run, (y - yb) * 1.25) / n;   // (no steeper than ~39 degrees: on lower ground the flight reaches a little further out than mapped)
      for (let k = 0; k < n; k++) { const x = ex + tx * s * d * (k + 0.5), z = ez + tz * s * d * (k + 0.5), h = y - (y - yb) * (k + 1) / (n + 1), b = caGround(x, z) - 0.4; if (h > b) box(g, x, b, z, d + 0.01, h - b, MOST_W * 2, hd, k % 2 ? CONC : CONC.map(v => v * 0.95), CONC_T, true); }
      st.places.push([ex, ez, MOST_W], [ex + tx * s * d * n, ez + tz * s * d * n, MOST_W]);
      for (const o of [-1, 1]) { const u = o * (MOST_W - 0.08), T0 = [ex + nx * u, y + 0.95, ez + nz * u], T1 = [ex + tx * s * d * n + nx * u, yb + 0.95, ez + tz * s * d * n + nz * u];   // (the flight's handrail)
        for (const e of [-3, 3]) g.quadO(T0, T1, [T1[0], T1[1] + 0.07, T1[2]], [T0[0], T0[1] + 0.07, T0[2]], RAIL, [(T0[0] + T1[0]) / 2 + nx * e, (T0[1] + T1[1]) / 2, (T0[2] + T1[2]) / 2 + nz * e]);
        box(g, T1[0], yb - 0.3, T1[2], 0.07, 1.3, 0.07, hd, RAIL, null, true); }
    }
    for (const o of [-1, 1]) { const u = o * (MOST_W - 0.08), mx = (bx + cx) / 2 + nx * u, mz = (bz + cz) / 2 + nz * u;
      for (const h of [0.5, 0.95]) box(g, mx, y + h, mz, l, 0.07, 0.06, hd, RAIL);
      for (let k = 0; k <= 5; k++) box(g, bx + tx * l * k / 5 + nx * u, y, bz + tz * l * k / 5 + nz * u, 0.07, 0.95, 0.07, hd, RAIL, null, true); }
    st.most = 1;
  }
  const RAIL = [0.46, 0.48, 0.49];

  const OBJ = {
    // (g, x, y the ground, z, hd the road's heading, sx, sz the way to the road)
    post(g, x, y, z, hd, R) { box(g, x, y - 0.3, z, 0.1, 2.9, 0.1, hd, WOOD, WOOD_T, true); for (const [h, a] of [[2.25, 0.4], [1.95, -0.7]]) box(g, x + Math.cos(hd + a) * 0.36, y + h, z + Math.sin(hd + a) * 0.36, 0.72, 0.2, 0.04, hd + a, PANEL); },
    bench(g, x, y, z, hd, R, sx, sz) { const c = Math.cos(hd), s = Math.sin(hd); for (const q of [-0.6, 0.6]) box(g, x + c * q, y - 0.2, z + s * q, 0.12, 0.6, 0.4, hd, CONC, null, true);
      box(g, x, y + 0.4, z, 1.7, 0.07, 0.45, hd, WOOD, WOOD_T); box(g, x - sx * 0.24, y + 0.6, z - sz * 0.24, 1.7, 0.28, 0.05, hd, WOOD, WOOD_T); },
    klop(g, x, y, z, hd) { const c = Math.cos(hd), s = Math.sin(hd); for (const q of [-0.6, 0.6]) box(g, x + c * q, y - 0.2, z + s * q, 0.12, 0.6, 0.36, hd, WOOD, null, true); box(g, x, y + 0.4, z, 1.7, 0.08, 0.4, hd, WOOD, WOOD_T); },   // (n14181437143, n7555583285: backrest=no; of wood)
    basket(g, x, y, z, hd) { box(g, x, y - 0.2, z, 0.4, 1.05, 0.4, hd, WOOD, STEEL, true); },
    board(g, x, y, z, hd) { const c = Math.cos(hd), s = Math.sin(hd); for (const q of [-0.75, 0.75]) box(g, x + c * q, y - 0.3, z + s * q, 0.1, 2.3, 0.1, hd, WOOD, WOOD_T, true);
      box(g, x, y + 0.85, z, 1.4, 0.95, 0.06, hd, PANEL); box(g, x, y + 2, z, 1.9, 0.08, 0.5, hd, ROOF); },
    stop(g, x, y, z, hd) { box(g, x, y - 0.3, z, 0.07, 2.9, 0.07, hd, STEEL, STEEL, true); box(g, x, y + 2.05, z, 0.05, 0.5, 0.5, hd, [0.16, 0.36, 0.66]); },   // (blank, facing the traffic)
    shelter(g, x, y, z, hd, R) { const c = Math.cos(hd), s = Math.sin(hd), P = (a, b) => [x + c * a - s * b, z + s * a + c * b];
      for (const a of [-1.5, 1.5]) for (const b of [-1.1, 1.1]) { const [px, pz] = P(a, b), gy = caGround(px, pz); box(g, px, gy - 0.3, pz, 0.14, y + 2.55 - gy, 0.14, hd, WOOD, null, true); }
      const A = (a, b, h) => { const [px, pz] = P(a, b); return [px, y + h, pz]; }, ins = [x, y + 2.3, z];
      for (const q of [-1, 1]) g.quadO(A(-2, q * 1.6, 2.1), A(2, q * 1.6, 2.1), A(2, 0, 2.95), A(-2, 0, 2.95), vary(ROOF, R, 0.05), ins);
      for (const q of [-1, 1]) g.triO(A(q * 2, -1.6, 2.1), A(q * 2, 1.6, 2.1), A(q * 2, 0, 2.95), WOOD, ins);
      box(g, x, y + 0.68, z, 1.7, 0.07, 0.75, hd, WOOD, WOOD_T); box(g, x, y - 0.2, z, 0.3, 0.9, 0.3, hd, WOOD, null, true);
      for (const b of [-0.75, 0.75]) { const [px, pz] = P(0, b); box(g, px, y - 0.2, pz, 1.7, 0.62, 0.3, hd, WOOD, WOOD_T, true); } },
  };

  // no tree with its trunk in the trough (the pass's forest, js/world-prelaz.js: L.tree, no random draw of its own, so every other tree, bush and
  // thing stays where it was): a spruce within the trough's half width + 0.6 m of its middle line is left out. The shrubs stay
  const tree0 = LK.tree;
  // (no trunk on the paths of POTI2: the few that would stand there are left out)
  const naPoti2 = (x, z) => POTI2.some(([, , w, p]) => { for (let k = 2; k < p.length; k += 2) { const ax = p[k - 2], az = p[k - 1], dx = p[k] - ax, dz = p[k + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < w + 0.4) return true; } return false; });
  LK.tree = function (x, z, c, sp, hgt, wid, col, ...rest) {
    if (LK.obcestje !== false && LK.poti !== false && LK.poti2 !== false && naPoti2(x, z)) return null;
    if (LK.obcestje !== false && (sp === 0 || sp === 3)) for (const run of RUNS.concat(RAVNI)) for (let k = 1; k < run.length; k++) {
      const a = run[k - 1], b = run[k], dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
      if (Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < Math.max(a.w, b.w) + 0.6) return null;
    }
    return tree0 ? tree0(x, z, c, sp, hgt, wid, col, ...rest) : [sp, hgt, wid, col];
  };

  LK.extra = function (o) {
    if (extra0) extra0(o);
    MATV = o.matV; POTG = null;
    if (LK.obcestje === false) return;
    const { scen, out } = o, R = rng(LK.seed + 71), st = { bobM: 0, runs: RUNS.length, houses: 0, ruins: 0, lots: 0, cars: 0, items: 0, scree: 0, lot2: 0, brvM: 0, fence: 0, places: [] };
    for (const run of RUNS) { trough(scen, run, R); for (let k = 1; k < run.length; k++) st.bobM += Math.hypot(run[k].x - run[k - 1].x, run[k].z - run[k - 1].z); for (const p of run) st.places.push([p.x, p.z, p.w]); }
    st.bobM = Math.round(st.bobM);
    { const R2 = rng(LK.seed + 73); for (const run of RAVNI) { trough(scen, run, R2); for (const p of run) st.places.push([p.x, p.z, p.w]); } }
    // the two start houses (OpenStreetMap: building=ruins, abandoned): ruins of concrete, as the houses at the road (the draws of chance of the boxes they
    // were kept: the parked cars stay)
    for (const H of HOUSES) { for (let k = 0; k + 3 < H.length; k += 2) { const dx = H[k + 2] - H[k], dz = H[k + 3] - H[k + 1], n = Math.max(1, Math.round(Math.hypot(dx, dz) / 1.8));
      for (let q = 0; q < n; q++) { if (n > 2 && R() < 0.15) continue; R(); vary(R() < 0.3 ? MOSS : CONC, R, 0.05); st.places.push([H[k] + dx * (q + 0.5) / n, H[k + 1] + dz * (q + 0.5) / n, 1]); } }
      ruin(scen, H, { places: [], ruins: 0 }, CONC); st.houses++; }
    if (LK.gozd !== false) for (const H of RUINS) ruin(scen, H, st);
    for (const [L, cars] of LOTS) {
      const [x0, z0, x1, z1] = bounds(L), put = [];
      for (let t = 0; t < 400 && put.length < cars; t++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0), q = near(x, z), hd = T.hd[q.i] + (q.d > 14 ? Math.PI / 2 : 0), c = Math.cos(hd), s = Math.sin(hd);
        const C = [[2.2, 0.9], [2.2, -0.9], [-2.2, 0.9], [-2.2, -0.9]].map(([a, b]) => [x + c * a - s * b, z + s * a + c * b]);
        if (q.d < q.bar + 1.6 || onRoad(x, z) || !C.every(([a, b]) => inside(L, a, b)) || put.some(([a, b]) => Math.hypot(a - x, b - z) < 5.5) || q.d < q.bar + (q.d > 14 ? 2.2 : 1) + API.offReach(q.i, q.sd)) continue;   // (the last: out of a car's reach)
        const Y = C.map(([a, b]) => caGround(a, b)); if (Math.max(...Y) - Math.min(...Y) > 0.45) continue;
        parkedCar(scen.get(x, z), x, (Math.max(...Y) + Math.min(...Y)) / 2 + 0.06, z, hd, LK.cars[Math.floor(R() * LK.cars.length)], 4); put.push([x, z]); st.places.push([x, z, 1]); }
      st.cars += put.length;
    }
    // the scree: a bare stony patch with loose stones on it, the side road across it left clear
    const R2 = rng(LK.seed + 72);
    for (const L of SCREE) {
      const [n, p1, p2] = scree(o, L, [LOTS[0][0], ...(LK.lot2 !== false ? [LOT2] : [])]); if (n) st.scree++; if (p1) st.lots++; st.lot2 = p2 || 0;
      const [x0, z0, x1, z1] = bounds(L);
      for (let t = 0, n = 0; t < 900 && n < 110; t++) { const x = x0 + R2() * (x1 - x0), z = z0 + R2() * (z1 - z0), r = 0.12 + R2() * R2() * 0.55, q = near(x, z);
        if (!inside(L, x, z) || q.d < q.bar + 1.6 + r || onRoad(x, z, 3.2 + r)) continue;
        ico(scen.get(x, z), x, caGround(x, z) + r * 0.2, z, r, 0.7, vary([0.64, 0.63, 0.59], R2, 0.12), R2, 0.35); st.places.push([x, z, r]); n++; }
    }
    for (const [what, x0, z0, side] of [...ITEMS, ...ITEMS2]) {
      const [x, z, q, sd] = place(x0, z0, side);
      OBJ[what](scen.get(x, z), x, caGround(x, z), z, T.hd[q.i], R, -T.nx[q.i] * sd, -T.nz[q.i] * sd); st.items++; st.places.push([x, z, 0.3]);
    }
    // the third phase (the user's choices of 23. 12. 2026), each with the tests' switch: the second car park (drawn with the scree above), the footbridge, the rail on the left
    if (BRVP) brv(scen, BRVP, st);
    if (LK.fence !== false) fence(o, st);
    // the paths, the steps, the footbridge over the bobsleigh track and the second scree (the third round), with draws of chance of their own, in meshes of
    // their own that the animals' and the people's tests of a free place leave out (userData.rob, userData.lj): the trees, the animals and the things stay where they were
    // (once those stand, fold() below puts them into the scenery's own meshes: no draw call of their own)
    if (LK.poti !== false) { const sc = new API.Chunks(250), Q = rng(LK.seed + 76), P = { potM: 0, potN: 0, brez: [], places: st.places };
      for (const p of POTI) path(sc, p, Q, P);
      most(sc, Q, st); lot(sc, SCREE2, STONE);
      if (LK.poti2 !== false) { const Q2 = rng(LK.seed + 77), P2 = { potM: 0, potN: 0, brez: [], places: st.places }; for (const p of POTI2) path(sc, p, Q2, P2); st.pot2M = Math.round(P2.potM); st.pot2N = P2.potN; st.pot2Brez = P2.brez; P.konci = (P.konci || 0) + (P2.konci || 0); }
      st.potM = Math.round(P.potM); st.potN = P.potN; st.potBrez = P.brez; st.konci = P.konci || 0;
      const [x0, z0, x1, z1] = bounds(SCREE2); for (let t = 0, n = 0; t < 300 && n < 40; t++) { const x = x0 + Q() * (x1 - x0), z = z0 + Q() * (z1 - z0), r = 0.15 + Q() * Q() * 0.55; if (!inside(SCREE2, x, z)) continue; ico(sc.get(x, z), x, caGround(x, z) + r * 0.2, z, r, 0.7, vary([0.64, 0.63, 0.59], Q, 0.12), Q, 0.35); n++; }
      const grp = new THREE.Group(); sc.addTo(grp, o.matV, true, true); for (const m of grp.children) m.userData.rob = m.userData.lj = true; o.root.add(grp); POTG = grp; }
    out.trebevicOb = st;   // (what was built and where: the tests)
    RUNS = []; BRVP = null;
  };

  /* ---- the finished world made lighter, the picture the same: once the animals and the people stand (World.build done), the paths' triangles go into the
     nearest meshes of the scenery (the same material and shadows), and in every one of those the vertices that are the same in place, normal and
     colour are kept once, with an index. The geometries are changed in place: no new objects, so a seeded race draws the same numbers. ---- */
  const AT = ['position', 'normal', 'color'];
  const plain = (m) => m.isMesh && !m.isInstancedMesh && m.material === MATV && !m.geometry.index && !m.geometry.groups.length && Object.keys(m.geometry.attributes).join() === AT.join() && AT.every(n => m.geometry.attributes[n].itemSize === 3);
  function weld(g, more) {   // more: the triangles put in, [geometry, first vertex]
    const n0 = g.attributes.position.count, n = n0 + more.length * 3, V = new Float32Array(n * 9), I = new Int32Array(V.buffer);
    AT.forEach((name, k) => { const a = g.attributes[name].array; for (let i = 0; i < n0; i++) for (let j = 0; j < 3; j++) V[i * 9 + k * 3 + j] = a[i * 3 + j];
      more.forEach(([h, t], q) => { const b = h.attributes[name].array; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) V[(n0 + q * 3 + i) * 9 + k * 3 + j] = b[(t + i) * 3 + j]; }); });
    let size = 1024; while (size < n * 2) size *= 2;
    const tab = new Int32Array(size).fill(-1), ix = new Uint32Array(n); let used = 0;   // (used: the vertices kept, moved to the front of V)
    for (let i = 0; i < n; i++) {
      let h = 0; for (let j = 0; j < 9; j++) h = Math.imul(h ^ I[i * 9 + j], 0x9e3779b1) ^ (h >>> 15);
      h = (h ^ (h >>> 16)) & (size - 1);
      for (;; h = (h + 1) & (size - 1)) {
        const u = tab[h]; if (u < 0) { tab[h] = used; if (used !== i) I.copyWithin(used * 9, i * 9, i * 9 + 9); ix[i] = used++; break; }
        let j = 0; while (j < 9 && I[u * 9 + j] === I[i * 9 + j]) j++;
        if (j === 9) { ix[i] = u; break; }
      }
    }
    AT.forEach((name, k) => { const a = new Float32Array(used * 3); for (let i = 0; i < used; i++) for (let j = 0; j < 3; j++) a[i * 3 + j] = V[i * 9 + k * 3 + j]; g.setAttribute(name, new THREE.BufferAttribute(a, 3)); });
    g.setIndex(new THREE.BufferAttribute(used > 65535 ? ix : new Uint16Array(ix), 1));
    if (g.boundingBox) g.computeBoundingBox();
    g.computeBoundingSphere();
  }
  function fold(root) {
    const M = [], grp = POTG && POTG.parent === root ? POTG : null;
    root.traverse(m => { if (plain(m) && m.parent !== grp && m.castShadow && m.receiveShadow && m.visible && !Object.keys(m.userData).length && m.matrix.equals(ONE)) M.push(m); });
    if (!M.length) return;
    const more = new Map(M.map(m => [m, []])), S = M.map(m => { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); return m.geometry.boundingSphere; });
    if (grp) { for (const c of grp.children) { const P = c.geometry.attributes.position;
        for (let t = 0; t < P.count; t += 3) { const x = (P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3, y = (P.getY(t) + P.getY(t + 1) + P.getY(t + 2)) / 3, z = (P.getZ(t) + P.getZ(t + 1) + P.getZ(t + 2)) / 3; let b = 0, bd = Infinity;
          for (let k = 0; k < S.length; k++) { const q = S[k], d = Math.hypot(x - q.center.x, y - q.center.y, z - q.center.z) - q.radius; if (d < bd) { bd = d; b = k; } }   // (the deepest inside its sphere: the mesh hardly grows)
          more.get(M[b]).push([c.geometry, t]); } }
      root.remove(grp); }
    for (const m of M) weld(m.geometry, more.get(m));
    if (grp) for (const c of grp.children) c.geometry.dispose();
  }
  const ONE = new THREE.Matrix4(), build0 = World.build;
  if (build0) World.build = function (scene, track) {
    const w = build0.apply(this, arguments);
    if (MATV && w && w.root && track && track.def && track.def.id === 'trebevic') fold(w.root);
    MATV = POTG = null; return w;
  };
})();
