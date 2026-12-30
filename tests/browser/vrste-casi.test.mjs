// The plants' species (js/world-vrste.js) in the seasons: every species near and far, in the colours it is drawn in (vertex x plant x material,
// far off also the picture). Winter: bare broadleaves grey-brown, conifers and evergreens green or snowy, nothing pink, lilac, straw or orange;
// autumn: the far-off trunks as in summer (not orange); summer again: every colour as the world was built.
//   node tests/browser/vrste-casi.test.mjs [id …]
// @run with ^js/world-vrste(-liki)?\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('The plants\' species in the seasons');
let lit = 0;   // (pixels that the light through the crowns changes, on the track with the most of them at the start)
const srv = await serve(), browser = await launch(), ids = process.argv.slice(2).filter(a => !a.startsWith('-'));
try {
  for (const id of ids.length ? ids : ['silkeborg', 'livorno', 'spa']) {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'high', shadows: 1, camera: 'chase', season: 'summer' });
    await startTrack(page, id);
    const r = await page.evaluate(() => {
      const V = World.vrste.stanje().ics.filter(v => v.im), avg = (a) => { const s = [0, 0, 0]; for (let i = 0; i < a.length; i++) s[i % 3] += a[i] * 3 / a.length; return s; };
      const plants = (v) => { const s = [0, 0, 0]; let n = 0; for (const k of v.kosi) { const a = k.im.instanceColor; if (!a) continue; const q = avg(a.array), w = a.count; n += w; q.forEach((x, i) => { s[i] += x * w; }); } return n ? s.map(x => x / n) : [1, 1, 1]; };
      const mul = (...c) => [0, 1, 2].map(i => c.reduce((p, q) => p * q[i], 1)), mat = (m) => [m.color.r, m.color.g, m.color.b];
      // (the far picture's trunk: its lowest eighth)
      const trunk = (v) => { const t = v.tex.image, s = [0, 0, 0]; let n = 0; for (let y = 0; y < t.height / 8; y++) for (let x = 0; x < t.width; x++) { const i = (y * t.width + x) * 4; if (t.data[i + 3] < 200) continue; n++; for (let k = 0; k < 3; k++) s[k] += (t.data[i + k] / 255) ** 2; } return n ? s.map(x => x / n) : null; };
      // (the near plant's bark: the vertices in the bark's cell of the leaves' picture; its trunk takes only the plant's lightness, not its leaves' tint. As drawn on the mean plant and, green : red, on the greenest tenth of the plants)
      const bark = (v, p) => { const c = v.near.attributes.color, u = v.near.attributes.uv, s = [0, 0, 0]; let n = 0; for (let i = 0; i < c.count; i++) { if (Math.abs(u.getX(i) - 0.625) > 0.125 || Math.abs(u.getY(i) - 0.625) > 0.125) continue; n++; s[0] += c.getX(i); s[1] += c.getY(i); s[2] += c.getZ(i); }
        if (!n) return null; const D = v.deblo && v.deblo.value, on = (q) => { const L = 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2]; return mul(s.map(x => x / n), D && D.w ? [L * D.x, L * D.y, L * D.z] : q, mat(v.matN)); }, g = [];
        for (const k of v.kosi) { const a = k.im.instanceColor && k.im.instanceColor.array; if (a) for (let i = 0; i < a.length; i += 3) { const q = on([a[i], a[i + 1], a[i + 2]]); g.push(q[1] / q[0]); } }
        return { c: on(p), green: g.sort((x, y) => x - y)[Math.floor(g.length * 0.9)] || 0 }; };
      const look = () => V.map(v => { const p = plants(v), f = v.geo.attributes.color, d = trunk(v); return { v: v.v, bark: bark(v, p), stem: !!(v.deblo && !v.deblo.value.w), near: mul(avg(v.near.attributes.color.array), p, mat(v.matN)), trunk: d && mul(d, [f.getX(0), f.getY(0), f.getZ(0)], p, mat(v.mat)) }; });
      const sum = () => V.map(v => [v.near.attributes.color.array, v.near.index.array, v.near.attributes.kot.array, v.geo.attributes.color.array, v.tex.image.data, ...v.kosi.map(k => k.im.instanceColor ? k.im.instanceColor.array : [])].map(a => { let h = 7; for (let i = 0; i < a.length; i++) h = (h * 31 + Math.round(a[i] * 1e5)) | 0; return h; }).join());
      const o = {}, to = (s) => Render.setAtmos({ season: s, tod: 'day' }); o.summer = look(); const before = sum(); to('autumn'); o.autumn = look(); to('winter'); o.winter = look(); to('summer'); const after = sum();
      o.same = before.every((q, i) => q === after[i]); return o;
    });
    if (process.argv.includes('--izpis')) for (const s of ['summer', 'autumn', 'winter']) console.log(s, r[s].map(q => `${q.v} ${q.near.map(x => x.toFixed(2)).join('/')} ${q.trunk ? q.trunk.map(x => x.toFixed(2)).join('/') : '-'} bark ${q.bark ? q.bark.c.map(x => x.toFixed(2)).join('/') + ' ' + q.bark.green.toFixed(2) : '-'}`).join(' | '));
    T.check(id + ': no errors', !errors.length, errors.slice(0, 3).join(' '));
    T.check(id + ': summer again as built', r.same);
    // (the crowns' own shadow, a silhouette, lets the sun through as the other plants' do: js/render-senca.js, leaves)
    const pk = await page.evaluate(() => { const I = Render.info(), d = Render.ext.senca.debug, P = window.__game.race.player, cv = document.createElement('canvas').getContext('2d'), only = []; let own = 0; const key = (o) => o.customDepthMaterial && o.customDepthMaterial.customProgramCacheKey ? o.customDepthMaterial.customProgramCacheKey() : '';
      window.__game.pause(); const shot = (v) => { d.leaf = v; Render.frame(0, 1, P, 'chase', {}); const g = document.querySelector('canvas'); cv.canvas.width = g.width; cv.canvas.height = g.height; cv.drawImage(g, 0, 0); return cv.getImageData(0, 0, g.width, g.height).data; };
      const L = (Render.world.shadowLo || []).map(q => q[0]).concat((() => { const a = []; Render.world.root.traverse(o => { if (o.isInstancedMesh) a.push(o); }); return a; })()); own = [...new Set(L)].filter(o => key(o) === 'vrSencaPike').length; for (const o of new Set(L)) if (key(o) === 'senca-leaf') { only.push([o, o.customDepthMaterial]); o.customDepthMaterial = undefined; }
      shot(0); const a = shot(0), b = shot(1), c = shot(0); d.leaf = null; for (const [o, m] of only) o.customDepthMaterial = m; const df = (x, y) => { let n = 0; for (let i = 0; i < x.length; i += 4) if (x[i] !== y[i] || x[i + 1] !== y[i + 1] || x[i + 2] !== y[i + 2]) n++; return n; };
      return { own, progs: I.programs.filter(p => p.cacheKey.includes('vrSencaPike')).length, px: df(a, b), same: df(a, c) }; });
    // (own: the meshes with the new crowns' shadow. Spa keeps its own trees near by, js/data/vrste.js, only its far pictures are new: no such shadow, no program)
    T.check(id + ': the new crowns cast a shadow' + (id === 'spa' ? ' (none: Spa has its own trees near by)' : ''), (pk.own > 0) === (id !== 'spa'), pk.own);
    T.check(id + ': the light through the new crowns: one shadow program for all, the picture without it the same again', pk.progs === (pk.own ? 1 : 0) && pk.same === 0, JSON.stringify(pk)); lit = Math.max(lit, pk.px);
    const list = (a, f) => a.filter(f).map(q => `${q.v} ${[...q.near, ...(q.trunk || [])].map(x => x.toFixed(2)).join('/')}`).join(', '), tint = (c, lo, hi) => c[0] / c[1] > hi || c[2] / c[1] > hi || c[0] / c[1] < lo;
    // (a birch's bark is white and its leaves green, also where the old bark had a green tint: Spa)
    const br = list(r.summer, q => q.v === 'breza' && (q.near[2] > 0.65 * q.near[1] || !q.trunk || q.trunk[0] + q.trunk[1] + q.trunk[2] < 0.3));
    T.check(id + ': summer, birches green with a white trunk', !br, br);
    // (near by every trunk brown or grey, a birch's white, in summer and autumn, whatever its plant's leaves; a green stem, a bamboo's, stays green)
    for (const t of ['summer', 'autumn']) { const g = r[t].filter(q => q.bark && !q.stem && (q.bark.green > 1.04 || q.v === 'breza' && Math.min(...q.bark.c) < 0.85 * Math.max(...q.bark.c))).map(q => `${q.v} ${q.bark.c.map(x => x.toFixed(2)).join('/')} ${q.bark.green.toFixed(2)}`).join(', '); T.check(`${id}: ${t} near by, no trunk in its leaves' colour`, !g, g); }
    const w = list(r.winter, q => Math.max(...q.near) > 1.1 || tint(q.near, 0.75, 1.1)), red = (c) => Math.max(c[0], c[2]) / c[1],
      // (a trunk may be as red as in summer: the bark of a Scots pine is orange)
      trunks = (a, hi) => list(a.filter((q, i) => q.trunk && red(q.trunk) > Math.max(hi, 1.1 * red(r.summer[i].trunk))), () => true), wt = trunks(r.winter, 1.6), at = trunks(r.autumn, 2.2);
    T.check(id + ': winter near by, no pink, lilac, straw or overbright plants', !w, w);
    T.check(id + ': winter far off, no tinted trunks', !wt, wt);
    T.check(id + ': autumn far off, no orange trunks', !at, at);
    await page.close();
  }
} finally { await browser.close(); await srv.close(); }
T.check('the light through the new crowns changes a part of the picture (their shadows)', lit > 50, lit);
T.done();
