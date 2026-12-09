# Meteora, Grčija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `meteora` (`js/tracks/meteora.js`)

Cesta k samostanom na stebrih Meteore nad dolino Tesalije v pravem merilu (5,9 km). Proga se začne v vasi Kastraki ob vznožju (254 m, ~39,71° S, 21,62° V), gre pod sivimi konglomeratnimi stebri skozi hrastov gozd, skozi serpentine nad vasjo do sedla na 538 m in nato rahlo navzdol do konca ceste pod zadnjim samostanom (~504 m). Pot je izbrala seja proge 26. 11. 2026 (kartica `proga-meteora-pot` na strani Odločitve: uporabnik jo potrdi ali zamenja).

- **Dirka**: 21 tekmecev, štart v vasi, en vzpon čez sedlo do konca ceste. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, kontrolne točke z vmesnimi časi in višino, lestvica, duh in medalje (zlata 3:20, srebrna 3:30, bronasta 3:46, v dežju 4:01 / 4:13 / 4:32; zlato je čas relijskega avta na avtopilotu × 1,01).
- **Promet**: dvoboj z enim tekmecem po odprti cesti (avtomobili, kombiji, avtobusi, motoristi, ob cesti kolesarji); v Grčiji se vozi po **desni**.
- **Policija**: beg pred policijo do konca ceste; patrulje imajo samo generičen napis POLICE.
- **Imena pod uro**: Kastraki · 262 m, Pod stebri · 290 m, Samostan ob cesti · 337 m, Serpentina 1 · 403 m, Serpentina 2 · 488 m, Sedlo · 538 m, Konec ceste · 505 m (samo zemljepisna in opisna imena; samostani brez imen in svetnikov, brez lokalov in trgovin).
- **Oblika in višine**: sredinska črta iz OpenStreetMap (zglajena), cesta v igri široka 7 m, po en pas v vsako smer. Višine iz Copernicus DEM GLO-30, očiščene: do ~12 % navzgor, za sedlom do ~7 % navzdol, +250 m od štarta do cilja.
- **Brez padca**: padec čez rob je samo na Killarju (odločitev uporabnika 13. 11. 2026); na strani prepada v vasi in v obeh serpentinah (±160 m) jeklena ograja, med samostani (od 1,5 km dalje) nizek kamnit zid (`L.railStone` v skupnem graditelju); drugod ob cesti gozd, grmičevje in trava (izletna cona na manj kot polovici dolžine).
- **Prelet** pred kronometrom (`fly`): štart, Pod stebri, Samostan ob cesti, obe serpentini, Sedlo, cilj.
- **Številke ovinkov** (OVINEK n/N v kronometru, table ob ovinkih): uradnega števila ni, zato so oštevilčeni zaporedno modelirani ovinki črte iz OSM med štartom in ciljem.
- **Zvok**: odmev motorja od sten stebrov, glasnejši bliže steni (do ~120 m od nje).

Okolica (skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.meteora` in lastnimi deli v `js/world-meteora.js`):

- **Stebri** (8. 12. 2026): samo na podrobnih tleh do ~400 m od ceste (dlje so tla iz grobega DEM 250 m). Najprej skupine stavb samostanov iz OSM (stavbe do 45 m narazen): ob vsaki skupini je steber, njegov vrh je obris stavb in ~6 m okoli njih, 22 m nad najvišjimi tlemi pod njimi, stavbe stojijo na njem, stena se spušča do tal modela vse naokoli (24 smeri, nepravilen obris, plasti konglomerata). Nato lokalni vrhovi Copernicus DEM GLO-30 in gruče gole skale v rabi tal z višinsko razliko najmanj 25 m, obris v 24 smereh tam, kjer tla modela padejo; steber se ne postavi, če je stena na polovici obsega nižja od 10 m. Stebri se ne prekrivajo in so vsaj ~14 m od ceste.
- **Skalne stene** (9. 12. 2026): ob črtah pečin iz OpenStreetMap (`natural=cliff`, ODbL; vrh je levo od smeri črte) do ~420 m od ceste, 79 črt, ~16 km (`tools/meteora/pecine.py --zapisi` jih zapiše v `def.cliffs`). Stena se postavi samo, kjer model pokaže višinsko razliko vsaj 8 m (vrh 6–30 m za črto, vznožje 4–40 m pred njo); konglomerat v plasteh, ozek pokrov na vrhu, vsaj 14 m od ceste, ne v stebrih. Odmev motorja tudi od teh sten.
- **Samostani**: obrisi stavb iz OpenStreetMap več kot 1,5 km od štarta, narisani generično: kamnit podstavek, svetle ali okraste stene, opečnate dvokapne strehe, okna ob cesti, ena kupola v vsaki skupini stavb. Brez napisov, simbolov in imen.
- **Kastraki**: hiše z opečnatimi strehami po obrisih iz OSM (skupni graditelj).
- **Raba tal**: gozd 44 %, grmičevje 29 %, trava 19 %, pozidano 6 %, gola skala in melišča 1 %, vode ni.
- **Obzorje**: pravi teren ~9 km naokoli (Copernicus DEM): ravnina Tesalije, gore Pinda.
- **Približki**: zglajeni DEM 30 m ob cesti nima prave višine sten (prave stene so visoke do več sto metrov nad dolino), zato so stebri pod samostani dvignjeni za 22 m po oceni, ne po meritvi, višina skalnih sten ob pečinah iz OSM pa je samo razlika v modelu (nižja od prave); ožji stebri brez samostana so zliti ali jih ni, obrisi so zglajeni; kje je zid in kje ograja, v podatkih OSM ni, razdelitev je približek; drevesa, grmičevje, skale in gledalci so razporejeni po rabi tal in legi ob cesti; stavbe so preproste oblike po obrisih.
- **Meni**: maketa `assets/tracks/meteora.webp` in `-rain.webp` (`maketa-menija/orodja/proge_igra.json`), posnetek Serpentine 1 `assets/maps/corner-meteora.webm` (`tools/menu-corners.json`). Obremenitev telefona: 171 klicev risanja, 386 tisoč oglišč, največ 205 in 543 tisoč (`tests/golden/perf.json`). Lokalno 960×540 s stenami (9. 12.): 148–211 klicev risanja, do 526 tisoč trikotnikov (prej do 258 in 581 tisoč); golden posodobi Združevanje. Test: `tests/meteora.test.js`.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py meteora --zapisi`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.
