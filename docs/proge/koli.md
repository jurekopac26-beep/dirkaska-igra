# Koli, Finska (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `koli` (`js/tracks/koli.js`, svet `js/world-koli.js` na podatkovnem graditelju `js/world-gore.js`)

Koli (Finska): od vasi Koli po cesti 504 (Merilänrannantie), nato cesta Ylä-Kolintie (5040) v narodnem parku Koli nad jezerom Pielinen, od križišča s cesto 504 pod Kolijem mimo polj Suopelta in skozi gozd do vasi Ylä-Koli pod vrhom. Nova finska proga za 1.0 (`docs/proge-po-drzavah.md`, »Finska: Koli«), ki nadomesti Harju: ta dobi `test: true`, ko je Koli na `main`. Proga 17 sklopa kratkih prog (`docs/gorske-proge.md`).

- **Pot**: 3,93 km med štartom in ciljem (prej 3,23 km, pred tem 1,97 km; 9. 12. 2026 najprej po vsej cesti 5040 navzdol do križišča s cesto 504, nato po odločitvi `koli-podaljsava` (možnost 2) še ~0,7 km po cesti 504 skozi vas Koli: dva prehoda za pešce, prehod čez smučino, tabla z zemljevidom vasi, vse po OSM), od 131 do 308 m (vzpon ~177 m, najbolj strmo 11 %), pet ovinkov (prvi levo na križišču s cesto 5040, 480 m za štartom), od tega dve lasnici (Serpentina 1 in 2) in še ena ostra pred njima; spodnji del ob poljih in postajah avtobusa v Suopeltu (OSM), čez potok Myllypuro; štart 188 m za črto (22 avtov), izteki 102 m za ciljem. Vozi se po desni.
- **Sever v snegu**: svet je zasnežen v vsakem letnem času (`snow: 'all'` v `World.gore`), zgrnjen sneg ob cesti, cesta brez črt (zbit sneg na splužen asfalt), gozd smrek in borov, smučarji in žičnice nad vasjo. Fizika vožnje sledi izbranemu letnemu času igre (zima po izbiri); privzeta zima za severne proge je tema »Zima na severu« (`docs/vrsta.md`).
- **Tykky**: na smrekah na vrhu Kolija pozimi obleži debela plast snega in ivja (fin. *tykky*), po kateri je hrib znan; snežna odeja tu leži približno od novembra do aprila (Finski meteorološki inštitut, statistika snežne odeje). `js/world-sneg.js` pobeli krošnje smrek in borov skoraj do tal, debla ostanejo temna (svet Kolija je v igri zasnežen v vsakem letnem času, zato tudi tykky). Prej/potem s kamere za avtom: `docs/proge/sneg-koli.webp`.
- **Načrt in proga**: navodilo seje je reklo »krog/ovalna«, opis v `docs/proge-po-drzavah.md` pa 2 km vzpona po Ylä-Kolintie; proga sledi opisu (cesta je odprta, kroga tam ni).

- **Dirka**, **kronometer**, **promet**, **policija**: kot na Vršiču (štiri vožnje na eni kartici). Dirka: 21 tekmecev, v meniju *Opponents* od 0 do največ 21 (za ciljem je le ~105 m ceste do lasnice v Ylä-Koliju, večje polje bi parkiralo avto na avto; `maxRivals`).
- **Podatki**: sredinska črta, stranske ceste, stavbe, žičnice, smučarske proge, voda in parkirišča iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`).
- **Približki**: drevesa, skale, gledalci, smučarji in živali so razporejeni po rabi tal in naklonu, ne po resničnih legah; stavbe in žičnice so poenostavljene, table generične, brez imen podjetij in hotelov (samo zemljepisna imena: Koli, Ylä-Koli, Pielinen).
- **Dan dirke**: zaprta cesta, policija, reševalci, redarji in malo gledalcev (`js/world-koli-dan.js`, možnosti A/B/C, privzeto C): `docs/proge/koli-dan-dirke.md`.
- **Meni**: maketa `assets/tracks/koli.webp` in `-rain.webp` (`maketa-menija/orodja/proge_igra.json`), posnetek lasnic `assets/maps/corner-koli.webm` (`tools/menu-corners.json`).
- **Test**: `node tests/koli.test.js` (`tests/lib/gore.js`, dolžina 3,8–4,1 km, svet v snegu).

- **Medalje** (9. 12. 2026, `node tools/nova-proga.mjs koli --medalje`): zlata 90 s (prej 75 s in 53 s), dež 106 s, zima 103 s, sneg 126 s; avtopilot 89,1 s. Cilj ~1:30 po odločitvi `koli-podaljsava` (`docs/vprasanja.md`), PR #1683.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js koli`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 5,5 m od roba): izletna cona je.

## Podaljšava: slike prej in potem (22. 12. 2026)

Prej je `main` (2 km), potem veja `podaljsava/koli` (3,93 km); isti kraj na cesti, kamera za avtom, `tools/shot.mjs`. Razdalje so od novega štarta.

| Kraj | Prej | Potem |
|---|---|---|
| 1975 m (stari štart) | ![prej](../slike/koli/podaljsava-pred-1975m.webp) | ![potem](../slike/koli/podaljsava-po-1975m.webp) |
| 2570 m | ![prej](../slike/koli/podaljsava-pred-2570m.webp) | ![potem](../slike/koli/podaljsava-po-2570m.webp) |
| 3370 m | ![prej](../slike/koli/podaljsava-pred-3370m.webp) | ![potem](../slike/koli/podaljsava-po-3370m.webp) |
| 100 m, Merilänrannantie | nov del | ![potem](../slike/koli/podaljsava-po-100m.webp) |
| 490 m, zavoj na Ylä-Kolintie | nov del | ![potem](../slike/koli/podaljsava-po-490m.webp) |
| 1000 m | nov del | ![potem](../slike/koli/podaljsava-po-1000m.webp) |
| 1590 m, Suopelto | nov del | ![potem](../slike/koli/podaljsava-po-1590m.webp) |
