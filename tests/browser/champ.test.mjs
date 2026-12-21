// The championship (Prvenstvo), played through the menus: the choice of a series; its first round driven to the finish (on
// autopilot) with the points on the results; the standings (every driver, the player's points as the place gives them) and the next
// round on the next track; the championship kept over a reload of the page (the title button shows the round); a round left
// before the finish does not count, a restart drives the same round again; giving it up takes a second tap; the last round of a
// series ends it: the final standings and the record of the series. A championship has 19 rivals (20 cars) in every round; one kept
// before there were 19 (no field size saved) goes on with its 12. The cups of the frozen tracks (test, pending: Domači pokal, Kratke
// proge) stay behind NEUPORABNO as on main, but the tests leave them out (O-28-56, decision C on #1275); Prvenstvo shows Legende and Veliko prvenstvo.
//   node tests/browser/champ.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('championship');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', name: 'Ana' });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);
  const raceOn = (id, round) => page.waitForFunction(([id, round]) => { const g = window.__game; return !!(g.race && g.race.track.def.id === id && g.race.champ && g.race.champ.round === round); }, [id, round], { timeout: 90000 });
  // drive the race on screen to its results (autopilot), then read them
  const finish = () => page.evaluate(async () => {
    const g = window.__game;
    for (let i = 0; i < 700 && g.phase !== 'done'; i++) { g.sim(1, true); if (i % 10 === 0) await new Promise(r => setTimeout(r, 0)); }
    await new Promise(r => setTimeout(r, 400));
    const rows = [...document.querySelectorAll('#res-table tbody tr')], me = rows.findIndex(r => r.classList.contains('me'));
    return { screen: g.screen, phase: g.phase, head: [...document.querySelectorAll('#res-table thead th')].map(t => t.textContent).join(','), pos: me + 1,
      myPts: me >= 0 ? rows[me].lastElementChild.textContent : null, sub: document.getElementById('res-sub').textContent, btn: document.getElementById('res-restart').dataset.act + ':' + document.getElementById('res-restart').textContent };
  });
  const standings = () => page.evaluate(() => {
    const g = window.__game, rows = [...document.querySelectorAll('#ch-body tbody tr')];
    return { screen: g.screen, tag: document.getElementById('ch-tag').textContent, go: document.getElementById('ch-go').textContent, rows: rows.length,
      me: rows.map(r => r.classList.contains('me') ? r.children[1].textContent + ':' + r.children[3].textContent : '').filter(Boolean)[0],
      chips: [...document.querySelectorAll('.ch-rounds li')].map(l => l.className || '-').join(','), final: !!document.querySelector('.ch-final'),
      saved: JSON.parse(localStorage.getItem('tdgp-champ') || 'null') };
  });
  const PTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

  // 1. the choice of a series: the cups of version 1.0, their hidden tracks left out; behind NEUPORABNO the two of the test tracks
  const cards = () => page.evaluate(() => ({ screen: window.__game.screen, cards: [...document.querySelectorAll('[data-champ]')].map(b => b.dataset.champ + (b.classList.contains('sel') ? '*' : '')),
    go: document.getElementById('ch-go').textContent, quit: document.getElementById('ch-quit').classList.contains('off'),
    hid: [...document.querySelectorAll('[data-champ] .ttracks')].flatMap(e => e.textContent.split(' · ')).filter(n => Core.TRACKS.some(d => (d.test || d.pending) && Lang.of(d, 'name') === n)) }));
  await act('to-champ'); await page.waitForTimeout(300);
  const pick = await cards();
  T.check('Prvenstvo: the series to choose from (the first one chosen: Legende, then Veliko prvenstvo), no hidden track in a series; no "Opusti" before one starts', pick.screen === 'champ' && pick.cards.join() === 'legende*,veliko' &&
    !pick.hid.length && pick.go === 'Začni prvenstvo' && pick.quit, JSON.stringify(pick));
  // (the cups behind NEUPORABNO, of the frozen tracks: in the game as on main, left out of the tests, O-28-56, decision C on #1275)

  // 2. "Legende": round 1 on its first track, driven to the finish; the points on the results
  await page.evaluate(() => document.querySelector('[data-champ="legende"]').click());
  await act('champ-go'); await raceOn('bathurst', 0);
  const r1 = await finish();
  const p1 = PTS[r1.pos - 1] || 0;
  T.check('round 1 (Bathurst): results with a points column, the points of the place, on to the standings', r1.screen === 'results' && /Točke$/.test(r1.head) && r1.myPts === (p1 ? '+' + p1 : '') && /Legende: \+\d+ točk/.test(r1.sub) && r1.btn === 'to-champ:Lestvica prvenstva',
    JSON.stringify(r1));

  // 3. the standings: every driver, the player's points, round 2 next; kept in the browser
  await page.evaluate(() => document.getElementById('res-restart').click()); await page.waitForTimeout(300);
  const s1 = await standings();
  T.check('standings after round 1: 20 drivers (19 rivals), the player with the points of the place, round 2 (Spa) next, saved with its field size', s1.screen === 'champ' && s1.rows === 20 && s1.saved && s1.saved.n === 19 && s1.me === 'Ana:' + p1 && s1.tag === 'dirka 2/4' &&
    /^Naslednja dirka: Spa/.test(s1.go) && s1.chips.startsWith('done,next') && s1.saved && s1.saved.rounds.length === 1 && s1.saved.rounds[0].order.length === 20, JSON.stringify(s1));

  // 4. a reload of the page: the championship is still there, the title button shows the round
  await page.reload(); await page.waitForFunction(() => !!(window.__game && window.__game.screen === 'title'), null, { timeout: 30000 }); await page.waitForTimeout(500);
  const title = await page.evaluate(() => document.getElementById('btn-champ').textContent);
  await act('to-champ'); await page.waitForTimeout(300);
  const s2 = await standings();
  T.check('after a reload: "Prvenstvo · 2/4" on the title screen, the same standings', title === 'Prvenstvo · 2/4' && s2.me === 'Ana:' + p1 && s2.go === s1.go, `title "${title}", ${JSON.stringify(s2)}`);

  // 5. round 2: a restart drives the same round again; left before the finish, it does not count
  await act('champ-go'); await raceOn('spa', 1);
  await page.evaluate(() => { window.__game.sim(12, true); });
  await act('restart'); await page.waitForTimeout(300);
  const again = await page.evaluate(() => { const g = window.__game; return { id: g.race.track.def.id, round: g.race.champ && g.race.champ.round, t: g.race.time }; });
  await page.evaluate(() => { window.__game.sim(12, true); });
  await act('to-title'); await act('to-champ'); await page.waitForTimeout(300);
  const s3 = await standings();
  T.check('round 2: a restart drives it again (Spa, round 2); left before the finish, not counted', again.id === 'spa' && again.round === 1 && again.t < 1 && s3.saved.rounds.length === 1 && s3.tag === 'dirka 2/4',
    `${JSON.stringify(again)}, rounds saved ${s3.saved.rounds.length}`);

  // 6. giving it up: the first tap asks, the second one does it
  await page.evaluate(() => document.getElementById('ch-quit').click()); await page.waitForTimeout(200);
  const ask = await page.evaluate(() => ({ btn: document.getElementById('ch-quit').textContent, saved: !!localStorage.getItem('tdgp-champ') }));
  await page.evaluate(() => document.getElementById('ch-quit').click()); await page.waitForTimeout(300);
  const gone = await page.evaluate(() => ({ saved: localStorage.getItem('tdgp-champ'), go: document.getElementById('ch-go').textContent, cards: document.querySelectorAll('[data-champ]').length }));
  T.check('"Opusti": asks first ("Res opustim?"), a second tap gives it up (the choice again: its kind, the cups behind NEUPORABNO)', ask.btn === 'Res opustim?' && ask.saved && gone.saved === null && gone.go === 'Začni prvenstvo' && gone.cards === 2, JSON.stringify({ ask, gone }));

  // 7. the last round of a series (Veliko prvenstvo): all but the last driven (the player 2nd, 1st, then 13th: no points), the last one to the finish
  await page.evaluate(() => {
    const K = Core.champKeys(12), ord = (p) => { const o = K.slice(1); o.splice(p - 1, 0, Core.PLAYER_KEY); return o; };
    const V = Core.CHAMPS.find(c => c.id === 'veliko').tracks.filter(id => { const d = Core.TRACKS.find(x => x.id === id); return !(d && (d.test || d.pending)); });   // (as the game offers it: its frozen tracks left out)
    localStorage.setItem('tdgp-champ', JSON.stringify({ v: 1, id: 'veliko', diff: 1, rounds: V.slice(0, -1).map((track, i) => ({ track, order: ord(i === 0 ? 2 : i === 1 ? 1 : 13) })) }));
  });
  await page.reload(); await page.waitForFunction(() => !!(window.__game && window.__game.screen === 'title'), null, { timeout: 30000 }); await page.waitForTimeout(500);
  await act('to-champ'); await page.waitForTimeout(300);
  const s4 = await standings();
  await act('champ-go'); const VL = await page.evaluate(() => Core.CHAMPS.find(c => c.id === 'veliko').tracks.filter(id => { const d = Core.TRACKS.find(x => x.id === id); return !(d && (d.test || d.pending)); })); await raceOn(VL[VL.length - 1], VL.length - 1);
  const old = await page.evaluate(() => window.__game.race.cars.length);
  const r4 = await finish();
  await page.evaluate(() => document.getElementById('res-restart').click()); await page.waitForTimeout(300);
  const s5 = await standings(), rec = await page.evaluate(() => (JSON.parse(localStorage.getItem('tdgp-records') || '{}').champ || {}).veliko || null);
  T.check('last round: the standings before it (43 points; a championship kept before there were 19 rivals: its 13 drivers, 13 cars in the round), the results lead to the final standings', s4.me === 'Ana:43' && s4.rows === 13 && old === 13 && s4.tag === `dirka ${VL.length}/${VL.length}` && r4.screen === 'results' && r4.btn === 'to-champ:Končna razvrstitev', `${s4.me}, ${s4.rows} rows, ${old} cars, ${s4.tag}, ${r4.btn}`);
  T.check('final standings: the championship over, the place shown, "Novo prvenstvo"; the best final place kept for the series', s5.final && s5.tag === 'končano' && s5.go === 'Novo prvenstvo' && s5.chips === VL.map(() => 'done').join() && rec && rec.best >= 1,
    JSON.stringify({ tag: s5.tag, go: s5.go, me: s5.me, rec }));
  await act('champ-go'); await page.waitForTimeout(200);
  const fresh = await page.evaluate(() => ({ saved: localStorage.getItem('tdgp-champ'), go: document.getElementById('ch-go').textContent }));
  T.check('"Novo prvenstvo": the finished one cleared, the choice of a series', fresh.saved === null && fresh.go === 'Začni prvenstvo', JSON.stringify(fresh));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('the test ran to the end', false, String(e && e.message || e).split('\n')[0]);
} finally {
  await browser.close(); await srv.close();
}
T.done();
