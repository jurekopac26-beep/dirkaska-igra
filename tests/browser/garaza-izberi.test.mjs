// The garage's button Izberi (the user, 29. 12. 2026: it chooses the car shown AND goes on to the choice of a track, as Izberi progo does), from
// every way into the garage (js/garage.js onAct 'go', js/game.js garageOpen and garageBack, js/menu.js 'garage'); a car not the player's is never
// taken past its purchase; where the race's track is given (a championship, the career's map) the button only chooses the car, as before:
//  1. the new menu's track step, its car tapped: another car, then the one already chosen; a double tap starts no race; Izberi progo and Nazaj
//     as before; a double tap on Nazaj presses nothing in the step
//  2. a car for sale: the button buys it; a double tap buys it once and stays in the garage; then Izberi goes on with it
//  3. a car for rent: a double tap on Najemi rents it and stays in the garage; then Izberi goes on with the rented car
//  4. a car of the full game (Začetnik): the button only says so: nothing bought, chosen or left
//  5. the car screen's garage: on to the track screen
//  6. a championship's car screen: the car chosen, the garage stays; its Nazaj back there, the championship untouched
//  7. the career's map, GARAGE: the same; after it the track step's garage goes on again
//  8. garaza.html on its own, and in place of a frame that did not come (js/game.js garUrl): the same two ways by its address
//   node tests/browser/garaza-izberi.test.mjs
// @run 300 s
// @run with ^js\/(garage|game|menu)\.js$
import { serve, launch, openGame, checker } from './lib.mjs';
import { tapsAgain } from './dotik.mjs';

const T = checker('garaza-izberi'), J = JSON.stringify;
const SET = { sound: 0, comm: 0, quali: 0, faults: 0, hlv: 0, carDet: 'normal', damage: 2, tower: 2, track: 'jezero', crV: 0, intro: 2, carV: 3, carId: 'levs' };
const CAREER = { v: 2, on: true, money: 90000, cars: ['levs', 'ris'], upg: {}, earned: 0, races: 0, wins: 0, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } };
const GAR = { v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, guide: 1 };
const init = 'if (!localStorage.getItem("t-gi")) { localStorage.setItem("t-gi", "1"); for (const [k, v] of ' + J([['tdgp-settings', J(SET)], ['tdgp-career', J(CAREER)], ['apex-garage', J(GAR)]]) + ') localStorage.setItem(k, v); }';
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', null, { width: 412, height: 860 }, { menu: true, init });
  const menuUp = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 90000 });
  let fr = null;
  // the garage open and built, its loop held still (its own steps by advance)
  const garage = async (go) => { await go();
    fr = await (await page.waitForSelector('#garaza', { state: 'attached' })).contentFrame();
    await fr.waitForFunction(() => window.__garage && window.__garageEmbed && window.__garageEmbed.shown && Garage3D.ready, null, { timeout: 180000 });
    await fr.evaluate(() => { window.__garage.hold = true; }); };
  const yardCar = () => page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('.yard .car').click());
  const pick = (id) => fr.evaluate((id) => { const g = window.__garage; if (g.S.car !== id) { g.pickCar(id); g.advance(6); } }, id);
  // what the player sees in the garage: the car, the button, the message; the money and the cars of the career
  const gar = () => fr.evaluate(() => { const g = window.__garage, go = document.getElementById('g-go'), t = document.getElementById('g-toast');
    return { shown: window.__garageEmbed.shown, car: g.S.car, own: !!g.S.cars[g.S.car].own, rent: g.S.rent || null, money: g.S.money, n: g.ORDER.filter(id => g.S.cars[id].own).length, act: go.dataset.act, go: go.textContent, done: go.classList.contains('done'), says: t.classList.contains('on') ? t.textContent : '' }; });
  const left = async () => { await page.waitForFunction(() => document.getElementById('garaza').classList.contains('off'), null, { timeout: 15000 }).catch(() => null); return at(); };
  const at = () => page.evaluate(() => ({ off: !document.querySelector('#garaza:not(.off)'), screen: window.__game.screen, menu: window.Menu ? Menu.debug().screen : null, car: Core.MODELS[window.__game.S.car].id }));
  const tracks = (a, id) => a.off && a.screen === 'track' && a.car === id;

  // 1. the new menu's track step: its car tapped
  await menuUp(); await page.click('[data-act="single"] >> visible=true');
  await garage(yardCar); await pick('ris'); const g1 = await gar(); await fr.click('#g-go'); const a1 = await left();
  T.check('Izberi on another car: the garage closed, the choice of a track open, that car the game\'s', g1.act === 'go' && g1.go === 'Izberi' && tracks(a1, 'ris'), J({ g1, a1 }));
  await garage(yardCar); const g2 = await gar(); await fr.click('#g-go'); const a2 = await left();
  T.check('Izberi on the car already chosen: the choice of a track too', g2.car === 'ris' && g2.act === 'go' && !g2.done && tracks(a2, 'ris'), J({ g2, a2 }));
  const mid = (q) => fr.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, q);
  await garage(yardCar); const xy = await mid('#g-go');
  await page.evaluate(() => { window.__taps = []; document.getElementById('menu-host').shadowRoot.addEventListener('click', (e) => { const b = e.composedPath()[0].closest('[data-act]'); window.__taps.push(b ? b.dataset.act : '-'); }, true); });
  const step = (xy) => page.evaluate(([x, y]) => { const b = document.getElementById('menu-host').shadowRoot.elementFromPoint(x, y).closest('[data-act]'); return { under: b && b.dataset.act, taps: window.__taps.slice(), diff: window.__game.S.difficulty }; }, xy);
  // (the four events sent at once: the second tap waits in the page's queue while the first one shuts the garage, as a finger's does)
  const cdp = await page.context().newCDPSession(page);
  const twice = async (xy) => { await Promise.all(['mousePressed', 'mouseReleased', 'mousePressed', 'mouseReleased'].map((type, i) => cdp.send('Input.dispatchMouseEvent', { type, x: xy[0], y: xy[1], button: 'left', clickCount: 1 + (i >> 1) })));
    const a = await left(); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 900))))); return a; };
  const b1 = await twice(xy);
  const b2 = await step(xy); if (!b2.taps.length) await page.click('[data-act="diff-next"] >> visible=true'); const b3 = await step(xy);
  T.check('Izberi tapped twice at once: no race started by the second tap (Race! lies beneath it), a later tap does its work', tracks(b1, 'ris') && b2.under === 'race-single' && !b2.taps.length && b3.taps.length === 1 && b3.diff !== b2.diff, J({ b1, b2, b3 }));
  await garage(yardCar); await pick('levs'); await fr.click('#g-track'); const a3 = await left();
  await garage(yardCar); await fr.click('.g-foot [data-act="back"]'); const a4 = await left();
  T.check('Izberi progo and Nazaj as before: the first with the car shown, the second to the step it was opened from', tracks(a3, 'levs') && a4.off && a4.menu === 'track' && a4.car === 'levs', J({ a3, a4 }));
  await garage(yardCar); const xz = await mid('.g-foot [data-act="back"]'); await page.evaluate(() => { window.__taps.length = 0; });
  const c1 = await twice(xz), c2 = await step(xz), c3 = await at();
  T.check('Nazaj tapped twice at once: the step it was opened from, the button beneath it there not pressed by the second tap', c1.off && c1.menu === 'track' && !!c2.under && !c2.taps.length && c3.menu === 'track' && c3.screen === c1.screen, J({ c1, c2, c3 }));

  // 4. a car of the full game, in the profile Začetnik
  await garage(yardCar); await fr.evaluate(() => document.querySelector('#g-modes [data-mode="free"]').click());
  const lock = await fr.evaluate(() => { const g = window.__garage; return g.ORDER.find(id => !g.S.cars[id].own && g.S.car !== id && (g.pickCar(id), g.advance(6), document.getElementById('g-go').dataset.act === 'locked')); });
  const l0 = await gar(); await fr.dblclick('#g-go'); const l1 = await gar(); await fr.waitForTimeout(800); const l2 = await gar();
  T.check('a car locked in the full game: the button says so, nothing bought, nothing chosen, the garage stays', !!lock && l0.act === 'locked' && !l0.own && !!l1.says && l2.shown && !l2.own && l2.money === l0.money && l2.n === l0.n && l2.act === 'locked', J({ lock, l0, l1, l2 }));
  await fr.evaluate(() => { document.querySelector('#g-modes [data-mode="game"]').click(); window.__garage.advance(6); }); await pick('ris'); await fr.click('.g-foot [data-act="back"]'); await left();

  // 5. the car screen (the old menu's), its car tapped
  const act = (a) => page.evaluate((a) => window.__game.onAction(a), a), screen = (s) => page.waitForFunction((s) => window.__game.screen === s, s, { timeout: 30000 });
  await act('to-title'); await act('to-car'); await screen('car');
  await garage(() => act('car-garage')); await pick('levs'); await fr.click('#g-go'); const a7 = await left();
  T.check('from the car screen: on to the track screen', tracks(a7, 'levs'), J(a7));

  // 6. a championship's Izberi avto: the race's track is given
  const champ = J({ v: 1, id: 'domaci', diff: 1, car: 'levs', n: 19, rounds: [] });
  await act('to-title'); await page.evaluate((c) => localStorage.setItem('tdgp-champ', c), champ);
  await page.reload(); await menuUp(); await tapsAgain(page); await act('to-champ');   // (the game reads the championship as it starts)
  await screen('champ'); await act('champ-car'); await screen('car');
  const word = async (id) => { await pick(id); const b = await gar(); await fr.click('#g-go'); const c = await gar(); await fr.waitForTimeout(1800); return { b, c, d: await gar() }; };
  const chosen = (w, id) => w.b.act === 'go' && w.c.shown && w.c.done && /✓/.test(w.c.go) && !!w.c.says && w.d.shown && w.d.car === id && w.d.go === 'Izberi' && !w.d.done;
  await garage(() => act('car-garage')); const w1 = await word('ris'); await fr.click('.g-foot [data-act="back"]'); const a8 = await left(), kept = await page.evaluate(() => localStorage.getItem('tdgp-champ'));
  T.check('from a championship\'s car screen: the car chosen, the garage stays; Nazaj back there with it, the championship untouched', chosen(w1, 'ris') && a8.off && a8.screen === 'car' && a8.car === 'ris' && kept === champ, J({ w1, a8, kept }));

  // 7. the career's map
  await act('to-title'); await menuUp(); await tapsAgain(page);   // (the garage closed just now: a click of the test's own only once the game takes taps again)
  const toMap = async () => { await page.click('[data-act="career"] >> visible=true'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: 120000 }); };
  await toMap(); await garage(() => page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="garage"]').click()));
  // 7a. there, a car for sale: the cheapest one not the player's (from Single race every car is driven free: nothing to buy)
  const sale = await fr.evaluate(() => { const g = window.__garage, L = g.ORDER.filter(id => !g.S.cars[id].own && id !== g.S.rent).map(id => [id, Core.CAREER.car[id]]).filter(e => e[1] > 0 && e[1] < g.S.money).sort((a, b) => a[1] - b[1]); return L[0]; });
  await pick(sale[0]); const s0 = await gar(); await fr.dblclick('#g-go'); const s1 = await gar();
  await fr.waitForTimeout(800); const s2 = await gar();
  T.check('a car for sale, its button tapped twice at once: bought once, the garage stays open with it', s0.act === 'buy' && !s0.own && s1.own && s1.n === s0.n + 1 && s1.money === s0.money - sale[1] && s1.car === sale[0] && s2.shown && s2.n === s1.n && s2.money === s1.money && s2.act === 'go', J({ sale, s0, s1, s2 }));
  const w5 = await word(sale[0]); T.check('... then Izberi chooses it, the garage stays', chosen(w5, sale[0]), J(w5));

  // 7b. the car for rent: the button for the next car brings it to the table (avti / kamioni first, if it stands in the other half)
  const hire = await fr.evaluate(() => { const g = window.__garage, $ = (s) => document.querySelector(s), here = () => g.cabinet()[1] === g.S.car;
    for (const half of ['', 'velika', 'osebna']) { if (half && !here()) $(`#g-vrsta [data-act="${half}"]`).click(); for (let n = 0; !here() && n < 40; n++) $('#g-next').click(); }
    g.advance(6); return here() && $('#g-rent').getClientRects().length ? g.S.car : ''; });
  const r0 = await gar(), fee = await fr.evaluate(() => Math.max(1000, Math.round(Core.CAREER.car[window.__garage.S.car] * 0.05 / 50) * 50));
  await fr.dblclick('#g-rent'); const r1 = await gar(); await fr.waitForTimeout(800); const r2 = await gar();
  T.check('a car for rent, Najemi tapped twice at once: rented once, the garage stays open with it', !!hire && r0.car === hire && r0.act === 'buy' && !r0.own && !r0.rent && r1.rent === r0.car && r1.money === r0.money - fee && r1.n === r0.n && r2.shown && r2.money === r1.money && r2.rent === r0.car && r2.act === 'go', J({ hire, fee, r0, r1, r2 }));
  const w6 = await word(hire); T.check('... then Izberi chooses the rented car, the garage stays', chosen(w6, hire), J(w6));
  const w2 = await word('levs'); await fr.click('.g-foot [data-act="back"]'); const a9 = await left();
  const zem = await page.waitForFunction(() => MenuAtlas.isOpen(), null, { timeout: 60000 }).then(() => true, () => false);
  T.check('from the career\'s map: the car chosen, the garage stays; its Nazaj back to the map', chosen(w2, 'levs') && a9.off && a9.car === 'levs' && zem, J({ w2, a9, zem }));
  await page.reload(); await menuUp(); await tapsAgain(page); await page.click('[data-act="single"] >> visible=true'); await garage(yardCar); await pick('ris'); await fr.click('#g-go'); const a10 = await left();
  T.check('... and after it the track step\'s garage goes on to the tracks again', tracks(a10, 'ris'), J(a10));

  // 8. garaza.html as a page of its own: its address says what the game's frame is told
  const own = async () => { await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 }); fr = page.mainFrame(); await fr.evaluate(() => { window.__garage.hold = true; }); };
  const alone = () => fr.evaluate(() => { const go = document.getElementById('g-go'), t = document.getElementById('g-toast'); return { url: location.pathname + location.search, car: window.__garage.S.car, go: go.textContent, says: t.classList.contains('on') ? t.textContent : '' }; });
  const game = async () => { await page.waitForFunction(() => window.__game && window.__game.screen === 'track' && (!window.Menu || Menu.debug().screen === 'track'), null, { timeout: 90000 }).catch(() => null); return page.evaluate(() => ({ url: location.pathname + location.search, screen: window.__game ? window.__game.screen : null, car: window.__game ? Core.MODELS[window.__game.S.car].id : null })); };
  await page.goto(srv.base + '/garaza.html?car=levs'); await own(); await pick('ris'); await fr.click('#g-go'); const p1 = await game();
  T.check('the garage opened by itself: Izberi opens the game at the choice of a track with that car', p1.screen === 'track' && p1.car === 'ris', J(p1));
  // the frame does not answer (an empty page here): the game opens the garage as a page (after 25 s, here after half a second)
  await page.route('**/garaza.html*', (r) => r.request().frame() === page.mainFrame() ? r.continue() : r.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html>' }));
  await page.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(f, t === 25000 ? 500 : t, ...a); });
  await page.goto(srv.base + '/index.html'); await menuUp(); await page.click('[data-act="single"] >> visible=true'); await yardCar();
  await page.waitForURL('**/garaza.html*', { timeout: 60000 }); await own(); await pick('levs'); const q1 = await alone(); await fr.click('#g-go'); const p2 = await game();
  T.check('... opened in place of its frame from the track step: on to the tracks', !/progaDana/.test(q1.url) && p2.screen === 'track' && p2.car === 'levs', J({ q1, p2 }));
  await page.goto(srv.base + '/index.html'); await menuUp(); await toMap(); await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="garage"]').click());
  await page.waitForURL('**/garaza.html*', { timeout: 60000 }); await own(); await pick('ris'); await fr.click('#g-go'); await fr.waitForTimeout(1800); const q2 = await alone();
  T.check('... and from the career\'s map: the car chosen, the garage stays', /[?&]progaDana=1/.test(q2.url) && q2.car === 'ris' && !!q2.says && q2.go === 'Izberi', J(q2));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
