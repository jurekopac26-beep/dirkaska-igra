/* Vehicle 'predsednik' — PREDSEDNIK: a stretch state limousine. Signature features: 1) a very long three-box body with six side windows,
   2) small flags on the front wings, 3) chrome grille, bumpers and window frames, 4) four doors and a long boot, 5) whitewall tyres. L
   6.20 W 1.95 H 1.45, wheelbase 4.40, overhangs F 0.85 R 0.95 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of each side's pair of round lamps (u out from the car's middle, v up; metres round z 0.67,
  // y 0.665): every option takes this outline, a stadium round both (a flat lens: a domed one costs more than the phone's room)
  const PAIR = [-90, -45, 0, 45, 90].map(a => [0.095 + 0.084 * Math.cos(a * Math.PI / 180), 0.084 * Math.sin(a * Math.PI / 180)])
    .concat([90, 135, 180, 225, 270].map(a => [-0.095 + 0.084 * Math.cos(a * Math.PI / 180), 0.084 * Math.sin(a * Math.PI / 180)]));
  VEHICLE_DEFS.push({
    id: 'predsednik', name: 'PREDSEDNIK', cat: 'posebni', ord: 2, drive: 'FR',
    desc: 'Raztegnjena limuzina z zastavicama na blatnikih in obilo kroma.',
    phys: { mass: 2900, a: 2.25, b: 2.15, kI: 1.65, kw: 300, redline: 5800, idle: 650, gears: [2.9, 1.8, 1.3, 1, 0.8], final: 5.37, rw: 0.36, cDrag: 0.45, len: 6.2, wid: 1.95, steerMax: 0.58,
      tracK: 0.7, brakeK: 0.75, spinK: 0.3, sway: 1.4, dmgK: 0.85 },
    arc: { amax: 1.5, kv: 1.8, rmin: 7.5 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.06, pwr: 0.05, out: 1.25, turn: 0.75, w: 0.92, tv: 1.18 },   // (the FR layer: lift-off and power rotation; its own liftP, pwr, out, turn, w, tv)
    stats: { power: 7, grip: 3, weight: 1, drift: 9 },
    price: 40000, pk: 'open', field: ['predsednik'], fieldN: 9, fill: ['blisk', 'hrosc', 'kolibri'],   // (a bigger race: 9 of its own through the field, the rest these three, its pace together)
    snd: { kind: 'v8', hz: 0.7, loud: 0.8 },
    expect: { t100: [4.95, 5.81], vmax: [167, 177], latG: [1.91, 2.01], d100: [29.3, 32.3] },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', flagL: 'left flag', flagR: 'right flag', headL: 'left head lamps', headR: 'right head lamps',
      tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wipers' },
    parts: { set: 'car', ht: 1.45, y0: 0.2,
      // (the pieces fly off from where the look has the parts: the long bonnet and boot lid, the mirrors at the A-pillars' feet, the rear
      // doors' and the flags' ranges)
      over: {
        doorL: { lx: 0.22 },
        doorR: { lx: 0.22 },
        hood: { lx: 0.8, y: 0.93 },
        trunk: { lx: -0.87, y: 0.95 },
        mirrorL: { lx: 0.355, lz: -0.975, y: 0.99 },
        mirrorR: { lx: 0.355, lz: 0.975, y: 0.99 },
      },
      extra: {
        door2L: { z: 2, th: 0.72, m: 9, r: 0.6, h: 0.08, lx: -0.36, lz: -1, y: 0.9 },
        door2R: { z: 3, th: 0.72, m: 9, r: 0.6, h: 0.08, lx: -0.36, lz: 1, y: 0.9 },
        flagL: { z: 0, th: 0.4, m: 1, r: 0.3, h: 0.05, lx: 0.87, lz: -0.88, y: 1.16 },
        flagR: { z: 0, th: 0.4, m: 1, r: 0.3, h: 0.05, lx: 0.87, lz: 0.88, y: 1.16 },
        // (as KOLIBRI's: each side's pair of round head lamps a part of its own, each tail lamp with its chrome surround and rib, the rear
        // plate, the wipers; a hit on a lamp's corner knocks it out)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.04, lx: 0.983, lz: -0.687, y: 0.665 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.04, lx: 0.983, lz: 0.687, y: 0.665 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.22, h: 0.05, lx: -0.987, lz: -0.672, y: 0.71 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.22, h: 0.05, lx: -0.987, lz: 0.672, y: 0.71 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.985, lz: 0, y: 0.58 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.387, lz: -0.051, y: 1.055 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's rear edge, in the lid (it opens and goes with it:
    // none stock); the head lamps in the place of each side's pair (every option in their outline, PAIR), in the lamps'
    // parts; the rims
    mounts: {
      krilo: { x: -2.83, w: 0.85, part: 'trunk' },
      zarometi: { x: 3.044, y0: 0.665, lean: 0, zc: 0.67, yc: 0.665, s: 0.55, hosts: ['headL', 'headR'], shape: PAIR, bulge: 0, ringW: 0.006 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit's lips under the chrome bars' feet, its skirts between the arches; the long
      // bonnet from the cowl to its front edge; the grille in the egg-crate's place between the lamp pairs; the indicators where the
      // stock ones are on the bar (their side markers on the wings: the repeaters), the rear ones on the rear bar, the mirrors' fronts;
      // the extra lamps on the bar's face outboard of the indicators, in front of the grille on a bar standing on the bumper's top, a
      // light bar on the bumper's top under the grille, the roof bar on the roof's front, the pod on the bumper's top over the nose
      aero: { xf: 3.114, xr: -3.113, w: 0.85, yf: 0.32, yr: 0.32, sill: [-1.7, 1.8], ws: 0.975, ys: 0.22, exh: [-0.52, 0.032] },
      hauba: { x0: 1.27, x1: 2.84, w: 0.75, rel: true, bulge: 1.2 },
      maska: { x: 3.044, y0: 0.665, lean: 0, yc: 0.665, w: 0.84, h: 0.25, comb: 1.4 },
      zmigavci: { front: { x: 3.11, y: 0.43, z: 0.56, w: 0.14, h: 0.04, part: 'bumperF' }, side: { x: 2.895, y: 0.68, z: 0.958, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -3.12, y: 0.43, z: 0.56, part: 'bumperR' }, mirror: { x: 1.1355, y: 0.985, z: 0.985, w: 0.05, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [3.095, 0.455, 0.72], nose: [3.047, 0.665], intake: [3.098, 0.52, 1.1, 0.05], roof: [0.7, 0.5], pod: [3.05, 0.5, 0.82, 0.62], foot: 0.495, feet: 0.5, part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps' room where the chrome surrounds are, the band over the chrome bar between them; the twin
      // pipes' tips (the silencer up under the boot's floor, a hanger to it); the boot lid between the vinyl's feet and the tail; the tow
      // points on the bars' faces, low enough for the arrows over them (the front one between the plate and an overrider, none behind
      // rally lamps); the flaps behind the wheels, the guards on the doors' sills (inside the aero kit's skirts)
      zadnje_luci: { x: -3.03, zc: 0.655, yc: 0.71, w: 0.14, h: 0.3, s: 1.2, shape: [[-0.215, -0.08], [0.215, -0.08], [0.215, 0.08], [-0.215, 0.08]], hosts: ['tailL', 'tailR'],
        bar: { x: -3.051, y: 0.71, w: 0.44, h: 0.04, part: 'body' } },
      auspuh: { x: -3.1, y: 0.26, z: 0.52, r: 0.032, len: 0.3, part: 'body', drum: 0.275, pipe: 0.28, hang: 0.34 },
      prtljaznik: { x: [-2.97, -2.16], w: 0.78, part: 'trunk' },
      vlecne_kljuke: { f: [3.104, 0.415, 0.27], r: [-3.116, 0.415, 0.2], behindLamps: true },
      lovilci_blata: { x: [1.8, -2.6], z: [0.72, 0.95], y: [0.33, 0.09], sill: [-1.6, 1.2, 0.23, 0.955], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },
      // (js/deli/streha.js) the sunroofs on the long flat roof (over the chauffeur, over the rear bench; none past the vinyl's rear
      // edge), the scoop's mouth at its front; the aerials: the rod on the vinyl's edge over the rear door, the fin on the roof's rear,
      // the stub behind a roof bar, the whip mid-roof; the louvres over the rear glass between the vinyl's chrome edges
      streha: { x0: -1.75, x1: 0.8, xf: 0.76, xr: -1.38, back: -1.75 },
      stresna_zajemalka: { x: 0.75, z: 0, back: -1.75 },
      antena: { x: -1.6, z: 0.7, fin: [-1.7, 0], front: [0.55, 0.55], whip: -0.6, part: 'body' },
      zaluzije: { x0: -2.14, y0: 1.046, x1: -1.8, y1: 1.425, w: 0.48, part: 'body' },
      // (js/deli/bok.js) the stock mirrors at the A-pillars' feet, the front doors inside their shut lines (the glass from the B-pillar's
      // chrome to the A-pillar's, its rubbing strip on the chrome line; the rear doors keep theirs). No brakes (zavore) nor nuts (matice):
      // the stock wheels are full chrome hubcaps, a cone over the whole face (render.js 'retro'), that hide them
      ogledala: { x: 1.1, y: 1.0, z: 0.975, w: 0.07, h: 0.075, d: 0.09, z0: 0.88 },
      vrata: { x: [0.194, 1.226], y: [0.3, 0.928], handle: [0.33, 0.83, 0.979, 0.17, 0.035], win: [[0.2, 0.05], [1.236, 0.05], [1.236, 0.145], [0.8, 0.9], [0.8, 0.945], [0.2, 0.945]], rub: 0.611, crease: [0.48, 0.76], netIn: 0.003 },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet, the roof and the boot lid (not over the glass), the side ones
      // over the chrome line (dy); the decals on the front doors, the wings ahead of them and the rear doors, on the bonnet and the
      // roof; the sun strip on the windscreen's top; the fuel cap on the right rear wing; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.3, 0.5], x: [[1.27, 3.03], [-1.77, 0.79], [-3.04, -2.16]], dy: 0.08 },
      nalepke: { side: [[0.25, 1.15], [1.3, 1.78], [-1.5, -0.6]], y: [0.64, 0.9], hood: { x: [2.0, 2.75], z: [0.4, 0.72] }, roof: { x: [-1.6, 0.7] } },
      soncni_pas: { x: [0.81, 0.92], lift: 0.004 }, zamasek: { x: -2.35, y: 0.8, z: 0.97, r: 0.04 },
      celjusti: { r: [0.09, 0.16], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) the V8's bay (no floor): the filter on its shelf on the block's left (its duct to the
      // left bank), the battery against the firewall, the turbo against the block's front (its pipe back to the lug on the left head),
      // the control box on the valley behind the intake; the struts up to the wheel wells' liners, the bars over the floor
      filter_zraka: { x: 1.9, y: 0.45, z: -0.45 }, akumulator: { x: 1.252, y: 0.3, z: -0.55, back: true }, turbo: { x: 2.61, y: 0.45, z: -0.2 }, cip: { x: 1.8, y: 0.71, z: 0 },
      vzmeti: { in: 0.15, top: 0.785 }, amortizerji: { in: 0.15, top: 0.76 }, stabilizatorji: { in: 0.15, floor: [0.28, 0.27] }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, the three boxes (the long bonnet, the cabin under a long flat roof,
    // the long boot); a six-light glasshouse (the front door's window, the fixed one in the stretch between the doors, the rear door's),
    // each window framed in chrome, black pillars between them; a formal roof: black vinyl (landau) over the rear compartment, broad
    // C-pillars, a small rear window, the start number on it (what the chase camera, high behind the car, sees of it). The regions: the
    // standard ones, the rear doors (door2L / door2R) between the stretch and the quarters (the stretch stays with the body). Chrome swept
    // bumpers with overriders, an egg-crate grille between four round lamps, the flags on the front wings (flagL / flagR), white walls
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the dials' rims and scales, the horn ring, the radio's keys, the doors' handles; the wishbones and the trailing arms underneath; the engine's front drive and the bay's smaller pieces)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (its two compartments, the engine bay and the underside share the inner block: over a big car's 1200; drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 6.2, wid: 1.95, roofY: 1.44,
        //       x      w      yb    ybelt  wt    yt     cr     kind  tuck
        secs: [[-3.05, 0.9, 0.34, 0.84, 0.86, 0.915, 0.01, 'b', 0.08],     // the tail's face (the lamps' panel over the bumper)
          [-2.98, 0.95, 0.3, 0.88, 0.91, 0.955, 0.015, 'b', 0.1],          // the boot's rear edge
          [-2.15, 0.975, 0.24, 0.92, 0.92, 0.985, 0.05, 'gr', 0.12],       // the boot lid's front edge: the rear glass's foot (its crown near
          //                                                                   the roof's: the glass hardly twisted, the vinyl over it lies flat)
          [-1.7863, 0.975, 0.22, 0.95, 0.82, 1.38, 0.06, 'r', 0.12],       // the roof's rear edge (this and the glass's foot on the rear
          //                                                                   arch's own cuts, -2.15 + 0.42 cos(k 30 deg): no sliver segments)
          [0.8, 0.975, 0.22, 0.95, 0.82, 1.38, 0.06, 'gf', 0.12],          // the windscreen's top
          [1.24, 0.975, 0.23, 0.93, 0.92, 0.985, 0.025, 'b', 0.12],        // its foot, the cowl
          [2.85, 0.965, 0.27, 0.88, 0.91, 0.935, 0.02, 'b', 0.12],         // the bonnet's front edge
          [3.0, 0.94, 0.3, 0.85, 0.88, 0.9, 0.012, 'b', 0.1],
          [3.04, 0.9, 0.32, 0.82, 0.86, 0.87, 0.005, 'b', 0.08]],          // the nose's face (the grille, the lamps)
        eye: { x: 0.4, y: 1.2, style: 'closed' },
        decalX: -1.18, decalY: 1.44, decalRz: 0, decalS: 0.85,                     // (the start number on the landau roof, over the rear seat)
        door: [1.24, 0.18], bumpY: [0.5, 0.5], bumpF: 0.04, bumpR: 0.07, engine: [2.12, 0.84] },        // (the bumper regions' ends on the sections at 3.0 and -2.98)
      wheels: { style: 'retro', w: 0.235, gap: 0.06, rim: [0.34, 0.35, 0.38], cap: [0.86, 0.87, 0.9] },   // (a dark ring between the chrome cap and the white wall)
      // the standard regions; the rear doors (side and window) before the quarters, the quarters from the tail's bumper to the rear doors and
      // only up to the belt (the C-pillar over them stays with the roof; the boot's shoulders go with its lid)
      regions: (std) => std.flatMap(r => /^quarter/.test(r.part) ? [{ part: 'door2' + r.part.slice(-1), x: [-1.55, -0.55], bands: ['side', 'window'], y: [0.3, 1.42], side: r.part.slice(-1) },
        Object.assign({}, r, { x: [r.x[0], -1.55], bands: ['tuck', 'side'] })] : [r]),
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, CH = K.chrome, G = K.GLASS, DK = [0.07, 0.07, 0.075], SILL = K.shade(P, 0.6);
        const WH = [0.93, 0.93, 0.9], RED = [0.82, 0.1, 0.1], AMB = K.rgb(0xff9a1e), TAN = [0.56, 0.42, 0.29], WOOD = [0.33, 0.19, 0.1], VIN = [0.1, 0.095, 0.09];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;   // (the rear arch's front end, the front arch's rear end)
        // ---- the shell: the paint; the windscreen, the side windows (the front door's up to the A-pillar), the rear glass; dark sills; the
        //      landau roof (black padded vinyl) over the rear compartment and the C-pillars ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return at.arch ? B : SILL;
          if (kind === 'gf') return e >= 2 && e <= 6 ? G : P;
          if (kind === 'r') return e === 2 || e === 6 ? (at.x > -1.55 ? G : VIN) : e >= 3 && e <= 5 && at.x < -0.55 ? VIN : P;   // (the C-pillar behind the rear door; the vinyl from the rear door on)
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : e === 2 || e === 6 ? VIN : P;   // (the rear glass, narrowed below; the C-pillar's foot)
          return P;
        });
        const D2 = L.decal;
        // the window frames (chrome): along the belt, under the roof's edge, up the A-pillar, round the pillars between the windows (black)
        // (every decal's edge 1 mm off the sections: an edge on a section would leave a zero-area piece in the next segment)
        D2.band([[-1.549, 0], [1.239, 0], [1.239, 0.05], [-1.549, 0.05]], CH, null, 0.006);
        D2.band([[-1.549, 0.95], [0.799, 0.95], [0.799, 1], [-1.549, 1]], CH, null, 0.006);
        D2.band([[0.801, 0.9], [0.801, 1], [1.239, 1], [1.239, 0.15]], CH, null, 0.006);
        for (const [x0, x1] of [[0.05, 0.179], [-0.549, -0.42]]) D2.band([[x0, 0.05], [x1, 0.05], [x1, 0.95], [x0, 0.95]], B, null, 0.008);
        for (const x0 of [0.181, 0.032, -0.42, -0.569, -1.549]) D2.band([[x0, 0.05], [x0 + 0.018, 0.05], [x0 + 0.018, 0.95], [x0, 0.95]], CH, null, 0.006);
        // the rear window narrowed by the vinyl (a formal roof: the broad C-pillars run onto the boot); a chrome bar at the vinyl's front edge
        for (const [z0, z1] of [[-0.82, -0.312], [-0.312, 0.312], [0.312, 0.82]]) D2.top([[-0.566, z0], [-0.551, z0], [-0.551, z1], [-0.566, z1]], CH, 0.006);
        D2.band([[-1.575, 0.3], [-1.725, 0.4], [-1.725, 0.45], [-1.575, 0.35]], CH, null, 0.01);   // (a landau bar on each C-pillar)
        for (const sd of [-1, 1]) { D2.top([[-2.149, sd * 0.6], [-1.787, sd * 0.5], [-1.787, sd * 0.82], [-2.149, sd * 0.92]], VIN, 0.008);
          D2.top([[-2.149, sd * 0.585], [-1.787, sd * 0.485], [-1.787, sd * 0.5], [-2.149, sd * 0.6]], CH, 0.008); }   // (its chrome edges)
        // the doors' shut lines, the chrome sills between the arches, a chrome line along the flanks, the side marker lamps
        for (const x of [1.226, 0.182, -0.548, -1.548]) D2.side([[x, 0.3], [x + 0.012, 0.3], [x + 0.012, 0.97], [x, 0.97]], DK, null, 0.004);
        D2.side([[XA + 0.04, 0.345], [XB - 0.04, 0.345], [XB - 0.04, 0.41], [XA + 0.04, 0.41]], CH, null, 0.006);
        D2.side([[-2.99, 0.6], [3.0, 0.6], [3.0, 0.622], [-2.99, 0.622]], CH, null, 0.006);
        // (the amber ones on the front wings and the bar's indicators: the garage's in their place, K.deli, mounts.zmigavci; zm flags the bar's)
        const zm = K.deli('zmigavci', () => D2.side([[2.84, 0.66], [2.95, 0.66], [2.95, 0.7], [2.84, 0.7]], AMB, null, 0.006));
        D2.side([[-2.95, 0.68], [-2.84, 0.68], [-2.84, 0.72], [-2.95, 0.72]], RED, null, 0.006);
        // the door handles (chrome; the front doors' in the garage's door skins: K.deli, mounts.vrata, vr flags the right one)
        let vr = 0;
        for (const sd of [-1, 1]) { const f = sd < 0 ? '-z' : 'z', s = sd < 0 ? 'L' : 'R', fh = () => K.rect(0.33, 0.83, sd * 0.979, 0.17, 0.035, CH, { dir: f, host: 'door' + s });
          if (sd < 0) vr = K.deli('vrata', fh); else if (!vr) fh();
          K.rect(-1.42, 0.83, sd * 0.979, 0.17, 0.035, CH, { dir: f, host: 'door2' + s }); }
        // the mirrors (small, chrome; the garage's in their place: mounts.ogledala), the wipers on the windscreen's foot
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.1, 1.0, sd * 0.975, { col: CH, arm: CH, w: 0.07, h: 0.075, d: 0.09 }); });
        for (const z of [-0.4, 0.3]) K.bar([1.21, 1.045, z - 0.28], [1.19, 1.065, z + 0.28], 0.009, B, { n: 3, part: 'wiperFront' });
        // ---- the nose: a dark band across the face, the egg-crate grille (chrome) in it between four round lamps; a chrome lip over it ----
        K.rect(3.043, 0.665, 0, 1.74, 0.21, DK);
        K.deli('maska', () => {   // (the garage's grille in the egg-crate's place: mounts.maska)
          K.grille(3.047, 0.665, 0, 0.84, 0.25, { col: [0.03, 0.03, 0.035], slats: 4, slatCol: CH, slatH: 0.016, frame: CH, frameH: 0.026 });
          for (let i = -3; i <= 3; i++) K.rect(3.052, 0.665, i * 0.105, 0.014, 0.22, CH);
          for (const sd of [-1, 1]) K.rect(3.051, 0.665, sd * 0.425, 0.022, 0.27, CH); });
        // (each side's pair of lamps a part of its own: headL, headR; the garage's in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) for (const z of [0.575, 0.765]) K.headLamp(3.047, 0.665, sd * z, 0.07, { n: 8, host: sd < 0 ? 'headL' : 'headR' }); });
        K.rect(3.043, 0.81, 0, 1.72, 0.022, CH, { part: 'body' });
        // ---- the bumpers: chrome bars swept round the corners, the overriders, the indicators, the plates (blank) ----
        const prof = [[0.035, -0.078], [-0.022, -0.08], [-0.038, 0], [-0.022, 0.08], [0.035, 0.078]];   // (u in: toward the car; a ridge along its front)
        const bar = (sx, half) => { const p = half.map(([x, z]) => [sx * x, 0.415, -z]).concat(half.slice().reverse().map(([x, z]) => [sx * x, 0.415, z])); return sx > 0 ? p : p.reverse(); };
        K.part('bumperF', () => {
          K.sweep(prof, bar(1, [[2.87, 0.972], [2.985, 0.94], [3.06, 0.89], [3.075, 0.45]]), CH, { capA: CH, capB: CH });
          for (const sd of [-1, 1]) { K.box(3.1, 0.3, sd * 0.36, 0.07, 0.27, 0.075, 0, CH, null, true); if (!zm) K.rect(3.11, 0.43, sd * 0.56, 0.14, 0.04, AMB); }
          K.rect(3.114, 0.415, 0, 0.44, 0.1, WH);
        });
        K.part('bumperR', () => {
          K.sweep(prof, bar(-1, [[2.88, 0.972], [2.995, 0.94], [3.07, 0.89], [3.085, 0.45]]), CH, { capA: CH, capB: CH });
          for (const sd of [-1, 1]) K.box(-3.11, 0.3, sd * 0.36, 0.07, 0.27, 0.075, 0, CH, null, true);
        });
        // ---- the tail: the lamps in chrome surrounds, a chrome bar between them, the plate, the boot lid's lip; the twin exhausts ----
        // (the garage's lamps and pipes in their place: K.deli, mounts.zadnje_luci, auspuh; zl, au flag the right side's)
        let zl = 0, au = 0;
        for (const sd of [-1, 1]) { const h = { host: sd < 0 ? 'tailL' : 'tailR' };   // (each lamp with its surround and rib a part of its own)
          const lamp = () => { K.rect(-3.051, 0.71, sd * 0.655, 0.43, 0.16, CH, { dir: '-x', host: h.host }); K.tailLamp(-3.053, 0.71, sd * 0.655, 0.38, 0.11, h);
            K.rect(-3.082, 0.71, sd * 0.655, 0.018, 0.11, CH, { dir: '-x', host: h.host }); };   // (a chrome rib across the lamp)
          const pipe = () => { K.exhaust(-3.1, 0.26, sd * 0.52, 0.032, 0.3, { n: 6, part: 'body' });
            K.bar([-2.81, 0.26, sd * 0.52], [-2.55, 0.31, sd * 0.495], 0.034, CH, { n: 6, part: 'body' }); };   // (on up through the boot's floor)
          if (sd < 0) zl = K.deli('zadnje_luci', lamp); else if (!zl) lamp();
          if (sd < 0) au = K.deli('auspuh', pipe); else if (!au) pipe(); }
        K.rect(-3.051, 0.71, 0, 0.84, 0.04, CH, { dir: '-x' });
        K.face([[-3.052, 0.525, -0.25], [-3.052, 0.525, 0.25], [-3.056, 0.635, 0.25], [-3.056, 0.635, -0.25]], WH, { host: 'plate' });   // (the plate a part of its own: its top 4 mm further back, the piece on the road has a volume)
        K.rect(-3.051, 0.83, 0, 1.6, 0.02, CH, { dir: '-x', part: 'body' });
        // ---- the flags on the front wings: a chrome staff on its foot, the flag (the stripe's colour, a red band, a gold canton at the top
        //      by the staff: a state ensign of its own) flying back, both faces ----
        const GOLD = K.rgb(0xf2c21a);
        for (const sd of [-1, 1]) K.part(sd < 0 ? 'flagL' : 'flagR', () => {
          // (rippling: its three panels turned 30 degrees each way, so it shows from behind (the chase camera) as well as from the side)
          const z = sd * 0.86, x = 2.74, y0 = 0.94, xs = [x - 0.008, x - 0.11, x - 0.215, x - 0.31], zs = [0, 0.06 * sd, 0, 0.055 * sd], ys = [[1.13, 1.365], [1.122, 1.357], [1.114, 1.349], [1.106, 1.341]];
          K.cyl([x, y0 - 0.01, z], [x, y0 + 0.03, z], 0.022, CH, { n: 5, capA: null });
          K.cyl([x, y0, z], [x, 1.37, z], 0.008, CH, { n: 4, capA: null, capB: null });
          K.cyl([x, 1.37, z], [x, 1.39, z], 0.014, CH, { n: 4, capA: null });
          for (let i = 0; i < 3; i++) for (let b = 0; b < 3; b++) {
            const at = (j, t) => ys[j][0] + (ys[j][1] - ys[j][0]) * (b + t) / 3;
            const q = [[xs[i], at(i, 0), z + zs[i]], [xs[i + 1], at(i + 1, 0), z + zs[i + 1]], [xs[i + 1], at(i + 1, 1), z + zs[i + 1]], [xs[i], at(i, 1), z + zs[i]]];
            const fc = i === 0 && b === 2 ? GOLD : b === 1 ? RED : S;   // (b 0 the bottom band, 2 the top; i 0 the panel at the staff)
            K.face(q, fc); K.face(q.slice().reverse(), fc);
          }
        }, { noCrush: true, noDent: true, hinge: [[2.7, 0.94, sd * 0.86], [2.78, 0.94, sd * 0.86]] });   // (loose: the staff leans out on its foot)
        K.hinge('hood', [1.26, 0.99, -0.8], [1.26, 0.99, 0.8]);
        K.part('hood', () => K.deli('hauba', () => {}));   // (the garage's bonnet: mounts.hauba; none stock)
        K.part('trunk', () => { K.deli('krilo', () => {}); K.deli('prtljaznik', () => {}); });   // (the garage's wing on the boot lid's rear edge and its lid: mounts.krilo, prtljaznik; none stock)
        K.hinge('trunk', [-2.16, 0.99, -0.8], [-2.16, 0.99, 0.8]);
        // (none stock: the garage's roof parts, aerials and louvres; the kit, rally lamps, tow points, mud flaps; the looks: mounts)
        K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena', 'zaluzije']) K.deli(id, () => {}); });
        for (const id of ['aero', 'relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});
        // ---- inside (seen once a part is off): the chauffeur's compartment (a grey leather bench with its pleats and arm rest, the padded
        //      dashboard with a wood face: three dials under a brow, the radio, the heater's panel, the ash tray, the glovebox; the thin
        //      ivory wheel, the gear lever on the column, three pedals: an automatic's); the wood partition (its clock, a cabinet), the
        //      jump seats facing back, the rear bench (tan leather, pleated, an arm rest); carpets, the doors' and the sides' cards; the
        //      spare and a case in the boot. Visoki (K.hi): the dials' chrome rims and scales, the tell-tales, the radio's keys, the
        //      wheel's horn ring, the clock's hands, the doors' feet and handles.
        //      Nothing higher than the two benches' backs and no interior mirror: the roof's room to cave in stays (crash.test.mjs) ----
        const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 4 }, IN, x), BK = [-1, 0, 0], BLK = [0.04, 0.04, 0.045];
        const DASH = [0.14, 0.12, 0.11], DASH2 = [0.21, 0.18, 0.16], WOOD2 = [0.46, 0.28, 0.14], LEA = [0.3, 0.29, 0.28], LEA2 = [0.2, 0.19, 0.185], TAN2 = [0.42, 0.3, 0.19];
        const CARP = [0.15, 0.14, 0.14], RUG2 = [0.24, 0.05, 0.06], IVO = [0.84, 0.8, 0.69];
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (a face seen from the side `out` points to)
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // (a side's card: leaning out with the body's side, 0.85 at the floor to 0.917 at its top, 0.9: under the old benches' tops, so the roof field stays as it was; lift: towards the middle)
        const card = (sd, o) => (xa, xb, ya, yb, col, lift) => { const z = (y) => sd * (0.85 + (y - 0.34) * 0.12 - (lift || 0));
          face([[xa, ya, z(ya)], [xb, ya, z(ya)], [xb, yb, z(yb)], [xa, yb, z(yb)]], col, [0, 0, -sd], o); };
        // (a bench's pleats: dark seams along its cushion and up its back; x, y, l, back, tilt as K.seat's)
        const pleats = (x, y, l, back, tilt, zs, col) => { const up = [-Math.sin(tilt), Math.cos(tilt)], bx = x - l / 2 + 0.05 + up[1] * 0.052, by = y - 0.02 - up[0] * 0.052;
          for (const z of zs) { K.rect(x + 0.02, y + 0.002, z, l - 0.1, 0.008, col, Object.assign({ dir: 'y' }, IN));
            face([0.14, 0.95].flatMap((t, i) => (i ? [0.004, -0.004] : [-0.004, 0.004]).map(d => [bx + up[0] * back * t, by + up[1] * back * t, z + d])), col, [1, 0.3, 0], IN); } };
        K.seat(0.55, 0.56, 0, { w: 1.5, l: 0.5, back: 0.55, col: LEA });
        K.seat(-1.38, 0.55, 0, { w: 1.55, l: 0.58, back: 0.62, tilt: 0.3, col: TAN });
        K.inner(() => {
          // the chauffeur's floor: a grey carpet, the bench's base and its arm rest
          K.rect(0.68, 0.262, 0, 1.12, 1.7, CARP, { dir: 'y', part: 'body' });
          K.box(0.56, 0.262, 0, 0.42, 0.18, 1.44, 0, LEA2, null, true, IN);
          K.box(0.52, 0.56, 0, 0.34, 0.07, 0.2, 0, LEA2, LEA, true, IN);
          pleats(0.55, 0.56, 0.5, 0.55, 0.22, [-0.56, -0.28, 0.28, 0.56], LEA2);
          // the dashboard: one padded skin across under the cowl, its upright face in wood; on the driver's side (left) a brow over the
          // chrome-framed cluster: the speedometer between two small dials (red needles; Visoki: their rims, the scales' ticks, two tell-tales)
          const FX = 0.875, DZ = -0.42, FB = { dir: '-x', inner: true, part: 'body' };   // (FB: on the face, towards the seats)
          const prof = (z) => [[1.24, 0.93], [0.98, 0.93], [0.895, 0.915], [FX, 0.88], [FX, 0.66], [0.95, 0.6], [1.1, 0.56], [1.23, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.88, 0.88].map(prof), (k, e) => e === 3 ? WOOD : e === 1 || e === 2 ? DASH2 : DASH, DASH, DASH, IN);
          K.box(0.845, 0.878, DZ, 0.07, 0.026, 0.42, 0, DASH, DASH2, true, IN);
          K.rect(FX - 0.0015, 0.805, DZ, 0.376, 0.14, CH, FB); K.rect(FX - 0.003, 0.805, DZ, 0.362, 0.126, BLK, FB);
          const dial = (y, z, r, n, nt, na) => { if (K.hi) K.discX(FX - 0.0045, y, z, r + 0.007, n, CH, -1, IN); K.discX(FX - 0.006, y, z, r, n, [0.07, 0.07, 0.075], -1, IN);
            for (let i = 0; K.hi && i < nt; i++) { const a = Math.PI * (1.25 - i * 1.5 / (nt - 1)), c = Math.cos(a), s = Math.sin(a), q = (k, t) => [FX - 0.0075, y + s * r * k + c * t, z + c * r * k - s * t];
              face([q(0.68, -0.003), q(0.68, 0.003), q(0.94, 0.003), q(0.94, -0.003)], WH, BK, IN); }
            const c = Math.cos(na), s = Math.sin(na); face([[FX - 0.0085, y - c * 0.004, z + s * 0.004], [FX - 0.0085, y + c * 0.004, z - s * 0.004], [FX - 0.0085, y + s * r * 0.86, z + c * r * 0.86]], RED, BK, IN); };
          dial(0.805, DZ, 0.052, 8, 7, Math.PI * 0.8); dial(0.805, DZ - 0.125, 0.032, 6, 4, Math.PI * 0.4); dial(0.805, DZ + 0.125, 0.032, 6, 4, Math.PI * 0.95);
          if (K.hi) { K.rect(FX - 0.0045, 0.756, DZ - 0.072, 0.016, 0.008, [0.2, 0.75, 0.3], FB); K.rect(FX - 0.0045, 0.756, DZ + 0.072, 0.016, 0.008, RED, FB); }
          // the middle: the radio (a chrome frame, the lit scale; Visoki: five ivory keys), the heater's panel under it, the ash tray; a
          // chrome strip along the face; the passenger's glovebox (a burl lid)
          K.rect(FX - 0.0015, 0.712, 0.29, 1.16, 0.012, CH, FB);
          K.rect(FX - 0.0015, 0.812, 0.02, 0.27, 0.09, CH, FB); K.rect(FX - 0.003, 0.812, 0.02, 0.256, 0.076, BLK, FB);
          K.rect(FX - 0.0045, 0.828, 0.02, 0.15, 0.024, [0.96, 0.74, 0.34], FB);
          if (K.hi) for (let i = -2; i <= 2; i++) K.rect(FX - 0.0045, 0.793, 0.02 + i * 0.03, 0.023, 0.016, IVO, FB);
          K.rect(FX - 0.0015, 0.746, 0.02, 0.2, 0.03, BLK, FB);
          K.rect(FX - 0.0015, 0.685, 0.02, 0.15, 0.03, CH, FB);
          K.rect(FX - 0.0015, 0.805, 0.56, 0.42, 0.12, WOOD2, FB);
          // the steering wheel: a big thin ivory rim (a skin round the column's axis), two spokes, the hub, the column into the dashboard
          // under the cluster, the gear lever on it (right); Visoki: the chrome horn ring's lower half
          { const C = [0.71, 0.82, DZ], ax = [0.8, -0.6], R = 0.195, rr = 0.013, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, IVO, null, null, IN);
            for (const a of [0, Math.PI]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, IVO, inn({ n: 3 }));
            if (K.hi) for (let i = 0; i < 6; i++) K.bar(at(Math.PI * (1 + i / 6), 0.118, -0.014), at(Math.PI * (1 + (i + 1) / 6), 0.118, -0.014), 0.005, CH, inn({ n: 3 }));
            K.cyl(at(0, 0, -0.022), at(0, 0, 0.03), 0.046, DASH2, inn({ n: 6, capA: [0.62, 0.63, 0.66], capB: null }));
            K.bar(at(0, 0, 0.03), at(0, 0, 0.25), 0.027, DASH2, inn());
            K.bar(at(0, 0.02, 0.1), at(0.5, 0.17, 0.06), 0.006, CH, inn({ n: 3 })); }
          // the pedals: the parking brake's (far left), the wide brake pedal, the accelerator hinged at the floor
          { const PED = [0.3, 0.3, 0.32], ped = (x, y0, y1, z0, z1) => face([[x, y0, z0], [x, y0, z1], [x + (y1 - y0) * 0.3, y1, z1], [x + (y1 - y0) * 0.3, y1, z0]], PED, [-0.9, 0.3, 0], IN);
            ped(1.08, 0.36, 0.43, DZ - 0.07, DZ + 0.05);
            ped(1.1, 0.275, 0.43, DZ + 0.11, DZ + 0.165);
            ped(1.1, 0.44, 0.5, -0.8, -0.73); }
          // the partition: chrome along its top on both faces, a burl panel, the clock and a cabinet between the jump seats; the rear
          // compartment: the bench's base, its arm rest and pleats; the sides' cards between and behind the doors
          for (const d of [-1, 1]) K.rect(0.08 + d * 0.0315, 0.945, 0, 1.85, 0.02, CH, Object.assign({ dir: d < 0 ? '-x' : 'x' }, IN));
          K.rect(0.0485, 0.79, 0, 1.6, 0.2, WOOD2, FB);
          K.discX(0.0455, 0.84, 0, 0.042, 8, IVO, -1, IN);
          if (K.hi) { face([[0.044, 0.84, -0.003], [0.044, 0.84, 0.003], [0.044, 0.868, 0]], BLK, BK, IN); face([[0.044, 0.837, 0], [0.044, 0.843, 0], [0.044, 0.85, 0.02]], BLK, BK, IN); }
          K.box(-0.02, 0.4, 0, 0.14, 0.3, 0.3, 0, WOOD, WOOD2, true, IN);
          K.box(-1.36, 0.262, 0, 0.5, 0.17, 1.5, 0, TAN2, null, true, IN);
          K.box(-1.34, 0.55, 0, 0.4, 0.09, 0.22, 0, TAN2, TAN, true, IN);
          pleats(-1.38, 0.55, 0.58, 0.62, 0.3, [-0.58, -0.29, 0.29, 0.58], TAN2);
          for (const sd of [-1, 1]) { const c = card(sd, IN);
            c(-0.548, 0.05, 0.34, 0.9, TAN);
            c(0.11, 0.182, 0.34, 0.9, LEA); c(-1.79, -1.55, 0.34, 0.9, TAN); }
          K.box(0.08, 0.34, 0, 0.06, 0.62, 1.85, 0, WOOD, null, true, { part: 'body' });
          for (const sd of [-1, 1]) { K.box(-0.2, 0.4, sd * 0.42, 0.42, 0.13, 0.5, 0, TAN, null, true, { part: 'body' }); K.box(0.0, 0.53, sd * 0.42, 0.08, 0.42, 0.5, 0, TAN, null, true, { part: 'body' }); }
          K.box(-2.55, 0.33, -0.55, 0.5, 0.3, 0.32, 0, [0.3, 0.2, 0.12], null, true, { part: 'body' });
          K.rect(-0.8, 0.262, 0, 1.8, 1.66, [0.3, 0.07, 0.08], { dir: 'y', part: 'body' });   // (the rear compartment's carpet)
          K.rect(-2.19, 0.58, 0, 1.7, 0.66, [0.1, 0.1, 0.105], { dir: '-x', part: 'body' });  // (the boot's front wall, behind the rear bench)
          K.rect(-2.0, 0.905, 0, 0.36, 1.6, [0.2, 0.12, 0.09], { dir: 'y', part: 'body' });   // (the parcel shelf under the rear glass)
          K.rect(1.25, 0.6, 0, 1.75, 0.66, [0.1, 0.1, 0.105], { part: 'body' });             // (the firewall: the engine bay's back)
        });
        // the doors' cards (inside each door, going with it): leather, a burl cap under the glass, the arm rest;
        // Visoki: the carpeted foot, the chrome handle
        for (const sd of [-1, 1]) for (const [id, x0, x1, c1, c2, foot] of [['door', 0.21, 1.21, LEA, LEA2, CARP], ['door2', -1.535, -0.565, TAN, TAN2, RUG2]]) {
          const host = id + (sd < 0 ? 'L' : 'R'), oo = { inner: true, host }, c = card(sd, oo), xm = (x0 + x1) / 2, z = (y, lift) => sd * (0.85 + (y - 0.34) * 0.12 - lift);
          c(x0, x1, 0.34, 0.9, c1); if (K.hi) c(x0, x1, 0.34, 0.44, foot, 0.002); c(x0 + 0.04, x1 - 0.04, 0.825, 0.875, WOOD2, 0.002);
          K.box(xm - 0.06, 0.6, z(0.62, 0.035), 0.5, 0.05, 0.07, 0, c2, c2, true, oo);
          if (K.hi) c(x1 - 0.24, x1 - 0.12, 0.735, 0.757, CH, 0.004); }
        // ---- the underside, for the garage's view from below (the lift): all but the floor's pan in the INNER block (drawn only when the inner
        // block is, so it costs nothing while the car is whole; within the block's 1400 / 1750), no paint on it, never dented (sub-range 'dno' of the body).
        // A limousine on a perimeter frame, the V8 in front driving the rear wheels: the floor's pan under the main loft's inner floor
        // (which hides everything above it: the rear half shafts are drawn under the pan, lower at the hubs than the wheels' middles);
        // the frame's rails (in between the front wheels), the front cross-member, the sump, the gearbox, the two-piece propeller
        // shaft, the differential on the body with its half shafts, the tank behind the axle, and the twin
        // exhaust: a pipe a side from the V8 through a silencer under the floor and over the half shaft to a rear silencer under the
        // boot; with a garage exhaust the pipes run into its drum or inside its pipes instead (every exhaust of the garage's: the same
        // count of triangles, tests/deli.test.js). Visoki (K.hi): the front lower wishbones, the rear cross-member and its semi-trailing arms.
        { const PAN = [0.075, 0.075, 0.08], DARK = [0.02, 0.02, 0.022], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], TNK = [0.27, 0.28, 0.3];
          const WN = K.hw - 0.17, XF = K.fx, XR = K.rx, n3 = { n: 3 }, n4 = { n: 4 };
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          // (a strip of the floor from x0 to x1, seen from below: half width w, or from z0 = w to z1)
          const pan = (x0, y0, x1, y1, w, col, z1) => fc([[x0, y0, z1 == null ? -w : w], [x1, y1, z1 == null ? -w : w], [x1, y1, z1 == null ? w : z1], [x0, y0, z1 == null ? w : z1]], col || PAN, [0, -1, 0]);
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          // (a frame rail along the points p [x, its foot's y, z]: half width w, h high: its foot, its two walls)
          const rail = (p, w, h, col) => { for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), nx = -dz / l * w, nz = dx / l * w, up = (v) => [v[0], v[1] + h, v[2]];
            const q = [[a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], [b[0] - nx, b[1], b[2] - nz], [a[0] - nx, a[1], a[2] - nz]];
            fc(q, col, [0, -1, 0]); fc([q[0], q[1], up(q[1]), up(q[0])], col, [nx, 0, nz]); fc([q[3], q[2], up(q[2]), up(q[3])], col, [-nx, 0, -nz]); } };
          const twin = au && typeof DELI !== 'undefined' && DELI.twinExhaust(au), mid = au === 12 || au === 15;   // (the garage's exhaust: a drum across the whole tail; a short one in the middle)
          // the floor's pan, in the OUTER shell (no seeing up into the body over the exhausts' tips): from the tail's face to the nose's, its
          // edges on the sills' tucks, 12 mm over their feet. At a wheel its middle runs on between the tubs, with a wall up to each liner's
          // foot; its wings beside it keep to the shell's edge from the section next to the arch (n0, n1) to the arch's rim (r0, r1)
          K.part('body', () => {
            const at = (x) => { const q = K.body.secs; let i = 0; while (i < q.length - 2 && x > q[i + 1][0]) i++;
              const a = q[i], b = q[i + 1], t = (x - a[0]) / (b[0] - a[0]), f = (k) => a[k] + (b[k] - a[k]) * t; return { x, y: f(2) + 0.012, z: f(1) * (0.93 + 0.07 * 0.012 / f(8)) + 0.001, w: f(1), bot: f(2) + f(8) }; };
            const strip = (xs, w) => { for (let i = 0; i + 1 < xs.length; i++) { const a = at(xs[i]), b = at(xs[i + 1]), za = w || a.z, zb = w || b.z; fc([[a.x, a.y, -za], [b.x, b.y, -zb], [b.x, b.y, zb], [a.x, a.y, za]], PAN, [0, -1, 0]); } };
            const [AF, AR] = K.arches.map(A => { const r0 = A.x - A.half, r1 = A.x + A.half, xs = L.secs.map(q => q.x); return { c: A.x, r0, r1, n0: Math.max(...xs.filter(x => x < r0 - 0.002)), n1: Math.min(...xs.filter(x => x > r1 + 0.002)) }; });
            strip([-3.049, -2.98, AR.n0].filter((x, i, l) => !i || x > l[i - 1] + 0.002)); strip([AR.n1, 0.8, 1.24, AF.n0].filter((x, i, l) => !i || x > l[i - 1] + 0.002)); strip([AF.n1, 2.85, 3, 3.039].filter((x, i, l) => !i || x > l[i - 1] + 0.002));
            for (const { c, r0, r1, n0, n1 } of [AF, AR]) { const m = at(c), bot = m.bot; strip([n0, c, n1], WN);
              for (const sd of [-1, 1]) { const z = sd * WN; fc([[n0, at(n0).y, z], [c, m.y, z], [n1, at(n1).y, z], [r1, bot, z], [r0, bot, z]], DARK, [0, 0, sd]);
                for (const [r, n, d] of [[r0, n0, 1], [r1, n1, -1]]) { const R = L.secs.reduce((p, q) => Math.abs(q.x - r) < Math.abs(p.x - r) ? q : p), N = at(n), y = R.arch ? R.yb : at(r).y, e = sd * (R.arch ? R.w * 0.93 + 0.001 : at(r).z);
                  fc([[n, N.y, z], [n, N.y, sd * N.z], [r, y, e], [r, y, z]], PAN, [0, -1, 0]); fc([[r, y, z], [r, y, e], [r, bot, sd * (R.w - 0.003)], [r, bot, z]], DARK, [d, 0, 0]); } } }
          }, { noCrush: true });
          K.part('body', () => {
            tub(2.17, 2.33, 0, 0.33, 0.205, 0.27, 0.01, STL);   // the front cross-member between the rails
            tub(1.8, 2.16, 0, 0.15, 0.185, 0.265, 0.02, ALU2, ALU);   // the V8's sump
            tub(1.16, 1.8, 0, 0.07, 0.19, 0.255, 0.03, ALU);   // the bell housing and the gearbox
            K.bar([1.16, 0.218, 0], [-0.45, 0.21, 0], 0.028, STL, n3); K.bar([-0.45, 0.21, 0], [XR + 0.05, 0.211, 0], 0.028, STL, n3);   // the propeller shaft, in two pieces, into the differential's nose
            K.cyl([XR, 0.21, -0.095], [XR, 0.21, 0.095], 0.058, ALU2, n4);   // the differential, on the body
            tub(-2.7, -2.38, 0, 0.36, 0.222, 0.284, 0.012, TNK);   // the tank, behind the axle
            for (const sd of [-1, 1]) {
              rail([[-1.76, 0.198, sd * 0.56], [1.45, 0.198, sd * 0.56], [2.72, 0.225, sd * 0.36]], 0.035, 0.05, PAN2);   // the frame's rail: under the sill, in between the front wheels
              if (K.hi) { K.bar([2.42, 0.225, sd * 0.41], [XF, 0.236, sd * 0.69], 0.018, STL, n3); K.bar([2.06, 0.222, sd * 0.46], [XF, 0.236, sd * 0.69], 0.018, STL, n3); }   // the lower wishbone
              K.bar([XR, 0.21, sd * 0.095], [XR, 0.22, sd * 0.7], 0.016, STL, n3);   // the half shaft
              if (K.hi) pan(-1.9, 0.2, -1.8, 0.2, sd * 0.09, STL, sd * 0.56);   // the rear cross-member, a half each side of the shaft
              if (K.hi) { K.bar([-1.85, 0.206, sd * 0.3], [XR, 0.226, sd * 0.69], 0.018, STL, n3); K.bar([-1.76, 0.21, sd * 0.54], [XR, 0.226, sd * 0.69], 0.018, STL, n3); }   // the semi-trailing arm
              // the exhaust: down from the manifold, back beside the gearbox through a silencer under the rear compartment, up over the half shaft
              const ex = (a, b, r) => K.bar(a, b, r || 0.024, EXH, n3), A = [-1.6, 0.208, sd * 0.38], B = [-2.15, 0.25, sd * 0.456], C = [-2.4, 0.248, sd * 0.4825], D = [-2.8, 0.262, sd * 0.52];
              ex([1.95, 0.275, sd * 0.25], [1.7, 0.208, sd * 0.25]); ex([1.7, 0.208, sd * 0.25], A);
              K.bar([-0.35, 0.207, sd * 0.3308], [-1.15, 0.207, sd * 0.3623], 0.042, EXH, n4);
              // (over the axle, three tubes whatever the exhaust: under the boot's floor to the stock rear silencer, or to the garage's drum;
              // where the garage has a pipe of its own this side (js/deli/zadaj.js), inside that one, on its line)
              const gp = twin ? au >= 10 : (au === 6 || au === 9) && sd < 0;
              if (gp) { ex(A, [-2.05, 0.2645, sd * 0.4505], 0.019); ex([-2.05, 0.2645, sd * 0.4505], [-2.43, 0.26225, sd * 0.48525], 0.019); ex([-2.43, 0.26225, sd * 0.48525], [-2.81, 0.26, sd * 0.52], 0.019); }
              else if (!au) { ex(A, B, 0.019); ex(B, C, 0.019); ex([-2.4, 0.244, sd * 0.4825], [-2.72, 0.246, sd * 0.5118], 0.042); }   // (the stock rear silencer, the tip out of it)
              else if (mid) { ex(A, B, 0.019); ex(B, D, 0.019); ex(D, [-2.8, 0.27, sd * 0.24], 0.019); }   // (into the garage's drum in the middle)
              else if (!twin && sd > 0) { ex(A, B, 0.019); ex(B, D, 0.019); ex(D, [-2.8, 0.268, -0.5], 0.019); }   // (the garage's single exhaust: the right pipe across into the drum, the left tip)
              else { ex(A, B, 0.019); ex(B, C, 0.019); ex(C, D, 0.019); } }
          }, { sub: 'dno', noCrush: true, inner: true }); }
        K.tyre(-2.68, 0.45, 0.28, { axis: 'y', r: 0.3, inner: true, part: 'body' });
        // ---- under the bonnet (inner; seen once the bonnet opens or is off): the big V8 set lengthwise behind the front axle: the
        //      crankcase, the two banks at 45 degrees with their rocker covers, the valley, the carburettor under the round air cleaner,
        //      the log manifolds low on both sides; the fan on its shaft before the down-flow radiator (its top tank and hose); the
        //      battery on the left against the firewall (the garage's `akumulator` in its place), the brake servo before the driver. The
        //      garage's hidden parts keep their places: the filter on the shelf on the block's left, the turbo against the block's
        //      front on the left, the control box on the valley behind the intake. Visoki (K.hi): the intake's runners, the distributor,
        //      the down-pipes, the front drive (the crank's pulley, the alternator, the belt), the radiator's core, the bottom hose, the battery's cables, the master cylinder and its reservoir, the heater box,
        //      the washer and expansion bottles ----
        {
          const IN = { inner: true, part: 'body' }, t = (x) => Object.assign({ n: 3 }, IN, x);
          const IRON = [0.3, 0.31, 0.33], ALU = [0.62, 0.62, 0.64], DARK = [0.12, 0.12, 0.13], RUB = [0.09, 0.09, 0.1], CREAM = [0.8, 0.76, 0.6], RUST = [0.42, 0.27, 0.2], LEAD = [0.5, 0.16, 0.12];
          K.box(2.12, 0.38, 0, 0.85, 0.2, 0.4, 0, IRON, null, true, IN);                                      // (the crankcase)
          K.box(2.12, 0.58, 0, 0.85, 0.131, 0.3, 0, IRON, null, true, IN);                                    // (the valley between the banks)
          for (const sd of [-1, 1]) {
            K.plate([[1.695, 0.545, sd * 0.09], [2.545, 0.545, sd * 0.09], [2.545, 0.729, sd * 0.274], [1.695, 0.729, sd * 0.274]], 0.17, IRON, IN);              // (a bank: the block's side and its head)
            K.plate([[1.79, 0.7962, sd * 0.2422], [2.43, 0.7962, sd * 0.2422], [2.43, 0.6972, sd * 0.3412], [1.79, 0.6972, sd * 0.3412]], 0.05, ALU, IN);          // (its rocker cover)
            K.bar([1.8, 0.415, sd * 0.235], [2.43, 0.415, sd * 0.235], 0.032, RUST, t());                                                                           // (the log manifold, low beside the block)
          }
          K.box(2.12, 0.711, 0, 0.17, 0.145, 0.15, 0, [0.5, 0.5, 0.52], null, true, IN);                      // (the carburettor on the valley)
          K.cyl([2.12, 0.855, 0], [2.12, 0.92, 0], 0.195, CREAM, t({ n: 8, capA: null, capB: CH }));          // (the air cleaner: its element under the chrome lid)
          // the fan on the pump's shaft, before the radiator
          K.bar([2.545, 0.645, 0], [2.74, 0.645, 0], 0.014, ALU, t());
          for (let i = 0; i < 4; i++) {
            const a = i * Math.PI / 2 + 0.5, c = Math.cos(a), s = Math.sin(a), p = (r, w, dx) => [2.73 + dx, 0.645 + c * r - s * w, s * r + c * w];
            const q = [p(0.035, -0.025, -0.008), p(0.035, 0.025, 0.008), p(0.19, 0.045, 0.011), p(0.19, -0.045, -0.011)];
            face(q, [0.55, 0.56, 0.58], BK, IN);   // (a blade, seen from the engine's side)
          }
          // the down-flow radiator behind the grille: the core under its top tank; the top hose from the intake's front
          K.box(2.84, 0.31, 0, 0.06, 0.45, 1.24, 0, [0.2, 0.2, 0.21], null, true, IN);
          K.box(2.84, 0.76, 0, 0.09, 0.06, 1.24, 0, [0.15, 0.15, 0.16], null, true, IN);
          K.bar([2.42, 0.75, 0.06], [2.62, 0.8, 0.24], 0.022, RUB, t()); K.bar([2.62, 0.8, 0.24], [2.8, 0.79, 0.3], 0.022, RUB, t());
          // the battery on the left against the firewall (the garage's `akumulator` in its place); Visoki: its two cables: to the starter, to the body
          K.deli('akumulator', () => {
            K.box(1.352, 0.3, -0.55, 0.2, 0.17, 0.14, 0, [0.14, 0.14, 0.16], [0.22, 0.22, 0.24], true, IN);
            if (K.hi) { K.bar([1.4, 0.47, -0.55], [1.7, 0.45, -0.2], 0.009, LEAD, t()); K.bar([1.31, 0.47, -0.55], [1.26, 0.55, -0.62], 0.009, DARK, t()); }
          });
          K.cyl([1.25, 0.72, -0.42], [1.37, 0.72, -0.42], 0.12, [0.16, 0.16, 0.17], t({ n: 5, capA: null }));  // (the brake servo before the driver)
          K.box(1.9, 0.43, -0.43, 0.26, 0.02, 0.22, 0, DARK, [0.2, 0.2, 0.22], true, IN);                     // (the shelf beside the left bank: the garage's air filter box stands on it)
          for (const id of ['filter_zraka', 'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's other hidden parts: mounts)
          if (K.hi) {
            for (const sd of [-1, 1]) {
              K.plate([[2.03, 0.755, sd * 0.09], [2.41, 0.755, sd * 0.09], [2.41, 0.74, sd * 0.175], [2.03, 0.74, sd * 0.175]], 0.04, ALU, IN);                      // (the intake's runners out to the head)
              K.bar([1.8, 0.415, sd * 0.235], [1.45, 0.31, sd * 0.23], 0.03, RUST, t());                                                                              // (the manifold's down-pipe)
            }
            K.cyl([2.49, 0.711, 0], [2.49, 0.8, 0], 0.035, DARK, t({ n: 4, capA: null, capB: LEAD }));        // (the distributor)
            // the front drive: the crank's pulley low, the alternator on the right, one belt around them and the pump's shaft
            K.cyl([2.545, 0.41, 0], [2.59, 0.41, 0], 0.05, DARK, t({ n: 6, capA: null, capB: ALU }));
            K.cyl([2.43, 0.6, 0.37], [2.555, 0.6, 0.37], 0.05, ALU, t({ n: 4 }));
            K.bar([2.578, 0.41, 0.05], [2.578, 0.565, 0.405], 0.007, RUB, t()); K.bar([2.578, 0.645, 0.385], [2.578, 0.69, 0.01], 0.007, RUB, t()); K.bar([2.578, 0.61, -0.018], [2.578, 0.455, -0.018], 0.007, RUB, t());
            for (let i = 0; i < 4; i++) K.rect(2.808, 0.44 + i * 0.08, 0, 1.2, 0.03, [0.1, 0.1, 0.11], t({ dir: '-x' }));   // (the core's rows)
            K.bar([2.56, 0.62, 0.04], [2.66, 0.4, 0.3], 0.022, RUB, t()); K.bar([2.66, 0.4, 0.3], [2.8, 0.335, 0.35], 0.022, RUB, t());   // (the bottom hose from the pump)
            K.box(1.44, 0.7, -0.42, 0.14, 0.05, 0.06, 0, ALU, null, true, IN);                                // (the master cylinder,
            K.box(1.44, 0.75, -0.42, 0.1, 0.06, 0.07, 0, [0.86, 0.84, 0.74], null, true, IN);                 //  its fluid's reservoir)
            K.box(1.31, 0.62, 0.42, 0.12, 0.2, 0.4, 0, [0.17, 0.17, 0.18], null, true, IN);                   // (the heater box on the firewall's right)
            K.box(1.55, 0.5, 0.7, 0.16, 0.2, 0.14, 0, [0.85, 0.87, 0.88], null, true, IN);                    // (the washer bottle on the right inner wing)
            K.box(2.68, 0.52, 0.58, 0.1, 0.2, 0.12, 0, [0.84, 0.84, 0.78], null, true, IN);                   // (the coolant's expansion bottle beside the radiator)
          }
        }
      },
    },
  });
})();
