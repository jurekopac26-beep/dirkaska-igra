// Kariera Atlas: the TRUCK DEPOT in the valley's 3D world, as in the plan's picture (docs/kariera-atlas/truck-depot.webp; #1554). One mesh
// (one draw call, vertex colours): KarieraMesta.svet(T3, { depo: {x, z, rot} }, hAt). Not loaded by index.html (the map draws the place).
// Depot: a large light grey hall with a flat roof, an orange band, the dark doors, an office, an asphalt yard with parked trucks and trailers.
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

  // the depot as on the map (zemljevid.webp, truck-depot.webp): a long light grey hall with a low rounded roof and its doors to the yard, the
  // office of two floors at its side, the yard of asphalt with the trucks in two rows (tankers, trailers, a flatbed, a bus), the gate's canopy
  function depo(Z, o, y) {
    Z.box(o, 0, y - 1.5, 2, 34, 1.58, 20, C.asfalt);                       // (the yard, its slab down into the slope)
    Z.box(o, 0, y + .06, 11.6, 34, .06, .5, C.rob);                        // (the kerb at the front)
    Z.box(o, -4, y, -3, 22, 4.4, 9, C.hala);                               // the hall
    Z.box(o, -4, y + 4.0, -3, 22.1, .3, 9.1, C.pas);                       // the orange band under the roof
    const lok = [[9.6, 0], [8.2, .45], [6.4, .8], [4.2, 1.05], [1.8, 1.18]];   // the low rounded roof: slabs, each narrower and higher
    for (const [d, h] of lok) Z.box(o, -4, y + 4.3, -3, 22.6, h + .25, d, C.streha);
    for (let k = 0; k < 5; k++) Z.box(o, -13 + k * 4.5, y, 1.53, 3.2, 3.2, .1, C.vrata);   // the five doors to the yard
    Z.box(o, 10.6, y, -3.2, 6.6, 5.4, 6, C.pisarna);                       // the office, two floors, at the hall's side
    Z.box(o, 10.6, y + 5.4, -3.2, 6.8, .25, 6.2, C.streha);
    for (let f = 0; f < 2; f++) for (let k = 0; k < 3; k++) Z.box(o, 8.6 + k * 2, y + 1.1 + f * 2.5, -.15, 1.4, 1.1, .08, C.okno);
    Z.box(o, 12, y, 9.4, 3.6, 2.4, 2.4, C.pisarna);                        // the gate's canopy and its booth
    Z.box(o, 12, y + 2.4, 9.4, 4.4, .2, 3.4, C.streha);
    Z.box(o, 15, y + 1, 10, .15, .15, 3.6, C.pas);                         // the barrier
    const parki = [[-12, 4.5, 5, 0, 0], [-6.5, 4.5, 0, 1, 1], [-1.5, 4.5, 4.5, 2, 2], [4, 4.5, 0, 3, 0],
      [-12, 8.2, 6.5, 0, 1, 1], [-4, 8.2, 6.5, 3, 0, 1], [4.5, 8.2, 0, 2, 2, 1]];
    for (const [x, z, d, ci, pi, ob] of parki) Z.tovornjak(o, x, y, z, d, ci, pi, ob);
    for (const x of [-12, -4]) Z.valj(o, x, y + .9, 8.2, .55, .01, C.prik[1], 6);   // (the tankers' ends: round)
    for (let k = 0; k < 6; k++) Z.box(o, -14 + k * 4, y + .05, 6.4, .12, .03, 2.2, C.crta);   // (the bays' lines)
    for (let k = 0; k < 3; k++) Z.box(o, 8.4 + k * 1.6, y, 3, 1.2, .7, 2, C.kab[(k + 2) % 5]);   // (cars by the office)
  }

  // build it; hAt(x, z) the ground's height. Returns { mesh, verts }
  function svet(T3, opts, hAt) {
    const Z = zbiralnik(), h = typeof hAt === 'function' ? hAt : () => 0;
    const D = opts && opts.depo;
    if (D) depo(Z, { x: D.x, z: D.z, r: D.rot || 0 }, h(D.x, D.z));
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
