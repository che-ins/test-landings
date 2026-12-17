# 03: Config page as dynamic Config cards

**What to build:** Корень `/` — Config: список Config card с `+`, удалением, выбором типа и полями Slot; save on blur; ссылка на Embed только у configured card; ошибка валидации/sanitize — inline, без потери последнего успешного save. Хаб, `/config` и JSON import/export в UI отсутствуют.

**Blocked by:** 02 (LandingsConfig cards model + acceptance)

**Status:** done

- [x] `/` — Config editor (client): список cards, `+` append, удаление с карточки, select типа, поля payload
- [x] Blur → sanitize (если нужно) + save всего конфига через LandingsConfig; отдельной кнопки Save нет
- [x] Ссылка на Embed только если `isCardConfigured`; до configured ссылки нет
- [x] Ошибка валидации/sanitize → inline error, storage не писать
- [x] Смена type сбрасывает payload при том же id; при первом заходе — одна пустая card (seed entity)
- [x] AppShell «Sandbox» ведёт на `/`; маршруты `/config`, хаб-список слотов удалены без редиректов; JSON copy/paste UI нет
