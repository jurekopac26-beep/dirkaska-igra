// The garage's camera and the first touch (K1388, the user's preview test 30. 12.): the car stands at one distance from the camera whichever way it is
// turned (K1523, 30. 12.: one distance for all the cars, another for all the trucks), whole in the free room, with nothing of the menu over it, a part's choices open or not; and a door, a window, the bonnet and the
// boot open at the first touch (the part chosen at the same time) and shut at the next one, every one on its own.
import { serve, launch, checker } from './lib.mjs';
const T = checker("garaza-razdalja"), J = JSON.stringify, srv = await serve(), browser = await launch(), errors = [];
const SIZES = (process.env.K_SIZES || '412x915,375x553,320x568,844x390,1280x800').split(',').map(s => s.split('x').map(Number)), CARS = ['miska', 'levs', 'predsednik', 'truck', 'kamen'], LONG = ['predsednik', 'kamen'];   // (LONG: the longest car and truck: the camera stands as near as the longest car lets it, so open choices may lie a little over these two)
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, guide: 1, flag: '' })));
  await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { const g = __garage, G = Garage3D, K = GarageKlik, p = WebGL2RenderingContext.prototype;
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) p[k] = function () {};   // (nothing here looks at the picture)
    g.hold = true; window.__adv = async (s, d = 0.25) => { for (let t = 0; t < s; t += d) { g.advance(d); await new Promise(r => setTimeout(r)); } };
    window.__car = async (id) => { K.back(); K.back(); g.S.cars[id].own = true; if (g.S.car !== id) g.pickCar(id); for (let i = 0; i < 240 && (!G.cur || G.cur.M.id !== id || G.busy); i++) await __adv(0.25); await __adv(1); return G.cur.M.id; };
    // (how far the camera stands from the middle of the car's own box, the box shut; the car's picture; what of the page lies over it)
    window.__at = () => { const B = G.bodyBox(), c = G.camera, m = B.getCenter(new THREE.Vector3()), v = m.clone(), o = K.P.okvir(), R = c.domElement || G.renderer.domElement, r = R.getBoundingClientRect(), k = r.width / R.clientWidth;
      const m0 = 1 + 0.02 * innerWidth, C = [r.left + o[0] * k, r.top + o[1] * k, r.left + o[2] * k, r.top + o[3] * k],    // (m0: turned aslant the box's square corner reaches a little further than the car's round one)
        over = [], low = innerWidth <= 375, long = ['predsednik', 'kamen'].includes(G.cur.M.id);   // (low: a phone as small as that: the switch cars | trucks may lie over the top edge of the car's box, by 28 px at most, over the roof of the longest and the highest by 56; a car clear of it would be a dot)
      for (const e of document.querySelectorAll('button, #g-klik .gk-list')) { const z = e.getBoundingClientRect(); if (!z.width || !z.height || getComputedStyle(e).visibility !== 'visible') continue; if (z.left < C[2] - 6 && z.right > C[0] + 6 && z.top < C[3] - 6 && z.bottom > C[1] + 6 && !(low && e.closest('#g-vrsta') && z.bottom <= C[1] + (long ? 56 : 28))) over.push(e.id || e.dataset.a || e.dataset.act || e.className || e.textContent.slice(0, 20)); }
      return { d: +c.position.distanceTo(v).toFixed(3), w: Math.round(C[2] - C[0]), out: C[0] < -m0 || C[1] < -1 || C[2] > innerWidth + m0 || C[3] > innerHeight + 1, over }; };
    window.__turn = async () => { const a = []; for (let i = 0; i < 12; i++) { a.push(__at()); G._dbg.user.yaw = Math.PI / 6; await __adv(0.5); } return a; };
  });

  // 1. Twelve ways round, upright and lying, the menu shut, a part chosen, its choices open.
  // (0.05 of some 10 m: the camera stands still when another car comes, so it turns round one point for all; the middle of a car's own box is a few cm off it)
  for (const [w, h] of SIZES) { await page.setViewportSize({ width: w, height: h }); await page.evaluate(() => __adv(1));
    const far = {}; for (const id of CARS) { const r = await page.evaluate(async (id) => { const K = GarageKlik, o = { id: await __car(id) }; o.shut = await __turn(); K.open('platisca'); await __adv(1); o.part = await __turn(); K.M.meni(); await __adv(1); o.menu = await __turn(); K.back(); K.back(); await __adv(1); o.back = [__at()]; return o; }, id);
      const S = ['shut', 'part', 'menu'], sp = (a) => Math.max(...a.map(q => q.d)) - Math.min(...a.map(q => q.d)), sum = S.map(s => [s, r[s][0].d, +sp(r[s]).toFixed(3), Math.min(...r[s].map(q => q.w)) + '–' + Math.max(...r[s].map(q => q.w)), r[s].filter(q => q.out).length, [...new Set(r[s].flatMap(q => q.over))]]);
      if (process.env.K_SIZES) console.log(w + 'x' + h, id, J(sum));
      T.check(`${w}×${h} ${id}: twelve ways round the camera keeps one distance, the menu shut, a part chosen or its choices open`, r.id === id && S.every(s => sp(r[s]) < 0.05), J(sum));
      T.check(`${w}×${h} ${id}: a part chosen or its choices open leave the camera as far as it was`, Math.abs(r.part[0].d - r.shut[0].d) < 0.03 && Math.abs(r.menu[0].d - r.shut[0].d) < 0.03 && Math.abs(r.back[0].d - r.shut[0].d) < 0.03, J(sum));
      T.check(`${w}×${h} ${id}: the car whole in the picture, no button${LONG.includes(id) ? ', the menu shut,' : ' and no list'} over it`, S.every(s => r[s].every(q => !q.out && (!q.over.length || (LONG.includes(id) && s !== 'shut')))), J(sum)); far[id] = r.shut[0].d; }
    // (0.2: the middle of a car's own box is a few cm off the point the camera turns round)
    const c = CARS.slice(0, 3).map(i => far[i]), t = CARS.slice(3).map(i => far[i]), sp = (a) => Math.max(...a) - Math.min(...a);
    T.check(`${w}×${h}: one distance for all the cars, another, further off, for all the trucks`, sp(c) < 0.2 && sp(t) < 0.2 && Math.min(...t) > Math.max(...c) + 0.5, J(far));
    // The floor goes on beyond the wall that is gone from before the camera (no meadow in the picture), only there; every paint circle in the picture and free of the page
    for (const id of ['predsednik', 'kamen']) { const r = await page.evaluate(async (id) => { const G = Garage3D, c = G.camera, o = { id: await __car(id), grass: [], wells: [] };
      for (let i = 0; i < 12; i++) { c.updateMatrixWorld(); for (const x of [-1, -0.5, 0, 0.5, 1]) for (const y of [-1, -0.8, -0.6]) { const R = new THREE.Raycaster(); R.setFromCamera(new THREE.Vector2(x, y), c); const k = -R.ray.origin.y / R.ray.direction.y, X = R.ray.origin.x + k * R.ray.direction.x, Z = R.ray.origin.z + k * R.ray.direction.z; if (k > 0 && !G._dbg.floorAt(X, Z) && !G._dbg.behind(X, Z)) o.grass.push([i * 30, x, y, +X.toFixed(1), +Z.toFixed(1)]); }
        G._dbg.user.yaw = Math.PI / 6; await __adv(0.5); }
      o.wells = G._dbg.wellsPx().map(q => { const e = document.elementFromPoint(q[0], q[1]); return [Math.round(q[0]), Math.round(q[1]), !!e && e.tagName === 'CANVAS', Math.round(q[2])]; }); return o; }, id);
      T.check(`${w}×${h} ${id}: the workshop's floor all over the lower picture whichever way round, never the meadow`, r.id === id && !r.grass.length, J(r.grass.slice(0, 6)));
      T.check(`${w}×${h} ${id}: the paint circles in the picture, nothing of the page over them, large enough for a finger`, r.wells.length >= 6 && r.wells.every(q => q[2] && q[3] >= 32), J(r.wells)); } }

  // 2. The first touch opens, the second shuts, each on its own: with the menu shut and open, and after another car came.
  if (!process.env.K_SIZES) { await page.setViewportSize({ width: 412, height: 915 }); await page.evaluate(() => __adv(1));
    for (const [id, open] of [['levs', false], ['levs', true], ['truck', false], ['miska', true]]) {
      const r = await page.evaluate(async ([id, open]) => { const g = __garage, G = Garage3D, K = GarageKlik, o = { id: await __car(id), parts: {}, bad: [] };
        const doors = ['doorL', 'doorR', 'door2L', 'door2R'], wins = Object.keys(G.winState || {}).filter(k => k !== 'tint'), hit = (h) => { const p = G.pick; G.pick = () => Object.assign({ kind: 'car' }, h); try { g.onTap(0, 0); } finally { G.pick = p; } };
        const has = (n) => { const was = Object.keys(G.openAll); const y = G.openPart(n); if (y) G.openPart(n); return !!y || was.includes(n); };
        const L = [...doors.map(n => ['vrata', n, { key: 'car:door', part: n }]), ['prtljaznik', 'trunk', { key: 'car:trunk', part: 'trunk' }], ['prtljaznik', 'tailgate', { key: 'car:trunk', part: 'tailgate' }]].filter(q => has(q[1])); await __adv(2); G.openPart(null); await __adv(2);
        const w0 = JSON.stringify(G.winState), all = () => Object.keys(G.openAll).filter(k => G.openAll[k] > 0.95).sort().join(), d0 = __at().d;
        if (open) { K.open('platisca'); K.M.meni(); await __adv(1); } const d1 = __at().d;
        const see = (el, n, what) => { const s = K.M.st, d = __at().d; if (g.shows(el, id) && (s.el !== el || !G._dbg.dim)) o.bad.push([n, what, 'not chosen', s.el]); if (d < Math.min(d0, d1) - 0.03) o.bad.push([n, what, 'nearer', d, d0, d1]); };
        const up = []; for (const [el, n, h] of L) { hit(h); await __adv(2.5); up.push(n); o.parts[n] = 1; see(el, n, 'first'); if (all() !== up.slice().sort().join()) o.bad.push([n, 'first touch', all(), up.join()]); }
        for (const [el, n, h] of L) { if (K.M.st.el === el && el !== 'vrata') { } hit(h); await __adv(2.5); up.splice(up.indexOf(n), 1); see(el, n, 'next'); if (all() !== up.slice().sort().join()) o.bad.push([n, 'next touch', all(), up.join()]); }
        for (const n of wins) { const a = JSON.parse(JSON.stringify(G.winState)); hit({ key: 'car:win', part: n }); await __adv(2.5); const b = G.winState; o.parts['win ' + n] = 1; see('zatemnitev', n, 'window'); if (Math.abs(b[n] - a[n]) < 0.5 || wins.some(k => k !== n && b[k] !== a[k])) o.bad.push([n, 'window, first', a, b]); if (all()) o.bad.push([n, 'a door with the window', all()]);
          hit({ key: 'car:win', part: n }); await __adv(2.5); if (Math.abs(G.winState[n] - a[n]) > 0.01) o.bad.push([n, 'window, next', a, G.winState]); }
        // (the bonnet opens and the camera goes over the engine; the next touch beside it shuts it and the camera is back where it was)
        if (has('hood')) { G.openPart(null); K.back(); K.back(); await __adv(3); const c = () => G.camera.position.toArray(), a = c(); hit({ key: 'car:hood', part: 'hood' }); await __adv(3); o.parts.hood = 1; if (all() !== 'hood' || !K.M.st.mot || !G.bayCamOn) o.bad.push(['hood', 'first touch', all(), K.M.st.mot]); hit({ key: 'car:door', part: 'doorR' }); await __adv(3); const b = c(); if (all() || K.M.st.mot || K.M.st.el || a.some((v, i) => Math.abs(v - b[i]) > 0.01)) o.bad.push(['hood', 'next touch', all(), K.M.st.el, a, b]); }
        o.same = JSON.stringify(G.winState) === w0; K.back(); K.back(); return o; }, [id, open]);
      const n = Object.keys(r.parts); T.check(`${id}, the menu ${open ? 'open' : 'shut'}: every door, window and boot opens at the first touch and is chosen, the next one shuts it, nothing else moves, the camera no nearer; the bonnet opens with the camera over the engine`, r.id === id && n.length >= 4 && n.includes('hood') && !r.bad.length, J(r)); } }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
