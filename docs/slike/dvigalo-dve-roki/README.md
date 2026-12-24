# Dvigalo: del z regala nosita dve roki (B677)

Odločitev 24. 12. (»Da, dokončaj«). Koda: `js/garage3d.js`, `DUO` in `duoHand()` tik pred `fitPart()`.

| Slika | Kaj kaže |
|---|---|
| `prej-telefon.webp` | prej: del nosi samo roka 2 |
| `potem-telefon-regal.webp`, `potem-racunalnik-regal.webp` | potem: roki primeta del z obeh strani, ko je izvlečen z regala |
| `potem-telefon.webp`, `potem-racunalnik.webp` | potem: del je med rokama pri avtu, tik pred montažo |
| `vprasanje-vmes-ena-roka.webp` | vprašanje 1 |

## Kako deluje
- Roka 2 del potegne z regala kot doslej; roka 1 jo počaka ob regalu in del prime z nasprotne strani (prsti na robu dela, ne v njem), nato ga nosita skupaj. Ista pot nazaj pri odstranjevanju starega dela na voziček se ne spremeni.
- Čas animacije je enak kot prej (vzmeti 10,5 s, blažilniki 10,8 s, stabilizatorji 11,1 s, zavorne ploščice 17,1 s, pokrov rezervoarja 11,7 s, dim 12,0 s): roka 1 samo spremlja, nič ne čaka nanjo.
- Menjava avta, »Preskoči«, hitri kliki in izhod: roka 1 del takoj izpusti in gre domov; del ostane pri roki 2, ki ga pospravi po starem. Preverjeno: po koncu nobena roka ne drži ničesar, obe sta doma.
- Ena roka: del, ki ima polovico širine ali višine pod 6 cm (`DUO.MIN`); na osnovnem avtu takega med deli z regala ni. Deli pod pokrovom motorja, izpuh, spojler ter gume in platišča obdržijo svoje dosedanje animacije (tam vsaka roka že nosi svoj del).

## Popravek po pregledu (B709)
- Roka 1 je šla pri nekaterih avtih (KAZE, MEDVED) na poti skozi steber dvigala. Zdaj se vsak njen korak preveri: ob stebru in regalu drsi okrog (najmanj 0,11 m od stebra v testu), če ne gre, obstane in ne drži.
- Sledenje delu je počasnejše (12 m/s namesto 30), največji premik roke 1 na sličico 0,49 m; kadar za delom zaostaja, se ne šteje, da ga drži.
- Test: `tests/browser/garage-dve-roki.test.mjs` (KAZE pokrovček goriva in ploščice, MEDVED blažilniki); brez zaščite (`DUO.guard = false`) pade na vseh treh.

## Vprašanja
1. **Vmes ena roka.** Mimo stebra dvigala in nad avtom roka 1 za trenutek izpusti (sicer bi šla skozi steber ali streho) in pri avtu spet prime (`vprasanje-vmes-ena-roka.webp`). Je to v redu ali naj del raje ves čas nosita dve roki, tudi če bi bila pot za kakšno sekundo daljša?
2. **Stara veja** je mislila drugače: vsaka roka svoj del (dva kosa hkrati). Narejeno je po odločitvi: en del med dvema rokama.

## Ni narejeno
- Slike »prej« za računalnik ni (animacija je ista kot na telefonu).
- »Popravi« in pranje nista posebej preizkušena v brskalniku; oba gresta skozi isto vrsto animacij in isto vrnitev rok domov kot menjava avta.
