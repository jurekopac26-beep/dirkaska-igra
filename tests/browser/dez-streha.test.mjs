// Under a roof over the road it neither rains nor stands a puddle (js/render.js krito, streha; the note of 31. 12. 2026: black patches on the wet road
// of Monaco's tunnel at night): Monaco's tunnel, whose puddles are a mesh of their own, and the avalanche galleries of Caracoles, where the road's own
// shader lays the water (js/world-cesta.js, the fourth number of the water's row) and the wheels' splash (js/pljusk.js) asks for it. The graphics chip
// does the shaders' own streha(p) along the road: 0 under the roof, 1 in the open, over the roof as much as the roof is drawn.
//   node tests/browser/dez-streha.test.mjs
// @run 95 s
// @run with ^js/(render|world-cesta|world-dez|pljusk)\.js$
import { serve, launch, openGame, checker } from './lib.mjs';
const T = checker('no rain and no puddle under a roof'), srv = await serve(), browser = await launch();
const KRITO = { monaco: [[1664, 2026]], caracoles: [[7026, 7302], [7459, 7725]] };   // (the track's own metres; of the galleries of def.galleries those of 50 m and more)
try {
  for (const id of Object.keys(KRITO)) {
    const { page, errors } = await openGame(browser, srv.base + `/index.html?proga=${id}&t=0.5&vreme=dez`, { quality: 'normal', camera: 'chase' }, { width: 96, height: 54 });
    await page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 180000 });
    const r = await page.evaluate(({ id, L }) => {
      const g = window.__game, R = g.race, T = R.track, P = R.player, S = Render.ext.streha, B = Render.ext.pljusk, W = Render.world, Q = {}; g.pause();
      const in_ = (s, m) => L.some(([a, b]) => s > a + m && s < b - m), road = (s) => { const i = T.idx(s); return [T.px[i], T.hasElev ? T.hy[i] : 0, T.pz[i], i]; };
      const put = (s, n, dt) => { const [x, y, z, i] = road(s); P.place(x, z, T.hd[i]); if (T.hasElev) P.y = P.py = y; P.q = T.query(x, z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0; Render.resetCam(); for (let k = 0; k < n; k++) Render.frame(dt, 1, P, 'chase', {}); };
      const chip = (pts) => {   // streha() of the places [x, y, z], from the shader
        const n = pts.length, D = new Float32Array(n * 4); pts.forEach((p, i) => D.set(p.slice(0, 3), i * 4)); const t = new THREE.DataTexture(D, n, 1, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true;
        const gr = new THREE.WebGLRenderer(), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), gl = gr.getContext(), px = new Uint8Array(n * 4); gr.setSize(n, 1, false);
        sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: Object.assign({ uPts: { value: t } }, S.U), vertexShader: 'void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
          fragmentShader: 'uniform sampler2D uPts;\n' + S.GL + `\nvoid main() { gl_FragColor = vec4( streha( texture2D( uPts, vec2( gl_FragCoord.x / ${n}.0, 0.5 ) ).xyz ) ); }` })));
        gr.render(sc, cam); gl.readPixels(0, 0, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gr.dispose(); return pts.map((p, i) => px[i * 4] / 255);
      };
      const out = { len: 0, off: 0, chip: [], wet: R.rain };
      for (let s = 0; s < T.len; s++) { const k = S.pod(T, s); if (k) out.len++; if (k !== in_(s, 0) && !(in_(s, -3) && !in_(s, 3))) out.off++; }   // (to 3 m at the ends)
      for (const [a, b] of L) for (const [e, sg] of [[a, 1], [b, -1]]) {   // at both ends of every roof: the road from 60 m outside to 60 m inside, and 12 m over it
        put(e, 20, 0.1); const op = W.dyn.tunnel.mat.opacity, pts = []; for (let d = -60; d <= 60; d += 3) if (Math.abs(d) > 3) for (const h of [0.5, 12]) { const q = road(e + sg * d); pts.push([q[0], q[1] + h, q[2], d, h]); }
        const v = chip(pts), bad = pts.filter((p, i) => Math.abs(v[i] - (p[3] < 0 ? 1 : p[4] < 1 ? 0 : op)) > 0.02).length; out.chip.push([pts.length, bad, +op.toFixed(2), S.U.uKn.value]); }
      const [a, b] = L[0]; put(a - 220, 40, 1 / 60); out.pred = Render.wetFx().splashes; out.dalec = S.U.uKn.value; put((a + b) / 2, 40, 1 / 60); out.pod = Render.wetFx().splashes;   // the drops on the road round the car
      let pud = null; Render.scene.traverse(o => { if (o.name === 'rainpuddles') pud = o; });
      if (pud) { const p = pud.geometry.attributes.position; out.luz = p.count; out.luzPod = 0; for (let i = 0; i < p.count; i++) if (in_(T.query(p.getX(i), p.getZ(i), -1, Q).s, 1)) out.luzPod++; }
      if (B && T.def.galleries) { B.look(T); const voda = (s0, s1) => { let n = 0; for (let s = s0; s < s1; s++) for (let d = -3; d <= 3; d++) { const i = T.idx(s); if (B.at(T, T.px[i] + T.nx[i] * d, T.hasElev ? T.hy[i] : 0, T.pz[i] + T.nz[i] * d, 0, i)) n++; } return n; };
        out.kolo = [voda(a + 2, b - 2), voda(a - 2 - (b - a), a - 2)]; const Z = B.found.road; if (Z) { const I = Z.U.uCeP.value.image, o = (Z.rob ? 2 : 1) * I.width * 4; out.vrsta = [0, 0, 0]; for (let k = 0; k < I.width; k++) { const s = (k + 0.5) / I.width * T.len, c = I.data[o + k * 4 + 3]; if (in_(s, T.len / I.width + 3)) { out.vrsta[0]++; if (c === 255) out.vrsta[1]++; } else if (!in_(s, -T.len / I.width - 3) && c) out.vrsta[2]++; } } }
      return out;
    }, { id, L: KRITO[id] });
    const m = KRITO[id].reduce((n, [a, b]) => n + b - a, 0), J = JSON.stringify(r);
    T.check(`${id}: under a roof is the covered stretch and nothing else`, Math.abs(r.len - m) < 8 && r.off === 0, J);
    T.check(`${id}: for the shaders it is dry under the roof, wet in the open, and over the roof as the roof is drawn`, r.chip.length === 2 * KRITO[id].length && r.chip.every(c => c[1] === 0 && c[3] === 1), J);
    T.check(`${id}: drops splash on the road before it, none under it`, r.pred > 5 && r.pod === 0 && r.dalec === 0, J);
    if (id === 'monaco') T.check('monaco: puddles along the lap, none in the tunnel', r.luz > 200 && r.luzPod === 0, J);
    else { T.check('caracoles: a wheel finds no water in the gallery, before it does', r.kolo[0] === 0 && r.kolo[1] > 20, J);
      T.check("caracoles: the road's water row is dry under the galleries and only there", r.vrsta && r.vrsta[0] > 20 && r.vrsta[1] === r.vrsta[0] && r.vrsta[2] === 0, J); }
    T.check(`${id}: no page errors`, errors.length === 0, errors.slice(0, 3).join(' | ')); await page.close();
  }
} finally { await browser.close(); srv.close && srv.close(); }
T.done();
