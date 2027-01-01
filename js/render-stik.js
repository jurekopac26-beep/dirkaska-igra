/* =========================================================================
   RENDER — the contact shade: where a thing stands on the ground it hides a part of the sky from it, so the ground beside its foot is a
   little darker than the rest, in the sun, in the shade and at dusk alike. It is what makes a thing stand on the ground instead of floating
   over it (the user's order of 25. 12. 2026, »čim bolj kot v resnici«; issue #2308, the part SVETLOBA IN SENCE). Houses and walls have
   theirs from js/world.js aoWorld (strips along the foot); here:
   1. THE CARS (with shadow maps on). Under each lies the soft picture it always had (js/render.js matBlob), an oval that was darkest where
      nobody sees it, under the middle, and gone at the corners. On the tracks with the new light it is the shade a car really makes: near
      black under the floor, darkest round the four tyres, and round the outline as much as a wall of a car's height hides of the sky,
      fading out over some 0.9 m (half of it at the foot, 1 - p / root(p² + H²) at p). The same plane, a little wider (CAR.len, CAR.wid
      times the car), another picture: no draw call, no triangle more, in the field's instanced draw (blobBatch) too. In full sun it is a
      little weaker than under clouds, at dusk and at night: there the sky is all the light there is.
   Only on the tracks with the new light (Render.ext.svet.on); the menu, the garage and the cars' pictures are drawn outside frame .. off
   and keep the old picture.
   Render.ext.stik: { fit(blob, def, kx, kz, cx) (js/render.js updateCars, tlDraw), frame(def, hemi, sun, sunOff, todK, mat), off(), CAR }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || !Render.ext.svet || typeof THREE === 'undefined' || typeof World === 'undefined') return;
  const { lerp, sstep } = Core, svet = Render.ext.svet;
  // the plane against the car's length and width; the shade under the floor, at the outline, how deep in it is full (m), the car's height,
  // round the tyres; its strength in full sun
  const CAR = { len: 1.43, wid: 2.03, inside: 0.82, edge: 0.4, dep: 0.35, H: 1, tyre: 0.72, sun: 0.85 };
  let tex = null, was = null;

  // the shade of a usual car (4.4 × 1.85 m), only its alpha; stretched to the others
  function carTex() {
    const S = 128, hl = 2.2, hw = 0.925, r = 0.42, d = new Uint8Array(S * S * 4);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = Math.abs((i + 0.5) / S * 2 - 1) * hl * CAR.len, v = Math.abs((j + 0.5) / S * 2 - 1) * hw * CAR.wid, x = u - hl + r, y = v - hw + r;
      const o = Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(Math.max(x, y), 0) - r, p = Math.max(0, o);   // (how far outside the outline)
      const a = o < 0 ? lerp(CAR.edge, CAR.inside, sstep(0, CAR.dep, -o)) : CAR.edge * (1 - p / Math.hypot(p, CAR.H)) * Math.pow(Math.max(0, 1 - p / 0.95), 0.6);   // (0 at the plane's edge)
      const t = 1 - sstep(0.5, 1.35, Math.hypot((u - 0.6 * hl) / 0.34, (v - 0.84 * hw) / 0.2));   // (a tyre)
      d[(j * S + i) * 4 + 3] = Math.round(255 * Math.max(a, CAR.tyre * t));
    }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return t;
  }

  // the plane under a car or a trailer (made kx × kz times its length and width, its middle at cx) in the size of the new picture, or its own
  function fit(b, def, kx, kz, cx) {
    const k = def && svet.on(def) ? 1 : 0; if ((b.userData.stik || 0) === k) return;
    b.userData.stik = k; b.scale.set(k ? CAR.len / kx : 1, 1, k ? CAR.wid / kz : 1); if (cx) b.position.x = cx * (1 - b.scale.x);
  }

  const lum = (c) => c.r * 0.299 + c.g * 0.587 + c.b * 0.114;
  // each frame, just before the scene is drawn (after Render.ext.svet.frame); mat: the cars' shared material
  function frame(def, hemi, sun, sunOff, todK, mat) {
    if (!svet.on(def)) return;
    const h = hemi.intensity * lum(hemi.color), s = sun.intensity * lum(sun.color) * Math.max(0, sunOff[1]) / (Math.hypot(sunOff[0], sunOff[1], sunOff[2]) || 1);
    if (!tex) tex = World.api.ownRnd(carTex);
    if (!was) was = { mat, map: mat.map, op: mat.opacity };
    mat.map = tex; mat.opacity = lerp(CAR.sun, 1, Math.max(sstep(0.45, 0.8, h / (h + s || 1)), sstep(0.15, 0.5, todK)));   // (the sky's share of the light)
  }
  function off() { if (was) { was.mat.map = was.map; was.mat.opacity = was.op; was = null; } }

  Render.ext.stik = { fit, frame, off, CAR };
})();
