// Ploskve OSM z luknjami v tools/proga-uvoz.mjs (areasOf, inArea, areaOf; uvoz gorskih prog): multipolygon z notranjim krogom (otok v jezeru,
// zelenica na parkirišču) luknje ne zapolni in je ne šteje v površino, otok v luknji ostane, luknja gre k najmanjšemu zunanjemu krogu okoli nje,
// ploskve brez lukenj so kot prej. Drugi del požene celo orodje v začasni mapi (izmišljen izsek OSM, ravne višine, povsod gozd) in prebere raster
// rabe tal (lc) ter zapise jezer, parkirišč in stavb. Izmišljeni podatki, brez omrežja.
//   node tests/uvoz-obroci.test.js
// @run 5 s
// @run with ^tools/proga-uvoz\.mjs$
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
const TOOL = path.join(__dirname, '..', 'tools', 'proga-uvoz.mjs');

let all = 0, good = 0;
const check = (name, ok, detail) => { all++; if (ok) good++; console.log((ok ? 'OK   ' : 'FAIL ') + name + (ok || detail == null ? '' : ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)))); };
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]];

// izsek OSM (XML): poti [id, točke, oznake], relacije [id, [[pot, vloga], …], oznake]; ista točka = isto vozlišče; ll(x, z) -> [lat, lon]
function osm(ways, rels, ll) {
  const ids = new Map(), nodes = [], tags = (t) => Object.entries(t || {}).map(([k, v]) => `<tag k="${k}" v="${v}"/>`).join('');
  const id = (p) => { const k = p.join('_'); if (!ids.has(k)) { ids.set(k, 1000 + ids.size); const [la, lo] = ll(...p); nodes.push(`<node id="${ids.get(k)}" lat="${la}" lon="${lo}"/>`); } return ids.get(k); };
  const W = ways.map(([w, pts, t]) => `<way id="${w}">${pts.map(p => `<nd ref="${id(p)}"/>`).join('')}${tags(t)}</way>`);
  const R = rels.map(([r, mem, t]) => `<relation id="${r}">${mem.map(([w, role]) => `<member type="way" ref="${w}" role="${role}"/>`).join('')}${tags(t)}</relation>`);
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<osm version="0.6">', ...nodes, ...W, ...R, '</osm>', ''].join('\n');
}

// GeoTIFF z eno ploščico 64 x 64, kot ga orodje bere iz svoje mape (glava in ploščica vsaka v svoji datoteki): deg stopinj od (lon, lat) proti
// vzhodu in jugu; data = surove vrednosti, bits in fmt njihova oblika (1 celo število, 3 float)
function tif(file, lon, lat, deg, data, bits, fmt) {
  const N = 64, tile = zlib.deflateSync(data), T = [[256, 3, [N]], [257, 3, [N]], [258, 3, [bits]], [259, 3, [8]], [322, 3, [N]], [323, 3, [N]], [324, 4, [1024]], [325, 4, [tile.length]],
    [339, 3, [fmt]], [33550, 12, [deg / N, deg / N, 0]], [33922, 12, [0, 0, 0, lon, lat, 0]]];
  const head = Buffer.alloc(1024); let free = 8 + 2 + 12 * T.length + 4;
  head.write('II', 0, 'latin1'); head.writeUInt16LE(42, 2); head.writeUInt32LE(8, 4); head.writeUInt16LE(T.length, 8);
  T.forEach(([tag, type, v], k) => {
    const e = 10 + 12 * k; head.writeUInt16LE(tag, e); head.writeUInt16LE(type, e + 2); head.writeUInt32LE(v.length, e + 4);
    if (type === 12) { head.writeUInt32LE(free, e + 8); for (const q of v) { head.writeDoubleLE(q, free); free += 8; } } else if (type === 4) head.writeUInt32LE(v[0], e + 8); else head.writeUInt16LE(v[0], e + 8);
  });
  fs.writeFileSync(file + '.head', head); fs.writeFileSync(file + '.0_0', tile);
}

// raster rabe tal iz zapisa orodja (rleLC): znak = razred * 8 + dolžina - 1; 7: 8 in več, sledijo števke po 64 (63: in še)
function odRLE(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', a = [];
  for (let i = 0; i < s.length;) { const v = A.indexOf(s[i++]); let r = (v & 7) + 1; if (r === 8) for (let d = 63; d === 63;) { d = A.indexOf(s[i++]); r += d; } for (; r > 0; r--) a.push(v >> 3); }
  return a;
}

(async () => {
  const { osmParse, areasOf, inArea, areaOf, geo, copUrl, wcUrl } = await import(pathToFileURL(TOOL).href);
  const WATER = { natural: 'water' }, LAKE = { type: 'multipolygon', natural: 'water' };

  /* ---- 1. ploskve same (koordinate vozlišč so kar metri) ---- */
  const ploskve = (ways, mem, t = LAKE) => {
    const O = osmParse(osm(ways, [[1, mem, t]], (x, z) => [z, x])), xz = (nds) => nds.map(q => { const p = O.nodes.get(q); return [p.lon, p.lat]; });
    const A = areasOf(O, q => q.natural === 'water'), P = A.map(nds => { const p = xz(nds); if (nds.luknje) p.luknje = nds.luknje.map(xz); return p; });
    return { O, A, v: (...x) => x.map(([a, b]) => P.filter(p => inArea(p, a, b)).length).join(''), m2: P.map(areaOf).sort((a, b) => a - b).join(' '), luknje: A.map(a => (a.luknje || []).length).join('') };
  };
  const out = box(0, 0, 100, 100), hole = box(40, 40, 60, 60), isl = box(45, 45, 55, 55), OI = [[1, 'outer'], [2, 'inner']];
  const A = ploskve([[1, out], [2, hole]], OI);
  check('luknja ni del ploskve, vse okoli nje je', A.v([50, 50], [10, 50], [90, 50], [50, 10], [50, 90], [120, 50]) === '011110', A.v([50, 50], [10, 50], [90, 50], [50, 10], [50, 90], [120, 50]));
  check('površina je brez luknje', A.m2 === '9600', A.m2);
  for (const [name, mem] of [['na koncu', [...OI, [3, 'outer']]], ['na začetku', [[3, 'outer'], [2, 'inner'], [1, 'outer']]]]) {
    const I = ploskve([[1, out], [2, hole], [3, isl]], mem);
    check(`otok v luknji ostane, luknja okoli njega je prazna (otok v relaciji ${name})`, I.v([50, 50], [42, 50], [58, 50], [10, 50]) === '1001' && I.m2 === '100 9600', I.v([50, 50], [42, 50], [58, 50], [10, 50]) + ', ' + I.m2);
  }
  const D = ploskve([[1, out], [2, hole], [3, box(200, 0, 300, 100)], [4, box(220, 20, 250, 50)]], [[1, 'outer'], [3, 'outer'], [4, 'inner'], [2, 'inner']]);
  check('dva ločena zunanja kroga, vsak s svojo luknjo', D.m2 === '9100 9600' && D.luknje === '11' && D.v([50, 50], [235, 35], [10, 10], [280, 80]) === '0011', [D.m2, D.luknje]);
  const V = ploskve([[1, box(0, 0, 1000, 1000)], [2, box(200, 200, 800, 800)], [3, box(300, 300, 700, 700)], [4, box(400, 400, 600, 600)]], [...OI, [3, 'outer'], [4, 'inner']]);
  check('otok z lastno luknjo: luknja gre k najmanjšemu krogu okoli nje', V.m2 === '120000 640000' && V.luknje === '11' && V.v([100, 500], [250, 500], [350, 500], [500, 500]) === '1010', [V.m2, V.luknje]);
  const E = ploskve([[1, [[0, 0], [50, 0], [100, 0], [100, 100], [0, 100], [0, 0]]], [2, [[50, 0], [60, 20], [50, 40], [40, 20], [50, 0]]]], OI);
  check('luknja, ki se zunanjega kroga dotika v enem vozlišču', E.m2 === '9600' && E.v([50, 20], [10, 50]) === '01', E.m2);
  const E2 = ploskve([[1, [[0, 0], [100, 0], [100, 100], [50, 100], [0, 100], [0, 50], [0, 0]]], [2, [[0, 50], [40, 60], [50, 100], [20, 75], [0, 50]]]], OI);
  check('luknja, ki se ga dotika v dveh vozliščih', E2.m2 === '9125' && E2.v([25, 66], [80, 50], [5, 95]) === '011', E2.m2);
  const S = ploskve([[1, out.slice(0, 3)], [2, out.slice(2).reverse()], [3, hole.slice(0, 3)], [4, hole.slice(2).reverse()]], [[1, 'outer'], [2, 'outer'], [3, 'inner'], [4, 'inner']]);
  check('kroga iz več poti, tudi obrnjenih, dasta isto', S.m2 === '9600' && S.v([50, 50], [10, 50]) === '01', S.m2);
  const N = ploskve([[1, out], [2, hole.slice(0, 3)]], [...OI, [4, 'inner']]);
  check('notranji krog, ki mu v izseku manjka pot, ne naredi luknje (kot prej)', N.m2 === '10000' && N.v([50, 50]) === '1', N.m2);
  const Z = ploskve([[1, out], [2, box(140, 40, 160, 60)]], OI);
  check('notranji krog zunaj vseh zunanjih se ne upošteva', Z.m2 === '10000' && Z.luknje === '0', [Z.m2, Z.luknje]);
  const B = ploskve([[1, out], [2, hole]], [[1, ''], [2, 'inner']], { type: 'boundary', natural: 'water' });
  check('prazna vloga je zunanji krog, tudi pri type=boundary', B.m2 === '9600' && B.v([50, 50], [10, 50]) === '01', B.m2);
  const K = ploskve([[1, out], [2, hole, WATER]], [[1, 'outer']]);
  check('brez notranjih krogov kot prej: zaprta pot je njen seznam vozlišč, relacija njen zunanji krog', K.A.length === 2 && K.A[0] === K.O.ways[1].nds && K.luknje === '00' && K.m2 === '400 10000' && K.A[1].join() === K.O.ways[0].nds.join(), [K.luknje, K.m2]);
  const W = ploskve([[1, out, WATER], [2, hole]], OI);
  check('luknja relacije ne pride na pot, iz katere je njen zunanji krog', W.A[0] === W.O.ways[0].nds && !W.A[0].luknje && W.luknje === '01', W.luknje);

  /* ---- 2. celo orodje: cesta vzdolž z = 0 (3 km), ploskve ob njej; metri od središča izseka ---- */
  const JEZERO = [-400, 100, 0, 420], OTOK = [-300, 180, -100, 340], RIBNIK = [-240, 228, -160, 292], BREZ = [700, -300, 900, -100];
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'uvoz-obroci-')));
  try {
    const pred = path.join(dir, 'tools', 'predogled'), cog = path.join(pred, 'podatki', 'cog'), run = path.join(dir, 'tools', 'proga-uvoz.mjs'), net = path.join(dir, 'brez-omrezja.cjs'), G = geo(10.5, 10.5);
    fs.mkdirSync(cog, { recursive: true }); fs.mkdirSync(path.join(pred, 'podatki', 'osm')); fs.copyFileSync(TOOL, run);
    fs.writeFileSync(net, "globalThis.fetch = (u) => { console.error('OMREŽJE ' + u); process.exit(9); };\n");
    fs.writeFileSync(path.join(pred, 'proge.json'), JSON.stringify({ izmisljena: { bbox: '10.48,10.49,10.52,10.51', key: 'Izmišljena cesta' } }));
    const road = []; for (let x = -1500; x <= 1500; x += 100) road.push([x, 0]);
    const ring = (k, o, i, t) => [k, [[k, 'outer'], [k + 1, 'inner']], { type: 'multipolygon', ...t }, [k, box(...o)], [k + 1, box(...i)]];
    const RELS = [ring(10, JEZERO, OTOK, WATER), ring(20, [300, -80, 400, -20], [330, -65, 370, -35], { amenity: 'parking' }), ring(30, [600, 40, 640, 70], [610, 48, 630, 62], { building: 'yes' })];
    fs.writeFileSync(path.join(pred, 'podatki', 'osm', 'izmisljena.xml'), osm([[1, road, { highway: 'tertiary', name: 'Izmišljena cesta', surface: 'asphalt' }], [2, box(...RIBNIK), WATER], [3, box(...BREZ), WATER], ...RELS.flatMap(r => r.slice(3))], RELS, G.ll));
    const h = new Float32Array(64 * 64).fill(1200);
    tif(path.join(cog, copUrl(10, 10).split('/').pop()), 10, 11, 1, Buffer.from(h.buffer), 32, 3);
    tif(path.join(cog, wcUrl(9, 9).split('/').pop()), 9, 12, 3, Buffer.alloc(64 * 64, 10), 8, 1);   // (10: drevesa)
    const r = spawnSync(process.execPath, ['-r', net, run, 'izmisljena'], { encoding: 'utf8', timeout: 60000 }), js = path.join(pred, 'podatki', 'uvoz', 'izmisljena.json');
    check('uvoz izmišljene proge steče brez omrežja', r.status === 0 && fs.existsSync(js), `izhod ${r.status} ${String(r.stderr || r.error || '').slice(0, 400)}`);
    if (r.status === 0 && fs.existsSync(js)) {
      const U = JSON.parse(fs.readFileSync(js, 'utf8')), L = U.lc, lc = odRLE(L.rle), GS = geo(...U.origin), nazaj = (x, z) => G.xz(...GS.ll(x, z));   // (uvoz meri od startne črte)
      check('raster rabe tal ima vse celice', lc.length === L.nx * L.nz && L.cell === 16, [lc.length, L.nx, L.nz, L.cell]);
      // koliko celic katerega razreda ima središče tam, kjer velja f; v(p, d): v pravokotniku, d metrov od roba (d < 0: do toliko zunaj njega)
      const v = (p, d) => (x, z) => x > p[0] + d && x < p[2] - d && z > p[1] + d && z < p[3] - d;
      const raba = (f) => { const c = {}; lc.forEach((k, i) => { const [x, z] = nazaj(L.x0 + (i % L.nx + 0.5) * 16, L.z0 + (Math.floor(i / L.nx) + 0.5) * 16); if (f(x, z)) c[k] = (c[k] || 0) + 1; }); return c; };
      const samo = (name, k, min, f) => { const c = raba(f); check(name, Object.keys(c).join() === String(k) && c[k] >= min, c); };
      samo('otok v jezeru ostane gozd', 1, 80, (x, z) => v(OTOK, 3)(x, z) && !v(RIBNIK, -3)(x, z));
      samo('jezero okoli otoka je voda', 5, 300, (x, z) => v(JEZERO, 3)(x, z) && !v(OTOK, -3)(x, z));
      samo('ribnik na otoku je voda', 5, 12, v(RIBNIK, 3));
      samo('obala okoli jezera je gozd', 1, 150, (x, z) => v(JEZERO, -40)(x, z) && !v(JEZERO, -3)(x, z));
      samo('jezero brez otoka je v celoti voda', 5, 120, v(BREZ, 3));
      const m2 = U.lakes.map(l => l[0]).sort((a, b) => a - b), cca = (a, b, d) => Math.abs(a - b) <= d, big = U.lakes.find(l => l[0] === m2[m2.length - 1]) || [];
      check('površine jezer so brez otoka (5120, 40.000 in 96.000 m²)', m2.length === 3 && [5120, 40000, 96000].every((a, k) => cca(m2[k], a, a * 0.005)), m2);
      const sh = []; for (let k = 1; k < big.length; k += 2) sh.push(nazaj(big[k], big[k + 1]));
      check('zapis jezera ima samo zunanjo obalo (kot prej)', sh.length === 4 && box(...JEZERO).slice(0, 4).every(p => sh.some(q => cca(p[0], q[0], 0.5) && cca(p[1], q[1], 0.5))), sh.map(p => p.map(Math.round)));
      check('polmer parkirišča je iz površine brez zelenice (39 m, ne 44)', U.pulls.length === 1 && U.pulls[0][2] === 39, U.pulls);
      check('stavba z dvoriščem ostane kot prej (obris 40 x 30 m)', U.bld.length === 1 && cca(U.bld[0][2], 40, 0.3) && cca(U.bld[0][3], 30, 0.3) && U.bld[0][6] === 1, U.bld);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }

  console.log(`\n${good}/${all} checks passed`); process.exit(good === all ? 0 : 1);
})().catch(e => { console.error(e.stack || e); process.exit(1); });
