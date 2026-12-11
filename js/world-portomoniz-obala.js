/* =========================================================================
   WORLD — Porto Moniz, Portugal: the coast below the town (docs/proge/portomoniz.md, »Raziskava kraja«), on top of the road's own world
   (js/world-portomoniz.js; the builder's hooks LK.pre and LK.extra wrapped, its own work done first). The elevation model's 32 m cells smear
   the shore: its ground stood 5 to 28 m above the sea where the map has the pools, the lava and the shingle. So the ground is cut back to the
   map's coastline (the sea side down under the water, the land side from a low shore up to the model's own height within 22 m: a wall where
   the slope above is high, a low platform where it is not), and on it: the cliffs' rock (basalt, the bands of red tuff, green on the ledges,
   boulders at the foot), the natural pools (the basins' water among the black lava, the concrete footways and the walls between them), the
   bare lava platforms and the shingle bays. Places from OpenStreetMap (ODbL 1.0, read 28. 11. 2026; the ids by each list), heights from the
   Copernicus DEM GLO-30 (as the road's world); the colours and the cliffs' banding generic, as on the island's north coast. Graphics and
   ground only, away from the road (no change within 36 m of it): the driving and the physics on the road untouched. One mesh of its own
   (one draw call, no shadow pass)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api, LK = API.PL_LOOK.portomoniz;
  if (!LK || typeof LK.extra !== 'function' || typeof LK.pre !== 'function') return;
  const { Chunks, ico, box, caGround, rng, rpHash, sstep } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // the coastline (natural=coastline, w338704622), west to east as the way runs: land on its left (the map's rule)
  const COAST = [1202.1, -639.6, 1164.6, -689.5, 1122.7, -760, 1103.8, -784.1, 1089.2, -796.9, 1099.1, -804.6, 1109.9, -807, 1116.7, -820.3, 1147.2, -839, 1148,
    -833.3, 1161.1, -837.7, 1207.9, -843.6, 1203.6, -863.4, 1208.4, -864.3, 1212.3, -853.2, 1212.1, -856.2, 1220.3, -856.2, 1233.1, -864.5, 1342.4,
    -756.8, 1338.2, -751.3, 1341.8, -748, 1358.4, -745.9, 1367.6, -749.4, 1373.6, -758.4, 1380.3, -775.2, 1375, -783.3, 1272.6, -881, 1268, -893.1,
    1268.1, -895.9, 1272.9, -895.8, 1272.7, -908.6, 1263.8, -913.7, 1269, -932.6, 1264.5, -949.2, 1243.6, -954.6, 1225.9, -979.3, 1210.6, -979.9,
    1209.2, -977.7, 1198, -980.9, 1192.9, -986.1, 1184.7, -983.3, 1182.5, -985.4, 1214.9, -999.8, 1223.1, -1018.6, 1231.6, -1031.2, 1231.7, -1039.2,
    1237.8, -1053.5, 1236.4, -1060.5, 1248.8, -1073.3, 1251.5, -1084.7, 1255.5, -1090.8, 1255.2, -1098.3, 1249.7, -1093.9, 1247.9, -1097.3, 1245.5,
    -1096.2, 1248.9, -1087.8, 1242.7, -1085.1, 1244.7, -1089.8, 1241.1, -1093.5, 1238.5, -1104.2, 1233.2, -1105, 1238.5, -1092.6, 1237.1, -1083.6,
    1238.8, -1077.3, 1235.4, -1081.6, 1235.8, -1090, 1231.1, -1101.2, 1225, -1104.2, 1223.5, -1101.2, 1231.7, -1089.6, 1232.7, -1082.5, 1219.1,
    -1093.5, 1218.8, -1084.8, 1210.6, -1096.8, 1204.2, -1100.4, 1200.6, -1100.3, 1199.3, -1096.5, 1207, -1091.1, 1209.5, -1093.4, 1213.8, -1084,
    1205.7, -1083, 1198, -1090.1, 1187, -1094.9, 1177.3, -1088.1, 1176.4, -1077.8, 1183.9, -1066.5, 1208.8, -1051.2, 1216.4, -1040.3, 1214.2, -1037.4,
    1202.5, -1050.1, 1177.1, -1068.5, 1173.7, -1068.9, 1170.8, -1074.3, 1168.3, -1073.1, 1167.9, -1076.5, 1158.8, -1086.4, 1156.4, -1084.9, 1151.2,
    -1088.6, 1146.6, -1084, 1144.7, -1087.2, 1138.6, -1085.7, 1136.7, -1089.1, 1140.3, -1090, 1143.2, -1098.6, 1142.8, -1104.3, 1140.1, -1106.6,
    1134.8, -1105.5, 1134.4, -1100.9, 1130.7, -1096.9, 1129.4, -1101.4, 1126.1, -1102.1, 1113.2, -1076.4, 1111.6, -1068.4, 1094.5, -1049.2, 1076.2,
    -1036.5, 1080.4, -1035, 1078.2, -1030.6, 1070.3, -1031.3, 1061.6, -1019.5, 1060.1, -1021.2, 1054.7, -1018.4, 1044.8, -1019.7, 1021.5, -1004.3,
    1021.8, -1001.1, 1016.1, -1002.6, 1004.4, -1028, 1006.2, -1031, 1006.8, -1029.5, 1010.1, -1032.5, 1015.1, -1032.5, 1017, -1038.7, 1008.7, -1039.9,
    997.8, -1036.2, 991.6, -1036.6, 980, -1041.8, 976.5, -1038.3, 972.9, -1040.9, 966.9, -1036.8, 960.4, -1038.1, 957.1, -1032.5, 936.1, -1039.1,
    934.1, -1046.4, 925.4, -1043, 926.3, -1050.5, 921.4, -1050.4, 919.3, -1049.8, 921.1, -1045.1, 918.7, -1040.9, 910.5, -1037.5, 908.3, -1043.3, 906,
    -1043.3, 894.3, -1034, 894.5, -1031.8, 916.6, -1031, 916.2, -1027.9, 903.1, -1025.7, 881.2, -1030.4, 862.2, -1022.7, 850.3, -1022.1, 841.1,
    -1029.6, 836.7, -1029.3, 833, -1025, 832.8, -1016, 825.6, -1010.5, 823, -1000.5, 811.5, -993.3, 810.2, -990.3, 801.1, -987.6, 803.2, -991.3,
    799.6, -999, 789.3, -990.2, 779.4, -994.7, 784.4, -1009.8, 792.4, -1022.6, 799.2, -1063.4, 790.5, -1063.4, 799.2, -1074.5, 801.3, -1088.7, 774.6,
    -1134.6, 767, -1134, 741.1, -1146.6, 727.2, -1149.5, 685.4, -1147, 684, -1142.3, 678, -1142.5, 659, -1133.6, 658.9, -1130.2, 641, -1115.5, 634,
    -1113.3, 627, -1085.9, 629.7, -1081.2, 626.5, -1064, 611.6, -1049.6, 590.5, -1038.9, 541.9, -1038.5, 486.5, -1023.6, 437.7, -1005.5, 403.9,
    -998.6, 368.4, -996.3, 341.1, -999.3, 318.8, -1008.4, 310.1, -1006.3, 303.9, -996, 279.6, -984.6, 206.1, -940, 140, -892.7, 114.7, -883.3, 47.1,
    -876.3, 11.2, -879.8, -174.8, -952.1, -272.2, -985.3, -305.1, -999.5, -323.6, -1011.3, -358.7, -1024, -390.8, -1043.8, -493.7, -1093.7, -565.5,
    -1119.1, -610.4, -1129.1, -695.6, -1155.8, -730.7, -1171.1];
  // the natural pools (amenity=public_bath, w782105583): the outline
  const POOLS = [640.9, -1087.4, 637.2, -1092.1, 635.3, -1098.4, 636.5, -1105.4, 650.9, -1122.3, 660.5, -1131.8, 661.2, -1133.9, 674.8, -1139.8, 685.2, -1142.3,
    690.6, -1146.1, 727, -1149.1, 768.6, -1133, 772.9, -1132.9, 779.3, -1125, 787, -1112.1, 797.7, -1088, 798.9, -1082, 788.6, -1077.8, 783.1,
    -1073.8, 778.2, -1067.9, 785.9, -1059.4, 796.2, -1063, 797.1, -1057.2, 788.6, -1046.5, 785.8, -1044.5, 789, -1025.3, 783.7, -1014.3, 777.8,
    -1008.5, 773.9, -1011.3, 771.6, -1023.6, 775.2, -1028.4, 781.4, -1033.6, 783.6, -1041.9, 781.7, -1049.5, 775.8, -1054.1, 768.3, -1057.9, 757.3,
    -1057.2, 721.4, -1070.9, 722.8, -1077.8, 716.1, -1083, 690.5, -1084.5, 672.8, -1081.7, 658.2, -1074, 646.2, -1061.5, 643, -1055.5, 639.3, -1058.9,
    636.7, -1062.6, 636.5, -1069.7, 640.9, -1087.4];
  // the footways in and around them (highway=footway: w533750703, w533750689, w533750690, w533750691, w533750692, w533750693, w533750696)
  const PATHS = [
    [719.9, -1083.7, 707.5, -1088.7, 691.5, -1090.2, 655.6, -1098.2, 648.7, -1072.9, 640.4, -1067.9, 648.7, -1110.4, 653.4, -1123.5, 667, -1133.6,
    674.7, -1137.7, 694.7, -1143.2, 720.8, -1146.1, 738.8, -1142.6, 770.3, -1130.9, 778.1, -1124.4, 779.9, -1118.1, 785.5, -1111.7, 789, -1097.9, 796,
    -1084.8, 796.3, -1082.9],
    [733.3, -1082.1, 727.7, -1084.5, 721.8, -1089, 710.4, -1091.6, 693, -1093.5],
    [715.6, -1098.4, 724.3, -1094.6, 730.8, -1088.6, 733.3, -1082.1, 740.3, -1074.4, 760.7, -1070.4, 769.2, -1063.2],
    [693, -1093.5, 705, -1094.5, 715.6, -1098.4, 712.7, -1102.1, 699.9, -1109.6, 702, -1128],
    [672, -1103.6, 684.1, -1096.1, 693, -1093.5, 691.5, -1090.2],
    [648.7, -1110.4, 657.8, -1103.9, 672, -1103.6, 679.3, -1106.6, 699.9, -1109.6],
    [702, -1128, 705.1, -1126.4, 716.5, -1105.5, 710.4, -1100, 696.8, -1097.2, 683.8, -1101.2, 677.4, -1108.9, 688.2, -1116.6, 696.7, -1120.9, 702,
    -1128]];
  // the walls between the basins (barrier=wall: w533750697 to w533750702)
  const WALLS = [
    [761.9, -1062.5, 736.3, -1072.2, 726.9, -1083.1, 720.8, -1087.5, 712.9, -1090, 705.5, -1090.7],
    [734.9, -1083.2, 752.1, -1077.4],
    [709.5, -1092.7, 715, -1093.9, 720.3, -1093, 724.9, -1090, 727.3, -1086.5],
    [678.8, -1103.4, 685.1, -1098.2, 693.9, -1095.2, 700.5, -1095.4, 710.7, -1098.1],
    [644.4, -1078, 650.7, -1104, 686.9, -1093.9]];
  // the bare lava by the water (natural=bare_rock: w1179689455, w1424641651 to w1424641654, w1424775207, w1424775208, w365040020, w782228133,
  // w782228134, w782228135, w782228138, w782228139, w782228144)
  const LAVA = [
    [744.9, -1126.5, 756.4, -1124.6, 761.1, -1125.9, 753.7, -1129.5, 746.5, -1129.8, 744.9, -1126.5],
    [799.1, -1036, 788.6, -1046.5, 783.8, -1049.5, 767.6, -1069.7, 756.2, -1074.6, 742.2, -1083.2, 718.3, -1094.8, 699.1, -1116, 675.6, -1106.8,
    660.6, -1105.1, 642.2, -1114.1, 630.5, -1058.2, 614.4, -1043.9, 612, -1060.6, 615.7, -1078.8, 621.9, -1097.6, 621, -1109.6, 606.2, -1108.5, 604.1,
    -1128, 618.3, -1140.4, 642.4, -1156.3, 664, -1164.7, 670.9, -1175.2, 685.2, -1185.3, 683, -1200.3, 687.3, -1205.9, 704.6, -1210.5, 697.3, -1244,
    699.5, -1254.1, 715.1, -1258.3, 730.2, -1252.9, 735.7, -1242, 732, -1228.9, 718.1, -1222.5, 714.4, -1209.6, 738, -1193.9, 781.9, -1186.9, 783.8,
    -1167.7, 801.4, -1173.4, 808.8, -1149.6, 802.4, -1122.3, 804.9, -1078, 799.6, -1067.5, 802.8, -1061.1, 799.1, -1036],
    [877.8, -1087.8, 834.2, -1085.5, 832.1, -1096.8, 866.3, -1113.2, 877.8, -1087.8],
    [877.8, -1087.8, 866.3, -1113.2, 896.9, -1118.1, 907.3, -1107.8, 926, -1098, 944.3, -1095, 932.3, -1074.4, 914.7, -1077.4, 911.7, -1093.6, 892.7,
    -1088.6, 877.8, -1087.8],
    [932.3, -1074.4, 942.8, -1066.3, 957.8, -1068.5, 967.4, -1081.7, 958.1, -1092, 944.3, -1095, 932.3, -1074.4],
    [1207.9, -1114.4, 1202.7, -1104.7, 1196.7, -1107.5, 1200.7, -1118.9, 1203.2, -1118.9, 1207.9, -1114.4],
    [1207.9, -1114.4, 1209.6, -1112.2, 1213.1, -1111.4, 1216.6, -1101.5, 1206, -1102.8, 1202.7, -1104.7, 1207.9, -1114.4],
    [1098.4, -1049.8, 1096.2, -1044.1, 1096.5, -1038.3, 1089.5, -1031.9, 1095.8, -1024.9, 1104.3, -1020.9, 1117.6, -1017.4, 1125.9, -1012.4, 1129.7,
    -1018.8, 1113.3, -1031.9, 1114.1, -1032.9, 1131.4, -1020.5, 1148.7, -1005, 1142.5, -992.5, 1119.6, -1010.1, 1111.5, -1010.9, 1108, -1009.4,
    1104.2, -1005.4, 1103.1, -998.6, 1097.4, -993.4, 1070.3, -986.4, 1036.2, -1001.5, 1031.6, -993.4, 1006.8, -986.9, 978.1, -998.5, 978.8, -1012.8,
    946.9, -1009.8, 943.1, -1015.4, 942.2, -1023.3, 870.7, -1017.3, 868, -1014.6, 858.3, -1016.1, 852.7, -1013.6, 847.9, -1007.9, 829.2, -1008.8,
    832.8, -1000.8, 817.9, -991.8, 807.7, -972.3, 802.7, -965.3, 797.7, -962.8, 792.5, -962.3, 785.3, -966.9, 773.7, -988.3, 773.9, -1011.3, 777.8,
    -1008.5, 783.7, -1014.3, 789, -1025.3, 785.8, -1044.5, 788.6, -1046.5, 799.1, -1036, 792.7, -1028.3, 791.5, -1019.6, 789.4, -1015.3, 784.4,
    -1009.8, 779.4, -994.7, 785.8, -990.7, 789.3, -990.2, 793.6, -992, 798.7, -996.8, 799.6, -999, 801.6, -997.7, 803.2, -991.3, 800.4, -988.6, 801.1,
    -987.6, 810.2, -990.3, 811.5, -993.3, 820.2, -997.5, 823, -1000.5, 825, -1004.1, 824.5, -1008.6, 825.6, -1010.5, 830.9, -1013.1, 832.8, -1016,
    833, -1025, 836.7, -1029.3, 841.1, -1029.6, 846.2, -1024.3, 850.3, -1022.1, 862.2, -1022.7, 881.2, -1030.4, 903.1, -1025.7, 916.2, -1027.9, 918,
    -1029.8, 916.6, -1031, 894.5, -1031.8, 894.3, -1034, 906, -1043.3, 908.3, -1043.3, 908.5, -1038.6, 910.5, -1037.5, 918.7, -1040.9, 921.1, -1045.1,
    919.3, -1049.8, 921.4, -1050.4, 926.3, -1050.5, 927, -1049.1, 925.4, -1043, 934.1, -1046.4, 935.5, -1045.2, 936.1, -1039.1, 947.1, -1034.6, 957.1,
    -1032.5, 959.8, -1035, 960.4, -1038.1, 966.9, -1036.8, 972.9, -1040.9, 976.5, -1038.3, 978.3, -1038.8, 980, -1041.8, 989.5, -1038.9, 991.6,
    -1036.6, 997.8, -1036.2, 1008.7, -1039.9, 1017, -1038.7, 1015.1, -1032.5, 1010.1, -1032.5, 1009, -1030.3, 1006.8, -1029.5, 1006.2, -1031, 1004.4,
    -1028, 1011.3, -1010.5, 1016.1, -1002.6, 1021.8, -1001.1, 1021.5, -1004.3, 1044.8, -1019.7, 1047.5, -1020.5, 1054.7, -1018.4, 1057.4, -1021,
    1060.1, -1021.2, 1061.6, -1019.5, 1070.3, -1031.3, 1075.6, -1031.8, 1078.2, -1030.6, 1080.4, -1035, 1076.2, -1036.5, 1094.5, -1049.2, 1096.4,
    -1053.7, 1098.8, -1055.6, 1104.6, -1057.2, 1106.8, -1059, 1107.9, -1054.1, 1102, -1054.4, 1098.4, -1049.8],
    [1194.1, -1024.1, 1184.5, -1018.1, 1176.1, -1033.1, 1166.6, -1033.5, 1156.3, -1044, 1149.8, -1056.6, 1138.1, -1065.8, 1141.1, -1067.7, 1150,
    -1061.3, 1156.3, -1054.6, 1160.3, -1056.4, 1164, -1054.7, 1194.1, -1024.1],
    [1140.2, -1034.1, 1141.1, -1029, 1152.3, -1022.1, 1158.4, -1009.3, 1156.2, -1006.8, 1131.5, -1028.5, 1133.7, -1034.2, 1140.2, -1034.1],
    [1123.6, -1081.4, 1123.5, -1085.2, 1131.8, -1084, 1138.3, -1078, 1145.2, -1077.4, 1151.4, -1071.3, 1154.7, -1069.2, 1158.7, -1068.9, 1163.3,
    -1060.2, 1171.9, -1052.8, 1179.2, -1050.2, 1192.1, -1041.6, 1201.8, -1030.2, 1210.6, -1027.7, 1223.1, -1018.6, 1229.8, -1026.9, 1231.6, -1031.2,
    1231.7, -1039.2, 1234.8, -1044.3, 1237.8, -1053.5, 1237.7, -1056.4, 1235.8, -1055.8, 1236.4, -1060.5, 1238.6, -1064.5, 1241.3, -1065.6, 1248.8,
    -1073.3, 1252.6, -1083.1, 1251.5, -1084.7, 1255.5, -1090.8, 1255.2, -1098.3, 1250.6, -1095.9, 1249.7, -1093.9, 1247.9, -1097.3, 1245.5, -1096.2,
    1247, -1092.3, 1249.1, -1091.1, 1248.9, -1087.8, 1242.7, -1085.1, 1244.7, -1089.8, 1241.1, -1093.5, 1238.5, -1104.2, 1234.5, -1106.1, 1233.2,
    -1105, 1238.5, -1092.6, 1238.9, -1088.3, 1237.1, -1083.6, 1238.8, -1077.3, 1236.8, -1078.1, 1235.4, -1081.6, 1235.8, -1090, 1231.1, -1101.2, 1225,
    -1104.2, 1223.5, -1101.2, 1231.7, -1089.6, 1232.7, -1082.5, 1228.9, -1086.7, 1224.4, -1087.5, 1222.2, -1091.6, 1219.1, -1093.5, 1217.7, -1092.6,
    1219.6, -1089.5, 1219.9, -1086.2, 1218.8, -1084.8, 1216.4, -1090.2, 1211.3, -1093.8, 1210.6, -1096.8, 1204.2, -1100.4, 1200.6, -1100.3, 1199.3,
    -1096.5, 1203.4, -1092.4, 1207, -1091.1, 1207.9, -1093.7, 1209.5, -1093.4, 1213.8, -1084, 1205.7, -1083, 1198, -1090.1, 1187, -1094.9, 1177.3,
    -1088.1, 1176.4, -1077.8, 1183.9, -1066.5, 1199.4, -1058.1, 1208.8, -1051.2, 1209.6, -1048.8, 1214.6, -1044.5, 1216.4, -1040.3, 1214.2, -1037.4,
    1212.1, -1038.3, 1206.8, -1046.4, 1202.5, -1050.1, 1189.5, -1058.2, 1177.1, -1068.5, 1173.7, -1068.9, 1173, -1072.2, 1170.8, -1074.3, 1168.3,
    -1073.1, 1167.9, -1076.5, 1158.8, -1086.4, 1156.4, -1084.9, 1156.2, -1086.3, 1151.2, -1088.6, 1146.6, -1084, 1144.7, -1087.2, 1141.5, -1087.6,
    1139.7, -1085.3, 1138.6, -1085.7, 1136.7, -1089.1, 1140.3, -1090, 1143.2, -1098.6, 1142.8, -1104.3, 1140.1, -1106.6, 1134.8, -1105.5, 1133.5,
    -1103.2, 1134.4, -1100.9, 1130.7, -1096.9, 1129.4, -1101.4, 1126.1, -1102.1, 1117.5, -1082.1, 1113.2, -1076.4, 1111.6, -1068.4, 1116.3, -1069,
    1123.4, -1076.5, 1123.6, -1081.4],
    [1111.8, -1052.3, 1114.6, -1056.4, 1124.3, -1054.8, 1127.9, -1051.9, 1125.8, -1049.8, 1117.6, -1048.2, 1111.8, -1052.3],
    [1139.2, -1059, 1139, -1050.1, 1133.2, -1048.6, 1148.4, -1035.9, 1148, -1046.8, 1145, -1055.5, 1139.2, -1059],
    [1105, -1040.1, 1119.9, -1036.7, 1125.5, -1032.3, 1127, -1033.8, 1126.5, -1035.9, 1114.2, -1041.5, 1106.1, -1042.2, 1105, -1040.1]];
  // the shingle bays (natural=shingle: w1382998315, w1382998316)
  const SHINGLE = [
    [76.9, -878.3, 114.7, -883.3, 140, -892.7, 206.1, -940, 279.6, -984.6, 303.9, -996, 310.1, -1006.3, 318.8, -1008.4, 341.1, -999.3, 368.4, -996.3,
    403.9, -998.6, 437.7, -1005.5, 486.5, -1023.6, 541.9, -1038.5, 590.5, -1038.9, 519.1, -1004.7, 424.6, -981.1, 327.3, -972.8, 250.9, -939.8, 166.2,
    -889.1, 109.8, -866.2, 76.9, -878.3],
    [-403.5, -1049.9, -390.8, -1043.8, -358.7, -1024, -323.6, -1011.3, -305.1, -999.5, -272.2, -985.3, -174.8, -952.1, -44.4, -901.4, -113.2, -910.9,
    -284.6, -974.9, -392, -1032.9, -403.5, -1049.9]];

  // the islets off the coast (natural=coastline rings: w4042623, w51939905, w629196037, w1171540049, w1171540050): the cut leaves them and 10 m round them as the terrain has them
  const ISLETS = [
    [1369.7, -1165.0, 1370.8, -1158.1, 1377.2, -1156.3, 1378.4, -1165.5, 1384.3, -1170.0, 1398.7, -1171.2, 1412.5, -1178.6, 1434.7, -1182.3, 1440.1,
    -1191.4, 1436.5, -1194.8, 1442.4, -1199.4, 1459.7, -1205.0, 1462.7, -1209.2, 1468.8, -1210.5, 1482.2, -1221.4, 1486.0, -1219.1, 1489.1, -1227.5,
    1491.7, -1229.3, 1497.8, -1228.3, 1501.5, -1233.4, 1500.6, -1235.9, 1493.4, -1237.1, 1482.2, -1233.6, 1480.0, -1227.8, 1475.8, -1226.1, 1456.5,
    -1236.0, 1428.7, -1244.2, 1418.1, -1242.1, 1384.7, -1247.4, 1378.3, -1246.5, 1371.0, -1254.5, 1362.6, -1257.7, 1357.5, -1263.2, 1338.1, -1265.2,
    1319.2, -1276.2, 1307.9, -1289.9, 1301.7, -1303.4, 1292.1, -1310.2, 1287.4, -1307.7, 1268.1, -1310.5, 1244.9, -1307.4, 1242.8, -1303.8, 1237.7,
    -1305.5, 1256.1, -1283.0, 1262.8, -1279.4, 1274.7, -1253.6, 1286.5, -1240.2, 1282.9, -1235.6, 1285.4, -1232.1, 1281.2, -1217.4, 1278.4, -1217.4,
    1274.8, -1210.2, 1269.8, -1208.5, 1270.7, -1205.6, 1275.7, -1205.0, 1273.4, -1195.6, 1283.6, -1196.9, 1286.5, -1191.7, 1298.1, -1188.4, 1301.2,
    -1188.9, 1297.7, -1192.0, 1300.3, -1195.9, 1309.6, -1196.6, 1316.9, -1194.5, 1337.9, -1182.6, 1344.6, -1173.5, 1354.0, -1173.0, 1356.5, -1163.8,
    1362.7, -1162.2, 1361.7, -1165.2, 1363.8, -1166.3, 1369.7, -1165.0],
    [1324.8, -1152.0, 1308.8, -1154.9, 1301.4, -1159.0, 1291.3, -1171.2, 1273.2, -1175.5, 1268.7, -1170.6, 1268.6, -1164.7, 1265.2, -1168.6, 1262.9,
    -1164.6, 1258.9, -1169.8, 1255.1, -1153.1, 1256.9, -1141.0, 1261.9, -1136.8, 1274.0, -1131.0, 1282.4, -1129.9, 1287.5, -1125.6, 1292.6, -1125.5,
    1310.8, -1112.2, 1317.0, -1099.8, 1327.5, -1098.3, 1337.5, -1093.6, 1346.9, -1097.5, 1351.0, -1108.3, 1347.2, -1115.4, 1351.3, -1121.3, 1338.3,
    -1130.6, 1338.2, -1137.2, 1335.4, -1142.4, 1324.8, -1152.0],
    [904.4, -1099.7, 900.1, -1106.5, 894.8, -1104.5, 889.1, -1112.2, 883.8, -1108.5, 877.0, -1109.0, 873.3, -1103.5, 863.5, -1098.2, 847.2, -1099.7,
    844.9, -1094.0, 851.4, -1095.7, 866.5, -1093.5, 878.0, -1094.5, 877.5, -1097.2, 894.8, -1094.7, 896.1, -1097.2, 901.1, -1093.5, 904.4, -1099.7],
    [954.7, -1085.0, 948.8, -1088.4, 949.0, -1083.4, 935.2, -1088.9, 931.8, -1086.5, 924.4, -1086.8, 921.8, -1083.0, 926.1, -1079.1, 927.0, -1083.0,
    931.1, -1079.8, 934.4, -1082.4, 940.1, -1075.7, 939.5, -1072.1, 944.4, -1079.4, 952.2, -1080.4, 952.1, -1071.5, 961.2, -1078.0, 954.7, -1085.0],
    [1212.6, -1104.7, 1212.2, -1110.2, 1208.0, -1110.4, 1201.9, -1117.3, 1199.6, -1107.6, 1206.3, -1104.5, 1209.2, -1104.1, 1209.4, -1106.8, 1212.6,
    -1104.7]];

  const W = 22, EDGE = 1.4, PAD = 160, GC = 8;   // (the cut's width inland; the shore's height over the sea; the distance grid's margin and cell)
  const LAND = [1024.7, -784.3];                 // (a point on land: the finish line, for the coastline's side)
  let SEA = 0, CUR = null, SD = null, BLD = [];  // (the sea level; the T this coast was cut for; the signed distance to the coastline; the
                                                 // buildings by the coast, which keep their ground)

  const ring = (a) => (a[0] === a[a.length - 2] && a[1] === a[a.length - 1] ? a.slice(0, -2) : a);
  const bbox = (a) => { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); z0 = Math.min(z0, a[i + 1]); z1 = Math.max(z1, a[i + 1]); }
    return [x0, x1, z0, z1]; };
  const pip = (a, x, z) => { let c = false; for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) {
    const xi = a[i], zi = a[i + 1], xj = a[j], zj = a[j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const POLY = (a) => { const r = ring(a); return { a: r, b: bbox(r) }; };
  const PL = POLY(POOLS), LV = LAVA.map(POLY), SH = SHINGLE.map(POLY), IS = ISLETS.map(POLY);
  const inP = (p, x, z) => x >= p.b[0] && x <= p.b[1] && z >= p.b[2] && z <= p.b[3] && pip(p.a, x, z);
  const nearIslet = (x, z, m) => { for (const p of IS) { if (x < p.b[0] - m || x > p.b[1] + m || z < p.b[2] - m || z > p.b[3] + m) continue;
    if (pip(p.a, x, z)) return true; const a = p.a;
    for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) { const ax = a[j], az = a[j + 1], ex = a[i] - ax, ez = a[i + 1] - az, L2 = ex * ex + ez * ez || 1;
      let t = ((x - ax) * ex + (z - az) * ez) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; if (Math.hypot(ax + ex * t - x, az + ez * t - z) < m) return true; } }
    return false; };

  // the signed distance to the coastline (+ on land), on a grid of 8 m: from the nearest segment, at a corner from the two segments' normals;
  // NaN where the nearest point is the way's end (out past the map's piece of the coast)
  function rawSD(x, z) {
    const C = COAST, n = C.length / 2; let bd = Infinity, bi = -1, bt = 0;
    for (let i = 0; i < n - 1; i++) { const ax = C[2 * i], az = C[2 * i + 1], ex = C[2 * i + 2] - ax, ez = C[2 * i + 3] - az, L2 = ex * ex + ez * ez || 1;
      let t = ((x - ax) * ex + (z - az) * ez) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const px = ax + ex * t - x, pz = az + ez * t - z, d = px * px + pz * pz;
      if (d < bd) { bd = d; bi = i; bt = t; } }
    if ((bi === 0 && bt === 0) || (bi === n - 2 && bt === 1)) return NaN;
    const nrm = (i) => { const ex = C[2 * i + 2] - C[2 * i], ez = C[2 * i + 3] - C[2 * i + 1], l = Math.hypot(ex, ez) || 1; return [-ez / l, ex / l]; };
    let N = nrm(bi), vx = C[2 * bi], vz = C[2 * bi + 1];
    if (bt === 0) { const M = nrm(bi - 1); N = [N[0] + M[0], N[1] + M[1]]; }
    else if (bt === 1) { const M = nrm(bi + 1); N = [N[0] + M[0], N[1] + M[1]]; vx = C[2 * bi + 2]; vz = C[2 * bi + 3]; }
    else { vx = C[2 * bi]; vz = C[2 * bi + 1]; }
    return Math.sqrt(bd) * ((x - vx) * N[0] + (z - vz) * N[1] >= 0 ? 1 : -1);
  }
  function buildSD() {
    const b = bbox(COAST), x0 = b[0] - PAD, z0 = b[2] - PAD, nx = Math.ceil((b[1] - b[0] + 2 * PAD) / GC) + 1, nz = Math.ceil((b[3] - b[2] + 2 * PAD) / GC) + 1;
    const flip = rawSD(LAND[0], LAND[1]) >= 0 ? 1 : -1, d = new Float32Array(nx * nz);
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) d[k * nx + i] = flip * rawSD(x0 + i * GC, z0 + k * GC);
    return { x0, z0, nx, nz, d, flip };
  }
  function sdAt(x, z) {
    const S = SD, u = (x - S.x0) / GC, v = (z - S.z0) / GC, i = Math.floor(u), k = Math.floor(v);
    if (i < 0 || k < 0 || i >= S.nx - 1 || k >= S.nz - 1) return NaN;
    const fu = u - i, fv = v - k, o = k * S.nx + i, d = S.d;
    return (d[o] * (1 - fu) + d[o + 1] * fu) * (1 - fv) + (d[o + S.nx] * (1 - fu) + d[o + S.nx + 1] * fu) * fv;
  }

  // the ground cut back to the coastline (inside the model's far ground, API.vrFar, which the terrain reads at call time)
  function carve(x, z, h0) {
    const s = sdAt(x, z); if (!(s < W + 8) || nearIslet(x, z, 10)) return h0;
    let h = h0;
    if (s < 0) h = Math.min(h0, Math.max(SEA - 8, SEA - 1.2 + 0.35 * s));
    else if (h0 > SEA + EDGE) h = SEA + EDGE + (h0 - SEA - EDGE) * sstep(0, W, s);
    if (inP(PL, x, z)) h = Math.min(h, SEA - 0.8);                         // (the pools' basins under the sea's level)
    else { for (const p of LV) if (s < 30 && inP(p, x, z)) { h = Math.min(h, SEA + 0.5); break; }
      for (const p of SH) if (inP(p, x, z)) { h = Math.min(h, SEA + 0.3 + 0.12 * Math.max(0, s)); break; } }
    if (h === h0) return h0;
    let k = sstep(36, 70, API.vrDist(x, z));
    for (const b of BLD) { const d = Math.hypot(x - b.x, z - b.z) - b.r; if (d < 12) k *= sstep(2, 12, d); }   // (a house at the shore keeps its ground)
    return h0 + (h - h0) * k;
  }
  function install() {
    if (!API.vrFar || API.vrFar.__pm) return;
    const f0 = API.vrFar, f = function (x, z) { const h = f0(x, z); return CUR && T === CUR && SD ? carve(x, z, h) : h; };
    f.__pm = true; API.vrFar = f;
  }

  const basePre = LK.pre;
  LK.pre = function (o) {
    const bl = (o.blds || []).slice(), r = basePre.call(this, o); if (!T || !o.P || !o.P.D) return r;   // (the base takes the buildings over)
    SEA = -o.P.D.base; if (!SD) SD = buildSD(); CUR = T;
    BLD = bl.map(b => ({ x: b.x, z: b.z, r: Math.hypot(b.L, b.W) / 2 })).filter(b => sdAt(b.x, b.z) < W + 20 + b.r);
    install();
    return r;
  };

  /* ---- the coast's rock, the pools, the lava and the shingle: after the road's own world (out.portomoniz.coast: what was built, the tests) ---- */
  const base = LK.extra;
  LK.extra = function (o) { const r = base.call(this, o); if (CUR !== T || !SD) return r;
    const mine = lay(o); if (o.out.portomoniz) o.out.portomoniz.coast = mine; else o.out.portomonizCoast = mine; return r; };

  const BASALT = [0.31, 0.29, 0.28], WET = [0.21, 0.205, 0.2], TUFF = [0.52, 0.3, 0.22], LEDGE = [0.33, 0.4, 0.22], LAVAC = [0.27, 0.255, 0.245];
  const CONC = [0.7, 0.69, 0.66], WALLC = [0.87, 0.86, 0.82], POOLW = [0.17, 0.46, 0.5], PEBBLE = [0.56, 0.54, 0.5], RUST = [0.33, 0.26, 0.22];
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const smooth = (x, z) => 0.5 + 0.5 * Math.sin(x * 0.013 + z * 0.009 + 1.7) * Math.cos(z * 0.017 - x * 0.006);
  const hsh = (x, z) => rpHash(Math.round(x * 4) | 0, Math.round(z * 4) | 0);

  function lay({ root, matV, out }) {
    const ch = new Chunks(4000), g = ch.get(0, 0), R = rng(5713), st = { cliff: 0, shore: 0, boulders: 0, poolRocks: 0, paths: 0, walls: 0, lava: 0, shingle: 0, foam: 0, poolRim: 0, lavaBlocks: 0 };
    const B = out.ground ? new THREE.Box3().setFromObject(out.ground) : null;   // (only over the world's ground: past its edge the sea alone)
    const nearRoad = (x, z) => API.vrDist(x, z) < 30 || (B && (x < B.min.x + 12 || x > B.max.x - 12 || z < B.min.z + 12 || z > B.max.z - 12));

    // the coastline walked every 6 m: the frame (the normal towards land), the ground at the rows inland
    const C = COAST, smp = [];
    for (let i = 0, acc = 0; i < C.length / 2 - 1; i++) {
      const ax = C[2 * i], az = C[2 * i + 1], ex = C[2 * i + 2] - ax, ez = C[2 * i + 3] - az, L = Math.hypot(ex, ez); if (L < 0.01) continue;
      const tx = ex / L, tz = ez / L, nx = -tz * SD.flip, nz = tx * SD.flip;
      for (; acc < L; acc += 6) smp.push({ x: ax + tx * acc, z: az + tz * acc, nx, nz });
      acc -= L;
    }
    const ROWS = [-2.5, 0, 4, 9, 15, 22];
    for (const p of smp) {
      p.skip = nearRoad(p.x, p.z) || inP(PL, p.x, p.z) || LV.some(q => inP(q, p.x + p.nx * 2, p.z + p.nz * 2));
      const j = (hsh(p.x, p.z) - 0.5) * 1.2; let prev = -Infinity;
      p.v = ROWS.map((d, r) => { const x = p.x + p.nx * (d + j * (r ? 1 : 0)), z = p.z + p.nz * (d + j * (r ? 1 : 0));
        let y = r === 0 ? SEA - 1.6 : Math.max(caGround(x, z) + 0.3, SEA + 0.2); y = Math.max(y, prev); prev = y;
        return [x - p.nx * 0.8, y, z - p.nz * 0.8]; });
      p.rise = p.v[ROWS.length - 1][1] - SEA;
    }
    // the foam: a flat fan on the water, white in the middle and the sea's green-blue at its ragged rim (round a boulder, off the pools)
    // (the rim in the deep water's own blue, so the foam fades into the sea and shows no edge)
    const FOAM = [0.9, 0.93, 0.93], FOAM2 = [0.17, 0.35, 0.47], yF = SEA + 0.1;
    const blob = (x, z, r) => { const n = 7, c = [x, yF + 0.02, z], q = [];
      for (let k = 0; k < n; k++) { const t = (k + R() * 0.7) / n * Math.PI * 2, rr = r * (0.6 + 0.6 * R()); q.push([x + Math.cos(t) * rr, yF, z + Math.sin(t) * rr]); }
      for (let k = 0; k < n; k++) g.triUp(c, q[k], q[(k + 1) % n], [FOAM, FOAM2, FOAM2]); st.foam++; };
    // a ring walked in pieces of at most `step` m, with its outward normal (the side the ring's own test says is outside)
    const walk = (P, step, f) => { const a = P.a, m = a.length; let sg = 0;
      for (let i = 0, j = m - 2; i < m && !sg; j = i, i += 2) { const ex = a[i] - a[j], ez = a[i + 1] - a[j + 1], L = Math.hypot(ex, ez); if (L < 0.5) continue;
        sg = pip(a, (a[i] + a[j]) / 2 + ez / L * 0.25, (a[i + 1] + a[j + 1]) / 2 - ex / L * 0.25) ? -1 : 1; }
      for (let i = 0, j = m - 2; i < m; j = i, i += 2) { const ax = a[j], az = a[j + 1], ex = a[i] - ax, ez = a[i + 1] - az, L = Math.hypot(ex, ez); if (L < 0.05) continue;
        const n = Math.max(1, Math.round(L / step)), nx = sg * ez / L, nz = -sg * ex / L;
        for (let k = 0; k < n; k++) f(ax + ex * k / n, az + ez * k / n, ax + ex * (k + 1) / n, az + ez * (k + 1) / n, nx, nz); } };
    // a band of surf along a piece of a ring, from just inside it (under the rock) out over the water; only where the water is there
    // (the width a function of the point, so two neighbouring pieces meet at the same width)
    const surf = (ax, az, bx, bz, nx, nz, d0, w0, w1) => { const wa = w0 + w1 * hsh(ax * 0.37 + 2.2, az * 0.37 - 0.4), wb = w0 + w1 * hsh(bx * 0.37 + 2.2, bz * 0.37 - 0.4);
      if (!(caGround(ax + nx * (d0 + wa), az + nz * (d0 + wa)) < SEA - 0.1)) return;
      const F = (x, z, d) => [x + nx * d, yF, z + nz * d];
      g.quadUp(F(ax, az, d0), F(bx, bz, d0), F(bx, bz, d0 + wb), F(ax, az, d0 + wa), [FOAM, FOAM, FOAM2, FOAM2]); st.foam++; };
    const rockCol = (v, r, p) => { const t = v[1] - SEA; if (t < 1.3) return mul(WET, 0.9 + 0.2 * hsh(v[0], v[2]));
      const k = 0.86 + 0.28 * hsh(v[0] + 0.5, v[2]);
      if (r > 1) { const run = ROWS[r] - ROWS[r - 1], dy = v[1] - p.v[r - 1][1]; if (t > 6 && dy / run < 0.75) return mul(LEDGE, k); }
      const band = (t + 9 * smooth(v[0], v[2])) % 26; return band > 16 && band < 20.5 ? mul(TUFF, k) : mul(BASALT, k); };
    for (let i = 0; i < smp.length - 1; i++) {
      const a = smp[i], b = smp[i + 1]; if (a.skip || b.skip || Math.hypot(a.x - b.x, a.z - b.z) > 9) continue;
      const cliff = a.rise > 9 && b.rise > 9, top = cliff ? ROWS.length - 1 : 2;
      const inn = [(a.x + b.x) / 2 + a.nx * 40, SEA - 30, (a.z + b.z) / 2 + a.nz * 40];
      for (let r = 0; r < top; r++) {
        const A = a.v[r], B = b.v[r], Cc = b.v[r + 1], D = a.v[r + 1];
        if (Cc[1] - B[1] < 0.05 && D[1] - A[1] < 0.05) continue;
        g.quadO(A, B, Cc, D, null, inn, null, [rockCol(A, r, a), rockCol(B, r, b), rockCol(Cc, r + 1, b), rockCol(D, r + 1, a)]);
      }
      if (cliff) st.cliff++; else st.shore++;
      // the boulders at the foot of the cliffs, the rocks along the low shore
      if (R() < (cliff ? 0.38 : 0.3)) { const d = -3.5 + R() * 4, rr = cliff ? 0.9 + R() * 1.5 : 0.5 + R() * 1.0, bx = a.x + a.nx * d, bz = a.z + a.nz * d;
        ico(g, bx, SEA - 0.2 * rr, bz, rr, cliff ? 0.75 : 0.55, mul(BASALT, 0.8 + 0.25 * R()), R, 0.35); st.boulders++;
        if (d < -1.2) blob(bx, bz, rr * (cliff ? 1.9 : 1.5)); }   // (the swell breaking round the boulder in the water)
      // the surf at the rock's foot: a broken white band on the water, from inside the rock out over the sea, white at the rock and the sea's
      // own green-blue at its outer edge; wider at the cliffs, where the Atlantic's swell breaks
      if (hsh(a.x + 3.1, a.z - 1.7) > 0.2) { const wd = (p) => 0.3 + (cliff ? 2.2 : 1.1) * (0.6 + 0.9 * hsh(p.x - 2.3, p.z + 4.1)), F = (p, d) => [p.x + p.nx * d, yF, p.z + p.nz * d];
        g.quadUp(F(a, -0.3), F(b, -0.3), F(b, -wd(b)), F(a, -wd(a)), [FOAM, FOAM, FOAM2, FOAM2]); st.foam++; }
    }

    // the natural pools: the basins' water, the black lava between them, the footways and the walls
    { const A = PL.a, n = A.length / 2, yW = SEA + 0.14;
      const tri = THREE.ShapeUtils.triangulateShape(Array.from({ length: n }, (_, k) => new THREE.Vector2(A[2 * k], A[2 * k + 1])), []);
      for (const [i, j, k] of tri) g.triUp([A[2 * i], yW, A[2 * i + 1]], [A[2 * j], yW, A[2 * j + 1]], [A[2 * k], yW, A[2 * k + 1]], [POOLW, POOLW, POOLW]);
      const segs = []; for (const w of PATHS.concat(WALLS)) for (let k = 0; k < w.length - 2; k += 2) segs.push([w[k], w[k + 1], w[k + 2], w[k + 3]]);
      const segD = (x, z) => { let m = Infinity; for (const [ax, az, bx, bz] of segs) { const ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez || 1;
        const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / L2)); m = Math.min(m, Math.hypot(ax + ex * t - x, az + ez * t - z)); } return m; };
      const strip = (w, wid, y0, y1, col, top) => { for (let k = 0; k < w.length - 2; k += 2) { const ax = w[k], az = w[k + 1], bx = w[k + 2], bz = w[k + 3], L = Math.hypot(bx - ax, bz - az);
        if (L < 0.05) continue; box(g, (ax + bx) / 2, y0, (az + bz) / 2, L + wid * 0.5, y1 - y0, wid, Math.atan2(bz - az, bx - ax), col, top, true); } };
      for (const w of PATHS) { strip(w, 2.0, SEA - 0.9, SEA + 1.45, mul(CONC, 0.9), CONC); st.paths++; }
      for (const w of WALLS) { strip(w, 0.6, SEA - 0.9, SEA + 1.9, mul(WALLC, 0.93), WALLC); st.walls++; }
      const b = PL.b;
      // the basins' rim: wet black stone from under the water up onto the lava round them; off the seaward side the swell's foam (the sea
      // comes over the outer rocks into the pools)
      walk(PL, 6, (ax, az, bx, bz, nx, nz) => { if (nearRoad(ax, az)) return;
        const up = (x, z) => Math.max(caGround(x, z), SEA + 0.3) + 0.05, ox = nx * 1.2, oz = nz * 1.2;
        g.quadUp([ax - nx * 0.2, yW - 0.1, az - nz * 0.2], [bx - nx * 0.2, yW - 0.1, bz - nz * 0.2], [bx + ox, up(bx + ox, bz + oz), bz + oz], [ax + ox, up(ax + ox, az + oz), az + oz],
          [WET, WET, mul(WET, 1.15), mul(WET, 1.15)]); st.poolRim++;
        if (sdAt(ax + nx * 3, az + nz * 3) < 0) surf(ax, az, bx, bz, nx, nz, 0.8, 1.5, 2.5); });
      for (let z = b[2] + 2; z < b[3]; z += 5.5) for (let x = b[0] + 2; x < b[1]; x += 5.5) {
        const px = x + (R() - 0.5) * 3, pz = z + (R() - 0.5) * 3; if (!inP(PL, px, pz) || R() > 0.3 || segD(px, pz) < 3.2) continue;
        const rr = 1.2 + R() * 1.6; ico(g, px, SEA - 0.1, pz, rr, 0.38, mul(LAVAC, 0.8 + 0.3 * R()), R, 0.4); st.poolRocks++; }
    }

    // the bare lava and the shingle: cells over the polygon, the corners on the ground or out of the water (the lava rough, the shingle smooth),
    // the outer corners down into the sea; never inside the pools' outline, never by the road
    const field = (P, cell, yAt, colAt, key) => { const b = P.b;
      for (let z = b[2]; z < b[3]; z += cell) for (let x = b[0]; x < b[1]; x += cell) {
        const cx = x + cell / 2, cz = z + cell / 2; if (!inP(P, cx, cz) || inP(PL, cx, cz) || nearRoad(cx, cz)) continue;
        const v = [[x, z], [x + cell, z], [x + cell, z + cell], [x, z + cell]].map(([vx, vz]) => { const gnd = caGround(vx, vz);
          return [vx, inP(P, vx, vz) ? yAt(vx, vz, gnd) : Math.max(gnd, SEA - 1.2) - 0.2, vz]; });
        g.quadUp(v[0], v[1], v[2], v[3], v.map(colAt)); st[key]++; } };
    // (the lava rough everywhere, not only where the broad swell of `smooth` lifts it: a floor of ~0.4 m with ~1.4 m humps; here and there
    // the rusty red-brown of the oxidised flows)
    for (const p of LV) field(p, 4, (x, z, gnd) => Math.max(gnd + 0.15, SEA + 0.25) + (0.4 + 1.0 * smooth(z, x)) * rpHash(Math.round(x) | 0, Math.round(z) | 0),
      (v) => { const k = 0.8 + 0.35 * hsh(v[0], v[2]); return v[1] < SEA + 0.6 ? mul(WET, 0.95 + 0.15 * hsh(v[0], v[2])) : hsh(v[0] + 7, v[2] - 3) > 0.9 ? mul(RUST, k) : mul(LAVAC, k); }, 'lava');
    // the lava's broken edge to the sea: the surf along it, and loose blocks on the shore, wet low down
    for (const p of LV) walk(p, 5, (ax, az, bx, bz, nx, nz) => { if (!(sdAt(ax, az) < 3) || nearRoad(ax, az) || inP(PL, ax + nx, az + nz)) return;
      if (hsh(ax + 0.7, az - 5.3) > 0.18) surf(ax, az, bx, bz, nx, nz, -0.4, 1.2, 2.4);
      if (R() > 0.3) return;
      const d = R() * 2.5, x = ax + nx * d, z = az + nz * d, rr = 0.6 + R() * 0.7, y = Math.max(caGround(x, z), SEA - 0.4), wet = y < SEA + 0.3;
      ico(g, x, y, z, rr, 0.55, mul(wet ? WET : LAVAC, 0.8 + 0.25 * R()), R, 0.5); st.lavaBlocks++; });
    // the islets off the pools: the swell's white round their foot (only where the islet's ground is out of the water and the sea beside it)
    for (const p of IS) walk(p, 6, (ax, az, bx, bz, nx, nz) => { if (nearRoad(ax, az) || hsh(ax - 1.3, az + 2.9) < 0.25) return;
      if (caGround(ax - nx * 1.5, az - nz * 1.5) > SEA - 0.3) surf(ax, az, bx, bz, nx, nz, -0.5, 1.2, 2.2); });
    for (const p of SH) field(p, 4, (x, z, gnd) => Math.max(gnd + 0.1, SEA + 0.2) + 0.1 * rpHash(Math.round(x) | 0, Math.round(z) | 0),
      (v) => mul(PEBBLE, 0.88 + 0.2 * hsh(v[0], v[2])), 'shingle');

    ch.addTo(root, matV, false, true);
    st.verts = g.P.length / 3;
    return st;
  }
})();
