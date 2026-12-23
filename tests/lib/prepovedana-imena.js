// The word list of tests/imena.test.js: names the game's texts must never carry (CLAUDE.md, »Pravna varnost«: only geographic names;
// no logos, companies, venues, sponsors, events, car brands, never the names of real persons). Each entry is a whole word or phrase,
// compared without case and without diacritics. Only the geographic name of a place is allowed (Monaco, Spa, Suzuka: places, not venues).
// To forbid one more name, add it here; never shorten the list to make a test pass: rename the text in the game.
'use strict';
const crypto = require('crypto');
const list = (s) => s.split('|').map(x => x.trim()).filter(Boolean);
// Imena resničnih oseb so v seznamu samo ZGOŠČENA (sha256), da jih repozitorij ne vsebuje. Pravilo normalizacije (enako za seznam in
// preverjanje): brez naglasov in šumnikov (NFD), male črke, ß→ss, æ→ae, ø/œ→o, đ→d, ł→l; besede so nizi [a-z0-9], ločene z enim presledkom.
// Preverjanje zgosti vsak n-gram 1–3 zaporednih besed besedila in ga primerja s seznamom. Novo ime: node -e "console.log(require(
// './tests/lib/prepovedana-imena.js').zgosti('Ime Priimek'))" (ukaza z imenom ne shranjuj, v commit ga ne piši).
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/[øœ]/g, 'o').replace(/đ/g, 'd').replace(/ł/g, 'l');
const besede = (s) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);
const zgosti = (s) => crypto.createHash('sha256').update(besede(s).join(' ')).digest('hex');
// zgoščeni n-grami (1–naj zaporednih besed) besedila: tabela [zgoščena vrednost, n-gram] (s ponovitvami); velike = samo n-grami, katerih
// vse besede se v izvirniku začnejo z veliko črko (pregled sprememb: lastna imena, ne besede v kodi)
const ngrami = (s, naj = 3, velike = false) => {
  const b = String(s).split(/[^\p{L}\p{N}\p{M}]+/u).flatMap(p => { const v = /^\p{Lu}/u.test(p); return besede(p).map(x => [x, v]); }), out = [];
  for (let i = 0; i < b.length; i++) for (let n = 1; n <= naj && i + n <= b.length; n++) {
    if (velike && !b[i + n - 1][1]) break;
    const g = b.slice(i, i + n).map(x => x[0]).join(' ');
    out.push([crypto.createHash('sha256').update(g).digest('hex'), g]); }
  return out; };
module.exports = {
  // car makes and model lines
  znamke: list('Ferrari|Lamborghini|Porsche|Mercedes|Benz|BMW|Audi|Volkswagen|Toyota|Honda|Nissan|Mazda|Subaru|Mitsubishi|Suzuki Swift|Ford|Chevrolet|Chevy|Dodge|Jeep|Tesla|Volvo|Saab|Renault|' + 'peu' + 'geot' + '|Citroen|Fiat|Alfa Romeo|Maserati|Lancia|Seat|Opel|Vauxhall|Mini Cooper|Bentley|Rolls-Royce|Jaguar|Aston Martin|McLaren|Lotus|Bugatti|Pagani|Koenigsegg|Hyundai|Kia|Lexus|Datsun|Land Rover|Range Rover|Hummer|Cadillac|Corvette|Mustang|Camaro|Ducati|Yamaha|Kawasaki|Harley|Harley-Davidson|Vespa|Piaggio|Aprilia|KTM|Husqvarna|Tatra|Lada|Yugo|Trabant|Wartburg|Unimog|Caterpillar|Komatsu|Hilux|Defender|Cybertruck|Polestar|Rivian|Dacia|Smart|Abarth|Cupra|Genesis|Isuzu|Daihatsu|Mack|Kenworth|Scania|MAN|DAF|Iveco|Sikorsky|Boeing|Airbus|Cessna|Robinson'),
  // companies, tyre and oil makers, sponsors, media, platforms
  podjetja: list('Pirelli|Michelin|Bridgestone|Goodyear|Dunlop|Continental|Yokohama|Hankook|Shell|Castrol|Mobil|Texaco|Esso|Petronas|Repsol|TotalEnergies|Red Bull|Monster Energy|Rolex|Heuer|Casio|Marlboro|Martini|Gulf|Martini Racing|Brembo|Recaro|Bosch|Sparco|Nike|Adidas|Coca-Cola|Pepsi|Google|Apple|Microsoft|Amazon|Facebook|Meta Platforms|Netflix|Youtube|Twitter|Instagram|Tiktok|Sony|Nintendo|Playstation|Xbox|Steam|Spotify|Disney|Hertz|Fairmont|Hilton|Marriott|Hyatt|Sheraton|Ritz|Ikea|Lidl|Spar|Mercator|Hofer|Aldi|Tesco|Walmart|Ebay|Starbucks|McDonald|Burger King|KFC|Subway'),
  // venues, events and series
  prireditve: list('Formula 1|Formula One|F1|MotoGP|WRC|NASCAR|IndyCar|Indy 500|Le Mans|24 Hours|Dakar|Targa Florio|Mille Miglia|Isle of Man TT|Rally Finland|Rally of Finland|Monte Carlo Rally|Rallye Monte|Pikes Peak International|Nurburgring|Hockenheimring|Hungaroring|Monza Circuit|Bathurst 1000|Macau Grand Prix|Olympics|Olimpijske|World Cup|Svetovni pokal|Red Bull Ring|Spielberg Ring|Circuit Paul Ricard|Circuit de Catalunya|Fuji Speedway|Autodromo|Speedway|Raceway|Motorsport Park'),
  // real persons (drivers, riders, designers, public figures): surnames that are almost never ordinary words, or full names; SAMO
  // zgoščeno (zgosti() zgoraj), ni skupina besed (ni tabela): preverja ga tests/imena.test.js z zgoščenimi n-grami
  osebe: { sha256: [
    '02e583021318e2cec405c77dbe967bf1bdf5eca1996ab4921209282fde95aaa7', '06adf5832485b4d5b39a48a1e67be4ee546d49c2897b5cc964c349ab959152d8', '08682370eb8a9cc8387cc8c3757a46c1bc2bc4cb455d442f350d23539a84a51b',
    '0951caa80b9471303f1083ade660ee9fed505ad8146dc51db38c0f75d05bcf76', '0a5002f58f682219985a0f90f67eafebe90c2c97f3dac9de3d45404466484b3f', '0aa99e39ee4a78d4ab681e5984a6219eb6175be3173d670ec1746d9ebad33861',
    '0ae7e7f72feeefaa9f72d2b01d785a53738776ec9def4f4c0d3e5362de4735eb', '0aee665355d98217656a1176f96d01c1fb125017c8f4fb4ff36c0b1633d757e8', '0b1c2c16464693ece48231c76258f7f0af2702a0c3c2c350c9a931c6c56e22bc',
    '0b4a5dc5a3419065f62fb1417c54a949072d7d88db6ea702945db7c5e3e1733a', '0ffc4eacf50074627e3a16be0361991b7cbb3a77b395ce1009253866f0b6a98d', '12b71c4fb0c5ee9386e8438247011f57b0a52d2fc0328f63901be2950e92a3c7',
    '13c8c462bed351ec721f74069385d40300ea002ac0db95d9274c2df8c4d78a20', '15e00337aa2cede26d03f1bbbfce27bfca531c5ba7bcb505f23e3f7a28def279', '181474ccbbcd4a7d8824ec04e731869e725ebc468fcf10f85b52229bc568a00f',
    '21c1d6e271a38ebbce9dbdad8ca4840cba84fd5702944deb6b2b8345ad8c1f34', '223a0579f1cf7c14c08a3e9a42bf82e653952d160b2fe67f31ee78f6e14c30f6', '23f05be0353e911b713a429a81aff0b02365b10c57f979cabb67e91ca179b8cc',
    '29966e1447c89c3c96b2b8b1fa6da2ad63503e08e4c43878a66442ed04e8ccef', '2b0e4b1357d8fa2a312ac79aca2b474f6743838f10390d051f9503267a11f326', '2e6459d2e3b1ddf026ef6d1d587d97f3fe82f0914763e63e10b09f237b7b3626',
    '2e762db3c7c8a9d22974ce4ccced901c846ffc383aebf3cd7b225739da061c3e', '306e7113a98f75959a7adff80070c2b5d22bb2ef5ed538193abc2e1e333eb467', '34a8a9446a752905ac7b7759de48aa817bf0bf1831607a9f87432cbb1bbf9aa3',
    '396ae2e54dfd8cea7a41d83a5eedf96e9581937b2222317d1d17d5d3efbcd6b9', '3e5a110628892d0d4e188d29d8e3a8783772c463d7cc4bfe514ecb3a50310959', '3e6e643c50f09d91062f90b45010471d7ffa54d5f3e816e1ad70a3168b6ac619',
    '421cf9efb5e9eca97859479ece79fa0c074338cd85676fcacd5fa9d1decf782c', '438810a176d12cacea02e0681938d15dfa06f003e82307beb879cde9976246b1', '46497eba130c2f1b626942d5e45257bdb042d8871bb4785ae93b5155e9c0a137',
    '49ae992461827aa3f7836db68434e137489ea8933ab9f5515684b63708ddfaf7', '4a2a663f1b4a1cfba87dd56990edec880eecd3d8f189adad8084ed8514609014', '51fbc04ef0e7f08642f1b6c222ee24776ddb07cf72a8553dee839ae8d49c56df',
    '58b81d39c54da34cc01e4ffa6adae74337a450cf1502ac2adea6a586fb36b52d', '5987b948c0c5c52a89db22ff5e6638d983a5b25a72ac578ca7b39ea9dceb6567', '5989068581747a23a95cbfe6cdff2258acbd2a33aa6d44ea15728c8693897b20',
    '5c5d9ae323e5bdcacc492fe6d1f0bc5e6cdde084d6e0b0185b38013d1e2f6e3d', '5c8380235b1c1def9b2973b3bf9c3b736292e06f8aa17b4e2951463a02046fe8', '62f100bfa4c2aa8f07427e448b8660e0930da1146266c8bb32b5292e2cd0fb40',
    '630a9d267721c36fbebb44fd8cbaf570b4bf40cb025e63125228b57a33aa9a60', '649e085e09aa9f602d4f8e19b42cfeae7cbcdc3064d699758032bf841768a83c', '64e19586c3e7f4c5c7c5b396906fdbe44b2253cbeca1a87588262ef88701acd7',
    '66a60bc97b25e61ff5966015bec838ca69b7054c145b9ddcd48a4d902fa85b58', '66e4ba7c259dff6d0f9bf2d20986e12a848207c5a02592ddc421047dfc8eb415', '698a87a31e710057217b86a4e802b2c36a38ed0d2342c0ff30d8eea0cab96c0d',
    '6c9d9f812df8c92abac66b3debe37580df358b6ecd807a5e28bd1a1bf7fdc484', '6e5db17e68723e891c3228c82efe81bff45274e94fb93dc4de76ecb819cb2703', '75816cec174165e5b1a7c7a4c0a2a62ff640fcf93cccd5e72411eff5298e816f',
    '8073deac6e0ac4d4f297a121d515d123bc325a58b327bb2b03e5f040e4adc16a', '80db2212a8a243421756d943b5ac1e8bdf70de0cca17c3d430275c15a684cbcd', '810e43d37bf2682925e1b282f24146e5486366fe3afaf7c604cef6e38fdfa601',
    '81cae7f0778b929ca259c3528e52d959dc4e0ad2cb04c827d508080872407841', '8353ee9d5b9c2094a20b135144bb63dc21a45d08bd78165c12e295f7fdf9f1d2', '84d706690a5e238c9f646a73ec6c589ff269a95b171f6bf9eded973dd3fef787',
    '86062d8a8400237feddfa1de27de7c8fa3749db997d46146badc253823112868', '8f5c593a5c7d80ed96de029d33b0a680af70f7829b78981a1f91f7c89383d62c', '9412f1d0d83a676e6b2571b45ecd470635cd752c45fb69b49bac42628d7d0cfb',
    '960e5ffcc1ecb6754375ec63d7be40d45a6ecf9d614c89ae072cd193a7c050b4', '97eefc9699e479243791c027c26856e09cafe4f0154657631df5bfc6aec4e8a0', '995d6b7ea2afdf22c5e01df1c9c8da03f9e318681db39c7775a5cbe9262ab3e9',
    '9f1a5c7c86abbdbb7e866b44187f2720b85146c8b7bd2eeae0acacb825eaf69c', 'a0afee5c4578f73011d46d1dd593ae8b97a574f6a06efc11ebcade6c2874a2c6', 'a327e51c7993f5c60910e1c5cd55ab682250c678cc8e2eab4a433285ccdb1f46',
    'a56460b8ccb96820b230e2fcfbf8ea51370bae962c82f2253c47f70d01420cb4', 'a99eefaf4e5efc4c4e39379b6736d373d7eedfb6cdd33488cd4182c3fc0f04d9', 'aa8af6cf3941b1e700b5b10ffdc9758fa981fad3335a516964fe844a44b70d83',
    'ab080737bac518b30720f4cc3012b53c6c9c3b444cb337cb2319b95f386fa099', 'b37198f2e9f207a9a00c553f5e12d9018cb3a04cb8260d5f371e6bc6b9612fa4', 'be8bcd2cd6f8563d9ce76493bc289ee4e02fcce54e7edb4aa3114c4ba42601cc',
    'c3e7040c8179e64f29324ceed5987542bb7d66c1ef79fa64f05021751dd84494', 'c6786085b8f551fedc8f2e6e9409208411ecf56ba8ada7f1178d8c7a82a8d794', 'c67aabbc3c8b79f8f76b14eea26def2bb17e71c45e88a67ee579a3951f7f4406',
    'c7ae548d99269ba9937543b9f59ea8ae5624e46cfd27c7d3d7906d471be9b137', 'cc3f57d7b79b51bc2abbe8261970e7d58a27b3fc7a87de61ac025cd59e1bcac1', 'cdd58c550f701a314c95da7fac5340086467f247a882cc3fd737bb61dbdbf85d',
    'd01a7a454307c8829f4a97b0d913373b29a7cc06db383e990312cdd54bdc4d02', 'd1af82ae910bad7240a63ddd29d888b2bb7c6a10ff5ed26921845ea402073286', 'd4bcc50a3a1d419185fca94e10e86e192c56844ceb8a10d80b7b4c02d650d49d',
    'd4ed75d2a45d882479c47e25423f2e1b7602a5b9cad72ac902ceeef03e04f286', 'd75890d2b43bdf7769809f99fb4cc1f09d5dfea0e25a6ab77a8c26e550e2067e', 'dd623bc5e52ce4a948c0ae2f3c6c1277e93107730de1e012fd8e19d5e6a39028',
    'e259839c7bfe7925ae4c5578ec6fa434d0830ebd6822088bc8f612589dc9c2d1', 'e3917a1e52f1812fa63e1221a6c1b175a65da0079b960164b390237586ce15f5', 'e893503f1fa8569cfae92064fb4118207f6d1c62299cf39c9354d9e6c2301345',
    'ebf1cce064da7d55332ebc443a3598172344057d32977862aac173131f366dfe', 'ebf5fb370b84923f8895bd7b4d033e9e423398471883f6fc705b92227ebbe273', 'eef25ea6c84d65ce2343cf9783c0dfaa10f41f80fcf973202fdbcba52c625fdf',
    'f35fa18f7966335e079154b064d3231c1f2bb63686911d4d466b5ea7cfc4db79', 'fcc118534a71d33ea24fa1b9026349c2619b73e62a2cf93b8a98cfd4c9d9f4d8', 'fd70ad909b94deb27b460692084d9f2b1dbc9df3c6bcfd3caee571e707031e3f',
    'ffec15c1ff9b51058930aa775eb75cf03c63ad9e06e1bd9eb070a190a7f9104a',
  ] },
  // Pregled sprememb pull requesta (tools/pravni-pregled.js, posel »Pravna vsebina«): dodane vrstice diffa se primerjajo s skupinami
  // znamke, podjetja in prireditve. Nedvoumna znamka ali podjetje je zadetek v kakršnih koli črkah, z naglasi, sklanjano in s podčrtajem
  // (»ferrari«, »Ferrarijem«, »moj_ferrari«); izrazi iz natanko in prireditve samo Z VELIKIMI IN MALIMI ČRKAMI kot zgoraj (»ford« = brod,
  // »man_made« ni tovornjak); navadne besede na začetku stavka so samo opozorilo (»Seat height«); osebe se
  // primerjajo z zgoščenim seznamom (n-grami z veliko začetnico). To ni skupina imen.
  fold, besede, zgosti, ngrami,
  izjemeSprememb: {
    // izrazi, ki se v spremembah ne preverjajo (F1 so oznake prometnih znakov in imena spremenljivk)
    izrazi: list('F1'),
    // izrazi, ki so tudi navadna beseda, kraj, enota ali del imen v kodi in orodjih (»ford«, »jeep road«, »google-services«): zadetek samo
    // zapisani kot v seznamu (enobesedna znamka tudi samo z velikimi črkami)
    natanko: list('Honda|Jeep|KFC|Tesla|Ford|Seat|Smart|Jaguar|Lotus|Kia|Mustang|Corvette|Defender|Caterpillar|Hummer|Tatra|Lada|Yugo|Dodge|Genesis|Mack|MAN|DAF|Robinson|' +
      'Continental|Shell|Mobil|Gulf|Martini|Google|Apple|Microsoft|Amazon|Facebook|Netflix|Youtube|Twitter|Instagram|Tiktok|Sony|Nintendo|Playstation|Xbox|Steam|' +
      'Spotify|Disney|Hertz|Fairmont|Hilton|Ritz|Spar|Mercator|Hofer|Subway|Ebay'),
    // od teh z veliko začetnico tudi sklanjani (»Fordom«, »Seatov«); drugi ne (»Tatre« so gore, »Mobile« in »Spare« angleški besedi)
    sklanjani: list('Honda|Tesla|Ford|Seat|Smart|Jaguar|Lotus|Kia|Mustang|Corvette|Hummer|Yugo|Dodge|Jeep|Shell'),
    // navadne angleške besede: na začetku stavka ali niza, kadar sledi mala začetnica ali konec (»Seat height«, »Smart choice«), so samo
    // opozorilo; sredi stavka, pred drugo besedo z veliko začetnico in kot vrednost ključa name, brand … ostanejo napaka
    navadne: list('Seat|Smart|Shell|Steam|Dodge|Defender|Subway|Continental'),
    // »Seat« ob teh besedah z veliko začetnico je sedež (»Front Seat«, »Seat Belt«)
    obSedezu: list('Front|Rear|Back|Driver|Drivers|Passenger|Child|Bucket|Racing|Height|Belt|Belts|Cushion|Cover|Rail|Rails|Position|Frame'),
    // dovoljene zveze: pravila, ki prepovedujejo vir (Google Maps, »nikoli Google«), obvezne navedbe licenc in virov podatkov (Copernicus DEM: © Airbus, tudi
    // na koncu prelomljene vrstice), časopis kot vir raziskave vremena, zemljepisna imena (zalivi, razvodje)
    zveze: list('nikoli Google|brez Google|brez virov Google|never Google|Google Maps|Google Earth|Google Play|Google Open Buildings|Street View|Microsoft ML Buildings|Microsoft building footprints|' +
      "Microsoft's|Airbus Defence and Space|© Airbus|DLR/Airbus|Web Mercator|Gulf Times|Gulf of|the Gulf|Persian Gulf|Arabian Gulf|Continental Divide|" +
      "Río Hondo|Rio Hondo"),
    // osebe (zgoščene vrednosti s seznama osebe), ki so v teh poteh zemljepisno ime: [zgoščena vrednost, pot]
    osebe: [
      ['d4bcc50a3a1d419185fca94e10e86e192c56844ceb8a10d80b7b4c02d650d49d', /ouninpohja/],   // križišče na progi Ouninpohja (Finska)
    ],
    // poti, ki se ne preverjajo: testi (preverjajo, da imen ni), ta seznam, pregled sam, pravila in pravni dokumenti, ki prepovedi naštevajo
    poti: [/^tests\//, /^tools\/pravni-pregled\.js$/, /^CLAUDE\.md$/, /^docs\/pravno\//, /^docs\/odlocitve\.md$/, /^docs\/pravila-podrobno\.md$/, /^docs\/vprasanja\.md$/],
  },
};
