# SauceDemo Web UI Automation

Production-grade Playwright + TypeScript test automation framework for [SauceDemo](https://www.saucedemo.com), implementing the Page Object Model pattern. Replaces a 1-week manual regression cycle.

## Architecture Summary

```
Page Object Model (POM)
├── PageManager         — lazy-loaded registry; single access point for all pages
├── BasePage            — shared header/navigation locators and methods
├── Page Objects        — one class per application page
├── Auth Setup          — per-user storage state saved once before the suite runs
├── Custom Fixtures     — injects PageManager into every test via Playwright extend
└── Test Data Layer     — factory pattern for dynamic data; typed constants for credentials
```

All locators use XPath against `data-test` attributes. No hard waits (`networkidle` or `waitForTimeout` are banned). Full parallel execution across 31 tests.

## Tech Stack

| Tool | Version |
|---|---|
| Node.js | >=20.0.0 |
| TypeScript | ^5.8.3 |
| Playwright | ^1.52.0 |
| Faker | ^9.6.0 |
| ESLint | ^9.x (flat config) |
| Prettier | ^3.5.3 |
| Husky | ^9.1.7 |
| commitlint | ^19.x |
| ls-lint | ^2.3.1 |
| Allure | ^3.x |

## Quickstart

```bash
# 1. Clone and install
git clone https://github.com/rahulrakesh16/saucedemo-Web-UI-Automation.git
cd saucedemo-Web-UI-Automation
npm install

# 2. Install Playwright browsers
npx playwright install chromium

# 3. Run tests
npm test

# 4. View HTML report
npx playwright show-report
```

## Running Tests

```bash
npm test                    # All 31 tests, headless
npm run test:headed         # All tests, with browser visible
npm run test:login          # Login module only (7 tests)
npm run test:inventory      # Inventory module only (10 tests)
npm run test:cart           # Cart module only (5 tests)
npm run test:checkout       # Checkout module only (7 tests)
npm run test:e2e            # End-to-end tests only (1 test)
npm run test:ui             # Playwright UI mode (interactive)
npx playwright test --grep "@smoke"   # Smoke suite only
npx playwright test --grep "@P1"      # Priority 1 tests only
```

## Code Quality

```bash
npm run quality:check       # Full gate: ts:check + lint + format:check + ls-lint
npm run lint:fix            # Auto-fix ESLint issues
npm run format              # Auto-format with Prettier
npm run ts:check            # TypeScript type validation
```

## Reporting

```bash
npm run allure:generate     # Build Allure HTML report from allure-results/
npm run allure:open         # Open Allure report in browser
npx playwright show-report  # Open Playwright HTML report
```

## AI Tooling (Claude Code)

This project ships with project-specific Claude Code slash commands and sub-agents in `.claude/`:

| Command | Purpose |
|---|---|
| `/generate-test <description>` | Generate a complete spec from plain-English test case |
| `/detect-flaky [N]` | Run suite N times and surface inconsistent tests |
| `/add-page <name> <url>` | Scaffold a new page object + PageManager registration |
| `/coverage-gaps [area]` | Audit untested flows and user types |
| `/fix-failing [TC-ID]` | Diagnose and fix a failing test |

Sub-agents (`test-reviewer`, `sync-auditor`, `locator-auditor`, `coverage-reporter`) are available for targeted code review tasks. See `.claude/CLAUDE.md` for the full AI tooling guide.

## Documentation

| File | Contents |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Framework design, layers, data flow, auth setup |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branching, commits, PR process, adding tests and pages |
| [BUILD.md](BUILD.md) | All build commands and environment setup |
| [TESTING.md](TESTING.md) | Full test catalogue (31 tests), strategy, reporting, triage |
| [CI_CD.md](CI_CD.md) | Pipeline stages, Playwright projects, artifacts |
| [SECURITY.md](SECURITY.md) | Secret management, storage state, dependency scanning |
| [OPERATIONS.md](OPERATIONS.md) | Environment topology, runbooks, observability |
| [CLAUDE.md](CLAUDE.md) | Project orientation for Claude Code (root entry point) |
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Full project constitution for AI tooling |
