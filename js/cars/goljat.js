/* Vehicle 'goljat' — GOLJAT: a monster truck: a pickup shell on a tube chassis. Signature features: 1) a pickup body shell lifted high on
   a tube chassis, 2) four huge flotation tyres, 3) long-travel shock absorbers in plain view, 4) a roll cage under the shell, 5) a
   supercharger stack poking through the bonnet. L 5.00 W 3.20 H 3.20, wheelbase 3.40, overhangs F 0.78 R 0.82 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the rectangular lamp in its chrome frame beside the grille (u out from the car's middle, v up;
  // metres round z 0.84, y 1.84): every option takes this outline, in the chrome frame
  const LAMP = [[-0.16, -0.1], [0.16, -0.1], [0.16, 0.1], [-0.16, 0.1]];
  VEHICLE_DEFS.push({
    id: 'goljat', name: 'GOLJAT', cat: 'posebni', ord: 3, drive: 'AWD',
    desc: 'Pošastni tovornjak: lupina poltovornjaka na cevni šasiji in ogromna kolesa.',
    phys: { mass: 4500, a: 1.72, b: 1.68, kI: 1.5, kw: 1100, redline: 7000, idle: 1000, gears: [2.5, 1.55, 1], final: 12.93, rw: 0.84, cDrag: 1.3, len: 5, wid: 3.2, steerMax: 0.6,
      tracK: 0.7, brakeK: 0.7, spinK: 0.6, loose: 1.2, looseDrag: 0.35, landV: 24, landK: 0.4, dmgK: 0.5, sway: 2.5 },
    arc: { amax: 1.45, kv: 1.8, rmin: 7 },
    csp: { bx: 0.12, coast: -0.08, thr: -0.015, liftP: 0, pwr: 0.06, out: 1.2, turn: 0.75, w: 0.9, tv: 1.3 },   // (the AWD layer: steady, straightens quickly; its own pwr, out, turn, w, tv)
    stats: { power: 10, grip: 2, weight: 1, drift: 10 },
    price: 55000, pk: 'open', field: ['goljat'], fieldN: 7, fill: ['blisk', 'kolibri'],   // (a bigger race: 7 of its own through the field, the rest these two, its pace together)
    snd: { kind: 'v8s', hz: 0.8, loud: 1.4 },
    expect: { t100: [4.22, 4.95], vmax: [158, 167], latG: [1.89, 1.99], d100: [28.7, 31.8] },
    partNames: { bed: 'pickup bed', tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    parts: { set: 'none', ht: 3.2, y0: 1.2,
      extra: {
        hood: { lx: 0.66, f: 0.5 },                                  // (the look's ranges: the bonnet over the front axle, the doors on the
        doorL: { lx: 0.16, lz: -0.71, f: 0.385 },                    // body's sides (inside the tyres' faces), the bed and the tailgate
        doorR: { lx: 0.16, lz: 0.71, f: 0.385 },                     // at their middles: the debris flies off from there)
        bumperF: {},
        bumperR: {},
        bed: { z: 1, th: 0.7, m: 12, rW: 0.4, h: 0.36, lx: -0.64, lz: 0, f: 0.31 },   // (h: an open box a metre deep: it lies 1.03 m tall)
        tailgate: { z: 1, th: 0.7, m: 10, rW: 0.38, h: 0.08, lx: -0.99, lz: 0, f: 0.37 },
        // (as KOLIBRI's: the head lamps with their chrome frames parts of their own; the tail lamps with their black surrounds on the
        // tailgate (they go with it, turn with it); a hit on a lamp's corner knocks it out)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.986, lz: -0.525, y: 1.84 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.986, lz: 0.525, y: 1.84 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -1.0, lz: -0.5875, y: 1.98, on: 'tailgate' },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.25, h: 0.05, lx: -1.0, lz: 0.5875, y: 1.98, on: 'tailgate' },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the cab roof's rear edge, over the bed (in the body: none stock;
    // the prototype's fin no further forward than the roof's rear part, front);
    // the head lamps in the place of the rectangular lamps (every option in their outline, LAMP, in their chrome frames), in the lamps'
    // parts; the rims
    mounts: {
      krilo: { x: -0.45, w: 0.95, part: 'body', s: 1.4, front: -0.25 },
      zarometi: { x: 2.465, y0: 1.84, lean: 0, zc: 0.84, yc: 1.84, s: 0.9, hosts: ['headL', 'headR'], shape: LAMP, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (sklop 2, js/deli/spredaj.js) no kit round the foot (aero: the body rides 1.3 m up on the tube chassis, its bumpers chrome bars,
      // the tyres out past the sides under the flares: no lip, splitter, skirt or diffuser to sit on) and no bonnet top (hauba: the
      // blower's stack stands through its middle, every option's bulge and scoop along the middle would run into it); the grille's face
      // between the head lamps (in place of the stock one), the indicators in place of the stock ones under the lamps, the repeaters on
      // the front fenders over the flares (under the flames), the rear's on the rear bumper (no mirrors: none on them); the rally lamps on
      // the front bumper, in front of the grille (their tube's feet on the bumper's top), a bar in the bumper's face, on the roof's front
      // edge, a pod on the nose over the grille
      maska: { x: 2.462, y0: 1.84, lean: 0, yc: 1.84, w: 1.18, h: 0.36, comb: 2 },
      zmigavci: { front: { x: 2.463, y: 1.64, z: 0.84, w: 0.3, h: 0.06, part: 'body' }, side: { x: 2.2, y: 1.83, z: 1.145, host: 'body' }, rear: { x: -2.52, y: 1.43, z: 0.8, part: 'bumperR' } },
      relijske_luci: { bumper: [2.514, 1.43, 0.5], nose: [2.462, 1.84], foot: 1.56, intake: [2.52, 1.455, 1.2, 0.05], roof: [0.37, 0.6], pod: [2.476, 1.62, 2.08, 0.62], part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps in the place of the stock ones with their black surrounds (each in its room on the tailgate), a
      // bar across the tailgate between them over the name; no exhaust (auspuh: the stock one is the blower V8's open headers up through
      // the front fenders, a tail pipe would hang in the open tube chassis among the rear axle's links), no boot lid (prtljaznik: the
      // pickup's open bed) and no mudflaps (lovilci_blata: the tyres stand out past the sides under the flares); the tow points on the
      // bumpers' faces
      zadnje_luci: { x: -2.482, zc: 0.94, yc: 1.98, w: 0.14, h: 0.3, s: 1.4, shape: [[-0.11, -0.21], [0.11, -0.21], [0.11, 0.21], [-0.11, 0.21]], hosts: ['tailL', 'tailR'], bar: { x: -2.5, y: 2.13, w: 0.82, part: 'tailgate' } },
      vlecne_kljuke: { f: [2.52, 1.43, 0.75], r: [-2.52, 1.43, 0.5] },
      // (js/deli/streha.js) the sunroof on the cab's short roof (its rear end clear of the wing), the roof scoop at its front (back: the
      // scoops ahead of the wings' feet); the aerials (none stock: in the body) in a lane between the wings' feet, 0.62 m out (the rods,
      // the stub, the whip: its tip ahead of the wings' planes), the fins on the roof's rear middle ahead of the wing; the louvres over
      // the rear window on the cab's back wall
      streha: { x0: -0.45, x1: 0.42, xf: 0.38, xr: -0.28, back: -0.4, part: 'body' },
      stresna_zajemalka: { x: 0.32, z: 0, back: -0.22, part: 'body' },
      antena: { x: 0.0, z: 0.62, fin: [-0.2, 0], front: [0.22, 0.66], whip: 0.3, part: 'body' },
      zaluzije: { x0: -0.457, y0: 2.48, x1: -0.457, y1: 2.92, w: 0.68, part: 'body' },
      // (js/deli/bok.js) no mirrors (ogledala: none stock); the doors' skins under their open windows (the window nets and the light
      // glass in them, 9 mm nearer the window's face: netIn), the handles; the brakes behind the monster rims, the nuts on them
      vrata: { x: [-0.27, 0.938], y: [1.39, 2.2], handle: [-0.16, 2.2, 1.137, 0.18, 0.04], win: [[-0.27, 0.06], [0.92, 0.06], [0.92, 0.88], [-0.27, 0.88]], rub: 1.55, crease: [1.5, 1.6], netIn: 0.009 },
      zavore: { s: 1 }, matice: { k: 8, r: 0.24 },
      // (sklop 3, js/deli/barve.js) the looks; the stripes on the bonnet ahead of and behind the blower and on the roof (not over the
      // stack, the glass or the open bed), the side ones on the doors under the flames; the decals on the doors under the flames and behind
      // them, on the bonnet beside the stack, on the roof; the sun strip over the windscreen's top; the fuel cap on the cab's right side
      // behind the door; the calipers behind the monster rims; the side stripes 0.8 m higher (dy: KOLIBRI's sill heights are under this
      // body's flat side)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.3, 0.5], x: [[2.15, 2.44], [0.97, 1.36], [-0.43, 0.4]], dy: 0.8 },
      nalepke: { side: [[-0.26, 0.3], [0.32, 0.92], [-0.44, -0.31]], y: [1.4, 1.64], hood: { x: [1.2, 2.4], z: [0.3, 0.85] }, roof: { x: [-0.4, 0.36] } },
      soncni_pas: { x: [0.43, 0.53] }, zamasek: { x: -0.375, y: 1.9, z: 1.126, r: 0.045 },
      celjusti: { r: [0.15, 0.28], a: [70, 125] },
      // (js/deli/skriti.js) under the bonnet on the V8's manifolds: the air filter on the right one (its pipe to the valve cover), the
      // battery on the left; the turbo behind the radiator, the control box on the bulkhead; the springs and the dampers at the wheels
      // against the wheel wells' inner walls (between each wheel's two coil-overs, from the axle up), the anti-roll bars across the rails
      filter_zraka: { x: 1.5, y: 1.955, z: 0.62 }, akumulator: { x: 1.6, y: 1.98, z: -0.62 }, turbo: { x: 2.27, y: 1.8, z: -0.5 }, cip: { x: 0.98, y: 2.0, z: 0.3 },
      vzmeti: { in: 0.55, top: 1.75, seat: 0.92 }, amortizerji: { in: 0.55, top: 1.75 }, stabilizatorji: { in: 0.52, floor: 1.08 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): two lofts. The cab with the bonnet (look.body.secs): the doors under open side
    // windows (the roll cage, the seat and the helmeted driver in sight through them), the windscreen, the B-pillars, the bonnet with the
    // blower stack through it and the header pipes either side, the nose with its grille and lamps, the chrome bumper; under the bonnet the
    // V8 (the inner block). The bed behind it (an open top, K.part 'bed'): its rails, the rear arches, a raised floor with the rear shocks
    // rising through it to their hoops; the tailgate and the rear bumper close it. Under them the tube chassis ('body', in a shade of the
    // stripe colour): rails, cross tubes, the four-links, the axles with their differentials, the drive line, two coil-over shocks a wheel
    // (the springs in the stripe colour). The livery: the paint, flames (the stripe colour) from the nose along the fenders onto the doors,
    // the name in block letters on the bed's sides and across the tailgate, the start number on the roof (the default)
    look: {
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block over a big vehicle's 1200: the cab's inside, the engine bay and the underside, for the garage's view from below; not drawn while the truck is whole)
      body: { len: 5, wid: 3.2, roofY: 3.14,
        //       x     w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-0.45, 1.12, 1.3, 2.34, 0.97, 3.05, 0.06, 'r', 0.08],     // the cab's back wall (its cap: the rear window on it)
          [-0.3, 1.13, 1.3, 2.35, 0.98, 3.08, 0.06, 'r', 0.08],          // the B-pillar's front edge: the open side window from here
          [0.42, 1.14, 1.3, 2.35, 1.0, 3.08, 0.06, 'gf', 0.08],          // the roof's front edge: the windscreen's top
          [0.95, 1.15, 1.3, 2.21, 1.0, 2.24, 0.03, 'b', 0.08],           // the windscreen's base (the cowl): the bonnet from here
          [1.72, 1.15, 1.3, 2.18, 0.99, 2.21, 0.04, 'b', 0.08],          // (over the front axle: the arch's middle)
          [2.365, 1.14, 1.31, 2.13, 0.98, 2.16, 0.03, 'b', 0.08],        // (the arch's front end)
          [2.46, 1.11, 1.33, 2.09, 0.96, 2.11, 0.02, 'b', 0.08]],        // the nose: the grille's face
        eye: { x: 0.16, y: 2.86, near: 0.25, tilt: 0.1, style: 'closed' },   // (the driver in the middle of the cab, high in his seat: over the blower)
        engine: [1.72, 2.3], crush: { x0: -0.4, x1: 0.5, z: 0.98 } },          // (the fire from the blower's foot; only the cab's roof crushes)
      wheels: { style: 'monster', w: 0.9, gap: 0.08, rimK: 0.44, rim: [0.74, 0.75, 0.79] },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, D = [0.11, 0.11, 0.115], CHS = K.shade(S, 0.62), ALU = [0.7, 0.71, 0.74],
          FLR = K.shade(P, 0.8), SEAT = [0.1, 0.1, 0.1], LINE = K.shade(P, 0.4);
        // (flat pieces on a loft's flat side: a polygon [[x, y] ...] at that side's half width (w(x)) + lift, facing out; clipX: the part of a
        // polygon between two x)
        const ccw = (poly) => { let a = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p[0] * q[1] - q[0] * p[1]; } return a > 0 ? poly : poly.slice().reverse(); };
        const onSide = (sd, w, poly, col, lift, o) => { if (poly.length < 3) return; const pts = ccw(poly).map(p => [p[0], p[1], sd * (w(p[0]) + lift)]); K.face(sd > 0 ? pts : pts.reverse(), col, o); };
        const clipX = (poly, xa, xb) => { const c = (Q, keep, V) => { const o = []; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], ia = keep(a[0]), ib = keep(b[0]); if (ia) o.push(a); if (ia !== ib) { const t = (V - a[0]) / (b[0] - a[0]); o.push([V, a[1] + (b[1] - a[1]) * t]); } } return o; };
          return c(c(poly, x => x >= xa, xa), x => x <= xb, xb); };
        // ---- the cab and the bonnet: open side windows (null), the windscreen; the doors (side panels) and the bonnet (its top) by this
        //      loft's own regions; the nose's cap: the bumper below 1.56, the grille's panel over it ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : K.shade(P, 0.62);
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : e === 2 || e === 6 ? null : P;
          if (k === 1 && (e === 2 || e === 6)) return null;                  // (the side window: open)
          return P;
        }, { caps: { front: { col: P, colLow: CH, cut: 1.56, low: 'bumperF', high: 'body' }, rear: { col: P, cut: 1, low: 'body', high: 'body' } }, floor: false,
          regions: [{ part: 'doorL', x: [-0.3, 0.95], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [-0.3, 0.95], bands: ['side', 'window'], side: 'R' },
            { part: 'hood', x: [0.95, 2.7], bands: ['edge', 'crown'], top: true }] });
        const wCab = (x) => L.prop(x, 'w'), wBed = () => 1.13;
        // GOLJAT in block letters h tall: each bar [u0, v0, u1, v1] to fn (u to the reader's right from the word's middle, v up from its foot)
        const word = (h, fn) => { const W = 0.625 * h, t = 0.194 * h, gp = 0.2 * h, H = h, tot = 6 * W + 5 * gp;
          const LT = { G: [[0, 0, t, H], [0, H - t, W, H], [0, 0, W, t], [W - t, 0, W, H * 0.5], [W * 0.45, H * 0.5 - t / 2, W, H * 0.5 + t / 2]],
            O: [[0, 0, t, H], [W - t, 0, W, H], [0, H - t, W, H], [0, 0, W, t]], L: [[0, 0, t, H], [0, 0, W, t]],
            J: [[W - t, 0, W, H], [0, 0, W, t], [0, 0, t, H * 0.4], [W * 0.3, H - t, W, H]],
            A: [[0, 0, t, H], [W - t, 0, W, H], [0, H - t, W, H], [0, H * 0.42, W, H * 0.42 + t]], T: [[0, H - t, W, H], [W / 2 - t / 2, 0, W / 2 + t / 2, H]] };
          'GOLJAT'.split('').forEach((ch, i) => { const u0 = -tot / 2 + i * (W + gp); for (const [a, b, c, d] of LT[ch]) fn(u0 + a, b, u0 + c, d); }); };
        // the flames (the stripe colour): three tongues (a body, a rising tip) from the nose back along the fender onto the door (cut at the
        // door's front edge: the door takes its share); the door's shut lines; the handle on the door
        const FL = [[[2.42, 2.0], [1.05, 2.02], [1.05, 2.12], [2.42, 2.11]], [[1.05, 2.02], [0.12, 2.24], [1.05, 2.12]],        // (above the flares' line on the fender)
          [[2.42, 1.89], [1.3, 1.9], [1.3, 1.99], [2.42, 1.99]], [[1.3, 1.9], [0.48, 2.06], [1.3, 1.99]],
          [[1.0, 1.66], [0.74, 1.68], [0.74, 1.8], [1.0, 1.8]], [[0.74, 1.68], [0.3, 1.86], [0.74, 1.8]]];
        const vr = K.deli('vrata', () => {});   // (the garage's doors over the doors' sides, their own handles: mounts.vrata; the stock handle without them)
        for (const sd of [-1, 1]) {
          const dr = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          FL.forEach((q, i) => { const lift = 0.008 + i * 0.001; onSide(sd, wCab, clipX(q, 0.95, 3), S, lift, { part: 'body' }); onSide(sd, wCab, clipX(q, -0.3, 0.95), S, lift, { host: dr }); });
          onSide(sd, wCab, [[0.938, 1.39], [0.958, 1.39], [0.958, 2.2], [0.938, 2.2]], LINE, 0.014, { host: dr });
          onSide(sd, wCab, [[-0.29, 1.39], [-0.27, 1.39], [-0.27, 2.33], [-0.29, 2.33]], LINE, 0.014, { host: dr });
          if (!vr) K.rect(-0.16, 2.2, sd * 1.137, 0.18, 0.04, B, { dir: f, host: dr });               // the handle
          K.hinge(dr, [0.94, 1.42, sd * 1.15], [0.94, 2.3, sd * 1.15]);
          K.bar([0.95, 2.24, sd * 1.0], [0.42, 3.08, sd * 1.0], 0.045, P, { n: 4, part: 'body' });   // the A-pillar (along the windscreen's edge)
        }
        K.hinge('hood', [0.97, 2.26, -0.9], [0.97, 2.26, 0.9]);
        K.rect(-0.456, 2.7, 0, 1.36, 0.44, G, { dir: '-x', part: 'body' });                          // the rear window (on the cab's back wall)
        // ---- the nose: the grille between the head lamps, the indicators; the chrome bumper ----
        K.part('body', () => {
          K.deli('maska', () => K.grille(2.462, 1.84, 0, 1.22, 0.4, { slats: 4, frame: CH, frameH: 0.03, slatCol: [0.42, 0.43, 0.46] }));   // (the garage's grille in its place: mounts.maska)
          K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.463, 1.64, sd * 0.84, 0.3, 0.06, K.rgb(0xff9a1e)); });   // (the garage's indicators in their place, its repeaters: mounts.zmigavci)
        });
        // (the head lamps parts of their own, each with its chrome frame: headL, headR; the garage's in their place, in the frame: K.deli,
        // mounts.zarometi)
        for (const sd of [-1, 1]) K.rect(2.463, 1.84, sd * 0.84, 0.344, 0.224, CH, { host: sd < 0 ? 'headL' : 'headR' });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.47, 1.84, sd * 0.84, 0.1, { shape: 'rect', w: 0.32, h: 0.2, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => K.box(2.485, 1.3, 0, 0.07, 0.26, 2.26, 0, CH), { hinge: [[2.45, 1.4, -1.0], [2.45, 1.4, 1.0]] });
        // ---- the blower stack through the bonnet: its adaptor, the ribbed case, the drive pulley at its front, the bug-catcher scoop (its
        //      mouth forward, rising to it); the hole's trim on the bonnet ----
        K.part('body', () => {
          K.inner(() => K.box(1.72, 2.08, 0, 0.5, 0.2, 0.36, 0, D));                            // (its adaptor in the bonnet: seen once it is off)
          K.box(1.72, 2.26, 0, 0.7, 0.24, 0.46, 0, ALU);
          for (const sd of [-1, 1]) for (const y of [2.32, 2.38, 2.44]) K.rect(1.72, y, sd * 0.232, 0.66, 0.014, D, { dir: sd < 0 ? '-z' : 'z' });
          K.cyl([2.05, 2.37, 0], [2.13, 2.37, 0], 0.1, D, { n: 6, capA: null });
          K.skin([[[1.5, 2.49, -0.17], [1.5, 2.61, -0.17], [1.5, 2.61, 0.17], [1.5, 2.49, 0.17]], [[1.93, 2.49, -0.19], [1.93, 2.72, -0.19], [1.93, 2.72, 0.19], [1.93, 2.49, 0.19]]],
            (k, e) => e === 1 ? [0.82, 0.83, 0.86] : ALU, ALU, B);
        });
        K.rect(1.72, 2.256, 0, 0.6, 0.44, B, { dir: 'y', part: 'hood' });
        K.part('body', () => K.deli('krilo', () => {}));   // (the garage's wing on the cab roof's rear edge: mounts.krilo; none stock)
        K.part('body', () => { for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 1.36 + i * 0.15;   // the headers: four open pipes a side up through the fender's top (zoomies)
          K.cyl([x, 2.12, sd * 1.06], [x - 0.08, 2.44, sd * 1.12], 0.04, CH, { n: 4, capA: null, capB: [0.04, 0.04, 0.045] }); } });
        // ---- the bed: an open top over the rear wheels' arches (its rails' caps, the walls' lining, the headboard: its front cap); under it
        //      the walls' lower part round the arches (flat on the sides: ahead of the arch down to the tuck, behind it to the tail), the
        //      wheels' tubs (a dark ceiling over each tyre, its inner wall); a raised floor with ribs; the flares over the rear wheels; the name
        //      on its sides. The tailgate and the rear bumper close its end ----
        K.part('bed', () => {
          const YA = K.rw + 0.92, arc = (th, r) => [K.rx + Math.cos(th) * (r || 0.92), K.rw + Math.sin(th) * (r || 0.92)], dg = Math.PI / 180;   // (the arch: the tyre's radius + 8 cm; its top YA 1.76)
          K.loft(K.secs([[-2.46, 1.13, YA - 0.005, 2.32, 1.02, 2.33, 0, 'b', 0.005], [-0.48, 1.13, YA - 0.005, 2.32, 1.02, 2.33, 0, 'b', 0.005]]),
            (k, e) => e === 0 || e === 8 || (e >= 3 && e <= 5) ? null : P, { caps: { front: { col: P }, rear: false }, floor: false, arches: false, regions: [] });
          const TK = K.shade(P, 0.62), TUB = [0.02, 0.02, 0.022], a36 = Math.asin((1.38 - K.rw) / 0.92), aT = Math.acos((-2.46 - K.rx) / 0.92);
          for (const sd of [-1, 1]) {
            const fan = (c, pts) => { for (let i = 0; i + 1 < pts.length; i++) onSide(sd, wBed, [c, pts[i], pts[i + 1]], P, 0); };
            fan([-0.48, YA], [arc(90 * dg), arc(72 * dg), arc(54 * dg), arc(a36), [-0.48, 1.38]]);              // (ahead of the arch)
            fan([-2.46, YA], [arc(aT), arc(144 * dg), arc(126 * dg), arc(108 * dg), arc(90 * dg)]);            // (behind it)
            const q0 = arc(a36), q1 = arc(30 * dg), tk = [[-0.48, 1.3, sd * 1.051], [-0.48, 1.38, sd * 1.13], [q0[0], 1.38, sd * 1.13], [q1[0], 1.3, sd * 1.051]];
            K.face(sd > 0 ? tk : tk.slice().reverse(), TK);                                                         // (the tuck under the wall ahead of the arch)
            const th = [30, 60, 90, 120, 150].map(a => a * dg);
            for (let i = 0; i < 4; i++) { const a = arc(th[i], 0.915), b = arc(th[i + 1], 0.915), q = [[a[0], a[1], sd * 0.64], [b[0], b[1], sd * 0.64], [b[0], b[1], sd * 1.125], [a[0], a[1], sd * 1.125]];
              K.face(sd > 0 ? q.reverse() : q, TUB); }                                                             // (the tub's ceiling, facing the tyre)
            const wall = th.map(t => { const p = arc(t, 0.915); return [p[0], p[1], sd * 0.64]; });
            K.face(sd > 0 ? wall : wall.reverse(), TUB);                                                           // (its inner wall, facing out)
          }
          K.box(-1.48, 1.78, 0, 1.94, 0.04, 2.2, 0, [0.12, 0.115, 0.11]);                                // (a bed liner, ribbed)
          for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) K.rect(-1.48, 1.823, z, 1.9, 0.06, [0.26, 0.26, 0.27], { dir: 'y' });
          for (const sd of [-1, 1]) K.flare(K.rx, 0.92, 1.03, sd * 1.07, sd * 1.25, FLR, { a0: 0.75, a1: Math.PI - 0.75, n: 5 });
          for (const sd of [-1, 1]) word(0.32, (ua, va, ub, vb) => { const xa = -1.47 + sd * ua, xb = -1.47 + sd * ub;   // (the name, read from either side)
            onSide(sd, wBed, [[Math.min(xa, xb), 1.92 + va], [Math.max(xa, xb), 1.92 + va], [Math.max(xa, xb), 1.92 + vb], [Math.min(xa, xb), 1.92 + vb]], S, 0.01); });
        }, { hinge: [[-0.5, 1.3, -1.0], [-0.5, 1.3, 1.0]] });   // (loose: it tips about its front edge)
        K.part('tailgate', () => {
          K.box(-2.475, 1.56, 0, 0.05, 0.77, 2.2, 0, P);
          word(0.24, (ua, va, ub, vb) => K.face([[-2.503, 1.8 + va, ua], [-2.503, 1.8 + va, ub], [-2.503, 1.8 + vb, ub], [-2.503, 1.8 + vb, ua]], S));   // (the name across it)
          K.rect(-2.503, 2.25, 0, 0.3, 0.05, B, { dir: '-x' });
        }, { hinge: [[-2.47, 1.57, -1.0], [-2.47, 1.57, 1.0]] });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z0 = sd * 0.94 - 0.11, z1 = sd * 0.94 + 0.11;   // (each tail lamp with its black surround a part of its own on the tailgate; the surround's top 4 mm further back: the piece on the road has a volume)
          K.face([[-2.502, 1.77, z0], [-2.502, 1.77, z1], [-2.506, 2.19, z1], [-2.506, 2.19, z0]], B, { host: tp }); K.tailLamp(-2.505, 1.98, sd * 0.94, 0.17, 0.36, { host: tp }); } });   // (the garage's in their rooms: mounts.zadnje_luci)
        K.part('bumperR', () => K.box(-2.485, 1.3, 0, 0.07, 0.26, 2.26, 0, CH), { hinge: [[-2.45, 1.4, -1.0], [-2.45, 1.4, 1.0]] });
        // (the garage's parts with none stock: the rally lamps, the tow points, the roof's sunroof and scoop, the aerials, the louvres on
        // the rear window, the stripes, the decals, the sun strip, the fuel cap, the calipers; their places: mounts)
        for (const id of ['relijske_luci', 'vlecne_kljuke']) K.deli(id, () => {});
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        for (const id of ['antena', 'zaluzije', 'crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});
        // ---- the front flares (the fenders stay with the body) ----
        K.part('body', () => { for (const sd of [-1, 1]) K.flare(K.fx, 0.92, 1.03, sd * 1.07, sd * 1.25, FLR, { a0: 0.75, a1: Math.PI - 0.75, n: 5 }); });
        // ---- the tube chassis: the rails, the cross tubes, the end hoops, the posts up to the cab; the axles with their differentials, the
        //      four-links, the drive line; two coil-over shocks a wheel (the rear ones through the bed's floor to their tower) ----
        K.part('body', () => {
          const bar = (a, b, r, col, n) => K.bar(a, b, r, col || CHS, { n: n || 4 });   // (thin tubes under the body: four-sided)
          // (the floor under the cab and the bay: the loft's own (floor: false) would run across the front wheels; this one narrows between them: clear of the tyres at full lock)
          const up = (x0, w0, x1, w1, o) => K.face([[x0, 1.33, w0], [x1, 1.33, w1], [x1, 1.33, -w1], [x0, 1.33, -w0]], K.lining, o);
          up(-0.3, 1.035, 0.42, 1.035); up(0.42, 1.035, 0.95, 0.86);
          K.inner(() => { up(-0.45, 1.02, -0.3, 1.03); up(0.95, 0.86, 1.34, 0.33); up(1.34, 0.33, 2.1, 0.33); up(2.1, 0.33, 2.46, 0.72); });
          // (a shelf over the tyre under the garage's turbo, another under its air filter: nothing under it since the floor narrows)
          { const shelf = (x0, x1, z0, z1, y) => K.face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], K.lining, { inner: true }); shelf(2.16, 2.33, -0.62, -0.43, 1.795); shelf(1.31, 1.96, 0.44, 0.65, 1.945); }
          // (the rails: wide under the cab and the tail, ahead of the cab in and up between the front coils: clear of the tyres at full lock, 0.6 rad)
          for (const sd of [-1, 1]) {
            K.sweep([[0.04, 0.04], [-0.04, 0.04], [-0.04, -0.04], [0.04, -0.04]], [[-2.4, 1.08, sd * 0.5], [1.02, 1.08, sd * 0.5], [1.26, 1.22, sd * 0.21], [2.4, 1.22, sd * 0.21]], CHS, { capA: false, capB: false });   // (its ends in the end tubes)
            bar([-2.4, 1.08, sd * 0.5], [-2.44, 1.3, sd * 0.42], 0.045);
            for (const x of [-0.22, 0.82]) bar([x, 1.08, sd * 0.5], [x, 1.32, sd * 0.5], 0.045);
          }
          bar([-2.4, 1.08, -0.54], [-2.4, 1.08, 0.54], 0.05); bar([2.4, 1.23, -0.42], [2.4, 1.23, 0.42], 0.05); bar([K.fx, 1.29, -0.51], [K.fx, 1.29, 0.51], 0.032);   // (the end tubes; the front towers' cross tube, on the rails between the coils)
          K.inner(() => { for (const x of [0.82, -0.22]) bar([x, 1.08, -0.5], [x, 1.08, 0.5], 0.05); });   // (the middle cross tubes: hidden by the end ones and the rails)
          for (const X of [K.fx, K.rx]) {
            const dir = X > 0 ? -1 : 1;
            K.cyl([X, 0.84, -0.74], [X, 0.84, 0.74], 0.08, D, { n: 5, capA: null, capB: null });     // the axle (its ends in the wheels: their inner faces at 0.69)
            K.cyl([X - 0.2, 0.84, 0.12], [X + 0.2, 0.84, 0.12], 0.22, [0.3, 0.3, 0.32], { n: 4 });  // the differential
            for (const sd of [-1, 1]) {
              if (X > 0) bar([X - 0.04, 0.78, sd * 0.37], [0.82, 1.05, sd * 0.1], 0.04); else bar([X + 0.04, 0.78, sd * 0.41], [X + 0.95, 1.02, sd * 0.465], 0.04);   // (the front ones run in to the gearbox: clear of the tyres at full lock, 0.6 rad)
              K.inner(() => bar([X + dir * 0.04, 0.94, sd * 0.2], [X + dir * 0.85, 1.12, sd * 0.28], 0.035));   // (the upper link: behind the axle and the tyre from every side)
            }
          }
          K.box(0.6, 0.93, 0, 0.7, 0.29, 0.4, 0, D);                                             // the gearbox (over the front shaft), the transfer case (both shafts start in it)
          K.box(0.04, 0.82, 0.12, 0.46, 0.36, 0.3, 0, D);
          bar([0.0, 0.87, 0.12], [1.52, 0.84, 0.12], 0.045, [0.5, 0.5, 0.53]); bar([-0.16, 0.92, 0.12], [-1.48, 0.84, 0.12], 0.045, [0.5, 0.5, 0.53]);
          // the shocks: the chrome body from the axle to the top mount, the spring (the stripe colour, rs its radius) where it shows: the
          // front ones' low (0.90..1.28: under the bumper, between the tyres), the rear ones' high (in the bed, standing over its rails)
          const coil = (A, Bp, t0, t1, rs, n, rb) => { const at = (t) => [0, 1, 2].map(i => A[i] + (Bp[i] - A[i]) * t); K.bar(A, Bp, rb || 0.06, CH, { n: 4 }); K.bar(at(t0), at(t1), rs, S, { n }); };
          // (the coils' feet stand on perches welded to the axle; the front pairs close together and inboard, leaning out to the tower: clear of the tyres at full lock)
          for (const sd of [-1, 1]) {
            K.box(K.fx, 0.9, sd * 0.305, 0.38, 0.1, 0.16, 0, CHS); K.box(K.rx, 0.83, sd * 0.56, 0.64, 0.07, 0.16, 0, CHS);
            for (const dx of [-0.115, 0.115]) coil([K.fx + dx, 1.0, sd * 0.312], [K.fx + dx, 1.95, sd * 0.575], 0, 0.3, 0.085, 5, 0.04);
            for (const dx of [-0.24, 0.24]) coil([K.rx + dx, 0.9, sd * 0.56], [K.rx + dx * 1.3, 2.62, sd * 0.44], 0.6, 0.94, 0.14, 6);
            K.bar([K.fx - 0.2, 1.95, sd * 0.575], [K.fx + 0.2, 1.95, sd * 0.575], 0.045, CHS, { n: 4 }); bar([K.fx, 1.29, sd * 0.5], [K.fx, 1.95, sd * 0.55], 0.032);   // (the front tower: a tube over the pair, its post on the cross tube)
          }
          for (const dx of [-0.24, 0.24]) { const x = K.rx + dx * 1.3;   // the rear shocks' tower (in the bed): a hoop over each pair, 0.3 m over the rails
            bar([x, 2.62, -0.5], [x, 2.62, 0.5], 0.05, null, 5); for (const sd of [-1, 1]) bar([x, 1.8, sd * 0.5], [x, 2.62, sd * 0.5], 0.045, null, 5); }
        });
        // ---- the underside, for the garage's view from below (the lift): the sub-range 'dno' of the body, in the INNER block (not in the
        //      shell: nothing of it is drawn or counted while the truck is whole and on its wheels; no paint or dirt on it; the outer shell
        //      stays triangle for triangle). A 4x4 on a tube chassis: the cab's floor sheet, a dark closing panel under the
        //      engine bay; the engine's skid plate between the rails, its lip up to the front cross tube; the fuel cell on two flat cross bars
        //      behind the cab, under the bed's front; the middle cross tubes (the inner
        //      block's, a hair thicker here: from below they show); a cover on each differential, a brake disc with its caliper on each
        //      pinion (it brakes on the drive line), the brake line along the left rail with a hose to each caliper; a tie rod on each
        //      axle (it steers both). No exhaust under it: the open headers go up through the front fenders.
        //      Visoki: the floor's ribs, the skid plate's slots, the cell's straps, the fuel line along the right rail, the
        //      shafts' slip joints, the steering rams on the tie rods, the axles' limit straps, the gearbox's pan (188 triangles, Visoki 288; with the
        //      dearest hidden part of the garage the inner block, with the cab's inside and the engine bay, is 1602, Visoki 1976: within + 300 of the stock 1390 / 1740, look.budget 1400 / 1750) ----
        K.part('body', () => {
          const PAN = [0.15, 0.15, 0.16], RIB = [0.21, 0.21, 0.22], ST = [0.5, 0.5, 0.53], LN = [0.6, 0.61, 0.64], RED = [0.72, 0.1, 0.08], YEL = [0.85, 0.68, 0.1], FU = [0.24, 0.34, 0.6];
          const down = (x0, x1, z0, z1, y, col) => K.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);   // (a flat piece facing the road)
          const bar = (a, b, r, col, n) => K.bar(a, b, r, col || CHS, { n: n || 4 });
          const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
          down(-0.45, 0.92, -1.04, 1.04, 1.325, PAN);                                            // the cab's floor
          K.face([[0.92, 1.335, -0.62], [1.34, 1.335, -0.33], [1.34, 1.335, 0.33], [0.92, 1.335, 0.62]], B); down(1.34, 2.1, -0.33, 0.33, 1.335, B); K.face([[2.1, 1.335, -0.33], [2.44, 1.335, -0.62], [2.44, 1.335, 0.62], [2.1, 1.335, 0.33]], B);                                               // under the engine bay, between the tubs
          down(1.02, 2.4, -0.2, 0.2, 1.15, ALU);                                              // the skid plate, its lip
          K.face([[2.4, 1.15, -0.2], [2.47, 1.23, -0.2], [2.47, 1.23, 0.2], [2.4, 1.15, 0.2]], ALU);
          K.box(-0.66, 1.345, 0, 0.3, 0.3, 0.72, 0, [0.56, 0.57, 0.6]);                          // the fuel cell behind the cab, on its two flat cross bars
          for (const x of [-0.74, -0.58]) down(x - 0.022, x + 0.022, -1.02, 1.02, 1.323, CHS);
          for (const x of [0.82, -0.22]) bar([x, 1.08, -0.5], [x, 1.08, 0.5], 0.053);            // the middle cross tubes
          for (const X of [K.fx, K.rx]) {
            const dir = X > 0 ? -1 : 1, px = X + dir * 0.31;
            K.cyl([X - dir * 0.2, 0.84, 0.12], [X - dir * 0.27, 0.84, 0.12], 0.15, ALU, { n: 5, r2: 0.1, capA: null });   // the differential's cover
            K.cyl([px - 0.012, 0.846, 0.12], [px + 0.012, 0.846, 0.12], X > 0 ? 0.12 : 0.15, ST, { n: 5 });       // the pinion brake: its disc, its caliper
            K.box(px, 0.79, -0.02, 0.07, 0.11, 0.08, 0, RED);
            bar([X - dir * 0.32, 0.8, -0.34], [X - dir * 0.32, 0.8, 0.34], 0.022, ST, 3);          // the tie rod: short, its arms slanting out to the axle's ends (clear of the tyres at full lock, 0.6 rad)
            for (const sd of [-1, 1]) bar([X - dir * 0.32, 0.8, sd * 0.33], [X, 0.84, sd * 0.54], 0.024, ST, 3);
            bar([X > 0 ? 1.02 : X + 0.27, 1.038, -0.468], [px, 0.9, -0.05], 0.009, B, 3);                     // the brake hose
          }
          bar([1.02, 1.038, -0.468], [K.rx + 0.27, 1.038, -0.468], 0.009, LN, 3);           // the brake line, under the left rail's inner edge
          if (K.hi) {
            for (const x of [-0.24, 0.1, 0.44, 0.78]) down(x - 0.03, x + 0.03, -1.0, 1.0, 1.319, RIB);
            for (const x of [1.3, 1.62, 1.94]) down(x - 0.015, x + 0.015, -0.2, 0.2, 1.148, PAN);
            for (const x of [-0.74, -0.58]) for (const sd of [-1, 1]) K.rect(x, 1.495, sd * 0.363, 0.04, 0.3, ST, { dir: sd > 0 ? 'z' : '-z' });
            // (the fuel line: under the floor to the post, down it, under the right rail to the engine)
            K.face([[-0.57, 1.318, 0.291], [-0.22, 1.318, 0.435], [-0.22, 1.318, 0.453], [-0.57, 1.318, 0.309]], FU);   // (flat under the floor: it crosses the slit between the cab and the bed, edge-on from the side)
            bar([-0.22, 1.318, 0.444], [-0.22, 1.04, 0.465], 0.009, FU, 3); bar([-0.22, 1.04, 0.465], [0.98, 1.04, 0.465], 0.009, FU, 3); bar([0.98, 1.04, 0.465], [1.02, 1.33, 0.42], 0.009, FU, 3);
            for (const [a, b] of [[[0.0, 0.87, 0.12], [1.52, 0.84, 0.12]], [[-0.16, 0.92, 0.12], [-1.48, 0.84, 0.12]]]) {
              bar(mix(a, b, 0.64), mix(a, b, 0.78), 0.058, ST, 4); }                               // (the shafts' slip joints)
            for (const X of [K.fx, K.rx]) {
              const dir = X > 0 ? -1 : 1, xt = X - dir * 0.32;
              K.cyl([xt, 0.8, -0.3], [xt, 0.8, 0.12], 0.045, RIB, { n: 4 });                       // the steering ram on the tie rod
              for (const sd of [-1, 1]) { const [ya, za, yb, zb] = X > 0 ? [1.0, 0.3, 1.19, 0.21] : [0.9, 0.34, 1.05, 0.46], q = [[X - 0.02, ya, sd * za], [X + 0.02, ya, sd * za], [X + 0.02, yb, sd * zb], [X - 0.02, yb, sd * zb]]; K.face(sd > 0 ? q : q.reverse(), YEL); }   // the limit straps (flat webbing, facing the road)
            }
            down(0.32, 0.88, -0.15, 0.15, 0.926, ST);                                            // the gearbox's pan
          }
        }, { sub: 'dno', noCrush: true, inner: true });
        // ---- the cab inside (in sight through the open windows: the outer shell): the roll cage, the seat, the driver in the middle (helmet,
        //      shoulders, arms: never crushed or dented); what the doors hide in the inner block (seen once a door is open or off): the
        //      cage's front legs, the seat's pedestal, the dashboard with its dials and switches, the steering wheel on its column, the
        //      pedals, the gear lever, the floor's mat, the harness, the driver's legs, the extinguisher; the doors' cards go with the doors.
        //      All of it under what already stands under the roof (the cage, the seat's back, the helmet): the roof's field as before ----
        K.cage([[[-0.22, 1.34, -0.86], [-0.22, 2.98, -0.78]], [[-0.22, 1.34, 0.86], [-0.22, 2.98, 0.78]], [[-0.22, 2.98, -0.78], [-0.22, 2.98, 0.78]], [[-0.22, 1.34, -0.86], [-0.22, 2.98, 0.78]],
          [[0.82, 2.2, -0.88], [0.45, 2.98, -0.8]], [[0.82, 2.2, 0.88], [0.45, 2.98, 0.8]],
          [[-0.22, 2.98, -0.78], [0.45, 2.98, -0.8]], [[-0.22, 2.98, 0.78], [0.45, 2.98, 0.8]], [[-0.22, 1.85, -0.9], [0.82, 1.85, -0.9]], [[-0.22, 1.85, 0.9], [0.82, 1.85, 0.9]]],   // (no bar across over the windscreen: the driver's view)
        0.035, CHS, { n: 5, inner: false, noCrush: true, noDent: true, part: 'body' });
        K.cage([[[0.82, 1.34, -0.86], [0.82, 2.2, -0.88]], [[0.82, 1.34, 0.86], [0.82, 2.2, 0.88]]], 0.035, CHS, { n: 5, inner: true, noCrush: true, noDent: true, part: 'body' });   // (its front legs: in the dashboard, behind the doors)
        K.inner(() => K.part('body', () => {   // (under the seat, under the windows' line: the inner block, seen once a part is off)
          K.box(0.0, 1.33, 0, 0.42, 0.69, 0.42, 0, D);                                           // the seat's pedestal
          K.box(0.8, 1.95, 0, 0.28, 0.29, 1.9, 0, SEAT);                                          // the dashboard
          const PL = [0.2, 0.2, 0.215], PL2 = [0.34, 0.34, 0.36], MAT = [0.15, 0.15, 0.16], BLK = [0.04, 0.04, 0.045], WH = [0.92, 0.92, 0.9], RED = [0.85, 0.12, 0.08],
            RIM = [0.6, 0.61, 0.64], AL = [0.52, 0.53, 0.56], SU = [0.22, 0.22, 0.24], WEB = [0.62, 0.14, 0.1];
          // (a flat piece facing back, towards the seat: wound to it)
          const bk = (pts, col) => { const [a, b, c] = pts, n = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]); K.face(n > 0 ? pts.slice().reverse() : pts, col); };
          // the floor: a rubber mat, a plate under the feet
          K.rect(0.25, 1.312, 0, 1.32, 2.0, MAT, { dir: 'y' });
          K.rect(0.62, 1.316, 0, 0.4, 0.62, AL, { dir: 'y' });
          // the dashboard's face: two plates either side of the column; a rev counter on the left one, three small dials on the right one (a
          // rim, a black face, white ticks, a red needle each), a row of toggle switches under them, the cut-off's red knob
          const dial = (y, z, r, nt, an) => { K.discX(0.656, y, z, r + 0.008, 10, RIM, -1); K.discX(0.654, y, z, r, 10, BLK, -1);
            const at = (t, q, w) => [0.6525, y + Math.sin(t) * q + Math.cos(t) * w, z + Math.cos(t) * q - Math.sin(t) * w];
            for (let i = 0; i < nt; i++) { const t = Math.PI * (1.25 - i * 1.5 / (nt - 1)); bk([at(t, r * 0.7, -0.004), at(t, r * 0.7, 0.004), at(t, r * 0.94, 0.004), at(t, r * 0.94, -0.004)], WH); }
            bk([at(an, -0.012, -0.005), at(an, -0.012, 0.005), at(an, r * 0.85, 0)].map(q => [0.652, q[1], q[2]]), RED); };
          K.rect(0.658, 2.095, -0.38, 0.34, 0.25, AL, { dir: '-x' }); K.rect(0.658, 2.095, 0.46, 0.56, 0.25, AL, { dir: '-x' });
          dial(2.1, -0.38, 0.085, 6, Math.PI * 0.8);
          [0.28, 0.42, 0.56].forEach((z, i) => dial(2.135, z, 0.048, 3, Math.PI * (0.35 + i * 0.3)));
          for (const z of [0.3, 0.38, 0.46, 0.54]) K.box(0.645, 2.0, z, 0.026, 0.035, 0.014, 0, RIM, RIM, true);
          K.cyl([0.656, 2.02, 0.66], [0.63, 2.02, 0.66], 0.022, RED, { n: 6, capA: null });
          // the steering wheel in the driver's hands (a dark rim, three spokes, the hub), its column into the dashboard
          { const C = [0.5, 2.4, 0], ax = [0.728, -0.685], R = 0.19, rr = 0.02, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.013, RIM, { n: 4 });
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.025), 0.05, PL, { n: 8, capB: PL2 });
            K.cyl(at(0, 0, 0.025), at(0, 0, 0.27), 0.03, PL2, { n: 6 }); }
          // the pedals (the brake, the throttle) on their arms from under the dashboard, a foot rest
          for (const [dz, w, h] of [[-0.1, 0.05, 0.1], [0.1, 0.032, 0.14]]) { const y = 1.4;
            bk([[0.63, y, dz - w], [0.63, y, dz + w], [0.67, y + h, dz + w], [0.67, y + h, dz - w]], RIM);
            K.bar([0.66, y + h * 0.7, dz], [0.74, 1.96, dz], 0.011, PL2, { n: 3 }); }
          bk([[0.6, 1.33, -0.36], [0.6, 1.33, -0.24], [0.68, 1.47, -0.24], [0.68, 1.47, -0.36]], AL);
          // the gear lever on its tower by the seat: the gaiter, the lever, a T handle
          K.box(0.26, 1.31, 0.36, 0.16, 0.6, 0.11, 0, PL, PL2, true);
          K.cyl([0.26, 1.91, 0.36], [0.265, 1.98, 0.36], 0.045, BLK, { n: 5, r2: 0.018 });
          K.bar([0.265, 1.96, 0.36], [0.31, 2.3, 0.36], 0.011, RIM, { n: 4 });
          K.bar([0.31, 2.305, 0.31], [0.31, 2.305, 0.41], 0.02, BLK, { n: 4 });
          // the harness: two shoulder straps from the seat's back over the chest, two lap straps, the buckle
          for (const sd of [-1, 1]) {
            K.bar([-0.16, 2.72, sd * 0.1], [0.125, 2.68, sd * 0.1], 0.014, WEB, { n: 3 });
            K.bar([0.125, 2.68, sd * 0.1], [0.135, 2.3, sd * 0.03], 0.014, WEB, { n: 3 });
            K.bar([-0.06, 2.17, sd * 0.27], [0.13, 2.27, sd * 0.03], 0.014, WEB, { n: 3 }); }
          K.discX(0.146, 2.285, 0, 0.035, 6, RIM, 1);
          // the driver's legs (to the pedals)
          for (const sd of [-1, 1]) { K.bar([0.0, 2.2, sd * 0.1], [0.4, 2.19, sd * 0.13], 0.058, SU, { n: 4 }); K.bar([0.4, 2.19, sd * 0.13], [0.63, 1.48, sd * 0.1], 0.048, SU, { n: 4 }); }
          // the extinguisher on the floor left of the seat
          K.cyl([-0.14, 1.4, -0.42], [0.2, 1.4, -0.42], 0.06, RED, { n: 6 }); K.cyl([0.2, 1.4, -0.42], [0.25, 1.4, -0.42], 0.022, BLK, { n: 4 });
        }));
        // the doors' cards (inside each door, going with it): the panel, an insert in the stripe colour, the kick plate, the pull strap, the latch's lever
        for (const sd of [-1, 1]) { const oo = { dir: sd < 0 ? 'z' : '-z', inner: true, host: sd < 0 ? 'doorL' : 'doorR' }, z = sd * 1.085;
          K.rect(0.33, 1.79, z, 1.16, 0.74, [0.2, 0.2, 0.215], oo);
          K.rect(0.33, 1.93, z - sd * 0.002, 0.96, 0.2, S, oo);
          K.rect(0.33, 1.53, z - sd * 0.002, 1.08, 0.18, [0.52, 0.53, 0.56], oo);
          K.rect(0.3, 2.08, z - sd * 0.004, 0.3, 0.03, [0.62, 0.14, 0.1], oo);
          K.rect(0.74, 2.08, z - sd * 0.004, 0.1, 0.035, [0.6, 0.61, 0.64], oo); }
        K.seat(0.0, 2.14, 0, { w: 0.56, l: 0.48, back: 0.8, tilt: 0.16, inner: false, col: SEAT, part: 'body' });
        K.part('body', () => {
          const hx = 0.08, hy = 2.82, HC = [0.95, 0.95, 0.93], V = [0.2, 0.2, 0.21], SU = [0.22, 0.22, 0.24];   // (the helmet, its visor, the suit: off the glass colours)
          const rg = (y, r) => [0, 1, 2, 3, 4, 5].map(i => [hx + r * Math.cos(i * Math.PI / 3), y, r * Math.sin(i * Math.PI / 3)]);
          K.skin([rg(hy - 0.12, 0.1), rg(hy - 0.04, 0.145), rg(hy + 0.05, 0.14), rg(hy + 0.13, 0.075)], (k, e) => k === 1 && (e === 5 || e === 0) ? V : k === 2 && (e === 5 || e === 0 || e === 2 || e === 3) ? S : HC, HC, HC);
          const tr = (y, w, d) => [0, 1, 2, 3, 4, 5].map(i => [hx - 0.07 + d * Math.cos(i * Math.PI / 3), y, w * Math.sin(i * Math.PI / 3) * 1.15]);
          K.skin([tr(2.24, 0.19, 0.11), tr(2.66, 0.23, 0.13)], SU, SU, SU);
          for (const sd of [-1, 1]) K.bar([hx - 0.04, 2.6, sd * 0.24], [0.5, 2.36, sd * 0.2], 0.05, SU, { n: 4 });
        }, { noCrush: true, noDent: true });
        // ---- inside the bonnet (seen once it is off): the blown V8 under the blower (its block and pan, the two banks at 45 degrees: iron,
        //      the heads, the valve covers; the manifold in the valley under the blower's adaptor), its front (the timing cover, the crank's
        //      pulley and the blower's belt up to its pulley, the water pump and the fan on it, the alternator), the distributor at its back
        //      and its leads, the headers' primaries out under the side trays to the pipes through the fenders, the radiator (its tanks, cap,
        //      shroud, both hoses, the overflow tank), the firewall's brake servo, its fluid and the washer's bottles, the fuse box, the
        //      battery on the left tray and the crankcase's breather filter on the right one (the garage's battery and filter in their places).
        //      Cut to the inner block's budget beside the cab's inside and the underside (1390 of 1400, Visoki 1740 of 1750): the leads, the
        //      lower hose, the oil filter, the fuse box, the brake fluid, the earth cable and the fine lines only on Visoki
        { const o = { inner: true, part: 'body' }, oo = (x) => Object.assign(x, o), od = (d) => Object.assign({ dir: d }, o);
          const IRON = [0.24, 0.26, 0.3], RED = [0.62, 0.1, 0.08], ST = [0.4, 0.41, 0.43], RUB = [0.1, 0.1, 0.11], CORE = [0.42, 0.44, 0.47], FIN = [0.12, 0.12, 0.13], TANK = [0.17, 0.17, 0.17],
            PLA = [0.8, 0.82, 0.78], hi = !!K.hi;
          K.box(1.68, 1.32, 0, 0.62, 0.12, 0.3, 0, [0.19, 0.2, 0.23], null, true, o);                        // the oil pan
          K.box(1.67, 1.44, 0, 0.74, 0.27, 0.4, 0, IRON, null, true, o);                                     // the block's crankcase
          const bk = (sd, d, t) => [1.62 + 0.7071 * (d - t), sd * (0.13 + 0.7071 * (d + t))];                // (a bank's section: d up its axis, t across it, outboard: [y, z])
          const br = (sd, x0, x1, d, hw) => { const a = bk(sd, d, -hw), b = bk(sd, d, hw); return [[x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]]]; };
          for (const sd of [-1, 1]) {
            K.skin([br(sd, 1.32, 2.02, 0, 0.12), br(sd, 1.32, 2.02, 0.2, 0.12), br(sd, 1.32, 2.02, 0.31, 0.12)], (k) => k ? ALU : IRON, null, ALU, o);   // the bank and its head
            K.skin([br(sd, 1.35, 1.99, 0.31, 0.095), br(sd, 1.36, 1.98, 0.385, 0.085)], RED, null, RED, o);                                            // its valve cover
            for (let i = 0; i < 4; i++) { const xp = 1.42 + i * 0.17, p = bk(sd, 0.255, 0.12), m = [xp - 0.03, 1.86, sd * 0.78];   // the headers' primaries: from the head's ports under the tray, up to the pipes through the fender
              const e = [1.36 + i * 0.15, 2.12, sd * 1.06];
              if (hi) { K.bar([xp, p[0], p[1]], m, 0.046, CH, oo({ n: 3 })); K.bar(m, e, 0.046, CH, oo({ n: 3 }));
                K.bar([xp, 1.965, sd * 0.33], [xp, 1.9, sd * 0.4], 0.009, RUB, oo({ n: 3 })); }                                    // (the plug's lead over the cover)
              else K.bar([xp, p[0], p[1]], e, 0.046, CH, oo({ n: 3 })); }                                                           // (Normalni: one straight run, out past the tray's edge)
            K.box(1.6, 1.94, sd * 0.61, 0.62, 0.04, 0.26, 0, ST, null, true, o);                             // the tray over the primaries (a heat shield: the battery's and the filter's seats; its top at 1.98: the garage's filters stand on it)
            K.rect(2.11, 1.965, sd * 0.094, 0.04, 0.81, RUB, od(sd < 0 ? '-z' : 'z'));                        // the blower's belt: up from the crank's pulley to the blower's
            if (hi) { K.bar([1.345, 2.0, 0], [1.36, 1.965, sd * 0.33], 0.012, RUB, oo({ n: 3 }));             // (the leads: from the distributor's cap, along the cover's edge; the manifold's ribs)
              K.bar([1.36, 1.965, sd * 0.33], [1.95, 1.965, sd * 0.33], 0.012, RUB, oo({ n: 3 }));
              for (const x of [1.47, 1.61, 1.75, 1.89]) K.rect(x, 2.0, sd * 0.2605, 0.012, 0.13, FIN, od(sd < 0 ? '-z' : 'z')); }
          }
          { const mp = [[1.8, -0.14], [1.8, 0.14], [1.92, 0.26], [2.08, 0.26], [2.08, -0.26], [1.92, -0.26]], mr = (x) => mp.map(q => [x, q[0], q[1]]);   // the manifold in the valley, up to the blower's adaptor
            K.skin([mr(1.39), mr(2.0)], ALU, ALU, ALU, o); }
          K.box(2.05, 1.47, 0, 0.02, 0.36, 0.34, 0, ALU, null, true, o);                                      // the timing cover
          K.tubeX(2.06, 2.13, 1.56, 0, 0.085, 6, FIN, ST, o);                                                // the crank's pulley
          K.cyl([2.06, 1.76, 0], [2.238, 1.76, 0], 0.055, ALU, oo({ n: 4, r2: 0.03, capA: null }));           // the water pump and its nose, the fan on it in the radiator's shroud
          K.rect(2.24, 1.76, 0, 0.44, 0.07, ALU, od('-x')); K.rect(2.24, 1.76, 0, 0.07, 0.44, ALU, od('-x'));
          K.bar([2.2, 1.76, 0], [2.32, 1.76, 0], 0.25, FIN, oo({ n: 6 }));
          K.cyl([2.03, 1.8, 0.36], [2.13, 1.8, 0.36], 0.06, ALU, oo({ n: 4, capA: null }));                   // the alternator
          K.cyl([1.345, 1.71, 0], [1.345, 2.04, 0], 0.04, FIN, oo({ n: 4, capA: null, capB: [0.5, 0.12, 0.1] }));   // the distributor
          if (hi) K.cyl([1.9, 1.5, -0.2], [1.9, 1.5, -0.32], 0.045, [0.2, 0.3, 0.55], oo({ n: 4, capA: null }));   // (the oil filter)
          // the radiator: its core and fins, the top tank and its cap, the hoses (the upper from the thermostat's housing, the lower to the block's front), the overflow tank
          K.box(2.36, 1.42, 0, 0.08, 0.62, 1.4, 0, CORE, null, false, o);
          for (const y of hi ? [1.5, 1.58, 1.66, 1.74, 1.82, 1.9, 1.98] : [1.62, 1.86]) K.rect(2.3195, y, 0, 1.32, 0.02, FIN, od('-x'));
          K.box(2.36, 2.04, 0, 0.1, 0.05, 1.3, 0, TANK, null, true, o);
          K.cyl([2.36, 2.09, 0.3], [2.36, 2.115, 0.3], 0.03, ALU, oo({ n: 4, capA: null }));
          { const pr = hi ? [0, 1, 2, 3, 4, 5].map(i => [0.027 * Math.cos(i * Math.PI / 3), 0.027 * Math.sin(i * Math.PI / 3)]) : [[-0.024, -0.024], [0.024, -0.024], [0.024, 0.024], [-0.024, 0.024]];
            const up = [[2.0, 2.0, 0.12], [2.16, 2.05, 0.3], [2.33, 2.065, 0.42]], lo = [[2.32, 1.5, 0.4], [2.18, 1.5, 0.34], [2.04, 1.56, 0.17]];
            K.sweep(pr, up, RUB, o); if (hi) K.sweep(pr.filter((q, i) => i !== 1 && i !== 4), lo, RUB, o); }   // (the lower one, under the fan: Visoki)
          K.box(2.2, 1.64, 0.84, 0.16, 0.2, 0.18, 0, PLA, [0.3, 0.55, 0.3], true, o);
          if (hi) K.bar([2.2, 1.84, 0.8], [2.36, 2.1, 0.33], 0.01, RUB, oo({ n: 3 }));
          // the firewall: the brake servo, its master cylinder and fluid; the washer's bottle; the fuse box
          K.cyl([0.96, 1.95, -0.5], [1.08, 1.95, -0.5], 0.11, FIN, oo({ n: 6, capA: null }));
          K.cyl([1.08, 1.95, -0.5], [1.22, 1.95, -0.5], 0.03, ALU, oo({ n: 4, capA: null }));
          K.box(1.04, 1.82, -0.86, 0.16, 0.2, 0.16, 0, PLA, [0.15, 0.3, 0.6], true, o);
          if (hi) { K.box(1.15, 1.98, -0.5, 0.1, 0.06, 0.07, 0, PLA, [0.75, 0.6, 0.15], true, o); K.box(1.03, 1.9, 0.72, 0.14, 0.09, 0.24, 0, FIN, [0.2, 0.2, 0.22], true, o); }
          // the battery on the left tray and its cables (to the firewall's junction, to the tray: the earth); the breather's filter on the right one, its hose to the cover
          K.deli('akumulator', () => K.box(1.6, 1.98, -0.62, 0.2, 0.16, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.bar([1.56, 2.04, -0.65], [0.96, 2.0, -0.7], 0.012, [0.55, 0.08, 0.07], oo({ n: 3 }));           // (into its end faces, low: every battery of the garage's is over them)
          if (hi) K.bar([1.64, 2.04, -0.65], [1.84, 1.98, -0.65], 0.012, RUB, oo({ n: 3 }));
          K.deli('filter_zraka', () => { K.cyl([1.5, 1.98, 0.62], [1.5, 2.08, 0.62], 0.07, RUB, oo({ n: 6, capA: null, capB: ST }));
            if (hi) { K.bar([1.5, 2.03, 0.56], [1.5, 2.015, 0.455], 0.014, RUB, oo({ n: 3 })); K.bar([1.5, 2.015, 0.455], [1.5, 1.89, 0.4], 0.014, RUB, oo({ n: 3 })); }
            else K.bar([1.5, 2.03, 0.56], [1.5, 1.89, 0.4], 0.014, RUB, oo({ n: 3 })); });
          if (hi) {   // (the alternator's belt; the fuel line and the throttle's cable from the firewall to the manifold's back; the loom along the firewall)
            for (const y of [0.05, -0.05]) K.bar([2.072, 1.56 + y * 1.6, 0.04], [2.072, 1.8 + y, 0.36], 0.008, RUB, oo({ n: 3 }));
            K.bar([0.96, 1.86, -0.12], [1.39, 1.98, -0.12], 0.012, ST, oo({ n: 3 })); K.bar([0.96, 2.05, -0.2], [1.47, 2.14, -0.1], 0.006, FIN, oo({ n: 3 }));
            K.bar([0.97, 2.08, -0.8], [0.97, 2.08, 0.1], 0.014, RUB, oo({ n: 3 })); }
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }   // (the garage's other hidden parts: mounts; none stock)
      },
    },
  });
})();
