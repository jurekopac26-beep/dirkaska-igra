// izrezi 3/4 spredaj, nizka kamera, isti fotoaparat za vse (skupno merilo); + piksli žarometov in koles
import { serve, launch } from '/workspace/kz/tests/browser/lib.mjs';
import fs from 'node:fs';
const D = process.argv[2], LIST = JSON.parse(process.argv[3]);   // [[id, hex], ...]
const srv = await serve(), browser = await launch(); const out = {};
try { const page = await (await browser.newContext({ viewport: { width: 800, height: 500 } })).newPage();
  await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready, null, { timeout: 120000 });
  for (const [id, color] of LIST) {
    const r = await page.evaluate(([id, color]) => { const M = Core.MODELS.find(m => m.id === id); if (!M) return null; const W = 1600, H = 1000;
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
