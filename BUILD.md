# Build

## Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0
- Git

## Installation

```bash
npm install                         # Install all dependencies + Husky hooks
npx playwright install chromium     # Download Chromium browser
```

## All Commands

### Test Execution

| Command | Description |
|---|---|
| `npm test` | Run all 31 tests headlessly |
| `npm run test:ci` | Run tests with list + Allure reporters (CI mode) |
| `npm run test:headed` | Run tests with browser window visible |
| `npm run test:ui` | Open Playwright interactive UI |
| `npm run test:login` | Run login module (7 tests) |
| `npm run test:inventory` | Run inventory modules (10 tests) |
| `npm run test:cart` | Run cart module (5 tests) |
| `npm run test:checkout` | Run checkout module (7 tests) |
| `npm run test:e2e` | Run E2E purchase flow (1 test) |

### Targeted Execution

```bash
npx playwright test --grep "@smoke"           # Smoke suite (4 tests)
npx playwright test --grep "@P1"              # All P1 priority tests
npx playwright test --grep "TC-INV-001"       # Single test by ID
npx playwright test --last-failed             # Re-run failures only
npx playwright test --repeat-each=3           # Repeat each test 3 times (flakiness detection)
npx playwright test --headed --debug          # Step through with DevTools
```

### Code Quality

| Command | Description |
|---|---|
| `npm run quality:check` | Full gate: ts:check + lint + format:check + ls-lint |
| `npm run lint` | Check for ESLint violations |
| `npm run lint:fix` | Auto-fix ESLint violations |
| `npm run format` | Auto-format all TypeScript files |
| `npm run format:check` | Check formatting without modifying files |
| `npm run ts:check` | TypeScript type validation (no emit) |
| `npm run ls-lint` | Check file naming conventions |

### Reporting

| Command | Description |
|---|---|
| `npm run allure:generate` | Build Allure HTML report from `allure-results/` |
| `npm run allure:open` | Open Allure report in browser |
| `npx playwright show-report` | Open Playwright HTML report |

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `ENVIRONMENT` | `local` | Selects `profiles/.env.<ENVIRONMENT>` |
| `BASE_URL` | `https://www.saucedemo.com` | Application base URL |
| `CI` | unset | Enables CI mode (`forbidOnly`, `retries: 2`, `workers: 2`) |

Copy `.env.example` to `.env` to override locally (`.env` is gitignored).

## Environment Profiles

| File | Used when |
|---|---|
| `profiles/.env.local` | Local development (default) |
| `profiles/.env.ci` | GitHub Actions CI |

## Auth Storage State

The `setup` Playwright project (`src/configuration/auth.setup.ts`) runs automatically before the test suite. It authenticates three users and saves their storage state to `.auth/`:

| File | User |
|---|---|
| `.auth/standard-user.json` | `standard_user` (default for all tests) |
| `.auth/problem-user.json` | `problem_user` |
| `.auth/performance-glitch-user.json` | `performance_glitch_user` |

The `.auth/` directory is gitignored. Files are created at runtime. If auth files are missing, run `npm test` — setup runs automatically.

## Artifacts

| Path | Contents |
|---|---|
| `playwright-report/` | Playwright HTML report |
| `allure-results/` | Raw Allure result data |
| `allure-report/` | Allure HTML report (after `allure:generate`) |
| `test-results/` | Screenshots, traces, and videos captured on failure |
| `.auth/` | Per-user browser storage state (gitignored) |
