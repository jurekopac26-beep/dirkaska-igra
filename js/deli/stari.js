/* Deli iz garaže · stari modeli (K108): the garage's parts on a car that is drawn without a kit (core.js MODELS, no js/cars/<id>.js: its
   body render.js carGeometry's loft). Such a car has no def, so its mounts live here: DELI.old[id] = { mounts, look, hide } (DELI.mounts
   and DELI.clean read them, js/deli.js). look is a kit look of the same loft (BODIES' rows, look units = metres) whose build draws
   nothing of its own but the parts (K.deli with an empty stock): render.js oldDeli builds it and keeps only the parts' triangles, the
   garage lays them over the car as built (garage3d.js: kzParts). hide: the old body's own pieces a fitted part stands in place of
   (boxes [x0, x1, y0, y1, |z|0, |z|1] in the body, metres), taken out of the garage's car while that part is on it. The physics and the
   car in the race are untouched (the model stays without M.kit).
   KAZE RS (the coupe: a boot lid, a fixed wing on two feet, a short roof): 38 mounts as KOLIBRI's (js/cars/kolibri.js); what a coupe of
   this kind cannot carry and what it gets instead: docs/deli.md (»KAZE RS: zamenljivi deli«; an old model has no file of its own in docs/deli). Loaded after the groups, before the cars. */
(function () {
  'use strict';
  if (typeof DELI === 'undefined') return;
  //            x      w     yb    ybelt  wt    yt    cr    kind   (render.js BODIES.coupe)
  const SECS = [[-2.18, 0.84, 0.32, 0.66, 0.74, 0.72, 0.01, 'b'], [-1.98, 0.88, 0.28, 0.70, 0.80, 0.80, 0.02, 'b'], [-1.30, 0.89, 0.27, 0.72, 0.82, 0.83, 0.03, 'b'],
    [-1.02, 0.89, 0.27, 0.74, 0.76, 0.86, 0.02, 'gr'], [-0.30, 0.89, 0.27, 0.76, 0.64, 1.22, 0.03, 'r'], [0.30, 0.89, 0.27, 0.76, 0.64, 1.24, 0.03, 'gf'],
    [0.98, 0.89, 0.27, 0.74, 0.80, 0.84, 0.03, 'b'], [1.75, 0.88, 0.28, 0.70, 0.80, 0.76, 0.03, 'b'], [2.18, 0.82, 0.33, 0.58, 0.72, 0.62, 0.01, 'b']];
  const IDS = ['crte', 'nalepke', 'soncni_pas', 'celjusti', 'vrata', 'zamasek', 'zarometi', 'maska', 'zmigavci', 'aero', 'relijske_luci', 'ogledala',
    'streha', 'stresna_zajemalka', 'zadnje_luci', 'auspuh', 'vlecne_kljuke', 'lovilci_blata', 'akumulator', 'filter_zraka', 'turbo', 'cip', 'vzmeti',
    'amortizerji', 'stabilizatorji', 'dim_gum'];
  const kaze = {
    mounts: {
      // the wing on the boot lid's rear (the stock one: a plank on two feet there), the lamps on the nose's face (the stock ones: two
      // boxes 3 cm out of it), the rims
      krilo: { x: -2.0, w: 0.74, part: 'trunk' },
      zarometi: { x: 2.2, y0: 0.49, lean: 0, zc: 0.49, yc: 0.49, s: 0.9 },
      platisca: {},
      aero: { xf: 2.18, xr: -2.18, w: 0.78, yf: 0.33, yr: 0.32, sill: [-0.88, 0.82], ws: 0.89, ys: 0.27 },
      // (the bonnet: the garage's own lid, garage3d.js KZ.m, K82: the same numbers)
      hauba: { x0: 1.0, x1: 2.15, w: 0.7, rel: true, cells: 2, bulge: 0.7, knees: [1.75] },
      maska: { x: 2.2, y0: 0.435, lean: 0, yc: 0.435, w: 0.56, h: 0.13 },
      zmigavci: { front: { x: 2.183, y: 0.375, z: 0.5, w: 0.16, h: 0.04, part: 'bumperF' }, side: { x: 1.62, y: 0.6, z: 0.884, host: 'body' },
        rear: { x: -2.183, y: 0.44, z: 0.72, part: 'bumperR' }, mirror: { x: 0.822, y: 0.81, z: 0.96, w: 0.11 } },
      relijske_luci: { bumper: [2.2, 0.45, 0.3], nose: [2.2, 0.5], intake: [2.183, 0.37, 0.9, 0.05], roof: [0.24, 0.58], pod: [2.19, 0.6, 0.74, 0.66], part: 'bumperF' },
      zadnje_luci: { x: -2.218, zc: 0.504, yc: 0.575, w: 0.42, h: 0.15, bar: { x: -2.185, y: 0.575, w: 0.29, part: 'trunk' } },
      auspuh: { x: -2.25, y: 0.3, z: 0.46, r: 0.035, len: 0.2, part: 'body' },
      prtljaznik: { x: [-2.16, -1.04], w: 0.72, part: 'trunk', cells: 2 },
      vlecne_kljuke: { f: [2.183, 0.36, 0.56], r: [-2.213, 0.4, 0.42] },
      lovilci_blata: { x: [0.82, -1.6], z: [0.66, 0.87], y: [0.33, 0.09], part: 'body' },
      // (the roof: 0.6 m between the rear window's top and the windscreen's; the louvres on the long rear window)
      streha: { x0: -0.27, x1: 0.27, xf: 0.24, xr: -0.22 },
      stresna_zajemalka: { x: 0.22, z: 0, back: -0.28 },
      antena: { x: -0.2, z: 0.42, fin: [-0.27, 0], front: [0.22, 0.45], whip: 0.1 },
      zaluzije: { x0: -1.02, y0: 0.88, x1: -0.3, y1: 1.25, w: 0.6 },
      // (the stock mirror, render.js carGeometry: a box 0.14 x 0.1 x 0.12 on the belt by the windscreen's foot, its middle 0.96 out)
      ogledala: { x: 0.75, y: 0.81, z: 0.96, w: 0.14, h: 0.1, d: 0.12, z0: 0.89 },
      vrata: { x: [-0.2, 0.86], y: [0.42, 0.87], handle: [-0.08, 0.8, 0.893, 0.13, 0.026] },
      zavore: { s: 1 }, matice: { k: 5, r: 0.2 },
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.27, 0.47] },
      nalepke: { side: [[-0.18, 0.84], [-0.85, -0.22]], y: [0.5, 0.86], hood: { x: [1.05, 2.1], z: [0.32, 0.62] }, roof: { x: [-0.27, 0.27] } },
      soncni_pas: { x: [0.3, 0.42] }, zamasek: { x: -1.52, y: 0.74, z: 0.888, r: 0.045 },
      celjusti: { r: [0.085, 0.16], a: [70, 125] },
      // (the springs and the dampers: where the garage's bottom draws the stock strut (js/garaza-dno.js corner: 0.19 m in from the wheel's
      // middle, up to 0.29 m over its axle), the damper beside the spring; fitted, that stock one is not drawn: garage3d.js dnoOf)
      filter_zraka: { x: 1.5, y: 0.52, z: -0.45 }, akumulator: { x: 1.2, y: 0.46, z: 0.5 }, turbo: { x: 1.85, y: 0.42, z: 0.2 }, cip: { x: 1.12, y: 0.62, z: 0.2 },
      vzmeti: { in: 0.29, top: 0.6 }, amortizerji: { in: 0.395, top: 0.58 }, stabilizatorji: { in: 0.14, floor: 0.25 }, dim_gum: {},
    },
    // (in the mounts, not drawn: the parts in the wheels (the old model's rear wheels are the body's own triangles, the front ones the
    // shared old wheel) and DELI.dress's (the paint's finish, the tint, the glow: a kit's materials); their effect and price as ever)
    undrawn: ['platisca', 'gume', 'zavore', 'matice', 'celjusti', 'barva', 'zatemnitev', 'luc_pod_avtom'],
    hide: {   // (the old body's own pieces, render.js carGeometry: the wing, the mirrors, the lamps, the grille; the wheels with the rims)
      krilo: [[-2.1, -1.7, 0.77, 1.2, 0, 1]], ogledala: [[0.66, 0.84, 0.75, 0.87, 0.895, 1.03]],
      zarometi: [[2.09, 2.22, 0.4, 0.58, 0.3, 0.68]], maska: [[2.11, 2.22, 0.35, 0.52, 0, 0.3]] },
    look: {
      hi: true, budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 4.35, wid: 1.78, door: [0.86, -0.2], secs: SECS },
      wheels: { style: 'std', spokes: 5, w: 0.24, seg: 32, segHi: 64, rim: [0.62, 0.64, 0.68], cap: [0.26, 0.26, 0.28], gap: 0.05 },
      build(K) {
        K.loft(K.body.secs, () => K.paint, { caps: { front: { col: K.paint, low: 'bumperF', high: 'bumperF' }, rear: { col: K.paint, low: 'bumperR', high: 'bumperR' } } });
        const none = () => {};
        for (const id of IDS) K.deli(id, none);
        K.part('trunk', () => { K.deli('krilo', none); K.deli('prtljaznik', none); K.deli('zaluzije', none); });   // (the wing stands on the boot lid)
        K.deli('antena', none);
        // (the part table's mirrors need some geometry of their own: a speck inside the old body's mirror, never kept, render.js oldDeli)
        for (const sd of [-1, 1]) K.part(sd < 0 ? 'mirrorR' : 'mirrorL', () => K.box(0.75, 0.8, sd * 0.96, 0.02, 0.02, 0.02, 0, K.paint));
      },
    },
  };
  DELI.old = { kaze };
})();
