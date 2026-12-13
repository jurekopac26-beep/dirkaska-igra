() => {
  const c = Garage3D.camera; c.updateMatrixWorld();
  const Z = window.__zp, inv = Z.MFC.clone().invert(), p = c.position.clone().applyMatrix4(inv);
  const e = c.matrixWorld.elements, V3 = window.THREE.Vector3, dir = (i) => new V3(e[i], e[i + 1], e[i + 2]).transformDirection(inv).toArray();
  const rows = Z.rows.map(r => { const zf = (x) => Z.zr(x); const P = (x, y) => Z.proj(x, y, zf(x)); return { el: r.el, col: r.col, j: r.j, x: r.x, tF: r.tF, bF: r.bF, glass: r.glass, name: r.name, pull: r.pull,
    scr: [P(r.x[0], r.tF), P(r.x[1], r.tF), P(r.x[0], r.bF), P(r.x[1], r.bF)] }; });
  const R = (typeof RGL !== 'undefined') ? RGL : null;
  return { camLocal: p.toArray(), right: dir(0), up: dir(4), back: dir(8), PCcam: Z.PC.cam, fw: Z.PC.fw, ht: Z.PC.ht, y0: Z.PC.y0, yBot: Z.PC.yBot, face: Z.PC.face, wc: Z.PC.wc, RH: Z.RH, rows };
}
