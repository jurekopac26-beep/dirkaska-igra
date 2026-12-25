// @run 30 s
// The player's saved progress survives an update of the game (O-1-31, točka 4): a browser that kept the game's progress from an older build
// (localStorage: the settings, the records, the career, the stats, the championship, the school, the missions, the garage's profile, the
// ghosts, the hints seen ...) opens the new build. Two older builds: a recent one (every one-time move already done: nothing changes, each
// value as it was) and a very old one (before the one-time moves: they run once, as documented in js/game.js, and keep everything else:
// the career gets its path (js/kariera.js migrate) with its money, cars and upgrades, the old flat records move under Jezero, the times on
// Pikes Peak's narrower road to pikes-ozka). Then the next update (the page loaded again): nothing changes any more, and a choice made
// after a one-time move (qualifying on, damage Vklop) is not undone by it. A key the build does not know is left alone.
//   node tests/browser/napredek.test.mjs
import { serve, launch, checker } from './lib.mjs';

const T = checker('napredek');
const srv = await serve();
const browser = await launch();
const errors = [];
// the progress (the keys a player would miss); the device's own and the flags of the one-time moves aside
// (rra-nalaganje-sw / -net, index.html: the files' size at the last start for the loading bar, a measurement of the device, not progress)
const PROG = /^(tdgp-(settings|records|career|stats|champ|school|tips|prvi|marks|ocene|chal|lp|lp-me|ctrl|ghost-|fghost-|pklegend-)|rra-(?!nalaganje-)|apex-garage|tdgp-x-)/;
// a page on its own browser profile, the fixture put in once (not again when the page is loaded again: that is the update)
async function open(fixture) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.addInitScript((fx) => { try { if (sessionStorage.getItem('__fx')) return; localStorage.clear(); for (const k in fx) localStorage.setItem(k, fx[k]); localStorage.setItem('tdgp-noadapt', '1'); sessionStorage.setItem('__fx', '1'); } catch (_) { } }, fixture);
  await page.goto(srv.base + '/index.html', { timeout: 180000 });
  await page.waitForFunction(() => window.__game, null, { timeout: 180000 });
  await page.waitForTimeout(800);
  return { ctx, page };
}
const dump = (page) => page.evaluate((re) => { const R = new RegExp(re), o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (R.test(k)) o[k] = localStorage.getItem(k); } return o; }, PROG.source);
const J = (o, k) => { try { return JSON.parse(o[k]); } catch (_) { return null; } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// the keys whose value differs between two dumps
// (a value the game writes again in its full form, the fields it adds with their defaults, is no change: every saved value is still there)
const sub = (a, b) => a === b || (!!a && !!b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b) && Object.keys(a).every(k => sub(a[k], b[k])) && (!Array.isArray(a) || a.length === b.length));
const val = (s) => { try { return JSON.parse(s); } catch (_) { return s; } };
const diff = (a, b) => [...new Set(Object.keys(a).concat(Object.keys(b)))].filter(k => !(k in a) || !(k in b) || !sub(val(a[k]), val(b[k])));
async function reload(page) {
  await page.reload({ timeout: 180000 });
  await page.waitForFunction(() => window.__game, null, { timeout: 180000 });
  await page.waitForTimeout(800);
}

try {
  // the build's own ids: its vehicles, the career's first car, a championship, a real track (none hard-coded: the test outlives a renamed one)
  let meta;
  { const ctx = await browser.newContext(); const page = await ctx.newPage(); await page.goto(srv.base + '/index.html', { timeout: 180000 }); await page.waitForFunction(() => window.__game, null, { timeout: 180000 });
    meta = await page.evaluate(() => { const live = Core.MODELS.filter(m => !m.retired), real = Core.TRACKS.filter(d => !window.MENU.stanje(d) && !d.variantOf && !d.timeTrial);
      const ret = Core.MODELS.find(m => m.retired && !Core.heirOf(m).retired);
      return { car0: Core.CAREER.car0, cars: live.map(m => m.id), idx: Core.MODELS.map(m => m.id), ret: ret ? { id: ret.id, heir: Core.heirOf(ret).id } : null,
        upg: Core.UPG.map(u => u.id), cup: Core.CHAMPS.find(c => c.tracks.some(id => real.some(d => d.id === id))).id, track: real[real.length - 1].id }; });
    await ctx.close(); }
  const other = meta.cars.find(id => id !== meta.car0);
  const lvl = (a) => Object.fromEntries(meta.upg.map((k, i) => [k, a[i] || 0]));
  const day = Date.UTC(2026, 9, 14);

  /* ---- 1. a recent build: every one-time move done; the update changes nothing ---- */
  const recent = {
    'tdgp-defaults-v2': '1', 'tdgp-defaults-v3': '1', 'tdgp-defaults-v4': '1', 'tdgp-defaults-v5': '1', 'tdgp-defaults-v8': '1', 'tdgp-defaults-v9': '1', 'tdgp-nu1': '1', 'tdgp-pikes-w7': '1', 'tdgp-prvi': '1',
    'tdgp-settings': JSON.stringify({ sound: 0, music: 0, lang: 'en', name: 'Voznik', car: meta.idx.indexOf(other) < 11 ? meta.idx.indexOf(other) : meta.idx.indexOf('rally'), carId: other, carV: 3, color: 4, vibV: 2, vibrate: 1,
      track: meta.track, quali: 1, damage: 2, difficulty: 3, assist: 1, zoom: 1.7, phys: 'nova', weather: 'rain', season: 'winter', length: 'long', tower: 0, saver: 'auto',
      upg: { [other]: lvl([2, 1, 3, 0]) } }),
    'tdgp-career': JSON.stringify({ v: 1, on: true, money: 1234567, earned: 2345678, races: 41, wins: 9, cars: [meta.car0, other], upg: { [meta.car0]: lvl([1, 1, 0, 0]), [other]: lvl([3, 2, 1, 0]) },
      rival: { k: 3, me: 5, him: 4 }, pot: { stopnja: 2, pokali: { [meta.cup]: 2 }, cilji: { a: true }, prve: [meta.track], km: { [meta.track]: 12.5 } } }),
    'tdgp-records': JSON.stringify({ tracks: { [meta.track + '@cs']: { bestLap: 71.25, bestRace: 433.5, bestPos: 1, bestSec: [20.1, 25.2, 25.95] },
      [meta.track + '@nova']: { bestLap: 74.5, bestRace: 450.25, bestPos: 3 },
      'pikes@cs': { bestTime: 612.4, bestSplits: [150.5, 300.25, 612.4], board: [{ name: 'Voznik', car: 'Rally', carId: 'rally', time: 612.4, splits: [150.5, 300.25, 612.4], date: day, upg: lvl([1, 0, 0, 0]) }] } } }),
    'tdgp-stats': JSON.stringify({ v: 1, km: 812.5, time: 40211, races: 41, wins: 9, podiums: 20, poles: 4, fl: 7, tt: 12, gold: 3, silver: 2, bronze: 5, titles: 1, escapes: 2, online: 0, vmax: 271, jump: 31, drift: 140,
      tracks: { [meta.track]: 6, pikes: 2 }, goldT: { pikes: day }, ach: { first: day, win: day } }),
    'tdgp-champ': JSON.stringify({ v: 1, id: meta.cup, diff: 2, car: other, n: 12, rounds: [] }),
    'tdgp-school': JSON.stringify({ ['start@cs']: { best: 3.42, medal: 1 }, ['brake@nova']: { best: 2.1, medal: 0 } }),
    'tdgp-tips': JSON.stringify({ in: 1, box: 1, out: 1 }),
    'rra-misije': JSON.stringify({ '01': { stars: 3, best: 52.4, runs: 5 }, '02': { stars: 1, best: 0, runs: 2 } }),
    'apex-garage': JSON.stringify({ v: 2, mode: 'game', guide: 1, demo: false }),
    'tdgp-ghost-pikes@cs': 'G1:' + 'x'.repeat(2000),
    'tdgp-x-prihodnost': '{"iz":"novejse gradnje"}',   // (a key of a build this one does not know yet: left alone)
  };
  {
    const { ctx, page } = await open(recent);
    const a = await dump(page);
    const lost = Object.keys(recent).filter(k => PROG.test(k) && !(k in a));
    T.check('a recent build\'s progress: every key is still there after the update', lost.length === 0, lost.join(', '));
    const s = J(a, 'tdgp-settings'), s0 = J(recent, 'tdgp-settings');
    const keep = ['sound', 'music', 'lang', 'name', 'carId', 'color', 'vibrate', 'track', 'quali', 'damage', 'difficulty', 'assist', 'zoom', 'phys', 'weather', 'season', 'length', 'tower', 'saver', 'upg'];
    const chg = keep.filter(k => !same(s[k], s0[k]));
    T.check('the settings as they were (the car, the colour, the language, qualifying, damage, the physics, the upgrades ...)', s && chg.length === 0, chg.map(k => k + ': ' + JSON.stringify(s0[k]) + ' -> ' + JSON.stringify(s[k])).join('; '));
    const c = J(a, 'tdgp-career'), c0 = J(recent, 'tdgp-career');
    T.check('the career: its money, earnings, races, wins, cars, upgrades, rival and path as they were', c && c.v === 1 && ['on', 'money', 'earned', 'races', 'wins', 'cars', 'upg', 'rival', 'pot'].every(k => same(c[k], c0[k])), JSON.stringify(c));
    const others = ['tdgp-records', 'tdgp-stats', 'tdgp-champ', 'tdgp-school', 'tdgp-tips', 'rra-misije', 'apex-garage', 'tdgp-ghost-pikes@cs', 'tdgp-x-prihodnost'].filter(k => !same(J(a, k) ?? a[k], J(recent, k) ?? recent[k]));
    T.check('the records, stats, championship, school, hints, missions, garage profile, the ghost and an unknown key: each as it was', others.length === 0, others.map(k => k + ': ' + String(a[k]).slice(0, 300)).join(' | '));
    const g = await page.evaluate(() => ({ st: window.__game.stats }));
    T.check('the game reads them: its stats are the saved ones', g.st && g.st.races === 41 && g.st.km === 812.5 && g.st.ach.win === day, JSON.stringify(g.st && { races: g.st.races, km: g.st.km, ach: g.st.ach }));
    await reload(page);
    const b = await dump(page);
    T.check('the next update (the page loaded again): nothing changes', diff(a, b).length === 0, diff(a, b).join(', '));
    await ctx.close();
  }

  /* ---- 2. a very old build: before the one-time moves; they run once, the rest is kept ---- */
  const old = {
    'tdgp-settings': JSON.stringify({ sound: 0, lang: 'en', name: 'Stari', car: 3, color: 5, camera: 'iso', zoom: 0.8, assist: 0, quali: 1, damage: 2, phys: 'rally', difficulty: 2, vibrate: 1,
      track: 'jezero', crNB: 1, upg: Object.assign({ [other]: lvl([1, 2, 0, 3]) }, meta.ret ? { [meta.ret.id]: lvl([2, 0, 0, 0]) } : {}) }),
    'tdgp-career': JSON.stringify({ v: 1, on: true, money: 765432, earned: 900000, races: 12, wins: 3, cars: [other].concat(meta.ret ? [meta.ret.id] : []), upg: Object.assign({ [other]: lvl([2, 2, 2, 2]) }, meta.ret ? { [meta.ret.id]: lvl([3, 0, 1, 0]) } : {}) }),
    'tdgp-records': JSON.stringify({ bestLap: 61.5, bestRace: 320.25, bestPos: 2 }),
    'tdgp-stats': JSON.stringify({ v: 1, km: 99.5, races: 12, wins: 3, tracks: { jezero: 12 }, ach: { first: day } }),
    'tdgp-school': JSON.stringify({ ['start@cs']: { best: 3.9, medal: 2 } }),
    'rra-misije': JSON.stringify({ '01': { stars: 2, best: 60.1, runs: 3 } }),
  };
  {
    const { ctx, page } = await open(old);
    const a = await dump(page);
    const s = J(a, 'tdgp-settings');
    T.check('a very old build\'s settings: kept (sound, language, name, difficulty, colour of the car kept), the one-time moves done (chase camera, Srednje, assist, qualifying off, damage Samo videz, the Nova physics (since v9 the default), the old knock rows gone)',
      s && s.sound === 0 && s.lang === 'en' && s.name === 'Stari' && s.difficulty === 2 && s.camera === 'chase' && s.zoom === 1.4 && s.assist === 2 && s.quali === 0 && s.damage === 1 && s.phys === 'nova' && !('crNB' in s) && s.vibrate === 2,
      JSON.stringify(s && { sound: s.sound, lang: s.lang, name: s.name, difficulty: s.difficulty, camera: s.camera, zoom: s.zoom, assist: s.assist, quali: s.quali, damage: s.damage, phys: s.phys, crNB: s.crNB, vibrate: s.vibrate }));
    const u = s && s.upg || {};
    T.check('its upgrades in the free game kept (a retired model\'s: its heir\'s)', same(u[other], lvl([1, 2, 0, 3])) && (!meta.ret || same(u[meta.ret.heir], lvl([2, 0, 0, 0]))), JSON.stringify(u));
    // (the career as the game reads it: kept on disk as it was until the game saves it, js/game.js careerLoad)
    const c = await page.evaluate(() => JSON.parse(JSON.stringify(window.__game.career)));
    const wantCars = [meta.car0, other].concat(meta.ret && meta.ret.heir !== other && meta.ret.heir !== meta.car0 ? [meta.ret.heir] : []);
    T.check('its career (v1 without the path): the money, earnings, races, wins and every car kept (the first car added, a retired one as its heir), the path added',
      c && c.money === 765432 && c.earned === 900000 && c.races === 12 && c.wins === 3 && wantCars.every(id => c.cars.includes(id)) && same(c.upg[other], lvl([2, 2, 2, 2])) && c.pot && c.pot.stopnja >= 1,
      JSON.stringify(c && { money: c.money, cars: c.cars, upg: c.upg, pot: c.pot }));
    const st = J(a, 'tdgp-stats'), sc = J(a, 'tdgp-school'), mi = J(a, 'rra-misije');
    T.check('its stats, school and missions kept', st && st.races === 12 && st.km === 99.5 && st.ach.first === day && same(sc, J(old, 'tdgp-school')) && same(mi, J(old, 'rra-misije')), JSON.stringify({ st, sc, mi }));
    // (the records: moved under Jezero once the game saves them; the game reads them so at once)
    const r = J(a, 'tdgp-records');
    const rj = r && (r.tracks ? r.tracks.jezero : r);
    T.check('its old flat records: Jezero\'s best lap, race and place, kept', rj && rj.bestLap === 61.5 && rj.bestRace === 320.25 && rj.bestPos === 2, String(a['tdgp-records']));
    // a choice made after the one-time moves: qualifying on, damage Vklop; the next update keeps it
    await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.quali = 1; s.damage = 2; localStorage.setItem('tdgp-settings', JSON.stringify(s)); });
    const a2 = await dump(page);
    await reload(page);
    const b = await dump(page), s2 = J(b, 'tdgp-settings');
    T.check('the next update: nothing changes, the one-time moves do not run again (qualifying on and damage Vklop, chosen after them, kept)', diff(a2, b).length === 0 && s2.quali === 1 && s2.damage === 2, diff(a2, b).map(k => k + ': ' + String(b[k]).slice(0, 200)).join(' | '));
    await ctx.close();
  }

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
