// The statistics, a ghost shared with a friend, the profile moved to another phone. A race at the track on
// autopilot: the numbers counted (a race, km, time, the track). Its flying lap's ghost shared from the leaderboard as a link (a #duh=... address, deflated) and as a file; a
// second phone (a fresh profile) opens the link: the friend's ghost kept for the track, the track chosen, and in a race there it drives
// orange with the friend's name over it on the flying laps; brought in from the file too. The profile exported to a file and imported on
// the second phone (asked first): after the game starts again it has the first one's records, stats, career and ghost.
//   node tests/browser/share.test.mjs
import fs from 'node:fs';
import { serve, launch, openGame, NAV_MS, startTrack, driveToResults, checker, PROGA, DRUGA, SKRITA, progaIme, progaRec } from './lib.mjs';

const T = checker('share');
const srv = await serve();
const browser = await launch();
try {
  const A = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: PROGA, name: 'Ana' }, { width: 390, height: 844 });
  const pa = A.page;
  await pa.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: srv.base });

  // 1. a race to the line: the numbers
  await startTrack(pa, PROGA);
  await driveToResults(pa);   // (on autopilot; stuck against the barrier, put back on the road: lib.mjs)
  const s1 = await pa.evaluate(() => ({ st: window.__game.stats, len: window.__game.race.track.len * window.__game.race.laps / 1000 }));
  T.check('a race counted: 1 race, the km (the length of the race), the time, the track', s1.st.races === 1 && s1.st.km > s1.len * 0.85 && s1.st.km < s1.len * 1.5 && s1.st.time > 60 && s1.st.tracks[PROGA] === 1,
    JSON.stringify({ races: s1.st.races, km: s1.st.km, time: s1.st.time }));

  // 2. the ghost of the flying lap shared: a link and a file
  await pa.evaluate(() => { const g = window.__game; g.onAction('to-title'); g.onAction('to-board'); });
  await pa.waitForTimeout(300);
  const b1 = await pa.evaluate(() => ({ box: document.querySelector('.gh-box').innerText.replace(/\s+/g, ' '), acts: [...document.querySelectorAll('.gh-box [data-act]')].map(b => b.dataset.act) }));
  await pa.evaluate(() => window.__game.onAction('gh-link')); await pa.waitForFunction(() => window.__game.ghostLink, null, { timeout: 30000 }).catch(() => 0); await pa.waitForTimeout(800);   // (the link is packed in the background: on a busy machine over 0.8 s)
  const link = await pa.evaluate(() => window.__game.ghostLink), clip = await pa.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  T.check('the leaderboard: the player\'s ghost (a flying lap) to share (a link, a file, a challenge); the link (#duh=..., under 16 000 characters) copied', /Tvoj duh: \d\d:\d\d\.\d{3} \(leteči krog\)/.test(b1.box) && b1.acts.join() === 'gh-link,gh-file,gh-chal,gh-import' && /#duh=[\w-]{200,}$/.test(link || '') && link.length < 16000 && clip === link,
    JSON.stringify({ b1, len: link && link.length }));
  const [dl] = await Promise.all([pa.waitForEvent('download'), pa.evaluate(() => window.__game.onAction('gh-file'))]);
  const gpath = await dl.path(), gfile = JSON.parse(fs.readFileSync(gpath, 'utf8'));
  T.check('the ghost as a file (duh-<track>-....json: a ghost of the game, its track, the name)', dl.suggestedFilename().startsWith(`duh-${PROGA}-`) && gfile.kind === 'ghost' && gfile.track === PROGA && gfile.name === 'Ana' && gfile.ghost && gfile.ghost.lap === 1, dl.suggestedFilename());

  // 3. the profile to a file
  await pa.evaluate(() => window.__game.onAction('to-title'));
  const [pd] = await Promise.all([pa.waitForEvent('download'), pa.evaluate(() => window.__game.onAction('prof-export'))]);
  const ppath = await pd.path(), prof = JSON.parse(fs.readFileSync(ppath, 'utf8'));
  T.check('the profile as a file: every saved thing (settings, records, stats, the ghost)', /^real-roads-atlas-profil-\d{8}\.json$/.test(pd.suggestedFilename()) && prof.kind === 'profile' && ['tdgp-settings', 'tdgp-records', 'tdgp-stats', 'tdgp-ghost-' + progaRec() + '@cs'].every(k => typeof prof.data[k] === 'string') && !prof.data['tdgp-noadapt'],
    JSON.stringify(Object.keys(prof.data || {})));

  // 4. a second phone opens the link: the friend's ghost in a race at the track
  // (the first phone is done: closed, or its title goes on drawing all the while; with it the second one's first frame, which the ghost waits
  // for, took 11 s on two cores, 6.5 s without it)
  await pa.close();   // (the page alone: its context keeps the two downloaded files, brought in below)
  // (what became of the link, said when the ghost does not come: when it was unpacked, stored, the last message, the last frame; K1721)
  const potDuha = () => { const P = window.__duh = { frames: 0 }, now = () => Math.round(performance.now()), D = window.DecompressionStream, set = Storage.prototype.setItem;
    window.DecompressionStream = class extends D { constructor(f) { super(f); P.unpack = now(); } };
    Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('tdgp-fghost-')) P.store = now(); return set.call(this, k, v); };
    const f = () => { P.frames++; P.frame = now(); requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const B = await openGame(browser, srv.base + '/index.html' + link.slice(link.indexOf('#')), { quality: 'normal', shadows: 0, camera: 'chase', track: DRUGA }, { width: 390, height: 844 }, { init: potDuha });
  const pb = B.page;
  // (polled every 250 ms, not on the page's frames: on a slow machine the title draws only a few frames in 20 s, the ghost long kept by then)
  // (as long as the opening itself, NAV_MS: the ghost is stored only after the first frame, one long task on software WebGL)
  await pb.waitForFunction(() => !!localStorage.getItem('tdgp-fghost-' + PROGA), null, { timeout: NAV_MS, polling: 250 }).catch(async (e) => {
    const st = await Promise.race([pb.evaluate(() => JSON.stringify(Object.assign({ now: Math.round(performance.now()), hash: location.hash.length, toast: document.getElementById('toast').textContent }, window.__duh))).catch(x => String(x)),
      new Promise(res => setTimeout(() => res('no answer in 10 s: the page is busy'), 10000))]);
    throw new Error('the ghost of the link not stored: ' + String(e.message || e).split('\n')[0] + ' | ' + st + ' | page errors: ' + (B.errors.slice(0, 5).join(' ; ') || 'none'), { cause: e });
  });
  const g1 = await pb.evaluate(() => ({ duh: window.__duh, track: window.__game.S.track, hash: location.hash, toast: document.getElementById('toast').textContent, stored: JSON.parse(localStorage.getItem('tdgp-fghost-' + PROGA)) }));
  T.check('the link opened: the friend\'s ghost kept for the track, the track chosen, a message; the address cleaned', g1.track === PROGA && g1.hash === '' && g1.toast.includes('Duh igralca Ana na progi ' + progaIme()) && g1.stored.name === 'Ana' && g1.stored.ghost.lap === 1, JSON.stringify({ ms: [g1.duh.unpack, g1.duh.store], track: g1.track, hash: g1.hash, toast: g1.toast }));   // (ms: the link unpacked, the ghost stored, from the page's start: the wait is long, so a slower title shows here; K1739)
  await startTrack(pb, PROGA);
  // (the race paused all along: it goes on only in the autopilot's steps, the two frames after each drawn with the race still, the ghost
  // where its run is at that moment; run in those frames, the race had the car with no one at the wheel, on a slow machine up to a
  // fifth of a second a step, and a car driven into a wall stays there: the player's car is never put back on the road;
  // the autopilot's car standing over 3 s is put back here, as the game does with the other cars: the check is of the ghost; resc = how often; K1739)
  const seen = await pb.evaluate(async () => { const g = window.__game, out = []; let resc = 0; g.pause();
    for (let k = 0; k < 150 && out.filter(o => o.vis).length <= 5; k++) { g.sim(1, true); const C = g.race.player; if (C.stuckT > 3) { g.race.rescue(C); resc++; } await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const f = Render.ghostF; out.push({ lap: g.race.player.lap, vis: !!(f && f.visible), tag: f && f.tag }); }
    const P = g.race.player;
    return { gf: g.ghostF, vis: out.filter(o => o.vis).length, lap1: out.filter(o => o.lap === 1 && o.vis).length, tag: (out.find(o => o.tag) || {}).tag, n: out.length, lap: P.lap, s: Math.round(P.q.s), resc, speed: Math.round(P.speed) }; });
  T.check('in the race: the friend\'s ghost drives on the flying laps (from lap 2), orange with "Ana" and the lap time over it', seen.gf && seen.gf.name === 'Ana' && seen.gf.lap && seen.vis > 3 && seen.lap1 === 0 && /^Ana \d:\d\d\.\d{3}$/.test(seen.tag || ''), JSON.stringify(seen));
  await pb.evaluate(() => { const g = window.__game; g.resume(); g.onAction('to-title'); });

  // 5. from the file too (the friend's ghost deleted first)
  await pb.evaluate(() => { localStorage.removeItem('tdgp-fghost-' + PROGA); window.__game.onAction('to-board'); });
  await pb.waitForTimeout(300);
  const [fc] = await Promise.all([pb.waitForEvent('filechooser'), pb.evaluate(() => window.__game.onAction('gh-import'))]);
  await fc.setFiles(gpath); await pb.waitForFunction(() => localStorage.getItem('tdgp-fghost-' + PROGA) && /Duh prijatelja/.test(document.querySelector('.gh-box').innerText), null, { timeout: 15000 }).catch(() => {});
  const g2 = await pb.evaluate(() => ({ stored: !!localStorage.getItem('tdgp-fghost-' + PROGA), box: document.querySelector('.gh-box').innerText.replace(/\s+/g, ' ') }));
  T.check('a ghost from a file: kept, shown on the leaderboard (Duh prijatelja: Ana)', g2.stored && /Duh prijatelja: Ana · \d\d:\d\d\.\d{3}/.test(g2.box), JSON.stringify(g2));

  // 6. the profile imported on the second phone (asked first): the first one's saved game after the restart
  pb.on('dialog', (d) => d.accept());
  await pb.evaluate(() => window.__game.onAction('to-title'));
  const [pc] = await Promise.all([pb.waitForEvent('filechooser'), pb.evaluate(() => window.__game.onAction('prof-import'))]);
  await Promise.all([pb.waitForNavigation({ timeout: 60000 }), pc.setFiles(ppath)]);
  await pb.waitForFunction(() => window.__game, null, { timeout: 180000 });
  const p2 = await pb.evaluate(() => ({ name: window.__game.S.name, races: window.__game.stats.races, rec: JSON.parse(localStorage.getItem('tdgp-records')).tracks[progaRec() + '@cs'], ghost: !!localStorage.getItem('tdgp-ghost-' + progaRec() + '@cs'), friend: !!localStorage.getItem('tdgp-fghost-' + PROGA) }));
  // (the test's own start-up script writes the settings again at every load, so the name is not compared)
  T.check('the profile imported: the stats, the records and the ghost of the first phone (the second\'s own things replaced)', p2.races === 1 && p2.rec && p2.rec.bestLap > 0 && p2.ghost && !p2.friend, JSON.stringify(p2));

  T.check('no page errors', A.errors.length === 0 && B.errors.length === 0, A.errors.concat(B.errors).slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
