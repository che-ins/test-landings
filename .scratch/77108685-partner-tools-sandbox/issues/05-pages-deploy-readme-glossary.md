# 05: GitHub Pages deploy + README + GLOSSARY

**What to build:** Push в `main` публикует сайт через GitHub Actions → Pages; README коротко описывает Config → Embed и human-чеклист включения Pages; в GLOSSARY leaf зафиксированы термины Sandbox, Config, Config card, Slot, Embed page.

**Blocked by:** 01 (Static export foundation and shell)

**Status:** ready-for-agent

- [ ] Workflow: checkout, Node, `npm ci`, `npm run build`, upload artifact / deploy GitHub Pages (official actions)
- [ ] README: Config → Embed по `cardId`, деплой Pages, human-чеклист включения Pages в настройках репо
- [ ] GLOSSARY.md: Sandbox, Config, Config card, Slot, Embed page
