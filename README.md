# Plasma Light Control

<p align="center">
  <a href="#english">English</a> · <a href="#russian">Русский</a>
</p>

## English

A KDE Plasma 6 panel widget (plasmoid) that controls a lamp exposed through
[Home Assistant](https://www.home-assistant.io/): on/off, brightness, color
(with an HSV color wheel), color temperature, and color presets (stored
locally or synchronized with Home Assistant).

### Preview

<p align="center">
  <img src="screenshots/panel.png" alt="Panel with brightness, color wheel, presets and color temperature" width="352">
</p>

### Features

- **Panel icon**
  - *Left click* – opens/closes the popup
  - *Middle click* – toggles the lamp directly
  - *Mouse wheel* – adjusts brightness
  - The dot on the icon shows the current light color, a red warning sign
    signals a missing connection
- **Popup**
  - Large on/off switch
  - Brightness slider
  - HSV color wheel (angle = hue, radius = saturation)
  - Presets: save the current color with "+", apply with a click, delete
    with a right click (local or synchronized)
  - Color temperature slider (warm ↔ cold) when the lamp supports it
  - Independent control of every lamp in a Home Assistant light group
- **Settings**: URL, access token, entity ID and polling interval, including
  a **Test connection** button

The color and temperature controls are shown only when the lamp reports the
corresponding `supported_color_modes`.

### Requirements

- KDE Plasma 6 (tested with 6.7+)
- A reachable Home Assistant instance
- A **Long-Lived Access Token** (Home Assistant → *Profile → Security →
  Long-Lived Access Tokens*)

### Installation

Download the `.plasmoid` file from the latest
[release](https://github.com/danzicchi/PlasmaLightControl/releases) and install
it with:

```sh
kpackagetool6 --type Plasma/Applet --install plasmalightcontrol-vX.Y.plasmoid
```

From a source checkout, `install.sh` builds the modules, then installs or
updates the package:

```sh
./install.sh
```

or through pnpm:

```sh
pnpm run install:widget
```

Manual install from a checkout needs a build first:

```sh
pnpm install && pnpm run build
kpackagetool6 --type Plasma/Applet --install package    # first install
kpackagetool6 --type Plasma/Applet --upgrade package     # update
```

Then add the widget from the panel context menu (*Add Widgets*), or through
the widget dialog of the panel.

### Configuration

1. Right-click the widget → **Configure Plasma Light Control…**
2. Enter the **Home Assistant URL**, e.g. `http://homeassistant.local:8123`
3. Paste the **Access token**
4. Enter the lamp's **Entity ID**, e.g. `light.living_room`
5. Check the connection with **Test connection**

### Uninstallation

```sh
kpackagetool6 --type Plasma/Applet --remove com.github.danzicchi.plasmalightcontrol
```

### Development

All logic lives in `src/` (TypeScript) and is built into
`package/contents/ui/generated/`. The QML files are hosts: they declare only
the objects that exist in QML (WebSocket, Timer, Loader, Canvas, configuration
aliases) and forward calls to the modules (`panel/session.ts`,
`presets/sync.ts`, `ha/socket.ts`, `panel/configPage.ts`,
`panel/controlMath.ts`). Strings stay in `PanelTexts.qml` because xgettext only
scans `.qml` files. The `.mjs` artifacts are not tracked by git and are rebuilt
from `src/` before every install and release:

```sh
pnpm install
pnpm run build     # regenerates package/contents/ui/generated/*.mjs
pnpm test          # node --test on src/
pnpm run check     # tsc (sources and tests)
pnpm run lint      # biome
pnpm run verify    # check + test + verifies the bundles build cleanly
```

Requires Node 24 or newer and pnpm. Releases are built by CI on `v*` tags: the
workflow runs `verify`, builds the bundles and attaches the packaged
`.plasmoid` to the GitHub release.

## Russian

[↑ English](#english)

Виджет панели KDE Plasma 6 (плазмоид), который управляет лампой из
[Home Assistant](https://www.home-assistant.io/): включение и выключение,
яркость, цвет (HSV-цветовой круг), цветовая температура и цветовые пресеты
(хранятся локально или синхронизируются с Home Assistant).

### Скриншот

<p align="center">
  <img src="screenshots/panel.png" alt="Панель с яркостью, цветовым кругом, пресетами и цветовой температурой" width="352">
</p>

### Возможности

- **Иконка на панели**
  - *Левый клик* — открывает и закрывает всплывающее окно
  - *Средний клик* — включает и выключает лампу
  - *Колесо мыши* — меняет яркость
  - Точка на иконке показывает текущий цвет лампы, красный знак предупреждения
    — отсутствие соединения
- **Всплывающее окно**
  - Большой переключатель включения и выключения
  - Слайдер яркости
  - HSV-цветовой круг (угол — оттенок, радиус — насыщенность)
  - Пресеты: сохранить текущий цвет кнопкой «+», применить кликом, удалить
    правым кликом (локально или с синхронизацией)
  - Слайдер цветовой температуры (тёплый ↔ холодный), если лампа её поддерживает
  - Независимое управление каждой лампой группы Home Assistant
- **Настройки**: URL, токен доступа, entity ID, интервал опроса и кнопка
  **Проверить соединение**

Управление цветом и температурой показывается только если лампа сообщает
соответствующие `supported_color_modes`.

### Требования

- KDE Plasma 6 (проверено на 6.7)
- Доступный экземпляр Home Assistant
- **Long-Lived Access Token** (Home Assistant → *Profile → Security →
  Long-Lived Access Tokens*)

### Установка

Скачай `.plasmoid` из последнего
[релиза](https://github.com/danzicchi/PlasmaLightControl/releases) и установи:

```sh
kpackagetool6 --type Plasma/Applet --install plasmalightcontrol-vX.Y.plasmoid
```

Из исходников `install.sh` собирает модули, а затем ставит или обновляет
пакет:

```sh
./install.sh
```

или через pnpm:

```sh
pnpm run install:widget
```

Ручная установка из исходников требует предварительной сборки:

```sh
pnpm install && pnpm run build
kpackagetool6 --type Plasma/Applet --install package    # первая установка
kpackagetool6 --type Plasma/Applet --upgrade package    # обновление
```

Затем добавь виджет из контекстного меню панели (*Добавить виджеты*) или через
диалог виджетов панели.

### Настройка

1. Правый клик по виджету → **Настроить Plasma Light Control…**
2. Укажи **URL Home Assistant**, например `http://homeassistant.local:8123`
3. Вставь **токен доступа**
4. Укажи **Entity ID** лампы, например `light.living_room`
5. Проверь соединение кнопкой **Проверить соединение**

### Удаление

```sh
kpackagetool6 --type Plasma/Applet --remove com.github.danzicchi.plasmalightcontrol
```

### Разработка

Вся логика лежит в `src/` (TypeScript) и собирается в
`package/contents/ui/generated/`. QML-файлы — хосты: они объявляют только
объекты, существующие в QML (WebSocket, Timer, Loader, Canvas, алиасы
конфигурации), и передают вызовы модулям (`panel/session.ts`,
`presets/sync.ts`, `ha/socket.ts`, `panel/configPage.ts`,
`panel/controlMath.ts`). Строки живут в `PanelTexts.qml`, потому что xgettext
читает только `.qml`. Артефакты `.mjs` в git не входят и пересобираются из
`src/` перед каждой установкой и релизом:

```sh
pnpm install
pnpm run build     # пересобирает package/contents/ui/generated/*.mjs
pnpm test          # node --test по src/
pnpm run check     # tsc (исходники и тесты)
pnpm run lint      # biome
pnpm run verify    # check + test и проверка чистой сборки бандлов
```

Нужны Node 24+ и pnpm. Релизы собирает CI по тегам `v*`: workflow запускает
`verify`, собирает бандлы и прикрепляет упакованный `.plasmoid` к релизу на
GitHub.
