// Государства двух сценариев. ТЕГ|Имя|цвет|строй|эмблема|сюзерен|правитель,возраст
export const GOV = {
  tribe: { n: 'Племя', t: 'Вождь', legit: 0, admin: -15, cap: 40, el: 0 }, kingdom: { n: 'Королевство', t: 'Король', legit: 5, admin: 0, cap: 90 }, empire: { n: 'Империя', t: 'Император', legit: 5, admin: 10, cap: 190 },
  republic: { n: 'Республика', t: 'Консул', legit: 0, admin: 8, cap: 70, term: 96 }, city: { n: 'Вольный город', t: 'Бургомистр', legit: 0, admin: 15, cap: 30, term: 96 }, theocracy: { n: 'Теократия', t: 'Первосвященник', legit: 5, admin: 5, cap: 60, elect: 1 },
  horde: { n: 'Орда', t: 'Хан', legit: 0, admin: -20, cap: 110 }, duchy: { n: 'Герцогство', t: 'Герцог', legit: 0, admin: 3, cap: 60 }, caliphate: { n: 'Халифат', t: 'Халиф', legit: 10, admin: 5, cap: 170 },
  constitutional: { n: 'Конституционная монархия', t: 'Монарх', legit: 12, admin: 18, cap: 210 }, democracy: { n: 'Демократия', t: 'Президент', legit: 10, admin: 22, cap: 220, term: 48 }, dictatorship: { n: 'Диктатура', t: 'Вождь', legit: -10, admin: 22, cap: 240 }, supra: { n: 'Союзное государство', t: 'Председатель', legit: 15, admin: 25, cap: 600, term: 60 } };
const hash = s => { let h = 7; for (const c of s) h = h * 31 + c.charCodeAt(0) >>> 0; return h; };
const AUTOC = ['#a87a54', '#6a8caa', '#8a9c5c', '#b06a6a', '#8c78ac', '#5c9484', '#c0a060', '#7a7a9c'], AUTOE = { theocracy: ['gothic-cross', 'jerusalem-cross', 'key', 'church', 'cross-flare', 'holy-grail'], city: ['castle', 'tower-flag', 'stairs-goal', 'key', 'defensive-wall'], republic: ['linked-rings', 'galley', 'laurels'], duchy: ['lion', 'eagle-head', 'stag-head', 'boar', 'bull', 'castle', 'tower-flag', 'trefoil-lily', 'oak', 'griffin-symbol', 'wolf-head', 'ram', 'scallop', 'round-star'] };
const S1 = `
ROM|Рим|#9c1f2e|empire|eagle-emblem||Октавиан Август,63
PAR|Парфия|#c7913a|empire|horse-head||Фраат V,28
MAU|Мавретания|#b9a14a|kingdom|elephant-head|ROM|Юба II,48
JUD|Иудея|#d9d2a6|kingdom|candles|ROM|Ирод Архелай,23
NAB|Набатея|#c4684f|kingdom|desert-camp||Арета IV,38
CAP|Каппадокия|#8f7fb8|kingdom|horse-head|ROM|Архелай,55
COM|Коммагена|#5c93a8|kingdom|lion|ROM|Антиох III,40
PON|Понт|#3f7d76|kingdom|star-swirl|ROM|Пифодорида,31
THR|Фракия|#5d7f3f|kingdom|horse-head|ROM|Реметалк I,50
LYC|Ликийский союз|#4f86b5|republic|lyre|ROM|Ликиарх Опрамоас,45
BOS|Боспор|#6aa7a0|kingdom|trident|ROM|Динамия,60
OLB|Ольвия|#79b0c9|city|dolphin||Архонт Аристократ,44
ARM|Армения|#c2703d|kingdom|mountains||Тигран IV,37
IBE|Иберия|#a8b56b|kingdom|grapes||Фарасман I,30
COL|Колхида|#7fb08a|kingdom|ram|ROM|Полемон,24
ALB|Албания|#9c8f5e|kingdom|fire-bowl||Зобер,40
ADI|Адиабена|#b28bb0|kingdom|scorpion|PAR|Изат I,42
OSR|Осроена|#cfa56a|kingdom|crescent-blade|PAR|Абгар V,30
ATP|Атропатена|#d07b4f|kingdom|fire-shrine|PAR|Артабан,25
CHC|Харакена|#6fa0b0|kingdom|ship-bow|PAR|Абинергаос I,33
ELY|Элимаида|#a7748a|kingdom|bull|PAR|Камнаскир,45
PRS|Персида|#7a95c9|kingdom|sun-priest|PAR|Набед,39
SKS|Сакастан|#b5a03d|kingdom|bow-arrow|PAR|Гондофар,27
KHW|Хорезм|#4a9c8c|kingdom|falcon-moon||Артав,35
SOG|Согдиана|#5b8bd0|republic|camel|KAN|Ихшид Гиркод,50
KAN|Кангюй|#8a7a4c|horde|bow-string||Ябгу Канцзюй,44
WUS|Усуни|#6f8f5a|horde|wolf-head||Гуньмо Ичими,38
DAV|Давань|#c99c62|kingdom|horse-head||Чаньфын,47
SHL|Кашгар|#9d7f9f|kingdom|lotus|WUS|Чэнда,40
KUS|Кушаны|#d3b04a|kingdom|elephant||Герай,45
IGR|Индо-греки|#7aa6d6|kingdom|elephant-head||Стратон II,58
ISC|Индо-скифы|#8fae4d|kingdom|mounted-knight||Азес II,49
KSM|Кашмир|#a0c4b8|kingdom|lotus-flower||Меван,41
KUN|Кунинды|#b8895e|republic|deer||Амогхабхути,52
YAU|Яудхея|#c65f5f|republic|spears||Махараджа-сенапати,43
MTH1|Матхура|#a86ab0|kingdom|chakram||Раджувула,50
PNC|Панчала|#d99a4e|kingdom|sun||Индрамитра,46
CHD|Чеди|#69977c|kingdom|tiger-head||Чедираджа,40
MLV|Малава|#8d6bb8|republic|shield||Гана-мукхья,48
KSP|Западные кшатрапы|#5fa0a0|kingdom|ship-wheel||Абхирака,44
SAT|Сатаваханы|#e0793e|empire|elephant||Гаутама Сатакарни,51
CHL|Чола|#d8b23a|kingdom|tiger||Караикала,30
CHR|Чера|#4f8f4a|kingdom|bow-arrow||Нетунчералатан,48
HIM|Химьяр|#b34f3c|kingdom|incense||Шаммар,42
SAB|Саба|#d0a24b|kingdom|moon||Илишарах Яхдуб,55
HDR|Хадрамаут|#8b9b6a|kingdom|incense||Илиазз Ялут,37
GRR|Герра|#5c7fa0|republic|pearl-necklace||Старейшина Абд-Алат,50
MGN|Маган|#a08f70|tribe|sailboat||Малик бен Фахм,46
THM|Самуд|#b58d5c|tribe|camel-head||Лихьян,39
AKS|Аксум|#4f9a62|kingdom|obelisk||Зоскал,33
MER|Куш|#c08b2f|kingdom|great-pyramid||Кандака Аманишакето,51
BLE|Блеммии|#7c5a3c|tribe|bow-arrow||Исемне,35
GRM|Гараманты|#c9b26b|kingdom|chariot||Масинисса Гарамский,41
GAE|Гетулы|#9a8c55|tribe|horse-head||Такфаринат,20
NSM|Насамоны|#b7a27b|tribe|snake||Асбит,43
CAT|Катувеллауны|#3f72b0|tribe|boar-tusks||Тасциован,52
TRI|Тринованты|#6fb0d0|tribe|wheat||Аддедомар,49
ICE|Ицены|#c9a13b|tribe|horse-head||Антедиос,40
ATR|Атребаты|#5a9c5a|tribe|vine-leaf|ROM|Тинкомар,45
DOB|Добунны|#8ab07c|tribe|triquetra||Антед,38
DUM|Думнонии|#4e7a6a|tribe|metal-bar||Гереон,44
COR1|Кориелтавы|#a5b56a|tribe|boar||Воленос,47
BRI|Бриганты|#7a5fa0|tribe|crown||Картивел,42
SIL|Силуры|#9a4a4a|tribe|wolf-howl||Луэрн,36
ORD|Ордовики|#6a6f80|tribe|hammer-drop||Кинфан,41
VOT|Вотадины|#8c8f4a|tribe|stone-tower||Падарн,39
CAL|Каледоны|#3d5c80|tribe|stag-head||Калгак Старый,46
ULA|Улады|#c43c3c|tribe|fist||Конхобар мак Несса,40
CON|Коннахт|#4f7fd0|tribe|bull||Медб,34
LAG|Лагин|#5faf5f|tribe|harp||Месгегра,43
MUN|Муман|#8f7fd6|tribe|triquetra||Ку Рои,45
MRB|Маркоманны|#7b2d3a|kingdom|wolf-head||Маробод,31
QUA|Квады|#a4614c|tribe|ram||Тудр,38
HMD|Гермундуры|#5f8a4c|tribe|oak||Вибилий,33
SEM|Семноны|#3f6f4f|tribe|holy-oak||Масуос,55
LAN|Лангобарды|#c9b38a|tribe|battered-axe||Агион,35
LUG|Лугии|#6b5a88|tribe|triple-claws||Ванний,24
BGN|Бургунды|#d1905a|tribe|bear-head||Гибих Древний,42
VAN|Вандалы|#b07a30|tribe|two-handed-sword||Визимар,40
GOT|Готы|#4a6fa8|tribe|raven||Берих,48
RUG|Ругии|#7fa8a0|tribe|sailboat||Флаккитей,39
ANG|Англы|#d06a5a|tribe|horse-head||Витта,37
SAX|Саксы|#a83a3a|tribe|bowie-knife||Видукинд Древний,44
CIM|Кимвры|#6f7f8f|tribe|bull-horns||Лугий,50
HER|Херуски|#c24a30|tribe|stag-head||Сегимер,45
CHT|Хатты|#8a5a36|tribe|cat||Укромер,40
SUG|Сугамбры|#a08030|tribe|spears||Мелон,43
FRI|Фризы|#5f9fd6|tribe|lily-pads||Малориг,29
CHU|Хавки|#4c8f8f|tribe|fishing-boat||Ганнаск,30
DAN|Даны|#c0504a|tribe|swan||Скьёльд,47
GAU|Гауты|#c9b040|tribe|ram||Геат,42
SUI|Свионы|#3f7fbf|tribe|drakkar||Фрейр Ингви,38
NRI|Раумы|#7f9fbf|tribe|bear-head||Нор,45
FEN|Фенны|#8fb0a0|tribe|deer||Каве,50
AES|Эстии|#d6b85a|tribe|sun||Видевут,55
VEN|Венеды|#6f9f5f|tribe|birch-trees||Боян Старый,49
BAS|Бастарны|#5f6f9f|tribe|battle-axe||Делдон,41
DAC|Даки|#7f4f8f|kingdom|dragon-head||Котизон,58
COS|Костобоки|#9f7f6f|tribe|sickle||Пиепор,36
IAZ|Языги|#c98f8f|horde|mounted-knight||Занатик,33
ROX|Роксоланы|#a8b0b0|horde|chain-mail||Тасий,47
AOR|Аорсы|#d6c070|horde|horseshoe||Фарзой,30
SIR|Сираки|#b8704a|horde|spear-feather||Зорсин,35
SCY|Скифы|#5f8f8f|kingdom|bow-arrow||Палак II,44
BUD|Будины|#6f7f4f|tribe|fox-head||Колаксай,46
THY|Тиссагеты|#8f9f7f|tribe|wood-axe||Тагимасад,40
MAS|Массагеты|#c0a890|horde|sun||Спаргапис,42`;
const S2 = `
BIL|Биллунги|#3f6f8f|duchy|horse-head||Бернхард I Биллунг,50
SAC|Королевский домен|#4f7f4f|duchy|eagle-emblem||Оттон III,20
STA|Штаде|#a85a48|duchy|||Генрих Добрый,40
VRD|Ферден|#9a78a8|theocracy|||Бернхар II,45
MIN|Минден|#7c8890|theocracy|||Рамвард,50
OSN|Оснабрюк|#7a74b0|theocracy|||Одилульф,48
MUN|Мюнстер|#a39a62|theocracy|||Свидгер,50
PAD|Падерборн|#cdbf6a|theocracy|||Ретар,55
HIL|Хильдесхайм|#d08a68|theocracy|||Бернвард,40
HLB|Хальберштадт|#5f7f7a|theocracy|||Арнульф,42
COV|Корвей|#6f93c4|theocracy|||Тиатмар,50
ESS|Эссен|#a3884a|theocracy|||Матильда,51,f
QUE|Кведлинбург|#8fa590|theocracy|||Адельгейда,23,f
WER|Верль|#58a07c|duchy|||Герман I,25
NOM|Нортхайм|#6a5654|duchy|||Зигфрид I,44
ASC|Асканы|#5c8470|duchy|||Эсико Балленштедтский,20
NMK|Северная марка|#52b8a8|duchy|||Лотарь Вальбек,55
LUS|Лужицкая марка|#7f9c4c|duchy|||Геро II,30
ZEI|Цайц|#c98a98|theocracy|||Гуго II,45
HES|Конрадины|#8c86c0|duchy|||Гебхард,30
HRS|Херсфельд|#c87aa0|theocracy|||Бернхар,45
FUL|Фульда|#575a96|theocracy|||Эрканбальд,50
LRS|Лорш|#86b87c|theocracy|||Верингер,50
SPE|Шпейер|#c2aa7e|theocracy|||Рупрехт,45
WUR|Вюрцбург|#86c4cc|theocracy|||Генрих I,40
EIC|Айхштетт|#d88090|theocracy|||Мегингауд,50
SCW|Швайнфурт|#ac5868|duchy|||Генрих Швайнфуртский,25
EZZ|Эццонены|#8c84a8|duchy|||Эццо,45
JUL|Юлих|#bdb98a|duchy|||Герхард I,35
KLE|Клеве|#a8729a|duchy|||Рутгер I,30
GEL|Гамаланд|#bc6468|duchy|||Балдерик,35
UTR|Утрехт|#945a58|theocracy|||Ансфрид,60
HOL|Голландия|#90b060|duchy|||Дирк III,18
BRB|Лёвен|#8878c8|duchy|||Ламберт I,50
HAI|Геннегау|#94689c|duchy|||Ренье IV,45
NAM|Намюр|#9ca05c|duchy|||Альберт I,40
LUI|Льеж|#dcc48a|theocracy|||Ноткер,65
CBR|Камбре|#8a9c80|theocracy|||Эрлуин,45
LUX|Люксембург|#8f7a62|duchy|lion||Генрих I,35
MTZ|Мец|#629490|theocracy|||Адальберон II,42
TUL|Туль|#8aae66|theocracy|||Бертольд,45
VDN|Верден|#d09a54|theocracy|||Хаймон,45
SBG|Страсбург|#b2bd6c|theocracy|||Видеральд,50
ELS|Эльзас|#6670c0|duchy|||Эберхард,40
BSL|Базель|#c4b4d4|theocracy|||Адальберо II,40
ZAR|Брейсгау|#9cbd88|duchy|||Бертольд,25
HAB|Габсбурги|#c04c4c|duchy|lion||Ланцелин,45
WLF|Вельфы|#84a090|duchy|lion||Вельф II,30
ELW|Эльванген|#6a9466|theocracy|||Гартман,45
KST|Констанц|#6f9076|theocracy|||Ламберт,50
SGL|Санкт-Галлен|#6a9e98|theocracy|bear-head||Керхо,45
CUR|Кур|#93807a|theocracy|||Вальдо,45
AUG|Аугсбург|#639ac4|theocracy|||Зигфрид,45
FRE|Фрайзинг|#c0bf70|theocracy|||Готтшальк,50
EBR|Эберсберг|#906c5e|duchy|boar||Ульрих,40
PAS|Пассау|#b59a92|theocracy|wolf-head||Кристиан,50
BRX|Бриксен|#cc6090|theocracy|||Альбуин,50
TRN|Трент|#d49cbe|theocracy|||Ульрих I,45
STY|Карантанская марка|#cc6c70|duchy|||Адальберо Эппенштейн,20
KRA|Крайнская марка|#7484a4|duchy|||Вальтилон,40
RUY|Руяне|#74ccae|tribe|||Крут,40
HEV|Гавеляне|#6f98a8|duchy|||Прибислав,35
MIL|Милан|#cf9450|theocracy|snake-totem||Арнульф II,45
COM|Комо|#7ebc70|theocracy|||Эберхард,45
CRM|Кремона|#5f80a4|theocracy|||Одерик,50
PMA|Парма|#b45878|theocracy|||Зигфрид II,45
CAN|Каносса|#ae9c98|duchy|castle||Тедальд,55
RVN|Равенна|#d898d0|theocracy|||Лев,50
AQL|Аквилея|#5c8078|theocracy|||Иоанн IV,45
TUR|Турин|#6c9eb4|duchy|bull||Ольдерико Манфреди II,25
MNF|Монферрат|#a06c84|duchy|||Вильгельм III,30
GEN|Генуэзская марка|#a87464|duchy|||Адальберт Оберто,40
SAV|Савойя|#cfc36a|duchy|jerusalem-cross|ARL|Гумберт Белорукий,20
VIE|Альбон|#96c0cc|duchy|dolphin|ARL|Гиг I,30
BSN|Франш-Конте|#6c5c58|duchy|||Отто-Гильом,38
BAV|Бавария|#6fa8dc|duchy|lion||Генрих IV,27
SWA|Швабия|#d9b83a|duchy|stag-head||Герман II,40
FRC|Франкония|#b5533c|duchy|tower-flag||Конрад Салический,20
ULO|Верхняя Лотарингия|#cc9e4a|duchy|eagle-emblem||Дитрих I,35
LLO|Нижняя Лотарингия|#9a7fc0|duchy|lion||Оттон Нижнелотарингский,30
BOH|Чехия|#a3364a|duchy|lion||Болеслав III,35
AUS|Восточная марка|#d64f4f|duchy|flat-platform||Генрих I Бабенберг,30
CRT|Каринтия|#d99f5a|duchy|lion||Оттон Вормсский,52
MEI|Мейсен|#5a5a6f|duchy|crossed-swords||Эккехард I,40
THU|Тюрингия|#8fb8d0|duchy|lion||Вильгельм II,38
FRS|Фризия|#5f9fd6|republic|lily-pads||Поземс Арнульф,45
MGD|Магдебург|#c0c0d0|theocracy|gothic-cross||Гизилер,55
HAM|Бремен-Гамбург|#c04040|theocracy|key||Либенций I,50
KOL|Кёльн|#e0dcd0|theocracy|jerusalem-cross||Гериберт,30
MAI|Майнц|#b03038|theocracy|cartwheel||Виллигис,60
TRE|Трир|#d8d8e8|theocracy|gothic-cross||Лудольф,50
SLZ|Зальцбург|#e0a04a|theocracy|salt-shaker||Хартвиг,45
VER|Верона|#7fa04a|duchy|stairs-goal||Оттон Веронский,40
ITA|Ивреа|#4a9f6f|kingdom|imperial-crown||Ардуин Иврейский,45
TUS|Тоскана|#c97f3a|duchy|fleur-de-lys||Гуго Великий,47
SPO|Сполето|#a0785a|duchy|scallop||Адемар,35
PAP|Папская область|#ead9a0|theocracy|house-keys||Сильвестр II,55
VEN|Венеция|#2f7f7a|republic|galley||Пьетро II Орсеоло,39
BNV|Беневент|#8f6fa0|duchy|boar||Пандульф II,40
SIC|Сицилия|#5fae7f|kingdom|heavy-thorny-triskelion|FAT|Джафар аль-Кальби,30
SRD|Сардиния|#b8b8a0|kingdom|ram-profile||Судья Салусий,44
FRA|Франция|#3455b5|kingdom|fleur-de-lys||Роберт II Благочестивый,28
NOR|Нормандия|#c23b4b|duchy|lion|FRA|Ричард II,37
FLA|Фландрия|#d8c04a|duchy|lion|FRA|Балдуин IV,20
CHM|Блуа-Шампань|#5f8fd8|duchy|grapes|FRA|Тибо II,15
ANJ|Анжу|#7a4fa0|duchy|trefoil-lily|FRA|Фульк III Нерра,30
BRG|Бургундия|#8a2f4f|duchy|wine-bottle|FRA|Генрих Великий,54
BRE|Бретань|#d0d0d0|duchy|triquetra||Жоффруа I,20
AQT|Аквитания|#c98a4f|duchy|lion|FRA|Гильом V,31
GAS|Гасконь|#e0a83a|duchy|wheat||Бернар Гильом,20
TOU|Тулуза|#b8302f|duchy|cross-flare|FRA|Гильом III,30
ARL|Арелат|#a89f3a|kingdom|imperial-crown||Рудольф III,30
BAR|Барселона|#e0c040|duchy|bat-wing||Рамон Боррель,28
NAV|Наварра|#a02f3f|kingdom|linked-rings||Гарсия II,36
LEO|Леон|#b86fb0|kingdom|lion||Альфонсо V,6
CAS|Кастилия|#d8a040|duchy|castle|LEO|Санчо Гарсия,35
COR|Кордовский халифат|#2f8f5f|caliphate|crescent-blade||Хишам II,34
ENG|Англия|#c93f3f|kingdom|dragon-head||Этельред II,34
SCO|Альба|#3f6fb0|kingdom|lion||Кеннет III,33
STR|Стратклайд|#6f9f8f|kingdom|salmon||Оуэн Лысый,30
GWY|Гвинед|#c0503f|kingdom|dragon-head||Кинан ап Хивел,35
DEH|Дехейбарт|#6fae5f|kingdom|leek||Эдвин ап Эйнион,30
ORK|Оркни|#5a7f9f|duchy|drakkar||Сигурд Толстый,40
DUB|Дублин|#6fafaf|kingdom|drakkar||Сигтрюгг Шёлкобородый,30
LEI|Ленстер|#5faf5f|kingdom|harp||Маэл Морда,35
MNS|Манстер|#4f6fc0|kingdom|crown||Бриан Бору,59
CNT|Коннахт|#5f7fd0|kingdom|oak||Катал мак Конхобар,45
MTH|Миде|#8f8f5f|kingdom|round-star||Маэл Сехнайлл,51
ULS|Ольстер|#c0a04f|kingdom|fist||Эохайд,40
DEN|Дания|#b92f3a|kingdom|raven||Свен Вилобородый,40
NRW|Норвегия|#7f9fc8|kingdom|battle-axe|DEN|Эйрик Хаконарсон,36
SWE|Швеция|#3f7fcf|kingdom|crown||Олаф Шётконунг,20
GTL|Гёталанд|#c9b040|tribe|ram|SWE|Рагнвальд Ульфссон,35
FIN|Суоми|#d6e0ea|tribe|bear-head||Лалли,40
KRL|Карелы|#9f5f4f|tribe|bow-arrow||Вяйнё,50
EST|Эсты|#5f8fae|tribe|raven||Лембит Старый,42
LAT|Латгалы|#a04f5f|tribe|sun||Висвалд,39
LTH|Литва|#c8a24a|tribe|mounted-knight||Нетимер,40
PRU|Пруссы|#4f4f5f|tribe|eagle-head||Криве Кульвай,55
OBO|Ободриты|#5f9f7f|duchy|bull||Мстислав Мекленбургский,40
VEL|Лютичи|#9f6f3f|republic|fire-shrine||Вече Радегоста,50
POM|Поморяне|#4f8fa0|duchy|griffin-symbol||Земомысл,35
POL|Польша|#d85a6a|duchy|eagle-emblem||Болеслав Храбрый,33
HUN|Венгрия|#5f9f4f|kingdom|jerusalem-cross||Иштван I,25
CRO|Хорватия|#d04f3f|kingdom|empty-chessboard||Светослав Суронья,45
DUK|Дукля|#7f6fbf|duchy|double-dragon||Йован Владимир,25
BUL|Болгария|#3f8f5f|empire|lion||Самуил,55
BYZ|Византия|#7f2f8f|empire|eagle-emblem||Василий II,42
KIE|Киевская Русь|#4f7fb8|kingdom|trident||Владимир Святославич,40
NOV|Новгород|#d0a86a|republic|bear-head|KIE|Ярослав Владимирович,22
POK|Полоцк|#8fa0b0|duchy|mounted-knight|KIE|Брячислав Изяславич,15
VBU|Волжская Булгария|#5faf8f|kingdom|winged-sword||Мумин,45
MRD|Мордва|#a08f5f|tribe|honeypot||Пургаз Древний,44
BSK|Башкиры|#c0b080|tribe|beehive||Масем-хан,40
KHZ|Хазария|#8f8fc0|kingdom|candles||Георгий Цуло,45
PEC|Печенеги|#c9a070|horde|horse-head||Тимарь,38
OGZ|Огузы|#b86f4f|horde|wolf-head||Али-ябгу,42
KPC|Кипчаки|#d0b050|horde|bow-string||Инал-хан,40
KMK|Кимаки|#7f9f6f|horde|falcon-moon||Байгур-каган,48
ALN|Алания|#9f4f4f|kingdom|tiger-head||Гавриил,40
KSG|Касоги|#6f9f4f|tribe|crossed-swords||Редедя,30
GEO|Грузия|#b03f4f|kingdom|jerusalem-cross||Баграт III,40
TFL|Тифлис|#7fae9f|city|bridge||Али ибн Джафар,45
ANI|Ани|#d08f3f|kingdom|lion||Гагик I,50
VAS|Васпуракан|#c0705f|kingdom|eagle-head||Гурген-Хачик,48
SRV|Ширван|#5f9fb0|kingdom|deer||Язид II,45
SRR|Дербент|#8f8f7f|duchy|defensive-wall||Маймун,40
RWD|Раввадиды|#a08fbf|duchy|fire-bowl||Мамлан II,38
MRW|Марваниды|#7f8f4f|duchy|tower-flag||Мумаххид ад-Даула,35
UQA|Укайлиды|#bfa05f|duchy|scorpion|BUY|Кирваш ибн Мукаллад,25
HMD1|Хамданиды|#9f5f8f|duchy|lion|FAT|Лулу,55
ABB|Багдадский халифат|#2f2f3f|caliphate|crescent-blade|BUY|аль-Кадир,53
BUY|Буиды|#c08f2f|kingdom|lion||Баха ад-Даула,40
ZIY|Зияриды|#7f5f3f|duchy|bear-face||Кабус ибн Вушмагир,55
GAZ|Газневиды|#d6643a|empire|elephant||Махмуд Газневи,29
KRH|Караханиды|#4f9fa0|empire|bow-arrow||Ахмад-хан,45
KHR|Хорезмшахи|#6fbfa0|kingdom|falcon-moon||Мамун II,30
GHU|Гур|#8f9fa0|duchy|mountains|GAZ|Мухаммад ибн Сури,45
MKR|Мекран|#b8a08f|duchy|desert|GAZ|Маадан,40
FAT|Фатимиды|#3f9f3f|caliphate|star-altar||аль-Хаким,15
ZIR|Зириды|#b8b04f|kingdom|horse-head|FAT|Бадис ибн Мансур,20
MGW|Зената|#a08050|tribe|camel-head|COR|Зири ибн Атыйя,50
BGW|Бергвата|#6f8f6f|tribe|ram||Абу Мансур Иса,45
MEC|Мекка|#dfe0b0|duchy|samara-mosque|FAT|Абуль-Футух,40
QRM|Карматы|#af5f5f|republic|crossed-swords||Совет Икданийя,50
OMN|Оман|#d05f4f|theocracy|crossed-sabres||аль-Халиль ибн Шадан,45
HDM|Хадрамаут|#8b9b6a|tribe|incense||Сеид Ахмад,47
ZYD|Зиядиды|#c09f6f|duchy|sailboat||Абуль-Джайш,30
YFR|Яфуриды|#9f7f3f|duchy|desert-camp||Абдаллах ибн Кахтан,45
MAK|Макурия|#c08b2f|kingdom|ankh||Рафаил,40
ALO|Алодия|#a0603f|kingdom|church||Базиль,43
ETH|Эфиопия|#4f9a62|kingdom|lion||Дегна-Джан,45
BEJ|Беджа|#7c5a3c|tribe|camel||Хадараб,40
ADL|Адаль|#6f8fbf|duchy|crossed-sabres||Имам Зейлы,42
GAO|Гао|#c0a040|kingdom|river||Дья Коссой,45
GHA|Гана|#e0b83a|kingdom|gold-bar||Гана Бесси,50
KNM|Канем|#8f6f4f|kingdom|horse-head||Думама,40
SHA|Хинду-шахи|#e09a4a|kingdom|bull||Анандапала,45
KSM|Кашмир|#a0c4b8|kingdom|lotus-flower||Дидда,60
MLT|Мултан|#7f9f3f|duchy|sun|GAZ|Дауд,40
SND|Синд|#5f8f7f|duchy|crescent-blade||Хаббарид Умар,45
TMR|Томара|#c65f5f|kingdom|metal-bar||Джайпал Томар,40
CHH|Чаухан|#d0564a|kingdom|chakram||Виграхараджа II,40
PRT|Пратихара|#9f8fcf|kingdom|sun||Раджьяпала,45
CND|Чандела|#b87fa0|kingdom|lion||Видьядхара,30
PRM|Парамара|#6f9f8f|kingdom|book-cover||Синдхурадж,40
GUJ|Соланки|#5fa0c0|kingdom|rooster||Чамундараджа,40
WCH|Западные Чалукья|#e0793e|empire|boar||Сатьяшрая,40
CHO|Чола|#d8b23a|empire|tiger||Раджараджа I,50
CHR|Чера|#4f8f4a|kingdom|bow-arrow|CHO|Бхаскара Рави Варман,40`;
const S3 = `
BOH|Богемия|#a3364a|kingdom|lion||Карл IV,40
KOL|Кёльн|#e0dcd0|theocracy|jerusalem-cross||Вильгельм фон Геннеп,46
MAI|Майнц|#b03038|theocracy|cartwheel||Герлах фон Нассау,34
TRE|Трир|#d8d8e8|theocracy|gothic-cross||Бемунд II,75
PFZ|Пфальц|#4a6cae|duchy|lion||Рупрехт I,47
SAX|Саксония-Виттенберг|#4f8f5a|duchy|crossed-swords||Рудольф II,49
BRA|Бранденбург|#c9553f|duchy|eagle-emblem||Людвиг Римлянин,28
BRW|Брауншвейг|#c4c088|duchy|horse-head||Магнус I,52
LUN|Люнебург|#5a9aa0|duchy|lion||Вильгельм II,56
GOT|Гёттинген|#8a605c|duchy|||Эрнст I,51
HLS|Гольштейн|#4f98b8|duchy|||Генрих Железный,39
SLW|Шлезвиг|#6a6298|duchy|lion|DEN|Вальдемар V,42
LUE|Любек|#c23c3c|city|galley||Якоб Плескоу,45
HMB|Гамбург|#b8c060|city|castle||Дитрих фон Геш,50
BRE|Бремен|#d06a5a|theocracy|key||Годфрид фон Арнсберг,70
OLD|Ольденбург|#cc8c8e|duchy|||Конрад I,54
OFR|Восточная Фризия|#b48098|republic|||Кено Широкий,45
FRS|Фризия|#5f9fd6|republic|lily-pads||Юв Юкема,40
HOY|Хойя|#94998e|duchy|||Герхард III,45
MIN|Минден|#7c8890|theocracy|||Герхард II,40
OSN|Оснабрюк|#7a74b0|theocracy|||Иоганн II Гот,50
MUN|Мюнстер|#a39a62|theocracy|||Людвиг Гессенский,70
PAD|Падерборн|#cdbf6a|theocracy|||Балдуин,60
VRD|Ферден|#9a78a8|theocracy|||Даниэль,50
HIL|Хильдесхайм|#d08a68|theocracy|||Генрих III,45
HLB|Хальберштадт|#5f7f7a|theocracy|||Альбрехт II,60
MGD|Магдебург|#c0c0d0|theocracy|gothic-cross||Отто Гессенский,55
COV|Корвей|#6f93c4|theocracy|||Генрих Шпигель,45
QUE|Кведлинбург|#8fa590|theocracy|||Лютгарда,48,f
GOS|Гослар|#d87858|city|crown||Ганс фон Асфельт,50
HON|Гонштейн|#6cb4cc|duchy|||Генрих V,45
ANH|Анхальт|#886894|duchy|bear-head||Альбрехт II,40
MEC|Мекленбург|#5c8894|duchy|bull||Альбрехт II Великий,38
MST|Старгард|#cc9ca4|duchy|bull||Иоганн I,30
POW|Вольгаст|#6a9c94|duchy|griffin-symbol||Богуслав V,38
POS|Штеттин|#4f8fa0|duchy|griffin-symbol||Барним III,56
LAU|Лауэнбург|#9a5a6a|duchy|crossed-swords||Эрих II,38
ESS|Эссен|#a3884a|theocracy|||Кунигунда фон Берг,60,f
MRK|Марк|#8c7468|duchy|empty-chessboard||Энгельберт III,23
ARN|Арнсберг|#9494b4|duchy|eagle-head||Готфрид IV,60
KLE|Клеве|#a8729a|duchy|||Иоганн I,63
BER|Берг|#7c88a4|duchy|lion|JUL|Герхард VI,30
JUL|Юлих|#bdb98a|duchy|lion||Вильгельм V,57
GEL|Гелдерн|#bc6468|duchy|lion||Рейнальд III,23
UTR|Утрехт|#945a58|theocracy|||Ян ван Аркел,42
HOL|Голландия и Эно|#90b060|duchy|lion||Вильгельм V Безумный,26
BRB|Брабант|#8878c8|duchy|lion||Иоанна Брабантская,34,f
LUX|Люксембург|#8f7a62|duchy|lion|BOH|Венцеслав I,19
LUI|Льеж|#dcc48a|theocracy|||Энгельберт фон Марк,52
NAM|Намюр|#9ca05c|duchy|lion||Вильгельм I Богатый,32
CBR|Камбре|#8a9c80|theocracy|||Пьер д’Андре,50
AAC|Ахен|#a86074|city|imperial-crown||Гергард Хорус,50
SBR|Саарбрюккен|#8060ac|duchy|lion||Иоганн II,46
SPN|Шпонхайм|#aca068|duchy|empty-chessboard||Вальрам,51
NAS|Нассау|#68b484|duchy|lion||Адольф I,49
HES|Гессен|#8c86c0|duchy|lion||Генрих II Железный,57
WLD|Вальдек|#6a5cb8|duchy|round-star||Отто II,50
HRS|Херсфельд|#c87aa0|theocracy|||Иоганн II,45
FUL|Фульда|#575a96|theocracy|||Генрих VII,45
FRK|Франкфурт|#a87a54|city|eagle-emblem||Якоб Кноблаух,50
WRM|Вормс|#72ac84|theocracy|key||Дитрих Баварский,40
SPE|Шпейер|#c2aa7e|theocracy|||Герхард фон Эренберг,50
WUR|Вюрцбург|#86c4cc|theocracy|||Альбрехт II Гогенлоэ,45
BAM|Бамберг|#72b0bc|theocracy|lion||Леопольд III,45
BNR|Ансбах|#6c64c8|duchy|empty-chessboard||Фридрих V Гогенцоллерн,23
NUR|Нюрнберг|#a0a0c0|city|castle||Ульман Штромер,40
HOE|Гогенлоэ|#b498d8|duchy|||Крафт III,40
HEN|Хеннеберг|#d8ccc8|duchy|rooster||Иоганн I,35
EIC|Айхштетт|#d88090|theocracy|||Бертольд фон Цоллерн,36
WUE|Вюртемберг|#a8cc60|duchy|stag-head||Эберхард Сварливый,41
BDN|Баден|#c08460|duchy|||Рудольф VI,25
SBG|Страсбург|#b2bd6c|theocracy|||Иоганн фон Лихтенберг,50
ULM|Швабские города|#a894bc|republic|stairs-goal||Бургомистр Ульма,50
AUG|Аугсбург|#639ac4|city|oak||Генрих Герварт,45
ZOL|Цоллерн|#74cc80|duchy|||Фридрих Остертаг,40
FST|Фюрстенберг|#7468cc|duchy|||Генрих IV,40
FBG|Фрайбург|#d8a8d0|duchy|||Эгон III,35
ELW|Эльванген|#6a9466|theocracy|||Куно II,45
KEM|Кемптен|#c48468|theocracy|||Генрих VIII,45
KST|Констанц|#6f9076|theocracy|||Иоганн Виндлок,55
SGL|Санкт-Галлен|#6a9e98|theocracy|bear-head||Герман фон Бонштеттен,45
CUR|Кур|#93807a|theocracy|goat||Петер Гелито,35
SUI|Швейцарский союз|#d04848|republic|jerusalem-cross||Рудольф Брун,60
VLS|Вале|#a4a4cc|theocracy|round-star||Гишар Тавелли,50
BSL|Базель|#c4b4d4|theocracy|||Иоганн Зенн,50
MBL|Монбельяр|#8c5c88|duchy|||Анри де Монфокон,35
AUS|Австрия|#d64f4f|duchy|flat-platform||Альбрехт II Мудрый,58
OBY|Верхняя Бавария|#6fa8dc|duchy|lion||Людвиг V,41
NBY|Нижняя Бавария|#88a8b8|duchy|lion||Стефан II,37
STB|Штраубинг|#8c80bc|duchy|lion|HOL|Альбрехт I,20
TIR|Тироль|#b84c58|duchy|eagle-head|OBY|Маргарита Маульташ,38,f
REG|Регенсбург|#94788c|city|house-keys||Рюдигер Райх,50
FRE|Фрайзинг|#c0bf70|theocracy|||Альбрехт II,50
PAS|Пассау|#b59a92|theocracy|wolf-head||Готфрид II,50
SLZ|Зальцбург|#e0a04a|theocracy|salt-shaker||Ортольф,55
BRX|Бриксен|#cc6090|theocracy|||Матеус,55
TRN|Трент|#d49cbe|theocracy|||Майнхард,45
GOR|Гёрц|#d48c98|duchy|lion||Майнхард VI,30
CIL|Цилли|#8ca0cc|duchy|round-star|AUS|Ульрих I,25
AQL|Аквилея|#5c8078|theocracy|eagle-head||Николай Люксембургский,34
MEI|Мейсен|#5a5a6f|duchy|lion||Фридрих Строгий,24
NAU|Наумбург|#9c5c58|theocracy|||Рудольф фон Небра,45
ERF|Эрфурт|#80cc98|city|cartwheel||Гартунг Фитцтум,50
SCB|Шварцбург|#6c64d0|duchy|lion||Гюнтер XXV,35
REU|Фогтланд|#a05c84|duchy|lion||Генрих Рейсс,40
SWI|Швейдниц|#ccc070|duchy|eagle-head||Болько II,46
LEG|Легница|#746884|duchy|eagle-head|BOH|Вацлав I,38
GLO|Глогув|#8a5c5c|duchy|eagle-head|BOH|Генрих Железный,45
OPP|Ополе|#a88060|duchy|eagle-head|BOH|Болько II Опольский,56
TES|Тешин|#80a878|duchy|eagle-head|BOH|Казимир I,70
OPA|Опава|#a8b460|duchy|||Микулаш II,68
LOR|Лотарингия|#7c84b0|duchy|eagle-head||Иоанн I,10
BRR|Бар|#74688c|duchy|salmon||Роберт I,12
MTZ|Мец|#629490|city|||Старшина эшевенов,50
TUL|Туль|#8aae66|theocracy|||Бертран де ла Тур,45
VDN|Верден|#d09a54|theocracy|||Гуго де Бар,40
GNV|Женева|#5c8074|duchy|key||Амадей III,45
SAV|Савойя|#cfc36a|duchy|jerusalem-cross||Амадей VI Зелёный граф,22
MNF|Монферрат|#a06c84|duchy|||Джованни II Палеолог,35
SLU|Салуццо|#9070dc|duchy|||Томмазо II,52
MIL|Милан|#4f8f6f|duchy|snake-totem||Бернабо Висконти,33
GEN|Генуя|#a87464|republic|jerusalem-cross||Симоне Бокканегра,55
MAN|Мантуя|#a4b068|duchy|eagle-head||Гвидо Гонзага,66
VER|Верона|#7fa04a|duchy|stairs-goal||Кангранде II делла Скала,24
PDV|Падуя|#5c9488|duchy|cartwheel||Франческо Каррара,31
FER|Феррара|#c47ca8|duchy|eagle-head||Альдобрандино д’Эсте,21
BLG|Болонья|#cc847c|duchy|lion||Джованни да Оледжо,45
RVP|Равенна|#a4805c|duchy|eagle-head||Бернардино да Полента,38
RIM|Римини|#cc8498|duchy|elephant||Галеотто Малатеста,57
URB|Урбино|#94c074|duchy|eagle-head||Федерико Новелло,45
PRG|Перуджа|#8050b4|republic|griffin-symbol||Леджери д’Андреотто,45
FLO|Флоренция|#ccac5c|republic|fleur-de-lys||Гонфалоньер Аччаюоли,50
PIS|Пиза|#dc7c64|republic|jerusalem-cross||Джованни Гамбакорта,50
LUC|Лукка|#5890bc|city|||Франческо Кастракани,45
SIE|Сиена|#d86c60|republic|wolf-head||Совет Двенадцати,50
PAP|Папская область|#ead9a0|theocracy|house-keys||Иннокентий VI,74
VEN|Венеция|#2f7f7a|republic|galley||Джованни Дольфин,66
NAP|Неаполь|#8890c8|kingdom|fleur-de-lys||Иоанна I,28,f
SIC|Сицилия|#5fae7f|kingdom|eagle-head||Федериго Простой,15
FRA|Франция|#3455b5|kingdom|fleur-de-lys||Иоанн II Добрый,37
ENG|Англия|#c93f3f|kingdom|lion||Эдуард III,44
SCO|Шотландия|#3f6fb0|kingdom|lion||Давид II,32
ISL|Королевство Островов|#5a9f8f|duchy|drakkar|SCO|Джон Макдональд,45
ULS|Тир Эогайн|#c0a04f|kingdom|fist||Аэд О’Нейл,45
CNT|Коннахт|#5f7fd0|kingdom|oak||Аэд О’Конхобар,40
TMD|Томонд|#4f9fc0|kingdom|lion||Матгамайн О’Брайен,40
DSM|Десмонд|#7fae5f|duchy|crown|ENG|Морис Фицджеральд,50
FLA|Фландрия|#d8c04a|duchy|lion|FRA|Людовик Мальский,26
BRG|Бургундия|#8a2f4f|duchy|wine-bottle|FRA|Филипп Руврский,10
BRT|Бретань|#d0d0d0|duchy|triquetra||Шарль де Блуа,37
FOX|Фуа-Беарн|#e0a83a|duchy|bull||Гастон Феб,25
NAV|Наварра|#a02f3f|kingdom|linked-rings||Карл II Злой,24
CAS|Кастилия|#d8a040|kingdom|castle||Педро Жестокий,22
POR|Португалия|#3f8f5f|kingdom|castle||Афонсу IV,65
GRA|Гранада|#4f9f4f|kingdom|crescent-blade|CAS|Мухаммад V,18
ARA|Арагон|#e0c040|kingdom|bat-wing||Педро Церемонный,37
DEN|Дания|#b92f3a|kingdom|lion||Вальдемар Аттердаг,36
SWE|Швеция|#3f7fcf|kingdom|crown||Магнус Эрикссон,40
NRW|Норвегия|#7f9fc8|kingdom|battle-axe|SWE|Хакон VI,16
TEU|Тевтонский орден|#d8d8d8|theocracy|jerusalem-cross||Винрих фон Книпроде,46
LIV|Ливонский орден|#b8bcc8|theocracy|crossed-swords|TEU|Госвин фон Херике,55
LTH|Литва|#c8a24a|duchy|mounted-knight||Ольгерд,60
POL|Польша|#d85a6a|kingdom|eagle-emblem||Казимир III Великий,46
MAZ|Мазовия|#c8848c|duchy|eagle-head|POL|Земовит III,36
NOV|Новгород|#d0a86a|republic|bear-head||Посадник Александр,50
PSK|Псков|#a0b88a|republic|tiger-head||Посадник Илья,50
MOS|Москва|#b04040|duchy|mounted-knight|GHR|Иван II Красный,30
TVE|Тверь|#7090b0|duchy|crown|GHR|Василий Кашинский,52
SUZ|Нижний Новгород|#c0904a|duchy|stag-head|GHR|Андрей Константинович,36
RYZ|Рязань|#80a060|duchy|horse-head|GHR|Олег Иванович,20
SMO|Смоленск|#908070|duchy|falcon-moon|LTH|Иван Александрович,58
VYT|Вятка|#7f9f8f|republic|bow-arrow||Ватаман Анфал,40
GHR|Золотая Орда|#d0b050|horde|wolf-head||Джанибек,50
WHO|Белая Орда|#c8c8b0|horde|horse-head|GHR|Чимтай,45
SIB|Сибирь|#7f9f9f|horde|bear-head||Тайбуга-бек,45
CRK|Черкесия|#6f9f4f|tribe|crossed-swords||Инал,40
ALN|Алания|#9f4f4f|tribe|tiger-head||Ос-Багатар,40
DGS|Шамхальство|#8f8f7f|duchy|defensive-wall||Шамхал Бугдай,45
THD|Феодоро|#6070a0|duchy|eagle-emblem||Дмитрий Гаврас,45
MOG|Моголистан|#8060a0|horde|bow-arrow||Туглук-Тимур,26
CHG|Мавераннахр|#4f9fa0|kingdom|horse-head||Баян Сулдуз,45
BDK|Бадахшан|#a0b0c0|duchy|mountains||Бахауддин-шах,45
KRT|Курты Герата|#8f9fa0|kingdom|mountains||Муизз ад-Дин Хусейн,40
SBD|Сербедары|#c07050|republic|crossed-sabres||Хайдар Кассаб,45
JNI|Джаун-и Курбан|#b09060|horde|bow-string||Мухаммед-бек,40
MZN|Мазендеран|#5f8f6f|duchy|tiger-head||Кия Афрасиаб,50
MZF|Музаффариды|#c08f2f|kingdom|lion||Мубариз ад-Дин,56
SIS|Систан|#b5a03d|duchy|sun||Изз ад-Дин Карман,45
ORM|Ормуз|#5fa0b0|kingdom|sailboat|MZF|Туран-шах I,50
JAL|Джалаириды|#7f5f9f|kingdom|falcon-moon||Увейс I,19
CBN|Чобаниды|#d07b4f|kingdom|scorpion||Малик Ашраф,45
SRV|Ширван|#5f9fb0|kingdom|deer||Кавус I,45
GEO|Грузия|#b03f4f|kingdom|jerusalem-cross||Давид IX,35
KKY|Кара-Коюнлу|#4f4f5f|horde|ram||Байрам-Ходжа,40
AKK|Ак-Коюнлу|#d8d0c0|horde|ram||Кутлу-бей,40
ART|Артукиды|#7f8f4f|duchy|double-dragon||Салих Шамсуддин,60
ERE|Эретниды|#bf8f7f|kingdom|round-star||Гияс ад-Дин Мехмед,18
TRZ|Трапезунд|#9060a0|empire|eagle-emblem||Алексей III Комнин,18
KAR|Караман|#3f7f9f|kingdom|round-star||Алаэддин,30
CIL2|Киликийская Армения|#d08f3f|kingdom|lion||Константин IV,40
OTT|Османы|#4f8f3f|kingdom|crescent-blade||Орхан,75
GRM|Гермиян|#a07040|duchy|horse-head||Мехмед-бей,45
AYD|Айдын|#6090a0|duchy|sailboat||Хызыр-бей,45
SRH|Сарухан|#b0a060|duchy|bow-arrow||Ильяс-бей,40
MNT|Ментеше|#80a0c0|duchy|lion||Ибрагим-бей,45
HMT|Хамид|#c09090|duchy|oak||Ильяс Хамид,45
CDR|Джандар|#90b070|duchy|falcon-moon||Адиль-бей,50
DUL|Дулкадир|#a06060|duchy|wolf-head|MAM|Халил-бей,40
KYP|Кипр|#c8b060|kingdom|jerusalem-cross||Гуго IV Лузиньян,60
KNI|Родосский орден|#c04040|theocracy|jerusalem-cross||Роже де Пен,55
BYZ|Византия|#7f2f8f|empire|eagle-emblem||Иоанн V Палеолог,24
MOR|Морея|#a070b0|duchy|eagle-emblem|BYZ|Мануил Кантакузин,30
ACH|Ахайя|#5078b0|duchy|castle|NAP|Роберт Тарентский,37
ATH|Афины|#b0b0d0|duchy|horse-head|SIC|Хайме Фадрике,40
SER|Сербия|#c05050|empire|double-dragon||Стефан Урош V,20
EPR|Эпир|#80b0b0|duchy|eagle-head||Никифор II Орсини,27
ARB|Арберия|#a04040|duchy|eagle-head||Карл Топия,25
BUL|Болгария|#3f8f5f|empire|lion||Иван Александр,55
DOB|Добруджа|#70a0c0|duchy|sailboat||Добротица,35
WAL|Валахия|#c0a050|duchy|eagle-head|HUN|Николае Александру,45
MLD|Молдавия|#a05050|duchy|bull|HUN|Драгош,50
HUN|Венгрия|#5f9f4f|kingdom|jerusalem-cross||Людовик Великий,30
BOS|Босния|#5070c0|duchy|crown|HUN|Твртко I,18
MAM|Мамлюки|#c0a030|kingdom|crescent-blade||Насир Хасан,22
MKK|Мекка|#dfe0b0|duchy|samara-mosque|MAM|Аджлан ибн Румайса,50
RAS|Расулиды|#c06080|kingdom|round-star||Муджахид Али,50
ZYI|Зейдитский имамат|#60a060|theocracy|crossed-sabres||Махди Али,45
HDM|Хадрамаут|#8b9b6a|tribe|incense||Касири,40
OMN|Оман|#d05f4f|theocracy|crossed-sabres||Набхани,45
USF|Усфуриды|#b0905f|tribe|camel||Джарван,45
TAY|Тайй|#c8a878|tribe|camel-head||Муханна,45
MRN|Мариниды|#d06f3f|kingdom|star-altar||Абу Инан Фарис,27
ZYN|Зайяниды|#8f9f4f|kingdom|horse-head|MRN|Абу Хамму,33
HFS|Хафсиды|#b8b04f|kingdom|crescent-blade||Абу Исхак Ибрагим,20
MLI|Мали|#e0b83a|empire|gold-bar||Манса Сулейман,45
SON|Сонгай|#a07840|kingdom|river|MLI|Сонни Мади,40
MSI|Моси|#905f3f|kingdom|horse-head||Моро-наба,40
KNM|Канем-Борну|#8f6f4f|kingdom|horse-head||Идрис I,35
KNO|Кано|#70905f|kingdom|elephant||Яджи I,40
TRG|Туареги|#5070a0|tribe|camel||Амастан,40
MAK|Макурия|#c08b2f|kingdom|ankh||Сити,40
ALO|Алодия|#a0603f|kingdom|church||Георгий,43
ETH|Эфиопия|#4f9a62|kingdom|lion||Сэйфэ-Арыд,30
IFT|Ифат|#6f8fbf|kingdom|crossed-sabres|ETH|Али ибн Сабр ад-Дин,45
BEJ|Беджа|#7c5a3c|tribe|camel||Хадараб,40
DLH|Делийский султанат|#4f7f4f|empire|elephant||Фируз-шах Туглак,47
SMM|Самма|#5f8f7f|kingdom|crescent-blade||Джам Баниах,40
KSM|Кашмир|#a0c4b8|kingdom|lotus-flower||Шихабуддин,35
LDK|Ладакх|#c0a0c0|kingdom|mountains||Трагбумде,40
MEW|Мевар|#d0564a|kingdom|sun||Хамир Сингх,42
MRV|Марвар|#d08f4a|kingdom|horse-head||Канха Ратхор,40
JSL|Джайсалмер|#d8c070|duchy|desert||Гхар Сингх,40
CND|Чандела|#b87fa0|kingdom|lion||Хаммира-варман,45
BHM|Бахманиды|#3f8f7f|kingdom|crescent-blade||Ала-уд-Дин Бахман,65
GND|Гондвана|#7f9f5f|tribe|tiger-head||Нарсингх,40
VIJ|Виджаянагар|#d8b23a|empire|boar||Букка I,50
RDY|Редди|#c07850|kingdom|boar||Анавота Редди,40
CLC|Каликут|#4f8f4a|kingdom|sailboat||Заморин,45
MKR|Мекран|#b8a08f|tribe|desert||Мир Джалал,45`;
const P = (s, k) => s.trim().split('\n').map(l => { const [t, n, c, g, e, l_, r] = l.split('|'); const [rn, ra, f] = r.split(','); const h = hash(t + n); return { t, n, c: c || AUTOC[h % AUTOC.length], g, e: e || (AUTOE[g] || AUTOE.duchy)[h % (AUTOE[g] || AUTOE.duchy).length], liege: l_ || null, r: rn, a: +ra, f: f ? 1 : undefined, k }; });
export const NATIONS = [P(S1, 0), P(S2, 1), P(S3, 2)];
export const SCENARIOS = [
  { id: 0, year: 1, n: 'Рождение мира', sub: '1 год новой эры', d: 'Август правит от Атлантики до Евфрата, Парфия держит Восток на вассальной клятве, а Маробод собирает германские племена в первый союз с выборным вождём. Впереди 2000 лет: падение империй, великие переселения, вера и порох, сеймы и парламенты.', wars: [{ a: 'ROM', d: 'CHE', ps: ['Херуски'] }], pick: ['ROM', 'MRB', 'PAR', 'HER', 'ARM', 'KUS', 'AKS', 'DAC', 'GOT', 'NAB'],
    union: { n: 'Союз Маробода', c: '#caa24a', head: 'MRB', electors: ['MRB', 'SEM', 'LAN', 'HMD', 'LUG'], members: ['QUA', 'GOT', 'BGN', 'VAN', 'RUG', 'HER', 'CHT', 'ANG', 'SAX'], ia: 18, reforms: ['ting'], faith: 'germanic' } },
  { id: 1, year: 1000, n: 'Священная империя', sub: '1000 год', d: 'Двадцатилетний Оттон III мечтает возродить Рим. Его империя — мозаика из девяноста герцогств, марок, графств, епископств и аббатств, где корону дают голосованием. Франция дробится, Византия на вершине, халифаты делят ислам.', wars: [{ a: 'BYZ', d: 'BUL', ps: ['Преслав', 'Средец', 'Скопье'] }], pick: ['SAC', 'BAV', 'SWA', 'LUX', 'BOH', 'MIL', 'FRA', 'VEN', 'BYZ', 'KIE'],
    union: { n: 'Священная Римская империя', c: '#e0b84a', head: 'SAC', electors: ['SAC', 'MAI', 'TRE', 'KOL', 'BAV', 'SWA', 'FRC'], members: 'BIL STA VRD MIN OSN MUN PAD HIL HLB COV ESS QUE WER NOM ASC NMK LUS ZEI HES HRS FUL LRS SPE WUR EIC SCW EZZ JUL KLE GEL UTR HOL BRB HAI NAM LUI CBR LUX MTZ TUL VDN SBG ELS BSL ZAR HAB WLF ELW KST SGL CUR AUG FRE EBR PAS BRX TRN STY KRA MIL COM CRM PMA CAN RVN AQL TUR MNF GEN ULO LLO BOH AUS CRT MEI THU FRS MGD HAM SLZ VER ITA TUS SPO'.split(' '), ia: 32, reforms: ['ting', 'peace', 'crown', 'chancery'], faith: 'catholic' } },
  { id: 2, year: 1356, n: 'Золотая булла', sub: '1356 год', d: 'Карл IV скрепляет золотой печатью закон о семи курфюрстах. В Империи больше ста княжеств, епископств и вольных городов. Англия и Франция схватились за корону, Орда слабеет, османы стоят у ворот Европы. Впереди 650 лет.', wars: [{ a: 'ENG', d: 'FRA', ps: ['Пуатье', 'Кан', 'Амьен', 'Лимож'], sa: ['NAV'], sd: ['SCO'] }, { a: 'CAS', d: 'ARA', ps: ['Сарагоса', 'Валенсия'], sa: ['GEN'] }], pick: ['BOH', 'AUS', 'BRA', 'LUE', 'WUE', 'SUI', 'FRA', 'MOS', 'OTT', 'VEN'],
    union: { n: 'Священная Римская империя', c: '#e0b84a', head: 'BOH', electors: ['BOH', 'MAI', 'TRE', 'KOL', 'PFZ', 'SAX', 'BRA'], members: 'BRW LUN GOT HLS LUE HMB BRE OLD OFR FRS HOY MIN OSN MUN PAD VRD HIL HLB MGD COV QUE GOS HON ANH MEC MST POW POS LAU ESS MRK ARN KLE BER JUL GEL UTR HOL BRB LUX LUI NAM CBR AAC SBR SPN NAS HES WLD HRS FUL FRK WRM SPE WUR BAM BNR NUR HOE HEN EIC WUE BDN SBG ULM AUG ZOL FST FBG ELW KEM KST SGL CUR SUI VLS BSL MBL AUS OBY NBY STB TIR REG FRE PAS SLZ BRX TRN GOR CIL AQL MEI NAU ERF SCB REU SWI LEG GLO OPP TES OPA LOR BRR MTZ TUL VDN GNV SAV MNF SLU MIL GEN MAN VER PDV FER FLO PIS LUC SIE'.split(' '), ia: 40, reforms: ['ting', 'peace', 'crown', 'chancery', 'bull'], faith: 'catholic' } }];
