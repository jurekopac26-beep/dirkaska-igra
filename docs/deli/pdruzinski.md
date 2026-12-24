# ENOPROSTOREC: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/promet.js`, generator `mk()` (vrstica z `deli`), popravki za to vozilo v vrstici (`deli: (m, v) => …`); lastni kosi v `js/cars/pdruzinski-x.js` (antena in loputa goriva se ne rišeta, ko je vgrajen garažni del).

ENOPROSTOREC (prometno vozilo `pdruzinski`): mest prej 0, zdaj vseh 38 kot KOLIBRI. Mesta izračuna skupni generator iz mer vrstice (dolžina, širina, višine nosu, pokrova in zadka, lega vetrobrana in strehe). Serijsko vozilo brez vgrajenega dela je trikotnik za trikotnikom enako kot prej (`tools/deli-odtis.js`). Pregled `tests/deli-pregled.test.js pdruzinski`: 15/15.

Posebnosti: kratek nos (pokrov 0,7 m): zajemalke skrajšane (`slen`), turbo 12 cm bolj nazaj in 3 cm bolj ven, da stoji ob steni motornega prostora; okno v sprednjih vratih za fiksnim trikotnim oknom; zadnje luči 2,5 cm nižje; pokrovček goriva na mestu serijske lopute nad zadnjim kolesom; plavut antene 38 cm pred koncem strehe; polje nalepk na boku se začne 10 cm bolj spredaj (plameni po bokih ostanejo v meji 300 trikotnikov); garažna vrata so sprednja (drsna zadnja ostanejo serijska).

Tretja zavorna luč je serijsko pod robom svojega spojlerja; ob vgrajenem krilu (`krilo`) se spojler umakne in luč se preseli na steklo prtljažnih vrat (sredina na višini 1,47 m), tako da kamera za avtom pod vsakim od 16 kril vidi oba; ob vgrajenih žaluzijah (`zaluzije`) stoji na robovih lamel (K233).

Nemogočih delov ni: dizelski motor spredaj (turbo, filter, akumulator, čip), izpuh zadaj, dvižna zadnja vrata s steklom.
