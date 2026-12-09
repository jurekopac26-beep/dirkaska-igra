# Načrt: deli za vse avte, posebna risba za vsako možnost (9. 12. 2026)

Odločitev uporabnika (#1626, »C. Če bo treba, prestavimo 1.0, to mora biti notri«): vsak del in vsaka od 16 možnosti dobi posebno risbo za vsak avto. Brez kode igre; to je načrt in ocena za kartico na strani Odločitve.

## Dejansko stanje (preštel v kodi, 9. 12.)
- **Avtov:** 55 datotek v `js/cars/`, od tega 10 prometnih (`promet`, 9 × `p…-x`) brez delov. **Igralnih 45** (meja 1.0 je 45 po odločitvi 4. 12.; cilj 50 je odpadel).
- **Elementov:** 40 v `js/data/deli.js`; **na avtu se jih riše 38** (brez `barva` in `servis`), vsak 16 možnosti = 608 risb na avto, **640 možnosti v seznamu**. »55 × 38 × 16« = 33.440 je zgornja meja s prometnimi avti; **resnično 45 × 38 × 16 = 27.360 risb**.
- **Mesta (`mounts`) v `js/cars/<id>.js`:** štetje ključev da 1079 od ~1665 možnih (65 %; nekateri elementi na kakem avtu ne pridejo v poštev, štetje je spodnja meja). **30 avtov ima 26–36 mest**, 3 srednje (BIZON 20, BLISK 17, STRELICA 17), **12 avtov samo 2–6** (GAMS, KUNA, MERJASEC, MRAVLJA, OREL, OSA, RIS, ŠAKAL, TUR, VIDRA, VRAN, ZRCALNI VLAK). Manjka do ~590 mest.
- **Kako je zdaj:** vsaka možnost je parametrična: `js/deli/*.js` (~1800 vrstic, `DELI.add`) nariše vseh 16 po mestu avta (mere, `shape`, `win`, `cells`, `fit` …); lasten obris ima že 42 avtov. Lastne risbe vsake možnosti na vsakem avtu ni: isti slog, prilagojen merami.
- Meje (`docs/deli.md`, točka 6): deli so samo na igralčevem avtu (rivali serijski), telo se predpomni; do +300 trikotnikov na element, vsi skupaj ~+3000; Spa z vsemi najtežjimi deli 238 klicev, 606 tisoč oglišč (meja testa 256 / 705).

## 1. Kaj je »posebna risba« (tri ravni)
- **R0 (zdaj):** skupna risba, prilagojena z merami mesta.
- **R1 po meri:** obris, pritrdišča in barva iz oblike tega avta (obris luči, steklo vrat, razdelitev pokrova, nosilci na robu karoserije); možnosti so videti drugače na vsakem avtu.
- **R2 ročna:** risba te možnosti narisana posebej za ta avto (lastna geometrija).
- **»Končano«:** vsaka možnost na vsakem avtu je vsaj R1; R2 samo, kjer R1 vidno ne ustreza (stoji v zraku, reže karoserijo, ne leži na ploskvi).

## 2. Samodejno ali ročno
- Samodejno iz modela (`K.topY`, loki koles, obris, odbijači): mesta in R1 za ~25 elementov (krilo, aero, ogledala, vrata, streha, antena, lovilci blata, vlečne kljuke, zavore, matice, platišča, nalepke, črte, številke, zamašek): **60–70 %** risb.
- Ročno: **15–25 %** (~260–430 od 1710 sklopov »avto × element«): luči (obris), maska, hauba, prtljažnik, žaluzije, zajemalke na nenavadnih karoserijah (tovornjaki, ZRCALNI VLAK, JASTREB, raketni in dirkalni avti).
- Skriti deli (filter, turbo, akumulator, vzmeti …): prostor motorja pri električnih avtih in vlaku drugačen; ročno ~10 avtov.

## 3. Koraki (vrstni red, merila, slike)
1. **Mesta na vseh 45 avtih:** najprej 12 avtov z 2–6 mesti, nato 3 srednji. Končano: 38/38 (kjer element pride v poštev), `tests/deli.test.js` zelen, serijski avto trikotnik za trikotnikom enak.
2. **Samodejna prilagoditev** v `js/deli/*.js`: R1 iz oblike avta. Končano: tabela 45 × 38 z ravnjo vsakega sklopa.
3. **Plošča za pregled** (`tools/deli-plosca.mjs`): slike s kamere za avtom, serijski proti 16 možnostim, po avtu in elementu. Uporabnik potrdi **po skupini avtov** (ne po avtu).
4. **Ročni popravki R2** po seznamu napak s plošče. Končano: slike potrjene, pregled delov 0 napak.
5. Zbiranje po skupinah (tovornjaki, dirkalni, mali, terenski; kot »avti na raven KOLIBRIJA«), en PR na skupino, na `main` čim prej.

## 4. Grafika in velikost
- **Klici risanja in oglišča:** `tests/golden/perf.json` (≤ ~300 klicev, ≤ ~900 tisoč oglišč) **ne raste**: deli so samo na igralčevem avtu, meje po elementu ostanejo (Spa najslabše 238 klicev, 606 tisoč oglišč). Kamera samo `chase`; fizika vožnje se ne spreminja.
- **Velikost:** R1 ~+30–60 vrstic na avto, R2 ~+15 vrstic na ročni sklop: skupaj **~+5–9 tisoč vrstic, ~+250–500 KB** izvora (`js/cars/`, `js/deli/`); naloži se samo ob garaži in dirki, po skupinah avtov v ločenih datotekah.

## 5. Ocena (ocena, ne meritev)
- **Merilo iz preteklosti:** 30 avtov na raven KOLIBRIJA ~47 h; skupina »teren« (4 avti, 31–35 mest, pregled delov) ~2 koledarska dneva; JASTREB (36 mest) ena seja.
- **B:** ~**70–80 sej** (~15 mesta, ~20 samodejno + plošča, ~40 popravki R2). Pri 10–15 sejah hkrati **8–10 koledarskih dni**; pri 30 hkrati 5–6 dni, a ozko grlo je potrjevanje slik in vrsta združevanja (do 6 PR na paket).
- **A (vse ročno):** 1710 sklopov × ~25 min ≈ 710 h ≈ **240–260 sej**; pri 30 hkrati ~9–10 dni čistega dela, realno **3–5 tednov** (poraba 100 % na teden, O-6-1; potrjevanje 1710 vrstic slik; konflikti).
- **Tveganja:** (1) od 15. 12. samo proge in popravki (O-28-3): potrebna izjema; (2) obseg potrjevanja slik; (3) TITAN, KAMEN, CISTERNA, ZRCALNI VLAK in GOLJAT: roka v garaži ne seže do koles (`docs/garaza-animacije.md`); (4) avti, ki se še spreminjajo, lomijo mesta.

## 6. Ali gre v 1.0 (kandidat 15. 1. 2027, izid 1. 2. 2027, cilj 23. 12. 2026)
- **B:** gre v kandidat 15. 1., če se začne do 11. 12. in dobi izjemo od 15. 12. Cilj 23. 12. se za vse avte ne ujame: **cilj na 8. 1. 2027**, kandidat in izid ostaneta. Če je do 4. 1. manj kot 80 % R1, ostanek v 1.1.
- **A:** 1.0 se prestavi: kandidat ~12. 2., izid ~1. 3. 2027 (+4 tedne).
- **C:** gre v 1.0 brez prestavitve (15 avtov celotna posebna risba do 23. 12., ostalih 30 R0 + mesta, dopolnitev v 1.1).

## 7. Možnosti obsega
| | Obseg | Seje | Dnevi (10–15 sej) | 1.0 |
|---|---|---|---|---|
| A | vse R2 ročno, 45 avtov | 240–260 | 20–30 | kandidat ~12. 2., izid ~1. 3. |
| **B (priporočilo)** | mesta povsod + samodejni R1 + ročni R2 kjer slika ne ustreza | 70–80 | 8–10 | cilj 8. 1., kandidat 15. 1., izid 1. 2. |
| C | najprej 15 avtov v celoti, ostali mesta + R0 | 30–35 | 4–5 | brez prestavitve, ostali v 1.1 |

**Priporočilo: B.** Vsak del na vsakem avtu je videti po meri, kjer igralec razliko opazi, in izid 1. 2. ostane. A za razliko, ki bi jo pri večini možnosti komaj opazili, prestavi izid za ~4 tedne; uporabnik lahko kljub temu izbere A (dobesedno).

## Odprte odločitve
1. A / B / C. 2. Izjema od O-28-3 za delo na delih po 15. 12. (B). 3. Cilj 23. 12. na 8. 1. (B).
