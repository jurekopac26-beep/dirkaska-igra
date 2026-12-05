// Kariera Atlas: the TRUCK DEPOT and the AIRFIELD in the valley's 3D world, as in the plan's pictures (docs/kariera-atlas/truck-depot.webp,
// airfield.webp; #1554). One mesh (one draw call, vertex colours, ~3 thousand vertices) for both; the world (js/kariera-atlas-svet.js) adds it
// where its blocks 'skladisce' (truck) and 'stolp' (airfield) were: KarieraMesta.svet(T3, { depo: {x, z, rot}, letalisce: {x, z, rot} }, hAt).
// Depot: a large light grey hall with a flat roof, an orange band, the dark doors, an office, an asphalt yard with parked trucks and trailers.
// Airfield: a dark asphalt runway with white marks and thresholds, a hangar and a small tower, a strip of grass. Calm colours, no black.
(function () {
  'use strict';
  const C = {   // (the calm colours of the plan; none black or very dark)
    hala: [.80, .81, .82], streha: [.66, .68, .70], pas: [.85, .46, .20], vrata: [.38, .41, .45], pisarna: [.88, .88, .86], okno: [.46, .58, .70],
    asfalt: [.36, .37, .39], rob: [.55, .56, .57], crta: [.92, .92, .90], trava: [.42, .55, .33],
    stp: [.40, .41, .43], hangar: [.74, .76, .78], hstreha: [.58, .62, .66], stolp: [.88, .88, .86], steklo: [.42, .60, .72],
    kab: [[.78, .30, .26], [.90, .62, .22], [.32, .52, .70], [.86, .86, .84], [.40, .60, .42]], prik: [[.86, .86, .84], [.70, .72, .74], [.80, .78, .72]], kolo: [.30, .31, .33],
  };
  function zbiralnik() {
    const P = [], N = [], K = [], I = [];
    // a box: centre x, z, the bottom y, w (along the local x), h, d; rotated by r about the place's centre (cx, cz)
    function box(o, x, y, z, w, h, d, c) {
      const cs = Math.cos(o.r), sn = Math.sin(o.r), tx = (a, b) => [o.x + a * cs - b * sn, o.z + a * sn + b * cs];
      const xs = [x - w / 2, x + w / 2], ys = [y, y + h], zs = [z - d / 2, z + d / 2];
      const F = [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, -1]],
        [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 0]],
        [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0], [0, 1, 0]]];   // (no bottom: never seen)
      for (const f of F) {
        const n = f[4], nx = n[0] * cs - n[2] * sn, nz = n[0] * sn + n[2] * cs, b = P.length / 3;
        for (let k = 0; k < 4; k++) { const v = f[k], [wx, wz] = tx(xs[v[0]], zs[v[2]]); P.push(wx, ys[v[1]], wz); N.push(nx, n[1], nz); K.push(c[0], c[1], c[2]); }
        I.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
    }
    // a prism of s sides (the tower): centre x, z, bottom y, radius, height
    function valj(o, x, y, z, r, h, c, s) {
      const cs = Math.cos(o.r), sn = Math.sin(o.r), cx = o.x + x * cs - z * sn, cz = o.z + x * sn + z * cs, n = s || 8, b = P.length / 3;
      for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); P.push(cx + ca * r, y, cz + sa * r, cx + ca * r, y + h, cz + sa * r); N.push(ca, 0, sa, ca, 0, sa); K.push(...c, ...c); }
      for (let k = 0; k < n; k++) { const a = b + k * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); }
      const t = P.length / 3; P.push(cx, y + h, cz); N.push(0, 1, 0); K.push(...c);
      for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; P.push(cx + Math.cos(a) * r, y + h, cz + Math.sin(a) * r); N.push(0, 1, 0); K.push(...c); }
      for (let k = 0; k < n; k++) I.push(t, t + k + 2, t + k + 1);
    }
    // a truck parked: cab and its trailer (or a rigid truck), along the local x
    function tovornjak(o, x, y, z, dolg, ci, pi, obr) {
      const s = obr ? -1 : 1, kab = C.kab[ci % C.kab.length];
      box(o, x + s * (dolg / 2 + .55), y + .25, z, 1.1, 1.05, 1.0, kab);
      box(o, x + s * (dolg / 2 + .55) + s * .5, y + .75, z, .1, .35, .82, C.okno);
      if (dolg > 0) box(o, x, y + .3, z, dolg, 1.3, 1.05, C.prik[pi % C.prik.length]);
      for (const k of [x + s * (dolg / 2 + .5), x - dolg / 2 + .6, x - dolg / 2 + 1.3]) for (const zz of [z - .5, z + .5]) box(o, k, y, zz, .5, .38, .12, C.kolo);
    }
    return { box, valj, tovornjak, P, N, K, I };
  }

  // the depot: about 34 × 20 units, the hall along x; o = { x, z, r }, y the ground
  function depo(Z, o, y) {
    Z.box(o, 0, y - 1.5, 2, 34, 1.58, 20, C.asfalt);                       // (the yard, its slab down into the slope)
    Z.box(o, 0, y + .06, 11.6, 34, .06, .5, C.rob);                        // (the kerb at the front)
    Z.box(o, -4, y, -3, 22, 5.2, 9, C.hala);                               // the hall
    Z.box(o, -4, y + 5.2, -3, 22.4, .35, 9.4, C.streha);                   // its flat roof
    Z.box(o, -4, y + 4.25, -3, 22.1, .45, 9.1, C.pas);                     // the orange band under the roof
    for (let k = 0; k < 5; k++) Z.box(o, -13 + k * 4.5, y, 1.53, 3.2, 3.4, .1, C.vrata);   // the five doors to the yard
    Z.box(o, 10.5, y, -4, 6, 3, 5, C.pisarna);                             // the office
    Z.box(o, 10.5, y + 3, -4, 6.2, .25, 5.2, C.streha);
    for (let k = 0; k < 3; k++) Z.box(o, 8.6 + k * 1.9, y + 1.5, -1.47, 1.3, .9, .08, C.okno);
    Z.box(o, 12, y, 9, 2.2, 2.2, 2.2, C.pisarna);                          // the gatehouse
    Z.box(o, 12, y + 2.2, 9, 2.6, .2, 2.6, C.streha);
    Z.box(o, 14.5, y + 1, 10, .15, .15, 3.6, C.pas);                       // the barrier
    const parki = [[-12, 4.5, 5, 0, 0], [-6.5, 4.5, 0, 1, 1], [-1, 4.5, 4.5, 2, 2], [4.5, 4.5, 0, 3, 0],
      [-11, 8.2, 6.5, 4, 1, 1], [-3, 8.2, 6.5, 0, 0, 1], [5, 8.2, 0, 2, 2, 1]];
    for (const [x, z, d, ci, pi, ob] of parki) Z.tovornjak(o, x, y, z, d, ci, pi, ob);
    for (let k = 0; k < 6; k++) Z.box(o, -14 + k * 4, y + .05, 6.4, .12, .03, 2.2, C.crta);   // (the bays' lines)
    for (let k = 0; k < 4; k++) Z.box(o, 8.2 + k * 1.4, y, 5 + (k % 2) * .4, 1, .9, .9, C.prik[k % 3]);   // (a few containers by the office)
  }

  // the airfield: the runway along the local x (~50 × 4.4), the hangar and the tower beside it; o = { x, z, r }
  function letalisce(Z, o, y) {
    const L = 50, W = 4.4;
    Z.box(o, 0, y - 1.2, 3, L + 8, 1.24, 18, C.trava);                     // (the strip of grass, down into the slope)
    Z.box(o, 0, y + .04, 0, L, .06, W, C.stp);                             // the runway
    for (let k = -L / 2 + 6; k <= L / 2 - 6; k += 3.4) Z.box(o, k, y + .1, 0, 1.8, .02, .22, C.crta);   // its centre line
    for (const s of [-1, 1]) {
      for (let k = 0; k < 6; k++) Z.box(o, s * (L / 2 - 1.4), y + .1, -1.6 + k * .64, 2, .02, .34, C.crta);   // the thresholds (piano keys)
      Z.box(o, s * (L / 2 - 4.2), y + .1, -1.2, 2.4, .02, .5, C.crta); Z.box(o, s * (L / 2 - 4.2), y + .1, 1.2, 2.4, .02, .5, C.crta);   // the aiming marks
    }
    Z.box(o, 0, y + .1, -W / 2 + .1, L - 1, .02, .1, C.crta); Z.box(o, 0, y + .1, W / 2 - .1, L - 1, .02, .1, C.crta);   // the side lines
    Z.box(o, -6, y + .04, 4.4, 2, .06, 4.4, C.stp);                        // the taxiway to the apron
    Z.box(o, -6, y + .04, 8.4, 16, .06, 4.2, C.stp);                       // the apron
    Z.box(o, -10, y, 12.6, 9, 3.6, 5.5, C.hangar);                         // the hangar
    Z.box(o, -10, y + 3.6, 12.6, 9.3, .6, 5.8, C.hstreha);
    Z.box(o, -10, y, 9.8, 6.4, 3, .1, C.vrata);
    Z.valj(o, 2, y, 11.4, .9, 5.2, C.stolp);                               // the tower
    Z.valj(o, 2, y + 5.2, 11.4, 1.5, 1.3, C.steklo);                       // its glass cab
    Z.valj(o, 2, y + 6.5, 11.4, 1.7, .25, C.hstreha);
    Z.box(o, 5.2, y, 11.6, 4, 1.8, 3, C.stolp);                            // the building at its foot
    // a small plane and a helicopter on the apron (white and blue, as on the cards)
    Z.box(o, -5, y + .4, 8.2, 3, .55, .6, C.crta); Z.box(o, -5.2, y + .75, 8.2, .7, .08, 4, C.crta); Z.box(o, -6.5, y + .8, 8.2, .2, .7, .2, C.kab[2]);
    Z.box(o, 0, y + .3, 8.6, 1.4, .8, .9, C.kab[2]); Z.box(o, -1.3, y + .55, 8.6, 1.4, .18, .18, C.kab[2]); Z.box(o, 0, y + 1.15, 8.6, 4, .05, .16, C.vrata);
  }

  // build both (either may be left out); hAt(x, z) the ground's height. Returns { mesh, verts }
  function svet(T3, opts, hAt) {
    const Z = zbiralnik(), h = typeof hAt === 'function' ? hAt : () => 0;
    const D = opts && opts.depo, A = opts && opts.letalisce;
    if (D) depo(Z, { x: D.x, z: D.z, r: D.rot || 0 }, h(D.x, D.z));
    if (A) letalisce(Z, { x: A.x, z: A.z, r: A.rot || 0 }, h(A.x, A.z));
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(Z.P, 3));
    g.setAttribute('normal', new T3.Float32BufferAttribute(Z.N, 3));
    g.setAttribute('color', new T3.Float32BufferAttribute(Z.K, 3));
    g.setIndex(Z.I);
    const mesh = new T3.Mesh(g, new T3.MeshLambertMaterial({ vertexColors: true }));
    return { mesh, verts: Z.P.length / 3 };
  }

  const KM = (typeof window !== 'undefined' && window.KarieraMesta) || {};
  KM.svet = svet; KM.SVET_BARVE = C;
  if (typeof window !== 'undefined') window.KarieraMesta = KM;
  if (typeof module !== 'undefined') module.exports = { svet, C };
})();
