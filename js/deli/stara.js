/* The garage's parts on the three old bodies (K110): FORMULA ORKAN, TAIFUN LM, SAMUM 4x4. They have no kit (no look, no file in
   js/cars/): their shapes are render.js's own (formulaGeometry, lmGeometry, truckGeometry). Each gets its mounts here, as a patch of its
   model (core.js, registerVehicles): where a part of docs/deli.md goes on it, in metres (x forward, y up, z right; measured from the
   body's geometry). Only what such a vehicle has or a stand-in for it: what it has not is left out, with the reason in docs/deli/<id>.md.

   Who draws: the garage (js/garage3d.js, oldDeliFit) and the race (Render's view): Render.oldDeli runs the kit's builders (js/deli/*.js) on a ghost of the
   body (mounts.lupina: the body's outline for K.topY and the decals; BODIES' sections when it gives none) and lays what they drew over
   the old body as one mesh. The wheels' parts go on the wheels
   (Render.oldLupinaWheels). The stock car is as before.
   lupina is no element (DELI.has: false): the menus never see it. */
var VEHICLE_DEFS = typeof VEHICLE_DEFS !== 'undefined' && VEHICLE_DEFS || [];
(function () {
  // (the coilovers' mounts, foot and top, front and rear; r: their thickness: the springs' and the dampers' one place, js/deli/skriti.js)
  const TRUCK_D = { front: [[1.72, 0.56, 0.72], [1.9, 1.02, 0.72]], rear: [[-1.98, 1.22, 0.56], [-1.5, 1.66, 0.66]], r: 1.35 };
  const LM_D = { front: [[1.8, 0.478, 0.17], [1.36, 0.548, 0.17]], r: 0.8 }, LM_H = { x: [1.34, 1.83], w: 0.055, z: 0.17, y0: 0.54, y1: 0.462 };
  const FORMULA_D = { front: [[1.9, 0.23, 0.6], [1.84, 0.56, 0.19]], rear: [[-1.6, 0.2, 0.52], [-1.5, 0.58, 0.16]], r: 0.9 };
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
    // (the aero kit: the lip or the blade under the front bumper, the skirts under the sills, wider flares round the stock ones, the diffuser under the tail)
    aero: { xf: 2.645, xr: -2.605, w: 0.9, yf: 0.63, yr: 0.64, sill: [-0.8, 1.2], ws: 1.01, ys: 0.63, wsF: 1.112, wsR: 1.112, arch: [{ x: 1.903, r: 0.6, y: 0.46 }, { x: -1.737, r: 0.6, y: 0.46 }], canY: 0.76, partF: 'body', partR: 'body', videz: true },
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
    // (js/deli/skriti.js) the turbo under the bonnet: unseen on the whole car, the garage shows the part alone as it is fitted; the air
    // cleaner and the engine's computer up in the bed behind the cab, out of the dust and the water, as on desert race trucks: the
    // filter's pipe goes through the cab's back wall
    turbo: { x: 1.7, y: 0.9, z: 0.5 }, filter_zraka: { x: -1.06, y: 1.243, z: 0.56, to: [-0.82, 1.36, 0.5], far: -0.2, out: 'body' }, cip: { x: -1.02, y: 1.243, z: 0.24, out: 'body' },
    // in sight, as on a trophy truck: the rear coilovers through the open bed's floor, leaning forward to the cage, the front ones over the
    // axle in the arches; the anti-roll bar across the bed's tail, the battery strapped to the bed's floor beside the spare wheel
    akumulator: { x: -1.08, y: 1.243, z: -0.6, out: 'body' },
    vzmeti: { ends: TRUCK_D, out: 'body' }, amortizerji: { ends: TRUCK_D, out: 'body' },
    stabilizatorji: { roll: [{ x: 2.3, y: 0.56, h: 0.7, to: [2.0, 0.56, 0.7] }, { x: -2.36, y: 1.3, h: 0.66, to: [-2.08, 1.25, 0.66], c: 0.4, ft: 1.243 }], r: 1.5, out: 'body' },
    zavore: { s: 1.12 },
    // (B845) the paint's finish, the cab's glass, the light under the car and the tyres' smoke (js/deli/barve.js; Render's oldBodyFit); the
    // bed's hard cover over the spare wheel, inside the cage (js/deli/zadaj.js: its own profile and walls down to the bed's floor)
    barva: {}, zatemnitev: {}, luc_pod_avtom: {}, dim_gum: {},
    prtljaznik: { x: [-2.24, -1.24], w: 0.57, top: [[-2.24, 1.5, 0.57, 0.03], [-2.12, 1.605, 0.57, 0.03], [-1.24, 1.605, 0.57, 0.03]], flat: 0.85, cells: 8, tail: true, skirt: 1.243, part: 'trunk' },
    // (their look alone, B799: videz) the rims, the tyres, the nuts (six studs) and the calipers on the stock wheels: Render.oldLupinaWheels
    platisca: { videz: true }, gume: { videz: true }, matice: { k: 6, r: 0.42, key: true, videz: true }, celjusti: { videz: true },
  } });

  // TAIFUN LM, a closed prototype: its wing with the DRS flap, splitter, diffuser, mirrors, the nose, the engine cover and the fenders'
  // louvres are its own parts already. The ghost loft: the canopy (its roof and the windscreen's upper pane) over the pontoons' sides.
  VEHICLE_DEFS.push({ id: 'lm', patch: true, mounts: {
    lupina: { secs: [[-2.42, 0.94, 0.18, 0.6, 0.11, 0.645, 0.001, 'b'], [-1.05, 1.0, 0.36, 0.76, 0.19, 0.87, 0.001, 'b'], [-0.45, 0.98, 0.12, 0.54, 0.27, 1.05, 0.001, 'r'],
      [0.22, 0.98, 0.12, 0.5, 0.285, 1.07, 0.001, 'gf'], [0.8, 0.99, 0.12, 0.55, 0.25, 0.97, 0.001, 'b'], [1.28, 1.0, 0.36, 0.55, 0.25, 0.6, 0.001, 'b'],
      [1.3, 1.0, 0.4, 0.5, 0.308, 0.545, 0.001, 'b'], [1.8, 1.0, 0.3, 0.4, 0.266, 0.465, 0.001, 'b'], [2.2, 0.98, 0.12, 0.33, 0.22, 0.37, 0.001, 'b'], [2.52, 0.9, 0.16, 0.26, 0.14, 0.26, 0.001, 'b']] },
    // (the aero kit round the stock splitter and diffuser; the wing stands in for the stock one (Render's oldWingOff), on the engine cover)
    aero: { xf: 2.56, xr: -2.45, w: 0.95, yf: 0.14, yr: 0.2, sill: [-0.95, 1.05], ws: 1.0, ys: 0.13, arch: [{ x: 1.55, r: 0.42, y: 0.36 }, { x: -1.45, r: 0.42, y: 0.36 }], canY: 0.2, partF: 'bumperF', partR: 'body', videz: true },
    krilo: { x: -2.38, w: 0.9, s: 1.3, legs: true, top: [[-2.42, 0.6, 0.645, 0], [-1.05, 0.76, 0.87, 0]], part: 'bumperR', videz: true },
    zmigavci: { front: { x: 2.452, y: 0.21, z: 0.68, w: 0.2, h: 0.03, part: 'body' }, side: { x: 1.75, y: 0.6, z: 1.002, host: 'body' }, rear: { x: -2.425, y: 0.45, z: 0.8, part: 'body' } },
    auspuh: { x: -2.44, y: 0.42, z: -0.22, r: 0.04, len: 0.15, part: 'body' },
    vlecne_kljuke: { f: [2.525, 0.17, 0.1], r: [-2.445, 0.25, 0.2], partF: 'body', partR: 'body' },
    stresna_zajemalka: { x: 0.18, z: 0, back: -0.43, wr: 0.26 },
    antena: { x: -0.38, z: 0.18, fin: [-0.3, 0], front: [0.15, 0.2], whip: -0.1, part: 'body' },
    soncni_pas: { x: [0.24, 0.4] },
    crte: { z: [0.1, 0.24], x: [[-0.43, 0.2], [1.32, 2.18]], w: 0.26, fit: true, dy: -0.3, sx: [-0.45, 0.22] },
    nalepke: { side: [[-0.4, 0.2]], y: [0.2, 0.48], hood: { x: [1.4, 2.1], z: [0.04, 0.24] }, roof: { x: [-0.4, 0.18] } },
    zamasek: { x: -0.52, y: 0.42, z: 0.982, r: 0.045 },
    turbo: { x: -1.6, y: 0.5, z: 0.3 },
    // in sight: the engine cover's hatch behind the roof's intake open over the air filter, the right pontoon's over the computer
    filter_zraka: { x: -0.85, y: 0.9, z: 0.0001, to: [-0.42, 1.045, 0], far: 0.24, out: 'body', hatch: { x: [-1.0, -0.44], w: 0.13, y0: 0.889, y1: 1.051 } },
    cip: { x: 0.34, y: 0.592, z: 0.75, out: 'body', hatch: { x: [0.2, 0.56], w: 0.085, z: 0.75, one: true, y0: 0.609, y1: 0.596 } },
    // in sight: the nose's service hatch ahead of the windscreen open over the front coilovers, the anti-roll bar and the battery
    // (the rear ones stay under the closed engine cover)
    akumulator: { x: 1.45, y: 0.425, z: 0.0001, out: 'body', hatch: { x: [1.33, 1.57], w: 0.1, y0: 0.54, y1: 0.506 } },
    vzmeti: { ends: LM_D, out: 'body', hatch: LM_H }, amortizerji: { ends: LM_D, out: 'body', hatch: LM_H },
    stabilizatorji: { roll: [{ x: 1.93, y: 0.452, h: 0.24, to: [1.8, 0.475, 0.24], c: 0.12, ft: 0.43 }], out: 'body', hatch: { x: [1.86, 2.0], w: 0.26, y0: 0.455, y1: 0.427 } },
    zavore: { s: 1.1 },
    // (B845) as SAMUM's; for a boot lid the engine cover's own over the tail (lid: in the cover's mesh, v.fp's trunk: Render's oldBodyFit),
    // both sides of the fin
    barva: {}, zatemnitev: {}, luc_pod_avtom: {}, dim_gum: {},
    prtljaznik: { x: [-2.36, -1.08], w: 0.26, top: [[-2.4, 0.645, 0.155, 0.034], [-2.1, 0.705, 0.195, 0.042], [-1.6, 0.785, 0.235, 0.05], [-1.0, 0.875, 0.275, 0.06]], flat: 0.7, lift: 0.004, cells: 5, tail: true, lid: true, part: 'trunk' },
    // (their look alone, B799: videz) the wheel parts on the stock wheels (one centre nut): Render.oldLupinaWheels
    platisca: { videz: true }, gume: { videz: true }, matice: { lock: true, key: true, videz: true }, celjusti: { videz: true },
  } });

  // FORMULA ORKAN, an open-wheel single-seater: both wings, the nose, the engine cover, the halo, the mirrors on their stalks and the
  // floor with its diffuser are its own. The ghost loft: the tub's flat top ahead of the cockpit over the sidepods' sides.
  VEHICLE_DEFS.push({ id: 'formula', patch: true, mounts: {
    lupina: { secs: [[-2.44, 0.05, 0.28, 0.34, 0.02, 0.4, 0.001, 'b'], [-2.05, 0.14, 0.2, 0.4, 0.04, 0.52, 0.001, 'b'], [-1.32, 0.44, 0.16, 0.17, 0.05, 0.78, 0.001, 'b'],
      [-0.75, 0.62, 0.16, 0.33, 0.07, 0.91, 0.001, 'b'], [-0.62, 0.64, 0.16, 0.35, 0.07, 0.93, 0.001, 'b'], [-0.44, 0.68, 0.16, 0.39, 0.216, 0.66, 0.001, 'r'],
      [-0.2, 0.71, 0.16, 0.42, 0.216, 0.63, 0.001, 'r'], [0.4, 0.71, 0.16, 0.45, 0.216, 0.63, 0.001, 'gf'], [0.42, 0.705, 0.16, 0.45, 0.216, 0.63, 0.001, 'b'],
      [0.62, 0.64, 0.16, 0.42, 0.19, 0.615, 0.001, 'b'], [0.8, 0.29, 0.1, 0.38, 0.172, 0.6, 0.001, 'b'], [1.2, 0.25, 0.15, 0.38, 0.157, 0.575, 0.001, 'b'],
      [1.72, 0.21, 0.2, 0.37, 0.085, 0.55, 0.001, 'b'], [2.1, 0.14, 0.205, 0.31, 0.055, 0.43, 0.001, 'b'], [2.4, 0.1, 0.19, 0.27, 0.037, 0.36, 0.001, 'b'], [2.62, 0.06, 0.18, 0.235, 0.022, 0.29, 0.001, 'b']] },
    // (the aero kit: on the front wing's leading edge and endplates, along the floor's edges beside the sidepods, under the gearbox (wr); no
    // arches: open wheels; the wing stands in for the stock one (Render's oldWingOff), its legs on the gearbox's top)
    aero: { xf: 2.7, xr: -2.44, w: 0.9, wr: 0.45, yf: 0.1, yr: 0.2, sill: [-0.6, 0.55], ws: 0.72, ys: 0.16, arch: [], canY: 0.12, partF: 'bumperF', partR: 'body', videz: true },
    krilo: { x: -2.3, w: 0.48, s: 1.4, front: -1.6, top: [[-2.44, 0.1, 0.42, 0], [-2.05, 0.2, 0.52, 0], [-1.32, 0.3, 0.78, 0]], part: 'bumperR', videz: true },
    antena: { x: 1.3, z: 0, fin: [1.1, 0], front: [1.6, 0], whip: 1.0, y: 0.57, part: 'body' },
    crte: { z: [0.05, 0.13], x: [[0.5, 1.7]], fit: true, dy: -0.36, sx: [-0.2, 0.4] },
    nalepke: { side: [[-0.18, 0.38]], y: [0.18, 0.4], hood: { x: [0.7, 1.15], z: [0.02, 0.15] } },
    turbo: { x: -1.6, y: 0.35, z: 0 },
    // in sight: the air filter in the airbox behind the driver's head, its lid off; the computer in the right sidepod's open hatch
    filter_zraka: { x: -0.78, y: 0.89, z: 0.0001, to: [-0.62, 0.92, 0], far: -0.06, out: 'body', garaza: true },
    cip: { x: 0.08, y: 0.505, z: 0.45, out: 'body', hatch: { x: [-0.02, 0.3], w: 0.075, z: 0.45, one: true, y0: 0.511, y1: 0.527 } },
    // in sight: the coilovers between the wishbones, the anti-roll bars over the nose and the gearbox, the battery in the nose's open hatch ahead of the driver's feet
    akumulator: { x: 1.42, y: 0.475, z: 0.0001, out: 'body', hatch: { x: [1.31, 1.53], w: 0.09, y0: 0.572, y1: 0.562 } },
    vzmeti: { ends: FORMULA_D, out: 'body' }, amortizerji: { ends: FORMULA_D, out: 'body' },
    stabilizatorji: { roll: [{ x: 1.62, y: 0.58, h: 0.24, to: [1.76, 0.5, 0.24], c: 0.07, ft: 0.545 }, { x: -1.93, y: 0.44, h: 0.32, to: [-1.74, 0.38, 0.32] }], r: 1.1, out: 'body' },
    zavore: { s: 1.15 },
    // (B845) as SAMUM's; no windows: the tint goes on the helmet's visor and a small screen on the cockpit's front rim; for a boot lid the
    // engine cover's own (lid: in the cover's mesh, v.fp's trunk: Render's oldBodyFit), both sides of the shark fin
    barva: {}, zatemnitev: { vizir: true, vetrobran: { x: 0.44, y: 0.63, w: 0.23, h: 0.09, back: 0.07 } }, luc_pod_avtom: {}, dim_gum: {},
    prtljaznik: { x: [-2.0, -0.92], w: 0.12, top: [[-2.05, 0.522, 0.08, 0.049], [-1.75, 0.63, 0.078, 0.06], [-1.3, 0.78, 0.098, 0.06], [-0.86, 0.912, 0.12, 0.06]], flat: 0.5, lift: 0.004, cells: 5, tail: true, lid: true, part: 'trunk' },
    // (their look alone, B799: videz) the wheel parts on the stock wheels (one centre nut; the brakes' calipers on the inner face, the covers closed): Render.oldLupinaWheels
    platisca: { videz: true }, gume: { videz: true }, matice: { lock: true, key: true, videz: true }, celjusti: { videz: true },
  } });
})();
