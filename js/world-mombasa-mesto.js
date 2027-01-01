/* Mombasa: the town by the road (docs/proge/mombasa.md, »Mesto ob cesti«; look only, the track model, the barriers and the surfaces the cars
   drive on stay as they are). Two pieces called by js/world-mombasa.js:
   - World.ext.mombasaPlocnik: the pavements of the town part: a strip of dust along the asphalt, a low concrete kerb and paving all the way to
     the barriers, open where the side roads and the roundabouts' rings come in. OpenStreetMap maps no pavements here: an approximation.
   - World.ext.mombasaOkna: a house's windows one by one on its four walls (they were dark bands round the whole house). In the old town with wooden shutters (les); none on the walls the road never sees (vidi).
   - World.ext.mombasaRez: a footprint cut back to what lies clear of the road; World.ext.mombasaDeli: the parts of the large building on the
     right at 345-398 m as OpenStreetMap maps them. */
'use strict';
(() => {
  const A = World.api;
  const DO = 1350, OD = 2800, KO = 3400, PRAH = 1.0;   // to d = 1350 m (the end of the built-up part); the kerb 1.0 m from the asphalt's edge, the paving from it to the barrier

  World.ext.mombasaPlocnik = function (o) {
    const { OBALA, T, N, RC, dS, PtF, wAtF, barF, vergeAt, tek, stranske, naCesti, root, tex } = o, { RB, crH } = A, ds = T.ds;
    const KERB = [1.0, 0.98, 0.94], KERB_D = [0.45, 0.43, 0.4], PAV = [0.7, 0.53, 0.47] /* (reddish paving blocks) */, UV = 1.7 /* (small blocks of ~0.2 by 0.3 m; before this slabs of ~0.6 by 0.9 m) */;
    const PRAH_T = [0.66, 0.61, 0.55];
    const mat = new THREE.MeshLambertMaterial({ map: tex.paving, vertexColors: true }), st = { m: 0, meshes: 0, ends: 0 };
    const straight = (a, b, c) => [1, 4].every(k => Math.abs(a[k][0] + c[k][0] - 2 * b[k][0]) + Math.abs(a[k][1] + c[k][1] - 2 * b[k][1]) + Math.abs(a[k][2] + c[k][2] - 2 * b[k][2]) < 0.06);
    // the distance of a point to the nearest side road's edge (def.stranske: x, z along its middle)
    const kStr = (x, z) => {
      let b = 1e9;
      for (const c of stranske || []) for (let L = c[6], k = 0; k + 3 < L.length; k += 2) {
        const dx = L[k + 2] - L[k], dz = L[k + 3] - L[k + 1], t = Math.min(1, Math.max(0, ((x - L[k]) * dx + (z - L[k + 1]) * dz) / (dx * dx + dz * dz || 1)));
        b = Math.min(b, Math.hypot(x - L[k] - dx * t, z - L[k + 1] - dz * t) - c[3] / 2);
      }
      return b;
    };
    // the town (both sides) and the promenade of the shore road (the sea's side only); its last 14 m narrow to the kerb
    const kje = (f) => { const d = dS(f * ds); return Math.min(1, Math.max(0, (DO - d) / 14, Math.min((d - OD) / 14, (KO - d) / 14))); };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      if (!kje(c0) && !kje(Math.min(c0 + RC, N - 1))) continue;
      const g = new RB(true);
      for (const si of [0, 1]) {
        const side = si ? 1 : -1;
        for (const run of tek(si, 2, c0, Math.min(c0 + RC, N - 1))) {
          let rows = [];
          const lay = () => {   // (a piece shorter than ~10 m is left out)
            if (rows.length > 5 || (rows.length > 1 && (rows[0].z || rows[rows.length - 1].k))) { let prev = -1; rows.forEach((q, n) => {
              st.m += n ? ds : 0; if (n % 2 && n < rows.length - 1 && straight(rows[n - 1].p, q.p, rows[n + 1].p)) return;   // (every other row on a straight)
              const E = n === 0 && !q.z ? rows[1] : n === rows.length - 1 && !q.k ? rows[n - 1] : null, R = [];   // (an end of the paving at a junction: the kerb goes round it, 0.26 m wide)
              if (E) {
                const t = Math.min(0.5, 0.26 / Math.hypot(E.p[2][0] - q.p[2][0], E.p[2][2] - q.p[2][2])), J = q.p.map((a, k) => a.map((v, u) => v + (E.p[k][u] - v) * t)), uk = q.u.map(() => [0.04, 0.04]);
                const up = (P) => P.map(([x, y, z], k) => [x, y + (k > 0 && k < 5 ? 0.02 : 0), z]);
                R.push([q.p.map(([x, y, z]) => [x, y - 0.12, z]), q.c.map(() => KERB_D), uk], [up(q.p), q.c.map((c, k) => (k > 0 && k < 5 ? KERB : KERB_D)), uk], [up(J), q.c.map((c, k) => (k > 0 && k < 5 ? KERB : KERB_D)), uk], [J, q.c, q.u]);
                if (n) R.reverse(); st.ends++;
              } else R.push([q.p, q.c, q.u]);
              for (const [P, c, u] of R) { const r = g.row(P, c, u); if (prev >= 0) g.link(prev, r, 0, 5); prev = r; }
            }); }
            rows = [];
          };
          for (const f of run) {
            const w = wAtF(f), a = w + PRAH, b = a + (barF(f, side) - 0.1 - a) * kje(f), i = Math.round(f), n = Math.ceil((b - a) / 2.2);
            let prost = b - a >= 0.7 && (dS(f * ds) <= DO || OBALA(i) === side);   // (a point every ~1 m across: clear of the side roads and the rings)
            for (let k = 1; prost && k <= 2 * n; k++) { const q = PtF(f, side * (a + (b - a) * k / (2 * n)), 0); prost = kStr(q[0], q[2]) >= 0.4 && !naCesti(q[0], q[2]); }
            if (!prost) { lay(); continue; }
            const ya = vergeAt(i, side, a), yb = vergeAt(i, side, b), v = f * ds / UV, sm = (l, n) => { const u = f * ds / l, k = Math.floor(u), t = u - k; return crH(k, side, n) * (1 - t) + crH(k + 1, side, n) * t; };
            // (swept dust along the kerb, stains and damp towards the walls, in lengths of 5-17 m that run into each other; an estimate)
            const t = 0.84 + 0.2 * sm(17, 91), pr = 0.3 + 0.4 * sm(7, 121), ma = 0.72 + 0.34 * sm(5, 122), pn = PAV.map((v, k) => (v + (PRAH_T[k] - v) * pr) * t), pz = PAV.map((v, k) => (v + (PRAH_T[k] - v) * 0.22) * t * ma);
            let p = [[a, ya - 0.02], [a + 0.02, ya + 0.1], [a + 0.26, ya + 0.1], [a + 0.27, ya + 0.08], [b, Math.max(yb, ya) + 0.08], [b, yb - 0.1]], c = [KERB_D, KERB, KERB, pn, pz, KERB_D];
            if (side < 0) { p = p.reverse(); c = c.reverse(); }
            rows.push({ p: p.map(([q, y]) => PtF(f, side * q, y)), c, u: p.map(([q]) => (q < a + 0.265 ? [0.04, 0.04] : [q / UV, v])),
              z: f === c0, k: f === c0 + RC });   // (z, k: at the chunk's end: it goes on in the next chunk)
          }
          lay();
        }
      }
      if (g.empty) continue;
      const me = new THREE.Mesh(g.geometry(), mat); me.receiveShadow = true; me.matrixAutoUpdate = false; me.name = 'plocnik'; root.add(me); st.meshes++;
    }
    st.m = Math.round(st.m);
    return st;
  };

  /* The windows of a house (its centre, length, width, angle, the ground's height, the height of its walls): 1.2 by 1.3 m, one every ~3.5 m.
     vidi(x, z, nx, nz): a wall the road never sees gets none (its vertices pay for the shutters and the stains). les: the shutters' wood of an
     old-town house (public descriptions: wooden shutters, half open for the daylight): most windows with a leaf on each side, some closed. */
  World.ext.mombasaOkna = function (g, bx, bz, Lb, Wb, ang, y0, hh, col, vidi, les) {
    const { crH } = A, ca = Math.cos(ang), sa = Math.sin(ang), inn = [bx, y0 + hh / 2, bz], fl = Math.round(hh / 3.1), st = World.ext.mombasaOkna.st;
    const sp = col.map(v => v * 1.45), zg = col.map(v => v * 0.72);   // (the shade of the reveal above, the bright street in the glass below)
    const P = (x, y, z) => [bx + x * ca - z * sa, y, bz + x * sa + z * ca];
    for (const [D, H, ax] of [[Lb, Wb / 2 + 0.05, 0], [Wb, Lb / 2 + 0.05, 1]]) {
      const n = Math.max(1, Math.floor(D / 3.5)), s = D / n, w = Math.min(1.2, s * 0.5) / 2;
      for (const q of [-1, 1]) {
        if (vidi && !(ax ? vidi(bx + q * H * ca, bz + q * H * sa, q * ca, q * sa) : vidi(bx - q * H * sa, bz + q * H * ca, -q * sa, q * ca))) { st.skrita++; continue; }
        const V = (t, h, o) => (ax ? P(q * (H + (o || 0)), h, t) : P(t, h, q * (H + (o || 0)))), blizu = !les || (ax ? vidi(bx + q * H * ca, bz + q * H * sa, q * ca, q * sa, 1) : vidi(bx - q * H * sa, bz + q * H * ca, -q * sa, q * ca, 1));
        for (let f = 1; f <= fl; f++) for (let k = 0; k < n; k++) {
          const u = -D / 2 + (k + 0.5) * s, y = y0 + f * 3.1 - 2.05, zap = les && crH(u * 3 + bx, bz + f * 5 + q, 103) < 0.5, t = les ? 1.2 + crH(u + bz, bx + f, 104) * 0.35 : 1;
          const dve = les && !zap && blizu, o = dve ? 0.06 : 0;   // (both leaves are one board behind the window, 6 cm deeper)
          g.quadO(V(u - w, y, o), V(u + w, y, o), V(u + w, y + 1.3, o), V(u - w, y + 1.3, o), zap ? les.map(v => v * t) : col, inn, null, zap ? null : [sp, sp, zg, zg]);
          if (dve) { const a = w + 0.5; g.quadO(V(u - a, y), V(u + a, y), V(u + a, y + 1.3), V(u - a, y + 1.3), les.map(v => v * t), inn); st.polkna += 2; }
        }
      }
    }
  };
  World.ext.mombasaOkna.st = { skrita: 0, polkna: 0 };

  /* The damp of the coast on the walls (Nation, docs/proge/mombasa.md: the houses along the coast, Mombasa's too, damp and streaked with
     mould): dark streaks run down from the roof's edge between the windows, each one triangle fading out into the wall's own colour, on the
     walls the road sees. How many and how dark: an estimate. No draws from the world's random numbers. */
  const PLESEN = [0.5, 0.52, 0.47];
  World.ext.mombasaMadezi = function (g, bx, bz, Lb, Wb, ang, y0, hh, wc, vidi) {
    const { crH } = A, ca = Math.cos(ang), sa = Math.sin(ang), inn = [bx, y0 + hh / 2, bz], star = crH(bx, bz, 105); let m = 0;
    const P = (x, y, z) => [bx + x * ca - z * sa, y, bz + x * sa + z * ca];
    for (const [D, H, ax] of [[Lb, Wb / 2 + 0.05, 0], [Wb, Lb / 2 + 0.05, 1]]) for (const q of [-1, 1]) {
      if (!(ax ? vidi(bx + q * H * ca, bz + q * H * sa, q * ca, q * sa, 1) : vidi(bx - q * H * sa, bz + q * H * ca, -q * sa, q * ca, 1))) continue;
      const n = Math.max(1, Math.floor(D / 3.5)), s = D / n, V = (t, h) => (ax ? P(q * H, h, t) : P(t, h, q * H));
      for (let k = 0; k <= n; k++) {
        const h1 = crH(bx + k * 3.7, bz + q * 11 + ax * 5, 106); if (h1 > 0.2 + 0.5 * star) continue;
        const w = 0.18 + crH(bx + k, bz + q, 107) * 0.27, u = Math.max(-D / 2 + w, Math.min(D / 2 - w, -D / 2 + k * s)), l = Math.min(hh - 0.4, 1.8 + crH(bx - k, bz + q, 108) * 4), y = y0 + hh, d = 0.35 + 0.4 * crH(bx + k, bz - q, 109);
        const c = wc.map((v, i) => v * (1 - d + d * PLESEN[i])), e = (crH(bx, bz + k, 110) - 0.5) * w;
        g.triO(V(u - w, y), V(u + w, y), V(u + e, y - l), c, inn, c, wc); m++;
      }
    }
    return m;
  };

  // the low concrete barrier's tone at a row f (the same damp and the splashed dust: darker, greenish-grey lengths; an estimate): [side, top]
  World.ext.mombasaOgrajaTon = function (f, side) {
    const { crH } = A, sm = (q, n) => { const a = Math.floor(f / q), t = f / q - a, u = t * t * (3 - 2 * t); return crH(a, side, n) * (1 - u) + crH(a + 1, side, n) * u; };
    const k = Math.min(1, Math.max(0, (0.6 * sm(9, 111) + 0.4 * sm(2.5, 112) - 0.3) * 1.9));
    return [[1 - 0.5 * k, 1 - 0.46 * k, 1 - 0.55 * k], [1 - 0.42 * k, 1 - 0.38 * k, 1 - 0.47 * k]];
  };

  /* A footprint cut back to what may be built on (the buildings of OSM that reach into the road's corridor: not left out, cut back). The
     footprint (its box: centre, length, width, angle; poly: OSM's outline [x, z, ...] where it is no rectangle) on a grid of ~1 m in the box's
     own frame; ok(x, z): a cell that is free. The largest rectangles of the free cells, one after another (up to `most`, each at least 4 m
     wide and 30 m2): [[centre x, z, length, width], ...], all at the box's angle. */
  World.ext.mombasaRez = function (bx, bz, Lb, Wb, ang, poly, ok, most) {
    const nu = Math.max(1, Math.round(Lb)), nv = Math.max(1, Math.round(Wb)), cu = Lb / nu, cv = Wb / nv, ca = Math.cos(ang), sa = Math.sin(ang);
    const P = poly ? Array.from({ length: poly.length >> 1 }, (_, k) => [poly[2 * k], poly[2 * k + 1]]) : null, free = new Uint8Array(nu * nv), hg = new Int32Array(nu), out = [];
    for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) {
      const a = (u + 0.5) * cu - Lb / 2, b = (v + 0.5) * cv - Wb / 2, x = bx + ca * a - sa * b, z = bz + sa * a + ca * b;
      free[v * nu + u] = (!P || A.inPoly(P, x, z)) && ok(x, z) ? 1 : 0;
    }
    const mu = Math.ceil(4 / cu), mv = Math.ceil(4 / cv);
    for (let n = 0; n < most; n++) {
      let best = 0, u0 = 0, u1 = 0, v0 = 0, v1 = 0; hg.fill(0);
      for (let v = 0; v < nv; v++) {
        for (let u = 0; u < nu; u++) hg[u] = free[v * nu + u] ? hg[u] + 1 : 0;   // (the free cells in a column up to this row)
        for (let u = 0; u < nu; u++) for (let w = u, h = hg[u]; w < nu && h >= mv; w++) {
          h = Math.min(h, hg[w]); const ar = h * (w - u + 1);
          if (h >= mv && w - u + 1 >= mu && ar > best) { best = ar; u0 = u; u1 = w; v0 = v - h + 1; v1 = v; }
        }
      }
      if (best * cu * cv < 30) break;
      for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) free[v * nu + u] = 0;
      const a = (u0 + u1 + 1) / 2 * cu - Lb / 2, b = (v0 + v1 + 1) / 2 * cv - Wb / 2;
      out.push([bx + ca * a - sa * b, bz + sa * a + ca * b, (u1 - u0 + 1) * cu, (v1 - v0 + 1) * cv]);
    }
    return out;
  };

  /* The large building on the right at 345-398 m: OSM maps it as a building of one floor (relation 19228875) and its parts, which cover all of
     it (OpenStreetMap, © OpenStreetMap contributors, ODbL, the main API, 2026-12-23; x, z in metres from the road's first point; a floor 3 m
     and 1.5 m of roof, as the other buildings' heights): two slabs of offices (relation 19228874: 7 floors; 19228872 with 19228871 on it: 9
     floors; the first one's rounded end, ~3 m, is left square), the round multi-storey car park (19228873: 9 floors, radius ~18 m) and the
     corridors between the second slab and the car park on the floors 1, 2 and 4 (19228870, 19228869, 19228868).
     slabs: [centre x, z, length, width, angle, height, outline] */
  World.ext.mombasaDeli = {
    at: [456.3, 184.5],   // (the building's box in the data: its centre)
    slabs: [
      [468.1, 141.3, 49.9, 28.4, 0.235, 22.5, [441.8, 144.0, 443.1, 140.0, 448.7, 122.1, 495.7, 133.3, 490.0, 156.6, 465.0, 150.2, 463.5, 154.8, 456.3, 153.0, 457.9, 148.2]],
      [456.4, 184.5, 52.6, 24.3, 0.264, 28.5, [479.7, 178.2, 484.7, 179.5, 480.3, 197.0, 474.8, 195.4, 458.8, 191.6, 455.5, 190.8, 453.2, 190.3, 451.8, 195.5, 444.7, 193.9, 446.3, 188.3, 429.4, 183.6, 434.9, 166.1]]],
    round: [450.4, 225.5, 18.2, 28.5, 9],                 // (the car park: centre x, z, radius, height, floors)
    link: [455.7, 199.4, 16.7, 3.9, -1.367, [1, 2, 4]],   // (the corridors: centre x, z, length, width, angle, the floors they are on)
  };

  /* The colour of the line in the middle of the road at d (m from the start line): Kenya's design manual, part 5b (road markings, 2009): on a
     two-lane road 5.5 m wide and more the centre line is yellow, the edges white. Where OSM's ways under the lap are one-way (oneway=yes, the
     roundabouts too) the line parts two lanes of one direction: white, as before. */
  const ENOSMERNO = [[-1e9, 576], [930, 1002], [1212, 1230], [1290, 1326]], CRTA_B = [0.9, 0.9, 0.86], CRTA_R = [0.81, 0.66, 0.29];   // (the tone of the worn yellow: an estimate)
  World.ext.mombasaCrta = (d) => (ENOSMERNO.some(([a, b]) => d >= a && d < b) ? CRTA_B : CRTA_R);

  /* The colours of the houses (docs/proge/mombasa.md, »Videz 25. 12.«): walls mostly white and cream (the county's order of 2018 for the town
     centre: white walls, blue on the edges and above the windows; many owners painted, not all: a share of the white houses of the centre has
     the blue), the rest muted. The roofs' tone: weathered concrete, no source for the colour (an estimate). */
  const BELE = [[0.95, 0.94, 0.9], [0.92, 0.9, 0.84], [0.94, 0.9, 0.8], [0.9, 0.88, 0.83]], DRUGE = [[0.88, 0.78, 0.6], [0.86, 0.74, 0.68], [0.8, 0.83, 0.82]];
  const SREDISCE = 410, MODRA = [0.1, 0.23, 0.46];   // (the centre: up to where the old town begins)
  World.ext.mombasaBarve = {
    stena: (x, z, h) => (h < 0.74 ? BELE[Math.floor(h / 0.74 * 4)] : DRUGE[Math.min(2, Math.floor((h - 0.74) / 0.26 * 3))]),
    modra: (x, z, d, wc) => (d < SREDISCE && Math.min(...wc) > 0.75 && A.crH(x, z, 94) < 0.6 ? MODRA : null),
    streha: (x, z, c) => { const k = 0.48 + A.crH(x, z, 95) * 0.26; return [c[0] * k, c[1] * k * 1.03, c[2] * k * 1.1]; },
  };

  /* The flat roof's top after the box of the house (its last faces: two walls, the top, two walls): weathered concrete in tones that run into
     each other instead of one flat colour: worn lighter in the middle, damp and dark along the walled edge and in one corner (the same damp as
     on the walls; no source for a particular roof: an estimate). A roof of more than 90 m2 in 4 by 3 fields (more than 400 m2: 6 by 3), the others with their four corners. */
  World.ext.mombasaStreha = function (g, bx, bz, Lb, Wb, ang, y) {
    const { crH } = A, n0 = g.P.length / 3 - 18, c = g.C.slice(n0 * 3, n0 * 3 + 3), ca = Math.cos(ang), sa = Math.sin(ang), e = Lb * Wb > 400 ? 6 : 4, [n, m] = Lb * Wb > 90 ? (Lb > Wb ? [e, 3] : [3, e]) : [1, 1], kot = Math.floor(crH(bx, bz, 123) * 4);
    const V = (i, j) => { const u = (i / n - 0.5) * Lb, v = (j / m - 0.5) * Wb, rob = i % n && j % m ? 0 : 1, vk = i === (kot & 1 ? n : 0) && j === (kot & 2 ? m : 0) ? 1 : 0;
      const t = (rob ? 0.88 : 1.04) + (crH(bx + i * 3.1, bz + j * 5.3, 124) - 0.5) * 0.26 - vk * 0.16; return [[bx + u * ca - v * sa, y, bz + u * sa + v * ca], [c[0] * t, c[1] * (t + 0.015 * rob), c[2] * (t - 0.03 * rob)]]; };
    let k = n0 * 3;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = V(i, j), b = V(i, j + 1), d = V(i + 1, j + 1), e = V(i + 1, j);
      for (const q of [a, b, d, a, d, e]) { for (let w = 0; w < 3; w++) { g.P[k + w] = q[0][w]; g.C[k + w] = q[1][w]; g.N[k + w] = w === 1 ? 1 : 0; } k += 3; }
      if (!i && !j) k = g.P.length; }   // (the first field in place of the box's own top, the others after it)
    return n * m;
  };

  // the blue bands above the windows of every floor, round the house
  World.ext.mombasaPasovi = function (g, bx, bz, Lb, Wb, ang, y0, hh, col) {
    const ca = Math.cos(ang), sa = Math.sin(ang), inn = [bx, y0 + hh / 2, bz], a = Lb / 2 + 0.06, b = Wb / 2 + 0.06, P = (x, y, z) => [bx + x * ca - z * sa, y, bz + x * sa + z * ca];
    const K = [[-a, -b], [a, -b], [a, b], [-a, b]];
    for (let f = 1; f <= Math.round(hh / 3.1); f++) for (let k = 0; k < 4; k++) {
      const [p, q] = [K[k], K[(k + 1) % 4]], y = y0 + f * 3.1 - 0.68;
      g.quadO(P(p[0], y, p[1]), P(q[0], y, q[1]), P(q[0], y + 0.24, q[1]), P(p[0], y + 0.24, p[1]), col, inn);
    }
  };

  /* A low pitched roof of iron sheets behind the parapet (the roofs of the old town are a flat slab or such a roof, both within a parapet:
     the public description in docs/proge/mombasa.md): a share of the smaller houses, more in the old town; sheets in a few tones. */
  World.ext.mombasaPlocevina = function (g, bx, bz, Lb, Wb, ang, y, d) {
    const { crH } = A; if (Lb * Wb > 200 || Lb < 4 || Wb < 4 || crH(bx, bz, 96) > (d > SREDISCE && d < 1110 ? 0.55 : 0.3)) return;
    const ca = Math.cos(ang), sa = Math.sin(ang), a = Lb / 2 - 0.3, b = Wb / 2 - 0.3, n = Math.max(3, Math.round(Lb / 2.4)), rja = crH(bx, bz, 97) < 0.4;
    const P = (x, h, z) => [bx + x * ca - z * sa, y + h, bz + x * sa + z * ca], inn = [bx, y - 5, bz];
    for (let k = 0; k < n; k++) {
      const u = -a + 2 * a * k / n, v = -a + 2 * a * (k + 1) / n, t = 0.86 + crH(bx + k, bz, 98) * 0.2, c = (rja && crH(bx + k, bz, 99) < 0.5 ? [0.6, 0.45, 0.36] : [0.66, 0.69, 0.71]).map(q => q * t);
      for (const q of [-1, 1]) g.quadO(P(u, 0.25, q * b), P(v, 0.25, q * b), P(v, 0.9, 0), P(u, 0.9, 0), c, inn);
    }
  };

  /* The flat roof's walled edge (card mombasa-2312, »hiše 3«): four low walls round the roof, in the house's colour, a paler coping on top. */
  World.ext.mombasaStresniRob = function (g, box, bx, bz, Lb, Wb, ang, y, wc, modra) {
    const ca = Math.cos(ang), sa = Math.sin(ang), c = wc.map(v => v * 0.93), top = modra || wc.map(v => Math.min(1, v * 1.04)), t = 0.28, h = 0.95;
    for (const q of [-1, 1]) {
      const b = q * (Wb - t) / 2, a = q * (Lb - t) / 2;
      box(g, bx - sa * b, y, bz + ca * b, Lb, h, t, ang, c, top, true);
      const P = (u, v, k) => [bx + (a + u) * ca - v * sa, y + k, bz + (a + u) * sa + v * ca], v = Wb / 2 - t, e = t / 2, inn = P(0, 0, h / 2);   // (its ends stand against the other two walls: not drawn)
      g.quadO(P(-e, -v, 0), P(-e, v, 0), P(-e, v, h), P(-e, -v, h), c, inn); g.quadO(P(e, -v, 0), P(e, v, 0), P(e, v, h), P(e, -v, h), c, inn);
      g.quadO(P(-e, -v, h), P(e, -v, h), P(e, v, h), P(-e, v, h), top, inn);
    }
  };

  /* The balconies and the door on the face to the road (card mombasa-2312, »hiše 3«): on the floors above the ground, in the windows' own
     bays (a bay keeps its balcony up the whole house), a slab and a walled front; at the ground a wooden door in the middle bay.
     front: 0 a house of OSM, 1 a house of the street front (its door is its own), 2 an old-town house (its door and wooden balcony too). */
  World.ext.mombasaBalkoni = function (g, box, bx, bz, Lb, Wb, ang, y0, hh, wc, dx, dz, front) {
    const { crH } = A, ca = Math.cos(ang), sa = Math.sin(ang), fl = Math.round(hh / 3.1);
    const da = dx * ca + dz * sa, db = -dx * sa + dz * ca, alongL = Math.abs(db) * Lb >= Math.abs(da) * Wb;   // (the face the road sees most of)
    const D = alongL ? Lb : Wb, H = (alongL ? Wb : Lb) / 2, q = (alongL ? db : da) < 0 ? -1 : 1, hd = alongL ? ang : ang + Math.PI / 2;
    const P = (u, o) => (alongL ? [bx + u * ca - q * (H + o) * sa, bz + u * sa + q * (H + o) * ca] : [bx + q * (H + o) * ca - u * sa, bz + q * (H + o) * sa + u * ca]);
    const n = Math.max(1, Math.floor(D / 3.5)), s = D / n, w = Math.min(2.3, s * 0.78), slab = [0.62, 0.6, 0.56], senca = wc.map(v => v * 0.6), rail = wc.map(v => Math.min(1, v * 1.06));
    if (!front) { const [x, z] = P(-D / 2 + (Math.floor(n / 2) + 0.5) * s, 0.05), wd = [0.44, 0.31, 0.21]; box(g, x, y0 - 0.2, z, 1.2, 2.5, 0.14, hd, wd, null, true); }
    if (front === 2 || fl < 2) return;
    for (let k = 0; k < n; k++) {
      if (crH(bx + k * 7.3, bz, 71) > 0.55) continue;
      const u = -D / 2 + (k + 0.5) * s, [sx, sz] = P(u, 0.45), [rx, rz] = P(u, 0.86);
      for (let f = 2; f <= fl; f++) {
        const y = y0 + (f - 1) * 3.1 + 0.85;   // (0.2 m under the window's sill)
        box(g, sx, y - 0.14, sz, w, 0.14, 0.9, hd, slab, slab, true);
        box(g, rx, y, rz, w, 0.9, 0.08, hd, rail, rail, true);
        const S = (e, h) => { const [a, b] = P(u + e * w / 2, 0.03); return [a, h, b]; };   // (its shade on the wall below, fading out: the slab hangs on the house, not in the air)
        g.quadO(S(-1, y - 0.14), S(1, y - 0.14), S(0.8, y - 0.8), S(-0.8, y - 0.8), senca, [bx, y, bz], null, [senca, senca, wc, wc]);
      }
    }
  };

  /* The colours of one row of the shoulder, from the asphalt outwards (5 points: the asphalt's edge, +0.8 m, before the barrier, behind it,
     the ground), docs/proge/mombasa.md, »Videz, šesti krog«. In the town and along the paved promenade the strip between the asphalt and the
     kerb, and the mouths the paving leaves out, are the grey dust of a paved street, not beach sand. OSM tags the carriageway as paved or
     asphalt to ~291 m, at ~1190-1239 m and from ~1320 m on; at ~291-1190 m and ~1239-1320 m it has no surface tag and the grey is an estimate.
     Beyond the town the shoulder is grass worn to sand only at the asphalt's edge and in patches: WorldCover has mostly grass only from ~2800 m,
     up to there (built-up and trees) the grass is an estimate. q: d, side (the sea's side of the shore road), x, z, P (the noises), lc (nrLCf),
     gc (the ground's colours), p (the points). The tones are estimates. */
  World.ext.mombasaBankina = function (q) {
    const mix = (a, b, t) => a.map((v, n) => v + (b[n] - v) * t), st = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const { d, x, z, P } = q, w = 0.2 + 0.6 * st(0.4, 0.85, P.n7(x, z)), pes = mix([0.84, 0.77, 0.66], [0.88, 0.73, 0.58], w), k = 0.92 + (P.n3(x, z) - 0.5) * 0.34;
    const mesto = 1 - st(1345, 1365, d), tlak = Math.max(mesto, q.side ? st(2800, 2814, d) * (1 - st(3386, 3400, d)) : 0);
    const siva = [0.53, 0.57, 0.64].map(v => v * (0.92 + 0.16 * P.n3(x, z))), trava = [0.52 * k, 0.68 * k, 0.35 * k], zapl = 0.6 + 0.4 * st(0.3, 0.6, 0.6 * P.n2(x, z) + 0.4 * P.n7(x, z));
    return q.p.map((p, n) => {
      const gc = q.gc[n]; if (n === 4) return gc;
      if (n === 3) return mix(mix(gc, trava, 0.8 * zapl), mix(pes, gc, 0.5), mesto);
      const tr = [0.3, 0.8, 1][n] * zapl * (1 - 0.5 * q.lc(p[0], p[2], 3));   // (settled ground: half as green)
      return mix(mix(pes, trava, tr), siva, tlak);
    });
  };

  /* An open canopy (OSM building=roof): a thin roof on two rows of posts, nothing between them. bx: box(x, y, z, length, height, width, angle, colours).
     The clear height of 2.8 m and the spacing of the posts (~5 m) are estimates. */
  World.ext.mombasaNadstresek = function (bx, x, z, L, W, ang, y0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), n = Math.max(1, Math.round(L / 5));
    bx(x, y0 + 2.8, z, L, 0.18, W, ang, [0.6, 0.6, 0.58], [0.7, 0.69, 0.66]);
    for (let k = 0; k <= n; k++) for (const s of [-1, 1]) { const a = (k / n - 0.5) * (L - 0.6), b = s * (W / 2 - 0.3); bx(x + ca * a - sa * b, y0 - 0.4, z + sa * a + ca * b, 0.14, 3.2, 0.14, ang, [0.5, 0.5, 0.5], null, true); }
  };
})();
