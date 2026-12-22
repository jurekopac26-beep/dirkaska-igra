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
      budget: { inner: 2050 }, budgetHi: { inner: 2250 },   // (the cabin's detail and the engine bay live in the inner block: drawn only once a part is off or a pane broken)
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
        //      them, nothing hangs from the roof), the roll cage, the transverse four in the bay, the spare wheel as before ----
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
        // ---- the engine bay (KOLIBRI's level, this car's own engine): the 1.6 turbo four across the bay, the gearbox on its left end. The
        //      exhaust side to the nose: four runners into the turbo low before the block, the downpipe round the right side back to the
        //      pipe on the right; the compressor's pipe to the intercooler behind the mouth, from its other end back along the left to the
        //      throttle and the plenum behind the head; the coils in a row on the cover; the radiator with its fan and hoses behind the
        //      intercooler, the crash bar over them; the air filter's drum on the right; the bulkhead with the pedal box's two master
        //      cylinders and their reservoirs, the coolant's and the washer's bottles, the small battery; the strut towers; the shafts.
        //      The hybrid: the sealed unit (motor, battery, inverter) on the boot's floor ahead of the spare wheel, its orange cables,
        //      its own cooler with two hoses. Seen only once the bonnet (the tailgate) opens or goes ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), od = (d) => Object.assign({ dir: d }, o);
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], HO = [0.1, 0.1, 0.11], EX = [0.44, 0.32, 0.24], ST = [0.15, 0.15, 0.16], TK = [0.86, 0.86, 0.8], RD = [0.7, 0.12, 0.1], HV = [0.95, 0.45, 0.05], CF = [0.13, 0.13, 0.14], G2 = [0.2, 0.2, 0.22];
          for (const z of [-0.135, -0.045, 0.045, 0.135]) K.box(1.28, 0.71, z, 0.05, 0.035, 0.05, 0, CF, RD, true, o);   // (the coils)
          for (const z of [-0.21, -0.07, 0.07, 0.21]) K.bar([1.7, 0.6, z], [1.8, 0.51, 0.09 + z * 0.2], 0.026, EX, ob(3));   // (the exhaust runners into the turbine)
          K.cyl([1.81, 0.5, 0.03], [1.81, 0.5, 0.14], 0.06, EX, ob(6, { capA: [0.3, 0.22, 0.17], capB: null }));   // (the turbo: the turbine's housing, the compressor's)
          K.cyl([1.81, 0.5, 0.14], [1.81, 0.5, 0.23], 0.066, AL, ob(6, { capA: null, capB: AL2 }));
          K.bar([1.8, 0.46, 0.05], [1.75, 0.38, 0.37], 0.03, EX, ob(4)); K.bar([1.75, 0.38, 0.37], [1.0, 0.36, 0.37], 0.03, EX, ob(4)); K.bar([1.0, 0.36, 0.37], [0.84, 0.35, 0.3], 0.03, EX, ob(4));   // (the downpipe)
          K.bar([1.83, 0.5, 0.23], [2.02, 0.42, 0.46], 0.03, AL, ob(4));   // (the charge pipes: to the intercooler, from it to the throttle)
          K.bar([2.02, 0.42, -0.46], [1.72, 0.68, -0.4], 0.03, AL, ob(4)); K.bar([1.72, 0.68, -0.4], [1.13, 0.61, -0.3], 0.03, AL, ob(4));
          K.cyl([1.12, 0.6, -0.24], [1.12, 0.6, 0.24], 0.06, AL, ob(6));   // (the plenum behind the head, its runners' bank, the throttle on its left end)
          K.box(1.17, 0.57, 0, 0.08, 0.07, 0.44, 0, AL2, AL, true, o);
          K.cyl([1.12, 0.6, -0.3], [1.12, 0.6, -0.24], 0.042, G2, ob(6, { capA: G2, capB: null }));
          K.cyl([1.42, 0.45, -0.56], [1.42, 0.45, -0.31], 0.15, AL2, ob(8, { r2: 0.1, capA: AL2, capB: null }));   // (the gearbox; the shaft back to the rear axle, the half shafts)
          K.bar([1.2, 0.38, -0.1], [0.84, 0.36, 0], 0.03, ST, ob(4));
          for (const sd of [-1, 1]) K.bar([1.36, 0.38, sd * 0.31], [1.27, 0.34, sd * 0.66], 0.022, ST, ob(3));
          K.box(2.03, 0.31, 0, 0.05, 0.2, 1.0, 0, AL, AL2, true, o);   // (the intercooler behind the mouth, the radiator behind it, its fan, its hoses; the crash bar)
          K.box(1.97, 0.36, 0, 0.05, 0.36, 0.8, 0, [0.42, 0.44, 0.47], G2, true, o);
          K.discX(1.943, 0.54, -0.16, 0.16, 8, CF, -1, o);
          K.bar([1.945, 0.68, 0.3], [1.62, 0.65, 0.26], 0.026, HO, ob(4)); K.bar([1.945, 0.4, -0.3], [1.7, 0.42, -0.25], 0.026, HO, ob(4));
          K.box(2.075, 0.58, 0, 0.04, 0.08, 1.3, 0, ST, null, true, o);
          K.cyl([1.5, 0.62, 0.47], [1.72, 0.62, 0.47], 0.08, HO, ob(6, { capA: AL, capB: AL }));   // (the air filter's drum, its duct to the compressor)
          K.bar([1.72, 0.62, 0.47], [1.83, 0.53, 0.25], 0.034, HO, ob(4));
          K.rect(0.84, 0.6, 0, 1.5, 0.6, K.shade(P, 0.55), od('x'));   // (the bulkhead; the master cylinders with their reservoirs, the bottles, the battery)
          for (const z of [-0.42, -0.32]) { K.bar([0.84, 0.7, z], [0.97, 0.7, z], 0.02, AL, ob(4)); K.box(0.93, 0.715, z, 0.045, 0.065, 0.045, 0, TK, CF, true, o); }
          K.box(0.91, 0.56, 0.5, 0.14, 0.15, 0.14, 0, TK, [0.74, 0.74, 0.68], true, o); K.box(0.9, 0.5, 0.16, 0.12, 0.16, 0.12, 0, [0.8, 0.84, 0.88], [0.2, 0.35, 0.7], true, o);
          K.box(0.96, 0.4, -0.5, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
          for (const sd of [-1, 1]) K.box(1.27, 0.5, sd * 0.62, 0.12, 0.3, 0.1, 0, G2, [0.5, 0.5, 0.53], true, o);   // (the strut towers)
          K.box(-1.0, 0.31, 0, 0.22, 0.2, 0.66, 0, CF, G2, true, o);   // (the hybrid's unit, its connector and cables, its cooler and hoses)
          K.box(-1.0, 0.51, 0.22, 0.09, 0.03, 0.1, 0, HV, HV, true, o);
          for (const x of [-1.03, -0.97]) K.bar([x, 0.525, 0.25], [x, 0.32, 0.5], 0.013, HV, ob(3));
          K.box(-1.0, 0.31, -0.5, 0.2, 0.2, 0.05, 0, AL, AL2, true, o);
          for (const x of [-1.05, -0.95]) K.bar([x, 0.47, -0.33], [x, 0.46, -0.475], 0.015, HO, ob(3));
          if (K.hi) {   // (Visoki: the brace across the towers, the oil's cap and the dipstick, the alternator and the crank's pulley, the wastegate's can, the battery's terminals and its lead, the control unit on the bulkhead and the loom, the radiator's cap, the second fan, the intercooler's and the hybrid cooler's fins, the unit's lid's ribs)
            K.bar([1.27, 0.8, -0.62], [1.27, 0.8, 0.62], 0.016, AL, ob(4));
            K.cyl([1.4, 0.71, -0.13], [1.4, 0.735, -0.13], 0.028, [0.9, 0.75, 0.1], ob(6, { capA: null, capB: [0.9, 0.75, 0.1] })); K.bar([1.66, 0.6, -0.27], [1.68, 0.72, -0.28], 0.006, [0.9, 0.75, 0.1], ob(3));
            K.cyl([1.56, 0.47, 0.31], [1.56, 0.47, 0.37], 0.055, AL, ob(6, { capA: null, capB: AL2 })); K.cyl([1.42, 0.41, 0.31], [1.42, 0.41, 0.34], 0.07, HO, ob(6, { capA: null, capB: G2 }));
            K.cyl([1.86, 0.6, 0.16], [1.86, 0.6, 0.23], 0.035, AL2, ob(6));
            K.box(0.9, 0.57, -0.5, 0.03, 0.02, 0.03, 0, RD, null, true, o); K.box(1.02, 0.57, -0.5, 0.03, 0.02, 0.03, 0, AL, null, true, o); K.bar([0.9, 0.585, -0.5], [0.85, 0.66, -0.2], 0.009, RD, ob(3));
            K.box(0.9, 0.66, -0.08, 0.1, 0.1, 0.18, 0, CF, G2, true, o); K.bar([0.85, 0.8, -0.5], [0.85, 0.8, 0.55], 0.012, HO, ob(3));
            K.cyl([1.97, 0.72, 0.28], [1.97, 0.745, 0.28], 0.025, AL, ob(6, { capA: null, capB: G2 })); K.discX(1.943, 0.54, 0.18, 0.16, 8, CF, -1, o);
            for (const y of [0.36, 0.41, 0.46]) K.rect(2.0565, y, 0, 0.96, 0.012, G2, od('x'));
            for (const y of [0.37, 0.43]) K.rect(-1.0, y, -0.5265, 0.18, 0.012, G2, od('-z'));
            for (const z of [-0.2, 0, 0.2]) K.rect(-1.0, 0.5115, z - 0.05, 0.2, 0.02, AL2, od('y')); } }
        K.tyre(-1.45, 0.4, 0, { axis: 'y', w: 0.2, inner: true, part: 'body' });   // the spare wheel lying in the boot
      },
    },
  });
})();
