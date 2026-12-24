# Deli v garaži na telefonu (K164)

Test `tests/browser/deli-telefon.test.mjs` na zaslonu 412×915 z dotiki za vsak avto zamenja vsak ponujeni del in barvo: cena na ploščici in gumbu je enaka ceni v garaži, kovanci se odštejejo, del se shrani in vidi, »↺ SERIJSKO« vrne prejšnji videz.

- Privzeto: Kolibri, Mravlja, Kaze. Vsa vozila: `DELI_AVTI=vsi` (več kot 2 uri; raje po delih z `DELI_AVTI=<seznam>` ali `DELI_BREZ=<seznam>`, 2 strani: `DELI_STRANI=2`). Samo nekateri deli: `DELI_DELI=zatemnitev,barva`.
- `DELI_SLIKE=<mapa>` shrani slike (vrstice: serijsko, z delom, spet serijsko), `DELI_IZPIS=<datoteka>` tabelo po vsakem avtu.
- Test podrejo: cena, kovanci, dotik, shranjen del; na vozilu s svojimi deli (`kit`) nenarisan del ali barva; povsod drugačen videz po »↺ SERIJSKO«. Na vozilu s `kit` mora imeti vsak del svojo mrežo (`Render.deliMesh`, brez ohišja, ki ga nariše avto), tudi če se slike razlikujejo: razlika je lahko samo izginuli serijski del. Izjeme, ki jih koda delov ne riše: gume, luč pod avtom, zatemnitev.
- Test samo našteje: nenarisan del na vozilu brez svojih delov in, dokler K223 ni na `main`, žaromete po »↺ SERIJSKO« (izjema se izklopi sama, ko pride `garaza-zarometi-serijsko.test.mjs`). Cena, drugačna od cenika, je samo opomba.
- Pri 4 straneh hkrati meni zamuja in dotiki padajo: to je obremenitev, ne napaka igre.

## Izid 24. 12. (64 vozil)

Cene, kovanci, dotiki in shranjeni deli: brez napak na vseh vozilih (padci dotikov v prvem zagonu s 4 stranmi so pri ponovitvi z 2 stranema izginili). Slike so samo na veji `slike/test/deli-telefon-b-2412`. Tabela je stanje `main`; zadnji stolpec pove, kje je popravek.

| Vozilo | Del | Kaj je narobe | Slika | Popravek |
|---|---|---|---|---|
| vseh 58 vozil z žarometi (brez Mravlje, Strelice, Sršena, Bliska, Hudournika, Bizona, ki jih nimajo) | žarometi | po »↺ SERIJSKO« luči ostanejo prižgane, serijski videz ni kot prej | `kolibri-zarometi.png`, `lisica-`, `tiger-`, `perun-`, `slonmt-`, `kaze-` | K223, veja `garaza/zarometi-serijsko-2412`, še ni na `main` |
| Kaze, Muscle, EV, Truck, Rally, Taifun LM, Formula Orkan (vozila brez svojih delov) | platišča, nalepke, izpuh, smerniki, zadnje luči, luč pod avtom, maska, čeljusti, zavore, zračni filter, akumulator, vzmeti, blažilniki, stabilizatorji, zamašek, dim gum, pokrov, vrata, ogledala, prtljažnik (21–23 delov na vozilo; ponekod še aero, krilo, čip, turbo, zatemnitev) | del se kupi in shrani, na avtu se ne nariše nič | `<id>-platisca.png`, `<id>-nalepke.png` | `zbirna/garaza-d-2412` (K186, K201): Muscle in Rally še 3 (gume, platišča, matice), EV še 4 (tudi izpuh); **brez popravka** ostanejo Truck, Taifun LM in Formula Orkan (akumulator, vzmeti, blažilniki, stabilizatorji, zavore; pri Trucku zavore samo pri nekaterih možnostih); Kaze posebej (`garaza/kaze-vsi-deli-2412`) |
| Zrcalni vlak | barva | barva se shrani, avto ostane enak (črn in kromiran) | `zrcalni-barva.png` | K224, veja `garaza/barva-zatemnitev-2412`, še ni na `main` |
| Nosorog MT, Skakač 1600, Tiger, Škorpijon H, Taifun LM | zatemnitev | pri nekaterih stopnjah (npr. srebrna zrcalna, rahle) se stekla ne spremenijo; druge stopnje se vidijo | `<id>-zatemnitev.png` | K224, ista veja (ta test je z njo preverjen samo na Kolibriju in Zrcalnem vlaku, ne na teh vozilih) |

Barva: na vseh drugih vozilih se zamenja in vrne točno. Gume in platišča se na vozilih s svojimi deli vidijo in vrnejo. Deli pod pokrovom ali za kolesi (čip, akumulator, vzmeti, blažilniki, stabilizatorji, turbo, filter, dim gum, ponekod čeljusti) se rišejo, a se od zunaj ne vidijo: ni napaka.
