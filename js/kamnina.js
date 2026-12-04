/* =========================================================================
   WORLD — the colour of the bare ground, the banks and the rock by the road from the satellite (Realizem, »kamnina«; the user's task of
   4. 12. 2026). For each track one cloud-free Copernicus Sentinel-2 scene (level 2A, 2022 where there was one; README.md, »Zasluge«:
   »Contains modified Copernicus Sentinel data 2022«), its surface reflectance (B04, B03, B02) averaged over the bare ground (the scene
   classification's »not vegetated«, NDVI under 0.25) 15–60 m from the road's centre line (where there was too little of it: 60–200 m),
   the brightest and the darkest 15 % left out. Its colour as a multiplier of the builders' own colours (k: the track's chroma over the
   median track's, each channel 0.8–1.25, times its brightness's square root over the median's, 0.8–1.25) and the share of bare ground in
   that band (f). The table's source: tools/kamnina/ (poti.js, vzorci.py; measurements meritve.json, factors kamnina.json).
   Colours only: no vertex, no mesh, no draw call more; heights, the road and the physics as they were. Off by default (the change is up to
   ~25 % on the desert tracks): on with ?kamnina=1 (or window.__kamnina = true). The frozen tracks (test, pending) are not in the table.
   Where: after a build (World's finish, as World.cesta), on the terrain's own meshes (vertex colours, their vertices on the ground the
   builder reports, o.groundH, and wide): the steep ground (the banks, the cuttings, the rock faces) takes the colour in full, the flat
   ground as much as the band was bare (a desert all of it, a meadow none). Not the road, the kerbs, the water, the buildings, the cars.
   ========================================================================= */
(function () {
  const K = {   // id: [k red, k green, k blue, f the share of bare ground 15–60 m from the road], // the scene
    aguascalientes: [1.141, 1.077, 1.093, 0.79],   // S2B_13QGE_20220303_0_L2A
    balea: [0.968, 1.048, 1.078, 0.05],   // S2A_35TLL_20220722_0_L2A
    bathurst: [1.04, 1.001, 0.927, 0.08],   // S2A_55HGD_20220320_0_L2A
    bikernieki: [0.893, 0.939, 0.973, 0.14],   // S2A_34VFJ_20220909_0_L2A
    buriram: [0.9, 0.941, 0.957, 0.27],   // S2A_48PTB_20221104_0_L2A
    canaries: [1.059, 1.006, 1.026, 0.01],   // S2A_20PQA_20220123_0_L2A (60–200 m)
    caracoles: [0.907, 0.884, 0.907, 0.99],   // S2B_19HCD_20220326_0_L2A
    chapman: [1.092, 1.131, 0.983, 0.02],   // S2A_34HBH_20220214_0_L2A
    cusco: [1.107, 0.883, 0.814, 0.2],   // S2B_18LZL_20220613_0_L2A
    eljem: [1.297, 1.242, 1.189, 1.0],   // S2B_32SPE_20220719_0_L2A
    envalira: [0.888, 0.966, 1.044, 0.37],   // S2A_31TCH_20220716_0_L2A
    furka: [0.934, 1.058, 1.08, 0.01],   // S2B_32TMS_20220718_1_L2A (60–200 m)
    ghoufi: [1.446, 1.216, 1.006, 0.97],   // S2A_31SGU_20220819_0_L2A
    gudauri: [0.977, 0.989, 0.979, 0.14],   // S2A_38TMN_20220824_0_L2A
    harju: [0.889, 0.819, 0.906, 0.28],   // S2B_35VMK_20220629_0_L2A
    hiva: [1.284, 1.245, 1.194, 0.88],   // S2A_41TKF_20220707_0_L2A
    isalo: [1.095, 0.976, 0.806, 0.35],   // S2A_38KNA_20220518_0_L2A
    izoard: [1.005, 1.042, 0.97, 0.09],   // S2A_31TGK_20220911_1_L2A
    kagerod: [0.899, 0.92, 0.949, 0.19],   // S2A_33VUC_20220720_0_L2A
    kanaba: [1.002, 0.918, 0.787, 0.01],   // S2A_35MRU_20220112_0_L2A (60–200 m)
    katu: [0.958, 1.009, 0.95, 0.04],   // S2A_45UWS_20220829_0_L2A
    kildare: [0.849, 0.925, 1.002, 0.27],   // S2A_29UPV_20220813_0_L2A
    krasnahorka: [1.147, 0.943, 0.9, 0.02],   // S2B_34UDU_20220703_0_L2A
    livorno: [1.097, 1.021, 1.014, 0.17],   // S2B_32TPP_20220602_0_L2A
    llogara: [1.273, 1.243, 1.256, 0.11],   // S2B_34TCK_20220730_0_L2A
    lombok: [0.998, 0.998, 1.027, 0.63],   // S2A_50LMR_20220805_0_L2A
    luanda: [1.075, 0.882, 0.743, 0.54],   // S2B_33LTL_20220803_0_L2A
    lusail: [1.279, 1.246, 1.207, 0.98],   // S2B_39RWJ_20220906_0_L2A
    medeu: [1.035, 1.107, 1.139, 0.22],   // S2B_43TFH_20220721_0_L2A
    montreal: [1.04, 1.117, 1.226, 0.21],   // S2A_18TXR_20220709_0_L2A
    ngorongoro: [0.953, 0.767, 0.677, 0.02],   // S2A_36MYB_20220605_0_L2A
    nring: [0.958, 1.01, 1.023, 0.01],   // S2B_31UGR_20220618_0_L2A
    pembrey: [0.962, 1.037, 1.062, 0.07],   // S2A_30UVC_20220810_0_L2A
    portobelo: [1.203, 0.939, 1.005, 0.07],   // S2A_17PPL_20220223_0_L2A
    portomoniz: [1.168, 0.862, 0.747, 0.03],   // S2B_28SBB_20220103_0_L2A
    quezaltepeque: [0.903, 0.779, 0.706, 0.33],   // S2A_15PZR_20220119_0_L2A
    rbring: [1.03, 1.08, 1.162, 0.32],   // S2B_33TVN_20220619_0_L2A
    riohondo: [0.995, 0.966, 0.964, 0.25],   // S2A_20JLQ_20220328_0_L2A
    sacalobra: [1.084, 1.007, 0.869, 0.16],   // S2B_31TDE_20220810_0_L2A
    sakhir: [1.246, 1.254, 1.225, 0.98],   // S2B_39RVJ_20220827_0_L2A
    santoantao: [1.136, 0.997, 0.955, 0.02],   // S2A_26QPD_20220501_0_L2A
    savusavu: [0.924, 0.991, 1.063, 0.06],   // S2A_60KYG_20220717_1_L2A
    silkeborg: [0.886, 0.91, 0.952, 0.14],   // S2A_32VNH_20220812_0_L2A
    sosnova: [0.886, 0.945, 1.034, 0.31],   // S2B_33UVS_20220719_0_L2A
    spa: [0.998, 1.006, 0.997, 0.35],   // S2A_31UGS_20220616_0_L2A
    tatev: [0.944, 0.887, 0.841, 0.1],   // S2B_38SPJ_20220826_0_L2A
    trebevic: [1.222, 1.256, 1.274, 0.01],   // S2A_33TYJ_20220718_0_L2A (60–200 m)
    tuzla: [0.945, 0.975, 1.034, 0.58],   // S2B_35TPF_20220721_0_L2A
    zandvoort: [0.916, 0.925, 0.936, 0.43],   // S2A_31UFU_20220719_0_L2A
  };
  function on() {
    const w = typeof window !== 'undefined' ? window.__kamnina : null;
    if (w === true || w === 1) return true;
    if (w === false || w === 0) return false;
    return typeof location !== 'undefined' && /[?&]kamnina=1(&|$)/.test(location.search || '');
  }
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const NOT = ['asphalt', 'curb', 'curbRWB', 'checker', 'makadam', 'paving', 'water', 'fence', 'fenceFO', 'facade', 'facadeBal', 'crowd', 'sponsors', 'tires', 'tyreTex', 'sand', 'gravel', 'wear', 'flagKP'];
  function finish(o, tex, T) {
    const id = T && T.def && T.def.id, e = id && K[id];
    if (!e || !on() || !o || !o.root || typeof o.groundH !== 'function') return;
    const skip = new Set(); for (const n of NOT) if (tex && tex[n]) skip.add(tex[n]);
    const flat = Math.min(1, Math.max(0, (e[3] - 0.3) / 0.5)) * 0.8, done = new Set(), r = { id, meshes: 0, verts: 0, mats: typeof window !== 'undefined' && window.__kamninaDbg ? {} : null };
    o.root.updateMatrixWorld(true);
    o.root.traverse(m => {
      if (!m.isMesh || m.isInstancedMesh || !m.geometry || done.has(m.geometry)) return;
      const A = m.geometry.attributes, C = A.color, P = A.position, N = A.normal;
      if (!C || !P || !(C.array instanceof Float32Array) || C.itemSize !== 3 || P.count < 100) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      if (m.name || Object.keys(m.userData).length || mats.some(t => !t || t.transparent || t.alphaTest > 0 || t.side !== 0 || (t.map && skip.has(t.map)) || (t.userData && t.userData.cesta))) return;   // (not the plants, the people, the overlays)
      const W = m.matrixWorld.elements, p = P.array, c = C.array, n = N && N.itemSize === 3 ? N.array : null, s = P.itemSize;
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, hit = 0, tot = 0, up = 0;
      const step = Math.max(1, Math.floor(P.count / 64));
      for (let i = 0; i < P.count; i++) {
        const x = W[0] * p[i * s] + W[4] * p[i * s + 1] + W[8] * p[i * s + 2] + W[12], z = W[2] * p[i * s] + W[6] * p[i * s + 1] + W[10] * p[i * s + 2] + W[14];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z;
        if (i % step === 0) { const y = W[1] * p[i * s] + W[5] * p[i * s + 1] + W[9] * p[i * s + 2] + W[13], g = o.groundH(x, z); tot++; if (g === g && Math.abs(y - g) < 0.8) hit++; if (n) up += Math.abs(n[i * 3 + 1]); }
      }
      if (x1 - x0 < 60 || z1 - z0 < 60 || hit < tot * 0.95 || (n && up < tot * 0.6)) return;   // (the terrain: wide, on the ground, mostly facing up; not a building, a wall, a rock)
      done.add(m.geometry); if (r.mats) { const t = mats[0], q = (t.map ? t.map.uuid.slice(0, 6) : '-') + '|' + t.type; r.mats[q] = (r.mats[q] || 0) + 1; }
      for (let i = 0; i < C.count; i++) {
        const w = Math.max(n ? sstep(0.86, 0.66, Math.abs(n[i * 3 + 1])) : 0, flat); if (w <= 0) continue;
        c[i * 3] *= 1 + (e[0] - 1) * w; c[i * 3 + 1] *= 1 + (e[1] - 1) * w; c[i * 3 + 2] *= 1 + (e[2] - 1) * w;
      }
      C.needsUpdate = true; r.meshes++; r.verts += C.count;
    });
    o.kamnina = r;
  }
  World.kamnina = { finish, on, K };
})();
