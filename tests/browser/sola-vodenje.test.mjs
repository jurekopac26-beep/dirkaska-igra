// Šola vožnje T6 (vodenje) in the game: the drive through the school started from its card; on the autopilot the rings on the ground go
// out as the car drives in and the next lights at once (the car does not stop: its speed at the switch), one lit at a time; at most 4
// arrows, only ahead; the HUD's state (ctx.state.vodenje) moves through the tasks; the guidance's meshes: 6 at most, no textures.
//   node tests/browser/sola-vodenje.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('sola-vodenje');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', line: 0, autoGas: 0 }, { width: 390, height: 844 });
  await page.evaluate(() => window.__game.onAction('to-school'));
  await page.evaluate(() => window.__game.onAction('sola-go', document.querySelector('[data-act="sola-go"]')));
  await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track.def.id === 'sola' && g.phase === 'intro'; }, null, { timeout: 90000 });
  const st0 = await page.evaluate(() => { const s = Sola.ctx.state.vodenje; return { naloga: s.naloga, n: s.n, ime: s.ime, cilj: !!s.cilj, navodilo: s.navodilo }; });
  T.check('the intro: task 1 of 8, its ring lit, its instruction', st0.naloga === 1 && st0.n === 8 && st0.cilj && !!st0.navodilo, JSON.stringify(st0));
  // the autopilot in steps of 0.1 s of game time: each step the HUD's state, the arrows, the speed (run(sec) carries on where it stopped)
  await page.evaluate(() => {
    const out = window.__vt = { arrows: 0, behind: 0, multi: 0, switches: 0, noTarget: 0, slow: 0, tasks: [], speedAt: [], missed: [], t: 0 };
    let loc = Sola.ctx.state.vodenje.lokacija, key = null;
    window.__vtRun = (sec) => {
      const g = window.__game, V = window.SolaVodenje;
      for (let i = 0; i < sec * 10 && g.race && !Sola.ctx.state.vodenje.konec && g.phase !== 'done'; i++) {
        const before = g.race.player.speed, c0 = Sola.ctx.state.vodenje.cilj;
        g.sim(0.1, true); out.t = +(out.t + 0.1).toFixed(1);
        const s = Sola.ctx.state.vodenje, w = V._view();
        out.arrows = Math.max(out.arrows, w.arr.length); if (w.arr.some(a => a < V.s())) out.behind++; if (w.lit > 1) out.multi++;
        if (!out.tasks.includes(s.naloga)) out.tasks.push(s.naloga);
        const k = s.cilj && s.cilj.x + ',' + s.cilj.z;
        if (s.lokacija > loc) { out.switches++; if (!s.cilj && !s.konec && s.naloga < 8) out.noTarget++; out.speedAt.push([+before.toFixed(1), +g.race.player.speed.toFixed(1)]); if (g.race.player.speed < before - 3) out.slow++; }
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
  T.check('rings reached on the autopilot, each lighting the next at once (never a step with no target)', R.switches >= 5 && R.noTarget === 0, R.switches + ' rings, ' + R.noTarget + ' without a target, in ' + R.t + ' s; missed at ' + R.missed.join());
  T.check('no stop at a ring: the speed through the switch (no drop over 3 m/s)', R.slow === 0, JSON.stringify(R.speedAt.slice(0, 8)));
  T.check('one lit ring at a time; at most 4 arrows, never behind the car', R.multi === 0 && R.arrows <= 4 && R.arrows >= 1 && R.behind === 0, 'max ' + R.arrows + ' arrows');
  T.check('the HUD\'s task moves on (at least tasks 1 → 5)', [1, 2, 3, 4, 5].every(n => R.tasks.includes(n)), R.tasks.join() + ' · ' + R.final.tocke + ' pts, done ' + R.final.opravljene);
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
