// The garage's screens painted in a worker (js/garage-videz.js: screenJob, screenW, sendPic, paint), when something goes wrong; no browser:
// the code's own text run with a stand-in worker, canvas, fetch and clock.
//  1. A car sent to the worker again is the last to be let go there: it is still there when a new one comes.
//  2. The worker silent: after 3 s the screen is painted on the page's thread; its late answer changes nothing. An answer in time is used.
//  3. A picture's file that did not come: painted on the page's thread, asked for again the next time, then painted by the worker.
//  4. A picture's file still on its way after 3 s: painted on the page's thread, not waited for again, not asked for twice; once there, used.
//  5. A worker that stays silent costs the 3 s once, not at every screen; it is asked again once it says something. No request is left behind.
//   node tests/garaza-delavec.test.js
// @run 5 s
// @run with ^js/garage-videz\.js$
'use strict';
const fs = require('fs'), path = require('path');
let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'garage-videz.js'), 'utf8');
const A = src.indexOf('let scrW = null, scrN = 0;'), B = src.indexOf('function tyreName()', A);
if (A < 0 || B < 0) { console.log('FAIL the worker\'s code not found in js/garage-videz.js'); process.exit(1); }
const code = src.slice(A, B), W = 4, H = 4, tick = () => new Promise(r => setImmediate(r));

class Canvas { constructor(w, h) { this.width = w; this.height = h; }
  getContext() { const c = this; return { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() { c.puts = (c.puts || 0) + 1; }, clearRect() { }, drawImage() { }, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }; } }

// the page's side with a worker of the test's own (post: what it is sent), files (get) and clock (late(ms): the timers up to then run)
function side(post, get) {
  const log = { here: 0, sent: [], w: null }, timers = new Map(); let tn = 0;
  const env = { painter: () => { }, paintHere: function* () { log.here++; }, cvs: [], st: { classic: false, drv: 'rwd' }, SCREEN: (i) => 'slika-' + i, tyreName: () => '', Garage3D: { atOnce: false },
    document: { createElement: () => new Canvas(0, 0) }, window: { Worker: 1, OffscreenCanvas: 1, createImageBitmap: 1, fetch: 1 }, URL: { createObjectURL: () => '', revokeObjectURL() { } }, Blob: class { },
    Worker: class { constructor() { log.w = this; } postMessage(q) { log.sent.push(q); post(q, this); } }, fetch: get, ImageData: class { },
    setTimeout: (f, ms) => { timers.set(++tn, { f, ms }); return tn; }, clearTimeout: (n) => { timers.delete(n); }, OffscreenCanvas: Canvas };
  const S = new Function(...Object.keys(env), code + '\nreturn { paint, sendCar, screenJob, scrs };')(...Object.values(env));
  const late = (ms) => { for (const [n, t] of [...timers]) if (t.ms <= ms) { timers.delete(n); t.f(); } };
  // (a screen's painting to its end; at: what happens at a step; null: still waiting after 200 steps)
  const paint = async (at) => { const g = S.paint(0, { width: W, height: H }, [[]], null); for (let k = 0; k < 200; k++) { const r = g.next(); if (r.done) return r.value; await tick(); if (at) at(k); } g.return(); return null; };
  return { S, log, late, paint, timers };
}
const file = async () => ({ ok: true, blob: async () => 'datoteka' }), answer = (w, n) => w.onmessage({ data: [n, new ArrayBuffer(W * H * 4)] });

(async () => {
  // 1. the worker's own code: the cars A B C D, A again, then E
  { const { S } = side(() => { }, file), out = []; const env = { painter: () => function* () { }, OffscreenCanvas: Canvas, createImageBitmap: async () => ({ width: W, height: H, close() { } }), postMessage: (m) => out.push(m) };
    const on = new Function(...Object.keys(env), 'let onmessage; (' + S.screenJob + ')(); return onmessage;')(...Object.values(env));
    const pic = () => ({ px: new Uint8Array(W * H * 4), w: W, h: H, wheels: [] });
    await on({ data: { url: 's', img: 'datoteka' } }); for (const key of ['A', 'B', 'C', 'D', 'A', 'E']) await on({ data: { key, side: pic(), top: pic() } });
    for (const [n, key] of ['A', 'B', 'C', 'D', 'E'].entries()) await on({ data: { n, url: 's', W, H, i: 0, k: 0, nums: [], key } });
    const has = out.filter(m => m[1]).map(m => 'ABCDE'[m[0]]).join('');
    check('a car sent again is the last let go: after A B C D A E the worker has all but B', has === 'ACDE', has); }

  // 2. the worker silent, its answer late; then one in time
  { let say = false; const t = side((q, w) => { if (q.n && say) answer(w, q.n); }, file);
    const early = [], r = await t.paint((k) => { if (k === 20) { t.late(2000); early.push(t.log.here); } if (k === 40) { early.push(t.log.here); t.late(4000); } });
    check('the worker silent: painted on the page\'s thread after about 3 s (not after 2, before 4)', !!r && !r.px && t.log.here === 1 && early.join() === '0,0', JSON.stringify({ done: !!r, here: t.log.here, early }));
    const q = t.log.sent.find(m => m.n); let err = ''; const puts = r ? r.cv.puts || 0 : 0; try { if (q) answer(t.log.w, q.n); } catch (e) { err = e.message; } await tick();
    check('its late answer: no picture put on the screen again', !!r && !r.px && !err && (r.cv.puts || 0) === puts && t.log.here === 1, err);
    say = true; const r2 = await t.paint();
    check('an answer in time: the worker\'s picture, none painted here, no timer left', !!r2 && !!r2.px && t.log.here === 1 && !t.timers.size, JSON.stringify({ here: t.log.here, timers: t.timers.size })); }

  // 3. the picture's file: the first time it does not come
  { let n = 0; const t = side((q, w) => { if (q.n) answer(w, q.n); }, async () => { if (!n++) throw new Error('omrežje'); return file(); });
    const r1 = await t.paint(), here = t.log.here, r2 = await t.paint(), r3 = await t.paint();
    check('a file that did not come: painted on the page\'s thread', !!r1 && !r1.px && here === 1, 'here ' + here);
    check('asked for again the next time and painted by the worker; once there, not asked for any more', !!r2 && !!r2.px && !!r3 && !!r3.px && t.log.here === 1 && n === 2, JSON.stringify({ fetches: n, here: t.log.here })); }

  // 4. the picture's file: on its way for ever, then there after all
  { let n = 0, come; const t = side((q, w) => { if (q.n) answer(w, q.n); }, () => { n++; return new Promise(r => { come = () => r({ ok: true, blob: async () => 'datoteka' }); }); });
    const early = [], r1 = await t.paint((k) => { if (k === 20) { t.late(2000); early.push(t.log.here); } if (k === 40) { early.push(t.log.here); t.late(4000); } });
    check('a file still on its way: painted on the page\'s thread after about 3 s (not after 2, before 4)', !!r1 && !r1.px && t.log.here === 1 && early.join() === '0,0', JSON.stringify({ done: !!r1, here: t.log.here, early }));
    const r2 = await t.paint();
    check('the next time: painted at once, not waited for and not asked for again', !!r2 && !r2.px && t.log.here === 2 && n === 1, JSON.stringify({ done: !!r2, here: t.log.here, fetches: n }));
    come(); for (let k = 0; k < 5; k++) await tick(); const puts = r1 ? r1.cv.puts || 0 : 0, r3 = await t.paint();
    check('there after all: nothing put on the screen by itself, the next one painted by the worker', !!r3 && !!r3.px && !puts && t.log.here === 2 && n === 1 && !t.timers.size, JSON.stringify({ puts, here: t.log.here, fetches: n, timers: t.timers.size })); }

  // 5. the worker silent for good, then awake; a painting let go halfway
  { let say = false; const t = side((q, w) => { if (q.n && say) answer(w, q.n); }, file), asked = () => t.log.sent.filter(m => m.n);
    await t.paint((k) => { if (k === 20) t.late(4000); });
    check('the worker silent: its request not kept', t.S.scrs.size === 0, 'kept ' + t.S.scrs.size);
    const r2 = await t.paint(), r3 = await t.paint();
    check('the next screens: painted here at once, no 3 s more, the worker not asked', !!r2 && !r2.px && !!r3 && !r3.px && t.log.here === 3 && asked().length === 1, JSON.stringify({ done: [!!r2, !!r3], here: t.log.here, asked: asked().length }));
    say = true; answer(t.log.w, asked()[0].n); const r4 = await t.paint();
    check('it said something: asked again, its picture used', !!r4 && !!r4.px && t.log.here === 3, JSON.stringify({ here: t.log.here }));
    say = false; const g = t.S.paint(0, { width: W, height: H }, [[]], null); for (let k = 0; k < 5; k++) { g.next(); await tick(); } const open = t.S.scrs.size; g.return();
    check('a painting let go halfway: its request and timer not kept', open === 1 && t.S.scrs.size === 0 && !t.timers.size, JSON.stringify({ open, kept: t.S.scrs.size, timers: t.timers.size })); }
  if (bad) { console.log(bad + ' failed'); process.exit(1); }
})();
