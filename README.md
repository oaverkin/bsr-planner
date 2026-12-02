# BSR Planner — планировщик недели для ESPN Fantasy Hockey

Планировщик состава команды Black Sea Rangers (лига Radio Tkachiki 66, ESPN NHL Fantasy, H2H Most Categories).
Показывает игры по дням, заполнение слотов (9 F, 6 D, 2 UTIL, 2 G), свободных агентов с прибавкой игр, лимит добавлений
и статистику игроков. Программа **только читает** данные ESPN, ничего на сайте не меняет.

## Запуск

Нужен Python 3.8+ (сторонние пакеты не требуются). Для тестов интерфейса дополнительно нужен Node.js.
На Mac, если `python3` не установлен, система предложит поставить Command Line Tools (или установите Python с python.org).

```bash
cd bsr-planner
python3 run.py
```

При первом запуске программа спросит два ключа из cookies сайта fantasy.espn.com (`espn_s2` и `SWID`; взять их можно
в инструментах разработчика браузера: Application → Cookies) и сохранит в `espn_config.json` (в `.gitignore`).
Откроется страница http://127.0.0.1:8765, кнопка «Обновить данные с ESPN» тянет состав, вейверы, расписание и
статистику. Остановить программу: `Ctrl+C`. Планы недель сохраняются в `espn_plans.json` рядом с программой.

Без Python: `python3 tools/bundle.py` соберёт всё в один файл `dist/planner.html`. Он открывается двойным кликом;
данные ESPN в этом режиме обновляются вручную (скрипт для консоли браузера, кнопка покажет инструкцию).

## Как запустить тесты

Из корня проекта:

```bash
python3 -W ignore -m unittest discover tests   # бэкенд: сервер, сборка данных, планы, игровые периоды
node tests/test_domain.js                       # фронтенд: слоты, лимит добавлений, итоги дня, слияние планов
```

Оба набора не обращаются к сети и не требуют ключей ESPN. Успешный прогон заканчивается строкой `OK`
(Python) и `Пройдено тестов: N` (Node).

## Структура проекта

```
bsr-planner/
├── run.py                       точка входа
├── backend/                     серверная часть (Python, только стандартная библиотека)
│   ├── settings.py              Settings (лига, команда, порт), константы, часовой пояс ET
│   ├── config_store.py          ConfigStore: чтение и запись ключей espn_config.json
│   ├── espn_client.py           EspnClient: GET-запросы к ESPN, EspnError
│   ├── stats_packer.py          StatsPacker: статистика игрока в порядке колонок ESPN
│   ├── data_builder.py          PlannerDataBuilder: состав, вейверы, расписание, добавления
│   ├── http_server.py           PlannerHandler: статические файлы и /api/ping, /api/data
│   └── app.py                   main(): ключи, сервер, открытие браузера
├── frontend/                    страница (чистый HTML/CSS/JS, без сборки)
│   ├── index.html               разметка и порядок подключения скриптов
│   ├── css/                     base · layout · table · controls · panels · player-stats
│   └── js/
│       ├── config/              constants.js (лимиты, названия), matchups.js (календарь матчей лиги)
│       ├── utils/               DateUtil, Html, SnapshotParser
│       ├── data/snapshot.js     встроенный снимок данных ESPN (работает до первой синхронизации)
│       ├── domain/              логика без DOM
│       │   ├── LeagueCalendar   матчи лиги, подбор недель
│       │   ├── Week             дни недели, «с какого дня» для добавления
│       │   ├── Schedule         игры команд НХЛ по датам (ET)
│       │   ├── LeagueData       состав, агенты, статистика, расписание из ESPN
│       │   ├── AcquisitionLimit лимит добавлений: 5/7 за игровой день
│       │   ├── PlayerRules      в составе ли игрок в день, в IR ли
│       │   ├── SlotCalculator   заполнение слотов, скамейка, вклад игрока
│       │   ├── WeekPlan         план недели: добавить, убрать, IR, дата действия
│       │   └── PlanSummary      итоговые числа и предупреждения
│       ├── services/            LocalStore, Repositories, LiveApi, ManualSync, PlanMerger
│       ├── ui/                  отрисовка: WeekTabs, SummaryTiles, RosterTable, FreeAgentList,
│       │                        PlayerStatsView, StatsToggle, SyncPanel
│       ├── app/                 App (состояние и перерисовка), EventBinder (события)
│       └── main.js              запуск
├── tools/bundle.py              сборка в один HTML (dist/planner.html)
└── tests/
    ├── test_backend.py          сервер, сборка данных, упаковка статистики (python3 -m unittest discover tests)
    └── test_domain.js           слоты, лимит добавлений, план недели, слияние планов (node tests/test_domain.js)
```

## Как это работает

- **Данные.** `PlannerDataBuilder` собирает ответ из четырёх запросов к ESPN: состав с датами прихода игроков,
  свободные агенты и вейверы (полевые и вратари, со статистикой), расписание команд НХЛ, счётчик добавлений.
- **План.** Добавления, сбросы и перенос в IR хранятся в `localStorage` браузера отдельно по неделям. При обновлении
  данных `PlanMerger` переносит план на свежий состав и сообщает, если игрока из плана забрала другая команда.
- **Даты действий.** Добавленный игрок считается с сегодняшнего дня (вейверы с завтрашнего), сброс и IR действуют с
  выбранного дня. Дату можно поменять кликом по дню в строке игрока. Расчёт идёт по целым дням по времени США (ET).
- **Лимит добавлений.** 5/7 за каждый игровой день матча, округление вниз. Дни без игр (праздники) не считаются:
  21–27 декабря при четырёх игровых днях лимит равен 2.

## Как добавлять функции

| Что менять | Где |
|---|---|
| Расчёт слотов, лимиты | `frontend/js/domain/` и `config/constants.js` |
| Внешний вид таблиц и плиток | `frontend/js/ui/` и `frontend/css/` |
| Новые данные из ESPN | `backend/data_builder.py` (сервер) и `LeagueData.apply` (страница) |
| Календарь матчей на новый сезон | `frontend/js/config/matchups.js` и `backend/settings.py` (сезон) |

Скрипты подключаются обычными тегами `<script>` в `index.html`, порядок важен: сначала config и utils, потом domain,
services, ui и в конце app и main.js.

## Что добавлено в последних версиях

- **Панель дня**: клик по дате в шапке (Пн30 и т.д.) раскрывает игроков с играми в этот день: соперник, счёт, статистика матча (для будущих дней — сезонная), строка «Общая (TOTALS)» как в ESPN, отдельно для вратарей. Игроки на IR не учитываются. Класс `ui/DayPanel.js`, итоги — `domain/DayTotals.js`. Показываются 3 недели.
- **Сортировка свободных агентов и вейверов** по сезонной статистике (GP, G, A, PTS … DEF; у вратарей GS … SV%).
- **Раскрытие статов** раздельно в составе и в списке агентов (контексты `r` / `f` в `ui/StatsToggle.js`).
- **Убранные (dropped) игроки** показываются зачёркнутыми «убран с …» (`LeagueData.drops`).
- **Планы в файле `espn_plans.json`** рядом с программой (`backend/plan_store.py`, `/api/plans`, `services/PlanSync.js`). Файл можно держать в OneDrive: планы одинаковы на разных компьютерах; при возврате в окно подхватываются изменения. localStorage остаётся запасным вариантом.
- Исправлено смещение дат игровых периодов (`backend/scoring_periods.py`): статистика за вчерашние матчи больше не пропадает.

Тесты: `python3 -m unittest discover tests` и `node tests/test_domain.js`. Сборка одного файла: `python3 tools/bundle.py` → `dist/planner.html`.


---

# BSR Planner — weekly lineup planner for ESPN Fantasy Hockey

A lineup planner for the team Black Sea Rangers (league Radio Tkachiki 66, ESPN NHL Fantasy, H2H Most Categories).
It shows games by day, slot usage (9 F, 6 D, 2 UTIL, 2 G), free agents with their extra games, the acquisition limit
and player stats. The program **only reads** ESPN data and never changes anything on the site.

## Running the app

Requires Python 3.8+ (no third-party packages). Node.js is only needed for the frontend tests.
On a Mac without `python3`, the system offers to install Command Line Tools (or install Python from python.org).

```bash
cd bsr-planner
python3 run.py
```

On the first run the program asks for two cookie values from fantasy.espn.com (`espn_s2` and `SWID`; find them in
your browser's developer tools: Application → Cookies) and stores them in `espn_config.json` (git-ignored).
The page opens at http://127.0.0.1:8765; the "Обновить данные с ESPN" (refresh) button loads the roster, waivers,
schedule and stats. Stop the program with `Ctrl+C`. Weekly plans are saved to `espn_plans.json` next to the program.

Without Python: `python3 tools/bundle.py` builds a single file, `dist/planner.html`, which opens by double-click.
In that mode ESPN data is refreshed manually (a browser-console script; the button shows the instructions).

## Running the tests

From the project root:

```bash
python3 -W ignore -m unittest discover tests   # backend: server, data building, plans, scoring periods
node tests/test_domain.js                       # frontend: slots, acquisition limit, day totals, plan merging
```

Neither suite touches the network or needs ESPN keys. A passing run ends with `OK` (Python) and
`Пройдено тестов: N` ("tests passed: N", Node).

## Project structure

```
bsr-planner/
├── run.py            entry point
├── backend/          server side (Python, standard library only): settings, ESPN client, data builder,
│                     scoring periods, week history, game results, plan store, HTTP server
├── frontend/         the page (plain HTML/CSS/JS, no build step)
│   └── js/           config · utils · data (built-in snapshot) · domain (logic without DOM) ·
│                     services (storage, live API, plan file sync) · ui (rendering) · app (state, events)
├── tools/bundle.py   builds one HTML file (dist/planner.html)
└── tests/            test_backend.py (unittest), test_domain.js (node)
```

Scripts are plain `<script>` tags in `frontend/index.html`; order matters: config and utils first, then domain,
services, ui, and finally app and main.js.

## How it works

- **Data.** `PlannerDataBuilder` combines several ESPN requests: roster with acquisition dates, free agents and
  waivers (skaters and goalies, with stats), NHL team schedules, per-day box scores, the acquisition counter.
- **Plan.** Adds, drops and IR moves are stored per week in `espn_plans.json` (and in the browser's `localStorage`
  as a fallback). The file can live in OneDrive so plans are the same on every computer; changes made elsewhere are
  picked up when the window regains focus. On refresh, `PlanMerger` carries the plan over to the new roster.
- **Action dates.** An added player counts from today (waiver claims from tomorrow); drops and IR apply from the
  chosen day, which can be changed by clicking a day in the player's row. Calculations use whole days in US Eastern time.
- **Acquisition limit.** 5/7 per game day of the matchup, rounded down; days without games (holidays) don't count:
  with four game days on Dec 21–27 the limit is 2.

## Recent features

- **Day panel**: click a date in the header to list the players with games that day: opponent, score, game stats
  (season stats for future days), and an ESPN-style "TOTALS" row, with goalies separate. IR players are excluded.
  Three weeks are shown.
- **Free agent / waiver sorting** by season stats (GP, G, A, PTS … DEF; goalies GS … SV%).
- **Separate stats expansion** for the roster and the free-agent list.
- **Dropped players** are shown struck through ("убран с …").
- **Plans in `espn_plans.json`** for syncing between computers.
- Fixed scoring-period date offset, so stats for yesterday's games no longer go missing.

## Adding features

| What to change | Where |
|---|---|
| Slot calculation, limits | `frontend/js/domain/` and `config/constants.js` |
| Tables and tiles appearance | `frontend/js/ui/` and `frontend/css/` |
| New ESPN data | `backend/data_builder.py` (server) and `LeagueData.apply` (page) |
| Next season's matchup calendar | `frontend/js/config/matchups.js` and `backend/settings.py` (season) |
