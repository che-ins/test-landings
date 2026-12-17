# DECISIONS — 77108685 partner-tools-sandbox

## 2026-12-16 — Static export vs Cache Components

- **Decision:** при `output: 'export'` не включать `cacheComponents` и `partialPrefetching`.
- **Why:** Next 16 docs: Cache Components и Partial Prefetching ещё не поддерживаются со static export; create-next-app их включал по умолчанию.
- **Rejected:** оставить флаги create-next-app — ломают/блокируют `npm run build` для Pages.

## 2026-12-16 — UI shell

- **Decision:** светлая утилитарная тема на CSS variables + Source Sans 3 / Source Code Pro; accent зелёный (не purple/cream); без DS Cherehapa и без dark `prefers-color-scheme`.
- **Why:** спека — лаконичный собственный UI; песочница для QA, не маркетинг.
- **Rejected:** Geist + dark mode из шаблона create-next-app.

## 2026-12-16 — Pre-commit checker

- **Decision:** husky pre-commit → `npm run check:commit`. После тикета 02: `tsc --noEmit` + `eslint` + `vitest run`. Пока без prettier/knip.
- **Why:** package lint/tests на commit — ответственность leaf (не Metarepo `leaf-pre-commit`); как у ifl/casco через `check:commit`.
- **Rejected:** только ручной `npm run lint`.

## 2026-12-16 — Feature-Sliced Design (FSD)

- **Decision:** FSD как в `ifl/apps/client`: всё под `src/`, слои `app → widgets → features → entities → shared`. `src/app` = Next App Router + слой FSD `app` (тонкие `page.tsx` — композиция). Отдельный слой `_pages` не вводим. Alias `@/*` → `./src/*`.
- **Why:** единый канон с продуктовыми Next-фронтами org (`ifl`); `app` в `src` рядом со слоями, без корневого `app/` и без `_pages`.
- **Rejected:** корневой Next `app/` + `_pages` из официального гайда FSD×Next — расходится с ifl.
- **Следствия для тикетов:**
  - `LandingsConfig` → `src/entities/landingsConfig` (model + public API)
  - Config UI / import-export → `features/configEditor`; страница — тонкий `src/app/config/page.tsx`
  - Hub / Embed → тонкие `src/app/**/page.tsx` (+ client-компоненты рядом при необходимости)
  - Shell → `widgets/appShell`
  - стили/утилиты без домена → `shared`
  - Имена файлов/папок — camelCase (org naming-conventions); UI-компоненты — PascalCase; URL-сегменты App Router (`travel-sw` и т.п.) — как в спеке

## 2026-12-16 — Vitest for LandingsConfig acceptance bar

- **Decision:** Vitest (node env) как единственный test runner leaf; acceptance bar — unit/тонкие тесты публичного API `entities/landingsConfig`. `check:commit` = lint + `vitest run`.
- **Why:** в leaf тестов не было; спека явно допускает Vitest; org в основном на Jest, но для greenfield Next 16 + pure helper без DOM/RTL Vitest проще и достаточен.
- **Rejected:** Jest «как везде в org» — лишний boilerplate для одного thin seam; Playwright e2e — out of scope Testing Decisions.

## 2026-12-17 — Tests mirror src under `tests/`

- **Decision:** Тесты в корневом `tests/`, путь повторяет FSD под `src/` (напр. `tests/entities/landingsConfig/landingsConfig.test.ts`). Vitest `include: tests/**/*.test.ts`. Рядом с модулем `__tests__/` не держим.
- **Why:** как casco-front; src без тестового шума.
- **Rejected:** оставлять `src/**/__tests__`.

## 2026-12-16 — LandingsConfig storage seam

- **Decision:** `load`/`save`/`import` принимают `StorageLike` (getItem/setItem/removeItem); ключ `test-landings:config`; битый JSON при load → `{}` (как пустой); import валидирует целиком через `parseConfigJson` до записи.
- **Why:** инъекция storage = testable seam без jsdom; atomic import закрывает case «не затирать storage молча».
- **Rejected:** прямое чтение `localStorage` в модуле без DI — хуже тестируется; частичный merge при битом import.

## 2026-12-16 — Config page UI

- **Decision:** client feature `features/configEditor` (`ConfigEditor`); тонкий `app/config/page.tsx`. Поля по слотам; `options` виджета — textarea JSON; Save/`importConfigJson` через `window.localStorage`. «Вставить JSON» применяет textarea, clipboard — только если textarea пуст; при ошибке валидации storage не трогаем (atomic import в entity). Гидрация storage: `useSyncExternalStore` (client flag) + seed state при рендере (не sync setState в effect — eslint `set-state-in-effect`). Нейтральные class tokens полей/кнопок — `shared/ui/formControls`.
- **Why:** спека — отдельные поля + client + localStorage; FSD уже зафиксировал Config UI в `features`; shared для domain-free стилей.
- **Rejected:** одна свалка HTML/JSON вместо полей; server component с storage; clipboard поверх непустого textarea.

## 2026-12-16 — Banner slot = sanitized HTML snippet

- **Decision:** `banners: { html: string }` — одно поле со сниппетом кабинета (`<a href>…<img src>…</a>`). Перед save/import: `sanitize-html` (только `a`/`img`, http(s)) + разбор `htmlparser2` → ровно один `<a>` с одним `<img>` → канонический HTML. `parseBannerHtml` отдаёт `{ href, imageUrl, alt }` для Embed без `dangerouslySetInnerHTML`.
- **Why:** QA копирует HTML из кабинета целиком; защита от script/on*/javascript:.
- **Rejected:** раздельные `imageUrl`+`href` (неудобно vs кабинет); сырой HTML без санитизации; произвольные теги.

## 2026-12-16 — Widget slot = sanitized HTML snippet

- **Decision:** `widgets.<type>: { html: string }` — сниппет кабинета (`div` + внешний `script` с `src` http(s), опционально `data-che-options` / `data-che-colors` / `id`). Парсер `htmlparser2` без исполнения: запрет inline body, чужих тегов/атрибутов → канонический HTML. `parseWidgetHtml` → `{ scriptSrc, containerId?, options?, colors? }` для Embed через `createElement` (без `dangerouslySetInnerHTML`).
- **Why:** как баннер — QA вставляет код из кабинета; защита от inline JS / on* / javascript:.
- **Rejected:** раздельные scriptSrc/containerId/options; сырой HTML в DOM.

## 2026-12-16 — Hub configured slots

- **Decision:** client feature `features/hub` (`Hub`); тонкий `app/page.tsx`. Config-ссылка всегда; Embed-ссылки из `listConfiguredSlots` + `pathForEmbedSlot` (entity). Гидрация storage — тот же `useSyncExternalStore` + seed state, что ConfigEditor. Подписи слотов — как на Config («Ссылка» / «Баннер» / «Виджет {type}»).
- **Why:** спека US9–10; localStorage только на клиенте; path helper переиспользуется Embed-редиректами.
- **Rejected:** server hub без storage; показывать все слоты «серыми»; дублировать path map в UI.

## 2026-12-16 — Config status as toast

- **Decision:** feedback Save / copy / paste JSON — `shared/ui/Toast` (fixed bottom, auto-dismiss ~3s), не inline-баннер в форме.
- **Why:** сообщение о сохранении не сдвигает форму и видно у кнопки Save внизу страницы.
- **Rejected:** sonner/библиотека тостов — для одного feedback в sandbox избыточно.

## 2026-12-16 — Embed empty→Config helper

- **Decision:** client feature `features/embed`: hook `useConfiguredSlot(slotId)` (load + `isSlotConfigured` → `router.replace('/config')`); `LinksEmbed` / `BannersEmbed`; тонкие `app/links` и `app/banners`. Баннер: `parseBannerHtml` → JSX `<a><img>`; parse fail → тот же redirect. Hook экспортирован для widget-страниц (тикет 06).
- **Why:** спека — пустой слот → Config; один хелпер на все Embed; без `dangerouslySetInnerHTML`.
- **Rejected:** дублировать redirect в каждой page; server redirect (нет localStorage на static export).

## 2026-12-16 — camelCase file/folder names

- **Decision:** переименовать FSD-пути в `src/` с kebab на camelCase (`landingsConfig`, `configEditor`, `formState.ts`, …); React UI — PascalCase (`Field.tsx`); сегменты App Router с дефисом (`widgets/travel-sw`) не трогать — это URL/id слота из спеки.
- **Why:** org naming-conventions + ifl (`useFormStepValidation.ts`, `userAuth/`); kebab был ошибочным отклонением.
- **Rejected:** оставить kebab «как в публичном FSD-гайде».

## 2026-12-16 — Widget embed pages

- **Decision:** один client `WidgetsEmbed({ widgetType })` + пять тонких `app/widgets/<type>/page.tsx`. Mount в effect: при `containerId` — пустой `div#id` + sibling `script`; без id — `div` с `script` внутри (как `sanitizeWidgetHtml`). Атрибуты script через `createElement` (`src` / `id` / `data-che-*`); cleanup `host.replaceChildren()`. Пустой/битый слот → Config через `useConfiguredSlot` + parse fail. Без `dangerouslySetInnerHTML`; без dynamic route (static export + явные пути спеки).
- **Why:** спека US4–5 / 13–14; DOM remount совпадает с каноническим сниппетом; переиспользует хелпер из 05.
- **Rejected:** `dangerouslySetInnerHTML`; React-only контейнер + sibling script всегда; dynamic `[type]`; дублировать mount в пяти page.

## 2026-12-17 — Config cards at root (no hub / no JSON)

- **Decision:** Хаб убрать; Config = `/`; `/config` удалить без редиректа. Fixed Embed `/links`, `/banners`, `/widgets/*` заменить на одну `/embed?id=<cardId>`. UI — динамический список Config card (select link|banner|widget, без subtype виджета); `+` append; delete; save on blur; ссылка на Embed только после configured; JSON import/export UI убрать. Storage: `{ cards: [] }`, ключ `test-landings:config:v2`, без миграции; пустой/битый → seed одной card с uuid и сразу write. Несколько cards одного type ок. Смена type сбрасывает payload. Acceptance — LandingsConfig cards API (не hub/JSON).
- **Why:** grill 2026-12-17 — QA хочет сразу работать с карточками на корне и открывать Embed из карточки; fixed slots + хаб + JSON мешали; static export не отдаёт произвольные path-id → query на `/embed`.
- **Rejected:** хаб «только configured»; одна сущность на тип; отдельный select subtype виджета; Save-кнопка; JSON copy/paste; redirect `/config`→`/`; dynamic `/embed/[id]` без generateStaticParams; миграция со старого ключа.

## 2026-12-17 — LandingsConfig cards API (ticket 02)

- **Decision:** Публичный seam — `loadConfig` (seed+write), `saveConfig` (normalize via parse+sanitize, throw до write), `isCardConfigured` / `getCard` / `addCard` / `removeCard` / `updateCard`, `pathForEmbedCard(cardId)` → `/embed?id=…`. `ConfigCard`: `{ id, type?, url?, label?, html? }`. Id — `crypto.randomUUID()`. Смена `type` в `updateCard` сбрасывает старый payload; поля из того же patch для нового type применяются. Из публичного API убраны fixed slots, `export`/`import` JSON, `parseConfigJson`. Старые Hub/ConfigEditor/Embed — временные stubs до тикетов 03/04 (tsc зелёный).
- **Why:** Testing Decisions — один acceptance bar на cards API; без миграции и без JSON UI.
- **Rejected:** сохранить v1 API/алиасы; DI генератора id в load (достаточно uuid + стабильность reload); discriminated union ConfigCard — плоский shape проще для storage/update.

## 2026-12-17 — Config cards page (ticket 03)

- **Decision:** `ConfigEditor` на `/`; `/config` и `features/hub` удалены без редиректов. AppShell — только title → `/`, без nav Config/Хаб. Список cards: select типа, поля Slot, `+` / удаление; blur полей и смена type / add / remove → `saveConfig` от снимка last-saved + затронутая card (черновики других cards не затирают storage при ошибке). Ссылка Embed только по `isCardConfigured` на last-saved. Ошибка → inline `role="alert"`, Toast/JSON UI убраны.
- **Why:** спека US + тикет 03; partial draft merge сохраняет «не потерять последний успешный save».
- **Rejected:** Save-кнопка; toast для ошибок; показывать Embed по draft до blur; оставить `/config` с redirect.

## 2026-12-17 — Unified Embed by cardId (ticket 04)

- **Decision:** Одна client feature `EmbedByCard` на `/embed` (query `id`); `useConfiguredCard` → load + `getCard` + `isCardConfigured`, иначе `replace("/")`. Рендер: link → JSX `<a>`; banner → `parseBannerHtml` → `<a><img>`; widget → `parseWidgetHtml` + `createElement` mount/cleanup. Chrome «← Config» → `/`. `Suspense` вокруг `useSearchParams`. Маршруты `/links`, `/banners`, `/widgets/*` и stubs `LinksEmbed`/`BannersEmbed`/`WidgetsEmbed`/`useConfiguredSlot` удалены без редиректов.
- **Why:** спека US16–20 / тикет 04; static export не даёт произвольный path-id → query; без `dangerouslySetInnerHTML`.
- **Rejected:** оставить fixed Embed routes с redirect; dynamic `/embed/[id]`; RTL Embed (acceptance bar — только LandingsConfig).

## 2026-12-17 — Mantine for UI components

- **Decision:** UI — `@mantine/core` (+ hooks); `MantineProvider` `forceColorScheme="light"`, primary teal. PostCSS: `@tailwindcss/postcss` + `postcss-preset-mantine`. Config/AppShell на Mantine; кастомные `Field` / `formControls` удалены. Embed chrome — Tailwind/`next/link`.
- **Why:** запрос на Mantine; не продуктный DS Cherehapa.
- **Rejected:** hand-rolled formControls; тёмный color scheme.

## 2026-12-17 — Config UX polish

- **Decision:** UI-копирайт обычным языком («Настройка», «страница проверки»); HTML textarea `autosize`; партнёрские `<a>` и «Открыть страницу проверки» — `target="_blank"`.
- **Why:** QA не должен читать доменный жаргон (Config card / Slot / blur); длинные сниппеты и проверка без потери Config.
- **Rejected:** оставлять англ./жаргонные подсказки; фиксированная высота HTML.

## 2026-12-17 — Pages deploy without configure-pages Next inject

- **Decision:** Workflow `.github/workflows/deploy-pages.yml` — checkout, Node 20, `npm ci`, `npm run build`, `upload-pages-artifact` (`./out`), `deploy-pages`. Без `actions/configure-pages` + `static_site_generator: next`.
- **Why:** `basePath: /test-landings` и `images.unoptimized` уже в `next.config.ts`; автоinject из starter-workflow мог бы конфликтовать. Ticket 05 + README human-чеклист Source=GitHub Actions.
- **Rejected:** полный starter nextjs.yml с configure-pages; ручной `gh-pages` branch.

## 2026-12-17 — ESLint React + FSD + padding

- **Decision:** `eslint` ~9.39; deps `eslint-plugin-react` / `react-hooks` / `jsx-a11y` / `boundaries` / `import` / `sonarjs` + `eslint-import-resolver-typescript`. Поверх `eslint-config-next`: react recommended + jsx-runtime, hooks recommended-latest, jsx-a11y recommended; `react-in-jsx-scope` / `prop-types` off. FSD как casco/ifl: `boundaries/element-types` + `import/order` с `@/` pathGroups. Пустые строки: `padding-line-between-statements`. Как casco: `complexity` / `max-depth` / `max-params` / `max-lines-per-function` + sonarjs cognitive / duplicate-string / identical-functions / collapsible-if. React-плагины в flat config не перерегистрируем (redefine с next).
- **Why:** явный React-контур + жёсткие слои FSD + читаемые блоки кода.
- **Rejected:** только транзитивные rules next; eslint^10 + legacy-peer-deps; без boundaries/sonarjs.
