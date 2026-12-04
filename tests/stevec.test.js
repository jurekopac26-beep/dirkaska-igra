// tools/stevec.mjs (števec h-10 za predajo ob 5.00), brez omrežja in brez gita: prepoznava prog v js/tracks/*.js, proge na dan, povprečje
// zadnjih 7 dni, napoved datuma 70 prog proti roku 23. 12. 2026, opozorilo (manj kot 5 na dan dva dni zapored), ljubljanski čas in izpis.
'use strict';
const path = require('path'), assert = require('assert');
const { pathToFileURL } = require('url');

(async () => {
  try {
    const M = await import(pathToFileURL(path.join(__dirname, '..', 'tools', 'stevec.mjs')).href);

    // prepoznava prog: test in variantOf nista prave proge, pending je na odločanju
    const P = M.prepoznajProge([
      "TRACK_DEFS.push({\n    id: 'koli', name: 'Koli, Finska', open: true,\n    names: [{ id: 'ne' }],\n});",
      "  TRACK_DEFS.push({\n    id: 'jezero', test: true, theme: 'lake' });",
      "    id: 'pikesg', name: 'Pikes Peak (makadam), ZDA', variantOf: 'pikes',\n    id: 'cpalace', pending: true, name: 'Crystal Palace, Anglija',",
    ]);
    assert.deepStrictEqual(P, { prave: ['koli'], naOdlocanju: ['cpalace'], testne: ['jezero', 'pikesg'] });

    // ljubljanski čas: zima +01:00, poletje +02:00; datum po ljubljanski polnoči
    assert.strictEqual(M.ljPolnoc('2026-12-04'), '2026-12-04T00:00:00+01:00');
    assert.strictEqual(M.ljPolnoc('2026-07-01'), '2026-07-01T00:00:00+02:00');
    assert.strictEqual(M.ljDan(Date.parse('2026-12-03T23:30:00Z')), '2026-12-04');
    assert.strictEqual(M.ljDan(Date.parse('2026-12-03T22:30:00Z')), '2026-12-03');
    assert.strictEqual(M.dodajDni('2026-12-30', 3), '2027-01-02');
    assert.strictEqual(M.razlikaDni('2026-12-04', '2026-12-23'), 19);

    // proge na dan iz števila ob koncu dni (prvi dan je izhodišče)
    const konci = [60, 61, 63, 63, 66, 66, 68, 70].map((proge, i) => ({ dan: M.dodajDni('2026-11-26', i), proge }));
    const dni = M.progeNaDan(konci);
    assert.deepStrictEqual(dni.map(d => d.novih), [1, 2, 0, 3, 0, 2, 2]);
    assert.strictEqual(dni[6].dan, '2026-12-03');

    // napoved: 50 prog, povprečje 10/7 na dan → 20 manjka, 14 dni → 18. 12., 5 dni pred rokom; potrebno 20/19 na dan
    let n = M.napoved({ proge: 50, danes: '2026-12-04', poDnevih: dni });
    assert.ok(Math.abs(n.povprecje - 10 / 7) < 1e-9);
    assert.strictEqual(n.manjka, 20);
    assert.strictEqual(n.datum, '2026-12-18');
    assert.strictEqual(n.predRokom, 5);
    assert.ok(Math.abs(n.potrebno - 20 / 19) < 1e-9);
    // prepočasi: po roku (negativno)
    n = M.napoved({ proge: 40, danes: '2026-12-04', poDnevih: dni });
    assert.strictEqual(n.datum, '2026-12-25'); assert.strictEqual(n.predRokom, -2); // 30 / (10/7) = 21 dni
    // samo zadnjih 7 dni šteje (starejši dan s 50 progami ne)
    n = M.napoved({ proge: 69, danes: '2026-12-04', poDnevih: [{ dan: 'x', novih: 50 }].concat(dni) });
    assert.ok(Math.abs(n.povprecje - 10 / 7) < 1e-9); assert.strictEqual(n.datum, '2026-12-05');
    // brez napredka ni datuma; cilj dosežen
    n = M.napoved({ proge: 60, danes: '2026-12-04', poDnevih: dni.map(d => ({ ...d, novih: 0 })) });
    assert.strictEqual(n.datum, null); assert.strictEqual(n.doseženo, false);
    n = M.napoved({ proge: 72, danes: '2026-12-04', poDnevih: dni });
    assert.strictEqual(n.doseženo, true); assert.strictEqual(n.manjka, 0);

    // opozorilo: zadnja dva dneva pod 5
    assert.strictEqual(M.opozorilo(dni), true);
    assert.strictEqual(M.opozorilo([{ novih: 2 }, { novih: 5 }]), false);
    assert.strictEqual(M.opozorilo([{ novih: 6 }, { novih: 4 }, { novih: 4 }]), true);
    assert.strictEqual(M.opozorilo([{ novih: 1 }]), false);

    // izpis: do 8 vrstic, napoved in opozorilo
    const p = { danes: '2026-12-04', vcerajDan: '2026-12-03', cilj: 70, rok: '2026-12-23', proge: 50, naOdlocanju: 8, poDnevih: dni,
      odprtiPR: 12, vceraj: [{ n: 7 }, { n: 9 }] };
    p.napoved = M.napoved(p); p.opozorilo = M.opozorilo(dni);
    const t = M.izpis(p), L = t.split('\n');
    assert.ok(L.length <= 8, 'predolg: ' + L.length);
    assert.ok(/Odprti PR: 12/.test(t) && /#7, #9/.test(t) && /50 \/ 70 \(še 20\)/.test(t));
    assert.ok(/Napoved 70 prog: 18\. 12\. 2026, 5 dni pred rokom 23\. 12\. 2026/.test(t), t);
    assert.ok(/povprečje 1,4/.test(t) && /OPOZORILO/.test(t));
    console.log('OK stevec');
  } catch (e) { console.error(e); process.exitCode = 1; }
})();
