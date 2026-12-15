(a) => {
  // Kavelj »post« za rend33.mjs (samo maketa): a = { wall: {...} | null, bg: 'k' | 'g' | null, keep: [i, ...], tops, pickmap, click: {...} | null }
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
  if (a.click) {      // stanje po dotiku (samo maketa): avto v lasti, dotik ali meni neposredno, čas naprej za eno nihanje kamere (animacije do konca)
    const c = a.click, gz = window.__garage, S = gz.S, o = {}, before = new Set(sc.children);
    o.state0 = { car: S.car, money: S.money, rent: S.rent, guide: S.guide, cars: Object.keys(S.cars).map((k) => k + ':' + (S.cars[k].own ? 1 : 0)).join(' ') };
    if (c.own !== false) { const car = S.cars[S.car]; if (car) car.own = true; if (S.rent === S.car) S.rent = null; }
    if (c.money != null) S.money = c.money;
    S.guide = 1;
    if (c.own !== false && c.render !== false) gz.render();
    // floorDim: tla pod avtom (ravnina pod avtom v.blob in krpe pod kolesi cv.contact) niso v maski zatemnitve (plast 6), zato potemnijo kot okolica
    const flo = [], floorOff = () => { if (!c.floorDim) return; sc.traverse((x) => { const cv = x.userData && x.userData.cv; if (!cv || !cv.v) return;
      for (const [nm, f] of [['blob', cv.v.blob], ['contact', cv.contact]]) { if (!f || !f.layers) continue; f.layers.disable(6);
        if (!f.layers.m34no6) { f.layers.m34no6 = true; f.layers.enable = function (k) { if (k !== 6) T.Layers.prototype.enable.call(this, k); }; flo.push(nm); } } }); };
    // deli: predogled izbrane možnosti na avtu (samo videz; S.cars[].parts ostane, zato meni še kaže »Kupi in namesti«)
    if (c.deli) { try { const cs = Garage3D.cur && Garage3D.cur.spec; if (cs) { Garage3D.show(Object.assign({}, cs, { deli: Object.assign({}, cs.deli, c.deli) })); o.deli = Object.assign({}, cs.deli, c.deli); } else o.deliErr = 'no cur.spec'; } catch (e) { o.deliErr = e.message; } }
    // find: dotik poiščemo sami (mreža po zaslonu, Garage3D.pick); tap = središče zadetkov dela c.find (npr. 'doorR')
    if (c.find) { const hs = [], seen = {}; for (let y = 120; y < 520; y += 4) for (let x = 8; x < 380; x += 4) { let h = null; try { h = Garage3D.pick(x, y); } catch (e) {} if (h) { const kk = h.key + '|' + h.part + '|' + h.el; seen[kk] = (seen[kk] || 0) + 1; } if (h && (h.part === c.find || h.key === c.find || h.el === c.find)) hs.push([x, y]); }
      o.find = { n: hs.length, seen }; if (hs.length) { const mx = hs.reduce((a, b) => a + b[0], 0) / hs.length, my = hs.reduce((a, b) => a + b[1], 0) / hs.length;
        hs.sort((a, b) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my)); c.tap = hs[0]; o.find.tap = hs[0]; } }
    floorOff();
    if (c.tap) { let h = null; try { h = Garage3D.pick(c.tap[0], c.tap[1]); } catch (e) { o.pickErr = e.message; }
      o.hit = h && { kind: h.kind, key: h.key, el: h.el, part: h.part, name: h.name, i: h.i };
      try { gz.onTap(c.tap[0], c.tap[1]); } catch (e) { o.tapErr = e.message; } }
    else if (c.menu) { try { gz.openMenu(Object.assign({}, c.menu)); if (gz.menu && c.menu.part) Garage3D.openPart(c.menu.part); } catch (e) { o.menuErr = e.message; } }
    if (c.tile && gz.menu) gz.tile(c.tile[0], c.tile[1]);      // izbrana ploščica v meniju
    if (c.drop === 0) Garage3D.drop(0);                        // slika se ne spusti
    // wheelsOut: po dotiku gum se kolesa odmaknejo od sredine avta (odločitev 10: 30 cm navzven; v igri animacija, tu končna lega).
    // Premik v svetu izmerimo (w0/w1); temne lise pod gumami (cv.contact, ena mreža, 4 oglišča na kolo) gredo s kolesi.
    if (c.wheelsOut) { const cv = Garage3D.cur, m = c.wheelsOut, r = { m, moved: [], skip: 0 }; o.wheelsOut = r;
      const ws = (cv && cv.wheels) || [], a = new T.Vector3(), b = new T.Vector3();
      ws.forEach((w, i) => { if (!w.obj) { r.skip++; return; } w.obj.getWorldPosition(a); w.obj.position.z += w.sd * m; w.obj.updateMatrixWorld(true); w.obj.getWorldPosition(b);
        r.moved.push({ x: +w.x.toFixed(2), z0: +w.z.toFixed(2), d: +a.distanceTo(b).toFixed(3) });
        const P = cv.contact && cv.contact.geometry.attributes.position; if (P && P.count >= 4 * (i + 1)) { for (let k = 0; k < 4; k++) P.setZ(4 * i + k, P.getZ(4 * i + k) + w.sd * m); P.needsUpdate = true; r.contact = true; } }); }
    // hl: osvetljen samo izbrani del (novi sporočili 14. 12. zvečer). V maski zatemnitve (plast 6) vse mreže avta pišejo samo globino;
    // kopije trikotnikov dela (narisane zadnje, renderOrder) pišejo belo, zato je del osvetljen, kjer ga ne zakriva drug del avta.
    // { ranges: ['doorR'] } obsegi telesa (+ deli na njih, ki niso svoj element); { el: 'zarometi' } obsegi elementa (RANGE_EL v garage3d.js);
    // { el: 'krilo' } še zadnji del skupine cv.parts.aero; { wheels: 'rim' | 'tyre' } platišča ali gume vseh koles (kot wheelPart v garage3d.js)
    const hlm = [];
    if (c.hl) { const h = c.hl, cv = Garage3D.cur, r = { want: h, occ: 0, masks: [], skip: [] }; o.hl = r;
      if (!cv || !cv.root || !cv.v || !cv.v.body) r.err = 'no car';
      else { cv.root.updateMatrixWorld(true);
        const body = cv.v.body, G = body.geometry, U = G.userData || {}, RS = U.ranges || {}, PT = typeof Core !== 'undefined' && Core.partsOf ? Core.partsOf(cv.M) || {} : {}, dead = (cv.v.kit && cv.v.kit.dead) || {};
        const REL = [[/^head[LR]?$/, 'zarometi'], [/^tail[LR]?$/, 'zadnje_luci'], [/^(spoiler|wing|ducktail)/, 'krilo'], [/^(pipe|exhaust)/, 'auspuh'], [/^(bumper|splitter|lip|diffuser|sill|skirt)/, 'aero'], [/^mirror/, 'ogledala'], [/^grille/, 'maska']];
        const relOf = (n) => { for (const [re, e] of REL) if (re.test(n)) return e; return null; };
        const keep6 = (x) => { x.layers.enable(6); if (!x.layers.m34k6) { x.layers.m34k6 = true; x.layers.disable = function (k) { if (k !== 6) T.Layers.prototype.disable.call(this, k); }; } };
        const mmat = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });      // (v glavnem prehodu nevidna; v maski jo nadomesti bela snov zatemnitve)
        const addMask = (par, geo, nm) => { const mk = new T.Mesh(geo, mmat); mk.layers.set(6); keep6(mk); mk.renderOrder = 1e6; mk.frustumCulled = false; mk.raycast = () => {};
          mk.userData.m34hl = true; mk.name = 'm34hl:' + nm; par.add(mk); hlm.push(mk); r.masks.push(nm); return mk; };
        const triMask = (x, keep, nm) => { const g0 = x.geometry; if (!g0 || !g0.attributes.position) return 0; const ni = g0.index ? g0.toNonIndexed() : g0, P = ni.attributes.position.array, n = P.length / 3,
            s0 = g0.drawRange.start, s1 = Math.min(n, s0 + g0.drawRange.count), out = []; for (let t = s0 - s0 % 3; t + 2 < s1; t += 3) if (keep(P, t)) for (let j = 0; j < 9; j++) out.push(P[t * 3 + j]);
          if (ni !== g0) ni.dispose(); if (!out.length) return 0; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(out, 3)); addMask(x, g, nm + ':' + out.length / 9); return out.length / 9; };
        cv.root.traverse((x) => { if (!(x.isMesh || x.isSprite) || x.userData.m34hl || x.userData.m34occ) return; x.userData.m34occ = true; keep6(x); r.occ++;      // zakrivala
          const b0 = x.onBeforeRender, a0 = x.onAfterRender;
          x.onBeforeRender = function (q, s, cam, g, m, gr) { if (s && m && s.overrideMaterial === m && cam && cam.layers && cam.layers.mask === 64) { m.colorWrite = false; this.userData.m34cw = m; } return b0.call(this, q, s, cam, g, m, gr); };
          x.onAfterRender = function (q, s, cam, g, m, gr) { const w = this.userData.m34cw; if (w) { w.colorWrite = true; this.userData.m34cw = null; } return a0.call(this, q, s, cam, g, m, gr); }; });
        const names = new Set(h.ranges || []);
        if (h.el) for (const n in RS) if (relOf(n) === h.el) names.add(n);
        if (h.ranges) for (const n in RS) if (PT[n] && names.has(PT[n].on) && !dead[n] && !relOf(n)) names.add(n);      // (na vratih: kljuka ipd.; ogledalo je svoj element)
        for (const n of names) { const R = RS[n]; if (!R) { r.skip.push(n); continue; }
          for (const [k, q] of [['o', R.o], ['i', R.i]]) if (q && q[1] > q[0]) { const g = new T.BufferGeometry(); g.setAttribute('position', G.attributes.position);
            const mk = addMask(body, g, n + '.' + k + ':' + (q[1] - q[0]) / 3); mk.userData.q = q;
            mk.onBeforeRender = function () { const e = G.drawRange.start + G.drawRange.count; this.geometry.setDrawRange(q[0], Math.max(0, Math.min(q[1], e) - q[0])); }; } }      // (samo kar riše telo: notranjost vrat le odprtih)
        // ravna črta (uporabnik 14. 12., »naj bo tukaj ravna črta«): strešni spojler je ploskev tik nad streho, streha jo ponekod prebode,
        // zato je bila meja osvetlitve zobčasta. Maski dodam zunanje ploskve telesa v škatli spojlerja, odrezane z ravninami škatle:
        // spredaj je meja ravnina x = sprednji rob spojlerja (ravna črta čez streho), ob strani in spodaj prav tako.
        if (h.el === 'krilo' && h.box !== false) { const P = G.attributes.position.array, kr = [...names].filter((n) => RS[n] && RS[n].o && relOf(n) === 'krilo');
          if (kr.length) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], E = h.boxEps == null ? 0.004 : +h.boxEps;
            for (const n of kr) { const q = RS[n].o; for (let v = q[0]; v < q[1]; v++) for (let a = 0; a < 3; a++) { const x = P[v * 3 + a]; if (x < lo[a]) lo[a] = x; if (x > hi[a]) hi[a] = x; } }
            for (let a = 0; a < 3; a++) { lo[a] -= E; hi[a] += E; } if (h.boxFront != null) hi[0] = +h.boxFront;
            const src = Object.keys(RS).filter((n) => RS[n].o && RS[n].o[1] > RS[n].o[0] && !relOf(n) && !(PT[n] && PT[n].on) && !/^(wiper|aerial|plate|door)/.test(n));
            const cut = (poly, a, c, ge) => { const res = []; for (let i = 0; i < poly.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length], ia = ge ? A[a] >= c : A[a] <= c, ib = ge ? B[a] >= c : B[a] <= c;
                if (ia) res.push(A); if (ia !== ib) { const t = (c - A[a]) / (B[a] - A[a]); res.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); } } return res; };
            const out = []; for (const n of src) { const q = RS[n].o; for (let v = q[0]; v + 2 < q[1]; v += 3) { let poly = [0, 1, 2].map((j) => [P[(v + j) * 3], P[(v + j) * 3 + 1], P[(v + j) * 3 + 2]]);
                for (let a = 0; a < 3 && poly.length > 2; a++) { poly = cut(poly, a, lo[a], true); if (poly.length > 2) poly = cut(poly, a, hi[a], false); }
                for (let i = 1; i + 1 < poly.length; i++) out.push(...poly[0], ...poly[i], ...poly[i + 1]); } }
            r.box = { lo: lo.map((x) => +x.toFixed(3)), hi: hi.map((x) => +x.toFixed(3)), src, tri: out.length / 9 };
            if (out.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(out, 3)); addMask(body, g, 'box:' + out.length / 9); } } }
        if ((h.el === 'krilo' || h.el === 'aero') && cv.parts && cv.parts.aero) { if (!G.boundingBox) G.computeBoundingBox();
          const bb = G.boundingBox, L = Math.max(0.5, bb.max.x - bb.min.x), Mi = new T.Matrix4().copy(body.matrixWorld).invert(), M = new T.Matrix4(), V = new T.Vector3();
          cv.parts.aero.traverse((x) => { if (!x.isMesh || x.userData.m34hl) return; M.multiplyMatrices(Mi, x.matrixWorld);
            triMask(x, (P, t) => { V.set((P[t * 3] + P[t * 3 + 3] + P[t * 3 + 6]) / 3, (P[t * 3 + 1] + P[t * 3 + 4] + P[t * 3 + 7]) / 3, (P[t * 3 + 2] + P[t * 3 + 5] + P[t * 3 + 8]) / 3).applyMatrix4(M);
              return ((V.x - bb.min.x) / L < 0.5) === (h.el === 'krilo'); }, 'aero.' + (x.name || x.id)); }); }
        if (h.wheels) { const RK = { std: 0.64, deep: 0.68, wire: 0.72, retro: 0.6, knob: 0.5, truck: 0.62, monster: 0.46, slick: 0.68, kart: 0.56 }, Wl = cv.v.kit && cv.v.kit.E && cv.v.kit.E.W, tyre = h.wheels === 'tyre';
          r.rimK = (Wl && (Wl.rimK || RK[Wl.style])) || 0.62; r.wstyle = Wl ? Wl.style || null : null;
          for (const w of cv.wheels || []) { const x = w.obj; if (!x || !x.geometry) continue; const P0 = x.geometry.attributes.position.array; let Rm = 0; for (let v = 0; v < P0.length; v += 3) Rm = Math.max(Rm, Math.hypot(P0[v], P0[v + 1]));
            const rr = Rm * r.rimK; triMask(x, (P, t) => { let lo = 9; for (let j = 0; j < 3; j++) lo = Math.min(lo, Math.hypot(P[(t + j) * 3], P[(t + j) * 3 + 1])); return (lo > rr * 0.97) === tyre; }, (tyre ? 'tyre' : 'rim') + (w.front ? 'F' : 'R') + (w.sd > 0 ? 'r' : 'l')); } }
        // bias: kopije dela so v maski za bias razdalje bližje kameri (raztezek okoli kamere: slika ostane na mestu, spremeni se samo globina).
        // Sam bias zobčastega roba na strehi ni odpravil (preverjeno 14. 12.); ravno črto naredi škatla zgoraj (h.box). Ostane, ker ne škodi.
        const HB = h.bias == null ? 0.006 : +h.bias; r.bias = HB;
        if (HB > 0) { const M1 = new T.Matrix4(), M2 = new T.Matrix4();
          for (const mk of hlm) { const b0 = mk.onBeforeRender, a0 = mk.onAfterRender, sv = new T.Matrix4();
            mk.onBeforeRender = function (q, s, cam, g, m, gr) { b0.call(this, q, s, cam, g, m, gr); this.userData.m34b = false;
              if (!cam || !cam.layers || cam.layers.mask !== 64) return; const e = cam.matrixWorld.elements, k = 1 - HB;
              M1.makeTranslation(e[12], e[13], e[14]).multiply(M2.makeScale(k, k, k)).multiply(M2.clone().makeTranslation(-e[12], -e[13], -e[14]));
              sv.copy(this.matrixWorld); this.matrixWorld.premultiply(M1); this.userData.m34b = true; };
            mk.onAfterRender = function (q, s, cam, g, m, gr) { if (this.userData.m34b) { this.matrixWorld.copy(sv); this.userData.m34b = false; } return a0.call(this, q, s, cam, g, m, gr); }; } }
        r.ranges = Object.keys(RS).map((n) => n + ':' + RS[n].o.join('-') + (RS[n].i ? '/' + RS[n].i.join('-') : '') + (PT[n] && PT[n].on ? '@' + PT[n].on : '')).join(' ').slice(0, 1800);
        r.v = Object.keys(cv.v).join(' '); r.parts = Object.keys(cv.parts || {}).join(' ');
        r.body = { mats: Array.isArray(body.material) ? body.material.length : 1, groups: G.groups.length, dr: [G.drawRange.start, G.drawRange.count], n: G.attributes.position.count, kit: !!U.kit, idx: !!G.index };
        r.root = []; cv.root.traverse((x) => { if ((x.isMesh || x.isSprite) && !x.userData.m34hl && r.root.length < 40) r.root.push((x.name || x.type) + ' n' + (x.geometry && x.geometry.attributes.position ? x.geometry.attributes.position.count : 0) + (mats(x).some((m) => m && m.transparent) ? ' T' : '')); }); } }
    if (c.dT !== 0) { const f = __scout.freeze({ T: __scout.time() + (c.dT == null ? 2 * Math.PI / 0.31 : c.dT), smoke: false }); o.T = f.T; o.steps = f.steps; }
    if (c.rehide) { const S2 = __scout.shelf(); o.rehide = __scout.hideShelf(false) && 1; S2.signs.visible = true; S2.signs.geometry.setDrawRange(48, 6); let n = 0; sc.traverse((x) => { if (x.isPoints && x.visible) { x.visible = false; n++; } }); o.points = n; }
    o.dropped = Garage3D.dropped; o.idle = Garage3D.idle;
    let nm = 0; for (const ch of sc.children) if (!before.has(ch)) { ch.userData.m33mark = true; nm++; } o.marks = nm;
    const m = gz.menu; o.menu = m ? { el: m.el, sel: m.sel, tab: m.tab, part: m.part, car: m.car, key: m.key, panel: m.panel } : null;
    const D = Garage3D.drawers; o.drawers = D ? { want: D.want, k: (D.k || []).map(r3), names: D.names } : null;
    const stq = (id) => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { cls: e.className, disp: cs.display, op: cs.opacity, rect: [r.x, r.y, r.width, r.height].map(r3) }; };
    o.dom = {}; for (const id of ['g-menu', 'g-guide', 'g-toast', 'g-chip', 'g-steps', 'g-pp', 'g-load', 'g-demo', 'g-low', 'g-track', 'g-cr', 'g-snd', 'g-cmp']) o.dom[id] = stq(id);
    const box = document.getElementById('g-menu'), tx = (e) => e.textContent.trim().replace(/\s+/g, ' ');
    o.menuTxt = box ? { head: [...box.querySelectorAll('.g-mh, .g-mt')].map((e) => tx(e).slice(0, 160)),
      tiles: [...box.querySelectorAll('.g-tl')].map((e) => tx(e).slice(0, 40) + ' [' + e.className + '] ' + JSON.stringify(Object.assign({}, e.dataset))),
      btns: [...box.querySelectorAll('button')].filter((e) => !e.classList.contains('g-tl')).map((e) => tx(e).slice(0, 50) + ' [' + e.className + ']' + (e.disabled ? ' disabled' : '')) } : null;
    const tt = document.getElementById('g-toast'); o.toast = tt ? tx(tt).slice(0, 80) + ' [' + tt.className + ']' : null;
    const tk = document.getElementById('g-track'); o.track = tk ? tx(tk).slice(0, 60) + ' [' + tk.className + '] ' + (tk.getAttribute('aria-label') || '') : null;
    o.state1 = { car: S.car, money: S.money, rent: S.rent, guide: S.guide, own: !!(S.cars[S.car] && S.cars[S.car].own) };
    if (c.floorDim) { floorOff(); const B = new T.Box3(); o.floorDim = { off: flo, left: [] };      // left: ravne ploskve blizu tal, ki so še v maski (pričakovano prazno)
      sc.traverse((x) => { if (!(x.isMesh || x.isSprite) || !((x.layers.mask >>> 6) & 1)) return; B.setFromObject(x); if (B.isEmpty()) return;
        if (B.max.y - B.min.y < 0.01 && B.max.y < 0.15) o.floorDim.left.push((x.name || x.type) + ' y' + r3(B.max.y)); }); }
    if (o.hl) { o.hl.on6 = hlm.filter((mk) => (mk.layers.mask >>> 6) & 1).length; o.hl.dim = Garage3D.dim; }      // (maske na plasti 6, zatemnitev vklopljena)
    // litK: osvetljeni del svetlejši za (1 + litK) v glavnem prehodu (uporabnik 15. 12.: »naj bodo vse 4 osvetlene ko so kliknene«; črne gume
    // pod samo zatemnitvijo ostalega niso videti osvetljene): nad vsako masko ista geometrija z mešanjem dst * (1 + litK), brez pisanja globine
    if (c.litK && hlm.length) { const lm = new T.MeshBasicMaterial({ color: new T.Color(c.litK, c.litK, c.litK), toneMapped: false, transparent: true, depthWrite: false,
        depthFunc: T.LessEqualDepth, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.DstColorFactor, blendDst: T.OneFactor });
      o.litK = { k: c.litK, n: 0 }; for (const mk of hlm) { const l = new T.Mesh(mk.geometry, lm); l.layers.set(0); l.renderOrder = 1e6; l.frustumCulled = false; l.raycast = () => {}; l.name = 'm34lit'; mk.parent.add(l); o.litK.n++; } }
    // cam: kamera po dotiku (rig igre: yaw, pitch, dist, tx, ty, tz, fov; zoom = user.zoom); samo maketa (window.__cam)
    if (c.cam && c.cam.toHl && hlm.length) { sc.updateMatrixWorld(true); const b = new T.Box3(), p = new T.Vector3();      // (kamera na osvetljeni del: meje samo uporabljenih oglišč maske)
      for (const mk of hlm) { const g = mk.geometry, P = g.attributes.position, I = g.index, d = g.drawRange, n = I ? I.count : P.count, Q = mk.userData.q, s0 = Q ? Q[0] : d.start, s1 = Q ? Math.min(n, Q[1]) : Math.min(n, d.start + d.count);
        for (let i = s0; i < s1; i++) { p.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(mk.matrixWorld); b.expandByPoint(p); } }
      const v = b.getCenter(new T.Vector3()); o.hlB = [b.min.toArray(), b.max.toArray()].map((a) => a.map((x) => +x.toFixed(2)));
      c.cam.tx = v.x + (c.cam.dx || 0); c.cam.ty = v.y + (c.cam.dy || 0); c.cam.tz = v.z + (c.cam.dz || 0); o.hlC = v.toArray().map((x) => +x.toFixed(3)); }
    if (c.cam && window.__cam) { const C = window.__cam(); for (const k of ['yaw', 'pitch', 'dist', 'tx', 'ty', 'tz', 'fov']) if (c.cam[k] != null) C.rig[k] = c.cam[k]; if (c.cam.zoom != null) C.user.zoom = c.cam.zoom; C.user.yaw = 0; o.cam = Object.assign({}, C.rig, { zoom: C.user.zoom }); }
    if (c.camGet && window.__cam) { const C = window.__cam(); o.cam0 = Object.assign({}, C.rig, { zoom: C.user.zoom, uyaw: C.user.yaw }); }
    // only: osvetljen samo del (maske hl), ne cel avto (igra ob dotiku avta osvetli cel avto: DIM.lit)
    if (c.only && hlm.length) { const keep = new Set(); for (const mk of hlm) mk.traverse((x) => keep.add(x)); let n = 0;
      sc.traverse((x) => { if ((x.isMesh || x.isSprite) && !keep.has(x) && ((x.layers.mask >>> 6) & 1)) { x.layers.disable(6); n++; } }); for (const mk of hlm) mk.traverse((x) => x.layers.enable(6)); o.only = n; }
    // lamps: žarometi prižgani (1) ali ugasnjeni (0) kot v igri lamps(cv, head, tail): sij žarometov (cv.head) in zadnjih luči (cv.tailG); [head, tail] ali samo head.
    // head je lahko [levi, desni] (uporabnik 15. 12.: »s klikom na desno luč se prižge/ugasne samo desna luč«; cv.head[0] = headL, cv.head[1] = headR kot v igri, sd > 0)
    if (c.lamps != null) { const cv = Garage3D.cur, hd = Array.isArray(c.lamps) ? c.lamps[0] : c.lamps, tl = Array.isArray(c.lamps) ? c.lamps[1] : 0, hv = Array.isArray(hd) ? hd : [hd, hd];
      (cv.head || []).forEach((s, i) => { s.material.opacity = (hv[i] == null ? hv[0] : hv[i]) * 0.9; s.visible = s.material.opacity > 0.01; });
      for (const s of cv.tailG || []) { s.material.opacity = tl * 0.85; s.visible = s.material.opacity > 0.01; }
      // glowNear (uporabnik 15. 12.: »da ne gori samo polovico luči«): sij je ploščica 4 cm pred sredino luči; od strani zunanjo polovico luči
      // zakrije karoserija (ploščica je za njo). Pred vsakim izrisom jo premaknemo za glowNear (m) proti kameri in pomanjšamo za (d − glowNear) / d
      // (× glowS): na zaslonu je na istem mestu, a pred vso lučjo. Samo za luč, obrnjeno proti kameri (žaromet naprej +x, zadnja luč nazaj −x;
      // premik × min(1, (smer luči · smer h kameri) / 0,3)): zadnja luč se s sprednjega pogleda ne prikaže čez bok, skrita ostane kot v igri.
      // V maski zatemnitve (kamera na plasti 6) sij ne riše nič: ni površina (kot ravna ploskev bi zakril pol maske luči ali odkril pravokotnik tal).
      // Prejšnji onBeforeRender (zakrivalo maske zgoraj) ostane v verigi.
      const gn = c.glowNear == null ? 0.25 : c.glowNear, gs = c.glowS == null ? 1 : c.glowS, kk = [];
      [[cv.head || [], 1], [cv.tailG || [], -1]].forEach(([arr, sg], h) => arr.forEach((s, i) => { const j = h * 2 + i, w = new T.Vector3(), e = new T.Vector3(), ax = new T.Vector3(),
          u = s.userData.m34g || (s.userData.m34g = { p0: s.position.clone(), s0: s.scale.clone(), b0: s.onBeforeRender });
        s.onBeforeRender = function (q, sc2, cam, g, m, gr) { s.position.copy(u.p0); s.scale.copy(u.s0);
          if (cam.layers.mask === 64) { s.scale.setScalar(1e-6); s.updateMatrixWorld(); return u.b0.call(this, q, sc2, cam, g, m, gr); }
          s.updateMatrixWorld(); w.setFromMatrixPosition(s.matrixWorld); e.setFromMatrixPosition(cam.matrixWorld).sub(w); const d = e.length(),
            f = ax.setFromMatrixColumn(s.parent.matrixWorld, 0).normalize().dot(e) * sg / d, k = d > gn * 2 ? gn * Math.min(1, Math.max(0, f / 0.3)) : 0; kk[j] = +k.toFixed(3);
          if (k > 0) { w.addScaledVector(e, k / d); s.position.copy(s.parent.worldToLocal(w)); s.scale.copy(u.s0).multiplyScalar((d - k) / d * gs); s.updateMatrixWorld(); }
          return u.b0.call(this, q, sc2, cam, g, m, gr); }; }));
      o.lamps = { head: (cv.head || []).map((s) => +s.material.opacity.toFixed(2) + (s.visible ? '' : 'off')), tail: (cv.tailG || []).map((s) => +s.material.opacity.toFixed(2)), near: gn, s: gs, k: kk }; }
    o.dimState = window.__dimK ? window.__dimK(c.dimK == null ? 0.58 : c.dimK) : 'no __dimK';
    __draw(2);      // (kamera, kot stoji po dotiku: za projekcijo zgornje police)
    o.dimDbg = window.__dimDbg ? window.__dimDbg() : null;
    out.click = o;
  }
  if (a.tops) {      // zgornji rob regala na sliki: zgornja polica (ploskve navzgor na najvišji ravni) v pikslih 1x (1080 x 2340)
    const w = a.tops, g = sc.children[w.shelf == null ? 53 : w.shelf], cam = Garage3D.camera, min = w.min == null ? 0.5 : w.min, r2 = (v) => +(+v).toFixed(2);
    cam.updateMatrixWorld(true); const PV = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, new T.Matrix4().copy(cam.matrixWorld).invert());
    const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), N = new T.Vector3(), E = new T.Vector3(), lev = new Map(), tri = [];
    g.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.position) return; for (let p = o; p; p = p.parent) if (!p.visible) return;
      const P = o.geometry.attributes.position, I = o.geometry.index, M = o.matrixWorld, cnt = I ? I.count : P.count;
      for (let i = 0; i + 2 < cnt; i += 3) {
        A.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(M); B.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(M); C.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(M);
        N.subVectors(B, A).cross(E.subVectors(C, A)); const ar = N.length() / 2; if (ar < 1e-7) continue; N.normalize();
        if (N.y > 0.9995) { const k = Math.round(A.y * 1000); lev.set(k, (lev.get(k) || 0) + ar); tri.push([k, A.clone(), B.clone(), C.clone()]); }
      } });
    const levels = [...lev.entries()].filter((e) => e[1] >= min).sort((p, q) => p[0] - q[0]), top = levels.length ? levels[levels.length - 1][0] : null;
    const px = (p) => { const v = p.clone().applyMatrix4(PV); return [r2((v.x + 1) / 2 * 1080), r2((1 - v.y) / 2 * 2340)]; };
    out.tops = { y: top == null ? null : top / 1000, levels: levels.slice(-6).map((e) => [e[0] / 1000, r3(e[1])]), tris: top == null ? [] : tri.filter((t) => Math.abs(t[0] - top) <= 6).map((t) => [...px(t[1]), ...px(t[2]), ...px(t[3])]) };
  }
  if (a.nowing) {      // M34 B: brez kril na zgornji polici: v skupini regalov se ne izrišejo ploskve, ki so v celoti nad zgornjo polico (krila, njihove noge in sence)
    const w = a.nowing, g = sc.children[w.shelf == null ? 53 : w.shelf], min = w.min == null ? 0.5 : w.min;
    const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), N = new T.Vector3(), E = new T.Vector3(), lev = new Map();
    const opq = (o) => mats(o).every((m) => m && !m.transparent);
    g.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position || !opq(o)) return;      // raven police samo iz neprozornih ploskev (sence so prozorne)
      const P = o.geometry.attributes.position, I = o.geometry.index, M = o.matrixWorld, cnt = I ? I.count : P.count;
      for (let i = 0; i + 2 < cnt; i += 3) {
        A.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(M); B.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(M); C.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(M);
        N.subVectors(B, A).cross(E.subVectors(C, A)); const ar = N.length() / 2; if (ar < 1e-7) continue; N.normalize();
        if (N.y > 0.9995) { const k = Math.round(A.y * 1000); const e = lev.get(k) || [0, -1e9]; e[0] += ar; e[1] = Math.max(e[1], A.y, B.y, C.y); lev.set(k, e); }
      } });
    const levels = [...lev.entries()].filter((e) => e[1][0] >= min).sort((p, q) => p[0] - q[0]);
    const top = w.top != null ? w.top : (levels.length ? levels[levels.length - 1][1][1] : null), res = [], skip = [];
    if (top != null) {
      const lo = top + (w.eps == null ? 0.0003 : w.eps), hi = top + (w.h == null ? 1.0 : w.h);
      g.traverse((o) => { if (o === g) return;
        if (!o.isMesh) { if (o.isPoints || o.isSprite || o.isLine) { o.getWorldPosition(A); if (A.y > lo && A.y < hi) skip.push((o.type || '') + ':' + (o.name || '') + ' y' + r3(A.y)); } return; }
        if (o.isInstancedMesh || !o.geometry.attributes.position) { skip.push('inst:' + (o.name || '')); return; }
        const ge = o.geometry, dr = ge.drawRange; if (dr.start !== 0 || dr.count !== Infinity) { skip.push('drawRange:' + (o.name || '')); return; }
        const P = ge.attributes.position, I = ge.index, M = o.matrixWorld, cnt = I ? I.count : P.count;
        const rng = ge.groups.length ? ge.groups.map((q) => [q.start, Math.min(cnt, q.start + q.count), q.materialIndex]) : [[0, cnt, null]];
        const idx = [], grp = []; let nd = 0, deep = 0; const bb = new T.Box3();
        for (const [s0, s1, mi] of rng) { const st = idx.length;
          for (let i = s0; i + 2 < s1; i += 3) { const ia = I ? I.getX(i) : i, ib = I ? I.getX(i + 1) : i + 1, ic = I ? I.getX(i + 2) : i + 2;
            A.fromBufferAttribute(P, ia).applyMatrix4(M); B.fromBufferAttribute(P, ib).applyMatrix4(M); C.fromBufferAttribute(P, ic).applyMatrix4(M);
            const my = Math.max(A.y, B.y, C.y), ny = Math.min(A.y, B.y, C.y);
            // any: izpade vsaka ploskev, ki sega nad zgornjo polico (tudi stranice nog, ki se začnejo v deski); sicer samo ploskve v celoti nad njo
            if (w.any ? (my > lo && my < hi) : (ny > lo && my < hi)) { nd++; if (ny < top - 0.05) deep++; bb.expandByPoint(A); bb.expandByPoint(B); bb.expandByPoint(C); continue; }
            idx.push(ia, ib, ic); }
          if (mi != null) grp.push([st, idx.length - st, mi]); }
        if (!nd) return;
        const ng = ge.clone(); ng.setIndex(idx); ng.clearGroups(); for (const q of grp) ng.addGroup(q[0], q[1], q[2]); o.geometry = ng;
        res.push({ name: o.name || '', tri: cnt / 3, drop: nd, deep, groups: grp.length, transp: !opq(o), bb: [bb.min.toArray().map(r3), bb.max.toArray().map(r3)] }); });
      out.nowing = { top: r3(top), lo: r3(lo), hi: r3(hi), levels: levels.slice(-6).map((e) => [e[0] / 1000, r3(e[1][0]), r3(e[1][1])]), meshes: res, skip };
    } else out.nowing = { top: null, levels: [] };
  }
  if (a.bg !== undefined) {      // ozadje enobarvno (črno 'k' / sivo 'g') za izrez regala nad zgornjo polico; null = nazaj
    const keep = new Set([].concat(a.keep == null ? [53] : a.keep).map((i) => sc.children[i]));      // (M34: več skupin ospredja, npr. [53, 21, 20])
    const under = (o) => { for (let p = o; p; p = p.parent) if (keep.has(p)) return true; return false; };
    const isMark = (o) => { for (let p = o; p && p !== sc; p = p.parent) if (p.userData && p.userData.m33mark) return true; return false; };
    const col = a.bg === 'k' ? 0x000000 : a.bg === 'g' ? 0x808080 : null, cnt = { flat: 0, hid: 0, kept: 0, marks: 0, back: 0 };
    const mk = (m) => { const b = new T.MeshBasicMaterial({ color: col, fog: false, side: m.side }); b.clippingPlanes = m.clippingPlanes; b.clipIntersection = m.clipIntersection; b.depthTest = m.depthTest; b.depthWrite = m.depthWrite; b.colorWrite = m.colorWrite; b.visible = m.visible; return b; };
    sc.traverse((o) => { if (o === sc) return;
      if (o.userData.m33mat) { o.material = o.userData.m33mat; delete o.userData.m33mat; cnt.back++; }
      if (o.userData.m33vis !== undefined) { o.visible = o.userData.m33vis; delete o.userData.m33vis; cnt.back++; }
      if (col == null) return;
      if (!(o.isMesh || o.isPoints || o.isSprite || o.isLine) || !o.material) return;
      if (under(o)) { cnt.kept++; return; }
      if (isMark(o)) { cnt.marks++; return; }
      const opaque = o.isMesh && mats(o).every((m) => m && !m.transparent);
      if (!opaque) { o.userData.m33vis = o.visible; o.visible = false; cnt.hid++; return; }
      o.userData.m33mat = o.material; o.material = Array.isArray(o.material) ? o.material.map(mk) : mk(o.material); cnt.flat++; });
    if (sc.userData.m33bg === undefined) sc.userData.m33bg = { v: sc.background };
    sc.background = col == null ? sc.userData.m33bg.v : new T.Color(col);
    out.bg = Object.assign({ bg: a.bg, bg0: sc.userData.m33bg.v ? (sc.userData.m33bg.v.isColor ? '#' + sc.userData.m33bg.v.getHexString() : 'tex') : null }, cnt);
  }
  if (a.pickmap) {      // kam kaže dotik: Garage3D.pick po mreži (CSS px na platnu)
    const p = a.pickmap, x0 = p.x0 == null ? 20 : p.x0, x1 = p.x1 == null ? 364 : p.x1, y0 = p.y0 == null ? 250 : p.y0, y1 = p.y1 == null ? 560 : p.y1, st = p.step || 6;
    const keys = [], idx = new Map(), rows = [], ch = (i) => String.fromCharCode(i < 26 ? 65 + i : 97 + (i - 26) % 26);
    for (let y = y0; y <= y1; y += st) { let s = '';
      for (let x = x0; x <= x1; x += st) { let h = null; try { h = Garage3D.pick(x, y); } catch (e) { h = { key: 'ERR ' + e.message }; }
        if (!h) { s += '.'; continue; }
        const k = [h.kind, h.key, h.el, h.part, h.name].map((v) => v == null ? '' : v).join('|');
        let i = idx.get(k); if (i == null) { i = keys.length; idx.set(k, i); keys.push({ k, n: 0, sx: 0, sy: 0, bb: [1e9, 1e9, -1e9, -1e9] }); }
        const e = keys[i]; e.n++; e.sx += x; e.sy += y; e.bb = [Math.min(e.bb[0], x), Math.min(e.bb[1], y), Math.max(e.bb[2], x), Math.max(e.bb[3], y)];
        s += ch(i); }
      rows.push(s); }
    out.pickmap = { x0, y0, st, keys: keys.map((e, i) => ({ c: ch(i), k: e.k, n: e.n, cx: Math.round(e.sx / e.n), cy: Math.round(e.sy / e.n), bb: e.bb })), rows };
  }
  rn.shadowMap.needsUpdate = true;
  return out;
}
