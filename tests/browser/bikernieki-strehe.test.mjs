// The roofs of Biķernieki's stands: the ribs of their sheets fade into the sheet's mean tone where a pixel grows to their width (calmRoofs in
// js/world-bikernieki.js), else they shimmer as the car moves. The stands' meshes come only at the end of the build (World.peopleSteps,
// js/world-ljudje.js), so the change is made after it: on 23. 12. 2026 it hung on World.people, which the build no longer calls, and was
// silently never made. Here through the game's own build: every stand's material changed once, the shader that draws them compiled with it;
// built a second time the same; another circuit with stands (Buriram) without it. And the covered stands' seats in the one colour OSM gives
// them (#FAA0A9; standCols), the open stands' as the game draws them, a white rim along the edges of their roofs, no broken vertex.
//   node tests/browser/bikernieki-strehe.test.mjs
// @run 120 s
// @run with ^js/world(-bikernieki|-ljudje|-rbring)?\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Biķernieki: the ribs of the stands\' roofs calmed');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase' });
  const look = () => page.evaluate(() => {
    const mats = new Set(); let meshes = 0, bad = 0, pink = 0, other = 0; Render.world.root.traverse(m => { if (m.name === 'standSteps') { meshes++; mats.add(m.material);
      const g = m.geometry, S = g.attributes.aSeat, U = g.attributes.uv, K = Tex.STAND_KIT; for (const k in g.attributes) if (g.attributes[k].count !== g.attributes.position.count || g.attributes[k].array.some(v => !Number.isFinite(v))) bad++;
      if (S) for (let k = 0; k < S.count; k++) { const v = (1 - U.getY(k)) * K.H; if (S.getX(k) + S.getY(k) + S.getZ(k) > 0 && v > K.pan[0] - 0.01 && v < K.pan[1] + 0.01) { if (Math.abs(S.getX(k) - 0xfa / 255) < 0.004 && Math.abs(S.getY(k) - 0xa0 / 255) < 0.004 && Math.abs(S.getZ(k) - 0xa9 / 255) < 0.004) pink++; else other++; } } } });
    // each material's shader as the game would hand it to the renderer: the kit's line and how many times the ribs are faded in it
    const n = [...mats].map(M => {
      const sh = { uniforms: {}, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader };
      M.onBeforeCompile(sh, null);
      return { kit: sh.fragmentShader.includes('vec4 stK = texture2D( map, vUv );'), calm: sh.fragmentShader.split('stK.r = mix( stK.r, 0.914').length - 1, key: (M.customProgramCacheKey().match(/-bk/g) || []).length };
    });
    return { id: window.__game.race.track.def.id, meshes, n, bad, pink, other, st: World.api.rbLook.bikernieki && World.api.rbLook.bikernieki.standStats };
  });
  for (const [id, want, what] of [['bikernieki', 1, 'the ribs faded, once'], ['buriram', 0, 'another circuit\'s stands as they were'], ['bikernieki', 1, 'built again: faded, once']]) {
    await startTrack(page, id);
    const r = await look();
    T.check(`${id}: ${what}`, r.id === id && r.meshes > 0 && r.n.length > 0 && r.n.every(m => m.kit && m.calm === want && m.key === want), JSON.stringify(r));
    T.check(`${id}: ${want ? 'the covered stands\' seats in OSM\'s colour, the open ones as they were, the roofs with a white rim' : 'no seat in that colour'}`, r.bad === 0 && r.other > 0 && (want ? r.pink > 1000 && r.st.edge > 250 && r.st.edge < 450 && r.st.rim > 0 : r.pink === 0), JSON.stringify({ bad: r.bad, pink: r.pink, other: r.other, st: r.st }));
  }
  T.check('no errors (the shader compiles)', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
