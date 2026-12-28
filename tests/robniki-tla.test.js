// The way from the road into the land (js/world-prehod.js) lays dust, earth and grass over the ground beside the road and over nothing else: a kerb
// with a picture of its own (not js/tex.js's) was once taken for ground, and its red and white were washed over on six circuits (28. 12.).
// A kerb is told by its shape here: a mesh no vertex of which is farther than 3.5 m beyond the road's edge, lying along the road within its kerbs' reach.
//   node tests/robniki-tla.test.js        PROGE=spa,zandvoort node tests/robniki-tla.test.js
// @run 90 s
// @run with ^js/world-(prehod|rbring|nring|spa|batangas|pembrey|lusail|riohondo)\.js$
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadCore, ROOT } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');

const C = loadCore(), PROGE = (process.env.PROGE || 'nring,spa,batangas,pembrey').split(',');
let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + name + (detail ? ': ' + detail : '')); };

for (const id of PROGE) {
  const f = path.join(ROOT, 'js', `world-${id}.js`), pred = !['batangas', 'lusail', 'pembrey', 'riohondo'].includes(id) ? undefined : (ctx) => { ctx.btoa = (b) => Buffer.from(b, 'binary').toString('base64'); if (fs.existsSync(f)) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); };   // (a circuit's own look is read by js/world-rbring.js as it loads: in the game its file comes first)
  const { T, scene, out } = buildWorld(C, id, { pred }), N = T.N, najdeni = [];
  let robniki = 0;
  scene.updateMatrixWorld(true);
  scene.traverse((m) => {
    const g = m.geometry, mt = m.material; if (!m.isMesh || !g || !mt || !g.attributes.position) return;
    if (mt.userData && mt.userData.robnik) robniki++;
    if (!g.attributes.aPr) return;
    const P = g.attributes.position, E = m.matrixWorld.elements; let naj = 0, blizu = 0, n = 0; const korak = Math.max(1, Math.floor(P.count / 300));
    for (let q = 0; q < P.count; q += korak) {
      const x0 = P.getX(q), y0 = P.getY(q), z0 = P.getZ(q), x = E[0] * x0 + E[4] * y0 + E[8] * z0 + E[12], z = E[2] * x0 + E[6] * y0 + E[10] * z0 + E[14];
      let D = 1e9, j = 0; for (let i = 0; i < N; i++) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < D) { D = d; j = i; } }
      const e = Math.sqrt(D) - T.wAt(j); n++; naj = Math.max(naj, e); if (e > -0.6 && T.curb && T.curb[j]) blizu++;
    }
    if (naj < 3.5 && blizu > n * 0.6) najdeni.push(`${m.name || '(no name)'} ${P.count} vertices, up to ${naj.toFixed(1)} m, map ${mt.map ? 'yes' : 'no'}`);
  });
  check(`${id}: no kerb wears the ground's layers`, najdeni.length === 0, najdeni.slice(0, 4).join(' | ') || `${robniki} kerb meshes with their own picture`);
  check(`${id}: its own kerbs are marked as such (userData.robnik)`, robniki > 0);
}
console.log(bad ? `${bad} FAILED` : 'OK: all'); process.exit(bad ? 1 : 0);
