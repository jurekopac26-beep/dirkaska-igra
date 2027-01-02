// TITAN in the garage: the whole cab tips forward over the engine (the decision of 24. 12., »TITAN: pogled na motor«; js/cars/titan.js look.cabTilt,
// js/garage3d.js cabTilt):
// 1. A tap on the engine's place tips the cab about its front hinge: the cab's vertices move forward and up, none below the floor, the inner
//    block is drawn, the budget holds (300 draw calls, 900 thousand vertices).
// 2. It comes back exactly: on closing, on quick opening and closing, on the second tap and on a change of car (positions bit for bit, the draw range).
// 3. The other cars are as before (no flag: the bonnet's own way).
// 4. Every bought part, in all options of its place, is whole on the cab or whole on the frame (the review of 24. 12.).
// 5. CISTERNA, AVTOVOZ and VETRNICA tip their cabs the same way (the user's decision of 24. 12.): the same checks, 4. too.
//   node tests/browser/garaza-titan-kabina.test.mjs
// @run 600 s
// @run with ^js\/(garage|garage3d)\.js$|^js\/cars\/(titan|cisterna|avtovoz|vetrnica)\.js$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('TITAN, CISTERNA, AVTOVOZ, VETRNICA: the cab tips forward over the engine');
const noise = (t) => /GL Driver|readback|willReadFrequently/.test(t);
const srv = await serve();
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !noise(m.text())) errors.push(m.text().slice(0, 200)); });
  await page.addInitScript(() => { if (localStorage.getItem('apex-garage')) return;
    localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 5000000, cars: ['titan', 'cisterna', 'avtovoz', 'vetrnica'], upg: {}, earned: 0, races: 0, wins: 0, garage: { car: 'titan', cars: {} } }));
    localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'titan', lang: 'sl', sound: false, demo: false, guide: 1, flag: '' })); });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready && __garage.G.cur, null, { timeout: 240000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const G = __garage.G;
    window.__kab = {
      snap() { const g = G.cur.v.body.geometry; return { p: g.attributes.position.array.slice(), dr: g.drawRange.count, outer: g.userData.outerN, all: g.userData.N }; },
      diff(a) { const p = G.cur.v.body.geometry.attributes.position.array; let n = 0, maxX = -9, minY = 9, x0 = -9; for (let i = 0; i < a.p.length; i += 3) { if (a.p[i] > x0) x0 = a.p[i]; if (p[i] !== a.p[i] || p[i + 1] !== a.p[i + 1] || p[i + 2] !== a.p[i + 2]) { n++; if (p[i] > maxX) maxX = p[i]; if (p[i + 1] < minY) minY = p[i + 1]; } } return { n, maxX, minY, x0 }; },
    };
  });
  const up = () => page.waitForFunction(() => __garage.G.cabUp === 1, null, { timeout: 90000 });
  const down = () => page.waitForFunction(() => __garage.G.cabUp === 0 && !__garage.G.isOpen('hood'), null, { timeout: 90000 });

  { // 1.
    const a = await page.evaluate(() => { const G = __garage.G; window.__kab0 = __kab.snap(); return { id: G.cur.M.id, flag: G.cabTilts, up: G.cabUp, dr: __kab0.dr, outer: __kab0.outer }; });
    T.check('TITAN carries the flag and stands shut', a.flag === true && a.up === 0 && a.dr === a.outer, JSON.stringify(a));
    const o = await page.evaluate(() => { const G = __garage.G; return [G.openPart('hood'), G.bayCam(true)]; });
    T.check('the cab opens and the camera goes to the engine', o[0] === true && o[1] === true, JSON.stringify(o));
    await up();
    const d = await page.evaluate(() => { const G = __garage.G, g = G.cur.v.body.geometry, i = G.renderer.info.render; return Object.assign(__kab.diff(__kab0), { dr: g.drawRange.count, all: g.userData.N, calls: i.calls, tris: i.triangles, open: G.isOpen('hood') }); });
    T.check('the cab\'s vertices tip forward', d.n > 1500 && d.maxX > d.x0 + 0.5, JSON.stringify(d));
    T.check('nothing of the cab goes below the floor', d.minY > 0.3, 'min y ' + d.minY.toFixed(2));
    T.check('the engine\'s inner block is drawn', d.open === true && d.dr === d.all, d.dr + ' of ' + d.all);
    T.check('the budget holds with the cab up', d.calls <= 300 && d.tris * 3 <= 900000, d.calls + ' calls, ' + d.tris + ' triangles');
  }
  { // 2.
    await page.evaluate(() => { const G = __garage.G; G.openPart('hood', false); G.bayCam(false); });
    await down();
    const same = () => page.evaluate(() => { const d = __kab.diff(__kab0), g = __garage.G.cur.v.body.geometry; return { n: d.n, dr: g.drawRange.count, outer: g.userData.outerN }; });
    let s = await same();
    T.check('closed, the cab is back exactly', s.n === 0 && s.dr === s.outer, JSON.stringify(s));
    await page.evaluate(() => { const G = __garage.G; for (let i = 0; i < 5; i++) { G.openPart('hood'); G.bayCam(true); G.openPart('hood', false); G.bayCam(false); } G.openPart('hood'); G.openPart('hood', false); });
    await down(); s = await same();
    T.check('after quick taps the cab is back exactly', s.n === 0 && s.dr === s.outer, JSON.stringify(s));
    // (the tap's own way, js/garage-klik.js: the first tap on the cab tips it, the next one on it, where it now is, brings it back, as every car's
    // bonnet. The camera home first and the tap in the same step as the search: found from a moving camera, the point was the lift's by the
    // time of the tap (B742))
    const tapCab = () => page.evaluate(() => { const G = __garage.G; __garage.advance(2); const c = G.renderer.domElement.getBoundingClientRect();
      for (let y = 0.2; y < 0.8; y += 0.02) for (let x = 0.1; x < 0.9; x += 0.04) { const h = G.pick(c.left + c.width * x, c.top + c.height * y); if (h && h.key === 'car:hood' && h.part === 'hood') { const at = [c.left + c.width * x, c.top + c.height * y]; __garage.onTap(...at); return { at, open: G.isOpen('hood') }; } } return null; });
    const hit = await tapCab();
    T.check('a tap on the cab finds the engine\'s part', !!hit, JSON.stringify(hit));
    if (hit) {
      T.check('the tap tips the cab', hit.open === true, JSON.stringify(hit));
      await page.waitForFunction(() => __garage.G.cabUp === 1, null, { timeout: 60000 });
      const off = await tapCab(); T.check('a tap on the tipped cab shuts it', !!off && off.open === false, JSON.stringify(off));
      await down(); s = await same();
      T.check('after it the cab is back exactly', s.n === 0 && s.dr === s.outer, JSON.stringify(s));
    }
    await page.evaluate(() => { const G = __garage.G; G.openPart('hood'); G.bayCam(true); });
    await page.waitForFunction(() => __garage.G.cabUp > 0.3, null, { timeout: 60000 });
    const other = await page.evaluate(() => { const id = __garage.ORDER.find(i => !/titan|cisterna|avtovoz|vetrnica/.test(i)); __garage.pickCar(id); return id; });
    await page.waitForFunction((id) => __garage.G.cur && __garage.G.cur.M.id === id, other, { timeout: 120000 });
    const p = await page.evaluate(() => { const G = __garage.G; return { flag: G.cabTilts, up: G.cabUp, open: G.isOpen('hood') }; });
    T.check('3. another car has no tipping cab and nothing open', p.flag === false && p.up === 0 && !p.open, JSON.stringify(p));
    await page.evaluate(() => __garage.pickCar('titan'));
    await page.waitForFunction(() => __garage.G.cur && __garage.G.cur.M.id === 'titan', null, { timeout: 120000 });
    await page.waitForTimeout(500);
    s = await page.evaluate(() => { const G = __garage.G, g = G.cur.v.body.geometry, p = g.attributes.position.array; let n = 0; for (let i = 0; i < __kab0.p.length; i++) if (p[i] !== __kab0.p[i]) n++; return { n, dr: g.drawRange.count, outer: g.userData.outerN, up: G.cabUp, open: G.isOpen('hood') }; });
    T.check('after a change of car TITAN stands shut and whole', s.n === 0 && s.dr === s.outer && s.up === 0 && !s.open, JSON.stringify(s));
  }
  // 4. (B712, the review of 24. 12.) Every part bought in the garage, in every option of its place, tips whole with the cab or stays whole on
  //    the frame: nothing torn, the engine's parts on the engine, the cab's parts on the cab, the bumper's lamps on the bumper; and all back exactly.
  const CAB = ['krilo', 'zaluzije', 'stresna_zajemalka', 'soncni_pas', 'ogledala', 'maska', 'streha', 'antena'];
  const FRAME = ['turbo', 'cip', 'filter_zraka', 'akumulator', 'zarometi', 'auspuh', 'zadnje_luci', 'vlecne_kljuke'];
  const parts = async (id) => {
    const bad = [], seen = {}; let count = 0;
    for (let n = 1; n <= 16; n++) {
      const r = await page.evaluate(([id, n]) => { const G = __garage.G, M = Core.MODELS.find(m => m.id === id), deli = {};
        for (const el of Object.keys(M.def.mounts)) deli[el] = n;
        G.show(Object.assign({}, G.cur.spec, { M, deli })); __garage.advance(2);
        const g = G.cur.v.body.geometry, U = g.userData, p0 = g.attributes.position.array.slice(), dr0 = g.drawRange.count;
        const ok = G.openPart('hood'); __garage.advance(3); const up = G.cabUp, p = g.attributes.position.array, out = {};
        for (const k in U.deli || {}) { let tot = 0, mv = 0; for (const [a, e] of U.deli[k]) for (let i = a; i < e; i++) { tot++; if (p[i * 3] !== p0[i * 3] || p[i * 3 + 1] !== p0[i * 3 + 1]) mv++; }
          out[k] = [mv, tot]; }
        const i = G.renderer.info.render, calls = i.calls, tris = i.triangles;
        G.openPart('hood', false); __garage.advance(3); let back = 0; for (let j = 0; j < p0.length; j++) if (p[j] !== p0[j]) back++;
        return { ok, up, out, back, dr: g.drawRange.count === dr0, down: G.cabUp, calls, tris }; }, [id, n]);
      if (r.ok !== true || r.up !== 1) bad.push(n + ': the cab did not tip'); if (r.back || !r.dr || r.down !== 0) bad.push(n + ': not back exactly (' + r.back + ')');
      if (r.calls > 300 || r.tris * 3 > 900000) bad.push(n + ': budget ' + r.calls + ' calls, ' + r.tris + ' triangles');
      for (const k in r.out) { const [mv, tot] = r.out[k], el = k.replace(/\+$/, ''); if (!tot) continue; count++; seen[el] = 1;
        if (mv && mv !== tot) bad.push(n + ' ' + k + ': torn ' + mv + '/' + tot);
        if (CAB.includes(el) && mv !== tot) bad.push(n + ' ' + k + ': not with the cab');
        if (FRAME.includes(el) && mv) bad.push(n + ' ' + k + ': not on the frame');
        if (el === 'relijske_luci' && (n <= 4 ? mv !== 0 : mv !== tot)) bad.push(n + ' ' + k + ': the lamps on the wrong side'); } }
    const miss = CAB.concat(FRAME, ['relijske_luci']).filter(e => !seen[e]);
    T.check('4. ' + id.toUpperCase() + ': every bought part whole, on its side, and back exactly (16 options)', !bad.length && !miss.length && count > 200, count + ' fitted parts; ' + bad.slice(0, 6).join(' | ') + (miss.length ? ' missing ' + miss : ''));
  };
  // 5. (B712, the user's decision of 24. 12.) CISTERNA, AVTOVOZ and VETRNICA tip their cabs the same way (the same code, each its own
  //    hinge and bounds in js/cars/<id>.js): the engine is drawn, an open door shuts and goes with the cab, all comes back exactly, the budget holds.
  for (const id of ['titan', 'cisterna', 'avtovoz', 'vetrnica']) {
    await page.evaluate((id) => __garage.pickCar(id), id);
    await page.waitForFunction((id) => __garage.G.cur && __garage.G.cur.M.id === id, id, { timeout: 120000 });
    await page.waitForTimeout(300);
    if (id !== 'titan') {
      const r = await page.evaluate(() => { const G = __garage.G; __garage.advance(1); const g = G.cur.v.body.geometry, U = g.userData, flag = G.cabTilts, p0 = g.attributes.position.array.slice(), dr0 = g.drawRange.count;
        // (B664: the cab turns as built: an open door shuts first, none opens while the cab is up)
        const door = G.openPart('doorL'); __garage.advance(3); let dOpen = 0; { const q = g.attributes.position.array; for (let j = 0; j < q.length; j++) if (q[j] !== p0[j]) dOpen++; }
        const ok = G.openPart('hood'); __garage.advance(3); const p = g.attributes.position.array, up = G.cabUp, dr = g.drawRange.count, i = G.renderer.info.render, calls = i.calls, tris = i.triangles;
        const dShut = !G.isOpen('doorL'), dNo = G.openPart('doorL'); __garage.advance(1);
        let n = 0, minY = 9, maxX = -9, dn = 0, dm = 0, eng = 0; for (let j = 0; j < p.length; j += 3) if (p[j] !== p0[j] || p[j + 1] !== p0[j + 1]) { n++; if (p[j + 1] < minY) minY = p[j + 1]; if (p[j] > maxX) maxX = p[j]; }
        // (the shut door's place on the tipped cab: every vertex of it the cab's turn of its place as built)
        const T = G.cur.M.def.look.cabTilt, a = T.deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), R = U.ranges.doorL;
        for (const k of ['o', 'i']) if (R && R[k]) for (let j = R[k][0]; j < R[k][1]; j++) { dn++; const x = p0[j * 3] - T.hinge[0], y = p0[j * 3 + 1] - T.hinge[1];
          if (Math.abs(p[j * 3] - (T.hinge[0] + x * c + y * s)) < 1e-3 && Math.abs(p[j * 3 + 1] - (T.hinge[1] - x * s + y * c)) < 1e-3 && p[j * 3 + 2] === p0[j * 3 + 2]) dm++; }
        // (the engine under the cab: the inner block's still vertices over the frame, between the rails, where the cab stood)
        for (let j = U.outerN; j < U.N; j++) if (p[j * 3] === p0[j * 3] && p[j * 3 + 1] === p0[j * 3 + 1] && p0[j * 3] > 1 && p0[j * 3] < 2.7 && p0[j * 3 + 1] > 0.75 && p0[j * 3 + 1] < 1.5 && Math.abs(p0[j * 3 + 2]) < 0.6) eng++;
        G.openPart('hood', false); __garage.advance(3); let back = 0; for (let j = 0; j < p.length; j++) if (p[j] !== p0[j]) back++;
        return { flag, door, dOpen, dShut, dNo, ok, up, n, minY, maxX, dn, dm, eng, all: dr === U.N, calls, tris, back, dr: g.drawRange.count === dr0, down: G.cabUp }; });
      const U = id.toUpperCase();
      T.check('5. ' + U + ' carries the flag and its cab tips forward', r.flag === true && r.ok === true && r.up === 1 && r.n > 1500 && r.maxX > 3.4 && r.minY > 0.3, JSON.stringify(r));
      T.check('5. ' + U + ': the engine is drawn under the cab', r.all && r.eng > 150, r.eng + ' vertices');
      T.check('5. ' + U + ': an open door shuts, goes whole with the cab, none opens while it is up', r.door === true && r.dOpen > 100 && r.dShut && r.dNo === false && r.dn > 20 && r.dm === r.dn, r.dm + ' of ' + r.dn);
      T.check('5. ' + U + ': the budget holds with the cab up', r.calls <= 300 && r.tris * 3 <= 900000, r.calls + ' calls, ' + r.tris + ' triangles');
      T.check('5. ' + U + ': the cab comes back exactly', r.back === 0 && r.dr && r.down === 0, JSON.stringify([r.back, r.dr, r.down]));
    }
    await parts(id);
  }
  { // 6. (B742) A damaged truck: the cab tips and comes back over its dents; washed and mended (»Popravi«) with the cab up, the cab comes down first
    // and the body is as built.
    const r = await page.evaluate(async () => { const G = __garage.G, c = __garage.S.cars.titan, o = {}, A = () => G.cur.v.body.geometry.attributes.position.array.slice();
      const df = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; }, run = async (f, max) => { for (let i = 0; i < max && !f(); i++) { __garage.advance(0.5); await new Promise(r => setTimeout(r, 0)); } return !!f(); };
      __garage.pickCar('titan'); await run(() => G.cur.M.id === 'titan' && !G.busy, 60); G.reshow(Object.assign({}, G.cur.spec, { deli: {}, again: true })); await run(() => !G.busy && !Object.keys(G.cur.spec.deli || {}).length, 20); __garage.advance(1); const p0 = A();
      const dirka = { k: 0.7, blato: 0.5, scr: 0.6, udarci: [{ lx: 2.4, lz: -0.6, amt: 0.35 }, { lx: 2, lz: 1, amt: 0.25 }], lost: [], luc: [1, 0, 0, 0], okna: [1, 0, 0, 0], wl: 0, roof: 0.2, dmg: 0.6, dz: [0.4, 0.4, 0.4, 0.4], cd: [0.4, 0.4, 0.4, 0.4] };
      c.skoda = { dmg: 0.6, cona: { spredaj: 0.6 }, lost: [], kolesa: [0, 0, 0, 0], praske: 0.6, dirka }; c.cond = { clean: 0.2, body: 0.4, engine: 0.5 };
      G.reshow(Object.assign({}, G.cur.spec, { skoda: c.skoda, cond: Object.assign({}, c.cond) })); await run(() => G.cur.spec.skoda && !G.busy, 20); __garage.advance(1); const pd = A(); o.dents = df(p0, pd);
      G.openPart('hood'); __garage.advance(3); o.up = G.cabUp; G.openPart('hood', false); __garage.advance(3); o.back = df(pd, A());
      const job = async (f) => { G.openPart('hood'); G.bayCam(true); __garage.advance(3); const u = G.cabUp; f(); await run(() => G.busy, 4); const end = await run(() => !G.busy, 200); __garage.advance(1); return [u, end, G.cabUp, G.isOpen('hood')]; };
      o.wash = await job(() => __garage.doService(['clean'])); o.dirt = c.cond.clean; o.still = df(p0, A()) > 1000;
      o.mend = await job(() => __garage.onAct('popravi')); o.whole = df(p0, A()); o.left = c.skoda && !GarazaOsnova.prazen(c.skoda); return o; });
    const shut = (j) => j[0] === 1 && j[1] === true && j[2] === 0 && j[3] === false;
    T.check('6. a dented cab tips and comes back exactly', r.dents > 1000 && r.up === 1 && r.back === 0, JSON.stringify(r));
    T.check('6. washed with the cab up: down first, the dents stay', shut(r.wash) && r.dirt === 1 && r.still, JSON.stringify(r.wash));
    T.check('6. »Popravi« with the cab up: down first, the body as built', shut(r.mend) && r.whole === 0 && !r.left, JSON.stringify([r.mend, r.whole, r.left]));
  }
  T.check('no errors on the page', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close && srv.close(); }
T.done();
process.exit(process.exitCode || 0);
