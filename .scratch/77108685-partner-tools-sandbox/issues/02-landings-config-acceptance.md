# 02: LandingsConfig + acceptance tests

**What to build:** Единственный модуль правды о конфиге слотов (load/save/parse, `isSlotConfigured`, список configured, import/export с валидацией) покрыт acceptance bar из Testing Decisions — без UI, но готов к подключению Config/Hub/Embed.

**Blocked by:** 01 (Static export foundation and shell)

**Status:** done

- [x] Публичный API LandingsConfig: load/save, parse/validate JSON, `isSlotConfigured(slotId)`, список configured для хаба, константы id слотов
- [x] Форма слотов: links `{ url, label? }`, banners `{ imageUrl, href }`, widgets.* `{ scriptSrc, containerId?, options? }`
- [x] Пустой storage → ни один Embed-слот не configured
- [x] Save links → только links configured; save одного widget-типа → только он configured
- [x] Export JSON → import того же JSON восстанавливает слоты
- [x] Битый/чужой JSON импорта → ошибка валидации, storage не затирается частично «молча»
- [x] Слот без обязательных полей (пустой `url` / `scriptSrc`) → не configured
- [x] Минимальный test runner (Vitest или принятый для Next 16) и зелёный acceptance bar
