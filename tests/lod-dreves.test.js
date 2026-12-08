// The trees' LOD past ~90 m on NIZKA (js/world-prelaz.js treeLite and treeLod, used by the passes and js/world-gore.js; docs/optimizacija-lod-dreves.md):
// the light shape of a tree made from the full one (each lump of more than 8 faces an octahedron in its box, a little larger, the same attributes,
// the colours of its own vertices; level 2 one octahedron for the crown and one for the stems), on a made-up tree with a stand-in for three.js;
// and the gates: only NIZKA, under World's own numbers (the seeded race as it was), option A the default, gore's trees too.
//   node tests/lod-dreves.test.js
'use strict';
const fs = require('fs');
const path = require('path');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-prelaz.js'), 'utf8');
const gore = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-gore.js'), 'utf8');

// treeLite with a stand-in for the few parts of three.js it uses
const a0 = src.indexOf('  const OCT_V'), a1 = src.indexOf('  function treeLod(');
class BA { constructor(array, itemSize, normalized) { Object.assign(this, { array, itemSize, normalized: !!normalized, count: array.length / itemSize }); } }
class BG { constructor() { this.attributes = {}; this.index = null; } setAttribute(k, a) { this.attributes[k] = a; } setIndex(i) { this.index = Array.isArray(i) ? new BA(Uint32Array.from(i), 1) : i; } }
const THREE = { BufferGeometry: BG, BufferAttribute: BA };
const treeLite = new Function('THREE', src.slice(a0, a1) + '\nreturn treeLite;')(THREE);

// a made-up tree, not indexed (as IChunks bases can be): a crown (a box of 12 faces, 2.4 wide), a trunk (a box of 12 faces, 0.08 thin), a
// tuft of 2 faces; colours by height
const P = [], C = [], N = [];
const boxTris = (x0, y0, z0, x1, y1, z1) => {
  const v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  const f = [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 4, 5, 0, 5, 1, 3, 2, 6, 3, 6, 7, 0, 3, 7, 0, 7, 4, 1, 5, 6, 1, 6, 2];
  for (const k of f) { P.push(...v[k]); C.push(0.1, 0.2 + v[k][1] / 10, 0.1); N.push(0, 1, 0); }
};
boxTris(-1.2, 2, -1.2, 1.2, 5, 1.2);
boxTris(-0.04, 0, -0.04, 0.04, 2.2, 0.04);
P.push(3, 0, 3, 3.2, 0, 3, 3, 0.3, 3, 3.2, 0, 3, 3.2, 0.3, 3, 3, 0.3, 3); for (let k = 0; k < 6; k++) { C.push(0.3, 0.3, 0.1); N.push(0, 0, 1); }
const base = new BG();
base.setAttribute('position', new BA(new Float32Array(P), 3)); base.setAttribute('normal', new BA(new Float32Array(N), 3)); base.setAttribute('color', new BA(new Float32Array(C), 3));
const faces = (g) => g.index.array.length / 3;
const bounds = (g, from = 0, to = g.attributes.position.count) => { const p = g.attributes.position.array, b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let k = from; k < to; k++) for (let j = 0; j < 3; j++) { b[j] = Math.min(b[j], p[k * 3 + j]); b[j + 3] = Math.max(b[j + 3], p[k * 3 + j]); } return b; };

// 1. level 1: the crown and the trunk an octahedron each, the tuft as it was
const g1 = treeLite(base, 1);
check('level 1: 26 faces -> 18 (crown 8, trunk 8, the tuft of 2 as it was), indexed, every attribute kept with its own type and size',
  faces(g1) === 18 && Object.keys(g1.attributes).join() === 'position,normal,color' && g1.attributes.color.array instanceof Float32Array && g1.attributes.normal.itemSize === 3,
  `26 -> ${faces(g1)} faces, ${g1.attributes.position.count} vertices`);
const b1 = bounds(g1), want = [-1.2 * 1.17, 1.1 - 1.1 * 1.17, -1.2 * 1.17, 3.2, 3.5 + 1.5 * 1.17, 3];   // (the crown's box ×1.17 about its middle, the trunk's below the ground a little, the tuft as it was)
check('level 1: the light tree covers the full one\'s outline (each box a little larger, ×1.17), no farther',
  b1.every((v, j) => Math.abs(v - want[j]) < 0.005), b1.map(v => v.toFixed(2)).join(' '));
const col = g1.attributes.color.array, cols = new Set(); for (let k = 0; k < col.length; k += 3) cols.add(col.slice(k, k + 3).join());
const srcCols = new Set(); for (let k = 0; k < C.length; k += 3) srcCols.add(Float32Array.from(C.slice(k, k + 3)).join());
check('level 1: every colour one of the tree\'s own (the lump\'s extreme vertices), none made up', [...cols].every(c => srcCols.has(c)), `${cols.size} colours`);
const nr = g1.attributes.normal.array; let unit = true; for (let k = 0; k < nr.length; k += 3) if (Math.abs(Math.hypot(nr[k], nr[k + 1], nr[k + 2]) - 1) > 1e-4) unit = false;
check('level 1: the normals of unit length (the octahedron\'s along its axes)', unit);

// 2. level 2: one octahedron for the stems (thinner across than 0.12 m: the trunk) and one for the rest (the crown and the tuft, 0.2 m wide)
const g2 = treeLite(base, 2);
check('level 2: two octahedra (16 faces): the stems in one, the crown\'s lumps in one', faces(g2) === 16, `${faces(g2)} faces`);
const ib = new BG(); ib.setAttribute('position', base.attributes.position); ib.setAttribute('color', base.attributes.color);
ib.index = new BA(Uint32Array.from(Array.from({ length: P.length / 3 }, (_, k) => k)), 1);
check('an indexed base the same as one not indexed (IChunks welds the trees: weldGeo)', faces(treeLite(ib, 1)) === 18);

// 3. the gates
const lodFn = src.slice(a1, src.indexOf('  Object.assign(API, { PL_LOOK'));
check('only NIZKA (LOD.tier 0), and off with ?lodd=0', /if \(!root \|\| !opt \|\| LOD\.tier !== 0\) return;/.test(lodFn) && /o === '0' \? null/.test(src));
check('option A (90 m) the default; B adds level 2 past 180 m; C 60 m', /const TREE_LOD_DEF = 'A';/.test(src) && /A: \[\[90, 1\]\], B: \[\[90, 1\], \[180, 2\]\], C: \[\[60, 1\]\]/.test(src));
check('the new buffers under World\'s own numbers (API.ownRnd: the seeded race as it was)', (lodFn.match(/API\.ownRnd\(/g) || []).length === 2);
check('no new draw calls: the chunk\'s own mesh keeps drawing, only its geometry swapped in dyn.afterCam (the earlier one still called)',
  /c\.m\.geometry = g/.test(lodFn) && /if \(prev\) prev\(cam, car\)/.test(lodFn) && !/root\.add\(/.test(lodFn));
check('the passes and the mountain worlds both: treeLod after the trees are in root', /for \(const t of tk\) t\.addTo\(root, true\);\s*\n\s*treeLod\(root, out, tMatT\);/.test(src)
  && /for \(const t of tk\) t\.addTo\(root, true\);\s*\n\s*if \(API\.treeLod\) API\.treeLod\(root, out, tMatT\);/.test(gore) && /Object\.assign\(API, \{ PL_LOOK, buildPrelaz, treeLod \}\)/.test(src));

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
