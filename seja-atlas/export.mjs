// scratch (k11): open the CLUB close view as render.mjs (k9) does and export its scene for Blender (scene.json + scene.bin) and a screenshot
import fs from 'node:fs';
import { serve, launch, openGame } from '/home/user/dirkaska-igra/tests/browser/lib.mjs';
const OUT = './';
const srv = await serve(), browser = await launch();
const U = { motor: 0, gume: 0, zavore: 0, aero: 0 };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', car: 0 }, { width: 1920, height: 1080 }, { menu: true, context: { deviceScaleFactor: 2 } });
  const reload = async (save) => { await page.evaluate((j) => localStorage.setItem('tdgp-career', JSON.stringify(j)), save); await page.reload(); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot, null, { timeout: 120000 }); };
  let save = { v: 2, on: true, money: 50900, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: U }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } };
  await reload(save);
  const ids = await page.evaluate(() => window.__game.kariera().atlas.stopnje[0].dogodki.filter(e => e.vrsta !== 'razred').slice(0, 3).map(e => e.id));
  save = { ...save, pot: { ...save.pot, pokali: { [ids[0]]: 1, [ids[1]]: 1, [ids[2]]: 3 } } };
  await reload(save);
  const r = await page.evaluate(async () => {
    const O = THREE.WebGLRenderer;   // (r128 defines render() in the constructor: wrap the constructor to catch the atlas's renderer and its scenes)
    THREE.WebGLRenderer = function (o) { const r = new O(o), rn = r.render; window.__AR = r; r.render = function (s, c) { window.__AS = s; window.__AC = c; return rn.apply(this, arguments); }; return r; };
    THREE.WebGLRenderer.prototype = O.prototype;
    const wait = async () => { const t = performance.now(); while (performance.now() - t < 30000) { const R = window.MenuAtlas && MenuAtlas._R(); if (R && R.frames >= 1 && !R.moving) { await new Promise(q => setTimeout(q, 500)); return MenuAtlas._R(); } await new Promise(q => setTimeout(q, 100)); } return MenuAtlas._R(); };
    const v = window.__game.kariera(), h = document.getElementById('menu-host'), root = h.shadowRoot.getElementById('mn');
    MenuDolina.open({ root, view: v, izid: null, start: () => false, close: () => {} });
    await wait(); await MenuAtlas.blizu('club'); await new Promise(q => setTimeout(q, 600)); await wait();
    const s = window.__AS, cam = window.__AC, ren = window.__AR;
    const b64 = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(t); };
    let dio = null, lawn = null, sun = null, hemi = null;
    s.traverse((o) => { if (o.isMesh && o.material.vertexColors) dio = o; else if (o.isMesh && o.material.isShadowMaterial) lawn = o; else if (o.isDirectionalLight) sun = o; else if (o.isHemisphereLight) hemi = o; });
    const g = dio.geometry, A = g.attributes;
    const sz = new THREE.Vector2(); ren.getDrawingBufferSize(sz);
    cam.updateMatrixWorld(); lawn.updateMatrixWorld(); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
    const cv = ren.domElement, cs = getComputedStyle(cv);
    return {
      bin: { position: b64(A.position.array), normal: b64(A.normal.array), color: b64(A.color.array), aBase: b64(A.aBase.array), index: b64(new Uint32Array(g.index.array)) },
      counts: { verts: A.position.count, tris: g.index.count / 3 },
      dioMatrix: dio.matrixWorld.elements.slice(),
      lawn: { matrix: lawn.matrixWorld.elements.slice(), w: lawn.geometry.parameters.width, h: lawn.geometry.parameters.height, opacity: lawn.material.opacity },
      cam: { matrix: cam.matrixWorld.elements.slice(), fov: cam.fov, aspect: cam.aspect, near: cam.near, far: cam.far, view: cam.view ? Object.assign({}, cam.view) : null, proj: cam.projectionMatrix.elements.slice(), zoom: cam.zoom },
      sun: { pos: sun.position.toArray(), tgt: sun.target.position.toArray(), wpos: new THREE.Vector3().setFromMatrixPosition(sun.matrixWorld).toArray(), wtgt: new THREE.Vector3().setFromMatrixPosition(sun.target.matrixWorld).toArray(), color: sun.color.toArray(), intensity: sun.intensity, mapSize: sun.shadow.mapSize.toArray(), radius: sun.shadow.radius, bias: sun.shadow.bias, normalBias: sun.shadow.normalBias, cam: { l: sun.shadow.camera.left, r: sun.shadow.camera.right, t: sun.shadow.camera.top, b: sun.shadow.camera.bottom, n: sun.shadow.camera.near, f: sun.shadow.camera.far } },
      hemi: { sky: hemi.color.toArray(), ground: hemi.groundColor.toArray(), intensity: hemi.intensity, pos: hemi.position.toArray() },
      ren: { buf: [sz.x, sz.y], pr: ren.getPixelRatio(), toneMapping: ren.toneMapping, exposure: ren.toneMappingExposure, outputEncoding: ren.outputEncoding, physical: ren.physicallyCorrectLights, shadowType: ren.shadowMap.type },
      canvas: { css: [cv.clientWidth, cv.clientHeight], bg: cs.backgroundImage, rect: cv.getBoundingClientRect().toJSON() },
      gl: (() => { const c = ren.getContext(); const d = c.getExtension('WEBGL_debug_renderer_info'); return { v2: ren.capabilities.isWebGL2, r: d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : '', fl: !!c.getExtension('EXT_color_buffer_float'), fb: !!c.getExtension('EXT_float_blend') }; })(),
    };
  });
  await page.screenshot({ path: OUT + 'export-club.png' });
  const bin = r.bin; delete r.bin;
  const parts = ['position', 'normal', 'color', 'aBase', 'index'].map(k => Buffer.from(bin[k], 'base64'));
  r.binLayout = {}; let off = 0; ['position', 'normal', 'color', 'aBase', 'index'].forEach((k, i) => { r.binLayout[k] = [off, parts[i].length]; off += parts[i].length; });
  fs.writeFileSync(OUT + 'scene.bin', Buffer.concat(parts)); fs.writeFileSync(OUT + 'scene.json', JSON.stringify(r, null, 1));
  console.log(JSON.stringify({ counts: r.counts, cam: r.cam, sun: r.sun, hemi: r.hemi, ren: r.ren, canvas: r.canvas, gl: r.gl, lawn: r.lawn, errors: errors.slice(0, 3) }));
} finally { await browser.close(); await srv.close(); }
