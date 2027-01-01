// Seul: the city wall's high outer side and the park's open shelters stand (Render.world.stats). The high side is OSM's line of the outer
// face (barrier=wall, height=11, 128 m, in SE_DATA.walls with its height) and the stretch at 1430-1576 m; a shelter counts when at least one
// of its roofs is drawn.
//   node tests/browser/seoul-okolica.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Seul: the high city wall and the shelters');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase' });
  await startTrack(page, 'seoul');
  const r = await page.evaluate(() => ({ st: Render.world.stats, tall: SE_DATA.walls.filter(w => w[0] === 0 && w[2] >= 8).map(w => w[2]), k11: SE_DATA.bld.filter(b => b[6] === 11).length, walks: (SE_DATA.walks || []).length, r15: Render.world.r15 && { n: Render.world.r15.platforms, wall: Render.world.r15.platformWall } }));
  T.check('the data has the height of the wall\'s outer face (OSM: 11 m)', r.tall.length === 1 && r.tall[0] === 11, JSON.stringify(r.tall));
  T.check('the wall stands, the low side longer than the high one', r.st.wall > 800 && r.st.wallHigh < r.st.wall / 2, `${r.st.wall} m, high ${r.st.wallHigh} m`);
  T.check('the high side: the 128 m face and 1430-1576 m, less the steps at the ends (200-290 m)', r.st.wallHigh >= 200 && r.st.wallHigh <= 290, `${r.st.wallHigh} m`);
  T.check('the round speed signs and OSM\'s guideposts stand', r.st.znaki === 3 && r.st.kazipoti >= 4 && r.st.kazipoti <= 9, `${r.st.znaki} signs, ${r.st.kazipoti} guideposts`);
  T.check('the park\'s shelters stand, no more than the data has', r.st.shelters >= 3 && r.st.shelters <= r.k11, `${r.st.shelters} of ${r.k11}`);
  T.check('the pavements by the city street lie on the ground (OSM sidewalks, 2650-2708 m right)', r.walks === 2 && r.st.walks >= 20 && r.st.walks <= 80, `${r.walks} ways, ${r.st.walks} quads`);
  T.check('the four level platforms by the tower stand (OSM outlines, 1569-1650 m right)', !!r.r15 && r.r15.n === 4 && r.r15.wall > 2 && r.r15.wall < 20, JSON.stringify(r.r15));
  T.check('no errors on the page', errors.length === 0, errors.slice(0, 2).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
