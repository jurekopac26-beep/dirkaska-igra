// Boksi: the view of the pit stop (js/boksi-pogled.js): from the takeover to the hand-back the camera never looks back against the car's way,
// never stands still, never jumps, goes up and away and ends where the camera behind the car is; names only over rivals, inside the picture,
// clear of each other and of the stop's menu; the menu large on its side and on a computer; the race left in the middle of a stop: nothing of it left.
//   node tests/browser/boksi-pogled.test.mjs      (BOKSI_ONLY=sakhir,spa: only those circuits; BOKSI_SEME=<n>: another race)
// (each race repeatable: the game's test mode, ?proga=…&t=1&seme=, as in pitreplay.test.mjs: from the menu it was another race each run, the car
// now and then stuck on the way in, knocked round by a rival or out of the lane 0.5 s after the line, and the view with it)
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the view of the pit stop');
const srv = await serve(), browser = await launch();
const ok = (c, name, d) => T.check(name, c, d == null ? '' : JSON.stringify(d));
const ONLY = process.env.BOKSI_ONLY ? process.env.BOKSI_ONLY.split(',') : null;
const SEME = +process.env.BOKSI_SEME || 7;
const RUN = ([back]) => {
  const g = window.__game, P = g.race.player, Tk = g.race.track, C = Render.camera; g.pause(); const e = document.querySelector('.screen.show'); if (e) e.style.display = 'none';
  Render.scene.visible = false; Render.cam.userBack = back;
  for (const c of g.race.cars) if (!c.isPlayer && c.st && c.st.at) { c.st.at = []; c.st.win = []; }
  for (let k = 0; k < 400 && g.phase !== 'racing'; k++) g.sim(0.1, true);
  for (let k = 0; k < 40000; k++) { if (!P.inPit && !Tk.pitAt(P.q.s) && !P.pitWant) P.pitWant = true; if (P.pitWant && Tk.pitAt(P.q.s + 60) && !Tk.pitAt(P.q.s)) break; g.sim(0.05, true); }   // (to 60 m before the way in)
  const L = []; let tA = null, ok = false, n = 0, tags = 0, bad = [], menu = null;
  const TV = new THREE.Vector3(), tail = (P, C) => TV.set(P.x - Math.cos(P.h) * P.tl.back, P.y || 0, P.z - Math.sin(P.h) * P.tl.back).project(C).y;
  const vis = () => [...document.querySelectorAll('#h-imena div')].filter(x => x.style.display !== 'none');
  // how many of 5 points of the car are behind something (a roof over the boxes), 0 to 5
  const RC = new THREE.Raycaster(), hidden = () => { let h = 0; const A = Math.cos(P.h), B = Math.sin(P.h);
    for (const [dy, dl, dw] of [[0.9, 0, 0], [0.7, 1.8, 0], [0.7, -1.8, 0], [0.7, 0, 0.8], [0.7, 0, -0.8]]) { const v = new THREE.Vector3(P.x + A * dl - B * dw, (P.y || 0) + dy, P.z + B * dl + A * dw).sub(C.position), l = v.length(); RC.set(C.position, v.normalize()); RC.near = 1; RC.far = l - 1.4; RC.camera = C; if (RC.intersectObject(Render.world.root, true).some(x => x.object.visible && !x.object.isPoints)) h++; }
    return h; }; const hid = [];
  for (let k = 0; k < 7200; k++) {
    if (tA == null && !P.inPit) g.sim(1 / 60, true); else g.sim(1 / 60, false, 0, 0);
    if (P.inPit && tA == null) tA = g.race.time;
    if (!ok && tA != null && g.race.time - tA >= 2.5) { ok = true; document.querySelector('#h-stop .sp-ok').click(); }
    if (k % 3) continue;
    BoksiPogled.before(g.race, 0.05, 1, true); Render.frame(0.05, 1, P, 'chase', {}); BoksiPogled.after(g.race); C.updateMatrixWorld();
    const m = C.matrixWorld.elements, vl = Math.hypot(m[8], m[10]) || 1, on = P.inPit && P.pitApT != null;
    L.push({ t: tA == null ? -1 : g.race.time - tA, on, p: [C.position.x, C.position.y, C.position.z], d: [-m[8], -m[9], -m[10]], c: [P.x, P.z], ch: P.h, h: C.position.y - (P.y || 0), fog: [Render.scene.fog.near, Render.scene.fog.far], tail: P.tl ? tail(P, C) : 0, vd: -(m[8] * Math.cos(P.h) + m[10] * Math.sin(P.h)) / vl });
    if (P.pitState === 'repair' && k % 90 === 0 && hid.length < 6) hid.push(hidden());
    if (k % 30 === 0) {
      const v = vis(), R = v.map(x => x.getBoundingClientRect()), st = document.getElementById('h-stop'), s = st.classList.contains('on') ? st.getBoundingClientRect() : null; if (s) menu = { l: s.left, t: s.top, r: s.right, b: s.bottom, w: s.width }; const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      tags = Math.max(tags, v.length); if (!on && v.length) bad.push('outside the stop');
      v.forEach((x, i) => { const w = x.lastChild.textContent, c = g.race.cars.find(c => !c.isPlayer && c.name === w); if (!c || x.firstChild.textContent !== c.pos + '.') bad.push('name ' + x.textContent);
        if (R[i].left < 0 || R[i].top < 0 || R[i].right > innerWidth || R[i].bottom > innerHeight) bad.push('out ' + w); if (s && hit(R[i], s)) bad.push('menu ' + w); for (let j = 0; j < i; j++) if (hit(R[i], R[j])) bad.push('over ' + w); });
    }
    if (tA != null && !on && ok && ++n > 20) break;
  }
  Render.scene.visible = true; return { end: { phase: g.phase, finished: P.finished, lap: P.lap, s: P.q.s, d: P.q.d, sp: P.speed, inPit: P.inPit, want: P.pitWant, time: g.race.time, tA }, hid, L, tags, menu, bad: bad.slice(0, 6), nbad: bad.length };
};
// (the fifth value: a race of its own. Aguascalientes: in race 7 a rival runs into the player's car as it brakes for the way in and spins it
// round (1. 1. 2027, a field of other cars), so there is no stop to look at; the view is what this test measures, not the racing)
const jobs = [];
for (const j of [['sakhir', 844, 390], ['sakhir', 1600, 900], ['sakhir', 390, 844], ['spa', 844, 390], ['bathurst', 844, 390], ['buriram', 844, 390], ['rbring', 844, 390], ['riohondo', 844, 390], ['riohondo', 390, 844], ['aguascalientes', 844, 390, null, 5], ['montreal', 390, 844], ['sakhir', 844, 390, 'cisterna']]) if (!ONLY || ONLY.includes(j[0])) jobs.push(j);
const one = async ([track, w, h, car, own]) => {
  const SD = +process.env.BOKSI_SEME || own || SEME, nm = `${track} ${w}x${h}${car ? ' ' + car : ''}`, { page, errors, ctx } = await openGame(browser, `${srv.base}/index.html?proga=${track}&t=1&seme=${SD}${car ? '&avto=' + car : ''}`, { rivals: 21, quality: 'low', fuel: 1, tyres: 1 }, { width: w, height: h }, { touch: w < 1000, seed: SD });
  try {
    await page.waitForFunction(() => window.__game.quick && window.__game.quick.done && (window.__game.pause(), true), null, { timeout: 240000 });
    if (car) ok(await page.evaluate(() => window.__game.race.player.m.id) === car, `${nm}: the car asked for`);
    const r = await page.evaluate(RUN, [w < h ? 10 : 0]), a = r.L.findIndex(o => o.on), z = r.L.findLastIndex(o => o.on), S = r.L.slice(a, z + 1);
    ok(a >= 0 && S.length > 100 && z < r.L.length - 1, `${nm}: a whole stop, from the takeover to the hand-back`, { a, n: S.length, ...(a < 0 ? r.end : {}) }); if (a < 0) return;
    // the camera against the car, frame to frame (relative: the car's own way taken off)
    let still = 0, was = false, jump = 0, jt = 0, turn = 0, tt = 0, tc = 0; const J = [];
    for (let i = Math.max(1, a); i < r.L.length; i++) { const p = r.L[i - 1], q = r.L[i], mv = Math.hypot(...q.p.map((x, k) => x - p.p[k])), rel = Math.hypot(q.p[0] - p.p[0] - q.c[0] + p.c[0], q.p[1] - p.p[1], q.p[2] - p.p[2] - q.c[1] + p.c[1]), an = Math.acos(Math.min(1, q.d[0] * p.d[0] + q.d[1] * p.d[1] + q.d[2] * p.d[2]));
      const st = i <= z && mv + an * 10 < 0.005; if (st && was) still++; was = st; J.push(rel); if (rel > jump) { jump = rel; jt = q.t; } if (an > turn) { turn = an; tt = q.t; tc = q.ch - p.ch; } }
    const f = (x) => +x.toFixed(3);
    ok(Math.min(...S.map(o => o.vd)) >= 0, `${nm}: never looking back`, { min: f(Math.min(...S.map(o => o.vd))) });
    ok(still === 0, `${nm}: never still (two frames of 0.05 s in a row; one is the sway turning round)`, { still, of: S.length });
    ok(jump < (car ? 4.5 : 2.5) && turn < 0.12, `${nm}: no jump (a frame of 0.05 s: under ${car ? 4.5 : 2.5} m against the car, under 0.12 rad), the hand-back too`, { jump: f(jump), at: f(jt), turn: f(turn), tt: f(tt), car: f(tc), end: f(Math.hypot(...r.L[z + 1].p.map((x, k) => x - r.L[z].p[k]))), hb: f(r.L[z].t) });
    // a hitch: one frame far quicker than both its neighbours (the time to the hand-back is an estimate and may step, the view not)
    // (a truck swings its whole length into the box, the view with it: 4.5 m, and no hitch)
    let hi = 0, ht = 0; for (let i = 1; i < J.length - 1; i++) { const v = J[i] - Math.max(J[i - 1], J[i + 1]); if (v > hi) { hi = v; ht = r.L[Math.max(1, a) + i].t; } }
    ok(hi < 0.8, `${nm}: no hitch (one frame under 0.8 m quicker than its neighbours)`, { hitch: f(hi), at: f(ht) });
    // the haze as for a camera behind the car this far off: always a number, no step at the takeover or the hand-back
    let fs = 0; for (let i = Math.max(1, a); i < r.L.length; i++) fs = Math.max(fs, Math.abs(r.L[i].fog[1] - r.L[i - 1].fog[1]) / r.L[i - 1].fog[1]);
    ok(S.every(o => o.fog.every(Number.isFinite) && o.fog[1] > o.fog[0]) && fs < 0.1, `${nm}: the haze a number all the stop, no step in it`, { step: f(fs), first: S[0].fog, most: f(Math.max(...S.map(o => o.fog[1]))) });
    if (car) ok(Math.min(...S.map(o => o.tail)) > -1, `${nm}: the semi-trailer's tail in the picture`, { min: f(Math.min(...S.map(o => o.tail))) });
    ok(Math.min(...S.map(o => o.h)) > 5, `${nm}: well above the car`, { min: f(Math.min(...S.map(o => o.h))) });
    if (!car) ok(r.hid.length > 0 && Math.max(...r.hid) <= 2, `${nm}: the car seen in its box, not under a roof`, r.hid);   // (the tanker drives past its box at Sakhir, no work done on it: Core, not the view)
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
    for (const act of ['rp-here', 'restart', 'to-title', 'to-online']) {   // (to-online: as when a race with a friend is left, leaveRace)
      if (act === 'to-online') { await startTrack(page, 'sakhir'); const c = await into(); ok(c.on, 'another stop after to-title: the view on', c); }
      await page.evaluate((k) => document.querySelector(`${k === 'to-online' ? '' : '#s-pause '}[data-act="${k}"]`).click(), act); await page.waitForTimeout(300);
      await page.evaluate(() => { const b = document.querySelector('#nk-vpr button[data-v="ne"]'); if (b) b.click(); }); await page.waitForFunction(() => !window.__shot, null, { timeout: 20000 }).catch(() => {});   // (keep the race's recording? no)
      const b = await left(); ok(!b.on && !b.names, `${act} in the middle of a stop: the view let go, no names left`, b);
      if (act === 'rp-here') await startTrack(page, 'sakhir');
      if (act === 'rp-here' || act === 'restart') { const c = await into(); ok(c.on, `another stop after ${act}: the view on`, c); }
    }
  } catch (e) { ok(false, 'leaving a stop', String(e).slice(0, 400)); } finally { ok(!errors.length, 'leaving a stop: no page errors', errors.slice(0, 3)); await ctx.close(); }
}
// the race over in the middle of a stop, in the game's own loop (not stepped: game.js says when the view may be on): eased back behind the car, no
// jump (it was 56 m in one picture), and the view let go before the results
if (!ONLY || ONLY.includes('sakhir')) {
  const { page, errors, ctx } = await openGame(browser, `${srv.base}/index.html?proga=sakhir&t=1&seme=${SEME}`, { rivals: 5, quality: 'low', fuel: 1, tyres: 1 }, { width: 640, height: 360 }, { touch: true, seed: SEME });
  try {
    await page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 240000 });
    const r = await page.evaluate(async () => {
      const g = window.__game, P = g.race.player, Tk = g.race.track, C = Render.camera; g.pause(); Render.scene.visible = false;
      for (let k = 0; k < 400 && g.phase !== 'racing'; k++) g.sim(0.1, true);
      for (let k = 0; k < 40000 && !(P.inPit && P.pitApT != null); k++) { if (!P.inPit && !Tk.pitAt(P.q.s) && !P.pitWant) P.pitWant = true; g.sim(1 / 60, true); }
      document.querySelector('#s-pause [data-act="resume"]').click();
      const L = []; let t = 0, tF = null;   // (t: on the race's clock, a slow machine's pictures are far apart on the real one)
      await new Promise(res => { const f = () => { t++; const p = C.position; L.push({ f: g.phase, t: g.race.time, p: [p.x - P.x, p.y, p.z - P.z], shot: !!Render.cam.shot });
        if (tF == null && g.race.time - P.pitApT > 5) { tF = g.race.time; P.finished = true; P.finishPos = 3; P.finishTime = g.race.time; }
        const more = tF == null || g.phase === 'racing' || (g.phase === 'finish' && Render.cam.shot);
        if (more && t < 20000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
      return L; });
    const F = r.findIndex(o => o.f === 'finish'); let jump = 0, back = 0;
    for (let i = Math.max(1, F); F > 0 && i < r.length; i++) { const d = Math.hypot(...r[i].p.map((x, k) => x - r[i - 1].p[k])); if (d > jump) jump = d; back += d; }
    ok(F > 0 && r[F - 1].shot, 'sakhir, the race over in the middle of a stop: the view on till then', { F, n: r.length });
    ok(F > 0 && r[r.length - 1].f === 'finish' && !r[r.length - 1].shot && jump < 0.25 * back, 'sakhir, the race over in the middle of a stop: eased back behind the car, no jump, let go before the results', { jump: +jump.toFixed(2), of: +back.toFixed(1), pictures: r.length - F });
  } catch (e) { ok(false, 'the race over in the middle of a stop', String(e).slice(0, 400)); } finally { await ctx.close(); }
}
await browser.close(); await srv.close();
T.done();
