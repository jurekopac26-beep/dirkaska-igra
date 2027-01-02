// The people by the road get out of a car's way (js/world-beg.js): on every track a car is driven into every group of them, at 12, 35, 60 and 95 m/s
// (35 and 95 at the height the game gives a car there, 60 falling on them from above) and standing still right by them, at 60 and at 25 frames a second, and never touches one: in every picture each one drawn is clear of the car's
// outline, on the track's whole world (the crowds, the scenes' people, a world's own figures). When the car has gone they are all back in their
// places, standing as they stood; with the car far away nobody moves. On the first track with people the same in a real recording: the player's car
// is driven off the road through groups of them in the race, then the replay plays it, jumps about in it, stands still and plays at double speed.
//   node tests/browser/gledalci-beg.test.mjs        about 12 groups a track, spread over it; PROGE=seoul,spa: only these tracks; DEL=1/1: all of
//                                                  them (by itself the 1st quarter; the others: gledalci-beg-2 to -4); VSE=1: every group; KOS=1/3: a third of a track's groups
import fs from 'node:fs';
import path from 'node:path';
import { REPO, serve, launch, openGame, checker, izbrane } from './lib.mjs';

const ALL = fs.readdirSync(path.join(REPO, 'js', 'tracks')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
const [dk, dn] = (process.env.DEL || '1/4').split('/').map(Number), MOST = process.env.VSE ? 1e9 : 12, KOS = (process.env.KOS || '1/1').split('/').map(Number);
const T = checker('people out of the car\'s way');
const srv = await serve(), browser = await launch();
const bad = [];   // (an error on the page: the track will not load, no waiting for it)
const wait = async (page) => {
  for (let i = 0; i < 1500; i++) { if (await page.evaluate(() => !!(window.__game && window.__game.quick && window.__game.quick.done))) return; if (bad.length) throw new Error('page error: ' + bad[0]); await page.waitForTimeout(200); }
  throw new Error('the track did not load in 300 s');
};
// the recording: in the race the car goes through up to 4 groups, one after the other (placed there, its speed kept: the physics has it between two
// steps), then every picture of the replay is looked at; World.update is the one place every picture's people go through
async function replay(page, id) {
  await page.goto(srv.base + '/index.html?proga=' + id + '&t=0.5', { timeout: 300000 }); await wait(page);
  const r = await page.evaluate(async () => {
    const g = window.__game, P = g.race.player, A = World.api, out = { groups: 0, min: 9, near: 0, touch: [], frames: 0, ran: 0, gone: 0, jumps: 0, still: true }; g.pause();
    const wait = (ms) => new Promise(r => setTimeout(r, ms)), upd = World.update;
    upd(Render.world, 1, P, null, null, g.race); const b = Beg.b, G = new Map();
    for (const a of b.all) { const k = Math.round(a.x0 / 9) + ',' + Math.round(a.z0 / 9), c = A.clearance(a.x0, a.z0); if (c < 12 && Math.abs(a.y0 - b.gH(a.x0, a.z0)) < 0.5 && !G.has(k)) G.set(k, a); }
    const all = [...G.values()], L = all.filter((_, i) => i % Math.ceil(all.length / 4) === 0); out.groups = L.length;
    for (const a of L) {
      let h = 0, best = 1e9; for (let q = 0; q < 16; q++) { const e = q * Math.PI / 8, c = A.clearance(a.x0 - Math.cos(e) * 5, a.z0 - Math.sin(e) * 5); if (c < best) { best = c; h = e; } }
      const v = 25; let s = -35; g.drive(1.8, () => { P.x = a.x0 + Math.cos(h) * s; P.z = a.z0 + Math.sin(h) * s; P.h = h; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; s += v / 120; return {}; });
    }
    g.drive(0.5, () => ({}));
    // every picture from here on: nobody drawn within 0.25 m of any car
    let jump = false; World.update = function (W, t, car, cam, rp, race) {
      const r = upd.apply(this, arguments); if (!rp) return r; out.frames++;
      for (const c of race.cars) for (const a of b.all) { if (a.hid || Math.abs(a.x - c.x) > 6 || Math.abs(a.z - c.z) > 6 || Math.abs(a.y - c.y) > 3) continue; const d = Beg.boxD(c, a.x, a.z); if (c === P) out.near++; if (d < out.min) out.min = d; if (d < 0.25 && out.touch.length < 8) out.touch.push(`${d.toFixed(2)} t${rp.t.toFixed(2)} st${a.st}${jump ? ' after a jump' : ''}`); }
      return r; };
    try {
      g.onAction('replay'); b.ran = b.gone = 0; const t0 = g.replay.t0, t1 = g.replay.t1; out.len = t1 - t0;
      const to = (t) => { const f0 = out.frames; g.rpSeek(t); return new Promise(r => { const q = () => out.frames > f0 + 1 ? r() : setTimeout(q, 5); q(); }); };
      const until = async (t, ms) => { const e = performance.now() + ms; while (g.replay && g.replay.play && g.replay.t < t && performance.now() < e) await wait(20); };
      await until(t1, 40000); out.ran = b.ran; out.gone = b.gone; out.end = g.replay.t;   // played through
      if (g.replay.play) g.onAction('rp-play'); jump = true;
      for (let i = 0; i < 30; i++) { await to(t0 + (t1 - t0) * ((i * 0.381966) % 1)); out.jumps++; }   // (standing still, a jump to and fro)
      const at = () => b.all.filter(a => a.st || a.hid).map(a => [a.x, a.z, a.hid].join()).join(';'); await to(t0 + 1.4); const p0 = at(); await to(t0 + 1.4); await to(t0 + 1.4); out.still = at() === p0;   // (the same moment: the same picture)
      await to(t0); g.onAction('rp-speed'); g.onAction('rp-play'); await until(t1, 30000);
    } finally { World.update = upd; }
    return out;
  });
  const s = `${r.groups} groups, ${(r.len || 0).toFixed(1)} s of recording, ${r.frames} pictures, ${r.jumps} jumps; nearest ${r.min.toFixed(2)} m, ran ${r.ran}, gone ${r.gone}`;
  T.check(`${id}: the replay of a race driven through them: nobody touched, playing, at double speed and after a jump`, r.groups > 0 && r.near > 20 && r.ran > 0 && r.jumps === 30 && !r.touch.length, s + ' ' + r.touch.join('; '));
  T.check(`${id}: the same moment of the replay: everyone in the same place`, r.still, '');
}
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'high', shadows: 0, camera: 'chase' }, { width: 320, height: 180 }, { seed: 7 });
  page.on('pageerror', (e) => bad.push(e.message));
  const test = new Set(await page.evaluate(() => Core.TRACKS.filter(d => d.test).map(d => d.id))), have = new Set(await page.evaluate(() => Core.TRACKS.map(d => d.id)));
  const ids = (process.env.PROGE ? process.env.PROGE.split(',') : izbrane(ALL.filter(id => have.has(id) && !test.has(id)))).filter((_, k) => k % dn === dk - 1);
  let posnetek = false;
  for (const id of ids) {
    const t0 = Date.now();
    await page.goto(srv.base + '/index.html?proga=' + id + '&t=0.5', { timeout: 300000 }); await wait(page);
    const r = await page.evaluate(([MOST, KOS]) => {
      const g = window.__game; g.pause(); const W = Render.world, R = g.race, P = R.player, A = World.api, race = { cars: [P], track: R.track };
      let t = 100; const sign = (x, z, h, v) => { P.x = x; P.z = z; P.h = h; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; };
      const out = { n: 0, groups: 0, runs: 0, own: 0, touch: [], min: 9, ran: 0, gone: 0, left: [], far: 0, idle: 0, ms: 0, most: 0, frames: 0 };
      const upd = (dt) => { t += dt; World.update(W, t, P, null, null, race); };
      sign(1e5, 1e5, 0, 0); upd(0.1); const b = Beg.b; if (!b || !b.all.length) return out;
      const gH = b.gH;
      // the scenes' people have their places only once they are seen: the car by every scene first
      for (const Sc of (W.peopleW && W.peopleW.scenes) || []) { const c = Sc.grp.children[0], s = c && c.geometry.boundingSphere; if (!s) continue; sign(s.center.x + 30, s.center.z, 0, 0); P.y = s.center.y; upd(0.02); upd(0.02); }
      sign(1e5, 1e5, 0, 0); upd(1); for (let i = 0; i < 40; i++) { upd(0.1); out.idle = Math.max(out.idle, b.act.size); }
      const cells = new Map(); for (const a of b.all) { const k = Math.round(a.x0 / 9) + ',' + Math.round(a.z0 / 9) + ',' + Math.round(a.y0 / 5); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(a); }
      out.n = b.all.length; out.groups = cells.size; const STEP = Math.max(1, Math.ceil(cells.size / MOST));
      const TR = R.track; let qy = null; const roadY = (x, z) => { qy = TR.query(x, z, undefined, qy); return TR.hasElev ? TR.yAt(qy) : 0; };   // (the height the game gives a car there)
      const who = (a) => a.put ? 'figure' : 'scene';
      const see = (v, dt, L) => { out.frames++; for (const a of b.all) { if (a.hid || Math.abs(a.y - P.y) > 3 || Math.abs(a.x - P.x) > 6 || Math.abs(a.z - P.z) > 6) continue; const d = Beg.boxD(P, a.x, a.z); if (d < out.min) out.min = d; if (d < 0.25 && out.touch.length < 12) out.touch.push(`${who(a)} ${d.toFixed(2)} v${v} dt${dt.toFixed(3)} st${a.st} at ${a.x.toFixed(0)},${a.z.toFixed(0)}`); } };
      let q = 0; for (const L of cells.values()) { if (q++ % STEP || Math.floor((q - 1) / STEP) % KOS[1] !== KOS[0] - 1) continue;
        for (const [v, dt] of [[12, 1 / 25], [35, 1 / 60], [60, 1 / 25], [95, 1 / 60]]) {
          const a = L[(q * 7 + v) % L.length], ax = a.x0, az = a.z0;
          // from the road, aslant (as a car that goes off): from the side where the clearance falls
          let h = 0, best = 1e9; for (let i = 0; i < 16; i++) { const e = i * Math.PI / 8 + v, c = A.clearance(ax - Math.cos(e) * 5, az - Math.sin(e) * 5); if (c < best) { best = c; h = e; } } h += v === 35 ? 0.8 : v === 60 ? -0.7 : 0;
          const D = v * 1.6 + 8, n = Math.ceil(D / v / dt); b.ran = b.gone = 0;
          const own = (v === 35 || v === 95) && Math.abs(roadY(ax, az) - a.y0) < 2.5; if (own) out.own++;   // (at the car's own height, as in a race; else, on a stand or a bank, at theirs)
          P.y = a.y0; sign(1e5, 1e5, 0, 0); upd(0.7);   // (a jump in time: all in their places)
          for (let i = 0; i <= n; i++) { const s = -D + i * v * dt + 4; sign(ax + Math.cos(h) * s, az + Math.sin(h) * s, h, v); if (own) P.y = roadY(P.x, P.z); else if (v === 60) P.y = a.y0 + Math.max(0, -s) * 0.35;   // (60: falling on them from above, 21 m/s down)
            const m0 = performance.now(); upd(dt); const ms = performance.now() - m0; out.ms += ms; out.most = Math.max(out.most, ms); see(v, dt, L); }
          out.runs++; out.ran += b.ran; out.gone += b.gone;
          if (v === 12) {   // it stays there a moment, turns on the spot and goes: everyone back
            for (let i = 0; i < 20; i++) { sign(P.x, P.z, h + i * 0.15, 0); upd(1 / 25); see(0, 1 / 25, L); }
            sign(1e5, 1e5, 0, 0); for (let i = 0; i < 300 && b.act.size; i++) upd(0.05); if (b.act.size) out.left.push(b.act.size); for (const c of L) if (c.st || c.hid || Math.hypot(c.x - c.x0, c.z - c.z0) > 0.01) out.far++; } } }
      // somebody its scene moves to another spot, right where the car is, from one picture to the next: not in that picture any more
      { const a = b.all[0], p = {}, x = a.x0 + 60, z = a.z0; Beg.clovek(W, p, x, a.y0, z, 0); sign(a.x0, a.z0, 0, 20); P.y = a.y0; upd(0.02); upd(0.02); const r = Beg.clovek(W, p, a.x0 + 0.5, a.y0, a.z0, 0); out.skok = !!(r && r.hid); }
      out.ms /= Math.max(1, out.frames); return out;
    }, [MOST, KOS]);
    const s = `${r.n} people, ${r.groups} groups, ${r.runs} runs (${r.own} at the car's own height); nearest ${r.min.toFixed(2)} m; ran ${r.ran}, gone ${r.gone}; ${r.ms.toFixed(2)} ms a frame, most ${r.most.toFixed(0)}; ${((Date.now() - t0) / 1000).toFixed(0)} s`;
    T.check(`${id}: a car driven into every group touches nobody`, !r.touch.length, s + (r.touch.length ? ' | ' + r.touch.join('; ') : ''));
    T.check(`${id}: all back in their places after it, nobody moves with the car far away`, !r.left.length && !r.far && !r.idle, `away ${r.left.join(' ')} moved ${r.far}, with no car near ${r.idle}`);
    if (r.n) T.check(`${id}: a person put where the car is: gone in the same picture`, r.skok);
    if (!posnetek && r.groups > 3) { posnetek = true; await replay(page, id); }
  }
  T.check('no page errors', !errors.length, errors.slice(0, 4).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
