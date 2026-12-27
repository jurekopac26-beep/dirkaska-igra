/* Termas de Río Hondo, Argentina: closer to the real circuit (docs/proge/riohondo.md, »Posodobitev 25. 12.«). Loaded after the shared
   chase-camera files, so that LK.extra here encloses theirs (js/world-chase-bt55.js) and its soft-edged soil (chaseBt.mehka) holds for them.

   1. The pit building rebuilt after the fire of February 2021: three storeys along the straight with a tribune on its roof terrace, the
      control tower at one end (the museum, by OSM's node behind the other end, stays undrawn: no outline). The shared builder draws the
      garages and the glazed first floor; here the second floor, its slab, the terrace's railing and steps, the shutters' ribs, the end
      walls' windows and the tower. Storeys, length and the two ends: press and Wikipedia; every other size and the colours are assumed.
   2. The asphalt: half of the lap (about 2.4 km round the first four corners) resurfaced later than the rest (2012-13): LK.road darkens
      it, a transverse joint at both ends; the older half greyer, with sealed cracks.
   3. The run-offs: paving seams every 4 m, lanes a shade apart, dust of the plain blown in along the barrier, tyre marks of cars that
      ran wide out of the braking zones. Only drawing: Core's flags, grip and barriers stay.
   4. The Chaco nearer the fences: low olive-green shrubs in loose groups from 7 m behind them, none on the
      pits' paving or on the service roads; the bare earth's patches with soft edges.
   5. The dusty edges (27. 12.): the service roads' asphalt under uneven tongues of the plain's dust, a bare strip beside them; along the
      circuit's own asphalt the grass worn thin and dry in broken stretches, wider on the outside of the corners' exits. The lawns' green stays.
   6. The light and the small things (27. 12.): soft shade where the shrubs, the tents and the people meet the ground, the camp's grass
      trodden to dry earth and a footpath along its fence, the strip under the barriers the mower does not reach. Colours, widths: assumed.
   7. The place (27. 12.): outside the circuit a stock fence of the province's kind (quebracho posts, droppers, seven wires) and behind it the
      dry Chaco's two tree-like cacti, the quimil and the cardon, alone or in small groups. Kinds and measures by sources, where they stand assumed.
   8. The materials near by (27. 12.): the vans' roofs and sides (hatch, cooler, rails, solar panel, band, door, lamps), the domes' poles, the rail's
      splices and single newer or duller lengths, the pit walls' joints, rubber and dust on the kerbs. Their colours stay; sizes and places assumed.
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL); Wikipedia (CC BY-SA). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, crAt, nrGround, nrNear, nrSlope, nrLC, rng } = API, LK = API.rbLook && API.rbLook.riohondo;
  if (!LK || !LK.extra) return;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const NEW0 = 4490, NEW1 = 2084;   // the newer surface: from between the last two corners past the start and Turns 1-4 to the end of the long straight (m after the start line)
  const isNew = (T, i) => { let d = i * T.ds - T.startS; d = ((d % T.len) + T.len) % T.len; return d >= NEW0 || d < NEW1; };

  LK.noTower = true;   // (the builder's tower over the middle of the garages: the real one stands at their end)
  LK.road = (i, o, k) => { const T = API.T; if (isNew(T, i)) return k * 0.9; const w = T.w, e = Math.abs(o) / w; return Math.min(1.04, k * 1.1 + 0.03 * e); };

  /* ---- the pit building's upper part and the tower ---- */
  function boksi(o, T) {
    const [q0, q1, sd] = LK.pitBox, F = LK.pitF || 18, g = new API.GB(), g2 = new API.GB(), f = new API.GB(true), FC = [0.86, 0.9, 0.96];
    const WH = [0.9, 0.9, 0.88], SL = [0.78, 0.79, 0.8], DK = [0.2, 0.22, 0.25], CO = [0.7, 0.7, 0.68], RL = [0.62, 0.65, 0.68], GL = [0.3, 0.42, 0.55], SE = [[0.5, 0.68, 0.84], [0.9, 0.91, 0.92]];
    const S = (q) => { const s = T.startS + q; return ((s % T.len) + T.len) % T.len; }, idx = (q) => T.idx(S(q)), f0 = (q) => (sd > 0 ? T.br : T.bl)[idx(q)] + F;
    const at = (q, a, y) => { const c = crAt(S(q)), u = sd * a; return [c.px + c.nx * u, T.elevAt(S(q)).y + y, c.pz + c.nz * u]; };
    const B = (q, a, y, sx, sy, sz, col, top, G) => { const p = at(q, a, y); box(G || g, p[0], p[1], p[2], sx, sy, sz, T.hd[idx(q)], col, top, true); };
    const b = (q, a, y, sx, sy, sz, col, top) => B(q, a, y, sx, sy, sz, col, top, g2);   // the small parts, in a mesh that casts no shadow (its vertices are not drawn twice)
    // a step or a bench of the terrace: only its front (at a, towards the straight) and its top, w long, h high, d deep
    const st2 = (q, a, y, w, h, d, cf, ct) => { const l = q - w / 2, r = q + w / 2, ins = at(q, a + d, y - 1), A = at(l, a, y + h), C = at(r, a, y + h);
      g2.quadO(at(l, a, y), at(r, a, y), C, A, cf, ins); g2.quadO(A, C, at(r, a + d, y + h), at(l, a + d, y + h), ct, ins); };
    const win = (A, Bq, C, D, ins, nu, nv) => f.quadO(A, Bq, C, D, FC, ins, [[0, 0], [nu, 0], [nu, nv], [0, nv]]);
    for (let q = q0, k = 0; q < q1; q += 10, k++) {
      const m = q + 5, a = f0(m), pr = T.def.pitRow, crew = pr && q >= pr[0] && q <= pr[1] && q < pr[0] + 130;
      if (!crew) for (let y = 0.7; y < 3.5; y += 0.8) g2.quadO(at(m - 4.65, a - 0.03, y), at(m + 4.65, a - 0.03, y), at(m + 4.65, a, y + 0.06), at(m - 4.65, a, y + 0.06), [0.5, 0.52, 0.56], at(m, a + 3, y - 1));   // a shutter's ribs
      b(m, a - 0.12, 4.0, 0.9, 0.42, 0.06, DK);                                                                // the plate over the door
      B(m, a + 5.4, 8.25, 10.02, 3.1, 7.4, GL, WH);                                                            // the second floor
      win(at(q, a + 1.68, 8.25), at(q + 10, a + 1.68, 8.25), at(q + 10, a + 1.68, 11.35), at(q, a + 1.68, 11.35), at(m, a + 5, 9.8), 3, 1);
      b(q, a + 1.45, 8.2, 0.3, 3.2, 0.5, WH);                                                                   // a pillar between the bays
      B(m, a + 4.6, 11.35, 10.02, 0.4, 10, WH, SL);                                                             // its slab: the terrace
      // the terrace: a railing (posts, two rails) towards the straight, five concrete steps with the seats rising to the back wall
      st2(m, a - 0.28, 12.75, 10.02, 0.06, 0.06, RL, RL); g2.quadO(at(q, a - 0.25, 12.25), at(q + 10, a - 0.25, 12.25), at(q + 10, a - 0.25, 12.3), at(q, a - 0.25, 12.3), RL, at(m, a + 1, 12.2));
      for (let e = 0; e < 10; e += 5) g2.quadO(at(q + e - 0.04, a - 0.25, 11.75), at(q + e + 0.04, a - 0.25, 11.75), at(q + e + 0.04, a - 0.25, 12.75), at(q + e - 0.04, a - 0.25, 12.75), RL, at(q + e, a + 1, 12.2));
      const pr1 = k % 5 === 4;   // (a way up between the blocks: every fifth bay's last 1.4 m)
      for (let r = 0; r < 5; r++) { const y = 11.75, h = 0.42 * (r + 1), c = a + 2.6 + r * 1.25;
        st2(m, c - 0.63, y, 10.02, h, 1.27, CO, [0.76, 0.76, 0.74]);
        { const e = SE[(k + (r > 2 ? 1 : 0)) % 2]; st2(m - (pr1 ? 0.8 : 0.1), c + 0.06, y + h, pr1 ? 8.0 : 9.4, 0.32, 0.42, e.map((v) => v * 0.8), e); } }
      B(m, a + 9.1, 11.75, 10.02, 3.1, 0.2, WH);                                                                // the back wall
    }
    // the end walls: windows on both floors, a door below
    for (const [q, e] of [[q0, -1], [q1, 1]]) { const a = f0(q - e), Q = q + e * 0.09;
      for (const y of [4.7, 8.5]) win(at(Q, a + 2.2, y), at(Q, a + 8.6, y), at(Q, a + 8.6, y + 2.6), at(Q, a + 2.2, y + 2.6), at(q - e * 3, a + 5, y + 1), 2, 1);
      B(Q, a + 4.5, 0, 0.12, 2.3, 1.2, DK); }
    // the tower beside the start-side end: a slim white shaft with one narrow glazed strip up each side, the control room wider than it,
    // glazed all round, with a balcony and a flat roof
    { const q = q0 - 6.4, a = f0(q) + 5, h = 15.6, hs = 3.1, ins = at(q, a, 14);
      B(q, a, -2.5, hs * 2, h + 2.5, hs * 2, WH);
      const face = (hw, hu, y0, y1, n, nv) => { for (const [nx, nz] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const P = (u, y) => at(q + nx * hw - nz * u, a + nz * hw + nx * u, y); win(P(-hu, y0), P(hu, y0), P(hu, y1), P(-hu, y1), ins, n, nv); } };
      face(hs + 0.04, 0.7, 2.6, h - 0.8, 1, 4);
      B(q, a, h, 9.4, 0.45, 9.4, SL, SL); B(q, a, h + 0.45, 8, 1.0, 8, WH); B(q, a, h + 1.45, 7.8, 2.3, 7.8, GL); face(3.95, 3.95, h + 1.45, h + 3.75, 4, 1);
      B(q, a, h + 3.75, 9.8, 0.5, 9.8, WH, SL); B(q + 2, a + 2, h + 4.25, 0.12, 4.5, 0.12, RL);
      for (const e of [-1, 1]) { b(q, a + e * 4.6, h + 1.4, 9.3, 0.06, 0.06, RL); b(q + e * 4.6, a, h + 1.4, 0.06, 0.06, 9.3, RL); for (const v of [-4.6, 0, 4.6]) b(q + v, a + e * 4.6, h + 0.45, 0.06, 1, 0.06, RL); }
      const c = at(q, a, 0); o.exclPush(c[0], c[2], 7); o.CR.exclAdd && o.CR.exclAdd(c[0], c[2], 6); }
    const add = (gb, mat, name, low) => { const m = new THREE.Mesh(gb.geometry(), mat); m.castShadow = !low; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; o.root.add(m); };
    add(g, o.matV, 'rhBoksi'); add(g2, o.matV, 'rhBoksiMali', true); add(f, new THREE.MeshLambertMaterial({ map: o.tex.facade, vertexColors: true }), 'rhBoksiOkna');
  }

  /* ---- the asphalt: joints, sealed cracks, the run-offs' seams, dust and tyre marks (one soft transparent mesh per 256 m) ---- */
  function asfalt(o, T, grm) {
    const N = T.N || T.px.length, ds = T.ds, w = T.w, R = rng(2512), Z = API.chaseBt.fadeSoil(o.root), bk = T.bank && API.nrBankY ? API.nrBankY : () => 0;
    const P = (x, u, y) => { x = ((x % N) + N) % N; const i = Math.floor(x), j = (i + 1) % N, t = x - i, L = (a) => a[i] + (a[j] - a[i]) * t;   // x: a sample with its fraction
      return [L(T.px) + L(T.nx) * u, L(T.hy) + bk(i, u) * (1 - t) + bk(j, u) * t + y, L(T.pz) + L(T.nz) * u]; };
    const I = (d) => (T.startS + d) / ds, wrap = (i) => ((i % N) + N) % N, st = { sledi: 0, fuge: 0 };
    const line = (x0, u0, x1, u1, hw, y, c, a0, a1) => {   // a thin line from (x0, u0) to (x1, u1), hw its half width across the track
      Z.quad(P(x0, u0 - hw, y), P(x0, u0 + hw, y), P(x1, u1 + hw, y), P(x1, u1 - hw, y), [...c, a0], [...c, a0], [...c, a1], [...c, a1]); };
    const TAR = [0.13, 0.13, 0.14], RUB = [0.1, 0.1, 0.105], DUST = [0.72, 0.63, 0.48];
    // the transverse joints of the newer surface: a bitumen line and, on the older side, a rougher paler edge
    for (const [d, e] of [[NEW0, -1], [NEW1, 1]]) { const x = I(d);
      // (the bitumen of a hand's width, 5 to 13 cm, worn through here and there: never one even black bar across the road)
      const M = 10, J = Array.from({ length: M + 1 }, (_, q) => [API.NR.n1(q * 1.3, d) * 0.16, 0.05 + 0.08 * API.NR.n1(q * 0.9 + 30, d), 0.2 + 0.5 * API.NR.n1(q * 1.1 + 70, d)]);
      for (let q = 0; q < M; q++) { const u = -w + 2 * w * q / M, v = u + 2 * w / M, [a, b, m] = J[q], [a1, b1, m1] = J[q + 1], c0 = [...TAR, m], c1 = [...TAR, m1];
        Z.quad(P(x + a / ds, u, 0.03), P(x + a1 / ds, v, 0.03), P(x + (a1 + b1) / ds, v, 0.03), P(x + (a + b) / ds, u, 0.03), c0, c1, c1, c0); }
      for (let u = -w; u < w - 0.01; u += w / 3) { const v = u + w / 3;
        const c1 = [0.62, 0.61, 0.58, 0.45], c2 = [0.62, 0.61, 0.58, 0]; Z.quad(P(x, u, 0.028), P(x, v, 0.028), P(x + e * 1.6 / ds, v, 0.028), P(x + e * 1.6 / ds, u, 0.028), c1, c1, c2, c2); } }
    // sealed cracks on the older half: long wandering ones along the paving's joints, short ones across
    for (let i = 0; i < N; i += 7) { const r = R(), u0 = (R() - 0.5) * 2, n = 4 + Math.floor(R() * 7), j0 = R();
      if (isNew(T, i) || isNew(T, wrap(i + 14)) || r > 0.62) continue;
      if (r < 0.42) { let u = (Math.round(u0 * 1.4) * w) / 2.1 + (j0 - 0.5) * 0.3; for (let q = 0; q < n; q++) { const v = cl(u + (R() - 0.5) * 0.22, -w + 0.5, w - 0.5); line(i + q, u, i + q + 1, v, 0.035, 0.026, TAR, q ? 0.5 : 0, q === n - 1 ? 0 : 0.5); u = v; } }
      else { let u = -w + 0.4 + j0 * 3, x = i; const m = u + 2.5 + (u0 + 1) * 3; while (u < m && u < w - 0.6) { const v = u + 0.8, y = x + (R() - 0.5) * 0.18, h = 0.03 / ds, c = [...TAR, 0.42]; Z.quad(P(x - h, u, 0.026), P(x + h, u, 0.026), P(y + h, v, 0.026), P(y - h, v, 0.026), c, c, c, c); u = v; x = y; } } st.fuge++; }
    // the run-offs, by runs of Core's flags; their inner edge past the kerb, the outer 0.7 m before the barrier; nothing where the ends slant
    for (const sd of [-1, 1]) {
      const fl = sd > 0 ? T.gravR : T.gravL, bar = sd > 0 ? T.br : T.bl, In = (i) => w + T.curbW + 0.15, Out = (i) => bar[wrap(i)] - 0.75; if (!fl) continue;
      const runs = []; let a0 = 0; while (a0 < N && fl[a0]) a0++;
      for (let q = 0, a = -1; q <= N; q++) { const i = wrap(a0 + q), on = q < N && fl[i] > 0; if (on && a < 0) a = a0 + q; if (!on && a >= 0) { if (a0 + q - a > 20) runs.push([a + 8, a0 + q - 9]); a = -1; } }
      for (const [a, b] of runs) {
        const nK = Math.ceil((b - a) / 8), tone = Array.from({ length: 12 }, () => R()), dw = Array.from({ length: nK + 2 }, () => 1.2 + R() * R() * 5), sm = dw.map((v, q) => 0.1 + 0.2 * API.NR.n1(a * 1.7 + q * 9, sd * 60));
        for (let k = 0; k < nK; k++) { const x0 = a + k * 8, x1 = Math.min(b, x0 + 8), o0 = Out(x0), o1 = Out(x1), en = (x) => ss(0, 6, Math.min(x - a, b - x)), e0 = en(x0), e1 = en(x1);
          for (let l = 0; l < 11; l++) { const u = In(0) + 2.6 + l * 4, v = u + 4; if (Math.min(o0, o1) < u + 0.6) break;
            line(x0, sd * u, x1, sd * u, 0.03, 0.05, TAR, sm[k] * e0, sm[k + 1] * e1);   // (a joint fainter and stronger along its way)
            const t = tone[l], c = t < 0.5 ? [0.3, 0.3, 0.31] : [0.78, 0.76, 0.72], al = 0.02 + 0.11 * Math.abs(t - 0.5), m0 = Math.min(v, o0), m1 = Math.min(v, o1);
            if (al > 0.045) Z.quad(P(x0, sd * u, 0.044), P(x0, sd * m0, 0.044), P(x1, sd * m1, 0.044), P(x1, sd * u, 0.044), [...c, al * e0], [...c, al * e0], [...c, al * e1], [...c, al * e1]); }
          const w0 = Math.min(dw[k], o0 - In(0)), w1 = Math.min(dw[k + 1], o1 - In(0));   // the dust along the barrier, wider in tongues
          if (w0 > 0.5 && w1 > 0.5) Z.quad(P(x0, sd * o0, 0.056), P(x0, sd * (o0 - w0), 0.056), P(x1, sd * (o1 - w1), 0.056), P(x1, sd * o1, 0.056), [...DUST, 0.62 * e0], [...DUST, 0], [...DUST, 0], [...DUST, 0.62 * e1]);
          if (k % 5 === 3 && e0 > 0.9) { const c = [...TAR, 0.2], h = 0.03 / ds; Z.quad(P(x0 - h, sd * In(0), 0.05), P(x0 - h, sd * o0, 0.05), P(x0 + h, sd * o0, 0.05), P(x0 + h, sd * In(0), 0.05), c, c, c, c); } }
      }
      // tyre marks: out of each corner's braking zone and its exit, a pair of lines leaving the road at a shallow angle and fading
      for (const c of T.corners || []) { if (!(c.sev >= 2)) continue; const len = wrap(c.i1 - c.i0);
        for (let m = 0; m < 5; m++) { const r = R(), x0 = c.i0 - 12 + r * (len + 20), L = 14 + R() * 26, reach = 4 + R() * 15, u0 = w - 1.5 - R() * 2.5, al = 0.16 + R() * 0.24, two = R() < 0.75, i1 = wrap(Math.round(x0 + L));
          if (!fl[wrap(Math.round(x0))] || !fl[i1]) continue; const lim = Math.min(Out(i1), Out(Math.round(x0 + L / 2))) - 2.2, n = 5;
          for (const g of two ? [0, 1.55] : [0]) for (let k = 0; k < n; k++) { const f = (t) => Math.min(lim, u0 + reach * Math.pow(t, 1.35)) + g, A = (t) => al * ss(0, 0.12, t) * (1 - ss(0.55, 1, t));
            const t0 = k / n, t1 = (k + 1) / n; line(x0 + L * t0, sd * f(t0), x0 + L * t1, sd * f(t1), 0.1, 0.06, RUB, A(t0), A(t1)); }
          st.sledi++; } }
    }
    st.bankine = bankine(Z, T); st.podOgrajo = podOgrajo(Z, T); st.robniki = robniki(Z, T, P); st.zelena = zelena(o, Z); st.sence = sence(Z, o, T); for (const [x, z, r, h] of grm) senca(Z, x, z, r, h, 0.8, 6); Z.done(); return st;
  }

  /* ---- the service roads' edges: the plain's dust and dry earth over the asphalt in uneven tongues, a bare strip beside it, dust between the wheels ---- */
  function ceste(o) {
    const Z = API.chaseBt.fadeSoil(o.root), R = rng(2712), HW = 2.5, D = [0.66, 0.55, 0.4], E = [0.6, 0.48, 0.34]; let n = 0;
    for (const pts of o.rhWays || []) {
      const row = []; let q = 0;
      for (; q < pts.length; q += 3) {
        const [x, z] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / dl, nz = (b[0] - a[0]) / dl;
        const nn = nrNear(x, z), P = (u, y) => { const X = x + nx * u, Z1 = z + nz * u; return [X, nrGround(X, Z1) + y, Z1]; };
        row.push({ on: nn.i >= 0 && nn.dd < 80, P, i: [0.25 + R() * R() * 1.3, 0.25 + R() * R() * 1.3], o: [0.8 + R() * 1.5, 0.8 + R() * 1.5], al: [0.5 + R() * 0.4, 0.5 + R() * 0.4], m: 0.12 + R() * 0.2 });
      }
      for (let k = 0; k + 1 < row.length; k++) { const A = row[k], B = row[k + 1]; if (!A.on || !B.on) continue; n++;
        for (const s of [0, 1]) { const g = s ? 1 : -1, y = 0.13;
          Z.quad(A.P(g * (HW - A.i[s]), y), A.P(g * HW, y), B.P(g * HW, y), B.P(g * (HW - B.i[s]), y), [...D, 0], [...D, A.al[s]], [...D, B.al[s]], [...D, 0]);
          Z.quad(A.P(g * HW, y), A.P(g * (HW + A.o[s]), 0.06), B.P(g * (HW + B.o[s]), 0.06), B.P(g * HW, y), [...D, A.al[s]], [...E, 0], [...E, 0], [...D, B.al[s]]);
          Z.quad(A.P(0, y), A.P(g * 0.7, y), B.P(g * 0.7, y), B.P(0, y), [...D, A.m], [...D, 0], [...D, 0], [...D, B.m]); } }
    }
    Z.done(); const M = n && o.root.children[o.root.children.length - 1].children[0];   // (drawn over the roads, which are themselves drawn over the ground: world-riohondo.js, rhWays)
    if (M) { M.material.polygonOffsetFactor = -3; M.material.polygonOffsetUnits = -6; }
    return n;
  }

  /* ---- the grass beside the circuit's asphalt: worn thin and dry in broken stretches, wider where cars run out of a corner; none by a kerb or a run-off ---- */
  function bankine(Z, T) {   // (Z: the asphalt's own soft mesh, no draw calls of its own)
    const N = T.px.length, w = T.w, C = [0.6, 0.52, 0.33], E = [0.55, 0.52, 0.3], ST = 4; let n = 0;
    const D = T.def, ps = Math.sign(D.pit[0]), out = [new Float32Array(N), new Float32Array(N)];   // out: how much a corner's exit wears its outer side
    for (const c of T.corners || []) { const len = (((c.i1 - c.i0) % N) + N) % N, mid = (c.i0 + (len >> 1)) % N, sd = T.k[mid] > 0 ? 0 : 1;
      for (let q = 0; q < 70; q++) { const i = (c.i0 + len - 10 + q + N) % N; out[sd][i] = Math.max(out[sd][i], Math.sin(Math.PI * q / 70)); } }
    const P = (i, u, y) => { const X = T.px[i] + T.nx[i] * u, Z1 = T.pz[i] + T.nz[i] * u; return [X, Math.max(T.hy[i], nrGround(X, Z1)) + y, Z1]; };
    for (const sd of [-1, 1]) {
      const fl = sd > 0 ? T.gravR : T.gravL, bar = sd > 0 ? T.br : T.bl, S = sd > 0 ? 1 : 0;
      const at = (i) => { let d = i * T.ds - T.startS; if (d > T.len / 2) d -= T.len; const pit = sd === ps && d > D.pit[1] - 90 && d < D.pit[2] + 90;
        if (pit || (fl && fl[i]) || (T.curb[i] && (sd * T.k[i] > 0 || Math.abs(T.k[i]) > 1 / 75))) return null; const a = ss(0.42, 0.66, API.NR.n1(i * 0.31 + 11, sd * 40)), b = API.NR.n1(i * 0.9 + 5, sd * 90);
        return { a: Math.min(0.75, 0.62 * a + 0.4 * out[S][i]), v: Math.min(bar[i] - w - 0.6, 0.35 + 0.9 * b + 1.3 * out[S][i] * (0.5 + b)) }; };
      for (let i = 0; i + ST < N; i += ST) { const A = at(i), B = at(i + ST); if (!A || !B || A.v < 0.2 || B.v < 0.2 || A.a + B.a < 0.06) continue; n++;
        Z.quad(P(i, sd * (w + 0.02), 0.05), P(i, sd * (w + 0.02 + A.v), 0.05), P(i + ST, sd * (w + 0.02 + B.v), 0.05), P(i + ST, sd * (w + 0.02), 0.05), [...C, A.a], [...E, 0], [...E, 0], [...C, B.a]); }
    }
    return n;
  }

  /* ---- under the barriers: longer straw-coloured grass where no mower reaches, thinner and thicker along its way ---- */
  function podOgrajo(Z, T) {
    const N = T.px.length, ST = 8, C = [0.5, 0.47, 0.25], P = (i, u) => { const X = T.px[i] + T.nx[i] * u, Z1 = T.pz[i] + T.nz[i] * u; return [X, nrGround(X, Z1) + 0.07, Z1]; }; let n = 0;
    const D = T.def, ps = Math.sign(D.pit[0]);
    for (const sd of [-1, 1]) { const fl = sd > 0 ? T.gravR : T.gravL, bar = sd > 0 ? T.br : T.bl;
      const at = (i) => { let d = i * T.ds - T.startS; if (d > T.len / 2) d -= T.len; if (sd === ps && d > D.pit[1] - 90 && d < D.pit[2] + 90) return null;
        const b = API.NR.n1(i * 0.7 + 31, sd * 25); return { a: 0.75 * ss(0.3, 0.6, b), o: 0.35 + 0.9 * API.NR.n1(i * 1.3 + 3, sd * 70), i: fl && fl[i] ? 0 : 0.3 + 0.5 * b }; };
      for (let i = 0; i + ST < N; i += ST) { const A = at(i), B = at(i + ST); if (!A || !B || A.a + B.a < 0.05) continue; n++; const a = bar[i], b = bar[i + ST];
        Z.quad(P(i, sd * a), P(i, sd * (a + A.o)), P(i + ST, sd * (b + B.o)), P(i + ST, sd * b), [...C, A.a], [...C, 0], [...C, 0], [...C, B.a]);
        if (A.i && B.i) Z.quad(P(i, sd * a), P(i, sd * (a - A.i)), P(i + ST, sd * (b - B.i)), P(i + ST, sd * b), [...C, A.a], [...C, 0], [...C, 0], [...C, B.a]); } }
    return n;
  }

  /* ---- soft shade where things meet the ground, the camp's trodden grass ---- */
  const SX = 0.73, SZ = 0.63, SH = [0.1, 0.1, 0.06];   // (away from this track's sun, def.look.sunOff: metres of shadow for one of height)
  function senca(Z, x, z, r, h, al, k, c) {   // a soft disc of radius r, drawn out by a thing's height h away from the sun; k corners (even), densest in the middle
    const y = 0.075, p = (u, v) => [x + u, nrGround(x + u, z + v) + y, z + v], m = p(SX * h * 0.4, SZ * h * 0.4), O = [], C = c || SH, E = [...C, 0];
    for (let q = 0; q < k; q++) { const a = q / k * Math.PI * 2, u = Math.cos(a), v = Math.sin(a), f = Math.max(0, u * SX + v * SZ) * h * 0.9; O.push(p(u * r + SX * f, v * r + SZ * f)); }
    for (let q = 0; q < k; q += 2) Z.quad(m, O[q], O[q + 1], O[(q + 2) % k], [...C, al], E, E, E);
  }
  function sence(Z, o, T) {
    const st = { tabor: 0, ljudje: 0 }, R = rng(2713), EA = [0.62, 0.53, 0.37], PA = [0.64, 0.56, 0.39];
    for (const L of o.rhTabor || []) { const n = L.kosi.length;
      L.kosi.forEach(([x, z], q) => {   // (campLot's order: a camp's six tents, a flag, a grill; four motorhomes, tables; the fans' truck, gazebo, tables, a parasol, two portaloos, a flag)
        const big = L.kind === 'kamp' ? q < 6 : L.kind === 'avtodomi' ? q < 4 : q < 2, van = big && L.kind !== 'kamp', w = 2.6 + R() * 1.6;
        if (big) senca(Z, x, z, van ? w + 1.6 : w, 0, van ? 0.55 : 0.6, 6, EA);   // the grass trodden to dry earth round it
        if (!van && !(q === n - 1 && L.kind === 'navijaci')) { senca(Z, x, z, big ? 2.1 : 0.9, big ? 0.9 : 0.5, big ? 0.85 : 0.45, big ? 6 : 4); st.tabor++; } }); }
    for (const [x, z] of o.rhLjudje || []) { senca(Z, x, z, 0.42, 1.3, 0.6, 6); st.ljudje++; }
    // the footpath along the camp's fence (its cells within 20 m of the barrier), a little wandering
    const P = (i, u) => { const X = T.px[i] + T.nx[i] * u, Z1 = T.pz[i] + T.nz[i] * u; return [X, nrGround(X, Z1) + 0.06, Z1]; }, N = T.px.length, on = new Float32Array(N);
    for (const L of o.rhTabor || []) { const nn = nrNear(L.x, L.z); if (nn.i < 0 || nn.dd > 26) continue; const h = Math.ceil(30 / T.ds); for (let q = -h; q <= h; q++) { const j = (nn.i + q + N) % N; on[j] = Math.max(on[j], 1 - ss(9, 30, Math.abs(q) * T.ds)); } }   // (lost in the grass over some 20 m)
    for (let i = 0; i + 3 < N; i += 3) { const a = on[i], b = on[i + 3]; if (!a && !b) continue;
      const u = (j) => T.br[j] + 6.1 + 0.9 * (API.NR.n1(j * 0.8, 7) - 0.5), w = (j) => 0.55 + 0.5 * API.NR.n1(j * 1.1, 17), j = i + 3, A = [...PA, 0.8 * a], B = [...PA, 0.8 * b], E = [...PA, 0];
      for (const g of [-1, 1]) Z.quad(P(i, u(i)), P(i, u(i) + g * w(i)), P(j, u(j) + g * w(j)), P(j, u(j)), A, E, E, B); }
    return st;
  }

  /* ---- one mesh for all that stands behind the fences (shrubs, stock fence, cacti): cells of 64 m (the thin things: 32), of which only those near the camera are drawn.
     The camera sees some 25 m past the barriers, the shared 256 m chunks would draw a quarter of the circuit; one draw call (and one for its shadow) instead of one a chunk ---- */
  const OKNO = { cell: 64, far: 140, back: 20, sun: 80, thin: 80 };   // (metres: a cell's side, from the camera to the nearest a cell not drawn may be, ahead and behind; the farthest that still throws a shadow; the same for wires, splices and the camp's small parts, thinner than a pixel past it)
  function okolica(o, shade) {   // (shade: throws a shadow; the fence's wires and droppers, some 2 to 4 cm, do not)
    const side = shade ? OKNO.cell : OKNO.cell / 2, ch = new API.Chunks(side), none = new API.Chunks(side), hide = o.naTribuni;
    return { get: (x, z) => (hide && hide(x, z) ? none : ch).get(x, z), done() {
      const G = [...ch.map.values()].filter((g) => !g.empty).map((g) => g.geometry()); if (!G.length) return;
      const geo = new THREE.BufferGeometry(), cells = []; let n = 0;
      for (const g of G) { g.computeBoundingSphere(); const c = g.attributes.position.count, b = g.boundingSphere; cells.push({ a: n, n: c, x: b.center.x, z: b.center.z, r: b.radius }); n += c; }
      for (const k of Object.keys(G[0].attributes)) { const A = G[0].attributes[k], v = new A.array.constructor(n * A.itemSize); let q = 0; for (const g of G) { v.set(g.attributes[k].array, q); q += g.attributes[k].array.length; } geo.setAttribute(k, new THREE.BufferAttribute(v, A.itemSize, A.normalized)); }
      geo.computeBoundingSphere(); for (const g of G) g.dispose();
      const all = new Uint32Array(n), grp = new THREE.Group(); for (let q = 0; q < n; q++) all[q] = q;
      const add = (cast, a, b) => {   // the cells from a to b metres off, by the camera's place and the way it looks; the index is written anew only when their set changes (whole until the first picture; the shadow follows a picture later)
        const part = new THREE.BufferGeometry(), ix = new THREE.BufferAttribute(all.slice(), 1); for (const k of Object.keys(geo.attributes)) part.setAttribute(k, geo.attributes[k]);
        part.setIndex(ix); part.boundingSphere = geo.boundingSphere.clone(); const m = new THREE.Mesh(part, o.matV); let was = '';
        m.onBeforeRender = (R, S, cam) => {
          const e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, on = cells.filter((c) => { const x = c.x - e[12], z = c.z - e[14], d = Math.hypot(x, z) - c.r; return d >= a && d < b && (x * e[8] + z * e[10]) / l < OKNO.back + c.r; }), key = on.map((c) => c.a).join(); if (key === was) return; was = key;
          let q = 0; for (const c of on) { ix.array.set(all.subarray(c.a, c.a + c.n), q); q += c.n; } ix.updateRange.count = q; ix.needsUpdate = true; part.setDrawRange(0, q); };
        m.name = 'rob'; m.userData.rob = m.userData.lj = true; m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); };
      if (shade) { add(true, -1e9, OKNO.sun); add(false, OKNO.sun, OKNO.far); } else add(false, -1e9, OKNO.thin); o.root.add(grp); } };
  }

  /* ---- where something may stand: free of the world's other things, off the pits' paving and the service roads ---- */
  function prosto(o, T) {
    const free = (x, z, r) => { const q = nrNear(x, z); return q.dd >= 6 && !o.excluded(x, z) && !o.excluded(x + r, z) && !o.excluded(x - r, z) && !o.excluded(x, z + r) && !o.excluded(x, z - r) && nrSlope(x, z) < 0.3; };
    // flat asphalt the shared cells do not know: the pits' side (the lane, the apron, the paddock 62 m deep) and the service roads (OSM)
    const D = T.def, ps = Math.sign(D.pit[0]), pq0 = Math.min(D.pit[1], LK.pitBox[0]) - 60, pq1 = Math.max(D.pit[2], LK.pitBox[1]) + 70, way = [], sv = (D.sk && D.sk.svc) || [];
    for (let k = 0; k < sv.length; k += 1 + sv[k] * 2) for (let q = 0; q + 1 < sv[k]; q++) way.push(sv.slice(k + 1 + q * 2, k + 5 + q * 2));
    const pits = (i, sd) => { let d = i * T.ds - T.startS; if (d > T.len / 2) d -= T.len; return sd === ps && d > pq0 && d < pq1; };
    const onWay = (x, z) => way.some(([xa, za, xb, zb]) => { const ex = xb - xa, ez = zb - za, t = cl(((x - xa) * ex + (z - za) * ez) / (ex * ex + ez * ez || 1), 0, 1); return Math.hypot(x - xa - ex * t, z - za - ez * t) < 4.5; });
    return { free, pits, onWay };
  }

  /* ---- the Chaco's low thorny shrubs behind the fences: ragged grey-green clumps, no stems (too small from the camera) ---- */
  function grmi(o, T, kje, soft) {   // (kje: where they stand, for their shade)
    let low = 0;   // (a clump's faces turned to the ground, never seen from above, are left out)
    const R = rng(2513), N = T.px.length; let n = 0;
    const LF = [[0.47, 0.56, 0.33], [0.55, 0.61, 0.38], [0.43, 0.53, 0.34], [0.58, 0.6, 0.39]];
    const { free, pits, onWay } = prosto(o, T);
    const smooth = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    for (let i = 0; i < N; i += 8) for (const sd of [-1, 1]) {
      const r0 = R(), r1 = R(), r2 = R(), a = (sd > 0 ? T.br : T.bl)[i] + 7 + Math.pow(r1, 1.2) * 26, x = T.px[i] + T.nx[i] * sd * a, z = T.pz[i] + T.nz[i] * sd * a, d = API.NR.n1(x * 1.1 + 70, z * 1.1 + 20);
      if (r0 > 0.12 + 0.62 * ss(0.4, 0.65, d)) continue; const lc = nrLC(x, z); if (!(lc === 0 || lc === 1) || pits(i, sd)) continue;
      for (let q = 0, c = 1 + Math.floor(r2 * 3); q < c; q++) {
        const gx = x + (R() - 0.5) * 7, gz = z + (R() - 0.5) * 7, h = 0.55 + R() * R() * 1.5, wd = h * (0.75 + R() * 0.5), co = LF[Math.floor(R() * 4)], k = 0.9 + R() * 0.2, a0 = R() * 6.28; if (!free(gx, gz, 2) || onWay(gx, gz) || (h < 0.7 && a > (sd > 0 ? T.br : T.bl)[i] + 18)) continue;   // (the smallest far ones: no more than specks)
        const sg = soft.get(gx, gz), y = nrGround(gx, gz), g = { triON: (...t) => { if ((t[0][1] + t[1][1] + t[2][1]) / 3 > t[6][1] - low) sg.triON(...t); } }, col = co.map((v) => v * k);
        const near = h > 0.9 && a < (sd > 0 ? T.br : T.bl)[i] + 22, r = wd * 0.62;   // a dark loose core and thin sprays of twigs out of it (LK.sprays, js/world-riohondo.js); the far ones the sprays alone
        if (near) { low = h * 0.12; API.puff(g, gx, y + h * 0.3, gz, r * 0.86, h * 0.44 / (r * 0.86), col.map((v, e) => v * [0.62, 0.74, 0.68][e]), R, 0.5, 0.42, 1, false); }
        LK.sprays(sg, gx, y, gz, r * 1.25, h, col, R, near ? 13 : 9, near ? 0.72 : 0.5);
        kje.push([gx, gz, wd * 0.85 + 0.15, h]); n++; }
    }
    API.ROCK_SMOOTH = smooth; return n;
  }

  /* ---- the stock fence outside the circuit: posts every 10 m, droppers every 2 m, seven wires; in stretches of 80 m and more ---- */
  const OG = { a: 14, post: 10, min: 8, h: 1.2 };   // (metres behind the barrier, between the posts, posts in the shortest stretch, height)
  function ograjaLinija(T, ok) {   // the posts [x, z, i] of every stretch, along the barrier's outer side, its steps smoothed out
    const N = T.px.length, st = Math.max(1, Math.round(OG.post / T.ds)), W = Math.round(70 / T.ds); let turn = 0; for (let i = 0; i < N; i++) turn += T.k[i];
    const sd = turn > 0 ? -1 : 1, bar = sd > 0 ? T.br : T.bl, mx = (i) => { let m = 0; for (let q = -W; q <= W; q += 5) m = Math.max(m, bar[(i + q + N) % N]); return m; }, M = [], out = []; let run = [];
    for (let i = 0; i < N; i += 5) M.push(mx(i));
    const off = (i) => { let v = 0, n = 0; const c = Math.floor(i / 5), h = Math.round(W / 5); for (let q = -h; q <= h; q++, n++) v += M[(c + q + M.length) % M.length]; return v / n + OG.a; };
    const end = () => { if (run.length >= OG.min) out.push(run); run = []; };
    for (let i = 0; i + st < N; i += st) { const u = off(i) * sd, x = T.px[i] + T.nx[i] * u, z = T.pz[i] + T.nz[i] * u, l = run[run.length - 1];
      if (!ok(x, z, i, sd) || (l && Math.hypot(l[0] - x, l[1] - z) > OG.post * 1.7)) end(); else if (l && Math.hypot(l[0] - x, l[1] - z) < OG.post * 0.6) continue;
      if (ok(x, z, i, sd)) run.push([x, z, i]); }
    end(); return { sd, out };
  }
  function ograja(T, soft, zice, pr) {
    const PO = [0.36, 0.27, 0.21], VA = [0.45, 0.37, 0.3], WI = [0.5, 0.5, 0.47], R = rng(2719), L = ograjaLinija(T, (x, z, i, sd) => pr.free(x, z, 3) && !pr.pits(i, sd) && !pr.onWay(x, z) && nrNear(x, z).dd > 10); let n = 0;
    for (const run of L.out) for (let q = 0; q < run.length; q++) { const [x, z, i] = run[q], g = soft.get(x, z), Z = zice.get(x, z), y = nrGround(x, z), v = 0.88 + R() * 0.24, ins = [x + T.nx[i] * L.sd * 6, y, z + T.nz[i] * L.sd * 6];
      box(g, x, y - 0.2, z, 0.17, OG.h + 0.32 + R() * 0.12, 0.17, T.hd[i] + R() * 0.3, PO.map((c) => c * v), null, true); n++;
      if (q + 1 === run.length) continue; const [x2, z2] = run[q + 1], y2 = nrGround(x2, z2), P = (t, h) => [x + (x2 - x) * t, y + (y2 - y) * t + h, z + (z2 - z) * t], l = Math.hypot(x2 - x, z2 - z), d = 0.022 / l;
      for (let w = 1; w <= 7; w++) { const h = OG.h * w / 7; Z.quadO(P(0, h), P(1, h), P(1, h + 0.018), P(0, h + 0.018), WI, ins); }
      for (let t = 1, m = Math.round(l / 2); t < m; t++) Z.quadO(P(t / m - d, 0.08), P(t / m + d, 0.08), P(t / m + d, OG.h + 0.05), P(t / m - d, OG.h + 0.05), VA, ins); }
    return { n, L };
  }

  /* ---- the cacti behind it: the quimil (Opuntia quimilo: a short trunk, chains of thick flat pads), the cardon (Stetsonia coryne: a short thick trunk, many upright arms) ---- */
  function limb(g, a, b, r0, r1, n, col, c2) {   // a tapered prism from a to b, its foot in col, its head in c2
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, D = d.map((v) => v / l), h = Math.hypot(D[0], D[2]), u = h < 1e-3 ? [1, 0, 0] : [D[2] / h, 0, -D[0] / h];
    const v = [D[1] * u[2] - D[2] * u[1], D[2] * u[0] - D[0] * u[2], D[0] * u[1] - D[1] * u[0]], C = c2 || col;
    const N = (q) => { const t = q / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s]; }, at = (p, k, r) => [p[0] + k[0] * r, p[1] + k[1] * r, p[2] + k[2] * r];
    for (let q = 0; q < n; q++) { const A = N(q), B = N(q + 1); g.triON(at(a, A, r0), at(b, A, r1), at(b, B, r1), A, A, B, a, col, C, C); g.triON(at(a, A, r0), at(b, B, r1), at(a, B, r0), A, B, B, a, col, C, col); }
  }
  function kardon(g, x, y, z, h, R) {
    const k = 0.92 + R() * 0.16, GR = [0.37 * k, 0.47 * k, 0.36 * k], TOP = [0.47 * k, 0.57 * k, 0.42 * k], BA = [0.4, 0.36, 0.28], f = h * (0.2 + R() * 0.06), r = 0.03 * h, m = 7 + Math.floor(R() * 4);
    limb(g, [x, y - 0.1, z], [x, y + f, z], r * 1.15, r, 4, BA, GR); limb(g, [x, y + f, z], [x + (R() - 0.5) * 0.3, y + h, z + (R() - 0.5) * 0.3], r * 0.8, r * 0.5, 3, GR, TOP);
    for (let q = 0; q < m; q++) { const a = (q + R() * 0.6) / m * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), o1 = h * (0.09 + R() * 0.08), y0 = y + f * (0.75 + R() * 0.9), y1 = y0 + o1 * (0.7 + R() * 0.6), y2 = y + h * (0.62 + R() * 0.33), M = [x + c * o1, y1, z + s * o1];
      limb(g, [x, y0, z], M, r * 0.6, r * 0.62, 3, GR); limb(g, M, [x + c * o1 * (1.25 + R() * 0.4), y2, z + s * o1 * (1.25 + R() * 0.4)], r * 0.62, r * 0.42, 3, GR, TOP); }
  }
  function kvimil(g, x, y, z, h, R) {
    const k = 0.92 + R() * 0.16, PD = [[0.5, 0.57, 0.42], [0.46, 0.54, 0.4], [0.54, 0.59, 0.43]].map((c) => c.map((v) => v * k)), BA = [0.42, 0.37, 0.29], m = 6, f = h * 0.34;
    const pad = (B, phi, t, L, c) => {   // a flat oval pad on its base point B, turned by phi, leaning t from the vertical; its rim point at angle a from the tip is handed back
      const n = [Math.cos(phi), 0, Math.sin(phi)], e = [-n[2], 0, n[0]], ct = Math.cos(t), st = Math.sin(t), d = [e[0] * st, ct, e[2] * st], w = [e[0] * ct, -st, e[2] * ct], W = L * 0.36, H = L * 0.52, C = B.map((v, q) => v + d[q] * L * 0.48), T = L * 0.03;
      const P = (a) => C.map((v, q) => v + d[q] * Math.cos(a) * H + w[q] * Math.sin(a) * W);
      for (const s of [1, -1]) { const nn = n.map((v) => v * s), Nr = (a) => { const o = d.map((v, q) => (v * Math.cos(a) + w[q] * Math.sin(a)) * 0.7 + nn[q] * 0.7), l = Math.hypot(...o); return o.map((v) => v / l); };
        const V = Array.from({ length: m }, (_, q) => { const a = q / m * Math.PI * 2, t = 0.9 + 0.14 * Math.cos(a); return [P(a).map((v, k) => v + nn[k] * T), Nr(a), c.map((v) => v * t)]; }), I = C.map((v, k) => v - nn[k] * L);
        for (let q = 1; q + 1 < m; q++) g.triON(V[0][0], V[q][0], V[q + 1][0], V[0][1], V[q][1], V[q + 1][1], I, V[0][2], V[q][2], V[q + 1][2]); }
      return P; };
    limb(g, [x, y - 0.1, z], [x + (R() - 0.5) * 0.2, y + f, z + (R() - 0.5) * 0.2], h * 0.055, h * 0.04, 5, BA);
    const L = h * 0.27, n0 = 4 + Math.floor(R() * 2);
    for (let q = 0; q < n0; q++) { const phi = q / n0 * Math.PI * 2 + R() * 0.7, t = 0.35 + R() * 0.4, P = pad([x, y + f * (0.8 + R() * 0.2), z], phi, t, L, PD[2]);
      for (let e = 0; e < 2; e++) { const a = (e - 0.5) * 1.3 + (R() - 0.5) * 0.4, p2 = phi + (R() - 0.5) * 1.6, P2 = pad(P(a), p2, cl(t * 0.5 + a * 0.6, -0.8, 0.8), L * 0.92, PD[e]); if (R() < 0.35) pad(P2((R() - 0.5) * 0.8), p2 + (R() - 0.5) * 1.4, (R() - 0.5) * 0.7, L * 0.8, PD[2]); } }
  }
  function kraj(o, T, kje, soft, zice) {
    const pr = prosto(o, T), { n, L } = ograja(T, soft, zice, pr), R = rng(2729), N = T.px.length, st = { kolov: n, kvimil: 0, kardon: 0 }, line = L.out.flat(), was = [], kje0 = [];
    for (let q = 2; q < line.length; q += 3) kje0.push([...line[q], L.sd]);
    for (let i = 0, sd = -L.sd, b = sd > 0 ? T.br : T.bl; i < N; i += Math.round(45 / T.ds)) kje0.push([T.px[i] + T.nx[i] * sd * (b[i] + 13), T.pz[i] + T.nz[i] * sd * (b[i] + 13), i, sd]);
    for (const [x, z, i, sd] of kje0) {   // from 2 m behind the fence, fewer inside the circuit: a group about every 30 m where the ground's noise is up
      const r0 = R(), r1 = R(), r2 = R(); if (r0 > (sd === L.sd ? 1 : 0.6) * ss(0.35, 0.62, API.NR.n1(x * 0.7 + 9, z * 0.7))) continue;
      for (let c = 0, m = r1 < 0.45 ? 1 : r1 < 0.8 ? 2 : 3; c < m; c++) { const u = sd * (2 + r2 * 9 + R() * 5), v = (R() - 0.5) * 18, j = (i + 3) % N, tx = T.px[j] - T.px[i], tz = T.pz[j] - T.pz[i], tl = Math.hypot(tx, tz) || 1, gx = x + T.nx[i] * u + tx / tl * v, gz = z + T.nz[i] * u + tz / tl * v, kd = R() < 0.45, h = kd ? 4.2 + R() * 2.6 : 2.3 + R() * 1.7, lc = nrLC(gx, gz);
        if (lc === 3 || !pr.free(gx, gz, 3) || pr.onWay(gx, gz) || pr.pits(i, sd) || was.some(([a, b]) => Math.hypot(a - gx, b - gz) < 4) || line.some(([a, b]) => Math.hypot(a - gx, b - gz) < 2.2)) continue;
        (kd ? kardon : kvimil)(soft.get(gx, gz), gx, nrGround(gx, gz), gz, h, R); was.push([gx, gz]); kje.push([gx, gz, h * (kd ? 0.17 : 0.3), h]); st[kd ? 'kardon' : 'kvimil']++; } }
    return st;
  }

  /* ---- the materials near by: what makes the shared plain boxes of the camp (campLot, js/world.js) and the barriers read as things (in the mesh near the camera, no shadow of their own) ---- */
  // campLot's own chance numbers (js/world.js, crH), so that every part lands on the thing it belongs to
  const crH = (a, b, c) => { let h = Math.imul(Math.round(a * 16) | 0, 0x27d4eb2d) ^ Math.imul(Math.round(b * 16) | 0, 0x165667b1) ^ Math.imul(((Math.round(c * 16) | 0) + 0x3c6ef372) | 0, 0x9e3779b1);
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const SOTOR = [[0.94, 0.48, 0.12], [0.18, 0.6, 0.28], [0.18, 0.39, 0.79], [0.85, 0.15, 0.16], [0.94, 0.76, 0.18], [0.54, 0.23, 0.55], [0.13, 0.52, 0.56], [0.9, 0.9, 0.86]];
  if (LK.sonce) for (const c of SOTOR) c.splice(0, 3, ...LK.sonce(c));   // (the cloths faded as js/world-riohondo-dan.js fades them)
  const okvir = (x, y, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return (a, h, b) => [x + a * c - b * s, y + h, z + a * s + b * c]; };
  function vozilo(g, x, z, rot, kind, R) {   // kind 0: a motorhome, 1: a caravan, 2: a food truck (campVan's own sizes)
    const P = okvir(x, nrGround(x, z) - 0.03, z, rot), L = [3.3, 2.6, 2.8][kind], W = kind === 1 ? 1.1 : 1.15, H = [3, 2.5, 2.8][kind], a0 = -L, a1 = [L - 1.25, L, L - 1.4][kind], m = (a0 + a1) / 2, ins = P(m, H / 2, 0);
    const RA = [0.6, 0.61, 0.62], FR = [0.72, 0.72, 0.7], GL = [0.27, 0.3, 0.33], SO = [0.12, 0.16, 0.27], DU = [0.8, 0.75, 0.65], ST = [[0.36, 0.42, 0.5], [0.55, 0.36, 0.26], [0.42, 0.5, 0.42], [0.5, 0.5, 0.5]][Math.floor(R() * 4)];
    const top = (a, b, sa, sb, h, col) => g.quadO(P(a - sa, H + h, b - sb), P(a + sa, H + h, b - sb), P(a + sa, H + h, b + sb), P(a - sa, H + h, b + sb), col, ins);
    const side = (e, a, b, h0, h1, d, col) => g.quadO(P(a, h0, e * (W + d)), P(b, h0, e * (W + d)), P(b, h1, e * (W + d)), P(a, h1, e * (W + d)), col, ins);
    const back = (b0, b1, h0, h1, d, col) => g.quadO(P(a0 - d, h0, b0), P(a0 - d, h0, b1), P(a0 - d, h1, b1), P(a0 - d, h1, b0), col, ins);
    top(m, 0, (a1 - a0) / 2 - 0.12, W * 0.62, 0.02, DU);                                                      // dust left by the rain along the roof's middle
    for (const e of [-1, 1]) top(m, e * (W - 0.06), (a1 - a0) / 2, 0.06, 0.03, RA); for (const a of [a0 + 0.06, a1 - 0.06]) top(a, 0, 0.06, W, 0.03, RA);   // the edge rails
    { const a = a0 + 0.9 + R() * 0.4, b = (R() - 0.5) * 0.4; top(a, b, 0.36, 0.36, 0.05, FR); top(a, b, 0.26, 0.26, 0.07, GL); }                                 // the hatch
    { const a = m + 0.5 + R() * 0.3; box(g, ...P(a, H, 0), 0.95, 0.24, 0.7, rot, [0.66, 0.67, 0.67], [0.88, 0.88, 0.86], true); }                               // the cooler
    if (kind < 2 && R() < 0.5) { const a = a1 - 0.62; for (const b of [-0.5, 0.5]) top(a, b, 0.42, 0.44, 0.06, SO); }                                         // two solar panels
    for (const e of [-1, 1]) { side(e, a0 + 0.02, a1 - 0.02, H * 0.36, H * 0.42, 0.008, ST); side(e, a0 + 0.02, a1 - 0.02, 0.36, 0.52, 0.006, [0.6, 0.55, 0.46]); }   // a painted band, a dusty sill
    if (kind < 2) { const a = a1 - 0.95; side(1, a, a + 0.62, 0.5, 2.15, 0.012, FR); side(1, a + 0.12, a + 0.5, 1.45, 1.9, 0.016, GL); }                      // the door on the awning's side
    back(-W * 0.6, W * 0.6, H * 0.55, H * 0.78, 0.008, GL); for (const b of [-W + 0.14, W - 0.14]) back(b - 0.09, b + 0.09, 0.62, 0.95, 0.01, [0.62, 0.12, 0.1]);
  }
  function kupola(g, x, z, rot, col) {   // a dome's two crossing poles under the cloth: a darker seam down four of its eight edges
    const P = okvir(x, nrGround(x, z) - 0.03, z, rot), ins = P(0, 0.4, 0), c = col.map((v) => v * 0.6);
    for (const k of [1, 3, 5, 7]) { const a = (k + 0.5) / 8 * Math.PI * 2, pt = (r, h, d) => { const q = a + d / r; return P(Math.cos(q) * r, h, Math.sin(q) * r); }, V = [[1.17, 0], [0.84, 0.84], [0.06, 1.24]];
      for (let q = 0; q < 2; q++) { const [r0, h0] = V[q], [r1, h1] = V[q + 1], w = 0.035, w1 = q ? 0.012 : w; g.quadO(pt(r0, h0, -w), pt(r0, h0, w), pt(r1, h1, w1), pt(r1, h1, -w1), c, ins); } }
  }
  function blizu(o, T, zice) {
    const st = { vozil: 0, kupol: 0, spojev: 0 }, R = rng(2739), N = T.px.length;
    for (const L of o.rhTabor || []) { const C = (k) => crH(L.x, L.z, 300 + k + L.h * 17);
      if (L.kind === 'kamp') { const gz = Math.floor(C(1) * 6);
        for (let k = 0; k < 6 && k < L.kosi.length; k++) { if (k === gz || C(50 + k) < 0.3) continue; const [x, z] = L.kosi[k]; kupola(zice.get(x, z), x, z, L.rot + (C(40 + k) - 0.5) * 1.4, SOTOR[Math.floor(C(30 + k) * 8)]); st.kupol++; } }
      else if (L.kind === 'avtodomi') { let k = 0; for (const b of [-4.2, 4.2]) for (const a of [-4.1, 4.1]) { const [x, z] = L.kosi[k++]; vozilo(zice.get(x, z), x, z, L.rot + (b > 0 ? Math.PI : 0), C(70 + a + b) < 0.55 ? 0 : 1, R); st.vozil++; } }
      else { const [x, z] = L.kosi[0]; vozilo(zice.get(x, z), x, z, L.rot, 2, R); st.vozil++; } }
    // the barriers (js/world-rbring.js, railRow: the rail 0.32 to 0.95 m, the wall 1.1 m, their face 0.12 m past the line): a splice every 4 m, one length in five newer or duller; the walls' joints
    const kind = o.out && o.out.barKind; if (!kind) return st;
    for (const sd of [-1, 1]) { const bar = sd > 0 ? T.br : T.bl, P = (i, t, u, y) => { const j = (i + 1) % N, v = sd * (bar[i] + (bar[j] - bar[i]) * t + u); return [T.px[i] + (T.px[j] - T.px[i]) * t + (T.nx[i] + (T.nx[j] - T.nx[i]) * t) * v, T.hy[i] + (T.hy[j] - T.hy[i]) * t + y, T.pz[i] + (T.pz[j] - T.pz[i]) * t + (T.nz[i] + (T.nz[j] - T.nz[i]) * t) * v]; };
      for (let i = 0; i + 2 < N; i += 2) { const k = kind(i, sd), r = R(), r1 = R(); if ((k !== 0 && k !== 1) || kind(i + 1, sd) !== k || kind(i + 2, sd) !== k || Math.abs(bar[i + 2] - bar[i]) > 0.8) continue;
        const g = zice.get(...((p) => [p[0], p[2]])(P(i, 0, 0, 0))), ins = P(i, 0.5, 3, 0.3), h = k ? 1.1 : 0.95, lo = k ? 0.02 : 0.32, d = 0.014, c = k ? [0.45, 0.45, 0.43] : [0.42, 0.44, 0.47];
        g.quadO(P(i, 0.5 - d, 0.108, lo), P(i, 0.5 + d, 0.108, lo), P(i, 0.5 + d, 0.108, h + 0.006), P(i, 0.5 - d, 0.108, h + 0.006), c, ins); st.spojev++;
        if (r < 0.2) { const t = k ? (r1 < 0.5 ? [0.7, 0.69, 0.65] : [0.82, 0.82, 0.8]) : r1 < 0.6 ? [0.66, 0.67, 0.68] : r1 < 0.85 ? [0.88, 0.89, 0.9] : [0.7, 0.62, 0.54], y0 = k ? 0.1 : 0.34, y1 = k ? 0.98 : 0.59;   // (the length from this splice to the next, bent as the rail at the sample between them)
          for (const [a, ta, b, tb] of [[i, 0.5, i + 1, 0], [i + 1, 0, i + 1, 1], [i + 2, 0, i + 2, 0.5]]) g.quadO(P(a, ta, 0.112, y0), P(b, tb, 0.112, y0), P(b, tb, 0.112, y1), P(a, ta, 0.112, y1), t, ins); } } }
    return st;
  }
  /* ---- the run-offs' green line (js/world-rbring.js): it lies 6 mm over the asphalt and broke up into dashes from some 60 m on: drawn before the
     asphalt in depth (its own material, a polygon offset), and each of its blunt ends drawn out to a point ---- */
  function zelena(o, Z) {
    const G = [0.22, 0.55, 0.32], is = (c, k) => Math.abs(c.getX(k) - G[0]) < 0.004 && Math.abs(c.getY(k) - G[1]) < 0.004 && Math.abs(c.getZ(k) - G[2]) < 0.004, M = [], E = new Map(); let mat = null, konci = 0;
    o.root.traverse((m) => { const c = m.isMesh && !m.isInstancedMesh && !m.material.map && !m.material.transparent && m.geometry.attributes.color; if (c && c.itemSize === 3 && c.count > 2 && is(c, 0) && is(c, c.count - 1)) M.push(m); });
    const K = (p) => p.map((v) => Math.round(v * 50)).join(',');
    for (const m of M) { if (!mat) { mat = m.material.clone(); mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -8; } m.material = mat;
      const p = m.geometry.attributes.position, ix = m.geometry.index, at = (k) => { const v = ix ? ix.getX(k) : k; return [p.getX(v), p.getY(v), p.getZ(v)]; };
      for (let k = 0; k < (ix ? ix.count : p.count); k += 3) for (let e = 0; e < 3; e++) { const a = at(k + e), b = at(k + (e + 1) % 3), d = at(k + (e + 2) % 3), A = K(a), B = K(b), q = A < B ? A + '|' + B : B + '|' + A; E.set(q, E.has(q) ? null : [a, b, d]); } }
    // an edge of one triangle alone, across the line (1.3 m; those along it run 2 m and more with the next quad's diagonal behind them): an end
    for (const v of E.values()) { if (!v) continue; const [a, b, d] = v, L = Math.hypot(a[0] - b[0], a[2] - b[2]); if (L < 1.1 || L > 1.45) continue;
      const mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2; let nx = -(b[2] - a[2]) / L, nz = (b[0] - a[0]) / L; if (nx * (d[0] - mx) + nz * (d[2] - mz) > 0) { nx = -nx; nz = -nz; }
      const R = 7, up = 0.02, C = [...G, 1], y = (p) => [p[0], p[1] + up, p[2]], t = [mx + nx * R, (a[1] + b[1]) / 2 + up, mz + nz * R]; Z.quad(y(a), y(b), t, t, C, C, [...G, 0.5], [...G, 0.5]); konci++; }
    return { kosi: M.length, konci };
  }
  /* ---- the shared builder's marks on the asphalt (js/world-rbring.js: strips of the decal atlas, 4 x 8 cells, one alpha along each strip): the sealed
     cracks and the tyre marks (cells 24 to 27) cut off square at both ends come and go over a quarter of their length, the repair patches (28 to 31) not so black ---- */
  function oznake(root) {
    const st = { razpoke: 0, sledi: 0, krpe: 0 }, V1 = 1 - 6 / 8 - 1 / 1024, V0 = 1 - 7 / 8 + 1 / 1024;
    root.traverse((m) => { const g = m.isMesh && m.renderOrder === 0.45 && m.material.transparent && m.material.map && m.geometry.attributes, c = g && g.color, t = g && g.uv; if (!c || !t || c.itemSize !== 4) return;
      for (let k = 0; k < c.count; k++) { const u = t.getX(k), v = t.getY(k);
        if (v < 1 / 8) { c.setW(k, c.getW(k) * 0.66); st.krpe++; }
        else if (v < 2 / 8) { const f = (v - V0) / (V1 - V0); c.setW(k, c.getW(k) * ss(0, 0.26, Math.min(f, 1 - f))); st[u > 0.5 ? 'sledi' : 'razpoke']++; } }
      c.needsUpdate = true; });
    return st;
  }
  /* ---- the kerbs' tops: rubber where the cars run over them (most in a corner's middle and at its exit), the plain's dust along the outer edge ---- */
  function robniki(Z, T, P) {
    const N = T.px.length, w = T.w, RU = [0.09, 0.09, 0.095], DU = [0.6, 0.52, 0.4], runs = []; let n = 0;
    const on = (i, sd) => T.curb[i] && (sd * T.k[i] > 0 || Math.abs(T.k[i]) > 1 / 75);
    for (const sd of [-1, 1]) { let a = -1; for (let i = 0; i < N; i++) { const c = on(i, sd); if (c && a < 0) a = i; if ((!c || i === N - 1) && a >= 0) { if (i - a > 5) runs.push([sd, a, i - 1]); a = -1; } } }
    for (const [sd, a, b] of runs) { const A = (i) => { const t = (i - a) / (b - a), v = API.NR.n1(i * 0.9 + 40, sd * 23), z = ss(0, 0.12, t) * (1 - ss(0.9, 1, t)); return [z * (0.12 + 0.62 * ss(0.3, 0.7, v)) * (0.55 + 0.45 * ss(0.2, 0.75, t)), z * (0.15 + 0.5 * API.NR.n1(i * 0.7, sd * 51 + 9)), 0.55 + 0.6 * API.NR.n1(i * 1.3 + 7, sd * 31)]; };
      for (let i = a, j; i < b; i = j) { j = Math.min(b, i + (Math.abs(T.k[i]) > 1 / 60 ? 2 : 4)); const [r0, d0, u0] = A(i), [r1, d1, u1] = A(j), y = 0.105, e = w + 0.12, f = w + 1.36;
        if (r0 + r1 > 0.2) Z.quad(P(i, sd * e, y), P(i, sd * (e + u0), y), P(j, sd * (e + u1), y), P(j, sd * e, y), [...RU, r0], [...RU, 0], [...RU, 0], [...RU, r1]);
        if (d0 + d1 > 0.5) Z.quad(P(i, sd * f, y), P(i, sd * (f - 0.55), y), P(j, sd * (f - 0.55), y), P(j, sd * f, y), [...DU, d0], [...DU, 0], [...DU, 0], [...DU, d1]); n++; } }
    return n;
  }

  /* ---- the soil patches of the files enclosed (js/world-chase-bt55.js): the flat hard-edged polygons on the verges with soft rims ---- */
  function mehko(root) {
    const BT = API.chaseBt, was = BT.mehka, ch = new Map();
    BT.mehka = (ctr, P, col) => {
      const key = Math.floor(ctr[0] / 160) + ',' + Math.floor(ctr[2] / 160); let g = ch.get(key); if (!g) ch.set(key, g = new API.GB(false, true));
      const C = [col[0], col[1], col[2], 0.85], E = [col[0], col[1], col[2], 0], n = P.length;   // (one fan, as many triangles as the hard-edged polygon had)
      const O = P.map((p) => { const x = ctr[0] + (p[0] - ctr[0]) * 1.3, z = ctr[2] + (p[2] - ctr[2]) * 1.3; return [x, Math.max(p[1], nrGround(x, z) + 0.03), z]; });
      for (let q = 0; q < n; q++) g.triUp(ctr, O[q], O[(q + 1) % n], [C, E, E]); };
    return () => { BT.mehka = was; if (!ch.size) return;
      const grp = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      for (const g of ch.values()) { const m = new THREE.Mesh(g.geometry(), mat); m.name = 'rob'; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); }
      root.add(grp); };
  }

  const prev = LK.extra;
  LK.extra = (o) => {
    const T = API.T, done = API.chaseBt && API.chaseBt.fadeSoil ? mehko(o.root) : null; let st;
    try { st = prev(o) || {}; } finally { if (done) done(); }
    boksi(o, T); const oz = oznake(o.root);
    if (done) { const g = [], soft = okolica(o, true), zice = okolica(o, false); st.grmi = grmi(o, T, g, soft); st.kraj = kraj(o, T, g, soft, zice); st.blizu = blizu(o, T, zice); soft.done(); zice.done(); st.asfalt = asfalt(o, T, g); st.oznake = oz; st.ceste = ceste(o); }
    return st;
  };
})();
