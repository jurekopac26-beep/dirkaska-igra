// The garage's view from below (»Pogled od spodaj«, garaza.html): its button under the coins; the vehicle goes up on the lift, the
// camera under it, looking up at its bottom; the same button, the lift tapped, the back button, Escape and the phone's Back take it
// down again; lying down; another car chosen. The KOLIBRI: the same plain view (the schematic one, N18, has no vehicle now), its own
// modelled underside in it. A tap on a part of the bottom (the exhaust, a brake, a caliper, a tyre) opens that part's own menu, the view
// stays; a tap beside them opens nothing; a drag leaves the view straight up (K161). Which vehicles have a bottom of their own (measured), the garage's bottom (js/garaza-dno.js) under
// every other; from the game's car screen the phone's Back first leaves the view. The animations run on a clock the test steps
// itself. Zero page errors allowed.
//   node tests/browser/garage-spodaj.test.mjs
import { serve, launch, checker } from './lib.mjs';

const T = checker('garage-spodaj');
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
  await page.waitForTimeout(800);
  await page.evaluate(() => { const el = document.getElementById('g-guide'); for (let i = 0; i < 8 && el.classList.contains('on'); i++) el.querySelector('[data-guide]').click(); __garage.hold = true; });
  // (the animations to their end: the clock stepped half a second at a time while a show plays or waits)
  // (drawn: every advance leaves a whole picture for the graphics process to draw, and the software renderer draws slower than the page
  // asks (20 pictures asked at once: the page's next frame 6.7 s later, 60: 16 s; K80, 23. 12. 2026). A click waits for the page's frames
  // (Playwright's »stable«: requestAnimationFrame) at most 30 s, so what is still to be drawn is waited for here, where nothing is timed:
  // reading one pixel back returns when all of it is drawn)
  const run = (on = page) => on.evaluate(async () => { let t = 0; do { __garage.advance(0.5); t += 0.5; await new Promise(r => setTimeout(r, 0)); } while (Garage3D.busy && t < 200);
    const gl = Garage3D.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; });
  // (the phone turned: till the page itself has the new size and the garage's picture is fitted to it (its resize done), not a fixed
  // wait: on a loaded machine the resize came after it, in the middle of the click that follows; asked by a timer, not by the page's frames)
  const viewport = async (w, h) => { await page.setViewportSize({ width: w, height: h });
    await page.waitForFunction(([w, h]) => { const cv = Garage3D.renderer.domElement, r = document.getElementById('g-stage').getBoundingClientRect(); return innerWidth === w && innerHeight === h && Math.abs(cv.width - r.width * Garage3D.renderer.getPixelRatio()) < 1.5 && Math.abs(cv.height - r.height * Garage3D.renderer.getPixelRatio()) < 1.5; }, [w, h], { polling: 50, timeout: 60000 });
    await page.evaluate(() => { __garage.advance(0.1); const gl = Garage3D.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }); };
  const pick = async (id) => { await page.evaluate((id) => { if (__garage.S.car !== id) __garage.pickCar(id); }, id); await run(); await page.waitForFunction((id) => Garage3D.info && Garage3D.info.car === id && !Garage3D.swapping, id, { timeout: 60000 }); await run(); };
  // (where the camera is by the car: in the turntable's own space, the car's box is measured there)
  const st = (on = page) => on.evaluate(() => { const c = Garage3D.camera, d = c.getWorldDirection(new THREE.Vector3()), k = Garage3D._dbg.carBox(), r = Garage3D._dbg.rig, B = document.getElementById('g-pod'), q = B.getBoundingClientRect();
    const e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2), p = Garage3D.cur.root.parent.worldToLocal(c.position.clone()), g = Garage3D.cur.v.body.geometry;
    return { car: Garage3D.info.car, under: Garage3D.under, inner: g.userData.N ? g.drawRange.count === g.userData.N : null, lift: +Garage3D.info.lift.toFixed(3), w: q.width, h: q.height, top: B === e || B.contains(e), on: B.getAttribute('aria-pressed'), cls: B.classList.contains('on'), name: B.getAttribute('aria-label'),
      cam: p.toArray().map(v => +v.toFixed(3)), up: +d.y.toFixed(3), in: p.x > k.x0 && p.x < k.x1 && Math.abs(p.z) < k.hw + 1.2 && p.y < k.bot - 0.7 && p.y > 0.1, rig: [r.pitch, r.dist, r.tx, r.ty, r.tz, r.fov], menu: !!__garage.menu }; });
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-3);
  // (a point of the picture where a tap is the lift's)
  const liftAt = () => page.evaluate(() => { const G = Garage3D, cv = G.renderer.domElement.getBoundingClientRect(), l = []; for (let y = 6; y < cv.height; y += 20) for (let x = 6; x < cv.width; x += 20) { const h = G.pick(x, y); if (h && h.kind === 'lift') l.push({ x, y }); } return l.length ? Object.assign({ n: l.length }, l[l.length >> 1]) : null; });

  // (from below: the middle point of the free picture whose tap is this part's (h.el or h.key); 'pod': nothing's)
  const podAt = (k) => page.evaluate((k) => { const G = Garage3D, cv = G.renderer.domElement, q = cv.getBoundingClientRect(), l = []; for (let y = 10; y < q.height; y += 12) for (let x = 10; x < q.width; x += 12) { if (document.elementFromPoint(q.x + x, q.y + y) !== cv) continue; const h = G.pick(x, y); if (h && (h.el || h.key) === k) l.push({ x, y }); }
    const b = G.box('car'), cx = b.x + b.w / 2, cy = b.y + b.h / 2; if (k === 'pod') l.sort((a, c) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(c.x - cx, c.y - cy)); return l.length ? Object.assign({ n: l.length }, l[k === 'pod' ? 0 : l.length >> 1]) : null; }, k);
  // (the menus from below, for a vehicle already seen from below: each part's point, a real tap (the page's own input), the menu it opened, the
  // view still there; then a tap beside the parts: the menu shut, one more: nothing; a drag that starts on the exhaust: the view not turned (K161: straight up), no
  // menu; the car's bottom drawn all the while, no bare plate, though a menu's preview builds the car anew. `at`: a point of the drawn exhaust in the car's own frame: its tap the exhaust's, 16 px to either side too)
  const taps = async (els, at) => { await page.evaluate(() => { window.bottom = () => { const cv = Garage3D.cur, g = cv.v.body.geometry, U = g.userData; return !cv.under.visible && (Garage3D.ownBottom ? !U.N || g.drawRange.count === U.N : !!cv.dno && cv.dno.visible); }; });
    const o = {}, car0 = await page.evaluate(() => Garage3D.cur.root.id), cvAt = await page.evaluate(() => { const q = Garage3D.renderer.domElement.getBoundingClientRect(); return [q.x, q.y]; }), menu = () => page.evaluate(() => ({ el: __garage.menu ? __garage.menu.el : null, under: Garage3D.under, bot: bottom(), car: Garage3D.cur.root.id, dom: document.getElementById('g-menu').classList.contains('on') })), click = async (p) => { await page.mouse.click(cvAt[0] + p.x, cvAt[1] + p.y); await run(); return menu(); };
    // (K192, the user 24. 12. 2026: a part of the scheme not yet the chosen one: its ONE tap chooses it (its colour) and opens its menu at once; no second tap)
    const und = () => page.evaluate(() => ({ sel: Garage3D.underSel, parts: Garage3D.underParts() }));
    const click2 = async (p, want) => { const u0 = await und(), m = await click(p), u1 = await und(); return Object.assign(m, { sel0: u0.sel, sel: u1.sel, fresh: u0.sel !== want && u0.parts.includes(want), one: !u1.parts.includes(want) || u1.sel === want }); };
    o.pipe = await page.evaluate((at) => { const G = Garage3D, q = G.renderer.domElement.getBoundingClientRect(), v = G.cur.v.bodyG.localToWorld(new THREE.Vector3(...at)).project(G.camera), x = (v.x + 1) / 2 * q.width, y = (1 - v.y) / 2 * q.height; return [0, -16, 16].map(d => { const h = G.pick(x + d, y); return h && h.el; }); }, at);
    o.els = {}; for (const [k, el] of els) { const p = await podAt(k); if (p) { o.els[k] = Object.assign({ n: p.n, want: el }, await click2(p, el)); const e = await podAt('pod'); o.els[k].shut = e && await click(e); } else o.els[k] = null; }
    const e = await podAt('pod'); o.empty = e && await click(e);
    const a = await podAt('auspuh'), cam = () => page.evaluate(() => Garage3D.camera.position.toArray()), c0 = await cam(); await page.mouse.move(cvAt[0] + a.x, cvAt[1] + a.y); await page.mouse.down(); for (let i = 1; i <= 6; i++) await page.mouse.move(cvAt[0] + a.x + i * 15, cvAt[1] + a.y); await page.mouse.up(); await page.evaluate(() => { __garage.advance(0.5); }); const c1 = await cam(); o.drag = Object.assign({ d: +Math.hypot(c1[0] - c0[0], c1[2] - c0[2]).toFixed(3) }, await menu());
    o.anew = Object.values(o.els).some(m => m && m.car !== car0); o.fresh = Object.values(o.els).filter(m => m && m.fresh).length; o.ok = o.anew && o.fresh >= 3 && o.pipe.every(k => k === 'auspuh') && Object.values(o.els).every(m => m && m.el === m.want && m.one && m.dom && m.under && m.bot && m.shut && m.shut.bot && !m.shut.el && !m.shut.dom && m.shut.under) && !!o.empty && !o.empty.el && o.empty.under && o.drag.d < 0.01 && !o.drag.el && o.drag.under; return o; };
  const ELS = [['auspuh', 'auspuh'], ['zavore', 'zavore'], ['celjusti', 'celjusti'], ['vzmeti', 'vzmeti'], ['amortizerji', 'amortizerji'], ['stabilizatorji', 'stabilizatorji'], ['car:wheel', 'gume']];

  // 1. a vehicle of the plain view, its bottom the garage's (the KAZE; the LISICA has one of its own): the button, the camera, a tap on the car, the lift tapped, every way out
  await pick('kaze');
  {
    const s0 = await st(), out = {};
    const home = (s) => !s.under && !s.inner && s.lift < 0.001 && s.on === 'false' && !s.cls && near(s.rig, s0.rig) && s.cam[1] > 1;
    const seen = (s) => s.under && s.inner !== false && s.in && s.up > 0.5 && s.lift > 1 && s.on === 'true' && s.cls;
    await page.click('#g-pod'); await run(); const u = await st();
    T.check('the view from below: its button at least 40 x 40 px, on top; pressed, the car up on the lift, the camera under it (within its length, over the floor), looking up at its bottom', s0.w >= 40 && s0.h >= 40 && s0.top && s0.name === 'Pogled od spodaj' && home(s0) && seen(u), JSON.stringify({ s0, u }));
    const empty = await podAt('pod'); await page.evaluate(a => __garage.onTap(a.x, a.y), empty); await run(); out.tap = await st();
    const tp = await taps(ELS, [0.1, 0.32, 0.1]);
    T.check('from below, the garage\'s bottom: a tap on the exhaust, a brake, a caliper, a spring, a damper, the anti-roll bar, a tyre opens its own menu at the first tap, the part chosen by the same tap (K192), the view stays; a tap beside them shuts it, one more does nothing; a drag leaves the view straight up (K161), no menu', tp.ok, JSON.stringify(tp));
    await page.click('#g-pod'); await run(); out.button = await st();
    // (the lift itself tapped: the same view; the lift again: down)
    const lt = { down: await liftAt() };
    if (lt.down) { await page.evaluate(a => __garage.onTap(a.x, a.y), lt.down); await run(); lt.in = await st(); lt.up = await liftAt();
      if (lt.up) { await page.evaluate(a => __garage.onTap(a.x, a.y), lt.up); await run(); } lt.out = await st(); }
    if (lt.out && lt.out.under) { await page.evaluate(() => { Garage3D.below(false); }); await run(); }
    T.check('the lift tapped: the car up, seen from below; the lift tapped again: down, the camera where it was', !!lt.down && !!lt.up && seen(lt.in) && home(lt.out), JSON.stringify(lt));
    const leave = async (k, f) => { await page.click('#g-pod'); await run(); out['in_' + k] = seen(await st()); await f(); await page.waitForFunction(() => !Garage3D.under, null, { timeout: 30000 }); await run(); out[k] = await st(); };
    await leave('back', () => page.click('.g-foot .g-btn-back')); await leave('escape', () => page.keyboard.press('Escape')); await leave('phone', () => page.evaluate(() => { history.back(); }));
    T.check('the view from below: a tap under the car beside its parts opens no menu; left by the same button, the back button, Escape and the phone\'s Back: the car down, the camera where it was, the garage still there', out.tap.under && !out.tap.menu && home(out.button) && out.in_back && home(out.back) && out.in_escape && home(out.escape) && out.in_phone && home(out.phone) && /garaza\.html/.test(page.url()), JSON.stringify(out));
    await viewport(915, 412); await page.click('#g-pod'); await run(); const w = await st(); await viewport(412, 915); await page.evaluate(() => { __garage.advance(0.1); }); const t = await st();
    await page.evaluate(() => { __garage.pickCar('raketa'); }); await run(); await page.waitForFunction(() => Garage3D.info.car === 'raketa' && !Garage3D.swapping, null, { timeout: 60000 }); await run(); const v = await st();
    T.check('the view from below lying down too, aimed again when the phone is turned; another car chosen: first out of it, then the swap', seen(w) && w.top && w.w >= 40 && seen(t) && v.car === 'raketa' && !v.under && v.lift < 0.001 && v.on === 'false' && v.cam[1] > 1, JSON.stringify({ w, t, v }));
  }

  // 2. the KOLIBRI: the same plain view as every other vehicle (no schematic view, no parts' tags): the camera under it, its own
  // modelled underside (the inner block drawn in the view only, a share of it facing down under the floor's own height), neither the
  // plain plate nor the garage's bottom; the same ways out
  await pick('kolibri');
  {
    // (the home view first: the camera and the car's box at rest, two equal readings half a second of the scene apart)
    let k0 = await st(); const out = {};
    for (let i = 0; i < 40; i++) { await page.evaluate(() => { __garage.advance(0.5); }); await run(); const k = await st(), same = near(k.rig, k0.rig) && k.lift < 0.001; k0 = k; if (same) break; }
    const homeK = (s) => !s.under && !s.inner && s.lift < 0.001 && s.on === 'false' && !s.cls && near(s.rig, k0.rig) && s.cam[1] > 1;
    const seenK = (s) => s.under && s.inner === true && s.in && s.up > 0.5 && s.lift > 1 && s.on === 'true' && s.cls;
    await page.click('#g-pod'); await run(); const u = await st();
    const b = await page.evaluate(() => { const G = Garage3D, cv = G.cur, m = G.underMarks(), g = cv.v.body.geometry, U = g.userData, a = g.attributes.position, K = cv.kit; let down = 0;
      // (the triangles of the inner block that face down, under the car's lowest edge + 0.35 m: the underside itself)
      const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), n = new THREE.Vector3(), ix = g.index;
      for (let i = U.outerN; i < U.N; i += 3) { const q = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k); A.fromBufferAttribute(a, q[0]); B.fromBufferAttribute(a, q[1]); C.fromBufferAttribute(a, q[2]);
        n.subVectors(B, A).cross(C.clone().sub(A)); if (n.length() > 1e-9 && n.normalize().y < -0.7 && Math.max(A.y, B.y, C.y) < K.bottom + 0.35) down++; }
      return { marks: m ? m.length : 0, own: G.ownBottom, plate: cv.under.visible, dno: !!cv.dno, N: U.N, outerN: U.outerN, down }; });
    const empty = await podAt('pod'), tap = await page.evaluate(a => { const h = Garage3D.pick(a.x, a.y); __garage.onTap(a.x, a.y); return h ? h.kind : null; }, empty); await run(); out.tap = await st(); out.tap.kind = tap;
    const tp = await taps(ELS, [0.4, 0.18, -0.05]);
    T.check('the KOLIBRI from below: a tap on the exhaust, a brake, a caliper, a spring, a damper, the anti-roll bar, a tyre of its own bottom opens its own menu, the view stays; a tap beside them shuts it, one more does nothing; a drag leaves the view straight up (K161), no menu', tp.ok, JSON.stringify(tp));
    await page.click('#g-pod'); await run(); out.button = await st();
    const leave = async (k, f) => { await page.click('#g-pod'); await run(); out['in_' + k] = seenK(await st()); await f(); await page.waitForFunction(() => !Garage3D.under, null, { timeout: 30000 }); await run(); out[k] = await st(); };
    await leave('back', () => page.click('.g-foot .g-btn-back')); await leave('escape', () => page.keyboard.press('Escape')); await leave('phone', () => page.evaluate(() => { history.back(); }));
    T.check(`the KOLIBRI: the same plain view from below (the camera under it, no schematic view, no parts\' tags), its own modelled underside (${b.down} triangles facing down in the inner block), neither the plain plate nor the garage\'s bottom; a tap beside its parts opens no menu`,
      homeK(k0) && seenK(u) && b.marks === 0 && b.own === true && b.plate === false && !b.dno && b.N > b.outerN && b.down >= 20 && out.tap.under && !out.tap.menu && out.tap.kind !== 'und', JSON.stringify({ k0, u, b, tap: out.tap }));
    T.check('the KOLIBRI: left by the button, the back button, Escape and the phone\'s Back: the car down, the camera where it was, the garage still there', homeK(out.button) && out.in_back && homeK(out.back) && out.in_escape && homeK(out.escape) && out.in_phone && homeK(out.phone) && /garaza\.html/.test(page.url()), JSON.stringify({ home: k0.rig, url: page.url(), out }));
  }

  // 3. a car whose model has no bottom of its own keeps the plain plate (ownBottom false), one with it does not: every vehicle whose
  // file (the P206's: the LEV's, the CISTERNA's: the TITAN's, a retired one's: its heir's, drawn for it) speaks of no underside but those modelled closed below and the two open
  // ones (closed); and boxes over the plate: a roof alone, a floor 0.3 and 0.85 m over it (0.85: a lorry's own floor, in a low car its
  // inside); a floor in the inner block only (past the draw range): found, the draw range left as it was
  {
    const o = await page.evaluate(async () => { const D = Garage3D._dbg, was = Garage3D.cur.spec, closed = ['formula', 'srsen', 'lm', 'kolibri', 'kozorog', 'skobec', 'strelica', 'mravlja', 'lev', 'zlatica', 'mrmot'], out = { bad: [], plain: 0, own: 0, box: {} };
      const text = {}; await Promise.all(Core.MODELS.map(async M => { text[M.id] = M.kit && M.def ? await (await fetch('js/cars/' + M.id + '.js')).text() : ''; }));   // (M.kit: a model with its own js/cars/<id>.js; the old loft bodies have M.def for the shop's mounts only)
      const box = (cv, top, floor) => { const g = new THREE.Group(), P = new THREE.Box3().setFromObject(cv.under), w = P.max.x - P.min.x, d = P.max.z - P.min.z, m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
        for (const y of [top, floor]) if (y) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), m); q.position.set((P.min.x + P.max.x) / 2, P.min.y + y, (P.min.z + P.max.z) / 2); g.add(q); } g.updateMatrixWorld(true); return D.ownBottom({ root: cv.root, under: cv.under, v: { bodyG: g } }); };
      const inBox = (cv, floor) => { const P = new THREE.Box3().setFromObject(cv.under), w = P.max.x - P.min.x, d = P.max.z - P.min.z, pos = [];
        for (const y of [1.1, floor]) { const q = new THREE.BoxGeometry(w, 0.02, d).toNonIndexed(); q.translate((P.min.x + P.max.x) / 2, P.min.y + y, (P.min.z + P.max.z) / 2); pos.push(...q.attributes.position.array); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.userData = { N: 72, outerN: 36 }; g.setDrawRange(0, 36);
        const body = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), bodyG = new THREE.Group(); bodyG.add(body); bodyG.updateMatrixWorld(true);
        return [D.ownBottom({ root: cv.root, under: cv.under, v: { bodyG, body } }), g.drawRange.count]; };
      for (const M of Core.MODELS) { Garage3D.show(Object.assign({}, was, { M })); const cv = Garage3D.cur, own = D.ownBottom(cv);
        if (closed.includes(M.id)) { if (!own) out.bad.push(M.id); out.own++; } else if (((M.def && M.def.look) || {}).ownBottom == null && !/from below|underside|\bdno\b/i.test(text[M.id] + (text[{ p206: 'lev', cisterna: 'titan' }[M.id] || M.heir] || ''))) { if (own) out.bad.push(M.id); out.plain++; }
        if (M.id === 'pico') out.box = { lowRoof: box(cv, 1.1), lowIn: box(cv, 1.1, 0.85), lowFloor: box(cv, 1.1, 0.3), tallRoof: box(cv, 2.5), tallFloor: box(cv, 2.5, 0.85), inner: inBox(cv, 0.3), innerIn: inBox(cv, 0.85) }; await new Promise(r => setTimeout(r, 0)); }
      const go = async (on) => { Garage3D.below(on); for (let t = 0; t < 60; t += 0.5) { __garage.advance(0.5); await new Promise(r => setTimeout(r, 0)); if (!Garage3D.busy) break; } };
      const of = (id) => Core.MODELS.find(m => m.id === id);
      // (the inner block drawn in the view only, the plate away there: a bottom in the inner block (the LEV), one in the shell (the LM, no inner block: its plate away on the floor too))
      out.range = []; for (const id of ['lev', 'lm']) { Garage3D.show(Object.assign({}, was, { M: of(id) })); const g = Garage3D.cur.v.body.geometry, U = g.userData, n = () => g.drawRange.count === U.N ? 'N' : g.drawRange.count === U.outerN ? 'outer' : '?';
        out.range.push(n()); await go(true); out.range.push(n(), Garage3D.cur.under.visible, Garage3D.ownBottom); await go(false); out.range.push(n(), Garage3D.cur.under.visible); }
      // (a vehicle's own word, look.ownBottom, before the measure)
      const word = (M, w) => { const L = M.def.look, h = 'ownBottom' in L, o = L.ownBottom; Garage3D.show(Object.assign({}, was, { M })); L.ownBottom = w; const r = D.ownBottom(Garage3D.cur); if (h) L.ownBottom = o; else delete L.ownBottom; return r; };
      out.word = [word(of('kolibri'), false), word(of('vidra'), true)];
      Garage3D.show(was); __garage.advance(0.1); return out; });
    T.check(`the view from below: a car without a bottom of its own keeps the plain plate (${o.plain} vehicles), the closed ones do not; a lorry's floor 0.85 m over the plate is its bottom, a low car's inside at that height is not; a floor in the undrawn inner block counts, drawn in the view only; look.ownBottom goes before the measure`,
      !o.bad.length && o.own === 11 && !o.box.lowRoof && !o.box.lowIn && o.box.lowFloor && !o.box.tallRoof && o.box.tallFloor && o.box.inner.join() === 'true,36' && o.box.innerIn.join() === 'false,36' && o.range.join() === 'outer,N,false,true,outer,true,?,?,false,true,?,false' && o.word.join() === 'false,true', JSON.stringify(o));
  }

  // 4. every vehicle seen from below: its own bottom, or the garage's (js/garaza-dno.js) in the plate's place while it is up: within the
  // car's outline, nothing of it lower than 12 cm under the car's lowest edge, its cost bounded; on the floor again the plate (a
  // vehicle of the schematic view would have its own, not measured here: there is none now, the KOLIBRI among those with their own;
  // nor a low flat car on the garage's bottom: they all have their own by now)
  {
    const o = await page.evaluate(async () => { const D = Garage3D._dbg, was = Garage3D.cur.spec, out = { bad: [], own: 0, dno: 0, n18: [], tris: 0, kinds: {} };
      for (const M of Core.MODELS) { Garage3D.show(Object.assign({}, was, { M })); const cv = Garage3D.cur; D.ownIn(cv); if (cv.ownUb == null) { out.n18.push(M.id); continue; } D.raise(1.2);
        if (cv.ownUb) { out.own++; if (cv.dno) out.bad.push([M.id, 'both']); }
        else { const g = cv.dno && cv.dno.geometry, a = g && g.attributes.position; if (!a || !cv.dno.visible || cv.under.visible) { out.bad.push([M.id, 'none']); continue; }
          g.computeBoundingBox(); const b = g.boundingBox, K = cv.kit, w = Math.max(K.hw, ...cv.wheels.map(q => Math.abs(q.z) + q.wd / 2)), low = Math.min(K.bottom, ...cv.wheels.map(q => q.y - q.r * 0.6)); out.dno++; out.tris = Math.max(out.tris, a.count / 3); const k = GarageDno.kind(M); out.kinds[k] = (out.kinds[k] || 0) + 1;
          if (!(b.min.x > K.rear - 0.15 && b.max.x < K.front + 0.02 && b.max.z <= w + 0.01 && b.min.z >= -w - 0.01 && b.min.y > low - 0.12)) out.bad.push([M.id, [b.min.x - K.rear, b.max.x - K.front, b.max.z - w, b.min.y - low].map(v => +v.toFixed(3))]); }
        D.raise(0); if (!cv.ownUb && (cv.dno.visible || !cv.under.visible)) out.bad.push([M.id, 'floor']); await new Promise(r => setTimeout(r, 0)); }
      Garage3D.show(was); __garage.advance(0.1); return out; });
    T.check(`every vehicle has a bottom to see from below: ${o.own} their own, ${o.dno} the garage's (at most ${o.tris} triangles, within the car's outline), drawn only while the car is up; none left to the schematic view (${o.n18.length})`, !o.bad.length && !o.n18.length && o.own + o.dno > 50 && o.tris > 5000 && o.tris < 32000 && ['floor', 'ev', 'frame'].every(k => o.kinds[k]), JSON.stringify(o));
  }
  // K161 (the user 24. 12. 2026, »A«): from below every vehicle has the scheme's parts over its own bottom, the chosen one orange, the
  // others blue, their names down the side; a name tapped (K192: one tap) chooses the part and opens its menu at once; the menu shut:
  // the names back, that one the chosen; the line »Izbrano« opens the chosen part's menu. A petrol one with the garage's bottom, one with its own, an electric one (no exhaust), a lorry.
  { const K = {}; for (const id of ['kaze', 'kolibri', 'ev', 'truck']) { await pick(id); await page.evaluate(() => { Garage3D.below(true); }); await run();
      const hex = () => page.evaluate(() => { const G = Garage3D, U = G._dbg.und, o = {}; for (const el of G.underParts()) o[el] = U.pm[el].color.getHex(); return o; });
      const k = K[id] = await page.evaluate(() => { const G = Garage3D, d = G.camera.getWorldDirection(new THREE.Vector3()), B = [...document.querySelectorAll('.g-ulb')];
        return { under: G.under, up: +d.y.toFixed(3), parts: G.underParts(), sel: G.underSel, car: G.cur.root.id, list: B.map(b => b.dataset.ul), on: B.filter(b => b.classList.contains('on')).map(b => b.dataset.ul), chip: !!document.querySelector('.g-uls'),
          seen: B.every(b => { const q = b.getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return q.width >= 40 && q.height >= 28 && e === b && q.right <= innerWidth && q.bottom <= innerHeight; }) }; });
      k.c0 = await hex(); const nx = k.list.find(e => e !== k.sel); await page.click('.g-ulb[data-ul="' + nx + '"]'); await run();
      Object.assign(k, { nx, c1: await hex() }, await page.evaluate(() => ({ sel1: Garage3D.underSel, car1: Garage3D.cur.root.id, menu1: __garage.menu ? __garage.menu.el : null, under1: Garage3D.under })));
      await page.evaluate(() => { __garage.closeMenu(); }); await run(); Object.assign(k, { c1: await hex() }, await page.evaluate(() => ({ sel1b: Garage3D.underSel, menu1b: !!__garage.menu, on1: [...document.querySelectorAll('.g-ulb.on')].map(b => b.dataset.ul) })));
      await page.click('.g-uls'); await run(); Object.assign(k, await page.evaluate(() => ({ menu2: __garage.menu ? __garage.menu.el : null, under2: Garage3D.under, list2: document.querySelectorAll('.g-ulb').length })));
      await page.evaluate(() => { __garage.closeMenu && __garage.closeMenu(); }); await page.keyboard.press('Escape'); await run(); if (await page.evaluate(() => Garage3D.under)) { await page.evaluate(() => { Garage3D.below(false); }); await run(); }
      k.out = await page.evaluate(() => ({ under: Garage3D.under, parts: Garage3D.underParts().length, list: document.querySelectorAll('.g-ulb').length }));
      const ORA = 0xff8a1e, MOD = 0x3d9bff, col = (c, sel) => k.list.every(e => c[e] === (e === sel ? ORA : MOD));
      k.ok = k.under && k.up > 0.999 && k.list.length >= 4 && k.list.every(e => k.parts.includes(e)) && k.list.includes('auspuh') === (id !== 'ev') && k.on.length === 1 && k.on[0] === k.sel && k.chip && k.seen && col(k.c0, k.sel)
        && k.sel1 === nx && k.menu1 === nx && k.under1 && k.sel1b === nx && !k.menu1b && k.on1.length === 1 && k.on1[0] === nx && col(k.c1, nx) && k.menu2 === nx && k.under2 && !k.list2 && !k.out.under && !k.out.parts && !k.out.list; }
    T.check('K161, from below (a petrol car, the KOLIBRI, an electric one, a lorry): the camera straight up, the scheme\'s parts named down the side, the chosen one orange, the others blue; a name tapped once (K192): that part chosen and its menu open; the menu shut: the names back, that one orange; the line of the chosen one opens its menu; out of the view: all gone',
      Object.values(K).every(k => k.ok), JSON.stringify(K).slice(0, 1800)); }
  // K184 (the review of K161): a narrow hull between open wheels (the STRELICA 61, no exhaust to replace). On the way up the scheme (it
  // has no depth) is not drawn over the body and no part is named; up there: the strips of the light under the hull, not out at the
  // wheels' width, the car's nose under the view's button and the line »Izbrano«; an option previewed in a part's menu builds the car
  // anew: the exhaust it has not stays away; on the way down the scheme fades with the camera.
  { await pick('strelica'); const k = {}, snap = () => page.evaluate(() => { const G = Garage3D, U = G._dbg.und, ex = U.g && U.g.children.filter(m => (m.userData.undEl || m.userData.hullEl) === 'auspuh');
      return { under: G.under, g: !!U.g, vis: !!(U.g && U.g.visible), f: +U.f.toFixed(3), parts: G.underParts().length, list: document.querySelectorAll('.g-ulb').length, ex: ex ? ex.length : 0, exVis: !!ex && ex.some(m => m.visible), car: G.cur.root.id }; });
    const step = (t) => page.evaluate(async (t) => { for (let i = 0; i < t * 10 - 0.5; i++) { __garage.advance(0.1); await new Promise(r => setTimeout(r, 0)); } }, t);
    await page.click('#g-pod'); await step(1.2); k.up = await snap(); await run(); await page.evaluate(() => { __garage.advance(0.2); }); k.in = await snap();
    k.geo = await page.evaluate(() => { const G = Garage3D, U = G._dbg.und, cv = G.cur, K = cv.kit, m = U.g.children.find(m => m.userData.undEl === 'luc_pod_avtom'); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox;
      const q = G.renderer.domElement.getBoundingClientRect(), y = (x) => { const v = cv.v.grp.localToWorld(new THREE.Vector3(x, K.bottom, 0)).project(G.camera); return q.top + (1 - v.y) / 2 * q.height; }, pod = document.getElementById('g-pod').getBoundingClientRect(), chip = document.querySelector('.g-uls').getBoundingClientRect();
      return { z: +Math.max(-b.min.z, b.max.z).toFixed(3), x: [+b.min.x.toFixed(2), +b.max.x.toFixed(2)], hw: +K.hw.toFixed(3), len: [+K.rear.toFixed(2), +K.front.toFixed(2)], nose: Math.round(Math.min(y(K.front), y(K.rear))), pod: Math.round(pod.bottom), chip: Math.round(chip.bottom) }; });
    await page.evaluate(() => { Garage3D.underPick('celjusti'); __garage.advance(0.1); }); await page.click('.g-uls'); await run();
    k.menu = await page.evaluate(() => __garage.menu ? __garage.menu.el : null); await page.evaluate(() => { const c = [...document.querySelectorAll('#g-menu .g-tl')].filter(b => !b.classList.contains('sel')); c[c.length - 1].click(); }); await run(); k.pre = await snap();
    await page.keyboard.press('Escape'); await run(); await page.evaluate(() => { __garage.advance(0.2); }); k.shut = await snap();
    await page.click('#g-pod'); await step(1.2); k.down = await snap(); await run(); k.out = await snap();
    T.check('K184, the STRELICA 61 from below: on the way up no scheme over the body and no names; up there the light\'s strips under the narrow hull, the nose under the view\'s button; a part\'s option previewed (the car built anew): the exhaust it has not stays away; on the way down the scheme fades, then gone',
      k.up.under && k.up.g && !k.up.vis && !k.up.parts && !k.up.list && k.in.vis && k.in.f === 1 && k.in.list >= 4 && k.in.ex > 0 && !k.in.exVis && k.geo.z < k.geo.hw - 0.2 && k.geo.x[0] > k.geo.len[0] && k.geo.x[1] < k.geo.len[1] && k.geo.nose >= k.geo.pod && k.geo.nose >= k.geo.chip
        && k.menu === 'celjusti' && k.pre.car !== k.in.car && k.pre.under && k.pre.vis && k.pre.ex > 0 && !k.pre.exVis && k.shut.list === k.in.list && !k.shut.exVis && k.down.f < 0.5 && !k.down.list && !k.out.under && !k.out.g && !k.out.list, JSON.stringify(k)); }
  T.check('no page errors (the garage)', !errors.length, errors.slice(0, 5).join(' | '));

  // 5. from the game (index.html): the garage over its car screen on the TITAN; the phone's Back from the view from below only leaves
  // the view, the next one closes the garage
  {
    await page.goto(srv.base + '/index.html');
    await page.waitForFunction(() => window.__game && __game.screen === 'title', null, { timeout: 180000 });
    await page.evaluate(() => __game.onAction('to-car')); await page.waitForTimeout(400);
    await page.click('#car-cats [data-cat="tovornjaki"]'); await page.waitForTimeout(200);
    await page.click('#car-strip [data-car="' + await page.evaluate(() => Core.MODELS.findIndex(m => m.id === 'titan')) + '"]'); await page.waitForTimeout(300);
    await page.evaluate(() => { __game.onAction('car-garage'); });
    const fr = await (await page.waitForSelector('#garaza', { state: 'attached', timeout: 60000 })).contentFrame();
    await fr.waitForFunction(() => window.__garage && Garage3D.ready && window.__garageEmbed && __garageEmbed.shown && __garage.S.car === 'titan', null, { timeout: 180000 });
    await fr.evaluate(() => { const el = document.getElementById('g-guide'); for (let i = 0; i < 8 && el.classList.contains('on'); i++) el.querySelector('[data-guide]').click(); __garage.hold = true; }); await run(fr);
    await fr.evaluate(() => { __garage.onAct('under'); }); await run(fr);
    const on = await fr.evaluate(() => Garage3D.under && Garage3D.info.lift > 1);
    await page.evaluate(() => { history.back(); }); await fr.waitForFunction(() => !Garage3D.under, null, { timeout: 30000 }); await run(fr); await page.waitForTimeout(200);
    const s1 = await page.evaluate(() => ({ off: document.getElementById('garaza').classList.contains('off'), screen: __game.screen })), l1 = await fr.evaluate(() => Garage3D.info.lift);
    await page.evaluate(() => { history.back(); });
    const shut = await page.waitForFunction(() => document.getElementById('garaza').classList.contains('off') && __game.screen === 'car', null, { timeout: 60000 }).then(() => true, () => false);
    T.check('the phone\'s Back in the garage over the game: from below only back to the garage (still open, the car down), the next one the game\'s car screen', on && !s1.off && l1 < 0.001 && shut, JSON.stringify({ on, s1, l1, shut }));
    await page.waitForTimeout(300);
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
