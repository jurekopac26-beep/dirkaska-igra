// Slike notranjosti Kolibrija v garaži (390×845): od strani skozi desno okno, od blizu skozi levo okno, armatura z volanom.
// node tools/notr-slike.mjs <ime> [B] [mapa]   (B: ?notr=B, podrobna notranjost; brez: sedanja)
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
  await page.evaluate(async () => { Garage3D.win('doorL'); Garage3D.win('doorR'); for (let i = 0; i < 6; i++) { __garage.advance(0.5); await new Promise(r => setTimeout(r, 0)); } Garage3D.cur.v.body.geometry.setDrawRange(0, Infinity); });
  await page.evaluate(() => { for (const el of document.body.querySelectorAll('*')) if (el.tagName !== 'CANVAS' && !el.querySelector('canvas')) el.style.visibility = 'hidden'; });
  // (x naprej, y gor, z desno; voznik levo, z -0.31; obe stekli spuščeni: od strani skozi desno okno, od blizu skozi levo)
  const views = {
    side: { e: [-0.3, 1.78, 1.95], t: [-0.2, 0.5, -0.25], fov: 55 },
    door: { e: [-0.05, 1.42, -0.95], t: [0.05, 0.55, -0.05], fov: 66 },
    dash: { e: [-0.12, 1.02, 0.02], t: [0.42, 0.8, -0.3], fov: 52 },
  };
  for (const [n, v] of Object.entries(views)) {
    await page.evaluate((v) => { const G = Garage3D, cam = G.camera, R = G.cur.root; R.updateMatrixWorld(true);
      const THREE = window.THREE, e = new THREE.Vector3(...v.e).applyMatrix4(R.matrixWorld), t = new THREE.Vector3(...v.t).applyMatrix4(R.matrixWorld);
      cam.clearViewOffset && cam.clearViewOffset(); cam.position.copy(e); cam.fov = v.fov; cam.aspect = innerWidth / innerHeight; cam.near = 0.02; cam.updateProjectionMatrix(); cam.lookAt(t); cam.updateMatrixWorld();
      G.renderer.render(G.scene, cam); }, v);
    await page.screenshot({ path: `${dir}/${out}-${n}.png` });
    console.log(`${dir}/${out}-${n}.png`);
  }
} finally { await browser.close(); await srv.close?.(); }
