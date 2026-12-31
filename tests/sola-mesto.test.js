// Šola vožnje T4 · the town (js/sola/svet-mesto.js), no browser: the part registers (replaces the zone mesto), its street network lies
// on the track's path (the junctions J0..J4), the listed solid bodies (format; none on the path; no parked car within 13 m of a junction,
// so the rivals' way through the junctions stays free), the surface (asphalt on the path, kerb, paving, not the town's outside it), and the
// lettering (only STOP, 50, P and the house numbers: no names, no brands).
//   node tests/sola-mesto.test.js
// @run with ^js/sola/vozila\.js$
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const ROOT = path.resolve(__dirname, '..');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C;
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js'));
global.Sola = S;
require(path.join(ROOT, 'js', 'sola', 'vozila.js'));   // (the vehicles: before the worlds)
const M = require(path.join(ROOT, 'js', 'sola', 'svet-mesto.js'));
const T = new C.Track(DEF);
const Z = DEF.zones.find(z => z.id === 'mesto');
const i0 = Math.floor(Z.from * (T.N - 1)), path_ = [];
for (let i = i0; i < T.N; i++) path_.push([T.px[i], T.pz[i]]);
const dPath = (x, z) => { let m = 1e9; for (const p of path_) { const d = Math.hypot(p[0] - x, p[1] - z); if (d < m) m = d; } return m; };

// 1. the part
check('registered: id mesto, replaces the zone mesto, world, surf, bodies', M && M.id === 'mesto' && JSON.stringify(M.replaces) === '["mesto"]' && typeof M.world === 'function' && typeof M.surf === 'function' && Array.isArray(M.bodies));
check('Sola.replaced(mesto) after the add', typeof S.replaced !== 'function' || S.replaced('mesto'));

// 2. the network on the path: every path point of the zone near a street's axis (the mock-up's arcs)
const { S: ST, JS, consts } = M._net;
const axes = []; for (const k of Object.keys(ST)) for (const p of ST[k].P) axes.push([p.x, p.z]);
for (const J of JS) for (let d = -consts.HJ; d <= consts.HJ; d += 0.5) axes.push([J.x + d, J.z], [J.x, J.z + d]);
let worst = 0, sum = 0;
for (const p of path_) { let m = 1e9; for (const a of axes) { const d = Math.hypot(a[0] - p[0], a[1] - p[1]); if (d < m) m = d; } sum += m; if (m > worst) worst = m; }
// the path keeps to its lane through the turns: up to ~5 m off the axis, on average close to it
check('the path lies on the streets (max off the axis < 6 m, mean < 3 m)', worst < 6 && sum / path_.length < 3, 'max ' + worst.toFixed(2) + ' m, mean ' + (sum / path_.length).toFixed(2) + ' m');
check('the path passes the first three of the five junctions (within 6 m of each centre), the last two stand apart from it (over 60 m)', JS.length === 5 && JS.every((J, i) => i < 3 ? dPath(J.x, J.z) < 6 : dPath(J.x, J.z) > 60), JS.map(J => dPath(J.x, J.z).toFixed(1)).join(' '));

// 3. the bodies
const B = M.bodies;
const okFmt = (b) => Number.isFinite(b.x) && Number.isFinite(b.z) && (b.r > 0 ? b.hx == null : (b.hx > 0 && b.hz > 0 && Number.isFinite(b.a)));
check('bodies: {x, z, r} or {x, z, hx, hz, a}, finite', B.length > 200 && B.every(okFmt), B.length + ' bodies, bad ' + B.filter(b => !okFmt(b)).length);
const parked = new Set(M._layout.cars.map(c => +c.x.toFixed(2) + ',' + +c.z.toFixed(2))), isCar = (b) => b.hx > 0 && parked.has(b.x + ',' + b.z), cars = B.filter(isCar), other = B.filter(b => !isCar(b));
check('every parked car is a body of its own size', cars.length === M._layout.cars.length && M._layout.cars.every(c => { const m = global.SolaVozila.MERE[c.id]; return m && c.len === m[0] && c.wid === m[1] && cars.some(b => b.x === +c.x.toFixed(2) && b.z === +c.z.toFixed(2) && b.hx === +(c.len / 2).toFixed(2) && b.hz === +(c.wid / 2).toFixed(2)); }), cars.length + ' cars');
const edgeDist = (b) => { if (b.r) return dPath(b.x, b.z) - b.r; let m = 1e9; const c = Math.cos(b.a), s = Math.sin(b.a);
  for (const p of path_) { const dx = p[0] - b.x, dz = p[1] - b.z, u = Math.abs(dx * c + dz * s) - b.hx, v = Math.abs(-dx * s + dz * c) - b.hz, d = Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0); if (d < m) m = d; } return m; };
const nearBuild = other.map(edgeDist).filter(d => d < 6.5);
check('no building, post or fountain within 6.5 m of the path (the street is free: kerb at 8.8 m from the axis)', nearBuild.length === 0, nearBuild.length + ' too near, min ' + Math.min(...other.map(edgeDist)).toFixed(2) + ' m');
const carNear = cars.map(edgeDist).filter(d => d < 4.5);
check('parked cars beside the path, never on it (≥ 4.5 m from the path line)', cars.length > 40 && carNear.length === 0, cars.length + ' cars, min ' + Math.min(...cars.map(edgeDist)).toFixed(2) + ' m');
const carJ = cars.filter(b => JS.some(J => Math.max(Math.abs(b.x - J.x), Math.abs(b.z - J.z)) < consts.HJ + 12));
check('no parked car within 12 m of a junction square (the rivals\' way through the junctions)', carJ.length === 0, carJ.length + ' in');
const colours = M._layout.cars.map(c => c.col);
const dark = colours.filter(h => 0.2126 * ((h >> 16) & 255) + 0.7152 * ((h >> 8) & 255) + 0.0722 * (h & 255) < 90);
check('parked cars: light colours only (no black, no very dark)', dark.length === 0, dark.map(h => h.toString(16)).join(' '));

// 4. the surface
let pathAsph = 0; for (const p of path_) if (M.surf(p[0], p[1]) === 0) pathAsph++;
check('the path is the town\'s asphalt (code 0) all along', pathAsph / path_.length > 0.99, pathAsph + '/' + path_.length);
{ const a = ST.a, k = a.at(60, 8.95), w = a.at(60, 12), o = a.at(60, 0);
  check('across street a: asphalt 0 on the axis, kerb 1 at 8.95 m, paving 7 on the sidewalk', M.surf(o.x, o.z) === 0 && M.surf(k.x, k.z) === 1 && M.surf(w.x, w.z) === 7, [M.surf(o.x, o.z), M.surf(k.x, k.z), M.surf(w.x, w.z)].join()); }
check('outside the town: not the town\'s (-1)', M.surf(-600, -600) === -1 && M.surf(0, 0) === -1);
{ const J = JS[2], c = M.surf(J.x + consts.HJ - 1, J.z + consts.HJ - 1);
  check('a junction\'s corner: paving under the rounded kerb', c === 7 || c === 1, String(c)); }

// 6. the chase camera (T4b): the corner houses on the inside of the path's turns (and J4's south-west, by the finish) stay low,
// the top ≤ 12 m (walls 4 + 3.1·(nf−1) + 0.6, the roof: flat +0.6, hip ≤ rhMax, mansard +3.1); the signal arms only over the kerb
{ const low = M._layout.corners.filter(c => c.o.low), top = c => 4 + 3.1 * (c.o.nf - 1) + 0.6 + (c.o.roof === 3 ? 3.1 : c.o.roof === 2 ? (c.o.rhMax || 99) : 0.6);
  const J4sw = low.some(c => c.J === JS[4] && c.qx === -1 && c.qz === -1);
  check('corner houses before the chase camera: 6 low (one per junction turn, J4 two), top ≤ 12 m', low.length === 6 && J4sw && low.every(c => top(c) <= 12), low.map(c => top(c).toFixed(1)).join(' '));
  const arm = src => /C\.b\.box\(G\.x \+ rx \* 1\.65/.test(src) && !/\[8\.05,/.test(src);
  check('signal arms 1.65 m half-length (no head above the lanes)', arm(fs.readFileSync(path.join(ROOT, 'js', 'sola', 'svet-mesto.js'), 'utf8'))); }

// 5. the lettering: canvas text only STOP, 50, P and the house numbers
const src = fs.readFileSync(path.join(ROOT, 'js', 'sola', 'svet-mesto.js'), 'utf8');
const texts = [...src.matchAll(/text\(\s*[^,]+,\s*('([^']*)'|String\(n\))/g)].map(m => m[2] != null ? m[2] : '#');
check('lettering: only STOP, 50, P and numbers', texts.length >= 4 && texts.every(t => ['STOP', '50', 'P', '#'].includes(t)), texts.join(' '));
try { const banned = require('./lib/prepovedana-imena.js'); const list = [].concat(...Object.values(banned).filter(Array.isArray));
  if (list) { const hit = list.filter(w => w && w.length > 2 && new RegExp('\\b' + String(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(src)); check('no forbidden names (tests/lib/prepovedana-imena.js)', hit.length === 0, hit.join(', ')); } } catch (e) { /* optional list */ }

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
