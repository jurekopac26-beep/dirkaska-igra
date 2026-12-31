// A puddle does not hold the car back, it splashes (the user's decision of 31. 12.; js/core.js CSSURF, NP.brkLs, LOOSE; js/pljusk.js), without a
// browser: the race in the rain is to the bit the race on the same road without its puddles, and the splash asks for no chance.
//   node tests/pljusk.test.js
// @run 60 s
// @run with ^js/(core|pljusk|sledi-tal|world-dez)\.js$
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
  X.attachRace({ track: { snowK: 1 }, cars: [] }); check('no splash made for a race in the snow', !J.mesh && X.scene.children.length === 0);
  const track = { query: (x, z, i, q) => { q.i = q.a = 0; q.s = x; q.d = z; return q; }, surface: () => sf, hy: [0], yAt: () => 0 }, c = { m: { a: 1.2, b: 1.3, wid: 1.8 }, vx: 25, vz: 0, x: 0, y: 0, z: 0, h: 0, ws: [0, 0, 0, 0], q: { i: 0 } }, race = { track, water: 1, cars: [c] };
  const live = () => { let n = 0; if (J.mesh) for (let i = 3; i < J.MAX * 4; i += 4) if (J.mesh.geometry.attributes.aP.array[i] > -1e5) n++; return n; };
  let t = 5; const go = (k, dt) => { let r; for (let i = 0; i < k; i++) { t += dt; c.x += 25 * dt; r = X.frame(1 / 60, 1, c, 'chase', { noFx: true, rdt: dt, rp: { t } }); } return r; };
  X.attachRace(race); check('the mesh is in the scene when the race is set up, for Render.precompile, and not drawn', !!J.mesh && J.mesh.parent === X.scene && J.mesh.layers.mask === 0);
  { const v0 = {}, m = []; for (const w of [0, 0, 0, 1, 1]) { X.ext.sledi.car(v0, { ...c, ws: [0, 0, 0, 0] }, race, 0, 0, 0, 1 / 60, w); m.push(J.mesh.layers.mask); } check('a dry road: not even the first draw; it comes with the rain', m.join('') === '00011', m.join('')); }
  const ret = go(30, 1 / 60), b = J.born; check('the replay: a wheel in a puddle throws water, the frame is drawn as ever', b > 30 && ret === 7 && c.ws.join() === '0,0,0,0', `${b} drops`);
  go(10, 0); check('the replay stands: no new drop, those in the air stay', J.born === b && live() > 0);
  sf = 0; t = 1; go(1, 0); check('moved along its timeline: no drop left hanging', live() === 0);
  sf = 6; go(30, 1 / 60); const m = live(); X.frame(1 / 60, 1, c, 'chase', { noFx: true }); const f = live(); X.frame(1 / 60, 1, c, 'chase', {}); check('a photo keeps the drops, the race after the replay starts without them', m > 0 && f === m && live() === 0);
  race.water = 0; const d = J.born; go(30, 1 / 60); check('a dry race: nothing in its replay', J.born === d);
}
// ---- 4. the puddles of the wet look (js/world-dez.js, drawn by the road's shader alone: World.dez.lisa): the player and the rivals, the open road's
// traffic and the replay; that lisa() has them where the graphics chip draws them: tests/browser/lise.test.mjs
{
  let drawn = 0; const M = {}; for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = () => { drawn++; return 0.5; };
  const ctx = { Math: M, THREE: require(path.join(ROOT, 'js/vendor/three.r128.min.js')), console, Render: { ext: { sledi: { car: () => {}, on: () => false } }, camera: null, scene: null, frame: () => 7, attachRace: () => {} } };
  vm.createContext(ctx); const H = ctx.THREE; ctx.World = { build: () => ({ root: new H.Group(), dyn: {} }), update: () => {} };
  vm.runInContext(['world-dez', 'pljusk'].map(f => fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8')).join('\n;') + '\n;globalThis.J = Pljusk;', ctx);
  const X = ctx.Render, W = ctx.World, D = W.dez, J = ctx.J; X.scene = new H.Scene(); X.camera = new H.PerspectiveCamera(); drawn = 0;
  const world = (id, season) => W.build(X.scene, { def: { id } }, {}, { season }), share = (w) => { let k = 0; for (let i = 0; i < 40000; i++) if (D.lisa((i % 200) * 1.7, Math.floor(i / 200) * 1.7, w)) k++; return k / 40000; };
  world('izoard', 'winter'); const snow = share(1); world('cs'); const none = share(1); world('izoard'); const wet = share(1), dry = share(0);
  check('the puddles of the wet look: some of the road in the rain, none when it is dry, in the snow or on a track without the look', wet > 0.05 && wet < 0.25 && dry === 0 && snow === 0 && none === 0, `${(wet * 100).toFixed(1)} %`);
  const track = { query: (x, z, i, q) => { q.i = q.a = 0; q.s = x; q.d = z; return q; }, surface: () => 0, hy: [0], yAt: () => 0 }, m = { a: 1.2, b: 1.3, wid: 1.8 };
  const c = { m, vx: 25, vz: 0, x: 0, y: 0, z: 0, h: 0, ws: [0, 0, 0, 0], q: { i: 0 } }, race = { track, cars: [c], rain: 1, water: 1 }, v = {};
  // a car straight along x: drops only at the frames with a wheel in a puddle, and at each first touch
  let inP = 0, wrong = 0, met = 0; const wheels = (o, a, b, w) => [[a, -w], [a, w], [-b, -w], [-b, w]].some(([l, q]) => D.lisa(o.x + l, o.z + q, race.water));
  for (let k = 0; k < 900; k++) { X.camera.position.x = c.x = k * 0.4; const b = J.born; X.ext.sledi.car(v, c, race, c.x, c.z, 0, 1 / 60, 1); const now = wheels(c, 1.2, 1.3, 1.8 * 0.43); if (now) { inP++; if (J.born > b) met++; } else if (J.born > b) wrong++; }
  check('the player\'s and the rivals\' wheels splash in them, and nowhere else', inP > 60 && met > inP * 0.6 && wrong === 0, `${met} of ${inP} frames in a puddle with new drops, ${wrong} outside`);
  const b1 = J.born; race.water = 0.02; for (let k = 0; k < 900; k++) X.ext.sledi.car(v, c, race, X.camera.position.x = c.x = k * 0.4, 0, 0, 1 / 60, 0.02); check('a road dried up: no splash', J.born === b1); race.water = 1;
  // the traffic: only what moves, on its wheels, near the camera
  const t = { x: 0, y: 0, z: 0, h: 0, v: 20, st: 0, len: 4.4, wid: 1.8, i: 0 }; race.tf = { veh: [t] }; race.cars = []; X.attachRace(race);
  const go = (o, opt) => { Object.assign(t, { v: 20, st: 0, off: false }, o); const b = J.born; for (let k = 0; k < 900; k++) { t.x = k * 0.34; X.camera.position.set(t.x - 10, 2, o && o.far ? 200 : 0); X.frame(1 / 60, 1, c, 'chase', opt || {}); } return J.born - b; };
  const run = go({}), still = [go({ v: 0 }), go({ st: 1 }), go({ off: true }), go({ far: 1 }), go({}, { noFx: true })];
  check('the open road\'s traffic splashes too; not one that stands, is knocked away, is not there or is far, and none in a pause', run > 100 && still.every(k => k === 0), `${run} drops, ${still.join(' ')}`);
  // the traffic in the replay: where the recording moves it, as in the drive (drawn with noFx, on the recording's time); one it leaves standing with the race's speed, or a replay that stands: none
  const rpT = (move, rdt) => { Object.assign(t, { v: 20, st: 0, off: false, x: 0 }); race.cars = []; X.frame(1 / 60, 1, c, 'chase', {}); const b = J.born; for (let k = 0; k < 900; k++) { if (move) t.x = k * 0.34; X.camera.position.set(k * 0.34 - 10, 2, 0); X.frame(1 / 60, 1, c, 'chase', { noFx: true, rdt, rp: { t: 5 + k * rdt } }); } const n = J.born - b; X.frame(1 / 60, 1, c, 'chase', {}); return n; };
  let wetX = 0; while (!wheels({ x: wetX, z: 0 }, 1.32, 1.32, 1.8 * 0.43)) wetX += 0.1;
  const rm = rpT(true, 1 / 60), rs = rpT(true, 0); Object.assign(t, { x: wetX }); race.cars = []; X.camera.position.set(wetX - 10, 2, 0); const b2 = J.born; for (let k = 0; k < 60; k++) X.frame(1 / 60, 1, c, 'chase', { noFx: true, rdt: 1 / 60, rp: { t: 5 + k / 60 } }); const rq = J.born - b2; X.frame(1 / 60, 1, c, 'chase', {});
  check('the traffic splashes in the replay where it drives there, not where it stands in a puddle, nor while the replay stands', rm > 100 && Math.abs(rm - run) < run * 0.2 && rs === 0 && rq === 0, `${rm} drops (the drive ${run}), ${rs} and ${rq}`);
  // the replay, twice: the same drops
  race.tf = null; race.cars = [c]; const rec = () => { let q = 0; const b = J.born; for (let k = 0; k < 600; k++) { X.camera.position.set(c.x = k * 0.4, 2, 0); X.frame(1 / 60, 1, c, 'chase', { noFx: true, rdt: 1 / 60, rp: { t: 5 + k / 60 } }); } q = J.born - b; X.frame(1 / 60, 1, c, 'chase', {}); return q; };
  const r1 = rec(), r2 = rec(); check('the replay splashes in them, as often each time', r1 > 100 && Math.abs(r1 - r2) <= 4, `${r1} and ${r2} drops`);
  check('and no chance asked for', drawn === 0, `${drawn} calls of Math.random`);
}
console.log(bad ? `FAILED: ${bad} of ${n}` : `OK: all ${n} checks`); process.exit(bad ? 1 : 0);
