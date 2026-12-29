// A tap on the car in the garage without shelves (js/garage-klik.js, 29. 12. 2026): the part tapped, and that part alone, is outlined and
// its choices open; no tap is lost.
//  1. Cars of every kind of body: each part a finger can reach in the home view is tapped in its middle (a real touch): its choices open,
//     and what is outlined is that part's own and nothing else. The wing: the wing alone, no sill, no bumper, no splitter; a factory
//     spoiler that is a piece of the boot lid goes with the boot.
//  2. Every part the shop has for the car is in the menu »Odpri meni«: there is no shelf left to buy it from.
//  3. No tap is lost: one in the middle of a fitting show opens its part after it; a tap in every single frame of a show and of the second
//     after it, each on another part than the one before: whenever the show is not running, the part tapped last is open (a tap in a show's
//     last frames and the first one after it used to be lost); a short tap on a page that stands still for a second counts too.
//  4. No shelves and no old menu on the page; the arrows for the car, the car/truck switch and the way back are where they were and work.
// (The outline itself, read off the picture: garaza-obris-dela.)
//   node tests/browser/garaza-klik.test.mjs
// @run 240 s
// @run with ^js\/(garage|garage3d|garage-klik|garage-shop)\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-klik'), srv = await serve(), browser = await launch(), J = JSON.stringify;
// Bodies of every kind: a factory spoiler on the boot lid (levs, kuna), a wing beside a splitter and a diffuser (kozorog, tiger), panels
// cut out of the shell (muscle, srsen), a pick-up, a formula, a truck.
const CARS = ['levs', 'kuna', 'kozorog', 'tiger', 'srsen', 'muscle', 'truck', 'formula', 'cisterna'];
// What may be lit with a part: the names of the body's ranges; »own« = the part's own objects (kit, cut-out panels, wheels).
const MAY = { krilo: /^(spoiler|wing|aero:krilo)$/, aero: /^(own|bumper[FR]|splitter|diffuser|plate|head[LR]|aero:aero)$/, vrata: /^(own|door.*|mirror[LR]|win:door.*)$/,
  hauba: /^(own|hood|cover|head[LR]|tail[LR]|part:hauba)$/, prtljaznik: /^(own|trunk|tailgate|spoiler|plate|wiperRear|tail[LR]|aero:krilo)$/, zarometi: /^(own|head[LR])$/, zadnje_luci: /^(own|tail[LR])$/,
  ogledala: /^(own|mirror[LR])$/, maska: /^(own|grille)$/, zatemnitev: /^(own|win:door.*|door.*)$/, platisca: /^(own|wheel)$/ };

async function open(q) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'muscle', lang: 'sl', sound: false, guide: 1, flag: '' })));
  await page.goto(srv.base + '/garaza.html' + q); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { const G = Garage3D, p = WebGL2RenderingContext.prototype, full = {};
    // (the drawing itself is only wanted for the pictures: without it the page runs at its full pace here too)
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) full[k] = p[k];
    window.__draw = (on) => { for (const k in full) p[k] = on ? full[k] : function () {}; };
    __garage.hold = true;
    window.__adv = async (sec, step = 0.25) => { for (let t = 0; t < sec; t += step) { __garage.advance(step); await new Promise(r => setTimeout(r)); } };
    window.__until = async (f, max, step) => { let n = 0; while (!f() && n++ < max) await __adv(step, step); return n; };
    window.__pp = (x, y) => { const c = G.renderer.domElement, r = c.getBoundingClientRect(), k = c.clientWidth / r.width; return [(x - r.left) * k, (y - r.top) * k]; };
    // (the parts a finger can reach now: for each its point with the most of its own round it, on the page)
    window.__parts = (K = 9) => { const c = G.renderer.domElement, at = new Map(), out = {};
      for (let y = K; y < innerHeight; y += K) for (let x = K; x < innerWidth; x += K) { if (document.elementFromPoint(x, y) !== c) continue; const h = GarageKlik.P.partAt(...__pp(x, y)); if (h) at.set(x + ',' + y, h.el); }
      for (const [k, el] of at) { const [x, y] = k.split(',').map(Number); let n = 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (at.get((x + i * K) + ',' + (y + j * K)) === el) n++; if (!out[el] || n > out[el][2]) out[el] = [x, y, n]; }
      return out; };
    // (what is outlined, by name)
    window.__lit = () => { G.frame(0.03); const c = G.cur, r = new Set(), A = c.parts && c.parts.aero, it = A ? A.userData.items : [], inn = (o, q) => { for (; o; o = o.parent) if (o === q) return true; return false; };
      if (!G._dbg.dimOnly.ob) return null;
      c.root.traverse(o => { if (!o.isMesh || !(o.layers.mask & 64)) return; const l = o.userData.lit; if (typeof l === 'string') return void r.add(l === 'deli' ? 'own' : l); const t = it.find(t => inn(o, t.o)); if (t) return void r.add('aero:' + (t.from === 'drop' || t.from === 'up' ? 'krilo' : 'aero'));
        r.add(o === c.v.body ? 'BODY' : (c.wheels || []).some(w => w.obj && inn(o, w.obj)) ? 'wheel' : 'own'); }); return [...r]; };
    window.__st = () => ({ st: GarageKlik.M.root.dataset.st, el: GarageKlik.M.st.el, busy: G.busy }); });
  return { page, errors, ctx, st: () => page.evaluate(() => __st()), tap: async (p) => { await page.touchscreen.tap(p[0], p[1]); } };
}

const { page, errors, ctx, st, tap } = await open('');
await page.evaluate(() => __draw(false));

// 1, 2. Part by part, car by car.
for (const car of CARS) {
  await page.evaluate(async (car) => { GarageKlik.back(); __garage.hold = false; __garage.pickCar(car); const t = performance.now(); while ((__garage.S.car !== car || Garage3D.busy) && performance.now() - t < 30000) await new Promise(r => setTimeout(r, 15)); __garage.hold = true; await __until(() => !Garage3D.moving && !Garage3D.busy, 40, 0.25); }, car);
  const P = await page.evaluate(() => __parts()), seen = [], bad = [];
  for (const el in P) { if (el === 'barva') continue;
    await tap(P[el]); const r = await page.evaluate(() => { const s = __st(); return { ...s, lit: __lit() }; });
    seen.push(el + ':' + (r.lit || []).join('+')); if (r.st !== 'del' || r.el !== el || !r.lit || !r.lit.length || !MAY[el] || !r.lit.every(n => MAY[el].test(n))) bad.push({ el, at: P[el], ...r });
    await page.evaluate(async () => { GarageKlik.back(); await __until(() => !Garage3D.moving, 40, 0.25); }); }
  T.check(`${car}: every part tapped opens its own choices and is outlined alone`, seen.length >= 3 && !bad.length, J(bad.length ? bad : seen).slice(0, 700));
  const M = await page.evaluate((car) => { const E = Object.keys(GarageKlik.P.EL).filter(e => __garage.shows(e, car)), m = GarageKlik.M.moji().flatMap(g => g[2]); return { n: E.length, gone: E.filter(e => !m.includes(e)) }; }, car);
  T.check(`${car}: every part of the shop is in the menu`, M.n >= 5 && !M.gone.length, J(M));
}

// 3. A show in the way of the finger.
const other = (last) => page.evaluate((last) => { const c = Garage3D.renderer.domElement, K = 22, L = window.__grid || (window.__grid = (() => { const a = []; for (let y = 60; y < innerHeight; y += K) for (let x = 10; x < innerWidth; x += K) a.push([x, y]); return a.sort((p, q) => (p[0] * 7 + p[1] * 13) % 31 - (q[0] * 7 + q[1] * 13) % 31); })());
  for (const [x, y] of L) { if (document.elementFromPoint(x, y) !== c) continue; const h = GarageKlik.P.partAt(...__pp(x, y)); if (h && h.el !== last && h.el !== 'barva') return { p: [x, y], el: h.el }; } return null; }, last);
await page.evaluate(async () => { GarageKlik.back(); __garage.hold = false; __garage.pickCar('levs'); const t = performance.now(); while ((__garage.S.car !== 'levs' || Garage3D.busy) && performance.now() - t < 30000) await new Promise(r => setTimeout(r, 15)); __garage.hold = true; await __until(() => !Garage3D.moving && !Garage3D.busy, 40, 0.25); });
{ await page.evaluate(async () => { __garage.fit('krilo', [1, 0]); await __adv(3); });
  const b = (await st()).busy, o = await other('krilo'); if (o) await tap(o.p); const during = await st(); const n = await page.evaluate(() => __until(() => !Garage3D.busy, 200, 0.25)), r = await st();
  T.check('one tap in the middle of a fitting show: its part opens as soon as the show is over', b && !!o && during.busy && n > 0 && !r.busy && r.st === 'del' && r.el === o.el, J({ b, o, during, n, r })); }
{ await page.evaluate(() => { GarageKlik.back(); __garage.fit('platisca', [2, 0]); }); const bad = []; let last = null, taps = 0, shows = 0, after = 0, i = 0;
  // (from the show's first frame, so the taps also hurry it as a player's would)
  for (; i < 900 && after < 30; i++) { const o = await other(last); if (o) { await tap(o.p); last = o.el; taps++; } await page.evaluate(() => __adv(1 / 30, 1 / 30)); const s = await st(); if (s.busy) { shows++; continue; } after++; if (last && (s.st !== 'del' || s.el !== last)) bad.push({ i, after, want: last, ...s }); }
  T.check('a tap in every frame of a show and of the second after it: the last one tapped is always the one open', shows > 20 && after === 30 && taps > shows * 0.6 && !bad.length, J({ frames: i, shows, taps, bad: bad.slice(0, 5) })); }
{ await page.evaluate(async () => { GarageKlik.back(); await __until(() => !Garage3D.moving, 40, 0.25); }); const P = await page.evaluate(() => __parts()), el = P.vrata ? 'vrata' : Object.keys(P)[0], cdp = await ctx.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: P[el][0], y: P[el][1] }] });
  const still = page.evaluate(() => { const t = performance.now(); while (performance.now() - t < 900); return performance.now() - t; }); await new Promise(r => setTimeout(r, 80));
  const up = cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }), [ms] = await Promise.all([still, up]), r = await st();
  T.check('a short tap on a page that stands still for a second counts', ms >= 900 && r.st === 'del' && r.el === el, J({ ms, el, r })); }

// 4. The room and the page round it.
{ await page.evaluate(async () => { GarageKlik.back(); await __until(() => !Garage3D.moving, 40, 0.25); });
  const r = await page.evaluate(() => { const see = (s) => { const e = document.querySelector(s); if (!e) return false; const b = e.getBoundingClientRect(), h = b.width && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!h && (h === e || e.contains(h)); }; let shelf = 0;
    Garage3D.scene.traverse(o => { if (/^(rgl|regal|shelf)/i.test(o.name || '')) shelf++; }); return { shelf, box: !!Garage3D.box('rgl:TURBO'), old: see('#g-menu'), prev: see('#g-prev'), next: see('#g-next'), kinds: see('#g-vrsta'), back: see('.g-btn-back'), menu: see('#g-klik [data-a="meni"], #g-klik button') }; });
  T.check('no shelf in the room, no old menu; the arrows, car/truck and the way back are there', !r.shelf && !r.box && !r.old && r.prev && r.next && r.kinds && r.back, J(r));
  const from = await page.evaluate(() => Garage3D.cur.M.id), p = await page.evaluate(() => { const b = document.querySelector('#g-next').getBoundingClientRect(); __garage.hold = false; return [b.left + b.width / 2, b.top + b.height / 2]; }); await tap(p);
  const to = await page.waitForFunction((f) => Garage3D.cur && Garage3D.cur.M.id !== f && !Garage3D.busy && Garage3D.cur.M.id, from, { timeout: 60000 }).then(h => h.jsonValue(), () => null);
  T.check('the arrow brings another car', !!to && to !== from, J({ from, to })); }
T.check('no error on the page', !errors.length, J(errors).slice(0, 600));
await srv.close(); await browser.close(); T.done();
