// The puddles of the wet look (js/world-dez.js) are drawn by the road's shader; the wheels' splash (js/pljusk.js) finds them with the same sums on the
// processor (World.dez.lisa). Here the graphics chip does the shader's own sums over three places of the world and both must agree.
//   node tests/browser/lise.test.mjs
// @run with ^js/(world-dez|pljusk)\.js$
import { serve, launch, openGame, checker } from './lib.mjs';
const T = checker('lise'), srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html?proga=izoard&t=0.5&vreme=dez', { quality: 'normal' }, { width: 96, height: 54 });
  await page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 180000 });
  const r = await page.evaluate(() => {
    const D = World.dez, N = 256, STEP = 0.31, gr = new THREE.WebGLRenderer(), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); gr.setSize(N, N, false);
    const line = (D.FB.match(/smoothstep\( dzG, dzG \+ 0\.05, (.+) \);/) || [])[1];
    const m = new THREE.ShaderMaterial({ uniforms: { uO: { value: new THREE.Vector2() } }, vertexShader: 'void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
      fragmentShader: D.FS.replace('#include <common>', 'uniform vec2 uO;').replace(/varying vec3 \w+;/g, '') + '\nvoid main() { vec3 dzP = vec3( uO.x + ( gl_FragCoord.x - 0.5 ) * 0.31, 0.0, uO.y + ( gl_FragCoord.y - 0.5 ) * 0.31 ); gl_FragColor = vec4( step( ' + (0.74 - 0.14 * D.MOKRO[1] + 0.025).toFixed(6) + ', ' + line + ' ) ); }' });
    sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); const px = new Uint8Array(N * N * 4), gl = gr.getContext(); let n = 0, on = 0, bad = 0;
    for (const [x, z] of [[0, 0], [-1800, 2400], [3999, -3777]]) {
      m.uniforms.uO.value.set(x, z); gr.render(sc, cam); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = D.lisa(x + i * STEP, z + j * STEP, 1); n++; if (c) on++; if (c !== px[(j * N + i) * 4] > 127) bad++; }
    }
    gr.dispose(); return { line: !!line, look: !!D.S, n, on, bad };
  });
  T.check('a puddle is where the shader draws it: under one place in a thousand otherwise (on the outline)', r.line && r.look && r.on > r.n * 0.05 && r.bad < r.n * 0.001, JSON.stringify(r));
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close && srv.close(); }
T.done();
