// Ujarrás, Kostarika: what still stops a car beside the road without a barrier (def.unfenced and def.rock in js/tracks/ujarras.js; Track.rock and
// Race._offRoad in js/core.js; the user's decision of 31. 12. 2026: no invisible fence where there is none, a car too far off the road is put back
// on it, as on Killar and Isuna). Only what is drawn holds a car:
//   - the steel guard rails (js/data/ograje.js, kind 0), on the barrier's line (bl / br);
//   - the steel crowd fences at the start and the finish (js/world-ujarras-dan.js), 2.2 m outside the barrier's line, where they are drawn: OGRAJA, measured by --meri;
//   - the lookout's terrace, its entrance building, garden wall and planter (js/world-ujarras.js lookout(), entrance(): the same places);
//   - the walls of the houses (def.bld, placed as js/world-gore.js places them: clear of the barrier's line by 1.5 m and of the side roads);
//   - the cemetery's wall (js/world-ujarras-zeleznica.js cemetery(): the same outline, pushed clear of the barrier's line, open at its gate);
//   - the bank on the right where the ground is 0.5 m above the road and rises steeply, or 1 m above it: BREG, measured by --meri.
// Not the tape on stakes, the marshals' things, the people and the trees. The line opens outwards at the ends (a rail and a fence 1 in 1 for 3 m, the
// rest 1 in 2), so that a car behind it slides along and does not jump.
//   node tools/ujarras-ovire.mjs            writes the line rock: [...] in js/tracks/ujarras.js
//   node tools/ujarras-ovire.mjs --check    only compares it (exit 1 if it differs)
//   node tools/ujarras-ovire.mjs --meri     measures the bank and the crowd fences in the drawn world (Playwright's Chromium, ~1 min) and prints BREG and OGRAJA
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'js/tracks/ujarras.js'), STEP = 2.5, INF = 1e9;
const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js');
const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'ujarras')), S0 = T.startS;
// measured in the drawn world (--meri): the bank, [side, metres after the start line of the first, [distance from the road's middle, dm, every 2.5 m; 0: none]];
// the steel crowd fences, [side, from, to] in metres after the start line
const BREG = [[-1,605,[154]],[-1,625,[152]],[-1,635,[147,154]],[1,220,[150,152,152,134,135,139,138,122,127,129,129,137,137,122,129,132,137,124,122,127,132,132,134,124,124,129,127,137,122,122,127,129,129,137,119,119,124,127,129,127,129,134,134,119,119,122,122,122,122,124,124,124,127,127,127,129,127,124,127,129,132,134,134,119,119,122,122,124,124,127,127,129,129,129,132,137,139,122,122,124,127,129,129,134,139,139,124,127,129,132,134,137,139,142,142,129,132,132,134,137,139,139,139,139,142,142,139,139,144,152,154,152,147,154,142,142]],[1,557.5,[149]],[1,565,[154,142,149,152,147,139,137,152,142,142,148,151,145,136,153,153,149]]];
const OGRAJA = [[-1,-40,67.5],[-1,3400,3485],[-1,3492.5,3495],[1,-42.5,37.5],[1,42.5,67.5],[1,3400,3440],[1,3450,3495]];
if (process.argv.includes('--meri')) { await meri(); process.exit(0); }
const n = Math.floor((T.len - 0.5) / STEP) + 1, bar = (k, s) => { const A = k ? T.br : T.bl, f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
// the rails and the crowd fences
const R = [0, 1].map(() => new Float64Array(n).fill(INF)), kind = [T.ogl, T.ogr];
for (const k of [0, 1]) for (let j = 0; j < n; j++) {
  const s = j * STEP, i = Math.min(T.N - 1, Math.round(s / T.ds)), m = s - S0;
  if (OGRAJA.some(([sd, a, b]) => (sd > 0 ? 1 : 0) === k && m >= a - 0.01 && m <= b + 0.01)) R[k][j] = bar(k, s) + 2.2;
  if (kind[k] && kind[k][i] === 0) R[k][j] = Math.min(R[k][j], bar(k, s));
}
const ease = (W, g, cap) => { for (const [a, b, d] of [[1, n, 1], [n - 2, -1, -1]]) for (let j = a; j !== b; j += d) { const v = W[j - d] + STEP * g; if (v < W[j] && (!cap || v <= bar(cap - 1, j * STEP) + 3.5)) W[j] = v; } };
ease(R[0], 1, 1); ease(R[1], 1, 2);
// the houses, the lookout and its entrance (blds: middle, direction, half length, half width; 0.2 m of plaster and eaves)
const H = [0, 1].map(() => new Float64Array(n).fill(INF)), blds = [];
for (const [x, z, L, W, ang] of T.def.bld) {
  if (L < 2.5 || W < 2.5) continue;
  const c = Math.cos(ang), s = Math.sin(ang); let ok = true;
  for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const q = T.query(x + c * u - s * v, z + s * u + c * v, -1); if (Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) < 1.5 || q.k >= 0) ok = false; }
  if (ok) blds.push({ x, z, c, s, hl: L / 2 + 0.2, hw: W / 2 + 0.2 });
}
{ // lookout(): the terrace, 15 m x 9 m; its near edge at least 1.5 m past the barrier's line
  const M = [-1113.1, -192.8], q = T.query(M[0], M[1], -1), i = q.i; let ox = M[0] - T.px[i], oz = M[1] - T.pz[i]; const l = Math.hypot(ox, oz); ox /= l; oz /= l;
  const d = Math.max(l, (q.d > 0 ? q.br : q.bl) + 1.5 + 4.5); blds.push({ x: T.px[i] + ox * d, z: T.pz[i] + oz * d, c: -oz, s: ox, hl: 7.5, hw: 4.5 });
}
{ // entrance(): u along the road, v to its left; the building from its steps to its back wall, the garden wall, the planter
  const i = T.query(-1205.8, -131.5, -1).i; let dx = T.px[i + 4] - T.px[i - 4], dz = T.pz[i + 4] - T.pz[i - 4]; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
  const X = (u, v) => T.px[i] + dx * u + dz * v, Z = (u, v) => T.pz[i] + dz * u - dx * v;
  const line = (u) => { for (let v = 7; v < 26; v += 0.1) { const q = T.query(X(u, v), Z(u, v), -1); if (Math.abs(q.d) >= (q.d > 0 ? q.br : q.bl)) return v; } return 26; };
  const add = (u0, u1, v0, v1) => blds.push({ x: X((u0 + u1) / 2, (v0 + v1) / 2), z: Z((u0 + u1) / 2, (v0 + v1) / 2), c: dx, s: dz, hl: (u1 - u0) / 2, hw: (v1 - v0) / 2 });
  const vf = Math.max(line(-3.3), line(0), line(3.3)) + 0.5, vw = vf + 0.7; add(-2.7, 3.1, vw, vf + 9.8); add(-0.5, 2.3, vw - 1.2, vw);
  const W = [3.1, 10.3].map(u => line(u) + 1.95); let d = 0; for (let k = 0; k <= 6; k++) d = Math.max(d, line(3.1 + 7.2 * k / 6) + 1.95 - W[0] - (W[1] - W[0]) * k / 6);
  for (let k = 0; k < 4; k++) { const v = W[0] + d + (W[1] - W[0]) * (k + 0.5) / 4; add(3.1 + 1.8 * k, 4.9 + 1.8 * k, v, v + 0.5); }
  const v = Math.max(line(3.4), line(6.2)) + 0.95; add(3.4, 6.2, v - 0.55, v + 0.55);
}
{ // cemetery(): the wall in pieces of about 3 m, each 0.18 m thick under a cap of 0.27 m; two pieces open at the gate
  const src = fs.readFileSync(path.join(ROOT, 'js/world-ujarras-zeleznica.js'), 'utf8'), get = (name) => JSON.parse(new RegExp(`const ${name} = (\\[[^\\]]+\\]);`).exec(src)[1]);
  const L = get('CEM'), VIEW = get('VIEW'), v = T.def.vistas[0], P = L.map((o, i) => o + v[i % 2] - VIEW[i % 2]), n = P.length / 2;
  const out = (x, z) => { const q = T.query(x, z, -1), o = (q.d > 0 ? q.br : q.bl) + 1 - Math.abs(q.d); if (q.i < 0 || o <= 0) return [x, z]; const s = q.d > 0 ? o : -o; return [x + T.nx[q.i] * s, z + T.nz[q.i] * s]; };
  for (let k = 0; k < n; k++) {
    const a = [P[2 * k], P[2 * k + 1]], b = [P[2 * ((k + 1) % n)], P[2 * ((k + 1) % n) + 1]], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)), gate = k === 3 ? Math.floor(m * 0.62) : -1, X = (q) => out(a[0] + (b[0] - a[0]) * q / m, a[1] + (b[1] - a[1]) * q / m);
    for (let q = 0; q < m; q++) { if (gate >= 0 && (q === gate || q === gate + 1)) continue;
      const [x0, z0] = X(q), [x1, z1] = X(q + 1), l = Math.hypot(x1 - x0, z1 - z0); if (l < 0.2) continue; blds.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, c: (x1 - x0) / l, s: (z1 - z0) / l, hl: l / 2 + 0.05, hw: 0.135, far: 1 }); }
  }
}
const inBld = (x, z, far) => blds.some(B => { if (!B.far === !!far) return false; const dx = x - B.x, dz = z - B.z; return Math.abs(dx * B.c + dz * B.s) <= B.hl && Math.abs(-dx * B.s + dz * B.c) <= B.hw; });
for (let j = 0; j < n; j++) {
  const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i);
  for (const sd of [-1, 1]) for (let o = bar(sd > 0 ? 1 : 0, j * STEP); o <= T.w + 11.001; o += 0.25) if (inBld(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o)) { H[sd > 0 ? 1 : 0][j] = o; break; }
}
// the cemetery's wall stands 16 to 17 m from the road's middle, further out than the 10 m past the edge where a car is put back; a fast one still gets there before
// that (0.3 s), so its line is looked for out to FAR
const FAR = T.w + 18, Z = [0, 1].map(() => new Float64Array(n).fill(INF));
for (let j = 0; j < n; j++) {
  const f = j * STEP / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => A[i] + (A[i + 1] - A[i]) * (f - i);
  for (const sd of [-1, 1]) for (let o = bar(sd > 0 ? 1 : 0, j * STEP); o <= FAR; o += 0.25) if (inBld(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o, 1)) { Z[sd > 0 ? 1 : 0][j] = o; break; }
}
ease(Z[0], 0.5); ease(Z[1], 0.5);
for (const [sd, a, v] of BREG) v.forEach((o, q) => { const j = Math.round((a + S0) / STEP) + q, k = sd > 0 ? 1 : 0; if (o) H[k][j] = Math.min(H[k][j], o / 10); });
ease(H[0], 0.5); ease(H[1], 0.5);
// the runs: [side (-1 left, 1 right), metres after the start line of the first, [the line's distance from the road's middle, in decimetres, every 2.5 m]]
const runs = [];
for (const k of [0, 1]) { let cur = null; for (let j = 0; j < n; j++) { const w0 = Math.min(R[k][j], H[k][j]), w = w0 <= T.w + 11.5 ? Math.min(w0, Z[k][j]) : Z[k][j] <= FAR ? Z[k][j] : INF;
  if (w < INF) { if (!cur) runs.push(cur = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); cur[2].push(Math.round(w * 10)); } else cur = null; } }
for (let j = runs.length - 1; j >= 0; j--) if (runs[j][2].length < 2 || (Math.min(...runs[j][2]) > (T.w + 10) * 10 && !runs[j][2].some((o, q) => o === Math.round(Z[runs[j][0] > 0 ? 1 : 0][Math.round((runs[j][1] + S0) / STEP) + q] * 10)))) runs.splice(j, 1);   // (none nearer than 10 m past the edge: the car is put back anyway; but the cemetery's wall)
for (const r of runs) console.log(r[0] > 0 ? 'right' : 'left ', r[1], 'to', +(r[1] + (r[2].length - 1) * STEP).toFixed(1), 'm, nearest', Math.min(...r[2]) / 10, 'm');
const line = '    rock: ' + JSON.stringify(runs) + ',', re = /^    rock: \[.*\],$/m, src = fs.readFileSync(FILE, 'utf8'), old = re.exec(src);
if (process.argv.includes('--check')) { const ok = !!old && old[0] === line; console.log(ok ? 'OK' : 'FAIL js/tracks/ujarras.js: the rock line differs'); process.exit(ok ? 0 : 1); }
if (!old) { console.error('js/tracks/ujarras.js: no rock line'); process.exit(2); }
fs.writeFileSync(FILE, src.replace(re, () => line)); console.log('written js/tracks/ujarras.js');

async function meri() {
  const { serve, launch, openGame } = await import('../tests/browser/lib.mjs'), browser = await launch(), srv = await serve(ROOT);
  try {
    const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day' }, { width: 640, height: 360 }, { seed: 11 });
    await page.goto(srv.base + '/index.html?proga=ujarras&nacin=kronometer&t=0.5');
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
    const { bank, fence } = await page.evaluate((STEP) => {
      const T = window.__game.race.track, G = Render.world.groundH, bank = [[], []], fence = [new Set(), new Set()], at = (A, f, i) => A[i] + (A[i + 1] - A[i]) * (f - i);
      for (let s = 0; s <= T.len - 0.5; s += STEP) {
        const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)), L = (A) => at(A, f, i);
        for (const k of [0, 1]) { const sd = k ? 1 : -1, gh = (o) => G(L(T.px) + L(T.nx) * sd * o, L(T.pz) + L(T.nz) * sd * o) - L(T.hy); let w = 0;
          for (let o = L(k ? T.br : T.bl) + 1.5; o <= T.w + 11.001; o += 0.25) { const h = gh(o); if ((h >= 0.5 && gh(o + 1) - h >= 0.35) || h >= 1) { w = Math.round(o * 10); break; } }
          bank[k].push(w); }
      }
      // a crowd fence: its upper tube 1.0 - 1.1 m over the ground, 2.2 m past the barrier's line (the fences stand in the merged scenery)
      const near = new Set(); for (let i = 0; i < T.N; i++) for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) near.add((Math.floor(T.px[i] / 4) + a) * 1e5 + Math.floor(T.pz[i] / 4) + c);
      const root = Render.world.root, v = new THREE.Vector3(); root.updateMatrixWorld(true);
      root.traverse((o) => { const P = o.isMesh && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position, K = P && o.geometry.attributes.color; if (!K) return;
        for (let j = 0; j < P.count; j++) { const r = K.getX(j), g = K.getY(j), b = K.getZ(j); if (Math.max(r, g, b) - Math.min(r, g, b) > 0.08) continue;
          v.fromBufferAttribute(P, j).applyMatrix4(o.matrixWorld); if (!near.has(Math.floor(v.x / 4) * 1e5 + Math.floor(v.z / 4))) continue;
          const q = T.query(v.x, v.z, -1, {}); if (q.i < 0 || Math.abs(Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) - 2.2) > 0.12) continue;
          const h = v.y - G(v.x, v.z); if (h > 0.98 && h < 1.12) fence[q.d > 0 ? 1 : 0].add(Math.round(q.s / STEP)); } });
      return { bank, fence: fence.map(F => [...F].sort((a, b) => a - b)) };
    }, STEP);
    const out = [], fen = [];
    for (const k of [0, 1]) { let c = null; bank[k].forEach((o, j) => { if (o) { if (!c) out.push(c = [k ? 1 : -1, +(j * STEP - S0).toFixed(1), []]); c[2].push(o); } else c = null; });
      c = null; for (const j of fence[k]) { const m = +(j * STEP - S0).toFixed(1); if (c && m - c[2] < STEP * 1.5) c[2] = m; else fen.push(c = [k ? 1 : -1, m, m]); } }
    for (let j = fen.length - 1; j >= 0; j--) if (fen[j][1] === fen[j][2]) fen.splice(j, 1);   // (a single thing of the same height and colour, no fence)
    console.log('const BREG = ' + JSON.stringify(out) + ';\nconst OGRAJA = ' + JSON.stringify(fen) + ';');
  } finally { await browser.close(); srv.close(); }
}
