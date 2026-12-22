/* Vehicle 'kamen' — KAMEN PUŠČAVA: a desert rally-raid truck with a bonneted cab. Signature features: 1) a bonnet in front of the cab
   over the engine, 2) huge single tyres on tall arches, 3) spare wheels on the flanks behind the cab, 4) a boxy service body with a roof
   hatch, 5) a grille guard and roof lamps. L 6.30 W 2.50 H 3.30, wheelbase 4.20, overhangs F 1.15 R 0.95 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the rectangular lamp in the wing's front (u out from the car's middle, v up; metres round z 0.96,
  // y 1.36): every option takes this outline, in the lamp's black frame
  const LAMP = [[-0.17, -0.075], [0.17, -0.075], [0.17, 0.075], [-0.17, 0.075]];
  VEHICLE_DEFS.push({
    id: 'kamen', name: 'KAMEN PUŠČAVA', cat: 'tovornjaki', ord: 2, drive: 'AWD',
    desc: 'Puščavski relijski tovornjak s kabino za motorjem, velikimi kolesi in rezervnimi kolesi.',
    phys: { mass: 7000, a: 2, b: 2.2, kI: 1.75, kw: 800, redline: 2600, idle: 600, gears: [6, 4.7, 3.7, 2.95, 2.4, 1.95, 1.6, 1.33, 1.13, 1], final: 4.31, rw: 0.65, cDrag: 0.95, len: 6.3, wid: 2.5, steerMax: 0.55,
      tracK: 0.5, brakeK: 0.6, spinK: 0.5, loose: 1.3, looseDrag: 0.4, landV: 22, landK: 0.5, dmgK: 0.55, sway: 1.8 },
    arc: { amax: 1.4, kv: 1.8, rmin: 8 },
    csp: { bx: 0.12, coast: -0.07, thr: -0.015, liftP: 0, pwr: 0.03, out: 1.1, turn: 0.7, w: 0.9, tv: 1.25 },   // (the AWD layer: steady, straightens quickly; its own bx, coast, thr, pwr, out, turn, w, tv)
    stats: { power: 10, grip: 1, weight: 1, drift: 10 },
    price: 70000, pk: 'open', field: ['kamen'], fieldN: 5, fill: ['miska', 'kolibri'],   // (5 of its own: its field and 40 of its pieces in view within the phone's budget; a bigger race: the rest these two, about its pace)
    snd: { kind: 'diesel', hz: 0.85, turbo: 0.7, loud: 1.3 },
    expect: { t100: [6.01, 7.06], vmax: [135, 143], latG: [1.79, 1.89], d100: [33.7, 37.3] },
    partNames: { spareL: 'spare wheel', spareR: 'spare wheel', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamps', tailR: 'right tail lamps', wiperFront: 'windscreen wipers' },
    parts: { set: 'truck', ht: 3.3, y0: 0.75,
      extra: {
        hood: { lx: 0.7, y: 1.48, h: 0.35 },                                         // (the tilting front: the bonnet with its wings; h: it lies 1.02 m tall)
        // (the spare wheels: Core's spare, they wobble from 50 % of the damage and come off at 80 %, docs/deli.md »Rezervno kolo«)
        spareL: { z: 2, th: 0.62, m: 12, r: 0.6, h: 0.4, lx: -0.356, lz: -0.928, y: 1.88, spare: 1 },
        spareR: { z: 3, th: 0.62, m: 12, r: 0.6, h: 0.4, lx: -0.356, lz: 0.928, y: 1.88, spare: 1 },
        // (as KOLIBRI's: the head lamps with their black frames parts of their own, mounted on the tilting front (they go with it, turn with
        // it); a hit on their corner knocks one out. Each lamp cluster at the back (the tail lamp, the indicator, their black panel) likewise;
        // the two wipers one part)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.937, lz: -0.768, y: 1.36, on: 'hood' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.937, lz: 0.768, y: 1.36, on: 'hood' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.22, h: 0.05, lx: -0.986, lz: -0.584, y: 1.62 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.22, h: 0.05, lx: -0.986, lz: 0.584, y: 1.62 },
        wiperFront: { z: 0, th: 0.65, m: 0.6, r: 0.5, h: 0.03, lx: 0.379, lz: -0.056, y: 2.27 },
      },
      // (where the look has them: the bumper with its grille guard, the cab's doors and its mirrors on the A-pillars; a lost one flies off
      // from there)
      over: { bumperF: { y: 1.36 }, bumperR: { y: 0.91 }, doorL: { lx: 0.204, y: 2.07 }, doorR: { lx: 0.204, y: 2.07 }, mirrorL: { lx: 0.37, y: 2.45 }, mirrorR: { lx: 0.37, y: 2.45 } },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the cab roof's rear edge, over the gap to the service body (in the
    // body: none stock); the head lamps in the place of the rectangular lamps (every option in their outline, LAMP, in their black frames),
    // in the lamps' parts; the rims
    mounts: {
      krilo: { x: -0.34, w: 0.95, part: 'body', s: 1.5, front: -0.15 },
      zarometi: { x: 2.952, y0: 1.36, lean: 0, zc: 0.96, yc: 1.36, s: 0.75, hosts: ['headL', 'headR'], shape: LAMP, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (sklop 2 · spredaj) no kit (a truck's steel bumper) and no bonnet's top (the tilting front is lofts of its own); the grille in the
      // bonnet's mouth (in place of its slats, behind the guard), the indicators in place of the stock ones under the lamps and in the
      // tail's clusters, behind the doors; the rally lamps on the bumper, over the grille, in its mouth, on the roof's bar (in place of the
      // four stock spots), a pod on the guard
      maska: { x: 3.033, y0: 1.55, lean: 0, yc: 1.55, w: 1.24, h: 0.6, comb: 2.6, part: 'hood' },
      zmigavci: { front: { x: 2.952, y: 1.2, z: 0.98, w: 0.2, h: 0.07, part: 'hood' }, side: { x: 1.2, y: 1.9, z: 1.17, host: 'body' },
        rear: { x: -3.108, y: 1.5, z: 0.73, part: 'body' } },
      relijske_luci: { bumper: [3.114, 1.0, 0.75], nose: [3.033, 1.95], intake: [3.033, 1.55, 1.24, 0.6], roof: [0.86, 0.6], pod: [3.1, 1.9, 1.52, 0.6], foot: 1.14, part: 'bumperF' },
      // (sklop 2 · zadaj) the tail lamps in place of the stock ones in their black panels; no exhaust of the garage's (the stock pipes under
      // the frame) and no boot; the tow points in place of the hooks and the hitch; the flaps in place of the stock ones behind the wheels
      zadnje_luci: { x: -3.085, zc: 0.73, yc: 1.68, w: 0.14, h: 0.3, s: 0.9, shape: [[-0.08, -0.09], [0.08, -0.09], [0.08, 0.09], [-0.08, 0.09]], hosts: ['tailL', 'tailR'] },
      vlecne_kljuke: { f: [3.12, 0.93, 0.42], r: [-3.13, 0.9, 0.3] },
      lovilci_blata: { x: [1.24, -2.98], z: [0.82, 1.24], y: [1.42, 0.32], part: 'body' },
      // (sklop 2 · streha) the cab's roof: the sunroof between the wing and the lamps' bar, the scoop ahead of it, the aerials; no louvres
      // (the cab's rear wall behind the box)
      streha: { x0: -0.1, x1: 0.75, xf: 0.6, xr: 0.1, back: -0.38, part: 'body' },
      stresna_zajemalka: { x: 0.7, z: 0, back: -0.1, part: 'body' },
      antena: { x: 0.15, z: 0.62, fin: [0.05, 0], front: [0.62, 0.66], whip: 0.45, part: 'body' },
      // (sklop 2 · bok) the car's mirrors against the door's glass (in place of the big stock ones on their arms), the doors (no glass of the garage's: the stock ones' in the loft), the brakes, the nuts
      ogledala: { x: 1.16, y: 2.4, z: 1.245, w: 0.07, h: 0.12, d: 0.18, z0: 1.17 },
      vrata: { x: [0.06, 1.12], y: [1.37, 2.2], handle: [0.2, 2.04, 1.176, 0.18, 0.04], win: null, rub: 1.42, crease: [1.42, 1.46] },
      zavore: { s: 1 }, matice: { k: 8, r: 0.2 },
      // (sklop 3 · barve) the stripes over the cab's roof; the decals on the cab's sides round the door's number, over the band, and on the
      // roof; the sun strip across the windscreen's top; the fuel cap on the right tank; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.3, 0.5], x: [[-0.3, 0.95]], dy: 1.2, sx: [-0.36, 1.2] },
      nalepke: { side: [[0.1, 0.34], [0.9, 1.1], [-0.36, -0.05]], y: [1.75, 2.15], hood: { x: [-0.25, 0.55], z: [0.3, 0.7] }, roof: { x: [-0.3, 0.7] } },
      soncni_pas: { x: [0.98, 1.03] }, zamasek: { x: -0.7, y: 0.98, z: 0.93, r: 0.05 },
      celjusti: { r: [0.15, 0.27], a: [70, 125] },
      // (sklop 3 · skriti deli) the six under the bonnet: the filter and the battery on its top, the turbo in place of the stock one by the
      // block, the control box on its top; the springs and the dampers between the axles and the frame, the bars on it
      filter_zraka: { x: 1.6, y: 1.66, z: -0.25 }, akumulator: { x: 1.4, y: 1.72, z: 0.25 }, turbo: { x: 2.25, y: 1.55, z: 0.43, twin: [-0.12, 0.02], ic: [2.95, 1.5, 0] }, cip: { x: 2.3, y: 1.72, z: -0.1 },
      vzmeti: { in: 0.55, top: 1.16, seat: 0.72 }, amortizerji: { in: 0.55, top: 1.1 }, stabilizatorji: { in: 0.5, floor: 0.94 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): four lofts and the running gear. The cab (its doors with their glass, the
    // windscreen, the roof with its lamp bar); the tilting front ('hood': the bonnet over the engine with the grille, and the wings over the
    // front wheels with their tall arches, one piece as on a desert truck); the service body behind (a box narrower than the cab, its roof
    // hatch and rails, its lockers under the sand ladders, the rear door and the ladder at the back) with a spare wheel standing on each
    // flank in front of it; the frame, the axles, the tanks and the steps under it all; the steel bumper with the grille guard, the rear
    // bumper bar. The livery: the paint, a stripe band along the sides and round the back, the cab's roof and two bonnet stripes in the
    // stripe colour; the start number on the box's roof, on both doors and on the rear door
    look: {
      budget: { inner: 1900 }, budgetHi: { inner: 2300 },   // (its cab's fittings: the dials, the wheel, the buckets, the doors' cards, and the engine's bay: the inner block over the big ones' 1200; drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 6.3, wid: 2.5, roofY: 3.05,
        //       x     w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-0.38, 1.17, 1.3, 2.2, 1.08, 2.99, 0.06, 'r', 0.06],    // the cab's rear wall (the box hides it)
          [0.97, 1.17, 1.3, 2.2, 1.08, 2.99, 0.06, 'gf', 0.06],         // the roof's front edge: the windscreen, raked a little
          [1.19, 1.17, 1.3, 2.2, 1.1, 2.22, 0.03, 'b', 0.06],           // its base: the cowl over the bonnet's end
          [1.25, 1.15, 1.3, 2.16, 1.1, 2.18, 0.02, 'b', 0.06]],         // the cab's front face beside the bonnet (the bulkhead once it is off)
        eye: { x: 0.5, y: 2.5, near: 0.25, tilt: 0.1, style: 'closed' },      // (high up behind the windscreen, the bonnet's front over the dashboard)
        decalX: -2.3, decalY: 2.8, decalRz: 0, decalS: 1.15,               // (the start number on the box's flat roof, behind the hatch)
        crush: { x0: -0.3, x1: 1.12, z: 1.06 }, cage: true },              // (only the cab's roof crushes; a rally truck's roll cage)
      wheels: { style: 'knob', w: 0.42, rimK: 0.48, rim: [0.8, 0.8, 0.78], gap: 0.1 },
      regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, D = [0.15, 0.15, 0.16], FRM = [0.19, 0.19, 0.2], STL = [0.34, 0.35, 0.37];
        const AL = [0.62, 0.63, 0.62], RED = K.rgb(0xd8261c), PD = K.shade(P, 0.8);
        const side = (sd) => sd < 0 ? '-z' : 'z';
        // ---- the cab: the doors (side and window) in their parts, glass in the door and the windscreen; the roof's crown in the stripe ----
        const XD0 = 0.06, XD1 = 1.12;   // (the door's rear and front edges)
        const C = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return D;
          const door = at.x > XD0 && at.x < XD1;
          if (kind === 'gf' && e >= 3 && e <= 5) return G;
          if (e === 2 || e === 6) return door ? G : P;
          if (e === 4 && kind === 'r') return S;
          return P;
        }, { caps: { front: { col: P, low: 'body', high: 'body', cut: 0 }, rear: { col: K.shade(P, 0.7), low: 'body', high: 'body', cut: 0 } },
          regions: ['L', 'R'].map(sd => ({ part: 'door' + sd, x: [XD0, XD1], bands: ['side', 'window'], side: sd })) });
        const CD = C.decal;
        CD.band([[XD0, 0], [XD1, 0], [XD1, 0.05], [XD0, 0.05]], B, null, 0.008);                 // the door window's frame: under it, over it, its ends
        CD.band([[XD0, 0.93], [XD1, 0.93], [XD1, 1], [XD0, 1]], B, null, 0.008);
        CD.band([[XD0, 0], [XD0 + 0.07, 0], [XD0 + 0.07, 1], [XD0, 1]], B, null, 0.009);
        CD.band([[XD1 - 0.05, 0], [XD1, 0], [XD1, 1], [XD1 - 0.05, 1]], B, null, 0.009);
        CD.side([[XD0 - 0.008, 1.37], [XD0 + 0.008, 1.37], [XD0 + 0.008, 2.2], [XD0 - 0.008, 2.2]], D, null, 0.009);   // the door's rear shut line
        CD.side([[-0.4, 1.5], [1.25, 1.5], [1.25, 1.66], [-0.4, 1.66]], S, null, 0.008);       // the livery: the stripe band along the side (the wing, the cab, the box)
        CD.side([[-0.4, 1.69], [1.25, 1.69], [1.25, 1.71], [-0.4, 1.71]], S, null, 0.008);
        for (const sd of [-1, 1]) {
          const dr = sd < 0 ? 'doorL' : 'doorR';
          K.rect(0.2, 2.04, sd * 1.176, 0.18, 0.04, B, { dir: side(sd), host: dr });               // the handle (at the door's rear edge)
          K.number(0.62, 1.95, sd * 1.178, 0.4, { dir: side(sd), w: 0.54, host: dr });           // the number on the door (over the band)
          K.hinge(dr, [XD1, 1.35, sd * 1.17], [XD1, 2.9, sd * 1.17]);
          K.bar([-0.37, 1.55, sd * 1.19], [-0.37, 2.45, sd * 1.19], 0.018, CH, { n: 4, part: 'body' });   // the grab handle behind the door
        }
        for (const z of [-0.5, 0.36]) K.bar([1.2, 2.245, z - 0.36], [1.186, 2.3, z + 0.36], 0.012, B, { n: 4, part: 'wiperFront' });   // the wipers (parked along the windscreen's base)
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.16, 2.5, sd * 1.43, { w: 0.07, h: 0.42, d: 0.2, col: B, arm: D, z0: sd * 1.18 }); });   // the big mirrors on their arms (the garage's: mounts.ogledala)
        // ---- the roof lamps: four round spot lamps on a bar over the windscreen (never crushed with the roof) ----
        K.part('body', () => K.deli('relijske_luci', () => {   // (the garage's rally lamps in their place: mounts.relijske_luci)
          K.box(0.86, 3.02, 0, 0.14, 0.07, 1.74, 0, D);
          for (const z of [-0.66, -0.22, 0.22, 0.66]) {
            K.cyl([0.8, 3.18, z], [0.96, 3.18, z], 0.1, D, { n: 6, capB: null });
            K.discX(0.955, 3.18, z, 0.082, 6, K.lampHead, 1);
          }
        }), { noCrush: true });
        K.part('body', () => { for (const id of ['krilo', 'streha', 'stresna_zajemalka', 'antena']) K.deli(id, () => {}); });   // (the garage's wing on the cab roof's rear edge, the sunroof, the scoop, the aerials: mounts.krilo ...; none stock)
        for (const id of ['vrata', 'crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});   // (stock: none)
        let zm = 0, vk = 0, lb = 0;   // (the garage's indicators, tow points, flaps fitted: the stock ones elsewhere left out too)
        // ---- the tilting front ('hood'): the wings over the front wheels (the loft cuts their tall arches, its tubs over the tyres), the
        //      bonnet over the engine with its grille, the head lamps in the wings' fronts, the black arch flares ----
        K.part('hood', () => {
          const WG = K.loft(K.secs([[1.22, 1.22, 1.08, 1.6, 1.17, 1.66, 0.005, 'b', 0.08], [2.66, 1.22, 1.08, 1.6, 1.17, 1.66, 0.005, 'b', 0.08],
            [2.95, 1.17, 1.16, 1.48, 1.1, 1.55, 0.005, 'b', 0.08]]),
            (k, e, kind, at) => at.end ? P : e === 0 || e === 8 ? (at.arch ? B : D) : P, { lining: false, floor: false, arches: [{ x: K.fx }] });
          for (const sd of [-1, 1]) {   // the stripe band on the wing's flat side over the arch, up to its belt (2.66: its taper to the nose, the belt falling to 1.48)
            const zw = (x) => sd * (1.22 - 0.05 * Math.max(0, x - 2.66) / 0.29 + 0.008), f = (q) => { const r = q.map(([x, y]) => [x, y, zw(x)]); K.face(sd > 0 ? r : r.reverse(), S); };
            f([[1.22, 1.5], [2.66, 1.5], [2.66, 1.6], [1.22, 1.6]]); f([[2.66, 1.5], [2.902, 1.5], [2.66, 1.6]]); }
          const BN = K.loft(K.secs([[1.22, 0.8, 1.45, 1.97, 0.74, 2.06, 0.03, 'b', 0.05], [2.86, 0.8, 1.4, 1.95, 0.74, 2.03, 0.03, 'b', 0.05],
            [3.03, 0.75, 1.2, 1.85, 0.66, 1.91, 0.01, 'b', 0.05]]),
            (k, e) => e === 0 || e === 8 ? null : P, { lining: false, floor: false, arches: false });   // (its bottom tuck inside the wings: none)
          for (const sd of [-1, 1]) BN.decal.top([[1.26, sd * 0.1], [2.98, sd * 0.1], [2.98, sd * 0.24], [1.26, sd * 0.24]], S, 0.008);   // the two bonnet stripes
          K.deli('maska', () => K.grille(3.033, 1.55, 0, 1.24, 0.6, { slats: 6, slatCol: [0.3, 0.31, 0.33], frame: D, frameH: 0.03 }));   // (the garage's grille in its place: mounts.maska)
          for (const sd of [-1, 1]) { K.rect(2.6, 1.82, sd * 0.806, 0.46, 0.15, B, { dir: side(sd) }); for (const y of [1.79, 1.85]) K.rect(2.6, y, sd * 0.809, 0.44, 0.012, [0.3, 0.31, 0.33], { dir: side(sd) }); }   // the louvres in the bonnet's sides
          zm = K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.952, 1.2, sd * 0.98, 0.2, 0.07, K.rgb(0xf29a1a), { dir: 'x' }); });   // the indicators under the head lamps (the garage's in their place: mounts.zmigavci)
          for (const sd of [-1, 1]) {
            K.flare(K.fx, 0.75, 0.86, sd * 1.19, sd * 1.26, B, { a0: 0.72, a1: Math.PI - 0.72, n: 5 });
          }
        }, { hinge: [[2.95, 1.15, -1.0], [2.95, 1.15, 1.0]] });
        // the head lamps in the wings' fronts, each with its black frame flat on the wing's face: parts of their own on the tilting front
        // (headL, headR); the garage's in their place, in the frame (K.deli, mounts.zarometi)
        for (const sd of [-1, 1]) K.rect(2.952, 1.36, sd * 0.96, 0.364, 0.174, B, { host: sd < 0 ? 'headL' : 'headR' });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.955, 1.36, sd * 0.96, 0.07, { shape: 'rect', w: 0.34, h: 0.15, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        // (the mud flaps behind the front wheels hang from the cab's floor, not from the tilting front: they stay when it goes)
        lb = K.deli('lovilci_blata', () => { for (const sd of [-1, 1]) for (const dx of [-1, 1]) K.rect(1.24 + dx * 0.01, 0.86, sd * 1.02, 0.38, 0.88, B, { dir: dx < 0 ? '-x' : 'x', part: 'body' }); });   // (the garage's in their place: mounts.lovilci_blata)
        // ---- the steel bumper with the grille guard over the grille and the lamps, the towing hooks ----
        K.part('bumperF', () => {
          K.box(3.01, 0.86, 0, 0.22, 0.28, 2.36, 0, STL, D);
          vk = K.deli('vlecne_kljuke', () => { for (const sd of [-1, 1]) K.box(3.11, 0.93, sd * 0.42, 0.1, 0.1, 0.07, 0, RED); });   // the hooks (the garage's tow points in their place: mounts.vlecne_kljuke)
          const GG = [0.5, 0.51, 0.53];   // (the guard's tubes: light steel against the black grille)
          for (const z of [-0.74, -0.3, 0.3, 0.74]) K.bar([3.1, 1.12, z], [3.1, 1.9, z], 0.035, GG, { n: 4 });
          K.bar([3.1, 1.9, -0.76], [3.1, 1.9, 0.76], 0.035, GG, { n: 4 });
          K.bar([3.1, 1.5, -0.76], [3.1, 1.5, 0.76], 0.035, GG, { n: 4 });
          for (const sd of [-1, 1]) K.bar([3.1, 1.5, sd * 0.74], [3.0, 1.45, sd * 1.16], 0.035, GG, { n: 4 });
        }, { hinge: [[2.92, 0.9, -1.0], [2.92, 0.9, 1.0]] });
        // ---- the service body: a box narrower than the cab (the spare wheels stand on its flanks), its roof hatch, the lockers on its sides,
        //      the rear door, the tail lamps, the ladder ----
        const BX = K.loft(K.secs([[-3.1, 0.9, 1.42, 2.73, 0.88, 2.79, 0.01, 'b', 0.06], [-0.48, 0.9, 1.42, 2.73, 0.88, 2.79, 0.01, 'b', 0.06]]),
          (k, e, kind, at) => at.end ? P : e === 0 || e === 8 ? D : e === 2 || e === 6 ? S : P,
          { caps: { front: { col: P, low: 'body', high: 'body', cut: 0 }, rear: { col: P, low: 'body', high: 'body', cut: 0 } }, arches: false, lining: false, floor: false });
        const XD = BX.decal;
        XD.side([[-3.1, 1.5], [-0.48, 1.5], [-0.48, 1.66], [-3.1, 1.66]], S, null, 0.008);     // the stripe band (as the cab's)
        XD.side([[-3.1, 1.69], [-0.48, 1.69], [-0.48, 1.71], [-3.1, 1.71]], S, null, 0.008);
        XD.side([[-2.98, 1.8], [-1.9, 1.8], [-1.9, 2.62], [-2.98, 2.62]], PD, null, 0.006);     // the lockers behind the spare wheel
        XD.side([[-2.45, 1.8], [-2.43, 1.8], [-2.43, 2.62], [-2.45, 2.62]], D, null, 0.009);
        for (const sd of [-1, 1]) for (const x of [-2.6, -2.12]) K.rect(x, 1.92, sd * 0.915, 0.12, 0.035, B, { dir: side(sd) });
        for (const sd of [-1, 1]) {   // the sand ladders strapped over the lockers (holes in them, two straps)
          K.box(-2.44, 2.24, sd * 0.925, 1.0, 0.3, 0.03, 0, K.rgb(0xf08a1c));
          for (let i = 0; i < 4; i++) K.rect(-2.8 + i * 0.24, 2.39, sd * 0.942, 0.14, 0.12, [0.45, 0.22, 0.04], { dir: side(sd) });
          for (const x of [-2.78, -2.1]) K.rect(x, 2.39, sd * 0.944, 0.05, 0.34, B, { dir: side(sd) });
        }
        K.box(-1.2, 2.795, 0, 0.86, 0.05, 0.86, 0, D);                                           // the roof hatch: its frame, the lid
        K.box(-1.2, 2.84, 0, 0.74, 0.045, 0.74, 0, STL);
        for (const sd of [-1, 1]) K.bar([-3.0, 2.83, sd * 0.8], [-1.75, 2.83, sd * 0.8], 0.022, D, { n: 4 });   // the roof rails behind the hatch
        K.rect(-3.103, 1.58, 0, 1.8, 0.16, S, { dir: '-x' }); K.rect(-3.103, 1.7, 0, 1.8, 0.02, S, { dir: '-x' });   // the band round the back
        K.rect(-3.103, 2.765, 0, 1.8, 0.03, S, { dir: '-x' });                                    // (the box's top edge framed in the stripe)
        K.rect(-3.104, 2.22, 0, 1.0, 0.96, PD, { dir: '-x' });                                    // the rear door (two leaves), the number on it
        K.rect(-3.106, 2.22, 0, 0.012, 0.96, D, { dir: '-x' });
        K.number(-3.108, 2.44, 0.27, 0.32, { dir: '-x', w: 0.42 });
        for (const sd of [-1, 1]) { const h = { host: sd < 0 ? 'tailL' : 'tailR' };   // the lamp clusters in the band: the tail lamp over the indicator (each a part of its own)
          K.rect(-3.105, 1.62, sd * 0.73, 0.22, 0.38, B, { dir: '-x', host: h.host });
          if (!zm) K.rect(-3.108, 1.5, sd * 0.73, 0.16, 0.07, K.rgb(0xf29a1a), { dir: '-x', host: h.host });
        }
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-3.107, 1.68, sd * 0.73, 0.16, 0.18, { host: sd < 0 ? 'tailL' : 'tailR' }); });   // (the garage's in their place: mounts.zadnje_luci)
        for (const z of [0.5, 0.78]) K.bar([-3.15, 0.98, z], [-3.15, 2.81, z], 0.02, D, { n: 4 });   // the ladder up to the roof (its rungs facing back)
        for (let i = 0; i < 5; i++) K.rect(-3.152, 1.2 + i * 0.35, 0.64, 0.28, 0.03, D, { dir: '-x' });
        // ---- the spare wheels standing on the flanks behind the cab (a rival's detail of the wheel: its rim's face the road wheels' colour),
        //      each clamped at its hub (never dented) ----
        for (const sd of [-1, 1]) K.part(sd < 0 ? 'spareL' : 'spareR', () => {
          K.tyre(-1.12, 1.88, sd * 1.08, { axis: 'z', face: sd, w: 0.38 });
          K.cyl([-1.12, 1.88, sd * 1.26], [-1.12, 1.88, sd * 1.3], 0.09, D, { n: 5, capA: null });   // (its inner end in the tyre)
        }, { noDent: true, hinge: [[-1.75, 1.26, sd * 0.92], [-0.5, 1.26, sd * 0.92]] });
        for (const sd of [-1, 1]) K.box(-1.12, 1.18, sd * 1.0, 1.0, 0.07, 0.22, 0, FRM);   // (their cradles on the frame)
        // ---- the frame, the axles, the drive shafts, the fuel tanks, the steps, the rear mud guards and flaps ----
        K.part('body', () => {
          for (const sd of [-1, 1]) K.box(-0.05, 0.94, sd * 0.45, 6.0, 0.24, 0.1, 0, FRM);
          for (const x of [-2.95, 2.85]) K.box(x, 0.98, 0, 0.1, 0.16, 0.8, 0, FRM);
          K.box(K.fx, 0.56, 0, 0.16, 0.16, 1.7, 0, D); K.box(K.fx, 0.44, 0, 0.36, 0.3, 0.4, 0, D);
          K.cyl([K.rx, 0.65, -0.86], [K.rx, 0.65, 0.86], 0.1, D, { n: 6 }); K.box(K.rx, 0.42, 0, 0.4, 0.4, 0.42, 0, D);
          K.cyl([1.5, 0.84, 0], [K.rx + 0.2, 0.6, 0], 0.06, D, { n: 6, capA: null, capB: null });
          K.cyl([1.5, 0.84, 0.06], [K.fx - 0.2, 0.6, 0.06], 0.06, D, { n: 6, capA: null, capB: null });
          for (const sd of [-1, 1]) K.box(-0.98, 0.7, sd * 0.72, 0.95, 0.45, 0.42, 0, AL);
          for (const sd of [-1, 1]) {
            for (const y of [0.66, 1.0]) K.box(0.72, y, sd * 1.08, 0.55, 0.05, 0.22, 0, STL);
            for (const x of [0.46, 0.98]) K.rect(x, 0.99, sd * 1.12, 0.05, 0.66, FRM, { dir: side(sd) });   // (their hangers)
            K.flare(K.rx, 0.71, 0.79, sd * 0.78, sd * 1.26, B, { a0: 0.5, a1: Math.PI - 0.1, n: 5 });
            if (!lb) for (const dx of [-1, 1]) K.rect(-2.98 + dx * 0.01, 0.62, sd * 1.03, 0.42, 0.6, B, { dir: dx < 0 ? '-x' : 'x' });   // (the mud flap behind it)
          }
        });
        // ---- the underside, for the garage's view from below (its own sub-range: no paint, no dirt, no dents) ----
        K.part('body', () => {
          const down = (x0, x1, z0, z1, y, col) => K.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);   // (a flat piece facing the road)
          const bar = (a, b, r, col, n) => K.bar(a, b, r, col || FRM, { n: n || 4 });
          const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
          const PIPE = [0.31, 0.27, 0.24], DRUM = [0.37, 0.35, 0.33], LN = [0.5, 0.42, 0.3], PAN = [0.24, 0.24, 0.25], HOSE = [0.11, 0.11, 0.12];
          down(1.25, 2.85, -1.2, 1.2, 1.32, PAN);                                                // under the engine bay and the wings (open lofts)
          down(-0.38, 1.25, -1.11, 1.11, 1.296, PAN);                                            // the cab's floor
          down(-3.1, -0.48, -0.84, 0.84, 1.416, PAN);                                            // the service box's floor
          K.box(1.95, 1.0, 0, 1.2, 0.3, 0.5, 0, D);                                              // the engine's block between the rails, its sump
          K.box(2.1, 0.88, 0, 0.8, 0.12, 0.26, 0, PAN);
          K.box(0.88, 0.97, 0, 0.94, 0.2, 0.36, 0, STL);                                         // the gearbox behind it, the transfer case the two shafts leave
          K.box(1.43, 0.72, 0.03, 0.26, 0.26, 0.34, 0, STL);
          down(2.3, 2.62, -0.26, 0.26, 0.78, AL);                                                // the engine's skid plate and its lip
          K.face([[2.62, 0.78, -0.26], [2.9, 0.94, -0.26], [2.9, 0.94, 0.26], [2.62, 0.78, 0.26]], AL);
          for (const x of [0.2, -0.95, -1.7]) bar([x, 1.06, -0.4], [x, 1.06, 0.4], 0.06);        // the middle cross members
          for (const X of [K.fx, K.rx]) {
            const o = X > 0 ? 1 : -1;   // (outboard: ahead of the front axle, behind the rear one)
            K.cyl([X + o * 0.19, 0.6, 0], [X + o * 0.26, 0.6, 0], 0.14, STL, { n: 6, r2: 0.09, capA: null });   // the differential's cover
            for (const sd of [-1, 1]) bar([X - o * 0.08, 0.61, sd * 0.3], [X - o * 0.95, 0.92, sd * 0.37], 0.035);   // the radius arms to the frame
            bar([X + o * (X > 0 ? 0.14 : 0.32), 0.71, -0.45], [X + o * (X > 0 ? 0.14 : 0.32), 0.88, 0.38], 0.028, STL, 3);   // the Panhard rod
            bar([X, 0.925, -0.44], [X, 0.74, -0.3], 0.012, HOSE, 3);                             // the brake hose to the axle
          }
          K.box(K.fx + 0.14, 0.86, 0.4, 0.1, 0.08, 0.06, 0, FRM);                                // (the front rod's bracket under the right rail)
          bar([K.fx + 0.34, 0.6, -0.8], [K.fx + 0.34, 0.6, 0.8], 0.025, STL, 3);                 // the tie rod ahead of the axle, the drag link, the steering box
          bar([K.fx + 0.34, 0.6, -0.5], [2.5, 0.88, -0.34], 0.02, STL, 3);
          K.box(2.5, 0.86, -0.34, 0.2, 0.16, 0.1, 0, D);
          bar([K.fx + 0.1, 0.925, -0.44], [K.rx - 0.1, 0.925, -0.44], 0.01, LN, 3);              // the brake line under the left rail
          bar([-0.98, 0.9, -0.51], [-0.98, 0.9, 0.51], 0.02, AL, 3);                             // the pipe between the two tanks
          // (the exhaust: from the engine's downpipe outside the right rail, the drum on two hangers, out ahead of the right tank)
          bar([1.3, 0.98, 0.58], [1.05, 1.06, 0.64], 0.045, PIPE, 5); bar([1.05, 1.06, 0.64], [0.3, 1.06, 0.64], 0.045, PIPE, 5);
          K.cyl([0.3, 1.06, 0.64], [-0.35, 1.06, 0.64], 0.1, DRUM, { n: 6 });
          bar([-0.35, 1.06, 0.64], [-0.44, 1.0, 0.98], 0.04, PIPE, 5);
          for (const x of [0.18, -0.23]) bar([x, 1.15, 0.62], [x, 1.17, 0.5], 0.012, STL, 3);
          if (K.hi) {
            for (const x of [-2.9, -2.3, -1.7, -1.1]) down(x - 0.04, x + 0.04, -0.82, 0.82, 1.41, FRM);   // the box's floor bearers
            for (const sd of [-1, 1]) for (const x of [-1.3, -0.66]) down(x - 0.03, x + 0.03, sd * 0.72 - 0.21, sd * 0.72 + 0.21, 0.698, STL);   // the tanks' straps
            for (const sd of [-1, 1]) down(2.36, 2.44, sd < 0 ? -0.4 : 0.26, sd < 0 ? -0.26 : 0.4, 0.779, AL);   // the skid plate's tabs toward the rails
            bar([-0.6, 0.95, 0.51], [-0.6, 0.925, 0.44], 0.01, LN, 3); bar([-0.6, 0.925, 0.44], [1.2, 0.925, 0.44], 0.01, LN, 3); bar([1.2, 0.925, 0.44], [1.36, 1.02, 0.26], 0.01, LN, 3);   // the fuel line, under the right rail to the engine
            for (const [a, b] of [[[1.5, 0.84, 0], [K.rx + 0.2, 0.6, 0]], [[1.5, 0.84, 0.06], [K.fx - 0.2, 0.6, 0.06]]]) {   // the shafts' joints
              bar(mix(a, b, 0.03), mix(a, b, a[2] ? 0.3 : 0.06), 0.08, STL, 5); bar(mix(a, b, a[2] ? 0.7 : 0.94), mix(a, b, 0.97), 0.08, STL, 5); }
            for (const X of [K.fx, K.rx]) { const o = X > 0 ? 1 : -1;                              // the brake chambers on the axles, their air hoses
              for (const sd of [-1, 1]) K.cyl([X + o * 0.11, 0.74, sd * 0.62], [X + o * 0.25, 0.74, sd * 0.62], 0.08, STL, { n: 5 });
              bar([X + o * 0.18, 0.8, -0.6], [X + o * 0.05, 0.925, -0.44], 0.012, HOSE, 3); }
            for (const z of [-0.2, 0.2]) K.cyl([-2.84, 1.06, z], [-2.5, 1.06, z], 0.09, AL, { n: 6 });   // the air tanks between the rails behind the rear axle
          }
        }, { sub: 'dno', noCrush: true });
        // ---- the rear bumper bar across the frame's end, the towing hitch, the reflectors ----
        K.part('bumperR', () => {
          K.box(-3.06, 0.84, 0, 0.14, 0.18, 2.0, 0, STL);
          if (!vk) K.box(-3.12, 0.8, 0, 0.12, 0.16, 0.22, 0, RED);   // (the hitch)
          for (const sd of [-1, 1]) K.rect(-3.131, 0.93, sd * 0.8, 0.22, 0.06, [0.85, 0.08, 0.06], { dir: '-x' });
        }, { hinge: [[-3.0, 0.9, -0.8], [-3.0, 0.9, 0.8]] });
        // ---- inside (the inner block: seen once a door opens or a part is off): three seats (the driver, the navigator, the mechanic between
        //      them), the dashboard, the roll cage, the cab's fittings (their block below); the engine under the bonnet, the radiator behind
        //      the grille ----
        for (const z of [-0.56, 0.56]) K.seat(0.35, 1.8, z, { w: 0.55, l: 0.5, back: 0.75 });
        K.seat(0.02, 1.78, 0, { w: 0.48, l: 0.45, back: 0.7 });
        K.box(1.02, 1.72, 0, 0.32, 0.45, 2.2, 0, D, null, false, { inner: true, part: 'body' });
        const cg = [];
        for (const sd of [-1, 1]) cg.push([[-0.28, 1.36, sd * 1.06], [-0.28, 2.88, sd * 0.98]], [[1.0, 1.4, sd * 1.06], [0.92, 2.88, sd * 0.98]], [[0.92, 2.88, sd * 0.98], [-0.28, 2.88, sd * 0.98]]);
        cg.push([[-0.28, 2.88, -0.98], [-0.28, 2.88, 0.98]], [[0.92, 2.88, -0.98], [0.92, 2.88, 0.98]], [[-0.28, 1.36, -1.06], [-0.28, 2.88, 0.98]]);
        K.cage(cg, 0.035, [0.72, 0.74, 0.77]);
        // ---- the cab's fittings (the inner block; a look only: the body, the parts and the crash model as they were). The floor's mat with
        //      the foot plates, the gearbox's tunnel, the seats' bases, their bolsters, head rests, cloth inserts and harnesses; on the
        //      dashboard the binnacle over the driver's dials (the speedometer and the rev counter either side of the column, two small
        //      gauges under them: a rim, a black face, white ticks, a red needle each), the switch panel with its warning lamps, toggles, the
        //      cut-off's and the parking brake's knobs, the navigator's two trip meters and grab bar, the round vents; the big wheel on its
        //      column; the pedals, the navigator's foot rest; the gear lever with its gaiter, the transfer lever; the extinguisher; the
        //      doors' cards go with the doors. All of it under the seats' backs' tops and far under the cage (no interior mirror, nothing
        //      hung from the roof): the roof's field as before, crash.test.mjs ----
        K.inner(() => K.part('body', () => {
          const PL = [0.2, 0.2, 0.215], PL2 = [0.34, 0.34, 0.36], MAT = [0.15, 0.15, 0.16], BLK = [0.04, 0.04, 0.045], WH = [0.92, 0.92, 0.9], NDL = [0.85, 0.12, 0.08];
          const RIM = [0.6, 0.61, 0.64], ALU = [0.52, 0.53, 0.56], WEB = [0.62, 0.14, 0.1], CL = [0.3, 0.31, 0.34], LIT = [0.95, 0.55, 0.12], GRN = [0.25, 0.75, 0.35];
          // (a flat piece wound to face d: [-1, 0, 0] back towards the seats, [1, 0, 0] forward)
          const fc = (pts, col, d) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0 ? pts.slice().reverse() : pts, col); }, BK = [-1, 0, 0];
          // the floor: a rubber mat, a chequer plate under the driver's and the navigator's feet, the gearbox's tunnel up the middle
          K.rect(0.43, 1.318, 0, 1.56, 2.1, MAT, { dir: 'y' });
          for (const z of [-0.6, 0.6]) K.rect(0.98, 1.322, z, 0.36, 0.56, ALU, { dir: 'y' });
          K.box(0.72, 1.3, 0, 0.86, 0.16, 0.4, 0, PL, PL2, true);
          // the seats: a base under each; the cushion's and the back's bolsters, the head rest, a cloth insert in the stripe colour, a
          // four-point harness (two shoulder straps, two lap straps to the buckle)
          for (const [x, y, z, w, l] of [[0.35, 1.8, -0.56, 0.55, 0.5], [0.35, 1.8, 0.56, 0.55, 0.5], [0.02, 1.78, 0, 0.48, 0.45]]) {
            const at = (t, f, dz) => [x - l / 2 + 0.05 - 0.218 * t + 0.976 * f, y - 0.02 + 0.976 * t + 0.218 * f, z + dz];   // (t up the back, f out of it forward)
            K.box(x, 1.3, z, 0.34, y - 0.12 - 1.3, 0.36, 0, PL, PL, true);
            for (const s2 of [-1, 1]) { const dz = s2 * (w / 2 - 0.03);
              K.box(x + 0.02, y - 0.03, dz + z, l - 0.1, 0.08, 0.06, 0, CL, CL, true);
              K.plate([at(0.12, 0.04, dz), at(0.12, 0.13, dz), at(0.56, 0.11, dz), at(0.56, 0.04, dz)], 0.05, CL);
              K.bar(at(0.7, 0.07, s2 * 0.09), [x + 0.1, y + 0.1, z + s2 * 0.02], 0.013, WEB, { n: 3 });
              K.bar([x - 0.08, y + 0.02, dz + z], [x + 0.1, y + 0.1, z + s2 * 0.02], 0.013, WEB, { n: 3 }); }
            K.plate([at(0.58, 0.075, -0.12), at(0.58, 0.075, 0.12), at(0.7, 0.075, 0.11), at(0.7, 0.075, -0.11)], 0.05, CL);
            fc([at(0.12, 0.054, -0.11), at(0.12, 0.054, 0.11), at(0.54, 0.054, 0.1), at(0.54, 0.054, -0.1)], S, [1, 0, 0]);
            K.box(x + 0.1, y + 0.085, z, 0.03, 0.04, 0.06, 0, RIM, RIM, true); }
          // the dashboard: the binnacle's hood, the instrument plate with its dials on the driver's side (left)
          const DZ = -0.56, XF = 0.86;
          K.box(0.95, 2.17, DZ, 0.2, 0.05, 0.62, 0, PL, PL, true);
          K.rect(XF - 0.003, 2.0, DZ, 0.58, 0.3, ALU, { dir: '-x' });
          const dial = (y, z, r, nt, an) => { K.discX(XF - 0.005, y, z, r + 0.009, 10, RIM, -1); K.discX(XF - 0.007, y, z, r, 10, BLK, -1);
            const q = (t, d, w) => [XF - 0.0085, y + Math.sin(t) * d + Math.cos(t) * w, z + Math.cos(t) * d - Math.sin(t) * w];
            for (let i = 0; i < nt; i++) { const t = Math.PI * (1.25 - i * 1.5 / (nt - 1)); fc([q(t, r * 0.7, -0.004), q(t, r * 0.7, 0.004), q(t, r * 0.94, 0.004), q(t, r * 0.94, -0.004)], WH, BK); }
            fc([q(an, -0.012, -0.005), q(an, -0.012, 0.005), q(an, r * 0.85, 0)].map(p => [XF - 0.009, p[1], p[2]]), NDL, BK); };
          dial(2.04, DZ - 0.16, 0.075, 6, Math.PI * 0.85); dial(2.04, DZ + 0.16, 0.075, 6, Math.PI * 0.4);
          dial(1.91, DZ - 0.07, 0.034, 3, Math.PI * 0.6); dial(1.91, DZ + 0.07, 0.034, 3, Math.PI * 0.3);
          // the switch panel in the middle: five warning lamps, a row of toggles, the cut-off's red knob, the parking brake's yellow one
          K.rect(XF - 0.003, 1.99, 0, 0.4, 0.3, PL2, { dir: '-x' });
          [NDL, LIT, GRN, [0.2, 0.45, 0.9], WH].forEach((c, i) => K.rect(XF - 0.005, 2.1, -0.12 + i * 0.06, 0.03, 0.02, c, { dir: '-x' }));
          for (let i = 0; i < 5; i++) K.box(XF - 0.015, 2.01, -0.12 + i * 0.06, 0.026, 0.035, 0.014, 0, RIM, RIM, true);
          K.cyl([XF, 1.91, -0.08], [XF - 0.03, 1.91, -0.08], 0.022, NDL, { n: 6, capA: null });
          K.cyl([XF, 1.91, 0.08], [XF - 0.03, 1.91, 0.08], 0.022, [0.9, 0.75, 0.1], { n: 6, capA: null });
          // the navigator's side (right): two trip meters with their lit displays, the grab bar under them; a round vent at each end
          [[0.44, LIT], [0.68, GRN]].forEach(([z, c]) => { K.box(XF - 0.03, 1.98, z, 0.06, 0.11, 0.2, 0, BLK, BLK, true);
            K.rect(XF - 0.062, 2.05, z, 0.15, 0.04, c, { dir: '-x' }); for (const dz of [-0.05, 0, 0.05]) K.rect(XF - 0.062, 2.0, z + dz, 0.025, 0.02, RIM, { dir: '-x' }); });
          K.bar([XF - 0.05, 1.86, 0.36], [XF - 0.05, 1.86, 0.78], 0.014, RIM, { n: 4 });
          for (const z of [0.36, 0.78]) K.bar([XF, 1.86, z], [XF - 0.05, 1.86, z], 0.012, RIM, { n: 3 });
          for (const sd of [-1, 1]) { K.discX(XF - 0.004, 2.08, sd * 0.98, 0.05, 8, PL2, -1); K.discX(XF - 0.006, 2.08, sd * 0.98, 0.037, 8, BLK, -1); }
          // the big wheel: a round rim (a skin round the column's axis, its face tilted well back as a truck's), three spokes, the hub, the column
          { const C = [0.76, 2.22, DZ], ax = [0.555, -0.832], R = 0.22, rr = 0.02, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.06, 0.06, 0.065], null, null);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.045, 0), at(a, R - rr, 0), 0.013, RIM, { n: 4 });
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.025), 0.05, PL, { n: 8, capB: PL2 });
            K.cyl(at(0, 0, 0.025), at(0, 0, 0.21), 0.03, PL2, { n: 6 }); }
          // the pedals (the clutch, the brake, the throttle) on their arms from under the dashboard; the navigator's foot rest
          for (const [dz, w, h] of [[-0.15, 0.04, 0.1], [0, 0.05, 0.1], [0.15, 0.03, 0.15]]) { const z = DZ + dz;
            fc([[1.0, 1.37, z - w], [1.0, 1.37, z + w], [1.04, 1.37 + h, z + w], [1.04, 1.37 + h, z - w]], RIM, BK);
            K.bar([1.03, 1.37 + h * 0.7, z], [1.1, 1.72, z], 0.011, PL2, { n: 3 }); }
          fc([[0.98, 1.33, 0.36], [0.98, 1.33, 0.78], [1.1, 1.5, 0.78], [1.1, 1.5, 0.36]], ALU, BK);
          // the gear lever on the tunnel (its gaiter, the lever, the knob), the transfer lever beside it (a red knob)
          K.cyl([0.62, 1.46, -0.08], [0.615, 1.54, -0.08], 0.06, BLK, { n: 5, r2: 0.02 });
          K.bar([0.615, 1.52, -0.08], [0.56, 1.97, -0.12], 0.012, RIM, { n: 4 });
          K.box(0.56, 1.95, -0.12, 0.05, 0.05, 0.05, 0, BLK, WH, true);
          K.bar([0.45, 1.46, 0.1], [0.42, 1.72, 0.1], 0.011, RIM, { n: 4 });
          K.box(0.42, 1.71, 0.1, 0.04, 0.04, 0.04, 0, NDL, NDL, true);
          // the extinguisher on the floor between the mechanic's and the navigator's seats
          K.cyl([0.16, 1.39, 0.28], [0.5, 1.39, 0.28], 0.06, NDL, { n: 6 }); K.cyl([0.5, 1.39, 0.28], [0.55, 1.39, 0.28], 0.022, BLK, { n: 4 });
        }));
        // the doors' cards (inside each door, going with it): the panel, an insert in the stripe colour, the kick plate, the arm rest, the
        // map pocket, the pull strap, the latch's lever
        for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', oo = { dir: sd < 0 ? 'z' : '-z', inner: true, host }, z = sd * 1.105;
          K.rect(0.47, 1.785, z, 0.76, 0.78, [0.2, 0.2, 0.215], oo);
          K.rect(0.47, 1.96, z - sd * 0.002, 0.62, 0.16, S, oo);
          K.rect(0.47, 1.49, z - sd * 0.002, 0.7, 0.16, [0.52, 0.53, 0.56], oo);
          K.box(0.45, 1.8, z - sd * 0.035, 0.44, 0.05, 0.07, 0, [0.34, 0.34, 0.36], [0.34, 0.34, 0.36], true, { inner: true, host });
          K.rect(0.6, 1.66, z - sd * 0.003, 0.36, 0.13, [0.11, 0.11, 0.12], oo);
          K.rect(0.3, 2.08, z - sd * 0.004, 0.3, 0.03, [0.62, 0.14, 0.1], oo);
          K.rect(0.74, 2.07, z - sd * 0.004, 0.1, 0.035, [0.6, 0.61, 0.64], oo); }
        // ---- the engine's bay (the inner block: seen once the bonnet is open or off). Its own engine: a big upright straight-six turbodiesel
        //      on the frame rails behind the radiator. The iron block with the alloy head and the red valve cover; on the right the
        //      cast exhaust manifold (six stubs into one log) with the turbo sitting on it and the downpipe back along the rail; on the
        //      left the alloy intake plenum with its six runners, fed by the charge pipe that crosses over in front of the engine from the
        //      turbo; the starter under it. In front the radiator with its top tank, the fan in its shroud, the crank pulley, the two
        //      coolant hoses; by the bulkhead the twin batteries on their tray (left), the air filter's canister with its hose to the
        //      turbo (right), the brake fluid's reservoir, the wiring loom; the coolant's expansion tank and the washer bottle at the
        //      sides in front. Visoki: the injection pump with its six lines to the injectors, the alternator and the belt, the oil
        //      filter and the filler cap, the batteries' terminals, the hoses' clamps, the engine's mounts on the rails, the fuse box.
        //      The garage's hidden parts keep their places (mounts: the filter, the battery and the control box on the valve cover's
        //      top, the turbo by the block): the stock battery, filter and turbo give way to them (K.deli) ----
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), hi = K.hi;
          const RST = [0.42, 0.3, 0.22], RB = [0.09, 0.09, 0.1], PL = [0.86, 0.86, 0.8], CU = [0.62, 0.42, 0.24], YL = [0.9, 0.72, 0.1], CAB = [0.72, 0.1, 0.08], HD = [0.56, 0.57, 0.59];
          const cx = (i) => 1.42 + i * 0.212;   // the six cylinders, from the bulkhead forward
          K.engine(1.95, 1.0, 0, { l: 1.3, w: 0.8, h: 0.84 });
          K.box(1.95, 1.5, 0, 1.27, 0.105, 0.84, 0, HD, null, true, IN);                                              // the head
          // the exhaust side (right): the stubs, the log, the downpipe
          for (let i = 0; i < 6; i++) K.bar([cx(i), 1.53, 0.41], [cx(i), 1.4, 0.47], 0.035, RST, inn(4));
          K.cyl([1.36, 1.4, 0.47], [2.54, 1.4, 0.47], 0.05, RST, inn(6));
          K.bar([2.25, 1.4, 0.5], [2.05, 1.12, 0.58], 0.06, RST, inn(6)); K.bar([2.05, 1.12, 0.58], [1.3, 0.98, 0.58], 0.06, RST, inn(6));
          // the intake side (left): the plenum, the runners, the charge pipe over the front, the starter
          K.box(1.95, 1.47, -0.54, 1.16, 0.1, 0.11, 0, AL, null, false, IN);
          for (let i = 0; i < 6; i++) K.bar([cx(i), 1.55, -0.42], [cx(i), 1.52, -0.49], 0.035, AL, inn(4));
          K.bar([2.7, 1.78, 0.45], [2.7, 1.78, -0.54], 0.05, AL, inn(6)); K.bar([2.7, 1.78, -0.54], [2.53, 1.52, -0.54], 0.05, AL, inn(6));
          K.cyl([1.4, 1.25, -0.47], [1.7, 1.25, -0.47], 0.07, D, inn(6));
          // the radiator: its core, the top tank, the fan in its shroud, the crank pulley, the upper and the lower hose
          K.box(2.86, 1.2, 0, 0.12, 0.65, 1.3, 0, [0.12, 0.12, 0.13], null, false, IN);
          K.box(2.86, 1.85, 0, 0.14, 0.05, 1.1, 0, [0.22, 0.22, 0.23], null, true, IN);
          K.cyl([2.8, 1.52, 0], [2.72, 1.52, 0], 0.33, D, inn(10, { capA: null, capB: null }));
          K.cyl([2.6, 1.52, 0], [2.76, 1.52, 0], 0.06, AL, inn(6, { capB: null }));
          for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, q = (r, da) => [2.745, 1.52 + Math.sin(a + da) * r, Math.cos(a + da) * r];
            K.face([q(0.06, -0.3), q(0.29, -0.22), q(0.29, 0.22), q(0.06, 0.3)], [0.8, 0.8, 0.78], IN);
            if (hi) K.face([q(0.06, 0.3), q(0.29, 0.22), q(0.29, -0.22), q(0.06, -0.3)], [0.8, 0.8, 0.78], IN); }
          K.cyl([2.6, 1.2, 0], [2.66, 1.2, 0], 0.11, D, inn(8, { capA: null }));
          K.bar([2.8, 1.8, -0.25], [2.58, 1.56, -0.2], 0.035, RB, inn(5)); K.bar([2.8, 1.27, 0.35], [2.6, 1.15, 0.3], 0.04, RB, inn(5));
          // the turbo (heat-blued) on the manifold, its outlet up to the charge pipe (the garage's in its place: mounts.turbo)
          K.deli('turbo', () => {
            K.cyl([2.25, 1.62, 0.42], [2.25, 1.62, 0.62], 0.13, [0.42, 0.3, 0.22], inn(8));
            K.cyl([2.25, 1.75, 0.52], [2.7, 1.86, 0.45], 0.07, B, inn(6, { capA: null })); });
          // the twin batteries on their tray by the bulkhead, the cable down to the starter (the garage's battery: on the engine's top)
          K.deli('akumulator', () => {
            K.box(1.42, 1.58, -0.585, 0.32, 0.02, 0.34, 0, D, null, false, IN);
            for (const z of [-0.505, -0.665]) { K.box(1.42, 1.6, z, 0.28, 0.2, 0.15, 0, [0.13, 0.13, 0.15], [0.24, 0.24, 0.26], true, IN);
              if (hi) for (const dx of [-0.09, 0.09]) K.box(1.42 + dx, 1.8, z, 0.03, 0.02, 0.03, 0, dx < 0 ? CAB : [0.5, 0.5, 0.52], null, true, IN); }
            K.bar([1.51, 1.81, -0.505], [1.62, 1.3, -0.47], 0.012, CAB, inn(3)); });
          // the air filter's canister by the bulkhead, its hose to the turbo (the garage's filter: on the engine's top)
          K.deli('filter_zraka', () => {
            K.cyl([1.4, 1.74, 0.59], [1.9, 1.74, 0.59], 0.14, [0.17, 0.17, 0.18], inn(8, { capB: AL }));
            K.bar([1.9, 1.74, 0.59], [2.14, 1.64, 0.58], 0.07, RB, inn(6)); });
          // the fluids: the brake's reservoir on its cylinder on the bulkhead, the coolant's expansion tank, the washer bottle
          K.box(1.31, 1.78, 0.1, 0.12, 0.06, 0.07, 0, AL, null, false, IN); K.cyl([1.31, 1.84, 0.1], [1.31, 1.92, 0.1], 0.04, PL, inn(6, { capB: YL }));
          K.box(2.3, 1.62, -0.66, 0.24, 0.17, 0.13, 0, PL, PL, false, IN); K.cyl([2.3, 1.79, -0.66], [2.3, 1.815, -0.66], 0.035, D, inn(5));
          K.box(2.62, 1.55, 0.64, 0.18, 0.2, 0.12, 0, [0.7, 0.78, 0.86], null, false, IN);
          // the wiring: the loom across the bulkhead, a branch down to the engine
          K.bar([1.27, 1.95, -0.62], [1.27, 1.95, 0.62], 0.016, RB, inn(3)); K.bar([1.27, 1.95, -0.05], [1.45, 1.75, -0.02], 0.012, RB, inn(3));
          if (hi) {
            // the injection pump on the block's left, its six lines up over the runners to the injectors by the valve cover
            K.box(2.05, 1.2, -0.47, 0.3, 0.16, 0.12, 0, AL, null, false, IN);
            for (let i = 0; i < 6; i++) { const x0 = 1.925 + i * 0.05, m = [cx(i) + 0.04, 1.63, -0.46], t = [cx(i) + 0.04, 1.665, -0.33];
              K.bar([x0, 1.36, -0.46], m, 0.008, CU, inn(3)); K.bar(m, t, 0.008, CU, inn(3)); K.bar([t[0], 1.605, -0.33], t, 0.02, AL, inn(3)); }
            // the alternator and the belt round the crank's, its and the fan's pulleys
            K.cyl([2.44, 1.3, -0.5], [2.6, 1.3, -0.5], 0.075, AL, inn(6)); K.cyl([2.6, 1.3, -0.5], [2.65, 1.3, -0.5], 0.05, D, inn(6, { capA: null }));
            for (const [a, b] of [[[2.63, 1.09, 0], [2.63, 1.25, -0.5]], [[2.63, 1.35, -0.5], [2.63, 1.58, -0.03]], [[2.63, 1.5, 0.06], [2.63, 1.25, 0.11]]]) K.bar(a, b, 0.012, RB, inn(3));
            // the oil filter under the plenum, the filler cap on the valve cover
            K.cyl([1.82, 1.2, -0.47], [1.82, 1.38, -0.47], 0.055, PL, inn(6));
            K.cyl([1.52, 1.74, 0], [1.52, 1.775, 0], 0.045, YL, inn(6, { capA: null }));
            // the hoses' clamps, the expansion tank's hose to the radiator
            for (const [a, b, r] of [[[2.775, 1.773, -0.244], [2.755, 1.751, -0.24], 0.042], [[2.61, 1.593, -0.207], [2.59, 1.571, -0.202], 0.042], [[2.775, 1.255, 0.344], [2.755, 1.243, 0.339], 0.047], [[2.11, 1.653, 0.581], [2.13, 1.644, 0.58], 0.077]])
              K.cyl(a, b, r, AL, inn(5, { capA: null, capB: null }));
            K.bar([2.4, 1.7, -0.66], [2.8, 1.84, -0.5], 0.014, RB, inn(3));
            // the engine's mounts on the rails, the fuse box on the bulkhead
            for (const sd of [-1, 1]) for (const x of [1.55, 2.35]) K.box(x, 1.18, sd * 0.44, 0.16, 0.07, 0.1, 0, D, null, true, IN);
            K.box(1.29, 1.8, -0.15, 0.07, 0.12, 0.2, 0, [0.14, 0.14, 0.15], null, false, IN);
          }
        }
        for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the hidden parts: none stock)
      },
    },
  });
})();
