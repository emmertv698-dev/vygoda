# Источники и лицензии

Игра собрана из открытых материалов. Производные файлы в `assets/` распространяются на условиях лицензий первоисточников.

## Портреты и картины

[The Metropolitan Museum of Art, Open Access](https://github.com/metmuseum/openaccess), CC0. 108 портретов (`assets/face`) и 63 картины (`assets/scene`, круглые фрагменты в `assets/ui/places.webp`) из собрания музея. Номер предмета для каждой записан в `tools/paint.json`, страница предмета: `https://www.metmuseum.org/art/collection/search/<номер>`.

Изменено: обрезано, выровнено по цвету и свету, сжато. Люди на портретах не имеют отношения к персонажам игры.

## Музыка и звуки

Все файлы лежат в `assets/audio`, перекодированы в MP3, некоторые укорочены. Каждый распространяется по лицензии своего источника.

**[0ad/0ad](https://github.com/0ad/0ad)**, коммит `61a3b95`. © Wildfire Games, <http://www.wildfiregames.com/>, [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/): `idyll harvest solstice tavern seasons expedition twoseas fledgling upstart corner sands atlas karmic eastern_dreams mediterranean_waves`, звуки мест `amb_*`, короткие звуки `sfx_*`.

**[wesnoth/wesnoth](https://github.com/wesnoth/wesnoth)**, музыка The Battle for Wesnoth.

| Файл | Исходный файл | Автор | Лицензия |
| --- | --- | --- | --- |
| `minstrels` | `traveling_minstrels.ogg` | Mattias Westlund | GNU GPL 2 или новее |
| `legends` | `legends_of_the_north.ogg` | Mattias Westlund | GNU GPL 2 или новее |
| `silvan` | `silvan_sanctuary.ogg` | Mattias Westlund | GNU GPL 2 или новее |
| `wanderer` | `wanderer.ogg` | Timothy Pinkham | GNU GPL 2 или новее |
| `love` | `love_theme.ogg` | Ryan Reilly | GNU GPL 2 или новее |
| `northerners` | `northerners.ogg` | Stephen Rozanc | GNU GPL 2 или новее |
| `battle` | `battle.ogg` | Aleksi Aubry-Carlson | GNU GPL 2 или новее |
| `sheets` | `three-sheets.ogg` | Scott Buckley | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `return` | `return_to_wesnoth.ogg` | Mattias Westlund | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

Текст лицензии: <https://www.gnu.org/licenses/old-licenses/gpl-2.0.html>.

**[unknown-horizons/unknown-horizons](https://github.com/unknown-horizons/unknown-horizons)**: `coast`, «Ireland's Coast» by Matthew Pablo (<http://www.matthewpablo.com>), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/); `frontier` (`newfrontier.ogg`), команда Unknown Horizons, [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/).

## Гербы и значки

- Знаки на гербах (`assets/ui/arms.webp`): [drawshield/Drawshield-Code](https://github.com/drawshield/Drawshield-Code), GNU GPL 3; всадник, иерусалимский крест, лапчатый крест и звезда из [Azgaar/Armoria](https://github.com/Azgaar/Armoria), CC0. Какой знак откуда взят, записано в `tools/arms.txt`. Исторические гербы переданы упрощённо.
- Значки товаров и страниц (`src/data/icons.js`): [game-icons/icons](https://github.com/game-icons/icons), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Авторы: Lorc, Delapouite, Darkzaitzev, Faithtoken, Willdabeast, Skoll, sbed. Список в `tools/icons.txt`. Контуры слегка упрощены.

## Карта

- [Natural Earth](https://www.naturalearthdata.com/): берега, реки, озёра, цвет суши. Общественное достояние.
- [Terrain Tiles](https://github.com/tilezen/joerd) в AWS Open Data: рельеф. Данные: SRTM и GMTED2010 (USGS), ETOPO1 (NOAA), EU-DEM (Copernicus, European Environment Agency) и другие источники из [списка Tilezen](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

Границы провинций, исторические названия и начальная расстановка держав составлены для этой игры и местами упрощены. Графство Хоэнфельс и его люди выдуманы, их соседи, императоры и курфюрсты взяты из истории и местами вольно.

## Шрифты

[Cormorant](https://github.com/CatharsisFonts/Cormorant), Christian Thalmann; [Literata](https://github.com/googlefonts/literata), TypeTogether; [Onest](https://github.com/simpals/onest), Simpals, Dmitri Voloshin, Andrey Kudryavtsev. SIL Open Font License 1.1.
