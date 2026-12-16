// izrezi 3/4 spredaj, nizka kamera, isti fotoaparat za vse (skupno merilo); + piksli žarometov in koles
import { serve, launch } from '/workspace/kz/tests/browser/lib.mjs';
import fs from 'node:fs';
const D = process.argv[2], LIST = JSON.parse(process.argv[3]);   // [[id, hex], ...]
const srv = await serve(), browser = await launch(); const out = {};
try { const page = await (await browser.newContext({ viewport: { width: 800, height: 500 } })).newPage();
  await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready, null, { timeout: 120000 });
  await page.evaluate(() => { const T = window.THREE, P = T.WebGLRenderer.prototype, R0 = P.render;
    const lerp = (a, b, t) => a + (b - a) * t, S = 64;
    const mk = (fn) => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S);
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = fn(i / (S - 1), j / (S - 1)), o = (j * S + i) * 4; im.data[o] = q[0]; im.data[o + 1] = q[1]; im.data[o + 2] = q[2]; im.data[o + 3] = 255; } g.putImageData(im, 0, 0); return c; };
    const sky = (t) => [lerp(70, 236, t * t), lerp(110, 196, t * t), lerp(176, 168, t * t)];
    const side = (u, v) => v < 0.5 ? sky(v / 0.5) : v < 0.56 ? [214, 170, 120] : [lerp(112, 64, (v - 0.56) / 0.44), lerp(96, 58, (v - 0.56) / 0.44), lerp(82, 52, (v - 0.56) / 0.44)];
    const done = new WeakSet();
    const OB = T.Object3D.prototype.onBeforeRender; T.Object3D.prototype.onBeforeRender = function (rr, sc0) { if (OB) OB.apply(this, arguments); if (!this.isScene) return; const sc = this;
    if (!sc.__p860l) { sc.__p860l = 1; const k = new T.DirectionalLight(0xffd2a0, 0.55); k.position.set(4, 6, -9); sc.add(k); const r = new T.DirectionalLight(0xffc890, 0.45); r.position.set(-8, 3, 6); sc.add(r); const f = new T.HemisphereLight(0x9cb4e0, 0x8a5a3a, 0.18); sc.add(f); } window.__n = (window.__n || 0) + 1; sc.traverse(o => { const ms = o.material ? [].concat(o.material) : []; for (const m of ms) { if (done.has(m) || !(m.envMap || (m.userData && m.userData.cg))) continue; done.add(m);
      const e = m.envMap; if (e && !e.__p860) { e.image = [mk(side), mk(side), mk(() => sky(0)), mk(() => [70, 62, 54]), mk(side), mk(side)]; e.needsUpdate = true; e.__p860 = 1; }
      m.reflectivity *= 0.7; if (m.userData && m.userData.cg) { m.envMap = null; } if (m.specular && m.userData.cg && !m.userData.cg.glass) { m.specular.multiplyScalar(0.25); m.shininess = 30; } else if (m.specular && m.userData.cg) { m.specular.multiplyScalar(0.45); if (m.color) m.color.setHex(0x1a2232); m.specular.setHex(0x303438); m.shininess = 24; if (m.emissive) m.emissive.setHex(0); if (m.opacity !== undefined && m.transparent) m.opacity = Math.max(m.opacity, 0.9); }
      if (m.userData && m.userData.cg && !m.userData.cg.glass) { const ob = m.onBeforeCompile, k0 = m.customProgramCacheKey;
        m.onBeforeCompile = (sh, r) => { ob(sh, r); sh.uniforms.uCgSh = { value: 0.22 };
          sh.fragmentShader = sh.fragmentShader.replace('mix(2.6, 4.0, cgG)', 'mix(0.55, 1.2, cgG)').replace('pow(cgNh, 8.0) * 0.4', 'pow(cgNh, 8.0) * 0.18').replace('cgFr * 0.6 * cgNl', 'cgFr * 0.2 * cgNl').replace('cgFr * mix(0.3, 0.5, cgG))', 'cgFr * mix(0.06, 0.1, cgG))').replace('outgoingLight += uCgSunC * cg * (1.0 - cgD); }', 'outgoingLight += uCgSunC * cg * (1.0 - cgD); } outgoingLight = mix(outgoingLight, outgoingLight * 0.3 + vec3(0.035, 0.045, 0.065), cgG);'); window.__c = (window.__c || 0) + 1; };
        m.customProgramCacheKey = () => k0.call(m) + '-p860'; }
      if (m.userData && m.userData.cg && m.userData.cg.glass) { const ob = m.onBeforeCompile, k0 = m.customProgramCacheKey;
        m.onBeforeCompile = (sh, r) => { ob(sh, r); sh.fragmentShader = sh.fragmentShader.replace(/}\s*$/, ' gl_FragColor.rgb = gl_FragColor.rgb * 0.18 + vec3(0.045, 0.055, 0.075); }'); window.__g = (window.__g || 0) + 1; };
        m.customProgramCacheKey = () => k0.call(m) + '-p860g'; }
      m.needsUpdate = true; } }); }; });
  for (const [id, color] of LIST) {
    const r = await page.evaluate(([id, color]) => { const M = Core.MODELS.find(m => m.id === id); if (!M) return null; const W = 3200, H = 2000;
      const k = Render.kitInfo(id), R = k && k.ranges || {}, hx = M.len / 2 - 0.06, hz = M.wid / 2 - 0.27;
      const HL = R.headL ? R.headL.c : [hx, 0.64, -hz], HR = R.headR ? R.headR.c : [hx, 0.64, hz];
      const cam = { p: [9.6, 0.95, -7.2], t: [0, 0.72, 0], fov: 24 };
      const mk = [[0, 0, 0], [0, 1, 0], HL, HR, [M.a, 0, -M.wid / 2], [-M.b, 0, -M.wid / 2], [M.a, 0, M.wid / 2], [-M.b, 0, M.wid / 2], [M.len / 2, 0, 0], [-M.len / 2, 0, 0]];
      const px = (bg) => { const cv = Render.carShot({ id, color, cam, w: W, h: H, floor: false, grid: false, bg, blob: false, mark: mk }); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(cv, 0, 0); return { d: x.getImageData(0, 0, W, H), m: cv.marks }; };
      const A = px('#000000'), B = px('#ffffff'), a = A.d.data, b = B.d.data;
      for (let i = 0; i < a.length; i += 4) { const al = 255 - Math.max(b[i] - a[i], b[i + 1] - a[i + 1], b[i + 2] - a[i + 2]); if (al > 6) { const q = 255 / al; a[i] = Math.min(255, a[i] * q); a[i + 1] = Math.min(255, a[i + 1] * q); a[i + 2] = Math.min(255, a[i + 2] * q); } a[i + 3] = al < 6 ? 0 : al; }
      const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(A.d, 0, 0);
      return { u: c.toDataURL('image/png'), m: A.m }; }, [id, parseInt(color, 16)]);
    if (!r) { console.log('NI', id); continue; }
    fs.writeFileSync(D + id + '.png', Buffer.from(r.u.split(',')[1], 'base64')); out[id] = r.m.map(p => p.map(v => +v.toFixed(1))); console.log(id, JSON.stringify(out[id].slice(0, 4)));
  }
} finally { await browser.close(); await srv.close(); }
fs.writeFileSync(D + 'marks.json', JSON.stringify(out));
