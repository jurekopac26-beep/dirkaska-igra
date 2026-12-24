// The garage (garaza.html): the workshop over the whole screen (the page's buttons over it: Izberi progo and the coins at the top, the
// car's name, the cars before and after it, back and Izberi at the bottom), the guide on the first visit; the regal behind the car (the
// names on its prisms in British English, its cost), the cabinet before it (the three cars' maquettes, the signs, the SERVICE
// button, its eight drawers: each its element's menu, out under it), the colour circles, the lift's plate; ring 9 over the car with its two hanging arms (no robot nor stand on the floor), the
// chamber's glass; the camera (left and right only); a tap on a part: its menu (four tabs with their prices, four tiles, the chosen one
// blue and the others orange in the picture too, the new part seen through on the car, at the bottom when at the top it would cover
// the part), buying (coins, the tyres on offer, the stock part back), the parts put on by the ring's arms (off the regal, out of a drawer,
// on the trolley: sklops 7 and 8), the four upgrades from the parts (the chip over the car: MOČ
// with its bolt, x kW → y kW); the service by the arms (its price by the wear and the car's worth; the LEV S, the FORMULA, the KAMEN
// lorry; at its end the chip: STANJE with its wrench, x % → 100 %), the paint at once by a colour circle (no paint menu); the English page;
// every car of the game's fleet with all its parts (the lift's pads); the wide vehicles' way in and out; the garage opened from the
// game's car screen and its back and Izberi progo buttons. The animations run on a clock the test steps itself (software WebGL is
// slow). Zero page errors allowed.
//   node tests/browser/garage.test.mjs, garage-2.test.mjs … garage-5.test.mjs (the flow in five parts: GitHub's fast round runs each in some 10 minutes)
import { serve, launch, checker } from './lib.mjs';
import avtiLib from '../lib/avti.js';
const AVTI = avtiLib.avti();

// DEL: which part of the flow runs (1: sections 0-3, 2: 4 and 4b, 3: 5-7, 4: 8 to 9b, 5: #382 and after; section 0 and the checks of the page in each)
// (AVTI, the quick round of a pull request that changes only cars' own files: the page opened, then what goes over the cars only on the changed
// ones (the chamber's glass, all the parts and the lift's pads, the way in and out); the garage's own sections (`&& VSE`: the camera, the menus,
// the drawers, the paint, English, the game's screens) only when this part uses one of the changed cars in them (V_GARAZI); all of it at night)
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
  // the buttons of the cars before and after: their pictures there at once, the page opened (drawn with the page, not waited for)
  const btnPics = () => page.evaluate(() => { const O = __garage.ORDER, i = O.indexOf(__garage.S.car), t = __garage.thumbs();
    return [[O[(i - 1 + O.length) % O.length], 'g-prev'], [O[(i + 1) % O.length], 'g-next']].map(([id, el]) => { const m = document.querySelector('#' + el + ' .th img'), c = __garage.S.cars[id].color;
      return !!(m && /^data:image\/png/.test(m.src) && t[id] && m.src === t[id][c]); }); });
  { const b = await btnPics(); T.check('the cars\' buttons: both pictures there at once, the page opened', b.every(Boolean), JSON.stringify(b)); }
  await page.waitForTimeout(800);
  // the guide on the first visit (a fresh profile): six steps, each a ring round what to tap and a bubble; done, it is not shown again
  {
    const g = await page.evaluate(async () => { const el = document.getElementById('g-guide'), out = { on: el.classList.contains('on'), steps: [] };
      for (let i = 0; i < 8 && el.classList.contains('on'); i++) { out.steps.push({ ring: el.querySelectorAll('.ring').length, t: el.querySelector('.bub b').textContent }); el.querySelector('[data-guide]').click(); }
      out.after = el.classList.contains('on'); out.saved = JSON.parse(localStorage.getItem('apex-garage')).guide; return out; });
    T.check('the guide on the first visit: 6 steps (the regal, the cars on the cabinet, its drawers, the service, the paint, the other cars), the regal\'s parts lit (no frame), every other target its own tight frame (user 15. 12.: 3 maquettes, 2 drawers, the service, the paint, the buttons before and after); then gone, remembered', g.on && g.steps.length === 6 && g.steps.map(s => s.ring).join() === '0,3,2,1,1,2' && g.steps[0].t === 'Deli na regalu' && g.steps[2].t === 'Predali' && !g.after && g.saved === 1, JSON.stringify(g));
  }
  await page.evaluate(() => { __garage.hold = true; });
  // the animations to their end (the clock stepped half a second at a time while a show plays or waits); returns the seconds it took
  // and what the lift and the turntable did meanwhile (the car's highest on the lift, the table's height and angle at their most)
  // (a tap that closes the embedded garage: the button visible, enabled and on top at its middle, then clicked on a timer; the click
  // itself hands the game its screen, which on a slow machine kept the frame's thread past Playwright's 30 s for the click's answer)
  const tapLate = async (fr, sel) => { await fr.waitForFunction((q) => { const b = document.querySelector(q); if (!b || b.disabled) return false;
    const r = b.getBoundingClientRect(), e = r.width > 0 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!e && (e === b || b.contains(e)); }, sel, { timeout: 30000 });
    await fr.evaluate((q) => { setTimeout(() => document.querySelector(q).click(), 0); }, sel); };
  // (a short pause between the steps: the next show in the queue starts on a promise)
  // (moved: how far a car up on the lift (or with its arms out) went from the table's middle: none drives off it)
  // (arms: the lowest any arm's wrist came, the furthest it went out along x and z: in the ring)
  const run = (on = page) => on.evaluate(async () => { let t = 0, lift = 0, table = 0, ang = 0, moved = 0, low = 9, ax = 0, az = 0;
    do { __garage.advance(0.5); t += 0.5; const i = Garage3D.info, L = Garage3D._dbg.lift; lift = Math.max(lift, i.lift); table = Math.max(table, Math.abs(L.table)); ang = Math.max(ang, Math.abs(i.ang));
      for (const A of Garage3D._dbg.RB) { low = Math.min(low, A.s.y); ax = Math.max(ax, Math.abs(A.s.x)); az = Math.max(az, Math.abs(A.s.z)); }
      if (i.lift > 0.01 || L.arms > 0) moved = Math.max(moved, Math.abs(Garage3D.cur.root.position.x)); await new Promise(r => setTimeout(r, 0)); } while (Garage3D.busy && t < 200);
    return { t, lift, table, ang, moved, low: +low.toFixed(3), ax: +ax.toFixed(3), az: +az.toFixed(3) }; });
  const ui = () => page.evaluate(() => ({ money: document.getElementById('g-money').textContent, name: document.getElementById('g-name').textContent, go: document.getElementById('g-go').textContent.replace(/\u00a0/g, ' ').trim(),
    track: document.getElementById('g-track').getAttribute('aria-label'), flag: !!document.querySelector('#g-track svg.fl'), info: Garage3D.info, S: JSON.parse(JSON.stringify(__garage.S)) }));
  // (a tap on a thing of the picture (its box's middle on the screen): the menu it opened)
  // (the menu shown on the next frame: waited for)
  const tap = (key) => page.evaluate(async (key) => { const b = Garage3D.box(key); __garage.onTap(b.x + b.w / 2, b.y + b.h / 2); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return __garage.menu && JSON.parse(JSON.stringify(__garage.menu)); }, key);
  // (the viewport changed and the garage sized by it: its canvas at the stage's size, the page's resize handled (a busy machine's browser
  // may send it late), then ms more)
  const viewport = async (w, h, ms) => { await page.setViewportSize({ width: w, height: h });
    await page.waitForFunction(() => { const c = document.getElementById('g-gl'), r = document.getElementById('g-stage').getBoundingClientRect(), pr = Math.min(window.devicePixelRatio || 1, 2);
      return c.width === Math.floor(Math.max(2, r.width) * pr) && c.height === Math.floor(Math.max(2, r.height) * pr); }, null, { polling: 100, timeout: 60000 });
    await page.waitForTimeout(ms); };
  // the screens (koordinacija 15. 12.): a tap on the left screen switches both from 3D to the classic pictures (the chosen ones, assets/garaza/zaslon-*-klasicno.webp), a tap on
  // the right one back; no menu opens
  { await page.waitForFunction(() => window.GarageVidez && GarageVidez.mon.st.screens.length === 2, null, { timeout: 60000 });
    const z = await page.evaluate(async () => { const M = GarageVidez.mon.st, c = Garage3D.camera, el = Garage3D.renderer.domElement, v = new THREE.Vector3(), fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const at = (m) => { m.getWorldPosition(v); v.project(c); return [(v.x + 1) / 2 * el.clientWidth, (1 - v.y) / 2 * el.clientHeight]; }, maps = () => M.screens.map(m => m.material.map.src || m.material.map);
      const a = maps(), out = { d3: GarageVidez.classic() }; __garage.closeMenu(); __garage.onTap(...at(M.screens[0])); await fr();
      const b = maps(); out.cl = GarageVidez.classic(); out.both = b[0] !== a[0] && b[1] !== a[1] && b[0] !== b[1] && b.every(t => /klasicno/.test(t.image && t.image.src)); out.menu = !!__garage.menu;
      __garage.onTap(...at(M.screens[1])); await fr(); const d = maps(); out.back = !GarageVidez.classic() && d[0] === a[0] && d[1] === a[1]; return out; });
    T.check('the screens: a tap on the left one switches both from 3D to classic (the chosen pictures, left and right), no menu; a tap on the right one both back to 3D', z.d3 === false && z.cl && z.both && !z.menu && z.back, JSON.stringify(z)); }
  const menuDom = () => page.evaluate(() => { const m = document.getElementById('g-menu'); return { on: m.classList.contains('on'), bot: m.classList.contains('bot'), tabs: [...m.querySelectorAll('.g-mt button')].map(b => [b.querySelector('b').textContent, b.querySelector('small').textContent.replace(/\u00a0/g, ' '), b.classList.contains('sel')]),
    tiles: [...m.querySelectorAll('.g-tl')].map(b => ({ n: b.querySelector('b') ? b.querySelector('b').textContent : b.getAttribute('aria-label'), p: b.querySelector('i') ? b.querySelector('i').textContent.replace(/\u00a0/g, ' ') : '', sel: b.classList.contains('sel'), fit: b.classList.contains('fit'), old: !!b.querySelector('s') })),
    buy: m.querySelector('.buy') && m.querySelector('.buy').textContent.replace(/\u00a0/g, ' '), can: m.querySelector('.buy') && !m.querySelector('.buy').disabled, stock: !!m.querySelector('[data-mact="stock"]'), rect: m.getBoundingClientRect().toJSON() }; });
  // (the last fit by the arms (sklops 7 and 8): its steps (Garage3D's FIT.log), its plan, where the old part went, the arms parked, the regal
  // in the picture still, the parts back on the regal, the trolley, the chip)
  // (a fit's log: its steps; of the wheels' show (all four wheels, a job each) also: where each old part was put, the wheels changed, the
  // old tyres taken off their rims, the jobs as planned (their part's source, the way it goes on, virt: a rear wheel drawn with the body))
  const fitOf = () => page.evaluate(() => { const D = Garage3D._dbg, L = D.FIT.log, st = (k) => L.find(q => q.step === k) || {}, all = (k) => L.filter(q => q.step === k);
    return { log: L.map(q => q.step).join(), plan: st('plan'), rgl: (L.find(q => q.step === 'grab' && q.rgl != null) || {}).rgl, put: st('put').where, puts: all('put').map(q => q.where).sort().join(), swaps: all('swap').length, offs: all('off').length,
      jobs: (st('plan').jobs || []).map(j => j.arm + ':' + j.src + ':' + j.mode + (j.virt ? ':virt' : '')).join(), old: st('swap').old, parked: D.fx.parked, stay: !!D.RGL.P.stay, ret: D.RGL.ret.length, cart: D.cart, cartB: D.cartB, lamp: D.FIT.lamp, chip: document.getElementById('g-chip').textContent }; });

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
    T.check('opens: 11.500 by the gold coin, LEV S on the turntable, the go button "Izberi", Izberi progo at the top (a flag, no words: no track known yet, a chequered one)', u.money === '11.500' && u.name === 'LEV S' && u.info.car === 'levs' && u.go === 'Izberi' && u.track === 'Izberi progo' && u.flag, JSON.stringify({ money: u.money, name: u.name, car: u.info.car, go: u.go }));
    const L0 = await page.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(), st = r('g-stage'), app = document.getElementById('g-app').getBoundingClientRect(), cr = r('g-cr'), hd = document.querySelector('.g-head').getBoundingClientRect();
      const pv = r('g-prev'), nx = r('g-next'), go = r('g-go'), row = document.querySelector('.g-namerow').getBoundingClientRect(), nm = [...document.querySelectorAll('.g-cb .nm')];
      return { full: Math.abs(st.top - app.top) < 1 && Math.abs(st.bottom - app.bottom) < 1 && Math.abs(st.width - app.width) < 1, coin: +(cr.width / (hd.width - 28)).toFixed(2), hr: !document.getElementById('g-vrsta') && Math.abs(cr.right - (hd.right - 14)) < 2, cars: pv.bottom <= go.top && nx.bottom <= go.top && Math.abs(pv.top - nx.top) < 1 && pv.right < nx.left,
        names: nm.map(n => n.textContent), named: nm.every(n => n.textContent.length > 1 && n.textContent !== 'LEV S' && n.scrollWidth <= n.clientWidth + 1), row: row.width <= 1 && row.height <= 1,
        imgs: [...document.querySelectorAll('.g-cb .th img')].length, shift: Garage3D.camera.view ? Garage3D.camera.view.offsetY : 0 }; });
    T.check('the workshop over the whole page, raised (its picture shifted up), the coins alone at the right as on main (N9: no »Avti | Kamioni«), the two cars\' buttons (their names in them, the car\'s own only for the ear) over back and Izberi', L0.full && L0.shift > 30 && L0.coin > 0.15 && L0.hr && L0.cars && L0.named && L0.row, JSON.stringify(L0));
    T.check('the worn car shows its wear: dirt and scratches on the paint', u.info.dirt > 0.2 && u.info.scr > 0.2, JSON.stringify(u.info));
    T.check('draw calls of the garage stay modest (< 260)', calls > 20 && calls < 260, calls + ' calls');
    const kept = await page.evaluate(() => Garage3D._dbg.pieces.filter(p => p.g || p.sm).length);
    T.check('the room built, its builders\' arrays let go (the phone\'s memory)', kept === 0, kept + ' pieces still hold them');
    const L = await page.evaluate(() => Garage3D._dbg.lift);
    T.check('one lift column, behind the car (far side), its arms stowed out of the cars\' lane (|z| >= 1.38), the turntable flush', L.posts === 1 && L.z < -1.3 && L.raw < -1.3 && L.box[1][2] < -1.3 && L.arms === 0 && L.lane >= 1.38 && L.table === 0 && !L.on, JSON.stringify(L));
    // ring 9 and its arms at rest: nothing of them under 2.8 m (the cars pass under them), both parked at the ring's left end out past the
    // cars' sides, no tool in hand; the chamber stored (its glass over 3.4 m, one band drawn, its lights off); nothing on the floor
    // of the old fixtures (no robot, rail, stand, drum, tyre tower)
    const F = await page.evaluate(() => { const D = Garage3D._dbg; return { fx: D.fx, ch: D.chamber, old: ['rack', 'stand', 'drums', 'towers', 'shelf', 'rims', 'kits'].filter(k => D.FREE[k]) }; });
    T.check('ring 9\'s two arms parked at its left end (over 2.8 m, out past the cars\' sides: |z| >= 2), no tool; the chamber stored (glass over 3.4 m, one band drawn, its lights off); no robot, rail, stand, drum nor tyre tower on the floor',
      F.fx.parked && F.fx.tools === 0 && F.fx.arms.every(a => a.rest && a.tool === 'none' && a.low > 2.8 && Math.abs(a.s.z) >= 2 && a.s.x < -2 && a.cast) && F.ch.k === 0 && F.ch.low > 3.4 && F.ch.glassDrawn === F.ch.band0[0] && F.ch.led.every(q => q === 0) && !F.old.length,
      JSON.stringify(F));
    // the regal behind the car (sklop 3, the user's concept): five bays round the car's back; on them the elements' names on navy prisms,
    // in British English; in the home view (its bays on the stage, not stepped aside), the wings in the car's colour; its cost
    const RG = await page.evaluate(() => { const D = Garage3D._dbg, R = D.RGL, cam = Garage3D.camera, cv = Garage3D.renderer.domElement.getBoundingClientRect(), st = document.getElementById('g-stage').getBoundingClientRect();
      const onStage = R.bays.map(b => { const p = new THREE.Vector3(b.x, 1.3, b.z).project(cam), x = cv.left + (p.x + 1) / 2 * cv.width, y = cv.top + (1 - p.y) / 2 * cv.height; return p.z < 1 && x >= st.left && x <= st.right && y >= st.top && y <= st.bottom; });
      const ms = []; R.P.root.traverse(o => { if (o.isMesh) ms.push(o); });
      return { bays: R.bays.length, onStage, gone: R.P.k, visible: R.P.root.visible, names: R.names.map(n => n.nm), items: R.items.length, meshes: ms.length, verts: ms.reduce((q, m) => q + m.geometry.attributes.position.count, 0),
        wall: R.wall.visible && R.wall.geometry.attributes.position.count, col: R.col === Garage3D.cur.spec.color, main: D.stats.main, tris: D.stats.tris }; });
    const NAMES = ['SNOW', 'TRACK SLICK', 'MOUNTAIN', 'SPORT', 'RACE', 'TITANIUM', 'CARBON', 'TWIN', 'STRAIGHT', 'CHROME 3-SPOKE', 'GOLD 5-SPOKE', 'ORANGE 10-SPOKE', 'BLACK MESH', 'AIR FILTER', 'ECU CHIP', 'TURBO',
      'LIGHT BATTERY', 'SPRINGS', 'DAMPERS', 'ANTI-ROLL BARS', 'SPORT PADS', 'FUEL CAP', 'TYRE SMOKE', 'DUCKTAIL', 'SHORT WING', 'LOW WING', 'GT WING', 'DOUBLE WING'];
    T.check('the regal behind the car: five bays, at least four of them on the stage in the home view, not stepped aside, the wings in the car\'s colour', RG.bays === 5 && RG.onStage.filter(Boolean).length >= 4 && RG.gone === 0 && RG.visible && RG.col, JSON.stringify(RG));
    T.check('the regal\'s labels: a prism before each of its 28 elements (each a thing to tap), the names in British English (TRACK SLICK, TYRE SMOKE, no Slovenian letters), each once',
      RG.names.length === NAMES.length && RG.items === NAMES.length && NAMES.every(n => RG.names.includes(n)) && RG.names.every(n => /^[A-Z0-9 -]+$/.test(n)), JSON.stringify(RG.names));
    T.check('the regal\'s cost: 3 meshes (the frame and parts, the atlas, the shadows) under 70k vertices (the wooden cabinet, N30), the old wall one more; the first view\'s main pass under 90 draws and 160k triangles (' + RG.main + ', ' + RG.tris + ')',
      RG.meshes === 3 && RG.verts < 70000 && RG.wall > 0 && RG.wall < 2000 && RG.main < 90 && RG.tris < 160000, JSON.stringify({ meshes: RG.meshes, verts: RG.verts, wall: RG.wall, main: RG.main, tris: RG.tris }));
    // the cabinet before the car and the colour circles: every thing to tap on the screen in the first view, clear of the page's buttons,
    // at least 40 x 40 px to a tap (the small ones' places grown round their middles: pick)
    const FR = await page.evaluate(() => { const G = Garage3D, st = document.getElementById('g-stage').getBoundingClientRect(), low = document.getElementById('g-low').getBoundingClientRect(), head = document.querySelector('.g-head').getBoundingClientRect(),
        row = document.getElementById('g-demo').getBoundingClientRect().height;   // (19. 12., odločitev B »Trak ostane«: the picture fitted as without the MOCKUP row, the row and the buttons under it over the regal's top: the line at the top is the one without the row)
      const keys = ['mq0', 'mq1', 'mq2', 'service', 'lift', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'col' + i), 'rgl:TURBO', 'rgl:SNOW', 'rgl:GT WING', ...G.drawers.els.map(e => 'drw:' + e)], out = {};
      for (const k of keys) { const b = G.box(k), cx = b.x + b.w / 2, cy = b.y + b.h / 2, h = G.pick(cx, cy); out[k] = { on: cx > 0 && cx < st.width && cy > head.bottom - st.top - row && cy < low.top - st.top, hit: h && h.key === k, w: Math.round(b.w), h: Math.round(b.h) }; }
      return out; });
    // (the user's decision 15. 12., N15: the cabinet's drawers flat across the screen, the four inner ones on it, the four outer ones
    // (maska, celjusti, nalepke, zavore) hidden past its sides as on the user's picture: these must be off the screen and still picked)
    const OUTER = ['drw:maska', 'drw:celjusti', 'drw:nalepke', 'drw:zavore'];
    const bad = Object.entries(FR).filter(([k, q]) => !q.hit || (OUTER.includes(k) ? q.on : !q.on));
    T.check('the first view: the 3 maquettes, the SERVICE button, the lift\'s plate, the 8 colour circles, the regal\'s parts and the cabinet\'s 4 inner drawers on the screen between the page\'s buttons, its 4 outer ones hidden past the sides (N15), each tapped at its middle picked', !bad.length, JSON.stringify(bad.length ? bad : FR));
    // the regal's wings: a cell over each to tap (an_spojler/tap_krila: the wing's width and 4 cm each side, its depth, from the top board
    // up the least height that is 40 px on the phone), clear of the next wings' cells and of every other thing to tap (the parts under them keep theirs)
    const WC = await page.evaluate(() => { const G = Garage3D, R = G._dbg.RGL, ws = R.items.filter(it => it.kind === 'wing');
      const rest = R.items.filter(it => it.kind !== 'wing').map(it => it.key).concat(['mq0', 'mq1', 'mq2', 'service', 'lift', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'col' + i), ...G.drawers.els.map(e => 'drw:' + e)]);
      const cut = (a, b) => !!a && !!b && a.x + 0.5 < b.x + b.w && a.x + a.w > b.x + 0.5 && a.y + 0.5 < b.y + b.h && a.y + a.h > b.y + 0.5;
      return ws.map((w, i) => { const b = G.box(w.key), h = G.pick(b.x + b.w / 2, b.y + b.h / 2); return { k: w.name, w: Math.round(b.w), h: Math.round(b.h), hit: !!h && h.key === w.key,
        wings: ws.filter((o, j) => j !== i && cut(b, G.box(o.key))).map(o => o.name), rest: rest.filter(k => cut(b, G.box(k))) }; }); });
    T.check('the regal\'s wings: a cell over each to tap, at least 40 x 40 px on the phone, clear of the other wings\' cells and of every other thing to tap, its middle picked',
      WC.length === 5 && WC.every(q => q.w >= 40 && q.h >= 40 && q.hit && !q.wings.length && !q.rest.length), JSON.stringify(WC));
  }

  // 1c. the ring's moves through the shows' queue: the chamber down round the car and up (the glass's foot on the floor, clear of the
  // arms and the lift where a band is), an arm takes a tool in its carriage and puts it away, an arm to a point over the car and back
  if (DEL === 1 && VSE) {
    await page.evaluate(() => { Garage3D._dbg.fxDemo('chamber'); }); await run();
    const ch = await page.evaluate(() => { const D = Garage3D._dbg; return { log: D.fxLog, after: D.chamber }; });
    T.check('the chamber: down (its inner band\'s foot on the floor, the arms keep their tools) and up again (stored, its lights off)', ch.log[0].k === 1 && ch.log[0].low < 0.01 && ch.log[1].k === 0 && ch.after.low > 3.4 && ch.after.led.every(q => q === 0), JSON.stringify(ch));
    const clr = await page.evaluate(() => { const D = Garage3D._dbg; D.setChamber(1); __garage.advance(0.1); const c = D.chamberClear(); D.setChamber(0); __garage.advance(0.1); return c; });
    T.check('the chamber down: its glass clear of the arms and the lift (' + clr + ' m)', clr >= 0.03, clr);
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
    const cam = () => page.evaluate(() => { __garage.advance(1); const p = Garage3D.camera.position, R = Garage3D._dbg.rig; return { x: p.x, y: p.y, z: p.z, d: Math.hypot(p.x - R.tx, p.z - R.tz) }; });   // (its distance from the point it goes round)
    // (held still at the end: no swing after it; small turns: the camera stays clear of the walls)
    const drag = async (dx, dy) => { await page.mouse.move(box.x, box.y); await page.mouse.down(); for (let i = 1; i <= 7; i++) await page.mouse.move(box.x + dx * Math.min(1, i / 6), box.y + dy * Math.min(1, i / 6)); await page.mouse.up(); };
    const c0 = await cam();
    await drag(0, 120);
    const c1 = await cam(), same = Math.hypot(c1.x - c0.x, c1.z - c0.z) < 0.02 && Math.abs(c1.y - c0.y) < 0.03;
    await page.mouse.move(box.x, box.y); await page.mouse.wheel(0, 600); const cw = await cam(), further = Math.abs(cw.d - c0.d) < 0.03;   // (the wheel: nothing (no zoom, 8d))
    await drag(-30, 20); await page.mouse.move(box.x, box.y); await page.mouse.wheel(50, 0);
    const c2 = await cam(), round = Math.hypot(c2.x - c0.x, c2.z - c0.z) > 1 && Math.abs(c2.y - c0.y) < 0.03 && Math.abs(c2.d - c0.d) < 0.03;
    T.check('the camera: a drag up and down does nothing, nor the wheel (no zoom); left and right (a drag, a sideways scroll) it goes round, its height and distance kept', same && further && round, JSON.stringify({ c0, c1, cw, c2 }));
    // round to behind the car: out beyond the back wall, as far as ever (it never comes closer); the back wall's things stepped aside
    await drag(-180, 0); await drag(-180, 0);
    const c3 = await cam(), back = await page.evaluate(() => ({ hidden: !Garage3D._dbg.WALLS.back.root.visible, front: Garage3D._dbg.WALLS.front.root.visible }));
    T.check('behind the car: the camera out beyond the back wall at the same distance, the back wall\'s things gone from between it and the car', c3.z < -5 && Math.abs(c3.d - c0.d) < 0.03 && Math.abs(c3.y - c0.y) < 0.03 && back.hidden && back.front, JSON.stringify({ c3, back }));
    // a drag held still before the finger lets go: the camera stays where it was dragged (no swing on)
    await page.mouse.move(box.x, box.y); await page.mouse.down(); for (let i = 1; i <= 6; i++) await page.mouse.move(box.x - 25 * i, box.y);
    await page.waitForTimeout(200); await page.mouse.up();
    const yh = await page.evaluate(() => [Garage3D._dbg.user.yaw, (__garage.advance(1), Garage3D._dbg.user.yaw)]);
    T.check('a drag held still, then let go: the camera does not swing on', Math.abs(yh[1] - yh[0]) < 0.01, JSON.stringify(yh));
    await page.evaluate(() => { Garage3D.view(0); __garage.advance(1.5); });
  }

  // 1d. the service by the arms (the near one: the lance's four passes along the near side, the scanner from beside the car, the
  // wrench under the car up on the lift; the far one: the brush and the pad over the bonnet, the lamp under the car), on the LEV S, the
  // FORMULA (low, open) and the KAMEN lorry (tall, wide): every item done, in its order, its cues met (none late), clean, no scratches,
  // the engine mended; the arms in the ring all along, parked after; the lift down, the table never turning
  if (DEL === 1) for (const id of ['levs', 'formula', 'kamen'].filter(id => VSE || id === 'levs' || AVTI.includes(id))) {
    if (id !== 'levs') { await page.evaluate((id) => Garage3D.show(Object.assign({}, Garage3D.cur.spec, { M: Core.MODELS.find(m => m.id === id) })), id); await page.evaluate(() => __garage.advance(0.5)); }
    await page.evaluate(() => { Garage3D._dbg.svcRun(['clean', 'body', 'engine']); }); const r = await run();
    const sv = await page.evaluate(() => { const D = Garage3D._dbg, S = D.svc; return { done: S.done.map(d => d.kind).join(), late: S.log.filter(q => /^late/.test(q[1])).map(q => q[1]), parked: D.fx.parked, info: Garage3D.info, cue: Object.keys(S.cue).length, plans: S.plans, beams: S.fx.beams, oil: S.fx.oil }; });
    T.check(`the service on the ${id.toUpperCase()} by the arms: wash, body, engine in a row (${r.t} s), no cue late; clean, no scratches; the lift up (${r.lift.toFixed(2)} m) and down; the arms in the ring (lowest ${r.low} m), parked after`,
      sv.done === 'clean,body,engine' && !sv.late.length && sv.parked && sv.info.dirt === 0 && sv.info.scr === 0 && sv.info.lift === 0 && r.lift >= 1.3 && r.table === 0 && r.ang === 0 && r.ax <= 2.701 + Math.sin(0.3) * 1.4 && r.az <= 2.081 + Math.cos(0.3) * 1.4 && r.low >= 0.3 && r.t < 60 && !sv.beams.some(Boolean) && !sv.oil,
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

  // 2. a car not bought: it drives in (the button of the next car), the go button buys it; too little money: refused, nothing taken
  if (DEL === 1 && VSE) {
    await page.evaluate(() => { __garage.pickCar('kaze'); }); await run();
    const u = await ui(), cab1 = await page.evaluate(() => __garage.cabinet()[1]);   // (the RENT A CAR maquette's car: the second car not owned after the player's in the garage's order; a newer car may stand between, then the KAZE RS is a plain one)
    T.check('another car: the LEV S drives out, the KAZE RS drives in and stops on the table, its price in coins under its name and on the go button (the RENT A CAR maquette\'s car: its word over its price; any other car: one line, Kupi · price)', u.info.car === 'kaze' && u.name === 'KAZE RS' && Math.abs(u.info.ang) < 0.01 && (cab1 === 'kaze' ? /^Kupi62\.000\s🪙$/ : /^Kupi\s·\s62\.000\s🪙$/).test(u.go), JSON.stringify({ car: u.info.car, go: u.go, cab1 }));
    await page.evaluate(() => __garage.buy());
    const u2 = await ui(), toast = await page.evaluate(() => document.getElementById('g-toast').textContent);
    T.check('too little money for it: refused, the money unchanged', u2.money === '11.500' && !u2.S.cars.kaze.own && /Premalo denarja/.test(toast), toast);
    const m = await tap('rgl:TURBO'), t1 = await page.evaluate(() => document.getElementById('g-toast').textContent);
    T.check('a part of a car not bought tapped: its menu opens as for a car bought, no word to buy the car first (the user 14. 12. 2026)', !!m && m.el === 'turbo' && !/Najprej kupi avto/.test(t1), JSON.stringify(m) + ' ' + t1);
    await page.evaluate(() => __garage.buyMenu()); const u3 = await ui(), t2 = await page.evaluate(() => document.getElementById('g-toast').textContent);
    T.check('its button pressed: nothing bought, the money as it was, a word to buy the car first', u3.money === '11.500' && !u3.S.cars.kaze.own && /Najprej kupi avto/.test(t2), t2);
    await page.evaluate(() => __garage.closeMenu());
  }

  // 3. the veteran's profile: money for any car (the user's wish 9. 11. 2026: the dearest car, every part for it and its paint, up to the
  // next 100.000), cars with parts (their levels from them); buying one
  if (DEL === 1 && VSE) {
    await page.evaluate(() => document.querySelector('#g-modes [data-mode="vet"]').click()); await run();
    const u = await ui(), vt = await page.evaluate(() => { const P = Core.CAREER.car, ids = __garage.ORDER, top = ids.reduce((a, id) => (P[id] || 0) > (P[a] || 0) ? id : a, ids[0]); let parts = 0;
      for (const el in GarageShop.EL) if (el !== 'barva') GarageShop.EL[el].c.forEach((c, t) => c[1].forEach((o, j) => { parts += __garage.price(el, t, j); }));
      const vm = __garage.vetMoney(); return { vm, top, need: (P[top] || 0) + parts + __garage.paintPrice(top), txt: Lang.thou(vm) }; });
    T.check('the veteran: money for the dearest car (' + vt.top + '), every part for it and its paint, up to the next 100.000 (' + vt.txt + '); the KAZE RS (owned) on the table, its parts\' levels (engine 3, tyres 3, brakes 2, aero 3)',
      vt.vm >= vt.need && vt.vm - vt.need < 100000 && vt.vm % 100000 === 0 && u.S.money === vt.vm && u.money === vt.txt && u.S.car === 'kaze' && u.info.car === 'kaze' && u.S.cars.kaze.own && u.info.upg.motor === 3 && u.info.upg.gume === 3 && u.info.upg.zavore === 2 && u.info.upg.aero === 3, JSON.stringify({ vt, money: u.money, car: u.info.car, upg: u.info.upg }));
    await page.evaluate(() => __garage.pickCar('kozorog')); await run();
    await page.evaluate(() => __garage.buy());
    const u2 = await ui();
    T.check('bought: the KOZOROG TC for 140.000 🪙 (the veteran\'s money less 140.000), the go button now chooses it', u2.S.cars.kozorog.own && u2.S.money === vt.vm - 140000 && u2.go === 'Izberi' && u2.info.car === 'kozorog', JSON.stringify({ money: u2.S.money, go: u2.go }));
    // (the head lamps by their plan's last plate (an_zarometi: podaljsek) on a car that draws them as parts of their own (the KOZOROG):
    // the cabinet stays; roka 1 draws the old lamp out of its seat and lays it on the bonnet while the drawer opens (its cell 35 cm out)
    // and roka 2 reaches into it on its podaljšek (pod) for the new one; roka 2 hands it to roka 1 over the car (pass), roka 1 pushes it
    // in (swap) and screws it while roka 2 holds it (fit), the far lamp the same (far); roka 2 takes the old one off the bonnet into its
    // own cell (pod.back: the one it was bought from, a stock one the next cell), the drawer in; the lights tried, KONČANO, ~9 s in all;
    // the yellow ones after them: the LED ones back into their cell; ↺ SERIJSKO: the stock ones out of the drawer, the yellow ones in)
    const LAMP = 'plan,old.out,pod.out,pass,swap,fit,far,pod.back,lights';
    const lampOk = (f) => f.log === LAMP && !!f.lamp && f.lamp.pod > 0 && f.lamp.hood && f.lamp.pass && f.lamp.back && f.lamp.far && f.lamp.hold2 && f.plan.lamp && f.plan.real && f.plan.arm === 0 && f.plan.tool === 'gripper' && f.old === 'real' && f.parked;
    { const pp = await page.evaluate(async () => { __garage.openMenu({ el: 'zarometi', key: 'drw:zarometi' }); for (let i = 0; i < 80 && __garage.partPics.q; i++) await new Promise(r => setTimeout(r, 50));
        const src = [...document.querySelectorAll('#g-menu [data-tile] .pi img.pt')].map(q => q.src), n0 = __garage.partPics.n; __garage.closeMenu(); __garage.openMenu({ el: 'zarometi', key: 'drw:zarometi' });
        const r = { tiles: document.querySelectorAll('#g-menu [data-tile]').length, pics: src.length, diff: new Set(src).size, again: document.querySelectorAll('#g-menu [data-tile] .pi img.pt').length, drawn: __garage.partPics.n - n0, q: __garage.partPics.q }; __garage.closeMenu(); return r; });
      T.check('N12 the lamps\' menu: every tile its own picture drawn from the 3D part (all different; P861: the car\'s own lamps on a kit body its icon), kept (opened again: there at once, none drawn again)', pp.tiles >= 4 && pp.pics >= pp.tiles - 1 && pp.diff === pp.pics && pp.again === pp.pics && pp.drawn === 0 && pp.q === 0, JSON.stringify(pp)); }
    const lampBuy = async (n) => { await page.evaluate((n) => { __garage.openMenu({ el: 'zarometi', key: 'drw:zarometi', sel: n ? __garage.findOpt('zarometi', n) : null }); if (!n) document.querySelector('#g-menu [data-tile="0,-1"]').click(); document.querySelector('#g-menu [data-mact="' + (n ? 'buy' : 'stock') + '"]').click(); }, n);
      const r = await run(), f = await fitOf(), u = await ui(); return { r, f, u: { money: u.S.money, parts: u.S.cars.kozorog.parts } }; };
    const l1 = await lampBuy('LED');
    T.check('the LED head lamps on a car that draws its lamps as parts of their own (the KOZOROG), by their plan\'s last plate (podaljsek): roka 1 the old one out onto the bonnet, the drawer out, roka 2\'s podaljšek into it for the new one, handed to roka 1 over the car, pushed in and screwed while roka 2 holds it, the far lamp the same, the old one into the drawer, the lights tried, KONČANO',
      lampOk(l1.f) && l1.f.plan.drawer && l1.f.lamp.kN === 0 && l1.f.lamp.kO === 1 && /KONČANO/.test(l1.f.chip) && l1.r.t <= 11.2 && !!l1.u.parts.zarometi, JSON.stringify(l1));
    const l2 = await lampBuy('Yellow');
    T.check('the yellow ones out of the same drawer: the LED ones back into their own cell', lampOk(l2.f) && l2.f.lamp.kN === 1 && l2.f.lamp.kO === 0 && l2.r.t <= 11.2, JSON.stringify(l2));
    const l3 = await lampBuy(null);
    T.check('↺ SERIJSKO: the stock ones out of the drawer (the cell next to the yellow ones\'), the yellow ones into their own; no lamp on the car\'s parts any more',
      lampOk(l3.f) && l3.f.lamp.kO === 1 && l3.f.lamp.kN === 2 && /serijsko/i.test(l3.f.chip) && l3.r.t <= 11.2 && !l3.u.parts.zarometi, JSON.stringify(l3));
    // (P861, možnost A: predal z lučmi = pladenj iz predala s 4 vrstami dela, brez zavihkov: serijska »✓ imaš«, tri za nakup s sliko,
    // imenom in ceno; že kupljeni (LED, Rally zgoraj) »✓ imaš«; Xenon: kupljen s kovanci, nameščen, shranjen pri tem avtu, ne pri drugih)
    { const d4 = () => page.waitForFunction(() => document.getElementById('g-menu').classList.contains('on'), null, { timeout: 3000 }).catch(() => {}).then(() => page.evaluate(() => { const m = document.getElementById('g-menu'); return { d4: m.classList.contains('d4'), bot: m.classList.contains('bot'), on: m.classList.contains('on'), tabs: m.querySelectorAll('.g-mt button').length,
        tiles: [...m.querySelectorAll('.g-tl')].map(b => ({ n: b.querySelector('b').textContent, p: b.querySelector('i').textContent.replace(/\u00a0/g, ' ').trim(), sel: b.classList.contains('sel'), fit: b.classList.contains('fit'), pic: !!b.querySelector('.pi').firstChild })),
        buy: m.querySelector('.buy').textContent.replace(/\u00a0/g, ' '), tr: getComputedStyle(m).transitionDuration }; }));   // (its 'on' a frame after it opens: waited for, not read too soon)
      const names = async (el) => { await page.evaluate((el) => __garage.openMenu({ el, key: 'drw:' + el }), el); const r = await d4(); await page.evaluate(() => __garage.closeMenu()); return r.tiles.map(q => q.n + ' ' + q.p).join('|'); };
      const others = [await names('luc_pod_avtom'), await names('zadnje_luci'), await names('zmigavci')];
      await page.evaluate(() => __garage.openMenu({ el: 'zarometi', key: 'drw:zarometi' })); const a = await d4(), u0 = await ui();
      await page.evaluate(() => document.querySelector('#g-menu [data-d4="1"]').click()); const b = await d4();
      await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); const r = await run(), u1 = await ui();
      await page.evaluate(() => __garage.openMenu({ el: 'zarometi', key: 'drw:zarometi' })); const c = await d4(); await page.evaluate(() => __garage.closeMenu());
      const [innerW, innerH] = await page.evaluate(() => [innerWidth, innerHeight]), xe = await page.evaluate(() => __garage.findOpt('zarometi', 'Bi-LED')), got = u1.S.cars.kozorog.parts.zarometi;
      T.check('P861 the head lamps\' drawer: a tray of four kinds, no tabs (Halogen ✓ imaš and fitted, Xenon 4.000, LED and Rally bought above: ✓ imaš), each with a picture; Xenon chosen: KUPI IN NAMESTI · 4.000; bought with the coins, fitted, kept with this car only; the tray out in 0,35 s (upright: at the foot, no tray, the user 18. 12.: »menu naj se vedno odpira spodaj«)',
        a.on && a.tabs === 0 && a.tiles.length === 4 && a.tiles.map(q => q.n).join() === 'Halogen,Xenon,LED,Rally' && /imaš/i.test(a.tiles[0].p) && a.tiles[0].sel && a.tiles[0].fit && /^4\.000/.test(a.tiles[1].p) && /imaš/i.test(a.tiles[2].p) && /imaš/i.test(a.tiles[3].p) && a.tiles.every(q => q.pic)
        && (a.d4 ? /0\.35s/.test(a.tr) : a.bot) && b.tiles[1].sel && !b.tiles[0].sel && /KUPI IN NAMESTI · 4\.000/.test(b.buy) && u0.S.money - u1.S.money === 4000 && !!got && got[0] === xe[0] && got[1] === xe[1] && /KONČANO/.test((await fitOf()).chip)
        && c.tiles[1].fit && /imaš/i.test(c.tiles[1].p) && /NAMEŠČENO/.test(c.buy) && Object.keys(u1.S.cars).every(id => id === 'kozorog' || !(u1.S.cars[id].parts || {}).zarometi), JSON.stringify({ a, b: b.buy, c: c.tiles[1], paid: u0.S.money - u1.S.money, got, t: r.t }));
      T.check('P861 the other three drawers: four kinds each, the car\'s own first (✓ imaš), three to buy by their prices',
        /^Brez ✓ imaš\|Enobarvna 2\.000[^|]*\|Barvna RGB 4\.000[^|]*\|Tekoča mavrica 6\.000/i.test(others[0]) && /^Žarnice ✓ imaš\|LED 3\.000[^|]*\|LED-trak 6\.000[^|]*\|OLED 9\.000/i.test(others[1]) && /^Oranžne žarnice ✓ imaš\|Prozorni 1\.500[^|]*\|LED 3\.000[^|]*\|Tekoči 5\.000/i.test(others[2]), JSON.stringify(others)); }
    // (the grille by the head lamps' template (podaljšek): the old one out onto the bonnet, the new one out of the drawer on roka 2's
    // podaljšek, handed over, pushed in and screwed; no far one (the grille: one part), no lights; or, on a car that does not draw it as
    // a part of its own, as before (the drawer, the trolley))
    { await page.evaluate(() => { __garage.openMenu({ el: 'maska', key: 'drw:maska', sel: ['Mesh', 'Honeycomb', 'Carbon', 'Chrome'].map(n => __garage.findOpt('maska', n)).find(Boolean) || null }); const b = document.querySelector('#g-menu [data-mact="buy"]'); if (b) b.click(); });
      const r = await run(), f = await fitOf(), u = await ui();
      T.check('the grille on the KOZOROG by the head lamps\' template (podaljšek: old one out, the new one from the drawer on roka 2, pushed in and screwed, the old one into the drawer; no far one, no lights) or as before; bought, KONČANO',
        (/^plan,old\.out,pod\.out,pass,swap,fit,pod\.back$/.test(f.log) && !!f.lamp && !f.lamp.far && r.t <= 12 || /cart\.in/.test(f.log) && r.t <= 20) && /KONČANO/.test(f.chip) && f.parked && !!u.S.cars.kozorog.parts.maska, JSON.stringify({ r, log: f.log, lamp: f.lamp })); }
    // (zadnje luči po skupnem pravilu (predloga žarometov, TAIL v garage3d.js): roka 1 stari na pokrov prtljažnika, roka 2 s podaljškom
    // novega iz predala, roka 1 ga potisne in privije, stari v predal; preizkus: rdeč utrip; ali kot prej (predal, voziček); KONČANO)
    { await page.evaluate(() => { __garage.openMenu({ el: 'zadnje_luci', key: 'drw:zadnje_luci', sel: ['Smoked', 'Clear', 'Round', 'LED strip'].map(n => __garage.findOpt('zadnje_luci', n)).find(Boolean) || null }); const b = document.querySelector('#g-menu [data-mact="buy"]'); if (b) b.click(); });
      const r = await run(), f = await fitOf(), u = await ui();
      T.check('zadnje luči na KOZOROGU po skupnem pravilu (roka 1 stari ven, roka 2 novi iz predala, stari nazaj v predal, rdeč utrip) ali kot prej; kupljeno, KONČANO',
        (/^plan,old\.out,pod\.out,pass,swap,fit,(far,)?pod\.back,lights$/.test(f.log) && !!f.lamp && f.lamp.pod > 0 && f.lamp.back && r.t <= 13 || /cart\.in/.test(f.log) && r.t <= 20) && /KONČANO/.test(f.chip) && f.parked && !!u.S.cars.kozorog.parts.zadnje_luci, JSON.stringify({ r, log: f.log, lamp: f.lamp, chip: f.chip })); }
    // (luč pod avtom po skupnem pravilu (GLW v garage3d.js): roka 1 stari trak izpod praga na pokrov, roka 2 novega iz predala, privit pod
    // prag, tudi na drugi strani; stari v predal; preizkus: sij pod avtom utripne; avto, ki sija ne riše: kot prej (predal, voziček); KONČANO)
    { await page.evaluate(() => { __garage.openMenu({ el: 'luc_pod_avtom', key: 'drw:luc_pod_avtom', sel: __garage.findOpt('luc_pod_avtom', 'Blue') }); const b = document.querySelector('#g-menu [data-mact="buy"]'); if (b) b.click(); });
      const r = await run(), f = await fitOf(), u = await ui();
      T.check('luč pod avtom na KOZOROGU po skupnem pravilu (roka 1 stari trak ven, roka 2 novi iz predala, privit pod prag na obeh straneh, stari v predal, sij utripne) ali kot prej; kupljeno, KONČANO',
        (/^plan,old\.out,pod\.out,pass,swap,fit,far,pod\.back,lights$/.test(f.log) && !!f.lamp && f.lamp.pod > 0 && f.lamp.back && r.t <= 12 || /cart\.in/.test(f.log) && r.t <= 25) && /KONČANO/.test(f.chip) && f.parked && !!u.S.cars.kozorog.parts.luc_pod_avtom, JSON.stringify({ r, log: f.log, lamp: f.lamp, chip: f.chip })); }
    // (zavorne čeljusti po skupnem pravilu (POD_EL, calPart v garage3d.js): roka 1 staro čeljust iz platišča na pokrov, roka 2 novo iz
    // predala (bolj položno, predal je daleč), privita v platišče, tudi na drugi strani; stara v predal; avto brez čeljusti: voziček; KONČANO)
    { await page.evaluate(() => { __garage.openMenu({ el: 'celjusti', key: 'drw:celjusti', sel: __garage.findOpt('celjusti', 'Red') }); const b = document.querySelector('#g-menu [data-mact="buy"]'); if (b) b.click(); });
      const r = await run(), f = await fitOf(), u = await ui();
      T.check('čeljusti na KOZOROGU po skupnem pravilu (roka 1 stare ven, roka 2 nove iz predala, privite na obeh straneh, stare v predal) ali kot prej; kupljeno, KONČANO',
        (/^plan,old\.out,pod\.out,pass,swap,fit,(far,)?pod\.back$/.test(f.log) && !!f.lamp && f.lamp.pod > 0 && f.lamp.back && r.t <= 13 || /cart\.in/.test(f.log) && r.t <= 25) && /KONČANO/.test(f.chip) && f.parked && !!u.S.cars.kozorog.parts.celjusti, JSON.stringify({ r, log: f.log, lamp: f.lamp, chip: f.chip })); }
    // (nalepke po skupnem pravilu (POD_EL, stkPart v garage3d.js): roka 1 odlepi stari list (nalepke se olupijo), roka 2 prinese nov list iz
    // predala in ga pritisne tja, kjer so nalepke (plameni iz predala so na pokrovu: list leži ravno, kamera od zgoraj; nalepke na boku: list
    // pokonci), nove se razlijejo od lista naprej; stari list v predal; avto brez nalepk na vidnem mestu: kot prej)
    { await page.evaluate(() => { __garage.openMenu({ el: 'nalepke', key: 'drw:nalepke', sel: __garage.findOpt('nalepke', 'Flames') }); const b = document.querySelector('#g-menu [data-mact="buy"]'); if (b) b.click(); });
      const r = await run(), f = await fitOf(), u = await ui();
      T.check('nalepke na KOZOROGU po skupnem pravilu (roka 1 stari list ven, roka 2 nov iz predala, pritisnjen na pokrov, stari v predal) ali kot prej; kupljeno, KONČANO',
        (/^plan,old\.out,pod\.out,pass,swap,fit,pod\.back$/.test(f.log) && !!f.lamp && f.lamp.pod > 0 && f.lamp.back && r.t <= 13 || /cart\.in/.test(f.log) && r.t <= 25) && /KONČANO/.test(f.chip) && f.parked && !!u.S.cars.kozorog.parts.nalepke, JSON.stringify({ r, log: f.log, lamp: f.lamp, chip: f.chip })); }
    // (zavorni diski po skupnem pravilu (POD_EL, brkPart v garage3d.js): roka 1 sname stari disk s prednjega kolesa, roka 2 prinese
    // novega iz predala in ga natakne; stari v predal (serijski nima svojega predalčka: najbližji, ki ga roka 2 doseže); KONČANO)
    { await page.evaluate(() => { __garage.openMenu({ el: 'zavore', key: 'drw:zavore', sel: __garage.findOpt('zavore', 'Racing discs') }); const b = document.querySelector('#g-menu [data-mact="buy"]'); if (b) b.click(); });
      const r = await run(), f = await fitOf(), u = await ui();
      T.check('zavorni diski na KOZOROGU po skupnem pravilu (roka 1 stari disk ven, roka 2 nov iz predala na kolo, stari v predal) ali kot prej; kupljeno, KONČANO',
        (/^plan,old\.out,pod\.out,pass,swap,fit,(far,)?pod\.back$/.test(f.log) && !!f.lamp && f.lamp.pod > 0 && f.lamp.back && r.t <= 13 || /cart\.in/.test(f.log) && r.t <= 25) && /KONČANO/.test(f.chip) && f.parked && !!u.S.cars.kozorog.parts.zavore, JSON.stringify({ r, log: f.log, lamp: f.lamp, chip: f.chip })); }
    // (the turbo by its plan's plate (an_turbo) on a car built from the kit (the KOZOROG): roka 1's gripper lifts the bonnet onto its prop
    // while roka 2 takes the turbo from the regal, sets it down onto the engine, does its four screws with the key and its two hoses; roka 1
    // shuts the bonnet over it, the engine revved: MOČ; the show ~6 s to the bonnet down by the plate)
    const tm0 = (await ui()).S.money;
    await page.evaluate(() => { __garage.openMenu({ el: 'turbo', key: 'rgl:TURBO', sel: __garage.findOpt('turbo', 'Turbo') }); document.querySelector('#g-menu [data-mact="buy"]').click(); });
    const tr = await run(), tf = await fitOf(), tu = await ui();
    T.check('the turbo on the KOZOROG (a kit car), by its plan\'s plate: roka 1 lifts the bonnet (its gripper on the edge) onto its prop, roka 2 brings the turbo from the regal onto the engine, its screws, its hoses, roka 1 shuts the bonnet, the engine revved (MOČ); paid, the engine\'s level 1, the table still',
      tf.log === 'plan,bonnet.grip,grab,bonnet.up,swap,screws,hoses,bonnet.close,bonnet.down,revs' && tf.plan.regal && tf.plan.lg === true && /MOČ/.test(tf.chip) && tm0 - tu.S.money > 0 && tu.info.upg.motor === 1 && !!tu.S.cars.kozorog.parts.turbo && tr.table === 0 && tr.t <= 12.5, JSON.stringify({ tf, t: tr.t, upg: tu.info.upg }));
    // (the rest of the bay's parts by the turbo's template (point 3): the air filter and the light battery from the regal, the same way:
    // the bonnet up, the part onto the engine, its screws, its hose or cables, the bonnet down, the engine revved)
    for (const [key, el, en] of [['rgl:AIR FILTER', 'filter_zraka', 'Air filter'], ['rgl:LIGHT BATTERY', 'akumulator', 'Light battery']]) {
      await page.evaluate(([key, el, en]) => { __garage.openMenu({ el, key, sel: __garage.findOpt(el, en) }); document.querySelector('#g-menu [data-mact="buy"]').click(); }, [key, el, en]);
      const br = await run(), bf = await fitOf(), bu = await ui();
      T.check(`the ${el} on the KOZOROG by the turbo's template: the bonnet up, the part from the regal onto the engine, its screws, its hose(s), the bonnet down, the revs`,
        /^plan,(bonnet\.grip,)?grab,bonnet\.up,swap,screws,hoses,(bonnet\.close,)?bonnet\.down,revs$/.test(bf.log) && bf.plan.regal && bf.plan.lid && !!bu.S.cars.kozorog.parts[el] && br.table === 0 && br.t <= 12.5, JSON.stringify({ bf, t: br.t }));
    }
    // (a turbo not on the regal (another of its options) by the same plate: roka 1 lifts the bonnet, roka 2 takes it off the trolley)
    { await page.evaluate(() => { const E = GarageShop.EL.turbo, R = Object.values(__garage.REGAL).filter(q => q[0] === 'turbo').map(q => q[1]); let sel = null;
        for (let t = 0; t < 4 && !sel; t++) E.c[t][1].forEach((q, j) => { if (!sel && !R.includes(q[0][1]) && !(t === 0 && j === 0)) sel = [t, j]; });
        __garage.openMenu({ el: 'turbo', key: null, sel }); document.querySelector('#g-menu [data-mact="buy"]').click(); });
      const r = await run(), f = await fitOf();
      T.check('a turbo off the trolley (not on the regal) by the same plate: roka 1 lifts the bonnet, roka 2 brings it, its screws, its hoses, the bonnet down by roka 1, the revs',
        /^plan,cart\.in,bonnet\.grip,(bonnet\.up,cart\.parked|cart\.parked,bonnet\.up),grab,swap,screws,hoses,bonnet\.close,bonnet\.down,(cart\.out,)?revs$/.test(f.log) && !f.plan.regal && f.plan.arm === 1 && f.plan.lg === true && r.table === 0 && r.t <= 14, JSON.stringify({ log: f.log, plan: f.plan, t: r.t })); }
  }

  // 4. the menus on the muscle car: a part of the regal tapped (the turbo): its menu with four tabs (the categories, their prices), four
  // tiles (its option chosen: blue), at the bottom (the turbo is high on the regal: at the top the menu would cover it); in the picture
  // the turbo blue, the new parts seen through on the car (the engine's level would change); another tab, a dearer turbo bought: paid,
  // the engine's level up, its show; ↺ SERIJSKO back to the stock one (free); the tyres on offer; the aero kits' menu (RACE locked till
  // SPORT is fitted); a tap on nothing closes the menu (its marks gone); the cabinet's three cars (a maquette tapped: its car in)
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
    T.check('the fuel cap on the regal (in the horn\'s place: the game has no horn): its menu, the game\'s 16 (4 tabs, 4 tiles; the anodised red one chosen)', mz && mz.el === 'zamasek' && dz.tabs.length === 4
      && dz.tiles.length === 4 && dz.tiles.filter(t => t.sel).length === 1 && dz.tiles[2].sel && dz.tiles[2].n === 'Eloksiran rdeč' && dz.tabs[1][2], JSON.stringify({ mz, dz }));
    const m = await tap('rgl:TURBO'), d = await menuDom(), mk = await page.evaluate(() => ({ marks: Garage3D._dbg.marks, ghost: Garage3D.ghosted, dim: Garage3D._dbg.dim }));
    T.check('the turbo tapped: its menu (4 tabs: name and prices, its own tab chosen; 4 tiles, Turbo · 2.500 🪙 blue), at the bottom; the turbo marked blue in the picture, the rest of the garage darkened, the engine\'s new parts seen through on the car',
      m && m.el === 'turbo' && d.on && d.bot && d.tabs.length === 4 && d.tabs[1][2] && d.tabs[0][1] === '500–1.600 🪙' && d.tiles.length === 4 && d.tiles.filter(t => t.sel).length === 1 && d.tiles[1].sel && d.tiles[1].n === 'Turbo' && d.tiles[1].p === '2.500 🪙'
      && /KUPI IN NAMESTI · 2\.500 🪙/.test(d.buy) && d.can && !d.stock && mk.marks >= 3 && mk.ghost === 'motor' && mk.dim, JSON.stringify({ m, d, mk }));
    const m0 = (await ui()).S.money;
    await page.evaluate(() => { document.querySelector('#g-menu [data-tab="3"]').click(); document.querySelector('#g-menu [data-tile="3,3"]').click(); });
    const d2 = await menuDom();
    T.check('another tab (DVOJNI TURBO): its four tiles, the last one chosen (12.000 🪙)', d2.tabs[3][2] && d2.tiles[3].sel && /12\.000 🪙/.test(d2.buy), JSON.stringify(d2));
    await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); const r = await run();
    const u = await ui(), mk2 = await page.evaluate(() => ({ marks: Garage3D._dbg.marks, ghost: Garage3D.ghosted, menu: !!__garage.menu, dim: Garage3D._dbg.dim }));
    T.check('bought and fitted: 12.000 🪙 paid, the menu closed (no marks, nothing seen through), the engine\'s level 3 (twin turbo +25 %, the dual exhaust +1,5 %), its show played (its parts on the car), the table still',
      m0 - u.S.money === 12000 && !mk2.menu && mk2.marks === 0 && !mk2.ghost && !mk2.dim && u.info.upg.motor === 3 && u.info.parts.motor >= 6 && r.table === 0 && r.ang === 0 && JSON.stringify(u.S.cars.muscle.parts.turbo) === '[3,3]', JSON.stringify({ paid: m0 - u.S.money, upg: u.info.upg, parts: u.info.parts, mk2 }));
    const ch = await page.evaluate(() => ({ c: __garage.chip, kw: Core.MODELS.find(m => m.id === 'muscle').kw, html: document.getElementById('g-chip').innerHTML }));
    T.check('its chip over the car: MOČ with the bolt before it, both numbers with their unit (stock kW → kW with the twin turbo, +25 %)', ch.c && ch.c.small === 'MOČ' && ch.c.icon === 'power' && /<small><i><svg/.test(ch.html)
      && ch.c.big === Math.round(ch.kw) + ' kW → ' + Math.round(ch.kw * 1.25) + ' kW', JSON.stringify(ch));
    const f0 = await fitOf();
    T.check('the twin turbo (on neither the regal nor in a drawer: sklop 8) came on the trolley: the near arm\'s gripper put it on at the bonnet, the old one onto the trolley and off with it; the engine\'s show at the end (MOČ, no KONČANO); the arms parked',
      f0.log === 'plan,cart.in,cart.parked,grab,swap,put,cart.out' && !f0.plan.regal && !f0.plan.drawer && f0.plan.arm === 0 && f0.plan.tool === 'gripper' && f0.plan.side === 1 && f0.plan.el === 'turbo' && f0.put === 'cart' && f0.cart && !f0.cart.on && f0.cart.load === 0 && f0.parked && /MOČ/.test(f0.chip) && !/KONČANO/.test(f0.chip), JSON.stringify(f0));
    await tap('rgl:TURBO'); await page.evaluate(() => { document.querySelector('#g-menu [data-tab="3"]').click(); document.querySelector('#g-menu [data-tile="3,3"]').click(); }); const d3 = await menuDom();
    T.check('the turbo again (the regal\'s turbo chosen; on the twin turbo\'s tab): the fitted option ticked, chosen: FITTED, nothing to buy; ↺ SERIJSKO offered', d3.tiles[3].fit && d3.tiles[3].sel && !d3.can && /NAMEŠČENO/.test(d3.buy) && d3.stock, JSON.stringify(d3));
    await page.evaluate(() => document.querySelector('#g-menu [data-mact="stock"]').click()); await run();
    const u2 = await ui();
    T.check('↺ SERIJSKO: the stock turbo back, free; the engine\'s level 0 again (the exhaust alone +1,5 %)', u2.S.money === u.S.money && !u2.S.cars.muscle.parts.turbo && u2.info.upg.motor === 0, JSON.stringify({ money: u2.S.money, upg: u2.info.upg }));
    // the tyres on the regal: on offer (the old price struck out), the PREMIUM tab's prices with the offer; bought: the car up on the lift
    { const c0 = await page.evaluate(() => Garage3D.camera.position.toArray()); await tap('rgl:SNOW'); for (let i = 0; i < 8; i++) await page.evaluate(() => __garage.advance(0.25));
      const s7 = await page.evaluate(c0 => ({ mv: Garage3D.camera.position.distanceTo(new THREE.Vector3(...c0)), car: !!(Garage3D._dbg.dimOnly && Garage3D._dbg.dimOnly.q), out: Garage3D._dbg.wheelsOut, menu: __garage.menu && __garage.menu.el }), c0);
      T.check('#1766 7: the tyres tapped on the regal: their menu, the camera where it was, the car not lit, the wheels not out (only the shelf\'s things lit in the veil, as on main)',
        s7.menu === 'gume' && s7.mv < 0.02 && !s7.car && s7.out.every(v => v < 0.01), JSON.stringify(s7));
      await page.evaluate(() => __garage.closeMenu()); await run(); }
    // (#1766 15: a part's preview on the car (the wide body): its shapes lit over it in light blue, pulsing, gone with the menu)
    { const p0 = await page.evaluate(() => { __garage.openMenu({ el: 'aero', key: 'drw:aero', sel: __garage.findOpt('aero', 'Wide body') }); return Garage3D.previewing; }); await run();
      const p1 = await page.evaluate(() => Garage3D.pvLit); await page.evaluate(() => __garage.closeMenu()); await run(); const p2 = await page.evaluate(() => ({ l: Garage3D.pvLit, pv: Garage3D.previewing }));
      T.check('#1766 15: the wide body previewed: lit on the car (pulsing, then in its own look); the menu shut: the light and the preview gone', p0 && p1.n > 0 && p1.t > 0 && p2.l.n === 0 && !p2.pv, JSON.stringify({ p0, p1, p2 })); }
    await tap('rgl:SNOW'); const d4 = await menuDom();
    T.check('the tyres: the regal\'s on offer (Gorske 640 🪙 -> 510 🪙, Snežne 800 🪙 -> 640 🪙, struck out), the PREMIUM tab 400–640 🪙', d4.tabs[1][2] && d4.tabs[1][1] === '400–640 🪙' && d4.tiles[2].old && /510 🪙/.test(d4.tiles[2].p) && d4.tiles[3].old && /640 🪙/.test(d4.tiles[3].p) && d4.tiles[3].sel && /640 🪙/.test(d4.buy), JSON.stringify(d4));
    await tap('rgl:TRACK SLICK'); const d5 = await menuDom();
    await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); const r2 = await run();
    const u3 = await ui();
    T.check('the track slicks (on offer: 1.600 🪙 -> 1.300 🪙) bought: the tyres\' level 3 (DIRKALNE, from PREMIUM), the car up on the lift (>= 0.4 m) and down, the table still', d5.tabs[3][2] && d5.tabs[3][1] === '1.300–6.000 🪙' && d5.tiles[0].old && u2.S.money - u3.S.money === 1300 && u3.info.upg.gume === 3 && r2.lift >= 0.4 && u3.info.lift === 0 && r2.table === 0, JSON.stringify({ paid: u2.S.money - u3.S.money, upg: u3.info.upg, r2, d5 }));
    // the arms at the work by the tyres' plate (an_gume; all four wheels): the bridge turns to each wheel in turn; arm 1 (the bridge's
    // + half) takes the old tyre off and puts it into the regal's place just emptied, arm 2 (the − half) takes the new one from the regal
    // and fits it; the rear wheels (the VIHAR draws them with its body) the same; KONČANO, the arms parked, within 13 s. The gravel tyres
    // (not on the regal) come on two trolleys, one to each side; the slicks again: the car's own (tvoj), NAMESTI, free, off the regal again
    const f1 = await fitOf();
    T.check('the slicks on all four wheels by the plate (' + r2.t + ' s): the bridge to each wheel; arm 1 the old tyre off and into the regal\'s place just emptied, arm 2 the new one from the regal onto the wheel, four times; no trolley; KONČANO; the arms parked after',
      /^plan,/.test(f1.log) && /,done$/.test(f1.log) && f1.plan.regal && f1.plan.n === 4 && f1.plan.arm === 1 && f1.plan.tool === 'reach' && f1.plan.side === 1 && f1.jobs === '0+1:regal:swap,0+1:regal:swap:virt,0+1:regal:swap,0+1:regal:swap:virt'
      && f1.rgl === 0 && f1.swaps === 4 && f1.offs === 4 && f1.puts === 'regal,regal,regal,regal' && f1.ret === 4 && (!f1.cart || !f1.cart.on) && !f1.stay && f1.parked && /KONČANO/.test(f1.chip) && r2.t <= 13, JSON.stringify(f1));
    // (this one with PRESKOČI: the steps' bar under the picture once its first step runs; a tap on PRESKOČI and the show at its end at once, the same end (below))
    const bar = () => page.evaluate(() => { const e = document.getElementById('g-steps'); return { on: e.classList.contains('on'), l: e.querySelector('.l').textContent, d: e.querySelectorAll('.d i').length }; });
    await page.evaluate(() => { __garage.openMenu({ el: 'gume', key: null, sel: __garage.findOpt('gume', 'Gravel') }); document.querySelector('#g-menu [data-mact="buy"]').click(); __garage.advance(4); });
    const sb0 = await bar(); await page.evaluate(() => document.querySelector('#g-steps .sk').click()); const sr = await run(), sb1 = await bar();
    T.check('the steps\' bar during a fit (' + JSON.stringify(sb0) + '); PRESKOČI: the rest of the show in ' + sr.t + ' s, the bar gone after', sb0.on && sb0.l.length > 2 && sb0.d >= 1 && sr.t <= 4 && !sb1.on, JSON.stringify({ sb0, sr, sb1 }));
    const f2 = await fitOf(), u5 = await ui(), pg = await page.evaluate(() => __garage.price('gume', 1, 1));
    T.check('the gravel tyres bought (' + pg + ' 🪙): on two trolleys, one to each side; the near arm\'s gripper and the far one\'s reach put them on all four wheels, the old ones onto the trolleys and off with them; the arms parked',
      /^plan,/.test(f2.log) && /,done,cart\.out,cart\.out$/.test(f2.log) && !f2.plan.regal && f2.plan.n === 4 && f2.plan.arm === 0 && f2.plan.tool === 'gripper' && f2.plan.side === 1 && f2.jobs === '1:cart:off,1:cart:press:virt,0:cart:off,0:cart:press:virt'
      && f2.swaps === 4 && f2.offs === 2 && f2.puts === 'cart,cart,cart,cart' && f2.cart && !f2.cart.on && f2.cart.load === 0 && f2.cartB && !f2.cartB.on && f2.cartB.load === 0 && f2.parked
      && u3.S.money - u5.S.money === pg && u5.S.cars.muscle.parts.gume.join() === '1,1', JSON.stringify({ f2, paid: u3.S.money - u5.S.money }));
    await page.evaluate(() => __garage.openMenu({ el: 'gume', key: null, sel: __garage.findOpt('gume', 'Track Slick') })); const d6 = await menuDom();
    await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); await run(); const f3 = await fitOf(), u6 = await ui();
    T.check('the slicks again: the car\'s own (tvoj), NAMESTI, free; off the regal again, the tyres\' level 3', d6.tiles[0].p === 'tvoj' && d6.buy === 'NAMESTI' && d6.can && u6.S.money === u5.S.money && /^plan,/.test(f3.log) && f3.plan.regal && f3.swaps === 4 && f3.puts === 'regal,regal,regal,regal' && u6.info.upg.gume === 3,
      JSON.stringify({ d6: { buy: d6.buy, t0: d6.tiles[0] }, f3, paid: u5.S.money - u6.S.money }));
    // the rims by their plate (an_platisca; all four wheels, the tyres stay): arm 1 grips each wheel and pulls it off its hub, lays it on
    // the floor and pulls the old rim out of the tyre; arm 2 brings the gold rim from the regal and presses it into the tyre while arm 1
    // carries the old one to the regal's place just emptied; arm 2 puts the wheel back on and tightens its 5 nuts; KONČANO, the arms parked
    const ur0 = await ui(), pr = await page.evaluate(() => __garage.price('platisca', 2, 1));
    await page.evaluate(() => { __garage.openMenu({ el: 'platisca', key: 'rgl:GOLD 5-SPOKE', sel: __garage.findOpt('platisca', 'Gold, 5 spokes') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rr = await run();
    const fr = await fitOf(), ur1 = await ui(), nOf = (k) => fr.log.split(',').filter(s => s === k).length, rwhy = await page.evaluate(() => Garage3D._dbg.FIT.why);
    T.check('the gold rims off the regal by the plate (' + rr.t + ' s): arm 1 each wheel off its hub, onto the floor, the old rim out of the tyre and onto the regal; arm 2 the new rim into the tyre, the wheel back on, 5 nuts; four times; the tyres stay; KONČANO; the arms parked',
      /^plan,/.test(fr.log) && /,done$/.test(fr.log) && !rwhy && fr.plan.regal && fr.plan.n === 4 && /^0\+1:regal:rim(:virt)?(,0\+1:regal:rim(:virt)?){3}$/.test(fr.jobs)
      && nOf('off') === 4 && nOf('lay') === 4 && nOf('press') === 4 && nOf('swap') === 4 && nOf('nuts') === 4 && fr.puts === 'regal,regal,regal,regal' && !fr.stay && fr.parked && /KONČANO/.test(fr.chip) && rr.t <= 13
      && ur0.S.money - ur1.S.money === pr && ur1.S.cars.muscle.parts.platisca.join() === '2,1' && ur1.S.cars.muscle.parts.gume.join() === ur0.S.cars.muscle.parts.gume.join(), JSON.stringify({ fr, rwhy, rr, paid: ur0.S.money - ur1.S.money, pr }));
    // the wing by its plan's plate (krilo): the GT wing off the regal onto the bare lid: the far arm's reach brings it, the near one's
    // gripper takes the two caps off the lid, the wing stands 12 cm over it, snaps on (no old part: nothing back onto the regal), its aero
    // level's parts on with it (no show of the level after), the look from behind, KONČANO, the wind tunnel's smoke over it: within 13 s (11 s without the smoke); SERIJSKO: off
    // again by the trolley (the aero level 0 again)
    const uw0 = await ui(), wn = () => page.evaluate(() => Garage3D._dbg.WIND.n), wn0 = await wn();
    await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: 'rgl:GT WING', sel: __garage.findOpt('krilo', 'GT wing') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rw = await run();
    const fw = await fitOf(), uw1 = await ui(), wn1 = await wn();
    T.check('the GT wing off the regal onto the bare lid: two caps off it, the snap, no old part back, the aero level with it, KONČANO (' + rw.t + ' s: within 13); the arms parked',
      fw.log === 'plan,grab,snap,swap' && fw.plan.regal && fw.plan.arm === 1 && fw.plan.el === 'krilo' && fw.plan.caps === 2 && !fw.plan.hop && fw.old === 'none' && !fw.stay && fw.parked && /KONČANO/.test(fw.chip) && rw.t <= 13
      && uw1.info.upg.aero > uw0.info.upg.aero && uw1.info.parts.aero > 0 && uw0.S.money > uw1.S.money, JSON.stringify({ fw, rw, upg: uw1.info.upg, parts: uw1.info.parts }));
    await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: 'rgl:GT WING', sel: null }); document.querySelector('#g-menu [data-mact="stock"]').click(); }); await run();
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
    // (N13, 15. 12.: a tap on the car's body opens no paint menu; the paint has none, its own call opens nothing either; N24, 16. 12.: the paint show is back, by a colour circle)
    const mb = await page.evaluate(async () => { const fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); __garage.closeMenu(); const b = Garage3D.box('car'), c0 = __garage.S.cars[__garage.S.car].color; __garage.onTap(b.x + b.w / 2, b.y + b.h * 0.35); await fr(); const m = __garage.menu && __garage.menu.el; __garage.closeMenu(); __garage.openMenu({ el: 'barva', color: 5, key: 'col5', sel: [0, 0] }); await fr(); const m2 = __garage.menu && __garage.menu.el; __garage.closeMenu(); return { m, m2, cols: document.querySelectorAll('#g-menu [data-col], #g-menu [data-sc], #g-menu [data-num]').length, tag: !!document.getElementById('g-tag'), same: __garage.S.cars[__garage.S.car].color === c0, paint: typeof Garage3D.paint, doPaint: typeof __garage.doPaint }; });
    T.check('N13: a tap on the car\'s body: no paint menu (nor by its own call), no colour cards, stripes\' row or number in the menu, the car\'s colour kept; N24: the paint show and its entry there again', mb.m !== 'barva' && mb.m2 == null && mb.cols === 0 && !mb.tag && mb.same && mb.paint === 'function' && mb.doPaint === 'function', JSON.stringify(mb));
    await page.evaluate(() => __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', 'Race') })); const dR = await menuDom();
    T.check('the aero kits\' menu on its RACING tab: its tiles locked (nothing to buy)', dR.tabs[2][2] && !dR.can && /ZAKLENJENO/.test(dR.buy), JSON.stringify(dR));
    await page.evaluate(() => { __garage.closeMenu(); __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', 'Sport') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const ra = await run();
    const u4 = await ui(), fa = await fitOf(), pa = await page.evaluate(() => Garage3D._dbg.FIT.log.filter(q => q.step === 'plan').map(q => ({ el: q.el, exact: !!q.exact, real: !!q.real, hop: q.hop || 0, caps: q.caps || 0 })));
    const cpb = await page.evaluate(() => { const C = Garage3D._dbg.CART, a = C.root.children[0].geometry.attributes.color, n = a.itemSize, [v0, v1] = C.pv, o = { b: !!C.b2, yl: 0, cy: 0, nv: 0 };
      for (let v = v0; v < v1; v++) { const r = a.array[v * n], g = a.array[v * n + 1], bl = a.array[v * n + 2]; if (r > 0.8 && g > 0.6 && bl < 0.2) o.yl++; else if (g > 1.2) o.cy++; else if (r < 0.15 && bl > 0.2 && bl < 0.3) o.nv++; } return o; });
    T.check('the aero kit\'s trolley in its own paint (the plate an_aero, colour b: yellow, its band dark blue)', cpb.b && cpb.yl > 0 && cpb.nv > 0 && !cpb.cy, JSON.stringify(cpb));
    T.check('the SPORT kit bought (2.600 🪙): the aero level from it', uw2.S.money - u4.S.money === 2600 && u4.info.upg.aero === 2, JSON.stringify({ paid: uw2.S.money - u4.S.money, upg: u4.info.upg }));
    // (the kit by its plan's plate (aero): the trolley brings its lip and its wing lying along its deck; the near arm's gripper takes the lip
    // by its front edge and pushes it in under the front bumper exactly where the car draws it (the click: no case, no hop; no old part on
    // a car with none); the trolley on along the car, the wing onto the bare lid as the wing's own show (two caps off, the snap); the
    // level's parts on with them (no show of the level after), KONČANO: within 17 s)
    T.check('the SPORT kit by its plan\'s plate: its lip in under the front bumper by the arm (the car\'s own piece, exactly, no hop), then its wing onto the bare lid (two caps off, the snap), the trolley off, KONČANO (' + ra.t + ' s: within 17); the arms parked',
      fa.log === 'plan,cart.in,cart.parked,grab,swap,plan,grab,snap,swap,cart.out' && pa.length === 2 && pa[0].el === 'aero' && pa[0].real && pa[0].exact && !pa[0].hop && pa[1].el === 'krilo' && pa[1].real && pa[1].caps === 2 && !pa[1].hop
      && fa.old === 'none' && fa.cart && !fa.cart.on && fa.parked && /KONČANO/.test(fa.chip) && u4.info.parts.aero >= 2 && ra.t <= 17, JSON.stringify({ fa, pa, t: ra.t, parts: u4.info.parts }));
    await page.evaluate(() => __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', 'Race') })); await page.waitForTimeout(100); const dR2 = await menuDom();
    await page.evaluate(() => { const b = Garage3D.box('mq0'); __garage.onTap(5, b.y - 120); });
    const shut = await page.evaluate(() => ({ menu: !!__garage.menu, marks: Garage3D._dbg.marks, on: document.getElementById('g-menu').classList.contains('on'), low: !document.getElementById('g-low').classList.contains('hide') }));
    T.check('RACE open now (its tile can be bought); a tap on the floor closes the menu (no marks, the bottom buttons back)', dR2.can && !shut.menu && shut.marks === 0 && !shut.on && shut.low, JSON.stringify({ dR2, shut }));
    // (RACE over SPORT: the lip as before, then the wing: the SPORT one off its lid by the arm onto the trolley, the RACE one on (two caps
    // off, the snap); the trolley off with the old ones, KONČANO: within 21 s)
    await page.evaluate(() => { __garage.openMenu({ el: 'aero', key: null, sel: __garage.findOpt('aero', 'Race') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rR = await run();
    const fR = await fitOf(), pR = await page.evaluate(() => Garage3D._dbg.FIT.log.filter(q => q.step === 'plan').map(q => ({ el: q.el, exact: !!q.exact, real: !!q.real, hop: q.hop || 0 }))), uR = await ui();
    T.check('the RACE kit over the SPORT one: its lip by the arm, then its wing for the SPORT one (the old wing off its lid by the arm, onto the trolley), the trolley off, KONČANO (' + rR.t + ' s: within 21); the arms parked',
      fR.log === 'plan,cart.in,cart.parked,grab,swap,put,plan,grab,snap,swap,put,cart.out' && pR.length === 2 && pR.every(q => q.exact && q.real && !q.hop) && pR[1].el === 'krilo'
      && uR.info.upg.aero === 3 && fR.cart && !fR.cart.on && fR.parked && /KONČANO/.test(fR.chip) && rR.t <= 21, JSON.stringify({ fR, pR, t: rR.t, upg: uR.info.upg }));
    // the other parts by the arms (sklop 8): the fuel cap off the regal (the far arm's reach, on at the car's far side, the old one back onto
    // the regal); the LED headlamps out of their drawer (the trolley to the cabinet: the drawer out, the part onto its deck; then to the
    // car's near side, the near arm's gripper puts them on, the old ones onto the trolley, off with it); the yellow ones out of the same
    // drawer: the LED ones back into it on the trolley's way out
    const zc = await page.evaluate(() => __garage.price('zamasek', ...__garage.findOpt('zamasek', 'Anodised red'))), u7 = await ui();
    await tap('rgl:FUEL CAP'); await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); await run(); const f4 = await fitOf(), u8 = await ui();
    T.check('the fuel cap bought off the regal (' + zc + ' 🪙): the far arm\'s reach takes it there (the regal in the picture), on at the car\'s far side, the old one back onto the regal, KONČANO; the arms parked',
      f4.log === 'plan,grab,swap,put' && f4.plan.regal && f4.plan.arm === 1 && f4.plan.tool === 'reach' && f4.plan.side === -1 && f4.plan.el === 'zamasek' && f4.old === 'regal' && f4.put === 'regal' && f4.ret >= 1 && !f4.stay && f4.parked && /KONČANO/.test(f4.chip)
      && u7.S.money - u8.S.money === zc && JSON.stringify(u8.S.cars.muscle.parts.zamasek) === JSON.stringify(await page.evaluate(() => __garage.findOpt('zamasek', 'Anodised red'))), JSON.stringify({ f4, paid: u7.S.money - u8.S.money }));
    await page.evaluate(() => { __garage.openMenu({ el: 'zarometi', key: 'drw:zarometi', sel: __garage.findOpt('zarometi', 'LED') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); await run(); const f5 = await fitOf(), u9 = await ui();
    T.check('the LED headlamps out of their drawer: the trolley to the cabinet (the part onto its deck), to the car\'s near side, the near arm\'s gripper puts them on (at the lamps on the nose, not the windscreen\'s foot), the old ones (stock: a parts case) onto the trolley and off with it, KONČANO',
      f5.log === 'plan,cart.in,cart.loaded,cart.parked,grab,swap,put,cart.out' && f5.plan.hit && f5.plan.out[0] > 0.9 && f5.plan.at[0] > 2 && f5.plan.drawer && !f5.plan.regal && f5.plan.arm === 0 && f5.plan.tool === 'gripper' && f5.plan.side === 1 && f5.plan.el === 'zarometi' && f5.old === 'case' && f5.put === 'cart' && f5.cart && !f5.cart.on && f5.cart.load === 0 && f5.parked && /KONČANO/.test(f5.chip)
      && u8.S.money > u9.S.money && !!u9.S.cars.muscle.parts.zarometi, JSON.stringify({ f5, paid: u8.S.money - u9.S.money }));
    await page.evaluate(() => { __garage.openMenu({ el: 'zarometi', key: 'drw:zarometi', sel: __garage.findOpt('zarometi', 'Yellow') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); await run(); const f6 = await fitOf();
    T.check('the yellow headlamps out of the same drawer: the LED ones back into it on the trolley\'s way out', f6.log === 'plan,cart.in,cart.loaded,cart.parked,grab,swap,put,drawer.back,cart.out' && f6.plan.drawer && f6.put === 'cart' && f6.cart && !f6.cart.on && f6.cart.load === 0 && f6.parked, JSON.stringify(f6));
    // (the exhaust by its plate (an_auspuh), a long car's off the regal (the muscle car): the car up on the lift (0,55 m), roka 1's wrench
    // at the clamp under the bumper (two bursts of sparks), roka 1 swaps it for the gripper and draws the old pipe out, roka 2 lifts the
    // new one off the regal, the bridge's half turn (the old one to the regal, the new one to the car), roka 1 puts the old one onto the
    // empty place (STOCK), roka 2 pushes the new one in under the bumper and tightens the clamp with its wrench (one burst); the car down,
    // two revs, KONČANO (the plate's 7 s; ~8 s); no part is put on without the arm, the arms never cross)
    const exOf = () => page.evaluate(() => ({ lift: Garage3D.info.lift, wr: Garage3D._dbg.FIT.log.filter(q => q.step === 'wrench').map(q => q.n).join('+'), plain: Garage3D._dbg.FIT.log.find(q => q.step === 'plain') || null }));
    const exLog = (f) => /^plan,wrench,off,grab,pass,put,swap,wrench,down,revs$/.test(f.log) && f.plan.two === true && f.plan.hop === 0;
    await page.evaluate(() => { __garage.openMenu({ el: 'auspuh', key: 'rgl:SPORT', sel: __garage.findOpt('auspuh', 'Sport') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rx = await run();
    const fx = await fitOf(), ex = await exOf(), ux = ex.plain;
    T.check('a long car\'s exhaust off the regal by its plate (the muscle car): the car up on the lift, roka 1\'s wrench at the clamp (two bursts), roka 1 draws the old one out, roka 2 the new one off the regal, the bridge\'s half turn, the old one onto the regal, the new one in under the bumper, roka 2\'s wrench (one burst); the car down, the revs, KONČANO (' + rx.t + ' s: within 11); not put on without the arm; the arms parked',
      exLog(fx) && !ux && fx.plan.regal && fx.plan.arm === 1 && fx.plan.el === 'auspuh' && fx.plan.lift === 0.55 && fx.plan.wrench && ex.wr === '2+1' && rx.lift > 0.5 && ex.lift === 0 && fx.plan.at[0] < -2.2 && fx.plan.side === 1 && fx.offs === 1 && fx.put === 'regal' && fx.ret >= 1 && !fx.stay && fx.parked && /KONČANO/.test(fx.chip) && rx.t <= 11,
      JSON.stringify({ fx, ex, t: rx.t, lift: rx.lift }));
    // (an exhaust that lifts the engine's level: a Stage 1 map in the car's parts (+6 %), the straight pipe off the regal (+2,5 %): level 1;
    // the same fitting, then the engine's short show at the car's rear instead of the two revs: its parts on, MOČ with both numbers)
    await page.evaluate(() => { const S = __garage.S; S.cars.muscle.parts.cip = __garage.findOpt('cip', 'Stage 1 map'); __garage.openMenu({ el: 'auspuh', key: 'rgl:STRAIGHT', sel: __garage.findOpt('auspuh', 'Straight') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rx2 = await run();
    const fx2 = await fitOf(), ex2 = await exOf(), ux2 = await ui();
    T.check('an exhaust that lifts the engine\'s level (a Stage 1 map and the straight pipe: +8,5 %, level 1): the same fitting on the lift with the wrench, then the engine\'s short show (its parts on, MOČ with both numbers, no KONČANO) (' + rx2.t + ' s: within 15); the arms parked',
      exLog(fx2) && !ex2.plain && fx2.plan.lift === 0.55 && fx2.plan.wrench && ex2.wr === '2+1' && rx2.lift > 0.5 && ex2.lift === 0 && fx2.put === 'regal' && !fx2.stay && fx2.parked && /MOČ/.test(fx2.chip) && /kW → /.test(fx2.chip) && !/KONČANO/.test(fx2.chip) && ux2.info.upg.motor === 1 && ux2.info.parts.motor >= 1 && rx2.t <= 15,
      JSON.stringify({ fx2, ex2, t: rx2.t, upg: ux2.info.upg, parts: ux2.info.parts }));
    // (the GT wing again, the car's own now (NAMESTI): the SPORT kit's wing stands on the lid: no caps there, the snap, the old part back onto the regal)
    const wn3a = await wn(); await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: 'rgl:GT WING', sel: __garage.findOpt('krilo', 'GT wing') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rw3 = await run(); const wn3b = await wn();
    const fw3 = await fitOf(), uw3 = await ui();
    T.check('the GT wing again with the SPORT kit\'s wing on the lid: no caps, the snap, the old part back onto the regal, KONČANO, no wind tunnel for a part the car has (' + rw3.t + ' s: within 12.5); the arms parked',
      fw3.log === 'plan,grab,snap,swap,put' && fw3.plan.caps === 0 && fw3.old === 'regal' && fw3.put === 'regal' && fw3.ret >= 1 && !fw3.stay && fw3.parked && /KONČANO/.test(fw3.chip) && rw3.t <= 12.5 && wn3b === wn3a && uw3.info.upg.aero >= 2 && !!uw3.S.cars.muscle.parts.krilo,
      JSON.stringify({ fw3, rw3, upg: uw3.info.upg }));
    // (the GT wing for a ducktail on a car that draws its wing (a kit's, K.deli: the Merjasec): by both arms (an_common) roka 1 takes the old
    // one off as the car drew it, roka 2 the new one off the regal, the bridge's half turn, the old one onto the regal, the new one down to
    // 12 cm over the lid and snapped on; the car's own wing folded till then)
    const mj0 = await page.evaluate(() => { const S = __garage.S, k = JSON.stringify(S.cars.merjasec); S.cars.merjasec.own = true; S.cars.merjasec.parts.krilo = __garage.findOpt('krilo', 'Ducktail'); __garage.pickCar('merjasec'); return k; }); await run();
    await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: 'rgl:GT WING', sel: __garage.findOpt('krilo', 'GT wing') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rw4 = await run();
    const fw4 = await fitOf(), uw4 = await ui();
    T.check('the GT wing for the Merjasec\'s ducktail by both arms: roka 1 the old one off (as the car drew it), roka 2 the new one off the regal, the bridge\'s half turn, the old one onto the regal, the snap (no caps), KONČANO (' + rw4.t + ' s: within 12.5); the arms parked',
      fw4.log === 'plan,off,grab,pass,put,snap,swap' && fw4.plan.two === true && fw4.plan.caps === 0 && (fw4.old === 'real' || fw4.old === 'regal') && fw4.put === 'regal' && fw4.ret >= 1 && !fw4.stay && fw4.parked && /KONČANO/.test(fw4.chip) && rw4.t <= 12.5 && !!uw4.S.cars.merjasec.parts.krilo,
      JSON.stringify({ fw4, rw4, why: await page.evaluate(() => Garage3D._dbg.FIT.why) }));
    // (a part of the car tapped (#382 A, the coordination 15. 12.): the door opens, the door alone bright, the rest of the car and the
    // floor in the dark veil, a tap elsewhere shuts it; the wing: the wing alone bright, the camera straight behind the car and near;
    // the tyres: all four wheels 15 cm out, bright)
    { const hit = (m) => page.evaluate(async (m) => { const G = __garage.G, p = G.pick, c0 = Garage3D.camera.position.clone(); G.pick = () => m; try { __garage.onTap(0, 0); } finally { G.pick = p; }
        for (let i = 0; i < 16; i++) { __garage.advance(0.25); await new Promise(r => setTimeout(r, 0)); }
        const D = Garage3D._dbg, o = Garage3D.opened, r = D.rig, dy = Math.atan2(Math.sin(r.yaw - D.carYaw), Math.cos(r.yaw - D.carYaw));
        return { menu: __garage.menu ? __garage.menu.el : null, open: o ? { name: o.name, k: +o.k.toFixed(2) } : null, dim: D.dim, d: D.dimOnly, cam: { dy: +dy.toFixed(3), dist: +r.dist.toFixed(2), on: Garage3D.bayCamOn, mv: +Garage3D.camera.position.distanceTo(c0).toFixed(3) } }; }, m);
      // (»Skrij neprikazljive« 17. 12.: a car that draws no door and no tyre of the garage's (no mounts.vrata / gume): their tap no menu,
      // »… tega dela nima«. The Merjasec draws all 38 parts (its mounts 3 -> 38, 22. 12.): the two mounts taken off for these taps, then put
      // back as they were, the menus there by themselves)
      const own = await page.evaluate(() => { const mt = Core.MODELS.find(m => m.id === 'merjasec').def.mounts, r = !!(mt.vrata && mt.gume); window.__mt = { vrata: mt.vrata, gume: mt.gume }; delete mt.vrata; delete mt.gume; return r; });
      const nd = await hit({ key: 'car:door', part: 'doorR' }), ndT = await page.evaluate(() => document.getElementById('g-toast').textContent);
      const nw = await hit({ key: 'car:wheel' });
      T.check('Merjasec without the door\'s and the tyres\' mounts: their tap no menu, »tega dela nima«',
        own && !nd.menu && !nw.menu && /tega dela nima/.test(ndT), JSON.stringify({ own, nd: nd.menu, nw: nw.menu, ndT }));
      await page.evaluate(() => { Object.assign(Core.MODELS.find(m => m.id === 'merjasec').def.mounts, window.__mt); delete window.__mt; });
      const dr = await hit({ key: 'car:door', part: 'doorR' });
      T.check('the door tapped: it opens (its angle over 0), the door alone bright (its ranges in the veil\'s mask, the body and the rest hidden behind it), the veil dark (0.8), the door\'s menu',
        dr.menu === 'vrata' && dr.open && dr.open.name === 'doorR' && dr.open.k > 0.5 && dr.dim && dr.d.k === 0 && dr.d.n > 0 && dr.d.lit.length > 0 && dr.d.lit.every(n => /^door/.test(n) || n === 'deli') && dr.d.lit.includes('doorR') && dr.d.body[0] === false && dr.d.body[1] === true && !dr.d.aero && !dr.d.wheels, JSON.stringify(dr));
      const fl = await hit(null);
      T.check('a tap elsewhere: the door stays open (#1766, 19. 12.: shut only by its own tap), no menu, no veil', !fl.menu && fl.open && fl.open.name === 'doorR' && fl.open.k > 0.95 && !fl.dim, JSON.stringify(fl));
      // (#1766 11, 19. 12.: the doors, the windows, the boot lid and the bonnet each on its own, any of them open together; each shut by its own tap)
      { const all = () => page.evaluate(() => ({ o: Garage3D.openAll, w: Garage3D.winState }));
        await hit({ key: 'car:door', part: 'doorL' }); await page.evaluate(() => __garage.closeMenu());
        await page.evaluate(() => Garage3D.win('doorR')); for (let i = 0; i < 12; i++) await page.evaluate(() => __garage.advance(0.25));
        await hit({ key: 'car:hood', part: 'hood' }); await hit(null);
        await hit({ key: 'car:trunk', part: 'trunk' }); await page.evaluate(() => __garage.closeMenu()); await hit(null);
        const c1 = await all();
        // (22. 12.: the bay's parts one mesh a look (bayMerge): every lid open, each menu's veil on: the page's limit of calls holds)
        const cl = await page.evaluate(() => { const G = Garage3D, n = () => { G.frame(0); G.frame(0); G.frame(0); return G.renderer.info.render.calls; }, o = { odprto: n() };
          for (const [p, el] of [['hood', 'hauba'], ['hood', 'turbo'], ['trunk', 'prtljaznik']]) if (p in G.openAll) { G.mark(null, [], true, { part: p, el, key: null }); o[el] = n(); } G.markOff(); G.frame(0); return o; });
        T.check('every lid open: at most 300 draw calls, the bonnet\'s, the turbo\'s and the boot\'s menu too', Object.values(cl).every(v => v > 0 && v <= 300), JSON.stringify(cl));
        const has = n => c1.o[n] > 0.95;
        await hit({ key: 'car:door', part: 'doorR' }); const c2 = await all();
        await hit({ key: 'car:hood', part: 'hood' }); const c3 = await all();
        await hit({ key: 'car:door', part: 'doorL' }); if ('trunk' in c3.o) await hit({ key: 'car:trunk', part: 'trunk' }); const c4 = await all();
        T.check('any combination open (#1766 11): both doors, the right window down, the bonnet and the boot lid together; each tap shuts only its own part; the window stays down',
          has('doorL') && has('doorR') && has('hood') && (!('trunk' in c1.o) || has('trunk')) && (!c1.w || !('doorR' in c1.w) || c1.w.doorR > 0.5)
          && !('doorR' in c2.o) && c2.o.doorL > 0.95 && c2.o.hood > 0.95 && !('hood' in c3.o) && c3.o.doorL > 0.95
          && Object.keys(c4.o).length === 0 && (!c4.w || !('doorR' in c4.w) || c4.w.doorR > 0.5), JSON.stringify({ c1, c2, c3, c4 }));
        await page.evaluate(() => Garage3D.win('doorR')); for (let i = 0; i < 12; i++) await page.evaluate(() => __garage.advance(0.25)); }
      const wg = await hit({ key: 'car:el', el: 'krilo' });
      // (the wing is the car's own (K.deli): the pieces lit are exactly the body's ranges of the wing, geometry.userData.deli.krilo; the
      // garage's own aero group (lips, a kit's wing) lit with it when there is anything in it: the Merjasec draws its aero kit too, 22. 12.)
      const wl = await page.evaluate(() => { const c = Garage3D.cur, b = c.v.body, U = b.geometry.userData.deli || {}, r = (l) => l.map(q => q.join('-')).sort().join(); let aero = 0; if (c.parts && c.parts.aero) c.parts.aero.traverse(o => { if (o.isMesh) aero++; });
        return { lit: r(b.children.filter(m => m.isMesh && (m.layers.mask & (1 << 6))).map(m => [m.geometry.drawRange.start, m.geometry.drawRange.start + m.geometry.drawRange.count])), krilo: r((U.krilo || []).concat(U['krilo+'] || [])), aero }; });
      T.check('the wing tapped: the wing alone bright (the body dark, no door, no wheel), the camera where it was (#1766: a part\'s tap moves it not), the wing\'s menu',
        wg.menu === 'krilo' && wg.dim && wg.d.k === 0 && wl.krilo && wl.lit === wl.krilo && wg.d.aero === (wl.aero > 0) && wg.d.body[0] === false && wg.d.body[1] === true && !wg.d.wheels && !wg.d.lit.some(n => /^door/.test(n)) && wg.cam.mv < 0.02 && !wg.cam.on, JSON.stringify({ wg, wl }));
      await page.evaluate(() => __garage.closeMenu()); await run();
      const wh = await hit({ key: 'car:wheel' }), out = await page.evaluate(() => Garage3D._dbg.wheelsOut);
      T.check('the tyres tapped: the four wheels 15 cm out of the car, the wheels alone bright, the body dark, the camera where it was (#1766)',
        wh.cam.mv < 0.02 && !wh.cam.on && wh.dim && wh.d.k === 0 && wh.d.wheels && wh.d.body[0] === false && !wh.d.aero && out.length === 4 && out.every(v => Math.abs(v - 0.15) < 0.005), JSON.stringify({ wh, out }));
      await page.evaluate(() => __garage.closeMenu()); await run(); }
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
    // the cabinet's three cars: YOUR CAR the muscle car (the lamps over it), FOR SALE and RENT A CAR the next two cars not owned (FOR SALE
    // locked, its price on its tag; the rent on RENT A CAR's), their names under them, all three drawn; a tap on FOR SALE's maquette:
    // that car drives onto the table (the lamps over FOR SALE); on YOUR CAR's: the muscle car back
    const cab = await page.evaluate(() => { const S = __garage.S, O = __garage.ORDER, i0 = O.indexOf('muscle'), free = []; for (let k = 1; k < O.length && free.length < 2; k++) { const id = O[(i0 + k) % O.length]; if (!S.cars[id].own) free.push(id); }
      __garage.advance(0.5); return { free, rent: __garage.rentOf(free[1]), names: [S.car, ...free].map(id => Core.MODELS.find(m => m.id === id).name), fr: Garage3D._dbg.front }; });
    T.check('the cabinet: YOUR CAR the muscle car (the lamps over it), RENT A CAR and FOR SALE the next two not owned (their names under them, FOR SALE locked with its price, the rent 5 % of the car\'s price, at least 1.000 🪙), all three drawn',
      cab.free.length === 2 && cab.fr.names.join() === [cab.names[0], cab.names[2], cab.names[1]].join() && cab.fr.lit === 0 && cab.fr.lock[2] && cab.rent >= 1000 && cab.fr.price[0].replace(/[^0-9]/g, '') === String(cab.rent) && /🪙/.test(cab.fr.price[1]) && cab.fr.shown.every(Boolean), JSON.stringify(cab));
    await tap('mq2'); await run(); const c2 = await page.evaluate(() => ({ car: __garage.S.car, shown: Garage3D.info.car, fr: Garage3D._dbg.front }));
    await tap('mq0'); await run(); const c3 = await page.evaluate(() => ({ car: __garage.S.car, shown: Garage3D.info.car, fr: Garage3D._dbg.front }));
    T.check('FOR SALE\'s maquette tapped: that car drives onto the table (the lamps over FOR SALE, YOUR CAR still the muscle car); YOUR CAR\'s: the muscle car back', c2.car === cab.free[0] && c2.shown === cab.free[0] && c2.fr.lit === 2 && c2.fr.names[0] === cab.names[0] && c3.car === 'muscle' && c3.shown === 'muscle' && c3.fr.lit === 0, JSON.stringify({ c2, c3 }));
    // RENT A CAR: its maquette tapped (its car on the table), Najemi: the rent paid (5 % of its price), the car the player's for one race
    // (Izberi), NAJET ZA ENO DIRKO; YOUR CAR's maquette: the muscle car back
    await tap('mq1'); await run(); const r0 = await ui(), rb = await page.evaluate(() => { const b = document.getElementById('g-rent'); return { shown: !b.hidden, t: b.textContent.replace(/ /g, ' ') }; });
    await page.evaluate(() => document.getElementById('g-rent').click()); await page.evaluate(() => new Promise(r => setTimeout(r, 50))); const r1 = await ui(), rc = await page.evaluate(() => document.getElementById('g-chip').textContent);
    // (one car rented at a time: another one rented gives the first back, its rent paid back; the review of 4. 11. 2026)
    const sw = await page.evaluate(async (a) => { const S = __garage.S, b = Object.keys(S.cars).filter(id => !S.cars[id].own && id !== a).sort((p, q) => __garage.rentOf(q) - __garage.rentOf(p))[0];
      S.rent = b; __garage.render(); const m0 = S.money, shown = !document.getElementById('g-rent').hidden; document.getElementById('g-rent').click(); await new Promise(r => setTimeout(r, 50));
      return { b, shown, back: m0 - S.money === __garage.rentOf(a) - __garage.rentOf(b), rent: S.rent, toast: document.getElementById('g-toast').textContent }; }, cab.free[1]);
    await tap('mq0'); await run(); await page.evaluate(() => { __garage.S.rent = null; __garage.render(); });   // (given back: the rest as before)
    T.check('RENT A CAR: its car on the table, Najemi with its rent (' + cab.rent + ' 🪙) paid, the car rented for one race (Izberi, not bought), NAJET ZA ENO DIRKO; the muscle car back after',
      r0.info.car === cab.free[1] && rb.shown && rb.t.replace(/[^0-9]/g, '') === String(cab.rent) && r0.S.money - r1.S.money === cab.rent && r1.S.rent === cab.free[1] && !r1.S.cars[cab.free[1]].own && r1.go === 'Izberi' && /NAJET ZA ENO DIRKO/.test(rc)
      && (await ui()).info.car === 'muscle', JSON.stringify({ r0: { car: r0.info.car, money: r0.S.money }, rb, r1: { money: r1.S.money, rent: r1.S.rent, go: r1.go }, rc }));
    T.check('RENT A CAR again while another car is rented: Najemi shown, the first car given back (its rent paid back: the difference taken), this one rented, the toast says so',
      sw.shown && sw.back && sw.rent === cab.free[1] && /vrnjen/.test(sw.toast), JSON.stringify(sw));
  }

  // 4b. the cabinet's drawers (sklop 6d): the cabinet whole on an upright screen (every drawer on it), the eight drawers each tapped at
  // its middle: its element's menu (its four parts the game's options), the drawer out, the others in, the menu at the top and the drawer
  // seen under it; closed: back in; the calipers' body-coloured one in the car's colour. On a low screen (360 x 560: a phone with its
  // browser's bar) the picture lowered under the menu so the drawer shows, raised again when it closes
  if (DEL === 2 && VSE) {
    const drawers = () => page.evaluate(() => { const G = Garage3D, W = document.getElementById('g-stage').clientWidth, H = document.getElementById('g-stage').clientHeight, mn = document.getElementById('g-menu'), out = { tap: [] };
      const fr = (n) => { for (let i = 0; i < n; i++) __garage.advance(0.5); };
      // (N15, the user's picture: the four inner drawers on the screen (their middles; their outer ends run under its edges), the four outer ones hidden past its sides)
      const OUT = ['maska', 'celjusti', 'nalepke', 'zavore'];
      out.whole = G.drawers.els.every(e => { const b = G.box('drw:' + e), cx = b && b.x + b.w / 2; return b && b.y + b.h <= H && (OUT.includes(e) ? (W < 390 || cx < 0 || cx > W) : (cx > 0 && cx < W)); });
      for (const e of G.drawers.els) { const b = G.box('drw:' + e); __garage.onTap(b.x + b.w / 2, b.y + b.h / 2); fr(3); const m = __garage.menu, o = G.box('drw:' + e), k = G.drawers.k;
        out.tap.push({ e, el: m && m.el, out: k[G.drawers.els.indexOf(e)] === 1 && k.filter(v => v > 0).length === 1, top: !mn.classList.contains('bot'), under: o.y >= mn.offsetTop + mn.offsetHeight, above: mn.classList.contains('bot') && o.y + o.h <= mn.offsetTop + 2, port: true, on: o.y + o.h <= H, drop: Math.round(G.dropped),
          opts: __garage.DRAWER[e].length === 4 && __garage.DRAWER[e].every(n => !!__garage.findOpt(e, n)) });
        __garage.closeMenu(); fr(2); }
      out.back = G.drawers.k.every(v => v === 0) && G.dropped === 0; out.col = G.drawers.col === G.info.color; return out; });
    const D1 = await drawers(), bad1 = D1.tap.filter(q => q.el !== q.e || !q.out || !(q.port ? q.above : q.top && q.under) || !q.on || !q.opts);   // (upright: every menu at the foot, the drawer above it (the user 18. 12.: »menu naj se vedno odpira spodaj«))
    T.check('the cabinet\'s 4 inner drawers on the screen, its 4 outer ones past the sides (N15), all 8 each tapped: its element\'s menu (its 4 parts the game\'s options), it alone out, under the menu at the top (upright: above the menu at the foot); closed: all back in', D1.whole && D1.tap.length === 8 && !bad1.length && D1.back && D1.col, JSON.stringify(D1));
    await viewport(360, 560, 300);
    const D2 = await drawers(), bad2 = D2.tap.filter(q => q.el !== q.e || !q.out || !(q.port ? q.above : q.top && q.under) || !q.on);
    await viewport(412, 915, 300);
    T.check('a low screen (360 x 560): the inner drawers still on it (the inner ends of the outer ones show at this width, N15), each out under its menu (the picture lowered for the ones the menu would cover: ' + D2.tap.map(q => q.drop).join(', ') + ' px), raised again when closed',
      D2.whole && !bad2.length && (D2.tap[0].port ? D2.tap.every(q => q.drop <= 0) : D2.tap.some(q => q.drop > 0)) && D2.back, JSON.stringify(D2));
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

  // 5. the service by the SERVICE button (the rally car: dirty, scratched, its engine worn): its prices by the wear and the car's worth,
  // the full service 15 % off; done by the arms; the paint: a colour circle tapped, the eight colours at one price by the car's size (no
  // kinds of work, the user's choice of 2. 11. 2026), bought: in the glass chamber (down while it paints), the car green
  if (DEL === 3 && VSE) {
    await page.evaluate(() => __garage.pickCar('rally')); await run();
    const m = await tap('service'), d = await menuDom(), want = await page.evaluate(() => { const c = __garage.S.cars.rally.cond, f = (e) => Math.pow(Math.max(20000, Core.CAREER.car.rally || 48000) / 68000, e), r = (v) => v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 50) * 50;
      const p = [r((20 + 280 * (1 - c.clean)) * f(0.3)), r((150 + 15000 * Math.pow(1 - c.body, 1.6)) * f(0.8)), r((180 + 9000 * Math.pow(1 - c.engine, 1.8)) * f(0.8))]; return p.concat([r((p[0] + p[1] + p[2]) * 0.85)]); });
    const shown = d.tiles.map(t => +t.p.replace(/[^0-9]/g, ''));
    T.check('the SERVICE button: its four (wash, body, engine and oil, full service) priced by the wear and the car\'s worth, the full service 15 % off and chosen', m && m.el === 'servis' && d.tiles.length === 4 && !d.tabs.length && shown.join() === want.join() && d.tiles[3].sel, JSON.stringify({ d, want }));
    const m0 = (await ui()).S.money, a0 = await page.evaluate(() => { const c = __garage.S.cars.rally.cond; return Math.round((c.clean + c.body + c.engine) / 3 * 100); });
    await page.evaluate(() => document.querySelector('#g-menu [data-mact="buy"]').click()); const r = await run();
    const u = await ui(), sv = await page.evaluate(() => Garage3D._dbg.svc.done.map(q => q.kind).join());
    T.check('the full service paid (' + want[3] + ' 🪙) and done by the arms: clean, no scratches, condition 100 %', m0 - u.S.money === want[3] && sv === 'clean,body,engine' && u.info.dirt === 0 && u.info.scr === 0 && Object.values(u.S.cars.rally.cond).every(v => v === 1) && r.lift >= 1.3, JSON.stringify({ paid: m0 - u.S.money, sv }));
    const sc = await page.evaluate(() => ({ c: __garage.chip, html: document.getElementById('g-chip').innerHTML }));
    T.check('the service done: its chip over the car, STANJE with the wrench before it, the state before → after (' + a0 + ' % → 100 %)', a0 < 100 && sc.c && sc.c.small === 'STANJE' && sc.c.icon === 'cond' && /<small><i><svg/.test(sc.html) && sc.c.big === a0 + ' % → 100 %', JSON.stringify({ a0, sc }));
    // (N5, the user 15. 12. 2026: a colour circle tapped paints the car, no menu, free; N24, 16. 12.: by the chamber show as before, not at once)
    const n5 = await page.evaluate(async () => { const g = __garage, c = g.S.cars.rally, was = c.color, m0 = g.S.money, to = was === 3 ? 2 : 3, b = Garage3D.box('col' + to); g.onTap(b.x + b.w / 2, b.y + b.h / 2); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const o = { was, to, now: c.color, menu: !!g.menu, on: document.getElementById('g-menu').classList.contains('on'), paid: m0 - g.S.money, busy: !!Garage3D.busy, ch: 0, bar: 0 }; for (let i = 0; i < 240 && Garage3D.busy; i++) { g.advance(0.25); o.ch = Math.max(o.ch, Garage3D._dbg.chamber.k); if (g.menu) o.menu = true; if (document.getElementById('g-bar') && document.getElementById('g-bar').classList.contains('on')) o.bar = 1; } g.advance(0.1); o.shown = Garage3D.cur.spec.color; o.end = Garage3D._dbg.chamber.k; o.pp = document.getElementById('g-pp').classList.contains('on'); return o; });
    T.check('N5: a colour circle tapped: no menu, the car in that colour, free', n5.now === n5.to && n5.now !== n5.was && !n5.menu && !n5.on && n5.paid === 0 && n5.shown !== 0x2fa84f, JSON.stringify(n5));
    n5.pp = await page.evaluate(async () => { for (let i = 0; i < 4; i++) await new Promise(r => requestAnimationFrame(r)); return document.getElementById('g-pp').classList.contains('on'); });
    T.check('N24: the circle\'s tap runs the paint show as before (the chamber down over the car, up again at the end), no menu through it, PREJ/POTEM after it', n5.busy && n5.ch > 0.9 && n5.end === 0 && !n5.menu && n5.pp, JSON.stringify(n5));
    // (N13, 15. 12.: the paint's menu is gone; the direct entry (paintNow, a car not owned) paints at once: green, free, no show, the chamber up)
    const pn = await page.evaluate(() => { const g = __garage, m0 = g.S.money; g.paintNow(5); for (let i = 0; i < 80 && Garage3D.busy; i++) g.advance(0.25); g.advance(0.1); return { paid: m0 - g.S.money, ch: Garage3D._dbg.chamber.k, dry: Garage3D._dbg.dryer.k, pp: document.getElementById('g-pp').classList.contains('on') }; });
    const u2 = await ui();
    T.check('N13: painted green at once by the direct entry: free, no finish part, no chamber or drying column, no PREJ/POTEM', u2.info.color === 0x2fa84f && pn.paid === 0 && !u2.S.cars.rally.parts.barva && pn.ch === 0 && pn.dry === 0 && !pn.pp, JSON.stringify({ pn, info: u2.info }));
    const sh = await page.evaluate(() => (__garage.advance(0.1), Garage3D._dbg.RGL.col));
    T.check('the regal\'s wings follow the car\'s colour (green now)', sh === 0x2fa84f, sh);
  }

  // 6. English: the page's buttons, a menu (its tabs, its tiles, its buy), the regal's names stay English
  if (DEL === 3 && VSE) {
    await page.evaluate(() => __garage.onAct('lang'));
    await tap('rgl:TURBO'); const d = await menuDom();
    const t = await page.evaluate(() => ({ go: document.getElementById('g-go').textContent, track: document.getElementById('g-track').getAttribute('aria-label'), html: document.documentElement.lang }));
    T.check('English: Choose, Choose a track; the turbo\'s menu: REPLACEMENT, HYBRID, KITS, TWIN TURBO; Turbo · power +14 %; BUY AND FIT · 2,500 🪙 (the coins as the game writes them)', t.go === 'Choose' && t.track === 'Choose a track' && t.html === 'en' && d.tabs.map(q => q[0]).join() === 'REPLACEMENT,HYBRID,KITS,TWIN TURBO' && d.tiles[1].n === 'Turbo' && /BUY AND FIT · 2,500 🪙/.test(d.buy) && d.tabs[0][1] === '500–1,600 🪙', JSON.stringify({ t, d }));
    await page.evaluate(() => { __garage.closeMenu(); __garage.onAct('lang'); });
    const sl = await page.evaluate(() => document.getElementById('g-go').textContent);
    T.check('back in Slovenian', sl === 'Izberi', sl);
  }

  // 7. every car of the game on the turntable, all its upgrades at the top level: built, the parts measured onto it
  if (DEL === 3) {
    const r = await page.evaluate((avti) => __garage.ORDER.filter(id => !avti.length || avti.includes(id)).map(id => Core.MODELS.find(m => m.id === id)).map(M => { Garage3D.show({ M, color: 0xd81f2a, stripe: true, upg: { motor: 3, gume: 3, zavore: 3, aero: 3 }, cond: { clean: 1, body: 1, engine: 1 } }); __garage.advance(0.1);
      const i = Garage3D.info; return { id: M.id, ok: i.car === M.id && i.parts.gume >= 4 && i.parts.aero >= 2 && (M.ev || i.parts.motor >= 4) }; }), AVTI);
    const bad = r.filter(x => !x.ok);
    T.check(`all ${r.length} cars with every part at level 3`, !bad.length, JSON.stringify(bad));
    // the lift's pads planned on each of them (its parts too: the skirts, the light strips), the electric car up on it: its light's pool
    // and its shadow stay on the floor
    // (each pad: clear of its axle's tyres (15 cm), within its arm's reach, its top on the underside over it: the body's lowest over the
    // rubber, a ray up at its middle (the cars' bodies are mostly open below: rays both ways) or else the sill's lower edge (the lowest
    // height the side covers the rubber, rays from the side); 3 cm either way; a low racer under its floor: up to 5 cm into it, or as
    // low as the lift goes (the carriage at its lowest, the screw in); a car the lift was not made for (a lorry, a monster truck, a narrow
    // racer: its pads out of the arms' reach) lifted where the arms reach, its pads on what is over them)
    const pl = await page.evaluate((avti) => __garage.ORDER.filter(id => !avti.length || avti.includes(id)).map(id => Core.MODELS.find(m => m.id === id)).map(M => { Garage3D.show({ M, color: 0xd81f2a, stripe: true, upg: { motor: 3, gume: 3, zavore: 3, aero: 3 }, cond: { clean: 1, body: 1, engine: 1 } });
      const D = Garage3D._dbg, cv = Garage3D.cur, p = D.liftPlan(cv), A = D.LIFT.arms, ms = [...cv.probe.meshes], rc = new THREE.Raycaster(), V = THREE.Vector3, bad = [];
      for (const k of ['aero', 'motor']) { const g = cv.parts[k]; if (g) g.traverse(o => { if (o.isMesh && o.visible && o !== g.userData.pool) ms.push(o); }); }
      if (p.pads.length !== 4 || !p.pads.every(q => q.every(Number.isFinite))) return { id: M.id, bad: ['pads ' + JSON.stringify(p.pads)] };
      rc.layers.enableAll(); cv.v.grp.updateMatrixWorld(true); const sides = ms.map(m => m.material.side); ms.forEach(m => { m.material.side = THREE.DoubleSide; });
      const hit = (o, d) => { rc.set(o, d); rc.far = 20; const h = rc.intersectObjects(ms, false); return h.length ? h[0].point : null; };
      const side = (x, y, sd) => { const q = hit(new V(x, y, sd * 5), new V(0, 0, -sd)); return q ? Math.abs(q.z) : 0; };
      const covers = (x, y, z) => Math.min(side(x - 0.06, y, Math.sign(z)), side(x, y, Math.sign(z)), side(x + 0.06, y, Math.sign(z))) >= Math.abs(z) + 0.05;
      p.pads.forEach(([x, z], i) => { const a = A[i], top = p.cc + a.lv * D.LIFT.du + D.PAD.h + p.post[i], d = Math.hypot(x - a.p[0], z - a.p[1]);
        for (const w of cv.wheels) if (w.front === (a.end > 0) && Math.abs(w.x - x) < w.r + 0.15) bad.push(i + ': on the tyre ' + (Math.abs(w.x - x) - w.r).toFixed(3));
        if (d < a.lc + 0.02 || d > 3 * a.lc - 0.5) bad.push(i + ': out of reach ' + d.toFixed(3));
        let u = 9; for (let y = 0; y < 1.3; y += 0.02) if (covers(x, y, z)) { u = y; for (let y2 = y - 0.02; y2 < y; y2 += 0.004) if (covers(x, y2, z)) { u = y2; break; } break; }
        const b = hit(new V(x, -1, z), new V(0, 1, 0)); if (b) u = Math.min(u, b.y);
        const g = top - u, low = cv.kit.bottom < 0.12 || u < 0.12, least = p.cc <= D.PAD.cmin + 1e-4 && p.post[i] <= D.PAD.min + 1e-4;
        if (g < -0.03 || (g > (low ? 0.05 : 0.03) && !(low && least))) bad.push(i + ': pad top ' + top.toFixed(3) + ' underside ' + u.toFixed(3)); });
      ms.forEach((m, i) => { m.material.side = sides[i]; });
      return { id: M.id, bad }; }), AVTI).then(a => a.filter(x => x.bad.length));
    const ev = await page.evaluate(() => { const M = Core.MODELS.find(m => m.id === 'ev'); Garage3D.show({ M, color: 0xd81f2a, stripe: true, upg: { motor: 3, gume: 3, zavore: 3, aero: 3 }, cond: { clean: 1, body: 1, engine: 1 } });
      Garage3D._dbg.raise(0.55); __garage.advance(0.1); const cv = Garage3D.cur, w = new THREE.Vector3(), b = new THREE.Vector3(); cv.parts.motor.userData.pool.getWorldPosition(w); cv.v.blob.getWorldPosition(b);
      const o = { lift: Garage3D.info.lift, pool: +w.y.toFixed(3), blob: +b.y.toFixed(3) }; Garage3D.show(cv.spec); __garage.advance(0.1); return o; });
    T.check('the lift\'s pads planned on every car with all its parts (clear of the tyres, in the arms\' reach, on the underside); the electric car up on the lift: its light\'s pool and shadow on the floor', !pl.length && ev.lift >= 0.5 && ev.pool < 0.02 && ev.blob < 0.02, JSON.stringify({ pl, ev }));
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
  // names to the ear; tapped: that car drives in
  if (DEL === 4) {
    const b = await page.evaluate(async () => {
      const O = __garage.ORDER, i = O.indexOf(__garage.S.car); return { imgs: [...document.querySelectorAll('.g-cb .th img')].map(m => /^data:image\/png/.test(m.src)), prev: document.getElementById('g-prev').getAttribute('aria-label'), next: document.getElementById('g-next').getAttribute('aria-label'),
        want: [Core.MODELS.find(m => m.id === O[(i - 1 + O.length) % O.length]).name, Core.MODELS.find(m => m.id === O[(i + 1) % O.length]).name, O[(i + 1) % O.length]] }; });
    T.check('the cars\' buttons: each with its car\'s picture, the names of the cars before and after', b.imgs.length === 2 && b.imgs.every(Boolean) && b.prev.endsWith(b.want[0]) && b.next.endsWith(b.want[1]), JSON.stringify(b));
    await page.evaluate(() => document.getElementById('g-next').click());
    { const n = await btnPics(); T.check('the next car tapped: both buttons\' pictures (its cars before and after) there at once, before its show', n.every(Boolean), JSON.stringify(n)); }
    await run();
    const u = await ui();
    T.check('the next car\'s button: that car on the table', u.info.car === b.want[2] && u.S.car === b.want[2], JSON.stringify({ car: u.info.car, want: b.want[2] }));
  }

  // 8a. (P864, 17. 12.: uporabnik »če na hitro menjam avte, garaža šteka«) ten quick taps on the next car's button: while they come, no
  // car's picture drawn (Garage3D.swapping: the buttons' and screens' pictures wait); settled: one car on the table (the others driven
  // out and freed), no error; five on, five back (the same car again), then the same ten taps once more: no more geometries or textures
  // than after the first time. (The two compared walks go past the same cars: a model shown for the first time stays in Render's shared
  // cache (its body, tail, wheels) for good, no leak; the first five on are five new cars since this part no longer comes after section 7,
  // which shows every car (#2105): measured 23. 12. 2026: 166 -> 178, all of it the shared ones, the cars' own 112-113 all along)
  if (DEL === 4 && VSE) {
    const R = await page.evaluate(async () => {
      const ren = Garage3D.renderer, D = Garage3D._dbg, tick = () => new Promise(r => setTimeout(r, 0)), out = { swapping: true, cars: [], gone: [], mem: [], t: [] }, car0 = __garage.S.car;
      const settle = async () => { let t = 0; do { __garage.advance(0.5); t += 0.5; await tick(); } while ((Garage3D.busy || Garage3D.swapping || D.gone.length > 0) && t < 120);
        const tt = Garage3D.cur.root.parent; out.t.push(t); out.cars.push(tt.children.filter(o => o.userData.cv).length); out.gone.push(D.gone.length);
        out.mem.push([ren.info.memory.geometries, ren.info.memory.textures]); };
      const taps = async (seq) => { for (const b of seq) { document.getElementById(b).click(); out.swapping = out.swapping && Garage3D.swapping; __garage.advance(0.1); await tick(); } };
      await taps(Array(10).fill('g-next')); await settle();
      for (let k = 0; k < 2; k++) { await taps([...Array(5).fill('g-next'), ...Array(5).fill('g-prev')]); await settle(); }
      __garage.pickCar(car0); await tick(); await settle(); out.cars.pop(); out.gone.pop(); out.mem.pop(); out.t.pop();   // (the car before: the next checks as they were)
      return out; });
    const [, a, b] = R.mem;
    T.check('ten quick taps on the next car: no car picture drawn while they come; settled: one car on the table, the others out and freed; the same ten again: no more geometries or textures',
      R.swapping && R.cars.every(n => n === 1) && R.gone.every(n => n === 0) && b[0] <= a[0] * 1.05 + 5 && b[1] <= a[1] * 1.05 + 2, JSON.stringify(R));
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

  // 8b. the wide vehicles' way out and in (the monster truck, the lorries; the LEV S and the RALLY as before): each car swapped in, the
  // clock stepped a frame at a time (nothing drawn), every vertex of every car on the turntable (in its own frame, moved as it is)
  // clear of the regal's boxes (nothing else stands on the floor round the lane now: no stand steps aside); every car on the table's
  // middle after
  if (DEL === 4) {
    const R = await page.evaluate(async (ids) => {
      const V = THREE.Vector3, rest = new WeakMap(), out = { hits: {}, straight: {}, frames: 0, ways: {} }, D = Garage3D._dbg;
      const restOf = (root) => { let r = rest.get(root); if (r) return r; root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), M = new THREE.Matrix4(), v = new V(), P = [], bb = new THREE.Box3();
        root.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; for (let q = o; q && q !== root; q = q.parent) if (!q.visible) return; M.multiplyMatrices(inv, o.matrixWorld); const A = o.geometry.attributes.position;
          for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(M); if (v.y < 0.03) continue; P.push(v.x, v.y, v.z); bb.expandByPoint(v); } });   // (not its shadow on the floor)
        rest.set(root, r = { P: new Float32Array(P), bb, id: root.userData.cv.M.id }); return r; };
      const audit = (straight) => { const B = D.obstBoxes, tt = Garage3D.cur.root.parent;
        for (const root of tt.children) { if (!root.userData.cv || !root.visible) continue; const r = restOf(root), p = root.position, z = straight ? 0 : p.z;
          for (const b of B) { if (b.gone > 0.999) continue;
            if (r.bb.max.x + p.x < b.min[0] || r.bb.min.x + p.x > b.max[0] || r.bb.max.y + p.y < b.min[1] || r.bb.min.y + p.y > b.max[1] || r.bb.max.z + z < b.min[2] || r.bb.min.z + z > b.max[2]) continue;
            const P = r.P; let d = 0;
            for (let i = 0; i < P.length; i += 3) { const x = P[i] + p.x, y = P[i + 1] + p.y, w = P[i + 2] + z; if (x > b.min[0] && x < b.max[0] && y > b.min[1] && y < b.max[1] && w > b.min[2] && w < b.max[2]) d = Math.max(d, Math.min(x - b.min[0], b.max[0] - x, y - b.min[1], b.max[1] - y, w - b.min[2], b.max[2] - w)); }
            if (d > 0.005) { const H = straight ? out.straight : out.hits, key = r.id + ':' + b.k; H[key] = Math.max(H[key] || 0, +d.toFixed(3)); } } } };
      for (const id of ids) {
        const w0 = D.laneWay(1).way; __garage.pickCar(id); await new Promise(r => setTimeout(r, 0));   // (the way out of the car that goes)
        for (let f = 0; f < 600; f++) { Garage3D.frame(1 / 30, true); audit(false); audit(true); out.frames++; if (!Garage3D.busy && f > 10) break; if (f % 20 === 0) await new Promise(r => setTimeout(r, 0)); }
        for (let f = 0; f < 15; f++) Garage3D.frame(1 / 30, true);   // (what stepped aside back)
        const sum = (w) => w && { max: w.max, fade: w.fade.join() }, w1 = D.laneWay(-1).way;   // (the way in of the car that came: as its swap made it)
        out.ways[id] = { inWay: sum(w1), prevOut: sum(w0), z: +Garage3D.cur.root.position.z.toFixed(3), car: Garage3D.cur.M.id };
      }
      return out;
    }, AVTI.length ? [...AVTI.filter(id => id !== 'levs' && id !== 'rally'), 'levs', 'rally'] : ['goljat', 'kamen', 'titan', 'levs', 'rally']);
    const W = R.ways, ok = !Object.keys(R.hits).length && Object.values(W).every(q => q.z === 0 && (!q.inWay || !q.inWay.fade) && (!q.prevOut || !q.prevOut.fade));
    T.check(`the wide vehicles' way in and out (${R.frames} frames): no car through the regal; nothing steps aside; every car on the table's middle after`,
      ok, JSON.stringify(R));
  }

  // 8b-1. a wide vehicle with its high wing (top 3.77 m) under the door's curtain, up at 3.90 m (the user, 23. 12. 2026): in and out by a
  // clear way (js/garage3d.js laneWay: with none a console error and straight on, the wing through the curtain)
  if (DEL === 4 && VSE) {
    const n0 = errors.length, R = await page.evaluate(async () => { const g = __garage, G = Garage3D, D = G._dbg, last = g.S.car, C = g.S.cars.goljat, own = C.own, parts = C.parts;
      const go = async (id) => { g.pickCar(id); await new Promise(r => setTimeout(r, 0)); for (let f = 0; f < 900; f++) { G.frame(1 / 30, true); if (!G.busy && f > 10) break; if (f % 20 === 0) await new Promise(r => setTimeout(r, 0)); } };
      C.own = true; C.parts = { ...parts, krilo: [3, 3] };
      await go('goljat'); const b = new THREE.Box3(), out = { car: G.cur.M.id }; G.cur.root.updateWorldMatrix(true, true);
      G.cur.root.traverse(o => { if (o.isMesh && o.visible) { o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
      out.top = +b.max.y.toFixed(2); out.inWay = !!D.laneWay(-1).way; out.outWay = !!D.laneWay(1).way;
      await go(last); C.own = own; C.parts = parts; out.back = G.cur.M.id === last; return out; });
    T.check('the GOLJAT with its high wing: in and out under the door\'s curtain by a clear way', R.car === 'goljat' && R.top > 3.6 && R.top < 3.9 && R.back && errors.length === n0, JSON.stringify({ R, err: errors.slice(n0, n0 + 3) }));
  }

  // 8b-2. N31: the cars that left drive on along the road outside, flat out at their own top speed, round the bend to the right,
  // the faster past the slower; with quick swaps ten or more at once, inside the drawing budget
  if (DEL === 4 && VSE) {
    const R = await page.evaluate(async () => { const G = Garage3D, D = G._dbg, O = __garage.ORDER, zR = (x) => 0.011 * Math.pow(Math.max(x - 36, 0), 2), px = (g) => { const sl = 0.022 * Math.max(g.x - 36, 0); return g.x - g.o * sl / Math.hypot(1, sl); };   // (x: along the road's axis; the car itself stands o to its side)
      __garage.closeMenu(); D.goneKeep = true; const last = __garage.S.car;
      const out = { max: 0, calls: 0, tris: 0, off: 0, close: 99, over: 0, pass: 0, bend: 0, left: 0, tops: {}, err: [] }, ord = {};
      const look = () => { const L = D.gone.filter(g => g.x > 16);
        if (D.gone.length >= out.max && D.gone.length) { G.frame(0); const c = D.stats.main + D.stats.post;   // (drawn: the main pass and the post pass, as the page's budget counts)
          if (D.gone.length > out.max || c > out.calls) { out.max = D.gone.length; out.calls = c; out.tris = D.stats.tris; } }
        for (const g of L) { out.off = Math.max(out.off, Math.abs(g.z - zR(g.x))); if (g.x > 60) { out.bend++; if (!(g.yaw < -0.2)) out.err.push('straight ' + g.id + ' x' + g.x.toFixed(0) + ' yaw' + g.yaw); }
          if (g.o < -0.7) out.left++; if (g.x > 100) { out.over = Math.max(out.over, g.v / g.top); (out.tops[g.id] = out.tops[g.id] || []).push(+(g.v / g.top).toFixed(2)); } }
        for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const p = L[a], q = L[b], d = Math.hypot(px(p) - px(q), p.z - q.z); if (d < out.close) { out.close = d; out.pair = [p, q].map(g => g.id + ' x' + g.x.toFixed(1) + ' z' + g.z.toFixed(1) + ' o' + g.o.toFixed(2) + ' ln' + g.ln + ' v' + g.v.toFixed(0) + '/' + g.top.toFixed(0)).join(' ~ '); }
          const k = p.id < q.id ? p.id + '>' + q.id : q.id + '>' + p.id, sg = Math.sign((p.id < q.id ? 1 : -1) * (p.s - q.s)); if (ord[k] && sg && ord[k] !== sg && Math.abs(p.o - q.o) > 1.5) out.pass++; if (sg) ord[k] = sg; } };
      const settle = async () => { for (let f = 0; f < 600; f++) { G.frame(1 / 30, true); if (!G.busy && f > 10) break; if (f % 20 === 0) await new Promise(r => setTimeout(r, 0)); } };
      if (last !== O[0]) { D.goneKeep = false; __garage.pickCar(O[0]); await new Promise(r => setTimeout(r, 0)); await settle(); D.goneKeep = true; }   // (from the first car on: the same cars each run, whatever stood on the table)
      let i = 0;
      for (let k = 0; k < 24; k++) { i = (i + 1) % O.length; __garage.pickCar(O[i]); await new Promise(r => setTimeout(r, 0)); for (let f = 0; f < 8; f++) { G.frame(1 / 30, true); look(); } }
      for (let f = 0; f < 240 && D.gone.length; f++) { G.frame(1 / 30, true); look(); if (f % 20 === 0) await new Promise(r => setTimeout(r, 0)); }
      out.after = D.gone.length; D.goneKeep = false; __garage.pickCar(last); await new Promise(r => setTimeout(r, 0));
      await settle();
      out.slow = Object.entries(out.tops).filter(([, a]) => Math.max(...a) < 0.5).map(([id, a]) => id + ':' + Math.max(...a)); out.n = Object.keys(out.tops).length; delete out.tops; return out; });
    T.check(`N31, the cars that left (${R.max} at once, ${R.calls} calls, ${R.tris} triangles): on the road round the bend to the right, flat out up to their own top speed, the faster past the slower, none through another`,
      R.max >= 10 && R.calls <= 300 && R.tris <= 900000 && R.off < 3.4 && R.bend > 50 && !R.err.length && R.n >= 10 && !R.slow.length && R.over < 1.6 && R.pass >= 1 && R.left > 0 && R.close > 1.7 && R.after === 0,
      JSON.stringify(R));
  }

  // 8b-3. N28, N29 (16. 12.): under the car on the lift (the Kolibri): the wheels with the parts' thick glowing outline (two meshes for
  // the four, in the wheels' colour); a part tapped there (the exhaust, the light under the car: shown on the car at once, the car built
  // anew): its menu open, the camera still under the car. (22. 12. 2026: no vehicle is in the schematic view any more, the Kolibri
  // shows its own underside in the plain view from below, tests/browser/garage-spodaj.test.mjs; the schematic view's code is still
  // there, so the test puts the Kolibri back in it for this block: Garage3D._dbg.und.cars)
  if (DEL === 4 && VSE) {
    const step = (n) => page.evaluate(async (n) => { for (let f = 0; f < n; f++) { Garage3D.frame(1 / 30, true); if (f % 20 === 0) await new Promise(r => setTimeout(r, 0)); if (f > 10 && !Garage3D.busy && n > 300) break; } }, n);
    const st = () => page.evaluate(() => ({ under: Garage3D.under, busy: Garage3D.busy, cy: +Garage3D.camera.position.y.toFixed(2) }));
    const was = await page.evaluate(() => { const c = __garage.S.cars.kolibri = __garage.S.cars.kolibri || {}, w = { car: __garage.S.car, own: c.own }; __garage.closeMenu(); c.own = true; Garage3D._dbg.und.cars.kolibri = 1; if (w.car !== 'kolibri') __garage.pickCar('kolibri'); return w; });
    await step(600); await page.evaluate(() => { Garage3D.lift(); }); await step(600); await step(40); await page.evaluate(() => Garage3D.frame(0));
    const H = await page.evaluate(() => { const o = []; Garage3D.cur.v.grp.traverse(m => { if (m.userData && m.userData.wheelHull) o.push({ vis: m.visible, n: m.geometry.attributes.position.count, col: m.material.color.getHex(), back: m.material.side === THREE.BackSide, ro: m.renderOrder }); });
      return { under: Garage3D.under, hull: o, calls: Garage3D._dbg.stats.main + Garage3D._dbg.stats.post, tris: Garage3D._dbg.stats.tris, marks: Garage3D.underMarks().map(m => ({ el: m.el, x: m.x, y: m.y })) }; });
    const R = [];
    for (const el of ['auspuh', 'luc_pod_avtom']) { const m = H.marks.find(q => q.el === el); if (!m) { R.push({ el, none: true }); continue; }
      const box = await page.evaluate(() => { const r = Garage3D.renderer.domElement.getBoundingClientRect(); return [r.left, r.top]; });
      await page.mouse.click(box[0] + m.x, box[1] + m.y); await page.waitForTimeout(250); await step(60); const a = await st(); a.el = await page.evaluate(() => __garage.menu && __garage.menu.el);
      await page.evaluate(() => __garage.closeMenu()); await step(30); const b = await st(); R.push({ el, open: a, shut: b }); }
    await page.evaluate(() => { if (Garage3D.under) Garage3D.lift(); }); await step(600);
    await page.evaluate((w) => { delete Garage3D._dbg.und.cars.kolibri; __garage.S.cars.kolibri.own = w.own; if (w.car !== 'kolibri') __garage.pickCar(w.car); }, was); await step(600); await step(240);   // (the camera home again and at rest before the next block's measures)
    T.check(`N29, under the car: the wheels with the parts' glowing outline (${H.calls} calls, ${H.tris} triangles)`,
      H.under && H.hull.length === 2 && H.hull.every(h => h.vis && h.back && h.n > 300 && h.col === 0x4cd964) && H.hull.some(h => h.ro === 3) && H.calls <= 300 && H.tris <= 900000, JSON.stringify({ hull: H.hull, calls: H.calls }));
    T.check('N28, under the car: a part tapped, its menu open, the camera still under the car (the parts shown on the car at once too)',
      R.length === 2 && R.every(r => r.open && r.open.under && r.open.cy < 1 && r.open.el === r.el && r.shut.under), JSON.stringify(R));
  }

  // 8c. lying down (640 × 360, 915 × 412; odlocitve 8. 11.: »4«, the cars' buttons at the bottom as upright): the whole garage between
  // the page's buttons: the regal under the buttons at the top, the car whole, the maquettes, the SERVICE button, the colour circles and
  // the plan chest's drawers over the cars' buttons (their names in them, whole)
  if (DEL === 4 && VSE) {
    const R = [];
    for (const [w, h] of [[640, 360], [915, 412]]) {
      await viewport(w, h, 600);
      // (P-CI 18. 12.: on a loaded machine the camera can still be on its way to the new frame after 600 ms: the same measure again, up to 4 s)
      let lay; for (let t = 0; t < 9; t++) { if (t) await page.waitForTimeout(500); lay = await page.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(), app = document.getElementById('g-app').getBoundingClientRect(), top = r('g-track').bottom - app.top - r('g-demo').height, low = r('g-prev').top - app.top;   // (the top line as without the MOCKUP row: odločitev B 19. 12.)
        const car = Garage3D.box('car'), b = ['mq0', 'mq1', 'mq2', 'service', 'col0', 'col7'].map(k => Garage3D.box(k)), d = Garage3D.drawers.els.map(e => Garage3D.box('drw:' + e)), wing = Garage3D.box('rgl:DOUBLE WING');
        const nm = [...document.querySelectorAll('.g-cb .nm')];
        // (the wing on the regal whole on the screen and to tap: no page button over its middle, its top near the top buttons; 18. 12.: lying at 640 x 360 it
        // stands beside the top buttons, its foot ~6 px over their line, so the old »foot no more than 4 px over it« failed though it was whole and free)
        const gl = Garage3D.renderer.domElement, gr = gl.getBoundingClientRect(),
          // (odločitev B 19. 12.: the MOCKUP row lies over the regal's top: the wing tapped at the middle of its part under the row, at least 10 px of it free)
          wy0 = wing && Math.max(gr.top + wing.y, r('g-demo').bottom), wy1 = wing && gr.top + wing.y + wing.h, wel = wing && document.elementFromPoint(gr.left + wing.x + wing.w / 2, (wy0 + wy1) / 2), wtap = !!wing && wing.y >= 0 && wy1 - wy0 >= 10 && wel === gl && wing.y < top + 0.15 * innerHeight;
        return { car: __garage.S.car, top: Math.round(top), low: Math.round(low), carY: car && [Math.round(car.y), Math.round(car.y + car.h)], b: b.map(x => x && [Math.round(x.y), Math.round(x.y + x.h)]), wing: wing && [Math.round(wing.y), Math.round(wing.h)], cam: [...Garage3D.camera.position.toArray().map(v => +v.toFixed(2)), Garage3D._dbg.zoom, +Garage3D.camera.fov.toFixed(1)],
          drw: Math.round(Math.max(...d.map(x => x ? x.y + x.h : 1e9))), names: nm.map(n => n.textContent), nmw: nm.map(n => [n.style.fontSize, n.scrollWidth, n.clientWidth, Math.round(n.parentElement.getBoundingClientRect().width)]),
          why: [!!car && car.y >= top - 2 && car.y + car.h <= low, b.every(x => x && x.y >= top && x.y + x.h <= low), d.every(x => x && x.y + x.h <= low + 2), wtap,
            nm.every(n => n.textContent.length > 1 && n.scrollWidth <= n.clientWidth + 1), !!document.querySelector('.g-namerow') && document.querySelector('.g-namerow').getBoundingClientRect().width <= 1].map(Number).join(''),
          ok: !!car && car.y >= top - 2 && car.y + car.h <= low && b.every(x => x && x.y >= top && x.y + x.h <= low) && d.every(x => x && x.y + x.h <= low + 2) && wtap
            && nm.every(n => n.textContent.length > 1 && n.scrollWidth <= n.clientWidth + 1) && !!document.querySelector('.g-namerow') && document.querySelector('.g-namerow').getBoundingClientRect().width <= 1 }; }); if (lay.ok) break; }
      R.push(lay);
      // (the guide's last step: a ring round each of the buttons for the other cars, its bubble beside them, clear of them)
      R.push(await page.evaluate(() => { __garage.guide(5); const el = document.getElementById('g-guide'), rings = [...el.querySelectorAll('.ring')].map(e => e.getBoundingClientRect()), bub = el.querySelector('.bub').getBoundingClientRect(); __garage.guide(6);
        return { rings: rings.map(r => [Math.round(r.left), Math.round(r.top), Math.round(r.width)]), bub: [Math.round(bub.left), Math.round(bub.top), Math.round(bub.width), Math.round(bub.bottom)], ok: rings.length === 2 && rings.every(r => r.width > 60 && bub.bottom <= r.top) }; }));
    }
    // (a menu at the bottom lying down: where it opens, not left low and small)
    R.push(await page.evaluate(async () => { __garage.openMenu({ el: 'turbo', key: 'rgl:TURBO' }); const el = document.getElementById('g-menu'); el.classList.add('bot'); await new Promise(r => setTimeout(r, 450));
      for (let i = 0; i < 40 && new DOMMatrix(getComputedStyle(el).transform).f !== 0; i++) await new Promise(r => setTimeout(r, 100));   // (its slide up over: on a loaded machine later than 450 ms)
      const t = new DOMMatrix(getComputedStyle(el).transform), b = el.getBoundingClientRect(); __garage.closeMenu(); return { menu: [t.a, t.f, Math.round(b.bottom), innerHeight], ok: t.a === 1 && t.f === 0 && b.bottom <= innerHeight && b.left === 0 && Math.round(b.right) === innerWidth }; }));   // (N23: from edge to edge, its foot on the window's lower edge, never under it)
    await viewport(412, 915, 600);
    T.check('lying down (640 × 360, 915 × 412): the regal under the buttons at the top, the car whole, the maquettes, SERVICE, the colour circles and the drawers over the cars\' buttons (their names in them); the guide\'s rings round the buttons for the other cars, its bubble beside them; a menu at the bottom where it opens', R.every(x => x.ok), JSON.stringify(R));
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
    // (the game's own track is a real one now (NEUPORABNO: not Jezero), so the address carries its country (Romunija); the TITAN is not the
    // player's car: the button's flag is grey, so the country is read from the profile (S.flag), where the garage keeps it, or leaves it
    // empty when it has no flag for that country (the chequered flag), never another one)
    const g = await fr.evaluate(() => ({ flag: document.getElementById('g-track').dataset.flag, sflag: __garage.S.flag, car: __garage.S.car, shown: Garage3D.info.car, color: Garage3D.info.color, money: __garage.S.money, demo: !document.getElementById('g-demo').classList.contains('off') }));
    T.check('from the game\'s car screen: the car (over its place, clear of the panel, "Tapni avto za garažo") tapped opens the garage with it, the TITAN in green; the profile kept (the same credits), the MOCKUP bar there',
      tap.on && tap.over && tap.clear && tap.hint === 'Tapni avto za garažo' && tap.car === 'titan' && tap.color === 5 && shown1 && /index\.html$/.test(url1) && (!dz || g.sflag === '' || g.sflag === dz) && g.car === 'titan' && g.shown === 'titan' && g.color === 0x2fa84f && g.money === before.money && g.demo,
      JSON.stringify({ tap, url1, dz, shown1, g, before }));
    await tapLate(fr, '.g-foot .g-btn-back');   // (closing the garage: tapLate, below)
    await page.waitForFunction(() => window.__game && __game.screen === 'car' && document.getElementById('garaza').classList.contains('off'), null, { timeout: 180000 });
    await page.waitForTimeout(300);
    const b = await page.evaluate(() => ({ screen: __game.screen, car: Core.MODELS[__game.S.car].id, name: document.getElementById('car-name').textContent, url: location.search, on: document.getElementById('car-garage').classList.contains('on') }));
    T.check('the garage\'s back button: the game\'s car screen again, on the TITAN (the address plain again)', b.screen === 'car' && b.car === 'titan' && b.name === 'TITAN' && b.url === '' && b.on, JSON.stringify(b));
  }
  // the garage's Izberi progo: grey on a car not the player's (the TITAN: buy or rent it first, answer 3 of 2. 11.); on the player's
  // car the game again, on its track screen with that car
  if (DEL === 4 && VSE) {
    const t0 = Date.now();
    await page.evaluate(() => { __game.onAction('car-garage'); });
    const fr = page.frame({ url: /garaza\.html\?vgrajena=1/ });
    await fr.waitForFunction(() => __garageEmbed.shown && Garage3D.ready && __garage.S.car === 'titan', null, { timeout: 60000 });
    const fast = Date.now() - t0;   // (the second open: the garage shown at once, no loading)
    const g0 = await fr.evaluate(() => { const b = document.getElementById('g-track'), S = __garage.S; return { car: S.car, off: b.disabled, txt: b.textContent, mine: Object.keys(S.cars).find(id => S.cars[id].own) || null }; });
    T.check('the garage\'s Izberi progo on the TITAN (not the player\'s): grey, "Najprej kupi ali najemi avto"', g0.car === 'titan' && g0.off && g0.txt === 'Najprej kupi ali najemi avto' && !!g0.mine && fast < 5000, JSON.stringify({ g0, fast }));
    await fr.evaluate((id) => __garage.pickCar(id), g0.mine); await run(fr);
    await tapLate(fr, '#g-track');
    await page.waitForFunction(() => window.__game && __game.screen === 'track', null, { timeout: 180000 });
    const t = await page.evaluate(() => ({ screen: __game.screen, car: Core.MODELS[__game.S.car].id, url: location.search }));
    T.check(`the garage's Izberi progo on the player's car (${g0.mine}): the game's track screen with it (the address plain again)`, t.screen === 'track' && t.car === g0.mine && t.url === '', JSON.stringify(t));
  }
  // #382 A1–A7 (the spec checked in the browser 15. 12.): a tap lights only its part, its menu; the user's »Kupi« short (D, mašina B)
  if (DEL === 5 && VSE) {
    // (the game with the garage's frame left first: its own drawing in the background took the runner's two cores, this part then stood for over 20 min)
    await page.goto('about:blank');
    const pa = await ctx.newPage(); const errA = []; pa.on('pageerror', e => errA.push(e.message));
    const tA = Date.now(); pa.on('console', m => { if (m.text().startsWith('del3 ')) console.log(`… ${m.text()} (${Math.round((Date.now() - tA) / 1000)} s)`); });
    await pa.setViewportSize({ width: 390, height: 845 }); await pa.goto(srv.base + '/garaza.html');
    await pa.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
    const A = await pa.evaluate(async () => { const g = __garage; document.querySelector('#g-guide').className = 'g-guide'; g.closeMenu(); g.hold = true; g.pickCar('kolibri');
      const adv = async (s) => { let t = 0; do { g.advance(0.25); t += 0.25; await new Promise(r => setTimeout(r, 0)); } while ((t < s || Garage3D.busy) && t < 200); return t; };
      const find = (f, y1 = 600) => { for (let y = 150; y < y1; y += 4) for (let x = 10; x < 385; x += 4) { const h = Garage3D.pick(x, y); if (h && f(h)) return [x, y]; } return null; };
      const st = () => ({ menu: g.menu && g.menu.el, tap: Garage3D.tapState, toast: (document.querySelector('.g-toast.on, #g-toast.on') || {}).textContent || '' });
      const tap = async (f, s = 1.5, y1) => { g.closeMenu(); await adv(0.75); const p = find(f, y1); if (!p) return null; const h = Garage3D.pick(...p); g.onTap(...p); await adv(s); return Object.assign({ h }, st()); };
      const R = {}; await adv(2);
      R.a1 = await tap(h => h.lamp != null, 1); if (R.a1) { R.a1.on = Garage3D.lampT(R.a1.h.lamp); R.a1.both = Garage3D.lampT(0) && Garage3D.lampT(1); const p = find(h => h.lamp === R.a1.h.lamp); g.onTap(...p); await adv(1); R.a1b = Object.assign({ on: Garage3D.lampT(R.a1.h.lamp), any: Garage3D.lampT(0) || Garage3D.lampT(1) }, st()); }
      const w0 = JSON.stringify(Garage3D.winState); R.a2 = await tap(h => h.key === 'car:win'); if (R.a2) R.a2.win = w0 !== JSON.stringify(Garage3D.winState);
      console.log('del3 a3'); R.a3 = await tap(h => h.key === 'car:door'); if (R.a3) R.a3.opened = !!Garage3D.opened;
      R.a4 = await tap(h => h.key === 'car:wheel'); if (R.a4) { g.onTap(5, 840); await adv(1.5); R.a4b = st(); }
      console.log('del3 a5'); R.a5 = await tap(h => h.el === 'krilo' || h.part === 'wing', 2);
      R.a6 = await tap(h => h.key === 'car:el' && h.el === 'ogledala', 1) || await tap(h => h.key === 'car:el' && h.el !== 'krilo', 1);
      console.log('del3 a6d'); R.a6d = await tap(h => h.kind === 'drw', 1, 700);   // (the drawers by the confirmed layout: lower, y 604–692 at 390 × 845)
      const m = g.menu; if (m) { const s0 = JSON.stringify(m.sel); g.tile(m.sel && m.sel[0] || 0, ((m.sel && m.sel[1]) || 0) + 1 & 3); await adv(0.5); R.a7 = { s0, s1: JSON.stringify(g.menu && g.menu.sel), prev: Garage3D.previewing || !!Garage3D.previewed };
        const c = g.S.cars[g.S.car]; c.own = true; g.S.money = 1e7; g.longFit = false; R.a7.ring0 = Garage3D.ring.rails; g.buyMenu(); let t = 0; while (Garage3D.busy && t < 30) { g.advance(0.1); t += 0.1; if (t > 0.45 && t < 0.55) R.a7.ringOn = Object.values(Garage3D.ring).every(Boolean); await new Promise(r => setTimeout(r, 0)); } R.a7.ring1 = Object.values(Garage3D.ring).some(Boolean); R.a7.busyT = +t.toFixed(1); R.a7.chip = g.chip ? JSON.stringify(g.chip) : ''; g.longFit = true; }
      console.log('del3 c15'); const nm = () => JSON.stringify((GarageVidez.mon.st.nums || []).map(r => r.map(q => q.t))); g.closeMenu(); g.pickCar('kolibri'); await adv(1);
      // (P847: each car its own picture on both screens: the rows over the number boxes another car's another picture, its wheels found)
      const VS = GarageVidez.mon.st, own = async (id) => { for (let i = 0; i < 40 && !(VS.own && VS.carId === id && VS.carKey === Garage3D.carKey(Garage3D.cur.spec)); i++) await new Promise(r => requestAnimationFrame(r)); };
      const sig = () => VS.screens.map(pm => { const c = pm.material.map.image, d = c.getContext('2d').getImageData(0, 0, c.width, Math.round(c.height * 0.6)).data; let h = 0; for (let i = 0; i < d.length; i += 4 * 97) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) >>> 0; return h; });
      console.log('del3 p847'); await own('kolibri'); const n0 = nm(), s0 = sig(), k0 = VS.carKey; g.pickCar('goljat'); await adv(1); await own('goljat');
      R.p847 = { own: VS.own, s0, s1: sig(), k0, k1: VS.carKey, meshes: VS.screens.length };
      R.c15 = { n0, n1: nm(), canvas: GarageVidez.mon.st.screens.every(pm => pm.material.map && pm.material.map.isCanvasTexture) };
      // (P847: the wings' colour passes slowly from the tap to the car's stop: no jump, never back, done exactly when the show ends)
      { const go = async (id) => { g.pickCar(id); const ps = []; let jump = 0, last = null, lateP = 1; for (let t = 0; t < 30; t += 0.1) { g.advance(0.1); await new Promise(r => setTimeout(r, 0)); const f = Garage3D.wingFade; if (f.now) { if (last) jump = Math.max(jump, ...f.now.map((v, i) => Math.abs(v - last[i]))); last = f.now.slice(); } ps.push(f.p); if (Garage3D.busy) lateP = f.p; if (!Garage3D.busy && !f.on) break; } return { ps, jump, lateP }; };
        await adv(6); const c0 = Garage3D.wingFade.col, w = await go('kondor'), f = Garage3D.wingFade;
        R.wing = { c0, c1: f.col, want: Garage3D.cur.spec.color, on: f.on, n: w.ps.length, first: w.ps[0], mid: w.ps[w.ps.length >> 1], mono: w.ps.every((p, i) => !i || p >= w.ps[i - 1] - 1e-9), jump: +w.jump.toFixed(3), lateP: w.lateP };
        g.pickCar('goljat'); await adv(10); await own('goljat'); }
      for (const k in R) if (R[k] && R[k].h) R[k].h = { kind: R[k].h.kind, key: R[k].h.key, el: R[k].h.el };
      return R; });
    const J = (o) => JSON.stringify(o);
    const a1 = A.a1, a1b = A.a1b; T.check('A1 a lamp tapped: both lamps on (#1766), the lamps\' menu, no veil, only the lamp lit; tapped again: both off, the menu shut', !!a1 && a1.on && a1.both && /^(zarometi|zadnje_luci)$/.test(a1.menu) && a1.tap.dim && a1.tap.lit && a1.tap.own > 0 && !!a1b && !a1b.on && !a1b.any && !a1b.menu, J({ a1, a1b }));
    T.check('A2 a door\'s window tapped: down or up, the windows\' menu, only the window lit', !!A.a2 && A.a2.win && A.a2.menu === 'zatemnitev' && A.a2.tap.dim && A.a2.tap.lit && A.a2.tap.own > 0, J(A.a2));
    T.check('A3 a door tapped: open, the doors\' menu', !!A.a3 && A.a3.opened && A.a3.menu === 'vrata', J(A.a3));
    T.check('A4 a wheel tapped: the tyres\' menu, the 4 wheels out and lit; a tap elsewhere: the menu shut, the wheels back', !!A.a4 && A.a4.menu === 'gume' && A.a4.tap.wheels > 0.9 && !!A.a4b && !A.a4b.menu && A.a4b.tap.wheels < 0.1, J({ a4: A.a4, a4b: A.a4b }));
    T.check('A5 the wing tapped: the wing\'s menu, no veil, only the wing lit', !!A.a5 && A.a5.menu === 'krilo' && A.a5.tap.dim && A.a5.tap.lit && A.a5.tap.own > 0, J(A.a5));
    T.check('A6 a mirror (or another part) tapped: only it lit and its menu; a drawer tapped: its menu, the drawer lit, no word to buy the car first', !!A.a6 && !!A.a6.menu && A.a6.tap.own > 0 && A.a6.tap.lit && !!A.a6d && !!A.a6d.menu && A.a6d.tap.drw > 0 && !/Najprej kupi avto/.test(A.a6d.toast), J({ a6: A.a6, a6d: A.a6d }));
    T.check('B11 the ring (bridge, arms, chamber) hidden at rest, seen only while the machine works', !!A.a7 && A.a7.ring0 === false && A.a7.ringOn === true && A.a7.ring1 === false, J(A.a7));
    T.check('A7 another tile: chosen and seen on the car at once; »Kupi«: the short machine (≈ 2 s, at most 3 s), KONČANO', !!A.a7 && A.a7.s0 !== A.a7.s1 && !!A.a7.prev && A.a7.busyT > 0.5 && A.a7.busyT <= 3, J(A.a7));
    T.check('C15 the screens\' numbers the car\'s own (KOLIBRI and GOLJAT differ), drawn on the pictures', !!A.c15 && A.c15.n0 !== A.c15.n1 && A.c15.n0.length > 10 && A.c15.canvas, J(A.c15));
    T.check('P847 the wings\' colour passes slowly with the car\'s arrival (starts at the tap, never back, no jump, the car\'s colour when it stands)', !!A.wing && A.wing.c0 !== A.wing.c1 && A.wing.c1 === A.wing.want && !A.wing.on && A.wing.n > 15 && A.wing.first < 0.2 && A.wing.mid > 0.05 && A.wing.mid < 1 && A.wing.mono && A.wing.jump < 0.12 && A.wing.lateP > 0.85, J(A.wing));
    T.check('P847 the screens\' pictures the car\'s own (KOLIBRI and GOLJAT: both screens differ), drawn in the screens\' canvases', !!A.p847 && A.p847.own && A.p847.k0 !== A.p847.k1 && A.p847.s0[0] !== A.p847.s1[0] && A.p847.s0[1] !== A.p847.s1[1] && A.p847.meshes === 2, J(A.p847));
    // N14 (the user's decision 15. 12.): the stripes' colour and the car's number in the decals' drawer (out of the paint's menu, gone with N13):
    // a kit body: the stripes' row (auto, the garage's colours, none), a tap at once on the car and saved; the number by + and −, saved; a
    // car with no kit body: no stripes' row, the number's still
    const N14 = await pa.evaluate(async () => { const g = __garage, tick = () => new Promise(r => setTimeout(r, 0)), q = (s) => document.querySelector('#g-menu ' + s), saved = (id) => (g.S.mode === 'game' ? JSON.parse(localStorage.getItem('tdgp-career')).garage.cars[id] : JSON.parse(localStorage.getItem('apex-garage')).cars[id]) || {};
      const kit = Core.MODELS.find(M => M.kit && g.ORDER.includes(M.id)).id, plain = Core.MODELS.find(M => !M.kit && g.ORDER.includes(M.id)).id, o = { kit, plain };
      const open = async (id) => { g.closeMenu(); g.pickCar(id); for (let i = 0; i < 80 && (i < 4 || Garage3D.busy); i++) { g.advance(0.25); await tick(); } g.S.cars[id].own = true; g.openMenu({ el: 'nalepke', key: 'drw:nalepke' }); await tick(); };
      await open(kit); o.rows = document.querySelectorAll('#g-menu .g-vr').length; o.sw = document.querySelectorAll('#g-menu .g-sw').length; o.auto = !!q('[data-sc="-1"].sel'); o.s0 = String(Garage3D.cur.spec.stripe);
      q('[data-sc="2"]').click(); await tick(); g.advance(0.25); await tick(); o.sel = !!q('[data-sc="2"].sel'); o.sc = saved(kit).sc; o.s1 = String(Garage3D.cur.spec.stripe); o.menu = g.menu && g.menu.el;
      q('[data-sc="off"]').click(); await tick(); g.advance(0.25); await tick(); o.off = saved(kit).stripe === false && Garage3D.cur.spec.stripe === false;
      q('[data-sc="-1"]').click(); await tick(); g.advance(0.25); await tick(); o.back = Garage3D.cur.spec.stripe === true && g.S.cars[kit].sc === -1;
      const n0 = +q('.g-nm').textContent; q('[data-num="1"]').click(); o.n0 = n0; o.n = +q('.g-nm').textContent; o.num = saved(kit).num; q('[data-num="-1"]').click(); o.n2 = +q('.g-nm').textContent; g.S.cars[kit].num = 0;
      await open(plain); o.prow = document.querySelectorAll('#g-menu .g-vr').length; o.psc = !!q('[data-sc]'); o.pnm = !!q('.g-nm'); g.closeMenu(); return o; });
    T.check('N14 the stripes\' colour and the number in the decals\' drawer: a kit body its stripes\' row (auto, ' + (N14.sw || 0) + ' colours, none), a tap at once on the car and saved, the menu kept; the number + and −, saved; no stripes\' row on a car with no kit body',
      N14.rows === 2 && N14.sw >= 8 && N14.auto && N14.sel && N14.sc === 2 && N14.s1 !== N14.s0 && N14.menu === 'nalepke' && N14.off && N14.back && N14.n === N14.n0 % 99 + 1 && N14.num === N14.n && N14.n2 === N14.n0 && N14.prow === 1 && !N14.psc && N14.pnm, JSON.stringify(N14));
    // #1766 (the review 22. 12.): a part's menu shut by a tap elsewhere frees the lit overlay, never the body's own buffers it shares (the body's
    // picture went on standing, a lid drawn open for good); and a question where a point lies (pick) switches nothing, only the tap does
    const LF = await pa.evaluate(async () => { const g = __garage, tick = () => new Promise(r => setTimeout(r, 0)), run = async (n) => { for (let i = 0; i < n && (i < 4 || Garage3D.busy); i++) { g.advance(0.25); await tick(); } };
      const grab = () => { Garage3D.frame(0); const c = Garage3D.renderer.domElement, d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const x = d.getContext('2d'); x.drawImage(c, 0, 0); return x.getImageData(0, 0, d.width, d.height).data; };
      const dif = (A, B) => { let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) > 24 || Math.abs(A[i + 1] - B[i + 1]) > 24 || Math.abs(A[i + 2] - B[i + 2]) > 24) n++; return n; };
      const moved = () => { const P = Garage3D.cur.v.body.geometry.attributes.position, keep = P.array.slice(), a = grab(); for (let i = 1; i < P.array.length; i += 3) P.array[i] += 0.3; P.needsUpdate = true; const b = grab(); P.array.set(keep); P.needsUpdate = true; grab(); return dif(a, b); };
      const hit = async (m) => { const p = g.G.pick; g.G.pick = () => m; try { g.onTap(0, 0); } finally { g.G.pick = p; } await run(16); };
      g.closeMenu(); g.pickCar('kolibri'); await run(80); g.S.cars.kolibri.own = true; const o = { px0: moved() };
      await hit({ key: 'car:trunk', part: 'trunk' }); o.menu = g.menu && g.menu.el; await hit(null); o.shut = !g.menu; o.px1 = moved();
      const V = window.GarageVidez, c0 = V.classic(), t0 = performance.now(); let z = null, n = 0; for (let y = 0; y < innerHeight; y += 8) for (let x = 0; x < innerWidth; x += 8) { const h = Garage3D.pick(x, y); n++; if (h && h.kind === 'zaslon') z = z || [x, y]; }
      o.ms = Math.round(performance.now() - t0); o.n = n; o.z = z; o.same = V.classic() === c0; if (z) { g.onTap(z[0], z[1]); o.tap = V.classic() !== c0; g.onTap(z[0], z[1]); o.back = V.classic() === c0; } return o; });
    T.check('#1766 a part\'s menu shut by a tap elsewhere: the body\'s picture still follows its arrays (its GL buffers kept)', LF.px0 > 500 && !!LF.menu && LF.shut && LF.px1 > LF.px0 / 2, JSON.stringify(LF));
    T.check('#1766 a question where a point lies (pick) switches no screen and stays fast (' + LF.n + ' points in ' + LF.ms + ' ms); the tap on a screen switches both, again back', LF.same && !!LF.z && LF.tap && LF.back && LF.ms < 20000, JSON.stringify(LF));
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
