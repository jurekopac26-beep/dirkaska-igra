// The buildings' data tool (tools/stavbe-osm.mjs; docs/realizem/paket-s.md, »Orodje za podatke stavb«): OpenStreetMap's tags as the options
// of the houses' builder (js/world-stavbe.js, put(o)) and the outlines as frames and wings. Only what the map says becomes an option; what
// it does not say stays unset (the country's kit decides); the tool's copy of the styles' roofs and finishes is the builder's.
//   node tests/stavbe-osm.test.js
'use strict';
const fs = require('fs'), path = require('path'), url = require('url');
const ROOT = path.join(__dirname, '..');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const J = JSON.stringify, near = (a, b, e = 0.02) => Math.abs(a - b) <= e, deg = (a) => a * 180 / Math.PI, rad = (d) => d * Math.PI / 180;
const turn = (P, a, tx = 0, tz = 0) => P.map(([x, z]) => [x * Math.cos(a) - z * Math.sin(a) + tx, x * Math.sin(a) + z * Math.cos(a) + tz]);
const digits = (a) => [a % 3, (a / 3 | 0) % 3, (a / 9 | 0) % 3, (a / 27 | 0) % 3];   // (as put() reads a wing's walls)

(async () => {
  const M = await import(url.pathToFileURL(path.join(ROOT, 'tools', 'stavbe-osm.mjs')).href);
  const src = fs.readFileSync(path.join(ROOT, 'js', 'world-stavbe.js'), 'utf8');

  // ---- the styles: the tool's copy against the builder's table ----
  { const m = src.match(/const STYLES = (\{[\s\S]*?\}) \};/); let S = null; try { S = m && new Function('return ' + m[1] + ' }')(); } catch (e) { S = null; }
    check('the builder\'s STYLES table is found', !!S, m ? '' : 'js/world-stavbe.js has no "const STYLES = {...};"');
    if (S) { const pick = (T) => J(Object.keys(T).sort().map(k => [k, T[k].roof, T[k].roof2 || null, T[k].fin || []]));
      check('the tool\'s styles (roof, second roof, finishes) are the builder\'s', pick(S) === pick(M.STYLES), pick(S) === pick(M.STYLES) ? Object.keys(S).join(', ') : 'tools/stavbe-osm.mjs: STYLES differs from js/world-stavbe.js'); } }
  // ---- the options the tool writes are ones put() reads ----
  { const o = M.stavba([[0, 0], [10, 0], [10, 6], [4, 6], [4, 10], [0, 10]], { building: 'house', 'building:levels': '2', height: '9', 'roof:height': '3', 'roof:shape': 'gabled', 'roof:colour': 'red', 'building:colour': '#eeeeee', 'roof:material': 'slate', 'building:material': 'brick' }, 'north',
      [[[10, 0], [14, 0], [14, 5], [10, 5]]]).o;
    const miss = Object.keys(o).filter(k => !new RegExp('\\bo\\.' + k + '\\b|\\bbase\\.' + k + '\\b').test(src));
    check('every option of the tool is read by the builder', !miss.length, miss.length ? 'not in js/world-stavbe.js: ' + miss.join(', ') : Object.keys(o).join(', ')); }

  // ---- the tags ----
  { const e = M.oznake({ building: 'yes' }, 'north');
    check('a building with no more than building=yes gives no option (the kit decides)', J(e.o) === '{}' && !e.opombe.length, J(e.o));
    const g = M.oznake({ building: 'garage' }, 'north');
    check('a garage: small, one floor by its kind (a default, not a source)', g.o.type === 'small' && g.o.fl === 1 && g.viri.type === 'building=garage' && !g.viri.fl && !!g.privzeto.fl && g.o.hh == null, J(g));
    check('the kinds: shed and carport small, apartments flats, a house a house, a bungalow one floor',
      M.oznake({ building: 'shed' }).o.type === 'small' && M.oznake({ building: 'carport' }).o.type === 'small' && M.oznake({ building: 'apartments' }).o.type === 'flats' && M.oznake({ building: 'detached' }).o.type === 'house' && M.oznake({ building: 'bungalow' }).o.fl === 1 && M.oznake({ building: 'house' }).o.fl == null);
    const h = M.oznake({ building: 'house', 'building:levels': '2', height: '9.5 m', 'roof:height': '3', 'roof:shape': 'hipped', 'roof:colour': '#778899', 'roof:material': 'roof_tiles', 'building:material': 'brick', 'building:colour': 'beige' }, 'north');
    check('a fully tagged house in the north style', h.o.type === 'house' && h.o.fl === 2 && h.o.hh === 6.5 && h.o.shape === 2 && J(h.o.roof) === '[0.467,0.533,0.6]' && J(h.o.wall) === '[0.961,0.961,0.863]' && h.o.roofK === 1 && h.o.fin === 2 && !h.opombe.length && !Object.keys(h.privzeto).length, J(h.o));
    check('every option of a tagged house names its tag', ['type', 'fl', 'hh', 'shape', 'roof', 'wall', 'roofK', 'fin'].every(k => /=/.test(h.viri[k] || '')), J(h.viri));
    check('the roof\'s shape: gabled 1, hipped 2, flat 3, pyramidal 4', ['gabled', 'hipped', 'flat', 'pyramidal'].map(s => M.oznake({ 'roof:shape': s }).o.shape).join() === '1,2,3,4');
    const sk = M.oznake({ building: 'shed', 'roof:shape': 'skillion' });
    check('a roof the builder has not stays unset and is noted', sk.o.shape == null && sk.opombe.some(s => /skillion/.test(s)), J(sk.opombe));
    check('the walls\' height: height − roof:height', M.oznake({ height: '10', 'roof:height': '3.5' }).o.hh === 6.5);
    check('the walls\' height: a flat roof\'s height is the walls\'', M.oznake({ height: '7', 'roof:shape': 'flat' }).o.hh === 7);
    check('the walls\' height: by the floors where the height is not given (× 3 + 1, as the import)', M.oznake({ 'building:levels': '3' }).o.hh === 10 && M.oznake({ 'building:levels': '3' }).o.fl === 3);
    const ho = M.oznake({ height: '8' });
    check('the height alone is taken and noted (it may hold the roof)', ho.o.hh === 8 && ho.opombe.length === 1, J(ho));
    check('no height, no floors: no height (the builder\'s own by the type)', M.oznake({ building: 'house', 'roof:shape': 'gabled' }).o.hh == null);
    check('lengths: metres, a decimal comma, feet and inches', M.metri('7') === 7 && M.metri('7.5 m') === 7.5 && M.metri('7,5') === 7.5 && near(M.metri('23 ft'), 7.01) && near(M.metri("23'6\""), 7.16) && M.metri('high') === null && M.metri('') === null,
      [M.metri('23 ft'), M.metri("23'6\"")].join(', '));
    check('colours: #rgb, #rrggbb, names; an unknown one is none', J(M.barva('#fff')) === '[1,1,1]' && J(M.barva('#804000')) === '[0.502,0.251,0]' && J(M.barva('Dark Grey')) === J(M.barva('darkgrey')) && M.barva('roof-ish') === null && M.barva(undefined) === null);
    const uc = M.oznake({ 'roof:colour': 'roof-ish' });
    check('an unknown colour is noted, not guessed', uc.o.roof == null && uc.opombe.length === 1, J(uc));
    // the roof's kind and the wall's finish go by the style: only what the style's atlas draws
    check('slate: the north style\'s own roof (0), the mountain style\'s second (1), none in the Mediterranean (noted)',
      M.oznake({ 'roof:material': 'slate' }, 'north').o.roofK === 0 && M.oznake({ 'roof:material': 'slate' }, 'gora').o.roofK === 1 && M.oznake({ 'roof:material': 'slate' }, 'med').o.roofK == null && M.oznake({ 'roof:material': 'slate' }, 'med').opombe.length === 1);
    check('thatch only in the Cape style', M.oznake({ 'roof:material': 'thatch' }, 'cape').o.roofK === 1 && M.oznake({ 'roof:material': 'thatch' }, 'north').o.roofK == null);
    check('finishes: plaster 0 everywhere; stone 1 and brick 2 in the north; brick none in the Alps (noted)',
      M.oznake({ 'building:material': 'plaster' }, 'alp').o.fin === 0 && M.oznake({ 'building:material': 'stone' }, 'north').o.fin === 1 && M.oznake({ 'building:material': 'brick' }, 'north').o.fin === 2
      && M.oznake({ 'building:material': 'brick' }, 'alp').o.fin == null && M.oznake({ 'building:material': 'brick' }, 'alp').opombe.length === 1);
    check('wood: timber over plaster in the Alps (1), boards in the log style (2), logs its first (1), none in the north',
      M.oznake({ 'building:material': 'wood' }, 'alp').o.fin === 1 && M.oznake({ 'building:material': 'wood' }, 'les').o.fin === 2 && M.oznake({ 'building:material': 'log' }, 'les').o.fin === 1 && M.oznake({ 'building:material': 'wood' }, 'north').o.fin == null);
    check('the facade\'s material goes before the building\'s', M.oznake({ 'building:material': 'brick', 'building:facade:material': 'stone' }, 'north').o.fin === 1);
    check('an unknown style is the default one (med)', M.oznake({ 'roof:material': 'roof_tiles' }, 'nikjer').o.roofK === 0);
    check('a wall\'s colour without its material is noted (the builder draws plaster)', M.oznake({ 'building:colour': 'white' }, 'north').opombe.length === 1); }

  // ---- the outlines: the walls' main direction and the frame ----
  const RECT = [[0, 0], [12, 0], [12, 7], [0, 7]], LSH = [[0, 0], [10, 0], [10, 6], [4, 6], [4, 10], [0, 10]];
  { let worst = 0; for (const d of [-80, -44, -17, 0, 11.4, 30, 44, 60, 89]) { const a = M.glavnaSmer(turn(RECT, rad(d), 40, -15)); let e = deg(a) - d; e -= Math.round(e / 90) * 90; worst = Math.max(worst, Math.abs(e)); }
    check('the main direction of a turned rectangle (modulo 90°)', worst < 0.01, 'worst ' + worst.toFixed(4) + '°');
    const F = M.okvir(turn(RECT, rad(30), 40, -15), M.glavnaSmer(turn(RECT, rad(30), 40, -15))), c = turn([[6, 3.5]], rad(30), 40, -15)[0];
    check('the frame of a turned rectangle: its centre, sides and angle', near(F[0], c[0]) && near(F[1], c[1]) && near(F[2], 12) && near(F[3], 7) && near(deg(F[4]), 30, 0.01), F.map(v => +v.toFixed(2)).join(', '));
    const F2 = M.okvir(turn(RECT, rad(100)), M.glavnaSmer(turn(RECT, rad(100))));
    check('the frame\'s length is the longer side and its angle within -90°..90°', F2[2] >= F2[3] && near(deg(F2[4]), -80, 0.01), deg(F2[4]).toFixed(2));
    // a house with one slanted corner: the smallest rectangle may lie along the slant; the main direction stays with the walls
    const CUT = turn([[0, 0], [14, 0], [14, 5], [11, 8], [0, 8]], rad(20));
    check('a slanted corner does not turn the house', near(deg(M.glavnaSmer(CUT)), 20, 0.05), deg(M.glavnaSmer(CUT)).toFixed(2) + '°');
    // walls a few degrees askew of each other (a hand-drawn outline): the direction lies between them, by their length
    const SKEW = [[0, 0], [10, 0.35], [9.8, 6.3], [0, 6]], g = deg(M.glavnaSmer(SKEW));
    check('walls a little askew: a direction between them', g > 0 && g < 2.5, g.toFixed(2) + '°');
    check('the share of walls along the axes: a rectangle all, a triangle not', M.pravokotnost(RECT, 0) === 1 && M.pravokotnost([[0, 0], [10, 0], [5, 8]], 0) < 0.5);
    check('an outline\'s area', near(M.ploscina(LSH), 76) && near(M.ploscina(turn(LSH, 1)), 76)); }

  // ---- the outlines: the cut into rectangles and the wings ----
  { const r = M.razrez(RECT);
    check('a rectangle: one piece, no wings', r.wings === null && r.deli.length === 1 && near(r.pokritost, 1), r.razlog);
    const l = M.razrez(turn(LSH, rad(-25), 100, 50)), w = l.wings;
    check('an L: two wings that cover it, the larger first', !!w && w.length === 2 && near(l.pokritost, 1) && w[0][2] * w[0][3] > w[1][2] * w[1][3] && near(w[0][2] * w[0][3] + w[1][2] * w[1][3], 76, 0.1), J(w));
    if (w) { const d0 = digits(w[0][4]), d1 = digits(w[1][4]);
      check('an L: each wing has one wall against the other, on facing sides', d0.filter(v => v === 2).length === 1 && d1.filter(v => v === 2).length === 1 && (d0.indexOf(2) ^ 1) === d1.indexOf(2), d0.join('') + ' ' + d1.join(''));
      check('an L: no wall against a neighbour (1) without a neighbour', !d0.includes(1) && !d1.includes(1));
      // the wings back in the world: every corner of the outline lies on a wing's edge, every wing's centre inside the outline
      const F = l.okvir, c = Math.cos(F[4]), s = Math.sin(F[4]), W = turn(LSH, rad(-25), 100, 50), loc = W.map(([x, z]) => [(x - F[0]) * c + (z - F[1]) * s, -(x - F[0]) * s + (z - F[1]) * c]);
      const onEdge = (p) => w.some(v => Math.abs(p[0] - v[0]) <= v[2] / 2 + 0.02 && Math.abs(p[1] - v[1]) <= v[3] / 2 + 0.02 && (near(Math.abs(p[0] - v[0]), v[2] / 2, 0.03) || near(Math.abs(p[1] - v[1]), v[3] / 2, 0.03)));
      check('an L: the wings stand in the outline\'s own frame (every corner on a wing\'s edge)', loc.every(onEdge), J(loc.map(p => p.map(v => +v.toFixed(2))))); }
    // a T: a long bar and a stem that runs into its side with its gable end; the stem's roof runs on under the bar's
    const T = [[0, 0], [16, 0], [16, 6], [10, 6], [10, 13], [6, 13], [6, 6], [0, 6]], t = M.razrez(T), tw = t.wings;
    check('a T: two wings', !!tw && tw.length === 2 && near(t.pokritost, 1), J(tw));
    if (tw) { const stem = tw[1], k = digits(stem[4]).indexOf(2), ext = stem.slice(5);
      check('a T: the stem\'s roof runs on behind its wall against the bar (half its span), nowhere else', k >= 0 && near(ext[k], 2) && ext.filter(v => v).length === 1, J(stem));
      check('a T: the bar\'s roof does not run on', tw[0].slice(5).every(v => v === 0), J(tw[0])); }
    // two pieces end to end (a lower part behind the gable): no roof runs on
    const END = [[0, 0], [10, 0], [10, 1], [15, 1], [15, 5], [10, 5], [10, 6], [0, 6]], e = M.razrez(END);
    check('end to end: two wings, no roof runs on', !!e.wings && e.wings.length === 2 && e.wings.every(v => v.slice(5).every(x => x === 0)), J(e.wings));
    const U = [[0, 0], [14, 0], [14, 10], [10, 10], [10, 5], [4, 5], [4, 10], [0, 10]], u = M.razrez(U);
    check('a U: three wings', !!u.wings && u.wings.length === 3 && near(u.pokritost, 1), J(u.wings));
    // a house with a small step in a wall (a chimney, a porch's corner): the step is no wing
    const STEP = [[0, 0], [12, 0], [12, 8], [7, 8], [7, 8.9], [6, 8.9], [6, 8], [0, 8]], st = M.razrez(STEP);
    check('a small step in a wall is left out: one piece', st.wings === null && st.deli.length === 1 && st.pokritost > 0.95, st.razlog + ', ' + st.pokritost);
    // corners a few centimetres off the walls' lines (the map's drawing) are one line
    const NOISY = [[0, 0.05], [10.1, 0], [10, 6.1], [4.05, 6], [4, 10], [0.1, 9.95]], ny = M.razrez(NOISY);
    check('corners a little off the lines: still two wings', !!ny.wings && ny.wings.length === 2 && ny.pokritost > 0.95 && ny.pokritost < 1.05, ny.razlog + ', ' + ny.pokritost);
    // a comb of five teeth: more than four pieces
    const COMB = [[0, 0], [22, 0], [22, 8], [20, 8], [20, 3], [18, 3], [18, 8], [15, 8], [15, 3], [13, 3], [13, 8], [10, 8], [10, 3], [8, 3], [8, 8], [5, 8], [5, 3], [3, 3], [3, 8], [0, 8]], cb = M.razrez(COMB);
    check('more than four pieces: no wings (one rectangle, with the reason)', cb.wings === null && /4/.test(cb.razlog), cb.razlog);
    const TRI = M.razrez([[0, 0], [10, 0], [5, 8]]), HEX = M.razrez([[4, 0], [8, 0], [10, 3.5], [8, 7], [4, 7], [2, 3.5]]);
    check('an outline without right angles: no wings, the frame only', TRI.wings === null && HEX.wings === null && HEX.okvir.length === 5, TRI.razlog + '; ' + HEX.razlog);
    check('at most four wings ever, the walls\' number within base 3', [RECT, LSH, T, END, U, STEP, NOISY, COMB].every(P => { const x = M.razrez(P).wings; return !x || (x.length <= 4 && x.every(v => v.length === 9 && v[4] >= 0 && v[4] < 81 && v[2] > 0 && v[3] > 0)); })); }

  // ---- the shared wall, the neighbours, the annexe's direction ----
  { const A = [[0, 0], [10, 0], [10, 6], [0, 6]], B = [[10, 1], [14, 1], [14, 5], [10, 5]], FAR = [[30, 0], [34, 0], [34, 4], [30, 4]];
    const s = M.stik(B, A);
    check('two outlines with a shared wall: its length and direction', !!s && near(s.len, 4) && near(Math.abs(deg(s.ang)), 90, 0.01), J(s));
    check('outlines apart share no wall', M.stik(FAR, A) === null && M.stik(A, FAR) === null);
    check('a neighbour against the +x wall', J(M.sosedi(M.okvir(A, 0), [B, FAR])) === '[0,1,0,0]' && M.sosedi(M.okvir(A, 0), [FAR]) === null, J(M.sosedi(M.okvir(A, 0), [B, FAR])));
    const a = rad(35), At = turn(A, a, 20, 20), Bt = turn(B, a, 20, 20);
    check('the same, turned', J(M.sosedi(M.okvir(At, M.glavnaSmer(At)), [Bt])) === '[0,1,0,0]', J(M.sosedi(M.okvir(At, M.glavnaSmer(At)), [Bt])));
    // the larger house's outline has a slanted corner: the smallest rectangle turns with it; the annexe's shared wall and the house's
    // main direction keep the true direction (docs/realizem/paket-s.md: the annexes of two houses of Spa stood 11° and 14° askew)
    const BIG = turn([[0, 0], [14, 0], [14, 5], [11, 8], [0, 8]], a, 20, 20), ANN = turn([[-4, 2], [0, 2], [0, 6], [-4, 6]], a, 20, 20), sw = M.stik(ANN, BIG);
    let d = deg(M.glavnaSmer(BIG)) - deg(sw ? sw.ang : 0); d -= Math.round(d / 90) * 90;
    check('an annexe: the shared wall runs along the larger house\'s main direction', !!sw && near(sw.len, 4) && Math.abs(d) < 0.05, sw ? d.toFixed(3) + '°' : 'no shared wall');
    const S = M.stavba(At, { building: 'house' }, 'north', [Bt]), S2 = M.stavba(turn(LSH, a), { building: 'yes' }, 'north', [turn([[10, 0], [13, 0], [13, 6], [10, 6]], a)]);
    check('a building\'s options: the frame as a row of def.bld, the type, the neighbour', near(S.o.L, 10) && near(S.o.W, 6) && near(deg(S.o.ang), 35, 0.01) && S.o.type === 'house' && J(S.o.att) === '[0,1,0,0]' && !S.o.wings, J(S.o));
    check('a house of wings with a neighbour: the neighbour in the wing\'s own walls', !!S2.o.wings && !S2.o.att && S2.o.wings.some(w => digits(w[4]).includes(1)) && S2.o.wings.every(w => digits(w[4]).filter(v => v === 2).length === 1), J(S2.o.wings)); }

  // ---- the multipolygon relations: a house round a yard (the outer ring its outline, the inner rings its yards) ----
  { // the map's nodes on a 1 m grid: the id 'x_z' is the point [x, z]
    const pt = (id) => id.split('_').map(Number), tocke = (ids) => ids.map(pt), way = (id, s, tags = {}) => [id, { id, nds: s.split(' '), tags }];
    const rel = (id, tags, mem) => ({ id, tags, members: mem.split(' ').map(m => { const [role, ref] = m.split(':'); return { type: 'way', role, ref }; }) });
    const W = new Map([way('a', '0_0 20_0 20_16'), way('b', '0_0 0_16 20_16'),                       // (the outline in two open ways, the second against the first's direction)
      way('c', '6_5 14_5 14_11 6_11 6_5'), way('d', '40_0 50_0 50_8 40_8 40_0', { building: 'house', 'building:levels': '2' }),
      way('e', '43_2 47_2 47_6 43_6 43_2'), way('f', '60_0 70_0 70_8'), way('g', '100_0 110_0 110_8 100_8 100_0', { building: 'yes' }), way('h', '0_40 9_40 9_49 0_49 0_40')]);
    const O = M.obroci(rel('1', { type: 'multipolygon', building: 'yes' }, 'outer:a outer:b inner:c'), W);
    check('a relation\'s rings: the outer chained from two ways, the inner a closed way', O.zunanji.length === 1 && O.zunanji[0].length === 5 && O.zunanji[0][0] === O.zunanji[0][4] && O.notranji.length === 1 && !O.manjka && !O.odprti, J(O));
    const O2 = M.obroci(rel('2', { type: 'multipolygon' }, 'outer:a outer:zz inner:c'), W), O3 = M.obroci(rel('3', { type: 'multipolygon' }, ':f inner:c'), W);
    check('a member way the extract has not, a ring that does not close: counted, no ring', O2.manjka === 1 && O2.odprti === 1 && !O2.zunanji.length && O3.odprti === 1 && !O3.zunanji.length && O3.notranji.length === 1, J([O2, O3]));
    const R = M.stavbeRelacij([rel('1', { type: 'multipolygon', building: 'yes', 'roof:shape': 'hipped' }, 'outer:a outer:b inner:c'),
      rel('4', { type: 'multipolygon', building: 'apartments' }, 'outer:d inner:e'),                 // (the outer ring a building way of its own: the same house)
      rel('5', { type: 'multipolygon' }, 'outer:g'),                                                 // (the old way of writing: the tags on the outer way)
      rel('6', { type: 'multipolygon', landuse: 'forest' }, 'outer:h'), rel('7', { type: 'route', building: 'yes' }, 'outer:h'),
      rel('8', { type: 'multipolygon', building: 'yes' }, 'outer:f'), rel('9', { type: 'multipolygon', building: 'yes' }, 'outer:a outer:b inner:nn'),
      rel('10', { type: 'multipolygon', building: 'no' }, 'outer:h')], W, tocke), by = (id) => R.stavbe.filter(b => b.osm === 'relation/' + id);
    check('the relations\' buildings: only multipolygons with building=*, one per outer ring', J(R.stavbe.map(b => b.osm)) === '["relation/1","relation/4","relation/5"]', J(R.stavbe.map(b => b.osm)));
    check('an incomplete relation is not read, it is named', J(R.nepopolne) === '["relation/8","relation/9"]', J(R.nepopolne));
    const b1 = by('1')[0], b4 = by('4')[0], b5 = by('5')[0];
    check('a house round a yard: the outline without the repeated point, the yard, the relation\'s tags', b1.P.length === 4 && near(M.ploscina(b1.P), 320) && b1.luknje.length === 1 && near(M.ploscina(b1.luknje[0]), 48) && b1.pot === null && b1.tags['roof:shape'] === 'hipped', J(b1));
    check('the outer ring a closed way: its id (the house is one, not two)', b4.pot === 'd' && b4.luknje.length === 1 && b4.tags.building === 'apartments', J([b4.pot, b4.tags]));
    check('a relation with type only: its outer way\'s tags, with a note', b5.tags.building === 'yes' && b5.pot === 'g' && !b5.luknje.length && b5.opombe.length === 1, J(b5.opombe));
    const two = M.stavbeRelacij([rel('11', { type: 'multipolygon', building: 'yes' }, 'outer:h outer:d inner:e')], W, tocke).stavbe;
    check('two outer rings: two buildings, the yard in the one it lies in', two.length === 2 && two[0].luknje.length === 0 && two[1].luknje.length === 1 && two[0].pot === 'h' && two[1].pot === 'd', J(two.map(b => [b.pot, b.luknje.length])));
    const stray = M.stavbeRelacij([rel('12', { type: 'multipolygon', building: 'yes' }, 'outer:h inner:e')], W, tocke).stavbe;
    check('an inner ring outside the outline: not a yard, noted', stray.length === 1 && !stray[0].luknje.length && /zunaj/.test(stray[0].opombe.join()), J(stray[0].opombe));
    check('a node the extract has not: the relation is not read', J(M.stavbeRelacij([rel('1', { type: 'multipolygon', building: 'yes' }, 'outer:a outer:b inner:c')], W, () => null)) === '{"stavbe":[],"nepopolne":["relation/1"]}');

    // the yard cut out of the outline: the wings round it
    const P = b1.P, H = b1.luknje[0], X = M.razrez(P, { luknje: [H] }), X0 = M.razrez(P);
    const inW = (x, z, w) => Math.abs(x - w[0]) < w[2] / 2 && Math.abs(z - w[1]) < w[3] / 2, sum = (ws) => ws.reduce((a, w) => a + w[2] * w[3], 0);
    check('without the yard the outline is one rectangle', X0.wings === null && near(X0.pokritost, 1));
    check('a house round a yard: four wings, their area the outline\'s less the yard', !!X.wings && X.wings.length === 4 && near(sum(X.wings), 272, 0.1) && near(X.pokritost, 1), J(X.wings));
    check('no wing over the yard, a wing over every side of it', !!X.wings && !X.wings.some(w => inW(0, 0, w)) && [[-8.5, 0], [8.5, 0], [0, -6.5], [0, 6.5]].every(([x, z]) => X.wings.filter(w => inW(x, z, w)).length === 1), J(X.wings));
    check('the wings of a yard stand against one another (each has a wall of 2), the walls to the yard are plain', !!X.wings && X.wings.every(w => digits(w[4]).includes(2) && digits(w[4]).includes(0)), X.wings ? J(X.wings.map(w => digits(w[4]))) : '');
    const a = rad(35), Xt = M.razrez(turn(P, a, 50, 30), { luknje: [turn(H, a, 50, 30)] });
    check('the same, turned and moved', !!Xt.wings && Xt.wings.length === 4 && near(sum(Xt.wings), 272, 0.1) && near(deg(Xt.okvir[4]), 35, 0.01), J(Xt.wings));
    const S = M.stavba(P, b1.tags, 'north', [], [H]), S0 = M.stavba(P, b1.tags, 'north');
    check('a building\'s row: the yard counted, the wings in the options', S.dvorisca === 1 && !!S.o.wings && S.o.wings.length === 4 && S.o.shape === 2 && S0.dvorisca === 0 && !S0.o.wings, J([S.dvorisca, S.razlog, S0.razlog]));
    // an L-shaped house with a yard in its corner: more pieces than the builder's wings
    const L2 = [[0, 0], [30, 0], [30, 12], [12, 12], [12, 30], [0, 30]], HL = [[3, 3], [9, 3], [9, 9], [3, 9]], SL = M.stavba(L2, { building: 'yes' }, 'north', [], [HL]);
    check('a yard the wings cannot leave open: one rectangle, said in the notes', !SL.o.wings && SL.dvorisca === 1 && SL.opombe.some(t => /dvorišče/.test(t)), SL.razlog + ' | ' + SL.opombe.join('; '));
    const TRI = [[8, 5], [12, 5], [10, 11]], ST = M.razrez(P, { luknje: [TRI] });
    check('the share of walls in the axes counts the yard\'s walls too', M.pravokotnost([P, TRI], 0) < M.pravokotnost(P, 0) && near(M.pravokotnost(P, 0), 1), M.pravokotnost([P, TRI], 0).toFixed(3) + '; ' + ST.razlog); }

  console.log(`\n${n - bad}/${n} checks`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
