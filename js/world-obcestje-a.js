/* =========================================================================
   WORLD — OBCESTJE, skupina A (Matejeva odločitev 3. 12. 2026, točka 2; the shared module js/world-obcestje.js, #1125): the data of the
   tracks of group A and the one hook that lets them take the shared roadside details without touching their builders.
   THE HOOK: the builders of group A have no barrier ribbon of the shape World.obcestje.gradi wants (row, link, I), so after World.cesta's
   finish (every builder ends there, js/world.js finish) the details of a track named below go into one small mesh of their own (vertex
   colours, no texture): one draw call more, only on these tracks; no collider, the physics as it was.
   THE DATA, by the sources only (OSM, ODbL, README »Zasluge«; tools/<id>/<id>.json, onRoad: the marked crossings, stop and give-way signs
   OSM maps on the lap's own ways):
   - aguascalientes, batangas, bikernieki, buriram, envalira (circuits): no delineators, signs or chevrons (none on a circuit); their kerbs
     are the core's (T.curb, the real layout): nothing here;
   - balea, canaries, caracoles, cusco, ella, chamarel, chapman, eljem, bathurst: OSM's onRoad is empty on the lap (Ella's one crossing:
     its sign's look in Sri Lanka not yet sourced); the delineators' look of their countries not yet sourced: nothing yet (the PR's list);
   - furka (Switzerland): the delineators, white with a black band (the Swiss and German practice: a rectangular reflector on the right,
     two round ones on the left, both white; canton Schwyz, drawings D 18.11 and D 18.12), every 50 m, 25 m in bends under 120 m; none
     inside the place OSM marks with its city-limit signs (n11105697142, n11105697143, by the hotel); none on a side where the pass's
     builder stands its own posts (no rail there: never two posts side by side); no chevrons (their Swiss look not
     sourced), no signs (OSM: none on the lap's way).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || typeof THREE === 'undefined' || !World.obcestje || !World.cesta) return;
  const OBC = World.obcestje;
  OBC.SLOG.ch = { pas: [0.09, 0.09, 0.1], desno: [0.95, 0.95, 0.92], levo: [0.95, 0.95, 0.92], levoKrogi: 0.04 };   // (Switzerland: white reflectors both sides; two round ones r 4 cm on the left, D 18.12; option C, user 11. 12.)
  /* the tracks of group A that take it: { PROGE entry, lc(x, z): the settlement's share, onRoad } */
  const A = {
    furka: {
      p: { slog: 'ch', smerRed: 50, smerGost: 25, puscR: 0 },
      lc: (x, z) => (Math.hypot(x + 502, z + 612) < 120 ? 1 : 0),   // (the place between OSM's city-limit signs by the hotel)
      onRoad: [],
    },
  };
  for (const id in A) OBC.PROGE[id] = A[id].p;
  /* a ribbon of the shape gradi's dodaj wants: row(points, colours) -> its first vertex, link(a, b, k0, k1) the quads between two rows, I */
  function trak() {
    const P = [], C = [], I = [];
    return {
      P, C, I,
      row(pts, cols) { const r = P.length / 3; pts.forEach((p, k) => { P.push(p[0], p[1], p[2]); const c = cols[k]; C.push(c[0], c[1], c[2]); }); return r; },
      link(a, b, k0, k1) { for (let k = k0; k < k1; k++) I.push(a + k, b + k, a + k + 1, a + k + 1, b + k, b + k + 1); },
    };
  }
  const fin = World.cesta.finish;
  World.cesta.finish = function (o, tex, T, tier) {
    const r = fin.apply(this, arguments);
    try {
      const id = T && T.def && T.def.id, a = id && A[id];
      if (a && OBC.za(id) && o && o.root) {
        const Pt = (i, off, y) => [T.px[i] + T.nx[i] * off, (T.hy ? T.hy[i] : 0) + y, T.pz[i] + T.nz[i] * off];
        /* no post twice: where the builder already stands its own knockable posts on a side (o.props, kind 'post': js/world-prelaz.js, every
           50 m where there is no rail), the module's posts leave that side to them (26 m either way of each: the stretch between two and half
           a step past its ends). The module reads a side's room from T.br / T.bl, so it gets a view of T with no room there; the place's
           kerbs (a.lc) keep theirs. */
        let Tv = T;
        const svoji = (o.props || []).filter((p) => p.kind === 'post');
        if (svoji.length) {
          const N = T.N, e = Math.round(26 / T.ds), br = Float32Array.from(T.br), bl = Float32Array.from(T.bl);
          for (const p of svoji) {
            let b = 0, bd = 1e18;
            for (let i = 0; i < N; i++) { const d = (T.px[i] - p.x) ** 2 + (T.pz[i] - p.z) ** 2; if (d < bd) { bd = d; b = i; } }
            const desno = (p.x - T.px[b]) * T.nx[b] + (p.z - T.pz[b]) * T.nz[b] > 0, B = desno ? br : bl;
            for (let k = -e; k <= e; k++) { const j = T.open ? b + k : ((b + k) % N + N) % N; if (j >= 0 && j < N && a.lc(T.px[j], T.pz[j]) < 0.5) B[j] = Math.min(B[j], T.wAt(j)); }
          }
          Tv = Object.create(T); Tv.br = br; Tv.bl = bl;
        }
        const OB = OBC.gradi(Tv, { id, Pt, lc: a.lc, onRoad: a.onRoad, brez: (i) => i * T.ds < 30 });   // (nothing on the start's first 30 m)
        const gr = trak(); OB.dodaj(gr, 0, T.N);
        if (gr.I.length) {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(gr.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(gr.C, 3));
          g.setIndex(gr.I); g.computeVertexNormals();
          const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
          m.matrixAutoUpdate = false; m.name = 'obcestje-a'; o.root.add(m);
        }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('obcestje-a', e); }
    return r;
  };
})();
