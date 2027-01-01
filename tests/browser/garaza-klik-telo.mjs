// A tap on the car in the garage without shelves (js/garage-klik.js, 29. 12. 2026): the part tapped, and that part alone, is outlined and
// its choices open; no tap is lost.
//  1. Cars of every kind of body: each part a finger can reach in the home view is tapped in its middle (a real touch): its choices open,
//     and what is outlined is that part's own and nothing else. The wing: the wing alone, no sill, no bumper, no splitter; a factory
//     spoiler that is a piece of the boot lid goes with the boot.
//  2. Every part the shop has for the car is in the menu »Odpri meni«: there is no shelf left to buy it from.
//  3. No tap is lost: one in the middle of a fitting show opens its part after it; a tap in every single frame of a show and of the second
//     after it, each on another part than the one before: whenever the show is not running, the part tapped last is open (a tap in a show's
//     last frames and the first one after it used to be lost); a short tap on a page that stands still for a second counts too.
//     (Then every part of a car with a wing and a kit out of the shop: the wing alone, the kit without the wing.)
//  4. A part that is small, hidden or not on the car yet lights the place it goes to and not the big thing beside it (the fuel cap used to
//     light the whole bonnet), and every choice has a picture: its own, or the part's icon where there is nothing to draw. A piece out of the
//     shop, the exhaust the car is sold with and the parts of an old body open themselves wherever a finger meets them, and are lit alone.
//  5. No shelves and no old menu on the page; the arrows for the car, the car/truck switch and the way back are where they were and work.
//     The big screen on the wall behind the camera is one still picture a car: nothing is sent again, at rest or while it is seen.
//  6. The guide of the first visit rings what each of its steps is about and its button can be pressed; a message never lies on the menu.
//  7. Vehicles for rent: no tab and no sign; the buttons for changing the car bring the one that can be rented to the table, »Najemi« and its
//     price under it, whichever car is yours; the arrows go through all the cars as before.
//  8. Small screens: on a narrow phone nothing in the menu's row runs off the screen or out of its button; on a low lying one the tiles of a
//     part are seen whole; on a low upright one the car beside the open choices is as big as on the old page, and nothing lies on it.
//  9. In English the names of the parts, their groups and their choices are English. A lamp has the four kinds its drawer had, each with its own
//     price. When a fitting show begins, the outline and the dimming are gone and stay away until it is over.
// 10. The show at the brakes, the lamps, the light under the car, the calipers and the stickers: the trolley brings the part itself, the arms
//     change it for the old one and the trolley takes that away; both lie on its deck, a lamp flat.
// 11. The windows are outlined as glass, also on the vehicles that have none in the doors. 12. With a keyboard the focus stays on the pressed button, on
//     the choice or on »Odpri meni«, and a key pressed during a show presses nothing. 13. The name of a choice is never cut.
// (The outline itself, read off the picture: garaza-obris-dela.)
// In three parts, so that they run side by side (garaza-klik, garaza-klik-2, garaza-klik-3: sections 1-3, 4-6, 7-13), each on a page of its own.
//   node tests/browser/garaza-klik.test.mjs, -2, -3
import { serve, launch, checker } from './lib.mjs';

// DEL: the part, 1-3 (sections 1-3 | 4-6 | 7-13; together every check of the one test they were)
export async function klik(DEL) {
const T = checker(DEL === 1 ? 'garaza-klik' : 'garaza-klik-' + DEL), srv = await serve(), browser = await launch(), J = JSON.stringify;
// Bodies of every kind: a factory spoiler on the boot lid (levs, kuna), a wing beside a splitter and a diffuser (kozorog, tiger), panels
// cut out of the shell (muscle, srsen), a pick-up, a formula, a truck, an old body whose wing has no name of its own (kaze).
const CARS = ['levs', 'kuna', 'kozorog', 'tiger', 'srsen', 'muscle', 'truck', 'formula', 'cisterna', 'kaze'];
// What may be lit with a part: the names of the body's ranges; »own« = the part's own objects (cut-out panels, wheels).
const MAY = { spojler_spredaj: /^(own|bumperF|splitter|plate|head[LR]|deli:spojler_spredaj|aero:spredaj)$/, spojler_strani: /^(own|skirt[LR]?|sill|deli:spojler_strani|aero:strani)$/, spojler_zadaj: /^(own|bumperR|diffuser|plate|deli:spojler_zadaj|aero:zadaj|aero:lip)$/, vrata: /^(own|door.*|mirror[LR]|win:door.*)$/, vrata2: /^(own|door2[LR]|win:door2[LR])$/,
  prtljaznik: /^(own|trunk|tailgate|spoiler|plate|wiperRear|tail[LR]|aero:krilo)$/, zarometi: /^(own|head[LR])$/, zadnje_luci: /^(own|tail[LR])$/,
  ogledala: /^(own|mirror[LR])$/, maska: /^(own|grille)$/, zatemnitev: /^(own|win:(door|spredaj|zadaj|strop|bok|[ST][LR]).*)$/, platisca: /^(own|wheel)$/, gume: /^(own|wheel)$/, zmigavci: /^(own|head[LR]|tail[LR])$/,
  streha: /^own$/, stresna_zajemalka: /^own$/, zaluzije: /^own$/, auspuh: /^(own|deli:auspuh)$/ };
// The wing each of them leaves the works with, and the name it has in the body (»own« = a mesh or a cut-out without a name): it must be found by
// a tap, and be lit alone. The rest have none: the place where it comes is tapped, and is lit alone (P2j).
const WING = { levs: 'spoiler', kuna: 'spoiler', kozorog: 'wing', tiger: 'wing', srsen: 'wing', formula: 'own', kaze: 'own' };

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
      for (let y = K; y < innerHeight; y += K) for (let x = K; x < innerWidth; x += K) { if (document.elementFromPoint(x, y) !== c) continue; const h = GarageKlik.P.partAt(...__pp(x, y)); if (h && !h.ozadje) at.set(x + ',' + y, h.el); }   // (the things behind the car have their own test, garaza-klik-ozadje)
      for (const [k, el] of at) { const [x, y] = k.split(',').map(Number); let n = 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (at.get((x + i * K) + ',' + (y + j * K)) === el) n++; if (!out[el] || n > out[el][2]) out[el] = [x, y, n]; }
      return out; };
    // (the point of this part nearest to a point of the page, in rings round it)
    window.__near = (el, [x, y], R = 27) => { const c = G.renderer.domElement, is = (x, y) => { const h = document.elementFromPoint(x, y) === c && GarageKlik.P.partAt(...__pp(x, y)); return !!h && !h.ozadje && h.el === el; };
      for (let r = 0; r <= R; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j += Math.abs(i) === r ? 1 : 2 * r) if (is(x + i, y + j)) return [x + i, y + j];
      return null; };
    // (what is outlined, by name: a range of the body, »deli:krilo« a part out of the shop, »aero:krilo« the wing that comes with a kit, »aero:lip« the lip on the lid the game adds with the grip)
    window.__lit = () => { G.frame(0.03); const c = G.cur, D = c.v.body.geometry.userData.deli || {}, r = new Set(), A = c.parts && c.parts.aero, it = A ? A.userData.items : [], inn = (o, q) => { for (; o; o = o.parent) if (o === q) return true; return false; };
      if (!G._dbg.dimOnly.ob) return null;
      c.root.traverse(o => { if (!o.isMesh || !(o.layers.mask & 64)) return; const l = o.userData.lit; if (typeof l === 'string') return void r.add(l); const d = Object.keys(D).find(k => D[k].some(q => !o.geometry.index && o.geometry.drawRange.start === q[0])); if (d) return void r.add('deli:' + d.replace('+', '')); const t = it.find(t => inn(o, t.o)); if (t) return void r.add('aero:' + (t.from === 'drop' ? 'krilo' : t.from === 'up' ? 'lip' : t.from === 'front' ? 'spredaj' : t.from === 'side' ? 'strani' : 'zadaj'));
        r.add(o === c.v.body ? 'BODY' : (c.wheels || []).some(w => w.obj && inn(o, w.obj)) ? 'wheel' : 'own'); }); return [...r]; };
    window.__st = () => ({ st: GarageKlik.M.root.dataset.st, el: GarageKlik.M.st.el, busy: G.busy }); });
  return { page, errors, ctx, st: () => page.evaluate(() => __st()), tap: async (p) => { await page.touchscreen.tap(p[0], p[1]); } };
}

// (progaDana: the race's track is given, so Izberi says its word and stays, section 6; where it goes on to the tracks: garaza-izberi.test.mjs)
const { page, errors, ctx, st, tap } = await open('?progaDana=1');
await page.evaluate(() => __draw(false));

// (every part a finger can reach on the car that stands there, one after another; wing = the names of its wing's pieces, all of them and nothing else, if it has one)
async function every(name, wing) {
  const P = await page.evaluate(() => __parts()), seen = [], bad = [];
  for (const el in P) { if (el === 'barva') continue;
    // (the roof's two parts meet in the middle of it, and MUSCLE's louvres show from the side only in slivers: the home view may come to rest a hair off
    // after a visit, so a point that no longer holds is looked up anew, the nearest one round it)
    const at = await page.evaluate(([el, p]) => __near(el, p) || __parts()[el] || null, [el, P[el]]);
    if (!at) { bad.push({ want: el, at: P[el], gone: 1 }); continue; }
    await tap(at); const r = await page.evaluate(() => { const s = __st(); return { ...s, lit: __lit(), mot: !!GarageKlik.M.st.mot, hood: !!Garage3D.isOpen('hood') }; });
    // (the bonnet is no part to choose: it opens and the camera goes over the engine, garaza-klik-motor; one that does not open is the body)
    if (el === 'motor') { seen.push(el); if (r.mot ? !r.hood : r.el !== 'barva') bad.push({ want: el, at, ...r }); await page.evaluate(async () => { GarageKlik.back(); await __until(() => !Garage3D.moving && !Object.keys(Garage3D.openAll).length && !(Garage3D.cabUp > 0), 40, 0.25); }); continue; }
    seen.push(el + ':' + (r.lit || []).join('+')); if (r.st !== 'del' || r.el !== el || !r.lit || !r.lit.length || (el === 'krilo' ? r.lit.sort().join() !== (wing || 'own') : !MAY[el] || !r.lit.every(n => MAY[el].test(n)))) bad.push({ want: el, at, ...r });
    await page.evaluate(async () => { const W = Garage3D.winState || {}; GarageKlik.back(); Garage3D.openPart(null); for (const k in W) if (W[k] === 1 && k !== 'tint') Garage3D.win(k); await __until(() => !Garage3D.moving && !(Garage3D.cabUp > 0), 40, 0.25); }); }   // (a door, a lid or a pane opens at the first touch: shut again, and all the way: CISTERNA's whole cab comes down later than the camera is back)
  T.check(`${name}: every part tapped opens its own choices and is outlined alone`, seen.length >= 3 && !bad.length, J(bad.length ? bad : seen).slice(0, 700));
  T.check(`${name}: ${wing ? 'its own wing can be tapped' : 'the place of the upper rear spoiler can be tapped'}`, !!P.krilo, J([P.krilo, wing]));
}

const size = async (w, h) => { await page.setViewportSize({ width: w, height: h }); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))); };   // (the menu is laid out anew in the frame after)
// What the parts before left behind, so that each part begins on the same car with the same things on it as in the one run they were
// (until 31. 12. 2026): the car on the table, the shop's parts fitted on levs.
const take = (id) => page.evaluate(async (id) => { GarageKlik.back(); __garage.hold = false; __garage.pickCar(id); const t = performance.now(); while ((Garage3D.cur.M.id !== id || Garage3D.busy) && performance.now() - t < 30000) await new Promise(r => setTimeout(r, 15)); __garage.hold = true; await __until(() => !Garage3D.moving && !Garage3D.busy, 40, 0.25); if (Garage3D.cur.M.id !== id) throw new Error(id + ' is not on the table'); }, id);
const wear = async (fits) => { await take('levs'); await page.evaluate(async (fits) => { for (const [el, k] of fits) { GarageKlik.back(); __garage.fit(el, k); await __adv(0.5); Garage3D.skip(); await __until(() => !Garage3D.busy, 200, 0.25); } await __until(() => !Garage3D.moving, 40, 0.25); }, fits); };
if (DEL === 2) await wear([['platisca', [2, 0]], ['krilo', [2, 1]]]);
if (DEL === 3) { await wear([['platisca', [2, 0]], ['lovilci_blata', [1, 1]]]); await take('skobec'); }

if (DEL === 1) {
// 1, 2. Part by part, car by car.
for (const car of CARS) {
  await page.evaluate(async (car) => { GarageKlik.back(); __garage.hold = false; __garage.pickCar(car); const t = performance.now(); while ((__garage.S.car !== car || Garage3D.busy) && performance.now() - t < 30000) await new Promise(r => setTimeout(r, 15)); __garage.hold = true; await __until(() => !Garage3D.moving && !Garage3D.busy, 40, 0.25); }, car);
  await every(car, WING[car]);
  const M = await page.evaluate((car) => { const E = Object.keys(GarageKlik.P.EL).filter(e => __garage.shows(e, car)), m = GarageKlik.M.moji().flatMap(g => g[2]); return { n: E.length, gone: E.filter(e => !m.includes(e)) }; }, car);
  T.check(`${car}: every part of the shop is in the menu, but for the bonnet (it only opens the engine)`, M.n >= 5 && M.gone.every(e => e === 'hauba'), J(M));
}

// 3. A show in the way of the finger.
const other = (last) => page.evaluate((last) => { const c = Garage3D.renderer.domElement, K = 22, L = window.__grid || (window.__grid = (() => { const a = []; for (let y = 60; y < innerHeight; y += K) for (let x = 10; x < innerWidth; x += K) a.push([x, y]); return a.sort((p, q) => (p[0] * 7 + p[1] * 13) % 31 - (q[0] * 7 + q[1] * 13) % 31); })());
  for (const [x, y] of L) { if (document.elementFromPoint(x, y) !== c) continue; const h = GarageKlik.P.partAt(...__pp(x, y)); if (h && h.el !== last && h.el !== 'barva' && h.el !== 'motor') return { p: [x, y], el: h.el }; } return null; }, last);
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

// The camera at rest stands as far as the car is long and high with its lids shut, also where the car is measured with them open (after a level or a
// part fitted under an open bonnet; it used to stay too far away), and once they are shut the car is measured again.
{ const r = await page.evaluate(async () => { const G = Garage3D, o = {}, far = async () => { GarageKlik.back(); GarageKlik.M.kam(0); await __adv(0.25); return +G._dbg.rest.v.dist.toFixed(3); }; await __until(() => !G.busy && !G.moving && G.cur.hgrid, 80, 0.25); o.shut = await far();
    for (const n of ['doorL', 'doorR', 'hood', 'trunk']) G.openPart(n); await __adv(1.5); o.lids = Object.keys(G.openAll); G.cur.hgrid = G.cur.lpG = null; G.box('car'); o.lid = G.cur.hgrid.lid; o.open = await far();
    G.openPart(null); await __until(() => !Object.keys(G.openAll).length && G.cur.hgrid && !G.cur.hgrid.lid, 80, 0.25); o.again = !!G.cur.hgrid && !G.cur.hgrid.lid; o.after = await far(); return o; });
  T.check('a car measured with its lids open: the camera at rest does not stand further away', r.lids.length > 2 && r.lid && r.again && Math.abs(r.open - r.shut) < 0.03 && Math.abs(r.after - r.shut) < 0.03, J(r)); }

// The same once more with parts out of the shop (a finger on the wing used to outline the kit's sills, splitter and diffuser too): a wing beside
// a kit, the dearest kit, which brings a wing of its own, and a wing alone, whose grip brings the game's plain kit with a lip on the lid.
for (const [name, fits, wing] of [['levs with a wing and a kit from the shop', [['krilo', [1, 0]], ['spojler_spredaj', [2, 0]], ['spojler_strani', [2, 0]], ['spojler_zadaj', [2, 0]]], 'deli:krilo,spoiler'], ['levs with the three lower spoilers and no wing', [['krilo', null], ['spojler_spredaj', [3, 0]], ['spojler_strani', [3, 0]], ['spojler_zadaj', [3, 0]]], WING.levs], ['levs with a wing alone', [['spojler_spredaj', null], ['spojler_strani', null], ['spojler_zadaj', null], ['krilo', [2, 1]]], 'deli:krilo,spoiler']]) {
  const on = await page.evaluate(async (fits) => { for (const [el, k] of fits) { GarageKlik.back(); __garage.fit(el, k); await __adv(0.5); Garage3D.skip(); await __until(() => !Garage3D.busy, 200, 0.25); } await __until(() => !Garage3D.moving, 40, 0.25); return Garage3D.cur.spec.deli; }, fits);
  await every(name, wing); T.check(name + ': on the car', fits.every(([el, k]) => !!on[el] === !!k), J(on));
}

}
if (DEL === 2) {
// 4. Small parts, and the choices' pictures.
const show = (id, el, fit) => page.evaluate(async ([id, el, fit]) => { GarageKlik.back(); if (__garage.S.car !== id) __garage.pickCar(id); await __until(() => Garage3D.cur && Garage3D.cur.M.id === id && !Garage3D.busy, 400, 0.25);
  if (fit) { __garage.fit(el, fit); await __adv(0.5); Garage3D.skip(); await __until(() => !Garage3D.busy, 200, 0.25); }
  GarageKlik.open(el); await __until(() => !Garage3D.moving, 60, 0.25); return [Garage3D.cur.M.id, ...(__lit() || ['nothing'])].join(' '); }, [id, el, fit]);
{ const L = { kolibri: await show('kolibri', 'zamasek'), panter: await show('panter', 'zamasek') }; T.check('the fuel cap: its own place is lit, not the bonnet', L.kolibri === 'kolibri own' && L.panter === 'panter own', J(L)); }
{ const l = await show('strelica', 'zatemnitev'); T.check('the tint on an open racer without windows: its screen', l === 'strelica win:spredaj', l); }
{ const L = [await show('levs', 'lovilci_blata', null), await show('levs', 'lovilci_blata', [1, 1])]; T.check('the mud flaps: the wheels until the car has them, then they alone', /^levs (own|wheel)$/.test(L[0]) && L[1] === 'levs deli:lovilci_blata', J(L)); }
// Pieces out of the shop, the exhaust a car is sold with and the parts of an old body (a mesh of their own over its shell, or a piece of the car that
// carries them): a finger on one opens it, whatever it hangs on, and it alone is outlined. Asked from behind and from both sides at the points of the
// piece that the camera sees. »from« = a piece the game itself draws with a kit or with a wing's grip: the strip on the boot (up) belongs to the
// aero kit, not to the wing; its wing (drop) is the spoiler, also where it stands for the shop's wing on a high car.
const hits = (el, from) => page.evaluate(async ([el, from]) => { GarageKlik.back(); await __until(() => !Garage3D.moving, 60, 0.25);
  const G = Garage3D, c = G.cur, b = c.v.body, U = b.geometry.userData, X = c.v.oldDeli, O = c.v.oPiece || {}, W = G.renderer.domElement.clientWidth, H = G.renderer.domElement.clientHeight, R = [], solid = [], ray = new THREE.Raycaster(), out = { own: 0, seen: 0 };
  const all = (o) => { if (o && o.isMesh) R.push([o, 0, (o.geometry.index || o.geometry.attributes.position).count]); }; ray.layers.enableAll();
  if (from) for (const t of c.parts.aero.userData.items) { if (t.from === from) t.o.traverse(all); } else { if (el === 'ogledala') [O.mirrorL, O.mirrorR].forEach(all);
    const lo = (((c.M.def || {}).mounts || {})[el] || {}).loose; if (lo && c.v.fp) all(c.v.fp.parts[lo[0]]);   // (a wing drawn by the car's own piece)
  for (const [f, t] of (U.deli || {})[el] || (el === 'auspuh' && ((U.stock || {}).auspuh || U.ex)) || []) R.push([b, f, t]);
  if (X && X.body) { let n = 0; for (const k in X.tris) { if (k === el) R.push([X.body, n, n + X.tris[k] * 3]); n += X.tris[k] * 3; } } }
  c.v.grp.traverseVisible(o => { if (o.isMesh && !o.userData.lit) solid.push(o); });
  for (const yaw of [Math.PI - 0.2, -Math.PI / 2 - 0.35, -Math.PI / 2 + 0.35, 0.2]) {
    for (let i = 0; i < 3; i++) { const p = G.camera.position, d = yaw - Math.atan2(p.x, p.z); G._dbg.user.yaw = Math.atan2(Math.sin(d), Math.cos(d)); G.frame(0.03); }
    for (const [m, f, t] of R) { const p = m.geometry.attributes.position, ix = m.geometry.index, at = (i) => new THREE.Vector3().fromBufferAttribute(p, ix ? ix.getX(i) : i), step = 3 * Math.max(1, Math.floor((t - f) / 180));
      for (let i = f; i < t; i += step) { const a = at(i), e = at(i + 1), g = at(i + 2); if (e.clone().sub(a).cross(g.clone().sub(a)).length() < 1e-7) continue;   // (a triangle that another piece draws)
        const w = m.localToWorld(a.add(e).add(g).divideScalar(3)), v = w.clone().project(G.camera), h = []; if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue;
        ray.setFromCamera(new THREE.Vector2(v.x, v.y), G.camera); ray.intersectObjects(solid, false, h); for (const [o] of R) if (o !== b) THREE.Mesh.prototype.raycast.call(o, ray, h);
        if (!h.length || Math.min(...h.map(q => q.distance)) < ray.ray.origin.distanceTo(w) - 0.02) continue;
        const q = GarageKlik.P.partAt((v.x + 1) / 2 * W, (1 - v.y) / 2 * H), n = q ? q.el : '-'; out.seen++; if (n === el) out.own++; else out[n] = (out[n] || 0) + 1; } } }
  return out; }, [el, from]);
{ const bad = [], L = {}; for (const [id, el, fit, lit, ...asks] of [['levs', 'krilo', [2, 1], /^(deli:krilo|spoiler)( (deli:krilo|spoiler))?$/, ['krilo']],
    ['levs', 'spojler_spredaj', [2, 0], /^(bumperF )?deli:spojler_spredaj$/], ['levs', 'spojler_strani', [2, 0], /^deli:spojler_strani$/], ['levs', 'spojler_zadaj', [2, 0], /^(bumperR )?deli:spojler_zadaj$/], ['los4x4', 'krilo', [2, 1], /^(aero:krilo|deli:krilo)$/],
    ['levs', 'auspuh', [1, 1], /^deli:auspuh$/], ['kuna', 'auspuh', null, /^own$/], ['osa', 'auspuh', null, /^own$/],
    ['zmaj', 'prtljaznik', [1, 1], /^(trunk|deli:prtljaznik)( (trunk|deli:prtljaznik))?$/], ['truck', 'krilo', [2, 1], /^old$/], ['truck', 'auspuh', [1, 1], /^old$/], ['truck', 'ogledala', [1, 1], /^old$/], ['formula', 'krilo', [2, 1], /^(own|old)( old)?$/]]) {
    await page.evaluate((id) => { __garage.S.cars[id].own = true; }, id);
    const l = (await show(id, el, fit)).replace(id + ' ', ''), n = []; for (const [e, from] of asks.length ? asks : [[el]]) n.push(await hits(e, from)); L[id + ' ' + el] = [l, ...n]; await page.evaluate((el) => { __garage.fit(el, null); }, el);
    if (!lit.test(l) || n.some(q => q.seen < (id === 'formula' ? 0 : 5) || q.own < q.seen * 0.8)) bad.push(id + ' ' + el); }
  T.check('a finger on a piece out of the shop or on the exhaust opens that piece, and it is outlined alone', !bad.length, J({ bad, L })); }
await page.evaluate(() => { GarageKlik.back(); __draw(true); });
for (const [id, el, icons] of [['kolibri', 'zamasek', 0], ['tiger', 'soncni_pas', 15]]) { const R = []; for (let k = 0; k < 2; k++) { await show(id, el);   // (twice: the icons used to be there only the first time)
  await page.evaluate(() => { __garage.hold = false; }); const all = () => page.evaluate(() => [...document.querySelectorAll('#g-klik .gk-moz button')].map(b => { const i = b.querySelector('img'); return i && i.classList.contains('je') && i.complete && i.naturalWidth > 20 ? i.classList.contains('iko') ? 'icon' : 'own' : 'none'; }));
  await page.waitForFunction(() => { const B = [...document.querySelectorAll('#g-klik .gk-moz button')]; return B.length > 1 && B.every(b => { const i = b.querySelector('img'); return i && i.classList.contains('je') && i.complete; }); }, null, { timeout: 60000 }).catch(() => 0);
  const A = await all(), n = (k) => A.filter(a => a === k).length; R.push({ own: n('own'), icon: n('icon'), none: n('none') }); await page.evaluate(() => { __garage.hold = true; }); }
  T.check(`${id}: every choice of ${el} has a picture` + (icons ? ', the icon where the car has nothing to draw' : ' of its own') + ', opened again too', R.every(r => r.own === 16 - icons && r.icon === icons && !r.none), J(R)); }

// 5. The room and the page round it.
{ await page.evaluate(async () => { GarageKlik.back(); await __until(() => !Garage3D.moving, 40, 0.25); });
  await page.waitForFunction(() => !document.documentElement.classList.contains('gk-mir'), null, { timeout: 60000 });   // (the lowest row takes no finger for 0.35 s after a part is closed)
  const r = await page.evaluate(() => { const see = (s) => { const e = document.querySelector(s); if (!e) return false; const b = e.getBoundingClientRect(), h = b.width && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!h && (h === e || e.contains(h)); }; let shelf = 0;
    Garage3D.scene.traverse(o => { if (/^(rgl|regal|shelf)/i.test(o.name || '')) shelf++; }); return { shelf, box: !!Garage3D.box('rgl:TURBO'), old: see('#g-menu'), prev: see('#g-prev'), next: see('#g-next'), kinds: see('#g-vrsta'), back: see('.g-btn-back'), menu: see('#g-klik [data-a="meni"], #g-klik button') }; });
  T.check('no shelf in the room, no old menu; the arrows, car/truck and the way back are there', !r.shelf && !r.box && !r.old && r.prev && r.next && r.kinds && r.back, J(r));
  // (the big screen hangs behind the camera at rest: its picture, 1440 × 400, is painted and sent to the graphics once for a car)
  const h = await page.evaluate(async () => { const D = Garage3D._dbg, c = Garage3D.camera, made = () => !D.big.job && !!D.big.key && D.big.key === D.bigWant; await __until(made, 240, 0.25);
    let t = null; Garage3D.scene.traverse(o => { const m = o.material && o.material.map; if (m && m.image && m.image.width === 1440) t = m; });
    const sent = (yaw) => { for (let i = 0; i < 6; i++) { const p = c.position, d = yaw - Math.atan2(p.x, p.z); D.user.yaw = Math.atan2(Math.sin(d), Math.cos(d)); Garage3D.frame(0.05); }
      const v = t.version; for (let i = 0; i < 20; i++) Garage3D.frame(0.05); return t.version - v; };   // (a second of the garage's time)
    return { made: made(), rest: sent(0.12), wall: sent(Math.PI), again: sent(0.12) }; });
  T.check('the big screen on the wall behind the camera: its picture made for this car, nothing of it sent to the graphics again, at rest or while its wall is seen', h.made && h.rest === 0 && h.wall === 0 && h.again === 0, J(h));
  const from = await page.evaluate(() => Garage3D.cur.M.id), p = await page.evaluate(() => { const b = document.querySelector('#g-next').getBoundingClientRect(); __garage.hold = false; return [b.left + b.width / 2, b.top + b.height / 2]; }); await tap(p);
  const to = await page.waitForFunction((f) => Garage3D.cur && Garage3D.cur.M.id !== f && !Garage3D.busy && Garage3D.cur.M.id, from, { timeout: 60000 }).then(h => h.jsonValue(), () => null);
  T.check('the arrow brings another car', !!to && to !== from, J({ from, to })); }
// 6. The guide of the first visit and the messages stand above the menu (it once hung over both: a ring was missing, »Naprej« could not be pressed).
// (the guide on its step i, by the number it shows; after the last one closed)
const step = (i) => page.waitForFunction(([i, n]) => { const g = document.querySelector('#g-guide'), s = g.querySelector('.bub small'); return i >= n ? !g.classList.contains('on') : !!s && s.textContent.startsWith((i + 1) + ' / '); }, [i, GUIDE.length], { timeout: 15000 });
const GUIDE = ['car:wheel', 'col0', '#g-klik .gk-tog', '#g-prev'];
{ const kje = () => page.evaluate(() => { const q = Garage3D.box('car:wheel'), c = Garage3D.renderer.domElement.getBoundingClientRect(), r = document.querySelector('#g-guide .ring').getBoundingClientRect(); return [r.left + r.width / 2 - c.left - q.x - q.w / 2, r.top + r.height / 2 - c.top - q.y - q.h / 2, r.width - q.w].map(v => Math.round(v)); });
  await size(412, 915); await page.evaluate(async () => { GarageKlik.back(); await __adv(0.8); __garage.guide(0); }); const O = [await kje()];
  for (const [w, h] of [[844, 390], [412, 915]]) { await size(w, h); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))); O.push(await kje()); } await page.evaluate(() => __garage.guide(99));
  T.check('the phone turned with the guide open: the ring stays round the wheel', O.every(o => Math.abs(o[0]) <= 2 && Math.abs(o[1]) <= 2 && o[2] < 12), J(O)); }
for (const [w, h] of [[412, 915], [844, 390], [1280, 800]]) { await size(w, h);
  const S = []; await page.evaluate(async () => { __garage.hold = true; GarageKlik.back(); await __adv(0.8); __draw(true); __garage.guide(0); });
  for (const [i, at] of GUIDE.entries()) {
    // (the pictures drawn just before finished first: in software they take seconds, no frame comes meanwhile and the tap waits for two; on the
    // CI past its 15 s, which was let go in silence, and every later step was read one behind)
    await page.evaluate(() => { const gl = Garage3D.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); });
    await step(i); S.push(await page.evaluate((at) => { const box = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, over = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
      const R = [...document.querySelectorAll('#g-guide .ring')].map(box), B = document.querySelector('#g-guide .bub'), g = B.querySelector('button').getBoundingClientRect(), cv = Garage3D.renderer.domElement.getBoundingClientRect();
      let t; if (at[0] === '#') t = box(document.querySelector(at)); else { const q = Garage3D.box(at) || { x: 0, y: 0, w: 0, h: 0 }; t = [cv.left + q.x, cv.top + q.y, cv.left + q.x + q.w, cv.top + q.y + q.h]; }
      const m = [(t[0] + t[2]) / 2, (t[1] + t[3]) / 2], hit = at[0] === '#' || at[0] === 'c' && at[1] === 'o' && (Garage3D.pick(m[0] - cv.left, m[1] - cv.top) || {}).key === at || (GarageKlik.P.partAt(m[0] - cv.left, m[1] - cv.top) || {}).el === 'platisca';
      return { rings: R.length, on: hit && R.some(r => r[0] <= m[0] && r[2] >= m[0] && r[1] <= m[1] && r[3] >= m[1] && r[2] - r[0] < t[2] - t[0] + 40), press: document.elementFromPoint(g.left + g.width / 2, g.top + g.height / 2) === B.querySelector('button'), clear: !R.some(r => over(r, box(B))) }; }, at));
    // (the tap's click comes to the page a moment after tap() returns, on a slow runner later than the next step's reading: the next step
    // must be there, or after the last one the guide closed)
    await page.tap('#g-guide button', { timeout: 15000 }); await step(i + 1); }
  T.check(`guide at ${w}×${h}: every step rings what it is about, beside its own words, and its button can be pressed`, S.every(s => s.rings && s.on && s.press && s.clear) && await page.evaluate(() => !document.querySelector('#g-guide').classList.contains('on')), J(S));
  const M = []; for (const el of [null, 'platisca']) M.push(await page.evaluate(async (el) => { if (el) GarageKlik.open(el); await __adv(0.8); __draw(true); document.querySelector('#g-go').click(); await new Promise(r => setTimeout(r, 400));
    const t = document.querySelector('#g-toast'), b = t.getBoundingClientRect(), K = [...document.querySelectorAll('#g-klik .gk-list, #g-klik .gk-vr, #g-klik .gk-st, .g-foot, .g-vrsta')].map(e => e.getBoundingClientRect()).filter(k => k.width && k.height && b.left < k.right && b.right > k.left && b.top < k.bottom && b.bottom > k.top);
    return { on: t.classList.contains('on') && !!t.textContent && b.width > 0, covers: K.length, inside: b.left >= 0 && b.right <= innerWidth }; }, el));
  T.check(`a message at ${w}×${h}: seen whole, never on the menu or the buttons`, M.every(m => m.on && !m.covers && m.inside), J(M)); }
// (the pictures are over: from here on nothing is read off the drawing, so it is off again as at the start. It once stayed on, and the shows of
// sections 9, 10 and 12, drawn whole with software WebGL, took over half of the test's time: stopped at 30 min on GitHub)
await page.evaluate(() => __draw(false));
}
if (DEL === 3) {
// 7. Vehicles for rent. The sign RENT A CAR stood on the front shelf; now the car that can be rented is one of those the buttons for changing the car
//    bring to the table (its half with the car / truck switch, then the arrows), with »Najemi« and the price under it, and nothing else on the page names it.
{ await size(412, 915);
  const r = await page.evaluate(() => { const g = __garage, S = g.S, G = Garage3D, O = g.ORDER, cost = Core.CAREER.car, real = [G.swap, G.sfx], $ = (s) => document.querySelector(s), bad = { order: [], rent: [], back: [] }, out = { cars: 0, far: 0, taps: 0 };
    const seen = (e) => !!e && e.getClientRects().length > 0, num = (s) => +String(s).replace(/\D/g, ''), half = (i) => $(`#g-vrsta [data-act="${i ? 'velika' : 'osebna'}"]`).click(), row = (id) => g.ROWS.findIndex(R => R.includes(id));
    const put = (id) => { for (const k in S.cars) S.cars[k].own = k === id; S.rent = null; S.money = 5e6; S.car = id; g.render(); };
    g.hold = true; GarageKlik.back(); GarageKlik.back(); G.swap = () => {}; G.sfx = () => {};   // (a walk through all of them: no car is built for it)
    for (const R of g.ROWS) for (const [b, want] of [['#g-next', R], ['#g-prev', [R[0], ...R.slice(1).reverse()]]]) { put(R[0]); const got = [S.car]; for (let i = 1; i < R.length; i++) { $(b).click(); got.push(S.car); } $(b).click();
      if (S.car !== R[0] || got.join() !== want.join() || R.some((id, i) => i && cost[id] < cost[R[i - 1]])) bad.order.push(b + ' ' + got.join(' ').slice(0, 200)); }
    out.all = new Set(g.ROWS.flat()).size === O.length && g.ROWS.flat().length === O.length;
    for (const id of O) { put(id); out.cars++; const to = g.cabinet()[1], fee = Math.max(1000, Math.round(cost[to] / 1000) * 50), i = row(id), j = row(to);
      if (i !== j) { out.far++; half(j); } for (let n = 0; S.car !== to && n < g.ROWS[j].length; n++) { $('#g-next').click(); out.taps++; }
      const b = $('#g-rent'); if (S.car !== to || !seen(b) || num(b.querySelector('small').textContent) !== fee) bad.rent.push([id, to, S.car]);
      if (i !== j) { half(i); if (S.car !== id) bad.back.push([id, S.car]); } }
    out.tab = document.querySelectorAll('.gk-naj').length; G.swap = real[0]; G.sfx = real[1]; return { bad, out }; });
  T.check(`the arrows go through ${r.out.cars} vehicles as before: each half, the cheapest first, every one once and round again, both ways`, r.out.cars > 60 && r.out.all && !r.bad.order.length, J(r.bad.order).slice(0, 400));
  T.check(`whichever car is yours, the buttons for changing the car bring the one for rent to the table (${r.out.far} times out of the other half), »Najemi« and its price under it; avti / kamioni brings back the one that stood there`, r.out.far > 5 && !r.bad.rent.length && !r.bad.back.length && !r.out.tab, J([r.bad.rent.slice(0, 4), r.bad.back.slice(0, 4), r.out]));
  // (real taps and real changes of the car, from a car to a truck and back)
  const onTable = (id) => page.waitForFunction((id) => Garage3D.cur && (id ? Garage3D.cur.M.id === id : Garage3D.cur.M.id === __garage.S.car && __garage.ROWS[1].includes(__garage.S.car)) && !Garage3D.busy && !Garage3D.moving, id, { timeout: 60000 }).then(() => true, () => false), mid = (s) => page.evaluate((s) => { const e = document.querySelector(s), b = e ? e.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }; return [b.left + b.width / 2, b.top + b.height / 2]; }, s);
  const to = await page.evaluate(() => { const g = __garage, S = g.S; for (const k in S.cars) S.cars[k].own = k === 'muscle'; S.car = Garage3D.cur.M.id; g.hold = false; g.pickCar('muscle'); return g.cabinet()[1]; }), was = await onTable('muscle');
  await tap(await mid('#g-vrsta [data-act="velika"]')); const other = await onTable(''); await page.evaluate((to) => { const R = __garage.ROWS[1]; __garage.pickCar(R[(R.indexOf(to) + R.length - 1) % R.length]); }, to); await onTable('');
  await tap(await mid('#g-next')); const came = await onTable(to); await tap(await mid('#g-rent')); const paid = await page.waitForFunction((id) => __garage.S.rent === id, to, { timeout: 20000 }).then(() => true, () => false);
  await onTable(to); await tap(await mid('#g-vrsta [data-act="osebna"]')); const home = await onTable('muscle');
  T.check('real taps: »kamioni« and the arrow bring the truck for rent to the table, it is rented there, and »avti« brings the car back', was && other && came && paid && home, J({ was, other, to, came, paid, home })); }
// 8. Small screens. A narrow phone: »Odpri meni« stays on the screen and the words of the button for buying in the button. A low lying one (a phone with the
//    browser's bar over the page): the tiles are seen whole, what goes with a part (its stripes, the number) stands beside the menu, and the car / truck
//    switch makes room for all that while a part is open, no longer.
{ await page.evaluate(() => { const g = __garage, S = g.S; g.hold = true; for (const k in S.cars) S.cars[k].own = k === S.car; S.rent = null; S.money = 5e6; g.render(); GarageKlik.back(); GarageKlik.back(); });
  const bad = [], low = []; let seen = 0;
  for (const [w, h] of [[320, 568], [360, 640], [412, 915], [568, 320], [640, 360], [667, 375], [844, 340]]) { await size(w, h);
    const r = await page.evaluate(async () => { const g = __garage, S = g.S, P = GarageKlik.P, q = (s) => document.querySelector('#g-klik ' + s), box = (e) => e.getBoundingClientRect(), out = []; let n = 0;
      const look = (what, price) => { n++; const V = box(q('.gk-vr')), t = q('.gk-tog'), T = box(t), B = box(q('.gk-gl')), H = box(q('.gk-nam')), N = [...document.querySelectorAll('#g-klik .gk-st b')].map(box), e = [];
        if (T.right > Math.min(V.right + 1, innerWidth - 4) || t.scrollWidth > t.clientWidth + 1) e.push('toggle ' + Math.round(T.right) + ' of ' + innerWidth); if (B.width && B.right > T.left + 1) e.push('buttons over each other');
        if (what !== 'closed' && (!B.width || (price && !q('.gk-gl').innerText.includes(P.num(price))))) e.push('no words or no price in the button'); if (B.width) for (const c of q('.gk-gl').children) { const z = box(c); if (z.left < B.left + 2 || z.right > B.right - 2 || z.top < B.top || z.bottom > B.bottom) e.push('words out of the button: ' + c.textContent); }
        if (H.width && N.some(b => b.width && b.left < H.right && b.right > H.left && b.top < H.bottom && b.bottom > H.top)) e.push('numbers over the hint'); if (e.length) out.push(`${S.lang} ${what}: ${e.join(', ')}`); };
      // (the dearest thing the car can get gives the longest words)
      let top = [0]; for (const el in P.EL) for (const o of P.options(el)) if (P.price(el, o.k) > top[0]) top = [P.price(el, o.k), el, o.k];
      for (const lang of ['sl', 'en']) { if (S.lang !== lang) document.querySelector('#g-lang').click(); GarageKlik.draw(); await __adv(0.3, 0.1); look('closed');
        for (const [what, t, money] of [['to buy', top, 5e6], ['too dear', top, 1]]) { S.money = money; GarageKlik.open(t[1]); GarageKlik.M.izberi(t[2]); look(what, t[0]); GarageKlik.back(); } S.money = 5e6; }
      document.querySelector('#g-lang').click(); return { out, n, top }; });
    seen += r.n; for (const o of r.out) bad.push(`${w}×${h} ${o}`); if (!r.top[0]) bad.push('nothing to buy'); }
  T.check('narrow phones, both languages: »Odpri meni« on the screen, the words for buying in their button, the numbers beside the hint', seen >= 42 && !bad.length, `${bad.length} of ${seen} ` + J(bad.slice(0, 5)));
  for (const [w, h] of [[844, 390], [844, 340], [800, 304], [640, 296], [568, 320]]) { await size(w, h);
    low.push(await page.evaluate(async () => { const q = (s) => document.querySelector(s), box = (s) => { const b = (typeof s === 'string' ? q(s) : s).getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; }, sw = () => { const e = q('#g-vrsta'); return !!e.getClientRects().length && getComputedStyle(e).visibility === 'visible'; };
      const hit = (a, b) => a.w && b.w && a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1, o = { at: `${innerWidth}×${innerHeight}`, high: [], whole: true, extra: [], open: [] };
      const look = () => { const L = box('#g-klik .gk-list'), M = box('#g-klik .gk-moz'), t = q('#g-klik .gk-moz button.on') || q('#g-klik .gk-moz button'), B = box(t), top = Math.max(L.t, M.t, 0), end = Math.min(L.b, M.b, innerHeight); o.high.push(Math.round(Math.min(B.b, end) - Math.max(B.t, top)));
        for (const e of t.children) { const z = box(e); if (z.h && (z.t < top - 1 || z.b > end + 1 || z.r > B.r + 1)) o.whole = false; } const X = box('#g-klik .gk-vec'), sees = q('#g-klik .gk-vec').firstChild && X.w > 0; o.open.push(sw());
        if (sees) o.extra.push(X.l >= 0 && X.r <= innerWidth && X.t >= 0 && X.b <= innerHeight && !['#g-klik .gk-moz', '#g-klik .gk-vr', '.g-foot'].some(s => getComputedStyle(q(s)).visibility === 'visible' && hit(X, box(s))) && (!sw() || !hit(X, box('#g-vrsta')))); };
      for (const el of ['platisca', 'nalepke']) { GarageKlik.open(el); await __adv(0.3, 0.1); look(); GarageKlik.M.meni(); await __adv(0.3, 0.1); look(); GarageKlik.back(); GarageKlik.back(); } o.shut = sw(); return o; })); }
  const turned = []; for (const [w, h] of [[640, 360], [412, 915], [640, 360]]) { await size(w, h); turned.push(await page.evaluate(async (first) => { if (first) GarageKlik.open('platisca'); await __adv(0.3, 0.1); const v = document.querySelector('#g-vrsta'); return getComputedStyle(v).visibility === 'visible'; }, !turned.length)); }
  T.check('low lying phones: name, price and picture of a part seen whole, what goes with it on the screen and on nothing else', low.every(o => o.high.every(x => x >= 36) && o.whole && o.extra.length && o.extra.every(Boolean)), J(low.map(o => [o.at, o.high.join(), o.whole, o.extra.join()])));
  T.check('… and the car / truck switch stands there whenever no part is open, lying too (the 4 × 4 choices need its room)', low.every(o => o.shut) && turned[1] && !turned[0] && !turned[2], J([low.map(o => [o.at, o.open.join(), o.shut]), turned]));
  await page.evaluate(() => { GarageKlik.back(); GarageKlik.back(); });
  // A low upright phone: the car is not squeezed into a stamp between the switch and the choices (it was 80 px wide there); it stands whole above them,
  // the choices are seen whole, and the car / truck switch can be pressed all the while. (K1523, the user's decision: the cars as large as the longest lets
  // them be, so the box round the car (and, turned aslant, a piece of its roof too) reaches a little under the switch there, and on the lowest phone under the
  // highest list; measured K1563: 23 px at most under the switch, 15 px under the list on 320×568 only. list, sw: as far as that and no further.)
  const up = []; for (const [w, h, list] of [[375, 553, 6], [360, 560, 6], [320, 568, 15]]) { await size(w, h); up.push(await page.evaluate(async ([list, sw]) => {
    const q = (s) => document.querySelector(s), c = Garage3D.renderer.domElement, o = { at: `${innerWidth}×${innerHeight}`, wide: {}, bad: [] };
    const look = (what) => { const r = c.getBoundingClientRect(), k = r.width / c.clientWidth, b = GarageKlik.P.okvir(), C = { l: r.left + b[0] * k, t: r.top + b[1] * k, r: r.left + b[2] * k, b: r.top + b[3] * k }; o.wide[what] = Math.round(C.r - C.l);
      const L = q('#g-klik .gk-list').getBoundingClientRect(), X = q('#g-klik .gk-vec').getBoundingClientRect(); if (C.l < 0 || C.r > innerWidth || C.b > (X.height ? Math.min(X.top, L.top) : L.top) + list || C.t < q('#g-nazaj').getBoundingClientRect().bottom - 6) o.bad.push(what + ': the car');
      for (const e of document.querySelectorAll('#g-vrsta button')) { const z = e.getBoundingClientRect(), hit = document.elementFromPoint(z.left + z.width / 2, z.top + z.height / 2); if (!z.width || !e.contains(hit) || (z.left < C.r - 6 && z.right > C.l + 6 && z.top < C.b - 6 && z.bottom > C.t + sw)) o.bad.push(what + ': the switch'); }
      const M = q('#g-klik .gk-moz').getBoundingClientRect(); for (const e of [q('#g-klik .gk-moz button'), ...q('#g-klik .gk-moz button').children]) { const z = e.getBoundingClientRect(); if (z.height && (z.top < M.top - 1 || z.bottom > Math.min(M.bottom, L.bottom) + 1)) o.bad.push(what + ': a choice'); }
      if (q('#g-klik .gk-moz button').getBoundingClientRect().height < 38) o.bad.push(what + ': a low choice'); };
    for (const el of ['platisca', 'zarometi', 'krilo', 'nalepke']) { GarageKlik.open(el); GarageKlik.M.meni(); await __adv(2); look(el); GarageKlik.back(); GarageKlik.back(); await __adv(1); } return o; }, [list, 24])); }
  T.check('low upright phones: the car beside the open choices is no stamp and stays in its place at its size whichever part is open (K1388), whole, and the car / truck switch free', up.every(o => Object.values(o.wide).every(w => w >= 135 && Math.abs(w - o.wide.platisca) <= 1) && !o.bad.length), J(up)); }
// 9. In the player's language, the four kinds of a lamp, and a fitting show without the outline.
{ await size(412, 915);
  const r = await page.evaluate(async () => { const g = __garage, S = g.S, K = GarageKlik, P = K.P, out = { parts: 0, bad: [] }, only = { sl: new Map(), en: new Map() }, all = { sl: new Set(), en: new Set() };
    const walk = (x) => { if (Array.isArray(x) && x.length === 2 && x.every(t => typeof t === 'string')) { all.sl.add(x[0]); all.en.add(x[1]); if (x[0] !== x[1]) { only.sl.set(x[0], x[1]); only.en.set(x[1], x[0]); } } else if (x && typeof x === 'object') for (const k in x) walk(x[k]); };
    for (const el in P.EL) { walk(P.EL[el].n); walk(P.EL[el].c); } walk(Object.values(g.D4).map(L => L.map(q => q[0])));
    for (const lang of ['en', 'sl']) { if (S.lang !== lang) document.querySelector('#g-lang').click(); const not = lang === 'en' ? 'sl' : 'en', T = new Set(), own = (e) => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join('');
      for (const id of ['muscle', 'truck']) { S.cars[id].own = true; S.car = id; for (const el of K.M.moji(id).flatMap(m => m[2])) if (P.EL[el]) { K.open(el); if (!K.M.st.odprt) K.M.meni(); K.M.izberi(1); out.parts++;
        const t = [...document.querySelectorAll('#g-klik *')].map(own).filter(Boolean); for (const x of t) { T.add(x); for (const y of x.split(' · ')) if (only[not].has(y) && !all[lang].has(y)) out.bad.push(`${lang} ${el}: ${y}`); }
        if (!t.includes(P.EL[el].n[lang === 'en' ? 1 : 0])) out.bad.push(`${lang} ${el}: no name`); K.back(); } }
      out[lang] = T.size; } S.car = 'muscle'; g.render(); return out; });
  T.check(`the menu speaks the player's language: ${r.parts} times a part open, its name, the names beside it and its choices`, r.parts > 60 && r.en > 100 && r.sl > 100 && !r.bad.length, J([r.parts, r.en, r.sl, r.bad.length, [...new Set(r.bad)].slice(0, 12)]));
  const L = await page.evaluate(async () => { const g = __garage, S = g.S, G = Garage3D, K = GarageKlik, out = {}; for (const el in g.D4) { const D = g.D4[el], N = K.P.options(el).map(q => [q.ime, q.k ? g.price(el, q.k - 1 >> 2, q.k - 1 & 3) : 0]), bad = []; S.money = 5e6; g.render(); K.open(el); if (K.M.st.el !== el) { out[el] = ['not on this car']; continue; }
      const T = [...document.querySelectorAll('#g-klik .gk-moz button')].map(b => b.innerText); if (N.length !== 16 || N[0][0] !== D[0][0][0] || T.length !== 16 || T.some((t, i) => !t.includes(N[i][0]) || (i && +t.replace(/^[^\n]*\n/, '').replace(/\D/g, '') !== N[i][1]))) bad.push(T);
      for (const i of [2, 15]) { const k = K.P.options(el)[i].k, m = S.money; K.M.izberi(k); K.M.kupi(); await __until(() => !G.busy, 400, 0.25); if (K.P.has(el) !== k || m - S.money !== N[i][1]) bad.push([i, k, K.P.has(el), m - S.money, N[i][1]]); }
      out[el] = bad; K.back(); } return out; });
  T.check('every kind of lamp has sixteen choices, the stock one first, with their names and prices, and the one chosen is the one bought', Object.keys(L).length === 4 && Object.values(L).every(b => !b.length), J(L).slice(0, 900));
  const F = await page.evaluate(async () => { const S = __garage.S, G = Garage3D, K = GarageKlik, out = []; for (const [el, k, whole] of [['platisca', 6, false], ['krilo', 7, false], ['zavore', 6, true]]) { S.money = 5e6; __garage.render(); K.open(el); if (whole && !K.M.st.odprt) K.M.meni(); await __adv(0.5); const before = !!__lit(); K.M.izberi(k); await __adv(0.3); K.M.kupi();
      const o = { el, before, busy: G.busy, frames: 0, lit: 0 }; while (G.busy && o.frames < 900) { o.frames++; if (__lit() || G._dbg.dim) o.lit++; await __adv(0.1, 0.1); } o.fits = K.P.has(el) === k; await __adv(0.3); o.after = !!__lit(); out.push(o); K.back(); K.back(); } return out; });
  T.check('a fitting show: the outline and the dimming go when it begins, stay away all through it and come back after it', F.every(o => o.busy && o.frames > 5 && !o.lit && o.fits) && F[0].before && F[0].after && F[1].after, J(F)); }   // (no wing on the car: nothing to outline before it; with the menu open the outline is only a flash)
// 10. A show at the brakes, the lamps and what is glued on the body: the trolley brings the very part, the two arms change it for the old one, the trolley takes that
// away. No grey case in the arms; a part on the trolley lies on its deck, over the deck, a lamp flat.
{ await size(412, 915); const V = await page.evaluate(async () => { const g = __garage, S = g.S, G = Garage3D, D = G._dbg, K = GarageKlik, out = [], v = new THREE.Vector3(), n2 = (x) => +x.toFixed(3);
    const deck = () => { const R = D.CART.root; R.updateMatrixWorld(true); return R.children.slice(1).map(o => { const a = [9, 9, 9], b = [-9, -9, -9];
      o.traverse(m => { const A = m.isMesh && m.geometry.attributes.position; for (let i = 0; A && i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(m.matrixWorld).sub(R.position).toArray().forEach((x, j) => { a[j] = Math.min(a[j], x); b[j] = Math.max(b[j], x); }); } });
      return { low: n2(a[1] - D.CART.deck), high: n2(b[1] - a[1]), long: n2(Math.max(b[0] - a[0], b[2] - a[2])), off: n2(Math.max(Math.abs(a[0] + b[0]) / D.CART.L, Math.abs(a[2] + b[2]) / D.CART.W)) }; }); };
    for (const [id, els] of [['levs', ['celjusti', 'nalepke', 'zavore', 'luc_pod_avtom', 'zarometi', 'zadnje_luci']], ['muscle', ['zavore', 'luc_pod_avtom']]]) {
      K.back(); K.back(); if (S.car !== id) g.pickCar(id); await __until(() => G.cur && G.cur.M.id === id && !G.busy, 400, 0.25); S.cars[id].own = true;
      for (const el of els) { S.money = 5e6; g.render(); K.open(el); if (!K.M.st.odprt) K.M.meni(); await __adv(0.3);
        const q = K.P.options(el).filter(q => q.k && !K.P.owns(el, q.k)).pop(), o = { at: id + ' ' + el, t: 0 }, has = (s) => D.FIT.log.some(x => x.step === s); K.M.izberi(q.k); K.M.kupi();
        while (G.busy && o.t < 25) { await __adv(0.05, 0.05); o.t = n2(o.t + 0.05); if (!o.new && has('cart.parked') && !has('old.out')) o.new = deck(); if (!o.old && has('pod.back') && D.cart.on) o.old = deck(); }
        const L = D.FIT.log.map(x => x.step), s = D.FIT.log.find(x => x.step === 'swap') || {}, i = (x) => L.indexOf(x), W = ['cart.in', 'cart.parked', 'old.out', 'swap', 'fit', 'pod.back'].map(i);
        o.real = s.old === 'real' && !!s.pod; o.log = L.join(); o.order = W.every((x, j) => x >= 0 && (!j || x > W[j - 1])); o.fits = K.P.has(el) === q.k; o.away = !D.cart.on && !G._dbg.bridge.free; out.push(o); K.back(); K.back(); } }
    return out; });
  const lies = (L, lamp) => !!L && L.length > 0 && L.every(p => p.low >= 0 && p.low < 0.012 && p.off < 0.5 && (!lamp || p.high < p.long * 0.75));
  T.check('a show at the brakes, the lamps, the light under the car, the calipers and the stickers: the trolley brings the part itself, the arms change it for the old one', V.length === 8 && V.every(o => o.real && o.order && o.fits && o.away && o.t < 15), J(V.map(o => [o.at, o.t, o.real, o.order, o.fits, o.away])));
  T.check('… and both lie on the trolley\'s deck, a lamp flat', V.every(o => lies(o.new, /zarometi|zadnje_luci/.test(o.at)) && lies(o.old, /zarometi|zadnje_luci/.test(o.at))), J(V.map(o => [o.at, o.new, o.old])).slice(0, 1800)); }
// 11. A side window opens the glass and the glass is what is outlined. Five vehicles have no pane in the door the outline looked in (an open side, a slit of
//     their own kind): there the whole door was outlined.
{ await size(412, 915);
  const r = await page.evaluate(async (ids) => { const g = __garage, G = Garage3D, K = GarageKlik, near = (c, i, q) => q.every((v, n) => Math.abs(c[i + n] - v) < 0.02), out = {};
    for (const id of ids) { K.back(); K.back(); if (g.S.car !== id) g.pickCar(id); await __until(() => G.cur && G.cur.M.id === id && !G.busy, 400, 0.05); K.open('zatemnitev'); await __adv(0.2, 0.05); const b = G.cur.v.body; let glass = 0, other = 0;
      G.cur.v.grp.traverse(m => { if (!m.isMesh || m.userData.lit === undefined || m.parent !== b) return; const P = m.geometry.attributes.position.array, C = m.geometry.attributes.color && m.geometry.attributes.color.array, ix = m.geometry.index && m.geometry.index.array, d = m.geometry.drawRange, n = ix ? ix.length : P.length / 3;
        for (let i = Math.max(0, d.start); i < Math.min(n, isFinite(d.count) ? d.start + d.count : n); i += 3) { const a = (ix ? ix[i] : i) * 3; if (C && (near(C, a, [0.1, 0.13, 0.19]) || near(C, a, [0.04, 0.05, 0.08]))) glass++; else other++; } }); out[id] = [glass, other]; }
    K.back(); K.back(); return out; }, ['lisica', 'levk', 'sovadirka', 'gad', 'goljat', 'muscle', 'truck']);
  T.check('the windows are outlined as glass on every vehicle, also where the doors have none', Object.values(r).every(q => q[0] > 0 && !q[1]), J(r)); }
// 12. With a keyboard. The pressed button is drawn anew, hidden or disabled, and the focus stays where the player was: on the same button, else on the chosen
//     option, else on »Odpri meni«. A key pressed during a show presses nothing, and a finger is given no focus.
{ await size(1280, 800);
  await page.evaluate(async () => { const g = __garage, S = g.S; GarageKlik.back(); GarageKlik.back(); if (S.car !== 'muscle') g.pickCar('muscle'); await __until(() => Garage3D.cur && Garage3D.cur.M.id === 'muscle' && !Garage3D.busy, 400, 0.05); S.cars.muscle.own = true; S.money = 5e6; g.render(); GarageKlik.draw(); });
  const at = () => page.evaluate(() => { const b = document.activeElement.closest('#g-klik [data-a]'); return b ? b.dataset.a : document.activeElement.tagName; }), now = () => page.evaluate(() => [GarageKlik.M.root.dataset.st, GarageKlik.M.st.el || '', GarageKlik.M.st.k, __garage.S.money, Garage3D.busy].join()), got = [];
  const press = async (a, want, key = 'Enter') => { if (a) await page.evaluate((a) => document.querySelector('#g-klik [data-a="' + a + '"]').focus(), a); await page.keyboard.press(key); const f = await at(), s = await now(); got.push([a || key, f, s, f === want]); return s; };
  await press('meni', 'meni'); await page.evaluate(() => GarageKlik.open('platisca'));
  const k = await page.evaluate(() => { const P = GarageKlik.P; return P.options('platisca').map(o => o.k).find(k => k && k !== P.has('platisca') && !P.owns('platisca', k)); });
  await press('k:' + k, 'k:' + k); await page.evaluate(() => document.querySelector('#g-klik [data-a="kupi"]').focus()); await page.keyboard.press('Enter');
  const a = await now(); await page.evaluate(() => document.querySelector('#g-klik [data-a="meni"]').focus()); await page.keyboard.press('Enter'); const b = await now(), quiet = a === b && a.endsWith('true') && !a.includes('5000000');
  await page.evaluate(() => document.querySelector('#g-klik [data-a="kupi"]').focus()); await page.evaluate(async () => { await __until(() => !Garage3D.busy, 500, 0.05); await __adv(0.2, 0.05); }); got.push(['after the show', await at(), await now(), ['k:' + k, 'meni'].includes(await at())]);
  await press('k:' + k, 'k:' + k); await press('', 'meni', 'Escape'); await press('', 'meni'); await press('sk:1', 'sk:1');
  const chip = await page.evaluate(() => document.querySelector('#g-klik .gk-cip [data-a]:not(.on)').dataset.a); await press(chip, chip); await page.evaluate(() => { GarageKlik.back(); GarageKlik.back(); GarageKlik.open('nalepke'); }); await press('stev:1', 'stev:1'); await press('zapri', 'meni');
  T.check('keyboard: choosing, buying, closing keep the focus on the button, on the choice or on »Odpri meni«', got.length === 10 && got.every(q => q[3]), J(got.filter(q => !q[3]).concat([got.length])));
  T.check('… and a key pressed during a fitting show presses nothing', quiet, J([a, b]));
  await page.evaluate(() => { GarageKlik.back(); GarageKlik.back(); GarageKlik.open('platisca'); GarageKlik.M.meni(); document.activeElement.blur(); });
  await tap(await page.evaluate(() => { const r = document.querySelector('#g-klik [data-a="sk:2"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })); const f = await at(), s = await st();
  T.check('… and a finger is given no focus', f === 'BODY' && s.st === 'odprt' && s.el !== 'platisca', J([f, s])); await page.evaluate(() => { GarageKlik.back(); GarageKlik.back(); }); }
// 13. The name of a choice is never cut: a longer one takes two or three lines, on a low screen it stays in one and its button is wider.
{ const bad = []; let seen = 0; await page.evaluate(() => { const S = __garage.S; S.cars[S.car].own = true; S.money = 5e6; __garage.render(); });
  for (const [w, h] of [[412, 915], [320, 568], [844, 390], [1280, 800]]) { await size(w, h);
    const r = await page.evaluate(async () => { const K = GarageKlik, S = __garage.S, out = []; let n = 0; for (const lang of ['sl', 'en']) { if (S.lang !== lang) document.querySelector('#g-lang').click(); GarageKlik.draw(); await __adv(0.1, 0.05);
      for (const el of K.M.moji(S.car).flatMap(m => m[2])) { K.open(el); if (!K.M.st.odprt) K.M.meni(); if (K.M.st.el !== el) continue;
        for (const b of document.querySelectorAll('#g-klik .gk-moz button')) { const t = b.querySelector('b'); if (!t) continue; n++; const B = b.getBoundingClientRect(), N = t.getBoundingClientRect(); if (t.scrollWidth > t.clientWidth || t.scrollHeight > t.clientHeight + 1 || N.left < B.left - 0.5 || N.right > B.right + 0.5 || N.top < B.top - 0.5 || N.bottom > B.bottom + 0.5) out.push(lang + ' ' + el + ': ' + t.textContent); } } }
      K.back(); K.back(); if (S.lang !== 'sl') document.querySelector('#g-lang').click(); return { out, n }; }); seen += r.n; for (const o of r.out) bad.push(`${w}×${h} ${o}`); }
  T.check('the names of all the choices are whole, both languages', seen > 2000 && !bad.length, `${bad.length} of ${seen} ` + J(bad.slice(0, 6))); }
}
T.check('no error on the page', !errors.length, J(errors).slice(0, 600));
await srv.close(); await browser.close(); T.done();
}
