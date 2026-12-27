// Культуры: ключ|Название|группа|архитектура|набор имён|год перехода|потомок по умолчанию|группы, куда допустим переход|Имя державы|имена отколовшихся
export const GROUPS = { italic: 'Италийская', romance: 'Романская', celtic: 'Кельтская', iberic: 'Иберийская', hellenic: 'Эллинская', germanic: 'Германская', norse: 'Скандинавская', slavic: 'Славянская', baltic: 'Балтийская', uralic: 'Уральская', balkan: 'Палеобалканская', steppe: 'Скифо-сарматская', turkic: 'Тюркская', caucasian: 'Кавказская', anatolian: 'Анатолийская', semitic: 'Арамейская', arabic: 'Арабская', iranian: 'Иранская', egyptian: 'Египетская', berber: 'Берберская', african: 'Африканская', indic: 'Индийская', dravidian: 'Дравидийская' };
const C = `
latin|Латинская|italic|roman|latin|640|italian|romance|Рим|Сенаторская Галлия;Равеннский дом;Держава Одоакра
greek|Греческая|hellenic|greek|greek|||hellenic|Эллада|Ахейский союз;Эпир;Никея;Морея;Трапезунд
gallic|Галльская|celtic|celtic|celtic|720|gallic2|celtic|Галлия|Галльская империя;Арверния;Эдуя;Багауды
belgic|Белгская|celtic|celtic|celtic|720|gallic2|celtic|Белгика|Нервия;Белгская держава
aquitanian|Аквитанская|iberic|iberian|iberian|700|basque|iberic|Васкония|Аквитания;Васкония
iberian|Иберская|iberic|iberian|iberian|760|basque|iberic|Иберия|Эдетания;Турдетания;Тартесс
lusitanian|Лузитанская|iberic|iberian|iberian|760|basque|iberic|Лузитания|Лузитания;Галлеция
celtiberian|Кельтиберская|iberic|iberian|iberian|760|basque|iberic|Кельтиберия|Нуманция;Ареваки
vasconic|Баскская древняя|iberic|iberian|iberian|800|basque|iberic|Васкония|Васкония
brythonic|Бриттская|celtic|celtic|celtic|640|welsh|celtic|Британия|Британская империя;Регед;Элмет;Думнония
pictish|Пиктская|celtic|celtic|celtic|840|scottish|celtic|Пиктавия|Пиктавия;Фортриу
gaelic|Гэльская|celtic|celtic|celtic|700|irish|celtic|Ирландия|Тара;Дал Риада;Айлех
galatian|Галатская|celtic|greek|celtic|500|greek|hellenic|Галатия|Галатия
rhenish|Рейнская|germanic|celtic|germanic|680|franconian|germanic|Франкия|Франки;Аламанны;Бургундия
suebian|Свевская|germanic|celtic|germanic|700|saxon|germanic|Свевия|Свевы;Тюринги;Бавары
ingvaeonic|Ингвеонская|germanic|celtic|germanic|700|saxon|germanic|Ингвеония|Саксы;Юты;Фризия
eastgermanic|Готская|germanic|celtic|germanic|900|gothic|germanic|Готия|Визиготы;Остроготы;Гепиды;Скиры
norse|Древнескандинавская|norse|celtic|norse|860|swedish|norse|Скандия|Хладир;Викен;Уппсала
venedic|Праславянская|slavic|celtic|slavic|760|russian|slavic|Славиния|Анты;Склавины;Держава Само;Поляне;Кривичи
aestian|Прабалтская|baltic|celtic|baltic|860|lithuanian|baltic|Эстия|Галинды;Судовия;Курши
finnic|Прафинская|uralic|celtic|uralic|860|finnish|uralic|Финния|Чудь;Весь;Квены
volgaic|Поволжская|uralic|celtic|uralic|860|mordvin|uralic|Меря|Меря;Мурома;Эрзя
ugric|Угорская|uralic|nomad|uralic|||uralic|Югра|Югра;Обдория
sami|Саамская|uralic|nomad|uralic|900|finnish|uralic|Сапми|Сапми
thracian|Фракийская|balkan|greek|balkan|650|albanian|balkan|Фракия|Одрисы;Бесская держава
dacian|Дакийская|balkan|celtic|balkan|||balkan|Дакия|Свободные даки;Карпы
illyrian|Иллирийская|balkan|roman|balkan|700|albanian|balkan|Иллирия|Далматы;Дардания;Паннония
sarmatian|Сарматская|steppe|nomad|steppe|700|alan|steppe|Сарматия|Аланы;Анты Причерноморья;Язиги
scythian|Скифская|steppe|nomad|steppe|600|alan|steppe|Скифия|Скифия;Малая Скифия
saka|Сакская|steppe|nomad|steppe|700|pashtun|iranian|Сакия|Эфталиты;Кидариты;Хиониты
circassian|Адыгская|caucasian|celtic|caucasus|||caucasian|Черкесия|Кабарда;Жанея
kartvelian|Картвельская|caucasian|persian|caucasus|||caucasian|Грузия|Картли;Кахетия;Имеретия;Эгриси
lezgic|Лезгинская|caucasian|persian|caucasus|||caucasian|Лезгистан|Лакз;Дербент;Арран
armenian|Армянская|caucasian|persian|armenian|||caucasian|Армения|Сюник;Тарон;Киликийская Армения;Арцах
anatolian|Анатолийская|anatolian|greek|greek|620|greek|hellenic|Анатолия|Фригия;Исаврия;Каппадокия
aramean|Арамейская|semitic|persian|aramaic|900|assyrian|semitic|Сирия|Пальмира;Эдесса;Осроена
babylonian|Вавилонская|semitic|persian|aramaic|800|assyrian|semitic|Вавилония|Вавилон;Асуристан
jewish|Еврейская|semitic|greek|jewish|||semitic|Иудея|Хасмонея;Галилея;Израиль
punic|Пуническая|semitic|punic|aramaic|||semitic|Карфаген|Карфаген;Триполис
arab|Древнеарабская|arabic|nomad|arab|780|bedouin|arabic|Аравия|Гассаниды;Лахмиды;Кинда;Танух
sabaean|Южноаравийская|arabic|persian|arab|760|yemeni|arabic|Саба|Маин;Катабан;Хадрамаут
persian|Персидская|iranian|persian|persian|||iranian|Иран|Фарс;Саффариды;Музаффариды;Зенды
median|Мидийская|iranian|persian|persian|820|kurdish|iranian|Мидия|Атропатена;Рей;Дейлем
parthian|Парфянская|iranian|persian|persian|780|persian|iranian|Хорасан|Хорасан;Тахириды;Маргиана
bactrian|Бактрийская|iranian|persian|persian|820|tajik|iranian|Бактрия|Тохаристан;Балх;Бамиан
sogdian|Согдийская|iranian|persian|persian|860|tajik|iranian|Согдиана|Самарканд;Бухара;Уструшана
khwarezmian|Хорезмийская|iranian|persian|persian|||iranian|Хорезм|Хорезм;Гургандж
gandhari|Гандхарская|indic|indian|indic|800|punjabi|indic;iranian|Гандхара|Гандхара;Уддияна
punjabi|Пенджабская|indic|indian|indic|||indic|Пенджаб|Пенджаб;Мадра;Кангра
hindustani|Хиндустанская|indic|indian|indic|||indic|Хиндустан|Гупты;Каннаудж;Маукхари;Дели
rajasthani|Раджастханская|indic|indian|indic|760|rajput|indic|Раджастхан|Гурджара;Мевар;Марвар
gujarati|Гуджаратская|indic|indian|indic|||indic|Гуджарат|Валабхи;Майтрака;Саураштра
sindhi|Синдхская|indic|indian|indic|||indic|Синд|Синд;Рай;Самма
marathi|Маратхская|indic|indian|indic|||indic|Маратха|Вакатака;Ядавы;Маратха
telugu|Телугу|dravidian|indian|dravid|||dravidian|Андхра|Андхра;Какатия;Голконда
kannada|Каннада|dravidian|indian|dravid|||dravidian|Карнатака|Кадамба;Хойсала;Виджаянагара;Майсур
tamil|Тамильская|dravidian|indian|dravid|||dravidian|Тамилакам|Паллавы;Пандья;Мадурай
egyptian|Египетская|egyptian|egyptian|egyptian|700|coptic_c|egyptian|Египет|Фивы;Дельта;Верхний Египет
nubian|Нубийская|african|kushite|african|||african|Нубия|Нобадия;Алодия;Сеннар
beja|Беджа|african|kushite|african|||african|Беджа|Блеммия;Хадендоа
habesha|Хабешская|african|kushite|ethiop|||african|Эфиопия|Загве;Шоа;Годжам;Тигре
somali|Сомалийская|african|punic|arab|||african|Сомали|Адаль;Ифат;Аджуран
sahelian|Сахельская|african|kushite|african|||african|Сонгай|Мали;Сонгай;Канем;Борну
berber|Берберская|berber|punic|berber|||berber|Нумидия|Альтава;Нумидия;Альморавиды;Альмохады;Хафсиды
tuareg|Туарегская|berber|nomad|berber|||berber|Азавад|Аир;Ахаггар
italian|Итальянская|romance|roman|italian|||romance|Италия|Милан;Флоренция;Генуя;Неаполь;Савойя;Модена
sicilian|Сицилийская|romance|roman|italian|||romance|Сицилия|Сицилия;Калабрия
sardinian|Сардинская|romance|roman|italian|||romance|Сардиния|Арборея;Торрес
french|Французская|romance|medieval|french|||romance|Франция|Нейстрия;Бургундия;Орлеан;Шампань;Бурбоннэ
occitan|Окситанская|romance|roman|french|||romance|Окситания|Прованс;Тулуза;Гиень;Фуа
norman|Нормандская|romance|medieval|french|||romance|Нормандия|Нормандия
castilian|Кастильская|romance|iberian|spanish|||romance|Испания|Толедо;Кастилия;Леон;Севилья;Арагон
catalan|Каталонская|romance|iberian|spanish|||romance|Каталония|Каталония;Валенсия;Мальорка
galician|Португальская|romance|iberian|spanish|||romance|Португалия|Португалия;Галисия;Алгарви
romanian|Румынская|romance|celtic|balkan|||romance|Румыния|Валахия;Молдавия;Трансильвания
african_rom|Афророманская|romance|roman|latin|||romance|Африка|Африканский экзархат;Нумидийская республика
british_rom|Бриторманская|romance|roman|latin|||romance|Британния|Логрия;Арторийская держава
gallic2|Новогалльская|celtic|celtic|celtic|||celtic|Галлия|Лугдунская Галлия;Аллоброгия
breton|Бретонская|celtic|celtic|celtic|||celtic|Бретань|Бретань;Корнуай
welsh|Валлийская|celtic|celtic|celtic|||celtic|Уэльс|Поуис;Гвинед;Дехейбарт
scottish|Шотландская|celtic|celtic|celtic|||celtic|Шотландия|Острова;Галлоуэй;Морей
irish|Ирландская|celtic|celtic|celtic|||celtic|Ирландия|Десмонд;Тирон;Лейнстер;Коннахт
basque|Баскская|iberic|iberian|spanish|||iberic|Страна Басков|Наварра;Бискайя
gothic|Новоготская|germanic|medieval|germanic|||germanic|Готия|Готия;Феодоро
franconian|Франконская|germanic|medieval|german|||germanic|Германия|Пфальц;Гессен;Нассау;Люксембург
saxon|Саксонская|germanic|medieval|german|||germanic|Саксония|Бранденбург;Ганновер;Брауншвейг;Вестфалия;Гольштейн
bavarian|Баварская|germanic|medieval|german|||germanic|Австрия|Тироль;Бавария;Штирия;Зальцбург
swabian|Швабская|germanic|medieval|german|||germanic|Швейцария|Вюртемберг;Баден;Берн;Цюрих;Аугсбург
dutch|Голландская|germanic|medieval|dutch|||germanic|Нидерланды|Голландия;Брабант;Гелдерн;Утрехт
frisian|Фризская|germanic|medieval|dutch|||germanic|Фрисландия|Фрисландия;Остфрисландия
english|Английская|germanic|medieval|english|||germanic|Англия|Уэссекс;Мерсия;Нортумбрия;Кент;Ланкастер
danish|Датская|norse|medieval|norse|||norse|Дания|Ютландия;Шлезвиг;Сконе
swedish|Шведская|norse|medieval|norse|||norse|Швеция|Готланд;Гёталанд;Далекарлия
norwegian|Норвежская|norse|medieval|norse|||norse|Норвегия|Викен;Трёнделаг;Оркни
polish|Польская|slavic|medieval|polish|||slavic|Польша|Мазовия;Силезия;Краков;Великопольша
pomeranian|Поморская|slavic|medieval|polish|||slavic|Поморье|Померелия;Штеттин
polabian|Полабская|slavic|medieval|polish|||slavic|Полабия|Лужица;Мекленбург
czech|Чешская|slavic|medieval|czech|||slavic|Чехия|Моравия;Табор
slovak|Словацкая|slavic|medieval|czech|||slavic|Словакия|Нитра;Великая Моравия
slovene|Словенская|slavic|medieval|balkanslav|||slavic|Словения|Карантания;Крайна
croatian|Хорватская|slavic|medieval|balkanslav|||slavic|Хорватия|Славония;Далмация;Рагуза
bosnian|Боснийская|slavic|medieval|balkanslav|||slavic|Босния|Босния;Герцеговина
serbian|Сербская|slavic|medieval|balkanslav|||slavic|Сербия|Рашка;Зета;Зета и Рашка;Воеводина
bulgarian|Болгарская|slavic|medieval|balkanslav|||slavic|Болгария|Видин;Добруджа;Тырново
russian|Русская|slavic|medieval|rus|||slavic|Русь|Москва;Тверь;Рязань;Галич;Смоленск;Псков;Чернигов;Владимир
lithuanian|Литовская|baltic|medieval|baltic|||baltic|Литва|Жемайтия;Аукштайтия;Курляндия
latvian|Латышская|baltic|medieval|baltic|||baltic|Латвия|Ливония;Курляндия;Рига
prussian|Прусская|baltic|medieval|baltic|||baltic|Пруссия|Самбия;Пруссия;Вармия
estonian|Эстонская|uralic|medieval|uralic|||uralic|Эстония|Эстляндия;Сааремаа
finnish|Финская|uralic|medieval|uralic|||uralic|Финляндия|Карелия;Хяме;Саво
mordvin|Мордовская|uralic|celtic|uralic|||uralic|Мордовия|Эрзя;Мокша;Марий
hungarian|Венгерская|uralic|medieval|hungarian|||uralic|Венгрия|Трансильвания;Альфёльд;Задунавье
albanian|Албанская|balkan|medieval|balkan|||balkan|Албания|Круя;Арберия
alan|Аланская|steppe|celtic|caucasus|||steppe|Алания|Осетия;Ясы
kurdish|Курдская|iranian|persian|kurd|||iranian|Курдистан|Соран;Ардалан;Битлис
azeri|Азербайджанская|turkic|persian|turkic|||turkic|Азербайджан|Ширван;Карабах;Ак-Коюнлу
tajik|Таджикская|iranian|persian|persian|||iranian|Таджикистан|Саманиды;Гуриды;Бадахшан
pashtun|Пуштунская|iranian|persian|persian|||iranian|Афганистан|Кабул;Кандагар;Дуррани
baloch|Белуджская|iranian|nomad|persian|||iranian|Белуджистан|Калат;Мекран
assyrian|Ассирийская|semitic|persian|aramaic|||semitic|Ассирия|Ниневия;Тур-Абдин
levantine|Левантийская|arabic|persian|arab|||arabic|Сирия|Дамаск;Алеппо;Ливан;Палестина;Иордания
iraqi|Иракская|arabic|persian|arab|||arabic|Ирак|Мосул;Басра;Багдад
egyptian_arab|Египетско-арабская|arabic|egyptian|arab|||arabic|Египет|Тулуниды;Айюбиды;Мамлюки
maghrebi|Магрибская|arabic|punic|arab|||arabic|Магриб|Тунис;Алжир;Марокко;Триполи;Фес
bedouin|Бедуинская|arabic|nomad|arab|||arabic|Аравия|Неджд;Хиджаз;Шаммар;Кувейт
yemeni|Йеменская|arabic|persian|arab|||arabic|Йемен|Сана;Аден;Расулиды
omani|Оманская|arabic|persian|arab|||arabic|Оман|Маскат;Ормуз
andalusi|Андалусская|arabic|persian|arab|||arabic|Аль-Андалус|Гранада;Севилья;Сарагоса;Толедо;Бадахос
coptic_c|Коптская|egyptian|egyptian|egyptian|||egyptian|Египет|Фиваида;Александрия
bulgar|Булгарская|turkic|nomad|turkic|||turkic|Татарстан|Казань;Сувар;Астрахань
khazar|Хазарская|turkic|nomad|turkic|||turkic|Хазария|Тамань;Крымское ханство
bashkir|Башкирская|turkic|nomad|turkic|||turkic|Башкирия|Башкирия;Сибирское ханство
pecheneg|Печенежская|turkic|nomad|turkic|1250|kipchak|turkic|Печенегия|Чёрные клобуки;Берендеи
oghuz|Огузская|turkic|nomad|turkic|||turkic|Туркмения|Сельджуки;Кара-Коюнлу;Мангышлак
kipchak|Кипчакская|turkic|nomad|turkic|||turkic|Казахстан|Половцы;Ногаи;Белая Орда;Казахское ханство
karluk|Карлукская|turkic|persian|turkic|||turkic|Узбекистан|Чагатай;Коканд;Моголистан;Бухара
turkish|Турецкая|turkic|persian|turkic|||turkic|Турция|Караман;Айдын;Гермиян;Османы
mongol|Монгольская|turkic|nomad|mongol|1400|kipchak|turkic|Монголия|Ильханы;Золотая Орда
hunnic|Гуннская|turkic|nomad|turkic|700|bulgar|turkic|Гунния|Акациры;Утигуры
rajput|Раджпутская|indic|indian|indic|||indic|Раджпутана|Мевар;Марвар;Джайпур;Биканер
kashmiri|Кашмирская|indic|indian|indic|||indic|Кашмир|Кашмир;Ладакх`;
export const CULTURES = {};
for (const l of C.trim().split('\n')) { const [k, n, g, st, nm, y, dfl, al, realm, reb] = l.split('|'); CULTURES[k] = { k, n, g, st, nm, y: +y || 0, to: dfl || null, al: al.split(';'), realm, reb: reb.split(';') }; }
// романизация по регионам: латинская культура рождает разные романские народы
export const LATIN_CHILD = { italia: 'italian', gallia: 'french', hispania: 'castilian', dacia: 'romanian', illyria: 'romanian', thracia: 'romanian', africa: 'african_rom', aegyptus: 'african_rom', britannia: 'british_rom', germania: 'french' };
export const NAMES = {
  latin: 'Гай,Луций,Марк,Тиберий,Клавдий,Нерон,Веспасиан,Тит,Траян,Адриан,Антонин,Аврелий,Септимий,Александр,Деций,Галлиен,Аврелиан,Проб,Диоклетиан,Константин,Юлиан,Феодосий,Майориан|Ливия,Агриппина,Зенобия,Елена,Плацидия',
  greek: 'Александр,Никифор,Алексей,Мануил,Иоанн,Михаил,Константин,Лев,Василий,Роман,Андроник,Феодор,Исаак,Ираклий,Димитрий,Леонид,Аристид,Фемистокл|Ирина,Феодора,Анна,Зоя,Елена',
  celtic: 'Бренн,Касивеллаун,Кунобелин,Каратак,Верцингеториг,Артур,Кадваллон,Родри,Лливелин,Оуэн,Конн,Кормак,Ниалл,Брайан,Кеннет,Малькольм,Дункан,Дональд,Руайдри|Боудика,Картимандуя,Гвенвивар,Гормлайт',
  iberian: 'Индибил,Мандоний,Вириат,Каррон,Аллуций,Кавар,Аманн,Тантал,Ретоген,Эдекон|Химилика,Нунила',
  germanic: 'Арминий,Сегест,Ариовист,Германарих,Аларих,Атаульф,Теодорих,Гейзерих,Тотила,Хлодвиг,Хильдерик,Гундобад,Альбоин,Агилульф,Радагайс,Одоакр,Фритигерн|Туснельда,Амаласунта,Брунгильда,Фредегонда',
  norse: 'Харальд,Рагнар,Эйрик,Олаф,Свен,Кнут,Магнус,Хакон,Сигурд,Ингвар,Гудрёд,Вальдемар,Густав,Кристиан,Фредерик,Карл,Биргер|Маргарита,Сигрид,Кристина,Ингеборг',
  slavic: 'Бож,Само,Мезамир,Добрета,Ардагаст,Пирогаст,Кий,Мал,Радим,Вятко,Гостомысл,Боривой,Святополк,Моймир,Ростислав,Коцел,Прибина|Любуша,Дубравка,Ольга',
  rus: 'Святослав,Ярослав,Владимир,Мстислав,Изяслав,Всеволод,Юрий,Андрей,Александр,Даниил,Иван,Василий,Дмитрий,Михаил,Фёдор,Борис,Алексей,Пётр,Павел,Николай|София,Елизавета,Екатерина,Анна,Ольга',
  polish: 'Мешко,Болеслав,Казимир,Владислав,Лешек,Генрих,Сигизмунд,Стефан,Ян,Август,Станислав,Збигнев,Конрад,Земовит,Пшемысл|Ядвига,Анна,Бона', czech: 'Бржетислав,Вратислав,Пржемысл,Вацлав,Карл,Йиржи,Матей,Рудольф,Фердинанд,Собеслав,Отакар,Томаш|Людмила,Элишка', balkanslav: 'Стефан,Крум,Омуртаг,Борис,Симеон,Калоян,Асень,Милутин,Душан,Лазарь,Томислав,Крешимир,Твртко,Милош,Георгий,Пётр,Михаил|Елена,Милица,Десислава',
  baltic: 'Миндовг,Гедимин,Ольгерд,Кейстут,Витовт,Витень,Тройден,Довмонт,Геркус,Вайделот,Намейс,Виестартс,Ягайло,Свидригайло|Бирута,Бируте,Рингайле', uralic: 'Лембит,Каупо,Пургас,Инязор,Овто,Кудым,Пера,Таника,Юрьё,Матти,Каарло,Урхо,Кюёсти|Айно,Лоухи,Нарчатка', hungarian: 'Арпад,Геза,Иштван,Ласло,Кальман,Бела,Андраш,Лайош,Матьяш,Янош,Ференц,Миклош,Имре|Мария,Эржебет,Гизелла',
  balkan: 'Децебал,Буребиста,Диурпан,Ситалк,Севт,Котис,Батон,Скердилаид,Агрон,Георгий,Мирча,Влад,Стефан,Раду,Матей,Карол|Тевта,Мария,Доамна', steppe: 'Атей,Скилур,Фарзой,Инисмей,Распараган,Зантик,Сангибан,Гоар,Респендиал,Дургулель,Гауда|Томирис,Амага,Зарина', turkic: 'Аттила,Кубрат,Аспарух,Тоньюкук,Бумын,Истеми,Тогрул,Алп-Арслан,Мелик-шах,Осман,Орхан,Мурад,Баязид,Мехмед,Селим,Сулейман,Котян,Кончак,Боняк,Тохтамыш|Туракина,Сююмбике,Хюррем', mongol: 'Темучин,Угэдэй,Гуюк,Мункэ,Хубилай,Батый,Берке,Хулагу,Абага,Газан,Узбек,Джанибек|Сорхахтани,Мандухай',
  caucasus: 'Вахтанг,Давид,Георгий,Баграт,Ираклий,Луарсаб,Инал,Темрюк,Хозрой,Урцмай,Сурхай,Шамиль,Багатар|Тамара,Русудан,Гуаранда', armenian: 'Арташес,Тигран,Трдат,Аршак,Пап,Вардан,Ашот,Смбат,Абас,Гагик,Левон,Хетум,Рубен|Эрато,Забел,Парандзем', persian: 'Ардашир,Шапур,Хормизд,Бахрам,Йездигерд,Кавад,Хосров,Якуб,Исмаил,Аббас,Тахмасп,Надир,Керим,Наср,Реза,Митридат,Вологез,Артабан|Борандохт,Азармидохт,Атусса', kurd: 'Саладин,Ширкух,Насир,Ахмад,Бадр,Мубариз,Шараф,Халил|Адила,Хатун',
  aramaic: 'Оденат,Вабаллат,Абгар,Ману,Мар-Афрем,Гамилькар,Ганнон,Адгербал,Бар-Савма,Ишояб,Набу|Зенобия,Дидона,Шамирам', jewish: 'Ирод,Агриппа,Иуда,Симон,Элеазар,Гиркан,Йоханан,Давид,Соломон,Обадия,Иосиф|Саломея,Береника,Дебора', arab: 'Омар,Али,Усман,Муавия,Абд аль-Малик,Харун,аль-Мамун,Ахмад,аль-Муизз,Нур ад-Дин,Бейбарс,Калаун,Юсуф,Идрис,Муса,Фейсал,Сауд,Хусейн,Абдаллах|Арва,Шаджар ад-Дурр,Ситт аль-Мульк',
  egyptian: 'Нектанеб,Петубастис,Псамметих,Амасис,Инар,Хаббаш,Шенуда,Кирилл,Мина,Виктор,Марк|Клеопатра,Арсиноя,Береника', african: 'Натакамани,Таньидамани,Текеридеамани,Силко,Меркурий,Кириак,Сундиата,Муса,Аския Мохаммед,Сонни Али,Идрис Алума,Думама,Амара|Амина,Аманиторе,Аманирена', ethiop: 'Эзана,Калеб,Армах,Лалибэла,Йекуно Амлак,Амдэ-Цыйон,Зара-Якоб,Давид,Сусныйос,Фасиледэс,Иясу,Теодрос,Йоханныс,Менелик|Гудит,Менен,Заудиту', berber: 'Юба,Богуд,Бокх,Масгава,Кусайла,Юсуф,Абд аль-Мумин,Якуб,Ягморасен,Абу Инан,Мазигу|Кахина,Тин-Хинан',
  indic: 'Чандрагупта,Самудрагупта,Кумарагупта,Харша,Бходжа,Притхвирадж,Мухаммад,Алауддин,Шер-шах,Акбар,Джахангир,Пратап,Шиваджи,Баджи-рао,Ранджит,Канишка,Хувишка,Рудрадаман|Разия,Дурга,Ахилья,Лакшми', dravid: 'Раджендра,Кулоттунга,Нарасимха,Махендра,Пулакешин,Викрамадитья,Вишнувардхана,Кришнадева,Харихара,Букка,Типу|Рудрама,Ченнамма,Мангаммал',
  italian: 'Лоренцо,Козимо,Франческо,Лодовико,Галеаццо,Чезаре,Амедео,Карло,Витторио,Гвидо,Обиццо,Руджеро,Фредерико,Альберто,Джованни|Матильда,Катерина,Лукреция,Джованна', french: 'Гуго,Роберт,Филипп,Людовик,Карл,Генрих,Франциск,Иоанн,Раймунд,Гильом,Тибо,Рауль,Рене,Наполеон,Шарль|Алиенора,Анна,Мария,Изабелла', spanish: 'Альфонсо,Фердинанд,Санчо,Рамиро,Педро,Хайме,Энрике,Хуан,Карлос,Филипе,Афонсу,Жуан,Мануэл,Себастьян|Изабелла,Уррака,Хуана,Мария',
  german: 'Генрих,Оттон,Фридрих,Конрад,Лотарь,Рудольф,Альбрехт,Людвиг,Карл,Сигизмунд,Максимилиан,Фердинанд,Иосиф,Леопольд,Вильгельм,Эрнст,Мориц,Георг|Мария Терезия,Агнесса,Елизавета,Гизела', dutch: 'Дирк,Флорис,Вильгельм,Мориц,Ян,Адольф,Филипп,Людовик,Арнольд,Рейналд|Якоба,Вильгельмина,Юлиана', english: 'Альфред,Эдуард,Этельстан,Эдмунд,Гарольд,Вильгельм,Генрих,Ричард,Иоанн,Яков,Карл,Георг,Оливер|Матильда,Мария,Елизавета,Виктория,Анна' };
for (const k in NAMES) { const [m, f] = NAMES[k].split('|'); NAMES[k] = { m: m.split(','), f: f.split(',') }; }
