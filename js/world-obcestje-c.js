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
     settlement), portobelo and mapileng (no such nodes in OSM), the kerbs on medeu and portomoniz (their sidewalks' kerbs already there) and on krasnahorka (its def.lc: no settlement by the road);
     krasnahorka's STOP signs (its builder's own): nothing of this group there; medeu: its one crossing's stripes and signs.
   One mesh per track (vertex colours), added to the world after its builder: no collider, the physics as it was.
   ========================================================================= */
(() => {
  if (typeof World === 'undefined' || !World.obcestje) return;
  const OB = World.obcestje, BREZ = { smerRed: Infinity, smerGost: Infinity, puscKot: Infinity };   // (no posts, no chevrons; a finite 1e9 drew one post per side, the counter starts there)
  const ZNAKI = {   // [x, z, kind (0 crossing, 1 stop, 2 give way), lane (crossing: 1 a primary/secondary road; signs: 1 the lap's, -1 the oncoming)]
    // (Luanda: no list here, its crossings are LU_DATA.onRoad of js/data/luanda.js, [m after the start, kind, lane], the ones its builder paints;
    // Krásna Hôrka: its three STOP signs are its builder's, js/world-krasnahorka.js; Medeu: OSM's one marked crossing, its stripes painted
    // here too, ZEBRE, since no builder of the track paints them: the user's decision of 23. 12. 2026, #2098;
    // Porto Moniz: the three crossings its roadside paints, js/world-portomoniz-obcestje.js, not the fourth under the finish line's paint)
    medeu: [[360, 966.4, 0, 0]],
    portomoniz: [[700.1, -714.8, 0, 1], [642, -709, 0, 1], [1067.9, -781.8, 0, 1]],
  };
  const NASELJE = { kotor: 'lc', luanda: 'vse' };   // (the kerbs: where the land cover says so, or the whole lap)
  const ZEBRE = { medeu: 1 };   // (the crossings' stripes drawn into this group's mesh: white bars along the road by World.cesta.precne, the country's sizes)
  for (const id of ['kotor', 'luanda', 'medeu', 'portomoniz']) OB.PROGE[id] = Object.assign({}, BREZ, NASELJE[id] ? {} : { nas: 2 });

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
    // (Luanda: the signs stand at the crossings its own builder paints, LU_DATA.onRoad: the same metres after the start, an open road, no wrapping)
    const sOf = !on ? [] : id === 'luanda' ? (typeof LU_DATA !== 'undefined' && LU_DATA.onRoad || []).map(([d, k, l]) => [Math.max(0, Math.min(T.len - 0.01, T.startS + d)), k, l])
      : (ZNAKI[id] || []).map(([x, z, k, l]) => [najblizji(T, x, z) * T.ds, k, l]);
    const w = build0.apply(this, arguments);
    if (!on || !OB.za(id) || !w || !w.root) return w;
    const L = T.def.lc, low = !!opts && opts.tier === 0;   // (NIZKA: Luanda's whole-lap kerbs over the phone's vertex budget, tests/golden/perf.json)
    const lc = NASELJE[id] === 'vse' ? (low ? () => 0 : () => 1) : NASELJE[id] === 'lc' && L ? lcNaselje(L) : () => 0;
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const brez = (i) => { const d = ((i * T.ds - T.startS) % T.len + T.len) % T.len; return d < 15 || d > T.len - 15; };   // (the start line)
    // (the side roads' mouths, World.cesta.stranske's openings as the builder hands them out: the wall's (bit 1) and the edge line's (bit 2),
    // which on a slanted road lie metres apart; the side road's asphalt lies in both, so no kerb and no sign in either. A track without: null)
    const rez = w.cestaRez ? w.cestaRez.map(r => r.map(v => (v & 3 ? 1 : 0))) : null;
    const G = OB.gradi(T, { id, Pt, lc, onRoad: sOf, brez, rez }), gr = new World.api.RB();
    G.dodaj(gr, 0, T.def.open ? T.N - 1 : T.N);   // (an open road: no kerb from its end back to its start)
    if (ZEBRE[id] && World.cesta && World.cesta.precne) {   // the stripes: 4.5 cm over the asphalt (as Porto Moniz's), between the samples by a straight line
      const C = Object.assign({ prehod: [0.5, 0.5, 3, 4] }, (World.cesta.CRTE || {})[(T.def.name || '').split(',').pop().trim()]), B = [0.95, 0.95, 0.92];
      const at = (s, o) => { const f = Math.max(0, Math.min(T.N - 1.001, s / T.ds)), i = Math.floor(f), u = f - i, a = Pt(i, o, 0.045), b = Pt(i + 1, o, 0.045); return a.map((v, k) => v + (b[k] - v) * u); };
      for (const [s0, s1, o0, o1] of World.cesta.precne(T, C, sOf.filter(z => z[1] === 0 && !brez(T.idx(z[0])))).kosi)
        gr.link(gr.row([at(s0, o0), at(s0, o1)], [B, B]), gr.row([at(s1, o0), at(s1, o1)], [B, B]), 0, 1);
    }
    if (gr.empty) return w;
    const m = new THREE.Mesh(gr.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'obcestje-c'; w.root.add(m);
    return w;
  };
})();
