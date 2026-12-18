// Slike notranjosti Kolibrija v garaži (390×845): prtljažnik odprt, obe stekli vrat spuščeni (zadnji bočni stekli sta fiksni);
// pogledi: od strani (desno okno), od blizu (levo okno), armatura, sopotnikova stran, zadnja klop, zadaj v prtljažnik, cel avto, od zgoraj.
// node tools/notr-slike.mjs <ime> [B] [mapa]   (B: nekdanji ?notr=B, zdaj vgrajena; parameter ne škodi)
import { serve, launch } from '../tests/browser/lib.mjs';
const out = process.argv[2] || 'notr', variant = process.argv[3] || '', dir = process.argv[4] || '.';
const srv = await serve(), browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 845 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); page.on('pageerror', e => console.error('ERR', e.message));
  await page.goto(srv.base + '/garaza.html' + (variant ? '?notr=' + variant : ''));
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate(() => { __garage.hold = true; __garage.guide(99); });
  await page.evaluate(async () => { if (__garage.S.car !== 'kolibri') __garage.pickCar('kolibri'); for (let i = 0; i < 60 && Garage3D.busy; i++) { __garage.advance(0.5); await new Promise(r => setTimeout(r, 0)); } });
  // (both doors' glass down as a tap on each window lowers it)
  await page.evaluate(async () => { const run = async (n) => { for (let i = 0; i < n; i++) { __garage.advance(0.25); await new Promise(r => setTimeout(r, 0)); } };
    Garage3D.win('doorL'); Garage3D.win('doorR'); await run(8);
    // (then the tailgate up: that raises the windows as built, so their glass goes down again by hand, where the garage's frames keep it)
    Garage3D.openPart('trunk'); await run(8);
    const G = Garage3D.cur.v.body.geometry, W = G.userData.__win, p = G.attributes.position.array;
    for (const sd in (W && W.s) || {}) { const S = W.s[sd], h = 0.97 * (S.box[3] - S.box[2]); for (let j = 0; j < S.v.length; j++) { S.y[j] -= h; p[S.v[j] * 3 + 1] = S.y[j]; } S.a = 0; }
    G.attributes.position.needsUpdate = true; G.computeBoundingSphere(); G.setDrawRange(0, Infinity); await run(2); });
  await page.evaluate(() => { for (const el of document.body.querySelectorAll('*')) if (el.tagName !== 'CANVAS' && !el.querySelector('canvas')) el.style.visibility = 'hidden'; });
  // (x naprej, y gor, z desno; voznik levo, z -0.31; near: od zgoraj odreže streho)
  const views = {
    side: { e: [-0.3, 1.78, 1.95], t: [-0.2, 0.5, -0.25], fov: 55 },
    door: { e: [-0.05, 1.42, -0.95], t: [0.05, 0.55, -0.05], fov: 66 },
    dash: { e: [-0.12, 1.02, 0.02], t: [0.42, 0.8, -0.3], fov: 52 },
    sopotnik: { e: [0.0, 1.24, 0.72], t: [0.38, 0.45, 0.3], fov: 72 },
    klop: { e: [-0.6, 1.15, 0.0], t: [-1.15, 0.55, 0], fov: 85 },
    prtljaznik: { e: [-1.95, 0.97, 0.45], t: [-1.42, 0.55, -0.3], fov: 84 },
    avto: { e: [-4.2, 2.1, 3.6], t: [-0.5, 0.75, 0], fov: 42 },
    strop: { e: [-0.75, 1.15, 0.0], t: [0.1, 1.24, -0.12], fov: 80, light: [-0.2, 0.95, -0.05] },   // (light: a lamp in the cabin for this picture only)
    merilniki: { e: [0.345, 0.81, -0.31], t: [0.42, 0.79, -0.31], fov: 108 },
    zgoraj: { e: [-0.45, 3.4, 0.0], t: [-0.45, 0.2, 0.0001], fov: 62, near: 2.12, up: [1, 0, 0] },
  };
  console.log('trikotniki:', JSON.stringify(await page.evaluate(() => { const i = Render.kitInfo('kolibri'); return i && { tris: i.tris, budget: i.budget }; })));
  for (const [n, v] of Object.entries(views)) {
    await page.evaluate((v) => { const G = Garage3D, cam = G.camera, R = G.cur.root; R.updateMatrixWorld(true);
      const THREE = window.THREE, e = new THREE.Vector3(...v.e).applyMatrix4(R.matrixWorld), t = new THREE.Vector3(...v.t).applyMatrix4(R.matrixWorld);
      cam.clearViewOffset && cam.clearViewOffset(); cam.position.copy(e); cam.fov = v.fov; cam.aspect = innerWidth / innerHeight; cam.near = v.near || 0.02; cam.updateProjectionMatrix();
      cam.up.set(0, 1, 0); if (v.up) cam.up.copy(new THREE.Vector3(...v.up).transformDirection(R.matrixWorld)); cam.lookAt(t); cam.updateMatrixWorld();
      let L = null; if (v.light) { L = new THREE.PointLight(0xfff4e6, 2.2, 2.2, 1); L.position.copy(new THREE.Vector3(...v.light).applyMatrix4(R.matrixWorld)); G.scene.add(L); }
      G.renderer.render(G.scene, cam); if (L) G.scene.remove(L); cam.up.set(0, 1, 0); }, v);
    await page.screenshot({ path: `${dir}/${out}-${n}.png` });
    console.log(`${dir}/${out}-${n}.png`);
  }
} finally { await browser.close(); await srv.close?.(); }
