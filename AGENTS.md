# test-landings

Leaf: песочница партнёрских инструментов на GitHub Pages. Канон агента Metarepo — корневой `AGENTS.md`; здесь только leaf-указатели. Не создавать `CLAUDE.md` (отключает `AGENTS.md` в Claude Code).

## Product

- **Config** `/` — инструменты (link / banner / widget), save on blur, `localStorage` ключ `test-landings:config:v2` (без миграции v1).
- **Embed** `/embed?id=<cardId>` — одна страница на инструмент; missing/not configured → `replace("/")`.
- Next: `output: 'export'`, `basePath: '/test-landings'`. Деплой: Actions → Pages на push в `main`.
- Без хаба, `/config`, fixed `/links` `/banners` `/widgets/*`, JSON import/export UI, `dangerouslySetInnerHTML`.

## Domain

Термины Sandbox / Config / Config card / Slot / Embed page — [`GLOSSARY.md`](GLOSSARY.md). UI-копирайт — обычный язык («Настройка», «инструмент», «страница проверки»), не жаргон спеки.

## Layout

FSD под `src/`: `app → widgets → features → entities → shared`. Alias `@/*`. Пути/модули camelCase; UI-компоненты PascalCase. Тесты — `tests/` зеркалом `src/` (`tests/**/*.test.ts`).

## Quality

- Acceptance bar: только публичный API **LandingsConfig** (Vitest). Embed RTL не требуется.
- Gate leaf: `npm run check` / `check:commit` = `tsc` + eslint `src tests` + `vitest run`.
- ESLint: React/hooks/a11y + FSD `boundaries` / `import/order` + complexity/sonarjs (как casco). Не отключать правило, чтобы «протолкнуть» изменение.

## Scratch

Фича 77108685: `.scratch/77108685-partner-tools-sandbox/` (spec, DECISIONS, issues). Журнал решений — `DECISIONS.md` в scratch.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
