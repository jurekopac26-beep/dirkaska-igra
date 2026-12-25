// @run 100 s
// @run with ^js/garage-anim-deli\.js$|^js/garage3d\.js$|^js/deli/|^garaza\.html$
// The garage's shows for the parts that had none (js/garage-anim-deli.js, 21. 12. 2026; the templates: docs/garaza-animacije.md):
// 1. The module knows the ten parts (seven carried by an arm, three films) and not the abolished stevilke.
// 2. On a car that draws them (Kolibri): each of the seven goes on by an arm off the trolley as the real part (Render.deliMesh), at its
//    own place on the car (the nose, the roof, the tail, behind the rear wheel: not the side's middle as before), snaps on, is looked
//    at, and the show ends (the new car has the part); each of the three films: the chamber, laid from the top down over its band,
//    the drying column, the new car has it.
// 3. On a car with no kit (Pico: a grey case in the hand) a show still runs through.
//   node tests/browser/garage-anim-deli.test.mjs
import { serve, launch, checker } from './lib.mjs';

const T = checker('the garage\'s shows for the parts that had none');
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(() => { try { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify({ guide: 1 })); } catch (_) { } });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { __garage.hold = true; });
  const mod = await page.evaluate(() => ({ list: GarageAnimDeli.list(), hard: GarageAnimDeli.list().filter(e => GarageAnimDeli.has(e)), film: GarageAnimDeli.list().filter(e => GarageAnimDeli.film(e)),
    st: GarageAnimDeli.has('stevilke') || GarageAnimDeli.film('stevilke'), old: GarageAnimDeli.has('krilo') || GarageAnimDeli.film('krilo') || !!GarageAnimDeli.spot('krilo', {}, () => 0) }));
  const HARD = ['relijske_luci', 'stresna_zajemalka', 'antena', 'zaluzije', 'streha', 'vlecne_kljuke', 'lovilci_blata'], FILM = ['soncni_pas', 'zatemnitev', 'crte'];
  T.check('the module: the seven parts for an arm, the three films; not stevilke (abolished), not a part with a show of its own (the wing)',
    mod.hard.join() === HARD.join() && mod.film.join() === FILM.join() && !mod.st && !mod.old, JSON.stringify(mod));
  // (a show of part el, option n, on the car as it stands: run to its end, at most 40 s of the garage's time)
  const run = async (el, n) => {
    await page.evaluate(([el, n]) => { const c = Garage3D.cur.spec; Garage3D.fitPart(el, Object.assign({}, c, { deli: Object.assign({}, c.deli, { [el]: n }) }), { from: 0, to: n }); }, [el, n]);
    let t = 0;   // (the show starts on the page's next turn: each step its own call)
    while (t < 40) { t += 0.5; if (!await page.evaluate(() => { __garage.advance(0.5); return Garage3D.busy; })) break; }
    return page.evaluate(([el, t]) => {
      const L = Garage3D._dbg.FIT.log, st = (k) => L.find(q => q.step === k) || null, pl = st('plan'), cv = Garage3D.cur, G = cv.v.grp, K = cv.kit;
      // (the plan's spot is measured from the turntable's middle)
      const loc = pl && pl.at ? G.worldToLocal(new THREE.Vector3(...pl.at).add(new THREE.Vector3().setFromMatrixPosition(cv.root.parent.matrixWorld))).toArray().map(v => +v.toFixed(2)) : null;
      return { el, t, busy: Garage3D.busy, log: L.map(q => q.step).join(','), plan: pl, loc, lay: st('film.lay'), flash: L.filter(q => q.step === 'deli.flash').map(q => q.lit), has: cv.spec.deli && cv.spec.deli[el], lit: [cv.head, cv.tailG].map(q => q && q[0] ? +q[0].material.opacity.toFixed(2) : null),
        K: { front: +K.front.toFixed(2), rear: +K.rear.toFixed(2), top: +K.top.toFixed(2), bottom: +K.bottom.toFixed(2), hw: +K.hw.toFixed(2), wrx: +K.wrx.toFixed(2) } };
    }, [el, t]);
  };
  await page.evaluate(() => { const c = Garage3D.cur.spec; Garage3D.show(Object.assign({}, c, { M: Core.MODELS.find(m => m.id === 'kolibri'), deli: {} })); __garage.advance(3); });
  const car = await page.evaluate(() => Garage3D.cur.M.id);
  T.check('the car for the shows: Kolibri (it draws all ten parts)', car === 'kolibri', car);
  // where each sits (the car's frame: x forward, y up, |z| to the side), by the plan's spot (on the car's face)
  const WHERE = {
    relijske_luci: (p, K) => p[0] > K.front - 0.5 && p[1] < K.top - 0.3, stresna_zajemalka: (p, K) => p[1] > K.top - 0.35 && Math.abs(p[2]) < 0.2 && p[0] > K.rear + 0.8 && p[0] < K.front - 0.8,
    antena: (p, K) => p[1] > K.top - 0.35 && p[0] < 0, zaluzije: (p, K) => p[1] > K.top - 0.7 && p[0] < K.rear + 1.3, streha: (p, K) => p[1] > K.top - 0.35 && Math.abs(p[2]) < 0.2,
    vlecne_kljuke: (p, K) => p[0] < K.rear + 0.5 && p[1] < K.bottom + 0.45, lovilci_blata: (p, K) => p[0] < K.wrx && p[1] < K.bottom + 0.5 && Math.abs(p[2]) > K.hw - 0.35 };
  const lit0 = await page.evaluate(() => [Garage3D.cur.head, Garage3D.cur.tailG].map(q => q && q[0] ? +q[0].material.opacity.toFixed(2) : null));   // (the lamps of the car as it stands)
  for (const el of HARD) {
    const n = el === 'lovilci_blata' ? 1 : 7;   // (the flaps' shape 7 is sold no more: the nearest of the four has all four wheels' flaps, too long for one hand; 1: the rear pair)
    const r = await run(el, n), s = r.log.split(','), i = (k) => s.indexOf(k);
    T.check(`${el}: by an arm off the trolley, the real part, snapped on after the swap, looked at before the trolley leaves; the show over, the car has it`,
      !r.busy && r.t < 30 && r.has === n && r.plan && r.plan.real && !r.plan.regal && i('cart.in') >= 0 && i('grab') > i('cart.in') && i('swap') > i('grab') && i('deli.snap') === i('swap') + 1 && i('deli.look') > i('put') && i('cart.out') > i('deli.look'),
      JSON.stringify({ t: r.t, has: r.has, log: r.log, real: r.plan && r.plan.real }));
    T.check(`${el}: at its own place on the car`, !!r.loc && r.plan.hit && WHERE[el](r.loc, r.K), JSON.stringify({ loc: r.loc, K: r.K, out: r.plan && r.plan.out }));
    if (el === 'relijske_luci') T.check('relijske_luci: the car\'s lamps flash twice, then are as before the show', lit0[0] != null && r.flash.length === 2 && r.flash.every(q => q > 0.1) && r.lit.join() === lit0.join(), JSON.stringify({ before: lit0, flash: r.flash, after: r.lit }));
  }
  // the look's end leaves the lamps to the garage's idleOn, whatever that says: here one with the lamps out (the look alone, over stand-ins)
  const end = await page.evaluate(() => {
    const cv = { kit: { front: 2, rear: -2, top: 1.4, bottom: 0.2, hw: 0.9 } }, log = []; let lit = 0;
    const no = () => { }, none = function* () { };
    const X = { cur: cv, EZ: {}, SFX: { click: no }, view: no, fitLog: no, glint: no, sparkle: no, camTo: none, wait: none, par: function* (...g) { for (const q of g) yield* q; },
      lamps: (c, h) => { lit = h; log.push(h); }, idleOn: (c) => { if (c === cv) { lit = 0; log.push('idle'); } } };
    for (const _ of GarageAnimDeli.look(X, 'relijske_luci', { at: {}, K: cv.kit, S: { sd: 1 } }, none())) { /* to its end */ }
    return { lit, log: log.join() };
  });
  T.check('relijske_luci: two flashes, then the lamps as the garage\'s idleOn sets them (out stays out)', end.lit === 0 && end.log === '1,0,1,0,idle', JSON.stringify(end));
  const BAND = { soncni_pas: [0.6, 0.9], zatemnitev: [0.35, 0.65], crte: [-1, 0.01] };   // (the lower edge of the film's band, of the car's height)
  for (const el of FILM) {
    const r = await run(el, 7), k = r.lay ? (r.lay.h1 - r.K.bottom) / (r.K.top - r.K.bottom) : null;
    T.check(`${el}: a film by the paint's template (the chamber, laid from the top down over its band, the swap, the drying), no trolley; the show over, the car has it`,
      !r.busy && r.t < 15 && r.has === 7 && r.log === 'plan,film.chamber,film.lay,swap,film.dry' && r.lay.h0 > r.K.top && k > BAND[el][0] && k < BAND[el][1], JSON.stringify({ t: r.t, has: r.has, log: r.log, lay: r.lay, k }));
  }
  // a car with no kit: nothing to draw, a case in the hand; the show still runs through
  await page.evaluate(() => { const c = Garage3D.cur.spec; Garage3D.show(Object.assign({}, c, { M: Core.MODELS.find(m => m.id === 'pico'), deli: {} })); __garage.advance(3); });
  { const r = await run('stresna_zajemalka', 7);
    T.check('a car with no kit (Pico): the roof scoop\'s show runs through (a case in the hand, over the roof)', !r.busy && r.plan && !r.plan.real && /deli\.snap/.test(r.log) && r.plan.out[1] > 0.7 && r.loc[1] > r.K.top - 0.35, JSON.stringify({ log: r.log, loc: r.loc, K: r.K })); }
  T.check('no errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close(); await srv.close();
}
T.done();
