// The garage (garaza.html): the workshop over the whole screen (the page's buttons over it: the arrow back and the coins at the top, the
// car's name, the cars before and after it, Izberi progo and Dirkaj at the bottom), the guide on the first visit; no shelves behind the car nor
// before it (a part is chosen by a tap on the car or in the menu: garaza-klik.test.mjs, garaza-obris-dela.test.mjs); ring 9 over the car
// with its two hanging arms (no robot nor stand on the floor), the chamber's glass; the camera (left and right only); the engine's menu
// behind the page's (four tabs with their prices, four tiles, buying: coins, the tyres on offer, the stock part back), the parts put on
// by the ring's arms (on the trolley: sklops 7 and 8), the four upgrades from the parts (the chip over the car: MOČ
// with its bolt, x kW → y kW); the service by the arms (its price by the wear and the car's worth; the LEV S, the FORMULA, the KAMEN
// lorry; at its end the chip: STANJE with its wrench, x % → 100 %), the paint chosen in the car's own panel, put on by the chamber's show; the English page;
// every car of the game's fleet with all its parts; the garage opened from the game's car screen and its back and
// Izberi progo buttons. The animations run on a clock the test steps itself (software WebGL is
// slow). Zero page errors allowed.
// (gone with the shelves, 29. 12. 2026, their checks too: the cabinet's three maquettes, its eight drawers, the SERVICE button and the colour
// circles, the regal's things lit in a menu and its wings in the car's colour, the wall's screens; a car is rented by the » button to it)
//   node tests/browser/garage.test.mjs, garage-2.test.mjs … garage-5.test.mjs (the flow in five parts: GitHub's fast round runs each in some 10 minutes)
import { serve, launch, checker } from './lib.mjs';
import avtiLib from '../lib/avti.js';
const AVTI = avtiLib.avti();

// DEL: which part of the flow runs (1: sections 0-3, 2: 4 and 4c, 3: 5-7, 4: 8 to 9b, 5: #382 and after; section 0 and the checks of the page in each)
// (AVTI, the quick round of a pull request that changes only cars' own files: the page opened, then what goes over the cars only on the changed
// ones (the chamber's glass, all the parts); the garage's own sections (`&& VSE`: the camera, the menus,
// the paint, English, the game's screens) only when this part uses one of the changed cars in them (V_GARAZI); all of it at night)
export async function garage(DEL) {
const VSE = !AVTI.length || avtiLib.vGarazi(DEL, AVTI);
const T = checker(DEL === 1 ? 'garage' : 'garage-' + DEL);
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => errors.push('request failed: ' + r.url()));
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { __garage.longFit = true; });   // (the long shows by the arms below; the user's »Kupi« is short, D 15. 12.: checked at the end)
  // the buttons of the cars before and after (in the shown car's half, cars or large vehicles): their pictures there at once, the page
  // opened: the car's own, or until it is drawn its ready-made one (assets/garaza/avti)
  const btnPics = () => page.evaluate(() => { const O = __garage.row(), i = O.indexOf(__garage.S.car), t = __garage.thumbs();
    return [[O[(i - 1 + O.length) % O.length], 'g-prev'], [O[(i + 1) % O.length], 'g-next']].map(([id, el]) => { const m = document.querySelector('#' + el + ' .th img'), c = __garage.S.cars[id].color;
      return !!(m && m.complete && m.naturalWidth >= 160 && (t[id] && t[id][c] ? m.src === t[id][c] : m.src.endsWith('/assets/garaza/avti/' + id + '.webp'))); }); });
  { const b = await btnPics(); T.check('the cars\' buttons: both pictures there at once, the page opened', b.every(Boolean), JSON.stringify(b)); }
  await page.waitForTimeout(800);
  // (the guide comes 0.4 s after the first picture; that one alone takes some 4 s in software drawing: two pictures waited for first,
  // then the guide within 5 s, else it comes too late)
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForFunction(() => document.getElementById('g-guide').classList.contains('on'), null, { timeout: 5000 }).catch(() => {});
  // the guide on the first visit (a fresh profile): four steps, each a ring round what to tap and a bubble; done, it is not shown again
  {
    const g = await page.evaluate(async () => { const el = document.getElementById('g-guide'), out = { on: el.classList.contains('on'), steps: [] };
      for (let i = 0; i < 8 && el.classList.contains('on'); i++) { out.steps.push({ ring: el.querySelectorAll('.ring').length, t: el.querySelector('.bub b').textContent }); el.querySelector('[data-guide]').click(); }
      out.after = el.classList.contains('on'); out.saved = JSON.parse(localStorage.getItem('apex-garage')).guide; return out; });
    T.check('the guide on the first visit: 4 steps (a part on the car, a colour circle, the menu\'s button, the buttons of the cars before and after), every target its own tight frame; then gone, remembered',
      g.on && g.steps.map(s => s.ring).join() === '1,1,1,2' && g.steps.map(s => s.t).join() === 'Deli na avtu,Barva,Odpri meni,Drugi avti' && !g.after && g.saved === 1, JSON.stringify(g));
  }
  await page.evaluate(() => { __garage.hold = true; });
  // the animations to their end (the clock stepped half a second at a time while a show plays or waits); returns the seconds it took
  // and what the turntable did meanwhile (its angle at its most)
  // (a tap that closes the embedded garage: the button visible, enabled and on top at its middle, then clicked on a timer; the click
  // itself hands the game its screen, which on a slow machine kept the frame's thread past Playwright's 30 s for the click's answer)
  const tapLate = async (fr, sel) => { await fr.waitForFunction((q) => { const b = document.querySelector(q); if (!b || b.disabled) return false;
    const r = b.getBoundingClientRect(), e = r.width > 0 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!e && (e === b || b.contains(e)); }, sel, { timeout: 30000 });
    await fr.evaluate((q) => { setTimeout(() => document.querySelector(q).click(), 0); }, sel); };
  // (a short pause between the steps: the next show in the queue starts on a promise)
  // (arms: the lowest any arm's wrist came, the furthest it went out along x and z: in the ring)
  const run = (on = page) => on.evaluate(async () => { let t = 0, ang = 0, low = 9, ax = 0, az = 0;
    do { __garage.advance(0.5); t += 0.5; const i = Garage3D.info; ang = Math.max(ang, Math.abs(i.ang));
      for (const A of Garage3D._dbg.RB) { low = Math.min(low, A.s.y); ax = Math.max(ax, Math.abs(A.s.x)); az = Math.max(az, Math.abs(A.s.z)); }
      await new Promise(r => setTimeout(r, 0)); } while (Garage3D.busy && t < 200);
    return { t, ang, low: +low.toFixed(3), ax: +ax.toFixed(3), az: +az.toFixed(3) }; });
  const ui = () => page.evaluate(() => ({ money: document.getElementById('g-money').textContent, name: document.getElementById('g-name').textContent, go: document.getElementById('g-go').textContent.replace(/\u00a0/g, ' ').trim(),
    track: document.getElementById('g-track').textContent.trim(), flag: !!document.querySelector('#g-track svg.fl'), coin: !!document.querySelector('#g-go small .g-coin'), info: Garage3D.info, S: JSON.parse(JSON.stringify(__garage.S)) }));
  // (a part by the name it had on the shelves (gone since 29. 12. 2026), opened in the page's own menu, the shop the new panel buys and fits by
  // (js/garage.js; the panel's own test: garaza-klik): the menu it opened, shown on the next frame: waited for)
  const REGAL = { SNOW: ['gume', 'Snow'], 'TRACK SLICK': ['gume', 'Track Slick'], TURBO: ['turbo', 'Turbo'], 'FUEL CAP': ['zamasek', 'Anodised red'] };
  const tap = (key) => page.evaluate(async (p) => { __garage.openMenu({ el: p[0], key: null, sel: __garage.findOpt(p[0], p[1]) });
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return __garage.menu && JSON.parse(JSON.stringify(__garage.menu)); }, REGAL[key.slice(4)]);
  // (the viewport changed and the garage sized by it: its canvas at the stage's size, the page's resize handled (a busy machine's browser
  // may send it late), then ms more)
  const viewport = async (w, h, ms) => { await page.setViewportSize({ width: w, height: h });
    await page.waitForFunction(() => { const c = document.getElementById('g-gl'), r = document.getElementById('g-stage').getBoundingClientRect(), pr = Math.min(window.devicePixelRatio || 1, 2);
      return c.width === Math.floor(Math.max(2, r.width) * pr) && c.height === Math.floor(Math.max(2, r.height) * pr); }, null, { polling: 100, timeout: 60000 });
    await page.waitForTimeout(ms); };
  const menuDom = () => page.evaluate(() => { const m = document.getElementById('g-menu'); return { on: m.classList.contains('on'), bot: m.classList.contains('bot'), tabs: [...m.querySelectorAll('.g-mt button')].map(b => [b.querySelector('b').textContent, b.querySelector('small').textContent.replace(/\u00a0/g, ' '), b.classList.contains('sel')]),
    tiles: [...m.querySelectorAll('.g-tl')].map(b => ({ n: b.querySelector('b') ? b.querySelector('b').textContent : b.getAttribute('aria-label'), p: b.querySelector('i') ? b.querySelector('i').textContent.replace(/\u00a0/g, ' ') : '', sel: b.classList.contains('sel'), fit: b.classList.contains('fit'), old: !!b.querySelector('s') })),
    buy: m.querySelector('.buy') && m.querySelector('.buy').textContent.replace(/\u00a0/g, ' '), can: m.querySelector('.buy') && !m.querySelector('.buy').disabled, stock: !!m.querySelector('[data-mact="stock"]'), rect: m.getBoundingClientRect().toJSON() }; });
  // (the last fit by the arms (sklops 7 and 8): its steps (Garage3D's FIT.log), its plan, where the old part went, the arms parked, the
  // trolley, the chip)
  // (a fit's log: its steps; of the wheels' show (all four wheels, a job each) also: where each old part was put, the wheels changed, the
  // old tyres taken off their rims, the jobs as planned (their part's source, the way it goes on, virt: a rear wheel drawn with the body))
  const fitOf = () => page.evaluate(() => { const D = Garage3D._dbg, L = D.FIT.log, st = (k) => L.find(q => q.step === k) || {}, all = (k) => L.filter(q => q.step === k);
    return { log: L.map(q => q.step).join(), plan: st('plan'), put: st('put').where, puts: all('put').map(q => q.where).sort().join(), swaps: all('swap').length, offs: all('off').length,
      jobs: (st('plan').jobs || []).map(j => j.arm + ':' + j.src + ':' + j.mode + (j.virt ? ':virt' : '')).join(), old: st('swap').old, parked: D.fx.parked, cart: D.cart, cartB: D.cartB, lamp: D.FIT.lamp, chip: document.getElementById('g-chip').textContent }; });
  // (a part off the trolley, roka 1's gripper at the car, nothing off a shelf nor out of a drawer, the arms parked, the trolley out empty:
  // - TROLLEY: a part the car does not draw as an object of its own: the trolley in and parked, the new part (its case) taken off it and
  //   onto the car in the old one's place, the old one laid onto it, the trolley out;
  // - realFit: one it does draw so (its lamps, brake discs, callipers, stickers, the light under it): the real part, never the grey case:
  //   roka 1 takes the old one off, roka 2 the new one off the trolley, they pass each other, the new one goes on, the old one onto the
  //   trolley; far: the far side's one too (lamps, callipers, the light under the car); lights: the car's lights blink at the end)
  const offCart = (f) => !f.plan.regal && !f.plan.drawer && f.plan.arm === 0 && f.plan.tool === 'gripper' && f.swaps === 1 && f.parked && !!f.cart && !f.cart.on && f.cart.load === 0;
  const TROLLEY = 'plan,cart.in,cart.parked,grab,swap,put,cart.out', trolley = (f) => f.log === TROLLEY && offCart(f) && f.puts === 'cart' && !f.plan.lamp;
  const realFit = (f, far, lights) => f.log === 'plan,cart.in,cart.parked,old.out,pod.out,pass,swap,fit,' + (far ? 'far,' : '') + 'pod.back,' + (lights ? 'lights,' : '') + 'cart.out' && offCart(f)
    && f.plan.lamp && f.plan.real && f.old === 'real' && !!f.lamp && f.lamp.hood && f.lamp.pass && f.lamp.back && f.lamp.hold2 && f.lamp.far === !!far;

  // 0. a fresh garage: the real profile (the career's, odlocitve denarnica-mockup 1): Kariera marked in the MOCKUP row, the career's
  // 10.000 coins and its LEV S, no reset; then the mockup's Polna igra for the rest (its own test money: 11.500, a worn LEV S)
  // (the career shared with the game: tests/browser/denarnica.test.mjs)
  {
    const r = await page.evaluate(() => { const S = __garage.S; return { mode: S.mode, money: S.money, car: S.car, own: Object.keys(S.cars).filter(id => S.cars[id].own), coins: document.getElementById('g-money').textContent,
      sel: [...document.querySelectorAll('#g-modes button.sel')].map(b => b.dataset.mode), reset: getComputedStyle(document.querySelector('#g-demo [data-act="reset"]')).display }; });
    T.check('a fresh garage opens on the real profile (the career\'s): Kariera marked in MOCKUP, 10.000 coins, the LEV S its only car, no reset', r.mode === 'game' && r.money === 10000 && r.coins === '10.000' && r.car === 'levs' && r.own.join() === 'levs' && r.sel.join() === 'game' && r.reset === 'none', JSON.stringify(r));
    await page.evaluate(() => document.querySelector('#g-modes [data-mode="full"]').click()); await run();
    const f = await page.evaluate(() => ({ mode: __garage.S.mode, sel: [...document.querySelectorAll('#g-modes button.sel')].map(b => b.dataset.mode), reset: getComputedStyle(document.querySelector('#g-demo [data-act="reset"]')).display, career: localStorage.getItem('tdgp-career') && JSON.parse(localStorage.getItem('tdgp-career')).money }));
    T.check('Polna igra: the mockup\'s profile marked, its reset there, the career untouched (10.000)', f.mode === 'full' && f.sel.join() === 'full' && f.reset !== 'none' && (f.career == null || f.career === 10000), JSON.stringify(f));
  }

  // 1. the page: a fresh profile (the full game: 11.500, the LEV S), the car on the table, the page's buttons over the workshop
  // (the whole screen), the room drawn in a sensible number of draws
  if (DEL === 1) {
    const u = await ui(), calls = await page.evaluate(() => { __garage.advance(0.1); return Garage3D.renderer.info.render.calls; });
    T.check('opens: 11.500 by the gold coin, LEV S on the turntable, the go button "Dirkaj", Izberi progo beside it (its flag: no track known yet, a chequered one)', u.money === '11.500' && u.name === 'LEV S' && u.info.car === 'levs' && u.go === 'Dirkaj' && u.track === 'Izberi progo' && u.flag, JSON.stringify({ money: u.money, name: u.name, car: u.info.car, go: u.go }));
    const L0 = await page.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(), st = r('g-stage'), app = document.getElementById('g-app').getBoundingClientRect(), cr = r('g-cr'), hd = document.querySelector('.g-head').getBoundingClientRect();
      const pv = r('g-prev'), nx = r('g-next'), go = r('g-go'), row = document.querySelector('.g-namerow').getBoundingClientRect(), nm = [...document.querySelectorAll('.g-cb .nm')];
      return { full: Math.abs(st.top - app.top) < 1 && Math.abs(st.bottom - app.bottom) < 1 && Math.abs(st.width - app.width) < 1, coin: +(cr.width / (hd.width - 28)).toFixed(2), hr: r('g-vrsta').top >= cr.bottom && Math.abs(cr.right - (hd.right - 14)) < 2, cars: pv.bottom <= go.top && nx.bottom <= go.top && Math.abs(pv.top - nx.top) < 1 && pv.right < nx.left,
        names: nm.map(n => n.textContent), named: nm.every(n => n.textContent.length > 1 && n.textContent !== 'LEV S' && n.scrollWidth <= n.clientWidth + 1), row: row.width <= 1 && row.height <= 1,
        imgs: [...document.querySelectorAll('.g-cb .th img')].length, shift: Garage3D.camera.view ? Garage3D.camera.view.offsetY : 0 }; });
    T.check('the workshop over the whole page, raised (its picture shifted up), the coins at the right as on main, the button with the car and the truck under them, the two cars\' buttons (their names in them, the car\'s own only for the ear) over Izberi progo and Dirkaj', L0.full && L0.shift > 30 && L0.coin > 0.15 && L0.hr && L0.cars && L0.named && L0.row, JSON.stringify(L0));
    T.check('the worn car shows its wear: dirt and scratches on the paint', u.info.dirt > 0.2 && u.info.scr > 0.2, JSON.stringify(u.info));
    T.check('draw calls of the garage stay modest (< 260)', calls > 20 && calls < 260, calls + ' calls');
    const kept = await page.evaluate(() => Garage3D._dbg.pieces.filter(p => p.g || p.sm).length);
    T.check('the room built, its builders\' arrays let go (the phone\'s memory)', kept === 0, kept + ' pieces still hold them');
    const L = await page.evaluate(() => ({ ways: ['lift', 'under', 'below', 'underMarks', 'ownBottom'].filter(k => k in Garage3D), dbg: ['lift', 'LIFT', 'und', 'raise', 'liftPlan', 'ownBottom'].filter(k => k in Garage3D._dbg), info: 'lift' in Garage3D.info, box: Garage3D.box('lift'), dno: typeof GarageDno, act: !!document.querySelector('[data-act="under"]') }));
    T.check('no lift in the garage and no view from below (the user, 25. 12. 2026)', !L.ways.length && !L.dbg.length && !L.info && !L.box && L.dno === 'undefined' && !L.act, JSON.stringify(L));
    // ring 9 and its arms at rest: nothing of them under 2.8 m (the cars pass under them), both parked at the ring's left end out past the
    // cars' sides, no tool in hand; the chamber stored (its glass over 3.4 m, one band drawn, its lights off); nothing on the floor
    // of the old fixtures (no robot, rail, stand, drum, tyre tower)
    const F = await page.evaluate(() => { const D = Garage3D._dbg; return { fx: D.fx, ch: D.chamber, old: ['rack', 'stand', 'drums', 'towers', 'shelf', 'rims', 'kits'].filter(k => D.FREE[k]) }; });
    T.check('ring 9\'s two arms parked at its left end (over 2.8 m, out past the cars\' sides: |z| >= 2), no tool; the chamber stored (glass over 3.4 m, one band drawn, its lights off); no robot, rail, stand, drum nor tyre tower on the floor',
      F.fx.parked && F.fx.tools === 0 && F.fx.arms.every(a => a.rest && a.tool === 'none' && a.low > 2.8 && Math.abs(a.s.z) >= 2 && a.s.x < -2 && a.cast) && F.ch.k === 0 && F.ch.low > 3.4 && F.ch.glassDrawn === F.ch.band0[0] && F.ch.led.every(q => q === 0) && !F.old.length,
      JSON.stringify(F));
    // the garage without its shelves (the user's choice A, 29. 12. 2026): the regal behind the car, the cabinet before it (the maquettes, the
    // drawers, the SERVICE button) are gone: nothing of them drawn, nothing of them to tap anywhere on the stage; the eight colour circles are back on the
    // floor (the user, 30. 12. 2026, K1388), each there to tap; what was
    // on them is reached by a tap on the car's part or in the menu (tests/browser/garaza-klik.test.mjs); the first view's cost
    const RG = await page.evaluate(() => { const G = Garage3D, D = G._dbg, keys = ['mq0', 'mq1', 'mq2', 'service', 'rgl:TURBO', 'rgl:SNOW', 'rgl:GT WING', 'drw:zarometi', 'drw:zavore'];
      const cv = G.renderer.domElement.getBoundingClientRect(), hit = {}; for (let x = 8; x < cv.width; x += 12) for (let y = 8; y < cv.height; y += 12) { const h = G.pick(x, y), k = h ? h.key.split(':')[0] : '-'; hit[k] = (hit[k] || 0) + 1; }
      const seen = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }, R = D.RGL;
      return { boxes: keys.filter(k => G.box(k)), hit, regal: !!(R && R.P && R.P.root && R.P.root.parent && seen(R.P.root)), main: D.stats.main, tris: D.stats.tris }; });
    T.check('no shelves: no regal, cabinet, maquettes nor SERVICE button, nothing of them to tap anywhere on the stage, only the car and the eight colour circles (K1388)', !RG.boxes.length && !RG.regal && RG.hit.car > 40 && !Object.keys(RG.hit).some(k => k !== 'car' && k !== '-' && k !== 'bay' && !/^col[0-7]$/.test(k)) && [0, 1, 2, 3, 4, 5, 6, 7].every(i => RG.hit['col' + i] > 0), JSON.stringify(RG));
    T.check('the first view\'s main pass under 90 draws and 130k triangles (' + RG.main + ', ' + RG.tris + ')', RG.main > 10 && RG.main < 90 && RG.tris < 130000, JSON.stringify({ main: RG.main, tris: RG.tris }));
  }

  // 1c. the ring's moves through the shows' queue: the chamber down round the car and up (the glass's foot on the floor, clear of the
  // arms where a band is), an arm takes a tool in its carriage and puts it away, an arm to a point over the car and back
  if (DEL === 1 && VSE) {
    await page.evaluate(() => { Garage3D._dbg.fxDemo('chamber'); }); await run();
    const ch = await page.evaluate(() => { const D = Garage3D._dbg; return { log: D.fxLog, after: D.chamber }; });
    T.check('the chamber: down (its inner band\'s foot on the floor, the arms keep their tools) and up again (stored, its lights off)', ch.log[0].k === 1 && ch.log[0].low < 0.01 && ch.log[1].k === 0 && ch.after.low > 3.4 && ch.after.led.every(q => q === 0), JSON.stringify(ch));
    const clr = await page.evaluate(() => { const D = Garage3D._dbg; D.setChamber(1); __garage.advance(0.1); const c = D.chamberClear(); D.setChamber(0); __garage.advance(0.1); return c; });
    T.check('the chamber down: its glass clear of the arms (' + clr + ' m)', clr >= 0.03, clr);
    await page.evaluate(() => { Garage3D._dbg.fxDemo('tool', { arm: 1, tool: 'brush' }); }); await run();
    const tl = await page.evaluate(() => ({ log: Garage3D._dbg.fxLog, parked: Garage3D._dbg.fx.parked }));
    T.check('an arm takes a tool in its carriage (the brush, the only tool drawn) and puts it away, parked after', tl.log[0].tool === 'brush' && tl.log[0].visible === 1 && tl.log[1].tool === 'none' && tl.parked, JSON.stringify(tl));
    await page.evaluate(() => { Garage3D._dbg.fxDemo('go', { arm: 1, tool: 'polisher', tip: [1.4, 1.2, -0.3], dir: [0, -1, 0] }); }); const r = await run();
    const go = await page.evaluate(() => ({ log: Garage3D._dbg.fxLog, parked: Garage3D._dbg.fx.parked }));
    const d = Math.hypot(go.log[0].tip[0] - 1.4, go.log[0].tip[1] - 1.2, go.log[0].tip[2] + 0.3);
    T.check('an arm to a point over the bonnet (its pad there, ' + d.toFixed(3) + ' m off), back to its rest; never out of the ring (|x| <= 2.7, |z| <= 2.1, with the shift of the table, TTD 1.4)', d < 0.01 && go.parked && r.ax <= 2.701 + Math.sin(0.3) * 1.4 && r.az <= 2.081 + Math.cos(0.3) * 1.4, JSON.stringify({ go, r }));
  }
  // 1b. the camera: dragged left or right it goes round the car; up and down, the wheel, a pinch: nothing (no zoom (#1766), the height stays)
  if (DEL === 1 && VSE) {
    const box = await page.evaluate(() => { const r = document.getElementById('g-gl').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    // (the camera at rest: its height, its turn (yaw) and look down (pitch), and where the car is seen in the picture: the middle, the width and the
    // height of its box on the table; out: how far the car as drawn (every point of its bodies, the flat shadow under it not) comes out of that box, px)
    const cam = () => page.evaluate(() => { __garage.advance(1); const c = Garage3D.camera, p = c.position, v = Garage3D._dbg.rest.v, el = Garage3D.renderer.domElement, b = Garage3D.bodyBox(), q = new THREE.Vector3(), box = [1e9, 1e9, -1e9, -1e9], car = box.slice();
      const add = (e) => { q.project(c); const x = (q.x + 1) / 2 * el.clientWidth, y = (1 - q.y) / 2 * el.clientHeight; e[0] = Math.min(e[0], x); e[1] = Math.min(e[1], y); e[2] = Math.max(e[2], x); e[3] = Math.max(e[3], y); };
      c.updateMatrixWorld(); for (let k = 0; k < 8; k++) { q.set(b[k & 1 ? 'max' : 'min'].x, b[k & 2 ? 'max' : 'min'].y, b[k & 4 ? 'max' : 'min'].z); add(box); }
      Garage3D.cur.root.updateMatrixWorld(true); Garage3D.cur.root.traverseVisible(o => { const P = o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position; if (P && P.count > 4) for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); add(car); } });
      return { x: p.x, y: p.y, z: p.z, yaw: v.yaw, pitch: v.pitch, d: v.dist, car: [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2, box[2] - box[0], box[3] - box[1]].map(Math.round), out: +Math.max(box[0] - car[0], box[1] - car[1], car[2] - box[2], car[3] - box[3]).toFixed(1) }; });
    // (held still at the end: no swing after it; small turns: the camera stays clear of the walls)
    const drag = async (dx, dy) => { await page.mouse.move(box.x, box.y); await page.mouse.down(); for (let i = 1; i <= 7; i++) await page.mouse.move(box.x + dx * Math.min(1, i / 6), box.y + dy * Math.min(1, i / 6)); await page.mouse.up(); };
    const c0 = await cam();
    await drag(0, 120);
    const c1 = await cam(), same = Math.hypot(c1.x - c0.x, c1.y - c0.y, c1.z - c0.z) < 0.03;
    await page.mouse.move(box.x, box.y); await page.mouse.wheel(0, 600); const cw = await cam(), further = Math.hypot(cw.x - c0.x, cw.y - c0.y, cw.z - c0.z) < 0.03;   // (the wheel: nothing (no zoom, 8d))
    await drag(-30, 20); await page.mouse.move(box.x, box.y); await page.mouse.wheel(50, 0);
    // (round it goes with the car whole in its place: its middle within 30 px of the picture's (412 wide; one point for all the cars, K1388: the camera
    // does not move with another car, so a car's own middle goes round it a little), no wider nor higher than its place in the picture, the car as drawn inside it)
    const fits = (c) => Math.abs(c.car[0] - 206) < 30 && Math.abs(c.car[1] - c0.car[1]) < 12 && c.car[2] < c0.car[2] * 1.04 && Math.abs(c.pitch - c0.pitch) < 0.01 && c.out < 3 && c0.out < 3;
    const c2 = await cam(), round = Math.hypot(c2.x - c0.x, c2.z - c0.z) > 1 && Math.abs(c2.yaw - c0.yaw) > 0.1 && fits(c2);
    T.check('the camera: a drag up and down does nothing, nor the wheel (no zoom); left and right (a drag, a sideways scroll) it goes round, the car whole in its place all along', same && further && round, JSON.stringify({ c0, c1, cw, c2 }));
    // round to behind the car: the back wall's things stepped aside, the car still whole in its place
    await drag(-180, 0); await drag(-180, 0);
    const c3 = await cam(), back = await page.evaluate(() => ({ hidden: !Garage3D._dbg.WALLS.back.root.visible, front: Garage3D._dbg.WALLS.front.root.visible }));
    T.check('behind the car: the car whole in its place, the back wall\'s things gone from between it and the camera', c3.z < -3 && fits(c3) && back.hidden && back.front, JSON.stringify({ c3, back }));
    // a drag held still before the finger lets go: the camera stays where it was dragged (no swing on)
    await page.mouse.move(box.x, box.y); await page.mouse.down(); for (let i = 1; i <= 6; i++) await page.mouse.move(box.x - 25 * i, box.y);
    await page.waitForTimeout(200); await page.mouse.up();
    const aim = () => page.evaluate(() => Garage3D._dbg.rest.goal.yaw + Garage3D._dbg.user.yaw), y0 = await aim(); await page.evaluate(() => __garage.advance(1)); const yh = [y0, await aim()];
    T.check('a drag held still, then let go: the camera does not swing on', Math.abs(yh[1] - yh[0]) < 0.01, JSON.stringify(yh));
    await page.evaluate(() => { GarageKlik.M.kam(0); __garage.advance(1.5); });
  }

  // 1d. the service by the arms (the near one: the lance's four passes along the near side, the scanner from beside the car, the
  // wrench at the engine; the far one: the brush and the pad over the bonnet, the lamp under the car), on the LEV S, the
  // FORMULA (low, open) and the KAMEN lorry (tall, wide): every item done, in its order, its cues met (none late), clean, no scratches,
  // the engine mended; the arms in the ring all along, parked after; the table never turning
  if (DEL === 1) for (const id of ['levs', 'formula', 'kamen'].filter(id => VSE || id === 'levs' || AVTI.includes(id))) {
    if (id !== 'levs') { await page.evaluate((id) => Garage3D.show(Object.assign({}, Garage3D.cur.spec, { M: Core.MODELS.find(m => m.id === id) })), id); await page.evaluate(() => __garage.advance(0.5)); }
    await page.evaluate(() => { Garage3D._dbg.svcRun(['clean', 'body', 'engine']); }); const r = await run();
    const sv = await page.evaluate(() => { const D = Garage3D._dbg, S = D.svc; return { done: S.done.map(d => d.kind).join(), late: S.log.filter(q => /^late/.test(q[1])).map(q => q[1]), parked: D.fx.parked, info: Garage3D.info, cue: Object.keys(S.cue).length, plans: S.plans, beams: S.fx.beams, oil: S.fx.oil }; });
    T.check(`the service on the ${id.toUpperCase()} by the arms: wash, body, engine in a row (${r.t} s), no cue late; clean, no scratches; the arms in the ring (lowest ${r.low} m), parked after`,
      sv.done === 'clean,body,engine' && !sv.late.length && sv.parked && sv.info.dirt === 0 && sv.info.scr === 0 && r.ang === 0 && r.ax <= 2.701 + Math.sin(0.3) * 1.4 && r.az <= 2.081 + Math.cos(0.3) * 1.4 && r.low >= 0.3 && r.t < 60 && !sv.beams.some(Boolean) && !sv.oil,
      JSON.stringify({ r, sv }));
  }
  // (the chamber down round every car of the fleet (the longest: the KAMEN lorry, the PREDSEDNIK; the widest): its glass clear of each)
  if (DEL === 1) {
    const clr = await page.evaluate((avti) => { const D = Garage3D._dbg, out = [];
      for (const M of Core.MODELS.filter(m => !avti.length || avti.includes(m.id))) { Garage3D.show(Object.assign({}, Garage3D.cur.spec, { M })); __garage.advance(0.1); D.setChamber(1); __garage.advance(0.1); out.push([M.id, D.chamberClear(true)]); D.setChamber(0); __garage.advance(0.1); }
      return out.sort((a, b) => a[1] - b[1]); }, AVTI);
    T.check(`the chamber down round every car of the fleet (${clr.length}): its glass clear of each (the closest ${clr[0][0]}, ${clr[0][1]} m)`, (AVTI.length ? clr.length === AVTI.length : clr.length > 20) && clr[0][1] >= 0.05, JSON.stringify(clr.slice(0, 5)));
  }
  if (DEL === 1) await page.evaluate(() => { const S = __garage.S; Garage3D.show(Object.assign({}, Garage3D.cur.spec, { M: Core.MODELS.find(m => m.id === S.car), cond: S.cars[S.car].cond })); __garage.advance(0.5); });

  // 2. a car not bought: on the table (the button of the next car), the go button buys it; too little money: refused, nothing taken
  if (DEL === 1 && VSE) {
    await page.evaluate(() => { __garage.pickCar('kaze'); }); await run();
    const u = await ui(), cab1 = await page.evaluate(() => __garage.cabinet()[1]);   // (the car that can be rented: the second car not owned after the player's in the garage's order; a newer car may stand between, then the KAZE RS is a plain one)
    T.check('another car: the KAZE RS on the table in the LEV S\'s place, its price in coins under its name and on the go button (its word over its price, the gold coin drawn)', u.info.car === 'kaze' && u.name === 'KAZE RS' && Math.abs(u.info.ang) < 0.01 && u.go === 'Kupi62.000' && u.coin, JSON.stringify({ car: u.info.car, go: u.go, coin: u.coin, cab1 }));
    await page.evaluate(() => __garage.buy());
    const u2 = await ui(), toast = await page.evaluate(() => document.getElementById('g-toast').textContent);
    T.check('too little money for it: refused, the money unchanged', u2.money === '11.500' && !u2.S.cars.kaze.own && /Premalo denarja/.test(toast), toast);
    const m = await tap('rgl:TURBO'), t1 = await page.evaluate(() => document.getElementById('g-toast').textContent);
    T.check('a part of a car not bought tapped: its menu opens as for a car bought, no word to buy the car first (the user 14. 12. 2026)', !!m && m.el === 'turbo' && !/Najprej kupi avto/.test(t1), JSON.stringify(m) + ' ' + t1);
    await page.evaluate(() => __garage.buyMenu()); const u3 = await ui(), t2 = await page.evaluate(() => document.getElementById('g-toast').textContent);
    T.check('its button pressed: nothing bought, the money as it was, a word to buy the car first', u3.money === '11.500' && !u3.S.cars.kaze.own && /Najprej kupi avto/.test(t2), t2);
    await page.evaluate(() => __garage.closeMenu());
  }

  // 2b. (K148, uporabnik 24. 12.) the next car's button: the new car stands on the table in the first frame after the tap (the old one
  // freed, nothing on its way, the camera already for it); ten quick taps: the last one's car; the same walk once more (its cars'
  // shared shapes made by then): no more geometries or textures
  if (DEL === 1 && VSE) {
    const R = await page.evaluate(async () => { const g = __garage, G = Garage3D, ren = G.renderer, tick = () => new Promise(r => setTimeout(r, 0)), car0 = g.S.car, O = g.ORDER, out = { mem: [], ms: [] };
      const cars = () => G.cur.root.parent.children.filter(o => o.userData.cv), snap = () => { const p = G.cur.root.position; return { car: G.cur.M.id, want: g.S.car, n: cars().length, at: [p.x, p.z], busy: G.busy, vis: G.cur.root.visible }; };
      document.getElementById('g-next').click(); await tick(); g.advance(1 / 60); await tick(); out.one = snap(); out.other = out.one.car !== car0;
      const walk = async (b) => { for (let k = 0; k < 10; k++) { document.getElementById(b).click(); const t0 = performance.now(); g.advance(1 / 60); await tick(); out.ms.push(Math.round(performance.now() - t0)); } g.advance(0.5); await tick(); };
      const fast = () => { for (let k = 0; k < 10; k++) document.getElementById('g-next').click(); };
      fast(); await tick(); g.advance(1 / 60); await tick(); out.ten = snap();
      // (first every car's picture drawn: the shapes shared by the pictures are made then, not by the queue's turn between two counts)
      for (const id of O) { G.thumb({ M: Core.MODELS.find(m => m.id === id), color: '#c02020' }, 40, 18, { back: 0.5 }); await tick(); }
      for (let k = 0; k < 3; k++) { await walk('g-next'); await walk('g-prev'); out.mem.push([ren.info.memory.geometries, ren.info.memory.textures]); }
      g.pickCar(car0); await tick(); g.advance(1); await tick(); out.back = G.cur.M.id === car0; return out; });
    const ok = (s) => s.car === s.want && s.n === 1 && s.at[0] === 0 && s.at[1] === 0 && !s.busy && s.vis, [, a, b] = R.mem;
    T.check('K148 the next car\'s button: the new car on the table in the first frame after the tap, the old one gone; ten quick taps: the last one\'s car', R.other && ok(R.one) && ok(R.ten) && R.back, JSON.stringify(R));
    T.check('K148 ten taps on and ten back once more: no more geometries or textures', b[0] <= a[0] + 2 && b[1] <= a[1] + 2, JSON.stringify(R.mem));
  }

  // 3. the veteran's profile: money for any car (the user's wish 9. 11. 2026: the dearest car, every part for it and its paint, up to the
  // next 100.000), cars with parts (their levels from them); buying one
  if (DEL === 1 && VSE) {
    await page.evaluate(() => document.querySelector('#g-modes [data-mode="vet"]').click()); await run();
    const u = await ui(), vt = await page.evaluate(() => { const P = Core.CAREER.car, ids = __garage.ORDER, top = ids.reduce((a, id) => (P[id] || 0) > (P[a] || 0) ? id : a, ids[0]); let parts = 0;
      for (const el in GarageShop.EL) if (el !== 'barva') GarageShop.EL[el].c.forEach((c, t) => c[1].forEach((o, j) => { parts += __garage.price(el, t, j, top); }));
      const vm = __garage.vetMoney(); return { vm, top, need: (P[top] || 0) + parts + __garage.paintPrice(top), txt: Lang.thou(vm) }; });
    T.check('the veteran: money for the dearest car (' + vt.top + '), every part for it and its paint, up to the next 100.000 (' + vt.txt + '); the KAZE RS (owned) on the table, its parts\' levels (engine 3, tyres 3, brakes 2, aero 3)',
      vt.vm >= vt.need && vt.vm - vt.need < 100000 && vt.vm % 100000 === 0 && u.S.money === vt.vm && u.money === vt.txt && u.S.car === 'kaze' && u.info.car === 'kaze' && u.S.cars.kaze.own && u.info.upg.motor === 3 && u.info.upg.gume === 3 && u.info.upg.zavore === 2 && u.info.upg.aero === 3, JSON.stringify({ vt, money: u.money, car: u.info.car, upg: u.info.upg }));
    await page.evaluate(() => __garage.pickCar('kozorog')); await run();
    await page.evaluate(() => __garage.buy());
    const u2 = await ui();
    T.check('bought: the KOZOROG TC for 140.000 🪙 (the veteran\'s money less 140.000), the go button now races in it', u2.S.cars.kozorog.own && u2.S.money === vt.vm - 140000 && u2.go === 'Dirkaj' && u2.info.car === 'kozorog', JSON.stringify({ money: u2.S.money, go: u2.go }));
    // (the head lamps off the trolley on a car that draws them as parts of their own (the KOZOROG): roka 1 (the near side's) takes the old one
    // off, roka 2 the new one itself off the parked trolley, it goes into the lamp's own seat, the far one after it, the old pair onto the
    // trolley and out; they blink; KONČANO, 14 s; the yellow ones after them the same; ↺ SERIJSKO: the stock ones brought the same way)
    const lampOk = (l) => realFit(l.f, true, true) && l.f.plan.hit && l.f.plan.side === 1 && /KONČANO/.test(l.f.chip) && l.r.t <= 15;
    { const pp = await page.evaluate(async () => { __garage.openMenu({ el: 'zarometi', key: null }); for (let i = 0; i < 80 && __garage.partPics.q; i++) await new Promise(r => setTimeout(r, 50));
        const src = [...document.querySelectorAll('#g-menu [data-tile] .pi img.pt')].map(q => q.src), n0 = __garage.partPics.n; __garage.closeMenu(); __garage.openMenu({ el: 'zarometi', key: null });
        const r = { tiles: document.querySelectorAll('#g-menu [data-tile]').length, pics: src.length, diff: new Set(src).size, again: document.querySelectorAll('#g-menu [data-tile] .pi img.pt').length, drawn: __garage.partPics.n - n0, q: __garage.partPics.q }; __garage.closeMenu(); return r; });
      T.check('N12 the lamps\' menu: every tile its own picture drawn from the 3D part (all different; P861: the car\'s own lamps on a kit body its icon), kept (opened again: there at once, none drawn again)', pp.tiles >= 4 && pp.pics >= pp.tiles - 1 && pp.diff === pp.pics && pp.again === pp.pics && pp.drawn === 0 && pp.q === 0, JSON.stringify(pp)); }
    const lampBuy = async (n) => { await page.evaluate((n) => { __garage.openMenu({ el: 'zarometi', key: null, sel: n ? __garage.findOpt('zarometi', n) : null }); if (!n) document.querySelector('#g-menu [data-tile="0,-1"]').click(); document.querySelector('#g-menu [data-mact="' + (n ? 'buy' : 'stock') + '"]').click(); }, n);
      const r = await run(), f = await fitOf(), u = await ui(); return { r, f, u: { money: u.S.money, parts: u.S.cars.kozorog.parts } }; };
    const l1 = await lampBuy('LED');
    T.check(`the LED head lamps on a car that draws its lamps as parts of their own (the KOZOROG): the lamps themselves (no grey case) off the trolley into their own seats, the old ones onto the trolley and out, KONČANO (${l1.r.t} s)`,
      lampOk(l1) && !!l1.u.parts.zarometi, JSON.stringify(l1));
    const l2 = await lampBuy('Yellow');
    T.check('the yellow ones the same way: the LED ones themselves taken off and out on the trolley', lampOk(l2) && l2.u.parts.zarometi.join() !== l1.u.parts.zarometi.join(), JSON.stringify(l2));
    const l3 = await lampBuy(null);
    T.check('↺ SERIJSKO: the stock ones brought the same way, the yellow ones out on the trolley; no lamp on the car\'s parts any more',
      lampOk(l3) && /serijsko/i.test(l3.f.chip) && !l3.u.parts.zarometi, JSON.stringify(l3));
    // (P861, možnost A: meni luči = 4 vrste dela, brez zavihkov: serijska »✓ imaš«, tri za nakup s sliko,
    // imenom in ceno; že kupljeni (LED, Rally zgoraj) »✓ imaš«; Xenon: kupljen s kovanci, nameščen, shranjen pri tem avtu, ne pri drugih)
    { const d4 = () => page.waitForFunction(() => document.getElementById('g-menu').classList.contains('on'), null, { timeout: 3000 }).catch(() => {}).then(() => page.evaluate(() => { const m = document.getElementById('g-menu'); return { d4: m.classList.contains('d4'), bot: m.classList.contains('bot'), on: m.classList.contains('on'), tabs: m.querySelectorAll('.g-mt button').length,
        tiles: [...m.querySelectorAll('.g-tl')].map(b => ({ n: b.querySelector('b').textContent, p: b.querySelector('i').textContent.replace(/\u00a0/g, ' ').trim(), sel: b.classList.contains('sel'), fit: b.classList.contains('fit'), pic: !!b.querySelector('.pi').firstChild })),
        buy: m.querySelector('.buy').textContent.replace(/\u00a0/g, ' '), tr: getComputedStyle(m).transitionDuration }; }));   // (its 'on' a frame after it opens: waited for, not read too soon)
      const names = async (el) => { await page.evaluate((el) => __garage.openMenu({ el, key: null }), el); const r = await d4(); await page.evaluate(() => __garage.closeMenu()); return r.tiles.map(q => q.n + ' ' + q.p).join('|'); };
      // (B718: the four kinds' prices grow with the car on the table as every look does, GarageShop.forCar; the KOZOROG TC: Xenon 4.000 → 5.350)
      const pk = await page.evaluate(() => { const o = { car: __garage.S.car, n: {} }; for (const n of [1500, 2000, 3000, 4000, 5000, 6000, 9000]) { o.n[n] = GarageShop.forCar(n, o.car); o[n] = Lang.thou(o.n[n]).replace(/\u00a0/g, ' ').replace(/\./g, '\\.'); } return o; });
      const others = [await names('luc_pod_avtom'), await names('zadnje_luci'), await names('zmigavci')];
      await page.evaluate(() => __garage.openMenu({ el: 'zarometi', key: null })); const a = await d4(), u0 = await ui();
      await page.evaluate(() => document.querySelector('#g-menu [data-d4="1"]').click()); const b = await d4();
      await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); const r = await run(), u1 = await ui();
      await page.evaluate(() => __garage.openMenu({ el: 'zarometi', key: null })); const c = await d4(); await page.evaluate(() => __garage.closeMenu());
      const [innerW, innerH] = await page.evaluate(() => [innerWidth, innerHeight]), xe = await page.evaluate(() => __garage.findOpt('zarometi', 'Bi-LED')), got = u1.S.cars.kozorog.parts.zarometi;
      T.check('P861 the head lamps\' menu: four kinds, no tabs (Halogen ✓ imaš and fitted, Xenon 4.000, LED and Rally bought above: ✓ imaš), each with a picture; Xenon chosen: KUPI IN NAMESTI · 4.000; bought with the coins, fitted, kept with this car only; the menu out in 0,35 s (upright: at the foot, the user 18. 12.: »menu naj se vedno odpira spodaj«)',
        a.on && a.tabs === 0 && a.tiles.length === 4 && a.tiles.map(q => q.n).join() === 'Halogen,Xenon,LED,Rally' && /imaš/i.test(a.tiles[0].p) && a.tiles[0].sel && a.tiles[0].fit && pk.car === 'kozorog' && pk.n[4000] === 5350 && new RegExp('^' + pk[4000]).test(a.tiles[1].p) && /imaš/i.test(a.tiles[2].p) && /imaš/i.test(a.tiles[3].p) && a.tiles.every(q => q.pic)
        && (a.d4 ? /0\.35s/.test(a.tr) : a.bot) && b.tiles[1].sel && !b.tiles[0].sel && new RegExp('KUPI IN NAMESTI · ' + pk[4000]).test(b.buy) && u0.S.money - u1.S.money === pk.n[4000] && !!got && got[0] === xe[0] && got[1] === xe[1] && /KONČANO/.test((await fitOf()).chip)
        && c.tiles[1].fit && /imaš/i.test(c.tiles[1].p) && /NAMEŠČENO/.test(c.buy) && Object.keys(u1.S.cars).every(id => id === 'kozorog' || !(u1.S.cars[id].parts || {}).zarometi), JSON.stringify({ pk, a, b: b.buy, c: c.tiles[1], paid: u0.S.money - u1.S.money, got, t: r.t }));
      T.check('P861 the other three lamps\' menus: four kinds each, the car\'s own first (✓ imaš), three to buy by their prices',
        new RegExp('^Brez ✓ imaš\\|Enobarvna ' + pk[2000] + '[^|]*\\|Barvna RGB ' + pk[4000] + '[^|]*\\|Tekoča mavrica ' + pk[6000], 'i').test(others[0]) && new RegExp('^Žarnice ✓ imaš\\|LED ' + pk[3000] + '[^|]*\\|LED-trak ' + pk[6000] + '[^|]*\\|OLED ' + pk[9000], 'i').test(others[1]) && new RegExp('^Oranžne žarnice ✓ imaš\\|Prozorni ' + pk[1500] + '[^|]*\\|LED ' + pk[3000] + '[^|]*\\|Tekoči ' + pk[5000], 'i').test(others[2]), JSON.stringify(others)); }
    // (the rest of the body's and the wheels' parts off the trolley too (the first option of its names the shop has): the grille and the tail
    // lamps, no objects of their own on this car, as a case; the light under the car, the brake callipers, the stickers and the brake discs
    // themselves (real: [far, lights]). The brake discs bring no KONČANO chip of their own)
    let chip0 = '';
    for (const [el, names, what, real] of [['maska', ['Mesh', 'Honeycomb', 'Carbon', 'Chrome'], 'the grille'], ['zadnje_luci', ['Smoked', 'Clear', 'Round', 'LED strip'], 'the tail lamps'], ['luc_pod_avtom', ['Blue'], 'the light under the car', [true, true]],
      ['celjusti', ['Red'], 'the brake callipers', [true, false]], ['nalepke', ['Flames'], 'the stickers', [false, false]], ['zavore', ['Racing discs'], 'the brake discs', [false, false]]]) {
      await page.evaluate(([el, names]) => { __garage.openMenu({ el, key: null, sel: names.map(n => __garage.findOpt(el, n)).find(Boolean) || null }); const b = document.querySelector('#g-menu [data-mact="buy"]'); if (b) b.click(); }, [el, names]);
      const r = await run(), f = await fitOf(), u = await ui();
      T.check(`${what} on the KOZOROG: ${real ? 'the part itself (no grey case)' : 'its case'} off the trolley onto the car, the old one onto the trolley and out; bought${el === 'zavore' ? '' : ', KONČANO'} (${r.t} s)`,
        (real ? realFit(f, ...real) : trolley(f) && f.old === 'case') && r.t <= 16 && (el === 'zavore' || (/KONČANO/.test(f.chip) && f.chip !== chip0)) && !!u.S.cars.kozorog.parts[el], JSON.stringify({ r, f, own: u.S.cars.kozorog.parts[el] })); chip0 = f.chip;
    }
    // (the turbo by its plan's plate (an_turbo) on a car built from the kit (the KOZOROG): the trolley in with it; roka 1's gripper lifts the
    // bonnet onto its prop, roka 2 takes the turbo off the parked trolley, sets it down onto the engine, does its four screws with the key and
    // its two hoses; roka 1 shuts the bonnet over it, the trolley out, the engine revved: MOČ; 12 s)
    const bay = (f, t) => /^plan,cart\.in,bonnet\.grip,(bonnet\.up,cart\.parked|cart\.parked,bonnet\.up),grab,swap,screws,hoses,bonnet\.close,bonnet\.down,(cart\.out,revs|revs,cart\.out)$/.test(f.log)
      && !f.plan.regal && !f.plan.drawer && f.plan.arm === 1 && f.plan.lid && f.plan.lg === true && f.parked && !!f.cart && !f.cart.on && f.cart.load === 0 && t <= 14;
    const tm0 = (await ui()).S.money;
    await page.evaluate(() => { __garage.openMenu({ el: 'turbo', key: null, sel: __garage.findOpt('turbo', 'Turbo') }); document.querySelector('#g-menu [data-mact="buy"]').click(); });
    const tr = await run(), tf = await fitOf(), tu = await ui();
    T.check('the turbo on the KOZOROG (a kit car), by its plan\'s plate: roka 1 lifts the bonnet (its gripper on the edge) onto its prop, roka 2 takes the turbo off the trolley onto the engine, its screws, its hoses, roka 1 shuts the bonnet, the engine revved (MOČ); paid, the engine\'s level 1, the table still',
      bay(tf, tr.t) && /MOČ/.test(tf.chip) && tm0 - tu.S.money > 0 && tu.info.upg.motor === 1 && !!tu.S.cars.kozorog.parts.turbo && tr.ang === 0, JSON.stringify({ tf, t: tr.t, ang: tr.ang, upg: tu.info.upg }));
    // (the rest of the bay's parts by the turbo's template (point 3): the air filter and the light battery, the same way: the bonnet up, the
    // part off the trolley onto the engine, its screws, its hose or cables, the bonnet down, the engine revved)
    for (const [el, en] of [['filter_zraka', 'Air filter'], ['akumulator', 'Light battery']]) {
      await page.evaluate(([el, en]) => { __garage.openMenu({ el, key: null, sel: __garage.findOpt(el, en) }); document.querySelector('#g-menu [data-mact="buy"]').click(); }, [el, en]);
      const br = await run(), bf = await fitOf(), bu = await ui();
      T.check(`the ${el} on the KOZOROG by the turbo's template: the bonnet up, the part off the trolley onto the engine, its screws, its hose(s), the bonnet down, the revs (${br.t} s)`,
        bay(bf, br.t) && !!bu.S.cars.kozorog.parts[el], JSON.stringify({ bf, t: br.t }));
    }
    // (another of the turbo's options over the first one by the same plate: roka 1 lifts the bonnet, roka 2 takes it off the trolley)
    { await page.evaluate(() => { const E = GarageShop.EL.turbo; let sel = null;
        for (let t = 0; t < 4 && !sel; t++) E.c[t][1].forEach((q, j) => { if (!sel && q[0][1] !== 'Turbo' && !(t === 0 && j === 0)) sel = [t, j]; });
        __garage.openMenu({ el: 'turbo', key: null, sel }); document.querySelector('#g-menu [data-mact="buy"]').click(); });
      const r = await run(), f = await fitOf();
      T.check('another turbo over it by the same plate: roka 1 lifts the bonnet, roka 2 brings it off the trolley, its screws, its hoses, the bonnet down by roka 1, the revs',
        bay(f, r.t), JSON.stringify({ log: f.log, plan: f.plan, cart: f.cart, t: r.t })); }
  }

    // 4. the menus on the muscle car: the turbo's with four tabs (the categories, their prices), four tiles (its option chosen: blue), at the
    // bottom; in the picture the new parts seen through on the car (the engine's level would change), the rest darkened; another tab, a dearer
    // turbo bought: paid, the engine's level up, its show; ↺ SERIJSKO back to the stock one (free); the tyres on offer; the aero kits' menu
    // (RACE locked till SPORT is fitted); a tap on nothing closes the menu; the car that can be rented (the » button to it)
  // (parts 2 to 5: the veteran's profile as section 3 left it: money for any car, cars with parts)
  if (DEL > 1) { await page.evaluate(() => document.querySelector('#g-modes [data-mode="vet"]').click()); await run(); }
  if (DEL === 2 && VSE) {
    await page.evaluate(() => __garage.pickCar('muscle')); await run();
    // (the stock tyres (Touring) are one of the options: fitted (✓), not for sale again, no ↺ SERIJSKO)
    {
      const st = await page.evaluate(() => { const c = __garage.S.cars[__garage.S.car], g0 = c.parts.gume; delete c.parts.gume; __garage.openMenu({ el: 'gume', key: 'car:wheel' }); const m = __garage.menu, el = document.getElementById('g-menu');
        const out = { sel: m.sel, fit: [...el.querySelectorAll('.g-tl')].map(b => b.classList.contains('fit')), buy: el.querySelector('.buy').textContent, can: !el.querySelector('.buy').disabled, stock: !!el.querySelector('[data-mact="stock"]') };
        __garage.closeMenu(); if (g0) c.parts.gume = g0; return out; });
      T.check('the stock tyres (Touring): the tyres\' menu opens on them, fitted (✓), not to be bought again, no ↺ SERIJSKO', st.sel.join() === '0,2' && st.fit.join() === 'false,false,true,false' && st.buy === 'NAMEŠČENO ✓' && !st.can && !st.stock, JSON.stringify(st));
    }
    const mz = await tap('rgl:FUEL CAP'), dz = await menuDom(); await page.evaluate(() => __garage.closeMenu());
    T.check('the fuel cap: its menu, the game\'s 16 (4 tabs, 4 tiles; the anodised red one chosen)', mz && mz.el === 'zamasek' && dz.tabs.length === 4
      && dz.tiles.length === 4 && dz.tiles.filter(t => t.sel).length === 1 && dz.tiles[2].sel && dz.tiles[2].n === 'Eloksiran rdeč' && dz.tabs[1][2], JSON.stringify({ mz, dz }));
    const m = await tap('rgl:TURBO'), d = await menuDom(), mk = await page.evaluate(() => ({ marks: Garage3D._dbg.marks, ghost: Garage3D.ghosted, dim: Garage3D._dbg.dim }));
    T.check('the turbo\'s menu (4 tabs: name and prices, its own tab chosen; 4 tiles, Turbo · 3.400 🪙 blue: the parts of this car 8 % dearer than the base 2.500 (B665), the second class +25 % (P2g)), at the bottom; in the picture the engine\'s new parts seen through on the car, the rest of the garage darkened',
      m && m.el === 'turbo' && d.on && d.bot && d.tabs.length === 4 && d.tabs[1][2] && d.tabs[0][1] === '540–1.750 🪙' && d.tiles.length === 4 && d.tiles.filter(t => t.sel).length === 1 && d.tiles[1].sel && d.tiles[1].n === 'Turbo' && d.tiles[1].p === '3.400 🪙'
      && /KUPI IN NAMESTI · 3\.400 🪙/.test(d.buy) && d.can && !d.stock && mk.ghost === 'motor' && mk.dim, JSON.stringify({ m, d, mk }));
    const m0 = (await ui()).S.money;
    await page.evaluate(() => { document.querySelector('#g-menu [data-tab="3"]').click(); document.querySelector('#g-menu [data-tile="3,3"]').click(); });
    const d2 = await menuDom();
    T.check('another tab (DVOJNI TURBO): its four tiles, the last one chosen (26.000 🪙)', d2.tabs[3][2] && d2.tiles[3].sel && /26\.000 🪙/.test(d2.buy), JSON.stringify(d2));
    await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); const r = await run();
    const u = await ui(), mk2 = await page.evaluate(() => ({ marks: Garage3D._dbg.marks, ghost: Garage3D.ghosted, menu: !!__garage.menu, dim: Garage3D._dbg.dim, pipe: !!(__garage.S.cars.muscle.parts.auspuh && Garage3D.cur.v.oldDeli) }));
    // (its parts on the car: the level's two vents and its scoop. The four generic tips are drawn no more: since 28. 12. 2026 the VIHAR shows its
    // own exhaust (js/deli/stara.js), so it is the mesh laid on the body, v.oldDeli)
    T.check('bought and fitted: 26.000 🪙 paid, the menu closed (no marks, nothing seen through), the engine\'s level 3 (twin turbo +25 %, the dual exhaust +1,5 %), its show played (its parts on the car), the table still',
      m0 - u.S.money === 26000 && !mk2.menu && mk2.marks === 0 && !mk2.ghost && !mk2.dim && u.info.upg.motor === 3 && u.info.parts.motor === 3 && mk2.pipe && r.ang === 0 && JSON.stringify(u.S.cars.muscle.parts.turbo) === '[3,3]', JSON.stringify({ paid: m0 - u.S.money, upg: u.info.upg, parts: u.info.parts, mk2 }));
    const ch = await page.evaluate(() => ({ c: __garage.chip, kw: Core.MODELS.find(m => m.id === 'muscle').kw, html: document.getElementById('g-chip').innerHTML }));
    T.check('its chip over the car: MOČ with the bolt before it, both numbers with their unit (stock kW → kW with the twin turbo, +25 %)', ch.c && ch.c.small === 'MOČ' && ch.c.icon === 'power' && /<small><i><svg/.test(ch.html)
      && ch.c.big === Math.round(ch.kw) + ' kW → ' + Math.round(ch.kw * 1.25) + ' kW', JSON.stringify(ch));
    const f0 = await fitOf();
    T.check('the twin turbo came on the trolley (sklop 8): the near arm\'s gripper put it on at the bonnet, the old one onto the trolley and off with it; the engine\'s show at the end (MOČ, no KONČANO); the arms parked',
      f0.log === 'plan,cart.in,cart.parked,grab,swap,put,cart.out' && !f0.plan.regal && !f0.plan.drawer && f0.plan.arm === 0 && f0.plan.tool === 'gripper' && f0.plan.side === 1 && f0.plan.el === 'turbo' && f0.put === 'cart' && f0.cart && !f0.cart.on && f0.cart.load === 0 && f0.parked && /MOČ/.test(f0.chip) && !/KONČANO/.test(f0.chip), JSON.stringify(f0));
    await tap('rgl:TURBO'); await page.evaluate(() => { document.querySelector('#g-menu [data-tab="3"]').click(); document.querySelector('#g-menu [data-tile="3,3"]').click(); }); const d3 = await menuDom();
    T.check('the turbo again (on the twin turbo\'s tab): the fitted option ticked, chosen: FITTED, nothing to buy; ↺ SERIJSKO offered', d3.tiles[3].fit && d3.tiles[3].sel && !d3.can && /NAMEŠČENO/.test(d3.buy) && d3.stock, JSON.stringify(d3));
    await page.evaluate(() => document.querySelector('#g-menu [data-mact="stock"]').click()); await run();
    const u2 = await ui();
    T.check('↺ SERIJSKO: the stock turbo back, free; the engine\'s level 0 again (the exhaust alone +1,5 %)', u2.S.money === u.S.money && !u2.S.cars.muscle.parts.turbo && u2.info.upg.motor === 0, JSON.stringify({ money: u2.S.money, upg: u2.info.upg }));
    // the tyres: on offer (the old price struck out), the PREMIUM tab's prices with the offer; bought: fitted with the car
    { const on = async () => { for (let i = 0; i < 8; i++) await page.evaluate(() => __garage.advance(0.25)); }; await on(); const c0 = await page.evaluate(() => Garage3D.camera.position.toArray());
      const at = () => page.evaluate(c0 => ({ mv: +Garage3D.camera.position.distanceTo(new THREE.Vector3(...c0)).toFixed(3), dim: !!Garage3D._dbg.dim, out: Garage3D._dbg.wheelsOut.slice(), menu: !!__garage.menu, el: GarageKlik.M.st.el }), c0);
      await page.evaluate(() => GarageKlik.open('gume')); await on(); const s7 = await at(); await page.evaluate(() => GarageKlik.back()); await on(); const s8 = await at();
      T.check('#1766 7: the tyres chosen on the car: their choices in the car\'s own panel (no menu over the picture), the camera where it was (K1388: no tap moves it), the rest in the veil, the wheels not out; closed: the camera still there, the veil gone',
        s7.el === 'gume' && !s7.menu && s7.mv < 0.001 && s7.dim && s7.out.every(v => v < 0.01) && !s8.el && s8.mv < 0.001 && !s8.dim && s8.out.every(v => v < 0.01), JSON.stringify({ s7, s8 })); }
    // (#1766 15: a part's preview on the car (the wide body): its shapes lit over it in light blue, pulsing, gone with the menu)
    { const p0 = await page.evaluate(() => { __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', 'Wide body') }); return Garage3D.previewing; }); await run();
      const p1 = await page.evaluate(() => Garage3D.pvLit); await page.evaluate(() => __garage.closeMenu()); await run(); const p2 = await page.evaluate(() => ({ l: Garage3D.pvLit, pv: Garage3D.previewing }));
      T.check('#1766 15: the wide body previewed: lit on the car (pulsing, then in its own look); the menu shut: the light and the preview gone', p0 && p1.n > 0 && p1.t > 0 && p2.l.n === 0 && !p2.pv, JSON.stringify({ p0, p1, p2 })); }
    await tap('rgl:SNOW'); const d4 = await menuDom();
    T.check('the tyres: two of PREMIUM on offer (Gorske 870 🪙 -> 700 🪙, Snežne 1.100 🪙 -> 880 🪙, struck out), its tab 540–880 🪙', d4.tabs[1][2] && d4.tabs[1][1] === '540–880 🪙' && d4.tiles[2].old && /700 🪙/.test(d4.tiles[2].p) && d4.tiles[3].old && /880 🪙/.test(d4.tiles[3].p) && d4.tiles[3].sel && /880 🪙/.test(d4.buy), JSON.stringify(d4));
    await tap('rgl:TRACK SLICK'); const d5 = await menuDom();
    await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); const r2 = await run();
    const u3 = await ui();
    T.check('the track slicks (on offer: 3.450 🪙 -> 2.750 🪙) bought: the tyres\' level 3 (DIRKALNE, from PREMIUM)', d5.tabs[3][2] && d5.tabs[3][1] === '2.750–13.000 🪙' && d5.tiles[0].old && u2.S.money - u3.S.money === 2750 && u3.info.upg.gume === 3, JSON.stringify({ paid: u2.S.money - u3.S.money, upg: u3.info.upg, r2, d5 }));
    // the arms at the work by the tyres' plate (an_gume; all four wheels): the new ones come on two trolleys, one to each side; the near arm's
    // gripper and the far one's reach put them on, the old ones go onto the trolleys and off with them; KONČANO, the arms parked, within 17 s. A
    // wheel of its own is taken off first (since 28. 12. 2026 the VIHAR's all four, so four real changes, none :virt). The gravel tyres the same; the slicks again: the car's own (tvoj), NAMESTI, free
    const two = (f) => /^plan,/.test(f.log) && /,done,cart\.out,cart\.out$/.test(f.log) && !f.plan.regal && f.plan.n === 4 && f.plan.arm === 0 && f.plan.tool === 'gripper' && f.plan.side === 1 && f.swaps === 4 && f.puts === 'cart,cart,cart,cart'
      && f.cart && !f.cart.on && f.cart.load === 0 && f.cartB && !f.cartB.on && f.cartB.load === 0 && f.parked;
    const tyres = (f) => two(f) && f.jobs === '1:cart:off,1:cart:off,0:cart:off,0:cart:off' && f.offs === 4;
    const f1 = await fitOf();
    T.check('the slicks on all four wheels by the plate (' + r2.t + ' s): on two trolleys, one to each side; the near arm\'s gripper and the far one\'s reach put them on, the old ones onto the trolleys and off with them; KONČANO; the arms parked after',
      tyres(f1) && /KONČANO/.test(f1.chip) && r2.t <= 17, JSON.stringify(f1));
    // (this one with PRESKOČI: the steps' bar under the picture once its first step runs; a tap on PRESKOČI and the show at its end at once, the same end (below))
    const bar = () => page.evaluate(() => { const e = document.getElementById('g-steps'); return { on: e.classList.contains('on'), l: e.querySelector('.l').textContent, d: e.querySelectorAll('.d i').length }; });
    await page.evaluate(() => { __garage.openMenu({ el: 'gume', key: null, sel: __garage.findOpt('gume', 'Gravel') }); document.querySelector('#g-menu [data-mact="buy"]').click(); __garage.advance(4); });
    const sb0 = await bar(); await page.evaluate(() => document.querySelector('#g-steps .sk').click()); const sr = await run(), sb1 = await bar();
    T.check('the steps\' bar during a fit (' + JSON.stringify(sb0) + '); PRESKOČI: the rest of the show in ' + sr.t + ' s, the bar gone after', sb0.on && sb0.l.length > 2 && sb0.d >= 1 && sr.t <= 4 && !sb1.on, JSON.stringify({ sb0, sr, sb1 }));
    const f2 = await fitOf(), u5 = await ui(), pg = await page.evaluate(() => __garage.price('gume', 1, 1));
    T.check('the gravel tyres bought (' + pg + ' 🪙): on two trolleys, one to each side; the near arm\'s gripper and the far one\'s reach put them on all four wheels, the old ones onto the trolleys and off with them; the arms parked',
      tyres(f2)
      && u3.S.money - u5.S.money === pg && u5.S.cars.muscle.parts.gume.join() === '1,1', JSON.stringify({ f2, paid: u3.S.money - u5.S.money }));
    await page.evaluate(() => __garage.openMenu({ el: 'gume', key: null, sel: __garage.findOpt('gume', 'Track Slick') })); const d6 = await menuDom();
    await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); await run(); const f3 = await fitOf(), u6 = await ui();
    T.check('the slicks again: the car\'s own (tvoj), NAMESTI (že kupljeno), free; on two trolleys again, the tyres\' level 3', d6.tiles[0].p === 'tvoj' && d6.buy === 'NAMESTIže kupljeno' && d6.can && u6.S.money === u5.S.money && tyres(f3) && u6.info.upg.gume === 3,
      JSON.stringify({ d6: { buy: d6.buy, t0: d6.tiles[0] }, f3, paid: u5.S.money - u6.S.money }));
    // the rims by their plate (an_platisca; all four wheels, the tyres stay): two trolleys as with the tyres, a gold rim pressed into each of the
    // four, the old ones onto the trolleys and off with them; KONČANO, the arms parked, within 17 s
    const ur0 = await ui(), pr = await page.evaluate(() => __garage.price('platisca', 2, 1));
    await page.evaluate(() => { __garage.openMenu({ el: 'platisca', key: null, sel: __garage.findOpt('platisca', 'Gold, 5 spokes') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rr = await run();
    const fr = await fitOf(), ur1 = await ui(), nOf = (k) => fr.log.split(',').filter(s => s === k).length, rwhy = await page.evaluate(() => Garage3D._dbg.FIT.why);
    T.check('the gold rims by the plate (' + rr.t + ' s): on two trolleys, one to each side; the near arm\'s gripper and the far one\'s reach press one into each of the four wheels, the old ones onto the trolleys and off with them; the tyres stay; KONČANO; the arms parked',
      two(fr) && !rwhy && fr.offs === 0 && fr.jobs === '1:cart:press,1:cart:press,0:cart:press,0:cart:press'
      && nOf('grab') === 4 && nOf('swap') === 4 && nOf('put') === 4 && /KONČANO/.test(fr.chip) && rr.t <= 17
      && ur0.S.money - ur1.S.money === pr && ur1.S.cars.muscle.parts.platisca.join() === '2,1' && ur1.S.cars.muscle.parts.gume.join() === ur0.S.cars.muscle.parts.gume.join(), JSON.stringify({ fr, rwhy, rr, paid: ur0.S.money - ur1.S.money, pr }));
    // the wing by its plan's plate (krilo): the GT wing by the trolley onto the bare lid: the near arm's gripper brings it, the two caps come
    // off the lid, the wing stands 12 cm over it, snaps on (no old part: the trolley off empty), its aero level's parts on with it (no show of
    // the level after), the look from behind, KONČANO, the wind tunnel's smoke over it: within 13 s; SERIJSKO: off again by the trolley (the
    // aero level 0 again)
    const uw0 = await ui(), wn = () => page.evaluate(() => Garage3D._dbg.WIND.n), wn0 = await wn();
    await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: null, sel: __garage.findOpt('krilo', 'GT wing') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rw = await run();
    const fw = await fitOf(), uw1 = await ui(), wn1 = await wn();
    T.check('the GT wing by the trolley onto the bare lid: two caps off it, the snap, no old part back, the aero level with it, KONČANO (' + rw.t + ' s: within 13); the arms parked',
      fw.log === 'plan,cart.in,cart.parked,grab,snap,swap,cart.out' && !fw.plan.regal && fw.plan.arm === 0 && fw.plan.tool === 'gripper' && fw.plan.el === 'krilo' && fw.plan.caps === 2 && !fw.plan.hop && fw.old === 'none' && fw.cart && !fw.cart.on && fw.cart.load === 0 && fw.parked && /KONČANO/.test(fw.chip) && rw.t <= 13
      && uw1.info.upg.aero > uw0.info.upg.aero && uw1.info.parts.aero > 0 && uw0.S.money > uw1.S.money, JSON.stringify({ fw, rw, upg: uw1.info.upg, parts: uw1.info.parts }));
    await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: null, sel: null }); document.querySelector('#g-menu [data-mact="stock"]').click(); }); await run();
    const fw2 = await fitOf(), uw2 = await ui();
    T.check('SERIJSKO: the wing off again by the trolley (a parts case on, the old one onto the trolley and off with it), the aero level and its parts as before',
      /^plan,cart\.in,/.test(fw2.log) && /,put,cart\.out$/.test(fw2.log) && fw2.plan.caps === 0 && fw2.put === 'cart' && fw2.cart && !fw2.cart.on && fw2.parked && !uw2.S.cars.muscle.parts.krilo && uw2.info.upg.aero === uw0.info.upg.aero && uw2.info.parts.aero === uw0.info.parts.aero,
      JSON.stringify({ fw2, upg: uw2.info.upg, parts: uw2.info.parts }));
    // (the parts in the air, js/garage-shop.js ZRAK: one list for every element of the game's list of parts)
    const zr = await page.evaluate(() => { const Z = GarageShop.zrak, n = (el) => { let k = 0; for (let t = 0; t < 4; t++) for (let j = 0; j < 4; j++) if (Z(el, t, j)) k++; return k; }, o = {};
      for (const el of ['krilo', 'aero', 'stresna_zajemalka', 'hauba', 'prtljaznik', 'ogledala', 'platisca', 'maska', 'gume', 'zavore', 'filter_zraka', 'lovilci_blata', 'vlecne_kljuke', 'vzmeti', 'barva']) o[el] = n(el); return o; });
    T.check('the parts in the air by one list: every wing, aero kit and roof scoop, a bonnet with vents or a scoop, a lid with a spoiler, the aero mirrors and rim; the air filter with a scoop; no tyre, brake, mud flap or tow hook',
      zr.krilo === 16 && zr.aero === 16 && zr.stresna_zajemalka === 16 && zr.hauba === 9 && zr.prtljaznik === 5 && zr.ogledala === 3 && zr.platisca === 1 && zr.maska === 1 && !zr.gume && !zr.zavore && zr.filter_zraka === 1 && !zr.lovilci_blata && !zr.vlecne_kljuke && !zr.vzmeti && !zr.barva, JSON.stringify(zr));
    const wn2 = await wn(); T.check('the wind tunnel once with a wing bought, none with SERIJSKO, its smoke gone after', wn1 - wn0 === 1 && wn2 === wn1 && await page.evaluate(() => { let n = 0; Garage3D.cur.v.bodyG.traverse(o => { if (o.geometry && o.geometry.attributes.pha) n++; }); return n === 0; }), JSON.stringify({ wn0, wn1, wn2 }));
    // (N13, 15. 12.: the paint has no menu, its own call opens nothing; N24, 16. 12.: the paint show is back. A tap on the car's body (where no
    // other part is) opens its colours in the car's own panel and paints nothing by itself)
    const mb = await page.evaluate(async () => { const fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), c0 = __garage.S.cars[__garage.S.car].color; __garage.closeMenu(); let at = null;
      for (let y = 40; y < innerHeight && !at; y += 8) for (let x = 8; x < innerWidth && !at; x += 8) { const p = GarageKlik.P.partAt(x, y); if (p && p.el === 'barva' && Garage3D.pick(x, y)) at = [x, y]; }
      if (at) __garage.onTap(...at); await fr(); const el = GarageKlik.M.st.el, m = !!__garage.menu; GarageKlik.back(); __garage.openMenu({ el: 'barva', color: 5, key: 'col5', sel: [0, 0] }); await fr(); const m2 = __garage.menu && __garage.menu.el; __garage.closeMenu();
      return { at, el, m, m2, cols: document.querySelectorAll('#g-menu [data-col], #g-menu [data-sc], #g-menu [data-num]').length, tag: !!document.getElementById('g-tag'), same: __garage.S.cars[__garage.S.car].color === c0, paint: typeof Garage3D.paint, doPaint: typeof __garage.doPaint }; }); await run();
    T.check('N13: a tap on the car\'s body: its colours in the car\'s own panel, no paint menu (nor by its own call), no colour cards, stripes\' row or number in the menu, the car\'s colour kept; N24: the paint show and its entry there', mb.el === 'barva' && !mb.m && mb.m2 == null && mb.cols === 0 && !mb.tag && mb.same && mb.paint === 'function' && mb.doPaint === 'function', JSON.stringify(mb));
    await page.evaluate(() => __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', 'Race') })); const dR = await menuDom();
    T.check('the aero kits\' menu on its RACING tab: open without the SPORT kit, to be bought (P2g)', dR.tabs[2][2] && dR.can && /^KUPI IN NAMESTI/.test(dR.buy), JSON.stringify(dR));
    await page.evaluate(() => { __garage.closeMenu(); __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', 'Sport') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const ra = await run();
    const u4 = await ui(), fa = await fitOf(), pa = await page.evaluate(() => Garage3D._dbg.FIT.log.filter(q => q.step === 'plan').map(q => ({ el: q.el, exact: !!q.exact, real: !!q.real, hop: q.hop || 0, caps: q.caps || 0 })));
    const cpb = await page.evaluate(() => { const C = Garage3D._dbg.CART, a = C.root.children[0].geometry.attributes.color, n = a.itemSize, [v0, v1] = C.pv, o = { b: !!C.b2, yl: 0, cy: 0, nv: 0 };
      for (let v = v0; v < v1; v++) { const r = a.array[v * n], g = a.array[v * n + 1], bl = a.array[v * n + 2]; if (r > 0.8 && g > 0.6 && bl < 0.2) o.yl++; else if (g > 1.2) o.cy++; else if (r < 0.15 && bl > 0.2 && bl < 0.3) o.nv++; } return o; });
    T.check('the aero kit\'s trolley in its own paint (the plate an_aero, colour b: yellow, its band dark blue)', cpb.b && cpb.yl > 0 && cpb.nv > 0 && !cpb.cy, JSON.stringify(cpb));
    T.check('the SPORT kit bought (3.500 🪙): the aero level from it', uw2.S.money - u4.S.money === 3500 && u4.info.upg.aero === 2, JSON.stringify({ paid: uw2.S.money - u4.S.money, upg: u4.info.upg }));
    // (the kit by its plan's plate (aero): the trolley brings its lip and its wing lying along its deck; the near arm's gripper takes the lip
    // by its front edge and pushes it in under the front bumper exactly where the car draws it (the click: no case, no hop; no old part on
    // a car with none); the trolley on along the car, the wing onto the bare lid as the wing's own show (two caps off, the snap); the
    // level's parts on with them (no show of the level after), KONČANO: within 17 s. The level's own part is the wing alone: the kit's lips and
    // sills are the VIHAR's own since 28. 12. 2026, the mesh laid on the body)
    T.check('the SPORT kit by its plan\'s plate: its lip in under the front bumper by the arm (the car\'s own piece, exactly, no hop), then its wing onto the bare lid (two caps off, the snap), the trolley off, KONČANO (' + ra.t + ' s: within 17); the arms parked',
      fa.log === 'plan,cart.in,cart.parked,grab,swap,plan,grab,snap,swap,cart.out' && pa.length === 2 && pa[0].el === 'aero' && pa[0].real && pa[0].exact && !pa[0].hop && pa[1].el === 'krilo' && pa[1].real && pa[1].caps === 2 && !pa[1].hop
      && fa.old === 'none' && fa.cart && !fa.cart.on && fa.parked && /KONČANO/.test(fa.chip) && u4.info.parts.aero === 1 && u4.S.cars.muscle.parts.aero && ra.t <= 17, JSON.stringify({ fa, pa, t: ra.t, parts: u4.info.parts }));
    await page.evaluate(() => __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', 'Race') })); await page.waitForTimeout(100); const dR2 = await menuDom();
    const up = await page.evaluate(() => { __garage.closeMenu(); GarageKlik.open('aero'); return GarageKlik.M.st.el; }); await run();
    const fl = await page.evaluate(() => { for (let y = Math.round(innerHeight * 0.3); y < innerHeight; y += 20) for (let x = 10; x < innerWidth; x += 20) if (!Garage3D.pick(x, y) && !GarageKlik.P.partAt(x, y)) { __garage.onTap(x, y); return [x, y]; } return null; }); await run();
    const shut = await page.evaluate(() => ({ el: GarageKlik.M.st.el, menu: !!__garage.menu, marks: Garage3D._dbg.marks, dim: !!Garage3D._dbg.dim, on: document.getElementById('g-menu').classList.contains('on'), low: !document.getElementById('g-low').classList.contains('hide') }));
    T.check('RACE open now (its tile can be bought); a tap on the floor closes the car\'s own panel (no outline, no veil, no marks, the bottom buttons there)', dR2.can && up === 'aero' && !!fl && !shut.el && !shut.menu && shut.marks === 0 && !shut.dim && !shut.on && shut.low, JSON.stringify({ dR2, up, fl, shut }));
    // (RACE over SPORT: the lip as before, then the wing: the SPORT one off its lid by the arm onto the trolley, the RACE one on (two caps
    // off, the snap); the trolley off with the old ones, KONČANO: within 21 s)
    await page.evaluate(() => { __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', 'Race') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rR = await run();
    const fR = await fitOf(), pR = await page.evaluate(() => Garage3D._dbg.FIT.log.filter(q => q.step === 'plan').map(q => ({ el: q.el, exact: !!q.exact, real: !!q.real, hop: q.hop || 0 }))), uR = await ui();
    T.check('the RACE kit over the SPORT one: its lip by the arm, then its wing for the SPORT one (the old wing off its lid by the arm, onto the trolley), the trolley off, KONČANO (' + rR.t + ' s: within 21); the arms parked',
      fR.log === 'plan,cart.in,cart.parked,grab,swap,put,plan,grab,snap,swap,put,cart.out' && pR.length === 2 && pR.every(q => q.exact && q.real && !q.hop) && pR[1].el === 'krilo'
      && uR.info.upg.aero === 3 && fR.cart && !fR.cart.on && fR.parked && /KONČANO/.test(fR.chip) && rR.t <= 21, JSON.stringify({ fR, pR, t: rR.t, upg: uR.info.upg }));
    // the other parts by the arms (sklop 8), each by the trolley to the car's near side: the near arm's gripper takes the new part off it, puts it
    // on in the old one's place, the old one onto the trolley and off with it: the fuel cap; the LED headlamps; the yellow ones for the LED ones
    const zc = await page.evaluate(() => __garage.price('zamasek', ...__garage.findOpt('zamasek', 'Anodised red'))), u7 = await ui();
    await tap('rgl:FUEL CAP'); await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); await run(); const f4 = await fitOf(), u8 = await ui();
    T.check('the fuel cap bought (' + zc + ' 🪙): by the trolley to the car\'s near side, the near arm\'s gripper puts it on, the old one onto the trolley and off with it, KONČANO; the arms parked',
      trolley(f4) && f4.plan.side === 1 && f4.plan.el === 'zamasek' && f4.old === 'case' && f4.put === 'cart' && /KONČANO/.test(f4.chip)
      && u7.S.money - u8.S.money === zc && JSON.stringify(u8.S.cars.muscle.parts.zamasek) === JSON.stringify(await page.evaluate(() => __garage.findOpt('zamasek', 'Anodised red'))), JSON.stringify({ f4, paid: u7.S.money - u8.S.money }));
    await page.evaluate(() => { __garage.openMenu({ el: 'zarometi', key: null, sel: __garage.findOpt('zarometi', 'LED') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); await run(); const f5 = await fitOf(), u9 = await ui();
    T.check('the LED headlamps by the trolley to the car\'s near side, the near arm\'s gripper puts them on (at the lamps on the nose, not the windscreen\'s foot), the old ones (stock: a parts case) onto the trolley and off with it, KONČANO',
      trolley(f5) && f5.plan.hit && f5.plan.out[0] > 0.9 && f5.plan.at[0] > 2 && f5.plan.side === 1 && f5.plan.el === 'zarometi' && f5.old === 'case' && f5.put === 'cart' && /KONČANO/.test(f5.chip)
      && u8.S.money > u9.S.money && !!u9.S.cars.muscle.parts.zarometi, JSON.stringify({ f5, paid: u8.S.money - u9.S.money }));
    await page.evaluate(() => { __garage.openMenu({ el: 'zarometi', key: null, sel: __garage.findOpt('zarometi', 'Yellow') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); await run(); const f6 = await fitOf();
    T.check('the yellow headlamps for the LED ones: by the trolley too, the LED ones onto it and off with it, KONČANO', trolley(f6) && f6.plan.hit && f6.plan.el === 'zarometi' && f6.put === 'cart' && /KONČANO/.test(f6.chip), JSON.stringify(f6));
    // (the exhaust by its plate (an_auspuh; the muscle car), the car on its wheels: by the trolley to its near side; the near arm's gripper takes
    // the new pipe off it, the old one out from under the bumper and the new one in, the old one onto the trolley; two revs, KONČANO, the
    // trolley off with the old one; no part is put on without the arm. The old one is the car's own pipe)
    const exOf = () => page.evaluate(() => ({ plain: Garage3D._dbg.FIT.log.find(q => q.step === 'plain') || null }));
    const exLog = (f) => !f.plan.regal && !f.plan.two && f.plan.arm === 0 && f.plan.tool === 'gripper' && f.plan.side === 1 && f.plan.el === 'auspuh' && f.plan.at[0] < -2.2 && f.swaps === 1 && f.old === 'real' && f.put === 'cart' && f.cart && !f.cart.on && f.cart.load === 0 && f.parked;
    await page.evaluate(() => { __garage.openMenu({ el: 'auspuh', key: null, sel: __garage.findOpt('auspuh', 'Sport') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rx = await run();
    const fx = await fitOf(), ex = await exOf(), ux = ex.plain;
    T.check('the exhaust by its plate (the muscle car), the car on its wheels: by the trolley, the near arm\'s gripper takes the old one out from under the bumper and puts the new one in, the old one onto the trolley; the revs, KONČANO (' + rx.t + ' s: within 14.5); not put on without the arm; the arms parked',
      exLog(fx) && fx.log === 'plan,cart.in,cart.parked,grab,swap,put,revs,cart.out' && !ux && /KONČANO/.test(fx.chip) && rx.t <= 14.5,
      JSON.stringify({ fx, ex, t: rx.t }));
    // (an exhaust that lifts the engine's level: a Stage 1 map in the car's parts (+6 %), the straight pipe (+2,5 %): level 1;
    // the same fitting, then the engine's short show at the car's rear instead of the two revs: MOČ with both numbers;
    // level 1's only generic part was the pair of tips: since 28. 12. 2026 the VIHAR shows its own straight pipe instead, v.oldDeli)
    await page.evaluate(() => { const S = __garage.S; S.cars.muscle.parts.cip = __garage.findOpt('cip', 'Stage 1 map'); __garage.openMenu({ el: 'auspuh', key: null, sel: __garage.findOpt('auspuh', 'Straight') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rx2 = await run();
    const fx2 = await fitOf(), ex2 = await exOf(), ux2 = await ui(), svoj2 = await page.evaluate(() => !!Garage3D.cur.v.oldDeli);
    T.check('an exhaust that lifts the engine\'s level (a Stage 1 map and the straight pipe: +8,5 %, level 1): the same fitting, then the engine\'s short show (the car\'s own pipe on, MOČ with both numbers, no KONČANO) (' + rx2.t + ' s: within 15); the arms parked',
      exLog(fx2) && fx2.log === 'plan,cart.in,cart.parked,grab,swap,put,revs,cart.out' && !ex2.plain && /MOČ/.test(fx2.chip) && /kW → /.test(fx2.chip) && !/KONČANO/.test(fx2.chip) && ux2.info.upg.motor === 1 && ux2.info.parts.motor === 0 && svoj2 && rx2.t <= 15,
      JSON.stringify({ fx2, ex2, t: rx2.t, upg: ux2.info.upg, parts: ux2.info.parts, svoj2 }));
    // (the GT wing again, the car's own now (NAMESTI): the SPORT kit's wing stands on the lid: no caps there, the snap, the old part onto the trolley)
    const wn3a = await wn(); await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: null, sel: __garage.findOpt('krilo', 'GT wing') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rw3 = await run(); const wn3b = await wn();
    const fw3 = await fitOf(), uw3 = await ui();
    const over = (f) => f.log === 'plan,cart.in,cart.parked,grab,snap,swap,put,cart.out' && !f.plan.regal && !f.plan.two && f.plan.arm === 0 && f.plan.tool === 'gripper' && f.plan.el === 'krilo' && f.plan.caps === 0 && f.put === 'cart' && f.cart && !f.cart.on && f.cart.load === 0 && f.parked && /KONČANO/.test(f.chip);
    T.check('the GT wing again with the SPORT kit\'s wing on the lid: by the trolley, no caps, the snap, the old part onto the trolley and off with it, KONČANO, no wind tunnel for a part the car has (' + rw3.t + ' s: within 14.5); the arms parked',
      over(fw3) && fw3.old === 'case' && rw3.t <= 14.5 && wn3b === wn3a && uw3.info.upg.aero >= 2 && !!uw3.S.cars.muscle.parts.krilo,
      JSON.stringify({ fw3, rw3, upg: uw3.info.upg }));
    // (the GT wing for a ducktail on a car that draws its wing (a kit's, K.deli: the Merjasec): the same way, the car's own wing folded till the snap)
    const mj0 = await page.evaluate(() => { const S = __garage.S, k = JSON.stringify(S.cars.merjasec); S.cars.merjasec.own = true; S.cars.merjasec.parts.krilo = __garage.findOpt('krilo', 'Ducktail'); __garage.pickCar('merjasec'); return k; }); await run();
    await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: null, sel: __garage.findOpt('krilo', 'GT wing') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rw4 = await run();
    const fw4 = await fitOf(), uw4 = await ui();
    T.check('the GT wing for the Merjasec\'s ducktail: by the trolley, the ducktail off onto it, the snap (no caps), KONČANO (' + rw4.t + ' s: within 14.5); the arms parked',
      over(fw4) && fw4.old === 'case' && rw4.t <= 14.5 && !!uw4.S.cars.merjasec.parts.krilo,
      JSON.stringify({ fw4, rw4, why: await page.evaluate(() => Garage3D._dbg.FIT.why) }));
    // (a part of the car tapped (#382 A, the coordination 15. 12.; since 29. 12. the car's own panel, js/garage-klik.js): the first tap outlines it
    // alone, the rest of the car and the floor in the dark veil, its choices in the panel, the camera where it was, the door open at once (K1388); the next tap on it shuts it, the
    // one after opens it; a tap elsewhere closes the panel, the door stays as it is; the wing: the wing alone; a wheel: the four wheels, on the car)
    { const hit = (m, n) => page.evaluate(async ([m, n]) => { const G = __garage.G, p = G.pick, c0 = Garage3D.camera.position.clone(); G.pick = () => m && Object.assign({ kind: 'car' }, m); try { __garage.onTap(0, 0); } finally { G.pick = p; }
        for (let i = 0; i < n; i++) { __garage.advance(0.25); await new Promise(r => setTimeout(r, 0)); }
        const D = Garage3D._dbg, o = Garage3D.opened;
        return { menu: __garage.menu ? __garage.menu.el : null, el: GarageKlik.M.st.el, open: o ? { name: o.name, k: +o.k.toFixed(2) } : null, dim: D.dim, d: D.dimOnly, mv: +Garage3D.camera.position.distanceTo(c0).toFixed(3) }; }, [m, n || 16]);
      const door = { key: 'car:door', part: 'doorR' }, doorL = { key: 'car:door', part: 'doorL' }, hood = { key: 'car:hood', part: 'hood' }, trunk = { key: 'car:trunk', part: 'trunk' }, wheel = { key: 'car:wheel' };
      const lid = (m) => hit(m);   // (a lid moved: at the first tap)
      // (»Skrij neprikazljive« 17. 12.: a car that draws no door and no tyre of the garage's (no mounts.vrata / gume): the shop offers none. The Merjasec
      // draws all 38 parts (its mounts 3 -> 38, 22. 12.): the two mounts taken off for these taps, then put back as they were)
      const had = await page.evaluate(() => { const mt = Core.MODELS.find(m => m.id === 'merjasec').def.mounts, r = !!(mt.vrata && mt.gume); window.__mt = { vrata: mt.vrata, gume: mt.gume }; delete mt.vrata; delete mt.gume; return r; });
      // (24. 12.: a part the car already has keeps its choices with no mount for it, to change it or take it off: both ways, the tyres it has and none)
      const gm = await page.evaluate(() => { const g = __garage, k = g.S.cars[g.S.car], r = k.parts.gume || null; k.parts.gume = r || [0, 1]; const w = [g.S.car, g.shows('gume')]; delete k.parts.gume; window.__gm = [g.S.car, r]; return w.concat(g.shows('gume')); });
      // (24. 12.: every door opens in the garage, one the shop sells nothing for too: its tap opens it, the next one shuts it, no choices and no word)
      const word = () => page.evaluate(() => document.getElementById('g-toast').textContent), noWord = () => page.evaluate(() => { const el = document.getElementById('g-toast'); el.textContent = ''; el.className = 'g-toast'; });
      const all0 = await page.evaluate(() => Garage3D.openAll);
      await noWord(); const nd = await hit(door), ndT = await word();
      const ns = await hit(door), nsT = await word(), nsA = await page.evaluate(() => Garage3D.openAll);
      T.check('Merjasec without the door\'s mounts: a tap on the door opens it, the next one shuts it; no choices, no menu, no veil, no »tega dela nima«',
        had && !('doorR' in all0) && !nd.menu && !nd.el && !nd.dim && nd.open && nd.open.name === 'doorR' && nd.open.k > 0.95 && ndT === '' && !ns.menu && !ns.el && !ns.dim && !('doorR' in nsA) && nsT === '', JSON.stringify({ had, all0, nd, ndT, ns, nsT, nsA }));
      // (the wheel's group in the panel: no tyres in it with no mounts and none on the car; those the car has keep their place there)
      const chips = () => page.evaluate(() => [...document.querySelectorAll('#g-klik .gk-cip [data-a^="del:"]')].map(b => b.dataset.a.slice(4)));
      await hit(null, 2); const nw = await hit(wheel, 2), nc = await chips();
      await page.evaluate(() => { __garage.S.cars[__garage.S.car].parts.gume = [0, 1]; }); await hit(null, 2); await hit(wheel, 2); const nc2 = await chips();
      await page.evaluate(() => { delete __garage.S.cars[__garage.S.car].parts.gume; }); await hit(null);
      T.check('Merjasec without the tyres\' mounts: none on the car: a wheel\'s tap offers no tyres (the rims and the rest of the group); those it has keep their choices there', had && gm[0] === 'merjasec' && gm[1] && !gm[2] && nw.el === 'platisca' && !nw.menu && nc.includes('platisca') && !nc.includes('gume') && nc2.includes('gume'), JSON.stringify({ had, gm, nw: nw.el, nc, nc2 }));
      await page.evaluate(() => { Object.assign(Core.MODELS.find(m => m.id === 'merjasec').def.mounts, window.__mt); delete window.__mt; const [c, r] = window.__gm; if (r) __garage.S.cars[c].parts.gume = r; delete window.__gm; });
      const dr = await hit(door), dr2 = await hit(door), dr3 = await hit(door);   // (lit: the door's ranges, its parts (deli), true: a cut-out door's own triangles laid over it)
      T.check('the door tapped: the door alone outlined (its ranges in the mask, the body and the rest bright behind it), the garage 58 % darker, its choices in the car\'s own panel, the camera where it was, the door open at once; the next tap shuts it, the next opens it',
        dr.el === 'vrata' && !dr.menu && dr.open && dr.open.name === 'doorR' && dr.open.k > 0.95 && dr.dim && dr.d.ob && dr.d.k === 0.58 && dr.d.n > 0 && dr.d.lit.length > 0 && dr.d.lit.every(n => /^door/.test(n) || n === 'deli' || n === true) && dr.d.lit.includes('doorR') && dr.d.body[0] === false && dr.d.body[1] === true && !dr.d.aero && !dr.d.wheels && dr.mv < 0.001
        && dr2.el === 'vrata' && !dr2.menu && dr2.dim && !dr2.open && dr2.mv < 0.001 && dr3.open && dr3.open.name === 'doorR' && dr3.mv < 0.001, JSON.stringify({ dr, dr2, dr3 }));
      const fl = await hit(null);
      T.check('a tap elsewhere: the door stays open (#1766, 19. 12.: shut only by its own tap), no choices, no menu, no veil', !fl.el && !fl.menu && fl.open && fl.open.name === 'doorR' && fl.open.k > 0.95 && !fl.dim, JSON.stringify(fl));
      // (#1766 11, 19. 12.: the doors, the windows, the boot lid and the bonnet each on its own, any of them open together; each shut by its own tap)
      { const all = () => page.evaluate(() => ({ o: Garage3D.openAll, w: Garage3D.winState }));
        await lid(doorL);
        await page.evaluate(() => Garage3D.win('doorR')); for (let i = 0; i < 12; i++) await page.evaluate(() => __garage.advance(0.25));
        await lid(trunk); await hit(null); await lid(hood);   // (1. 1. 2027: the bonnet last: its tap takes the camera to the engine, a tap beside it shuts the bonnet and takes the camera back)
        const c1 = await all();
        // (22. 12.: the bay's parts one mesh a look (bayMerge): every lid open, each menu's veil on: the page's limit of calls holds)
        const cl = await page.evaluate(() => { const G = Garage3D, n = () => { G.frame(0); G.frame(0); G.frame(0); return G.renderer.info.render.calls; }, o = { odprto: n() };
          for (const [p, el] of [['hood', 'hauba'], ['hood', 'turbo'], ['trunk', 'prtljaznik']]) if (p in G.openAll) { G.mark(null, [], true, { part: p, el, key: null }); o[el] = n(); } G.markOff(); G.frame(0); return o; });
        T.check('every lid open: at most 300 draw calls, the bonnet\'s, the turbo\'s and the boot\'s menu too', Object.values(cl).every(v => v > 0 && v <= 300), JSON.stringify(cl));
        const has = n => c1.o[n] > 0.95;
        await hit(null); const c2 = await all();
        await lid(door); const c3 = await all();
        await lid(doorL); if ('trunk' in c3.o) await lid(trunk); const c4 = await all();
        T.check('any combination open (#1766 11): both doors, the right window down, the bonnet and the boot lid together; each tap shuts only its own part (the bonnet: the tap beside the engine); the window stays down',
          has('doorL') && has('doorR') && has('hood') && (!('trunk' in c1.o) || has('trunk')) && (!c1.w || !('doorR' in c1.w) || c1.w.doorR > 0.5)
          && !('hood' in c2.o) && c2.o.doorL > 0.95 && c2.o.doorR > 0.95 && ('trunk' in c2.o) === ('trunk' in c1.o) && !('doorR' in c3.o) && c3.o.doorL > 0.95
          && Object.keys(c4.o).length === 0 && (!c4.w || !('doorR' in c4.w) || c4.w.doorR > 0.5), JSON.stringify({ c1, c2, c3, c4 }));
        await page.evaluate(() => Garage3D.win('doorR')); for (let i = 0; i < 12; i++) await page.evaluate(() => __garage.advance(0.25)); }
      await hit(null); const wg = await hit({ key: 'car:el', el: 'krilo' });
      // (the wing is the car's own (K.deli): the pieces lit are exactly the body's ranges of the wing, geometry.userData.deli.krilo; the
      // garage's own aero group (lips, a kit's wing) lit with it when there is anything in it: the Merjasec draws its aero kit too, 22. 12.)
      const wl = await page.evaluate(() => { const c = Garage3D.cur, b = c.v.body, U = b.geometry.userData.deli || {}, r = (l) => l.map(q => q.join('-')).sort().join(); let aero = 0; if (c.parts && c.parts.aero) c.parts.aero.traverse(o => { if (o.isMesh) aero++; });
        return { lit: r(b.children.filter(m => m.isMesh && (m.layers.mask & (1 << 6))).map(m => [m.geometry.drawRange.start, m.geometry.drawRange.start + m.geometry.drawRange.count])), krilo: r((U.krilo || []).concat(U['krilo+'] || [])), aero }; });
      T.check('the wing tapped: the wing alone outlined (not the body, no door, no wheel), its choices in the car\'s own panel, the camera where it was',
        wg.el === 'krilo' && !wg.menu && wg.dim && wg.d.ob && wg.d.k === 0.58 && wl.krilo && wl.lit === wl.krilo && wg.d.aero === (wl.aero > 0) && wg.d.body[0] === false && wg.d.body[1] === true && !wg.d.wheels && !wg.d.lit.some(n => /^door/.test(n)) && wg.mv < 0.001, JSON.stringify({ wg, wl }));
      await hit(null); const wh = await hit(wheel), out = await page.evaluate(() => Garage3D._dbg.wheelsOut);
      T.check('a wheel tapped: the four wheels outlined, not the body, no part of it, nothing of the kit, all four on the car (not drawn out), their choices in the car\'s own panel, the camera where it was',
        /^(platisca|gume)$/.test(wh.el) && !wh.menu && wh.dim && wh.d.ob && wh.d.k === 0.58 && wh.d.n === 4 && !wh.d.lit.length && wh.d.body[0] === false && wh.d.body[1] === true && !wh.d.aero && wh.mv < 0.001 && out.length === 4 && out.every(v => Math.abs(v) < 0.005), JSON.stringify({ wh, out }));
      await hit(null); await run(); }
    await page.evaluate(k => { __garage.closeMenu(); __garage.S.cars.merjasec = JSON.parse(k); __garage.pickCar('muscle'); }, mj0); await run();
    // (the side skirts and the diffuser (DODATKI): the trolley brings the piece, the near arm's gripper puts it on where the car draws it:
    // the skirts along the sill from the side (on a car with no sill its rear corner lips), the diffuser under the rear bumper from behind;
    // the car's own piece, exactly, no hop; KONČANO within 13.5 s)
    // (on the KOZOROG, which draws its kit (the muscle car does not: its kits come as the plain front piece), lent for these two and
    // given back after: the muscle car on the table again)
    const kz0 = await page.evaluate(() => { const S = __garage.S, k = JSON.stringify(S.cars.kozorog); S.cars.kozorog.own = true; __garage.pickCar('kozorog'); return k; }); await run();
    for (const [nm, rear] of [['Side skirts', false], ['Diffuser', true]]) {
      await page.evaluate(n => { __garage.closeMenu(); __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', n) }); document.querySelector('#g-menu [data-mact="buy"]').click(); }, nm); const rs = await run();
      const fs = await fitOf(), ps = await page.evaluate(() => Garage3D._dbg.FIT.log.filter(q => q.step === 'plan').map(q => ({ el: q.el, exact: !!q.exact, real: !!q.real, hop: q.hop || 0, out: q.out })));
      const o = ps[0] && ps[0].out || [];
      T.check('the ' + nm.toLowerCase() + ' by the arm off the trolley: ' + (rear ? 'under the rear bumper from behind' : 'along the sill from the side') + ' (the car\'s own piece, exactly, no hop), KONČANO (' + rs.t + ' s: within 13.5); the arms parked',
        /^plan,cart\.in,cart\.parked,grab,swap/.test(fs.log) && /cart\.out$/.test(fs.log) && ps[0] && ps[0].el === 'aero' && ps[0].exact && ps[0].real && !ps[0].hop
        && (rear ? o[0] === -1 : Math.abs(o[2] || 0) === 1) && fs.cart && !fs.cart.on && fs.parked && /KONČANO/.test(fs.chip) && rs.t <= 13.5, JSON.stringify({ fs, ps, t: rs.t }));
    }
    // (the splitter and skirts after the diffuser (a kit that brings sills): the lip first, then the near sill off the trolley by the same
    // arm (its own pass: the car without it till then), each exactly where the car draws it; KONČANO once, the trolley off after the sill)
    { await page.evaluate(n => { __garage.closeMenu(); __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', n) }); document.querySelector('#g-menu [data-mact="buy"]').click(); }, 'Splitter and skirts'); const rs = await run();
      const fs = await fitOf(), ps = await page.evaluate(() => Garage3D._dbg.FIT.log.filter(q => q.step === 'plan').map(q => ({ kind: q.kind, sill: !!q.sill, exact: !!q.exact, real: !!q.real, arm: q.arm, out: q.out })));
      T.check('the splitter and skirts: the lip, then the near sill by roka 2 off the trolley (both exactly where the car draws them), the trolley off after; KONČANO (' + rs.t + ' s: within 20); the arms parked',
        /^plan,cart\.in,cart\.parked,grab,swap,(put,)?plan,grab,swap,(put,)?cart\.out$/.test(fs.log) && ps.length === 2 && ps[0].kind === 'lip' && !ps[0].sill && ps[1].kind === 'skirt' && ps[1].sill && ps[1].arm === 1
        && ps.every(q => q.exact && q.real) && Math.abs(ps[1].out[2] || 0) === 1 && fs.cart && !fs.cart.on && fs.parked && /KONČANO/.test(fs.chip) && rs.t <= 20, JSON.stringify({ fs, ps, t: rs.t })); }
    await page.evaluate(k => { __garage.closeMenu(); __garage.S.cars.kozorog = JSON.parse(k); __garage.pickCar('muscle'); }, kz0); await run();
    // renting (since 29. 12. no cabinet with its three maquettes: the cars come with « and », and with the buttons of the two halves, cars and large
    // vehicles): of the cars not owned the second one after the player's own is the one for rent. From the muscle car to the first one not owned: for
    // sale only (Kupi over its price, no Najemi); to the second one (its half's button first, if it is in the other half): Najemi with its rent
    // (5 % of its price, at least 1.000 🪙) beside Kupi with its price
    const cab = await page.evaluate(() => { const S = __garage.S, O = __garage.ORDER, i0 = O.indexOf('muscle'), free = []; for (let k = 1; k < O.length && free.length < 2; k++) { const id = O[(i0 + k) % O.length]; if (!S.cars[id].own) free.push(id); }
      return { free, rent: __garage.rentOf(free[1]), c: __garage.cabinet() }; });
    const next = async (id, b) => { const n = [], h = await page.evaluate(i => { const R = __garage.ROWS, k = R.findIndex(r => r.includes(i)); return R[k].includes(__garage.S.car) ? null : ['osebna', 'velika'][k]; }, id);
      if (h) { await page.click(`#g-vrsta [data-act="${h}"]`); await run(); n.push(h); }
      while (n.length < 70 && await page.evaluate(i => Garage3D.info.car !== i, id)) { await page.click(b || '#g-next'); await run(); n.push(b ? '«' : '»'); } return n; };
    const btns = () => page.evaluate(() => { const b = document.getElementById('g-rent'), g = document.getElementById('g-go'), t = e => e.textContent.replace(/\u00a0/g, ' ').trim(); return { car: __garage.S.car, shown: Garage3D.info.car, rent: !b.hidden && b.offsetWidth > 0 ? t(b) : null, two: b.parentElement.classList.contains('two'), go: t(g), act: g.dataset.act }; });
    const n1 = await next(cab.free[0]), b1 = await btns(), n2 = await next(cab.free[1]), b2 = await btns(), cost = +b2.go.replace(/[^0-9]/g, '');
    T.check('from the muscle car with » (and the buttons of the two halves): the first car not owned drives onto the table, for sale only (Kupi with its price, no Najemi); the second one not owned: Najemi with its rent (5 % of its price, at least 1.000 🪙) beside Kupi with its price',
      cab.free.length === 2 && cab.c.join() === ['muscle', cab.free[1], cab.free[0]].join() && b1.car === cab.free[0] && b1.shown === cab.free[0] && b1.rent === null && !b1.two && b1.act === 'buy' && /^Kupi[\d.]+$/.test(b1.go)
      && b2.car === cab.free[1] && b2.shown === cab.free[1] && b2.two && b2.act === 'buy' && /^Najemi/.test(b2.rent) && /^Kupi/.test(b2.go) && cab.rent >= 1000 && b2.rent.replace(/[^0-9]/g, '') === String(cab.rent) && cab.rent === Math.max(1000, Math.round(cost * 0.05 / 50) * 50), JSON.stringify({ cab, n1, b1, n2, b2 }));
    // Najemi: the rent paid, the car the player's for one race (Dirkaj), NAJET ZA ENO DIRKO; back to the muscle car
    const r0 = await ui();
    await page.evaluate(() => document.getElementById('g-rent').click()); await page.evaluate(() => new Promise(r => setTimeout(r, 50))); const r1 = await ui(), rc = await page.evaluate(() => document.getElementById('g-chip').textContent);
    // (one car rented at a time: another one rented gives the first back, its rent paid back; the review of 4. 11. 2026)
    const sw = await page.evaluate(async (a) => { const S = __garage.S, b = Object.keys(S.cars).filter(id => !S.cars[id].own && id !== a).sort((p, q) => __garage.rentOf(q) - __garage.rentOf(p))[0];
      S.rent = b; __garage.render(); const m0 = S.money, shown = !document.getElementById('g-rent').hidden; document.getElementById('g-rent').click(); await new Promise(r => setTimeout(r, 50));
      return { b, shown, back: m0 - S.money === __garage.rentOf(a) - __garage.rentOf(b), rent: S.rent, toast: document.getElementById('g-toast').textContent }; }, cab.free[1]);
    const n3 = await next('muscle', '#g-prev'); await page.evaluate(() => { __garage.S.rent = null; __garage.render(); });   // (given back: the rest as before)
    T.check('a car rented: Najemi with its rent (' + cab.rent + ' 🪙) paid, the car rented for one race (Dirkaj, not bought), NAJET ZA ENO DIRKO; « back to the muscle car after (from the other half: its button, the car shown there last)',
      r0.info.car === cab.free[1] && r0.S.money - r1.S.money === cab.rent && r1.S.rent === cab.free[1] && !r1.S.cars[cab.free[1]].own && r1.go === 'Dirkaj' && /NAJET ZA ENO DIRKO/.test(rc)
      && n3.length === (n2[0] === '»' ? n1.length + n2.length : 1 + n1.length) && (await ui()).info.car === 'muscle', JSON.stringify({ r0: { car: r0.info.car, money: r0.S.money }, r1: { money: r1.S.money, rent: r1.S.rent, go: r1.go }, rc, n1, n2, n3 }));
    T.check('rented again while another car is rented: Najemi shown, the first car given back (its rent paid back: the difference taken), this one rented, the toast says so',
      sw.shown && sw.back && sw.rent === cab.free[1] && /vrnjen/.test(sw.toast), JSON.stringify(sw));
  }

  // 4c. the air filter with a scoop is a part in the air (the user, 24. 12.): bought, the wind tunnel plays once at the end of its show; a
  // plain filter, one fitted again and SERIJSKO: none. Then the same purchase on every vehicle that draws a filter (the shows not
  // played: only what the page asks of them)
  if (DEL === 2 && VSE) {
    const kupi = async (ime) => { const n0 = await page.evaluate(() => Garage3D._dbg.WIND.n);
      await page.evaluate((ime) => { __garage.S.money = 1e6; __garage.openMenu({ el: 'filter_zraka', key: null, sel: ime && __garage.findOpt('filter_zraka', ime) }); document.querySelector('#g-menu [data-mact="' + (ime ? 'buy' : 'stock') + '"]').click(); }, ime);
      await run(); return page.evaluate((n0) => ({ wind: Garage3D._dbg.WIND.n - n0, part: (__garage.S.cars[__garage.S.car].parts.filter_zraka || []).join() }), n0); };
    const z1 = await kupi('Carbon with scoop'), s1 = await kupi(null), z2 = await kupi('Carbon with scoop'), n1 = await kupi('Racing carbon'), s2 = await kupi(null);
    T.check('the air filter with a scoop bought: the wind tunnel once; taken off, fitted again, a plain filter bought or taken off: none',
      z1.wind === 1 && z1.part === '3,2' && s1.wind === 0 && !s1.part && z2.wind === 0 && z2.part === '3,2' && n1.wind === 0 && n1.part === '3,3' && s2.wind === 0 && !s2.part, JSON.stringify({ z1, s1, z2, n1, s2 }));
    const vsa = await page.evaluate(() => { const g = __garage, S = g.S, G = Garage3D, car0 = S.car, cars0 = JSON.parse(JSON.stringify(S.cars)), fp = G.fitPart, bad = []; let wind = null, n = 0; const brez = [];
      const klik = (sel, act) => { wind = null; g.openMenu({ el: 'filter_zraka', key: null, sel }); const b = document.querySelector('#g-menu [data-mact="' + act + '"]'); if (b) b.click(); g.closeMenu(); return wind; };
      G.fitPart = (el, sp, o) => { wind = !!o.wind; };
      try { for (const id of g.ORDER) { if (!g.shows('filter_zraka', id)) { brez.push(id); continue; } n++;
        S.car = id; S.money = 1e6; const c = S.cars[id]; c.own = true; delete c.parts.filter_zraka; delete c.have.filter_zraka;
        const r = []; for (let t = 0; t < 4; t++) for (let j = 0; j < 4; j++) r.push(klik([t, j], 'buy')); r.push(klik([3, 2], 'buy'), klik(null, 'stock'));   // (each of the 16 bought, the scoop's again, SERIJSKO)
        if (r.some((w, i) => w !== (i === 14))) bad.push(id + ':' + r.map(w => w == null ? '-' : +w).join('')); } }
      finally { G.fitPart = fp; for (const id in cars0) S.cars[id] = cars0[id]; S.car = car0; g.render(); }
      return { n, vseh: g.ORDER.length, brez, bad: bad.slice(0, 5), nBad: bad.length }; });
    T.check('every vehicle that draws an air filter (' + vsa.n + ' of ' + vsa.vseh + '): of its 16 only the one with a scoop asks for the wind tunnel, not fitted again nor taken off', vsa.n > 0 && vsa.n + vsa.brez.length === vsa.vseh && !vsa.nBad, JSON.stringify(vsa));
  }

  // 5. the service in the car's own panel (its last group, Servis; the rally car: dirty, scratched, its engine worn; before 29. 12. the SERVICE button on
  // the wall): its prices by the wear and the car's worth, the full service 15 % off; done by the arms; the paint: a colour's tile in the panel (before:
  // a colour circle on the wall) and its main button Prebarvaj, free (no kinds of work, the user's choice of 2. 11. 2026): in the glass chamber (down
  // while it paints); the car green by the direct entry
  if (DEL === 3 && VSE) {
    await page.evaluate(() => __garage.pickCar('rally')); await run();
    const d = await page.evaluate(async () => { GarageKlik.open('servis'); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const K = document.getElementById('g-klik');
      return { st: K.dataset.st, el: GarageKlik.M.st.el, tiles: [...K.querySelectorAll('.gk-moz.gk-sv [data-a^="k:"]')].map(b => ({ n: b.querySelector('b').textContent, p: b.lastElementChild.textContent, sel: b.classList.contains('on') })), gl: K.querySelector('.gk-gl').textContent }; });
    const want = await page.evaluate(() => { const c = __garage.S.cars.rally.cond, f = (e) => Math.pow(Math.max(20000, Core.CAREER.car.rally || 48000) / 68000, e), r = (v) => v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 50) * 50;
      const p = [r((20 + 280 * (1 - c.clean)) * f(0.3)), r((150 + 15000 * Math.pow(1 - c.body, 1.6)) * f(0.8)), r((180 + 9000 * Math.pow(1 - c.engine, 1.8)) * f(0.8))]; return p.concat([r((p[0] + p[1] + p[2]) * 0.85)]); });
    const shown = d.tiles.map(t => +t.p.replace(/[^0-9]/g, ''));
    T.check('the service in the car\'s own panel: its four (wash, body, engine and oil, full service) priced by the wear and the car\'s worth, the full service 15 % off and chosen, its price on the main button', d.st === 'del' && d.el === 'servis' && d.tiles.length === 4 && shown.join() === want.join() && d.tiles[3].sel && /^Servisiraj/.test(d.gl) && d.gl.replace(/[^0-9]/g, '') === String(want[3]), JSON.stringify({ d, want }));
    const m0 = (await ui()).S.money, a0 = await page.evaluate(() => { const c = __garage.S.cars.rally.cond; return Math.round((c.clean + c.body + c.engine) / 3 * 100); });
    await page.evaluate(() => document.querySelector('#g-klik .gk-gl').click()); const r = await run();
    const u = await ui(), sv = await page.evaluate(() => Garage3D._dbg.svc.done.map(q => q.kind).join());
    T.check('the full service paid (' + want[3] + ' 🪙) and done by the arms: clean, no scratches, condition 100 %', m0 - u.S.money === want[3] && sv === 'clean,body,engine' && u.info.dirt === 0 && u.info.scr === 0 && Object.values(u.S.cars.rally.cond).every(v => v === 1), JSON.stringify({ paid: m0 - u.S.money, sv }));
    const sc = await page.evaluate(() => ({ c: __garage.chip, html: document.getElementById('g-chip').innerHTML }));
    T.check('the service done: its chip over the car, STANJE with the wrench before it, the state before → after (' + a0 + ' % → 100 %)', a0 < 100 && sc.c && sc.c.small === 'STANJE' && sc.c.icon === 'cond' && /<small><i><svg/.test(sc.html) && sc.c.big === a0 + ' % → 100 %', JSON.stringify({ a0, sc }));
    // (N5, the user 15. 12. 2026: the paint free, no menu of kinds; N24, 16. 12.: by the chamber show, not at once; since 29. 12. a colour's tile in the car's own panel, put on by its main button Prebarvaj)
    const n5 = await page.evaluate(async () => { const g = __garage, K = document.getElementById('g-klik'), raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), c = g.S.cars.rally, was = c.color, m0 = g.S.money, to = was === 3 ? 2 : 3;
      GarageKlik.open('barva'); await raf(); const o = { was, to, want: g.COLORS[to][0], st: K.dataset.st, tiles: K.querySelectorAll('.gk-moz [data-a^="k:"]').length, n: g.offer(was).length, off: [4, 8, 9].filter(k => K.querySelector(`.gk-moz [data-a="k:${k}"]`)).length };
      K.querySelector(`.gk-moz [data-a="k:${to}"]`).click(); await raf(); o.pick = c.color; o.gl = K.querySelector('.gk-gl').textContent.trim(); K.querySelector('.gk-gl').click(); await raf();
      Object.assign(o, { now: c.color, menu: !!g.menu, on: document.getElementById('g-menu').classList.contains('on'), paid: m0 - g.S.money, busy: !!Garage3D.busy, ch: 0 });
      for (let i = 0; i < 240 && Garage3D.busy; i++) { g.advance(0.25); o.ch = Math.max(o.ch, Garage3D._dbg.chamber.k); if (g.menu) o.menu = true; } g.advance(0.1); o.shown = Garage3D.cur.spec.color; o.end = Garage3D._dbg.chamber.k; return o; });
    T.check('N5: a colour chosen in the car\'s own panel (a tile for each one on offer, none withdrawn, Prebarvaj on its main button): not put on before the button, no menu of its own, the car in that colour, free', n5.st === 'del' && n5.tiles === n5.n && n5.n === 16 && n5.off === 0 && n5.pick === n5.was && /^Prebarvaj/.test(n5.gl) && n5.now === n5.to && n5.now !== n5.was && !n5.menu && !n5.on && n5.paid === 0 && n5.shown === n5.want && n5.shown !== 0x2fa84f, JSON.stringify(n5));
    T.check('N24: Prebarvaj runs the paint show (the chamber down over the car, up again at the end), no menu through it', n5.busy && n5.ch > 0.9 && n5.end === 0 && !n5.menu, JSON.stringify(n5));
    // (N13, 15. 12.: the paint's menu is gone; the direct entry (paintNow, a car not owned) paints at once: green, free, no show, the chamber up)
    const pn = await page.evaluate(() => { const g = __garage, m0 = g.S.money; g.paintNow(5); for (let i = 0; i < 80 && Garage3D.busy; i++) g.advance(0.25); g.advance(0.1); return { paid: m0 - g.S.money, ch: Garage3D._dbg.chamber.k, dry: Garage3D._dbg.dryer.k, pp: document.getElementById('g-pp').classList.contains('on') }; });
    const u2 = await ui();
    T.check('N13: painted green at once by the direct entry: free, no finish part, no chamber or drying column, no PREJ/POTEM', u2.info.color === 0x2fa84f && pn.paid === 0 && !u2.S.cars.rally.parts.barva && pn.ch === 0 && pn.dry === 0 && !pn.pp, JSON.stringify({ pn, info: u2.info }));
  }

  // 6. English: the page's buttons, a menu (its tabs, its tiles, its buy)
  if (DEL === 3 && VSE) {
    await page.evaluate(() => __garage.onAct('lang'));
    await tap('rgl:TURBO'); const d = await menuDom();
    const t = await page.evaluate(() => ({ go: document.getElementById('g-go').textContent, track: document.getElementById('g-track').textContent.trim(), html: document.documentElement.lang }));
    T.check('English: Race, Choose a track; the turbo\'s menu: REPLACEMENT, HYBRID, KITS, TWIN TURBO; Turbo · power +14 %; BUY AND FIT · 6,050 🪙 (for the rally car, B665; the coins as the game writes them)', t.go === 'Race' && t.track === 'Choose a track' && t.html === 'en' && d.tabs.map(q => q[0]).join() === 'REPLACEMENT,HYBRID,KITS,TWIN TURBO' && d.tiles[1].n === 'Turbo' && /BUY AND FIT · 6,050 🪙/.test(d.buy) && d.tabs[0][1] === '960–3,050 🪙', JSON.stringify({ t, d }));
    await page.evaluate(() => { __garage.closeMenu(); __garage.onAct('lang'); });
    const sl = await page.evaluate(() => document.getElementById('g-go').textContent);
    T.check('back in Slovenian', sl === 'Dirkaj', sl);
  }

  // 7. every car of the game on the turntable, all its upgrades at the top level: built, the parts measured onto it
  if (DEL === 3) {
    const r = await page.evaluate((avti) => __garage.ORDER.filter(id => !avti.length || avti.includes(id)).map(id => Core.MODELS.find(m => m.id === id)).map(M => { Garage3D.show({ M, color: 0xd81f2a, stripe: true, upg: { motor: 3, gume: 3, zavore: 3, aero: 3 }, cond: { clean: 1, body: 1, engine: 1 } }); __garage.advance(0.1);
      const i = Garage3D.info; return { id: M.id, ok: i.car === M.id && i.parts.gume >= 4 && i.parts.aero >= 2 && (M.ev || i.parts.motor >= 4) }; }), AVTI);
    const bad = r.filter(x => !x.ok);
    T.check(`all ${r.length} cars with every part at level 3`, !bad.length, JSON.stringify(bad));
    // (HUDOURNIK 26: an engine bay of its own, no bonnet: its engine cover opens in the bonnet's place, K.part's bay)
    {
      const hu = await page.evaluate(() => { const s0 = Garage3D.cur.spec, on = (id) => { Garage3D.show({ M: Core.MODELS.find(m => m.id === id), color: 0xd81f2a, stripe: true, upg: {}, cond: { clean: 1, body: 1, engine: 1 } }); __garage.advance(0.5); };
        on('hudournik'); const U = Garage3D.cur.v.body.geometry.userData, o = { own: U.ownBay, eng: U.engN / 3, cover: !!U.ranges.cover, hood: !!U.ranges.hood, open: Garage3D.openPart('hood') }; __garage.advance(1.2);
        o.name = (Garage3D.opened || {}).name; Garage3D.openPart(null); __garage.advance(1.5); o.shut = !(Garage3D.opened || {}).name; Garage3D.show(s0); __garage.advance(0.1); return o; });
      T.check('HUDOURNIK 26: its engine cover opens in the garage as the bonnet does (the power unit under it) and shuts', hu.own && hu.cover && !hu.hood && hu.eng > 100 && hu.open === true && hu.name === 'hood' && hu.shut, JSON.stringify(hu));
    }
    // (K88, BIZON 70: no bonnet, the V8 behind the seats in the body's inner block: its rear clamshell opens in the bonnet's place)
    {
      const bz = await page.evaluate(() => { const s0 = Garage3D.cur.spec, on = (id) => { Garage3D.show({ M: Core.MODELS.find(m => m.id === id), color: 0xd81f2a, stripe: true, upg: {}, cond: { clean: 1, body: 1, engine: 1 } }); __garage.advance(0.5); };
        on('bizon'); const U = Garage3D.cur.v.body.geometry.userData, o = { own: !!U.ownBay, cover: !!U.ranges.cover, hood: !!U.ranges.hood, open: Garage3D.openPart('hood') }; __garage.advance(1.2);
        o.name = (Garage3D.opened || {}).name; o.cam = Garage3D.bayCam(true); Garage3D.bayCam(false); Garage3D.openPart(null); __garage.advance(1.5); o.shut = !(Garage3D.opened || {}).name; Garage3D.show(s0); __garage.advance(0.1); return o; });
      T.check('BIZON 70: its rear clamshell opens in the garage as the bonnet does (the V8 under it) and shuts', !bz.own && bz.cover && !bz.hood && bz.open === true && bz.name === 'hood' && bz.cam === true && bz.shut, JSON.stringify(bz));
    }
    // (K89: STRELICA 61 and PEŠČENJAK: the engine behind the cabin on a car with a windscreen: the marked bay, the cover over it opens)
    for (const id of ['strelica', 'pescenjak']) {
      const q = await page.evaluate((id) => { const s0 = Garage3D.cur.spec; Garage3D.show({ M: Core.MODELS.find(m => m.id === id), color: 0xd81f2a, stripe: true, upg: {}, cond: { clean: 1, body: 1, engine: 1 } }); __garage.advance(0.5);
        const U = Garage3D.cur.v.body.geometry.userData, o = { own: U.ownBay, eng: U.engN / 3, hood: !!U.ranges.hood, open: Garage3D.openPart('hood') }; __garage.advance(1.2);
        o.name = (Garage3D.opened || {}).name; Garage3D.openPart(null); __garage.advance(1.5); o.shut = !(Garage3D.opened || {}).name; Garage3D.show(s0); __garage.advance(0.1); return o; }, id);
      T.check(id + ': its engine cover opens in the garage as the bonnet does (the V8 under it) and shuts', q.own && !q.hood && q.eng > 300 && q.open === true && q.name === 'hood' && q.shut, JSON.stringify(q));
    }
  }

  // (part 4 begins with the car the sections before it leave: the rally car)
  if (DEL === 4) { await page.evaluate(() => __garage.pickCar('rally')); await run(); }

  // 8. the buttons of the cars before and after the one shown: their pictures (in their colours, half a metre further back), their
  // names to the ear; tapped: that car on the table
  if (DEL === 4) {
    const b = await page.evaluate(async () => {
      const O = __garage.row(), i = O.indexOf(__garage.S.car); return { imgs: [...document.querySelectorAll('.g-cb .th img')].map(m => /^data:image\/png|\/assets\/garaza\/avti\/\w+\.webp$/.test(m.src)), prev: document.getElementById('g-prev').getAttribute('aria-label'), next: document.getElementById('g-next').getAttribute('aria-label'),
        want: [Core.MODELS.find(m => m.id === O[(i - 1 + O.length) % O.length]).name, Core.MODELS.find(m => m.id === O[(i + 1) % O.length]).name, O[(i + 1) % O.length]] }; });
    T.check('the cars\' buttons: each with its car\'s picture, the names of the cars before and after', b.imgs.length === 2 && b.imgs.every(Boolean) && b.prev.endsWith(b.want[0]) && b.next.endsWith(b.want[1]), JSON.stringify(b));
    await page.evaluate(() => document.getElementById('g-next').click());
    { const n = await btnPics(); T.check('the next car tapped: both buttons\' pictures (its cars before and after) there at once, before its show', n.every(Boolean), JSON.stringify(n)); }
    await run();
    const u = await ui();
    T.check('the next car\'s button: that car on the table', u.info.car === b.want[2] && u.S.car === b.want[2], JSON.stringify({ car: u.info.car, want: b.want[2] }));
  }

  // 8a. (P864, 17. 12.: uporabnik »če na hitro menjam avte, garaža šteka«) ten quick taps on the next car's button: while they come, no
  // car's picture drawn (Garage3D.swapping: the buttons' and screens' pictures wait); settled: one car on the table (the others
  // freed), no error; five on, five back (the same car again), then the same ten taps once more: no more geometries or textures
  // than after the first time. (The two compared walks go past the same cars: a model shown for the first time stays in Render's shared
  // cache (its body, tail, wheels) for good, no leak; the first five on are five new cars since this part no longer comes after section 7,
  // which shows every car (#2105): measured 23. 12. 2026: 166 -> 178, all of it the shared ones, the cars' own 112-113 all along)
  if (DEL === 4 && VSE) {
    const R = await page.evaluate(async () => {
      const ren = Garage3D.renderer, tick = () => new Promise(r => setTimeout(r, 0)), out = { swapping: true, cars: [], mem: [], t: [] }, car0 = __garage.S.car;
      const settle = async () => { let t = 0; do { __garage.advance(0.5); t += 0.5; await tick(); } while ((Garage3D.busy || Garage3D.swapping) && t < 120);
        const tt = Garage3D.cur.root.parent; out.t.push(t); out.cars.push(tt.children.filter(o => o.userData.cv).length);
        out.mem.push([ren.info.memory.geometries, ren.info.memory.textures]); };
      const taps = async (seq) => { for (const b of seq) { document.getElementById(b).click(); out.swapping = out.swapping && Garage3D.swapping; __garage.advance(0.1); await tick(); } };
      await taps(Array(10).fill('g-next')); await settle();
      for (let k = 0; k < 2; k++) { await taps([...Array(5).fill('g-next'), ...Array(5).fill('g-prev')]); await settle(); }
      __garage.pickCar(car0); await tick(); await settle(); out.cars.pop(); out.mem.pop(); out.t.pop();   // (the car before: the next checks as they were)
      return out; });
    const [, a, b] = R.mem;
    T.check('ten quick taps on the next car: no car picture drawn while they come; settled: one car on the table, the others freed; the same ten again: no more geometries or textures',
      R.swapping && R.cars.every(n => n === 1) && b[0] <= a[0] * 1.05 + 5 && b[1] <= a[1] * 1.05 + 2, JSON.stringify(R));
  }

  // 8a2. (#1766, 17. 12.: »Skrij neprikazljive«) a kit car is offered only the parts it draws (its mounts ∩ DELI.has): the OSA (all 38
  // mounts since 22. 12.) every menu; its tyres' and exhaust's mounts taken off for the check, neither of the two (a tap on the shelf: a
  // word, no menu), its rims' menu; the KOLIBRI (every mount) all; a car without a kit (RALLY) all; the service on every car
  if (DEL === 4 && VSE) {
    const R = await page.evaluate(async () => {
      const g = __garage, car0 = g.S.car, EL = Object.keys(GarageShop.EL), out = {};
      for (const id of ['osa', 'kolibri', 'rally']) out[id] = EL.filter(el => !g.shows(el, id));
      g.pickCar('osa'); await new Promise(r => setTimeout(r, 0)); g.closeMenu();
      const mt = Core.MODELS.find(m => m.id === 'osa').def.mounts, { gume, auspuh } = mt; delete mt.gume; delete mt.auspuh;
      out.brez = EL.filter(el => !g.shows(el, 'osa'));
      g.openMenu({ el: 'gume', key: null, car: true }); out.gume = !!g.menu; g.closeMenu();
      g.openMenu({ el: 'platisca', key: null, car: true }); out.platisca = !!g.menu; g.closeMenu();
      mt.gume = gume; mt.auspuh = auspuh; g.openMenu({ el: 'gume', key: null, car: true }); out.gumeNazaj = !!g.menu; g.closeMenu();
      out.servis = ['osa', 'kolibri', 'rally'].every(id => g.shows('servis', id));
      g.pickCar(car0); await new Promise(r => setTimeout(r, 0)); return out; });
    T.check('»Skrij neprikazljive«: the OSA, the KOLIBRI and the RALLY every menu; the OSA without its tyres\' and exhaust\'s mounts: those two menus gone, no other, its rims\' there; the service everywhere',
      !R.osa.length && R.brez.slice().sort().join() === 'auspuh,gume' && R.gumeNazaj && !R.kolibri.length && !R.rally.length && !R.gume && R.platisca && R.servis, JSON.stringify(R));
  }

  // 8a3. (K195, the user's choice 24. 12. 2026) the FORMULA, the LM and the TRUCK: the tyres, the brakes and the aero kit are offered and
  // their menus open, with mounts or without; for the check each gets a kit's mounts without the three (as when the parts of the old
  // bodies come): the three still there, another element without its mount (the exhaust) hidden; the OSA without the three: hidden there
  if (DEL === 4 && VSE) {
    const R = await page.evaluate(async () => {
      const g = __garage, car0 = g.S.car, TRI = ['gume', 'zavore', 'aero'], out = {}, nic = () => new Promise(r => setTimeout(r, 0));
      const brez = (id, f) => { const M = Core.MODELS.find(m => m.id === id), kit = M.kit, def = M.def, q = Object.assign({}, def && def.mounts, { lupina: true, matice: {} });
        for (const el of [...TRI, 'auspuh']) delete q[el]; M.kit = kit || {}; M.def = Object.assign({}, def, { mounts: q }); try { return f(); } finally { M.kit = kit; M.def = def; } };
      for (const id of ['formula', 'lm', 'truck']) {
        g.pickCar(id); await nic(); g.closeMenu();
        out[id] = { tri: TRI.filter(el => g.shows(el, id)).join(), brez: brez(id, () => TRI.filter(el => g.shows(el, id)).join()), auspuh: brez(id, () => g.shows('auspuh', id)),
          meni: TRI.filter(el => { g.openMenu({ el, key: null, car: true }); const r = !!g.menu; g.closeMenu(); return r; }).join() };
      }
      out.osa = brez('osa', () => TRI.filter(el => g.shows(el, 'osa')).join());
      g.pickCar(car0); await nic(); return out; });
    T.check('the FORMULA, the LM and the TRUCK: the tyres, the brakes and the aero kit offered and their menus open, without their mounts too (the exhaust without its: hidden); the OSA without the three: hidden',
      ['formula', 'lm', 'truck'].every(id => R[id].tri === 'gume,zavore,aero' && R[id].brez === R[id].tri && R[id].meni === R[id].tri && !R[id].auspuh) && R.osa === '', JSON.stringify(R));
  }

  // 8c. lying down (640 × 360, 915 × 412; odlocitve 8. 11.: »4«, the cars' buttons at the bottom as upright): the car whole between the page's buttons
  // (the arrow back at the top, the car's menu button, the cars' buttons and Izberi progo at the bottom, their names in them, whole), every one of them free to tap; the
  // walls have nothing to tap any more (till 29. 12. 2026 the regal, the maquettes, SERVICE, the colour circles, the drawers). The car's own panel
  // open: beside the car, whole in the window; the 4 × 4 choices take the height of the cars' buttons too, those hidden meanwhile (html.gk-polno, P2h)
  if (DEL === 4 && VSE) {
    const R = [];
    for (const [w, h] of [[640, 360], [915, 412]]) {
      await viewport(w, h, 600);
      const lay = (part) => page.evaluate(async (part) => { const K = document.getElementById('g-klik'); if (part) GarageKlik.open(part);
        for (let i = 0; i < 16; i++) { __garage.advance(0.25); await new Promise(r => setTimeout(r)); }   // (the camera on its place: its clock stepped)
        for (let i = 0; i < 40 && K.getAnimations({ subtree: true }).some(a => a.playState === 'running'); i++) await new Promise(r => setTimeout(r, 50));   // (the panel's own slide over)
        const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); };
        const free = (s) => { const e = document.querySelector(s), b = e.getBoundingClientRect(), o = document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2); return !!o && e.contains(o); };
        const bb = Garage3D.bodyBox(), g = Garage3D.renderer.domElement.getBoundingClientRect(), X = [], Y = [], nm = [...document.querySelectorAll('.g-cb .nm')];
        for (let i = 0; i < 8; i++) { const v = new THREE.Vector3(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).project(Garage3D.camera); X.push(g.left + (v.x + 1) / 2 * g.width); Y.push(g.top + (1 - v.y) / 2 * g.height); }
        return { id: Garage3D.info.car, st: K.dataset.st, part: GarageKlik.M.st.el, car: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)].map(Math.round), back: r('#g-nazaj'), prev: r('#g-prev'), tog: r('#g-klik .gk-tog'), klik: r('#g-klik'), polno: document.documentElement.classList.contains('gk-polno') && getComputedStyle(document.getElementById('g-low')).visibility === 'hidden', free: ['#g-nazaj', '#g-track', '#g-prev', '#g-go', '#g-next', part ? '#g-klik .gk-gl' : '#g-klik .gk-tog'].map(s => +free(s)).join(''),
          names: nm.map(n => n.textContent), whole: nm.length > 0 && nm.every(n => n.textContent.length > 1 && n.scrollWidth <= n.clientWidth + 1), row: document.querySelector('.g-namerow').getBoundingClientRect().width }; }, part);
      const z = await lay(), d = await lay('turbo');
      R.push({ ...z, ok: z.st !== 'del' && !z.polno && z.car[0] >= 0 && z.car[1] >= z.back[3] && z.car[2] <= w && z.car[3] <= z.tog[1] && z.tog[3] <= z.prev[1] && z.prev[3] <= h && z.free === '111111' && z.whole && z.row <= 1 });
      R.push({ ...d, ok: d.st === 'del' && d.part === 'turbo' && d.klik[0] >= d.car[2] && d.klik[1] >= 0 && d.klik[2] <= w && d.klik[3] <= h && d.polno && d.car[0] >= 0 && d.car[1] >= 0 && d.car[3] <= d.prev[1] && d.free === '100001' });
      // (the guide's last step: a ring round each of the buttons for the other cars, its bubble beside them, clear of them)
      R.push(await page.evaluate(() => { GarageKlik.back(); GarageKlik.back(); __garage.guide(3); const el = document.getElementById('g-guide'), rings = [...el.querySelectorAll('.ring')].map(e => e.getBoundingClientRect()), bub = el.querySelector('.bub').getBoundingClientRect(); __garage.guide(4);
        return { rings: rings.map(r => [Math.round(r.left), Math.round(r.top), Math.round(r.width)]), bub: [Math.round(bub.left), Math.round(bub.top), Math.round(bub.width), Math.round(bub.bottom)], ok: rings.length === 2 && rings.every(r => r.width > 60 && bub.bottom <= r.top) }; }));
    }
    await viewport(412, 915, 600);
    T.check('lying down (640 × 360, 915 × 412): the car whole between the page\'s buttons (the arrow back at the top, its menu\'s button, the cars\' buttons and Izberi progo at the bottom, their names in them), every button free to tap; its panel open beside it, whole in the window, the cars\' buttons hidden under it, its main button free to tap; the guide\'s rings round the buttons for the other cars, its bubble beside them', R.every(x => x.ok), JSON.stringify(R));
  }

  // 8d. no zoom (the user's wish, #1766, 19. 12.; it replaces 30. 10.): the mouse's wheel up and down, two fingers apart: the camera's
  // distance stays (the zoom 1), and no tap
  if (DEL === 4 && VSE) {
    const z = await page.evaluate(() => { const c = document.getElementById('g-gl'), D = Garage3D._dbg, w = (dy) => c.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true, cancelable: true }));
      for (let i = 0; i < 20; i++) w(-300); const near = D.zoom; for (let i = 0; i < 40; i++) w(300); const far = D.zoom;
      const pe = (t, id, x) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: 400, bubbles: true, isPrimary: id === 11 }));
      D.zoom = 1; pe('pointerdown', 11, 150); pe('pointerdown', 12, 250); pe('pointermove', 12, 330); pe('pointerup', 12, 330); pe('pointerup', 11, 150);
      const pinch = D.zoom, menu = !!__garage.menu; D.zoom = 1; return { near, far, pinch, menu, Z: D.ZOOM }; });
    T.check('no zoom: the wheel up and down and two fingers apart leave the camera\'s distance (zoom 1), no tap', z.near === 1 && z.far === 1 && z.pinch === 1 && !z.menu, JSON.stringify(z));
  }

  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));

  // 9. from the game (index.html): its car screen, the TITAN in green chosen, a tap on the car: the garage opens with that car in that
  // colour (the profile kept: the same credits; its own MOCKUP bar); its back button: the game's car screen again on the same car (the
  // address plain again; the garage in the page: a frame over the game, opened without loading the second time)
  if (DEL === 4 && VSE) {
    const before = await page.evaluate(() => ({ money: __garage.S.money }));
    await page.goto(srv.base + '/index.html');
    await page.waitForFunction(() => window.__game && __game.screen === 'title', null, { timeout: 180000 });
    await page.evaluate(() => __game.onAction('to-car')); await page.waitForTimeout(400);
    await page.click('#car-cats [data-cat="tovornjaki"]'); await page.waitForTimeout(200);
    await page.click('#car-strip [data-car="' + await page.evaluate(() => Core.MODELS.findIndex(m => m.id === 'titan')) + '"]'); await page.waitForTimeout(200);
    await page.click('#car-colors [data-col="5"]'); await page.waitForTimeout(300);
    const tap = await page.evaluate(() => { const b = document.getElementById('car-garage'), r = b.getBoundingClientRect(), s = Render.showRect(), pn = document.querySelector('#s-car .car-panel').getBoundingClientRect();
      return { on: b.classList.contains('on'), hint: b.textContent.trim(), car: Core.MODELS[__game.S.car].id, color: __game.S.color, x: r.left + r.width / 2, y: r.top + r.height * 0.4, clear: r.bottom <= pn.top + 1, over: r.left <= (s.x0 + s.x1) / 2 && r.right >= (s.x0 + s.x1) / 2 && r.top <= (s.y0 + s.y1) / 2 && r.bottom >= (s.y0 + s.y1) / 2 }; });
    // (the garage in the page now, Matej 13. 11. 2026: the frame #garaza over the game, opened without a new page; the game's address kept)
    await page.mouse.click(tap.x, tap.y);
    const fr = await (await page.waitForSelector('#garaza', { state: 'attached', timeout: 60000 })).contentFrame();
    await fr.waitForFunction(() => window.__garage && Garage3D.ready && window.__garageEmbed && __garageEmbed.shown && __garage.S.car === 'titan', null, { timeout: 180000 });
    const url1 = page.url(), dz = await page.evaluate(() => { const td = Core.TRACKS.find(d => d.id === __game.S.track); return td && /, /.test(td.name) ? td.name.split(', ').pop() : ''; });
    const shown1 = await page.evaluate(() => { const f = document.getElementById('garaza'); return !f.classList.contains('off') && f.getBoundingClientRect().width > 300; });
    // (the game's own track is a real one now (not Jezero, a hidden one), so the address carries its country (Romunija); the TITAN is not the
    // player's car: the button's flag is grey, so the country is read from the profile (S.flag), where the garage keeps it, or leaves it
    // empty when it has no flag for that country (the chequered flag), never another one)
    const g = await fr.evaluate(() => ({ flag: document.getElementById('g-track').dataset.flag, sflag: __garage.S.flag, car: __garage.S.car, shown: Garage3D.info.car, color: Garage3D.info.color, money: __garage.S.money, demo: !document.getElementById('g-demo').classList.contains('off') }));
    T.check('from the game\'s car screen: the car (over its place, clear of the panel, "Tapni avto za garažo") tapped opens the garage with it, the TITAN in green; the profile kept (the same credits), the MOCKUP bar there',
      tap.on && tap.over && tap.clear && tap.hint === 'Tapni avto za garažo' && tap.car === 'titan' && tap.color === 5 && shown1 && /index\.html$/.test(url1) && (!dz || g.sflag === '' || g.sflag === dz) && g.car === 'titan' && g.shown === 'titan' && g.color === 0x2fa84f && g.money === before.money && g.demo,
      JSON.stringify({ tap, url1, dz, shown1, g, before }));
    await tapLate(fr, '#g-nazaj');   // (closing the garage: tapLate, below)
    await page.waitForFunction(() => window.__game && __game.screen === 'car' && document.getElementById('garaza').classList.contains('off'), null, { timeout: 180000 });
    await page.waitForTimeout(300);
    const b = await page.evaluate(() => ({ screen: __game.screen, car: Core.MODELS[__game.S.car].id, name: document.getElementById('car-name').textContent, url: location.search, on: document.getElementById('car-garage').classList.contains('on') }));
    T.check('the garage\'s back button: the game\'s car screen again, on the TITAN (the address plain again)', b.screen === 'car' && b.car === 'titan' && b.name === 'TITAN' && b.url === '' && b.on, JSON.stringify(b));
  }
  // the garage's Izberi progo on a car not the player's (the TITAN): from Single race free, as every car there (30. 12.); in the career
  // grey (buy or rent it first, answer 3 of 2. 11.); on the player's car the game again, on its track screen with that car
  if (DEL === 4 && VSE) {
    // (the second open: the garage shown at once, no loading: read in the very task of the tap, the built page still the same one. The
    // clock measured the machine: 5.6 and 5.8 s against 5 on a slow GitHub machine, 28. 12. 2026)
    const fr = page.frame({ url: /garaza\.html\?vgrajena=1/ });
    await fr.evaluate(() => { window.__isti = 1; });
    const at = await page.evaluate(() => { const f = document.getElementById('garaza'), F = f.contentWindow, was = f.classList.contains('off'); __game.onAction('car-garage');
      const W = f.contentWindow; return { was, off: f.classList.contains('off'), same: W === F && W.__isti === 1, shown: W.__garageEmbed.shown, ready: !!W.eval('Garage3D.ready'), done: W.document.getElementById('g-load').classList.contains('done'), car: W.__garage.S.car }; });
    const fast = at.was && !at.off && at.same && at.shown && at.ready && at.done && at.car === 'titan';
    await fr.waitForFunction(() => __garageEmbed.shown && Garage3D.ready && __garage.S.car === 'titan', null, { timeout: 60000 });
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const same = await fr.evaluate(() => window.__isti === 1 && document.getElementById('g-load').classList.contains('done'));   // (two frames later: still that page, nothing loaded anew)
    const gumb = () => fr.evaluate(() => { const b = document.getElementById('g-track'), S = __garage.S; return { car: S.car, own: S.cars[S.car].own, off: b.classList.contains('not') && b.getAttribute('aria-disabled') === 'true', txt: b.textContent, go: document.getElementById('g-go').textContent, mine: Object.keys(S.cars).find(id => S.cars[id].own) || null }; });
    const g0 = await gumb();
    T.check('the garage from Single race on the TITAN (not the player\'s): free, Dirkaj and Izberi progo on; the garage there at once, not loaded again', g0.car === 'titan' && !g0.own && !g0.off && g0.txt === 'Izberi progo' && g0.go === 'Dirkaj' && !!g0.mine && fast && same, JSON.stringify({ g0, at, same }));
    // (the same garage opened as the career opens it: without prosto, js/game.js garageOpen)
    await fr.evaluate(() => { __garageEmbed.open('car=titan'); });
    const g1 = await gumb();
    T.check('the garage from the career on the TITAN (not the player\'s): Izberi progo dimmed, Kupi in place of Dirkaj', g1.car === 'titan' && !g1.own && g1.off && g1.txt === 'Izberi progo' && /^Kupi/.test(g1.go), JSON.stringify(g1));
    await fr.evaluate((id) => __garage.pickCar(id), g0.mine); await run(fr);
    await tapLate(fr, '#g-track');
    await page.waitForFunction(() => window.__game && __game.screen === 'track', null, { timeout: 180000 });
    const t = await page.evaluate(() => ({ screen: __game.screen, car: Core.MODELS[__game.S.car].id, url: location.search }));
    T.check(`the garage's Izberi progo on the player's car (${g0.mine}): the game's track screen with it (the address plain again)`, t.screen === 'track' && t.car === g0.mine && t.url === '', JSON.stringify(t));
  }
  // #382 A1–A7 (the spec checked in the browser 15. 12.; since 29. 12. the car's own panel, js/garage-klik.js): the first tap on a part outlines it
  // alone and opens its choices, the next tap on it does what the part does (the lamps, a pane, a door); the user's »Kupi« short (D, mašina B)
  if (DEL === 5 && VSE) {
    // (the game with the garage's frame left first: its own drawing in the background took the runner's two cores, this part then stood for over 20 min)
    await page.goto('about:blank');
    const pa = await ctx.newPage(); const errA = []; pa.on('pageerror', e => errA.push(e.message));
    const tA = Date.now(); pa.on('console', m => { if (m.text().startsWith('del3 ')) console.log(`… ${m.text()} (${Math.round((Date.now() - tA) / 1000)} s)`); });
    await pa.setViewportSize({ width: 390, height: 845 }); await pa.goto(srv.base + '/garaza.html');
    await pa.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
    const A = await pa.evaluate(async () => { const g = __garage; document.querySelector('#g-guide').className = 'g-guide'; g.closeMenu(); g.hold = true; g.pickCar('kolibri');
      const adv = async (s) => { let t = 0; do { g.advance(0.25); t += 0.25; await new Promise(r => setTimeout(r, 0)); } while ((t < s || Garage3D.busy) && t < 200); return t; };
      // (a point the player can touch: the picture there, no button and no panel over it)
      const cv = Garage3D.renderer.domElement, B = cv.getBoundingClientRect(), free = (x, y) => document.elementFromPoint(x + B.left, y + B.top) === cv, K = document.querySelector('#g-klik');
      const find = (f) => { for (let y = 60; y < 840; y += 4) for (let x = 10; x < 385; x += 4) { if (!free(x, y)) continue; const h = Garage3D.pick(x, y); if (f(h || {}, x, y)) return [x, y]; } return null; };
      const st = () => { const D = Garage3D._dbg; return { el: K.dataset.st === 'del' ? GarageKlik.M.st.el : null, dim: D.dim, d: D.dim ? D.dimOnly : null, toast: (document.querySelector('.g-toast.on, #g-toast.on') || {}).textContent || '' }; };
      const again = async (f, s = 1.5) => { const p = find(f); if (!p) return null; const h = Garage3D.pick(...p); g.onTap(...p); await adv(s); return Object.assign({ p, h }, st()); };   // (the point sought anew: the camera went by the part)
      const floor = () => again(h => !h.kind, 2), tap = async (f) => { if (GarageKlik.M.st.el) await floor(); return again(f, 2.5); };
      const lamps = () => ({ both: !!(Garage3D.lampT(0) && Garage3D.lampT(1)), any: !!(Garage3D.lampT(0) || Garage3D.lampT(1)) }), pane = () => JSON.stringify(Garage3D.winState);
      const R = {}; await adv(2);
      // (1. 1. 2027, P2i: a lamp is tapped where it is drawn, no more on the bonnet beside it: the car's front turned to the player first)
      Garage3D._dbg.user.yaw = 0.6; await adv(1);
      R.a1 = await tap((h, x, y) => h.lamp != null && (Garage3D.pick(x + 4, y) || {}).lamp === h.lamp);   // (a point well on the lamp, not one at its very edge: the next taps would miss it)
      if (R.a1) { const one = h => h.lamp === R.a1.h.lamp; Object.assign(R.a1, lamps()); R.a1b = Object.assign(await again(one) || {}, lamps()); R.a1c = Object.assign(await again(one) || {}, lamps()); }
      Garage3D._dbg.user.yaw = 0; await adv(1);
      const w0 = pane(), win = h => h.key === 'car:win' && /^door/.test(h.part || ''); R.a2 = await tap(win); if (R.a2) { R.a2.win = pane() !== w0; R.a2b = await again(win) || {}; R.a2b.win = pane() !== w0; }
      console.log('del3 a3'); const door = h => h.key === 'car:door'; R.a3 = await tap(door); if (R.a3) { R.a3.opened = !!Garage3D.opened; R.a3b = await again(door) || {}; R.a3b.opened = !!Garage3D.opened; }
      R.a4 = await tap(h => h.key === 'car:wheel'); if (R.a4) R.a4b = await floor();
      console.log('del3 a5'); R.a5 = await tap(h => h.el === 'krilo' || h.part === 'wing');
      R.a6 = await tap(h => h.key === 'car:el' && h.el === 'ogledala') || await tap(h => h.key === 'car:el' && h.el !== 'krilo'); if (R.a6) R.a6.own = !!g.S.cars[g.S.car].own;
      console.log('del3 a7'); const el = GarageKlik.M.st.el; if (el) { g.S.cars[g.S.car].own = true; g.S.money = 1e7; GarageKlik.open(el); await adv(1);
        const k0 = GarageKlik.M.st.k, b = [...K.querySelectorAll('.gk-moz [data-a^="k:"]')].find(q => !q.classList.contains('on') && q.dataset.a !== 'k:0'), gl = () => K.querySelector('.gk-gl');
        b.click(); await adv(0.5); R.a7 = { el, k0, k1: GarageKlik.M.st.k, want: +b.dataset.a.slice(2), prev: Garage3D.previewing || !!Garage3D.previewed, gl: gl().disabled ? '' : gl().textContent };
        g.longFit = false; R.a7.ring0 = Garage3D.ring.rails; gl().click(); let t = 0; while (Garage3D.busy && t < 30) { g.advance(0.1); t += 0.1; if (t > 0.45 && t < 0.55) R.a7.ringOn = Object.values(Garage3D.ring).every(Boolean); await new Promise(r => setTimeout(r, 0)); }
        R.a7.ring1 = Object.values(Garage3D.ring).some(Boolean); R.a7.busyT = +t.toFixed(1); R.a7.has = JSON.stringify(g.S.cars[g.S.car].parts[el] || null); R.a7.chip = document.getElementById('g-chip').textContent; g.longFit = true; }
      for (const k in R) if (R[k] && R[k].h) R[k].h = { kind: R[k].h.kind, key: R[k].h.key, el: R[k].h.el };
      return R; });
    const J = (o) => JSON.stringify(o);
    // (only the tapped part in the outline's mask, the body and the rest bright behind it, the room in the veil)
    const only = (r) => !!r && r.dim && r.d.ob && r.d.k === 0.58 && r.d.n > 0 && r.d.body[0] === false && r.d.body[1] === true, a1 = A.a1, a1b = A.a1b, a1c = A.a1c;
    T.check('A1 a lamp tapped: only the lamp outlined, the lamps\' choices, the lamps still off; tapped again: both lamps on (#1766); once more: both off; the choices stay', only(a1) && !a1.d.wheels && !a1.any && /^(zarometi|zadnje_luci)$/.test(a1.el) && a1b.both && a1b.el === a1.el && !a1c.any && a1c.el === a1.el, J({ a1, a1b, a1c }));
    T.check('A2 a door\'s window tapped: only the window outlined, the windows\' choices, the pane down or up at once; tapped again: as it was', only(A.a2) && !A.a2.d.wheels && A.a2.win && A.a2.el === 'zatemnitev' && A.a2b.win === false && A.a2b.el === 'zatemnitev', J({ a2: A.a2, a2b: A.a2b }));
    T.check('A3 a door tapped: only the door outlined, the doors\' choices, the door open at once; tapped again: shut', only(A.a3) && !A.a3.d.wheels && A.a3.opened && A.a3.el === 'vrata' && !A.a3b.opened && A.a3b.el === 'vrata', J({ a3: A.a3, a3b: A.a3b }));
    T.check('A4 a wheel tapped: the four wheels outlined, the rims\' or the tyres\' choices; a tap on the floor: the panel shut, no outline, no veil', only(A.a4) && /^(platisca|gume)$/.test(A.a4.el) && A.a4.d.n === 4 && !A.a4.d.lit.length && !!A.a4b && !A.a4b.el && !A.a4b.dim, J({ a4: A.a4, a4b: A.a4b }));
    T.check('A5 the wing tapped: only the wing outlined, the wing\'s choices', only(A.a5) && !A.a5.d.wheels && A.a5.el === 'krilo', J(A.a5));
    T.check('A6 a mirror (or another part) of a car not bought tapped: only it outlined, its choices, no word to buy the car first', only(A.a6) && !A.a6.d.wheels && !A.a6.own && A.a6.el === A.a6.h.el && !/Najprej kupi avto/.test(A.a6.toast), J(A.a6));
    T.check('B11 the ring (bridge, arms, chamber) hidden at rest, seen only while the machine works', !!A.a7 && A.a7.ring0 === false && A.a7.ringOn === true && A.a7.ring1 === false, J(A.a7));
    T.check('A7 another tile: chosen and seen on the car at once; »Kupi«: the short machine (≈ 2 s, at most 3 s), KONČANO, the part on the car', !!A.a7 && A.a7.k0 !== A.a7.k1 && A.a7.k1 === A.a7.want && !!A.a7.prev && A.a7.gl.startsWith('Kupi') && A.a7.busyT > 0.5 && A.a7.busyT <= 3 && /KONČANO/.test(A.a7.chip) && A.a7.has === J([(A.a7.k1 - 1) >> 2, (A.a7.k1 - 1) & 3]), J(A.a7));
    // N14 (the user's decision 15. 12.): the stripes' colour and the car's number in the decals' menu (out of the paint's menu, gone with N13):
    // a kit body: the stripes' row (auto, the garage's colours, none), a tap saved at once and on the car without a show (the car built beside
    // the picture, then put in the old one's place); the number by + and −, saved; a car with no kit body: no stripes' row, the number's still
    const N14 = await pa.evaluate(async () => { const g = __garage, tick = () => new Promise(r => setTimeout(r, 0)), q = (s) => document.querySelector('#g-menu ' + s), saved = (id) => (g.S.mode === 'game' ? JSON.parse(localStorage.getItem('tdgp-career')).garage.cars[id] : JSON.parse(localStorage.getItem('apex-garage')).cars[id]) || {};
      const kit = Core.MODELS.find(M => M.kit && g.ORDER.includes(M.id)).id, plain = Core.MODELS.find(M => !M.kit && g.ORDER.includes(M.id)).id, o = { kit, plain };
      const open = async (id) => { g.closeMenu(); g.pickCar(id); for (let i = 0; i < 80 && (i < 4 || Garage3D.busy); i++) { g.advance(0.25); await tick(); } g.S.cars[id].own = true; g.openMenu({ el: 'nalepke', key: null }); await tick(); };
      const on = async (f) => { await tick(); for (let i = 0; i < 400 && !f(); i++) { g.advance(0.05); o.show = o.show || Garage3D.busy; await tick(); } g.advance(0.25); await tick(); return f(); }, sp = () => Garage3D.cur.spec.stripe; o.show = false;
      await open(kit); o.rows = document.querySelectorAll('#g-menu .g-vr').length; o.sw = document.querySelectorAll('#g-menu .g-sw').length; o.auto = !!q('[data-sc="-1"].sel'); o.s0 = String(Garage3D.cur.spec.stripe);
      q('[data-sc="2"]').click(); o.sel = !!q('[data-sc="2"].sel'); o.sc = saved(kit).sc; await on(() => sp() === g.COLORS[2][0]); o.s1 = String(sp()); o.menu = g.menu && g.menu.el;
      q('[data-sc="off"]').click(); o.off = saved(kit).stripe === false; o.off = await on(() => sp() === false) && o.off;
      q('[data-sc="-1"]').click(); o.back = await on(() => sp() === true) && g.S.cars[kit].sc === -1;
      const n0 = +q('.g-nm').textContent; q('[data-num="1"]').click(); o.n0 = n0; o.n = +q('.g-nm').textContent; o.num = saved(kit).num; q('[data-num="-1"]').click(); o.n2 = +q('.g-nm').textContent; g.S.cars[kit].num = 0;
      await open(plain); o.prow = document.querySelectorAll('#g-menu .g-vr').length; o.psc = !!q('[data-sc]'); o.pnm = !!q('.g-nm'); g.closeMenu(); return o; });
    T.check('N14 the stripes\' colour and the number in the decals\' menu: a kit body its stripes\' row (auto, ' + (N14.sw || 0) + ' colours, none), a tap saved and on the car without a show, the menu kept; the number + and −, saved; no stripes\' row on a car with no kit body',
      N14.rows === 2 && N14.sw >= 8 && N14.auto && N14.sel && N14.sc === 2 && N14.s1 !== N14.s0 && !N14.show && N14.menu === 'nalepke' && N14.off && N14.back && N14.n === N14.n0 % 99 + 1 && N14.num === N14.n && N14.n2 === N14.n0 && N14.prow === 1 && !N14.psc && N14.pnm, JSON.stringify(N14));
    // #1766 (the review 22. 12.): a part's menu shut by a tap elsewhere frees the lit overlay, never the body's own buffers it shares (the body's
    // picture went on standing, a lid drawn open for good); and a question where a point lies (pick) switches nothing, only the tap does
    const LF = await pa.evaluate(async () => { const g = __garage, tick = () => new Promise(r => setTimeout(r, 0)), run = async (n) => { for (let i = 0; i < n && (i < 4 || Garage3D.busy); i++) { g.advance(0.25); await tick(); } };
      const grab = () => { Garage3D.frame(0); const c = Garage3D.renderer.domElement, d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const x = d.getContext('2d'); x.drawImage(c, 0, 0); return x.getImageData(0, 0, d.width, d.height).data; };
      const dif = (A, B) => { let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) > 24 || Math.abs(A[i + 1] - B[i + 1]) > 24 || Math.abs(A[i + 2] - B[i + 2]) > 24) n++; return n; };
      const moved = () => { const P = Garage3D.cur.v.body.geometry.attributes.position, keep = P.array.slice(), a = grab(); for (let i = 1; i < P.array.length; i += 3) P.array[i] += 0.3; P.needsUpdate = true; const b = grab(); P.array.set(keep); P.needsUpdate = true; grab(); return dif(a, b); };
      const hit = async (m) => { const p = g.G.pick; g.G.pick = () => m && Object.assign({ kind: 'car' }, m); try { g.onTap(0, 0); } finally { g.G.pick = p; } await run(16); };
      g.closeMenu(); g.pickCar('kolibri'); await run(80); g.S.cars.kolibri.own = true; const o = { px0: moved() };
      await hit({ key: 'car:trunk', part: 'trunk' }); o.el = GarageKlik.M.st.el; o.dim = Garage3D._dbg.dim; await hit(null); o.shut = !GarageKlik.M.st.el && !Garage3D._dbg.dim; o.px1 = moved();
      const state = () => JSON.stringify([Garage3D.lampT(0), Garage3D.lampT(1), Garage3D.winState, Garage3D.openAll, Garage3D._dbg.dim, Object.assign({}, document.querySelector('#g-klik').dataset)]), s0 = state(), t0 = performance.now(), kinds = {};
      let n = 0; for (let y = 0; y < innerHeight; y += 8) for (let x = 0; x < innerWidth; x += 8) { const h = Garage3D.pick(x, y); n++; if (h) kinds[h.kind] = (kinds[h.kind] || 0) + 1; }
      o.ms = Math.round(performance.now() - t0); o.n = n; o.kinds = kinds; o.same = state() === s0; return o; });
    T.check('#1766 a part\'s choices shut by a tap elsewhere: the body\'s picture still follows its arrays (its GL buffers kept)', LF.px0 > 500 && !!LF.el && LF.dim && LF.shut && LF.px1 > LF.px0 / 2, JSON.stringify(LF));
    T.check('#1766 a question where a point lies (pick) switches nothing (the lamps, the panes, the lids, the panel) and stays fast (' + LF.n + ' points in ' + LF.ms + ' ms); only the car and the colour circles on the floor (K1388) answer, nothing on the walls', LF.same && Object.keys(LF.kinds).sort().join() === 'car,col' && LF.kinds.car > 100 && LF.ms < 20000, JSON.stringify(LF));
    T.check('A: no page errors', !errA.length, errA.slice(0, 3).join(' | '));
    await pa.close();
  }
  T.check('no page errors in the game and back', !errors.length, errors.slice(0, 5).join(' | '));
  await ctx.close();
} finally {
  await browser.close(); await srv.close();
}
T.done();
}
