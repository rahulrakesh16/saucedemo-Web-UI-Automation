# SauceDemo Web UI Automation

Production-grade Playwright + TypeScript test automation framework for [SauceDemo](https://www.saucedemo.com), implementing the Page Object Model pattern. Built to replace a 1-week manual regression cycle, enabling a 3-SDET team to ship with confidence.

## Architecture Summary

```
Page Object Model (POM)
├── PageManager         — lazy-loaded registry; single access point for all pages
├── BasePage            — shared header/navigation locators and methods
├── Page Objects        — one class per application page
├── Custom Fixtures     — injects PageManager into every test via Playwright extend
└── Test Data Layer     — factory pattern for dynamic data; typed constants for credentials
```

All locators use XPath against `data-test` attributes extracted directly from the live DOM. No hard waits. Full parallel execution.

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
npm test                    # All tests, headless
npm run test:headed         # All tests, with browser visible
npm run test:login          # Login module only
npm run test:inventory      # Inventory module only
npm run test:checkout       # Checkout module only
npm run test:e2e            # End-to-end tests only
npm run test:ui             # Playwright UI mode (interactive)
```

## Code Quality

```bash
npm run quality:check       # Full check: ts:check + lint + format:check + ls-lint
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

## Documentation

| File | Contents |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Framework design, layers, data flow |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branching, commits, PR process, onboarding |
| [BUILD.md](BUILD.md) | All build commands and environment setup |
| [TESTING.md](TESTING.md) | Test strategy, categories, reporting, triage |
| [CI_CD.md](CI_CD.md) | Pipeline stages, secrets, artifacts |
| [SECURITY.md](SECURITY.md) | Secret management, dependency scanning |
| [OPERATIONS.md](OPERATIONS.md) | Environment topology, runbooks |
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Project constitution for AI tooling |
