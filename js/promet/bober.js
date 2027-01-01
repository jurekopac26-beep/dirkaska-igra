/* Prometno vozilo 'bober' (Promet sev, docs/promet-sev.md) — BOBER: majhen crossover s petimi vrati, 4.3 m, v prometu na
   severnoevropskih progah; uporabnik ga ne izbere. Razred in mere kot najpogostejsi mali crossoverji svedskega in finskega trga
   (4.3 m, medosje 2.6 m, 1.8 m siroko, 1.57 m visoko), oblika svoja: dvignjen prag, plasticne obrobe lokov, brez znamk, logotipov
   in napisov. Zimski videz (sever: zima, viri v docs/promet-sev.md): LED letev pred spodnjo odprtino, sol in umazanija na pragovih.
   Osnova: ocelot.js (isti risar v metrih, raztegnjen na 4.3 x 1.8 m: osi v istem razmerju). Podrobnost in skoda kot KOLIBRI. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'bober', name: 'BOBER', cat: 'mali', ord: 144, traffic: 'sev',
    colors: [0xe8eae6, 0xb4bcc4, 0x9cc0d8, 0xc8642e],   // (bela, svetlo siva, ledeno modra, bakreno oranzna; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Majhen crossover v prometu Severne Evrope.',
    phys: { mass: 1320, a: 1.2647, b: 1.3355, kI: 0.95, kw: 85, redline: 6300, idle: 800, gears: [3.55, 1.95, 1.28, 0.97, 0.78], final: 4.07, rw: 0.33, cDrag: 0.36, len: 4.3, wid: 1.8, steerMax: 0.64,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.66, kv: 2.1, rmin: 3.8 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 3, grip: 5, weight: 7, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.23, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.95, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.07, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.07, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.45, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.45, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i3', hz: 1.15, turbo: 0.5, loud: 0.7 },
    partNames: { spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.62, y0: 0.21, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.45, h: 0.05, lx: -0.92, lz: 0, f: 0.97 },
        // (the head lamps parts of their own: a hit on their corner knocks one out of the lamp face; the tail lamps out of the rear
        // corners; the number plate and the rear wiper on the tailgate (on: they turn and go with it); the front wipers on the cowl; the
        // aerial on the roof's right rear)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.99, lz: -0.67, f: 0.44 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.99, lz: 0.67, f: 0.44 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.98, lz: -0.76, f: 0.5 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.98, lz: 0.76, f: 0.5 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.386, h: 0.05, lx: 0.987, lz: 0, y: 0.74 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.18, h: 0.02, lx: 1.002, lz: 0, y: 0.55 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, f: 0.42, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.96, lz: 0.2, f: 0.67, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.41, lz: -0.05, f: 0.62 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.78, lz: 0.45, f: 1.0 },
      },
      over: { hood: { lx: 0.68, y: 1.03 }, trunk: { lx: -0.98, y: 1.1 }, doorL: { lx: 0.13, y: 0.98 }, doorR: { lx: 0.13, y: 0.98 },
        mirrorL: { lx: 0.34, y: 1.12 }, mirrorR: { lx: 0.34, y: 1.12 } },
    },
    look: {
      hi: true,
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1850 },   // (outer: the stretched shell, the winter bar, the salt; its cabin as KOLIBRI's: the inner block drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 4.25, wid: 1.79, door: [0.84, -0.3], bumpY: [0.6, 0.62],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.12, 0.845, 0.36, 0.6, 0.77, 0.615, 0.004, 'b', 0.1],        // the rear bumper's face (the cap)
          [-2.095, 0.86, 0.33, 0.62, 0.785, 0.635, 0.006, 'b', 0.1],          // its top: the tailgate's lower panel from here, the lamp corners beside it
          [-2.085, 0.865, 0.31, 1.04, 0.78, 1.06, 0.01, 'gr', 0.1],           // the rear window's foot
          [-1.93, 0.875, 0.26, 1.07, 0.735, 1.545, 0.04, 'r', 0.08],          // the roof's rear edge (the spoiler over it)
          [-1.62, 0.885, 0.22, 1.065, 0.755, 1.57, 0.045, 'r', 0.11],         // the D-pillar's front: the quarter window from here
          [0.12, 0.895, 0.21, 1.04, 0.775, 1.575, 0.045, 'gf', 0.12],         // the windscreen's top
          [0.865, 0.895, 0.21, 1.02, 0.84, 1.06, 0.045, 'b', 0.12],           // its base (the cowl, on the front arch's rear end): the bonnet
          [2.03, 0.875, 0.23, 0.94, 0.79, 0.96, 0.02, 'b', 0.1],              // the bonnet's front edge
          [2.085, 0.86, 0.27, 0.93, 0.77, 0.945, 0.01, 'b', 0.1],             // the lamp face's top
          [2.11, 0.85, 0.3, 0.6, 0.755, 0.615, 0.004, 'b', 0.1],              // its foot: the front bumper's top
          [2.125, 0.835, 0.32, 0.58, 0.72, 0.595, 0.002, 'b', 0.1]],          // the bumper's face (the cap)
        // (yb + tuck = 0.33, the hubs' height, by both axles: the arches' ends 0.865 / 1.635, -1.705 / -0.935)
        eye: { x: -0.3, y: 1.305, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 5, w: 0.2, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.78], cap: [0.26, 0.26, 0.28], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.84, XD1 = -0.3, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.45, 1.2], y: [0.8, 1.3], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.36, 1.6], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.085, 2.11], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.085, 2.11], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.635, 2.6], bands: ['tuck', 'side'], y: [-1, 0.6] }, { part: 'bumperF', x: [2.11, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.6, -1.705], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperR', x: [-2.6, -2.095], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.11], bands: ['tuck', 'side', 'window'], y: [-1, 1.1], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.085, 2.11], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.13, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.6], side: s });   // (the rear door and quarter: the body's)
        R.push({ part: 'hood', x: [0.865, 2.085], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.6, -1.93], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], CL = [0.14, 0.14, 0.15], AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), DR = [0.26, 0.03, 0.03], SIL = [0.62, 0.63, 0.65];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const fx = (y) => 2.085 + (0.945 - y) / 0.33 * 0.025 + 0.007;   // (just in front of the lamp face at y)
        const rx = (y) => -2.095 + (y - 0.635) / 0.425 * 0.01 - 0.006;   // (just behind the tailgate's lower panel at y)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint; the sills and the arches' tuck black (the cladding), the side glass from the D-pillar to the A-pillar, the
        //      windscreen and the tailgate's window glass; option A the D-pillars black (the roof floats) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.x > XA && at.x < XB ? CL : B;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.84 ? G : P;
            if (kind === 'r') return k === 4 ? G : B;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // (LQ: the side's and the glasshouse's lines as flat faces, as LD.side / LD.band take them, cut at the sections, the doors' cuts and
        //  the polygon's own corners; LD lays them round the arches and the panels at ~60-100 triangles a line, these ~4 a span)
        const LQ = (() => { const DR = [[-0.3, 0.84, -9, 'door']], XS = L.secs.map(q => q.x);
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
        // ---- the glasshouse: black frames round the side glass (along the belt, under the roof's edge), the B- and C-pillars black (the
        //      C-pillar between the rear door's glass and the quarter window), the A-pillar's foot in paint ----
        const XQ = -1.64;
        LQ.band([[XQ, 0], [0.84, 0], [0.84, 0.05], [XQ, 0.05]], B, null, 0.009);
        LQ.band([[XQ, 0.92], [0.12, 0.92], [0.12, 0.975], [-0.6, 0.975], [XQ, 1]], B, null, 0.009);
        LQ.band([[-0.36, 0], [-0.24, 0], [-0.24, 0.975], [-0.36, 0.975]], B, null, 0.009);
        LQ.band([[-1.16, 0], [-1.06, 0], [-1.06, 0.975], [-1.16, 0.975]], B, null, 0.009);
        LQ.band([[XQ, 0], [-1.58, 0], [-1.58, 1], [XQ, 1]], B, null, 0.009);
        LQ.band([[0.17, 0.86], [0.84, 0.04], [0.84, 1], [0.12, 1]], P, null, 0.01);
        // ---- the roof's edges rounded (a bead in paint down to the cowl); the cowl's black scuttle panel ----
        for (const sd of [-1, 1]) {
          const path = [-1.9, 0.12, 0.84].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.86, -0.78], [0.905, -0.82], [0.905, 0.82], [0.86, 0.78]], B, 0.006);
        // ---- the side: the black cladding along the sills between the arches, the shut lines, the repeaters, the fuel cap ----
        K.deli('crte', () => {}, () => LQ.side([[-0.935, 0.36], [0.865, 0.36], [0.865, 0.47], [-0.935, 0.47]], CL, null, 0.006));
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.84, -0.3, -1.1]) LQ.side([[x - 0.006, 0.47], [x + 0.006, 0.47], [x + 0.006, 1.03], [x - 0.006, 1.03]], D, null, 0.005);
        for (const [xa, xb] of [[1.635, 2.11], [-2.095, -1.705]]) LQ.side([[xa, 0.6], [xb, 0.6], [xb, 0.612], [xa, 0.612]], D, null, 0.005);   // (the bumpers' joints)
        { // (winter: road salt and slush dried on the sills between the arches, its top edge ragged; docs/promet-sev.md)
          const SALT = [0.66, 0.64, 0.6], xa = -0.92, xb = 0.85, y0 = 0.27, N = 9, top = [];
          for (let i = 0; i <= N; i++) top.push([xb - (xb - xa) * i / N, y0 + 0.04 + (i % 2 ? 0.016 : 0) + (i % 3 ? 0 : 0.01)]);
          LQ.side([[xa, y0], [xb, y0]].concat(top), SALT, null, 0.004); }
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.12, 0.97, sd * 0.9, 0.13, 0.028, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.45 + Math.cos(i * Math.PI / 3) * 0.05, 0.92 + Math.sin(i * Math.PI / 3) * 0.05, L.prop(-1.45, 'w') + 0.003]), D, { host: 'body' }));
        // ---- the wheel arches' cladding: a broad black band round each arch's rim, just off the side (one primitive each, the body's) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 10, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.075;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CL, [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: the head lamps (parts of their own) on the tall lamp face, the grille between them (the body's) ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; drawn only once a part hangs loose or is off)
        { const HOLE = { part: 'body', inner: true, sub: 'hole' }, x = (y) => 2.11 - (y - 0.615) * 0.0758;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          for (let i = 0; i < 9; i++) face(q(0.565 + i * 0.0409, 0.565 + (i + 1) * 0.0409, 0.46, -0.035), i % 2 ? [0.3, 0.31, 0.34] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.565, 0.45], [0.565, 0.82], [0.933, 0.83], [0.933, 0.45]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.6;
          {   // (slim lamps high on the face's corners, a bowl and a bulb at each end)
            K.headLamp(fx(0.87), 0.87, z, 0.06, { shape: 'rect', w: 0.3, h: 0.07, ring: B, host: hz });
            K.rect(fx(0.87) - 0.004, 0.87, z, 0.32, 0.08, [0.05, 0.05, 0.055], { host: hz });
            for (const dz of [-0.08, 0.08]) K.discX(fx(0.87) + 0.004, 0.87, z + dz, 0.025, 6, [1, 0.99, 0.94], 1, { host: hz });
          } } });
        K.deli('maska', () => K.part('grille', () => {
          K.grille(fx(0.74), 0.74, 0, 0.92, 0.2, { slats: 3 }); K.rect(fx(0.88), 0.88, 0, 0.6, 0.022, [0.92, 0.9, 0.84]);   // (the grille, the light bar between the lamps over it)
        }));
        K.rect(fx(0.74) + 0.0006, 0.74, 0, 0.883, 0.184, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper: the intake, the plate, the silver skid plate under it; the fog lamps / indicators, the repeaters ----
        K.part('bumperF', () => {
          K.grille(2.128, 0.44, 0, 0.82, 0.12, { slats: 2 });
          K.rect(2.129, 0.55, 0, 0.36, 0.08, WH, { part: 'plateF' }); K.rect(2.128, 0.55, 0, 0.36, 0.08, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          K.box(2.07, 0.33, 0, 0.1, 0.05, 0.9, 0, SIL, null, false);
          for (const sd of [-1, 1]) K.rect(2.129, 0.44, sd * 0.62, 0.16, 0.07, [0.85, 0.86, 0.88]);   // (the low lamps' lenses in the bumper's corners)
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.129, 0.5, sd * 0.62, 0.14, 0.035, AMB, { part: 'bumperF' });
          K.rect(1.75, 0.98, sd * (L.prop(1.75, 'w') + 0.003), 0.06, 0.024, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.04, 0.3, 0, 0.13, 0.05, 1.5, 0, B, null, false, { part: 'bumperF' }); K.box(-2.06, 0.34, 0, 0.12, 0.05, 1.5, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {   // (winter: a slim LED driving-light bar before the lower intake, Finnish fashion; docs/promet-sev.md)
          K.box(2.153, 0.42, 0, 0.03, 0.045, 0.7, 0, B, null, false, { part: 'bumperF' });
          K.rect(2.1685, 0.42, 0, 0.66, 0.022, [0.97, 0.98, 1], { part: 'bumperF' }); });
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.36, 0.26]) K.bar([0.9, L.topY(0.9, z - 0.26) + 0.012, z - 0.26], [0.85, L.topY(0.85, z + 0.26) + 0.012, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black; B in paint) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.74, 1.13, sd * 0.97, { col: B, w: 0.12, h: 0.1, d: 0.15, crack: 1 }); });
        // ---- the roof: the rails along its edges (A and C), the sunroof's and scoop's mounts (stock: neither) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {});
          for (const sd of [-1, 1]) { const z = sd * 0.66, ya = L.topY(-1.75, z), yb = L.topY(-0.05, z);
            K.bar([-1.75, ya + 0.05, z], [-0.05, yb + 0.05, z], 0.016, SIL, { n: 4 });
            for (const [x, y] of [[-1.75, ya], [-0.05, yb]]) K.box(x, y - 0.01, z, 0.08, 0.07, 0.03, 0, B, null, true); } });
        // ---- the roof spoiler: a lip on the roof's rear edge over the tailgate's window, the high brake lamp in its trailing face ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.93, W = 0.735, f = 0.18, o = 0.07, k = 0.024, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, -0.3, 0.3, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.3, 0.011, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.75, 1.6, -0.5], [-1.75, 1.6, 0.5]] });
        // ---- the tail: the lamps on the rear corners (parts of their own: the lit lens, its dark copy behind it, the amber), the tailgate's
        //      garnish between them; the number plate and the wiper on the tailgate (parts of their own) ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          { const y = 0.95, z = sd * 0.66;   // (slim and wide, the rear's widest line)
            K.tailLamp(rx(y), y, z, 0.32, 0.09, { host: tp });
            K.rect(rx(y) + 0.003, y, z, 0.316, 0.086, DR, { dir: '-x', host: tp });
            K.rect(rx(y) - 0.002, y - 0.03, z + sd * 0.1, 0.1, 0.022, AMB, { dir: '-x', host: tp });
          } } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(rx(0.95), 0.95, 0, 0.98, 0.03, DR, { dir: '-x' }); }));
        K.box(rx(0.8) - 0.004, 0.745, 0, 0.006, 0.11, 0.34, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-2.092, 1.07, 0], n ? [-2.092, 1.075, 0.34] : [-2.035, 1.35, 0.34], 0.01, B, { n: 4, part: 'wiperRear' })));
        // ---- the rear bumper: the reflectors, the silver skid plate; the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-2.124, 0.5, sd * 0.66, 0.14, 0.04, RED, { dir: '-x' });
          K.rect(-2.124, 0.42, 0, 0.9, 0.06, SIL, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.12, 0.36, -0.5, 0.032, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a short whip on the roof's right rear ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.6, 0.4);
          K.box(-1.6, y0 - 0.004, 0.4, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.6, y0 + 0.012, 0.4], [-1.85, 1.68, 0.4], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed between the wheels over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.08, -1.705, 0.82, 0.33], [-1.705, -0.935, 0.62, 0.23], [-0.935, 0.865, 0.82, 0.215], [0.865, 1.635, 0.62, 0.23], [1.635, 2.1, 0.8, 0.31]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.9, 1.08, -0.75], [0.9, 1.08, 0.75]);
        K.hinge('trunk', [-1.94, 1.54, -0.6], [-1.94, 1.54, 0.6]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.83, 0.5, sd * 0.89], [0.83, 1.0, sd * 0.89]);
        // ---- Visoki: a generic badge (a chrome hexagon, a dark field, a chevron) on the grille and the tailgate; the handles' grips; the
        //      bonnet's shut lines; the plates framed, dark bars for their characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.036, 6, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.028, 6, D, sg, o);
            face([[x + sg * 0.002, y + 0.018, 0], [x + sg * 0.002, y - 0.013, -0.017], [x + sg * 0.002, y - 0.013, 0.017]], CH, [sg, 0, 0], o); };
          badge(fx(0.78) + 0.006, 0.82, 1, 'body'); badge(rx(1.0) - 0.002, 1.0, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.12, 0.962, sd * 0.907, 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) K.rect(-1.0, 0.97, sd * 0.9, 0.11, 0.026, B, { dir: fz(sd), host: 'body' });   // (the rear door's handle)
          for (const sd of [-1, 1]) LD.top([[0.9, sd * 0.8], [2.02, sd * 0.765], [2.02, sd * 0.772], [0.9, sd * 0.807]], D, 0.004);
          for (const [x, y, dir, host, w, h] of [[2.129, 0.55, 1, 'plateF', 0.34, 0.08], [rx(0.8) - 0.01, 0.8, -1, 'plate', 0.32, 0.1]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.25, 1.235, -0.37, { inner: true, r: 0.12, lean: 0.25, hands: [0.3, 1.085, 0.15], feet: [0.66, 0.435, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        // ---- inside (the inner block): the cabin; the B- and D-pillars' posts; the engine across the bay, the radiator behind the grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.34, 0.33], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          K.face([[-1.95, 0.352, 0.78], [0.75, 0.352, 0.78], [0.75, 0.352, -0.78], [-1.95, 0.352, -0.78]], CARP, IN);
          K.box(0.1, 0.35, 0, 1.0, 0.1, 0.26, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across; the binnacle over the two dials on the driver's side, the vents, the radio, the heater's knobs,
          // the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.86, 1.02], [0.62, 0.98], [0.51, 0.955], [0.47, 0.875], [0.5, 0.735], [0.68, 0.695], [0.84, 0.755]].map(([x, y]) => [x, y, z]);
          K.skin([-0.8, -0.14, 0.14, 0.8].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.37;
          K.box(0.56, 0.97, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[0.48, 1.04, DZ - 0.17], [0.48, 1.04, DZ + 0.17], [0.64, 1.04, DZ + 0.17], [0.64, 1.04, DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048, yc = 0.925;
            K.discX(0.478, yc, z, r + 0.008, K.hi ? 10 : 8, [0.6, 0.61, 0.64], -1, IN); K.discX(0.476, yc, z, r, K.hi ? 10 : 8, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.4745, yc + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4745, yc + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4745, yc + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4745, yc + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.474, yc - 0.004, z - 0.003], [0.474, yc + 0.004, z + 0.003], [0.474, yc + 0.036, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.5, 0.735, 0, 0.06, 0.2, 0.28, 0, PL2, PL2, true, IN);
          for (const dz of [-0.07, 0.07]) { face([[0.468, 0.88, dz - 0.05], [0.468, 0.88, dz + 0.05], [0.468, 0.925, dz + 0.05], [0.468, 0.925, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.897, 0.911]) face([[0.466, y, dz - 0.048], [0.466, y, dz + 0.048], [0.466, y + 0.004, dz + 0.048], [0.466, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.468, 0.805, -0.1], [0.468, 0.805, 0.1], [0.468, 0.855, 0.1], [0.468, 0.855, -0.1]], BLK, BK, IN);
          face([[0.466, 0.822, -0.06], [0.466, 0.822, 0.03], [0.466, 0.84, 0.03], [0.466, 0.84, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.467, 0.831, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.47, 0.765, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.477, 0.915, sd * 0.66, 0.042, 8, PL3, -1, IN); K.discX(0.475, 0.915, sd * 0.66, 0.032, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.488, 0.775, 0.2], [0.488, 0.775, 0.55], [0.478, 0.855, 0.55], [0.478, 0.855, 0.2]], PL2, BK, IN);
          face([[0.48, 0.835, 0.33], [0.48, 0.835, 0.41], [0.479, 0.843, 0.41], [0.479, 0.843, 0.33]], BLK, BK, IN);
          // the steering wheel: a round rim, three spokes, the hub, the column
          { const C = [0.35, 1.085, DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: K.hi ? 8 : 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.53, 0.945, DZ], 0.028, PL, inn({ n: K.hi ? 6 : 4 })); }
          // the front seats: grey cloth, black bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.37, x0 = -0.2;
            K.box(x0, 0.455, z, 0.48, 0.13, 0.44, 0, SEAT2, SEAT, true, IN);
            if (K.hi) for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.535, z + s2 * 0.225, 0.46, 0.08, 0.05, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.26, 0.605, z - 0.2], [x0 - 0.26, 0.605, z + 0.2], [x0 - 0.39, 1.215, z + 0.18], [x0 - 0.39, 1.215, z - 0.18]], 0.09, SEAT, IN);
            if (K.hi) for (const s2 of [-1, 1]) K.plate([[x0 - 0.23, 0.635, z + s2 * 0.22], [x0 - 0.31, 0.655, z + s2 * 0.22], [x0 - 0.41, 1.115, z + s2 * 0.21], [x0 - 0.33, 1.115, z + s2 * 0.21]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.38, 1.135, z - 0.11], [x0 - 0.38, 1.135, z + 0.11], [x0 - 0.4, 1.255, z + 0.1], [x0 - 0.4, 1.255, z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.34, 1.165, z + sd * 0.18], [x0 + 0.08, 0.635, z - sd * 0.13], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the boot's cover
          K.box(-1.15, 0.435, 0, 0.44, 0.15, 1.2, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.36, 0.585, -0.6], [-1.36, 0.585, 0.6], [-1.46, 1.115, 0.59], [-1.46, 1.115, -0.59]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.45, 1.065, sd * 0.33 - 0.09], [-1.45, 1.065, sd * 0.33 + 0.09], [-1.47, 1.165, sd * 0.33 + 0.085], [-1.47, 1.165, sd * 0.33 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.5, 1.07, 0.76], [-1.5, 1.07, -0.76], [-2.05, 1.07, -0.74], [-2.05, 1.07, 0.74]], PL, IN);
          // the console: the gear lever (its gaiter, the knob), the hand brake; the pedals
          K.box(0.22, 0.455, 0, 0.32, 0.1, 0.22, 0, PL2, PL, true, IN);
          K.cyl([0.24, 0.555, 0], [0.24, 0.595, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.24, 0.575, 0], [0.21, 0.735, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.208, 0.73, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.1, 0.405, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.02, 0.475, 0], [-0.23, 0.555, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.66, 0.435, DZ + dz - 0.03], [0.66, 0.435, DZ + dz + 0.03], [0.68, 0.515, DZ + dz + 0.03], [0.68, 0.515, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each front door, going with it): an insert, the arm rest, the pull, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.81, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.27, 0.815, z, 0.95, 0.34, PL, Object.assign({ dir }, oo));
            K.rect(0.22, 0.835, z - sd * 0.002, 0.72, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.19, 0.735, z - sd * 0.03, 0.5, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.52, 0.895, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.49, 0.555, z - sd * 0.003, 0.15, 0.13, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and D-pillars' posts: a stripped shell's roof stands on them)
          K.bar([-0.3, 1.04, sd * 0.82], [-0.3, 1.5, sd * 0.7], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.75, 1.04, sd * 0.8], [-1.8, 1.49, sd * 0.66], 0.045, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.55, 0.42, 0, { l: 0.5, w: 0.75, h: 0.42 });
        K.box(1.55, 0.86, 0, 0.32, 0.05, 0.5, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.2, 0.58, 0.52, 0.22, 0.18, 0.15, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.25, 0.72, -0.52], [1.25, 0.86, -0.52], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.3, 0.62, sd * 0.68, 0.11, 0.32, 0.11, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.08, 0.78, -0.24, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once the bumper hangs or is off): the radiator's support panel, the radiator,
        //      the posts and the inner aprons, the crash bars front and rear, the rear panel ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.98, 0.47, 0, 1.56, 0.32, K.shade(P, 0.62), od('x'));
          K.box(2.02, 0.36, 0, 0.05, 0.44, 1.0, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.44, 0.52, 0.6, 0.68]) K.rect(2.0465, y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(2.01, 0.48, sd * 0.77, 0.07, 0.36, K.shade(P, 0.8), od('x'));
            K.rect(1.96, 0.47, sd * 0.8, 0.13, 0.36, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.99, 0.47, sd * 0.48, 0.14, 0.09, ST, od('y')); }
          K.rect(2.0, 0.32, 0, 1.56, 0.05, ST, od('x'));
          K.box(2.085, 0.36, 0, 0.05, 0.11, 1.46, 0, ST, null, true, o);
          K.rect(-2.03, 0.48, 0, 1.56, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.09, 0.38, 0, 0.05, 0.11, 1.46, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot under the cowl back over the dash ----
        { const A = [0.86, 1.1, 0], E = [0.6, 1.0, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [0.86, 1.1, sd * 0.3], C = [0.85, 1.06, sd * 0.82], D2 = [0.6, 1.0, sd * 0.82], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
