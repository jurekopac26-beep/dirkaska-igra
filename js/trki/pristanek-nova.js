/* Trki C (#1627, načrt 23. 12. 2026): čista funkcija pristanka po skoku v fiziki Nova (klicno mesto _nova).
   Ogrodje (seja c0): datoteka je prazna, vsebino doda seja c9. Naložena je pred js/core.js (index.html), zato jo jedro vidi v brskalniku
   in v Node testih (tests/lib/core.js prebere vse skripte strani do vključno js/core.js). Dokler je TRKI_PRISTANEK prazen, ga jedro ne kliče:
   igra je natanko taka kot brez te datoteke. Novo velja samo v načinu trkov »Realistična« (Core krOn); vožnja brez dotika se ne spreminja
   (tests/brez-dotika.test.js, tools/trki/brez-dotika.mjs --proti <ref>). */
var TRKI_PRISTANEK = {};
