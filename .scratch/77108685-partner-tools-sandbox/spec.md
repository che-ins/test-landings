Status: ready-for-agent

# Лэндинг для тестирования партнерских инструментов

Kaiten: https://cherehapa.kaiten.ru/space/boards/card/77108685  
Leaf: `test-landings`  
Ветка (на implement): `feature-77108685-partner-tools-sandbox` от `main`

## Problem Statement

QA и разработчики не могут удобно проверить кросс-доменное встраивание партнёрских инструментов (ссылки, баннеры, виджеты): нет публичной «чужой» страницы с отдельным origin, куда можно подставить сниппеты с фанка и убедиться, что скрипты грузятся и клик/сабмит уводят на фанк для имитации покупки. Репозиторий на GitHub уже есть, бесплатный Pages-хостинг запланирован, но страниц и конфига ещё нет.

## Solution

Статический сайт на GitHub Pages (`basePath: /test-landings`): страница **Config** принимает параметры слотов (ссылка / баннер / виджеты) в `localStorage` с импортом/экспортом JSON; отдельные **Embed**-страницы встраивают свой слот штатными DOM/React-средствами (без `dangerouslySetInnerHTML`). Пустой слот редиректит на Config. Хаб показывает только настроенные слоты. Деплой — Actions на push в `main`.

## User Stories

1. As a QA, I want открыть песочницу на origin GitHub Pages (не cherehapa.ru), so that проверяю кросс-доменное поведение инструментов как на сайте партнёра.
2. As a QA, I want на Config вставить URL партнёрской ссылки с фанка, so that на странице Links клик ведёт на фанк.
3. As a QA, I want на Config вставить HTML-сниппет баннера из кабинета (с санитизацией), so that на странице Banners вижу баннер и клик уводит по партнёрской ссылке на фанк.
4. As a QA, I want на Config вставить HTML-сниппет travel-sw из кабинета (с санитизацией), so that на `/widgets/travel-sw` подключается скрипт малого виджета ВЗР.
5. As a QA, I want то же для travel-wl, mortgage-sw, mortgage-wl и osago-sw на отдельных страницах, so that типы виджетов не мешают друг другу.
6. As a QA, I want конфиг хранился в браузере (localStorage) на origin Pages, so that не нужен бэкенд.
7. As a QA, I want скопировать конфиг JSON и вставить его в другом браузере/у коллеги, so that набор слотов переносится без ручного копирования полей.
8. As a QA, I want при пустом слоте попадание на его URL сразу редиректило на Config, so that не вижу пустую/сломанную страницу.
9. As a QA, I want в хабе `/` видеть ссылки только на настроенные слоты (+ всегда Config), so that не кликаю в пустые разделы.
10. As a QA, I want на хабе быстро перейти в Config, so that могу заполнить или поправить слоты.
11. As a разработчик, I want ссылки рендерились обычным `<a>`, so that нет сырого HTML-paste для links.
12. As a разработчик, I want баннер рендерился как JSX `<a><img>` из санитизированного сниппета, so that в DOM не попадает сырой/вредоносный HTML.
13. As a разработчик, I want виджеты подключались через `parseWidgetHtml` → `document.createElement('script')` и контейнер-`div`, so that third-party скрипты исполняются без `dangerouslySetInnerHTML`.
14. As a разработчик, I want один слот = одна сущность на страницу (одна ссылка / один баннер / один виджет), so that v1 остаётся простым.
15. As a разработчик, I want Next `output: 'export'` и `basePath: '/test-landings'`, so that сайт корректно открывается на `che-ins.github.io/test-landings`.
16. As a разработчик, I want push в `main` публиковал сайт через GitHub Actions → Pages, so that не веду `gh-pages` вручную.
17. As a разработчик, I want лаконичный собственный UI без дизайн-системы Cherehapa, so that песочница читаема, но без маркетинговой обвязки.
18. As a разработчик, I want промокод и API-интеграцию не поддерживать на лендинге, so that scope = ссылки, баннеры, виджеты.
19. As a QA, I want критерием успеха считать загрузку ресурса инструмента с внешнего origin и уход на фанк при клике/сабмите, so that не требуем автопокупку полиса в этой задаче.
20. As a разработчик, I want доменные термины (Config, Slot, Embed page, Sandbox) в GLOSSARY leaf, so that язык спеки и кода совпадает.
21. As a QA, I want на Config отдельные поля по слотам (не одна свалка HTML), so that ясно, что попадёт на какую страницу.
22. As a QA, I want сменить фанк/partnerId сменой содержимого слотов (другой HTML/URL), so that песочница не захардкожена на один хост в коде.
23. As a разработчик, I want клиентские страницы, читающие localStorage, помечались как client components, so that static export и браузерный storage совместимы.
24. As a maintainer, I want README коротко описывал Config → Embed и деплой Pages, so that новый человек понимает, как пользоваться песочницей.

## Implementation Decisions

- Single-leaf: `test-landings` (уже клон `https://github.com/che-ins/test-landings.git` под `repos/test-landings`). Scratch: `.scratch/77108685-partner-tools-sandbox/` в корне leaf.
- Git: ветка `feature-77108685-partner-tools-sandbox` от `main`.
- Next: `output: 'export'`, `basePath: '/test-landings'`, `images.unoptimized: true` (или эквивалент), чтобы баннеры с внешних URL и static export работали на Pages.
- Маршруты (с учётом basePath): `/` хаб; `/config`; `/links`; `/banners`; `/widgets/travel-sw`; `/widgets/travel-wl`; `/widgets/mortgage-sw`; `/widgets/mortgage-wl`; `/widgets/osago-sw`.
- Модуль **LandingsConfig**: схема слотов, ключ localStorage, `load` / `save`, parse/validate JSON импорта, `isSlotConfigured(slotId)`, список слотов для хаба, константы id слотов. Единственное место правды о форме конфига.
- Форма слотов (логическая):
  - `links`: `{ url: string, label?: string }`
  - `banners`: `{ html: string }` — сниппет кабинета; при save/import санитизация до безопасного `<a><img>` (см. DECISIONS)
  - `widgets.<type>`: `{ html: string }` — сниппет кабинета; при save/import санитизация до безопасного `div` + внешнего `script` (`data-che-options` / `data-che-colors`).
- Embed ссылки: обычный JSX из полей слота. Embed баннера: JSX из `parseBannerHtml(banners.html)` (не сырой HTML в DOM).
- Embed виджета: client component — `parseWidgetHtml` → mount контейнера + `document.createElement('script')` с `src`/data-атрибутами; cleanup при unmount. Без `dangerouslySetInnerHTML`.
- Пустой слот на Embed-странице: `redirect` на `/config` (client-side после чтения storage).
- Config UI: поля по слотам; Save → localStorage; кнопки «Скопировать JSON» / «Вставить JSON» (с валидацией через LandingsConfig).
- Хаб: всегда ссылка на Config; ссылки на Embed только если `isSlotConfigured`.
- UI: лаконичный светлый утилитарный дизайн (типографика + CSS variables, без purple-on-white / cream-serif клише); без DS Cherehapa.
- CI: workflow GitHub Actions — checkout, Node, `npm ci`, `npm run build`, upload artifact / deploy GitHub Pages (official actions). Включить Pages в настройках репо при необходимости (один раз человеком, если ещё не включено).
- GLOSSARY.md в корне leaf с терминами Sandbox, Config, Slot, Embed page.
- Тестовый раннер: добавить минимальный (Vitest или то, что уже принято для Next 16 в экосистеме проекта) только под acceptance bar; не тащить Playwright e2e покупки.
- No ADR: решения обратимы и ожидаемы для static sandbox.

## Testing Decisions

- Проверяем поведение конфига и маршрутизацию слотов; не CSS/вёрстку; не реальную загрузку виджетов с фанка в CI.
- **Acceptance bar (ровно один):** unit/тонкие тесты модуля **LandingsConfig** (+ чистые хелперы маршрута слота, если вынесены рядом).
  - **Seam:** публичный API `LandingsConfig` (load/save/parse, `isSlotConfigured`, список configured для хаба, reject/normalize импорта JSON).
  - **Cases:**
    - пустой storage → ни один Embed-слот не configured
    - save links → `isSlotConfigured('links')` true; остальные без данных false
    - save одного widget-типа → только этот widget-слот configured
    - export JSON → import того же JSON восстанавливает слоты
    - битый / чужой JSON импорта → ошибка валидации, storage не затирается частично «молча»
    - слот без обязательных полей (пустой `url` / `html`) → не configured (как пустой → редирект на Config)
  - **Not required:** Playwright по GitHub Pages; сетевые запросы к luke/staticluke; исполнение third-party widget script; полный RTL всех страниц; визуальные/layout assert’ы; e2e покупки полиса.
- Prior art: org-канон — pure helper / thin seam; в leaf тестов пока нет — bar задаёт первый тестовый контур.

## Out of Scope

- Промокод (Coupon) и страница под него.
- Партнёрское API / live-загрузка инструментов из кабинета.
- Захардкоженный конкретный фанк-хост в коде как единственный источник сниппетов.
- Автотесты покупки полиса на фанке; правки CORS/cookie на продуктах Cherehapa.
- Несколько сущностей в одном слоте (списки баннеров/ссылок).
- Кастомный домен Pages в корне (без basePath) — только если отдельно попросят.
- Дизайн-система / копирайт партнёрского маркетинга.
- Включение GitHub Pages в UI репозитория, если нет прав у агента (зафиксировать в README чеклистом для человека).

## Further Notes

- Чеклист Kaiten: «бесплатный домен» отмечен; «инструменты → фанк» и «на разных страницах» закрываются этим spec через Config + Embed.
- `has_pages` у репо на момент grill был false — деплой/Pages settings проверить при ship.
- Partner id / marker живут внутри URL и script options, которые QA вставляет на Config; отдельного поля partnerId в UI нет.
- После подтверждения acceptance seam (см. Testing Decisions) — `/to-tickets` → implement.
