// A puddle does not hold the car back, it splashes (the user's decision of 31. 12.; js/core.js CSSURF, NP.brkLs, LOOSE; js/pljusk.js), without a
// browser: the race in the rain is to the bit the race on the same road without its puddles, and the splash asks for no chance.
//   node tests/pljusk.test.js
// @run 60 s
// @run with ^js/(core|pljusk|sledi-tal)\.js$
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadCore, ROOT } = require('./lib/core.js');
let bad = 0, n = 0; const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + name + (detail === undefined ? '' : ': ' + detail)); };

// ---- 1. the race: the car on the autopilot, its place and speed with the puddles and without them, both physics, with and without the rain tyres
const C = loadCore(), def = C.TRACKS.find(d => d.rain), T = C.trackById ? C.trackById(def.id) : new C.Track(def);
const drive = (phys, tyres, sec) => {
  let a = 11; Math.random = () => { a = (a * 48271) % 2147483647; return a / 2147483647; };
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys, tyres, seed: 11, difficulty: 1, rain: 1 }); let wet = 0, h = 0;
  const f = new Float64Array(1), u = new Uint32Array(f.buffer), eat = (v) => { f[0] = v; h = (Math.imul(h ^ u[0], 16777619) ^ u[1]) >>> 0; };
  r.start(); for (let k = 0; k < sec * 120; k++) { C.aiControl(r.player, r, 1 / 120); r.step(1 / 120); for (const c of r.cars) { eat(c.x); eat(c.z); eat(c.vx); eat(c.vz); eat(c.h); for (const s of c.ws || []) if (s === 6) wet++; } }
  return { h, wet, s: Math.max(...r.cars.map(c => c.q.s)) };
};
check('there is a track with puddles of its own', !!def && T.puddles.length > 10, def && T.puddles.length);
for (const [phys, tyres] of [['cs', false], ['nova', true]]) {
  const a = drive(phys, tyres, 90), P = T.puddles, at = T.pudAt; T.puddles = []; T.pudAt = null; const b = drive(phys, tyres, 90); T.puddles = P; T.pudAt = at;
  check(`${phys}: the race with puddles is to the bit the race without them, wheels in the water on the way`, a.h === b.h && a.wet > 100 && b.wet === 0, `wheel-steps in a puddle ${a.wet} and ${b.wet}, the car at ${a.s.toFixed(1)} and ${b.s.toFixed(1)} m`);
}

// ---- 2. the splash in a context of its own, with a Math.random that counts its calls
{
  let drawn = 0, was = 0; const M = {}; for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = () => { drawn++; return 0.5; };
  const ctx = { Math: M, THREE: require(path.join(ROOT, 'js/vendor/three.r128.min.js')), console, Render: { ext: { sledi: { car: () => { was++; }, on: () => false } }, camera: null, scene: null } };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'pljusk.js'), 'utf8') + '\n;globalThis.J = Pljusk;', ctx);
  const X = ctx.Render, J = ctx.J; X.scene = new ctx.THREE.Scene(); drawn = 0;
  const track = { query: (x, z, i, q) => { q.i = q.a = 0; q.s = x; q.d = z; return q; }, hy: [0], yAt: () => 0 }, race = { track }, v = {}, w = {};
  const c = { m: { a: 1.2, b: 1.3, wid: 1.8 }, vx: 25, vz: 0, x: 0, y: 0, z: 0, ws: [0, 0, 0, 0], q: { i: 0 } }, go = (k, wet, view = v) => { for (let j = 0; j < k; j++) X.ext.sledi.car(view, c, race, c.x += 0.4, 0, 0, 1 / 60, wet); };
  const before = JSON.stringify(c.ws) + c.vx; go(30, 1); check('no puddle, no splash; the tracks on the ground are still drawn', J.born === 0 && was === 30, `${J.born} drops, ${was} calls`);
  c.ws = [6, 0, 0, 0]; go(1, 1); const one = J.born; go(29, 1); const all = J.born; check('a wheel in a puddle throws water: most of it at the first touch, more while it runs through', one > 10 && all > one, `${one}, then ${all} drops`);
  const P = J.mesh.geometry.attributes.aP.array, V = J.mesh.geometry.attributes.aV.array; let l = 0, r = 0, up = true, fin = true; for (let k = 0; k < all; k++) { if (V[k * 4 + 2] < 0) l++; else r++; if (!(V[k * 4 + 1] > 0)) up = false; for (let q = 0; q < 4; q++) if (!isFinite(P[k * 4 + q] + V[k * 4 + q])) fin = false; }
  check('the water goes up and to both sides, more of it away from the car', up && fin && l > r && r > 0, `${l} out, ${r} in`);
  c.ws = [0, 0, 0, 0]; if (J.mesh.onAfterRender) J.mesh.onAfterRender(); go(90, 1); check('one mesh, and none drawn once the drops are down', X.scene.children.length === 1 && J.mesh.layers.mask === 0);
  c.ws = [6, 6, 6, 6]; const b0 = J.born; go(30, 0); check('nothing on a dry road', J.born === b0); c.vx = 1; go(30, 1); check('nothing at a walking pace', J.born === b0); c.vx = 25; c.air = true; go(30, 1); check('nothing in the air', J.born === b0); c.air = false;
  for (let k = 0; k < 2000; k++) { X.ext.sledi.car(v, c, race, 0, 0, 0, 1 / 60, 1); X.ext.sledi.car(w, c, race, 9, 0, 0, 1 / 60, 1); } check('the drops stay within their one mesh', J.mesh.geometry.instanceCount === J.MAX && J.born > J.MAX, `${J.born} born, ${J.MAX} at most`);
  check('no chance asked for, the car left as it was', drawn === 0 && before === '[0,0,0,0]25', `${drawn} calls of Math.random`);
}
// ---- 3. the replay (drawn without the race's effects, its cars with no surfaces under their wheels): the splash there too, on the recording's time
{
  const ctx = { THREE: require(path.join(ROOT, 'js/vendor/three.r128.min.js')), console, Render: { ext: { sledi: { car: () => {}, on: () => false } }, camera: null, scene: null, frame: () => 7, attachRace: () => {} } };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'pljusk.js'), 'utf8') + '\n;globalThis.J = Pljusk;', ctx);
  const X = ctx.Render, J = ctx.J; X.scene = new ctx.THREE.Scene(); let sf = 6;
  const track = { query: (x, z, i, q) => { q.i = q.a = 0; q.s = x; q.d = z; return q; }, surface: () => sf, hy: [0], yAt: () => 0 }, c = { m: { a: 1.2, b: 1.3, wid: 1.8 }, vx: 25, vz: 0, x: 0, y: 0, z: 0, h: 0, ws: [0, 0, 0, 0], q: { i: 0 } }, race = { track, water: 1, cars: [c] };
  const live = () => { let n = 0; if (J.mesh) for (let i = 3; i < J.MAX * 4; i += 4) if (J.mesh.geometry.attributes.aP.array[i] > -1e5) n++; return n; };
  let t = 5; const go = (k, dt) => { let r; for (let i = 0; i < k; i++) { t += dt; c.x += 25 * dt; r = X.frame(1 / 60, 1, c, 'chase', { noFx: true, rdt: dt, rp: { t } }); } return r; };
  X.attachRace(race); const ret = go(30, 1 / 60), b = J.born; check('the replay: a wheel in a puddle throws water, the frame is drawn as ever', b > 30 && ret === 7 && c.ws.join() === '0,0,0,0', `${b} drops`);
  go(10, 0); check('the replay stands: no new drop, those in the air stay', J.born === b && live() > 0);
  sf = 0; t = 1; go(1, 0); check('moved along its timeline: no drop left hanging', live() === 0);
  sf = 6; go(30, 1 / 60); const m = live(); X.frame(1 / 60, 1, c, 'chase', { noFx: true }); const f = live(); X.frame(1 / 60, 1, c, 'chase', {}); check('a photo keeps the drops, the race after the replay starts without them', m > 0 && f === m && live() === 0);
  race.water = 0; const d = J.born; go(30, 1 / 60); check('a dry race: nothing in its replay', J.born === d);
}
console.log(bad ? `FAILED: ${bad} of ${n}` : `OK: all ${n} checks`); process.exit(bad ? 1 : 0);
