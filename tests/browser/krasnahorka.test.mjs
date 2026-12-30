// Krásna Hôrka, Slovaška: the ground under the castle (js/world-krasnahorka.js, style.pads, laid by js/world-gore.js):
// 1. level at the heights the castle is built on: the terrain model has the castle itself in it, a hill up to 18 m too high that buried its walls
// 2. the road and the ground beside it up to the barrier untouched by the pads
// 3. the wood's edge (podrast, 25. 12. 2026): leaves and ferns along the road, all of them past the barrier's line, without shadows
// 4. the road's white lines (the edges, the centre line) on the asphalt, none on the gravel; the castle's roofs of red-orange tiles (the user's choices, 25. 12. 2026)
// 5. the verge (26. 12. 2026): its ribbons' colours laid anew, tufts of grass and loose stones on it, low, off the asphalt and out of the mouths
// 6. the sixth round (26. 12. 2026): the two building sites bare earth without trees or undergrowth, the unpaved end's wheel tracks on the road's surface only
// 7. the seventh round (27. 12. 2026): the verge's normals evened out, its gravel strip overgrown in patches, the wood's tints of several kinds, the shrubs on
//    the ground (not on stalks), the limestone ledges apart from each other (seen in the pictures only)
//   node tests/browser/krasnahorka.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Krásna Hôrka: the ground under the castle');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', weather: 'dry', mode: 'tt', tod: 'day' }, { width: 480, height: 270 }, { seed: 12345 });
  await startTrack(page, 'krasnahorka');
  const r = await page.evaluate(() => {
    const W = Render.world, T = World.api.T;
    // the castle's three level plots [x, z, radius, height] in the track's metres (the style's pads)
    const pads = [[-1430, 1357.4, 38, -137.33], [-1382, 1369.4, 12, -138.33], [-1374, 1338.4, 10, -138.83]].map(([x, z, R, h]) => {
      let off = 0; for (let a = 0; a < 6.28; a += 0.4) for (let q = 0; q < 1; q += 0.2) off = Math.max(off, Math.abs(W.groundH(x + Math.cos(a) * R * q, z + Math.sin(a) * R * q) - h));
      return +off.toFixed(2);
    });
    let up = -1e9; for (let i = T.idx(T.finishS - 200); i < T.N; i++) for (let d = -T.w; d <= T.w; d += T.w / 4) up = Math.max(up, W.groundH(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d) - T.hy[i]);
    const po = []; Render.scene.traverse(o => { if (o.name === 'podrast') po.push(o); }); let near = 1e9, cast = 0; const ve = { n: 0, on: 0, mouth: 0, tall: 0 };
    for (const m of po) { if (m.castShadow) cast++; const p = m.geometry.attributes.position.array, first = m.userData.bankina * 3;
      for (let k = first; k < p.length; k += 9) { ve.n++; ve.tall = Math.max(ve.tall, Math.max(p[k + 1], p[k + 4], p[k + 7]) - Math.min(p[k + 1], p[k + 4], p[k + 7]));
        for (let j = k; j < k + 9; j += 3) { const n = World.api.vrNear(p[j], p[j + 2]); if (Math.abs(n.lat) < T.wAt(n.i) + 0.05) ve.on++; if (World.api.vrStubAt(p[j], p[j + 2], 0)) ve.mouth++; } }
      for (let k = 0; k < first; k += 3) { const n = World.api.vrNear(p[k], p[k + 2]); if (n.i >= 0) near = Math.min(near, n.dd); } }
    // the lines: white vertices without a texture on the road's surface, by where they lie across it
    const li = { edge: 0, mid: 0, gravel: 0 }, roof = { red: 0, dark: 0 }, v = new THREE.Vector3();
    Render.scene.traverse(o => { const g = o.isMesh && !o.isInstancedMesh && o.geometry, C = g && g.attributes.color, P = g && g.attributes.position; if (!C || !P) return;
      for (let k = 0; k < P.count; k++) { const r = C.getX(k), gr = C.getY(k), b = C.getZ(k);
        const white = !o.material.map && o.name !== 'crte' && r > 0.9 && gr > 0.9 && b > 0.85 && b < r, tile = r > 0.4 && gr < r * 0.6 && b < gr, dark = r > 0.2 && r < 0.32 && gr < r && b < gr;
        if (!white && !tile && !dark) continue;
        v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld);
        if (!white) { if (Math.hypot(v.x + 1434, v.z - 1364.4) < 58 && v.y > -130) roof[tile ? 'red' : 'dark']++; continue; }
        const n = World.api.vrNear(v.x, v.z); if (n.i < 0 || Math.abs(v.y - T.hy[n.i]) > 0.3) continue;
        const s = n.i * T.ds, a = Math.abs(n.lat), w = T.wAt(n.i); if (a > w) continue;
        const from = T.startS + T.def.surf[0][0]; if (s > from + 8) { if (s < T.finishS - 15) li.gravel++; continue; }   // (the gravel's start: 3330 m)
        if (s < T.startS || s > from - 20) continue;
        if (a > w - 0.6) li.edge++; else if (a < 0.4) li.mid++; } });
    // the building sites (OSM ways 1187075390, 1187075391), inside their outlines and off the road's verge, which stays green: [x, z, radius]
    const site = [[-954, 1050, 10], [-1205, 1300, 14]], g6 = { trees: 0, all: 0, under: 0, ground: 0, green: 0 }, M = new THREE.Matrix4(), inS = (x, z) => site.some(([a, b, q]) => Math.hypot(x - a, z - b) < q);
    Render.scene.traverse(o => { if (!o.isInstancedMesh) return; for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M); const e = M.elements, h = Math.hypot(e[4], e[5], e[6]); if (h < 7 || h > 20) continue; g6.all++; if (inS(e[12], e[14])) g6.trees++; } });
    for (const m of po) { const p = m.geometry.attributes.position.array; for (let k = 0; k < p.length; k += 3) if (inS(p[k], p[k + 2])) g6.under++; }
    Render.scene.traverse(o => { const g = o.isMesh && !o.isInstancedMesh && o.geometry, C = g && g.attributes.color, P = g && g.attributes.position; if (!C || !P || !o.material.map || o.name === 'poti' || P.count < 300) return;
      for (let k = 0; k < P.count; k++) { const x = P.getX(k), z = P.getZ(k); if (!inS(x, z) || Math.abs(P.getY(k) - W.groundH(x, z)) > 0.02) continue; g6.ground++; if (C.getY(k) > C.getX(k)) g6.green++; } });
    const mk = { n: 0, off: 0, hi: 0, from: 1e9 }; Render.scene.traverse(o => { if (o.name !== 'makadam') return; mk.n++; const P = o.geometry.attributes.position;
      for (let k = 0; k < P.count; k++) { const n = World.api.vrNear(P.getX(k), P.getZ(k)); if (n.i < 0 || Math.abs(n.lat) > T.wAt(n.i) + 0.05) mk.off++; mk.hi = Math.max(mk.hi, Math.abs(P.getY(k) - T.hy[n.i])); mk.from = Math.min(mk.from, n.i * T.ds - T.startS - T.def.surf[0][0]); } });
    mk.hi = +mk.hi.toFixed(2); mk.from = +mk.from.toFixed(1);
    const g7 = { r: 0, g: [], n: 0 }; Render.scene.traverse(o => { if (!o.isInstancedMesh || !o.instanceColor || !o.material.vertexColors || !o.count) return; o.getMatrixAt(0, M); const e = M.elements; if (Math.hypot(e[4], e[5], e[6]) < 7) return;
      const a = o.instanceColor.array; for (let k = 0; k < o.count; k++) { g7.g.push(a[k * 3] / a[k * 3 + 2]); g7.n++; } });
    g7.g.sort((a, b) => a - b); g7.r = +(g7.g[Math.floor(g7.n * 0.95)] / g7.g[Math.floor(g7.n * 0.05)]).toFixed(2); delete g7.g;
    // (the shrubs as a species of their own, js/world-vrste.js: how many, and how many of them off the ground)
    const vr = { grm: 0, zrak: 0 }, vm = new THREE.Matrix4(); for (const v of ((World.vrste && World.vrste.stanje()) || { ics: [] }).ics) if (v.v === 'grm') for (const { im } of v.kosi) for (let k = 0; k < im.count; k++) { im.getMatrixAt(k, vm); const e = vm.elements, q = im.matrix.elements; vr.grm++; if (Math.abs(e[13] + q[13] - W.groundH(e[12] + q[12], e[14] + q[14])) > 0.5) vr.zrak++; }
    return { g7, vr, drevje: W.drevje, g6, mk, li, roof, pads, up: +up.toFixed(2), po: { n: po.length, near: +near.toFixed(2), cast, st: W.podrast }, ve, rob: W.rob };
  });
  T.check('the ground under the castle is level at its three heights (within 2 m where the plots meet)', r.pads.every(v => v < 2), `off by up to ${r.pads.join(', ')} m`);
  T.check('the ground stays under the road by the castle', r.up < 0.05, `highest ${r.up} m over it`);
  T.check('the wood\'s edge: leaves, ferns, stumps and fallen trunks along the road', r.po.n > 10 && r.po.st && r.po.st.listje > 500 && r.po.st.praprot > 300 && r.po.st.stori > 5 && r.po.st.debla > 5, JSON.stringify(r.po));
  T.check('... all of it past the barrier\'s line, without shadows of its own', r.po.near > 1 && r.po.cast === 0, `nearest ${r.po.near} m, ${r.po.cast} with shadows`);
  T.check('the verge: grass and loose stones on it, low, none on the asphalt or in a mouth', r.po.st.trava > 1000 && r.po.st.kamenje > 50 && r.ve.n > 4000 && r.ve.on === 0 && r.ve.mouth === 0 && r.ve.tall < 0.6, JSON.stringify([r.ve, r.po.st]));
  T.check('... and its ribbons\' colours laid anew', r.rob && r.rob.trakovi > 10 && r.rob.oglisca > 20000, JSON.stringify(r.rob));
  T.check('white edge lines and a centre line on the asphalt, none on the gravel at the end', r.li.edge > 2000 && r.li.mid > 1000 && r.li.gravel === 0, JSON.stringify(r.li));
  T.check('the castle\'s roofs: red-orange tiles, not dark', r.roof.red > 100 && r.roof.dark < r.roof.red * 0.3, JSON.stringify(r.roof));
  T.check('the building sites: no trees, no undergrowth, the ground bare earth', r.g6.all > 500 && r.g6.trees === 0 && r.g6.under === 0 && r.g6.ground > 20 && r.g6.green === 0, JSON.stringify(r.g6));
  T.check('the unpaved end: one mesh on the road\'s surface, at most 8 m back over the asphalt', r.mk.n === 1 && r.mk.off === 0 && r.mk.hi < 0.4 && r.mk.from > -8, JSON.stringify(r.mk));
  T.check('the verge\'s ditch without the pale and dark stripes: its normals evened out, the gravel strip overgrown in patches', r.rob && r.rob.normale > 5000 && r.rob.pas > 1000, JSON.stringify(r.rob));
  T.check('the wood of several greens (the trees\' tints), the shrubs on the ground', r.g7.n > 500 && r.g7.r > 1.3 && r.drevje && r.drevje.drevesa >= r.g7.n && (r.drevje.grmi > 100 || r.vr.grm > 100 && r.vr.zrak === 0), JSON.stringify([r.g7, r.drevje, r.vr]));
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
