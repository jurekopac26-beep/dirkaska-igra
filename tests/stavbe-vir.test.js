// tools/stavbe-vir.mjs: the source of each of a track's buildings (OpenStreetMap, Microsoft, Google). A made-up village: the track's frame is
// turned and shifted against the map's, the sources must still come out right, every Google building must be on the list to delete, and a
// replacement may stand only where OSM has no building, the track keeps none and the road does not run. No real map data in here.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

(async () => {
  const ROOT = path.join(__dirname, '..'), TOOL = path.join(ROOT, 'tools', 'stavbe-vir.mjs');
  const S = await import(pathToFileURL(TOOL).href);
  const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m}: ${a}, ne ${b}`);

  // --- small geometry
  const o = S.okvir(S.kot([10, -5, 12, 7, 0.4]));
  near(o.x, 10, 1e-6, 'okvir x'); near(o.z, -5, 1e-6, 'okvir z'); near(o.L, 12, 1e-6, 'okvir L'); near(o.W, 7, 1e-6, 'okvir W');
  assert.ok(S.prekrivata(S.kot([0, 0, 10, 8, 0]), S.kot([8, 0, 10, 8, 0.3])), 'se prekrivata');
  assert.ok(S.prekrivata(S.kot([0, 0, 20, 20, 0]), S.kot([1, 1, 2, 2, 0])), 'ena v drugi');
  assert.ok(!S.prekrivata(S.kot([0, 0, 10, 8, 0]), S.kot([20, 0, 8, 8, 0])), 'narazen');
  near(S.odCrte([5, 7], [[0, 0], [10, 0], [20, 0]]), 7, 1e-9, 'od osi');
  const os10 = [[-50, 0], [0, 0], [50, 0]];
  near(S.odCrteObris(S.kot([3, 11, 30, 8, 0]), os10), 7, 1e-9, 'stena vzporedne stavbe');
  near(S.odCrteObris(S.kot([3, 22, 30, 8, Math.PI / 2]), os10), 7, 1e-9, 'stena pravokotne stavbe');
  assert.strictEqual(S.odCrteObris(S.kot([3, 11, 30, 8, Math.PI / 2]), os10), 0, 'stavba čez os');
  near(S.odCrteObris(S.kot([60, 0, 10, 100, 0]), os10), 5, 1e-9, 'konec ceste pred steno');

  // --- the village: on the map (metres from the origin) and in the track (turned by 2 degrees, shifted by 37, -21)
  const geo = { lat0: 45, lon0: 10 }, xy = S.vMetre(geo), T = 2 * Math.PI / 180, c = Math.cos(T), s = Math.sin(T);
  const vProgo = ([x, z]) => [x * c - z * s + 37, x * s + z * c - 21], nazaj = ([x, z]) => { const u = x - 37, v = z + 21; return [u * c + v * s, v * c - u * s]; };
  near(xy(xy.nazaj([120, -340]))[0], 120, 1e-6, 'tja in nazaj x'); near(xy(xy.nazaj([120, -340]))[1], -340, 1e-6, 'tja in nazaj z');
  const krog = b => S.kot(b).map(p => xy.nazaj(nazaj(p)));   // a building in the track's frame -> its ring on the map
  const points = Array.from({ length: 21 }, (q, i) => [i * 50 - 500, 0]), VIR = ['osm', 'osm', 'google', 'microsoft'];
  const bld = [], vrste = [];
  for (let i = 0; i < 24; i++) {
    const b = [-460 + i * 40, i % 2 ? 40 : -45, 9 + (i * 7 % 24) * 0.45, 5 + (i * 5 % 24) * 0.15, (i * 0.37) % 1.5, 0, 0];
    bld.push(b); vrste.push({ vir: VIR[i % 4], ring: krog(b), h: 0 });
  }
  bld.push([300, 250, 33, 21, 0, 0, 0]);                                  // 24: in the track only
  const ms = (b, h = 0) => ({ vir: 'microsoft', ring: krog(b), h });
  vrste.push(ms([0, 100, 11, 8, 0.2], 4.5));                              // free place: a replacement
  vrste.push(ms([100, 3, 9, 6, 0]));                                      // on the road
  vrste.push(ms([bld[0][0] + 3, bld[0][1], 13, 12, 0]));                  // over an OSM building
  vrste.push(ms([302, 251, 12, 9, 0]));                                   // over a building the track keeps
  vrste.push(ms([0, 900, 12, 9, 0]));                                     // farther out than the track's buildings go

  vrste.push({ vir: 'osm', ring: krog([-200, 100, 12, 9, 0]), h: 0 }, ms([-198, 101, 10, 8, 0.1]));   // over an OSM building the track does not have
  vrste.push(ms([200, 11, 30, 8, Math.PI / 2]));                          // its middle 11 m off, its end across the road
  vrste.push(ms([-300, 18, 30, 8, Math.PI / 2]));                         // its end 3 m from the middle of the road

  const r = S.analiza({ bld, points }, geo, vrste);
  const kje = k => bld.map((q, i) => i).filter(i => i < 24 && VIR[i % 4] === k);
  assert.deepStrictEqual(r.osm, kje('osm')); assert.deepStrictEqual(r.google, kje('google')); assert.deepStrictEqual(r.microsoft, kje('microsoft'));
  assert.deepStrictEqual(r.neznane, [24]); assert.deepStrictEqual(r.dvojne, []);
  assert.strictEqual(r.n, r.osm.length + r.google.length + r.microsoft.length + r.druge.length + r.neznane.length, 'vsaka stavba je v enem seznamu');
  near(r.poravnava.zasuk, 2, 0.05, 'zasuk');
  assert.strictEqual(r.nadomestki.length, 1, JSON.stringify(r.nadomestki));
  const n = r.nadomestki[0];
  near(n.bld[0], 0, 0.15, 'nadomestek x'); near(n.bld[1], 100, 0.15, 'nadomestek z'); near(n.bld[2], 11, 0.15, 'nadomestek L'); near(n.bld[3], 8, 0.15, 'nadomestek W'); near(n.bld[4], 0.2, 0.02, 'nadomestek kot');
  assert.strictEqual(n.bld[5], 4.5); assert.strictEqual(n.d, 100); assert.strictEqual(n.namesto, null);
  assert.strictEqual(S.analiza({ bld, points }, geo, vrste, { pas: 60 }).nadomestki.length, 0, '--pas 60');

  // --- the same end-on house farther off (the wall 7 m from the middle of the road) may stand
  assert.deepStrictEqual(S.analiza({ bld, points }, geo, vrste.concat(ms([-300, 122, 30, 8, Math.PI / 2]), ms([100, -22, 30, 8, Math.PI / 2]))).nadomestki.map(q => q.d), [22, 100, 122], 'stena 7 m od osi');

  // --- a fourth source: in its own list by its name, in no other, and printed; not a replacement either
  const DRUGI = 'Esri Community Maps', v4 = vrste.map((q, i) => i === 1 || i === 6 ? { ...q, vir: DRUGI } : q).concat({ ...ms([-100, 100, 11, 8, 0]), vir: DRUGI });
  const r4 = S.analiza({ bld, points }, geo, v4), vsi4 = [...r4.osm, ...r4.google, ...r4.microsoft, ...r4.neznane, ...r4.druge.map(q => q.i)];
  assert.deepStrictEqual(r4.druge, [{ i: 1, vir: DRUGI }, { i: 6, vir: DRUGI }]);
  assert.deepStrictEqual(vsi4.sort((a, b) => a - b), bld.map((q, i) => i), 'vsaka stavba natanko v enem seznamu');
  assert.strictEqual(r4.nadomestki.length, 1);
  assert.ok(S.izpis('vas', bld, r4).includes(`drug vir (preveri ročno): 2: 1 (${DRUGI}) 6 (${DRUGI})`), S.izpis('vas', bld, r4));
  assert.ok(/docs\/zasluge\/vas\.md.*Microsoft ML Buildings/.test(S.izpis('vas', bld, r4)), 'navedba Microsofta v zaslugah');

  // --- OSM has drawn a house by now where the track holds Microsoft's: not allowed there any more
  const m0 = r.microsoft[0], [x, z] = bld[m0];
  assert.deepStrictEqual(S.analiza({ bld, points }, geo, vrste.concat({ vir: 'osm', ring: krog([x + 2, z, 14, 13, 0]), h: 0 })).dvojne, [m0]);

  // --- Microsoft's own file: the same house as the deleted Google one is a replacement on the spot, one over OSM is not
  const g = r.google[1], vrsta = b => { const k = krog(b); return JSON.stringify({ type: 'Feature', properties: { height: -1 }, geometry: { type: 'Polygon', coordinates: [k.concat([k[0]])] } }); };
  const txt = [vrsta([bld[g][0] + 1, bld[g][1], 10, 7, 0]), vrsta([bld[r.osm[2]][0], bld[r.osm[2]][1], 10, 7, 0]), JSON.stringify({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[50, 5], [50.001, 5], [50.001, 5.001], [50, 5]]] } }), ''].join('\n');
  const M = S.beriMicrosoft(txt, S.meje({ bld, points }, geo));
  assert.strictEqual(M.length, 2, 'zunaj okvira izpuščeno');
  const rm = S.analiza({ bld, points }, geo, vrste, { ms: M });
  assert.deepStrictEqual(rm.nadomestki.map(q => q.namesto), [g]); assert.strictEqual(rm.nadomestki[0].bld[5], 0, 'višina -1 = neznana');

  // --- nothing in common: no result rather than a wrong one
  assert.strictEqual(S.analiza({ bld, points }, geo, vrste.slice(0, 3)), null);

  // --- the real tracks can be read: buildings, road and origin
  for (const id of ['canaries', 'kanaba', 'killar', 'caracoles', 'rastro', 'chapman']) {
    const p = S.beriProgo(fs.readFileSync(path.join(ROOT, 'js', 'tracks', id + '.js'), 'utf8'));
    assert.ok(p.bld.length > 20 && p.points.length > 20, `${id}: bld ${p.bld.length}, points ${p.points.length}`);
    for (const b of p.bld) assert.ok(b.length >= 7 && b.slice(0, 7).every(Number.isFinite), `${id}: ${JSON.stringify(b)}`);
    const k = S.meje(p, S.izhodisce(id)); assert.ok(k[0] < k[2] && k[1] < k[3] && k[2] - k[0] < 0.3, `${id}: okvir ${k}`);
  }

  // --- without the download it says so and fails
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stavbe-vir-'));
  try {
    let e = null; try { execFileSync(process.execPath, [TOOL, 'killar', '--podatki', tmp], { stdio: 'pipe' }); } catch (q) { e = q; }
    assert.ok(e && e.status === 1 && /stavbe-vir-prenos/.test(String(e.stderr)), 'manjkajoči podatki');
    const f = path.join(tmp, 'okviri.json'); execFileSync(process.execPath, [TOOL, '--okviri', f, 'killar', 'rastro']);
    assert.deepStrictEqual(Object.keys(JSON.parse(fs.readFileSync(f, 'utf8'))), ['killar', 'rastro']);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log('stavbe-vir: ok');
})().catch(e => { console.error(e); process.exit(1); });
