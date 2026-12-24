/* The garage's parts on the three old bodies (K110): FORMULA ORKAN, TAIFUN LM, SAMUM 4x4. They have no kit (no look, no file in
   js/cars/): their shapes are render.js's own (formulaGeometry, lmGeometry, truckGeometry). Each gets its mounts here, as a patch of its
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
    krilo: { x: -2.42, w: 0.9, part: 'body', s: 1.3 },
    zadnje_luci: { x: -2.61, zc: 0.86, yc: 1.035, w: 0.12, h: 0.26 },
    zarometi: { x: 2.645, y0: 0.93, lean: 0, zc: 0.66, yc: 0.93, s: 0.2, depth: 0.04 },
    zaluzije: { x0: -0.884, y0: 1.3, x1: -0.833, y1: 1.62, w: 0.55, part: 'body' },
    vrata: { x: [-0.6, 0.86], y: [0.68, 1.28], handle: [-0.42, 1.2, 1.014, 0.14, 0.025] },
    soncni_pas: { x: [0.36, 0.5] },
    // (js/deli/streha.js) the cab's roof behind the light bar: the sunroof, the scoop, the aerials
    streha: { x0: -0.72, x1: 0.16, xf: 0.1, xr: -0.4, back: -0.74 },
    stresna_zajemalka: { x: 0.14, z: 0, back: -0.74 },
    antena: { x: -0.62, z: 0.7, fin: [-0.5, 0], front: [0.1, 0.62], whip: -0.3, part: 'body' },
    // (js/deli/bok.js) the mirrors on the doors' front corners, the doors' skins
    ogledala: { x: 0.86, y: 1.36, z: 1.06, w: 0.16, h: 0.18, d: 0.16, z0: 1.0 },
    // (js/deli/barve.js) the stripes over the bonnet and the cab's roof, the decals, the sun strip, the fuel cap on the bed's left side
    zatemnitev: {},
    crte: { z: [0.2, 0.44], x: [[1.1, 2.5], [-0.72, 0.16]], dy: 0.5 },
    nalepke: { side: [[-0.6, 0.6], [-2.4, -2.0]], y: [0.9, 1.2], hood: { x: [1.2, 2.0], z: [0.6, 0.9] }, roof: { x: [-0.6, 0.1] } },
    zamasek: { x: -1.0, y: 1.08, z: 1.012, r: 0.05 },
    // (js/deli/skriti.js) under the bonnet and at the wheels: unseen on the whole car, the garage shows the part alone as it is fitted
    filter_zraka: { x: 2.0, y: 0.92, z: 0.6 }, akumulator: { x: 2.2, y: 0.8, z: -0.5 }, turbo: { x: 1.7, y: 0.9, z: 0.5 }, cip: { x: 1.2, y: 1.0, z: 0.3 },
    vzmeti: { in: 0.24, top: 1.0, seat: 0.5 }, amortizerji: { in: 0.24, top: 1.0 }, stabilizatorji: { in: 0.24, floor: 0.6 },
  } });
})();
