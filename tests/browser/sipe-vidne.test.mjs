// No side pane on a list that nobody can see (#2098, B784, B785): a car's first knock may break any pane of its list, so each of them must show from
// outside. (The windscreen and the rear window lie at a slope: not measured here.) Measured on the built body: the pane's glass (js/render.js glassTris, split by the doors' ranges as xtPanes does), cut into small
// pieces, each seen square from its own side of the car unless another part of the body is before it.
//   node tests/browser/sipe-vidne.test.mjs [id,id]     (with ids: their panes' areas in cm2, no checks)
// @run 80 s
// @run with ^js\/(render|core)\.js$|^js\/(cars|promet)\/
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, openGame, checker, ROOT } from './lib.mjs';

const T = checker('sipe-vidne'), MIN = 100;   // (cm2; the smallest kept by eye is about 135)
// still to be mended by sipe/panes0-1-b-2412 (K239): once it is in, this check fails until the list here is emptied
const WAIT = ['agama', 'bobak', 'gnu', 'jak', 'jazbec'];
const only = (process.argv[2] || '').split(',').filter(Boolean);
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high' }, { width: 640, height: 360 }, { seed: 7 });
  await page.evaluate(async (files) => { for (const f of files) await new Promise((ok) => { const s = document.createElement('script'); s.src = 'js/promet/' + f; s.async = false; s.onload = s.onerror = ok; document.head.appendChild(s); }); Core.prometAdd(); if (Render.prometBodies) Render.prometBodies(); },
    fs.readdirSync(path.join(ROOT, 'js', 'promet')).filter(f => f.endsWith('.js')));
  const res = await page.evaluate((only) => {
    const out = [];
    for (const M of Core.MODELS.concat(Core.PROMET || [])) {
      const own = Core.panesOf(M).filter(q => /^[DEQ][LR]$/.test(q.id) && q.id === q.k);
      if (only.length ? only.indexOf(M.id) < 0 : !own.length) continue;
      const v = Render.garageCar(M, 0xc0392b), geo = v.body.geometry, R = (geo.userData || {}).ranges || {}, p = geo.attributes.position.array, c = geo.attributes.color.array, n = p.length / 9;
      const glass = (i) => (Math.abs(c[i] - 0.1) < 0.02 && Math.abs(c[i + 1] - 0.13) < 0.02 && Math.abs(c[i + 2] - 0.19) < 0.02) || (Math.abs(c[i] - 0.04) < 0.02 && Math.abs(c[i + 1] - 0.05) < 0.02 && Math.abs(c[i + 2] - 0.08) < 0.02);
      const inR = (nm, t) => { const r = R[nm]; return !!r && t * 3 >= r.o[0] && t * 3 < r.o[1]; }, A = {};
      // the body's triangles by the square of the side view they cover (a: 0 seen along x, 2 along z), 10 cm
      const grid = [0, 2].map((a) => { const u = 2 - a, G = new Map(); for (let t = 0; t < n; t++) { const o = t * 9, U = [p[o + u], p[o + 3 + u], p[o + 6 + u]], V = [p[o + 1], p[o + 4], p[o + 7]];
        for (let i = Math.floor(Math.min(...U) * 10); i <= Math.floor(Math.max(...U) * 10); i++) for (let j = Math.floor(Math.min(...V) * 10); j <= Math.floor(Math.max(...V) * 10); j++) { const k = i * 1000 + j; if (!G.has(k)) G.set(k, []); G.get(k).push(t); } } return G; });
      const hid = (a, s, P, self) => { const u = 2 - a; for (const t of grid[a === 0 ? 0 : 1].get(Math.floor(P[u] * 10) * 1000 + Math.floor(P[1] * 10)) || []) { if (t === self) continue; const o = t * 9;
        const x1 = p[o + u] - P[u], y1 = p[o + 1] - P[1], x2 = p[o + 3 + u] - P[u], y2 = p[o + 4] - P[1], x3 = p[o + 6 + u] - P[u], y3 = p[o + 7] - P[1];
        const w3 = x1 * y2 - x2 * y1, w1 = x2 * y3 - x3 * y2, w2 = x3 * y1 - x1 * y3, d = w1 + w2 + w3; if (Math.abs(d) < 1e-9 || w1 / d < 0 || w2 / d < 0 || w3 / d < 0) continue;
        if (((w1 * p[o + a] + w2 * p[o + 3 + a] + w3 * p[o + 6 + a]) / d - P[a]) * s > 0.002) return true; } return false; };
      const E2 = own.some(q => q.k[0] === 'E');
      for (let t = 0; t < n; t++) { const o = t * 9; if (!glass(o) || !glass(o + 3) || !glass(o + 6)) continue;
        const e = [0, 1, 2].map(k => p[o + 3 + k] - p[o + k]), f = [0, 1, 2].map(k => p[o + 6 + k] - p[o + k]), N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...N) || 1;
        const side = Math.abs(N[2] / l) > 0.45, sd = N[2] < 0 ? 'L' : 'R', a = side ? 2 : 0, cx = (p[o] + p[o + 3] + p[o + 6]) / 3, s = side ? (N[2] < 0 ? -1 : 1) : Math.abs(N[0] / l) > 0.3 ? Math.sign(N[0]) : cx > 0 ? 1 : -1;
        const key = side ? (inR('door' + sd, t) ? 'D' : E2 && inR('door2' + sd, t) ? 'E' : 'Q') + sd : s > 0 ? 'W' : 'R', ar = Math.abs(N[a]) / 2;
        const m = Math.max(2, Math.min(24, Math.ceil(Math.sqrt(ar) / 0.015))); let see = 0;
        for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { let q = (i + 0.5) / m, r = (j + 0.5) / m; if (q + r > 1) { q = 1 - q; r = 1 - r; } if (!hid(a, s, [0, 1, 2].map(k => p[o + k] + e[k] * q + f[k] * r), t)) see++; }
        const X = A[key] || (A[key] = [0, 0]); X[0] += ar * see / (m * m) * 1e4; X[1] += ar * 1e4; }
      out.push({ id: M.id, panes: own.map(q => [q.k, ...(A[q.k] || [0, 0]).map(Math.round)]), other: Object.keys(A).filter(k => !own.some(q => q.k === k)).map(k => [k, ...A[k].map(Math.round)]) });
      try { Render.garageFree(v); } catch (e) { /* (as the garage does) */ }
    }
    return out;
  }, only);
  if (only.length || process.env.SIPE_VSE) for (const q of res) console.log(q.id, JSON.stringify(q.panes), 'izven seznama', JSON.stringify(q.other));
  if (!only.length) {
    const bad = res.flatMap(q => q.panes.filter(x => WAIT.indexOf(q.id) < 0 && x[1] < MIN).map(x => q.id + ' ' + x[0] + ' ' + x[1]));
    T.check(`every side pane of ${res.length} vehicles' lists shows from outside (at least ${MIN} cm2)`, res.length > 150 && !bad.length, bad.join(', '));
    const done = WAIT.filter(id => !res.some(q => q.id === id && q.panes.some(x => x[1] < MIN)));
    T.check('the vehicles still waiting for K239 do have an unseen pane', !done.length, 'mended, off the list: ' + done.join(', '));
    const lab = await page.evaluate(() => Core.panesOf(Core.PROMET.find(m => m.id === 'labod')).map(q => q.id).join(' '));
    T.check('LABOD: four panes; the small ones before its doors are behind the mirrors', lab === 'W R DL DR', lab);
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
