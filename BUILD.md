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

| Command | Description |
|---|---|
| `npm test` | Run all tests headlessly |
| `npm run test:ci` | Run tests with list + Allure reporters (for CI) |
| `npm run test:headed` | Run tests with browser window visible |
| `npm run test:ui` | Open Playwright interactive UI |
| `npm run test:login` | Run login module tests only |
| `npm run test:inventory` | Run inventory module tests only |
| `npm run test:checkout` | Run checkout module tests only |
| `npm run test:e2e` | Run E2E tests only |
| `npm run lint` | Check for ESLint violations |
| `npm run lint:fix` | Auto-fix ESLint violations |
| `npm run format` | Auto-format all TypeScript files |
| `npm run format:check` | Check formatting without modifying files |
| `npm run ts:check` | TypeScript type validation |
| `npm run ls-lint` | Check file naming conventions |
| `npm run quality:check` | Full quality gate (ts + lint + format + ls-lint) |
| `npm run allure:generate` | Build Allure HTML report |
| `npm run allure:open` | Open Allure report in browser |

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `ENVIRONMENT` | `local` | Selects `profiles/.env.<ENVIRONMENT>` |
| `BASE_URL` | `https://www.saucedemo.com` | Application base URL |
| `CI` | unset | Enables CI mode (forbidOnly, retries: 2, workers: 2) |

Copy `.env.example` to `.env` to override locally (`.env` is gitignored).

## Environment Profiles

| File | Used when |
|---|---|
| `profiles/.env.local` | Local development (default) |
| `profiles/.env.ci` | GitHub Actions CI |

## Artifacts

| Path | Contents |
|---|---|
| `playwright-report/` | Playwright HTML report |
| `allure-results/` | Raw Allure result data |
| `allure-report/` | Allure HTML report |
| `test-results/` | Screenshots, traces, videos on failure |
