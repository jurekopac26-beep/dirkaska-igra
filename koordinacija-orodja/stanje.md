**STANJE PARTYSLO**

**ZA NALAGANJE** (najnujnejše prve)
1. **P15, tekmeci iz istega razreda: pripravljeno.** `ai/tekmeci-razred-P15-0101`, `b943141f7b59c628e38c9a1bfb613eb06b5ea8de`. Z `zbirna/krog16` brez sporov; po združitvi Node 93/93 z golden in gfx 2 do 6 zeleni. Rdeči že na osnovi: soj, telefon, world, world2, world3, world4. Ostalih 81 brskalniških po združitvi še teče. **Dodatek:** pribitek tekmecev za nadgrajen igralčev avto (odgovor uporabnika, vse težavnosti) je ločen commit na isti veji, `19a762d13a3091c219328d5d0096536cc40e2c27`; serijski avto in golden nespremenjena, test pribitka zelen tudi po združitvi s krogom 16, z oddanimi vejami brez sporov. Če še ni v krogu 17, vzemite ta SHA namesto osnovnega. V Monacu na super težki tekmeci pridobijo le okoli 2 %.

2. **P3c do P3i, vsebina in kartice kariere: pripravljeno.** `kariera/vsebina-P3c-0101`, `6457004877d111ea54f609c7634f698edf738ccb`. Napisi kariere so vedno angleški (odločitev uporabnika), videz kartic potrjen. 10 enotnih testov kariere in jezika pri koordinaciji zelenih, seja še 9 brskalniških. Brez sporov s krogom 16, P3, M0, P15, P20, P21, P22 in #685; spor samo s P1 v `js/game.js` (P1 ga reši pred predajo). Ne ponovljeno po zadnji spremembi napisov: menu-3, atlas-*, garaza-*, sola-nazaj. Slike: `slike/vsebina-P3c-0101`.

3. **P20, zimske gume s špicami: pripravljeno (brez garaže).** `fizika/gume-spice-P20-0101`, `e018a7c155761013530bce9c677448b62ea6ef4c`, vsebuje M0. 96 špic na kolo, videz potrjen; tekmeci imajo špice samo, ko jih ima igralec. Golden in povezani testi zeleni, z vsemi oddanimi vejami brez sporov. Manjka nakup in prikaz v garaži, pride po P2h. Predlog za lestvico: meja oprijema na ledu v `js/lestvica.js` naj bo 0,36 (zdaj 0,2 z rezervo), ni spremenjeno. Slike: `slike/gume-spice-P20-0101`.

4. **P21, varnostni avto ven: pripravljeno.** `popravek/varnostni-avto-P21-0101`, `0ea7ad46c7fcd3e0725c29f5a44efc38985935a0`. Po rdeči zastavi postavitev na startna mesta, tri luči in nov start. Povezani Node testi z golden pri koordinaciji zeleni po združitvi s krogom 16, brskalniški redflag, replay in flags pri seji; z oddanimi vejami brez sporov. Brskalniška testa world in perf nista pognana: risarske vrednosti za envalira, kanaba, kagerod in kotor se lahko spremenijo, ker so vozila ob progi odstranjena. Spor bo s P12 in P23, rešita ga ti dve. Slike: `slike/varnostni-avto-P21-0101`.

5. **P2, P2b in P2g, gumbi garaže, odhod skozi vrata, cene delov: pripravljeno.** `garaza/gumbi-P2-0101`, vzemite točno `0b203ee2c1cf6f521023e5e30b3842b064540cee` (na isti veji se nadaljuje P2h), vsebuje M0. Videz in cene (+25/+50/+100 %) določil uporabnik. Node testi garaže, cen in kariere pri koordinaciji zeleni, brskalniški pri seji. Z oddanimi vejami brez sporov; #685, P2c in P2j ga združijo pred svojo predajo. Slike: `slike/gumbi-P2-0101`.

6. **P2d, nov zaslon v garaži: pripravljeno.** `garaza/zaslon-P2d-0101`, `76d116b30344e46279905d0892576b51c48410f8`. Videz potrdil uporabnik, zaslon je 25 cm višje. Node testi garaže pri koordinaciji zeleni, 43 brskalniških pri seji; z oddanimi vejami brez sporov (#685 ga združi, P2c ima spor samo v `tests/README.md`). Omejitev: GOLJAT in MAMUT pri pogledu naravnost zakrijeta večino zaslona. Slike: `slike/zaslon-P2d-0101`.

7. **P18 Chapman, 1. krog in zid ob morju (P14): pripravljeno.** `proge/chapman-P18-0101`, vzemite točno `580952a086fcdecab7da145aa90303872d94c877` (na isti veji se nadaljuje 2. krog). Videz potrdil uporabnik. Chapman, stamp in shards zeleni pri koordinaciji; brez sporov z oddanimi vejami. Osvežite golden: chapman `crash/cs`, `formula/cs` in `world`; nočni krog ni pognan. Slike: `slike/chapman-P18-0101`.

**P22 s P13, vožnja s ceste: UMAKNJENO, NE ZDRUŽUJTE `ffad63ae9`.** Levo ob startu Chapmana breg avto spet ustavi kot stena (18 do 32 m/s). Seja popravlja, nov SHA sledi.

8. **P18 Spa, 1. krog: pripravljeno.** `proge/spa-P18-0101`, vzemite točno `2e13e8313c6ade5510f340ccf762e4e4c141040d` (na isti veji se nadaljuje 2. krog). Videz potrdil uporabnik. Pri seji zeleni spa, pits, ograje, gfx, stamp in hitrost; rdeč ostane `world` zaradi novega videza, zato osvežite del `world` v `tests/golden/proge/spa.json`. Slike: `slike/spa-P18-0101`.

9. **P18 Bâlea, 1. krog: pripravljeno.** `proge/balea-P18-0101`, vzemite točno `0f701b8b7a473286d2cb8da049c07bb139d9cfca`. Videz potrdil uporabnik. Balea, stamp in shards zeleni pri koordinaciji, brskalniški pri seji; z oddanimi vejami brez sporov. Osvežite `tests/golden/proge/balea.json` (skupine `-`, `rob`, `ao`, `vrsta-smreka`). Slike: `slike/balea-P18-0101`.

10. **Montréal, robniki in asfalt po resničnem kraju: pripravljeno.** `proge/montreal-robniki-0101`, vzemite točno `b8e6db0c973c3a41cd08154406c0a41d827bfce0` (P3c je že združen). Videz potrdil uporabnik. Montreal, montreal-robniki, stamp in shards zeleni pri koordinaciji; spor samo s P20 v `tests/shards.test.js` (oba vnosa ostaneta). Osvežite golden Montréal (7 prizorov) in `world`; `robniki-tla` rdeč že na krogu 16.

11. **P18 in P14 Koror, 1. krog: pripravljeno.** `proge/koror-P18-0101`, vzemite točno `c76f1d18e402da86b46cb6be6671e9f994749dca` (2. krog teče na isti veji). Videz potrdil uporabnik. Koror, stamp in shards zeleni pri koordinaciji; brez sporov. Osvežite golden koror in perf. Slike: `slike/koror-P18-0101`.

12. **P25, zavorne table samo na dirkališčih: pripravljeno.** `proge/zavorne-table-P25-0101`, vzemite točno `51db8d4287c70eeb833873f1e62f2d7449d20f84`. Hakone, hiva, zurich, stamp in shards zeleni pri koordinaciji; brez sporov z oddanimi (P11 jo združi pri sebi). Osvežite golden `world`: zurich, london, hakone, hiva. Slike: `slike/zavorne-table-P25-0101`.

P17 je v krogu 16. P3 s P3b (`3b1702b8f3`) in M0 (`c72d2b1bfe`) sta sprejeta in gresta v krog 17.

**Spori med vejami (preverjeno ob 05.27):** največ jih ima #685 (`avti/velika-vozila-685-0101`) z vejami garaže P1, P2, P2c, P2d, P2j (`js/garage.js`, `js/garage3d.js`), nato P2c s P2j. Kdor odda pozneje, pred predajo združi že oddane veje in spor reši sam. P22 in P15 sta z drugimi brez sporov, razen P15 s P24 v `js/game.js`.

**Že na `main`:** P19 in P2k (#2488, ae2d1297ea).

**Čaka na odločitev uporabnika:** nič.

Tapini čaka popravek ene ploskve in golden.

**Stara napaka, najdena pri #685:** `tests/sola-telesa-svet.test.js`, strel pri 100 m/s v parkiran avto v mestu (520.57, 182.90) gre 0,488 m v telo (meja okoli 0,41 m), po meritvi seje enako na `zbirna/krog16`. Test ostane nespremenjen in na veji #685 rdeč; popravi ga P28.

**Table CP, štart in cilj: uporabnik je izbral mešano** (CP platno, štart portal, cilj napihljiv lok, dirkališča mrežni most). Nadomešča odločitev 717 B s 27. 12. Delo: `proge/table-mesano-0101`, seja je ustvarjena ob 05.10.

1. 1. 2027 ob 06.33 (celotno stanje vsakih 15 minut, novosti takoj; tabla pregledana vsakih 5 minut)

- **Začeto na novo:** Montréal, robniki in asfalt ob 8. in 9. ovinku (`proge/montreal-robniki-0101`, 05.08); table mešano (`proge/table-mesano-0101`, 05.10). P25 zavorne table in nato P29 temne ceste (`proge/zavorne-table-P25-0101`, `meni/temne-ceste-P29-0101`, 05.41). P28 trki v avtošoli (`sola/trki-P28-0101`, 05.43). P6 meje VISOKE grafike in nato P8 NIZKA (`grafika/meje-P6-0101`, `grafika/nizka-P8-0101`, 05.49). P7 poškodbe Titana s cisterno in nato P10 nestalni testi (`trki/cisterna-poskodbe-P7-0101`, `testi/nestalni-P10-0101`, 05.52). N1 gozd v izletni coni in N2 obroči OSM (`proge/izletna-gozd-N1-0101`, `orodja/obroci-osm-N2-0101`, 06.05). N3 telefon, sence in N4 optimizacije prog (`grafika/telefon-sence-N3-0101`, `grafika/optimizacije-N4-0101`, 06.12).
- **Nova stopnja:** P23, luč zdaj poči kot šipa (`6a55e81ff`); slike za uporabnika sledijo.
- **Dela:** 29 zagnanih sej in koordinacija; novih račun hkrati ne sprejme.
- **Končano:** P2, P2b, P2d, P2g, M0, P3, P3c do P3i, P15, P20 (brez garaže), P21, Chapman, Spa in Bâlea (1. krog), P19, P2k, P17 (glej »ZA NALAGANJE«), pregled nedokončanih sej.
- **Prve naložene stopnje (še niso za main):** M0 `garaza/motorji-osnova-M0-0101`, P1 `popravek/garaza-razbit-P1-0101`, P2c `garaza/kliki-P2c-0101`, P2d `garaza/zaslon-P2d-0101`, P3 `kariera/zemljevid-P3-0101`, P3c do P3i `kariera/vsebina-P3c-0101`, P12 `trki/parkirani-P12-0101`, P15 `ai/tekmeci-razred-P15-0101`, P16 `ljudje/gledalci-P16-0101`, P23 `popravek/luci-stekla-P23-0101`, P2j `garaza/spojlerji-P2j-0101`, P11 `trki/predmeti-P11-0101`, P24 `promet/pasovi-P24-0101`, proge chapman, koror, pikes, pikesg, zurich, tapini, mapileng, aguascalientes, balea (`proge/<proga>-P18-0101`).
- **Veje:** vse tekoče naloge so zdaj že vsaj enkrat naložene (4.40).
- **V delu, popravki:** P1, P2 (gumbi: izbran predlog A, nato P2b, P2g, P2h, P9), P2c s P2f, P2i, P2l do P2o, P2d (popravek), P2j, P3 s P3b, P3c do P3i, P11, P12, P15, P16, P20, P21, Chapman, Spa in Bâlea (1. krog), P23, P24.
- **Motorji posameznih vozil (P2e):** osnova M0 je predana; lastni motor manjka še 51 vozilom (do takrat imajo samodejnega v karoseriji). Začnejo po popravkih in progah. Stara napaka, ni iz M0: zajemalka zraka pri vozilih slonmt, goljat in muscle ob odprti haubi lebdi; gre v P2e.
- **Pregled nedokončanih sej** je končan: tabela `nedokoncane.md` na veji `koordinacija/nedokoncane-0101`, 13 starih sej arhiviranih. Nenaloženo delo imajo še seje za santoantao, kildare, katu, trke in rastje; te ostanejo odprte.
- **#685, pet velikih vozil:** uporabnik je ob 4.51 izbral 15 % nižje cene (okoli 442.000 do 646.000), ker bi pri 10 % kariera trajala 140 zmag (meja 136). Nagrade ostanejo. Veja `avti/velika-vozila-685-0101`, 5 commitov iz `avti/velika-vozila-b-2612` je prevzetih; sledijo še sličice s celimi strehami.
- **V delu, grafika (1. krog):** chapman, monaco, pikes, pikesg, zurich, koror, tapini, spa, mapileng, aguascalientes. Seja balea je preizkus treh prog hkrati: balea, batangas, bathurst.
- **Stoji:** motorji P2e (osnova predana, čakajo na prosto mesto), 16 pripravljenih prog in 50 še neustvarjenih. Razlog: omejitev hkratnih sej.
- **Naslednje ob prostem mestu:** proge (1. krog), nato motorji po M0.
- **Odločitve uporabnika se izvajajo:** do 3 proge na sejo (najprej preizkus), najprej 1. krog povsod, P2k predlog 1, P2 predlog A, P2d predlog A.

Prebrano ob 06.19: **novo naročilo uporabnika, oblaki v višini:** na Pikes Peaku se vrne stari oblak čez cesto (4010 do 4520 m), enak pas oblakov dobijo vse proge, ki gredo v višino, samo na enem delu proge. Veja `proge/oblaki-visina-0101`, dela seja balea; batangas in bathurst se vrneta v vrsto.

Prebrano ob 06.14: uporabnik je potrdil Montréal, Spa, Bâleo, Pikes Peak makadam in promet (P24). **Novo naročilo: več krogov grafike na brezplačnih progah** (chapman, monaco, pikes s pikesg, zurich, koror, tapini, spa, mapileng), ker so najpomembnejše; vsak krog je svoj SHA. Druge proge ostanejo pri 1. krogu.

Prebrano ob 05.24: M0 sprejet, odstranjen iz ZA NALAGANJE; Chapman in P22 prideta naslednja.

Prebrano ob 05.15: P3 sprejet, odstranjen iz ZA NALAGANJE; M0 je pripravljen, P15 pride pred krog 17.

Prebrano ob 05.04: P20, špice malo večje (poslano seji).

Prebrano ob 05.03: P3c do P3h potrjeno, napisi vedno angleški (poslano seji).

Prebrano ob 04.56: #685, cene 15 % nižje (poslano seji).

Prebrano ob 04.50: P19 in P2k na `main`, P17 sprejet; odstranjeni iz ZA NALAGANJE. P20, več manjših špic (poslano seji).

Prebrano ob 04.47: P2d, zaslon v garaži potrjen, gre samo še malo višje (poslano seji).

Prebrano ob 04.45: uporabnik je potrdil gumbe v garaži in odhod skozi vrata (P2, P2b).

Prebrano ob 04.41: uporabnik je potrdil zemljevid kariere (P3) in odločil o brezplačnem delu ter odpiranju RALLY in STREET RACE (P3i); vse je poslano sejama.

Prebrano ob 04.38: odgovor o tablah (mešano) prevzet in vpisan v seznam. Uporabnik je še buden in odgovarja na kartice.

**Urnik prebran in poslan vsem 29 tekočim sejam (4.35).** Do 10.00 polno delo, od 10.00 samo dokončanje in testi, ob 11.00 vse predano, od 11.30 do 18.00 največ 5 sej. Brez uporabnikovega odgovora se po priporočenem ne začne.

Prebrano ob 04.31: nove smernice (pits v `zbirna/krog16`, #685 prevzame partyslo, stari odgovori). Uporabnik je odgovoril na vseh 34 starih vprašanj s 26. 12.; po primerjavi jih je 29 že na `main`, zato se ne začnejo znova. Novo delo ostane samo: sličice vozil z odrezanimi strehami (`popravek/slicice-streha-2612`, ni na `main`; gre s #685), Monaco brez snega (seja monaco), Montréal (gume čutijo robnike samo na pravih mestih, asfalt ob 8. in 9. ovinku; izrecna odločitev uporabnika, čaka na mesto) in spojlerji (P2j). Oblaki v višinah so samo v `zbirna/krog16` (#2487): uporabnik jih potrjuje, želi pa jih več; to je za pozneje in združitve ne zadržuje. Jesenski sneg na Bâlei: da. Odgovori »še bolj« za proge se upoštevajo v 1. krogu P18.

Prebrano ob 04.30: šipe pokajo postopno, vse so počene šele pri popolnoma uničenem avtu (dela P23).

Prebrano ob 04.25, odgovori uporabnika: P15 potrjen (čaka zelene teste); P23 popravek, luč se razbije kot šipa; P2g +25, +50, +100 %; pešci v prometu se vedno umaknejo (dela P24, ureja `js/core.js`; P16 ga ne); spojlerji z večjimi razlikami (P2j). Vse je poslano sejam.

Prebrano ob 04.01: »Tempo« je poslan vsem sejam: brez širitve treh prog (preizkus se konča po 1. krogu), brez novih sej za grafiko, vsak test enkrat, slike samo za zbirno kartico. Prosta mesta dobijo popravki, P21 že dela, naslednji je P25.

Seznam nalog, vej in datotek ter navodila sejam: veja `koordinacija/partyslo-0101`.


---
_Generated by [Claude Code](https://claude.ai/code)_

