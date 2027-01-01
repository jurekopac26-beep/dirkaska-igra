/* Vehicle 'panter' — PANTER 6: a rear-engined six-cylinder sports coupe. Signature features: 1) round upright headlamps in high front
   wings, 2) a sloping fastback running down to the engine lid, 3) a whale-tail spoiler on the engine lid, 4) wide rear wings over the
   driven wheels, 5) a full-width tail-light bar. L 4.25 W 1.77 H 1.30, wheelbase 2.27, overhangs F 0.88 R 1.10 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the head lamp's outline: each wing's whole nose (its front face at x 2.04, from the crest down to the belt and the lid's edge, 1 cm in
  // from its edges, the lower corners rounded off; u out from the car's middle, v up; metres round z 0.605, y 0.61): the stock lamp and
  // the garage's (star-shaped round its middle: the shoulder's notch over the lid)
  const LAMP = [[0.1666, -0.0845], [0.1222, 0.0843], [-0.0002, 0.155], [-0.0641, 0.049], [-0.2359, -0.0808], [-0.222, -0.0882], [0.152, -0.0915]];
  VEHICLE_DEFS.push({
    id: 'panter', name: 'PANTER 6', cat: 'sportni', ord: 2, drive: 'RR',
    desc: 'Športni kupe z motorjem zadaj: okrogla žarometa, poševna zadnjica in kitov rep.',
    phys: { mass: 1350, a: 1.25, b: 1.02, kI: 1.18, kw: 290, redline: 7800, idle: 900, gears: [3.2, 2.08, 1.5, 1.17, 0.95, 0.8], final: 4.52, rw: 0.31, cDrag: 0.36, len: 4.25, wid: 1.77, steerMax: 0.62,
      tracK: 1.05, spinK: 0.4 },
    arc: { amax: 1.76, kv: 2, rmin: 4.3 },
    csp: { bx: 0.15, coast: -0.04, thr: 0.01, liftP: 0.2, pwr: 0.07, out: 1.25, turn: 1.08, w: 1 },   // (the RR layer: the engine behind the rear axle, a pendulum on a lift)
    stats: { power: 8, grip: 7, weight: 6, drift: 7 },
    price: 48000, pk: 'ppo', field: null,
    // (its panes, core.js PANE, #2098 K133: the windscreen, the fastback's rear window, each door's glass (its vent window and the drop glass one pane: one picture) and the quarter window behind it; a big knock breaks the one nearest to it, all of them broken before the car is wrecked)
    sipe: [{ id: 'W', g: 0, lx: 0.18, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.46, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: -0.03, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: -0.03, lz: 1, k: 'DR' },
      { id: 'QL', g: 2, lx: -0.31, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.31, lz: 1, k: 'QR' }],
    snd: { kind: 'flat6', hz: 1, turbo: 0.5, loud: 1 },
    expect: { t100: [2.78, 3.27], vmax: [231, 245], latG: [2.25, 2.35], d100: [22.8, 25.2] },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wipers' },
    parts: { set: 'race', ht: 1.3, y0: 0.18,
      // (as KOLIBRI's: the head lamps in the wings' noses parts of their own, mounted on the wings (lost with them), a hit on their corner
      // knocks one out; each half of the tail's light bar likewise; the number plate on the rear bumper, the wipers on the cowl)
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.15, h: 0.06, lx: 0.96, lz: -0.68, f: 0.38, on: 'fenderL' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.15, h: 0.06, lx: 0.96, lz: 0.68, f: 0.38, on: 'fenderR' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: -0.43, f: 0.42 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.05, lx: -1.0, lz: 0.43, f: 0.42 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -1.0, lz: 0, f: 0.16, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.4, h: 0.03, lx: 0.29, lz: -0.05, f: 0.59 },
      },
      over: {
        wing: { f: 0.78, lx: -0.88, m: 4 },
        // (where the look has them: the front lid low between the wings, the high front wings forward of the axle). The front wings and
        // the hips are whole panels, the flank with the crest over it (a wing's round lamp, a hip's flare): on the road they lie 0.56 /
        // 0.40 m tall, h their real thickness
        hood: { lx: 0.66, y: 0.69 }, fenderL: { lx: 0.69, lz: -0.79, y: 0.63, h: 0.2 }, fenderR: { lx: 0.69, lz: 0.79, y: 0.63, h: 0.2 },
        quarterL: { h: 0.15 }, quarterR: { h: 0.15 },
      },
    },
    // where the garage's parts go (js/deli.js, look units; a trial on a second body, sklop 1): the wing over the engine lid's rear edge in
    // the whale tail's part; the head lamps in the wings' noses, every option in the stock lamp's triangle (its colour, ring and details on
    // the bulging lens), in the head lamps' parts (on the wings); the rims on its wheels
    mounts: {
      krilo: { x: -2.05, w: 0.59, part: 'wing' },
      zarometi: { x: 2.035, y0: 0.61, lean: 0, zc: 0.605, yc: 0.61, s: 0.55, hosts: ['headL', 'headR'], socket: 'host', shape: LAMP, bulge: 0.04, ringW: 0.005 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the kit round the impact bumpers (in place of the front one's black lip: the second and
      // the fourth keep it; the skirts between the door's rear edge and the front arch: the hips flare behind the doors; the diffuser
      // beside the exhaust), the front lid's top from the cowl to its front edge, between the high wings; the grille in the bumper's slot (the engine is at
      // the back: the nose has no mouth, the bumper's face has the plate and the indicators); the indicators in place of the stock ones
      // on the bumper, low on the front wings ahead of the doors, on the rear bumper's face and the mirrors; the rally lamps on the
      // bumper beside the plate, on a bar in front of the lid's edge between the head lamps (its feet on the bumper's top), a bar on the
      // bumper's face over the plate, at the roof's front edge, a pod over the nose
      aero: { xf: 2.131, xr: -2.115, w: 0.6, yf: 0.23, yr: 0.24, sill: [-0.48, 0.86], ws: 0.78, ys: 0.17, lipF: [1.99, 0.14, 0.16, 0.09, 1.38], exh: [-0.42, 0.045] },
      hauba: { x0: 0.75, x1: 1.98, w: 0.34, rel: true, cells: 3 },
      zmigavci: { front: { x: 2.131, y: 0.385, z: 0.47, w: 0.17, h: 0.06, part: 'bumperF' }, side: { x: 0.78, y: 0.55, z: 0.8, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.116, y: 0.39, z: 0.45, part: 'bumperR' }, mirror: { x: 0.5955, y: 0.87, z: 0.87, w: 0.1, parts: ['mirrorL', 'mirrorR'] } },
      maska: { x: 2.131, y0: 0.405, lean: 0, yc: 0.405, w: 0.7, h: 0.038, hs: 0.05, comb: 0.7, part: 'bumperF' },   // (no radiator in the nose: the oil cooler's slot in the bumper between the indicators, from the plate's top edge (0.37) to the rubber strip: no option reaches down over the plate)
      relijske_luci: { bumper: [2.126, 0.34, 0.305], nose: [2.04, 0.66], intake: [2.131, 0.4, 0.95, 0.05], roof: [0.04, 0.6], pod: [2.085, 0.51, 0.75, 0.58], foot: 0.51, part: 'bumperF' },

      // (js/deli/zadaj.js) the tail lamps in the place of the light bar's halves (each half's room the stock lamp's, the design turned on
      // its side), a band across the tail under them (in the body); the exhaust as stock, under the rear bumper's left side (the silencer
      // and the pipes up against the bay's floor: the shell has none); the engine lid from the tail to the rear window's foot (under the
      // whale tail but for its front: the garage's wings leave it bare; its pins clear of the low wing's pylons); the tow points on the
      // bumpers' faces (in front under the left indicator, behind beside the plate: over the lips and the diffuser); the mudflaps behind
      // the wheels in the wings' and the quarters' parts, the sills' guards between the door's rear edge and the front arch
      zadnje_luci: { x: -2.034, zc: 0.38, yc: 0.655, w: 0.14, h: 0.3, s: 0.75, shape: [[-0.365, -0.048], [-0.365, 0.048], [0.365, 0.048], [0.365, -0.048]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.05, y: 0.55, w: 0.6, h: 0.03, part: 'body' } },
      auspuh: { x: -2.08, y: 0.195, z: 0.42, r: 0.045, len: 0.22, part: 'bumperR', valve: true, drum: 0.195, pipe: 0.175 },
      prtljaznik: { x: [-2.03, -1.33], w: 0.5, part: 'trunk' },
      vlecne_kljuke: { f: [2.131, 0.325, -0.47], r: [-2.116, 0.37, 0.31] },
      lovilci_blata: { x: [0.86, -1.41], z: [0.6, 0.84], y: [0.34, 0.07], sill: [-0.45, 0.85, 0.19, 0.762], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },

      // (js/deli/streha.js) the sunroofs on the short roof (0.73 m between the windscreen's top and the fastback's glass; back: none past
      // its rear end, nor over a fin there), the scoop's mouth at its front (no longer than the roof); the aerials on the roof (the rod by
      // its right edge, the fins and the pucks beside the start number, the stub and the whip behind the rally lamps' bar), the louvres on the
      // fastback's glass (short of the roof's edge: their blade clear of the rods), in the body's part
      streha: { x0: -0.61, x1: 0.04, xf: 0.04, xr: -0.5, back: -0.62, part: 'body' },
      stresna_zajemalka: { x: 0.03, z: 0, back: -0.62, part: 'body' },
      antena: { x: -0.35, z: 0.45, fin: [-0.6, -0.27], side: true, front: [-0.08, 0.45], whip: -0.06, part: 'body' },
      zaluzije: { x0: -1.27, y0: 1.0134, x1: -0.75, y1: 1.2189, w: 0.52, part: 'body' },

      // (js/deli/bok.js) the mirrors (the stock flag mirrors' housings), the doors (inside their shut lines, the sill to the belt; the
      // handle; the glass from the B-pillar to the front pane's edge: ahead of it the stock pane stands off the band, up to 8 cm, toward
      // the windscreen's corner; its frame), the brakes, the wheel nuts (five: the rims' five spokes)
      ogledala: { x: 0.55, y: 0.89, z: 0.87, w: 0.09, h: 0.075, d: 0.14, z0: 0.785 },
      vrata: { x: [-0.49, 0.69], y: [0.33, 0.78], handle: [-0.3, 0.745, 0.787, 0.13, 0.026], win: [[-0.47, 0.06], [0.1, 0.06], [0.1, 0.8], [0.06, 0.9], [-0.47, 0.9]], netIn: 0.003,
        frame: [-0.5, -0.47, 0.9, 0.94] },
      zavore: { s: 1 },
      matice: { k: 5, r: 0.2 },

      // (sklop 3 · barve, js/deli/barve.js) the stripes over the engine lid ahead of the whale tail, the roof and the front lid (between
      // the wings: cut to its half width), not over the glass (the doors' slashes short of the belt: the door's pane starts there); the
      // decals on the doors and behind the rear arches, on the front lid and the roof; the sun strip across the windscreen's top; the
      // calipers; the fuel cap on the left front wing ahead of the door (stock: none)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.17, 0.33], x: [[-1.47, -1.31], [-0.64, 0.07], [0.72, 2.03]], w: 0.34, slash: 0.78 },
      nalepke: { side: [[-0.47, 0.67], [-1.75, -1.44]], y: [0.42, 0.62], hood: { x: [1.0, 1.85], z: [0.05, 0.3] }, roof: { x: [-0.6, 0.02] } },
      soncni_pas: { x: [0.08, 0.2] }, zamasek: { x: 0.8, y: 0.66, z: -0.802, r: 0.045 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) round the flat six behind the rear axle: the filter on the left bank, its duct over
      // the crankcase to the front; the turbo on the right bank's rear (its intercooler on the crankcase's front); the ECU on the right
      // bank's front; the battery in the front trunk, on its floor ahead of the left front arch (the floor rising to the nose: the battery's
      // foot at its front edge); the struts and bars at the wheels (the bars' clamps on the floor at the rear axle, in front up into the
      // trunk's box)
      filter_zraka: { x: -1.72, y: 0.5, z: -0.34 }, akumulator: { x: 1.75, y: 0.24, z: -0.45 }, turbo: { x: -1.75, y: 0.488, z: 0.34, twin: [-0.1, 0.05], ic: [-1.45, 0.62, 0] },
      cip: { x: -1.5, y: 0.5, z: 0.34 },
      vzmeti: { in: 0.15, top: 0.66 }, amortizerji: { in: 0.15, top: 0.66 }, stabilizatorji: { in: 0.15, floor: 0.218 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres): one loft from the tail panel to the front lid's edge (the lid low between the
    // wings, the roof's arc, the fastback's glass and the engine lid, the hips flaring out behind the doors); the high front wings with the
    // round lamps are skins of their own on its shoulders (in the fenders); the whale tail on the engine lid (the wing); the impact bumpers
    // with their black bellows (sweeps). Regions: the bumpers first, the front wings to the nose, the hips to the tail (the lids between them)
    look: {
      frames: { unseen: '2040,296,502 2040,449,0 2040,296,-502 2040,262,0 -2050,469,0 -2050,282,0 1603,613,-550 1780,578,-528 1980,536,-506 700,633,-794 1587,617,550 1700,593,541 1920,548,515 700,633,794 -835,823,-781 -835,982,-671 -650,1205,-555 -835,673,-884 -835,681,-879 -550,772,-823 -550,793,-807 -550,804,-780 -550,747,-816 -835,823,781 -835,982,671 -650,1205,555 -835,673,884 -835,681,879 -550,772,823 -550,793,807 -550,804,780 -550,747,816 697,633,-794 697,633,794 760,792,-714 783,800,-558 820,784,-618 897,763,-711 913,763,-605 975,746,-715 1127,715,-718 1188,704,-584 760,796,611 783,800,558 820,779,702 897,766,603 975,749,593 1127,715,577 1373,662,707 1587,612,-698' },   // (room for the panes' frames: tools/okvirji-sip.js)
      body: { len: 4.25, wid: 1.77, roofY: 1.3, wz: 0.15,
        //       x      w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.05, 0.8, 0.24, 0.62, 0.59, 0.745, 0.035, 'b', 0.1],   // the tail panel's top: the engine lid's rear edge (the light bar under it)
          [-1.8, 0.872, 0.22, 0.64, 0.61, 0.815, 0.05, 'b', 0.11],       // the engine lid between the hips, curving down to the tail
          [-1.39, 0.885, 0.205, 0.67, 0.6, 0.895, 0.07, 'b', 0.12],      // (sections at the arches' cuts and the regions' ends cost nothing)
          [-1.3, 0.885, 0.2, 0.68, 0.58, 0.93, 0.07, 'gr', 0.12],        // the rear window's foot: the fastback's glass up to the roof
          [-1.02, 0.885, 0.19, 0.69, 0.56, 1.06, 0.065, 'gr', 0.12],     // (the hips' belt low: their shoulders are skins over it)
          [-0.835, 0.882, 0.185, 0.665, 0.55, 1.14, 0.055, 'gr', 0.12],
          [-0.65, 0.878, 0.18, 0.66, 0.545, 1.205, 0.045, 'r', 0.12],    // the roof's rear edge (the hips full width from here back)
          [-0.5, 0.785, 0.17, 0.79, 0.57, 1.235, 0.045, 'r', 0.12],      // the door's rear edge: the flare starts behind it
          [-0.15, 0.785, 0.17, 0.795, 0.6, 1.255, 0.045, 'r', 0.12],     // the roof's crest
          [0.08, 0.785, 0.17, 0.797, 0.6, 1.23, 0.04, 'gf', 0.12],       // the windscreen's top
          [0.7, 0.79, 0.17, 0.8, 0.54, 0.815, 0.045, 'b', 0.12],         // the cowl: the windscreen's foot, the door's front edge
          [1.25, 0.855, 0.18, 0.685, 0.43, 0.69, 0.055, 'b', 0.12],      // the front lid low between the wings, over the front axle
          [1.62, 0.845, 0.195, 0.6, 0.4, 0.615, 0.05, 'b', 0.12],
          [2.04, 0.78, 0.22, 0.52, 0.36, 0.525, 0.03, 'b', 0.1]],        // the lid's front edge (the bumper in front of it)
        eye: { x: -0.28, y: 1.07, style: 'closed' },
        door: [0.7, -0.5], bumpF: 0.18, bumpR: 0.25, bumpY: [0.5, 0.52], engRear: true,
        crush: { x0: -1.05, x1: 0.33, z: 0.58 },                         // (the roof and the rear window's top; the whale tail far behind it)
        lamps: [[2.09, 0.635, 0.6], [-2.06, 0.655, 0.62]] },           // (the tail's glow at the light bar's ends)
      wheels: { style: 'std', spokes: 5, w: 0.205, wR: 0.255, rim: [0.8, 0.81, 0.84], cap: [0.12, 0.12, 0.13], gap: 0.06 },
      // the bumpers first (the corners under their tops go with them); the front wings to the nose, the hips (quarters) to the tail: the
      // bonnet and the engine lid only between them; the engine lid up to the rear window's foot (the std trunk ends at the last 'gr' section)
      regions: (std) => {
        const B = std.filter(r => /^bumper/.test(r.part)), R = std.filter(r => !/^bumper/.test(r.part));
        for (const r of R) { if (/^fender/.test(r.part)) r.x = [r.x[0], 3]; if (/^quarter/.test(r.part)) r.x = [-3, r.x[1]]; if (r.part === 'trunk') r.x = [r.x[0], -1.3]; }
        const i = R.findIndex(r => /^(fender|quarter)/.test(r.part));
        return R.slice(0, i).concat(B, R.slice(i));
      },
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the underside's and the engine bay's small parts, see the end of build; the shell as Normalni's)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block's limit, the owner's: the cabin (the dashboard with its dials, the wheel, the seats, the doors' cards), the flat six's bay with the front trunk's parts and the underside; over a car's 800 / 1200; drawn only once a lid or a door opens, a pane breaks or a part is off)
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, G = K.GLASS, D = [0.12, 0.12, 0.13], CH = K.chrome;
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;   // (the rear arch's front end, the front arch's rear end)
        const XQ = -0.835;                                                                     // (the quarter window's rear corner at the belt)
        // ---- the shell: the paint; the glass (the windscreen, the side windows, the fastback's rear window, the quarter windows' front);
        //      black sills from arch to arch, the arches' ledges black ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? B : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 3 && e <= 5) return G;                                     // (its sides: paint, the side glass a decal over them)
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr') { if (e >= 3 && e <= 5) return G; if ((e === 2 || e === 6) && at.x > XQ) return G; }
          return P;
        }, { caps: { front: { col: P, high: 'hood' }, rear: { col: P } }, glass: (k, e, kind) => kind === 'gf' && (e === 2 || e === 6) });
        const D2 = L.decal;
        // the window graphics: the sail behind the quarter window's slanted edge, the door window's front up to the A-pillar (glass on the
        // painted band by the windscreen: by the cowl the band lies flat, it would face the driver's eyes), the door frame's rear edge, the seals
        D2.band([[XQ, 0], [-0.65, 1], [XQ, 1]], P, null, 0.01);                                         // (the sail: the glass's rear edge slants)
        D2.band([[0.08, 0], [0.58, 0], [0.39, 0.684], [0.08, 0.834]], G, null, 0.006);                   // (the A-pillar 6 cm wide over it)
        D2.band([[-0.53, 0], [-0.49, 0], [-0.47, 1], [-0.51, 1]], B, null, 0.012);                      // the door frame's rear edge
        D2.band([[XQ, 0], [0.64, 0], [0.64, 0.05], [XQ, 0.05]], B, null, 0.008);                        // the seal along the sill
        D2.band([[-0.67, 0.94], [0.1, 0.94], [0.1, 1], [-0.67, 1]], B, null, 0.008);                    // the drip rail over the side windows
        // the livery: a stripe along the sills between the arches (the stripe colour: the paint when the car has none)
        D2.side([[XA + 0.04, 0.31], [XB - 0.04, 0.31], [XB - 0.04, 0.37], [XA + 0.04, 0.37]], S, null, 0.006);
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.3, 0.745, sd * 0.787, 0.13, 0.026, B, { dir: sd < 0 ? '-z' : 'z' }); });   // the door handles (the garage's doors in their place: mounts.vrata, their own handles)
        for (const x of [-0.5, 0.7]) D2.side([[x - 0.008, 0.3], [x + 0.008, 0.3], [x + 0.008, 0.8], [x - 0.008, 0.8]], D, null, 0.004);   // the doors' shut lines
        for (const id of ['crte', 'nalepke', 'celjusti', 'zamasek']) K.deli(id, () => {});   // (stock: none; the garage's over the paint, the fuel cap)
        K.deli('soncni_pas', () => {});   // (stock: none; the garage's across the windscreen's top)
        // ---- the front wings: high over the lid, round lamps upright at their noses (skins on the loft's shoulders: from its belt over the
        //      crest and down to the lid's edge, a gutter by the lid), in the fenders ----
        const WC = [[0.7, 0.835, 0.69], [0.95, 0.855, 0.675], [1.25, 0.858, 0.66], [1.55, 0.842, 0.64], [1.85, 0.808, 0.62], [2.04, 0.775, 0.605]];   // x, the crest's height and its z
        for (const sd of [-1, 1]) K.part(sd < 0 ? 'fenderL' : 'fenderR', () => {
          const rings = WC.map(([x, yc, zc]) => { const yb = L.prop(x, 'ybelt'), w = L.prop(x, 'w'), yt = L.prop(x, 'yt'), wt = L.prop(x, 'wt');
            return [[x, yb, sd * w], [x, yb + 0.7 * (yc - yb), sd * (w - 0.25 * (w - zc))], [x, yc, sd * zc], [x, yc - 0.45 * (yc - yt), sd * (zc - 0.3 * (zc - wt))], [x, yt, sd * wt]]; });
          K.skin(rings, P, P, P);
        });
        K.part('hood', () => K.deli('hauba', () => {}));   // (stock: none; the garage's lid top between the wings: mounts.hauba)
        // ---- the head lamps: each wing's whole nose (LAMP), its lens bulging out of it, a slim chrome frame round it, in the fenders (the
        //      garage's lamps in their place, the same outline: K.deli, mounts.zarometi) ----
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.041, 0.61, sd * 0.605, 0.1, { polys: [LAMP], ring: CH, ringW: 0.005, bulge: 0.04, d: 0.02, host: sd < 0 ? 'headL' : 'headR' }); });
        // ---- the hips: the rear wings' shoulders over the driven wheels, flaring out behind the doors (skins on the loft's low belt: over the
        //      crest, then in under the sail and the quarter window; at the tail a valley by the engine lid), in the quarters ----
        const HC = [[-0.5, 0, 0], [-0.65, 0.8, 0.85], [-0.835, 0.82, 0.862], [-1.02, 0.83, 0.865], [-1.39, 0.825, 0.862], [-1.8, 0.8, 0.845], [-2.05, 0.745, 0.775]];   // x, the crest's height and its z (0: none, at the door)
        for (const sd of [-1, 1]) K.part(sd < 0 ? 'quarterL' : 'quarterR', () => {
          const rings = HC.map(([x, yc, zc]) => { const yb = L.prop(x, 'ybelt'), w = L.prop(x, 'w'), yt = L.prop(x, 'yt'), wt = L.prop(x, 'wt');
            if (!yc) return [0, 1, 2, 3].map(() => [x, yb, sd * w]);
            const ze = zc - 0.08, ye = yb + (w - ze) / (w - wt) * (yt - yb) - 0.004;   // (the inner edge just under the window band)
            return [[x, yb, sd * w], [x, yb + 0.55 * (yc - yb), sd * (Math.max(w, zc) + 0.02)], [x, yc, sd * zc], [x, ye, sd * ze]]; });
          K.skin(rings, P, null, P);
        });
        // ---- the wipers on the cowl ----
        for (const z of [-0.5, 0.06]) K.bar([0.67, L.topY(0.67, z) + 0.012, z], [0.58, L.topY(0.58, z + 0.42) + 0.012, z + 0.42], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the whale tail on the engine lid (the wing): its deck over the lid, the rubber lip round its edge, the intake grille ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: mounts.krilo)
          const st = [[-1.48, 0, 0.44], [-1.62, 0.975, 0.52], [-1.82, 0.985, 0.58], [-2.0, 0.985, 0.6], [-2.09, 1.015, 0.6]];   // x, the deck's height (0: on the lid), its half width
          const rings = st.map(([x, yt, zo]) => {
            const end = x < -2.04, y0 = (z) => (end ? 0.945 : L.topY(x, z) - 0.012), top = yt || L.topY(x, 0) + 0.006, zi = zo - 0.035, zb = end ? zo : zo + 0.03;
            return [[x, y0(-zb), -zb], [x, top - 0.02, -zo], [x, top, -zi], [x, top, zi], [x, top - 0.02, zo], [x, y0(zb), zb]]; });
          K.skin(rings, (k, e) => e === 1 || e === 3 || (k === 3 && e === 2) ? B : P, P, B);
          K.rect(-1.8, 0.992, 0, 0.28, 0.68, B, { dir: 'y' });                                            // the intake grille on the deck
          for (const x of [-1.71, -1.77, -1.83, -1.89]) K.rect(x, 0.996, 0, 0.022, 0.64, [0.2, 0.2, 0.21], { dir: 'y' });
        }), { noCrush: true, noDent: true, hinge: [[-1.48, 0.94, -0.4], [-1.48, 0.94, 0.4]] });
        // ---- the impact bumpers: rounded, short black bellows at their ends, a rubber strip along the face, the plates; the front one with
        //      the indicators and a black lip under it ----
        const prof = [[0.07, -0.14], [-0.045, -0.14], [-0.065, -0.08], [-0.065, 0.08], [-0.045, 0.14], [0.07, 0.14]];   // (u in, v up)
        const bcol = (n) => (k, e) => k === 0 || k === n - 2 ? B : e === 5 ? D : P;
        const zm = K.fitted && K.fitted.zmigavci;   // (the garage's indicators: the stock ones go)
        K.part('bumperF', () => {
          const path = [[1.7, 0.37, -0.787], [1.76, 0.37, -0.785], [1.98, 0.37, -0.74], [2.065, 0.37, -0.6], [2.065, 0.37, 0.6], [1.98, 0.37, 0.74], [1.76, 0.37, 0.785], [1.7, 0.37, 0.787]];
          K.sweep(prof, path, bcol(path.length), { capA: B, capB: B });
          K.rect(2.131, 0.455, 0, 1.2, 0.04, B);                                                          // the rubber strip
          if (!zm) for (const sd of [-1, 1]) K.rect(2.131, 0.385, sd * 0.47, 0.17, 0.06, K.rgb(0xff9a1e));   // the indicators
          K.rect(2.131, 0.32, 0, 0.46, 0.1, [0.93, 0.93, 0.9]);                                          // the plate
          K.deli('maska', () => {});                                                                      // (stock: none; the garage's grille in the slot between the indicators: mounts.maska)
          K.deli('aero', () => K.box(1.99, 0.14, 0, 0.16, 0.09, 1.38, 0, B));                            // the lip under it (the garage's kit in its place: mounts.aero)
          K.deli('relijske_luci', () => {});   // (stock: none; the garage's on the bumper, before the lid's edge, the roof: mounts.relijske_luci)
        }, { hinge: [[2.05, 0.3, -0.6], [2.05, 0.3, 0.6]] });
        K.deli('zmigavci', () => {});   // (the stock ones above; the garage's on the bumper, the front wings, the rear bumper, the mirrors)
        K.part('bumperR', () => {
          const path = [[-1.78, 0.38, 0.818], [-1.84, 0.38, 0.81], [-1.97, 0.38, 0.77], [-2.05, 0.38, 0.62], [-2.05, 0.38, -0.62], [-1.97, 0.38, -0.77], [-1.84, 0.38, -0.81], [-1.78, 0.38, -0.818]];
          K.sweep(prof, path, bcol(path.length), { capA: B, capB: B });
          K.rect(-2.116, 0.465, 0, 1.24, 0.04, B, { dir: '-x' });
          K.box(-2.113, 0.305, 0, 0.006, 0.11, 0.5, 0, [0.93, 0.93, 0.9], null, true, { part: 'plate' });   // (the plate: a thin plate, a part of its own)
          K.deli('auspuh', () => K.exhaust(-2.08, 0.19, -0.42, 0.045, 0.22, { part: 'bumperR' }));   // (the garage's in its place: mounts.auspuh)
        }, { hinge: [[-2.04, 0.3, -0.6], [-2.04, 0.3, 0.6]] });
        K.deli('prtljaznik', () => {});   // (stock: none; the garage's engine lid top under the whale tail)
        K.deli('vlecne_kljuke', () => {});   // (stock: none; the garage's on the bumpers' faces)
        K.deli('lovilci_blata', () => {});   // (stock: none; the garage's behind the wheels, the sills' guards)
        // ---- the tail: the full-width light bar under the engine lid (one lamp each half: it lights right across; each half a part of its
        //      own, with a dark triangle hidden in it: the lamp is in the tail mesh, the part needs some of the body's) ----
        K.rect(-2.052, 0.655, 0, 1.54, 0.15, B, { dir: '-x', part: 'body' });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', q = [[-2.07, 0.69, sd * 0.06], [-2.07, 0.62, sd * 0.06], [-2.05, 0.62, sd * 0.7]];
          K.face(sd > 0 ? q : q.reverse(), [0.3, 0.04, 0.04], { host: tp }); K.tailLamp(-2.054, 0.655, sd * 0.38, 0.76, 0.1, { host: tp }); } });   // (the garage's in their place: mounts.zadnje_luci)
        // ---- the door mirrors (flag mirrors in the paint) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.55, 0.89, sd * 0.87, { w: 0.09, h: 0.075, d: 0.14, z0: sd * 0.785 }); });   // (the garage's in their place: mounts.ogledala)
        K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena', 'zaluzije']) K.deli(id, () => {}); });   // (stock: none; the garage's on the roof and the fastback's glass)
        // ---- hinges: the lids at their edges by the glass, the doors at the front ----
        K.hinge('hood', [0.72, 0.84, -0.4], [0.72, 0.84, 0.4]);
        K.hinge('trunk', [-1.32, 0.97, -0.4], [-1.32, 0.97, 0.4]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.68, 0.3, sd * 0.79], [0.68, 0.8, sd * 0.79]);
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin of a rear-engined sports coupe
        //      of its day (below); the flat six behind the rear axle with its fan housing; the spare wheel and the tank under the front lid ----
        { const IN = { inner: true, part: 'body' }, PL = [0.1, 0.1, 0.11], PL2 = [0.15, 0.15, 0.16], PL3 = [0.25, 0.25, 0.26], BLK = [0.04, 0.04, 0.045];
          const SEAT = [0.36, 0.2, 0.12], SEAT2 = [0.25, 0.135, 0.08], CORD = [0.52, 0.35, 0.21], CARP = [0.15, 0.105, 0.075], MAT = [0.085, 0.07, 0.06], ALU = [0.56, 0.57, 0.6], WH = [0.93, 0.93, 0.9], NEEDLE = [0.95, 0.4, 0.08];
          const BK = [-1, 0, 0], UP = [0, 1, 0], DZ = -0.36, inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats; DZ: the driver's middle, left)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o || IN); };
          // (every triangle where it is seen: slab a plate, brick a box, both without the faces that look along the skip directions, which are
          // sunk in the part next to them; dial a flat disc facing back)
          const solid = (F, m, col, colTop, skip, o) => { for (const f of F) { const c = [0, 1, 2].map((i) => f.reduce((q, v) => q + v[i], 0) / f.length - m[i]), l = Math.hypot(c[0], c[1], c[2]);
            if (!skip.some((d) => (c[0] * d[0] + c[1] * d[1] + c[2] * d[2]) / l > 0.8)) face(f, c[1] / l > 0.8 ? colTop : col, c, o); } };
          const slab = (pts, th, col, skip) => { const [a, b, c] = pts, u = [0, 1, 2].map((i) => b[i] - a[i]), v = [0, 1, 2].map((i) => c[i] - a[i]);
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) / th * 2;
            const A = pts.map((q) => q.map((x, i) => x + n[i] / l)), B = pts.map((q) => q.map((x, i) => x - n[i] / l));
            solid([A, B].concat(pts.map((q, i) => { const j = (i + 1) % pts.length; return [A[i], A[j], B[j], B[i]]; })), [0, 1, 2].map((i) => pts.reduce((q, w) => q + w[i], 0) / pts.length), col, col, skip); };
          const brick = (x0, x1, y0, y1, z0, z1, col, colTop, skip, o) => solid([[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]]
            .concat([x0, x1].map((x) => [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]]), [z0, z1].map((z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]])), [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], col, colTop, skip, o);   // (no bottom; o: another host than the body)
          const dial = (x, y, z, rr, n, col) => { const q = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; q.push([x, y + Math.cos(a) * rr, z + Math.sin(a) * rr]); } face(q, col, BK); };
          // the carpet: the floor, the low tunnel (the shift rod's, no shaft in it), the toe board, the +2 seats' pan over the gearbox, the
          // bulkhead to the engine and the shelf on it under the rear window
          face([[-1.3, 0.202, 0.7], [0.7, 0.202, 0.7], [0.7, 0.202, -0.7], [-1.3, 0.202, -0.7]], CARP, UP);
          brick(-0.72, 0.68, 0.198, 0.268, -0.08, 0.08, CARP, CARP, [[1, 0, 0], [-1, 0, 0]]);
          for (const sd of [-1, 1]) face([[0.02, 0.204, sd * 0.13], [0.02, 0.204, sd * 0.6], [0.56, 0.204, sd * 0.6], [0.56, 0.204, sd * 0.13]], MAT, UP);   // (the front mats)
          face([[0.57, 0.2, -0.7], [0.57, 0.2, 0.7], [0.7, 0.44, 0.7], [0.7, 0.44, -0.7]], CARP, [-1, 0.5, 0]);
          face([[0.7, 0.44, -0.7], [0.7, 0.44, 0.7], [0.7, 0.63, 0.7], [0.7, 0.63, -0.7]], CARP, BK);   // (on up behind the dashboard: the tank showed under it)
          // the front trunk's rear wall, facing forward: the cabin's whole front, door to door, from the floor to the cowl (the dashboard is open
          // in front: with the lid and the wings off one saw under it into the cabin); the tank stands before it, without its bottom and its
          // rear face (towards the wall: nothing sees it)
          face([[0.704, 0.2, -0.785], [0.704, 0.2, 0.785], [0.704, 0.8, 0.785], [0.704, 0.8, -0.785]], PL2, [1, 0, 0]);
          brick(0.84, 1.2, 0.24, 0.48, -0.5, 0.5, [0.5, 0.51, 0.53], [0.5, 0.51, 0.53], [BK]);
          brick(-1.29, -0.69, 0.198, 0.298, -0.65, 0.65, CARP, CARP, [BK, [0, 0, 1], [0, 0, -1]]);   // (its top and its front: the sides at the walls, the rear in the bulkhead)
          face([[-1.3, 0.2, -0.62], [-1.3, 0.2, 0.62], [-1.3, 0.8, 0.62], [-1.3, 0.8, -0.62]], CARP, [1, 0, 0]);
          face([[-1.3, 0.8, -0.62], [-1.3, 0.8, 0.62], [-1.21, 0.8, 0.62], [-1.21, 0.8, -0.62]], PL2, UP);
          // the dashboard: one skin across (a padded roll on top, an upright face, its ends low under the pillars' feet); the pod on the
          // driver's side (left) with its brow over five round dials in a row, the big rev counter in the middle (rims, the scales' ticks,
          // its red zone, the needles); the light switch left of the column; two vents and the radio (its lit scale, two
          // knobs) in the middle, the glovebox's lid with its lock, a bright strip along the passenger's side
          const prof = (z, t) => [[0.7, 0.79], [0.58, 0.8 + 0.045 * t], [0.42, 0.8 + 0.04 * t], [0.37, 0.8], [0.37, 0.66], [0.41, 0.6], [0.6, 0.57]].map(([x, y]) => [x, y, z]);
          K.skin([[-0.74, 0], [-0.62, 1], [0.62, 1], [0.74, 0]].map(([z, t]) => prof(z, t)), (k, e) => e === 3 ? PL2 : PL, PL, PL, IN);
          brick(0.368, 0.488, 0.8, 0.84, DZ - 0.27, DZ + 0.27, PL, PL, [[1, 0, 0], [-1, 0, 0], UP]);   // (the pod's cheeks, between the dials' panel and the brow)
          K.box(0.4, 0.84, DZ, 0.17, 0.022, 0.58, 0, PL, PL, false, IN);
          face([[0.3665, 0.7, DZ - 0.265], [0.3665, 0.7, DZ + 0.265], [0.3665, 0.838, DZ + 0.265], [0.3665, 0.838, DZ - 0.265]], BLK, BK);
          for (const [dz, r, n, nt, na] of [[-0.185, 0.034, 6, 0, 0.9], [-0.1, 0.043, 8, 3, 0.35], [0, 0.054, 10, 6, 0.62], [0.1, 0.043, 8, 3, 0.2], [0.185, 0.034, 6, 0, 0.5]]) { const z = DZ + dz, y = 0.768;
            const ang = (u) => Math.PI * (1.25 - u * 1.5), q = (a, s, w) => [0.3635, y + Math.sin(a) * r * s + Math.cos(a) * w, z - Math.cos(a) * r * s + Math.sin(a) * w];   // (the scale: 270 degrees, clockwise from lower left)
            dial(0.3655, y, z, r + 0.006, n, ALU); dial(0.3645, y, z, r, n, [0.02, 0.02, 0.025]);
            for (let i = 0; i < nt; i++) { const a = ang(i / (nt - 1)); face([q(a, 0.7, -0.003), q(a, 0.7, 0.003), q(a, 0.94, 0.003), q(a, 0.94, -0.003)], nt === 6 && i > 3 ? [0.85, 0.1, 0.06] : WH, BK); }
            const a = ang(na); face([q(a + Math.PI, 0.12, -0.004), q(a + Math.PI, 0.12, 0.004), [0.363, y + Math.sin(a) * r * 0.86, z - Math.cos(a) * r * 0.86]], NEEDLE, BK); }
          dial(0.3685, 0.755, DZ - 0.32, 0.017, 6, PL3);
          for (const z of [0.04, 0.18]) { face([[0.3685, 0.75, z - 0.058], [0.3685, 0.75, z + 0.058], [0.3685, 0.79, z + 0.058], [0.3685, 0.79, z - 0.058]], [0.03, 0.03, 0.035], BK);
            for (const y of [0.761, 0.775]) face([[0.3675, y, z - 0.055], [0.3675, y, z + 0.055], [0.3675, y + 0.004, z + 0.055], [0.3675, y + 0.004, z - 0.055]], PL3, BK); }
          face([[0.3685, 0.678, 0.0], [0.3685, 0.678, 0.22], [0.3685, 0.732, 0.22], [0.3685, 0.732, 0.0]], BLK, BK);
          face([[0.3675, 0.698, 0.06], [0.3675, 0.698, 0.16], [0.3675, 0.716, 0.16], [0.3675, 0.716, 0.06]], [0.95, 0.62, 0.16], BK);
          for (const z of [0.03, 0.19]) dial(0.367, 0.705, z, 0.013, 6, ALU);
          face([[0.3685, 0.675, 0.31], [0.3685, 0.675, 0.69], [0.3685, 0.775, 0.69], [0.3685, 0.775, 0.31]], [0.2, 0.2, 0.21], BK);
          dial(0.3675, 0.755, 0.5, 0.011, 6, ALU);
          face([[0.3685, 0.787, 0.27], [0.3685, 0.787, 0.72], [0.3685, 0.793, 0.72], [0.3685, 0.793, 0.27]], ALU, BK);
          // the steering wheel: a thin round rim (a skin round the column's axis, its top leaning away from the driver), three spokes, the
          // padded hub, the column into the dashboard with its two stalks
          { const C = [0.2, 0.83, DZ], ax = [0.78, -0.62], e2 = [-ax[1], ax[0]], R = 0.185, rr = 0.016, NR = 10;
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= NR; i++) { const a = i / NR * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.045, 0.012), at(a, R - rr, 0), 0.012, PL2, inn({ n: 3 }));
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.03), 0.052, PL, inn({ n: 6, capA: PL2, capB: null }));
            K.bar(at(0, 0, 0.03), at(0, 0, 0.3), 0.03, PL, inn());
            K.bar(at(0, -0.15, 0.08), at(0, 0.15, 0.08), 0.007, BLK, inn({ n: 3 })); }   // (the stalks: one bar through the column)
          // the front seats: one-piece sports seats, the back running up into the head rest (no higher than the old seats' backs: the roof's
          // room to cave in, crash.test.mjs), leather bolsters round a lighter pleated middle; the belts across
          const bp = (s, f, z) => [-0.52 - 0.287 * s + 0.958 * f, 0.44 + 0.958 * s + 0.287 * f, z];   // (a point of the back: s up along it, f out of its middle to the front)
          const DN = [[0.287, -0.958, 0]], DN2 = DN.concat([[-0.958, -0.287, 0]]);   // (the feet of the backs, sunk in the cushions; the bolsters' rear edges, in the back)
          for (const sd of [-1, 1]) { const z = sd * 0.36;
            K.box(-0.3, 0.3, z, 0.5, 0.12, 0.42, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) brick(-0.53, -0.07, 0.38, 0.465, z + s2 * 0.215 - 0.03, z + s2 * 0.215 + 0.03, SEAT2, SEAT, [BK]);   // (their rear ends under the back's bolsters)
            face([[-0.5, 0.4225, z - 0.15], [-0.048, 0.4225, z - 0.15], [-0.048, 0.4225, z + 0.15], [-0.5, 0.4225, z + 0.15]], CORD, UP);
            face([[-0.048, 0.35, z - 0.15], [-0.048, 0.35, z + 0.15], [-0.048, 0.4225, z + 0.15], [-0.048, 0.4225, z - 0.15]], CORD, [1, 0, 0]);   // (the middle runs down over the front edge)
            if (K.hi) for (const x of [-0.36, -0.22]) face([[x, 0.4235, z - 0.15], [x + 0.008, 0.4235, z - 0.15], [x + 0.008, 0.4235, z + 0.15], [x, 0.4235, z + 0.15]], SEAT2, UP);
            slab([bp(-0.04, 0, z - 0.2), bp(-0.04, 0, z + 0.2), bp(0.47, 0, z + 0.17), bp(0.47, 0, z - 0.17)], 0.09, SEAT, DN);
            for (const s2 of [-1, 1]) slab([bp(0, 0.085, z + s2 * 0.215), bp(0, -0.02, z + s2 * 0.215), bp(0.4, -0.02, z + s2 * 0.2), bp(0.4, 0.06, z + s2 * 0.2)], 0.055, SEAT, DN2);
            slab([bp(0.44, 0, z - 0.13), bp(0.44, 0, z + 0.13), bp(0.585, 0, z + 0.09), bp(0.585, 0, z - 0.09)], 0.08, SEAT, DN);   // (narrower at its top)
            face([bp(0.05, 0.048, z - 0.14), bp(0.05, 0.048, z + 0.14), bp(0.41, 0.048, z + 0.125), bp(0.41, 0.048, z - 0.125)], CORD, [1, 0.3, 0]);
            if (K.hi) for (const s of [0.17, 0.29]) face([bp(s, 0.049, z - 0.135), bp(s, 0.049, z + 0.135), bp(s + 0.008, 0.049, z + 0.135), bp(s + 0.008, 0.049, z - 0.135)], SEAT2, [1, 0.3, 0]);
            K.bar(bp(0.45, 0.06, z + sd * 0.2), [-0.4, 0.46, z - sd * 0.17], 0.012, [0.3, 0.3, 0.32], inn({ n: 3 }));
            face([[-0.425, 0.425, z - sd * 0.19], [-0.395, 0.425, z - sd * 0.19], [-0.395, 0.425, z - sd * 0.17], [-0.425, 0.425, z - sd * 0.17]], [0.7, 0.12, 0.08], UP); }
          // the +2 seats: two small buckets on the pan (their middles pleated like the front ones)
          for (const sd of [-1, 1]) { const z = sd * 0.3;
            brick(-1.11, -0.75, 0.298, 0.388, z - 0.2, z + 0.2, SEAT2, SEAT, [BK]);
            face([[-1.08, 0.3895, z - 0.13], [-0.78, 0.3895, z - 0.13], [-0.78, 0.3895, z + 0.13], [-1.08, 0.3895, z + 0.13]], CORD, UP);
            slab([[-1.088, 0.37, z - 0.2], [-1.088, 0.37, z + 0.2], [-1.25, 0.78, z + 0.19], [-1.25, 0.78, z - 0.19]], 0.07, SEAT, DN);
            face([[-1.073, 0.45, z - 0.13], [-1.073, 0.45, z + 0.13], [-1.199, 0.77, z + 0.125], [-1.199, 0.77, z - 0.125]], CORD, [1, 0.3, 0]);
            if (K.hi) { face([[-0.934, 0.3905, z - 0.13], [-0.926, 0.3905, z - 0.13], [-0.926, 0.3905, z + 0.13], [-0.934, 0.3905, z + 0.13]], SEAT2, UP);
            face([[-1.133, 0.606, z - 0.128], [-1.133, 0.606, z + 0.128], [-1.136, 0.614, z + 0.128], [-1.136, 0.614, z - 0.128]], SEAT2, [1, 0.3, 0]); } }
          // on the tunnel: the gear lever (its leather gaiter, the knob with the pattern's cap), the hand brake between the seats
          K.cyl([0.1, 0.268, 0], [0.1, 0.335, 0], 0.05, [0.07, 0.07, 0.075], inn({ n: 5, r2: 0.018, capA: null, capB: null }));
          K.bar([0.1, 0.32, 0], [0.06, 0.55, 0], 0.008, ALU, inn({ n: 3 }));
          K.cyl([0.063, 0.536, 0], [0.056, 0.586, 0], 0.017, BLK, inn({ n: 5, r2: 0.025, capA: null, capB: [0.78, 0.78, 0.75] }));
          K.bar([-0.44, 0.272, 0], [-0.2, 0.35, 0], 0.012, ALU, inn({ n: 3 }));
          K.bar([-0.22, 0.3435, 0], [-0.13, 0.3725, 0], 0.018, BLK, inn());
          // the pedals, standing on the floor (hinged at their feet): the clutch, the brake, the long throttle (no interior mirror: hanging
          // from the roof it would hold the roof up, crash.test.mjs's roof field)
          for (const [dz, w, y0] of [[-0.11, 0.03, 0.29], [-0.01, 0.03, 0.29], [0.11, 0.02, 0.215]]) { const z = DZ + dz;
            face([[0.575 + (y0 - 0.21) * 0.35, y0, z - w], [0.575 + (y0 - 0.21) * 0.35, y0, z + w], [0.63, 0.37, z + w], [0.63, 0.37, z - w]], [0.06, 0.06, 0.065], [-0.9, 0.35, 0]);
            if (y0 > 0.25) face([[0.57, 0.2, z - 0.007], [0.57, 0.2, z + 0.007], [0.61, 0.31, z + 0.007], [0.61, 0.31, z - 0.007]], PL3, [-0.9, 0.35, 0]); }   // (their stems: flat bars)
          // the doors' cards (inside each door, going with it): leatherette under a black roll, the arm rest with its pull, the pocket along
          // the foot, the release, the window's crank, the speaker
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.725, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', r = (x, y, d, w, h, col) => K.rect(x, y, z - sd * d, w, h, col, Object.assign({ dir }, oo));
            r(0.1, 0.54, 0, 1.12, 0.46, SEAT); r(0.1, 0.75, 0.002, 1.12, 0.05, PL);
            r(0.02, 0.63, 0.002, 0.74, 0.1, CORD);
            brick(-0.22, 0.22, 0.535, 0.58, z - sd * 0.035 - 0.035, z - sd * 0.035 + 0.035, PL, PL2, [[0, 0, sd]], oo);   // (their faces on the card left out)
            brick(-0.38, 0.54, 0.31, 0.44, z - sd * 0.03 - 0.03, z - sd * 0.03 + 0.03, SEAT2, BLK, [[0, 0, sd]], oo);
            r(0.33, 0.69, 0.003, 0.1, 0.028, ALU);
            r(0.5, 0.52, 0.003, 0.13, 0.11, BLK);
            K.bar([0.46, 0.63, z - sd * 0.004], [0.4, 0.6, z - sd * 0.035], 0.008, ALU, { n: 3, inner: true, host }); }
          // behind the bulkhead (the crankcase: K.engine below): the cylinder banks, lying flat (no bottoms, as the spare wheel's and the
          // tank's below: the underside's pans cover them), and the upper part of the cooling fan's housing (its foot is in the crankcase)
          for (const sd of [-1, 1]) brick(-1.89, -1.37, 0.3, 0.5, sd * 0.34 - 0.11, sd * 0.34 + 0.11, [0.27, 0.27, 0.29], [0.27, 0.27, 0.29], [[0, 0, 1], [0, 0, -1]]);   // (their sides: in the crankcase, under the valve covers)
          { const arc = (x) => [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = (i * 36 - 18) * Math.PI / 180; return [x, 0.6 + Math.sin(a) * 0.17, Math.cos(a) * 0.17]; }), A = arc(-1.84), B = arc(-1.72), HO = [0.22, 0.22, 0.23];
            for (let i = 0; i < 6; i++) face([A[i], B[i], B[i + 1], A[i + 1]], HO, [0, Math.sin(i * Math.PI / 5), Math.cos(i * Math.PI / 5)]);
            face(A.slice(0, 6), [0.55, 0.3, 0.1], BK); face(B.slice(2), HO, [1, 0, 0]); } }   // (the corners in the crankcase left out)
        // ---- the underside, for the garage's view from below (the lift), in the inner block (the user's decision 22. 12.): no paint on it,
        //      never dented (sub-range 'dno' of the body). A rear engine and rear drive: no shaft under the cabin. Normalni (the inner
        //      block's 1400 nearly all the cabin's): the pans (front trunk, cabin, the rise over the rear axle, the tail) and the transaxle.
        //      Visoki (1750): from the nose the pan under the front trunk, the front cross-member with the lower arms, the cabin's pan
        //      between the sills, the channel over the rear axle (the half shafts run in it from the transaxle to the hubs), the trailing
        //      arms, the engine's guard, the silencer across the tail (it goes with the rear bumper, as the garage's; not drawn under a
        //      garage exhaust: that one brings its own drum, mounts.auspuh); the tank's foot and the spare wheel's well, the rack and its
        //      rods, the arms' rear legs, the brake and fuel lines, the gear rod, the differential, the torsion tube, the heat exchangers
        //      (one set, here only), the tank's and the silencer's straps ----
        K.inner(() => { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const WZ = 0.556, hi = K.hi;   // (WZ: the wheel houses' inner walls)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, w, col) => fc([[x0, y0, -w], [x1, y1, -w], [x1, y1, w], [x0, y0, w]], col || PAN, [0, -1, 0]);   // (a strip of the floor from x0 to x1, half width w, seen from below)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1; open: a wall left out, 3 the one at x0)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB, open) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { if (i === open) continue; const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          K.part('body', () => {
            if (!hi) {   // (Normalni, 18 triangles: the cabin's pan falls in with the sills' feet, the rear one rises to a ridge over the axle)
              pan(0.88, 0.173, 1.72, 0.228, WZ); pan(-0.65, 0.18, 0.88, 0.173, 0.72);
              pan(-1.02, 0.335, -0.65, 0.18, WZ); pan(-1.39, 0.218, -1.02, 0.335, WZ); pan(-1.8, 0.222, -1.39, 0.218, 0.84);
              tub(-1.3, -0.6, 0, 0.085, 0.172, 0.3, 0.05, ALU, ALU2, 3);   // the transaxle: ahead of the engine, its rear end against the crankcase
              return; }
            pan(0.88, 0.2, 1.62, 0.224, WZ);   // under the front trunk, between the wheel houses (the nose's: below)
            pan(-0.65, 0.2, 0.88, 0.2, 0.72);   // the cabin's, between the sills
            for (const sd of [-1, 1]) fc([[-0.65, 0.17, sd * 0.72], [0.88, 0.17, sd * 0.72], [0.88, 0.2, sd * 0.72], [-0.65, 0.2, sd * 0.72]], PAN, [0, 0, -sd]);   // (the sills' inner faces)
            pan(-0.86, 0.218, -0.65, 0.2, WZ);
            fc([[-0.86, 0.218, -WZ], [-0.86, 0.335, -WZ], [-0.86, 0.335, WZ], [-0.86, 0.218, WZ]], PAN, [-1, 0, 0]); pan(-1.18, 0.335, -0.86, 0.335, WZ, PAN2);   // the channel over the rear axle
            fc([[-1.18, 0.218, -WZ], [-1.18, 0.335, -WZ], [-1.18, 0.335, WZ], [-1.18, 0.218, WZ]], PAN, [1, 0, 0]);
            pan(-1.39, 0.218, -1.18, 0.218, WZ); pan(-1.8, 0.222, -1.39, 0.218, 0.84);   // behind the axle, under the engine, between the rear wings
            tub(-1.3, -0.6, 0, 0.085, 0.172, 0.3, 0.05, ALU, ALU2);   // the transaxle: ahead of the engine, the differential on the axle's line
            for (const sd of [-1, 1]) {
              K.bar([-1.02, 0.262, sd * 0.12], [-1.02, 0.305, sd * 0.61], 0.02, STL, { n: 3 });   // the half shafts
              K.bar([-0.7, 0.2, sd * 0.34], [-1.02, 0.29, sd * 0.6], 0.02, STL, { n: 3 });   // the rear trailing arms
              K.bar([1.25, 0.2, sd * 0.3], [1.25, 0.205, sd * 0.62], 0.016, STL, { n: 3 }); }   // the front lower arms
            tub(1.215, 1.285, 0, 0.31, 0.186, 0.215, 0.008, STL);   // the front cross-member
            tub(-1.74, -1.36, 0, 0.3, 0.186, 0.22, 0.06, [0.16, 0.16, 0.17], [0.19, 0.19, 0.2]);   // the engine's guard
            tub(0.84, 1.06, 0, 0.4, 0.186, 0.21, 0.02, [0.3, 0.31, 0.33]);   // the tank's foot under the front trunk
            for (const x of [0.89, 1.01]) pan(x - 0.012, 0.184, x + 0.012, 0.184, 0.43, STL);   // its straps
            K.cyl([1.55, 0.196, 0], [1.55, 0.226, 0], 0.26, PAN2, { n: 6, capB: null });   // the spare wheel's well
            K.bar([1.37, 0.196, -0.36], [1.37, 0.196, 0.36], 0.016, ALU2, { n: 3 });   // the steering rack, its track rods
            for (const sd of [-1, 1]) {
              K.bar([1.37, 0.196, sd * 0.36], [1.33, 0.203, sd * 0.62], 0.008, STL, { n: 3 });
              K.bar([1.0, 0.198, sd * 0.32], [1.25, 0.203, sd * 0.6], 0.013, STL, { n: 3 });   // the front arms' rear legs
              K.bar([-1.4, 0.222, sd * 0.45], [-1.77, 0.212, sd * 0.42], 0.04, EXH, { n: 4 }); }   // the heat exchangers under the heads, beside the guard, back into the silencer
            K.bar([-0.8, 0.194, -0.22], [1.2, 0.194, -0.22], 0.005, CU, { n: 3 });   // the brake line along the floor
            K.bar([-1.36, 0.208, 0.22], [1.0, 0.194, 0.22], 0.006, [0.13, 0.13, 0.14], { n: 3 });   // the fuel line from the tank to the engine
            K.bar([-0.6, 0.19, 0], [0.3, 0.192, 0], 0.008, STL, { n: 3 });   // the gear rod
            K.cyl([-1.02, 0.262, -0.14], [-1.02, 0.262, 0.14], 0.085, ALU2, { n: 5 });   // the differential
            K.bar([-0.72, 0.19, -0.5], [-0.72, 0.19, 0.5], 0.022, STL, { n: 3 });   // the torsion tube
          }, { sub: 'dno', noCrush: true });
          // the nose's pan, from the wheel houses across to the bumper's foot, corner to corner (it was open there); not in 'dno': it gives with the nose in a crash
          K.part('body', () => fc([[1.61, 0.222, -0.785], [1.99, 0.234, -0.71], [1.99, 0.234, 0.71], [1.61, 0.222, 0.785]], PAN, [0, -1, 0]));
          if (hi && !(K.fitted && K.fitted.auspuh)) K.part('bumperR', () => {   // (the engine's one silencer, Visoki only: Normalni's inner block is the same under every garage part, tests/deli.test.js; the garage's exhaust brings its own drum)
            K.cyl([-1.81, 0.2, -0.46], [-1.81, 0.2, 0.4], 0.05, EXH, { n: 6 });   // the silencer across the tail, the stock pipe out of its left end
            for (const z of [-0.3, 0.24]) fc([[-1.866, 0.147, z - 0.011], [-1.754, 0.147, z - 0.011], [-1.754, 0.147, z + 0.011], [-1.866, 0.147, z + 0.011]], STL, [0, -1, 0]);   // its straps
          }, { sub: 'dno' }); });
        K.engine(-1.63, 0.26, 0, { l: 0.6, w: 0.46, h: 0.44, col: [0.42, 0.43, 0.45], cover: [0.14, 0.14, 0.15] });   // (the crankcase, its fan on top)
        K.cyl([1.55, 0.24, 0], [1.55, 0.4, 0], 0.27, [0.06, 0.06, 0.065], { n: 8, inner: true, part: 'body', capA: null, capB: [0.55, 0.56, 0.6] });
        // ---- the flat six's own parts and the front trunk's (KOLIBRI's bay, this car's own engine): air cooled, three cylinders lying to
        //      each side of the crankcase, the upright fan on the alternator at the rear, belt driven off the crankshaft; dry sump (the oil
        //      tank in the right hip behind the wheel, the oil's cooler in the nose); the silencer and the heat exchangers: the underside's
        //      (one of each). The garage's hidden parts' places stay free: the banks' tops (the filter left; the turbos and the ECU
        //      right), the intercooler's slab at the crankcase's front. Visoki: the runners round, the oil filter, the oil tank's filler
        //      and line, the cooler's line, the distributor's leads, the fan's vanes, the fins, the covers' ribs, the battery's poles ----
        { const o = { inner: true, part: 'body' }, O = (q) => Object.assign(q, o), hi = K.hi;
          const ALU = [0.6, 0.61, 0.64], STL = [0.34, 0.34, 0.36], RUB = [0.07, 0.07, 0.075], BLKP = [0.1, 0.1, 0.11];
          for (const sd of [-1, 1]) {
            K.box(-1.63, 0.32, sd * 0.47, 0.46, 0.16, 0.04, 0, ALU, null, true, o);                       // the valve covers, at the heads' outer faces
            for (const x of [-1.665, -1.6, -1.535]) {                                                      // the intake runners, from the plenum down (Normalni: flat)
              if (hi) K.bar([x, 0.74, sd * 0.14], [x, 0.58, sd * 0.165], 0.018, ALU, O({ n: 3 }));
              else K.face(sd < 0 ? [[x - 0.018, 0.74, sd * 0.158], [x + 0.018, 0.74, sd * 0.158], [x + 0.018, 0.58, sd * 0.183], [x - 0.018, 0.58, sd * 0.183]] : [[x + 0.018, 0.74, sd * 0.158], [x - 0.018, 0.74, sd * 0.158], [x - 0.018, 0.58, sd * 0.183], [x + 0.018, 0.58, sd * 0.183]], ALU, o); }
            K.bar([-1.36, 0.5, sd * 0.475], [-1.86, 0.5, sd * 0.475], 0.009, RUB, O({ n: 3 }));           // the ignition leads, along over each valve cover
            K.rect(-1.951, 0.51, sd * 0.075, 0.016, 0.18, RUB, O({ dir: '-x' }));                          // the fan's belt, its two runs
          }
          K.cyl([-1.84, 0.6, 0], [-1.925, 0.6, 0], 0.055, ALU, O({ n: 6, capA: null, capB: null }));     // the alternator in the fan's hub, its pulley
          K.cyl([-1.925, 0.6, 0], [-1.95, 0.6, 0], 0.075, BLKP, O({ n: 6, capA: null }));
          K.cyl([-1.93, 0.42, 0], [-1.95, 0.42, 0], 0.08, BLKP, O({ n: 6, capA: null }));                 // the crankshaft's pulley
          K.box(-1.6, 0.7, 0, 0.2, 0.09, 0.3, 0, [0.5, 0.51, 0.54], [0.66, 0.67, 0.7], true, o);         // the intake plenum over the crankcase (K.engine's tube: its throttle, to the front)
          K.cyl([-1.355, 0.577, 0.19], [-1.355, 0.65, 0.19], 0.024, [0.3, 0.16, 0.1], O({ n: 5, capA: null }));   // the distributor, on the crankcase's front
          K.cyl([-1.5, 0.3, 0.64], [-1.5, 0.6, 0.64], 0.07, [0.2, 0.2, 0.22], O({ n: 6, capA: null }));   // the dry sump's oil tank, in the right hip behind the wheel
          K.deli('filter_zraka', () => {                                                                   // stock: the air box on the left bank, its duct over the crankcase to the front
            K.box(-1.7, 0.5, -0.33, 0.26, 0.11, 0.2, 0, [0.09, 0.09, 0.1], [0.14, 0.14, 0.15], true, o);
            K.bar([-1.58, 0.57, -0.33], [-1.4, 0.62, -0.14], 0.032, RUB, O({ n: 4 })); });
          K.deli('akumulator', () => {                                                                     // stock: the battery in the front trunk (Visoki: its poles, its lead)
            K.box(1.75, 0.24, -0.45, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
            if (!hi) return;
            for (const s of [-1, 1]) K.rect(1.75 + s * 0.06, 0.4105, -0.45, 0.03, 0.03, s < 0 ? [0.45, 0.46, 0.48] : [0.6, 0.14, 0.1], O({ dir: 'y' }));
            K.bar([1.81, 0.415, -0.45], [1.5, 0.25, -0.37], 0.008, [0.6, 0.14, 0.1], O({ n: 3 })); });
          K.cyl([0.88, 0.52, -0.36], [1.06, 0.52, -0.36], 0.035, ALU, O({ n: 4, capA: null }));           // the brakes' master cylinder on the tank's top, its fluid's pot
          K.cyl([1.0, 0.55, -0.36], [1.0, 0.64, -0.36], 0.04, [0.85, 0.84, 0.76], O({ n: 5, capA: null, capB: BLKP }));
          K.box(1.04, 0.48, 0.36, 0.16, 0.13, 0.18, 0, [0.82, 0.84, 0.86], [0.15, 0.3, 0.6], true, o);    // the washer's bottle
          K.box(1.76, 0.27, 0.45, 0.05, 0.15, 0.16, 0, [0.16, 0.16, 0.17], ALU, true, o);                 // the oil's cooler in the nose, ahead of the right arch
          if (hi) {                                                                                        // Visoki
            K.cyl([-1.93, 0.5, 0.16], [-1.99, 0.5, 0.16], 0.035, [0.8, 0.8, 0.76], O({ n: 5, capA: null }));   // the oil filter, on the crankcase's rear
            K.cyl([-1.5, 0.6, 0.64], [-1.5, 0.66, 0.64], 0.03, STL, O({ n: 4, capA: null, capB: [0.85, 0.7, 0.15] }));   // the oil tank's filler
            K.bar([-1.47, 0.38, 0.6], [-1.35, 0.38, 0.5], 0.013, RUB, O({ n: 3 })); K.bar([-1.35, 0.38, 0.5], [-1.35, 0.4, 0.22], 0.013, RUB, O({ n: 3 }));   // (its line to the crankcase)
            K.bar([1.74, 0.34, 0.45], [1.2, 0.3, 0.46], 0.013, RUB, O({ n: 3 }));                         // (the cooler's line back)
            for (const sd of [-1, 1]) {
              K.bar([-1.355, 0.64, 0.19], [-1.36, 0.5, sd * 0.475], 0.009, RUB, O({ n: 3 }));             // (the leads from the distributor to each bank)
              for (const y of [0.36, 0.44]) K.rect(-1.63, y, sd * 0.4905, 0.44, 0.014, [0.72, 0.73, 0.76], O({ dir: sd > 0 ? 'z' : '-z' }));   // (the covers' ribs)
              for (const y of [0.36, 0.44]) K.rect(-1.8905, y, sd * 0.34, 0.2, 0.012, [0.12, 0.12, 0.13], O({ dir: '-x' }));   // (the cylinders' fins, seen from behind)
            }
            for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39, a2 = a + 0.3, f = (q, r) => [-1.842, 0.6 + Math.sin(q) * r, Math.cos(q) * r];   // (the fan's vanes)
              K.face([f(a, 0.065), f(a, 0.158), f(a2, 0.158)], [0.2, 0.12, 0.06], o); }
            for (const y of [0.32, 0.38]) K.rect(1.7345, y, 0.45, 0.15, 0.01, ALU, O({ dir: '-x' }));   // (the cooler's fins)
          }
        }
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (stock: none; the garage's on the flat six, at the wheels)
      },
    },
  });
})();
