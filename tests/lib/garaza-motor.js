// Motorji v garaži brez brskalnika (docs/motorji.md): vozilo iz Render.kitTry, njegova odprtina in njegov motor iz js/garaza-motor/<id>.js.
// Uporabljata ga tests/garaza-motor.test.js in tools/motor-pregled.mjs.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..'), DIR = path.join(ROOT, 'js/garaza-motor');
const { loadCore } = require('./core.js');
const { loadRender } = require('./deli-geo.js');

function nalozi() {
  const C = loadCore(), X = loadRender(C), THREE = X.THREE, w = { console };
  vm.createContext(w); w.window = w;
  for (const k of ['Math', 'Map', 'Set', 'Array', 'Object', 'Float32Array', 'Int32Array', 'Number']) w[k] = global[k];
  vm.runInContext(fs.readFileSync(path.join(DIR, 'seznam.js'), 'utf8'), w, { filename: 'seznam.js' });
  vm.runInContext(fs.readFileSync(path.join(DIR, 'osnova.js'), 'utf8'), w, { filename: 'osnova.js' });
  const mat = { barve: new THREE.MeshPhongMaterial({ vertexColors: true }) }; for (const k of ['rdeca', 'crna', 'krom', 'karbon']) mat[k] = new THREE.MeshPhongMaterial();
  const nacrt = (id) => { const f = path.join(DIR, id + '.js'); if (!fs.existsSync(f)) return undefined; vm.runInContext(fs.readFileSync(f, 'utf8'), w, { filename: id + '.js' }); return w.GarazaMotorji[id]; };
  // podatki zaprte karoserije za GarazaMotor.sestavi; null: vozilo nima haube z motorjem pod njo (docs/motorji.md, »Katera vozila«)
  const vozilo = (id) => { const M = C.MODELS.find(m => m.id === id), K = M && M.def ? X.Render.kitTry(M.id, M.def.look) : null, G = K && K.geo, U = G && G.userData; if (!U) return null;
    const P = C.partsOf(M), r = w.GarazaMotor.vhod(U, M, G.attributes.position.array, P, {}); return r && Object.assign(r, { mat }); };
  return { C, THREE, GM: w.GarazaMotor, seznam: w.GarazaMotorSeznam, nacrt, vozilo, model: (id) => C.MODELS.find(m => m.id === id) };
}
module.exports = { nalozi, DIR, ROOT };
