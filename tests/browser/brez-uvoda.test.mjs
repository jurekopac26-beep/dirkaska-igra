// The race begins at once (the user, 29. 12. 2026: »Naj se dirka takoj zacne. Brez kakrsnegakoli introta na nobeni progi«): from the end
// of the loading to START at most ~4 s of the game's clock, with no tap, no card, no film and no other camera: the one behind the car from
// the first frame on. A standing start: three amber lights (#h-lights.cd3), one out each second, START at 3 s; a flying start (an open
// road's race): under way at once, the player's own car as it crosses the line, ~3 s. On an ordinary circuit, an open road, Pikes Peak,
// circuits with jets over the grid and a career race with the novelties on (js/zabava.js), by a player whose stored settings still have the
// old intro, Pikes Peak's flyover and qualifying on (game.js, tdgp-defaults-v11), and after Ponovi. Online keeps the host's clock: online.test.mjs.
// The stored Oddaljenost read back (game.js): never nearer than Blizu (Super blizu, on the preview of #650 for a day: Blizu) nor farther
// than Daleč, never NaN.
//   node tests/browser/brez-uvoda.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the race begins at once');
const srv = await serve();
const browser = await launch();
const MAX = 4, MAX_FLY = 4.5;   // s from the end of the loading to START
// what a player of an older version has stored: the whole intro with its music, the flyover, qualifying before the race
const OLD = { intro: 0, music: 1, pkFly: 1, quali: 1, lastTrack: 'monaco' };
const VIEW = { width: 360, height: 640 };
// every frame the game draws of a race before START: the game's clock, the camera (its kind, a shot, how far behind the player's car), whatever stands over the race
const watch = () => {
  const f0 = Render.frame, L = window.__takoj = { races: [] }; let of = null, R = null;
  Render.frame = function (dt, a, car, mode, o) {
    const out = f0.apply(this, arguments), g = window.__game, r = g && g.race;
    if (r && of !== r) { of = r; R = { id: r.track.def.id, t: 0, rt: 0, n: 0, ph: [], bad: [], v: [], done: false }; L.races.push(R); }
    if (r && R && !R.done) {
      const P = r.player, c = Render.camera.position, d = [c.x - P.x, c.y - P.y, c.z - P.z];
      if (R.ph[R.ph.length - 1] !== g.phase) R.ph.push(g.phase);
      const go = g.phase === 'racing' && !r.flyOn;   // (START; a flying start: the player's own car)
      // (in the race its own clock, not the drawn frames' time: a slow machine's frame takes longer than the most the race is stepped in one
      // (js/game.js, 1/30-1/15 s), the rest is let go on purpose; on the CI at 87 ms a frame the sum was 4.5 s for a start of 3.4 s)
      if (g.phase !== 'racing') R.t += dt; else if (!go || R.rt) { R.t += r.time - R.rt; R.rt = r.time; }
      if (go) R.done = true;
      R.n++; R.v.push([Math.hypot(d[0], d[2]), d[1]]);
      const M = document.getElementById('menu-host'), over = ['zb-card', 'pk-fly'].filter(i => document.getElementById(i)).concat(M && M.shadowRoot && getComputedStyle(M).display !== 'none' && M.shadowRoot.querySelector('.scr') ? ['menu'] : []);
      const why = [car !== P && 'not the player', mode !== 'chase' && 'camera ' + mode, Render.cam.shot && 'a shot', document.getElementById('hud').classList.contains('shot') && 'the HUD of a shot', g.screen !== 'none' && 'screen ' + g.screen].concat(over).filter(Boolean).join('+');
      if (why && !R.bad.includes(why)) R.bad.push(why);
    }
    return out;
  };
};
const last = (page) => page.waitForFunction(() => { const r = window.__takoj && window.__takoj.races, x = r && r[r.length - 1]; return x && x.done ? x : null; }, null, { timeout: 240000 }).then(h => h.jsonValue());
// the camera's own place behind the car as the race begins (how far back, how high): every frame's before it the same, a standing start's to 5 %,
// a flying one's to a third (the speed opens the view, the road climbs). The one from above there was till now began three times as far.
// A flying start: three seconds' countdown and up to 1.5 s till the player's own car is over the line (the autopilot leaves itself a margin)
const judge = (tag, r, id, fly) => {
  const e = r.v[r.v.length - 1], off = Math.max(...r.v.map(v => Math.hypot(v[0] - e[0], v[1] - e[1]))) / Math.hypot(e[0], e[1]), most = fly ? MAX_FLY : MAX;
  T.check(`${tag}: START in at most ${most} s, nothing tapped`, r.id === id && r.t > 2 && r.t <= most, `${r.t.toFixed(2)} s, ${r.n} frames`);
  T.check(`${tag}: ${fly ? 'under way at once' : 'the lights, then the race'}, no other phase`, r.ph.join('>').replace(/^intro>/, '') === (fly ? 'racing' : 'lights>racing'), r.ph.join('>'));
  T.check(`${tag}: no card, film or other camera, the chase view from the first frame`, !r.bad.length && off < (fly ? 0.34 : 0.05), JSON.stringify({ bad: r.bad, off: +off.toFixed(3), first: r.v[0].map(x => +x.toFixed(1)), last: e.map(x => +x.toFixed(1)) }));
};
const old = `localStorage.removeItem('tdgp-defaults-v11'); window.__zabava = true;`;
const set = Object.assign({ quality: 'low', shadows: 0, camera: 'chase', zoom: 1.1 }, OLD);
try {
  { const { page, errors } = await openGame(browser, srv.base + '/index.html', set, VIEW, { seed: 7, init: old });
    const S = await page.evaluate(() => { const S = JSON.parse(JSON.stringify(window.__game.S)); return { quali: S.quali, left: ['intro', 'music', 'pkFly', 'lastTrack'].filter(k => k in S) }; });
    T.check('the old settings: the intro\'s, the flyover\'s gone, qualifying off once', S.quali === 0 && !S.left.length, JSON.stringify(S));
    await page.evaluate(watch);
    for (const [tag, id, mode, fly] of [['Spa', 'spa', null], ['Vršič, an open road', 'vrsic', 'race', true], ['Pikes Peak, a time trial', 'pikes', 'tt'], ['Pikes Peak, a race', 'pikes', 'race', true], ['Štajerska, jets over the grid', 'rbring', null]]) {
      await startTrack(page, id, mode); judge(tag, await last(page), id, fly);
      if (id !== 'rbring') continue;
      // Ponovi, stepped by hand: the lights one by one, and the same three seconds
      const r = await page.evaluate(() => {
        const g = window.__game, L = document.getElementById('h-lights'); g.onAction('restart'); g.pause(); g.sim(1 / 120, true);
        const o = { cls: L.className, shown: [...L.children].filter(i => getComputedStyle(i).display !== 'none').length, ev: [] }; let t = 0, ph = '', lit = -1;
        for (let k = 0; k < 60; k++) {
          const n = L.querySelectorAll('i.on').length; if (g.phase !== ph) o.ev.push((ph = g.phase) + '@' + t.toFixed(1)); if (n !== lit) o.ev.push((lit = n) + '@' + t.toFixed(1));
          if (ph === 'racing') break; for (let n = 0; n < 12; n++) g.sim(1 / 120, true); t += 0.1;
        }
        g.resume(); return o; });
      T.check('Ponovi: three amber lights at once, one out every second, START at 3 s', r.cls.split(' ').includes('cd3') && r.shown === 3 && /^lights@0\.0 0@0\.0 3@0\.1 2@1\.[01] 1@2\.[01] racing@3\.[01] 0@3\.[01]$/.test(r.ev.join(' ')), JSON.stringify(r));
      judge('Ponovi, on the game\'s own frames', (await page.evaluate(() => window.__game.onAction('restart')), await last(page)), id);
    }
    T.check('no errors on the page', errors.length === 0, errors.slice(0, 5).join(' | '));
    await page.context().close(); }
  // a career race on Bathurst (its own jets too), entered as from the garage's page, the novelties on: no goal to choose
  { const career = JSON.stringify({ v: 1, on: true, money: 10000, cars: ['levs'], upg: {}, earned: 0, races: 0, wins: 0 });
    const { page, errors } = await openGame(browser, srv.base + '/index.html?proga=bathurst&avto=levs', set, VIEW, { seed: 7, init: `${old} localStorage.setItem('tdgp-career', ${JSON.stringify(career)}); document.addEventListener('DOMContentLoaded', ${watch});` });
    const r = await last(page), car = await page.evaluate(() => { const g = window.__game; return { career: !!(g.career && g.career.on), zb: !!(window.Zabava && window.Zabava.list && window.Zabava.list.length) }; });
    judge('a career race, Bathurst', r, 'bathurst');
    T.check('... in the career, the novelties on', car.career && car.zb, JSON.stringify(car));
    T.check('no errors on the page (career)', errors.length === 0, errors.slice(0, 5).join(' | '));
    await page.context().close(); }
  // the stored Oddaljenost read back (game.js): Super blizu (0.8, on the preview of #650 for a day and gone again: the user, 11. 11. 2026,
  // »preblizu«) is Blizu, saved so at once; no number Srednje (never NaN); farther than Daleč Daleč; between the steps as it is (1.2, the
  // tests' own); the row has its three buttons only, the camera's lit (one page loaded once for each: the test's own settings, the zoom
  // from the list, sessionStorage zk its place)
  { const Z = [[0.8, 1.1], ['x', 1.4], [9, 1.7], [1.2, 1.2]];
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase' }, { width: 360, height: 640 }, {
      init: () => { const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.zoom = [0.8, 'x', 9, 1.2][+sessionStorage.getItem('zk') || 0]; localStorage.setItem('tdgp-settings', JSON.stringify(s)); } });
    for (const [k, [z, want]] of Z.entries()) {
      if (k) { await page.evaluate((k) => sessionStorage.setItem('zk', k), k); await page.reload({ timeout: 180000 }); await page.waitForFunction(() => window.__game, null, { timeout: 180000 }); }
      const r = await page.evaluate(() => ({ s: __game.S.zoom, cam: Render.cam.userZoom, kept: JSON.parse(localStorage.getItem('tdgp-settings')).zoom,
        row: [...document.querySelectorAll('[data-set="zoom"] button')].map(b => b.dataset.v + (b.classList.contains('sel') ? '*' : '')).join(' ') }));
      const row = ['1.1', '1.4', '1.7'].map(v => v + (+v === want ? '*' : '')).join(' ');
      T.check(`Oddaljenost stored as ${JSON.stringify(z)}: ${want === z ? 'kept' : 'read back as ' + want + ' and saved so'}, the camera's, ${want === 1.2 ? 'no button lit (the tests\' own)' : 'its button lit'}, no Super blizu`,
        r.s === want && r.cam === want && r.kept === want && r.row === row, JSON.stringify(r));
    }
    T.check('no errors on the page (Oddaljenost)', errors.length === 0, errors.slice(0, 5).join(' | '));
    await page.context().close(); }
} finally {
  await browser.close(); await srv.close();
}
T.done();
