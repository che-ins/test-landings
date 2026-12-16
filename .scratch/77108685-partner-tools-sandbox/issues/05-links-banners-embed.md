# 05: Links and Banners embed pages

**What to build:** `/links` и `/banners` встраивают свой слот штатным JSX (`<a>` / `<a><img>`); пустой слот редиректит на Config. Появляется общий client-хелпер empty→Config для остальных Embed.

**Blocked by:** 02 (LandingsConfig + acceptance tests), 03 (Config page)

**Status:** done

- [x] `/links` рендерит партнёрскую ссылку из слота обычным `<a>` (не сырой HTML)
- [x] `/banners` рендерит `<a><img>` из санитизированного `banners.html` через `parseBannerHtml` (без dangerouslySetInnerHTML)
- [x] Пустой / невалидный слот → client redirect на Config
- [x] Общий empty→Config (или эквивалент) доступен для widget-страниц
