(a) => {
  // Kavelj »post« za rend33.mjs (samo maketa): a = { wall: {...} | null, bg: 'k' | 'w' | null, click: {...} | null }
  //   wall: niša v zadnji steni za ravno vrsto regalov (?ra=0): del stene, ki bi sekal skrajno desni regal, se ne izriše
  a = a || {};
  const T = window.THREE, sc = Garage3D.scene, rn = Garage3D.renderer, out = {};
  sc.updateMatrixWorld(true);
  const r3 = (v) => +(+v).toFixed(4);
  const mats = (o) => (Array.isArray(o.material) ? o.material : [o.material]);
  const cloneMat = (m) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };
  const reMat = (o, f) => { if (!o.material) return; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); };

  if (a.wall) {
    const w = a.wall, yaw = w.yaw == null ? 0.3 : w.yaw;
    const n = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), u = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const g = sc.children[w.shelf == null ? 53 : w.shelf];
    // ravnine regala iz njegove geometrije: ploskve, obrnjene proti kameri (po n·p) in navzgor (po y)
    const hN = new Map(), hY = new Map(); let uMax = -1e9, uMin = 1e9, yMax = -1e9, nMin = 1e9, nMax = -1e9;
    const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), N = new T.Vector3(), E = new T.Vector3();
    g.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.position) return; const P = o.geometry.attributes.position, I = o.geometry.index, M = o.matrixWorld, cnt = I ? I.count : P.count;
      for (let i = 0; i + 2 < cnt; i += 3) {
        A.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(M); B.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(M); C.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(M);
        for (const p of [A, B, C]) { const uu = u.dot(p), nn = n.dot(p); if (uu > uMax) uMax = uu; if (uu < uMin) uMin = uu; if (p.y > yMax) yMax = p.y; if (nn < nMin) nMin = nn; if (nn > nMax) nMax = nn; }
        N.subVectors(B, A).cross(E.subVectors(C, A)); const ar = N.length() / 2; if (ar < 1e-7) continue; N.normalize();
        if (N.dot(n) > 0.9995) { const k = Math.round(n.dot(A) * 1000); const e = hN.get(k) || [0, 1e9, -1e9, 1e9, -1e9]; e[0] += ar; for (const p of [A, B, C]) { const uu = u.dot(p); e[1] = Math.min(e[1], uu); e[2] = Math.max(e[2], uu); e[3] = Math.min(e[3], p.y); e[4] = Math.max(e[4], p.y); } hN.set(k, e); }
        if (N.y > 0.9995) { const k = Math.round(A.y * 1000); hY.set(k, (hY.get(k) || 0) + ar); }
      } });
    const big = (h, min) => [...h.entries()].filter((e) => (Array.isArray(e[1]) ? e[1][0] : e[1]) >= min).sort((p, q) => p[0] - q[0]);
    const facing = big(hN, 0.5).map((e) => [e[0] / 1000, r3(e[1][0]), r3(e[1][1]), r3(e[1][2]), r3(e[1][3]), r3(e[1][4])]);      // [n·p, ploščina, u0, u1, y0, y1]
    const tops = big(hY, 0.5).map((e) => [e[0] / 1000, r3(e[1])]);
    // hrbet tistega dela regala, ki sega do desnega konca vrste (levi in desni del stojita na različni globini)
    const bigF = facing.filter((e) => e[1] >= 2), u1m = bigF.length ? Math.max(...bigF.map((e) => e[3])) : 0, endF = bigF.filter((e) => e[3] >= u1m - 0.6);
    const d = w.d != null ? w.d : (endF.length ? Math.min(...endF.map((e) => e[0])) : (facing.length ? facing[0][0] : nMin)) - (w.eps == null ? 0.003 : w.eps);
    // desni konec ogrodja (ploskve od tal navzgor; senčne ploskve in krila segajo dlje in ne štejejo)
    const frameF = facing.filter((e) => e[4] >= -0.01), uFrame = frameF.length ? Math.max(...frameF.map((e) => e[3])) : uMax;
    const uEnd = w.uEnd != null ? w.uEnd : uFrame + 0.002;
    const yTop = w.yTop != null ? w.yTop : (tops.length ? tops[tops.length - 1][0] : yMax) - 0.004;
    const zLim = w.zLim != null ? w.zLim : -4.6;
    // zavrže se točka stene, ki je pred hrbtom regala (n·p > d), pod njegovo zgornjo polico (y < yTop), ob zadnji steni (z < zLim) in levo od desnega konca vrste (u·p < uEnd)
    const planes = [new T.Plane(n.clone().negate(), d), new T.Plane(new T.Vector3(0, 1, 0), -yTop), new T.Plane(new T.Vector3(0, 0, 1), -zLim), new T.Plane(u.clone(), -uEnd)];
    const inside = (p) => planes.every((pl) => pl.distanceToPoint(p) < 0);
    const done = [];
    const cut = (o, tag) => { if (!o || !o.isMesh || !o.geometry.attributes.position || !o.geometry.attributes.position.count) return;
      const P = o.geometry.attributes.position, M = o.matrixWorld; let c = 0; const bb = new T.Box3();
      for (let i = 0; i < P.count; i++) { A.fromBufferAttribute(P, i).applyMatrix4(M); if (inside(A)) { c++; bb.expandByPoint(A); } }
      reMat(o, (m) => { const k = cloneMat(m); k.clippingPlanes = planes; k.clipIntersection = true; k.needsUpdate = true; return k; });
      done.push({ tag, nv: P.count, in: c, bb: c ? [bb.min.toArray().map(r3), bb.max.toArray().map(r3)] : null, mt: mats(o).map((m) => m.type).join(',') }); };
    const wg = sc.children[w.wallGroup == null ? 6 : w.wallGroup];
    wg.children.forEach((o, k) => cut(o, 'g6.k' + k));
    for (const i of (w.meshes || [10, 11])) cut(sc.children[i], 'c' + i);
    if (w.back) {      // temno dno niše tik za hrbtom regala (če bi se skozi kakšno režo videlo ven)
      const bk = w.back, u0 = bk.u0 == null ? 1.2 : bk.u0, u1 = uEnd + (bk.du == null ? 0.001 : bk.du), y0 = -0.02, y1 = yTop, dd = d - 0.012;
      const pt = (uu, y, nn) => new T.Vector3().addScaledVector(u, uu).addScaledVector(n, nn).setY(y);
      const quad = (p0, p1, p2, p3) => { const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute([p0, p1, p2, p0, p2, p3].flatMap((p) => p.toArray()), 3)); return ge; };
      const mm = new T.MeshBasicMaterial({ color: bk.col == null ? 0x0b0e14 : bk.col, side: T.DoubleSide, fog: false });
      const grp = new T.Group(); grp.name = 'm33niche';
      grp.add(new T.Mesh(quad(pt(u0, y0, dd), pt(u1, y0, dd), pt(u1, y1, dd), pt(u0, y1, dd)), mm));                     // hrbet
      grp.add(new T.Mesh(quad(pt(u0, 0.002, dd), pt(u1, 0.002, dd), pt(u1, 0.002, dd + 0.9), pt(u0, 0.002, dd + 0.9)), mm));   // tla niše (tla garaže se končajo pri z = -5)
      grp.add(new T.Mesh(quad(pt(u1, y0, dd), pt(u1, y0, dd + 0.9), pt(u1, y1, dd + 0.9), pt(u1, y1, dd)), mm));         // desni bok
      grp.add(new T.Mesh(quad(pt(u0, y1, dd), pt(u1, y1, dd), pt(u1, y1, dd + 0.9), pt(u0, y1, dd + 0.9)), mm));         // strop niše
      grp.children.forEach((m) => { m.material = mm.clone(); m.material.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, -1), bk.zc == null ? -4.99 : bk.zc)]; });   // samo za sprednjo ploskvijo stene (z < -4.99), da ne sega v prostor
      sc.add(grp); out.back = { u0, u1, y0, y1, dd: r3(dd) };
    }
    out.wall = { yaw, d: r3(d), uEnd: r3(uEnd), yTop: r3(yTop), zLim, uMin: r3(uMin), uMax: r3(uMax), yMax: r3(yMax), nMin: r3(nMin), nMax: r3(nMax), facing: facing.slice(0, 14), tops: tops.slice(-8), done };
  }
  rn.shadowMap.needsUpdate = true;
  return out;
}
