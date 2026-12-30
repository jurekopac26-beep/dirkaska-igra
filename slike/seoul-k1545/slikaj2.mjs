// node meri.mjs <root> <oznaka> <high|low> <dry|rain>
import fs from 'node:fs'; 
const [root, ime, tier, wx, tod = 'day'] = process.argv.slice(2), S = '/tmp/claude-0/s/650187524139/scratchpad';
process.env.GAME_ROOT = root;
const { serve, launch, openGame, startTrack } = await import('/workspace/dirkaska-igra/tests/browser/lib.mjs');
const srv = await serve(root), br = await launch();
const { page, errors } = await openGame(br, srv.base + '/index.html', { quality: tier === 'high' ? 'high' : 'normal', detail: tier, shadows: 1, camera: 'chase', rivals: 21, weather: wx, tod, season: process.env.SEZ || 'summer', track: 'seoul' }, { width: 960, height: 480 }, { seed: 12345 });
await page.evaluate(() => { window.__gl = { calls: 0, verts: 0 }; const c = document.querySelector('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl'), P = Object.getPrototypeOf(gl);
  const w = (n, f0) => { const f = P[n]; if (f) P[n] = function (...a) { __gl.calls++; __gl.verts += f0(a); return f.apply(this, a); }; };
  w('drawElements', a => a[1]); w('drawArrays', a => a[2]); w('drawElementsInstanced', a => a[1] * a[4]); w('drawArraysInstanced', a => a[2] * a[3]); });
await startTrack(page, 'seoul');
const info = await page.evaluate(async () => { if (Render.world.landmarkLoad) await Render.world.landmarkLoad; const g = window.__game; let s = 12345; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; g.onAction('restart'); g.pause(); for (let i = 0; i < 120; i++) g.sim(1 / 60, true);
  window.__put = (m, n) => { const R = g.race, Tr = R.track, P = R.player; let k = 0; for (const c of R.cars) { const j0 = c === P ? 0 : ++k; const s = c === P ? m : n ? m - 12 + Math.ceil(j0 / 2) * 8 : m + 1500 + 20 * j0, lat = c === P ? 0 : (j0 & 1 ? 2 : -2), j = Tr.idx(s + Tr.startS); c.place(Tr.px[j] + Tr.nx[j] * lat, Tr.pz[j] + Tr.nz[j] * lat, Tr.hd[j]); c.y = c.py = c.roadY = Tr.hy[j]; c.q = Tr.query(c.x, c.z, j, c.q); c.vx = c.vz = 0; }
    Render.resetCam(); Render.scene.visible = false; for (let i = 0; i < 8; i++) Render.frame(1 / 60, 1, P, "chase", {}); Render.scene.visible = true; Render.frame(1 / 60, 1, P, "chase", {}); const a = __gl.calls, b = __gl.verts; Render.frame(1 / 60, 1, P, 'chase', {}); return [__gl.calls - a, __gl.verts - b]; };
  return { cars: g.race.cars.length, len: g.race.track.len, st: Render.world.stats, detail: g.S.detail, w: g.S.weather }; });
await page.addStyleTag({ content: '#hud,.hud,#ui{visibility:hidden!important}' });
for (const m of (process.env.MESTA || '200,600,1000,1400,1680,2200,2700,2780,2850,3100').split(',').map(Number)) { const d = await page.evaluate(m => { __put(m, false); return document.querySelector("canvas").toDataURL('image/png'); }, m); fs.writeFileSync(`${S}/slike/${ime}-${tier}-${wx}-${tod}-${m}.png`, Buffer.from(d.split(',')[1], 'base64')); }
await br.close(); srv.close();
