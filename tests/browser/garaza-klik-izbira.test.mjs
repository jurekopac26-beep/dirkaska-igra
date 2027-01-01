// The paint, the stripes' colour, the number, the locked kits and the service in the garage without shelves (js/garage-klik.js,
// 29. 12. 2026): what the circles on the floor, the decals' rows and the service sign used to do, done by a finger on the new buttons.
//  1. Paint: the sixteen colours the game offers and no other (a withdrawn one only on the car that has it); »Prebarvaj« plays the paint show,
//     costs nothing and the colour is saved; your own car comes out washed and mended; a car you have not bought can be painted too, and
//     stays not bought.
//  2. The colour of the stripes and the number: among the choices of the decals (the colour also at the racing stripes). They are on the car
//     without a show, seen in the picture, and saved; a body without stripes has the number alone, a car you have not bought neither.
//  3. The racing and the carbon kits are locked until the car has the sport kit: a lock on the tile, a dead button that says why, and no way to
//     buy them past the button; with the sport kit on they can be bought.
//  4. A car of the career that is not the profile's own has its service in the menu, paid from the career's coins and nothing else; too few
//     coins: nothing happens.
//  5. A name chosen in the open menu shows on the car where the part is, for a moment, and the outline goes off, so that the change can be
//     seen; with the menu shut the outline of the chosen part stays.
//  6. A tile's picture the garage has begun ahead, while nothing happens: once its part is open it comes first, not after all the others.
//  7. A touch stops the pictures begun ahead: the one begun is finished, the next waits until the garage has been at rest again; so it does
//     while any other work in steps is waiting.
// (Which part a finger on the car opens: garaza-klik.)
//   node tests/browser/garaza-klik-izbira.test.mjs
// @run 100 s
// @run with ^js\/(garage|garage3d|garage-klik|garage-shop)\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-klik-izbira'), srv = await serve(), browser = await launch(), J = JSON.stringify;
const PROFILE = { v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, guide: 1, flag: '' };

async function open(q, store) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 3, hasTouch: true }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript((store) => { for (const k in store) if (!localStorage.getItem('t:' + k)) { localStorage.setItem('t:' + k, '1'); localStorage.setItem(k, JSON.stringify(store[k])); } }, store);
  await page.goto(srv.base + '/garaza.html' + q); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { const p = WebGL2RenderingContext.prototype, full = {};
    // (the drawing itself is only wanted for the picture: without it the page runs at its full pace here too)
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) full[k] = p[k];
    window.__draw = (on) => { for (const k in full) p[k] = on ? full[k] : function () {}; };
    __draw(false); __garage.hold = true;
    // (the game's time runs on until f is true; the page's own work between its frames gets its turn too. Returns whether it became true, and
    // whether a show ran meanwhile)
    window.__until = async (f, max = 400, step = 0.05) => { let show = false; for (let n = 0; n < max && !f(); n++) { __garage.advance(step); show = show || Garage3D.busy; await new Promise(r => setTimeout(r, 5)); } return { ok: !!f(), show }; };
    window.__car = async (id, own) => { GarageKlik.back(); if (own != null) __garage.S.cars[id].own = own; if (Garage3D.cur.M.id !== id) __garage.pickCar(id); return (await __until(() => Garage3D.cur && Garage3D.cur.M.id === id && !Garage3D.busy && !Garage3D.moving, 900, 0.1)).ok; };
    // (how much of the car's picture is of a colour, r g b)
    window.__much = async (c) => { await __until(() => Garage3D.calm && !Garage3D.moving && !Garage3D.swapping, 400); __draw(true); Garage3D.frame(0.03); const s = Garage3D.renderer.domElement, k = document.createElement('canvas'); k.width = s.width; k.height = s.height; const x = k.getContext('2d'); x.drawImage(s, 0, 0); __draw(false);
      const b = Garage3D.box('car'), q = s.width / s.clientWidth, d = x.getImageData(b.x * q | 0, b.y * q | 0, b.w * q | 0, b.h * q | 0).data; let n = 0; for (let i = 0; i < d.length; i += 4) { const m = Math.max(d[i], 1), f = c[0] / m; if (m > 70 && Math.abs(d[i + 1] * f - c[1]) < 34 && Math.abs(d[i + 2] * f - c[2]) < 40) n++; } return n; };
    // (a car as it is saved: the real profile's cars are in the career, a test profile's in the garage's own)
    window.__saved = (id) => { const g = (k) => JSON.parse(localStorage.getItem(k) || 'null') || {}, a = g('apex-garage'), k = g('tdgp-career'), real = a.mode === 'game', c = ((real ? k.garage && k.garage.cars : a.cars) || {})[id] || {}; return Object.assign({}, c, { own: real ? (k.cars || []).includes(id) : !!c.own }); };
    window.__see = () => { const q = (s) => [...document.querySelectorAll('#g-klik ' + s)], b = q('.gk-gl')[0], c = __garage.S.cars[__garage.S.car], A = __saved(__garage.S.car);
      return { el: GarageKlik.M.st.el, but: b.textContent.trim(), dead: b.disabled, names: q('.gk-moz button').map(t => t.querySelector('b').textContent), on: q('.gk-moz .on').map(t => t.dataset.a).join(), money: __garage.S.money, color: A.color, own: A.own, izb: !!A.izb, cond: c.cond, sc: A.sc, stripe: A.stripe, num: A.num,
        crte: q('.gk-vec [data-a^="crta:"]').length, stev: q('.gk-vec [data-a^="stev:"]').length, shown: q('.gk-vec b').map(t => +t.textContent)[0], carC: Garage3D.cur.spec.color, carS: Garage3D.cur.spec.stripe }; }; });
  const see = () => page.evaluate(() => __see()), tap = async (a) => { await page.tap(`#g-klik [data-a="${a}"]`, { timeout: 20000 }); };
  // (to a part the way a player goes: »Odpri meni«, its group, its name)
  const go = async (el) => { const i = await page.evaluate((el) => { GarageKlik.back(); return GarageKlik.M.moji().findIndex(g => g[2].includes(el)); }, el); if (i < 0) return false;
    await tap('meni'); await tap('sk:' + i); if (await page.evaluate((el) => GarageKlik.M.st.el !== el, el)) await tap('del:' + el); return page.evaluate((el) => GarageKlik.M.st.el === el, el); };
  // (a press on the main button: did a show start, and what stands there when it is over)
  const press = async () => { await tap('kupi'); const show = await page.evaluate(async () => (await __until(() => Garage3D.busy, 60)).ok); await page.evaluate(async () => { Garage3D.skip(); await __until(() => !Garage3D.busy && !Garage3D.moving, 900, 0.1); }); return Object.assign({ show }, await see()); };
  return { page, ctx, errors, see, tap, go, press };
}

{ const { page, ctx, errors, see, tap, go, press } = await open('', { 'apex-garage': PROFILE }), car = (id, own) => page.evaluate(([id, own]) => __car(id, own), [id, own]);
  const COL = await page.evaluate(() => __garage.COLORS.map(c => c[0]));
  // 1. Paint.
  const SIXTEEN = ['Rdeča', 'Bela', 'Modra', 'Rumena', 'Jeklena', 'Zelena', 'Oranžna', 'Vijolična', 'Srebrna', 'Siva', 'Srednje modra', 'Bordo', 'Turkizna', 'Roza', 'Limeta', 'Bronasta'];
  { await car('levs'); await page.evaluate(() => { __garage.S.cars.levs.cond = { clean: 0.35, body: 0.6, engine: 0.42 }; }); const there = await go('barva'), a = await see();
    T.check('the paint offers the sixteen colours of the game', there && J(a.names) === J(SIXTEEN), J(a.names));
    await tap('k:5'); const t = await page.evaluate(async (v) => { const u = await __until(() => Garage3D.cur.spec.color === v); return Object.assign(u, __see()); }, COL[5]);
    T.check('a tapped colour is tried on at once, nothing is saved yet', t.ok && !t.show && t.color !== 5 && !t.dead && t.but === 'Prebarvaj', J([t.ok, t.show, t.color, t.but]));
    const b = await press();
    T.check('»Prebarvaj« on your own car: the paint show, no coins, the colour saved', b.show && b.money === a.money && b.color === 5 && b.carC === COL[5] && b.dead && b.but === 'Vgrajeno', J([b.show, a.money, b.money, b.color, b.carC, b.but]));
    T.check('the car comes out of the paint shop washed and mended, the engine as it was', b.cond.clean === 1 && b.cond.body === 1 && b.cond.engine === 0.42, J(b.cond)); }
  { await car('sokol'); await go('barva'); const a = await see(); await tap('k:11'); const b = await press();
    T.check('a car you have not bought can be painted, and stays not bought', !a.own && b.show && b.color === 11 && b.izb && !b.own && b.money === a.money && b.carC === COL[11], J([a.own, b.show, b.color, b.izb, b.own, a.money, b.money]));
    await car('kuna'); await page.evaluate(() => { __garage.S.cars.kuna.color = 4; }); await go('barva'); const c = await see();
    T.check('a colour the game has withdrawn is offered only on the car that has it', c.names.length === 17 && c.names.includes('Grafitna') && c.on === 'k:4', J([c.names.length, c.on])); }

  // 2. The stripes' colour and the number.
  { await car('sokol', true); await go('nalepke'); const a = await see(), y0 = await page.evaluate(() => __much([242, 194, 48]));
    T.check('the decals of your own car have the colour of the stripes and the number', a.crte > 8 && a.stev === 2, J([a.crte, a.stev]));
    await tap('crta:3'); const b = await page.evaluate(async (v) => { const u = await __until(() => Garage3D.cur.spec.stripe === v, 2400); return Object.assign(u, __see()); }, COL[3]), y1 = await page.evaluate(() => __much([242, 194, 48]));
    T.check('a colour of the stripes: on the car without a show, saved, for nothing', b.ok && !b.show && b.sc === 3 && b.stripe !== false && b.money === a.money && b.color === a.color, J([b.ok, b.show, b.sc, b.stripe]));
    T.check('… and seen in the picture', y1 > y0 * 1.5 + 60, J([y0, y1]));
    await tap('crta:off'); const c = await page.evaluate(async () => { const u = await __until(() => Garage3D.cur.spec.stripe === false, 2400); return Object.assign(u, __see()); }), y2 = await page.evaluate(() => __much([242, 194, 48]));
    T.check('no stripes: they are off the car and off the picture', c.ok && !c.show && c.stripe === false && y2 < y1 - 60, J([c.ok, c.show, c.stripe, y1, y2]));
    const n0 = (await see()).shown; await tap('stev:1'); await tap('stev:1'); const n2 = await see(); await tap('stev:-1'); const n1 = await see();
    T.check('the number goes up and down from the one on the car, and is saved', n0 > 0 && n2.shown === n0 + 2 && n2.num === n0 + 2 && n1.shown === n0 + 1 && n1.num === n0 + 1, J([n0, n2.shown, n2.num, n1.shown, n1.num])); }
  { await go('crte'); const a = await see(); await car('kaze', true); await go('nalepke'); const b = await see(); await car('panter', false); await go('nalepke'); const c = await see();
    T.check('the racing stripes have the colour alone, a body without stripes the number alone, a car not bought neither', a.el === 'crte' && a.crte > 8 && !a.stev && b.el === 'nalepke' && !b.crte && b.stev === 2 && c.el === 'nalepke' && !c.crte && !c.stev, J([[a.el, a.crte, a.stev], [b.el, b.crte, b.stev], [c.el, c.crte, c.stev]])); }

  // 3. The four spoilers, each its own (1. 1. 2027; they were one »kit« with the racing and the carbon ones locked): 16 choices with the stock one,
  // none locked, each bought, kept and taken off on its own.
  { const SP = ['spojler_spredaj', 'spojler_strani', 'spojler_zadaj', 'krilo'], U = []; await car('levs'); await page.evaluate(() => { __garage.S.money = 90000; });
    for (const el of SP) { await go(el); U.push(await page.evaluate((el) => { const P = GarageKlik.P.options(el), b = [...document.querySelectorAll('#g-klik .gk-moz button')]; return [el, GarageKlik.M.st.el, P.length, new Set(P.map(o => o.k)).size, P[0].k, b.length, b.filter(q => q.querySelector('.zk')).length, new Set(b.map(q => q.querySelector('b').textContent)).size]; }, el)); }
    T.check('each of the four spoilers opens its own 16 choices, the stock one first, none of them locked', U.every(u => u[1] === u[0] && u[2] === 16 && u[3] === 16 && u[4] === 0 && u[5] === 16 && !u[6] && u[7] === 16), J(U));
    const B = [], own = () => page.evaluate(() => { const p = __garage.S.cars[__garage.S.car].parts; return { sp: p.spojler_spredaj || 0, st: p.spojler_strani || 0, za: p.spojler_zadaj || 0, kr: p.krilo || 0 }; });
    for (const [el, k] of [['spojler_spredaj', 9], ['spojler_strani', 13], ['spojler_zadaj', 6]]) { await go(el); await tap('k:' + k); const d = await press(); B.push([el, d.show, d.dead, d.money, await own()]); }
    T.check('a racing, a carbon and a street one bought at once, each on its own place, the others as they were', J(B.map(q => q[4])) === J([{ sp: [2, 0], st: 0, za: 0, kr: 0 }, { sp: [2, 0], st: [3, 0], za: 0, kr: 0 }, { sp: [2, 0], st: [3, 0], za: [1, 1], kr: 0 }]) && B.every((q, i) => q[1] && q[3] < (i ? B[i - 1][3] : 90000)), J(B));
    await go('spojler_strani'); await tap('k:0'); const d = await press(), O = await own(), car3 = await page.evaluate(() => DELI.clean(Garage3D.cur.spec.deli, Garage3D.cur.M));
    T.check('the side one back to stock: the front and the rear one stay on the car', !O.st && J(O.sp) === '[2,0]' && J(O.za) === '[1,1]' && !car3.spojler_strani && car3.spojler_spredaj === 9 && car3.spojler_zadaj === 6 && d.money === B[2][3], J([O, car3, d.money, B[2][3]])); }

  // 5. The outline with the menu open and shut.
  { await car('levs'); await page.evaluate(() => GarageKlik.back()); await tap('meni'); await tap('sk:0');
    const r = await page.evaluate(async () => { const lit = () => Garage3D.tapState.dim, wait = (ms) => new Promise(r => setTimeout(r, ms)), M = GarageKlik.M.st, o = {};
      document.querySelector('#g-klik [data-a="del:gume"]').click(); o.el = M.el; o.shown = lit(); for (let i = 0; i < 160 && lit(); i++) await wait(50); o.off = !lit(); o.open = M.odprt && M.el === 'gume';
      GarageKlik.back(); o.shut = !lit(); GarageKlik.open('gume'); await wait(2200); o.stays = lit() && !M.odprt; return o; });
    T.check('a name chosen in the open menu: its place outlined for a moment, then the car alone; with the menu shut the outline stays', r.el === 'gume' && r.shown && r.off && r.open && r.shut && r.stays, J(r)); }

  // 6. The pictures begun ahead (the clock runs here, the pictures are made between the frames, as for a player).
  { const r = await page.evaluate(async () => { const P = GarageKlik.P, o = [], at = performance.now(); GarageKlik.back(); __garage.hold = false;
      P.pic('ogledala', 0, () => o.push('ahead'), 3); const early = o.length; for (const k of [0, 1, 2]) P.pic('ogledala', k, () => o.push(k));
      while (o.length < 4 && performance.now() - at < 60000) await new Promise(r => setTimeout(r, 20)); __garage.hold = true; return { early, o }; });
    T.check('a picture begun ahead comes first once its part is open', !r.early && J(r.o) === '["ahead",0,1,2]', J(r)); }
  // 7. A touch while they are made (the page's clock and the garage's rest given by the test: nothing depends on the machine).
  { const r = await page.evaluate(() => { const { P, M } = GarageKlik, G = Garage3D, pic = P.pic, now = performance.now, was = ['calm', 'idle'].map(k => [k, Object.getOwnPropertyDescriptor(G, k)]);
      let t = now.call(performance) + 1e5, idle = true, n = 0, end = null; const run = (ms) => { for (const to = t + ms; t < to; t += 50) M.step(); return n; }, done = () => { const f = end; end = null; if (f) f(); };
      GarageKlik.back(); P.pic = (el, k, cb) => { n++; end = cb; }; performance.now = () => t; Object.defineProperty(G, 'calm', { configurable: true, get: () => true }); Object.defineProperty(G, 'idle', { configurable: true, get: () => idle });
      try { const o = {}; run(4000); o.begun = n; done(); run(500); o.next = n;   // (at rest: one after another)
        document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); run(300); done(); o.touched = run(1000); o.again = run(1500);
        done(); idle = false; o.work = run(3000); idle = true; o.short = run(1000); o.rest = run(1500); return o;
      } finally { P.pic = pic; performance.now = now; for (const [k, d] of was) Object.defineProperty(G, k, d); } });
    T.check('a touch stops the pictures begun ahead until the garage is at rest again, and so does other work', J(r) === J({ begun: 1, next: 2, touched: 2, again: 3, work: 3, short: 3, rest: 4 }), J(r)); }
  T.check('no error on the page', !errors.length, J(errors).slice(0, 600)); await ctx.close(); }

// 4. The service of a career's car.
{ const COND = { clean: 1, body: 0.6, engine: 1 }, career = { v: 1, on: true, money: 90000, cars: ['levs', 'ris'], upg: {}, earned: 0, races: 0, wins: 0, garage: { car: 'ris', cars: { ris: { deli: {}, color: 0, stripe: true, cond: COND, have: {}, num: 7 } } } };
  const { page, ctx, errors, see, tap, go, press } = await open('?car=ris', { 'apex-garage': Object.assign({}, PROFILE, { mode: 'full', money: 10000, cars: { levs: { own: true } } }), 'tdgp-career': career });
  const kar = () => page.evaluate(() => { const k = JSON.parse(localStorage.getItem('tdgp-career')); return { money: k.money, body: k.garage.cars.ris.cond.body }; }), purse = (m) => page.evaluate((m) => { const k = JSON.parse(localStorage.getItem('tdgp-career')); k.money = m; localStorage.setItem('tdgp-career', JSON.stringify(k)); }, m);
  await page.evaluate(() => __car('ris')); await purse(5); const there = await go('servis'), a = await see(), k0 = await kar();
  T.check('a car of the career, not your own, has its service in the menu', there && !a.own && a.names.length === 4, J([there, a.own, a.names]));
  T.check('too few coins of the career: the button says so and is dead, though the profile has enough', a.dead && /^Premalo denarja/.test(a.but) && a.money >= 10000 && k0.body === 0.6, J([a.dead, a.but, a.money, k0]));
  await purse(90000); await go('servis'); await tap('k:3'); const b = await see(), c = await press(), k1 = await kar();
  T.check('the service is paid from the career\'s coins, the profile\'s stay, and the car is whole', !b.dead && /^Servisiraj/.test(b.but) && c.show && c.money === a.money && k1.money < 90000 && k1.body === 1 && c.cond.body === 1, J([b.but, c.show, a.money, c.money, k1]));
  T.check('no error on the career\'s page', !errors.length, J(errors).slice(0, 600)); await ctx.close(); }
await srv.close(); await browser.close(); T.done();
