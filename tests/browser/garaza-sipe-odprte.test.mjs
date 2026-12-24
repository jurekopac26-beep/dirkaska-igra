// Every opened side of a car in the garage carries its own pane, broken or whole (#2098 K157, 24. 12. 2026): a door, a boot lid, a
// tailgate or an engine cover with glass in it turns on its hinge with its glass AND with the cracks of that glass (render.js crackDecal:
// a mesh of its own, v.crack[k]); before, the cracks stayed in the body's opening. A lowered broken window takes its cracks down with it.
// Every vehicle of the garage (the cars, the lorries, the tankers, the traffic's), each with all its glass broken:
//  1. each panel that opens (doorL, doorR, trunk, tailgate, hood): every crack triangle lies on its glass triangle (1.4 cm off it, as
//     laid), and as many crack triangles moved as glass triangles of the broken panes did
//  2. a door's window lowered (door shut, then open): the cracks on the glass still
//  3. all shut, the windows up: the cracks exactly where they were laid
// Only the garage's picture: nothing of the race, the core or the saved state is touched.
//   node tests/browser/garaza-sipe-odprte.test.mjs [id,id ...]      (SIPE_SLIKE=<dir>: a picture of each named car, its panels open)
// Four parts for the time limit (a car takes some 25 s with a software GL): this file every fourth vehicle from the first, -2, -3, -4 the
// others (SIPE_DEL=1..4; SIPE_DEL=0: all of them in one, some 30 min).
// @run 540 s
// @run with ^js\/(garage|garage3d|render)\.js$|^js\/garaza-detajl\/|^garaza\.html$
import fs from 'fs';
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-sipe-odprte');
const ONLY = process.argv[2] ? process.argv[2].split(',') : null, SLIKE = process.env.SIPE_SLIKE || '';
const srv = await serve();
const browser = await launch();
try {
  const big = !!SLIKE, ctx = await browser.newContext({ viewport: big ? { width: 960, height: 540 } : { width: 320, height: 180 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => typeof VEHICLE_DEFS !== 'undefined' && VEHICLE_DEFS.length > 0, null, { timeout: 180000 });
  // (every model the career's own, each with a race's state: all four glass groups broken, nothing else)
  await page.evaluate(() => { const ids = VEHICLE_DEFS.map(d => d.id), sk = {};
    for (const id of ids) sk[id] = { dmg: 0.3, cona: { spredaj: 0.3 }, lost: [], kolesa: [false, false, false, false], praske: 0.1,
      dirka: { k: 0, blato: 0, scr: 0.1, udarci: [], lost: [], luc: [0, 0, 0, 0], okna: [1, 1, 1, 1], wl: 0, roof: 0, dmg: 0.3, dz: [0.3, 0, 0, 0], cd: [0.3, 0, 0, 0] } };
    localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 9e6, cars: ids, skoda: sk }));
    localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: ids[0], lang: 'sl', sound: false, demo: false, flag: '', guide: 1 })); });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const DEL = ONLY ? 0 : +(process.env.SIPE_DEL || 1), all = await page.evaluate(() => __garage.ORDER);
  const order = all.filter((id, i) => ONLY ? ONLY.includes(id) : !DEL || i % 4 === DEL - 1);
  T.check('the garage: its vehicles listed', all.length > 40 && order.length > (ONLY ? 0 : 10), `${order.length} of ${all.length}`);
  // (in the page: the car's cracks against its glass. gap: the farthest a crack vertex is from 1.4 cm off its glass vertex; moved: glass and
  // crack triangles more than 1 cm from where p0 / c0 had them)
  await page.evaluate(() => { window.__sipe = {
    snap() { const v = __garage.G.cur.v; return { p: Float32Array.from(v.body.geometry.attributes.position.array), c: (v.crack || []).map(q => q ? Float32Array.from(q.geometry.attributes.position.array) : null) }; },
    cmp(S) { const v = __garage.G.cur.v, p = v.body.geometry.attributes.position.array; let gap = 0, glass = 0, crack = 0, n = 0, bad = 0;
      (v.crack || []).forEach((q, k) => { if (!q) return; const a = q.geometry.attributes.position.array, tr = v.glassTris[k], c0 = S.c[k]; if (a.length !== tr.length * 9 || !c0 || c0.length !== a.length) { bad++; return; }
        for (let j = 0; j < tr.length; j++) { const o = tr[j] * 9, e = j * 9; let dg = 0, dc = 0; n++;
          // (a triangle with no area has no normal: its cracks are laid on the glass itself, render.js crackDecal)
          const ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2], off = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) > 0 ? 0.014 : 0;
          for (let q3 = 0; q3 < 9; q3 += 3) { gap = Math.max(gap, Math.abs(Math.hypot(a[e + q3] - p[o + q3], a[e + q3 + 1] - p[o + q3 + 1], a[e + q3 + 2] - p[o + q3 + 2]) - off));
            dg = Math.max(dg, Math.hypot(p[o + q3] - S.p[o + q3], p[o + q3 + 1] - S.p[o + q3 + 1], p[o + q3 + 2] - S.p[o + q3 + 2])); dc = Math.max(dc, Math.hypot(a[e + q3] - c0[e + q3], a[e + q3 + 1] - c0[e + q3 + 1], a[e + q3 + 2] - c0[e + q3 + 2])); }
          if (dg > 0.01) glass++; if (dc > 0.01) crack++; } });
      return { gap: +gap.toFixed(4), glass, crack, n, bad }; },
  }; });
  const HIT = +(process.env.SIPE_HIT || 1), settle = async (ms) => { ms = ms * HIT; await page.waitForTimeout(ms); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); };
  const PARTS = ['doorL', 'doorR', 'trunk', 'tailgate', 'hood'], sum = { n: 0, withGlass: 0, carried: 0, panels: 0, bad: [], noCrack: [], windows: 0 };
  for (const id of order) { const t0 = Date.now();
    await page.evaluate(id => __garage.pickCar(id), id);
    const ok = await page.waitForFunction(id => { const c = __garage.G.cur; return c && c.M.id === id && c.v && c.v.body && !__garage.G.busy; }, id, { timeout: 90000 }).then(() => true, () => false);
    if (!ok) { sum.bad.push(id + ': not shown'); continue; }
    await page.waitForFunction(() => { const c = __garage.G.cur; return c.gd && c.gd.stanje; }, null, { timeout: 30000 }).catch(() => {});
    await settle(150);
    const r = await page.evaluate(() => { const v = __garage.G.cur.v; window.__s0 = __sipe.snap(); return { win: (v.winBroken || []).join(''), glass: (v.glassTris || []).map(a => a.length), crack: (v.crack || []).map(q => q ? q.geometry.attributes.position.count / 3 : 0), c0: __sipe.cmp(__s0) }; });
    sum.n++; const nCr = r.crack.reduce((a, b) => a + b, 0); if (nCr) sum.withGlass++; else sum.noCrack.push(id);
    const row = { id, crack: r.crack.join('/'), parts: {} };
    if (r.c0.bad || r.c0.gap > 0.002) sum.bad.push(`${id}: as laid ${JSON.stringify(r.c0)}`);
    // 1. each panel open, the others left open too (any of them at once)
    for (const n of PARTS) { await page.evaluate(() => { window.__s1 = __sipe.snap(); });
      if (!(await page.evaluate(n => __garage.G.openPart(n), n))) continue; await settle(650);
      const c = await page.evaluate(() => __sipe.cmp(__s1)); row.parts[n] = c.glass; sum.panels++; if (c.glass > 0) sum.carried++;
      if (c.bad || c.gap > 0.002 || c.crack !== c.glass) sum.bad.push(`${id} ${n} open: ${JSON.stringify(c)}`); }
    if (SLIKE && nCr) { fs.mkdirSync(SLIKE, { recursive: true }); await settle(300); await page.screenshot({ path: `${SLIKE}/${id}.png` }); }
    // 2. a door's window lowered in its open door, the door shut then, the window still down
    for (const sd of ['doorL', 'doorR']) { if (!row.parts[sd]) continue; await page.evaluate(() => { window.__s1 = __sipe.snap(); });
      if ((await page.evaluate(sd => __garage.G.win(sd), sd)) !== 1) continue; await settle(900);
      const a = await page.evaluate(() => __sipe.cmp(__s1)); await page.evaluate(sd => __garage.G.openPart(sd, false), sd); await settle(650);
      const b = await page.evaluate(() => __sipe.cmp(__s1)); sum.windows++;
      if (a.gap > 0.002 || a.crack !== a.glass || !(a.glass > 0)) sum.bad.push(`${id} ${sd} window down, door open: ${JSON.stringify(a)}`);
      if (b.gap > 0.002 || b.crack !== b.glass || !(b.glass > 0)) sum.bad.push(`${id} ${sd} window down, door shut: ${JSON.stringify(b)}`);
      await page.evaluate(sd => __garage.G.win(sd), sd); await settle(900); }
    // 3. all shut
    await page.evaluate(() => __garage.G.openPart(null)); await page.waitForFunction(() => !__sipe.cmp(__s0).glass, null, { timeout: 15000 }).catch(() => {}); await settle(100);
    const z = await page.evaluate(() => { const c = __sipe.cmp(__s0), st = __garage.G.winState || {}; return Object.assign(c, { up: !(st.doorL > 0) && !(st.doorR > 0) }); });
    if (z.bad || z.gap > 0.002 || z.glass || z.crack || !z.up) sum.bad.push(`${id} shut again: ${JSON.stringify(z)}`);
    row.ms = Date.now() - t0; console.log('  ' + JSON.stringify(row));
  }
  T.check('every vehicle shown with its broken glass', sum.n === order.length, `${sum.n} of ${order.length}`);
  T.check('the cracks lie on the glass as laid, with every panel open, a window down, and all shut again', sum.bad.length === 0, sum.bad.slice(0, 12).join(' | '));
  if (!ONLY) {
    T.check('panels opened across the garage, many with broken glass of their own', sum.panels > 30 && sum.carried > 12, JSON.stringify({ panels: sum.panels, carried: sum.carried, withCracks: sum.withGlass, noCracks: sum.noCrack }));
    T.check('door windows lowered with their cracks', sum.windows > 8, String(sum.windows));
  }
  T.check('no errors on the page', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
