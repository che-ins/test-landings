# test-landings

Песочница на GitHub Pages для проверки кросс-доменного встраивания партнёрских инструментов.

## Language

**Sandbox**:
Публичный статический сайт на отдельном origin (GitHub Pages), имитирующий площадку партнёра.
_Avoid_: demo site, staging, funk, landing promo

**Config**:
Страница и сохранённый набор параметров, из которых Embed page берёт данные слотов.
_Avoid_: settings, admin, dashboard

**Slot**:
Именованная ячейка конфигурации ровно для одной Embed page (одна ссылка, один баннер или один тип виджета).
_Avoid_: tool, widget instance, embed code blob

**Embed page**:
Тестовая страница, которая встраивает содержимое своего Slot штатными DOM/React-средствами.
_Avoid_: tool page, widget host, iframe wrapper (как обязательная модель)
