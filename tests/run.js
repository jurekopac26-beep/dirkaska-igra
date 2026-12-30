// Runs the test suites one after another (each in its own process) and prints a summary.
//   node tests/run.js           everything
//   node tests/run.js node      only the Node tests (physics, AI, races; ~4 min)
//   node tests/run.js browser   only the browser tests (Playwright; ~75 min with software WebGL)
//   node tests/run.js fleet     only the vehicle fleet (the render kit's rules, the garage's parts, the registry, every vehicle's handling, destruction and AI; how each is drawn; the car screen; ~30 min on GitHub)
//   node tests/run.js browser --shard 2/15        one share of a suite (GitHub runs the browser tests on 15 machines at once, see SECS)
//   node tests/run.js browser --shard 2/15 --list only print which tests that share has
//   node tests/run.js --related   only the tests related to what changed against main (npm run test:related; see RELATED below)
//                 a test passed on exactly this code is not run again: a stopped run, started again, goes on (PREJ below); --znova: every test
//                 the browser tests only named (they run on GitHub, CI_BRSKALNIK below); --brskalnik: here too
//   node tests/run.js --related --files js/lang.js,docs/proge/spa.md --list   the same for the files given (no git)
//   PROGE=kotor node tests/run.js --related   the tests over every track (PO_PROGAH) only on these; without PROGE on the tracks of a change
//                 of only tracks (tests/lib/krog.js), else on every track
//   node tests/run.js --koda      the fingerprint of the code under test (KODA_MD below): GitHub runs the heavy jobs once for each
//   node tests/run.js --dokumenti only the tests that read the .md files (MD_TESTS below): what GitHub runs when that code has passed
//   node tests/run.js --krog [--base <ref>] [--head <ref>]   which tests a change needs on GitHub (tests/lib/krog.js): only documents, only
//                 tracks (the short round) or everything; the commits from base (default: where the branch left main) to head (HEAD)
//   node tests/run.js --kratek seoul,spa [--files a,b] [node|browser] [--shard 1/4]   the short round of a change of only these tracks: the
//                 related tests and the tests over every track (PO_PROGAH) only on them (PROGE), testne-proge.test.js always
//   node tests/run.js --vzrok --od <sha> --padli <file>   the pull requests merged into main since that commit (the last green nightly
//                 round) that changed what the failed tests (their names in the file) test: GitHub's job Vzrok after a red nightly round
//   --quiet   only the failures (a failed test's FAIL lines and its last lines), one progress line for each test, and the summary
// A test that runs longer than TEST_TIMEOUT_MIN minutes (default 15), or than TEST_SLOW (default 4) times its usual time on GitHub (SECS)
// if that is longer, is stopped and counted as failed, so a hung test still ends with the summary (LIMIT_OF). TEST_PADLI=<file>: the
// failed tests' names are added to it, one a line (GitHub: for the job Vzrok).
'use strict';
const { spawn, spawnSync } = require('child_process');
const path = require('path');
// stdout as a pipe (spawnSync, `| head`) can be written asynchronously: process.exit right after --list then lost the end of the list on a busy
// machine (tests/shards.test.js saw 171 of 208 node tests), so every write waits until it is out
for (const s of [process.stdout, process.stderr]) if (s._handle && s._handle.setBlocking) s._handle.setBlocking(true);

// The suites node, fleet and browser come from the folders (tests/lib/nabor.js): a new test is not written here, nor its time or the files it
// is related to (its own @run lines, tests/README.md »Nov test«)
const NABOR = require('./lib/nabor.js').nabor(), SUITES = NABOR.SUITES;
if (NABOR.napake.length) { console.error('the tests\' suites (tests/lib/nabor.js):\n' + NABOR.napake.join('\n')); process.exit(2); }
// How long each browser test takes on GitHub (seconds, on a machine of middle speed: the median of three full rounds, main 22. 11. 2026,
// run 44994892896, and 23. 11. #1031 in eight shares, run 45153277100, and #953 in six, run 45165119735, each job's times divided by
// its speed, the median of time/SECS over its tests of 20 s or more; the machines were loaded, eight shares took 64-109 min and six
// 94-115 min, so they ran in ten shares of ~61 min; by 26. 12. 2026 the tests had grown to ~91 min a share, 100-160 min
// on the machines of run 51913858715 (1.15-1.7 times slower), two shares stopped at the job's 160 min: since then fifteen shares of ~63 min;
// perf's halves, memory3, online, llogara, sever, znamenitost-asfalt by that run):
// --shard deals the tests out by it (memory, memory2 and perf each in its own share), and a test's time limit grows with
// it (LIMIT_OF). Update it from the summaries when a test grows a lot (smoke, memory, perf, gfx and world grow with every track); a test not
// listed counts as DEF_SECS
// (menu: 1374 on 24. 11. 2026, main's 1294 plus the row's police chase side, ~80 s; one slow PR machine stopped it at 30 min; split in three
// on 27. 11. 2026, each part under 15 min: its share of the 1374 s by the parts' own times on a cloud session, 342, 312 and 344 s; 322 checks as before)
if (!SUITES.browser.includes('browser/seoul-okolica.test.mjs')) SUITES.browser.push('browser/seoul-okolica.test.mjs');   // (Seoul's wall, shelters and pavements; until the suites come from the folders)
const SECS = {
  'browser/memory.test.mjs': 1750, 'browser/memory4.test.mjs': 1370, 'browser/memory5.test.mjs': 1370, 'browser/memory3.test.mjs': 640, 'browser/perf.test.mjs': 2629, 'browser/perf-2.test.mjs': 5, 'browser/memory2.test.mjs': 2577, 'browser/smoke2.test.mjs': 540,
  'browser/smoke.test.mjs': 510, 'browser/smoke3.test.mjs': 520, 'browser/smoke4.test.mjs': 520, 'browser/smoke5.test.mjs': 520, 'browser/smoke6.test.mjs': 520, 'browser/crash.test.mjs': 1030, 'browser/crash-2.test.mjs': 1300, 'browser/menu.test.mjs': 700, 'browser/menu-2.test.mjs': 640, 'browser/menu-3.test.mjs': 660, 'browser/gfx.test.mjs': 560,
  'browser/garage.test.mjs': 1000, 'browser/garage-2.test.mjs': 900, 'browser/garage-3.test.mjs': 590, 'browser/garage-4.test.mjs': 460, 'browser/garage-5.test.mjs': 600, 'browser/garage-brez-dvigala.test.mjs': 300, 'browser/garaza-dirka.test.mjs': 310, 'browser/world.test.mjs': 860, 'browser/world2.test.mjs': 760, 'browser/world3.test.mjs': 760, 'browser/world4.test.mjs': 760, 'browser/gfx2.test.mjs': 510, 'browser/gfx3.test.mjs': 510, 'browser/gfx4.test.mjs': 510, 'browser/gfx5.test.mjs': 510, 'browser/gfx6.test.mjs': 510,
  'browser/garages.test.mjs': 656, 'browser/pitstats.test.mjs': 530, 'browser/covers.test.mjs': 520, 'browser/crew.test.mjs': 720,
  'browser/pitcam.test.mjs': 720, 'browser/okolje.test.mjs': 1000, 'browser/pitkit.test.mjs': 710, 'browser/hudcol.test.mjs': 358,
  'browser/sovoznik.test.mjs': 340, 'browser/cesta.test.mjs': 1000, 'browser/kolibri.test.mjs': 430, 'browser/notes.test.mjs': 310,
  'browser/pauseinfo.test.mjs': 309, 'browser/online.test.mjs': 900, 'browser/nova.test.mjs': 510, 'browser/pitahead.test.mjs': 242,
  'browser/pitreplay.test.mjs': 231, 'browser/carlow.test.mjs': 228, 'browser/lestvica.test.mjs': 228, 'browser/brez-uvoda.test.mjs': 260, 'browser/sever.test.mjs': 260, 'browser/llogara.test.mjs': 260, 'browser/znamenitost-asfalt.test.mjs': 530,
  'browser/kerb.test.mjs': 222, 'browser/zastave.test.mjs': 217, 'browser/online4.test.mjs': 310, 'browser/look.test.mjs': 213,
  'browser/telefon.test.mjs': 200, 'browser/pitjoin.test.mjs': 201, 'browser/zaslon.test.mjs': 200, 'browser/marks.test.mjs': 300, 'browser/radio.test.mjs': 193,
  'browser/quali.test.mjs': 185, 'browser/look2.test.mjs': 182, 'browser/school.test.mjs': 172, 'browser/onchamp.test.mjs': 171,
  'browser/ljudje.test.mjs': 240, 'browser/pitrain.test.mjs': 151, 'browser/pad.test.mjs': 150, 'browser/sound.test.mjs': 148,
  'browser/zgumirana-linija.test.mjs': 146, 'browser/app.test.mjs': 144, 'browser/share.test.mjs': 144, 'browser/darktip.test.mjs': 143,
  'browser/tester.test.mjs': 200, 'browser/pits.test.mjs': 141, 'browser/flystart.test.mjs': 139, 'browser/replay.test.mjs': 139,
  'browser/sledi.test.mjs': 200, 'browser/sky.test.mjs': 137, 'browser/napake-zadnji.test.mjs': 131, 'browser/chal.test.mjs': 126,
  'browser/wheels.test.mjs': 260, 'browser/zabava.test.mjs': 123, 'browser/medvode-fence.test.mjs': 121, 'browser/redflag.test.mjs': 210,
  'browser/weather.test.mjs': 119, 'browser/neskoncna.test.mjs': 180, 'browser/prvi.test.mjs': 170, 'browser/repair.test.mjs': 250,
  'browser/ctrl.test.mjs': 108, 'browser/denarnica.test.mjs': 107, 'browser/boxwarn.test.mjs': 104, 'browser/seams.test.mjs': 104,
  'browser/fuel.test.mjs': 103, 'browser/medvode-net.test.mjs': 102, 'browser/roadside.test.mjs': 99, 'browser/pitlights.test.mjs': 98,
  'browser/kolibri-hud.test.mjs': 155, 'browser/slip.test.mjs': 97, 'browser/flags.test.mjs': 94, 'browser/newver.test.mjs': 91,
  'browser/nvschool.test.mjs': 91, 'browser/vnos.test.mjs': 90, 'browser/start.test.mjs': 85, 'browser/zivali.test.mjs': 85, 'browser/ptice.test.mjs': 310, 'browser/marbles.test.mjs': 81,
  'browser/carcull.test.mjs': 80, 'browser/napake-slika.test.mjs': 74, 'browser/faults.test.mjs': 73, 'browser/atmos.test.mjs': 71,
  'browser/career.test.mjs': 71, 'browser/hlvid.test.mjs': 70, 'browser/voices.test.mjs': 69, 'browser/rio.test.mjs': 68,
  'browser/camtilt.test.mjs': 67, 'browser/forecast.test.mjs': 62, 'browser/napake-seznami.test.mjs': 62, 'browser/napake.test.mjs': 61,
  'browser/nvfair.test.mjs': 61, 'browser/tyrebands.test.mjs': 61, 'browser/camshake.test.mjs': 58, 'browser/repro.test.mjs': 58, 'browser/vnos.test.mjs': 90,
  'browser/wear.test.mjs': 57, 'browser/lang.test.mjs': 55, 'browser/quick.test.mjs': 54, 'browser/boards.test.mjs': 110,
  'browser/pitexit.test.mjs': 52, 'browser/rivals.test.mjs': 52, 'browser/shramba.test.mjs': 52, 'browser/profil.test.mjs': 60, 'browser/medvode-castle.test.mjs': 51,
  'browser/napake-posnetek.test.mjs': 51, 'browser/nalaganje-vmes.test.mjs': 110, 'browser/denar.test.mjs': 50, 'browser/drag.test.mjs': 50, 'browser/medvode-props.test.mjs': 50,
  'browser/nvheli.test.mjs': 50, 'browser/pitswing.test.mjs': 50, 'browser/saver.test.mjs': 48, 'browser/fire.test.mjs': 47,
  'browser/hud.test.mjs': 47, 'browser/pitsound.test.mjs': 45, 'browser/aipits.test.mjs': 44, 'browser/ostrenje.test.mjs': 44,
  'browser/pitstop.test.mjs': 43, 'browser/hakone.test.mjs': 42, 'browser/napake-samodejno.test.mjs': 42, 'browser/tower.test.mjs': 41,
  'browser/m29.test.mjs': 40, 'browser/pitout.test.mjs': 40, 'browser/napake-zastavice.test.mjs': 39, 'browser/townsville.test.mjs': 39, 'browser/mombasa-stavbe.test.mjs': 39,
  'browser/soj.test.mjs': 110, 'browser/vecer.test.mjs': 39, 'browser/m40.test.mjs': 38, 'browser/nvride.test.mjs': 38, 'browser/missions.test.mjs': 36,
  'browser/champ.test.mjs': 35, 'browser/nvwater.test.mjs': 33, 'browser/haptics.test.mjs': 31, 'browser/pitfight.test.mjs': 30,
  'browser/padec.test.mjs': 25, 'browser/m39.test.mjs': 23, 'browser/m09.test.mjs': 22, 'browser/ngorongoro.test.mjs': 22,
  'browser/m04.test.mjs': 21, 'browser/kariera-pot.test.mjs': 20, 'browser/atlas-telefon.test.mjs': 190, 'browser/m02.test.mjs': 20, 'browser/m30.test.mjs': 20,
  'browser/m33.test.mjs': 20, 'browser/m26.test.mjs': 19, 'browser/m35.test.mjs': 19, 'browser/m48.test.mjs': 19,
  'browser/m50.test.mjs': 19, 'browser/m52.test.mjs': 19, 'browser/m53.test.mjs': 19, 'browser/m01.test.mjs': 18,
  'browser/m06.test.mjs': 18, 'browser/m08.test.mjs': 18, 'browser/m10.test.mjs': 18, 'browser/m17.test.mjs': 18,
  'browser/m43.test.mjs': 18, 'browser/m51.test.mjs': 18, 'browser/m37.test.mjs': 17, 'browser/m54.test.mjs': 17,
  'browser/m55.test.mjs': 17, 'browser/m07.test.mjs': 16, 'browser/m23.test.mjs': 16, 'browser/m34.test.mjs': 16,
  'browser/m45.test.mjs': 16, 'browser/m47.test.mjs': 16, 'browser/m11.test.mjs': 15, 'browser/m46.test.mjs': 15,
  'browser/m49.test.mjs': 15, 'browser/m19.test.mjs': 13,
  'browser/najboljse.test.mjs': 80,   // (Najboljše vožnje, docs/najboljse-voznje.md: 55 s on 11. 11. 2026 here, a run up Bâlea and tools/voznja.mjs)
  'browser/replay-cilj.test.mjs': 20,   // (the race behind the results after a replay: 17 s on 27. 11. 2026 here, a race round Jezero to its end and two replays)
  'browser/garaza-kariera-skoda.test.mjs': 250, 'browser/garaza-povsod.test.mjs': 300, 'browser/meni-kot-garaza.test.mjs': 30,   // (one car in the menu, the garage and the race; a session's container, 24. 12. 2026)
  'browser/poskodbe.test.mjs': 360, 'browser/poskodbe2.test.mjs': 500,   // (the crashes' damage, sections 1-6 and 7-10: 177 and 249 s alone in a session's container on 25. 12. 2026, on GitHub about twice that, estimated from the log of a round stopped at 1800 s in the one test they were)
  // (28. 12. 2026: the times of these, and of those above and in the tests' own @run lines that were over 1.3 times too short, from the logs of Hitri krog,
  // 26.-28. 12.: the middle one, divided by 1.25 for two at once; without a time a test counts as DEF_SECS and its share runs longer than the others)
  'browser/stavbe.test.mjs': 320, 'browser/promet.test.mjs': 160, 'browser/cene-nadgradenj.test.mjs': 200, 'browser/senca.test.mjs': 270,
  'browser/realizem4.test.mjs': 120, 'browser/trebevic-obcestje.test.mjs': 210, 'browser/svetloba.test.mjs': 340, 'browser/stik.test.mjs': 160,
  'browser/sled-zapah.test.mjs': 30,   // (the crashes' damage, and the latch of a knock's source while a rival's dents wait: docs/trki-realizem.md; measured in a session's container on M2, 7. 12. 2026, not yet in a round of main)
  'browser/sled-zemlje.test.mjs': 60,   // (the earth carried back onto the road: two races loaded at once; a session's container, 29. 12. 2026)
};
// The tests that go over every real track (trackIds: tests/lib/sim.js, tests/browser/lib.mjs): in the short round only over its tracks
// (PROGE). Every test that calls trackIds is here (tests/shards.test.js checks). PROGA_SECS: [s besides the tracks, s a track] on GitHub, for
// the short round's shares: with one track (Bâlea) measured on 9. 11. 2026, a track's share from SECS (5. 11., 43 real tracks then), on a
// machine of middle speed (docs/krog-testov.md)
const PO_PROGAH = ['golden.test.js', 'races.test.js', 'serpentine.test.js', 'lestvica.test.js', 'vrste.test.js', 'browser/smoke.test.mjs', 'browser/world.test.mjs', 'browser/perf.test.mjs', 'browser/gfx.test.mjs', 'browser/memory.test.mjs'];
const PROGA_SECS = { 'vrste.test.js': [10, 20], 'vrste-2.test.js': [5, 0], 'vrste-3.test.js': [5, 0], 'vrste-4.test.js': [5, 0], 'browser/memory.test.mjs': [474, 74], 'browser/smoke.test.mjs': [498, 28], 'browser/perf.test.mjs': [65, 46], 'browser/gfx.test.mjs': [50, 21], 'browser/gfx2.test.mjs': [5, 0], 'browser/gfx3.test.mjs': [5, 0], 'browser/gfx4.test.mjs': [5, 0], 'browser/gfx5.test.mjs': [5, 0], 'browser/gfx6.test.mjs': [5, 0], 'browser/world.test.mjs': [17, 22], 'browser/world2.test.mjs': [5, 0], 'browser/world3.test.mjs': [5, 0], 'browser/world4.test.mjs': [5, 0], 'browser/memory2.test.mjs': [5, 0], 'browser/memory4.test.mjs': [5, 0], 'browser/memory5.test.mjs': [5, 0], 'browser/smoke2.test.mjs': [5, 0], 'browser/smoke3.test.mjs': [5, 0], 'browser/smoke4.test.mjs': [5, 0], 'browser/smoke5.test.mjs': [5, 0], 'browser/smoke6.test.mjs': [5, 0], 'golden.test.js': [5, 12], 'races.test.js': [5, 20] };
let nProg = 0;   // (--kratek: how many tracks)
// The node and fleet suites' long tests (over 3 min): s on GitHub (the jobs »Fizika, AI in dirke« and »Vozila«, 19. 11. 2026, 68 real
// tracks), for their time limit (LIMIT_OF) as SECS for a browser test; without a time they had 15 min, too little on a cloud session's
// machine: races.test.js took 16 min there (it grows with every track: Bâlea alone 8 s), golden 10 min, deli 8 min, more on a slower one
// (deli in three parts: the whole took 1198 s there on 22. 12. 2026, a part here 304–374 s of 1026 s together; in six since 24. 12. 2026:
// 65 vehicles, a part 346–574 s here on a busy machine)
const NODE_SECS = { 'robniki-tla.test.js': 140, 'races.test.js': 1381, 'golden.test.js': 843, 'deli.test.js': 500, 'deli-2.test.js': 500, 'deli-3.test.js': 500, 'deli-4.test.js': 500, 'deli-5.test.js': 500, 'deli-6.test.js': 500, 'police.test.js': 224, 'police-cv6.test.js': 224, 'police-cv6-2.test.js': 330, 'police-cv6-3.test.js': 155, 'browser/fleet.test.mjs': 620, 'browser/fleet-2.test.mjs': 610, 'browser/fleet-3.test.mjs': 540, 'browser/cars-ui.test.mjs': 250 };
let memProg = 0;   // (the quick round's memory tests: how many tracks each part drives, below)
let ogrProg = 0;   // (browser/ograje.test.mjs in three parts, each a share of its own, when it has over 20 tracks: OGRAJE_TRI, below)
let perfDva = false;   // (the phone budget in two halves, perf.test.mjs and perf-2.test.mjs, each a share of its own: PERF_DVA, below)
let perfProg = 0;   // (the quick round's phone budget: how many tracks perf measures, below)
// (the tests over every car, only on the changed ones (AVTI, tests/lib/avti.js): [s besides the cars, s a car] on GitHub)
const AVTO_SECS = { 'deli.test.js': [20, 20], 'deli-2.test.js': [20, 20], 'deli-3.test.js': [20, 20], 'deli-4.test.js': [20, 20], 'deli-5.test.js': [20, 20], 'deli-6.test.js': [20, 20], 'fleet.test.js': [60, 10], 'browser/garage.test.mjs': [110, 10], 'browser/garage-2.test.mjs': [70, 0], 'browser/garage-3.test.mjs': [65, 5], 'browser/garage-4.test.mjs': [85, 20], 'browser/garage-5.test.mjs': [65, 0] };
let nAvtov = 0, vGarazi = {};   // (vGarazi: the garage's parts whose own sections use a changed car: they run whole, their whole time)
const DEF_SECS = 60, secs = (f) => (nAvtov && AVTO_SECS[f] && !vGarazi[f] ? AVTO_SECS[f][0] + nAvtov * AVTO_SECS[f][1]
  : /^browser\/ograje(-[23])?\.test/.test(f) ? (ogrProg > 20 ? 30 + Math.ceil(ogrProg / 3) * 40 : /-[23]\./.test(f) ? 5 : 30 + (ogrProg || 4) * 40)
  : f === 'browser/perf-2.test.mjs' ? (perfDva ? 65 + (perfProg ? Math.floor(perfProg / 2) * 46 : 1545) : 5)
  : f === 'browser/perf.test.mjs' && perfDva ? 65 + (perfProg ? Math.ceil(perfProg / 2) * 46 : 1900)
  : f === 'browser/perf.test.mjs' && perfProg ? Math.round(PROGA_SECS[f][0] + perfProg * PROGA_SECS[f][1])
  : memProg && /^browser\/memory[245]?\.test/.test(f) ? 474 + memProg * 74
  : nProg && PROGA_SECS[f] ? Math.round(PROGA_SECS[f][0] + nProg * PROGA_SECS[f][1]) : SECS[f] || NODE_SECS[f] || NABOR.secs[f] || DEF_SECS);
// one share (k of n) of a list: the longest test first, each to the share with the least time so far (ties: the lower share), each share
// then in the list's own order; the same list always gives the same shares
// How many tests at once (22. 11. 2026, »npm run test:related se obesi«: one after another a session's 59 related tests took 48 min, longer
// than its command may run, and --quiet printed nothing before the end, so it was stopped with no word of what failed): TEST_JOBS (default:
// every processor, at least 1; on GitHub 1 unless tests.yml says otherwise), of them at most TEST_BROWSER_JOBS browser
// tests (default 1: each draws with software WebGL on several threads). Each test still in its own process, its output kept and printed
// whole when it ends (one at a time: straight through, as before). (4. 12. 2026: half the processors before; js/core.js's 31 tests on 4
// processors took 234 s with 2 at once, 205 s with 4 (~600 s of the processors' work: little more to gain by order or more at once; the
// time limit of a session's command is met by PREJ below)
const JOBS = Math.max(1, Math.floor(+process.env.TEST_JOBS || (process.env.GITHUB_ACTIONS ? 1 : require('os').cpus().length)));
const BROWSER_JOBS = Math.max(1, Math.min(JOBS, Math.floor(+process.env.TEST_BROWSER_JOBS || 1)));
// tests that run alone, nothing beside them (2. 12. 2026, CI · hitrejši testi): perf counts draw calls and times the frame, memory and
// memory2 the heap and the shader programs; another test beside them would only make them slower and their numbers less sure
// (memory4 and memory5, 22. 12. 2026, #1790, are not here: they count in their own browser after garbage collection, no times; a fourth share kept for one
// test alone made the others longer than 15 % over the mean, shards.test.js)
// okolje, prvi and redflag too (8. 12. 2026, rdeči brskalniški testi: krog 47091640754 two at once, the same tests green alone on main
// 5. 12.): okolje counts the race's frames in 30 s (92, at least 100), prvi waits for the game at most 180 s, redflag's autopilot under load
// telefon and sovoznik too (12. 12. 2026, Stabilnost CI, docs/nestabilni-testi.md 14: red in 14 and 7 rounds from 11. 12. 16.32 UTC, the
// first after two at once, #1392): telefon counts frames on a CPU slowed 4× (Jezero 2.1-3.9 fps beside another test, at least 4), sovoznik's
// voice runs by the clock (Rio do Rastro's 40 s drive cleared one caption of two); atlas-telefon too (14. 12. 2026, #1744: the map's frame
// against the race's, 0.68 alone, 1.08 beside police, school and fleet in Hitri krog 7/8, rounds 0.97-1.54); menu-2 too (18. 12. 2026,
// docs/nestabilni-testi.md 19: the Earth not at rest in 20 s or a click on the head's globe not done in 30 s, 3 times of 3 beside golden.test.js)
const ALONE = new Set(['browser/perf.test.mjs', 'browser/perf-2.test.mjs', 'browser/memory.test.mjs', 'browser/memory2.test.mjs',
  'browser/okolje.test.mjs', 'browser/prvi.test.mjs', 'browser/redflag.test.mjs',
  'browser/telefon.test.mjs', 'browser/sovoznik.test.mjs', 'browser/atlas-telefon.test.mjs', 'browser/menu-2.test.mjs']);
// two browser tests at once on a GitHub machine (4 processors; one test keeps ~half of them busy): the pair took ~1/1.7 of the time
// of the two one after another (zastave 64 s and weather 45 s together in 64 s); so with TEST_BROWSER_JOBS 2 a test that does not run
// alone counts PAR_SPEED times less in its share (a little below the measured 1.7, for a loaded machine)
const PAR_SPEED = 1.6;
const cost = (f) => (BROWSER_JOBS > 1 && !ALONE.has(f) ? secs(f) / PAR_SPEED : secs(f));
function shareOf(list, k, n) {
  // (two at once: a share that starts with an ALONE test gets no other test while another share is free of them, 9. 12. 2026: a new short test went
  // beside memory2 and made that share run one after another)
  const load = new Array(n).fill(0), to = new Map(), solo = new Array(n).fill(false);
  for (const f of list.map((f, i) => [f, i]).sort((a, b) => cost(b[0]) - cost(a[0]) || a[1] - b[1]).map(e => e[0])) {
    const ok = (i) => !(BROWSER_JOBS > 1 && solo[i] && solo.some(x => !x));
    let j = -1; for (let i = 0; i < n; i++) if (ok(i) && (j < 0 || load[i] < load[j])) j = i;
    if (ALONE.has(f) && !load[j] && secs(f) >= 1500) solo[j] = true;   // (the long ones, first in their share: memory, memory2; not perf's halves, 24. 12. 2026: a share each for ~23 min left the others too long)
    to.set(f, j); load[j] += cost(f);
  }
  return { mine: list.filter(f => to.get(f) === k - 1), load };
}

// --related: the tests of what changed. A file picks the tests named as it is, or as a part of its name (js/tracks/spa.js, docs/proge/spa.md:
// spa.test.js; js/world-montreal.js: montreal and world; docs/proge/medvode.md: medvode, medvode-props, browser/medvode-castle ...), a changed
// test itself, and the tests RELATED gives for it (the big shared files, which no name matches)
const RELATED = [
  [/^js\/(game|nalozi-podatke)\.js$/, ['browser/nalaganje-vmes.test.mjs']],   // (another track chosen while one is loading: only the last choice counts)
  [/^js\/data\/|^index\.html$|^maketa-menija\/orodja\/dio2\.mjs$/, ['browser/nalozi-podatke.test.mjs']],   // (the tracks' scenery data loaded only when the track is chosen: js/nalozi-podatke.js, docs/nalaganje-telefon.md)
  [/^js\/world-(prelaz|gore)\.js$/, ['lod-dreves.test.js']],   // (the trees' LOD past 60 m on NIZKA: docs/optimizacija-lod-dreves.md)
  [/^js\/world(-(prelaz|izoard|portomoniz|balea|medeu|sacalobra))?\.js$|^tests\/lib\/svet\.js$/, ['skale-tla.test.js']],   // (the rocks beside the road stand on the ground: `cragSit`)
  [/^js\/(core|render)\.js$/, ['boks-praske.test.js']],   // (the side scrapes on the pit road, xtScrape: only a real touch of its walls)
  [/^js\/render\.js$/, ['promet-barve.test.js']],   // (the traffic's colours: none dark, CLAUDE.md »Barve avtov«)
  [/^js\/(core|render)\.js$|^js\/promet\//, ['promet.test.js', 'promet-trki.test.js', 'promet-razbit-hitrost.test.js', 'browser/promet.test.mjs']],   // (the traffic's own vehicles and their knocks: the bumper, the lamps and the windscreen of every model off head-on, a wheel off when hit at it; #1627)
  [/^js\/core\.js$/, ['dnevnik-udrtin.test.js']],   // (the dents a race leaves for the garage: 60 knocks kept as at most 16 dents that add up to the damage; pregled #1932)
  [/^js\/(core|render)\.js$|^js\/cars\//, ['sipe-vsa-vozila.test.js']],   // (the panes of every vehicle, Core.PANE: its own list in its file, one pane a big knock, all out before the wreck; the looks only)
  [/^js\/core\.js$|^js\/trki\/|^js\/data\/ograje\.js$|^tools\/trki\/brez-dotika\.mjs$/, ['brez-dotika.test.js']],   // (the drive with no touch, bit for bit as before in every physics: Trki C, #1627; tests/lib/brez-dotika.js)
  [/^js\/core\.js$|^js\/trki\/celo\.js$/, ['celo-zidu.test.js']],   // (Trki C3: head-on into the start of a wall, the pit wall's nose; Realistična only)
  [/^js\/trki\/|^js\/data\/ograje\.js$/, ['trki.test.js']],   // (Trki C's own files, read by the core: the knocks of Realistična)
  [/^js\/core\.js$|^js\/data\/ograje\.js$|^js\/tracks\/|^tools\/trki\/barkind\.mjs$/, ['ograje.test.js']],   // (the barriers' material as data, Trki C1, #1627: js/data/ograje.js in the core's Track; a track's own length changed = its entry measured again)
  [/^js\/core\.js$|^js\/trki\/|^js\/data\/ograje\.js$/, ['snovi.test.js']],   // (the barrier's answer by its material, Trki C2, #1627: steel, concrete and tyres in Realistična, every other physics and the lean as before; numbers: node tools/trki/snovi.js)
  [/^js\/core\.js$|^js\/trki\/|^js\/data\/ograje\.js$/, ['drsenje.test.js']],   // (sliding along a barrier: friction by its material and by the pressure on it in Realistična, every other collision mode and no-contact driving as before; numbers: node tools/trki/drsenje.js)
  [/^js\/core\.js$|^js\/trki\/potisk\.js$|^tools\/trki\/potiskanje\.js$/, ['potiskanje.test.js']],   // (one car pushing another for long: less turn in Realistična, one blow and every other collision mode as before; numbers: node tools/trki/potiskanje.js)
  [/^js\/core\.js$|^js\/data\/ograje\.js$|^js\/world-[^/]+\.js$|^js\/tracks\/|^tools\/trki\/barkind\.mjs$/, ['browser/ograje.test.mjs']],   // (the file = the track's world, world.barKind: node tools/trki/barkind.mjs --zapisi <id>; js/core.js: _buildEdges fills Track.ogl / ogr, pregled #2153)
  [/^js\/promet-voznja\.js$/, ['net-core.test.js', 'zabava.test.js']],   // (the drivers and the platoons of the traffic: friends' phones build the same traffic from the seed, Zabava's run from the police drives through it)
  [/^js\/(core|promet-voznja)\.js$/, ['traffic.test.js', 'police.test.js', 'police-cv6.test.js', 'police-cv6-2.test.js', 'police-cv6-3.test.js']],   // (the traffic on the open road: its lanes, its people, what a knock with it costs the car; the run from the police, its patrol cars driven by the rivals' own aiDrive; left out before 22. 12. 2026, so #1794's red checks were not seen)
  [/^js\/izdelava\.js$|^js\/tracks\//, ['izdelava.test.js', 'browser/menu.test.mjs']],   // (the tracks' completion, js/izdelava.js: every id a track, none frozen; the row's cell)
  [/^(js|css)\/|^index\.html$|^garaza\.html$|^sw\.js$|^tools\/stamp\.js$/, ['stamp.test.js']],   // (the pages' links: every file there, no stamps; the publish step's stamping)
  [/^js\/menu(-data)?\.js$|^tools\/predogled|^sw\.js$|^\.github\/workflows\/stran\.yml$/, ['predogled.test.js']],   // (the site's previews: main's videos in the menu's vidSrc, main's files of assets/ through the preview's sw.js)
  [/^js\/tracks\//, ['sirina-cest.test.js']],   // (every live track at least 9 m wide)
  [/^js\/tracks\/|^docs\/proge\/|^assets\/|^maketa-menija\//, ['testne-proge.test.js']],   // (where the test tracks' files are: frozen until they are deleted, CLAUDE.md »Testne proge«)
  [/^tools\/razdeli-proge\.mjs$|^js\/(game|render|world[\w-]*)\.js$|^js\/tracks\/|^index\.html$/, ['razdelitev.test.js']],   // (the real tracks' own settings and world parts in their own files, docs/razdelitev-prog.md)
  [/^js\/core\.js$/, ['golden.test.js', 'cilj-odprte-ceste.test.js', 'start.test.js', 'quick.test.js', 'repro.test.js', 'nova.test.js', 'nova-zavijanje.test.js', 'teza.test.js', 'trki.test.js', 'serpentine.test.js', 'browser/repro.test.mjs']],
  [/^js\/core\.js$/, ['browser/aipits.test.mjs', 'browser/newver.test.mjs']],   // (drives the core alone decides: the damaged rivals' way into the pits; the new map's car against its walls and its volcano; left out before 28. 12. 2026: #2374 turned newver red and only the nightly round saw it)
  [/^js\/core\.js$/, ['padec.test.js', 'browser/padec.test.mjs']],   // (the fall over an edge as a body on the ground drawn beyond it, where the track's file has that ground: Killar; docs/trki-realizem.md)
  [/^js\/(render|game|sfx)\.js$|^tools\/posnetek\.mjs$/, ['browser/padec.test.mjs']],   // (that fall drawn, heard, followed by the camera and kept in the replay)
  [/^js\/(core|game|deli)\.js$/, ['videz.test.js']],   // (the car's look without its effects: championship, online, replay file; docs/novosti-e.md Novost 1)
  [/^js\/(core|game|render|sfx|sfx-okolje|net)\.js$|^js\/(zabava|missions)\//, ['oblika-avta.test.js']],   // (every car the same keys in the same order, one hidden class: a key added to a car past the list in the Car constructor makes a field of cars slow; docs/zatikanje-start.md)
  [/^js\/(game|ocena)\.js$|^index\.html$/, ['ocena.test.js']],   // (I19 okno za oceno v aplikaciji in povezave za prijatelje, docs/android.md)
  [/^js\/game\.js$|^index\.html$/, ['lang.test.js', 'browser/quick.test.mjs', 'browser/repro.test.mjs', 'browser/lang.test.mjs', 'browser/nova.test.mjs', 'browser/teza.test.mjs']],
  [/^js\/(world[\w-]*|render|tex)\.js$/, ['browser/world.test.mjs', 'browser/world2.test.mjs', 'browser/world3.test.mjs', 'browser/world4.test.mjs', 'browser/gfx.test.mjs', 'browser/gfx2.test.mjs', 'browser/gfx3.test.mjs', 'browser/gfx4.test.mjs', 'browser/gfx5.test.mjs', 'browser/gfx6.test.mjs']],
  [/^js\/world-ljudje[23]?\.js$|^js\/tracks\/|^tools\/ljudje\/|^tests\/lib\/ulice\.js$/, ['ljudje-mesta.test.js', 'browser/ljudje.test.mjs']],   // (the people's scenes and their places: the side roads, the streets, the pit lanes)
  [/^js\/core\.js$/, ['ljudje-mesta.test.js']],   // (the places on Core's track: its side roads, its barriers)
  [/^js\/neskoncna\.js$|^css\/neskoncna\.css$|^tests\/browser\/neskoncna\.test\.mjs$|^js\/tracks\/bathurst\.js$/, ['neskoncna.test.js', 'browser/neskoncna.test.mjs', 'lang.test.js']],   // (the endless drive in the traffic, on Bathurst, docs/neskoncna-voznja.md)
  [/^js\/(core|promet-voznja)\.js$/, ['neskoncna.test.js']],   // (its rules: Endless, the traffic on the loop and its window)
  [/^js\/(core|game|lestvica)\.js$/, ['kronometer.test.js']],   // (Kronometer na vseh progah: every track's ways, Core.ways; a circuit's time trial, the frozen tracks' race)
  [/^js\/core\.js$/, ['sovoznik.test.js', 'rally.test.js', 'katu.test.js']],   // (the co-driver's notes of every real open road, a rally stage's and a gravel descent's: Track.paceNotes, docs/sovoznik.md)
  [/^js\/world(-prelaz|-katu|-caracoles)?\.js$/, ['browser/realizem4.test.mjs']],   // (what the chase camera sees on Bâlea, Katu-Jaryk, Los Caracoles: their builders and aoWorld under js/world-realizem4.js)
  [/^js\/core\.js$|^tests\/lib\/handling\.js$/, ['oprijem.test.js', 'weather.test.js', 'umazane-gume.test.js']],   // (the weather's share of the grip and of the brakes: the rain, the winter, the snow, docs/dez-sneg.md)
  [/^js\/game\.js$|^css\/style\.css$|^index\.html$/, ['browser/sovoznik.test.mjs']],   // (the co-driver's caption on the roads, the bend's grade on the corner sign, the switch in the settings)
  [/^js\/(core|comm)\.js$|^js\/data\/sovoznik-en\.js$|^tools\/sovoznik-glas\.py$/, ['sovoznik-glas.test.js']],   // (the co-driver's recorded voice: his words in the sheet, the calls said from it)
  [/^js\/(comm|sfx)\.js$|^js\/data\/sovoznik-en\.js$/, ['browser/sovoznik.test.mjs']],   // (the calls said in the recorded voice, not by the browser's)
  [/^js\/input\.js$/, ['browser/ctrl.test.mjs', 'browser/pad.test.mjs']],
  [/^js\/game\.js$|^js\/tracks\/(harju|silkeborg|kagerod|koli)\.js$|^tests\/browser\/lib\.mjs$/, ['browser/sever.test.mjs']],   // (winter by default on the tracks of the north, the player's pick kept per track)
  [/^js\/(render|game)\.js$|^css\/style\.css$/, ['browser/brez-uvoda.test.mjs']],   // (the race begins at once: START in ~3 s, the chase camera from the first frame)
  [/^js\/render\.js$/, ['browser/ostrenje.test.mjs']],   // (the sharpening in the post pass: casK)
  [/^js\/render-(sonce|megla|nebo)\.js$|^js\/tracks\/(spa|killar)\.js$/, ['sonce.test.js']],   // (the sun from the place and the hour, the height fog: H3, H4)
  [/^js\/makadam-relief\.js$|^js\/tracks\/(katu|pikesg|tapini|kildare|krasnahorka|ouninpohja|darvaz)\.js$|^js\/world\.js$|^tools\/makadam-relief\.mjs$/, ['makadam-relief.test.js', 'killar.test.js', 'katu.test.js', 'pikesg.test.js', 'pikes.test.js', 'tapini.test.js', 'kildare.test.js', 'krasnahorka.test.js', 'ouninpohja.test.js', 'darvaz.test.js', 'lestvica.test.js'].filter(f => require('fs').existsSync(path.join(__dirname, f)))],   // (the relief across the gravel roads, as Killar's: the surface the wheels feel and the road drawn on it, js/makadam-relief.js)
  [/^js\/render(-senca)?\.js$/, ['browser/senca.test.mjs']],   // (the sun's shadow box: its soft edge, H6, js/render-senca.js)
  [/^js\/render\.js$/, ['browser/soj.test.mjs']],   // (the night's light laid on a banked road: the lamps' pools, the car's beam)
  [/^js\/render(-svetloba)?\.js$/, ['browser/svetloba.test.mjs', 'browser/atmos.test.mjs', 'browser/vecer.test.mjs']],   // (the light as in reality: js/render-svetloba.js)
  [/^js\/render(-red|-ostrina)?\.js$/, ['browser/red.test.mjs']],   // (NIZKA: the ground drawn last and its picture read once: js/render-red.js, js/render-ostrina.js)
  [/^js\/render(-stik|-senca)?\.js$/, ['browser/stik.test.mjs']],   // (the contact shade under the cars: js/render-stik.js; the trees' shadows on Chapman)
  [/^js\/render(-vecer)?\.js$/, ['browser/atmos.test.mjs', 'browser/vecer.test.mjs']],   // (the time of day's lights: the evening's, js/render-vecer.js)
  [/^js\/(menu|menu-data)\.js$|^css\/menu\.css$/, ['browser/menu.test.mjs', 'browser/menu-2.test.mjs', 'browser/menu-3.test.mjs', 'browser/prelet-kamera2.test.mjs', 'browser/darktip.test.mjs']],
  [/^js\/menu\.js$/, ['browser/atlas-klik.test.mjs', 'browser/kariera-avto.test.mjs']],
  [/^temni-nacin\.html$/, ['browser/darktip.test.mjs']],
  [/^js\/sence\.js$/, ['browser/menu.test.mjs', 'browser/menu-2.test.mjs', 'browser/menu-3.test.mjs', 'browser/darktip.test.mjs', 'browser/hud.test.mjs']],
  [/^js\/net\.js$/, ['net-core.test.js', 'net-hitra.test.js', 'browser/online.test.mjs', 'browser/online-pocasen.test.mjs']],
  [/^js\/trki\/splet\.js$/, ['net-core.test.js', 'splet-sporocilo.test.js', 'browser/online-trk.test.mjs']],
  [/^js\/game\.js$/, ['splet-sporocilo.test.js', 'browser/online.test.mjs', 'browser/online-trk.test.mjs']],   // (the knock's message between two phones: js/game.js netFrame, onNet 'hit' and 'hok', netPlace, read by the test as text; the race's version in the setup)
  [/^sw\.js$/, ['browser/posodobitev-zvok.test.mjs', 'browser/app.test.mjs']],
  [/^js\/sfx\.js$/, ['browser/sound.test.mjs', 'browser/zvok-dirka.test.mjs', 'browser/zvok-telefon.test.mjs', 'browser/zvok-izklopljen.test.mjs', 'browser/okolje.test.mjs']],
  [/^js\/world-riohondo\.js$/, ['browser/zivali.test.mjs']],   // (its animals off the pits' asphalt and the service roads: o.lifeAvoid)
  [/^js\/world-zivali\.js$|^tools\/zvoki-pasovi\.mjs$|^js\/comm\.js$/, ['browser/okolje.test.mjs']],   // (the sounds by the road: their zones from the woods and the herds, js/sfx-okolje.js; the commentator cuts the announcer)
  [/^js\/lang(\.js$|\/)|^js\/tracks\//, ['lang.test.js', 'lang-proge.test.js', 'imena.test.js', 'viri.test.js', 'zvestoba.test.js']],   // (a track's English name and description)
  [/^index\.html$|^tests\/lang-proge\.test\.js$|^tests\/lib\/lang-vir\.js$/, ['lang-proge.test.js']],   // (js/lang/<id>.js: a file a track, loaded before js/lang.js)
  [/^js\/lang(\.js$|\/)|^js\/tracks\/|^assets\/tracks\//, ['meni-jeziki.test.js']],   // (every real track's menu pictures and its texts in both languages, O-2-22)
  [/^js\/tracks\/|^js\/core\.js$|^js\/routes\.js$|^tools\/menu-lens\.js$|^assets\/maps\/fly-/, ['menu-lens.test.js']],
  [/^js\/tracks\/|^js\/core\.js$/, ['kariera.test.js', 'kariera-pot.test.js']],   // (the career's path of 1.0 from the real tracks and the classes: its cups, their km, the rewards; docs/kariera-1-0.md)
  [/^js\/game\.js$/, ['browser/kariera-pot.test.mjs']],   // (the path in the game: the menu's bridge to it, an old or a damaged save loaded, a race's end paid; js/kariera.js: by its name)
  [/^js\/kariera\.js$|^js\/tracks\//, ['kariera-krog.test.js']],   // (CIRCUIT, P862: its 22 circuits (the Nordschleife in OPEN ROADS), 5 cups, laps, pits, stars, buttons, an older save)
  [/^js\/kariera(-mesta(-[a-z]+)?)?\.js$|^css\/kariera-mesta\.css$|^js\/tracks\//, ['kariera-mesta.test.js']],   // (Kariera Atlas: the truck depot and the airfield, their windows and the map's hook, PR #1573)
  [/^js\/kariera(-atlas-[a-z]+|-dolina)?\.js$|^js\/tracks\//, ['kariera-atlas.test.js', 'browser/kariera-atlas.test.mjs', 'browser/atlas-telefon.test.mjs', 'browser/atlas-klik.test.mjs', 'browser/kariera-avto.test.mjs']],   // (Kariera Atlas, the map: its places, stages, roads and limits, PR #1572)
  [/^js\/tracks\/|^js\/core\.js$/, ['rivals-n.test.js', 'grid.test.js']],   // (the menu's Opponents: the most rivals each track's start and finish take, def.maxRivals)   // (the menu's tables of the tracks' lengths and heights)
  [/^js\/tracks\/|^js\/geo\.js$|^tools\/menu-globe\.mjs$|^assets\/flags\/|^assets\/geo\/earth-s\.webp$/, ['menu-globe.test.js']],   // (the countries: the flags, the globe's outlines and places)
  [/^js\/tracks\/|^js\/menu-data\.js$|^tools\/menu-corner|^assets\/maps\/corner-/, ['menu-corner.test.js', 'browser/menu.test.mjs', 'browser/menu-2.test.mjs', 'browser/menu-3.test.mjs']],   // (the corner camera: its corners, videos and posters, MENU.corners)
  [/^tools\/(stavbe-osm|osm-lega)\.mjs$|^js\/world-stavbe\.js$/, ['stavbe-osm.test.js']],   // (the buildings' data tool: its copy of the styles' roofs and finishes is the builder's, its options are ones put() reads)
  [/^js\/cars\//, ['kit.test.js', 'deli.test.js', 'deli-2.test.js', 'deli-3.test.js', 'deli-4.test.js', 'deli-5.test.js', 'deli-6.test.js', 'fleet.test.js', 'browser/garage.test.mjs', 'browser/garage-2.test.mjs', 'browser/garage-3.test.mjs', 'browser/garage-4.test.mjs', 'browser/garage-5.test.mjs', 'browser/garage-brez-dvigala.test.mjs', 'browser/cars-ui.test.mjs']],   // (a vehicle must fit the garage's lane, under its door and lamps at 3.3 m, and stand in its place in the car screen's strip by its career price)
  [/^js\/core\.js$/, ['cisterna.test.js', 'zrcalni.test.js']],   // (the semi-trailer: its joint, its AI, its grid, in a race of six rigs)
  [/^js\/avti-realizem\.js$/, ['browser/fleet.test.mjs', 'browser/kit.test.mjs', 'browser/garage.test.mjs', 'browser/cars-ui.test.mjs', 'browser/perf.test.mjs']],   // (the race cars' details over their looks: the kit's budgets, the draw calls, the fields' cost, the garage and the car screen)
  [/^js\/core\.js$|^js\/cars\//, ['rezervna-kolesa.test.js']],   // (the spare wheels: off at 80 % of the damage, docs/deli.md »Rezervno kolo«)
  [/^js\/core\.js$/, ['debris.test.js', 'odpadli-deli.test.js']],   // (the parts a car sheds: how they stop on the road, what they do to the cars; docs/trki-realizem.md »Odpadli deli«)
  [/^js\/(core|game|render)\.js$|^index\.html$/, ['poskodbe.test.js', 'browser/poskodbe.test.mjs', 'browser/poskodbe2.test.mjs']],   // (the damage's looks by default: the settings of Podrobnosti poškodb, the draws of Math.random in a crash scene; the looks' load: docs/realizem/paket-p.md, P1.12 and P1.13)
  [/^js\/render\.js$/, ['browser/sled-zapah.test.mjs']],   // (the latch of a contact's source and speed while a rival's dents wait: docs/trki-realizem.md, P4.1)
  [/^js\/game\.js$/, ['trki.test.js', 'browser/zvok-izklopljen.test.mjs']],   // (the online race's rule, js/game.js testOf: with a friend online the version of the knocks stays the default; the test reads it there)
  [/^js\/render\.js$|^js\/cars\/(kamen|pescenjak|medved|cisterna)\.js$/, ['browser/rezervna-kolesa.test.mjs']],   // (their rocking from 50 %, their pieces)
  [/^js\/deli\/(barve|skriti)\.js$/, ['deli.test.js', 'deli-2.test.js', 'deli-3.test.js', 'deli-4.test.js', 'deli-5.test.js', 'deli-6.test.js', 'deli-barve.test.js', 'browser/deli-barve.test.mjs']],   // (the garage's parts, sklop 3)
  [/^js\/deli(\.js$|\/)|^js\/data\/deli\.js$|^js\/cars\/kolibri\.js$|^tests\/lib\/deli-geo\.js$/, ['deli.test.js', 'deli-2.test.js', 'deli-3.test.js', 'deli-4.test.js', 'deli-5.test.js', 'deli-6.test.js', 'deli-pregled.test.js', 'deli-barve.test.js', 'browser/maketa-delov.test.mjs']],   // (the parts on KOLIBRI looked at, sklop 4)
  [/^maketa-delov\/|^js\/render\.js$/, ['browser/maketa-delov.test.mjs']],   // (the parts' viewing page: Render.setShowView)
  [/^js\/replay|^css\/style\.css$/, ['browser/replay.test.mjs']],
  [/^js\/game\.js$/, ['browser/replay-cilj.test.mjs']],   // (the race behind the results after a replay: every car as the race had it before, replayEnd)
  [/^js\/napake\.js$|^css\/napake\.css$/, ['browser/replay.test.mjs']],   // (Označi: the replay's twelfth button)
  [/^js\/input\.js$/, ['browser/napake-zastavice.test.mjs', 'browser/napake-samodejno.test.mjs']],
  [/^js\/(input|menu|game|render)\.js$|^css\/style\.css$|^index\.html$/, ['browser/telefon.test.mjs']],   // (the phone's profile: the menu by touch, Jezero and Toskana, touch steering, 20 s of driving, the frames a second with the processor slowed; O-2-14)
  [/^tools\/posnetek\.mjs$/, ['browser/napake-posnetek.test.mjs']],
  [/^tools\/zvestoba\.mjs$|^docs\/realizem-zvestoba\.(json|md)$|^js\/geo\.js$/, ['zvestoba.test.js']],   // (docs/realizem-zvestoba.md)
  [/^js\/(core|napake)\.js$|^tools\/(lestvica-preveri|voznja)\.mjs$|^tests\/lib\/(core|sim)\.js$/, ['vnos.test.js']],   // (Svetovna lestvica, ponovljivost: a run's input recorded and replayed in Node by the game's physics, docs/svetovna-lestvica.md; the record in the .rrp's header)
  [/^tools\/lestvica-(preveri|meje)\.mjs$|^js\/(core|vnos)\.js$|^tests\/lib\/(core|sim)\.js$/, ['lestvica-preveri.test.js']],   // (Svetovna lestvica, seja 2: the times waiting on the server checked in Node, tools/lestvica-preveri.mjs --krog against a fake server)
  [/^streznik\/|^tools\/lestvica-(meje|skrbnik)\.mjs$|^js\/lestvica\.js$|^\.github\/workflows\/lestvica-preveri\.yml$/, ['svet-streznik.test.js']],   // (Svetovna lestvica, seja 3: the server's Worker in Node against a fake D1, R2 and GitHub; the keeper's tool; the client's constants)
  [/^js\/(game|napake)\.js$|^index\.html$|^tools\/(lestvica-preveri|voznja)\.mjs$/, ['browser/vnos.test.mjs']],   // (the game records a run alone or the test mode, Shrani posnetek carries it, Node and the same browser replay it)
  [/^js\/napake\.js$/, ['voznja.test.js']],   // (AI po tvoji liniji: tools/voznja.mjs reads the recordings by js/napake.js; on GitHub the whole Node suite)
  [/^js\/napake\.js$|^tools\/voznja\.mjs$/, ['najboljse.test.js', 'browser/najboljse.test.mjs']],   // (Najboljše vožnje, docs/najboljse-voznje.md: the runs packed by js/napake.js, checked as tools/voznja.mjs checks a run, its file read by it)
  [/^js\/game\.js$|^index\.html$|^css\/style\.css$/, ['browser/najboljse.test.mjs']],   // (a time trial over the finish kept, NV_HOOKS; the list in the settings)
  [/^js\/najboljse\.js$/, ['lang.test.js']],   // (the list's words in English)
  [/^js\/game\.js$|^tools\/voznja\.mjs$/, ['browser/napake-posnetek.test.mjs']],   // (the recording's header for tools/voznja.mjs, js/game.js rrpOf: the player's car, the tyres, the weather)   // (the recording as a file, opened for Claude)   // (F and the pad's Select: a flag; O: Prikaz za razvijalca)
  [/\.md$/, ['fleet.test.js']],
  [/^README\.md$/, ['viri.test.js', 'zasluge.test.js']],   // (the credits of every real track)
  [/^docs\/zasluge\/|^tools\/zasluge\.mjs$|^tests\/zasluge\.test\.js$/, ['zasluge.test.js', 'viri.test.js', 'spoji-main.test.js']],   // (README »Zasluge« made from docs/zasluge; tools/spoji-main.mjs makes it again after a merge)
  [/^tests\/(imena|viri)\.test\.js$|^tests\/lib\/prepovedana-imena\.js$|^js\/cars\//, ['imena.test.js']],   // (the forbidden names in the game's texts, the word list tests/lib/prepovedana-imena.js; the sources of the tracks: viri.test.js)
  [/^tests\/viri\.test\.js$/, ['viri.test.js']],   // (every .md checked for a car maker's name)
  [/^tests\/golden\/proge\//, ['golden.test.js', 'races.test.js', 'browser/world.test.mjs', 'browser/world2.test.mjs', 'browser/world3.test.mjs', 'browser/world4.test.mjs']],   // (a track's reference values: the tests that compare with them)
  [/^tools\/golden-(seznam|pretvori|deli)\.js$|^tools\/golden-casi\.json$|^tests\/lib\/(golden|krog)\.js$|^\.github\/workflows\/golden(-deli)?\.yml$/, ['golden-orodja.test.js', 'ci-zascite.test.js']],   // (golden.yml's check of the tracks listed, the refresh in parts, the move to the per-track files in a merge)
  [/^tests\/run\.js$|^tests\/lib\/nabor\.js$|^\.github\/workflows\//, ['shards.test.js', 'krog.test.js']],
  [/^tests\/lib\/avti\.js$/, ['shards.test.js', 'deli.test.js', 'deli-2.test.js', 'deli-3.test.js', 'deli-4.test.js', 'deli-5.test.js', 'deli-6.test.js', 'fleet.test.js', 'browser/garage.test.mjs', 'browser/garage-2.test.mjs', 'browser/garage-3.test.mjs', 'browser/garage-4.test.mjs', 'browser/garage-5.test.mjs']],   // (AVTI: the tests over every car only on the changed ones)
  [/^tests\/lib\/fleet-deli\.js$|^tests\/browser\/(fleet|garage|crash)-telo\.mjs$/, ['shards.test.js']],   // (the parts of the browser fleet, garage and crash tests: each vehicle and each check in one part; the parts themselves: by their name)
  [/^tests\/lib\/(krog|sim)\.js$/, ['krog.test.js']],   // (the sorting of a change for GitHub's tests, PROGE)
  [/^js\/missions(\.js$|\/)|^css\/missions\.css$/, ['missions.test.js', 'browser/missions.test.mjs']],   // (the special missions: the system and each mission's texts)
  [/^js\/missions\/kit\.js$/, ['m01.test.js', 'browser/m01.test.mjs', 'm49.test.js', 'browser/m49.test.mjs', 'm47.test.js', 'browser/m47.test.mjs', 'm46.test.js', 'browser/m46.test.mjs', 'm19.test.js', 'browser/m19.test.mjs', 'm35.test.js', 'browser/m35.test.mjs', 'm37.test.js', 'browser/m37.test.mjs', 'm48.test.js', 'browser/m48.test.mjs', 'm30.test.js', 'browser/m30.test.mjs', 'm33.test.js', 'browser/m33.test.mjs', 'm53.test.js', 'browser/m53.test.mjs', 'm07.test.js', 'browser/m07.test.mjs', 'm09.test.js', 'browser/m09.test.mjs', 'm43.test.js', 'browser/m43.test.mjs', 'm51.test.js', 'browser/m51.test.mjs', 'm52.test.js', 'browser/m52.test.mjs', 'm54.test.js', 'browser/m54.test.mjs', 'm06.test.js', 'browser/m06.test.mjs', 'm39.test.js', 'browser/m39.test.mjs', 'm50.test.js', 'browser/m50.test.mjs', 'm34.test.js', 'browser/m34.test.mjs', 'm55.test.js', 'browser/m55.test.mjs', 'm10.test.js', 'browser/m10.test.mjs', 'm02.test.js', 'browser/m02.test.mjs', 'm04.test.js', 'browser/m04.test.mjs', 'm08.test.js', 'browser/m08.test.mjs', 'm17.test.js', 'browser/m17.test.mjs', 'm26.test.js', 'browser/m26.test.mjs', 'm11.test.js', 'browser/m11.test.mjs', 'm23.test.js', 'browser/m23.test.mjs', 'm29.test.js', 'browser/m29.test.mjs', 'm40.test.js', 'browser/m40.test.mjs', 'm45.test.js', 'browser/m45.test.mjs']],   // (the missions' shared kit: the fire engine, the fire, the water, the aim; group 3's water, the boat, the skins; group 5's keys, towTrailer, tow, brakes, escort; group 6's ride, herd, trailer, hospital; group 7's road both ways)
  [/^tests\/lib\/police\.js$/, ['police.test.js', 'police-cv6.test.js', 'police-cv6-2.test.js', 'police-cv6-3.test.js']],   // (the whole runs from the police, one seed at a time)
  [/^tests\/lib\/drive\.js$|^tests\/browser\/misdrive\.mjs$/, ['m39.test.js', 'browser/m39.test.mjs', 'm50.test.js', 'browser/m50.test.mjs', 'm34.test.js', 'browser/m34.test.mjs', 'm55.test.js', 'browser/m55.test.mjs', 'm10.test.js', 'browser/m10.test.mjs', 'm02.test.js', 'browser/m02.test.mjs']],   // (the missions' drivers for the tests)
  [/^js\/zabava(\.js$|\/)|^css\/zabava\.css$/, ['zabava.test.js', 'browser/zabava.test.mjs', 'lang.test.js']],   // (Zabava: the novelties, docs/zabava.md)
  [/^js\/sola(\.js$|\/)|^js\/world-sola\.js$|^js\/tracks\/sola\.js$|^css\/sola\.css$/, ['sola.test.js', 'sola-parkirisce.test.js', 'sola-mesto.test.js', 'browser/sola.test.mjs', 'browser/sola-hud.test.mjs', 'browser/school.test.mjs', 'lang.test.js']],   // (Šola vožnje's drive through the school: the hidden track and its frame)
  [/^js\/sola\/vodenje\.js$|^tests\/(browser\/)?sola-vodenje\.test\.m?js$/, ['sola-vodenje.test.js', 'browser/sola-vodenje.test.mjs']],   // (Šola vožnje T6: the guidance, the rings, the arrows, the sequence of tasks)
  [/^js\/sola\/naloge-parkirisce\.js$|^tests\/sola-naloge-parkirisce\.test\.js$/, ['sola-naloge-parkirisce.test.js']],   // (Šola vožnje T9: the parking lot's tasks)
  [/^js\/sola(\.js$|\/telesa\.js$)|^js\/tracks\/sola\.js$/, ['sola-telesa.test.js']],   // (Šola vožnje: the solid bodies, T7)
  [/^js\/sola\/svet-steza\.js$|^tests\/(browser\/)?sola-steza\.test\.m?js$/, ['sola-steza.test.js', 'browser/sola-steza.test.mjs']],   // (Šola vožnje T3: the race track's world)
  [/^js\/sola\/tekmeci-steza\.js$|^tests\/sola-tekmeci-steza\.test\.js$/, ['sola-tekmeci-steza.test.js']],   // (Šola vožnje T10: the rivals on the track)
  [/^js\/sola(\.js$|\/)|^js\/tracks\/sola\.js$/, ['sola-telesa-svet.test.js']],   // (Šola vožnje: the car against the real bodies of every part, T7b)
  [/^js\/sola\/svet-okolje\.js$|^tests\/(browser\/)?sola-okolje\.test\.m?js$/, ['sola-okolje.test.js']],   // (Šola vožnje T5: the land round the zones)
  [/^js\/sola(\.js$|\/(stebricki|telesa|svet-parkirisce|svet-steza|svet-mesto|svet-okolje)\.js$)|^js\/tracks\/sola\.js$|^tests\/sola-stebricki\.test\.js$/, ['sola-stebricki.test.js']],   // (Šola vožnje T8: the posts to knock over and their counter)
  [/^js\/sola\/ulicna\.js$|^tests\/sola-ulicna\.test\.js$/, ['sola-ulicna.test.js']],   // (Šola vožnje T11: the street race and traffic)
  [/^js\/shramba\.js$/, ['browser/share.test.mjs', 'browser/profil.test.mjs']],   // (the saved game kept safe: the profile file and its import go through it)
  [/^js\/render\.js$/, ['browser/marks.test.mjs', 'browser/sledi.test.mjs']],
  [/^js\/(render|world-pikes|world-ujarras-obcestje)\.js$/, ['browser/sled-zemlje.test.mjs']],   // (the earth carried back onto the road: 30 m, in the colour of the ground the wheels were on)
  [/^js\/render\.js$/, ['browser/ptice.test.mjs']],   // (no birds over a circuit; the kind of bird by the country: Birds, BIRD_KIND; a track's ptice)
  [/^js\/core\.js$|^js\/data\/voznja\.js$/, ['zgumirana-linija.test.js']],   // (the rubbered-in line by the player's driving: the line itself and the driving not changed, docs/zgumirana-linija.md)
  [/^js\/(render|game)\.js$|^js\/data\/voznja\.js$/, ['browser/zgumirana-linija.test.mjs']],   // (... its layer and marbles in the page, the frozen tracks without it)
  [/^js\/denar\.js$|^js\/garage\.js$|^(index|garaza)\.html$/, ['browser/denar.test.mjs']],   // (the test money in the address, ?denar: read before the career, the garage on Kariera)
  [/^js\/game\.js$|^js\/garage\.js$|^js\/missions\.js$/, ['browser/garaza-dirka.test.mjs']],   // (the garage's paint, parts and number on the car in the race, the career off: Matej 5. 12. 2026)
  [/^server\/test-s-prijatelji\//, ['tester-streznik.test.js']],   // (Test s prijatelji: the counter's Worker in Node against node:sqlite, the clicks, migracija-2.sql, the overview)
  [/^js\/(tester|game)\.js$|^(index|garaza)\.html$/, ['browser/tester.test.mjs']],   // (Test s prijatelji: sends only with ?tester=<code> and consent, never in a test's browser)
  [/^js\/garage[\w-]*\.js$|^garaza\.html$/, ['browser/garage.test.mjs', 'browser/garage-2.test.mjs', 'browser/garage-3.test.mjs', 'browser/garage-4.test.mjs', 'browser/garage-5.test.mjs', 'browser/garage-brez-dvigala.test.mjs']],   // (the garage's shared code and its page: the whole garage, every part; js/garage3d.js and the page named no garage test before 23. 12. 2026)
  [/^js\/(garage|game)\.js$|^garaza\.html$/, ['browser/denarnica.test.mjs']],   // (the garage's real profile: the career's coins, cars and upgrades, shared with the game)   // (the tyre marks of the last runs and a friend's: Render.setOldMarks)
  [/^js\/nv(boat|water)\.js$/, ['browser/nvwater.test.mjs', 'browser/newver.test.mjs']],   // (the water course's bed, its jet skis at the pier, driving on the water)
  [/^js\/(core|game|lang)\.js$|^index\.html$/, ['zaviranje.test.js']],   // (Samodejno zaviranje: Core.autoBrake, the game's abStep on the player's pedals, its row in the settings)
  [/^assets\/landmarks\/|^tools\/znamenitost\/|^js\/vendor\/three/, ['znamenitost.test.js', 'browser/znamenitost-asfalt.test.mjs']],   // (the landmarks made in Blender: their budget, no pictures, their faces turned outwards, the game's reader)
  [/^js\/(znamenitost|world-hiva)\.js$/, ['browser/znamenitost-asfalt.test.mjs']],   // (no landmark, nor the simple one drawn until it comes, on the asphalt)
  [/^tests\/lib\//, ['quick.test.js']],
  [/^tests\/browser\/lib\.mjs$/, ['browser/quick.test.mjs']],
];
// deli-pregled.test.js looks at one vehicle's parts (its id is the argument, KOLIBRI without it: the rule of js/deli above): a changed
// js/cars/<id>.js with mounts runs it for that vehicle, as a test of its own in the list (deli-pregled.<id>.test.js), so the shares divide
// them. Its time: 163 s on GitHub (24. 12. 2026), here 121-147 s a vehicle, all 57 ~2 h of work: so never every vehicle at once
const PREGLED = 'deli-pregled.test.js', PREGLED_ID = /^deli-pregled\.([a-z0-9]+)\.test\.js$/;
NODE_SECS[PREGLED] = 163;
function pregledi(files) {
  const ids = files.map(f => (/^js\/cars\/([a-z0-9]+)\.js$/.exec(f) || [])[1]).filter(id => id && id !== 'kolibri');
  return [...new Set(ids)].filter(id => { try { const s = require('fs').readFileSync(path.join(__dirname, '..', 'js', 'cars', id + '.js'), 'utf8'); return /\bmounts\s*[:=]/.test(s) && new RegExp("\\bid:\\s*'" + id + "'").test(s); } catch (e) { return false; } })   // (the file's own vehicle: js/cars/promet.js holds the traffic's rows, no vehicle »promet«)
    .map(id => { const t = `deli-pregled.${id}.test.js`; NODE_SECS[t] = NODE_SECS[PREGLED]; return t; });
}
const stem = (f) => path.basename(f).replace(/\.test\.m?js$/, '').replace(/\.[^.]+$/, '').toLowerCase();
function related(files, all) {
  const want = new Set(), parts = (f) => stem(f).split(/[-_.]/).filter(Boolean);
  for (const f of files) {
    if (all.includes(f.replace(/^tests\//, ''))) want.add(f.replace(/^tests\//, ''));   // (a changed test)
    const fp = parts(f), asset = /^assets\/|^docs\/.*\.(png|webp|jpe?g|gif|svg|webm|mp4)$/i.test(f);   // (a picture or a video is no track's code, nor is one in the documents (docs/slike/garaza/n23-meni-390.png: no test reads them): only RELATED names its tests, e.g. assets/maps/corner-spa.webm)
    if (!asset) for (const t of all) { const ts = stem(t); if (ts === stem(f) || fp.includes(ts) || fp.includes(ts.split('-')[0])) want.add(t); }
    for (const [re, ts] of [...RELATED, ...NABOR.related]) if (re.test(f)) for (const t of ts) want.add(t);
  }
  return [...all.filter(t => want.has(t)), ...(all.includes(PREGLED) ? pregledi(files) : [])];
}
// what changed against main: the commits since the branch left it, what is not committed yet, the new files
const git = (...a) => { const r = spawnSync('git', a, { encoding: 'utf8', cwd: path.join(__dirname, '..'), maxBuffer: 256 * 1024 * 1024 }); return r.status === 0 ? r.stdout.trim() : null; };
function mainBase(head = 'HEAD') {
  const refs = ['origin/main', 'main'].filter(r => git('rev-parse', '--verify', '--quiet', r) != null);
  if (!refs.length) { console.error('no main branch to compare with (git fetch origin main)'); process.exit(2); }
  // (the newer of the two where they differ, one of them not fetched for a while; a shallow clone without the common commit: against main as it is)
  const bases = refs.map(r => git('merge-base', head, r) || r);
  return bases.reduce((a, b) => git('merge-base', '--is-ancestor', a, b) != null ? b : a);
}
function changedFiles() {
  const base = mainBase();
  return [...new Set([git('diff', '--name-only', base), git('ls-files', '--others', '--exclude-standard')].join('\n').split('\n').filter(Boolean))];
}
// --koda: the fingerprint of the code the tests test, the committed tree of the repository the command runs in: every file's path, mode and
// content but the .md ones (documents, which only the tests of MD_TESTS read), except KODA_MD, which a test reads as data. GitHub's run
// (.github/workflows/tests.yml) records it when every job has passed; a later run of the same fingerprint (only documents changed:
// docs/vrsta.md, a plan, README.md; or main after merging a pull request whose code passed) runs only MD_TESTS (--dokumenti)
const KODA_MD = ['docs/gorske-proge.md'];   // (the table of the mountain roads: tests/lib/gore.js)
// the tests that read .md files they do not name, listing the repository's files: the car makers' names in every file, the frozen files of
// the test tracks (docs/proge/<id>.md among them). Every test that lists the repository's files is here (tests/shards.test.js checks)
const MD_TESTS = ['fleet.test.js', 'testne-proge.test.js', 'viri.test.js', 'zasluge.test.js'];   // (zasluge: README »Zasluge« = docs/zasluge/*.md)
function koda(ref = 'HEAD') {
  const r = spawnSync('git', ['ls-tree', '-r', '-z', '--full-tree', ref], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (r.status !== 0) { console.error('--koda: ' + ((r.stderr || '').trim() || 'git ls-tree failed')); process.exit(2); }
  const kept = r.stdout.split('\0').filter(e => { const f = e.slice(e.indexOf('\t') + 1); return e && (!/\.md$/.test(f) || KODA_MD.includes(f)); });
  return require('crypto').createHash('sha256').update(kept.join('\0')).digest('hex');
}

const args = process.argv.slice(2), opt = { znova: false, brskalnik: false, which: null, shard: null, list: false, quiet: false, related: false, files: null, koda: false, dokumenti: false, krog: false, base: null, head: null, github: false, kratek: null, vzrok: false, od: null, padli: null };
for (let i = 0; i < args.length; i++) {
  const val = () => (args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[++i] : '');   // (an empty value too: --od "")
  if (args[i] === '--shard') opt.shard = val();
  else if (args[i] === '--list') opt.list = true; else if (args[i] === '--quiet') opt.quiet = true; else if (args[i] === '--related') opt.related = true; else if (args[i] === '--znova') opt.znova = true; else if (args[i] === '--brskalnik') opt.brskalnik = true;
  else if (args[i] === '--koda') opt.koda = true; else if (args[i] === '--dokumenti') opt.dokumenti = true;
  else if (args[i] === '--files') opt.files = val().split(',').map(f => f.trim()).filter(Boolean);
  else if (args[i] === '--krog') opt.krog = true; else if (args[i] === '--github') opt.github = true; else if (args[i] === '--vzrok') opt.vzrok = true;
  else if (args[i] === '--base') opt.base = val(); else if (args[i] === '--head') opt.head = val();
  else if (args[i] === '--od') opt.od = val(); else if (args[i] === '--padli') opt.padli = val(); else if (args[i] === '--kratek') opt.kratek = val();
  else if (!opt.which && !args[i].startsWith('--')) opt.which = args[i]; else { console.error('unexpected argument: ' + args[i]); process.exit(2); }
}
const others = (...keep) => Object.keys(opt).filter(k => !keep.includes(k) && opt[k] !== null && opt[k] !== false);
if (opt.files && !opt.related && opt.kratek == null) { console.error('--files goes with --related or --kratek'); process.exit(2); }
if (opt.koda) { if (others('koda').length) { console.error('--koda goes alone'); process.exit(2); } console.log(koda()); process.exit(0); }
if (opt.dokumenti && others('dokumenti', 'list', 'quiet').length) { console.error('--dokumenti goes alone (or with --list, --quiet)'); process.exit(2); }

// --krog: which tests the commits from base to head need (tests/lib/krog.js); --github: as the outputs of the step (vrsta, proge, datoteke)
if (opt.krog) {
  if (others('krog', 'base', 'head', 'github').length) { console.error('--krog goes alone (or with --base <ref>, --head <ref>, --github)'); process.exit(2); }
  const head = opt.head || 'HEAD', base = opt.base || mainBase(head);
  let r;
  try { r = require('./lib/krog.js').razvrsti({ base, head, kodaMd: KODA_MD }); }
  catch (e) { r = { vrsta: 'vse', proge: [], datoteke: [], zakaj: ['not sorted, so every test: ' + e.message.split('\n')[0]] }; }
  const kr = (ref) => git('rev-parse', '--short=8', ref) || ref;
  console.log(`${kr(base)}..${kr(head)}: ${r.datoteke.length} file${r.datoteke.length === 1 ? '' : 's'} changed: ${r.vrsta}${r.proge.length ? ` (${r.proge.join(', ')})` : ''}`);
  for (const z of r.zakaj.slice(0, 12)) console.log('- ' + z);
  if (r.zakaj.length > 12) console.log(`- … ${r.zakaj.length - 12} more`);
  const kratek = r.vrsta === 'proge';
  if (opt.github && process.env.GITHUB_OUTPUT) require('fs').appendFileSync(process.env.GITHUB_OUTPUT, `vrsta=${r.vrsta}\nproge=${kratek ? r.proge.join(',') : ''}\ndatoteke=${kratek ? r.datoteke.join(',') : ''}\n`);
  process.exit(0);
}

// --vzrok: after a red nightly round, the merges into main since the last green one (--od; without it the last 30) and which of the failed
// tests (--padli: a file, a name a line; TEST_PADLI of the jobs) each changed something of, by the names and RELATED as --related goes
if (opt.vzrok) {
  if (others('vzrok', 'od', 'padli').length) { console.error('--vzrok goes alone (or with --od <sha>, --padli <file>)'); process.exit(2); }
  const fs = require('fs'), all = [...new Set([...SUITES.node, ...SUITES.fleet, ...SUITES.browser])];
  const padli = opt.padli && fs.existsSync(opt.padli) ? [...new Set(fs.readFileSync(opt.padli, 'utf8').split('\n').map(s => s.trim()).filter(Boolean))] : [];
  const od = opt.od && git('rev-parse', '--verify', '--quiet', opt.od + '^{commit}');
  const shas = ((od ? git('rev-list', '--first-parent', `${od}..HEAD`) : git('rev-list', '--first-parent', '--max-count=30', 'HEAD')) || '').split('\n').filter(Boolean);
  console.log('### Vzrok: združitve na `main` od zadnjega zelenega nočnega kroga\n');
  console.log(od ? `Zadnji zeleni nočni krog: \`${od.slice(0, 8)}\` (${git('log', '-1', '--format=%ci', od)}); od takrat ${shas.length} commitov na \`main\`.`
    : `Zadnji zeleni nočni krog ni znan${opt.od ? ` (\`${opt.od.slice(0, 8)}\` ni v zgodovini)` : ''}: zadnjih ${shas.length} commitov na \`main\`.`);
  console.log(padli.length ? `Padli testi: ${padli.map(t => '`' + t + '`').join(', ')}.\n` : 'Imen padlih testov ni (posel je padel zunaj testov: glej njegov dnevnik).\n');
  console.log('| Združitev | Spremenjeno | Povezani padli testi |\n|---|---|---|');
  const krivci = new Map();
  for (const c of shas) {
    const subj = git('log', '-1', '--format=%s', c) || '', pr = (/\(#(\d+)\)\s*$/.exec(subj) || /^Merge pull request #(\d+)/.exec(subj) || [])[1];
    const files = (git('diff', '--no-renames', '--name-only', c + '^1', c) || '').split('\n').filter(Boolean);
    const areas = [...new Set(files.map(f => f.split('/').slice(0, f.startsWith('js/') || f.startsWith('tests/') ? 2 : 1).join('/')))];
    const hit = padli.filter(t => all.includes(t) ? related(files, [t]).length : files.some(f => f.replace(/^tests\//, '') === t));
    if (hit.length) krivci.set(pr ? '#' + pr : c.slice(0, 8), hit);
    const esc = (t) => t.replace(/\|/g, '\\|');
    console.log(`| ${pr ? '#' + pr + ' ' : ''}${esc(subj.slice(0, 90))} (\`${c.slice(0, 8)}\`) | ${files.length}: ${esc(areas.slice(0, 6).join(', '))}${areas.length > 6 ? ' …' : ''} | ${hit.map(t => '`' + t + '`').join(', ') || '–'} |`);
  }
  const brez = padli.filter(t => ![...krivci.values()].some(h => h.includes(t)));
  console.log('');
  if (krivci.size) console.log(`**Verjetni krivci** (spremenili so, kar padli testi preverjajo): ${[...krivci].map(([k, h]) => `${k} (${h.join(', ')})`).join('; ')}.`);
  if (brez.length) console.log(`Brez povezave po imenih: ${brez.map(t => '`' + t + '`').join(', ')}: preveri združitve s skupno kodo (\`js/core.js\`, \`js/render.js\`, \`js/world*.js\`, \`js/game.js\`, testi).`);
  process.exit(0);
}

const which = opt.which;
let list;
if (opt.kratek != null) {
  // the short round (tests/lib/krog.js: a change of only these tracks): the related tests of the files (--files, or what changed against
  // main) and the tests over every track (PO_PROGAH) only on these tracks (PROGE), testne-proge.test.js always; node: those without the
  // browser, browser: those in it (the suites' tests; shares by their times with these tracks, PROGA_SECS)
  const ids = opt.kratek.split(',').map(s => s.trim()).filter(Boolean);
  if (!ids.length || others('kratek', 'files', 'which', 'shard', 'list', 'quiet').length || (which && !['node', 'browser'].includes(which))) { console.error('--kratek <id,id> [--files a,b] [node|browser] [--shard k/n] [--list] [--quiet]'); process.exit(2); }
  process.env.PROGE = ids.join(','); nProg = ids.length;
  const all = [...new Set([...SUITES.node, ...SUITES.fleet, ...SUITES.browser])], files = opt.files || changedFiles(), rel = related(files, all);
  list = all.filter(t => (rel.includes(t) || PO_PROGAH.includes(t) || t === 'testne-proge.test.js') && (!which || (which === 'browser') === t.startsWith('browser/')));
  console.log(`the short round of ${ids.join(', ')} (PROGE), ${files.length} changed file${files.length === 1 ? '' : 's'}: ${list.length} test${list.length === 1 ? '' : 's'}${which ? ' (' + which + ')' : ''}`);
} else {
  list = opt.dokumenti ? MD_TESTS : which ? SUITES[which] : [...SUITES.node, ...SUITES.fleet, ...SUITES.browser];
  if (!list) { console.error('unknown suite: ' + which + ' (node | fleet | browser)'); process.exit(2); }
}
if (opt.related) {
  const files = opt.files || changedFiles();
  list = related(files, list);
  console.log(`related to ${files.length} changed file${files.length === 1 ? '' : 's'}: ${list.length} test${list.length === 1 ? '' : 's'}${list.length ? '' : ' (nothing to run)'}`);
  // the tests over every track (PO_PROGAH: perf, smoke, memory ...) only on the tracks of the change (3. 12. 2026, Kotor #1330: perf alone over
  // ~70 tracks ran past a cloud session's 25 min with no result): PROGE as given, else the tracks tests/lib/krog.js finds in the commits when
  // they change only tracks (GitHub's short round) and nothing of code is uncommitted; otherwise every track, as before. Not with --files
  const po = list.filter(t => PO_PROGAH.includes(t));
  if (!opt.files && po.length) {
    let ids = (process.env.PROGE || '').split(',').map(s => s.trim()).filter(Boolean), zakaj = 'PROGE';
    const nezap = (git('status', '--porcelain') || '').split('\n').filter(l => l && !/\.md$/.test(l.slice(3)));
    if (!ids.length && !nezap.length) {
      try { const r = require('./lib/krog.js').razvrsti({ base: mainBase(), head: 'HEAD', kodaMd: KODA_MD }); if (r.vrsta === 'proge') { ids = r.proge; zakaj = 'tests/lib/krog.js: ' + r.zakaj[0]; } }
      catch (e) { /* not sorted: every track */ }
    }
    if (ids.length) { process.env.PROGE = ids.join(','); nProg = ids.length; console.log(`${po.join(', ')}: only on ${ids.join(', ')} (${zakaj})`); }
    else console.log(`${po.join(', ')}: on every track (the change is not only tracks'); for a change of some tracks: PROGE=<id,id> npm run test:related`);
  }
  // only cars' own files changed (js/cars/<id>.js; the user, 22. 12. 2026: a pull request of one car tests that car, not every one): the tests
  // over every car (AVTO_SECS) only on them (AVTI, tests/lib/avti.js); every car at night. AVTI given: as given
  const AVTI = require('./lib/avti.js'), poAvtih = list.filter(t => AVTO_SECS[t]);
  if (poAvtih.length) {
    const ids = AVTI.avti().length ? AVTI.avti() : AVTI.avtiIz(files, KODA_MD);
    if (ids.length) { process.env.AVTI = ids.join(','); nAvtov = ids.length; for (const f of poAvtih) { const g = /^browser\/garage(?:-(\d))?\.test/.exec(f); if (g && AVTI.vGarazi(+(g[1] || 1), ids)) vGarazi[f] = true; } console.log(`${poAvtih.join(', ')}: only the car${ids.length === 1 ? '' : 's'} ${ids.join(', ')} (AVTI); every car at night`); }
  }
  // GitHub's quick round (--files, tests.yml »Hitri krog«, 15. 12. 2026, main c03aaf0 and bae430a red): the phone budget over every track takes
  // ~44 min there, its share has 45 (the quick round at most 30, CLAUDE.md), so a change of tests/golden/perf.json or of shared code was
  // cancelled every time (38626f2 on 13. 12. too). There it measures the two heaviest real tracks by perf.json (PERF_TEZKE, as
  // meja-telefona.yml), Jezero (Toskana, a test track, has no reference in perf.json: not measured anywhere) and the tracks of the changed files (js/tracks/<id>.js, js/world-<id>*.js, js/lang/<id>.js);
  // every track at night and in the full round (tests.yml, golden.yml). PERF_ONLY or PERF_TEZKE given: as given
  if (opt.files && list.includes('browser/perf.test.mjs') && !process.env.PROGE && !process.env.PERF_ONLY && !process.env.PERF_TEZKE) {
    const ids = new Set(['jezero']);
    for (const f of files) {
      const m = /^js\/(?:tracks\/([a-z0-9]+)\.js|lang\/([a-z0-9]+)\.js|world-([a-z0-9]+)(?:-[a-z0-9-]+)?\.js)$/.exec(f), id = m && (m[1] || m[2] || m[3]);
      if (id && require('fs').existsSync(path.join(__dirname, '..', 'js', 'tracks', id + '.js'))) ids.add(id);
    }
    process.env.PERF_TEZKE = '2'; process.env.PERF_ONLY = [...ids].join(','); perfProg = ids.size + 2;
    console.log(`browser/perf.test.mjs (the quick round): the 2 heaviest by perf.json and ${[...ids].join(', ')}; every track at night`);
  }
  // (a bundle of ~70 tracks, #2309 on 24. 12. 2026: 2280 s, stopped at TEST_MEJA_MIN with ~8 tracks to go: over 20 tracks in two halves)
  if (perfProg > 20 && !list.includes('browser/perf-2.test.mjs')) list.splice(list.indexOf('browser/perf.test.mjs') + 1, 0, 'browser/perf-2.test.mjs');
  // the memory tests there too (23. 12. 2026, #2262: a half of the tracks takes 56 min, TEST_MEJA_MIN stops every test at 38, so a change of
  // the test itself could never pass): each part on 8 of its tracks, spread over the list (MEM_PROG, memory.test.mjs), the same rounds and
  // the same limits; every track at night and in the full round. PROGE or MEM_PROG given: as given
  if (opt.files && +process.env.TEST_MEJA_MIN > 0 && list.some(f => /^browser\/memory[245]?\.test/.test(f)) && !process.env.PROGE && !process.env.MEM_PROG) {
    process.env.MEM_PROG = '8'; memProg = 8;
    console.log('browser/memory.test.mjs, memory2, memory4, memory5 (the quick round): 8 tracks each; every track at night');
  }
  // the barriers' material, file = world (browser/ograje.test.mjs): besides its standing sample also every track of the changed files, so a
  // stale entry of a track in a mixed change (code and a track's world) is seen (pregled #2153). PROGE or OGRAJE_PROGE given: as given
  if (list.includes('browser/ograje.test.mjs') && !process.env.PROGE && !process.env.OGRAJE_PROGE) {
    const ids = new Set();
    for (const f of files) {
      const m = /^js\/(?:tracks\/([a-z0-9]+)\.js|world-([a-z0-9]+)(?:-[a-z0-9-]+)?\.js)$/.exec(f), id = m && (m[1] || m[2]);
      if (id && require('fs').existsSync(path.join(__dirname, '..', 'js', 'tracks', id + '.js'))) ids.add(id);
    }
    if (ids.size) { ogrProg = ids.size + 4;
      // (68 tracks of a bundle, #2309 on 24. 12. 2026: stopped at 30 min: over 20 tracks in thirds)
      if (ogrProg > 20) { process.env.OGRAJE_TRI = '1'; for (const n of ['3', '2']) if (!list.includes(`browser/ograje-${n}.test.mjs`)) list.splice(list.indexOf('browser/ograje.test.mjs') + 1, 0, `browser/ograje-${n}.test.mjs`); }
      process.env.OGRAJE_PROGE = [...ids].join(','); if (!opt.list) console.log(`browser/ograje.test.mjs: its sample and ${[...ids].join(', ')} (OGRAJE_PROGE, the changed files)`); }
  }
}
// the phone budget in two halves (tests/browser/perf-2.test.mjs) where it is long: every track, or over 20 of the quick round; with the tracks
// named (PROGE, PERF_ONLY, PERF_TEZKE) perf.test.mjs measures them all and perf-2 has nothing to do
if (list.includes('browser/perf.test.mjs') && list.includes('browser/perf-2.test.mjs') && (perfProg ? perfProg > 20 : !process.env.PROGE && !process.env.PERF_ONLY && !process.env.PERF_TEZKE)) { process.env.PERF_DVA = '1'; perfDva = true; }
if (opt.shard != null) {
  const m = /^(\d+)\/(\d+)$/.exec(opt.shard), k = m ? +m[1] : 0, n = m ? +m[2] : 0;
  if (!(n >= 1 && k >= 1 && k <= n)) { console.error('bad --shard: ' + opt.shard + ' (k/n, 1 <= k <= n)'); process.exit(2); }
  const { mine, load } = shareOf(list, k, n);
  console.log(`share ${k}/${n}: ${mine.length} of ${list.length} tests, ~${Math.round(load[k - 1] / 60)} min on GitHub (the shares: ${load.map(l => Math.round(l / 60)).join(', ')} min)`);
  list = mine;
}
// --related on a session's machine runs the Node tests only (8. 12. 2026, »test:related naj bo lokalno hitrejši«: js/menu.js's 7 related tests
// took 19 min (1140 s), the browser's menu test alone 17 of them, with software WebGL one at a time): the related browser tests are named, and run
// on GitHub (tests.yml: every browser test, or the short round's, when the pull request is »Ready for review« and on each push after it;
// none is left out there). --brskalnik (or TEST_BRSKALNIK=1): them too, here. On GitHub (GITHUB_ACTIONS) and with --list: every related test
const CI_BRSKALNIK = opt.related && !opt.list && !opt.brskalnik && !process.env.TEST_BRSKALNIK && !process.env.GITHUB_ACTIONS ? list.filter(f => f.startsWith('browser/')) : [];
if (CI_BRSKALNIK.length) {
  list = list.filter(f => !CI_BRSKALNIK.includes(f));
  console.log(`browser, on GitHub when the pull request is Ready for review (--brskalnik: here too): ${CI_BRSKALNIK.join(', ')}`);
}
if (opt.list) { for (const f of list) console.log(f); process.exit(0); }
const LIMIT = (+process.env.TEST_TIMEOUT_MIN || 15) * 60000;
// (the memory test goes three times through every track, the smoke and the phone budget tests drive on each: they grow with each new track, so they get twice the time;
// the browser fleet test the same: it grows with each vehicle, and with the fields it measures them in, 22 and 100 cars)
// TEST_SLOW: a test may also take that many times its SECS (default 4: a cloud session's machine takes 2 to 2.5 times as long as GitHub's,
// e.g. world and gfx ~25-30 min; GitHub's browser tests 3, two at once, tests.yml), so a long test is not stopped only because the machine is slow
const SLOW = +process.env.TEST_SLOW || 4;
// TEST_MEJA_MIN: no test longer than that, whatever its own limit (the fast round, 18. 12. 2026: garage-3's 75 min outlived its job's 45, GitHub
// cancelled the job and the hung test's last lines were never said; under it the runner stops it and says them)
const MEJA = +process.env.TEST_MEJA_MIN > 0 ? +process.env.TEST_MEJA_MIN * 60000 : Infinity;
const LIMIT_OF = (f) => Math.min(MEJA, LIMIT_OF0(f));
const LIMIT_OF0 = (f) => Math.round(Math.max((/memory[245]?\.test/.test(f) ? 3 : /smoke[2-6]?\.test|perf\.test|browser\/fleet(-\d)?\.test|browser\/garage(-\d)?\.test/.test(f) ? 2 : 1) * LIMIT, SLOW * secs(f) * 1000) / 60000) * 60000;   // (the memory test: three times; in whole minutes)
// every minute without a word, the tests still running and how long (a hung one is seen before its limit); TEST_UTRIP: s, 0 = never
// (quiet: the heartbeat also says the last line a running test wrote, so a job cancelled from outside still shows where its test stood)
const zadnja = (out) => { if (!out || !out.length) return ''; const l = Buffer.concat(out.slice(-8)).toString('utf8').split('\n').map(x => x.trim()).filter(Boolean).pop(); return l ? ` (zadnja: ${l.slice(0, 160)})` : ''; };
const BEAT = (process.env.TEST_UTRIP != null ? +process.env.TEST_UTRIP : 60) * 1000;

// --related keeps what passed (4. 12. 2026, »test:related pade na časovni omejitvi«: a session's command stops after ~5-10 min, the run with
// it, 10-26 of 22-98 tests ended; the next try began again from the first): every test that passes is written down at once with the code it
// passed on (the working tree as it is: the commits, what is not committed, the new files; PROGE; Node), in the repository's .git
// (test-related.json, never committed), and a run of exactly the same code takes its pass from there instead of running it again (»prej«),
// as GitHub's --koda does for a whole round. So a stopped run, started again, goes on where it stopped. A failed test always runs again,
// any change of a file is another code (every test of it runs). --znova (or TEST_ZNOVA=1): every test runs. Not on GitHub
const fs = require('fs');
const PREJ = opt.related && !opt.znova && !process.env.TEST_ZNOVA && !process.env.GITHUB_ACTIONS ? prejsnji() : null;
function prejsnji() {
  const gd = git('rev-parse', '--absolute-git-dir');
  if (!gd) return null;
  // (the tree of the working tree: git add -A into a copy of the index, which keeps the index's file times, so only changed files are read)
  const idx = path.join(gd, 'test-related.index'), file = path.join(gd, 'test-related.json');
  try { fs.copyFileSync(path.join(gd, 'index'), idx); } catch (e) { return null; }
  const env = Object.assign({}, process.env, { GIT_INDEX_FILE: idx }), o = { encoding: 'utf8', cwd: path.join(__dirname, '..'), env, maxBuffer: 64 * 1024 * 1024 };
  const tree = spawnSync('git', ['add', '-A'], o).status === 0 ? (spawnSync('git', ['write-tree'], o).stdout || '').trim() : '';
  try { fs.unlinkSync(idx); } catch (e) { /* gone */ }
  if (!/^[0-9a-f]{40,64}$/.test(tree)) return null;
  const key = [tree, process.env.PROGE || '', process.env.AVTI || '', process.env.GAME_ROOT || '', process.version].join(' ');
  let all = {};
  try { all = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { /* none yet */ }
  const mine = all[key] || {};
  const write = (f, s) => {   // (read again first: another run may have written meanwhile; only the last 8 codes kept)
    let now = {};
    try { now = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { /* none yet */ }
    const cur = Object.assign({}, now[key], { [f]: +s }); delete now[key];
    const keep = Object.keys(now).slice(-7), out = {};
    for (const k of keep) out[k] = now[k];
    out[key] = cur;
    try { fs.writeFileSync(file + '.tmp', JSON.stringify(out)); fs.renameSync(file + '.tmp', file); } catch (e) { /* not kept: the next run runs it */ }
  };
  return { passed: (f) => mine[f], write, tree: tree.slice(0, 8) };
}

const results = new Array(list.length), running = new Map(), t00 = Date.now();
let lastWord = Date.now(), done = 0;
const say = (s) => { process.stdout.write(s + '\n'); lastWord = Date.now(); };
const sec = (t) => ((Date.now() - t) / 1000).toFixed(0);
// a test runs in its own process group (detached), so a stopped test takes its browser and the browser's helpers with it: none is left
// holding the output pipe or the processors (a test killed alone left Chromium running, the next tests slower)
const killGroup = (ch) => { try { process.kill(-ch.pid, 'SIGKILL'); } catch (e) { try { ch.kill('SIGKILL'); } catch (e2) { /* gone */ } } };
// golden.test.js drives its scenarios on every processor; beside a browser test (software WebGL, the page's one thread) it leaves two of them
// free (25. 12. 2026, docs/nestabilni-testi.md 25: the first track of a page not built in 190 s; every such failure found was in a share with it)
// The plants' species (vrste.test.js, vrste-2 … vrste-4) build four worlds at once each, ~2 GB a process; side by side with other tests only
// their share of the processors (four parts at once would be 16 of them: 29. 12. 2026)
const ENV = (f) => /^vrste(-\d)?\.test\.js$/.test(f) && JOBS > 1 && !process.env.VRSTE_OTROK
  ? { ...process.env, VRSTE_OTROK: String(Math.max(1, Math.round(require('os').cpus().length / Math.min(JOBS, list.length)))) }
  : f === 'golden.test.js' && JOBS > 1 && !process.env.GOLDEN_JOBS && list.some(t => t.startsWith('browser/'))
  ? { ...process.env, GOLDEN_JOBS: String(Math.max(1, require('os').cpus().length - 2)) } : process.env;
function run(i) {
  const f = list[i], t0 = Date.now(), live = JOBS === 1 && !opt.quiet, out = [];
  if (PREJ && PREJ.passed(f) != null) {   // (passed on this very code already: prejsnji)
    done++; results[i] = { f, ok: true, s: String(PREJ.passed(f)), prej: true };
    say(`OK   [${done}/${list.length}] ${f} (${PREJ.passed(f)} s, prej: ista koda ${PREJ.tree})`);
    return Promise.resolve();
  }
  if (live) say(`\n### ${f}`);
  return new Promise((resolve) => {
    const id = (PREGLED_ID.exec(f) || [])[1], ch = spawn(process.execPath, id ? [path.join(__dirname, PREGLED), id] : [path.join(__dirname, f)], { stdio: live ? ['ignore', 'inherit', 'inherit'] : ['ignore', 'pipe', 'pipe'], detached: true, env: ENV(f) });
    running.set(f, { ch, t0, out });
    if (!live) { ch.stdout.on('data', d => out.push(d)); ch.stderr.on('data', d => out.push(d)); }
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; killGroup(ch); }, LIMIT_OF(f));
    ch.on('error', (e) => out.push(Buffer.from(`\n${e.message}\n`)));
    ch.on('close', (code, signal) => {
      clearTimeout(timer); running.delete(f); killGroup(ch);   // (and what it left behind)
      const ok = code === 0 && !timedOut, s = sec(t0), text = Buffer.concat(out).toString('utf8');
      done++;
      if (!live && !opt.quiet) say(`\n### ${f}\n${text.replace(/\n$/, '')}`);
      if (opt.quiet && !ok) {   // (quiet: a failed test's FAIL lines and its last lines, a stack trace among them)
        const lines = text.split('\n').filter(l => l.trim() && !/^OK\b/.test(l)), fails = lines.filter(l => /\bFAIL\b/.test(l));
        say(`\n### ${f}`); for (const l of [...new Set([...fails.slice(0, 40), ...lines.slice(-15)])]) say(l);
      }
      if (timedOut) say(`FAIL ${f}: stopped after ${LIMIT_OF(f) / 60000} min (TEST_TIMEOUT_MIN, TEST_SLOW, TEST_MEJA_MIN)`);
      if (opt.quiet || !live) say(`${ok ? 'OK  ' : 'FAIL'} [${done}/${list.length}] ${f} (${s} s)`);   // (each test as it ends, not only at the end)
      results[i] = { f, ok, s, timedOut };
      if (ok && PREJ) PREJ.write(f, s);
      if (!ok && process.env.GITHUB_ACTIONS) say(`::error title=${f}::${timedOut ? `stopped after ${LIMIT_OF(f) / 60000} min` : `exit ${code != null ? code : signal}`} (${s} s)`);   // (on GitHub: an annotation of the check run, readable where the job's log is not)
      resolve();
    });
  });
}
function summary(stopped) {
  const res = results.filter(Boolean);
  say(`\n=== summary${stopped ? ` (stopped by ${stopped}: ${res.length} of ${list.length} tests ended)` : ''}`);
  for (const r of res) if (!opt.quiet || !r.ok) say(`${r.ok ? 'OK  ' : 'FAIL'} ${r.f} (${r.s} s)${r.timedOut ? ' — timed out' : ''}${r.prej ? ' — prej (ista koda)' : ''}`);
  for (const [f, { t0 }] of running) say(`FAIL ${f} (${sec(t0)} s) — not ended, stopped with the run`);
  const nPrej = res.filter(r => r.prej).length;
  if (opt.quiet) say(`${res.filter(r => r.ok).length} of ${list.length} tests passed (${res.reduce((a, r) => a + (r.prej ? 0 : +r.s), 0)} s of tests, ${sec(t00)} s in all${JOBS > 1 ? `, ${JOBS} at once` : ''}${nPrej ? `; ${nPrej} passed before on the same code, not run again (--znova: every test)` : ''})`);
  else if (JOBS > 1) say(`(${sec(t00)} s in all, ${JOBS} tests at once)`);
  const bad = [...res.filter(r => !r.ok).map(r => r.f), ...running.keys()];
  if (process.env.TEST_PADLI && bad.length) require('fs').appendFileSync(process.env.TEST_PADLI, bad.join('\n') + '\n');
  return bad.length || res.length < list.length ? 1 : 0;
}
// the run itself stopped (Ctrl+C, a session's command out of time): its tests with it, and the summary of what ended
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => { const code = summary(sig); for (const { ch } of running.values()) killGroup(ch); process.exit(code || 1); });
process.on('exit', () => { for (const { ch } of running.values()) killGroup(ch); });

(async () => {
  if (JOBS > 1 && list.length > 1) say(`${list.length} tests, ${JOBS} at once (TEST_JOBS; browser ${BROWSER_JOBS}, TEST_BROWSER_JOBS)`);
  // (where a run can stay a long time: the tests of many minutes, by their times on GitHub, a session's machine ~2 times as long)
  const dolgi = list.filter(f => secs(f) >= 180 && !(PREJ && PREJ.passed(f) != null));
  if (dolgi.length) say(`long: ${dolgi.map(f => `${f} ~${Math.round(secs(f) / 60)} min`).join(', ')} (on GitHub; a session's machine ~2x)`);
  if (PREJ) say(`passes kept in .git/test-related.json (code ${PREJ.tree}): stopped, the same command goes on where it stopped; --znova runs every test`);
  const beat = BEAT > 0 && setInterval(() => {
    if (running.size && Date.now() - lastWord >= BEAT) say(`… ${sec(t00)} s: ${[...running].map(([f, { t0, out }]) => `${f} ${sec(t0)} s${zadnja(out)}`).join(', ')}`);
  }, Math.min(BEAT, 10000));
  // the longest first (SECS), so the run does not end on one long test alone; the browser tests at most BROWSER_JOBS at once, and the
  // ALONE ones only when nothing else runs
  const order = list.map((f, i) => i);
  if (JOBS > 1) order.sort((a, b) => secs(list[b]) - secs(list[a]) || a - b);
  const isB = (i) => list[i].startsWith('browser/');
  await new Promise((resolveAll) => {
    const next = () => {
      if (!order.length && !running.size) return resolveAll();
      while (running.size < JOBS && order.length) {
        if ([...running.keys()].some(f => ALONE.has(f))) break;   // (one that runs alone: nothing beside it)
        const nB = [...running.keys()].filter(f => f.startsWith('browser/')).length;
        const k = order.findIndex(i => ALONE.has(list[i]) ? !running.size : !isB(i) || nB < BROWSER_JOBS);
        if (k < 0) break;
        const i = order.splice(k, 1)[0];
        run(i).then(next);
      }
    };
    next();
  });
  if (beat) clearInterval(beat);
  process.exit(summary());
})();
