// tools/stavbe-vir.mjs: the source of each of a track's buildings (OpenStreetMap, Microsoft, Google). A made-up village: the track's frame is
// turned and shifted against the map's, the sources must still come out right, every building must be in exactly one list and none may be
// offered for deletion or replacement (the user's decision O-23-1: they stay, the source is credited). No real map data in here.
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
  near(S.prekrivanje([0, 0, 10, 8, 0.7], S.kot([0, 0, 10, 8, 0.7])), 1, 1e-9, 'ista stavba');
  near(S.prekrivanje([0, 0, 10, 8, 0], S.kot([5, 0, 10, 8, 0])), 1 / 3, 1e-9, 'pol čez');
  near(S.prekrivanje([0, 0, 20, 20, 0], S.kot([1, 1, 2, 2, 0.3])), 0.01, 1e-9, 'mala v veliki');
  near(S.prekrivanje([5, 5, 10, 10, 0], [[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]]), 0.64, 1e-9, 'obris L');
  assert.strictEqual(S.prekrivanje([0, 0, 10, 8, 0], S.kot([20, 0, 8, 8, 0])), 0, 'narazen');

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
  const v = (vir, b) => ({ vir, ring: krog(b), h: 0 });
  vrste.push(v('microsoft', [0, 100, 11, 8, 0.2]), v('osm', [-200, 100, 12, 9, 0]));   // on the map only

  const r = S.analiza({ bld, points }, geo, vrste);
  const kje = k => bld.map((q, i) => i).filter(i => i < 24 && VIR[i % 4] === k);
  assert.deepStrictEqual(r.osm, kje('osm')); assert.deepStrictEqual(r.google, kje('google')); assert.deepStrictEqual(r.microsoft, kje('microsoft'));
  assert.deepStrictEqual(r.neznane, [24]); assert.deepStrictEqual(r.prekrite, []);
  assert.strictEqual(r.n, r.osm.length + r.google.length + r.microsoft.length + r.druge.length + r.neznane.length, 'vsaka stavba je v enem seznamu');
  near(r.poravnava.zasuk, 2, 0.05, 'zasuk');

  // --- O-23-1: everything stays, nothing to delete or to put in its place, and the sources to credit are named
  const t = S.izpis('vas', r, true);
  assert.ok(!/izbris|nadomest|\bven\b/i.test(t) && !('nadomestki' in r), t);
  assert.ok(t.includes('25 stavb, vse ostanejo') && t.includes(`Google: 6: ${kje('google').join(' ')}`), t);
  assert.ok(/docs\/zasluge\/vas\.md.*: Microsoft ML Buildings, Google Open Buildings$/m.test(t), t);

  // --- redrawn in the map since: another outline on the same spot is the same building; a slight overlap, or a row another building has, is not
  const X = bld[24], sosed = [bld[0][0] + 1, bld[0][1] + 1, bld[0][2] + 1, bld[0][3] + 1, bld[0][4], 0, 0];
  const p1 = S.analiza({ bld, points }, geo, vrste.concat(v('osm', [X[0] + 1.5, X[1] - 1, 35, 23, 0.05])));
  assert.deepStrictEqual(p1.neznane, []); assert.deepStrictEqual(p1.prekrite, [24]); assert.deepStrictEqual(p1.osm, [...kje('osm'), 24]);
  assert.deepStrictEqual(S.analiza({ bld, points }, geo, vrste.concat(v('osm', [X[0] + 18, X[1], 33, 21, 0.4]))).neznane, [24], 'malo prekrivanja');
  assert.deepStrictEqual(S.analiza({ bld: bld.concat([sosed]), points }, geo, vrste).neznane, [24, 25], 'stavba na karti je že oddana');
  // (two over one row: the one that overlaps it more gets it)
  const dve = S.analiza({ bld: bld.concat([[X[0] + 5, X[1], 33, 21, 0, 0, 0]]), points }, geo, vrste.concat(v('google', [X[0] + 4, X[1], 34, 22, 0])));
  assert.deepStrictEqual([dve.prekrite, dve.neznane], [[25], [24]], 'bolj prekrita dobi par');

  // --- a fourth source: in its own list by its name, in no other, printed and to be credited
  const DRUGI = 'Esri Community Maps', v4 = vrste.map((q, i) => i === 1 || i === 6 ? { ...q, vir: DRUGI } : q);
  const r4 = S.analiza({ bld, points }, geo, v4), vsi4 = [...r4.osm, ...r4.google, ...r4.microsoft, ...r4.neznane, ...r4.druge.map(q => q.i)], t4 = S.izpis('vas', r4);
  assert.deepStrictEqual(r4.druge, [{ i: 1, vir: DRUGI }, { i: 6, vir: DRUGI }]);
  assert.deepStrictEqual(vsi4.sort((a, b) => a - b), bld.map((q, i) => i), 'vsaka stavba natanko v enem seznamu');
  assert.ok(t4.includes(`drug vir: 2: 1 (${DRUGI}) 6 (${DRUGI})`) && t4.endsWith(', ' + DRUGI), t4);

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
