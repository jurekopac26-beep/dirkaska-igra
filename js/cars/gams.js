/* Vehicle 'gams' — GAMS RH: a modern hybrid rally car of the top class (invented; no real model). Signature features: 1) the short, wide
   hatch on big box arches, the louvres cut into the front ones' tops, 2) the big wing at the roof's rear edge, its tall endplates running
   down the C-pillars to the shoulders, 3) the roof scoop with the hybrid's green safety lamp behind it, 4) the open tail: a dark mesh over
   the diffuser's fins under thin lamps on the corners, one big pipe on the right, 5) the mudflaps behind every wheel, 6) the livery: a
   ridge of mountain peaks along each side in the stripe colour.
   L 4.20 W 1.88 H 1.46, wheelbase 2.63, overhangs F 0.85 R 0.72 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'gams', name: 'GAMS RH', cat: 'reli', ord: 3, drive: 'AWD',
    desc: 'Sodoben relijski hibrid: veliko krilo, odprtine na blatnikih, zračnik na strehi.',
    // the LEV R's four-wheel drive with more power and the hybrid's push out of a corner (more traction: tracK), a little more grip (arc)
    // and less drag; the most grip on loose ground of all (loose: the best on makadam, ahead of the SAMUM 4x4), the long travel of a
    // modern rally car's suspension (landV, landK: a jump's landing costs less speed)
    phys: { mass: 1260, a: 1.27, b: 1.36, kI: 1.12, kw: 330, redline: 8000, idle: 1000, gears: [3.2, 2.08, 1.5, 1.17, 0.95, 0.8], final: 4.8, rw: 0.33, cDrag: 0.42, len: 4.2, wid: 1.88, steerMax: 0.64,
      tracK: 1.2, brakeK: 1.05, spinK: 0.3, loose: 1.12, landV: 15, landK: 0.6 },
    arc: { amax: 1.84, kv: 2.05, rmin: 4.1 },
    csp: { bx: 0.13, coast: -0.077, thr: -0.015, liftP: 0, pwr: 0.03, out: 0.9, turn: 1.05, w: 1 },   // (the AWD layer, the LEV R's: steady; it straightens a little quicker out of a corner)
    stats: { power: 8, grip: 9, weight: 7, drift: 4 },
    price: 1000000, pk: 'open', field: ['gams'],
    snd: { kind: 'i4', hz: 1.2, turbo: 1, loud: 1.15 },
    expect: { t100: [2.3, 2.62], vmax: [232, 250], latG: [2.35, 2.45], d100: [21.9, 23.9] },   // (measured: 2.41 s, 242 km/h, 2.40 g, 22.9 m)
    partNames: { scoop: 'roof scoop', flapL: 'left mudflap', flapR: 'right mudflap', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      wiperFront: 'windscreen wipers' },
    // the race set's parts (the wing among them) and its own: each head lamp and each tail lamp a part of its own (the tail lamps on the
    // quarters' corners: they go with them), the roof scoop, the mudflaps behind the rear wheels (the front ones are the fenders'), the wipers
    parts: { set: 'race', ht: 1.46, y0: 0.2,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.55, y: 0.62 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.55, y: 0.62 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -0.99, lz: -0.7, y: 0.8, on: 'quarterL' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -0.99, lz: 0.7, y: 0.8, on: 'quarterR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.4, lz: -0.09, y: 1.0 },
        scoop: { z: 0, th: 0.62, m: 2, r: 0.3, h: 0.08, lx: -0.13, lz: 0, y: 1.46 },
        flapL: { z: 2, th: 0.5, m: 1, r: 0.25, h: 0.03, lx: -0.85, lz: -0.84, y: 0.22 },
        flapR: { z: 3, th: 0.5, m: 1, r: 0.25, h: 0.03, lx: -0.85, lz: 0.84, y: 0.22 },
      },
      over: { trunk: { lx: -0.93, y: 0.98 }, hood: { lx: 0.72, y: 0.86 }, wing: { lx: -0.88, y: 1.42 } } },
    // where the garage's parts go (js/deli.js, look units): the wing over the roof's rear edge, in the wing's part (in place of the big wing
    // on its endplates); the head lamps where the slim lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -1.72, w: 0.6, part: 'wing' },
      zarometi: { x: 2.122, y0: 0.62, lean: 0, zc: 0.53, yc: 0.62, s: 0.32, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look: a loft through the sections below (look units = metres: the centre of mass at x 0, the axles at 1.27 / -1.36), the standard
    // regions split it into the parts (bumpers, bonnet, tailgate with its glass, fenders, quarters, doors with their glass), the details on
    // top (KIT API v1, render.js). Seen from the chase camera: the wing framing the rear glass, the scoop, the peaks, the open tail
    look: {
      body: { len: 4.2, wid: 1.88, roofY: 1.46,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.08, 0.83, 0.32, 0.86, 0.65, 0.98, 0.02, 'b', 0.12],    // the tail: the bumper's and the tailgate's lower panel's face
          [-2.02, 0.88, 0.31, 0.92, 0.69, 1.04, 0.03, 'gr', 0.11],     // the rear glass's foot
          [-1.72, 0.9, 0.3, 1.0, 0.6, 1.37, 0.04, 'r', 0.1],         // the roof's rear edge (the wing over it), the broad C-pillar
          [-1.35, 0.91, 0.29, 0.98, 0.62, 1.4, 0.05, 'r', 0.1],       // the C-pillar's front edge: the side glass from here
          [-0.95, 0.91, 0.29, 0.96, 0.64, 1.41, 0.05, 'r', 0.1],
          [-0.05, 0.91, 0.29, 0.93, 0.64, 1.39, 0.05, 'gf', 0.1],     // the windscreen's top
          [0.8, 0.91, 0.3, 0.89, 0.76, 0.98, 0.05, 'b', 0.1],        // the windscreen's base (the cowl)
          [1.7, 0.9, 0.29, 0.83, 0.76, 0.88, 0.05, 'b', 0.1],        // the bonnet
          [2.05, 0.84, 0.27, 0.75, 0.7, 0.78, 0.04, 'b', 0.09],
          [2.12, 0.78, 0.28, 0.69, 0.64, 0.72, 0.02, 'b', 0.08]],    // the nose: the mouth's face
        eye: { x: -0.4, y: 1.15 },
        decalX: -1.0, decalY: 1.46, decalS: 0.55,                    // (the start number on the roof, behind the scoop)
      },
      budget: { inner: 2000 }, budgetHi: { inner: 2300 },   // (the cabin's detail and the engine bay live in the inner block: drawn only once a part is off, the bonnet open or a pane broken)
      wheels: { style: 'std', spokes: 5, w: 0.25, rim: [0.66, 0.52, 0.3], cap: [0.2, 0.2, 0.21], gap: 0.05 },
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.09, 0.09, 0.1], DK = [0.13, 0.13, 0.14];
        // the shell: the paint, the roof in the stripe colour (the snow over the peaks); the glass (windscreen, the side windows from the
        // broad C-pillars on, the tailgate's glass); the sills black between the arches, dark under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? B : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return at.x > -1.35 ? G : P;
          if (kind === 'r' && e >= 3 && e <= 5) return S;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal, X0 = XA + 0.03, X1 = XB - 0.03;
        // the B-pillar (black), the black skirts along the sills from arch to arch; the livery: a ridge of mountain peaks along each side,
        // in the stripe colour (three pieces, each convex: the ridge's outline runs over their tops)
        DC.band([[-0.95, 0], [-0.82, 0], [-0.82, 1], [-0.95, 1]], B, null, 0.01);
        DC.side([[X0, 0.33], [X1, 0.33], [X1, 0.42], [X0, 0.42]], B, null, 0.006);
        for (const pc of [[[X0, 0.42], [-0.35, 0.42], [-0.35, 0.6], [-0.6, 0.68], [X0, 0.5]], [[-0.35, 0.42], [0.3, 0.42], [0.3, 0.6], [0, 0.82], [-0.35, 0.6]],
          [[0.3, 0.42], [X1, 0.42], [X1, 0.5], [0.5, 0.66], [0.3, 0.6]]]) DC.side(pc, S, null, 0.008);
        // the big box arches, front and rear; the louvres cut into the front ones' tops (behind the wheels' crowns: on the bonnet's edges,
        // the fenders' part of it)
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.38, 0.46, sd * 0.86, sd * 0.95, P);
        for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const x = 1.2 - i * 0.075; DC.top([[x, sd * 0.56], [x - 0.035, sd * 0.56], [x - 0.035, sd * 0.73], [x, sd * 0.73]], D, 0.006); }
        // the nose: the slim lamps on its corners (each a part of its own; the garage's lamps in their place: K.deli, mounts.zarometi), the
        // black band between them
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.122, 0.62, sd * 0.53, 0.05, { shape: 'rect', w: 0.32, h: 0.06, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.rect(2.121, 0.62, 0, 0.7, 0.05, B);
        // the front bumper: the big mouth, the intakes in its corners, the splitter and the dive planes
        K.part('bumperF', () => {
          K.grille(2.121, 0.44, 0, 1.2, 0.24, { slats: 3 });
          for (const sd of [-1, 1]) K.rect(2.118, 0.38, sd * 0.72, 0.16, 0.18, B);
          K.box(2.06, 0.2, 0, 0.2, 0.035, 1.74, 0, B);
          for (const sd of [-1, 1]) K.box(2.04, 0.34, sd * 0.78, 0.18, 0.02, 0.14, 0, B);
        }, { hinge: [[2.06, 0.3, -0.7], [2.06, 0.3, 0.7]] });
        // the tail: thin lamps on its corners in black surrounds (each a part of its own, on the quarters), a lit bar under them on each
        // corner running down; the open tail under them: the dark mesh, the diffuser's fins, the big pipe on the right, the tow strap
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.085, 0.86, sd * 0.6, 0.38, 0.09, B, { dir: '-x', part: tp });
          K.tailLamp(-2.09, 0.86, sd * 0.6, 0.34, 0.045, { host: tp });
          K.tailLamp(-2.09, 0.74, sd * 0.74, 0.05, 0.2, { host: tp }); }
        K.part('bumperR', () => {
          K.grille(-2.085, 0.45, 0, 1.2, 0.22, { dir: -1, slats: 4, col: DK });
          K.box(-2.02, 0.2, 0, 0.16, 0.13, 1.5, 0, B);
          for (const z of [-0.45, -0.15, 0.15, 0.45]) K.box(-2.1, 0.2, z, 0.12, 0.12, 0.02, 0, B);
          K.exhaust(-2.12, 0.27, 0.6, 0.06, 0.22);
          K.rect(-2.087, 0.33, -0.62, 0.05, 0.06, K.rgb(0xf2c200), { dir: '-x' });
        }, { hinge: [[-2.05, 0.3, -0.7], [-2.05, 0.3, 0.7]] });
        // the wing: a big plank at the roof's rear edge, its tall endplates running down the C-pillars to the shoulders (a part of its own;
        // the garage's wing in its place: K.deli, mounts.krilo)
        K.part('wing', () => K.deli('krilo', () => {
          K.wingPlank(-1.6, 1.46, -2.1, 1.42, 0.035, -0.8, 0.8, B);
          K.wingPlank(-2.0, 1.48, -2.13, 1.52, 0.016, -0.8, 0.8, B);
          for (const sd of [-1, 1]) {
            K.endplate([[-1.56, 1.4], [-2.16, 1.34], [-2.16, 1.56], [-1.6, 1.52]], sd * 0.815, 0.014, B);
            K.endplate([[-1.74, 1.4], [-1.78, 1.06], [-1.96, 0.97], [-2.04, 1.4]], sd * 0.815, 0.014, B, { part: 'body' });   // (its leg down the C-pillar: the body's, it stays when the wing goes)
          }
        }), { noCrush: true, hinge: [[-1.7, 1.38, -0.6], [-1.7, 1.38, 0.6]] });
        // the roof scoop, the hybrid's green safety lamp behind it
        K.part('scoop', () => {
          const ring = (x, hw, h) => { const y0 = L.topY(x, 0) - 0.012; return [[x, y0, -hw], [x, y0 + h, -hw * 0.75], [x, y0 + h, hw * 0.75], [x, y0, hw]]; };
          K.skin([ring(-0.06, 0.17, 0.07), ring(-0.48, 0.13, 0.012)], B, D, B);
        }, { noCrush: true });
        K.box(-0.62, L.topY(-0.62, 0) - 0.01, 0, 0.05, 0.04, 0.08, 0, K.rgb(0x22e04a));
        // the mudflaps (a face each way): behind the front wheels (the fenders'), behind the rear ones (their own parts)
        const flap = (x, y, z, w, h) => { K.rect(x + 0.006, y, z, w, h, DK, { dir: 'x' }); K.rect(x - 0.006, y, z, w, h, DK, { dir: '-x' }); };
        for (const sd of [-1, 1]) {
          K.part(sd < 0 ? 'fenderL' : 'fenderR', () => flap(0.86, 0.19, sd * 0.78, 0.22, 0.26));
          K.part(sd < 0 ? 'flapL' : 'flapR', () => flap(-1.76, 0.2, sd * 0.79, 0.24, 0.3), { noDent: true, hinge: [[-1.76, 0.34, sd * 0.67], [-1.76, 0.34, sd * 0.91]] });
        }
        // the black door mirrors, the wipers on the cowl
        for (const sd of [-1, 1]) K.mirror(0.66, 1.0, sd * 0.97, { col: B });
        for (const z of [-0.36, 0.2]) K.bar([0.83, 0.99, z - 0.26], [0.78, 1.02, z + 0.26], 0.01, B, { n: 4, part: 'wiperFront' });   // (a part: both blades come off together)
        K.hinge('hood', [0.82, 0.97, -0.6], [0.82, 0.97, 0.6]);
        K.hinge('trunk', [-1.72, 1.38, -0.55], [-1.72, 1.38, 0.55]);
        K.hinge('doorL', [0.66, 0.4, -0.88], [0.66, 0.85, -0.88]); K.hinge('doorR', [0.66, 0.4, 0.88], [0.66, 0.85, 0.88]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a rally car's stripped cabin. The two
        //      buckets (K.seat: the roof field's room is measured from their backs, crash.test.mjs; everything added here stays under
        //      them, nothing hangs from the roof), the roll cage, the transverse four in the bay (its bay below), the spare wheel as before ----
        for (const sd of [-1, 1]) K.seat(-0.42, 0.48, sd * 0.37, { w: 0.48, back: 0.74, col: [0.1, 0.1, 0.11] });
        { const IN = { inner: true, part: 'body' }, CB = [0.085, 0.085, 0.095], CB2 = [0.15, 0.15, 0.165], CB3 = [0.24, 0.24, 0.26], AL = [0.6, 0.61, 0.64], FLR = [0.42, 0.43, 0.45];
          const BLK = [0.035, 0.035, 0.04], BELT = [0.72, 0.1, 0.07], CLOTH = [0.2, 0.2, 0.225], LIT = [0.25, 0.85, 0.95], BK = [-1, 0, 0], DZ = -0.37;
          const inn = (x) => Object.assign({ n: 4 }, IN, x);
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const bkRect = (x, y0, y1, z0, z1, col) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, BK, IN);   // (a flat piece facing the seats)
          // the bare floor (painted sheet, no carpet), the tunnel up the middle, the co-driver's footrest plate, the driver's heel plate
          K.face([[-1.3, 0.305, 0.72], [0.74, 0.305, 0.72], [0.74, 0.305, -0.72], [-1.3, 0.305, -0.72]], FLR, IN);
          K.box(-0.1, 0.3, 0, 1.6, 0.1, 0.2, 0, CB2, FLR, true, IN);
          face([[0.36, 0.31, 0.16], [0.36, 0.31, 0.6], [0.66, 0.5, 0.6], [0.66, 0.5, 0.16]], AL, [-0.5, 0.8, 0], IN);
          K.face([[0.2, 0.309, DZ - 0.22], [0.62, 0.309, DZ - 0.22], [0.62, 0.309, DZ + 0.22], [0.2, 0.309, DZ + 0.22]], AL, IN);
          // the dashboard: one dark skin across, its face falling to the knees, its top under the cowl's (flocked: no glare in the screen)
          const prof = (z) => [[0.82, 0.86], [0.58, 0.855], [0.46, 0.83], [0.42, 0.75], [0.45, 0.6], [0.62, 0.56], [0.8, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.84, -0.14, 0.14, 0.84].map(prof), (k, e) => e === 2 || e === 3 ? CB2 : CB, CB, CB, IN);
          // the driver's display on the column's shroud: its lit face (the gear's big figure as a block, the bars of the rev band), the row of
          // shift lights over it (green, amber, red)
          K.box(0.4, 0.78, DZ, 0.07, 0.11, 0.26, 0, CB, CB, true, IN);
          bkRect(0.3635, 0.79, 0.88, DZ - 0.12, DZ + 0.12, BLK);
          bkRect(0.362, 0.805, 0.855, DZ - 0.025, DZ + 0.025, LIT);
          for (let i = 0; i < 4; i++) { bkRect(0.362, 0.805 + i * 0.013, 0.814 + i * 0.013, DZ - 0.105, DZ - 0.045, [0.3, 0.8, 0.35]); bkRect(0.362, 0.805 + i * 0.013, 0.814 + i * 0.013, DZ + 0.045, DZ + 0.105, [0.95, 0.6, 0.12]); }
          for (let i = 0; i < 7; i++) bkRect(0.362, 0.864, 0.874, DZ - 0.1 + i * 0.03, DZ - 0.08 + i * 0.03, i < 3 ? [0.2, 0.85, 0.3] : i < 5 ? [0.95, 0.65, 0.1] : [0.9, 0.12, 0.08]);
          // the middle: the switch panel (a row of toggles under their guards, the lit starter button, the two pull handles: the
          // extinguisher's red, the cut-off's), the brake balance's knob
          K.box(0.44, 0.56, 0, 0.07, 0.24, 0.26, 0, CB2, CB2, true, IN);
          bkRect(0.4035, 0.6, 0.78, -0.115, 0.115, BLK);
          for (let i = 0; i < 6; i++) { const z = -0.09 + i * 0.036; bkRect(0.402, 0.735, 0.765, z - 0.008, z + 0.008, i % 3 === 0 ? [0.85, 0.15, 0.1] : AL); bkRect(0.402, 0.715, 0.725, z - 0.006, z + 0.006, i < 2 ? [0.3, 0.85, 0.35] : CB3); }
          K.discX(0.402, 0.67, -0.07, 0.02, 8, [0.2, 0.75, 0.3], -1, IN);
          K.discX(0.402, 0.67, 0, 0.018, 8, [0.85, 0.12, 0.08], -1, IN); K.discX(0.402, 0.67, 0.065, 0.018, 8, [0.2, 0.35, 0.85], -1, IN);
          K.discX(0.402, 0.625, -0.03, 0.014, 6, AL, -1, IN);
          // the co-driver's side: the trip meter (two lit rows), the map light's stalk, the grab bar on the dash
          K.box(0.4, 0.74, 0.37, 0.05, 0.09, 0.2, 0, CB2, CB2, true, IN);
          bkRect(0.3735, 0.75, 0.82, 0.28, 0.46, BLK);
          for (const y of [0.76, 0.79]) bkRect(0.372, y, y + 0.02, 0.3, 0.44, [0.95, 0.75, 0.2]);
          K.bar([0.42, 0.8, 0.56], [0.2, 0.74, 0.5], 0.006, CB3, inn({ n: 3 })); K.box(0.19, 0.725, 0.5, 0.04, 0.025, 0.04, 0, BLK, LIT, true, IN);
          K.bar([0.43, 0.68, 0.24], [0.43, 0.68, 0.62], 0.012, AL, inn());
          // the steering wheel: a small round rim with the mark at twelve, three spokes, the hub with its buttons, the long column, the
          // paddle behind the rim on the right
          { const C = [0.13, 0.93, DZ], ax = [0.6, -0.8], R = 0.16, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, (k) => k === 2 ? [0.9, 0.75, 0.1] : [0.07, 0.07, 0.075], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, AL, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.02), 0.05, CB, inn({ n: 8, capA: CB2 }));
            for (const [a, col] of [[0.5, [0.85, 0.12, 0.08]], [Math.PI - 0.5, [0.2, 0.75, 0.3]], [0.5 - Math.PI / 2, [0.95, 0.75, 0.15]], [Math.PI / 2 - 0.5 + Math.PI, [0.2, 0.4, 0.9]]]) {
              const c = at(a, 0.07, -0.014); K.box(c[0], c[1] - 0.008, c[2], 0.012, 0.016, 0.02, 0, col, col, true, IN); }
            K.cyl(at(0, 0, 0.02), [0.42, 0.76, DZ], 0.026, CB2, inn({ n: 6 }));
            K.plate([at(0.25, 0.06, 0.05), at(0.25, 0.15, 0.05), at(-0.3, 0.15, 0.05), at(-0.3, 0.06, 0.05)], 0.006, CB3, IN); }
          // the buckets' dress on the K.seat shells: the cushion's and the back's side bolsters, the cloth insert, the head's side wings
          // (all under the backs' tops), the harness: two shoulder straps over the back, the lap strap, the buckle
          for (const sd of [-1, 1]) { const z = sd * 0.37;
            for (const s2 of [-1, 1]) { const zz = z + s2 * 0.225;
              K.box(-0.4, 0.44, zz, 0.5, 0.1, 0.05, 0, CB, CB2, true, IN);
              K.plate([[-0.58, 0.48, zz], [-0.46, 0.5, zz], [-0.6, 0.98, zz - s2 * 0.01], [-0.72, 0.96, zz - s2 * 0.01]], 0.05, CB, IN);
              K.plate([[-0.7, 0.95, zz - s2 * 0.03], [-0.56, 0.97, zz - s2 * 0.03], [-0.6, 1.14, zz - s2 * 0.05], [-0.74, 1.13, zz - s2 * 0.05]], 0.04, CB2, IN);
              face([[-0.565, 0.56, z + s2 * 0.05], [-0.565, 0.56, z + s2 * 0.11], [-0.7, 1.12, z + s2 * 0.11], [-0.7, 1.12, z + s2 * 0.05]], BELT, [1, 0.3, 0], IN); }
            face([[-0.562, 0.52, z - 0.17], [-0.562, 0.52, z + 0.17], [-0.665, 0.98, z + 0.16], [-0.665, 0.98, z - 0.16]], CLOTH, [1, 0.3, 0], IN);
            K.face([[-0.62, 0.482, z - 0.19], [-0.2, 0.482, z - 0.19], [-0.2, 0.482, z + 0.19], [-0.62, 0.482, z + 0.19]], CLOTH, IN);
            K.face([[-0.5, 0.486, z - 0.2], [-0.42, 0.486, z - 0.2], [-0.42, 0.486, z + 0.2], [-0.5, 0.486, z + 0.2]], BELT, IN);
            K.box(-0.46, 0.486, z, 0.06, 0.02, 0.06, 0, AL, AL, true, IN); }
          // between the seats: the tall sequential lever (its knob), the upright hydraulic handbrake beside it, the extinguisher on the
          // floor ahead of the co-driver's seat (red, its head), the intercom's box on the tunnel
          K.box(0.1, 0.4, -0.03, 0.14, 0.05, 0.1, 0, CB3, AL, true, IN);
          K.bar([0.1, 0.44, -0.04], [0.02, 0.84, -0.06], 0.011, AL, inn());
          K.box(0.015, 0.83, -0.06, 0.045, 0.05, 0.045, 0, BLK, [0.85, 0.12, 0.08], true, IN);
          K.bar([0.0, 0.42, 0.05], [-0.06, 0.88, 0.06], 0.014, [0.2, 0.4, 0.85], inn());
          K.box(-0.02, 0.4, 0.05, 0.1, 0.03, 0.06, 0, CB3, CB3, true, IN);
          K.cyl([0.02, 0.37, 0.37], [0.3, 0.37, 0.37], 0.06, [0.8, 0.1, 0.07], inn({ n: 8, capA: [0.8, 0.1, 0.07], capB: [0.8, 0.1, 0.07] }));
          K.cyl([0.3, 0.37, 0.37], [0.35, 0.37, 0.37], 0.025, AL, inn({ n: 6 }));
          K.box(-0.5, 0.4, 0, 0.16, 0.05, 0.12, 0, CB, CB3, true, IN);
          // the pedal box: three drilled pedals on their arms (the throttle's long and narrow, right), the rest for the left foot
          for (const [dz, w, col] of [[-0.09, 0.035, AL], [0.0, 0.035, AL], [0.1, 0.022, AL]]) { const z = DZ + dz;
            face([[0.6, 0.36, z - w], [0.6, 0.36, z + w], [0.63, 0.46, z + w], [0.63, 0.46, z - w]], col, [-0.9, 0.3, 0], IN);
            K.bar([0.62, 0.42, z], [0.72, 0.6, z], 0.008, CB3, inn({ n: 3 })); }
          face([[0.56, 0.31, DZ - 0.2], [0.56, 0.31, DZ - 0.13], [0.66, 0.44, DZ - 0.13], [0.66, 0.44, DZ - 0.2]], CB3, [-0.8, 0.6, 0], IN);
          // the doors' cards (inside each door, going with it): a flat dark panel, the pocket's net, the pull strap (red), the handle's plate
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.845, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', od = Object.assign({ dir }, oo);
            K.rect(-0.1, 0.62, z, 1.36, 0.44, CB, od);
            K.rect(-0.1, 0.8, z - sd * 0.002, 1.3, 0.04, CB2, od);
            K.rect(-0.2, 0.5, z - sd * 0.003, 0.6, 0.14, CB3, od);
            K.rect(0.38, 0.72, z - sd * 0.003, 0.1, 0.04, AL, od);
            K.bar([0.1, 0.74, z - sd * 0.005], [-0.12, 0.7, z - sd * 0.035], 0.009, BELT, { n: 3, inner: true, host });
            K.bar([-0.12, 0.7, z - sd * 0.035], [-0.3, 0.74, z - sd * 0.005], 0.009, BELT, { n: 3, inner: true, host }); } }
        const CG = [0.78, 0.79, 0.82], cy = 1.32;
        K.cage([[[-0.85, 0.3, -0.62], [-0.85, cy, -0.52]], [[-0.85, 0.3, 0.62], [-0.85, cy, 0.52]], [[-0.85, cy, -0.52], [-0.85, cy, 0.52]], [[-0.85, 0.3, -0.62], [-0.85, cy, 0.52]],
          [[0.62, 0.62, -0.64], [0.1, cy, -0.48]], [[0.62, 0.62, 0.64], [0.1, cy, 0.48]], [[0.1, cy, -0.48], [-0.85, cy, -0.52]], [[0.1, cy, 0.48], [-0.85, cy, 0.52]],
          [[-0.85, cy, -0.52], [-1.7, 0.6, -0.62]], [[-0.85, cy, 0.52], [-1.7, 0.6, 0.62]]], 0.022, CG, { n: 4, noCrush: true, noDent: true });
        K.engine(1.45, 0.34, 0, { l: 0.5, w: 0.62, h: 0.42 });
        // ---- the engine bay (KOLIBRI's level, this car's own engine): the 1.6 turbo four across the bay (K.engine: the block, the head's
        //      cover, the intake's duct over it). The plenum behind the head with its four runners and the throttle at its left end; the
        //      exhaust's four pipes down the head's front into the turbo (the turbine's housing, the compressor's), the downpipe under the
        //      block into the tunnel; the airbox on the right with its duct to the compressor, the charge pipe to the intercooler in the
        //      nose and back along the left side to the throttle; the gearbox on the block's left end; the radiator behind the intercooler
        //      with its fan and hoses; the bulkhead with the pedal box's three fluid pots, the header tank, the control unit's box, the small
        //      battery; the washer's bottle. The hybrid's unit is where such a car carries it, low behind the seats ahead of the spare
        //      wheel: its sealed box, the orange cables, the two coolant pipes. All of it in the inner block: seen once the bonnet opens
        //      or a part is off, under the bonnet's skin, clear of the wheel tubs ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), od = (dir) => Object.assign({ dir }, o);
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], HO = [0.1, 0.1, 0.11], DKG = [0.2, 0.2, 0.22], EX = [0.44, 0.32, 0.24], TK = [0.86, 0.86, 0.8], RD = [0.7, 0.12, 0.1], OR = [0.95, 0.45, 0.05], BL = [0.15, 0.3, 0.7];
          K.rect(0.83, 0.58, 0, 1.6, 0.56, K.shade(K.paint, 0.55), od('x'));   // (the bulkhead)
          K.cyl([1.13, 0.66, -0.28], [1.13, 0.66, 0.28], 0.06, AL, ob(8, { capA: AL2, capB: AL2 }));   // (the plenum, its runners, the throttle)
          for (const z of [-0.21, -0.07, 0.07, 0.21]) K.bar([1.14, 0.65, z], [1.24, 0.6, z], 0.03, AL, ob(4));
          K.cyl([1.13, 0.66, -0.28], [1.13, 0.66, -0.37], 0.042, AL2, ob(6, { capA: null, capB: DKG }));
          for (const z of [-0.21, -0.07, 0.07, 0.21]) K.bar([1.69, 0.6, z], [1.8, 0.52, z * 0.45 + 0.02], 0.024, EX, ob(4));   // (the exhaust's pipes, the turbo, the downpipe)
          K.cyl([1.84, 0.5, -0.07], [1.84, 0.5, 0.06], 0.075, EX, ob(8, { capA: [0.3, 0.22, 0.17], capB: null }));
          K.cyl([1.84, 0.5, 0.06], [1.84, 0.5, 0.15], 0.07, AL, ob(8, { capA: null, capB: AL2 }));
          K.bar([1.82, 0.44, -0.04], [1.73, 0.315, -0.04], 0.028, EX, ob(4)); K.bar([1.73, 0.315, -0.04], [0.84, 0.315, 0.1], 0.028, EX, ob(4));
          K.box(1.66, 0.46, 0.46, 0.3, 0.17, 0.2, 0, [0.07, 0.07, 0.075], DKG, true, o);   // (the airbox, its duct into the compressor; the charge pipe out and down to the intercooler)
          K.bar([1.74, 0.56, 0.37], [1.84, 0.5, 0.15], 0.04, HO, ob(K.hi ? 6 : 4));
          K.bar([1.9, 0.46, 0.1], [2.02, 0.4, 0.3], 0.032, AL, ob(4));
          K.box(2.045, 0.3, 0, 0.04, 0.2, 0.76, 0, AL, AL2, true, o);   // (the intercooler low in the mouth, the radiator behind it, its fan; the pipe back to the throttle)
          K.box(1.985, 0.3, 0, 0.05, 0.4, 0.84, 0, [0.42, 0.44, 0.47], DKG, true, o);
          K.discX(1.958, 0.5, -0.2, 0.16, 8, [0.12, 0.12, 0.13], -1, o);
          K.bar([2.02, 0.4, -0.34], [1.78, 0.62, -0.44], 0.032, AL, ob(4)); K.bar([1.78, 0.62, -0.44], [1.13, 0.66, -0.4], 0.032, AL, ob(4));
          K.bar([1.96, 0.66, 0.3], [1.68, 0.61, 0.27], 0.026, HO, ob(4)); K.bar([1.96, 0.36, -0.28], [1.71, 0.42, -0.26], 0.026, HO, ob(4));   // (the top and the bottom hose)
          K.cyl([1.42, 0.47, -0.31], [1.42, 0.47, -0.53], 0.15, AL2, ob(8, { r2: 0.11, capA: null, capB: AL }));   // (the gearbox on the block's left end)
          for (let i = 0; i < 3; i++) K.box(0.87, 0.7, -0.47 + i * 0.075, 0.05, 0.07, 0.05, 0, TK, HO, true, o);   // (the pedal box's fluid pots: front and rear brakes, the clutch)
          K.cyl([0.92, 0.58, 0.14], [0.92, 0.73, 0.14], 0.05, AL, ob(6, { capA: null, capB: HO }));   // (the header tank; the control unit's box; the battery, small, low by the bulkhead)
          K.box(0.89, 0.6, -0.12, 0.1, 0.11, 0.2, 0, HO, DKG, true, o);
          K.box(0.96, 0.33, 0.44, 0.2, 0.15, 0.13, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
          K.box(1.9, 0.34, -0.58, 0.12, 0.18, 0.1, 0, [0.8, 0.84, 0.88], BL, true, o);   // (the washer's bottle)
          K.box(-1.0, 0.31, 0, 0.2, 0.27, 0.72, 0, [0.16, 0.16, 0.18], [0.24, 0.24, 0.26], true, o);   // (the hybrid's unit, its cables to the tunnel, its coolant pipes)
          for (const z of [-0.06, 0.06]) K.bar([-0.9, 0.44, z], [-0.62, 0.42, z], 0.014, OR, ob(3));
          for (const z of [-0.28, -0.22]) K.bar([-0.9, 0.52, z], [-0.87, 0.34, z - 0.3], 0.012, BL, ob(3));
          if (K.hi) {   // (Visoki: the coils on the cover and their loom, the oil's cap, the strut tops and the brace across, the alternator and the crank's
            //         pulley, the drive shafts, the second fan and the radiator's cap, the oil cooler, the battery's terminals and its live lead,
            //         the loom along the bulkhead, the wastegate's can, the pots' lines, the hybrid's warning plate and its plug)
            for (const z of [-0.21, -0.07, 0.07, 0.21]) K.box(1.275, 0.71, z, 0.05, 0.035, 0.05, 0, HO, DKG, true, o);
            K.bar([1.275, 0.752, -0.23], [1.275, 0.752, 0.23], 0.008, HO, ob(3)); K.bar([1.275, 0.752, -0.23], [0.94, 0.7, -0.12], 0.008, HO, ob(3));
            K.cyl([1.62, 0.71, -0.12], [1.62, 0.735, -0.12], 0.03, [0.9, 0.75, 0.1], ob(6, { capA: null, capB: [0.9, 0.75, 0.1] }));
            for (const sd of [-1, 1]) { K.box(1.27, 0.58, sd * 0.58, 0.12, 0.23, 0.12, 0, DKG, AL, true, o); }
            K.bar([1.27, 0.795, -0.58], [1.27, 0.795, 0.58], 0.014, AL, ob(4));
            K.cyl([1.62, 0.5, 0.31], [1.62, 0.5, 0.37], 0.05, AL, ob(6, { capA: null, capB: AL2 })); K.cyl([1.45, 0.42, 0.31], [1.45, 0.42, 0.345], 0.07, HO, ob(8, { capA: null, capB: DKG }));
            K.bar([1.27, 0.33, 0.31], [1.27, 0.33, 0.7], 0.02, [0.3, 0.3, 0.32], ob(4)); K.bar([1.27, 0.33, -0.53], [1.27, 0.33, -0.7], 0.02, [0.3, 0.3, 0.32], ob(4));
            K.discX(1.958, 0.5, 0.2, 0.16, 8, [0.12, 0.12, 0.13], -1, o); K.cyl([1.985, 0.7, 0.3], [1.985, 0.722, 0.3], 0.024, AL, ob(6, { capA: null, capB: DKG }));
            K.box(2.045, 0.52, -0.22, 0.03, 0.12, 0.26, 0, [0.3, 0.3, 0.32], AL2, true, o);
            K.box(0.9, 0.48, 0.44, 0.03, 0.02, 0.03, 0, RD, null, true, o); K.box(1.02, 0.48, 0.44, 0.03, 0.02, 0.03, 0, AL, null, true, o);
            K.bar([0.9, 0.495, 0.44], [0.9, 0.66, 0.0], 0.008, RD, ob(3));
            K.bar([0.845, 0.8, -0.6], [0.845, 0.8, 0.6], 0.012, HO, ob(3));
            K.cyl([1.9, 0.6, -0.04], [1.9, 0.6, 0.02], 0.035, AL2, ob(6, { capA: AL, capB: AL })); K.bar([1.9, 0.6, -0.04], [1.86, 0.55, -0.05], 0.006, AL, ob(3));
            for (let i = 0; i < 3; i++) K.bar([0.87, 0.7, -0.47 + i * 0.075], [0.85, 0.52, -0.42 + i * 0.03], 0.005, AL, ob(3));
            K.rect(-0.8995, 0.5, 0.18, 0.1, 0.08, [0.95, 0.8, 0.1], od('x')); K.box(-0.9, 0.4, 0, 0.03, 0.06, 0.2, 0, OR, null, true, o);
          } }
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never dented (sub-range 'dno' of the body). A
        //      transverse front engine, four-wheel drive, the hybrid's unit ahead of the rear axle. From the nose: the pan under the nose,
        //      the long skid plate under the engine and the gearbox (a rally car's), the floor between the sills with the tunnel's channel
        //      (the shaft to the rear in it), the exhaust along the tunnel's right side, over the rear axle to the silencer behind the
        //      right rear wheel and the big pipe; the hybrid unit's guard, the pan raised over each axle (the half shafts and the lower
        //      arms in those channels), the rear differential, the pan to the diffuser. Everything at or above the splitter's and the
        //      diffuser's foot (0.2), between the wheel tubs' inner walls; the floor itself above the sills' lower edge.
        //      Visoki: the tank's guard with its straps, the transfer box, the front shafts and arms, the arms' second legs, the track
        //      rods, the dampers with their springs, the anti-roll bars and their links, the brake lines, the fuel line, the hybrid's
        //      orange cable, the middle silencer under its heat shield, the hangers, the floor's ribs, the skid plate's bolts and slots,
        //      the diffuser's strakes, the rear cross-member, the shafts' boots ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.105, 0.105, 0.112], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const KEV = [0.3, 0.25, 0.12], HV = [0.95, 0.45, 0.05], SPR = [0.72, 0.12, 0.08];
          const hi = K.hi, FY = 0.298, CY = 0.41, WZ = 0.6, CZ = 0.52, TW = 0.085, TY = 0.37;   // (FY: the floor; CY, CZ: the channels over the axles, their roof and half width; WZ: between the wheel tubs; TW, TY: the tunnel's channel)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, w, col, w0) => fc([[x0, y0, -w], [x1, y1, -w], [x1, y1, w], [x0, y0, w]].map(p => w0 == null ? p : [p[0], p[1], p[2] < 0 ? w0 : p[2]]), col || PAN, [0, -1, 0]);   // (a strip of the floor from x0 to x1, half width w (w0 .. w with w0), seen from below)
          const wall = (x, y0, y1, w, dx) => fc([[x, y0, -w], [x, y1, -w], [x, y1, w], [x, y0, w]], PAN, [dx, 0, 0]);
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          K.part('body', () => {
            // the floor: the tail's to the diffuser, the channel over the rear axle, the cabin's two halves beside the tunnel's channel,
            // the channel over the front axle (on under the engine: the skid plate closes it from below), the nose's
            if (hi) { pan(-1.94, 0.302, -1.77, FY, 0.78); pan(-1.77, FY, -1.54, FY, WZ); } else pan(-1.94, 0.302, -1.54, FY, WZ);
            wall(-1.54, FY, CY, CZ, 1); pan(-1.54, CY, -1.2, CY, CZ, PAN2); wall(-1.2, FY, CY, CZ, -1);
            pan(-1.2, FY, -0.95, FY, WZ);
            for (const sd of [-1, 1]) { pan(-0.95, FY, 0.86, FY, sd * 0.8, PAN, sd * TW);
              fc([[-0.9, FY, sd * TW], [0.7, FY, sd * TW], [0.7, TY, sd * TW], [-0.9, TY, sd * TW]], PAN2, [0, 0, -sd]); }
            pan(-0.9, TY, 0.7, TY, TW, PAN2);
            pan(0.86, FY, 1.1, FY, WZ); wall(1.1, FY, CY, CZ, 1); pan(1.1, CY, 1.68, CY, CZ, PAN2);
            pan(1.68, 0.29, 1.96, 0.275, 0.76);
            tub(1.0, 1.95, 0, 0.5, 0.225, FY, 0.06, ALU, ALU2);   // the skid plate under the engine and the gearbox
            tub(-1.18, -0.93, 0, 0.3, 0.262, FY, 0.02, STL, [0.16, 0.16, 0.175]);   // the hybrid unit's guard
            K.bar([0.7, 0.325, 0], [-0.93, 0.325, 0], 0.024, STL, { n: hi ? 6 : 3 });   // the shaft to the rear, in the tunnel
            K.cyl([-1.36, 0.305, -0.11], [-1.36, 0.305, 0.11], 0.08, ALU2, { n: hi ? 8 : 4 });   // the rear differential
            for (const sd of [-1, 1]) {
              K.bar([-1.36, 0.31, sd * 0.11], [-1.36, 0.33, sd * 0.67], 0.02, STL, { n: hi ? 6 : 3 });   // the rear half shafts
              K.bar([-1.25, 0.275, sd * 0.14], [-1.36, 0.25, sd * 0.66], 0.018, STL, { n: hi ? 4 : 3 }); }   // the rear lower arms
            // the exhaust: from the skid plate's rear edge along the tunnel, up over the rear axle, the silencer, the pipe to the bumper's
            K.bar([0.96, 0.27, 0.2], [-1.0, 0.27, 0.2], 0.03, EXH, { n: hi ? 6 : 3 });
            K.bar([-1.0, 0.27, 0.2], [-1.3, 0.38, 0.36], 0.03, EXH, { n: hi ? 6 : 3 });
            K.bar([-1.3, 0.38, 0.36], [-1.6, 0.285, 0.55], 0.03, EXH, { n: hi ? 6 : 3 });
            if (!(K.fitted && K.fitted.auspuh)) {   // (a garage exhaust brings its own drum)
              K.cyl([-1.6, 0.285, 0.56], [-1.9, 0.285, 0.56], 0.06, EXH, { n: hi ? 8 : 4 });
              K.bar([-1.9, 0.285, 0.56], [-2.0, 0.27, 0.6], 0.045, EXH, { n: hi ? 6 : 3 }); }
            if (hi) {
              fc([[-0.9, FY, -TW], [-0.9, TY, -TW], [-0.9, TY, TW], [-0.9, FY, TW]], PAN2, [1, 0, 0]); fc([[0.7, FY, -TW], [0.7, TY, -TW], [0.7, TY, TW], [0.7, FY, TW]], PAN2, [-1, 0, 0]);   // the tunnel's ends
              wall(1.68, 0.29, CY, CZ, -1);
              tub(0.72, 0.93, 0, 0.09, 0.262, FY, 0.015, ALU2);   // the transfer box behind the gearbox
              tub(-0.82, -0.4, -0.42, 0.24, 0.262, FY, 0.02, KEV);   // the tank's guard, left of the tunnel
              for (const x of [-0.72, -0.5]) fc([[x - 0.012, 0.2605, -0.68], [x + 0.012, 0.2605, -0.68], [x + 0.012, 0.2605, -0.16], [x - 0.012, 0.2605, -0.16]], STL, [0, -1, 0]);   // its straps
              K.bar([-1.25, 0.31, 0], [-0.93, 0.325, 0], 0.024, STL, { n: 6 });   // (the shaft on, from the unit to the differential)
              for (const sd of [-1, 1]) {
                K.bar([1.27, 0.33, sd * 0.3], [1.27, 0.33, sd * 0.67], 0.021, STL, { n: 5 });   // the front half shafts
                K.bar([1.15, 0.275, sd * 0.3], [1.27, 0.25, sd * 0.66], 0.018, STL, { n: 4 }); K.bar([1.42, 0.275, sd * 0.3], [1.27, 0.25, sd * 0.66], 0.016, STL, { n: 4 });   // the front lower arms
                K.bar([-1.5, 0.275, sd * 0.14], [-1.36, 0.25, sd * 0.66], 0.016, STL, { n: 4 });   // (the rear arms' second legs)
                K.bar([1.12, 0.31, sd * 0.42], [1.19, 0.3, sd * 0.66], 0.009, STL, { n: 3 });   // the track rods
                for (const [x, xt] of [[1.27, 1.27], [-1.36, -1.38]]) {   // the dampers, their springs
                  K.cyl([x, 0.27, sd * 0.585], [xt, 0.62, sd * 0.565], 0.026, [0.62, 0.52, 0.2], { n: 5, capA: null, capB: null });
                  K.cyl([x + (xt - x) * 0.5, 0.445, sd * 0.575], [xt, 0.62, sd * 0.565], 0.048, SPR, { n: 6, capB: null }); }
                K.bar([1.44, 0.305, sd * 0.5], [1.31, 0.262, sd * 0.6], 0.007, STL, { n: 3 }); K.bar([-1.5, 0.3, sd * 0.48], [-1.39, 0.262, sd * 0.58], 0.007, STL, { n: 3 });   // the anti-roll bars' links
                K.cyl([-1.36, 0.312, sd * 0.12], [-1.36, 0.316, sd * 0.22], 0.044, RUB, { n: 6, capA: null, capB: null, r2: 0.024 });   // the shafts' boots
                K.cyl([-1.36, 0.324, sd * 0.56], [-1.36, 0.329, sd * 0.65], 0.024, RUB, { n: 6, capA: null, capB: null, r2: 0.044 });
                K.bar([0.92, 0.292, -0.3], [0.98, 0.31, sd * 0.6], 0.005, CU, { n: 3 }); K.bar([-1.19, 0.292, -0.3], [-1.24, 0.33, sd * 0.6], 0.005, CU, { n: 3 });   // the brake lines to the wheels
                for (const z of [0.36, 0.62]) tub(-0.8, 0.75, sd * z, 0.014, 0.29, FY, 0.01, PAN2);   // the floor's pressed ribs
                for (const x of [1.06, 1.48, 1.89]) fc([[x - 0.014, 0.2245, sd * 0.44 - 0.014], [x + 0.014, 0.2245, sd * 0.44 - 0.014], [x + 0.014, 0.2245, sd * 0.44 + 0.014], [x - 0.014, 0.2245, sd * 0.44 + 0.014]], [0.7, 0.71, 0.74], [0, -1, 0]);   // the skid plate's bolts
                for (const z of [0.15, 0.45]) { const p = [[-1.94, 0.225, sd * z], [-1.94, FY, sd * z], [-1.6, FY, sd * z]]; K.face(p, PAN2); K.face(p.slice().reverse(), PAN2); } }   // the diffuser's strakes
              K.bar([1.44, 0.305, -0.5], [1.44, 0.305, 0.5], 0.011, STL, { n: 4 }); K.bar([-1.5, 0.3, -0.48], [-1.5, 0.3, 0.48], 0.011, STL, { n: 4 });   // the anti-roll bars
              K.bar([-1.19, 0.292, -0.3], [0.92, 0.292, -0.3], 0.005, CU, { n: 3 });   // the brake line along the floor
              K.bar([-0.4, 0.29, -0.2], [0.94, 0.292, -0.2], 0.006, [0.13, 0.13, 0.14], { n: 3 });   // the fuel line from the tank to the engine
              K.bar([-0.93, 0.292, -0.12], [0.94, 0.292, -0.12], 0.008, HV, { n: 3 });   // the hybrid's cable to the front
              K.cyl([0.3, 0.262, 0.2], [-0.3, 0.262, 0.2], 0.055, EXH, { n: 8 });   // the middle silencer, the heat shield over it
              fc([[-0.4, 0.2965, 0.1], [0.4, 0.2965, 0.1], [0.4, 0.2965, 0.34], [-0.4, 0.2965, 0.34]], [0.6, 0.61, 0.63], [0, -1, 0]);
              for (const x of [0.62, -0.62]) K.box(x, 0.262, 0.2, 0.016, 0.036, 0.1, 0, RUB, null, false);   // the hangers
              if (!(K.fitted && K.fitted.auspuh)) for (const x of [-1.66, -1.84]) K.box(x, 0.262, 0.56, 0.016, 0.036, 0.15, 0, RUB, null, false);
              for (const x of [1.2, 1.62]) fc([[x - 0.02, 0.2245, -0.2], [x + 0.02, 0.2245, -0.2], [x + 0.02, 0.2245, 0.2], [x - 0.02, 0.2245, 0.2]], [0.1, 0.1, 0.11], [0, -1, 0]);   // the skid plate's slots
              K.box(-1.22, 0.262, 0, 0.05, 0.03, 0.9, 0, STL);   // the rear cross-member
            }
          }, { sub: 'dno', noCrush: true }); }
        K.tyre(-1.45, 0.4, 0, { axis: 'y', w: 0.2, inner: true, part: 'body' });   // the spare wheel lying in the boot
      },
    },
  });
})();
