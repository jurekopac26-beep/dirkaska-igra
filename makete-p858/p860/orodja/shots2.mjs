// izrezi v skupnem merilu: 34f, px/m iz projekcije navpičnega metra v izhodišču
import { serve, launch } from '/workspace/kz/tests/browser/lib.mjs';
import fs from 'node:fs';
const D = process.argv[2];
const COL = { r: 0xd81f2a, w: 0xf5f5f0, b: 0x1c5fd6, y: 0xf2c230, g: 0x2fa84f, o: 0xff7a1a };
const WANT = { titan: 'y', kamen: 'o', cisterna: 'b', zrcalni: 'w', truck: 'b', pescenjak: 'y', medved: 'o', hrosc: 'g', gozdar: 'r', tur: 'w', muscle: 'r', jastreb: 'b', gad: 'y', blisk: 'w', pico: 'b', p206: 'o', kolibri: 'g', raketa: 'r', miska: 'y' };
const srv = await serve(), browser = await launch(); const out = {};
try { const page = await (await browser.newContext({ viewport: { width: 800, height: 500 } })).newPage();
  await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready, null, { timeout: 120000 });
  for (const [id, cs] of Object.entries(WANT)) for (const c of cs) { try {
    const r = await page.evaluate(([id, color]) => { const M = Core.MODELS.find(m => m.id === id); if (!M) return null; const W = 1400, H = 700;
      const px = (bg) => { const cv = Render.carShot({ id, color, view: '34f', w: W, h: H, floor: false, bg, blob: false, mark: [[0, 0, 0], [0, 1, 0]] }); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(cv, 0, 0); return { d: x.getImageData(0, 0, W, H), m: cv.marks }; };
      const A = px('#000000'), B = px('#ffffff'), a = A.d.data, b = B.d.data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let i = 0; i < a.length; i += 4) { const al = 255 - Math.max(b[i] - a[i], b[i + 1] - a[i + 1], b[i + 2] - a[i + 2]); if (al > 8) { const k = 255 / al; a[i] = Math.min(255, a[i] * k); a[i + 1] = Math.min(255, a[i + 1] * k); a[i + 2] = Math.min(255, a[i + 2] * k); const p = i / 4, x = p % W, y = (p / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } a[i + 3] = al < 8 ? 0 : al; }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(A.d, 0, 0); const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, -x0, -y0);
      const m = A.m, pxm = Math.hypot(m[0][0] - m[1][0], m[0][1] - m[1][1]);
      return { u: o.toDataURL('image/png'), w, h, pxm, edge: x0 <= 0 || x1 >= W - 1, len: M.len }; }, [id, COL[c]]);
    if (!r) { console.log('NI', id); break; } fs.writeFileSync(D + id + '-' + c + '.png', Buffer.from(r.u.split(',')[1], 'base64')); out[id + '-' + c] = { w: r.w, h: r.h, pxm: +r.pxm.toFixed(2) }; console.log(id, c, r.w, r.h, r.pxm.toFixed(1), 'm:', (r.w / r.pxm).toFixed(1), (r.h / r.pxm).toFixed(1), r.edge ? 'EDGE' : '', r.len);
  } catch (e) { console.log('ERR', id, String(e).slice(0, 200)); } }
} finally { await browser.close(); await srv.close(); }
fs.writeFileSync(D + 'cars.json', JSON.stringify(out));
