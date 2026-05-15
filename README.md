# SauceDemo Web UI Automation

Production-grade Playwright + TypeScript test automation framework for [SauceDemo](https://www.saucedemo.com), implementing the Page Object Model pattern. Replaces a 1-week manual regression cycle. Maintained by a 3-SDET team.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Running Tests Locally](#running-tests-locally)
- [Framework Architecture](#framework-architecture)
- [Team Onboarding Guide](#team-onboarding-guide)
- [CI/CD Pipeline](#cicd-pipeline)
- [Code Quality](#code-quality)
- [Reporting](#reporting)
- [AI Tooling (Claude Code)](#ai-tooling-claude-code)
- [Documentation](#documentation)

---

## Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | >=20.0.0 | Use [nvm](https://github.com/nvm-sh/nvm) to manage versions |
| npm | >=10.0.0 | Bundled with Node.js 20 |
| Git | any | For hooks (Husky) and branching |

No browser installation needed upfront — Playwright installs Chromium as part of setup.

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/rahulrakesh16/saucedemo-Web-UI-Automation.git
cd saucedemo-Web-UI-Automation
```

### 2. Install dependencies

```bash
npm install
```

This also installs Git hooks via Husky automatically. You will see a `husky - Git hooks installed` message. If you skip this step, commits will not be validated.

### 3. Install Playwright browsers

```bash
npx playwright install chromium
```

Only Chromium is needed. The test suite runs exclusively on Chromium.

### 4. Verify the setup

```bash
npm test
```

All 31 tests should pass on a clean setup. If they do, you are ready.

### Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `BASE_URL` | `https://www.saucedemo.com` | Application URL under test |
| `ENVIRONMENT` | (unset locally) | Set to `ci` in GitHub Actions to load CI-specific config |

These do not need to be set locally — defaults are baked into `playwright.config.ts`. To test against a different base URL:

```bash
BASE_URL=https://staging.example.com npm test
```

### Troubleshooting

**Tests fail with "browser not found"**
```bash
npx playwright install chromium
```

**`npm install` fails on Node version**
```bash
node --version   # must be >=20.0.0
nvm use 20       # if using nvm
```

**Husky hooks not running after clone**
```bash
npm run prepare  # re-installs hooks
```

**Auth files not found (`.auth/*.json` missing)**
The `setup` Playwright project generates these automatically before the test suite runs. Run `npm test` and they will be created. Do not commit `.auth/` — it is gitignored.

---

## Running Tests Locally

### Full suite

```bash
npm test                    # All 31 tests, headless (default)
npm run test:headed         # All tests, browser visible
npm run test:ui             # Playwright UI mode — interactive test runner
```

### By module

```bash
npm run test:login          # Login module — 7 tests
npm run test:inventory      # Inventory module — 10 tests
npm run test:cart           # Cart module — 5 tests
npm run test:checkout       # Checkout module — 7 tests
npm run test:e2e            # End-to-end purchase flow — 1 test
```

### By tag

```bash
npx playwright test --grep "@smoke"     # Smoke suite
npx playwright test --grep "@P1"        # Priority 1 tests only
npx playwright test --grep "@negative"  # Negative / error path tests
```

### Single test by ID

```bash
npx playwright test --grep "TC-LOGIN-001"
```

### Debug a single test

```bash
npx playwright test --grep "TC-LOGIN-001" --headed --debug
```

This opens Playwright Inspector — you can step through each action and inspect the DOM at every point.

### View the report after a run

```bash
npx playwright show-report   # Opens the Playwright HTML report in your browser
```

---

## Framework Architecture

The framework uses a strict layered POM where each layer has one responsibility. Tests never touch Playwright's raw API or construct page objects directly.

```
┌─────────────────────────────────────────┐
│              Test Specs                 │  src/tests/**/*.spec.ts
│  (assertions + orchestration only)      │
└──────────────┬──────────────────────────┘
               │ uses
┌──────────────▼──────────────────────────┐
│            PageManager                  │  src/object-repository/page-manager.ts
│  (lazy-loaded registry of page objects) │
└──────────────┬──────────────────────────┘
               │ instantiates
┌──────────────▼──────────────────────────┐
│           Page Objects                  │  src/pages/*.ts
│  (locators + action methods per page)   │
└──────────────┬──────────────────────────┘
               │ extends
┌──────────────▼──────────────────────────┐
│             BasePage                    │  src/pages/base-page.ts
│  (shared header/nav locators + methods) │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│           Auth Setup Project            │  src/configuration/auth.setup.ts
│  (runs once; saves per-user storage     │
│   state to .auth/ before test suite)    │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│           Custom Fixtures               │  src/configuration/global-test-options.ts
│  (injects PageManager into every test)  │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│           Test Data Layer               │  src/test-data/
│  users.ts + CheckoutDataFactory         │
└─────────────────────────────────────────┘
```

### Directory structure

```
src/
├── configuration/        ← Custom fixtures (global-test-options.ts) + auth setup
├── object-repository/    ← PageManager — single access point for all pages
├── pages/                ← One class per SauceDemo page, all extend BasePage
├── utilities/            ← constants.ts, element-utility.ts, page-sync-utility.ts
├── test-data/            ← users.ts (credentials) + checkout-data-factory.ts
└── tests/
    ├── login/            ← login.spec.ts
    ├── inventory/        ← inventory.spec.ts, inventory.problem-user.spec.ts
    ├── cart/             ← cart.spec.ts
    ├── checkout/         ← checkout.spec.ts
    └── e2e/              ← purchase-flow.spec.ts
```

### Layer responsibilities

**Test Specs** contain only orchestration and assertions — no locators, no raw Playwright API, no inline data.

**PageManager** is a lazy-loaded registry. Page objects are instantiated on first access via the `??=` nullish assignment pattern and injected into every test via a custom Playwright fixture. Tests reference any page without worrying about construction order.

**Page Objects** declare all locators as `readonly` constructor properties, expose typed action methods (`login()`, `addProductToCart()`), and always wait for element visibility before interacting. They never contain `expect()` assertions.

**BasePage** holds locators and methods shared by all pages: burger menu, cart badge, logout, page title. `LoginPage` is the only page that does not extend it (no nav bar on the login screen).

**Auth Setup** is a Playwright `setup` project that runs once before the suite. It authenticates `standard_user`, `problem_user`, and `performance_glitch_user` and saves their browser storage state to `.auth/`. Tests needing a different user override via `test.use({ storageState: AUTH_FILES.<user> })`. Tests needing no auth use `test.use({ storageState: { cookies: [], origins: [] } })`.

**Custom Fixtures** extend Playwright's `test` to inject `pageManager` into every test function. All spec files import `test` and `expect` from `@config/global-test-options` — never directly from `@playwright/test`.

**Test Data Layer**: `users.ts` is the single source of truth for all SauceDemo credentials. `CheckoutDataFactory` provides static factory methods (`valid()`, `empty()`, `withMissingFirstName()`, `withMissingLastName()`, `withMissingPostalCode()`) using Faker for realistic data.

### Locator strategy

All locators use XPath against `data-test` attributes:

```typescript
page.locator("//input[@data-test='username']")
```

Priority: `data-test` → `id` → `class` (structural containers only). No CSS selectors anywhere in the project. XPath is preferred because `data-test` attributes survive React component refactors and styling changes.

### Synchronization policy

Hard waits are banned. The table below shows what to use instead:

| Banned | Why banned | Use instead |
|---|---|---|
| `waitForLoadState('networkidle')` | Arbitrary 500ms quiet heuristic — flaky under slow networks | `locator.waitFor({ state: 'visible' })` in the page object |
| `waitForTimeout(ms)` | Always a guess — hides real races | Wait for the specific condition you care about |
| `waitForLoadState('domcontentloaded')` | Fires before resources load — not reliable for SPAs | `waitForLoadState('load')` inside `PageSyncUtility` only |

Every page object's `navigate()` waits for the page's primary element after `goto()`. Post-navigation assertions in tests use `page.waitForURL(pattern)`. Dynamic content (cart badge, counters) uses `expect(locator).toHaveText(value)` for Playwright's built-in auto-retry.

### Playwright project configuration

| Project | Purpose | Depends on |
|---|---|---|
| `setup` | Runs `auth.setup.ts` once; writes `.auth/*.json` storage state | — |
| `chromium` | Runs all 31 tests; defaults to `standard_user` storage state | `setup` |

This eliminates per-test login overhead and enables multi-user parallel execution without credential sharing.

### Key design decisions

| Decision | Rationale |
|---|---|
| XPath over CSS | Stable against React refactors; `data-test` survives styling changes |
| Lazy PageManager | No unused page instantiation; clean memory profile in parallel runs |
| Per-user storage state | Eliminates login overhead; enables parallel multi-user execution |
| `fullyParallel: true` | Each test gets its own browser context — no shared state |
| Factory over fixtures for data | Keeps data creation readable; allows per-test variation |
| Element-based waits | Deterministic readiness signal vs. arbitrary `networkidle` timing |
| `setup` project pattern | Auth runs once per suite; all tests start already authenticated |

---

## Team Onboarding Guide

### Day 1 checklist

- [ ] Clone the repo and run `npm install`
- [ ] Run `npm test` — all 31 tests must pass
- [ ] Read this README and `ARCHITECTURE.md`
- [ ] Read `.claude/rules/synchronization.md` — the hard wait rules are enforced in code review
- [ ] Open `src/tests/login/login.spec.ts` and `src/pages/login-page.ts` side by side — this is the canonical example of how tests and page objects relate
- [ ] Install [Claude Code](https://claude.ai/code) and open this project — slash commands speed up common tasks significantly

### Understanding the codebase

Start with these files in order:

1. `src/configuration/global-test-options.ts` — the custom `test` fixture; understand how `pageManager` is injected
2. `src/object-repository/page-manager.ts` — the lazy registry; see how pages are accessed
3. `src/pages/base-page.ts` → `src/pages/login-page.ts` — one concrete page object end-to-end
4. `src/tests/login/login.spec.ts` — a full spec from `test.describe` to assertion
5. `src/test-data/users.ts` and `src/test-data/checkout-data-factory.ts` — the data layer

### Writing your first test

The fastest path is the `/generate-test` Claude Code slash command:

```
/generate-test TC-CART-006: Unauthenticated user accessing cart is redirected to login @negative @P1
```

This generates a convention-compliant spec. For manual authoring, follow these rules:

- Tests live in `src/tests/<module>/<module>.spec.ts`
- Import `test` and `expect` from `@config/global-test-options` — **not** from `@playwright/test`
- Use `USERS` from `src/test-data/users.ts` — never hardcode credentials
- Use `CheckoutDataFactory` methods — never inline checkout data objects
- Use `pageManager.on<Page>()` — never instantiate page objects directly
- Name tests: `TC-<MODULE>-<NNN>: Description @tag @P<priority>`
- For unauthenticated tests: `test.use({ storageState: { cookies: [], origins: [] } })`
- For alternative users: `test.use({ storageState: AUTH_FILES.PROBLEM_USER })`

### Branching and commits

This project uses trunk-based development with short-lived branches.

| Branch | Purpose |
|---|---|
| `main` | Production-ready. Protected. PRs required. |
| `develop` | Integration branch. |
| `feat/<description>` | New test or framework feature |
| `fix/<description>` | Bug fix or broken test |
| `test/<description>` | Test additions only |
| `docs/<description>` | Documentation changes |
| `ci/<description>` | CI pipeline changes |

Commits must follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): Sentence case message
```

```
test(login): Add locked out user negative test
feat(inventory): Add sort by price test coverage
fix(checkout): Update postal code XPath after DOM change
```

The `commit-msg` Git hook rejects commits that do not match this format. `npm install` sets up the hook automatically.

### Pull request process

1. Branch from `develop` for features; from `main` for hotfixes
2. Run `npm run quality:check` locally before pushing — this is a blocking CI gate
3. Keep PRs focused: one logical change per PR, under 400 changed lines
4. Fill in the PR template completely
5. Merge only after CI passes and at least one team member approves
6. Use the `test-reviewer` Claude sub-agent for an automated pre-review before requesting human review

### Code review expectations

- Reviews completed within 1 business day
- Authors respond to comments within 1 business day
- Reviewers check: locator stability, no hard waits, no inline data, no `any` types, correct wait strategy
- The `sync-auditor` and `locator-auditor` Claude sub-agents can run automated checks before human review

### Adding a new page object

```
/add-page product-detail /product-detail.html
```

For manual authoring:
1. Create `src/pages/<page-name>.ts` (kebab-case enforced by ls-lint)
2. Extend `BasePage` — or no extension if the page has no nav bar
3. All locators as `readonly` constructor properties using XPath + `data-test`
4. `navigate()` must call `await this.primaryElement.waitFor({ state: 'visible' })` after `goto()`
5. Add the URL to `URLS` in `src/utilities/constants.ts`
6. Add a lazy getter to `src/object-repository/page-manager.ts`

### Getting help

- Use `/fix-failing TC-<MODULE>-<NNN>` in Claude Code when a test is failing
- Use `/coverage-gaps [area]` before sprint planning to find what is untested
- Use `/detect-flaky [N]` before a release to surface unstable tests
- See `CONTRIBUTING.md` for the full contribution guide

---

## CI/CD Pipeline

### Pipeline overview

```
push/PR to main or develop
          │
          ▼
┌─────────────────────┐
│   quality-check     │  TypeScript + ESLint + Prettier + ls-lint
└──────────┬──────────┘
           │ (must pass before test job starts)
           ▼
┌─────────────────────┐
│   setup project     │  auth.setup.ts — authenticates users, saves .auth/ storage state
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  chromium project   │  31 Playwright tests (fullyParallel, 2 workers)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   upload artifacts  │  playwright-report/ + allure-results/ (30 days, always)
└─────────────────────┘
```

### Triggers

| Event | Effect |
|---|---|
| Push to `main` | Full pipeline |
| Push to `develop` | Full pipeline |
| Pull request targeting `main` | Full pipeline |

A `concurrency` group cancels in-progress runs when a new commit is pushed to the same branch, preventing queued runs from stacking up.

### CI-specific Playwright settings

When `CI=true`, `playwright.config.ts` applies these overrides automatically:

| Setting | CI value | Reason |
|---|---|---|
| `forbidOnly` | `true` | Fails the build if `test.only` is accidentally committed |
| `retries` | `2` | Each failing test retries twice before being marked as failed |
| `workers` | `2` | Two parallel Chromium workers |

### Environment variables in CI

| Variable | Value | Purpose |
|---|---|---|
| `BASE_URL` | `https://www.saucedemo.com` | Application URL |
| `ENVIRONMENT` | `ci` | Loads CI config profile in `playwright.config.ts` |
| `CI` | `true` | Activates CI-specific Playwright settings |

No secrets are required — SauceDemo is a public application with publicly documented credentials.

### Caching

- Node modules cached via `actions/setup-node` with `cache: 'npm'`
- Playwright browser binaries cached via `actions/cache@v4` at `~/.cache/ms-playwright`, keyed by `package-lock.json` hash
- `npm ci` is used (not `npm install`) for reproducible lockfile-based installs

### Artifacts

| Artifact | Path | Retention | Condition |
|---|---|---|---|
| Playwright HTML report | `playwright-report/` | 30 days | Always (pass or fail) |
| Allure results | `allure-results/` | 30 days | Always |
| Traces, screenshots, videos | `test-results/` | 7 days | On failure only |

Artifacts are uploaded with `if: always()` — they are available even when the test job fails, which is essential for debugging CI failures.

### Responding to CI failures

1. Open the failed GitHub Actions run and download the `playwright-report` artifact
2. Unzip and open `index.html` to identify the failing test and its error
3. Open the trace file (`.zip`) in the report for a step-by-step replay of what happened
4. Reproduce locally: `npx playwright test --grep "TC-<MODULE>-<NNN>" --headed --debug`
5. Use `/fix-failing TC-<MODULE>-<NNN>` in Claude Code for AI-assisted diagnosis

### What is off-limits in CI

- Do not add `--no-verify` to any git command in workflow files
- Do not skip the `quality-check` job
- Do not commit browser binaries or test result files
- Do not pin actions to a SHA without a comment explaining why
- Do not hardcode secrets in workflow YAML — use GitHub repository Secrets if ever needed

---

## Code Quality

```bash
npm run quality:check       # Full gate: ts:check + lint + format:check + ls-lint
npm run lint:fix            # Auto-fix ESLint issues
npm run format              # Auto-format with Prettier
npm run ts:check            # TypeScript type validation only
```

The `quality-check` job in CI must pass before the test job starts. Run it locally before pushing to avoid a failed CI run.

---

## Reporting

```bash
npm run allure:generate     # Build Allure HTML report from allure-results/
npm run allure:open         # Open Allure report in browser
npx playwright show-report  # Open Playwright HTML report
```

---

## AI Tooling (Claude Code)

This project ships with Claude Code slash commands and sub-agents in `.claude/`:

| Command | When to use |
|---|---|
| `/generate-test <description>` | Generate a complete, convention-compliant spec |
| `/detect-flaky [N]` | Run suite N times and surface inconsistent tests |
| `/add-page <name> <url>` | Scaffold a new page object + PageManager registration |
| `/coverage-gaps [area]` | Audit untested flows before sprint planning |
| `/fix-failing [TC-ID]` | Diagnose and fix a failing test |

Sub-agents for targeted review:

| Agent | Purpose |
|---|---|
| `test-reviewer` | Pre-commit review against all project conventions |
| `sync-auditor` | Full codebase scan for banned wait patterns |
| `locator-auditor` | Audit selectors for brittleness |
| `coverage-reporter` | Coverage report by module or user type |

---

## Documentation

| File | Contents |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Full framework design, layers, data flow, auth setup, scalability guide |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branching, commits, PR process, adding tests and pages |
| [BUILD.md](BUILD.md) | All build commands and environment setup |
| [TESTING.md](TESTING.md) | Full test catalogue (31 tests), strategy, reporting, triage |
| [CI_CD.md](CI_CD.md) | Pipeline stages, Playwright projects, artifact details |
| [SECURITY.md](SECURITY.md) | Secret management, storage state, dependency scanning |
| [OPERATIONS.md](OPERATIONS.md) | Environment topology, runbooks, observability |
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Full project constitution for AI tooling |