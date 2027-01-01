// The cars' pictures on the garage's « » buttons, every vehicle, as bought and with the highest upgrades (its wing, its big wheels), on a
// phone upright and lying down (26. 12. 2026: the tall ones, KANON MT, MAMUT MT, the lorries, had the roof cut off):
//  1. the drawn picture: nothing at its edges (cut off nowhere), its top no higher than its limit, all the wheels on one line
//  2. a car that had room before is no smaller than before
//  3. on the button: the whole car inside it, the name whole (no letter past its room) and over the picture, inside the button
//  4. the coach, much longer than the rest (thumbArg wide): clear of the arrow and its name on both buttons
//   node tests/browser/garaza-slicice.test.mjs
// @run 40 s
// @run with ^js\/garage\.js$
// @run with ^js\/garage3d\.js$
// @run with ^js\/cars\/
// @run with ^css\/garage\.css$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-slicice');
const srv = await serve(), browser = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage(), errors = []; page.setDefaultTimeout(180000);
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', guide: 1 })); });
  await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready && document.getElementById('g-load').classList.contains('done'), null, { timeout: 180000, polling: 200 });
  // each picture's box (x0, x1, y0, y1; its pixels, 320 x 144), now and as it was framed before (o without foot and roof)
  const R = await page.evaluate(async () => {
    const g = __garage; g.hold = true; window.PICS = [];
    const box = async (a) => { const im = new Image(); im.src = Garage3D.thumb(...a); await im.decode(); const k = document.createElement('canvas'); k.width = im.naturalWidth; k.height = im.naturalHeight; const x = k.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, k.width, k.height).data, e = [1e9, -1, 1e9, -1]; for (let y = 0, i = 3; y < k.height; y++) for (let q = 0; q < k.width; q++, i += 4) if (d[i] > 200) { if (q < e[0]) e[0] = q; if (q > e[1]) e[1] = q; if (y < e[2]) e[2] = y; if (y > e[3]) e[3] = y; }
      return { im, e, w: k.width, h: k.height }; };
    const out = [];
    for (const id of g.ORDER) for (const max of [0, 1]) { const a = g.thumbArg(id, g.S.cars[id].color); if (max) a[0].upg = { motor: 3, gume: 3, zavore: 3, aero: 3 };
      const p = await box(a), o = await box([...a.slice(0, 3), { back: a[3].back }]); PICS.push({ id, max, p, wide: a[3].wide }); out.push({ id: id + (max ? ' +' : ''), e: p.e, o: o.e, w: p.w, h: p.h, roof: a[3].roof }); }
    return { out, n: g.ORDER.length };
  });
  const bad = (f, g) => { const l = R.out.filter(f); return [l.length === 0 && R.out.length === 2 * R.n && R.n > 50, l.slice(0, 8).map(r => r.id + ' ' + g(r)).join('; ')]; };
  T.check(`all ${R.n} vehicles, as bought and upgraded: no picture cut at an edge`, ...bad(r => r.e[0] < 2 || r.e[1] > r.w - 3 || r.e[2] < 2 || r.e[3] > r.h - 3, r => r.e.join()));
  // (the thin aerial over a roof may stand a little higher: 0.08 of the picture)
  T.check('no roof, wing or box on the roof over its limit', ...bad(r => r.e[2] < (r.roof - 0.08) * r.h, r => r.e[2]));
  T.check('all the wheels on one line (their lowest pixels within 8 of 144)', ...bad(r => r.e[3] < 101 || r.e[3] > 112, r => r.e[3]));
  T.check('a car that had room is as big as before', ...bad(r => r.o[2] > r.roof * r.h + 5 && r.e[1] - r.e[0] < r.o[1] - r.o[0] - 3, r => `${r.o[1] - r.o[0]} -> ${r.e[1] - r.e[0]}`));

  for (const [name, vp] of [['upright', { width: 390, height: 844 }], ['a narrow phone', { width: 360, height: 640 }], ['lying down', { width: 844, height: 390 }]]) {
    await page.setViewportSize(vp); await page.waitForTimeout(300);
    const B = await page.evaluate(() => { const out = []; for (const [i, c] of [...PICS.entries(), ...PICS.flatMap((c, i) => c.wide ? [[i + 2, c]] : [])]) { const el = document.getElementById(i % 4 < 2 ? 'g-prev' : 'g-next'), nm = el.querySelector('.nm'); el.querySelector('.th').replaceChildren(c.p.im); nm.textContent = Core.MODELS.find(m => m.id === c.id).name;
      __garage.fitNames(); const b = el.getBoundingClientRect(), r = c.p.im.getBoundingClientRect(), s = r.width / c.p.w, n = nm.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(nm); const t = g.getBoundingClientRect(), z = (q) => +getComputedStyle(q).zIndex || 0;
      const x0 = r.left + c.p.e[0] * s, x1 = r.left + (c.p.e[1] + 1) * s, a = el.querySelector('b').getBoundingClientRect();
      out.push({ wide: !!c.wide, gap: Math.min(...[a, t].map(q => Math.max(q.left - x1, x0 - q.right))), id: c.id + (c.max ? ' +' : ''), top: r.top + c.p.e[2] * s - b.top, foot: b.bottom - r.top - (c.p.e[3] + 1) * s, l: r.left + c.p.e[0] * s - b.left, r: b.right - r.left - (c.p.e[1] + 1) * s, cut: nm.scrollWidth > nm.clientWidth + 0.5, over: z(nm) > z(el.querySelector('.th')), in: t.top >= b.top && t.bottom <= b.bottom && t.left >= b.left && t.right <= b.right, ts: Math.abs(n.width - t.width) }); }
      return out; });
    const f = (q) => q.map(r => `${r.id} ${[r.top, r.foot, r.l, r.r].map(v => v.toFixed(1)).join(' ')}`).slice(0, 8).join('; ');
    const o = B.filter(r => r.top < -0.5 || r.foot < 0 || r.l < 0 || r.r < 0); T.check(`${name}: every car whole in its button`, !o.length, f(o));
    const L = B.filter(r => r.wide); T.check(`${name}: the coach clear of the arrow and its name, on both buttons`, L.length >= 4 && L.every(r => r.gap > 2), L.map(r => r.id + ' ' + r.gap.toFixed(1)).join('; '));
    const q = B.filter(r => r.cut || !r.over || !r.in); T.check(`${name}: every name whole, over the picture, in its button`, !q.length, q.map(r => r.id + (r.cut ? ' cut' : '') + (r.over ? '' : ' under') + (r.in ? '' : ' out')).slice(0, 8).join('; '));
  }
  T.check('no errors on the page', !errors.length, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
