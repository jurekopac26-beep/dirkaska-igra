/* Vrste rastja po progah (js/world-vrste.js): kateri obliki graditelja proge (»fTRIKOTNIKIvOGLIŠČA« stare enote) ustreza katera prava vrsta iz
   js/world-vrste-liki.js. `skupno` velja povsod, `proge` ima prednost; null = ostane, kot je (ni rastlina ali je prenizka). Dve vrsti z isto obliko
   loči [merilo, meja, pod njo, nad njo]: 'a' = polmer : višina, 'h' = višina v metrih (srednji primerek). Vrste so iz graditeljev samih (vsaka
   proga je svoje drevje izbrala po virih svojega dokumenta v docs/proge/); tu so samo imena, nič razporeda ali barv. */
var VRSTE_DATA = {
  staro: { koli: 1, london: 1, pikes: 1, pikesg: 1 },   // proge, ki obdržijo prejšnje rastje: Koli in London nista na seznamu urejanja, Pikes Peak ima svoje
  lastnaTla: { bathurst: 1 },   // proge, ki zaplate golih tal rišejo same s sliko: js/world-podrast.js jih ne prevzame
  skupno: {
    f22v26: 'smreka', f28v33: 'smreka', f10v12: 'smreka', f15v19: 'smreka', f7v9: 'smreka', f38v29: 'bukev', f20v12: 'bukev', f62v59: 'bor', f16v48: 'bor', f64v80: 'breza', f16v19: 'breza',
    f66v48: 'listavec', f18v20: 'listavec', f54v36: 'grm', f18v12: 'grm', f64v192: 'smreka', f130v92: 'tropsko', f120v72: 'rusevje', f80v48: 'rusevje', f70v58: 'listavec', f110v82: 'alepski',
    f100v60: 'makija', f24v72: 'trst', f90v70: 'hrast', f172v516: 'palma', f60v180: 'palma', f52v108: 'palma', f410v232: 'tropsko', f48v40: 'tropsko', f60v36: 'grm', f88v64: 'listavec',
    f28v28: 'listavec', f68v52: 'listavec', f10v30: null, f15v45: null, f18v54: null, f200v600: null, f56v168: null
  },
  proge: {
    aguascalientes: { f634v1902: 'akacija', f88v264: 'akacija', f608v390: 'akacija', f68v52: 'akacija', f282v328: null, f80v100: null },
    batangas: { f20v12: 'grm' }, lombok: { f20v12: 'grm' }, quezaltepeque: { f20v12: 'grm' },
    bathurst: { f160v152: 'evkalipt', f56v56: 'evkalipt', f34v24: 'grm', f20v12: 'grm', f142v228: null, f48v84: null, f44v76: null, f22v40: null },   // (null: lastni evkalipti proge, #2308, komentar 8084521969)
    buriram: { f136v408: 'pahljaca', f66v198: 'pahljaca', f20v12: 'grm' },
    canaries: { f85v78: 'tropsko', f80v72: 'palma', f46v46: 'banana', f120v72: 'grm', f80v48: 'grm' },
    caracoles: { f60v180: null, f60v36: null },
    chamarel: { f44v72: 'trst', f120v72: 'grm', f80v48: 'grm' }, koror: { f120v72: 'grm', f80v48: 'grm' }, savusavu: { f120v72: 'grm', f80v48: 'grm' }, vaoala: { f120v72: 'grm', f80v48: 'grm' },
    chapman: { f40v24: 'makija', f30v90: null, f34v102: null, f48v40: 'pinija', f32v96: null },
    cusco: { f194v582: 'evkalipt' },
    eljem: { f62v130: 'datlja', f28v84: 'oljka', f86v258: 'oljka' },
    ella: { f52v41: 'tropsko', f56v44: 'evkalipt', f40v40: 'palma', f32v32: 'banana', f34v24: 'grm', f9v12: null, f8v10: null },
    giza: { f52v108: 'datlja', f28v84: 'listavec' },
    hakone: { f80v240: null, f52v156: 'cedra', f120v360: 'bambus', f40v24: 'grm' },
    hiva: { f44v132: null, f28v28: ['a', 0.2, 'topol', 'listavec'], f30v34: 'listavec' },
    isalo: { f72v216: 'pahljaca', f44v46: 'listavec', f180v540: null },
    isuna: { f130v94: 'cedra' },
    izoard: { f64v192: 'macesen', f70v58: 'cemprin', f120v360: null, f75v225: null },
    kanaba: { f105v66: 'evkalipt', f122v82: 'tropsko', f276v180: 'bambus' },
    katu: { f29v35: 'macesen', f168v112: 'cemprin', f52v52: 'breza', f100v60: 'grm' },
    killar: { f44v132: 'smreka', f27v81: 'smreka', f26v26: 'breza', f50v150: null },
    kotor: { f80v48: 'makija' }, sacalobra: { f80v48: 'makija' },
    krasnahorka: { f70v58: 'bukev' },
    livorno: { f42v40: 'pinija', f28v28: 'hrast', f15v45: ['h', 3, null, 'cipresa'] },
    llogara: { f64v192: 'jelka', f105v66: 'bor' },
    luanda: { f28v28: 'tropsko', f86v258: 'baobab' }, mombasa: { f28v28: 'tropsko', f86v258: 'baobab' },
    lusail: { f60v180: null, f132v396: 'datlja', f36v108: 'datlja', f58v58: 'akacija', f26v78: 'akacija', f48v144: null, f20v12: 'grm' },
    medeu: { f65v42: 'listavec' },
    montreal: { f40v120: null, f118v88: 'listavec', f30v90: 'topol', f50v94: 'listavec' },
    ngorongoro: { f88v64: 'tropsko', f80v80: 'akacija', f142v310: 'kandelaber' },
    pembrey: { f58v174: null, f60v143: 'bor', f60v141: 'breza', f18v24: 'bor', f18v22: 'breza' },
    portobelo: { f42v40: 'tropsko', f78v234: 'velikan' },
    portomoniz: { f141v279: 'datlja', f105v66: 'evkalipt', f85v54: 'listavec', f39v28: 'listavec', f36v108: null },
    rastro: { f68v52: ['h', 22, 'tropsko', 'velikan'], f88v176: 'palma', f82v166: 'praprot', f114v342: 'araukarija' },
    riohondo: { f434v280: 'akacija', f48v40: 'akacija', f410v232: 'listavec', f46v38: 'listavec', f60v180: 'grm', f20v60: 'grm' },
    sakhir: { f100v300: 'datlja', f34v102: 'datlja', f248v142: 'listavec', f26v78: 'listavec', f40v120: null },
    santoantao: { f48v40: 'cipresa', f88v64: 'evkalipt', f74v66: 'akacija', f112v224: 'agava' },
    seoul: { f38v29: ['a', 0.32, 'bor', 'hrast'], f23v16: 'bor', f20v12: 'hrast' },
    sepang: { f64v192: 'datlja', f30v90: 'datlja', f58v58: 'tropsko', f40v38: 'tropsko', f26v26: 'tropsko' },
    sipka: { f130v82: 'bukev', f110v70: 'hrast' },
    spa: { f40v30: 'breza' },
    tapini: { f150v144: 'velikan', f70v58: 'tropsko' },
    tatev: { f88v64: 'hrast' },
    tianmen: { f50v44: ['a', 0.25, 'bor', 'listavec'], f104v102: 'bambus', f20v12: 'grm' },
    tuzla: { f56v52: 'pinija', f66v64: 'alepski', f40v38: 'hrast', f26v26: ['h', 8, 'hrast', 'pinija'], f32v96: 'alepski' },
    ujarras: { f70v58: 'tropsko' },
    zandvoort: { f38v29: ['h', 4.5, 'grm', 'bukev'] },
    zurich: { f48v99: 'smreka', f42v36: 'listavec' }
  }
};
