// Šola vožnje T6 (vodenje) in the game: the drive through the school started from its card. On the parking lot a learner's driver at
// ~25 km/h steers for the lit ring (SolaVodenje.cilj()) when it is near ahead, else along the path's middle; the rings go out as the car
// drives in and the next lights at once (the car does not stop: its speed at the switch), one lit at a time; past the lot the autopilot
// (its racing line at race speed). At most 4 arrows, only ahead; the HUD's state (ctx.state.vodenje) has the one task »Do cilja« whose
// rings are never lost (js/sola/do-cilja.js; its whole drive: sola-vozila.test.mjs); the guidance's meshes: 6 at most, no textures.
//   node tests/browser/sola-vodenje.test.mjs
import { serve, launch, openGame, checker, PROGA } from './lib.mjs';

const T = checker('sola-vodenje');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: PROGA, line: 0, autoGas: 0 }, { width: 390, height: 844 });
  await page.evaluate(() => window.__game.onAction('to-school'));
  await page.evaluate(() => window.__game.onAction('sola-go', document.querySelector('[data-act="sola-go"]')));
  await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track.def.id === 'sola' && ['intro', 'lights'].includes(g.phase); }, null, { timeout: 90000 });
  const st0 = await page.evaluate(() => { const s = Sola.ctx.state.vodenje; return { naloga: s.naloga, n: s.n, ime: s.ime, cilj: !!s.cilj, navodilo: s.navodilo }; });
  // (the user's wish, 25. 12.: one task alone, the rings to the end of the path, js/sola/do-cilja.js; no instruction, the rings show the way)
  T.check('the intro: the one task »Do cilja«, its first ring lit, no instruction', st0.naloga === 1 && st0.n === 1 && st0.ime === 'Do cilja' && st0.cilj && !st0.navodilo, JSON.stringify(st0));
  // steps of 0.1 s of game time: each step the HUD's state, the arrows, the speed (run(sec) carries on where it stopped). The
  // parking lot (s < 345): our own driver at ~25 km/h for the lit ring or the path's middle 8 m ahead; then the autopilot
  await page.evaluate(() => {
    const out = window.__vt = { arrows: 0, behind: 0, multi: 0, switches: 0, noTarget: 0, slow: 0, slowAt: [], bumps: 0, tasks: [], speedAt: [], missed: [], t: 0, lot: 0 };
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v) => Math.max(-1, Math.min(1, v));
    const learner = (g, V) => {
      const P = g.race.player, T = g.race.track, s = V.s(), r = V.cilj();
      let tx, tz;
      if (r && r.s - s < 30 && r.s - s > -15) { tx = r.x; tz = r.z; }
      else { const f = ((s + 8) % T.len + T.len) % T.len / T.ds, i = Math.min(T.N - 1, Math.floor(f)); tx = T.px[i]; tz = T.pz[i]; }
      const steer = clamp(2 * wrap(Math.atan2(tz - P.z, tx - P.x) - P.h)), v = P.speed, grid = g.phase === 'intro' || g.phase === 'lights';
      return [steer, grid ? 0 : v < 6.5 ? 0.5 : v < 7.5 ? 0.15 : 0, v > 9 ? 0.4 : 0];
    };
    let loc = Sola.ctx.state.vodenje.lokacija, key = null;
    window.__vtRun = (sec) => {
      const g = window.__game, V = window.SolaVodenje;
      for (let i = 0; i < sec * 10 && g.race && !Sola.ctx.state.vodenje.konec && g.phase !== 'done'; i++) {
        const before = g.race.player.speed, c0 = Sola.ctx.state.vodenje.cilj;
        if (V.s() < 345) { g.sim(0.1, false, ...learner(g, V)); out.lot = Sola.ctx.state.vodenje.lokacija; }
        else g.sim(0.1, true);
        out.t = +(out.t + 0.1).toFixed(1);
        const s = Sola.ctx.state.vodenje, w = V._view();
        out.arrows = Math.max(out.arrows, w.arr.length); if (w.arr.some(a => a < V.s())) out.behind++; if (w.lit > 1) out.multi++;
        if (!out.tasks.includes(s.naloga)) out.tasks.push(s.naloga);
        const k = s.cilj && s.cilj.x + ',' + s.cilj.z;
        if (s.lokacija > loc) { out.switches++; if (!s.cilj && !s.konec && s.naloga < 8) out.noTarget++; const P = g.race.player, ts = Sola.ctx.state['tekmeci-steza'], grid = !!P.locked || !!(ts && /intro|lights/.test(ts.phase));   // (a race's start: T10 puts the car on its grid slot, locked and stopped for the lights; not a stop at a ring)
          out.speedAt.push([+before.toFixed(1), +P.speed.toFixed(1)].concat(grid ? ['mreža'] : [])); if (P.speed < before - 3 && !grid) { const d = Math.min(99, ...SolaVozila.promet().map(q => { const c = Math.cos(q.h), n = Math.sin(q.h), x = P.x - q.x, z = P.z - q.z; return Math.hypot(Math.max(0, Math.abs(c * x + n * z) - q.len / 2), Math.max(0, Math.abs(c * z - n * x) - q.wid / 2)); }));   // (the town's traffic, 25. 12.: the racing autopilot cuts into the oncoming lane there; a bump into a vehicle is not a stop at a ring)
            if (d < 2.6) out.bumps++; else { out.slow++; out.slowAt.push([Math.round(V.s()), +before.toFixed(1), +P.speed.toFixed(1), +d.toFixed(1)]); } } }
        else if (key && k !== key && c0) out.missed.push(Math.round(V.s()));
        loc = s.lokacija; key = k;
      }
      return Object.assign({}, out, { final: Object.assign({}, Sola.ctx.state.vodenje, { opravljene: Sola.ctx.state.vodenje.opravljene.length }) });
    };
  });
  await page.evaluate(() => window.__vtRun(16));
  await page.waitForTimeout(500);
  const geo = await page.evaluate(() => {
    let grp = null; Render.scene.traverse(o => { if (o.name === 'sola-vodenje') grp = o; });
    if (!grp) return null;
    const m = []; grp.traverse(o => { if (o.isMesh) m.push(o); });
    const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    return { meshes: m.length, drawn: m.filter(o => vis(o) && (!o.isInstancedMesh || o.count > 0)).length, tex: m.some(o => o.material.map), arrows: m.find(o => o.name === 'vodenje-puscice').count, info: Sola.info() };
  });
  T.check('the guidance\'s meshes mid-drive: 6, at most 6 drawn, no textures, at most 4 arrows drawn', geo && geo.meshes === 6 && geo.drawn <= 6 && !geo.tex && geo.arrows <= 4, JSON.stringify(geo));
  const R = await page.evaluate(() => window.__vtRun(90));
  T.check('rings reached at ~25 km/h on the parking lot (at least 5), each lighting the next at once (never a step with no target)', R.lot >= 5 && R.switches >= 5 && R.noTarget === 0, R.lot + ' on the lot, ' + R.switches + ' rings in all, ' + R.noTarget + ' without a target, in ' + R.t + ' s; missed at ' + R.missed.join());
  T.check('no stop at a ring: the speed through the switch (no drop over 3 m/s; a race\'s grid start aside)', R.slow === 0, R.slowAt.length ? 'slowed at ' + JSON.stringify(R.slowAt) : R.bumps + ' bumps into the traffic at a ring; ' + JSON.stringify(R.speedAt.slice(0, 8)));
  T.check('one lit ring at a time; at most 4 arrows, never behind the car', R.multi === 0 && R.arrows <= 4 && R.arrows >= 1 && R.behind === 0, 'max ' + R.arrows + ' arrows');
  T.check('one task all the way; no ring is ever lost: each lit one stays lit until it is driven through', R.tasks.join() === '1' && R.missed.length === 0 && R.switches >= 20, R.tasks.join() + ' · ' + R.final.tocke + ' pts, done ' + R.final.opravljene);
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
