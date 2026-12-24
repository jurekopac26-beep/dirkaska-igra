// The trees' LOD past 60 m on NIZKA (js/world-prelaz.js treeLite and treeLod, used by the passes and js/world-gore.js; docs/optimizacija-lod-dreves.md):
// the light shape of a tree made from the full one (each lump of more than 8 faces an octahedron in its box, a little larger, the same attributes,
// the colours of its own vertices), on a made-up tree with a stand-in for three.js; and the gates, on a made-up chunk of trees: only NIZKA, not
// on the frozen tracks (test: true, pending: true), 60 m (the user's choice, option C), under World's own numbers (the seeded race as it was),
// gore's trees too.
//   node tests/lod-dreves.test.js
'use strict';
const fs = require('fs');
const path = require('path');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-prelaz.js'), 'utf8');
const gore = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-gore.js'), 'utf8');

// treeLite with a stand-in for the few parts of three.js it uses
const a0 = src.indexOf('  const TREE_LOD_D'), a1 = src.indexOf('  function treeLod('), a2 = src.indexOf('  Object.assign(API, { PL_LOOK');
class BA { constructor(array, itemSize, normalized) { Object.assign(this, { array, itemSize, normalized: !!normalized, count: array.length / itemSize }); } }
class BG { constructor() { this.attributes = {}; this.index = null; } setAttribute(k, a) { this.attributes[k] = a; } setIndex(i) { this.index = Array.isArray(i) ? new BA(Uint32Array.from(i), 1) : i; } }
const THREE = { BufferGeometry: BG, BufferAttribute: BA };
const treeLite = new Function('THREE', 'T', src.slice(a0, a1) + '\nreturn treeLite;')(THREE, null);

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

// 1. the crown and the trunk an octahedron each, the tuft as it was
const g1 = treeLite(base);
check('26 faces -> 18 (crown 8, trunk 8, the tuft of 2 as it was), indexed, every attribute kept with its own type and size',
  faces(g1) === 18 && Object.keys(g1.attributes).join() === 'position,normal,color' && g1.attributes.color.array instanceof Float32Array && g1.attributes.normal.itemSize === 3,
  `26 -> ${faces(g1)} faces, ${g1.attributes.position.count} vertices`);
const b1 = bounds(g1), want = [-1.2 * 1.17, 1.1 - 1.1 * 1.17, -1.2 * 1.17, 3.2, 3.5 + 1.5 * 1.17, 3];   // (the crown's box ×1.17 about its middle, the trunk's below the ground a little, the tuft as it was)
check('the light tree covers the full one\'s outline (each box a little larger, ×1.17), no farther',
  b1.every((v, j) => Math.abs(v - want[j]) < 0.005), b1.map(v => v.toFixed(2)).join(' '));
const col = g1.attributes.color.array, cols = new Set(); for (let k = 0; k < col.length; k += 3) cols.add(col.slice(k, k + 3).join());
const srcCols = new Set(); for (let k = 0; k < C.length; k += 3) srcCols.add(Float32Array.from(C.slice(k, k + 3)).join());
check('every colour one of the tree\'s own (the lump\'s extreme vertices), none made up', [...cols].every(c => srcCols.has(c)), `${cols.size} colours`);
const nr = g1.attributes.normal.array; let unit = true; for (let k = 0; k < nr.length; k += 3) if (Math.abs(Math.hypot(nr[k], nr[k + 1], nr[k + 2]) - 1) > 1e-4) unit = false;
check('the normals of unit length (the octahedron\'s along its axes)', unit);

// 2. an indexed base
const ib = new BG(); ib.setAttribute('position', base.attributes.position); ib.setAttribute('color', base.attributes.color);
ib.index = new BA(Uint32Array.from(Array.from({ length: P.length / 3 }, (_, k) => k)), 1);
check('an indexed base the same as one not indexed (IChunks welds the trees: weldGeo)', faces(treeLite(ib)) === 18);

// 3. the gates, on a made-up chunk of two trees at x = 0 and x = 10 (z = 0) and a chunk of something else (another material)
const lodFn = src.slice(a1, a2);
const world = (def, tier, search, dHi, dFar, dMed, cone, geo, min = 2) => {
  const mat = {}, full = new BG(), from = geo || base; for (const k in from.attributes) full.setAttribute(k, from.attributes[k]);
  full.boundingSphere = { clone: () => ({}) };
  const im = new Float32Array(32); im[12] = 0; im[28] = 10;
  const mesh = (material) => ({ isInstancedMesh: true, material, count: 2, geometry: full, matrix: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }, instanceMatrix: { array: im } });
  const m = mesh(mat), other = mesh({}), root = { children: [m, other] }, out = { dyn: {} }; let own = 0; if (dHi && tier >= min) out.treeLodHi = dHi;
  const API = { ownRnd: (fn) => { own++; return fn(); } };
  new Function('THREE', 'API', 'LOD', 'T', 'location', src.slice(a0, a2) + '\ntreeLod(arguments[5], arguments[6], arguments[7], arguments[8], arguments[9], arguments[10], arguments[11]);')(THREE, API, { tier }, { def }, search ? { search } : undefined, root, out, mat, false, dFar, dMed, cone);
  const at = (x) => { out.dyn.afterCam({ position: { x, z: 0 } }); return m.geometry === full ? 'full' : faces(m.geometry) === 18 ? 'light' : faces(m.geometry) === 8 ? 'far' : faces(m.geometry) + ' faces'; };
  return { out, m, other, full, at, own: () => own };
};
const W = world({ id: 'prava' }, 0);
check('a real track on NIZKA: the chunk of trees taken (1), the other material\'s chunk not', W.out.treeLod === 1 && typeof W.out.dyn.afterCam === 'function', `treeLod ${W.out.treeLod}`);
const seq = [W.at(-59), W.at(-61), W.at(69), W.at(71), W.at(5)];   // (the nearest tree 59 m, 61 m, 59 m, 61 m away; between the two)
check('60 m (option C): the full tree while any tree of the chunk is nearer, the light one (the same mesh, only its geometry) when all are beyond',
  seq.join() === 'full,light,full,light,full' && W.other.geometry === W.full, seq.join(' '));
check('the light shape made once, under World\'s own numbers (API.ownRnd: the seeded race as it was)', W.own() === 2 && (lodFn.match(/API\.ownRnd\(/g) || []).length === 3, `${W.own()} calls`);
for (const [name, def] of [['a test track (test: true)', { id: 't', test: true }], ['a track awaiting the choice (pending: true)', { id: 'p', pending: true }]]) {
  const F = world(def, 0);
  check(`${name}: frozen, as it was (no LOD, nothing made, no afterCam)`, F.out.treeLod === 0 && !F.out.dyn.afterCam && F.own() === 0 && F.m.geometry === F.full);
}
// VISOKA with a look's own distance (L.treeLodHi, Trebević's 90 m: K174); without one, and on SREDNJA, none
{ const V = world({ id: 'prava' }, 2, null, 90), seqV = [V.at(-89), V.at(-97), V.at(5)], V0 = world({ id: 'prava' }, 2), S1 = world({ id: 'prava' }, 1, null, 90),
    S2 = world({ id: 'prava' }, 1, null, 75, 0, 0, 0, null, 1), seqL = [S2.at(-74), S2.at(-76), S2.at(-74)];   // (S2: Llogara's, treeLodHi from SREDNJA on, sharp: no far shape, no holding)
  check('VISOKA: only with the look\'s own distance (treeLodHi 90 m), SREDNJA only without treeLodMin 2', V.out.treeLod === 1 && seqV.join() === 'full,light,full' && V0.out.treeLod === 0 && !V0.out.dyn.afterCam && S1.out.treeLod === 0 && S2.out.treeLod === 1 && seqL.join() === 'full,light,full'
    && /if \(L\.treeLodHi && LOD\.tier >= \(L\.treeLodMin \|\| 1\)\) out\.treeLodHi = L\.treeLodHi;/.test(src), seqV.join(' '));
  check('Trebević asks for it', /treeLodHi: 90, treeLodMin: 2,/.test(fs.readFileSync(path.join(__dirname, '..', 'js', 'world-trebevic.js'), 'utf8'))); }
// the second level and SREDNJA's distance (a look's own, Trebević's: K187): past dFar the far shape (the whole tree one spindle of 8 faces), above NIZKA alone
{ const V = world({ id: 'prava' }, 2, null, 90, 170), seqV = [V.at(-89), V.at(-97), V.at(-169), V.at(-177), V.at(187), V.at(5)];
  check('VISOKA with treeLodFar 170 m: full, light past 90 m, far past 170 m', seqV.join() === 'full,light,light,far,far,full' && V.own() === 4, seqV.join(' ') + `, ${V.own()} calls`);
  const fg = treeLite(base, true), fb = bounds(fg);
  check('the far shape: 8 faces, the same attributes, from the tree\'s foot to its top, its waist at the crown', faces(fg) === 8 && fg.attributes.position.count === 6 && !!fg.attributes.color && !!fg.attributes.normal
    && fb[1] === 0 && fb[4] === 5 && fg.attributes.position.array[1] === 3.5 && fb[3] > 1.6, JSON.stringify(fb));
  const M = world({ id: 'prava' }, 1, null, 90, 170, 90), seqM = [M.at(-89), M.at(-97), M.at(-177)], M0 = world({ id: 'prava' }, 1, null, 90, 170);
  check('SREDNJA: only with its own distance (treeLodMed), the far shape too', seqM.join() === 'full,light,far' && M0.out.treeLod === 0, seqM.join(' '));
  const N = world({ id: 'prava' }, 0, null, 90, 170, 90), seqN = [N.at(-59), N.at(-61), N.at(-171)];
  check('NIZKA as it was: 60 m, no far shape, nothing more made', seqN.join() === 'full,light,light' && N.own() === 2, seqN.join(' '));
  const tb = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-trebevic.js'), 'utf8'), w = fs.readFileSync(path.join(__dirname, '..', 'js', 'world.js'), 'utf8');
  check('Trebević\'s switches for VISOKA and SREDNJA all there (B671: the budget of 900 thousand vertices; tests/browser/trebevic-visoka.test.mjs measures it)',
    /treeShadowLo: 2, treeFarHi: 70, treeLodHi: 90, treeLodMin: 2, treeLodFar: 170, treeLodMed: 90, treeLodCone: 1, shrubShadowHi: 0,/.test(tb));
  check('and each one read where it works', /L\.treeFarHi && LOD\.tier >= 2 && hd > L\.treeFarHi/.test(src) && /L\.shrubShadowHi === 0 && LOD\.tier >= 2/.test(src) && /L\.treeShadowLo === 2 \? 2 : !!L\.treeShadowLo/.test(src)
    && /shadowLo\(this\.base, loAll === 2 \? SHLO_HULL_K : 0\)/.test(w) && /force && loAll === 2 \? shloMatHull\(\) : shloMatOwn\(\)/.test(w) && /m\.shadowSide = THREE\.FrontSide/.test(w) && /const SHLO_HULL_K = 0\.65\b/.test(w)); }
// K206 (after the review B705). 1. The forest's thinning on VISOKA (L.treeFarHi) at work, not only written: the line itself run, in its place in the trees' loop
{ const grid = src.indexOf('grid: for (let tj = 0;'), m = /\n[ \t]*(if \(L\.treeFarHi[^\n]*? continue;)/.exec(src), sown = src.indexOf('if (r1 > p) continue;', grid);
  let thin = null; try { thin = new Function('L', 'LOD', 'hd', 'zz', 'SP', `do { ${m[1]} return 'kept'; } while (false); return 'thinned';`); } catch (e) { }
  const t = (far, tier, hd, row) => thin ? thin(far ? { treeFarHi: far } : {}, { tier, radius: (d) => d }, hd, row * 3.6 + 0.1, 3.6) : 'no line';
  const got = [t(70, 2, 80, 1), t(70, 2, 80, 2), t(70, 2, 60, 1), t(70, 1, 80, 1), t(70, 0, 80, 1), t(0, 2, 80, 1)];
  check('the forest\'s thinning on VISOKA (treeFarHi) works where the trees are sown: past 70 m every other row, nearer and on the lower tiers and without the switch none',
    !!m && grid > 0 && m.index > grid && m.index < sown && got.join() === 'thinned,kept,kept,kept,kept,kept', m ? got.join(' ') : 'the line is not there'); }
// 2. the shapes held 6 m past a look's own distances (no flicker at the line), NIZKA sharp as it was
{ const V = world({ id: 'prava' }, 2, null, 90, 170), seqV = [V.at(-89), V.at(-91), V.at(-95), V.at(-97), V.at(-91), V.at(-89), V.at(-97), V.at(-171), V.at(-175), V.at(-177), V.at(-171), V.at(-169)];
  check('VISOKA: the full tree held to 96 m and back at 90 m, the light one held to 176 m and back at 170 m',
    seqV.join() === 'full,full,full,light,light,full,light,light,light,far,far,light' && /const TREE_LOD_HYS = 6\b/.test(src), seqV.join(' '));
  const N = world({ id: 'prava' }, 0), seqN = [N.at(-59), N.at(-61), N.at(-59), N.at(-61)];
  check('NIZKA: no holding (60 m sharp, as it was)', seqN.join() === 'full,light,full,light', seqN.join(' ')); }
// 3. a look's conifers (treeLodCone, Trebević's spruces): a tier a pyramid of 6 sides, the far shape one pyramid; a made-up spruce of two
// tiers as World's starCone makes them (6 tips drooping around an inner ring, 12 faces) and a top of 4 faces
{ const SP = [], SC = [], tierOf = (y, r, h, droop, rot) => { const pts = []; for (let k = 0; k < 12; k++) { const a = rot + k / 12 * Math.PI * 2, tip = k % 2 === 0, rr = tip ? r : r * 0.58; pts.push([Math.cos(a) * rr, y + (tip ? -droop : h * 0.12), Math.sin(a) * rr]); }
    for (let k = 0; k < 12; k++) for (const [q, c] of [[pts[k], 0.1], [pts[(k + 1) % 12], 0.1], [[0, y + h, 0], 0.3]]) { SP.push(...q); SC.push(c, c * 2, c); } };
  tierOf(0, 0.24, 0.3, 0.05, 0); tierOf(0.18, 0.2, 0.27, 0.045, 0.7);
  for (let k = 0; k < 4; k++) { const a0 = k / 4 * Math.PI * 2, a1 = (k + 1) / 4 * Math.PI * 2; for (const [q, c] of [[[Math.cos(a0) * 0.04, 0.4, Math.sin(a0) * 0.04], 0.1], [[0, 0.56, 0], 0.3], [[Math.cos(a1) * 0.04, 0.4, Math.sin(a1) * 0.04], 0.1]]) { SP.push(...q); SC.push(c, c * 2, c); } }
  const spruce = new BG(); spruce.setAttribute('position', new BA(new Float32Array(SP), 3)); spruce.setAttribute('color', new BA(new Float32Array(SC), 3)); spruce.setAttribute('normal', new BA(new Float32Array(SP.length).fill(0).map((_, k) => k % 3 === 1 ? 1 : 0), 3));
  const lc = treeLite(spruce, false, true), p = lc.attributes.position.array, bl = bounds(lc, 0, 7), tops = [p[6 * 3 + 1], p[13 * 3 + 1]], rad = Math.max(...Array.from({ length: 6 }, (_, k) => Math.hypot(p[k * 3], p[k * 3 + 2])));
  check('a spruce\'s tier a pyramid of 6 sides (12 faces -> 6), from its drooping tips to its own top, 0.86 of its width; the top of 4 faces as it was',
    faces(lc) === 16 && lc.attributes.position.count === 26 && Math.abs(tops[0] - 0.3) < 1e-6 && Math.abs(tops[1] - 0.45) < 1e-6 && Math.abs(bl[1] + 0.05) < 1e-6 && Math.abs(rad - 0.24 * 0.86) < 1e-6,
    `28 -> ${faces(lc)} faces, tops ${tops.map(v => v.toFixed(2))}, foot ${bl[1].toFixed(2)}, radius ${rad.toFixed(3)}`);
  const idx = lc.index.array; let outw = true; for (let t = 0; t < 18; t += 3) { const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]].map(v => [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]]);
    const n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), 0, (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], mid = [(a[0] + c[0]) / 2, 0, (a[2] + c[2]) / 2]; if (n[0] * mid[0] + n[2] * mid[2] <= 0) outw = false; }
  const lcol = lc.attributes.color.array, own = new Set(); for (let k = 0; k < SC.length; k += 3) own.add(Float32Array.from(SC.slice(k, k + 3)).join());
  let mine = true; for (let k = 0; k < lcol.length; k += 3) if (!own.has(lcol.slice(k, k + 3).join())) mine = false;
  check('the pyramid\'s faces outward, its colours the tier\'s own (the tips\' at the foot, the top\'s at the top)', outw && mine && lcol[0] === Float32Array.from([0.1])[0] && lcol[6 * 3] === Float32Array.from([0.3])[0]);
  const fc = treeLite(spruce, true, true), fb = bounds(fc);
  check('its far shape one pyramid of 6 faces from the lowest tier\'s foot to the tree\'s top (not a spindle)', faces(fc) === 6 && fc.attributes.position.count === 7 && Math.abs(fb[1] + 0.05) < 1e-6 && Math.abs(fb[4] - 0.56) < 1e-6 && fc.attributes.position.array[6 * 3 + 1] === fb[4], JSON.stringify(fb.map(v => +v.toFixed(3))));
  const oct = treeLite(spruce), octFar = treeLite(spruce, true);
  check('without the look\'s switch the octahedra and the spindle as they were (every other track), and a tree of boxes the same with it', faces(oct) === 20 && oct.attributes.position.count === 24 && faces(octFar) === 8 && octFar.attributes.position.count === 6
    && faces(treeLite(base, false, true)) === 18 && faces(treeLite(base, true, true)) === 8 && JSON.stringify(Array.from(treeLite(base, false, true).attributes.position.array)) === JSON.stringify(Array.from(g1.attributes.position.array)));
  const geoOf = (W, x) => { W.at(x); return faces(W.m.geometry); };
  const Vc = world({ id: 'prava' }, 2, null, 90, 170, 90, 1, spruce), Mc = world({ id: 'prava' }, 1, null, 90, 170, 90, 1, spruce), Nc = world({ id: 'prava' }, 0, null, 90, 170, 90, 1, spruce), V0 = world({ id: 'prava' }, 2, null, 90, 170, 90, 0, spruce);
  const got = [geoOf(Vc, -100), geoOf(Vc, -200), geoOf(Mc, -100), geoOf(Mc, -200), geoOf(Nc, -100), geoOf(V0, -100), geoOf(V0, -200)];
  check('VISOKA and SREDNJA with treeLodCone: pyramids (16 faces, far 6); NIZKA the octahedra as it was (20); without the switch 20 and the spindle (8)', got.join() === '16,6,16,6,20,20,8', got.join(' '));
  check('Trebević asks for the pyramids, and the look\'s switch reaches treeLod', /treeLodCone: 1\b/.test(fs.readFileSync(path.join(__dirname, '..', 'js', 'world-trebevic.js'), 'utf8')) && /cn = !!cone && LOD\.tier > 0/.test(lodFn)); }
const H = world({ id: 'prava' }, 1), O = world({ id: 'prava' }, 0, '?proga=x&lodd=0');
check('only NIZKA (LOD.tier 0), and off with ?lodd=0', H.out.treeLod === 0 && !H.out.dyn.afterCam && O.out.treeLod === 0 && !O.out.dyn.afterCam);
check('one distance left of the three options (C, 60 m)', /const TREE_LOD_D = 60;/.test(src) && !/TREE_LOD_DEF|\[180, 2\]/.test(src));
check('no new draw calls: the chunk\'s own mesh keeps drawing, only its geometry swapped in dyn.afterCam (the earlier one still called)',
  /c\.m\.geometry = g/.test(lodFn) && /if \(prev\) prev\(cam, car\)/.test(lodFn) && !/root\.add\(/.test(lodFn));
check('the passes and the mountain worlds both: treeLod after the trees are in root', /(for \(const t of tk\) t\.addTo\(root, true\);|tk\.forEach\(\(t, k\) => t\.addTo\(root, [^\n]*\)\);[^\n]*)\s*\n\s*treeLod\(root, out, tMatT, false, L\.treeLodFar, L\.treeLodMed, L\.treeLodCone\);/.test(src)
  && /for \(const t of tk\) t\.addTo\(root, true\);\s*\n\s*if \(API\.treeLod\) API\.treeLod\(root, out, tMatT\);/.test(gore) && /Object\.assign\(API, \{ PL_LOOK, buildPrelaz(?:, plLower)?, treeLod(?:, treeShade)? \}\)/.test(src));

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
