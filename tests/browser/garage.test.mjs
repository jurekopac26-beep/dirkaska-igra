// The garage (garaza.html): the workshop over the whole screen (the page's buttons over it: Izberi progo and the coins at the top, the
// car's name, the cars before and after it, back and Izberi at the bottom), the guide on the first visit; the regal behind the car (the
// names on its prisms in British English, its cost), the cabinet before it (the three cars' maquettes, the signs, the SERVICE
// button, its eight drawers: each its element's menu, out under it), the colour circles, the lift's plate; ring 9 over the car with its two hanging arms (no robot nor stand on the floor), the
// chamber's glass; the camera (left and right only); a tap on a part: its menu (four tabs with their prices, four tiles, the chosen one
// blue and the others orange in the picture too, the new part seen through on the car, at the bottom when at the top it would cover
// the part), buying (coins, the tyres on offer, the stock part back), the parts put on by the ring's arms (off the regal, out of a drawer,
// on the trolley: sklops 7 and 8), the four upgrades from the parts (the chip over the car: MOČ
// with its bolt, x kW → y kW); the service by the arms (its price by the wear and the car's worth; the PICO, the FORMULA, the KAMEN
// lorry; at its end the chip: STANJE with its wrench, x % → 100 %), the paint in the glass chamber; the view from below (its button, back); the English page;
// every car of the game's fleet with all its parts (the lift's pads); the wide vehicles' way in and out; the garage opened from the
// game's car screen and its back and Izberi progo buttons. The animations run on a clock the test steps itself (software WebGL is
// slow). Zero page errors allowed.
//   node tests/browser/garage.test.mjs
import { serve, launch, checker } from './lib.mjs';

const T = checker('garage');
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
    T.check('the guide on the first visit: 6 steps (the regal, the cars on the cabinet, its drawers, the service, the paint, the other cars), each with its ring (the last two: the buttons for the cars before and after); then gone, remembered', g.on && g.steps.length === 6 && g.steps.every((s, i) => s.ring === (i === 5 ? 2 : 1)) && g.steps[0].t === 'Deli na regalu' && g.steps[2].t === 'Predali' && !g.after && g.saved === 1, JSON.stringify(g));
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
  const menuDom = () => page.evaluate(() => { const m = document.getElementById('g-menu'); return { on: m.classList.contains('on'), bot: m.classList.contains('bot'), tabs: [...m.querySelectorAll('.g-mt button')].map(b => [b.querySelector('b').textContent, b.querySelector('small').textContent.replace(/\u00a0/g, ' '), b.classList.contains('sel')]),
    tiles: [...m.querySelectorAll('.g-tl')].map(b => ({ n: b.querySelector('b') ? b.querySelector('b').textContent : b.getAttribute('aria-label'), p: b.querySelector('i') ? b.querySelector('i').textContent.replace(/\u00a0/g, ' ') : '', sel: b.classList.contains('sel'), fit: b.classList.contains('fit'), old: !!b.querySelector('s') })),
    buy: m.querySelector('.buy') && m.querySelector('.buy').textContent.replace(/\u00a0/g, ' '), can: m.querySelector('.buy') && !m.querySelector('.buy').disabled, stock: !!m.querySelector('[data-mact="stock"]'), rect: m.getBoundingClientRect().toJSON() }; });
  // the view from below (»Pogled od spodaj«): its button puts the car up and the camera under it, looking up at its bottom; the same
  // button, the back button, Escape and the phone's Back take it down again, the garage still there; a swap leaves it by itself
  {
    const st = () => page.evaluate(() => { const c = Garage3D.camera, d = c.getWorldDirection(new THREE.Vector3()), b = Garage3D._dbg.carBox, r = Garage3D._dbg.rig, B = document.getElementById('g-und'), q = B.getBoundingClientRect();
      const k = typeof b === 'function' ? b() : b, e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2);
      return { under: Garage3D.isUnder, inner: (g => g.userData.N ? g.drawRange.count === g.userData.N : null)(Garage3D.cur.v.body.geometry), lift: Garage3D.info.lift, w: q.width, h: q.height, top: B === e || B.contains(e), on: B.getAttribute('aria-pressed'), name: B.getAttribute('aria-label'), cam: c.position.toArray().map(v => +v.toFixed(3)), up: +d.y.toFixed(3),
        in: c.position.x > k.x0 && c.position.x < k.x1 && Math.abs(c.position.z) < k.hw + 0.1 && c.position.y < k.bot - 0.7 && c.position.y > 0.1, rig: [r.pitch, r.dist, r.tx, r.ty, r.tz, r.fov], menu: !!__garage.menu }; });
    const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-3), s0 = await st(), out = {};
    const home = (s) => !s.under && !s.inner && s.lift < 0.001 && s.on === 'false' && near(s.rig, s0.rig) && s.cam[1] > 1;
    const seen = (s) => s.under && s.inner !== false && s.in && s.up > 0.5 && s.lift > 1 && s.on === 'true';
    await page.click('#g-und'); await run(); const u = await st();
    T.check('the view from below: its button at least 40 x 40 px, on top; pressed, the car up on the lift, the camera under it (within its length and width, over the floor), looking up at its bottom', s0.w >= 40 && s0.h >= 40 && s0.top && s0.name === 'Pogled od spodaj' && home(s0) && seen(u), JSON.stringify({ s0, u }));
    const onCar = await page.evaluate(() => { const h = Garage3D.pick(206, 400); __garage.onTap(206, 400); return !!h && h.kind === 'car'; }); out.tap = await st(); out.tap.car = onCar;   // (between the lift's arms)
    await page.click('#g-und'); await run(); out.button = await st();
    // (the lift itself tapped: its plate, and its column where the car does not hide it: the same view; the lift again: down)
    const lt = {}; for (const where of ['plate', 'column']) {
      const at = await page.evaluate((where) => { const G = Garage3D, b = G.box('lift'); if (where === 'plate') return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
        const cv = G.renderer.domElement.getBoundingClientRect(), hits = [];
        for (let y = 0.2; y < 3; y += 0.05) { const p = new THREE.Vector3(0, y, -1.56).project(G.camera), x = (p.x + 1) / 2 * cv.width, q = (1 - p.y) / 2 * cv.height, h = G.pick(x, q); if (h && h.key === 'lift' && !(x > b.x && x < b.x + b.w && q > b.y && q < b.y + b.h)) hits.push({ x, y: q }); }
        return hits.length ? Object.assign({ n: hits.length }, hits[hits.length >> 1]) : null; }, where);
      lt[where] = at; if (!at) continue; await page.evaluate(a => __garage.onTap(a.x, a.y), at); await run(); lt[where + 'In'] = await st();
      const dn = await page.evaluate(() => { const G = Garage3D, cv = G.renderer.domElement.getBoundingClientRect(), l = []; for (let y = 4; y < cv.height; y += 8) for (let x = 4; x < cv.width; x += 8) { const h = G.pick(x, y); if (h && h.kind === 'lift') l.push({ x, y }); } return l.length ? Object.assign({ n: l.length }, l[l.length >> 1]) : null; }); lt[where + 'Arms'] = dn;
      if (dn) { await page.evaluate(a => __garage.onTap(a.x, a.y), dn); await run(); } lt[where + 'Out'] = await st(); }
    T.check('the lift tapped, on its plate or on its column: the car up, seen from below; the lift tapped again: down, the camera where it was', !!lt.plate && !!lt.column && lt.plateArms && lt.plateArms.n * 64 > 44 * 44 * 4 && seen(lt.plateIn) && home(lt.plateOut) && seen(lt.columnIn) && home(lt.columnOut), JSON.stringify(lt));
    const leave = async (k, f) => { await page.click('#g-und'); await run(); out['in_' + k] = seen(await st()); await f(); await page.waitForFunction(() => !Garage3D.isUnder, null, { timeout: 30000 }); await run(); out[k] = await st(); };
    await leave('back', () => page.click('.g-foot .g-btn-back')); await leave('escape', () => page.keyboard.press('Escape')); await leave('phone', () => page.evaluate(() => { history.back(); }));
    T.check('the view from below: a tap on the car opens no menu; left by the same button, the back button, Escape and the phone\'s Back: the car down, the camera where it was, the garage still there', out.tap.car && out.tap.under && !out.tap.menu && home(out.button) && out.in_back && home(out.back) && out.in_escape && home(out.escape) && out.in_phone && home(out.phone) && /garaza\.html/.test(page.url()), JSON.stringify(out));
    await viewport(915, 412, 100); await page.click('#g-und'); await run(); const w = await st(); await viewport(412, 915, 100); await page.evaluate(() => { __garage.advance(0.1); }); const t = await st();
    await page.evaluate(() => { const c = __garage.S.car; window.__was = c; __garage.pickCar(__garage.ORDER.find(id => id !== c)); }); await run(); const v = await st();
    await page.evaluate(() => { __garage.pickCar(window.__was); }); await run();
    T.check('the view from below lying down too, aimed again when the phone is turned; another car chosen: first out of it, then the swap', seen(w) && w.top && w.w >= 40 && seen(t) && home(v), JSON.stringify({ w, t, v }));
  }
  // (the last fit by the arms (sklops 7 and 8): its steps (Garage3D's FIT.log), its plan, where the old part went, the arms parked, the regal
  // in the picture still, the parts back on the regal, the trolley, the chip)
  // (a fit's log: its steps; of the wheels' show (all four wheels, a job each) also: where each old part was put, the wheels changed, the
  // old tyres taken off their rims, the jobs as planned (their part's source, the way it goes on, virt: a rear wheel drawn with the body))
  const fitOf = () => page.evaluate(() => { const D = Garage3D._dbg, L = D.FIT.log, st = (k) => L.find(q => q.step === k) || {}, all = (k) => L.filter(q => q.step === k);
    return { log: L.map(q => q.step).join(), plan: st('plan'), rgl: (L.find(q => q.step === 'grab' && q.rgl != null) || {}).rgl, put: st('put').where, puts: all('put').map(q => q.where).sort().join(), swaps: all('swap').length, offs: all('off').length,
      jobs: (st('plan').jobs || []).map(j => j.arm + ':' + j.src + ':' + j.mode + (j.virt ? ':virt' : '')).join(), old: st('swap').old, parked: D.fx.parked, stay: !!D.RGL.P.stay, ret: D.RGL.ret.length, cart: D.cart, cartB: D.cartB, lamp: D.FIT.lamp, chip: document.getElementById('g-chip').textContent }; });

  // 0. a fresh garage: the real profile (the career's, odlocitve denarnica-mockup 1): Kariera marked in the MOCKUP row, the career's
  // 10.000 coins and its PICO TURBO, no reset; then the mockup's Polna igra for the rest (its own test money: 11.500, a worn PICO)
  // (the career shared with the game: tests/browser/denarnica.test.mjs)
  {
    const r = await page.evaluate(() => { const S = __garage.S; return { mode: S.mode, money: S.money, car: S.car, own: Object.keys(S.cars).filter(id => S.cars[id].own), coins: document.getElementById('g-money').textContent,
      sel: [...document.querySelectorAll('#g-modes button.sel')].map(b => b.dataset.mode), reset: getComputedStyle(document.querySelector('#g-demo [data-act="reset"]')).display }; });
    T.check('a fresh garage opens on the real profile (the career\'s): Kariera marked in MOCKUP, 10.000 coins, the PICO TURBO its only car, no reset', r.mode === 'game' && r.money === 10000 && r.coins === '10.000' && r.car === 'pico' && r.own.join() === 'pico' && r.sel.join() === 'game' && r.reset === 'none', JSON.stringify(r));
    await page.evaluate(() => document.querySelector('#g-modes [data-mode="full"]').click()); await run();
    const f = await page.evaluate(() => ({ mode: __garage.S.mode, sel: [...document.querySelectorAll('#g-modes button.sel')].map(b => b.dataset.mode), reset: getComputedStyle(document.querySelector('#g-demo [data-act="reset"]')).display, career: localStorage.getItem('tdgp-career') && JSON.parse(localStorage.getItem('tdgp-career')).money }));
    T.check('Polna igra: the mockup\'s profile marked, its reset there, the career untouched (10.000)', f.mode === 'full' && f.sel.join() === 'full' && f.reset !== 'none' && (f.career == null || f.career === 10000), JSON.stringify(f));
  }

  // 1. the page: a fresh profile (the full game: 11.500, the PICO TURBO), the car on the table, the page's buttons over the workshop
  // (the whole screen), the room drawn in a sensible number of draws
  {
    const u = await ui(), calls = await page.evaluate(() => { __garage.advance(0.1); return Garage3D.renderer.info.render.calls; });
    T.check('opens: 11.500 by the gold coin, PICO TURBO on the turntable, the go button "Izberi", Izberi progo at the top (a flag, no words: no track known yet, a chequered one)', u.money === '11.500' && u.name === 'PICO TURBO' && u.info.car === 'pico' && u.go === 'Izberi' && u.track === 'Izberi progo' && u.flag, JSON.stringify({ money: u.money, name: u.name, car: u.info.car, go: u.go }));
    const L0 = await page.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(), st = r('g-stage'), app = document.getElementById('g-app').getBoundingClientRect(), cr = r('g-cr'), hd = document.querySelector('.g-head').getBoundingClientRect();
      const pv = r('g-prev'), nx = r('g-next'), go = r('g-go'), row = document.querySelector('.g-namerow').getBoundingClientRect(), nm = [...document.querySelectorAll('.g-cb .nm')];
      return { full: Math.abs(st.top - app.top) < 1 && Math.abs(st.bottom - app.bottom) < 1 && Math.abs(st.width - app.width) < 1, coin: +(cr.width / (hd.width - 28)).toFixed(2), cars: pv.bottom <= go.top && nx.bottom <= go.top && Math.abs(pv.top - nx.top) < 1 && pv.right < nx.left,
        names: nm.map(n => n.textContent), named: nm.every(n => n.textContent.length > 1 && n.textContent !== 'PICO TURBO' && n.scrollWidth <= n.clientWidth + 1), row: row.width <= 1 && row.height <= 1,
        imgs: [...document.querySelectorAll('.g-cb .th img')].length, shift: Garage3D.camera.view ? Garage3D.camera.view.offsetY : 0 }; });
    T.check('the workshop over the whole page, raised (its picture shifted up), the coins\' button a third of the top, the two cars\' buttons (their names in them, the car\'s own only for the ear) over back and Izberi', L0.full && L0.shift > 30 && L0.coin > 0.3 && L0.coin < 0.37 && L0.cars && L0.named && L0.row, JSON.stringify(L0));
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
    T.check('the regal\'s cost: 3 meshes (the frame and parts, the atlas, the shadows) under 60k vertices, the old wall one more; the first view\'s main pass under 90 draws and 150k triangles (' + RG.main + ', ' + RG.tris + ')',
      RG.meshes === 3 && RG.verts < 60000 && RG.wall > 0 && RG.wall < 2000 && RG.main < 90 && RG.tris < 150000, JSON.stringify({ meshes: RG.meshes, verts: RG.verts, wall: RG.wall, main: RG.main, tris: RG.tris }));
    // the cabinet before the car and the colour circles: every thing to tap on the screen in the first view, clear of the page's buttons,
    // at least 40 x 40 px to a tap (the small ones' places grown round their middles: pick)
    const FR = await page.evaluate(() => { const G = Garage3D, st = document.getElementById('g-stage').getBoundingClientRect(), low = document.getElementById('g-low').getBoundingClientRect(), head = document.querySelector('.g-head').getBoundingClientRect();
      const keys = ['mq0', 'mq1', 'mq2', 'service', 'lift', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'col' + i), 'rgl:TURBO', 'rgl:SNOW', 'rgl:GT WING', ...G.drawers.els.map(e => 'drw:' + e)], out = {};
      for (const k of keys) { const b = G.box(k), cx = b.x + b.w / 2, cy = b.y + b.h / 2, h = G.pick(cx, cy); out[k] = { on: cx > 0 && cx < st.width && cy > head.bottom - st.top && cy < low.top - st.top, hit: h && h.key === k, w: Math.round(b.w), h: Math.round(b.h) }; }
      return out; });
    const bad = Object.entries(FR).filter(([k, q]) => !q.on || !q.hit);
    T.check('the first view: the 3 maquettes, the SERVICE button, the lift\'s plate, the 8 colour circles, the regal\'s parts and the cabinet\'s 8 drawers on the screen between the page\'s buttons, each tapped at its middle picked', !bad.length, JSON.stringify(bad.length ? bad : FR));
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
  {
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
    T.check('an arm to a point over the bonnet (its pad there, ' + d.toFixed(3) + ' m off), back to its rest; never out of the ring (|x| <= 2.7, |z| <= 2.1)', d < 0.01 && go.parked && r.ax <= 2.701 && r.az <= 2.081, JSON.stringify({ go, r }));
  }
  // 1b. the camera: dragged left or right it goes round the car; up and down, the wheel, a pinch: nothing (no zoom, the height stays)
  {
    const box = await page.evaluate(() => { const r = document.getElementById('g-gl').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    const cam = () => page.evaluate(() => { __garage.advance(1); const p = Garage3D.camera.position, R = Garage3D._dbg.rig; return { x: p.x, y: p.y, z: p.z, d: Math.hypot(p.x - R.tx, p.z - R.tz) }; });   // (its distance from the point it goes round)
    // (held still at the end: no swing after it; small turns: the camera stays clear of the walls)
    const drag = async (dx, dy) => { await page.mouse.move(box.x, box.y); await page.mouse.down(); for (let i = 1; i <= 7; i++) await page.mouse.move(box.x + dx * Math.min(1, i / 6), box.y + dy * Math.min(1, i / 6)); await page.mouse.up(); };
    const c0 = await cam();
    await drag(0, 120);
    const c1 = await cam(), same = Math.hypot(c1.x - c0.x, c1.z - c0.z) < 0.02 && Math.abs(c1.y - c0.y) < 0.03;
    await page.mouse.move(box.x, box.y); await page.mouse.wheel(0, 600); const cw = await cam(), further = cw.d > c0.d + 0.5;   // (the wheel: further (the zoom, 8d))
    await page.evaluate(() => { Garage3D._dbg.zoom = 1; });
    await drag(-30, 20); await page.mouse.move(box.x, box.y); await page.mouse.wheel(50, 0);
    const c2 = await cam(), round = Math.hypot(c2.x - c0.x, c2.z - c0.z) > 1 && Math.abs(c2.y - c0.y) < 0.03 && Math.abs(c2.d - c0.d) < 0.03;
    T.check('the camera: a drag up and down does nothing, the wheel takes it further; left and right (a drag, a sideways scroll) it goes round, its height and distance kept', same && further && round, JSON.stringify({ c0, c1, cw, c2 }));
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
  // wrench under the car up on the lift; the far one: the brush and the pad over the bonnet, the lamp under the car), on the PICO, the
  // FORMULA (low, open) and the KAMEN lorry (tall, wide): every item done, in its order, its cues met (none late), clean, no scratches,
  // the engine mended; the arms in the ring all along, parked after; the lift down, the table never turning
  for (const id of ['pico', 'formula', 'kamen']) {
    if (id !== 'pico') { await page.evaluate((id) => Garage3D.show(Object.assign({}, Garage3D.cur.spec, { M: Core.MODELS.find(m => m.id === id) })), id); await page.evaluate(() => __garage.advance(0.5)); }
    await page.evaluate(() => { Garage3D._dbg.svcRun(['clean', 'body', 'engine']); }); const r = await run();
    const sv = await page.evaluate(() => { const D = Garage3D._dbg, S = D.svc; return { done: S.done.map(d => d.kind).join(), late: S.log.filter(q => /^late/.test(q[1])).map(q => q[1]), parked: D.fx.parked, info: Garage3D.info, cue: Object.keys(S.cue).length, plans: S.plans, beams: S.fx.beams, oil: S.fx.oil }; });
    T.check(`the service on the ${id.toUpperCase()} by the arms: wash, body, engine in a row (${r.t} s), no cue late; clean, no scratches; the lift up (${r.lift.toFixed(2)} m) and down; the arms in the ring (lowest ${r.low} m), parked after`,
      sv.done === 'clean,body,engine' && !sv.late.length && sv.parked && sv.info.dirt === 0 && sv.info.scr === 0 && sv.info.lift === 0 && r.lift >= 1.3 && r.table === 0 && r.ang === 0 && r.ax <= 2.701 && r.az <= 2.081 && r.low >= 0.3 && r.t < 60 && !sv.beams.some(Boolean) && !sv.oil,
      JSON.stringify({ r, sv }));
  }
  // the view from below: a car whose model has no bottom of its own keeps the plain plate (ownBottom false), one with it does not: every
  // vehicle whose file (the P206's: the LEV's, the CISTERNA's: the TITAN's) speaks of no underside but those modelled closed below and the two open ones (closed); and boxes over the plate: a roof alone, a floor
  // 0.3 and 0.85 m over it (0.85: a lorry's own floor, in a low car its inside); a floor in the inner block only (past the draw range):
  // found, the draw range left as it was
  {
    const o = await page.evaluate(async () => { const D = Garage3D._dbg, was = Garage3D.cur.spec, closed = ['formula', 'lm', 'kolibri', 'kozorog', 'skobec', 'strelica', 'mravlja', 'lev', 'zlatica', 'mrmot'], out = { bad: [], plain: 0, own: 0, box: {} };
      const text = {}; await Promise.all(Core.MODELS.map(async M => { text[M.id] = M.def ? await (await fetch('js/cars/' + M.id + '.js')).text() : ''; }));
      const box = (cv, top, floor) => { const g = new THREE.Group(), P = new THREE.Box3().setFromObject(cv.under), w = P.max.x - P.min.x, d = P.max.z - P.min.z, m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
        for (const y of [top, floor]) if (y) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), m); q.position.set((P.min.x + P.max.x) / 2, P.min.y + y, 0); g.add(q); } g.updateMatrixWorld(true); return D.ownBottom({ root: cv.root, under: cv.under, v: { bodyG: g } }); };
      const inBox = (cv, floor) => { const P = new THREE.Box3().setFromObject(cv.under), w = P.max.x - P.min.x, d = P.max.z - P.min.z, pos = [];
        for (const y of [1.1, floor]) { const q = new THREE.BoxGeometry(w, 0.02, d).toNonIndexed(); q.translate((P.min.x + P.max.x) / 2, P.min.y + y, 0); pos.push(...q.attributes.position.array); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.userData = { N: 72, outerN: 36 }; g.setDrawRange(0, 36);
        const body = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), bodyG = new THREE.Group(); bodyG.add(body); bodyG.updateMatrixWorld(true);
        return [D.ownBottom({ root: cv.root, under: cv.under, v: { bodyG, body } }), g.drawRange.count]; };
      for (const M of Core.MODELS) { Garage3D.show(Object.assign({}, was, { M })); const cv = Garage3D.cur, own = D.ownBottom(cv);
        if (closed.includes(M.id)) { if (!own) out.bad.push(M.id); out.own++; } else if (((M.def && M.def.look) || {}).ownBottom == null && !/from below|underside|\bdno\b/i.test(text[M.id] + (text[{ p206: 'lev', cisterna: 'titan' }[M.id]] || ''))) { if (own) out.bad.push(M.id); out.plain++; }
        if (M.id === 'pico') out.box = { lowRoof: box(cv, 1.1), lowIn: box(cv, 1.1, 0.85), lowFloor: box(cv, 1.1, 0.3), tallRoof: box(cv, 2.5), tallFloor: box(cv, 2.5, 0.85), inner: inBox(cv, 0.3), innerIn: inBox(cv, 0.85) }; await new Promise(r => setTimeout(r, 0)); }
      // (its inner block drawn in the view only (a KOLIBRI, a whole car); a vehicle's own word, look.ownBottom, before the measure)
      const K = Core.MODELS.find(m => m.id === 'kolibri'), go = async (on) => { Garage3D.under(on); for (let t = 0; t < 60; t += 0.5) { __garage.advance(0.5); await new Promise(r => setTimeout(r, 0)); if (!Garage3D.busy) break; } };
      Garage3D.show(Object.assign({}, was, { M: K })); const g = Garage3D.cur.v.body.geometry, U = g.userData, n = () => g.drawRange.count === U.N ? 'N' : g.drawRange.count === U.outerN ? 'outer' : '?';
      out.range = [n()]; await go(true); out.range.push(n(), Garage3D.cur.under.visible); await go(false); out.range.push(n(), Garage3D.cur.under.visible);
      // (the car on the lift, out of the view: the plate away over a bottom in the shell (KOLIBRI), there over one in the inner block (LEV), away with none (PICO: the garage's own bottom))
      out.lift = []; for (const id of ['kolibri', 'lev', 'pico']) { Garage3D.show(Object.assign({}, was, { M: Core.MODELS.find(m => m.id === id) })); Garage3D.lift(); for (let t = 0; t < 60; t += 0.5) { __garage.advance(0.5); await new Promise(r => setTimeout(r, 0)); if (!Garage3D.busy) break; } out.lift.push(Garage3D.info.lift > 0.5, Garage3D.cur.under.visible); }
      const word = (M, w) => { const L = M.def.look, h = 'ownBottom' in L, o = L.ownBottom; Garage3D.show(Object.assign({}, was, { M })); L.ownBottom = w; const r = D.ownBottom(Garage3D.cur); if (h) L.ownBottom = o; else delete L.ownBottom; return r; };
      out.word = [word(K, false), word(Core.MODELS.find(m => m.id === 'vidra'), true)];
      Garage3D.show(was); __garage.advance(0.1); return out; });
    T.check(`the view from below: a car without a bottom of its own keeps the plain plate (${o.plain} vehicles), the closed ones do not; a lorry's floor 0.85 m over the plate is its bottom, a low car's inside at that height is not; a floor in the undrawn inner block counts, drawn in the view only; the car on the lift in the other shows: the plate away over a bottom in the shell only; look.ownBottom goes before the measure`,
      !o.bad.length && o.own === 10 && !o.box.lowRoof && !o.box.lowIn && o.box.lowFloor && !o.box.tallRoof && o.box.tallFloor && o.box.inner.join() === 'true,36' && o.box.innerIn.join() === 'false,36' && o.range.join() === 'outer,N,false,outer,false' && o.lift.join() === 'true,false,true,true,true,false' && o.word.join() === 'false,true', JSON.stringify(o));
  }
  // every vehicle seen from below: its own bottom, or the garage's (js/garaza-dno.js) in the plate's place while it is up: within the car's
  // outline, nothing of it lower than 12 cm under the car's lowest edge, its cost bounded; on the floor again the plate
  {
    const o = await page.evaluate(async () => { const D = Garage3D._dbg, was = Garage3D.cur.spec, out = { bad: [], own: 0, dno: 0, tris: 0, kinds: {} };
      for (const M of Core.MODELS) { Garage3D.show(Object.assign({}, was, { M })); const cv = Garage3D.cur; D.ownIn(cv); D.raise(1.2);
        if (cv.ownUb) { out.own++; if (cv.dno) out.bad.push([M.id, 'both']); }
        else { const g = cv.dno && cv.dno.geometry, a = g && g.attributes.position; if (!a || !cv.dno.visible || cv.under.visible) { out.bad.push([M.id, 'none']); continue; }
          g.computeBoundingBox(); const b = g.boundingBox, K = cv.kit, w = Math.max(K.hw, ...cv.wheels.map(q => Math.abs(q.z) + q.wd / 2)), low = Math.min(K.bottom, ...cv.wheels.map(q => q.y - q.r * 0.6)); out.dno++; out.tris = Math.max(out.tris, a.count / 3); const k = GarageDno.kind(M); out.kinds[k] = (out.kinds[k] || 0) + 1;
          if (!(b.min.x > K.rear - 0.15 && b.max.x < K.front + 0.02 && b.max.z <= w + 0.01 && b.min.z >= -w - 0.01 && b.min.y > low - 0.12)) out.bad.push([M.id, [b.min.x - K.rear, b.max.x - K.front, b.max.z - w, b.min.y - low].map(v => +v.toFixed(3))]); }
        D.raise(0); if (!cv.ownUb && (cv.dno.visible || !cv.under.visible)) out.bad.push([M.id, 'floor']); await new Promise(r => setTimeout(r, 0)); }
      Garage3D.show(was); __garage.advance(0.1); return out; });
    T.check(`every vehicle has a bottom to see from below: ${o.own} their own, ${o.dno} the garage's (at most ${o.tris} triangles, within the car's outline), drawn only while the car is up`, !o.bad.length && o.own + o.dno > 50 && o.tris > 5000 && o.tris < 32000 && Object.keys(o.kinds).length === 4, JSON.stringify(o));
  }
  // (the chamber down round every car of the fleet (the longest: the KAMEN lorry, the PREDSEDNIK; the widest): its glass clear of each)
  {
    const clr = await page.evaluate(() => { const D = Garage3D._dbg, out = [];
      for (const M of Core.MODELS) { Garage3D.show(Object.assign({}, Garage3D.cur.spec, { M })); __garage.advance(0.1); D.setChamber(1); __garage.advance(0.1); out.push([M.id, D.chamberClear(true)]); D.setChamber(0); __garage.advance(0.1); }
      return out.sort((a, b) => a[1] - b[1]); });
    T.check(`the chamber down round every car of the fleet (${clr.length}): its glass clear of each (the closest ${clr[0][0]}, ${clr[0][1]} m)`, clr.length > 20 && clr[0][1] >= 0.05, JSON.stringify(clr.slice(0, 5)));
  }
  await page.evaluate(() => { const S = __garage.S; Garage3D.show(Object.assign({}, Garage3D.cur.spec, { M: Core.MODELS.find(m => m.id === S.car), cond: S.cars[S.car].cond })); __garage.advance(0.5); });

  // 2. a car not bought: it drives in (the button of the next car), the go button buys it; too little money: refused, nothing taken
  {
    await page.evaluate(() => { __garage.pickCar('kaze'); }); await run();
    const u = await ui(), cab1 = await page.evaluate(() => __garage.cabinet()[1]);   // (the RENT A CAR maquette's car: the second car not owned after the player's in the garage's order; a newer car may stand between, then the KAZE RS is a plain one)
    T.check('another car: the PICO drives out, the KAZE RS drives in and stops on the table, its price in coins under its name and on the go button (the RENT A CAR maquette\'s car: its word over its price; any other car: one line, Kupi · price)', u.info.car === 'kaze' && u.name === 'KAZE RS' && Math.abs(u.info.ang) < 0.01 && (cab1 === 'kaze' ? /^Kupi62\.000\s🪙$/ : /^Kupi\s·\s62\.000\s🪙$/).test(u.go), JSON.stringify({ car: u.info.car, go: u.go, cab1 }));
    await page.evaluate(() => __garage.buy());
    const u2 = await ui(), toast = await page.evaluate(() => document.getElementById('g-toast').textContent);
    T.check('too little money for it: refused, the money unchanged', u2.money === '11.500' && !u2.S.cars.kaze.own && /Premalo denarja/.test(toast), toast);
    const m = await tap('rgl:TURBO');
    T.check('a part of a car not bought tapped: no menu, a word to buy the car first', !m && /Najprej kupi avto/.test(await page.evaluate(() => document.getElementById('g-toast').textContent)), JSON.stringify(m));
  }

  // 3. the veteran's profile: money for any car (the user's wish 9. 11. 2026: the dearest car, every part for it and its paint, up to the
  // next 100.000), cars with parts (their levels from them); buying one
  {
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
    const lampBuy = async (n) => { await page.evaluate((n) => { __garage.openMenu({ el: 'zarometi', key: 'drw:zarometi', sel: n ? __garage.findOpt('zarometi', n) : null }); document.querySelector('#g-menu [data-mact="' + (n ? 'buy' : 'stock') + '"]').click(); }, n);
      const r = await run(), f = await fitOf(), u = await ui(); return { r, f, u: { money: u.S.money, parts: u.S.cars.kozorog.parts } }; };
    const l1 = await lampBuy('LED');
    T.check('the LED head lamps on a car that draws its lamps as parts of their own (the KOZOROG), by their plan\'s last plate (podaljsek): roka 1 the old one out onto the bonnet, the drawer out, roka 2\'s podaljšek into it for the new one, handed to roka 1 over the car, pushed in and screwed while roka 2 holds it, the far lamp the same, the old one into the drawer, the lights tried, KONČANO',
      lampOk(l1.f) && l1.f.plan.drawer && l1.f.lamp.kN === 0 && l1.f.lamp.kO === 1 && /KONČANO/.test(l1.f.chip) && l1.r.t <= 11.2 && !!l1.u.parts.zarometi, JSON.stringify(l1));
    const l2 = await lampBuy('Yellow');
    T.check('the yellow ones out of the same drawer: the LED ones back into their own cell', lampOk(l2.f) && l2.f.lamp.kN === 1 && l2.f.lamp.kO === 0 && l2.r.t <= 11.2, JSON.stringify(l2));
    const l3 = await lampBuy(null);
    T.check('↺ SERIJSKO: the stock ones out of the drawer (the cell next to the yellow ones\'), the yellow ones into their own; no lamp on the car\'s parts any more',
      lampOk(l3.f) && l3.f.lamp.kO === 1 && l3.f.lamp.kN === 2 && /serijsko/i.test(l3.f.chip) && l3.r.t <= 11.2 && !l3.u.parts.zarometi, JSON.stringify(l3));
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
  {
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
    // level's parts on with it (no show of the level after), the look from behind, KONČANO: within 11 s (20,5 s before); SERIJSKO: off
    // again by the trolley (the aero level 0 again)
    const uw0 = await ui();
    await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: 'rgl:GT WING', sel: __garage.findOpt('krilo', 'GT wing') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rw = await run();
    const fw = await fitOf(), uw1 = await ui();
    T.check('the GT wing off the regal onto the bare lid: two caps off it, the snap, no old part back, the aero level with it, KONČANO (' + rw.t + ' s: within 11); the arms parked',
      fw.log === 'plan,grab,snap,swap' && fw.plan.regal && fw.plan.arm === 1 && fw.plan.el === 'krilo' && fw.plan.caps === 2 && !fw.plan.hop && fw.old === 'none' && !fw.stay && fw.parked && /KONČANO/.test(fw.chip) && rw.t <= 11
      && uw1.info.upg.aero > uw0.info.upg.aero && uw1.info.parts.aero > 0 && uw0.S.money > uw1.S.money, JSON.stringify({ fw, rw, upg: uw1.info.upg, parts: uw1.info.parts }));
    await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: 'rgl:GT WING', sel: null }); document.querySelector('#g-menu [data-mact="stock"]').click(); }); await run();
    const fw2 = await fitOf(), uw2 = await ui();
    T.check('SERIJSKO: the wing off again by the trolley (a parts case on, the old one onto the trolley and off with it), the aero level and its parts as before',
      /^plan,cart\.in,/.test(fw2.log) && /,put,cart\.out$/.test(fw2.log) && fw2.plan.caps === 0 && fw2.put === 'cart' && fw2.cart && !fw2.cart.on && fw2.parked && !uw2.S.cars.muscle.parts.krilo && uw2.info.upg.aero === uw0.info.upg.aero && uw2.info.parts.aero === uw0.info.parts.aero,
      JSON.stringify({ fw2, upg: uw2.info.upg, parts: uw2.info.parts }));
    // a tap on the car's body: the paint's menu (plate barvni_krogi_B f), its AERO KIT › the aero kits' menu: RACE locked; SPORT bought, then RACE open
    const mb = await page.evaluate(async () => { const fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const b = Garage3D.box('car'); __garage.onTap(b.x + b.w / 2, b.y + b.h * 0.35); await fr(); const m = __garage.menu && __garage.menu.el, cols = document.querySelectorAll('#g-menu [data-col]').length, ab = document.querySelector('#g-menu [data-mact="aero"]'), tg = document.getElementById('g-tag'), tag = tg && tg.classList.contains('on') ? tg.textContent : ''; const t2 = [...document.querySelectorAll('#g-menu [data-col]')].find(x => !x.classList.contains('sel')); if (t2) t2.click(); await fr(); const pv = Garage3D.previewed, ab2 = document.querySelector('#g-menu [data-mact="aero"]'); if (ab2) ab2.click(); await fr(); const m2 = __garage.menu && __garage.menu.el; __garage.closeMenu(); const tg2 = document.getElementById('g-tag'); return { m, cols, ab: !!ab, m2, tag, tagOff: !tg2 || !tg2.classList.contains('on'), pv, pvOff: Garage3D.previewed }; });
    T.check('a tap on the car\'s body: the paint\'s menu (the colours), the chosen colour named over its circle (BARVA – …, gone with the menu), another colour chosen not seen on the car (no preview: the user\'s answer to garaza-barva-predogled, 16. 11. 2026), its AERO KIT ›: the aero kits\' menu', mb.m === 'barva' && mb.pv == null && mb.pvOff == null && mb.cols >= 4 && /^(BARVA|COLOUR) – /.test(mb.tag) && mb.tagOff && mb.ab && mb.m2 === 'aero', JSON.stringify(mb));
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
    await page.evaluate(() => { __garage.openMenu({ el: 'krilo', key: 'rgl:GT WING', sel: __garage.findOpt('krilo', 'GT wing') }); document.querySelector('#g-menu [data-mact="buy"]').click(); }); const rw3 = await run();
    const fw3 = await fitOf(), uw3 = await ui();
    T.check('the GT wing again with the SPORT kit\'s wing on the lid: no caps, the snap, the old part back onto the regal, KONČANO (' + rw3.t + ' s: within 12.5); the arms parked',
      fw3.log === 'plan,grab,snap,swap,put' && fw3.plan.caps === 0 && fw3.old === 'regal' && fw3.put === 'regal' && fw3.ret >= 1 && !fw3.stay && fw3.parked && /KONČANO/.test(fw3.chip) && rw3.t <= 12.5 && uw3.info.upg.aero >= 2 && !!uw3.S.cars.muscle.parts.krilo,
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
  {
    const drawers = () => page.evaluate(() => { const G = Garage3D, W = document.getElementById('g-stage').clientWidth, H = document.getElementById('g-stage').clientHeight, mn = document.getElementById('g-menu'), out = { tap: [] };
      const fr = (n) => { for (let i = 0; i < n; i++) __garage.advance(0.5); };
      out.whole = G.drawers.els.every(e => { const b = G.box('drw:' + e); return b && b.x >= 0 && b.x + b.w <= W && b.y + b.h <= H; });
      for (const e of G.drawers.els) { const b = G.box('drw:' + e); __garage.onTap(b.x + b.w / 2, b.y + b.h / 2); fr(3); const m = __garage.menu, o = G.box('drw:' + e), k = G.drawers.k;
        out.tap.push({ e, el: m && m.el, out: k[G.drawers.els.indexOf(e)] === 1 && k.filter(v => v > 0).length === 1, top: !mn.classList.contains('bot'), under: o.y >= mn.offsetTop + mn.offsetHeight, on: o.y + o.h <= H, drop: Math.round(G.dropped),
          opts: __garage.DRAWER[e].length === 4 && __garage.DRAWER[e].every(n => !!__garage.findOpt(e, n)) });
        __garage.closeMenu(); fr(2); }
      out.back = G.drawers.k.every(v => v === 0) && G.dropped === 0; out.col = G.drawers.col === G.info.color; return out; });
    const D1 = await drawers(), bad1 = D1.tap.filter(q => q.el !== q.e || !q.out || !q.top || !q.under || !q.on || !q.opts);
    T.check('the cabinet whole on the screen, its 8 drawers each tapped: its element\'s menu (its 4 parts the game\'s options), it alone out, under the menu at the top; closed: all back in', D1.whole && D1.tap.length === 8 && !bad1.length && D1.back && D1.col, JSON.stringify(D1));
    await viewport(360, 560, 300);
    const D2 = await drawers(), bad2 = D2.tap.filter(q => q.el !== q.e || !q.out || !q.top || !q.under || !q.on);
    await viewport(412, 915, 300);
    T.check('a low screen (360 x 560): every drawer still on it, out under its menu (the picture lowered for the ones the menu would cover: ' + D2.tap.map(q => q.drop).join(', ') + ' px), raised again when closed',
      D2.whole && !bad2.length && D2.tap.some(q => q.drop > 0) && D2.back, JSON.stringify(D2));
  }

  // 5. the service by the SERVICE button (the rally car: dirty, scratched, its engine worn): its prices by the wear and the car's worth,
  // the full service 15 % off; done by the arms; the paint: a colour circle tapped, the eight colours at one price by the car's size (no
  // kinds of work, the user's choice of 2. 11. 2026), bought: in the glass chamber (down while it paints), the car green
  {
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
    const mp = await tap('col5'), dp = await menuDom();
    const pp = await page.evaluate(() => __garage.paintPrice('rally'));
    const cp = await page.evaluate(() => ({ pills: [...document.querySelectorAll('#g-menu .g-cp')].map(b => [b.textContent, b.classList.contains('sel')]), time: (document.querySelector('#g-menu .g-ct') || {}).textContent }));
    T.check('a colour circle (green) tapped: the paint\'s menu as plate an_barvanje 2/6 (tabs Klasične and Žive, Žive open with its four colours, green chosen, ⏱ 6 s), free as the plate says (BARVAJ · BREZPLAČNO; the user\'s answer to garaza-barva-okvircek, 16. 11. 2026)', mp && mp.el === 'barva' && mp.color === 5 && !dp.tabs.length && JSON.stringify(cp.pills) === '[["Klasične",false],["Žive",true],["Kovinske",false],["Sveže",false]]' && cp.time === '⏱ 6 s' && dp.tiles.map(t => t.n).join() === 'Rumena,Zelena,Oranžna,Vijolična' && dp.tiles[1].sel && dp.tiles[1].p === 'brezplačno' && pp === 0 && dp.buy === 'BARVAJ · BREZPLAČNO', JSON.stringify({ mp, dp, cp, pp }));
    // (no preview (the user's answer to garaza-barva-predogled, 16. 11. 2026): the car keeps its old colour while green is chosen)
    const nv = await page.evaluate(() => { __garage.advance(0.1); return { col: Garage3D.cur.spec.color, was: __garage.S.cars.rally.color }; });
    T.check('no preview of the colour chosen: the car stays in its old colour till it is painted', nv.was !== 5 && nv.col !== 0x2fa84f, JSON.stringify(nv));
    await page.evaluate(() => { document.querySelector('#g-menu [data-col="5"]').click(); document.querySelector('#g-menu [data-mact="buy"]').click(); });
    const pr = await page.evaluate(async () => { let t = 0, ch = 0, tools = 0, ph0 = null, ph1 = null, out = 0, y0 = 9, y1 = -9, dm = 99, hw = 0, gl = 0, dk = 0, dh = 0; do { __garage.advance(0.25); t += 0.25; const D = Garage3D._dbg; ch = Math.max(ch, D.chamber.k); hw = Math.max(hw, D.fx.pnd[3]); gl = Math.max(gl, D.fx.pnd[2]); dk = Math.max(dk, D.dryer.k); dh = Math.max(dh, D.dryer.heat); tools = Math.max(tools, D.fx.tools); if (D.fx.ph > -8) { if (ph0 == null) ph0 = D.fx.ph; ph1 = D.fx.ph; } if (D.chamber.k > 0.99 && D.fx.arms.some(a => !a.rest || a.tool !== "none")) out++; y0 = Math.min(y0, D.rig.yaw); y1 = Math.max(y1, D.rig.yaw); dm = Math.min(dm, D.rig.dist); await new Promise(r => setTimeout(r, 0)); } while (Garage3D.busy && t < 60); return { t, ch, tools, ph0, ph1, out, sweep: +(y1 - y0).toFixed(2), near: +dm.toFixed(2), after: Garage3D._dbg.chamber.k, parked: Garage3D._dbg.fx.parked, hw, gl, pnd: Garage3D._dbg.fx.pnd.join(), dk, dh, dry: Garage3D._dbg.dryer }; });
    const u2 = await ui();
    T.check('painted green in the glass chamber (down while it paints, the arms parked at the bridges\' ends, no tools: the paint runs down the car from its roof (Matej 13. 11. 2026, the plate an_barvanje); the camera near the first view, drifting along the car; up after): free, no finish part', u2.info.color === 0x2fa84f && u.S.money - u2.S.money === 0 && !u2.S.cars.rally.parts.barva && pr.ch === 1 && pr.tools === 0 && pr.out === 0 && pr.ph0 > 0.9 && pr.ph1 < pr.ph0 - 0.6 && pr.sweep > 0.1 && pr.near < 9.2 && pr.after === 0 && pr.parked, JSON.stringify({ pr, info: u2.info }));
    T.check('the paint dried after it (Sušenje, the plate an_barvanje, the user\'s choice of 13. 11. 2026): the drying column up out of its hatch before the nose, hot (its air over the car, the heat\'s front to the full), the dry paint glossy, then the column down into the floor and all of it off', pr.dk === 1 && pr.dh > 0.9 && pr.hw > 0.9 && pr.gl > 0.9 && pr.dry.k === 0 && !pr.dry.drawn && pr.pnd === '-9,9,0,0', JSON.stringify({ hw: pr.hw, gl: pr.gl, pnd: pr.pnd, dk: pr.dk, dh: pr.dh, dry: pr.dry }));
    const sh = await page.evaluate(() => (__garage.advance(0.1), Garage3D._dbg.RGL.col));
    T.check('the regal\'s wings follow the car\'s colour (green now)', sh === 0x2fa84f, sh);
    // (the plates' common end: the bubble says what it cost; PREJ/POTEM shows the car as it was, then as it is now, in the same view)
    // (a show starts on the queue's next turn (play): a tick before the frames)
    const bb = await page.evaluate(async () => { const b = document.getElementById('g-pp'), col = () => Garage3D.cur.spec.color, o = { chip: __garage.chip, on: b.classList.contains('on'), now: col(), lab0: b.textContent }, tick = () => new Promise(r => setTimeout(r, 0));
      b.click(); await tick(); __garage.advance(0.1); await tick(); o.was = col(); o.lab1 = b.textContent; b.click(); await tick(); __garage.advance(0.1); await tick(); o.back = col(); o.lab2 = b.textContent;
      b.click(); await tick(); __garage.advance(0.1); await tick(); __garage.onAct('next'); o.off = !b.classList.contains('on'); __garage.advance(0.1); o.after = col(); __garage.onAct('prev'); for (let i = 0; i < 80 && Garage3D.busy; i++) __garage.advance(0.25); return o; });
    // (V2, docs/novosti-e.md: the stripes' colour and the car's number in the paint's menu, free, at once, kept in the career or the profile)
    await tap('col5');
    const v2 = await page.evaluate(async () => { const tick = () => new Promise(r => setTimeout(r, 0)), fr = async () => { await tick(); __garage.advance(0.1); await tick(); }, saved = () => { const S = __garage.S; return S.mode === 'game' ? (JSON.parse(localStorage.getItem('tdgp-career')).garage.cars.rally || {}) : JSON.parse(localStorage.getItem('apex-garage')).cars.rally; };
      const o = { sw: document.querySelectorAll('#g-menu .g-sw').length, sc0: !!document.querySelector('#g-menu [data-sc]') }, n0 = +document.querySelector('#g-menu .g-nm').textContent;   // (rally is no kit body: no stripes' row, render.js kitBodyGeo only; videz.test.js checks the colour's path)
      document.querySelector('#g-menu [data-num="1"]').click(); o.n = +document.querySelector('#g-menu .g-nm').textContent; o.n0 = n0; o.num = saved().num;
      document.querySelector('#g-menu [data-num="-1"]').click(); o.n2 = +document.querySelector('#g-menu .g-nm').textContent;
      __garage.S.cars.rally.num = 0; document.querySelector('#g-menu [data-mact="close"]').click(); return o; });
    T.check('V2: the number (+/−) in the paint\'s menu, kept; no stripes\' row on a car with no kit body', v2.sw === 0 && !v2.sc0 && v2.n === v2.n0 % 99 + 1 && v2.num === v2.n && v2.n2 === v2.n0, JSON.stringify(v2));
    T.check('KONČANO with no price (the paint free); PREJ shows the car in its old colour, POTEM green again; another car: the button gone', bb.chip && bb.chip.small === 'KONČANO' && !bb.chip.cost && bb.on && bb.lab0 === 'PREJ'
      && bb.was !== bb.now && bb.lab1 === 'POTEM' && bb.back === bb.now && bb.lab2 === 'PREJ' && bb.off, JSON.stringify(bb));
  }

  // 6. English: the page's buttons, a menu (its tabs, its tiles, its buy), the regal's names stay English
  {
    await page.evaluate(() => __garage.onAct('lang'));
    await tap('rgl:TURBO'); const d = await menuDom();
    const t = await page.evaluate(() => ({ go: document.getElementById('g-go').textContent, track: document.getElementById('g-track').getAttribute('aria-label'), html: document.documentElement.lang }));
    T.check('English: Choose, Choose a track; the turbo\'s menu: REPLACEMENT, HYBRID, KITS, TWIN TURBO; Turbo · power +14 %; BUY AND FIT · 2,500 🪙 (the coins as the game writes them)', t.go === 'Choose' && t.track === 'Choose a track' && t.html === 'en' && d.tabs.map(q => q[0]).join() === 'REPLACEMENT,HYBRID,KITS,TWIN TURBO' && d.tiles[1].n === 'Turbo' && /BUY AND FIT · 2,500 🪙/.test(d.buy) && d.tabs[0][1] === '500–1,600 🪙', JSON.stringify({ t, d }));
    await page.evaluate(() => { __garage.closeMenu(); __garage.onAct('lang'); });
    const sl = await page.evaluate(() => document.getElementById('g-go').textContent);
    T.check('back in Slovenian', sl === 'Izberi', sl);
  }

  // 7. every car of the game on the turntable, all its upgrades at the top level: built, the parts measured onto it
  {
    const r = await page.evaluate(() => __garage.ORDER.map(id => Core.MODELS.find(m => m.id === id)).map(M => { Garage3D.show({ M, color: 0xd81f2a, stripe: true, upg: { motor: 3, gume: 3, zavore: 3, aero: 3 }, cond: { clean: 1, body: 1, engine: 1 } }); __garage.advance(0.1);
      const i = Garage3D.info; return { id: M.id, ok: i.car === M.id && i.parts.gume >= 4 && i.parts.aero >= 2 && (M.ev || i.parts.motor >= 4) }; }));
    const bad = r.filter(x => !x.ok);
    T.check(`all ${r.length} cars with every part at level 3`, !bad.length, JSON.stringify(bad));
    // the lift's pads planned on each of them (its parts too: the skirts, the light strips), the electric car up on it: its light's pool
    // and its shadow stay on the floor
    // (each pad: clear of its axle's tyres (15 cm), within its arm's reach, its top on the underside over it: the body's lowest over the
    // rubber, a ray up at its middle (the cars' bodies are mostly open below: rays both ways) or else the sill's lower edge (the lowest
    // height the side covers the rubber, rays from the side); 3 cm either way; a low racer under its floor: up to 5 cm into it, or as
    // low as the lift goes (the carriage at its lowest, the screw in); a car the lift was not made for (a lorry, a monster truck, a narrow
    // racer: its pads out of the arms' reach) lifted where the arms reach, its pads on what is over them)
    const pl = await page.evaluate(() => __garage.ORDER.map(id => Core.MODELS.find(m => m.id === id)).map(M => { Garage3D.show({ M, color: 0xd81f2a, stripe: true, upg: { motor: 3, gume: 3, zavore: 3, aero: 3 }, cond: { clean: 1, body: 1, engine: 1 } });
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
      return { id: M.id, bad }; })).then(a => a.filter(x => x.bad.length));
    const ev = await page.evaluate(() => { const M = Core.MODELS.find(m => m.id === 'ev'); Garage3D.show({ M, color: 0xd81f2a, stripe: true, upg: { motor: 3, gume: 3, zavore: 3, aero: 3 }, cond: { clean: 1, body: 1, engine: 1 } });
      Garage3D._dbg.raise(0.55); __garage.advance(0.1); const cv = Garage3D.cur, w = new THREE.Vector3(), b = new THREE.Vector3(); cv.parts.motor.userData.pool.getWorldPosition(w); cv.v.blob.getWorldPosition(b);
      const o = { lift: Garage3D.info.lift, pool: +w.y.toFixed(3), blob: +b.y.toFixed(3) }; Garage3D.show(cv.spec); __garage.advance(0.1); return o; });
    T.check('the lift\'s pads planned on every car with all its parts (clear of the tyres, in the arms\' reach, on the underside); the electric car up on the lift: its light\'s pool and shadow on the floor', !pl.length && ev.lift >= 0.5 && ev.pool < 0.02 && ev.blob < 0.02, JSON.stringify({ pl, ev }));
  }

  // 8. the buttons of the cars before and after the one shown: their pictures (in their colours, half a metre further back), their
  // names to the ear; tapped: that car drives in
  {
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

  // 8b. the wide vehicles' way out and in (the monster truck, the lorries; the PICO and the RALLY as before): each car swapped in, the
  // clock stepped a frame at a time (nothing drawn), every vertex of every car on the turntable (in its own frame, moved as it is)
  // clear of the regal's boxes (nothing else stands on the floor round the lane now: no stand steps aside); every car on the table's
  // middle after
  {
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
    }, ['goljat', 'kamen', 'titan', 'pico', 'rally']);
    const W = R.ways, ok = !Object.keys(R.hits).length && Object.values(W).every(q => q.z === 0 && (!q.inWay || !q.inWay.fade) && (!q.prevOut || !q.prevOut.fade));
    T.check(`the wide vehicles' way in and out (${R.frames} frames): no car through the regal; nothing steps aside; every car on the table's middle after`,
      ok, JSON.stringify(R));
  }

  // 8c. lying down (640 × 360, 915 × 412; odlocitve 8. 11.: »4«, the cars' buttons at the bottom as upright): the whole garage between
  // the page's buttons: the regal under the buttons at the top, the car whole, the maquettes, the SERVICE button, the colour circles and
  // the plan chest's drawers over the cars' buttons (their names in them, whole)
  {
    const R = [];
    for (const [w, h] of [[640, 360], [915, 412]]) {
      await viewport(w, h, 600);
      R.push(await page.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(), app = document.getElementById('g-app').getBoundingClientRect(), top = r('g-track').bottom - app.top, low = r('g-prev').top - app.top;
        const car = Garage3D.box('car'), b = ['mq0', 'mq1', 'mq2', 'service', 'col0', 'col7'].map(k => Garage3D.box(k)), d = Garage3D.drawers.els.map(e => Garage3D.box('drw:' + e)), wing = Garage3D.box('rgl:DOUBLE WING');
        const nm = [...document.querySelectorAll('.g-cb .nm')];
        return { car: __garage.S.car, top: Math.round(top), low: Math.round(low), carY: car && [Math.round(car.y), Math.round(car.y + car.h)], b: b.map(x => x && [Math.round(x.y), Math.round(x.y + x.h)]), wing: wing && Math.round(wing.y),
          drw: Math.round(Math.max(...d.map(x => x ? x.y + x.h : 1e9))), names: nm.map(n => n.textContent),
          ok: !!car && car.y >= top - 2 && car.y + car.h <= low && b.every(x => x && x.y >= top && x.y + x.h <= low) && d.every(x => x && x.y + x.h <= low + 2) && !!wing && wing.y + wing.h > top - 4 && wing.y < top + 0.15 * innerHeight
            && nm.every(n => n.textContent.length > 1 && n.scrollWidth <= n.clientWidth + 1) && !!document.querySelector('.g-namerow') && document.querySelector('.g-namerow').getBoundingClientRect().width <= 1 }; }));
      // (the guide's last step: a ring round each of the buttons for the other cars, its bubble beside them, clear of them)
      R.push(await page.evaluate(() => { __garage.guide(5); const el = document.getElementById('g-guide'), rings = [...el.querySelectorAll('.ring')].map(e => e.getBoundingClientRect()), bub = el.querySelector('.bub').getBoundingClientRect(); __garage.guide(6);
        return { rings: rings.map(r => [Math.round(r.left), Math.round(r.top), Math.round(r.width)]), bub: [Math.round(bub.left), Math.round(bub.top), Math.round(bub.width), Math.round(bub.bottom)], ok: rings.length === 2 && rings.every(r => r.width > 60 && bub.bottom <= r.top) }; }));
    }
    // (a menu at the bottom lying down: where it opens, not left low and small)
    R.push(await page.evaluate(async () => { __garage.openMenu({ el: 'turbo', key: 'rgl:TURBO' }); const el = document.getElementById('g-menu'); el.classList.add('bot'); await new Promise(r => setTimeout(r, 450));
      const t = new DOMMatrix(getComputedStyle(el).transform), b = el.getBoundingClientRect(); __garage.closeMenu(); return { menu: [t.a, t.f, Math.round(b.bottom), innerHeight], ok: t.a === 1 && t.f === 0 && b.bottom <= innerHeight - 9 }; }));
    await viewport(412, 915, 600);
    T.check('lying down (640 × 360, 915 × 412): the regal under the buttons at the top, the car whole, the maquettes, SERVICE, the colour circles and the drawers over the cars\' buttons (their names in them); the guide\'s rings round the buttons for the other cars, its bubble beside them; a menu at the bottom where it opens', R.every(x => x.ok), JSON.stringify(R));
  }

  // 8d. the zoom (the user's wish, 30. 10.): the mouse's wheel nearer and further, within its bounds (the cabinet still seen, the room's
  // walls stepping aside); two fingers apart: nearer, no tap
  {
    const z = await page.evaluate(() => { const c = document.getElementById('g-gl'), D = Garage3D._dbg, w = (dy) => c.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true, cancelable: true }));
      for (let i = 0; i < 20; i++) w(-300); const near = D.zoom; for (let i = 0; i < 40; i++) w(300); const far = D.zoom;
      const pe = (t, id, x) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: 400, bubbles: true, isPrimary: id === 11 }));
      D.zoom = 1; pe('pointerdown', 11, 150); pe('pointerdown', 12, 250); pe('pointermove', 12, 330); pe('pointerup', 12, 330); pe('pointerup', 11, 150);
      const pinch = D.zoom, menu = !!__garage.menu; D.zoom = 1; return { near, far, pinch, menu, Z: D.ZOOM }; });
    T.check('the zoom: the wheel nearer and further within its bounds (' + z.Z.join('–') + '); two fingers apart nearer, no tap', z.near === z.Z[0] && z.far === z.Z[1] && z.pinch < 1 && !z.menu, JSON.stringify(z));
  }

  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));

  // 9. from the game (index.html): its car screen, the TITAN in green chosen, a tap on the car: the garage opens with that car in that
  // colour (the profile kept: the same credits; its own MOCKUP bar); its back button: the game's car screen again on the same car (the
  // address plain again; the garage in the page: a frame over the game, opened without loading the second time)
  {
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
  // the phone's Back in the garage over the game: from the view from below it only leaves the view, the next one closes the garage
  {
    await page.evaluate(() => { __game.onAction('car-garage'); });
    const fr = page.frame({ url: /garaza\.html\?vgrajena=1/ });
    await fr.waitForFunction(() => __garageEmbed.shown && Garage3D.ready && __garage.S.car === 'titan', null, { timeout: 60000 });
    await fr.evaluate(() => { __garage.onAct('under'); }); await run(fr);
    const on = await fr.evaluate(() => Garage3D.isUnder && Garage3D.info.lift > 1);
    await page.evaluate(() => { history.back(); }); await fr.waitForFunction(() => !Garage3D.isUnder, null, { timeout: 30000 }); await run(fr); await page.waitForTimeout(200);
    const s1 = await page.evaluate(() => ({ off: document.getElementById('garaza').classList.contains('off'), screen: __game.screen })), l1 = await fr.evaluate(() => Garage3D.info.lift);
    await page.evaluate(() => { history.back(); });
    const shut = await page.waitForFunction(() => document.getElementById('garaza').classList.contains('off') && __game.screen === 'car', null, { timeout: 60000 }).then(() => true, () => false);
    T.check('the phone\'s Back in the garage over the game: from below only back to the garage (still open, the car down), the next one the game\'s car screen', on && !s1.off && l1 < 0.001 && shut, JSON.stringify({ on, s1, l1, shut }));
    await page.waitForTimeout(300);
  }
  // the garage's Izberi progo: grey on a car not the player's (the TITAN: buy or rent it first, answer 3 of 2. 11.); on the player's
  // car the game again, on its track screen with that car
  {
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
  T.check('no page errors in the game and back', !errors.length, errors.slice(0, 5).join(' | '));
  await ctx.close();
} finally {
  await browser.close(); await srv.close();
}
T.done();
