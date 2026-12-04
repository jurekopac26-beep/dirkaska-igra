# Perućac, Srbija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `perucac` (`js/tracks/perucac.js`)

**Izbrana** (4. 12. 2026): odsek je predlagala raziskava `docs/predlogi-prog-4-12.md`, uporabnik ga je izbral (PR #1544, osnutek). Zanimivosti do 60 m je potrdil 4. 12. 2026 (stran Odločitve, `perucac-1`, vseh 5 točk s seznama na #1544).

Cesta iz Perućca ob jezeru Perućac (narodni park Tara, zahod Srbije) proti Mitrovcu, v pravem merilu, ~4,5 km: od 472 m ob jezeru se z vzponom po gozdnatem pobočju kanjona Drine dvigne do 834 m. Povprečno 8 %, največ ~13 %; tri serpentine in trije kratki predori v skali.

- **Dirka**: tekmeci, leteči start kot na vseh odprtih cestah, ena vožnja do cilja; po cilju vsak avto zapelje na svoje mesto ob cesti (za ciljem je ~240 m ceste).
- **Kronometer**: sam proti uri, kontrolne točke z vmesnimi časi in višino, lestvica, duh in medalje (zlata 2:14, srebrna 2:20, bronasta 2:31, v dežju 2:42 / 2:50 / 3:03; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj z enim tekmecem po odprti cesti, promet v obe smeri.
- **Policija**: beg pred policijo, v rezultatih pobega piše »Do Tare v …«.
- **Imena v HUD**: Serpentina 1 · 512 m, Serpentina 2 · 605 m, Serpentina 3 · 685 m (igra jih šteje od jezera navzgor). V angleščini prek `js/lang.js`.
- **Oblika in višine**: sredinska črta iz OpenStreetMap, višine iz Copernicus DEM GLO-30 (tla brez krošenj), profil zglajen.

Okolica (`buildKratke` v `js/world-kratke.js`, slog `KR.perucac`):

- **Pobočje**: gost bukov in borov gozd, grmičevje, apnenčaste skale (raba tal iz ESA WorldCover 2021 in OpenStreetMap, višina krošenj Meta/WRI).
- **Cesta**: asfalt s črtkano belo sredinsko črto, betonski parapeti, okoli serpentin rdeči.
- **Zanimivosti** (OpenStreetMap, do 60 m od ceste): razgledišče Zelenika nad jezerom (terasa ob cesti s tablo brez besedila), razgledišče nad jezerom pred ciljem, hiše vasi Rastište ob cesti; trije predori in tri serpentine; jezero Perućac in kanjon Drine samo kot razgled.
- **Obzorje**: pravi teren naokoli z jezerom Perućac in kanjonom Drine (Copernicus DEM).
- **Dirka**: portali in table v srbski cirilici in latinici (СТАРТ · START, ЦИЉ · CILJ, ТАРА · TARA, ПЕРУЋАЦ · PERUĆAC, КАЊОН ДРИНЕ · KANJON DRINE; Perućac, Bajina Bašta, Mitrovac, Tara, nevarni ovinki, upočasni); samo zemljepisna imena in splošne besede.
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, ESA WorldCover, višinski model), brez Google Maps, Google Earth ali Street View.

**Odprto**:
- Trije predori (s 521–572, 2056–2130, 3549–3579 m) so v igri zaenkrat odprti useki: `buildKratke` predorov ne zna.
- Nadstreški za piknik, parkirišči in ograje ob razglediščih: `buildKratke` jih ne zna; razgledišči sta splošni terasi.

Podatke pripravita `tools/proga-podatki.py` (`tools/perucac/config.json`) in `tools/kratke/build.py`. Viri: `README.md`, »Zasluge«. Test: `node tests/perucac.test.js`.
