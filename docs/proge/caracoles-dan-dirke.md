# Los Caracoles, Čile: dan dirke

[← Los Caracoles](caracoles.md) · proga `caracoles` · koda `js/world-caracoles.js` (`World.ext.caracolesDan`, na koncu datoteke) · odločitev `dd-caracoles` (`docs/vprasanja.md`)

## Na kratko

- **Dan zaprte ceste na tem kraju obstaja** (raziskava 9. 12. 2026, popravek prejšnje trditve): jeseni se po tej cesti zjutraj vozi množična cestna kolesarska dirka iz doline do smučišča Portillo (nekaj sto kolesarjev, cilj po vzponu čez Los Caracoles). Avtomobilske dirke na tej cesti javni viri ne omenjajo.
- **Slik nismo mogli odpreti**: omrežje seje dovoli samo iskanje, ne pa strani s slikami (Wikimedia Commons in strani poročil so zavrnjene). Postavitev je zato po **besedilih** javnih poročil in po pravilih; ko bodo strani dovoljene v nastavitvah okolja, je treba slike še pregledati (odprto).
- Uporabljeni so samo javni opisi (spodaj), OSM in višinski model proge. Brez Google Maps, Earth, Street View; brez imen prireditev, sponzorjev, znamk in oseb; nobena slika ni kopirana.
- Gledalcev ne dodajamo; dodani so samo redarji, pomočniki na okrepčevalnicah in oprema.

## Kaj pravijo viri

- **Javna poročila o kolesarski dirki do Portilla** (čilske športne strani, izvedbe 2017–2019): cesta je med dirko zaprta zaradi varnosti; ob progi je veliko varnostnega osebja; na vzponu je več točk za okrepčilo (voda); v cilju pri Portillu hrana in pijača; organizatorjevi avtobusi peljejo kolesarje nazaj v dolino, tovornjak kolesa. O množicah gledalcev, tribunah, napihljivih lokih ali vrstah zastav poročila ne pišejo. → tri okrepčevalnice na vzponu (bel šotor, miza z vodo, dva pomočnika, redar, tovornjak), v cilju mize s hrano in pijačo pod šotori, za ciljem dva avtobusa in tovornjak; nič dodatnih gledalcev in zastav.
- **Pravila cestnega kolesarstva (mednarodna zveza, pravilnik za cestne dirke in vodnik za organizatorje)**: zadnjih 300 m pred ciljem gorskega cilja (500 m pri ravninskem) in del za črto zavarujejo ograje z gladko stranjo proti cesti. → jeklene ograje na obeh straneh zadnjih 110 m in 30 m za črto (dolžina skrajšana na merilo cilja v igri; namesto rumenega traku).
- **Zapora in signalizacija (Čile)**: začasna dela in zapore na cesti se označijo z oranžnimi *tambores* (sodi z belimi trakovi), stožci, prečnimi pregradami z oranžno-belimi progami in oranžnimi rombastimi znaki; vozila na zapori imajo oranžno utripajočo luč. → zapori na obeh koncih zaprtega odseka, sodi ob startni površini, znaki brez napisov.
- **Varnost relija (smernice FIA)**: zaprta cesta, redarji z zastavicami na startu, kontrolnih točkah in nevarnih mestih, rešilno vozilo in intervencijska vozila ob progi, gledalci samo na označenih varnih mestih za trakom, ne na zunanji strani ovinkov. → rumen trak pred gledalci, redarji na izhodu ovinkov.
- **Pravilnik za reli v Čilu (2026)**: povzema smernice FIA (redarji, reševanje, zdravniška ekipa na startu, zaprtje ceste z dovoljenjem oblasti). → reševalno vozilo pri startu in na KT 2, tovornjaki redarjev na KT.

## Možnosti (zastavica `?dd=a|b|c`, `?dd=0` brez)

| | kaj | redarji | strošek (vsa proga) |
|---|---|---|---|
| A skromno | zapori na koncih, sodi in stožci na startu, KT in za ciljem, rešilno in tovornjak | 11 | +0 klicev risanja, +16 tisoč oglišč |
| **B srednje (priporočeno)** | A + trak pred gledalci, redar na izhodu vsakega ovinka (vsak drugi z zastavico), šotori in WC na startu in cilju | 39 | +0 klicev, +48 tisoč oglišč |
| C polno (kot na dan kolesarske dirke) | B + tri okrepčevalnice na vzponu (m 2909, 5603, 8425), jeklene ograje ob cilju (104 polja po 2,5 m), štirje šotori z mizami v cilju, dva avtobusa in tovornjak za ciljem | 48 | +0 klicev; vrh v kadru 573 tisoč oglišč (meja 631), 230 klicev |

Vse je spojeno v obstoječe kose pokrajine (brez novih klicev risanja); meje `tests/golden/perf.json` (Caracoles do 230 klicev, 555 tisoč oglišč v kadru) ostanejo. Galerij in mostu ne zasede nič. Fizika vožnje ni spremenjena. **Odločitev 9. 12. 2026: C (polno)**; v kodi `OK = true`, C je privzeta (`?dd=a|b` za primerjavo, `?dd=0` brez). Slika s kamero za avtom: `docs/slike/dd-caracoles/C-1.webp`.

## Dodelava C po raziskavi (9. 12. 2026, odločitev ob 18.20)

- **Odstranjeno** (za ta kraj brez vira): bale slame na zunanji strani vseh ovinkov, oba odra za kamero, trije dodatni WC za startom, tovornjaki na vsakih 1300 m.
- **Dodano po virih**: okrepčevalnice, ograje ob cilju, mize pod šotori v cilju, avtobusa in tovornjak za ciljem (zunaj parkirišča Portillo). Vse stoji za črto ograje, nič ne trči; fizika vožnje ni spremenjena. Avtobus in tovornjak sta bela, brez napisov in znakov.
- **Ostane iz A in B**: zapori na koncih, redar na izhodu vsakega ovinka, rumen trak pred gledalci drugje ob progi, rešilno vozilo, šotori in WC na startu in cilju. Zastave na drogovih so brez napisov (osnovna proga).
- Oglišč je manj kot prej (vrh 573 tisoč namesto 615 tisoč). Koda vrne števec postavljenega (`Render.world.dan.made`).

| okrepčevalnica (m 5603) | cilj | za ciljem |
|---|---|---|
| ![](../slike/caracoles-dan-dirke/C-okrepcevalnica.webp) | ![](../slike/dd-caracoles/C-1.webp) | ![](../slike/caracoles-dan-dirke/C-za-ciljem.webp) |

## Viri

- Javna poročila čilskih kolesarskih in športnih spletnih strani o množični cestni kolesarski dirki do Portilla (2017–2019), najdena z javnim iskanjem 9. 12. 2026 — samo opis iz besedil; naslovov ne navajamo, ker vsebujejo imena prireditve in sponzorjev.
- Mednarodna kolesarska zveza (UCI), vodnik za organizatorje cestnih dirk, javni dokument: https://www.uci.org/docs/default-source/publications/2021/uci-guide-orga-epreuve-road-2021-eng.pdf — samo opis pravila o ograjah pred ciljem.
- FIA, *Rally Safety Guidelines* 2024 (španska izdaja), javni dokument: https://www.fia.com/sites/default/files/rally_safety_guidelines_web_2024_es_210324_lp.pdf — samo opis, brez slik in besedila.
- Pravilnik čilske zveze za reli 2026, javni dokument: https://fadech.cl/archivos/reglamentos/20260414123103_REGLAMENTO-CAMPEONATO-DE-RALLY-2026-VISADO.pdf — samo opis.
- Ministerio de Transportes y Telecomunicaciones, *Manual de Señalización de Tránsito*, pogl. 5 (dela na cesti), uradni javni dokument: https://aulavirtual.mop.gob.cl/pluginfile.php/18430/mod_folder/content/0/DTO%2078%20SE%C3%91ALIZACI%C3%93N-CAP%205%2C%2017-05-2012.pdf
- Biblioteca del Congreso Nacional, predpis o prometni signalizaciji: https://www.bcn.cl/leychile/navegar?idNorma=7643
