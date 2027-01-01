// World fingerprint: for every track the built 3D world is hashed and compared with tests/golden/proge/<id>.json (world; tests/lib/golden.js): every mesh's
// vertex data (positions, colours, UVs, normals and any other attribute), indices, placement, instances and material
// (type, colours, texture size and tiling, transparency), the knockable props and the prop floor. Textures' pixels are not
// included (canvas drawing may differ between systems). Proves that a code reorganisation left every track as it was. Also the
// braking boards: on every circuit all of them (Track.brakeBoards) in one mesh without a shadow, each standing on the ground; none elsewhere.
// And where a track has the ground a falling car lands on (def.floor: Killar), it is the ground drawn there.
// And where a track has drops (def.drops) but no such ground, the drawn ground falls away at least as fast as a car over the edge (Tapini had them by a level verge).
// Chapman's Peak's hills behind the barrier line (def.hills) as its terrain gives them (tools/chapman-hribi.mjs); Sa Calobra's where no wall is
// drawn (tools/sacalobra-hribi.mjs: every stretch without a rail or wall a hill, none at a wall).
//   node tests/browser/world.test.mjs            check
//   node tests/browser/world.test.mjs --update   write new reference values (only after an intended change!)
//   WORLD_ONLY=medvode,spa node tests/browser/world.test.mjs [--update]   only these tracks (--update: the others' values kept)
//   node tests/browser/world.test.mjs (without --update)   the first part of the tracks (every fourth one, tests/lib/world-deli.js);
//   world2.test.mjs … world4.test.mjs the others (WORLD_DEL=2 … 4): each part within GitHub's time limit, the four together every track;
//   WORLD_DEL=vse, --update, WORLD_ONLY or PROGE: every track (named)
import { serve, launch, openGame, startTrack, trackIds, checker, pwNote } from './lib.mjs';
import worldDeli from '../lib/world-deli.js';
import { DL as HILL_DL, probe as hillProbe, hills, line as hillsLine, fileLine as hillsFile } from '../../tools/chapman-hribi.mjs';
import { probe as saProbe, fileLine as saFile } from '../../tools/sacalobra-hribi.mjs';
import { read as piRead, both as piBoth, fileLine as piFile } from '../../tools/pikes-hribi.mjs';
import { probe as siProbe, fileLine as siFile } from '../../tools/sipka-hribi.mjs';
import G from '../lib/golden.js';

const update = process.argv.includes('--update');
const only = process.env.WORLD_ONLY ? process.env.WORLD_ONLY.split(',') : null;
const { DELI, mojDel } = worldDeli;
const PROGE = !!(process.env.PROGE || '').trim(), DEL = process.env.WORLD_DEL || (update || only || PROGE ? 'vse' : '1');
if (DEL !== 'vse' && !(/^\d+$/.test(DEL) && +DEL >= 1 && +DEL <= DELI)) throw new Error(`WORLD_DEL=${DEL}: 1 … ${DELI} or vse`);   // (no such part: no track would be checked)
const golden = G.beri('world');
const T = checker('world fingerprint');
const srv = await serve();
const browser = await launch();
const out = {};
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2 });
  const all = await trackIds(page), del = DEL === 'vse' || (PROGE && DEL === '1') ? all : PROGE ? [] : mojDel(all, +DEL), moje = only ? del.filter(id => only.includes(id)) : del;   // (this part's tracks; PROGE: all in the first)
  console.log(`   ${DEL === 'vse' ? 'all parts' : `part ${DEL} of ${DELI}`}: ${moje.length} of ${all.length} tracks`);
  // (js/world-prehod.js takes a ground picture's mean colour from the picture drawn 8 x 8, js/world-pikes.js and js/world-medeu-resnica.js 32 x 32, js/world-ujarras-obcestje.js the plants' colours from its drawn leaves, and the browser scales a picture one step brighter or
  // darker by the computer's processor: the hash would change from one runner to the next, 29. 12. 2026. A fixed colour here; what is on a
  // picture is not in the fingerprint anyway, only its size)
  await page.evaluate(() => { const P = CanvasRenderingContext2D.prototype, beri = P.getImageData;
    P.getImageData = function (...a) { const r = beri.apply(this, a); if (this.canvas.width === this.canvas.height && (this.canvas.width === 8 || this.canvas.width === 32 || (this.canvas.width === 1024 && /world-ujarras-obcestje/.test(new Error().stack)))) r.data.fill(153);
      else if (this.canvas.width >= 512 && /world-spa\.js/.test(new Error().stack)) for (let i = 0; i < r.data.length; i++) if (i % 4 < 3) r.data[i] = 153;   // (Spa's grass and leaves: their colours only, the leaves' shape stays; 1. 1. 2027)
      return r; }; });
  for (const id of moje) {
    await startTrack(page, id);
    if (id === 'sacalobra' && !update) { const h = hills(await page.evaluate(saProbe, HILL_DL)), have = saFile();   // (Sa Calobra: a hill where no rail and no wall is drawn, the user's report of 13. 11. 2026)
      T.check('sacalobra: def.hills as its terrain and walls give them (else node tools/sacalobra-hribi.mjs)', have === hillsLine(h), have ? `${h.stats.length} hills, ${h.stats.reduce((a, x) => a + x[2], 0)} m` : 'no def.hills');
      const r = await page.evaluate(() => { const T = window.__game.race.track, P = Render.world.hillProbe, e = Math.ceil(8 / T.ds) + 2; let both = 0, none = 0;   // (a hill nowhere at a wall; no wall missing where no hill is but at the road's closed ends and under the knot's arch)
        for (const si of [0, 1]) for (let i = e; i < T.N - e; i++) { const h = T.hill.on[si][i]; if (h && P.rail[si][i]) both++; if (!h && !P.skip(i, si ? 1 : -1)) none++; }
        return { both, none }; });
      T.check('sacalobra: no hill at a drawn wall, no invisible wall where none is drawn (but the closed ends, the knot\'s arch)', r.both === 0 && r.none <= 40, `${r.both} samples of a hill at a wall, ${r.none} without a wall or hill`); }
    if ((id === 'pikes' || id === 'pikesg') && !update) {   // (Pikes Peak: the hills behind the road, def.hillAt: no rail there, the user's word of 24. 12. 2026; one def.hills for the asphalt and the gravel road)
      const r = await page.evaluate(() => { const T = window.__game.race.track, W = Render.world, H = T.hill; let both = 0, n = 0, rail = 0;
        for (const si of [0, 1]) for (let i = 0; i < T.N; i++) { const k = W.barKind(i, si ? 1 : -1) >= 0; if (H && H.on[si][i]) { n++; if (k) both++; } else if (k) rail++; }
        return { both, n, rail }; });
      T.check(`${id}: no rail drawn on a hill, the rails above the drops there`, r.n > 700 && r.both === 0 && r.rail > 300, `${r.n} samples of a hill, ${r.both} with a rail; ${r.rail} with a rail elsewhere`); }
    if (id === 'sipka' && !update) { const h = hills(await page.evaluate(siProbe, HILL_DL)), have = siFile();   // (Šipka: the hill at 4446 to 4488 m on the left, def.hillAt: no rail there, the user's word of 24. 12. 2026)
      T.check('sipka: def.hills as its terrain gives them inside def.hillAt (else node tools/sipka-hribi.mjs)', have === hillsLine(h), have ? `${h.stats.length} hills, ${h.stats.reduce((a, x) => a + x[2], 0)} m` : 'no def.hills');
      const r = await page.evaluate(() => { const T = window.__game.race.track, W = Render.world, k = (m) => W.barKind(T.idx(T.startS + m), -1); let both = 0, n = 0;
        for (let i = 0; i < T.N; i++) if (T.hill && T.hill.on[0][i]) { n++; if (W.barKind(i, -1) >= 0) both++; }
        return { both, n, before: k(4436), at: k(4466), after: k(4492) }; });
      T.check('sipka: no rail drawn on the hill nor a stub past its end, the rail before it as it was', r.n > 15 && r.both === 0 && r.before === 0 && r.at < 0 && r.after < 0, `${r.n} samples of the hill, ${r.both} with a rail; rail at 4436/4466/4492 m: ${r.before}/${r.at}/${r.after}`); }
    if (id === 'chapman' && !update) { const h = hills(await page.evaluate(hillProbe, HILL_DL)), have = hillsFile();   // (Chapman's Peak's hills behind the barrier line, def.hills: as its terrain gives them now)
      T.check('chapman: def.hills as its terrain gives them (else node tools/chapman-hribi.mjs)', have === hillsLine(h), have ? `${h.stats.length} hills, ${h.stats.reduce((a, x) => a + x[2], 0)} m` : 'no def.hills');
      const nc = await page.evaluate(() => { const T = window.__game.race.track, H = T.hill; let worst = 99, n = 0;   // (the rockfall nets the world built: the cars' soft limit short of each, its posts 0.3 m nearer the road)
        for (const [sd, i, j, off] of Render.world.hillProbe.nets) for (let k = Math.max(0, i - 2); k < Math.min(T.N, j + 2); k++) if (H && H.on[sd > 0 ? 1 : 0][k]) { n++; worst = Math.min(worst, off - H.lim[sd > 0 ? 1 : 0][k]); }
        return { nets: Render.world.hillProbe.nets.length, n, worst }; });
      T.check('chapman: the cars\' soft limit on a hill at least 0.5 m short of a rockfall net (they never reach its posts and mesh)', nc.nets > 0 && nc.n > 0 && nc.worst >= 0.5, `${nc.nets} nets, ${nc.n} samples of a hill by one, the least room ${nc.worst.toFixed(2)} m`); }
    const fp = await page.evaluate(async () => {
      if (Render.world.landmarkLoad) await Render.world.landmarkLoad;   // (a landmark made in Blender, js/znamenitost.js: its model loaded first, else the fingerprint depends on how fast it came, e.g. Hiva after Isuna)
      Render.setDebug({ allCast: true, allStill: true });   // (what is out of the view drawn too: Kildare's grass sets how many blades it draws by the camera when it is drawn, so a piece left out keeps an older count)
      for (let k = 0; k < 2; k++) await new Promise(r => requestAnimationFrame(r));   // (a frame of the new world drawn first: what follows the camera is set, e.g. Pikes Peak's shadow casters and haze, however long its first frame took)
      const W = Render.world, race = window.__game.race, Tr = race.track;
      World.update(W, 0, null);   // animated scenery (boats on the lake, water) to its pose at time 0, so the fingerprint does not depend on timing
      if (W.dyn.afterCam) { const c = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 6000), i = Tr.idx(Tr.startS);   // (what a world picks by the camera of the frame, js/render.js: Chamarel's, Killar's and Kotor's far shapes, drawing order. How far the
        // camera has come when this line runs depends on the computer's speed, 29. 12. 2026: so once from far away, then from above the start line, always the same)
        for (const [x, y, z, ry] of [[1e6, 1e6, 1e6, 0], [1e6, 1e6, 1e6, Math.PI], [Tr.px[i], Tr.hy[i] + 5, Tr.pz[i], 0]]) { c.position.set(x, y, z); c.rotation.set(0, ry, 0);   // (turned round too: Killar passes over what is not drawn at that moment)
          c.updateMatrixWorld(true); W.dyn.afterCam(c, race.player || race.cars[0]); } }
      W.root.traverse(o => { if (o.isLOD) o.levels.forEach((l, q) => { l.object.visible = q === 0; }); });   // (each LOD on its near level: which one is shown depends on how far the car has driven, e.g. Savusavu's bushes)
      W.root.traverse(o => { if (o.userData.vse) o.userData.vse(); });   // (Medeu draws as many of its plants and stones as are more than a dot from the camera: all of them counted, so the fingerprint does not depend on timing)
      W.root.traverse(o => { if (o.userData.sencaPoKadru) o.castShadow = true; });   // (Ghoufi picks its shadow casters anew in every frame, by the camera: all of them, so the fingerprint does not depend on timing)
      W.root.traverse(o => { if (o.isInstancedMesh && o.userData.poKameri) { o.count = 0; o.visible = false; } });   // (Koror's forest: lists of the trees near the camera, made anew as it moves; the trees themselves are counted in the meshes they are taken from)
      W.root.traverse(o => { if (o.userData.indeksPoKameri) { const a = o.geometry.index.array; for (let q = 0; q < a.length; q++) a[q] = q; } });   // (Río Hondo's shrubs and fences: an index of the cells near the camera, written anew as it looks another way; whole again here, so the fingerprint holds the same world whatever the camera has seen)
      { const k = W.seasonKey; W.seasonKey = 'odtis'; W.seasonKey = k; }   // (Chamarel draws only the plants and the runs of ground in the view, chosen anew as the camera moves; a new season's key puts the whole ones back until the next frame, js/world-chamarel.js)
      Render.setStartLights(0, false);   // (the start lights change colour a moment after the race starts)
      const fnv = (h, u32) => { for (let i = 0; i < u32.length; i++) { h ^= u32[i]; h = Math.imul(h, 16777619) >>> 0; } return h; };
      const u32 = (a) => {   // any array as 32-bit words
        if (!ArrayBuffer.isView(a)) a = Float64Array.from(a);
        if (a.byteOffset % 4 === 0 && a.byteLength % 4 === 0) return new Uint32Array(a.buffer, a.byteOffset, a.byteLength / 4);
        const b = new Uint8Array(Math.ceil(a.byteLength / 4) * 4); b.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)); return new Uint32Array(b.buffer);
      };
      const str = (s) => Uint32Array.from(String(s), ch => ch.charCodeAt(0));
      const tex = (t) => t ? [t.image && t.image.width, t.image && t.image.height, t.wrapS, t.wrapT, t.repeat.x, t.repeat.y, t.offset.x, t.offset.y].join('/') : '';
      const mdesc = (mt) => [mt.type, mt.color && mt.color.getHexString(), mt.emissive && mt.emissive.getHexString(), mt.vertexColors, mt.transparent, mt.opacity, mt.side,
        mt.depthWrite, mt.alphaTest, tex(mt.map), tex(mt.emissiveMap), tex(mt.alphaMap)].join('|');
      const groups = {}; let h = 2166136261, meshes = 0, verts = 0, inst = 0, bbM = 0, bbCast = false;
      W.root.updateMatrixWorld(true);
      W.root.traverse(o => {
        if (!o.isMesh && !o.isLine && !o.isPoints) return;
        if (o.name === 'brakeBoards') { bbM++; bbCast = bbCast || o.castShadow; }
        const g = o.geometry, pos = g && g.attributes && g.attributes.position; if (!pos) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        const key = (o.name || '-') + ':' + mats.map(m => m ? m.type : '-').join('+');
        let m = groups[key] || 2166136261;
        for (const name of Object.keys(g.attributes).sort()) { const at = g.attributes[name]; m = fnv(m, str(name + at.itemSize)); m = fnv(m, u32(at.isInterleavedBufferAttribute ? at.data.array : at.array)); }
        if (g.index) m = fnv(m, u32(g.index.array));
        m = fnv(m, u32(o.matrixWorld.elements)); m = fnv(m, str(o.visible + '/' + o.castShadow + '/' + o.receiveShadow));
        for (const mt of mats) if (mt) m = fnv(m, str(mdesc(mt)));
        if (o.isInstancedMesh) { m = fnv(m, u32(o.instanceMatrix.array.subarray(0, o.count * 16))); if (o.instanceColor) m = fnv(m, u32(o.instanceColor.array.subarray(0, o.count * 3))); inst += o.count; }
        groups[key] = m; h = fnv(h, Uint32Array.of(m)); meshes++; verts += pos.count;
      });
      const props = (W.props || []).map(q => [q.kind, q.x, q.z, q.yaw || 0, q.col || 0, q.i == null ? -1 : q.i].join(','));
      const ph = fnv(2166136261, str(props.join(';')));
      // (the point as the game's query gives it, x and z too: Toronto's floor is the ground's height there. A NaN is hashed as one fixed word:
      // its bits vary with V8's compiler tier, so the hash would change from run to run)
      const F = race.propFloor; let fh = 2166136261, fn = 0, fnan = 0;
      if (F) { const q = { i: 0, d: 0, s: 0, x: 0, z: 0 }; for (let i = 0; i < Tr.N; i += 7) for (const sd of [-1, 1]) for (let e = 0.1; e < 12; e += 0.9) {
        q.i = i; q.s = i * Tr.ds; q.d = sd * (Tr.w + e); q.x = Tr.px[i] + Tr.nx[i] * q.d; q.z = Tr.pz[i] + Tr.nz[i] * q.d;
        const v = F(q); if (v === v) fh = fnv(fh, u32([v])); else { fh = fnv(fh, Uint32Array.of(0x7ff80000)); fnan++; } fn++; } }
      // the braking boards (Track.brakeBoards, World's brakeBoards): on a circuit all in one mesh without a shadow; each plate above the road and
      // the ground under it, each leg's foot in the ground (not floating)
      const want = Tr.brakeBoards().reduce((a, z) => a + z.boards.length, 0), got = W.brakeBoards || [];
      const off = got.filter(b => b.feet.some((y, q) => y > Math.min(b.ground[q], b.road) - 0.1) || b.y0 < Math.max(b.road, ...b.ground) + 0.4);
      const bb = { circuit: !Tr.open && !Tr.def.test && !Tr.def.rally && !Tr.def.descent && Tr.def.brakeBoards !== false && (!Tr.def.ringTf || !!Tr.def.brakeBoards), meshes: bbM, cast: bbCast, want, got: got.length, off: off.map(b => `${b.d} at ${b.x}, ${b.z}`) };
      // the far view's lakes (def.farDem.lake, irFar): each wet node at its own height from the model or at the lake's level, never sunk into a pit
      // below all its neighbours (a tarn on the ridges set to the start's height: a dark funnel hundreds of metres deep in the mountains)
      const FD = Tr.def.farDem, FR = W.dyn && W.dyn.irFar; let lakes = null;
      if (FD && FD.lake && FR && FR.P0 && FR.P0.length >= 3 * FD.nx * FD.nz) {
        const nx = FD.nx, nz = FD.nz, wet = new Uint8Array(nx * nz); lakes = { wet: 0, pits: [] };
        for (let k = 0, p = 0, v = 0; k < FD.lake.length; k++) { if (v) wet.fill(1, p, p + FD.lake[k]); p += FD.lake[k]; v ^= 1; }
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (!wet[k]) continue; lakes.wet++; let lo = Infinity;
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = i + di, jj = j + dj; if ((di || dj) && ii >= 0 && jj >= 0 && ii < nx && jj < nz) lo = Math.min(lo, FR.P0[3 * (jj * nx + ii) + 1]); }
          const y = FR.P0[3 * k + 1]; if (y < lo - 40) lakes.pits.push(`${FD.x0 + i * FD.cell}, ${FD.z0 + j * FD.cell}: ${Math.round(lo - y)} m below`); }
      }
      // the ground a falling car lands on (def.floor, Track.floorAt: tools/killar-skala.mjs) where a track has it: the ground the world draws, in
      // both triangles of every cell it has (the user's report of 9. 11. 2026 at ~23.48 on Killar: the car fell into the slope and was gone)
      let fall = null;
      if (Tr.floor && W.groundH) { const Fl = Tr.floor, o = {}; fall = { n: 0, worst: 0, at: '' };
        for (const key of Fl.M.keys()) { const i = key % 65536, j = Math.floor(key / 65536);
          for (const [u, v] of [[0.25, 0.5], [0.7, 0.6]]) { const x = Fl.x0 + (i + u) * Fl.c, z = Fl.z0 + (j + v) * Fl.c; if (!Tr.floorAt(x, z, o)) continue;
            const e = Math.abs(o.h - W.groundH(x, z)); fall.n++; if (e > fall.worst) { fall.worst = e; fall.at = `${x.toFixed(1)}, ${z.toFixed(1)}`; } } } }
      // the drops of a track without that ground (Track.dropAt; not the frozen ones): a car over the edge falls free for 1.6 s (core overEdge, Race._fall), so
      // the drawn ground must be below its path, at the slowest it goes over (4.5 m/s outward, 1.2 up, JUMP_G 14): else it falls through ground one sees (Tapini, 22. 12. 2026)
      let drop = null;
      if (Tr.dropAt && !Tr.floor && !Tr.def.test && !Tr.def.pending && W.groundH) { drop = { n: 0, bad: 0, worst: -1e9, at: 0 };
        for (const sd of [-1, 1]) for (let i = 0; i < Tr.N; i++) { if (!Tr.dropAt[sd > 0 ? 1 : 0][i]) continue;
          let e = -1e9, d = sd > 0 ? Tr.br[i] : Tr.bl[i], y = Tr.hy[i], v = 4.5, vy = 1.2;
          for (let t = 0.05; t <= 1.6; t += 0.05) { vy -= 14 * 0.05; y += vy * 0.05; d += v * 0.05; v *= 1 - 0.35 * 0.05; e = Math.max(e, W.groundH(Tr.px[i] + Tr.nx[i] * sd * d, Tr.pz[i] + Tr.nz[i] * sd * d) - y); }
          drop.n++; if (e > 1) drop.bad++; if (e > drop.worst) { drop.worst = e; drop.at = Math.round(i * Tr.ds - Tr.startS); } } }
      return { bb, fnan, lakes, fall, drop, meshes, verts, instances: inst, props: props.length, crowd: W.crowdN || 0, world: h.toString(16), propsHash: ph.toString(16), floor: F ? fh.toString(16) + '/' + fn : null, groups: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.toString(16)])) };
    });
    const bb = fp.bb, fnan = fp.fnan, lakes = fp.lakes, fall = fp.fall, drop = fp.drop; delete fp.drop; delete fp.bb; delete fp.fnan; delete fp.lakes; delete fp.fall;
    if (fall) T.check(`${id}: the ground a falling car lands on (def.floor) is the ground drawn there (within 0.3 m; tools/killar-skala.mjs)`, fall.n > 1000 && fall.worst <= 0.3,
      `${fall.n} points, at most ${fall.worst.toFixed(2)} m off${fall.worst > 0.3 ? ' at ' + fall.at : ''}`);
    if (drop) T.check(`${id}: the drops (def.drops) only where the drawn ground has them (a car over the edge at most 1 m into it)`, drop.n > 0 && !drop.bad,
      `${drop.bad} of ${drop.n} samples in the ground, the worst ${drop.worst.toFixed(1)} m deep ${drop.at} m after the start`);
    if (lakes && lakes.wet) T.check(`${id}: the far view's lakes at their own level (no wet node a pit below its neighbours)`, !lakes.pits.length,
      `${lakes.wet} wet nodes${lakes.pits.length ? '; pits at ' + lakes.pits.slice(0, 4).join('; ') : ''}`);
    if (fp.floor) T.check(`${id}: prop floor a number beside the road (0.1–12 m past its edge)`, !fnan, `NaN at ${fnan} of ${fp.floor.split('/')[1]} points`);
    T.check(`${id}: braking boards ${bb.circuit ? 'before its braking zones, in one mesh without a shadow, standing on the ground' : 'none (not a circuit, a ring of everyday streets, or def.brakeBoards false)'}`,
      bb.circuit ? bb.want >= 3 && bb.got === bb.want && bb.meshes === 1 && !bb.cast && !bb.off.length : bb.want === 0 && bb.got === 0 && bb.meshes === 0,
      `${bb.got} boards (Track.brakeBoards ${bb.want}), ${bb.meshes} mesh${bb.cast ? ', casts a shadow' : ''}${bb.off.length ? '; off the ground: ' + bb.off.slice(0, 4).join('; ') : ''}`);
    out[id] = fp;
    const g = golden[id];
    if (update) { console.log(`${id.padEnd(10)} meshes ${fp.meshes} verts ${fp.verts} instances ${fp.instances} props ${fp.props} crowd ${fp.crowd} world ${fp.world}`); continue; }
    if (!g) { T.check(`${id}: world as in the reference`, false, 'no reference'); continue; }
    const diffGroups = Object.keys(Object.assign({}, g.groups, fp.groups)).filter(k => g.groups[k] !== fp.groups[k]);
    const same = g.world === fp.world && g.propsHash === fp.propsHash && g.floor === fp.floor;
    T.check(`${id}: world as in the reference`, same,
      `${fp.meshes} meshes, ${fp.verts} verts, ${fp.instances} instances, ${fp.props} props, ${fp.crowd} spectators` +
      (g.world !== fp.world ? `; changed mesh groups: ${diffGroups.slice(0, 8).join(', ')}${diffGroups.length > 8 ? ' …' : ''}` : '') +
      (g.propsHash !== fp.propsHash ? '; props changed' : '') + (g.floor !== fp.floor ? '; prop floor changed' : '') +
      (same || !pwNote() ? '' : ' (' + pwNote() + ')'));
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
  // (Pikes Peak's hills are read from both its roads, each in a page of its own: after the tracks and with this page closed, whose race would
  // be drawn beside them all that time; read first, they held the part's first result back for 12 of its 38 min on GitHub, 28. 12. 2026)
  if (moje.includes('pikes') && !update) { await page.close(); const h = hills(piBoth(await piRead(browser, srv.base))), have = piFile();
    T.check('pikes: def.hills as the terrain of both roads gives them inside def.hillAt (else node tools/pikes-hribi.mjs)', have === hillsLine(h), have ? `${h.stats.length} hills, ${h.stats.reduce((a, x) => a + x[2], 0)} m` : 'no def.hills'); }
} finally {
  await browser.close(); await srv.close();
}
if (update) console.log('written ' + G.pisi('world', out, { polno: !only && DEL === 'vse' }));
else T.done();
