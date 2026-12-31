// Odstotki na nalagalnem zaslonu (js/nalaganje.js, K1844): samo računanje, brez strani. Številka raste samo z opravljenim delom, nikoli ne gre
// nazaj, 100 pokaže šele ob koncu; gradnja, daljša od pričakovane, se ne ustavi in ne preskoči svojega deleža. V brskalniku: browser/nalaganje-odstotki.
//   node tests/nalaganje-odstotki.test.js
// @run 2 s
// @run with ^js/nalaganje\.js$
'use strict';
const N = require('../js/nalaganje.js');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const DELI = [['podatki', 300], ['svet', 2000], ['sencila', 200], ['tla', 300], ['dirka', 200]];
const raste = (L) => L.every((v, i) => !i || v >= L[i - 1]);
// nalaganje, ki je k-krat počasnejše od pričakovanega: p po vsakem koraku
const teci = (k, od) => { const P = N.nacrt(DELI, od), L = [P.p]; L.push(P.konec('podatki')); for (let i = 0; i < 40; i++) L.push(P.delo('svet', 50 * k)); const svet = P.p; L.push(P.konec('svet'), P.delo('sencila', 200 * k), P.konec('sencila'));
  for (let i = 0; i < 20; i++) L.push(P.delo('tla', 15 * k)); L.push(P.konec('tla'), P.delo('dirka', 200 * k), P.konec('dirka')); return { L, svet }; };

for (const k of [0.1, 1, 3, 30]) { const { L, svet } = teci(k, 0);
  check(`${k}-kratni čas: raste, nikoli nazaj, na koncu 1`, raste(L) && L[0] === 0 && Math.abs(L[L.length - 1] - 1) < 1e-9, L.map(v => v.toFixed(2)).join(' ').slice(0, 90));
  check(`${k}-kratni čas: svet ostane v svojem deležu`, svet < 2300 / 3000 && (k < 1 || svet > 0.55), svet.toFixed(3)); }
{ const { L } = teci(1, 0); check('pričakovani čas: polovica sveta je blizu polovice njegovega deleža', Math.abs(L[21] - (300 + 1000) / 3000) < 0.01, L[21].toFixed(3)); }
{ let p = 0, ok = true; for (let x = 0; x < 50; x += 0.05) { const v = N.mehko(x); if (v < p || v >= 1 || x > 0.8 && v === p) ok = false; p = v; } check('počasna gradnja: vsak korak še premakne številko, do konca deleža ne pride', ok, p.toFixed(3)); }
{ const { L } = teci(1, 0.6); check('nadaljevanje prejšnjega nalaganja: začne pri njegovi številki', L[0] === 0.6 && raste(L) && Math.abs(L[L.length - 1] - 1) < 1e-9, L[0] + ' … ' + L[L.length - 1]); }
{ const P = N.nacrt(DELI), L = [P.konec('podatki')]; for (let i = 0; i < 20; i++) L.push(P.delo('svet', 50)); const p = P.p; P.dodaj('naprej', 3000); L.push(P.p); for (let i = 0; i < 20; i++) L.push(P.delo('svet', 50)); L.push(P.konec('svet'), P.konec('sencila'), P.konec('tla'), P.konec('dirka'));
  check('med gradnjo izbrana druga proga: številka ostane, preostanek se razdeli, prostor ostane za drugo', raste(L) && P.p > p && P.p < 0.75 && P.del === 'naprej', `${p.toFixed(2)} → ${P.p.toFixed(2)}`); }
{ const P = N.nacrt(DELI); P.konec('tla'); const p = P.p; P.delo('svet', 500); P.konec('neznano'); check('končan ali neznan korak številke ne premakne', P.p === p, String(p)); }
check('vidna številka: cela, 100 šele ob koncu', N.celo(0) === 0 && N.celo(0.4299) === 42 && N.celo(1) === 99);
check('teže prog: pozitivna števila', Object.values(N.TEZE).every(v => v > 0) && Object.keys(N.TEZE).length > 10, `${Object.keys(N.TEZE).length} prog`);
console.log(bad ? `NAPAKE: ${bad} od ${n}` : `Vse v redu (${n})`);
process.exit(bad ? 1 : 0);
