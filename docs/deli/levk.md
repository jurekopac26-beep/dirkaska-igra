# LEV KABRIO: deli iz garaže

Kategorija: Mali avti. Skupni dogovor: [`docs/deli.md`](../deli.md); kar velja za več avtov kategorije, je tam pod »Mali avti«.

| Avto | Novi deli (razbijanje) | `krilo` | `zarometi` |
|---|---|---|---|
| LEV KABRIO | `headL` / `headR`, `tailL` / `tailR`, `plate` (`on: 'bumperR'`), `wiperFront` | na zadnjem robu dolgega pokrova prtljažnika, v `trunk` (odpre se in odpade z njim) | kot LEV S |

- **LEV KABRIO** (6. 11. 2026, Seja 1) ima 35 mest (odprt avto: brez strehe, strešne zajemalke in žaluzij; pregled delov 15/15, serijski avto trikotnik za trikotnikom enak kot prej). Nos je kot pri LEV S (ista mesta spredaj, pokrova motorja, maske, smernikov in skritih delov), zadnji odbijač je 2 cm bolj zadaj (x −1,95). Zadnje luči iz garaže so na ploskvi repa, kjer so serijske leče (`zadnje_luci` z zasukano obliko kot pri RAKETI, `s` 0,55, x −1,89): ploskev repa je nagnjena za 1,5 cm, zato je spodnji rob luči 2 mm pred črnim ohišjem, ki je z lučjo iz garaže 1 mm od ploskve; leča na vogalu je dimljena, trak čez okras repa. Pokrov prtljažnika je zadnji pokrov od zadnjega roba do lokov (`prtljaznik` x [−1,88, −0,93], w 0,56). Antene so na pokrovu: palica na desnem zadnjem vogalu, plavuti sredi pokrova pred krilom (−1,4), kratka antena in bič za desnim lokom zunaj roba pokrova (z 0,63; konica biča pred krilom). Vrata so brez stekel (`win: null`), relijske luči na prečki okvirja vetrobranskega stekla (`roof[2]` 1,302), sončni pas na lastni šipi (`soncni_pas.pane`). Črte samo po pokrovu motorja in zadnjem pokrovu (ne čez odprto kabino), nalepke na blatnikih nad kolesom (0,98–1,3) in na zadnjem pokrovu (−1,6 do −1,0): tako je kamuflaža (14) v prostoru za en avto z deli. Motorni prostor od 22. 12. 2026 na ravni KOLIBRIJA, s svojim motorjem (prečni štirivaljnik z dvema odmičnima gredema, notranji blok): `akumulator`, `filter_zraka` in `cip` imajo serijski kos, `turbo`, `vzmeti`, `amortizerji`, `stabilizatorji` in `dim_gum` prosta mesta; mesta so ista kot prej.
- **Notranjost LEV KABRIO** (22. 12. 2026, #1926; odločitev uporabnika 22. 12.: podrobnosti v notranji blok kot pri KOLIBRIJU, zunanja meja ostane 1480): `look.budget` { outer: 1480, inner: 1400 }, `look.budgetHi` { inner: 1750 } (1480 je treba napisati: `js/avti-realizem.js` ga doda samo avtu brez lastnega `look.budget`). Zunaj enako kot pred notranjostjo: Normalni 1400 od 1480, Visoki 1422 od 2400. Notranji blok skupaj (kabina, motorni prostor in dno, #2023): Normalni 1161 od 1400 (965 + 190 + 6), Visoki 1708 od 1750 (1116 + 586 + 6); dno so pri obeh tri plošče do pragov. Zunaj, vedno vidno: sedeža, armaturna plošča, srednja konzola in obroč volana z drogom. Vse drugo (vložki in stranske opore sedežev, vzglavnika, merilnika, predal, pesto in naperi volana, pasova, zračniki, radio, oprema konzole, pedala, predpražnika, ročici, obloge vrat; na Visokem še šivi, črtice merilnikov, gumbi, stikala, žepa in zvočnika v vratih) je v notranjem bloku, ki se nariše šele, ko odpade ali se zrahlja del, se odprejo vrata ali poči steklo: na celem avtu se ne vidi.

## Mesta delov na raven KOLIBRIJA (K115, 24. 12. 2026)

KOLIBRI ima 38 mest (`def.mounts`). Imena in vrednosti fizike so nespremenjena; serijski avto je enak (odtis `tools/deli-odtis.js`).

- Mest: 35 → 35 od 38.
- Brez sprememb.
- Ne more biti: `streha`, `stresna_zajemalka`, `zaluzije`. Avto je odprt (kabriolet): nima trdne strehe in nima zadnjega stekla. Predlog namesto njih (čaka na odločitev): platnena streha (zložena, pokrita, v barvah), vetrna zapora, pokrov za sedeži.
- Zadnje luči iz garaže (24. 12. 2026, B717): steklo je 4 mm pred zadnjo steno (prej 0,9 mm); `mounts.zadnje_luci.x` premaknjen za 3 mm nazaj, serijski videz enak (`tests/zadnje-luci-odmik.test.js`).
