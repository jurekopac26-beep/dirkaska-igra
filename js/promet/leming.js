/* Prometno vozilo 'leming' (Promet sev, docs/promet-sev.md) — LEMING: kompaktna kombilimuzina s petimi vrati, 4.3 m, v prometu na
   severnoevropskih progah; uporabnik ga ne izbere. Razred in mere kot najpogostejsa kompaktna kombilimuzina finskega in svedskega voznega
   parka (4.3 m, medosje 2.68 m, 1.79 m siroko), oblika svoja: ozki zarometi, siroka sestkotna odprtina z dvema letvama, brez meglenk,
   brez okna v C-stebricku; brez znamk, logotipov in napisov.
   Zimski videz (sever: zima, viri v docs/promet-sev.md): LED letev pred spodnjo odprtino, sol in umazanija na pragovih.
   Osnova: tukan.js (isti risar v KOLIBRIJEVIH enotah, raztegnjen na 4.3 x 1.79 m: K.sx 1.268). Podrobnost in skoda kot KOLIBRI. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'leming', name: 'LEMING', cat: 'mali', ord: 141, traffic: 'sev',
    colors: [0xc8302c, 0xc0c4c8, 0x8fb4d8, 0xe6e8e6],   // (rdeca, srebrna, svetlo modra, bela; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Kompaktna kombilimuzina v prometu Severne Evrope.',
    phys: { mass: 1300, a: 1.3132, b: 1.3639, kI: 1.05, kw: 96, redline: 6500, idle: 800, gears: [3.55, 1.95, 1.28, 0.97, 0.78], final: 4.07, rw: 0.29, cDrag: 0.33, len: 4.3, wid: 1.79, steerMax: 0.62,
      spinK: 0.4, roof0: 0 },   // (roof0: its roof caved in
      // from the first per cent of damage, more with every one: core.js roofOf)
    arc: { amax: 1.5, kv: 2.1, rmin: 4.4 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 3, grip: 5, weight: 7, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.27, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.94, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.14, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.14, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.62, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.62, lz: 1, k: 'QR' }, { id: 'EL', g: 2, lx: -0.26, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.26, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P8: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.05, turbo: 0.4, loud: 0.7 },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial', grille: 'nose panel' },
    parts: { set: 'car', ht: 1.4, y0: 0.18, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (the four fenders the body's: they dent, they never come off)
      extra: {
        door2L: { z: 2, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.26, lz: -1, y: 0.85 },
        door2R: { z: 3, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.26, lz: 1, y: 0.85 },
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.4, h: 0.05, lx: -0.91, lz: 0, f: 0.97 },
        // (the head lamps parts of their own: a hit on their corner knocks one out of the lamp face)
        // (the face in a head-on knock with a car: the lamps and the nose panel off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: -0.64, f: 0.47 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: 0.64, f: 0.47 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.27, h: 0.08, lx: 0.99, lz: 0, y: 0.67 },
        // (the tail lamps likewise, out of their strips on the rear quarters; the number plate and the rear wiper mounted on the tailgate
        // (on: they turn with it when it hangs open, go with it when it goes), off before it opens (0.6 x 0.78); the front wipers on the
        // cowl after the bumper; the aerial on the roof's right rear: a side swipe or a rear right corner snaps it)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: -0.84, f: 0.5 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: 0.84, f: 0.5 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, f: 0.41, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.97, lz: 0.23, f: 0.66, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.47, lz: -0.05, f: 0.64 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.7, lz: 0.49, f: 1.0 },
      },
      // (where the look has them, a lost one flies off from there: the tailgate is the near-vertical tail, the bonnet short, the mirrors
      // at the door glass's front corner; the doors by their ranges' middles, the bonnet with its scoop: on the road they lie as tall as
      // their h says)
      over: { hood: { lx: 0.726, y: 0.85, h: 0.06 }, trunk: { lx: -0.95, y: 0.9 }, doorL: { lx: 0.196, y: 0.82 }, doorR: { lx: 0.196, y: 0.82 },
        door2L: { lx: -0.26, y: 0.82 }, door2R: { lx: -0.26, y: 0.82 }, mirrorL: { lx: 0.39, y: 0.97 }, mirrorR: { lx: 0.39, y: 0.97 } },
    },
    // where the garage's parts go (js/deli.js, look units): the wing over the roof's rear edge (x; w the roof's half width there) in the
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 1400, inner: 1450 }, budgetHi: { inner: 1850 },   // (its cabin: the dashboard with its dials, the wheel, the buckets, the doors' cards: the inner block over a car's 800 / 1200; drawn only once a door opens, a pane breaks or a part is off; the last 50 of the inner block: the openings behind the lamps and the grille)
      body: { len: 3.39, wid: 1.47, door: [0.75, -0.085], bumpY: [0.535, 0.545],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.69, 0.695, 0.24, 0.535, 0.62, 0.545, 0.004, 'b', 0.1],     // the rear bumper's face (the cap)
          [-1.665, 0.712, 0.225, 0.545, 0.6, 0.56, 0.006, 'b', 0.1],          // its top: the tailgate's lower panel from here, the tall lamps beside it
          [-1.645, 0.715, 0.22, 0.9, 0.58, 0.915, 0.008, 'gr', 0.1],          // the rear window's foot
          [-1.53, 0.725, 0.2, 0.93, 0.56, 1.395, 0.04, 'r', 0.09],            // the roof's rear edge (the spoiler over it): the wide solid C-pillar from here
          [-1.3, 0.73, 0.185, 0.93, 0.59, 1.415, 0.045, 'r', 0.105],          // the C-pillar's front: the rear door's glass from here (no quarter window)
          [0.1, 0.735, 0.18, 0.88, 0.62, 1.42, 0.045, 'gf', 0.11],            // the windscreen's top
          [0.8, 0.735, 0.18, 0.87, 0.7, 0.9, 0.045, 'b', 0.11],               // its base (the cowl): the bonnet
          [1.62, 0.715, 0.19, 0.8, 0.665, 0.815, 0.012, 'b', 0.1],            // the bonnet's front edge
          [1.66, 0.71, 0.22, 0.79, 0.655, 0.805, 0.008, 'b', 0.1],            // the lamp face's top
          [1.685, 0.705, 0.225, 0.525, 0.645, 0.535, 0.004, 'b', 0.1],        // its foot: the front bumper's top
          [1.7, 0.695, 0.235, 0.515, 0.625, 0.525, 0.002, 'b', 0.1]],         // the bumper's face (the cap)
        // (yb + tuck = 0.29, the hubs' height, by both axles: the arches [0.75, 1.3206] and [-1.3606, -0.79] in look units)
        eye: { x: -0.26, y: 1.22, style: 'closed' },
      },
      wheels: { style: 'std', w: 0.175, seg: 32, segHi: 64, rim: [0.74, 0.75, 0.78], cap: [0.3, 0.3, 0.32], gap: 0.05, spokes: 10 },
      regions: (std) => {
        const XD0 = 0.75, XB = -0.085, XD1 = -0.79, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.4, 1.1], y: [0.62, 1.14], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XB, XD0], bands: ['side', 'window'], y: [0.31, 1.45], side: s },
          { part: 'door2' + s, x: [XD1, XB], bands: ['side', 'window'], y: [0.31, 1.45], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the nose panel, its sides with the lamps: nothing of it left to cover the dark openings
        // behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.66, 1.685], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.66, 1.685], bands: ['edge'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.3206, 2.4], bands: ['tuck', 'side'], y: [-1, 0.535] }, { part: 'bumperF', x: [1.685, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.3606], bands: ['tuck', 'side'], y: [-1, 0.545] }, { part: 'bumperR', x: [-2.4, -1.665], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.685], bands: ['tuck', 'side', 'window'], y: [-1, 0.95], side: s });   // (the front fenders: the body's, never off)
        for (const s of 'LR') R.push({ part: 'body', x: [1.66, 1.685], bands: ['edge'], side: s });   // (the lamp face's corners)
        for (const s of 'LR') R.push({ part: 'body', x: [-1.7, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.4], side: s });   // (the rear quarters: the body's, never off)   // (the lamp strips, the D-pillars)
        R.push({ part: 'hood', x: [0.8, 1.66], bands: ['window', 'edge', 'crown'], top: true });   // (the bonnet ends at the lamp face's top)
        R.push({ part: 'trunk', x: [-2.4, -1.53], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        // a flat polygon facing out (its winding turned to the side out points to)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the side glass (from the D-pillar to the A-pillar), the tail lamps' strips black, the sills a shade darker
        //      between the arches; the windscreen and the tailgate's window the loft's top there, in glass (no lining) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (k === 1) return B;                                       // (the tail lamps' strips)
            if (kind === 'gf') return at.x < 0.75 ? G : P;               // (the side glass's front corner)
            if (kind === 'r') return k === 4 ? G : P;                    // (the doors' glass; the solid C-pillar)
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;                 // (the top: the windscreen, the tailgate's window; else the roof, the bonnet)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });   // (the windscreen shaded as if curved; the tailgate's window not down: seen from above it would mirror the ground)
        const LD = L.decal;
        // (LQ: the side's and the glasshouse's lines as flat faces, as LD.side / LD.band take them, cut at the sections, the doors' cuts and
        //  the polygon's own corners; LD lays them round the arches and the panels at ~60-100 triangles a line, these ~4 a span)
        const LQ = (() => { const DR = [[-0.085, 0.75, -9, 'door'], [-0.79, -0.085, -9, 'door2']], XS = L.secs.map(q => q.x);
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
        // ---- the glasshouse: black frames round the side glass, the B-pillar black, the A-pillar's foot in paint. The black frames all at one
        //      height (no frame's edge shows through another's), their tops under the roof's bead by the B-pillar (it never cuts teeth into
        //      them), up to the crease at the D-pillar; the belt and the quarter window's rear frame 2 cm onto the D-pillar ----
        const XQ = -1.32;
        LQ.band([[XQ, 0], [0.75, 0], [0.75, 0.06], [XQ, 0.06]], B, null, 0.009);                 // along the belt
        LQ.band([[XQ, 0.915], [0.1, 0.915], [0.1, 0.975], [-0.5, 0.975], [XQ, 1]], B, null, 0.009);   // under the roof's edge
        LQ.band([[-0.14, 0], [-0.03, 0], [-0.03, 0.975], [-0.14, 0.975]], B, null, 0.009);       // the B-pillar (split at the doors' edge)
        LQ.band([[XQ, 0], [-1.25, 0], [-1.25, 1], [XQ, 1]], B, null, 0.009);                      // the rear door glass's rear frame
        LQ.band([[0.14, 0.86], [0.75, 0.04], [0.75, 1], [0.1, 1]], P, null, 0.01);              // the A-pillar (paint, over the glass's edge)
        // ---- the roof's edges rounded: a bead in paint along each crease of the roof and down the A-pillar to the cowl (the drip rail's
        //      moulding: the slab's sharp edge catches the light round); the cowl's black scuttle panel at the windscreen's foot ----
        for (const sd of [-1, 1]) {
          const path = [-1.51, 0.1, 0.78].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.79, -0.62], [0.83, -0.66], [0.83, 0.66], [0.79, 0.62]], B, 0.006);
        // ---- the side: the stripe and its line from the tail to the nose (between the arches on the side, to their lips; behind the rear
        //      wheel and ahead of the front one flat strips on the bumpers' sides, from the arch's lip to the end, split where the side
        //      bends), the shut lines, the handles, the repeaters, the fuel cap ----
        //      (the garage's racing stripes over the top with it: K.deli, mounts.crte; the side stripe stays, the car's own round them)
        K.deli('crte', () => {});   // (no stripe of its own; the garage's racing stripes in its place)
        // (the garage's decals, sun strip and calipers: K.deli, mounts.nalepke, soncni_pas, celjusti)
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.75, -0.085, -0.79]) LQ.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 0.9], [x - 0.006, 0.9]], D, null, 0.005);
        for (const [xa, xb] of [[1.3206, 1.7], [-1.69, -1.3606]]) LQ.side([[xa, 0.529], [xb, 0.529], [xb, 0.541], [xa, 0.541]], D, null, 0.005);   // (the bumpers' joints)
        { // (winter: road salt and slush dried on the sills between the arches, its top edge ragged; docs/promet-sev.md)
          const SALT = [0.66, 0.64, 0.6], xa = -0.77, xb = 0.73, y0 = 0.25, N = 9, top = [];
          for (let i = 0; i <= N; i++) top.push([xb - (xb - xa) * i / N, y0 + 0.04 + (i % 2 ? 0.016 : 0) + (i % 3 ? 0 : 0.01)]);
          LQ.side([[xa, y0], [xb, y0]].concat(top), SALT, null, 0.004); }
        const HX = [[0.03, 'door'], [-0.68, 'door2']], HZ = (x) => L.prop(x, 'w') + 0.004;
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, h] of HX) K.rect(x, 0.83, sd * HZ(x), 0.12, 0.024, K.shade(P, 0.7), { dir: fz(sd), host: h + (sd < 0 ? 'L' : 'R') }); });   // (the garage's doors: mounts.vrata)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.12 + Math.cos(i * Math.PI / 3) * 0.045, 0.8 + Math.sin(i * Math.PI / 3) * 0.045, L.prop(-1.12, 'w') + 0.004]), D, { host: 'body' }));   // (the fuel cap; the garage's in its place: mounts.zamasek)
        // ---- the wheel arches' lips: a band round each arch's rim just off the side, round with the round tyres (the loft cuts the arch in
        //      six), a shade under the paint; one primitive each, the body's (the fenders never come off) ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 10, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });   // (by name: by its point the front one would be the mirror's)
        }
        // ---- the nose: wide low rectangular head lamps on the lamp face (parts of their own: no chrome bar, a dark surround), a body-coloured
        //      panel between them with one slim black slot (the garage's head lamps and grille in their places: mounts.zarometi, maska) ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          K.headLamp(1.678, 0.71, sd * 0.47, 0.06, { shape: 'rect', w: 0.34, h: 0.095, ring: D, host: hz });
          K.discX(1.6835, 0.7, sd * 0.4, 0.045, 8, [0.7, 0.72, 0.76], 1, { host: hz });       // (the projector by the slot, the reflector strip out by the corner)
          K.discX(1.6845, 0.7, sd * 0.4, 0.018, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(1.6835, 0.7, sd * 0.53, 0.17, 0.05, [0.72, 0.74, 0.78], { host: hz });
          K.rect(1.6838, 0.735, sd * 0.53, 0.17, 0.012, AMB, { host: hz }); } });
        K.deli('maska', () => {
          const x = (y) => 1.6849 - (y - 0.54) * 0.0911, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the nose's skin between the lamps; a flat plate on it)
          // (behind the lamp face, seen once a head-on knock has the nose panel or a lamp off: the radiator's slats across its whole core, just ahead of it so a
          // dent takes both in alike, a dark socket at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 17; i++) face(q(0.489 + i * 0.0187, 0.489 + (i + 1) * 0.0187, 0.43, -0.034), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.489, 0.42], [0.489, 0.65], [0.803, 0.645], [0.808, 0.42]].map(([y, z]) => [x(y) - 0.039, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the nose panel with the slot in it: a part of its own, off in a head-on knock)
            for (const [a, b] of [[-0.27, -0.1547], [-0.1545, -0.0001], [0.0001, 0.1545], [0.1547, 0.27]]) face([[x(0.555) + 0.007, 0.555, a], [x(0.555) + 0.007, 0.555, b], [x(0.79) + 0.007, 0.79, b], [x(0.79) + 0.007, 0.79, a]], P, [1, 0, 0]);
            // (four strips: it crumples in a knock, and each lies inside one column of the near body's coarse grid (rdPmCoarse) and drops out of it: that body's triangles stay as few as they were)
            face(q(0.555, 0.79, 0.27, 0.007), [0.3, 0.3, 0.32], [-1, 0, 0], { inner: true });   // (and its back, seen when it lies face down)
            K.grille(1.683, 0.7, 0, 0.5, 0.025, { slats: 0 });
          });
        });
        // ---- the front bumper: a wide low intake with three slats, the plate over it, round fog lamps in the bumper's corners; the indicators
        //      (on the bumper, the repeaters on the fenders), the black lips under the bumpers (mounts.zmigavci, mounts.aero) ----
        K.part('bumperF', () => {
          K.grille(1.703, 0.33, 0, 1.08, 0.15, { slats: 2 });   // (a wide intake, no fog lamps)
          for (const sd of [-1, 1]) {   // (its outer corners cut in paint: a hexagon)
            face([[1.7045, 0.405, sd * 0.541], [1.7045, 0.405, sd * 0.45], [1.7045, 0.33, sd * 0.541]], P, [1, 0, 0]);
            face([[1.7045, 0.255, sd * 0.541], [1.7045, 0.255, sd * 0.48], [1.7045, 0.3, sd * 0.541]], P, [1, 0, 0]); }
          K.rect(1.704, 0.46, 0, 0.34, 0.1, WH);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(1.703, 0.45, sd * 0.47, 0.13, 0.035, AMB, { part: 'bumperF' });
          K.rect(1.2, 0.72, sd * (L.prop(1.2, 'w') + 0.003), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(1.64, 0.19, 0, 0.13, 0.05, 1.28, 0, B, null, false, { part: 'bumperF' }); K.box(-1.63, 0.2, 0, 0.13, 0.045, 1.24, 0, B, null, false, { part: 'bumperR' }); });
        // ---- the bonnet: plain, no scoop (the garage's bonnet in its place: mounts.hauba) ----
        K.part('hood', () => K.deli('hauba', () => {}));
        // ---- the garage's extra lamps (none stock: K.deli, mounts.relijske_luci) ----
        K.deli('relijske_luci', () => {   // (winter: a slim LED driving-light bar before the lower intake, Finnish fashion; docs/promet-sev.md)
          K.box(1.718, 0.33, 0, 0.03, 0.045, 0.6, 0, B, null, false, { part: 'bumperF' });
          K.rect(1.7335, 0.33, 0, 0.56, 0.022, [0.97, 0.98, 1], { part: 'bumperF' }); });
        // ---- the windscreen's wipers (a part: both blades come off together) ----
        for (const z of [-0.3, 0.22]) K.bar([0.835, L.topY(0.835, z - 0.22) + 0.012, z - 0.22], [0.79, L.topY(0.79, z + 0.22) + 0.012, z + 0.22], 0.01, B, { n: K.hi ? 4 : 3, part: 'wiperFront' });
        // ---- the mirrors (in the paint) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.66, 0.98, sd * 0.79, { col: P, w: 0.1, h: 0.09, d: 0.14, crack: 1 }); });   // (crack: its glass breaks, it folds in: Razbijanje · nov način; the garage's: mounts.ogledala)
        // ---- the roof spoiler: a small lip on the roof's rear edge, following the roof's crown across, kicked up a little over the
        //      tailgate's window, its ends rounded down; its trailing face a shade darker, its underside dark, the high brake lamp in the
        //      trailing face (the garage's wing in its place: K.deli, mounts.krilo) ----
        // ---- the roof (the garage's: a sunroof in it, mounts.streha; a scoop on it, mounts.stresna_zajemalka; stock: neither) ----
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.53, W = 0.55, f = 0.16, o = 0.065, k = 0.022, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };   // (its underside back to the leading edge under the roof)
          K.skin([-W, -W + 0.05, -0.25, 0.25, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.24, 0.011, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.36, 1.43, -0.5], [-1.36, 1.43, 0.5]] });
        // ---- the tail: the lamps in their strips on the rear quarters (parts of their own: the lit lens, its dark copy in the body behind
        //      it (a smashed lamp's, the piece's face), the amber top and the ribs leave together; the strip stays, black), the garnish
        //      on the tailgate between them; the number plate (a thin plate) and the wiper mounted on the tailgate (parts of their own) ----
        //      (the garage's tail lamps, tailgate and exhaust in their places: K.deli, mounts.zadnje_luci, prtljaznik, auspuh)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';   // (tall, upright, in the rear face's corners)
          K.tailLamp(-1.672, 0.73, sd * 0.6, 0.11, 0.3, { host: tp });
          K.rect(-1.669, 0.73, sd * 0.6, 0.106, 0.296, [0.26, 0.03, 0.03], { dir: '-x', host: tp });   // (3 mm behind the lit face: unseen while it is there; the lamp clear of the sloping rear face)
          K.rect(-1.676, 0.61, sd * 0.6, 0.105, 0.045, AMB, { dir: '-x', host: tp });
          K.rect(-1.676, 0.665, sd * 0.6, 0.105, 0.04, [0.85, 0.85, 0.86], { dir: '-x', host: tp });   // (the reversing lamp)
          for (const y of [0.75, 0.82]) K.rect(-1.677, y, sd * 0.6, 0.11, 0.008, [0.26, 0.03, 0.03], { dir: '-x', host: tp });   // (the lens' ribs)
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => K.rect(-1.649, 0.875, 0, 0.9, 0.022, D, { dir: '-x' })));   // (a slim dark strip under the glass)
        K.box(-1.663, 0.625, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        // (the garage's louvres over the window: K.deli, mounts.zaluzije; the wiper then parked along the window's foot, under them)
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.652, 0.885, 0], n ? [-1.652, 0.89, 0.32] : [-1.602, 1.16, 0.34], 0.01, B, { n: K.hi ? 4 : 3, part: 'wiperRear' })));   // (its pivot on the panel under the glass; 2 cm off the glass: over a broken window's crack decal)
        // ---- the rear bumper: the reflectors (its black valance with the front's lip: aero); the exhaust under it ----
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-1.694, 0.44, sd * 0.53, 0.14, 0.04, RED, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-1.72, 0.25, -0.42, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});   // (stock: none; the garage's on the bumpers, behind the wheels)
        // ---- the aerial (a part of its own): a foot on the roof by the spoiler, the whip raked far back, under the spoiler's top (the
        //      showroom frames the car by its height); it sinks with a crushed roof (the garage's antennas in its place: K.deli,
        //      mounts.antena) ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.1, 0.36);
          K.box(-1.1, y0 - 0.004, 0.36, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.1, y0 + 0.012, 0.36], [-1.45, 1.47, 0.36], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- the underbody: a black floor pan under the whole car, narrowed between the wheels over the axles (no seeing the road
        //      through the car from a low angle or through an open door) ----
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.655, -1.3606, 0.655, 0.226], [-1.3606, -0.79, 0.52, 0.2], [-0.79, 0.75, 0.672, 0.186], [0.75, 1.3206, 0.52, 0.19], [1.3206, 1.683, 0.645, 0.226]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.83, 0.905, -0.6], [0.83, 0.905, 0.6]);
        K.hinge('trunk', [-1.535, 1.39, -0.5], [-1.535, 1.39, 0.5]);
        for (const sd of [-1, 1]) for (const [h, x] of [['door', 0.74], ['door2', -0.1]]) K.hinge(h + (sd < 0 ? 'L' : 'R'), [x, 0.4, sd * 0.73], [x, 0.85, sd * 0.73]);
        // ---- Visoki (Nastavitve · Detajli avtov; the player's and the showroom's car on a computer): the small details. A generic badge
        //      (a chrome hexagon, a dark field, a chevron) on the grille and on the tailgate; the handles raised out of their recesses; the
        //      shut lines (the bonnet's along the fenders, the doors' at the sill, the tailgate's over the bumper); a chrome trim along the
        //      belt; the plates framed, dark bars for their characters ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of HX) K.box(x, 0.821, sd * (HZ(x) + 0.006), 0.1, 0.016, 0.012, 0, K.shade(P, 0.85), null, false, { host: h + (sd < 0 ? 'L' : 'R') });   // (the handles' grips: the stock doors')
          for (const sd of [-1, 1]) LD.top([[0.83, sd * 0.655], [1.61, sd * 0.645], [1.61, sd * 0.652], [0.83, sd * 0.662]].map(([x, z]) => [x, z]), D, 0.004);   // (the bonnet's shut lines)
          LQ.side([[-0.79, 0.33], [0.75, 0.33], [0.75, 0.337], [-0.79, 0.337]], D, null, 0.005);   // (the doors' at the sill)
          K.rect(-1.667, 0.556, 0, 1.0, 0.006, D, { dir: '-x', host: 'trunk' });   // (the tailgate's over the bumper)
          for (const [x, y, dir, host, w, h] of [[1.7035, 0.45, 1, 'bumperF', 0.34, 0.1], [-1.666, 0.625, -1, 'plate', 0.32, 0.11]]) {   // (the plates: a dark frame, four bars)
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.17, 1.13, -0.31, { inner: true, r: 0.12, lean: 0.25, hands: [0.29, 0.96, 0.15], feet: [0.65, 0.3, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });   // (Visoki: the driver at the wheel, left; his hands' and feet's z: out from his middle)
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin; the B- and the D-pillar's posts;
        //      the turbo three across the bay with its intercooler under the scoop, the radiator behind the grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.46, 0.07, 0.07], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          // the carpet over the floor, the tunnel up the middle
          K.face([[-1.52, 0.217, 0.65], [0.68, 0.217, 0.65], [0.68, 0.217, -0.65], [-1.52, 0.217, -0.65]], CARP, IN);
          K.box(0.05, 0.215, 0, 1.0, 0.11, 0.24, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its face falling to the knees, its top under the cowl's; the binnacle over the two dials on the
          // driver's side (left: their rims, the scales' ticks, the needles), the vents, the radio with its lit display and knobs, the
          // heater's three knobs, the round vents at the ends, the glovebox's lid
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31;
          K.box(0.5, 0.835, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[0.42, 0.905, DZ - 0.17], [0.42, 0.905, DZ + 0.17], [0.58, 0.905, DZ + 0.17], [0.58, 0.905, DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048;
            K.discX(0.418, 0.79, z, r + 0.008, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(0.416, 0.79, z, r, 8, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4145, 0.79 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4145, 0.79 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.414, 0.786, z - 0.003], [0.414, 0.794, z + 0.003], [0.414, 0.826, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.44, 0.6, 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[0.408, 0.745, dz - 0.05], [0.408, 0.745, dz + 0.05], [0.408, 0.79, dz + 0.05], [0.408, 0.79, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[0.406, y, dz - 0.048], [0.406, y, dz + 0.048], [0.406, y + 0.004, dz + 0.048], [0.406, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.408, 0.67, -0.1], [0.408, 0.67, 0.1], [0.408, 0.72, 0.1], [0.408, 0.72, -0.1]], BLK, BK, IN);
          face([[0.406, 0.687, -0.06], [0.406, 0.687, 0.03], [0.406, 0.705, 0.03], [0.406, 0.705, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.407, 0.696, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.41, 0.63, dz, 0.018, 6, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.417, 0.78, sd * 0.56, 0.04, 6, PL3, -1, IN); K.discX(0.415, 0.78, sd * 0.56, 0.03, 6, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.428, 0.64, 0.17], [0.428, 0.64, 0.46], [0.418, 0.72, 0.46], [0.418, 0.72, 0.17]], PL2, BK, IN);
          face([[0.42, 0.7, 0.28], [0.42, 0.7, 0.35], [0.419, 0.708, 0.35], [0.419, 0.708, 0.28]], BLK, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          { const C = [0.34, 0.96, DZ], ax = [0.6, -0.8], R = 0.165, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.5, 0.82, DZ], 0.028, PL, inn({ n: K.hi ? 6 : 4 })); }
          // the front seats: buckets, red cloth with black bolsters, a headrest each; the belts across
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.12;
            K.box(x0, 0.32, z, 0.46, 0.13, 0.4, 0, SEAT2, SEAT, true, IN);
            if (K.hi) for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.4, z + s2 * 0.205, 0.44, 0.1, 0.06, 0, SEAT2, SEAT2, true, IN);   // (the bolsters: Visoki only)
            K.plate([[x0 - 0.25, 0.47, z - 0.18], [x0 - 0.25, 0.47, z + 0.18], [x0 - 0.38, 1.08, z + 0.162], [x0 - 0.38, 1.08, z - 0.162]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.5, z + s2 * 0.2], [x0 - 0.3, 0.52, z + s2 * 0.2], [x0 - 0.4, 0.98, z + s2 * 0.19], [x0 - 0.32, 0.98, z + s2 * 0.19]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.37, 1.0, z - 0.11], [x0 - 0.37, 1.0, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]], 0.07, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
            K.bar([x0 - 0.33, 1.03, z + sd * 0.17], [x0 + 0.08, 0.5, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench (its cushion, its back, two headrests), the parcel shelf
          K.box(-0.82, 0.3, 0, 0.42, 0.15, 1.0, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.02, 0.45, -0.5], [-1.02, 0.45, 0.5], [-1.12, 1.0, 0.49], [-1.12, 1.0, -0.49]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.11, 0.95, sd * 0.28 - 0.09], [-1.11, 0.95, sd * 0.28 + 0.09], [-1.13, 1.04, sd * 0.28 + 0.085], [-1.13, 1.04, sd * 0.28 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.2, 0.96, 0.62], [-1.2, 0.96, -0.62], [-1.58, 0.96, -0.6], [-1.58, 0.96, 0.6]], PL, IN);
          // the console: the gear lever (its gaiter, the knob), the hand brake
          K.box(0.18, 0.32, 0, 0.32, 0.1, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.2, 0.42, 0], [0.2, 0.46, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.2, 0.44, 0], [0.17, 0.6, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.168, 0.595, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.12, 0.27, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.0, 0.34, 0], [-0.25, 0.42, 0], 0.014, PL3, inn());
          // the pedals (no interior mirror: hanging from the roof it held the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.6, 0.3, DZ + dz - 0.03], [0.6, 0.3, DZ + dz + 0.03], [0.62, 0.38, DZ + dz + 0.03], [0.62, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a red insert, the arm rest, the pull, the window's crank, the speaker
          for (const sd of [-1, 1]) for (const [h, dx, k] of [['door', 0.13, 1], ['door2', -0.64, 0.7]]) { const host = h + (sd < 0 ? 'L' : 'R'), z = sd * 0.675, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.2 + dx, 0.68, z, 0.82 * k, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(0.17 + dx, 0.7, z - sd * 0.002, 0.62 * k, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.14 + dx, 0.6, z - sd * 0.03, 0.42 * k, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.42 * k + dx, 0.76, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.4 * k + dx, 0.42, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([-0.15 * k + dx, 0.7, z - sd * 0.004], [-0.1 * k + dx, 0.66, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); } }
        for (const sd of [-1, 1]) {   // (the B- and the D-pillar's posts: a stripped shell's roof stands on them; inside the pillars as they lean in)
          K.bar([-0.085, 0.92, sd * 0.68], [-0.085, 1.38, sd * 0.56], 0.035, D, { n: 3, inner: true, part: 'body' });
          K.bar([-1.38, 0.92, sd * 0.66], [-1.42, 1.37, sd * 0.52], 0.04, D, { n: 3, inner: true, part: 'body' });
        }
        K.engine(1.24, 0.3, 0, { l: 0.4, w: 0.62, h: 0.36 });
        K.box(1.24, 0.69, 0, 0.3, 0.05, 0.42, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };   // (round the engine: the battery, the air filter's drum, the strut tops, the brake fluid's reservoir)
          K.deli('akumulator', () => K.box(0.98, 0.42, 0.44, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));   // (the garage's hidden parts in their places: K.deli, js/deli/skriti.js)
          K.deli('filter_zraka', () => K.cyl([1.0, 0.56, -0.43], [1.0, 0.7, -0.43], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.15, 0.5, sd * 0.56, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(0.92, 0.6, -0.2, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        // ---- the front's structure behind the bumper (seen once the bumper hangs or is off, as in a real car with its bumper torn away):
        //      the radiator support's panel across the nose, its posts by the fenders, the radiator in front of it (fins across), the
        //      frame rails' ends with the steel crash bar on them, the cross member under it, the inner aprons closing the arches' fronts:
        //      no hollow nose. The tail likewise: the rear panel behind the bumper, its crash bar ----
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.56, 0.37, 0, 1.3, 0.3, K.shade(P, 0.62), od('x'));   // (the support panel, the posts and the aprons in the body's paint, darker: steel)
          K.box(1.6, 0.27, 0, 0.05, 0.41, 0.86, 0, [0.42, 0.44, 0.47], null, true, o);   // (the radiator's core, aluminium; dark fins across it)
          for (const y of K.hi ? [0.34, 0.42, 0.5, 0.58] : [0.38, 0.54]) K.rect(1.6265, y, 0, 0.82, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.586, 0.375, sd * 0.645, 0.07, 0.33, K.shade(P, 0.8), od('x'));
            K.rect(1.54, 0.365, sd * 0.675, 0.13, 0.33, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.57, 0.37, sd * 0.4, 0.14, 0.09, ST, od('y')); }
          K.rect(1.585, 0.225, 0, 1.3, 0.05, ST, od('x'));
          K.box(1.665, 0.27, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o);
          K.rect(-1.6, 0.37, 0, 1.3, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-1.665, 0.27, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot under the cowl's crown back over the dash, so the
        //      driver never looks under the short bonnet into the nose (the road, the wheel tubs) above the cockpit's own dashboard ----
        { const A = [0.77, 0.915, 0], E = [0.52, 0.845, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.77, 0.915, sd * 0.26], C = [0.76, 0.885, sd * 0.68], D = [0.52, 0.845, sd * 0.68], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
