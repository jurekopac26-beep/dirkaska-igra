/* The countries' road look: one row per country, read by the track's country from its name (»Kraj, Država«). The one source for
   World.cesta's road markings (CRTE, the left-hand traffic LEVO: js/world-cesta.js), the passes' chevron boards, warning signs and barrier
   (PL_LOOK chev / warn / rail: js/world-prelaz.js, a pass's own look overrides them) and the roadside signs' country (OB reg: js/world.js).
   docs/realizem-predlogi/drzave.md, Top 5, point 3; docs/realizem.md (everything as in reality, only by sources).
   Fields (a field left out: the default, js/world-cesta.js PRIVZETO, right-hand traffic):
     crte       the markings (World.cesta.CRTE[country]: rob, sred, crta, dvojna, prehod, stop, prednost, napis, ustje)
     promet     'L' left-hand traffic (World.cesta's LEVO)
     smerna     the chevron board's two colours [ground, arrow] (PL_LOOK chev)
     opozorilo  the warning sign's shape ('tri' a triangle; PL_LOOK warn)
     ograja     the barrier on the passes: 'jeklena' steel, 'kamen' stone walls (PL_LOOK rail 'steel' / 'stone')
     vir        the source of each field, as the code had it when the rows moved here (4. 12. 2026). »brez vira«: none was given; such a value
                stays as it was and is to be checked against a source before it changes (docs/realizem-predlogi/drzave.md, the P rows).
   A frozen track's look (test: true, pending: true) keeps its own copy of these values; its row here only repeats them. */
var DRZAVE = (function () {
  const BREZ = 'brez vira: vrednost iz kode pred selitvijo, preveriti';
  const LEVO = 'levi promet: seznam LEVO v js/world-cesta.js pred selitvijo, brez navedenega vira';
  const PL = (th) => 'PL_LOOK.' + th + ' pred selitvijo, brez vira za barve (docs/realizem-predlogi/drzave.md, P)';
  const TRI = 'trikotnik: vse proge pred selitvijo (\'tri\'), igra nima rumenega romba';
  return {
    'Italija':      { crte: { rob: 'bela', sred: 'bela', crta: [4.5, 7.5], dvojna: false, prehod: [0.5, 0.5, 2.5, 4], stop: 0.5, prednost: [0.5, 0.6, 0.25], ustje: [1, 1] },
                      vir: { crte: 'pravilnik k zakoniku o cestah, čl. 144 in 145' } },
    'Romunija':     { crte: { rob: 'bela', sred: 'bela', crta: [3, 6], dvojna: false }, smerna: ['#d8261c', '#ffffff'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: BREZ, smerna: PL('balea'), opozorilo: TRI, ograja: 'docs/proge/balea.md (jeklene ograje)' } },
    'Avstrija':     { crte: { rob: 'bela', sred: 'bela', crta: [6, 12], dvojna: false }, vir: { crte: BREZ } },
    'Nemčija':      { crte: { rob: 'bela', sred: 'bela', crta: [4, 8], dvojna: false }, vir: { crte: BREZ } },
    'Belgija':      { crte: { rob: 'bela', sred: 'bela', crta: [2.5, 10], dvojna: false }, vir: { crte: BREZ } },
    'Kitajska':     { crte: { rob: 'bela', sred: 'rumena', crta: [4, 6], dvojna: true, napis: '' }, vir: { crte: BREZ + ' (napis pred stop črto v domači pisavi: ni narisan)' } },
    'Brazilija':    { crte: { rob: 'bela', sred: 'rumena', crta: [4, 12], dvojna: true, napis: 'PARE' }, vir: { crte: BREZ } },
    'Čile':         { crte: { rob: 'bela', sred: 'rumena', crta: [4.5, 7.5], dvojna: true, napis: 'PARE' }, vir: { crte: 'rumena, kjer sneži, kot na andskih prelazih; drugod v državi bela (komentar v js/world-cesta.js, brez navedenega dokumenta)' } },
    'ZDA':          { crte: { rob: 'bela', sred: 'rumena', crta: [3, 9], dvojna: true }, vir: { crte: BREZ } },
    'Kanada':       { crte: { rob: 'bela', sred: 'rumena', crta: [3, 6], dvojna: true }, vir: { crte: BREZ } },
    'Južna Afrika': { crte: { rob: 'rumena', sred: 'bela', crta: [3, 9], dvojna: true }, promet: 'L', vir: { crte: BREZ, promet: LEVO } },
    'Avstralija':   { crte: { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: true }, promet: 'L', vir: { crte: BREZ, promet: LEVO } },
    'Japonska':     { crte: { rob: 'bela', sred: 'bela', crta: [5, 5], dvojna: false, stop: 0.3, napis: '' }, promet: 'L',
                      vir: { crte: 'obvestilo ministrstva o črtah iz leta 1974: 5 m in 5 m zunaj naselij, stop črta 30 cm, brez trikotnikov prednosti', promet: LEVO } },
    'Francija':     { crte: { rob: 'bela', sred: 'bela', crta: [3, 10], dvojna: false }, smerna: ['#1f4f9e', '#ffffff'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: 'IISR, 7. del: sredinska črta T1, ena neprekinjena, kjer je prehitevanje prepovedano', smerna: PL('izoard'), opozorilo: TRI, ograja: 'docs/proge/izoard.md (jeklene ograje)' } },
    'Vietnam':      { crte: { rob: 'bela', sred: 'rumena', crta: [3, 9], dvojna: true }, smerna: ['#1c1c1c', '#f2d21a'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: 'QCVN 41:2019: črta med smerema rumena, črta in presledek 1 : 3, dvojna neprekinjena', smerna: PL('haivan') + '; zamrznjena proga obdrži svojo kopijo', opozorilo: TRI, ograja: 'PL_LOOK.haivan' } },
    'Uganda':       { crte: { rob: 'bela', sred: 'rumena', crta: [3, 6], dvojna: false }, promet: 'L', smerna: ['#111111', '#f2d21a'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: 'priročnik ministrstva Traffic Signs Manual, 1. del, julij 2004: ločilne črte M01–M03 rumene 100 mm, robna M21 bela 100 mm; dolžina črte 3 m / 6 m (mestna vrednost izvlečka)', promet: LEVO, smerna: PL('kanaba'), opozorilo: TRI, ograja: 'PL_LOOK.kanaba' } },
    'Papua Nova Gvineja': { crte: { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: true }, promet: 'L', smerna: ['#111111', '#f2d21a'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: 'oznake po avstralskem vzoru, ni preverjeno s fotografijami: docs/proge/sogeri.md »Negotovo«', promet: LEVO, smerna: PL('sogeri') + '; zamrznjena proga obdrži svojo kopijo', opozorilo: TRI, ograja: 'PL_LOOK.sogeri' } },
    'Sveta Lucija': { crte: { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: false }, promet: 'L', smerna: ['#1c1c1c', '#f4f4f0'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: 'bele črte kot v Britaniji (komentar v js/world-cesta.js, brez navedenega dokumenta)', promet: LEVO, smerna: PL('canaries'), opozorilo: TRI, ograja: 'PL_LOOK.canaries' } },
    'Fidži':        { crte: { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: true }, promet: 'L', smerna: ['#1c1c1c', '#f2d21a'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: 'brez vira (komentar v kodi je navajal QCVN 41:2019, ki je vietnamski predpis: napačno kopiran)', promet: LEVO, smerna: PL('savusavu'), opozorilo: TRI, ograja: 'PL_LOOK.savusavu' } },
    'Jamajka':      { crte: { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: true }, promet: 'L', smerna: ['#1c1c1c', '#f2d21a'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: 'bele črte kot na cestah Commonwealtha, ni preverjeno s fotografijami: docs/proge/irishtown.md »Negotovo«', promet: LEVO, smerna: PL('irishtown') + '; zamrznjena proga obdrži svojo kopijo', opozorilo: TRI, ograja: 'PL_LOOK.irishtown' } },
    'Samoa':        { crte: { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: false }, promet: 'L', smerna: ['#1c1c1c', '#f2d21a'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: 'brez vira (komentar v js/world-cesta.js): bele črte, 1 : 3, neprekinjena pred nepreglednimi ovinki; levi promet od 2009', promet: LEVO, smerna: PL('vaoala'), opozorilo: TRI, ograja: 'PL_LOOK.vaoala' } },
    'Palau':        { crte: { rob: 'bela', sred: 'rumena', crta: [3, 9], dvojna: true }, smerna: ['#1c1c1c', '#f2d21a'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: 'oznake po vzoru ZDA (komentar v js/world-cesta.js)', smerna: PL('koror'), opozorilo: TRI, ograja: 'PL_LOOK.koror' } },
    'Nepal':        { crte: { rob: 'bela', sred: 'bela', crta: [3, 6], dvojna: false }, promet: 'L', smerna: ['#d8261c', '#ffffff'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: BREZ + '; bele črte, prekinjena sredinska, polna skozi ovinke: docs/proge/kaligandaki.md', promet: 'js/tracks/kaligandaki.js (def.leftHand)', smerna: PL('kaligandaki'), opozorilo: TRI, ograja: 'docs/proge/kaligandaki.md (jeklena varnostna ograja)' } },
    'Etiopija':     { crte: { rob: 'bela', sred: 'bela', crta: [3, 6], dvojna: false }, smerna: ['#111111', '#f2d21a'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: BREZ + '; bela ali rumena sredinska, ni preverjeno s fotografijami: docs/proge/limalimo.md »Negotovo«', smerna: PL('limalimo'), opozorilo: TRI, ograja: 'docs/proge/limalimo.md (jeklene ograje)' } },
    'Tadžikistan':  { crte: { rob: 'bela', sred: 'bela', crta: [3, 9], dvojna: false }, smerna: ['#d8261c', '#ffffff'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { crte: BREZ + '; bela 3 m / 9 m zunaj naselij kot po standardih nekdanje Sovjetske zveze (komentar v js/world-cesta.js pred selitvijo, dokument ni naveden): docs/proge/darvaz.md', smerna: PL('darvaz') + ' (js/world-darvaz.js)', opozorilo: TRI, ograja: 'docs/proge/darvaz.md (jeklena ograja)' } },
    'Panama':       { crte: { rob: 'bela', sred: 'rumena', crta: [3, 9], dvojna: true },
                      vir: { crte: 'prometna pravila ATTT, Decreto Ejecutivo 640 iz 2006, čl. 165: rumena črta med smerema, dvojna neprekinjena rumena, kjer je prehitevanje prepovedano; bele med pasovi iste smeri in na robu; črta 3 m in 9 m po priročniku SIECA (komentar v js/world-cesta.js pred selitvijo)' } },
    // left-hand traffic only (no markings of their own: the default's)
    'Kenija':       { promet: 'L', vir: { promet: LEVO } },
    'Tanzanija':    { promet: 'L', vir: { promet: LEVO } },
    'Šrilanka':     { promet: 'L', vir: { promet: LEVO } },
    'Butan':        { promet: 'L', vir: { promet: LEVO } },
    'Indija':       { promet: 'L', vir: { promet: LEVO } },
    'Indonezija':   { promet: 'L', vir: { promet: LEVO } },
    'Malezija':     { promet: 'L', vir: { promet: LEVO } },
    'Tajska':       { promet: 'L', vir: { promet: LEVO } },
    'Irska':        { promet: 'L', vir: { promet: LEVO } },
    'Anglija':      { promet: 'L', vir: { promet: LEVO } },
    'Wales':        { promet: 'L', vir: { promet: LEVO } },
    // the passes' countries without a markings row
    'Švica':        { smerna: ['#f6f6f2', '#16181c'], opozorilo: 'tri', ograja: 'jeklena', vir: { smerna: PL('furka'), opozorilo: TRI, ograja: 'docs/proge/furka.md (jeklene ograje)' } },
    'Španija':      { smerna: ['#1f4f9e', '#ffffff'], opozorilo: 'tri', ograja: 'kamen', vir: { smerna: PL('sacalobra'), opozorilo: TRI, ograja: 'docs/proge/sacalobra.md (kamniti zidovi)' } },
    'Črna gora':    { smerna: ['#d8261c', '#ffffff'], opozorilo: 'tri', ograja: 'kamen', vir: { smerna: PL('kotor'), opozorilo: TRI, ograja: 'docs/proge/kotor.md (nizki kamniti zidci namesto jeklenih ograj)' } },
    'Gruzija':      { smerna: ['#d8261c', '#ffffff'], opozorilo: 'tri', ograja: 'jeklena', vir: { smerna: PL('gudauri'), opozorilo: TRI, ograja: 'docs/proge/gudauri.md (jeklene varnostne ograje)' } },
    'Albanija':     { smerna: ['#d8261c', '#ffffff'], opozorilo: 'tri', ograja: 'jeklena', vir: { smerna: PL('llogara') + ' (js/world-llogara.js)', opozorilo: TRI, ograja: 'PL_LOOK.llogara' } },
    'Kazahstan':    { smerna: ['#d8261c', '#ffffff'], opozorilo: 'tri', ograja: 'jeklena', vir: { smerna: PL('medeu') + ' (js/world-medeu.js)', opozorilo: TRI, ograja: 'PL_LOOK.medeu' } },
    'Portugalska':  { smerna: ['#d8261c', '#ffffff'], opozorilo: 'tri', ograja: 'jeklena', vir: { smerna: PL('portomoniz') + ' (js/world-portomoniz.js)', opozorilo: TRI, ograja: 'PL_LOOK.portomoniz' } },
    'Bosna in Hercegovina': { smerna: ['#1c1c1c', '#f2d21a'], opozorilo: 'tri', ograja: 'jeklena', vir: { smerna: PL('trebevic') + ' (js/world-trebevic.js)', opozorilo: TRI, ograja: 'PL_LOOK.trebevic' } },
    'Mavricij':     { promet: 'L', smerna: ['#1c1c1c', '#f2d21a'], opozorilo: 'tri', ograja: 'jeklena', vir: { promet: 'docs/proge/chamarel.md (def.leftHand)', smerna: 'docs/proge/chamarel.md (črno-rumene smerne table)', opozorilo: TRI, ograja: 'docs/proge/chamarel.md (jeklene ograje)' } },
    'Združeni arabski emirati': { smerna: ['#16161a', '#f2c418'], opozorilo: 'tri', ograja: 'jeklena',
                      vir: { smerna: 'docs/proge/hafit.md (črno-rumene smerne table); zamrznjena proga obdrži svojo kopijo', opozorilo: TRI, ograja: 'docs/proge/hafit.md (jeklene ograje)' } },
    'Poljska':      { smerna: ['#c41e1e', '#f4f4f0'], opozorilo: 'tri', ograja: 'jeklena', vir: { smerna: 'PL_LOOK.kudowa (js/world-kudowa.js); zamrznjena proga obdrži svojo kopijo', opozorilo: TRI, ograja: 'PL_LOOK.kudowa' } },
  };
})();
