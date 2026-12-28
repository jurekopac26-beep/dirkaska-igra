// The roofs of Biķernieki's stands: the ribs of their sheets fade into the sheet's mean tone where a pixel grows to their width (calmRoofs in
// js/world-bikernieki.js), else they shimmer as the car moves. The stands' meshes come only at the end of the build (World.peopleSteps,
// js/world-ljudje.js), so the change is made after it: on 23. 12. 2026 it hung on World.people, which the build no longer calls, and was
// silently never made. Here through the game's own build: every stand's material changed once, the shader that draws them compiled with it;
// built a second time the same; another circuit with stands (Buriram) without it.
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
    const mats = new Set(); let meshes = 0; Render.world.root.traverse(m => { if (m.name === 'standSteps') { meshes++; mats.add(m.material); } });
    // each material's shader as the game would hand it to the renderer: the kit's line and how many times the ribs are faded in it
    const n = [...mats].map(M => {
      const sh = { uniforms: {}, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader };
      M.onBeforeCompile(sh, null);
      return { kit: sh.fragmentShader.includes('vec4 stK = texture2D( map, vUv );'), calm: sh.fragmentShader.split('stK.r = mix( stK.r, 0.914').length - 1, key: (M.customProgramCacheKey().match(/-bk/g) || []).length };
    });
    return { id: window.__game.race.track.def.id, meshes, n };
  });
  for (const [id, want, what] of [['bikernieki', 1, 'the ribs faded, once'], ['buriram', 0, 'another circuit\'s stands as they were'], ['bikernieki', 1, 'built again: faded, once']]) {
    await startTrack(page, id);
    const r = await look();
    T.check(`${id}: ${what}`, r.id === id && r.meshes > 0 && r.n.length > 0 && r.n.every(m => m.kit && m.calm === want && m.key === want), JSON.stringify(r));
  }
  T.check('no errors (the shader compiles)', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
