/* =========================================================================
   WORLD — the fences, guard rails and avenues of OSM by the road (Grafika AAA, V4, paket E0: docs/grafika-aaa.md; the user's go of
   26. 11. 2026). Only the look: no collider (the barriers stay Core's T.bl / T.br, the physics and the crashes as they were: N7), no draw
   call more (all of it goes into the meshes a builder makes anyway: the barrier's ribbons, the trees' instanced chunks), the data only
   OSM's (barrier=fence / wall / hedge / guard_rail, natural=tree_row; tools/proga-podatki.py, a track's tools; ODbL, README »Zasluge«).
   Only the tracks in PROGE take it (the real tracks with room to spare under the limits: tests/golden/perf.json; never test: true or
   pending: true, CLAUDE.md); a builder asks za(id) and draws as before when it says no. Three things:
   1. VARNOSTNE (the guard rails on the barrier): where an OSM guard rail runs along the barrier (inside it or up to 1.5 m beyond) the
      builder draws that stretch of the barrier as a guard rail instead of its wall: one W-beam unbroken along the stretch, its smooth
      face to the road, on posts every 2 m (one per sample), in the same ribbon as the wall (vrsta, stebri). The barrier itself is where it
      was: a car hits it as before.
   2. PROSTE (the fences and guard rails beyond the barrier): OSM's fences, railings and guard rails further out (by type: a wooden
      fence's boards, a chain-link fence's posts and wires, a metal railing's two rails; a guard rail's beam and posts) as thin boxes in the
      barrier ribbon of the samples they stand by (dodaj); a fence right on the barrier or inside it is left out (the wall is there).
   3. DREVOREDI (the avenues): OSM's tree rows planted along their lines (a cypress every 5 m, a pine every 10 m, else every 8 m) through
      the builder's plant(), only into instanced chunks that already exist (no chunk and so no draw call more).
   The hedges stay the builders' solid boxes (no cut-outs, so no customDepthMaterial and no warm-up needed).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined') return;
  const PROGE = { livorno: 1 };
  const NA = 1.5, NF = 0.8;   // (m beyond the barrier: an OSM guard rail closer than NA is the barrier's own; a fence closer than NF is on the wall)
  const GALV = [0.82, 0.84, 0.85], GALVD = [0.64, 0.66, 0.67], GALVT = [0.9, 0.9, 0.91], POST = [0.58, 0.6, 0.62];   // (galvanised steel)
  const LOOK = {   // a fence by its make: posts [width, height, colour], rails [height, thickness, depth], their colour, the step between posts (m)
    w: { pw: 0.12, ph: 1.15, pc: [0.42, 0.32, 0.21], rails: [[0.45, 0.12, 0.03], [0.95, 0.12, 0.03]], rc: [0.55, 0.43, 0.29], step: 2.4 },
    c: { pw: 0.06, ph: 1.8, pc: [0.5, 0.54, 0.5], rails: [[1.76, 0.04, 0.04], [0.12, 0.02, 0.02], [0.95, 0.015, 0.015]], rc: [0.56, 0.6, 0.56], step: 2.5 },
    '': { pw: 0.06, ph: 1.1, pc: [0.44, 0.46, 0.47], rails: [[1.04, 0.05, 0.04], [0.16, 0.04, 0.04]], rc: [0.5, 0.52, 0.53], step: 2 },
  };
  const ST = { varn: 0, proste: 0, prosteM: 0, drev: 0, drevBrez: 0, robM: 0, smer: 0, znaki: 0, pusc: 0 };   // (what the last build drew: tests, the PR's numbers)

  const za = (id) => !!PROGE[id] && !World.ograje.izkl;   // (izkl: the »before« pictures and the tests turn it off)

  /* ---- a box along a: from (ax, ay, az) to (bx, by, bz), w wide and h tall above the line, as two rings of 5 points (a ribbon's rows) ---- */
  function bar(gr, ax, ay, az, bx, by, bz, w, h, col, colT) {
    let dx = bx - ax, dz = bz - az; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const nx = -dz * w / 2, nz = dx * w / 2, ring = (x, y, z) => gr.row([[x - nx, y, z - nz], [x + nx, y, z + nz], [x + nx, y + h, z + nz], [x - nx, y + h, z - nz], [x - nx, y, z - nz]], [col, col, colT || col, colT || col, col]);
    gr.link(ring(ax, ay, az), ring(bx, by, bz), 0, 4);
  }
  /* ---- a post: x, z, from y0 up to y1, w square (its faces turned to the road's direction tx, tz) ---- */
  function post(gr, x, z, y0, y1, w, tx, tz, col) {
    const a = w / 2, nx = -tz, nz = tx, P = (u, v, y) => [x + tx * u + nx * v, y, z + tz * u + nz * v];
    const r0 = gr.row([P(-a, -a, y0), P(a, -a, y0), P(a, a, y0), P(-a, a, y0), P(-a, -a, y0)], [col, col, col, col, col]);
    const r1 = gr.row([P(-a, -a, y1), P(a, -a, y1), P(a, a, y1), P(-a, a, y1), P(-a, -a, y1)], [col, col, col, col, col]);
    gr.link(r0, r1, 0, 4);
  }

  /* ---- 1. which samples' barrier is a guard rail: {l, r} (1 = the left / right barrier at that sample), from OSM's guard rails along it ---- */
  function varnostne(T, walls, near) {
    for (const k in ST) ST[k] = 0;
    const N = T.N, M = [new Uint8Array(N), new Uint8Array(N)];
    for (const w of walls) {
      if (w[0] !== 4 || w[2] === 'j') continue;   // (a jersey barrier is concrete: the wall stays)
      const fl = w[1];
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3], len = Math.hypot(bx - ax, bz - az);
        for (let t = 0; t <= len; t += 1) {
          const x = ax + (bx - ax) * t / (len || 1), z = az + (bz - az) * t / (len || 1), n = near(x, z);
          if (n.i < 0 || n.dd > NA || Math.abs(n.lat) < 3) continue;
          const sd = n.lat > 0 ? 1 : 0; for (let k = -1; k <= 1; k++) M[sd][((n.i + k) % N + N) % N] = 1;
        }
      }
    }
    for (const m of M) {   // no gap shorter than 8 m, no stretch shorter than 10 m
      const gap = Math.round(8 / T.ds), min = Math.round(10 / T.ds);
      let s0 = m.indexOf(1); if (s0 < 0) continue;
      for (let i = 0; i < N; i++) { const a = (s0 + i) % N; if (!m[a]) { let e = 0; while (e < N && !m[(a + e) % N]) e++; if (e <= gap && e < N) for (let k = 0; k < e; k++) m[(a + k) % N] = 1; i += e - 1; } }
      for (let i = 0; i < N; i++) { const a = (s0 + i) % N; if (m[a]) { let e = 0; while (e < N && m[(a + e) % N]) e++; if (e < min) for (let k = 0; k < e; k++) m[(a + k) % N] = 0; i += e - 1; } }
    }
    let n = 0; for (const m of M) for (let i = 0; i < N; i++) n += m[i];
    ST.varn = Math.round(n * T.ds);
    return { l: M[0], r: M[1], at: (i, side) => M[side > 0 ? 1 : 0][i] };
  }
  /* ---- the guard rail's row at sample i (4 points, as the builders' wall rows): the beam's face at the barrier, the road's side smooth,
     a lip on top and the flange behind ---- */
  function vrsta(gr, Pt, i, side, barO) {
    const o = side * (barO + 0.06), ob = side * (barO + 0.12);
    let p = [Pt(i, o, 0.42), Pt(i, o, 0.76), Pt(i, ob, 0.78), Pt(i, ob, 0.64)], c = [GALVD, GALV, GALVT, GALVD];
    if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
    return gr.row(p, c);
  }
  /* ---- the post behind the beam at sample i ---- */
  function stebri(gr, T, i, side, barO) {
    const o = side * (barO + 0.19), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = T.hy[i];
    post(gr, x, z, y - 0.45, y + 0.74, 0.1, T.tx[i], T.tz[i], POST);
  }

  /* ---- 2. the fences and guard rails beyond the barrier, by the samples they stand by: dodaj(gr, i0, i1) adds those of samples i0..i1 ---- */
  function proste(T, walls, near, gH) {
    const by = new Map(), add = (i, f) => { let L = by.get(i); if (!L) by.set(i, L = []); L.push(f); };
    for (const w of walls) {
      const k = w[0], mk = w[2] || ''; if (k < 3 || (k === 4 && mk === 'j')) continue;
      const fl = w[1], gd = k === 4, lk = LOOK[mk] || LOOK[''], step = gd ? 2 : lk.step;
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        const n = Math.max(1, Math.round(len / step));
        for (let j = 0; j < n; j++) {
          const x0 = ax + (bx - ax) * j / n, z0 = az + (bz - az) * j / n, x1 = ax + (bx - ax) * (j + 1) / n, z1 = az + (bz - az) * (j + 1) / n;
          const nn = near((x0 + x1) / 2, (z0 + z1) / 2); if (nn.i < 0 || nn.dd < (gd ? NA : NF)) continue;
          const i = nn.i; let fx = 0, fz = 0;
          if (gd) { const dx = T.px[i] - (x0 + x1) / 2, dz = T.pz[i] - (z0 + z1) / 2, l = Math.hypot(dx, dz) || 1; fx = dx / l; fz = dz / l; }   // (the beam's face toward the road)
          add(i, [gd, lk, x0, z0, gH(x0, z0), x1, z1, gH(x1, z1), fx, fz, j === n - 1]);
          ST.prosteM += len / n;
        }
      }
    }
    ST.prosteM = Math.round(ST.prosteM);
    const dodaj = (gr, i0, i1) => {
      for (let i = i0; i < i1; i++) {
        const L = by.get(i); if (!L) continue;
        for (const [gd, lk, x0, z0, y0, x1, z1, y1, fx, fz, last] of L) {
          let tx = x1 - x0, tz = z1 - z0; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
          if (gd) {   // a guard rail: the beam (a flat face toward the road, 0.42-0.76 m) and its posts behind it
            const ox = -fx * 0.06, oz = -fz * 0.06;
            bar(gr, x0, y0 + 0.42, z0, x1, y1 + 0.42, z1, 0.05, 0.34, GALVD, GALV);
            post(gr, x0 + ox * 2, z0 + oz * 2, y0 - 0.3, y0 + 0.74, 0.1, tx, tz, POST); if (last) post(gr, x1 + ox * 2, z1 + oz * 2, y1 - 0.3, y1 + 0.74, 0.1, tx, tz, POST);
          } else {   // a fence: its post at the start (and at the end of the line) and its rails
            post(gr, x0, z0, y0 - 0.3, y0 + lk.ph, lk.pw, tx, tz, lk.pc); if (last) post(gr, x1, z1, y1 - 0.3, y1 + lk.ph, lk.pw, tx, tz, lk.pc);
            for (const [rh, th, dp] of lk.rails) bar(gr, x0, y0 + rh - th / 2, z0, x1, y1 + rh - th / 2, z1, dp, th, lk.rc);
          }
          ST.proste++;
        }
      }
    };
    return { dodaj };
  }

  /* ---- 3. the avenues: plant(sp, x, z, height, width, colour) as the builder's; has(sp, x, z): is there an instanced chunk already ---- */
  function drevoredi(rows, near, excluded, plant, has, crH) {
    for (const [kind, fl] of rows) {
      const sp = kind === 'c' ? 2 : kind === 'p' ? 0 : 1, step = sp === 2 ? 5 : sp === 0 ? 10 : 8;
      let carry = step / 2;
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3], len = Math.hypot(bx - ax, bz - az);
        let t = carry;
        for (; t <= len; t += step) {
          const x = ax + (bx - ax) * t / len, z = az + (bz - az) * t / len, nn = near(x, z);
          if ((nn.i >= 0 && nn.dd < 2.5) || excluded(x, z)) continue;
          if (!has(sp, x, z)) { ST.drevBrez++; continue; }
          const hq = crH(x, z, 28), hgt = sp === 2 ? 10 + hq * 5 : sp === 0 ? 12 + hq * 5 : 7 + hq * 3, wid = sp === 2 ? hgt * 0.17 : sp === 0 ? hgt * 0.85 : hgt * 0.75;
          plant(sp, x, z, hgt, wid, [0.95, 1, 0.95]); ST.drev++;
        }
        carry = t - len;
      }
    }
  }

  /* ---- 4. OBCESTJE (the kerbs, the delineator posts and the traffic signs by the road; O-3-15, tema 4). Only the look, all of it in the
     barrier ribbon (no draw call more). o: { Pt, lc(x, z): the settlement's share of the land cover there, onRoad: [s, kind, x] (the data's:
     0 a pedestrian crossing, 1 a stop sign, 2 a give-way sign; x the lane), brez(i): nothing at sample i (a bridge, the start) }.
     det (World.ograje.det): 0 nothing, 1 the kerbs and the posts (A), 2 and the signs of OSM (B), 3 and the chevron panels in the tight
     bends (C). By the sources only: the kerbs where the land cover is a settlement (ESA WorldCover, OSM), the posts outside it (the white
     posts of the country's open roads: a red reflector on the right, a white one on the left), the signs where OSM has them on the lap's
     ways, the chevrons where the line's own radius is tight. No words but the stop sign's own ---- */
  const KERB = [0.7, 0.69, 0.66], KERBT = [0.82, 0.81, 0.78], BEL = [0.93, 0.93, 0.9], CRN = [0.09, 0.09, 0.1], RDE = [0.8, 0.1, 0.08], MOD = [0.1, 0.3, 0.68], SIV = [0.6, 0.62, 0.63];
  function obcestje(T, o) {
    const N = T.N, ds = T.ds, det = World.ograje.det, Pt = o.Pt;
    const nas = new Uint8Array(N), R = new Float32Array(N), smer = new Int8Array(N);
    for (let i = 0; i < N; i++) nas[i] = o.lc(T.px[i], T.pz[i]) >= 0.5 ? 1 : 0;
    { const min = Math.round(40 / ds);   // (no settlement or gap in one shorter than 40 m)
      for (const v of [0, 1]) for (let i = 0; i < N; i++) if (nas[i] === v) { let e = 0; while (e < N && nas[(i + e) % N] === v) e++; if (e < min && e < N) for (let k = 0; k < e; k++) nas[(i + k) % N] = 1 - v; i += e - 1; } }
    for (let i = 0; i < N; i++) {   // the line's radius over 20 m and the side it turns to (1 right, -1 left)
      const a = ((i - 2) % N + N) % N, b = (i + 2) % N, cr = T.tx[a] * T.tz[b] - T.tz[a] * T.tx[b], dt = Math.asin(Math.max(-1, Math.min(1, cr)));
      R[i] = Math.abs(dt) < 1e-4 ? 1e5 : 4 * ds / Math.abs(dt); smer[i] = (T.tx[b] - T.tx[a]) * T.nx[i] + (T.tz[b] - T.tz[a]) * T.nz[i] > 0 ? 1 : -1;
    }
    const gapAt = (i, side) => (side > 0 ? T.br[i] : T.bl[i]) - T.wAt(i);
    const kerbAt = (i, side) => det >= 1 && nas[i] && !o.brez(i) && gapAt(i, side) >= 0.8;
    const kerbRow = (gr, i, side) => { const w = T.wAt(i); let p = [Pt(i, side * (w + 0.03), -0.02), Pt(i, side * (w + 0.03), 0.13), Pt(i, side * (w + 0.21), 0.13), Pt(i, side * (w + 0.21), -0.1)], c = [KERB, KERBT, KERBT, KERB]; if (side < 0) { p = p.reverse(); c = c.reverse(); } return gr.row(p, c); };
    /* a flat convex shape in a sign's plane: centre c, u (to the viewer's right) and v (up) in metres, pushed d toward the viewer */
    const lik = (gr, F, pts, col, d) => { const r = gr.row(pts.map(([u, v]) => [F.x + F.ux * u - F.fx * d, F.y + v, F.z + F.uz * u - F.fz * d]), pts.map(() => col)); for (let k = 1; k + 1 < pts.length; k++) gr.I.push(r, r + k, r + k + 1); };
    const krog = (n, r, rot) => { const a = []; for (let k = 0; k < n; k++) { const t = rot + k * 2 * Math.PI / n; a.push([Math.sin(t) * r, Math.cos(t) * r]); } return a; };
    const prav = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    /* the frame of a sign at sample i: side (1 right, -1 left), offset from the centre line, its centre's height, dir (1: it faces the lap's drivers) */
    const okvir = (i, off, h, dir) => { const p = Pt(i, off, h); return { x: p[0], y: p[1], z: p[2], ux: T.nx[i] * dir, uz: T.nz[i] * dir, fx: T.tx[i] * dir, fz: T.tz[i] * dir }; };
    const drog = (gr, i, off, h) => { const p = Pt(i, off, 0); post(gr, p[0], p[2], p[1] - 0.8, p[1] + h, 0.06, T.tx[i], T.tz[i], SIV); };
    const STOP = [   // (the word of the stop sign in bars: [u0, v0, u1, v1] of a letter 0.09 wide and 0.16 tall, then its place)
      [[0, 0.13, 0.09, 0.16], [0, 0.065, 0.03, 0.16], [0, 0.065, 0.09, 0.095], [0.06, 0, 0.09, 0.095], [0, 0, 0.09, 0.03]],
      [[0, 0.13, 0.09, 0.16], [0.03, 0, 0.06, 0.16]],
      [[0, 0, 0.03, 0.16], [0.06, 0, 0.09, 0.16], [0, 0.13, 0.09, 0.16], [0, 0, 0.09, 0.03]],
      [[0, 0, 0.03, 0.16], [0, 0.13, 0.09, 0.16], [0.06, 0.065, 0.09, 0.16], [0, 0.065, 0.09, 0.095]]];
    const znak = (gr, i, side, kind, dir) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], off = side * (bar - w >= 1.3 ? w + 0.85 : bar + 0.55), F = okvir(i, off, 2.3, dir);
      drog(gr, i, off, 2.3);
      if (kind === 1) {   // stop: a red octagon with a white rim and the word
        lik(gr, F, krog(8, 0.325, Math.PI / 8), SIV, -0.02); lik(gr, F, krog(8, 0.325, Math.PI / 8), BEL, 0.02); lik(gr, F, krog(8, 0.3, Math.PI / 8), RDE, 0.035);
        STOP.forEach((bars, k) => { for (const [u0, v0, u1, v1] of bars) lik(gr, F, prav(-0.225 + k * 0.12 + u0, -0.08 + v0, -0.225 + k * 0.12 + u1, -0.08 + v1), BEL, 0.05); });
      } else if (kind === 2) {   // give way: a white triangle on its point with a red rim
        const t = (r) => [[-r * 0.866, r * 0.5], [r * 0.866, r * 0.5], [0, -r]];
        lik(gr, F, t(0.5), SIV, -0.02); lik(gr, F, t(0.5), RDE, 0.02); lik(gr, F, t(0.32), BEL, 0.035);
      } else {   // a pedestrian crossing: a blue square, a white triangle, a walker in it
        lik(gr, F, prav(-0.3, -0.3, 0.3, 0.3), SIV, -0.02); lik(gr, F, prav(-0.3, -0.3, 0.3, 0.3), MOD, 0.02); lik(gr, F, [[-0.24, -0.2], [0.24, -0.2], [0, 0.24]], BEL, 0.035);
        lik(gr, F, krog(6, 0.03, 0), CRN, 0.05); lik(gr, F, [[-0.025, 0.03], [0.03, 0.03], [0.045, -0.07], [-0.03, -0.07]], CRN, 0.05);
        lik(gr, F, [[-0.03, -0.07], [0, -0.07], [-0.06, -0.17], [-0.09, -0.17]], CRN, 0.05); lik(gr, F, [[0.01, -0.07], [0.045, -0.07], [0.09, -0.17], [0.06, -0.17]], CRN, 0.05);
      }
      ST.znaki++;
    };
    const smernik = (gr, i, side) => {   // a white post 1 m tall, its black band and reflector (red on the right, white on the left) to the lap's drivers
      const w = T.wAt(i), p = Pt(i, side * (w + 0.55), 0), b = (y0, y1, col) => { const nx = T.nx[i] * 0.06, nz = T.nz[i] * 0.06, tx = T.tx[i] * 0.03, tz = T.tz[i] * 0.03, ring = (y) => gr.row([[p[0] - nx - tx, y, p[2] - nz - tz], [p[0] + nx - tx, y, p[2] + nz - tz], [p[0] + nx + tx, y, p[2] + nz + tz], [p[0] - nx + tx, y, p[2] - nz + tz], [p[0] - nx - tx, y, p[2] - nz - tz]], [col, col, col, col, col]); gr.link(ring(y0), ring(y1), 0, 4); };
      b(p[1] - 0.3, p[1] + 0.72, BEL); b(p[1] + 0.72, p[1] + 0.92, CRN); b(p[1] + 0.92, p[1] + 1, BEL);
      lik(gr, { x: p[0], y: p[1] + 0.82, z: p[2], ux: T.nx[i], uz: T.nz[i], fx: T.tx[i], fz: T.tz[i] }, prav(-0.035, -0.06, 0.035, 0.06), side > 0 ? [0.95, 0.12, 0.08] : [1, 1, 0.96], 0.04);
      ST.smer++;
    };
    const puscica = (gr, i, side, kam) => {   // a chevron panel behind the barrier on the outside of a tight bend: black, a white chevron toward the bend (kam: 1 right, -1 left)
      const bar = side > 0 ? T.br[i] : T.bl[i], off = side * (bar + 0.5), F = okvir(i, off, 1.45, 1), s = kam;
      drog(gr, i, off, 1.45); lik(gr, F, prav(-0.3, -0.3, 0.3, 0.3), SIV, -0.02); lik(gr, F, prav(-0.3, -0.3, 0.3, 0.3), CRN, 0.02);
      lik(gr, F, [[-0.16 * s, 0.24], [0.02 * s, 0.24], [0.2 * s, 0], [0.02 * s, 0]], BEL, 0.035); lik(gr, F, [[0.02 * s, 0], [0.2 * s, 0], [0.02 * s, -0.24], [-0.16 * s, -0.24]], BEL, 0.035);
      ST.pusc++;
    };
    const mesta = { znaki: [], pusc: [] };   // (where the signs and the chevrons stand, s of the samples: the tests, the pictures)
    const tocke = new Map(), add = (i, f) => { let L = tocke.get(i); if (!L) tocke.set(i, L = []); L.push(f); };
    if (det >= 1) for (const side of [-1, 1]) {   // the posts: every 25 m, every 10 m where the radius is under 120 m
      let od = 1e9;
      for (let i = 0; i < N; i++) { od += ds; if (nas[i] || o.brez(i) || gapAt(i, side) < 1) continue; if (od >= (R[i] < 120 ? 10 : 25) - 0.01) { add(i, (gr) => smernik(gr, i, side)); od = 0; } }
    }
    if (det >= 2) for (const [s, kind, x] of o.onRoad || []) {
      const i = T.idx(s); if (o.brez(i)) continue;
      mesta.znaki.push([i * ds, kind]);
      if (kind === 0) { add(i, (gr) => znak(gr, i, 1, 0, 1)); add(i, (gr) => znak(gr, i, -1, 0, -1)); }
      else add(i, (gr) => znak(gr, i, x < 0 ? -1 : 1, kind, x < 0 ? -1 : 1));
    }
    if (det >= 3) for (let i = 0; i < N; i++) {   // the chevrons: bends tighter than 45 m that turn 45 deg or more, outside the settlements, a panel every 10 m
      if (R[i] >= 45 || nas[i]) continue;
      let e = 0, kot = 0; while (e < N && R[(i + e) % N] < 45 && smer[(i + e) % N] === smer[i]) { kot += ds / R[(i + e) % N]; e++; }
      if (kot >= Math.PI / 4) for (let k = 0; k < e; k += Math.max(1, Math.round(10 / ds))) { const j = (i + k) % N, sd = -smer[i], km = smer[i]; if (!o.brez(j) && !nas[j]) { mesta.pusc.push(j * ds); add(j, (gr) => puscica(gr, j, sd, km)); } }
      i += e - 1;
    }
    const dodaj = (gr, i0, i1) => {
      for (const side of [-1, 1]) { let prev = -1;
        for (let ii = i0; ii <= i1; ii++) { const i = ii % N; if (!kerbAt(i, side)) { prev = -1; continue; } const r = kerbRow(gr, i, side); if (prev >= 0) { gr.link(prev, r, 0, 3); ST.robM += ds; } prev = r; } }
      for (let i = i0; i < i1; i++) { const L = tocke.get(i); if (L) for (const f of L) f(gr); }
    };
    return (World.ograje.zadnje = { dodaj, nas, R, mesta });
  }

  let DET = 2; try { const v = localStorage.getItem('rra-obcestje'); if (v != null && v !== '') DET = +v || 0; } catch (e) { /* (no storage: the default) */ }   // (the pictures of the choices A, B, C: tools/shot.mjs --ls rra-obcestje=1)
  World.ograje = { za, varnostne, vrsta, stebri, proste, drevoredi, obcestje, PROGE, ST, izkl: false, det: DET };
})();
