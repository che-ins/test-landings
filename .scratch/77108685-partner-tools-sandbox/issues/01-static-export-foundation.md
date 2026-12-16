# 01: Static export foundation and shell

**What to build:** Next отдаёт static export с `basePath: '/test-landings'` (и `images.unoptimized`), чтобы сайт корректно открывался на GitHub Pages; есть светлый утилитарный shell и заготовки маршрутов хаба и Config — `npm run build` собирает статику под Pages.

**Blocked by:** None (can start immediately).

**Status:** done

- [x] `output: 'export'`, `basePath: '/test-landings'`, `images.unoptimized` (или эквивалент) настроены
- [x] Утилитарный светлый UI (типографика + CSS variables), без DS Cherehapa и без purple/cream-клише
- [x] Заготовки маршрутов `/` и `/config` существуют и открываются с учётом basePath
- [x] `npm run build` успешно собирает статику
