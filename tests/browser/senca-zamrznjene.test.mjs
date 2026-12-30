// The contact shade at the foot of walls (js/world.js aoWorld, #1836): put right (dark at the wall, clear a metre out) only on the tracks
// that are not frozen; a frozen one (test: true or pending: true in js/tracks/<id>.js) keeps the old, flipped picture (the user's choice of
// 22. 12. 2026, »senca-zamrznjene«: B). Read as drawn: the picture's alpha at the strip's wall side and at its far side. Frozen and not
// frozen in turn, so that a picture kept from the last world is not taken for the wrong one.
//   node tests/browser/senca-zamrznjene.test.mjs
// @run 90 s
// @run with ^js/world\.js$
import { serve, launch, openGame, startTrack, checker, SKRITA } from './lib.mjs';

const T = checker('Senca ob vznožju sten: zamrznjene proge ohranijo staro');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', camera: 'chase' });
  for (const [id, flag] of [[SKRITA, 'test'], ['izoard', null], ['dades', 'pending'], ['silkeborg', null], ['toskana', 'test']]) {
    await startTrack(page, id);
    const r = await page.evaluate((id) => {
      const d = TRACK_DEFS.find(q => q.id === id); let foot = null, far = null, n = 0;
      Render.world.root.traverse(m => {
        if (m.name !== 'ao' || !m.geometry.index || m.geometry.index.count < 6) return; n++;
        const U = m.geometry.attributes.uv.array, I = m.geometry.index.array, mp = m.material.map, c = mp.image, D = c.getContext('2d').getImageData(0, 0, 1, c.height).data;
        const al = (v) => D[Math.round((mp.flipY ? 1 - v : v) * (c.height - 1)) * 4 + 3], a = al(U[I[0] * 2 + 1]), b = al(U[(I[0] + 3) * 2 + 1]);
        if (foot === null) { foot = a; far = b; } else if (foot !== a || far !== b) foot = far = -1;   // (the same on all its strips)
      });
      return { test: !!d.test, pending: !!d.pending, n, foot, far };
    }, id);
    T.check(`${id}: ${flag ? `frozen (${flag})` : 'not frozen'}`, r.test === (flag === 'test') && r.pending === (flag === 'pending'), JSON.stringify(r));
    T.check(`${id}: the shade ${flag ? 'as it was (clear at the foot, dark a metre out)' : 'dark at the foot, clear at the far side'}`,
      r.n > 0 && (flag ? r.foot === 0 && r.far === 255 : r.foot === 255 && r.far === 0), `foot ${r.foot}, far ${r.far}, ${r.n} cells`);
  }
  T.check('no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
