// izrezi obstoječih modelov (Render.carShot, pogled 34f) s prosojnim ozadjem + položaj žarometov
import { serve, launch } from '/workspace/kz/tests/browser/lib.mjs';
import fs from 'node:fs';
const D = process.argv[2];
const COL = { r: 0xd81f2a, w: 0xf5f5f0, b: 0x1c5fd6, y: 0xf2c230, g: 0x2fa84f, o: 0xff7a1a };
const WANT = { pico: 'byrg', p206: 'ob', miska: 'yr', kolibri: 'g', rally: 'bwry', kaze: 'ry', vortex: 'bo', strega: 'yr', muscle: 'ro', jastreb: 'b', gad: 'g', ev: 'wb', jezek: 'g', vidra: 'o', lev: 'y', zmaj: 'r', medved: 'o', hrosc: 'g', goljat: 'y', predsednik: 'w', superkombi: 'r', sokol: 'r', vran: 'o' };
const srv = await serve(), browser = await launch(); const out = {};
try { const page = await (await browser.newContext({ viewport: { width: 800, height: 500 } })).newPage();
  await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready, null, { timeout: 120000 });
  for (const [id, cs] of Object.entries(WANT)) for (const c of cs) { try {
    const r = await page.evaluate(([id, color]) => { const M = Core.MODELS.find(m => m.id === id); if (!M) return null; const W = 640, H = 340;
      const marks = []; for (const y of [0.4, 0.5, 0.6, 0.7, 0.8]) for (const s of [-1, 1]) marks.push([M.len / 2 - 0.02, y, s * M.wid * 0.33]);
      const px = (bg) => { const cv = Render.carShot({ id, color, view: '34f', w: W, h: H, floor: false, bg, blob: false, mark: marks }); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(cv, 0, 0); return { d: x.getImageData(0, 0, W, H), m: cv.marks }; };
      const A = px('#000000'), B = px('#ffffff'), a = A.d.data, b = B.d.data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let i = 0; i < a.length; i += 4) { const al = 255 - Math.max(b[i] - a[i], b[i + 1] - a[i + 1], b[i + 2] - a[i + 2]); if (al > 8) { const k = 255 / al; a[i] = Math.min(255, a[i] * k); a[i + 1] = Math.min(255, a[i + 1] * k); a[i + 2] = Math.min(255, a[i + 2] * k); const p = i / 4, x = p % W, y = (p / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } a[i + 3] = al < 8 ? 0 : al; }
      const warm = (x, y) => { const i = ((y | 0) * W + (x | 0)) * 4; return a[i + 3] > 200 && a[i] > 205 && a[i + 1] > 195 && a[i + 2] > 120 && a[i] - a[i + 2] > 8 && a[i] - a[i + 2] < 110; };
      const lamps = []; for (const s of [0, 1]) { let best = null; for (let k = 0; k < 5; k++) { const m = A.m[k * 2 + s]; if (!m) continue; let n = 0, sx = 0, sy = 0; for (let dy = -16; dy <= 16; dy++) for (let dx = -22; dx <= 22; dx++) { const x = m[0] + dx, y = m[1] + dy; if (x < 0 || y < 0 || x >= W || y >= H) continue; if (warm(x, y)) { n++; sx += x; sy += y; } } if (!best || n > best.n) best = { n, x: n ? sx / n : m[0], y: n ? sy / n : m[1], k }; } lamps.push(best); }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(A.d, 0, 0); const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, -x0, -y0);
      return { u: o.toDataURL('image/png'), w, h, lamps: lamps.map(l => ({ x: (l.x - x0) / w, y: (l.y - y0) / h, n: l.n, k: l.k })) }; }, [id, COL[c]]);
    if (!r) { console.log('NI', id); break; } fs.writeFileSync(D + id + '-' + c + '.png', Buffer.from(r.u.split(',')[1], 'base64')); out[id + '-' + c] = { w: r.w, h: r.h, lamps: r.lamps }; console.log(id, c, r.w, r.h, JSON.stringify(r.lamps.map(l => [+l.x.toFixed(2), +l.y.toFixed(2), l.n, l.k])));
  } catch (e) { console.log('ERR', id, String(e).slice(0, 200)); } }
} finally { await browser.close(); await srv.close(); }
fs.writeFileSync(D + 'cars.json', JSON.stringify(out));
