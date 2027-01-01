// The choice »Changing« (Menljivo) on a track with its own day (def.vremeUrnik, js/vreme-urnik.js; Pikes Peak) in the game, one whole race on
// the autopilot: the start in the low morning sun, then the pieces of the schedule in their order (thunderstorm, hail, showers with the
// rainbow, snow), dusk from 0.72 of the race and night from 0.90 to the finish; the grip is other than usual only in hail and snow. The
// replay so far and the opened .rrp file show each moment as the race had it, the race gets its own night back when the replay ends, and the
// next race (dry) has nothing of it left.
//   node tests/browser/vreme-dan.test.mjs
// @run 90 s
// @run with ^js/(vreme-(urnik|ucinki)|render-vreme)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('a whole day on the schedule: the race and its replay');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', shadows: 0, camera: 'chase', track: 'pikes', weather: 'change', damage: 0, rivals: 3 }, { width: 640, height: 360 }, { seed: 5 });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);
  await startTrack(page, 'pikes');
  const st = () => page.evaluate(() => { const g = window.__game, r = g.race, V = r.vreme || {}, A = Render.atmos || {}, w = V.w || {};
    return { t: +r.time.toFixed(1), f: V.f, k: V.k, tod: A.tod, todK: V.todK, dawn: !!V.dawn, storm: !!V.storm, bow: !!V.bow, rain: +r.rain.toFixed(2), water: +r.wst.water.toFixed(2), gk: r.cold ? +(r.cold.gk / (V.gk0 || r.cold.gk)).toFixed(3) : 1, ice: w.hail > 0 || w.snow > 0 }; });
  const g0 = await page.evaluate(() => { const r = window.__game.race; return r.cold ? r.cold.gk : null; });

  // 1. the race: a probe every 6 s; after the first one each frame is drawn until the dawn is over (share 0.08 and half a transition more): the head lamps' far light goes
  // off there, so every lit shader is another one; all of them must have been made before the start (js/render.js precompile)
  const dawnEnd = () => page.evaluate(() => { const g = window.__game, r = g.race, P = r.player, len = r.track.raceLen || r.track.len, m = Render.scene.getObjectByName('vreme-sneg'), progs = () => Render.info().programs, fl = Render.scene.getObjectByName('floodPools');
    const o = { ready: !!m && !m.visible, dawn: !!r.vreme.dawn, flood: fl ? fl.uuid + ' ' + fl.visible : 'none', made: [] }, had = new Set(progs().map(p => p.id)); let n = 0;
    while (P.dist < (0.09 + r.vreme.R.w / 2) * len && n++ < 700) { g.sim(0.1, true); g.hud(); Render.frame(0.1, 1, P, 'chase', {}); for (const p of progs()) if (!had.has(p.id)) { had.add(p.id); if (/^Mesh/.test(p.name)) o.made.push([+(P.dist / len).toFixed(3), p.name]); } }
    o.after = !!r.vreme.dawn; return o; });
  const L = []; let D = null;
  for (let n = 0; n < 120; n++) {
    await page.evaluate(() => { const g = window.__game; g.pause(); for (let i = 0; i < 2; i++) { g.sim(3, true); g.hud(); } });
    const q = await st(); L.push(q); if (q.f >= 0.95) break; if (!n) D = await dawnEnd();
  }
  T.check('the race: the dawn ends without a new shader, the snow and the hail lie ready and hidden', D.ready && D.dawn && !D.after && !D.made.length, JSON.stringify([D.ready, D.dawn, D.after, D.made.length, D.made.slice(0, 3)]));
  const fl = await page.evaluate(() => { const p = Render.scene.getObjectByName('floodPools'); return p ? p.uuid + ' ' + p.visible : 'none'; });
  T.check('the race: the floodlights made at the start and hidden by day, the same ones on at night', / false$/.test(D.flood) && fl === D.flood.replace('false', 'true'), JSON.stringify([D.flood, fl]));
  const P = await page.evaluate(() => { const d = Core.TRACKS.find(t => t.id === 'pikes'); return { U: d.vremeUrnik, pts: VremeUrnik.dez(VremeUrnik.urnik(d)).length, plan: window.__game.race.wst.plan.length }; });
  const inK = (k) => { const w = P.U.find(x => x.k === k), m = (w.od + w.do) / 2; return L.filter(x => x.k === k).sort((a, b) => Math.abs(a.f - m) - Math.abs(b.f - m))[0]; };   // (the probe nearest the middle of a piece: at its edges the replay may be in the next one)
  const seen = L.map(x => x.k).filter((k, i, a) => k && k !== a[i - 1]), last = L[L.length - 1];
  const day = L.find(x => x.f > 0.2 && !x.k), morning = L.find(x => x.f < 0.07), bow = inK('dez1'), snow = inK('sneg1'), dusk = L.find(x => x.f > 0.76 && x.f < 0.86);
  T.check('the race: every piece of the schedule, in its order', seen.join() === P.U.map(w => w.k).join(), seen.join() + ' / ' + P.U.map(w => w.k).join());
  T.check('the race: morning sun at the start, day, dusk from 0.72, night to the finish', !!morning && morning.dawn && !morning.storm && !!day && !day.dawn && day.todK === 0 && !!dusk && dusk.todK > 0.02 && dusk.todK < 0.8 && last.todK > 0.8 && L.every((x, i) => !i || x.todK >= L[i - 1].todK),
    JSON.stringify([morning, day, dusk, last]));
  const St = inK('nevihta'), H = inK('toca'), dry = L.find(x => x.f > 0.68 && x.f < 0.8);
  T.check('the race: a dry thunderstorm, rain with the hail, the rainbow in the light shower, a dry road after it', !!St && St.storm && St.rain === 0 && !!H && H.rain > 0.2 && H.water > 0.02 && !!bow && bow.bow && bow.rain > 0 && !!dry && dry.rain === 0 && dry.water < 0.05,
    JSON.stringify([St, H, bow, dry]));
  T.check('the race: less grip in hail and snow, the usual one everywhere else', !!H && H.gk < 0.9 && !!snow && snow.gk < 0.9 && L.every(x => x.ice ? x.gk <= 1 : x.gk === 1) && L.filter(x => !x.ice).length > L.length / 2, JSON.stringify(L.map(x => [+x.f.toFixed(3), x.k, x.ice, x.gk])));

  // 2. the replay so far at the race's moments
  const at = async (t) => { await page.evaluate((t) => window.__game.rpSeek(t), t); await page.waitForFunction(() => { const P = window.__game.replay; return P && P.tl === P.t; }, null, { timeout: 60000 }); return st(); };   // (once the replay has drawn a frame at that time)
  const like = (q, r) => r.tod === q.tod && r.dawn === q.dawn && r.storm === q.storm && r.bow === q.bow && Math.abs(r.todK - q.todK) < 0.03 && Math.abs(r.rain - q.rain) < 0.08;
  await act('rp-here'); await page.waitForTimeout(300);
  const R = []; for (const q of [morning, day, St, H, bow, snow, last, morning]) { const r = await at(q.t); R.push({ ok: like(q, r), race: q, rp: r }); }
  T.check('the replay: each moment as the race had it (morning, day, storm, hail, rainbow, snow, night, and back to the morning)', R.every(x => x.ok), JSON.stringify(R.filter(x => !x.ok)));
  await act('rp-exit'); await page.waitForTimeout(300); const b = await st();
  T.check('the replay\'s end gives the race its night back', b.tod === last.tod && Math.abs(b.todK - last.todK) < 0.03 && !b.dawn, JSON.stringify([last, b]));

  // 3. the file: the schedule and the share at each of its weather points; opened from the title
  const F = await page.evaluate(async () => { const r = await Napake.rrp.pisi(), o = (await Napake.rrp.beri(r.blob)).H; window.__blob = r.blob; return { U: o.wxu, nf: (o.wxf || []).length, nr: (o.wxr || []).length }; });
  T.check('the file: the schedule, a share for every point of the weather', JSON.stringify(F.U) === JSON.stringify(P.U) && F.nf > 20 && F.nf * 4 === F.nr, JSON.stringify(F));
  await act('to-title'); await page.waitForTimeout(300);
  await page.evaluate(() => Napake.rrp.odpri(window.__blob, 'x.rrp')); await page.waitForFunction(() => window.__game.replay, null, { timeout: 60000 });
  const O = []; for (const q of [H, last, morning]) { const r = await at(q.t); O.push({ ok: like(q, r), race: q, rp: r }); }
  T.check('the opened file: hail, night, morning as in the race', O.every(x => x.ok), JSON.stringify(O.filter(x => !x.ok)));

  // 4. the next race, dry: nothing of the day is left
  await page.evaluate(() => { window.__game.onAction('to-title'); window.__game.S.weather = 'dry'; window.__game.S.tod = 'day'; }); await page.waitForTimeout(300);
  await startTrack(page, 'pikes'); await page.evaluate(() => { const g = window.__game; g.pause(); g.sim(8, true); g.hud(); });
  const N = await page.evaluate(() => { const r = window.__game.race, M = ['vreme-hail', 'vreme-leaf'].map(n => Render.scene.getObjectByName(n)); return { vreme: !!r.vreme, tod: Render.atmos.tod, rain: r.rain, gk: r.cold ? r.cold.gk : null, seen: M.filter(m => m && m.visible).length, flood: !!Render.scene.getObjectByName('floodPools'), V: Render.vreme, bow: Render.bow && Render.bow.k }; });
  T.check('the next race, dry: no schedule, day, no hail or leaves, no floodlights, the usual grip', !N.vreme && N.tod === 'day' && N.rain === 0 && N.gk === g0 && N.seen === 0 && !N.flood && !N.V.dark && !N.V.hail && !(N.bow > 0), JSON.stringify([N, g0]));
  T.check('no page errors', errors.length === 0, errors.join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
