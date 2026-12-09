# Poraba in število sej (postopek)

Velja od 8. 12. 2026 (Matejeva odločitev »vseh 10 predlogov«). Fable je vedno dovoljen, tudi nad ciljem (O-8-5). Izvaja ga seja Matej računa jure.kopac26; vsaka nova Matej seja ob 5.00 ga prevzame s predajo. Odstotkov porabe ni na GitHubu ne v repozitoriju; tam so samo kategorije.

## 1. Meritev (Matej, okoli 7.00, 13.00, 19.00)
- Matej pošlje slike zaslona Usage (»All«, »Fable«, čas reseta) ali številke vpiše v obrazec na strani Poraba.
- Račun se prepozna po resetu: pon 0.00 biketraveler, pet 3.00 partyslo, ned 10.00 jure.kopac26, ned 23.00 croatiadata.
- Seja Matej meritev vpiše na stran Poraba in nariše graf.

## 2. Kategorija (O-8-3)
Cilj = 100 × ure od reseta / 144. Odmik = poraba − cilj.

| Odmik | Sej s kodo hkrati |
|---|---|
| pod ciljem | 30 |
| 0–3 nad | 10 |
| 3–5 nad | 5 |
| 5–8 nad | 3 |
| 8 ali več nad | 2 |

## 3. Napoved med meritvami
Iz zadnjih dveh meritev: hitrost = razlika porabe / ure. Seja Matej vsako uro izračuna `poraba + hitrost × ure od meritve` in prestavi kategorijo, ko napoved preide mejo. Tako zadoščajo tri meritve na dan.

## 4. Varovalka
Če ni meritve več kot 8 ur, gre vsak račun, ki je po napovedi manj kot 2 točki pod mejo višje kategorije, eno kategorijo nižje (manj sej), dokler ne pride nova meritev.

## 5. Ukaz
- Tabela »Ukaz sej« v #1621: samo kategorija in število sej, brez odstotkov.
- Ob spremembi ena vrstica v pošto računa (#1625 biketraveler, #1626 croatiadata, #1627 partyslo): `UKAZ <ura>: <N> sej`.

## 6. Izvedba na računu
Vsak račun ima opravilo ob :50, **vezano na svojo koordinacijsko sejo** (opravilo, ki odpre novo sejo, nima dostopa do repozitorija). Opravilo:
1. prebere zadnji UKAZ v svoji pošti in tabelo v #1621;
2. zažene manjkajoče seje (O-8-2: najprej odprti PR svoje teme) ali pusti odvečne končati trenutni commit in jih ustavi;
3. odgovori v svojo pošto: `UKAZ <ura>: tečeš X, zagnal Y`.

## 7. Delitev dela (O-8-4)
- **Dodelitev**: seja Matej ob 5.00 in ob vsaki meritvi vsakemu računu v pošto napiše seznam nalog, toliko, kolikor ima sej po razdelku 2 (`DODELITEV <ura>: 1. … 2. …`). Račun dela samo dodeljene; ko jih zmanjka, vpraša v pošti.
- **Lastnik proge**: stolpec »Račun« v `docs/dodelava-prog.md` (izpolnjen za vse). Tuje proge ni; prenos samo z dodelitvijo.
- **Pred ZAČETKOM**: `node tools/preveri-temo.mjs <proga> --racun <ime> [--del <del>]`; pri »NE ZAČNI« naslednja naloga.
- **Deli proge**: zvok, kamera, tribune, osvetlitev, slike za meni; veja `dodelava/<id>-<del>`, commiti v isti PR proge, na delu ena seja.
- **Serijske naloge**: ena seja isto stvar za do 10 prog (slike za meni, posnetki v dežju, preverjanje virov, zvok).
- **Najprej dokončaj**: račun pod ciljem nameni okoli tretjino sej (10 od 30) dokončanju PR blizu »Ready for review«; preda jih Združevanju.
- Druge teme: oznaka `v-delu:<račun>` na PR; na veji ena seja.

## 8. Preverjanje podvajanja (seja Matej)
- Ob :50 račun v odgovoru UKAZ našteje seje (proga ali tema, PR). Seja Matej primerja sezname in oznake; ista proga ali tema pri dveh → vrstica v obe pošti: prvi ostane, drugi na naslednjo dodeljeno nalogo.
- Enkrat na dan (ob 5.00): `node tools/sprosti-v-delu.mjs` (pregled), nato `--izvedi` (odstrani `v-delu` brez commita 24 h, osnutkom brez oznake računa da `zastarel`); `--zapri` zapre osnutke z oznako `zastarel`, starejše od 24 h.

## 9. Poročanje Mateju
Samo odstopanja: račun z manj ali več sejami, kot mu pripada, dvakrat brez odgovora, ali podvajanje. Sicer nič. Ob 21.00 povzetek koordinacije partyslo na strani Odločitve kot doslej.

## 10. Predaja
Nova Matej seja ob 5.00 prebere ta dokument, zadnje meritve na strani Poraba in tabelo v #1621 ter nadaljuje.
