# Svetloba in sence (25. 12. 2026)

Naloga z #2308 (razdelitev grafike, partyslo): sonce in nebo, barvno preslikavanje, sence, senčenje ob stiku s tlemi; dan, večer in noč. Veja `grafika/svetloba-2512`. Fizika, potek cest, kamera in datoteke prog so enaki kot prej; tudi klici risanja in oglišča skoraj enaki.

## Kaj je novo

- **Sonce, nebo, odboj od tal** (`js/render-svetloba.js`): osončena tla vržejo na steno ali krošnjo približno toliko svetlobe kot nebo; prej je bilo vse, kar gleda stran od sonca, skoraj črno. Sonce se neba prišteje kot svetloba (koren vsote), zato poševne ploskve niso prežgane. Ravna tla ohranijo barvo.
- **Osvetlitev:** opoldne povsod približno enako svetla ravna tla, zvečer se oko napol privadi. Svetla tla (pesek, sneg) dobijo manj, da ostane zrnatost.
- **Svetli toni** se nad 0,8 mehko umirijo pod belo in obdržijo barvni ton; pred meglico, za senco oblakov.
- **Dež:** svetloba sonca gre v oblačno nebo, sence skoraj izginejo. Nebo, ki se zrcali v lužah, se posvetli skupaj s tlemi (`WET`), da luže na mokrem asfaltu ostanejo vidne.
- **Sence** (`js/render-senca.js`): zvezen mehak rob, mirna mreža, svetlobne pege skozi krošnje, senca tudi za drevesa ob cesti, ki jih proga postavi brez nje, in za oddaljena drevesa, narisana kot slika. Senčilniki vseh vrst senc (krošnje, črede) nastanejo že za nalagalnim zaslonom, ne ob prvem srečanju na cesti. Palma iz posameznih listov (`geometry.userData.open`, zdaj na Kororju) meče celo senco, brez dodatnih lukenj.
- **Avto na tleh** (`js/render-stik.js`): mehka senca neba po obrisu avta in priklopnika.

## Kje se nastavi

| Kaj | Kje |
|---|---|
| osvetlitev dneva `DAY`, `EXP_MAX`; svetla tla `PALE_G`, `EXP_PALE`, zimski sneg `EXP_SNOW` | `P` v `js/render-svetloba.js` |
| odboj od tal `BNC`, `LIT`, `PALE`, sneg `BNC_S` | isto |
| večer `EVE`, `EVE_MAX`, `EVE_S`, barvi `EVE_T`, `EVE_SH`, `EVE_K` | isto |
| dež `CLD`, `CLD_R`, nebo v lužah `WET`; najtemnejša površina `FLOOR`; svetli toni `KNEE`; krivulja `CRV` (samo VISOKA) | isto |
| pege skozi krošnje `LEAF`, najnižje drevo s senco `TREE`, razdalja od ceste `NEAR`, korak okvira `KEEP` | `js/render-senca.js` |
| velikost in moč sence pod avtom `CAR` | `js/render-stik.js` |
| barva in moč sonca ter neba ene proge | `look` proge (`sun`, `sunI`, `sky`, `gnd`, `hemiI`, `sunOff`), kot prej |

V odprti igri (konzola): `Render.ext.svet.P.DAY = 1.3`, nato drug del dneva in nazaj; `LIN`, `KNEE`, `FLOOR` in `CRV` veljajo takoj. `Render.ext.svet.debug.on = 0` pokaže staro luč.

## Kaj upoštevati pri progah

- Pod drevesa, hiše in avte ne dodajaj temnih lis: prava senca, trakovi ob stenah (`aoWorld`) in senca neba pod avtom so že tam.
- Temnih barv krošenj in skal ni treba svetliti na roko (dvigne jih `FLOOR`), zelo svetle (nad 0,8) pa izgubijo zrnatost.
- Povprečna svetlost `look.gnd` nad 0,6 pomeni sneg ali pesek in nižjo osvetlitev (Koli, Envalira, Lusail, Sakhir, Giza).

Nova svetloba velja povsod, tudi na progah Monte Carlo, London in Koli (uporabnik, 27. 12. 2026, vprašanje 716: A).

## Česa plast ne spreminja

- Zamrznjenih prog (razen Monaca, `PLUS`), menija, izložbe in garaže: primerjava po slikovnih točkah 0,000 %.
- Noči: ulične luči in žarometi so svoje delo; ponoči velja samo dno najtemnejših barv.
- Avtov (lak ima svoj senčilnik) in snovi z lastnim senčilnikom.

## Meritve

Povprečje 15 mest (Monaco, Chapman, Zürich, Llogara, Trebević na 300, 1200 in 2400 m), 844×390, kamera za avtom, prej → potem:

| Podrobnosti | Klici | Oglišča (tisoč) | JS (ms) | Risanje (ms) |
|---|---|---|---|---|
| NIZKA (telefon) | 75,1 → 75,2 | 358 → 359 | 3,6 → 3,8 | 80 → 84 |
| SREDNJA | 83,5 → 84,0 | 415 → 418 | 4,0 → 4,1 | 85 → 92 |
| VISOKA | 102,9 → 104,4 | 635 → 646 | 4,8 → 5,0 | 129 → 143 |

Risano brez grafične kartice, zato velja samo razlika; na pravem telefonu ni merjeno. Senca bere sliko senc 16-krat na točko (prej 17-krat). Proračun za telefon (`tests/browser/perf.test.mjs`, Chapman, Zürich, Llogara, Trebević): največ 190 klicev in 634 tisoč oglišč (prej 188 in 634).

### NIZKA (27. 12. 2026)

Na NIZKI se trije dodatki na piksel (seštevek sonca in neba, najtemnejša ploskev, mehko rame svetlih tonov) ne prevedejo v senčilnik (`SV_LOW`); senčilnik je tak kot na `main`. Odboj od tal, osvetlitev, večer in oblaki v dežju (izračun v `light()`, nič na piksel) veljajo na vseh ravneh. Raven pride iz `js/render.js` (`EXT.svet.tier`) in je del ključa programa. Rame je brez `exp` (racionalni približek, odstopanje pod 0,6 od 255).

Razlog: meritev brez grafične kartice, NIZKA, brez senc, 844×390, kamera za avtom, 6 mest po 12 slik, izmenično `main` in veja, 4 krogi. Vsak od treh dodatkov je stal 4 do 8 % časa slike, skupaj 8 do 11 % (Zürich 63,2 → 70,4 ms, Trebević 58,0 → 62,7 ms). Z izpuščenimi dodatki (mediana, `main` → veja): Chapman 87,2 → 86,5 ms, Zürich 64,0 → 63,8, Monaco 51,1 → 52,1, Trebević 53,0 → 54,5; klici in oglišča enaki. Na NIZKI je zato slika malo svetlejša kot na SREDNJI in VISOKI (svetli toni niso umirjeni: delež skoraj belih pikslov na Chapmanu 0,6 → 1,6 %, v Zürichu 2,3 → 3,9 %). Na pravem telefonu ni merjeno.

## Viri

Številke so iz zadetkov spletnega iskanja, strani same iz seje niso bile dosegljive.

- Odboj tal (albedo): svež sneg 0,80, puščavski pesek 0,40, trava 0,25, obrabljen asfalt 0,12, iglasti gozd 0,08: [Wikipedia, Albedo](https://en.wikipedia.org/wiki/Albedo).
- Delež svetlobe neba: ob jasnem opoldnevu pod 10 do 15 %, pod oblaki in v mraku vsa: [AMS Glossary, Diffuse sky radiation](https://glossary.ametsoc.org/wiki/Diffuse_sky_radiation), [Wikipedia, Diffuse sky radiation](https://en.wikipedia.org/wiki/Diffuse_sky_radiation).
- Širina roba sence: razdalja × 0,0093 (zorna velikost Sonca): [Stony Brook, The Geometry of Sunlight](https://www.stonybrook.edu/laser/_mar/spring12/report).
- Uteži mehkega roba: three.js r128 (MIT), `PCFSoftShadowMap`.
