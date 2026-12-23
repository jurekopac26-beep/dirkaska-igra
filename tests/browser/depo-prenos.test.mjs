// A track's download fails after the game has already changed its state for the race (the lazy scripts, js/leno.js; ensureTrack's fail in
// js/game.js). Each request undoes only what it set itself.
// - the truck depot's race: the lent truck back, the player's own car and the car rented before in the settings and in the saved career; two
//   races asked in a row: the newer one keeps its truck; with the network back the same race starts in the truck; the truck back once left
//   or driven to the end, the car rented before not lost with it, given back once and never into a new career
// - Prvič na cesti's first race and a mission: the next race on another track is the player's own, not with their options
//   node tests/browser/depo-prenos.test.mjs
import { serve, launch, openGame, checker, driveToResults } from './lib.mjs';

const T = checker('a track that does not load: the state before it');
const srv = await serve();
const browser = await launch();
const save = { v: 2, on: true, money: 0, earned: 0, races: 0, wins: 0, cars: ['levs'], upg: { levs: { motor: 0, gume: 0, zavore: 0, aero: 0 } }, pot: { stopnja: 6, pokali: {}, cilji: {}, prve: [], km: {} } };
const until = (p, fn, arg, ms = 90000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 100 }).then(h => h.jsonValue());
const file = (id) => new RegExp('/js/tracks/' + id + '\\.js');
const cut = (p, id) => p.route(file(id), r => r.abort('internetdisconnected')), back = (p, id) => p.unroute(file(id));
const act = (p, a) => p.evaluate((a) => window.__game.onAction(a), a);
const failed = (p) => until(p, () => document.getElementById('loading').classList.contains('off') && /^Proge ni bilo mogoče naložiti/.test(document.getElementById('toast').textContent));
// (the settings and the career written once, not over the game's own saves when the page opens again)
const SET = { sound: 0, comm: 0, quali: 0, faults: 0, hlv: 0, carDet: 'normal', damage: 2, tower: 2, track: 'jezero', crV: 0, quality: 'normal', shadows: 0, carId: 'levs', carV: 3, rivals: 3 };
const once = (o) => Object.entries(o).map(([k, v]) => `if (!localStorage.getItem('${k}')) localStorage.setItem('${k}', ${JSON.stringify(JSON.stringify(v))});`).join('\n');
const open = (career) => openGame(browser, srv.base + '/index.html', null, { width: 360, height: 300 }, { lazy: true, context: { serviceWorkers: 'block' }, init: { content: once(Object.assign({ 'tdgp-settings': SET }, career && { 'tdgp-career': career })) } });
// the car now and the saved one, the rent now and the saved one
const st = (p) => p.evaluate(() => { const g = window.__game, c = JSON.parse(localStorage.getItem('tdgp-career')), id = (k) => Core.MODELS[k] && Core.MODELS[k].id;
  const sets = JSON.parse(localStorage.getItem('tdgp-settings') || '{}');
  return { car: id(g.S.car), saved: sets.carId || null, rent: (g.career.rent || {}).id || null, savedRent: (c.rent || {}).id || null, race: !!g.race, cls: Core.MODELS[g.S.car].cat }; });
const is = (s, car, rent) => s.car === car && s.saved === car && s.rent === rent && s.savedRent === rent;
const depo = (p, ...ids) => p.evaluate((ids) => { document.getElementById('toast').textContent = ''; return ids.map(id => window.__game.kariera().mesta.start(id)); }, ids);
const racing = (p, id) => until(p, (id) => { const r = window.__game.race; return r && r.track.def.id === id && document.getElementById('loading').classList.contains('off') && { car: Core.MODELS[window.__game.S.car].id, model: r.player.model && r.player.model.id, n: r.cars.length, laps: r.laps, mission: typeof Missions !== 'undefined' && !!Missions.run }; }, id);
const J = JSON.stringify;
try {
  {
    const { page: p, ctx } = await open(save);
    // the player's own car, another one rented in the garage, every depot race open (won once)
    const own = 'levs', rent = await p.evaluate(() => {
      const g = window.__game, r = Core.MODELS.find(m => m.cat !== window.KarieraMesta.DEPO_CAT && !m.retired && m.id !== 'levs').id, c = JSON.parse(localStorage.getItem('tdgp-career'));
      c.rent = { id: r }; for (const d of g.kariera().mesta.depo.dirke) c.pot.pokali[d.id] = 1;
      localStorage.setItem('tdgp-career', JSON.stringify(c)); return r;
    });
    const again = async () => { await p.reload(); await p.waitForFunction(() => window.__game && window.__game.career && document.getElementById('loading').classList.contains('off'), null, { timeout: 120000 }); };
    await again(); const s0 = await st(p);
    T.check('the own car, another one rented', is(s0, own, rent), J(s0));
    const [lazy, truck] = await p.evaluate(() => [window.__game.kariera().mesta.depo.dirke.filter(d => d.stanje !== 'zaklenjen' && !Core.trackLoaded(d.tracks[0])).map(d => ({ id: d.id, track: d.tracks[0] })), window.KarieraMesta.DEPO_CAT]);
    const [x, y] = lazy;
    T.check('two open depot races on tracks not loaded yet', lazy.length >= 2, J(lazy));

    // 1. the track does not load
    await cut(p, x.track); const r1 = await depo(p, x.id), lent = await st(p);
    T.check('the depot race asked: the lent truck', r1[0] === true && lent.cls === truck && lent.rent === lent.car, J(lent));
    await failed(p); const s1 = await st(p);
    T.check('the track did not load: the own car and the rent from before back, saved too', !s1.race && is(s1, own, rent), J(s1));

    // 2. two in a row: the first one dropped by the second must not take the second one's truck
    await cut(p, y.track); await depo(p, x.id, y.id); const s2 = await st(p);
    T.check('a second depot race asked while the first loads: its truck stays', s2.cls === truck && s2.rent === s2.car, J(s2));
    await failed(p); const s3 = await st(p);
    T.check('the second did not load either: the own car and the rent back', is(s3, own, rent), J(s3));

    // 3. the network back: the same race, left before its end
    await back(p, x.track); await back(p, y.track); await depo(p, x.id); const g1 = await racing(p, x.track), s4 = await st(p);
    T.check('tried again with the network back: the race in the truck', s4.cls === truck && g1.car === s4.car && g1.n > 1, J([g1, s4]));
    await act(p, 'to-title'); const s5 = await st(p);
    T.check('the race left: the own car and the rent back', !s5.race && is(s5, own, rent), J(s5));

    // 4. the failed race, then the page opened again: nothing of the truck in the saves
    const z = lazy[2] || y; await again(); await cut(p, z.track); await depo(p, z.id); await failed(p); await again(); const s8 = await st(p);
    T.check('failed, the page opened again: the own car and the rent', is(s8, own, rent), J(s8));
    await back(p, z.track);

    // 5. the ordinary way: a race driven to its results, back to the title; the garage's rent then used in a race is gone for good
    const drive = async () => { await driveToResults(p, { max: 600 }); const r = await st(p); await act(p, 'to-title'); return [r, await st(p)]; };
    await depo(p, x.id); await racing(p, x.track); const s6 = await st(p), [e1, s7] = await drive();
    T.check('a race driven to the end: the truck in it, the rent back at the results', s6.cls === truck && s6.rent === s6.car && e1.rent === rent && e1.savedRent === rent, J([s6, e1]));
    T.check('back to the title: the own car and the rent', is(s7, own, rent), J(s7));
    await p.evaluate((id) => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.S.track = 'jezero'; g.onAction('start'); }, rent);
    const g2 = await racing(p, 'jezero'), [, s9] = await drive();
    T.check('a race in the garage\'s rented car: its rent over', g2.car === rent && !s9.rent && !s9.savedRent, J([g2, s9]));
    await p.evaluate(() => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === 'levs'); });
    await depo(p, x.id); await racing(p, x.track); const [e2, s10] = await drive();
    T.check('a depot race with no rent before it: none after it, the used one not back', !e2.rent && !e2.savedRent && is(s10, own, null), J([e2, s10]));

    // 6. a new career begun while the depot's race is on: the old career's rent does not come into it
    await p.evaluate((r) => { window.__game.career.rent = { id: r }; }, rent);
    await depo(p, x.id); await racing(p, x.track); await act(p, 'career-reset'); await act(p, 'career-reset');
    const s11 = await st(p); await act(p, 'to-title'); const s12 = await st(p);
    T.check('a new career begun meanwhile: no rent in it', !s11.rent && !s12.rent && !s12.savedRent, J([s11, s12]));
    await ctx.close();
  }
  // 7. Prvič na cesti's first race and a mission that do not load: the next race the player's own (4 cars, no mission)
  for (const [name, id, go] of [['the first race (Prvič na cesti)', 'rbring', () => window.__game.onAction('prvi-race')], ['a mission', 'pikes', () => Missions.start('04')]]) {
    const { page: p, ctx } = await open(null);
    if (id === 'pikes') { await act(p, 'to-missions'); await until(p, () => typeof Missions !== 'undefined' && !!Missions.byId('04')); }
    await cut(p, id); await p.evaluate(go); await failed(p);
    if (id === 'pikes') {   // (asked twice in a row: the second request keeps its mission)
      await back(p, id); await p.evaluate(() => { Missions.start('04'); Missions.start('04'); }); const m = await racing(p, id);
      T.check('the mission asked twice with the network back: its own race', m.mission && m.n === 1, J(m));
      await act(p, 'to-title'); await p.evaluate(() => { document.getElementById('toast').textContent = ''; });
      await cut(p, 'nring'); await p.evaluate(() => Missions.start('54')); await failed(p);
    }
    await p.evaluate(() => { const g = window.__game; g.S.track = 'jezero'; g.onAction('start'); });
    const r = await racing(p, 'jezero');
    T.check(name + ' did not load: the next race is the player\'s own', r.n === 4 && !r.mission, J(r));
    await ctx.close();
  }
} catch (e) { T.check('the test ran to its end', false, e.stack); } finally { await browser.close(); srv.close && srv.close(); }
T.done();
