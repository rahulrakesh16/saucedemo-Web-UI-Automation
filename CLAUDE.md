# SauceDemo Web UI Automation

Playwright + TypeScript POM framework for https://www.saucedemo.com. Maintained by a 3-SDET team. Replaces a 1-week manual regression cycle.

## Full project constitution → `.claude/CLAUDE.md`
## Domain model and design decisions → `.claude/SKILLS.md`
## Code quality rules → `.claude/rules/general.md`
## UI test conventions → `.claude/rules/ui-tests.md`
## CI/CD conventions → `.claude/rules/ci.md`

## Quick orientation

| Entry point | Purpose |
|---|---|
| `src/configuration/global-test-options.ts` | Custom `test` fixture — injects `pageManager` |
| `src/object-repository/page-manager.ts` | Lazy page registry — single access point for all pages |
| `src/pages/` | One class per SauceDemo page, all extend `BasePage` |
| `src/tests/` | Specs grouped by module (`login/`, `inventory/`, `cart/`, `checkout/`, `e2e/`) |
| `src/utilities/constants.ts` | `WAITS`, `URLS`, `MESSAGES`, `PRODUCTS`, `INVENTORY` |
| `src/test-data/` | `USERS` credentials + `CheckoutDataFactory` |

## Key commands

```bash
npm test                 # Headless full suite
npm run quality:check    # ts:check + lint + format:check + ls-lint
npm run allure:generate  # Build HTML report
```

## Slash commands (`.claude/commands/`)

| Command | Purpose |
|---|---|
| `/generate-test <description>` | Generate a spec from plain-English test case |
| `/detect-flaky [N]` | Run suite N times and surface inconsistent tests |
| `/add-page <name> <url>` | Scaffold page object + PageManager registration |
| `/coverage-gaps [area]` | Audit untested flows and user types |
| `/fix-failing [TC-ID]` | Diagnose and fix a failing test |
