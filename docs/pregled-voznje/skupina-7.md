# Pregled vožnje, skupina 7

Odločitev O-1-24 (#1161). Proge: spa, tapini, tatev, tianmen, trebevic, tuzla, ujarras, vaoala, zandvoort, kudowa.

Stanje: končano (2. 12. 2026); 3. 12. osveženo s svežim `main`, lastnik biketraveler (O-2-17). Po O-1-29 (#1161) popravek v svojem PR: sovoznik #1342 (3. 12. še odprt osnutek; na `main` gre po odločitvi 2. 12.). Odločitev 2. 12. (#1161): vodenje tekmecev popravi #1330 (fizika vožnje ostane), zato ugotovitve o vodenju AI (Tianmen, Trebević, Ujarras) gredo tja; stiki v gneči ostanejo za Trki #608. V tem PR ni sprememb kode.

Kako: svež `main`, jedro v Node (`tests/lib/core.js`), cela dirka z avtopilotom, suho in dež, 12 tekmecev ter 1 in 3 tekmeci; scenariji `runScenario` (demo, upg, crash, formula, lm, car); brskalnik (Playwright): štart in mreža, štoparica, 12 s sličic, 90 s avtopilota, sovoznik, znaki ovinkov, napake v konzoli; `PROGE=… tests/browser/smoke.test.mjs`. Spa, Tatev, Tianmen, Vaoala in Zandvoort so v odprtih PR `dodelava/<proga>`: samo zapis.

| proga | ugotovitev | resnost | predlog | PR popravka |
|---|---|---|---|---|
| kudowa | `pending: true` (zamrznjena; tudi po združitvi #1093 na `main` 2. 12.): ni pregledana | – | pregled, ko jo uporabnik izbere | – |
| spa | suho in dež, 13 avtov, 2 kroga: vsi v cilju, štetje krogov, štart, štoparica in boks (popravilo) v redu; brez napak v konzoli | – | – | – |
| tapini | kronometer 621 m: 18,7 s suho, 22,5 s dež, cilj in rezultati v redu. Prvi klic sovoznika ob štartu (opomba 14 m za štartno črto, avto stoji) | nizka | prvi klic prebrati že med odštevanjem (trebevic 82 m, vaoala 107 m: izven dosega, nespremenjeni) | #1342 (odprt osnutek, 3. 12.) |
| tatev | suho in dež čisto; en reševalni poseg v scenariju `car` | – | – | – |
| tianmen | dež: tekmec 9 se zavrti in obstane z nosom v ograji (s≈1426); plin 0,8, brez vzvratne, čaka 3 s na »Na progo«. Splošen vzorec AI ob zidu | nizka | AI ob zidu z nosom naprej: kratka vzvratna pred reševanjem (vedenje AI, ne fizika) | vodenje tekmecev → #1330 |
| trebevic | ozka cesta (6 m): v gneči 12 tekmecev več AI 2–8 m s ceste v S-ovinkih (s≈440–490, 700–730, 1337, 1486, 1963); dva obstaneta pri d≈±11 m, rešena po 3 s. Z 1–3 tekmeci čisto | srednja | AI v gneči ne prehiteva v S-ovinkih; če ne zadošča, manj tekmecev na ozki cesti (`maxRivals` 35 → ~12, samo z odločitvijo) | vodenje tekmecev → #1330; stiki → #608 |
| trebevic | dež: avtopilot (3 tekmeci) pri s≈3330–3385 (R≈28 m, spust za Draguljcem) zapelje 8 m široko, vstop 23 m/s; tekmec 5 s ceste pri 3449 | srednja | nižja hitrost AI in avtopilota v tem ovinku v dežju (profil hitrosti, ne fizika) | vodenje tekmecev → #1330 |
| tuzla | suho in dež, 2 kroga: vsi v cilju, boks (popravilo) v redu | – | – | – |
| ujarras | 1,09 km: tekmec 1,7 s s ceste pri s=339 (+4,2 m), samo suho; v demu 4 odpadli deli med AI | nizka | – | vodenje tekmecev → #1330 |
| vaoala | suho in dež čisto, cilj in rezultati v redu | – | – | – |
| zandvoort | »pod cesto« pri s≈800 in 3715 je samo 18° nagib (notranji rob nižji), ne padec skozi teren; 3 krogi, boks v redu | – | – | – |

Vse proge: mreža brez prekrivanja (najmanj 9 m med avti), noben avto ob štartu izven ceste, štoparica teče, znaki ovinkov in sovoznik (odprte ceste: klic 50–160 m pred ovinkom) ob pravem času, brez napak v konzoli, brez NaN, brez zastojev na vozišču (ni nevidnih zidov ali predmetov na cesti). Sličice v brezglavem brskalniku (programsko risanje) brez skokov nad 4× mediane.
