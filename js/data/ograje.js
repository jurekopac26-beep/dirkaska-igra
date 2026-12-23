/* Trki C (#1627, načrt 23. 12. 2026): snov ograj po progah v odsekih [od, do, stran, snov] (ustvari tools/trki/barkind.mjs; proga brez podatka = beton).
   Ogrodje (seja c0): datoteka je prazna, vsebino ustvari seja c1 (samo podatki). Naložena je pred js/core.js (index.html), zato jo jedro vidi v brskalniku
   in v Node testih (tests/lib/core.js prebere vse skripte strani do vključno js/core.js). Dokler je OGRAJE_DATA prazen, ga jedro ne kliče:
   igra je natanko taka kot brez te datoteke. Novo velja samo v načinu trkov »Realistična« (Core krOn); vožnja brez dotika se ne spreminja
   (tests/brez-dotika.test.js, tools/trki/brez-dotika.mjs --proti <ref>). */
var OGRAJE_DATA = {};
