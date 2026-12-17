# 04: Unified Embed page by cardId

**What to build:** Одна Embed page `/embed?id=<cardId>` встраивает Slot выбранной Config card (link → `<a>`, banner → JSX `<a><img>`, widget → script + container без `dangerouslySetInnerHTML`); missing / not configured → `/`; есть «← Config». Старые fixed Embed-маршруты удалены.

**Blocked by:** 02 (LandingsConfig cards model + acceptance), 03 (Config page as dynamic Config cards)

**Status:** done

- [x] Client `/embed` читает `id` из query, грузит card; без id / неизвестный id / неconfigured → `replace` на `/`
- [x] Link → JSX `<a>` из полей Slot (`label` или `url`); banner → JSX из parse banner; widget → parse widget → mount script/container
- [x] Нет `dangerouslySetInnerHTML`; chrome — ссылка «← Config» на `/`
- [x] Маршруты `/links`, `/banners`, `/widgets/*` удалены без редиректов
