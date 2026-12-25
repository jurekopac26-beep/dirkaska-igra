// A part of the car tapped in the garage is outlined on the car (25. 12. 2026: »tapnem del na avtu in ta del se obriše v barvni okvir«):
// the shelf's blue outline round the part itself, drawn on the picture (js/garage3d.js, obrisPass), the garage round it 58 % darker, the car
// bright. Read off the picture of the page, the part's place on it from the garage's own rays (G.pick), so the two are independent.
//  1. The door (open: the outline goes with it), the wing and a wheel: blue round the tapped part and nowhere else, a white line inside it.
//  2. A part on the car's far side stays hidden.   3. A tap elsewhere and the menu closed: no outline, the garage bright again.
//  4. The same with ?gfx=low (no picture effects there).
//   node tests/browser/garaza-obris-dela.test.mjs
// @run 120 s
// @run with ^js\/(garage|garage3d|garage-odpiranje)\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-obris-dela'), srv = await serve(), browser = await launch(), J = JSON.stringify;
const PARTS = [['door', '^car:door:doorR', 'vrata'], ['wing', '^car:el:krilo', 'krilo'], ['wheel', '^car:wheel', 'gume']];
async function run(q, parts) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && /shader|program|GL_INVALID/i.test(m.text())) errors.push(m.text().slice(0, 300)); });
  await page.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'muscle', lang: 'sl', sound: false, guide: 1, flag: '' })));
  await page.goto(srv.base + '/garaza.html' + q); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { __garage.hold = true;
    const key = p => p ? p.key + ':' + (p.el || p.part || '') : '';
    // (where the part is on the screen: every 3 px a ray, over the menu's sheet)
    window.__find = (re) => { const r = new RegExp(re), L = []; for (let y = 240; y < 460; y += 3) for (let x = 4; x < 410; x += 3) if (r.test(key(__garage.G.pick(x, y)))) L.push([x, y]); return L; }; });
  const adv = (n) => page.evaluate(async n => { for (let i = 0; i < n; i++) { __garage.advance(0.25); await new Promise(r => setTimeout(r, 0)); } }, n);
  // (the picture: its pixels in the outline's blue and in white, the brightness of the shelves above the car)
  const look = async () => { await page.evaluate(() => Garage3D.frame(0)); const png = (await page.screenshot()).toString('base64');
    return page.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, c.width, c.height).data, blue = [], white = []; let sh = 0, n = 0;
      for (let y = 150; y < 640; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4, [r, G, b] = [D[i], D[i + 1], D[i + 2]];
        if (y >= 230 && Math.abs(r - 46) < 14 && Math.abs(G - 161) < 14 && Math.abs(b - 247) < 14) blue.push([x, y]); if (r > 225 && G > 225 && b > 225) white.push([x, y]);
        if (y >= 150 && y < 250 && x < 220) { sh += r + G + b; n++; } }
      return { blue, white, shelf: sh / n }; }, png); };
  await adv(20); const before = await look(), old = new Set(before.blue.map(String)), R = { errors, blue0: before.blue.length };
  for (const [name, re, el] of parts) {
    const at = await page.evaluate((re) => { const L = __find(re); if (!L.length) return null; const m = [0, 1].map(k => L.reduce((a, p) => a + p[k], 0) / L.length); return L.sort((a, b) => Math.hypot(a[0] - m[0], a[1] - m[1]) - Math.hypot(b[0] - m[0], b[1] - m[1]))[0]; }, re);
    if (!at) { R[name] = { at }; continue; }
    await page.evaluate(([x, y]) => __garage.onTap(x, y), at); await adv(12);
    const on = await look(), st = await page.evaluate((re) => ({ menu: __garage.menu && __garage.menu.el, sheet: Math.min(640, ...[...document.querySelectorAll('.g-menu, #g-menu')].filter(e => e.offsetHeight).map(e => e.getBoundingClientRect().top)), open: Garage3D.openAll.doorR || 0, tap: Garage3D.tapState, pts: __find(re), calls: (Garage3D.frame(0), Garage3D.renderer.info.render.calls) }), re);
    const nb = on.blue.filter(p => !old.has(String(p))), near = (p, L, d) => L.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) <= d), box = (L) => L.length ? [0, 1].flatMap(k => [Math.min(...L.map(p => p[k])), Math.max(...L.map(p => p[k]))]) : null;
    // (the part's leftmost, rightmost, top and lowest points: blue near each. The rays know the door only down to its sill's panel and miss
    // a wing's end thinner than a pixel: up to 32 px from them)
    const B = box(st.pts), ends = B ? [0, 1].flatMap(k => [st.pts.find(p => p[k] === B[k * 2]), st.pts.find(p => p[k] === B[k * 2 + 1])]) : [];
    R[name] = { ok: st.menu === el && nb.length >= 60 && nb.filter(p => near(p, st.pts, 32)).length >= nb.length * 0.97 && ends.every(p => near(p, nb, 14)), dark: on.shelf / before.shelf,
      line: nb.filter(p => near(p, on.white, 4)).length / Math.max(1, nb.length), open: st.open, dim: st.tap.dim, marks: st.tap.marks, calls: st.calls, menu: st.menu, n: nb.length, near: nb.filter(p => near(p, st.pts, 32)).length, part: B, blue: box(nb) };
    // (a tap on the bare floor; the last part: its menu closed)
    if (name === 'wheel') await page.evaluate(() => __garage.closeMenu()); else await page.evaluate(() => { const G = __garage.G, o = G.pick; G.pick = () => null; try { __garage.onTap(4, 700); } finally { G.pick = o; } });
    await adv(3); const off = await look(); await page.evaluate(() => { __garage.closeMenu(); Garage3D.openPart(null); }); await adv(8);
    R[name].off = { n: off.blue.filter(p => !old.has(String(p))).length, shelf: off.shelf / before.shelf, dim: await page.evaluate(() => Garage3D.tapState.dim) };
  }
  if (!q) { await page.evaluate(() => Garage3D.mark(null, [], true, { el: 'vrata', part: 'doorL', out: false, win: false })); await adv(2);
    const f = await look(); R.far = { dim: await page.evaluate(() => Garage3D.tapState.dim), n: f.blue.filter(p => !old.has(String(p))).length }; }
  await ctx.close(); return R;
}
try {
  const [A, L] = await Promise.all([run('', PARTS), run('?gfx=low', PARTS.filter(p => p[0] !== 'wing'))]);
  for (const [R, name, how] of [[A, 'door', ''], [A, 'wing', ''], [A, 'wheel', ''], [L, 'door', ', ?gfx=low'], [L, 'wheel', ', ?gfx=low']]) { const r = R[name], o = r.off || {};
    T.check('the ' + name + ' tapped' + how + ': blue all round it and nowhere else, a white line along it, its menu', r.ok && r.dim && r.line > 0.6 && (name !== 'door' || r.open > 0.95), J(r));
    T.check('the ' + name + how + ': the garage round it 58 % darker, at most 300 draw calls', r.dark > 0.36 && r.dark < 0.48 && r.calls <= 300, J([r.dark, r.calls]));
    T.check('the ' + name + how + ': ' + (name === 'wheel' ? 'the menu closed' : 'a tap elsewhere') + ': no outline, the garage bright again', o.n < 15 && !o.dim && Math.abs(o.shelf - 1) < 0.06, J(o)); }
  T.check('the shelf\'s tyres marked too when a wheel of the car is tapped', A.wheel.marks > 0, J(A.wheel.marks));
  T.check('the far door, hidden behind the car: hardly any outline', A.far.dim && A.far.n < A.door.n * 0.15, J([A.far, A.door.n]));
  T.check('no errors on the page', !A.errors.length && !L.errors.length, J([A.errors, L.errors]).slice(0, 600));
} finally { await browser.close(); srv.close(); }
T.done();
