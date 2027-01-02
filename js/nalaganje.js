/* Napredek nalaganja v odstotkih na nalagalnem zaslonu (#ld-pct pod #ld-msg; K1844). Številka pride samo iz opravljenega dela: naložene skripte
   ob zagonu, koraki gradnje sveta, senčilniki, tla in priprava dirke (js/game.js: boot, ensureTrack, quickRun); med koraki se ne premika sama.
   Teža koraka je njegovo trajanje: čas, izmerjen ob zadnjem nalaganju na tej napravi (localStorage tdgp-nalaganje), pred prvim pa TEZE
   (ms gradnje sveta po progah, node tools/nalaganje-teze.mjs) krat hitrost naprave. Gradnja, daljša od pričakovane, se svojemu deležu samo bliža.
   Naložena takoj za #loading v index.html, pred vsemi drugimi skriptami. nacrt(): samo računanje, brez strani (tests/nalaganje-odstotki.test.js). */
const Nalaganje = (() => {
  const TEZE = { aguascalientes: 2200, balea: 3200, batangas: 1200, bathurst: 3500, bikernieki: 2200, buriram: 1400, canaries: 4100, caracoles: 4000, chamarel: 2400, chapman: 6500, cusco: 2100, dades: 500, eljem: 1200, ella: 2800, envalira: 600, ghoufi: 3500, gudauri: 1900, hafit: 1000, hakone: 8700, hiva: 3500, isalo: 1200, isuna: 2400, izoard: 2300, jezero: 800, kagerod: 1300, kanaba: 5400, katu: 4100, kildare: 1300, killar: 2800, koli: 1500, koror: 3100, kotor: 2500, krasnahorka: 2600, kudowa: 1500, livorno: 4900, llogara: 3000, lombok: 3100, london: 1300, luanda: 2800, lusail: 1700, mapileng: 3800, medeu: 4500, mombasa: 3700, monaco: 4100, montreal: 2700, ngorongoro: 2200, nring: 9200, ouninpohja: 4100, pembrey: 1800, pikes: 7700, pikesg: 7100, portobelo: 3300, portomoniz: 3600, quezaltepeque: 1800, rastro: 1900, rbring: 3000, rio: 600, riohondo: 1400, sacalobra: 2300, sakhir: 4700, santoantao: 2900, savusavu: 2700, seoul: 1500, sepang: 2200, silkeborg: 1100, sipka: 2200, sogeri: 600, sosnova: 2900, spa: 4000, suzuka: 700, tapini: 1600, tatev: 2600, tianmen: 2400, toskana: 500, trebevic: 1800, tuzla: 1900, ujarras: 3000, vaoala: 1100, vrsic: 1700, zandvoort: 1200, zurich: 6800 };
  const SVET = 2500, SKRIPT = 840;   // (proga, ki je v TEZE ni; skript v index.html, le približno: pravo število pove prejšnji zagon)
  const REF = { skripte: 1500, podatki: 300, zagon: 500, sencila: 250, tla: 350, dirka: 500, meni: 500 };   // (ms na isti napravi kot TEZE)
  // delež koraka po x-kratniku pričakovanega časa: do 0,7 enakomerno, nato vedno počasneje proti 1, ki je nikoli ne doseže
  const mehko = (x) => x <= 0.7 ? Math.max(0, x) : 0.7 + 0.3 * (x - 0.7) / (x - 0.4);
  // deli: [ime, pričakovani ms] po vrsti; od (0-1): kje na lestvici se začne
  function nacrt(deli, od = 0) {
    deli = deli.map(d => [d[0], Math.max(1, d[1])]);
    const cas = {}; let i = 0, prej = 0, baza = 0, p = od, vsota = deli.reduce((a, d) => a + d[1], 0);
    const na = (f) => { const v = od + (1 - od) * Math.min(1, (prej + (i < deli.length ? deli[i][1] * f : 0) - baza) / (vsota - baza || 1)); if (v > p) p = v; return p; };
    const najdi = (ime) => { const k = deli.findIndex(d => d[0] === ime); while (k > i) prej += deli[i++][1]; return k >= 0 && k === i; };   // (del se začne: vsi pred njim so končani)
    return { cas,
      delo(ime, ms) { if (!najdi(ime)) return p; cas[ime] = (cas[ime] || 0) + ms; return na(mehko(cas[ime] / deli[i][1])); },   // (še ms dela v tem delu)
      delez(ime, f) { return najdi(ime) ? na(Math.min(1, Math.max(0, f))) : p; },   // (del, ki se da prešteti)
      konec(ime) { if (najdi(ime)) { prej += deli[i++][1]; na(0); } return p; },
      dodaj(ime, ms) { od = p; baza = Math.min(prej, vsota); deli.push([ime, ms]); vsota += ms; },   // (dela bo več, kot je kazalo: preostanek lestvice se razdeli na novo)
      get del() { return i < deli.length ? deli[i][0] : ''; }, get p() { return p; } };
  }
  const celo = (p) => Math.min(99, Math.floor(p * 100 + 1e-6));   // (100 šele ob koncu)
  if (typeof document === 'undefined') return { nacrt, mehko, celo, TEZE };

  const KLJUC = 'tdgp-nalaganje', el = document.getElementById('ld-pct'), zaslon = document.getElementById('loading');
  let mem = null, N = null, id = null, vidno = -1, zadnji = 0;
  try { mem = JSON.parse(localStorage.getItem(KLJUC)); } catch (_) { /* brez shrambe */ }
  if (!mem || !mem.p || !mem.d || !(mem.h > 0)) mem = { h: 1, p: {}, d: {} };   // h: počasnost naprave (1: kot TEZE), p: ms sveta po progah, d: ms drugih korakov
  const pise = (n) => { if (n === vidno) return; vidno = n; el.textContent = typeof Lang !== 'undefined' ? Lang.tr('{0} %', n) : n + ' %'; };
  const kaze = () => { if (N) pise(celo(N.p)); };
  const svet = (t) => +mem.p[t] || (TEZE[t] || SVET) * mem.h, d = (k) => +mem.d[k] || REF[k] * mem.h;
  const proge = (t) => svet(t) + d('sencila') + d('tla') + d('dirka');
  // sledi: ms, ki pridejo za tem na istem zaslonu (hitri vstop); nalaganje, ki se začne, preden je prejšnje zaprto, gre od njegove številke naprej
  function zacni(deli, proga, sledi) {
    if (sledi) deli.push(['naprej', sledi]);
    const od = N ? N.p : 0;
    zaslon.classList.remove('konec'); N = nacrt(deli, od); id = proga; zadnji = performance.now(); kaze();
  }
  // zagon: skripte strani
  let stevec = 0;
  const nalozena = (e) => { if (e.target && e.target.tagName === 'SCRIPT') { stevec++; N.delez('skripte', stevec / (mem.n || SKRIPT)); kaze(); } };
  zacni([['skripte', d('skripte')], ['podatki', d('podatki')], ['zagon', d('zagon')], ['svet', svet(mem.z)], ['meni', d('meni')]], null);
  document.addEventListener('load', nalozena, true);

  function shrani() {
    const w = N.cas.svet;
    for (const k in N.cas) if (REF[k]) mem.d[k] = Math.round(N.cas[k]);
    if (w && id) { if (TEZE[id]) mem.h = +Math.min(20, Math.max(0.1, (mem.h + w / TEZE[id]) / 2)).toFixed(2); mem.p[id] = Math.round(w); }
    try { localStorage.setItem(KLJUC, JSON.stringify(mem)); } catch (_) { /* polna ali je ni */ }
  }
  return { nacrt, mehko, celo, TEZE, proge,
    get p() { return N ? N.p : null; }, get del() { return N ? N.del : ''; },
    // skripte so tu, igra se zaganja na progi t
    zagon(t, sledi) {
      if (!N) return;
      document.removeEventListener('load', nalozena, true); mem.n = stevec; mem.d.skripte = Math.round(Math.min(performance.now(), 20000)); mem.z = t; N.konec('skripte');
      zacni([['podatki', d('podatki')], ['zagon', d('zagon')], ['svet', svet(t)], ['meni', d('meni')]], t, sledi);
    },
    // nalaganje proge; še en klic za isto progo (njeni podatki so prišli) ga nadaljuje
    proga(t, sledi) { if (N && id === t && N.del !== 'naprej' && N.del !== 'meni') return; zacni([['podatki', d('podatki')], ['svet', svet(t)], ['sencila', d('sencila')], ['tla', d('tla')], ['dirka', d('dirka')]], t, sledi); },
    previjanje() { zacni([['previjanje', 1]], null); },
    cakaDruga(t) { if (N && id !== t) N.dodaj('naprej', proge(t)); },   // (med gradnjo izbrana druga proga: ta se dokonča, nato pride še ona)
    // opravljen korak: njegovo delo in čakanje na sličico pred njim (do 50 ms: zavihek v ozadju ne šteje)
    korak(ime, ms) { if (!N) return; const t = performance.now(); N.delo(ime, ms + Math.min(50, Math.max(0, t - zadnji - ms))); zadnji = t; kaze(); },
    delez(ime, f) { if (N) { N.delez(ime, f); kaze(); } },
    konec(ime) { if (N) { N.konec(ime); zadnji = performance.now(); kaze(); } },
    napaka() { N = null; vidno = -1; el.textContent = ''; zaslon.classList.remove('konec'); },
    // zadnji korak fn (dirka ali meni) pod zaslonom, ki je za igro že skrit (.off): nato 100 % za eno narisano sličico (.konec) in proč
    zapri(ime, fn) {
      const moj = N; zaslon.classList.add('off'); if (!moj) { fn(); return; }
      zaslon.classList.add('konec'); const t0 = performance.now(); let ok = false;
      try { fn(); ok = true; } finally {
        if (N === moj) {   // (fn ni začel novega nalaganja)
          if (ok) { N.delo(ime, performance.now() - t0); pise(100); shrani(); }
          N = null; vidno = -1;
          const proc = () => { if (!N) zaslon.classList.remove('konec'); };
          if (ok && !document.hidden) { requestAnimationFrame(() => setTimeout(proc, 0)); setTimeout(proc, 5000); } else proc();   // (5 s le, če sličice sploh ni, npr. zavihek v ozadju: na počasni napravi pride šele po pol sekunde in 100 % se prej ni videlo)
        }
      }
    } };
})();
if (typeof module !== 'undefined') module.exports = Nalaganje;
