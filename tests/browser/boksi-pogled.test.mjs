// Boksi: the trial view of the pit stop (js/boksi-pogled.js, ?boksi=A, B or C): from the takeover to the hand-back the camera never looks back
// against the car's way, never stands still, never jumps, stays above the ground and ends where the camera behind the car is; names only over
// rivals, inside the picture, clear of each other and of the stop's menu; without ?boksi nothing of it.
//   node tests/browser/boksi-pogled.test.mjs      (BOKSI_ONLY=sakhir,spa: only those circuits)
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the trial view of the pit stop (?boksi)');
const srv = await serve(), browser = await launch();
const ok = (c, name, d) => T.check(name, c, d == null ? '' : JSON.stringify(d));
const ONLY = process.env.BOKSI_ONLY ? process.env.BOKSI_ONLY.split(',') : null;
const RUN = ([id, back]) => {
  const g = window.__game, P = g.race.player, Tk = g.race.track, C = Render.camera; g.pause(); const e = document.querySelector('.screen.show'); if (e) e.style.display = 'none';
  Render.scene.visible = false; BoksiPogled.id = id; Render.cam.userBack = back;
  for (const c of g.race.cars) if (!c.isPlayer && c.st && c.st.at) { c.st.at = []; c.st.win = []; }
  for (let k = 0; k < 400 && g.phase !== 'racing'; k++) g.sim(0.1, true);
  for (let k = 0; k < 40000; k++) { if (!P.inPit && !Tk.pitAt(P.q.s) && !P.pitWant) P.pitWant = true; if (P.pitWant && Tk.pitAt(P.q.s + 60) && !Tk.pitAt(P.q.s)) break; g.sim(0.05, true); }
  const L = []; let tA = null, ok = false, n = 0, tags = 0, bad = [];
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
      const v = vis(), R = v.map(x => x.getBoundingClientRect()), st = document.getElementById('h-stop'), s = st.classList.contains('on') ? st.getBoundingClientRect() : null, hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      tags = Math.max(tags, v.length); if (!on && v.length) bad.push('outside the stop');
      v.forEach((x, i) => { const w = x.lastChild.textContent, c = g.race.cars.find(c => !c.isPlayer && c.name === w); if (!c || x.firstChild.textContent !== c.pos + '.') bad.push('name ' + x.textContent);
        if (R[i].left < 0 || R[i].top < 0 || R[i].right > innerWidth || R[i].bottom > innerHeight) bad.push('out ' + w); if (s && hit(R[i], s)) bad.push('menu ' + w); for (let j = 0; j < i; j++) if (hit(R[i], R[j])) bad.push('over ' + w); });
    }
    if (tA != null && !on && ok && ++n > 20) break;
  }
  Render.scene.visible = true; return { L, tags, bad: bad.slice(0, 6), nbad: bad.length };
};
const jobs = [];
for (const [track, vars] of [['sakhir', ['A', 'B', 'C']], ['spa', ['B']], ['bathurst', ['C']], ['buriram', ['C']]]) if (!ONLY || ONLY.includes(track)) for (const v of vars) jobs.push([track, v, 844, 390]);
if (!ONLY || ONLY.includes('sakhir')) jobs.push(['sakhir', 'B', 1600, 900], ['sakhir', 'B', 390, 844], ['sakhir', null, 844, 390]);
const one = async ([track, v, w, h]) => {
  const nm = `${track} ${v || 'without'} ${w}x${h}`, { page, errors, ctx } = await openGame(browser, srv.base, { rivals: 21, quality: 'low', fuel: 1, tyres: 1 }, { width: w, height: h }, { touch: w < 1000 });
  try {
    await startTrack(page, track); const r = await page.evaluate(RUN, [v, w < h ? 10 : 0]), a = r.L.findIndex(o => o.on), z = r.L.findLastIndex(o => o.on), S = r.L.slice(a, z + 1);
    ok(a >= 0 && S.length > 100 && z < r.L.length - 1, `${nm}: a whole stop, from the takeover to the hand-back`, { a, n: S.length });
    if (!v) { ok(r.tags === 0, `${nm}: no names`, { tags: r.tags }); return; }
    // the camera against the car, frame to frame (relative: the car's own way taken off)
    let still = 0, jump = 0, jt = 0, turn = 0, tt = 0;
    for (let i = Math.max(1, a); i < r.L.length; i++) { const p = r.L[i - 1], q = r.L[i], mv = Math.hypot(...q.p.map((x, k) => x - p.p[k])), rel = Math.hypot(q.p[0] - p.p[0] - q.c[0] + p.c[0], q.p[1] - p.p[1], q.p[2] - p.p[2] - q.c[1] + p.c[1]), an = Math.acos(Math.min(1, q.d[0] * p.d[0] + q.d[1] * p.d[1] + q.d[2] * p.d[2]));
      if (i <= z && mv + an * 10 < 0.005) still++; if (rel > jump) { jump = rel; jt = q.t; } if (an > turn) { turn = an; tt = q.t; } }
    const f = (x) => +x.toFixed(3);
    ok(Math.min(...S.map(o => o.vd)) >= 0, `${nm}: never looking back`, { min: f(Math.min(...S.map(o => o.vd))) });
    ok(still === 0, `${nm}: never still`, { still, of: S.length });
    ok(jump < 2.5 && turn < 0.12, `${nm}: no jump (a frame of 0.05 s: under 2.5 m against the car, under 0.12 rad), the hand-back too`, { jump: f(jump), at: f(jt), turn: f(turn), tt: f(tt), end: f(Math.hypot(...r.L[z + 1].p.map((x, k) => x - r.L[z].p[k]))), hb: f(r.L[z].t) });
    ok(Math.min(...S.map(o => o.h)) > 5, `${nm}: well above the car`, { min: f(Math.min(...S.map(o => o.h))) });
    ok(r.nbad === 0, `${nm}: names only in the stop, right, in the picture, clear of each other and the menu`, { most: r.tags, bad: r.bad, n: r.nbad });
  } finally { ok(!errors.length, `${nm}: no page errors`, errors.slice(0, 3)); await ctx.close(); }
};
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await one(j); } catch (e) { ok(false, j.join(' '), String(e).slice(0, 300)); } } }));
await browser.close(); await srv.close();
T.done();
