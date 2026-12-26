/* Prometno vozilo 'rosomah' (Promet sev, docs/promet-sev.md) — ROSOMAH: kompaktni SUV (hibrid), 4.7 m, v prometu na
   severnoevropskih progah; uporabnik ga ne izbere. Razred in mere kot najpogostejsi kompaktni SUV finskega, svedskega in norveskega
   voznega parka (petera vrata, dvig, dolg pokoncen pokrov, plasticne obloge koles), oblika svoja: visja maska s tremi letvami, ozja
   spodnja odprtina; brez znamk, logotipov in napisov.
   Zimski videz (sever: zima, viri v docs/promet-sev.md): LED letev pred spodnjo odprtino, sol in umazanija cez obloge pragov.
   Osnova: tapir.js (isti risar v metrih 4.2 x 1.76, raztegnjen na 4.7 x 1.86 m: K.sx 1.119; os a/b v istem razmerju). */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'rosomah', name: 'ROSOMAH', cat: 'mali', ord: 143, traffic: 'sev',
    colors: [0xeef0ee, 0xd6c8a8, 0xc0c4c6, 0xa8b4bc],   // (bela, pescena, svetlo siva, svetlo sivo modra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Kompaktni SUV (hibrid) v prometu Severne Evrope.',
    phys: { mass: 1650, a: 1.455, b: 1.511, kI: 0.95, kw: 135, redline: 6200, idle: 800, gears: [3.6, 2.0, 1.36, 1.03, 0.82], final: 4.2, rw: 0.33, cDrag: 0.38, len: 4.7, wid: 1.86, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.5, kv: 2.1, rmin: 4.6 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 3, grip: 5, weight: 6, drift: 3 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.29, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.94, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.12, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.12, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.45, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.45, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 0.95, turbo: 0, loud: 0.6 },
    partNames: { grille: 'front grille', spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    // (lx / lz: the part's place as a share of the half length / half width; f: its height, (y - y0) / (ht - y0))
    parts: { set: 'car', ht: 1.6, y0: 0.22, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        spoiler: { z: 1, th: 0.6, m: 2.5, r: 0.45, h: 0.05, lx: -0.91, lz: 0, f: 0.98 },
        // (the grille between the lamps: a part of its own, as a race car's: it comes off in a head-on hit together with the lamps)
        grille: { z: 0, th: 0.4, m: 1.5, r: 0.36, h: 0.04, lx: 0.98, lz: 0, y: 0.77 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1.2, r: 0.17, h: 0.07, lx: 0.98, lz: -0.68, f: 0.42 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1.2, r: 0.17, h: 0.07, lx: 0.98, lz: 0.68, f: 0.42 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.16, h: 0.06, lx: -0.98, lz: -0.8, f: 0.44 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.16, h: 0.06, lx: -0.98, lz: 0.8, f: 0.44 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.99, lz: 0, f: 0.38, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.97, lz: 0.2, f: 0.66, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.5, h: 0.03, lx: 0.48, lz: -0.05, f: 0.6 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.8, lz: 0, f: 1.0 },
      },
      over: { hood: { lx: 0.71, y: 0.98, h: 0.08 }, trunk: { lx: -0.97, y: 1.05 }, doorL: { lx: 0.17, y: 0.95 }, doorR: { lx: 0.17, y: 0.95 },
        mirrorL: { lx: 0.41, y: 1.1 }, mirrorR: { lx: 0.41, y: 1.1 } },
    },
    look: {
      hi: true,
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1750 },   // (outer: the winter bar, the salt over the cladding)
      body: { len: 4.2, wid: 1.76, door: [0.91, -0.19], bumpY: [0.62, 0.64],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-2.1, 0.835, 0.3, 0.62, 0.76, 0.635, 0.004, 'b', 0.05],        // the rear bumper's face (the cap)
          [-2.075, 0.855, 0.26, 0.64, 0.79, 0.655, 0.006, 'b', 0.07],          // its top: the tailgate's lower panel from here, the lamps' corners beside it
          [-2.06, 0.86, 0.24, 1.03, 0.76, 1.05, 0.008, 'gr', 0.09],             // the rear window's foot
          [-1.9, 0.865, 0.23, 1.05, 0.66, 1.46, 0.045, 'r', 0.1],              // the roof's rear edge (the spoiler over it)
          [-1.74, 0.87, 0.22, 1.06, 0.69, 1.5, 0.05, 'r', 0.11],              // the C-pillar's front: the side glass from here (on the rear arch's cut)
          [0.18, 0.88, 0.22, 0.99, 0.75, 1.56, 0.05, 'gf', 0.11],                // the windscreen's top
          [1.02, 0.88, 0.22, 0.99, 0.82, 1.03, 0.05, 'b', 0.11],               // its base (the cowl): the bonnet
          [1.98, 0.85, 0.24, 0.9, 0.76, 0.92, 0.015, 'b', 0.09],               // the bonnet's front edge
          [2.04, 0.84, 0.27, 0.89, 0.75, 0.905, 0.01, 'b', 0.06],              // the lamp face's top
          [2.075, 0.83, 0.28, 0.62, 0.73, 0.635, 0.006, 'b', 0.05],            // its foot: the front bumper's top
          [2.1, 0.81, 0.3, 0.6, 0.7, 0.615, 0.003, 'b', 0.04]],                // the bumper's face (the cap)
        // (yb + tuck = 0.33, the hubs' height, by both axles: the arches half circles, 0.91 / 1.69 and -1.74 / -0.96)
        eye: { x: -0.21, y: 1.35, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.225, seg: 32, segHi: 64, rim: [0.78, 0.79, 0.82], cap: [0.3, 0.3, 0.32], gap: 0.06 },
      regions: (std) => {
        const XD0 = 0.91, XD1 = -0.19, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.6, 1.3], y: [0.75, 1.3], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.36, 1.6], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [2.04, 2.075], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [2.04, 2.075], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.69, 2.6], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperF', x: [2.075, 2.6], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.6, -1.74], bands: ['tuck', 'side'], y: [-1, 0.64] }, { part: 'bumperR', x: [-2.6, -2.075], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 2.075], bands: ['tuck', 'side', 'window'], y: [-1, 1.1], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [2.04, 2.075], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-2.1, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.6], side: s });   // (the rear doors and quarters: the body's)
        R.push({ part: 'hood', x: [1.02, 2.04], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.6, -1.9], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const CL = [0.2, 0.2, 0.21], AL = [0.66, 0.67, 0.7];   // (the cladding's grained plastic; the rails' and the skid plates' aluminium look)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // the tailgate's face (x at height y, between the bumper's top and the window's foot) and the lamp face's (the nose)
        const F = (y) => -2.075 + 0.015 * (y - 0.655) / 0.365, N = (y) => 2.075 - 0.035 * (y - 0.635) / 0.27;
        // ---- the shell: paint; the side glass, the C-pillar black (the roof floats over it), the sills' tuck in the cladding ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? CL : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (k === 1) return B;                                       // (the tail lamps' corners)
            if (kind === 'gf') return at.x < 0.91 ? G : P;               // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : B;                    // (the door and quarter glass; the C-pillar black)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // (LQ: the side's and the glasshouse's lines as flat faces, as LD.side / LD.band take them, cut at the sections, the doors' cuts and
        //  the polygon's own corners; LD lays them round the arches and the panels at ~60-100 triangles a line, these ~4 a span)
        const LQ = (() => { const DR = [[-0.19, 0.91, -9, 'door']], XS = L.secs.map(q => q.x);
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
        // ---- the glasshouse: black frames round the side glass, the B- and the rear door's pillar black, the A-pillar in paint ----
        const XQ = -1.76;
        LQ.band([[XQ, 0], [0.91, 0], [0.91, 0.06], [XQ, 0.06]], B, null, 0.009);                  // along the belt
        LQ.band([[XQ, 0.93], [0.18, 0.93], [0.18, 0.975], [-1.0, 0.975], [XQ, 1]], B, null, 0.009);   // under the roof's edge
        LQ.band([[-0.3, 0], [-0.17, 0], [-0.17, 0.975], [-0.3, 0.975]], B, null, 0.009);          // the B-pillar (split at the door's edge)
        LQ.band([[-1.08, 0], [-0.98, 0], [-0.98, 0.975], [-1.08, 0.975]], B, null, 0.009);        // the rear door's frame, the quarter glass behind it
        LQ.band([[XQ, 0], [-1.7, 0], [-1.7, 1], [XQ, 1]], B, null, 0.009);                        // the quarter glass's rear frame
        LQ.band([[0.225, 0.86], [0.91, 0.04], [0.91, 1], [0.18, 1]], P, null, 0.01);              // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges: a bead in paint along each crease and down the A-pillar; the cowl's black scuttle ----
        for (const sd of [-1, 1]) {
          const path = [-1.87, 0.18, 0.98].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[1.0, -0.74], [1.045, -0.78], [1.045, 0.78], [1.0, 0.74]], B, 0.006);
        // ---- the side: the cladding (a dark grained band along the sills between the arches and round the bumpers' corners: the
        //      SUV's own), the shut lines of both doors, the handles, the repeaters, the fuel cap ----
        K.deli('crte', () => {}, () => { const R1 = 0.45, s = (y) => Math.sqrt(Math.max(0, R1 * R1 - (y - 0.33) * (y - 0.33))), xf = K.arches[0].x, xr = K.arches[1].x, W = (x) => L.prop(x, 'w') + 0.008;
          const y0 = 0.345, y1 = 0.5;
          LQ.side([[xr + s(y0), y0], [xf - s(y0), y0], [xf - s(y1), y1], [xr + s(y1), y1]], CL, null, 0.006);
          const strip = (xs, part) => { for (const sd of [-1, 1]) for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1];
            face([[a[0], y0, sd * W(a[0])], [b[0], y0, sd * W(b[0])], [b[1], y1, sd * W(b[1])], [a[1], y1, sd * W(a[1])]], CL, [0, 0, sd], { part }); } };
          strip([[-2.084, -2.084], [-2.075, -2.075], [-2.06, -2.06], [-1.9, -1.9], [xr - s(y0), xr - s(y1)]], 'bumperR');
          strip([[xf + s(y0), xf + s(y1)], [1.98, 1.98], [2.04, 2.04], [2.072, 2.072]], 'bumperF'); });
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.91, -0.19, -0.96]) LQ.side([[x - 0.006, 0.5], [x + 0.006, 0.5], [x + 0.006, 0.99], [x - 0.006, 0.99]], D, null, 0.005);
        for (const [xa, xb] of [[1.69, 2.1], [-2.1, -1.74]]) LQ.side([[xa, 0.612], [xb, 0.612], [xb, 0.624], [xa, 0.624]], D, null, 0.005);   // (the bumpers' joints)
        { const SALT = [0.66, 0.64, 0.6], xa = XA + 0.06, xb = XB - 0.06, y0 = 0.35, n = 13, top = [];   // (winter: road salt and slush over the sills' cladding)
          for (let i = 0; i <= n; i++) top.push([xb - (xb - xa) * i / n, y0 + 0.05 + (i % 2 ? 0.018 : 0) + (i % 3 ? 0 : 0.012)]);
          LQ.side([[xa, y0], [xb, y0]].concat(top), SALT, null, 0.009); }
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.05, 0.93, sd * (L.prop(-0.05, 'w') + 0.004), 0.14, 0.03, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.rect(-0.84, 0.94, sd * (L.prop(-0.84, 'w') + 0.004), 0.14, 0.03, B, { dir: fz(sd), host: 'body' });   // (the rear doors' handles)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.55 + Math.cos(i * Math.PI / 3) * 0.05, 0.86 + Math.sin(i * Math.PI / 3) * 0.05, L.prop(-1.55, 'w') + 0.004]), D, { host: 'body' }));
        // ---- the arches' lips: broad cladding round each arch (the SUV's), one primitive each, the body's ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 10, z = sd * (L.prop(A.x, 'w') + 0.01), r0 = A.r - 0.012, r1 = A.r + 0.07;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], CL, [0, 0, sd]); } }, { part: 'body' });
        }
        { // (behind the lamp face, seen once the grille or a lamp is off: dark across the whole opening, 3.5 cm behind the skin in the middle, 4 cm at the lamps, so a dent does not bring paint through it)
          const q = (y, z, d) => [2.075 - (y - 0.641) * 0.1275 - d, y, z], o = { part: 'body', inner: true, sub: 'hole' };
          face([q(0.596, -0.277, 0.035), q(0.596, 0.277, 0.035), q(0.913, 0.277, 0.035), q(0.913, -0.277, 0.035)], [0.07, 0.07, 0.08], [1, 0, 0], o);
          for (const sd of [-1, 1]) face([q(0.596, sd * 0.257, 0.04), q(0.596, sd * 0.718, 0.04), q(0.903, sd * 0.738, 0.04), q(0.913, sd * 0.257, 0.04)], [0.05, 0.05, 0.055], [1, 0, 0], o); }
        // ---- the nose: slim head lamps high on the lamp face, sloping in at their inner ends (parts of their own), a slim upper grille
        //      bar between them (a part of its own) ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', y = 0.8, x = N(y) + 0.008, z = sd * 0.6;
          K.headLamp(x, y, z, 0.1, { shape: 'rect', w: 0.3, h: 0.115, ring: B, host: hz });
          for (const dz of [-0.08, 0.04]) {   // (a projector and a reflector behind the lens, a bulb in each)
            K.discX(x + 0.0055, y, z + sd * dz, 0.04, 8, [0.7, 0.72, 0.76], 1, { host: hz });
            K.discX(x + 0.0065, y, z + sd * dz, 0.016, 6, [1, 0.99, 0.94], 1, { host: hz }); }
          K.rect(x + 0.007, y - 0.045, z, 0.27, 0.014, [0.95, 0.96, 0.98], { host: hz }); } });   // (its running light, a thin strip along its foot)
        K.part('grille', () => K.deli('maska', () => K.grille(N(0.77) + 0.004, 0.77, 0, 0.72, 0.12, { slats: 3 })));
        // ---- the front bumper: the big lower intake, the plate over it, the round fog lamps at its corners, the skid plate ----
        K.part('bumperF', () => {
          K.grille(2.103, 0.42, 0, 0.84, 0.13, { slats: 2 });
          K.rect(2.104, 0.55, 0, 0.34, 0.1, WH);
          K.rect(2.104, 0.325, 0, 0.72, 0.035, AL);
          for (const sd of [-1, 1]) { K.discX(2.103, 0.42, sd * 0.66, 0.045, 8, B, 1); K.discX(2.105, 0.42, sd * 0.66, 0.032, 8, [0.9, 0.9, 0.86], 1); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(2.103, 0.54, sd * 0.62, 0.14, 0.04, AMB, { part: 'bumperF' });
          K.rect(1.8, 0.86, sd * (L.prop(1.8, 'w') + 0.004), 0.06, 0.024, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(2.04, 0.27, 0, 0.13, 0.05, 1.5, 0, B, null, false, { part: 'bumperF' }); K.box(-2.03, 0.27, 0, 0.13, 0.05, 1.5, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: two shallow creases along it (stock: no scoop; the garage's bonnet in their place: mounts.hauba) ----
        K.part('hood', () => K.deli('hauba', () => { for (const sd of [-1, 1]) LD.top([[1.12, sd * 0.36], [1.95, sd * 0.42], [1.95, sd * 0.432], [1.12, sd * 0.372]], K.shade(P, 0.8), 0.004); }));
        K.deli('relijske_luci', () => {   // (winter: an LED bar on two brackets before the lower intake)
          K.box(2.118, 0.42, 0, 0.03, 0.045, 0.72, 0, B, null, false, { part: 'bumperF' });
          K.rect(2.1335, 0.42, 0, 0.68, 0.022, [0.97, 0.98, 1], { part: 'bumperF' });
          for (const sd of [-1, 1]) K.box(2.11, 0.42, sd * 0.24, 0.02, 0.03, 0.03, 0, B, null, false, { part: 'bumperF' }); });
        for (const z of [-0.34, 0.26]) K.bar([1.06, L.topY(1.06, z - 0.26) + 0.012, z - 0.26], [1.0, L.topY(1.0, z + 0.26) + 0.012, z + 0.26], 0.01, B, { n: K.hi ? 4 : 3, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.86, 1.1, sd * 0.95, { col: B, w: 0.12, h: 0.1, d: 0.15, crack: 1 }); });
        // ---- the roof: the rails along its sides on three feet each (the body's: they sink with it) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {});
          for (const sd of [-1, 1]) { const z = sd * 0.56, xs = [-1.78, -0.8, 0.04], y = (x) => L.topY(x, z);
            K.bar([xs[0], y(xs[0]) + 0.035, z], [xs[2], y(xs[2]) + 0.035, z], 0.013, AL, { n: 4 });
            for (const x of xs) K.box(x, y(x) - 0.004, z, 0.06, 0.04, 0.03, 0, B, null, true); } });
        // ---- the roof spoiler over the tailgate's window (the high brake lamp in its trailing face) ----
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.9, W = 0.62, f = 0.16, o = 0.05, k = 0.02, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, -0.25, 0.25, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.26, 0.011, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.75, 1.55, -0.52], [-1.75, 1.55, 0.52]] });
        // ---- the tail: tall lamps at the tailgate's corners (parts of their own: the lit lens, its dark copy behind it, the amber and
        //      the ribs leave together), the garnish across the tailgate, the plate and the wiper on it ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.7, y = 0.84;
          K.tailLamp(F(y) + 0.016, y, z, 0.14, 0.26, { host: tp });
          K.rect(F(y) - 0.004, y, z, 0.136, 0.256, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(F(0.735) - 0.003, 0.735, z, 0.135, 0.04, AMB, { dir: '-x', host: tp });
          for (const yy of [0.8, 0.9]) K.rect(F(yy) - 0.009, yy, z, 0.14, 0.008, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => K.rect(F(0.96) - 0.004, 0.96, 0, 1.2, 0.05, D, { dir: '-x' })));
        K.box(F(0.745) - 0.004, 0.69, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-2.07, 1.03, 0], n ? [-2.069, 1.036, 0.32] : [-1.998, 1.3, 0.34], 0.01, B, { n: K.hi ? 4 : 3, part: 'wiperRear' })));
        // ---- the rear bumper: the reflectors, the skid plate; the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-2.104, 0.52, sd * 0.62, 0.14, 0.04, RED, { dir: '-x' });
          K.rect(-2.104, 0.33, 0, 0.7, 0.035, AL, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-2.12, 0.29, -0.45, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- the aerial (a part of its own): a short whip on the roof's rear ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.6, 0);
          K.box(-1.6, y0 - 0.004, 0, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.6, y0 + 0.012, 0], [-1.84, 1.62, 0], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan, narrowed over the axles ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-2.06, -1.74, 0.82, 0.27], [-1.74, -0.96, 0.6, 0.235], [-0.96, 0.91, 0.84, 0.226], [0.91, 1.69, 0.6, 0.235], [1.69, 2.07, 0.8, 0.27]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [1.05, 1.06, -0.7], [1.05, 1.06, 0.7]);
        K.hinge('trunk', [-1.91, 1.49, -0.58], [-1.91, 1.49, 0.58]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.9, 0.5, sd * 0.87], [0.9, 0.98, sd * 0.87]);
        // ---- Visoki: a generic badge, the handles' grips, the shut lines, a chrome trim along the belt, the plates' characters ----
        if (K.hi) {
          const CH = K.chrome, badge = (x, y, dir, host) => { const o = { host }, sg = dir;
            K.discX(x, y, 0, 0.034, 6, CH, sg, o); K.discX(x + sg * 0.001, y, 0, 0.026, 6, D, sg, o);
            face([[x + sg * 0.002, y + 0.017, 0], [x + sg * 0.002, y - 0.012, -0.016], [x + sg * 0.002, y - 0.012, 0.016]], CH, [sg, 0, 0], o); };
          badge(N(0.8) + 0.008, 0.8, 1, 'body'); badge(F(0.885) - 0.007, 0.885, -1, 'trunk');
          if (!vrata) for (const sd of [-1, 1]) K.box(-0.05, 0.921, sd * (L.prop(-0.05, 'w') + 0.011), 0.12, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (const sd of [-1, 1]) LD.top([[1.06, sd * 0.79], [1.97, sd * 0.73], [1.97, sd * 0.737], [1.06, sd * 0.797]], D, 0.004);   // (the bonnet's shut lines)
          LQ.side([[-0.96, 0.51], [0.91, 0.51], [0.91, 0.517], [-0.96, 0.517]], D, null, 0.005);   // (the doors' at the sill, over the cladding)
          K.rect(F(0.665) - 0.004, 0.665, 0, 1.3, 0.006, D, { dir: '-x', host: 'trunk' });
          LQ.band([[-1.74, 0.06], [0.91, 0.06], [0.91, 0.085], [-1.74, 0.085]], CH, null, 0.01);
          for (const [x, y, dir, host, w, h] of [[2.1035, 0.55, 1, 'bumperF', 0.34, 0.1], [F(0.745) - 0.007, 0.745, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        // the cabin is KOLIBRI's, moved DX forward and DY up (the SUV's higher seating); the seats on risers
        const DX = 0.15, DY = 0.18;
        if (K.hi) K.driver(-0.27 + DX, 1.1 + DY, -0.37, { inner: true, r: 0.12, lean: 0.25, hands: [0.24 + DX, 0.95 + DY, 0.15], feet: [0.6 + DX, 0.3 + DY, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.2, 0.21, 0.24], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          const X = (x) => x + DX, Y = (y) => y + DY;
          K.face([[-1.98, 0.25, 0.78], [0.86, 0.25, 0.78], [0.86, 0.25, -0.78], [-1.98, 0.25, -0.78]], CARP, IN);
          K.box(0.2, 0.248, 0, 1.2, 0.12, 0.26, 0, CARP, CARP, true, IN);
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [X(x), Y(y), z]);
          K.skin([-0.8, -0.14, 0.14, 0.8].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.37;
          K.box(X(0.5), Y(0.835), DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[X(0.42), Y(0.905), DZ - 0.17], [X(0.42), Y(0.905), DZ + 0.17], [X(0.58), Y(0.905), DZ + 0.17], [X(0.58), Y(0.905), DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048, xa = X(0.418), y0 = Y(0.79);
            K.discX(xa, y0, z, r + 0.008, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(X(0.416), y0, z, r, 8, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a), xt = X(0.4145);
              face([[xt, y0 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [xt, y0 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [xt, y0 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [xt, y0 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[X(0.414), y0 - 0.004, z - 0.003], [X(0.414), y0 + 0.004, z + 0.003], [X(0.414), y0 + 0.036, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(X(0.44), Y(0.6), 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[X(0.408), Y(0.745), dz - 0.05], [X(0.408), Y(0.745), dz + 0.05], [X(0.408), Y(0.79), dz + 0.05], [X(0.408), Y(0.79), dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[X(0.406), Y(y), dz - 0.048], [X(0.406), Y(y), dz + 0.048], [X(0.406), Y(y + 0.004), dz + 0.048], [X(0.406), Y(y + 0.004), dz - 0.048]], PL3, BK, IN); }
          face([[X(0.408), Y(0.67), -0.1], [X(0.408), Y(0.67), 0.1], [X(0.408), Y(0.72), 0.1], [X(0.408), Y(0.72), -0.1]], BLK, BK, IN);
          face([[X(0.406), Y(0.687), -0.06], [X(0.406), Y(0.687), 0.03], [X(0.406), Y(0.705), 0.03], [X(0.406), Y(0.705), -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(X(0.407), Y(0.696), dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(X(0.41), Y(0.63), dz, 0.018, 6, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(X(0.417), Y(0.78), sd * 0.66, 0.04, 6, PL3, -1, IN); K.discX(X(0.415), Y(0.78), sd * 0.66, 0.03, 6, [0.03, 0.03, 0.035], -1, IN); }
          face([[X(0.428), Y(0.64), 0.17], [X(0.428), Y(0.64), 0.5], [X(0.418), Y(0.72), 0.5], [X(0.418), Y(0.72), 0.17]], PL2, BK, IN);
          face([[X(0.42), Y(0.7), 0.28], [X(0.42), Y(0.7), 0.35], [X(0.419), Y(0.708), 0.35], [X(0.419), Y(0.708), 0.28]], BLK, BK, IN);
          { const C = [X(0.29), Y(0.95), DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [X(0.47), Y(0.81), DZ], 0.028, PL, inn({ n: 6 })); }
          // the front seats: grey cloth, black bolsters, on their risers; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.37, x0 = X(-0.22);
            K.box(x0, 0.25, z, 0.4, Y(0.32) - 0.25, 0.34, 0, SEAT2, SEAT2, true, IN);
            K.box(x0, Y(0.32), z, 0.46, 0.13, 0.42, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, Y(0.4), z + s2 * 0.215, 0.44, 0.08, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, Y(0.47), z - 0.19], [x0 - 0.25, Y(0.47), z + 0.19], [x0 - 0.36, Y(1.08), z + 0.17], [x0 - 0.36, Y(1.08), z - 0.17]], 0.09, SEAT, IN);
            K.plate([[x0 - 0.35, Y(1.0), z - 0.11], [x0 - 0.35, Y(1.0), z + 0.11], [x0 - 0.37, Y(1.12), z + 0.1], [x0 - 0.37, Y(1.12), z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.33, Y(1.03), z + sd * 0.17], [x0 + 0.08, Y(0.5), z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (three places), the load cover over the boot
          K.box(X(-1.0), 0.25, 0, 0.42, Y(0.3) - 0.25, 1.24, 0, SEAT2, SEAT2, true, IN);
          K.box(X(-1.0), Y(0.3), 0, 0.42, 0.15, 1.3, 0, SEAT2, SEAT, true, IN);
          K.plate([[X(-1.2), Y(0.45), -0.66], [X(-1.2), Y(0.45), 0.66], [X(-1.3), Y(0.98), 0.64], [X(-1.3), Y(0.98), -0.64]], 0.08, SEAT, IN);
          for (const zz of [-0.42, 0, 0.42]) K.plate([[X(-1.29), Y(0.93), zz - 0.09], [X(-1.29), Y(0.93), zz + 0.09], [X(-1.31), Y(1.02), zz + 0.085], [X(-1.31), Y(1.02), zz - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.22, 1.1, 0.76], [-1.22, 1.1, -0.76], [-2.0, 1.04, -0.74], [-2.0, 1.04, 0.74]], PL, IN);
          // the console: the gear lever, the hand brake
          K.box(X(0.18), 0.37, 0, 0.32, Y(0.42) - 0.37, 0.2, 0, PL2, PL, true, IN);
          K.cyl([X(0.2), Y(0.42), 0], [X(0.2), Y(0.46), 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([X(0.2), Y(0.44), 0], [X(0.17), Y(0.6), 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(X(0.168), Y(0.595), 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(X(-0.12), 0.37, 0, 0.32, Y(0.33) - 0.37, 0.1, 0, PL, PL, true, IN);
          K.bar([X(0.0), Y(0.34), 0], [X(-0.25), Y(0.42), 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[X(0.6), Y(0.3) - 0.1, DZ + dz - 0.03], [X(0.6), Y(0.3) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz + 0.03], [X(0.62), Y(0.38) - 0.1, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the front doors' cards (inside each door, going with it)
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.81, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.36, 0.84, z, 1.0, 0.32, PL, Object.assign({ dir }, oo));
            K.rect(0.31, 0.86, z - sd * 0.002, 0.76, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.28, 0.76, z - sd * 0.03, 0.5, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.62, 0.93, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.6, 0.55, z - sd * 0.003, 0.16, 0.14, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } }
        for (const sd of [-1, 1]) {   // (the B- and the C-pillar's posts: a stripped shell's roof stands on them)
          K.bar([-0.24, 1.0, sd * 0.81], [-0.24, 1.52, sd * 0.68], 0.04, D, { n: 3, inner: true, part: 'body' });
          K.bar([-1.82, 1.02, sd * 0.8], [-1.86, 1.47, sd * 0.62], 0.045, D, { n: 3, inner: true, part: 'body' });
        }
        K.engine(1.55, 0.38, 0, { l: 0.5, w: 0.7, h: 0.42 });
        K.box(1.55, 0.8, 0, 0.36, 0.05, 0.5, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.25, 0.55, 0.55, 0.22, 0.18, 0.16, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.27, 0.66, -0.55], [1.27, 0.82, -0.55], 0.09, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.3, 0.55, sd * 0.66, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(1.18, 0.75, -0.25, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper and the tail's (seen once a bumper hangs or is off) ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.96, 0.5, 0, 1.5, 0.36, K.shade(P, 0.62), od('x'));
          K.box(2.0, 0.34, 0, 0.05, 0.44, 1.0, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.42, 0.52, 0.62, 0.72]) K.rect(2.0265, y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.986, 0.52, sd * 0.75, 0.07, 0.36, K.shade(P, 0.8), od('x'));
            K.rect(1.94, 0.5, sd * 0.79, 0.13, 0.36, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.97, 0.5, sd * 0.45, 0.14, 0.09, ST, od('y')); }
          K.rect(1.985, 0.32, 0, 1.5, 0.05, ST, od('x'));
          K.box(2.065, 0.36, 0, 0.05, 0.1, 1.45, 0, ST, null, true, o);
          K.rect(-2.0, 0.46, 0, 1.5, 0.32, K.shade(P, 0.62), od('-x'));
          K.box(-2.065, 0.36, 0, 0.05, 0.1, 1.45, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): under the cowl back over the dash ----
        { const A = [1.0, 1.075, 0], E = [0.7, 1.035, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [1.0, 1.075, sd * 0.3], C = [0.99, 1.035, sd * 0.8], D = [0.7, 1.02, sd * 0.8], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
