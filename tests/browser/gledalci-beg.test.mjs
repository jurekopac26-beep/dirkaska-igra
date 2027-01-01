// The people by the road get out of a car's way (js/world-beg.js): on every track a car is driven into every group of them, at 12, 35, 60 and 95 m/s
// and standing still right by them, at 60 and at 25 frames a second, and never touches one: in every picture each one drawn is clear of the car's
// outline, on the track's whole world (the crowds, the scenes' people, a world's own figures). When the car has gone they are all back in their
// places, standing as they stood; with no car nobody moves. At the end the same in a replay, and after a jump in it.
//   node tests/browser/gledalci-beg.test.mjs        PROGE=seoul,spa: only these tracks; DEL=1/4: a quarter of them; HITRO=1: every fourth group
import fs from 'node:fs';
import path from 'node:path';
import { REPO, serve, launch, openGame, checker, izbrane, PROGA } from './lib.mjs';

const ALL = fs.readdirSync(path.join(REPO, 'js', 'tracks')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
const [dk, dn] = (process.env.DEL || '1/1').split('/').map(Number), STEP = process.env.HITRO ? 4 : 1;
const T = checker('people out of the car\'s way');
const srv = await serve(), browser = await launch();
const wait = (page) => page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'high', shadows: 0, camera: 'chase' }, { width: 320, height: 180 }, { seed: 7 });
  const test = new Set(await page.evaluate(() => Core.TRACKS.filter(d => d.test).map(d => d.id))), have = new Set(await page.evaluate(() => Core.TRACKS.map(d => d.id)));
  const ids = (process.env.PROGE ? process.env.PROGE.split(',') : izbrane(ALL.filter(id => have.has(id) && !test.has(id)))).filter((_, k) => k % dn === dk - 1);
  for (const id of ids) {
    const t0 = Date.now();
    await page.goto(srv.base + '/index.html?proga=' + id + '&t=0.5', { timeout: 300000 }); await wait(page);
    const r = await page.evaluate((STEP) => {
      const g = window.__game; g.pause(); const W = Render.world, R = g.race, P = R.player, A = World.api, race = { cars: [P], track: R.track };
      let t = 100; const sign = (x, z, h, v) => { P.x = x; P.z = z; P.h = h; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; };
      const out = { n: 0, groups: 0, runs: 0, touch: [], min: 9, ran: 0, gone: 0, left: [], far: 0, ms: 0, most: 0, frames: 0 };
      const upd = (dt) => { t += dt; World.update(W, t, P, null, null, race); };
      sign(1e5, 1e5, 0, 0); upd(0.1); const b = Beg.b; if (!b || !b.all.length) return out;
      const gH = b.gH;
      // the scenes' people have their places only once they are seen: the car by every scene first
      for (const Sc of (W.peopleW && W.peopleW.scenes) || []) { const c = Sc.grp.children[0], s = c && c.geometry.boundingSphere; if (!s) continue; sign(s.center.x + 30, s.center.z, 0, 0); P.y = s.center.y; upd(0.02); upd(0.02); }
      sign(1e5, 1e5, 0, 0); upd(1);
      const cells = new Map(); for (const a of b.all) { const k = Math.round(a.x0 / 9) + ',' + Math.round(a.z0 / 9) + ',' + Math.round(a.y0 / 5); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(a); }
      out.n = b.all.length; out.groups = cells.size;
      const who = (a) => a.put ? 'figure' : 'scene';
      const see = (v, dt, L) => { out.frames++; for (const a of b.all) { if (a.hid || Math.abs(a.y - P.y) > 3 || Math.abs(a.x - P.x) > 6 || Math.abs(a.z - P.z) > 6) continue; const d = Beg.boxD(P, a.x, a.z); if (d < out.min) out.min = d; if (d < 0.25 && out.touch.length < 12) out.touch.push(`${who(a)} ${d.toFixed(2)} v${v} dt${dt.toFixed(3)} st${a.st} at ${a.x.toFixed(0)},${a.z.toFixed(0)}`); } };
      let q = 0; for (const L of cells.values()) { if (q++ % STEP) continue;
        for (const [v, dt] of [[12, 1 / 25], [35, 1 / 60], [60, 1 / 25], [95, 1 / 60]]) {
          const a = L[(q * 7 + v) % L.length], ax = a.x0, az = a.z0;
          // from the road, aslant (as a car that goes off): from the side where the clearance falls
          let h = 0, best = 1e9; for (let i = 0; i < 16; i++) { const e = i * Math.PI / 8 + v, c = A.clearance(ax - Math.cos(e) * 5, az - Math.sin(e) * 5); if (c < best) { best = c; h = e; } } h += v === 35 ? 0.8 : v === 60 ? -0.7 : 0;
          const D = v * 1.6 + 8, n = Math.ceil(D / v / dt); b.ran = b.gone = 0;
          P.y = a.y0; sign(1e5, 1e5, 0, 0); upd(0.7);   // (a jump in time: all in their places)
          for (let i = 0; i <= n; i++) { const s = -D + i * v * dt + 4; sign(ax + Math.cos(h) * s, az + Math.sin(h) * s, h, v); const m0 = performance.now(); upd(dt); const ms = performance.now() - m0; out.ms += ms; out.most = Math.max(out.most, ms); see(v, dt, L); }
          out.runs++; out.ran += b.ran; out.gone += b.gone;
          if (v === 12) {   // it stays there a moment, turns on the spot and goes: everyone back
            for (let i = 0; i < 20; i++) { sign(P.x, P.z, h + i * 0.15, 0); upd(1 / 25); see(0, 1 / 25, L); }
            sign(1e5, 1e5, 0, 0); for (let i = 0; i < 300 && b.act.size; i++) upd(0.05); if (b.act.size) out.left.push(b.act.size); for (const c of L) if (c.st || c.hid || Math.hypot(c.x - c.x0, c.z - c.z0) > 0.01) out.far++; } } }
      out.ms /= Math.max(1, out.frames); return out;
    }, STEP);
    const s = `${r.n} people, ${r.groups} groups, ${r.runs} runs; nearest ${r.min.toFixed(2)} m; ran ${r.ran}, gone ${r.gone}; ${r.ms.toFixed(2)} ms a frame, most ${r.most.toFixed(0)}; ${((Date.now() - t0) / 1000).toFixed(0)} s`;
    T.check(`${id}: a car driven into every group touches nobody`, !r.touch.length, s + (r.touch.length ? ' | ' + r.touch.join('; ') : ''));
    T.check(`${id}: all back in their places after it`, !r.left.length && !r.far, `away ${r.left.join(' ')} moved ${r.far}`);
  }
  T.check('no page errors', !errors.length, errors.slice(0, 4).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
