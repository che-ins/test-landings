# 03: Config page

**What to build:** На `/config` QA заполняет отдельные поля по слотам (ссылка, баннер, виджеты), сохраняет в localStorage origin Pages и переносит набор через «Скопировать / Вставить JSON» с валидацией — без бэкенда и без одной свалки HTML.

**Blocked by:** 01 (Static export foundation and shell), 02 (LandingsConfig + acceptance tests)

**Status:** ready-for-agent

- [ ] Отдельные поля по слотам (links, banners, каждый widget-тип)
- [ ] Save пишет в localStorage через LandingsConfig; после перезагрузки слоты на месте
- [ ] «Скопировать JSON» / «Вставить JSON» с валидацией; битый JSON не ломает уже сохранённый конфиг
- [ ] Страница — client component (чтение/запись storage совместимы со static export)
