// Canaries without its invisible fence (def.unfenced): the line that still stops a car (def.rock in js/tracks/canaries.js) is where the drawn world has
// its houses, its stone wall at the hairpin and the steep slope beside the road (tools/canaries-ovire.mjs), within 0.3 m.
//   node tests/browser/canaries-ovire.test.mjs
// @run 30 s
// @run with ^js/(world(-canaries|-prelaz)?|tracks/canaries|data/ograje)\.js$|^tools/canaries-ovire\.mjs$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';
import { probe, runsOf, fileRuns, apart } from '../../tools/canaries-ovire.mjs';

const T = checker('Canaries: what stops a car beside the road');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase' });
  await startTrack(page, 'canaries');
  const raw = await page.evaluate(probe, 2.5), runs = runsOf(raw), have = fileRuns(), d = have ? apart(runs, have, raw.w) : 99;
  T.check('def.rock is the drawn rails, houses and slope (else node tools/canaries-ovire.mjs)', runs.length > 30 && d <= 0.3, `${runs.length} runs, ${d.toFixed(2)} m apart`);
  T.check('no page errors', !errors.length, errors.slice(0, 2).join(' | '));
} finally { await browser.close(); srv.close && srv.close(); }
T.done();
