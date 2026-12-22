/* =========================================================================
   WORLD — OBCESTJE, skupina C (Matejeva odločitev 3. 12. 2026, točka 2; the shared module js/world-obcestje.js, #1125): the group's data and
   its hook. Group C: kotor, krasnahorka, lombok, luanda, lusail, mapileng, medeu, nring, pembrey, pikes, pikesg, portobelo, portomoniz,
   quezaltepeque, rastro (none frozen). By the sources only (OSM, ODbL 1.0, README »Zasluge«):
   - the signs: OSM's nodes on the lap's own ways (highway=crossing marked, stop, give_way; api.openstreetmap.org, 3. 12. 2026), as
     [x, z, kind, lane] in the track's own metres (the sample nearest to it gives s);
   - the kerbs: where the track's land cover (def.lc, class 3) is a settlement; Luanda (no def.lc) is a city street circuit, all of it;
   - no delineator posts and no chevrons in this group: kotor, medeu, mapileng, rastro and nring have their own (docs/proge), and for the
     others the country's look is not confirmed by a source yet (the shared SLOG has Italy's only);
   - left out: the circuits (lombok, lusail, pembrey, quezaltepeque: their racing kerbs, no road signs), pikes/pikesg (scaled, no
     settlement), portobelo and mapileng (no such nodes in OSM), the kerbs on medeu and portomoniz (their sidewalks' kerbs already there) and on krasnahorka (its def.lc: no settlement by the road).
   One mesh per track (vertex colours), added to the world after its builder: no collider, the physics as it was.
   ========================================================================= */
(() => {
  if (typeof World === 'undefined' || !World.obcestje) return;
  const OB = World.obcestje, BREZ = { smerRed: 1e9, smerGost: 1e9, puscKot: 1e9 };   // (no posts, no chevrons)
  const ZNAKI = {   // [x, z, kind (0 crossing, 1 stop, 2 give way), lane (crossing: 1 a primary/secondary road; signs: 1 the lap's, -1 the oncoming)]
    krasnahorka: [[-1207.5, 1325.9, 1, -1], [-1267.9, 1307.7, 1, -1], [-773.6, 909.1, 1, -1]],
    luanda: [[525.7, -1411, 0, 1], [796.8, -1412.2, 0, 1], [1059.4, -1094.1, 0, 1], [416.1, -544.3, 0, 1], [518.7, -637.7, 0, 1], [570.6, -966.2, 0, 1],
      [-4.7, -6.1, 0, 0], [1494.2, -1012.3, 0, 1], [1796.9, -1062.3, 0, 1], [2023.4, -1118.2, 0, 1]],
    medeu: [[360, 966.4, 0, 0]],
    portomoniz: [[1024, -784, 0, 1], [700.1, -714.8, 0, 1], [642, -709, 0, 1], [1067.9, -781.8, 0, 1]],
  };
  const NASELJE = { kotor: 'lc', luanda: 'vse' };   // (the kerbs: where the land cover says so, or the whole lap)
  for (const id of ['kotor', 'krasnahorka', 'luanda', 'medeu', 'portomoniz']) OB.PROGE[id] = Object.assign({}, BREZ, NASELJE[id] ? {} : { nas: 2 });

  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function lcNaselje(L) {   // the share of class 3 (settlement) around (x, z), bilinear over the 16 m cells of def.lc
    const lc = new Uint8Array(L.nx * L.nz);
    for (let p = 0, k = 0; k < lc.length;) { const v = A64.indexOf(L.rle[p++]); let n = (v & 15) + 1; if ((v & 15) === 15) { let e; do { e = A64.indexOf(L.rle[p++]); n += e; } while (e === 63); } lc.fill(v >> 4, k, Math.min(lc.length, k + n)); k += n; }
    const at = (a, b) => (a < 0 || b < 0 || a >= L.nx || b >= L.nz ? 0 : lc[b * L.nx + a] === 3 ? 1 : 0);
    return (x, z) => { const fx = (x - L.x0) / L.cell - 0.5, fz = (z - L.z0) / L.cell - 0.5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
      return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  }
  const najblizji = (T, x, z) => { let b = 1e18, bi = 0; for (let i = 0; i < T.N; i++) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < b) { b = d; bi = i; } } return bi; };

  const build0 = World.build;
  World.build = function (scene, T, tex, opts) {
    const id = T && T.def && T.def.id, on = !!id && !!(ZNAKI[id] || NASELJE[id]);
    const sOf = on ? (ZNAKI[id] || []).map(([x, z, k, l]) => [najblizji(T, x, z) * T.ds, k, l]) : [];
    // Luanda's own builder paints the crossings' stripes from LU_DATA.onRoad ([d from the start, kind, x]), which it had no data for
    // (only for this build and only while the group is on: the old value is put back after it, so with the roadside off, in the »before«
    // shots or on a rebuild, Luanda draws no crossings it had no data for)
    const lu = id === 'luanda' && OB.za(id) && typeof LU_DATA !== 'undefined' && !LU_DATA.onRoad;
    if (lu) LU_DATA.onRoad = sOf.map(([s, k, l]) => [((s - T.startS) % T.len + T.len) % T.len, k, l]);
    let w;
    try { w = build0.apply(this, arguments); } finally { if (lu) delete LU_DATA.onRoad; }
    if (!on || !OB.za(id) || !w || !w.root) return w;
    const L = T.def.lc, low = !!opts && opts.tier === 0;   // (NIZKA: Luanda's whole-lap kerbs over the phone's vertex budget, tests/golden/perf.json)
    const lc = NASELJE[id] === 'vse' ? (low ? () => 0 : () => 1) : NASELJE[id] === 'lc' && L ? lcNaselje(L) : () => 0;
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const brez = (i) => { const d = ((i * T.ds - T.startS) % T.len + T.len) % T.len; return d < 15 || d > T.len - 15; };   // (the start line)
    // (Luanda's side roads' mouths, World.cesta.stranske's openings: its builder's barKind -1, 1 everywhere else; on the group's other tracks -1
    // is only »no barrier here«, not a mouth)
    const rez = id === 'luanda' && T.def.stranske && w.barKind ? [-1, 1].map(sd => Uint8Array.from({ length: T.N }, (_, i) => (w.barKind(i, sd) === -1 ? 1 : 0))) : null;
    const G = OB.gradi(T, { id, Pt, lc, onRoad: sOf, brez, rez }), gr = new World.api.RB();
    G.dodaj(gr, 0, T.def.open ? T.N - 1 : T.N);   // (an open road: no kerb from its end back to its start)
    if (gr.empty) return w;
    const m = new THREE.Mesh(gr.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'obcestje-c'; w.root.add(m);
    return w;
  };
})();
