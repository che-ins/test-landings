# test-landings

Песочница на GitHub Pages для проверки кросс-доменного встраивания партнёрских ссылок, баннеров и виджетов.

Сайт: [https://che-ins.github.io/test-landings/](https://che-ins.github.io/test-landings/)

## Как пользоваться

1. Откройте **Config** (`/`) — список инструментов в браузере (`localStorage`).
2. Добавьте инструмент («Добавить»), выберите тип (ссылка / баннер / виджет) и заполните поля. Сохранение — при уходе с поля (blur).
3. Когда инструмент настроен, нажмите **«Открыть страницу проверки»** — откроется **Embed** `/embed?id=<cardId>` в той же вкладке.
4. На Embed инструмент встроен как у партнёра: клик/сабмит уводят на фанк; конфиг правится обратно с «← Настройка».

Несколько инструментов одного типа допустимы. Отдельного хаба и JSON import/export нет.

## Локально

```bash
npm ci
npm run dev
```

Сборка под Pages (`basePath: /test-landings`):

```bash
npm run build
```

Проверки перед коммитом: `npm run check` (lint + Vitest).

## Деплой на GitHub Pages

Push в `main` → [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml): `npm ci` → `npm run build` → upload `./out` → deploy Pages. Ручной запуск — `workflow_dispatch`.

### Включение Pages (человек)

Один раз в настройках репозитория (агенту может не хватить прав):

1. **Settings → Pages → Build and deployment → Source:** GitHub Actions.
2. Убедиться, что Actions разрешены для репозитория.
3. После merge в `main` дождаться зелёного workflow; сайт: `https://che-ins.github.io/test-landings/`.

Кастомный домен в корне (без `basePath`) — out of scope.

## Термины

Доменные имена (Sandbox, Config, Config card, Slot, Embed page) — в [`GLOSSARY.md`](GLOSSARY.md). В UI — обычный язык («Настройка», «инструмент», «страница проверки»).
