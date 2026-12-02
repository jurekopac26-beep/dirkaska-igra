// The word list of tests/imena.test.js: names the game's texts must never carry (CLAUDE.md, »Pravna varnost«: only geographic names;
// no logos, companies, venues, sponsors, events, car brands, never the names of real persons). Each entry is a whole word or phrase,
// compared without case and without diacritics. Only the geographic name of a place is allowed (Monaco, Spa, Suzuka: places, not venues).
// To forbid one more name, add it here; never shorten the list to make a test pass: rename the text in the game.
'use strict';
const list = (s) => s.split('|').map(x => x.trim()).filter(Boolean);
module.exports = {
  // car makes and model lines
  znamke: list('Ferrari|Lamborghini|Porsche|Mercedes|Benz|BMW|Audi|Volkswagen|Toyota|Honda|Nissan|Mazda|Subaru|Mitsubishi|Suzuki Swift|Ford|Chevrolet|Chevy|Dodge|Jeep|Tesla|Volvo|Saab|Renault|' + 'peu' + 'geot' + '|Citroen|Fiat|Alfa Romeo|Maserati|Lancia|Seat|Opel|Vauxhall|Mini Cooper|Bentley|Rolls-Royce|Jaguar|Aston Martin|McLaren|Lotus|Bugatti|Pagani|Koenigsegg|Hyundai|Kia|Lexus|Datsun|Land Rover|Range Rover|Hummer|Cadillac|Corvette|Mustang|Camaro|Ducati|Yamaha|Kawasaki|Harley|Harley-Davidson|Vespa|Piaggio|Aprilia|KTM|Husqvarna|Tatra|Lada|Yugo|Trabant|Wartburg|Unimog|Caterpillar|Komatsu|Hilux|Defender|Cybertruck|Polestar|Rivian|Dacia|Smart|Abarth|Cupra|Genesis|Isuzu|Daihatsu|Mack|Kenworth|Scania|MAN|DAF|Iveco|Sikorsky|Boeing|Airbus|Cessna|Robinson'),
  // companies, tyre and oil makers, sponsors, media, platforms
  podjetja: list('Pirelli|Michelin|Bridgestone|Goodyear|Dunlop|Continental|Yokohama|Hankook|Shell|Castrol|Mobil|Texaco|Esso|Petronas|Repsol|TotalEnergies|Red Bull|Monster Energy|Rolex|Heuer|Casio|Marlboro|Martini|Gulf|Martini Racing|Brembo|Recaro|Bosch|Sparco|Nike|Adidas|Coca-Cola|Pepsi|Google|Apple|Microsoft|Amazon|Facebook|Meta Platforms|Netflix|Youtube|Twitter|Instagram|Tiktok|Sony|Nintendo|Playstation|Xbox|Steam|Spotify|Disney|Hertz|Fairmont|Hilton|Marriott|Hyatt|Sheraton|Ritz|Ikea|Lidl|Spar|Mercator|Hofer|Aldi|Tesco|Walmart|Ebay|Starbucks|McDonald|Burger King|KFC|Subway'),
  // venues, events and series
  prireditve: list('Formula 1|Formula One|F1|MotoGP|WRC|NASCAR|IndyCar|Indy 500|Le Mans|24 Hours|Dakar|Targa Florio|Mille Miglia|Isle of Man TT|Rally Finland|Rally of Finland|Monte Carlo Rally|Rallye Monte|Pikes Peak International|Nurburgring|Hockenheimring|Hungaroring|Monza Circuit|Bathurst 1000|Macau Grand Prix|Olympics|Olimpijske|World Cup|Svetovni pokal|Red Bull Ring|Spielberg Ring|Circuit Paul Ricard|Circuit de Catalunya|Fuji Speedway|Autodromo|Speedway|Raceway|Motorsport Park'),
  // real persons (drivers, riders, designers, public figures): surnames that are almost never ordinary words, or full names
  osebe: list('Senna|Schumacher|Hamilton|Verstappen|Vettel|Fernando Alonso|Raikkonen|Hakkinen|Nigel Mansell|Piquet|Alain Prost|Niki Lauda|Fangio|Jim Clark|Jackie Stewart|James Hunt|Villeneuve|Bellof|Stirling Moss|Brabham|Ascari|Nuvolari|Tazio Nuvolari|Rosberg|Bottas|Leclerc|Lando Norris|Ricciardo|Carlos Sainz|Sebastien Loeb|Sebastien Ogier|McRae|Makinen|Vatanen|Walter Rohrl|Kankkunen|Gronholm|Latvala|Petter Solberg|Neuville|Ott Tanak|Rovanpera|Esapekka Lappi|Mikkola|Blomqvist|Toivonen|Biasion|Travis Pastrana|Ken Block|Valentino Rossi|Marc Marquez|Jorge Lorenzo|Casey Stoner|Dani Pedrosa|Doohan|Giacomo Agostini|Mike Hailwood|Duhamel|Guy Martin|Joey Dunlop|Michael Dunlop|John McGuinness|Ayrton|Enzo Ferrari|Ferdinand Porsche|Ferry Porsche|Colin Chapman|Adrian Newey|Gilles Villeneuve|Jacques Villeneuve|Paul Frere|Noghes|Mutanen|Degner|Jochen Rindt|Ronnie Peterson|John Surtees|Graham Hill|Damon Hill|Phil Hill|Hans Herrmann|Jacky Ickx|Elon Musk|Donald Trump|Putin|Obama|Joe Biden|Hitler|Stalin|Lenin|Gandhi'),
  // Pregled sprememb pull requesta (tools/pravni-pregled.js, posel »Pravna vsebina«): dodane vrstice diffa se primerjajo s skupinami
  // znamke, podjetja in prireditve, Z VELIKIMI IN MALIMI ČRKAMI kot zgoraj (»ford« = brod, »man_made« ni tovornjak); skupine osebe tam ni
  // (imen resničnih oseb v repozitorij ne dodajamo: za osebe je samo opozorilo pri virih v README, »Zasluge«). To ni skupina imen.
  izjemeSprememb: {
    // izrazi, ki se v spremembah ne preverjajo (F1 so oznake prometnih znakov in imena spremenljivk)
    izrazi: list('F1'),
    // dovoljene zveze: pravila, ki prepovedujejo vir (Google Maps, »nikoli Google«), obvezne navedbe licenc in virov podatkov (Copernicus DEM: © Airbus, tudi
    // na koncu prelomljene vrstice), časopis kot vir raziskave vremena, zemljepisna imena (zalivi, razvodje)
    zveze: list('nikoli Google|brez Google|brez virov Google|never Google|Google Maps|Google Earth|Google Play|Google Open Buildings|Street View|Microsoft ML Buildings|Microsoft building footprints|' +
      "Microsoft's|Airbus Defence and Space|© Airbus|DLR/Airbus|Web Mercator|Gulf Times|Gulf of|the Gulf|Persian Gulf|Arabian Gulf|Continental Divide"),
    // poti, ki se ne preverjajo: testi (preverjajo, da imen ni), ta seznam, pregled sam, pravila in pravni dokumenti, ki prepovedi naštevajo
    poti: [/^tests\//, /^tools\/pravni-pregled\.js$/, /^CLAUDE\.md$/, /^docs\/pravno\//, /^docs\/odlocitve\.md$/, /^docs\/pravila-podrobno\.md$/, /^docs\/vprasanja\.md$/],
  },
};
