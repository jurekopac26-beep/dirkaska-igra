# Pregled vožnje, skupina 5

Odločitev O-1-24 (#1161). Proge: montreal, ngorongoro, nring, pembrey, pikes, pikesg, portobelo, portomoniz, quezaltepeque, rastro.
Svež `main`, avtopilot in AI (Node, `tests/lib`), suho in mokro, cela dirka s tekmeci.

PR-ji dodelave z datotekami teh prog (ugotovitve samo zapisane), stanje 3. 12.: odprti #1245 ngorongoro, #1246 pikesg, #1254 portomoniz;
zaprti brez združitve #1230 montreal, #1224 nring, #1222 pembrey, #1231 portobelo, #1257 rastro.

| proga | ugotovitev | resnost | predlog | PR popravka |
|---|---|---|---|---|
| nring | Mokro, polno polje: AI6, AI8, AI10 zapeljejo s ceste pri s≈7200–7310 (d do −12,8 m, sami, najbližji avto >13 m), škoda 0,8–1; AI10 obtiči, »Na progo« ga pri s=7308 vrne pravilno. AI7 mokro s ceste pri s≈986. Pri 3 AI (seme 9) AI1 mokro s ceste pri s≈2799. | srednja | AI v dežju prepozno zavira v teh ovinkih; zapisano (dodelava #1224, hitrost AI je fizika/AI, ni očitna napaka). | #1394 (paket, vsebuje zaprti #1338: aiPace v dežju pojema do 1 in brez plina pri polnem volanu; odprt, ni na `main`) |
| nring | Skoraj vsi avti (suho in mokro) izgubijo 5–13 km/h v enem koraku pri s≈2587, 15136, 15964. | nizka | Verjetno pristanki po skokih (fizika); zapisano. | ni popravljivo brez fizike (pristanki po skokih) |
| portomoniz | Suho, polno polje: AI9 s ceste pri s≈1967 (d −14,8 m, sam), škoda 0,78; AI10 s ceste pri s≈520. Konča dirko. | srednja | Zapisano (dodelava #1254). | ni popravljivo brez trkov (s≈1967: stik AI6–AI9 pri s≈1933; s≈520: izogibanje v gneči) |
| pikes | Mokro: AI3 s ceste pri s≈2493–2534 (d 9–10 m). Škoda 0,3–0,4 pri več AI večinoma iz stikov z avti (razdalja ~2 m), tudi pri s≈5380–5412 v počasnem ovinku. | nizka | Izlet AI v dežju: zapisano (AI/fizika). Stiki: področje trkov. | ni popravljivo brez fizike/AI (sam, ~10 % nad mokrim profilom: splošna hitrost težkih AI v dežju); stiki: trki |
| pikesg | Mokro: AI1 s ceste pri s≈626–667. Suho: AI0 in igralec 0,05 škode iz stika pri s≈660. | nizka | Zapisano (dodelava #1246; stiki so trki). | ni popravljivo brez trkov (zanese ga prehitevanje v gneči, aiOff do 8,9 m; stik: trki) |
| montreal, ngorongoro, pembrey, portobelo, portomoniz, rastro, pikes | Majhne gruče sunkov (enkorakovni pojemki >60 m/s² pri nizki škodi): montreal ~1400/2100, ngorongoro ~500, pembrey ~300–350 mokro, portobelo ~1650, portomoniz ~850/3050, rastro ~1100–1550, pikes ~1350–2950. | nizka | Robniki/grbine; ob dodelavi preveriti v brskalniku. | ni popravljivo brez fizike (robniki/grbine) |
| vse | »Na progo«: 1426 reševanj (vsakih ~N m 3 m levo in desno od ceste, nato 6 s vožnje): 0 napak (avto na cesti, poravnan, napreduje, ne pod tlemi). | — | brez napak | — |
| vse | 3 AI (seme 9) in 12 AI (nring 20, težavnost 2, seme 5), suho in mokro: vsi avti končajo, krogi in cilj pravilni, nihče ne pade skozi teren, ni nevidnih zidov ne predmetov na cesti (ni obtičanja razen nring AI10). | — | brez napak | — |
| montreal, ngorongoro, pembrey, portobelo, quezaltepeque, rastro | Brez posebnosti v dirkah. | — | brez napak | — |

Ni preverjeno v tej seji: sovoznik in znaki ob ovinkih (razen obstoječega testa ngorongoro), kronometer in zatikanje slike v brskalniku.
Popravki (O-1-29): nring #1394 (nadomešča zaprti #1338); ostale ugotovitve so fizika, splošna hitrost AI v dežju ali trki (stolpec »PR popravka«).
Osvežitev 3. 12. (biketraveler, O-2-17): svež `main` spojen brez sporov; dirke niso ponovljene, ugotovitve veljajo za `main` 1. 12.
