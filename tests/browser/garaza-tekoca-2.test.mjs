// The garage's work done in steps (24. 12. 2026), what it must not break: found by the review of »garaža šteka«.
//  1. A part's preview shut and another part's menu opened at once, before the real car is back: shut too, the car is the player's own
//     again, no part on it that was not bought.
//  2. Another car picked and the finger turning it at once: the strip of numbers over the buttons shows its numbers, not the old car's till
//     the turn stops.
//  3. A slow phone (the processor 4x slower, a picture of the stage 200 ms): another car stands on the table after at most two pictures,
//     not a small share of its building after each.
//  4. The sound made after the first touch only: before it the browser refuses it and warns about it, a warning for every voice. Then in
//     steps, so the touch does not wait for all of it.
//  5. A car painted, or a film put on it: the new body's own hidden parts stay hidden (a tub under the shut bonnet).
//   node tests/browser/garaza-tekoca-2.test.mjs
// @run 480 s
// @run with ^js\/(garage|garage3d|garage-klik|sfx)\.js$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-tekoca-2');
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }); const errors = [];
  const open = async (car, own) => { const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(([car, own]) => localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car, lang: 'sl', sound: true, guide: 1, flag: '', cars: Object.fromEntries(own.map(id => [id, { own: true }])) })), [car, own]);
    await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 }); await plain(page); await rest(page); return page; };
  // (at rest: all the work in steps done. It goes on a share of 14 ms or so a frame; the stage drawn by the processor (no graphics card on
  // GitHub, two tests at once) takes a second and more a frame, so the same finite work took over 2 min. So the stage's own pictures are
  // left out while a test only waits for the rest (nothing is checked meanwhile); the frames, the jobs and their pictures run as always.)
  const plain = (page) => page.evaluate(() => { const R = Garage3D.renderer, o = R.render; let on = false;
    window.__bare = (v) => { if (v === on) return; on = v; R.render = v ? function (s, c) { if (s !== Garage3D.scene || c !== Garage3D.camera) return o.call(this, s, c); } : o; }; });
  const rest = async (page) => { await page.evaluate(() => __bare(true)); await page.waitForFunction(() => Garage3D.idle && !Garage3D.busy, null, { timeout: 600000 }); await page.evaluate(() => __bare(false)); };
  const page = await open('kolibri', ['kolibri']);
  // a part's preview shut, another part's opened at once
  { const r = await page.evaluate(async () => { const g = __garage, G = Garage3D, on = () => JSON.stringify(Object.keys(G.cur.spec.deli || {}).filter(k => G.cur.spec.deli[k])), wait = (f) => new Promise(res => { const t0 = performance.now(), q = () => (f() || performance.now() - t0 > 60000 ? res() : requestAnimationFrame(q)); q(); });
      const own = on(), tap = (el) => { g.openMenu({ el, key: null, car: true }); const m = g.menu; g.tile(m.sel ? m.sel[0] : 0, ((m.sel ? m.sel[1] : 0) + 1) % 4); };
      tap('krilo'); await wait(() => on() !== own); const wing = on(); __bare(true); await wait(() => G.idle); __bare(false); g.closeMenu(); const mid = on();   // (the real car still being built)
      tap('ogledala'); g.closeMenu(); __bare(true); await wait(() => !G.previewing && G.idle); await wait(() => G.idle); __bare(false);
      return { own, wing, mid, end: on(), pv: G.previewing }; });
    T.check('a part\'s preview shut and another part\'s opened at once: shut too, the player\'s own car again, no part on it that was not bought', r.wing !== r.own && r.mid === r.wing && r.end === r.own && !r.pv, JSON.stringify(r)); }
  // another car, the finger turning it: its numbers in the strip
  { const r = await page.evaluate(async () => { const g = __garage, G = Garage3D, u = G._dbg.user, fr = () => new Promise(requestAnimationFrame), from = G.cur.M.id;
      const st = document.querySelector('#g-klik .gk-st'), txt = () => st.innerText.replace(/\s+/g, ' ').trim(), was = txt();
      u.drag = true; g.pickCar('strelica'); let n = 0; while (G.cur.M.id === from && n++ < 3000) await fr(); const to = G.cur.M.id;
      let k = 0; for (; k < 240 && txt() === was; k++) { u.yaw += 0.01; await fr(); }
      const o = { from, to, frames: k, turning: G.turning, was, now: txt(), sees: !!st.offsetHeight }; u.drag = false; return o; });
    T.check('another car picked and turned at once: the strip of numbers is its own while the finger still turns it', r.to !== r.from && r.turning && r.sees && !!r.was && !!r.now && r.now !== r.was && r.frames < 240, JSON.stringify(r)); await rest(page);
    const same = await page.evaluate(() => { const t = () => document.querySelector('#g-klik .gk-st').innerText.replace(/\s+/g, ' ').trim(), a = t(); GarageKlik.draw(); return { a, b: t(), car: Garage3D.cur.M.id }; });
    T.check('... and the same numbers once it is at rest', same.a === same.b && same.a === r.now, JSON.stringify(same)); }
  // another car on a slow phone
  { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); const L = [];
    for (const id of ['los4x4', 'sokol', 'kaze', 'vran', 'muscle']) { L.push(await page.evaluate(async (id) => { const R = Garage3D.renderer, o = R.render, G = Garage3D, from = G.cur; let n = 0;
        R.render = function (s, c) { if (s !== G.scene || c !== G.camera) return o.call(this, s, c); n++; const t0 = performance.now(); while (performance.now() - t0 < 200); };
        const t0 = performance.now(); __garage.pickCar(id); while (G.cur === from && performance.now() - t0 < 60000) await new Promise(requestAnimationFrame); const ms = Math.round(performance.now() - t0); delete R.render; if (R.render !== o) R.render = o;
        return { id, ms, n, ok: G.cur !== from }; }, id)); await rest(page); }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); const m = L.map(a => a.n).sort((a, b) => a - b)[2];
    T.check('another car on a slow phone: on the table after at most two pictures of the stage (the median of five cars)', L.every(a => a.ok) && m <= 2, JSON.stringify(L)); }
  // painted and filmed: the same meshes shown as before
  for (const [id, film] of [['ev', true], ['truck', false]]) {
    const r = await page.evaluate(async ([id, film]) => { const G = Garage3D, wait = (f) => new Promise(res => { const t0 = performance.now(), q = () => (f() || performance.now() - t0 > 90000 ? res() : setTimeout(q, 20)); q(); }), from = G.cur; __bare(true);   // (only the meshes are looked at below)
      __garage.pickCar(id); await wait(() => G.cur !== from && !G.busy && G.idle);
      const see = () => { const L = []; G.cur.v.grp.traverse(o => { if (o.isMesh) L.push(o.visible ? 1 : 0); }); return L.join(''); }, tub = () => G.cur.v.loft.tub.visible, a = see(), out = { id: G.cur.M.id, tub: [tub()], same: [] };
      const did = async (p) => { const c = G.cur; await p; await wait(() => G.cur !== c && !G.busy && G.idle); out.same.push(G.cur !== c && see() === a); out.tub.push(tub()); };
      await did(G.paint('#1e88e5', G.cur.spec.stripe)); if (film) await did(G.fitPart('zatemnitev', Object.assign({}, G.cur.spec, { deli: Object.assign({}, G.cur.spec.deli, { zatemnitev: 1 }) }), { from: 0, to: 1 }));
      __bare(false); return out; }, [id, film]);
    T.check(id + ' painted' + (film ? ' and a film put on' : '') + ': the tub under its shut bonnet still hidden, every other mesh as before', r.id === id && r.same.length === (film ? 2 : 1) && r.same.every(Boolean) && r.tub.every(t => t === false), JSON.stringify(r)); await rest(page); }
  // the sound: none before the first touch, both contexts running after it, never made in one piece
  // (the work goes on in shares of 14 ms, so in how many frames it is made went by the processor: all the voices in 25 ms on a fast one, two
  // frames, and rightly so. So a voice takes 4 ms here, on any processor: 72 of them, 290 ms, about six shares; made in one piece: one frame)
  { await page.close(); const c2 = await browser.newContext({ viewport: { width: 412, height: 915 } }), warn = []; c2.on('console', m => { if (/AudioContext/.test(m.text())) warn.push(m.text()); });
    await c2.addInitScript(() => { const A = window.AudioContext, L = window.__ac = [], F = window.__fr = []; window.AudioContext = class extends A { constructor(o) { super(o); L.push(this); this.fr0 = F.length; } };
      const D = A.prototype.__proto__, M = window.__mk = [], o = D.createGain; D.createGain = function () { const t = performance.now(); if (!M.includes(F.length)) M.push(F.length); const r = o.call(this); while (performance.now() - t < 4); return r; };   // (in which frames voices were made)
      const f = () => { F.push(0); requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const p2 = await c2.newPage(); p2.on('pageerror', e => errors.push(e.message)); await p2.goto(srv.base + '/garaza.html'); await p2.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 }); await plain(p2); await rest(p2);
    const before = await p2.evaluate(() => __ac.length), w0 = warn.length, cdp = await c2.newCDPSession(p2); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p2.mouse.click(206, 420);
    const run = await p2.waitForFunction(() => __ac.length === 2 && __ac.every(c => c.state === 'running') && Garage3D.idle, null, { timeout: 60000 }).then(() => true, () => false);
    const r = await p2.evaluate(() => ({ n: __ac.length, states: __ac.map(c => c.state), frames: __mk.length })); await c2.close();
    T.check('the sound: nothing made before the first touch, no warning', before === 0 && w0 === 0, before + ' contexts, ' + w0 + ' warnings');
    T.check('the sound: after the first touch both contexts run, made over several frames', run && r.n === 2 && r.frames >= 3, JSON.stringify(r)); }
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
