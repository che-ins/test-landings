# 02: LandingsConfig + acceptance tests

**What to build:** Единственный модуль правды о конфиге слотов (load/save/parse, `isSlotConfigured`, список configured, import/export с валидацией) покрыт acceptance bar из Testing Decisions — без UI, но готов к подключению Config/Hub/Embed.

**Blocked by:** 01 (Static export foundation and shell)

**Status:** ready-for-agent

- [ ] Публичный API LandingsConfig: load/save, parse/validate JSON, `isSlotConfigured(slotId)`, список configured для хаба, константы id слотов
- [ ] Форма слотов: links `{ url, label? }`, banners `{ imageUrl, href }`, widgets.* `{ scriptSrc, containerId?, options? }`
- [ ] Пустой storage → ни один Embed-слот не configured
- [ ] Save links → только links configured; save одного widget-типа → только он configured
- [ ] Export JSON → import того же JSON восстанавливает слоты
- [ ] Битый/чужой JSON импорта → ошибка валидации, storage не затирается частично «молча»
- [ ] Слот без обязательных полей (пустой `url` / `scriptSrc`) → не configured
- [ ] Минимальный test runner (Vitest или принятый для Next 16) и зелёный acceptance bar
