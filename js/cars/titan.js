/* Vehicle 'titan' — TITAN: THE racing truck: a European truck-racing tractor unit (cab-over, 160 km/h limiter). Signature features: 1) a
   flat cab-over front with a big grille and four lamps, 2) a roof deflector over the cab, 3) side skirts between the axles, 4) twin
   vertical exhaust stacks behind the cab, 5) a bare racing chassis behind the cab with the rear bumper bar, 6) big single wheels on deep
   rims. L 5.90 W 2.50 H 3.00, wheelbase 3.70, overhangs F 1.30 R 0.90 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'titan', name: 'TITAN', cat: 'tovornjaki', ord: 1, drive: 'FR',
    desc: 'Dirkalni tovornjak: kabina nad motorjem, strešni deflektor in omejilnik pri 160 km/h.',
    sipe: [{ id: 'W', g: 0, lx: 0.9, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: 0.22, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.69, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.69, lz: 1, k: 'DR' }],   // (šipe kabine: vetrobransko, zadnje okno kabine, stekli v vratih; zaboj za kabino nima stekla)
    phys: { mass: 5300, a: 1.65, b: 2.05, kI: 1.6, kw: 820, redline: 2800, idle: 600, gears: [6, 4.7, 3.7, 2.95, 2.4, 1.95, 1.6, 1.33, 1.13, 1], final: 3.42, rw: 0.55, cDrag: 0.8, len: 5.9, wid: 2.5, steerMax: 0.55,
      tracK: 0.55, brakeK: 0.7, spinK: 0.4, dmgK: 0.6, vLim: 160, sway: 1.4, landV: 13 },
    arc: { amax: 1.42, kv: 1.8, rmin: 7.5 },
    csp: { bx: 0.12, coast: -0.06, thr: -0.01, liftP: 0.04, pwr: 0.04, out: 1.2, turn: 0.75, w: 0.92, tv: 1.2 },   // (the FR layer: lift-off and power rotation; its own bx, coast, thr, liftP, pwr, out, turn, w, tv)
    stats: { power: 10, grip: 1, weight: 1, drift: 10 },
    price: 60000, pk: 'open', field: ['titan'], fieldN: 9, fill: ['kolibri', 'miska'],   // (a bigger race: 9 of its own through the field, the rest these two, its pace together)
    snd: { kind: 'diesel', hz: 1, turbo: 0.8, loud: 1.3 },
    expect: { t100: [6.69, 7.86], vmax: [153, 163], latG: [1.82, 1.92], d100: [30.1, 33.2] },
    partNames: { grille: 'front grille', deflector: 'roof deflector', skirtL: 'left side skirt', skirtR: 'right side skirt', headL: 'left head lamps', headR: 'right head lamps',
      tailL: 'left tail lamp', tailR: 'right tail lamp', wiperFront: 'windscreen wipers' },
    parts: { set: 'truck', ht: 3, y0: 0.6,
      extra: {
        grille: { z: 0, th: 0.6, m: 6, rW: 0.35, h: 0.08, lx: 1, lz: 0, f: 0.35 },
        deflector: { z: 0, th: 0.6, m: 8, rW: 0.38, h: 0.13, lx: 0.62, lz: 0, f: 0.95 },
        skirtL: { z: 2, th: 0.58, m: 7, r: 0.8, h: 0.06, lx: -0.12, lz: -1, f: 0.08 },
        skirtR: { z: 3, th: 0.58, m: 7, r: 0.8, h: 0.06, lx: -0.12, lz: 1, f: 0.08 },
        // (as KAMEN's: each side's pair of head lamps a part of its own, on the bumper (they go with it); a hit on their corner knocks one
        // out. Each tail lamp with its black panel on the lamp bar likewise; the two wipers one part)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.3, h: 0.08, lx: 1.0, lz: -0.616, y: 0.82, on: 'bumperF' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.3, h: 0.08, lx: 1.0, lz: 0.616, y: 0.82, on: 'bumperF' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -0.991, lz: -0.576, y: 1.0 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -0.991, lz: 0.576, y: 1.0 },
        wiperFront: { z: 0, th: 0.65, m: 0.6, r: 0.5, h: 0.03, lx: 0.944, lz: -0.04, y: 2.04 },
      },
      // (where the look has them: the cab's doors and mirrors are far forward on a cab-over; a lost one flies off from there)
      over: { doorL: { lx: 0.64, y: 1.84 }, doorR: { lx: 0.64, y: 1.84 }, mirrorL: { lx: 0.87, y: 2.17 }, mirrorR: { lx: 0.87, y: 2.17 }, bumperF: { h: 0.2 } },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the roof deflector's rear edge (its part; its top along x, a truck's
    // size: s); the head lamps, one unit a side over the four lamps' place on the bumper's face (in the lamps' parts); the rims on its wheels
    // (the truck's tyres kept)
    mounts: {
      krilo: { x: 0.74, w: 0.8, part: 'deflector', s: 2, top: [[0.74, 3.0], [2.3, 2.78]] },
      zarometi: { x: 2.955, y0: 0.82, lean: 0, zc: 0.77, yc: 0.82, s: 1.35, hosts: ['headL', 'headR'] },
      platisca: {},
      // (sklop 2 · spredaj) a car's kit and bonnet have no place (a truck's bumper, the cab over the engine: a truck's own below); the grille in the cab's front face (in place of
      // its slats), the indicators on the bumper's face over the outer lamps, on the bumper's sides in front of the wheels, on the lamp bar
      // beside the tail lamps; the rally lamps low on the bumper's face, on a bar over the bumper in front of the grille, in the grille, on
      // the roof's front edge before the deflector, a pod on the grille
      maska: { x: 2.803, y0: 1.58, lean: 0, yc: 1.58, w: 1.86, h: 0.62, comb: 3, part: 'grille' },
      zmigavci: { front: { x: 2.952, y: 1.0, z: 0.94, w: 0.2, h: 0.07, part: 'bumperF' }, side: { x: 2.62, y: 0.98, z: 1.24, host: 'bumperF' },
        rear: { x: -2.922, y: 0.98, z: 0.42, part: 'body' } },
      relijske_luci: { bumper: [2.944, 0.56, 0.25], nose: [2.8, 1.36], intake: [2.803, 1.58, 1.86, 0.62], roof: [2.535, 0.6], pod: [2.78, 1.86, 1.36, 0.6], foot: 1.18, part: 'bumperF' },
      // (sklop 2 · streha) no sunroof or scoop in the cab's roof (a truck's own below): the deflector covers the cab's roof from the windscreen's top to the rear wall (they
      // would be in it). The aerials on the deflector's flat top (antena.top: its line along x, the feet on it; in its part, they go
      // with it): the rods on its right beside the paint line, the fins and the puck on its middle behind the start number. The louvres
      // over the cab's rear window (upright, between the stacks): a truck's guard over the glass behind the driver
      antena: { x: 1.0, z: 0.7, fin: [1.0, 0], front: [2.15, 0.69], whip: 1.9, top: [[0.74, 3.0], [2.3, 2.78]], part: 'deflector' },
      zaluzije: { x0: 0.655, y0: 2.04, x1: 0.655, y1: 2.36, w: 0.65, part: 'body' },
      // (sklop 2 · zadaj) the tail lamps in place of the stock ones in their black panels (on their side: the room's long way across); no
      // exhaust of the garage's (the stacks behind the cab) and no boot; the tow points in place of the towing eye and on the rear bar's tube;
      // the flaps behind the front wheels and on the rear bar (the rear mudguards end over the tyre's back: the bar's tube holds them)
      zadnje_luci: { x: -2.906, zc: 0.72, yc: 1.0, w: 0.14, h: 0.3, s: 0.9, shape: [[-0.17, -0.06], [-0.17, 0.06], [0.17, 0.06], [0.17, -0.06]], hosts: ['tailL', 'tailR'] },
      vlecne_kljuke: { f: [2.95, 0.54, 0], r: [-2.95, 0.72, 0.3], tube: [2.95, null] },
      lovilci_blata: { x: [1.04, -2.815], z: [0.84, 1.2], y: [0.79, 0.3], parts: ['body', 'body', 'bumperR', 'bumperR'] },
      // (sklop 2 · bok) the car's mirrors on the A-pillars (in place of the big stock ones on their arms), the doors (no glass of the garage's:
      // the stock ones' in the loft), the brakes, the nuts
      ogledala: { x: 2.54, y: 2.2, z: 1.29, w: 0.07, h: 0.12, d: 0.18, z0: 1.215 },
      vrata: { x: [1.0, 2.49], y: [1.16, 1.96], handle: [1.12, 1.72, 1.256, 0.16, 0.035], win: null, rub: 1.36, crease: [1.36, 1.4], rubSide: true },
      zavore: { s: 1 }, matice: { k: 10, r: 0.24 },
      // (sklop 3 · barve) the stripes on the deflector's top (below; the roof is under it, no bonnet); the decals on the doors only
      // (between the handle and the start number, over the livery's band; the bonnet's options on the doors' lower panels under the band:
      // hood.side; no free roof);
      // the sun strip across the windscreen's top; the fuel cap on the fuel cell's right side over the skirt; the calipers
      nalepke: { side: [[1.24, 1.78]], y: [1.69, 1.93], hood: { x: [1.1, 1.62], z: [1.24, 1.40], side: true } },
      // (a truck's own for the seven a cab-over has no place for as a car has them, js/deli/*.js: the kit under the bumper's lip, on its
      // corners and along the skirts (aero.truck); the front flap's panels over and under the grille (hauba.hatch); skylights in the
      // deflector's flat top beside the start number (streha.deck); a raised air intake up the cab's rear wall between the window and the
      // stack (stresna_zajemalka.snorkel); the stacks' tips and heat shields (auspuh.stacks); tool boxes on the frame behind the stacks, over
      // the skirts (prtljaznik.boxes); the stripes along the deflector's top round the number, the side ones low on the doors (crte.deck))
      aero: { truck: { lip: [2.75, 0.33, 1.15], face: 2.95, side: 1.24, skirt: [-0.36, 2.12, 0.38, 1.12, 1.2, 0.05] }, partF: 'bumperF', parts: ['skirtL', 'skirtR'] },
      hauba: { hatch: { x: 2.803, y: [1.895, 1.962], low: [1.175, 1.262], w: 0.9 }, part: 'grille' },
      streha: { deck: [[0.74, 3.0], [2.3, 2.78]], x: [1.06, 2.2], z: [0.4, 0.52], num: [1.1, 1.9, 0.36], part: 'deflector' },
      stresna_zajemalka: { snorkel: { x: 0.6, z: 0.78, y: [1.3, 2.8], r: 0.06 }, part: 'body' },
      auspuh: { stacks: { x: 0.5, zs: 0.98, r: 0.075, top: 3.0 }, part: 'body' },
      prtljaznik: { boxes: { x: [-0.36, 0.36], y: 1.12, z: [0.62, 1.2], rail: [0.495, 0.9] }, part: 'body' },
      crte: { deck: [[0.74, 3.0], [2.3, 2.78]], x: [0.78, 2.26], w: 0.74, z: [0.36, 0.52], num: [1.1, 1.9, 0.36], part: 'deflector', sx: [-0.45, 0.95], sdx: 1.5, dy: 0.58, slash: 0.8 },
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      soncni_pas: { x: [2.592, 2.65] }, zamasek: { x: -0.62, y: 1.2, z: 0.311, r: 0.05 },
      celjusti: { r: [0.15, 0.27], a: [70, 125] },
      // (sklop 3 · skriti deli) the four on the engine's top under the cab (its tunnel between the seats); the springs and the dampers at the
      // frame's rails over the axles (up to the rails' top), the bars on them
      filter_zraka: { x: 1.6, y: 1.13, z: -0.15 }, akumulator: { x: 1.35, y: 1.2, z: 0.15 }, turbo: { x: 2.1, y: 1.2, z: 0.15, twin: [-0.12, 0.02] }, cip: { x: 1.9, y: 1.2, z: -0.15 },
      vzmeti: { in: 0.55, top: 0.92, seat: 0.6 }, amortizerji: { in: 0.55, top: 0.92 }, stabilizatorji: { in: 0.5, floor: 0.94 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): two lofts, the cab (doors with their glass, the windscreen; its front face the
    // grille) and the low front module under it (the bumper with four lamps, the steps, the front wheel's arch); the roof deflector, the side
    // skirts, the stacks, the mirrors, the bare chassis behind the cab with its rear bumper bar, in their parts. The livery: the cab in the
    // paint, the bumper, deflector and skirts' stripes in the stripe colour; the start number on the deflector and on both doors (K.number)
    look: {
      // (B664, the user 24. 12.: »Cela kabina se nagne naprej, vidi se motor«: the garage turns the whole cab forward on the hinge across
      // its front foot (garage3d.js cabTilt; the trucks built on its cab carry their own cabTilt in their own looks, B712). The cab: all of the body
      // from its rear wall (x0) at or over its foot (y0), but the bumper's parts (keep) and the engine's pieces that stand up into the
      // cab (stay: the radiator, its two hoses' ends, the parts between the seats); box: where a separate mesh counts as the cab's)
      cabTilt: { hinge: [2.78, 1.2], deg: 46, sec: 1.1, x0: 0.65, y0: 1.145, keep: ['bumperF', 'headL', 'headR', 'fogL', 'fogR', 'lipF', 'splitter'],
        stay: [[2.6, 2.76, 1.19, 1.92, -0.87, 0.87], [2.05, 2.76, 1.1, 1.27, 0.04, 0.58], [2.4, 2.76, 1.1, 1.27, -0.58, -0.15], [1.2, 1.8, 1.19, 1.46, -0.26, 0.3]],
        parts: { cab: { krilo: 1, zaluzije: 1, stresna_zajemalka: 1, relijske_luci: [5, 16] }, frame: { turbo: 1, cip: 1, filter_zraka: 1, akumulator: 1 } },
        box: [0.66, 3.1, 1.3, 3.2], floor: 0x5a6068, cam: { at: [2.0, 1.45, 0], back: 1, side: -0.2, pitch: 0.5, wide: 1.6, high: 1.9, dist: 4.0 } },
      body: { len: 5.9, wid: 2.5, roofY: 2.69, wz: 0.2,
        //       x     w     yb    ybelt  wt    yt    cr    kind  tuck
        // (soft edges, the user's: the cab's four upright corners round from the roof down (in plan, r 0.18 at the rear, 0.24 at the
        // front: the windscreen wraps round them), the roof's front edge round into the windscreen (r 0.16), the rear wall's top edge too)
        secs: [[0.66, 1.06, 1.16, 1.96, 0.99, 2.55, 0.05, 'r', 0.06],    // the cab's rear wall
          [0.684, 1.15, 1.16, 1.96, 1.08, 2.59, 0.055, 'r', 0.06],
          [0.75, 1.216, 1.16, 1.96, 1.146, 2.612, 0.06, 'r', 0.06],
          [0.84, 1.24, 1.16, 1.96, 1.17, 2.62, 0.06, 'r', 0.06],
          [2.44, 1.24, 1.16, 1.97, 1.17, 2.63, 0.06, 'r', 0.06],        // the roof's front edge, rounding down
          [2.505, 1.24, 1.16, 1.97, 1.17, 2.616, 0.06, 'r', 0.06],
          [2.559, 1.24, 1.16, 1.97, 1.17, 2.577, 0.058, 'r', 0.06],
          [2.591, 1.238, 1.16, 1.97, 1.168, 2.523, 0.055, 'gf', 0.06],   // the windscreen, raked, its sides round the corners
          [2.68, 1.208, 1.16, 1.96, 1.138, 2.296, 0.045, 'gf', 0.06],
          [2.768, 1.12, 1.16, 1.955, 1.05, 2.072, 0.03, 'gf', 0.06],
          [2.8, 1.0, 1.16, 1.95, 0.93, 1.99, 0.02, 'b', 0.06]],          // its base: the front face below it is the grille (the cap)
        eye: { x: 2.12, y: 2.27, near: 0.25, tilt: 0.1, style: 'closed' },   // (high up behind the windscreen)
        decalX: 1.5, decalY: 2.895, decalRz: -0.14, decalS: 1.25, decalPart: 'deflector',   // (the start number on the deflector's flat top)
        engine: [2.05, 1.2], crush: { x0: 0.72, x1: 2.58, z: 1.12 }, cage: true },     // (the engine under the cab; only the cab's roof crushes)
      wheels: { style: 'truck', w: 0.34, wR: 0.36, gap: 0.06, rim: [0.84, 0.85, 0.87] },
      regions: 'none',
      hi: true, budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block, as the KOLIBRI's: the cabin, the engine and the underside in it, see the end of build; Nastavitve · Detajli avtov: Visoki: their small parts. The outer shell as it was, within the general 2400)
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, D = [0.16, 0.16, 0.17], CH = K.chrome, G = K.GLASS, FRM = [0.2, 0.2, 0.22];
        // ---- the cab: the doors (side and window) in their parts, glass in the door and the windscreen; its rear wall; the front face
        //      (the cap below the windscreen) is the grille's ----
        const C = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return D;
          const door = at.x > 1.56 && at.x < 2.49;
          if (kind === 'gf') return e >= 3 && e <= 5 ? G : P;
          if (e === 2 || e === 6) return door ? G : P;
          return P;
        }, { caps: { front: { col: P, low: 'grille', high: 'grille' }, rear: { col: P, low: 'body', high: 'body' } }, arches: false,
          regions: ['L', 'R'].flatMap(sd => [[1.0, 1.55], [1.55, 2.5]].map(x => ({ part: 'door' + sd, x, bands: ['side', 'window'], side: sd }))) });   // (the door back to the steps behind the wheel, its glass forward of 1.55: the loft cut there)
        const CD = C.decal;
        CD.band([[1.55, 0], [2.5, 0], [2.5, 0.06], [1.55, 0.06]], B, null, 0.008);            // the door window's frame: under it, over it, the edges
        CD.band([[1.55, 0.92], [2.5, 0.92], [2.5, 1], [1.55, 1]], B, null, 0.008);
        CD.band([[1.55, 0], [1.62, 0], [1.62, 1], [1.55, 1]], B, null, 0.009); CD.band([[2.43, 0], [2.5, 0], [2.5, 1], [2.43, 1]], B, null, 0.009);
        CD.side([[2.78, 1.23], [2.78, 1.36], [0.68, 1.78], [0.68, 1.56]], S, null, 0.008);    // the livery: a band rising to the rear, a paint line in it
        CD.side([[2.78, 1.285], [2.78, 1.305], [0.68, 1.68], [0.68, 1.65]], K.shade(P, 0.75), null, 0.01);
        CD.top([[2.5, -1.12], [2.6, -1.12], [2.6, 1.12], [2.5, 1.12]], S, 0.006);             // a strip along the roof's front edge, before the deflector
        CD.side([[0.99, 1.2], [1.012, 1.2], [1.012, 1.97], [0.99, 1.97]], D, null, 0.009); CD.band([[0.99, 0], [1.012, 0], [1.012, 0.97], [0.99, 0.97]], D, null, 0.009);   // the door's rear shut line (up to the roof's edge)
        for (const sd of [-1, 1]) {
          K.rect(1.12, 1.72, sd * 1.256, 0.16, 0.035, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });   // the handle (at the door's rear edge)
          K.number(2.07, 1.7, sd * 1.262, 0.4, { dir: sd < 0 ? '-z' : 'z', w: 0.52, host: sd < 0 ? 'doorL' : 'doorR' });   // the number on the door (over the band)
          K.hinge(sd < 0 ? 'doorL' : 'doorR', [2.5, 1.25, sd * 1.24], [2.5, 2.55, sd * 1.24]);
        }
        for (const z of [-0.55, 0.45]) K.bar([2.79, 2.02, z - 0.5], [2.78, 2.06, z + 0.5], 0.014, B, { n: 4, part: 'wiperFront' });   // the wipers
        K.rect(0.655, 2.2, 0, 1.3, 0.32, G, { dir: '-x', part: 'body' });                     // the rear window
        K.part('body', () => K.deli('zaluzije', () => {}));                                   // (the garage's louvres over it: mounts.zaluzije; none stock)
        // ---- the grille: the front face (the cap) with a big black grille, chrome bars, and the place of a badge (none) ----
        K.part('grille', () => {
          K.deli('maska', () => K.grille(2.803, 1.58, 0, 1.86, 0.62, { slats: 5, slatCol: [0.55, 0.56, 0.6], frame: CH, frameH: 0.03 }));   // (the garage's grille in its place: mounts.maska)
          K.rect(2.806, 1.98, 0, 1.9, 0.03, CH);                                              // (the chrome line along the windscreen's base)
        }, { hinge: [[2.8, 1.95, -1.1], [2.8, 1.95, 1.1]] });
        // ---- the low front module: the bumper (the module's nose: its sides, top and front face), the arch over the front wheel, the steps ----
        K.loft(K.secs([[0.7, 1.2, 0.42, 1.12, 1.19, 1.2, 0, 'b', 0.1], [2.72, 1.24, 0.36, 1.12, 1.23, 1.2, 0, 'b', 0.1], [2.81, 1.24, 0.36, 1.11, 1.23, 1.19, 0, 'b', 0.1],   // (its front corners round too, r 0.14)
          [2.88, 1.221, 0.36, 1.09, 1.207, 1.17, 0, 'b', 0.11], [2.931, 1.17, 0.36, 1.07, 1.155, 1.15, 0, 'b', 0.12], [2.95, 1.1, 0.36, 1.06, 1.085, 1.14, 0, 'b', 0.12]]),
          (k, e, kind, at) => { if (at.end) return S; if (e === 0 || e === 8) return at.arch ? B : D; if (e >= 2 && e <= 6) return D; return at.x > 2.3 ? S : at.x < 1.0 ? D : P; },
          { caps: { front: { col: S, low: 'bumperF', high: 'bumperF' }, rear: { col: D, low: 'body', high: 'body' } }, arches: [{ x: K.fx }], floor: false,
            regions: [{ part: 'bumperF', x: [2.4, 3.2], bands: ['tuck', 'side', 'window', 'edge', 'crown'] }] });
        K.part('bumperF', () => {
          K.box(2.75, 0.33, 0, 0.26, 0.07, 2.3, 0, D);                                        // the lip under it
          for (const sd of [-1, 1]) K.rect(2.955, 0.54, sd * 0.62, 0.42, 0.1, B);           // the brake ducts
          K.deli('vlecne_kljuke', () => K.box(2.95, 0.5, 0, 0.06, 0.08, 0.12, 0, K.rgb(0xd8261c)));   // the towing eye (the garage's tow points in its place: mounts.vlecne_kljuke)
        }, { hinge: [[2.9, 0.4, -1.1], [2.9, 0.4, 1.1]] });
        // the four lamps on the bumper's face: the outer pair, the inner pair; each side's pair a part of its own on the bumper (headL, headR);
        // the garage's in their place (K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const host = sd < 0 ? 'headL' : 'headR';
          K.headLamp(2.955, 0.82, sd * 0.94, 0.07, { shape: 'rect', w: 0.3, h: 0.15, ring: B, host });
          K.headLamp(2.955, 0.82, sd * 0.6, 0.07, { shape: 'rect', w: 0.3, h: 0.15, ring: B, host }); } });
        K.part('body', () => { for (const sd of [-1, 1]) for (const yy of [0.58, 0.86]) K.box(0.9, yy, sd * 1.18, 0.26, 0.04, 0.12, 0, [0.42, 0.43, 0.45]); });   // the steps (under the door, behind the arch)
        // ---- the roof deflector (never crushed with the roof) ----
        K.part('deflector', () => {
          const rings = [[2.5, 2.69, 0.98], [2.3, 2.78, 1.07], [0.74, 3.0, 1.12]].map(([x, yt, w]) => [[x, 2.632, -w], [x, yt - 0.05, -w], [x, yt, -w * 0.72], [x, yt, w * 0.72], [x, yt - 0.05, w], [x, 2.632, w]]);
          K.skin(rings, (k, e) => e === 2 ? P : S, S, D);
          K.face([[0.76, 3.002, -0.62], [2.28, 2.787, -0.62], [2.28, 2.787, -0.54], [0.76, 3.002, -0.54]].reverse(), P); K.face([[0.76, 3.002, 0.54], [2.28, 2.787, 0.54], [2.28, 2.787, 0.62], [0.76, 3.002, 0.62]].reverse(), P);   // (two paint lines along it)
          K.deli('krilo', () => {});   // (the garage's wing on its rear edge: mounts.krilo; none stock)
          K.deli('antena', () => {});   // (the garage's aerials on its top: mounts.antena; none stock)
        }, { noCrush: true, hinge: [[2.4, 2.68, -0.9], [2.4, 2.68, 0.9]] });
        // ---- the mirrors on their arms ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(2.56, 2.22, sd * 1.42, { w: 0.07, h: 0.4, d: 0.18, col: B, arm: D, z0: sd * 1.22 }); });   // (the garage's: mounts.ogledala)
        // ---- the side skirts between the axles (a stripe along them) ----
        for (const sd of [-1, 1]) K.part(sd < 0 ? 'skirtL' : 'skirtR', () => {
          K.box(-0.36, 0.38, sd * 1.2, 2.12, 0.74, 0.05, 0, P);
          K.rect(-0.36, 0.86, sd * 1.226, 2.08, 0.12, S, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(-0.36, 0.43, sd * 1.226, 2.08, 0.06, D, { dir: sd < 0 ? '-z' : 'z' });
        });
        K.part('body', () => { for (const sd of [-1, 1]) for (const x of [-1.1, 0.25]) K.box(x, 0.8, sd * 0.83, 0.06, 0.06, 0.74, 0, FRM); });   // (the skirts' brackets: on the frame rail, they stay when a skirt goes)
        // ---- the stacks behind the cab, their heat shields ----
        K.part('body', () => {
          for (const sd of [-1, 1]) {
            K.cyl([0.5, 0.75, sd * 0.98], [0.5, 3.0, sd * 0.98], 0.075, CH, { n: 10, capA: null, capB: [0.04, 0.04, 0.04] });
            K.bar([0.5, 0.75, sd * 0.98], [0.5, 0.75, sd * 0.5], 0.06, CH);                 // (its elbow into the frame)
            K.cyl([0.5, 1.7, sd * 0.98], [0.5, 2.45, sd * 0.98], 0.087, [0.25, 0.25, 0.27], { n: 10, capA: null, capB: null });
            K.box(0.58, 2.2, sd * 0.98, 0.16, 0.05, 0.05, 0, FRM);
          }
        });
        // ---- the bare chassis: the rails, cross members, the coupling plate, the fuel cell and air tanks, the axle, the rear mudguards, the lamps ----
        K.part('body', () => {
          for (const sd of [-1, 1]) K.box(-0.2, 0.62, sd * 0.45, 5.5, 0.28, 0.09, 0, FRM);
          for (const x of [-2.75, -1.55, -0.45, 0.5]) K.box(x, 0.66, 0, 0.1, 0.2, 0.82, 0, FRM);
          K.cyl([-1.8, 0.9, 0], [-1.8, 0.96, 0], 0.62, [0.3, 0.31, 0.33], { n: 10 });            // the coupling plate (fifth wheel)
          K.rect(-2.11, 0.965, 0, 0.62, 0.22, [0.08, 0.08, 0.09], { dir: 'y' });                 // (its slot: from the middle to the rear edge, for the kingpin)
          K.box(-0.62, 0.9, 0, 0.62, 0.38, 0.62, 0, [0.12, 0.12, 0.13]);                          // the fuel cell
          for (const sd of [-1, 1]) K.cyl([0.3, 0.72, sd * 0.75], [-0.9, 0.72, sd * 0.75], 0.11, [0.55, 0.56, 0.58], { n: 8 });   // the air tanks (behind the skirts)
          K.cyl([-2.05, 0.55, -0.85], [-2.05, 0.55, 0.85], 0.1, D, { n: 8 }); K.box(-2.05, 0.38, 0, 0.42, 0.34, 0.42, 0, D);   // the rear axle, its differential
          K.cyl([0.4, 0.62, 0], [-1.85, 0.52, 0], 0.06, D, { n: 6, capA: null, capB: null });     // the drive shaft
          for (const sd of [-1, 1]) K.flare(K.rx, 0.6, 0.65, sd * 0.84, sd * 1.24, B, { a0: 0.25, a1: Math.PI - 0.6 });   // the rear mudguards
          K.box(-2.88, 0.9, 0, 0.08, 0.16, 1.9, 0, FRM);                                         // the lamp bar at the frame's end (on the rails)
        });
        // the tail lamps on the lamp bar, each in its black panel a part of its own (tailL, tailR); the garage's in their place (mounts.zadnje_luci)
        for (const sd of [-1, 1]) K.rect(-2.922, 1.0, sd * 0.72, 0.36, 0.13, B, { dir: '-x', host: sd < 0 ? 'tailL' : 'tailR' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-2.924, 1.0, sd * 0.72, 0.32, 0.1, { host: sd < 0 ? 'tailL' : 'tailR' }); });
        // (the garage's parts with no stock piece: the indicators, the rally lamps, the flaps, the doors' skins, the sun strip, the fuel cap,
        // the calipers: mounts.zmigavci ...)
        for (const id of ['zmigavci', 'relijske_luci', 'lovilci_blata', 'vrata', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti', 'aero', 'hauba', 'streha', 'stresna_zajemalka', 'auspuh', 'prtljaznik', 'crte']) K.deli(id, () => {});
        // ---- the rear bumper bar (a tube across on two brackets, its reflectors) ----
        K.part('bumperR', () => {
          K.cyl([-2.875, 0.72, -1.18], [-2.875, 0.72, 1.18], 0.075, [0.85, 0.12, 0.1], { n: 8 });   // (its back at the frame's end)
          for (const sd of [-1, 1]) { K.box(-2.84, 0.66, sd * 0.45, 0.16, 0.14, 0.1, 0, FRM); K.rect(-2.951, 0.72, sd * 0.95, 0.12, 0.06, [0.75, 0.05, 0.04], { dir: '-x' }); }
        }, { hinge: [[-2.8, 0.72, -0.45], [-2.8, 0.72, 0.45]] });
        // ---- inside (seen once a part is off): the cabin (the seats, the dashboard, the wheel); under the cab the engine, a big turbo-diesel
        //      straight six lengthways between the rails (the intake along its left, the exhaust and the turbo on its right, the gearbox
        //      behind it up to the drive shaft), the intercooler low in the nose before its fan, the radiator behind the grille; under it
        //      all the underside (the garage's view from below). One inner block for the three: 1400, Visoki 1750 (look.budget / budgetHi).
        //      A vehicle drawing this look as its own tractor (the CISTERNA, K.lookOf) gets the plain cabin and the engine only, within the
        //      big vehicles' 1200: its own cabin and underside are its own look's to draw ----
        const own = ['titan', 'avtovoz', 'vetrnica'].includes(K.def.id), hi = K.hi && own;   // (the two rigs that are the TITAN itself with a trailer: all of it, as the TITAN)
        if (own) { const IN = { inner: true, part: 'body' }, DZ = -0.55, SEAT = [0.3, 0.29, 0.28], BLK = [0.06, 0.06, 0.065], LIT = [0.42, 0.47, 0.5], SCR = [0.1, 0.24, 0.3];
          const F = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (a flat face seen from the side `out` points to)
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, IN); };
          // the seats on their boxes down to the floor (1.2); no hidden face: the seats without a bottom, the dashboard without its front and bottom
          for (const z of [DZ, -DZ]) { K.box(2.0, 1.2, z, 0.5, 0.42, 0.55, 0, D, SEAT, true, IN);
            K.plate([[1.8, 1.6, z - 0.275], [1.636, 2.332, z - 0.245], [1.636, 2.332, z + 0.245], [1.8, 1.6, z + 0.275]], 0.1, SEAT, IN); }
          // the dashboard, its face leaning back; on it (dt: up the face 0..1) the driver's dark panel with two lit dials, the middle's screen
          const dt = (t, z, q) => [2.36 + 0.11 * t - 0.958 * q, 1.6 + 0.37 * t + 0.285 * q, z], BK = [-0.958, 0.285, 0];
          const pane = (z, w, t0, t1, q, col) => F([dt(t0, z - w / 2, q), dt(t0, z + w / 2, q), dt(t1, z + w / 2, q), dt(t1, z - w / 2, q)], col, BK);
          F([[2.47, 1.97, -1.1], [2.47, 1.97, 1.1], [2.725, 1.97, 1.1], [2.725, 1.97, -1.1]], D, [0, 1, 0]); pane(0, 2.2, 0, 1, 0, D);
          for (const sd of [-1, 1]) F([[2.36, 1.6, sd * 1.1], [2.725, 1.6, sd * 1.1], [2.725, 1.97, sd * 1.1], [2.47, 1.97, sd * 1.1]], D, [0, 0, sd]);
          pane(DZ, 0.46, 0.34, 0.94, 0.004, BLK); for (const s of [-1, 1]) pane(DZ + s * 0.11, 0.15, 0.46, 0.82, 0.008, LIT);
          pane(0.02, 0.34, 0.36, 0.92, 0.004, SCR);
          // the wheel: a thin rim round its column (from the front only its upper half: the dashboard hides the rest), the spokes, the column
          { const C = [2.31, 2.11, DZ], ax = [0.581, -0.814], at = (i, q, d) => { const a = i / 8 * Math.PI * 2; return [C[0] + Math.sin(a) * 0.814 * q + ax[0] * d, C[1] + Math.sin(a) * 0.581 * q + ax[1] * d, C[2] + Math.cos(a) * q]; };
            for (let i = 0; i < 8; i++) { const q = [at(i, 0.185, 0), at(i + 1, 0.185, 0), at(i + 1, 0.225, 0), at(i, 0.225, 0)]; F(q, BLK, [-0.581, 0.814, 0]); if (i < 4) F(q, BLK, [0.581, -0.814, 0]); }
            F([at(4.2, 0.19, 0.004), at(3.8, 0.19, 0.004), at(0.2, 0.19, 0.004), at(-0.2, 0.19, 0.004)], BLK, [-0.581, 0.814, 0]);
            F([at(4, 0.03, 0.006), at(0, 0.03, 0.006), at(6.1, 0.19, 0.006), at(5.9, 0.19, 0.006)], BLK, [-0.581, 0.814, 0]);
            K.bar(at(0, 0, 0.01), at(0, 0, 0.27), 0.04, BLK, { n: 3, inner: true, part: 'body' }); }
          if (hi) { K.bar([2.28, 1.2, 0.02], [2.18, 1.72, 0.0], 0.022, BLK, { n: 3, inner: true, part: 'body' });   // Visoki: the gear lever, the pedals, the glove box
            for (const dz of [-0.14, 0, 0.14]) F([[2.5, 1.24, DZ + dz - 0.035], [2.5, 1.24, DZ + dz + 0.035], [2.56, 1.38, DZ + dz + 0.035], [2.56, 1.38, DZ + dz - 0.035]], [0.42, 0.42, 0.44], [-0.9, 0.4, 0]);
            pane(0.62, 0.5, 0.12, 0.6, 0.004, [0.2, 0.2, 0.21]); }
        } else { K.seat(2.0, 1.62, -0.55, { w: 0.55, back: 0.75 }); K.seat(2.0, 1.62, 0.55, { w: 0.55, back: 0.75 });   // (the plain cabin: seats, dashboard, wheel)
          K.box(2.55, 1.6, 0, 0.35, 0.35, 2.2, 0, D, null, false, { inner: true, part: 'body' });
          K.cyl([2.42, 1.98, -0.55], [2.32, 2.12, -0.55], 0.22, [0.1, 0.1, 0.11], { n: 8, inner: true, part: 'body' }); }
        { const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({}, IN, x), pipe = { n: 4, capA: null, capB: null };
          const IR = [0.33, 0.34, 0.36], AL = [0.56, 0.57, 0.6], RU = [0.42, 0.28, 0.2], RB = [0.07, 0.07, 0.08], VC = [0.6, 0.12, 0.1], DK = [0.12, 0.12, 0.13], STL = [0.2, 0.2, 0.215];
          const CX = [2.33, 2.14, 1.95, 1.76, 1.57, 1.38];                                   // (the six cylinders, the first at the front)
          // the engine itself (all of it under the module's top: the garage's hidden parts sit on that, between the seats)
          K.box(2.1, 0.42, 0, 0.5, 0.12, 0.32, 0, DK, null, false, IN);                      // the oil pan's sump (deep ahead of the front axle's beam)
          K.box(1.85, 0.54, 0, 1.2, 0.24, 0.46, 0, IR, null, false, IN);                     // the crankcase (shallow over the beam)
          K.box(1.85, 0.78, 0, 1.16, 0.19, 0.4, 0, IR, null, true, IN);                      // the six bores in one block
          K.box(1.85, 0.97, 0, 1.16, 0.09, 0.42, 0, AL, null, true, IN);                     // the head
          K.box(1.85, 1.06, 0, 1.1, 0.065, 0.28, 0, VC, K.shade(VC, 1.2), true, IN);         // the valve cover
          K.cyl([2.36, 1.0, -0.33], [1.35, 1.0, -0.33], 0.055, AL, inn({ n: 5 }));  // the intake: its plenum along the left, six runners
          K.cyl([2.36, 0.93, 0.3], [1.35, 0.93, 0.3], 0.045, RU, inn({ n: 5 }));    // the exhaust: its log along the right, six stubs
          for (const cx of CX) { K.bar([cx, 1.0, -0.33], [cx, 1.0, -0.21], 0.035, AL, inn({ n: 3 })); K.bar([cx, 1.01, 0.21], [cx, 0.93, 0.3], 0.03, RU, inn({ n: 3 })); }
          K.cyl([1.66, 1.0, 0.39], [1.79, 1.0, 0.39], 0.085, RU, inn({ n: 6 }));             // the turbo over the right rail: the turbine (rust) ...
          K.cyl([1.79, 1.0, 0.39], [1.92, 1.0, 0.39], 0.078, AL, inn({ n: 6, capA: null })); // ... and the compressor before it
          K.cyl([1.66, 1.0, 0.39], [1.4, 0.86, 0.31], 0.05, RU, inn(pipe));                  // the down pipe back past the bell housing, down to the pipe between the rails
          K.cyl([1.4, 0.86, 0.31], own ? [1.0, 0.575, 0.3] : [0.71, 0.77, 0.3], 0.05, RU, inn(pipe));
          K.cyl([1.92, 1.0, 0.39], [2.4, 1.0, 0.52], 0.045, AL, inn(pipe));                  // the charge pipes: hot to the intercooler's right end,
          K.cyl([2.4, 1.0, 0.52], [2.6, 0.9, 0.58], 0.045, AL, inn(pipe));
          K.cyl([2.6, 0.9, -0.6], [2.36, 1.0, -0.33], 0.045, AL, inn(pipe));                 // cold from its left end to the plenum
          K.box(2.62, 0.5, 0, 0.07, 0.56, 1.3, 0, AL, null, false, IN);                      // the intercooler (low in the nose, behind the bumper)
          K.rect(2.6555, 0.78, 0, 1.2, 0.48, RB, inn({ dir: 'x' }));                         // (its core)
          K.cyl([2.46, 0.8, 0], [2.51, 0.8, 0], 0.21, DK, inn({ n: 8, capB: [0.2, 0.2, 0.22] }));   // the fan on the engine's front
          K.cyl([2.4, 0.72, -0.31], [2.22, 0.72, -0.31], 0.07, AL, inn({ n: 5 }));  // the alternator (low on the left)
          K.cyl([2.1, 0.56, 0.3], [2.1, 0.74, 0.3], 0.055, [0.82, 0.82, 0.8], inn({ n: 5, capB: null }));   // the oil filter (low on the right)
          // the gearbox behind it: the bell housing, the box, its tail and the flange the stock drive shaft bolts to
          K.cyl([1.27, 0.66, 0], [1.08, 0.66, 0], 0.25, IR, inn({ n: 8, r2: 0.2, capA: null }));
          K.box(0.9, 0.48, 0, 0.38, 0.36, 0.34, 0, [0.44, 0.45, 0.47], null, false, IN);
          K.cyl([0.71, 0.64, 0], [0.46, 0.62, 0], 0.12, [0.44, 0.45, 0.47], inn({ n: 6, capA: null, capB: null, r2: 0.08 }));
          K.cyl([0.46, 0.62, 0], [0.4, 0.62, 0], 0.1, STL, inn({ n: 6 }));
          // the radiator behind the grille (its core), its hoses to the engine: the upper from the thermostat's housing, the lower down to the pump
          K.box(2.68, 1.2, 0, 0.12, 0.7, 1.7, 0, DK, null, true, IN);
          K.rect(2.7405, 1.56, 0, 1.6, 0.6, [0.05, 0.05, 0.06], inn({ dir: 'x' }));
          K.cyl([2.18, 1.15, 0.12], [2.68, 1.21, 0.5], 0.035, RB, inn(pipe));
          K.cyl([2.68, 1.21, -0.5], [2.45, 0.74, -0.2], 0.035, RB, inn(pipe));
          // the tanks before the front wheels: the coolant's on the right, the washer's on the left
          K.box(2.38, 0.95, 0.82, 0.2, 0.2, 0.3, 0, [0.8, 0.82, 0.78], null, false, IN);
          K.box(2.38, 0.9, -0.85, 0.18, 0.24, 0.28, 0, [0.3, 0.44, 0.68], null, false, IN);
          // the garage's hidden parts on the module's top between the seats (mounts): the stock battery and the stock air filter's drum in
          // their places (an option fitted takes the place); the turbo and the chip none stock there (the engine's own turbo is above)
          K.deli('akumulator', () => { K.box(1.35, 1.2, 0.15, 0.2, 0.16, 0.13, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, IN);
            if (hi) for (const [dx, c] of [[-0.06, [0.6, 0.12, 0.1]], [0.06, [0.14, 0.14, 0.16]]]) K.box(1.35 + dx, 1.36, 0.15, 0.03, 0.02, 0.03, 0, c, null, true, IN); });
          K.deli('filter_zraka', () => { K.cyl([1.47, 1.285, -0.14], [1.73, 1.285, -0.14], 0.075, DK, inn({ n: 6, capA: [0.62, 0.63, 0.66], capB: [0.62, 0.63, 0.66] }));
            if (hi) K.cyl([1.73, 1.285, -0.14], [1.76, 1.285, -0.14], 0.04, RB, inn({ n: 6 })); });
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          if (hi || !own) { for (const sd of [-1, 1]) K.box(1.9, 0.64, sd * 0.33, 0.12, 0.07, 0.2, 0, FRM, null, false, IN);   // the engine's mounts on the rails
            K.box(1.85, 1.035, -0.245, 1.1, 0.03, 0.07, 0, IR, K.shade(IR, 1.2), true, IN);        // the fuel rail over the runners (under the filter's place)
            K.box(2.1, 1.06, 0.13, 0.16, 0.152, 0.2, 0, AL, K.shade(AL, 1.15), true, IN); }        // the thermostat's housing on the head's front right (up to the turbo's place)
          if (hi) {   // Visoki: the small things on it
            K.bar([2.38, 1.08, -0.17], [1.32, 1.08, -0.17], 0.014, RB, inn({ n: 3 }));           // the loom along the valve cover
            K.cyl([2.3, 1.125, 0.08], [2.3, 1.15, 0.08], 0.035, [0.85, 0.7, 0.12], inn({ n: 6, capA: null }));   // the oil filler's cap
            K.bar([2.04, 0.8, -0.235], [2.08, 1.12, -0.26], 0.008, [0.85, 0.7, 0.12], inn({ n: 3 }));           // the dipstick
            for (const x of [1.62, 1.74]) K.cyl([x, 0.58, -0.31], [x, 0.76, -0.31], 0.045, [0.75, 0.76, 0.78], inn({ n: 5, capB: null }));   // the two fuel filters
            K.box(2.1, 0.74, -0.3, 0.14, 0.14, 0.12, 0, IR, AL, false, IN);                                     // the brakes' air compressor
            K.cyl([1.48, 0.68, -0.29], [1.27, 0.68, -0.29], 0.055, IR, inn({ n: 5, capB: null }));             // the starter at the bell housing
            K.box(0.9, 0.84, 0, 0.12, 0.07, 0.1, 0, IR, null, true, IN);                                        // the gearbox's shift tower
          }
        }
        // ---- the underside (the garage's view from below; all of it the 'dno' range of the body's INNER block, so the outer shell and
        //      its budget are as they were; never crushed; nothing below the differential's 0.38, so the ground clearance stays the
        //      front lip's). A truck's: the cab's floor and the front module's liners (the module is open below), the guard plate under
        //      the engine's sump (the engine, the bell housing and the gearbox above are the ones drawn before, seen from below too),
        //      the front beam axle with its perches (the garage's springs and dampers stand on them), radius rods and tie rod, the rear
        //      axle's trailing arms, V stay and cover, the brake chambers at the four wheels, the exhaust: from the turbo's down pipe
        //      the pipe between the rails, the silencer under the right air tank, the pipes up into the two stacks' elbows. Visoki: the
        //      rods' hangers under the rails, the brake lines along the rails, the steering box and drag link, the king pins, the guard's
        //      folds ----
        if (own) { const PAN = [0.075, 0.075, 0.08], STL = [0.2, 0.2, 0.215], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // (a flat face seen from the side `out` points to)
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          K.part('body', () => {
            // the cab's floor over the engine and the front module's walls from inside (the module's loft has no floor)
            fc([[0.71, 1.15, -1.19], [2.6, 1.15, -1.19], [2.6, 1.15, 1.19], [0.71, 1.15, 1.19]], PAN, [0, -1, 0]);
            fc([[2.6, 0.4, -1.19], [2.6, 1.15, -1.19], [2.6, 1.15, 1.19], [2.6, 0.4, 1.19]], PAN, [-1, 0, 0]);
            for (const sd of [-1, 1]) for (const [x0, x1] of [[0.71, 1.04], [2.26, 2.6]]) fc([[x0, 0.42, sd * 1.19], [x1, 0.42, sd * 1.19], [x1, 1.15, sd * 1.19], [x0, 1.15, sd * 1.19]], PAN, [0, 0, -sd]);
            // the guard plate under the sump and the intercooler
            fc([[1.84, 0.41, -0.38], [2.62, 0.4, -0.38], [2.62, 0.4, 0.38], [1.84, 0.41, 0.38]], STL, [0, -1, 0]);
            // the front beam axle (dropped between the rails, under the crankcase), its ends, the spring perches, the tie rod, the radius rods (Visoki: their hangers)
            K.box(1.65, 0.42, 0, 0.1, 0.09, 1.12, 0, STL);
            for (const sd of [-1, 1]) { K.box(1.65, 0.48, sd * 0.71, 0.1, 0.09, 0.3, 0, STL); K.box(1.65, 0.53, sd * 0.5, 0.22, 0.06, 0.14, 0, STL);
              if (hi) K.box(2.2, 0.5, sd * 0.45, 0.1, 0.12, 0.08, 0, STL); K.bar([2.16, 0.56, sd * 0.45], [1.7, 0.5, sd * 0.45], 0.028, STL, { n: 4 }); }
            K.bar([1.47, 0.5, -0.82], [1.47, 0.5, 0.82], 0.02, STL, { n: hi ? 4 : 3 });
            // the rear axle: the trailing arms from under the rails (Visoki: their hangers), the V stay to the differential, its rear cover
            for (const sd of [-1, 1]) { if (hi) K.box(-1.25, 0.46, sd * 0.45, 0.1, 0.16, 0.08, 0, STL); K.bar([-1.25, 0.5, sd * 0.45], [-2.0, 0.47, sd * 0.56], 0.03, STL, { n: 4 });
              K.bar([-1.55, 0.74, sd * 0.36], [-2.02, 0.74, sd * 0.05], 0.025, STL, { n: hi ? 4 : 3 }); }
            K.cyl([-2.26, 0.55, 0], [-2.33, 0.55, 0], 0.16, ALU2, { n: 8, capA: null, r2: 0.1 });
            // the brake chambers at the four wheels (Visoki: their lines along the rails)
            for (const sd of [-1, 1]) { K.cyl([1.52, 0.6, sd * 0.68], [1.38, 0.62, sd * 0.68], 0.075, ALU2, { n: hi ? 5 : 4 }); K.cyl([-1.86, 0.62, sd * 0.68], [-1.68, 0.64, sd * 0.68], 0.085, ALU2, { n: hi ? 5 : 4 }); }
            // the exhaust: from the down pipe back between the rails, round into the silencer's rear end (under the right air tank,
            // behind the skirt), out of its front end and up into the right stack's elbow, across under the gearbox's tail to the left one
            K.bar([1.0, 0.575, 0.3], [-0.36, 0.575, 0.3], 0.042, EXH, { n: 4 });
            K.bar([-0.36, 0.575, 0.3], [-0.48, 0.52, 0.56], 0.042, EXH, { n: 4 }); K.bar([-0.48, 0.52, 0.56], [-0.3, 0.5, 0.75], 0.042, EXH, { n: 4 });
            K.cyl([-0.3, 0.5, 0.75], [0.34, 0.5, 0.75], 0.105, EXH, { n: 8 });
            K.bar([0.34, 0.5, 0.75], [0.5, 0.47, 0.75], 0.04, EXH, { n: 4 }); K.bar([0.5, 0.47, 0.79], [0.5, 0.47, -0.79], 0.04, EXH, { n: 4 });
            for (const sd of [-1, 1]) K.bar([0.5, 0.47, sd * 0.75], [0.5, 0.7, sd * 0.75], 0.04, EXH, { n: 4 });
            if (hi) {
              for (const sd of [-1, 1]) { K.bar([-1.72, 0.6, sd * 0.39], [1.45, 0.6, sd * 0.39], 0.008, CU, { n: 3 }); K.bar([1.45, 0.6, sd * 0.39], [1.44, 0.6, sd * 0.62], 0.008, CU, { n: 3 });   // the brake lines along the rails, out to the chambers
                K.bar([-1.72, 0.6, sd * 0.39], [-1.72, 0.63, sd * 0.6], 0.008, CU, { n: 3 }); }
              K.box(2.3, 0.66, -0.56, 0.2, 0.2, 0.12, 0, ALU2); K.bar([2.3, 0.7, -0.63], [2.3, 0.54, -0.64], 0.018, STL, { n: 3 }); K.bar([2.3, 0.54, -0.64], [1.72, 0.54, -0.8], 0.016, STL, { n: 3 });   // the steering box on the left rail, its arm, the drag link
              for (const sd of [-1, 1]) { K.bar([1.65, 0.44, sd * 0.83], [1.65, 0.62, sd * 0.83], 0.035, STL, { n: 5 });   // the king pins, the guard's folded edges
                fc([[1.84, 0.41, sd * 0.38], [2.62, 0.4, sd * 0.38], [2.62, 0.46, sd * 0.4], [1.84, 0.47, sd * 0.4]], STL, [0, 0, sd]); }
            }
          }, { sub: 'dno', noCrush: true, inner: true }); }
      },
    },
  });
})();
