// Isalo: the measurements behind docs/proge/isalo.md (the game's drawn world against the sources, and the proof that a change of the
// look leaves the driving alone). Opens the race through the quick entry and writes one JSON:
//   meje:    fingerprints (FNV-1a) of the track's line and heights, widths and kerbs, the bounds the car stops at (T.bl, T.br), the
//            gravel and surface, the racing line, and the player's car's numbers: the same before and after = the driving is the same
//   drevesa: every palm and tree drawn (x, z, crown radius, height), read from the drawn instances
//   node tools/isalo/meri.mjs [--root <folder>] [--out <file.json>]         then: python3 -I tools/isalo/primerjaj.py <file.json>
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, openGame, REPO } from '../../tests/browser/lib.mjs';

const args = process.argv.slice(2), flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const root = path.resolve(flag('--root') || REPO), out = path.resolve(flag('--out') || path.join(REPO, 'test-results', 'isalo-meri.json'));

const browser = await launch(), srv = await serve(root);
try {
  const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 640, height: 360 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=isalo&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  const r = await page.evaluate(() => {
    const g = window.__game, R = g.race, T = R.track; g.pause();
    let h = 0x811c9dc5; const mix = (v) => { const s = typeof v === 'number' ? v.toFixed(4) : String(v); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } };
    const fp = (f) => { h = 0x811c9dc5; f(); return h.toString(16).padStart(8, '0'); };
    const arr = (a) => { if (a) for (let i = 0; i < a.length; i++) mix(a[i]); };
    const N = T.N, per = Object.keys(T).filter(k => T[k] && typeof T[k] !== 'string' && T[k].length === N && typeof T[k][0] === 'number').sort();
    const meje = {
      n: N, ds: T.ds, len: T.len, start: T.startS, cilj: T.finishS,
      os: fp(() => { for (const k of ['px', 'pz', 'tx', 'tz', 'nx', 'nz', 'hd', 'k', 'curv', 'hy', 'grade']) arr(T[k]); }),
      sirina: fp(() => { mix(T.w); arr(T.wa); mix(T.curbW); arr(T.curb); }),
      rob: fp(() => { arr(T.bl); arr(T.br); }),
      pesek: fp(() => { arr(T.gravL); arr(T.gravR); arr(T.gk); arr(T.sf); }),
      crta: fp(() => { for (const k of ['rl', 'rk', 'rx', 'rz', 'rds', 'gl', 'gld']) arr(T[k]); }),
      fizika: fp(() => { const P = R.player; mix(JSON.stringify(Core.PHYS || null)); for (const k of Object.keys(P || {}).sort()) if (typeof P[k] === 'number' && !/^(x|z|y|s|v|t|yaw|lat)$/.test(k)) mix(k + P[k]); }),
      polja: per.join(' '),
      vse: fp(() => { for (const k of per) arr(T[k]); })
    };
    // the palms and trees: the instances of the meshes with the tree material (its program key isTreeWind), taller than 2.5 m
    const drevesa = [], m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), geo = new Map();
    Render.scene.traverse(o => {
      if (!o.isInstancedMesh || !o.material || !o.material.customProgramCacheKey || !String(o.material.customProgramCacheKey()).includes('isTreeWind')) return;
      let G = geo.get(o.geometry.uuid);
      if (!G) { const a = o.geometry.attributes.position.array; let y1 = 0, rr = 0; for (let i = 0; i < a.length; i += 3) y1 = Math.max(y1, a[i + 1]); for (let i = 0; i < a.length; i += 3) if (a[i + 1] > y1 * 0.45) rr = Math.max(rr, Math.hypot(a[i], a[i + 2])); geo.set(o.geometry.uuid, G = { y1, rr }); }
      o.updateWorldMatrix(true, false);
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld); m4.decompose(p, q, s); const hgt = G.y1 * s.y; if (hgt >= 2.5) drevesa.push([+p.x.toFixed(1), +p.z.toFixed(1), +(G.rr * s.x).toFixed(2), +hgt.toFixed(1)]); }
    });
    const os = []; for (let i = 0; i < N; i++) os.push(+T.px[i].toFixed(2), +T.pz[i].toFixed(2));
    const info = Render.renderer ? { calls: Render.renderer.info.render.calls, tris: Render.renderer.info.render.triangles } : null;
    return { meje, drevesa, os, bl: Array.from(T.bl, v => +v.toFixed(2)), br: Array.from(T.br, v => +v.toFixed(2)), y: Array.from(T.hy, v => +v.toFixed(2)), nx: Array.from(T.nx, v => +v.toFixed(4)), nz: Array.from(T.nz, v => +v.toFixed(4)), ds: T.ds, start: T.startS, w: T.w, stats: (Render.world && Render.world.stats) || null, info };
  });
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r));
  console.log(JSON.stringify(r.meje, null, 1)); console.log('drevesa: ' + r.drevesa.length, JSON.stringify(r.stats)); console.log('wrote ' + path.relative(process.cwd(), out));
} finally { await srv.close(); await browser.close(); }
