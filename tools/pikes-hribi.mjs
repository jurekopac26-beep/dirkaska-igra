// Pikes Peak (pikes, pikesg): the hill behind the barrier line (def.hills in js/tracks/pikes.js; Track.hill in js/core.js, the soft limit as
// tools/chapman-hribi.mjs). The user, 24. 12. 2026: »Tam, kjer je hrib, ni treba, da je ograja, saj avto zapelje v hrib«. js/tracks/pikes.js names
// the stretches (def.hillAt); there the ground behind the line is read as the game draws it (hillProbe in js/world-pikes.js) and a side of a
// sample is a hill where up to 31 m out it never falls more than 1 m and is there more than 1.5 m higher: no rail, foam or fence drawn and no
// wall at the line, the car drives up the bank as far as its soft limit. The bank starts with a shallow dip, so level ground counts (lv).
// The limit ends 0.55 m short of whatever stands past the line (read from the scene: anything more than 0.45 m above the ground there;
// not the grass, the shrubs' leaves, the falling needles and dust, nor the last post of the rail beside).
//   node tools/pikes-hribi.mjs            write def.hills (after a change of the terrain, the road, its barrier lines, def.hillAt or the things by the road)
//   node tools/pikes-hribi.mjs --check    exit 1 when def.hills is not what the terrain gives now, on either of the two roads (tests/browser/world.test.mjs)
//   node tools/pikes-hribi.mjs --stats    the stretches with a hill, the limits and what holds them
// Both roads share the file's def.hills: the ground is the lower and what stands there the nearer of the two.
import fs from 'fs';
import path from 'path';
import url from 'url';
import { serve, launch, openGame, REPO } from '../tests/browser/lib.mjs';
import { DL, hills, line } from './chapman-hribi.mjs';

const FILE = path.join(REPO, 'js', 'tracks', 'pikes.js'), LINE = /^ {4}hills: \{.*\},$/m, IDS = ['pikes', 'pikesg'];
export const fileLine = () => { const m = fs.readFileSync(FILE, 'utf8').match(LINE); return m ? m[0].slice(4) : null; };

// in the page: g and lv per side and sample (null: no hill may be there), off: the nearest thing standing past the line (m past it; -1 none)
export function probe(DL) {
  const T = window.__game.race.track, P = Render.world.hillProbe, N = T.N, end = Math.ceil(8 / T.ds), g = [[], []], lv = [[], []], off = [[], []], what = {};
  const barOf = (si, i) => si ? T.br[i] : T.bl[i], cell = 12, map = new Map(), key = (x, z) => Math.floor(x / cell) * 100003 + Math.floor(z / cell);
  for (const si of [0, 1]) { const side = si ? 1 : -1;
    for (let i = 0; i < N; i++) { off[si].push(-1); lv[si].push(0); const bar = barOf(si, i);
      if (i < end || i > N - 1 - end || P.skip(i, side)) { g[si].push(null); continue; }
      g[si].push(DL.map(d => +P.g(i, side, bar + d).toFixed(3)));
      let lo = Infinity; for (let d = 0.3; d <= 31; d += 0.9) lo = Math.min(lo, P.g(i, side, bar + d)); if (lo >= -1 && P.g(i, side, bar + 31) > 1.5) lv[si][i] = 1;
      const x = T.px[i] + T.nx[i] * side * (bar + 3), z = T.pz[i] + T.nz[i] * side * (bar + 3), k = key(x, z); if (!map.has(k)) map.set(k, []); map.get(k).push([i, si]); } }
  const put = (x, y, z, name, c) => { let b = null, bd = 9; const cx = Math.floor(x / cell), cz = Math.floor(z / cell);
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const q of map.get((cx + a) * 100003 + cz + c) || []) { const [i, si] = q, t = Math.abs((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]); if (t < bd && t <= 1.2) { const u = ((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]) * (si ? 1 : -1) - barOf(si, i); if (u > 0.02 && u < 6.5) { bd = t; b = [i, si, u]; } } }
    if (!b) return; const [i, si, u] = b, h = y - T.hy[i] - P.g(i, si ? 1 : -1, barOf(si, i) + u); if (h < 0.45 || h > 2.6 || c && (c[1] > c[0] * 1.05 && c[1] > c[2] || h < 1.4 && c[1] > c[2] * 2 && c[0] < c[1] * 1.6)) return;
    if (off[si][i] < 0 || u < off[si][i]) { off[si][i] = +u.toFixed(2); what[(si ? 'R' : 'L') + i] = [name, h.toFixed(1)].concat(c ? c.map(q => q.toFixed(2)) : []).join(' '); } };
  const v = new THREE.Vector3(), M = new THREE.Matrix4();
  Render.scene.updateMatrixWorld(true);
  Render.scene.traverse(o => { const p = o.geometry && o.geometry.attributes.position; if (!p || !(o.isMesh || o.isPoints)) return; for (let q = o; q; q = q.parent) if (!q.visible || q.userData.car) return;
    if (/^(rob|pkFlash|pkGlow|pkHaze)$/.test(o.name)) return;
    const cl = !o.isInstancedMesh && o.geometry.attributes.color, name = o.name || (o.material && (o.material.name || o.material.type)) + '/' + p.count; const n = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < n; k++) { if (o.isInstancedMesh) { o.getMatrixAt(k, M); M.premultiply(o.matrixWorld); if (!map.has(key(M.elements[12], M.elements[14])) && n > 1) { let near = 0; const cx = Math.floor(M.elements[12] / cell), cz = Math.floor(M.elements[14] / cell); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) if (map.has((cx + a) * 100003 + cz + c)) near = 1; if (!near) continue; } } else M.copy(o.matrixWorld);
      for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(M); put(v.x, v.y, v.z, name, cl && [cl.getX(j), cl.getY(j), cl.getZ(j)]); } } });
  return { n: N, ds: T.ds, startS: T.startS, len: T.raceLen, g, lv, off, what, on: T.hill ? T.hill.on.map(a => Array.from(a)) : null };
}

// the two roads together: the lower ground, level ground only where both have it, the nearer thing
export function both(rs) {
  const [a, ...r] = rs, N = a.n, nets = [];
  if (r.some(b => b.n !== N)) throw new Error('the two roads have not the same samples');
  const g = a.g.map((s, si) => s.map((v, i) => rs.some(b => !b.g[si][i]) ? null : v.map((_, k) => Math.min(...rs.map(b => b.g[si][i][k])))));
  const lv = a.lv.map((s, si) => Uint8Array.from(s, (_, i) => rs.every(b => b.lv[si][i]) ? 1 : 0));
  for (const si of [0, 1]) for (let i = 0; i < N; i++) { const o = rs.map(b => b.off[si][i]).filter(x => x >= 0); if ([-3, -2, -1, 1, 2, 3].some(k => !g[si][i + k] || rs.some(b => b.on && !b.on[si][i + k]))) continue;   // (the end of the rail beside: the limit is 0 there)
    if (o.length) nets.push([si ? 1 : -1, i, i, Math.min(...o)]); }
  return { n: N, ds: a.ds, startS: a.startS, len: a.len, g, lv, nets };
}

export async function read(browser, base) {
  const rs = [];
  for (const id of IDS) { const { page } = await openGame(browser, base + '/index.html', { quality: 'high', camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 480, height: 270 }, { seed: 11 });
    await page.goto(base + `/index.html?proga=${id}&t=0.5`);
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done && typeof Render !== 'undefined' && Render.world && Render.world.hillProbe, null, { timeout: 300000 });
    rs.push(await page.evaluate(probe, DL)); await page.close(); }
  return rs;
}

if (path.resolve(process.argv[1] || '') === url.fileURLToPath(import.meta.url)) {
  const has = (k) => process.argv.includes(k), srv = await serve(REPO), browser = await launch(); let rs, code = 0;
  const shut = async () => { await browser.close(); srv.close && srv.close(); process.exit(code); };
  if (!has('--stats') && !has('--check')) {   // (the rails and the things by the line go only once def.hills is there, which moves the limit: again until it stays)
    for (let k = 0; ; k++) { const h = hills(both(await read(browser, srv.base))), ln = '    ' + line(h), src = fs.readFileSync(FILE, 'utf8'), m = src.match(LINE);
      if (m && m[0] === ln) { console.log(`def.hills: ${h.stats.length} hills, ${h.stats.reduce((a, x) => a + x[2], 0)} m written: ` + h.stats.map(x => `${x[0] < 0 ? 'L' : 'R'} ${x[1]}+${x[2]}`).join(', ')); break; }
      if (k > 4) { console.log('FAIL pikes-hribi: def.hills does not settle'); code = 1; break; }
      const out = m ? src.replace(m[0], ln) : src.replace(/^( {4}hillAt: .*\n)/m, '$1' + ln + '\n'); if (out === src) throw new Error('no def.hillAt line in ' + FILE);
      fs.writeFileSync(FILE, out); }
    await shut(); }
  try { rs = await read(browser, srv.base); } finally { await browser.close(); srv.close && srv.close(); }
  const h = hills(both(rs)), ln = '    ' + line(h), src = fs.readFileSync(FILE, 'utf8'), m = src.match(LINE);
  if (has('--stats')) {
    for (const [sd, s, l] of h.stats) { const w = h.why.filter(x => x[0] === (sd > 0 ? 1 : 0) && Math.abs(x[1] * rs[0].ds - rs[0].startS - s - l / 2) <= l / 2), L = w.map(x => x[4]).sort((a, b) => a - b);
      console.log(`${sd < 0 ? 'left ' : 'right'} ${s}+${l} m: the limit up to ${L[L.length - 1].toFixed(2)} m, half of it over ${L[L.length >> 1].toFixed(2)} m; held by ` + ['the height', 'a thing', 'the most', 'the tilt', 'a dip'].map((n, k) => [n, w.filter(x => x[2] === k).length]).filter(x => x[1]).map(x => x.join(' ')).join(', ')); }
    if (has('--what')) rs.forEach((r, k) => { for (const [sd, s, l] of h.stats) { const si = sd > 0 ? 1 : 0, i0 = Math.round((s + r.startS) / r.ds), L = []; for (let i = i0; i <= i0 + l / r.ds; i++) if (r.off[si][i] >= 0 && r.off[si][i] < 2.2) L.push(`${i}: ${r.off[si][i]} (${r.what[(si ? 'R' : 'L') + i]})`);
      if (L.length) console.log(`${IDS[k]} ${sd < 0 ? 'left ' : 'right'} ${s}+${l}: ` + L.join('; ')); } });
  } else if (has('--check')) {
    if (!m || m[0] !== ln) { console.log(`FAIL pikes-hribi: def.hills ${m ? 'is not what the terrain gives now' : 'is missing'} (node tools/pikes-hribi.mjs writes it)`); code = 1; } else console.log('OK pikes-hribi: def.hills is the terrain\'s');
  }
  process.exit(code);
}
