/* Šola vožnje · vozila (the user's wish, 25. 12.): the vehicles of the school are the game's own race cars. Two things here:

   1. SolaVozila, the shared store (no part): what stands on the parking lot (svet-parkirisce), in the town (svet-mesto) and drives there (2.)
        MERE      { id: [length, width] } of every vehicle, known without three.js (the layouts and the solid bodies are made in node too);
                  the models of js/core.js (MODELS without the retired ones; tests/browser/sola-vozila.test.mjs compares the two), the two
                  tractors with their trailers, and two vehicles of the school itself: 'bus' and 'gasilsko' (a fire engine), no lettering
        PARK, MESTO, VELIKA   which of them fit a bay of the lot, the kerb of a town street, a freight bay
        vrsta(ids)            hands out the ids one by one, in a shuffled but fixed order, so that each is used before any comes again
        mreza(list, mat, far) one mesh of the vehicles list = [{ id, x, z, a, col, y }], placed and painted; far: on the coarse grid (CELL_FAR),
                  for the parked ones seen from BLIZU metres on (dvojna: both meshes of a list; pokazi: the right one of them for a distance)
      A model's cheap copy (geo) is made once: the car as the garage draws it (Render.garageCar), its opaque parts merged on a CELL grid as
      the far car of a race is (farBuild, js/render.js), but the sharp edges and the edges between paint, glass and trim are kept. It is
      built in pure green, so the share of the paint in a colour can be told from the rest and every copy gets its own colour.
   2. the part 'vozila': the town's traffic on the oncoming lane (kinematic; after js/sola/ulicna.js, which index.html does not load),
      among it a truck, a bus and a fire engine. It drives the path backwards, towards the player, slower in the corners, and stops for
      whatever is ahead of it. It leaves the town by the approach street and is gone once behind the player or far from them, then comes back
      at the far end while the last corner hides it. Solid (wall), and known to telesa's put-back (promet()).
      And a little of it on the parking lot (the user's wish, 31. 12.): three cars round the two aisles left of the path and one that parks
      on the aisle right of it, all slow and off the path; whoever stands in their way they wait for (parkirisce()). */
(function (g) {
  'use strict';
  const S = g.Sola; if (!S) return;
  const MERE = {
    kaze: [4.35, 1.78], rally: [3.95, 1.8], formula: [5.2, 1.96], lm: [4.95, 2], muscle: [4.72, 1.88], ev: [4.62, 2], truck: [5.2, 2.15], miska: [2.97, 1.32],
    kolibri: [3.39, 1.47], raketa: [3.8, 1.63], jezek: [3.95, 1.78], sokol: [4.29, 1.76], panter: [4.25, 1.77], jelen: [4.55, 1.94], lisica: [3.95, 1.68],
    perun: [4.14, 2], skorpijon: [4.7, 1.98], modras: [4.52, 1.93], jastreb: [4.45, 1.66], gad: [3.96, 1.73], blisk: [3.7, 1.35], lev: [4, 1.8], zmaj: [4.24, 1.8],
    pescenjak: [4.6, 2.3], medved: [4.8, 1.98], hrosc: [3.9, 1.8], gozdar: [4.9, 2.2], kozorog: [4.4, 1.95], tiger: [4.7, 2.05], tornado: [5.05, 2],
    strelica: [3.6, 1.5], mravlja: [1.85, 1.35], bizon: [4.2, 2.05], titan: [5.9, 2.5], kamen: [6.3, 2.5], superkombi: [4.7, 1.95], predsednik: [6.2, 1.95],
    goljat: [5, 3.2], levs: [3.86, 1.74], levk: [3.88, 1.74], osa: [4.13, 1.84], sakal: [4.5, 2], gams: [4.2, 1.88], orel: [4.62, 2.04], merjasec: [4.95, 2.04],
    kuna: [4.28, 1.86], ris: [4.45, 2], vidra: [4.86, 1.98], tur: [6, 2.2], vran: [4.8, 2.2], cisterna: [16.3, 2.5], zrcalni: [19, 2.5], kondor: [4.78, 1.98],
    zlatica: [3.9, 1.77], mrmot: [4.34, 1.77], skobec: [4.35, 1.77], mrozdirka: [5.9, 2.1], sovadirka: [3.96, 1.73], hudournik: [5.6, 2], srsen: [5.1, 1.9],
    los4x4: [5, 2.15], mamut: [5, 3.2], nosorogmt: [5, 3.2], slonmt: [5, 3.2], pmestni: [3.6, 1.66], pobli: [3.95, 1.74], pkompaktnix: [4.23, 1.82],
    pdruzinski: [4.65, 1.86], pkompaktni: [4.65, 1.8], pmalix: [4.05, 1.77], postri: [4.2, 1.82], pkupex: [4.3, 1.77], pterenec: [4.3, 1.82],
    pokrogli: [3.65, 1.7], pelektricni: [4.75, 1.92], plimuzina: [4.85, 1.84], avtovoz: [17.5, 2.5], vetrnica: [5.9, 2.5], hrast: [17.3, 2.5],
    lastovka: [12.3, 2.5], gasilec: [6.3, 2.5], bus: [10, 2.5], gasilsko: [7.4, 2.45]
  };
  const ids = Object.keys(MERE), VELIKA = ids.filter(id => MERE[id][0] > 5.25 || MERE[id][1] > 2.35);
  const PARK = ids.filter(id => !VELIKA.includes(id)), MESTO = PARK.filter(id => MERE[id][0] <= 5 && MERE[id][1] <= 2 && MERE[id][0] > 2);
  function vrsta(list) {
    const L = list.slice(); let s = 20261225, k = 0;
    for (let i = L.length - 1; i > 0; i--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const j = Math.floor(s / 4294967296 * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; }
    return { zdaj: () => L[k % L.length], naprej: () => { k++; } };   // (zdaj: the one to be placed; naprej: it is placed)
  }

  /* ---------------- a model's cheap copy ---------------- */
  const CELL = 0.14, CELL_FAR = 0.34, GREEN = 0x00ff00;
  const cache = new Map(), cacheFar = new Map();
  const rgb = (h) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  // the store of a copy: points with a normal, the colour without its paint (0..1) and the paint's share
  function done(p, n, c, w, idx) {
    let x0 = Infinity, x1 = -Infinity; for (let i = 0; i < p.length; i += 3) { if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i]; }
    const mid = (x0 + x1) / 2; for (let i = 0; i < p.length; i += 3) p[i] -= mid;
    return { n: w.length, p: new Float32Array(p), nr: new Float32Array(n), c: new Float32Array(c), w: new Float32Array(w), i: new Uint16Array(idx), len: x1 - x0 };
  }
  function copy(id, CELL) {
    const M = Core.MODELS.find(m => m.id === id), v = Render.garageCar(M, GREEN, 0, false);
    // (real: garageCar makes a body too long for the garage's stand a scale model)
    // (a road train with its first trailer alone: with both it is longer than any bay; the lorry of the long blade, 32 m, without its trailer)
    if (M.trailer && !M.trailer.tail && Render.garageTrailer) Render.garageTrailer(v, M.trailer.next ? Object.assign({}, M, { trailer: Object.assign({}, M.trailer, { next: null }) }) : M);
    v.grp.updateMatrixWorld(true);
    const real = 1 / (v.gk || 1), inv = new THREE.Matrix4().makeScale(real, real, real).multiply(new THREE.Matrix4().copy(v.grp.matrixWorld).invert()), m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), p = new THREE.Vector3(), q = new THREE.Vector3();
    const skip = new Set([v.hull, v.tag, v.blob].concat(v.shadowOnly || [])), cell = new Map(), pos = [], key = new Map(), acc = [], tri = [];
    v.grp.traverse(o => {
      if (!o.isMesh || skip.has(o)) return;
      const mt = Array.isArray(o.material) ? null : o.material, G = o.geometry, P = G && G.attributes.position, N = G && G.attributes.normal;
      if (!mt || !P || !N || mt.transparent || !(mt.isMeshPhongMaterial || mt.isMeshLambertMaterial || mt.isMeshStandardMaterial)) return;
      for (let a = o; a; a = a === v.grp ? null : a.parent) if (!a.visible) return;
      m4.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m4);
      const C = mt.vertexColors && G.attributes.color, K = mt.color, I = G.index, cnt = I ? I.count : P.count, at = new Int32Array(P.count).fill(-1);
      const r0 = Math.max(0, G.drawRange.start), r1 = Math.min(cnt, G.drawRange.start + G.drawRange.count);
      const point = (i) => {
        if (at[i] >= 0) return at[i];
        p.fromBufferAttribute(P, i).applyMatrix4(m4); q.fromBufferAttribute(N, i).applyMatrix3(n3).normalize();
        let k = Math.floor(p.x / CELL) * 1048576 + Math.floor(p.y / CELL + 64) * 1024 + Math.floor(p.z / CELL + 512), e = cell.get(k);
        if (e === undefined) { e = pos.length / 4; cell.set(k, e); pos.push(0, 0, 0, 0); }
        pos[e * 4] += p.x; pos[e * 4 + 1] += p.y; pos[e * 4 + 2] += p.z; pos[e * 4 + 3]++;
        const r = (C ? C.getX(i) : 1) * K.r, gr = (C ? C.getY(i) : 1) * K.g, b = (C ? C.getZ(i) : 1) * K.b, w = Math.max(0, gr - Math.max(r, b)), g0 = gr - w;
        const ax = Math.abs(q.x), ay = Math.abs(q.y), az = Math.abs(q.z), f = ay > ax && ay > az ? (q.y > 0 ? 0 : 1) : ax > az ? (q.x > 0 ? 2 : 3) : (q.z > 0 ? 4 : 5);
        const l = Math.max(r, g0, b), t = w > 0.35 ? 0 : l < 0.3 ? 1 : l < 0.62 ? 2 : 3, kk = e * 32 + f * 4 + t;   // (t: paint, glass and tyres, trim, light)
        let a = key.get(kk); if (a === undefined) { a = acc.length / 9; key.set(kk, a); acc.push(e, 0, 0, 0, 0, 0, 0, 0, 0); }
        const j = a * 9; acc[j + 1] += q.x; acc[j + 2] += q.y; acc[j + 3] += q.z; acc[j + 4] += r; acc[j + 5] += g0; acc[j + 6] += b; acc[j + 7] += w; acc[j + 8]++;
        return (at[i] = a);
      };
      for (let t = r0; t + 2 < r1; t += 3) tri.push(point(I ? I.getX(t) : t), point(I ? I.getX(t + 1) : t + 1), point(I ? I.getX(t + 2) : t + 2));
    });
    Render.garageFree(v);
    const used = new Map(), seen = new Set(), idx = [], P = [], N = [], C = [], W = [];
    const out = (a) => { let u = used.get(a); if (u !== undefined) return u; u = W.length; used.set(a, u); const j = a * 9, e = acc[j] * 4, m = pos[e + 3], h = acc[j + 8], l = Math.hypot(acc[j + 1], acc[j + 2], acc[j + 3]) || 1;
      P.push(pos[e] / m, pos[e + 1] / m, pos[e + 2] / m); N.push(acc[j + 1] / l, acc[j + 2] / l, acc[j + 3] / l); C.push(acc[j + 4] / h, acc[j + 5] / h, acc[j + 6] / h); W.push(acc[j + 7] / h); return u; };
    for (let t = 0; t < tri.length; t += 3) {
      const a = tri[t], b = tri[t + 1], c = tri[t + 2], x = acc[a * 9], y = acc[b * 9], z = acc[c * 9]; if (x === y || y === z || x === z) continue;
      const k = x < y ? (y < z ? x + ',' + y + ',' + z : x < z ? x + ',' + z + ',' + y : z + ',' + x + ',' + y) : (x < z ? y + ',' + x + ',' + z : y < z ? y + ',' + z + ',' + x : z + ',' + y + ',' + x);
      if (seen.has(k)) continue; seen.add(k); idx.push(out(a), out(b), out(c));
    }
    return done(P, N, C, W, idx);
  }
  /* ---------------- the school's own two: a town bus and a fire engine (no lettering) ---------------- */
  // boxes and round wheels with flat normals; pt: the share of the copy's paint (1: painted, the colour is left out)
  function svoje(id) {
    const P = [], N = [], C = [], W = [], I = [], GL = 0x4d6070, WH = 0xf3f1ea, GR = 0x9aa1a8, TY = 0x3a3d42, [len, wid] = MERE[id], hl = len / 2, hw = wid / 2;
    const face = (pts, n, col, pt) => { const o = W.length, c = rgb(col); for (const q of pts) { P.push(...q); N.push(...n); C.push(...(pt ? [0, 0, 0] : c)); W.push(pt ? 1 : 0); } for (let k = 1; k + 1 < pts.length; k++) I.push(o, o + k, o + k + 1); };
    const box = (x0, x1, y0, y1, z0, z1, col, pt) => {
      face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], col, pt); face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], col, pt);
      face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], col, pt); face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], col, pt);
      face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], col, pt); };
    const side = (x0, x1, y0, y1, col, pt, t) => { for (const k of [-1, 1]) box(x0, x1, y0, y1, k > 0 ? hw : -hw - (t || 0.012), k > 0 ? hw + (t || 0.012) : -hw, col, pt); };
    const wheel = (x, r) => { for (const k of [-1, 1]) { const n = 14, z1 = k * (hw + 0.02), z0 = k * (hw - 0.3), ring = (rr) => Array.from({ length: n }, (_, i) => { const a = -k * i / n * 2 * Math.PI; return [x + Math.cos(a) * rr, r + Math.sin(a) * rr, z1]; }).reverse();
      const T0 = ring(r), H = ring(r * 0.56); face(T0, [0, 0, k], TY); face(H.map(q => [q[0], q[1], z1 + k * 0.012]), [0, 0, k], 0xc3c8ce);
      for (let i = 0; i < n; i++) { const a = T0[i], b = T0[(i + 1) % n], m = Math.hypot(a[0] + b[0] - 2 * x, a[1] + b[1] - 2 * r) || 1; face([a, [a[0], a[1], z0], [b[0], b[1], z0], b], [(a[0] + b[0] - 2 * x) / m, (a[1] + b[1] - 2 * r) / m, 0], TY); } } };
    const ends = (y, h) => { for (const k of [-1, 1]) { box(hl, hl + 0.02, y, y + h, k * (hw - 0.3) - 0.2, k * (hw - 0.3) + 0.2, 0xfff6d8); box(-hl - 0.02, -hl, y, y + h, k * (hw - 0.22) - 0.12, k * (hw - 0.22) + 0.12, 0xd23a2a); } };
    if (id === 'bus') {
      box(-hl, hl, 0.32, 2.95, -hw, hw, 0, 1); box(-hl + 0.25, hl - 0.25, 2.95, 3.08, -hw + 0.18, hw - 0.18, WH); box(-2.6, 0.4, 3.08, 3.26, -0.75, 0.75, GR);
      side(-hl + 0.02, hl - 0.02, 0.32, 0.5, GR); side(-hl + 0.02, hl - 0.02, 1.0, 1.1, WH);
      for (let x = -hl + 0.3; x < hl - 1.9; x += 1.42) side(x, x + 1.3, 1.28, 2.6, GL);
      box(hl - 1.42, hl - 0.35, 0.5, 2.6, hw, hw + 0.02, GL); box(-0.3, 1.1, 0.5, 2.6, hw + 0.012, hw + 0.03, GL); box(hl - 1.4, hl - 0.3, 1.28, 2.6, -hw - 0.012, -hw, GL);   // (the doors on the right)
      for (const x of [hl - 0.9, 0.38]) box(x, x + 0.05, 0.5, 2.6, hw + 0.03, hw + 0.045, WH);
      box(hl, hl + 0.015, 1.15, 2.55, -hw + 0.12, hw - 0.12, GL); box(hl, hl + 0.015, 2.62, 2.88, -hw + 0.35, hw - 0.35, 0xf0b52e); box(-hl - 0.015, -hl, 1.6, 2.5, -hw + 0.25, hw - 0.25, GL);
      box(hl, hl + 0.05, 0.32, 0.56, -hw, hw, GR); box(-hl - 0.05, -hl, 0.32, 0.56, -hw, hw, GR); ends(0.72, 0.18);
      for (const k of [-1, 1]) box(hl - 0.1, hl + 0.16, 2.0, 2.4, k * (hw + 0.14) - 0.07, k * (hw + 0.14) + 0.07, GR);
      wheel(hl - 2.5, 0.48); wheel(-hl + 2.6, 0.48);
    } else {
      const cb = hl - 2.35;   // the crew cab ahead of cb, the body with its shutters behind it
      box(-hl, hl, 0.5, 0.85, -hw, hw, GR); box(cb + 0.06, hl, 0.6, 2.62, -hw, hw, 0, 1); box(cb + 0.3, hl - 0.25, 2.62, 2.72, -hw + 0.15, hw - 0.15, WH);
      box(-hl, cb, 0.7, 2.75, -hw, hw, 0, 1); box(-hl, cb, 2.75, 2.85, -hw, hw, WH);
      side(-hl + 0.02, hl - 0.02, 1.0, 1.16, WH, 0, 0.02); side(-hl + 0.02, hl - 0.02, 0.88, 0.97, 0xf2e23a, 0, 0.02);
      for (const [a, b] of [[-hl + 0.15, -hl + 1.5], [-hl + 1.65, -hl + 3.1], [-hl + 3.25, cb - 0.12]]) { side(a, b, 1.25, 2.6, 0xc9ced3, 0, 0.025); for (let y = 1.4; y < 2.55; y += 0.19) side(a, b, y, y + 0.025, GR, 0, 0.035); }
      side(cb + 0.2, cb + 1.12, 1.55, 2.4, GL); side(cb + 1.28, hl - 0.2, 1.5, 2.4, GL);
      box(hl, hl + 0.015, 1.45, 2.42, -hw + 0.12, hw - 0.12, GL); box(hl, hl + 0.1, 0.5, 0.92, -hw, hw, WH); box(hl, hl + 0.02, 1.02, 1.3, -0.7, 0.7, GR); ends(1.02, 0.2);
      box(hl - 0.95, hl - 0.6, 2.72, 2.9, -0.95, 0.95, 0x2f8bf2); box(-hl + 0.1, -hl + 0.35, 2.85, 3.0, -0.9, -0.5, 0x2f8bf2);
      for (const z of [0.15, 0.62]) box(-hl + 0.1, hl - 1.3, 3.0, 3.09, z - 0.035, z + 0.035, 0xc9ced3);
      for (let x = -hl + 0.3; x < hl - 1.4; x += 0.42) box(x, x + 0.05, 3.02, 3.07, 0.15, 0.62, 0xc9ced3);
      for (const x of [-hl + 0.5, cb - 0.4]) box(x, x + 0.1, 2.85, 3.0, 0.1, 0.67, GR);
      box(-hl - 0.015, -hl, 1.2, 2.6, -0.8, 0.8, 0xc9ced3);
      wheel(hl - 1.35, 0.5); wheel(-hl + 1.75, 0.5);
    }
    return done(P, N, C, W, I);
  }
  const geo = (id, far) => { const K = far ? cacheFar : cache; let G = K.get(id); if (!G) { G = id === 'bus' || id === 'gasilsko' ? (far ? geo(id) : svoje(id)) : copy(id, far ? CELL_FAR : CELL); K.set(id, G); } return G; };

  const mat = () => new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 40, specular: 0x333333 });
  // one mesh of the vehicles of the list, each turned to its heading and in its colour (20 bytes a point: the normals and colours in bytes)
  function mreza(list, material, far) {
    const Gs = list.map(q => geo(q.id, far)); let nv = 0, ni = 0; for (const G of Gs) { nv += G.n; ni += G.i.length; }
    const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let v = 0, k = 0;
    list.forEach((q, j) => {
      const G = Gs[j], c = Math.cos(q.a), s = Math.sin(q.a), y = q.y || 0, col = rgb(q.col), p = G.p, n = G.nr;
      for (let i = 0; i < G.i.length; i++) I[k++] = G.i[i] + v;
      for (let i = 0; i < G.n; i++, v++) {
        const t = i * 3, a = v * 3, b = v * 4;
        P[a] = q.x + c * p[t] - s * p[t + 2]; P[a + 1] = y + p[t + 1]; P[a + 2] = q.z + s * p[t] + c * p[t + 2];
        N[b] = Math.round((c * n[t] - s * n[t + 2]) * 127); N[b + 1] = Math.round(n[t + 1] * 127); N[b + 2] = Math.round((s * n[t] + c * n[t + 2]) * 127);
        for (let e = 0; e < 3; e++) C[b + e] = Math.min(255, Math.round((G.c[t + e] + G.w[i] * col[e]) * 255));
      }
    });
    const B = new THREE.BufferGeometry(), four = (arr) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(arr, 4), 3, 0, true);
    B.setAttribute('position', new THREE.BufferAttribute(P, 3)); B.setAttribute('normal', four(N)); B.setAttribute('color', four(C)); B.setIndex(new THREE.BufferAttribute(I, 1));
    B.computeBoundingSphere();
    return new THREE.Mesh(B, material);
  }

  // the parked ones of one cell: the fine mesh up to BLIZU metres, the coarse one from there to far, then none
  const BLIZU = 45;
  function dvojna(list, material, name, root) {
    const n = mreza(list, material), f = mreza(list, material, true); n.name = name; f.name = name + '-dalec';
    n.castShadow = true; for (const m of [n, f]) { m.receiveShadow = true; m.matrixAutoUpdate = false; m.visible = false; root.add(m); }
    return { n, f, s: n.geometry.boundingSphere };
  }
  function pokazi(d2, d, far) { d2.n.visible = d < BLIZU; d2.f.visible = d >= BLIZU && d < far; }

  /* ---------------- the town's traffic ---------------- */
  // TL: the oncoming lane, off the middle by as much as leaves the parked cars a metre and more even beside the bus (the rings stand on the middle)
  const TL = -3.2, TV = 8.5, SPAWN = 983, IZHOD = 638, KONEC = 560, ZACNI = 520, NAJ = 5;   // NAJ: at most so many on the street at once (it is 360 m long)
  const VOZNI = [['plimuzina', 0x2f8bf2], ['bus', 0x3cc45a], ['kamen', 0xff7a1a], ['gasilsko', 0xe53a2f], ['pterenec', 0x1fc7a8], ['hrosc', 0xffc61a], ['pmestni', 0xf05ab4], ['predsednik', 0xf5f5f0]];
  let T = null, race = null, vozi = false, wait = 0, promet = true;
  const TR = VOZNI.map(([id, col]) => ({ id, col, len: MERE[id][0], wid: MERE[id][1], on: false, back: false, wait: 0, s: 0, v: 0, x: 0, z: 0, h: 0, y: 0, mesh: null })), a_ = {}, b_ = {};
  function at(s, o) {
    const f = Math.max(0, Math.min(T.N - 1.001, s / T.ds)), i = Math.floor(f), u = f - i, j = i + 1;
    o.x = T.px[i] + (T.px[j] - T.px[i]) * u + (T.nx[i] + (T.nx[j] - T.nx[i]) * u) * TL; o.z = T.pz[i] + (T.pz[j] - T.pz[i]) * u + (T.nz[i] + (T.nz[j] - T.nz[i]) * u) * TL;
    o.y = T.hasElev && T.hy ? T.hy[i] + (T.hy[j] - T.hy[i]) * u : 0; return o;
  }
  // both axles on the lane: a long one turns into a corner as it would
  function pose(t) {
    const w = t.len * 0.3; at(t.s - w, a_); at(t.s + w, b_);
    t.x = (a_.x + b_.x) / 2; t.z = (a_.z + b_.z) / 2; t.y = (a_.y + b_.y) / 2; t.h = Math.atan2(a_.z - b_.z, a_.x - b_.x);
  }
  // the corners of the town [from, to]: whoever is not in one yet lets the player through first (the rings stand in the middle of them)
  let OV = [];
  function corners() {
    OV = []; let c = null;
    for (let s = IZHOD - 30; s < SPAWN - 20; s++) if (Math.abs(T.k[T.idx(s)]) > 0.03) { if (c && s - c[1] < 12) c[1] = s; else OV.push(c = [s, s]); }
  }
  const inLane = (t, q) => Math.abs(q.d - TL) < t.wid / 2 + 1.35;
  // nose to nose with a player who does not move: it backs off and waits there until the lane is free (nobody is ever stuck behind it)
  function backs(t, dt) {
    const P = race.player, gap = t.s - t.len / 2 - P.q.s - 2.3, ahead = gap > -t.len && gap < 25 && inLane(t, P.q);
    t.wait = ahead && gap < 4 && Math.abs(t.v) < 0.3 && Math.abs(P.speed || 0) < 1 ? t.wait + dt : 0;
    if (t.wait > 0.8) t.back = true; if (!ahead) t.back = false;
    let push = t.back && gap < 9;
    for (const u of TR) if (u !== t && u.on && u.v < -0.1 && t.s > u.s && t.s - u.s - (t.len + u.len) / 2 < 5) push = true;   // (the one behind it makes room)
    return push && t.s < SPAWN ? -2.5 : t.back ? 0 : null;
  }
  function speed(t) {
    let v = TV; const nose = t.s - t.len / 2, ps = race.player.q.s;
    for (const c of OV) if (nose > c[1] + 3 && ps > c[0] - 60 && ps < c[1] + 4) v = Math.min(v, Math.max(0, nose - c[1] - 8) * 0.6);
    for (let ds = 0; ds <= 24; ds += 2) {
      const k = T.k[T.idx(Math.max(0, t.s - ds))], ke = Math.abs(k / (1 - k * TL)); if (ke > 1e-4) { const c = Math.max(3.5, Math.sqrt(2.2 / ke)); v = Math.min(v, Math.sqrt(c * c + 4 * ds)); }
    }
    for (const o of race.cars) {   // whoever is ahead on this lane, or cuts across it (a wide look in the corners)
      if (!o.q) continue; const gap = nose - o.q.s - 2.3; if (gap < -t.len || gap > 25) continue;
      if (inLane(t, o.q)) v = Math.min(v, Math.max(0, gap - 2) * 0.6);
    }
    for (const u of TR) { if (u === t || !u.on) continue; const gap = nose - u.s - u.len / 2; if (t.s > u.s && gap < 25) v = Math.min(v, Math.max(0, gap - 4) * 0.6); }
    return v;
  }
  function step(dt) {
    const P = race && race.player; if (!T || !promet || !P || !P.q) return;
    if (!vozi) { if (P.q.s < ZACNI) return; vozi = true; }   // (nobody near: they stand still, out of sight)
    let free = null, last = -1;
    for (const t of TR) {
      if (!t.on) { free = free || t; continue; }
      const b = backs(t, dt), v = b === null ? speed(t) : b; t.v = t.v < v ? Math.min(v, t.v + 1.5 * dt) : Math.max(v, t.v - 5 * dt); t.s -= t.v * dt;
      if (t.s < IZHOD && (t.s < KONEC || P.q.s > t.s + 25 || Math.hypot(P.x - t.x, P.z - t.z) > 110)) { t.on = false; t.off = ++wait; continue; }
      pose(t); last = Math.max(last, t.s + t.len / 2);
    }
    // the one that has been gone the longest comes back at the far end, while the player is before the last corner
    for (const t of TR) if (!t.on && free && t.off < free.off) free = t;
    if (free && TR.filter((t) => t.on).length < NAJ && P.q.s < 880 && last < SPAWN - 55) { free.on = true; free.back = false; free.wait = 0; free.s = SPAWN; free.v = TV; pose(free); }
  }
  /* ---------------- the parking lot's traffic ---------------- */
  // Lines of points every half metre, off the path (tests/sola-vozila.test.js: at least 6 m from its middle, clear of the parked cars):
  // KROZNA, the loop east along the aisle z = 0 and back west along z = -16.5; PARKIRA, the four legs of a car between two free bays by the
  // aisle z = 33: backs out facing east, along the aisle and into the other bay, backs out facing west, and back into the first one.
  const PV = 3.6, PVZ = 1.3, STOJI = 5, DO = 300, KORAK = 0.5;   // on the aisle, backwards (m/s), in the bay (s), up to the player's s on the path
  function crta(pts, r, zaprta) {   // straight lines through pts with the corners rounded to r
    const n = pts.length, raw = [], out = [];
    for (let i = 0; i < n; i++) {
      const q = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      if (!zaprta && (i === 0 || i === n - 1)) { raw.push(q); continue; }
      const la = Math.hypot(a[0] - q[0], a[1] - q[1]), lb = Math.hypot(b[0] - q[0], b[1] - q[1]), u = [(a[0] - q[0]) / la, (a[1] - q[1]) / la], w = [(b[0] - q[0]) / lb, (b[1] - q[1]) / lb];
      for (let k = 0; k <= 10; k++) { const f = k / 10 * Math.PI / 2, m = r * (1 - Math.sin(f)), l = r * (1 - Math.cos(f)); raw.push([q[0] + u[0] * m + w[0] * l, q[1] + u[1] * m + w[1] * l]); }   // (right angles)
    }
    if (zaprta) raw.push(raw[0]);
    let len = 0, left = 0; for (let i = 0; i + 1 < raw.length; i++) len += Math.hypot(raw[i + 1][0] - raw[i][0], raw[i + 1][1] - raw[i][1]);
    const m = Math.round(len / KORAK), st = len / m;   // (whole steps, so the line ends where it should)
    for (let i = 0; i + 1 < raw.length; i++) {
      const [x, z] = raw[i], dx = raw[i + 1][0] - x, dz = raw[i + 1][1] - z, l = Math.hypot(dx, dz); let d = left;
      for (; d < l && out.length < m; d += st) out.push([x + dx * d / l, z + dz * d / l]);
      left = d - l;
    }
    if (!zaprta) out.push(raw[raw.length - 1]);
    return { p: out, len, st, zaprta };
  }
  const KROZNA = crta([[-62, 1.4], [53.7, 1.4], [53.7, -17.5], [-62, -17.5]], 4.5, true);
  const ZA = 32.4, ZB = 27.3, XA = 12.5, XB = 22.9;   // the aisle's line, the bays' middle, the two bays
  const PARKIRA = [[[XA, ZB], [XA, ZA], [XA - 6, ZA]], [[XA - 6, ZA], [XB, ZA], [XB, ZB]], [[XB, ZB], [XB, ZA], [XB + 6, ZA]], [[XB + 6, ZA], [XA, ZA], [XA, ZB]]].map((q) => crta(q, 4.6, false));
  const PK = [['ris', 0xf5f5f0, 62], ['zlatica', 0xffc61a, 150], ['pkompaktnix', 0xf05ab4, 235], ['pmalix', 0x3cc45a, -1]].map(([id, col, s0]) =>
    ({ id, col, s0, len: MERE[id][0], wid: MERE[id][1], on: false, leg: 0, wait: 0, s: 0, v: 0, x: 0, z: 0, h: 0, y: 0, mesh: null })), VSI = TR.concat(PK);
  function tocka(L, s, o) {   // (past an open line's ends: straight on)
    const n = L.p.length; let f = s / L.st, i, j;
    if (L.zaprta) { f = ((f % n) + n) % n; i = Math.floor(f); j = (i + 1) % n; } else { i = Math.max(0, Math.min(n - 2, Math.floor(f))); j = i + 1; }
    const u = f - i, a = L.p[i], b = L.p[j]; o.x = a[0] + (b[0] - a[0]) * u; o.z = a[1] + (b[1] - a[1]) * u; return o;
  }
  const crtaOd = (t) => (t.s0 < 0 ? PARKIRA[t.leg] : KROZNA), nazaj = (t) => t.s0 < 0 && t.leg % 2 === 0;
  function pozaP(t) {   // both axles on the line; backwards the nose points the other way
    const L = crtaOd(t), w = t.len * 0.3; tocka(L, t.s - w, a_); tocka(L, t.s + w, b_); const k = nazaj(t) ? -1 : 1;
    t.x = (a_.x + b_.x) / 2; t.z = (a_.z + b_.z) / 2; t.h = Math.atan2((b_.z - a_.z) * k, (b_.x - a_.x) * k); t.y = S.ground ? S.ground(t.x, t.z) || 0 : 0;
  }
  // how far along its line it can go: to a car of the race within its width (and a bit), to a parked one knocked into its way
  // (js/sola/parkirani.js), or to the one ahead on the loop
  let zadeti = [];
  function prosto(t) {
    const L = crtaOd(t); let free = 99;
    for (const o of race.cars) {
      if (Math.hypot(o.x - t.x, o.z - t.z) > 16) continue;
      for (let d = t.len / 2; d < 10; d += 1) { tocka(L, t.s + d, a_); if (Math.hypot(o.x - a_.x, o.z - a_.z) < 3.4) { free = Math.min(free, d - t.len / 2); break; } }
    }
    for (const { car: o } of zadeti) {
      if (Math.hypot(o.x - t.x, o.z - t.z) > 16) continue; const c = Math.cos(o.h), n = Math.sin(o.h);
      for (let d = t.len / 2; d < 10; d += 0.5) { tocka(L, t.s + d, a_); const x = a_.x - o.x, z = a_.z - o.z; if (Math.hypot(Math.max(0, Math.abs(x * c + z * n) - o.m.len / 2), Math.max(0, Math.abs(z * c - x * n) - o.m.wid / 2)) < t.wid / 2 + 0.35) { free = Math.min(free, d - t.len / 2); break; } }
    }
    if (L.zaprta) for (const u of PK) if (u !== t && u.on && u.s0 >= 0) free = Math.min(free, (((u.s - t.s) % L.len) + L.len) % L.len - (t.len + u.len) / 2 - 2);
    return free;
  }
  function stepP(dt) {
    const s = race.player.q.s, on = promet && (s < DO || s > T.len - 60);
    zadeti = on && g.SolaParkirani ? g.SolaParkirani.knocked() : [];
    for (const t of PK) {
      t.on = on; if (!on) continue;
      const L = crtaOd(t); let v = nazaj(t) ? PVZ : PV;
      if (t.wait > 0) { t.wait -= dt; continue; }
      if (!L.zaprta && !nazaj(t)) v = Math.min(v, 0.5 + (L.len - t.s) * 0.45);   // (slowly into the bay)
      const k = tocka(L, t.s + 4, b_), c = Math.abs(Math.sin(Math.atan2(k.z - t.z, k.x - t.x) - t.h)); if (!nazaj(t) && c > 0.15) v = Math.min(v, 2.4);
      v = Math.min(v, Math.max(0, prosto(t) - 1) * 0.6);
      t.v = t.v < v ? Math.min(v, t.v + 1.2 * dt) : Math.max(v, t.v - 5 * dt); t.s += t.v * dt;
      if (!L.zaprta && t.s >= L.len) { t.wait = nazaj(t) ? 0.7 : STOJI; t.leg = (t.leg + 1) % 4; t.s = 0; t.v = 0; }
      else if (L.zaprta && t.s >= L.len) t.s -= L.len;
      pozaP(t);
    }
  }

  const del = {
    id: 'vozila',
    made(rc) {
      race = rc; T = rc && rc.track && rc.track.px ? rc.track : null; vozi = false; wait = 0; if (!T) return; corners();
      for (const t of PK) { t.on = promet; t.leg = 0; t.wait = t.s0 < 0 ? 2.5 : 0; t.s = Math.max(0, t.s0); t.v = t.s0 < 0 ? 0 : PV; pozaP(t); }
      TR.forEach((t, k) => { t.on = promet && k < NAJ; t.back = false; t.wait = 0; t.off = k < NAJ ? 0 : -1; t.v = TV; t.s = 712 + Math.min(k, NAJ - 1) * 60; pose(t); });
    },
    step(dt) { if (T && race && race.player && race.player.q) stepP(dt); step(dt); },
    stop() { race = null; T = null; vozi = false; for (const t of VSI) { t.on = false; if (t.mesh) t.mesh.visible = false; } },
    wall(x, z, y, out) {
      for (const t of VSI) {
        if (!t.on) continue; const dx = x - t.x, dz = z - t.z; if (dx * dx + dz * dz > 40) continue;
        const c = Math.cos(t.h), s = Math.sin(t.h), u = dx * c + dz * s, w = -dx * s + dz * c, pu = t.len / 2 - Math.abs(u), pw = t.wid / 2 - Math.abs(w);
        if (pu <= 0 || pw <= 0) continue;
        if (pu < pw) { const k = u < 0 ? -1 : 1; out[0] = c * k; out[1] = s * k; out[2] = pu; } else { const k = w < 0 ? -1 : 1; out[0] = -s * k; out[1] = c * k; out[2] = pw; }
        return true;
      }
      return false;
    },
    world(root) {
      if (typeof THREE === 'undefined' || typeof Render === 'undefined' || !Render.garageCar) return null;
      const m = mat();
      for (const t of TR) { t.mesh = mreza([{ id: t.id, x: 0, z: 0, a: 0, col: t.col }], m); t.mesh.name = 'sola-promet-' + t.id; t.mesh.castShadow = true; t.mesh.visible = false; root.add(t.mesh); }
      for (const t of PK) { t.mesh = mreza([{ id: t.id, x: 0, z: 0, a: 0, col: t.col }], m); t.mesh.name = 'sola-parkpromet-' + t.id; t.mesh.castShadow = true; t.mesh.visible = false; root.add(t.mesh); }
      return { props: 0, frame(cam) {
        const p = cam && cam.position;
        for (const t of VSI) { const M = t.mesh; if (!M) continue; M.visible = t.on && !!T && (!p || Math.hypot(t.x - p.x, t.z - p.z) < (t.s0 === undefined ? 190 : 130)); if (M.visible) { M.position.set(t.x, t.y, t.z); M.rotation.y = -t.h; } }
      } };
    },
    nastavi(o) { if (o && 'promet' in o) promet = !!o.promet; },   // (the tests of the standing bodies: no traffic)
    promet: () => TR.filter(t => t.on).map(t => ({ id: t.id, s: t.s, v: t.v, x: t.x, z: t.z, h: t.h, len: t.len, wid: t.wid })),
    parkirisce: () => PK.filter(t => t.on).map(t => ({ id: t.id, s: t.s, v: t.v, x: t.x, z: t.z, h: t.h, len: t.len, wid: t.wid, leg: t.leg, vozi: t.s0 >= 0 ? 'krog' : 'parkira' })),
  };
  g.SolaVozila = { MERE, PARK, MESTO, VELIKA, vrsta, geo, mat, mreza, dvojna, pokazi, promet: del.promet };
  S.add(del);
  if (typeof module !== 'undefined' && module.exports) module.exports = del;
})(typeof window !== 'undefined' ? window : globalThis);
