# test-landings

Песочница на GitHub Pages для проверки кросс-доменного встраивания партнёрских инструментов.

## Language

**Sandbox**:
Публичный статический сайт на отдельном origin (GitHub Pages), имитирующий площадку партнёра.
_Avoid_: demo site, staging, funk, landing promo

**Config**:
Страница `/` и сохранённый в браузере набор Config card, из которых Embed page берёт Slot.
_Avoid_: settings, admin, dashboard, hub

**Config card**:
Элемент списка на Config: выбираемый тип (ссылка / баннер / виджет) и поля Slot; после configured показывает ссылку на свою Embed page.
_Avoid_: row, form section, tool tile

**Slot**:
Данные одной Embed page внутри Config card (тип + payload: URL ссылки или HTML баннера/виджета).
_Avoid_: tool, widget instance, embed code blob

**Embed page**:
Тестовая страница `/embed?id=<cardId>`, которая встраивает Slot своей Config card штатными DOM/React-средствами.
_Avoid_: tool page, widget host, iframe wrapper (как обязательная модель)
