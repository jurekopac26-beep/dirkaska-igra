// The garage's button with the car and the truck (»Osebna vozila«, »Velika vozila«; 25. 12. 2026) and the pictures on its « » buttons:
//  1. both icons at least 44 x 44 px, on top, upright and lying down, the chosen one marked; their names, in English too
//  2. « » step only through the chosen half, all round; the other half's car shown last comes back (the first time its first), kept
//     over a reload; every vehicle in one of the two, the category tovornjaki among the large ones
//  3. a neighbour's picture is there at the tap itself, never an empty button, also for a car in another colour (then its own drawn one)
//  4. the view from below (the lift; no button of its own): the other half chosen: down, then the swap
//   node tests/browser/garaza-vrsta.test.mjs
// @run 60 s
// @run with ^js\/garage\.js$
// @run with ^css\/garage\.css$
// @run with ^garaza\.html$
// @run with ^assets\/garaza\/avti\/
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-vrsta');
const srv = await serve(), browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }), page = await ctx.newPage(), errors = [];
  // (GitHub's machine draws in software: a tap may wait for a frame, above all from below; longer than the default 30 s)
  page.setDefaultTimeout(180000);
  page.on('pageerror', e => errors.push(e.message)); page.on('requestfailed', r => errors.push('request failed: ' + r.url())); page.on('response', r => { if (r.status() >= 400 && /avti/.test(r.url())) errors.push(r.status() + ' ' + r.url()); });
  await page.addInitScript(() => { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', guide: 1 })); });
  const open = async () => { await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready && document.getElementById('g-load').classList.contains('done'), null, { timeout: 180000, polling: 200 });
    // (the page's own clock stopped: stepped below; the pictures' drawing waits, the buttons must be full without it)
    await page.evaluate(() => { __garage.hold = true; window.pics = () => ['g-prev', 'g-next'].map((b, k) => { const R = __garage.row(), id = R[(R.indexOf(__garage.S.car) + (k ? 1 : -1) + R.length) % R.length], m = document.querySelector('#' + b + ' .th img'), t = __garage.thumbs()[id], own = t && t[__garage.S.cars[id].color];
      return !m || !m.complete || m.naturalWidth < 160 ? 'empty' : own && m.src === own ? 'own' : m.src.endsWith('/assets/garaza/avti/' + id + '.webp') ? 'ready' : 'other'; }); }); };
  const st = () => page.evaluate(() => ({ car: __garage.S.car, on: [...document.querySelectorAll('#g-vrsta button')].map(b => b.getAttribute('aria-pressed')).join() }));
  const box = () => page.evaluate(() => [...document.querySelectorAll('#g-vrsta button')].map(b => { const q = b.getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return { w: q.width, h: q.height, top: b.contains(e), in: q.right <= innerWidth && q.top >= document.querySelector('.g-cr').getBoundingClientRect().bottom, name: b.getAttribute('aria-label') }; }));
  const good = (l) => l.length === 2 && l.every(b => b.w >= 44 && b.h >= 44 && b.top && b.in);
  await open();

  // 1.
  const up = await box(); await page.setViewportSize({ width: 915, height: 412 }); await page.waitForTimeout(300); const ly = await box(); await page.setViewportSize({ width: 412, height: 915 }); await page.waitForTimeout(300);
  T.check('the button with the car and the truck: each at least 44 x 44 px, on top under the coins, upright and lying down; no button for the view from below', good(up) && good(ly) && up[0].name === 'Osebna vozila' && up[1].name === 'Velika vozila' && !(await page.$('#g-pod')), JSON.stringify({ up, ly }));
  const en = await page.evaluate(() => { __garage.onAct('lang'); const n = [...document.querySelectorAll('#g-vrsta button')].map(b => b.getAttribute('aria-label')); __garage.onAct('lang'); return n; });
  T.check('their names in English', en.join() === 'Cars,Large vehicles', en.join());

  // 2. and 3.
  const R = await page.evaluate(() => { const [A, K] = __garage.ROWS, M = (id) => Core.MODELS.find(m => m.id === id); return { a: A, k: K, all: A.length + K.length === __garage.ORDER.length && __garage.ORDER.every(id => A.includes(id) !== K.includes(id)), cat: __garage.ORDER.filter(id => M(id).cat === 'tovornjaki').every(id => K.includes(id)) }; });
  T.check(`every vehicle in one half (${R.a.length} cars, ${R.k.length} large), the category tovornjaki and all the monster trucks among the large ones`, R.all && R.cat && R.k.length >= 10 && ['goljat', 'mamut', 'nosorogmt', 'slonmt'].every(id => R.k.includes(id)), JSON.stringify(R.k));
  // (all round in one half: the cars it showed and the buttons' pictures at each tap, looked at in the tap's own task)
  const round = (n) => page.evaluate(async (n) => { const cars = [], bad = []; let ready = 0; for (let k = 0; k < n; k++) { document.getElementById('g-next').click(); cars.push(__garage.S.car); const p = pics(); ready += p.filter(x => x === 'ready').length; if (p.some(x => x !== 'own' && x !== 'ready')) bad.push(__garage.S.car + ' ' + p); if (k % 8 === 7) await new Promise(r => setTimeout(r, 0)); } return { cars, bad, ready }; }, n);
  const s0 = await st(), ca = await round(R.a.length), s1 = await st();
  T.check('» all round the cars: each once, no large one, back at the first', s0.car === 'levs' && s1.car === 'levs' && s1.on === 'true,false' && [...ca.cars].sort().join() === [...R.a].sort().join(), JSON.stringify({ s0, s1, cars: ca.cars }));
  await page.click('#g-prev'); const mine = (await st()).car; await page.click('#g-vrsta [data-act=velika]'); const s2 = await st(), p2 = await page.evaluate(() => pics());
  T.check('the truck tapped: the first large vehicle, the truck marked, both buttons with their pictures', s2.car === R.k[0] && s2.on === 'false,true' && p2.every(p => p === 'own' || p === 'ready'), JSON.stringify({ s2, p2 }));
  const ck = await round(R.k.length);
  T.check('» all round the large ones: each once, no car among them', [...ck.cars].sort().join() === [...R.k].sort().join(), JSON.stringify(ck.cars));
  T.check(`no button empty at any of the ${R.a.length + R.k.length} taps, each with its own car's picture (${ca.ready + ck.ready} times the ready-made one)`, !ca.bad.length && !ck.bad.length && ca.ready > 20, JSON.stringify([ca.bad.slice(0, 4), ck.bad]));
  await page.click('#g-next'); await page.click('#g-next'); const big = (await st()).car;
  await page.click('#g-vrsta [data-act=velika]'); const same = (await st()).car; await page.click('#g-vrsta [data-act=osebna]'); const s3 = await st(); await page.click('#g-vrsta [data-act=velika]'); const s4 = await st(); await page.click('#g-vrsta [data-act=osebna]');
  T.check('the chosen one tapped again: nothing; the other: its car shown last', same === big && big === R.k[2 % R.k.length] && s3.car === mine && s3.on === 'true,false' && s4.car === big, JSON.stringify({ mine, big, same, s3, s4 }));

  // (another colour than the factory's on the next car: the ready-made picture at the tap, then its own)
  const pc = await page.evaluate(async () => { const g = __garage, R = g.row(), i = R.indexOf(g.S.car), id = R[(i + 2) % R.length], c = g.S.cars[id]; c.color = c.color === 1 ? 2 : 1; document.getElementById('g-next').click(); const a = pics()[1]; g.hold = false; for (let k = 0; k < 200 && pics()[1] !== 'own'; k++) await new Promise(r => setTimeout(r, 100)); const b = pics()[1]; g.hold = true; return { id, a, b }; });
  T.check('the next car in another colour: a picture at the tap, then its own drawn one', (pc.a === 'ready' || pc.a === 'own') && pc.b === 'own', JSON.stringify(pc));

  await page.evaluate(() => { __garage.pickCar('levs'); }); await open(); await page.click('#g-vrsta [data-act=velika]'); const s5 = await st();
  T.check('the page opened again: the large vehicle shown last', s5.car === big, JSON.stringify({ s5, big }));

  // 4.
  await page.click('#g-vrsta [data-act=osebna]'); const run = () => page.evaluate(async () => { for (let i = 0; i < 1500 && (Garage3D.busy || Garage3D.swapping || i < 30); i++) { __garage.advance(1 / 30); await new Promise(r => setTimeout(r, 0)); } });
  await run(); await page.evaluate(() => { Garage3D.below(true); }); await run(); const u = await page.evaluate(() => Garage3D.under);
  await page.click('#g-vrsta [data-act=velika]'); await run(); const v = await page.evaluate(() => ({ under: Garage3D.under, car: Garage3D.cur.M.id, lift: Garage3D.info.lift }));
  T.check('from below, the truck tapped: the car down, then the large one on the table', u && !v.under && v.car === big && v.lift < 0.001, JSON.stringify({ u, v }));

  // 5. (a garage never leafed in yet: the car it opened with, not the half's first, comes back after the first look at the large ones)
  // (the first page is done: closed, so that its drawing does not hold up the second page's loading; a request cut off by the closing is no error)
  page.removeAllListeners('requestfailed'); await ctx.close(); const c2 = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }), p5 = await c2.newPage(); p5.setDefaultTimeout(180000); p5.on('pageerror', e => errors.push(e.message));
  await p5.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', guide: 1 })));
  await p5.goto(srv.base + '/garaza.html'); await p5.waitForFunction(() => window.__garage && Garage3D.ready && document.getElementById('g-load').classList.contains('done'), null, { timeout: 180000, polling: 200 });
  const car5 = () => p5.evaluate(() => __garage.S.car), a5 = await car5(); await p5.click('#g-vrsta [data-act=velika]'); const b5 = await car5(); await p5.click('#g-vrsta [data-act=osebna]'); const d5 = await car5(); await c2.close();
  T.check('the first time in the garage, the truck and the car tapped: the same car again', a5 !== R.a[0] && b5 === R.k[0] && d5 === a5, JSON.stringify({ a5, b5, d5 }));
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
