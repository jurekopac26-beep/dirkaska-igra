# Garaža: načrt proti igri (9. 12. 2026, #1583)

Primerjava pogleda garaže (`garaza.html`) z načrtom na veji `nacrti` (`nacrti/plosce/koncno_stanje/garaza_prvi_pogled.jpg`,
`el_regal/plosca.jpg`, `koncne/00b_police_predlogi.jpg`, `00f_zgornja_polica_6_idej.jpg`) in `nacrti/odlocitve.md`.
Slike (1280×720): `nacrt-vs-igra-1280.webp` (načrt | igra pokonci | regal), `pred-1280.webp` (ležeče), `pred-412-v-1280.webp` (pokonci).
Koda se v tej podveji ni spremenila, zato je slika »po« enaka sliki »pred«.

## Police z deli (regal)
| Postavka | Načrt | Igra | Stanje |
|---|---|---|---|
| 28 elementov, razpored po predalih | `el_regal/plosca.jpg` | `REGAL` v `js/garage.js` (28), `buildRegal` v `js/garage3d.js` | ujema se |
| Zgornja polica: 5 kril v barvi avta | da | da | ujema se |
| Filter, čip, turbo, akumulator; vzmeti, amortizerji; stabilizatorji, zavore | da | da | ujema se |
| Hupa | v prvem načrtu | zamašek (Anodised red) | po odločitvi (zamenjava) |
| Auspuhi 6 (predali 1–3) | barvni | sivi (Titanov B, Ravni C) | po odločitvi v `nacrti/odlocitve.md` |
| Platišča 4 (predala 4–5) | da | da | ujema se |
| Gume spodaj: 3 kompleti (8B) | bočnice z modrim obročem | vidni profili s tiskom | manjše odstopanje, videz |
| Prizmatične tablice z angleškimi imeni | da (`00i`) | da | ujema se |
| Znamke, logotipi na delih | brez | brez | ujema se |

## Drugo v pogledu
| Postavka | Načrt | Igra | Stanje |
|---|---|---|---|
| Napis proge nad regalom | v prizoru, lok z zastavama (»VRŠIČ, SLOVENIJA«) | trak HUD z zastavo države, brez izbrane proge šahovnica | po odločitvi (zastava, šahovnica); oblika traku odstopa |
| Razmik napis–krila (pokonci 412×915) | siv zid med napisom in krili | trak in kovanci HUD prekrijeta vrsto kril | **odstopanje**: kamera bližje in višje kot v načrtu |
| Glava »GARAŽA / TVOJ AVTO« s puščico nazaj | da | ni; zgoraj vrstica profilov (Kariera … Veteran) | vrstica profilov po odločitvi `denarnica-mockup` |
| Spodaj gumbi za menjavo avta, »Izberi«, »⇄ Primerjaj« | ni | da, prekrijejo najnižje vrste predalov | kasnejše funkcije |
| Ležeče (1280×720) | — | ozek stolpec pokonci, regal skrit za HUD | »6 (ležeče) = KASNEJE«, ne spreminjamo |

Predlog za odločitev (ne koda brez »ok«): kamero pokonci odmakniti/spustiti, da je med trakom HUD in krili zid kot v načrtu
(2–3 možnosti s slikami na stran Odločitve). Garaža A dela vrata/blatnike in klik na avto; tega ta pregled ne posega.

## Pet delov z regala (vzmeti, amortizerji, stabilizatorji, zamašek, dim gum)
Vseh pet je v #1583 že z obema rokama (#1084, 26. 11.; veje `garaza/anim-*` so predniki). Preverjeno 9. 12. v brskalniku
(pokonci 412×915, avto muscle, nakup z regala):

| Del | Potek `FIT.log` | `plan.two` | stari del | čas |
|---|---|---|---|---|
| vzmeti | `plan,off,grab,pass,put,swap,snap,screws,down` | da | na regal | 8,5 s |
| amortizerji | `plan,off,grab,stisk,pass,put,swap,screws,down,nihaj` | da | na regal | 9,5 s |
| stabilizatorji | `plan,links,off,grab,pass,put,swap,bolts,down` | da | na regal | 8,5 s |
| zamašek | `plan,grip,unscrew,off,grab,pass,put,seat,screw,swap` | da | na regal | 10 s |
| dim gum | `plan,off,grab,pass,put,swap,down,revs,smoke` | da | na regal | 9 s |

Brez napak na strani, roke na koncu parkirane, »KONČANO«. #1699 (partyslo, `garaza/animacije-podvozje`) ima samo slike možnosti
brez kode; njegova možnost A je to, kar #1583 že ima. Za #1583 pri teh petih ne ostane nič; brskalniški test pokriva zamašek
(`tests/browser/garage.test.mjs`), drugi štirje so preverjeni ročno zgoraj.
