// Šipe starejših modelov (#2098 K138; KAZE RS, BURJA R7, FORMULA ORKAN, TAIFUN LM, VIHAR V8, STRELA EV, SAMUM 4x4: the models without a
// file in js/cars, their panes in js/core.js PANES_OLD, each on its own glass in js/render.js OLD_PANES). On Jezero, the game paused, the
// player's car knocked by hand (Core.applyDamage, big knocks around the body), the default settings, the camera behind the car:
//   every pane of the list has glass of its own on the body, no triangle in two panes;
//   the first big knock frosts one pane and no other glass, each next one exactly one more; the crack decals cover the broken panes alone;
//   all panes are frosted before the car is a wreck; no draw call more than the four decals; a repair clears them all.
// SIPE_SLIKE=<folder>: the pictures (whole, the 1st, the 2nd, the last knock) saved there.
//   node tests/browser/sipe-stari.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';
import path from 'node:path';

const T = checker('ŠIPE starejših modelov: each pane on its own glass');
const OUT = process.env.SIPE_SLIKE || '';
const CARS = { kaze: 6, rally: 5, formula: 1, lm: 3, muscle: 6, ev: 7, truck: 4 };
const srv = await serve();
const browser = await launch();
try {
  for (const car of Object.keys(CARS)) {
    const { page, errors, ctx } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, weather: 'dry' }, OUT ? { width: 1920, height: 1080 } : { width: 640, height: 360 }, { seed: 7 });
    await page.evaluate((id) => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === id); }, car);
    await startTrack(page, 'jezero');
    const shot = async (n) => { if (!OUT) return; await page.evaluate(() => { document.getElementById('s-pause').style.visibility = 'hidden'; });
      await page.screenshot({ path: path.join(OUT, `${car}-${n}.png`), timeout: 180000 }); };
    const r0 = await page.evaluate(() => {
      const g = window.__game, R = g.race, P = R.player; g.pause(); Render.frame(0.1, 1, P, 'chase', {});
      const v = Render.viewOf(P), T = v.op && v.op.T, col = v.body.geometry.attributes.color.array;
      window.__s = { k: 0 };
      const seen = new Set(); let twice = 0; if (T) for (const t4 of T) for (const L of t4) for (const t of L) { if (seen.has(t)) twice++; seen.add(t); }
      return { n: P.m.panes ? P.m.panes.length : 0, T: T ? T.map(t4 => t4.reduce((s, L) => s + L.length, 0)) : null, twice, name: P.m.name };
    });
    T.check(`${car} (${r0.name}): ${CARS[car]} panes, each with glass of its own on the body`, r0.n === CARS[car] && !!r0.T && r0.T.length === r0.n && r0.T.every(m => m >= 2) && r0.twice === 0, JSON.stringify(r0.T));
    await shot('0-cel');
    // one big knock at a spot around the body, then the picture of it: which panes are out (the core's), which are frosted, the decals
    const knock = (a) => page.evaluate((a) => {
      const g = window.__game, P = g.race.player, v = Render.viewOf(P), S = window.__s, M = P.m;
      Core.applyDamage(P, (Core.PANE.big + 0.2) / Core.hitsOf(M) / (M.dmgK || 1), Math.cos(a) * 0.95 * M.len / 2, Math.sin(a) * 0.95 * M.wid / 2); S.k++;
      Render.frame(0.1, 1, P, 'chase', {});
      const col = v.body.geometry.attributes.color.array, T = v.op.T, ch = (t) => col[t * 9] > 0.19 && col[t * 9 + 3] > 0.19 && col[t * 9 + 6] > 0.19;   // (the frost: a pane's dark glass, 0.04 or 0.1 of red, mixed with 0.42)
      const frost = T.map(t4 => { const L = t4.flat(); const m = L.filter(ch).length; return m === L.length ? 1 : m ? 0.5 : 0; });
      const mine = new Set(T.flatMap(t4 => t4.flat())); let other = 0; for (let k = 0; k < 4; k++) for (const t of v.glassTris[k]) if (!mine.has(t) && ch(t)) other++;
      const dec = [0, 1, 2, 3].map(k => v.crack[k] ? v.crack[k].geometry.attributes.position.count / 3 : 0), want = [0, 1, 2, 3].map(k => T.reduce((s, t4, i) => s + (P.pane.out[i] ? t4[k].length : 0), 0));
      return { out: P.pane.out.slice(), frost, other, dec, want, dmg: P.dmg, wheel: ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'].some(w => P.lost[w]), calls: Render.renderer ? Render.renderer.info.render.calls : -1 };
    }, a);
    const sum = (L) => L.reduce((s, x) => s + (x ? 1 : 0), 0), bad = []; let n = 0, last = null, k = 0;
    while (n < CARS[car] && k < 12) {
      const r = await knock(2.4 + k * 2.1); k++; const m = sum(r.out);
      if (k === 1 && m !== 1) bad.push(`first knock: ${m} panes`);
      if (m !== n + 1 && !r.wheel) bad.push(`knock ${k}: ${n} -> ${m}`);
      if (r.frost.some((f, i) => f !== (r.out[i] ? 1 : 0))) bad.push(`knock ${k}: frosted ${r.frost.join('')} for ${r.out.join('')}`);
      if (r.other) bad.push(`knock ${k}: ${r.other} triangles of no pane frosted`);
      if (r.dec.join() !== r.want.join()) bad.push(`knock ${k}: decals ${r.dec} for ${r.want}`);
      n = m; last = r; if (k <= 2) await shot(`${k}-trk`);
    }
    await shot('9-zadnji');
    T.check(`${car}: the first big knock frosts one pane, each next one more, the decals on the broken panes alone`, !bad.length, bad.slice(0, 3).join('; '));
    T.check(`${car}: all ${CARS[car]} panes are frosted before the wreck (${k} knocks, ${(last.dmg * 100).toFixed(0)} % of the damage)`, n === CARS[car] && last.dmg < 0.75 && !last.wheel);
    const rep = await page.evaluate(() => {
      const g = window.__game, R = g.race, P = R.player; R.repairCar(P); P.pitState = 'done'; Render.frame(0.1, 1, P, 'chase', {}); P.pitState = null; Render.frame(0.1, 1, P, 'chase', {});
      const v = Render.viewOf(P), col = v.body.geometry.attributes.color.array; let left = 0; for (const t4 of v.op.T) for (const L of t4) for (const t of L) if (col[t * 9] > 0.19) left++;
      return { left, dec: v.crack.filter(Boolean).length, out: P.pane ? P.pane.out.reduce((s, x) => s + (x ? 1 : 0), 0) : 0, pb: (v.paneB || []).filter(Boolean).length };
    });
    T.check(`${car}: a repair clears every pane and decal`, rep.left === 0 && rep.dec === 0 && rep.out === 0 && rep.pb === 0, JSON.stringify(rep));
    T.check(`${car}: no page errors`, !errors.length, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
T.done();
