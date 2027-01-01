// Trebević's roadside (js/world-trebevic-obcestje.js, docs/proge/trebevic.md »Ob cesti«): the rest of the old bobsleigh track within ~60 m,
// the two ruined start houses, the two car parks, the footbridge, the rail on the left at 1454-1754 m, the scree, the shelters, benches, guideposts and the like, from OpenStreetMap. The world of the page: all of
// it built, every part behind the barrier of the leg of the road nearest it, no draw call more than without it, few vertices, no errors.
//   node tests/browser/trebevic-obcestje.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Trebević\'s roadside');
const srv = await serve();
const browser = await launch();
const errs = [];
// (off: the look's own switch, so a page builds the world without this file's things)
// (sw: the switches of the later content: gozd the woods and the ruins, grafiti the paint, poti the paths and the footbridge)
// (?vrste=0: the species of js/world-vrste.js split the woods into meshes of their own by where each tree stands, and the things at the road move trees;
//  here only the cost of the things at the road is counted)
async function world(on, sw = {}) {
  const { page, errors } = await openGame(browser, srv.base + '/index.html?vrste=0', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 320, height: 180 });
  await page.evaluate(([v, w]) => { Object.assign(World.api.PL_LOOK.trebevic, w, { obcestje: v }); }, [on, sw]);
  await startTrack(page, 'trebevic', 'race');
  const r = await page.evaluate(() => {
    const W = Render.world, tr = window.__game.race.track, st = W.trebevicOb || null; let meshes = 0, verts = 0, all = 0, nan = 0;
    // (the animals' group 'life' not counted: the things at the road move the places they are drawn from, so another kind may stand there;
    //  nor the parked cars' own group 'parkirani': js/render-parkirani.js draws each car park as two meshes, near and far, one of them at a time)
    W.root.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; let an = false; for (let g = o; g && !an; g = g.parent) an = g.name === 'life' || g.name === 'parkirani'; const P = o.geometry.attributes.position; all += P.count; if (!an) { meshes++; verts += P.count; } if (!o.isInstancedMesh) for (let k = 0; k < P.array.length; k++) if (!Number.isFinite(P.array[k])) nan++; });
    let worst = 1e9; if (st) for (const [x, z, r] of st.places) { let b = 1e18, i = 0; for (let k = 0; k < tr.N; k++) { const d = (tr.px[k] - x) ** 2 + (tr.pz[k] - z) ** 2; if (d < b) { b = d; i = k; } }
      const sd = (x - tr.px[i]) * tr.nx[i] + (z - tr.pz[i]) * tr.nz[i] >= 0; worst = Math.min(worst, Math.sqrt(b) - r - (sd ? tr.br[i] : tr.bl[i])); }
    // (the third phase: the line the cars are held at and the road's heights as one number, what stands on that line on the left at 1454-1754 m)
    let edge = 0; for (const k of ['bl', 'br', 'hy']) for (let i = 0; i < tr.N; i++) edge = (edge * 31 + Math.round(tr[k][i] * 1000)) | 0;
    const kinds = [810, 880, 956].map(i => W.barKind(i, -1));
    // (the verge in the woods, LK.rob: the ground's colour at the asphalt and just inside the barrier, the redder the more litter; averaged along the road)
    const LK = World.api.PL_LOOK.trebevic, rob = (on) => { const was = LK.rob, o = [0, 0]; LK.rob = on; for (let i = 0; i < tr.N; i += 7) for (const sg of [-1, 1]) [tr.w + 0.3, (sg > 0 ? tr.br[i] : tr.bl[i])].forEach((d, k) => { const C = [0.3, 0.42, 0.2]; LK.gcol(tr.px[i] + tr.nx[i] * d * sg, tr.pz[i] + tr.nz[i] * d * sg, 0, C, 0); o[k] += C[0] - C[1]; }); LK.rob = was; return o; };
    const verge = st ? [rob(true), rob(false)] : null;
    return { verge, st: st && Object.assign({}, st, { places: st.places.length }), life: W.lifeStats || null, meshes, verts, all, nan, worst: +worst.toFixed(2), edge, kinds };
  });
  errs.push(...errors); await page.context().close(); return r;
}
try {
  const OLD = { gozd: false, grafiti: false, poti: false };
  // (one page after another: five at once share the processor, and on GitHub's machine none was loaded in time)
  const q = await world(true), z = await world(false), b = await world(true, { poti: false }), oq = await world(true, OLD), oz = await world(false, OLD), s = q.st || {};
  T.check('built: over 600 m of the old bobsleigh track in at least 8 pieces, two ruined start houses, the car park with a car or more, the scree, 19 small things', s.bobM > 600 && s.runs >= 8 && s.houses === 2 && s.lots === 1 && s.cars >= 1 && s.scree === 1 && s.items === 19, JSON.stringify(q));
  T.check('the third phase: the second car park\'s gravel, the footbridge (over 20 m, its deck at most 1.5 m above the ground), the rail on the left at 1454-1754 m', s.lot2 > 100 && s.brvM > 20 && s.brvUp <= 1.5 && s.fence >= 150 && q.kinds.every(k => k === 0) && z.kinds.every(k => k === -1), JSON.stringify([s.lot2, s.brvM, s.brvUp, s.fence, q.kinds, z.kinds]));
  T.check('the barrier\'s line and the road\'s heights the same with and without it', q.edge === z.edge, `${q.edge} / ${z.edge}`);
  T.check('clear: every part behind the barrier of the nearest leg of the road', q.worst > 0.3, `${q.worst} m`);
  // (the old check as it was, the woods, the paint and the paths off on both sides, every vertex counted; the later content has its own check below, measured 1 mesh and 18.8 thousand)
  T.check('cost: one mesh more than without it (the scree, in the material of the ground), under 45 thousand vertices, every number finite', !oz.st && oq.meshes <= oz.meshes + 1 && oq.all - oz.all < 45000 && oq.nan === 0, `${oq.meshes} / ${oz.meshes} meshes, ${oq.all - oz.all} vertices`);
  const addM = (q.meshes - z.meshes) - (oq.meshes - oz.meshes), addV = (q.verts - z.verts) - (oq.verts - oz.verts);
  T.check('cost of the later content (the ruins, the paint, the paths and the footbridge) on top of that: one mesh more (the ruins, a chunk of their own), under 20 thousand vertices, every number finite', !z.st && addM <= 1 && addV < 20000 && q.nan === 0, `${addM} meshes, ${addV} vertices`);
  T.check('the six ruins of the map stand as broken walls (building=ruins)', s.ruins === 6, String(s.ruins));
  T.check('the paths and the steps of the map: at least 25 of them, over 1.5 km, and the footbridge over the bobsleigh track', s.potN >= 25 && s.potM > 1500 && s.most === 1, JSON.stringify([s.potN, s.potM, s.most, s.potBrez]));
  T.check('the paths and the street read later (26. 12. 2026): all eight, over 250 m', s.pot2N === 8 && s.pot2M > 250, JSON.stringify([s.pot2N, s.pot2M, s.pot2Brez]));
  { const [on, off] = q.verge || [[0, 0], [0, 0]]; T.check('the verge in the woods: the litter reaches in to the barrier, the grass by the asphalt stays as it was', on[1] > off[1] + 5 && Math.abs(on[0] - off[0]) < 0.5, JSON.stringify(q.verge)); }
  T.check('the animals and the things by the road stand where they stood without the paths and the footbridge', q.life && b.life && q.life.at.length > 0 && JSON.stringify(q.life.at) === JSON.stringify(b.life.at) && !b.st.potN, `${q.life && q.life.at.length} / ${b.life && b.life.at.length}`);
  // (the sixth round, K707: a path's end in the open runs out into the grass; the side roads' surfaces: tests/trebevic-obcestje.test.js)
  T.check('the paths\' free ends run out into the grass (at least 5)', s.konci >= 5, String(s.konci));
  T.check('at least 78 animals by the road (O-22-6)', q.life && q.life.animals >= 78, JSON.stringify(q.life && q.life.animals));
  T.check('no errors', errs.length === 0, errs.slice(0, 3).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
