// @run 600 s
// @run with ^js/(garage|garage-shop|garage3d|garage-anim-deli|deli|render)\.js$|^js/(deli|cars)/|^js/data/deli\.js$|^garaza\.html$
// The garage's parts changed on a phone (412 × 915, touch, deviceScaleFactor 1; K164, 24. 12. 2026), for every part a car's garage offers
// (__garage.shows; GarageShop.EL without the paint, which has no menu):
//  - the menu opens, its tile and its buy button are tapped as on a phone (a real touch on the button's middle)
//  - the price: the tile's, the buy button's and the coins taken are the same, and the garage's own (__garage.price)
//  - after the buy the car on the table has the part (Garage3D.cur.spec.deli) and it is seen: the car alone, drawn from five sides
//    (front left, rear right, the side, from above, from below), differs from the stock car's pictures; a part seen from no side but
//    with the car's meshes changed (under the bonnet, behind the rims) is noted apart. Neither: a failure on a car with a kit of its own
//    (M.kit), as is a part that is seen changed but has no mesh of its own (the stock one gone, nothing in its place);
//    only listed on the cars without one (K186, K195, K201 and jure's KAZE give them their parts)
//  - ↺ SERIJSKO (a light drawer: its stock tile and the button) is tapped: no coins taken or given back, the car has no part, its
//    pictures are the stock car's again: a failure if not, on every car (the head lamps only listed until K223 is in, see K223 below)
//  - the garage's price other than the list's: a note only (the list itself is checked by the Node tests of the garage's shop)
// The option bought turns with the car and the part, so that the cars together try all sixteen.
// By default three cars (KOLIBRI: draws every part; MRAVLJA: the fewest; KAZE: no kit of its own). All the cars, as for the report of
// 24. 12. 2026 (docs/deli-telefon.md): DELI_AVTI=vsi (or a list: DELI_AVTI=kolibri,levs), in DELI_STRANI pages at once (4), the
// findings' pictures into DELI_SLIKE (a folder) and the table into DELI_IZPIS (a JSON file).
//   node tests/browser/deli-telefon.test.mjs
import { serve, launch, checker } from './lib.mjs';
import fs from 'node:fs';
import path from 'node:path';

const T = checker('the garage\'s parts on a phone');
const WANT = (process.env.DELI_AVTI || 'kolibri,mravlja,kaze').split(',').map(s => s.trim()).filter(Boolean);
const PAGES = Math.max(1, +process.env.DELI_STRANI || (WANT[0] === 'vsi' ? 4 : 3)), SLIKE = process.env.DELI_SLIKE || '', IZPIS = process.env.DELI_IZPIS || '';
const BREZ = (process.env.DELI_BREZ || '').split(',').filter(Boolean), DELI = (process.env.DELI_DELI || '').split(',').filter(Boolean);   // (cars left out of »vsi«; only these parts (barva: the paint))
const VIEW = { width: 412, height: 915 };
// (↺ SERIJSKO of the head lamps leaves them lit until K223 (garaza/zarometi-serijsko-2412) is merged: its test's file tells, no edit here then)
const K223 = fs.existsSync(new URL('./garaza-zarometi-serijsko.test.mjs', import.meta.url));
const srv = await serve();
const browser = await launch();
const rows = [], errors = [];

// (the page's own helpers: the car alone drawn from five sides into a small target, its meshes' signature)
const HELP = () => {
  const N = 160, VW = [[0.85, 0.42, 0.7], [-0.85, 0.42, -0.7], [0, 0.25, 1], [0.02, 1, 0.02], [0.3, -1, 0.25]];
  let rt = null, cam = null;
  window.__dt = {
    N, NV: VW.length,
    // the car alone (everything else that is drawn hidden meanwhile, the lights stay), from each side at the same distance from its middle
    shots() {
      const cv = Garage3D.cur, R = Garage3D.renderer, sc = Garage3D.scene, root = cv.root;
      if (!rt) { rt = new THREE.WebGLRenderTarget(N, N); cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200); }
      // (the pose still: the idling engine's shake off the body, the wheels as built; put back after)
      const bg0 = cv.v.bodyG, pose = [bg0.rotation.z, bg0.rotation.x, bg0.position.y], wr = cv.wheels.map(w => w.obj ? [w.obj.rotation.z, w.obj.rotation.y] : null);
      bg0.rotation.z = cv.pitch || 0; bg0.rotation.x = cv.roll || 0; bg0.position.y = cv.bounce || 0; cv.wheels.forEach(w => { if (w.obj) { w.obj.rotation.z = 0; w.obj.rotation.y = w.ry0 || 0; } });
      sc.updateMatrixWorld(true);
      const inCar = new Set(); root.traverse(o => inCar.add(o));
      const shd = [cv.contact, cv.v.blob, cv.under].filter(o => o && o.visible); for (const o of shd) o.visible = false;   // (the car's shadows on the floor and its flat bottom plate, whose picture the garage draws later: not the parts)
      const hid = []; sc.traverse(o => { if (!inCar.has(o) && o.visible && (o.isMesh || o.isLine || o.isPoints || o.isSprite)) { o.visible = false; hid.push(o); } });
      const box = new THREE.Box3().setFromObject(root), mid = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
      const q = root.getWorldQuaternion(new THREE.Quaternion()), out = [], old = R.getRenderTarget(), bg = sc.background;
      sc.background = new THREE.Color(0x30343c);
      for (const v of VW) {
        const d = new THREE.Vector3(...v).normalize().applyQuaternion(q);
        cam.position.copy(mid).addScaledVector(d, r / Math.sin(15 * Math.PI / 180) * 1.02); cam.up.set(0, 1, 0); cam.lookAt(mid); cam.updateMatrixWorld(true);
        const px = new Uint8Array(N * N * 4); R.setRenderTarget(rt); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, N, N, px); out.push(px);
      }
      R.setRenderTarget(old); sc.background = bg; for (const o of hid) o.visible = true; for (const o of shd) o.visible = true;
      bg0.rotation.z = pose[0]; bg0.rotation.x = pose[1]; bg0.position.y = pose[2]; cv.wheels.forEach((w, i) => { if (w.obj) { w.obj.rotation.z = wr[i][0]; w.obj.rotation.y = wr[i][1]; } });
      return out;
    },
    // pixels that differ (any channel by more than 20) between two sets of pictures, by side
    diff(A, B) { return A.map((a, i) => { const b = B[i]; let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - b[k]) > 20 || Math.abs(a[k + 1] - b[k + 1]) > 20 || Math.abs(a[k + 2] - b[k + 2]) > 20) n++; return n; }); },
    // the pictures side by side as a PNG (data URL): the rows given (each a set of five)
    png(sets) { const c = document.createElement('canvas'); c.width = N * VW.length; c.height = N * sets.length; const g = c.getContext('2d');
      sets.forEach((S, r) => S.forEach((px, i) => { const im = g.createImageData(N, N); for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4); g.putImageData(im, i * N, r * N); }));
      return c.toDataURL('image/png'); },
    // the car's meshes: how many, their vertices, a sum of their places and colours (the same car: the same number)
    sig() { const cv = Garage3D.cur; let n = 0, v = 0, s = 0;
      const bg0 = cv.v.bodyG, pose = [bg0.rotation.z, bg0.rotation.x, bg0.position.y], wr = cv.wheels.map(w => w.obj ? [w.obj.rotation.z, w.obj.rotation.y] : null);
      bg0.rotation.z = 0; bg0.rotation.x = 0; bg0.position.y = 0; cv.wheels.forEach(w => { if (w.obj) { w.obj.rotation.z = 0; w.obj.rotation.y = w.ry0 || 0; } });
      cv.root.updateMatrixWorld(true); const inv = cv.root.matrixWorld.clone().invert(), m = new THREE.Matrix4();
      cv.root.traverse(o => { if (o === cv.contact || o === cv.v.blob || !o.isMesh || !o.geometry || !o.geometry.attributes.position) return; let p = o, vis = true; while (p && p !== cv.root.parent) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return;
        n++; const a = o.geometry.attributes.position, c = o.geometry.attributes.color; v += a.count; m.multiplyMatrices(inv, o.matrixWorld);
        let q = 0; for (let i = 0; i < a.array.length; i += 7) q += a.array[i] * (1 + (i % 13)); if (c) for (let i = 0; i < c.array.length; i += 5) q += c.array[i] * (1 + (i % 11));
        const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const M of ms) { if (M.color) q += M.color.getHex() / 1e5; q += (M.opacity == null ? 1 : M.opacity) * 3; }
        s += q + m.elements[12] * 3 + m.elements[13] * 5 + m.elements[14] * 7 + m.elements[0] + m.elements[5]; });
      bg0.rotation.z = pose[0]; bg0.rotation.x = pose[1]; bg0.position.y = pose[2]; cv.wheels.forEach((w, i) => { if (w.obj) { w.obj.rotation.z = wr[i][0]; w.obj.rotation.y = wr[i][1]; } });
      return n + ':' + v + ':' + s.toFixed(1); },
    // the part itself has a mesh on this car (else an undrawn part under the bonnet passes: the stock one is gone, so the car's meshes changed); the tyres, the glow under
    // the car and the tint are not drawn by the parts' code (DELI.mesh has none for them on any car)
    // (true: the option's own triangles alone, without the car's housing round it, which is drawn also when the option is not)
    own(el, id) { if (['gume', 'luc_pod_avtom', 'zatemnitev'].includes(el)) return true; const sp = Garage3D.cur.spec, g = Render.deliMesh(Core.MODELS.find(m => m.id === id), el, (sp.deli || {})[el] || 0, sp.color, true); let v = 0;
      if (g) g.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position) v += o.geometry.attributes.position.count; }); return v > 0; },
    keep: {},
  };
};

async function open() {
  const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  return { ctx, page };
}
const ready = (page) => page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
const num = (s) => { const d = String(s == null ? '' : s).replace(/\D/g, ''); return d ? +d : NaN; };

try {
  // every car bought, coins for all its parts (the career's profile: the garage's real one)
  const first = await open();
  await first.page.goto(srv.base + '/manifest.webmanifest');
  await first.page.evaluate(() => { localStorage.clear(); localStorage.setItem('apex-garage', JSON.stringify({ guide: 1 })); });
  await first.page.goto(srv.base + '/garaza.html'); await ready(first.page);
  const ORDER = await first.page.evaluate(() => __garage.ORDER);
  const career = { v: 1, on: true, money: 50000000, cars: ORDER, upg: Object.fromEntries(ORDER.map(id => [id, { motor: 0, gume: 0, zavore: 0, aero: 0 }])), earned: 0, races: 0, wins: 0 };
  await first.ctx.close();
  const cars = (WANT[0] === 'vsi' ? ORDER : WANT).filter(id => !BREZ.includes(id));
  T.check('the cars asked for are the garage\'s', cars.length > 0 && cars.every(id => ORDER.includes(id)), cars.filter(id => !ORDER.includes(id)).join(','));

  const queue = cars.filter(id => ORDER.includes(id)).map(id => [id, ORDER.indexOf(id)]);
  async function worker(w) {
    const { ctx, page } = await open();
    await page.addInitScript(([c]) => { try { if (!localStorage.getItem('tdgp-career')) { localStorage.setItem('tdgp-career', c); localStorage.setItem('apex-garage', JSON.stringify({ guide: 1 })); } } catch (_) { } }, [JSON.stringify(career)]);
    await page.goto(srv.base + '/garaza.html'); await ready(page);
    await page.evaluate(HELP);
    await page.evaluate(() => { __garage.hold = true; __garage.guide(99); });
    // (a show to its end: skipped as by PRESKOČI, the garage's clock stepped here)
    const settle = async () => { let t = 0; while (t < 90) { t += 1; if (!await page.evaluate(() => { Garage3D.skip(); __garage.advance(1); return Garage3D.busy; })) break; } await page.evaluate(() => __garage.advance(0.5)); return t; };
    // (a touch on a button of the menu, as a thumb's: false when the button is not there or cannot be touched (covered, off the screen))
    const tap = async (sel) => { try { await page.locator(sel).first().tap({ timeout: 15000 }); return true; } catch (_) { return false; } };
    const force = (sel) => page.evaluate((sel) => { const b = document.querySelector(sel); if (b) b.click(); return !!b; }, sel);
    for (;;) {
      const job = queue.shift(); if (!job) break; const [id, ci] = job;
      await page.evaluate((id) => { __garage.closeMenu(); __garage.pickCar(id); }, id); await settle();
      const info = await page.evaluate(([id, only]) => { const g = __garage, EL = GarageShop.EL, M = Core.MODELS.find(m => m.id === id);
        __dt.keep.s0 = __dt.shots(); __dt.keep.g0 = __dt.sig();
        return { on: Garage3D.cur.M.id, kit: !!M.kit, name: M.name, els: Object.keys(EL).filter(el => el !== 'barva' && g.shows(el, id) && (!only.length || only.includes(el))), hidden: Object.keys(EL).filter(el => el !== 'barva' && !g.shows(el, id)), d4: Object.keys(g.D4), parts: Object.keys(g.S.cars[id].parts) }; }, [id, DELI]);
      if (info.on !== id || info.parts.length) { rows.push({ car: id, el: '', vis: [], note: [], bad: ['the car is not on the table as stock: ' + JSON.stringify(info)] }); continue; }
      console.log(`[${w}] ${id} (${info.name}${info.kit ? '' : ', no kit'}): ${info.els.length} parts, not offered: ${info.hidden.join(' ') || 'none'}`);
      for (let ei = 0; ei < info.els.length; ei++) {
        const el = info.els[ei], row = { car: id, name: info.name, kit: info.kit, el, bad: [], vis: [], note: [] }; rows.push(row);
        // 1. the menu, the option's tile
        const d4 = info.d4.includes(el), want = (ci + ei * 5) % 16;
        const opened = await page.evaluate(([el]) => { __garage.closeMenu(); __garage.openMenu({ el }); return !!__garage.menu && __garage.menu.el === el; }, [el]);
        if (!opened) { row.bad.push('the menu does not open'); continue; }
        await page.evaluate(() => __garage.advance(0.6)); await page.waitForFunction(() => document.getElementById('g-menu').classList.contains('on'), null, { timeout: 15000 }).catch(() => row.bad.push('the menu is not shown'));
        await page.waitForTimeout(260);   // (the menu's slide in)
        let t, j, tileSel;
        if (d4) { const ks = await page.$$eval('#g-menu .g-tl[data-d4]', a => a.map(b => b.dataset.tile)); const k = 1 + want % (ks.length - 1); [t, j] = ks[k].split(',').map(Number); tileSel = `#g-menu .g-tl[data-d4="${k}"]`; }
        else { t = want >> 2; j = want & 3; if (el === 'aero' && t >= 2) t -= 2;   // (the aero kit's race options: locked until the sport kit is on)
          if (t) { if (!await tap(`#g-menu .g-mt [data-tab="${t}"]`)) { row.bad.push(`the tab ${t} cannot be touched`); await force(`#g-menu .g-mt [data-tab="${t}"]`); } }
          tileSel = `#g-menu .g-tl[data-tile="${t},${j}"]`; }
        row.opt = t * 4 + j + 1;
        if (!await tap(tileSel)) { row.bad.push('the option\'s tile cannot be touched'); if (!await force(tileSel)) { row.bad.push('the option has no tile'); await page.evaluate(() => __garage.closeMenu()); continue; } }
        if (!d4 && await page.$eval('#g-menu .g-mb .buy', q => q.disabled && q.dataset.mact !== 'stock').catch(() => false)) {   // (the car's own part, as the stock tyres: nothing to buy, the next tile)
          j = (j + 1) % 4; tileSel = `#g-menu .g-tl[data-tile="${t},${j}"]`; row.opt = t * 4 + j + 1; if (!await tap(tileSel)) { row.bad.push('the option\'s tile cannot be touched'); await force(tileSel); } }
        const m = await page.evaluate(([el, t, j]) => { const g = __garage, tile = document.querySelector(`#g-menu .g-tl[data-tile="${t},${j}"]`), buy = document.querySelector('#g-menu .g-mb .buy'), o = GarageShop.EL[el].c[t][1][j], r = buy.getBoundingClientRect();
          return { opt: o[0][0], list: o[1], gar: g.price(el, t, j), tile: tile ? tile.querySelector('i').textContent : null, tileNew: tile && tile.querySelector('i em') ? tile.querySelector('i em').textContent : null, buy: buy.firstChild ? buy.firstChild.textContent : '', dis: buy.disabled, act: buy.dataset.mact, sel: g.menu.sel.join(), money: g.S.money,
            box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], scr: [innerWidth, innerHeight] }; }, [el, t, j]);
        Object.assign(row, { name_opt: m.opt, list: m.list, gar: m.gar, tile: num(m.tileNew || m.tile), buy: num(m.buy) });
        if (m.sel !== t + ',' + j) row.bad.push(`the tile tapped is not the menu's choice (${m.sel})`);
        if (row.tile !== m.gar) row.bad.push(`the tile's price ${m.tile} is not the garage's ${m.gar}`);
        if (row.buy !== m.gar) row.bad.push(`the buy button's price »${m.buy}« is not the garage's ${m.gar}`);
        if (m.dis || m.act !== 'buy') row.bad.push(`the buy button cannot buy (»${m.buy}«, ${m.dis ? 'off' : m.act})`);
        if (m.box[0] < 0 || m.box[1] < 0 || m.box[2] > m.scr[0] || m.box[3] > m.scr[1]) row.bad.push(`the buy button is off the screen (${m.box.join(',')} of ${m.scr.join('×')})`);
        if (m.gar !== m.list && !d4) row.note.push(`the garage's price ${m.gar}, the list's ${m.list}`);
        if (SLIKE && ei === 0) await page.screenshot({ path: path.join(SLIKE, `meni-${id}.png`) });
        // 2. bought: the coins, the part on the car, seen
        if (!await tap('#g-menu .g-mb .buy')) { row.bad.push('the buy button cannot be touched'); await force('#g-menu .g-mb .buy'); }
        await settle();
        const b = await page.evaluate(([id, el]) => { const g = __garage, K = __dt.keep; K.s1 = __dt.shots(); K.g1 = __dt.sig();
          return { money: g.S.money, part: g.S.cars[id].parts[el] || null, deli: (Garage3D.cur.spec.deli || {})[el] || 0, lv: g.levels(g.S.cars[id].parts), busy: Garage3D.busy, menu: !!g.menu, d: __dt.diff(K.s0, K.s1), geo: K.g1 !== K.g0, own: __dt.own(el, id) }; }, [id, el]);
        row.paid = m.money - b.money; row.seen = b.d; row.geo = b.geo;
        if (b.busy) row.bad.push('the fitting\'s show does not end');
        if (row.paid !== m.gar) row.bad.push(`coins taken ${row.paid}, the price ${m.gar}`);
        if (!b.part || b.part[0] !== t || b.part[1] !== j || b.deli !== row.opt) row.bad.push(`the car does not have the part (saved ${JSON.stringify(b.part)}, on the table ${b.deli})`);
        const px = Math.max(...b.d);
        if (px < 4) { if (b.geo && b.own) row.note.push('seen from no side (the car\'s meshes changed: under the bonnet or covered)'); else (info.kit ? row.bad : row.vis).push(b.geo ? 'not drawn on the car (the stock part is gone, the new one has no mesh)' : 'not seen on the car (no picture and no mesh of the car changed)'); }
        // (the pictures differ also when only the stock part is gone: the new one has to have a mesh of its own)
        else if (info.kit && !b.own) row.bad.push('not drawn on the car (the stock part is gone, the new one has no mesh)');
        // 3. back to stock
        await page.evaluate(([el]) => { __garage.closeMenu(); __garage.openMenu({ el }); }, [el]);
        await page.evaluate(() => __garage.advance(0.6)); await page.waitForFunction(() => document.getElementById('g-menu').classList.contains('on'), null, { timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(260);
        if (d4) { if (!await tap('#g-menu .g-tl[data-d4="0"]')) { row.bad.push('the stock tile cannot be touched'); await force('#g-menu .g-tl[data-d4="0"]'); }
          const lab = await page.$eval('#g-menu .g-mb .buy', q => q.dataset.mact + (q.disabled ? ' off' : '')); if (lab !== 'stock') row.bad.push('the drawer\'s button does not fit the stock part (' + lab + ')');
          if (!await tap('#g-menu .g-mb .buy')) { row.bad.push('the stock button cannot be touched'); await force('#g-menu .g-mb .buy'); } }
        else if (!await tap('#g-menu [data-mact="stock"]')) { row.bad.push('↺ SERIJSKO is not there or cannot be touched'); if (!await force('#g-menu [data-mact="stock"]')) await page.evaluate(([el]) => { __garage.closeMenu(); __garage.fit(el, null); }, [el]); }
        await settle();
        const back = () => page.evaluate(([id, el, keep]) => { const g = __garage, K = __dt.keep, s2 = __dt.shots(), g2 = __dt.sig(), d = __dt.diff(K.s0, s2);
          const o = { money: g.S.money, part: g.S.cars[id].parts[el] || null, deli: (Garage3D.cur.spec.deli || {})[el] || 0, busy: Garage3D.busy, d, geo: g2 === K.g0, g0: K.g0, g2 };
          if (keep) o.png = __dt.png([K.s0, K.s1, s2]); return o; }, [id, el, !!SLIKE]);
        let s = await back();
        if (Math.max(...s.d) >= 4) { await page.evaluate(() => __garage.advance(8)); const s3 = await back(); if (Math.max(...s3.d) < 4) { row.note.push(`the stock car as before only 8 s after the show (pixels changed by side right after it: ${s.d.join(' ')})`); row.late = s.d; s3.png = s.png; s = s3; } }
        row.back = s.d;
        if (s.busy) row.bad.push('the show back to stock does not end');
        if (s.money !== b.money) row.bad.push(`back to stock changed the coins by ${s.money - b.money}`);
        if (s.part || s.deli) row.bad.push(`the part is still on the car (saved ${JSON.stringify(s.part)}, on the table ${s.deli})`);
        if (Math.max(...s.d) >= 4) (el === 'zarometi' && !K223 ? row.vis : row.bad).push(`the stock car does not look as before (pixels changed by side: ${s.d.join(' ')})`);
        else if (!s.geo) await page.evaluate(() => { __dt.keep.g0 = __dt.sig(); });   // (the same pictures, the meshes' sums moved a little: the next part measured from here)
        if ((row.bad.length || row.vis.length || row.late) && SLIKE && s.png) { fs.writeFileSync(path.join(SLIKE, `${id}-${el}.png`), Buffer.from(s.png.split(',')[1], 'base64')); row.pic = `${id}-${el}.png`; }
        if (row.bad.length || row.vis.length) console.log(`  [${w}] ${id} · ${el} ${row.opt} (${row.name_opt}): ${row.bad.concat(row.vis).join('; ')}`);
      }
      // 4. the paint: a colour circle on the floor tapped (no menu, free), the car in that colour; the first colour's circle again: as before
      if (!DELI.length || DELI.includes('barva')) { const row = { car: id, name: info.name, kit: info.kit, el: 'barva', bad: [], vis: [], note: [] }; rows.push(row);
        await page.evaluate(() => __garage.closeMenu()); await page.waitForTimeout(260);
        const find = () => page.evaluate(() => { const o = {}, hx = {}; for (let y = 8; y < innerHeight; y += 10) for (let x = 6; x < innerWidth; x += 10) { let h = null; try { h = Garage3D.pick(x, y); } catch (_) { } if (h && h.kind === 'col' && document.elementFromPoint(x, y) && document.elementFromPoint(x, y).tagName === 'CANVAS') { (o[h.i] = o[h.i] || []).push([x, y]); hx[h.i] = h.hex; } }
          const mid = {}; for (const i in o) { const a = o[i], mx = a.reduce((s, p) => s + p[0], 0) / a.length, my = a.reduce((s, p) => s + p[1], 0) / a.length; mid[i] = a.slice().sort((p, q) => Math.hypot(p[0] - mx, p[1] - my) - Math.hypot(q[0] - mx, q[1] - my))[0].concat(a.length, hx[i]); } return mid; });
        const st = () => page.evaluate((id) => { const g = __garage, c = g.S.cars[id], sp = Garage3D.cur.spec; return { col: c.color, money: g.S.money, hex: sp.color, busy: Garage3D.busy }; }, id);
        const C0 = await st(), spots = await find(), seen = Object.keys(spots).map(Number);
        row.circles = seen.length;
        if (seen.length < 8) row.note.push(`colour circles that a thumb can reach on the screen: ${seen.length} of 8 (${seen.join(' ')})`);
        const to = [ci % 8, (ci + 1) % 8, ...seen].find(i => i !== C0.col && spots[i]);
        if (to == null) row.bad.push('no colour circle can be touched on the screen');
        else { row.opt = to + 1;
          await page.touchscreen.tap(spots[to][0], spots[to][1]); await settle();
          const b = await page.evaluate(() => { const K = __dt.keep; K.s1 = __dt.shots(); return __dt.diff(K.s0, K.s1); }), C1 = await st(), HEX = spots[to][3];
          row.seen = b; row.paid = C0.money - C1.money;
          if (C1.busy) row.bad.push('the paint\'s show does not end');
          if (C1.col !== to) row.bad.push(`the car's colour is ${C1.col}, the circle tapped ${to}`);
          if (HEX != null && C1.hex !== HEX) row.bad.push(`the car on the table has the colour ${C1.hex && C1.hex.toString(16)}, the circle's is ${HEX.toString(16)}`);
          if (row.paid) row.bad.push(`the paint took ${row.paid} coins (it is free)`);
          if (Math.max(...b) < 40) (info.kit ? row.bad : row.vis).push(`the new colour is not seen on the car (pixels changed by side: ${b.join(' ')})`);
          // back: the first colour's circle (one of the eight on the floor), else the garage's own call
          const sp2 = await find();
          if (sp2[C0.col]) await page.touchscreen.tap(sp2[C0.col][0], sp2[C0.col][1]); else { row.note.push(`the first colour (${C0.col}) has no circle on the floor: painted back by the garage's own call`); await page.evaluate((c) => __garage.doPaint(c), C0.col); }
          await settle(); await page.evaluate(() => __garage.advance(8));
          const C2 = await st(), d = await page.evaluate((keep) => { const K = __dt.keep, s2 = __dt.shots(), d = __dt.diff(K.s0, s2); return { d, png: keep ? __dt.png([K.s0, K.s1, s2]) : null }; }, !!SLIKE);
          row.back = d.d;
          if (C2.col !== C0.col) row.bad.push(`painted back: the colour is ${C2.col}, it was ${C0.col}`);
          if (Math.max(...d.d) >= 4) row.bad.push(`the car in its first colour again does not look as before (pixels changed by side: ${d.d.join(' ')})`);
          if ((row.bad.length || row.vis.length) && SLIKE && d.png) { fs.writeFileSync(path.join(SLIKE, `${id}-barva.png`), Buffer.from(d.png.split(',')[1], 'base64')); row.pic = `${id}-barva.png`; } }
        if (row.bad.length || row.vis.length) console.log(`  [${w}] ${id} · barva ${row.opt || ''}: ${row.bad.concat(row.vis).join('; ')}`); }
      // (the car left as it was found: stock, for the next visit)
      const left = await page.evaluate((id) => Object.keys(__garage.S.cars[id].parts), id);
      if (left.length) await page.evaluate(([id, left]) => { for (const el of left) __garage.fit(el, null); }, [id, left]), await settle();
      if (IZPIS) fs.writeFileSync(IZPIS, JSON.stringify(rows, null, 1));   // (after every car: a long run cut short keeps what it has)
    }
    await ctx.close();
  }
  if (SLIKE) fs.mkdirSync(SLIKE, { recursive: true });
  await Promise.all(Array.from({ length: Math.min(PAGES, queue.length) }, (_, w) => worker(w)));

  if (IZPIS) fs.writeFileSync(IZPIS, JSON.stringify(rows, null, 1));
  for (const id of cars) { const R = rows.filter(r => r.car === id), bad = R.filter(r => r.bad.length);
    T.check(`${id}: ${R.length} changes (parts and the paint) tapped, at the garage's price, on the car, back to stock`, R.length > 0 && !bad.length, bad.map(r => `${r.el}${r.opt ? ' ' + r.opt : ''}: ${r.bad.join('; ')}`).join(' | ')); }
  // (listed, no failure: the parts not drawn on the cars without a kit of their own, the head lamps left lit until K223; docs/deli-telefon.md)
  const vis = rows.filter(r => r.vis.length); console.log(`seen on the car, to look at (no failure): ${vis.length} of ${rows.length} changes` + (vis.length ? ' (' + [...new Set(vis.map(r => r.car))].join(' ') + ')' : ''));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
