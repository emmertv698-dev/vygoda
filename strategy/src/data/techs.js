// Древо технологий: 9 эпох × 6 ветвей × 4 технологии = 216.
// Строка: id|Название|иконка|эффекты|описание. Эффекты: ключ+число (проценты или единицы), !ключ — открывает действие/постройку/реформу, ^id — перекрёстное требование.
export const ERAS = [
  { n: 'Античность', y: 1, to: 300, c: '#b8643c' }, { n: 'Закат древности', y: 300, to: 600, c: '#9a5b63' }, { n: 'Раннее Средневековье', y: 600, to: 1000, c: '#5f7f55' },
  { n: 'Высокое Средневековье', y: 1000, to: 1300, c: '#4b7a8c' }, { n: 'Осень Средневековья', y: 1300, to: 1500, c: '#8a6a3a' }, { n: 'Реформация и открытия', y: 1500, to: 1650, c: '#a8842c' },
  { n: 'Век Просвещения', y: 1650, to: 1800, c: '#6b6aa8' }, { n: 'Век пара и наций', y: 1800, to: 1914, c: '#7a4b3a' }, { n: 'Новейшее время', y: 1914, to: 2000, c: '#3f7f8a' }];
export const BRANCHES = {
  gov: { n: 'Государство', i: 'tribunal-jury', c: '#c08a3e' }, dip: { n: 'Дипломатия', i: 'shaking-hands', c: '#4f9fb5' }, eco: { n: 'Торговля и финансы', i: 'coins', c: '#c9a93a' },
  pro: { n: 'Хозяйство и инженерия', i: 'gears', c: '#8d9a55' }, sci: { n: 'Наука и культура', i: 'scroll-unfurled', c: '#8f78c4' }, mil: { n: 'Военное дело', i: 'crossed-swords', c: '#b5544a' } };
const SRC = {
gov: `
census|Перепись и ценз|bookmarklet|tax+6 govCap+10|Подданных считают, имущество оценивают: налог перестаёт быть грабежом.
roman_law|Писаное право|scales|unrest-1 legit+5|Законы на бронзовых досках одинаковы для сильного и слабого.
provinces|Провинциальное управление|village|govCap+20 autonomy-5 !courthouse|Наместник, казначей и судья — три человека, которые держат край.
bureaucracy|Штат писцов|quill-ink|admin+8 stabCost-5|Папирус дороже хлеба, но без него нет империи.
tetrarchy|Соправление|crown-coin|govCap+15 legit+5 stab+1|Власть делят, чтобы её не разорвали.
colonate|Колонат|wheat|tax+5 growth-1 unrest+1|Земледельца прикрепляют к земле: казна довольна, земледелец нет.
codex|Свод законов|law-star|unrest-1 admin+8 integ+5|Тысячи указов сведены в одну книгу.
fisc|Королевский фиск|locked-chest|tax+6 autonomy-3|Казна правителя отделена от сундука его спальни.
feudal|Ленная система|castle|vassalCap+2 autonomy+4 power+5 !vassalage|Земля в обмен на верность; верность в обмен на землю.
counts|Графы и посланцы|horse-head|control+5 govCap+15|Граф правит, а государев посланец проверяет графа.
immunity|Иммунитетные грамоты|scroll-quill|unrest-1 tax-2 legit+8|Привилегия, данная вовремя, дешевле мятежа.
coronation|Помазание на царство|jeweled-chalice|legit+12 prestige+5 stab+1|Корона от людей, власть от неба.
estates|Сословные собрания|public-speaker|unrest-2 tax+5 !diet|Налог, на который согласились, платят охотнее.
charter|Городские хартии|stone-tower|prod+6 trade+5 !freecity|Городской воздух делает свободным.
chancery|Государева канцелярия|envelope|admin+10 dipRep+1|Письмо с печатью быстрее войска.
magna|Хартия вольностей|scroll-unfurled|legit+8 unrest-1 stabCost-10|Государь обещает подчиняться закону — и иногда подчиняется.
offices|Приказы и палаты|desk|admin+12 govCap+20|Каждому делу — своя изба и свой дьяк.
sovereign_tax|Постоянный налог|receive-money|tax+10 unrest+1|Подать, собранная на войну, остаётся и в мирное время.
standing_council|Тайный совет|conversation|admin+6 spy+5 stab+1|Решения принимают немногие, но каждый день.
cadastre|Земельный кадастр|treasure-map|tax+8 autonomy-5|Поле измерено — значит, обложено.
absolutism|Абсолютизм|throne-king|govCap+40 autonomy-8 dipRep-1|Государство — это один человек. По крайней мере, он так считает.
intendants|Интенданты|spy|control+8 tax+6|Чиновник без родства в провинции берёт меньше и доносит больше.
state_church|Государственная церковь|church|conv+10 unrest-1 legit+5|Пастырей назначает корона.
civil_reg|Приходские книги|open-book|growth+3 admin+8|Рождения, браки и смерти — впервые все до одной.
constitution|Конституция|scroll-quill|legit+15 unrest-2 !parliament|Основной закон ограничивает всех, включая его авторов.
separation|Разделение властей|divided-square|admin+10 stab+1 research+5|Власть останавливает власть.
civil_service|Табель о рангах|stairs-goal|admin+15 govCap+30|Чин получают за службу, а не за прадеда.
police|Регулярная полиция|police-badge|unrest-2 counterspy+10|Порядок становится профессией.
nation_state|Национальное государство|flying-flag|culture+25 govCap+40 unrest+1|Народ желает собственного паспорта.
civil_code|Гражданский кодекс|law-star|integ+15 unrest-1 trade+5|Один закон от океана до гор.
suffrage|Всеобщее избирательное право|vote|legit+15 unrest-2|У каждого один голос; считать их — отдельное искусство.
ministries|Кабинет министров|capitol|admin+20 govCap+40|Правительство, которое можно отправить в отставку без казни.
welfare|Социальное государство|hospital-cross|unrest-3 growth+4 tax+5|Пенсии оказались надёжнее гвардии.
planning|Государственное планирование|histogram|prod+12 admin+10|Будущее расписано по пятилеткам.
human_rights|Права человека|person|dipRep+2 unrest-2 legit+10|Есть вещи, которые государству делать нельзя.
e_gov|Электронное правительство|processor|admin+25 autonomy-10 tax+8|Очередь к чиновнику отменена.`,
dip: `
hospitality|Право гостеприимства|knocked-out-stars|envoySpeed+10 opinion+5|Посол неприкосновенен, пока ест ваш хлеб.
client_kings|Клиентские цари|crown-of-thorns|vassalCap+2 integ+5|Зачем править самому, если царь согласен платить?
hostages|Почётные заложники|manacles|trust+8 aeDecay+5|Сын соседа растёт при вашем дворе и учит ваш язык.
amphictyony|Священные союзы|temple-gate|dipCap+1 !league|Племена клянутся у одного алтаря: союз скрепляет не меч, а храм.
foederati|Федераты|tribal-shield|vassalCap+1 power+4 unrest-1|Вчерашний варвар стережёт границу за хлеб и титул.
subsidies|Золото вместо мечей|swap-bag|bribe+15 trade+3|Год мира стоит дешевле года войны.
council|Вселенские соборы|pope-crown|conv+8 dipRep+1 !concordat|Спор о словах решает судьбу стран.
gift_economy|Дары и ответные дары|present|opinion+8 prestige+5|Шёлковый халат на плечах вождя говорит громче посла.
missi|Государевы гонцы|horse-head|envoys+1 envoySpeed+10|Свежие лошади ждут на каждой станции.
commendation|Коммендация|shaking-hands|vassalCap+2 integ+5|Руки вассала в руках сеньора.
renovatio|Обновление империи|imperial-crown|imperial+10 legit+5 !holycrown|Рим умер, да здравствует Рим!
truce_of_god|Божий мир|peace-dove|aeDecay+10 unrest-1|От вечера среды до утра понедельника не воюют.
dynastic|Брачная политика|linked-rings|marriage+25 dipCap+1|Пусть воюют другие; ты, счастливая, вступай в брак.
arbitration|Третейский суд|scales|dipRep+1 trust+8 !mediate|Спор двух государей решает третий — и обоим должен остаться другом.
concord|Конкордаты|papers|unrest-1 conv+5 imperial+5|Епископу — посох, императору — меч, юристам — работа.
hansa|Союзы городов|castle-ruins|trade+8 dipCap+1|Города заключают договоры, не спрашивая королей.
resident|Постоянные посольства|temple-door|envoys+1 opinion+5 !embassy|Посол больше не уезжает.
golden_bull|Золотая булла|eagle-emblem|imperial+15 !electors|Семеро выбирают одного. Печать из чистого золота.
union_crown|Династическая уния|queen-crown|marriage+25 integ+8 !union|Две короны на одной голове.
protocol|Церемониал и ранги|top-hat|prestige+10 opinion+5|Кто первым входит в дверь — вопрос войны и мира.
balance|Баланс сил|scales|dipCap+1 aeDecay+10 !coalition|Сильнейшему всегда противостоят остальные.
cipher|Дипломатический шифр|combination-lock|counterspy+15 spy+10 !secret|Договор, о котором не знают, работает лучше.
cuius_regio|Чья власть, того и вера|holy-symbol|unrest-2 imperial+10 !relpeace|Вера подданных следует за верой князя.
land_purchase|Купля земель|house-keys|bribe+10 !purchase|Провинцию можно не завоёвывать, если продавец сговорчив.
sovereignty|Суверенитет|shield-echoes|trust+10 imperial-5 counterspy+10|Во внутренние дела не вмешиваются. Почти.
commercial_treaty|Торговые трактаты|contract|trade+10 opinion+5 !customs|Пошлины снижают, портвейн дешевеет, дружба крепнет.
family_pact|Семейные пакты|family-tree|dipCap+1 marriage+20|Все эти короли — кузены.
foreign_office|Министерство иностранных дел|capitol|envoys+1 dipRep+1 dipCap+1|У внешней политики появились отделы, архив и лестница в три пролёта.
concert|Концерт держав|round-table|prestige+10 aeDecay+15 !congress|Пять держав решают за всех; остальным сообщат. Съезды длятся на день дольше.
telegraph_dip|Телеграфная дипломатия|radio-tower|envoySpeed+60 bribe+5|Ультиматум доходит за час. Обдумать его столько же.
spheres|Сферы влияния|world|vassalCap+2 trade+6 !influence|Карту делят цветными карандашами.
hague|Международный арбитраж|gavel|dipRep+2 trust+10 aeDecay+10|В Гааге построили дворец для мира.
league_nations|Лига Наций|earth-africa-europe|dipCap+2 imperial+5 !sanctions|Первый парламент государств. Без зубов, но с трибуной.
hotline|Прямая линия|phone|envoySpeed+100 counterspy+10 trust+5|Две красные трубки и двенадцать минут на размышление.
united|Объединённые Нации|laurels|dipRep+2 dipCap+2 aeDecay+20|Право вето — плата за то, что сильные вообще пришли.
supranational|Наднациональный союз|stars-stack|imperial+30 dipCap+2 !supraunion|Общий рынок, общие суды, общее будущее.`,
eco: `
coinage|Монетный стандарт|two-coins|trade+6 tax+3|Монета весит столько, сколько на ней написано.
roads|Мощёные дороги|stone-path|trade+5 control+5 envoySpeed+15 !road|Все дороги ведут к сборщику пошлин.
market_law|Рыночное право|shop|trade+6 !market|Весы проверены, торг разрешён с восхода.
sea_loans|Морской заём|trireme|trade+7 !harbor|Корабль тонет — долг прощён; доплывёт — плати треть.
guild_corp|Коллегии ремесленников|hammer-nails|prod+6|Мастера держатся вместе и держат цену.
silk_route|Караванные пути|camel|trade+10|От колодца до колодца, от империи до империи.
gold_solidus|Золотой солид|coins|trade+5 bribe+5|Семь веков без порчи монеты.
annona|Хлебное снабжение|flour|growth+3 unrest-1|Город сыт — город спокоен.
silver_penny|Серебряный пенни|coins-pile|tax+4 trade+4|Мелкая монета доходит до каждого двора.
fairs|Ярмарки|shop|trade+8|Шесть недель в году здесь говорят на всех языках.
customs|Мыт и пошлины|barrier|trade+5 tax+4|Мост ничей, но сборщик на нём уже стоит.
river_trade|Речные волоки|wood-canoe|trade+7 envoySpeed+5|Ладьи тащат посуху из моря в море.
banking|Меняльные лавки|bank|trade+6 !loan ^charter|Скамья менялы: если обманул — скамью ломают.
bills|Вексель|receive-money|trade+8 bribe+5|Золото остаётся дома, едет бумага.
insurance|Морское страхование|sailboat|trade+7|Риск продан — купец спит.
guild_reg|Цеховые уставы|anvil|prod+8 trade+3|Длина свечи и вес подмастерья определены уставом.
double_entry|Двойная запись|abacus|tax+6 trade+6 admin+5|Дебет сошёлся с кредитом. Слава Господу.
bank_house|Банкирские дома|bank|trade+8 !bank|Короли занимают, банкиры запоминают.
mint_reform|Государственная чеканка|coinflip|tax+6 trade+4|Профиль государя в каждом кошельке.
putting_out|Рассеянная мануфактура|spinning-wheel|prod+10|Прялка стоит в избе, а прибыль — в городе.
bourse|Биржа|chart|trade+10|Торгуют тем, чего ещё нет.
chartered|Торговые компании|galleon|trade+12 prestige+5|У купцов появляются собственные договоры и форты.
exchange_col|Обмен Старого и Нового Света|corn|growth+6 trade+6|Картофель изменит историю сильнее пушек.
mercantilism|Меркантилизм|locked-chest|tax+6 trade+6 dipRep-1|Вывозить товар, ввозить золото.
central_bank|Центральный банк|bank|tax+8 trade+8 ^double_entry|Государственный долг становится товаром.
physiocrats|Физиократия|plow|growth+4 prod+5|Богатство растёт из земли, если ему не мешать.
free_trade|Свобода торговли|cargo-ship|trade+14 opinion+5|Невидимая рука нащупала пристань.
stock_co|Акционерные общества|profit|prod+8 trade+8|Паи маленькие, предприятие большое.
industrial_bank|Промышленный кредит|bank|prod+10 trade+6|Банк строит железную дорогу, железная дорога строит банк.
gold_standard|Золотой стандарт|gold-stack|trade+12 bribe+5|Все валюты — одно и то же золото разной огранки.
corporations|Корпорации|factory|prod+12|Юридическое лицо не стареет и не спит.
unions|Профсоюзы|team-idea|unrest-2 prod+3|Восемь часов труда, восемь отдыха, восемь сна.
keynes|Регулирование спроса|chart|tax+8 prod+8 stab+1|Копать ямы и закапывать — тоже политика.
consumer|Общество потребления|shopping-cart|trade+15 growth+2|Холодильник в рассрочку.
containers|Контейнерные перевозки|cargo-crane|trade+16|Стальной ящик победил расстояния.
globalization|Глобальные рынки|world|trade+20 opinion+5|Биржа не закрывается: где-то всегда утро.`,
pro: `
crop_rotation|Двуполье и пар|plow|growth+4 !farm|Половина поля отдыхает, вторая кормит.
aqueducts|Акведуки|aqueduct|growth+4 unrest-1|Вода идёт в город сама.
concrete|Римский бетон|brick-wall|build-8 !workshop|Вулканический пепел, известь и две тысячи лет запаса прочности.
watermill|Водяная мельница|water-mill|prod+6|Река мелет зерно, а рабы отдыхают.
noria|Нория и каналы|well|growth+4 prod+3|Колесо поднимает реку на поля.
steelwork|Сварной булат|anvil-impact|power+4 prod+4|Узор на клинке рассказывает, кто его ковал.
glassblow|Стеклодувное дело|wine-glass|trade+5 prod+4|Стекло становится дешевле серебра.
domes|Купол на парусах|byzantin-temple|prestige+8 conv+5|Купол висит на золотой цепи с небес.
heavy_plow|Тяжёлый плуг|plow|growth+7|Железный лемех берёт северную глину.
horse_collar|Хомут и подкова|horseshoe|growth+4 trade+3|Лошадь пашет вдвое быстрее вола.
three_field|Трёхполье|field|growth+6|Озимые, яровые, пар.
monastery_works|Монастырское хозяйство|medieval-barracks|growth+3 research+4 conv+4|Молись, трудись и записывай урожай.
windmill|Ветряная мельница|windmill|prod+7|Ветер ничей, а мельница — баронская.
gothic|Готическая архитектура|church|prestige+10 legit+5 !cathedral|Камень учится стоять на цыпочках.
mining_pump|Шахтный водоотлив|mining|prod+8|Глубже, чем позволял водоносный слой.
draining|Осушение польдеров|dam|growth+5|Бог создал море, а мы — берега.
blast|Доменная печь|furnace|prod+10 power+4 !foundry|Чугун течёт рекой.
clockwork|Механические часы|stopwatch|admin+5 prod+4|Время перестало быть церковным.
canal_locks|Шлюзы|dam|trade+8|Корабли поднимаются по ступеням.
printing|Печатный станок|book-pile|research+12 conv-5 unrest+1|Мысль стоит теперь два гроша.
caravel|Каравелла|caravel|trade+8 envoySpeed+10|Идёт круто к ветру и возвращается.
glass_optics|Очки и линзы|magnifying-glass|research+6|Мастера работают на двадцать лет дольше.
new_crops|Новые культуры|potato|growth+8 ^exchange_col|Картофель, кукуруза и томат осваивают Европу.
manufactory|Мануфактура|gears|prod+12 !manufactory|Сто рук делают одну булавку.
steam_pump|Паровая машина|steam|prod+10|Огонь поднимает воду.
agro_rev|Аграрная революция|corn|growth+9|Репа, клевер и огораживания.
textile|Прядильные машины|spinning-wheel|prod+10 trade+5|Одна Дженни заменяет восемь прях.
coke_iron|Кокс и пудлингование|coal-wagon|prod+10 power+4|Лес отдыхает, уголь горит.
railways|Железные дороги|steam-locomotive|trade+12 control+10 envoySpeed+40 !railway|Расстояния начинают измерять часами.
bessemer|Бессемеровская сталь|metal-bar|prod+12 power+6|Двадцать минут вместо двух суток.
electricity|Электрификация|light-bulb|prod+12 research+5|Ночь отменяется.
fertilizer|Минеральные удобрения|chemical-drop|growth+10|Хлеб из воздуха.
assembly|Конвейер|factory-arm|prod+16 !plant|Автомобиль каждые три минуты.
nuclear|Атомная энергетика|nuclear-plant|prod+14 prestige+10|Солнце в бетонном корпусе.
green_rev|Зелёная революция|wheat|growth+12|Короткий колос кормит миллиард.
automation|Автоматизация|robot-golem|prod+18|Станок сам решает, что точить.`,
sci: `
philosophy|Философские школы|greek-temple|research+6|Сомневаться — первое дело мудреца.
library|Библиотеки|bookshelf|research+6 !library|Сто тысяч свитков и один смотритель с фонарём.
geography|Описание Земли|compass|trade+3 envoySpeed+5 research+3|Мир — это плащ, раскинутый от Геракловых столпов до Инда.
medicine|Учение о четырёх гуморах|caduceus|growth+2|Лечит не всегда верно, но уже по книге.
codex_book|Кодекс вместо свитка|open-book|research+5 conv+4|Книгу можно листать — и прятать под плащом.
monastic|Монастырские школы|monk-face|research+4 conv+6|Пока рушатся стены, кто-то переписывает Вергилия.
numerals|Индийские цифры|abacus|tax+3 research+5|Девять знаков и кружок, который ничего не значит.
theology|Патристика|holy-grail|conv+8 legit+4|Восемь веков будут спорить о том, что они имели в виду.
translation|Дома мудрости|scroll-unfurled|research+8|Грек переведён на арабский, араб — на латынь.
algebra|Алгебра|calculator|research+6 build-4|Восполнение и противопоставление.
minuscule|Каролингский минускул|quill|admin+5 research+4|Буквы наконец отделились друг от друга.
chronicles|Летописание|scroll-quill|prestige+6 legit+5|«В лето такое-то не бысть ничтоже».
universities|Университеты|graduate-cap|research+10 !university|Студенты бунтуют, профессора спорят, наука движется.
scholastics|Схоластика|thought-bubble|research+5 conv+4|Вера ищет понимания.
chivalry|Куртуазная культура|lyre|prestige+8 marriage+10 opinion+3|Сюзерену — меч, даме — стихи.
compass_sci|Магнитный компас|compass|trade+6 envoySpeed+8|Игла знает север лучше звезды.
humanism|Гуманизм|quill-ink|research+8 dipRep+1|В центре — человек, желательно с латынью.
perspective|Искусство Возрождения|palette|prestige+15|Меценат покупает вечность.
quarantine|Карантин|plague-doctor-profile|growth+4 unrest-1|Сорок дней на рейде.
cartography|Картография|treasure-map|trade+5 envoySpeed+8|Белые пятна раздражают королей.
heliocentric|Гелиоцентризм|orbital|research+8 conv-3|И всё-таки она вертится.
vernacular|Книга на родном языке|book-cover|culture+20 research+4|Народ впервые читает сам.
anatomy|Анатомия|ribcage|growth+3 research+4|Гален ошибался.
academies|Академии|greek-temple|research+8 prestige+6|Государь платит учёным, учёные хвалят государя.
sci_method|Научный метод|microscope|research+14|Природу допрашивают с пристрастием.
encyclopedia|Энциклопедия|bookshelf|research+8 unrest+1 culture+10|Двадцать восемь томов, опасных для трона.
vaccination|Вакцинация|syringe|growth+7|Коровья оспа спасает человечество.
opera|Опера и театр|drama-masks|prestige+10 opinion+3|Послы встречаются в ложах.
public_school|Всеобщая школа|teacher|research+12 culture+20 admin+5|Учитель выиграет следующую войну.
evolution|Теория эволюции|dna2|research+8 conv-8|Неприятное родство.
germ|Микробиология|microscope|growth+10|Мойте руки.
photography|Фотография и газеты|newspaper|prestige+8 spy+5|Общественное мнение получило картинку.
relativity|Новая физика|atom|research+15|Здравый смысл отменён.
antibiotics|Антибиотики|pill|growth+12|Плесень, изменившая демографию.
space|Космонавтика|rocket|prestige+30 research+10|Маленький шаг и очень большой бюджет.
internet|Глобальная сеть|world|research+20 trade+10 culture+10|Все библиотеки мира и немного котов.`,
mil: `
legion|Регулярная пехота|roman-shield|power+6|Строй сильнее героя.
siege_craft|Осадное дело|catapult|power+4 !walls|Стены построили инженеры — инженеры их и возьмут.
limes|Укреплённые рубежи|watchtower|fort+10 unrest-1|Вал, ров и башня через каждую милю.
auxilia|Вспомогательные войска|spartan|power+5 culture+5|Двадцать пять лет службы за гражданство.
cataphract|Катафракты|mounted-knight|power+6|Железный всадник на железном коне.
stirrup|Стремя|saddle|power+7|Маленькая петля, перевернувшая войну.
field_army|Полевые армии|crossed-swords|power+5 fort-3|Граница тонкая, резерв быстрый.
greek_fire|Греческий огонь|fire-bowl|power+4 counterspy+5|Состав знают двое, и оба молчат.
mail|Кольчужная дружина|chain-mail|power+6|Тридцать тысяч колец и один кузнец.
longship|Драккары|drakkar|power+5 trade+3|Мелкая осадка и дурные намерения.
shield_wall|Стена щитов|shield-bash|power+5|Плечом к плечу.
motte|Замки на насыпи|castle|fort+12 control+4|Неделя работы — век господства.
knights|Рыцарство|mounted-knight|power+8 prestige+4|Конь, доспех и родословная.
stone_castle|Каменные замки|castle|fort+12|Камень не горит.
crossbow|Арбалет|crossbow|power+6|Запрещён Собором, куплен всеми.
orders|Духовно-рыцарские ордена|templar-shield|power+5 conv+6|Монахи с мечами и векселями.
longbow|Дальний лук|bow-arrow|power+6|Йомен против рыцаря, счёт в пользу йомена.
gunpowder|Порох|powder|power+8|Дым, грохот и конец эпохи замков.
pikes|Пехотная баталия|pikeman|power+7|Лес пик не боится лошадей.
condottieri|Наёмные компании|knight-banner|power+6 bribe+5|Верность с почасовой оплатой.
tercio|Терция|musket|power+8|Пика и мушкет в одном каре.
star_fort|Бастионная крепость|locked-fortress|fort+15|Геометрия против ядер.
galleon|Галеон|galleon|power+6 trade+4|Плавучая батарея с трюмом для серебра.
drill|Строевое учение|rank-3|power+8|Сорок два приёма с мушкетом.
line_inf|Линейная тактика|musket|power+9|Три шеренги и барабан.
bayonet|Штык|bayonet|power+7|Пуля — дура.
conscription|Рекрутская повинность|rank-2|power+10 unrest+1|По одному с двадцати дворов.
field_art|Полевая артиллерия|field-gun|power+10|Бог на стороне больших батарей.
mass_army|Массовая армия|american-shield|power+12 unrest+1|Вооружённый народ.
rifles|Нарезное оружие|winchester-rifle|power+12|Дальность выросла втрое, генералы не заметили.
ironclad|Броненосцы|battleship|power+10|Дерево списано.
general_staff|Генеральный штаб|position-marker|power+10 admin+5|Война по расписанию поездов.
tanks|Танковые войска|battle-tank|power+16|Прорыв на гусеницах.
air_force|Авиация|jet-fighter|power+16|Линия фронта осталась внизу.
nukes|Ядерное сдерживание|nuclear-bomb|power+30 prestige+10 dipRep-1|Оружие, которым нельзя воспользоваться.
satellites|Спутниковая разведка|satellite|power+14 spy+20 counterspy+15|Сверху видно всё.` };
export const TECHS = {}, TECH_LIST = [];
const parse = s => { const e = {}, u = [], x = []; for (const t of s.split(' ')) { if (t[0] === '!') u.push(t.slice(1)); else if (t[0] === '^') x.push(t.slice(1)); else { const m = /^([a-zA-Z]+)([+-]\d+)$/.exec(t); if (!m) throw Error('эффект ' + t); e[m[1]] = +m[2]; } } return { e, u, x }; };
for (const b in SRC) SRC[b].trim().split('\n').forEach((l, i) => {
  const [id, n, ic, fx, d] = l.split('|'), era = i >> 2, k = i & 3, E = ERAS[era], q = parse(fx);
  const span = E.to - E.y, year = Math.round(E.y + span * (k * .23 + .04 + (Object.keys(SRC).indexOf(b) % 3) * .03));
  const prev = SRC[b].trim().split('\n').map(z => z.split('|')[0]);
  const req = k >= 2 ? [prev[i - 2]] : era ? [prev[i - 2 + (k ? 0 : 0)]] : [];
  const t = { id, n, ic, d, b, era, k, i, year, e: q.e, u: q.u, req: [...req, ...q.x], cost: Math.round(span * 12 / 24 * (1 + .26 * era) * (.92 + k * .06)) };
  TECHS[id] = t; TECH_LIST.push(t);
});
export const EFFECT_NAMES = { tax: 'Налоги', prod: 'Производство', trade: 'Торговля', growth: 'Рост населения', research: 'Наука', admin: 'Административная власть', govCap: 'Ёмкость управления', stab: 'Стабильность', stabCost: 'Цена стабильности', unrest: 'Волнения', legit: 'Легитимность', autonomy: 'Автономия', control: 'Контроль', dipRep: 'Дипломатическая репутация', dipCap: 'Ёмкость договоров', envoys: 'Послы', envoySpeed: 'Скорость послов', opinion: 'Расположение соседей', trust: 'Прирост доверия', bribe: 'Сила подкупа', vassalCap: 'Предел вассалов', integ: 'Интеграция вассалов', marriage: 'Династические браки', imperial: 'Имперский авторитет', aeDecay: 'Забвение агрессии', spy: 'Разведка', counterspy: 'Контрразведка', conv: 'Обращение в веру', culture: 'Ассимиляция', prestige: 'Престиж', build: 'Цена построек', power: 'Военная мощь', fort: 'Оборона', influence: 'Влияние', cap: 'Предел населения', speed: 'Скорость послов' };
export const UNLOCK_NAMES = { courthouse: 'Постройка: Управа', vassalage: 'Договор: добровольный вассалитет', diet: 'Сословный сейм', freecity: 'Вольные города', parliament: 'Парламентское правление', league: 'Основание священного союза', concordat: 'Религиозный конкордат', holycrown: 'Реформа: Священная корона', mediate: 'Посредничество в кризисах', embassy: 'Постройка: Посольский двор', electors: 'Реформа: Коллегия курфюрстов', union: 'Личные унии', coalition: 'Коалиции против гегемона', secret: 'Тайные договоры', relpeace: 'Реформа: Религиозный мир', purchase: 'Договор: покупка провинций', customs: 'Договор: таможенный союз', congress: 'Международные конгрессы', influence: 'Сферы влияния', sanctions: 'Коллективные санкции', supraunion: 'Реформа: Наднациональный союз', road: 'Постройка: Тракт', market: 'Постройка: Рынок', harbor: 'Постройка: Гавань', loan: 'Договор: заём', bank: 'Постройка: Банк', farm: 'Постройка: Поместье', workshop: 'Постройка: Мастерские', cathedral: 'Постройка: Собор', foundry: 'Постройка: Литейный двор', manufactory: 'Постройка: Мануфактура', railway: 'Постройка: Железная дорога', plant: 'Постройка: Завод', library: 'Постройка: Библиотека', university: 'Постройка: Университет', walls: 'Постройка: Стены' };
