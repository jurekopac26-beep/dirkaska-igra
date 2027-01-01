// @run with ^(js/garaza-motor/|js/kit/|tests/lib/garaza-motor\.js$|js/garage3d\.js$|garaza\.html$)
/* Motorji pod haubo (docs/motorji.md), brez brskalnika.
     node tests/garaza-motor.test.js            vsa vozila
     node tests/garaza-motor.test.js <id> …     samo našteta; izpiše lego in velikost vsakega dela
   Za vsako vozilo z motorjem: pri zaprti haubi noben del ne sega iz odprtine v karoseriji, vsi deli s klikom so tu (dve vzmeti),
   vidni in dovolj veliki, brez opozoril, v meji oglišč; motorni prostor je kot v pravem avtu (stene in dno, nič nad robom blatnikov
   in maske, noben del ne lebdi, hladilnik stoji za masko). Vozilo z datoteko null ima samodejni motor in izpolni ista merila. Za vsa skupaj: seznam je popoln, vsaka datoteka je samo za svoje vozilo,
   in tudi samodejna postavitev (M.samodejno) v nobenem vozilu ne sega iz karoserije. */
'use strict';
const fs = require('fs'), path = require('path'), L = require('./lib/garaza-motor.js'), Z = L.nalozi();
const izbrani = process.argv.slice(2).filter(a => a[0] !== '-'), vsa = !izbrani.length, MEJA = 45000;
let ok = 0, slabo = 0; const check = (n, v, d) => { if (v) ok++; else slabo++; if (!v || !vsa) console.log((v ? 'OK   ' : 'FAIL ') + n + (d ? ' — ' + d : '')); };
const VSI = ['filter_zraka', 'turbo', 'cip', 'akumulator', 'vzmeti'], EV = ['cip', 'akumulator', 'vzmeti'];
const mapa = path.join(__dirname, '..', 'js', 'garaza-motor');

if (vsa) {
  const modeli = Z.C.MODELS.map(m => m.id), S = Z.seznam, dat = fs.readdirSync(mapa).filter(f => /\.js$/.test(f) && f !== 'osnova.js' && f !== 'seznam.js').map(f => f.slice(0, -3));
  check('seznam ima vsa vozila igre, vsako enkrat', modeli.every(i => S.includes(i)) && new Set(S).size === S.length && S.length === modeli.length, S.length + ' od ' + modeli.length);
  check('vsako vozilo s seznama ima svojo datoteko in nobena ni odveč', S.every(i => dat.includes(i)) && dat.every(i => S.includes(i)), dat.filter(i => !S.includes(i)).join(' '));
  for (const i of dat) { const m = fs.readFileSync(path.join(mapa, i + '.js'), 'utf8').match(/GarazaMotorji\b[^[\n]*\['([a-z0-9]+)'\]/g) || []; check(i + ': datoteka nastavi samo svoje vozilo', m.length === 1 && m[0].includes("'" + i + "'"), m.join(' ')); }
}
let svojih = 0, brez = [];
for (const id of vsa ? Z.seznam : izbrani) {
  if (!Z.seznam.includes(id)) { check(id + ': na seznamu', false); continue; }
  const v = Z.vozilo(id), nacrt = Z.nacrt(id);
  if (!v) { brez.push(id); check(id + ': brez izmerljive odprtine pod haubo, zato ostane null', !nacrt); continue; }
  const el = v.M.sndP && v.M.sndP.kind === 'ev' ? EV : VSI, odp = Z.GM.odprtina(v);
  if (vsa && nacrt) { const r = Z.GM.sestavi(Z.THREE, Object.assign({}, v, { odp, nacrt: (M) => M.samodejno() })), q = r && Z.GM.pregled(Z.THREE, r, []); const n = q ? q.napake.filter(n => /zunaj odprtine/.test(n)) : []; check(id + ': samodejna postavitev ne sega iz karoserije', !n.length, n.join('; ')); }
  if (nacrt) svojih++; else if (!vsa) console.log('     datoteka je še prazna (null): samodejni motor');
  const r = Z.GM.sestavi(Z.THREE, Object.assign({}, v, { odp, nacrt }));
  if (!r) { check(id + ': motor je sestavljen', false); continue; }
  const q = Z.GM.pregled(Z.THREE, r, el), ven = q.napake.filter(n => /zunaj odprtine/.test(n)), drugo = q.napake.filter(n => !/zunaj odprtine/.test(n));
  check(id + ': pri zaprti haubi noben del ne sega iz karoserije', !ven.length, ven.join('; '));
  check(id + ': vsi deli s klikom so tu, vidni in dovolj veliki', !drugo.length, drugo.join('; '));
  const pr = L.prostor(Z, v, r); check(id + ': motorni prostor je kot v pravem avtu', !pr.length, pr.join('; '));
  check(id + ': dve vzmeti', r.deli.filter(d => d.el === 'vzmeti').length === 2);
  check(id + ': motor je narisan', r.deli.some(d => d.ime === 'motor' && d.s >= 0.6), (r.deli.find(d => d.ime === 'motor') || { s: 'ni ga' }).s + '');
  check(id + ': brez opozoril', !r.opozorila.length, r.opozorila.join('; '));
  check(id + ': največ ' + MEJA + ' oglišč', q.oglisc <= MEJA, q.oglisc + '');
  if (!vsa) { console.log('     odprtina x ' + r.odp.x0.toFixed(2) + ' … ' + r.odp.x1.toFixed(2) + ', pol širine ' + r.odp.hw.toFixed(2)); for (const d of r.deli) console.log('     ' + d.ime.padEnd(16) + 'x ' + d.x.toFixed(2).padStart(5) + '  z ' + d.z.toFixed(2).padStart(5) + '  vrh ' + d.vrh.toFixed(2) + '  velikost ×' + d.s + (d.el ? '  viden ' + Math.round((d.viden == null ? 1 : d.viden) * 100) + ' %' : '')); }
}
if (vsa) console.log('vozil z lastnim motorjem ' + svojih + ', brez odprtine pod haubo: ' + brez.join(' '));
console.log((slabo ? 'FAIL: ' + slabo + ' od ' : '') + (ok + slabo) + (slabo ? '' : '/' + ok + ' ok')); process.exit(slabo ? 1 : 0);
