/* Prometno vozilo 'nosan' (Promet JAZ, docs/promet-jaz.md) — NOSAN: mini tovornjak s kabino nad prednjo osjo in ravnim kesonom s
   stranicami, ki se spustijo, 3.8 m, v prometu na progah Juzne in Jugovzhodne Azije; uporabnik ga ne izbere. Razred in mere: lahka
   gospodarska vozila, najvecji del gospodarskih v Indiji (SIAM 2024/25), pogosta v Indoneziji in na Filipinih (3.8 m, medosje 2.1 m,
   1.5 m siroko, 1.85 m visoko, 0.7 l dizel ~15 kW pod sedezi, zadnji pogon, kolesa 12 col). Oblika lastna: ploska kabina z navpicnim
   vetrobranskim steklom tik nad prednjim kolesom, vrata nad kolesom, okrogli zarometi v odbijacu, maska z dvema letvama, kovinski keson
   z zascitno mrezo za kabino. Brez znamk, napisov in logotipov. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'nosan', name: 'NOSAN', cat: 'mali', ord: 126, traffic: 'jaz',
    colors: [0xf2f2ee, 0xe9d36a, 0x8fb8d8, 0xd9dbdd],   // (bela, rumena, svetlo modra, srebrna; nobene temne: core.js prometBad)
    drive: 'MR',
    desc: 'Mini tovornjak s kabino nad osjo v prometu Južne in Jugovzhodne Azije.',
    // (a 0.7 l two-cylinder diesel's 15 kW under the seats, driving the rear axle; light: ~0.9 t empty)
    phys: { mass: 920, a: 1.15, b: 0.95, kI: 1.0, kw: 15, redline: 3600, idle: 800, gears: [4.9, 2.8, 1.7, 1.0, 0.8], final: 4.9, rw: 0.27, cDrag: 0.62, len: 3.8, wid: 1.5, steerMax: 0.62,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.2, kv: 1.8, rmin: 4.6 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.12, pwr: 0.07, out: 1.05, turn: 1.0, w: 0.97, tv: 0.9 },   // (the MR layer, calmer: a tall light truck)
    stats: { power: 1, grip: 3, weight: 2, drift: 2 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.79, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: 0.19, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.52, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.52, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: 0.23, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: 0.23, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'diesel', hz: 1.15, turbo: 0, loud: 0.9 },
    partNames: { tailgate: 'tailgate', sideL: 'left drop side', sideR: 'right drop side', headL: 'left head lamp', headR: 'right head lamp',
      tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate', wiperFront: 'windscreen wiper', guard: 'cab guard', grille: 'front grille' },
    // the truck's set (the bumpers, the doors, the mirrors) and the mini truck's own: the bed's drop sides and its tailgate (each hinged at
    // its foot), the guard over the cab's back, each lamp, the plate on the rear bumper
    parts: { set: 'truck', ht: 1.85, y0: 0.4,
      extra: {
        sideL: { z: 1, th: 0.6, m: 10, rW: 0.4, h: 0.06, lx: -0.48, lz: -1, f: 0.35 },
        sideR: { z: 1, th: 0.6, m: 10, rW: 0.4, h: 0.06, lx: -0.48, lz: 1, f: 0.35 },
        tailgate: { z: 1, th: 0.6, m: 8, rW: 0.4, h: 0.06, lx: -1.12, lz: 0, f: 0.35 },
        guard: { z: 1, th: 0.55, m: 4, r: 0.3, h: 0.05, lx: 0.18, lz: 0, y: 1.3 },
        // (the face in a head-on knock with a car: the lamps and the grille off at 37-50 km/h, the heavier the later: the core's knock takes the mass in)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 0.88, lz: -0.75, y: 0.66 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.12, h: 0.06, lx: 0.88, lz: 0.75, y: 0.66 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.45, h: 0.08, lx: 0.88, lz: 0, y: 0.92 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.12, h: 0.05, lx: -1.14, lz: -0.86, y: 0.62 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.12, h: 0.05, lx: -1.14, lz: 0.86, y: 0.62 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.15, h: 0.02, lx: -1.16, lz: 0, y: 0.47, on: 'bumperR' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.4, h: 0.03, lx: 0.82, lz: -0.05, f: 0.58 },
      },
      over: { doorL: { lx: 0.53, y: 1.1 }, doorR: { lx: 0.53, y: 1.1 }, mirrorL: { lx: 0.8, y: 1.32 }, mirrorR: { lx: 0.8, y: 1.32 } } },
    look: {
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small details at the end of build, and the tyres in 64)
      budget: { outer: 1400, inner: 1400 },   // (a short cab and a flat bed: the shell under the pickup's; the cabin: the dash, the wheel, the bench, the doors' cards)
      body: { len: 3.8, wid: 1.5, door: [1.5, 0.5], bumpY: [0.6, 0.55],
        //       x       w      yb    ybelt  wt     yt     cr     kind  tuck
        secs: [[-2.17, 0.735, 0.5, 1.06, 0.725, 1.08, 0.004, 'b', 0.06],     // the tailgate's face (the cap)
          [-2.14, 0.75, 0.48, 1.08, 0.74, 1.1, 0.006, 'b', 0.06],              // the tailgate's top: the bed open from here
          [0.37, 0.75, 0.48, 1.08, 0.74, 1.1, 0.006, 'gr', 0.06],              // the bed's front (the headboard): its segment the cab's back wall
          [0.38, 0.745, 0.44, 1.16, 0.68, 1.83, 0.03, 'r', 0.06],              // the roof's rear edge
          [1.42, 0.745, 0.44, 1.16, 0.69, 1.85, 0.03, 'gf', 0.06],             // the windscreen's top (a flat cab: no bonnet)
          [1.58, 0.75, 0.44, 1.12, 0.72, 1.14, 0.02, 'b', 0.06],               // its base: the cab's front panel
          [1.63, 0.75, 0.45, 1.06, 0.73, 1.08, 0.012, 'b', 0.06],              // the front panel's lower edge (the grille under it)
          [1.645, 0.745, 0.46, 0.76, 0.725, 0.78, 0.008, 'b', 0.06],           // its foot: the front bumper's top
          [1.67, 0.73, 0.48, 0.74, 0.71, 0.76, 0.004, 'b', 0.06]],             // the bumper's face (the cap)
        // (yb + tuck = 0.5 by both axles; the hubs' circles (r 0.34, y 0.27) cut the arches: the front one into the door's foot)
        eye: { x: 1.05, y: 1.55, style: 'closed' },
      },
      wheels: { style: 'truck', w: 0.16, seg: 32, segHi: 64, rim: [0.86, 0.86, 0.84], cap: [0.3, 0.3, 0.32], gap: 0.07 },
      regions: (std) => {
        const R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [1.4, 1.7], y: [1.15, 1.5], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [0.5, 1.5], bands: ['side', 'window'], y: [0.62, 1.8], side: s });
        for (const s of 'LR') R.push({ part: 'side' + s, x: [-2.14, 0.37], bands: ['side', 'window'], y: [0.76, 1.12], side: s });
        // (the front panel's skin leaves with the grille on it: nothing of it left to cover the dark opening behind it in a dent; y out of reach: the shell's
        // panels only, never a primitive)
        R.push({ part: 'grille', x: [1.63, 1.645], bands: ['edge', 'crown'], y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.62, 1.75], bands: ['tuck', 'side'], y: [-1, 0.78] }, { part: 'bumperF', x: [1.645, 1.75], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.25, -1.6], bands: ['tuck', 'side'], y: [-1, 0.6] });
        R.push({ part: 'tailgate', x: [-2.2, -2.14], bands: ['side', 'window', 'edge', 'crown'], y: [0.76, 1.12] });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const GR = [0.6, 0.61, 0.64], DECK = [0.42, 0.42, 0.44], CH = [0.14, 0.14, 0.15];   // (the bumpers' grey; the steel deck; the chassis)
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (drawn only once a part hangs loose or is off: the lamps' dark sockets, the opening behind the grille; a range of its own, not the engine bay's lining)
        // ---- the shell: paint; the bed open on top (segment 1), its sides below the deck the chassis' dark (the drop sides are their own
        //      parts above it), the cab's back wall (2), the roof with the side glass (3), the upright windscreen (4) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? CH : DK;
          if (k === 1 && e >= 3 && e <= 5) return null;                   // (the bed)
          if (k <= 1 && (e === 1 || e === 7)) return CH;                  // (under the deck: the frame's side rails)
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 1.5 ? G : P;                 // (the door's glass to its front corner)
            if (kind === 'r') return G;
            return k <= 1 ? CH : P;
          }
          return kind === 'gf' ? G : P;                                   // (the top: the windscreen; else the roof, the back wall)
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: CH, cut: 0.62, low: 'bumperR', high: 'tailgate' } }, glassBend: [10, 20],
          glassBendTop: { gf: [10, 20] }, tubCol: [0.05, 0.05, 0.055] });
        const LD = L.decal;
        // ---- the glasshouse: black frames round the door glass; the cab's rear corner in paint; the rear window in the back wall ----
        LD.band([[0.38, 0], [1.5, 0], [1.5, 0.05], [0.38, 0.05]], B, null, 0.009);                           // along the belt
        LD.band([[0.38, 0.93], [1.42, 0.93], [1.42, 1], [0.38, 1]], B, null, 0.009);                         // under the roof's edge
        LD.band([[0.38, 0], [0.56, 0], [0.56, 1], [0.38, 1]], P, null, 0.01);                                // the cab's rear corner (paint)
        LD.band([[0.54, 0.05], [0.58, 0.05], [0.58, 0.93], [0.54, 0.93]], B, null, 0.011);                   // the glass's rear frame
        LD.band([[1.44, 0.9], [1.5, 0.04], [1.5, 1], [1.42, 1]], B, null, 0.01);                             // the A-pillar (black)
        K.rect(0.367, 1.5, 0, 1.0, 0.36, B, { dir: '-x', part: 'body' });
        K.rect(0.365, 1.5, 0, 0.92, 0.28, G, { dir: '-x', part: 'body' });
        // ---- the roof's edges rounded: a bead in paint along each crease; a rain gutter over the doors ----
        for (const sd of [-1, 1]) {
          const path = [0.4, 1.0, 1.42].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          if (K.hi) K.sweep([[0.006, -0.02], [0.02, -0.004], [0.014, 0.014], [-0.004, 0.022], [-0.018, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
          if (K.hi) LD.side([[0.4, 1.79], [1.43, 1.79], [1.43, 1.8], [0.4, 1.8]], K.shade(P, 0.75), null, 0.006);
        }
        // ---- the side: the shut lines, the door's handle, the step under the door, the repeater; the fuel cap behind the cab (the garage's
        //      stripes, decals, sun strip and calipers: K.deli) ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [1.5, 0.5]) LD.side([[x - 0.006, 0.62], [x + 0.006, 0.62], [x + 0.006, 1.16], [x - 0.006, 1.16]], D, null, 0.005);
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.66, 1.1, sd * (L.prop(0.66, 'w') + 0.003), 0.14, 0.03, B, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' }); });
        for (const sd of [-1, 1]) K.box(0.62, 0.5, sd * 0.7, 0.24, 0.025, 0.12, 0, GR, B, false, { part: 'body' });   // (the step behind the front wheel)
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [0.3 + Math.cos(i * Math.PI / 3) * 0.045, 0.66 + Math.sin(i * Math.PI / 3) * 0.045, -0.752]).reverse(), D, { host: 'body' }));
        // ---- the wheel arches' lips: a band round each arch's rim just off the side ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = K.hi ? 9 : 3, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.01, r1 = A.r + 0.04;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], A.x > 0 ? K.shade(P, 0.8) : CH, [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- the nose: the front panel flat; a grille of two bars under it, round head lamps in the bumper's top corners (parts of their own),
        //      the indicators over them ----
        K.deli('maska', () => {
          const x = (y) => 1.645 - (y - 0.788) * 0.0493, q = (y0, y1, w, d) => [[x(y0) + d, y0, -w], [x(y0) + d, y0, w], [x(y1) + d, y1, w], [x(y1) + d, y1, -w]];   // (the front panel's skin; a flat plate on it)
          // (behind the front panel, seen once a head-on knock has it off: the radiator's slats across its whole core, just ahead of it so a dent takes both
          // in alike, a dark plate at each side; their feet under the bumper's top: no looking over them into the bay)
          for (let i = 0; i < 9; i++) face(q(0.74 + i * 0.0384, 0.74 + (i + 1) * 0.0384, 0.45, -0.02), i % 2 ? [0.5, 0.52, 0.55] : [0.07, 0.07, 0.08], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.74, 0.44], [0.74, 0.73], [1.078, 0.72], [1.086, 0.44]].map(([y, z]) => [x(y) - 0.025, y, sd * z]), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          K.part('grille', () => {   // (the grille: a part of its own, off in a head-on knock)
            K.rect(1.647, 0.92, 0, 0.9, 0.2, B);   // (its frame, all of it ahead of the front panel, which leans back: cut by the panel it had a step at each side)
            K.grille(1.646, 0.92, 0, 0.86, 0.17, { slats: 2, col: B, slatCol: K.shade(P, 0.85) });
            K.rect(1.638, 0.92, 0, 0.9, 0.2, [0.14, 0.14, 0.15], { dir: '-x', inner: true });   // (its back, seen when it lies face down)
          });
        });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          K.headLamp(1.678, 0.66, sd * 0.56, 0.07, { shape: 'round', ring: GR, host: hz });   // (in front of the bumper's face, x 1.67)
          K.discX(1.674, 0.66, sd * 0.56, 0.082, 8, [0.05, 0.05, 0.055], 1, { part: 'bumperF', inner: true, sub: 'hole' });   // (its socket, dark: seen once the lamp is knocked out; the bumper's, whose top corner holds it)
          if (K.hi) K.discX(1.684, 0.66, sd * 0.56, 0.049, 10, [0.7, 0.72, 0.76], 1, { host: hz });
          if (K.hi) K.discX(1.685, 0.66, sd * 0.56, 0.02, 6, [1, 0.99, 0.94], 1, { host: hz }); } });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(1.648, 0.83, sd * 0.56, 0.1, 0.04, AMB, { host: 'grille' });   // (on the front panel)
          K.rect(1.25, 0.82, sd * (L.prop(1.25, 'w') + 0.003), 0.05, 0.02, AMB, { dir: fz(sd), host: 'body' }); } });
        // ---- the front bumper (grey steel, a plate in its middle); the black lips under the bumpers (the garage's: K.deli) ----
        K.part('bumperF', () => {
          K.box(1.69, 0.6, 0, 0.06, 0.1, 0.9, 0, GR, GR, false);   // (the steel strip, between the lamps)
          K.rect(1.722, 0.6, 0, 0.36, 0.09, WH);
        });
        K.deli('aero', () => { K.box(1.66, 0.47, 0, 0.06, 0.04, 1.3, 0, B, null, false, { part: 'bumperF' }); K.box(-2.17, 0.42, 0, 0.06, 0.04, 1.3, 0, B, null, false, { part: 'bumperR' }); });
        K.deli('relijske_luci', () => {});
        // ---- the windscreen's wipers (a part: both blades come off together), hanging from its top as on a cab-over ----
        for (const z of [-0.36, 0.22]) K.bar([1.5, 1.5 + 0.0, z - 0.24], [1.555, 1.25, z + 0.06], 0.01, B, { n: 4, part: 'wiperFront' });
        // ---- the mirrors (black, on arms off the cab's front corners) ----
        K.deli('ogledala', () => { for (const sd of [-1, 1]) { K.bar([1.55, 1.2, sd * 0.74], [1.55, 1.32, sd * 0.86], 0.012, B, { n: 3, part: sd < 0 ? 'mirrorL' : 'mirrorR' });
          K.mirror(1.55, 1.36, sd * 0.88, { col: B, w: 0.1, h: 0.16, d: 0.14, crack: 1 }); } });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('krilo', () => {}); });
        // ---- the bed: the steel deck (ribbed), the drop sides (parts: each hinged at its foot), the tailgate, the cab guard's frame ----
        { const o = { part: 'body', noCrush: true }, yF = 0.78, W = 0.72;
          face([[-2.13, yF, -W], [0.36, yF, -W], [0.36, yF, W], [-2.13, yF, W]], DECK, [0, 1, 0], o);
          if (K.hi) for (let i = 0; i < 5; i++) K.box(-1.88 + i * 0.5, yF + 0.005, 0, 0.03, 0.01, 1.42, 0, K.shade(DECK, 0.8), null, false, o);
          K.rect(0.36, 0.94, 0, 1.44, 0.32, DECK, Object.assign({ dir: '-x' }, o));
          for (const sd of [-1, 1]) K.part(sd < 0 ? 'sideL' : 'sideR', () => {
            K.rect(-0.885, 0.94, sd * (W + 0.01), 2.5, 0.3, DECK, { dir: sd < 0 ? 'z' : '-z', inner: true });
            for (const x of K.hi ? [-2.12, -0.885, 0.35] : [-2.12, 0.35]) K.box(x, 0.78, sd * 0.752, 0.03, 0.32, 0.012, 0, K.shade(P, 0.85), null, false);   // (its posts)
            K.box(-0.885, 0.795, sd * 0.752, 2.5, 0.02, 0.012, 0, K.shade(P, 0.85), null, false);
            if (K.hi) for (const x of [-1.9, 0.12]) K.box(x, 0.98, sd * 0.756, 0.06, 0.03, 0.01, 0, GR, null, false); });   // (the latches)
          K.part('tailgate', () => { K.rect(-2.13, 0.94, 0, 1.44, 0.3, DECK, { dir: 'x', inner: true });
            K.rect(-2.172, 0.94, 0, 1.4, 0.01, K.shade(P, 0.82), { dir: '-x' });
            if (K.hi) for (const sd of [-1, 1]) K.box(-2.175, 0.98, sd * 0.6, 0.012, 0.03, 0.06, 0, GR, null, false); });
          K.part('guard', () => { for (const sd of [-1, 1]) K.bar([0.3, 1.1, sd * 0.7], [0.3, 1.86, sd * 0.68], 0.018, GR, { n: 4 });
            K.bar([0.3, 1.86, -0.68], [0.3, 1.86, 0.68], 0.018, GR, { n: 4 });
            if (K.hi) for (const z of [-0.35, 0, 0.35]) K.bar([0.3, 1.1, z], [0.3, 1.86, z], 0.01, GR, { n: 3 });
            if (K.hi) K.bar([0.3, 1.48, -0.68], [0.3, 1.48, 0.68], 0.01, GR, { n: 3 }); }); }
        K.part('tailgate', () => K.deli('prtljaznik', () => {}));
        K.part('tailgate', () => K.deli('zaluzije', () => {}));
        // ---- the tail: small lamps on brackets under the deck's corners (parts of their own: the red lens, its dark copy, the amber and the
        //      white pieces); the rear bumper's grey bar, the plate on it ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.box(-2.17, 0.62, sd * 0.64, 0.04, 0.14, 0.2, 0, B, B, false, { host: tp });
          K.tailLamp(-2.192, 0.64, sd * 0.64, 0.08, 0.17, { host: tp });
          K.rect(-2.191, 0.6, sd * 0.64, 0.078, 0.28, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-2.192, 0.575, sd * 0.69, 0.06, 0.035, AMB, { dir: '-x', host: tp });
          K.rect(-2.192, 0.575, sd * 0.59, 0.06, 0.035, WH, { dir: '-x', host: tp }); } });
        K.part('bumperR', () => { K.box(-2.2, 0.47, 0, 0.06, 0.08, 1.4, 0, GR, GR, false);
          for (const sd of [-1, 1]) K.rect(-2.232, 0.47, sd * 0.56, 0.1, 0.03, RED, { dir: '-x' }); }, { hinge: [[-2.18, 0.5, -0.7], [-2.18, 0.5, 0.7]] });
        K.box(-2.234, 0.4, 0, 0.004, 0.11, 0.34, 0, WH, null, true, { part: 'plate' });
        K.deli('auspuh', () => K.exhaust(-0.9, 0.3, 0.5, 0.025, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- under it: the cab's floor, the frame's rails under the bed, the rear axle's tube and its leaf springs ----
        if (K.hi) K.part('body', () => { for (const [x0, x1, w, y] of [[-2.15, -1.29, 0.72, 0.48], [-1.29, -0.61, 0.5, 0.42], [-0.61, 0.81, 0.72, 0.42], [0.81, 1.49, 0.5, 0.44], [1.49, 1.66, 0.7, 0.46]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]);
          for (const sd of [-1, 1]) { K.box(-0.7, 0.4, sd * 0.4, 2.9, 0.08, 0.06, 0, CH, CH, false);
            K.box(-0.95, 0.33, sd * 0.4, 0.9, 0.03, 0.05, 0, D, D, false); }
          K.cyl([-0.95, 0.27, -0.6], [-0.95, 0.27, 0.6], 0.035, D, { n: 6 });
          K.box(-0.95, 0.24, 0.05, 0.16, 0.16, 0.18, 0, D, D, false); }, { noCrush: true });
        K.hinge('tailgate', [-2.15, 0.79, -0.7], [-2.15, 0.79, 0.7]);
        for (const sd of [-1, 1]) { K.hinge(sd < 0 ? 'doorL' : 'doorR', [1.49, 0.65, sd * 0.74], [1.49, 1.15, sd * 0.74]);
          K.hinge(sd < 0 ? 'sideL' : 'sideR', [-2.1, 0.79, sd * 0.75], [0.33, 0.79, sd * 0.75]); }
        // ---- Visoki: the handles' grips, the plates framed with dark bars for their characters, the front panel's vents ----
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) K.box(0.66, 1.091, sd * (L.prop(0.66, 'w') + 0.009), 0.11, 0.018, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: sd < 0 ? 'doorL' : 'doorR' });
          for (let i = 0; i < 3; i++) K.rect(1.631, 1.04, (i - 1) * 0.12, 0.08, 0.012, D, { part: 'body' });
          for (const [x, y, dir, host, w, h] of [[1.7225, 0.6, 1, 'bumperF', 0.36, 0.09], [-2.2345, 0.4, -1, 'plate', 0.34, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.02, h + 0.016, D, { dir: dir > 0 ? 'x' : '-x', host });
            K.rect(x + dir * 0.0008, y + h * 0.36, 0, w, h * 0.22, [0.2, 0.32, 0.62], { dir: dir > 0 ? 'x' : '-x', host });   // (the plate's band over its characters)
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y - h * 0.1, (i - 1.5) * w * 0.21, w * 0.12, h * 0.42, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(0.9, 1.5, -0.34, { inner: true, r: 0.11, lean: 0.1, hands: [1.3, 1.3, 0.16], feet: [1.45, 0.7, 0.12], suit: [0.3, 0.36, 0.44], helmet: [0.22, 0.16, 0.12] });
        // ---- inside (the inner block): the cabin over the front wheels, the bench over the engine, the wheel nearly flat ----
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.36, 0.36, 0.38], SEAT2 = [0.2, 0.2, 0.21];
          const CARP = [0.08, 0.08, 0.085], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          // the floor (a rubber mat), the wheel boxes inside the cab
          K.face([[0.4, 0.66, 0.7], [1.55, 0.66, 0.7], [1.55, 0.66, -0.7], [0.4, 0.66, -0.7]], CARP, IN);
          for (const sd of [-1, 1]) K.box(1.15, 0.66, sd * 0.6, 0.6, 0.16, 0.2, 0, PL, PL2, true, IN);
          // the dashboard: a flat shelf under the windscreen, one dial before the driver, the heater's knobs, the glove shelf
          const prof = (z) => [[1.56, 1.16], [1.4, 1.18], [1.32, 1.14], [1.3, 1.02], [1.36, 0.96], [1.56, 0.98]].map(([x, y]) => [x, y, z]);
          K.skin([-0.7, -0.12, 0.12, 0.7].map(prof), (k, e) => e === 2 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.34, r = 0.06;
          K.discX(1.302, 1.08, DZ, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(1.3, 1.08, DZ, r, 10, BLK, -1, IN);
          for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
            face([[1.2985, 1.08 + sn * r * 0.72, DZ + c * r * 0.72 - sn * 0.003], [1.2985, 1.08 + sn * r * 0.72, DZ + c * r * 0.72 + sn * 0.003], [1.2985, 1.08 + sn * r * 0.95 + c * 0.003, DZ + c * r * 0.95], [1.2985, 1.08 + sn * r * 0.95 - c * 0.003, DZ + c * r * 0.95]], WH, BK, IN); }
          face([[1.298, 1.076, DZ - 0.003], [1.298, 1.084, DZ + 0.003], [1.298, 1.12, DZ + 0.02]], [0.85, 0.12, 0.08], BK, IN);
          for (const dz of [-0.06, 0, 0.06]) K.discX(1.298, 1.0, dz, 0.016, 8, PL3, -1, IN);
          face([[1.31, 1.03, 0.18], [1.31, 1.03, 0.6], [1.305, 1.1, 0.6], [1.305, 1.1, 0.18]], PL2, BK, IN);
          // the steering wheel: big, its column steep (a cab-over's)
          { const C = [1.18, 1.3, DZ], ax = [0.35, -0.94], R = 0.19, rr = 0.016, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [Math.PI / 2, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.012, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: 8, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [1.3, 0.95, DZ], 0.03, PL, inn({ n: 6 })); }
          // the bench: one seat across over the engine's cover, two backs, headrests in the back wall; the belts
          K.box(0.72, 0.66, 0, 0.5, 0.3, 1.36, 0, PL, PL2, true, IN);   // (the engine's cover under it)
          K.box(0.74, 0.96, 0, 0.46, 0.1, 1.3, 0, SEAT2, SEAT, true, IN);
          for (const sd of [-1, 1]) { const z = sd * 0.34;
            K.plate([[0.52, 1.04, z - 0.28], [0.52, 1.04, z + 0.28], [0.44, 1.58, z + 0.26], [0.44, 1.58, z - 0.26]], 0.08, SEAT, IN);
            K.bar([0.47, 1.52, z + sd * 0.26], [0.86, 1.04, z - sd * 0.14], 0.011, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.rect(0.39, 1.3, 0, 1.4, 0.8, PL, { dir: 'x', inner: true, part: 'body' });
          // the gear lever out of the engine's cover, the hand brake beside it; the pedals
          K.bar([1.0, 0.92, 0], [1.06, 1.16, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(1.06, 1.16, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(1.0, 0.98, 0.14, 0.14, 0.05, 0.04, 0, PL2, PL, true, IN);
          for (const dz of [-0.1, 0, 0.1]) face([[1.45, 0.7, DZ + dz - 0.03], [1.45, 0.7, DZ + dz + 0.03], [1.47, 0.79, DZ + dz + 0.03], [1.47, 0.79, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): the panel, the arm rest, the pull, the window's crank
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.69, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(1.0, 0.98, z, 0.9, 0.32, PL, Object.assign({ dir }, oo));
            K.box(0.96, 0.98, z - sd * 0.03, 0.4, 0.04, 0.05, 0, PL2, PL2, true, oo);
            K.rect(1.25, 1.08, z - sd * 0.003, 0.08, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.discX(0.8, 0.9, z - sd * 0.004, 0.03, 6, PL3, 1, oo); } }
        for (const sd of [-1, 1]) K.bar([0.42, 1.2, sd * 0.7], [0.42, 1.78, sd * 0.64], 0.035, D, { n: 4, inner: true, part: 'body' });   // (the cab's rear posts: a stripped shell's roof stands on them)
        // ---- the engine under the bench (seen from below and once the shell is stripped), the radiator behind the grille ----
        K.engine(0.72, 0.5, 0, { l: 0.46, w: 0.5, h: 0.3 });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(0.62, 0.8, 0.5, 0.2, 0.16, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.box(0.62, 0.8, -0.5, 0.2, 0.16, 0.18, 0, [0.1, 0.1, 0.11], [0.14, 0.14, 0.15], true, o));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          K.box(1.58, 0.8, 0, 0.04, 0.26, 0.9, 0, [0.42, 0.44, 0.47], null, true, o);
          K.rect(1.638, 0.65, 0, 1.4, 0.23, K.shade(P, 0.6), Object.assign({ dir: 'x' }, o));   // (the panel behind the bumper: clear of the slats' feet, ahead of them in every dent)
          K.rect(-2.15, 0.62, 0, 1.4, 0.2, CH, Object.assign({ dir: '-x' }, o)); }
        // ---- the dashboard's top (the outer shell, matte): from the windscreen's foot back over the dash ----
        { const A = [1.575, 1.16, 0], E = [1.4, 1.185, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B2 = [1.575, 1.16, sd * 0.3], C = [1.57, 1.15, sd * 0.7], D2 = [1.4, 1.185, sd * 0.7], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D2, C]); f([E, C, B2]); f([E, B2, A]); } }
      },
    },
  });
})();
