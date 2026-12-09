# Los Caracoles, Čile: dan dirke

[← Los Caracoles](caracoles.md) · proga `caracoles` · koda `js/world-caracoles-dan.js` · odločitev `dd-caracoles` (`docs/vprasanja.md`)

## Na kratko

- **Javnih slik ali posnetkov dirke ali zapore za dirko na tej cesti ni** (iskanje 9. 12. 2026). Cesta (Ruta 60, Los Caracoles) se zapira samo zaradi snega in varnosti na prelazu; po njej vozijo kolesarji. Dan dirke je zato sestavljen po javnih smernicah, kot bi ga v Čilu postavili za zaprto gorsko cesto.
- Uporabljeni so samo javni opisi (spodaj), OSM in višinski model proge. Brez Google Maps, Earth, Street View; brez imen prireditev, sponzorjev, znamk in oseb.
- Gledalcev ne dodajamo; dodani so samo redarji in oprema.

## Kaj pravijo viri

- **Zapora in signalizacija (Čile)**: začasna dela in zapore na cesti se označijo z oranžnimi *tambores* (sodi z belimi trakovi), stožci, prečnimi pregradami z oranžno-belimi progami in oranžnimi rombastimi znaki; vozila na zapori imajo oranžno utripajočo luč. → zapori na obeh koncih zaprtega odseka, sodi ob startni površini, znaki brez napisov.
- **Varnost relija (smernice FIA)**: zaprta cesta, redarji z zastavicami na startu, kontrolnih točkah in nevarnih mestih, rešilno vozilo in intervencijska vozila ob progi, gledalci samo na označenih varnih mestih za trakom, ne na zunanji strani ovinkov. → rumen trak pred gledalci, redarji na izhodu ovinkov, bale na zunanji strani ovinkov (možnost C).
- **Pravilnik za reli v Čilu (2026)**: povzema smernice FIA (redarji, reševanje, zdravniška ekipa na startu, zaprtje ceste z dovoljenjem oblasti). → reševalno vozilo pri startu in na KT 2, tovornjaki redarjev na KT.

## Možnosti (zastavica `?dd=a|b|c`, `?dd=0` brez)

| | kaj | redarji | strošek (vsa proga) |
|---|---|---|---|
| A skromno | zapori na koncih, sodi in stožci na startu, KT in za ciljem, rešilno in tovornjak | 11 | +0 klicev risanja, +16 tisoč oglišč |
| **B srednje (priporočeno)** | A + trak pred gledalci, redar na izhodu vsakega ovinka (vsak drugi z zastavico), šotori in WC na startu in cilju | 39 | +0 klicev, +48 tisoč oglišč |
| C polno | B + bale slame na zunanji strani ovinkov (v eni vrsti, vsaka šesta dvojna), odra na startu in na Curva 17, več WC in tovornjakov | 41 | +0 klicev, manj kot +162 tisoč oglišč (prej z dvojnimi balami); vrh v kadru 615 tisoč (meja 631) |

Vse je spojeno v obstoječe kose pokrajine (brez novih klicev risanja); meje `tests/golden/perf.json` (Caracoles do 230 klicev, 555 tisoč oglišč v kadru) ostanejo. Galerij in mostu ne zasede nič. Fizika vožnje ni spremenjena. **Odločitev 9. 12. 2026: C (polno)**; v kodi `OK = true`, C je privzeta (`?dd=a|b` za primerjavo, `?dd=0` brez). Slika s kamero za avtom: `docs/slike/dd-caracoles/C-1.webp`.

## Viri

- FIA, *Rally Safety Guidelines* 2024 (španska izdaja), javni dokument: https://www.fia.com/sites/default/files/rally_safety_guidelines_web_2024_es_210324_lp.pdf — samo opis, brez slik in besedila.
- Pravilnik čilske zveze za reli 2026, javni dokument: https://fadech.cl/archivos/reglamentos/20260414123103_REGLAMENTO-CAMPEONATO-DE-RALLY-2026-VISADO.pdf — samo opis.
- Ministerio de Transportes y Telecomunicaciones, *Manual de Señalización de Tránsito*, pogl. 5 (dela na cesti), uradni javni dokument: https://aulavirtual.mop.gob.cl/pluginfile.php/18430/mod_folder/content/0/DTO%2078%20SE%C3%91ALIZACI%C3%93N-CAP%205%2C%2017-05-2012.pdf
- Biblioteca del Congreso Nacional, predpis o prometni signalizaciji: https://www.bcn.cl/leychile/navegar?idNorma=7643
