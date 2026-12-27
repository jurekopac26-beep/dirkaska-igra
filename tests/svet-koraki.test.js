// The world built in steps (Render.buildWorldSteps with World.begin, World.step, World.build, World.afterBuild), no browser: js/render.js asks
// `if (World.begin)` and js/znamenitost.js `World.afterBuild || ...`, so an export lost in a merge skips the steps without an error and the race
// starts with one long frozen frame. Here the game's own Render runs in Node (a WebGL renderer that draws nothing) and has to stop between the
// world's pieces. The rule follows the code: as soon as any file of js/ uses the steps, all of it must be there and run; while none does, only
// the whole build is checked and the test says so.
//   node tests/svet-koraki.test.js
// @run 30 s
// @run with ^js/(world|render|znamenitost|game)\.js$
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadCore } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');

const ROOT = path.join(__dirname, '..'), TRACK = 'dades', NAMES = ['begin', 'step', 'afterBuild'];
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const code = (f) => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').replace(/(^|\s)\/\/.*$/gm, '$1');   // (without the comments: they name the exports too)

// ---- who uses the steps ----
const files = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => [f, code(f)]);
const usedBy = (re) => files.filter(([, s]) => re.test(s)).map(([f]) => f);
const uses = Object.fromEntries(NAMES.map(k => [k, usedBy(new RegExp(`\\bWorld\\.${k}\\b`))]));
const stepsBy = usedBy(/\bbuildWorldSteps\b/);

// ---- the game's Render in Node ----
const C = loadCore(), { T, THREE, ctx } = buildWorld(C, TRACK), W = ctx.World;
const nothing = (o) => new Proxy(o, { get: (t, k) => k in t ? t[k] : (t[k] = () => null), set: (t, k, v) => { t[k] = v; return true; } });
ctx.THREE = Object.assign(Object.create(THREE), { WebGLRenderer: function () {
  return nothing({ capabilities: { getMaxAnisotropy: () => 1, isWebGL2: true }, shadowMap: { render() {} }, info: { render: {}, memory: {} }, extensions: { get: () => null, has: () => false } }); } });
for (const k of ['HTMLCanvasElement', 'HTMLImageElement', 'ImageBitmap']) ctx[k] = class {};
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/render.js'), 'utf8') + '\n;globalThis.Render = Render;', ctx, { filename: 'js/render.js' });
const Render = ctx.Render;
Render.init({ style: {}, getContext: () => null });

// the meshes of a world: how many, their vertices, the sum of the positions
const sum = (w) => { let m = 0, v = 0, s = 0; w.root.traverse(o => { const p = o.geometry && o.geometry.attributes.position; if (!p) return; m++; v += p.count; const a = p.array; for (let i = 0; i < a.length; i++) s += a[i] * (1 + i % 7); });
  return `${m} meshes, ${v} vertices, ${s.toFixed(3)}`; };
const tick = () => new Promise(r => setTimeout(r, 0));

(async () => {
  const has = NAMES.filter(k => k in W), planned = stepsBy.length || has.length || NAMES.some(k => uses[k].length);
  if (!planned) {
    console.log('NOTE this code has no build in steps yet (no World.begin, World.step, World.afterBuild or buildWorldSteps in js/): only the whole build is checked');
    const w = Render.buildWorld(T, 1, 2);
    check('the whole build: Render.buildWorld gives the world', !!(w && w.root && w.root.children.length), w && w.root ? sum(w) : 'no world');
    return;
  }
  for (const k of NAMES) check(`World.${k} is a function`, typeof W[k] === 'function', `${typeof W[k]}; used by ${uses[k].join(', ') || 'no file'}`);
  check('Render.buildWorldSteps is a function', typeof Render.buildWorldSteps === 'function', `${typeof Render.buildWorldSteps}; in ${stepsBy.join(', ') || 'no file'}`);

  // the render's own way: how many times it stops before World.build takes the world
  const build0 = W.build;
  let args = null, stops = 0, early = false, ran = 0, world = null, err = null;
  W.build = function (...a) { args = args || a; return build0.apply(this, a); };
  try {
    const g = Render.buildWorldSteps(T, 1, 2);
    for (;;) {
      const r = g.next(); if (r.done) { world = r.value; break; }
      if (!args) stops++;
      if (stops === 1 && !args && typeof W.afterBuild === 'function') W.afterBuild(() => { ran++; });   // (a landmark that came while the world is being built)
      await tick(); if (!args && ran) early = true;
    }
  } catch (e) { err = e; }
  W.build = build0;
  check('Render.buildWorldSteps runs to its end', !err && !!(world && world.root), err ? String(err.message) : '');
  check('Render.buildWorldSteps stops between the pieces of the world, before World.build takes it (at least 3 times)', stops >= 3, `${stops} stops`);
  if (world && world.root) {
    const steps = sum(world);   // (before World.update: it moves things)
    W.update(world, 0.1, { x: T.px[0], y: 0, z: T.pz[0] }, new THREE.PerspectiveCamera(30, 16 / 9, 4, 700)); await tick();
    check('World.afterBuild: waits for the world, then runs once', !early && ran === 1, `${early ? 'too early, ' : ''}${ran} times`);
    let now = 0; if (typeof W.afterBuild === 'function') W.afterBuild(() => { now++; });
    check('World.afterBuild: at once when no build is under way', now === 1, `${now} times`);
    const whole = sum(build0.call(W, new THREE.Scene(), ...args.slice(1)));
    check('the world built in steps is the same as the whole build', steps === whole, steps === whole ? steps : `${steps} / ${whole}`);
  }
})().catch(e => { bad++; console.log('FAIL ' + (e && e.stack || e)); }).then(() => {
  console.log(bad ? `${bad} of ${n} checks FAILED` : `all ${n} checks passed`);
  process.exit(bad ? 1 : 0);
});
