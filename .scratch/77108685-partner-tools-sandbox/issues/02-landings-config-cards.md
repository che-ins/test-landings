# 02: LandingsConfig cards model + acceptance

**What to build:** Конфиг песочницы — список Config card в storage `v2`: seed одной пустой card, configured только после валидного Slot, несколько cards одного типа независимы по id; смена type сбрасывает payload; битый save не затирает последний успешный снимок. Acceptance bar зелёный на публичном API LandingsConfig (+ helper Embed URL по `cardId`).

**Blocked by:** 01 (Static export foundation and shell)

**Status:** done

- [x] Схема `{ cards: ConfigCard[] }`, ключ storage `test-landings:config:v2` (старый ключ не читать, без миграции)
- [x] Пустой / битый storage → seed `{ cards: [{ id }] }` с немедленной записью; повторный load сохраняет тот же id
- [x] `isCardConfigured`, get/add/remove/update card; смена type → payload сброшен, id тот же, не configured
- [x] Save link / banner / widget с валидным payload (sanitize HTML где нужно) → configured; невалидный save → storage не меняется
- [x] Несколько cards одного type независимы по id; helper пути Embed включает query `id=<cardId>`
- [x] Fixed-slot API и JSON import/export убраны из публичного seam; Vitest acceptance bar зелёный
