// Государства двух сценариев. ТЕГ|Имя|цвет|строй|эмблема|сюзерен|правитель,возраст
export const GOV = {
  tribe: { n: 'Племя', t: 'Вождь', legit: 0, admin: -15, cap: 40, el: 0 }, kingdom: { n: 'Королевство', t: 'Король', legit: 5, admin: 0, cap: 90 }, empire: { n: 'Империя', t: 'Император', legit: 5, admin: 10, cap: 190 },
  republic: { n: 'Республика', t: 'Консул', legit: 0, admin: 8, cap: 70, term: 96 }, city: { n: 'Вольный город', t: 'Бургомистр', legit: 0, admin: 15, cap: 30, term: 96 }, theocracy: { n: 'Теократия', t: 'Первосвященник', legit: 5, admin: 5, cap: 60, elect: 1 },
  horde: { n: 'Орда', t: 'Хан', legit: 0, admin: -20, cap: 110 }, duchy: { n: 'Герцогство', t: 'Герцог', legit: 0, admin: 3, cap: 60 }, caliphate: { n: 'Халифат', t: 'Халиф', legit: 10, admin: 5, cap: 170 },
  constitutional: { n: 'Конституционная монархия', t: 'Монарх', legit: 12, admin: 18, cap: 210 }, democracy: { n: 'Демократия', t: 'Президент', legit: 10, admin: 22, cap: 220, term: 48 }, dictatorship: { n: 'Диктатура', t: 'Вождь', legit: -10, admin: 22, cap: 240 }, supra: { n: 'Союзное государство', t: 'Председатель', legit: 15, admin: 25, cap: 600, term: 60 } };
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
SAC|Саксония|#4f7f4f|duchy|horse-head||Оттон III,20
BAV|Бавария|#6fa8dc|duchy|lion||Генрих IV,27
SWA|Швабия|#d9b83a|duchy|stag-head||Герман II,40
FRC|Франкония|#b5533c|duchy|tower-flag||Оттон Вормсский,52
ULO|Верхняя Лотарингия|#cc9e4a|duchy|eagle-emblem||Дитрих I,35
LLO|Нижняя Лотарингия|#9a7fc0|duchy|lion||Оттон Нижнелотарингский,30
BOH|Чехия|#a3364a|duchy|lion||Болеслав III,35
AUS|Восточная марка|#d64f4f|duchy|flat-platform||Генрих I Бабенберг,30
CRT|Каринтия|#d99f5a|duchy|lion||Генрих Каринтийский,29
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
ITA|Ломбардия|#4a9f6f|kingdom|imperial-crown||Ардуин Иврейский,45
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
const P = (s, k) => s.trim().split('\n').map(l => { const [t, n, c, g, e, l_, r] = l.split('|'); const [rn, ra] = r.split(','); return { t, n, c, g, e, liege: l_ || null, r: rn, a: +ra, k }; });
export const NATIONS = [P(S1, 0), P(S2, 1)];
export const SCENARIOS = [
  { id: 0, year: 1, n: 'Рождение мира', sub: '1 год новой эры', d: 'Август правит от Атлантики до Евфрата, Парфия держит Восток на вассальной клятве, а Маробод собирает германские племена в первый союз с выборным вождём. Впереди 2000 лет: падение империй, великие переселения, вера и порох, сеймы и парламенты.', pick: ['ROM', 'MRB', 'PAR', 'HER', 'ARM', 'KUS', 'AKS', 'DAC', 'GOT', 'NAB'],
    union: { n: 'Союз Маробода', c: '#caa24a', head: 'MRB', electors: ['MRB', 'SEM', 'LAN', 'HMD', 'LUG'], members: ['QUA', 'GOT', 'BGN', 'VAN', 'RUG', 'HER', 'CHT', 'ANG', 'SAX'], ia: 18, reforms: ['ting'], faith: 'germanic' } },
  { id: 1, year: 1000, n: 'Священная империя', sub: '1000 год', d: 'Двадцатилетний Оттон III мечтает возродить Рим. Империя — мозаика герцогств, архиепископств и вольных городов, где корону дают голосованием. Франция дробится, Византия на вершине, халифаты делят ислам. Впереди 1000 лет.', pick: ['SAC', 'BOH', 'BAV', 'FRA', 'VEN', 'BYZ', 'POL', 'KIE', 'ENG', 'COR'],
    union: { n: 'Священная Римская империя', c: '#e0b84a', head: 'SAC', electors: ['SAC', 'MAI', 'TRE', 'KOL', 'BAV', 'SWA', 'FRC'], members: ['ULO', 'LLO', 'BOH', 'AUS', 'CRT', 'MEI', 'THU', 'FRS', 'MGD', 'HAM', 'SLZ', 'VER', 'ITA', 'TUS', 'SPO'], ia: 32, reforms: ['ting', 'peace', 'crown', 'chancery'], faith: 'catholic' } }];
