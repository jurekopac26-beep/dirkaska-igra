// Nevidni trikotniki vozil (look.frames.unseen): okvirji šip (js/render.js, glassFrames) dodajo nekaj deset trikotnikov, proračun vozila pa
// ostane isti. Pri vozilih, ki so z okvirji nad njim, izpiše trikotnike, ki jih z nobene strani ni videti (240 smeri, tudi od spodaj), ker jih
// zakriva isti del vozila. Ne štejejo: drugi deli (lahko odpadejo), šipe (se lomijo), okvirji in deli iz garaže (se menjajo).
//   node tools/okvirji-sip.js <id,id,…>       izpis za def.look.frames; node tools/okvirji-sip.js: vozila nad proračunom
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadCore, ROOT } = require('../tests/lib/core.js');
const THREE = require(path.join(ROOT, 'js/vendor/three.r128.min.js')), el = () => ({ getContext: () => null, width: 0, height: 0 });
const ctx = { THREE, Core: loadCore(), console, Math, JSON, Date, Map, Set, WeakMap, Float32Array, Uint32Array, Uint8Array, Uint16Array, Int16Array, Int8Array, Int32Array, Array, Object, Number, String, Error, isFinite, parseFloat, parseInt,
  atob: b => Buffer.from(b, 'base64').toString('binary'), performance: { now: () => 0 }, requestAnimationFrame() {}, window: { innerWidth: 800, innerHeight: 450, addEventListener() {} }, document: { createElement: el } };
ctx.globalThis = ctx; vm.createContext(ctx);
for (const [f, n] of [['js/world.js', 'World'], ['js/render.js', 'Render']]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8').replace('return { ext: EXT', 'return { __kit: kitEntry, ext: EXT') + `\n;globalThis.${n}=${n};`, ctx, { filename: f });
const over = (id) => { const i = ctx.Render.kitInfo(id); return i.tris.outer - i.budget.outer; };
if (!process.argv[2]) { for (const M of ctx.Core.MODELS) if (M.kit && !M.retired && over(M.id) > 0) console.log(M.id, '+' + over(M.id)); process.exit(0); }

const DIRS = Array.from({ length: 240 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 240, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
const AT = [[0.34, 0.33, 0.33], [0.9, 0.05, 0.05], [0.05, 0.9, 0.05], [0.05, 0.05, 0.9], [0.47, 0.47, 0.06], [0.06, 0.47, 0.47], [0.47, 0.06, 0.47]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const GL = [[0.1, 0.13, 0.19], [0.04, 0.05, 0.08]];
for (const id of process.argv[2].split(',')) {
  const M = ctx.Core.MODELS.find(m => m.id === id), fr = M.look && M.look.frames, was = fr && fr.unseen; if (was) delete fr.unseen;
  const G = ctx.Render.__kit(M).geo, U = G.userData, P = G.attributes.position.array, C = G.attributes.color.array, n = U.outerN / 3, need = over(id);
  const part = new Array(n).fill(''), own = new Uint8Array(n);   // (own: a garage part's or a frame's: neither left out nor hiding anything)
  for (const k in U.ranges) { const r = U.ranges[k].o; for (let i = r[0] / 3; i < r[1] / 3; i++) part[i] = k; }
  for (const r of U.frames) for (let i = r[0] / 3; i < r[1] / 3; i++) own[i] = 1;
  for (const k in U.deli || {}) { const o = U.deli[k], R = Array.isArray(o[0]) ? o : o.o ? o.o : [o]; for (const r of R) for (let i = Math.floor(r[0] / 3); i < r[1] / 3 && i < n; i++) own[i] = 1; }
  const T = [], by = {};
  for (let i = 0; i < n; i++) {
    const v = [0, 1, 2].map(j => [P[i * 9 + j * 3], P[i * 9 + j * 3 + 1], P[i * 9 + j * 3 + 2]]), e1 = sub(v[1], v[0]), e2 = sub(v[2], v[0]), m = cross(e1, e2), l = Math.hypot(...m) || 1;
    const mid = [0, 1, 2].map(k => (v[0][k] + v[1][k] + v[2][k]) * 1000 / 3), t = { i, v, e1, e2, n: m.map(x => x / l), key: mid.map(x => Math.round(x)).join(), firm: mid.every(x => Math.abs(x - Math.floor(x) - 0.5) > 0.02) };
    T.push(t); t.glass = GL.some(c => c.every((x, k) => Math.abs(C[i * 9 + k] - x) < 0.02));
    if (!own[i] && !t.glass) (by[part[i]] || (by[part[i]] = [])).push(t);
  }
  const hit = (o, d, t0) => (by[part[t0.i]] || []).some(t => {
    if (t === t0) return false; const p = cross(d, t.e2), det = dot(t.e1, p); if (Math.abs(det) < 1e-10) return false;
    const s = sub(o, t.v[0]), u = dot(s, p) / det; if (u < 0 || u > 1) return false;
    const q = cross(s, t.e1), w = dot(d, q) / det; return w >= 0 && u + w <= 1 && dot(t.e2, q) / det > 1e-4;
  });
  const seen = (t) => AT.some(b => { const o = [0, 1, 2].map(c => t.v[0][c] * b[0] + t.v[1][c] * b[1] + t.v[2][c] * b[2] + t.n[c] * 5e-4); return DIRS.some(d => dot(d, t.n) >= 0.05 && !hit(o, d, t)); });
  for (const t of T) t.out = !own[t.i] && !t.glass && t.firm && !seen(t);
  const keep = new Set(T.filter(t => !t.out).map(t => t.key)), list = [...new Set(T.filter(t => t.out && !keep.has(t.key)).map(t => t.key))];
  console.log(JSON.stringify({ id, need, unseen: list.length, list: list.slice(0, process.env.VSE ? 999 : Math.max(0, need)).join(' ') }));
  if (was) fr.unseen = was;
}
