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
  VEHICLE_DEFS.push({ id: 'truck', patch: true, mounts: {
    lupina: {},
    krilo: { x: -2.5, w: 0.9, part: 'body', s: 1.3 },
    auspuh: { x: -0.6, y: 0.66, z: 0.98, r: 0.05, len: 0.3, part: 'body' },
    vlecne_kljuke: { f: [2.66, 0.8, 0.5], r: [-2.62, 0.8, 0.5] },
    antena: { x: -0.6, z: 0.7, fin: [-0.5, 0], front: [0.2, 0.6] },
    stresna_zajemalka: { x: 0.1, z: 0 },
    zamasek: { x: -1.3, y: 1.0, z: 1.0, r: 0.05 },
  } });
})();
