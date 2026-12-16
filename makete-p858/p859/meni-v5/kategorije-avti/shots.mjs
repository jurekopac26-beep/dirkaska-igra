import { serve, launch } from '/workspace/dirkaska-igra/tests/browser/lib.mjs';
import fs from 'node:fs';
const D = '/tmp/claude-0/s/567718325203/scratchpad/kat/cars/';
const L = { miska: 0xd94a2a, lm: 0x2f8fd6, kozorog: 0xf2c230, vortex: 0xe0a020, sokol: 0xd43a2f, perun: 0xd43a2f, skorpijon: 0x8fd435, lev: 0xe0a020, zmaj: 0xd43a2f, hrosc: 0x3fae5a, vran: 0xe07a20, blisk: 0xf0f0f0 };
const srv = await serve(), browser = await launch();
try { const page = await (await browser.newContext({ viewport: { width: 800, height: 500 } })).newPage();
  await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready, null, { timeout: 120000 });
  for (const [id, color] of Object.entries(L)) { try { const u = await page.evaluate(([id, color]) => Render.carShot({ id, color, view: '34f', w: 720, h: 360, floor: false, bg: '#ff00ff', blob: false }).toDataURL('image/png'), [id, color]);
    fs.writeFileSync(D + id + '-raw.png', Buffer.from(u.split(',')[1], 'base64')); console.log('ok', id); } catch (e) { console.log('ERR', id, String(e).slice(0, 150)); } }
} finally { await browser.close(); await srv.close(); }
