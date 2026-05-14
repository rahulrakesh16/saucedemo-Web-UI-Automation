# SauceDemo Web UI Automation — Project Constitution

## Project Purpose

Playwright + TypeScript POM framework automating the SauceDemo e-commerce application (https://www.saucedemo.com). Replaces a 1-week manual regression cycle. Maintained by a 3-SDET team.

## Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| Node.js | >=20.0.0 | Runtime |
| TypeScript | ^5.8.3 | Language |
| Playwright | ^1.52.0 | Test runner + browser automation |
| @faker-js/faker | ^9.6.0 | Test data generation |
| ESLint | ^9.x | Linting (flat config) |
| Prettier | ^3.5.3 | Formatting |
| Husky | ^9.1.7 | Git hooks |
| commitlint | ^19.x | Commit message enforcement |
| ls-lint | ^2.3.1 | File naming enforcement |
| allure-playwright | ^3.x | Test reporting |

## Directory Structure

```
src/
├── configuration/        ← Custom Playwright fixtures (global-test-options.ts)
├── object-repository/    ← PageManager (lazy-loaded page registry)
├── pages/                ← Page Objects (one per page)
├── utilities/            ← constants.ts, element-utility.ts, page-sync-utility.ts
├── test-data/            ← users.ts (credentials), checkout-data-factory.ts (builder)
└── tests/
    ├── login/            ← login.spec.ts
    ├── inventory/        ← inventory.spec.ts
    ├── checkout/         ← checkout.spec.ts
    └── e2e/              ← purchase-flow.spec.ts
```

## Key Commands

```bash
npm test                  # Run all tests headlessly
npm run test:headed       # Run with browser visible
npm run test:login        # Run login module only
npm run test:e2e          # Run E2E tests only
npm run quality:check     # ts:check + lint + format:check + ls-lint
npm run lint:fix          # Auto-fix lint errors
npm run format            # Auto-format source files
npm run allure:generate   # Build Allure report
```

## Coding Conventions

- All locators use XPath with `data-test` attributes: `page.locator("//input[@data-test='username']")`
- No hard waits (`page.waitForTimeout`) — use `waitFor({ state: 'visible' })` or Playwright auto-waiting
- No inline test data — use `USERS` from `src/test-data/users.ts` and `CheckoutDataFactory`
- No `any` types without documented justification
- All functions require explicit return types
- File names must be kebab-case (enforced by ls-lint)
- Commits must follow Conventional Commits (enforced by commitlint)
- Max cyclomatic complexity: 10 per function

## Synchronization Policy (hard rules)

- **Banned**: `waitForLoadState('networkidle')`, `waitForTimeout(ms)`, `waitForLoadState('domcontentloaded')` outside PageSyncUtility
- **In page objects**: `locator.waitFor({ state: 'visible' })` before every interaction
- **In tests after navigation**: `page.waitForURL(pattern)`
- **Dynamic content** (badges, counts): `expect(locator).toHaveText(value)` — auto-retries
- Full canonical reference: `.claude/rules/synchronization.md`

## AI Tooling

Slash commands in `.claude/commands/`: `generate-test`, `detect-flaky`, `add-page`, `coverage-gaps`, `fix-failing`

Sub-agents in `.claude/agents/`: `test-reviewer`, `sync-auditor`, `locator-auditor`, `coverage-reporter`

CLAUDE.md hierarchy: root `CLAUDE.md` (project identity) → `src/pages/`, `src/tests/`, `src/utilities/`, `src/test-data/`, `src/configuration/`, `src/object-repository/`, `.github/` each have their own focused CLAUDE.md.

## Off-Limits — Never Modify

- `.husky/` hooks without team agreement
- `eslint.config.mjs` rules (no suppressions without justification comment)
- `tsconfig.json` strict settings
- `.github/workflows/playwright.yml` CI pinned action versions
