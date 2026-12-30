/* Prometno vozilo 'mroz' (Promet sev, docs/promet-sev.md) — MROZ: srednji dostavnik (dizel) z drsnimi vrati, 5.0 m, v prometu na
   severnoevropskih progah; uporabnik ga ne izbere. Vrsta in mere kot najpogostejsi srednji dostavniki norveskega in danskega trga
   (5.0 m, medosje 3.0 m, 1.96 m siroko, nizka streha 1.9 m; vecinoma dizel, vir [8]), oblika svoja: kratek pokrov, strm vetrobran,
   tovorni del brez stranskih oken, drsna vrata na obeh bokih; brez znamk, logotipov in napisov. Zimski videz (sever: zima, viri v
   docs/promet-sev.md): LED letev pred spodnjo odprtino, sol in umazanija na pragovih.
   Osnova: dromedar.js (veja promet/regija-bv; isti risar v metrih, raztegnjen na 5.0 x 1.96 m: osi v istem razmerju). Podrobnost in
   skoda kot KOLIBRI. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  const VAR = 'A';
  const TL = VAR === 'A' ? { y: 0.95, z: 0.7, w: 0.13, h: 0.36 } : { y: 1.0, z: 0.69, w: 0.15, h: 0.3 }, RX = -2.121;
  PROMET_DEFS.push({
    id: 'mroz', name: 'MROŽ', cat: 'mali', ord: 145, traffic: 'sev',
    colors: [0xf4f4f0, 0xdcdee0, 0xc0c4c8, 0xb4c6d4],   // (bela najpogostejsa, svetlo siva, srebrna, svetlo sivo modra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Srednji dostavnik v prometu Severne Evrope.',
    phys: { mass: 1950, a: 1.4773, b: 1.5455, kI: 1.05, kw: 110, redline: 4500, idle: 760, gears: [3.9, 2.1, 1.35, 0.98, 0.78], final: 4.1, rw: 0.34, cDrag: 0.4, len: 5.0, wid: 1.96, steerMax: 0.58,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.4, kv: 2.1, rmin: 5.9 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 2, grip: 4, weight: 9, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.45, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.98, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.14, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.14, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: 0.37, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: 0.37, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'diesel', hz: 0.9, turbo: 0.7, loud: 0.85 },
    partNames: { spoiler: 'roof lip', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial', grille: 'front grille' },
    parts: { set: 'car', ht: 1.92, y0: 0.26, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        spoiler: { z: 1, th: 0.6, m: 1.5, r: 0.45, h: 0.04, lx: -0.96, lz: 0, f: 0.98 },
        // (the face in a head-on knock with a car: the lamps and the grille off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.18, h: 0.08, lx: 0.98, lz: -0.62, f: 0.38 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.18, h: 0.08, lx: 0.98, lz: 0.62, f: 0.38 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.37, h: 0.08, lx: 0.98, lz: 0, y: 0.82 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.99, lz: -TL.z / 0.9, f: (TL.y - 0.26) / 1.66 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.99, lz: TL.z / 0.9, f: (TL.y - 0.26) / 1.66 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.18, h: 0.02, lx: -0.99, lz: 0, f: 0.3, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.22, h: 0.03, lx: -0.99, lz: 0.2, f: 0.6, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.61, lz: -0.05, f: 0.53 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.2, h: 0.03, lx: -0.79, lz: 0.44, f: 1.0 },
      },
      over: { hood: { lx: 0.79, y: 1.05, h: 0.06 }, trunk: { lx: -0.99, y: 1.3 }, doorL: { lx: 0.15, y: 1.05 }, doorR: { lx: 0.15, y: 1.05 },
        mirrorL: { lx: 0.46, y: 1.2 }, mirrorR: { lx: 0.46, y: 1.2 } },
    },
    look: {
      hi: true,
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1850 },   // (a tall van: the shell for its sliding doors' rails and shut lines and its upright rear, the winter bar, the salt; its cabin: KOLIBRI's with a bulkhead and a load floor)
      body: { len: 4.3, wid: 1.8, door: [0.84, -0.2], bumpY: [0.62, 0.62],
        secs: [[-2.15, 0.85, 0.36, 0.6, 0.8, 0.62, 0.004, 'b', 0.1],
          [-2.122, 0.875, 0.34, 0.61, 0.82, 0.64, 0.006, 'b', 0.1],
          [-2.118, 0.885, 0.33, 1.0, 0.82, 1.22, 0.012, 'gr', 0.08],
          [-2.112, 0.89, 0.32, 1.0, 0.825, 1.68, 0.03, 'r', 0.08],
          [-2.08, 0.895, 0.3, 1.0, 0.835, 1.85, 0.05, 'r', 0.08],
          [-0.21, 0.9, 0.26, 1.0, 0.845, 1.87, 0.055, 'r', 0.08],
          [0.6, 0.9, 0.26, 1.0, 0.835, 1.85, 0.05, 'gf', 0.08],
          [1.32, 0.9, 0.26, 1.0, 0.82, 1.12, 0.035, 'b', 0.08],
          [2.0, 0.88, 0.27, 0.95, 0.78, 1.0, 0.015, 'b', 0.07],
          [2.09, 0.865, 0.3, 0.94, 0.76, 0.97, 0.008, 'b', 0.1],
          [2.105, 0.855, 0.32, 0.62, 0.74, 0.64, 0.004, 'b', 0.1],
          [2.15, 0.84, 0.34, 0.6, 0.72, 0.62, 0.002, 'b', 0.1]],
        eye: { x: 0.05, y: 1.55, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 10, w: 0.225, seg: 32, segHi: 64, rim: [0.66, 0.67, 0.7], cap: [0.62, 0.63, 0.66], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.84, XD1 = -0.2, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.7, 1.4], y: [0.9, 1.5], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.36, 1.95], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.09, 2.105], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.09, 2.105], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.665, 2.4], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperF', x: [2.105, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.725], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperR', x: [-2.4, -2.126], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.105], bands: ['tuck', 'side', 'window'], y: [-1, 1.95], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [2.09, 2.105], bands: ['edge'], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [-2.15, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.95], side: s });
        R.push({ part: 'hood', x: [1.32, 2.09], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.4, -2.085], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const CL = [0.13, 0.13, 0.14], SK = [0.55, 0.56, 0.58];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 1.12 ? G : P;
            if (kind === 'r') return k === 5 ? G : P;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // (LQ: the side's and the glasshouse's lines as flat faces, as LD.side / LD.band take them, cut at the sections, the doors' cuts and
        //  the polygon's own corners; LD lays them round the arches and the panels at ~60-100 triangles a line, these ~4 a span)
        const LQ = (() => { const DR = [[-0.2, 0.84, -9, 'door']], XS = L.secs.map(q => q.x);
          const clip = (P, keep, V) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = keep(a[0]), ib = keep(b[0]); if (ia) out.push(a);
            if (ia !== ib) { const t = (V - a[0]) / (b[0] - a[0]); out.push([V, a[1] + (b[1] - a[1]) * t]); } } return out; };
          const put = (band) => (poly, col, sides, lift) => { lift = lift || 0.012; const xs0 = poly.map(p => p[0]), x0 = Math.min(...xs0), x1 = Math.max(...xs0);
            const br = [x0, ...[...XS, ...DR.flatMap(d => [d[0], d[1]]), ...xs0].filter(x => x > x0 + 1e-4 && x < x1 - 1e-4).sort((a, b) => a - b), x1].filter((x, i, a) => !i || x > a[i - 1] + 1e-5);
            for (let i = 0; i + 1 < br.length; i++) { const pc = clip(clip(poly, p => p[0] >= br[i], br[i]), p => p[0] <= br[i + 1], br[i + 1]); if (pc.length < 3) continue;
              const xm = (br[i] + br[i + 1]) / 2, vm = pc.reduce((m, q) => m + q[1], 0) / pc.length;
              for (const sd of sides || [-1, 1]) { const d = DR.find(q => xm > q[0] && xm < q[1] && (band || vm >= q[2]));
                face(pc.map(([x, v]) => band ? [x, L.prop(x, 'ybelt') + v * (L.prop(x, 'yt') - L.prop(x, 'ybelt')), sd * (L.prop(x, 'w') + v * (L.prop(x, 'wt') - L.prop(x, 'w')) + lift)]
                  : [x, v, sd * (L.prop(x, 'w') + lift)]), col, band ? [0, 0.3, sd] : [0, 0, sd], { host: d ? d[3] + (sd < 0 ? 'L' : 'R') : 'body' }); } } };
          return { side: put(false), band: put(true) }; })();
        const XQ = -0.24, XS = -1.22;
        LQ.band([[XQ, 0], [1.1, 0], [1.1, 0.07], [XQ, 0.07]], B, null, 0.009);
        LQ.band([[XQ, 0.86], [0.6, 0.86], [0.6, 0.94], [XQ, 0.94]], B, null, 0.009);
        LQ.band([[XQ, 0.07], [-0.2, 0.07], [-0.2, 0.94], [XQ, 0.94]], B, null, 0.009);
        LQ.band([[0.81, 0.07], [0.85, 0.07], [0.85, 0.74], [0.81, 0.74]], B, null, 0.009);
        LQ.band([[0.64, 0.86], [1.12, 0.07], [1.12, 1], [0.6, 1]], P, null, 0.01);
        for (const x of [XQ - 0.03, XS]) LQ.band([[x - 0.006, 0], [x + 0.006, 0], [x + 0.006, 0.95], [x - 0.006, 0.95]], D, null, 0.007);
        LQ.band([[XS - 0.006, 0.93], [XQ - 0.024, 0.93], [XQ - 0.024, 0.95], [XS - 0.006, 0.95]], D, null, 0.007);
        LQ.band([[-2.06, 0.13], [XS, 0.13], [XS, 0.18], [-2.06, 0.18]], [0.2, 0.2, 0.21], null, 0.008);
        LQ.band([[-2.06, 0.18], [XS, 0.18], [XS, 0.19], [-2.06, 0.19]], K.shade(P, 0.7), null, 0.008);
        for (const sd of [-1, 1]) {
          const path = [-2.06, -0.21, 0.6, 1.25].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.3, -0.72], [1.34, -0.76], [1.34, 0.76], [1.3, 0.72]], B, 0.006);
        K.deli('crte', () => {});
        { const R1 = K.arches[0].r + 0.06, s = (y) => Math.sqrt(Math.max(0, R1 * R1 - (y - 0.34) * (y - 0.34))), xf = K.arches[0].x, xr = K.arches[1].x, W = (x) => L.prop(x, 'w') + 0.008;
          const y0 = 0.34, y1 = 0.44;
          LQ.side([[xr + s(y0), y0], [xf - s(y0), y0], [xf - s(y1), y1], [xr + s(y1), y1]], CL, null, 0.006);
          const strip = (xs, part) => { for (const sd of [-1, 1]) for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1];
            face([[a[0], y0, sd * W(a[0])], [b[0], y0, sd * W(b[0])], [b[1], y1, sd * W(b[1])], [a[1], y1, sd * W(a[1])]], CL, [0, 0, sd], { part }); } };
          strip([[-2.05, -2.05], [xr - s(y0), xr - s(y1)]], 'bumperR');
          strip([[xf + s(y0), xf + s(y1)], [2.0, 2.0]], 'bumperF'); }
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.84, -0.2, XQ - 0.03, XS]) LQ.side([[x - 0.006, 0.44], [x + 0.006, 0.44], [x + 0.006, 0.995], [x - 0.006, 0.995]], D, null, 0.005);
        for (const [xa, xb] of [[1.665, 2.15], [-2.15, -1.725]]) LQ.side([[xa, 0.614], [xb, 0.614], [xb, 0.626], [xa, 0.626]], D, null, 0.005);
        { // (winter: road salt and slush dried on the sills between the arches, its top edge ragged; docs/promet-sev.md)
          const SALT = [0.66, 0.64, 0.6], xa = -0.91, xb = 0.85, y0 = 0.3, N = 9, top = [];
          for (let i = 0; i <= N; i++) top.push([xb - (xb - xa) * i / N, y0 + 0.04 + (i % 2 ? 0.016 : 0) + (i % 3 ? 0 : 0.01)]);
          LQ.side([[xa, y0], [xb, y0]].concat(top), SALT, null, 0.004); }
        const HX = [-0.05, -0.38];
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const x of HX) K.rect(x, 0.95, sd * (L.prop(x, 'w') + 0.004), x > -0.2 ? 0.13 : 0.2, 0.03, B, { dir: fz(sd), host: x > -0.2 ? (sd < 0 ? 'doorL' : 'doorR') : 'body' }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.6 + Math.cos(i * Math.PI / 3) * 0.05, 0.86 + Math.sin(i * Math.PI / 3) * 0.05, -(L.prop(-1.6, 'w') + 0.004)]).reverse(), D, { host: 'body' }));
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 10, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.06;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CL, [0, 0, sd]); } }, { part: 'body' });
        }
        const HL = { x: 2.104, y: 0.82, z: 0.55, w: 0.28, h: 0.15 };
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z0 = sd * HL.z;
          K.headLamp(HL.x, HL.y, z0, 0.08, { shape: 'rect', w: HL.w, h: HL.h, ring: B, host: hz });
          for (const dz of [-0.065, 0.065]) {
            K.discX(HL.x + 0.0055, HL.y, z0 + dz, Math.min(0.05, HL.h * 0.42), 8, [0.7, 0.72, 0.76], 1, { host: hz });
            K.discX(HL.x + 0.0065, HL.y, z0 + dz, 0.018, 6, [1, 0.99, 0.94], 1, { host: hz }); } }
          if (VAR === 'B') K.rect(2.099, 0.86, 0, 0.78, 0.018, [0.96, 0.97, 1], { part: 'body' }); });
        K.deli('maska', () => {
          const x = (y) => 2.105 - (y - 0.644) * 0.0449, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the grille or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 13; i++) face(q(0.594 + i * 0.0291, 0.594 + (i + 1) * 0.0291, 0.525, -0.035), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.594, 0.515], [0.594, 0.745], [0.968, 0.75], [0.972, 0.515]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the grille: a part of its own, off in a head-on knock)
            K.grille(2.11, 0.82, 0, 0.74, 0.16, { slats: 4 });
            K.rect(2.11, 0.82, 0, 0.74, 0.16, [0.14, 0.14, 0.15], { dir: '-x', inner: true });   // (its back, seen when it lies face down)
          });
        });
        K.part('bumperF', () => {
          K.grille(2.153, 0.42, 0, 1.0, 0.1, { slats: 2 });
          K.rect(2.154, 0.535, 0, 0.34, 0.1, WH);
          for (const sd of [-1, 1]) { K.discX(2.153, 0.42, sd * 0.64, 0.045, 8, [0.06, 0.06, 0.065], 1); K.discX(2.155, 0.42, sd * 0.64, 0.03, 8, [0.92, 0.92, 0.88], 1); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.153, 0.555, sd * 0.6, 0.14, 0.04, AMB, { part: 'bumperF' });
          K.rect(1.6, 0.86, sd * (L.prop(1.6, 'w') + 0.003), 0.07, 0.026, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.09, 0.3, 0, 0.13, 0.05, 1.5, 0, SK, null, false, { part: 'bumperF' }); K.box(-2.09, 0.31, 0, 0.13, 0.05, 1.45, 0, SK, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {   // (winter: a slim LED driving-light bar before the lower intake, Finnish fashion; docs/promet-sev.md)
          K.box(2.178, 0.42, 0, 0.03, 0.045, 0.7, 0, B, null, false, { part: 'bumperF' });
          K.rect(2.1935, 0.42, 0, 0.66, 0.022, [0.97, 0.98, 1], { part: 'bumperF' }); });
        for (const z of [-0.36, 0.27]) K.bar([1.35, L.topY(1.35, z - 0.27) + 0.012, z - 0.27], [1.29, L.topY(1.29, z + 0.27) + 0.012, z + 0.27], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.02, 1.2, sd * 0.98, { col: B, w: 0.12, h: 0.2, d: 0.17, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => { for (const x of [-1.3, -0.45]) LD.top([[x - 0.03, -0.62], [x + 0.03, -0.62], [x + 0.03, 0.62], [x - 0.03, 0.62]], K.shade(P, 0.88), 0.005); }); K.deli('stresna_zajemalka', () => {}); });
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -2.08, W = 0.68, f = 0.14, o = 0.04, k = 0.018, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, -0.3, 0.3, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.28, 0.011, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.94, 1.9, -0.6], [-1.94, 1.9, 0.6]] });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * TL.z;
          K.tailLamp(RX + 0.02, TL.y, z, TL.w, TL.h, { host: tp });
          K.rect(RX, TL.y, z, TL.w - 0.004, TL.h - 0.004, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          if (VAR === 'A') { K.rect(RX + 0.001, TL.y - TL.h * 0.3, z, TL.w - 0.005, 0.07, AMB, { dir: '-x', host: tp });
            K.rect(RX + 0.001, TL.y + TL.h * 0.32, z, TL.w - 0.005, 0.06, [0.94, 0.94, 0.92], { dir: '-x', host: tp });
            for (const y of [TL.y - 0.02, TL.y + 0.08]) K.rect(RX - 0.005, y, z, TL.w, 0.008, [0.26, 0.03, 0.03], { dir: '-x', host: tp }); }
          else { K.rect(RX + 0.001, TL.y, z - sd * TL.w * 0.36, 0.07, TL.h - 0.005, AMB, { dir: '-x', host: tp });
            for (const y of [TL.y - 0.015, TL.y + 0.015]) K.rect(RX - 0.005, y, z, TL.w, 0.008, [0.26, 0.03, 0.03], { dir: '-x', host: tp }); }
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(RX, 1.08, 0, 0.3, 0.07, B, { dir: '-x' }); K.rect(RX - 0.001, 1.75, 0, 0.36, 0.03, [0.5, 0.05, 0.05], { dir: '-x' }); }));
        K.box(RX - 0.003, 0.76, 0, 0.006, 0.11, 0.34, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([RX - 0.004, 1.27, 0], n ? [RX - 0.004, 1.276, 0.4] : [RX - 0.03, 1.62, 0.4], 0.01, B, { n: 4, part: 'wiperRear' })));
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-2.154, 0.45, sd * 0.6, 0.14, 0.04, RED, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.17, 0.33, -0.5, 0.035, 0.22, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.7, 0.4);
          K.box(-1.7, y0 - 0.004, 0.4, 0.06, 0.022, 0.026, 0, B, null, true);
          K.bar([-1.7, y0 + 0.012, 0.4], [-1.97, y0 + 0.13, 0.4], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.1, -1.725, 0.78, 0.34], [-1.725, -0.935, 0.635, 0.3], [-0.935, 0.875, 0.82, 0.266], [0.875, 1.665, 0.635, 0.29], [1.665, 2.1, 0.76, 0.34]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.34, 1.135, -0.72], [1.34, 1.135, 0.72]);
        K.hinge('trunk', [-2.085, 1.85, -0.6], [-2.085, 1.85, 0.6]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.83, 0.45, sd * 0.89], [0.83, 1.05, sd * 0.89]);
        if (K.hi) {
          const CH = K.chrome;
          if (!vrata) for (const sd of [-1, 1]) for (const x of HX) K.box(x, 0.921, sd * (L.prop(x, 'w') + 0.011), 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: x > -0.2 ? (sd < 0 ? 'doorL' : 'doorR') : 'body' });
          for (const sd of [-1, 1]) LD.top([[0.91, sd * 0.75], [2.07, sd * 0.71], [2.07, sd * 0.717], [0.91, sd * 0.757]], D, 0.004);
          LQ.side([[XS, 0.44], [0.84, 0.44], [0.84, 0.447], [XS, 0.447]], D, null, 0.005);
          K.rect(RX - 0.002, 0.66, 0, 1.3, 0.006, D, { dir: '-x', host: 'trunk' });
          LQ.band([[XQ, 0.07], [1.1, 0.07], [1.1, 0.085], [XQ, 0.085]], CH, null, 0.01);
          for (const [x, y, dir, host, w, h] of [[2.1545, 0.535, 1, 'bumperF', 0.34, 0.1], [RX - 0.006, 0.815, -1, 'plate', 0.34, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        const SX = 1.17, SY = 1.15, SZ = 1.22, X = (x) => 1.25 + (x - 0.825) * SX, Y = (y) => 0.42 + (y - 0.217) * SY, Z = (z) => z * SZ, Q = ([x, y, z]) => [X(x), Y(y), Z(z)];
        if (K.hi) K.driver(X(-0.27), Y(1.1), Z(-0.31), { inner: true, r: 0.12, lean: 0.25, hands: [X(0.24), Y(0.95), 0.18], feet: [X(0.6), Y(0.3), 0.13], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.2, 0.22, 0.26], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const fq = (pts, col, out, o) => face(pts.map(Q), col, out, o), bx = (x, y, z, lx, h, w, c1, c2, o) => K.box(X(x), Y(y), Z(z), lx * SX, h * SY, w * SZ, 0, c1, c2, true, o);
          K.face([[-1.52, 0.217, 0.65], [0.68, 0.217, 0.65], [0.68, 0.217, -0.65], [-1.52, 0.217, -0.65]].map(Q), CARP, IN);
          bx(0.05, 0.215, 0, 1.0, 0.11, 0.24, CARP, CARP, IN);
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => Q([x, y, z]));
          K.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31;
          bx(0.5, 0.835, DZ, 0.16, 0.07, 0.34, PL, PL, IN);
          K.face([[0.42, 0.905, DZ - 0.17], [0.42, 0.905, DZ + 0.17], [0.58, 0.905, DZ + 0.17], [0.58, 0.905, DZ - 0.17]].map(Q), PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = Z(DZ + dz), r = 0.052, x = X(0.418), y = Y(0.79);
            K.discX(x, y, z, r + 0.008, K.hi ? 10 : 8, [0.6, 0.61, 0.64], -1, IN); K.discX(x - 0.002, y, z, r, K.hi ? 10 : 8, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a), xx = x - 0.0035;
              face([[xx, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [xx, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [xx, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [xx, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[x - 0.004, y - 0.004, z - 0.003], [x - 0.004, y + 0.004, z + 0.003], [x - 0.004, y + 0.036, z + (dz < 0 ? 0.024 : -0.015)]], [0.85, 0.12, 0.08], BK, IN); }
          bx(0.44, 0.6, 0, 0.06, 0.2, 0.26, PL2, PL2, IN);
          for (const dz of [-0.065, 0.065]) { fq([[0.408, 0.745, dz - 0.05], [0.408, 0.745, dz + 0.05], [0.408, 0.79, dz + 0.05], [0.408, 0.79, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) fq([[0.406, y, dz - 0.048], [0.406, y, dz + 0.048], [0.406, y + 0.004, dz + 0.048], [0.406, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          fq([[0.408, 0.67, -0.1], [0.408, 0.67, 0.1], [0.408, 0.72, 0.1], [0.408, 0.72, -0.1]], BLK, BK, IN);
          fq([[0.406, 0.687, -0.06], [0.406, 0.687, 0.03], [0.406, 0.705, 0.03], [0.406, 0.705, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(X(0.407), Y(0.696), Z(dz), 0.012, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(X(0.41), Y(0.63), Z(dz), 0.02, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(X(0.417), Y(0.78), Z(sd * 0.56), 0.045, 8, PL3, -1, IN); K.discX(X(0.415), Y(0.78), Z(sd * 0.56), 0.034, 8, [0.03, 0.03, 0.035], -1, IN); }
          fq([[0.428, 0.64, 0.17], [0.428, 0.64, 0.46], [0.418, 0.72, 0.46], [0.418, 0.72, 0.17]], PL2, BK, IN);
          fq([[0.42, 0.7, 0.28], [0.42, 0.7, 0.35], [0.419, 0.708, 0.35], [0.419, 0.708, 0.28]], BLK, BK, IN);
          { const C = Q([0.29, 0.95, DZ]), ax = [0.6, -0.8], R = 0.18, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: K.hi ? 8 : 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), Q([0.47, 0.81, DZ]), 0.03, PL, inn({ n: K.hi ? 6 : 4 })); }
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.22;
            bx(x0, 0.32, z, 0.46, 0.13, 0.4, SEAT2, SEAT, IN);
            for (const s2 of [-1, 1]) bx(x0 - 0.02, 0.4, z + s2 * 0.205, 0.44, 0.1, 0.06, SEAT2, SEAT2, IN);
            K.plate([[x0 - 0.25, 0.47, z - 0.18], [x0 - 0.25, 0.47, z + 0.18], [x0 - 0.38, 1.08, z + 0.162], [x0 - 0.38, 1.08, z - 0.162]].map(Q), 0.1, SEAT, IN);
            if (K.hi) for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.5, z + s2 * 0.2], [x0 - 0.3, 0.52, z + s2 * 0.2], [x0 - 0.4, 0.98, z + s2 * 0.19], [x0 - 0.32, 0.98, z + s2 * 0.19]].map(Q), 0.07, SEAT2, IN);
            K.plate([[x0 - 0.37, 1.0, z - 0.11], [x0 - 0.37, 1.0, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]].map(Q), 0.08, SEAT2, IN);
            K.bar(Q([x0 - 0.33, 1.03, z + sd * 0.17]), Q([x0 + 0.08, 0.5, z - sd * 0.12]), 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.box(-0.52, 0.3, 0, 0.03, 1.52, 1.6, 0, PL2, null, true, IN);
          K.face([[-0.54, 0.34, 0.8], [-0.54, 0.34, -0.8], [-2.08, 0.34, -0.8], [-2.08, 0.34, 0.8]], PL, IN);
          bx(0.18, 0.32, 0, 0.32, 0.1, 0.2, PL2, PL, IN);
          K.cyl(Q([0.2, 0.42, 0]), Q([0.2, 0.46, 0]), 0.05, PL, inn({ n: 5, r2: 0.022 }));
          K.bar(Q([0.2, 0.44, 0]), Q([0.17, 0.6, 0]), 0.009, [0.5, 0.5, 0.52], inn());
          K.box(X(0.168), Y(0.595), 0, 0.045, 0.045, 0.045, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          bx(-0.12, 0.27, 0, 0.32, 0.06, 0.1, PL, PL, IN);
          K.bar(Q([0.0, 0.34, 0]), Q([-0.25, 0.42, 0]), 0.015, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) fq([[0.6, 0.3, DZ + dz - 0.03], [0.6, 0.3, DZ + dz + 0.03], [0.62, 0.38, DZ + dz + 0.03], [0.62, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.83, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.32, 0.79, z, 0.98, 0.35, PL, Object.assign({ dir }, oo));
            K.rect(0.27, 0.82, z - sd * 0.002, 0.76, 0.14, SEAT, Object.assign({ dir }, oo));
            K.box(0.24, 0.71, z - sd * 0.03, 0.52, 0.055, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.62, 0.89, z - sd * 0.003, 0.1, 0.035, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.56, 0.5, z - sd * 0.003, 0.16, 0.14, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([0.0, 0.8, z - sd * 0.004], [0.06, 0.76, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); } }
        for (const sd of [-1, 1]) {
          K.bar([-0.22, 1.0, sd * 0.84], [-0.22, 1.84, sd * 0.8], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        const N = (x) => 0.875 + (x - 0.825) * 1.434, NY = (y) => 0.26 + (y - 0.186) * 1.1;
        K.engine(N(1.24), NY(0.3), 0, { l: 0.5, w: 0.74, h: 0.42 });
        K.box(N(1.24), NY(0.69), 0, 0.36, 0.05, 0.5, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(N(0.98), NY(0.42), 0.54, 0.24, 0.19, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([N(1.0), NY(0.56), -0.53], [N(1.0), NY(0.7), -0.53], 0.1, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.27, NY(0.5), sd * 0.69, 0.12, 0.33, 0.12, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(N(0.92), NY(0.6), -0.25, 0.07, 0.11, 0.07, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.93, 0.46, 0, 1.59, 0.33, K.shade(P, 0.62), od('x'));
          K.box(1.986, 0.35, 0, 0.05, 0.45, 1.05, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.43, 0.52, 0.61, 0.7]) K.rect(2.0125, y, 0, 1.0, 0.018, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.966, 0.465, sd * 0.79, 0.08, 0.36, K.shade(P, 0.8), od('x'));
            K.rect(1.83, 0.455, sd * 0.83, 0.33, 0.36, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.95, 0.462, sd * 0.49, 0.16, 0.1, ST, od('y')); }
          K.rect(1.965, 0.303, 0, 1.59, 0.06, ST, od('x'));
          K.box(2.07, 0.36, 0, 0.05, 0.11, 1.5, 0, ST, null, true, o);
          K.rect(-2.07, 0.47, 0, 1.59, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.09, 0.37, 0, 0.05, 0.11, 1.5, 0, ST, null, true, o); }
        { const A = [0.85, 1.11, 0], E = [0.565, 1.015, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.85, 1.11, sd * 0.31], C = [0.84, 1.065, sd * 0.82], D = [0.565, 1.015, sd * 0.82], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
