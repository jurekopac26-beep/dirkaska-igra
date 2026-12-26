// The rocks beside the road stand on the ground on the passes whose look has `cragSit` (js/world-prelaz.js, sit()): the user's decision 25. 12. 2026,
// "d15-skale" A. Each world is built here, no browser (tests/lib/svet.js), and every block and crag of the shared builder is measured as rock() got it:
// its foot must reach the ground all round its outline. Before the flag up to 20 m of air was left under a crag on the downhill side of a steep slope.
//   node tests/skale-tla.test.js [id ...]
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');
const { buildWorld } = require('./lib/svet.js');

const PROGE = ['izoard', 'portomoniz', 'balea', 'medeu', 'sacalobra', 'kotor'];
const ZRAK = 0.3;   // m: a rock's foot is rough (rock()'s own jitter), less than this is not seen from the road
const C = loadCore(), ids = process.argv.slice(2);
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

for (const id of ids.length ? ids : PROGE) {
  const L = [];
  const pred = (ctx) => {
    const A = ctx.World.api, rock = A.rock, get = A.Chunks.prototype.get;
    A.Chunks.prototype.get = function () { const g = get.apply(this, arguments); if (g) g.vSvetu = true; return g; };   // (a rock left out is still built, for the random numbers, into a group that never gets into the world)
    A.rock = function (g, x, y, z, rx, ry, rz, rot) {
      rock.apply(this, arguments);
      const top = arguments[10];   // (the shared builder's blocks have 0.28, its crags 0.22; the rocks over a tunnel's portal and the boulders of a lake's shore are others, set by their own rules)
      if (/world-prelaz\.js/.test(new Error().stack.split('\n')[2]) && (top === 0.28 || top === 0.22)) L.push({ g, x, y, z, rx, ry, rz, rot, vrsta: top === 0.28 ? 'block' : 'crag' });
    };
  };
  Math.random = seeded(1);
  const { T, ctx } = buildWorld(C, id, { pred }), G = ctx.World.api.caGround;
  const R = L.filter(k => k.g.vSvetu).map(k => {
    const c = Math.cos(k.rot), s = Math.sin(k.rot), foot = k.y - 0.4 * k.ry; let zrak = -Infinity;
    for (let q = 0; q < 16; q++) { const a = q / 8 * Math.PI, u = Math.cos(a) * k.rx * 0.86, v = Math.sin(a) * k.rz * 0.86; zrak = Math.max(zrak, foot - G(k.x + u * c - v * s, k.z + u * s + v * c)); }
    const p = T.query(k.x, k.z);
    return { ...k, zrak, m: Math.round(p.i * T.ds - T.startS), d: Math.round(p.d) };
  });
  const slabe = R.filter(k => !(k.zrak <= ZRAK)).sort((a, b) => b.zrak - a.zrak);
  check(`${id}: the shared builder's rocks were found`, R.length >= 50, `${R.length} rocks`);
  check(`${id}: every rock reaches the ground all round (at most ${ZRAK} m of air)`, !slabe.length,
    slabe.length ? `${slabe.length} of ${R.length} in the air: ` + slabe.slice(0, 5).map(k => `${k.vrsta} at ${k.m} m, ${k.d} m off, ${k.zrak.toFixed(1)} m`).join('; ') : `${R.length} rocks, the most ${Math.max(...R.map(k => k.zrak)).toFixed(2)} m`);
  check(`${id}: no rock is taller than 2.5 times its width`, R.every(k => k.ry <= 2.5 * 2 * Math.max(k.rx, k.rz)));
}
console.log(`${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
