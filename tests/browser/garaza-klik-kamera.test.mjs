// The garage after the user's second look (K1388, 30. 12.): a tap anywhere on the car leaves the camera where the player left it; at a wheel the
// small panel offers »Platišča | Gume«, each bought on its own; the colour circles on the floor paint the car at once, in the glass chamber.
import { serve, launch, checker } from './lib.mjs';
const T = checker('garaza-klik-kamera'), J = JSON.stringify, srv = await serve(), browser = await launch(), errors = [];
const SIZES = (process.env.K_SIZES || '412x915,375x553,844x390,1280x800').split(',').map(s => s.split('x').map(Number));
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, guide: 1, flag: '' })));
  await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { const g = __garage, G = Garage3D, K = GarageKlik, p = WebGL2RenderingContext.prototype;
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) p[k] = function () {};   // (nothing here looks at the picture)
    g.hold = true; window.__adv = async (s, d = 0.25) => { for (let t = 0; t < s; t += d) { g.advance(d); await new Promise(r => setTimeout(r)); } };
    // (the garage builds a car, a wheel in steps of the computer's own time, not of the game's: waited for by the clock, with a frame in between)
    window.__til = async (f) => { for (const t = performance.now(); !f() && performance.now() - t < 180000;) { g.advance(0.25); await new Promise(r => setTimeout(r, 4)); } };
    window.__quiet = async () => { await __til(() => !G.busy); await __adv(1); };
    window.__car = async (id) => { K.back(); K.back(); g.S.cars[id].own = true; g.S.money = 1e7; if (g.S.car !== id) g.pickCar(id); await __til(() => G.cur && G.cur.M.id === id && !G.busy); await __adv(1); return G.cur.M.id; };
    // (the view the garage opens with)
    window.__home = async () => { G._dbg.user.yaw = G._dbg.rest.home.yaw - G._dbg.rest.v.yaw; await __adv(1); };
    // (where the camera stands, where it looks, how the picture is shifted)
    window.__cam = () => { const c = G.camera; c.updateMatrixWorld(true); return [...c.position.toArray(), ...c.quaternion.toArray(), ...c.projectionMatrix.elements]; };
    window.__diff = (a, b) => +Math.max(...a.map((x, i) => Math.abs(x - b[i]))).toFixed(5);
    // (a point of every kind of part as it is seen now: the middle one of those a grid over the car finds; not where a colour circle on the floor is under the finger itself; on the part itself, where it can be, not up to 24 px beside it, which a hair's breadth can miss)
    window.__points = () => { const o = K.P.okvir(), F = {}; for (let y = o[1]; y <= o[3]; y += (o[3] - o[1]) / 24) for (let x = o[0]; x <= o[2]; x += (o[2] - o[0]) / 40) { const h = K.P.partAt(x, y), c = G.pick(x, y); if (h && !(c && c.kind === 'col' && !c.near)) (F[h.el || 'sam'] = F[h.el || 'sam'] || []).push([x, y, !!c && c.kind === 'car']); }
      return Object.entries(F).map(([e, a]) => { const na = a.filter(q => q[2]), b = na.length ? na : a; return [e, ...b[b.length >> 1].slice(0, 2)]; }); };
  });

  for (const [w, h] of SIZES) { await page.setViewportSize({ width: w, height: h }); await page.evaluate(() => __adv(1));
    for (const id of ['levs', 'truck']) {
      // 1. A tap on the car: the camera, its look and the picture's shift the same 2 s later, at the first tap, the second, and with the menu open.
      const r = await page.evaluate(async (id) => { const g = __garage, G = Garage3D, K = GarageKlik, o = { id: await __car(id), n: {}, bad: [] };
        for (const [yaw, open] of [[0, false], [1.9, false], [2.2, true]]) { K.back(); K.back(); if (yaw) G._dbg.user.yaw = yaw; if (open) K.M.meni(); await __adv(2.5); const P = __points();
          // (the bonnet alone takes it over the engine, as the user wants it; a tap anywhere else brings it back to the very place, the bonnet shut)
          const M = P.find(q => q[0] === 'motor'); if (M) { const a = __cam(); g.onTap(M[1], M[2]); await __adv(3); const went = __diff(a, __cam()), mot = K.M.st.mot, c = [[6, 140], [innerWidth - 6, 140], [6, innerHeight / 2]].find(q => !K.P.delMotorja(...q)); if (c) g.onTap(...c); await __adv(3); const d = __diff(a, __cam()); o.mot = (o.mot || []).concat([[went, d]]); if (!mot || went < 0.5 || d > 1e-4 || K.M.st.mot || G.isOpen('hood')) o.bad.push(['motor', yaw, open, mot, went, d, !!c]); if (open && !K.M.st.odprt) K.M.meni(); await __adv(1); }
          for (const [e, x, y] of P) if (e !== 'motor') for (const t of ['first', 'second']) { const a = __cam(), h = K.P.partAt(x, y); if (h && h.el === 'motor') continue; /* (an open door has left the bonnet under the finger) */ g.onTap(x, y); await __adv(2); const d = __diff(a, __cam()); o.n[e] = (o.n[e] || 0) + 1; if (d > 1e-4 || (!h && t === 'first')) o.bad.push([e, yaw, open, t, d]); }
          const a = __cam(); K.M.zapri(); await __adv(2); const d = __diff(a, __cam()); if (d > 1e-4) o.bad.push(['closing', yaw, open, d]); }
        G.openPart(null); await __adv(2); return o; }, id);
      T.check(`${w}×${h} ${id}: a tap on any part of the car does not move the camera, but for the bonnet: over the engine and back`, r.id === id && ['vrata', 'zatemnitev', 'platisca'].every(e => Object.keys(r.n).includes(e) || (e === 'platisca' && r.n.gume)) && Object.keys(r.n).length >= 6 && !r.bad.length, J(r));

      // 2. The circles on the floor: whole in the picture, with no button over them, nor the small panel (on a phone under 640 px high with the menu shut); the finger finds each; the car before them.
      const c = await page.evaluate(async (id) => { const G = Garage3D, K = GarageKlik, o = { bad: [], min: 1e9 }; await __car(id); await __home();
        const low = innerWidth < 480 && innerHeight < 640, cv = G.renderer.domElement, IX = [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'col' + i);
        for (const s of ['shut', 'part']) { if (s === 'part') { K.M.del('platisca'); await __adv(1.5); } const r = cv.getBoundingClientRect(), k = r.width / cv.clientWidth;
          for (const n of IX) { const b = G.box(n); if (!b) { o.bad.push([s, n, 'no circle']); continue; } const x = b.x + b.w / 2, y = b.y + b.h / 2, L = r.left + b.x * k, U = r.top + b.y * k; o.min = Math.min(o.min, Math.round(b.w)); if (s === 'part' && low) continue;
            if (L < 0 || L + b.w * k > innerWidth) o.bad.push([s, n, 'off the picture', Math.round(L), Math.round(b.w)]);
            for (const [dx, dy] of [[0.5, 0.5], [0.2, 0.5], [0.8, 0.5], [0.5, 0.8]]) { const e = document.elementFromPoint(L + b.w * k * dx, U + b.h * k * dy); if (!e || e.closest('button, .gk-list, .gk-st, #g-klik .gk-vr')) o.bad.push([s, n, 'covered', e && (e.id || e.className)]); }
            const h = G.pick(x, y); if (!h || h.key !== n) o.bad.push([s, n, 'not picked', h && h.key]); } }
        K.back(); K.back(); return o; }, id);
      T.check(`${w}×${h} ${id}: the eight circles whole, free of the buttons and of the panel, each found by a finger`, !c.bad.length && c.min >= (Math.min(w, h) < 360 ? 20 : 24), J(c)); } }

  // 3. A circle paints: at once, without a menu, with the glass chamber; the camera as it was after it. The car over a circle is the one tapped.
  await page.setViewportSize({ width: 412, height: 915 }); await page.evaluate(() => __adv(1));
  for (const id of ['levs', 'truck']) { const r = await page.evaluate(async (id) => { const g = __garage, G = Garage3D, K = GarageKlik, o = { id: await __car(id) }; await __home(); const col = () => g.S.cars[id].color, m0 = g.S.money, a = __cam();
      const P = [2, 5].find(i => i !== col()), b = G.box('col' + P); let calls = 0; const pt = G.paint; G.paint = function () { calls++; return pt.apply(this, arguments); }; g.onTap(b.x + b.w / 2, b.y + b.h / 2); o.now = col() === P; o.busy = G.busy; o.menu = !!K.M.st.el || K.M.st.odprt; await __quiet(); o.cam = __diff(a, __cam()); o.calls = calls; o.free = g.S.money === m0;
      K.P.buy('barva', P === 2 ? 5 : 2); o.menuSame = G.busy; await __quiet(); o.calls2 = calls; G.paint = pt; o.cam2 = __diff(a, __cam());
      const w = K.P.kolesa()[1], q = K.P.toScreen(w.p), pick = G.pick; G.pick = (x, y) => pick(x, y); const h = K.P.partAt(q[0], q[1]); o.car = h && h.el; return o; }, id);
    T.check(`${id}: a tap on a circle paints the car at once, free, in the chamber, with no menu, the camera as before it; »Barva« in the menu calls the same show`, r.id === id && r.now && r.busy && !r.menu && r.calls === 1 && r.calls2 === 2 && r.menuSame && r.free && r.cam < 1e-4 && r.cam2 < 1e-4, J(r)); }

  // 4. A wheel: »Platišča | Gume«. Buying the tyres leaves the rims, buying the rims leaves the tyres; the tap says which is open (P2f).
  for (const id of ['levs', 'truck']) { const r = await page.evaluate(async (id) => { const g = __garage, G = Garage3D, K = GarageKlik, P = K.P, o = { id: await __car(id) }; K.back(true); await __adv(1);
      const tap = async (guma) => { G.frame(0.03); const f = G.rimOf(G.cur), w = P.kolesa().find(w => P.faces(w) > 0.3), q = P.toScreen(w.p.clone().add({ x: 0, y: -w.r * (guma ? (1 + f) / 2 : f / 2), z: 0 })); g.onTap(q[0], q[1]); await __adv(1); }, B = () => [...document.querySelectorAll('#g-klik .gk-glava [data-a^="kolo:"]')], sel = () => B().filter(b => b.classList.contains('on')).map(b => b.dataset.a).join();
      await tap(); o.first = K.M.st.el; o.names = B().map(b => b.textContent.trim()); o.sel = sel(); const a = __cam(); const own = (e) => P.has(e);
      const other = (e) => { for (let k = 1; k < 13; k++) if (k !== own(e) && P.owns(e, k) === false) return k; for (let k = 1; k < 13; k++) if (k !== own(e)) return k; };
      const buy = async (e) => { B().find(b => b.dataset.a === 'kolo:' + e).click(); await __adv(1); if (K.M.st.el !== e) K.M.act('kolo', e); const before = [own('platisca'), own('gume')], k = other(e); K.M.izberi(k); await __adv(1); K.M.kupi(); await __quiet(); return { k, before, after: [own('platisca'), own('gume')], el: K.M.st.el, vg: !!document.querySelector('#g-klik .gk-list .vg') }; };
      o.gume = await buy('gume'); o.plat = await buy('platisca'); o.cam = __diff(a, __cam()); K.M.act('kolo', 'gume'); await __adv(1); K.back(); K.back(); await tap(); o.rim = K.M.st.el; o.rimSel = sel(); K.back(true); await __adv(0.5); await tap(true); o.tyre = K.M.st.el; o.tyreSel = sel(); K.back(true); K.open('krilo'); await __adv(0.5); o.elsewhere = B().length; K.back(); K.back(); return o; }, id);
    T.check(`${id}: a wheel offers »Platišča | Gume«; tyres and rims are bought each on its own; a tap on the rim opens the rims, on the tyre the tyres, whatever was chosen last; the camera still`, r.id === id && r.first === 'platisca' && r.names.join('|') === 'Platišča|Gume' && r.sel === 'kolo:platisca'
      && r.gume.after[1] === r.gume.k && r.gume.after[0] === r.gume.before[0] && r.plat.after[0] === r.plat.k && r.plat.after[1] === r.plat.before[1] && r.rim === 'platisca' && r.rimSel === 'kolo:platisca' && r.tyre === 'gume' && r.tyreSel === 'kolo:gume' && !r.elsewhere && r.cam < 1e-4, J(r)); }
  // 5. Only the finger and the mouse move the camera: its place, look and the picture's shift the same before, during and after painting, fitting a
  // wheel and an engine, the service, choosing a part in the menu, opening and closing it, and another car; at the view the player left it in. (The user's decision: one distance for all the cars, another for all the trucks.)
  for (const [w, h] of [[412, 915], [844, 390]]) { await page.setViewportSize({ width: w, height: h }); await page.evaluate(() => __adv(1));
    for (const yaw of [0, 1.6, 3.5]) { const r = await page.evaluate(async (yaw) => { const g = __garage, G = Garage3D, K = GarageKlik, P = K.P, M = K.M, o = { id: await __car('levs'), n: {}, bad: [] }; await __home(); G._dbg.user.yaw = yaw; await __adv(1); const a = __cam();
        const see = async (n, f) => { let m = 0, t = 0; f(); const busy = G.busy; do { await __adv(0.25); t += 0.25; m = Math.max(m, __diff(a, __cam())); } while ((G.busy || t < 1.5) && t < 60); o.n[n] = [busy, t]; if (m > 1e-4) o.bad.push([n, m]); };
        const fit = async (e) => { await see('the part ' + e, () => M.del(e)); const q = P.options(e).filter(q => q.k && q.k !== P.has(e)).pop(); await see('its choice ' + e, () => M.izberi(q.k)); await see(e, () => M.kupi()); };
        const C = g.S.cars.levs, b = G.box('col' + [2, 5].find(i => i !== C.color)); if (yaw) await see('paint', () => g.doPaint([2, 5].find(i => i !== C.color))); else await see('paint', () => g.onTap(b.x + b.w / 2, b.y + b.h / 2));
        await see('the menu open', () => M.meni()); await see('the menu shut', () => { K.back(); K.back(); }); await fit('platisca'); await fit('turbo');
        C.cond = { clean: 0.3, body: 0.3, engine: 0.3 }; await see('the part service', () => M.del('servis')); await see('service', () => { M.izberi(3); M.kupi(); }); await see('shut', () => { K.back(); K.back(); });
        const D = () => G._dbg.rest.v.dist, go = async (id) => { await __til(() => G.cur.M.id === id && !G.busy); await __adv(1.5); };
        for (const id of ['predsednik', 'truck', 'levs']) g.S.cars[id].own = true;
        await see('another car', () => g.pickCar('predsednik')); await go('predsednik'); await see('the longest car', () => {}); o.longest = G.cur.M.id;
        // (between cars and trucks only the distance changes, the player's angle stays; and back at a car the view is the very same as before)
        const d = D(), u = JSON.stringify(G._dbg.user); g.pickCar('truck'); await go('truck'); o.car = G.cur.M.id; o.dist = [d, D()]; o.angle = JSON.stringify(G._dbg.user) === u; g.pickCar('levs'); await go('levs'); await see('back at a car', () => {}); return o; }, yaw);
      T.check(`${w}×${h}, turned by ${yaw}: painting, fitting, service, the menu and another car leave the camera where the player left it; a truck changes only its distance`, r.id === 'levs' && r.longest === 'predsednik' && r.car === 'truck' && r.angle && r.dist[1] > r.dist[0] * 1.1 && ['paint', 'platisca', 'turbo', 'service'].every(n => r.n[n][0] && r.n[n][1] > 3) && !r.bad.length, J(r)); } }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
