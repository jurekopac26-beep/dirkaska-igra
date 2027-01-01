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
    wrapAll();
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

  /* ---- the roadside for the chase camera (docs/proge/izoard.md, »Rob ceste«): the even brown strip along the asphalt gives way to limestone
     gravel with a ragged edge, wider where the cars cut the inside of a bend; dry grass grows from the barrier's foot towards the road, greener
     in the wood, hardly any on the scree; along the foot of a bank a shallow damp channel. All of it lies flat on the drawn verge (a decal: the
     driving, the verge's shape and its heights untouched) in one see-through mesh per 256 m with one picture, painted here. The shared edge
     files' patches of bare ground (js/world-chase-bt7.js, bt46: hard-edged polygons) go into the same meshes with the picture's soft edge, their
     straw cones become blades (the hooks chaseBt.mehka and chaseBt.snop, set only while this world's extras run) ---- */
  const TX = 1024, PXM = 80, GRAV = 0, TURF = 320, DITCH = 640, BLOB = 800;   // (the picture 12.8 m long; the rows its strips start at)
  let robMap = null;
  const lo = () => !!(API.LOD && API.LOD.tier === 0);
  function robTex() {
    if (robMap) return robMap;
    const S = TX, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), R = API.rng(77120), im = x.createImageData(S, S), D = im.data;
    const lat = {}, val = (n, i, j) => { const L = lat[n] || (lat[n] = Float32Array.from({ length: n * 257 }, () => R())); return L[(j % 257) * n + i % n]; };
    const noise = (u, v, n) => { const f = n / S, a = u * f, b = v * f, i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j, p = s * s * (3 - 2 * s), q = t * t * (3 - 2 * t);   // (repeats along the picture)
      return (val(n, i, j) * (1 - p) + val(n, i + 1, j) * p) * (1 - q) + (val(n, i, j + 1) * (1 - p) + val(n, i + 1, j + 1) * p) * q; };
    const cl = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
    for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) {
      const n1 = noise(c, r, 16), n2 = noise(c, r, 64), n3 = noise(c, r, 256), e = R(), o = (r * S + c) * 4; let d, a, g, w = 1;
      if (r < TURF) { d = r / PXM; a = cl((cl((4.1 - d) / 2.7) * 1.25 - (n1 * 0.45 + n2 * 0.35 + n3 * 0.3) - 0.02) * 4.2); g = 0.74 + 0.16 * (n2 - 0.5) + 0.24 * (n3 - 0.5) + 0.16 * (e - 0.5); w = 0.98; }
      else if (r < DITCH) { d = (r - TURF) / PXM; a = cl((cl((4.1 - d) / 3.1) * 1.05 - (n1 * 0.4 + n2 * 0.5 + n3 * 0.2)) * 2.6) * 0.84; g = 0.68 + 0.3 * (n2 - 0.5) + 0.26 * (n3 - 0.5) + 0.12 * (e - 0.5); }
      else if (r < BLOB) { d = Math.abs((r - DITCH) / PXM - 1); a = cl((1 - d * 1.05 - (n2 * 0.35 + n3 * 0.2)) * 2.2) * 0.8; g = 0.62 - 0.2 * cl(1 - d * 3) + 0.2 * (n3 - 0.5) + 0.12 * (e - 0.5); }
      else { const q = Math.floor(c / 256), u = (c - q * 256 - 128) / 108, v = (r - BLOB - 112) / 108, l = Math.hypot(u, v); a = cl((1.02 - l - (n2 * 0.4 + n3 * 0.22)) * 2.3) * 0.7 * (l < 0.99 ? 1 : 0); g = 0.76 + 0.2 * (n3 - 0.5) + 0.16 * (e - 0.5); }
      g = cl(g) * 255; D[o] = g; D[o + 1] = g * w; D[o + 2] = g * w * w; D[o + 3] = a * 255;
    }
    x.putImageData(im, 0, 0);
    const stone = (px, py, s, l, k) => { const n = 5 + (R() * 3 | 0), t = R() * 6.28, P = Array.from({ length: n }, (_, q) => { const b = t + q / n * 6.28, m = s * (0.7 + R() * 0.5); return [Math.cos(b) * m, Math.sin(b) * m * 0.75]; });
      for (const w of [-S, 0, S]) { if (px + w < -9 || px + w > S + 9) continue; for (const [dx, dy, v, al] of [[s * 0.35, s * 0.4, 0.3, 0.45], [0, 0, l, 1], [-s * 0.18, -s * 0.2, Math.min(1, l * 1.14), 0.8]]) {   // (its shadow, itself, its lit top)
        const m = v === l || al < 0.5 ? 1 : 0.6; x.fillStyle = 'rgba(' + [v, v * 0.975, v * 0.93].map((q) => q * 255 | 0) + ',' + al * k + ')'; x.beginPath(); P.forEach((p, q) => x[q ? 'lineTo' : 'moveTo'](px + w + dx + p[0] * m, py + dy + p[1] * m)); x.fill(); } } };
    for (let k = 0; k < 2600; k++) { const d = Math.pow(R(), 1.35) * 3.75; stone(R() * S, 4 + d * PXM, 0.9 + Math.pow(R(), 3) * 3.4, 0.6 + R() * 0.4, d < 2 ? 0.95 : 0.8); }   // (gravel, thinner away from the road)
    for (let k = 0; k < 260; k++) stone(R() * S, DITCH + 12 + R() * 136, 1.2 + R() * 3.2, 0.55 + R() * 0.35, 0.9);
    for (let k = 0; k < 260; k++) { const b = R() * 6.28, m = Math.sqrt(R()) * 70; stone((k & 3) * 256 + 128 + Math.cos(b) * m, BLOB + 112 + Math.sin(b) * m, 0.9 + R() * 2.2, 0.65 + R() * 0.35, 0.9); }
    x.lineCap = 'round';   // the grass: clumps of short blades seen from above, close at the barrier, single ones towards the road
    for (let k = 0; k < 620; k++) { const d = Math.pow(R(), 1.5) * 3.6, cx = R() * S, cy = TURF + 14 + d * PXM, m = 5 + R() * 9, nb = 9 + (R() * 9 | 0), base = 0.62 + R() * 0.3;
      for (let q = 0; q < nb; q++) { const b = R() * 6.28, h = m * (0.5 + R() * 0.7), v = Math.min(1, base * (0.72 + R() * 0.5)) * 255 | 0, ex = Math.cos(b) * h, ey = Math.max(TURF + 6 - cy, Math.min(DITCH - 6 - cy, Math.sin(b) * h));
        x.strokeStyle = 'rgba(' + v + ',' + v + ',' + (v * 0.9 | 0) + ',0.9)'; x.lineWidth = 0.9 + R() * 0.9; for (const w of [-S, 0, S]) { if (cx + w < -20 || cx + w > S + 20) continue; x.beginPath(); x.moveTo(cx + w, cy); x.lineTo(cx + w + ex, cy + ey); x.stroke(); } } }
    let out = cv; if (lo()) { out = document.createElement('canvas'); out.width = out.height = S / 2; out.getContext('2d').drawImage(cv, 0, 0, S / 2, S / 2); }   // (NIZKA: a quarter of the memory)
    robMap = new THREE.CanvasTexture(out); robMap.wrapS = THREE.RepeatWrapping; robMap.anisotropy = lo() ? 2 : 8; return robMap;
  }
  const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const C_GRAV = [0.86, 0.85, 0.8], C_GRAVW = [0.76, 0.73, 0.66], C_DRY = [0.84, 0.79, 0.58], C_GREEN = [0.58, 0.62, 0.38], C_WOOD = [0.46, 0.54, 0.29], C_DAMP = [0.5, 0.44, 0.35];
  const rockAt = (x, z) => { const c = API.vrLC ? API.vrLC(x, z) : 0; return c === 4 || c === 7; };
  function decals() {   // the see-through meshes: indexed, all facing up
    const ch = new Map(), at = (x, z) => { const k = Math.floor(x / 256) + ',' + Math.floor(z / 256); let B = ch.get(k); if (!B) ch.set(k, B = { p: [], n: [], c: [], u: [], i: [] }); return B; };
    const v = (B, p, col, u, w, al) => { B.p.push(p[0], p[1], p[2]); B.n.push(0, 1, 0); B.c.push(col[0], col[1], col[2], al === undefined ? 1 : al); B.u.push(u, 1 - w / TX); return B.p.length / 3 - 1; };
    const tri = (B, a, b, c) => { const P = B.p, up = (P[b * 3 + 2] - P[a * 3 + 2]) * (P[c * 3] - P[a * 3]) - (P[b * 3] - P[a * 3]) * (P[c * 3 + 2] - P[a * 3 + 2]) > 0; if (up) B.i.push(a, b, c); else B.i.push(a, c, b); };
    return { at, v, tri, done(root) {
      const mat = new THREE.MeshLambertMaterial({ map: robTex(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, alphaTest: lo() ? 0.06 : 0 }); let n = 0;   // (NIZKA: where the picture shows nothing, no light or shadow is worked out)
      mat.userData.wet = true; mat.color.multiplyScalar = function (k) { return THREE.Color.prototype.multiplyScalar.call(this, 1 - (1 - k) * 0.45); };   // (wet gravel and grass darker in the rain, js/render.js applyRoad: under half as much as the asphalt)
      for (const B of ch.values()) { if (!B.i.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setIndex(B.i); g.computeBoundingSphere();
        const m = new THREE.Mesh(g, mat); m.name = 'rob'; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); n++; }
      return n; } };
  }
  // above the tree line the verge is dry and stony too: the grass paler with the height
  const high = (r, c) => mix(c, [0.86, 0.82, 0.68], 0.7 * sm(2170, 2300, API.T.hy[r.i] + API.VR.D.base));
  // a tuft of grass: narrow blades leaning out of one foot, lit from above (three corners a blade)
  function blades(g, x, y, z, w, h, col, R) {
    const n = lo() ? 4 : 6, a0 = R() * 6.28, up = [0, 1, 0], dk = [col[0] * 0.58, col[1] * 0.62, col[2] * 0.55];
    for (let q = 0; q < n; q++) { const a = a0 + (q + R() * 0.5) / n * 6.28, c = Math.cos(a), s = Math.sin(a), l = w * (0.7 + R() * 0.6), t = 0.035 + w * 0.1, hh = h * (0.7 + R() * 0.45);
      const A = [x + s * t, y - 0.03, z - c * t], B = [x - s * t, y - 0.03, z + c * t], P = [x + c * l, y + hh, z + s * l], v = 0.9 + R() * 0.22;
      g.triN(A, B, P, up, up, up, dk, dk, [Math.min(1, col[0] * v), Math.min(1, col[1] * v), Math.min(1, col[2] * v)]); }
  }
  function roadside(o, dec) {
    const N = T.px.length, w = T.w, ds = T.ds, n2 = API.VR.n2, st = { gravel: 0, turf: 0, ditch: 0, cloth: 0, tufts: 0, stones: 0 }, step = Math.max(1, Math.round(3 / ds));
    const turn = (i) => { const a = Math.max(0, i - 4), b = Math.min(N - 1, i + 4); return (T.tx[a] * T.nx[b] + T.tz[a] * T.nz[b]) / ((b - a) * ds); };   // (1/m; its sign: the side the road turns away from)
    const far = lo() ? [0.008, 0.02] : [0, 0.008], calm = (i, k) => Math.abs(turn(Math.min(N - 1, i))) < k;   // (a row every 3 m in the bends, every 6 m in gentle ones, 9 m on straights on NIZKA)
    const seq = []; for (let i = 0; i < N - 1;) { seq.push(i); const run = (q, k) => { for (let j = 0; j <= q; j++) if (!calm(i + j * step, k)) return false; return true; }; i += (run(3, far[0]) ? 3 : run(2, far[1]) ? 2 : 1) * step; } seq.push(N - 1);
    const soft = new API.Chunks(256), R = API.rng(77121), R0 = API.rng(40711);
    for (const sd of [-1, 1]) {
      const row = seq.map((i) => { const b = bar(i, sd), s = i * ds, k = turn(i) * sd, kk = Math.max(-0.12, Math.min(0.12, k));
        const P = (d, y) => { const x = T.px[i] + T.nx[i] * sd * d, z = T.pz[i] + T.nz[i] * sd * d; return [x, T.hy[i] + (y === undefined ? o.verge(i, sd, d) : y) + 0.012, z]; };
        const f = P(b + 5, 0), v = vegAt(f[0], f[2]), rock = rockAt(f[0], f[2]) ? 1 : 0, bank = caGround(f[0], f[2]) - T.hy[i];
        return { i, b, s, k: kk, P, wood: v === 1 ? 1 : v === 2 ? 0.55 : 0, rock, bank }; });
      const E = row.map((r, q) => { const a = row[Math.max(0, q - 3)], c = row[Math.min(row.length - 1, q + 3)], h = (k) => { let t = 0, m = 0; for (let j = Math.max(0, q - 4); j <= Math.min(row.length - 1, q + 4); j++) { t += row[j][k]; m++; } return t / m; };
        // how far out the strips may go before the cross sections of a tight bend run into one another
        let d = r.b - 0.12; const j = row[Math.min(row.length - 1, q + 1)], i0 = r === j ? row[q - 1] : r, i1 = r === j ? r : j;
        for (; d > w + 0.6; d -= 0.15) { const A = i0.P(d, 0), B = i1.P(d, 0); if ((B[0] - A[0]) * T.tx[r.i] + (B[2] - A[2]) * T.tz[r.i] > 0) break; }
        return { lim: d, wood: h('wood'), rock: h('rock'), bank: Math.min(a.bank, r.bank, c.bank) }; });
      { const f = (k) => Math.max(0, Math.min(E.length - 1, k)), m = E.map((e, q) => { let v = 1e9; for (let j = q - 3; j <= q + 3; j++) v = Math.min(v, E[f(j)].lim); return v; });   // (narrowed gradually, never past its own limit)
        E.forEach((e, q) => { let t = 0; for (let j = q - 3; j <= q + 3; j++) t += m[f(j)]; e.own = e.lim; e.lim = t / 7; }); }
      // across: the strip's own points and the verge profile's corners between them
      const prof = o.vp[sd > 0 ? 1 : 0], cross = (i, a, b) => [a, ...prof[i].slice(0, 2).map((p) => Math.max(a, Math.min(b, p[0]))), b];
      const strip = (base, f) => { let p = null; row.forEach((r, q) => { const e = f(r, E[q], q); if (!e) { p = null; return; }
        if (p) { const B = dec.at(r.P(w, 0)[0], r.P(w, 0)[2]), one = (h) => h.D.map((d, m) => dec.v(B, r === h.r ? r.P(d, h.Y && h.Y[m]) : h.r.P(d, h.Y && h.Y[m]), h.CC ? h.CC[m] : h.C, h.r.s / 12.8 * sd, base + Math.max(2, Math.min(h.max, h.V[m] * PXM)), h.A ? h.A[m] : 1)), a = one(p), b = one({ r, ...e });
          for (let m = 0; m < a.length - 1; m++) { if (e.D[m + 1] - e.D[m] < 0.02 && p.D[m + 1] - p.D[m] < 0.02) continue; dec.tri(B, a[m], a[m + 1], b[m]); dec.tri(B, a[m + 1], b[m + 1], b[m]); } st[base === GRAV ? 'gravel' : base === TURF ? 'turf' : 'ditch']++; }
        p = { r, ...e }; }); };
      // (each strip only as wide as its picture has anything to show there: 3.8 m of the gravel, 3.4 m of the grass)
      // the gravel: solid from the asphalt, its edge moved in and out (more on the inside of a bend and on the scree)
      strip(GRAV, (r, e) => { const m = 0.05 + 1.5 * n2(r.s / 17, 3.1 + sd) * n2(r.s / 5.5, 8.7 + sd) + 0.55 * n2(r.s / 2.8, 5.3 + sd) + e.rock * 0.8 + Math.max(0, -r.k) * 9 - e.wood * 0.25;
        const sh = Math.min(1.5, m - 0.5), end = Math.min(w + 2.3 + sh, e.lim), D = cross(r.i, w - 0.03, end); if (end < w + 0.6) return null;
        return { D, V: D.map((d) => d - w + 1.5 - sh), Y: [0.012], C: mix(mix(C_GRAV, C_GRAVW, e.wood), C_GRAV, e.rock * 0.7), max: 316 }; });
      // the grass: from the barrier's foot towards the road
      strip(TURF, (r, e) => { const m = 2.3 * n2(r.s / 21, 13.1 + sd) + 0.9 * n2(r.s / 6, 18.2 + sd) - 0.3 - e.rock * 1.6, sh = Math.min(1.5, m), a = e.lim, b = Math.max(w + 0.5, a - 1.9 - sh); if (a < w + 1.4 || b > a - 0.3) return null;
        const c = high(r, mix(mix(C_DRY, C_GREEN, 0.75 * n2(r.s / 34, 23.4 + sd)), C_WOOD, e.wood * 0.8)), foot = sm(0.5, 0.1, r.b - a), q = Math.max(b, a - 0.45), D = [...cross(r.i, b, q), a];   // (darker at the foot of a rail or a wall, where the sky does not reach)
        const A = D.map((d) => 0.12 + 0.88 * sm(0, 0.8, a - d) * (1 - foot) + foot * (0.88 - 0.5 * sm(0.45, 0, a - d))), CC = D.map((d) => { const t = 1 - 0.42 * foot * sm(0.5, 0, a - d); return c.map((v) => v * t); });
        return { D, V: D.map((d) => a - d + 1.5 - sh), A, CC, max: 316 }; });
      // inside a hairpin where its two legs run close (the other road's middle within 15 m of a point 9 m out), past the barrier, the verge and the
      // terrain cross within a few centimetres: one cloth of grass over both; on an open slope there is nothing to cover
      { const U = [0.12, 0.7, 1.4, 2.1, 2.8, 3.5, 4.2], folds = new Map(), at = (r, d, m) => { const p = r.P(d, 0), n = near(p[0], p[2]); if (!n || Math.abs(n.i - r.i) * ds > 4.5) return null; let y = -1e9, lo = 1e9, g = 1e9;
          const i = r.i, ox = T.nx[i] * sd * 0.4, oz = T.nz[i] * sd * 0.4, tx = T.tx[i] * 0.8, tz = T.tz[i] * 0.8; for (const [a, b] of [[0, 0], [ox, oz], [tx, tz], [-tx, -tz], ...(m ? [[-ox, -oz]] : [])]) { const h = API.vergeTop(p[0] + a, p[2] + b), t = caGround(p[0] + a, p[2] + b); y = Math.max(y, h); lo = Math.min(lo, h); g = Math.min(g, t); }
          if (y - lo > 0.75 || y - g > 0.8) return null; return { x: p[0], z: p[2], y: y + 0.05 }; };
        const wedge = (r) => { const p = r.P(9, 0); for (let j = 0; j < N; j += 2) if (Math.abs(j - r.i) * ds > 24 && Math.hypot(T.px[j] - p[0], T.pz[j] - p[2]) < 15) return true; return false; };
        let p = null; row.forEach((r, q) => { let t = 0; for (let j = Math.max(0, q - 14); j <= Math.min(row.length - 1, q + 14); j++) if (Math.abs(row[j].s - r.s) < 42) t = Math.max(t, -row[j].k); if (t < 0.045 || !wedge(r)) { p = null; return; }
          const c = mix(mix(C_DRY, C_GREEN, 0.75 * n2(r.s / 34, 23.4 + sd)), C_WOOD, E[q].wood * 0.8), h = { r, c: mix(c, [0.8, 0.79, 0.67], 0.5 + 0.4 * E[q].rock), G: U.map((u, m) => at(r, r.b + u, m)) };
          if (p) { const B = dec.at(r.P(w, 0)[0], r.P(w, 0)[2]), id = [p, h].map((f) => f.G.map((o, m) => o && dec.v(B, [o.x, o.y, o.z], f.c, f.r.s / 12.8 * sd, TURF + (0.2 + 0.65 * (2 - Math.abs(m % 4 - 2))) * PXM, m === U.length - 1 ? 0.05 : m ? 1 : 0.6)));
            for (let m = 0; m < U.length - 1; m++) { const a = id[0][m], b = id[0][m + 1], d = id[1][m], f = id[1][m + 1]; if ([a, b, d, f].some((v) => v === null)) continue; dec.tri(B, a, b, d); dec.tri(B, b, f, d); st.cloth++; } }
          p = h; });
        // where the banks of the two legs meet in a step (dark thin faces), long grass the mower does not reach stands in front of it
        const legs = (r) => { const p = r.P(11, 0); for (let j = 0; j < N; j += 4) if (Math.abs(j - r.i) * ds > 16 && Math.hypot(T.px[j] - p[0], T.pz[j] - p[2]) < 17) return true; return false; };
        for (const r of row) if (legs(r)) for (let d = r.b + 0.3; d < r.b + 12; d += 0.6) { const f = r.P(d, 0), x = f[0], z = f[2], k = Math.round(x / 0.6) + ',' + Math.round(z / 0.6); if (folds.has(k)) continue;
          const y = API.vergeTop(x, z); let up = 0; for (const [a, b] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) up = Math.max(up, API.vergeTop(x + a, z + b) - y); if (up > 0.5 && up < 2.6) folds.set(k, [x, y, z, up, r]); }
        for (const [x, y, z, up, r] of folds.values()) for (let k = lo() ? 1 : 0; k < 2; k++) { const c = high(r, mix(C_DRY, C_GREEN, 0.6 + 0.4 * R0())).map((v) => v * 0.78); blades(soft.get(x, z), x + (R0() - 0.5) * 0.4, y, z + (R0() - 0.5) * 0.4, 0.45 + R0() * 0.25, Math.min(1, 0.35 + up * 0.35 + R0() * 0.2), c, R0); st.folds = (st.folds || 0) + 1; } }
      // the channel at the foot of a bank
      // (only a run of 16 m or more, thinning out over its last 6 m: a short piece cut straight across lay on the grass like a brown plank)
      const run = E.map((e, q) => e.bank < 1.2 || e.own < row[q].b - 0.5 || row[q].b - w < 3.4 ? 0 : 1);
      for (let q = 0; q < run.length;) { if (!run[q]) { q++; continue; } let j = q; while (j + 1 < run.length && run[j + 1]) j++; const l = Math.abs(row[j].s - row[q].s); for (let m = q; m <= j; m++) run[m] = l < 16 ? 0 : 0.02 + 0.98 * sm(0, 6, Math.min(Math.abs(row[m].s - row[q].s), Math.abs(row[j].s - row[m].s))); q = j + 1; }
      strip(DITCH, (r, e, q) => { if (!run[q]) return null; const c = r.b - 1.15 + 0.3 * (n2(r.s / 11, 31.2 + sd) - 0.5), D = cross(r.i, c - 0.95, Math.min(r.b - 0.1, c + 0.95));
        return { D, V: D.map((d) => d - c + 1), A: D.map(() => run[q]), C: mix(C_DAMP, [0.72, 0.68, 0.6], e.rock), max: 158 }; });
      // tufts at the barrier's foot, stones fallen from the banks
      const few = lo() ? 0.45 : 1;
      row.forEach((r, q) => { const e = E[q], h = n2(r.s / 9, 41.3 + sd), g = h > 0.42 ? 1 : 0.25; if (e.own < r.b - 0.5) return;
        const sp = (d) => { const u = (R() - 0.5) * 2.6, p = r.P(d); return [p[0] + T.tx[r.i] * u, p[2] + T.tz[r.i] * u]; };
        for (let j = 0; j < 3; j++) { const a = R(), d = r.b - 0.2 - Math.pow(R(), 2.2) * 2.6, [x, z] = sp(d), k = R(), c = mix(mix(C_DRY, C_GREEN, R() * 0.8), C_WOOD, e.wood * R()); if (a > few * g * (1 - 0.85 * e.rock) * 0.8 || d < w + 1.6) continue;
          const f = d > r.b - 0.9 ? 1 : 0.62; blades(soft.get(x, z), x, API.vergeTop(x, z), z, (0.2 + k * 0.17) * f, (0.2 + k * 0.2) * f, [c[0] * 0.86, c[1] * 0.86, c[2] * 0.86], R); st.tufts++; }
        if (e.bank > 1.6 && R() < (0.16 + 0.3 * e.rock) * (lo() ? 0.6 : 1)) for (let j = 0, m = 1 + (R() * 3 | 0); j < m; j++) { const [x, z] = sp(r.b - 0.3 - R() * 0.7), s = 0.07 + R() * R() * 0.16; pebble(soft.get(x, z), x, API.vergeTop(x, z), z, s, LK.rockCols[(R() * LK.rockCols.length) | 0], R); st.stones++; } });
    }
    // the foot of the rocks on the slopes (LK.izFoot, js/world-izoard.js): the ground dark and damp round it, as where the sky does not reach, and dry grass the sheep leave there
    const ft = LK.izFoot || []; st.feet = 0; ft.forEach(([x, z, r], q) => { const n = near(x, z); if (n && Math.hypot(T.px[n.i] - x, T.pz[n.i] - z) > 60) return; const B = dec.at(x, z), S = 10, id = []; st.feet++;
      for (const [k, u, al] of [[0.62, 0.05, 1], [1.12, 0.42, 1], [1.7, 1, 0.9]]) for (let s = 0; s < S; s++) { const a = s / S * 6.283, c = Math.cos(a), e = Math.sin(a), X = x + c * r * k, Z = z + e * r * k; id.push(dec.v(B, [X, caGround(X, Z) + 0.03, Z], [0.4, 0.38, 0.33], ((q & 3) * 256 + 128 + c * u * 106) / TX, BLOB + 112 + e * u * 106, al)); }
      for (let k = 0; k < 2; k++) for (let s = 0; s < S; s++) { const t = (s + 1) % S, a = k * S + s, b = k * S + t; dec.tri(B, a + id[0], b + id[0], a + S + id[0]); dec.tri(B, b + id[0], b + S + id[0], a + S + id[0]); }
      for (let k = 0, m = lo() ? 1 : 4; k < m; k++) { const a = R0() * 6.283, d = r * (0.9 + 0.35 * R0()), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; blades(soft.get(X, Z), X, caGround(X, Z), Z, 0.3 + R0() * 0.2, 0.3 + R0() * 0.3, mix(C_DRY, C_GREEN, 0.7 * R0()).map((v) => v * 0.88), R0); } });
    const grp = new THREE.Group(); soft.addTo(grp, o.matV, false, true); for (const m of grp.children) { m.name = 'rob'; m.userData.rob = m.userData.lj = true; } o.root.add(grp);
    st.meshes = dec.done(o.root) + grp.children.length; return st;
  }
  function pebble(g, x, y, z, s, col, R) {   // a stone: five sides and a slanting top
    const a0 = R() * 6.28, P = [], top = [x + (R() - 0.5) * s * 0.5, y + s * (0.9 + R() * 0.4), z + (R() - 0.5) * s * 0.5], inn = [x, y - s, z], d = [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72];
    for (let q = 0; q < 5; q++) { const a = a0 + q / 5 * 6.28, r = s * (0.85 + R() * 0.45); P.push([x + Math.cos(a) * r, y - 0.03, z + Math.sin(a) * r]); }
    for (let q = 0; q < 5; q++) g.triO(P[q], P[(q + 1) % 5], top, d, inn, d, col);
  }
  /* the hooks last only while this world's extras run, the edge files' chained after this one too: the whole chain is wrapped once,
     when every file has loaded (the first LK.pre) */
  let wrapped = null;
  /* the ribs of rock the edge files put along the hillside (rib in js/world-chase-bt6.js) were smooth tent-shaped wedges: while the extras
     run, a wedge (six triangles about the point half a metre under the place the chunk was asked for) is not drawn but handed to this
     world's own rocks, which build a bedded ledge on the same place (LK.izSkale, js/world-izoard.js). No random number changes. */
  function ribs(o) {
    const S = o && o.scen; if (!S || !S.get || !caGround) return () => {}; const own = Object.prototype.hasOwnProperty.call(S, 'get'), get = S.get, on = new Map(); let x = NaN, z = NaN, y = 0, part = [];
    S.get = function (a, b) { const g = get.call(this, a, b); x = a; z = b; y = NaN; part = [];
      if (g && !on.has(g)) { const had = Object.prototype.hasOwnProperty.call(g, 'triO'), tri = g.triO; on.set(g, () => { if (had) g.triO = tri; else delete g.triO; });
        g.triO = function (p, q, r, c, inn, ...more) {
          if (LK.izSkale && inn && inn[0] === x && inn[2] === z && inn[1] === (y === y ? y : y = caGround(x, z)) - 0.5) { part.push([p, q, r]);
            if (part.length === 6) { const [A, C, F] = part[0], D = part[2][0], E = part[1][2], u = C[0] - A[0], v = C[2] - A[2], l = Math.hypot(u, v); LK.izSkale.rib(x, z, u / l, v / l, l / 2, Math.hypot(D[0] - C[0], D[2] - C[2]) / 2, Math.max(E[1], F[1]) - y); part = []; } return; }
          return tri.call(this, p, q, r, c, inn, ...more); }; }
      return g; };
    return () => { if (own) S.get = get; else delete S.get; for (const f of on.values()) f(); };
  }
  function wrapAll() {
    if (LK.extra === wrapped) return; const all = LK.extra;
    wrapped = LK.extra = function (o) {
      const B = API.chaseBt, RB = API.rng(77122), dec = o.root && API.VR && API.VR.n2 ? decals() : null, old = B && [B.mehka, B.snop]; let r;
      if (B && dec) { let nb = 0;
        B.snop = (g, x, y, z, w, h, col, R) => { R(); blades(g, x, y, z, w * 1.25, h, col, RB); };   // (one draw, as the shared cone's: what stands after it stays where it was)
        B.mehka = (ctr, P, col) => { const G = dec.at(ctr[0], ctr[2]), q = nb++ & 3, n = near(ctr[0], ctr[2]), on = n && Math.abs(n.lat) < bar(n.i, n.sd), m = (col[0] + col[1] + col[2]) / 3, c = mix(col, [m * 1.08, m, m * 0.84], on ? 0.65 : 0.4).map((v) => Math.min(1, v * 1.25));
          const uv = (u, v) => [(q * 256 + 128 + u * 106) / TX, BLOB + 112 + v * 106], id = [dec.v(G, ctr, c, ...uv(0, 0))]; let rm = 0; for (const p of P) rm = Math.max(rm, Math.hypot(p[0] - ctr[0], p[2] - ctr[2]));
          for (const p of P) { const a = (p[0] - ctr[0]) / rm, b = (p[2] - ctr[2]) / rm, x = ctr[0] + a * rm * 1.2, z = ctr[2] + b * rm * 1.2; id.push(dec.v(G, [x, p[1] + (p[1] - ctr[1]) * 0.2, z], c, ...uv(a, b))); }
          for (let k = 1; k < id.length; k++) dec.tri(G, id[0], id[k], id[k % (id.length - 1) + 1]); }; }
      const back = ribs(o);
      try { r = all.call(this, o); } finally { back(); if (B && dec) { B.mehka = old[0]; B.snop = old[1]; } if (LK.izSkale) { LK.izSkale.done(); LK.izSkale = null; } }
      if (dec && T) { const st = roadside(o, dec); if (o.out) { if (o.out.izoard) o.out.izoard.rob = st; else o.out.izoardRob = st; } }
      return r;
    };
  }
  LK.wallRound = [0.6, 40];   // (a wall between two legs runs on, ever lower, towards the hairpin's tip as long as the ground lies 0.6 m below the road: it broke off at its full height there, a dark blade over pale slivers of ground)
  LK.bkMore = [[1060, 1110, 99]];   // (14 m of a wall and a bank 21 m high stood alone on the slope above the leg at 800 m, a smooth wedge with a sharp edge: the slope's own ground there)
  LK.railMore = [[1117, 1134.5, -1]];   // (the rail there keeps its first 20 m: without that bank the drop is smaller and the shared rule left them out, while the physics still has steel there, js/data/ograje.js)
  LK.railLine = [[-94, -26, -1]];   // (before the start line: over the drop to the ravine, where a car is held, tools/izoard-ovire.mjs EDGE)
  LK.bkEnd = 1;   // (a bank ending at a wall runs down into the ground: its open end stood out as a pale wedge up to 4 m high)
  LK.vergeN = 1;   // (the verge is lit as the terrain where the two surfaces cross: no crumpled grey patches inside the hairpins)
  LK.shoulderAt = () => 0;   // (the shared builder's even strip takes the verge's own colour)
})();
