// A part of the car tapped in the garage is outlined on the car (25. 12. 2026: »tapnem del na avtu in ta del se obriše v barvni okvir«; the
// garage without shelves, js/garage-klik.js, 29. 12.): a blue outline round the part itself, drawn on the picture (js/garage3d.js, obrisPass),
// the garage round it 58 % darker, the car bright. Read off the picture of the page, the part's place on it from the garage's own rays
// (G.pick), so the two are independent; the same view with the outline off is what it is compared with.
//  1. The door, the wing and a wheel, tapped: blue round the tapped part and nowhere else, a white line inside it, the part wholly in the free
//     room above (beside) the choices. The door tapped again swings open and the outline goes with it.
//  2. A part on the car's far side stays hidden.   3. The choices closed: no outline, the garage bright again.
//  4. The same with ?gfx=low (no picture effects there).
//  5. The cars whose panels are no range of the body (the doors cut out of the shell, a bonnet of the loft or the kit's 'cover'): VIHAR V8,
//     SAMUM 4x4 and HUDOURNIK. And the wing alone (29. 12.: »klik na spojler obrobi SAMO spojler«) on a car with a splitter, sills and a
//     diffuser of the same material (TIGER) and on one whose wing has no name of its own (KAZE); every run says which car it looked at (the career opens LEV S, whatever car is saved).
//   node tests/browser/garaza-obris-dela.test.mjs
// @run 400 s
// @run with ^js\/(garage|garage3d|garage-klik|garage-odpiranje)\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-obris-dela'), srv = await serve(), browser = await launch(), J = JSON.stringify;
const PARTS = [['door', '^car:door:doorR', 'vrata', '^car:(door|win):doorR'], ['wing', '^car:el:krilo', 'krilo'], ['wheel', '^car:wheel', 'gume']], HOOD = ['hood', '^car:hood:hood', 'hauba'];
async function run(q, parts, car) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && /shader|program|GL_INVALID/i.test(m.text())) errors.push(m.text().slice(0, 300)); });
  await page.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'muscle', lang: 'sl', sound: false, guide: 1, flag: '' })));
  await page.goto(srv.base + '/garaza.html' + q); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { __garage.hold = true;
    const key = p => p ? p.key + ':' + (p.el || p.part || '') : '';
    // (where the part is on the picture: every 3 px of the car's place a ray; in the picture's own pixels, the same as the page's here)
    window.__find = (re) => { const r = new RegExp(re), L = [], b = GarageKlik.P.okvir(); for (let y = Math.max(3, Math.floor(b[1])); y < Math.min(innerHeight, b[3]); y += 3) for (let x = Math.max(3, Math.floor(b[0])); x < Math.min(innerWidth, b[2]); x += 3) if (r.test(key(__garage.G.pick(x, y)))) L.push([x, y]); return L; };
    // (the picture alone, without the page's buttons over it)
    const s = document.createElement('style'); s.textContent = 'html.sama * { visibility: hidden !important; } html.sama canvas { visibility: visible !important; }'; document.head.appendChild(s); });
  const adv = (n) => page.evaluate(async n => { for (let i = 0; i < n; i++) { __garage.advance(0.25); await new Promise(r => setTimeout(r, 0)); } }, n);
  // (the picture: its pixels in the outline's blue and in white, the brightness of the room above the car)
  const look = async () => { const top = await page.evaluate(() => { document.documentElement.classList.add('sama'); Garage3D.frame(0); return Math.max(60, Math.floor(GarageKlik.P.okvir()[1]) - 16); }); const png = (await page.screenshot({ timeout: 180000 })).toString('base64');
    return page.evaluate(async ([b64, top]) => { document.documentElement.classList.remove('sama'); const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, c.width, c.height).data, blue = [], white = []; let sh = 0, n = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4, [r, G, b] = [D[i], D[i + 1], D[i + 2]];
        if (Math.abs(r - 46) < 14 && Math.abs(G - 161) < 14 && Math.abs(b - 247) < 14) blue.push([x, y]); if (r > 225 && G > 225 && b > 225) white.push([x, y]);
        if (y >= top - 60 && y < top) { sh += r + G + b; n++; } }
      return { blue, white, room: sh / n }; }, [png, top]); };
  const near = (p, L, d) => L.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) <= d), box = (L) => L.length ? [0, 1].flatMap(k => [Math.min(...L.map(p => p[k])), Math.max(...L.map(p => p[k]))]) : null;
  // (with the outline, then the same view without it: what is blue in both is the room's)
  // (P2c: the same part's things behind the car are marked too, which garaza-klik-ozadje looks at: counted in the calls, then out of the picture)
  const pair = async () => { const st = await page.evaluate(() => { const o = { tap: Garage3D.tapState, calls: (Garage3D.frame(0), Garage3D.renderer.info.render.calls) };
      Garage3D.scene.traverse(m => { if (m.userData.bg) Object.defineProperty(m, 'visible', { get: () => false, set: () => { } }); }); return o; }), on = await look(); await page.evaluate(() => Garage3D.markOff()); await adv(3); const off = await look(), old = new Set(off.blue.map(String)); return { on, off, nb: on.blue.filter(p => !old.has(String(p))), ...st }; };
  if (car) { await page.evaluate(id => __garage.pickCar(id), car); for (let i = 0; i < 40 && !(await page.evaluate(id => Garage3D.cur && Garage3D.cur.M.id === id && !Garage3D.busy, car)); i++) await adv(4); }
  await adv(20); const id = await page.evaluate(() => Garage3D.cur.M.id), before = await look(), R = { id, errors, blue0: before.blue.length };
  for (const [name, re, el, all = re] of parts) {   // (all: the whole part, the door with its window; re: where it is tapped)
    const mid = () => page.evaluate((re) => { const L = __find(re); if (!L.length) return null; const m = [0, 1].map(k => L.reduce((a, p) => a + p[k], 0) / L.length); return L.sort((a, b) => Math.hypot(a[0] - m[0], a[1] - m[1]) - Math.hypot(b[0] - m[0], b[1] - m[1]))[0]; }, re);
    const at = await mid(); if (!at) { R[name] = { at }; continue; }
    await page.mouse.click(at[0], at[1]); await adv(12); const first = await page.evaluate(() => { const o = Garage3D.openAll.doorR || 0; Garage3D.openPart(null); return o; }); await adv(12);   // (K1388: open at the first touch; shut again for the outline's measure)
    const st = await page.evaluate((re) => ({ menu: GarageKlik.M.root.dataset.st === 'del' ? GarageKlik.M.st.el : null, free: GarageKlik.M.prostor(), pts: __find(re) }), all), p = await pair(), nb = p.nb;
    // (the part's leftmost, rightmost, top and lowest points: blue near each. The rays know the door only down to its sill's panel and miss
    // a wing's end thinner than a pixel: up to 32 px from them)
    const B = box(st.pts), N = box(nb), ends = B ? [0, 1].flatMap(k => [st.pts.find(p => p[k] === B[k * 2]), st.pts.find(p => p[k] === B[k * 2 + 1])]) : [], F = st.free;
    // (the cars of 5: the rays take the body's whole triangles that the door's edge crosses, and the bonnet's zone, for the panel too; so there
    // the outline is to span most of what they hit; a bonnet's zone also ends short of the windscreen, where the bonnet goes on: up to 48 px)
    const D = car && name === 'hood' ? 48 : 32, cover = (a, b) => !!a && !!b && (a[1] - a[0]) > 0.5 * (b[1] - b[0]) && (a[3] - a[2]) > 0.5 * (b[3] - b[2]);
    R[name] = { ok: st.menu === el && nb.length >= 60 && nb.filter(p => near(p, st.pts, D)).length >= nb.length * 0.97 && (car ? cover(N, B) : ends.every(p => near(p, nb, 14))), dark: p.on.room / p.off.room, free: !!N && !!F && N[0] >= F[0] - 4 && N[1] <= F[2] + 4 && N[2] >= F[1] - 4 && N[3] <= F[3] + 4,
      line: nb.filter(q => near(q, p.on.white, 4)).length / Math.max(1, nb.length), dim: p.tap.dim, calls: p.calls, menu: st.menu, n: nb.length, near: nb.filter(p => near(p, st.pts, D)).length, part: B, blue: N, room: F };
    // (the shut door tapped again: it opens, the outline goes with it)
    if (name === 'door' && !q) { await page.evaluate(() => GarageKlik.M.kam(0)); await adv(4); const a2 = await mid(); await page.mouse.click(a2[0], a2[1]); await page.evaluate(() => GarageKlik.open('vrata')); await adv(16);
      const o = await page.evaluate((re) => ({ open: Garage3D.openAll.doorR || 0, pts: __find(re) }), re), p2 = await pair(); R.swung = { first, open: o.open, n: p2.nb.length, near: p2.nb.filter(p => near(p, o.pts, 40)).length, blue: box(p2.nb), part: box(o.pts) }; }
    await page.evaluate(() => { GarageKlik.back(); Garage3D.openPart(null); }); await adv(12); const off = await look();
    R[name].off = { n: off.blue.length - before.blue.length, room: off.room / before.room, dim: await page.evaluate(() => Garage3D.tapState.dim), st: await page.evaluate(() => GarageKlik.M.root.dataset.st) };
  }
  if (!q && !car) { await page.evaluate(() => Garage3D.mark(null, [], true, { el: 'vrata', part: 'doorL', out: false, win: false })); await adv(2); const dim = await page.evaluate(() => Garage3D.tapState.dim), f = await pair(); R.far = { dim, n: f.nb.length }; }
  await ctx.close(); return R;
}
try {
  // (one page after the other: with software drawing a second garage being built keeps the first one's picture waiting past its time)
  const A = await run('', PARTS), L = await run('?gfx=low', PARTS);
  const good = (R, name, how) => { const r = R[name] || {}, o = r.off || {};
    T.check(how + 'the ' + name + ' tapped: blue all round it and nowhere else, a white line along it, its choices', r.ok && r.dim && r.line > 0.6, J(r));
    T.check(how + 'the ' + name + ': the whole outline in the free room beside the choices', r.free, J([r.blue, r.room]));
    T.check(how + 'the ' + name + ': the garage round it 58 % darker, at most 300 draw calls', r.dark > 0.36 && r.dark < 0.48 && r.calls <= 300, J([r.dark, r.calls]));
    T.check(how + 'the ' + name + ': the choices closed: no outline, the garage bright again', Math.abs(o.n) < 15 && !o.dim && o.st === 'zaprt' && Math.abs(o.room - 1) < 0.06, J(o)); };
  for (const [R, name, how] of [[A, 'door', ''], [A, 'wing', ''], [A, 'wheel', ''], [L, 'door', '?gfx=low, '], [L, 'wing', '?gfx=low, '], [L, 'wheel', '?gfx=low, ']]) good(R, name, how);
  T.check('the door swings open at the first tap (and after it was shut), its outline goes with it', A.swung && A.swung.first > 0.95 && A.swung.open > 0.95 && A.swung.n >= 60 && A.swung.near >= A.swung.n * 0.9, J(A.swung));
  T.check('the first car is the career\'s', A.id === 'levs' && L.id === A.id, J([A.id, L.id]));
  for (const [car, parts] of [['muscle', [PARTS[0], HOOD]], ['truck', [PARTS[0], HOOD]], ['hudournik', [HOOD]], ['tiger', [PARTS[1]]], ['kaze', [PARTS[1]]]]) { const R = await run('', parts, car);
    T.check(car + ': this very car on the table, no errors', R.id === car && !R.errors.length, J([R.id, R.errors]).slice(0, 600));
    for (const [name] of parts) good(R, name, car + ', '); }
  T.check('the far door, hidden behind the car: hardly any outline', A.far.dim && A.far.n < A.door.n * 0.15, J([A.far, A.door.n]));
  T.check('no errors on the page', !A.errors.length && !L.errors.length, J([A.errors, L.errors]).slice(0, 600));
} finally { await browser.close(); srv.close(); }
T.done();
