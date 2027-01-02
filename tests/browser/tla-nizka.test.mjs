// NIZKA (the phone) on Pikes Peak, Mapileng and Chapman's Peak (docs/hitrost-nizka.md): the slowest roads' own ground takes the cheaper
// shader there and nowhere else. Pikes Peak and Mapileng on NIZKA: their ground, rocks, leaves and road under keys of their own ('…n'), every replacement of
// the shader found (a text that is no longer there says so on the console: 'NIZKA: …'), one size of the pictures kept between
// builds, one read of it (up to 4 of the slabs'); on SREDNJA right after it the old keys, the old shader and the pictures as they were made. Chapman's Peak, which takes the same
// ground: its shader the old one on NIZKA too. No page errors (a shader that does not compile is one).
//   node tests/browser/tla-nizka.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Lastna tla na NIZKI: Pikes Peak, Mapileng');
const srv = await serve();
const browser = await launch();
const SET = { quality: 'normal', shadows: 1, camera: 'chase', weather: 'dry', season: 'summer', tod: 'day', mode: 'tt' };
const probe = async (page, id) => {
  await startTrack(page, id);
  return page.evaluate(async () => {
    const raf = () => new Promise(res => requestAnimationFrame(res)), W = Render.world, near = THREE.LinearMipmapNearestFilter, keys = new Set(), tex = {}, seen = new Set();
    let cheap = 0; __game.pause(); for (let k = 0; k < 3; k++) await raf();
    W.root.traverse((o) => { for (const m of [].concat(o.material || [])) { if (seen.has(m)) continue; seen.add(m);
      const key = String(m.customProgramCacheKey ? m.customProgramCacheKey() : ''), own = key.match(/pk(?:Ground|Skala|Grav|Road|Listje)\d*(?:k\d+)?n?\b|k[pr]-\w+/g); if (!own) continue;
      own.forEach(k => keys.add(k));   // (only the roads' own parts: what the shared code puts around them, 'vzm|cloud|…', is not theirs)
      const S = m.isMeshPhongMaterial ? THREE.ShaderLib.phong : THREE.ShaderLib.lambert, sh = { uniforms: {}, vertexShader: S.vertexShader, fragmentShader: S.fragmentShader };
      m.onBeforeCompile(sh); if (/pkSj|pkBl|krJ/.test(sh.fragmentShader)) cheap++;
      for (const u of ['krDt', 'krGt', 'pkRub', 'uSk']) { const t = sh.uniforms[u] && sh.uniforms[u].value; if (t) tex[u] = t.anisotropy + (t.minFilter === near ? 'n' : ''); } } });
    return { keys: [...keys].sort().join(' '), cheap, tex };
  });
};
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', Object.assign({ detail: 'low' }, SET), { width: 480, height: 270 });
  const said = []; page.on('console', (m) => { if (/NIZKA: /.test(m.text())) said.push(m.text()); });
  const at = {};   // (a detail for all the four, then the next: the same track started again keeps its world)
  for (const d of ['low', 'med']) { await page.evaluate((d) => { __game.S.detail = d; }, d); for (const id of ['pikes', 'pikesg', 'mapileng', 'chapman']) at[id + ' ' + d] = await probe(page, id); }
  // [keys, shaders that took the cheaper way, the pictures' reads (n: one size of them, the nearest)]
  const want = {
    'pikes low': ['pkGround13n pkListjen pkRoad10n pkSkalan', 5, { pkRub: '4n', uSk: '1n' }], 'pikes med': ['pkGround13 pkListje pkRoad10 pkSkala', 0, { pkRub: '8', uSk: '4' }],
    'pikesg low': ['pkGrav4n pkGround13n pkListjen pkSkalan', 5, { pkRub: '4n', uSk: '1n' }], 'pikesg med': ['pkGrav4 pkGround13 pkListje pkSkala', 0, { pkRub: '8', uSk: '4' }],
    'mapileng low': ['kp-dalecn kp-terasen kp-tlan kr-list kr-skala1 kr-trava3n kr-trava3n1 pkGround2n', 2, { krDt: '1n', krGt: '1n' }], 'mapileng med': ['kp-dalec kp-teraset kp-tlat kr-list kr-skala kr-trava3 kr-trava31 pkGround2', 0, { krDt: '2', krGt: '4' }],
    'chapman low': ['pkGround2k3', 0, {}], 'chapman med': ['pkGround2k3', 0, {}] };
  for (const k in want) { const [keys, cheap, tex] = want[k], g = at[k], own = {}; for (const u in tex) own[u] = g.tex[u];
    T.check(k + ': its own keys', g.keys === keys, g.keys); T.check(k + ': the cheaper shader in ' + cheap, g.cheap === cheap, g.cheap); T.check(k + ': the reads', JSON.stringify(own) === JSON.stringify(tex), JSON.stringify(g.tex)); }
  T.check('every replacement found', !said.length, said.join(' | ')); T.check('no page errors', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
