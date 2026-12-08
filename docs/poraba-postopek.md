# Poraba in število sej (postopek)

Velja od 8. 12. 2026 (Matejeva odločitev »vseh 10 predlogov«). Izvaja ga seja Matej računa jure.kopac26; vsaka nova Matej seja ob 5.00 ga prevzame s predajo. Odstotkov porabe ni na GitHubu ne v repozitoriju; tam so samo kategorije.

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

## 7. Delitev dela
- Dodelava prog: stolpec »Račun« v `docs/dodelava-prog.md`; račun jemlje samo svoje proge in prazne (z ZAČETKOM).
- Druge teme: oznaka `v-delu:<račun>` na PR; na veji ena seja.

## 8. Preverjanje podvajanja (seja Matej, vsako uro ob :45)
Ista proga ali tema pri dveh računih (oznaki, ZAČETEK v zadnjih 3 h, PR iste proge) → vrstica v obe pošti: prvi ostane, drugi preide na naslednjo svojo nalogo.

## 9. Poročanje Mateju
Samo odstopanja: račun z manj ali več sejami, kot mu pripada, dvakrat brez odgovora, ali podvajanje. Sicer nič. Ob 21.00 povzetek koordinacije partyslo na strani Odločitve kot doslej.

## 10. Predaja
Nova Matej seja ob 5.00 prebere ta dokument, zadnje meritve na strani Poraba in tabelo v #1621 ter nadaljuje.
