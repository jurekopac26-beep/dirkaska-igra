// Snov ograj kot podatek v Track (Trki C1, #1627): js/data/ograje.js (ustvari tools/trki/barkind.mjs iz world.barKind) pove, kaj stoji na
// črti ograje na vsakem vzorcu in strani; jedro to hrani v Track.ogl / ogr in odgovarja s Track.snov(q, stran). Odziva po snovi še ni
// (seja c2): tu preverjamo samo podatke. Da je datoteka enaka svetu proge, preveri brskalnik (tests/browser/ograje.test.mjs).
//   node tests/ograje.test.js
const { coreSource } = require('./lib/core.js');
// jedro skupaj s podatki, ki jih je prebralo (isti predmet: test ga sme za en primer pokvariti in progo zgraditi znova)
const nalozi = () => new Function('module', 'exports', 'require', coreSource() + '\n;return { C: Core, D: OGRAJE_DATA };')({ exports: {} }, {}, require);
const { C, D } = nalozi();

const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
const def = (id) => C.TRACKS.find(d => d.id === id);

// ---- oblika podatkov
check('snovi: pet imen po številih world.barKind (0 jeklo, 1 beton, 2 gume, 3 bale, 4 les)', JSON.stringify(D.snovi) === JSON.stringify(['jeklo', 'beton', 'gume', 'bale', 'les']), JSON.stringify(D.snovi));
check('kot: bale kot gume, les kot jeklo (OCENA, odprta odločitev 4), drugo samo svoje', JSON.stringify(D.kot) === '[0,1,2,2,0]', JSON.stringify(D.kot));
check('privzeto: beton (1)', D.privzeto === 1);
const ids = Object.keys(D.proge || {});
check('podatki za vsaj 20 prog', ids.length >= 20, `${ids.length} prog`);
{ const tuje = ids.filter(id => !def(id)), zamrz = ids.filter(id => def(id) && (def(id).test || def(id).pending));
  check('vsak vnos je proga igre', !tuje.length, tuje.join(', '));
  check('nobena zamrznjena proga nima vnosa (brez podatka = beton, kot doslej)', !zamrz.length, zamrz.join(', ')); }

// ---- vsak vnos: odseki veljavni in v jedru razviti natanko tako, kot so zapisani
const KINDS = [-1, 0, 2, 3, 4], vsota = {};
{ const slabN = [], slabO = [], slabT = [];
  for (const id of ids) { const d = def(id); if (!d) continue;
    const P = D.proge[id], T = new C.Track(d), N = T.N;
    if (P.n !== N || !T.ogl || !T.ogr) { slabN.push(`${id} (n ${P.n}, Track.N ${N})`); continue; }
    const L = new Int8Array(N).fill(1), R = new Int8Array(N).fill(1), zadnji = { '-1': null, 1: null }; let ok = Array.isArray(P.o);
    for (const o of ok ? P.o : []) {
      const [od, dk, stran, snov] = o, z = zadnji[stran];
      // odseki ene strani po vrsti, brez prekrivanja; sosednja odseka iste snovi bi bila en odsek
      if (o.length !== 4 || !Number.isInteger(od) || !Number.isInteger(dk) || od < 0 || dk < od || dk >= N || (stran !== -1 && stran !== 1) || !KINDS.includes(snov) || (z && (od <= z[1] || (od === z[1] + 1 && snov === z[3])))) { ok = false; break; }
      zadnji[stran] = o; (stran > 0 ? R : L).fill(snov, od, dk + 1); vsota[snov] = (vsota[snov] || 0) + dk - od + 1; }
    if (!ok) { slabO.push(id); continue; }
    let razl = 0; for (let i = 0; i < N; i++) if (T.ogl[i] !== L[i] || T.ogr[i] !== R[i]) razl++;
    if (razl) slabT.push(`${id} (${razl})`); }
  check('vsak vnos je izmerjen pri številu vzorcev svoje proge (n = Track.N), Track ga je sprejel', !slabN.length, slabN.length ? slabN.join(', ') + ': node tools/trki/barkind.mjs --zapisi <id>' : `${ids.length} prog`);
  check('odseki [od, do, stran, snov]: v mejah proge, po vrsti, brez prekrivanja, snov -1, 0, 2, 3 ali 4', !slabO.length, slabO.join(', '));
  check('Track.ogl / ogr: vsak vzorec, kot pove datoteka (brez odseka beton)', !slabT.length, slabT.join(', '));
  check('v podatkih so jeklo, gume in mesta brez ograje', vsota[0] > 0 && vsota[2] > 0 && vsota[-1] > 0, JSON.stringify(vsota)); }

// ---- Track.snov: stran (desno je q.d > 0, kot br), bližnji vzorec, -1 in stranska cesta kot beton
{ const id = ids.find(i => def(i) && D.proge[i].o.some(o => o[3] === 2) && D.proge[i].o.some(o => o[3] === 0)), T = id && new C.Track(def(id));
  check('proga z gumami in jeklom za preizkus Track.snov', !!T, id || '');
  if (T) { const N = T.N, q = {}; let n = 0, bad = 0, stran = 0, nic = 0;
    for (let i = 0; i < N; i += 3) for (const sd of [-1, 1]) {
      const o = (sd > 0 ? T.br[i] : T.bl[i]) - 0.5, x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o;
      T.queryRoute(x, z, i, q); if (q.d * sd <= 0) { stran++; continue; }
      const j = q.t < 0.5 ? q.a : (q.a + 1) % N, raw = (sd > 0 ? T.ogr : T.ogl)[j], want = raw < 0 ? 1 : raw; n++;
      if (raw < 0) nic++;
      if (T.snov(q, sd) !== want || Math.abs(((j - i + N + N / 2) % N) - N / 2) > 1) bad++; }
    check(`${id}: Track.snov ob levi in desni ograji = podatek bližnjega vzorca na tej strani`, n > N / 2 && !bad && !stran, `${n} točk, ${bad} napačnih, ${stran} na napačni strani`);
    check(`${id}: kjer na črti ne stoji nič (-1), Track.snov odgovori beton`, nic > 0, `${nic} točk`);
    const i2 = D.proge[id].o.find(o => o[3] === 2), i0 = i2 && (i2[0] + i2[1]) >> 1, qq = { a: i0, t: 0, k: -1 }, dr = i2 && (i2[2] > 0 ? T.ogl : T.ogr)[i0], druga = dr < 0 ? 1 : dr;
    check(`${id}: gume na vzorcu ${i0}, na drugi strani po svojem podatku, v stranski cesti (q.k >= 0) beton`, i2 && T.snov(qq, i2[2]) === 2 && T.snov(qq, -i2[2]) === druga && T.snov({ a: i0, t: 0, k: 0 }, i2[2]) === 1);
    const e = { a: N - 1, t: 0.9, k: -1 };
    check(`${id}: zadnji vzorec sega čez začetek kroga (ali ostane v mejah odprte ceste)`, [0, 1, 2, 3, 4].includes(T.snov(e, 1)) && [0, 1, 2, 3, 4].includes(T.snov(e, -1))); } }

// ---- brez podatka: beton (zamrznjeni progi Jezero in Toskana, proga po meri brez id, vnos z drugim številom vzorcev)
for (const id of ['jezero', 'toskana']) { const d = def(id), T = d && new C.Track(d), q = T && T.query(T.px[5] + T.nx[5] * 3, T.pz[5] + T.nz[5] * 3, 5, {});
  check(`${id} (zamrznjena, brez vnosa): Track.ogl / ogr prazna, Track.snov beton na obeh straneh`, T && !Object.prototype.hasOwnProperty.call(D.proge, id) && T.ogl === null && T.ogr === null && T.snov(q, 1) === 1 && T.snov(q, -1) === 1); }
{ const d = Object.assign({}, def('jezero')); delete d.id; const T = new C.Track(d);
  check('proga brez id: brez podatka, beton', T.ogl === null && T.snov({ a: 0, t: 0, k: -1 }, 1) === 1);
  const X = Object.assign({}, def('jezero'), { id: 'constructor' }), TX = new C.Track(X);
  check('proga z id, ki ga podatki nimajo kot svoj ključ: brez podatka', TX.ogl === null && TX.ogr === null); }
{ const F = nalozi(), id = ids[0]; F.D.proge[id].n += 1; const T = new F.C.Track(F.C.TRACKS.find(d => d.id === id));
  check(`${id} z vnosom, izmerjenim pri drugem številu vzorcev: vnos ne velja, vsa proga beton`, T.ogl === null && T.ogr === null && T.snov({ a: 3, t: 0, k: -1 }, 1) === 1 && T.snov({ a: 3, t: 0, k: -1 }, -1) === 1); }

const failed = checks.filter(c => !c).length;
console.log(failed ? `\n${failed} od ${checks.length} preverjanj NI uspelo` : `\nvseh ${checks.length} preverjanj je uspelo`);
process.exit(failed ? 1 : 0);
