# 06: Widget embed pages

**What to build:** Пять страниц `/widgets/travel-sw|travel-wl|mortgage-sw|mortgage-wl|osago-sw` подключают свой виджет через контейнер-`div` и `document.createElement('script')` с cleanup; пустой слот → Config; без `dangerouslySetInnerHTML`. Один слот = один виджет на страницу.

**Blocked by:** 02 (LandingsConfig + acceptance tests), 03 (Config page), 05 (Links and Banners embed pages)

**Status:** done

- [x] Все пять маршрутов виджетов существуют и читают свой слот из LandingsConfig
- [x] `parseWidgetHtml(slot.html)` → script создаётся в эффекте с `src`/data-атрибутами; cleanup при unmount
- [x] containerId / data-che-options / data-che-colors из санитизированного сниппета
- [x] Пустой слот → redirect на Config через общий хелпер из 05
- [x] Нет `dangerouslySetInnerHTML`
