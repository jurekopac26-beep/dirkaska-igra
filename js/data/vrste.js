/* Vrste rastja po progah (js/world-vrste.js): kateri obliki graditelja proge (»fTRIKOTNIKIvOGLIŠČA« stare enote) ustreza katera prava vrsta iz
   js/world-vrste-liki.js. `skupno` velja povsod, `proge` ima prednost; null = ostane, kot je (ni rastlina ali je prenizka). Dve vrsti z isto obliko
   loči [merilo, meja, pod njo, nad njo]: 'a' = polmer : višina, 'h' = višina v metrih (srednji primerek). Vrste so iz graditeljev samih (vsaka
   proga je svoje drevje izbrala po virih svojega dokumenta v docs/proge/); tu so samo imena, nič razporeda ali barv. */
var VRSTE_DATA = {
  staro: { canaries: 1, ella: 1, katu: 1, killar: 1, koli: 1, london: 1, pikes: 1, pikesg: 1, portomoniz: 1 },   // proge, ki v celoti obdržijo svoje rastje: Koli in London nista na seznamu urejanja, druge imajo v novem, potrjenem videzu svoje
  lastnaTla: { bathurst: 1, lombok: 1 },   // proge, ki zaplate golih tal rišejo same s sliko: js/world-podrast.js jih ne prevzame
  lastnaPodrast: { aguascalientes: 1, balea: 1, caracoles: 1, hiva: 1, koror: 1, luanda: 1, montreal: 1, portobelo: 1, santoantao: 1, zandvoort: 1 },   // proge, ki imajo ob cesti svoje šope, grmičke in zaplate (novi, potrjeni videz): js/world-podrast.js ne prevzame ničesar
  skupno: {
    f22v26: 'smreka', f28v33: 'smreka', f10v12: 'smreka', f15v19: 'smreka', f7v9: 'smreka', f38v29: 'bukev', f20v12: 'bukev', f62v59: 'bor', f16v48: 'bor', f64v80: 'breza', f16v19: 'breza',
    f66v48: 'listavec', f18v20: 'listavec', f54v36: 'grm', f18v12: 'grm', f64v192: 'smreka', f130v92: 'tropsko', f120v72: 'rusevje', f80v48: 'rusevje', f70v58: 'listavec', f110v82: 'alepski',
    f100v60: 'makija', f24v72: 'trst', f90v70: 'hrast', f172v516: 'palma', f60v180: 'palma', f52v108: 'palma', f410v232: 'tropsko', f48v40: 'tropsko', f60v36: 'grm', f88v64: 'listavec',
    f28v28: 'listavec', f68v52: 'listavec', f10v30: null, f15v45: null, f18v54: null, f200v600: null, f56v168: null
  },
  proge: {
    aguascalientes: { f844v2532: 'akacija', f660v1500: 'akacija', f144v232: 'akacija', f110v178: 'akacija', f282v328: null, f80v100: null },
    batangas: { f108v324: 'banana', f20v12: 'grm' }, lombok: { f348v1044: 'palma', f68v204: 'palma', f732v559: 'listavec', f68v52: 'listavec' },
    buriram: { f136v408: 'pahljaca', f66v198: 'pahljaca', f20v12: 'grm' },
    chamarel: { f80v126: null }, koror: { f1520v2400: null, f1678v2638: null }, vaoala: { f120v72: 'grm', f80v48: 'grm' },
    chapman: { f136v132: null },
    giza: { f52v108: 'datlja', f28v84: 'listavec' },
    hiva: { f44v132: null },
    isalo: { f180v540: null },
    isuna: { f130v94: null, f70v58: null },
    izoard: { f64v192: 'macesen', f114v240: 'cemprin', f16v48: null, f120v360: null, f75v225: null },
    sacalobra: { f80v48: null, f100v60: null },
    krasnahorka: { f70v58: 'bukev' },
    livorno: { f102v70: 'pinija', f42v40: 'hrast', f38v44: 'cipresa', f56v52: 'alepski' },
    llogara: { f64v192: 'jelka', f105v66: 'bor' },
    luanda: { f180v392: 'palma' }, mombasa: { f136v172: 'palma', f120v84: 'tropsko', f26v18: null },
    lusail: { f60v180: null, f132v396: 'datlja', f36v108: 'datlja', f114v106: 'akacija', f26v78: 'akacija', f48v144: null, f20v12: 'grm' },
    montreal: { f40v120: null, f118v88: 'listavec', f30v90: 'topol', f50v94: 'listavec' },
    trebevic: { f126v378: 'bukev', f64v192: null },
    pembrey: { f20v26: 'bor', f60v143: 'bor', f60v141: 'breza', f18v24: 'bor', f18v22: 'breza' },
    rastro: { f68v52: ['h', 22, 'tropsko', 'velikan'], f88v176: 'palma', f82v166: 'praprot', f114v342: 'araukarija' },
    riohondo: { f414v280: 'akacija', f48v40: 'akacija', f410v232: 'listavec', f46v38: 'listavec', f20v12: 'grm' },
    sakhir: { f157v471: null, f288v166: null, f49v147: null, f32v96: null, f26v26: null, f14v42: null },
    seoul: { f37v35: 'bor', f22v22: 'bor', f40v32: 'hrast', f14v12: 'hrast' },
    sepang: { f145v435: 'datlja', f333v395: 'tropsko', f64v192: 'datlja', f30v90: ['h', 3, null, 'datlja'], f58v58: 'tropsko', f40v38: 'tropsko', f26v26: 'tropsko' },
    spa: { f84v47: null, f116v78: null },
    tatev: { f88v64: 'hrast', f46v38: 'hrast' },
    tianmen: { f50v44: ['a', 0.25, 'bor', 'listavec'], f104v102: 'bambus', f20v12: 'grm' },
    tuzla: { f20v12: null },
    zandvoort: { f38v29: ['h', 4.5, 'grm', 'bukev'] },
    zurich: { f48v99: 'smreka', f42v36: 'listavec' }
  }
};
