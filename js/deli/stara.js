/* The garage's parts on the seven old bodies (K110; all seven since 28. 12. 2026): FORMULA ORKAN, TAIFUN LM, SAMUM 4x4 and the four section
   lofts KAZE RS, BURJA R7, VIHAR V8, STRELA EV. They have no kit (no look, no file in js/cars/): their shapes are render.js's own
   (formulaGeometry, lmGeometry, truckGeometry, bodyGeometry). Each gets its mounts here, as a patch of its
   model (core.js, registerVehicles): where a part of docs/deli.md goes on it, in metres (x forward, y up, z right; measured from the
   body's geometry). Only what such a vehicle has: what it has not is left out, with the reason in docs/deli/<id>.md.

   Who draws: Render.oldDeli runs the kit's builders (js/deli/*.js) on a ghost of the body (mounts.lupina: the body's outline for K.topY
   and the decals; BODIES' sections when it gives none) and lays what they drew over the old body as one mesh: in the race and the menu
   render.js makeCarMesh, in the garage js/garage3d.js oldDeliFit. A car with no parts fitted is as before.
   Of a mount here alone (render.js): drop [[xa, xb, |z|a, |z|b, ymin, ymax] ...] the old body's own piece in that box is not drawn while the
   part is on (a stock wing, a scoop, lamps); own: true, the old body itself draws it (BURJA R7's bonnet); loose [host, x]: the part's
   pieces ahead of x (none: all of it) fly off with that piece in a crash; lupina.wheels: the wheels before a rim is chosen
   (flat: [front, rear], the deepest a rim's dish may lie behind the tyre's face, metres: the body's side stands that near, a deeper one showed
   the paint through the rim, 29. 12. 2026).
   lupina is no element (DELI.has: false): the menus never see it. */
var VEHICLE_DEFS = typeof VEHICLE_DEFS !== 'undefined' && VEHICLE_DEFS || [];
(function () {
  // The wheels, and what goes on the whole car, on all the old bodies (28. 12. 2026: the garage's rims were not to be seen on them): the rim, the
  // tyre, the discs, the nuts and the calipers are the kit's own (render.js, oldRims: on the hubs the stock wheels have), and so are the
  // paint's finish, the glass's tint and the underglow (DELI.dress). lupina.wheels: the wheel before a rim is chosen (a tyre, a disc or a nut alone), near the stock one
  const KOLESA = { platisca: {}, gume: {}, zavore: { s: 1 }, matice: { k: 5, r: 0.2 }, celjusti: { r: [0.1, 0.18], a: [70, 125] }, barva: {}, zatemnitev: {}, luc_pod_avtom: {} };
  // SAMUM 4x4 (truckGeometry): the cab from x -0.8 to 0.9, the bonnet to 2.6, the open bed with its cage behind; the sides at |z| 1.01,
  // the flares to 1.12, the floor 0.62 up. Its roof carries the stock light bar (x 0.2 to 0.6), the right A-pillar the snorkel
  VEHICLE_DEFS.push({ id: 'truck', patch: true, mounts: {
    ...KOLESA, matice: { k: 10, r: 0.24 }, lupina: { wheels: { style: 'truck' } },
    // (js/deli/spredaj.js) the bonnet's top as the garage's own (garage3d.js LOFT_HOOD.truck: it draws it), the grille between the lamps,
    // the indicators on the nose's corners, the fenders and the tail, the extra lamps on the nose and the bumper
    hauba: { x0: 1.07, x1: 2.5, w: 0.7, top: [[1.02, 0.95, 1.30, 0.03], [2.06, 0.95, 1.20, 0.03], [2.60, 0.89, 1.08, 0.02]], knees: [2.06], rel: true, slen: 0.4, drop: [[1.13, 1.62, 0.13, 0.57, 1.2]] },
    aero: { xf: 2.6, xr: -2.6, w: 0.95, yf: 0.68, yr: 0.68, sill: [-1.0, 1.05], ws: 1.01, ys: 0.63, canY: 0.88, canW: 0.9, partF: 'body', partR: 'body' },
    maska: { x: 2.612, y0: 0.93, lean: 0, yc: 0.93, w: 0.36, h: 0.13, part: 'body' },
    zmigavci: { front: { x: 2.604, y: 0.76, z: 0.84, w: 0.16, h: 0.05, part: 'body' }, side: { x: 1.22, y: 1.06, z: 1.012, host: 'body' }, rear: { x: -2.605, y: 0.78, z: 0.86, part: 'body' } },
    relijske_luci: { bumper: [2.594, 0.74, 0.5], nose: [2.6, 1.1], intake: [2.604, 0.74, 0.8, 0.06], roof: [0.14, 0.7], pod: [2.56, 1.0, 1.14, 0.8], foot: 1.09, feet: 0.5, part: 'body' },
    // (js/deli/zadaj.js) the side pipe under the left sill ahead of the rear wheel, the tow points on the two faces, the flaps behind the wheels
    auspuh: { x: -0.95, y: 0.62, z: -0.9, r: 0.055, len: 0.33, drum: 0.6, drumX: -0.66, drumW: 1.05, pipe: 0.61, pair: 0.06, mid: -0.85, valve: true, part: 'body' },
    vlecne_kljuke: { f: [2.604, 0.72, 0.42], r: [-2.605, 0.74, 0.5], partF: 'body', partR: 'body' },
    lovilci_blata: { x: [1.08, -2.3], z: [0.72, 1.08], y: [0.64, 0.22], part: 'body' },
    // (the wing: on the rear edge of the cab's roof, within its width, ahead of the cage over the bed (K152: at the bed's tail the cage's
    // legs went through it); front: the roof's parts end ahead of it (streha's and the scoop's back, the fin, the rod beside it))
    krilo: { x: -0.8, w: 0.72, s: 0.85, front: -0.5, part: 'body' },
    zadnje_luci: { x: -2.625, zc: 0.86, yc: 1.035, w: 0.12, h: 0.26 },
    zarometi: { x: 2.645, y0: 0.93, lean: 0, zc: 0.66, yc: 0.93, s: 0.2, depth: 0.04 },
    zaluzije: { x0: -0.884, y0: 1.3, x1: -0.833, y1: 1.62, w: 0.55, part: 'body' },
    vrata: { x: [-0.6, 0.86], y: [0.68, 1.28], handle: [-0.42, 1.2, 1.014, 0.14, 0.025] },
    soncni_pas: { x: [0.36, 0.5] },
    // (js/deli/streha.js) the cab's roof behind the light bar: the sunroof, the scoop, the aerials
    streha: { x0: -0.72, x1: 0.16, xf: 0.1, xr: -0.4, back: -0.48 },
    stresna_zajemalka: { x: 0.14, z: 0, back: -0.48 },
    antena: { x: -0.52, z: 0.78, fin: [-0.48, 0], front: [0.1, 0.62], whip: 0.1, part: 'body' },
    // (js/deli/bok.js) the mirrors on the doors' front corners, the doors' skins
    ogledala: { x: 0.86, y: 1.36, z: 1.06, w: 0.16, h: 0.18, d: 0.16, z0: 1.0 },
    // (js/deli/barve.js) the stripes over the bonnet and the cab's roof, the decals, the sun strip, the fuel cap on the bed's left side
    // (up: the garage's bonnet lies 2 mm higher here than a kit's (LOFT_HOOD's lift, js/garage3d.js): with one fitted the bands and the
    // decals that much higher too, clear of its skin as on a kit)
    crte: { z: [0.2, 0.44], x: [[1.1, 2.5], [-0.72, 0.16]], dy: 0.5, up: 0.002 },
    nalepke: { side: [[-0.6, 0.6], [-2.4, -2.0]], y: [0.9, 1.2], hood: { x: [1.2, 2.0], z: [0.6, 0.9] }, roof: { x: [-0.6, 0.1] }, up: 0.002 },
    zamasek: { x: -1.0, y: 1.08, z: 1.012, r: 0.05 },
    // (js/deli/skriti.js) under the bonnet and at the wheels: unseen on the whole car, the garage shows the part alone as it is fitted
    filter_zraka: { x: 2.0, y: 0.92, z: 0.6 }, akumulator: { x: 2.2, y: 0.8, z: -0.5 }, turbo: { x: 1.7, y: 0.9, z: 0.5 }, cip: { x: 1.2, y: 1.0, z: 0.3 },
    vzmeti: { in: 0.24, top: 1.0, seat: 0.5 }, amortizerji: { in: 0.24, top: 1.0 }, stabilizatorji: { in: 0.24, floor: 0.6 },
  } });

  // TAIFUN LM, a closed prototype: its wing with the DRS flap, splitter, diffuser, mirrors, the nose, the engine cover and the fenders'
  // louvres are its own parts already. The ghost loft: the canopy (its roof and the windscreen's upper pane) over the pontoons' sides.
  VEHICLE_DEFS.push({ id: 'lm', patch: true, mounts: {
    ...KOLESA, lupina: { wheels: { style: 'slick' }, secs: [[-2.42, 0.94, 0.18, 0.6, 0.11, 0.645, 0.001, 'b'], [-1.05, 1.0, 0.36, 0.76, 0.19, 0.87, 0.001, 'b'], [-0.45, 0.98, 0.12, 0.54, 0.27, 1.05, 0.001, 'r'],
      [0.22, 0.98, 0.12, 0.5, 0.285, 1.07, 0.001, 'gf'], [0.8, 0.99, 0.12, 0.55, 0.25, 0.97, 0.001, 'b'], [1.28, 1.0, 0.36, 0.55, 0.25, 0.6, 0.001, 'b'],
      [1.3, 1.0, 0.4, 0.5, 0.308, 0.545, 0.001, 'b'], [1.8, 1.0, 0.3, 0.4, 0.266, 0.465, 0.001, 'b'], [2.2, 0.98, 0.12, 0.33, 0.22, 0.37, 0.001, 'b'], [2.52, 0.9, 0.16, 0.26, 0.14, 0.26, 0.001, 'b']] },
    // (the splitter and the wing are pieces that come off: loose, a part that belongs to one flies off with it. The wing on the pontoons' tails,
    // |z| 0.42 to 0.98, no wider than they are)
    aero: { xf: 2.56, xr: -2.44, w: 0.97, wr: 0.94, yf: 0.11, yr: 0.2, sill: [-0.9, 0.9], ws: 0.98, ys: 0.12, canX: 2.42, canY: 0.2, canW: 0.93, partF: 'body', partR: 'body', loose: ['bumperF', 2.0] },
    krilo: { x: -2.36, w: 0.92, s: 0.95, max: 1.0, legs: 0.5, front: -2.27, top: [[-2.42, 0.7], [-2.1, 0.8], [-1.85, 0.88]], part: 'body', loose: ['bumperR'] },
    zmigavci: { front: { x: 2.452, y: 0.21, z: 0.68, w: 0.2, h: 0.03, part: 'body' }, side: { x: 1.75, y: 0.6, z: 1.002, host: 'body' }, rear: { x: -2.425, y: 0.45, z: 0.8, part: 'body' } },
    auspuh: { x: -2.44, y: 0.42, z: -0.22, r: 0.04, len: 0.15, pipe: 0.4, pipeX: -2.15, straight: -2.15, part: 'body' },
    vlecne_kljuke: { f: [2.525, 0.17, 0.1], r: [-2.445, 0.25, 0.2], partF: 'body', partR: 'body' },
    stresna_zajemalka: { x: 0.18, z: 0, back: -0.43, wr: 0.26 },
    antena: { x: -0.38, z: 0.18, fin: [-0.3, 0], front: [0.15, 0.2], whip: -0.1, part: 'body' },
    soncni_pas: { x: [0.24, 0.4] },
    crte: { z: [0.1, 0.24], x: [[-0.43, 0.2], [1.32, 2.18]], w: 0.26, fit: true, dy: -0.3, sx: [-0.45, 0.22] },
    nalepke: { side: [[-0.4, 0.2]], y: [0.2, 0.48], hood: { x: [1.4, 2.1], z: [0.04, 0.24] }, roof: { x: [-0.4, 0.18] } },
    zamasek: { x: -0.52, y: 0.42, z: 0.982, r: 0.045 },
    filter_zraka: { x: -0.9, y: 0.8, z: 0 }, akumulator: { x: 0.3, y: 0.2, z: -0.3 }, turbo: { x: -1.6, y: 0.5, z: 0.3 }, cip: { x: 0.4, y: 0.4, z: 0.3 },
    vzmeti: { in: 0.4, top: 0.6, seat: 0.3 }, amortizerji: { in: 0.4, top: 0.6 }, stabilizatorji: { in: 0.4, floor: 0.12 },
  } });

  // FORMULA ORKAN, an open-wheel single-seater: both wings, the nose, the engine cover, the halo, the mirrors on their stalks and the
  // floor with its diffuser are its own. The ghost loft: the tub's flat top ahead of the cockpit over the sidepods' sides.
  VEHICLE_DEFS.push({ id: 'formula', patch: true, mounts: {
    ...KOLESA, lupina: { wheels: { style: 'slick' }, secs: [[-2.44, 0.05, 0.28, 0.34, 0.02, 0.4, 0.001, 'b'], [-2.05, 0.14, 0.2, 0.4, 0.04, 0.52, 0.001, 'b'], [-1.32, 0.44, 0.16, 0.17, 0.05, 0.78, 0.001, 'b'],
      [-0.75, 0.62, 0.16, 0.33, 0.07, 0.91, 0.001, 'b'], [-0.62, 0.64, 0.16, 0.35, 0.07, 0.93, 0.001, 'b'], [-0.44, 0.68, 0.16, 0.39, 0.216, 0.66, 0.001, 'r'],
      [-0.2, 0.71, 0.16, 0.42, 0.216, 0.63, 0.001, 'r'], [0.4, 0.71, 0.16, 0.45, 0.216, 0.63, 0.001, 'gf'], [0.42, 0.705, 0.16, 0.45, 0.216, 0.63, 0.001, 'b'],
      [0.62, 0.64, 0.16, 0.42, 0.19, 0.615, 0.001, 'b'], [0.8, 0.29, 0.1, 0.38, 0.172, 0.6, 0.001, 'b'], [1.2, 0.25, 0.15, 0.38, 0.157, 0.575, 0.001, 'b'],
      [1.72, 0.21, 0.2, 0.37, 0.085, 0.55, 0.001, 'b'], [2.1, 0.14, 0.205, 0.31, 0.055, 0.43, 0.001, 'b'], [2.4, 0.1, 0.19, 0.27, 0.037, 0.36, 0.001, 'b'], [2.62, 0.06, 0.18, 0.235, 0.022, 0.29, 0.001, 'b']] },
    // (the wings are pieces that come off, as TAIFUN LM's. The rear one stands on the beam wing over the crash structure, between the wheels, in
    // place of the stock one and its pylon; no flares: its wheels are open)
    aero: { xf: 2.7, xr: -2.36, w: 0.9, wr: 0.5, yf: 0.12, yr: 0.31, sill: [-1.1, 0.28], ws: 0.74, ys: 0.05, finH: 2.3, canX: 2.46, canY: 0.2, canW: 0.92, canF: 1.6, flares: false, partF: 'body', partR: 'body', loose: ['bumperF', 2.0] },
    krilo: { x: -2.475, w: 0.46, s: 0.95, max: 0.55, front: -2.2, top: [[-2.41, 0.475], [-2.21, 0.475]], part: 'body', loose: ['bumperR'], drop: [[-2.38, -2.22, 0, 0.02, 0.43]] },
    antena: { x: 1.3, z: 0, fin: [1.1, 0], front: [1.35, 0], whip: 1.0, y: 0.57, part: 'body' },
    crte: { z: [0.05, 0.13], flash: [-0.2, 0.4], x: [[0.5, 1.7]], fit: true, dy: -0.36, sx: [-0.2, 0.4] },
    nalepke: { side: [[-0.18, 0.38]], y: [0.18, 0.4], hood: { x: [0.7, 1.15], z: [0.02, 0.15] } },
    filter_zraka: { x: -0.75, y: 0.8, z: 0 }, akumulator: { x: -0.9, y: 0.2, z: 0.2 }, turbo: { x: -1.6, y: 0.35, z: 0 }, cip: { x: -0.5, y: 0.3, z: 0.25 },
    vzmeti: { in: 0.2, top: 0.5, seat: 0.3 }, amortizerji: { in: 0.2, top: 0.5 }, stabilizatorji: { in: 0.2, floor: 0.12 },
  } });

  // The four section lofts (28. 12. 2026; BODIES in render.js: coupe, rally, muscle, ev; x scaled to the model's length, RALLY's by 1.04): till
  // then no part showed on them but the bonnet. Places from the sections and the stock pieces' boxes. drop: [xa, xb, |z|a, |z|b, ymin, ymax] the
  // stock pieces the part takes the place of (render.js, oldBody: dropOf), so a wing never stands in the stock wing
  const SKRITI = (x, y) => ({ filter_zraka: { x, y, z: 0.4 }, akumulator: { x: x - 0.1, y: y - 0.05, z: -0.4 }, turbo: { x: x + 0.1, y: y - 0.1, z: 0.3 }, cip: { x: x - 0.4, y, z: 0.35 },
    vzmeti: { in: 0.22, top: y + 0.05, seat: 0.3 }, amortizerji: { in: 0.22, top: y + 0.05 }, stabilizatorji: { in: 0.22, floor: 0.3 }, dim_gum: {} });
  // a low wide room for the tail lamps: the options' tall design box laid on its side, its foot towards the car's middle (hw, hh: half the room; s: what stays in metres)
  const LEZE = (hw, hh, s) => ({ w: 0.2, h: 0.3, s, shape: [[-hw, -hh], [-hw, hh], [hw, hh], [hw, -hh]] });
  // the coupe: bonnet from 0.98 to the nose at 2.18, the roof -0.30 .. 0.30, the rear window down to -1.02, the short lid behind it
  VEHICLE_DEFS.push({ id: 'kaze', patch: true, mounts: {
    ...KOLESA, ...SKRITI(1.5, 0.6), lupina: { wheels: { style: 'std', flat: [0.017, 0.017] } },
    hauba: { x0: 1.04, x1: 2.1, w: 0.62, top: [[0.98, 0.80, 0.84, 0.03], [1.75, 0.80, 0.76, 0.03], [2.18, 0.72, 0.62, 0.01]], knees: [1.75], rel: true, slen: 0.36 },
    aero: { xf: 2.18, xr: -2.18, w: 0.8, yf: 0.34, yr: 0.33, sill: [-0.92, 0.87], ws: 0.89, wsF: 0.885, wsR: 0.89, ys: 0.28, canX: 2.09, canY: 0.38, canW: 0.83, exh: [0.45, 0.045], partF: 'body', partR: 'body' },
    krilo: { x: -2.08, w: 0.72, s: 0.9, front: -1.1, part: 'body', drop: [[-2.1, -1.7, 0, 0.9, 0.77]] },
    maska: { x: 2.2, y0: 0.435, lean: 0, yc: 0.435, w: 0.56, h: 0.13, part: 'body' },
    zarometi: { x: 2.2, y0: 0.49, lean: 0, zc: 0.492, yc: 0.49, s: 0.62, depth: 0.03 },
    zadnje_luci: { x: -2.225, zc: 0.504, yc: 0.575, ...LEZE(0.21, 0.075, 0.75) },
    zmigavci: { front: { x: 2.185, y: 0.4, z: 0.72, w: 0.1, h: 0.05, part: 'body' }, side: { x: 1.66, y: 0.58, z: 0.884, host: 'body' }, rear: { x: -2.185, y: 0.42, z: 0.73, part: 'body' } },
    relijske_luci: { bumper: [2.193, 0.41, 0.4], nose: [2.17, 0.62], intake: [2.2, 0.4, 0.5, 0.05], roof: [0.2, 0.56], pod: [2.12, 0.62, 0.74, 0.66], foot: 0.62, feet: 0.42, part: 'body' },
    auspuh: { x: -2.2, y: 0.3, z: 0.45, r: 0.045, len: 0.2, drum: 0.3, drumX: -2.0, pipe: 0.3, part: 'body' },
    prtljaznik: { x: [-2.1, -1.1], w: 0.68, part: 'body' },
    vlecne_kljuke: { f: [2.188, 0.38, 0.3], r: [-2.21, 0.41, 0.4], partF: 'body', partR: 'body' },
    lovilci_blata: { x: [0.84, -1.66], z: [0.67, 0.9], y: [0.4, 0.14], part: 'body' },
    zaluzije: { x0: -0.98, y0: 0.896, x1: -0.34, y1: 1.231, w: 0.56, part: 'body' },
    vrata: { x: [-0.28, 0.84], y: [0.34, 0.74], handle: [-0.16, 0.68, 0.895, 0.14, 0.025] },
    soncni_pas: { x: [0.32, 0.45] },
    streha: { x0: -0.27, x1: 0.27, xf: 0.22, xr: -0.2, back: -0.28 },
    stresna_zajemalka: { x: 0.2, z: 0, back: -0.28 },
    antena: { x: -0.22, z: 0.4, fin: [-0.2, 0], front: [0.2, 0.4], part: 'body' },
    ogledala: { x: 0.75, y: 0.81, z: 0.97, w: 0.14, h: 0.1, d: 0.12, z0: 0.852, drop: [[0.66, 0.84, 0.893, 1.2, 0.74]] },
    crte: { z: [0.2, 0.44], x: [[1.02, 2.1], [-0.28, 0.28], [-2.0, -1.06]], up: 0.004 },
    nalepke: { side: [[-0.25, 0.8], [-2.08, -1.66]], y: [0.42, 0.68], hood: { x: [1.1, 1.9], z: [0.4, 0.7] }, roof: { x: [-0.25, 0.25] }, up: 0.004 },
    zamasek: { x: -0.8, y: 0.6, z: 0.893, r: 0.05 },
  } });
  // BURJA R7, the hatch: its bonnet is the body's own builder's (own: render.js, oldHood); the roof -1.5 .. 0.36 with the stock wing, scoop and aerial
  VEHICLE_DEFS.push({ id: 'rally', patch: true, mounts: {
    ...KOLESA, ...SKRITI(1.4, 0.7), lupina: { wheels: { style: 'std', rim: [0.86, 0.87, 0.88], flat: [0.008, 0.01] } },
    hauba: { own: true },
    aero: { xf: 1.974, xr: -1.974, w: 0.84, yf: 0.34, yr: 0.38, sill: [-0.76, 0.72], ws: 0.9, wsF: 0.92, wsR: 0.905, ys: 0.31, canY: 0.42, exh: [0.36, 0.055], partF: 'body', partR: 'body' },
    krilo: { x: -1.5, w: 0.7, s: 0.9, front: -0.95, part: 'body', drop: [[-1.96, -1.3, 0, 1.1, 1.355]] },
    maska: { x: 1.992, y0: 0.56, lean: 0, yc: 0.56, w: 0.6, h: 0.12, part: 'body' },
    zarometi: { x: 1.995, y0: 0.575, lean: 0, zc: 0.5, yc: 0.575, s: 0.62, depth: 0.03 },
    zadnje_luci: { x: -2.02, zc: 0.504, yc: 0.655, ...LEZE(0.21, 0.075, 0.75) },
    zmigavci: { front: { x: 1.98, y: 0.45, z: 0.74, w: 0.1, h: 0.05, part: 'body' }, side: { x: 1.5, y: 0.66, z: 0.924, host: 'body' }, rear: { x: -1.98, y: 0.5, z: 0.74, part: 'body' } },
    relijske_luci: { bumper: [1.99, 0.44, 0.42], nose: [1.97, 0.72], intake: [1.99, 0.42, 0.7, 0.05], roof: [0.26, 0.64], pod: [1.92, 0.74, 0.88, 0.72], foot: 0.745, feet: 0.45, part: 'body' },
    auspuh: { x: -2.02, y: 0.375, z: 0.36, r: 0.045, len: 0.2, drum: 0.375, drumX: -1.82, pipe: 0.36, part: 'body' },
    prtljaznik: { x: [-1.95, -1.9], face: [-1.978, 0.8, 0.95], w: 0.7, part: 'body' },
    vlecne_kljuke: { f: [1.98, 0.42, 0.34], r: [-1.98, 0.5, 0.5], partF: 'body', partR: 'body' },
    lovilci_blata: { x: [0.63, -1.62], z: [0.7, 0.92], y: [0.44, 0.12], part: 'body' },
    zaluzije: { x0: -1.897, y0: 1.042, x1: -1.672, y1: 1.305, w: 0.62, part: 'body' },
    vrata: { x: [-0.06, 0.62], y: [0.36, 0.78], handle: [0.06, 0.74, 0.892, 0.14, 0.025] },
    soncni_pas: { x: [0.38, 0.46] },
    streha: { x0: -1.3, x1: 0.32, xf: 0.27, xr: -0.55, back: -1.3, drop: [[-0.9, -0.42, 0, 0.23, 1.395], [0, 0.1, 0.27, 0.33, 1.39]] },
    stresna_zajemalka: { x: 0.12, z: 0, back: -1.0, drop: [[-0.9, -0.42, 0, 0.23, 1.395]] },
    antena: { x: -1.0, z: 0.45, fin: [-1.05, 0], front: [0.2, 0.45], part: 'body', drop: [[0, 0.1, 0.27, 0.33, 1.39]] },
    ogledala: { x: 0.69, y: 0.91, z: 0.98, w: 0.14, h: 0.1, d: 0.12, z0: 0.88, drop: [[0.6, 0.77, 0.905, 1.2, 0.84]] },
    crte: { z: [0.2, 0.44], x: [[0.8, 1.9], [-1.4, 0.32]], up: 0.012 },
    nalepke: { side: [[-0.72, 0.6], [-1.92, -1.5]], y: [0.54, 0.8], hood: { x: [0.85, 1.6], z: [0.4, 0.7] }, roof: { x: [-0.95, 0.2] }, up: 0.014 },
    zamasek: { x: -1.62, y: 0.72, z: 0.925, r: 0.05 },
  } });
  // VIHAR V8, the fastback: the long bonnet 0.62 .. 2.36 with its scoop, the roof -1.02 .. -0.12, the louvred window, the ducktail
  VEHICLE_DEFS.push({ id: 'muscle', patch: true, mounts: {
    ...KOLESA, ...SKRITI(1.5, 0.75), lupina: { wheels: { style: 'std', flat: [0.022, 0.016] } }, matice: { k: 5, r: 0.22 },
    hauba: { x0: 0.68, x1: 2.3, w: 0.7, top: [[0.62, 0.83, 0.93, 0.03], [1.45, 0.86, 0.91, 0.03], [2.12, 0.84, 0.87, 0.02], [2.36, 0.78, 0.80, 0.01]], knees: [1.45, 2.12], rel: true, slen: 0.5, lift: 0.0095, liftW: 0.27, drop: [[0.95, 1.62, 0, 0.23, 0.9]] },
    aero: { xf: 2.36, xr: -2.36, w: 0.84, yf: 0.37, yr: 0.38, sill: [-0.93, 0.9], ws: 0.93, wsF: 0.94, wsR: 0.93, ys: 0.3, canY: 0.45, canW: 0.9, exh: [0.56, 0.11], partF: 'body', partR: 'body' },
    krilo: { x: -2.28, w: 0.78, s: 1, front: -2.0, part: 'body' },
    maska: { x: 2.348, y0: 0.68, lean: 0, yc: 0.68, w: 0.56, h: 0.15, part: 'body' },
    zarometi: { x: 2.392, y0: 0.68, lean: 0, zc: 0.55, yc: 0.68, s: 0.72, depth: 0.04 },
    zadnje_luci: { x: -2.395, zc: 0.41, yc: 0.705, ...LEZE(0.28, 0.06, 0.6) },
    zmigavci: { front: { x: 2.365, y: 0.5, z: 0.7, w: 0.14, h: 0.05, part: 'body' }, side: { x: 1.9, y: 0.6, z: 0.93, host: 'body' }, rear: { x: -2.365, y: 0.52, z: 0.74, part: 'body' } },
    relijske_luci: { bumper: [2.355, 0.48, 0.45], nose: [2.35, 0.79], intake: [2.365, 0.46, 0.7, 0.05], roof: [-0.2, 0.6], pod: [2.3, 0.8, 0.94, 0.72], foot: 0.8, feet: 0.48, part: 'body' },
    auspuh: { x: -2.43, y: 0.345, z: 0.56, r: 0.045, len: 0.25, drum: 0.345, drumX: -2.18, pipe: 0.33, valve: true, part: 'body', drop: [[-2.45, -2.05, 0.44, 0.68, 0.25, 0.36]] },
    prtljaznik: { x: [-2.3, -2.0], w: 0.76, part: 'body' },
    vlecne_kljuke: { f: [2.365, 0.45, 0.36], r: [-2.365, 0.5, 0.36], partF: 'body', partR: 'body' },
    lovilci_blata: { x: [0.9, -1.79], z: [0.68, 0.94], y: [0.46, 0.14], part: 'body' },
    zaluzije: { x0: -1.92, y0: 0.965, x1: -1.08, y1: 1.265, w: 0.52, part: 'body', drop: [[-1.87, -1.1, 0, 0.52, 0.9]] },
    vrata: { x: [-0.1, 0.86], y: [0.52, 0.83], handle: [0.04, 0.78, 0.935, 0.14, 0.025] },
    soncni_pas: { x: [-0.1, 0.05] },
    streha: { x0: -0.97, x1: -0.16, xf: -0.2, xr: -0.75, back: -0.97 },
    stresna_zajemalka: { x: -0.22, z: 0, back: -0.95 },
    antena: { x: -0.85, z: 0.42, fin: [-0.85, 0], front: [-0.24, 0.42], part: 'body' },
    ogledala: { x: 0.5, y: 0.93, z: 1.02, w: 0.14, h: 0.1, d: 0.14, z0: 0.9 },
    crte: { z: [0.2, 0.44], x: [[0.68, 2.3], [-0.98, -0.16], [-2.3, -2.0]], up: 0.014 },
    nalepke: { side: [[-0.8, 0.85], [-2.25, -1.8]], y: [0.54, 0.8], hood: { x: [1.7, 2.2], z: [0.4, 0.72] }, roof: { x: [-0.95, -0.2] }, up: 0.014 },
    zamasek: { x: -1.95, y: 0.72, z: 0.935, r: 0.05 },
  } });
  // STRELA EV: the glass canopy -1.28 .. 1.10, the low bonnet, the ducktail; electric: no exhaust (as ELEKTRONSKI's kit)
  VEHICLE_DEFS.push({ id: 'ev', patch: true, mounts: {
    ...KOLESA, ...SKRITI(1.5, 0.55), lupina: { wheels: { style: 'std', flat: [0.008, 0.004] } },
    hauba: { x0: 1.14, x1: 2.22, w: 0.62, top: [[1.10, 0.88, 0.772, 0.03], [1.78, 0.88, 0.717, 0.03], [2.31, 0.80, 0.552, 0.01]], knees: [1.78], rel: true, slen: 0.36, drop: [[1.86, 2.18, 0.12, 0.5, 0.55]] },
    aero: { xf: 2.31, xr: -2.31, w: 0.88, yf: 0.28, yr: 0.32, sill: [-0.97, 1.0], ws: 0.98, wsF: 0.975, wsR: 1.0, ys: 0.26, canY: 0.38, canW: 0.9, partF: 'body', partR: 'body' },
    krilo: { x: -2.22, w: 0.86, s: 1, front: -1.4, part: 'body' },
    maska: { x: 2.318, y0: 0.35, lean: 0, yc: 0.35, w: 0.9, h: 0.1, part: 'body' },
    zarometi: { x: 2.33, y0: 0.459, lean: 0, zc: 0.62, yc: 0.459, s: 0.5, depth: 0.03 },
    zadnje_luci: { x: -2.339, zc: 0.5, yc: 0.69, ...LEZE(0.28, 0.05, 0.5) },
    zmigavci: { front: { x: 2.315, y: 0.4, z: 0.72, w: 0.14, h: 0.04, part: 'body' }, side: { x: 1.9, y: 0.56, z: 0.96, host: 'body' }, rear: { x: -2.315, y: 0.5, z: 0.76, part: 'body' } },
    relijske_luci: { bumper: [2.309, 0.36, 0.4], nose: [2.3, 0.54], intake: [2.318, 0.34, 0.8, 0.05], roof: [0.24, 0.5], pod: [2.22, 0.56, 0.7, 0.74], foot: 0.55, feet: 0.45, part: 'body' },
    prtljaznik: { x: [-2.14, -1.34], w: 0.74, part: 'body' },
    vlecne_kljuke: { f: [2.318, 0.36, 0.34], r: [-2.315, 0.48, 0.45], partF: 'body', partR: 'body' },
    lovilci_blata: { x: [1.01, -1.82], z: [0.74, 1.0], y: [0.4, 0.14], part: 'body' },
    zaluzije: { x0: -1.24, y0: 1.0, x1: -0.34, y1: 1.174, w: 0.46, part: 'body' },
    vrata: { x: [-0.28, 1.04], y: [0.49, 0.71], handle: [-0.14, 0.66, 0.968, 0.14, 0.02] },
    soncni_pas: { x: [0.36, 0.52] },
    streha: { x0: -0.27, x1: 0.31, xf: 0.26, xr: -0.2, back: -0.28 },
    stresna_zajemalka: { x: 0.22, z: 0, back: -0.28 },
    antena: { x: -0.2, z: 0.36, fin: [-0.2, 0], front: [0.26, 0.36], part: 'body' },
    ogledala: { x: 0.95, y: 0.82, z: 1.05, w: 0.14, h: 0.09, d: 0.14, z0: 0.93 },
    crte: { z: [0.2, 0.44], x: [[1.14, 2.22], [-2.15, -1.32]], up: 0.004 },
    nalepke: { side: [[-0.9, 1.05], [-2.24, -1.84]], y: [0.49, 0.69], hood: { x: [1.2, 1.82], z: [0.4, 0.72] }, roof: { x: [-0.25, 0.28] }, up: 0.004 },
    zamasek: { x: -1.95, y: 0.6, z: 0.995, r: 0.05 },
  } });
})();
