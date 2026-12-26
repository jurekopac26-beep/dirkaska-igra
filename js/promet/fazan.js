/* Prometno vozilo 'fazan' (Promet VAZ, docs/promet-vaz.md) — FAZAN: kompaktna limuzina s tremi prostori, 4.65 m, druga najpogostejša
   oblika osebnega avta v prometu Kitajske in Južne Koreje (limuzine in kombilimuzine 37 % kitajskega trga); uporabnik ga ne izbere. Mere
   kot tamkajšnja kompaktna limuzina (4.65 × 1.8 × 1.45 m), oblika svoja (deljeni žarometi, šesterokotna maska, kratek pokrov prtljažnika
   z robom spojlerja, zadnje luči na vogalih prtljažnika); brez znamk, logotipov in napisov. Lupina, kabina in škoda po predlogi TAKIN,
   znižana na limuzino: streha 1.45 m, zadnje steklo poševno do pokrova prtljažnika. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  const TL = { y: 0.8, z: 0.6, w: 0.22, h: 0.075 };
  PROMET_DEFS.push({
    id: 'fazan', name: 'FAZAN', cat: 'mali', ord: 143, traffic: 'vaz',
    colors: [0xeef0f0, 0xc4c8cc, 0xb2b6ba, 0xb0302c],
    drive: 'FF',
    desc: 'Kompaktna limuzina v prometu Vzhodne Azije.',
    phys: { mass: 1320, a: 1.373, b: 1.438, kI: 0.9, kw: 105, redline: 6200, idle: 800, gears: [3.6, 1.95, 1.3, 0.98, 0.8], final: 4.2, rw: 0.34, cDrag: 0.3, len: 4.65, wid: 1.8, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.5, kv: 2.1, rmin: 4.6 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 4, grip: 5, weight: 6, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.21, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.62, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.1, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.1, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.28, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.28, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.05, turbo: 0.6, loud: 0.7 },
    partNames: { spoiler: 'boot lip spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.45, y0: 0.26, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.45, h: 0.05, lx: -0.95, lz: 0, f: 0.58 },
        // (the head lamps parts of their own: a hit on their corner knocks one out of the lamp face)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.18, h: 0.08, lx: 0.98, lz: -0.62, f: 0.46 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.18, h: 0.08, lx: 0.98, lz: 0.62, f: 0.46 },
        // (the tail lamps likewise, out of the boot's corners; the number plate mounted on the boot lid (on: they
        // turn with it when it hangs open, go with it when it goes); the front wipers on the cowl; the aerial on the roof's right rear)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.98, lz: -TL.z / 0.9, f: (TL.y - 0.26) / 1.19 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.05, lx: -0.98, lz: TL.z / 0.9, f: (TL.y - 0.26) / 1.19 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.252, h: 0.05, lx: 0.979, lz: 0, y: 0.745 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: 1.001, lz: 0, y: 0.535 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.18, h: 0.02, lx: -0.98, lz: 0, f: 0.37, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.41, lz: -0.05, f: 0.6 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.2, h: 0.03, lx: -0.38, lz: 0.44, f: 1.0 },
      },
      // (where the look has them, a lost one flies off from there: the boot lid over the tail, the bonnet long and flat, the
      // mirrors at the door glass's front corner; the doors by their ranges' middles)
      over: { hood: { lx: 0.67, y: 0.9, h: 0.06 }, trunk: { lx: -0.88, y: 0.95 }, doorL: { lx: 0.15, y: 0.9 }, doorR: { lx: 0.15, y: 0.9 },
        mirrorL: { lx: 0.37, y: 1.0 }, mirrorR: { lx: 0.37, y: 1.0 } },
    },
    look: {
      hi: true,
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 4.3, wid: 1.8, door: [0.84, -0.2], bumpY: [0.62, 0.62],
        //       x       w      yb     ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.15, 0.84, 0.36, 0.6, 0.79, 0.62, 0.004, 'b', 0.1],         // the rear bumper's face (the cap)
          [-2.11, 0.865, 0.34, 0.61, 0.8, 0.64, 0.006, 'b', 0.1],             // its top: the boot's rear panel from here (the lamps on it)
          [-2.09, 0.87, 0.33, 0.9, 0.78, 0.93, 0.012, 'b', 0.1],              // the boot lid's rear edge (the lip spoiler on it)
          [-1.65, 0.88, 0.28, 0.92, 0.76, 0.95, 0.02, 'gr', 0.08],            // the rear window's foot: the boot lid's front edge
          [-1.0, 0.89, 0.26, 0.93, 0.66, 1.42, 0.045, 'r', 0.08],             // the roof's rear edge: the side glass from here
          [0.0, 0.895, 0.26, 0.93, 0.68, 1.45, 0.045, 'gf', 0.08],            // the windscreen's top
          [0.875, 0.895, 0.26, 0.92, 0.8, 0.98, 0.045, 'b', 0.08],            // its base (the cowl, on the front arch's rear end): the bonnet
          [2.0, 0.875, 0.27, 0.86, 0.76, 0.9, 0.015, 'b', 0.07],              // the bonnet's front edge
          [2.09, 0.86, 0.3, 0.85, 0.74, 0.88, 0.008, 'b', 0.1],               // the lamp face's top
          [2.105, 0.85, 0.32, 0.62, 0.72, 0.64, 0.004, 'b', 0.1],             // its foot: the front bumper's top
          [2.15, 0.835, 0.34, 0.6, 0.7, 0.62, 0.002, 'b', 0.1]],              // the bumper's face (the cap)
        // (yb + tuck = 0.34, the hubs' height, by both axles: the arches as TAKIN's. The C-pillar the side of the rear window's span, the
        // side glass from the roof's rear edge to the A-pillar; a low glasshouse, the boot a third box, the bonnet low and long)
        eye: { x: -0.4, y: 1.2, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 5, w: 0.215, seg: 32, segHi: 64, rim: [0.78, 0.79, 0.82], cap: [0.3, 0.3, 0.32], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.84, XD1 = -0.2, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.49, 1.24], y: [0.71, 1.24], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.36, 1.7], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.09, 2.105], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.09, 2.105], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.665, 2.4], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperF', x: [2.105, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.725], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperR', x: [-2.4, -2.11], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.105], bands: ['tuck', 'side', 'window'], y: [-1, 1.1], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [2.09, 2.105], bands: ['edge'], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [-2.15, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.75], side: s });
        R.push({ part: 'hood', x: [0.875, 2.09], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.4, -1.66], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const CL = [0.13, 0.13, 0.14], SK = [0.55, 0.56, 0.58];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        // a flat polygon facing out (its winding turned to the side out points to)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- the shell: paint; the side glass (from the D-pillar to the A-pillar), the sills a shade darker between the arches; the
        //      windscreen and the rear window the loft's top there, in glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.84 ? G : P;
            if (kind === 'r') return k === 4 ? G : P;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass, the B-pillar black, the rear door's frame black, the A-pillar's foot in
        //      paint; all at one height, the belt and the quarter window's rear frame 2 cm onto the D-pillar ----
        const XQ = -1.0;
        LD.band([[XQ, 0], [0.84, 0], [0.84, 0.06], [XQ, 0.06]], B, null, 0.009);                  // along the belt
        LD.band([[XQ, 0.915], [0.0, 0.915], [0.0, 0.975], [-0.45, 0.975], [XQ, 1]], B, null, 0.009);   // under the roof's edge
        LD.band([[-0.29, 0], [-0.18, 0], [-0.18, 0.975], [-0.29, 0.975]], B, null, 0.009);        // the B-pillar (split at the door's edge)
        LD.band([[-1.06, 0], [-0.99, 0], [-0.99, 0.975], [-1.06, 0.975]], B, null, 0.009);        // the rear door's rear frame (its shut line in it)
        LD.band([[XQ, 0], [-0.94, 0], [-0.94, 1], [XQ, 1]], B, null, 0.009);                      // the side glass's rear frame
        LD.band([[0.04, 0.86], [0.84, 0.04], [0.84, 1], [0.0, 1]], P, null, 0.01);               // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges rounded: a bead in paint along each crease of the roof and down the A-pillar to the cowl; the cowl's black
        //      scuttle panel at the windscreen's foot ----
        for (const sd of [-1, 1]) {
          const path = [-0.98, 0.0, 0.85].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.012, -0.02], [0.022, 0.006], [-0.006, 0.024], [-0.02, 0.002]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.865, -0.72], [0.905, -0.76], [0.905, 0.76], [0.865, 0.72]], B, 0.006);
        // ---- the side: no stripe (the garage's racing stripes: K.deli, mounts.crte); the dark plastic cladding along the sills, between
        //      the arches and on the bumpers' sides to their lips; the shut lines, the handles, the repeaters, the fuel cap ----
        K.deli('crte', () => {});
        { const R1 = K.arches[0].r + 0.06, s = (y) => Math.sqrt(Math.max(0, R1 * R1 - (y - 0.34) * (y - 0.34))), xf = K.arches[0].x, xr = K.arches[1].x, W = (x) => L.prop(x, 'w') + 0.008;
          const y0 = 0.34, y1 = 0.44;
          LD.side([[xr + s(y0), y0], [xf - s(y0), y0], [xf - s(y1), y1], [xr + s(y1), y1]], CL, null, 0.006);
          const strip = (xs, part) => { for (const sd of [-1, 1]) for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1];
            face([[a[0], y0, sd * W(a[0])], [b[0], y0, sd * W(b[0])], [b[1], y1, sd * W(b[1])], [a[1], y1, sd * W(a[1])]], CL, [0, 0, sd], { part }); } };
          strip([[-1.95, -1.95], [xr - s(y0), xr - s(y1)]], 'bumperR');
          strip([[xf + s(y0), xf + s(y1)], [2.0, 2.0]], 'bumperF'); }
        // (the garage's decals, sun strip and calipers: K.deli, mounts.nalepke, soncni_pas, celjusti)
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.84, -0.2, -1.02]) LD.side([[x - 0.006, 0.44], [x + 0.006, 0.44], [x + 0.006, 0.93], [x - 0.006, 0.93]], D, null, 0.005);
        for (const [xa, xb] of [[1.665, 2.15], [-2.15, -1.725]]) LD.side([[xa, 0.614], [xb, 0.614], [xb, 0.626], [xa, 0.626]], D, null, 0.005);
        const HX = [-0.05, -0.87];
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const x of HX) K.rect(x, 0.85, sd * (L.prop(x, 'w') + 0.004), 0.13, 0.026, B, { dir: fz(sd), host: x > -0.2 ? (sd < 0 ? 'doorL' : 'doorR') : 'body' }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.55 + Math.cos(i * Math.PI / 3) * 0.05, 0.86 + Math.sin(i * Math.PI / 3) * 0.05, L.prop(-1.55, 'w') + 0.004]), D, { host: 'body' }));
        // ---- the wheel arches' lips: wide dark plastic flares round each arch's rim just off the side (the loft cuts the arch in six);
        //      one primitive each, the body's (the fenders never come off) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 6, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.06;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CL, [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: split head lamps, each one part (headL / headR) of two lenses: a slim running light just under the bonnet's edge,
        //      swept out and down, and the main lamp lower on the face; a hexagonal grille between them, its frame in silver (the garage's
        //      head lamps and grille in their places: K.deli, mounts.zarometi, maska) ----
        const HL = { x: 2.102, y: 0.775, z: 0.6 };
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; behind the skin until then; in this build's free share of the triangle budget; the lining's colour: a darker one is glass to the shader)
        { const HOLE = { part: 'body', inner: false, sub: 'hole' }, x = (y) => 2.105 - (y - 0.64) * 0.0625;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          face(q(0.59, 0.8681, 0.43, -0.04), [0.16, 0.15, 0.14], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.59, 0.42], [0.59, 0.82], [0.868, 0.83], [0.868, 0.42]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.16, 0.15, 0.14], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z0 = sd * HL.z;
          K.headLamp(HL.x, HL.y, z0, 0.08, { polys: [[[-0.16, 0.098], [0.15, 0.085], [0.17, 0.06], [-0.16, 0.08]], [[-0.07, -0.03], [0.1, -0.03], [0.1, -0.12], [-0.07, -0.12]]], ringW: 0.01, ring: B, host: hz });
          K.rect(HL.x - 0.0035, HL.y - 0.075, z0 + sd * 0.015, 0.2, 0.11, [0.05, 0.05, 0.055], { host: hz });
          K.rect(HL.x - 0.0035, HL.y + 0.08, z0, 0.32, 0.04, [0.05, 0.05, 0.055], { host: hz });
          for (const dz of [-0.03, 0.05]) {
            K.discX(HL.x + 0.0055, HL.y - 0.075, z0 + sd * dz, 0.034, 6, [0.7, 0.72, 0.76], 1, { host: hz });
            K.discX(HL.x + 0.0065, HL.y - 0.075, z0 + sd * dz, 0.014, 4, [1, 0.99, 0.94], 1, { host: hz }); }
          K.rect(HL.x + 0.0058, HL.y + 0.081, z0, 0.26, 0.01, [0.97, 0.98, 1], { host: hz }); } });
        K.deli('maska', () => K.part('grille', () => { const GX = 2.105, gy = 0.745, hex = [[-0.3, 0.12], [0.3, 0.12], [0.4, 0], [0.32, -0.11], [-0.32, -0.11], [-0.4, 0]];
          K.face(hex.map(([z, y]) => [GX + 0.002, gy + y, z]), [0.07, 0.07, 0.075]);
          for (let i = 0; i < 6; i++) { const p = hex[i], q = hex[(i + 1) % 6], o = 0.016;
            face([[GX + 0.004, gy + p[1], p[0]], [GX + 0.004, gy + q[1], q[0]], [GX + 0.004, gy + q[1] * (1 + o / 0.12), q[0] * (1 + o / 0.4)], [GX + 0.004, gy + p[1] * (1 + o / 0.12), p[0] * (1 + o / 0.4)]], [0.72, 0.74, 0.77], [1, 0, 0]); }
          for (const y of [-0.06, -0.02, 0.02, 0.06]) { const hw = 0.38 - Math.abs(y) * 0.6;
            K.rect(GX + 0.004, gy + y, 0, hw * 2 - 0.04, 0.012, [0.2, 0.2, 0.21]); } }));
        K.rect(2.1052, 0.745, 0, 0.576, 0.202, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- the front bumper: its intake, the plate, the fog lamps; the indicators (on the bumper, the repeaters on the fenders), the
        //      silver skid plates under the bumpers (the garage's: K.deli, mounts.zmigavci, mounts.aero) ----
        K.part('bumperF', () => {
          K.grille(2.153, 0.42, 0, 1.0, 0.1, { slats: 2 });
          K.rect(2.154, 0.535, 0, 0.34, 0.1, WH, { part: 'plateF' }); K.rect(2.153, 0.535, 0, 0.34, 0.1, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          for (const sd of [-1, 1]) { K.discX(2.153, 0.42, sd * 0.64, 0.045, 6, [0.06, 0.06, 0.065], 1); K.discX(2.155, 0.42, sd * 0.64, 0.03, 6, [0.92, 0.92, 0.88], 1); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.153, 0.555, sd * 0.6, 0.14, 0.04, AMB, { part: 'bumperF' });
          K.rect(1.78, 0.84, sd * (L.prop(1.78, 'w') + 0.003), 0.07, 0.026, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.09, 0.3, 0, 0.13, 0.05, 1.5, 0, SK, null, false, { part: 'bumperF' }); K.box(-2.09, 0.31, 0, 0.13, 0.05, 1.45, 0, SK, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: plain (no scoop; the garage's bonnet in its place: K.deli, mounts.hauba) ----
        K.part('hood', () => K.deli('hauba', () => {}));
        // ---- the garage's extra lamps (none stock: K.deli, mounts.relijske_luci) ----
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.36, 0.27]) K.bar([0.91, L.topY(0.91, z - 0.27) + 0.012, z - 0.27], [0.865, L.topY(0.865, z + 0.27) + 0.012, z + 0.27], 0.01, B, { n: 3, part: 'wiperFront' });
        // ---- the mirrors (black) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.8, 1.0, sd * 0.97, { col: B, w: 0.12, h: 0.1, d: 0.16, crack: 1 }); });
        // ---- the roof (the garage's: a sunroof in it, mounts.streha; a scoop on it, mounts.stresna_zajemalka; stock: neither) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        // ---- the lip spoiler: a small lip on the boot lid's rear edge, its ends rounded down; its trailing face a
        //      shade darker, its underside dark, the high brake lamp in the trailing face (the garage's wing in its place: mounts.krilo) ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -2.07, W = 0.66, f = 0.16, o = 0.02, k = 0.02, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, -0.3, 0.3, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 1, 1, 0.35][i])), (kk, e) => e === 3 ? K.shade(P, 0.5) : e === 4 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.28, 0.011, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.93, 0.955, -0.6], [-1.93, 0.955, 0.6]] });
        // ---- the tail: the lamps on the boot's corners (parts of their own: the lit lens, its dark copy behind it, the amber and the
        //      ribs leave together). A: tall lamps up the corners, a dark garnish between them; B: low wide lamps joined by a dark strip.
        //      The number plate (a thin plate) on the boot lid (a part of its own) ----
        //      (the garage's tail lamps, tailgate and exhaust in their places: K.deli, mounts.zadnje_luci, prtljaznik, auspuh)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * TL.z;
          K.tailLamp(-2.091, TL.y, z, TL.w, TL.h, { host: tp, pts: [[-0.11, -0.03], [0.11, -0.04], [0.13, 0.035], [-0.11, 0.035]].map(([dz, dy]) => [sd * dz, dy]) });
          K.tailLamp(-2.091, TL.y - 0.1, z + sd * 0.1, 0.05, 0.11, { host: tp });
          K.rect(-2.111, TL.y, z, TL.w - 0.004, TL.h - 0.004, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-2.11, TL.y, z - sd * 0.06, 0.06, TL.h - 0.01, AMB, { dir: '-x', host: tp });
          for (const y of [TL.y - 0.012, TL.y + 0.012]) K.rect(-2.116, y, z, TL.w, 0.006, [0.26, 0.03, 0.03], { dir: '-x', host: tp }); } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(-2.111, TL.y + 0.005, 0, 0.98, 0.018, [0.55, 0.06, 0.05], { dir: '-x' });
          K.rect(-2.111, 0.7, 0, 0.5, 0.025, D, { dir: '-x' }); }));
        K.box(-2.112, 0.72, 0, 0.006, 0.11, 0.34, 0, WH, null, true, { part: 'plate' });
        // (the garage's louvres over the window: K.deli, mounts.zaluzije; the wiper then parked along the window's foot, under them)
        K.part('trunk', () => K.deli('zaluzije', () => {}));   // (a saloon: no rear wiper)
        // ---- the rear bumper: the reflectors (its silver skid plate with the front's: aero); the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-2.154, 0.45, sd * 0.6, 0.14, 0.04, RED, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.17, 0.33, -0.5, 0.035, 0.22, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a foot on the roof by the spoiler, the whip raked back; it sinks with a crushed roof (the
        //      garage's antennas in its place: K.deli, mounts.antena) ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-0.82, 0.4);
          K.box(-0.82, y0 - 0.004, 0.4, 0.06, 0.022, 0.026, 0, B, null, true);
          K.bar([-0.82, y0 + 0.012, 0.4], [-1.08, 1.49, 0.4], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan under the whole car, narrowed between the wheels over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.1, -1.725, 0.78, 0.34], [-1.725, -0.935, 0.635, 0.3], [-0.935, 0.875, 0.82, 0.266], [0.875, 1.665, 0.635, 0.29], [1.665, 2.1, 0.76, 0.34]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.9, 0.975, -0.72], [0.9, 0.975, 0.72]);
        K.hinge('trunk', [-1.66, 0.95, -0.6], [-1.66, 0.95, 0.6]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.83, 0.45, sd * 0.89], [0.83, 1.0, sd * 0.89]);
        // ---- Visoki (Nastavitve · Detajli avtov): the small details. No badges (no makes, no logos); the handles raised out of their
        //      recesses; the shut lines (the bonnet's along the fenders, the doors' at the sill, the boot lid's over the bumper); a chrome
        //      trim along the belt; the plates framed, dark bars for their characters ----
        if (K.hi) {
          const CH = K.chrome;
          if (!vrata) for (const sd of [-1, 1]) for (const x of HX) K.box(x, 0.921, sd * (L.prop(x, 'w') + 0.011), 0.11, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: x > -0.2 ? (sd < 0 ? 'doorL' : 'doorR') : 'body' });
          for (const sd of [-1, 1]) LD.top([[0.91, sd * 0.75], [2.07, sd * 0.71], [2.07, sd * 0.717], [0.91, sd * 0.757]], D, 0.004);
          LD.side([[-1.02, 0.44], [0.84, 0.44], [0.84, 0.447], [-1.02, 0.447]], D, null, 0.005);
          K.rect(-2.113, 0.653, 0, 1.3, 0.006, D, { dir: '-x', host: 'trunk' });
          LD.band([[-1.0, 0.06], [0.84, 0.06], [0.84, 0.085], [-1.0, 0.085]], CH, null, 0.01);
          for (const [x, y, dir, host, w, h] of [[2.1545, 0.535, 1, 'plateF', 0.34, 0.1], [-2.115, 0.755, -1, 'plate', 0.34, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin drawn in KOLIBRI's numbers and
        //      mapped onto this longer, wider body (X, Y, Z; Q a point); the B- and the C-pillar's posts; the engine and its bay ----
        const SX = 1.0, SY = 1.0, SZ = 1.22, X = (x) => 0.875 + (x - 0.825) * SX, Y = (y) => 0.28 + (y - 0.217) * SY, Z = (z) => z * SZ, Q = ([x, y, z]) => [X(x), Y(y), Z(z)];
        if (K.hi) K.driver(X(-0.27), Y(1.1), Z(-0.31), { inner: true, r: 0.12, lean: 0.25, hands: [X(0.24), Y(0.95), 0.18], feet: [X(0.6), Y(0.3), 0.13], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.2, 0.22, 0.26], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const fq = (pts, col, out, o) => face(pts.map(Q), col, out, o), bx = (x, y, z, lx, h, w, c1, c2, o) => K.box(X(x), Y(y), Z(z), lx * SX, h * SY, w * SZ, 0, c1, c2, true, o);
          // the carpet over the floor, the tunnel up the middle
          K.face([[-1.52, 0.217, 0.65], [0.68, 0.217, 0.65], [0.68, 0.217, -0.65], [-1.52, 0.217, -0.65]].map(Q), CARP, IN);
          bx(0.05, 0.215, 0, 1.0, 0.11, 0.24, CARP, CARP, IN);
          // the dashboard: one skin across, its face falling to the knees, its top under the cowl's; the binnacle over the two dials on the
          // driver's side (their rims, the scales' ticks, the needles), the vents, the radio with its lit display and knobs, the heater's
          // three knobs, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => Q([x, y, z]));
          K.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31;
          bx(0.5, 0.835, DZ, 0.16, 0.07, 0.34, PL, PL, IN);
          K.face([[0.42, 0.905, DZ - 0.17], [0.42, 0.905, DZ + 0.17], [0.58, 0.905, DZ + 0.17], [0.58, 0.905, DZ - 0.17]].map(Q), PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = Z(DZ + dz), r = 0.052, x = X(0.418), y = Y(0.79);
            K.discX(x, y, z, r + 0.008, 6, [0.6, 0.61, 0.64], -1, IN); K.discX(x - 0.002, y, z, r, 6, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a), xx = x - 0.0035;
              face([[xx, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [xx, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [xx, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [xx, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[x - 0.004, y - 0.004, z - 0.003], [x - 0.004, y + 0.004, z + 0.003], [x - 0.004, y + 0.036, z + (dz < 0 ? 0.024 : -0.015)]], [0.85, 0.12, 0.08], BK, IN); }
          bx(0.44, 0.6, 0, 0.06, 0.2, 0.26, PL2, PL2, IN);
          for (const dz of [-0.065, 0.065]) { fq([[0.408, 0.745, dz - 0.05], [0.408, 0.745, dz + 0.05], [0.408, 0.79, dz + 0.05], [0.408, 0.79, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) fq([[0.406, y, dz - 0.048], [0.406, y, dz + 0.048], [0.406, y + 0.004, dz + 0.048], [0.406, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          fq([[0.408, 0.67, -0.1], [0.408, 0.67, 0.1], [0.408, 0.72, 0.1], [0.408, 0.72, -0.1]], BLK, BK, IN);
          fq([[0.406, 0.687, -0.06], [0.406, 0.687, 0.03], [0.406, 0.705, 0.03], [0.406, 0.705, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(X(0.407), Y(0.696), Z(dz), 0.012, 4, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(X(0.41), Y(0.63), Z(dz), 0.02, 6, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(X(0.417), Y(0.78), Z(sd * 0.56), 0.045, 6, PL3, -1, IN); K.discX(X(0.415), Y(0.78), Z(sd * 0.56), 0.034, 6, [0.03, 0.03, 0.035], -1, IN); }
          fq([[0.428, 0.64, 0.17], [0.428, 0.64, 0.46], [0.418, 0.72, 0.46], [0.418, 0.72, 0.17]], PL2, BK, IN);
          fq([[0.42, 0.7, 0.28], [0.42, 0.7, 0.35], [0.419, 0.708, 0.35], [0.419, 0.708, 0.28]], BLK, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          { const C = Q([0.29, 0.95, DZ]), ax = [0.6, -0.8], R = 0.18, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), Q([0.47, 0.81, DZ]), 0.03, PL, inn({ n: 6 })); }
          // the front seats: grey cloth with black bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.22;
            bx(x0, 0.32, z, 0.46, 0.13, 0.4, SEAT2, SEAT, IN);
            for (const s2 of [-1, 1]) bx(x0 - 0.02, 0.4, z + s2 * 0.205, 0.44, 0.1, 0.06, SEAT2, SEAT2, IN);
            K.plate([[x0 - 0.25, 0.47, z - 0.18], [x0 - 0.25, 0.47, z + 0.18], [x0 - 0.38, 1.08, z + 0.162], [x0 - 0.38, 1.08, z - 0.162]].map(Q), 0.1, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.5, z + s2 * 0.2], [x0 - 0.3, 0.52, z + s2 * 0.2], [x0 - 0.4, 0.98, z + s2 * 0.19], [x0 - 0.32, 0.98, z + s2 * 0.19]].map(Q), 0.07, SEAT2, IN);
            K.plate([[x0 - 0.37, 1.0, z - 0.11], [x0 - 0.37, 1.0, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]].map(Q), 0.08, SEAT2, IN);
            K.bar(Q([x0 - 0.33, 1.03, z + sd * 0.17]), Q([x0 + 0.08, 0.5, z - sd * 0.12]), 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf
          bx(-1.0, 0.3, 0, 0.42, 0.15, 1.0, SEAT2, SEAT, IN);
          K.plate([[-1.2, 0.45, -0.5], [-1.2, 0.45, 0.5], [-1.3, 0.98, 0.49], [-1.3, 0.98, -0.49]].map(Q), 0.09, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.29, 0.93, sd * 0.28 - 0.09], [-1.29, 0.93, sd * 0.28 + 0.09], [-1.31, 1.02, sd * 0.28 + 0.085], [-1.31, 1.02, sd * 0.28 - 0.085]].map(Q), 0.07, SEAT2, IN);
          K.face([[-1.34, 0.93, 0.62], [-1.34, 0.93, -0.62], [-1.62, 0.93, -0.6], [-1.62, 0.93, 0.6]].map(Q), PL, IN);
          // the console: the gear lever (its gaiter, the knob), the hand brake
          bx(0.18, 0.32, 0, 0.32, 0.1, 0.2, PL2, PL, IN);
          K.cyl(Q([0.2, 0.42, 0]), Q([0.2, 0.46, 0]), 0.05, PL, inn({ n: 5, r2: 0.022 }));
          K.bar(Q([0.2, 0.44, 0]), Q([0.17, 0.6, 0]), 0.009, [0.5, 0.5, 0.52], inn());
          K.box(X(0.168), Y(0.595), 0, 0.045, 0.045, 0.045, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          bx(-0.12, 0.27, 0, 0.32, 0.06, 0.1, PL, PL, IN);
          K.bar(Q([0.0, 0.34, 0]), Q([-0.25, 0.42, 0]), 0.015, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it held the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) fq([[0.6, 0.3, DZ + dz - 0.03], [0.6, 0.3, DZ + dz + 0.03], [0.62, 0.38, DZ + dz + 0.03], [0.62, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the front doors' cards (inside each door, going with it): a grey insert, the arm rest, the pull, the window's switch, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.83, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.32, 0.79, z, 0.98, 0.35, PL, Object.assign({ dir }, oo));
            K.rect(0.27, 0.82, z - sd * 0.002, 0.76, 0.14, SEAT, Object.assign({ dir }, oo));
            K.box(0.24, 0.71, z - sd * 0.03, 0.52, 0.055, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.62, 0.89, z - sd * 0.003, 0.1, 0.035, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.56, 0.5, z - sd * 0.003, 0.16, 0.14, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([0.0, 0.8, z - sd * 0.004], [0.06, 0.76, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); } }
        for (const sd of [-1, 1]) {
          K.bar([-0.235, 0.95, sd * 0.83], [-0.235, 1.4, sd * 0.69], 0.04, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.6, 0.95, sd * 0.8], [-1.03, 1.38, sd * 0.66], 0.045, D, { n: 4, inner: true, part: 'body' });
        }
        // the engine across the long bay, the radiator behind the grille (the bay's numbers likewise KOLIBRI's, mapped: N, NY)
        const N = (x) => 0.875 + (x - 0.825) * 1.434, NY = (y) => 0.26 + (y - 0.186) * 1.1;
        K.engine(N(1.24), NY(0.3), 0, { l: 0.5, w: 0.74, h: 0.42 });
        K.box(N(1.24), NY(0.69), 0, 0.36, 0.05, 0.5, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(N(0.98), NY(0.42), 0.54, 0.24, 0.19, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([N(1.0), NY(0.56), -0.53], [N(1.0), NY(0.7), -0.53], 0.1, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.27, NY(0.5), sd * 0.69, 0.12, 0.33, 0.12, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(N(0.92), NY(0.6), -0.25, 0.07, 0.11, 0.07, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once the bumper hangs or is off): the radiator support's panel across the
        //      nose, its posts by the fenders, the radiator in front of it (fins across), the frame rails' ends with the steel crash bar on
        //      them, the cross member under it, the inner aprons closing the arches' fronts: no hollow nose. The tail likewise ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.93, 0.46, 0, 1.59, 0.33, K.shade(P, 0.62), od('x'));
          K.box(1.986, 0.35, 0, 0.05, 0.45, 1.05, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.43, 0.52, 0.61, 0.7]) K.rect(2.0125, y, 0, 1.0, 0.018, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.966, 0.465, sd * 0.79, 0.08, 0.36, K.shade(P, 0.8), od('x'));
            K.rect(1.83, 0.455, sd * 0.83, 0.33, 0.36, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.95, 0.462, sd * 0.49, 0.16, 0.1, ST, od('y')); }
          K.rect(1.965, 0.303, 0, 1.59, 0.06, ST, od('x'));
          K.box(2.07, 0.36, 0, 0.05, 0.11, 1.5, 0, ST, null, true, o);
          K.rect(-2.07, 0.47, 0, 1.59, 0.3, K.shade(P, 0.62), od('-x'));
          K.box(-2.09, 0.37, 0, 0.05, 0.11, 1.5, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot under the cowl's crown back over the dash, so the
        //      driver never looks under the bonnet into the nose above the cockpit's own dashboard ----
        { const A = [0.85, 0.99, 0], E = [0.565, 0.925, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.85, 0.99, sd * 0.31], C = [0.84, 0.965, sd * 0.82], D = [0.565, 0.925, sd * 0.82], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
