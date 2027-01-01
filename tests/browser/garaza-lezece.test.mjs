// The garage on a screen lying down (js/garage.js, js/garage-klik.js, css/garage.css; 30. 12. 2026): the room from edge to edge on every one of
// them, a phone's or a computer's (on a wide one it used to stand in a column 560 px wide), the buttons and the parts' panel over it, the car in
// the part of the picture they leave free.
//  1. Three phones, a tablet and two computers; closed, the menu of the parts open, a part open, each step of the guide, a vehicle for rent and a
//     truck: the picture is the whole window, nothing scrolls, the whole car is in it and nothing lies on it; beside the open parts it is just as big, in the same place.
//  2. On a computer the panel can be seen through, the MOCKUP's row covers no more of the picture than it did over the column, and the guide's
//     bubble stands by what it speaks of.
//  3. Read off the picture itself: the car, its shadow and its reflection stay where they are with the menu open (K1388: no tap moves the camera), and what a ray hits is what
//     the picture shows there.
//  4. With a part open a click of a mouse or a tap of a finger on another part opens that one, from every view.
//  5. As sharp as the screen, up to two points a pixel; a big one no more than 4.2 million points in all, but never fewer than the window's own.
//  6. Upright nothing has changed: the column in the middle of a wide screen, the whole of a narrow one; a part stays open when the screen is
//     turned there and back.
//  7. A window too low or too narrow for the whole menu: whichever part is open, all of it stays in the panel, the button that buys and the one of
//     the menu are free, and a part is bought with a mouse. (the tiles used to hang over the button: a click on it chose the tile instead)
// (Inside the game: garaza-povsod. The guide's button, the messages, the names on small screens: garaza-klik.)
//   node tests/browser/garaza-lezece.test.mjs
// @run 200 s
// @run with ^js\/(garage|garage3d|garage-klik)\.js$|^css\/garage\.css$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-lezece'), srv = await serve(), browser = await launch(), J = JSON.stringify;
const PHONES = [[640, 360], [844, 390], [915, 412]], BIG = [[1024, 768], [1280, 800], [1920, 1080]], TRUCK = 'goljat';

async function open(touch, [w, h]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, guide: 1, flag: 'Slovenija' })));
  await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(async () => { const G = Garage3D, p = WebGL2RenderingContext.prototype, full = {}; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) full[k] = p[k];
    // (the drawing itself is only wanted where the picture is read: without it the page runs at its full pace here too)
    window.__draw = (on) => { for (const k in full) p[k] = on ? full[k] : function () {}; }; __draw(false); __garage.hold = true;
    window.__adv = async (sec, step = 0.25) => { for (let t = 0; t < sec; t += step) { __garage.advance(step); await new Promise(r => setTimeout(r)); } };
    window.__still = async () => { let n = 0; do await __adv(0.25); while ((G.moving || G.busy) && n++ < 60); await __adv(0.5); };
    window.__pp = (x, y) => { const c = G.renderer.domElement, r = c.getBoundingClientRect(), k = c.clientWidth / r.width; return [(x - r.left) * k, (y - r.top) * k]; };
    // (the car as it is seen, on the page: every corner of every triangle of it, without the light and the shade it lays on the floor)
    window.__car = () => { const c = G.camera, el = G.renderer.domElement, r = el.getBoundingClientRect(), v = new THREE.Vector3(), b = [1e9, 1e9, -1e9, -1e9], seen = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; }; c.updateMatrixWorld(); G.cur.root.updateMatrixWorld(true);
      G.cur.v.grp.traverse((o) => { const p = o.isMesh && o.geometry.attributes.position, m = Array.isArray(o.material) ? o.material[0] : o.material; if (!p || o.userData.floor || !seen(o) || (m && (m.colorWrite === false || m.visible === false))) return;
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(c); if (v.z >= 1) continue; const x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } });
      return b; };
    // (what is on the page over the picture, what of it lies on the car, what of the car or of the page is out of the window)
    const NAD = ['#g-demo', '#g-nazaj', '#g-cr', '#g-vrsta', '#g-prev', '#g-next', '.g-foot', '.g-steps', '.g-pp', '#g-klik .gk-st', '#g-klik .gk-vr', '#g-klik .gk-list', '#g-klik .gk-vec'];
    window.__box = (s) => { const e = typeof s === 'string' ? document.querySelector(s) : s, r = e && e.getBoundingClientRect(), c = e && getComputedStyle(e); return !e || !r.width || !r.height || c.visibility === 'hidden' || c.display === 'none' || +c.opacity === 0 ? null : [r.left, r.top, r.right, r.bottom]; };
    window.__see = () => { const a = __car(), c = __box('#g-gl'), D = document.documentElement, on = NAD.filter((s) => { const b = __box(s); return b && Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1; });
      return { full: c.every((x, i) => Math.abs(x - [0, 0, innerWidth, innerHeight][i]) < 0.6), whole: a[0] >= 0 && a[1] >= 0 && a[2] <= innerWidth && a[3] <= innerHeight, on, scroll: D.scrollWidth > innerWidth || D.scrollHeight > innerHeight, car: a.map(Math.round), l: GarageKlik.M.root.dataset.l }; };
    // (the parts a finger can reach now: for each its point with the most of its own round it, on the page)
    window.__parts = (K) => { const c = G.renderer.domElement, b = __car(), at = new Map(), out = {};
      for (let y = b[1]; y < b[3]; y += K) for (let x = b[0]; x < b[2]; x += K) { if (document.elementFromPoint(x, y) !== c) continue; const h = GarageKlik.P.partAt(...__pp(x, y)); if (h) at.set(Math.round((x - b[0]) / K) + ',' + Math.round((y - b[1]) / K), h.el); }
      for (const [k, el] of at) { const [i, j] = k.split(',').map(Number); let n = 0; for (let a = -3; a <= 3; a++) for (let d = -3; d <= 3; d++) if (at.get((i + a) + ',' + (j + d)) === el) n++; if (!out[el] || n > out[el][2]) out[el] = [b[0] + i * K, b[1] + j * K, n]; }
      return out; };
    window.__go = async (id) => { __garage.pickCar(id); let n = 0; do await __adv(0.25); while ((__garage.S.car !== id || G.busy) && n++ < 400); await __still(); };
    __garage.S.money = 5e6; __garage.S.cars[__garage.S.car].own = true; __garage.render(); await __still(); });
  return { page, errors, ctx, size: async (w, h) => { await page.setViewportSize({ width: w, height: h }); await page.evaluate(async () => { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30)))); await __still(); }); } };
}
const good = (s) => s.full && s.whole && !s.on.length && !s.scroll, wide = (s) => s.car[2] - s.car[0];

// 1, 2. The room, the car and what lies over them. (big = a tall window lying down: a tablet's or a computer's)
async function layout({ page, size }, SIZES, big) {
  const own = {};
  for (const [w, h] of SIZES) { await size(w, h); const name = `${w}×${h}`;
    const R = await page.evaluate(async () => { const K = GarageKlik, o = {}; o.closed = __see(); o.demo = __box('#g-demo');
      K.M.meni(); await __still(); o.menu = __see(); const L = document.querySelector('#g-klik .gk-list'); o.back = getComputedStyle(L).backgroundColor;
      K.back(); K.back(); K.open('platisca'); await __still(); o.part = __see(); K.back(); K.back(); await __still();
      for (let i = 0; i < 4; i++) { __garage.guide(i); await __adv(0.25); const s = o['guide ' + (i + 1)] = __see(), b = __box('#g-guide .bub'); s.bub = b.map(Math.round); s.in = b[0] >= 0 && b[1] >= 0 && b[2] <= innerWidth && b[3] <= innerHeight;
        const g = [...document.querySelectorAll('#g-guide .ring')].map(__box), q = [0, 1, 2, 3].map(k => (k < 2 ? Math.min : Math.max)(...g.map(r => r[k])));   // (two arrows at once: the space from one to the other)
        s.far = Math.round(Math.hypot(Math.max(0, q[0] - b[2], b[0] - q[2]), Math.max(0, q[1] - b[3], b[1] - q[3]))); }
      __garage.guide(9); await __adv(0.25); return o; });
    const S = ['closed', 'menu', 'part', 'guide 1', 'guide 2', 'guide 3', 'guide 4'], bad = S.filter(k => !good(R[k]) || (R[k].bub && !R[k].in)); own[name] = R.closed;
    T.check(`${name}: the room is the whole window, closed, with the menu or a part open and in the guide; the whole car in it, nothing on it`, !bad.length, J(bad.length ? Object.fromEntries(bad.map(k => [k, R[k]])) : { closed: R.closed.car, menu: R.menu.car, part: R.part.car }));
    // (the box is in whole pixels: on a phone one of them is more than 0.5 % of the car)
    const k = wide(R.menu) / wide(R.closed), n = wide(R.closed) / w;
    T.check(`${name}: a car as big as the one distance for every vehicle lets it be, the same beside the open menu, in the same place`, n > (w < 1000 ? 0.17 : 0.26) && (Math.abs(k - 1) < 0.005 || Math.abs(wide(R.menu) - wide(R.closed)) <= 1) && R.menu.car.every((x, i) => Math.abs(x - R.closed.car[i]) < 1.5), J({ ofWindow: +n.toFixed(2), besideMenu: +k.toFixed(3) }));
    if (!big) continue;
    const a = +(R.back.match(/^rgba\(.*,\s*([\d.]+)\)$/) || [0, 1])[1];
    T.check(`${name}: the panel can be seen through, the MOCKUP's row is no bigger than it was, the bubble stands by its ring`, a > 0.5 && a < 0.95 && R.demo[2] - R.demo[0] <= 560.5 && R.demo[3] - R.demo[1] <= 52 && [1, 2, 3, 4].every(i => R['guide ' + i].far <= 20),
      J({ panel: R.back, row: R.demo.map(Math.round), far: [1, 2, 3, 4].map(i => R['guide ' + i].far) })); }
  // (one for rent, then a truck, the biggest thing there is: closed, and the truck with its menu too)
  for (const kind of ['rent', TRUCK]) { const id = await page.evaluate(async (k) => { const id = k === 'rent' ? __garage.cabinet()[1] : k; if (id) await __go(id); if (id && k !== 'rent') { __garage.S.cars[id].own = true; __garage.render(); await __still(); } return id; }, kind), bad = {}, sizes = {};
    for (const [w, h] of SIZES) { await size(w, h); const R = await page.evaluate(async (menu) => { const o = { closed: __see() }; if (menu) { GarageKlik.M.meni(); await __still(); o.menu = __see(); GarageKlik.back(); GarageKlik.back(); await __still(); } return o; }, kind !== 'rent');
      for (const k in R) { sizes[`${w} ${k}`] = R[k].car[2] - R[k].car[0] + '×' + (R[k].car[3] - R[k].car[1]); if (!good(R[k])) bad[`${w}×${h} ${k}`] = R[k]; } }
    T.check(`${big ? 'computers' : 'phones'}: ${kind === 'rent' ? 'a vehicle for rent' : 'a truck'}: the same`, !!id && !Object.keys(bad).length, J(Object.keys(bad).length ? bad : { id, sizes })); }
  await page.evaluate(() => __go('levs')); return own;
}

// 4. From the view of one part to the next: whatever can be reached there is clicked where the picture shows it. (hit = a mouse's click or a finger's tap)
async function clicks({ page, size }, w, h, K, hit) {
  await size(w, h); await page.evaluate(async () => { GarageKlik.back(); GarageKlik.back(); await __still(); GarageKlik.open('platisca'); await __still(); });
  const seen = ['platisca', 'motor'], bad = [], views = [];   // (the bonnet opens no part but the view of the engine: garaza-klik-motor)
  for (let n = 0; n < 6; n++) { const P = await page.evaluate((K) => __parts(K), K), el = Object.keys(P).filter(e => !seen.includes(e)).sort((a, b) => P[b][2] - P[a][2])[0]; if (!el) break;
    await hit(P[el][0], P[el][1]); const r = await page.evaluate(async () => { const s = GarageKlik.M.root.dataset.st, el = GarageKlik.M.st.el; await __still(); return { s, el, ...__see() }; });
    seen.push(el); views.push(el); if (r.s !== 'del' || r.el !== el || !good(r)) bad.push({ want: el, at: P[el].map(Math.round), ...r }); }
  await page.evaluate(async () => { GarageKlik.back(); GarageKlik.back(); await __still(); });
  T.check(`${w}×${h}: with a part open a ${hit === click ? 'click' : 'tap'} on another one opens that one`, views.length >= 4 && !bad.length, J(bad.length ? bad : views));
}
let click = null;

// The phones.
{ const P = await open(true, PHONES[0]); await layout(P, PHONES, false);
  await clicks(P, 844, 390, 8, (x, y) => P.page.touchscreen.tap(x, y));
  // 6. (a phone turned with a part open)
  await P.page.evaluate(async () => { GarageKlik.open('platisca'); await __still(); }); const R = [];
  for (const [w, h] of [[390, 844], [844, 390]]) { await P.size(w, h); R.push(await P.page.evaluate(() => ({ el: GarageKlik.M.st.el, ...__see() }))); }
  T.check('a phone turned upright and back: the same part open, the room the whole screen, nothing on the car', R.every(r => r.el === 'platisca' && good(r)) && R[0].l === '0' && R[1].l === '1', J(R));
  T.check('no errors on the page (phones)', !P.errors.length, J(P.errors.slice(0, 3))); await P.ctx.close(); }

// The computers.
{ const C = await open(false, BIG[0]), { page, size } = C; await layout(C, BIG, true); click = (x, y) => page.mouse.click(x, y);
  await clicks(C, 1280, 800, 14, click); await clicks(C, 1920, 1080, 18, click);

  // 7. Too low or too narrow for the whole menu.
  for (const [w, h, el, fits] of [[800, 600, 'maska'], [900, 561, 'krilo'], [844, 600, 'ogledala'], [800, 650, 'auspuh', 1], [740, 700, 'spojler_spredaj', 1], [1366, 633, 'nalepke']]) { await size(w, h);
    const R = await page.evaluate(async () => { const K = GarageKlik, root = K.M.root, bad = []; let n = 0; K.M.meni(); await __still(); const parts = K.M.moji().map(g => g[2]);
      // (where they are laid out: the panel still fades in when a part is opened by itself)
      const look = (e) => { const box = (s) => root.querySelector(s).getBoundingClientRect(), L = box('.gk-list'), over = Math.round(Math.max(...['.gk-sk', '.gk-glava', '.gk-cip', '.gk-moz', '.gk-vec'].map(box).filter(b => b.height).map(b => Math.max(L.top - b.top, b.bottom - L.bottom))));
        const free = ['.gk-gl', '.gk-tog'].map((s) => { const b = root.querySelector(s), r = b.getBoundingClientRect(); let k = 0; for (let i = 1; i < 8; i++) for (let j = 1; j < 4; j++) if (b.contains(document.elementFromPoint(r.left + r.width * i / 8, r.top + r.height * j / 4))) k++; return k; });
        n++; if (over > 1 || free.some(k => k < 21) || K.M.st.el !== e) bad.push([e, root.dataset.st, over, ...free]); };
      parts.forEach((g, i) => { root.querySelector(`[data-a="sk:${i}"]`).click(); for (const e of g) { const b = root.querySelector(`[data-a="del:${e}"]`); if (b) b.click(); look(e); } });
      K.back(); K.back(); for (const e of parts.flat()) if (e !== 'servis') { K.open(e); look(e); K.back(); } await __still(); return { n, parts: parts.flat().length, bad: bad.length, some: bad.slice(0, 5) }; });
    T.check(`${w}×${h}: with any part open, in the menu or by itself, all of it is in the panel and the two buttons are free`, R.parts > 15 && R.n === 2 * R.parts - 1 && !R.bad, J(R));
    const at = (s) => page.evaluate((s) => { const e = document.querySelector('#g-klik ' + s); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect(); return [(b.left + b.right) / 2, (b.top + b.bottom) / 2]; }, s);
    const money = () => page.evaluate(() => __garage.S.money), was = await money(), group = await page.evaluate((el) => GarageKlik.M.moji().findIndex(g => g[2].includes(el)), el), path = [];
    for (const s of ['.gk-tog', `[data-a="sk:${group}"]`, `[data-a="del:${el}"]`, '.gk-moz button:nth-child(2)', '.gk-gl']) { await click(...await at(s)); path.push(await page.evaluate(() => [GarageKlik.M.root.dataset.st, GarageKlik.M.st.el, GarageKlik.M.st.k])); }
    await page.evaluate(() => __still()); const now = await money(); T.check(`${w}×${h}: a mouse buys a part (the menu, its group, the part, a tile, the button)`, now < was, J({ el, was, now, path }));
    // (a row longer than the panel: with a mouse the wheel moves it aside; `fits`: at this size no row is, by more than a few points)
    const row = fits ? null : await page.evaluate(() => { const r = [...document.querySelectorAll('#g-klik .gk-sk, #g-klik .gk-cip')].find(r => r.scrollWidth > r.clientWidth + 1); if (!r) return null; r.scrollLeft = 0; window.__row = r; const b = r.getBoundingClientRect(); return [(b.left + b.right) / 2, (b.top + b.bottom) / 2, r.className, r.scrollWidth, r.clientWidth]; });
    if (row) { await page.mouse.move(row[0], row[1]); await page.mouse.wheel(0, 120); } const moved = !!row && await page.waitForFunction(() => __row.scrollLeft > 20, null, { timeout: 10000 }).then(() => true, () => false);
    if (!fits) T.check(`${w}×${h}: the wheel of a mouse moves a row longer than the panel aside`, moved, J(row)); await page.evaluate(async () => { GarageKlik.back(); GarageKlik.back(); await __still(); }); }

  // 3. The picture with the car less the picture without it: the car, its shadow and its reflection. (the shadow map is drawn anew in these frames)
  await size(1280, 800);
  const R = await page.evaluate(async () => { const G = Garage3D, R = G.renderer, gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, grp = G.cur.v.grp, sm = R.shadowMap, was = sm.autoUpdate;
    const shot = (on) => { grp.visible = on; G.frame(0); G.frame(0); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
    const mask = () => { __draw(true); sm.autoUpdate = true; const b = shot(false), a = shot(true), m = new Uint8Array(W * H); sm.autoUpdate = was; __draw(false);
      for (let i = 0; i < W * H; i++) { const j = i * 4, d = Math.abs(a[j] - b[j]) + Math.abs(a[j + 1] - b[j + 1]) + Math.abs(a[j + 2] - b[j + 2]); m[(H - 1 - (i / W | 0)) * W + i % W] = d > 24 ? 2 : d > 2 ? 1 : 0; } return m; };
    // (the rays against it, in the upper part of the car, where there is neither shadow nor reflection: where a ray hits, the picture has changed,
    // if only a little (dark glass before a dark wall); where it has changed much, a ray hits. A point counts where that is so 4 px round it too)
    // (a small part, a lamp, the exhaust, the tank's cap, is the finger's within 20 px of it (spotAt, js/garage3d.js): there the car is to be seen that near)
    const by = (m, X, Y) => { for (let i = -20; i <= 20; i += 2) for (let j = -20; j <= 20; j += 2) if (i * i + j * j <= 400 && m[(Y + j) * W + X + i]) return true; return false; };
    const rays = (m, b) => { let car = 0, out = 0; const bad = []; for (let y = b[1] - 12; y < b[1] + (b[3] - b[1]) * 0.5; y += 7) for (let x = b[0] - 12; x < b[2] + 12; x += 7) { const X = Math.round(x), Y = Math.round(y); let lo = 2, hi = 0; for (let i = -4; i <= 4; i += 2) for (let j = -4; j <= 4; j += 2) { const v = m[(Y + j) * W + X + i]; lo = Math.min(lo, v); hi = Math.max(hi, v); }
        const h = G.pick(X + 0.5, Y + 0.5), on = !!h && h.kind === 'car'; if (on) car++; else out++; if (on ? !hi && !(h.el && by(m, X, Y)) : lo === 2) bad.push([X, Y, lo, hi]); } return { car, out, bad: bad.length, some: bad.slice(0, 6) }; };
    const b0 = __car(), m0 = mask(), r0 = rays(m0, b0); GarageKlik.M.meni(); await __still(); const b1 = __car(), m1 = mask(), r1 = rays(m1, b1);
    const dx = Math.round((b1[0] + b1[2] - b0[0] - b0[2]) / 2), dy = Math.round((b1[1] + b1[3] - b0[1] - b0[3]) / 2), I = { all: [0, 0], under: [0, 0] };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const p = m0[y * W + x] >> 1, q = m1[Y * W + X] >> 1; for (const k in I) if (k === 'all' || y > b0[3]) { I[k][0] += p & q; I[k][1] += p | q; } }
    GarageKlik.back(); GarageKlik.back(); await __still(); return { W, H, dx, dy, r0, r1, all: [I.all[1], +(I.all[0] / I.all[1]).toFixed(3)], under: [I.under[1], +(I.under[0] / I.under[1]).toFixed(3)] }; });
  T.check('1280×800: with the menu open the car, its shadow and its reflection stay where they were', R.dx === 0 && R.dy === 0 && R.all[0] > 30000 && R.all[1] > 0.95 && R.under[0] > 1500 && R.under[1] > 0.85, J(R));
  T.check('1280×800: what a ray hits is what the picture shows, closed and with the menu open', [R.r0, R.r1].every(r => r.car > 200 && r.out > 200 && r.bad <= 0.02 * r.car), J([R.r0, R.r1]));

  // 6. Upright: the column of before; turned with a part open.
  await page.evaluate(async () => { GarageKlik.open('platisca'); await __still(); }); const U = [];
  for (const [w, h] of [[800, 1280], [768, 1024], [1280, 800]]) { await size(w, h); U.push(await page.evaluate(() => ({ w: innerWidth, el: GarageKlik.M.st.el, col: __box('#g-gl').map(Math.round), ...__see() }))); }
  T.check('a tall wide screen: the column 560 px wide in the middle, as before; back again: the room from edge to edge, the same part open', U.every(r => r.el === 'platisca' && r.whole && !r.on.length && !r.scroll) && U.slice(0, 2).every(r => r.col[0] === (r.w - 560) / 2 && r.col[2] - r.col[0] === 560 && r.l === '0') && U[2].full && U[2].l === '2', J(U));

  // 5. How many points the picture is drawn with. (the garage's own resize is only listened to: nothing that big is made here)
  await page.evaluate(() => { GarageKlik.back(); GarageKlik.back(); const G = Garage3D; window.__was = G.resize; G.resize = (...a) => { window.__last = a; }; });
  const D = []; for (const [w, h, d, want] of [[844, 390, 3, 2], [1280, 800, 1, 1], [1280, 800, 2, 2], [1920, 1080, 1, 1], [1920, 1080, 2, 0], [2560, 1440, 2, 0], [3440, 1440, 1, 1], [3840, 2160, 1, 1]]) { await page.setViewportSize({ width: w, height: h });
    const [W, H, r] = await page.evaluate(async (d) => { Object.defineProperty(window, 'devicePixelRatio', { value: d, configurable: true }); __last = null; dispatchEvent(new Event('resize')); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30)))); return __last || []; }, d);
    D.push({ w, h, d, r: r && +r.toFixed(3), ok: W === w && H === h && (want ? r === want : r > 1 && r < d && W * H * r * r <= 4.2e6 + 1 && W * H * r * r > 4.1e6) }); }
  T.check('as sharp as the screen up to two points a pixel; a big one 4.2 million points, never fewer than the window\'s own', D.every(q => q.ok), J(D));
  T.check('no errors on the page (computers)', !C.errors.length, J(C.errors.slice(0, 3))); await C.ctx.close(); }
await browser.close(); srv.close(); T.done();
