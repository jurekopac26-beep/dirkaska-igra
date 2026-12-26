/* The garage's parts on the old bodies (K110): FORMULA ORKAN, TAIFUN LM, SAMUM 4x4, KAZE RS. They have no kit (no look, no file in
   js/cars/): their shapes are render.js's own (formulaGeometry, lmGeometry, truckGeometry, BODIES.coupe). Each gets its mounts here, as a patch of its
   model (core.js, registerVehicles): where a part of docs/deli.md goes on it, in metres (x forward, y up, z right; measured from the
   body's geometry). Only what such a vehicle has: what it has not is left out, with the reason in docs/deli/<id>.md.

   Who draws: the garage alone (js/garage3d.js, oldDeliFit): Render.oldDeli runs the kit's builders (js/deli/*.js) on a ghost of the
   body (mounts.lupina: the body's outline for K.topY and the decals; BODIES' sections when it gives none) and lays what they drew over
   the old body as one mesh. The stock car and the race are as before.
   lupina is no element (DELI.has: false): the menus never see it. */
var VEHICLE_DEFS = typeof VEHICLE_DEFS !== 'undefined' && VEHICLE_DEFS || [];
(function () {
  // SAMUM 4x4 (truckGeometry): the cab from x -0.8 to 0.9, the bonnet to 2.6, the open bed with its cage behind; the sides at |z| 1.01,
  // the flares to 1.12, the floor 0.62 up. Its roof carries the stock light bar (x 0.2 to 0.6), the right A-pillar the snorkel
  VEHICLE_DEFS.push({ id: 'truck', patch: true, mounts: {
    lupina: {},
    // (js/deli/spredaj.js) the bonnet's top as the garage's own (garage3d.js LOFT_HOOD.truck: it draws it), the grille between the lamps,
    // the indicators on the nose's corners, the fenders and the tail, the extra lamps on the nose and the bumper
    hauba: { x0: 1.07, x1: 2.5, w: 0.7, top: [[1.02, 0.95, 1.30, 0.03], [2.06, 0.95, 1.20, 0.03], [2.60, 0.89, 1.08, 0.02]], knees: [2.06], rel: true, slen: 0.4 },
    maska: { x: 2.645, y0: 0.93, lean: 0, yc: 0.93, w: 0.36, h: 0.13, part: 'body' },
    zmigavci: { front: { x: 2.645, y: 0.76, z: 0.84, w: 0.16, h: 0.05, part: 'body' }, side: { x: 1.22, y: 1.06, z: 1.012, host: 'body' }, rear: { x: -2.605, y: 0.78, z: 0.86, part: 'body' } },
    relijske_luci: { bumper: [2.645, 0.74, 0.5], nose: [2.6, 1.1], intake: [2.645, 0.74, 0.8, 0.06], roof: [0.14, 0.7], pod: [2.56, 1.0, 1.14, 0.8], foot: 1.09, feet: 0.5, part: 'body' },
    // (js/deli/zadaj.js) the side pipe under the left sill ahead of the rear wheel, the tow points on the two faces, the flaps behind the wheels
    auspuh: { x: -1.117, y: 0.66, z: -0.975, r: 0.055, len: 0.33, part: 'body' },
    vlecne_kljuke: { f: [2.645, 0.72, 0.42], r: [-2.605, 0.74, 0.5], partF: 'body', partR: 'body' },
    lovilci_blata: { x: [1.36, -2.3], z: [0.72, 1.08], y: [0.64, 0.22], part: 'body' },
    // (the wing: on the rear edge of the cab's roof, within its width, ahead of the cage over the bed (K152: at the bed's tail the cage's
    // legs went through it); front: the roof's parts end ahead of it (streha's and the scoop's back, the fin, the rod beside it))
    krilo: { x: -0.8, w: 0.72, s: 0.85, front: -0.5, part: 'body' },
    zadnje_luci: { x: -2.61, zc: 0.86, yc: 1.035, w: 0.12, h: 0.26 },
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
    lupina: { secs: [[-2.42, 0.94, 0.18, 0.6, 0.11, 0.645, 0.001, 'b'], [-1.05, 1.0, 0.36, 0.76, 0.19, 0.87, 0.001, 'b'], [-0.45, 0.98, 0.12, 0.54, 0.27, 1.05, 0.001, 'r'],
      [0.22, 0.98, 0.12, 0.5, 0.285, 1.07, 0.001, 'gf'], [0.8, 0.99, 0.12, 0.55, 0.25, 0.97, 0.001, 'b'], [1.28, 1.0, 0.36, 0.55, 0.25, 0.6, 0.001, 'b'],
      [1.3, 1.0, 0.4, 0.5, 0.308, 0.545, 0.001, 'b'], [1.8, 1.0, 0.3, 0.4, 0.266, 0.465, 0.001, 'b'], [2.2, 0.98, 0.12, 0.33, 0.22, 0.37, 0.001, 'b'], [2.52, 0.9, 0.16, 0.26, 0.14, 0.26, 0.001, 'b']] },
    zmigavci: { front: { x: 2.452, y: 0.21, z: 0.68, w: 0.2, h: 0.03, part: 'body' }, side: { x: 1.75, y: 0.6, z: 1.002, host: 'body' }, rear: { x: -2.425, y: 0.45, z: 0.8, part: 'body' } },
    auspuh: { x: -2.44, y: 0.42, z: -0.22, r: 0.04, len: 0.15, part: 'body' },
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
    lupina: { secs: [[-2.44, 0.05, 0.28, 0.34, 0.02, 0.4, 0.001, 'b'], [-2.05, 0.14, 0.2, 0.4, 0.04, 0.52, 0.001, 'b'], [-1.32, 0.44, 0.16, 0.17, 0.05, 0.78, 0.001, 'b'],
      [-0.75, 0.62, 0.16, 0.33, 0.07, 0.91, 0.001, 'b'], [-0.62, 0.64, 0.16, 0.35, 0.07, 0.93, 0.001, 'b'], [-0.44, 0.68, 0.16, 0.39, 0.216, 0.66, 0.001, 'r'],
      [-0.2, 0.71, 0.16, 0.42, 0.216, 0.63, 0.001, 'r'], [0.4, 0.71, 0.16, 0.45, 0.216, 0.63, 0.001, 'gf'], [0.42, 0.705, 0.16, 0.45, 0.216, 0.63, 0.001, 'b'],
      [0.62, 0.64, 0.16, 0.42, 0.19, 0.615, 0.001, 'b'], [0.8, 0.29, 0.1, 0.38, 0.172, 0.6, 0.001, 'b'], [1.2, 0.25, 0.15, 0.38, 0.157, 0.575, 0.001, 'b'],
      [1.72, 0.21, 0.2, 0.37, 0.085, 0.55, 0.001, 'b'], [2.1, 0.14, 0.205, 0.31, 0.055, 0.43, 0.001, 'b'], [2.4, 0.1, 0.19, 0.27, 0.037, 0.36, 0.001, 'b'], [2.62, 0.06, 0.18, 0.235, 0.022, 0.29, 0.001, 'b']] },
    antena: { x: 1.3, z: 0, fin: [1.1, 0], front: [1.6, 0], whip: 1.0, y: 0.57, part: 'body' },
    crte: { z: [0.05, 0.13], x: [[0.5, 1.7]], fit: true, dy: -0.36, sx: [-0.2, 0.4] },
    nalepke: { side: [[-0.18, 0.38]], y: [0.18, 0.4], hood: { x: [0.7, 1.15], z: [0.02, 0.15] } },
    filter_zraka: { x: -0.75, y: 0.8, z: 0 }, akumulator: { x: -0.9, y: 0.2, z: 0.2 }, turbo: { x: -1.6, y: 0.35, z: 0 }, cip: { x: -0.5, y: 0.3, z: 0.25 },
    vzmeti: { in: 0.2, top: 0.5, seat: 0.3 }, amortizerji: { in: 0.2, top: 0.5 }, stabilizatorji: { in: 0.2, floor: 0.12 },
  } });

  // KAZE RS (render.js BODIES.coupe, its own sections: the ghost loft is the body itself, x -2.18 to 2.18, the sides at |z| 0.89): the
  // bonnet's rows as the garage's own (garage3d.js LOFT_HOOD.kaze: it draws it). The stock wing, mirrors, lamps and grille are in the body's
  // one mesh: with a part in their place the garage folds them away on its own copy (garage3d.js OLD_STOCK)
  VEHICLE_DEFS.push({ id: 'kaze', patch: true, mounts: {
    lupina: {},
    hauba: { x0: 1.0, x1: 2.15, w: 0.7, rel: true, cells: 2, bulge: 0.7, knees: [1.75], top: [[0.98, 0.8, 0.84, 0.03], [1.75, 0.8, 0.76, 0.03], [2.18, 0.72, 0.62, 0.01]] },
    maska: { x: 2.18, y0: 0.435, lean: 0, yc: 0.435, w: 0.6, h: 0.14, part: 'body' },
    zmigavci: { front: { x: 2.183, y: 0.375, z: 0.62, w: 0.16, h: 0.045, part: 'body' }, side: { x: 1.624, y: 0.64, z: 0.884, host: 'body' }, rear: { x: -2.184, y: 0.42, z: 0.64, part: 'body' } },
    relijske_luci: { bumper: [2.18, 0.4, 0.36], nose: [2.16, 0.625], intake: [2.183, 0.37, 0.92, 0.1], roof: [0.26, 0.64], pod: [2.17, 0.485, 0.7, 0.58], part: 'body' },
    zarometi: { x: 2.18, y0: 0.485, lean: 0, zc: 0.55, yc: 0.485, s: 1 },
    aero: { xf: 2.18, xr: -2.18, w: 0.82, yf: 0.33, yr: 0.32, sill: [-0.9, 0.853], ws: 0.89, ys: 0.27, lipF: [2.12, 0.29, 0.13, 0.05, 1.476], lipR: [-2.12, 0.28, 0.13, 0.045, 1.512], exh: [-0.42, 0.03] },
    // the tail: the wing on the boot lid, the lid's lip under it, the lamps, the pipes, the tow points on the two faces, the flaps behind the wheels
    krilo: { x: -2.0, w: 0.79, part: 'body' },
    prtljaznik: { x: [-2.15, -2.145], glass: -1.02, w: 0.76, part: 'body' },
    zadnje_luci: { x: -2.24, zc: 0.504, yc: 0.575, w: 0.3, h: 0.12 },
    auspuh: { x: -2.21, y: 0.3, z: 0.46, r: 0.035, len: 0.22, part: 'body' },
    vlecne_kljuke: { f: [2.183, 0.37, 0.492], r: [-2.183, 0.4, 0.504], partF: 'body', partR: 'body' },
    lovilci_blata: { x: [0.863, -1.61], z: [0.69, 0.89], y: [0.28, 0.075], sill: [-0.91, 0.843, 0.27, 0.89], part: 'body' },
    zaluzije: { x0: -1.02, y0: 0.88, x1: -0.3, y1: 1.25, w: 0.64, part: 'body' },
    // the roof, the sides
    streha: { x0: -0.3, x1: 0.3, xf: 0.26, xr: -0.07 },
    stresna_zajemalka: { x: 0.22, z: 0 },
    antena: { x: -0.17, z: 0.42, fin: [-0.24, 0], front: [0.18, 0.47], part: 'body' },
    ogledala: { x: 0.75, y: 0.81, z: 0.95, w: 0.1, h: 0.085, d: 0.13, fwd: 0.08, up: 0.02, sail: [[0.87, 0], [0.63, 0], [0.69, 0.25], [0.83, 0.12]] },
    vrata: { x: [-0.34, 0.8], y: [0.36, 0.72], handle: [-0.23, 0.66, 0.89, 0.13, 0.026], win: [[-0.31, 0.07], [0.77, 0.07], [0.34, 0.9], [-0.29, 0.9]], frame: [-0.34, -0.31, 0.9, 0.975] },
    soncni_pas: { x: [0.33, 0.45] },
    crte: { z: [0.12, 0.28], up: 0.002 },
    nalepke: { side: [[-0.32, 0.78], [1.564, 1.93], [-1.95, -1.61]], y: [0.5, 0.7], hood: { x: [1.02, 1.95], z: [0.3, 0.68] }, roof: { x: [-0.27, 0.27] }, up: 0.002 },
    zamasek: { x: -1.12, y: 0.66, z: 0.89, r: 0.045 },
    // (js/deli/skriti.js) under the skin: unseen on the whole car, the garage shows the part alone as it is fitted
    filter_zraka: { x: 1.3, y: 0.56, z: -0.43 }, akumulator: { x: 1.25, y: 0.42, z: 0.46 }, turbo: { x: 1.65, y: 0.42, z: 0.2 }, cip: { x: 1.05, y: 0.66, z: 0.15 },
    vzmeti: { in: 0.13, top: 0.68 }, amortizerji: { in: 0.13, top: 0.68 }, stabilizatorji: { in: 0.13, floor: 0.3 },
  } });
})();
