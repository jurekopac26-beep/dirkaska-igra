/* Prometno vozilo 'okapi' (Promet AFR, docs/promet-afr.md) — OKAPI: kompaktni SUV (crossover) s petimi vrati, 4.3 m, v prometu na
   progah Podsaharske Afrike (med najbolj prodajanimi osebnimi vozili v Juzni Afriki, NAAMSA 2025); uporabnik ga ne izbere. Razred in
   mere: kompaktni crossoverji (4.3 m, medosje 2.6 m, 1.80 m siroko, 1.62 m visoko, vecja kolesa, visje dno, bencin, prednji pogon).
   Oblika svoja: visok pas, streha, ki proti zadku rahlo pada, nagnjena zadnja vrata, debele crne plasticne obrobe okrog koles in vzdolz
   pragov, srebrni zascitni plosci spredaj in zadaj, ozki zarometi visoko nad siroko masko s tremi letvami, stresni letvi, zadnje luci
   v vogalih. Brez znamk, napisov in logotipov. Look units: 3.8 x 1.47 (x by 4.3 / 3.8, z by 1.80 / 1.47; y in metres). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'okapi', name: 'OKAPI', cat: 'mali', ord: 137, traffic: 'afr',
    colors: [0xc0c4c8, 0xc0392b, 0xf2f2ee, 0x8fa6b8],   // (srebrna, rdeca, bela, sivo modra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Kompaktni SUV (crossover) v prometu Podsaharske Afrike.',
    phys: { mass: 1340, a: 1.3, b: 1.3, kI: 1.05, kw: 110, redline: 6300, idle: 750, gears: [3.5, 1.95, 1.3, 1.0, 0.8, 0.66], final: 4.2, rw: 0.345, cDrag: 0.36, len: 4.3, wid: 1.8, steerMax: 0.58,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.5, kv: 2.0, rmin: 4.6 },
    csp: { bx: 0.15, coast: -0.09, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 4, grip: 5, weight: 5, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.33, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.93, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.09, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.09, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.58, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.58, lz: 1, k: 'QR' }, { id: 'EL', g: 2, lx: -0.35, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.35, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P8: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati)
    snd: { kind: 'i4', hz: 0.9, turbo: 1, loud: 0.7 },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial', grille: 'front grille' },
    parts: { set: 'car', ht: 1.62, y0: 0.26, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        // (the rear doors between the B- and the C-pillar, over the rear arch's front)
        door2L: { z: 2, th: 0.72, m: 10, r: 0.5, h: 0.08, lx: -0.35, lz: -1, y: 0.98 },
        door2R: { z: 3, th: 0.72, m: 10, r: 0.5, h: 0.08, lx: -0.35, lz: 1, y: 0.98 },
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.4, h: 0.05, lx: -0.94, lz: 0, f: 0.97 },
        // (the face in a head-on knock with a car: the lamps and the grille off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.99, lz: -0.68, f: 0.41 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.17, h: 0.08, lx: 0.99, lz: 0.68, f: 0.41 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.39, h: 0.08, lx: 0.99, lz: 0, y: 0.72 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: -0.76, f: 0.42 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: 0.76, f: 0.42 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.36, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.97, lz: 0.2, f: 0.62, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.42, lz: -0.05, f: 0.62 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.68, lz: 0.49, f: 1.0 },
      },
      // (the tailgate the upright hatch, its glass and the panel under it; the bonnet; the doors by their ranges' middles)
      over: { hood: { lx: 0.72, y: 0.93, h: 0.08 }, trunk: { lx: -0.96, y: 1.02 }, doorL: { lx: 0.11, y: 0.9 }, doorR: { lx: 0.11, y: 0.9 },
        mirrorL: { lx: 0.33, y: 1.06 }, mirrorR: { lx: 0.33, y: 1.06 } },
    },
    look: {
      hi: true,
      budget: { inner: 1400 }, budgetHi: { inner: 1650 },
      body: { len: 3.8, wid: 1.47, door: [0.66, -0.24], bumpY: [0.61, 0.61],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.88, 0.695, 0.32, 0.6, 0.6, 0.615, 0.004, 'b', 0.13],          // the rear bumper's face (the cap, over the silver skid plate)
          [-1.85, 0.712, 0.3, 0.61, 0.57, 0.63, 0.006, 'b', 0.13],             // its top: the tailgate's lower panel from here, the lamps beside it
          [-1.83, 0.715, 0.29, 0.95, 0.6, 0.965, 0.008, 'gr', 0.13],           // the rear window's foot (the load sill's height under it)
          [-1.69, 0.72, 0.28, 0.985, 0.56, 1.5, 0.05, 'r', 0.1],               // the roof's rear edge (the tailgate raked to it; the lip over it)
          [-1.5, 0.728, 0.27, 0.985, 0.58, 1.55, 0.05, 'r', 0.115],            // the D-pillar's front: the quarter window from here (the belt level)
          [0.24, 0.735, 0.26, 0.975, 0.61, 1.6, 0.05, 'gf', 0.12],             // the windscreen's top (the roof highest here)
          [0.98, 0.735, 0.26, 0.95, 0.7, 0.975, 0.045, 'b', 0.12],             // its base (the cowl): the bonnet
          [1.81, 0.715, 0.27, 0.885, 0.665, 0.905, 0.014, 'b', 0.11],          // the bonnet's front edge
          [1.86, 0.71, 0.3, 0.88, 0.66, 0.9, 0.01, 'b', 0.13],                 // the lamp face's top
          [1.88, 0.705, 0.31, 0.6, 0.655, 0.61, 0.004, 'b', 0.13],             // its foot: the front bumper's top
          [1.9, 0.695, 0.32, 0.59, 0.635, 0.6, 0.002, 'b', 0.13]],             // the bumper's face (the cap)
        eye: { x: -0.3, y: 1.3, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.2, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.78], cap: [0.3, 0.3, 0.32], gap: 0.06 },
      regions: (std) => {
        const XD0 = 0.66, XD1 = -0.24, XE0 = -0.32, XE1 = -1.0, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.4, 0.95], y: [0.7, 1.15], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.37, 1.6], side: s });
        for (const s of 'LR') R.push({ part: 'door2' + s, x: [-0.81, XE0], bands: ['side', 'window'], y: [0.37, 1.6], side: s },
          { part: 'door2' + s, x: [XE1, -0.81], bands: ['side', 'window'], y: [0.8, 1.6], side: s });   // (over the rear arch)
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.86, 1.88], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.86, 1.88], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.47, 2.6], bands: ['tuck', 'side'], y: [-1, 0.61] }, { part: 'bumperF', x: [1.88, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.6, -1.5], bands: ['tuck', 'side'], y: [-1, 0.61] }, { part: 'bumperR', x: [-2.6, -1.85], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.88], bands: ['tuck', 'side', 'window'], y: [-1, 1.03], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [1.86, 1.88], bands: ['edge'], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [-1.9, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.6], side: s });
        R.push({ part: 'hood', x: [0.98, 1.86], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.6, -1.69], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const CL = [0.16, 0.16, 0.17], XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const XD0 = 0.66, XD1 = -0.24, XE0 = -0.32, XE1 = -1.0, XQ = -1.5;
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the side glass from the D-pillar to the A-pillar; the sills a shade darker between the arches; the
        //      windscreen and the upright hatch's window the loft's top there, in glass ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < XD0 ? G : P;                // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : P;                    // (the door windows and the quarter window; the D-pillar)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the side glass, the B-pillar black, the C-pillar a wide black post between the rear
        //      door and the long quarter window, the D-pillar in paint, the A-pillar's foot in paint ----
        // (the belt's and the roof's long black lines as flat quads on the window band, split at the section and the door cuts: as
        //  LD.band they cost ~60 triangles each, these ~4 a span)
        const bandQ = (x0, x1, u0, u1, col) => { const cut = [0.24, XD0, XD1, XE0, XE1].filter(x => x > x0 + 1e-4 && x < x1 - 1e-4), xs = [x0, ...cut.sort((a, b) => a - b), x1];
          const at = (x, u, sd) => [x, L.prop(x, 'ybelt') + u * (L.prop(x, 'yt') - L.prop(x, 'ybelt')), sd * (L.prop(x, 'w') + u * (L.prop(x, 'wt') - L.prop(x, 'w')) + 0.009)];
          for (const sd of [-1, 1]) for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1], xm = (a + b) / 2, s = sd < 0 ? 'L' : 'R';
            const o = { host: xm > XD1 && xm < XD0 ? 'door' + s : xm > XE1 && xm < XE0 ? 'door2' + s : 'body' };
            face([at(a, u0, sd), at(b, u0, sd), at(b, u1, sd), at(a, u1, sd)], col, [0, 0.3, sd], o); } };
        bandQ(XQ, XD0, 0, 0.06, B);
        bandQ(XQ, 0.24, 0.915, 0.975, B);   // (the roof's line level to the tail)
        const bandP = (poly, col, host, lift) => { for (const sd of [-1, 1]) face(poly.map(([x, u]) => [x, L.prop(x, 'ybelt') + u * (L.prop(x, 'yt') - L.prop(x, 'ybelt')),
          sd * (L.prop(x, 'w') + u * (L.prop(x, 'wt') - L.prop(x, 'w')) + lift)]), col, [0, 0.3, sd], { host: host ? host + (sd < 0 ? 'L' : 'R') : 'body' }); };
        bandP([[XE0 - 0.01, 0], [XD1 + 0.01, 0], [XD1 + 0.01, 0.975], [XE0 - 0.01, 0.975]], B, null, 0.009);   // the B-pillar
        bandP([[XE1 - 0.07, 0], [XE1 + 0.015, 0], [XE1 + 0.015, 0.975], [XE1 - 0.07, 0.975]], B, null, 0.009);   // the C-pillar (the rear door's rear frame)
        bandP([[XQ, 0], [XQ + 0.06, 0], [XQ + 0.06, 1], [XQ, 1]], B, null, 0.009);   // the quarter window's rear frame
        bandP([[0.28, 0.9], [XD0, 0.15], [XD0, 1], [0.24, 1]], P, 'door', 0.01);   // the A-pillar
        bandP([[XD0 - 0.005, 0], [0.79, 0], [XD0 - 0.005, 0.2]], B, null, 0.009);   // the black triangle at the mirror's foot
        for (const sd of [-1, 1]) {
          const path = [-1.67, 0.24, 0.97].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.97, -0.62], [1.01, -0.66], [1.01, 0.66], [0.97, 0.62]], B, 0.006);   // (the cowl's scuttle panel)
        // ---- the roof rails: two silver tubes along the roof's long flat top, each on two black feet ----
        for (const sd of [-1, 1]) { const z = sd * 0.52, y = (x) => L.topY(x, z) + 0.05, SV = [0.2, 0.2, 0.22];
          K.bar([-1.55, y(-1.55), z], [-0.7, y(-0.7), z], 0.016, SV, { n: 4, part: 'body' });
          K.bar([-0.7, y(-0.7), z], [0.1, y(0.1), z], 0.016, SV, { n: 4, part: 'body' });
          for (const x of [-1.55, 0.1]) K.box(x, y(x) - 0.024, z, 0.09, 0.05, 0.04, 0, B, null, false, { part: 'body' }); }
        // ---- the side: a straight crease along the doors under the belt (a shade over and under it), the shut lines, the handles, the
        //      repeaters, the fuel cap (no stripe: the garage's over the top only: K.deli, mounts.crte) ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        // (flat quads on both flat sides between x0 and x1, split at the sections and the door cuts: cheaper than LD.side)
        const sideQ = (x0, x1, y0, y1, col) => { const cut = [-1.69, -1.5, 0.24, 0.98, 1.81, XD0, XD1, XE0, XE1].filter(x => x > x0 + 1e-4 && x < x1 - 1e-4), xs = [x0, ...cut.sort((a, b) => a - b), x1];
          for (const sd of [-1, 1]) for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1], xm = (a + b) / 2, s = sd < 0 ? 'L' : 'R';
            const o = { host: xm > XD1 && xm < XD0 ? 'door' + s : xm > XE1 && xm < XE0 && (y0 > 0.8 || xm > -0.81) ? 'door2' + s : 'body' };
            const za = sd * (L.prop(a, 'w') + 0.005), zb = sd * (L.prop(b, 'w') + 0.005);
            face([[a, y0, za], [b, y0, zb], [b, y1, zb], [a, y1, za]], col, [0, 0, sd], o); } };
        { // (the crease as flat quads on the side, one per section and door: an LD.side line costs ~96 triangles, these ~4 each)
          const xs = [XQ + 0.06, XE1, XE0, XD1, XD0, 1.75], yAt = (x, y0) => y0 - (x - XQ - 0.06) * 0.015 / (1.75 - XQ - 0.06);
          const hostAt = (xm, s) => xm > XD1 && xm < XD0 ? 'door' + s : xm > XE1 && xm < XE0 ? 'door2' + s : 'body';
          for (const sd of [-1, 1]) for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1], o = { host: hostAt((a + b) / 2, sd < 0 ? 'L' : 'R') };
            const za = sd * (L.prop(a, 'w') + 0.007), zb = sd * (L.prop(b, 'w') + 0.007);
            for (const [y0, y1, c] of [[0.87, 0.877, K.shade(P, 1.12)], [0.861, 0.867, K.shade(P, 0.78)]])
              face([[a, yAt(a, y0), za], [b, yAt(b, y0), zb], [b, yAt(b, y1), zb], [a, yAt(a, y1), za]], c, [0, 0, sd], o); } }
        for (const x of [XD0, XD1, XE0]) sideQ(x - 0.006, x + 0.006, 0.47, 0.96, D);
        sideQ(XE1 - 0.006, XE1 + 0.006, 0.8, 0.98, D);
        sideQ(XE1, -0.81, 0.8, 0.807, D);   // (the rear door's cut over the arch)
        sideQ(XB - 0.92, XA + 0.92, 0.33, 0.47, CL);   // (the sill cladding between the arches)
        for (const [xa, xb] of [[1.5, 1.86], [-1.85, -1.52]]) sideQ(xa, xb, 0.33, 0.43, CL);   // (round the bumpers' corners)
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R';
          K.rect(-0.1, 0.9, sd * 0.737, 0.13, 0.024, P === B ? D : K.shade(P, 0.85), { dir: fz(sd), host: 'door' + s });
          K.rect(-0.86, 0.9, sd * 0.737, 0.13, 0.024, K.shade(P, 0.85), { dir: fz(sd), host: 'door2' + s });
          for (const [x, h] of [[-0.1, 'door'], [-0.86, 'door2']]) K.rect(x, 0.888, sd * 0.738, 0.1, 0.008, B, { dir: fz(sd), host: h + s }); } });
        K.deli('zamasek', () => K.face([0, 1, 2, 3].map(i => [-1.4 + (i === 1 || i === 2 ? 0.05 : -0.05), 0.82 + (i > 1 ? 0.045 : -0.045), 0.733]), D, { host: 'body' }));
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = K.hi ? 7 : 5, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.085;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CL, [0, 0, sd]); } }, { part: 'body' });   // (the black plastic cladding round the arches)
        }
        // ---- the nose: slim lamps high under the bonnet's edge, swept back at their outer ends, each with a round projector and a white
        //      daytime bar over it, the indicator at the outer end (parts of their own); a wide grille of three slats under them; the
        //      bumper with a black intake, small fog lamps in black pods at its ends and a silver skid plate under it ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.5;
          K.headLamp(1.877, 0.835, z, 0.06, { pts: [[-0.16, -0.025], [0.13, -0.035], [0.17, 0], [0.155, 0.028], [-0.15, 0.032]], d: 0.05, ring: B, ringW: 0.01, host: hz });
          K.rect(1.873, 0.833, z + sd * 0.005, 0.35, 0.075, [0.05, 0.05, 0.055], { host: hz });   // (its dark surround, leaves with it)
          K.discX(1.883, 0.83, z - sd * 0.04, 0.026, 6, [0.72, 0.74, 0.78], 1, { host: hz });
          if (K.hi) K.discX(1.884, 0.83, z - sd * 0.04, 0.012, 5, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(1.8825, 0.857, z - sd * 0.01, 0.22, 0.009, [0.97, 0.97, 0.95], { host: hz });   // (the daytime bar)
          K.rect(1.8825, 0.826, z + sd * 0.125, 0.05, 0.025, AMB, { host: hz }); } });
        K.deli('maska', () => {
          const x = (y) => 1.88 - (y - 0.614) * 0.0676, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the grille or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 11; i++) face(q(0.564 + i * 0.0309, 0.564 + (i + 1) * 0.0309, 0.43, -0.035), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.564, 0.42], [0.564, 0.695], [0.878, 0.7], [0.904, 0.42]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the grille: a part of its own, off in a head-on knock)
            K.grille(1.888, 0.72, 0, 0.78, 0.15, { slats: 3 });
            K.rect(1.888, 0.72, 0, 0.78, 0.15, [0.14, 0.14, 0.15], { dir: '-x', inner: true });   // (its back, seen when it lies face down)
          });
        });
        K.part('bumperF', () => {
          K.grille(1.903, 0.45, 0, 0.8, 0.11, { slats: 2 });
          K.rect(1.904, 0.56, 0, 0.34, 0.08, WH);
          for (const sd of [-1, 1]) { K.rect(1.9, 0.45, sd * 0.56, 0.13, 0.09, CL); K.rect(1.902, 0.45, sd * 0.56, 0.08, 0.04, [0.86, 0.87, 0.82]); }   // (the fog lamps in their pods)
          K.rect(1.901, 0.36, 0, 0.86, 0.07, [0.7, 0.71, 0.73]);   // (the silver skid plate)
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.6, 0.82, sd * 0.733, 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(1.83, 0.3, 0, 0.13, 0.05, 1.2, 0, [0.62, 0.63, 0.65], null, false, { part: 'bumperF' }); K.box(-1.83, 0.31, 0, 0.13, 0.045, 1.16, 0, [0.62, 0.63, 0.65], null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));   // (a flat bonnet; the garage's in its place: mounts.hauba)
        K.deli('relijske_luci', () => {});
        for (const z of [-0.3, 0.22]) K.bar([1.015, L.topY(1.015, z - 0.22) + 0.012, z - 0.22], [0.97, L.topY(0.97, z + 0.22) + 0.012, z + 0.22], 0.01, B, { n: K.hi ? 4 : 3, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.66, 1.07, sd * 0.8, { col: P, arm: B, w: 0.12, h: 0.095, d: 0.15, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        // ---- the roof's lip: a short lip over the upright hatch's glass, the high brake lamp in its trailing face ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.69, W = 0.52, f = 0.09, o = 0.025, k = 0.014, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.22, 0.01, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.57, 1.53, -0.5], [-1.57, 1.53, 0.5]] });
        // ---- the tail: lamps lying in the corners under the glass's foot (parts of their own), each wrapping round its corner, a red
        //      bar between them over the plate on the tailgate, the wiper ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.57;
          K.tailLamp(-1.835, 0.86, z, 0.2, 0.13, { host: tp });
          K.rect(-1.854, 0.86, z, 0.196, 0.126, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-1.853, 0.83, z - sd * 0.04, 0.06, 0.035, WH, { dir: '-x', host: tp });   // (the reversing lamp, inboard)
          K.rect(-1.853, 0.83, z + sd * 0.05, 0.06, 0.03, AMB, { dir: '-x', host: tp });
          K.rect(-1.853, 0.895, z, 0.18, 0.01, D, { dir: '-x', host: tp });   // (a divider near its top)
          K.rect(-1.8, 0.86, sd * (L.prop(-1.8, 'w') + 0.004), 0.09, 0.11, RED, { dir: fz(sd), host: tp }); } });   // (the wrap round the corner)
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(-1.851, 0.9, 0, 0.6, 0.03, K.shade(P, 0.7), { dir: '-x' }); K.rect(-1.86, 0.62, 0, 1.0, 0.012, K.shade(P, 0.7), { dir: '-x' }); }));
        K.box(-1.853, 0.75, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.822, 0.99, 0], n ? [-1.821, 0.995, 0.3] : [-1.76, 1.25, 0.28], 0.01, B, { n: K.hi ? 4 : 3, part: 'wiperRear' })));
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-1.884, 0.5, sd * 0.58, 0.1, 0.03, RED, { dir: '-x' }); K.rect(-1.883, 0.38, 0, 0.8, 0.06, [0.7, 0.71, 0.73], { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-1.91, 0.33, -0.44, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.3, 0.36);
          K.box(-1.3, y0 - 0.004, 0.36, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.3, y0 + 0.012, 0.36], [-1.58, y0 + 0.06, 0.36], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.845, -1.44, 0.655, 0.306], [-1.44, -0.81, 0.52, 0.28], [-0.81, 0.81, 0.672, 0.266], [0.81, 1.44, 0.52, 0.27], [1.44, 1.876, 0.645, 0.306]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.01, 0.97, -0.6], [1.01, 0.97, 0.6]);
        K.hinge('trunk', [-1.7, 1.49, -0.5], [-1.7, 1.49, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.65, 0.48, sd * 0.73], [0.65, 0.96, sd * 0.73]);
        // ---- Visoki: the handles' grips, the shut lines (the bonnet's, the doors' at the sill, the tailgate's), the plates framed ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of [[-0.1, 'door'], [-0.86, 'door2']]) K.box(x, 0.891, sd * 0.744, 0.1, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[1.02, sd * 0.655], [1.81, sd * 0.645], [1.81, sd * 0.652], [1.02, sd * 0.662]], D, 0.004);
          sideQ(-0.81, XD0, 0.47, 0.477, D);
          K.rect(-1.854, 0.635, 0, 1.1, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[1.9035, 0.56, 1, 'bumperF', 0.34, 0.08], [-1.856, 0.75, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.27, 1.14, -0.31, { inner: true, r: 0.12, lean: 0.25, hands: [0.24, 0.95, 0.15], suit: [0.3, 0.34, 0.42], helmet: [0.22, 0.16, 0.12] });
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin and the long load floor; the
        //      B-, the C- and the D-pillar's posts; the four across the bay, the radiator behind the grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.34, 0.33, 0.3], SEAT2 = [0.11, 0.1, 0.1];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          // (the cabin raised 0.08 m over the low hatch's it came from, as the whole car stands higher: y0 0.26, there 0.18; the seats, the
          //  dashboard under the cowl, the floor over the sills; Ki draws through K with every y lifted)
          const LIFT = 0.08, up = (p) => [p[0], p[1] + LIFT, p[2]], Ki = {
            face: (pts, ...r) => K.face(pts.map(up), ...r), plate: (pts, ...r) => K.plate(pts.map(up), ...r), skin: (rs, ...r) => K.skin(rs.map((q) => q.map(up)), ...r),
            bar: (a, b, ...r) => K.bar(up(a), up(b), ...r), cyl: (a, b, ...r) => K.cyl(up(a), up(b), ...r), box: (x, y, z, ...r) => K.box(x, y + LIFT, z, ...r),
            rect: (x, y, z, ...r) => K.rect(x, y + LIFT, z, ...r), discX: (x, y, z, ...r) => K.discX(x, y + LIFT, z, ...r) };
          const fi = (pts, col, out, o) => face(pts.map(up), col, out, o);
          // the carpet over the floor, the tunnel up the middle; the load floor behind the bench, higher
          Ki.face([[-1.25, 0.217, 0.65], [0.68, 0.217, 0.65], [0.68, 0.217, -0.65], [-1.25, 0.217, -0.65]], CARP, IN);
          Ki.face([[-1.84, 0.5, 0.64], [-1.25, 0.5, 0.64], [-1.25, 0.5, -0.64], [-1.84, 0.5, -0.64]], CARP, IN);
          Ki.box(0.05, 0.215, 0, 1.0, 0.11, 0.24, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its face falling to the knees, its top under the cowl's; the binnacle over the two dials on the
          // driver's side (left: their rims, the scales' ticks, the needles), the vents, the radio with its lit display and knobs, the
          // heater's three knobs, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [x, y, z]);
          Ki.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31;
          Ki.box(0.5, 0.835, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          Ki.face([[0.42, 0.905, DZ - 0.17], [0.42, 0.905, DZ + 0.17], [0.58, 0.905, DZ + 0.17], [0.58, 0.905, DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048;
            Ki.discX(0.418, 0.79, z, r + 0.008, 7, [0.6, 0.61, 0.64], -1, IN); Ki.discX(0.416, 0.79, z, r, 7, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              fi([[0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4145, 0.79 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4145, 0.79 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            fi([[0.414, 0.786, z - 0.003], [0.414, 0.794, z + 0.003], [0.414, 0.826, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          Ki.box(0.44, 0.6, 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { fi([[0.408, 0.745, dz - 0.05], [0.408, 0.745, dz + 0.05], [0.408, 0.79, dz + 0.05], [0.408, 0.79, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) fi([[0.406, y, dz - 0.048], [0.406, y, dz + 0.048], [0.406, y + 0.004, dz + 0.048], [0.406, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          fi([[0.408, 0.67, -0.1], [0.408, 0.67, 0.1], [0.408, 0.72, 0.1], [0.408, 0.72, -0.1]], BLK, BK, IN);
          fi([[0.406, 0.687, -0.06], [0.406, 0.687, 0.03], [0.406, 0.705, 0.03], [0.406, 0.705, -0.06]], [0.4, 0.85, 0.95], BK, IN);
          for (const dz of [-0.07, 0, 0.07]) Ki.discX(0.41, 0.63, dz, 0.018, 6, PL3, -1, IN);
          for (const sd of [-1, 1]) { Ki.discX(0.417, 0.78, sd * 0.56, 0.04, 6, PL3, -1, IN); Ki.discX(0.415, 0.78, sd * 0.56, 0.03, 6, [0.03, 0.03, 0.035], -1, IN); }
          fi([[0.428, 0.64, 0.17], [0.428, 0.64, 0.46], [0.418, 0.72, 0.46], [0.418, 0.72, 0.17]], PL2, BK, IN);
          fi([[0.42, 0.7, 0.28], [0.42, 0.7, 0.35], [0.419, 0.708, 0.35], [0.419, 0.708, 0.28]], BLK, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), four spokes, the hub, the column
          { const C = [0.29, 0.95, DZ], ax = [0.6, -0.8], R = 0.17, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            Ki.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0.5, Math.PI - 0.5, -Math.PI / 2 - 0.35, -Math.PI / 2 + 0.35]) Ki.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.01, PL2, inn());
            Ki.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            Ki.cyl(at(0, 0, 0.02), [0.47, 0.81, DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: beige cloth, darker bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.22;
            Ki.box(x0, 0.32, z, 0.46, 0.13, 0.4, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) Ki.box(x0 - 0.02, 0.4, z + s2 * 0.205, 0.44, 0.1, 0.06, 0, SEAT2, SEAT2, true, IN);
            Ki.plate([[x0 - 0.25, 0.47, z - 0.18], [x0 - 0.25, 0.47, z + 0.18], [x0 - 0.38, 1.08, z + 0.162], [x0 - 0.38, 1.08, z - 0.162]], 0.09, SEAT, IN);
            Ki.plate([[x0 - 0.37, 1.0, z - 0.11], [x0 - 0.37, 1.0, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]], 0.07, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
            Ki.bar([x0 - 0.33, 1.03, z + sd * 0.17], [x0 + 0.08, 0.5, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests); the load cover rolled out over the load space
          Ki.box(-1.0, 0.3, 0, 0.42, 0.15, 1.0, 0, SEAT2, SEAT, true, IN);
          Ki.plate([[-1.2, 0.45, -0.5], [-1.2, 0.45, 0.5], [-1.3, 0.98, 0.49], [-1.3, 0.98, -0.49]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) fi([[-1.33, 0.93, sd * 0.28 - 0.09], [-1.33, 0.93, sd * 0.28 + 0.09], [-1.35, 1.02, sd * 0.28 + 0.085], [-1.35, 1.02, sd * 0.28 - 0.085]], SEAT2, [1, 0.2, 0], IN);
          Ki.face([[-1.34, 0.9, 0.62], [-1.34, 0.9, -0.62], [-1.82, 0.9, -0.6], [-1.82, 0.9, 0.6]], PL, IN);
          // the console: the gear lever (its gaiter, the knob), the hand brake
          Ki.box(0.18, 0.32, 0, 0.32, 0.1, 0.2, 0, PL2, PL, true, IN);
          Ki.cyl([0.2, 0.42, 0], [0.2, 0.46, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          Ki.bar([0.2, 0.44, 0], [0.17, 0.6, 0], 0.008, [0.5, 0.5, 0.52], inn());
          Ki.box(0.168, 0.595, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          Ki.box(-0.12, 0.27, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          Ki.bar([0.0, 0.34, 0], [-0.25, 0.42, 0], 0.014, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it held the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) fi([[0.6, 0.3, DZ + dz - 0.03], [0.6, 0.3, DZ + dz + 0.03], [0.62, 0.38, DZ + dz + 0.03], [0.62, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a grey insert, the arm rest, the pull, the speaker; the rear doors' likewise
          for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R', z = sd * 0.675, dir = sd < 0 ? 'z' : '-z';
            for (const [host, x0, w] of [['door' + s, 0.21, 0.85], ['door2' + s, -0.62, 0.6]]) { const oo = { inner: true, host };
              Ki.rect(x0, 0.7, z, w, 0.32, PL, Object.assign({ dir }, oo));
              Ki.rect(x0 - 0.04, 0.72, z - sd * 0.002, w * 0.75, 0.12, [0.36, 0.35, 0.32], Object.assign({ dir }, oo));
              Ki.box(x0 - 0.06, 0.62, z - sd * 0.03, w * 0.55, 0.05, 0.06, 0, PL2, PL2, true, oo);
              Ki.rect(x0 + w * 0.3, 0.44, z - sd * 0.003, 0.13, 0.11, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } } }
        for (const sd of [-1, 1]) {   // (the B-, the C- and the D-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.28, 1.0, sd * 0.68], [-0.28, 1.52, sd * 0.56], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.02, 1.0, sd * 0.68], [-1.04, 1.5, sd * 0.55], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.48, 1.0, sd * 0.66], [-1.6, 1.46, sd * 0.52], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.44, 0.38, 0, { l: 0.42, w: 0.64, h: 0.36 });
        K.box(1.44, 0.77, 0, 0.3, 0.05, 0.42, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's box, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(1.18, 0.42, 0.44, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));   // (the garage's hidden parts in their places: K.deli, js/deli/skriti.js)
          K.deli('filter_zraka', () => K.box(1.2, 0.63, -0.43, 0.2, 0.12, 0.17, 0, [0.1, 0.1, 0.11], [0.2, 0.2, 0.22], true, o));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.3, 0.5, sd * 0.56, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.0, 0.6, -0.2, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once the bumper hangs or is off, as in a real car with its bumper torn away):
        //      the radiator support's panel across the nose, its posts by the fenders, the radiator in front of it (fins across), the
        //      frame rails' ends with the steel crash bar on them, the cross member under it, the inner aprons closing the arches' fronts:
        //      no hollow nose. The tail likewise: the rear panel behind the bumper, its crash bar ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.76, 0.37, 0, 1.3, 0.3, K.shade(P, 0.62), od('x'));   // (the support panel, the posts and the aprons in the body's paint, darker: steel)
          K.box(1.8, 0.27, 0, 0.05, 0.41, 0.86, 0, [0.42, 0.44, 0.47], null, true, o);   // (the radiator's core, aluminium; dark fins across it)
          for (const y of [0.34, 0.42, 0.5, 0.58]) K.rect(1.8265, y, 0, 0.82, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.786, 0.375, sd * 0.645, 0.07, 0.33, K.shade(P, 0.8), od('x'));
            K.rect(1.74, 0.365, sd * 0.675, 0.13, 0.33, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.77, 0.37, sd * 0.4, 0.14, 0.09, ST, od('y')); }
          K.rect(1.785, 0.225, 0, 1.3, 0.05, ST, od('x'));
          K.box(1.865, 0.27, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o);
          K.rect(-1.81, 0.37, 0, 1.3, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-1.875, 0.27, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot under the cowl's crown back over the dash, so the
        //      driver never looks under the bonnet into the nose (the road, the wheel tubs) above the cockpit's own dashboard ----
        { const A = [0.86, 1.025, 0], E = [0.55, 0.935, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.86, 1.025, sd * 0.26], C = [0.85, 0.985, sd * 0.68], D = [0.55, 0.935, sd * 0.68], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
