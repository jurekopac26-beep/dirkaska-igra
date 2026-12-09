# Furka, Švica: dan dirke

Elementi dneva dirke na progi Furka (`js/world-furka-dan.js`, lastni graditelj, ne skupni). Samo grafika, v obstoječe kose scene (brez novih materialov); fizika vožnje se ne spreminja. Vklop za zastavico (`VKLOP`, odločitev `dd-furka` v `docs/vprasanja.md`); preizkus brez »ok«: `?furkadan=A|B|C`.

## Kaj je res (viri)

- Na prelazu Furka ni javne dirke. Cesta je pozimi zaprta, poleti jo za kratek čas zaprejo za zasebne vožnje in za kolesarski dan na odprti cesti (opis prelaza, alpen-paesse.ch; članek o zaprtju za vožnjo starodobnikov, classicdriver.com). Zato proga kaže **zaprto gorsko cesto za vzpon**; v Švici so dovoljeni vzponi in reliji.
- **Zaprtje ceste**: kratkotrajna vidna zapora na vsakem dostopu (kanton Bern, *Anforderungen an die Sperrung von Verkehrswegen*). Organizator dogovori znake, obvoze in omejitve s kantonsko policijo (*Handbuch sportliche Veranstaltungen*, ocn.ch).
- **Znaki in zapore**: rdeče-bele letve in rdeče-beli ali oranžni stožci (SSV čl. 80, SR 741.21). Bern za zaporo ne dovoli plastičnega traku ali verige z zastavicami. Znak »prepovedan promet« (SSV 2.01) je bel krog z rdečim robom.
- **Varnost na vzponu**: slamnate bale so dovoljene kot zaščita v ovinkih. Redarske točke so največ ~200 m narazen in se vidijo med seboj (DMSB, navodila za gorske dirke). Varnostni pas mora biti v celoti omejen, označen in nadzorovan z redarji (Gornja Avstrija, smernica za avtomobilske prireditve).

## V igri (tri možnosti)

- **A skromno**: bale okrog zunanje strani sedmih serpentin, tri bale na notranjem vrhu, redar ob vsaki serpentini, zapora z letvami in znakom za štartom in pred prelazom, reševalno vozilo na cilju.
- **B srednje**: A, poleg tega letve pred gledalci ob serpentinah, redarske točke na ~400 m, ob štartu šotor, vozila, stranišča in švicarske zastave, na cilju časovna hišica in šotor.
- **C polno (izbrano, odločitev 9. 12. ob 18.00 za vse dneve dirke; privzeto v igri)**: B, poleg tega redarske točke na ~200 m, letve tudi na notranji strani, bale še v drugih ostrih ovinkih in kamerni oder nad 3. serpentino.

Gledalcev ni več kot doslej: dodani so samo redarji in osebje. Ljudje v šotorih in vozilih se skrijejo (`CR.block`). Brez imen prireditev, sponzorjev, logotipov in znamk; zastava je švicarska (rdeč kvadrat, bel križ).

Obremenitev (`node tools/obremenitev.mjs furka`, šest vzorcev, klici/tisoč oglišč): brez elementov 146/333, 182/361, 160/300, 193/536, 206/462, 154/297; C največ +2 klica in +25 tisoč oglišč. A je +0–1 klic in do +5 tisoč, B +1 klic in do +16 tisoč.

Slike (pogled za avtom): `docs/slike/furka-dan-dirke/<A|B|C>-2135.webp` (3. serpentina) in `<A|B|C>-4952.webp` (cilj).

## Viri in licence

- Zvezna uredba o cestnih znakih SSV, SR 741.21, čl. 80 (fedlex.admin.ch). Uradni akti niso avtorsko zaščiteni (URG čl. 5). Komentar čl. 80: app.omnilex.ai.
- Kanton Bern, *Anforderungen an die Sperrung von Verkehrswegen* (bvd.be.ch), uradno besedilo.
- *Handbuch sportliche Veranstaltungen* (ocn.ch, 19. 8. 2024), javni priročnik.
- DMSB, navodila za gorske dirke (dmsb.de, prenosa 298242 in 298348), javna navodila.
- Dežela Gornja Avstrija, smernica za avtomobilske prireditve (land-oberoesterreich.gv.at/227725.htm), javno besedilo.
- Opis prelaza Furka (alpen-paesse.ch) in članek o zaprtju ceste (classicdriver.com), javna opisa.
- Uporabljena so samo dejstva, brez besedila in slik. Dveh strani (bvd.be.ch, motorsport.ch) omrežje seje ni dovolilo odpreti; dejstva so iz povzetkov iskanja.
