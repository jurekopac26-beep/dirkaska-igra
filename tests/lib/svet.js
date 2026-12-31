// A track's world built in Node, no browser: js/data/drzave.js, js/world.js, js/tex.js and every js/world-*.js of index.html in a context of their own, with a canvas
// that draws nothing (the textures are blank, the geometry is the game's). For the tests of what stands where (tests/zurich.test.js).
//   const { T, scene, out, THREE, ctx } = buildWorld(C, 'zurich');
// opts.pred(ctx): called when js/world.js is loaded and before the worlds' own files, which take its functions as they load (tests/skale-tla.test.js counts the rocks there).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');

function buildWorld(C, id, opts) {
  const THREE = require(path.join(ROOT, 'js/vendor/three.r128.min.js'));
  const g2d = () => new Proxy({}, {
    get: (t, k) => k in t ? t[k]
      : k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.length > 2 ? [a[2], a[3]] : a; return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; }
      : k === 'measureText' ? () => ({ width: 10 })
      : /Gradient|createPattern/.test(k) ? () => ({ addColorStop() {} }) : () => {},
    set: (t, k, v) => { t[k] = v; return true; },
  });
  const canvas = () => ({ width: 300, height: 150, style: {}, getContext() { return this.g || (this.g = g2d()); } });
  const ctx = { THREE, Core: C, TRACK_DEFS: C.TRACKS, console, setTimeout, performance: { now: () => Date.now() }, requestAnimationFrame() {}, atob: b => Buffer.from(b, 'base64').toString('binary'), btoa: b => Buffer.from(b, 'binary').toString('base64'), URLSearchParams, queueMicrotask,
    document: { createElement: canvas }, window: { THREE, innerWidth: 844, innerHeight: 390, addEventListener() {} } };
  for (const k of ['Math', 'JSON', 'Date', 'Map', 'Set', 'WeakMap', 'Array', 'Object', 'Number', 'String', 'Error', 'RegExp', 'isFinite', 'parseFloat', 'parseInt', 'Promise', 'ArrayBuffer', 'DataView',
    'Float32Array', 'Float64Array', 'Uint32Array', 'Uint16Array', 'Uint8Array', 'Uint8ClampedArray', 'Int32Array', 'Int16Array', 'Int8Array']) ctx[k] = global[k];
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  const run = (f, tail) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8') + (tail || ''), ctx, { filename: f });
  run('js/data/drzave.js'); // the countries' road look, read by js/world-cesta.js as it loads
  run('js/world.js', '\n;globalThis.World = World;');
  if (opts && opts.pred) opts.pred(ctx);
  ctx.Tramvaj = require(path.join(ROOT, 'js/tramvaj.js'));   // (the trams' shape and routes, js/world-zurich.js)
  run('js/tex.js', '\n;globalThis.Tex = Tex;');
  if (fs.existsSync(path.join(ROOT, `js/data/${id}.js`))) run(`js/data/${id}.js`);
  // in index.html's order, the track's own file too: the look a file of its own hands to js/world-rbring.js (API.rbLook) is read as that one loads
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), own = `js/world-${id}.js`, done = new Set();
  // opts.podatki: also the shared tables of js/data (the plants' species, the fences, the hedges), as the game has them
  const RE = opts && opts.podatki ? /<script src="(js\/(?:world-|data\/(?:ograje|vrste|zivice)\.js)[^"?]*)/g : /<script src="(js\/world-[^"?]+)/g;
  for (const m of html.matchAll(RE)) { run(m[1]); done.add(m[1]); }
  if (!done.has(own) && fs.existsSync(path.join(ROOT, own))) run(own);
  const T = new C.Track(C.TRACKS.find(t => t.id === id)), scene = new THREE.Scene();
  const tex = new Proxy({}, { get: (t, k) => typeof k === 'symbol' ? undefined : k in t ? t[k] : (t[k] = Object.assign(new THREE.Texture(), { name: String(k), image: { width: 4, height: 4 } })) });
  const out = ctx.World.build(scene, T, tex, Object.assign({ density: 1, tier: 2 }, opts));
  scene.updateMatrixWorld(true);
  return { T, scene, out, THREE, ctx };
}

module.exports = { buildWorld };
