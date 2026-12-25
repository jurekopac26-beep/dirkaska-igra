/* =========================================================================
   WORLD — Izoard, France: the furniture along the D902 under the col (docs/proge/izoard.md, »Oprema ob cesti«), on top of the shared world of
   the passes (js/world-prelaz.js, PL_LOOK.izoard; its hooks pre and extra wrapped). Places from OpenStreetMap (ODbL 1.0, read 22. 11. 2026);
   all generic: no names, letters or signs on the plates and the board. At the col: the rack the bicycles hang on
   by the saddle, the walkers' guideposts and the board, the wooden benches and the picnic tables in the larch wood, the small mast on the slope, and the
   asphalt paths with their two flights of steps up to the col's obelisk (read 21. 12. 2026); the second, small stone memorial (no inscription),
   the motorcycles' bay and the e-bikes' charging post by the refuge (no brand; read 23. 12. 2026).
   The forest and the woody heath along the road (VEG): IGN BD TOPO, zone_de_vegetation (Licence Ouverte / Etalab 2.0, read 23. 12. 2026).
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
    ['stone', 981.6, 1910.8],   // n13118832737 historic=memorial, memorial=obelisk (its size is not mapped: drawn ~2 m high; no inscription)
    ['moto', 1004.2, 1905.7],   // n13898768932 amenity=motorcycle_parking (a node: the bay's size is not mapped, drawn 5 x 2.2 m)
    ['charge', 854.9, 1534.0],  // n7118933862 amenity=charging_station, bicycle=yes, motorcar=no
  ];
  const CLEAR = { table: 1.8, post: 0.9, mast: 1.5, bench: 1.2, rack: 1.0, board: 1.2, stone: 1.6, moto: 3.0, charge: 1.0 };   // past the barrier (m)
  const ROOM = { table: 2.6, post: 1.2, mast: 2.0, bench: 1.6, rack: 3.2, board: 1.6, stone: 1.8, moto: 3.0, charge: 1.2 };    // the trees and the houses kept off (m)

  // the paths to the obelisk (surface=asphalt) and the two flights of steps (step_count=8, handrail=no, up towards the obelisk; paving stones);
  // the widths are not in the map: 1.5 m. The game's ground (Copernicus DEM, ~30 m) rises only ~0.2 m over a flight: the treads follow it, low
  const PATHS = [
    [[1010.8, 1908.7], [1021.8, 1909.7], [1030.6, 1907.4], [1034.8, 1906.9]],   // w1332426573
    [[1031.7, 1899.0], [1030.6, 1907.4], [1029.6, 1915.3], [1028.7, 1922.7]],   // w1332426568
    [[1021.8, 1909.7], [1029.6, 1915.3], [1033.7, 1916.8]],                     // w1332426571
    [[1036.1, 1916.9], [1043.9, 1917.4]],                                       // w1332426569
  ];
  const STEPS = [[[1034.8, 1906.9], [1037.6, 1907.2]], [[1033.7, 1916.8], [1036.1, 1916.9]]];   // w1332426572, w1332426570
  const PATH_W = 1.5, ASPH = [0.45, 0.45, 0.46], TREAD = [[0.7, 0.67, 0.62], [0.6, 0.57, 0.52]];

  const WOOD = [0.56, 0.43, 0.29], WOOD_T = [0.63, 0.5, 0.34], WOOD_D = [0.42, 0.32, 0.22], PLATE = [0.74, 0.63, 0.45], PANEL = [0.8, 0.77, 0.68];
  const STEEL = [0.62, 0.64, 0.67], MAST = [0.7, 0.71, 0.72], ANT = [0.86, 0.86, 0.84], TYRE = [0.17, 0.17, 0.18], SADDLE = [0.22, 0.22, 0.23];
  const ROCK = [[0.68, 0.65, 0.6], [0.6, 0.57, 0.52]], LINE = [0.93, 0.93, 0.9];
  const FRAMES = [[0.82, 0.2, 0.16], [0.9, 0.9, 0.88], [0.22, 0.46, 0.8]];

  // the forest: IGN BD TOPO, zone_de_vegetation (Licence Ouverte / Etalab 2.0, read 23. 12. 2026), on 8 m cells within 256 m of the road (row by row
  // from the northwest, x0/z0 the first cell's middle; run-length coded as def.lc: a symbol = class * 8 + run - 1): 1 closed conifer forest
  // (forêt fermée de conifères), 2 open forest (forêt ouverte), 3 woody heath (lande ligneuse). Only for the trees and shrubs (PL_LOOK's vegLC): the
  // ground, its colours and the grip stay def.lc's (satellite, 16 m); where the map has no wood, def.lc's own trees stay
  const VEG = { nx: 190, nz: 326, x0: -312, z0: -344, C: 8, rle: 'HfNH__tPIH__lPLCIH__ePOCKH__aPQCMH__XPRCOH__TPTCPBH__QPUCPCH__OPWAPEH__LPYAPFH__JPZAPGH__IPZAPHH__GPaAPIH__EPbAPJH__CPcAPJH__BPdBPJH__APdBPKH_9PfAPKH_9PfAPLH_7PfCPKH_7PfCPLH_5PgCPLH_5PhAPMH_5PhAPNH_3PhBPNH_3PhAPOH_3PgBPPH_2PgAPQH_1PgBPQH_1PgBPQH_1PgAPSH_0PgAPSH_0PYCMAPSH_0PXBIAMAPSH_0PXBIAMAPSH_zPYBIAMAPSH_zPZAIALBPSH_zPZAIALBPSH_yPaAIALAPTH_yPZBIALAPTH_xPaAJAKBPTH_xPaAJAKAPUH_xPZBJAJBPUH_wPaAKAJBPUH_wPZBKAJAPUH_xPZBKAJAPUH_wPaALAJAPUH_wPZBLAIBPUH_wPZAMDPUH_wPZANBPWH_vPYBPfH_uPYAPgH_uPXBPhH_tPXBPhH_sPYAPjH_rPYAPjH_qPZAPkH_pPZAPkH_pPZAPkH_oPaBPkH_nPbAPkH_nPbBPjH_nPcAPjH_mPdBPjH_lPfBPhH_lPgCPfH_lPiEPbH_lPYBPEDPYH_lPXEPFBPYH_kPXBJHIPYH_kPYDPEBPaH_jPbCPmH_jPdFPhH_jPgFPeH_jPlCPdH_jPmBPcH_jPnBPbH_jPoBPaH_jPhAOBPZH_kPfEMBPZH_jPfAKBMBPYH_jPfBKCLAPYH_kPfCKCJAPYH_kPhBLDPYH_lPhBPfH_lPiAPeH_nPYCNBPdH_nPYDNAPdH_nPYDNBPcH_nPYENAPdH_mPYFMBPcH_nPZELBPdH_mPZCIBLAPeH_lQPBSPOAJALBPdH_lXHPLCIBLBPdH_kXHPMBJBLBPcH_kXHPMCJBLBPcH_jXHPMCKGPcH_jXIJRPHDMCPdH_kXDJVPIBPmH_kXCLQPMBPnH_jXEPPCPmH_jXGPOBPmH_kXGPOAPmH_kXFPPBPlH_lXHPNAPmH_kXCBSPNAPCCPZH_lQBVBSPNBMHAPYH_qTCPPBLBNAPYH_wPQCJBJFPYH_xPQEJGPZH_xIBPSHAPZH_zPSHBPZH_vIDPRDLBPYH_wIBPTBNAPYH_xPdBPXH_xKBPYBPXH_yICPZAPXH_yICPZAPXH_2PYBPXH_3PXBPXH_3PXAPYH_0PZBPYH_xPcAPZH_yPbAPZH_yPaBPaH_wPbBPaH_vPcBPgH_pRIRPYAPkH_lUPPAPAAPmH_kTPOBIDKBPoH_hSPPEQCJBPoH_gSPPCUBJAPqH_cTPQBWBIBPrH_aUPPBXAAJBPrH_YXAPNBXABIBPsH_XXCPLBXBCRPsH_WXCPMAXHPsH_TXEPMBXHPsH_SXEPNBXGPtH_SXCPPAXHPtH_RXCPPBXGPtH_RXDPPAXGPuH_QXCPQBXFPvH_PXDPQAXFPvH_QXCPPCXEPwH_PXBPQDXCPxH_PXAPSCXDPxH_PWPSDXDPwH_PWPTCXEPxH_OVPTDXDPzH_MVPTDXDP0H_MRIRPSFXCP1H_LPXGXBP2H_LPXFXCP2H_KPVHBXBP3H_KPUHBXBP4H_JPWHAXAP5H_JPVHAXBPIGPiH_JPUHBXAPHBLCPiH_IPVHBWPGBOAPiH_JPUHBWPFBOBPjH_IPVHBVPDCOBPlH_IPWGWPBBPABPmH_IPWHAVPABPABPFBPZH_IPWHAUPAAPBBPFDPYH_IPUHBUPAAPBAPICPXH_IPTHDTPAAPBAPKBPXH_IPSHDTPAAPBAPKCPWH_IPSHETNBPABPKBPYH_IPSHDTNBPABPKBPZH_HPRHFTMAPBAPLCPYH_IPQHFTMAPBAPLCPZH_IPQHEULAPBAODIBMCPaH_HPPHFVJBPBAOHDIDPZH_IPNGICICUJAPCAMHLPZH_HPNHAMCTJAPCAMHLPaH_HPMHANCSBPDBIHHRGPYH_HPLHBNGPEBKHETFPZH_HPGHCPFDPEAMHBUEPbH_HPGHAPHCPEBNFWCPcH_HPHGPICPEAODXBEPaH_HPKBPJDPDBLEXCFPRaLYH_HPdEPDBKDXEFPPfBH_HPdFPDCIDXFEPOfCH_IPeFPCFXGFPOfAH_JPfFPCEXHEPQaH_MPgFPBEXIEPOaH_OPgFPBDXIEPPZH_OPfHAPADXJEPOaH_OPfHAPACIXJEPNaH_OPgHAPAAKXICPPaH_PPgHAPEXIBPQZAYH_OPfHAJAPEXGBPPZAYH_OPgHDPEXFCPPYAYH_PPhHCPFXEDPNbH_PPhHDPGXCEPMaH_QPkHCPFXAFPLZH_RPlHDPEXADPJH_XPlHDPFWBPKH_YPlHDPFVBPKH_aMRPdAIHBPFVAPJH_cJUMWIRPTFPFUBPGH_fITMXEMTPKGPEUAOH_nSNXFKUPLGPDUBKH_sQNXFLUPLGPDTBJH_vNXENSPLGPDUHFSH_kMTIVOTPJHAPDUHAXCAQH_hLSKUOTPLFPCUGXGH_kOTPASPHSIGPCVDXFH_rJTPATPFUHAPDSDXHH_sTPAUPEWBQDPDFXJH_rTOWPCXDEPAHAXTH_hSOVJSJXHGMHBXVH_gROXVHNXDCXABUH_gQOXVHOXCDWCSH_jOXVHNXDCVH_rOXUHNUAQGVH_tMXVHMSHDUH_vLXWHMRHDUH_xJXXHLRHETH_0XXHKRHESH_5XTHYRH__EXMH__kXNH__iXOH__iXPH__gXQH__gXPH__gXNH__jXNH__jXNH__iXOH__iXPH__hXPH__gXRH__fWCXHH__fVEXHH__eVDXJH__dUFXHH__eQAQHAXIH__pXHH__qXFH__rXEH__tWH__yUH__zTH__1RH______________________________________________________________________________________________eIAIH__3IH__LIH______________-IHcRH__1SH__PQHWSDRH__QSHUXAH__USHRQDRH__VTHNSH__1RH________2QH__2QH__2RH__2QH__3QH__3QH__QRHdSH__OSHdRH__SSH__3RH__4SHJIH______AIH______SQH__3QH__3QH__3QH__2QH_____STHEQH__mVCJERH__mWHASH__mWHASH__mVGUH__mQHDTDRHCQH__kSDRH__nUCRDSH__rRCRCQH__tRCSBTARH__iSGSBTH__uTHQ' };
  const OPEN = 0.42;   // (an open forest's crowns cover 10 to 40 % of the ground: this share of a closed forest's trees)
  let vegG = null;
  const vegAt = (x, z) => {
    if (!vegG) { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', s = VEG.rle, n = VEG.nx * VEG.nz; vegG = new Uint8Array(n);
      for (let p = 0, k = 0; k < n && p < s.length;) { const v = A.indexOf(s[p++]); let m = (v & 7) + 1; if ((v & 7) === 7) { let e; do { e = A.indexOf(s[p++]); m += e; } while (e === 63); } vegG.fill(v >> 3, k, k + m); k += m; } }
    const i = Math.round((x - VEG.x0) / VEG.C), j = Math.round((z - VEG.z0) / VEG.C); return i < 0 || j < 0 || i >= VEG.nx || j >= VEG.nz ? 0 : vegG[j * VEG.nx + i];
  };
  LK.vegLC = (x, z, c) => { if (c !== 0 && c !== 2 && c !== 7) return c;   // (grass, shrubs, scree; the built-up ground and the bare rock stay)
    const v = vegAt(x, z); if (v === 1) return 1; if (v === 3) return c === 7 ? 7 : 2; if (v !== 2) return c;
    const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return h - Math.floor(h) < OPEN ? 1 : c; };

  const near = (x, z) => { const n = vrNear(x, z); if (n.i < 0) return null; return { i: n.i, lat: n.lat, sd: n.lat >= 0 ? 1 : -1 }; };
  const bar = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  const hitB = (blds, x, z, r) => (blds || []).some((b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z;
    return Math.abs(dx * c + dz * s) < b.L / 2 + r && Math.abs(-dx * s + dz * c) < b.W / 2 + r; });

  let placed = null;
  function place(blds) {
    const out = [];
    for (const [k, x0, z0] of ITEMS) {
      const n = near(x0, z0); if (!n) continue;
      const i = n.i, lim = bar(i, n.sd) + CLEAR[k]; let x = x0, z = z0;
      if (Math.abs(n.lat) < lim) { const d = n.sd * lim - n.lat; x += T.nx[i] * d; z += T.nz[i] * d; }
      const a = Math.atan2(T.tz[i], T.tx[i]), foot = k === 'rack' || k === 'moto' ? [-2.6, 0, 2.6] : [0];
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
    placed = place(o.blds);
    for (const p of placed) o.exclPush(p.x, p.z, ROOM[p.k]);
    for (const l of PATHS.concat(STEPS)) along(l, 1.5, (x, z) => { if (clearOf(x, z)) o.exclPush(x, z, 1.3); });
    return r;
  };
  LK.extra = function (o) {
    const r = base ? base.call(this, o) : undefined;
    if (!T) T = API.T; if (!T) return r;
    const st = lay(o, placed || place(null)); obeliskPaths(o, st);
    if (o.out) { if (o.out.izoard) o.out.izoard.roadside = st; else o.out.izoardRoadside = st; }
    return r;
  };

  // points along a polyline every `step` metres at most: f(x, z, the direction's unit vector)
  function along(l, step, f) {
    for (let k = 1; k < l.length; k++) { const [x0, z0] = l[k - 1], [x1, z1] = l[k], L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / step);
      for (let j = k > 1 ? 1 : 0; j <= n; j++) f(x0 + (x1 - x0) * j / n, z0 + (z1 - z0) * j / n, (x1 - x0) / L, (z1 - z0) / L); }
  }
  const clearOf = (x, z) => { const n = near(x, z); return !n || Math.abs(n.lat) > bar(n.i, n.sd) + 0.4; };   // (past the game's barrier)
  function obeliskPaths({ scen }, st) {
    const h = PATH_W / 2; st.paths = 0; st.steps = 0;
    for (const l of PATHS) { let q = null;
      along(l, 0.8, (x, z, ux, uz) => { const e = [-h, 0, h].map((v) => { const px = x - uz * v, pz = z + ux * v; return [px, caGround(px, pz) + 0.05, pz]; });
        const ok = clearOf(x, z);
        if (ok && q) { const g = scen.get(x, z); for (const a of [0, 1]) g.quadUp(q[a], q[a + 1], e[a + 1], e[a], [ASPH, ASPH, ASPH, ASPH]); st.paths++; }
        q = ok ? e : null; }); }
    for (const [[x0, z0], [x1, z1]] of STEPS) { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), y0 = caGround(x0, z0) + 0.05, y1 = caGround(x1, z1) + 0.1;
      for (let j = 0; j < 8; j++) { const f = (j + 0.5) / 8, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, top = Math.max(y0 + (y1 - y0) * (j + 1) / 8, caGround(x, z) + 0.04);
        box(scen.get(x, z), x, top - 0.4, z, L / 8, 0.4, PATH_W, a, TREAD[1], TREAD[j & 1]); st.steps++; } }
  }

  function lay({ scen }, list) {
    const st = { table: 0, post: 0, mast: 0, bench: 0, rack: 0, board: 0, stone: 0, moto: 0, charge: 0, bikes: 0 };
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
      } else if (k === 'rack') {   // a steel bar ~1.1 m high on three posts, along the road
        const yb = y + 1.1;
        for (const u of [-2.4, 0, 2.4]) { const [px, pz] = at(u, 0); box(g, px, caGround(px, pz) - 0.04, pz, 0.06, yb - caGround(px, pz) + 0.04, 0.06, a, STEEL, STEEL); }
        const [ax, az] = at(-2.55, 0), [bx, bz] = at(2.55, 0); ouRod(g, [ax, yb, az], [bx, yb, bz], 0.03, STEEL, 4);
        if (BIKES_B) [-1.6, -0.25, 1.25].forEach((u, j) => { bike(g, at, u, sd, y, FRAMES[j]); st.bikes++; });
      } else if (k === 'stone') {   // a step, a pedestal and a short tapering shaft of pale stone, no inscription
        box(g, x, y - 0.3, z, 1.3, 0.48, 1.3, a, ROCK[1], ROCK[0]);
        box(g, x, y + 0.18, z, 0.72, 0.5, 0.72, a, ROCK[0], ROCK[0]);
        cyl(g, x, y + 0.68, z, 0.36, 1.35, 4, ROCK[0], ROCK[0], 0.2);
      } else if (k === 'moto') {   // a strip of asphalt on the ground, five short lines across it
        const q = (u, v, h) => { const [px, pz] = at(u, v); return [px, caGround(px, pz) + h, pz]; };
        for (let j = 0; j < 5; j++) g.quadUp(q(j - 2.5, -1.1, 0.05), q(j - 2.5, 1.1, 0.05), q(j - 1.5, 1.1, 0.05), q(j - 1.5, -1.1, 0.05), [ASPH, ASPH, ASPH, ASPH]);
        for (let j = 0; j < 6; j++) { const u = j - 2.5 + (j ? j > 4 ? -0.05 : 0 : 0.05); g.quadUp(q(u - 0.05, -1.1, 0.065), q(u - 0.05, 1.1, 0.065), q(u + 0.05, 1.1, 0.065), q(u + 0.05, -1.1, 0.065), [LINE, LINE, LINE, LINE]); }
      } else if (k === 'charge') {   // a grey post with a small box of sockets and a little roof, no brand
        box(g, x, y, z, 0.16, 1.5, 0.16, a, STEEL, STEEL);
        box(g, x, y + 0.75, z, 0.62, 0.62, 0.3, a, ANT, STEEL);
        for (const u of [-0.16, 0.16]) for (const v of [-0.155, 0.155]) { const [lx, lz] = at(u, v); box(g, lx, y + 0.95, lz, 0.16, 0.2, 0.02, a, SADDLE, SADDLE); }
        box(g, x, y + 1.5, z, 0.9, 0.05, 0.6, a, STEEL, STEEL);
      }
    }
    return st;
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
