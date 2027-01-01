// The common graphics of every track (Posodobi grafiko): the sun's glint on the cars' paint and glass (one shader patch on every paint
// material; Pikes Peak keeps its own dust-and-glint layer), the water (the sky mirrored in it, waves, and along the real waterline a
// shore band with the foam and the shallows), the worn tarmac (patches, sealed cracks, the rubber on a circuit's racing line; none on a
// gravel road nor on Pikes Peak, whose road has its own). On every track all of it is built and drawn without an error; the water
// mirrors the race's sky (dark at night), the foam shows at the shore, the wear darkens with the rain.
//   node tests/browser/gfx.test.mjs              the first sixth of the tracks (every sixth one from the first) and the checks 2-4
//   node tests/browser/gfx2.test.mjs … gfx6      the other sixths (GFX_DEL=2 … 6): each part some 10 min at most on GitHub, the six together every track
//   GFX_DEL=vse node tests/browser/gfx.test.mjs  every track and the checks 2-4 in one go
// (PROGE, the short round's few tracks: all of them in the first part, the others have none)
import { serve, launch, openGame, startTrack, trackIds, najmanj, checker } from './lib.mjs';

const T = checker('graphics: car glint, water, worn tarmac');
const WATER = ['jezero', 'monaco', 'toskana', 'suzuka', 'ouninpohja', 'katu', 'rio', 'montreal', 'livorno', 'bikernieki', 'london', 'zandvoort', 'lombok', 'buriram', 'sakhir', 'riohondo', 'zurich', 'luanda', 'mombasa', 'portobelo', 'koror'];   // (with a shore band; Koror: its lagoon; Biķernieki: the lake Linezers and the ponds in the forest; Livorno: the Ligurian Sea; Zürich: the lake along its quay; London: the Thames; Zandvoort: the ponds in the dunes; Luanda: its bay; Mombasa: the Likoni channel and the ocean; Montréal: the St. Lawrence; Pikes Peak: its reservoir only; Katu-Jaryk: the Chulyshman; Lombok: the Indian Ocean; Buriram: the pond inside turns 4–6; Sakhir: the three ponds in the infield; Termas de Río Hondo: the reservoir behind the dam)
const NO_WEAR = ['ouninpohja', 'pikes', 'pikesg', 'katu', 'killar', 'tapini', 'ngorongoro', 'envalira', 'koli'];   // (Envalira: a circuit of ice all year, roadWear: 0, docs/proge/envalira.md; Ngorongoro: a road of setts, roadWear: 0; pikesg: Pikes Peak on its historic gravel road; Killar: a gravel road; Tapini: gravel and earth, docs/proge/tapini.md)
const DEL = process.env.GFX_DEL || '1', DELOV = 6, PROGE = !!(process.env.PROGE || '').trim();
if (DEL !== 'vse' && !(+DEL >= 1 && +DEL <= DELOV)) throw new Error('GFX_DEL: 1-' + DELOV + ' or vse, not ' + DEL);   // (no such part: no track would be checked)
const PRVI = DEL === '1' || DEL === 'vse';
if (!PRVI && PROGE) { T.check('part ' + DEL + ': PROGE\'s tracks all checked in the first part (gfx.test.mjs)', true, ''); T.done(); process.exit(0); }
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 1, camera: 'chase', weather: 'dry' }, { width: 640, height: 360 });
  const frames = (n) => page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const look = () => page.evaluate(() => {
    const key = (m) => (m && m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey() : '');
    const cars = { body: {}, paint: {} }, water = [], bands = [], wear = { meshes: 0, verts: 0, alpha: 0 };
    Render.scene.traverse(o => {
      if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
      const m = o.material, k = key(m);
      if (m.userData && m.userData.dirt) cars.body[k] = (cars.body[k] || 0) + 1;   // (a car's body)
      else if (m.isMeshPhongMaterial && m.envMap && !m.vertexColors && m.reflectivity === 0.2) cars.paint[k] = (cars.paint[k] || 0) + 1;   // (its painted panels)
      if (k.startsWith('water|')) { const a = o.geometry.attributes.shore; if (a) { let mn = 1e9, mx = -1e9; for (let i = 0; i < a.count; i++) { mn = Math.min(mn, a.getX(i)); mx = Math.max(mx, a.getX(i)); } bands.push([mn, mx, a.count]); } else water.push(o.geometry.attributes.position.count); }
      if (o.name === 'roadwear') { wear.meshes++; const c = o.geometry.attributes.color; wear.verts += c.count; for (let i = 3; i < c.array.length; i += 4) wear.alpha = Math.max(wear.alpha, c.array[i]); }
    });
    const g = window.__game, TT = g && g.race && g.race.track; wear.len = TT && TT.len || 1e9; wear.od = TT && TT.def.slediOd != null ? TT.startS + TT.def.slediOd : 0;   // (the track's length: a short road has fewer patches)
    return { cars, water, bands, wear };
  });

  // 1. every track: built and drawn, the glint on every car, the water and its shore, the wear
  const all = await trackIds(page), bad = [];
  const ids = DEL === 'vse' || PROGE ? all : all.filter((_, i) => i % DELOV === DEL - 1);   // (the sixth of this part)
  for (const id of ids) {
    await startTrack(page, id);
    await frames(3);
    const L = await look(), len = await page.evaluate(() => window.__game.race.track.len), pk = id === 'pikes' || id === 'pikesg', why = [];
    const bodies = Object.keys(L.cars.body), paints = Object.keys(L.cars.paint);
    if (!bodies.length || bodies.some(k => k !== (pk ? 'pkCarB' : 'dirtyCarCg') && k !== 'dirtyCarCgS' && k !== 'dirtyCarCgXS')) why.push('bodies ' + JSON.stringify(L.cars.body));   // (dirtyCarCgS: a closed body's, its side scrapes; dirtyCarCgXS: the same of a registered vehicle, model.kit, its broken panes cut: in the field since a Single race's rivals are of the player's class)
    if (paints.some(k => k !== (pk ? 'pkCarP' : 'carCg'))) why.push('paint ' + JSON.stringify(L.cars.paint));
    const wet = WATER.includes(id);
    if (wet !== !!L.bands.length || (wet && L.bands.some(b => b[0] > -1.99 || b[1] < 9.99 || b[2] < 50))) why.push('shore bands ' + JSON.stringify(L.bands));
    if ((wet || pk) !== !!L.water.length) why.push('water ' + JSON.stringify(L.water));
    const worn = !NO_WEAR.includes(id);
    if (worn !== L.wear.meshes > 0 || (worn && (L.wear.verts < (len < 2000 ? Math.min(150, L.wear.len < 1000 ? L.wear.len * 0.15 : 150) : L.wear.od ? Math.min(500, (L.wear.len - L.wear.od) * 0.15) : 500) || L.wear.alpha < 0.5))) why.push('wear ' + JSON.stringify(L.wear));   // (a short road: fewer patches; a short landmark track under 1 km, 0.15 a metre: Ghoufi's 905 m have some 160; a road of concrete up to slediOd, Rastro: 0.15 a metre of the tarmac after it, 1,560 m, some 260)
    if (why.length) bad.push(id + ': ' + why.join('; '));
    console.log(`  ${id.padEnd(11)} cars ${JSON.stringify(L.cars.body)} water ${L.water.length} bands ${L.bands.map(b => b[2]).join('+') || 0} wear ${L.wear.meshes}/${L.wear.verts}`);
  }
  T.check('every track: the glint on every car (Pikes Peak its own), the water with its shore band where there is water, the worn tarmac where it is tarmac', !bad.length && all.length >= najmanj(14) && ids.length >= (DEL === 'vse' || PROGE ? all.length : Math.floor(all.length / DELOV)), bad.join(' | '));
  T.check('no shader or page errors on any track', errors.length === 0, errors.slice(0, 5).join(' | '));

  if (PRVI) {   // (the checks 2-4 in the first part only)
  // 2. the foam at the shore: Livorno's shore of the Ligurian Sea seen from above (the shore band drawn, then hidden: the band adds the white of the foam and the surf)
  await startTrack(page, 'livorno');
  await page.evaluate(() => window.__game.pause());
  // (points along the waterline of every shore band, the nearest first: Livorno has many bands, along the sea and the ponds, the last one built
  // km away, and where the shore is armoured with rocks or walled the band lies under them: the first of the nearest sixteen where the foam shows)
  const spots = await page.evaluate(() => {
    const P = window.__game.race.player, out = [];
    Render.world.root.traverse(o => { if (!o.isMesh || !o.geometry.attributes.shore) return; const a = o.geometry.attributes.shore, p = o.geometry.attributes.position, c = [];
      for (let i = 0; i < a.count; i++) if (Math.abs(a.getX(i)) < 1.5) c.push({ d: Math.hypot(p.getX(i) - P.x, p.getZ(i) - P.z), x: p.getX(i), y: p.getY(i), z: p.getZ(i), uuid: o.uuid });
      c.sort((u, v) => u.d - v.d); for (let k = 0; k < c.length && k < 400; k += 40) out.push(c[k]); });   // (every 40th of a band's nearest 400)
    return out.sort((a, b) => a.d - b.d).slice(0, 16);
  });
  const white = (band, best) => page.evaluate(([band, best]) => {
    const B = Render.world.root.getObjectByProperty('uuid', best.uuid), P = window.__game.race.player;
    B.visible = band;
    // (the foam comes and goes with the waves, and the water's clock runs on through every track loaded before: the mean of four phases of a wave cycle)
    const dy = Render.world.dyn, wt = dy.water; if (wt) dy.water = null;
    Render.setShot({ px: best.x, py: best.y + 16, pz: best.z - 5, tx: best.x, ty: best.y, tz: best.z + 4, fov: 50, fogD: 60, near: 0.5 });
    let n = 0, px = 0;
    for (let k = 0; k < (wt ? 4 : 1); k++) {
      if (wt) wt.offset.set(k / 4, k * 7 / 48);   // (x and y as World.update moves them: 0.012 and 0.007 a second)
      const cv = Render.snapshot(P, 'chase', 640), g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 205 && d[i + 1] > 205 && d[i + 2] > 205) n++;
      px += d.length / 4;
    }
    Render.setShot(null); B.visible = true; if (wt) dy.water = wt;
    return +(n / px).toFixed(4);
  }, [band, best]);
  const foam = [];
  for (const sp of spots) { const w1 = await white(true, sp), w0 = await white(false, sp); foam.push({ d: Math.round(sp.d), with: w1, without: w0 }); if (w1 > w0 + 0.01) break; }
  T.check('Livorno: the foam and the surf white at the shore (the shore band drawn vs hidden, at the nearest open shore)', foam.some(f => f.with > f.without + 0.01), JSON.stringify(foam));

  // 3. the water mirrors the race's sky: at night a dark one
  const sky = () => page.evaluate(() => { const c = World.waterSky.top.value; return +((c.r + c.g + c.b) / 3).toFixed(3); });
  const day = await sky();
  await page.evaluate(() => Render.setAtmos({ season: 'summer', tod: 'night' })); await frames(3);
  const night = await sky();
  await page.evaluate(() => Render.setAtmos({ season: 'summer', tod: 'day' })); await frames(3);
  T.check('the sky in the water: the day\'s blue, a dark night', day > 0.4 && night < 0.1, JSON.stringify({ day, night }));

  // 4. the wear darkens with the road in the rain (with the asphalt's look: in its shader, in the wet patches, Render.wetFx patches and
  // patchDark, the whole road covered from 0.3 of water; else by its colour)
  const wearCol = () => page.evaluate(() => { let c = null; const f = Render.wetFx(); Render.world.root.traverse(o => { if (o.name === 'roadwear' && !c) { const u = o.material.userData; c = o.material.color.r * (u.asLook && !u.asDry && f.patches >= 1 ? 1 - f.patchDark : 1); } }); return c; });
  const dry = await wearCol();
  await page.evaluate(() => window.__game.race.setRain(1)); await frames(4);
  const wetC = await wearCol();
  T.check('the patches and cracks darken with the wet road', dry > 0 && wetC < dry * 0.75, JSON.stringify({ dry, wet: wetC }));

  }

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
