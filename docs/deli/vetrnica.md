# KRILO VETRNICE: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/cars/vetrnica.js`, polje `mounts`; zasnova: `docs/titan-cisterna.md`, »Novi tovornjaki« (13. 11. 2026).

KRILO VETRNICE ima TITANOVA mesta (28) in dele; kopijo drži enako `tests/novi-tovornjaki.test.js`. Svoje ima samo oznake dolgega tovora (`escort`): oranžni utripalki na robovih strešnega usmernika in rdeče-beli panel na stranskih pragih; zato se tudi njegova slika na gumbu garaže loči od TITANOVE.

- **Nagib kabine za pogled na motor (B712, 24. 12. 2026, odločitev uporabnika):** kabina se v garaži nagne naprej kot pri TITANU (ista koda `js/garage3d.js` `cabTilt`; svoje meje in tečaj v `js/cars/vetrnica.js`, `look.cabTilt`). Pod njo je viden motor (TITANOV). Kupljeni deli gredo v celoti s kabino ali ostanejo na okvirju (seznam v [`titan.md`](titan.md)); odprta vrata gredo s kabino; ob zapiranju, izhodu iz menija in menjavi vozila se vse vrne natanko. V garaži polprikolice ni, zato nagib nima ovire. Test `tests/browser/garaza-titan-kabina.test.mjs` (vseh 16 možnosti vseh mest). Slike: `docs/slike/titan-kabina-b/`.

## Raven KOLIBRIJA (K104, 24. 12. 2026)

KRILO VETRNICE: **28 → 31 od 38** mest (nova `antena`, `zaluzije`, `nalepke`), pregled 15/15. K144 (24. 12.): **38 od 38**, sedem nadomestnih delov vlačilca ([`titan.md`](titan.md), »Popravek po pregledu«). Poleg tega ima zdaj **celo TITANOVO notranjost kabine, motor in podvozje** (prej navadna kabina in motor brez podvozja: notranji blok 1133 → 1391, Visoki 1744, meji 1400 in 1750 kot TITAN; lupina 1766 enaka). S tem je odpravljena prejšnja napaka pregleda (turbo 8, 10, 15 za 50 mm iz bloka): 14/15 → 15/15. Katerih 7 mest na vlačilcu ne more biti, razlogi in predlogi ustreznih delov: [`titan.md`](titan.md), »Raven KOLIBRIJA«. Slike: [`pred`](../slike/deli-tovornjaki/k104-pred.webp), [`po`](../slike/deli-tovornjaki/k104-po.webp).
