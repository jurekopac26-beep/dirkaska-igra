// Boksi: the view of the pit stop (js/boksi-pogled.js): from the takeover to the hand-back the camera never looks back against the car's way,
// never stands still, never jumps, goes up and away and ends where the camera behind the car is; names only over rivals, inside the picture,
// clear of each other and of the stop's menu; the menu large on its side and on a computer; the race left in the middle of a stop: nothing of it left.
//   node tests/browser/boksi-pogled.test.mjs      (BOKSI_ONLY=sakhir,spa: only those circuits)
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the view of the pit stop');
const srv = await serve(), browser = await launch();
const ok = (c, name, d) => T.check(name, c, d == null ? '' : JSON.stringify(d));
const ONLY = process.env.BOKSI_ONLY ? process.env.BOKSI_ONLY.split(',') : null;
const RUN = ([back]) => {
  const g = window.__game, P = g.race.player, Tk = g.race.track, C = Render.camera; g.pause(); const e = document.querySelector('.screen.show'); if (e) e.style.display = 'none';
  Render.scene.visible = false; Render.cam.userBack = back;
  for (const c of g.race.cars) if (!c.isPlayer && c.st && c.st.at) { c.st.at = []; c.st.win = []; }
  for (let k = 0; k < 400 && g.phase !== 'racing'; k++) g.sim(0.1, true);
  for (let k = 0; k < 40000; k++) { if (!P.inPit && !Tk.pitAt(P.q.s) && !P.pitWant) P.pitWant = true; if (P.pitWant && Tk.pitAt(P.q.s + 60) && !Tk.pitAt(P.q.s)) break; g.sim(0.05, true); }
  const L = []; let tA = null, ok = false, n = 0, tags = 0, bad = [], menu = null;
  const vis = () => [...document.querySelectorAll('#h-imena div')].filter(x => x.style.display !== 'none');
  for (let k = 0; k < 7200; k++) {
    if (tA == null && !P.inPit) g.sim(1 / 60, true); else g.sim(1 / 60, false, 0, 0);
    if (P.inPit && tA == null) tA = g.race.time;
    if (!ok && tA != null && g.race.time - tA >= 2.5) { ok = true; document.querySelector('#h-stop .sp-ok').click(); }
    if (k % 3) continue;
    BoksiPogled.before(g.race, 0.05, 1, true); Render.frame(0.05, 1, P, 'chase', {}); BoksiPogled.after(g.race); C.updateMatrixWorld();
    const m = C.matrixWorld.elements, vl = Math.hypot(m[8], m[10]) || 1, on = P.inPit && P.pitApT != null;
    L.push({ t: tA == null ? -1 : g.race.time - tA, on, p: [C.position.x, C.position.y, C.position.z], d: [-m[8], -m[9], -m[10]], c: [P.x, P.z], h: C.position.y - (P.y || 0), vd: -(m[8] * Math.cos(P.h) + m[10] * Math.sin(P.h)) / vl });
    if (k % 30 === 0) {
      const v = vis(), R = v.map(x => x.getBoundingClientRect()), st = document.getElementById('h-stop'), s = st.classList.contains('on') ? st.getBoundingClientRect() : null; if (s) menu = { l: s.left, t: s.top, r: s.right, b: s.bottom, w: s.width }; const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      tags = Math.max(tags, v.length); if (!on && v.length) bad.push('outside the stop');
      v.forEach((x, i) => { const w = x.lastChild.textContent, c = g.race.cars.find(c => !c.isPlayer && c.name === w); if (!c || x.firstChild.textContent !== c.pos + '.') bad.push('name ' + x.textContent);
        if (R[i].left < 0 || R[i].top < 0 || R[i].right > innerWidth || R[i].bottom > innerHeight) bad.push('out ' + w); if (s && hit(R[i], s)) bad.push('menu ' + w); for (let j = 0; j < i; j++) if (hit(R[i], R[j])) bad.push('over ' + w); });
    }
    if (tA != null && !on && ok && ++n > 20) break;
  }
  Render.scene.visible = true; return { L, tags, menu, bad: bad.slice(0, 6), nbad: bad.length };
};
const jobs = [];
for (const j of [['sakhir', 844, 390], ['sakhir', 1600, 900], ['sakhir', 390, 844], ['spa', 844, 390], ['bathurst', 844, 390], ['buriram', 844, 390]]) if (!ONLY || ONLY.includes(j[0])) jobs.push(j);
const one = async ([track, w, h]) => {
  const nm = `${track} ${w}x${h}`, { page, errors, ctx } = await openGame(browser, srv.base, { rivals: 21, quality: 'low', fuel: 1, tyres: 1 }, { width: w, height: h }, { touch: w < 1000 });
  try {
    await startTrack(page, track); const r = await page.evaluate(RUN, [w < h ? 10 : 0]), a = r.L.findIndex(o => o.on), z = r.L.findLastIndex(o => o.on), S = r.L.slice(a, z + 1);
    ok(a >= 0 && S.length > 100 && z < r.L.length - 1, `${nm}: a whole stop, from the takeover to the hand-back`, { a, n: S.length });
    // the camera against the car, frame to frame (relative: the car's own way taken off)
    let still = 0, jump = 0, jt = 0, turn = 0, tt = 0;
    for (let i = Math.max(1, a); i < r.L.length; i++) { const p = r.L[i - 1], q = r.L[i], mv = Math.hypot(...q.p.map((x, k) => x - p.p[k])), rel = Math.hypot(q.p[0] - p.p[0] - q.c[0] + p.c[0], q.p[1] - p.p[1], q.p[2] - p.p[2] - q.c[1] + p.c[1]), an = Math.acos(Math.min(1, q.d[0] * p.d[0] + q.d[1] * p.d[1] + q.d[2] * p.d[2]));
      if (i <= z && mv + an * 10 < 0.005) still++; if (rel > jump) { jump = rel; jt = q.t; } if (an > turn) { turn = an; tt = q.t; } }
    const f = (x) => +x.toFixed(3);
    ok(Math.min(...S.map(o => o.vd)) >= 0, `${nm}: never looking back`, { min: f(Math.min(...S.map(o => o.vd))) });
    ok(still === 0, `${nm}: never still`, { still, of: S.length });
    ok(jump < 2.5 && turn < 0.12, `${nm}: no jump (a frame of 0.05 s: under 2.5 m against the car, under 0.12 rad), the hand-back too`, { jump: f(jump), at: f(jt), turn: f(turn), tt: f(tt), end: f(Math.hypot(...r.L[z + 1].p.map((x, k) => x - r.L[z].p[k]))), hb: f(r.L[z].t) });
    ok(Math.min(...S.map(o => o.h)) > 5, `${nm}: well above the car`, { min: f(Math.min(...S.map(o => o.h))) });
    const M = r.menu; ok(!!M && M.l >= 0 && M.t >= 0 && M.r <= w && M.b <= h && (w < h || M.w >= (w >= 1280 ? 590 : 425)), `${nm}: the menu whole in the picture, large on its side`, M);
    const far = Math.max(...S.map(o => Math.hypot(o.p[0] - o.c[0], o.h, o.p[2] - o.c[1]))) / Math.hypot(S[0].p[0] - S[0].c[0], S[0].h, S[0].p[2] - S[0].c[1]);
    ok(far > (w < h ? 1.4 : 1.6), `${nm}: further away in the stop than behind the car`, { far: f(far) });
    ok(r.nbad === 0 && r.tags > 0, `${nm}: names (at least one) only in the stop, right, in the picture, clear of each other and the menu`, { most: r.tags, bad: r.bad, n: r.nbad });
  } finally { ok(!errors.length, `${nm}: no page errors`, errors.slice(0, 3)); await ctx.close(); }
};
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await one(j); } catch (e) { ok(false, j.join(' '), String(e).slice(0, 300)); } } }));
// the race left in the middle of a stop (its replay so far, started again, the menu): the view let go, no names left, the menu's text uncut at every size
if (!ONLY || ONLY.includes('sakhir')) {
  const { page, errors, ctx } = await openGame(browser, srv.base, { rivals: 21, quality: 'low', fuel: 1, tyres: 1 }, { width: 844, height: 390 }, { touch: true });
  try {
    const into = () => page.evaluate(() => { const g = window.__game, P = g.race.player, Tk = g.race.track; if (g.screen === 'none') g.pause(); const e = document.querySelector('.screen.show'); if (e) e.style.display = 'none';
      for (let k = 0; k < 400 && g.phase !== 'racing'; k++) g.sim(0.1, true);
      for (let k = 0; k < 40000 && !P.inPit; k++) { if (!Tk.pitAt(P.q.s) && !P.pitWant) P.pitWant = true; g.sim(0.05, true); }
      for (let k = 0; k < 60; k++) { g.sim(1 / 60, false, 0, 0); BoksiPogled.before(g.race, 1 / 60, 1, true); } Render.frame(1 / 60, 1, P, 'chase', {}); BoksiPogled.after(g.race); if (e) e.style.display = '';
      return { on: !!window.__shot, names: [...document.querySelectorAll('#h-imena div')].filter(x => x.style.display !== 'none').length, menu: document.getElementById('h-stop').classList.contains('on') }; });
    const left = () => page.evaluate(() => ({ on: !!window.__shot, names: [...document.querySelectorAll('#h-imena div')].filter(x => x.style.display !== 'none').length }));
    await page.evaluate(() => { const f = Render.setShot; Render.setShot = (s) => { window.__shot = s; f(s); }; }); await startTrack(page, 'sakhir');
    const a = await into(); ok(a.on && a.menu, 'sakhir, a stop begun: the view and the menu on', a);
    for (const [w, h] of [[568, 320], [667, 375], [740, 360], [844, 390], [932, 430], [1000, 600], [1024, 768], [1280, 720], [1920, 1080], [360, 640]]) {
      await page.setViewportSize({ width: w, height: h });
      const m = await page.evaluate(() => { window.__game.hud(0.05); const s = document.getElementById('h-stop'), r = s.getBoundingClientRect(), mp = document.getElementById('h-map').getBoundingClientRect(), cut = [...s.querySelectorAll('.sp-head b, .sp-head em, .sp-lbl b, .sp-lbl span, .sp-tot b, .sp-tot small, button')].filter(e => e.scrollWidth - e.clientWidth > 1).map(e => e.textContent), low = [...s.querySelectorAll('button')].filter(b => b.getBoundingClientRect().height < 44).length;
        return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), map: mp.width ? Math.round(mp.bottom) : null, over: mp.width > 1 && r.left < mp.right - 1 && r.right > mp.left + 1 && r.top < mp.bottom - 1 && r.bottom > mp.top + 1, cut, low }; });
      ok(m.l >= 0 && m.t >= 0 && m.r <= w && m.b <= h && !m.over && !m.cut.length && !m.low, `the menu at ${w}x${h}: whole in the picture, not over the map, no text cut, buttons 44 px or more`, m);
    }
    await page.setViewportSize({ width: 844, height: 390 });
    for (const act of ['rp-here', 'restart', 'to-title']) {
      await page.evaluate((k) => document.querySelector(`#s-pause [data-act="${k}"]`).click(), act); await page.waitForTimeout(300);
      await page.evaluate(() => { const b = document.querySelector('#nk-vpr button[data-v="ne"]'); if (b) b.click(); }); await page.waitForFunction(() => !window.__shot, null, { timeout: 20000 }).catch(() => {});   // (keep the race's recording? no)
      const b = await left(); ok(!b.on && !b.names, `${act} in the middle of a stop: the view let go, no names left`, b);
      if (act === 'rp-here') await startTrack(page, 'sakhir');
      if (act !== 'to-title') { const c = await into(); ok(c.on, `another stop after ${act}: the view on`, c); }
    }
  } catch (e) { ok(false, 'leaving a stop', String(e).slice(0, 400)); } finally { ok(!errors.length, 'leaving a stop: no page errors', errors.slice(0, 3)); await ctx.close(); }
}
await browser.close(); await srv.close();
T.done();
