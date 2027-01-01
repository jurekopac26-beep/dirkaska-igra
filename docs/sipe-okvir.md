# Okvir šip

Odločitev uporabnika (1. 1. 2027): vse šipe imajo okoli ogrodje kot pri pravih avtih. Šipa brez okvira je v spodnjih seznamih tista, ki je imela vsaj del roba (nad 8 cm) brez stebrička, roba strehe ali tesnila: steklo se je tam dotikalo drugega stekla ali pločevine.

- **Stebrički** (4,6 cm, barva karoserije) tam, kjer se srečata dve šipi, na primer vetrobransko in stransko steklo.
- **Temno tesnilo** (1,7 cm) ob robu strehe, spodnjem robu in drugih robovih.
- Okvir je del karoserije, ne šipe: ostane, ko šipa poči, in se zmečka z vozilom (`glassFrames` v `js/render.js`). Mere vozil, trki in fizika so enaki.
- Meja trikotnikov je ostala. Kjer je bilo vozilo na meji, smo izpustili trikotnike, ki jih z nobene strani ni videti (`look.frames.unseen`, `tools/okvirji-sip.js`).

## Vozila za igranje

Stare karoserije (KAZE RS, BURJA R7, TAIFUN LM, VIHAR V8, STRELA EV, SAMUM 4x4): vse šipe, stebrički in tesnila dodani po istem pravilu. FORMULA ORKAN ima steklo samo v ogledalih.

| Šipe brez celega okvira | Vozil | Katera |
|---|---|---|
| sprednja, zadnja, stranske (2) | 23 | RAKETA 16V, PERUN V12, LEV R, MEDVED 4x4, GOZDAR, KOZOROG TC, TIGER GT, SUPERKOMBI, PREDSEDNIK, LEV S, OSA R, ŠAKAL D, GAMS RH, OREL GT3, KUNA S, TUR 6x6, VRAN 01, KONDOR GT, MROŽ E, LOS 4x4, MAMUT, NOSOROG MT, SLON MT |
| sprednja, zadnja | 5 | KOLIBRI, JELEN GT, TITAN, GOLJAT, TITAN CISTERNA |
| sprednja, zadnja, stranske (4) | 5 | PANTER 6, MODRAS V10, JASTREB 6, ZMAJ 85, ZLATICA 90 |
| sprednja | 5 | LISICA, GAD 7L, BIZON 70, LEV KABRIO, SOVA 55 |
| nobena (stekla ni ali pa je okvir že imela) | 4 | BLISK 30, MRAVLJA, HUDOURNIK 26, SRŠEN 3 |
| sprednja, zadnja, stranske (2), mala okna (1) | 2 | SOKOL R, SKOBEC 98 |
| sprednja, stranske (1) | 2 | KAMEN PUŠČAVA, ZRCALNI VLAK |
| sprednja, zadnja, stranske (3) | 2 | MERJASEC V8, RIS G |
| sprednja, stranske (5) | 1 | MIŠKA |
| sprednja, zadnja, stranske (2), mala okna (3) | 1 | JEŽEK E |
| sprednja, zadnja, stranske (3), mala okna (1) | 1 | ŠKORPIJON H |
| sprednja, stranske (3) | 1 | SKAKAČ 1600 |
| sprednja, zadnja, stranske (1) | 1 | TORNADO V8 |
| mala okna (1) | 1 | STRELICA 61 |
| zadnja, stranske (3) | 1 | VIDRA E |
| sprednja, zadnja, stranske (2), mala okna (2) | 1 | MRMOT 02 |

## Vozila v prometu

Skupne karoserije (kombi, avtobus, vlačilec, dostavni tovornjak in trije osebni avti) so okvir delno že imele; manjkajoči robovi so dodani. Daljna, poenostavljena podoba okvir obdrži.

| Šipe brez celega okvira | Vozil | Katera |
|---|---|---|
| sprednja, zadnja, stranske | 122 | MESTNI, OBLI, KOMPAKT X, ENOPROSTOREC, KARAVAN, MALI X, OSTRI, KUPE X, TERENEC, OKROGLI, ELEKTRICNI, LIMUZINA, TUKAN, KAPIBARA, TAPIR, VIKUNJA, OCELOT, ALPAKA, NANDU, PAPIGA, LAMA, RAKUN, WAPITI, SKUNK, KARIBU, OPOSUM, GRIZLI, PIŽMOVKA, KLOPOTAČA, KOATI, ARA, AKSOLOTL, MRAVLJINČAR, TINAMU, DIHUR, SRNA, ZAJEC, SRAKA, GALEB, VRABEC, GEKON, MUFLON, POLH, GENETA, KAMELEON, ČEBELAR, POSKOK, ŠČUREK, LOS, LEMING, IRVAS, ROSOMAH, BOBER, MROŽ, HERMELIN, ORKA, ŠTORKLJA, JAZBEC, SVIZEC, ZUBER, DAMJAK, HRČEK, DETEL, SUSLIK, TETREV, KULAN, MANUL, BOBAK, MARAL, IRBIS, SAJGA, SOBOLJ, DŽEJRAN, VIHUHOL, KARAKAL, FENEK, DROMEDAR, IBIS, ORIKS, MAGOT, HIJENA, ADAKS, FLAMINGO, IMPALA, OKAPI, LEMUR, GALAGO, DIKDIK, SERVAL, ORIBI, GEPARD, RATEL, PAVIAN, MARABU, TAKIN, MAKAK, FAZAN, SERAU, MOČERAD, KIANG, LUSKAVEC, ŽVIŽGAČ, DZEREN, MUNTŽAK, KAMOŠIKA, SIAMANG, MUNGO, VARAN, LORI, BINTURONG, DUHEC, ČITAL, TUPAJA, KOALA, DINGO, VALABI, KLJUNAŠ, EMU, KAKADU, KUKABURA, DUGONG, BANDIKUT |
| sprednja, zadnja | 24 | LENIVEC, IGUANA, AGUTI, MANAKIN, VEVERICA, ČAPLJA, KRT, SOVA, KANJA, PODLASICA, SINICA, BELKA, LASICA, ARGALI, TEKUNICA, SURIKATA, NJALA, FOSA, TOPI, MANDARINKA, GORAL, HARZA, GAVIAL, GAUR |
| sprednja, stranske | 22 | GVANAKO, ALIGATOR, PEKARI, KAJMAN, LABOD, RUŠEVEC, KORSAK, AGAMA, ARUI, GNU, KUDU, ZEBRA, ELEND, BONGO, JAK, TANUKI, BANTENG, NOSAN, ANOA, KENGURU, NUMBAT, EHIDNA |
| sprednja, zadnja, stranske, mala okna | 15 | DELFIN, ŽELVA, TJULENJ, VOLK, GAZELA, ORONGO, LANGUR, MOŠUSAR, BIVOL, NILGAJ, VOMBAT, KAZUAR, KUSKUS, KVOL, TAJPAN |
| sprednja | 11 | PEŠČENJAK, PASAVEC, KOJOT, BARIBAL, VILOROG, LAMANTIN, MEDVEDJICA, DROPLJA, NOSOROG, ŽIRAFA, GIBON |
| sprednja, stranske, mala okna | 3 | KVEZAL, BUBAL, SLON |

Parkirani avti ob progi (`parkedCar`, `js/world.js`) so del sveta proge in niso spremenjeni.
