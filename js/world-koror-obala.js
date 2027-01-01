// WORLD — Koror, Palau: the lagoon, the ground by the road, the coconut palms, the piers and the playground (docs/proge/koror.md,
// »Laguna, palme in pomoli«)
// Known: from the bridge on, the road runs over a shallow reef flat on causeways: turquoise water on both sides, the deep blue channel only under
//   the bridge, a dredged basin beside the causeway, brown shallows under the mangroves' shore (Sentinel-2 L2A, a cloudless composite of 28
//   scenes 2021–2025, tools/koror/sentinel.py: SEA, 20 m cells, 64 colours); where the ground by the road is bare coral gravel and where it is
//   green (the same composite's vegetation index: BARE, 10 m cells, 0–7). OpenStreetMap (openstreetmap.org/way/<id>): the piers PIERS, the playground PLAY.
// Assumed and said so in the delivery: the coconut palms' places (no source maps single trees; OSM and the land cover only say trees, grass
//   and houses): on low ground near the sea and near the houses, 7–15 m tall; the piers' build (floating pontoons with a timber deck, a gangway);
//   the playground's frames; the gravel's colour (the composite's hue); the houses' doors, porches and tanks. No photograph was at hand.
// On the laid land (the park, the islet: js/world-realizem15-koror.js) the palms ask laidGround, laidWay and laidTaken, not inLake and excluded,
//   which there still say sea.
// Hooked by wrapping PL_LOOK.koror's treeGeo, tree, gcol (the first here) and extra. The sea keeps its meshes, its level and its picture's clock:
// only its vertex colours and its material (World.api.waterMat: small waves, the sky's reflection, the sun's glints) are its own.
// Data: © OpenStreetMap contributors, ODbL 1.0; contains modified Copernicus Sentinel data 2021–2025 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.koror) return;
  const API = World.api, L = API.PL_LOOK.koror;
  const { box, caGround, clamp, lerp, rng, sstep, vrDist, vrNear, waterMat, waterline, shoreBand, addShore } = API, TAU = Math.PI * 2;

  // podatki (tools/koror/sentinel.py)
  const SEA = { x0: -2300, z0: -500, cell: 20, nx: 135, nz: 150, pal: '0a2b4f0a2b4f0a2b4f0a2b4f0a2b4f0a2b4f0a2b4f0a2b4f0a2b4f0a2b4f0a2b4f0a2b4f0a2b4f0a2c4f0c2c4e0b2c4f0d2d4e0b2d4f0c2e5011304e0d315116324b1035521e36441b394f133b54303e371843572a4048354840194c58404b3d31484e21545d3e524a3951534854452d60614a5c51216e6e545d4f396d614f655a3c76695c6a59487768437e6c5d7362438576557f6c4c8272697b675c8c774e91817388716c957f5c9c8b7f99815fac9b76b09c8ea88f6fc8b698bca4a7d7bf',
    d: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbtyyxxxxx0000030000xxxxxtqqqiiiYQKAAAAAAAAehRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASly0xxxyxx00000333300xtxtqqmidddcYRAAAAAAAehRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAKARPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWpy0ytttx00000333330xttqqmmiaddddYAAAAAAAehRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARUZeehhhllhheWSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPhyy0yuuyyy000333330xtqmmmmicaaaacVMAAAAAehRAAAAAAAAAAAAAAAAAAAAAAAAAAAASZhpruw146644641neWRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZpy0yyyyyyy003333330tpmmmmidaaaaacVOAAAAehRAAAAAAAAAAAAAAAAAAAAAAAAAAUblrruww1466666661111rnnlhbbWRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAetyyyyyyxx003333330tpmmmmicaaaaaaaXQAAAehRAAAAAAAAAAAAAAAAAAAAAAAAAWlrrrrrw46666411wwrrw699666661neAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUltyyyxxxx003333333xqmmmmkdaaaaaaaaXTAAehRAAAAAAAAAAAAAAAAAAAAAAAARhrruwuuw166664wuppppr16666699961eAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWpuyyxxxx0035553330vqmmmmidaaaaaaaaXVMehRAAAAAAAAAAAAAAAAAAAAAAAAWpru161yww66611wupprrw441w14699961hRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbpuy0xxxx035555330vqmmmmkkfdaaaaaaaaVehRAAAAAAAAAAAAAAAAAAAAAAAAbruw464yuw464wrrpplpru11yuw14699996rhWURAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZpt00xxx035333330vqmimmkkiddddddddddgeRAAAAAAAAAAAAAAAAAAAAAAAAeru176yuuu111urpppprwwuyyyuuuw469999641rlZUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWly0xxx035533330xqiiimmmkdaaaaaaaaaacQAAAAAAAAAAAAAAAAAAAAAAARhru496yyyyuurrrpu1wruwutyuurrru16666666996wlZUAAAAAAAAAAAAAAAAAAAAAAAAAAAAZry0xxx03533300xqiiimmmmfaaaaaaaaaaaXMAAAAAAAAAAAAAAAAAAAAAASlru49611yyurpppr164rrurtuuuurruuwwyyyy1699961whWRAAAAAAAAAAAAAAAAAAAAAAAAAPhuyxxx03553300xqidiimomfaaaaaaaaaaaaQAAAAAAAAAAAAAAAAAAAAAASluw6761yuurpppuw661urrtttuuyurrruuutttru16666661rhWAAAAAAAAAAAAAAAAAAAAAAAAWpyxtxx3333320xqidiimmkfaaaaaaaaaaaaQAAAAAAAAAAAAAAAAAAAAAAWpu1664wuurrppw66664wuuy111ywurppryyttppru144466666whWAAAAAAAAAAAAAAAAAAAAAAAbptttx03222xxvmiddimmkfaaaaaaaaaaaaQAAAAAAAAAAAAAAAAAAAAAAbru461uurrrrrr49666644444441wtrpprtttttrprww114666641whUAAAAAAAAAAAAAAAAAAAAARhtxxx0222zxvvidddkoomffffffffffffdQAAAAAAAAAAAAAAAAAAAAARhru44yrrrrruu169941466666641wrppptttttutrrww1111166411wrhWAAAAAAAAAAAAAAAAAAAAUltxxxzz2zxvqidddmoookfffffffffffXAAAAAAAAAAAAAAAAAAAAAAUlrw441urrr16699991ww16644441urrprttttttttuww1111444111114wbPAAAAAAAAAAAAAAAAAAAbrttxxzzzvvqiddimsookffffffffffdTAAAAAAAAAAAAAAAAAAAAAAZpuw444wrrr4999996wuuu1144111yttrtttxxytttwwww111111ww1w1461hUAAAAAAAAAAAAAAAAAAUlttxxvvvvvqmidimsookffffffffffXAAAAAAAAAAAAAAAAAAAAAARhrw16674wwu6999961uuuuuw14444yxyttttttttuuwwwwwuywwwrrw111111rbAAAAAAAAAAAAAAAAAAettttvvvqsqmidimsookfffffffffdTAAAAAAAAAAAAAAAAAAAAASepru1699411w699961wrrrrrr14664yyyuutttttrruwwwwuuuurwww11141141rbAAAAAAAAAAAAAAAAAWppppqqpheggggimsookfffffffffXAAAAAAAAAAAAAAAAAAAAAAZlpru16971wwu199941wurrrprw1441yutuutttttrruwwwwwuwurw1111444wwwwpZAAAAAAAAAAAAAAAARelheZbeebRRUbhptsokffffffffdTAAAAAAAAAAAAAAAAAAAAAASbhpu1696wurrw6961wwurrrpruy1yyytrttttttttru11ww1uuru11144461wrprrlWAAAAAAAAAAAAAAAAUbbeeeeeeWZennrwutmiiiiiiiicAAAAAAAAAAAAAAAAAAAAAAAAAShw141wurrru4961wwurrrruwyyyyytttppttrruurw4w1wuuruwur166641urpprlZAAAAAAAAAAAAAAAPWbeeeeeZbnnnnrwwwuuuuuuuurhNAAAAAAAAAAAAAAAAAAAAAAAAUlwwurrrrruw69944wurrrruuuyyyytttppppprtuuw1111uuwywuu14444wttrruurbNAAAAAAAAAAAAAMUWeeeeblhnnnnrwwwwwwwwwwwwrWAAAAAAAAAAAAAAAAAAAAAAALbrwurprprw66999664uuuruuutyutxxtttppttttuuw1411uw111wwww111wutrrruurbAAAAAAAAAAAAAAMPUZbbehhnnnnrwwwwwwwwwwwwweAAAAAAAAAAAAAAAAAAAAAAAShrwuuurru6999999961wuuuyuuuttxxtttttttttuuy111uuww1ywwwwwwww1yrpprrrpZAAAAAAAAAAAAAAARbZbnnnnnnnrwwwwwwwwwwwwrbAAAAAAAAAAAAAAAAAAAAAAAUlrruuurw169__9999996wyyyuuuuyytttttrrtttuyyw11uwywwyyy1yuuuuwwuppppprlZAAAAAAAAAAAAAARehennnwrnnrwwwuupllllllhSAAAAAAAAAAAAAAAAAAAAAAAWprurrrrwww499699999961yyuuuyyxttttrrrrrttyuww111yyuy001yyttuuyyyurpppplWAAAAAAAAAAAAAAUZbnnnwwnnrwwrpjWSSSSSSRAAAAAAAAAAAAAAAAAAAAAAAASluwurrrurpryww479999961wyuuttttttrrrrrrrttuww11yutuy11yyyytuuuuwwurrppphUAAAAAAAAAAAAAAASennwnnnrrrjicOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMeuwwwuuurrppruww1467971yyyuttttttrrrruurttuywyyttrryyuuyyyyyuuuwwwwwurpphSAAAAAAAAAAAAAAAZ1wnnnnnnnjicOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbrw11wurrrppprruwww4991uuuttttttrppruuuutttuyyuruuuyuuuyyyyyuurruuwww1wuphUAAAAAAAAAAAAAAl71nnnnnnnjicOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWlrww1wrppppprrrurpw691uuutttttppppruurrtttuyyuruuuuuuuwyyyuyuurruww1111ruhSAAAAAAAAAAAARr71nhnnnnhiigQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUerw1wrpppppprrrrr1961uuutrrrttpprrrpppttttyyuuuyyuuuwwwyuuuuurrruw1111wupZAAAAAAAAAAAARt71nhehhhgiigQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANbrwurppppppprrrr161uuuutrrpttpprppppptttuuuuuuuuuuyyyyuuruuuurrrruw11wrleUAAAAAAAAAAANl71neeeeegimgQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASpwwurppppprrrrr46wutuuttpprrpppppppttttuuyuwyyyyyyyyuuuruuuurrrrru11wplheSAAAAAAAAAAAZ34neeeeeWYigQQQQQQQQQQQNAAAAAAAAAAAAAAAAAAAAAAAAPhuwwurrrruuuuuu46wutuuttpppppppppptttttyy0yyyyyyyyyuuuuuurrrpppppry00rlheSAAAAAAAAAAAPl4nheeheRViidddddddddddVAAAAAAAAAAAAAAAAAAAAAAAAAZprppruurruuwuuw6wrttttttttpppttttttttuyyyyyy0yyyyuuuuuutrppppppppt00uleZPAAAAAAAAAAAAUheeeehZAQcidddddddddddYAAAAAAAAAAAAAAAAAAAAAAAAARbbWUerpbelrwwuw61uuttttttttttttttttttuyy0yy00yyyuuuttttttppppppppttylbbUSRAAAAAAAAAAAAPWWbbbQPSYgiiiiiiiiiiicPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAShhRAUhuwu161yyttttttttttttxxtxxtuy00000yyyuuuttttttttttrppppppleWhhlZMAAAAAAAAAAAASZZWYWbhpqmiiiiiiiiiigSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAehPAAWrwu1441yuttttttttttttxttttxyx0000yyyuuttttttxttttrrppplllbWhlulSAAAAAAAAAAAAWleShptxxvqmiiiiiiiiiiTAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUllSAAWruu1174ytttttttxttttttttttxxx0000yyyuttttxxxxxxxyuy1wrllleWZblrUAAAAAAAAAAAARZULe0352zvqqqqqqqqqqmYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbrhRAPeuyy6673ytttttttxttttttttttx000y00yxyxxxxxxxxxxx0x046wnhlheeZZZZSIAAAAAAAAAAAAAAAb38532zvssssooooooYAAAAAAAAAAAAAAAAAAAAAAAAAAAASlwpUAZpuy19740ytttttttttttttttttx01011000333333300000000441rheeeheebZhlbAAAAAAAAAAAAAAPl78852zzssooooooookVAAAAAAAAAAAAAAAAAAAAAAAAAAMbu1ubNhyyy49960ytttttyytttttttxxx0440000333588853333300yurlheWZeheeebp37wZAAAAAAAAAAAAAUr7785522zsooooooooogOAAAAAAAAAAAAAAAAAAAAAAAAPbr14ylep0y179770yyutyyyytttttttx004440333333388855333300rhbbbWPUeehhly1w44rWAAAAAAAAAAAAWr4755552zsooooooooomYAAAAAAAAAAAAAAAAAAAAAAAAWlu11yury0y49774yyyuyyytxutttttxxx0300035533358888533000ylZWbbZUUZhhhr1whr44lRAAAAAAAAAAARhy3555522zsqssqqqoooiQAAAAAAAAAAAAAAAAAAAAAAARWhy10ury047774yuyyuuyyttttttttxxxx0x03888333558855300xywhSUWSSUZbbhnnnnnnw74eAAAAAAAAAAAAShy355552zvsssqqooookYAAAAAAAAAAAAAAAAAAAAAAAAASl00yuyy4774ytuyyyuyyttttttttxttxxxx35530x0233552zxturrhSLNMSUbZUhnnnnnnl46rWAAAAAAAAAAAASh035552zvvsqqomoookiQAAAAAAAAAAAAAAAAAAAAAAAAAh00yyyy4974yuuyyyyyytttttxxxxtxxxxz233300333352zxthlllhbSARZbZZbhnnnnnnhr44lRAAAAAAAAAAAAUl055332zvsqommoookkYAAAAAAAAAAAAAAAAAAAAAAAAAZy0yyty6974yyyyuxxyxtttttxxxxtxx02330023333355222xlheWWZUNWebWZhnnnhnnnnh161bAAAAAAAAAAAAAUhx3332zvvsomkoookkiYPAAAAAAAAAAAAAAAAAAAAAAAWy00yuu4--4yuyyyyyxxtuyuxxxxttx035552222555555222xthZWWZRUZZZZbnneZennnnnn44yZAAAAAAAAAAAAAShtx000vvvsmkoookkoicSAAAAAAAAAAAAAAAAAAAAAAUt000116-730yyyuttxxyyyxxxxttxx0585222225553333550tlhhllZbZWZZeeZUZnnnnnnhl14yWAAAAAAAAAAAAARZlt00xvvvqmoookkokiYAAAAAAAAAAAAAAAAAAAAAAZrxx0017-74441yuttyuuyutxxxxxxx35552zz225532235853tppprrhZSZbbbSSWhnnnnnheeel1lPAAAAAAAAAAAAAASexx0zvvvssoooookkiYAAAAAAAAAAAAAARAAAAAAbyxxtty474y4641ytuyyyyyyxxxx0033552zzz2253220058850trrrpeZWbeWSSZnnnhhhhbZbZZhrbAAAAAAAAAAAAAAASltx0zzvvsssoookkmmYAAAAAAAAAAAASbUAAAAPhyxxrrty0yry0441yyy111100xx02355532zzzz22xxttx35533yttpleeebWUWZhnnheeeZSWZWZZnrZAAAAAAAAAAAAAAAWpxxxzzvvvssoommooiUAAAAAAAAAAAPWSWZUUetxxxttyyypbl0044yy1414440003355552zzzzzzxtttttx3333yrrppplhZZhhhnnhbbZWUUUZZehrwlWAAAAAAAAAAAAAAAZpxxxxvvvssooomoooUAAAAAAAAAAAAUUhrpryxxxyyy00ylRey04641144444303588852222222vqqqqqqt0000uprrrrrlbennnleWUZWUSUSZhnw661lSAAAAAAAAAAAAAAPhtxxxvvvsqqmmmmmkAAAAAAAAAAAARhpy000xxxxyyy000lRWr046664444430358888522555522vqqqqqtxxyytpppruyullnlebWRLRUWSNUhn1-_-71hPAAAAAAAAAAAAAAUltxxvvvqqmiiigggAAAAAAAAAAAAWr04730xt0yuu0001hALey467764440005888888855555522vqqqttxx00xpppptuurrrhSPNAAKRSWZen4-____71bAAAAAAAAAAAAAAAWltxvvqqmjgjjgcgAAAAAAAAAAAAby4773xyuyyu14444hAAUl14774440xx35888888888555522zvqtttxzz00tpppprruurlUAAAAAZZhhn17______71bAAAAAAAAAAAAAAAZpxxvqjgcgjjcccZRAAAAAAAAAKh07730x44yy144641lPAAWr477410yx0358888588888552222zvvxxvvvvxtjjptyyywwrZPAAALSbnww47--_____7rWAAAAAAAAAAAAAAAbpttmggcgjmggcrhZNAAAAAAAUp0750006644444764rUAAMl4770000035888855888855222222zzxvqqqqqjgjp030yywrWAAAAAAUu414777-____-6pUAAAAAAAAAAAAAAPZlpgjqqqqqqjgruphZUWbbPAUt330y467777767774wbAARl4740003355888555888555225222zzvvqqqqqjjmx33300yueRAAAAASp47777777____-4lSAAAAAAAAAAAAAAAZlpvvvvvvvqmZryytrrupbRZy30xy0744777777641pUAZu473x035588855555555555255522zvsqqmmqsqqv353335530lZRAAAAWy7777777-____-4hRAAAAAAAAAAAAAARhtxzxxz22zvRht00yyyyphpx0xyy4444797776111yhZp1473035888885522222255225552zvmjjcgjqvzz25555558853ylZRAARp7-------_____-4eAAAAAAAAAAAAAAAZrx0022222zUhruuytxxyuyx0000444479741yhpyyuu14673335888885552222222zz222zzsgTTTgmqvz22555555555553ylZbl47---_----_____-1bAAAAAAAAAAAAAANhy03555222pphlruutxxxty4774777774rebZLeuy0044775335888855555222222zszzzzzsjYTVcjqvz2225553255558853347777------8-_____7uWAAAAAAAAAAAAAAWlx3555522ulUerrrrptty167477774reUAAAAUhruu04735558888885552zzz22zssssssssogVcVcqvvzz22222zz2255888888-------------___-7rUAAAAAAAAAAAAAAbr0555555uplpuuutruy147437774hSAAAAAAARUUZu4733588888885522zzzz2zsssssoommjVcVgojcqzzz2zvvqzz255588888------------__-_-4hAAAAAAAAAAAAAANbr058888uuuuutuyyy147776776yUAAAAAAAAAAAby475588888888552zzzzz2zsssosomimjVcVgkidmvzz2zvmiiqzz22258888--------88-------yWAAAAAAAAAAAAAANZr05888uuuuuuuyy1447777764yUAAAAAAAAAAAhy43588-888888552zvvvvzzsssosomimjVcVgkkfmvzz2zqidiiqsqqq2555888------8888-----5hLAAAAAAAAAAAAAAAZp38--wyuyuuw1144667774041ZAAAAAAAAARUl04338---88888522xvvvvvvsssosomimjVcVgkkfmvzz2zqfdiijmjjgvzz25588---8888888-----yWAAAAAAAAAAAAAAAAZr47-11111114444466740041hAAAAAAARblly0338---88888552zvvsqqqqqssosomimjVcVgkkfmvzz2zqddiijmijgmmqz22588888888558888--7lRAAAAAAAAAAAAAAAAZr1044444144441476440011hAAAAAAAbtxy0338----88888852zvssqqqqqqsosomimjVcVgkkfmvzz2zqddiijmijjgTcjqz2222555885555558--1hSAAAAAAAAAAAAAAAAZhl444444444444464000ypWAAAAPWSey00033888-888555552zsqqmmmmmmmosomimjVcVgkkfmvzz2zqddiijmijjYSYYgqvssvzz22555522258-71lUAAAAAAAAAAAAAAAAPR144433440344444000ubAAAAMetlly000355888885555222zsmmmmmmmmmmoomimjVcVgkkfmvzz2zqddiijmijjYRYYgqsmmssvz22222222228-7yeAAAAAAAAAAAAAAAAAA100033000033444430yWNWZZhy0003333355888855522z22zsmikkkkkkkkkmmimjVcVgkkfmvzz2zqddiijmijjYRYYgqsmkooszzzvzzzzz225-80hPAAAAAAAAAAAAAAAAA0000000300333344330lltyy03333335333558855522zzzzvqiiifiiiiiiiiiikjVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzvqqqqqv225883tZAAAAAAAAAAAAAAAAA0000000003333333333000033355555555555555222zzzzvsqigddddddddddddigVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzvqqqmjqz258883pSAAAAAAAAAAAAAAAA000333330330003333333333355888888555555522zzzzzssqidddddddddddddigVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzvqqqmmssz25885yWAAAAAAAAAAAAAAAA00333333333000000330333558888888855522222zzzzzvsqmiddddddddddddddgVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzvqqqmmqqsz58880lUAAAAAAAAAAAAAAA33333333330x0002330x333588888888522zvvvvvvvvvssqmidddddddddddddddgVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzvqqqmmqssv258870hPAAAAAAAAAAAAAA55588855530x0022330033558888888850vvsqmmqsqqqsomiidddddddddddddddgVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzvqqqmmsssvz25587ybNAAAAAAAAAAAAA888888888500xz2222223355888888850zvvsqmmmmmmmmmiddddddddddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzvqqqmqsvvvvz25884rZAAAAAAAAAAAAA888888855300xvzz2zz2235555888883xzzzvsmmiiggiiigddddddddddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzvqqqsvvvvvzz258-70lSAAAAAAAAAAAA88855555530zvvzzz22zvz2235555552xvzzvsomjgYcggggcdddddddddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzvqqsvvvvvvvz2588-4uWAAAAAAAAAAAA555555522222zzz222zvvvzz2255552zzzvvvsomgcVYccggYcddddddddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzvssssssssssvz258-71eAAAAAAAAAAAA222222222222zzz22zzzvvzzz222222zzvssssomgYVYcadgYYcdddddddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqzzsqqqqqqqqqqsz255874lSAAAAAAAAAAAz222z2zzzzzzzzzzzzzzsvvvvzzzzzzvvsssssoidcaccadcYYccddddddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqvsqqqqqqqqqqqsz233577yZAAAAAAAAAAAmz2zzzzsssszzzzvsssvsssqssvvsssssssooomifdaaaadcYYYccdddddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqskkomqqmmmmmmmmmmmmqv2235-74lSAAAAAAAAAAYqzzzzzssoossssssoosssqmmooooooookkkoomifaaaaadcYYYYccddddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqskkoommmmmmmmmmmmmmmszz358-4ubAAAAAAAAAAAWjzzzzssoossmkooooooomkkkkkkkkomkkkoomifaaaaadcYYYYYcddddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqskkmmmmmmmmmmmmmmmmmsvv25--71pWAAAAAAAAAAAUmzzzssoosokkkkkooookfkkkkkkkkkkkkoomifaaaaadcYYYYYccdddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqskmmmmmmmmmmmmmmmmmmmqvz3---71lRAAAAAAAAAAAYszzssoosokkookooookfkkkkffkkkkkkoomifaaaaaacYYYYYYccddddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqsmmmmmmmmmmmmmmmmmmmmmvz38--74uWAAAAAAAAAAAAYqzssoosokoookooookfkkkffffkkkkkoomifaaaaaacYYYYYYYccdddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqsmmmmmmmmmmmmmmmmmmmmqv238---71bAAAAAAAAAAAAATjssoosokoookooookfkkkffffkkkkkoomifaaaaaacYYYYYYYYccddddddddVcVgkkfmvzz2zqddiijmijjYRYYgqvvvvvvvvvvvvvvvvvvvvvvz238----6pUAAAAAAAAAAAAAVmsoosokoookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYYYccdddddddVcVgkkfmvzz2zqddiijmijjYRYYgqvvvvvvvvvvvvvvvvvvvvvzzz038---71lSAAAAAAAAAAAAAYooosokoookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYYYYccddddiplmcgkkfmvzzzzqddiijmijjYRYYgjjjjjjjjjjjjjjmmmqvvvvvvv0358---71hSAAAAAAAAAAAAPgoosokoookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYYYYcccddipuuupqmqkmvvxxxqidiijmijgYRVTVVQQQQQQQQQQTTVVXXcmvvvvvvv258----71lUAAAAAAAAAAAATiosokoookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYYYYYcccipuuuuuuuuttuuuuuupiiijmjgYTOQQQQQQQQOOONMLNQTVVVXisvvzzvv258---_-41hPAAAAAAAAAAAAYosokoookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYYYYYYcgpuuuuuuuuuuuuuuuuuurrpjgYTQQQQQQQQQQQQOOONMJMOTVVXdmsvz2xz2588----74uZAAAAAAAAAAAANgsokoookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYYYYYYgpuuuuuuuuuuuuuuuuuuuuurgTQQQQQQQQQQQQQQQQOONLALOTVXdikqz2zz25588-7774ueAAAAAAAAAAAAATmokoookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYYYYYgpuuuuuuuuuuuuuuuuuuuuurgTQQQQQQQQQQQQQQQQQQOONMAJOTXdikkqzzz255577334ylWAAAAAAAAAAAAAAVjkoookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYYYYcpuuuuuuuuuuuuuuuuuuuuurgTQQQQQQQQQQQQQQQQQQQQQOOMJAOVdiiimsvzz2533330ylUAAAAAAAAAAAAAAAATioookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYYYcpuuuuuuuuuuuuuuuuuuuuurgTQQQQQQQQQQQQQQQQQQQQQQQQQONNTdiikoszzz230yylheUAAAAAAAAAAAAAAAAAPcoookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYYcpuuuuuuuuuuuuuuuuuuuuuupXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXimmqszz22230xlSAMAAAAAAAAAAAAAAAAAAATiookooookfkkkfffffkkkkoomifaaaaaacYYYYYYYcpuuuuuuuuuuuuuuuuuuuuuuujaaaaaaaaaaaaaaaaaaaaaaaaaaaaadimmqszz2223300hNAAAAAAAAAAAAAAAAAAAAAAYookooookfkkkfffffkkkkoomifaaaaaacYYYYYYcpuuuuuuuuuuuuuuuuuuuuuuuujcccccccccccccccccccccccccccccdiqsvzz22223530rWAAAAAAAAAAAAAAAAAAAAAASiokooookfkkkfffffkkkkoomifaaaaaacYYYYYcpuuuuuuuuuuuuuuuuuuuuuuuurcVVVVVVVVVVVVVVVVVVVVVVVVVVVVVgmqvz2225553330ueAAAAAAAAAAAAAAAAAAAAAAAYmkooookfkkkfffffkkkkoomifaaaaaacYYYYcpuuuuuuuuuuuuuuuuuuuuuuuuulTQQQQQQQQQQQQQQQQQQQQQQQQQQQQTgmqv22555555334yhRAAAAAAAAAAAAAAAAAAAAAAAVckoookfkkkfffffkkkkoomifaaaaaacYYYcpuuuuuuuuuuuuuuuuuuuuuuuuuugVVVVVVVVVVVVVVVVVVVVVVVVVVVTTVgmqv255555585761pUAAAAAAAAAAAAAAAAAAAAAAAAOYiookfkkkfffffkkkkoomifaaaaaacYYcpuuuuuuuuuuuuuuuuuuuuuuuuuupdcccccccccccccccccccccccccccccgmqsz25558888--74wePAAAAAAAAAAAAAAAAAAAAAAAAATjokfkkkfffffkkkkoomifaaaaaacYcpuuuuuuuuuuuuuuuuuuuuuuuuuuridddddddddddddddddddddddddddddcimsv2255588-----74whWNAAAAAAAAAAAAAAAAAAAAAAAATgkfkkkfffffkkkkoomifaaaaaaccpuuuuuuuuuuuuuuuuuuuuuuuuuuupccccccccccccccccccccccccccccccgkmsz558888------7741reUAAAAAAAAAAAAAAAAAAAAAAAATdfkkkfffffkkkkoomifaaaaadjpuuuuuuuuuuuuuuuuuuuuuuuuuuuuhQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQckmqz588888---76441144wlZAAAAAAAAAAAAAAAAAAAAAAAAYfkkkfffffkkkkoomifaaaadpruuuuuuuuuuuuuuuuuuuuuuuuuuuupYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVims258877777741yyyy441ulWAWWWWWWWWWWWWWWWWWWWWWWZdkkkfffffkkkkoomifaaadpuuuuuuuuuuuuuuuuuuuuuuuuuuuuuupVOOOOOOOOOOOOOOOOOOOOOOOOOOOOAAQcms2885777641yuuuuuyyuurlWppppppppppppppppppppppppkkkfffffkkkkoomifaadpuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuujXXXXXXXXXXXXXXXXXXXXXXXXXXXXVQOTcoz255301111uleelrrllllpppeeeeeeeeeeeeeeeeeeeeeeeebdkfffffkkkkoomiiddpuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuurcVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVXdks22530rpruupWAPZebUSSUUZbAAAAAAAAAAAAAAAAAAAAAAAAATgfffffkkfiigccebbhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcfffffffffffffffffffffffffffffffosz2220pZUZprpbIMUSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATdffdXYYVTQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVikkkkkkkkkkkkkkkkkkkkkkkkkkkkoosz22230lUAMblhZSSWUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVXXQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYkooooooooooooooooooooooooooosz2225553yeUARUSNSZZSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcoooooooooooooooooooooooooooz222255874wlZAAAAAUSKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATioooooooooooooooooooooooooszz255588874wlWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPgoooooooooooooooooooooooooszz255588-741wlZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbqoooooooooooooooooooooooszzz288888-761wueLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbpiiiiiiiiiiiiiiiikkmmoosv222588888-771rlZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbpiiiiiiiiiiiiiiiiikkmmosz558888888--71lWLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbpiiiiiiiiiiiiiiiiiikkmsz2588888-----74wlWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbpiiiiiiiiiiiiiiiiiiiimv25888---------76whRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbpiiiiiiiiiiiiiiiiiiiis25888---------_-71rbWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbtjggggggggggggiiiiimsz58888---------__94wupZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbtjccccccccccccggiimsz25888----------___641whAAReeWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbtjccccccccccccccgiqz25888-----------___741ueNASlpWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbtpjggggggggggggggms225888----------___-71reSAAAWZLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyqmmmmmmmmmmmmmmsz2558888---------___-71pWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyxqooooooooooooosz225588888--88--77-_-74whSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxvqooooooooooosz2225588888887774147-764wbAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxvqoooooooooszz22555888888741lWb177661pZPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxxxvqoooooosssvz22255558874wpZASr46641wpZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxxx0xvqoosssssvz2222555853uhWPNbr14wrpheSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxxx000xvsssssssszzz222330ylSAARhprlbUUPNAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxxx00000xvqqqqqqqqvzzxxtureAAAAZZUSAAAAAAANNAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxxx0000030xsqqqmmmmqqqplphUAWbehSAAAAAAAAASSLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxxx000003000xqmmiggccgjgbRAAUeppWAAAAAAAAANNAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxxx0000030000tmmmigccjqphRAAARblWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxxx0000030000xxqmmmjjqvvlSAAAANUKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxxx0000030000xxxqqqmmv2zpUAAAAAAAAAASRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbuyyxxxxx0000030000xxxxtqqsz22pUAAAAAAAAAAbePAAAAAAAAAAA' };
  const BARE = { x0: -2300, z0: -500, cell: 10, nx: 270, nz: 300, rows: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,243,4,240,10,238,13,237,15,234,19,229,25,227,28,224,31,222,33,219,36,217,39,215,41,213,43,210,45,208,47,206,49,204,50,202,52,199,54,197,55,195,56,192,58,190,58,188,58,186,58,183,57,181,55,179,54,177,54,174,54,172,54,170,54,168,54,165,55,163,54,161,54,159,54,156,55,154,54,152,54,150,54,149,53,147,52,146,51,145,50,144,49,142,48,141,47,140,46,139,45,137,44,136,43,135,42,133,42,132,40,131,39,130,38,129,37,128,35,127,34,126,34,125,34,124,34,123,33,122,33,121,33,121,31,120,31,119,31,119,30,118,29,118,28,117,28,116,28,116,27,115,27,115,26,114,26,113,26,113,25,112,26,111,26,111,26,110,26,110,25,109,26,108,26,108,26,107,26,107,25,106,26,105,26,105,26,104,26,104,25,103,26,102,26,102,26,101,26,101,25,100,26,100,25,99,25,99,25,99,24,99,24,98,24,98,23,98,23,98,22,98,23,98,24,98,25,98,26,99,26,99,27,99,27,99,28,99,29,100,29,100,29,100,30,101,29,102,29,103,28,104,27,105,27,107,25,108,24,109,24,109,24,110,24,111,23,111,24,111,24,111,25,112,24,112,25,113,24,113,25,114,24,114,25,115,24,115,24,116,24,116,24,117,23,117,24,118,23,118,23,119,22,119,22,119,22,119,23,119,23,119,23,118,24,118,24,117,25,117,25,116,26,116,26,116,25,115,26,114,26,113,27,112,27,111,27,110,27,109,28,108,29,108,29,107,29,106,30,105,30,105,29,105,28,104,28,104,28,104,27,104,26,104,28,104,29,104,29,104,30,104,31,104,31,104,32,104,32,105,31,105,31,106,30,106,30,107,29,108,28,109,27,109,27,108,27,108,27,108,26,107,27,107,26,107,25,107,24,107,24,107,23,12,117,10,119,8,122,7,123,6,124,6,124,5,125,5,125,4,126,4,126,4,127,4,127,4,126,4,126,5,125,5,125,6,124,6,123,7,122,8,120,9,119,12,115,15,111,21,104,25,98,28,93,31,84,36,77,45,65,52,55,55,42,57,37,59,32,61,27,64,21,67,15,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    d: 'AAABABAAC2u3qIA____8SAAB_____qn-IAAAn_____3__8dlzJv____-_____l__8Kv____3_____xn__7An________3__hv__pAC3-2_m____3__sjkjIAAn-__29v_______oAAAAAE_____3-_______9AAAAAAl3_____3________9AAAAAAD_____AH3________oAAABAAf_____4A93_1v____8ABAAAAC3___AAAAA29U2__-__9iAAAAAO___AAAAAAAHW_2-0n_9QAAAAAX___AAAAAAAAA73iv2ttrAAAAAAC___vAAAAAAAADU9Rn-iMQAAAAAABv__eAAAAAAH9bRTZMbv0gAAAAAAAW_4AGAAAAAA__8TckQAf_yAAAAAAAE_4AAAAAa__3-39ltiASv-YAAAAAAAE4AAAHMkAn_d2rsbIACktrAAAAAAAAAAAAAFlkcjmkLJaIADklkIAAAAAAAAAAAAAAHqKpAAAKAAADjckYAAAAAAAAAAAAAA9KmQAAIAALTkjjQALAAAAAAAAAAAEk3-JhAAAH8fsaJAEgAAAAAAAAAADt__2oAAC31nrRAAGAAAAAAAAAAAA2___wAAA_zkrIAAAAAAAAAAAAAAA____QAAAHglhBAAAAAAAAAAAAAAH___9AAAAHImiAAAAAAAAAAAAAA___1v_IQAAAIkRAAAAAAAAAAAAAH__A8vAAAAAAACAAAAAAAAAAAAAA__4AAAAAAAAAAIAAAAAH_AAAAAH__4AAAAAAAAAAAAAAAAA_1AAAAH__4AAAAAAAAAAAAAAAAAA_jAAAA___AAAAAAAAAAAAAAAAAAGvhYAAH__4AAAAAAAAAAAAAAAAAA-_ZM___4AAAAAAAAAAAAAAAAAAAH1bZL3__AAAAAAAAAAAAAAAAAAAH0ICb__4AAAAAAAAAAAAAAAAAAAH0AAf_-uAAAAAAAAAAAAAAAAAAH7AAn__8AAAAAAAAAAAAAAAAAH_YAKe__9AAAAAAAAAAAAAAAAFuQBIAf__wAAAAAAAAAAAAAAA-rJJAAEje14AAAAAAAAAAAAENzbIAABU19nAAAAAAAAAAAAYVsYAAAAYAAAAAAAAAAAAAAherIABLaYAAAAAAAAAAAAAABmhABWAAAAAAAAAAAAAAAAHuu4bAAAAAAAAAAAAAAAAA_-AAAAAAAAAAAAAAAAAAAH_AAAAAAAAAAAAAAAAAAAH_AAAAAAAAAAAAAAAAAAH_AAAAAAAAAAAAAAAAAA_AAAAAAAAAAAAAAAAAH_AAAAAAAAAAAAAAAAA_4AAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAA_4AAAAAAAAAAAAAAA_4AAAAAAAAAAAAAAA_4AAAAAAAAAAAAAA__AAAAAAAAAAAAAAH_vAAAAAAAAAAAAAH_9wAAAAAAAAAAAA_z_lAAAAAAAAAAAH_8uQQAAAAAAAAAH_AHIAAAAoAAAAAH4AABAAQEUAAAAA_AAAAAAFYACAAA_AAAAwADkIAAoA_AAAAAAAAAjAAf_AAAAAAAAAfAAH4AAAAAAAAAtAB_AAAAAAAAAGoAvAAAAAAAAAA0APAAAAAAAAAArAbwAAAAAAAAAcDIAAAAAAAAAAATYAAAAAAAAAAAFILAAAAAAAAAACQMwAAAAAAAAADAAIAAAAAAAAASAAAAAApAAAAATAAEAAAAqaAAKiAAAAAAAAAYAKiAADAAAAAAAABoAAAAAAAAAHIEoAA4AAAAAAAAt-ACAAAAAAAAA_4H4AAAAAAAAAH4AAAAAAAAAAA_4AAAAAAAAAAA_AAAAACAAAAAA_AAAAAFAAAAAA_AAAAACAAAAAA_AAAAAHAAAAAH_AAAAAAFvAAAH4AAAAAAIAYAA_4AAAAADAAHAH_AAAAAAQAAD__4AAAAAHAAAA3_AAAAAAwAIAlW3_4AAAAAdtmQABIN4AHC1_-AAAAAAA7u3_oAAAAAAHm3_7AAAAAAGl__6AAAAAAA7X_-IAAAAAAAHW_8QAAAAAAAAF3_aAAAAAAAAA8_yQAAAAAAAAAGvpYAAAAAAAAAAE_mIAAAAAAAAAA-2zIAAAAAAAAAADfzQAAAAAAAAAAEDacgAAAAAAAAAA6BndYAAAAAAAAAA8X-9gAAAAAAAAAAwn3_pAAAAAAAAAwO__9AAAAAAAAA6G___YAAAAAAAHZv__9QAAAAAA7Af___gAAAAA7AAf-_8QAAAAAAAE2_8gAAAAAAAEm-UAAAAAAAACe7BAAAAAAAAK3gAAAAAAAABV2QAAAAAAABjc1AAAAAAAAAjKuIAAAAAAAAABegAAAAAAABJBTyAAAAAAACSRK_IIAAAAAKTaJ3oAAAAAABKSJ36AAAAAAATaT_-QAAAAABbrd__pIAAAAAlrm__5IAAAAAsSc3_4AAAAAAIACv7AZAAAAAAAAJAARAACAAAAAAAAAAATIAERTIAAAAACQAl37AAAAAADQARmYRAAAAAVAAFzzAAAAAFQAO3-AAAAADYAW__AAAAABYAE__AAAAABbAAF_5AAAAADgAAFuAAAAACsAAAFgAAAAAD0AAACAAAAAAF1AAAAAAAAAAAnwAAAAAAAAAAD3AAAAAAAAAAAAlAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAABAAAAAAAAAAAAABAAAAAAAAAAAAAAIAAAAAAAAAAAAABIAAAAAAAAAAAAACIAAAAAAAAAAAABZAAAAAAAAAAAAAaAAAAAAAAAAAAAQAAAAAAAAAAAABAAAAAAAAAAAAAAAAAdAAUAAAAAAAAABIAFAAAAAAAAAAAADYAAAAAAAAAAAJAAAAAAAAAAAAAJAAAAAAAAAAAAAAAAAAAABIAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAACRABAAAAAAAAAAABbSBIAAAAAAAAAABdjbaIAAAAAAAAAKljd2ttYAAAAAAATe-3___oAAAAAAAS_____8AAIAAAACv____oAAAAAAABd3_2iAAQAAAAAARJAAAAIAAAUAAAJAAAABAAAAlAAAIAAABAAAANQAACjAABIAAAAQAAAmhIBQAAAAAAAAN0ALjYAAAAAAAV1AFczAAAAAAAVYAk-ZAAAAAAAAAd80SAAAAAAAAW0zrAAzZdjqAAAAccAIAAAAAAAAAAALipAAAAAAAAAAAAAAAAAAAAAAAAAAe-qIAG8bBkjAAAAMUoBAAAAAAAAAAAF0mIAAAAAAAAAAAACZAAAAAAAAAAAC3-AAAScQADuYAAAChUAhAAAABAYBAAACaYAAAAAAAAAAAAALAAAAAAAAAAAAMcpAAAIcRAAchdQAAaKIBAAJAAUjAIBIABAAAAAAAAAAAAAAAQAAAAAAAAAAABYMYAAFAZIAAdi_pICZJKEAAsIASTRICAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAQCAAAFkYSAB31_toCiKaNAAlzUSfaIDQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAHjklrYf_ssrAkAkSpAVn-139aAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQAAA6U_-2k37MkQEYCkcQCb__u2jQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICAAAH9u___8W0uuhX8TlrICB__3-IAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIJAAAF_____7F-_lr3_9lycAC___-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAF-____6O9slu_tujYCAD___-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAu3-3__j1Re2_8aTIAAA3___gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAEf_l_-8AAC_--sIAAAAP___7AAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAEV_1c9yAAB1k11JAAAAX__1rJSaLYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAIABAACcdYNdAAQWIDSkpAAAB__QAAAKbkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAbaIAJQACCIBIKUIAAAH8AAAABBSYAAAAAAAAAAAAAAAAAAAAAAAAABAAIAAAAABIAAIAAABBvQUSAAAAvoAUhE2ZqIBAAAAAAAAAAAAAAAAAAAAAAABQAAAAAIAAAAAAAAAAACdkjAAAAASRbliLsBsIUQAAAAAAAAAAAAAAAAAAAAAAAAAAAADqAAAAAAAAAIAD9QAAAACAAbv0kQBiAmrALQAAAAAAAAAAAAAAAAAAAAAAAAAUzEYABSAIACAAvoAAAAAiADu_3yBTIV_ZCqAAAAAAAAAAAALQAAAAAAAAAAAAUA8RUQKKAIAF8AAAAACAAu1rjAAAN_5AAAAAAAAAAAAAAAAAAAAAAAAAAAABAEYAaAAIABrYAAAAAACktYAAAAAmqYAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJAAcgAAAAAALI3YAAAAAATgBRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlQAAAAACQCpSAcAAAADcQAAAAAAAAAAAAAAAAAAAAAAAAAAAAACZQAAAAAIASaAMJUAAB3rRBaAAAAAAAAAAAAAAAAAAAAAAAABAAATAAAAV0IBkuzAAX_-Tm-k0AAAAAAAAAAAAAAAAAAAAAAASAAIAn9YDin0gAF-6CKRU1IAAAAAAAAAAAAAAAABIADIACIAADRrAAKRBAAAATQAAAAAAAAAAAAAAAAAAAALJYAAAAAAAAAAKAAAAAAAAAAAAAAAKAAADgARZAAAAAAAAAAAAAAAAAAAAABIBbZAAAAAAAAAAAAAAAABRJCQAAAAAAABAAAJJkbQAAAAAAAAADtJ3-gAAAAAAADKtlIUAAAAAjjAbAAAA' };
  // konec podatkov

  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', KEY = new Uint8Array(128); for (let k = 0; k < 64; k++) KEY[A64.charCodeAt(k)] = k;
  const PAL = []; for (let k = 0; k < 64; k++) PAL.push([0, 2, 4].map(o => parseInt(SEA.pal.substr(k * 6 + o, 2), 16) / 255));

  // the lagoon's colour at (x, z) into C; returns how far inside the satellite's box it lies (0 at its edge, 1 from 200 m in)
  const C = [0, 0, 0];
  function lagoon(x, z) {
    const S = SEA, gx = (x - S.x0) / S.cell - 0.5, gz = (z - S.z0) / S.cell - 0.5, e = Math.min(gx, gz, S.nx - 1 - gx, S.nz - 1 - gz) * S.cell;
    if (e <= 0) return 0;
    const i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j; C[0] = C[1] = C[2] = 0;
    for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const f = (a ? u : 1 - u) * (b ? v : 1 - v); if (f <= 0) continue; const p = PAL[KEY[S.d.charCodeAt((j + b) * S.nx + i + a)]]; C[0] += p[0] * f; C[1] += p[1] * f; C[2] += p[2] * f; }
    return sstep(0, 200, e);
  }

  // the bare ground's share (0–1) at (x, z), by the road only
  let lev = null;
  function bare(x, z) {
    const S = BARE;
    if (!lev) { lev = new Uint8Array(S.nx * S.nz); let q = 0;
      for (let j = 0; j < S.nz; j++) for (let k = 0, i = S.rows[2 * j]; k < S.rows[2 * j + 1]; k++, i++, q++) { const c = KEY[S.d.charCodeAt(q >> 1)]; lev[j * S.nx + i] = q & 1 ? c & 7 : c >> 3; } }
    const gx = (x - S.x0) / S.cell - 0.5, gz = (z - S.z0) / S.cell - 0.5; if (gx < 0 || gz < 0 || gx >= S.nx - 1 || gz >= S.nz - 1) return 0;
    const i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * S.nx + i;
    return ((lev[k] * (1 - u) + lev[k + 1] * u) * (1 - v) + (lev[k + S.nx] * (1 - u) + lev[k + S.nx + 1] * u) * v) / 7;
  }

  /* ---- the ground ---- */
  const GRAVEL = [0.6, 0.56, 0.47], GRAVEL2 = [0.49, 0.45, 0.37], BLATO = [0.2, 0.185, 0.18], MOWN = [0.34, 0.45, 0.21], TALL = [0.27, 0.38, 0.16];   // (BLATO: the grey-brown tidal mud under the mangroves, the tenth round)
  L.satL = 0.36;   // (the look's own satellite picture, a single scene, has clouds in it: white ground by the road; its brightness capped)
  // the blocks by the road and the ground's own rock: Koror's hills are weathered volcanic breccia and tuff with deep soils over them (docs/proge/koror.md,
  // »Šesti krog«), not bare pale limestone: one brownish grey in seven strengths (its exact proportion marks the blocks for materials(), below)
  const KAMEN = [0.4, 0.374, 0.322];
  L.rockCols = [0.78, 0.92, 0.7, 0.86, 0.64, 1].map(f => KAMEN.map(v => v * f));
  L.rock = [0.4, 0.335, 0.25]; L.rockWarm = [0.45, 0.31, 0.21]; L.lichen = [0.24, 0.31, 0.17]; L.bank = [0.4, 0.29, 0.19];
  L.shoulder = [0.74, 0.84, 0.98];   // (over the shared brown gravel's picture: the grey-beige of crushed coral)
  L.gcol = (x, z, A, c, dd) => {   // coral gravel where the ground is bare, in patches at its edge; the road's own pixels (10 m, half asphalt) do not count
    const P = API.VR;
    if (c[1] > c[0] * 1.04 && c[1] > c[2] * 1.1) {   // the green: one family of olive and deep greens for the grass, the scrub's and the wood's floor (it was a bright even green, away from the verges')
      const m = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15, u = P.n3(x * 0.35 + 5, z * 0.35 - 9), k = 0.8; c[0] = lerp(c[0], m * lerp(0.86, 1.04, u), k); c[1] = lerp(c[1], m * lerp(1.17, 1.12, u), k); c[2] = lerp(c[2], m * lerp(0.56, 0.5, u), k); }
    const gz = API.vrLCf(x, z, 1) * sstep(4, 8.5, dd); if (gz > 0.04) {   // under the trees: the wood's floor of fallen leaves and earth, dark, with a ragged edge to the grass
      const u = P.n2(x * 0.55 - 17, z * 0.55 + 8), k = 0.9 * sstep(0.3, 0.6, gz + (u - 0.5) * 0.5), t = lerp(0.9, 1.15, P.n3(x * 0.9 + 4, z * 0.9 - 31)); c[0] *= lerp(1, 0.62 * t, k); c[1] *= lerp(1, 0.54 * t, k); c[2] *= lerp(1, 0.56 * t, k); }
    const f = L.laidFoot ? L.laidFoot(x, z) * sstep(1, 4, dd) : 0; if (f > 0) {   // the foot of a bank over the park's lawn is mown with it (js/world-realizem15-koror.js)
      const t = lerp(0.84, 1.1, P.n3(x * 0.3 + 7, z * 0.3 - 3)); for (let q = 0; q < 3; q++) c[q] = lerp(c[q], MOWN[q] * t, f); }
    const w = L.mang10 ? L.mang10(x, z) * sstep(1.5, 4, dd) : 0; if (w > 0) { const k = w * lerp(0.75, 0.95, P.n3(x * 0.8 + 3, z * 0.8 - 21)), t = lerp(0.82, 1.2, P.n3(x * 0.3 - 40, z * 0.3 + 15)); for (let q = 0; q < 3; q++) c[q] = lerp(c[q], BLATO[q] * t, k); if (w > 0.5) return; }
    const b = bare(x, z) * lerp(0.25, 1, sstep(3, 13, dd)); if (b < 0.06) return;
    const k = 0.88 * sstep(0.3, 0.68, b + (P.n2(x * 0.9 + 11, z * 0.9 - 7) - 0.5) * 0.5), m = P.n3(x + 31, z - 17);
    for (let q = 0; q < 3; q++) c[q] = lerp(c[q], lerp(GRAVEL2[q], GRAVEL[q], m), k);
  };

  /* ---- the coconut palms ---- */
  function tube(b, a, e, ra, rb, n, col) {   // a slim tube from a to e (n sides), darker at a
    const dx = e[0] - a[0], dy = e[1] - a[1], dz = e[2] - a[2], l = Math.hypot(dx, dy, dz) || 1, ux = dx / l, uy = dy / l, uz = dz / l;
    let px = -uz, pz = ux; const pl = Math.hypot(px, pz); if (pl < 1e-6) { px = 1; pz = 0; } else { px /= pl; pz /= pl; }
    const qx = uy * pz, qy = uz * px - ux * pz, qz = -uy * px, lo = col.map(v => v * 0.8), bot = [], top = [];
    for (let k = 0; k < n; k++) { const an = k / n * TAU + 0.3, c = Math.cos(an), s = Math.sin(an), nx = px * c + qx * s, ny = qy * s, nz = pz * c + qz * s;
      bot.push(b.v(a[0] + nx * ra, a[1] + ny * ra, a[2] + nz * ra, nx, ny, nz, lo)); top.push(b.v(e[0] + nx * rb, e[1] + ny * rb, e[2] + nz * rb, nx, ny, nz, col)); }
    const i1 = [a[0] + dx / 3, a[1] + dy / 3, a[2] + dz / 3], i2 = [a[0] + dx * 2 / 3, a[1] + dy * 2 / 3, a[2] + dz * 2 / 3];
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; b.t(bot[k], bot[j], top[j], i1); b.t(bot[k], top[j], top[k], i2); }
  }
  // a palm's feathered frond from the crown (cx, cy, cz) out in the direction a: it leaves at the angle e0 above the level and bends over by bend on its way
  // (len the length along it, wd the half breadth of its leaflets). Above NIZKA in three lengths, its two rows of leaflets hanging a little from the midrib
  // and cut from close by (LM: its number above 100, k7P in materials); on NIZKA a plain kite
  const lok = (e0, bend, len) => (t) => { let x = 0, y = 0; for (let q = 0; q < 6; q++) { const e = e0 - bend * Math.pow((q + 0.5) / 6 * t, 1.25); x += Math.cos(e) * len * t / 6; y += Math.sin(e) * len * t / 6; } return [x, y, e0 - bend * Math.pow(t, 1.25)]; };   // (the arc of a frond)
  function feather(b, LM, cx, cy, cz, a, e0, bend, len, wd, col, tip, id) {
    const ux = Math.cos(a), uz = Math.sin(a), at = lok(e0, bend, len); (b.veje || (b.veje = [])).push([cx, cy, cz, ux, uz, at, wd]);
    const S = low() ? [[0, 0], [0.5, 1], [1, 0]] : [[0, 0.3], [0.24, 0.9], [0.62, 1], [1, 0]], rows = S.map(([t, w]) => {
      const [x, y, e] = at(t), c = [0, 1, 2].map(q => lerp(col[q], tip[q], t)), nx = -Math.sin(e) * 0.7 + 0.3, ny = Math.max(0.25, Math.cos(e)), X = cx + ux * x, Y = cy + y, Z = cz + uz * x, h = w * wd, dn = h * 0.42;
      const m = LM.m(b.v(X, Y, Z, ux * nx, ny, uz * nx, c), t, 0, id); if (!w) return [m];
      return [m, LM.m(b.v(X - uz * h, Y - dn, Z + ux * h, ux * nx - uz * 0.35, ny, uz * nx + ux * 0.35, c), t, 1, id), LM.m(b.v(X + uz * h, Y - dn, Z - ux * h, ux * nx + uz * 0.35, ny, uz * nx - ux * 0.35, c), t, -1, id)]; });
    for (let q = 0; q + 1 < rows.length; q++) { const A = rows[q], B = rows[q + 1], [x, y, e] = at((S[q][0] + S[q + 1][0]) / 2);
      for (const f of [2, -2]) { const p = [cx + ux * (x + Math.sin(e) * f), cy + y - Math.cos(e) * f, cz + uz * (x + Math.sin(e) * f)];
        for (const k of [1, 2]) { if (A[k] != null) { b.t(A[0], A[k], B[k] != null ? B[k] : B[0], p); if (B[k] != null) b.t(A[0], B[k], B[0], p); } else b.t(A[0], B[k], B[0], p); } } }
  }
  function palmGeo(seed, lean) {   // one unit tall: the slim ringed trunk leaning and curving up, the fronds of every age (the young ones upright, the old ones hanging, two of them dry and brown), the nuts among them
    const b = new API.AB(), LM = leafMarks(b), R = rng(seed), bark = [0.55, 0.51, 0.44], P = [[0, -0.02, 0], [lean * 0.35, 0.36, 0], [lean * 0.72, 0.68, 0], [lean, 0.92, 0]], N = low() ? 10 : 22;
    for (let k = 0; k < 3; k++) tube(b, P[k], P[k + 1], 0.022 - k * 0.004, 0.018 - k * 0.004, 4, bark);
    API.aPuff(b, lean, 0.89, 0, 0.035, 0.9, [0.36, 0.35, 0.12], R, 0.3, 0.7, 1.0);
    for (let k = 0; k < N; k++) { const g = (k + 0.5) / N, dry = k >= N - (low() ? 1 : 2), v = (1.08 - 0.34 * g) * (0.9 + 0.2 * R()), o = dry ? 0 : sstep(0.6, 0.88, g);   // (o: the oldest live fronds turn yellow and orange before they dry)
      feather(b, LM, lean, 0.915, 0, k * 2.39996 + (R() - 0.5) * 0.5, dry ? -0.75 - R() * 0.3 : 1.25 - 1.55 * g + (R() - 0.5) * 0.2, dry ? 0.7 : 1.1 + R() * 0.45, dry ? 0.28 : 0.36 + R() * 0.08, dry ? 0.026 : low() ? 0.05 : 0.042,
        dry ? [0.34, 0.26, 0.15] : [0.16 * v + 0.2 * o, 0.29 * v + 0.05 * o, 0.085 * v], dry ? [0.42, 0.33, 0.2] : [0.27 * v + 0.2 * o, 0.38 * v + 0.03 * o, 0.13 * v], 100 + k); }
    const g = LM.geo(); g.userData.open = true; g.userData.veje = b.veje; return g;   // (open: single fronds, their shadow without holes, js/render-senca.js)
  }
  /* ---- the scrub: the shared world's two low plants are the Alps' (dwarf pine, juniper: dark flat mats); here two shapes of the tropical shore instead ---- */
  // (one unit tall, one unit wide: scrubGeo, below)
  // A leaf's own measure for its cut into leaflets (materials, below): on each corner the way along it (0 the foot, 1 the tip), across it (-1 to 1) and a number of its own (0: not a leaf)
  const leafMarks = (b) => { const M = []; return { core: (f) => { const n0 = b.P.length / 3; f(); for (let i = n0; i < b.P.length / 3; i++) M[i * 3 + 2] = -1; },   // (core: a clump's heart, -1 in the number's place: leaves drawn on it)
    m: (i, t, o, id) => { M[i * 3] = t; M[i * 3 + 1] = o; M[i * 3 + 2] = 1 + id; return i; },
    geo: (n) => { const g = b.geometry(); if (n || !low()) { const a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i++) a[i] = M[i] || 0; g.setAttribute('k7L', new THREE.BufferAttribute(a, 3)); } return g; } }; };
  // a fern's frond standing out of a shrub: narrow, arching, its tip hanging; its leaflets are drawn as a palm's (k7P). Until the thirteenth round it was one broad leaf of a few lobes
  function praprot(b, LM, a, r0, y0, l, w, up, c, id) {
    const ca = Math.cos(a), sa = Math.sin(a), un = [ca * (r0 + l * 0.4), y0 - 2, sa * (r0 + l * 0.4)];
    const at = (t, o, u, k, e = o) => LM.m(b.v(ca * (r0 + l * t) - sa * o * w, y0 + u * up, sa * (r0 + l * t) + ca * o * w, ca * 0.45, 0.85, sa * 0.45, [c[0] * k * k, c[1] * k, c[2] * k]), t, e, 100 + id);
    const p = at(0, 0, 0, 0.62), a1 = at(0.36, 1, 0.9, 0.95), a2 = at(0.36, -1, 0.9, 0.95), b1 = at(0.74, 0.66, 1, 1.08, 1), b2 = at(0.74, -0.66, 1, 1.08, -1), q = at(1, 0, 0.5, 1.2);
    b.t(p, a1, a2, un); b.t(a1, b1, a2, un); b.t(b1, b2, a2, un); b.t(b1, q, b2, un);
  }
  // a shrub's sprays by their mark (200 off: js, materials): larger leaves, and only its rim of leaves alone. Until the thirteenth round they were a crown's, small and cut out nearly to the spray's middle,
  // round a small heart cut out too: the lawn was seen through the whole shrub, and it was a cloud of dots
  const grm = (g) => { const k = g.attributes.k7L; g.userData.grm = true; if (k) for (let i = 0; i < k.count; i++) if (k.getZ(i) < -10) k.setZ(i, k.getZ(i) - 200); return g; };
  // the shrubs of the open ground and of the wood's edge, one unit tall and wide (the twelfth round: until then big single leaves lying on a smooth heart, each a flat star with a straight
  // foot): two or three heads of unequal height, each of sprays of leaves from the ground up round a dark heart; the low ones (broad = false) flatter, with fern fronds standing out. On
  // NIZKA every head is one shell (krpa). Their marks as a crown's, so the crowns' material draws them
  function scrubGeo(seed, broad) {
    const b = new API.AB(), LM = leafMarks(b), R = rng(seed), c = broad ? [0.156, 0.224, 0.106] : [0.166, 0.238, 0.108], K = broad ? [[-0.13, 0.06, 0.33, 0.96, 4], [0.2, -0.13, 0.27, 0.7, 3], [0.07, 0.25, 0.23, 0.5, 2]] : [[-0.12, 0.05, 0.31, 0.72, 3], [0.2, -0.04, 0.27, 0.5, 3]];
    if (low()) { for (const [x, z, r, h] of K) krpa(b, LM, R, x, h * 0.36, z, r * 1.36, h * 0.5, 0, 0, c.map(v => v * (1.2 + 0.3 * R()))); const g = LM.geo(true); g.userData.kepe = K.map(([x, z, r, h]) => [x, h * 0.4, z, r * 1.3]); g.userData.nizek = true; return g; }   // (kepe: senceLo)
    for (const [x, z, r, h] of K) kupola(b, LM, R, x, z, r, h * 0.86, c.map(v => v * (0.86 + 0.22 * R())));
    for (const [x, z, r, h, n] of K) for (let k = 0; k < n; k++) {
      const u = 1 - (k + 0.35) / n * 0.95, a = k * 2.39996 + x * 20 + R() * 0.9, s = Math.sqrt(1 - u * u), dx = Math.cos(a) * s, dz = Math.sin(a) * s, v = (0.76 + 0.46 * R()) * (0.8 + 0.32 * u), D = [dx * 0.85 + x * 0.5, 0.4 + 0.55 * u, dz * 0.85 + z * 0.5], dl = Math.hypot(...D), O = [x + dx * r, 0.42, z + dz * r], ol = Math.hypot(...O);
      mladika(b, LM, [x + dx * r * 0.66, h * (0.26 + 0.6 * u), z + dz * r * 0.66], D.map(e => e / dl), r * (0.88 + 0.42 * R()), O.map(e => e / ol), [c[0] * v * (0.92 + 0.18 * R()), c[1] * v, c[2] * v], 5, R, false, true); }
    for (let k = 0, m = broad ? 5 : 7; k < m; k++) { const v = 0.9 + R() * 0.4; praprot(b, LM, k * 2.39996 + R() * 0.8, 0.12 + R() * 0.2, (broad ? 0.5 : 0.26) + R() * 0.24, (broad ? 0.3 : 0.4) + R() * 0.16, 0.03 + R() * 0.014, (broad ? 0.14 : 0.2) + R() * 0.1, [c[0] * v, c[1] * v, c[2] * v * 0.8], k); }
    return grm(LM.geo(true));
  }
  /* ---- the wood's trees: the shared world's broadleaf is six smooth lumps; here crowns of leaves, the shore's she-oaks and the gardens' betel palms ---- */
  const low = () => !!(API.LOD && API.LOD.tier === 0);
  // a broadleaf, one unit tall and wide: a short trunk, boughs, and on each bough a heap of sprays of leaves (mladika), as the island's wood looks on the photographs: an uneven
  // outline, lit on top, dark in the gaps between the boughs (the eleventh round; in the tenth a bough was a heap of rounded domes and every crown a ball).
  // open: boughs in storeys with sky between them (as a sea almond's); else a full crown (a mango's)
  // lv (above NIZKA, gozd below): 0 the whole crown; the same crown again for further off: 1 plainer, 2 and 3 fewer and larger sprays; 4 what casts its shadow
  // LV: [a bough's sprays of leaves (mladika), a spray's sides, their size, the single leaves round them, their size]
  const LV = [[22, 5, 0.86, 3, 1], [7, 5, 1.25, 0, 1], [3, 5, 1.7, 0, 1], [2, 6, 1.95, 0, 1], [4, 5, 1.5, 4, 1.7]];   // (on NIZKA a bough is one krpa, its leaves: listje)
  // the boughs of the two crowns, [x, y, z, the reach of its leaves]: no two alike, some standing out of the rest, gaps between them (0: a full crown with two tops, 1: open storeys)
  const VEJE = [[[0.08, 0.86, -0.04, 0.16], [-0.15, 0.78, 0.09, 0.19], [0.21, 0.7, 0.16, 0.16], [0.01, 0.7, -0.25, 0.155], [-0.34, 0.64, -0.07, 0.15], [0.38, 0.6, -0.1, 0.125], [-0.11, 0.61, 0.35, 0.135], [0.25, 0.51, -0.31, 0.115], [-0.28, 0.47, -0.29, 0.105], [0.36, 0.45, 0.27, 0.095], [0.02, 0.6, 0.06, 0.17]],
    [[-0.05, 0.91, 0.05, 0.12], [0.17, 0.84, -0.06, 0.155], [-0.24, 0.8, -0.06, 0.15], [0.06, 0.76, 0.27, 0.15], [0.4, 0.71, 0.07, 0.13], [-0.09, 0.72, -0.29, 0.14], [-0.41, 0.67, 0.19, 0.125], [0.26, 0.64, -0.34, 0.115], [-0.34, 0.6, -0.33, 0.1], [0.31, 0.58, 0.36, 0.115], [-0.15, 0.58, 0.42, 0.105]]];
  // a spray of leaves (mladika): a bent shield of M sides facing D, its rim uneven and hanging; O the way out of the crown (its light is the crown's, so the crown keeps its body)
  // its mark (leafMarks): 2 in its middle to 1 on its rim, where the material leaves only the leaves, then the place on it, across and along [the crown's widths x 10]: the
  // leaves lie on it whichever way it faces
  function mladika(b, LM, P, D, r, O, c, M, R, under, even) {
    const l = Math.hypot(D[0], D[2]) || 1, U = [-D[2] / l, 0, D[0] / l], V = [-D[1] * U[2], D[2] * U[0] - D[0] * U[2], D[1] * U[0]], a0 = R() * TAU, u0 = R() * 2, v0 = R() * 2, inn = P.map((e, j) => e + D[j] * (under ? 2 : -2));
    const at = (u, v, h) => [0, 1, 2].map(j => P[j] + U[j] * u + V[j] * v + D[j] * h - (j === 1 ? 0.14 * Math.hypot(u, v) : 0));
    const put = (u, v, h, x, k) => { const e = at(u, v, h), n = [0, 1, 2].map(j => O[j] * 0.62 + D[j] * 0.42 + (U[j] * u + V[j] * v) / r * 0.34 + (j === 1 ? 0.2 : 0)), m = Math.hypot(...n) || 1;
      return LM.m(b.v(e[0], e[1], e[2], n[0] / m, n[1] / m, n[2] / m, [c[0] * k, c[1] * k, c[2] * k]), x, (u + u0) * 10, -21 - (v + v0) * 10); };
    const mid = put((R() - 0.5) * r * 0.3, (R() - 0.5) * r * 0.3, r * 0.1, 2, 1.06), id = [];
    for (let q = 0; q < M; q++) { const a = a0 + (q + (R() - 0.5) * 0.6) / M * TAU, e = r * (even ? 0.8 + 0.34 * R() : q & 1 ? 0.56 + 0.26 * R() : 0.94 + 0.42 * R()); id.push(put(Math.cos(a) * e, Math.sin(a) * e, -e * (even ? 0.3 + 0.46 * R() : 0.16 + 0.34 * R()), 1 + 0.22 * (q & 1) * R(), 0.84 + 0.34 * R())); }
    for (let q = 0; q < M; q++) b.t(mid, id[q], id[(q + 1) % M], inn);
  }
  // NIZKA: a whole bough, or a bush, as one uneven shell of leaves of 15 faces: its top off the middle, five points round it, five on the rim, long and short by turns, hanging, longer the
  // way (ox, oz) the bough grows. Its marks are a spray's (mladika), 2 at its top and 1 on its rim; its leaves are laid on by the way each face lies (listi)
  function krpa(b, LM, R, x, y, z, r, H, ox, oz, c) {
    const a0 = R() * TAU, T = [x + (R() - 0.5) * r * 0.6, y + H * (0.72 + 0.4 * R()), z + (R() - 0.5) * r * 0.6], inn = [x, y - H * 0.5, z], A = [], B = [];
    for (let q = 0; q < 10; q++) { const o = q & 1, a = a0 + (q + (R() - 0.5) * 0.7) / 10 * TAU, ca = Math.cos(a), sa = Math.sin(a), e = r * (1 + 0.32 * (ca * ox + sa * oz)) * (o ? (q & 2 ? 0.6 : 0.98) + 0.36 * R() : 0.34 + 0.44 * R());
      (o ? B : A).push({ p: [x + ca * e, y + H * (o ? 0.12 - 0.95 * R() : 0.08 + 0.72 * R()), z + sa * e], k: o ? 0.64 + 0.3 * R() : 0.84 + 0.32 * R() }); }
    const put = (p, t, k) => { const o = Math.hypot(p[0], (p[1] - 0.58) * 1.3, p[2]) || 1, n = [p[0] / o + (p[0] - x) / r, (p[1] - 0.58) * 1.3 / o + (p[1] - y) / H + 0.5, p[2] / o + (p[2] - z) / r], m = Math.hypot(...n) || 1;
      return LM.m(b.v(p[0], p[1], p[2], n[0] / m, n[1] / m, n[2] / m, c.map(w => w * k)), t, 0, -21); };
    const t = put(T, 2, 1.1), i1 = A.map(e => put(e.p, 1.38, e.k)), i2 = B.map(e => put(e.p, 1, e.k));
    for (let q = 0; q < 5; q++) { const w = (q + 1) % 5; b.t(t, i1[q], i1[w], inn); b.t(i1[q], i2[q], i1[w], inn); b.t(i2[q], i2[w], i1[w], inn); }
  }
  // above NIZKA a shrub's head: one uneven dome of leaves of 15 faces, widest in its middle and closed down into the ground, its sprays (mladika) standing out of it; its marks are a spray's, unrolled round its top.
  // (until then a heart of eight faces, and where the sprays left it open its four straight sides made a dark star on the lawn)
  function kupola(b, LM, R, x, z, r, h, c) {
    const a0 = R() * TAU, u0 = R() * 2, v0 = R() * 2, inn = [x, h * 0.2, z], P = [];
    for (let q = 0; q < 10; q++) { const o = q & 1; P.push([a0 + (q + (R() - 0.5) * 0.7) / 10 * TAU, r * (o ? 0.76 + 0.26 * R() : 0.8 + 0.4 * R()), h * (o ? -0.08 - 0.16 * R() : 0.34 + 0.36 * R())]); }
    const put = (a, e, y, s, t, k) => { const ca = Math.cos(a), sa = Math.sin(a), n = [ca * e / r, y / h * 0.9 + 0.22, sa * e / r], m = Math.hypot(...n);
      return LM.m(b.v(x + ca * e, y, z + sa * e, n[0] / m, n[1] / m, n[2] / m, c.map(w => w * k)), t, (ca * s + u0) * 10, -21 - (sa * s + v0) * 10); };
    const t = put(R() * TAU, r * 0.2 * R(), h * (0.94 + 0.12 * R()), 0, 2, 1.12), id = P.map(([a, e, y], q) => { const f = P[(q + 9) % 10], g = P[(q + 1) % 10], e1 = (f[1] + g[1]) / 2, y1 = (f[2] + g[2]) / 2;
      return q & 1 ? put(a, e, y, Math.hypot(e1, h - y1) + Math.hypot(e - e1, y1 - y), 1.16 + 0.1 * R(), 0.66 + 0.2 * R()) : put(a, e, y, Math.hypot(e, h - y), 1.17 + 0.14 * R(), 0.84 + 0.34 * R()); });
    for (let q = 0; q < 10; q += 2) { const w = (q + 2) % 10; b.t(t, id[q], id[w], inn); b.t(id[q], id[q + 1], id[w], inn); b.t(id[q + 1], id[(q + 3) % 10], id[w], inn); }
  }
  // the dark heart behind the sprays of a bough or a bush: eight faces, uneven
  function jedro(b, LM, R, x, y, z, r, h, c) {
    const v = (dx, dy, dz) => LM.m(b.v(x + dx * r, y + dy * h, z + dz * r, dx * 0.8, Math.max(dy, -0.3) * 0.8 + 0.3, dz * 0.8, c), 2, 0, -2), a0 = R() * TAU, t = v(0, 1, 0), f = v(0, -0.8, 0), g = [0, 1, 2, 3].map(q => { const a = a0 + (q + (R() - 0.5) * 0.4) / 4 * TAU, e = 0.8 + 0.4 * R(); return v(Math.cos(a) * e, (R() - 0.5) * 0.5, Math.sin(a) * e); });
    for (let q = 0; q < 4; q++) { b.t(t, g[q], g[(q + 1) % 4], [x, y, z]); b.t(f, g[q], g[(q + 1) % 4], [x, y, z]); }
  }
  // a crown: its boughs, on each a heap of sprays facing out and up, uneven in size, some standing out and lit, others deep in it and dark; in the middle and in each bough from
  // close by a dark heart behind them (the eleventh round: until then a bough was a heap of domes, and the whole crown round)
  function crownGeo(seed, open, lv = 0) {
    const b = new API.AB(), LM = leafMarks(b), bark = [0.36, 0.32, 0.26], fk = open ? 0.4 : 0.3, sy = open ? 0.56 : 0.8, [N, M, G, S, EL] = LV[lv], K = VEJE[open ? 1 : 0].slice(0, lv === 3 ? 10 : 11), R1 = rng(seed + 5);
    tube(b, [0, -0.03, 0], [0.01, fk, 0.01], 0.034, 0.024, lv > 1 ? 3 : 5, bark); if (lv < 2) tube(b, [0.01, fk - 0.01, 0.01], [-0.015, 0.68, 0.02], 0.022, 0.009, low() ? 3 : 4, bark);
    if (!low() && lv < 4) jedro(b, LM, R1, 0.01, open ? 0.7 : 0.62, 0.01, 0.25, open ? 0.09 : 0.17, [0.05, 0.085, 0.036]);
    K.forEach(([x, y, z, r], q) => { const R = rng(seed + 97 * q), v = (low() ? 1.02 : 0.72) + 0.36 * R(), w = R(), c = [0.178 * v * (0.94 + 0.16 * w), 0.24 * v, 0.13 * v * (1.06 - 0.12 * w)];   // (every bough of its own green)
      const d0 = Math.hypot(x, z), ox = d0 > 0.1 ? x / d0 : Math.cos(q * 2.1), oz = d0 > 0.1 ? z / d0 : Math.sin(q * 2.1);
      if (lv < 2 && (q & 1 || !low())) { const h = fk + (Math.min(y - 0.16, 0.62) - fk) * (0.1 + 0.75 * rng(seed + 11 * q)()), t = (h - fk) / (0.68 - fk); tube(b, [0.01 - 0.025 * t, h, 0.01 + 0.01 * t], [x * 0.9, y - r * 0.35, z * 0.9], 0.013, 0.005, 3, bark.map(u => u * 0.8)); }
      if (low()) { krpa(b, LM, R, x, y, z, r * 1.32, r * sy * 1.05, ox, oz, c); return; }
      if (!lv) jedro(b, LM, R1, x * 0.97, y - r * sy * 0.12, z * 0.97, r * 0.56, r * sy * 0.5, c.map(u => u * 0.42));
      const n = Math.max(1, Math.round(N * (0.4 + 0.6 * r / 0.14)));
      for (let k = 0; k < n; k++) {   // (a golden spiral from the bough's top to under its side, longer the way the bough grows)
        const h = clamp(1 - (k + 0.35) / n * (n < 4 ? 1.15 : 1.36), -0.6, 1), a = k * 2.39996 + q * 1.7 + R() * 0.8, s = Math.sqrt(1 - h * h), dx = Math.cos(a) * s, dz = Math.sin(a) * s, al = dx * ox + dz * oz, f = (n < 4 ? 0.56 : 0.66) + 0.42 * R(), m = (1 + 0.34 * al) * f * r;
        const P = [x + dx * m, y + h * r * sy * f, z + dz * m], D = [dx * 0.85 + (R() - 0.5) * 0.7, h * 0.8 + 0.42 + (R() - 0.5) * 0.3, dz * 0.85 + (R() - 0.5) * 0.7], dl = Math.hypot(...D), O = [P[0], (P[1] - 0.58) * 1.3, P[2]], ol = Math.hypot(...O) || 1;
        const e = (0.5 + 0.62 * (f - 0.5) / 0.6) * (0.92 + 0.2 * h) * (0.86 + 0.3 * R()) + (n < 4 ? 0.22 : 0.14), g = 0.88 + 0.24 * R();
        mladika(b, LM, P, D.map(u => u / dl), r * G * (0.34 + 0.24 * R()), O.map(u => u / ol), [c[0] * e * g, c[1] * e, c[2] * e], M, R, lv === 4); }
      for (let k = 0; k < S; k++) {   // the single leaves: round the bough's upper side (a golden spiral), out along it and a little up, each a leaf of leaflets
        const h = 0.9 - (k + 0.5) / S * 0.95, a = k * 2.39996 + q + R() * 0.7, s = Math.sqrt(1 - h * h), t = a + (R() - 0.5) * 1.2, dx = Math.cos(a) * s, dz = Math.sin(a) * s, nx = Math.cos(t), nz = Math.sin(t), l = r * 0.36 * EL * (0.75 + R() * 0.5), w = l * (0.32 + R() * 0.1);
        const X = x + dx * r * 0.9, Y = y + h * r * sy * 0.94, Z = z + dz * r * 0.9, e = (0.95 + R() * 0.4) * (0.8 + 0.3 * h), up = 0.1 + 0.35 * h + R() * 0.2, c1 = c.map(u => u * e), c2 = [c1[0] * 1.24, c1[1] * 1.16, c1[2] * 1.1], id = k * 3 + q * 7;
        const at = (f, o, u, col) => b.v(X + nx * l * f - nz * o, Y + l * u, Z + nz * l * f + nx * o, dx * 0.7, 0.5 + 0.5 * h, dz * 0.7, col), i0 = at(-0.1, 0, 0, c1.map(u => u * 0.6)), i1 = at(0.45, w, up * 0.7, c1), i2 = at(0.45, -w, up * 0.7, c1), i3 = at(1, 0, up * 0.8, c2), un = [X, Y + (lv === 4 ? 1 : -1), Z];
        LM.m(i0, 0, 0, id); LM.m(i1, 0.5, 1, id); LM.m(i2, 0.5, -1, id); LM.m(i3, 1, 0, id); b.t(i0, i1, i2, un); b.t(i1, i3, i2, un); } });
    const g = LM.geo(true); g.userData.kepe = K; return g;   // (kepe: senceLo)
  }
  // the wood's understorey (the eleventh round), one unit tall and wide: a dome of leaves down into the ground (kupola), sprays and fern fronds standing out of it;
  // lv as the crown's levels (2: the dome alone), on NIZKA one shell (krpa). Its marks as a crown's, so the crowns' material draws it
  function podrastGeo(seed, lv = 0) {
    const b = new API.AB(), LM = leafMarks(b), R = rng(seed), [N, G, m] = [[7, 0.23, 6], [4, 0.29, 4], [0, 0, 0]][lv];
    if (low()) { krpa(b, LM, R, 0, 0.34, 0, 0.5, 0.52, 0, 0, [0.16, 0.215, 0.11]); const g = LM.geo(true); g.userData.kepe = [[0.08, 0.36, 0.05, 0.42], [-0.16, 0.3, -0.1, 0.34]]; g.userData.nizek = true; return g; }
    kupola(b, LM, R, 0, 0, 0.42, 0.8, [0.15, 0.204, 0.102]);
    for (let k = 0; k < N; k++) {
      const h = 1 - (k + 0.5) / N, a = k * 2.39996 + R() * 0.7, e = 0.42 * Math.sqrt(1 - 0.8 * h * h) * (0.7 + 0.5 * R()), x = Math.cos(a), z = Math.sin(a), v = (0.78 + 0.42 * R()) * (0.68 + 0.44 * h), D = [x * 0.8, 0.45 + 0.55 * h, z * 0.8], dl = Math.hypot(...D), O = [x * e, 0.42, z * e], ol = Math.hypot(...O);
      mladika(b, LM, [x * e, 0.1 + 0.68 * h * (0.72 + 0.42 * R()), z * e], D.map(u => u / dl), G * (0.8 + 0.5 * R()), O.map(u => u / ol), [0.158 * v, 0.214 * v, 0.108 * v], 5, R, false, true); }
    for (let k = 0; k < m; k++) { const v = 0.85 + R() * 0.45; praprot(b, LM, k * 2.39996 + R() * 0.8, 0.14 + R() * 0.2, 0.42 + R() * 0.25, 0.36 + R() * 0.2, 0.034 + R() * 0.016, 0.18 + R() * 0.12, [0.17 * v, 0.236 * v, 0.088 * v], k); }
    return grm(LM.geo(true));
  }
  // a she-oak (Casuarina), one unit tall and wide: a thin straight trunk seen through an airy, ragged cone of drooping grey-green twigs
  function oakGeo(seed) {
    const b = new API.AB(), R = rng(seed), bark = [0.4, 0.35, 0.3], c0 = [0.12, 0.17, 0.09], n = low() ? 5 : 7;
    tube(b, [0, -0.02, 0], [0.012, 0.5, 0.01], 0.02, 0.014, 5, bark); tube(b, [0.012, 0.5, 0.01], [0, 0.96, 0], 0.014, 0.004, 3, bark);
    for (let j = 0; j < 8; j++) for (let k = 0; k < n; k++) {
      const f = j / 7, y = 0.24 + f * 0.68 + (R() - 0.5) * 0.07, a = (k + (j % 2) * 0.5 + (R() - 0.5) * 0.7) / n * TAU, l = (0.46 * (1 - f * 0.78)) * (0.6 + R() * 0.6), c = Math.cos(a), s = Math.sin(a), v = 0.75 + R() * 0.5, w = 0.055 + 0.05 * (1 - f);
      const c1 = [0.25 * v, 0.33 * v, 0.19 * v], c2 = [0.36 * v, 0.43 * v, 0.27 * v], at = (t, h, o, q) => b.v(c * l * t - s * o, y + h, s * l * t + c * o, c * 0.7, 0.6, s * 0.7, q);
      const i0 = at(0.05, -0.02, 0, c0), i1 = at(0.6, l * 0.3, w, c1), i2 = at(0.6, l * 0.3, -w, c1), i3 = at(1, l * 0.02, w * 0.5, c1), i4 = at(1, l * 0.02, -w * 0.5, c1), i5 = at(1.04, -l * 0.42 - 0.03, 0, c2), u = [0, y - 0.3, 0];
      b.t(i0, i1, i2, u); b.t(i1, i3, i2, u); b.t(i3, i4, i2, u); b.t(i3, i5, i4, [0, y - 0.1, 0]); }
    return b.geometry();
  }
  function betelGeo(seed) {   // a betel palm (Areca), one unit tall: a pole-thin straight ringed trunk, the green sheath, a small head of short stiff fronds
    const b = new API.AB(), LM = leafMarks(b), R = rng(seed);
    tube(b, [0, -0.02, 0], [0.01, 0.76, 0], 0.011, 0.009, 4, [0.58, 0.57, 0.5]); tube(b, [0.01, 0.76, 0], [0.01, 0.86, 0], 0.014, 0.009, 4, [0.3, 0.45, 0.17]);
    for (let k = 0; k < 8; k++) feather(b, LM, 0.01, 0.86, 0, k * 2.39996 + R() * 0.4, 1.3 - 0.13 * k, 0.9 + R() * 0.3, 0.2 + R() * 0.03, 0.044, k % 2 ? [0.13, 0.28, 0.08] : [0.17, 0.33, 0.1], [0.26, 0.4, 0.14], 100 + k);
    const g = LM.geo(); g.userData.open = true; g.userData.veje = b.veje; return g;
  }
  const crown = (k) => { const g = crownGeo(7361 + k, k === 1); g.userData.k9 = k; return g; };
  const geo0 = L.treeGeo, tree0 = L.tree; let first = 0;
  L.treeGeo = () => { const a = geo0 ? geo0() : []; first = a.length; return a.concat([palmGeo(7341, 0.14), scrubGeo(7352, true), scrubGeo(7353, false), crown(0), crown(1), oakGeo(7363), betelGeo(7364)]); };
  let blds = [];
  const nearHouse = (x, z) => { for (const b of blds) { const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz < 26 * 26) return true; } return false; };
  const palm = (r2, r3, r4) => { const h = 7 + r4 * 8; return [h, h * (0.92 + r2 * 0.2), [0.92 + r3 * 0.16, 0.94 + r4 * 0.12, 0.9 + r2 * 0.1]]; };
  let grmi = [];   // the wood's understorey: by every broadleaf of the forest a few shrubs, denser and higher towards the road; places out of the tree's own numbers (no random draws); planted by grmovje
  const grmicje = (x, z, r2, r3, r4) => { const d0 = vrDist(x, z), N = low(), n = N ? (d0 < 22 ? 2 : d0 < 40 ? 1 : 0) : d0 < 25 ? 3 : d0 < 45 ? 2 : d0 < 70 ? 1 : 0;
    const f = Math.atan2(vrDist(x, z - 1) - vrDist(x, z + 1), vrDist(x - 1, z) - vrDist(x + 1, z));   // (the first one stands between the trunk and the road)
    for (let k = 0; k < n; k++) { const u = (r3 * 7.13 + k * 0.618) % 1, v = (r4 * 5.71 + k * 0.414) % 1, a = f + k * 2.39996 + (r2 - 0.5) * 1.2, d = 1.1 + 1.5 * u, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, e = vrDist(X, Z); if (e < (N ? 9 : 7)) continue;
      const rob = 1 - sstep(10, 24, e); grmi.push([X, Z, a * 7, lerp(3.1, 3.9, rob) * (0.8 + 0.5 * u) * (N ? 1.2 : 1), lerp(2.3, 3.3, rob) * (0.7 + 0.7 * v) * (N ? 0.8 : 1), [0.78 + 0.18 * v, 0.78 + 0.16 * u, 0.76 + 0.18 * r2].map(w => N ? w * 1.2 : w)]); } };
  const scrub = (t, x, z, r2, r3, r4, own, c) => {   // (the mats' places; the sizes of a shrub, not of a mat: higher and not as wide)
    if (t[0] !== 1 && t[0] !== 2) return t; const b = t[0] === 1, dd = vrDist(x, z), h = b ? 1.2 + r4 * 1.6 : 0.8 + r4 * 0.8, w = b ? 2.2 + r2 * 2.4 : 1.6 + r2 * 1.4;
    if (c === 1) return [own + first + (b || r2 > 0.6 ? 1 : 2), h * (0.9 + r2 * 0.5), w * 0.9, [0.62 + r3 * 0.2, 0.66 + r4 * 0.16, 0.66 + r2 * 0.2].map(v => low() ? v * 0.78 : v)];   // (in the wood: the undergrowth, everywhere and of a dark green)
    // in thickets with open grass between them: high and joined in their middle, low and loose at the edge; each thicket of its own green
    const P = API.VR, g = P.n3(x * 1.1 + 60, z * 1.1 - 20) * 0.7 + P.n2(x * 1.2 - 15, z * 1.2 + 33) * 0.3, q = sstep(0.45, 0.6, g); if (dd > 9 && r3 * 0.95 > q + 0.05) return null;
    const f = lerp(0.45, 1.5, q) * (r4 > 0.86 ? 1.4 : r2 < 0.25 ? 0.7 : 1), v = P.n3(x * 0.6 - 8, z * 0.6 + 12);
    return [own + first + (b && r2 + q * 0.6 > 0.35 ? 1 : 2), h * f, w * lerp(0.6, 1.5, q) * (r4 > 0.86 ? 1.25 : 1), [(0.74 + r3 * 0.3) * lerp(0.86, 1.2, v), 0.8 + r4 * 0.2, 0.8 + r2 * 0.24]]; };
  const tree1 = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    if (tree0) { const t = tree0(x, z, c, sp, hgt, wid, col, r2, r3, r4, own); if (!t) return null; [sp, hgt, wid, col] = t; }
    const y = caGround(x, z), sea = API.VR.sea, up = sea === null ? 99 : y - sea, dd = vrDist(x, z);
    const leaf = () => [own + first + 3 + (r3 < 0.42 ? 0 : 1), hgt, wid * 1.12, (v => [v * (0.84 + r2 * 0.25), v, v * (0.84 + r3 * 0.24)])(0.82 + r4 * 0.36)];
    if (dd < 7) return sp === 0 ? leaf() : [sp, hgt, wid, col];
    if (c === 0 ? (up < 6 || nearHouse(x, z)) && r3 < 0.62 : c !== 4 && sp === 0 && ((up < 3.5 && r2 < 0.3) || (r2 < 0.45 && nearHouse(x, z)))) {
      if (c !== 0 && r4 > 0.45 && nearHouse(x, z)) { const h = 7 + r3 * 5; return [own + first + 6, h, h, [0.94 + r2 * 0.2, 0.96 + r3 * 0.1, 0.94]]; }   // the gardens' betel palms among the coconuts
      const p = palm(r2 > 0.45 ? r2 : r2 * 2, r3, r4); return [own + first, p[0], p[1], p[2]]; }
    if (sp === 0 && up < 9 && r3 > (c === 0 ? 0.62 : 0.8)) { const h = 11 + r4 * 8; return [own + first + 5, h, h * (0.5 + r2 * 0.16), [0.9 + r2 * 0.2, 0.92 + r4 * 0.16, 0.92 + r2 * 0.12]]; }   // she-oaks on the low open ground by the shore
    if (sp === 0) return leaf();
    return [sp, hgt, wid, col];
  };
  L.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => { const t = tree1(x, z, c, sp, hgt, wid, col, r2, r3, r4, own); if (t && c === 1 && (t[0] === own + first + 3 || t[0] === own + first + 4)) grmicje(x, z, r2, r3, r4); return t && scrub(t, x, z, r2, r3, r4, own, c); };
  const pre0 = L.pre;
  L.pre = function (k) { if (pre0) pre0.call(this, k); blds = k.blds || []; L.luci = []; grmi = []; panes.length = 0; L.stavbe5.length = 0; cesta7(); };

  /* ---- the sea ---- */
  // NIZKA (its streaks bent by a sine, the chop only as far as it is seen): the same two noises, the four corners' numbers at once and without a sine (a square of the place in a tile of 71, "FAST32" by B. Sharpe): the sea fills half the picture on the causeways
  const SUM4 = 'vec4 k4( vec4 P ) { P = P - floor( P * ( 1.0 / 71.0 ) ) * 71.0 + vec4( 26.0, 161.0, 26.0, 161.0 ); P *= P; return fract( P.xzxz * P.yyww * ( 1.0 / 951.135664 ) ); }\n' +
    'float kN( vec2 p ) { vec2 i = floor( p ), f = p - i; f = f * f * ( 3.0 - 2.0 * f ); vec4 h = k4( vec4( i, i + 1.0 ) ); h.xy = mix( h.xy, h.zw, f.y ); return mix( h.x, h.y, f.x ); }\n' +
    'vec2 kG( vec2 w, vec2 s, float n, float t ) { vec2 p = w * s + vec2( - n * t, 0.0 ), i = floor( p ), f = p - i, u = f * f * ( 3.0 - 2.0 * f ); vec4 h = k4( vec4( mod( i.x, n ), i.y, mod( i.x + 1.0, n ), i.y + 1.0 ) ); return 6.0 * f * ( 1.0 - f ) * ( h.yz - h.x + ( h.x - h.y - h.z + h.w ) * u.yx ); }';
  // the composite's colours are of the water seen from above with the haze over it: darker and more saturated here, as from a car's height
  const tone = (q) => { const m = (C[0] + C[1] + C[2]) / 3; return Math.max(0, m + (C[q] - m) * 1.45) * [0.62, 0.72, 0.7][q]; };
  function sea(root, out, P) {
    const WO = { len: 1.7, amp: 0.9, refl: 0.22, land: 0.1, shal: 0, lap: 0.45, svoja: true }, map = out.dyn.water, Y = out.sea, C8 = new Map(), k8 = (i, j) => i * 65536 + j;
    const own = (m) => { const build = m.onBeforeCompile, key = m.customProgramCacheKey;   // (the picture stays the material's, for its clock and the rain's grey; its net of white lines is not drawn)
      m.onBeforeCompile = function (sh, r) { build.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '')
        .replace('#include <common>', '#include <common>\nvec3 k5C() { return - vec3( dot( viewMatrix[ 0 ].xyz, viewMatrix[ 3 ].xyz ), dot( viewMatrix[ 1 ].xyz, viewMatrix[ 3 ].xyz ), dot( viewMatrix[ 2 ].xyz, viewMatrix[ 3 ].xyz ) ); }\n' + (low() ? SUM4 : 'float kH( vec2 p ) { return fract( sin( dot( mod( p, 289.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }\nfloat kN( vec2 p ) { vec2 i = floor( p ), f = p - i; f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( kH( i ), kH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( kH( i + vec2( 0.0, 1.0 ) ), kH( i + 1.0 ), f.x ), f.y ); }\n' +
          'vec2 kG( vec2 w, vec2 s, float n, float t ) { vec2 p = w * s + vec2( - n * t, 0.0 ), i = floor( p ), f = p - i, u = f * f * ( 3.0 - 2.0 * f ); float x = mod( i.x, n ), y = mod( i.x + 1.0, n ), a = kH( vec2( x, i.y ) ), b = kH( vec2( y, i.y ) ), c = kH( vec2( x, i.y + 1.0 ) ), d = kH( vec2( y, i.y + 1.0 ) ); return 6.0 * f * ( 1.0 - f ) * ( vec2( b - a, c - a ) + ( a - b - c + d ) * u.yx ); }'))
        // in the rain (kR: 0 dry, 1 full rain, read from the grey the rain's look lays over the material's colour, diffuse) the shallows over the reef flat stay clear: a muted emerald
        // green with the dark beds of seagrass in it, as the photographs show it under rain clouds; the deep channel a grey green. The bed (kS) is read from the colour without that grey
        .replace('#include <color_fragment>', ['#include <color_fragment>',
          // the bed of the shallows: dark beds of seagrass with ragged edges and pale sand between them (none in the deep water: its colour is dark)
          'float kR = clamp( ( 1.0 - diffuse.b ) * 2.5, 0.0, 1.0 ); vec3 kU = diffuseColor.rgb / max( diffuse, vec3( 0.2 ) ); float kS0 = smoothstep( 0.1, 0.26, kU.g ), kS = kS0 * ( 1.0 - 0.65 * smoothstep( 120.0, 700.0, length( vWw - k5C() ) ) );',
          low() ? 'float kB = 0.0; if ( kS > 0.004 ) { vec2 kP = vWw.xz + 0.25 * sin( vWw.zx * 1.3 + vWt * 40.0 ); kB = 0.58 * kN( kP * 0.045 ) + 0.28 * kN( kP * 0.17 + 5.1 ) + 0.07; }' :
            'vec2 kP = vWw.xz + 0.25 * sin( vWw.zx * 1.3 + vWt * 40.0 );\nfloat kB = 0.58 * kN( kP * 0.045 ) + 0.28 * kN( kP * 0.17 + 5.1 ) + 0.14 * kN( kP * 0.62 + 9.7 );',
          'diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 1.0, 1.04, 1.09 ), vec3( 0.46, 0.6, 0.68 ), smoothstep( 0.47, 0.6, kB ) ), kS );',
          // the wind on it and the tide's run through the channel: long uneven streaks and cat's paws, ruffled darker, smooth paler and greener
          'vec2 kW = vec2( 0.86 * vWw.x + 0.51 * vWw.z, 0.86 * vWw.z - 0.51 * vWw.x ); kW += ' + (low() ? '3.0 + 2.6 * sin( kW.yx * 0.13 + vec2( 0.045, 0.05 ) * kW )' : '6.0 * kN( kW * 0.05 + 3.0 )') + '; float kV = 0.5 * kN( kW * vec2( 0.011, 0.06 ) + vWt * vec2( 0.6, 0.0 ) ) + 0.3 * kN( kW * vec2( 0.045, 0.19 ) + 7.0 )' + (low() ? ' + 0.1;' : ' + 0.2 * kN( kW * vec2( 0.3, 1.1 ) + vWt * vec2( 6.0, 0.0 ) );'),
          'diffuseColor.rgb = mix( diffuseColor.rgb * vec3( 0.78, 0.86, 0.95 ), diffuseColor.rgb * vec3( 1.07, 1.07, 1.04 ) + vec3( 0.008, 0.012, 0.012 ), smoothstep( 0.36, 0.64, kV ) );',
          'diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.115, 0.17, 0.155 ), vec3( 0.18, 0.325, 0.225 ), kS0 ) * ( 0.14 + 0.86 * dot( diffuseColor.rgb / max( diffuse, vec3( 0.2 ) ), vec3( 0.3, 0.55, 0.15 ) ) / max( dot( kU, vec3( 0.3, 0.55, 0.15 ) ), 0.004 ) ), 0.9 * kR );'].join('\n'))
        // the material's four long-crested waves cross in a regular net, seen on the pale shallows: here a short wind chop of uneven wavelets instead (the slope of
        // layers of noise running with the wind, each a whole number of its repeats per turn of the clock: no jump), stronger in the ruffled streaks
        .replace(/^wG \+= .*$/gm, '').replace('wG *= ( 1.0 -', [(low() ? 'if ( length( vWw - cameraPosition ) < 220.0 ) {\n' : '') + 'wG = 0.12 * kG( vec2( 0.86 * vWw.x + 0.51 * vWw.z, 0.86 * vWw.z - 0.51 * vWw.x ), vec2( 0.42, 0.2 ), 61.0, vWt );',
          'wG += 0.13 * kG( vec2( 0.99 * vWw.x + 0.14 * vWw.z, 0.99 * vWw.z - 0.14 * vWw.x ), vec2( 1.05, 0.55 ), 97.0, vWt );', low() ? '}' : 'wG += 0.13 * kG( vec2( 0.6 * vWw.x + 0.8 * vWw.z, 0.6 * vWw.z - 0.8 * vWw.x ), vec2( 2.6, 1.5 ), 139.0, vWt ) * ( 1.0 - smoothstep( 30.0, 120.0, length( vWw - cameraPosition ) ) );'].join('\n') + '\nwG *= 1.1 - 0.5 * smoothstep( 0.36, 0.64, kV );\nwG *= ( 1.0 -'); };
      m.customProgramCacheKey = () => key() + '|koror'; return m; };
    const m = own(waterMat({ water: map }, Object.assign({ vc: true }, WO)));
    let old = null; const LK = [];
    root.traverse((o) => {
      if (!o.isMesh || !o.material || o.material.map !== map || o.material === m || !o.geometry.attributes.color) return;
      const p = o.geometry.attributes.position, c = o.geometry.attributes.color, one = c.array instanceof Float32Array ? 1 : 255;
      for (let k = 0; k < p.count; k++) { if (Math.abs(p.getY(k) - Y) > 0.02) { LK.push(o); return; }
        const x = p.getX(k), z = p.getZ(k), t = lagoon(x, z); if (!t) continue;
        const f = 0.9 + 0.2 * P.n2(x * 1.3, z * 1.3), a = c.array, i = k * c.itemSize;
        for (let q = 0; q < 3; q++) a[i + q] = lerp(a[i + q] / one, clamp(tone(q) * f, 0, 1), t) * one; }
      for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), a = c.array, i = k * c.itemSize; if (x % 8 === 0 && z % 8 === 0) C8.set(k8(x / 8, z / 8), [a[i] / one, a[i + 1] / one, a[i + 2] / one]); }
      c.needsUpdate = true; c.noSeason = true; old = o.material; o.material = m;   // (noSeason: the autumn took the green shallows for grass and turned them to straw)
    });
    // the ponds of the mangroves behind the shore (def.lakes): the same water without the net of white lines, murky brown green, not a pool's blue
    for (const o of LK) { const c = o.geometry.attributes.color, a = c.array, one = a instanceof Float32Array ? 1 : 255; o.material = m; c.noSeason = true;
      for (let i = 0; i < a.length; i += c.itemSize) { const v = (a[i] + a[i + 1] + a[i + 2]) / 3 / one; for (let q = 0; q < 3; q++) a[i + q] = (0.03 + v * [0.34, 0.5, 0.36][q]) * one; } c.needsUpdate = true; }
    if (old) old.dispose(); if (!old) return;
    // the water along the shore (World.api.shoreBand), within 160 m of the road: the ripple lapping at the waterline of the ground as drawn (laidDrawn: the laid land and
    // the game's), no surf, for the reef keeps the swell out; its colour is the sea's under it
    const G = API.VR.G, c = API.VRC, nI = G.nx - 1, nJ = G.nz - 1, H = new Float32Array((nI + 1) * (nJ + 1)).fill(NaN), R = 160;
    const h = (i, j) => { const k = j * (nI + 1) + i; let y = H[k]; if (y !== y) { const x = G.x0 + i * c, z = G.z0 + j * c; H[k] = y = vrDist(x, z) > R + 60 ? Y + 9 : L.laidDrawn(x, z); } return y; };
    const wl = waterline(h, G.x0, G.z0, c, 0, nI, 0, nJ, Y), sd = (x, z) => vrDist(x, z) > R ? 60 : wl(x, z);
    const at = (i, j) => C8.get(k8(i, j)), col = (x, z) => { const i = Math.floor(x / 8), j = Math.floor(z / 8), u = x / 8 - i, v = z / 8 - j, o = [0, 0, 0]; let w = 0;
      for (const [q, f] of [[at(i, j), (1 - u) * (1 - v)], [at(i + 1, j), u * (1 - v)], [at(i, j + 1), (1 - u) * v], [at(i + 1, j + 1), u * v]]) if (q && f) { w += f; for (let n = 0; n < 3; n++) o[n] += q[n] * f; }
      return w ? o.map(n => n / w) : [0.3, 0.45, 0.42]; };
    const band = addShore(root, shoreBand(G.x0, G.z0, G.x0 + nI * c, G.z0 + nJ * c, Y + 0.015, sd, 14, { F: 4, col }), m, WO); if (band) { own(band.material); band.geometry.attributes.color.noSeason = true; }
  }

  /* ---- the piers and the playground ---- */
  const PIERS = [   // OpenStreetMap's floating piers, corners (x, z), way: 1034571508, 1034571514, 1034571515
    [[-580.6, 312.6], [-578.6, 319.2], [-566.6, 316.1], [-568.2, 309.8]], [[-274.1, 161.1], [-277.4, 166.4], [-271.9, 170.4], [-268.6, 165.4]], [[-251.9, 158.6], [-252.1, 165.4], [-245.1, 165.9], [-245.0, 158.4]],
  ];
  const JETTY = [[-317.1, 28.9], [-314.3, 18.4], [-323.1, 15.8], [-332.2, 13.0]];   // way 655294116, a pier on posts, its line
  const PLAY = [[-597.4, 212.7], [-586.9, 238.1], [-572.9, 232.3], [-583.4, 207.0]];   // way 1164303722
  const WOOD = [0.62, 0.54, 0.43], WOODD = [0.42, 0.36, 0.29], FLOAT = [0.5, 0.52, 0.53], STEEL = [0.66, 0.68, 0.7], SAND = [0.74, 0.69, 0.57], CURB = [0.55, 0.45, 0.33];
  const RED = [0.72, 0.2, 0.15], BLUE = [0.18, 0.4, 0.62], YELLOW = [0.86, 0.68, 0.18];

  // a flat prism over the corners q, from y0 to y1
  function slab(g, q, y0, y1, side, top) {
    const mx = q.reduce((a, p) => a + p[0], 0) / 4, mz = q.reduce((a, p) => a + p[1], 0) / 4, in_ = [mx, (y0 + y1) / 2, mz];
    for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4]; g.quadO([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], side, in_); }
    g.quadO([q[0][0], y1, q[0][1]], [q[1][0], y1, q[1][1]], [q[2][0], y1, q[2][1]], [q[3][0], y1, q[3][1]], top, in_);
  }
  const strip = (a, b, w0, w1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; return [[a[0] + nx * w0, a[1] + nz * w0], [b[0] + nx * w0, b[1] + nz * w0], [b[0] + nx * w1, b[1] + nz * w1], [a[0] + nx * w1, a[1] + nz * w1]]; };
  const mixP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  const within = (q, p) => { let a = 0; for (let k = 0; k < 4; k++) { const u = q[k], v = q[(k + 1) % 4], d = (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]); a += d > 0 ? 1 : -1; } return Math.abs(a) === 4; };
  function piers(scen, Y) {
    for (const q of PIERS) {
      const g = scen.get(q[0][0], q[0][1]), c = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
      slab(g, q, Y - 0.15, Y + 0.3, FLOAT, WOODD);
      const long = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]), A = long ? [q[0], q[1], q[3], q[2]] : [q[1], q[2], q[0], q[3]], n = 9;   // the deck's boards across its length, a gap between each two
      for (let k = 0; k < n; k++) { const a = mixP(A[0], A[1], (k + 0.06) / n), b = mixP(A[0], A[1], (k + 0.94) / n), d = mixP(A[2], A[3], (k + 0.94) / n), e = mixP(A[2], A[3], (k + 0.06) / n);
        const y = Y + 0.33, w = 0.94 + 0.1 * API.rpHash(k, c[0], 5); g.quadO([a[0], y, a[1]], [b[0], y, b[1]], [d[0], y, d[1]], [e[0], y, e[1]], WOOD.map(v => v * w), [c[0], y - 1, c[1]]); }
      for (const p of q) box(g, lerp(p[0], c[0], 0.06), Y - 0.4, lerp(p[1], c[1], 0.06), 0.22, 1.7, 0.22, 0, FLOAT, STEEL);   // the piles it rides on
      let best = null; for (let k = 0; k < 48; k++) for (let r = 4; r < 34; r += 1) { const an = k / 48 * TAU, x = c[0] + Math.cos(an) * r, z = c[1] + Math.sin(an) * r; if (caGround(x, z) > Y + 0.45) { if (!best || r < best[2]) best = [x, z, r]; break; } }
      if (best) { let e0 = 0; while (e0 < 0.9 && within(q, mixP(c, best, e0))) e0 += 0.02;   // (from the deck's edge, not its middle)
        const s = strip(mixP(c, best, Math.max(0, e0 - 0.06)), best, -0.6, 0.6), y1 = caGround(best[0], best[1]) + 0.12, y0 = Y + 0.42;   // the gangway to the nearest shore
        for (const [f, t] of [[0, 0.5], [0.5, 1]]) { const a = mixP(s[0], s[1], f), b = mixP(s[0], s[1], t), d = mixP(s[3], s[2], t), e = mixP(s[3], s[2], f), ya = lerp(y0, y1, f), yb = lerp(y0, y1, t), i = [c[0], y0 - 5, c[1]];
          g.quadO([a[0], ya, a[1]], [b[0], yb, b[1]], [d[0], yb, d[1]], [e[0], ya, e[1]], WOOD, i);
          for (const [u, v] of [[a, b], [e, d]]) g.quadO([u[0], ya, u[1]], [v[0], yb, v[1]], [v[0], yb + 0.9, v[1]], [u[0], ya + 0.9, u[1]].map((h, q2) => q2 === 1 ? ya + 0.82 : h), STEEL, [(a[0] + d[0]) / 2, ya, (a[1] + d[1]) / 2]); } }
    }
    for (let k = 0; k + 1 < JETTY.length; k++) { const a = JETTY[k], b = JETTY[k + 1], g = scen.get(a[0], a[1]), y = Math.max(Y + 1.1, caGround(a[0], a[1]) + 0.15, caGround(b[0], b[1]) + 0.15); slab(g, strip(a, b, -0.9, 0.9), y - 0.18, y, WOODD, WOOD);
      for (const p of strip(a, b, -0.8, 0.8)) box(g, p[0], Y - 1.5, p[1], 0.2, y - Y + 1.9, 0.2, 0, WOODD, WOOD); }
  }
  function play(scen) {   // the playground beside the bridge's southern end: a sand bed in a low timber curb, a swing, a slide with its platform, a climbing arch
    const q = PLAY, g = scen.get(q[0][0], q[0][1]), at = (u, v) => mixP(mixP(q[0], q[1], u), mixP(q[3], q[2], u), v), N = 7, M = 4, Hg = (p) => caGround(p[0], p[1]) + 0.07;
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = [at(i / N, j / M), at((i + 1) / N, j / M), at((i + 1) / N, (j + 1) / M), at(i / N, (j + 1) / M)], w = 0.95 + 0.08 * API.rpHash(i, j, 9);
      g.quadO(...p.map(a => [a[0], Hg(a), a[1]]), SAND.map(v => v * w), [p[0][0], Hg(p[0]) - 5, p[0][1]]); }
    const rot = Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]);   // (the box's length along the bed's longer side)
    const post = (u, v, h, w, c) => { const p = at(u, v), y = Hg(p); box(g, p[0], y - 0.1, p[1], w, h + 0.1, w, rot, c, c); return [p[0], y, p[1]]; };
    for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 4);
      for (let i = 0; i < n; i++) { const p = mixP(a, b, (i + 0.5) / n); box(g, p[0], Hg(p) - 0.1, p[1], l / n, 0.3, 0.2, Math.atan2(b[1] - a[1], b[0] - a[0]), CURB, CURB); } }
    { const a = post(0.12, 0.35, 2.4, 0.12, BLUE), b = post(0.36, 0.35, 2.4, 0.12, BLUE), y = (a[1] + b[1]) / 2; box(g, (a[0] + b[0]) / 2, y + 2.4, (a[2] + b[2]) / 2, Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.3, 0.12, 0.12, rot, BLUE, BLUE);
      for (const t of [0.3, 0.7]) { const x = lerp(a[0], b[0], t), z = lerp(a[2], b[2], t); box(g, x, y + 0.5, z, 0.5, 0.06, 0.22, rot, RED, RED); for (const s of [-0.22, 0.22]) box(g, x + Math.cos(rot) * s, y + 0.55, z + Math.sin(rot) * s, 0.03, 1.87, 0.03, rot, STEEL, STEEL); } }
    { for (const [u, v] of [[0.6, 0.4], [0.6, 0.52], [0.66, 0.4], [0.66, 0.52]]) post(u, v, 2.6, 0.12, RED);
      const p = at(0.63, 0.46), y = Hg(p); box(g, p[0], y + 1.4, p[1], 1.9, 0.12, 1.9, rot, WOOD, WOOD); box(g, p[0], y + 2.66, p[1], 2.3, 0.12, 2.3, rot, BLUE, BLUE);
      const e = at(0.8, 0.46), s = strip(at(0.665, 0.46), e, -0.35, 0.35), ye = Hg(e) + 0.15; g.quadO([s[0][0], y + 1.44, s[0][1]], [s[1][0], ye, s[1][1]], [s[2][0], ye, s[2][1]], [s[3][0], y + 1.44, s[3][1]], YELLOW, [p[0], y - 9, p[1]]); }
    for (let k = 0; k < 4; k++) { const a = post(0.86 + k * 0.03, 0.7, 1.7, 0.08, YELLOW), b = post(0.86 + k * 0.03, 0.85, 1.7, 0.08, YELLOW); box(g, (a[0] + b[0]) / 2, a[1] + 1.7, (a[2] + b[2]) / 2, 0.08, 0.08, Math.hypot(b[0] - a[0], b[2] - a[2]), rot, YELLOW, YELLOW); }
  }

  /* ---- the palms by the shore ---- */
  // tall grass along the foot of the banks over the parks' lawns, where no mower gets (L.laidEdge, js/world-realizem15-koror.js): the two grounds meet in it, not in five-metre teeth
  function podnozje(scen) { for (const [x, z] of L.laidEdge || []) { const k = API.rpHash(Math.round(x * 7), Math.round(z * 7)), q = API.rpHash(Math.round(z * 5), Math.round(x * 5)), X = x + 1.1 * (k - 0.5), Z = z + 1.1 * (q - 0.5);
    sop(scen.get(X, Z), X, L.laidDrawn(X, Z), Z, 0.55 + 0.5 * q, 0.4 + 0.45 * k, TALL); } }
  function palms(k) {   // groups of coconut palms on low open ground, 7-45 m beyond the road's edge: the trees' own places miss the shore, the lawns and the islet
    const T = API.T, R = rng(7349), Y = k.out.sea, put = []; let n = 0, mat = null;
    if (!low()) k.root.traverse(o => { if (!mat && o.isInstancedMesh && o.userData.tb) mat = o.material; });   // (the trees' own material: with the ground's the fronds carried the grass's patches)
    const pg = palmGeo(7343, 0.2), IC = new API.IChunks(pg, mat || k.tMat, 700), n0 = k.root.children.length;
    for (let s = 20; s < T.len - 20; s += 9) for (const side of [-1, 1]) {
      const i = T.idx(s), a = R(), b = R(), c = R(), d = R(), e = R(), o = side * (T.w + 7 + 36 * a * a), x = T.px[i] + T.nx[i] * o + (b - 0.5) * 8, z = T.pz[i] + T.nz[i] * o + (c - 0.5) * 8, gy = caGround(x, z), y = L.laidGround ? L.laidGround(x, z) : gy, laid = y > gy + 0.05, up = y - Y;
      if (up < 0.7 || up > 9 || vrDist(x, z) < 6 || (laid ? L.laidWay(x, z) < 4 || L.laidTaken(x, z) || Math.hypot(x + 585.2, z - 222.6) < 19 : k.excluded && k.excluded(x, z)) || (!laid && k.inLake && k.inLake(x, z)) || blds.some(q => Math.hypot(x - q.x, z - q.z) < Math.max(q.L, q.W) * 0.6 + 2)) continue;
      if (d > (laid ? 0.4 : up < 3.5 ? 0.75 : nearHouse(x, z) ? 0.6 : 0.16) || put.some(q => Math.hypot(q[0] - x, q[1] - z) < 5)) continue;
      put.push([x, z]); const h = 7 + 7 * e; IC.add(x, y - 0.1, z, b * TAU, h, h, [0.92 + c * 0.16, 0.94 + d * 0.12, 0.9 + a * 0.12]); n++;
    }
    if (n) IC.addTo(k.root, true); for (let i = n0; i < k.root.children.length; i++) k.root.children[i].userData.pal = pg;   // (pal: senceLo)
  }

  /* ---- the houses by the road ---- */
  // what the game's plain house of the tropics lacks, on the side facing the road: a door, frames round the windows, a porch on posts, a rain tank,
  // an air conditioner; on a big hall its roller doors under a canopy (assumed: OpenStreetMap has the footprints only)
  const FR = [0.93, 0.93, 0.9], DOOR = [[0.36, 0.24, 0.16], [0.2, 0.36, 0.4], [0.86, 0.85, 0.8]], SHUT = [[0.62, 0.65, 0.67], [0.3, 0.42, 0.5], [0.72, 0.7, 0.63]], CONC = [0.6, 0.59, 0.55], RDEC = [0.31, 0.11, 0.1], TIN = [[0.5, 0.52, 0.53], [0.52, 0.3, 0.24], [0.3, 0.42, 0.36]], TANK = [[0.16, 0.34, 0.22], [0.7, 0.71, 0.7]], GLS = [0.14, 0.17, 0.2];
  // a yard's plants: bushes along the porch and the end wall, some in flower (a general shape, no species; that they stand here and which are in flower: assumed)
  const ICO = (() => { const p = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position, F = []; for (let i = 0; i < 60; i += 3) F.push([0, 1, 2].map(q => [p.getX(i + q), p.getY(i + q), p.getZ(i + q)])); return F; })();
  const FLOWER = [[0.8, 0.12, 0.12], [0.86, 0.36, 0.48], [0.9, 0.72, 0.2], [0.9, 0.88, 0.82]];
  function yard(g, b, at, f, V0, ud, big) {
    const r = (n) => API.rpHash(b.x * 3, b.z * 3, n), put = [], free = (x, z) => { const v = vrNear(x, z); return !(v.i >= 0 && v.dd < 2.2) && !blds.some(q => q !== b && Math.hypot(q.x - x, q.z - z) < Math.max(q.L, q.W) * 0.5 + 0.8) && !put.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.1); };
    const bush = (u, v, w, n) => { const [x, z] = at(u, v); if (!free(x, z)) return; put.push([x, z]); const y = caGround(x, z), h = w * (0.95 + 0.5 * r(n)), c = [x, y + h * 0.62, z], col = [0.17 + 0.08 * r(n + 1), 0.34 + 0.08 * r(n + 2), 0.11];
      leafBush((...a) => g.triO(...a), (...a) => g.triON(...a), ICO.map(t => [...t.map(p => [c[0] + p[0] * w, c[1] + p[1] * h, c[2] + p[2] * w]), col, c]));
      if (r(n + 3) < 0.6) { const q = FLOWER[Math.floor(r(n + 4) * 4)]; for (let i = 0; i < 9; i++) { const a = i * 2.4 + n, e = 0.25 + 0.75 * r(n + 5 + i), ch = Math.sqrt(1 - 0.8 * e * e), o = [c[0] + Math.cos(a) * e * w * 1.02, c[1] + ch * h * 0.98, c[2] + Math.sin(a) * e * w * 1.02], s = 0.075;
        const N = [Math.cos(a) * e, 0.8, Math.sin(a) * e]; for (const d of [0, 1.05]) { const P = [0, 1, 2].map(k => { const t = a + d + k * TAU / 3; return [o[0] + Math.cos(t) * s, o[1] + 0.02 * k, o[2] + Math.sin(t) * s]; }); g.triON(P[0], P[1], P[2], N, N, N, c, q, q, q); } } } };
    if (!big) for (let i = 0, m = Math.floor(b.L / 1.7); i < m; i++) { const u = (i + 0.5) / m * b.L - b.L / 2; if (Math.abs(u - ud) > 1.4 && r(40 + i) < 0.62) bush(u + (r(60 + i) - 0.5) * 0.6, f * (V0 + 0.3 + 0.7 * r(80 + i)), 0.45 + 0.4 * r(100 + i), 120 + 20 * i); }
    for (const e of [-1, 1]) for (let i = 0, m = Math.floor(b.W / 2.2); i < m; i++) if (r(300 + i + 9 * e) < (big ? 0.35 : 0.5)) bush(e * (b.L / 2 + 1.0 + 0.6 * r(320 + i)), (i + 0.5) / m * b.W - b.W / 2, 0.5 + 0.45 * r(340 + i + e), 400 + 20 * i + 200 * e);
  }
  function house(scen, b, k) {
    if (b.kind === 1) return; const q = vrNear(b.x, b.z); if (q.i < 0 || Math.abs(q.lat) > 50) return;
    const T = API.T, g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), big = b.kind === 2, H1 = big ? 6.2 : 3.2, at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v];
    let lo = 1e9, hi = -1e9; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const y = caGround(...at(u * b.L / 2, v * b.W / 2)); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const F0 = Math.max(lo, hi - H1 * 0.5) + 0.25, dx = T.px[q.i] - b.x, dz = T.pz[q.i] - b.z, f = -s * dx + c * dz > 0 ? 1 : -1, r = (n) => API.rpHash(b.x, b.z, n), V = b.W / 2;
    const B = (u, v, y, su, sy, sv, col, top) => { const p = at(u, f * v); box(g, p[0], y, p[1], su, sy, sv, b.ang, col, top || col); };
    const yg = Math.min(caGround(...at(-b.L / 4, f * (V + 1.5))), caGround(...at(b.L / 4, f * (V + 1.5)))), steep = F0 - yg > 1.6;
    // both long sides: the gutter under the eaves, a downpipe at each corner (they part the wall from the roof from afar)
    let E = null; const red = !big && r(15) < 0.4 && F0 - yg < 0.9, yp = Math.min(yg, F0) - 0.3, gut = red ? RDEC : r(11) < 0.5 ? FR : [0.62, 0.64, 0.64], win = (put, a, y, w, h) => { put(a, 0.03, y - 0.09, w + 0.22, h + 0.18, 0.05, FR); put(a, 0.06, y, w, h, 0.06, GLS); put(a, 0.08, y, 0.06, h, 0.06, FR); put(a, 0.14, y - 0.12, w + 0.34, 0.07, 0.24, CONC); if (API.rpHash(b.x + a, b.z, y) > 0.55) glow(put, a, y, w, h); };
    const glow = (put, a, y, w, h) => { const n = API.rpHash(b.x - a, b.z, y + 7); panes.push(put === E ? [at(e * (b.L / 2 + 0.12), a), [-s, c], w, h, y, n] : [at(a, f * (V + 0.12)), [c, s], w, h, y, n]); };
    for (const q of [1, -1]) { if (q < 0 && !big) continue; const G = (u, v, y, su, sy, sv) => { const p = at(u, f * q * v); box(g, p[0], y, p[1], su, sy, sv, b.ang, gut); }; G(0, V + 0.43, F0 + H1 - 0.16, b.L + 0.8, 0.17, 0.12); for (const e of [-1, 1]) G(e * (b.L / 2 - 0.14), V + 0.06, F0 - 0.1, 0.1, H1, 0.1); }
    // the end wall the driver comes towards, bare till now: framed windows with sills, a ledge between a hall's two floors, a side door where the ground lets one in
    const k2 = (q.i + 1) % T.N, tx = T.px[k2] - T.px[q.i], tz = T.pz[k2] - T.pz[q.i], along = (c * tx + s * tz) / Math.max(0.01, Math.hypot(tx, tz)), e = along > 0 ? -1 : 1;
    if (Math.abs(along) > 0.3 && b.W > 4) {
      E = (v, o, y, sv, sy, su, col) => { const p = at(e * (b.L / 2 + o), v); box(g, p[0], y, p[1], su, sy, sv, b.ang, col); }; const gnd = (v) => caGround(...at(e * (b.L / 2 + 0.4), v));
      const m = big ? clamp(Math.floor(b.W / 3.6), 2, 6) : b.W < 6.5 ? 1 : 2, d = (b.W - 1.2) / m, dr = big && m > 2 ? Math.floor(r(12) * m) : -1;
      for (let i = 0; i < m; i++) { const v = (i + 0.5 - m / 2) * d, y = gnd(v);
        if (i === dr && y < F0 + 0.3) { E(v, 0.03, F0 - 0.05, 1.2, 2.25, 0.06, FR); E(v, 0.05, F0 - 0.05, 1.0, 2.1, 0.08, DOOR[Math.floor(r(13) * 3)]); E(v, 0.5, F0 + 2.35, 1.6, 0.09, 1.0, gut); } else if (y < F0 + 0.8) win(E, v, F0 + 1.15, big ? 1.5 : 1.15, big ? 1.15 : 1.0);
        if (big && y < F0 + 3.9) win(E, v, F0 + 4.2, 1.5, 1.15); }
      if (big) E(0, 0.05, F0 + 3.1, b.W, 0.16, 0.1, gut);
      if (red) { E(0, 0.01, yp, b.W + 0.08, F0 + 0.65 - yp, 0.05, gut); E(0, 0.43, F0 + H1 - 0.16, b.W + 0.86, 0.17, 0.12, gut); }   // (a dark-red plinth and the board under the eaves, as on the white block house of the photograph of 2011; on which houses: assumed)
    }
    if (big && caGround(...at(0, f * (V + 0.5))) > F0 + 0.6) {   // (cut into the bank under the road: only the upper floor shows there)
      const U = (u, o, y, su, sy, sv, col) => B(u, V + o, y, su, sy, sv, col), m = clamp(Math.floor(b.L / 4), 2, 9), d = (b.L - 1.5) / m;
      for (let i = 0; i < m; i++) { const u = (i + 0.5 - m / 2) * d; if (caGround(...at(u, f * (V + 0.4))) < F0 + 4.4) win(U, u, F0 + 4.75, 1.5, 0.85); }
    }
    if (API.LOD.tier > 0 && b.L > 4) yard(g, b, at, f, V + (big ? 1 : 2.1), b.L < 7 ? b.L * 0.3 : b.L * 0.14 * (r(4) < 0.5 ? 1 : -1), big);
    if (big) {   // a hall: roller doors, a canopy of tin over them, a concrete apron
      const n = Math.max(2, Math.min(5, Math.floor((b.L - 2) / 4.6))), d = (b.L - 1.5) / n, col = SHUT[Math.floor(r(1) * 3)];
      if (caGround(...at(0, f * (V + 0.5))) > F0 + 0.6) return;
      for (let i = 0; i < n; i++) { const u = (i + 0.5 - n / 2) * d; if (i === n - 1) { B(u, V + 0.04, F0, 1.1, 2.1, 0.08, DOOR[Math.floor(r(2) * 3)]); continue; } B(u, V + 0.03, F0 - 0.1, 3.3, 3.0, 0.06, FR); B(u, V + 0.05, F0 - 0.1, 3.0, 2.85, 0.08, col); for (let e = 1; e < 4; e++) B(u, V + 0.07, F0 + e * 0.68, 3.0, 0.05, 0.08, col.map(v => v * 0.7)); }
      const z0 = at(-b.L / 2, f * V), z1 = at(b.L / 2, f * V), z2 = at(b.L / 2, f * (V + 2)), z3 = at(-b.L / 2, f * (V + 2)), t = TIN[Math.floor(r(3) * 3)], y0 = F0 + 3.35, y1 = F0 + 3.0;
      g.quadO([z0[0], y0, z0[1]], [z1[0], y0, z1[1]], [z2[0], y1, z2[1]], [z3[0], y1, z3[1]], t, [b.x, y0 - 9, b.z]); L.snov(g, 2, 2.05 + 0.6 * r(14) ** 2); B(0, V + 2, y1 - 0.16, b.L, 0.18, 0.06, t.map(v => v * 0.75));
      if (!steep && F0 - yg > 0.5) B(0, V + 1.6, Math.min(yg, F0) - 0.4, b.L, F0 - Math.min(yg, F0) + 0.36, 3.2, CONC);
      else if (!steep) {   // (level with the yard: the concrete runs down to the ground as it is drawn, no flat plate for the verge to come up through)
        const n = Math.max(3, Math.round(b.L / 3)), yA = F0 - 0.04, R3 = [0.02, 1.6, 3.2], tla = (x, z) => { const w = vrNear(x, z), v = w.i >= 0 && k ? k.vergeAt(w.i, w.lat > 0 ? 1 : -1, Math.abs(w.lat)) : -9, h = w.i; return Math.max(caGround(x, z), v > -8 ? T.hy[h] + v : -1e9); };
        const M = R3.map((o, j) => Array.from({ length: n + 1 }, (_, i) => { const [x, z] = at((i / n - 0.5) * b.L, f * (V + o)); return [x, j ? tla(x, z) + 0.05 : Math.max(yA, tla(x, z) + 0.05), z]; })); M[1].forEach((p, i) => { p[1] = Math.max(p[1], (M[0][i][1] + M[2][i][1]) / 2); });
        const siv = CONC.map((v) => v * 0.8), Q = (a, c, d, e) => { g.quadO(a, c, d, e, siv, [b.x, yA - 9, b.z]); L.snov(g, 2, 4.6); }, dol = (p) => [p[0], p[1] - 0.45, p[2]];
        for (let i = 0; i < n; i++) { for (const j of [0, 1]) Q(M[j][i], M[j][i + 1], M[j + 1][i + 1], M[j + 1][i]); Q(M[2][i], M[2][i + 1], dol(M[2][i + 1]), dol(M[2][i])); }
        for (const i of [0, n]) for (const j of [0, 1]) Q(M[j][i], M[j + 1][i], dol(M[j + 1][i]), dol(M[j][i]));
      }
    } else {
      if (caGround(...at(0, f * (V + 0.5))) > F0 + 0.5) return;
      const L3 = b.L < 7 ? [0] : [-b.L * 0.28, 0, b.L * 0.28], ud = b.L < 7 ? b.L * 0.3 : b.L * 0.14 * (r(4) < 0.5 ? 1 : -1);
      if (red) B(0, V + 0.01, yp, b.L + 0.08, F0 + 0.65 - yp, 0.05, gut);
      for (const u of L3) { if (Math.abs(u - ud) < 1.05) continue; B(u, V + 0.02, F0 + 1.68, 1.24, 1.12, 0.05, FR); B(u, V + 0.05, F0 + 1.76, 1.0, 0.92, 0.06, GLS); B(u, V + 0.07, F0 + 1.76, 0.06, 0.92, 0.06, FR); if (r(20 + u) > 0.55) glow(B, u, F0 + 1.76, 1.0, 0.92); }
      B(ud, V + 0.03, F0, 1.1, 2.15, 0.07, FR); B(ud, V + 0.06, F0, 0.92, 2.05, 0.07, DOOR[Math.floor(r(5) * 3)]);
      const w = Math.min(b.L - 0.4, 4 + r(6) * 5), uc = clamp(ud, -(b.L - w) / 2, (b.L - w) / 2), D = 2.1, t = TIN[Math.floor(r(7) * 3)];   // the porch: a slab, posts, a lean-to roof
      B(uc, V + D / 2, Math.min(yg, F0) - 0.3, w, F0 - Math.min(yg, F0) + 0.27, D, CONC);
      for (let i = 0, n = Math.max(2, Math.round(w / 2.8) + 1); i < n; i++) B(uc + (i / (n - 1) - 0.5) * (w - 0.2), V + D - 0.12, F0 - 0.05, 0.13, 2.45, 0.13, FR);
      const z0 = at(uc - w / 2 - 0.2, f * V), z1 = at(uc + w / 2 + 0.2, f * V), z2 = at(uc + w / 2 + 0.2, f * (V + D + 0.35)), z3 = at(uc - w / 2 - 0.2, f * (V + D + 0.35)), y0 = F0 + 2.95, y1 = F0 + 2.4;
      g.quadO([z0[0], y0, z0[1]], [z1[0], y0, z1[1]], [z2[0], y1, z2[1]], [z3[0], y1, z3[1]], t, [b.x, y0 - 9, b.z]); L.snov(g, 2, 2.05 + 0.6 * r(14) ** 2); B(uc, V + D + 0.33, y1 - 0.14, w + 0.4, 0.15, 0.05, FR);
      if (r(8) < 0.55) { const p = at(b.L / 2 + 1.0, f * (V - 1.2)), y = caGround(p[0], p[1]); API.cyl(g, p[0], y - 0.2, p[1], 0.75, 1.9, 8, TANK[r(9) < 0.6 ? 0 : 1], TANK[r(9) < 0.6 ? 0 : 1]); }
      if (r(10) < 0.6 && b.L >= 7) B(-ud * 1.2, V + 0.25, F0 + 0.6, 0.85, 0.6, 0.35, [0.84, 0.84, 0.81]);
    }
  }

  /* ---- the evening's and the night's lights ---- */
  // the road's lamps (OSM: lit=yes; their places are the ones drawn, js/world-koror-most.js and js/world-realizem15-koror.js) light a pool on the road and
  // glow; some of the windows by the road are lit (which: assumed). One additive mesh, built the first time it gets dark and hidden by day: no
  // light of three.js, nothing to pay on a day's race. Its strength: Render's litWindows (out.nightK: day 0, dusk 0.4, night 1)
  const panes = [];
  function night(root, out) {
    const lamps = L.luci || [], uK = { value: 0 }, prev = out.nightK; let mesh = null;
    const build = () => {
      const T = API.T, P = [], C = [], O = [], I = [], V = (p, c, ox, oy) => { P.push(p[0], p[1], p[2]); C.push(c[0], c[1], c[2]); O.push(ox || 0, oy || 0); return P.length / 3 - 1; };
      const WARM = [1, 0.8, 0.52], NS = 10, NO = 11, RS = 15;
      for (const [s, o, q0, most] of lamps) { const id = [];
        // past the road's edge the pool runs on over the verge and dies away there; on the bridge it ends where the deck does
        const ext = most ? 0 : 3.5;
        for (let a = 0; a <= NS; a++) { const da = (a / NS * 2 - 1) * RS, i = T.idx(T.startS + s + da), l = T.bl[i], r = T.br[i];
          for (let b = 0; b <= NO; b++) { const v0 = ext ? -l - ext : -l + 0.1, v1 = ext ? r + ext : r - 0.1, v = lerp(v0, v1, b / NO), x = T.px[i] + T.nx[i] * v, z = T.pz[i] + T.nz[i] * v, d = Math.hypot(da / RS, (v - o * 0.7) / 11), f = Math.max(0, 1 - d * d), h = ext ? Math.min(1, (v - v0) / 4.5, (v1 - v) / 4.5) : 1, k = 0.3 * f * f * h * h * (3 - 2 * h);
            id.push(V([x, v < -l || v > r ? caGround(x, z) + 0.12 : Math.max(T.hy[i], Math.abs(v) > T.w + 0.3 ? caGround(x, z) : -1e9) + 0.07, z], WARM.map(c => c * k))); } }
        for (let a = 0; a < NS; a++) for (let b = 0; b < NO; b++) { const q = a * (NO + 1) + b; I.push(id[q], id[q + 1], id[q + NO + 2], id[q], id[q + NO + 2], id[q + NO + 1]); }
        // the lantern: a small bright bulb in a soft halo that always faces the camera
        const m = V(q0, [1, 0.9, 0.7]); let r0 = [], r1 = [];
        for (let a = 0; a < 10; a++) { const c = Math.cos(a * TAU / 10), n = Math.sin(a * TAU / 10); r0.push(V(q0, [0.62, 0.48, 0.3], c * 0.26, n * 0.2)); r1.push(V(q0, [0, 0, 0], c * 1.15, n * 1.05)); }
        for (let a = 0; a < 10; a++) { const e = (a + 1) % 10; I.push(m, r0[a], r0[e], r0[a], r1[a], r1[e], r0[a], r1[e], r0[e]); }
      }
      for (const [p, u, w, h, y, n] of panes) { const c = n < 0.8 ? [0.95, 0.66, 0.32] : [0.6, 0.72, 0.85], q = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([a, b]) => V([p[0] + u[0] * a * w / 2, y + b * h, p[1] + u[1] * a * w / 2], c.map(v => v * (0.55 + 0.35 * n) * (b ? 1 : 0.8)))); I.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('off', new THREE.Float32BufferAttribute(O, 2)); g.setIndex(I);
      mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
        vertexShader: 'attribute vec3 color; attribute vec2 off; varying vec3 vC; void main(){ vec4 q = modelViewMatrix * vec4( position, 1.0 ); q.xy += off; vC = color * ( 1.0 - smoothstep( 120.0, 480.0, -q.z ) ); gl_Position = projectionMatrix * q; }',
        fragmentShader: 'uniform float uK; varying vec3 vC; void main(){ gl_FragColor = vec4( vC * uK, 1.0 ); }' }));
      mesh.name = 'koror-noc'; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 2; root.add(mesh); mesh.updateMatrixWorld(true);
    };
    out.nightK = (k) => { if (prev) prev(k); uK.value = k; if (k > 0.02 && !mesh) build(); if (mesh) mesh.visible = k > 0.02; };
  }

  /* ---- the road's edge ---- */
  // how bare the shoulder is (0-1): bare gravel where the satellite's ground is bare and before a hall or a house by the road, worn patches of
  // 5-30 m elsewhere, the verge's grass between them (where exactly is in no source)
  const shd = new Map();
  L.shoulderAt = (i, side) => {
    const key = i * 2 + (side > 0 ? 1 : 0); if (shd.has(key)) return shd.get(key);
    const T = API.T, s = i * T.ds, o = side * (T.w + 6), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
    const n = Math.sin(s * 0.083 + side * 1.9) + 0.6 * Math.sin(s * 0.211 + side * 0.7) + 0.4 * Math.sin(s * 0.039 + 1.1);
    let e = Math.max(sstep(0.7, 1.1, n), sstep(0.35, 0.6, bare(x, z)));
    for (const b of blds) if (b.kind !== 1 && Math.hypot(b.x - x, b.z - z) < b.L * 0.5 + 9) { e = Math.max(e, sstep(b.L * 0.5 + 9, b.L * 0.5 + 4, Math.hypot(b.x - x, b.z - z))); }
    shd.set(key, e); return e;
  };

  /* ---- the patches of grass, gravel and soil on the verges ---- */
  // the chase camera's files lay them as fans round a middle with a hard rim in one colour (js/world-chase-bt6.js soil: the rim's colour is made
  // from the middle's): pale and brown polygons on the green, all along the road. Here, while Koror's own layers are built, each such triangle goes
  // to a see-through mesh instead, its colour strongest in the middle and gone at the rim: worn grass and bare spots without an outline. The
  // same places and triangles, no new draws of chance. (Wrapped when a world is built, L.pre: only then are all the files chained.)
  // their low bushes (dark flat cones) and tufts (green cones) in Koror's shapes: a small rounded shrub of leaves, a spray of blades; the same places, one draw of chance each as theirs
  const fan = (g, x, y, z, r0, r1, h, n, wd, col, rot, up, leaf) => { const under = [x, y - 3, z], ix = Math.round(x * 7), iz = Math.round(z * 7);
    for (let i = 0; i < n; i++) { const q = API.rpHash(ix + 5 * i, iz - i), p = API.rpHash(iz - 3 * i, ix + i), a = rot + (i + (q - 0.5) * 0.7) / n * TAU, c = Math.cos(a), s = Math.sin(a), l = r1 * (0.75 + 0.5 * p), b = wd * (0.8 + 0.4 * q), f = 0.95 + 0.4 * q, u = [c * 0.45, 0.87, s * 0.45], cut = leaf && !low(), U = cut ? [[c * 120, 150, s * 120], [c * 120, 250, s * 120], [c * 140, 200, s * 140]] : [u, u, u], lo = [col[0] * 0.6, col[1] * 0.64, col[2] * 0.58];
      g.triON([x + c * r0 - s * b, y - 0.03 + up, z + s * r0 + c * b], [x + c * r0 + s * b, y - 0.03 + up, z + s * r0 - c * b], [x + c * l, y + h * (1.05 - 0.45 * p), z + s * l], ...U, under, lo, lo, [col[0] * f, col[1] * f, col[2] * f]); } };
  // (its colour from the ground it grows on: with its own it was a blue-green star in the light grass)
  const blades = (g, x, y, z, w, h, col, R) => { const t = API.plGCol(x, z); fan(g, x, y, z, 0, w * 1.15, h, 5, w * 0.24, col.map((v, i) => lerp(v, t[i] * API.pkGMean * 0.94, 0.72)), R() * TAU, 0); };
  // a clump of the verge's tall grass: thin blades from one foot, leaning out unevenly, a few of them dry; the place's own hash, no draw of chance
  const sop = (g, x, y, z, w, h, col) => { const ix = Math.round(x * 9), iz = Math.round(z * 9), k = API.rpHash(ix, iz), n = low() ? 5 : 9, t = API.plGCol(x, z), c0 = col.map((v, i) => lerp(v, t[i] * API.pkGMean, 0.45)), under = [x, y - 3, z], U = [0, 1, 0];
    for (let i = 0; i < n; i++) { const p = API.rpHash(ix + 5 * i, iz - i), q = API.rpHash(iz - 3 * i, ix + i), a = (i + k + p * 0.8) / n * TAU, c = Math.cos(a), s = Math.sin(a), r0 = w * 0.28 * q, l = w * (0.45 + 0.75 * p), b = low() ? 0.075 : 0.05, H = h * (0.5 + 0.38 * q), dry = p > 0.72, f = 0.85 + 0.35 * q;
      const lo = c0.map(v => v * 0.6), hi = dry ? [0.5 * f, 0.47 * f, 0.24 * f] : [c0[0] * 1.12 * f, c0[1] * 1.08 * f, c0[2] * f];
      g.triON([x + c * r0 - s * b, y - 0.1, z + s * r0 + c * b], [x + c * r0 + s * b, y - 0.1, z + s * r0 - c * b], [x + c * (r0 + l), y + H, z + s * (r0 + l)], [c * 0.86, 0.5, s * 0.86], U, U, under, lo, lo, hi); } };   // (one foot's normal leans: a blade all of whose normals point up is ground to the wheels, js/vzmetenje.js)
  // a shield of leaves in the scenery's own material (as the mangroves', js/world-koror.js): M sides round P, facing D, its rim uneven and hanging; C and r, h: the bush it belongs to, whose
  // body lights it. Its mark is its normals' length, 88 in the middle to 70 on the rim, on NIZKA 200 to 160 (there and here only the leaves stay on a rim: materials, listi); written
  // downwards, turned back in the shader: a normal that points up is ground to the wheels (js/vzmetenje.js)
  const scit = (triON, P, D, ro, C, r, h, col, hash, M) => {
    const d0 = Math.hypot(...D), d = D.map(v => v / d0), l = Math.hypot(d[0], d[2]) || 1, U = [-d[2] / l, 0, d[0] / l], V = [-d[1] * U[2], d[2] * U[0] - d[0] * U[2], d[1] * U[0]], z = low(), inn = P.map((v, i) => v - d[i] * 3), a0 = hash(1) * TAU;
    const at = (u, v, w) => [0, 1, 2].map(i => P[i] + U[i] * u + V[i] * v + d[i] * w - (i === 1 ? 0.12 * Math.hypot(u, v) : 0));
    const nr = (p, m) => { const x = (p[0] - C[0]) / r + d[0] * 0.5, y = (p[1] - C[1]) / h + d[1] * 0.5 + 0.35, q = (p[2] - C[2]) / r + d[2] * 0.5, k = m / (Math.hypot(x, y, q) || 1); return [x * k, -Math.max(y * k, 4.5), q * k]; };
    const hue = (p, e) => { const t = clamp((p[1] - C[1]) / h * 0.5 + 0.5, 0, 1); return [0, 1, 2].map(i => col[i] * lerp(0.46, [1.2, 1.15, 1.04][i], t) * e); };
    const mid = at(0, 0, ro * 0.12), rim = []; for (let i = 0; i < M; i++) { const a = a0 + (i + 0.6 * (hash(10 + i) - 0.5)) / M * TAU, o = ro * (i & 1 ? 0.56 + 0.28 * hash(20 + i) : 0.94 + 0.42 * hash(20 + i)); rim.push(at(Math.cos(a) * o, Math.sin(a) * o, -o * (0.16 + 0.32 * hash(30 + i)))); }
    const nm = nr(mid, z ? 200 : 88), cm = hue(mid, 1.05), nq = rim.map(p => nr(p, z ? 160 : 70)), cq = rim.map((p, i) => hue(p, 0.82 + 0.32 * hash(40 + i)));
    for (let i = 0; i < M; i++) { const k = (i + 1) % M; triON(mid, rim[i], rim[k], nm, nq[i], nq[k], inn, cm, cq[i], cq[k]); } };
  const ZEL = [0.17, 0.226, 0.108];   // (the green of Koror's shore bush in the sun: docs/proge/koror.md, the eleventh round's measures)
  // a low plant of the verge: two or three small shields of leaves leaning apart (until the twelfth round broad single leaves, a star of light green)
  const lowBush = (g, x, y, z, w, h, col, R) => { const rot = R() * TAU, ix = Math.round(x * 7), iz = Math.round(z * 7), k0 = API.rpHash(ix, iz), c = col.map((v, i) => lerp(v, ZEL[i], 0.75) * (0.86 + 0.34 * k0)), n = low() ? 2 : 3, C = [x, y, z], r = w * 1.05, H = h * 1.15;
    for (let k = 0; k < n; k++) { const f = (q) => API.rpHash(ix + 7 * k + q, iz - 3 * q + k), a = rot + k / n * TAU + (f(2) - 0.5), ca = Math.cos(a), sa = Math.sin(a), o = w * (0.3 + 0.2 * f(3)); scit((...t) => g.triON(...t), [x + ca * o, y + H * (0.42 + 0.34 * f(4)), z + sa * o], [ca * 0.7, 0.75, sa * 0.7], w * (0.62 + 0.3 * f(5)), C, r, H, c, f, 5); } };
  // the verge's own bushes (js/world-realizem8.js) and the yards' (yard), which come as smooth lumps of twenty faces: shields of leaves round a dark heart and a few young leaves standing
  // out (the twelfth round: until then broad single leaves like shingles, of a green far from the forest's), on NIZKA the lump itself, its corners drawn in and out, under the leaves of
  // listi; the same places and sizes, no draw of chance
  const leafBush = (triO, triON, F) => {
    const C = F[0][4], [cx, cy, cz] = C; let r = 0, h = 0; for (const f of F) for (let q = 0; q < 3; q++) { r = Math.max(r, Math.hypot(f[q][0] - cx, f[q][2] - cz)); h = Math.max(h, f[q][1] - cy); }
    const ix = Math.round(cx * 7), iz = Math.round(cz * 7), k0 = API.rpHash(ix, iz), col = F[0][3].map((v, i) => lerp(v, ZEL[i], 0.8) * (0.84 + 0.34 * k0)), foot = cy - h * 0.6;
    if (low()) {
      const P = (p) => { const a = [(p[0] - cx) / r, (p[1] - cy) / h, (p[2] - cz) / r], k = 0.7 + 0.62 * API.rpHash(ix + Math.round(a[0] * 40) + 3 * Math.round(a[1] * 40), iz + Math.round(a[2] * 40)); return [cx + a[0] * r * k, cy + a[1] * h * k, cz + a[2] * r * k]; };
      const nr = (p) => { const x = (p[0] - cx) / r, y = (p[1] - cy) / h + 0.3, z = (p[2] - cz) / r, k = 100 / (Math.hypot(x, y, z) || 1); return [x * k, -Math.max(y * k, 4.5), z * k]; }, hue = (p) => { const t = clamp((p[1] - cy) / h * 0.5 + 0.5, 0, 1); return col.map((v, i) => v * lerp(0.5, [1.2, 1.15, 1.06][i], t)); };
      for (const f of F) { if (Math.max(f[0][1], f[1][1], f[2][1]) < foot) continue; const t = [P(f[0]), P(f[1]), P(f[2])]; triON(...t, ...t.map(nr), C, ...t.map(hue)); } return; }
    { const q = [0, 1, 2, 3].map(k => { const a = (k + 0.4 * API.rpHash(ix + k, iz + 31)) / 4 * TAU, e = 0.58 + 0.2 * API.rpHash(ix + k, iz + 37); return [cx + Math.cos(a) * r * e, cy - h * 0.1, cz + Math.sin(a) * r * e]; }), T = [cx, cy + h * 0.6, cz], B = [cx, cy - h * 0.8, cz], dk = col.map(v => v * 0.34), nr = (p) => { const x = (p[0] - cx) / r, y = (p[1] - cy) / h + 0.3, z = (p[2] - cz) / r, k = 86 / (Math.hypot(x, y, z) || 1); return [x * k, -Math.max(y * k, 4.5), z * k]; };
      for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4]; triON(T, a, b, nr(T), nr(a), nr(b), C, dk, dk, dk); triON(B, a, b, nr(B), nr(a), nr(b), C, dk, dk, dk); } }
    for (let k = 0; k < 8; k++) { const f = (q) => API.rpHash(ix + 7 * k + q, iz + k - 5 * q), u = 1 - (k + 0.35) / 8 * 1.12, a = k * 2.39996 + k0 * 6 + 0.7 * (f(2) - 0.5), s = Math.sqrt(Math.max(0, 1 - u * u)), c = Math.cos(a) * s, d = Math.sin(a) * s, e = 0.56 + 0.34 * f(3), v = 0.8 + 0.36 * f(4);
      scit(triON, [cx + c * r * e, cy + (u * 0.8 - 0.1) * h * (0.5 + 0.55 * e), cz + d * r * e], [c * 0.85, 0.34 + 0.6 * Math.max(u, 0), d * 0.85], r * (0.44 + 0.24 * f(5)), C, r, h, [col[0] * v * (0.92 + 0.2 * f(6)), col[1] * v, col[2] * v], f, 5); }
    for (let k = 0; k < 7; k++) {   // (the way along a leaf and across it in its normal's length, for its cut: materials)
      const q = API.rpHash(ix + 7 * k, iz + k), p = API.rpHash(iz + 3 * k, ix - 5 * k), u = 0.95 - k / 7 * 0.8, a = k * 2.39996 + k0 * 9, s = Math.sqrt(1 - u * u), c = Math.cos(a), d = Math.sin(a), T0 = (q - 0.5) * 0.9, nx = c - d * T0, nz = d + c * T0, l = r * (0.34 + 0.24 * p), w = l * 0.3, X = cx + c * s * r * 0.74, Y = cy + u * h * 0.74, Z = cz + d * s * r * 0.74, v = 0.95 + 0.4 * q;
      const lt = col.map(e => e * v), dk = lt.map(e => e * 0.6), tp = [lt[0] * 1.28, lt[1] * 1.18, lt[2] * 1.1], n = (t, o) => [c * (100 + 40 * t), -200 - 50 * o, d * (100 + 40 * t)], at = (t, y, o) => [X + nx * l * t - nz * o, Y + y * l, Z + nz * l * t + nx * o], a0 = at(-0.1, 0, 0), a1 = at(0.45, 0.4, w), a2 = at(0.45, 0.4, -w), a3 = at(1, 0.3, 0), un = [X, Y - 2, Z];
      triON(a0, a1, a2, n(0, 0), n(0.5, 1), n(0.5, -1), un, dk, lt, lt); triON(a1, a3, a2, n(0.5, 1), n(1, 0), n(0.5, -1), un, lt, tp, lt); }
  };
  const isRim = (c, r) => Math.abs(r[0] - c[0] * 0.9 - 0.05) + Math.abs(r[1] - c[1] * 0.9 - 0.07) + Math.abs(r[2] - c[2] * 0.9 - 0.03) < 1e-6;
  // their pebbles (lumps of the same twenty faces, under 0.62 m) lay in the grass in heaps of even brown balls: a part of them left out, the others smaller, sunk in and of the ground's own colour
  const drobir = (F) => { const c = F[0][4]; let r = 0; for (const f of F) for (let q = 0; q < 3; q++) r = Math.max(r, Math.hypot(f[q][0] - c[0], f[q][2] - c[2])); if (r > 0.62) return;
    const h = API.rpHash(Math.round(c[0] * 9), Math.round(c[2] * 9)); if (h < 0.5) { F.length = 0; return; } const k = (0.45 + 0.4 * h) * Math.min(1, 0.35 / r), t = API.plGCol(c[0], c[2]);
    for (const f of F) { for (let q = 0; q < 3; q++) f[q] = [c[0] + (f[q][0] - c[0]) * k, c[1] + (f[q][1] - c[1]) * k - r * 0.25, c[2] + (f[q][2] - c[2]) * k]; f[3] = f[3].map((v, i) => lerp(v, t[i] * API.pkGMean * 0.9, 0.5)); } };
  const softly = (build) => function (k) {
    const seen = new Set(), B = new Map(), Ch = API.Chunks, S0 = k.scen;
    const soft = (g) => { if (seen.has(g)) return g; seen.add(g); const triO = g.triO, triO1 = (...f) => triO.apply(g, f), triON1 = (...f) => g.triON(...f); let F = [];
      g.izlij = () => { const G = F; F = []; for (const f of G) triO.apply(g, f); };
      // (the verge's clumps of grass, js/world-realizem8.js, one green cone of five sides each: a spray of blades in the same place, as high and as broad)
      let sto = null; const stozec = (a, b, col, inn) => { if (inn === sto) return true; const w = Math.hypot(a[0] - b[0], a[2] - b[2]), h = b[1] - a[1];
        if (!(col[1] > col[0] * 1.15 && col[1] > col[2] * 1.3 && w > 0.3 && w < 0.75 && h > 0.7 && h < 1.7 && Math.abs(inn[0] - b[0]) + Math.abs(inn[2] - b[2]) < 1e-6 && Math.abs(inn[1] - a[1] - h * 0.3) < 1e-6)) return false;
        sto = inn; sop(g, b[0], a[1] + 0.05, b[2], w, h, col); return true; };
      const triN = g.triON; g.triON = function (a, b, c, na, nb, nc, inn, ca, cb, cc, ...uv) { if (inn && ca && cb !== ca && cc === ca && stozec(a, b, ca, inn)) return; return triN.call(this, a, b, c, na, nb, nc, inn, ca, cb, cc, ...uv); };
      g.triO = function (a, b, c, col, inn, cb, cc, ...uv) {
        if (inn && cb && cc === col && cb !== col && stozec(a, b, col, inn)) return;
        if (!cb && inn && !uv.length) {   // (a lump of twenty faces round one middle: green, a bush; else as it is)
          if (F.length && F[0][4] !== inn) g.izlij();
          F.push([a, b, c, col, inn]); if (F.length < 20) return;
          const lump = F.every(f => f[3][1] > f[3][0] * 1.12 && f[3][1] > f[3][2] * 1.2); if (lump) { const G = F; F = []; leafBush(triO1, triON1, G); } else { if (F.every(f => f[4] === F[0][4])) drobir(F); g.izlij(); }
          return; }
        if (!(cb && cb === cc && isRim(col, cb))) return triO.call(this, a, b, c, col, inn, cb, cc, ...uv);
        const key = Math.floor(a[0] / 600) + ',' + Math.floor(a[2] / 600); let q = B.get(key); if (!q) B.set(key, q = { P: [], C: [] });
        const green = col[1] > col[0] * 1.02, t = API.plGCol(a[0], a[2]), w = col.map((v, i) => lerp(v, t[i] * API.pkGMean, green ? 0.6 : 0.3));   // (towards the ground's own colour: no pale nor dark spots of another green)
        const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) >= 0, V = up ? [a, b, c] : [a, c, b];
        for (const v of V) { q.P.push(v[0], v[1], v[2]); q.C.push(...w, v === a ? (green ? 0.34 : 0.5) : 0); } };
      return g; };
    API.Chunks = class extends Ch { get(x, z) { return soft(super.get(x, z)); } };
    k.scen = { __proto__: S0, get: (x, z) => soft(S0.get(x, z)) };
    const BT = API.chaseBt || {}, bu = BT.bush, sn = BT.snop; BT.bush = lowBush; BT.snop = blades;
    try { build.call(this, k); } finally { API.Chunks = Ch; k.scen = S0; BT.bush = bu; BT.snop = sn; for (const g of seen) { g.izlij(); delete g.triO; delete g.triON; delete g.izlij; } }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    for (const q of B.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(q.C, 4)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.name = 'rob-mehko'; m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); k.root.add(m); }
    k.out.robKoror = { mreze: B.size };
  };
  const pre1 = L.pre;
  L.pre = function (k) { if (pre1) pre1.call(this, k); const all = L.extra, one = softly(all); L.extra = function (e) { L.extra = all; return one.call(this, e); }; };

  /* ---- the materials from close by (above NIZKA; all in the shaders of the scenery and of the verges, no picture, no draw call more) ---- */
  // Which surface a face is stands in the length of its normal, which the light does not see (it takes the normal's direction only):
  // 2-2.9 a tin roof (the decimals: how rusty), 3-3.9 a painted wall (the decimals: the height over the floor, -10 to 10 m), 4.2 stone, 4.6 concrete, 5 a mown lawn, 7.6 a bank of dumped stones,
  // 40 a block of rock by the road (far above the others: its normals are rounded, so between the corners the length falls).
  // Palau 2012, the census: houses of concrete blocks or on concrete foundations under metal roofs (docs/proge/koror.md, »Peti krog«)
  const FP = L.stavbe5 = [];   // (the footprints of the halls and of the park's houses: { x, z, L, W, ang, y0, y1 }, js/world-koror.js and js/world-realizem15-koror.js)
  L.snov = (g, n, len) => { for (let i = Math.max(0, g.N.length - n * 9); i < g.N.length; i++) g.N[i] *= len; };   // (the last n triangles of g)
  // (where the camera is: three.js r128 does not give a Lambert material its cameraPosition, which stays zero; the view's matrix it does)
  const K5 = ['vec3 k5C() { return - vec3( dot( viewMatrix[ 0 ].xyz, viewMatrix[ 3 ].xyz ), dot( viewMatrix[ 1 ].xyz, viewMatrix[ 3 ].xyz ), dot( viewMatrix[ 2 ].xyz, viewMatrix[ 3 ].xyz ) ); }',
    'float k5H( vec2 p ) { return fract( sin( dot( mod( p, 289.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }',
    'float k5N( vec2 p ) { vec2 i = floor( p ), f = p - i; f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( k5H( i ), k5H( i + vec2( 1.0, 0.0 ) ), f.x ), mix( k5H( i + vec2( 0.0, 1.0 ) ), k5H( i + 1.0 ), f.x ), f.y ); }',
    // (stones lying close together: how far it is to the gap, the stone's number, how much its side here faces the sun, look.sunOff of the track)
    'vec3 k5B( vec2 p ) { vec2 i = floor( p ), f = p - i, w = vec2( 0.0 ); float d = 8.0, e = 8.0, s = 0.0; for ( int a = -1; a < 2; a ++ ) for ( int b = -1; b < 2; b ++ ) { vec2 g = vec2( float( a ), float( b ) ), r = g + 0.12 + 0.76 * vec2( k5H( i + g ), k5H( i + g + 37.0 ) ) - f; float q = dot( r, r ) - 0.34 * k5H( i + g + 13.0 ); if ( q < d ) { e = d; d = q; w = r; s = k5H( i + g + 71.0 ); } else if ( q < e ) e = q; } return vec3( sqrt( e + 0.34 ) - sqrt( d + 0.34 ), s, dot( w, vec2( 0.78, 0.62 ) ) ); }',
    // the grass: blades and tufts from close by, dry and lush patches, worn spots of sandy earth; its mean stays the colour given
    'vec3 k5G( vec3 c, vec2 p, float d ) { float a = k5N( p * 7.0 ), b = k5N( p * vec2( 2.1, 2.4 ) + 7.0 ), t = k5N( p * 0.62 + 3.0 ), w = k5N( p * 0.17 + 11.0 ), n = 1.0 - smoothstep( 32.0, 100.0, d );',
    '  c *= ( 1.0 + n * 0.46 * ( a - 0.5 ) + 0.42 * ( b - 0.5 ) * ( 0.4 + 0.6 * n ) ) * mix( vec3( 0.8, 0.88, 0.86 ), vec3( 1.2, 1.1, 1.06 ), k5N( p * 0.045 + 2.0 ) );',
    '  c = mix( c, dot( c, vec3( 0.3, 0.55, 0.15 ) ) * vec3( 1.2, 1.12, 0.66 ), 0.5 * smoothstep( 0.45, 0.8, 0.5 * t + 0.3 * w + 0.2 * b ) );',
    '  c = mix( c, c * vec3( 0.56, 0.78, 0.5 ), 0.55 * smoothstep( 0.44, 0.8, 0.45 * k5N( p * 0.31 + 23.0 ) + 0.3 * b + 0.25 * a ) );',
    '  return mix( c, vec3( 0.43, 0.37, 0.26 ) * ( 0.8 + 0.4 * a ), 0.7 * smoothstep( 0.7, 0.8, 0.55 * k5N( p * 0.5 + 41.0 ) + 0.3 * k5N( p * 1.7 + 5.0 ) + 0.15 * a ) ); }',
    // the bare yards of sand and coral gravel round the houses: trodden paler ways, damp and dirty patches, and grass coming in from the sides in tufts
    'vec3 k5S( vec3 c, vec2 p, float d ) { float a = k5N( p * 5.0 ), b = k5N( p * 1.3 + 13.0 ), e = k5N( p * 0.32 + 31.0 ), w = k5N( p * 0.11 + 5.0 ), r = abs( k5N( p * 0.075 + 0.35 * e ) - 0.5 );',
    '  c *= ( 0.72 + 0.26 * b + 0.2 * a ) * ( 1.0 + ( 1.0 - smoothstep( 26.0, 80.0, d ) ) * ( 0.36 * ( k5N( p * 9.0 + 3.0 ) - 0.5 ) + 0.34 * smoothstep( 0.7, 0.84, k5N( p * 4.3 + 51.0 ) ) - 0.05 ) ); c = mix( c, c * vec3( 0.68, 0.64, 0.56 ), 0.75 * smoothstep( 0.45, 0.75, 0.6 * e + 0.4 * b ) ); c = mix( c, c * 1.22, 0.7 * ( 1.0 - smoothstep( 0.02, 0.09, r ) ) );',
    '  return mix( c, k5G( vec3( 0.23, 0.32, 0.13 ), p, d ), 0.92 * smoothstep( 0.5, 0.6, 0.45 * w + 0.35 * e + 0.2 * b + 0.12 * ( a - 0.5 ) + 0.1 * smoothstep( 0.05, 0.2, r ) - 0.06 ) ); }',
    // the ground at a place, the same on the verge and beyond it: grass where its own colour is green, sand where it is brown, and between them the one
    // running into the other in tufts and tongues (it was cut along the terrain's triangles); neither: only a little grain. The grass keeps the brightness of the grass beside it
    // (K5M: the ground picture's mean): mixed with the pale gravel's it stood there as a band of neon green; where it ends its tufts are a little darker (the eleventh round)
    'vec3 k5Z( vec3 c, vec2 p, float d ) { float q = c.g / max( c.r, 0.01 ), l = dot( c, vec3( 0.3, 0.55, 0.15 ) ), s = smoothstep( -0.035, 0.035, q - 1.035 + 0.34 * ( 0.55 * k5N( p * 0.45 + 19.0 ) + 0.3 * k5N( p * 1.7 + 5.0 ) + 0.15 * k5N( p * 6.0 ) - 0.5 ) ); vec3 g = c, b = c;',
    '  if ( s > 0.002 ) g = k5G( mix( l * vec3( 0.92, 1.15, 0.52 ), c, smoothstep( 1.03, 1.14, q ) ) * mix( min( 1.0, 0.4 * K5M / max( l, 0.01 ) ), 1.0, smoothstep( 1.17, 1.24, q ) ), p, d );',
    '  if ( s < 0.998 ) b = c.r > c.b * 1.12 ? k5S( mix( c, l * vec3( 1.08, 1.0, 0.82 ), smoothstep( 0.97, 1.05, q ) ), p, d ) : c * ( 0.84 + 0.32 * k5N( p * 6.0 ) );',
    '  return mix( b, g, s ) * ( 1.0 - 0.9 * s * ( 1.0 - s ) * ( 1.0 - smoothstep( 40.0, 120.0, d ) ) ); }',
    // the same noise in space (on a steep bank a pattern laid out in plan runs into long streaks down the fall)
    'float k5D( vec3 p ) { float i = floor( p.z ), f = p.z - i; f = f * f * ( 3.0 - 2.0 * f ); return mix( k5N( p.xy + i * vec2( 37.0, 17.0 ) ), k5N( p.xy + ( i + 1.0 ) * vec2( 37.0, 17.0 ) ), f ); }',
    // the slopes under the forest (q: how steep, 0–1): the grass thinner, and between the ferns the bare reddish-brown soil of the island's weathered breccia, with its lumps, darker hollows and little ledges washed out across the fall
    'vec3 k5L( vec3 c, vec2 p, float h, float q, float d ) { vec3 u = vec3( p, h ); float a = k5D( u * 5.0 ), b = k5D( u * 1.5 + 17.0 ), e = k5D( u * vec3( 0.4, 0.4, 0.5 ) + 29.0 ), w = k5N( p * 0.13 + 7.0 ), n = 1.0 - smoothstep( 40.0, 130.0, d ), f = k5D( u * vec3( 13.0, 13.0, 9.0 ) + 9.0 ), t = abs( fract( h * 0.55 + 1.6 * e ) - 0.5 );',
    '  vec3 g = c * ( 0.74 + 0.34 * b + n * ( 0.34 * ( a - 0.5 ) + 0.3 * ( f - 0.5 ) ) + 0.24 * w ); g = mix( g, g * vec3( 0.5, 0.68, 0.46 ), 0.6 * smoothstep( 0.42, 0.72, 0.6 * e + 0.4 * b ) );',
    '  vec3 l = mix( vec3( 0.24, 0.17, 0.105 ), vec3( 0.335, 0.235, 0.15 ), w ) * ( 0.6 + 0.5 * a + 0.4 * n * ( f - 0.5 ) ); l = mix( l, vec3( 0.27, 0.25, 0.2 ) * ( 0.7 + 0.6 * f ), 0.8 * smoothstep( 0.62, 0.72, b ) ) * ( 0.8 + 0.2 * smoothstep( 0.0, 0.3, t * 2.0 ) );',
    '  return mix( c, mix( g, l, 0.82 * smoothstep( 0.5, 0.62, 0.42 * e + 0.3 * b + 0.18 * w + 0.16 * a - 0.05 + 0.1 * t ) ), q ); }',
    // the water's edge (h: above the sea): broken coral and pale sand where the waves reach, dark where it is wet; the grass begins above it, ragged
    // (in stretches, the eleventh round: here a wider strip of sand, there dark weathered stones, there the grass down to the water; it was one even pale line round every shore)
    'vec3 k5J( vec2 p ) { vec2 i = floor( p ), f = p - i; float z = 0.0, s = 0.0, l = 0.0; for ( int a = -1; a < 2; a ++ ) for ( int b = -1; b < 2; b ++ ) { vec2 g = vec2( float( a ), float( b ) ), c = i + g, o = f - g - 0.15 - 0.7 * vec2( k5H( c ), k5H( c + 37.0 ) ); float R = 0.42 + 0.3 * k5H( c + 13.0 ), t = k5H( c + 5.0 ) * 6.2832, h = k5H( c + 71.0 );',
    '  vec2 r = vec2( cos( t ) * o.x + sin( t ) * o.y, 1.3 * ( cos( t ) * o.y - sin( t ) * o.x ) ); float e = mix( max( abs( r.x ), max( abs( 0.5 * r.x + 0.87 * r.y ), abs( 0.5 * r.x - 0.87 * r.y ) ) ), length( r ), 0.5 ) / R, y = R * ( 1.0 - e * e * e ) + 0.25 * h; if ( e < 1.0 && y > z ) { z = y; s = h; l = dot( o, vec2( 0.78, 0.62 ) ) / R * e; } } return vec3( z, s, l ); }',
    'vec3 k5W( vec3 c, vec2 p, float h ) { if ( h > 1.0 ) return c; float a = k5N( p * 5.0 + 3.0 ), v = h + 0.8 * ( k5N( p * 0.12 + 4.0 ) - 0.42 ), u = v + 0.5 * ( k5N( p * 0.9 + 8.0 ) - 0.5 ) + 0.16 * ( a - 0.5 ), t = k5N( p * 0.21 + 15.0 ), w = mix( 0.5, 1.0, smoothstep( 0.1, 0.24, c.g ) );',
    '  c = mix( c, mix( vec3( 0.57, 0.52, 0.41 ), vec3( 0.27, 0.235, 0.18 ), smoothstep( 0.44, 0.6, t ) ) * ( 0.66 + 0.4 * a + 0.24 * k5N( p * 13.0 ) ) * w, 0.94 * ( 1.0 - smoothstep( 0.34, 0.5, u ) ) );',
    '  if ( t > 0.34 ) { vec3 q = k5J( p * 1.7 ); float s = smoothstep( 0.0, 0.07, q.x ) * step( 0.49, t + 0.3 * ( q.y - 0.5 ) ) * step( v, 0.42 + 0.34 * ( fract( q.y * 7.0 ) - 0.5 ) ); c = mix( c, vec3( 0.38, 0.35, 0.29 ) * ( 0.62 + 0.52 * q.y ) * ( 1.0 + 0.6 * q.z ) * mix( 0.45, 1.0, smoothstep( 0.0, 0.22, q.x ) ) * ( 0.8 + 0.4 * a ) * w, s ); }',
    '  return c * mix( vec3( 0.52, 0.5, 0.46 ), vec3( 1.0 ), smoothstep( 0.03, 0.2, h + 0.1 * ( a - 0.5 ) ) ); }'].join('\n');
  // NIZKA: the same edge between grass and gravel, only in the pixels where the two meet (there it was a soft blur some ten metres wide), and the ground picture's own grain (t) over
  // both of them; v is the ground's colour without the picture (on the verge as well: measured by the pixel itself the grain went, and the grass there lay as smooth as paint)
  const K6 = 'vec3 k6Z( vec3 c, vec2 p, vec3 v ) { float q = c.g / max( c.r, 0.01 ); if ( q > 1.235 || c.r < c.b * 1.12 ) return c; float l = dot( c, vec3( 0.3, 0.55, 0.15 ) ), m = max( dot( v, vec3( 0.3, 0.55, 0.15 ) ), 0.01 ), t = l / ( m * K5M ) - 1.0, a = k5N( p * 6.0 ), b = k5N( p * 1.7 + 5.0 ), w = smoothstep( 1.17, 1.235, q );' +
    ' float s = smoothstep( -0.035, 0.035, q - 1.035 + 0.34 * ( 0.55 * k5N( p * 0.45 + 19.0 ) + 0.3 * b + 0.15 * a - 0.5 ) + 0.12 * t ); s = max( s, 0.92 * smoothstep( 0.5, 0.56, 0.32 * sin( p.x * 0.31 + 1.7 * sin( p.y * 0.23 ) ) + 0.32 * sin( p.y * 0.27 + 1.9 * sin( p.x * 0.19 ) ) + 0.3 * ( b - 0.5 ) + 0.16 * ( a - 0.5 ) + 0.25 * t ) );' +
    ' vec3 g = mix( l * min( 1.0, 0.41 / m ) * vec3( 0.92, 1.15, 0.52 ) * ( 0.82 + 0.2 * a + 0.16 * b ), c, w ); c = mix( c, l * vec3( 1.08, 1.0, 0.82 ), smoothstep( 0.97, 1.05, q ) ) * ( 0.76 + 0.17 * a + 0.17 * b ); return mix( c, g, s ) * ( 1.0 - 0.8 * s * ( 1.0 - s ) ); }';
  // a leaf (t along it, o across it, i its number) cut into leaflets that sweep towards its tip, each of its own shade; x < 0: between two of them
  const K7 = 'vec2 k7F( float t, float o, float i ) { float e = abs( o ) / max( min( t * 2.0, 2.0 - 2.0 * t ), 0.05 ), q = t * 6.0 - e * 1.3 + ( o > 0.0 ? 0.5 : 0.0 ) + i * 0.37, f = abs( fract( q ) - 0.5 ) * 2.0, w = 1.04 - 0.8 * e * e;' +
    ' return vec2( e < 0.14 ? 1.0 : w - f, ( 0.74 + 0.5 * k5H( vec2( floor( q ), i + step( 0.0, o ) ) ) ) * ( 1.0 - 0.3 * f * e ) * ( 1.0 + 0.2 * ( 1.0 - smoothstep( 0.05, 0.14, e ) ) ) ); }' +
    // the heart of a crown or a bush (seen from above it is most of it): four layers of such leaves lying over each other, a leaf in each cell turned its own way, the upper ones lighter, dark between them
    ' vec3 k7C( vec3 c, vec3 p, float s, float r ) { vec2 u = ( p.xz + p.y * vec2( 0.8, 0.55 ) ) * s; float m = 0.5; for ( int i = 0; i < 4; i ++ ) { float j = float( i ), a = j * 0.9; vec2 q = mat2( cos( a ), sin( a ), - sin( a ), cos( a ) ) * u + j * 7.3, k = floor( q ), f = q - k - 0.5;' +
    ' float h = k5H( k + j * 31.0 ), b = h * 6.2832, t = dot( f, vec2( cos( b ), sin( b ) ) ) / 0.96 + 0.5, o = dot( f, vec2( - sin( b ), cos( b ) ) ) / 0.27; if ( fract( h * 57.3 ) < r && t > 0.0 && t < 1.0 && abs( o ) < min( t * 2.0, 2.0 - 2.0 * t ) ) { vec2 g = k7F( t, o, h * 40.0 ); if ( g.x > 0.0 ) m = g.y * ( 0.95 + 0.26 * j ) * ( 0.75 + 0.5 * t ); } }' +
    ' return c * m * vec3( 1.0 + 0.12 * m, 1.0, 1.0 ); }' +
    // a shrub's leaves (p: the place on its spray, a leaf to 1): plain broad ones, four layers of them, the upper ones lighter; how light the leaf is, 0 between them
    ' float k7K( vec3 c ) { float l = dot( c, vec3( 0.299, 0.587, 0.114 ) ) + 0.002; l *= l; l *= l; return 1.14 * sqrt( sqrt( ( l + 0.0001 ) / ( l + 0.00177 ) ) ); }' +
    ' float k7G( vec2 p, float r ) { float m = 0.0; for ( int i = 0; i < 4; i ++ ) { float j = float( i ), a = j * 0.9; vec2 q = mat2( cos( a ), sin( a ), - sin( a ), cos( a ) ) * p * ( 1.3 - 0.17 * j ) + j * 7.3, k = floor( q ), f = q - k - 0.5;' +
    ' float h = k5H( k + j * 31.0 ), b = h * 6.2832, t = dot( f, vec2( cos( b ), sin( b ) ) ) * 1.04 + 0.5, o = abs( dot( f, vec2( - sin( b ), cos( b ) ) ) ) * 3.3, w = 4.0 * t * ( 1.0 - t );' +
    ' if ( fract( h * 57.3 ) < r * ( 1.0 - 0.1 * j ) && t > 0.0 && t < 1.0 && o < w ) m = ( 0.6 + 0.2 * j ) * ( 0.78 + 0.44 * fract( h * 91.7 ) ) * ( 0.84 + 0.3 * t ) * ( o < 0.09 ? 1.18 : 1.0 - 0.3 * o * o / ( w * w ) ); } return m; }';
  // a palm's frond (feather, above: t along it, o across it, i its number): some thirty narrow leaflets a side swept towards its tip, the bare stalk at its foot, the pale midrib; n 0: far off, no gaps, only narrower
  const K8 = 'vec2 k7P( float t, float o, float i, float n ) { float e = abs( o ), q = t * 24.0 - e * 2.6 + ( o > 0.0 ? 0.5 : 0.0 ) + i * 0.37, f = mix( 0.42, abs( fract( q ) - 0.5 ) * 2.0, n ), h = k5H( vec2( floor( q ), i + step( 0.0, o ) ) );' +
    ' return vec2( e < 0.05 ? 1.0 : t < 0.09 ? -1.0 : 1.02 - 0.62 * e * ( 0.8 + 0.4 * h ) - f, e < 0.05 ? 1.45 : mix( 0.95, 0.68 + 0.55 * h, n ) * ( 1.0 - 0.25 * n * f ) ); }';
  const wrap = (m, id, vs, fs, vd, fd) => { const build = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) { if (build) build.call(this, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + vd).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (id === 's' ? 'if ( dot( normal, normal ) > 5600.0 ) objectNormal.y = abs( objectNormal.y );' : '')).replace('#include <project_vertex>', vs + '\n#include <project_vertex>');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + fd + '\nconst float K5M = ' + API.pkGMean.toFixed(3) + ';\n' + K5 + '\n' + (id === 'c' || id === 'g' ? K6 : K7 + '\n' + K8)).replace(...(id === 'm' ? ['#include <alphamap_fragment>', fs + '\n#include <alphamap_fragment>'] : ['#include <color_fragment>', '#include <color_fragment>\n' + fs]));
      // (the dark between leaves is made after the light: js/render-svetloba.js lifts every dark colour to FLOOR, leaves and gaps alike; the sun's part squared, for it is added there as light)
      if (id === 'l') sh.fragmentShader = sh.fragmentShader.replace('* getShadowMask();', '* mix( getShadowMask(), 1.0, k7V.z < - 150.0 ? 0.6 : 0.0 );');
      if (id === 'l' || id === 's') sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', 'reflectedLight.directDiffuse *= k7D * k7D; reflectedLight.indirectDiffuse *= k7D' + (id === 'l' ? ' * k7U' : '') + ';\n#include <aomap_fragment>'); };   // (m: after the asphalt's own tone, which would tint the grass as well)
    m.customProgramCacheKey = function () { return key.call(this) + '|k5' + id; }; m.extensions = Object.assign({}, m.extensions, { derivatives: true }); m.needsUpdate = true; };
  const TRAVA = 'float d = length( vec3( k5Q.x, k5C().y - 11.0, k5Q.y ) - k5C() );';
  // the verges: a mown strip by the road, from ~2 to 5 m off the asphalt with a ragged edge over into the ground's own colour (k5T, exactly the terrain's where the
  // verge sinks into it). fine (above NIZKA): grass instead of an even green, sandy grit and crumbs along the asphalt's edge with the grass growing over it
  function bankine(k, fine) {
    const T = API.T, grit = API.vrGritTex(), G = new Set(), M = API.pkGMean; let nv = 0;
    k.root.traverse((o) => { const m = o.material; if (!o.isMesh || !m || !m.isMeshLambertMaterial || m.map !== grit || !m.vertexColors || !o.geometry.attributes.color) return;
      if (m.transparent) return; const p = o.geometry.attributes.position, N = o.geometry.attributes.normal, e = new Float32Array(p.count * 4);
      // (the metres off the asphalt first: vrNear answers with one shared object, and the ground's colour asks it again for other places)
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = vrNear(x, z), w = q.i < 0 ? 9 : clamp(Math.abs(q.lat) - T.w, 0, 12), t = API.plGCol(x, z); e[i * 4] = t[0] * M; e[i * 4 + 1] = t[1] * M; e[i * 4 + 2] = t[2] * M; e[i * 4 + 3] = w; }
      // (the narrow lip where the verge dips under the ground is lit as the level ground beside it: else a dark thread along the whole road)
      for (let i = 0; i < p.count; i++) { const a = N.getX(i) * 0.25, b = N.getY(i) * 0.25 + 0.75, c = N.getZ(i) * 0.25, l = Math.hypot(a, b, c) || 1; N.setXYZ(i, a / l, b / l, c / l); } N.needsUpdate = true;
      o.geometry.setAttribute('k5E', new THREE.BufferAttribute(e, 4)); nv += p.count; G.add(m); });
    const rob = (fine ? 'c = mix( c, k5T.rgb,' : 'float z = clamp( 1.15 * c.g / max( vColor.g, 0.02 ), 0.6, 1.3 ); c = mix( c, k5T.rgb * z,') + ' max( smoothstep( 1.1, 3.9, k5T.w + 3.4 * ( 0.6 * k5N( p * 0.42 + 2.0 ) + 0.4 * k5N( p * 1.7 ) - 0.5 ) ), smoothstep( 3.6, 4.8, k5T.w ) ) );';
    for (const m of G) wrap(m, fine ? 'b' : 'c', 'k5Q = ( modelMatrix * vec4( transformed, 1.0 ) ).xz; k5T = k5E;', '{ vec2 p = k5Q; vec3 c = diffuseColor.rgb; ' + (fine ? [TRAVA + ' float a = k5N( p * 6.0 ), b = k5N( p * 1.4 + 17.0 ); ' + rob,
      '  c = k5Z( c, p, d );',
      '  c = mix( c, vec3( 0.47, 0.42, 0.33 ) * ( 0.6 + 0.6 * a ), 0.85 * ( 1.0 - smoothstep( 0.45, 1.1, k5T.w + 1.5 * ( b - 0.5 ) + 0.7 * ( a - 0.5 ) ) ) );'].join('\n') : rob + ' c = k6Z( c, p, c / ( K5M * z ) );') +
      '  diffuseColor.rgb = c; }', 'attribute vec4 k5E;\nvarying vec4 k5T;\nvarying vec2 k5Q;', 'varying vec4 k5T;\nvarying vec2 k5Q;');
    if (!fine) wrap(k.tMat, 'g', 'k5Q = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;', 'diffuseColor.rgb = k6Z( diffuseColor.rgb, k5Q, vColor );', 'varying vec2 k5Q;', 'varying vec2 k5Q;');
    return nv;
  }
  // the side roads of the map (World.cesta.stranske's strips, rows of five points across): a driveway of crushed coral as the cars leave it, two pale wheel tracks, grass
  // and dirt between them, the grass growing in over both edges; a street of asphalt only gets a ragged edge. k5E: the ground's colour, the metres off the middle; k5F:
  // how steep the ground is (as the terrain's own), the half width, the metres from the mouth and those left to the end. On NIZKA only the colours run over into the ground
  function dovozi(k, fine) {
    const M = API.pkGMean, G = new Set(); let nv = 0;
    k.root.traverse((o) => { if (!o.isMesh || !o.userData.stranska) return;
      const { position: P, uv: U, color: C, normal: N } = o.geometry.attributes, e = new Float32Array(P.count * 4), f = new Float32Array(P.count * 4); let end = 0;
      for (let i = P.count - 5; i >= 0; i -= 5) { const mid = U.getX(i + 2) * 8, hw = mid - U.getX(i) * 8, s = U.getY(i + 2) * 8; if (i === P.count - 5 || U.getY(i + 7) * 8 < s) end = s;
        for (let j = 0; j < 5; j++) { const q = i + j, t = API.plGCol(P.getX(q), P.getZ(q)), m = (j & 1 ? 0 : j === 2 ? 0.3 : 0.75) * sstep(0.5, 4, s);
          e.set([t[0] * M, t[1] * M, t[2] * M, U.getX(q) * 8 - mid], q * 4); f.set([sstep(0.78, 0.5, N.getY(q)), hw, U.getY(q) * 8, end - U.getY(q) * 8], q * 4);
          if (!fine && hw < 3.6) C.setXYZ(q, lerp(C.getX(q) * 0.92, t[0] * 1.2, m), lerp(C.getY(q) * 0.92, t[1] * 1.2, m), lerp(C.getZ(q) * 0.9, t[2] * 1.2, m)); } }
      nv += P.count; C.needsUpdate = true; if (!fine) return;
      o.geometry.setAttribute('k5E', new THREE.BufferAttribute(e, 4)); o.geometry.setAttribute('k5F', new THREE.BufferAttribute(f, 4)); G.add(o.material); });
    for (const m of G) wrap(m, 'm', 'k5Q = ( modelMatrix * vec4( transformed, 1.0 ) ).xzy; k5T = k5E; k5U = k5F;', ['{ vec2 p = k5Q.xy; vec3 c = diffuseColor.rgb, t = k5T.rgb; ' + TRAVA,
      '  float a = k5N( p * 6.0 ), b = k5N( p * 1.4 + 17.0 ), e = k5N( p * 0.4 + 41.0 ), o = abs( k5T.w + 0.6 * ( k5N( vec2( k5U.z * 0.1, 3.0 ) ) - 0.5 ) ), r = k5U.y - abs( k5T.w ), m = smoothstep( 0.6, 4.0, k5U.z ), h = 0.05 + fwidth( r ), v, g;',
      '  if ( k5U.y < 3.6 ) { float w = 1.0 - smoothstep( 0.2, 0.52, abs( o - 0.82 ) + 0.2 * ( b - 0.5 ) ), n = 1.0 - smoothstep( 14.0, 45.0, d );',
      '    vec3 s = mix( c * ( 0.7 + 0.2 * b ), vec3( 0.47, 0.42, 0.33 ) * ( 0.75 + 0.5 * a ), 0.3 + 0.35 * e + 0.3 * ( 1.0 - smoothstep( 0.3, 1.0, r ) ) );',
      '    s = mix( s, c * 0.9 * ( 1.0 - 0.28 * smoothstep( 0.6, 0.8, k5N( p * 0.75 + 5.0 ) ) ), w ) * ( 1.0 + n * ( 0.3 * k5H( floor( p * 15.0 ) ) - 0.15 ) ); c = mix( c, s, m );',
      '    v = mix( 0.2, 0.3 + 0.9 * b + 0.25 * a, m ); g = m * ( 1.0 - smoothstep( 0.1, 0.34, o + 0.3 * ( a - 0.5 ) ) ) * smoothstep( 0.38, 0.56, 0.6 * b + 0.4 * e );',
      '  } else { v = 0.14 + 0.3 * b; g = 0.0; }',
      '  g = max( g, max( 1.0 - smoothstep( v - h, v + h, r ), 1.0 - smoothstep( 0.5, 5.0, k5U.w + 3.0 * ( b - 0.5 ) ) ) );',
      '  if ( g > 0.002 ) { t = mix( k5Z( t, p, d ), t, k5U.x ); if ( k5U.x > 0.01 ) t = k5L( t, p, k5Q.z, k5U.x, d ); c = mix( c, t, g ); } diffuseColor.rgb = c; }'].join('\n'), 'attribute vec4 k5E;\nattribute vec4 k5F;\nvarying vec4 k5T;\nvarying vec4 k5U;\nvarying vec3 k5Q;', 'varying vec4 k5T;\nvarying vec4 k5U;\nvarying vec3 k5Q;');
    return nv;
  }
  const OKO = '\nvec3 k5E() { return - viewMatrix[ 3 ].xyz * mat3( viewMatrix ); }';   // (the camera's place in a vertex shader: a Lambert material's own cameraPosition stays zero)
  // the roofs' and the painted walls' faces get normals of their own lengths (2 to 2.9 and 3 to 3.9): the materials know them by it
  function strehe(scen) {
    const D = new Map(), cell = (x, z) => Math.floor(x / 40) * 4096 + Math.floor(z / 40), n = { streh: 0, sten: 0 }, all = FP.slice();
    for (const b of blds) { if (b.kind === 1) continue; let lo = 1e9, hi = -1e9; const c = Math.cos(b.ang), s = Math.sin(b.ang), H1 = b.kind === 2 ? 6.2 : 3.2;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const y = caGround(b.x + (c * u * b.L - s * v * b.W) / 2, b.z + (s * u * b.L + c * v * b.W) / 2); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const y0 = Math.max(lo, hi - H1 * 0.5) + 0.25; all.push({ x: b.x, z: b.z, L: b.L, W: b.W, ang: b.ang, y0, y1: y0 + H1 }); }
    for (const b of all) { b.c = Math.cos(b.ang); b.s = Math.sin(b.ang); b.r = 2 + 0.9 * API.rpHash(Math.round(b.x), Math.round(b.z), 5) ** 2; const R = Math.hypot(b.L, b.W) / 2 + 1;
      for (let x = Math.floor((b.x - R) / 40); x <= Math.floor((b.x + R) / 40); x++) for (let z = Math.floor((b.z - R) / 40); z <= Math.floor((b.z + R) / 40); z++) { const q = x * 4096 + z; if (!D.has(q)) D.set(q, []); D.get(q).push(b); } }
    for (const g of scen.map.values()) { const p = g.P, N = g.N;
      for (let i = 0; i < p.length; i += 9) {
        const x = (p[i] + p[i + 3] + p[i + 6]) / 3, z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3, near = D.get(cell(x, z)); if (!near) continue;
        const l = Math.hypot(N[i], N[i + 1], N[i + 2]); if (l > 1.5 || l < 0.5) continue;
        const ny = N[i + 1] / l, up = ny > 0.5 && ny < 0.999, side = Math.abs(ny) < 0.05; if (!up && !side) continue;
        const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
        if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) < (up ? 1.6 : 3)) continue;   // (twice its area)
        const y0 = Math.min(p[i + 1], p[i + 4], p[i + 7]), y1 = Math.max(p[i + 1], p[i + 4], p[i + 7]);
        for (const b of near) { const dx = x - b.x, dz = z - b.z, u = Math.abs(b.c * dx + b.s * dz) - b.L / 2, v = Math.abs(b.c * dz - b.s * dx) - b.W / 2;
          if (up ? u < 0.6 && v < 0.6 && y0 > b.y1 - 0.25 : u < 0.02 && v < 0.02 && y1 > b.y1 - 0.3) {
            for (let q = 0; q < 9; q += 3) { const m = (up ? b.r : 3 + 0.9 * clamp((p[i + q + 1] - b.y0 + 10) / 20, 0, 1)) / l; N[i + q] *= m; N[i + q + 1] *= m; N[i + q + 2] *= m; }
            if (up) n.streh++; else n.sten++; break; } }
      } }
    n.stavbe = all.length; return n;
  }
  function materials(k) {
    const { scen, P } = k, Y = P.sea, n = strehe(scen);
    // the blocks of rock (known by their colour's proportion, L.rockCols): their faces' normals drawn together at the shared corners, so a block is rounded, not cut like glass
    n.skal = 0;
    const kr = KAMEN[0] / KAMEN[1], kb = KAMEN[2] / KAMEN[1];
    for (const g of scen.map.values()) { const p = g.P, N = g.N, C = g.C, V = new Map(), I = [];
      for (let i = 0; i < p.length; i += 9) { const G = C[i + 1]; if (Math.abs(C[i] - G * kr) > 2e-4 || Math.abs(C[i + 2] - G * kb) > 2e-4 || G < 0.1 || Math.hypot(N[i], N[i + 1], N[i + 2]) > 1.5) continue;
        I.push(i); for (let q = i; q < i + 9; q += 3) { const w = Math.round(p[q] * 50) + ',' + Math.round(p[q + 1] * 50) + ',' + Math.round(p[q + 2] * 50); let v = V.get(w); if (!v) V.set(w, v = [0, 0, 0, w]); v[0] += N[q]; v[1] += N[q + 1]; v[2] += N[q + 2]; } }
      for (const i of I) for (let q = i; q < i + 9; q += 3) { const v = V.get(Math.round(p[q] * 50) + ',' + Math.round(p[q + 1] * 50) + ',' + Math.round(p[q + 2] * 50)), l = Math.hypot(v[0], v[1], v[2]) || 1, l1 = Math.hypot(N[q], N[q + 1], N[q + 2]) || 1;
        const a = N[q] / l1 * 0.3 + v[0] / l * 0.7, b = N[q + 1] / l1 * 0.3 + v[1] / l * 0.7, c = N[q + 2] / l1 * 0.3 + v[2] / l * 0.7, m = 40 / (Math.hypot(a, b, c) || 1); N[q] = a * m; N[q + 1] = b * m; N[q + 2] = c * m; }
      n.skal += I.length; }
    wrap(k.matV, 's', 'k5V = dot( normal, normal ) > 8100.0 ? vec3( normal.x, abs( normal.y ), normal.z ) : normal;', ['float k5M = length( k5V ), k7D = 1.0;', 'if ( k5M > 90.0 ) { float d = length( vOuW - k5C() ), n = 1.0 - smoothstep( 45.0, 90.0, d ); vec2 f = k7F( clamp( ( length( k5V.xz ) - 100.0 ) / 40.0, 0.0, 1.0 ), ( k5V.y - 200.0 ) / 50.0, floor( atan( k5V.z, k5V.x ) * 20.0 ) );',
      '  if ( f.x < 0.0 && n > 0.3 ) discard; diffuseColor.rgb *= mix( 1.0, f.y, n ); k7D = k7K( diffuseColor.rgb );',
      '} else if ( k5M > 55.0 ) { float n = 1.0 - smoothstep( 50.0, 100.0, length( vOuW - k5C() ) ); if ( n > 0.0 ) { bool m = k5V.y < - 3.9; vec3 c = k7C( diffuseColor.rgb * 1.3, vOuW, m ? 3.3 : 2.1, 1.0 );',
      // (the clumps of a mangrove's crown, js/world-koror.js: at their foot and where they turn away only the leaves stay, so their outline is ragged)
      '  if ( m && n > 0.3 && c.g < diffuseColor.g * 0.7 && ( k5M < 70.0 || k5V.y > - 17.0 || dot( vec3( k5V.x, - k5V.y, k5V.z ), normalize( k5C() - vOuW ) ) < 0.36 * k5M ) ) discard; float q = c.g / max( diffuseColor.g, 0.001 ); diffuseColor.rgb = mix( diffuseColor.rgb, c * mix( vec3( 1.0 ), vec3( 1.05, 1.04, 0.8 ), smoothstep( 1.2, 2.1, q ) ), n ); } k7D = k7K( diffuseColor.rgb );',
      '} else if ( k5M > 1.5 ) {',
      '  vec3 n = k5V / k5M, p = vOuW, W = fwidth( vOuW ), c = diffuseColor.rgb; float d = length( p - k5C() ), g = dot( c, vec3( 0.3, 0.55, 0.15 ) );',
      '  if ( k5M > 8.0 ) {',   // rock by the road: rough, cracked, stained red by the soil over it at its sides and foot, moss and small plants on what faces up
      '    vec2 u = abs( n.x ) > abs( n.z ) ? p.zy : p.xy; u = mix( u, p.xz, smoothstep( 0.5, 0.8, n.y ) ); float a = k5N( u * 1.1 ), b = k5N( u * 4.3 + 3.0 ), e = k5N( u * 13.0 ), f = 1.0 - smoothstep( 25.0, 70.0, d ), r = abs( k5N( u * 0.9 + 0.5 * b ) - 0.5 );',
      '    c *= 0.7 + 0.4 * a + 0.36 * b + 0.14 * f * ( e - 0.5 );',
      '    c = mix( c, vec3( 0.36, 0.23, 0.14 ) * ( 0.6 + 0.8 * b ), 0.7 * smoothstep( 0.42, 0.7, 0.6 * k5N( u * vec2( 1.3, 0.35 ) + 9.0 ) + 0.4 * a ) );',
      '    c *= 1.0 - 0.5 * ( 1.0 - smoothstep( 0.0, 0.045, r ) );',
      '    c = mix( c, vec3( 0.17, 0.25, 0.08 ) * ( 0.6 + 0.5 * e + 0.4 * b ), 0.9 * smoothstep( 0.45, 0.72, 0.55 * n.y + 0.45 * k5N( p.xz * 0.9 + 4.0 ) + 0.18 * ( b - 0.5 ) ) );',
      '  } else if ( k5M > 6.0 ) {',   // the bank of dumped stones: each its own grey, lighter on its side to the sun, dark gaps between them, dark and green where the tide wets them
      '    vec3 s = k5B( p.xz * 2.5 + 0.5 * vec2( k5N( p.xz * 2.3 ), k5N( p.xz * 2.3 + 5.0 ) ) ); float a = k5N( p.xz * 9.0 ), f = 1.0 - smoothstep( 30.0, 80.0, d ), t = p.y - ' + Y.toFixed(3) + ' + 0.16 * ( s.y - 0.5 );',
      '    c *= mix( vec3( 0.76 ), ( 0.62 + 0.52 * s.y ) * ( 1.0 + 0.7 * s.z ) * mix( 0.3, 1.0, smoothstep( 0.015, 0.13, s.x ) ) * ( 0.8 + 0.4 * a ) * mix( vec3( 1.0 ), vec3( 1.03, 0.97, 0.88 ), step( 0.6, fract( s.y * 7.0 ) ) ), f );',
      '    c = mix( c, vec3( 0.1, 0.12, 0.07 ) * ( 0.7 + 0.6 * a ), 0.85 * ( 1.0 - smoothstep( 0.03, 0.2, t ) ) );',
      '  } else if ( k5M < 2.95 ) {',   // the corrugated sheets of the roof, running straight down the slope (0.8 m broad, 5.2 m long, each a little differently faded), their fine waves, the laps and the rust below them, streaks of rust and dirt down the slope
      '    vec2 h = normalize( n.xz + vec2( 0.00001 ) ); float u = dot( p.xz, vec2( -h.y, h.x ) ), v = dot( p.xz, h ) / max( n.y, 0.3 ), w = ( k5M - 2.0 ) / 0.9, i = floor( u / 0.8 ), r = v / 5.2, f = 1.0 - smoothstep( 40.0, 90.0, d );',
      '    c = mix( c, vec3( g ) * vec3( 1.12, 1.08, 1.02 ) + 0.03, 0.12 + 0.4 * w * k5N( p.xz * 0.45 ) );',
      '    c *= 0.975 + 0.05 * k5H( vec2( i, floor( r ) ) );',
      '    c *= 1.0 + f * 0.15 * cos( u * 31.416 ) * ( 1.0 - smoothstep( 0.16, 0.45, dot( W.xz, abs( h.yx ) ) / 0.2 ) );',
      '    c *= 1.0 - f * ( 0.12 * smoothstep( 0.975, 0.99, fract( r ) ) + 0.13 * ( 1.0 - smoothstep( 0.1, 0.35, dot( W.xz, abs( h.yx ) ) / 0.8 ) ) * smoothstep( 0.9, 0.97, fract( u / 0.8 ) ) );',
      '    float s = k5N( vec2( u * 2.6, v * 0.28 ) ), t = k5N( p.xz * 0.6 + 9.0 );',
      '    c *= 1.0 - 0.13 * smoothstep( 0.5, 0.85, s ); c *= 0.94 + 0.12 * k5N( p.xz * 0.8 + 21.0 );',
      '    c = mix( c, vec3( 0.36, 0.19, 0.1 ) * ( 0.75 + 0.5 * s ), ( 0.2 + 0.4 * w ) * smoothstep( 0.69 - 0.1 * w, 0.95 - 0.12 * w, 0.36 * k5N( vec2( u * 2.6, v * 0.45 + 3.0 ) ) + 0.42 * t + 0.22 * k5N( p.xz * 5.0 ) ) );',
      '    c = mix( c, vec3( 0.34, 0.2, 0.12 ), 0.3 * w * f * ( 1.0 - smoothstep( 0.0, 0.16, fract( r ) ) ) * smoothstep( 0.45, 0.8, k5N( vec2( u * 1.7, floor( r ) * 7.0 ) ) ) );',
      '  } else if ( k5M < 3.95 ) {',   // the painted wall: patchy, dark and damp at its foot, streaks under the eaves, the mildew of the wet tropics
      '    float h = ( k5M - 3.0 ) / 0.9 * 20.0 - 10.0, u = dot( p.xz, vec2( -n.z, n.x ) ), a = k5N( vec2( u, p.y ) * 1.3 ), b = k5N( vec2( u * 3.1, p.y * 0.35 ) ), f = 1.0 - smoothstep( 40.0, 90.0, d );',
      '    c *= 0.9 + 0.2 * a;',
      '    c = mix( c, c * vec3( 0.62, 0.6, 0.52 ), 0.85 * smoothstep( 0.9, 0.0, h - 0.7 * a ) );',
      '    c = mix( c, vec3( g ) * vec3( 0.46, 0.48, 0.42 ), 0.55 * smoothstep( 0.55, 0.9, b ) * smoothstep( 0.2, 0.75, k5N( vec2( u * 0.5, 4.0 ) ) ) );',
      '    vec2 q = vec2( u / 0.4, h / 0.2 ); q.x += 0.5 * mod( floor( q.y ), 2.0 ); q = abs( fract( q ) - 0.5 ); c *= 1.0 - 0.1 * f * max( smoothstep( 0.45, 0.49, q.x ), smoothstep( 0.41, 0.48, q.y ) );',   // (the blocks' joints through the paint)
      '  } else if ( k5M < 4.4 ) {',   // the boulders: weathered grey, pitted, dark and green where the tide wets them
      '    vec3 q = p + 0.3 * n.zxy; float a = k5N( q.xz * 1.9 + q.y ), b = k5N( q.xz * 7.0 + q.yy * 5.0 ), t = p.y - ' + Y.toFixed(3) + ' + 0.16 * ( a - 0.5 );',
      '    c *= ( 0.7 + 0.5 * a ) * ( 0.84 + 0.32 * b );',
      '    c = mix( c, vec3( 0.1, 0.12, 0.07 ) * ( 0.7 + 0.6 * b ), 0.88 * ( 1.0 - smoothstep( 0.05, 0.24, t ) ) );',
      '  } else {',   // the laid ground: lawn and sand, the grass growing out into the sand in tongues, not along the triangles' sides
      '    float e = 1.05 + 0.24 * ( 0.65 * k5N( p.xz * 0.9 + 7.0 ) + 0.35 * k5N( p.xz * 4.0 ) - 0.5 );',
      '    vec3 s = vec3( c.r, min( c.g, c.r * 0.92 ), min( c.b, c.r * 0.72 ) ) * ( 0.8 + 0.4 * k5N( p.xz * 3.0 ) );',
      '    if ( k5M < 4.8 ) { e += 0.08; s = c * ( 0.82 + 0.3 * k5N( p.xz * 1.6 ) - 0.2 * smoothstep( 0.6, 0.9, k5N( p.xz * 0.5 + 3.0 ) ) ); }',   // (the service roads' asphalt: where one ends in the lawn, the grass grows over it in the same tongues)
      '    c = k5W( mix( s, k5G( mix( c, g * vec3( 1.1, 1.02, 0.6 ), 0.4 ) * 0.92, p.xz, d ), smoothstep( e - 0.03, e + 0.03, c.g / c.r ) ), p.xz, p.y - ' + Y.toFixed(3) + ' );',
      '  }',
      '  diffuseColor.rgb = c; }'].join('\n'), 'varying vec3 k5V;', 'varying vec3 k5V;');
    n.bankina = bankine(k, true); n.dovozi = dovozi(k, true);
    // the ground beyond them: the same grass in the same places of the world (no edge of the verge left to see), on the flat and the gentle slopes; on the steep ones
    // the mean colour alone under k5L (the shared material stretches its grit down a steep face, like the joints of granite: streaks on a bank of soil)
    wrap(k.tMat, 't', 'k5Q = ( modelMatrix * vec4( transformed, 1.0 ) ).xzy;', 'if ( vSteep < 1.5 ) { ' + TRAVA + ' vec3 c = diffuseColor.rgb; float s = smoothstep( 0.12, 0.6, vSteep ); c = mix( c, vColor * ' + API.pkGMean.toFixed(3) + ', s ); c = s < 0.99 ? mix( k5Z( c, k5Q.xy, d ), c, s ) : c; diffuseColor.rgb = k5W( s > 0.01 ? k5L( c, k5Q.xy, k5Q.z, s, d ) : c, k5Q.xy, k5Q.z - ' + Y.toFixed(3) + ' ); }', 'varying vec3 k5Q;', 'varying vec3 k5Q;');
    // the leaves of the trees and of the scrub (their marks: leafMarks), cut into leaflets from close by
    const TM = new Set(); k.root.traverse((o) => { if (o.isInstancedMesh && o.geometry.attributes.k7L) TM.add(o.material); });
    for (const m of TM) wrap(m, 'l', ['k7V = k7L;', '#ifdef USE_INSTANCING',   // (a crown's spray, mladika, or dark heart, jedro: the second mark becomes how much it faces the eye; k7W: the leaves' place on the spray, for a heart its dome unrolled flat, so that no leaf is stretched)
      'if ( k7L.z < - 0.5 && k7L.x > 0.5 ) { vec3 n = normalize( mat3( modelMatrix ) * mat3( instanceMatrix ) * normal ); vec4 w = modelMatrix * instanceMatrix * vec4( transformed, 1.0 ); float h = acos( clamp( n.y, - 1.0, 1.0 ) ), l = length( instanceMatrix[ 0 ].xyz );',
      '  k7W = k7L.z < - 10.0 ? instanceMatrix[ 3 ].xz * 0.37 + vec2( k7L.y, - k7L.z ) * 0.1 * l : w.xz + n.xz / max( length( n.xz ), 0.01 ) * 0.1 * l * ( h - sin( h ) ); k7V.y = dot( n, normalize( k5E() - w.xyz ) ); }', '#endif'].join('\n'), ['float k7D = 1.0, k7U = 1.0; if ( k7V.z > 0.5 ) { float n = 1.0 - smoothstep( 50.0, 100.0, length( vOuW - k5C() ) ); vec2 f; if ( k7V.z > 100.5 ) { n = 1.0 - smoothstep( 0.55, 1.2, fwidth( k7V.x ) * 24.0 + fwidth( k7V.y ) * 2.6 ); f = k7P( clamp( k7V.x, 0.0, 1.0 ), k7V.y, floor( k7V.z + 0.5 ), n ); n = 1.0; } else f = k7F( clamp( k7V.x, 0.0, 1.0 ), k7V.y, floor( k7V.z + 0.5 ) );',
      '  if ( f.x < 0.0 && n > 0.3 ) discard; diffuseColor.rgb *= mix( 1.0, f.y, n ); }',
      // (a shrub: the light its vertices have, which FLOOR would take, by its leaves; on its rim and where it turns away only the leaves stay. k7U: the sky's light, nearly all there is in rain and in the shade,
      // falls on the leaves: without it a shrub was a black lump there. f: how fine its leaves are on the screen; a side seen aslant has them pressed together, it is not far away)
      'else if ( k7V.z < - 150.0 ) { vec2 p = k7W * 4.4; float g = abs( dot( normalize( cross( dFdx( vOuW ), dFdy( vOuW ) ) ), normalize( k5C() - vOuW ) ) ), f = ( fwidth( p.x ) + fwidth( p.y ) ) * ( 0.35 + 0.65 * g ), n = 1.0 - smoothstep( 0.3, 0.9, f ), u = k5N( p * 0.58 ), x = k7V.x - 1.0, e = k7G( p, ( x * 2.6 + u * 0.8 - 0.3 ) * smoothstep( 0.06, 0.3, g ) ), l = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), w;',
      '  if ( g < 0.06 + ( 1.0 - n ) * 0.26 * u || n > 0.3 && e < 0.01 && ( x < 0.5 || g < 0.25 ) ) discard; e = mix( 0.9, max( e, 0.36 ), n ) * ( 0.66 + 0.56 * x ) * mix( 0.46 + 0.8 * smoothstep( 0.2, 0.66, u ), 0.9, smoothstep( 0.9, 2.0, f ) );',
      '  w = l * e; w *= w; g = ( l * 1.5 + 0.03 ) * e; g *= g; l *= l; k7D = sqrt( sqrt( ( w * w + 0.00004 ) / ( l * l + 0.00177 ) ) ); k7U = sqrt( sqrt( ( g * g + 0.00004 ) / ( w * w + 0.00004 ) ) ); diffuseColor.rgb *= mix( vec3( 1.04, 1.0, 0.84 ), vec3( 1.24, 1.06, 0.62 ), n * smoothstep( 0.5, 1.2, e ) ); }',
      'else if ( k7V.z < - 0.5 ) { float n = 1.0 - smoothstep( 70.0, 130.0, length( vOuW - k5C() ) ); bool m = k7V.x > 0.5; bool j = m && k7V.z > - 10.0; if ( n > 0.0 ) { vec3 c = k7C( diffuseColor.rgb * ( j ? 1.5 : m ? 1.16 : 1.0 ), m ? vec3( k7W.x, 0.0, k7W.y ) : vOuW, m ? ( j ? 3.6 : 4.7 ) : 1.15, k7V.z < - 10.0 ? 0.35 + ( k7V.x - 1.0 ) * 1.8 : 1.0 ); float q = c.g / max( diffuseColor.g, 0.001 );',
      // (on a spray's rim and where it turns away only the leaves stay: the outline is ragged; of a heart only the leaves everywhere, so that it is no smooth ball)
      '  if ( m && n > 0.3 && c.g < diffuseColor.g * 0.76 && ( j || k7V.x < 1.62 || k7V.y < 0.34 ) ) discard; diffuseColor.rgb = mix( diffuseColor.rgb, c * mix( vec3( 1.0 ), vec3( 1.05, 1.04, 0.8 ), smoothstep( 1.1, 1.9, q ) ), m && ! j ? n * 0.8 : n ); } }', 'if ( abs( k7V.z ) > 0.5 && k7V.z > - 150.0 ) k7D = k7K( diffuseColor.rgb );'].join('\n'), 'attribute vec3 k7L;\nvarying vec3 k7V;\nvarying vec2 k7W;' + OKO, 'varying vec3 k7V;\nvarying vec2 k7W;');
    n.listi = TM.size;
    k.out.snovi5 = n;
  }

  /* ---- the wood by distance (above NIZKA): the broadleaves' chunks stay as they are (their places, the trunks to hit, the cull), but on a layer no camera draws;
     each frame's trees come out of them into one mesh a crown and level: the whole crown by the road, plainer ones further off, a light one for the shadows ---- */
  // where a level begins and ends (m from the camera: [in from, in to, out from, out to]): in between both stand there and share the pixels, so nothing jumps
  const PASOVI = [[0, 0, 38, 52], [38, 52, 58, 76], [58, 76, 160, 190], [160, 190, 0, 0]], SKRITO = 29;
  const FADE = { v: 'float k9D = length( ( modelMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xz - k9C ), k9A = k9L.y > 0.0 ? smoothstep( k9L.x, k9L.y, k9D ) : 1.0; k9F = k9A < 1.0 ? k9A : k9L.z > 0.0 ? 1.0 + smoothstep( k9L.z, k9L.w, k9D ) : 1.0;',
    f: '{ vec2 q = mod( floor( gl_FragCoord.xy ), 4.0 ), a = mod( q, 2.0 ), b = floor( q * 0.5 ); float t = ( 4.0 * ( 2.0 * mod( a.x + a.y, 2.0 ) + a.y ) + 2.0 * mod( b.x + b.y, 2.0 ) + b.y + 0.5 ) / 16.0; if ( k9F < 0.999 ? t >= k9F : t < k9F - 1.0 ) discard; }' };
  // the understorey of grmicje planted: in chunks as the trees, of the trees' own material, no shadow of its own (it stands in the crowns'); nothing to hit
  function grmovje(k) { const { root, excluded: ex } = k; let m = null; root.traverse((o) => { if (!m && o.isInstancedMesh && o.userData.tb && o.userData.tb.userData.k9 != null) m = o.material; }); if (!m || !grmi.length) return 0;
    return API.ownRnd(() => { const g = podrastGeo(7371), C = new API.IChunks(g, m, 96), n0 = root.children.length; g.userData.k9 = 2; let n = 0;
      for (const [x, z, a, w, h, c] of grmi) { if (ex(x, z) || inside(x, z, 1.5) || bare(x, z) > 0.3 || API.caSlope(x, z) > 1.1) continue; C.add(x, caGround(x, z) - 0.12 * h, z, a, w, h, c, true); n++; }
      C.addTo(root, false); for (let i = n0; i < root.children.length; i++) { const o = root.children[i]; if (o.isInstancedMesh) { o.userData.k9 = 2; o.userData.k9g = g; } } return n; }); }
  /* ---- NIZKA: the leaves of the crowns and the shrubs (the eleventh round). Their clumps are plain domes there, and without the leaves the other levels draw on them (k7C in materials) each was a smooth
     green stone. One small picture of leaves, drawn here (it tiles, its mean is 1: far off a crown keeps its colour), read once per pixel; at a clump's outline and at its foot only the leaves stay ---- */
  let listjeT = null;
  function listje() {
    if (listjeT) return listjeT;
    const N = 128, K = 320, R = rng(9127), V = new Float32Array(N * N * 4), D = new Uint8Array(N * N * 4), M = [0, 0, 0];
    for (let i = 0; i < N * N; i++) { V[i * 4] = 0.27; V[i * 4 + 1] = 0.31; V[i * 4 + 2] = 0.29; }
    for (let k = 0; k < K; k++) {   // (from the lowest, dark ones to the lit ones on top)
      const g = k / K, x0 = R() * N, y0 = R() * N, a = R() * TAU, c = Math.cos(a), s = Math.sin(a), l = 7 + 5 * R(), w = l * (0.34 + 0.12 * R()), v = (0.66 + 0.5 * g) * (0.87 + 0.26 * R()), q = R() * g;
      for (let j = Math.floor(y0 - l); j <= y0 + l; j++) for (let i = Math.floor(x0 - l); i <= x0 + l; i++) { const dx = i - x0, dy = j - y0, t = (dx * c + dy * s) / l, o = (dy * c - dx * s) / w, e = 1 - t * t; if (Math.abs(t) > 1 || Math.abs(o) > e) continue;
        const u = (((j % N) + N) % N * N + ((i % N) + N) % N) * 4, f = v * (o > 0 ? 1.12 : 0.9) * (Math.abs(o) < 0.16 ? 1.14 : 1) * (1 - 0.22 * Math.abs(o) / e); V[u] = f * (1 + 0.16 * q); V[u + 1] = f; V[u + 2] = f * (1 - 0.3 * q); V[u + 3] = 0.4 + 0.6 * g; } }
    for (let i = 0; i < V.length; i++) if (i % 4 < 3) M[i % 4] += V[i] / (N * N);
    for (let i = 0; i < V.length; i++) D[i] = i % 4 < 3 ? clamp(V[i] / M[i % 4] * 127.5, 0, 255) : V[i] * 255;
    const t = listjeT = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  function listi(k) {
    let m = null; k.root.traverse((o) => { if (!m && o.isInstancedMesh && o.userData.tb && o.userData.tb.userData.k9 != null) m = o.material; });
    const u = { value: API.ownRnd(listje) };
    // (k5V: a shell's own place, or which way a mangrove's dome faces, and how much towards the eye, 2 and up. The picture lies on the side a face looks to most, so no leaf is stretched, and the nearer
    // the outline or the rim, the fewer leaves stay, the top ones last: its alpha is a leaf's level)
    const wrap = (m, id, vd, vn, vs, pl, fd, fs) => { const build = m.onBeforeCompile, key = m.customProgramCacheKey;
      m.onBeforeCompile = function (sh, r) { if (build) build.call(this, sh, r); sh.uniforms.k5T = u; sh.uniforms.k5R = { value: k.tMat.map };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 k5V;' + OKO + vd).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + vn).replace('#include <project_vertex>', 'k5V = vec4( 0.0 );\n' + vs + '\n#include <project_vertex>');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D k5T;\nvarying vec4 k5V;' + fd).replace('#include <color_fragment>', ['#include <color_fragment>', 'if ( k5V.w > 0.5 ) { vec3 ' + pl + '; a = abs( a ); vec2 q = ( a.y > max( a.x, a.z ) ? p.xz : a.x > a.z ? p.zy : p.xy ) * 0.62; vec4 t = texture2D( k5T, q );',
          '  if ( k5V.w < 2.4 && t.a < 0.2 + 0.75 * clamp( ( 2.4 - k5V.w ) * 2.5, 0.0, 1.0 ) ) discard; diffuseColor.rgb *= t.rgb * 2.0; }' + fs].join('\n')); };
      m.customProgramCacheKey = function () { return key.call(this) + '|k5' + id; }; m.needsUpdate = true; };
    if (m) wrap(m, 'n', '\nattribute vec3 k7L;', '', ['#ifdef USE_INSTANCING', 'if ( k7L.z < - 0.5 ) { mat4 I = modelMatrix * instanceMatrix; vec3 n = normalize( mat3( I ) * normal );',
      '  k5V = vec4( position * vec3( length( instanceMatrix[ 0 ].xyz ), length( instanceMatrix[ 1 ].xyz ), length( instanceMatrix[ 2 ].xyz ) ) + instanceMatrix[ 3 ].xzx * 0.37, 2.0 + min( dot( n, normalize( k5E() - ( I * vec4( position, 1.0 ) ).xyz ) ), ( k7L.x - 1.0 ) * 1.3 ) ); }', '#endif'].join('\n'), 'p = k5V.xyz, a = cross( dFdx( p ), dFdy( p ) )', '', '');
    if (m) m.extensions = Object.assign({}, m.extensions, { derivatives: true });
    // (the mangroves' crowns, js/world-koror.js: their normals are 100 long and written downwards, as on the other levels)
    wrap(k.matV, 'v', '', '\nif ( dot( normal, normal ) > 8100.0 ) objectNormal.y = abs( objectNormal.y );',
      'if ( dot( normal, normal ) > 8100.0 ) { vec3 n = normalize( vec3( normal.x, abs( normal.y ), normal.z ) ); k5V = vec4( n, 2.0 + dot( n, normalize( k5E() - ( modelMatrix * vec4( position, 1.0 ) ).xyz ) ) ); }' + [
        // (the roofs, strehe: k5V is the place across and down the slope and the roof's rust; the sheets' waves are twice as broad as on the other levels, so that they do not flicker)
        '\nelse if ( dot( normal, normal ) > 3.9 && dot( normal, normal ) < 8.8 ) { vec3 n = normalize( normal ), p = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vec2 h = normalize( n.xz + vec2( 0.00001 ) );',
        '  k5V = vec4( dot( p.xz, vec2( - h.y, h.x ) ), dot( p.xz, h ) / max( n.y, 0.3 ), ( length( normal ) - 2.0 ) / 0.9, - 1.0 - distance( p, k5E() ) ); }',
        // (the laid ground of js/world-realizem15-koror.js: lawns and sand, 5 long, and the asphalt ways, 4.6)
        'else if ( dot( normal, normal ) > 20.0 && dot( normal, normal ) < 30.0 ) k5V.w = dot( normal, normal ) > 23.0 ? - 0.3 : - 0.15;'].join('\n'),
      'p = vOuW, a = k5V.xyz', '\nuniform sampler2D k5R;\nconst float K5M = ' + API.pkGMean.toFixed(3) + ';\n' + K5 + K6, ['\nelse if ( k5V.w < - 0.5 ) { float f = 1.0 - smoothstep( 30.0, 75.0, - k5V.w ), r = k5V.y / 5.2, i = floor( k5V.x / 0.8 );',
        '  float s = 0.5 + 0.25 * ( sin( k5V.x * 2.3 + 1.7 * sin( k5V.y * 0.31 ) ) + sin( k5V.x * 1.1 - k5V.y * 0.47 ) ), t = 0.5 + 0.25 * ( sin( vOuW.x * 0.83 + 1.3 * sin( vOuW.z * 0.57 ) ) + sin( vOuW.z * 1.07 + 1.9 * sin( vOuW.x * 0.41 ) ) );',
        '  diffuseColor.rgb *= ( 0.965 + 0.07 * fract( sin( i * 12.99 + floor( r ) * 78.23 ) * 437.58 ) ) * ( 1.0 + f * 0.11 * cos( k5V.x * 15.708 ) ) * ( 1.0 - f * 0.16 * step( 0.965, fract( r ) ) ) * ( 0.9 + 0.16 * t );',
        '  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.36, 0.19, 0.1 ) * ( 0.75 + 0.5 * s ), ( 0.2 + 0.4 * k5V.z ) * smoothstep( 0.72 - 0.1 * k5V.z, 1.0 - 0.12 * k5V.z, 0.5 * s + 0.5 * t ) ); }',
        // (the laid ground gets the grit of the ground beside it, pkGroundMat, and grass and sand run into one another as they do there, k6Z)
        'else if ( k5V.w < - 0.1 ) { vec2 p = vOuW.xz, q = p * vec2( 0.1, - 0.1 ); diffuseColor.rgb *= texture2D( k5R, q ).r * mix( 1.0, texture2D( k5R, q * 0.173 + vec2( 0.31, 0.57 ) ).r / K5M, 0.55 ) / K5M;',
        '  if ( k5V.w < - 0.2 || vColor.g > 1.12 * vColor.r ) diffuseColor.rgb = k6Z( diffuseColor.rgb, p, vColor / K5M ); }'].join('\n'));
    strehe(k.scen);
  }
  /* ---- the trees' shadows (the eleventh round) ---- */
  // above NIZKA: a palm's frond is a whole kite, cut into leaflets by the material (k7P); its shadow was not, and each palm lay on the road as a star of thick spikes. Here the
  // shadow map cuts it as well, into fewer and wider leaflets than the picture (a texel there is 8 to 16 cm)
  let perjeM = null;
  function sencePalm(root) {
    if (!perjeM) { perjeM = API.ownRnd(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })); perjeM.customProgramCacheKey = () => 'k5-perje';
      perjeM.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 k7L;\nvarying vec3 k5L;').replace('#include <project_vertex>', 'k5L = k7L;\n#include <project_vertex>');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 k5L;').replace('#include <logdepthbuf_fragment>', '#include <logdepthbuf_fragment>\n' +
          'if ( k5L.z > 100.5 ) { float e = abs( k5L.y ), q = k5L.x * 13.0 - e * 1.6 + ( k5L.y > 0.0 ? 0.5 : 0.0 ) + floor( k5L.z + 0.5 ) * 0.37; if ( e > 0.12 && abs( fract( q ) - 0.5 ) * 2.0 > 1.02 - 0.5 * e ) discard; }'); }; }
    root.traverse((o) => { if (o.isInstancedMesh && o.castShadow && !o.customDepthMaterial && o.geometry.attributes.k7L && o.userData.tb && o.userData.tb.userData.open) o.customDepthMaterial = perjeM; });
  }
  // on NIZKA: the shared world's stand-in for a tree's shadow is one eight-sided lump (js/world.js treeShadow), a hard angular patch on the ground. Here the crown's own clumps, each
  // a flat uneven patch with light between them, and a palm's fronds with their leaflets: the same matrices, not one draw call more
  function senceLo(root) {
    const by = new Map(), made = new Map(), TR = [[0, 0.5], [0.14, 0.9], [0.28, 1], [0.42, 1], [0.56, 0.94], [0.7, 0.8], [0.84, 0.56]];
    root.traverse((m) => { if (m.isInstancedMesh && m.visible && (m.userData.tb || m.userData.pal)) by.set(m.instanceMatrix, m); });   // (the stand-ins are hidden but for the shadow map)
    const shape = (u) => { const A = [], I = [], R = rng(4421), v = (x, y, z) => A.push(x, y, z) / 3 - 1;
      const stem = (x, y, z, w) => { for (const [p, q] of [[w, 0], [0, w]]) { const a = v(-p, 0, -q), b = v(p, 0, q), c = v(x - p * 0.7, y, z - q * 0.7), d = v(x + p * 0.7, y, z + q * 0.7); I.push(a, b, d, a, d, c); } };
      if (u.kepe) { if (!u.nizek) stem(0.01, 0.6, 0, 0.026);
        for (const [x, y, z, r] of u.kepe) { const N = u.nizek ? 15 : 19, a0 = R() * TAU, n = A.length / 3; let w = 1; v(x, y, z); for (let q = 0; q < N; q++) { const a = a0 + (q + (R() - 0.5) * 0.7) / N * TAU; w = w > 0.9 ? 0.66 + 0.26 * R() : 0.88 + 0.26 * R(); v(x + Math.cos(a) * r * w, y + r * (w - 0.9) * 0.5, z + Math.sin(a) * r * w); I.push(n, n + 1 + q, n + 1 + (q + 1) % N); } } }
      else { const [x0, y0, z0] = u.veje[0]; stem(x0, y0, z0, 0.015);
        for (const [cx, cy, cz, ux, uz, at, wd] of u.veje) { const p = (t, o, dn) => { const [x, y] = at(t); return v(cx + ux * x - uz * o, cy + y - dn, cz + uz * x + ux * o); };
          const a = p(0, 0.007, 0), b = p(0, -0.007, 0), c = p(0.5, 0.006, 0), d = p(0.5, -0.006, 0), e = p(1, 0, 0); I.push(a, b, c, b, d, c, c, d, e);
          for (const [t, w] of TR) for (const s of [1, -1]) I.push(p(t, 0, 0), p(t + 0.085, 0, 0), p(t + 0.15, s * w * wd * 1.1, wd * 0.4)); } }
      return [new THREE.Float32BufferAttribute(A, 3), new THREE.Uint16BufferAttribute(I, 1)]; };
    root.traverse((m) => { const g = m.isInstancedMesh && m.geometry, t = g && by.get(m.instanceMatrix); if (!t || t === m || m.visible) return;
      const tb = t.userData.tb || t.userData.pal; if (!tb.userData.kepe && !tb.userData.veje) return; if (!made.has(tb)) made.set(tb, shape(tb.userData));
      const [P, I] = made.get(tb); g.setAttribute('position', P); g.setIndex(I); });
    return made.size;
  }
  function gozd(root, out) {
    const own = API.ownRnd, kinds = new Map(), Q = [];
    root.traverse((o) => { const k = o.isInstancedMesh ? o.userData.k9 || (o.userData.tb && o.userData.tb.userData.k9) : null; if (k != null) { if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(o); } });   // (0, 1: the crowns; 2: the understorey, grmovje)
    if (!kinds.size) return;
    const uC = { value: new THREE.Vector2(1e9, 1e9) }, mats = new Set();
    own(() => { for (const [k, src] of kinds) {
      const m = src[0].material; let n = 0; for (const o of src) { n += o.count; o.layers.set(SKRITO); } mats.add(m);
      const pool = (lv) => { const g = k === 2 ? podrastGeo(7371, lv) : crownGeo(7361 + k, k === 1, lv), nv = g.attributes.position.count, z = PASOVI[lv];
        if (z) { const a = new Float32Array(nv * 4); for (let i = 0; i < nv; i++) a.set(z, i * 4); g.setAttribute('k9L', new THREE.BufferAttribute(a, 4)); }
        const im = new THREE.InstancedMesh(g, m, n); im.setColorAt(0, new THREE.Color(1, 1, 1)); im.instanceColor.noSeason = true; for (const a of [im.instanceMatrix, im.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
        im.frustumCulled = false; im.matrixAutoUpdate = false; im.receiveShadow = !!z; im.castShadow = !z; im.count = 0; im.visible = false; im.name = 'gozd' + lv; im.userData.poKameri = true; if (!z) im.userData.th = src[0].userData.th; root.add(im); return im; };
      const base = src[0].userData.k9g || src[0].userData.tb; if (!base.boundingSphere) base.computeBoundingSphere(); const bs = base.boundingSphere;
      Q.push({ src, lv: PASOVI.slice(0, k === 2 ? 3 : 4).map((z, i) => pool(i)), sh: k === 2 ? null : pool(4), cy: bs.center.y, r: bs.radius, stamp: [] }); } });
    for (const m of mats) { const build = m.onBeforeCompile, key = m.customProgramCacheKey;
      m.onBeforeCompile = function (sh, r) { build.call(this, sh, r); sh.uniforms.k9C = uC;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 k9L;\nuniform vec2 k9C;\nvarying float k9F;').replace('#include <project_vertex>', FADE.v + '\n#include <project_vertex>');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float k9F;').replace('#include <color_fragment>', FADE.f + '\n#include <color_fragment>'); };
      m.customProgramCacheKey = function () { return key.call(this) + '|k9'; }; m.needsUpdate = true;
      // (the nearest level shows its leaves from behind too, lit as from the front: a crown beside the camera keeps its far side)
      const o = m.clone(), b9 = m.onBeforeCompile, k9 = m.customProgramCacheKey; o.side = THREE.DoubleSide;
      o.onBeforeCompile = function (sh, r) { b9.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront'); };
      o.customProgramCacheKey = function () { return k9.call(this) + 'o'; }; for (const q of Q) if (q.lv[0].material === m) q.lv[0].material = o;
      // (and every shrub: with its turned-away sides left out its sprays ended in straight edges; its shadow stays as it was)
      o.shadowSide = THREE.BackSide; root.traverse((e) => { if (e.isInstancedMesh && e.material === m && (e.userData.tb || e.geometry).userData.grm) e.material = o; }); }
    let sun = null; const fr = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere(), c0 = new THREE.Vector3(1e9, 0, 0), d0 = new THREE.Vector3(), d = new THREE.Vector3(), t0 = new THREE.Vector3(1e9, 0, 0), D = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), last = [];
    // (the lists hold for a camera up to MOVE m and TURN on from where they were made: PAD and the turn's share of the distance are added to every tree's reach)
    const MOVE = 3, TURN = 0.05, PAD = MOVE + 1, put = (im, e, i, x, z, c) => { const n = im.count++, a = im.instanceMatrix.array, o = n * 16; for (let q = 0; q < 16; q++) a[o + q] = e[i * 16 + q]; a[o + 12] += x; a[o + 14] += z; const C = im.instanceColor.array; C[n * 3] = c[i * 3]; C[n * 3 + 1] = c[i * 3 + 1]; C[n * 3 + 2] = c[i * 3 + 2]; };
    function fill(cam) {
      fr.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const P = fr.planes, px = cam.position.x, py = cam.position.y, pz = cam.position.z;
      const T = sun && sun.target.position, sc = sun && sun.shadow.camera; if (sun) { D.subVectors(sun.position, T).normalize(); X.crossVectors(UP, D).normalize(); Y.crossVectors(D, X); }
      const sl = P.map(p => -p.normal.dot(D)), tx = sun ? T.dot(X) : 0, ty = sun ? T.dot(Y) : 0;   // (how fast a shadow nears each plane on its way down from the sun)
      for (const q of Q) { for (const im of q.lv) im.count = 0; if (q.sh) q.sh.count = 0;
        for (const o of q.src) { if (!o.visible && !o.userData.ov) continue;
          const b = o.geometry.boundingSphere, ox = o.position.x, oz = o.position.z; S.center.copy(b.center).add(o.position); S.radius = b.radius;
          const dc = Math.hypot(S.center.x - px, S.center.y - py, S.center.z - pz) + S.radius, pc = S.radius + PAD + dc * TURN; let see = true; for (const p of P) if (p.distanceToPoint(S.center) < -pc) { see = false; break; }
          const box = sun && q.sh && Math.abs(S.center.dot(X) - tx) < 82 + S.radius + PAD && Math.abs(S.center.dot(Y) - ty) < 82 + S.radius + PAD; if (!see && !box) continue;
          const e = o.instanceMatrix.array, c = o.instanceColor.array;
          for (let i = 0, a = 0; i < o.count; i++, a += 16) {
            const sy = e[a + 5], w = Math.max(sy, Math.hypot(e[a], e[a + 2])), x = e[a + 12] + ox, z = e[a + 14] + oz, y = e[a + 13] + q.cy * sy, r = q.r * w, dh = Math.hypot(x - px, z - pz), pad = r + PAD + dh * TURN;
            if (see) { let v = true; for (const p of P) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -pad) { v = false; break; }
              if (v) for (let l = 0; l < q.lv.length; l++) { const z4 = PASOVI[l]; if (dh > z4[0] - MOVE && (!z4[2] || dh < z4[3] + MOVE)) put(q.lv[l], e, i, ox, oz, c); } }
            if (box) { const u = x * X.x + y * X.y + z * X.z - tx, v = x * Y.x + y * Y.y + z * Y.z - ty; if (u < sc.left - pad || u > sc.right + pad || v < sc.bottom - pad || v > sc.top + pad) continue;
              const far = (sy + 25) / Math.max(D.y, 0.2); let s = true; for (let k = 0; k < 6; k++) { const p = P[k]; if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant + Math.max(0, sl[k]) * far < -pad) { s = false; break; } }
              if (s) put(q.sh, e, i, ox, oz, c); } } }
        for (const im of q.sh ? [...q.lv, q.sh] : q.lv) { im.visible = im !== q.sh && im.count > 0; for (const [a, w] of [[im.instanceMatrix, 16], [im.instanceColor, 3]]) { a.updateRange.offset = 0; a.updateRange.count = im.count * w; if (im.count) a.needsUpdate = true; } } }
    }
    const prev = out.dyn.afterCam; let tied = false;
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car);
      if (!tied) { tied = true; for (const q of Q) if (q.sh) (out.shadowLo || (out.shadowLo = [])).push([q.sh, { get visible() { return q.sh.count > 0; }, userData: {} }]); for (let r = root; r; r = r.parent) if (!r.parent) r.traverse((o) => { if (o.isDirectionalLight && o.castShadow) sun = o; }); }
      cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); uC.value.set(cam.position.x, cam.position.z); cam.getWorldDirection(d); let n = 0, ch = false;
      const is = (v) => { if (last[n] !== v) { last[n] = v; ch = true; } n++; }; for (const v of [cam.projectionMatrix.elements[0], cam.projectionMatrix.elements[5]]) is(v);
      if (sun) { const s = sun.shadow.camera; is(Math.round(s.left / 2)); is(Math.round(s.right / 2)); is(Math.round(s.top / 2)); is(Math.round(s.bottom / 2)); is(sun.castShadow); }
      for (const q of Q) for (const o of q.src) { is(o.visible || !!o.userData.ov); is(o.instanceColor.version); }
      if (!ch && c0.distanceTo(cam.position) < MOVE && d.dot(d0) > 1 - TURN * TURN / 2 && (!sun || t0.distanceTo(sun.target.position) < MOVE)) return;
      c0.copy(cam.position); d0.copy(d); if (sun) t0.copy(sun.target.position); fill(cam); };
    out.gozd5 = { kinds: Q, fill };
  }

  /* ---- the ninth round (docs/proge/koror.md, »Deveti krog«) ---- */
  const DARK = [0.14, 0.17, 0.2], inside = (x, z, e) => blds.find(b => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z; return Math.abs(c * dx + s * dz) < b.L / 2 + e && Math.abs(c * dz - s * dx) < b.W / 2 + e; });
  // the windows of the game's plain houses and halls, one dark box each (js/world-prelaz.js; the walls that house() dresses have others over them):
  // the box's own twelve triangles laid anew as a white frame, two panes with the sky in their upper part, a post and a sill; no triangle more
  function okna(scen) {
    let n = 0;
    for (const g of scen.map.values()) { const p = g.P, N = g.N, C = g.C; if (g.A) continue;
      const dark = (t) => { for (let q = t * 9; q < t * 9 + 9; q += 3) if (C[q] !== DARK[0] || C[q + 1] !== DARK[1] || C[q + 2] !== DARK[2]) return false; return true; };
      for (let t = 0, m = p.length / 9; t + 12 <= m; t++) { if (C[t * 9] !== DARK[0] || C[t * 9 + 1] !== DARK[1]) continue;
        let ok = true; for (let q = 0; q < 12 && ok; q++) ok = dark(t + q); if (!ok) continue;
        const P0 = []; for (let q = 0; q < 108; q += 3) { const v = [p[t * 9 + q], p[t * 9 + q + 1], p[t * 9 + q + 2]]; if (!P0.some(e => Math.hypot(e[0] - v[0], e[1] - v[1], e[2] - v[2]) < 0.01)) P0.push(v); }
        if (P0.length !== 8) continue;
        const y0 = Math.min(...P0.map(v => v[1])), y1 = Math.max(...P0.map(v => v[1])), F = P0.filter(v => v[1] < y0 + 0.01); if (F.length !== 4 || y1 - y0 > 1.3) continue;
        const D = F.slice(1).map(v => [Math.hypot(v[0] - F[0][0], v[2] - F[0][2]), v]).sort((a, b) => a[0] - b[0]), th = D[0][0], w = D[1][0]; if (th > 0.09 || w < 0.7 || w > 1.8) continue;
        const cx = F.reduce((a, v) => a + v[0], 0) / 4, cz = F.reduce((a, v) => a + v[2], 0) / 4, b = inside(cx, cz, 0.3); if (!b) { t += 11; continue; }
        let ux = (D[1][1][0] - F[0][0]) / w, uz = (D[1][1][2] - F[0][2]) / w, ox = -uz, oz = ux;   // (along the wall; out of it: the side the house's middle is not on, by the nearer wall)
        { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = cx - b.x, dz = cz - b.z, u = c * dx + s * dz, v = c * dz - s * dx, e = Math.abs(ux * c + uz * s) > 0.7 ? [-s * Math.sign(v), c * Math.sign(v)] : [c * Math.sign(u), s * Math.sign(u)]; if (ox * e[0] + oz * e[1] < 0) { ox = -ox; oz = -oz; } }
        let i = t * 9; const h = y1 - y0, k = API.rpHash(Math.round(cx * 5), Math.round(cz * 5 + y0)), quad = (a0, a1, b0, b1, o, lo, hi) => { const V = (a, y) => [cx + ux * a + ox * o, y, cz + uz * a + oz * o], A = V(a0, b0), B = V(a1, b0), E = V(a1, b1), G = V(a0, b1);
          const up = (uz * ox - ux * oz) < 0;   // (which way round faces out)
          for (const [T3, K] of up ? [[[A, B, E], [lo, lo, hi]], [[A, E, G], [lo, hi, hi]]] : [[[A, E, B], [lo, hi, lo]], [[A, G, E], [lo, hi, hi]]]) for (let q = 0; q < 3; q++, i += 3) for (let r = 0; r < 3; r++) { p[i + r] = T3[q][r]; N[i + r] = r === 0 ? ox : r === 2 ? oz : 0; C[i + r] = K[q][r]; } };
        const f = th / 2, sky = [0.34 + 0.12 * k, 0.42 + 0.12 * k, 0.48 + 0.12 * k], d = [0.13, 0.16, 0.18], ym = y0 + h * 0.55;
        quad(-w / 2 - 0.1, w / 2 + 0.1, y0 - 0.1, y1 + 0.1, f - 0.022, FR, FR); quad(-w / 2, w / 2, y0, ym, f, d, d.map((v, q) => lerp(v, sky[q], 0.35))); quad(-w / 2, w / 2, ym, y1, f, d.map((v, q) => lerp(v, sky[q], 0.35)), sky);
        quad(-0.035, 0.035, y0, y1, f + 0.02, FR, FR); quad(-w / 2, w / 2, ym - 0.025, ym + 0.025, f + 0.02, FR, FR); quad(-w / 2 - 0.16, w / 2 + 0.16, y0 - 0.19, y0 - 0.09, f + 0.03, CONC, CONC);
        n++; t += 11; } }
    API.T.oknaKoror = n;
  }
  // what stands inside a house's walls (the backs of the frames, doors and sills laid on them) is never seen: out of the scenery's lists
  function skrito(scen) {
    let n = 0; const H = blds.filter(b => b.kind !== 1).map(b => { const big = b.kind === 2; let lo = 1e9, hi = -1e9; const c = Math.cos(b.ang), s = Math.sin(b.ang); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const y = caGround(b.x + c * u * b.L / 2 - s * v * b.W / 2, b.z + s * u * b.L / 2 + c * v * b.W / 2); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const H1 = big ? 6.2 : 3.2; return { x: b.x, z: b.z, c, s, u: b.L / 2 + 0.004, v: b.W / 2 + 0.004, r: Math.hypot(b.L, b.W) / 2 + 1, y0: lo - 0.4, y1: Math.max(lo, hi - H1 * 0.5) + 0.25 + H1 - 0.3 }; });
    for (const g of scen.map.values()) { const p = g.P, L0 = p.length; if (!L0 || g.A) continue; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < L0; i += 9) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 2]); z1 = Math.max(z1, p[i + 2]); }
      const near = H.filter(b => b.x > x0 - b.r && b.x < x1 + b.r && b.z > z0 - b.r && b.z < z1 + b.r); if (!near.length) continue;
      let w = 0; const U = g.U;
      for (let i = 0; i < L0; i += 9) { let hid = false;
        for (const b of near) { if (Math.abs(p[i] - b.x) > b.r || Math.abs(p[i + 2] - b.z) > b.r) continue; hid = true;
          let wall = 0; for (let q = 0; q < 9 && hid; q += 3) { const dx = p[i + q] - b.x, dz = p[i + q + 2] - b.z, u = Math.abs(b.c * dx + b.s * dz), v = Math.abs(b.c * dz - b.s * dx); if (u > b.u || v > b.v || p[i + q + 1] < b.y0 || p[i + q + 1] > b.y1) hid = false; else if (u > b.u - 0.012 || v > b.v - 0.012) wall++; }
          if (hid && wall) { const nx = g.N[i], nz = g.N[i + 2], u = b.c * (p[i] - b.x) + b.s * (p[i + 2] - b.z), v = b.c * (p[i + 2] - b.z) - b.s * (p[i] - b.x), nu = b.c * nx + b.s * nz, nv = b.c * nz - b.s * nx; if ((Math.abs(u) > b.u - 0.012 && nu * u > 0) || (Math.abs(v) > b.v - 0.012 && nv * v > 0)) hid = false; }   // (the wall itself faces out: it stays)
          if (hid) break; }
        if (hid) { n++; continue; }
        if (w !== i) { for (let q = 0; q < 9; q++) { p[w + q] = p[i + q]; g.N[w + q] = g.N[i + q]; g.C[w + q] = g.C[i + q]; } if (U) for (let q = 0; q < 6; q++) U[w / 3 * 2 + q] = U[i / 3 * 2 + q]; }
        w += 9; }
      if (w < L0) { p.length = w; g.N.length = w; g.C.length = w; if (U) U.length = w / 3 * 2; } }
    return n;
  }
  // the crags of the steep slopes (js/world-prelaz.js: rounds of seven sides, up to 6 m, flat on top): taken over in the same places as outcrops
  // of limestone, two or three rough blocks each, sunk into the slope, with ledges and broken edges
  const cr = []; L.noCrag = (x, z, r) => { cr.push([x, z, r / 1.35]); return true; };
  const OBLA = (() => { const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => { const l = Math.hypot(...v); return v.map(e => e / l); });
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const M = new Map(), mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; let i = M.get(k); if (i === undefined) { const m = V[a].map((v, q) => v + V[b][q]), l = Math.hypot(...m); i = V.push(m.map(e => e / l)) - 1; M.set(k, i); } return i; };
    const out = [{ V: V.slice(), F }]; F = F.flatMap(([a, b, c]) => { const d = mid(a, b), e = mid(b, c), f = mid(c, a); return [[a, d, f], [b, e, d], [c, f, e], [d, e, f]]; }); out.push({ V, F }); return out; })();
  // the clusters of small stones in the grass (a hundred triangles each, a hand high): the builder's own light ones at the same places
  function kamencki(root) {
    let G = null, n = 0; root.traverse((o) => { if (!o.isInstancedMesh || o.castShadow || !o.userData.vb || o.userData.tb || o.geometry.attributes.position.count !== 297) return; const g = o.geometry;
      if (!G) G = API.ownRnd(() => API.btPlantGeo(3, true)); for (const a of ['position', 'normal', 'color']) if (G.attributes[a]) g.setAttribute(a, G.attributes[a]); if (G.index) g.setIndex(G.index); n++; });
    return n;
  }
  function skale(k) {
    const n3 = (x, y, z, s) => { const f = (a, b) => { const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, w = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (p, q) => API.rpHash(p + s, q - s); return lerp(lerp(h(i, j), h(i + 1, j), w), lerp(h(i, j + 1), h(i + 1, j + 1), w), t); }; return (f(x + 5, y) + f(y + 9, z) + f(z + 3, x)) / 3 - 0.5; };
    const { V, F } = OBLA[API.LOD.tier > 0 ? 1 : 0]; let n = 0;
    for (const [x0, z0, r0] of cr) { const q = vrNear(x0, z0), ix = Math.round(x0 * 3), iz = Math.round(z0 * 3), H = (i) => API.rpHash(ix + 7 * i, iz - 3 * i), m = 2 + Math.floor(H(1) * 2);
      for (let j = 0; j < m; j++) { const r = Math.min(r0, 3.6) * (j ? 0.34 + 0.24 * H(j + 2) : 0.62), a = H(j + 9) * TAU, d = j ? r0 * (0.45 + 0.35 * H(j + 5)) : 0, x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; const e = vrNear(x, z); if (e.i >= 0 && e.dd < r + 1.2) continue;
        const y = caGround(x, z), g = k.scen.get(x, z), A = H(j + 13) * TAU, ca = Math.cos(A), sa = Math.sin(A), sx = 1 + 0.35 * H(j + 17), sz = 0.75 + 0.3 * H(j + 19), sy = (j ? 0.8 : 1.05) + 0.4 * H(j + 23), sd = Math.floor(H(j + 29) * 900), f = 0.66 + 0.3 * H(j + 31), til = (H(j + 37) - 0.5) * 0.7;
        const W = V.map((v) => { let u = 1 + 0.75 * n3(v[0] * 1.7, v[1] * 1.7, v[2] * 1.7, sd) + 0.35 * n3(v[0] * 4.1, v[1] * 4.1, v[2] * 4.1, sd + 40), vx = v[0] * sx * u, vz = v[2] * sz * u, vy = v[1] * sy * u; vy = lerp(vy, Math.round(vy * 2.6) / 2.6, 0.7) + til * vx * 0.9 + 0.5 * Math.max(0, v[1]) * n3(v[0] * 2.6 + 9, 0.5, v[2] * 2.6, sd + 77);   // (beds: the limestone breaks along them)
          return [x + (vx * ca - vz * sa) * r, y + (vy - 0.12) * r, z + (vx * sa + vz * ca) * r]; });
        for (const [a, b, c] of F) { const T3 = [W[a], W[b], W[c]]; if (T3.every(p => p[1] < caGround(p[0], p[2]) - 0.15)) continue; const w = f * (0.8 + 0.3 * clamp(((T3[0][1] + T3[1][1] + T3[2][1]) / 3 - y) / r + 0.3, 0, 1)); g.triO(...T3, KAMEN.map(v => v * w), [x, y - 0.1 * r, z]); n++; } } }
    cr.length = 0; k.out.skale7 = n;
  }
  // the road's patches (js/world-cesta.js): fewer of them, their edges uneven, their tone nearer to the asphalt round them, the bitumen's rim only a trace.
  // Only this road's own material: its numbers and three lines of its shader
  let cesta7on = false;
  function cesta7() {
    cr.length = 0; if (cesta7on || !World.cesta || !World.cesta.finish) return; cesta7on = true; const f0 = World.cesta.finish;
    World.cesta.finish = function (o, tex, T) { const r = f0.apply(this, arguments); if (!T || !T.def || T.def.id !== 'koror' || !o || !o.root) return r;
      const S = new Set(); o.root.traverse((m) => { for (const a of [].concat(m.material || [])) if (a.userData && a.userData.cesta === 'asfalt' && a.userData.ceU && a.userData.ceU.uCeX && !a.userData.krpe7) S.add(a); });
      for (const m of S) { m.userData.krpe7 = true; const build = m.onBeforeCompile, key = m.customProgramCacheKey; m.userData.ceU.uCeX.value.w *= 0.6;
        m.onBeforeCompile = function (sh, r1) { build.call(this, sh, r1); const F = sh.fragmentShader, sw = (a, b) => { sh.fragmentShader = sh.fragmentShader.replace(a, b); };
          sw('ceSd = ( ceC.g - 0.5 ) * 0.5;', 'ceSd = ( ceC.g - 0.5 ) * 0.5 - 0.02 + 0.24 * ( ceN3.g - 0.5 ) + 0.3 * ( ceN1.g - 0.5 );');
          sw('mix( 0.56 + uCeA.y * ( 0.36 - 0.9 * uCeX.w ), 1.16 - 0.08 * uCeA.y,', 'mix( 0.79 + 0.06 * uCeA.y + 0.2 * ( ceN2.r - 0.5 ), 1.07,');
          sw('( 1.0 - 0.62 * ceZa )', '( 1.0 - 0.2 * ceZa )'); };
        m.customProgramCacheKey = function () { return key.call(this) + '|krpe7'; }; m.needsUpdate = true; }
      o.krpe7 = S.size; return r; };
  }

  const extra0 = L.extra;
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    const { scen, root, out, P, excluded: ex0 } = k, T = API.T; if (!T || !T.def || T.def.id !== 'koror' || P.sea === null || !out.dyn.water) return;
    okna(scen); skale(k); if (!low()) out.kamni7 = kamencki(root); sea(root, out, P); piers(scen, out.sea); play(scen); palms(k); podnozje(scen); for (const b of blds) house(scen, b, k); out.skrito7 = skrito(scen); out.grmi9 = grmovje(k); if (API.LOD.tier > 0) { materials(k); gozd(root, out); sencePalm(root); night(root, out); } else { bankine(k, false); dovozi(k, false); listi(k); senceLo(root); }   // (NIZKA: no lights, as Zürich's)
    k.excluded = (x, z) => (ex0 && ex0(x, z)) || bare(x, z) > 0.3 || (API.vrLC && API.vrLC(x, z) === 2);   // (the grass banks the chase camera's files lay after this one: none on the gravel, none in the scrub)
    if (World.ext.vPogledu) World.ext.vPogledu(root, out, out.vPogledu = { own: true, still: true });   // (only the plants and the pieces of the ground in the picture are sent: js/world-chamarel.js inView; the same picture)
  };
})();
