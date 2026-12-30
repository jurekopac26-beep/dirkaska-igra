// Vožnja brez dotika (Trki C, #1627): dokler se avto ničesar ne dotakne, se v nobeni fiziki (Klasična, Nova), v nobenem načinu trkov
// (Simulacija, Realistična), v dežju, v boksih in s prikolico ne premakne niti za bit. Delo na trkih sme spremeniti samo to, kar se zgodi
// ob dotiku in po njem.
//   node tests/brez-dotika.test.js            stalni prizori proti shranjenim odtisom (tests/brez-dotika.odtisi.json)
//   node tests/brez-dotika.test.js --update   shrani odtise znova (samo ko je sprememba vožnje namerna in potrjena; fizika vožnje se
//                                             po pravilih ne spreminja, zato je to izjema, ki jo PR izrecno navede)
// Stalni prizori tečejo samo na zamrznjenih progah Jezero in Toskana (branje, nič se ne spreminja), zato odtis premakne samo koda ali model
// avta. Širše (prave proge, skoki, beg pred policijo, boksi na Spa) primerja orodje proti drugi različici kode:
//   node tools/trki/brez-dotika.mjs --proti <osnova>
// Odtis: sha256 čez x, z, y, h, vx, vz, vy, w vsakega avta (in x, z, h, w prikolice) po vsakem koraku, 64-bitno.
// Vir: »toskana nova boksi cv6« je iz d006571f (fizika/oprijem-30m-2912), kjer so gume v Novi po vožnji po travi čiste v 30 m, ne v 150 m
// (DIRT.off; izbira uporabnika 810 A). Drugih 21 odtisov je v tem jedru enakih kot prej; s 150 m da tudi pri tem prejšnjo vrednost.
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const BD = require('./lib/brez-dotika.js');
const FILE = path.join(__dirname, 'brez-dotika.odtisi.json'), UPDATE = process.argv.includes('--update');
const C = loadCore();

const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }

const L = BD.stalni(), now = {};
for (const S of L) {
  let o = null, err = '';
  try { o = BD.tek(C, S); } catch (e) { err = e.message; }
  now[S.ime] = o ? { odtis: o.odtis, koraki: o.koraki, podatki: BD.podatki(C, S) } : null;
  check(`${S.ime}: teče brez dotika${S.do ? ` vsaj ${S.do} korakov` : ''}`, !!o, err || `${o.koraki} korakov, ${o.pot.toFixed(0)} m`);
  if (!o) continue;
  check(`${S.ime}: avto vozi`, o.pot > 20, `${o.pot.toFixed(0)} m`);
  if (S.pit) check(`${S.ime}: gre skozi bokse`, o.boksi > 100, `${o.boksi} korakov v boksih`);
  if (S.model === 'cisterna') check(`${S.ime}: vleče prikolico`, o.prik === o.koraki, `${o.prik} korakov`);
}

// brez dotika je Realistična (cv 6) ista vožnja kot Simulacija (cv 1): pari prizorov, ki se ločijo samo po načinu trkov
for (const S of L) {
  if (S.cv !== 1) continue;
  const a = now[S.ime], b = now[S.ime.replace(/cv1$/, 'cv6')];
  check(`${S.ime.replace(/ cv1$/, '')}: Realistična = Simulacija`, a && b && a.odtis === b.odtis && a.koraki === b.koraki, a && b ? `${a.odtis} : ${b.odtis}` : '');
}

if (UPDATE) {
  fs.writeFileSync(FILE, JSON.stringify(now, null, 1) + '\n');
  console.log(`\nshranjeno: ${path.relative(process.cwd(), FILE)} (${L.length} prizorov)`);
} else {
  const was = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
  check('shranjeni odtisi: natanko ti prizori', Object.keys(was).sort().join('|') === L.map(S => S.ime).sort().join('|'), `${Object.keys(was).length} : ${L.length}`);
  for (const S of L) {
    const a = was[S.ime], b = now[S.ime];
    if (!a || !b) continue;
    const isti = a.podatki === b.podatki;
    check(`${S.ime}: vožnja brez dotika enaka kot prej`, a.odtis === b.odtis && a.koraki === b.koraki,
      a.odtis === b.odtis && a.koraki === b.koraki ? b.odtis : `${a.odtis} (${a.koraki}) : ${b.odtis} (${b.koraki})` +
      (isti ? '  koda je premaknila vožnjo brez dotika: node tools/trki/brez-dotika.mjs --proti <osnova> pokaže prvi korak'
        : '  spremenili so se podatki proge ali modela (ne koda trkov): z lastnikom spremembe, potem --update'));
  }
}

const n = checks.length, bad = checks.filter(c => !c).length;
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks`);
process.exit(bad ? 1 : 0);
