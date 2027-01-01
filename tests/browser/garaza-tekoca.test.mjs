// The garage running smoothly (24. 12. 2026: »garaža šteka, ko vrtim kamero in klikam po vozilu«). Nothing here measures time: it counts
// what made the long frames.
//  1. A part's preview shown a second time (the same menu, the same option, shut, once more): no shader program made anew (WebGL
//     linkProgram counted). three deletes a program with the last material that uses it, so every car built anew (the preview, a tile's
//     picture, the car back) made and linked the same programs again at each tap; js/garage3d.js keeps them now (PROG_KEEP).
//  2. The programs kept: few, far under the cap, no more after the second round.
//  3. While the finger turns the car (Garage3D.turning) no tile's picture is drawn (each builds a whole car): the queue waits and empties
//     once the turn stops.
//  4. Turning alone (the pointer down and moved): the car turns, no ray cast, no shadow pass, no program made.
//  5. The big screen's picture of a car changed (a part previewed): made in steps, not in the one frame it changes in (readPixels counted
//     a frame); it does follow the car.
//  6. No car built whole in one go: the work of one callback counted by its Math calls (a part's menu, a tile, the menu shut, another car),
//     a car built whole the measure; no picture packed on the page's thread (toDataURL).
//  7. The first tap on an old car's door: no program linked at the tap, all prepared ahead while nothing is touched.
//   node tests/browser/garaza-tekoca.test.mjs
// @run 600 s
// @run with ^js\/(garage|garage3d|garage-klik|garage-anim-deli)\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-tekoca');
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await ctx.addInitScript(() => { const N = window.__n = { link: 0, read: 0, ray: 0 };
    for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) { if (!C) continue; const P = C.prototype, l = P.linkProgram, r = P.readPixels;
      P.linkProgram = function (...a) { N.link++; return l.apply(this, a); }; P.readPixels = function (...a) { N.read++; return r.apply(this, a); }; } });
  // (the guide of the first visit seen: it comes 0.4 s after the page is ready and would lie over the car, the taps caught by it)
  await page.addInitScript(() => { try { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'kolibri', lang: 'sl', sound: true, guide: 1, flag: '' })); } catch (_) { } });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { for (const n of ['intersectObject', 'intersectObjects']) { const o = THREE.Raycaster.prototype[n]; THREE.Raycaster.prototype[n] = function (...a) { __n.ray++; return o.apply(this, a); }; } });
  const frames = (n) => page.evaluate((n) => new Promise(res => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : res()); f(); }), n);
  const still = () => page.waitForFunction(() => !Garage3D.busy && !__garage.partPics.q && Garage3D._dbg.stats.shadow === 0, null, { timeout: 120000 });
  await page.evaluate(() => { const g = __garage; g.S.money = 5e7; g.pickCar('kolibri'); g.S.cars.kolibri.own = true; });
  await still();
  // (the pictures of other parts, drawn ahead while nothing is touched (js/garage-klik.js): the first of a kind, the nuts' for one, makes its own program, in
  // whichever round it falls. Those programs are counted apart (other): they are no part's preview made anew)
  await page.evaluate(() => { const G = Garage3D, f = G.partThumbG; __n.other = 0;
    G.partThumbG = function* (M, el, ...a) { const g = f.call(this, M, el, ...a); if (el === 'gume') return yield* g; let v;
      try { for (;;) { const n0 = __n.link, q = g.next(v), d = __n.link - n0; __n.link = n0; __n.other += d; if (q.done) return q.value; v = yield q.value; } } finally { g.return(); } }; });
  // a round: the tyres' menu (its pictures drawn: a whole car each), another option previewed on the car (the car built anew), the menu shut (the car back)
  const round = async () => { const n0 = await page.evaluate(() => __n.link);
    const pv = await page.evaluate(() => { __garage.openMenu({ el: 'gume', key: null, car: true }); return !!__garage.menu; }); await still();
    const p1 = await page.evaluate(() => { const m = __garage.menu, t = m.sel ? m.sel[0] : 0, j = ((m.sel ? m.sel[1] : 0) + 1) % 4; __garage.tile(t, j); return Garage3D.previewing; }); await frames(4); await still();
    await page.evaluate(() => __garage.closeMenu()); await page.waitForFunction(() => !Garage3D.previewing, null, { timeout: 120000 }).catch(() => {}); await frames(4); await still();   // (the car back is built in steps: on a slow machine more than four frames)
    return page.evaluate(([n0, pv, p1]) => ({ menu: pv, prev: p1, back: !Garage3D.previewing, link: __n.link - n0, prog: Garage3D._dbg.programs - __n.other, other: __n.other, pics: __garage.partPics.real }), [n0, pv, p1]); };
  const r1 = await round(), r2 = await round();
  T.check('a part\'s preview a second time (the tyres\' menu, another option on the car, the menu shut): no shader program made anew', r1.menu && r1.prev && r1.back && r2.prev && r2.back && r2.link === 0, JSON.stringify({ r1, r2 }));
  T.check('the programs kept: few (under 200), no more after the second round; the tiles\' pictures drawn', r2.prog > 0 && r2.prog < 200 && r2.prog === r1.prog && r1.pics > 0, JSON.stringify({ r1, r2 }));
  // the finger turning the car: the pictures of another menu wait
  { const a = await page.evaluate(() => { const u = Garage3D._dbg.user; u.drag = true; __garage.openMenu({ el: 'zatemnitev', key: null, car: true }); return { q: __garage.partPics.q, read: __n.read, turning: Garage3D.turning }; });
    await frames(12);
    const b = await page.evaluate(() => { const o = { q: __garage.partPics.q, read: __n.read }; Garage3D._dbg.user.drag = false; return o; });
    await page.waitForFunction(() => !__garage.partPics.q, null, { timeout: 120000 });
    const c = await page.evaluate(() => { const o = { q: __garage.partPics.q, read: __n.read, turning: Garage3D.turning }; __garage.closeMenu(); return o; });
    T.check('the finger turning the car: no tile\'s picture drawn meanwhile (the queue waits), all drawn once the turn stops', a.turning && a.q > 0 && b.q === a.q && b.read === a.read && c.q === 0 && c.read > b.read && !c.turning, JSON.stringify({ a, b, c })); }
  await frames(4); await still();
  // (the screens' car pictures follow the car a few frames on: waited out, till nothing is built any more)
  for (let i = 0, r0 = -1; i < 40; i++) { const r = await page.evaluate(() => __n.ray + __n.read); if (r === r0) break; r0 = r; await frames(8); }
  // turning alone: the pointer down on the stage and moved
  { const bx = await page.evaluate(() => { const r = document.getElementById('g-stage').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.3]; });
    const dir = () => page.evaluate(() => { const d = Garage3D.camera.getWorldDirection(new THREE.Vector3()); return Math.atan2(d.x, d.z); }), y0 = await dir();   // (the camera's own direction: at rest it takes the finger's turn over every frame)
    const a = await page.evaluate(() => ({ link: __n.link, ray: __n.ray, sh: 0 }));
    const gone = () => page.evaluate(() => Garage3D._dbg.pieces.filter(p => !p.root.visible).length);   // (a piece of the room right in the camera's way steps aside, js/garage3d.js stepPieces: its shadow is drawn anew once, that sample is not counted)
    await page.mouse.move(bx[0], bx[1]); await page.mouse.down(); let sh = 0, was = await gone(), steps = 0, turning = false;
    for (let i = 1; i <= 10; i++) { await page.mouse.move(bx[0] + i * 12, bx[1]); await frames(2); const s = await page.evaluate(() => ({ sh: Garage3D._dbg.stats.shadow, t: Garage3D.turning })), g = await gone(); if (g === was) sh += s.sh; else steps++; was = g; turning = turning || s.t; }
    const b = await page.evaluate(() => ({ link: __n.link, ray: __n.ray })), y1 = await dir(), dy = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0));
    await page.mouse.move(bx[0] + 121, bx[1]); await page.waitForTimeout(400); await page.mouse.up();
    T.check('turning the car: it turns, no ray cast, no shadow pass, no program made', turning && Math.abs(dy) > 0.05 && b.ray === a.ray && b.link === a.link && sh === 0 && steps < 3, JSON.stringify({ a, b, dy, sh, steps, turning })); }
  // a finger's tap on the car itself (the door, the lamp), not only the page's own functions: its choice opens (js/garage-klik.js), a turn just before it or not
  // (the lamp from the car's front: one that the car itself hides takes no tap, js/garage3d.js lampSeen)
  { await frames(4); await still(); const r = {}, face = async (yaw) => { for (let i = 0; i < 4; i++) { await page.evaluate((yaw) => { const p = Garage3D.camera.position, d = yaw - Math.atan2(p.x, p.z); Garage3D._dbg.user.yaw = Math.atan2(Math.sin(d), Math.cos(d)); }, yaw); await frames(2); } await frames(4); await still(); };
    await face(-1.2); r.hidden = await page.evaluate(() => { let n = 0; for (let y = 200; y < 600; y += 8) for (let x = 8; x < 404; x += 8) { const h = Garage3D.pick(x, y); if (h && (h.key === 'zarometi' || h.el === 'zarometi')) n++; } return n; });
    for (const [nm, key] of [['door', 'car:door'], ['lamp', 'zarometi']]) { await face(nm === 'lamp' ? 0.8 : 0.12);
      const at = await page.evaluate((key) => { const b = document.getElementById('g-gl').getBoundingClientRect(); for (let y = 270; y < 440; y += 8) for (let x = 40; x < 380; x += 8) { const hit = (dx, dy) => { const h = Garage3D.pick(x + dx, y + dy); return h && (h.key === key || h.el === key); }; if (hit(0, 0) && hit(6, 0) && hit(-6, 0)) return [b.left + x, b.top + y]; } return null; }, key);
      if (at) await page.mouse.click(at[0], at[1]); await frames(3); r[nm] = await page.evaluate(() => GarageKlik.M.st.el); await page.evaluate(() => GarageKlik.back()); await frames(4); await still(); }
    T.check('a finger\'s tap on the car: the door opens the doors\' choice, a head lamp the lamps\', none from behind', r.door === 'vrata' && r.lamp === 'zarometi' && r.hidden === 0, JSON.stringify(r)); }
  // (24. 12. 2026: up to 10 minutes for the big screen's picture, not 900 frames: GitHub's machines are slow; here a few seconds)
  // the car changed just before the turn: the big screen's and the maquettes' cars wait for the turn's end too
  { const r = await page.evaluate(() => new Promise(res => { const g = __garage, u = Garage3D._dbg.user; g.openMenu({ el: 'gume', key: null, car: true });
      const m = g.menu, of = () => Garage3D.carKey(Garage3D.cur.spec), k0 = of(); g.tile(m.sel ? m.sel[0] : 0, ((m.sel ? m.sel[1] : 0) + 3) % 4);
      let key = null, ray0 = 0, read0 = 0, t0 = 0, n = 0, end = 0, w = 0, o = null;
      const f = () => { const b = Garage3D._dbg.big;
        if (key === null) { if (of() === k0 && ++w < 900) return requestAnimationFrame(f); key = of(); u.drag = true; ray0 = __n.ray; read0 = __n.read; t0 = performance.now(); }   // (the tap's own car, made in steps, on the table: from now on the finger turns it)
        n++;
        if (!end && n >= 12 && performance.now() - t0 > 2500) { o = { ray: __n.ray - ray0, read: __n.read - read0, job: !!b.job, n, put: key !== k0 }; u.drag = false; end = n; }
        const ok = b.key === Garage3D._dbg.bigWant && String(b.key).startsWith(key); if (end && (ok || performance.now() - t0 > 600000)) { g.closeMenu(); res(Object.assign(o, { made: ok })); } else requestAnimationFrame(f); };
      requestAnimationFrame(f); }));
    T.check('the car changed, then turned: no other car built meanwhile (no ray, no picture, no picture for the big screen begun), its picture made after the turn', r.put && r.ray === 0 && r.read === 0 && !r.job && r.made, JSON.stringify(r)); await frames(4); await still(); }
  // the big screen after a part's preview (an option not seen yet: a car not drawn before): the most pictures read back in one frame
  { await frames(4); await still();
    const r = await page.evaluate(() => new Promise(res => { const g = __garage; g.openMenu({ el: 'gume', key: null, car: true });
      const m = g.menu, k0 = Garage3D._dbg.big.key, c0 = Garage3D.carKey(Garage3D.cur.spec); g.tile(m.sel ? m.sel[0] : 0, ((m.sel ? m.sel[1] : 0) + 2) % 4);
      const r0 = __n.read; let key = c0, last = r0, max = 0, n = 0, jobs = 0; const t0 = performance.now();
      const f = () => { const b = Garage3D._dbg.big; key = Garage3D.carKey(Garage3D.cur.spec); max = Math.max(max, __n.read - last); last = __n.read; jobs += b.job ? 1 : 0;
        const ok = key !== c0 && b.key !== k0 && String(b.key).startsWith(key); if (ok || (++n, performance.now() - t0 > 600000)) { g.closeMenu(); res({ prev: key !== c0, made: ok, max, read: last - r0, jobs, n }); } else requestAnimationFrame(f); };
      requestAnimationFrame(f); }));
    T.check('the big screen\'s picture of the car with the part previewed: made, in steps, at most a few pictures a frame', r.prev && r.made && r.read >= 1 && r.jobs >= 1 && r.max <= 8, JSON.stringify(r)); }
  // no car built whole in one go: the work of a callback counted by its Math calls (a car's shapes are all sines and roots), a car built whole the measure (227 thousand; a callback 162 thousand at most, before the steps 204 to 446 thousand)
  { await frames(4); await still();
    const r = await page.evaluate(() => { const W = window.__w = { n: 0, max: 0, sum: 0, on: false, png: 0 };
      const end = () => { W.max = Math.max(W.max, W.n); W.sum += W.n; W.n = 0; W.on = false; };
      for (const k of ['sin', 'cos', 'sqrt', 'hypot', 'abs', 'max', 'min']) { const f = Math[k]; Math[k] = function () { W.n++; if (!W.on) { W.on = true; queueMicrotask(end); } return f.apply(this, arguments); }; }
      const u = HTMLCanvasElement.prototype.toDataURL; HTMLCanvasElement.prototype.toDataURL = function (...a) { W.png++; return u.apply(this, a); };
      const g = __garage, n0 = W.n; g.hold = true; Garage3D.carCanvas({ ...Garage3D.cur.spec, M: Core.MODELS.find(m => m.id === 'kozorog') }, 400, 200, {}); g.hold = false;
      { const p = performance.now.bind(performance); let c = 0; performance.now = () => p() + (c += 6); }   // (the page's clock hurried: a callback's time is up after a few steps on a fast computer too)
      return { whole: W.n - n0 }; });
    const act = async (nm, f, a) => { await page.evaluate(() => new Promise(r => setTimeout(() => { __w.max = __w.sum = __w.png = 0; r(); }, 0))); const was = await page.evaluate(() => JSON.stringify(Garage3D.aheadState.ready)); await page.evaluate(f, a); await frames(6); await still();
      // (another car: the two next to it built beforehand too, waited for: a slow computer needs longer for them than the 15 s below, the work would be read half done)
      if (nm === 'car') await page.waitForFunction((w) => { const q = Garage3D.aheadState.ready; return q.length === 2 && JSON.stringify(q) !== w; }, was, { timeout: 300000 }).catch(() => { });
      await page.waitForFunction(() => Garage3D.idle && !(Garage3D._dbg.big || {}).job, null, { timeout: 15000 }).catch(() => { }); r[nm] = await page.evaluate(() => [__w.max, __w.sum, __w.png]); };
    await act('menu', () => __garage.openMenu({ el: 'krilo', key: null, car: true }));
    await act('tile', () => __garage.tile(0, 1)); await act('shut', () => __garage.closeMenu());
    await act('car', () => { __garage.S.cars.ris && (__garage.S.cars.ris.own = true); __garage.pickCar('ris'); });
    const L = ['menu', 'tile', 'shut', 'car'].map(k => r[k]);
    T.check('a part\'s menu, a tile, the menu shut, another car: cars built, never one whole in one go (a callback under 0.8 of a car\'s work), no picture packed on the page\'s thread', r.whole > 1000 && L[0][1] > r.whole && L[3][1] > r.whole && L.every(q => q[0] < r.whole * 0.8 && q[2] === 0), JSON.stringify(r)); }
  // the first tap on an old car's door after the garage opens: its work prepared while nothing is touched (js/garage3d.js tapPrep), no program linked at the tap
  { await page.close(); const pg = await ctx.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'ev', lang: 'sl', sound: true, guide: 1, flag: '', cars: { ev: { own: true } } })));
    await pg.goto(srv.base + '/garaza.html'); await pg.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
    await pg.waitForFunction(() => Garage3D.idle && !Garage3D.busy, null, { timeout: 600000 });
    const at = await pg.evaluate(() => { const b = document.getElementById('g-gl').getBoundingClientRect(); for (let y = 270; y < 440; y += 8) for (let x = 40; x < 380; x += 8) { const hit = (dx) => { const h = Garage3D.pick(x + dx, y); return h && h.key === 'car:door'; }; if (hit(0) && hit(6) && hit(-6)) return [b.left + x, b.top + y]; } return null; });
    const n0 = await pg.evaluate(() => __n.link); if (at) await pg.mouse.click(at[0], at[1]);
    const r = await pg.evaluate((n0) => new Promise(res => { let n = 0; const f = () => (++n < 4 ? requestAnimationFrame(f) : res({ el: GarageKlik.M.st.el, link: __n.link - n0 })); f(); }), n0);
    T.check('the first tap on an old car\'s door: its choice opens, no shader program linked at the tap and the two frames after it (prepared ahead)', !!at && r.el === 'vrata' && r.link === 0, JSON.stringify({ at, ...r })); }
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
