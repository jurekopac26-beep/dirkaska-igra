**STANJE PARTYSLO**, 1. 1. 2027 ob 16.21. Ta zapis je hkrati predaja in se osveži vsakih 15 minut.

**Urnik (nov ob 13.55, prejšnji ne velja):** nobenih novih krogov grafike in novih nalog. Seje oddajo delo do 14.10 in končajo. Dela samo združevanje in največ 2 seji za rdeče teste. Na `main` gre krog 17, nato 18, nato 19. Krog 19 je zaklenjen; poznejše potrditve so v krogu 20. To je popolna predaja.

**Združevanje in `main`: do 19.00 partyslo, ena seja.** Drugi računi naj na `zbirna/*` in `main` ne potiskajo. Ob 19.00 prevzame jure.kopac26. Postopek: komentar 8274907808 na #2406.
- **`main`** = krog 16 (`9f1cafa6e3`). Nočni krog 53111055736 (9 rdečih delov) je pregledan, popravki so v krogih 17, 18 in 19.
- **Krog 17, PR #2489** (`1461f39198`): prejšnja zagona sta padla samo pri `kariera-odziv` (del 8, čas odprtja kariere). Popravek `1461f39198` (mirna slika prva, 3D svet šele potem) je prvi dotik skrajšal s približno 2000 na 1043 do 1362 ms, meja je 1000. Drugi popravek `2e478468f8`: prehod se začne s prvo sličico. Videz je enak, lokalno vseh 17 preverjanj zelenih. Teče CI, zagon 53157980941. Ko je zelen: squash z naslovom PR in praznim opisom, nato most v krog 18, 19 in 20 (prenese tudi popravka). Meje testa ne rahljaj.
- **Krog 18, `zbirna/krog18`** (`19f385bfc1`): golden končan; popravljena `pikes-hribi` in `pikes-ovire`. Lokalno zeleni `menu-2`, `menu-3`, `crash`, `parkirani`, `zasluge`, `pikes`. Nato: most po krogu 17, PR, CI, squash.
- **Krog 19, `zbirna/krog19`** (`a62bb0532c`): zaklenjen ob 14.33, združen s krogom 18. Lokalno zeleni `deli-6`, `golden`, `world`, `world2`, `world3`, `parkirani`. Popravek testov `a62bb0532c`: Spa (`world4`) bere stalno barvo slik, da posnetek ni odvisen od računalnika; Monaco ima 131 parkiranih avtov, spodnja meja 120 namesto 140, ker je po OSM tam trg za pešce. Golden samo za Spa (zagon 53154173032): posnetki narejeni, čaka samo združitev na vejo; med tem ne potiskaj na vejo. Manjka: `world4` za Spa, most, PR, CI, squash.

**Potrjeno in že v krogu 19:** Aguascalientes 1. in 2. krog, Monaco 1. krog, lasnica in zima, Mã Pí Lèng 1. krog in meglica globoko v kanjonu, Spa 2. krog, Zürich 1. krog, Tapini 1. krog, makadam Pikes 1. krog, okvirji šip, P2, P2h, P2j, P7, P10, P22 (prvi del), P28, N2, N3, N4, velika vozila #685.
**Krog 20, `zbirna/krog20`** (`dbdbb70f03`), sestavljen iz današnjih potrditev:
- **Vse kartice do 110 so potrjene**; vse gre v krog 20 (`zbirna/krog20`). Združeno: P6, P11, P30, P22 (prvi del), N1, Table START, oblaki na petih progah, drobno3 in proge Buriram, Biķernieki, El Jem, Aguascalientes (luže), Caracoles, Pikes makadam 3., Bâlea, Chapman 3., Envalira, Spa 5., Monaco 3., Chamarel, Mã Pí Lèng 4., Canaries, Tapini 5., Zürich 4., Pikes 5. s popravkom proda.
- **Potrjeno, a še brez želenega popravka:** 97 Chapman dež (`b8b1780765`): mavrica ne čez bližnjo skalo; 104 Koror (`f1b37a545b`): grmi na travi svetlejši in mehkejši; 96 Ella (`bbcc2ff149`): oranžne zaplate bolj slamnate in zelene; 108 Zürich: krošnje ob reki manj nad cesto; 110 Pikes: lišaji manj pisani.
- 73 P2c (`2fe0aa9c22`): potrjeno, spori v 8 datotekah garaže, samostojna naloga.
- 91 in 106 P22 (`ea496fbf94`): potrjeno z željo: nevidno ograjo, v katero se avto zaletava z iskrami, odstrani; avto zapelje naprej in začne se odštevanje do vrnitve (`trki/voznja-s-ceste-P22-0101`).
- 83 P8 (`59d979284e`): potrjeno drugače. Če je izbran sneg, naj bo tudi 5 do 30 % proge zasnežene in bele, tam je oprijem slabši; pri progah v višino na vrhu; sledi v snegu naj ostanejo ves čas. Nova naloga.
- 102 oblaki: potrjeni za vse gorske proge; zdaj so na petih, razširitev je nova naloga.
- **V krogu 20 še manjka:** `node tools/trki/ovire.js --zapisi` in oddaja `js/data/ovire.js`, povezani testi, golden po krogu 19, most, PR, CI.

**Veje prog (`proge/<proga>-P18-0101`, slike na `slike/…`), glava in kaj manjka:**
- chapman `66090673dc`: zadnji v celoti preverjeni krog je 4. (`590a3b7206`); 5. krog ima samo nove bore. Manjka: rob skale pri 2060 m levo, črta na stiku skale pri 3800 m levo, zapis; bori premaknejo zaporedje `Math.random` (popravi ali upoštevaj pri golden); 24 povezanih testov ni teklo
- monaco `ecc8f6e252`: 4. krog ni dokončan: če stavba 920–1010 m ni dobra, velja `c38ef2408c`; manjkajo testi, slike k4, zapis, ploščad 1440 m ponoči, vreme med dirko. Parkirišča 2888–3059 m ne vračaj (trg za pešce po OSM 941748453)
- pikes `a4b419e715`: 5. krog oddan (kartica 110). Limetno zelen prod ob zbiralniku je popravljen (`a4b419e715`, preverjeno; na `main` samo s tem popravkom). Manjkajo manj pisani lišaji, `gfx2`–`gfx6`, spomin, čas nalaganja, golden `world`; 6. krog je samo načrt
- pikesg `0a48c8852c`: 4. krog končan (`0a48c8852c`, slike `k4-` na `slike/pikesg-P18-0101`), kartice še nima; zeleni stamp, pikesg, tla-nizka, gfx, perf. Prvo naslednje: bolj zelena pobočja 1640/2640/3100 m (želja uporabnika), nato senca 3700 m in črta 1640 m desno; spoj preizkušen samo s krogom 16
- zurich `44d5c82e0a`: 5. krog ni dokončan (višine hiš, hiše ob ograji, dve cerkvi, tla ob progi): manjkajo slike, `tramvaj-dirka`, obremenitev, povezani testi; do takrat velja 4. krog. Vprašanje: cesta leži marsikje nad pravim terenom (mediana 3 m, Bahnhofstrasse do 9 m); predlog je pustiti
- koror `00fb6c0a30`: 5. krog ni dokončan: pregled barve grmov, testi, perf, zapis »Štirinajsti krog«, slike k5; do takrat velja samo 4. krog
- tapini `201618213f`: 6. krog končan (koda `a5b66a2f2e`, zadnji commit samo zapis; slike `k6-` na `slike/tapini-P18-0101`), kartice še nima; čas slike na NIZKI pri 280 m po uri +20 %, pri 430 m +11 %
- spa `42814a96f0`: 6. krog ni dokončan: ogled resja v dežju, ponoči in na NIZKI, podrobnosti ob asfaltu (odtok 6585 m, reže 5050 in 6360 m, jašek 5927 m), rob trave pri 5000 m; `spa101` ni tekel
- mapileng `9a56f3bbec`: 5. krog končan (koda `86cc181584`, slike `k5-` na `slike/mapileng-P18-0101`), kartice še nima; `mapileng`, perf in ovire zeleni; manjka celoten krog povezanih testov; 6. krog ni začet (vzrok in predlog v `docs/proge/mapileng.md`, »krog 22«)
- ella `fc873aa8ed`: 2. krog ni dokončan: njive 1668 in 2000 m, deblo 1668 m, vsi testi, slike; preverjen je 1. krog (`bbcc2ff149`)
- batangas `82972b8573`: ni dokončan, ni za združitev: šopi 3000 m in krošnje 2600 m v dežju, vsi testi
- cusco `25d8c84fb2`: ni dokončan: pogled krošenj, NIZKA, testi, zapis, zasluge, slike
- dades `eff04efe4f`: 1. krog, koda oddana; manjkajo testi na zadnji glavi, slike končnega stanja, NIZKA/dež/noč, zapis; odprto: drevesa A/B/C in kamniti parapeti (stikalo `PAINT`)
- gudauri `28b6ee6cc5`: 1. krog ni dokončan: v dežju film prekrije peščene ceste, drobca trave pri 500 m, testi, slike; popravka ograje K1732/K1715 nista na `main`
- hafit `73aa6b3087`: 1. krog končan, 29 testov Node in perf zeleni; manjka 20 brskalniških testov in golden `world`; potrditi betonsko ograjo namesto jeklene in ožji ločilni pas; kartice še nima
- hakone `d2bd3ac45f`: 1. krog, koda končana; na zadnji glavi manjkajo brskalniški testi in 12 poletnih slik
- hiva `ede490f213`: ni dokončan: vsi testi, stamp, čas slike, pregled, zapis; slike posnemi na novo
- isalo `75b3ae298a`: 1. krog končan in zelen razen golden `world`; kartice še nima; `proge/isalo-gledalci-k1710-3112` ni na `main`, možen spor v `js/world-isalo.js`
- ghoufi `651c95a2d8`: 1. krog, koda končana; Node, gfx, ograje, perf zeleni; manjkajo slike, `gfx2`–`gfx6`, `world2`–`world4`, golden; čas slike na NIZKI 1,12 (cilj 1,08)
- trki/voznja-s-ceste-P22-0101 `ea496fbf94`: končano, pregled 30 prog; brskalniški testi lokalno niso tekli
- popravki/drobno3-0101 `a6b31d4743`: končano; golden `world` za pikes in pikesg
- vreme/changing-P30-0101 `d8b5e136d1`: do `21793e503f` končano (kartica 72). Zadnja glava (luže ne na ledu) ni preverjena; manjka pljusk pozimi, rožnat sneg, mavrica, `world-visina.js`; spor z drobno3 in oblaki
- proge/oblaki-visina-0101 `b78dc4e9e5`: manjka potrditev videza, golden `world` za 28 prog in pikes, slike Mã Pí Lèng in Pikes na krogu 19, čas slike na VISOKI; niso tekli atlas, garaza-zastave, gfx, kariera, ljudje, menu, ograje, sled-zemlje
- grafika/nizka-klici-0101 `32f68438fb`: ni dokončano: 7 prog je pod mejo; manjka Kildare, Tianmen, Sakhir, testi, raven SREDNJA; `tekmeci` in `gneca-sence` rdeča na VISOKI pri Monacu (907 tisoč oglišč, meja 900)
- garaza/spojlerji-P2j-0101 `15349b8f0b`: vseh 260 testov pognanih; nov padec `luci-stekla` 1 od 44 (tekmec ev, razbita luč), vzrok neznan; world2 in world3 še primerjaj s krogom 19
- trki/predmeti-P11-0101 `9bc3b0ae55`: koda kot `39f7fd59cf`, predaja v `docs/predaja-P11.md`; manjka Killar skale 2378 in 2452 m brez trka, ponovitev celotnega testa; stebri velikih tabel in portalov so brez trka na progah brez nevidne ograje
- grafika/meje-P6-0101 `4f1e70998a`: preverjena potrjevana glava je `99449145c1`; na zadnji so novi lažji daljni tekmeci: tekmeci, rastje, ekipa, zatikanje zeleni; manjka `gneca-sence` (prekinjen), memory za Gudauri, shards, meritev z novimi avti

**Opombe za združevanje (krog 20):**
- Table: po spoju `node tools/trki/ovire.js tapini --zapisi` in oddaj `js/data/ovire.js`; pri `docs/odlocitve.md` obe strani; golden `world` za 68 prog.
- N1: spor v `js/world.js` pri `im.userData.vb`, obdrži oba stavka. Spa: ob sporu obdrži `addM(gl, crMat)`. Oblaki: spori v `tests/golden` se vzamejo iz kroga, nato `golden.yml`.
- P11: spori `world-envalira-dan.js`, `world-kagerod-dan.js`, `tests/shards.test.js`; debla nad 10 cm so trdna, tanjša debla, table in znaki se podrejo.
- Zasluge pred `main`: El Jem (dve fotografiji CC BY-SA), Cusco (CC BY-SA 4.0), Gudauri (CC BY-SA), Biķernieki (Sentinel-2).
- Predlogi vremena med dirko, če jih seje ne oddajo: Koror `dez3 0,56–0,63, dez1 0,63–0,68`; Mã Pí Lèng `nevihta 0,46–0,50, dez3 0,50–0,56, dez1 0,56–0,60`; Tapini `nevihta 0,52–0,56, dez2 0,56–0,64, dez1 0,64–0,68`. Spa (`7d9c07c7d2`) in Chapman (`b8b1780765`) ga imata; Monaco in Zürich še ne.
- Chapman 4. krog: golden `world` v `tests/golden/proge/chapman.json` in blok v `perf.json`.
- `cesta` na krogu 19: rdeč samo Kildare, ker je test štel bela kolesa parkiranega avta za barvo na cesti; popravek testa gre na vejo po golden.
- Fizika 2: načrt je končan, samo dokument, brez kode: https://github.com/jurekopac26-beep/dirkaska-igra/blob/fizika/fizika2-nacrt-0101/docs/fizika2.md. Odprtih je 9 odločitev (razdelek 10). Klasična in Nova ostaneta nespremenjeni, privzeta Klasična.

**Želje za kasneje (ni nujno):** **P30 (kartica 72, potrjena možnost 2): mrak naj ne bo toliko rožnat, združeno brez tega popravka**; Mã Pí Lèng pobočja manj pegasta; Bâlea skalna stena manj črtasta; Koror grmi svetlejši in mehkejši; Zürich krošnje ob reki manj nad cesto; Ella oranžne zaplate bolj slamnate; Pikes lišaji manj pisani; mavrica ne čez skalo; temne luže na ledu in rožnat sneg; Bathurst še ni začet.

**Znano:** `world` golden je rdeč na vseh vejah z novim videzom do osvežitve v krogu (samo `golden.yml`). Nenaloženo delo imajo še seje za santoantao, kildare, katu, trke in rastje; ostanejo odprte.

Seznam nalog, vej in datotek: veja `koordinacija/partyslo-0101`, `seznam.md`.

---
_Generated by [Claude Code](https://claude.ai/code)_