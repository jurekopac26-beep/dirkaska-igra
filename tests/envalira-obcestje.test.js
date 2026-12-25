// Envalira, Andora: the roadside after OpenStreetMap (js/world-envalira-obcestje.js; data tools/envalira/obcestje.py and
// tools/envalira/osm-obcestje.json, docs/proge/envalira.md). The module's numbers are those of the kept OSM extract (the same projection
// as the track's: origin the start line), its signs stand where OSM's tags change and clear of the ring, it is loaded after the look
// it chains on and before the shared builder, it names nothing but what a road sign shows, and the track's file is not touched by it.
//   node tests/envalira-obcestje.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const ROOT = path.resolve(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const src = read('js/world-envalira-obcestje.js'), osm = JSON.parse(read('tools/envalira/osm-obcestje.json'));
const arr = (k) => { const m = src.match(new RegExp('const ' + k + ' = (\\[.*\\]);')); return m ? JSON.parse(m[1]) : null; };
const TRACK = arr('EVO_TRACK'), HEATH = arr('EVO_HEATH'), SIGNS = arr('EVO_SIGNS');
const LA0 = 42.539048, LO0 = 1.720978, KX = 111320 * Math.cos(LA0 * Math.PI / 180), xz = ([la, lo]) => [(lo - LO0) * KX, -(la - LA0) * 110540];
const way = (id) => osm.ways.find(w => w.id === id);
const same = (flat, nodes) => { const P = nodes.map(xz); return flat.length === P.length * 2 && P.every((p, k) => Math.abs(p[0] - flat[2 * k]) < 0.11 && Math.abs(p[1] - flat[2 * k + 1]) < 0.11); };

check('data: the three lists in the module, the OSM extract with its licence note (ODbL)', !!(TRACK && HEATH && SIGNS) && /ODbL/.test(osm.about) && /OpenStreetMap/.test(osm.about));
if (TRACK && HEATH && SIGNS) {
  const tr = way(250003490), he = way(1313522592);
  check('track: OSM way 250003490 (highway=track), every node within 0.11 m of the module\'s', !!tr && tr.tags.highway === 'track' && same(TRACK, tr.nodes), `${TRACK.length / 2} points`);
  const ring = he && he.nodes.slice(0, he.nodes.length - (String(he.nodes[0]) === String(he.nodes[he.nodes.length - 1]) ? 1 : 0)).map(xz);
  const onRing = (x, z) => ring.some(p => Math.hypot(p[0] - x, p[1] - z) < 0.11);
  let hn = 0; for (let k = 0; k < HEATH.length; k += 2) if (onRing(HEATH[k], HEATH[k + 1])) hn++;
  check('heath: OSM way 1313522592 (natural=heath), every point of the module\'s outline one of its nodes', !!he && he.tags.natural === 'heath' && hn === HEATH.length / 2 && hn >= 20, `${hn} of ${HEATH.length / 2}`);
  // the signs: the kinds OSM's tags give, each at a node of a pass road way of the extract, the way it faces a unit vector
  const roadNodes = osm.ways.filter(w => w.tags.highway && w.tags.highway !== 'track').flatMap(w => w.nodes.map(xz));
  const kinds = SIGNS.map(s => s[4]).sort().join(' '), tags = osm.ways.map(w => w.tags);
  check('signs: 30, 70 and 90, two for the cattle, the curve from each side: 7', kinds === [30, 70, 90, 'cow', 'cow', 'curveL', 'curveR'].sort().join(' '), kinds);
  check('signs: each at a node of the pass road, its direction a unit vector', SIGNS.every(([x, z, dx, dz]) => roadNodes.some(p => Math.hypot(p[0] - x, p[1] - z) < 0.11) && Math.abs(Math.hypot(dx, dz) - 1) < 0.01));
  check('signs: the tags behind them in the extract (maxspeed 30, 70 and 90, hazard animal_crossing and curve)',
    ['30', '90'].every(v => tags.some(t => t.maxspeed === v)) && tags.some(t => t.maxspeed === '70' || t['maxspeed:forward'] === '70') && tags.some(t => /animal_crossing/.test(t.hazard || '')) && tags.some(t => /curve/.test(t.hazard || '')));
  const C = loadCore(), def = C.TRACKS.find(d => d.id === 'envalira'), T = new C.Track(def);
  const ringD = (x, z) => { const i = T.nearestIdx(x, z); return Math.hypot(T.px[i] - x, T.pz[i] - z); };
  const posts = SIGNS.map(([ox, oz, dx, dz, kind]) => { const hw = kind === 30 ? 3.5 : 5.25; return ringD(ox + dx * 8 - dz * (hw + 3), oz + dz * 8 + dx * (hw + 3)); });
  check('signs: every post 20 m or more from the ring\'s middle (out of the cars\' reach), within 80 m of it', posts.every(d => d >= 20 && d <= 80), posts.map(d => d.toFixed(0)).join(' '));
  check('the track\'s file: not frozen, and nothing of the roadside in it (the module only adds to the world)', !def.test && !def.pending && !/obcestje/.test(read('js/tracks/envalira.js')));
}
const ROCK = arr('EVO_ROCK'), G = JSON.parse(read('tools/envalira/envalira.json')).grids.lc;
check('rocks: the middles of 10 m cells of the land cover\'s grid, each once (tools/envalira/skale.py; ESA WorldCover named)', !!ROCK && ROCK.length > 200 && ROCK.length % 2 === 0 && ROCK.every((v, k) => { const c = (v - (k % 2 ? G.z0 : G.x0)) / 10 - 0.5; return c === Math.round(c) && c >= 0 && c < (k % 2 ? 54 : 58); }) && new Set(ROCK.flatMap((v, k) => k % 2 ? [] : [v + ',' + ROCK[k + 1]])).size === ROCK.length / 2 && /ESA WorldCover 2021/.test(src), `${ROCK && ROCK.length / 2} cells`);
const html = read('index.html'), at = (f) => html.indexOf(`<script src="js/${f}"></script>`);
check('index.html: the module after js/world-envalira.js and before js/world-rbring.js, once', at('world-envalira-obcestje.js') > at('world-envalira.js') && at('world-envalira.js') > 0 && at('world-envalira-obcestje.js') < at('world-rbring.js') && html.split('world-envalira-obcestje.js').length === 2);
check('the module: chains on the look\'s extra, physics untouched (no Core, no collision calls), plain colours for the signs (red, white, black: winter leaves them)',
  /const base = LK\.extra;/.test(src) && /base\(ctx\)/.test(src) && !/\bCore\.|CR\.|addBody/.test(src) && /RED = \[0\.8, 0\.07, 0\.1\]/.test(src));
const names = Object.values(osm.ways).flatMap(w => Object.keys(w.tags)).filter(k => /^(name|brand|operator)/.test(k));
check('legal: no names, brands or operators kept from OSM (the road number only), none in the module', names.length === 0 && !/brand|operator|sponsor/i.test(src), names.join(' '));

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
