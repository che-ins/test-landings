# 05: Links and Banners embed pages

**What to build:** `/links` и `/banners` встраивают свой слот штатным JSX (`<a>` / `<a><img>`); пустой слот редиректит на Config. Появляется общий client-хелпер empty→Config для остальных Embed.

**Blocked by:** 02 (LandingsConfig + acceptance tests), 03 (Config page)

**Status:** ready-for-agent

- [ ] `/links` рендерит партнёрскую ссылку из слота обычным `<a>` (не сырой HTML)
- [ ] `/banners` рендерит `<a><img>` из санитизированного `banners.html` через `parseBannerHtml` (без dangerouslySetInnerHTML)
- [ ] Пустой / невалидный слот → client redirect на Config
- [ ] Общий empty→Config (или эквивалент) доступен для widget-страниц
