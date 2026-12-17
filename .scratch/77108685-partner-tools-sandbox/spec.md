Status: ready-for-agent

# Лэндинг для тестирования партнерских инструментов

Kaiten: https://cherehapa.kaiten.ru/space/boards/card/77108685  
Leaf: `test-landings`  
Ветка (на implement): `feature-77108685-partner-tools-sandbox` от `main`

## Problem Statement

QA и разработчики не могут удобно проверить кросс-доменное встраивание партнёрских инструментов (ссылки, баннеры, виджеты): нет публичной «чужой» страницы с отдельным origin, куда можно подставить сниппеты с фанка и убедиться, что скрипты грузятся и клик/сабмит уводят на фанк для имитации покупки. Репозиторий на GitHub уже есть, бесплатный Pages-хостинг запланирован; нужна песочница с конфигом в браузере и отдельными страницами встраивания — без лишнего хаба и без ручного JSON.

## Solution

Статический сайт на GitHub Pages (`basePath: /test-landings`). Корень `/` — **Config**: список **Config card** (тип ссылка / баннер / виджет, поля Slot, save on blur). После того как карточка стала configured, в ней появляется ссылка на **Embed page** `/embed?id=<cardId>`. Карточки добавляются кнопкой `+`, удаляются с карточки; несколько карточек одного типа допустимы. Конфиг живёт в `localStorage` (без импорта/экспорта JSON в UI). Embed встраивает Slot штатными DOM/React-средствами (без `dangerouslySetInnerHTML`). Деплой — Actions на push в `main`.

## User Stories

1. As a QA, I want открыть песочницу на origin GitHub Pages (не cherehapa.ru), so that проверяю кросс-доменное поведение инструментов как на сайте партнёра.
2. As a QA, I want на Config (`/`) добавить Config card и выбрать тип «ссылка», so that могу вставить URL партнёрской ссылки с фанка.
3. As a QA, I want после blur с валидным URL увидеть в карточке ссылку на Embed, so that сразу открываю страницу клика без хаба и без отдельного Save.
4. As a QA, I want на Embed для ссылки клик по `<a>` вёл на фанк, so that имитирую партнёрский переход.
5. As a QA, I want выбрать тип «баннер» и вставить HTML-сниппет из кабинета, so that после blur санитизированный баннер доступен на Embed.
6. As a QA, I want на Embed баннера видеть `<a><img>` и клик уходил по партнёрской ссылке на фанк, so that проверяю баннер как у партнёра.
7. As a QA, I want выбрать тип «виджет» и вставить HTML-сниппет travel/mortgage/osago из кабинета без выбора subtype в UI, so that тип виджета живёт в сниппете, а не в селекте.
8. As a QA, I want на Embed виджета подключался внешний script и контейнер из сниппета, so that виджет грузится с внешнего origin.
9. As a QA, I want добавить несколько карточек одного типа (две ссылки, два виджета и т.д.), so that параллельно держу разные сниппеты/URL.
10. As a QA, I want добавлять карточки кнопкой `+` в конец списка, so that наращиваю набор без заранее нарисованных слотов.
11. As a QA, I want при первом заходе видеть одну пустую Config card, so that не начинаю с нуля вручную.
12. As a QA, I want удалить карточку, so that убираю ненужный Slot и его Embed перестаёт быть configured.
13. As a QA, I want сменить тип карточки и получить сброс payload при том же id, so that переиспользую карточку под другой инструмент.
14. As a QA, I want конфиг хранился в браузере на origin Pages, so that не нужен бэкенд.
15. As a QA, I want не возиться с копированием JSON конфига, so that UI не предлагает import/export.
16. As a QA, I want при открытии `/embed` без id, с неизвестным id или неconfigured карточкой попадать на `/`, so that не вижу пустую/сломанную страницу.
17. As a QA, I want на Embed иметь ссылку «← Config» на `/`, so that быстро вернуться править карточки.
18. As a разработчик, I want ссылки рендерились обычным `<a>` из полей Slot, so that нет сырого HTML-paste для links.
19. As a разработчик, I want баннер рендерился как JSX `<a><img>` из санитизированного сниппета, so that в DOM не попадает сырой/вредоносный HTML.
20. As a разработчик, I want виджеты подключались через parse widget HTML → `document.createElement('script')` и контейнер-`div`, so that third-party скрипты исполняются без `dangerouslySetInnerHTML`.
21. As a разработчик, I want одна Config card = один Slot = одна Embed page по `cardId`, so that несколько сущностей одного типа не делят один URL.
22. As a разработчик, I want Next `output: 'export'` и `basePath: '/test-landings'`, so that сайт корректно открывается на `che-ins.github.io/test-landings`.
23. As a разработчик, I want push в `main` публиковал сайт через GitHub Actions → Pages, so that не веду `gh-pages` вручную.
24. As a разработчик, I want лаконичный собственный UI без дизайн-системы Cherehapa, so that песочница читаема, но без маркетинговой обвязки.
25. As a разработчик, I want промокод и API-интеграцию не поддерживать на лендинге, so that scope = ссылки, баннеры, виджеты.
26. As a QA, I want критерием успеха считать загрузку ресурса инструмента с внешнего origin и уход на фанк при клике/сабмите, so that не требуем автопокупку полиса в этой задаче.
27. As a разработчик, I want доменные термины (Config, Config card, Slot, Embed page, Sandbox) в GLOSSARY leaf, so that язык спеки и кода совпадает.
28. As a QA, I want сменить фанк/partnerId сменой содержимого Slot (другой HTML/URL), so that песочница не захардкожена на один хост в коде.
29. As a разработчик, I want клиентские страницы, читающие localStorage, помечались как client components, so that static export и браузерный storage совместимы.
30. As a maintainer, I want README коротко описывал Config → Embed и деплой Pages, so that новый человек понимает, как пользоваться песочницей.
31. As a QA, I want при ошибке sanitize/валидации на blur увидеть inline error и не потерять последний успешный save, so that битый сниппет не затирает рабочий конфиг.
32. As a QA, I want до configured не видеть ссылку на Embed в карточке, so that не кликаю в ещё не готовую страницу.
33. As a разработчик, I want маршруты `/config`, `/links`, `/banners`, `/widgets/*` и отдельный хаб убрать, so that единственная точка настройки — `/`, единственная точка встраивания — `/embed`.

## Implementation Decisions

- Single-leaf: `test-landings`. Scratch: `.scratch/77108685-partner-tools-sandbox/` в корне leaf.
- Git: ветка `feature-77108685-partner-tools-sandbox` от `main`.
- Next: `output: 'export'`, `basePath: '/test-landings'`, `images.unoptimized: true` (или эквивалент).
- Маршруты (с учётом basePath): `/` — Config; `/embed` — Embed page (карточка через query `id`). Удалить `/config`, хаб-список слотов на корне, `/links`, `/banners`, `/widgets/*` без редиректов.
- Модуль **LandingsConfig**: схема `{ cards: ConfigCard[] }`, ключ storage `test-landings:config:v2` (старый ключ не читать, без миграции), `load` / `save`, seed пустого/битого storage → одна карточка `{ id }` с немедленной записью, `isCardConfigured(card)`, `getCard(id)`, add/remove/update card, sanitize banner/widget HTML при save payload, path helper для Embed URL с `id`. Единственное место правды о форме конфига. DI `StorageLike` сохраняется.
- Форма Config card (логическая):
  - `id: string` (uuid при создании)
  - `type?: 'link' | 'banner' | 'widget'`
  - link payload: `{ url: string, label?: string }`
  - banner / widget payload: `{ html: string }` — сниппет кабинета; при успешном save — sanitize до канонического безопасного HTML (те же правила, что уже приняты для баннера/виджета)
- Config UI: список карточек; у каждой — select типа, поля payload, удаление; `+` append; blur полей → sanitize (если нужно) + save всего конфига; отдельной кнопки Save нет; JSON copy/paste UI нет; ссылка на Embed только если `isCardConfigured`; ошибка валидации/sanitize → storage не писать, inline error.
- Смена `type` сбрасывает payload; `id` сохраняется.
- Порядок карточек: только порядок массива / append; без DnD и стрелок.
- Embed: client page читает `id` из query; грузит card; неconfigured / missing → `replace` на `/`; link → JSX `<a>` (`label` или `url`); banner → JSX из parse banner; widget → parse widget → mount script/container без `dangerouslySetInnerHTML`; chrome — ссылка «← Config» на `/`.
- AppShell: название Sandbox ведёт на `/`; отдельного nav-пункта Config нет.
- UI: лаконичный светлый утилитарный дизайн (типографика + CSS variables); без DS Cherehapa.
- CI: GitHub Actions — build + deploy Pages (как уже заложено в фиче).
- GLOSSARY.md: Sandbox, Config, Config card, Slot, Embed page.
- Тестовый раннер: Vitest; acceptance bar только на LandingsConfig (см. Testing Decisions).
- FSD: Config editor на корне; Embed feature на `/embed`; entity LandingsConfig переходит на cards-модель (ломающее изменение относительно v1 fixed slots — ок).
- No ADR: решения обратимы и ожидаемы для static sandbox.

## Testing Decisions

- Проверяем поведение конфига и разрешение card → Embed; не CSS/вёрстку; не реальную загрузку виджетов с фанка в CI.
- **Acceptance bar (ровно один):** unit/тонкие тесты модуля **LandingsConfig** (+ чистые хелперы URL Embed по `cardId`, если рядом).
  - **Seam:** публичный API `LandingsConfig` (load/save/seed, `isCardConfigured`, get/add/remove/update card, type-reset, reject invalid payload на save-пути; без export/import JSON UI API).
  - **Cases:**
    - пустой / битый storage → seed `{ cards: [{ id }] }` и запись в storage; повторный load сохраняет тот же id
    - card без type / без обязательных полей → не configured
    - save link с валидным `url` → configured; banner/widget с валидным html после sanitize → configured
    - несколько cards одного type → все независимы по id
    - смена type → payload сброшен, id тот же, не configured
    - remove card → get по id пусто / не configured
    - неуспешная валидация/sanitize на save-пути → storage не меняется (предыдущий успешный снимок)
    - helper пути Embed включает `cardId` (query `id`)
  - **Not required:** Playwright по GitHub Pages; сетевые запросы к luke/staticluke; исполнение third-party widget script; полный RTL Config/Embed; визуальные assert’ы; e2e покупки полиса; тесты хаба / JSON import-export (удалены из продукта).
- Prior art: текущие Vitest-тесты entity в leaf; org-канон — pure helper / thin seam (`docs/agents/autotest-conventions.md`).

## Out of Scope

- Промокод (Coupon) и страница под него.
- Партнёрское API / live-загрузка инструментов из кабинета.
- Захардкоженный конкретный фанк-хост в коде как единственный источник сниппетов.
- Автотесты покупки полиса на фанке; правки CORS/cookie на продуктах Cherehapa.
- Несколько сущностей внутри одной Config card (список баннеров в одной карточке).
- Выбор subtype виджета в UI; отдельные URL на тип виджета.
- Хаб «только настроенные слоты»; страница `/config`; JSON import/export в UI.
- Миграция данных со старого ключа storage / старой fixed-slot схемы.
- Drag-and-drop порядка карточек; копирование URL Embed в буфер отдельной кнопкой.
- Кастомный домен Pages в корне (без basePath) — только если отдельно попросят.
- Дизайн-система / копирайт партнёрского маркетинга.
- Включение GitHub Pages в UI репозитория, если нет прав у агента (чеклист в README для человека).

## Further Notes

- Чеклист Kaiten: «бесплатный домен» отмечен; «инструменты → фанк» и «на разных страницах» закрываются Config cards + Embed по `cardId`.
- Partner id / marker живут внутри URL и script options сниппета; отдельного поля partnerId в UI нет.
- Существующие issues `01`–`07` описывают **предыдущую** модель (хаб, `/config`, fixed slots, JSON). Перед implement — `/to-tickets`: пересобрать граф под эту спеку (часть тикетов done можно оставить как фундамент, UI/entity-тикеты — заменить или дописать delta).
- После публикации спеки следующий шаг feature-flow: `/to-tickets` → implement.
