# 07: GitHub Actions Pages deploy + README

**What to build:** Push в `main` публикует сайт через GitHub Actions → Pages; README коротко описывает Config → Embed и чеклист включения Pages человеком (если нет прав у агента).

**Blocked by:** 01 (Static export foundation and shell)

**Status:** ready-for-agent

- [ ] Workflow: checkout, Node, `npm ci`, `npm run build`, upload artifact / deploy GitHub Pages (official actions)
- [ ] README: как пользоваться Config → Embed и как устроен деплой
- [ ] В README зафиксирован human-чеклист включения Pages в настройках репо, если ещё выключено
