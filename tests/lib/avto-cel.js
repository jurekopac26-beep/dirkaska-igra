// A whole car as the race, the menu and the garage draw it (Render.garageCar: makeCarMesh), built in node: every mesh of it in the
// world's metres, so a test can see whether a fitted part changes anything on it and where it sits. Used by tests/deli-vidni.test.js
// and, for the seven without a kit, by tests/deli-pregled.test.js (tests/lib/deli-stari.js).
'use strict';
const fs = require('fs'), path = require('path');
const { loadRender, ROOT } = require('./deli-geo.js');

// (the game's own render.js: the car's paint is made with the renderer, in Render.init, so here a plain one in its place, and none of the
// particles a lost part throws; Render._raceMesh: the car as the race makes it; Render._old: the old bodies'
// insides, for tests/lib/deli-stari.js, hi(true): the cars in Visoki; the textures
// and the canvases empty)
function loadCars(C) {
  const file = path.join(ROOT, 'js/render.js'), read = fs.readFileSync;
  fs.readFileSync = function (p, ...a) { const s = read.call(fs, p, ...a); if (p !== file) return s;
    const at = /\bfunction dirtyCarMat\([^)]*\) \{/; if (!at.test(s)) throw new Error('js/render.js: dirtyCarMat not found (tests/lib/avto-cel.js)');
    return s.replace('return { ext: EXT,', 'return { _raceMesh: makeCarMesh, _old: { entry: oldDeliEntry, hub: oldHub, rims: oldRims, geo: carGeometry, recolour: kitRecolour, hi: (h) => { carHi = !!h; } }, ext: EXT,').replace(at, m => m + ' if (!matCar) matCar = new THREE.MeshPhongMaterial({ vertexColors: true }); if (!particles) particles = sparkP = glows = { emit() {}, add() {}, begin() {}, end() {} };'); };
  let X; try { X = loadRender(C); } finally { fs.readFileSync = read; }
  const any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(1 << 22) : any(), set: () => true, apply: () => any() });
  X.document.createElement = () => ({ width: 0, height: 0, style: {}, addEventListener() {}, getContext: () => any() });
  X.Tex = new Proxy({}, { get: () => () => new X.THREE.Texture() });
  return X;
}
const shown = (o, top) => { for (; o; o = o.parent) { if (!o.visible) return false; if (o === top) return true; } return true; };
// the car's meshes in sight: { P: the triangles in the world, C: their colours, sig: what the pictures depend on, o }
function meshes(v) {
  const out = []; v.grp.updateMatrixWorld(true);
  v.grp.traverse(o => { if (!o.isMesh || !shown(o, v.grp) || o === v.marker || o === v.blob) return;
    const g = o.geometry, p = g.attributes.position, c = g.attributes.color, ix = g.index, n = ix ? ix.count : p.count, P = new Float32Array(n * 3), K = new Float32Array(n * 3), e = o.matrixWorld.elements;
    for (let i = 0; i < n; i++) { const j = (ix ? ix.array[i] : i) * 3, x = p.array[j], y = p.array[j + 1], z = p.array[j + 2];
      P[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      if (c) for (let k = 0; k < 3; k++) K[i * 3 + k] = c.array[j + k]; }
    out.push({ o, P, C: K, ms: [].concat(o.material) }); });
  return out;
}
// what of the car a picture depends on: its triangles, their colours, its paints
function sign(v) {
  let h = 5381; const add = (x) => { h = (Math.imul(h, 33) ^ x) | 0; }, num = (x) => add(Math.round(x * 2000));
  for (const m of meshes(v)) { let any = false; const { P, C } = m;
    for (let i = 0; i < P.length; i += 9) {   // (a triangle folded into a point: not there)
      if (P[i] === P[i + 3] && P[i] === P[i + 6] && P[i + 1] === P[i + 4] && P[i + 1] === P[i + 7]) continue;
      any = true; for (let k = 0; k < 9; k++) { num(P[i + k]); num(C[i + k]); } }
    if (any) for (const q of m.ms) { if (q.color) add(q.color.getHex()); if (q.emissive) add(q.emissive.getHex()); num(q.opacity); num(q.shininess || 0); num(q.reflectivity || 0); const u = q.userData; if (u) for (const k in u) if (u[k] && typeof u[k].value === 'number') num(u[k].value); } }
  return h;
}
module.exports = { loadCars, meshes, sign };
