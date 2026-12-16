# 04: Hub shows only configured slots

**What to build:** Хаб `/` всегда ведёт на Config и показывает ссылки только на настроенные Embed-слоты — QA не кликает в пустые разделы и быстро попадает править конфиг.

**Blocked by:** 02 (LandingsConfig + acceptance tests), 03 (Config page)

**Status:** done

- [x] На `/` всегда есть ссылка на Config
- [x] Ссылки на Embed появляются только если `isSlotConfigured` для соответствующего слота
- [x] После сохранения слота на Config и возврата на хаб ссылка на этот слот видна
