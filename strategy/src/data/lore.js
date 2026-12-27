// Религии, товары, постройки, реформы союза, черты, формируемые державы, волны переселений и исторические события.
// ключ: имя|группа|цвет|иконка|год|миссионерство|эффекты
const R = `
hellenic|Римско-эллинская|pagan|#c9b45a|greek-temple|0|0|prestige+3
celtic|Друидизм|pagan|#4f8f5a|triquetra|0|0|unrest-1
germanic|Асатру древняя|pagan|#7a6a4a|thor-hammer|0|0|power+3
norse|Скандинавская вера|pagan|#5f6f8f|thor-hammer|0|0|power+5
slavic|Славянская вера|pagan|#8fae5a|sun|0|0|growth+2
baltic|Ромува|pagan|#6a9a4a|oak|0|0|fort+4
finnic|Вера предков|pagan|#8fb8a8|pine-tree|0|0|unrest-1
thracian|Культ Залмоксиса|pagan|#8a5f8f|wolf-head|0|0|power+3
scythian|Степные культы|pagan|#b0a070|ancient-sword|0|0|power+4
tengri|Тенгрианство|pagan|#6fb0d0|sun-radiations|400|1|power+4
semitic|Ваалы и Баалат|pagan|#b8683f|star-altar|0|0|trade+3
punic|Культ Танит|pagan|#a04f6f|moon|0|0|trade+4
egyptian|Египетская вера|pagan|#d0a03f|ankh|0|0|legit+5
arabian|Древнеаравийская|pagan|#c0a07f|obelisk|0|0|trade+3
berber|Берберские культы|pagan|#a89a5f|ram-profile|0|0|unrest-1
caucasian|Кавказское язычество|pagan|#8f8f6f|mountains|0|0|fort+4
african|Культы предков|pagan|#7f5f3f|totem-mask|0|0|growth+2
jewish|Иудаизм|abrahamic|#4f6fb8|candles|0|0|research+4
christian|Раннее христианство|christian|#e0d8b0|double-fish|33|3|unrest-1
arian|Арианство|christian|#a8b8d8|holy-symbol|325|2|power+3
nestorian|Несторианство|christian|#c8a0c8|split-cross|431|2|trade+4
miaphysite|Миафизитство|christian|#8fa85f|ankh|451|1|legit+5
catholic|Католицизм|christian|#e8d080|cross-mark|1054|2|imperial+4
orthodox|Православие|christian|#b89040|byzantin-temple|1054|2|legit+8
hussite|Гусизм|christian|#c86f4f|holy-grail|1415|1|power+4
lutheran|Лютеранство|christian|#7f9fc8|rose|1517|3|admin+6
reformed|Кальвинизм|christian|#5f7f9f|quill-ink|1536|2|trade+7
sunni|Суннизм|islam|#3f9f5f|samara-mosque|622|3|legit+5
shia|Шиизм|islam|#2f7f5f|crescent-blade|661|2|unrest-1
ibadi|Ибадизм|islam|#7fb07f|crossed-sabres|680|0|trade+5
zoroastrian|Зороастризм|iranian|#e07f3f|fire-shrine|0|1|admin+4
manichean|Манихейство|iranian|#9f5fa0|candle-light|240|2|trade+4
hindu|Индуизм|dharmic|#e89a3f|lotus-flower|0|0|unrest-1
buddhist|Буддизм|dharmic|#f0c85f|lotus|0|2|dipRep+1
sikh|Сикхизм|dharmic|#d8a83f|chakram|1499|1|power+6
secular|Светское государство|secular|#a0a8b0|atom|1793|2|research+6`;
export const RELIGIONS = {}; for (const l of R.trim().split('\n')) { const [k, n, g, c, i, y, z, fx] = l.split('|'); const m = /([a-zA-Z]+)([+-]\d+)/.exec(fx); RELIGIONS[k] = { k, n, g, c, i, y: +y, z: +z, e: { [m[1]]: +m[2] } }; }
export const REL_GROUPS = { pagan: 'Языческие', abrahamic: 'Авраамические', christian: 'Христианство', islam: 'Ислам', iranian: 'Иранские', dharmic: 'Дхармические', secular: 'Светские' };
RELIGIONS.coptic = RELIGIONS.miaphysite;
export const GOODS = { grain: ['Зерно', 'wheat', 1], wine: ['Вино', 'grapes', 1.4], oil: ['Масло', 'olive', 1.35], fish: ['Рыба', 'fried-fish', .9], livestock: ['Скот', 'cow', 1], horses: ['Кони', 'horse-head', 1.5], wool: ['Шерсть', 'wool', 1.2], timber: ['Лес', 'wood-pile', 1], furs: ['Меха', 'bear-head', 1.7], honey: ['Мёд и воск', 'honeypot', 1.2], amber: ['Янтарь', 'gems', 2.2], iron: ['Железо', 'metal-bar', 1.7], copper: ['Медь', 'ore', 1.5], tin: ['Олово', 'minerals', 1.9], silver: ['Серебро', 'coins-pile', 2.6], gold: ['Золото', 'gold-bar', 3.4], salt: ['Соль', 'salt-shaker', 1.5], stone: ['Мрамор', 'stone-block', 1.2], cloth: ['Ткани', 'rolled-cloth', 1.6], cotton: ['Хлопок', 'cotton-flower', 1.5], papyrus: ['Папирус', 'papyrus', 1.7], dates: ['Финики', 'palm-tree', 1.1], incense: ['Благовония', 'incense', 2.5], spices: ['Пряности', 'chili-pepper', 2.6], silk: ['Шёлк', 'spiral-bottle', 2.8], ivory: ['Слоновая кость', 'ivory-tusks', 2.3], coal: ['Уголь', 'coal-pile', 2.2], petroleum: ['Нефть', 'oil-drum', 3.6] };
// постройки: имя, иконка, цена, технология (ключ открытия), эффекты провинции
export const BUILDINGS = {
  temple: { n: 'Храм', i: 'greek-temple', c: 45, u: null, e: { unrest: -1, conv: 25, legit: .1 }, d: 'Утешает подданных и ускоряет обращение.' }, farm: { n: 'Поместье', i: 'barn', c: 50, u: 'farm', e: { growth: 12, cap: 15 }, d: 'Больше хлеба — больше людей.' },
  market: { n: 'Рынок', i: 'shop', c: 60, u: 'market', e: { trade: 30 }, d: 'Доход от торговли и товаров.' }, workshop: { n: 'Мастерские', i: 'anvil', c: 70, u: 'workshop', e: { prod: 30 }, d: 'Производство местных товаров.' },
  road: { n: 'Тракт', i: 'stone-path', c: 55, u: 'road', e: { control: 12, trade: 10, speed: 15 }, d: 'Контроль, торговля и быстрые послы.' }, courthouse: { n: 'Управа', i: 'scales', c: 75, u: 'courthouse', e: { autonomy: -15, unrest: -1 }, d: 'Снижает автономию.' },
  harbor: { n: 'Гавань', i: 'anchor', c: 80, u: 'harbor', coast: 1, e: { trade: 35, growth: 4 }, d: 'Только у моря.' }, library: { n: 'Библиотека', i: 'bookshelf', c: 90, u: 'library', e: { research: 1.2 }, d: 'Даёт науку.' },
  walls: { n: 'Стены', i: 'defensive-wall', c: 90, u: 'walls', e: { fort: 30 }, d: 'Оборона провинции и спокойствие горожан.' }, embassy: { n: 'Посольский двор', i: 'round-table', c: 140, u: 'embassy', cap: 1, e: { influence: .6, opinion: 4 }, d: 'Только в столице. Больше влияния.' },
  cathedral: { n: 'Собор', i: 'church', c: 190, u: 'cathedral', e: { conv: 40, prestige: .08, unrest: -1 }, d: 'Престиж и вера.' }, university: { n: 'Университет', i: 'graduate-cap', c: 230, u: 'university', e: { research: 3.5, culture: 20 }, d: 'Много науки.' },
  bank: { n: 'Банк', i: 'bank', c: 240, u: 'bank', e: { trade: 45, tax: 15 }, d: 'Торговля и налоги.' }, foundry: { n: 'Литейный двор', i: 'furnace', c: 260, u: 'foundry', e: { prod: 40, power: 2 }, d: 'Производство и арсенал.' },
  manufactory: { n: 'Мануфактура', i: 'gears', c: 380, u: 'manufactory', e: { prod: 70 }, d: 'Массовое производство.' }, railway: { n: 'Железная дорога', i: 'steam-locomotive', c: 520, u: 'railway', e: { trade: 60, control: 20, prod: 25, speed: 2 }, d: 'Связывает страну.' }, plant: { n: 'Завод', i: 'factory', c: 800, u: 'plant', e: { prod: 140, growth: 5 }, d: 'Конвейерное производство.' } };
// реформы священного союза (аналог реформ СРИ)
export const REFORMS = [
  { id: 'ting', n: 'Общий сейм', i: 'public-speaker', y: 1, u: null, d: 'Члены союза съезжаются раз в поколение и голосуют.', e: 'Собирается сейм; члены не нападают друг на друга без опалы.' },
  { id: 'peace', n: 'Союзный мир', i: 'peace-dove', y: 120, u: null, d: 'Кровная месть уступает суду главы.', e: 'Члены −2 волнений, +10 отношения между членами.' },
  { id: 'crown', n: 'Священная корона', i: 'imperial-crown', y: 420, u: 'holycrown', d: 'Союз объявляет себя наследником Рима и получает имя Священной империи.', e: 'Глава +15 престижа, +0,5 влияния за каждые 5 членов.' },
  { id: 'chancery', n: 'Имперская канцелярия', i: 'envelope', y: 700, u: null, d: 'Архиканцлер скрепляет указы печатью.', e: 'Глава получает +1 посла и налоговую долю +2 %.' },
  { id: 'bull', n: 'Золотая булла', i: 'eagle-emblem', y: 1150, u: 'electors', d: 'Круг курфюрстов закреплён грамотой с золотой печатью.', e: 'Курфюрстов до семи; их нельзя изгнать; авторитет растёт быстрее.' },
  { id: 'landfriede', n: 'Вечный земский мир', i: 'truce', y: 1350, u: null, d: 'Междоусобицы запрещены навсегда.', e: 'Войны между членами запрещены, кроме опалы.' },
  { id: 'court', n: 'Имперский суд', i: 'gavel', y: 1420, u: null, d: 'Споры о землях решает палата, а не пушки.', e: 'Захваченные земли можно вернуть судом.' },
  { id: 'circles', n: 'Имперские округа', i: 'divided-square', y: 1490, u: null, d: 'Десять округов собирают людей и деньги.', e: 'Глава +25 % мощи от членов союза.' },
  { id: 'penny', n: 'Общая подать', i: 'receive-money', y: 1495, u: null, d: 'Gemeiner Pfennig: платят все, ворчат все.', e: 'Глава получает 6 % дохода членов.' },
  { id: 'relpeace', n: 'Религиозный мир', i: 'holy-symbol', y: 1540, u: 'relpeace', d: 'Cuius regio, eius religio.', e: 'Иная вера членов не снижает авторитет.' },
  { id: 'hereditary', n: 'Наследная корона', i: 'crown', y: 1560, u: null, path: 'c', d: 'Выборы становятся церемонией.', e: 'Титул главы переходит по наследству.' },
  { id: 'eternal', n: 'Вечный сейм', i: 'round-table', y: 1650, u: null, path: 'f', d: 'Сейм больше не расходится: послы членов заседают годами.', e: 'Все члены +10 % дохода и науки; покинуть союз почти невозможно.' },
  { id: 'unity', n: 'Единая держава', i: 'throne-king', y: 1700, u: null, path: 'c', need: 'hereditary', d: 'Renovatio imperii: князья складывают короны.', e: 'Все члены входят в состав государства главы.' },
  { id: 'union', n: 'Наднациональный союз', i: 'stars-stack', y: 1950, u: 'supraunion', path: 'f', need: 'eternal', d: 'Общий рынок, общие суды, общие выборы.', e: 'Победа союза: члены делят науку, доход и славу.' }];
export const TRAITS = { diplomat: ['Прирождённый посол', 'shaking-hands', { envoySpeed: 10, dipRep: 1 }], just: ['Справедливый', 'scales', { unrest: -1, legit: 5 }], greedy: ['Алчный', 'swap-bag', { tax: 8, opinion: -5 }], scholar: ['Книжник', 'open-book', { research: 12 }], cruel: ['Жестокий', 'bloody-sword', { unrest: -2, dipRep: -1 }], pious: ['Благочестивый', 'prayer', { conv: 15, legit: 3 }], schemer: ['Интриган', 'cloak-dagger', { spy: 25, trust: -10 }], builder: ['Строитель', 'hammer-nails', { build: -15 }], generous: ['Щедрый', 'present', { opinion: 10, tax: -4 }], ambitious: ['Честолюбивый', 'laurel-crown', { prestige: 10, aeDecay: -10 }], peaceful: ['Миролюбивый', 'peace-dove', { aeDecay: 20, dipCap: 1 }], martial: ['Воинственный', 'crossed-swords', { power: 12, dipRep: -1 }], sickly: ['Болезненный', 'medicines', { legit: -5 }], charming: ['Обаятельный', 'charm', { marriage: 25, opinion: 6 }], stubborn: ['Упрямый', 'bull-horns', { stabCost: 10, counterspy: 15 }], admin: ['Рачительный', 'abacus', { admin: 12, tax: 4 }] };
// державы, которые можно провозгласить: имя|строй|цвет|год|группы/культуры|опорные регионы|доля|иконка
export const FORMABLES = `
Франция|kingdom|#3455b5|700|french,occitan,norman,gallic2,breton,franconian|gallia|60|fleur-de-lys
Испания|kingdom|#d8a040|900|castilian,catalan,galician,basque|hispania|60|castle
Аль-Андалус|caliphate|#2f8f5f|750|andalusi,maghrebi|hispania|55|samara-mosque
Португалия|kingdom|#2f8f4f|1100|galician|hispania|14|ship-wheel
Великобритания|kingdom|#c93f3f|850|english,welsh,scottish,british_rom,norman|britannia|70|tower-bridge
Ирландия|kingdom|#4faf5f|900|irish|hibernia|65|harp
Италия|kingdom|#4a9f6f|900|italian,sicilian,sardinian|italia|60|roman-shield
Германия|empire|#5a5a5a|900|saxon,bavarian,swabian,franconian,frisian,gothic|germania|60|eagle-emblem
Скандинавия|kingdom|#3f7fcf|1000|swedish,danish,norwegian|scandia|65|crown
Польша|kingdom|#d85a6a|960|polish,pomeranian|polonia|60|eagle-head
Русь|kingdom|#4f7fb8|860|russian|rus|40|trident
Российская империя|empire|#3f6f4f|1550|russian|rus|72|eagle-emblem
Венгрия|kingdom|#5f9f4f|900|hungarian|dacia|45|crown
Румыния|kingdom|#d8b83a|1300|romanian|dacia|45|bull
Болгария|empire|#3f8f5f|680|bulgarian|thracia|45|lion
Сербия|kingdom|#7f6fbf|1150|serbian,bosnian,croatian|illyria|45|double-dragon
Эллада|kingdom|#4f9fd0|700|greek|graecia|75|laurels
Восточная империя|empire|#7f2f8f|395|greek|thracia,anatolia,graecia|62|eagle-emblem
Османская держава|empire|#5f9f4f|1250|turkish,oghuz|anatolia|55|falcon-moon
Грузия|kingdom|#b03f4f|950|kartvelian|armenia|30|jerusalem-cross
Великая Армения|kingdom|#d08f3f|50|armenian|armenia|60|mountains
Иран|empire|#4f8f8f|224|persian,parthian,median,azeri,kurdish|persia|60|lion
Хорасан|kingdom|#6fae8f|800|tajik,persian,karluk,sogdian|transoxiana|55|sunrise
Хиндустан|empire|#e09a4a|319|hindustani,punjabi,rajput,rajasthani,gujarati,marathi|india|50|chakram
Декан|kingdom|#e0793e|600|marathi,telugu,kannada,tamil|india|32|elephant
Аравия|caliphate|#6f9f4f|620|bedouin,arab,yemeni,omani|arabia|55|samara-mosque
Халифат|caliphate|#2f7f3f|632|bedouin,arab,levantine,iraqi|syria,mesopotamia,arabia|50|crescent-blade
Египет|kingdom|#d0b03f|600|egyptian,egyptian_arab,coptic_c|aegyptus|70|great-pyramid
Магриб|kingdom|#af5f3f|800|maghrebi,berber,african_rom|africa|55|star-altar
Эфиопия|empire|#4f9a62|300|habesha|nubia|28|lion
Нубия|kingdom|#c08b2f|100|nubian|nubia|34|great-pyramid
Литва|duchy|#c8a24a|1200|lithuanian,latvian,prussian|baltica|60|mounted-knight
Финляндия|kingdom|#d6e0ea|1200|finnish,estonian|scandia|22|bear-head
Туркестан|horde|#4f9fa0|700|karluk,oghuz,kipchak|transoxiana|50|bow-arrow
Великая Степь|horde|#c9a070|200|sarmatian,scythian,alan,kipchak,pecheneg,hunnic,mongol,khazar|steppe|55|horse-head`.trim().split('\n').map(l => { const [n, g, c, y, cu, rg, sh, e] = l.split('|'); return { n, g, c, y: +y, cu: cu.split(','), rg: rg.split(','), sh: +sh / 100, e }; });
// волны переселений: год|имя|строй|культура|вера|цвет|иконка|регион старта|цели|сила|провинций
export const WAVES = `
260|Готы Причерноморья|tribe|eastgermanic|germanic|#4a6fa8|raven|steppe|dacia,thracia|1.5|5
290|Франки|tribe|rhenish|germanic|#5f6fb8|two-handed-sword|germania|gallia|1.5|5
374|Гунны|horde|hunnic|tengri|#a04f3f|bow-arrow|steppe|dacia,germania,polonia,rus|2.6|14
406|Вандалы и аланы|horde|eastgermanic|arian|#b07a30|horse-head|gallia|hispania,africa|1.9|8
440|Англосаксы|tribe|ingvaeonic|germanic|#a83a3a|bowie-knife|germania|britannia|1.7|7
450|Эфталиты|horde|saka|buddhist|#c0a0d0|crossed-sabres|transoxiana|persia,india|1.9|8
488|Остготы|kingdom|eastgermanic|arian|#4f8fb8|eagle-head|illyria|italia|1.7|7
545|Склавины|tribe|venedic|slavic|#6f9f5f|sickle|rus|illyria,graecia,polonia,bohemia|1.8|13
565|Аварский каганат|horde|hunnic|tengri|#8f6f4f|mounted-knight|steppe|dacia,illyria,bohemia|2.1|9
568|Лангобарды|tribe|suebian|arian|#c9b38a|battered-axe|dacia|italia|1.7|6
633|Праведный халифат|caliphate|bedouin|sunni|#2f7f3f|crescent-blade|arabia|syria,mesopotamia,persia,aegyptus,africa|4.2|44
650|Хазарский каганат|horde|khazar|tengri|#8f8fc0|falcon-moon|steppe|steppe,rus|1.9|9
681|Дунайские болгары|horde|hunnic|tengri|#3f8f5f|horse-head|steppe|thracia|1.8|5
715|Мусульманская Испания|caliphate|andalusi|sunni|#3faf7f|crossed-sabres|africa|hispania|2.4|15
870|Великая армия викингов|kingdom|danish|norse|#5a7f9f|drakkar|scandia|britannia,hibernia,gallia|1.9|6
895|Мадьяры|horde|hungarian|tengri|#5f9f4f|bow-arrow|steppe|dacia|2.2|9
1040|Сельджуки|horde|oghuz|sunni|#b86f4f|wolf-head|transoxiana|persia,mesopotamia,anatolia,armenia|3|26
1055|Половцы|horde|kipchak|tengri|#d0b050|bow-string|steppe|steppe|2|12
1147|Альмохады|caliphate|berber|sunni|#b05f5f|star-altar|africa|africa,hispania|2|12
1175|Гуридский султанат|kingdom|tajik|sunni|#7f9f5f|mountains|transoxiana|india|2.1|13
1222|Монгольская империя|horde|mongol|tengri|#6f8fbf|sun-radiations|transoxiana|transoxiana,persia,steppe,rus,mesopotamia|4.8|52
1302|Османы|duchy|turkish|sunni|#5f9f4f|falcon-moon|anatolia|anatolia,thracia,graecia|2.4|15
1372|Тимуриды|horde|karluk|sunni|#4f9fa0|crossed-sabres|transoxiana|transoxiana,persia,mesopotamia|3|24
1501|Сефевиды|kingdom|azeri|shia|#c04f4f|lion|persia|persia,armenia|2.4|14
1526|Великие Моголы|empire|karluk|sunni|#5fae7f|elephant|transoxiana|india|2.8|22`.trim().split('\n').map(l => { const [y, n, g, c, r, col, e, st, tg, s, k] = l.split('|'); return { y: +y, n, g, c, r, col, e, st, tg: tg.split(','), s: +s, k: +k }; });
export const REGION_NAMES = { italia: 'Италия', gallia: 'Галлия', hispania: 'Испания', britannia: 'Британия', hibernia: 'Ирландия', germania: 'Германия', bohemia: 'Богемия', polonia: 'Польша', baltica: 'Балтика', scandia: 'Скандинавия', rus: 'Русь', steppe: 'Великая степь', dacia: 'Дакия', illyria: 'Иллирия', thracia: 'Фракия', graecia: 'Греция', anatolia: 'Анатолия', armenia: 'Кавказ', syria: 'Сирия', mesopotamia: 'Месопотамия', persia: 'Персия', transoxiana: 'Мавераннахр', india: 'Индия', arabia: 'Аравия', aegyptus: 'Египет', africa: 'Магриб', nubia: 'Нубия и Сахель' };
export const TERRAIN = { plains: ['Равнины', 'field'], hills: ['Холмы', 'peaks'], mountains: ['Горы', 'mountains'], forest: ['Леса', 'pine-tree'], taiga: ['Тайга', 'pine-tree'], steppe: ['Степь', 'high-grass'], drylands: ['Сухие земли', 'cactus'], desert: ['Пустыня', 'desert'] };
