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

- **Decision:** husky pre-commit → `npm run check:commit` (`tsc --noEmit` + `eslint src --max-warnings=0`). Пока без prettier/knip/jest — добавим, когда появятся format-контур и acceptance-тесты.
- **Why:** package lint на commit — ответственность leaf (не Metarepo `leaf-pre-commit`); как у ifl/casco через `check:commit`.
- **Rejected:** только ручной `npm run lint`; полный `check` с тестами до появления test runner.

## 2026-12-16 — Feature-Sliced Design (FSD)

- **Decision:** FSD как в `ifl/apps/client`: всё под `src/`, слои `app → widgets → features → entities → shared`. `src/app` = Next App Router + слой FSD `app` (тонкие `page.tsx` — композиция). Отдельный слой `_pages` не вводим. Alias `@/*` → `./src/*`.
- **Why:** единый канон с продуктовыми Next-фронтами org (`ifl`); `app` в `src` рядом со слоями, без корневого `app/` и без `_pages`.
- **Rejected:** корневой Next `app/` + `_pages` из официального гайда FSD×Next — расходится с ifl.
- **Следствия для тикетов:**
  - `LandingsConfig` → `src/entities/landings-config` (model + public API)
  - Config UI / import-export → `features`; страница — тонкий `src/app/config/page.tsx`
  - Hub / Embed → тонкие `src/app/**/page.tsx` (+ client-компоненты рядом при необходимости)
  - Shell → `widgets/app-shell`
  - стили/утилиты без домена → `shared`
