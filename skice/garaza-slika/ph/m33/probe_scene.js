() => {
  const T = window.THREE, sc = Garage3D.scene, cam = Garage3D.camera; sc.updateMatrixWorld(true); cam.updateMatrixWorld(true);
  const r3 = (v) => v.toArray().map((x) => +x.toFixed(3));
  const top = (o) => { let p = o; while (p.parent && p.parent !== sc) p = p.parent; return sc.children.indexOf(p); };
  const kids = sc.children.map((o, i) => { const b = new T.Box3().setFromObject(o); let nv = 0, nm = 0; o.traverse((m) => { if (m.geometry && m.geometry.attributes && m.geometry.attributes.position) { nv += m.geometry.attributes.position.count; nm++; } });
    const mat = o.material ? (Array.isArray(o.material) ? o.material[0] : o.material) : null;
    return { i, type: o.type, name: o.name || '', vis: o.visible, nk: o.children.length, nm, nv, min: b.isEmpty() ? null : r3(b.min), max: b.isEmpty() ? null : r3(b.max), col: mat && mat.color ? mat.color.getHexString() : null, vc: mat ? !!mat.vertexColors : null, tr: mat ? !!mat.transparent : null, ro: o.renderOrder }; });
  const rc = new T.Raycaster();
  const pix = [[1010, 300], [1015, 480], [950, 300], [1010, 215], [540, 215], [540, 100], [100, 215], [300, 100], [1060, 560], [20, 300], [840, 215], [1000, 250]];
  const hits = pix.map(([x, y]) => { rc.setFromCamera(new T.Vector2(x / 1080 * 2 - 1, -(y / 2340 * 2 - 1)), cam); const h = rc.intersectObjects(sc.children, true).filter((q) => q.object.visible && q.object.type !== 'Points' && q.object.type !== 'Sprite').slice(0, 4);
    return { px: [x, y], h: h.map((q) => ({ top: top(q.object), type: q.object.type, name: q.object.name || '', d: +q.distance.toFixed(3), p: r3(q.point), n: q.face ? r3(q.face.normal) : null })) }; });
  const R = (typeof RGL !== 'undefined') ? RGL : null;
  return { cam: r3(cam.position), bays: R && R.bays ? R.bays.map((b) => JSON.parse(JSON.stringify(b, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v))) : null, rgl: R ? { R: R.R, A: R.A, L: R.L, D: R.D, TOP: R.TOP, clear: R.clear, left: R.left } : null, kids, hits };
}
