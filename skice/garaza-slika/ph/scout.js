// ph/scout.js: nadomestni pomočnik strani (izvirnika ni bilo v predaji 13. 12. 2026). Vstavi ga ph/open_km.mjs.
//   __scout.freeze({ T, smoke })  ustavi zanko igre in ročno pripelje čas garaže točno na T (s); smoke === false: brez dima
//                                 (prosti tek ne kadi več, maketa »YOUR CAR« ne puha, obstoječi oblački med korakanjem ugasnejo)
//   __scout.shelf()               { chest, signs, glow, sprites, lock }  predmeti vrha omare
//   __scout.hideShelf(keepBtn)    z vrha omare odstrani makete avtov, podstavke, lučke, ključavnico in napise
//                                 (keepBtn: gumb SERVICE igre in njegov napis ostaneta)
//   __scout.restoreShelf()        vrne vse nazaj        __scout._cut(mesh, test)  zloži izbrane trikotnike v točko (0, -50, 0)
// Čas igre ni javen; bere se iz uniforme uT prašnih delcev (igra jo vsako sličico nastavi na svoj čas).
(function () {
  const H = 0.9715;                                   // višina vrha omare (PC.H)
  const st = { sprites: null, lock: null, signs: null, frozen: null };
  const clock = () => { let u = null; Garage3D.scene.traverse((x) => { if (!u && x.isPoints && x.material && x.material.uniforms && x.material.uniforms.uT) u = x.material.uniforms.uT; }); return u; };

  function shelf() {
    const ch = Garage3D.scene.children, o = {};
    o.signs = ch.find((c) => c.isMesh && c.renderOrder === 2 && c.material.map && c.geometry.attributes.position.count === 54);
    o.sprites = ch.filter((c) => c.isSprite);
    const p = o.sprites[0] ? o.sprites[0].position : null;
    o.chest = ch.find((c) => {
      if (!c.isMesh || !c.geometry.attributes.gloss || !c.castShadow) return false;
      c.geometry.computeBoundingBox(); const b = c.geometry.boundingBox;
      return b.max.y > H + 0.05 && b.max.y < 2 && (!p || (p.x > b.min.x && p.x < b.max.x && p.z > b.min.z && p.z < b.max.z));
    });
    const i = ch.indexOf(o.signs);
    // (vrstni red v igri: napisi, barvni krožniki, lučke, trije sprajti, ključavnica, tablica dvigala)
    o.glow = ch.slice(i + 1, i + 4).find((c) => c.isMesh && c.material.type === 'MeshBasicMaterial' && c.material.vertexColors && !c.material.map);
    const j = o.sprites.length ? ch.indexOf(o.sprites[o.sprites.length - 1]) : -1;
    o.lock = j >= 0 && ch[j + 1] && ch[j + 1].isMesh && ch[j + 1].material.type === 'MeshLambertMaterial' ? ch[j + 1] : null;
    return o;
  }

  // (trikotniki, ki jih test(ymin, ymax, cx, cz) izbere, se zložijo v točko daleč spodaj; prvotne lege ostanejo v userData.P0)
  function _cut(mesh, test) {
    const g = mesh.geometry, a = g.attributes.position, P = a.array, ix = g.index ? g.index.array : null, n = ix ? ix.length : a.count;
    if (!mesh.userData.P0) mesh.userData.P0 = P.slice();
    const hit = [];
    for (let t = 0; t < n; t += 3) {
      const v = ix ? [ix[t], ix[t + 1], ix[t + 2]] : [t, t + 1, t + 2];
      const y = v.map((k) => P[k * 3 + 1]), cx = (P[v[0] * 3] + P[v[1] * 3] + P[v[2] * 3]) / 3, cz = (P[v[0] * 3 + 2] + P[v[1] * 3 + 2] + P[v[2] * 3 + 2]) / 3;
      if (test(Math.min(y[0], y[1], y[2]), Math.max(y[0], y[1], y[2]), cx, cz)) hit.push(v);
    }
    for (const v of hit) for (const k of v) { P[k * 3] = 0; P[k * 3 + 1] = -50; P[k * 3 + 2] = 0; }
    a.needsUpdate = true;
    return hit.length;
  }

  function hideShelf(keepBtn) {
    const S = shelf(), o = { keepBtn: !!keepBtn };
    // gumb SERVICE igre: zadnja reža vrha; njegovo središče je težišče zadnjega napisa (oglišča 48..53), pomaknjeno ni treba: polmer 0.3 m
    let bx = null, bz = null;
    if (keepBtn && S.signs) { const A = S.signs.geometry.attributes.position; bx = 0; bz = 0; for (let k = 48; k < 54; k++) { bx += A.getX(k) / 6; bz += A.getZ(k) / 6; } }
    const near = (cx, cz) => bx != null && Math.hypot(cx - bx, cz - bz) < 0.3;
    if (S.chest) o.chest = _cut(S.chest, (y0, y1, cx, cz) => y0 > H - 1e-3 && y1 > H + 1e-3 && !near(cx, cz));
    if (S.glow) o.glow = _cut(S.glow, (y0, y1, cx, cz) => y0 > H - 1e-3 && !near(cx, cz));
    if (S.signs) { if (st.signs == null) st.signs = { v: S.signs.visible, r: [S.signs.geometry.drawRange.start, S.signs.geometry.drawRange.count] };
      if (keepBtn) { S.signs.visible = true; S.signs.geometry.setDrawRange(48, 6); } else S.signs.visible = false; o.signs = 1; }
    if (!st.sprites) st.sprites = S.sprites.map((s) => ({ s, v: s.visible, sc: s.scale.clone() }));
    S.sprites.forEach((s) => { s.visible = false; s.scale.set(0, 0, 0); }); o.sprites = S.sprites.length;
    if (S.lock) { if (st.lock == null) st.lock = S.lock.visible; o.lock = S.lock.visible ? 1 : 0; S.lock.visible = false; }
    return o;
  }

  function restoreShelf() {
    const S = shelf();
    for (const m of [S.chest, S.glow]) if (m && m.userData.P0) { m.geometry.attributes.position.array.set(m.userData.P0); m.geometry.attributes.position.needsUpdate = true; delete m.userData.P0; }
    if (S.signs && st.signs) { S.signs.visible = st.signs.v; S.signs.geometry.setDrawRange(st.signs.r[0], st.signs.r[1]); st.signs = null; }
    if (st.sprites) { st.sprites.forEach((e) => { e.s.visible = e.v; e.s.scale.copy(e.sc); }); st.sprites = null; }
    if (S.lock && st.lock != null) { S.lock.visible = st.lock; st.lock = null; }
  }

  function freeze(opt) {
    const T = opt.T, noSmoke = opt.smoke === false, u = clock(), R = Math.random;
    if (window.__garage) window.__garage.hold = true;
    const cur = Garage3D.cur;
    if (noSmoke) {
      if (cur) cur.smokeT = 1e9;                                              // prosti tek ne kadi več
      const S = shelf(); if (!st.sprites) st.sprites = S.sprites.map((s) => ({ s, v: s.visible, sc: s.scale.clone() }));
      S.sprites.forEach((s) => { s.visible = false; });                         // maketa ne puha več (stepFront)
    }
    let t = u.value, n = 0, per = 2 * Math.PI / 0.31, target = T;
    while (target < t - 1e-9) target += per;                                    // (isti položaj nihanja kamere)
    Math.random = () => 0.5;
    try {
      while (target - t > 0.05 + 1e-9) { Garage3D.frame(0.05, true); t = u.value; n++; }
      if (target - t > 1e-12) { Garage3D.frame(target - t, true); t = u.value; n++; }
      Garage3D.frame(0, true);
    } finally { Math.random = R; }
    let pts = 0; Garage3D.scene.traverse((x) => { if (x.isPoints && x.visible && x.renderOrder >= 8) pts++; });
    st.frozen = { T: t, target, steps: n, idle: Garage3D.idle, livePuffs: pts };
    return st.frozen;
  }

  window.__scout = { freeze, shelf, hideShelf, restoreShelf, _cut, time: () => clock().value, st };
})();
