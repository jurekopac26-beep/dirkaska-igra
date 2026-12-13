() => {
  const T = window.THREE, sc = Garage3D.scene, rn = Garage3D.renderer; sc.updateMatrixWorld(true);
  const r3 = (v) => v.toArray().map((x) => +x.toFixed(3));
  const sub = (i) => sc.children[i].children.map((o, k) => { const b = new T.Box3().setFromObject(o); const m = o.material ? (Array.isArray(o.material) ? o.material[0] : o.material) : null;
    return { k, type: o.type, nv: o.geometry && o.geometry.attributes.position ? o.geometry.attributes.position.count : 0, min: r3(b.min), max: r3(b.max), mt: m ? m.type : null, tr: m ? !!m.transparent : null, map: m ? !!m.map : null, ro: o.renderOrder, vis: o.visible }; });
  const gl = rn.getContext(), ca = gl.getContextAttributes();
  const one = (i) => { const o = sc.children[i], m = o.material ? (Array.isArray(o.material) ? o.material[0] : o.material) : null; return { i, mt: m ? m.type : null, tr: m ? !!m.transparent : null, map: m ? !!m.map : null, dw: m ? m.depthWrite : null, side: m ? m.side : null }; };
  return { ca, rt: !!rn.getRenderTarget(), stencilBits: gl.getParameter(gl.STENCIL_BITS), samples: gl.getParameter(gl.SAMPLES), g6: sub(6), g53: sub(53), g7: sub(7), g9: sub(9), g8: sub(8), ones: [5, 10, 11, 12, 13, 23, 24, 25, 28, 67, 68, 71, 72].map(one), sortObjects: rn.sortObjects, autoClear: rn.autoClear, shadow: rn.shadowMap.enabled };
}
